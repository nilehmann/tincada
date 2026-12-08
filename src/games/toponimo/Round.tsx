import type { RoundProps } from "../../core/kit";
import { Choices } from "./Choices";
import { Place } from "./Place";
import { Detail, Verdict } from "./Reveal";
import { Sign } from "./Sign";
import type { Toponimo } from "./types";

/** Un letrero. Al revelar un nombre real con contorno, el letrero deja paso al mapa. */
export function Round({ shown, item, mine, selected, onAnswer, waiting, keyboard }: RoundProps<Toponimo>) {
  // El letrero deja paso al mapa solo si el lugar existe y tiene contorno. Sin contorno el
  // letrero se queda: es preferible a una ronda que no muestra nada.
  const place = item?.real && item.geo ? item : null;

  return (
    <>
      {item && <Verdict toponym={item} guess={mine} />}

      {place ? (
        <Place geo={place.geo} name={place.name} comuna={place.comuna} region={place.region} />
      ) : (
        <Sign
          name={shown.name}
          revealed={item !== null}
          real={item?.real ?? false}
          comuna={item?.real ? item.comuna : undefined}
        />
      )}

      {item && !place && <Detail toponym={item} />}
      {!item && (
        <Choices onAnswer={onAnswer} selected={selected} waiting={waiting} keyboard={keyboard} />
      )}
    </>
  );
}
