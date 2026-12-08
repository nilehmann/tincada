/**
 * Fotos de animales desde la API pública de iNaturalist (https://api.inaturalist.org/v1/docs/).
 * No requiere clave y permite CORS. Si iNaturalist falla para una especie,
 * se intenta con el resumen de Wikipedia como respaldo.
 */
import type { Animal } from "./animals";

const INAT = "https://api.inaturalist.org/v1";
const CACHE_KEY = "animal-quiz:taxon-ids:v1";
const PHOTOS_PER_TAXON = 6;

export interface AnimalPhoto {
  url: string;
  fallbackUrl: string;
  attribution: string;
  sourceUrl: string;
  sourceName: string;
  /** Nombre común en español según iNaturalist, si existe. */
  commonName?: string;
}

interface InatPhoto {
  medium_url?: string;
  url?: string;
  attribution?: string;
}

interface InatTaxon {
  id: number;
  name: string;
  rank: string;
  matched_term?: string;
  preferred_common_name?: string;
  default_photo?: InatPhoto | null;
  taxon_photos?: { photo: InatPhoto }[];
}

interface InatResponse {
  results: InatTaxon[];
}

type IdCache = Record<string, number>;

function readCache(): IdCache {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as IdCache) : {};
  } catch {
    return {};
  }
}

function writeCache(cache: IdCache): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Sin almacenamiento disponible: simplemente no se guarda.
  }
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} en ${url}`);
  return (await res.json()) as T;
}

function pickTaxon(results: InatTaxon[], scientific: string): InatTaxon | undefined {
  const target = scientific.toLowerCase();
  return (
    results.find((t) => t.name.toLowerCase() === target) ??
    results.find((t) => t.matched_term?.toLowerCase() === target) ??
    results.find((t) => t.name.toLowerCase().startsWith(target.split(" ")[0] + " "))
  );
}

async function resolveTaxonId(animal: Animal, cache: IdCache): Promise<number | undefined> {
  const key = animal.scientific.toLowerCase();
  const cached = cache[key];
  if (cached !== undefined) return cached;
  const params = new URLSearchParams({ q: animal.scientific, per_page: "10", locale: "es" });
  const data = await getJson<InatResponse>(`${INAT}/taxa?${params}`);
  const taxon = pickTaxon(data.results, animal.scientific);
  if (!taxon) return undefined;
  cache[key] = taxon.id;
  return taxon.id;
}

function sized(url: string, size: "large" | "medium"): string {
  return url.replace(/\/(square|small|medium|large|original)\.(jpe?g|png|gif)/i, `/${size}.$2`);
}

function randomItem<T>(items: T[]): T | undefined {
  return items[Math.floor(Math.random() * items.length)];
}

function photoFromTaxon(taxon: InatTaxon): AnimalPhoto | undefined {
  const candidates = (taxon.taxon_photos ?? [])
    .map((tp) => tp.photo)
    .filter((p) => p.medium_url || p.url)
    .slice(0, PHOTOS_PER_TAXON);
  const photo = randomItem(candidates) ?? taxon.default_photo ?? undefined;
  const base = photo?.medium_url ?? photo?.url;
  if (!photo || !base) return undefined;
  return {
    url: sized(base, "large"),
    fallbackUrl: sized(base, "medium"),
    attribution: photo.attribution ?? "iNaturalist",
    sourceUrl: `https://www.inaturalist.org/taxa/${taxon.id}`,
    sourceName: "iNaturalist",
    commonName: taxon.preferred_common_name,
  };
}

interface WikiSummary {
  thumbnail?: { source: string };
  originalimage?: { source: string };
  content_urls?: { desktop?: { page?: string } };
}

async function wikipediaPhoto(animal: Animal): Promise<AnimalPhoto | undefined> {
  const title = encodeURIComponent(animal.scientific.replace(/ /g, "_"));
  const data = await getJson<WikiSummary>(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`);
  const url = data.originalimage?.source ?? data.thumbnail?.source;
  if (!url) return undefined;
  return {
    url,
    fallbackUrl: data.thumbnail?.source ?? url,
    attribution: "Imagen de Wikipedia / Wikimedia Commons",
    sourceUrl: data.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${title}`,
    sourceName: "Wikipedia",
  };
}

/** Busca una foto para cada animal. Las especies sin foto quedan fuera del mapa. */
export async function fetchPhotos(animals: Animal[]): Promise<Map<Animal, AnimalPhoto>> {
  const cache = readCache();
  const ids = new Map<Animal, number>();

  // Búsquedas de a pocas para respetar el límite de uso de iNaturalist.
  const queue = [...animals];
  const workers = Array.from({ length: 3 }, async () => {
    for (let a = queue.shift(); a; a = queue.shift()) {
      try {
        const id = await resolveTaxonId(a, cache);
        if (id !== undefined) ids.set(a, id);
      } catch {
        // Se intentará con Wikipedia más abajo.
      }
    }
  });
  await Promise.all(workers);
  writeCache(cache);

  const result = new Map<Animal, AnimalPhoto>();
  const idList = [...new Set(ids.values())];
  const taxa = new Map<number, InatTaxon>();
  for (let i = 0; i < idList.length; i += 30) {
    const chunk = idList.slice(i, i + 30);
    try {
      const data = await getJson<InatResponse>(`${INAT}/taxa/${chunk.join(",")}?locale=es`);
      for (const t of data.results) taxa.set(t.id, t);
    } catch {
      // Respaldo más abajo.
    }
  }

  await Promise.all(
    animals.map(async (a) => {
      const id = ids.get(a);
      const taxon = id !== undefined ? taxa.get(id) : undefined;
      let photo = taxon ? photoFromTaxon(taxon) : undefined;
      if (!photo) {
        try {
          photo = await wikipediaPhoto(a);
        } catch {
          photo = undefined;
        }
      }
      if (photo) result.set(a, photo);
    }),
  );
  return result;
}

/** Descarga la imagen antes de mostrarla. */
export function preloadImage(photo: Pick<AnimalPhoto, "url" | "fallbackUrl">): Promise<string> {
  const load = (src: string): Promise<string> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
      img.src = src;
    });
  return load(photo.url).catch(() => load(photo.fallbackUrl));
}
