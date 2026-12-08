import type { SummaryRowProps } from "../../core/kit";
import type { Animales } from "./types";

export function SummaryRow({ item, guess }: SummaryRowProps<Animales>) {
  const wrong = guess !== undefined && guess !== item.answer;
  return (
    <div className="flex items-center gap-3">
      <img
        src={item.photo.fallbackUrl}
        alt=""
        loading="lazy"
        className="size-14 shrink-0 rounded-lg bg-line object-cover"
      />
      <div className="min-w-0">
        <span className="block font-extrabold">{item.options[item.answer]}</span>
        <em className="block text-sm text-muted">{item.scientific}</em>
        {wrong && <span className="block text-sm">{item.options[guess]}</span>}
      </div>
    </div>
  );
}
