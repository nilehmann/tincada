import { isLocal } from "../net/open";
import type { GameRules } from "../rules";
import { violations } from "../session";
import type { SessionState, Spec } from "../types";
import { validators } from "../validate";
import { readJson, remove, scopeForTesting, writeJson } from "./local";

/** Dos cajones por juego, no uno. Que una sala y una partida en solitario se guarden aparte no
 *  es un campo de modo en el estado —ahí no hay ninguno— sino lo que hace falta al reabrir para
 *  saber qué transporte levantar y si hay a quién mostrarle el código: en el estado las dos se
 *  ven idénticas, con un solo jugador que es su propio host.
 *
 *  Y sobre todo: tocar «Jugar solo» no puede borrar la única copia autoritativa de una sala que
 *  está en curso, que es lo que pasaría con un cajón compartido. */
const SLOT_KEYS = { room: "sala", solo: "solo" } as const;

export type Slot = keyof typeof SLOT_KEYS;
export const SLOTS: Slot[] = ["room", "solo"];

export type Saved<S extends Spec> = Record<Slot, SessionState<S> | null>;

export interface HostStorage<S extends Spec> {
  /** El host guarda la única copia autoritativa, así que al reabrir retoma exactamente donde
   *  iba. Un estado que no cumple los invariantes se descarta: seguir desde algo roto lo
   *  difundiría a toda la sala, y crear sala sortea un código nuevo igual. */
  load(slot: Slot): SessionState<S> | null;
  save(slot: Slot, state: SessionState<S>): void;
  clear(slot: Slot): void;
  loadSaved(): Saved<S>;
}

const scope = () => scopeForTesting(isLocal());

export function hostStorage<S extends Spec>(rules: GameRules<S>): HostStorage<S> {
  const key = (slot: Slot) => `${rules.id}:${SLOT_KEYS[slot]}`;
  const { isSessionState } = validators(rules);

  const load = (slot: Slot): SessionState<S> | null => {
    try {
      const stored = readJson<unknown>(key(slot), scope());
      if (!isSessionState(stored) || violations(stored).length > 0) return null;
      return stored;
    } catch {
      // Esto corre durante el primer render: dejar salir una excepción sería una pantalla en
      // blanco, sin nada que tocar para borrar lo que la está causando.
      return null;
    }
  };

  return {
    load,
    save: (slot, state) => writeJson(key(slot), state, scope()),
    clear: (slot) => remove(key(slot), scope()),
    loadSaved: () => ({ room: load("room"), solo: load("solo") }),
  };
}
