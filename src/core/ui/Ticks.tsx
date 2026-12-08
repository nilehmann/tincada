import { useCopy } from "../copy";
import type { GameRules } from "../rules";
import { type AnyGame, correctness, revealedRounds } from "../session";
import type { PlayerId, Spec } from "../types";

/** Una ronda revelada sin respuesta propia no es un fallo: es una que no te tocó. */
function color<S extends Spec>(rules: GameRules<S>, game: AnyGame<S>, me: PlayerId | null, i: number): string {
  if (i >= revealedRounds(game)) return i === game.current ? "bg-ink" : "bg-line";
  if (me === null || game.rounds[i]?.guesses[me] === undefined) return "bg-post";
  return correctness(rules, game, i, me) ? "bg-ok" : "bg-warn";
}

export function Ticks<S extends Spec>(props: {
  rules: GameRules<S>;
  game: AnyGame<S>;
  me: PlayerId | null;
}) {
  const { rules, game, me } = props;
  const copy = useCopy();
  const total = game.settings.size;
  return (
    <ol
      aria-label={copy.round.progress}
      className="mb-7 grid gap-1"
      style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: total }, (_, i) => (
        <li
          key={i}
          aria-label={copy.round.tick(i + 1)}
          className={`h-1.5 rounded-full ${color(rules, game, me, i)}`}
        />
      ))}
    </ol>
  );
}
