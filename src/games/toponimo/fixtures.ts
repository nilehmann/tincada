import type { GameData } from "./types";

/** Datos mínimos para las pruebas del sorteo: cuatro nombres de cada lado, uno por forma. */
export const fakeGameData: GameData = {
  R: {
    a: [["Chanco", 0, 0, ""], ["Pelluhue", 0, 0, ""]],
    b: [["Alto Hospicio", 0, 0, ""], ["Bajo Lircay", 0, 0, ""]],
    c: [["La Higuera", 0, 0, ""], ["El Manzano", 0, 0, ""]],
    d: [["Santa Rosa", 0, 0, ""], ["San Fabián", 0, 0, ""]],
  },
  F: {
    a: ["Chaiguimán", "Quilmahue"],
    b: ["Loma Colimahuida", "Budi Norte"],
    c: ["La Curaquilla", "El Trapiche Chico"],
    d: ["Santa Baldomera", "San Clodomiro"],
  },
  comunas: ["Comuna"],
  regions: ["Región"],
};
