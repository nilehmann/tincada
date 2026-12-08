import type { ReactNode } from "react";

import { useCopy } from "../copy";
import type { GameKit } from "../kit";
import { type AnyGame, correctness, revealedItem, scoreboard } from "../session";
import type { PlayerId, Snapshot, Spec } from "../types";

interface SummaryProps<S extends Spec, D> {
  kit: GameKit<S, D>;
  snapshot: Snapshot<S>;
  game: AnyGame<S>;
  me: PlayerId | null;
  /** Lo que elige el host para la partida siguiente. Sin esto, quien mira espera. */
  setup?: ReactNode;
}

export function Summary<S extends Spec, D>({ kit, snapshot, game, me, setup }: SummaryProps<S, D>) {
  const copy = useCopy();
  const table = scoreboard(kit.rules, game);
  const mine = table.find((row) => row.id === me);
  const score = mine?.score ?? 0;
  const total = game.settings.size;
  const { SummaryRow } = kit;

  return (
    <section className="mt-6">
      <h2 className="text-base font-semibold text-muted">
        {table.length > 1 ? copy.summary.board : copy.summary.mine}
      </h2>
      <p className="my-1 text-6xl leading-none font-extrabold text-sign">
        {copy.summary.score(score, total)}
      </p>
      <p className="mb-6">{copy.summary.notes.find(([min]) => score >= min * total)?.[1]}</p>

      {table.length > 1 && (
        <ol className="mb-6 border-t border-line">
          {table.map((row, i) => (
            <li
              key={row.id}
              className="flex items-baseline justify-between gap-3 border-b border-line py-2"
            >
              <span className="font-semibold">
                <span className="mr-2 text-muted">{i + 1}.</span>
                {snapshot.players[row.id]?.name ?? row.id}
                {row.id === me && <span className="ml-1.5 text-sm font-normal text-muted">{copy.players.me}</span>}
              </span>
              <span className="shrink-0 font-extrabold text-sign">{row.score}</span>
            </li>
          ))}
        </ol>
      )}

      <ol className="mb-6 border-t border-line">
        {game.rounds.map((round, i) => {
          const item = revealedItem(game, i);
          if (item === null) return null;
          const guess = me === null ? undefined : round.guesses[me];
          const correct = me !== null && correctness(kit.rules, game, i, me) === true;
          return (
            <li key={i} className="grid grid-cols-[1fr_auto] items-center gap-x-4 border-b border-line py-2.5">
              <div className="min-w-0">
                <SummaryRow item={item} guess={guess} />
              </div>
              <span className={`text-sm font-semibold ${correct ? "text-ok" : "text-miss"}`}>
                {guess === undefined
                  ? copy.summary.noAnswer
                  : correct
                    ? copy.summary.right
                    : copy.summary.wrong}
              </span>
            </li>
          );
        })}
      </ol>

      {setup ?? <p className="text-center text-sm text-muted">{copy.summary.waitingAgain}</p>}
    </section>
  );
}
