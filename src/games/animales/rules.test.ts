import { describe, expect, it } from "vitest";

import { SIZE_MIN } from "../../core/rules";
import { createSession, project, reduce, revealedItem, score } from "../../core/session";
import { validators } from "../../core/validate";
import { categories } from "./animals";
import { question } from "./build";
import { pickDistractors } from "./quiz";
import { OPTIONS, rules } from "./rules";
import type { Animales } from "./types";

const PHOTO = {
  url: "https://example.org/photos/1/large.jpg",
  fallbackUrl: "https://example.org/photos/1/medium.jpg",
  attribution: "(c) Alguien, CC BY",
  sourceUrl: "https://www.inaturalist.org/taxa/42",
  sourceName: "iNaturalist",
  commonName: "Ciervo de los Andes del Sur",
};

const chile = categories.find((c) => c.id === "chile")!;

function questions(n: number) {
  return chile.animals.slice(0, n).map((animal) => {
    const others = pickDistractors(animal, chile, chile.animals, OPTIONS - 1, "normal");
    return question(animal, PHOTO, [...others.slice(0, 1), animal, ...others.slice(1)]);
  });
}

const settings = { size: SIZE_MIN, category: "chile", difficulty: "normal" as const };

describe("una pregunta", () => {
  it("tiene cuatro alternativas y sabe cuál es la correcta", () => {
    const [q] = questions(1);
    expect(q.options).toHaveLength(OPTIONS);
    expect(q.answer).toBe(1);
    expect(q.options[q.answer]).toBe(chile.animals[0].name);
    expect(rules.isItem(q)).toBe(true);
  });

  it("tapada no nombra la especie: ni el científico, ni iNaturalist, ni la ficha", () => {
    const [q] = questions(1);
    const wire = JSON.stringify(rules.hide(q));
    expect(wire).not.toContain(q.scientific);
    expect(wire).not.toContain("taxa/42");
    expect(wire).not.toContain("Ciervo de los Andes");
    expect(wire).not.toContain('"answer"');
    expect(rules.isHidden(rules.hide(q))).toBe(true);
  });

  it("la respuesta es el índice de la alternativa", () => {
    const [q] = questions(1);
    expect(rules.isCorrect(q, 1)).toBe(true);
    expect(rules.isCorrect(q, 0)).toBe(false);
    expect(rules.isGuess(3)).toBe(true);
    expect(rules.isGuess(4)).toBe(false);
    expect(rules.isGuess(-1)).toBe(false);
    expect(rules.isGuess("1")).toBe(false);
  });
});

describe("una partida de animales", () => {
  it("viaja tapada, se destapa al revelar y cuenta los aciertos", () => {
    const items = questions(SIZE_MIN);
    let state = reduce(createSession<Animales>("2345678", "d", "Ana", 0), {
      type: "start",
      settings,
      items,
    });
    const { isSnapshot } = validators(rules);
    expect(isSnapshot(project(rules, state))).toBe(true);
    expect(JSON.stringify(project(rules, state))).not.toContain(items[0].scientific);

    state = reduce(state, { type: "answer", playerId: "1", gameNumber: 1, round: 0, guess: 1 });
    // Solo, se revela apenas responde.
    const snapshot = project(rules, state);
    expect(isSnapshot(snapshot)).toBe(true);
    expect(revealedItem(snapshot.game!, 0)).toEqual(items[0]);
    expect(score(rules, snapshot.game!, "1")).toBe(1);
  });

  it("descarta ajustes de una categoría o dificultad que no existe", () => {
    expect(rules.isSettings(settings)).toBe(true);
    expect(rules.isSettings({ ...settings, category: "marte" })).toBe(false);
    expect(rules.isSettings({ ...settings, difficulty: "imposible" })).toBe(false);
  });
});

describe("categorías", () => {
  it("todas alcanzan para la partida más corta", () => {
    for (const category of categories) {
      expect(category.animals.length, category.id).toBeGreaterThanOrEqual(SIZE_MIN);
    }
  });
});
