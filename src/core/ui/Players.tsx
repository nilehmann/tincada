import { useCopy } from "../copy";
import type { GameRules } from "../rules";
import { type AnyGame, correctness } from "../session";
import type { PlayerId, Snapshot, Spec } from "../types";

interface PlayersProps<S extends Spec> {
  snapshot: Snapshot<S>;
  game: AnyGame<S> | null;
  /** Con qué se compara una respuesta. Hace falta solo con una partida abierta. */
  rules?: GameRules<S>;
  me: PlayerId | null;
  /** Quiénes no acusaron el último cambio que había que acusar. Solo lo sabe el host. */
  behind?: Set<PlayerId>;
}

/** Quiénes están en la sala ahora. Con una partida abierta, de acá sale la marca de quién
 *  respondió; quien se fue no aparece, aunque sus respuestas sigan contando en el marcador. */
export function Players<S extends Spec>({ snapshot, game, rules, me, behind }: PlayersProps<S>) {
  const copy = useCopy();
  const ids = snapshot.participants;
  const round = game?.rounds[game.current];

  return (
    <ul className="mt-6 border-t border-line">
      {ids.map((id) => {
        const player = snapshot.players[id];
        if (!player) return null;
        const guess = round?.guesses[id];
        const correct = game && rules ? correctness(rules, game, game.current, id) : null;
        return (
          <li key={id} className="flex items-baseline justify-between gap-3 border-b border-line py-2">
            <span className="font-semibold">
              {player.name}
              {id === me && <span className="ml-1.5 text-sm font-normal text-muted">{copy.players.me}</span>}
              {id === snapshot.hostId && (
                <span className="ml-1.5 text-sm font-normal text-muted">{copy.players.host}</span>
              )}
            </span>
            <span className="shrink-0 text-right text-sm">
              {game === null ? null : correct !== null ? (
                <span className={correct ? "font-semibold text-ok" : "font-semibold text-miss"}>
                  {guess === undefined
                    ? copy.players.noAnswer
                    : correct
                      ? copy.players.right
                      : copy.players.wrong}
                </span>
              ) : (
                <span className={guess === undefined ? "text-muted" : "font-semibold text-ok"}>
                  {guess === undefined ? copy.players.thinking : copy.players.answered}
                </span>
              )}
              {behind?.has(id) && <span className="ml-2 text-muted">{copy.players.behind}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
