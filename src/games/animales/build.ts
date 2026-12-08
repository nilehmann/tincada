import type { Built } from "../../core/kit";
import { SIZE_MIN } from "../../core/rules";
import { type Animal, categories } from "./animals";
import { type AnimalPhoto, fetchPhotos, preloadImage } from "./api";
import { COPY } from "./copy";
import { pickDistractors, shuffle } from "./quiz";
import { regionsOf } from "./regions";
import { OPTIONS } from "./rules";
import { taxonOf } from "./taxonomy";
import type { AnimalSettings, Animales, Question } from "./types";

/** «Ave · Vive en Chile y Sudamérica»: un dato breve para aprender algo con cada respuesta. */
export function animalFact(animal: Animal): string {
  const cls = COPY.facts.classes[taxonOf(animal.scientific)?.[0] ?? ""];
  const regions = [...regionsOf(animal)].map((r) => COPY.facts.regions[r]);
  const where =
    regions.length === 0
      ? ""
      : regions.length >= 5
        ? COPY.facts.everywhere
        : COPY.facts.livesIn(regions);
  return [cls, where].filter(Boolean).join(" · ");
}

export function question(animal: Animal, photo: AnimalPhoto, options: Animal[]): Question {
  const common = photo.commonName;
  return {
    photo: { url: photo.url, fallbackUrl: photo.fallbackUrl, attribution: photo.attribution },
    options: options.map((option) => option.name),
    answer: options.indexOf(animal),
    scientific: animal.scientific,
    fact: animalFact(animal),
    inat: common && common.toLowerCase() !== animal.name.toLowerCase() ? common : null,
    source: { url: photo.sourceUrl, name: photo.sourceName },
  };
}

/** Sortea los animales y le pide las fotos a iNaturalist. Corre solo en el host: los demás
 *  reciben las direcciones de las fotos ya elegidas, así que todos ven la misma.
 *
 *  Si a alguna especie le falta foto, la partida queda más corta que lo pedido —con los ajustes
 *  diciendo el largo real—; si quedan menos de `SIZE_MIN`, no hay partida. */
export async function build(settings: AnimalSettings): Promise<Built<Animales>> {
  const category = categories.find((c) => c.id === settings.category) ?? categories[0]!;
  const allAnimals = categories.find((c) => c.id === "todas")?.animals ?? category.animals;
  // Se piden algunas extra por si alguna especie no tiene foto.
  const extra = Math.max(3, Math.ceil(settings.size / 4));
  const candidates = shuffle(category.animals).slice(0, settings.size + extra);

  let photos: Map<Animal, AnimalPhoto>;
  try {
    photos = await fetchPhotos(candidates);
  } catch {
    photos = new Map();
  }

  const items: Question[] = [];
  for (const animal of candidates) {
    const photo = photos.get(animal);
    if (!photo || items.length === settings.size) continue;
    const others = pickDistractors(animal, category, allAnimals, OPTIONS - 1, settings.difficulty);
    // Una pregunta con menos alternativas no pasaría la validación de los demás teléfonos, que
    // descartarían el snapshot entero: mejor una pregunta menos.
    if (others.length !== OPTIONS - 1) continue;
    items.push(question(animal, photo, shuffle([animal, ...others])));
  }
  if (items.length < SIZE_MIN) throw new Error(COPY.noPhotos);

  // Espera solo la primera foto; el resto se descarga en segundo plano.
  await preloadImage(items[0]!.photo).catch(() => undefined);
  for (const item of items.slice(1)) void preloadImage(item.photo).catch(() => undefined);

  return { settings: { ...settings, size: items.length }, items };
}
