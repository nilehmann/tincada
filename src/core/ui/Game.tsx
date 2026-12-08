import { useEffect, useRef } from "react";

import { useCopy } from "../copy";
import type { Session } from "../hooks/useSession";
import type { Theme } from "../hooks/useTheme";
import type { GameKit } from "../kit";
import type { SessionView } from "../net/runtime";
import { type AnyGame, answered, guessOf, phase, revealedItem, score, shownItem } from "../session";
import type { PlayerId, Snapshot, Spec } from "../types";
import { Connection } from "./Connection";
import { Lobby } from "./Lobby";
import { Next } from "./Next";
import { Players } from "./Players";
import { Setup } from "./Setup";
import { Summary } from "./Summary";
import { ThemeToggle } from "./ThemeToggle";
import { Ticks } from "./Ticks";
import { BUTTON_GHOST } from "./ui";

/** Quiénes no acusaron el último cambio que había que acusar. El host cuenta siempre al día:
 *  es de donde sale la verdad. Un ack prueba que llegó, no que siga ahí, así que esto es
 *  información y no un permiso: los botones de revelar y avanzar nunca se bloquean. */
function behind<S extends Spec>(snapshot: Snapshot<S>, view: SessionView<S>): Set<PlayerId> {
  if (view.awaited === 0) return new Set();
  return new Set(
    snapshot.participants.filter(
      (id) => id !== snapshot.hostId && (view.acked[id] ?? 0) < view.awaited,
    ),
  );
}

interface GameProps<S extends Spec, D> {
  kit: GameKit<S, D>;
  session: Session<S>;
  theme: Theme;
  /** El banco de loopback monta varias pantallas a la vez y ahí el atajo sobra. */
  keyboard?: boolean;
}

export function Game<S extends Spec, D>({ kit, session, theme, keyboard = true }: GameProps<S, D>) {
  const copy = useCopy();
  const { view, isHost, code } = session;
  const { snapshot, me } = view;
  const game = snapshot?.game ?? null;
  const where = phase(game);

  const nextRef = useRef<HTMLButtonElement>(null);
  const againRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (where === "revealed" && isHost) nextRef.current?.focus({ preventScroll: true });
  }, [where, isHost, game?.current]);

  useEffect(() => {
    if (where === "summary" && isHost) againRef.current?.focus({ preventScroll: true });
  }, [where, isHost]);

  // Sin `me` no hay nada que tocar: el host todavía no dijo quién es esta persona, así que un
  // tablero interactivo sería una pantalla de botones que no hacen nada.
  if (!snapshot || me === null) {
    return (
      <Shell theme={theme} onLeave={session.controls.goHome}>
        <p className="mt-6 text-muted">{copy.app.askingWhoAmI}</p>
        <Connection unreachable={view.unreachable} late={false} onRefresh={session.refresh} />
      </Shell>
    );
  }

  const missing = (it: AnyGame<S>): string | null => {
    if (snapshot.participants.length < 2) return null;
    const done = answered(it);
    return copy.round.missing(snapshot.participants.filter((id) => !done.has(id)).length);
  };

  const setup = (label: string) =>
    isHost ? (
      <Setup
        ref={againRef}
        kit={kit}
        value={session.settings}
        onChange={session.setSettings}
        onStart={session.newGame}
        label={label}
        busy={session.starting.busy}
        error={session.starting.error}
      />
    ) : undefined;

  const mine = game ? guessOf(game, me) : undefined;
  const selected = view.pending ?? mine ?? null;
  const shown = game ? shownItem(game) : null;
  const item = game ? revealedItem(game, game.current) : null;
  const alone = snapshot.participants.length < 2;
  const late = isHost ? behind(snapshot, view) : undefined;
  const total = snapshot.participants.length;
  const upToDate = late ? copy.round.upToDate(total - late.size, total) : undefined;
  const { Round } = kit;

  return (
    <Shell
      theme={theme}
      onLeave={session.controls.goHome}
      progress={
        game && where !== "summary" ? (
          <p className="text-right text-sm text-muted">
            <span className="block">
              {copy.round.counter(game.current + 1, game.settings.size)}
            </span>
            <span className="block font-semibold text-ink">
              {copy.round.score(score(kit.rules, game, me))}
            </span>
          </p>
        ) : null
      }
    >
      {where === "lobby" || !game || shown === null ? (
        <Lobby snapshot={snapshot} me={me} code={code} setup={setup(copy.lobby.start)} />
      ) : where === "summary" ? (
        <Summary kit={kit} snapshot={snapshot} game={game} me={me} setup={setup(copy.summary.again)} />
      ) : (
        <section aria-live="polite">
          <Ticks rules={kit.rules} game={game} me={me} />

          <Round
            shown={shown}
            item={item}
            mine={mine}
            selected={selected}
            onAnswer={session.answer}
            waiting={missing(game)}
            keyboard={keyboard && where === "answering"}
          />

          {!alone && (isHost || item !== null) && (
            <>
              <h2 className="mt-8 text-base font-semibold text-muted">
                {item !== null ? copy.round.whoFell : (missing(game) ?? copy.round.room)}
              </h2>
              <Players snapshot={snapshot} game={game} rules={kit.rules} me={me} behind={late} />
              {isHost && item === null && (
                <button
                  type="button"
                  onClick={session.reveal}
                  className="mt-4 min-h-13 w-full cursor-pointer rounded-lg border-2 border-ink bg-btn px-4 py-4 text-lg font-extrabold text-ink hover:bg-btn-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warn"
                >
                  {copy.round.reveal}
                </button>
              )}
            </>
          )}

          {item !== null && (
            <Next
              ref={nextRef}
              last={game.current + 1 === game.settings.size}
              onNext={isHost ? session.next : undefined}
              upToDate={alone ? undefined : upToDate}
            />
          )}
        </section>
      )}

      {!isHost && (
        <Connection unreachable={view.unreachable} late={view.late} onRefresh={session.refresh} />
      )}
    </Shell>
  );
}

interface ShellProps {
  children: React.ReactNode;
  theme: Theme;
  onLeave: () => void;
  progress?: React.ReactNode;
}

function Shell({ children, theme, onLeave, progress }: ShellProps) {
  const copy = useCopy();
  return (
    <main className="mx-auto max-w-xl px-5 pt-5 pb-10">
      <header className="flex items-baseline justify-between gap-4">
        <h1 className="text-xl font-extrabold tracking-tight">
          <button type="button" onClick={onLeave} className="cursor-pointer">
            {copy.app.title}
          </button>
        </h1>
        <div className="flex items-center gap-3">
          {progress}
          <ThemeToggle pref={theme.pref} onPick={theme.set} />
        </div>
      </header>

      {children}

      <footer className="mt-10 border-t border-line pt-3 text-xs text-muted">
        <button type="button" onClick={onLeave} className={`${BUTTON_GHOST} mb-3`}>
          {copy.app.leave}
        </button>
        <p>{copy.app.credits}</p>
      </footer>
    </main>
  );
}
