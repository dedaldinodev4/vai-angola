import type { DemoTone, Destination, DestinationImage } from "@/types";

/**
 * Imagens do destino, a primeira é a capa.
 * Com `photos` usa as fotografias; sem elas gera 3 variações da ilustração de demonstração.
 */
export function getGalleryImages(destination: Destination): DestinationImage[] {
  if (destination.photos && destination.photos.length > 0) 
    return destination.photos;
  
  const base = destination.art.tone;
  return [0, 1, 2].map((offset) => ({
    kind: "demo" as const,
    scene: destination.art.scene,
    tone: ((base + offset) % 3) as DemoTone,
  }));
}

export function getCoverImage(destination: Destination): DestinationImage {
  return getGalleryImages(destination)[0];
}
