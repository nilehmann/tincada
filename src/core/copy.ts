import { createContext, useContext } from "react";

/** Los textos que usan las pantallas compartidas. Cada juego los escribe con sus propias
 *  palabras en su `copy.ts` —una sala es una caravana en Topónimo y una sala en Animales— y la
 *  aplicación se los pasa a los componentes por contexto. Los que se completan en tiempo de
 *  ejecución son funciones, para que `tsc` vigile los parámetros. */
export interface CoreCopy {
  app: {
    title: string;
    loading: string;
    loadFailed: string;
    retry: string;
    openFailed: string;
    backHome: string;
    leave: string;
    /** El link al selector de juegos, en la pantalla de inicio de cada juego. */
    allGames: string;
    credits: string;
    /** Mientras el host no dice quién es esta persona. */
    askingWhoAmI: string;
  };
  /** Lo que se ve mientras se abre la sesión. */
  opening: {
    solo: string;
    create: string;
    join: string;
    reopenRoom: string;
    resumeSolo: string;
  };
  home: {
    pitch: string;
    savedRoom: (code: string) => string;
    savedSolo: string;
    resume: (what: string) => string;
    resumeAt: (what: string, round: number) => string;
    backToSummary: (what: string) => string;
    forgetRoom: string;
    forgetSolo: string;
    backToRoom: (code: string) => string;
    playSolo: string;
    createRoom: string;
    joinWithCode: string;
    createTitle: string;
    joinTitle: string;
    codeLabel: string;
    codePlaceholder: string;
    nameLabel: string;
    namePlaceholder: string;
    createSubmit: string;
    joinSubmit: string;
    back: string;
    /** El nombre de quien juega solo sin haber escrito uno nunca. */
    soloName: string;
  };
  lobby: {
    hostIntro: string;
    /** Jugando solo el lobby es solo elegir la partida. */
    soloIntro: string;
    guestIntro: string;
    invite: string;
    copyLink: string;
    linkCopied: string;
    qrLabel: string;
    qrFailed: string;
    count: (n: number) => string;
    start: string;
    waitingStart: string;
  };
  /** Lo que el host elige antes de cada partida. */
  settings: {
    title: string;
    /** Cuántas rondas, con la palabra que use el juego: letreros, animales. */
    size: string;
    sizeValue: (n: number) => string;
    fewer: string;
    more: string;
    /** Mientras se sortea la partida. */
    starting: string;
    startFailed: (reason: string) => string;
  };
  round: {
    progress: string;
    tick: (n: number) => string;
    counter: (n: number, total: number) => string;
    score: (n: number) => string;
    missing: (n: number) => string;
    room: string;
    whoFell: string;
    reveal: string;
    upToDate: (n: number, total: number) => string;
    next: string;
    seeResult: string;
    waitingHost: string;
    waitingResult: string;
  };
  players: {
    me: string;
    host: string;
    thinking: string;
    answered: string;
    right: string;
    wrong: string;
    noAnswer: string;
    behind: string;
  };
  summary: {
    mine: string;
    board: string;
    score: (n: number, total: number) => string;
    /** La primera cuya fracción mínima de aciertos alcance el puntaje, en orden. */
    notes: [minRatio: number, note: string][];
    right: string;
    wrong: string;
    noAnswer: string;
    again: string;
    waitingAgain: string;
  };
  connection: {
    unreachable: string;
    late: string;
    hint: string;
    refresh: string;
  };
  /** Llegan a la pantalla tal cual. */
  errors: {
    http: (status: number) => string;
    noRoom: string;
    brokerSilent: (url: string) => string;
    noBroker: (failures: string[]) => string;
  };
}

/** El selector de tema es igual en todos los juegos. */
export const THEME_COPY = {
  system: "Sistema",
  light: "Claro",
  dark: "Oscuro",
  menu: "Tema",
  button: (current: string) => `Tema: ${current}. Cambiar tema.`,
  tooltip: (current: string) => `Tema: ${current}`,
} as const;

export const CopyContext = createContext<CoreCopy | null>(null);

export function useCopy(): CoreCopy {
  const copy = useContext(CopyContext);
  if (!copy) throw new Error("falta el CopyContext del juego");
  return copy;
}
