import { type GameRules, SIZE_DEFAULT } from "../../core/rules";
import { isObject } from "../../core/validate";
import { categories } from "./animals";
import type { Animales, HiddenQuestion, Question } from "./types";

/** Cuántas alternativas tiene cada pregunta. */
export const OPTIONS = 4;

export const DIFFICULTIES = ["facil", "normal", "dificil"] as const;

const isText = (value: unknown): value is string => typeof value === "string";

function isPhoto(value: unknown): boolean {
  return isObject(value) && isText(value.url) && isText(value.fallbackUrl) && isText(value.attribution);
}

function isHidden(value: unknown): value is HiddenQuestion {
  return (
    isObject(value) &&
    isPhoto(value.photo) &&
    Array.isArray(value.options) &&
    value.options.length === OPTIONS &&
    value.options.every(isText)
  );
}

function isGuess(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) < OPTIONS;
}

export const rules: GameRules<Animales> = {
  id: "animales",
  // Sin la respuesta ni nada que nombre la especie: ni el nombre científico, ni el de
  // iNaturalist, ni el link a su ficha.
  hide: ({ photo, options }) => ({ photo, options }),
  isCorrect: (question, guess) => question.answer === guess,
  isItem(value): value is Question {
    if (!isHidden(value)) return false;
    const it = value as unknown as Record<string, unknown>;
    return (
      isGuess(it.answer) &&
      isText(it.scientific) &&
      isText(it.fact) &&
      (it.inat === null || isText(it.inat)) &&
      isObject(it.source) &&
      isText(it.source.url) &&
      isText(it.source.name)
    );
  },
  isHidden,
  isGuess,
  isSettings: (value): value is Animales["settings"] =>
    isObject(value) &&
    categories.some((c) => c.id === value.category) &&
    DIFFICULTIES.includes(value.difficulty as (typeof DIFFICULTIES)[number]),
  defaultSettings: { size: SIZE_DEFAULT, category: "chile", difficulty: "normal" },
};
