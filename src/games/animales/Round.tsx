import { Check, X } from "lucide-react";
import { useEffect } from "react";

import type { RoundProps } from "../../core/kit";
import { COPY } from "./copy";
import { PhotoFrame } from "./PhotoFrame";
import type { Animales, Question } from "./types";

const OPTION =
  "flex min-h-14 w-full items-center gap-3 rounded-xl border-2 border-b-4 border-line bg-btn px-4 py-3 " +
  "text-left text-lg font-semibold transition-transform focus-visible:outline-2 " +
  "focus-visible:outline-offset-2 focus-visible:outline-sign";

/** Cómo se pinta cada alternativa: elegida mientras se responde; la correcta y la propia
 *  equivocada una vez revelada. */
function look(i: number, selected: number | null, item: Question | null): string {
  if (item === null) {
    return selected === i
      ? "cursor-pointer border-sign bg-ok-bg"
      : "cursor-pointer hover:border-sign active:translate-y-0.5";
  }
  if (i === item.answer) return "border-ok bg-ok-bg";
  if (i === selected) return "border-miss bg-miss-bg";
  return "opacity-45";
}

function Mark({ ok }: { ok: boolean }) {
  const Icon = ok ? Check : X;
  return (
    <span
      className={`grid size-7 shrink-0 place-items-center rounded-full text-btn ${ok ? "bg-ok" : "bg-miss"}`}
    >
      <Icon aria-hidden="true" className="size-4" strokeWidth={3} />
    </span>
  );
}

function Feedback({ item, mine, options }: { item: Question; mine: number | undefined; options: string[] }) {
  const correct = mine === item.answer;
  const verdict = mine === undefined ? COPY.question.noAnswer : correct ? COPY.question.right : COPY.question.wrong;
  return (
    <div className={`mt-4 rounded-2xl border-2 p-4 ${correct ? "border-ok bg-ok-bg" : "border-miss bg-miss-bg"}`}>
      <p className={`flex items-center gap-2 text-xl font-extrabold ${correct ? "text-ok" : "text-miss"}`}>
        <Mark ok={correct} />
        {verdict}
      </p>
      {mine !== undefined && !correct && (
        <p className="mt-2">
          {COPY.question.yourAnswer} <span className="line-through">{options[mine]}</span>
        </p>
      )}
      <p className="mt-1">
        {!correct && <>{COPY.question.was} </>}
        <strong>{options[item.answer]}</strong> <em className="text-muted">{item.scientific}</em>
      </p>
      {item.fact && <p className="mt-1 text-sm text-muted">{item.fact}</p>}
      {item.inat && <p className="mt-1 text-sm text-muted">{COPY.question.inat(item.inat)}</p>}
    </div>
  );
}

/** Una foto y cuatro alternativas. Al revelar se marca la correcta, y la propia si falló. */
export function Round({ shown, item, mine, selected, onAnswer, waiting, keyboard }: RoundProps<Animales>) {
  const { photo, options } = shown;

  useEffect(() => {
    if (!keyboard) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof HTMLInputElement) return;
      const n = Number(event.key);
      if (Number.isInteger(n) && n >= 1 && n <= options.length) onAnswer(n - 1);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [keyboard, onAnswer, options.length]);

  return (
    <>
      <PhotoFrame photo={photo} source={item?.source ?? null} />

      <h2 className="mt-5 text-lg font-extrabold">{COPY.question.title}</h2>
      <div className="mt-3 grid gap-2.5">
        {options.map((name, i) => (
          <button
            key={i}
            type="button"
            disabled={item !== null}
            aria-pressed={item === null ? selected === i : undefined}
            onClick={() => onAnswer(i)}
            className={`${OPTION} ${look(i, selected, item)}`}
          >
            <span
              aria-hidden="true"
              className="hidden size-7 shrink-0 place-items-center rounded-md border border-line text-sm font-medium text-muted pointer-fine:grid"
            >
              {i + 1}
            </span>
            <span className="flex-1">{name}</span>
            {item !== null && i === item.answer && <Mark ok />}
            {item !== null && i !== item.answer && i === selected && <Mark ok={false} />}
          </button>
        ))}
      </div>

      {item === null && (
        <p className="mt-2.5 text-center text-sm text-muted">
          {selected !== null && waiting !== null ? waiting : <span className="pointer-coarse:hidden">{COPY.question.keyboard}</span>}
        </p>
      )}

      {item !== null && <Feedback item={item} mine={mine} options={options} />}
    </>
  );
}
