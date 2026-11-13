import Image from "next/image";

import type { DestinationImage } from "@/types";
import { DemoArt } from "./demo-art";

type MediaImageProps = {
  image: DestinationImage;
  label: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

/** Mostra uma fotografia (next/image) ou uma ilustração de demonstração, com a mesma API. */
export function MediaImage({ image, label, className = "", sizes = "100vw", priority = false }: MediaImageProps) {
  if (image.kind === "demo") {
    return <DemoArt scene={image.scene} tone={image.tone} label={label} className={className} />;
  }
  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      <Image src={image.src} alt={image.alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}
