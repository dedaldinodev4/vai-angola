import Link from "next/link";

import { MediaImage } from "@/components/media/media-image";
import { FavoriteButton } from "@/features/personal/components/favorite-button";
import { getCoverImage } from "../utils/images";
import type { Destination } from "@/types";


type DestinationCardProps = {
  destination: Destination;
  /** Classes de proporção da imagem, p.ex. "aspect-[4/3]". */
  imageClassName?: string;
  /** Aumenta o título nos cartões de destaque. */
  large?: boolean;
  headingLevel?: 2 | 3;
  className?: string;
};

export function DestinationCard({
  destination,
  imageClassName = "aspect-[4/5]",
  large = false,
  headingLevel = 3,
  className = "",
}: DestinationCardProps) {

  const Heading = headingLevel === 2 ? "h2" : "h3";

  const { name, slug, province, shortDescription } = destination;

  return (
    <article className={`group relative ${className}`}>
      <div className="relative">
        <MediaImage
          image={getCoverImage(destination)}
          label={name}
          sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
          className={`w-full rounded-sm ${imageClassName}`}
        />
        <div className="absolute right-3 top-3 z-10">
          <FavoriteButton destinationId={destination.id} destinationName={name} />
        </div>
      </div>
      <div className="mt-4">
        <p className="text-sm font-semibold text-olive-deep">{province}</p>
        <Heading className={`mt-1 ${large ? "text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)]" : ""}`}>
          <Link
            href={`/destinations/${slug}`}
            className="decoration-terracotta decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
          >
            {name}
          </Link>
        </Heading>
        <p className="mt-2 max-w-[44ch] text-ink/80">{shortDescription}</p>
      </div>
    </article>
  );
}
