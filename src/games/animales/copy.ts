import type { CoreCopy } from "../../core/copy";
import type { Region } from "./cues";

/** Todos los textos que ve quien juega ¿Qué animal es?. Las pantallas compartidas los leen por
 *  `CoreCopy`; el resto es de la foto, las alternativas y los ajustes. En el modo en grupo las
 *  palabras son neutras: sala, anfitrión, partida.
 *
 *  Quedan afuera el `<title>` de `animales/index.html` y el selector de tema, que es igual en
 *  todos los juegos. */
export const COPY = {
  app: {
    title: "¿Qué animal es?",
    loading: "Cargando…",
    loadFailed: "No se pudo cargar el juego.",
    retry: "Reintentar",
    openFailed: "No se pudo abrir la sala.",
    backHome: "Volver al inicio",
    leave: "Salir",
    allGames: "Todos los juegos",
    credits:
      "Fotos de iNaturalist, con respaldo de Wikipedia. Cada foto muestra a su autor y su licencia.",
    askingWhoAmI: "Preguntándole al anfitrión quién eres…",
  },

  opening: {
    solo: "Preparando la partida…",
    create: "Buscando un broker…",
    join: "Entrando a la sala…",
    reopenRoom: "Volviendo a la sala…",
    resumeSolo: "Retomando la partida…",
  },

  home: {
    pitch: "Mira la foto y adivina el nombre del animal entre cuatro alternativas.",
    savedRoom: (code: string) => `la sala ${code}`,
    savedSolo: "tu partida",
    resume: (what: string) => `Retomar ${what}`,
    resumeAt: (what: string, round: number) => `Retomar ${what} en la pregunta ${round}`,
    backToSummary: (what: string) => `Volver al resumen de ${what}`,
    forgetRoom: "Dejar la sala",
    forgetSolo: "Olvidar la partida",
    backToRoom: (code: string) => `Volver a la sala ${code}`,
    playSolo: "Jugar solo",
    createRoom: "Crear una sala",
    joinWithCode: "Entrar a una sala",
    createTitle: "Crear una sala",
    joinTitle: "Entrar a una sala",
    codeLabel: "Código de la sala",
    codePlaceholder: "7 caracteres",
    nameLabel: "Tu nombre",
    namePlaceholder: "Como te dicen",
    createSubmit: "Crear la sala",
    joinSubmit: "Entrar",
    back: "Volver",
    soloName: "Tú",
  },

  lobby: {
    hostIntro:
      "Cuando estén todos, empiecen. Tú eres el anfitrión: eliges la partida y decides cuándo " +
      "se revela cada respuesta.",
    soloIntro: "Elige la categoría, la dificultad y cuántos animales, y empieza cuando quieras.",
    guestIntro: "Ya estás en la sala. La partida empieza cuando el anfitrión lo decida.",
    invite: "Pásales el código, el link o el QR",
    copyLink: "Copiar link",
    linkCopied: "Link copiado",
    qrLabel: "Código QR para entrar a la sala",
    qrFailed: "No se pudo dibujar el QR. Pásales el código o el link.",
    count: (n: number) => (n === 1 ? "Estás solo" : `${n} personas en la sala`),
    start: "Empezar la partida",
    waitingStart: "Esperando a que el anfitrión empiece la partida.",
  },

  settings: {
    title: "La partida",
    size: "Animales por partida",
    sizeValue: (n: number) => `${n} animales`,
    fewer: "Un animal menos",
    more: "Un animal más",
    starting: "Buscando fotos de animales…",
    startFailed: (reason: string) => `No se pudo armar la partida. ${reason}`,
  },

  round: {
    progress: "Progreso",
    tick: (n: number) => `Pregunta ${n}`,
    counter: (n: number, total: number) => `Pregunta ${n} de ${total}`,
    score: (n: number) => `${n} ${n === 1 ? "acierto" : "aciertos"}`,
    missing: (n: number) =>
      n === 0
        ? "Respondieron todos."
        : n === 1
          ? "Falta uno por responder."
          : `Faltan ${n} por responder.`,
    room: "La sala",
    whoFell: "Quién acertó",
    reveal: "Revelar la respuesta",
    upToDate: (n: number, total: number) => `${n} de ${total} al día`,
    next: "Continuar",
    seeResult: "Ver resultados",
    waitingHost: "Esperando al anfitrión.",
    waitingResult: "Esperando los resultados.",
  },

  players: {
    me: "tú",
    host: "anfitrión",
    thinking: "Pensando",
    answered: "Respondió",
    right: "Acertó",
    wrong: "Falló",
    noAnswer: "No respondió",
    behind: "atrasado",
  },

  summary: {
    mine: "Tu resultado",
    board: "El marcador",
    score: (n: number, total: number) => `${n} de ${total}`,
    notes: [
      [1, "¡Perfecto! Eres un experto en fauna."],
      [0.7, "¡Muy bien!"],
      [0.4, "Nada mal, sigue practicando."],
      [0, "¡A seguir aprendiendo!"],
    ] as [minRatio: number, note: string][],
    right: "Acertaste",
    wrong: "Fallaste",
    noAnswer: "Sin responder",
    again: "Jugar otra partida",
    waitingAgain: "Esperando a que el anfitrión arme otra partida.",
  },

  connection: {
    unreachable: "No logramos comunicarnos con el anfitrión. Revisa la señal y vuelve a intentar.",
    late:
      "Tu respuesta llegó después de que el anfitrión revelara, así que esta pregunta no te cuenta.",
    hint: "Lo que ves es lo último que dijo el anfitrión. Si algo no cuadra, refresca.",
    refresh: "Refrescar",
  },

  errors: {
    http: (status: number) => `El servidor respondió ${status}.`,
    noRoom: "No hay ninguna sala con ese código.",
    brokerSilent: (url: string) => `${url} no contestó`,
    noBroker: (failures: string[]) => `Ningún broker contestó. ${failures.join("; ")}`,
  },

  question: {
    title: "¿Qué animal es?",
    photoAlt: "Foto del animal a adivinar",
    keyboard: "Teclado: 1 a 4",
    right: "¡Correcto!",
    wrong: "Incorrecto",
    noAnswer: "No respondiste",
    yourAnswer: "Tu respuesta:",
    was: "Era:",
    inat: (name: string) => `En iNaturalist: ${name}`,
  },

  categories: {
    label: "Categoría",
    region: "Por región",
    type: "Por tipo de animal",
    count: (n: number) => `${n} animales`,
  },

  difficulty: {
    label: "Dificultad",
    levels: {
      facil: {
        name: "Fácil",
        text: "Una alternativa parecida y las demás del mismo tipo (aves con aves, mamíferos con mamíferos…)",
      },
      normal: {
        name: "Normal",
        text: "Todas las alternativas se parecen: felinos con felinos, ciervos con ciervos…",
      },
      dificil: {
        name: "Difícil",
        text: "Parientes cercanos: especies del mismo género o familia",
      },
    },
  },

  facts: {
    classes: {
      Mammalia: "Mamífero",
      Aves: "Ave",
      Reptilia: "Reptil",
      Amphibia: "Anfibio",
      Actinopterygii: "Pez",
      Chondrichthyes: "Pez cartilaginoso",
      Sarcopterygii: "Pez",
      Insecta: "Insecto",
      Arachnida: "Arácnido",
      Malacostraca: "Crustáceo",
      Gastropoda: "Molusco",
      Cephalopoda: "Molusco cefalópodo",
      Asteroidea: "Equinodermo",
      Ophiuroidea: "Equinodermo",
      Echinoidea: "Equinodermo",
      Scyphozoa: "Medusa",
      Hydrozoa: "Hidrozoo",
      Cubozoa: "Medusa",
    } as Record<string, string>,
    regions: {
      chile: "Chile",
      sudamerica: "Sudamérica",
      africa: "África",
      "asia-oceania": "Asia/Oceanía",
      norte: "Norteamérica/Europa",
    } as Record<Region, string>,
    everywhere: "Vive en casi todo el mundo",
    livesIn: (regions: string[]) =>
      `Vive en ${regions.length === 1 ? regions[0] : `${regions.slice(0, -1).join(", ")} y ${regions.at(-1)}`}`,
  },

  noPhotos: "No se pudieron descargar las fotos. Revisa tu conexión a internet.",
} satisfies CoreCopy & Record<string, unknown>;
