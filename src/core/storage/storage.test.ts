import { beforeEach, describe, expect, it } from "vitest";

import { type YesNo, fakeStart, yesNo } from "../fixtures";
import { createSession, reduce } from "../session";
import { loadIdentity as loadFor, rememberName, rememberRoom, saveIdentity as saveFor } from "./identity";
import { hostStorage } from "./session";
import { loadSettings, saveSettings } from "./settings";

const GAME = "prueba";
const loadIdentity = () => loadFor(GAME);
const saveIdentity = (identity: Parameters<typeof saveFor>[1]) => saveFor(GAME, identity);
const store = hostStorage(yesNo);
const loadHostSession = store.load;
const saveHostSession = store.save;
const clearHostSession = store.clear;
const loadSaved = store.loadSaved;
import { MemoryStorage } from "./memory";

beforeEach(() => {
  globalThis.localStorage = new MemoryStorage();
});

describe("identidad", () => {
  it("sortea el DeviceId la primera vez y no lo regenera", () => {
    const first = loadIdentity();
    expect(first.deviceId).not.toBe("");
    expect(first.name).toBe("");
    expect(first.lastRoomCode).toBeNull();
    expect(loadIdentity().deviceId).toBe(first.deviceId);
  });

  it("sortea un DeviceId distinto por dispositivo", () => {
    const one = loadIdentity().deviceId;
    globalThis.localStorage = new MemoryStorage();
    expect(loadIdentity().deviceId).not.toBe(one);
  });

  it("recuerda el nombre y la última sala", () => {
    const identity = rememberRoom(GAME, rememberName(GAME, loadIdentity(), "Ana"), "2345678");
    expect(loadIdentity()).toEqual(identity);
    expect(loadIdentity().name).toBe("Ana");
    expect(loadIdentity().lastRoomCode).toBe("2345678");
  });

  it("descarta lo guardado si no tiene forma de identidad", () => {
    localStorage.setItem("identidad", '{"name":"Ana"}');
    expect(loadIdentity().deviceId).not.toBe("");
    expect(loadIdentity().name).toBe("");
  });

  it("no rompe con localStorage bloqueado", () => {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        throw new Error("bloqueado");
      },
    });
    const identity = loadIdentity();
    expect(identity.deviceId).not.toBe("");
    expect(() => saveIdentity(identity)).not.toThrow();
    delete (globalThis as { localStorage?: Storage }).localStorage;
  });
});

describe("identidad compartida entre juegos", () => {
  it("el dispositivo y el nombre son uno solo; la última sala es de cada juego", () => {
    const a = rememberRoom("uno", rememberName("uno", loadFor("uno"), "Ana"), "2345678");
    const b = loadFor("dos");
    expect(b.deviceId).toBe(a.deviceId);
    expect(b.name).toBe("Ana");
    expect(b.lastRoomCode).toBeNull();
    expect(loadFor("uno").lastRoomCode).toBe("2345678");
  });

  it("adopta la identidad que guardaba Topónimo cuando era el único juego", () => {
    localStorage.setItem(
      "toponimo:identity",
      JSON.stringify({ deviceId: "viejo", name: "Nico", lastRoomCode: "2345678" }),
    );
    expect(loadFor("animales")).toEqual({ deviceId: "viejo", name: "Nico", lastRoomCode: null });
    expect(loadFor("toponimo").lastRoomCode).toBe("2345678");
    expect(localStorage.getItem("toponimo:identity")).toBeNull();
  });
});

describe("ajustes", () => {
  it("ofrece los de fábrica hasta que el host elige", () => {
    expect(loadSettings(yesNo)).toEqual(yesNo.defaultSettings);
    saveSettings(yesNo, { size: 23 });
    expect(loadSettings(yesNo)).toEqual({ size: 23 });
  });

  it("descarta un largo fuera de rango", () => {
    localStorage.setItem("prueba:ajustes", JSON.stringify({ size: 99 }));
    expect(loadSettings(yesNo)).toEqual(yesNo.defaultSettings);
  });
});

describe("sesión del host", () => {
  const state = () =>
    reduce(
      reduce(createSession<YesNo>("2345678", "d", "Nico", 10), {
        type: "join",
        deviceId: "e",
        name: "Ana",
      }),
      fakeStart(),
    );

  it("vuelve igual de como se guardó, con history y devices", () => {
    const saved = state();
    saveHostSession("room", saved);
    expect(loadHostSession("room")).toEqual(saved);
  });

  it("la sala y el solitario no se pisan: jugar solo no borra una sala en curso", () => {
    const sala = state();
    const solo = createSession<YesNo>("2345678", "d", "Vos", 10);
    saveHostSession("room", sala);
    saveHostSession("solo", solo);
    expect(loadSaved()).toEqual({ room: sala, solo });
    clearHostSession("solo");
    expect(loadSaved()).toEqual({ room: sala, solo: null });
  });

  it("no hay nada guardado antes de la primera sala", () => {
    expect(loadSaved()).toEqual({ room: null, solo: null });
  });

  it("descarta lo que no cumple los invariantes en vez de difundirlo", () => {
    const broken = state();
    broken.game!.rounds = broken.game!.rounds.slice(0, 3);
    saveHostSession("room", broken);
    expect(loadHostSession("room")).toBeNull();
  });

  it("descarta un estado a medio guardar en vez de romper la pantalla", () => {
    // Esto corre durante el primer render: una excepción acá deja la aplicación en blanco y sin
    // nada que tocar para borrar lo que la causa.
    const roto = state();
    for (const parche of [
      { ...roto, game: { number: 1 } },
      { ...roto, game: { ...roto.game, rounds: [{ toponym: null, guesses: {} }] } },
      { ...roto, game: { ...roto.game, rounds: "quince" } },
      { ...roto, history: [{ number: 1 }] },
      { ...roto, participants: null },
      { ...roto, participants: [1, 2] },
    ]) {
      localStorage.setItem("prueba:sala", JSON.stringify(parche));
      expect(loadHostSession("room")).toBeNull();
    }
  });

  it("descarta lo que no es un estado", () => {
    localStorage.setItem("prueba:sala", "no es json");
    expect(loadHostSession("room")).toBeNull();
    localStorage.setItem("prueba:sala", '{"version":1}');
    expect(loadHostSession("room")).toBeNull();
  });

  it("se puede borrar", () => {
    saveHostSession("room", state());
    clearHostSession("room");
    expect(loadHostSession("room")).toBeNull();
  });
});
