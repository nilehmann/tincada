import type { Ref } from "react";

import { useCopy } from "../copy";
import { BUTTON_NEUTRAL } from "./ui";

interface NextProps {
  last: boolean;
  /** Solo el host avanza. El resto ve el resultado y espera. */
  onNext?: () => void;
  /** «4 de 5 al día»: cuántos acusaron recibo del reveal. */
  upToDate?: string;
  ref?: Ref<HTMLButtonElement>;
}

/** El botón de avanzar, pegado al pie mientras se recorre la pantalla. Lo que se revela —un
 *  mapa, una foto con su ficha— empuja todo lo demás fuera de vista, y el host lo necesita a
 *  mano sin tener que buscarlo ronda tras ronda. */
export function Next({ last, onNext, upToDate, ref }: NextProps) {
  const copy = useCopy();
  return (
    <div className="sticky bottom-0 -mx-5 mt-6 border-t border-line bg-ground px-5 py-3">
      {onNext ? (
        <button ref={ref} type="button" onClick={onNext} className={`${BUTTON_NEUTRAL} w-full`}>
          {last ? copy.round.seeResult : copy.round.next}
          {upToDate && <span className="block text-sm font-semibold text-muted">{upToDate}</span>}
        </button>
      ) : (
        <p className="text-center text-sm text-muted">
          {last ? copy.round.waitingResult : copy.round.waitingHost}
        </p>
      )}
    </div>
  );
}
