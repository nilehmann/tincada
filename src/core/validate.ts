import { type GameRules, isSize } from "./rules";
import type { Game, PublicGame, SessionState, Snapshot, Spec } from "./types";

/** Lo que llega del cable y lo que vuelve de `localStorage` son las dos entradas que nadie de
 *  adentro escribió: el broker es público y cualquiera puede publicar ahí, y lo guardado puede
 *  venir de otra versión de la aplicación. No se trata de desconfiar de la sala —el diseño ya
 *  asume confianza total adentro— sino de que un payload raro no rompa la pantalla.
 *
 *  Se mira la forma, no el sentido: que las claves existan y sean del tipo que dicen. Lo que no
 *  cumpla se descarta entero, porque medio mensaje aplicado es peor que ninguno. Lo propio de
 *  cada juego —el contenido de una ronda, la respuesta, los ajustes— lo miran sus `GameRules`. */

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isRecordOf(value: unknown, ok: (entry: unknown) => boolean): boolean {
  return isObject(value) && Object.values(value).every(ok);
}

function isPlayers(value: unknown): boolean {
  return isRecordOf(
    value,
    (player) => isObject(player) && typeof player.id === "string" && typeof player.name === "string",
  );
}

function isIds(value: unknown): boolean {
  return Array.isArray(value) && value.every((id) => typeof id === "string");
}

export interface Validators<S extends Spec> {
  /** El del host: todas las rondas destapadas, porque es quien las sorteó. */
  isGame(value: unknown): value is Game<S>;
  /** El que viaja: recortado en `current + 1`, y con la ronda en curso tapada hasta el reveal. */
  isPublicGame(value: unknown): value is PublicGame<S>;
  isSnapshot(value: unknown): value is Snapshot<S>;
  isSessionState(value: unknown): value is SessionState<S>;
}

export function validators<S extends Spec>(rules: GameRules<S>): Validators<S> {
  const isSettings = (value: unknown): boolean =>
    isObject(value) && isSize(value.size) && rules.isSettings(value);

  const isRound = (value: unknown, revealed: boolean): boolean =>
    isObject(value) &&
    (revealed ? rules.isItem(value.item) : rules.isHidden(value.item)) &&
    isRecordOf(value.guesses, rules.isGuess);

  const hasGameShape = (value: unknown): value is Record<string, unknown> =>
    isObject(value) &&
    typeof value.number === "number" &&
    typeof value.current === "number" &&
    typeof value.revealed === "boolean" &&
    (value.finishedAt === null || typeof value.finishedAt === "number") &&
    isSettings(value.settings) &&
    Array.isArray(value.rounds);

  const isGame = (value: unknown): value is Game<S> =>
    hasGameShape(value) && (value.rounds as unknown[]).every((round) => isRound(round, true));

  const isPublicGame = (value: unknown): value is PublicGame<S> => {
    if (!hasGameShape(value)) return false;
    const rounds = value.rounds as unknown[];
    const last = rounds.length - 1;
    return rounds.every((round, i) => isRound(round, i < last || value.revealed === true));
  };

  const hasSessionShape = (value: unknown): value is Record<string, unknown> =>
    isObject(value) &&
    typeof value.version === "number" &&
    Number.isFinite(value.version) &&
    typeof value.code === "string" &&
    typeof value.hostId === "string" &&
    typeof value.createdAt === "number" &&
    isPlayers(value.players) &&
    isIds(value.participants);

  return {
    isGame,
    isPublicGame,
    isSnapshot: (value): value is Snapshot<S> =>
      hasSessionShape(value) && (value.game === null || isPublicGame(value.game)),
    isSessionState: (value): value is SessionState<S> =>
      hasSessionShape(value) &&
      isRecordOf(value.devices, (id) => typeof id === "string") &&
      Array.isArray(value.history) &&
      value.history.every(isGame) &&
      (value.game === null || isGame(value.game)),
  };
}
