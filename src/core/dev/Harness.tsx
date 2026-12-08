import { useMemo, useRef, useState } from "react";

import { type Session, useNewGame, useSessionView } from "../hooks/useSession";
import type { Theme } from "../hooks/useTheme";
import type { GameKit } from "../kit";
import { createClient } from "../net/client";
import { newCode } from "../net/code";
import { createHost } from "../net/host";
import { type Destination, createLoopback } from "../net/loopback";
import type { SessionRuntime } from "../net/runtime";
import type { ClientMessage, HostMessage } from "../net/transport";
import { createSession } from "../session";
import type { Spec } from "../types";
import { Game } from "../ui/Game";

/** Qué se tira a propósito. Es lo que deja ver a mano que los reenvíos y el botón de refrescar
 *  hacen lo que dicen. */
interface Losses {
  broadcasts: boolean;
  answers: boolean;
  hellos: boolean;
}

const LOSSES: [key: keyof Losses, label: string][] = [
  ["broadcasts", "tirar difusiones"],
  ["answers", "tirar respuestas"],
  ["hellos", "tirar hellos"],
];

const NAMES = ["Ana", "Beto", "Caro", "Dani", "Eli", "Fabi", "Gabo"];

interface SeatProps<S extends Spec, D> {
  kit: GameKit<S, D>;
  runtime: SessionRuntime<S>;
  isHost: boolean;
  code: string;
  data: D;
  theme: Theme;
  title: string;
}

/** Una pantalla entera, con los mismos componentes que usa la aplicación. */
function Seat<S extends Spec, D>({ kit, runtime, isHost, code, data, theme, title }: SeatProps<S, D>) {
  const view = useSessionView(runtime);
  const [settings, setSettings] = useState<S["settings"]>(kit.rules.defaultSettings);
  const { newGame, starting } = useNewGame(kit, data, runtime, settings);
  const nada = () => {};
  const session: Session<S> = {
    status: { status: "playing" },
    view,
    code,
    isHost,
    identity: { deviceId: "", name: title, lastRoomCode: code },
    saved: { room: null, solo: null },
    answer: (guess: S["guess"]) => runtime.answer(guess),
    reveal: () => runtime.reveal(),
    next: () => runtime.next(),
    refresh: () => runtime.refresh(),
    settings,
    setSettings,
    newGame,
    starting,
    controls: {
      playSolo: nada,
      createRoom: nada,
      joinRoom: nada,
      resume: nada,
      forgetSaved: nada,
      goHome: nada,
      dismissError: nada,
    },
  };

  return (
    <div className="min-w-0 rounded-lg border-2 border-line">
      <p className="border-b border-line bg-btn px-3 py-1.5 text-sm font-extrabold">
        {title}
        {isHost && <span className="ml-2 font-normal text-muted">host</span>}
        {view.unreachable && <span className="ml-2 font-normal text-miss">no alcanza al host</span>}
      </p>
      <div className="max-h-[80vh] overflow-y-auto">
        <Game kit={kit} session={session} theme={theme} keyboard={false} />
      </div>
    </div>
  );
}

/** Varios jugadores simulados en una pestaña, para desarrollar sin broker. No persiste nada: los
 *  asientos comparten el `localStorage` del navegador y se pisarían entre ellos. */
export function Harness<S extends Spec, D>({ kit, data, theme }: { kit: GameKit<S, D>; data: D; theme: Theme }) {
  const [losses, setLosses] = useState<Losses>({
    broadcasts: false,
    answers: false,
    hellos: false,
  });
  const [guests, setGuests] = useState(2);

  // El filtro lee la referencia, así que marcar una casilla no rearma el bus ni tira la sala.
  const current = useRef(losses);
  current.current = losses;

  const room = useMemo(() => {
    const drop = (msg: ClientMessage<S> | HostMessage<S>, to: Destination) => {
      const { broadcasts, answers, hellos } = current.current;
      if (broadcasts && to === "all" && msg.t === "snapshot") return true;
      if (answers && msg.t === "answer") return true;
      return hellos && msg.t === "hello";
    };
    const bus = createLoopback<S>({ drop });
    const code = newCode(0);
    const host = createHost({
      rules: kit.rules,
      state: createSession<S>(code, "banco-host", "Nico", Date.now()),
      transport: bus.host(),
    });
    const seats = new Map<number, SessionRuntime<S>>();
    return {
      code,
      host,
      guest(i: number): SessionRuntime<S> {
        const seat = seats.get(i);
        if (seat) return seat;
        const deviceId = `banco-${i}`;
        const fresh = createClient<S>({ transport: bus.client(deviceId), deviceId, name: NAMES[i] });
        seats.set(i, fresh);
        return fresh;
      },
    };
  }, [kit]);

  return (
    <div className="px-4 py-4">
      <header className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <h1 className="text-lg font-extrabold">Banco de pruebas · sala {room.code}</h1>
        {LOSSES.map(([key, label]) => (
          <label key={key} className="flex cursor-pointer items-center gap-1.5 text-sm">
            <input
              type="checkbox"
              checked={losses[key]}
              onChange={(event) => setLosses((it) => ({ ...it, [key]: event.target.checked }))}
            />
            {label}
          </label>
        ))}
        <button
          type="button"
          className="cursor-pointer rounded-md border border-line px-2 py-1 text-sm font-semibold"
          onClick={() => setGuests((n) => Math.min(n + 1, NAMES.length))}
        >
          Agregar jugador
        </button>
      </header>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(20rem,1fr))] gap-4">
        <Seat kit={kit} runtime={room.host} isHost code={room.code} data={data} theme={theme} title="Nico" />
        {Array.from({ length: guests }, (_, i) => (
          <Seat
            kit={kit}
            key={i}
            runtime={room.guest(i)}
            isHost={false}
            code={room.code}
            data={data}
            theme={theme}
            title={NAMES[i]}
          />
        ))}
      </div>
    </div>
  );
}
