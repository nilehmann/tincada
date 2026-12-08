import { useId } from "react";

import { useCopy } from "../copy";
import type { GameKit } from "../kit";
import { SIZE_MAX, SIZE_MIN } from "../rules";
import type { Spec } from "../types";
import { BUTTON_SIGN } from "./ui";

interface SetupProps<S extends Spec, D> {
  kit: GameKit<S, D>;
  value: S["settings"];
  onChange: (settings: S["settings"]) => void;
  onStart: () => void;
  label: string;
  busy: boolean;
  error: string | null;
  ref?: React.Ref<HTMLButtonElement>;
}

const STEP =
  "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border-2 border-line " +
  "bg-btn text-2xl font-extrabold hover:bg-btn-hover disabled:cursor-not-allowed disabled:opacity-40 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warn";

/** Lo que el host elige antes de cada partida, y el botón de empezarla. El largo es de todos los
 *  juegos; lo demás lo pone cada uno con su `Settings`. */
export function Setup<S extends Spec, D>(props: SetupProps<S, D>) {
  const { kit, value, onChange, busy } = props;
  const copy = useCopy();
  const id = useId();
  const size = value.size;
  const setSize = (n: number) =>
    onChange({ ...value, size: Math.min(SIZE_MAX, Math.max(SIZE_MIN, Math.round(n))) });
  const Extra = kit.Settings;

  return (
    <div className="mt-6">
      <h2 className="text-base font-semibold text-muted">{copy.settings.title}</h2>

      {Extra && <Extra value={value} onChange={onChange} />}

      <div className="mt-4">
        <label htmlFor={id} className="text-sm font-semibold text-muted">
          {copy.settings.size}
        </label>
        <div className="mt-1 flex items-center gap-3">
          <button
            type="button"
            className={STEP}
            aria-label={copy.settings.fewer}
            disabled={busy || size <= SIZE_MIN}
            onClick={() => setSize(size - 1)}
          >
            −
          </button>
          <input
            id={id}
            type="range"
            min={SIZE_MIN}
            max={SIZE_MAX}
            step={1}
            value={size}
            disabled={busy}
            onChange={(event) => setSize(Number(event.target.value))}
            className="h-2 min-w-0 flex-1 cursor-pointer accent-sign"
            aria-valuetext={copy.settings.sizeValue(size)}
          />
          <button
            type="button"
            className={STEP}
            aria-label={copy.settings.more}
            disabled={busy || size >= SIZE_MAX}
            onClick={() => setSize(size + 1)}
          >
            +
          </button>
          <output htmlFor={id} className="w-8 shrink-0 text-right text-2xl font-extrabold text-sign">
            {size}
          </output>
        </div>
      </div>

      <button
        ref={props.ref}
        type="button"
        onClick={props.onStart}
        disabled={busy}
        className={`${BUTTON_SIGN} mt-6 w-full disabled:cursor-wait disabled:opacity-60`}
      >
        {busy ? copy.settings.starting : props.label}
      </button>
      {props.error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-miss">
          {copy.settings.startFailed(props.error)}
        </p>
      )}
    </div>
  );
}
