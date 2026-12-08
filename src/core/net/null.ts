import type { Spec } from "../types";
import type { Transport } from "./transport";

/** No hace nada. **Es** el modo solitario: un host que no le habla a nadie. */
export function createNullTransport<S extends Spec>(): Transport<S> {
  return {
    connect: () => () => {},
    send: () => {},
    broadcast: () => {},
    sendTo: () => {},
  };
}
