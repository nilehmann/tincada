import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import type { CoreCopy } from "../copy";
import type { GameKit } from "../kit";
import { createClient } from "../net/client";
import { newCode } from "../net/code";
import { createHost } from "../net/host";
import { createNullTransport } from "../net/null";
import { createRoom, openRoom } from "../net/open";
import { EMPTY_VIEW, type SessionRuntime, type SessionView } from "../net/runtime";
import { RoomError, type Transport, wire } from "../net/transport";
import { createSession } from "../session";
import { loadIdentity, rememberName, rememberRoom } from "../storage/identity";
import { type Saved, type Slot, hostStorage } from "../storage/session";
import { loadSettings, saveSettings } from "../storage/settings";
import type { Identity, RoomCode, SessionState, Spec } from "../types";

export type SessionStatus =
  | { status: "home" }
  | { status: "opening"; message: string }
  | { status: "failed"; message: string }
  | { status: "playing" };

export interface SessionControls {
  playSolo(): void;
  createRoom(name: string): void;
  joinRoom(code: RoomCode, name: string): void;
  /** Reabrir lo guardado. Del lado del host es la única copia autoritativa que hay. */
  resume(slot: Slot): void;
  forgetSaved(slot: Slot): void;
  goHome(): void;
  dismissError(): void;
}

/** El sorteo de la partida siguiente. Solo existe en el host, y puede tardar: Animales le pide
 *  las fotos a iNaturalist antes de difundir nada. */
export interface Starting {
  busy: boolean;
  error: string | null;
}

export interface Session<S extends Spec> {
  status: SessionStatus;
  view: SessionView<S>;
  /** null jugando solo: existe igual, pero no hay a quién invitárselo. */
  code: RoomCode | null;
  isHost: boolean;
  identity: Identity;
  /** Lo que quedó guardado, para ofrecerlo desde el inicio. */
  saved: Saved<S>;
  answer(guess: S["guess"]): void;
  reveal(): void;
  next(): void;
  refresh(): void;
  /** Lo que el host tiene elegido para la partida siguiente. */
  settings: S["settings"];
  setSettings(settings: S["settings"]): void;
  /** Sortea con `settings` y empieza. */
  newGame(): void;
  starting: Starting;
  controls: SessionControls;
}

/** El enganche del runtime a React. Separado para que el banco de loopback arme sus asientos
 *  con los mismos componentes que la aplicación. */
export function useSessionView<S extends Spec>(runtime: SessionRuntime<S> | null): SessionView<S> {
  const subscribe = useCallback(
    (onChange: () => void) => runtime?.subscribe(onChange) ?? (() => {}),
    [runtime],
  );
  const getView = useCallback(
    (): SessionView<S> => runtime?.getView() ?? (EMPTY_VIEW as SessionView<S>),
    [runtime],
  );
  return useSyncExternalStore(subscribe, getView, getView);
}

/** Sortea y empieza, cuidando que un sorteo lento no pise nada si mientras tanto cambió el
 *  runtime. Lo usan la aplicación y el banco. */
export function useNewGame<S extends Spec, D>(
  kit: GameKit<S, D>,
  data: D,
  runtime: SessionRuntime<S> | null,
  settings: S["settings"],
): { newGame: () => void; starting: Starting } {
  const [starting, setStarting] = useState<Starting>({ busy: false, error: null });
  const token = useRef(0);

  useEffect(() => {
    token.current += 1;
    setStarting({ busy: false, error: null });
  }, [runtime]);

  const newGame = useCallback(() => {
    if (!runtime) return;
    const mine = ++token.current;
    setStarting({ busy: true, error: null });
    kit.build(data, settings).then(
      ({ settings: built, items }) => {
        if (mine !== token.current) return;
        runtime.start(built, items);
        setStarting({ busy: false, error: null });
      },
      (error: unknown) => {
        if (mine !== token.current) return;
        setStarting({ busy: false, error: message(error, kit.copy) });
      },
    );
  }, [kit, data, runtime, settings]);

  return { newGame, starting };
}

type Role = "host" | "guest";

interface Live<S extends Spec> {
  runtime: SessionRuntime<S>;
  role: Role;
  /** null cuando no hay a quién invitar. */
  code: RoomCode | null;
}

/** Los errores del protocolo vienen sin texto: cada juego los cuenta con sus palabras. */
function message(error: unknown, copy: CoreCopy): string {
  if (error instanceof RoomError) {
    return error.kind === "noRoom"
      ? copy.errors.noRoom
      : copy.errors.noBroker(error.failures.map(copy.errors.brokerSilent));
  }
  return error instanceof Error ? error.message : String(error);
}

/** Une reducer, transporte y persistencia. Es lo único que sabe qué transporte le toca a cada
 *  modo; de ahí para arriba las pantallas solo miran el estado. */
export function useSession<S extends Spec, D>(kit: GameKit<S, D>, data: D): Session<S> {
  const { rules, copy } = kit;
  const game = rules.id;
  const store = useMemo(() => hostStorage(rules), [rules]);
  const channel = useMemo(() => wire(rules), [rules]);

  const [identity, setIdentity] = useState<Identity>(() => loadIdentity(game));
  const [saved, setSaved] = useState<Saved<S>>(() => store.loadSaved());
  const [status, setStatus] = useState<SessionStatus>({ status: "home" });
  const [live, setLive] = useState<Live<S> | null>(null);
  const [settings, setSettingsState] = useState<S["settings"]>(() => loadSettings(rules));

  // El pedido en curso: si alguien vuelve al inicio mientras se abre una sala, lo que llegue
  // después se descarta en vez de pisar la pantalla.
  const attempt = useRef(0);
  const liveRef = useRef<Live<S> | null>(null);

  // Solo el runtime vivo se apaga, y recién cuando lo reemplaza otro o se desmonta todo.
  useEffect(() => {
    liveRef.current = live;
    return () => live?.runtime.stop();
  }, [live]);

  const view = useSessionView(live?.runtime ?? null);

  /** El teléfono guardado en el bolsillo es el caso real, y el único disparador del cliente. */
  useEffect(() => {
    if (!live || live.role !== "guest") return;
    const onVisible = () => {
      if (document.visibilityState === "visible") live.runtime.refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [live]);

  const controls = useMemo<SessionControls>(() => {
    const begin = (what: string) => {
      attempt.current += 1;
      setStatus({ status: "opening", message: what });
      return attempt.current;
    };
    const current = (token: number) => token === attempt.current;
    const fail = (token: number) => (error: unknown) => {
      if (current(token)) setStatus({ status: "failed", message: message(error, copy) });
    };

    /** El host guarda en su cajón; el jugador no guarda nada de la partida. Todavía no escribe
     *  nada: si el pedido ya quedó viejo, este runtime se descarta sin haber pisado nada. */
    const hostOn = (state: SessionState<S>, transport: Transport<S>, slot: Slot): SessionRuntime<S> =>
      createHost({
        rules,
        state,
        transport,
        onChange: (next) => {
          store.save(slot, next);
          setSaved((it) => ({ ...it, [slot]: next }));
        },
      });

    const keep = (slot: Slot, state: SessionState<S>) => {
      store.save(slot, state);
      setSaved((it) => ({ ...it, [slot]: state }));
    };

    return {
      playSolo() {
        const token = begin(copy.opening.solo);
        // Una sala de un jugador que es su propio host y no se conecta a ninguna parte. Parte
        // en el lobby, que jugando solo es donde se elige la partida.
        const state = createSession<S>(
          newCode(0),
          identity.deviceId,
          identity.name || copy.home.soloName,
          Date.now(),
        );
        const runtime = hostOn(state, createNullTransport(), "solo");
        if (!current(token)) return runtime.stop();
        keep("solo", state);
        setLive({ runtime, role: "host", code: null });
        setStatus({ status: "playing" });
      },

      createRoom(name: string) {
        const token = begin(copy.opening.create);
        setIdentity(rememberName(game, identity, name));
        void createRoom(channel, identity.deviceId)
          .then(({ code, transport }) => {
            const state = createSession<S>(code, identity.deviceId, name, Date.now());
            const runtime = hostOn(state, transport, "room");
            if (!current(token)) return runtime.stop();
            keep("room", state);
            setIdentity(rememberRoom(game, rememberName(game, identity, name), code));
            setLive({ runtime, role: "host", code });
            setStatus({ status: "playing" });
          })
          .catch(fail(token));
      },

      joinRoom(code: RoomCode, name: string) {
        const token = begin(copy.opening.join);
        setIdentity(rememberName(game, identity, name));
        void openRoom(channel, code, "client", identity.deviceId)
          .then((transport) => {
            const runtime = createClient({ transport, deviceId: identity.deviceId, name });
            if (!current(token)) return runtime.stop();
            setIdentity(rememberRoom(game, rememberName(game, identity, name), code));
            setLive({ runtime, role: "guest", code });
            setStatus({ status: "playing" });
          })
          .catch(fail(token));
      },

      resume(slot: Slot) {
        const state = store.load(slot);
        if (!state) return;
        const shared = slot === "room";
        const token = begin(shared ? copy.opening.reopenRoom : copy.opening.resumeSolo);
        const transport = shared
          ? openRoom(channel, state.code, "host", identity.deviceId)
          : Promise.resolve<Transport<S>>(createNullTransport());
        void transport
          .then((it) => {
            const runtime = hostOn(state, it, slot);
            if (!current(token)) return runtime.stop();
            setLive({ runtime, role: "host", code: shared ? state.code : null });
            setStatus({ status: "playing" });
            // Difundir al reabrir es lo que pone al día a quienes quedaron esperando.
            runtime.refresh();
          })
          .catch(fail(token));
      },

      forgetSaved(slot: Slot) {
        const state = store.load(slot);
        store.clear(slot);
        setSaved((it) => ({ ...it, [slot]: null }));
        // Olvidar la sala que uno mismo hosteaba también borra el atajo para volver a ella:
        // si no, el inicio ofrecería entrar como jugador a una sala que ya no tiene host.
        if (state && identity.lastRoomCode === state.code) {
          setIdentity(rememberRoom(game, identity, null));
        }
      },

      goHome() {
        attempt.current += 1;
        // El jugador avisa que se va; el host nunca se saca a sí mismo de su propia sala.
        liveRef.current?.runtime.leave();
        // Salir a mano es terminar con esa sala: cerrar la app no, y por eso ahí sí se ofrece
        // volver. El host no la olvida, que su estado es la única copia autoritativa.
        if (liveRef.current?.role === "guest") setIdentity(rememberRoom(game, identity, null));
        setLive(null);
        setStatus({ status: "home" });
        setSaved(store.loadSaved());
      },

      dismissError() {
        attempt.current += 1;
        setStatus({ status: "home" });
      },
    };
  }, [rules, copy, game, store, channel, identity]);

  const runtime = live?.runtime ?? null;
  const { newGame, starting } = useNewGame(kit, data, runtime, settings);
  const setSettings = useCallback(
    (next: S["settings"]) => {
      saveSettings(rules, next);
      setSettingsState(next);
    },
    [rules],
  );

  return {
    status,
    view,
    code: live?.code ?? null,
    isHost: live?.role === "host",
    identity,
    saved,
    answer: useCallback((guess: S["guess"]) => runtime?.answer(guess), [runtime]),
    reveal: useCallback(() => runtime?.reveal(), [runtime]),
    next: useCallback(() => runtime?.next(), [runtime]),
    refresh: useCallback(() => runtime?.refresh(), [runtime]),
    settings,
    setSettings,
    newGame,
    starting,
    controls,
  };
}
