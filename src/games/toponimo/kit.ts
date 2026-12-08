import type { GameKit } from "../../core/kit";
import { COPY } from "./copy";
import { Round } from "./Round";
import { rules } from "./rules";
import { SummaryRow } from "./SummaryRow";
import { buildToponyms } from "./toponyms";
import type { GameData, Toponimo } from "./types";

/** Carga `game_data.json` desde los assets del sitio. */
async function load(): Promise<GameData> {
  const res = await fetch(`${import.meta.env.BASE_URL}game_data.json`);
  if (!res.ok) throw new Error(COPY.errors.http(res.status));
  return (await res.json()) as GameData;
}

export const kit: GameKit<Toponimo, GameData> = {
  rules,
  copy: COPY,
  load,
  build: (data, settings) =>
    Promise.resolve({ settings, items: buildToponyms(data, settings.size) }),
  Round,
  SummaryRow,
};
