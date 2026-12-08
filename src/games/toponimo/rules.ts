import { type GameRules, SIZE_DEFAULT } from "../../core/rules";
import { isObject } from "../../core/validate";
import type { Toponimo, Toponym } from "./types";

/** El letrero tapado trae solo el nombre; el destapado, además su `real` y de dónde es. */
function isToponym(value: unknown): value is Toponym {
  if (!isObject(value) || typeof value.name !== "string") return false;
  if (value.real === false) return true;
  return (
    value.real === true &&
    typeof value.comuna === "string" &&
    typeof value.region === "string" &&
    typeof value.geo === "string"
  );
}

export const rules: GameRules<Toponimo> = {
  id: "toponimo",
  // Solo el nombre: sin `real`, que es justamente lo que hay que adivinar.
  hide: ({ name }) => ({ name }),
  isCorrect: (toponym, guess) => toponym.real === guess,
  isItem: isToponym,
  isHidden: (value): value is Toponimo["hidden"] => isObject(value) && typeof value.name === "string",
  isGuess: (value): value is boolean => typeof value === "boolean",
  isSettings: (_value): _value is Toponimo["settings"] => true,
  defaultSettings: { size: SIZE_DEFAULT },
};
