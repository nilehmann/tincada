import { useEffect, useState } from "react";

import { COPY } from "./copy";
import type { Photo } from "./types";

interface PhotoFrameProps {
  photo: Photo;
  /** La ficha de la especie. Llega recién con el reveal, porque la nombra. */
  source: { url: string; name: string } | null;
}

/** La foto a adivinar, con su autor. Si la grande no carga se prueba con la chica. */
export function PhotoFrame({ photo, source }: PhotoFrameProps) {
  const [src, setSrc] = useState(photo.url);
  useEffect(() => setSrc(photo.url), [photo.url]);

  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-btn">
      <img
        src={src}
        alt={COPY.question.photoAlt}
        onError={() => {
          if (src !== photo.fallbackUrl) setSrc(photo.fallbackUrl);
        }}
        className="block h-[min(55vh,480px)] w-full bg-[#0b0f0d] object-contain"
      />
      <figcaption className="px-2.5 py-1.5 text-xs break-words text-muted">
        {photo.attribution}
        {source && (
          <>
            {" · "}
            <a href={source.url} target="_blank" rel="noopener" className="text-sign underline">
              {source.name}
            </a>
          </>
        )}
      </figcaption>
    </figure>
  );
}
