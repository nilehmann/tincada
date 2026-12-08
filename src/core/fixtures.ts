import type { GameRules } from "./rules";
import { isObject } from "./validate";

/** Un juego mínimo para las pruebas del núcleo: un nombre, y si es cierto o no. Tiene la forma
 *  de Topónimo a propósito —la ronda tapada es el nombre solo y la respuesta un booleano— pero
 *  vive acá para que el núcleo se pruebe sin depender de ningún juego de verdad. */
export interface YesNo {
  item: { name: string; yes: boolean };
  hidden: { name: string };
  guess: boolean;
  settings: { size: number };
}

export const yesNo: GameRules<YesNo> = {
  id: "prueba",
  hide: ({ name }) => ({ name }),
  isCorrect: (item, guess) => item.yes === guess,
  isItem: (value): value is YesNo["item"] =>
    isObject(value) && typeof value.name === "string" && typeof value.yes === "boolean",
  isHidden: (value): value is YesNo["hidden"] => isObject(value) && typeof value.name === "string",
  isGuess: (value): value is boolean => typeof value === "boolean",
  isSettings: (_value): _value is YesNo["settings"] => true,
  defaultSettings: { size: 15 },
};

/** Quince rondas deterministas que alternan sí y no, empezando por sí. */
export const SIZE = 15;

export function fakeItems(seed = 0, size = SIZE): YesNo["item"][] {
  return Array.from({ length: size }, (_, i) =>
    (i + seed) % 2 === 0 ? { name: `Real ${seed}-${i}`, yes: true } : { name: `Falso ${seed}-${i}`, yes: false },
  );
}

/** La acción de empezar una partida con esos ítems. */
export function fakeStart(seed = 0, size = SIZE) {
  return { type: "start" as const, settings: { size }, items: fakeItems(seed, size) };
}
