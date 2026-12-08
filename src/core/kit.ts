import type { ComponentType } from "react";

import type { CoreCopy } from "./copy";
import type { GameRules } from "./rules";
import type { Spec } from "./types";

/** Lo que la pantalla de una ronda recibe del núcleo. El juego decide cómo se ve; el núcleo
 *  decide qué está tapado y qué ya eligió quien mira. */
export interface RoundProps<S extends Spec> {
  /** La ronda en pantalla: tapada hasta el reveal, entera después. */
  shown: S["hidden"] | S["item"];
  /** La ronda destapada, o null mientras se responde. */
  item: S["item"] | null;
  /** Lo que respondió quien mira, según el último snapshot. */
  mine: S["guess"] | undefined;
  /** Lo que hay que marcar: lo recién tocado mientras el host no confirma, o `mine`. */
  selected: S["guess"] | null;
  onAnswer: (guess: S["guess"]) => void;
  /** Cuántos faltan, o null cuando no hay a quién esperar. */
  waiting: string | null;
  /** Si los atajos de teclado están activos. El banco monta varias pantallas a la vez. */
  keyboard: boolean;
}

export interface SummaryRowProps<S extends Spec> {
  item: S["item"];
  guess: S["guess"] | undefined;
}

export interface SettingsProps<S extends Spec> {
  value: S["settings"];
  onChange: (settings: S["settings"]) => void;
}

/** Una partida sorteada. El largo puede quedar más corto que el pedido —a Animales le puede
 *  faltar foto para alguna especie—, así que los ajustes vuelven con el largo real. */
export interface Built<S extends Spec> {
  settings: S["settings"];
  items: S["item"][];
}

/** Todo lo que un juego le entrega al núcleo para que lo monte. `D` es lo que el juego carga
 *  antes de poder sortear: el `game_data.json` de Topónimo, nada en Animales. */
export interface GameKit<S extends Spec, D> {
  rules: GameRules<S>;
  copy: CoreCopy;
  load(): Promise<D>;
  /** Sortea una partida. Corre solo en el host. */
  build(data: D, settings: S["settings"]): Promise<Built<S>>;
  Round: ComponentType<RoundProps<S>>;
  /** Una fila del resumen: qué era y cómo le fue a quien mira. */
  SummaryRow: ComponentType<SummaryRowProps<S>>;
  /** Lo que el juego elige además del largo. */
  Settings?: ComponentType<SettingsProps<S>>;
}
