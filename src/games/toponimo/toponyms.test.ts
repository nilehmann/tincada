import { describe, expect, it } from "vitest";

import { fakeGameData } from "./fixtures";
import { buildToponyms, realCount } from "./toponyms";

describe("sorteo de letreros", () => {
  it("con largo par va mitad y mitad", () => {
    expect(realCount(10)).toBe(5);
    expect(realCount(30)).toBe(15);
  });

  it("con largo impar el que sobra cae de cualquiera de los dos lados", () => {
    expect(realCount(15, () => 0)).toBe(7);
    expect(realCount(15, () => 0.9)).toBe(8);
    expect(realCount(5, () => 0.9)).toBe(3);
  });

  it("arma exactamente el largo pedido, sin repetir nombres", () => {
    const toponyms = buildToponyms(fakeGameData, 6);
    expect(toponyms).toHaveLength(6);
    expect(toponyms.filter((t) => t.real)).toHaveLength(3);
  });
});
