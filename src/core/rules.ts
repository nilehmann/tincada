import type { Spec } from "./types";

/** Lo mínimo y lo máximo que puede durar una partida, en rondas. Es igual para todos los juegos. */
export const SIZE_MIN = 5;
export const SIZE_MAX = 30;
export const SIZE_DEFAULT = 10;

export function isSize(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= SIZE_MIN && (value as number) <= SIZE_MAX;
}

/** Lo que el núcleo necesita saber de un juego. TypeScript puro, sin React: lo usan el reducer,
 *  el protocolo y la validación, que se prueban sin montar nada.
 *
 *  Los validadores miran la forma de lo que llega del cable o de `localStorage`. Lo que no la
 *  cumple se descarta entero, igual que todo lo demás que entra de afuera. */
export interface GameRules<S extends Spec> {
  /** Prefijo de los topics, del canal local y de las claves de `localStorage`. Es lo que
   *  mantiene separados a los juegos aunque compartan broker y navegador. */
  id: string;
  /** Lo que viaja de la ronda en curso antes del reveal. Lo que no esté acá no sale del host
   *  hasta que revela. */
  hide(item: S["item"]): S["hidden"];
  isCorrect(item: S["item"], guess: S["guess"]): boolean;
  isItem(value: unknown): value is S["item"];
  isHidden(value: unknown): value is S["hidden"];
  isGuess(value: unknown): value is S["guess"];
  /** Solo lo propio del juego: el tamaño lo valida el núcleo con `isSize`. */
  isSettings(value: unknown): value is S["settings"];
  /** Con qué se ofrece la primera partida, antes de que el host haya elegido nada. */
  defaultSettings: S["settings"];
}
