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
  it("sem fotografias gera 3 variações de demonstração, todas diferentes", () => {
    const images = getGalleryImages(base);
    expect(images).toHaveLength(3);
    expect(images.every((i) => i.kind === "demo")).toBe(true);
    const keys = images.map((i) => (i.kind === "demo" ? `${i.scene}-${i.tone}` : ""));
    expect(new Set(keys).size).toBe(3);
  });

  it("a capa sem fotografias respeita a ilustração original", () => {
    const cover = getCoverImage(base);
    expect(cover).toMatchObject({ kind: "demo", scene: base.art.scene, tone: base.art.tone });
  });

  it("com fotografias usa-as, pela ordem, e a primeira é a capa", () => {
    const withPhotos: Destination = { ...base, photos: [photo(1), photo(2)] };
    expect(getGalleryImages(withPhotos)).toEqual([photo(1), photo(2)]);
    expect(getCoverImage(withPhotos)).toEqual(photo(1));
  });

  it("lista de fotografias vazia volta às ilustrações", () => {
    expect(getGalleryImages({ ...base, photos: [] })[0].kind).toBe("demo");
  });
});
