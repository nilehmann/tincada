import type { Difficulty } from "./quiz";

/** Lo que se ve antes del reveal: la foto y su autor. El link a la ficha de la especie va aparte,
 *  porque nombra la especie y sería la respuesta. */
export interface Photo {
  url: string;
  /** Una versión más chica, por si la grande no carga. También es la miniatura del resumen. */
  fallbackUrl: string;
  attribution: string;
}

/** Una pregunta tapada: la foto y las cuatro alternativas, sin decir cuál es. */
export interface HiddenQuestion {
  photo: Photo;
  options: string[];
}

/** Una pregunta entera. Es lo que sortea el host y lo que llega a todos al revelar. */
export interface Question extends HiddenQuestion {
  /** El índice de la alternativa correcta. */
  answer: number;
  scientific: string;
  /** «Ave · Vive en Chile y Sudamérica»: un dato breve para aprender algo con cada respuesta. */
  fact: string;
  /** El nombre común en iNaturalist, si es distinto del que se muestra. */
  inat: string | null;
  /** La ficha de la especie de donde salió la foto. */
  source: { url: string; name: string };
}

export interface AnimalSettings {
  size: number;
  /** El id de una de las `categories`. */
  category: string;
  difficulty: Difficulty;
}

/** Animales, visto desde el núcleo. La respuesta es el índice de la alternativa elegida. */
export interface Animales {
  item: Question;
  hidden: HiddenQuestion;
  guess: number;
  settings: AnimalSettings;
}
