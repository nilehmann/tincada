import { COPY } from "./copy";
import type { Guess, Toponym } from "./types";

function sentence(toponym: Toponym, guess: Guess | undefined): string {
  if (guess === undefined) {
    return toponym.real ? COPY.reveal.isReal : COPY.reveal.isFake;
  }
  if (guess !== toponym.real) {
    return toponym.real ? COPY.reveal.wrongReal : COPY.reveal.wrongFake;
  }
  return toponym.real ? COPY.reveal.rightReal : COPY.reveal.rightFake;
}

interface VerdictProps {
  toponym: Toponym;
  /** undefined cuando no respondió: esa ronda cuenta como no acertada. */
  guess: Guess | undefined;
}

/** El resultado de la ronda. Va arriba de todo porque es lo primero que se busca al revelar, y
 *  en las rondas reales lo que sigue es un mapa que se llevaría media pantalla. */
export function Verdict({ toponym, guess }: VerdictProps) {
  const correct = guess === toponym.real;
  return (
    <p className={`mt-5 text-xl font-extrabold ${correct ? "text-ok" : "text-miss"}`}>
      {sentence(toponym, guess)}
    </p>
  );
}

/** De dónde es, para las rondas que no muestran mapa: los nombres inventados y el puñado de
 *  localidades reales que se quedaron sin contorno. Cuando hay mapa, esto lo dice la ficha. */
export function Detail({ toponym }: { toponym: Toponym }) {
  return (
    <p className="mt-3">
      {toponym.real
        ? COPY.reveal.where(toponym.comuna, toponym.region)
        : COPY.reveal.notInCensus}
    </p>
  );
}
