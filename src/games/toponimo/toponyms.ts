import type { Form, GameData, Toponym } from "./types";

const FORMS: Form[] = ["a", "b", "c", "d"];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Elige la estructura del nombre con la misma proporción que tienen las localidades reales,
 *  para que la forma del nombre no delate si es real o inventado. */
function pickForm(data: GameData): Form {
  const weights = FORMS.map((f) => data.R[f].length);
  let r = Math.random() * weights.reduce((s, w) => s + w, 0);
  for (let i = 0; i < FORMS.length; i++) {
    r -= weights[i];
    if (r < 0) return FORMS[i];
  }
  return "a";
}

/** Cuántos letreros reales lleva una ruta de `size`: la mitad, y con largo impar el que sobra
 *  se sortea. Así nadie puede contar con que quedan más de un lado que del otro. */
export function realCount(size: number, random = Math.random): number {
  const half = Math.floor(size / 2);
  return size % 2 === 0 ? half : half + (random() < 0.5 ? 0 : 1);
}

/** Arma los letreros de una partida: la mitad reales, en orden aleatorio y sin repetir nombres. */
export function buildToponyms(data: GameData, size: number): Toponym[] {
  const nReal = realCount(size);
  const flags = shuffle(Array.from({ length: size }, (_, i) => i < nReal));
  const used = new Set<string>();
  const toponyms: Toponym[] = [];
  for (const real of flags) {
    let toponym: Toponym | null = null;
    while (!toponym || used.has(toponym.name)) {
      const f = pickForm(data);
      if (real) {
        const [name, c, r, geo] = pick(data.R[f]);
        toponym = { name, real: true, comuna: data.comunas[c], region: data.regions[r], geo };
      } else {
        toponym = { name: pick(data.F[f]), real: false };
      }
    }
    used.add(toponym.name);
    toponyms.push(toponym);
  }
  return toponyms;
}
