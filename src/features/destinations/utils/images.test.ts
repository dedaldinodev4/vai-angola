import { describe, expect, it } from "vitest";

import { makeDestination } from "@/test/factories";
import { getCoverImage, getGalleryImages } from "./images";
import type { Destination, PhotoImage } from "@/types";

const base = makeDestination();
const photo = (n: number): PhotoImage => ({
  kind: "photo",
  src: `/images/destinations/${base.slug}/${n}.jpg`,
  alt: `Descrição da fotografia ${n}`,
  credit: "Autor Exemplo",
  license: "CC BY 4.0",
});
 
describe("getGalleryImages", () => {
  it("without photos generates 3 distinct demo variations", () => {
    const images = getGalleryImages(base);
    expect(images).toHaveLength(3);
    expect(images.every((i) => i.kind === "demo")).toBe(true);
    const keys = images.map((i) => (i.kind === "demo" ? `${i.scene}-${i.tone}` : ""));
    expect(new Set(keys).size).toBe(3);
  });

  it("the cover without photos respects the original illustration", () => {
    const cover = getCoverImage(base);
    expect(cover).toMatchObject({ kind: "demo", scene: base.art.scene, tone: base.art.tone });
  });

  it("with photos uses them in order and the first is the cover", () => {
    const withPhotos: Destination = { ...base, photos: [photo(1), photo(2)] };
    expect(getGalleryImages(withPhotos)).toEqual([photo(1), photo(2)]);
    expect(getCoverImage(withPhotos)).toEqual(photo(1));
  });

  it("an empty photo list falls back to illustrations", () => {
    expect(getGalleryImages({ ...base, photos: [] })[0].kind).toBe("demo");
  });
});
