"use client";

import { useState } from "react";

import { MediaImage } from "@/components/media/media-image";
import { secondaryButtonClass } from "@/components/ui/styles";
import type { DestinationImage } from "@/types";

type DestinationGalleryProps = {
  images: DestinationImage[];
  name: string;
  className?: string;
};

export function DestinationGallery({ images, name, className = "" }: DestinationGalleryProps) {
  const [index, setIndex] = useState(0);
  const total = images.length;
  const current = images[index];

  if (!current)
    return null;

  const go = (next: number) => setIndex((next + total) % total);
  const caption =
    current.kind === "photo"
      ? `Foto: ${current.credit}. Licença: ${current.license}.`
      : "Ilustração de demonstração, a substituir por fotografia.";

  return (
    <div className={className}>
      <figure>
        <MediaImage
          image={current}
          label={name}
          sizes="(min-width: 1024px) 58vw, 100vw"
          priority
          className="aspect-4/5 w-full rounded-sm lg:aspect-5/6"
        />
        <figcaption className="mt-3 text-sm text-ink/75">{caption}</figcaption>
      </figure>

      {total > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <ul className="flex gap-3 overflow-x-auto p-1" aria-label="Imagens do destino">
            {images.map((image, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-label={`Ver imagem ${i + 1} de ${total}`}
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => setIndex(i)}
                  className={`block size-20 overflow-hidden rounded-sm border-2 transition-colors duration-(--duration-fast) ${i === index ? "border-terracotta-deep" : "border-transparent hover:border-ink/40"
                    }`}
                >
                  <span aria-hidden="true" className="block size-full">
                    <MediaImage image={image} label={`${name}, imagem ${i + 1}`} sizes="80px" className="size-full" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <button type="button" className={secondaryButtonClass} onClick={() => go(index - 1)}>
              Anterior
            </button>
            <button type="button" className={secondaryButtonClass} onClick={() => go(index + 1)}>
              Seguinte
            </button>
          </div>
        </div>
      )}

      <p role="status" className="sr-only">
        Imagem {index + 1} de {total}
      </p>
    </div>
  );
}
