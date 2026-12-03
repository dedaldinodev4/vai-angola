import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { DestinationGallery } from "@/features/destinations/components/destination-gallery";
import { getGalleryImages } from "@/features/destinations/utils/images";
import type { PhotoImage } from "@/types";
import { makeDestination } from "@/test/factories";
import { destinations } from "@/mocks/destinations";
//import { axeViolations } from "../utils/axe";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => cleanup());

const destination = makeDestination();
const demo = getGalleryImages(destination);
const photos: PhotoImage[] = [1, 2, 3].map((n) => ({
  kind: "photo",
  src: `/images/destinations/exemplo/${n}.jpg`,
  alt: `Vista número ${n} do destino de exemplo`,
  credit: `Autor ${n}`,
  license: "CC BY 4.0",
}));

describe("DestinationGallery with demo illustrations", () => {
  it("shows the first image, the demo caption and the counter", () => {
    render(<DestinationGallery images={demo} name={destination.name} />);
    expect(screen.getAllByRole("img", { name: new RegExp(destination.name) }).length).toBeGreaterThan(0);
    expect(screen.getByText(/ilustração de demonstração, a substituir por fotografia/i)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Imagem 1 de 3");
  });

  it("thumbnails, Next and Previous change the image, wrapping at both ends", async () => {
    const user = userEvent.setup();
    render(<DestinationGallery images={demo} name={destination.name} />);
    const thumb = (n: number) => screen.getByRole("button", { name: `Ver imagem ${n} de 3` });

    expect(thumb(1)).toHaveAttribute("aria-current", "true");
    await user.click(thumb(3));
    expect(screen.getByRole("status")).toHaveTextContent("Imagem 3 de 3");
    expect(thumb(3)).toHaveAttribute("aria-current", "true");
    expect(thumb(1)).not.toHaveAttribute("aria-current");
 
    await user.click(screen.getByRole("button", { name: "Seguinte" }));
    expect(screen.getByRole("status")).toHaveTextContent("Imagem 1 de 3");
    await user.click(screen.getByRole("button", { name: "Anterior" }));
    expect(screen.getByRole("status")).toHaveTextContent("Imagem 3 de 3");
  });

  it("works with the keyboard only (Tab + Enter)", async () => {
    const user = userEvent.setup();
    render(<DestinationGallery images={demo} name={destination.name} />);
    await user.tab(); // miniatura 1
    await user.tab(); // miniatura 2
    expect(screen.getByRole("button", { name: "Ver imagem 2 de 3" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("Imagem 2 de 3");
  });

  it("with a single image shows no useless controls", () => {
    render(<DestinationGallery images={demo.slice(0, 1)} name={destination.name} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("does not crash without images", () => {
    const { container } = render(<DestinationGallery images={[]} name={destination.name} />);
    expect(container).toBeEmptyDOMElement();
  });
 
  it("the server HTML shows the first image", () => {
    const html = renderToString(<DestinationGallery images={demo} name={destination.name} />).replaceAll("<!-- -->", "");
  
    expect(html).toContain("Imagem 1 de 3");
    expect(html).toContain("Ver imagem 2 de 3"); 
  });

  // it("has no detectable accessibility violations (axe)", async () => {
  //   const { container } = render(<DestinationGallery images={demo} name={destination.name} />);
  //   expect(await axeViolations(container)).toEqual([]);
  // });
});

describe("DestinationGallery with real photos", () => {
  it("uses each photo's alt and shows credit and license", async () => {
    const user = userEvent.setup();
    render(<DestinationGallery images={photos} name="Destino de exemplo" />);

    expect(screen.getByRole("img", { name: "Vista número 1 do destino de exemplo" })).toBeInTheDocument();
    expect(screen.getByText("Foto: Autor 1. Licença: CC BY 4.0.")).toBeInTheDocument();
    expect(screen.queryByText(/ilustração de demonstração/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Seguinte" }));
    expect(screen.getByRole("img", { name: "Vista número 2 do destino de exemplo" })).toBeInTheDocument();
    expect(screen.getByText("Foto: Autor 2. Licença: CC BY 4.0.")).toBeInTheDocument();
  });

  // it("has no detectable accessibility violations (axe)", async () => {
  //   const { container } = render(<DestinationGallery images={photos} name="Destino de exemplo" />);
  //   expect(await axeViolations(container)).toEqual([]);
  // });
});
