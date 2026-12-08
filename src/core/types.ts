/** Lo que define a un juego, visto desde el núcleo. El núcleo no sabe qué hay adentro de una
 *  ronda: solo la guarda, la tapa con `GameRules.hide` hasta el reveal, y compara respuestas con
 *  `GameRules.isCorrect`. Va todo junto en un solo parámetro de tipo para no arrastrar cuatro por
 *  cada función. */
export interface Spec {
  /** El contenido de una ronda, entero: lo que el host sortea y lo que se ve al revelar. */
  item: unknown;
  /** Lo que viaja de la ronda en curso antes del reveal. */
  hidden: unknown;
  /** Lo que responde un jugador. Primitivo, porque el reducer compara con `===` y viaja en JSON. */
  guess: string | number | boolean;
  /** Lo que el host elige antes de cada partida. */
  settings: Settings;
}

/** Lo que todos los juegos eligen igual: cuántas rondas tiene la partida. */
export interface Settings {
  size: number;
}

/** Identifica al dispositivo entre reconexiones. Es lo que reconoce a quien vuelve. */
export type DeviceId = string;

/** Identifica a un jugador dentro de una sala. Lo asigna el host en orden de llegada. */
export type PlayerId = string;

/** 7 caracteres: broker + secreto. */
export type RoomCode = string;

export type RoundIndex = number;

/** Una ronda jugada: su contenido y lo que respondió cada quien. */
export interface Round<S extends Spec> {
  item: S["item"];
  /** Ausencia de entrada = no respondió. Escribir dos veces la misma clave es idempotente. */
  guesses: Record<PlayerId, S["guess"]>;
}

export interface Player {
  id: PlayerId;
  name: string;
}

export interface Game<S extends Spec> {
  /** Correlativo dentro de la sala: 1, 2, 3… */
  number: number;
  /** Lo que eligió el host para esta partida. `settings.size` es su largo: viaja aparte de
   *  `rounds` porque en el cable las rondas van recortadas y no dicen cuántas faltan. */
  settings: S["settings"];
  rounds: Round<S>[];
  /** La ronda en pantalla. Al terminar se queda en la última: el fin lo marca `finishedAt`. */
  current: RoundIndex;
  /** Si la ronda `current` ya fue revelada por el host. */
  revealed: boolean;
  /** epoch ms al cerrarse la última ronda; null mientras se juega. */
  finishedAt: number | null;
}

/** Lo que el host persiste y difunde. Única fuente de verdad. */
export interface SessionState<S extends Spec> {
  /** Monotónica. Se descarta cualquier snapshot con versión menor a la ya aplicada. */
  version: number;
  code: RoomCode;
  hostId: PlayerId;
  players: Record<PlayerId, Player>;
  /** Quiénes están en la sala ahora. Crece al entrar, se achica con `bye`. Vive acá y no en la
   *  partida porque es una propiedad del ahora: en el lobby también hay gente que llega y se va,
   *  y una partida vieja no tiene por qué recordar quiénes la jugaban —eso está en sus
   *  `guesses`. */
  participants: PlayerId[];
  /** La partida en curso, o la recién cerrada mientras se muestra el resumen. */
  game: Game<S> | null;
  /** Partidas cerradas, en orden. */
  history: Game<S>[];
  /** Qué dispositivo es qué jugador. Es lo que reconoce a quien vuelve. */
  devices: Record<DeviceId, PlayerId>;
  createdAt: number;
}

/** Lo que el cliente ve de una ronda. La ronda en curso viaja tapada hasta el reveal; cuál de
 *  las dos formas trae se deduce de su índice, con `revealedItem`. */
export interface PublicRound<S extends Spec> {
  item: S["hidden"] | S["item"];
  guesses: Record<PlayerId, S["guess"]>;
}

/** La partida como viaja: sin las rondas que todavía no se juegan. */
export type PublicGame<S extends Spec> = Omit<Game<S>, "rounds"> & { rounds: PublicRound<S>[] };

/** Lo que se difunde. */
export type Snapshot<S extends Spec> = Omit<SessionState<S>, "history" | "devices" | "game"> & {
  game: PublicGame<S> | null;
};

/** Lo único que persiste un jugador que no es host. */
export interface Identity {
  deviceId: DeviceId;
  name: string;
  lastRoomCode: RoomCode | null;
}
