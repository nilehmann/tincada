import type { GameRules } from "../rules";
import type { DeviceId, PlayerId, RoundIndex, Snapshot, Spec } from "../types";
import { validators } from "../validate";

export type ClientMessage<S extends Spec> =
  /** El único mensaje que lleva el DeviceId. */
  | { t: "hello"; deviceId: DeviceId; name: string }
  | { t: "answer"; playerId: PlayerId; gameNumber: number; round: RoundIndex; guess: S["guess"] }
  | { t: "ack"; playerId: PlayerId; version: number }
  | { t: "bye"; playerId: PlayerId };

export type HostMessage<S extends Spec> =
  /** Respuesta a `hello`: le dice al cliente quién es en esta sala. Repite el `deviceId` que
   *  saludó porque el welcome viaja por el topic de todos, y quien recién llega no tiene otra
   *  forma de reconocer que es suyo: su PlayerId es justamente lo que este mensaje trae. */
  | { t: "welcome"; deviceId: DeviceId; playerId: PlayerId; state: Snapshot<S> }
  | { t: "snapshot"; state: Snapshot<S> };

export interface TransportHandlers<S extends Spec> {
  onClientMessage(msg: ClientMessage<S>): void;
  /** `direct` distingue el canal personal del de todos. El host solo manda por el personal
   *  cuando está esperando un acuse, así que verlo llegar ahí ya es la señal de que hay que
   *  acusar: no hace falta deducirlo de si la pantalla cambió. */
  onHostMessage(msg: HostMessage<S>, direct: boolean): void;
}

export interface Transport<S extends Spec> {
  /** Empieza a escuchar. Devuelve cómo dejar de hacerlo. */
  connect(handlers: TransportHandlers<S>): () => void;
  send(msg: ClientMessage<S>): void;
  broadcast(msg: HostMessage<S>): void;
  /** host -> uno, para reenvíos. */
  sendTo(playerId: PlayerId, msg: HostMessage<S>): void;
}

/** El cliente necesita su PlayerId para escuchar el canal dirigido, y solo lo sabe cuando llega
 *  el primer `welcome`. Los transportes lo aprenden mirando pasar los mensajes del host. */
export function trackPlayerId<S extends Spec>(deviceId: DeviceId, onAssigned: (id: PlayerId) => void) {
  let assigned: PlayerId | null = null;
  return {
    get playerId(): PlayerId | null {
      return assigned;
    },
    observe(msg: HostMessage<S>): void {
      if (msg.t !== "welcome" || msg.deviceId !== deviceId || msg.playerId === assigned) return;
      assigned = msg.playerId;
      onAssigned(assigned);
    },
  };
}

/** Lo que un transporte necesita saber del juego para mirar la forma de lo que llega: qué es una
 *  respuesta válida y qué es un snapshot válido. Se arma una vez por juego desde sus reglas. */
export interface Wire<S extends Spec> {
  /** El prefijo de los topics y del canal local: dos juegos nunca comparten sala. */
  id: string;
  isClientMessage(value: unknown): value is ClientMessage<S>;
  isHostMessage(value: unknown): value is HostMessage<S>;
}

/** Lo que llega por un topic público no lo escribió necesariamente alguien de la sala, así que
 *  se mira la forma antes de entregarlo. Un mensaje que no la cumple se descarta entero: medio
 *  aplicado sería peor, y el diseño ya tiene con qué recuperarse de uno perdido. */
export function wire<S extends Spec>(rules: GameRules<S>): Wire<S> {
  const { isSnapshot } = validators(rules);
  return {
    id: rules.id,
    isClientMessage(value): value is ClientMessage<S> {
      if (typeof value !== "object" || value === null) return false;
      const msg = value as Record<string, unknown>;
      switch (msg.t) {
        case "hello":
          return typeof msg.deviceId === "string" && typeof msg.name === "string";
        case "answer":
          return (
            typeof msg.playerId === "string" &&
            typeof msg.gameNumber === "number" &&
            typeof msg.round === "number" &&
            rules.isGuess(msg.guess)
          );
        case "ack":
          return typeof msg.playerId === "string" && typeof msg.version === "number";
        case "bye":
          return typeof msg.playerId === "string";
        default:
          return false;
      }
    },
    isHostMessage(value): value is HostMessage<S> {
      if (typeof value !== "object" || value === null) return false;
      const msg = value as Record<string, unknown>;
      if (msg.t === "snapshot") return isSnapshot(msg.state);
      return (
        msg.t === "welcome" &&
        typeof msg.deviceId === "string" &&
        typeof msg.playerId === "string" &&
        isSnapshot(msg.state)
      );
    },
  };
}

/** Lo que puede salir mal al abrir una sala. Va sin texto: cada juego lo cuenta con sus propias
 *  palabras —una sala es una caravana en Topónimo—, y el protocolo no sabe de eso. */
export class RoomError extends Error {
  readonly kind: "noRoom" | "noBroker";
  /** Los brokers que no contestaron, para mostrar qué se intentó. */
  readonly failures: string[];
  constructor(kind: "noRoom" | "noBroker", failures: string[]) {
    super(`${kind}: ${failures.join("; ")}`);
    this.kind = kind;
    this.failures = failures;
  }
}

/** Un transporte que el host no usa para mandar, y viceversa. Llamar al lado que no es sería un
 *  error de cableado, no algo que pueda pasar en producción. */
export function wrongSide(what: string): never {
  throw new Error(`este transporte no puede ${what}`);
}
