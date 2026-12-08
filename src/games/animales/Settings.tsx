import type { SettingsProps } from "../../core/kit";
import { categories, type Category } from "./animals";
import { COPY } from "./copy";
import { ICONS } from "./icons";
import { DIFFICULTIES } from "./rules";
import type { Animales } from "./types";

const CHOICE =
  "cursor-pointer rounded-lg border-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-sign";

function CategoryButton({ category, active, onPick }: { category: Category; active: boolean; onPick: () => void }) {
  const Icon = ICONS[category.icon];
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onPick}
      className={`${CHOICE} flex items-center gap-2.5 px-3 py-2 ${active ? "border-sign bg-ok-bg" : "border-line bg-btn hover:bg-btn-hover"}`}
    >
      <Icon aria-hidden="true" className={`size-5 shrink-0 ${category.group === "region" ? "text-warn" : "text-sign"}`} />
      <span className="min-w-0">
        <span className="block leading-tight font-semibold">{category.name}</span>
        <span className="block text-xs text-muted">{COPY.categories.count(category.animals.length)}</span>
      </span>
    </button>
  );
}

/** La categoría y la dificultad. El largo lo pone el núcleo, igual para todos los juegos. */
export function Settings({ value, onChange }: SettingsProps<Animales>) {
  const group = (which: Category["group"]) => (
    <div className="mt-2 grid grid-cols-2 gap-2">
      {categories
        .filter((c) => c.group === which)
        .map((c) => (
          <CategoryButton
            key={c.id}
            category={c}
            active={c.id === value.category}
            onPick={() => onChange({ ...value, category: c.id })}
          />
        ))}
    </div>
  );

  return (
    <>
      <fieldset className="mt-4">
        <legend className="text-sm font-semibold text-muted">{COPY.categories.label}</legend>
        <h3 className="mt-2 text-sm font-semibold">{COPY.categories.region}</h3>
        {group("region")}
        <h3 className="mt-3 text-sm font-semibold">{COPY.categories.type}</h3>
        {group("tipo")}
      </fieldset>

      <fieldset className="mt-4">
        <legend className="text-sm font-semibold text-muted">{COPY.difficulty.label}</legend>
        <div className="mt-1 grid grid-cols-3 gap-2">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={d === value.difficulty}
              onClick={() => onChange({ ...value, difficulty: d })}
              className={`${CHOICE} min-h-11 px-3 py-2 text-center font-semibold ${d === value.difficulty ? "border-sign bg-ok-bg" : "border-line bg-btn hover:bg-btn-hover"}`}
            >
              {COPY.difficulty.levels[d].name}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-sm text-muted">{COPY.difficulty.levels[value.difficulty].text}</p>
      </fieldset>
    </>
  );
}
