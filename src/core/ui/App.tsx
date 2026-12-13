import { Suspense, lazy, useCallback, useEffect, useState, type ReactNode } from "react";

import { CopyContext, useCopy } from "../copy";
import { useSession } from "../hooks/useSession";
import { type Theme, useTheme } from "../hooks/useTheme";
import type { GameKit } from "../kit";
import { codeFromHash } from "../net/code";
import type { Spec } from "../types";
import { Game } from "./Game";
import { Home } from "./Home";
import { ThemeToggle } from "./ThemeToggle";
import { BUTTON_GHOST, BUTTON_SIGN } from "./ui";

function Screen({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-5 text-center">
      {children}
    </div>
  );
}

/** El código viaja en el fragmento, así que un link o un QR entran derecho a la sala. */
const invited = codeFromHash(typeof location === "undefined" ? "" : location.hash);

/** `#banco` monta el banco de loopback: host y jugadores simulados en una sola pestaña. Se carga
 *  aparte para que no viaje en el bundle de quien viene a jugar. */
const bench = typeof location !== "undefined" && location.hash === "#banco";
const Harness = lazy(() =>
  import("../dev/Harness").then(({ Harness }) => ({ default: Harness })),
  // `lazy` pierde los parámetros de tipo del componente; se los devuelve la firma original.
) as unknown as typeof import("../dev/Harness").Harness;

type Loaded<D> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: D };

/** Lo que el juego necesita antes de poder sortear. */
function useData<D>(load: () => Promise<D>): Loaded<D> & { retry: () => void } {
  const [state, setState] = useState<Loaded<D>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setState({ status: "loading" });
    load().then(
      (data) => current && setState({ status: "ready", data }),
      (error: unknown) =>
        current &&
        setState({ status: "error", message: error instanceof Error ? error.message : String(error) }),
    );
    return () => {
      current = false;
    };
  }, [load, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}

/** Vuelve al selector, que vive un nivel arriba de cada juego. Solo va en el inicio: en medio de
 *  una partida, irse de la página es dejar sin host a la sala. */
function AllGames() {
  const copy = useCopy();
  return (
    <a
      href="../"
      className="absolute top-4 left-5 flex items-center gap-1 rounded-md py-1.5 pr-2 pl-1 text-sm font-semibold text-muted hover:bg-btn-hover hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warn"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0">
        <path
          d="M15 5.5l-6.5 6.5 6.5 6.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {copy.app.allGames}
    </a>
  );
}

function Session<S extends Spec, D>({ kit, data, theme }: { kit: GameKit<S, D>; data: D; theme: Theme }) {
  const copy = useCopy();
  const session = useSession(kit, data);

  if (session.status.status === "playing") return <Game kit={kit} session={session} theme={theme} />;

  return (
    <Screen>
      <div className="absolute top-4 right-5">
        <ThemeToggle pref={theme.pref} onPick={theme.set} />
      </div>
      {session.status.status === "home" && <AllGames />}
      <h1 className="text-4xl font-extrabold tracking-tight">{copy.app.title}</h1>

      {session.status.status === "opening" && <p className="text-muted">{session.status.message}</p>}

      {session.status.status === "failed" && (
        <>
          <p className="text-xl font-extrabold text-miss">{copy.app.openFailed}</p>
          <p className="max-w-sm text-muted">{session.status.message}</p>
          <button type="button" onClick={session.controls.dismissError} className={BUTTON_SIGN}>
            {copy.app.backHome}
          </button>
        </>
      )}

      {session.status.status === "home" && (
        <Home
          identity={session.identity}
          saved={session.saved}
          invited={invited}
          controls={session.controls}
        />
      )}
    </Screen>
  );
}

function Loader<S extends Spec, D>({ kit }: { kit: GameKit<S, D> }) {
  const copy = useCopy();
  const theme = useTheme();
  const loaded = useData(kit.load);

  if (loaded.status === "loading") {
    return (
      <Screen>
        <p className="text-muted">{copy.app.loading}</p>
      </Screen>
    );
  }

  if (loaded.status === "error") {
    return (
      <Screen>
        <p className="text-xl font-extrabold text-miss">{copy.app.loadFailed}</p>
        <p className="text-muted">{loaded.message}</p>
        <button type="button" onClick={loaded.retry} className={BUTTON_GHOST}>
          {copy.app.retry}
        </button>
      </Screen>
    );
  }

  if (bench) {
    return (
      <Suspense fallback={<Screen>Armando el banco…</Screen>}>
        <Harness kit={kit} data={loaded.data} theme={theme} />
      </Suspense>
    );
  }
  return <Session kit={kit} data={loaded.data} theme={theme} />;
}

/** La aplicación entera de un juego: lo carga, y de ahí en adelante es la misma para todos. */
export function App<S extends Spec, D>({ kit }: { kit: GameKit<S, D> }) {
  return (
    <CopyContext value={kit.copy}>
      <Loader kit={kit} />
    </CopyContext>
  );
}
