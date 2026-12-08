/** Estructura del nombre: a = una palabra, b = dos palabras, c = artículo + palabra,
 *  d = San/Santa + palabra. Cada forma existe de los dos lados: si alguna solo tuviera reales,
 *  la forma sola daría la respuesta. */
export type Form = "a" | "b" | "c" | "d";

/** Fila compacta de `game_data.json`: los índices apuntan a `comunas` y `regions`, y `geo` nombra
 *  el archivo de `geo/` con el contorno del lugar. Va el archivo y no el nombre porque los nombres
 *  se repiten entre comunas —hay 30 «El Manzano»— y buscar por nombre mostraría otro pueblo. */
export type RealRow = [name: string, comuna: number, region: number, geo: string];

export interface GameData {
  R: Record<Form, RealRow[]>;
  F: Record<Form, string[]>;
  regions: string[];
  comunas: string[];
}

/** El contenido del letrero. Lo produce el sorteo desde `game_data.json`. */
export type Toponym =
  | { name: string; real: true; comuna: string; region: string; geo: string }
  | { name: string; real: false };

/** El letrero mientras sigue tapado: viaja sin su `real`. */
export interface HiddenToponym {
  name: string;
}

/** Lo que responde un jugador: true = "existe", false = "chamullo". */
export type Guess = boolean;

/** Topónimo, visto desde el núcleo. No elige nada más que el largo de la ruta. */
export interface Toponimo {
  item: Toponym;
  hidden: HiddenToponym;
  guess: Guess;
  settings: { size: number };
}
