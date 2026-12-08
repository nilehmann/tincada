import { type ReactNode, useState } from "react";

import { useCopy } from "../copy";
import { roomLink } from "../net/code";
import type { PlayerId, RoomCode, Snapshot, Spec } from "../types";
import { Players } from "./Players";
import { Qr } from "./Qr";
import { BUTTON_GHOST } from "./ui";

interface LobbyProps<S extends Spec> {
  snapshot: Snapshot<S>;
  me: PlayerId | null;
  /** null jugando solo: la sala tiene código igual, pero no hay a quién invitárselo. */
  code: RoomCode | null;
  /** Lo que elige el host y el botón de empezar. Sin esto, quien mira es un jugador que espera. */
  setup?: ReactNode;
}

/** El código se muestra en grupos de a tres para que se dicte sin perder el hilo. */
function spaced(code: RoomCode): string {
  return `${code.slice(0, 3)} ${code.slice(3)}`;
}

function Invite({ code }: { code: RoomCode }) {
  const copy = useCopy();
  const link = roomLink(code);
  const [copied, setCopied] = useState(false);

  return (
    <div className="mt-6 flex flex-col items-center gap-3">
      <p className="text-sm text-muted">{copy.lobby.invite}</p>
      <p className="font-mono text-4xl font-extrabold tracking-[0.2em] text-sign">{spaced(code)}</p>
      <Qr value={link} className="h-44 w-44 rounded-lg border-4 border-white shadow-md" />
      <button
        type="button"
        className={BUTTON_GHOST}
        onClick={() => {
          void navigator.clipboard?.writeText(link).then(
            () => setCopied(true),
            () => setCopied(false),
          );
        }}
      >
        {copied ? copy.lobby.linkCopied : copy.lobby.copyLink}
      </button>
    </div>
  );
}

export function Lobby<S extends Spec>({ snapshot, me, code, setup }: LobbyProps<S>) {
  const copy = useCopy();
  const waiting = snapshot.participants.length;
  const isHost = setup !== undefined;

  return (
    <section aria-live="polite">
      <p className="mt-1.5 max-w-lg text-muted">
        {!isHost ? copy.lobby.guestIntro : code ? copy.lobby.hostIntro : copy.lobby.soloIntro}
      </p>

      {code && isHost && <Invite code={code} />}

      {code && (
        <>
          <h2 className="mt-8 text-base font-semibold text-muted">{copy.lobby.count(waiting)}</h2>
          <Players snapshot={snapshot} game={null} me={me} />
        </>
      )}

      {setup ?? <p className="mt-6 text-center text-sm text-muted">{copy.lobby.waitingStart}</p>}
    </section>
  );
}
