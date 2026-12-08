import { isLocal } from "../net/open";
import { type GameRules, isSize } from "../rules";
import type { Spec } from "../types";
import { readJson, scopeForTesting, writeJson } from "./local";

/** Lo último que eligió el host, para ofrecérselo igual en la partida siguiente y en la próxima
 *  visita. Es una preferencia y no parte de la sala: lo que se juega viaja en `game.settings`. */
const key = (game: string) => `${game}:ajustes`;
const scope = () => scopeForTesting(isLocal());

export function loadSettings<S extends Spec>(rules: GameRules<S>): S["settings"] {
  const stored = readJson<unknown>(key(rules.id), scope());
  const ok =
    typeof stored === "object" &&
    stored !== null &&
    isSize((stored as { size?: unknown }).size) &&
    rules.isSettings(stored);
  return ok ? (stored as S["settings"]) : rules.defaultSettings;
}

export function saveSettings<S extends Spec>(rules: GameRules<S>, settings: S["settings"]): void {
  writeJson(key(rules.id), settings, scope());
}
