import type { Animal, Category } from "./animals";
import { lookalikes } from "./lookalikes";
import { allowedRegions, cueRegions, intersects, nearRegions, regionsOf } from "./regions";
import { lookParent, taxonOf } from "./taxonomy";

export function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const STOPWORDS = new Set(["el", "la", "los", "las", "un", "una", "unos", "unas"]);

/** Minúsculas, sin tildes ni signos, sin artículos al inicio. "¡El Pudú!" -> "pudu". */
export function normalize(text: string): string {
  const words = text
    .toLowerCase()
    .replace(/ñ/g, "\u0001")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\u0001/g, "ñ")
    .replace(/[^a-zñ0-9 ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  while (words.length > 1 && STOPWORDS.has(words[0]!)) words.shift();
  return words.join(" ");
}

export type Difficulty = "facil" | "normal" | "dificil";

/**
 * Parecido entre dos animales: grupo visual, familia, orden, clase y género.
 * Mientras más alto, más fácil confundirlos.
 */
export function similarity(a: Animal, b: Animal): number {
  const ta = taxonOf(a.scientific);
  const tb = taxonOf(b.scientific);
  if (!ta || !tb) return 0;
  const [clsA, orderA, familyA, lookA] = ta;
  const [clsB, orderB, familyB, lookB] = tb;
  let score = 0;
  if (lookA === lookB) score += 5;
  else if (lookParent(lookA) === lookParent(lookB)) score += 3;
  if (familyA === familyB) score += 3;
  if (orderA === orderB) score += 2;
  if (clsA === clsB) score += 1;
  if (a.scientific.split(" ")[0] === b.scientific.split(" ")[0]) score += 1;
  return score;
}

/**
 * Dos animales no pueden aparecer juntos si la pregunta quedaría ambigua:
 * - un nombre de uno es el nombre principal del otro (Chungungo, alias «nutria marina», y Nutria marina);
 * - un nombre principal es el otro más un apellido (Cebra y Cebra de Grévy; Leopardo y Leopardo de Amur).
 */
function allNames(animal: Animal): string[] {
  return [animal.name, ...(animal.aliases ?? [])];
}

export function ambiguous(a: Animal, b: Animal): boolean {
  const namesA = new Set(allNames(a).map(normalize));
  const namesB = new Set(allNames(b).map(normalize));
  const nameA = normalize(a.name);
  const nameB = normalize(b.name);
  return namesA.has(nameB) || namesB.has(nameA) || nameB.startsWith(nameA + " ") || nameA.startsWith(nameB + " ");
}

/** Toma `count` elementos al azar, con probabilidad proporcional a su peso. */
function weightedSample<T>(items: { item: T; weight: number }[], count: number): T[] {
  const pool = [...items];
  const out: T[] = [];
  while (out.length < count && pool.length > 0) {
    const total = pool.reduce((sum, p) => sum + p.weight, 0);
    let r = Math.random() * total;
    let i = 0;
    for (; i < pool.length - 1; i++) {
      r -= pool[i]!.weight;
      if (r <= 0) break;
    }
    out.push(pool[i]!.item);
    pool.splice(i, 1);
  }
  return out;
}

interface Candidate {
  animal: Animal;
  score: number;
  sameClass: boolean;
  sameLook: boolean;
  /** Mismo grupo amplio (elefante y rinoceronte; delfín y ballena). */
  sameParent: boolean;
  /** Vive en la región de la categoría (o la categoría no es geográfica). */
  local: boolean;
  /** Vive en una región vecina (Sudamérica, para la categoría Chile). */
  near: boolean;
}

function byScoreWithJitter(candidates: Candidate[], jitter: number): Candidate[] {
  return candidates
    .map((c) => ({ c, key: c.score + Math.random() * jitter }))
    .sort((x, y) => y.key - x.key)
    .map((x) => x.c);
}

/** Primera palabra del nombre: «zorro» en «Zorro culpeo». */
function headWord(name: string): string {
  return normalize(name).split(" ")[0] ?? "";
}

/**
 * Elige alternativas incorrectas.
 * - facil: una muy parecida y el resto de la misma clase (ave con ave, mamífero con mamífero…).
 * - normal: todas del mismo grupo visual (felinos con felinos, ciervos con ciervos…),
 *   incluyendo especies parecidas que no tienen pregunta propia.
 * - dificil: las más cercanas: mismo género o familia primero.
 *
 * En las categorías geográficas se prefieren animales de esa región y nunca se muestra uno cuyo
 * nombre delate otra región («Oso tibetano» en Chile, «Pingüino del Cabo» en Asia).
 */
export function pickDistractors(
  answer: Animal,
  category: Pick<Category, "id" | "animals">,
  allAnimals: Animal[],
  count: number,
  difficulty: Difficulty = "normal",
): Animal[] {
  const inCategory = new Set(category.animals.map((a) => a.scientific));
  const allowed = allowedRegions(category.id);
  const near = nearRegions(category.id);
  const answerLook = taxonOf(answer.scientific)?.[3];
  const answerHead = headWord(answer.name);
  const source = difficulty === "facil" ? allAnimals : [...allAnimals, ...lookalikes];
  const seenNames = new Set<string>([normalize(answer.name)]);
  const seenSci = new Set<string>([answer.scientific]);
  const candidates: Candidate[] = [];
  for (const animal of shuffle(source)) {
    const key = normalize(animal.name);
    if (seenSci.has(animal.scientific) || seenNames.has(key) || ambiguous(answer, animal)) continue;
    const cue = cueRegions(animal.name);
    if (allowed && cue && !intersects(cue, allowed)) continue;
    seenNames.add(key);
    seenSci.add(animal.scientific);
    const local = !allowed || intersects(regionsOf(animal), allowed);
    const sim = similarity(answer, animal);
    let score = sim;
    if (inCategory.has(animal.scientific)) score += 1;
    if (allowed && local) score += 3;
    // Mismo sustantivo inicial (Zorro culpeo / Zorro chilla): el nombre no ayuda a descartar.
    if (sim >= 5 && answerHead.length > 2 && headWord(animal.name) === answerHead) score += 2;
    candidates.push({
      animal,
      score,
      sameClass: sim >= 1,
      sameLook: answerLook !== undefined && taxonOf(animal.scientific)?.[3] === answerLook,
      sameParent: answerLook !== undefined && lookParent(taxonOf(animal.scientific)?.[3] ?? "") === lookParent(answerLook),
      local,
      near: !local && near !== undefined && intersects(regionsOf(animal), near),
    });
  }

  let picked: Candidate[];
  if (difficulty === "facil") {
    const sorted = byScoreWithJitter(candidates, 0);
    const closeOnes = sorted.filter((c) => c.score >= (sorted[0]?.score ?? 0) - 1);
    const first = closeOnes[Math.floor(Math.random() * closeOnes.length)];
    const rest = candidates.filter((c) => c !== first && c.sameClass && c.local);
    picked = [
      ...(first ? [first] : []),
      ...weightedSample(
        rest.map((c) => ({ item: c, weight: 1.5 ** c.score })),
        count - (first ? 1 : 0),
      ),
    ];
  } else {
    // Que se vean parecidos importa más que la región: si la respuesta fuera el único elefante entre
    // rinocerontes, se adivinaría sin saber nada.
    // 1) Mismo grupo visual y de la región.
    // 2) Mismo grupo visual de una región vecina (para Chile, Sudamérica: el huillín con la nutria neotropical).
    // 3) Mismo grupo visual de otras regiones (sin nombres que delaten su origen).
    // 4) Parientes de la región (misma familia o grupo amplio): el búfalo africano con antílopes africanos.
    // 5) Mismo grupo amplio de una región vecina, y luego de cualquier región.
    // Normal elige al azar dentro de cada nivel (favoreciendo a los más parecidos); difícil, los más parecidos.
    const answerFamily = taxonOf(answer.scientific)?.[2];
    const tiers = [
      (c: Candidate): boolean => c.sameLook && c.local,
      (c: Candidate): boolean => c.sameLook && c.near,
      (c: Candidate): boolean => c.sameLook,
      (c: Candidate): boolean => c.local && (c.sameParent || taxonOf(c.animal.scientific)?.[2] === answerFamily),
      (c: Candidate): boolean => c.sameParent && c.near,
      (c: Candidate): boolean => c.sameParent,
    ];
    picked = [];
    for (const inTier of tiers) {
      const pool = candidates.filter((c) => !picked.includes(c) && inTier(c));
      const need = count - picked.length;
      picked.push(
        ...(difficulty === "normal"
          ? weightedSample(
              pool.map((c) => ({ item: c, weight: 1.6 ** c.score })),
              need,
            )
          : byScoreWithJitter(pool, 1).slice(0, need)),
      );
    }
  }

  // Las alternativas tampoco pueden ser ambiguas entre sí (Leopardo y Leopardo de Amur).
  const result: Candidate[] = [];
  const add = (c: Candidate): void => {
    if (result.length < count && !result.includes(c) && !result.some((r) => ambiguous(r.animal, c.animal))) result.push(c);
  };
  picked.forEach(add);
  // Si el grupo es muy pequeño, se completa con los más parecidos que queden.
  byScoreWithJitter(candidates, 1).forEach(add);
  return result.map((c) => c.animal);
}
