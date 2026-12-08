import type { SummaryRowProps } from "../../core/kit";
import { COPY } from "./copy";
import type { Toponimo } from "./types";

export function SummaryRow({ item }: SummaryRowProps<Toponimo>) {
  return (
    <>
      <span className="block font-extrabold">{item.name}</span>
      <span className="block text-sm text-muted">
        {item.real ? COPY.summary.realIn(item.comuna) : COPY.summary.fake}
      </span>
    </>
  );
}
