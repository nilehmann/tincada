import { type FormEvent, useState } from "react";

import { type CoreCopy, useCopy } from "../copy";
import type { SessionControls } from "../hooks/useSession";
import { CODE_LENGTH, isValidCode, normalizeCode } from "../net/code";
import { phase } from "../session";
import { SLOTS, type Saved, type Slot } from "../storage/session";
import type { Identity, RoomCode, SessionState, Spec } from "../types";
import { BUTTON_GHOST, BUTTON_NEUTRAL, BUTTON_SIGN, BUTTON_WARN, INPUT } from "./ui";

interface HomeProps<S extends Spec> {
  identity: Identity;
  saved: Saved<S>;
  /** El código que venía en el link o en el QR. */
  invited: RoomCode | null;
  controls: SessionControls;
}

const NAME_LIMIT = 16;

function Field(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  maxLength: number;
  mono?: boolean;
  autoFocus?: boolean;
}) {
  return (
    <label className="block text-left">
      <span className="text-sm font-semibold text-muted">{props.label}</span>
      <input
        className={`${INPUT} mt-1 ${props.mono ? "font-mono tracking-[0.2em] uppercase" : ""}`}
        value={props.value}
        placeholder={props.placeholder}
        maxLength={props.maxLength}
        autoFocus={props.autoFocus}
        autoComplete="off"
        onChange={(event) => props.onChange(event.target.value)}
      />
    </label>
  );
}

/** Qué dice el botón de retomar. Lo guardado por el host es la única copia autoritativa que
 *  existe de esa sala, así que conviene que se note qué se está por retomar. */
function savedLabel<S extends Spec>(copy: CoreCopy, slot: Slot, state: SessionState<S>): string {
  const game = state.game;
  const what = slot === "room" ? copy.home.savedRoom(state.code) : copy.home.savedSolo;
  if (game === null) return copy.home.resume(what);
  if (phase(game) === "summary") return copy.home.backToSummary(what);
  return copy.home.resumeAt(what, game.current + 1);
}

export function Home<S extends Spec>({ identity, saved, invited, controls }: HomeProps<S>) {
  const copy = useCopy();
  const [mode, setMode] = useState<"menu" | "create" | "join">(invited ? "join" : "menu");
  const [name, setName] = useState(identity.name);
  const [code, setCode] = useState(invited ?? identity.lastRoomCode ?? "");

  /** Quien cerró la app siendo jugador vuelve con un toque: su DeviceId y su nombre siguen
   *  guardados, y el host lo reconoce por el `hello`. La sala que hosteaba uno mismo no entra
   *  acá: esa se retoma con su propio estado, que es la única copia autoritativa. */
  const back =
    identity.lastRoomCode &&
    identity.name &&
    identity.lastRoomCode !== saved.room?.code &&
    isValidCode(identity.lastRoomCode)
      ? identity.lastRoomCode
      : null;

  const trimmed = name.trim();
  const clean = normalizeCode(code);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!trimmed) return;
    if (mode === "create") controls.createRoom(trimmed);
    else if (isValidCode(clean)) controls.joinRoom(clean, trimmed);
  };

  if (mode === "menu") {
    return (
      <>
        <p className="max-w-sm text-muted">{copy.home.pitch}</p>
        <div className="mt-2 flex w-full max-w-xs flex-col gap-3">
          {SLOTS.map((slot) => {
            const state = saved[slot];
            if (!state) return null;
            return (
              <div key={slot} className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => controls.resume(slot)}
                  className={BUTTON_NEUTRAL}
                >
                  {savedLabel(copy, slot, state)}
                </button>
                <button
                  type="button"
                  onClick={() => controls.forgetSaved(slot)}
                  className={BUTTON_GHOST}
                >
                  {slot === "room" ? copy.home.forgetRoom : copy.home.forgetSolo}
                </button>
              </div>
            );
          })}
          {back && (
            <button
              type="button"
              onClick={() => controls.joinRoom(back, identity.name)}
              className={BUTTON_NEUTRAL}
            >
              {copy.home.backToRoom(back)}
            </button>
          )}
          <button type="button" onClick={controls.playSolo} className={BUTTON_SIGN}>
            {copy.home.playSolo}
          </button>
          <button type="button" onClick={() => setMode("create")} className={BUTTON_WARN}>
            {copy.home.createRoom}
          </button>
          <button type="button" onClick={() => setMode("join")} className={BUTTON_NEUTRAL}>
            {copy.home.joinWithCode}
          </button>
        </div>
      </>
    );
  }

  // Entrar necesita un código que nombre una sala; crear, solo un nombre.
  const blocked = !trimmed || (mode === "join" && !isValidCode(clean));
  return (
    <form onSubmit={submit} className="flex w-full max-w-xs flex-col gap-4">
      <h2 className="text-xl font-extrabold">
        {mode === "create" ? copy.home.createTitle : copy.home.joinTitle}
      </h2>
      {mode === "join" && (
        <Field
          label={copy.home.codeLabel}
          value={code}
          onChange={setCode}
          placeholder={copy.home.codePlaceholder}
          maxLength={CODE_LENGTH + 4}
          mono
          autoFocus={!invited}
        />
      )}
      <Field
        label={copy.home.nameLabel}
        value={name}
        onChange={setName}
        placeholder={copy.home.namePlaceholder}
        maxLength={NAME_LIMIT}
        autoFocus={mode === "create" || invited !== null}
      />
      <button
        type="submit"
        disabled={blocked}
        className={`${BUTTON_SIGN} disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {mode === "create" ? copy.home.createSubmit : copy.home.joinSubmit}
      </button>
      <button type="button" onClick={() => setMode("menu")} className={BUTTON_GHOST}>
        {copy.home.back}
      </button>
    </form>
  );
}
