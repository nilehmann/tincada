import type { DeviceId, RoomCode, Spec } from "../types";
import { createBroadcastTransport } from "./broadcast";
import { newCode } from "./code";
import type { Transport, Wire } from "./transport";

export type Role = "host" | "client";

/** Para probar sin broker: `?transporte=local` cambia MQTT por un BroadcastChannel, que no sale
 *  del navegador pero sí llega a otra pestaña de la misma máquina. */
export function isLocal(): boolean {
  if (typeof location === "undefined") return false;
  return new URLSearchParams(location.search).get("transporte") === "local";
}

/** `mqtt` se carga con `import()` recién acá, así que quien solo juega solo nunca lo descarga. */
export async function openRoom<S extends Spec>(
  wire: Wire<S>,
  code: RoomCode,
  role: Role,
  deviceId: DeviceId,
): Promise<Transport<S>> {
  if (isLocal()) return createBroadcastTransport(wire.id, code, role, deviceId);
  const { openRoom: open } = await import("./mqtt");
  return open(wire, code, role, deviceId);
}

export async function createRoom<S extends Spec>(
  wire: Wire<S>,
  deviceId: DeviceId,
): Promise<{ code: RoomCode; transport: Transport<S> }> {
  if (isLocal()) {
    const code = newCode(0);
    return { code, transport: createBroadcastTransport(wire.id, code, "host", deviceId) };
  }
  const { createRoom: create } = await import("./mqtt");
  return create(wire, deviceId);
}
