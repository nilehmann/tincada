import type { GameKit } from "../../core/kit";
import { build } from "./build";
import { COPY } from "./copy";
import { Round } from "./Round";
import { rules } from "./rules";
import { Settings } from "./Settings";
import { SummaryRow } from "./SummaryRow";
import type { Animales } from "./types";

/** Los animales vienen en el bundle, así que no hay nada que cargar antes de jugar: las fotos se
 *  piden al sortear cada partida. */
export const kit: GameKit<Animales, null> = {
  rules,
  copy: COPY,
  load: () => Promise.resolve(null),
  build: (_data, settings) => build(settings),
  Round,
  SummaryRow,
  Settings,
};
