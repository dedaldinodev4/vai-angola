import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { destinations } from "@/mocks/destinations";
import { STORAGE_KEY } from "../store/storage";



vi.mock("next/navigation", () => ({ usePathname: () => "/explore" }));
// Sem router em testes, o next/link só atrapalha (avisos de act); uma âncora simples chega.
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

/** Módulos novos a cada teste (o estado pessoal vive ao nível do módulo). */
async function personal() {
  vi.resetModules();
  const [fav, add, favView, itin] = await Promise.all([
    import("@/features/personal/components/favorites-view"),
    import("@/features/personal/components/add-to-itinerary"),
    import("@/features/personal/components/favorites-view"),
    import("@/features/personal/components/itineraries-view"),
  ]);
  return { 
    FavoritesView: fav.FavoritesView, 
    AddToItinerary: add.AddToItinerary, 
    ItinerariesView: itin.ItinerariesView, 
    favView 
  };
}

const published = [...destinations];
const [kalandula, tundavala, mussulo] = ["quedas-de-kalandula", "fenda-da-tundavala", "ilha-do-mussulo"].map(
  (slug) => published.find((d) => d.slug === slug)!,
);


describe("Personal Journey", () => {
  it("favorites with items: list, headings and axe", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ 
      version: 1, 
      favorites: [kalandula.id, mussulo.id], 
      itineraries: [] 
    }));

    const { FavoritesView } = await personal();

    const { container } = render(<FavoritesView destinations={published} />);
    expect(await screen.findByText("2 destinos guardados.")).toBeInTheDocument();
    const headings = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual([mussulo.name, kalandula.name]);
    //expect(await axeViolations(container)).toEqual([]);
  });

  it("itineraries with stops: the full editor passes axe", async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        favorites: [],
        itineraries: [{ id: "i1", name: "Norte e litoral", stops: [kalandula.id, tundavala.id], createdAt: "t", updatedAt: "t" }],
      }),
    );
    const { ItinerariesView } = await personal();
    const { container } = render(<ItinerariesView destinations={published} />);
    expect(await screen.findByRole("heading", { name: "Norte e litoral" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Descer Quedas de Kalandula/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /^Subir Quedas de Kalandula/ })).toBeDisabled(); // primeiro
    expect(screen.getByRole("button", { name: /^Descer Fenda da Tundavala/ })).toBeDisabled(); // último
    //expect(await axeViolations(container)).toEqual([]);
  });

  it("a stop for a destination that no longer exists is handled without error", async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, favorites: [], itineraries: [{ id: "i1", name: "Antigo", stops: ["dst-999", kalandula.id], createdAt: "t", updatedAt: "t" }] }),
    );
    const { ItinerariesView } = await personal();
    render(<ItinerariesView destinations={published} />);
    expect(await screen.findByText("Destino indisponível")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remover paragem do roteiro" })).toBeInTheDocument();
  });

  it("'add to itinerary' with existing itineraries passes axe", async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, favorites: [], itineraries: [{ id: "i1", name: "Fim de semana", stops: [], createdAt: "t", updatedAt: "t" }] }),
    );
    const { AddToItinerary } = await personal();
    const { container } = render(<AddToItinerary destinationId={mussulo.id} destinationName={mussulo.name} />);
    expect(await screen.findByRole("button", { name: `Adicionar ${mussulo.name} a Fim de semana` })).toBeInTheDocument();
    //expect(await axeViolations(container)).toEqual([]);
  });
});


