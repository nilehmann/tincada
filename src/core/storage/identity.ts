import { isLocal } from "../net/open";
import type { Identity, RoomCode } from "../types";
import { readJson, remove, scopeForTesting, writeJson } from "./local";

/** El dispositivo y el nombre son de la persona, no del juego: se comparten para no pedirle el
 *  nombre dos veces. La última sala sí es de cada juego, porque los juegos no comparten salas y
 *  un código de Topónimo no lleva a nada en Animales. */
const SHARED = "identidad";
const lastRoomKey = (game: string) => `${game}:ultima-sala`;
/** Donde la guardaba Topónimo cuando era el único juego. Se lee una vez para no sortearle un
 *  DeviceId nuevo a quien ya jugaba: el host lo reconoce por ese id. */
const LEGACY = "toponimo:identity";

const scope = () => scopeForTesting(isLocal());

interface Shared {
  deviceId: string;
  name: string;
}

/** `crypto.randomUUID` pide contexto seguro; en uno inseguro se arma igual con bytes al azar,
 *  porque lo único que se le pide al DeviceId es no repetirse. */
function newDeviceId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function isShared(value: unknown): value is Shared {
  if (typeof value !== "object" || value === null) return false;
  const it = value as Partial<Shared>;
  return typeof it.deviceId === "string" && it.deviceId.length > 0 && typeof it.name === "string";
}

function loadShared(): Shared {
  const stored = readJson<unknown>(SHARED, scope());
  if (isShared(stored)) return { deviceId: stored.deviceId, name: stored.name };

  const legacy = readJson<unknown>(LEGACY, scope());
  if (isShared(legacy)) {
    const shared = { deviceId: legacy.deviceId, name: legacy.name };
    writeJson(SHARED, shared, scope());
    const last = (legacy as { lastRoomCode?: unknown }).lastRoomCode;
    if (typeof last === "string") writeJson(lastRoomKey("toponimo"), last, scope());
    remove(LEGACY, scope());
    return shared;
  }

  const shared = { deviceId: newDeviceId(), name: "" };
  writeJson(SHARED, shared, scope());
  return shared;
}

/** El DeviceId se sortea la primera vez y nunca se regenera: es lo que reconoce a quien vuelve. */
export function loadIdentity(game: string): Identity {
  const last = readJson<unknown>(lastRoomKey(game), scope());
  return { ...loadShared(), lastRoomCode: typeof last === "string" ? last : null };
}

export function saveIdentity(game: string, identity: Identity): Identity {
  writeJson(SHARED, { deviceId: identity.deviceId, name: identity.name }, scope());
  if (identity.lastRoomCode === null) remove(lastRoomKey(game), scope());
  else writeJson(lastRoomKey(game), identity.lastRoomCode, scope());
  return identity;
}

export function rememberRoom(game: string, identity: Identity, code: RoomCode | null): Identity {
  return saveIdentity(game, { ...identity, lastRoomCode: code });
}

export function rememberName(game: string, identity: Identity, name: string): Identity {
  return saveIdentity(game, { ...identity, name });
}
