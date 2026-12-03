import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { destinations } from "@/mocks/destinations";
import { STORAGE_KEY } from "@/features/personal/store/storage";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Módulos novos a cada teste, para simular "recarregar a página" mantendo o localStorage. */
async function load() {
  vi.resetModules();
  const [fav, add, favView, itinView] = await Promise.all([
    import("@/features/personal/components/favorite-button"),
    import("@/features/personal/components/add-to-itinerary"),
    import("@/features/personal/components/favorites-view"),
    import("@/features/personal/components/itineraries-view"),
  ]);
  return {
    FavoriteButton: fav.FavoriteButton,
    AddToItinerary: add.AddToItinerary,
    FavoritesView: favView.FavoritesView,
    ItinerariesView: itinView.ItinerariesView,
  };
}

const published = [...destinations];
const kalandula = published.find((d) => d.slug === "quedas-de-kalandula")!;
const mussulo = published.find((d) => d.slug === "ilha-do-mussulo")!;

beforeEach(() => localStorage.clear());
afterEach(() => cleanup());

describe("favorites", () => {
  it("saves, shows on the favorites page and survives a refresh", async () => {
    const user = userEvent.setup();
    let c = await load();
    const first = render(<c.FavoriteButton destinationId={kalandula.id} destinationName={kalandula.name} variant="text" />);

    const button = await screen.findByRole("button", { name: /guardar nos favoritos/i });
    expect(button).toHaveAttribute("aria-pressed", "false");
    await user.click(button);
    expect(screen.getByRole("button", { name: /guardado nos favoritos/i })).toHaveAttribute("aria-pressed", "true");
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).favorites).toEqual([kalandula.id]);
    first.unmount();

    c = await load(); // refresh
    render(<c.FavoritesView destinations={published} />);
    expect(await screen.findByText(/1 destino guardado/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: kalandula.name })).toBeInTheDocument();
  });

  it("removing from the card updates the list and shows the empty state", async () => {
    const user = userEvent.setup();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, favorites: [kalandula.id], itineraries: [] }));
    const c = await load();
    render(<c.FavoritesView destinations={published} />);

    await user.click(await screen.findByRole("button", { name: `Guardar ${kalandula.name} nos favoritos` }));
    expect(await screen.findByText(/ainda não guardaste nenhum destino/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /explorar destinos/i })).toHaveAttribute("href", "/explore");
  });

  it("empty state when nothing is saved", async () => {
    const c = await load();
    render(<c.FavoritesView destinations={published} />);
    expect(await screen.findByText(/ainda não guardaste nenhum destino/i)).toBeInTheDocument();
  });

  it("corrupt data does not crash and warns the user", async () => {
    localStorage.setItem(STORAGE_KEY, "{isto não é json");
    const c = await load();
    render(<c.FavoritesView destinations={published} />);
    expect(await screen.findByText(/estavam danificados/i)).toBeInTheDocument();
    expect(screen.getByText(/ainda não guardaste nenhum destino/i)).toBeInTheDocument();
  });

  it("favorites of destinations that no longer exist are ignored with a notice", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, favorites: ["dst-999", kalandula.id], itineraries: [] }));
    const c = await load();
    render(<c.FavoritesView destinations={published} />);
    expect(await screen.findByText(/1 destino guardado/i)).toBeInTheDocument();
    expect(screen.getByText(/1 item guardado já não existe/i)).toBeInTheDocument();
  });
});

describe("personal - hydration", () => {
  it("server HTML matches the first client render (no hydration warnings)", async () => {
    // State already saved: if the client read localStorage on the first render, there would be a mismatch.
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, favorites: [kalandula.id], itineraries: [] }));
    const c = await load();
    const tree = <c.FavoriteButton destinationId={kalandula.id} destinationName={kalandula.name} variant="text" />;

    const html = renderToString(tree);
    expect(html).toContain("Guardar nos favoritos"); // server: neutral state
    expect(html).toContain("disabled");

    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);

    const errors: unknown[][] = [];
    const spy = vi.spyOn(console, "error").mockImplementation((...args) => void errors.push(args));
    await act(async () => {
      hydrateRoot(container, tree);
    });
    spy.mockRestore();

    expect(errors).toEqual([]); // no hydration errors
    const button = within(container).getByRole("button");
    expect(button).toHaveAttribute("aria-pressed", "true"); // after hydration it reflects localStorage
    expect(button).toBeEnabled();
    container.remove();
  });

  it("before reading storage the views only show 'loading' on the server", async () => {
    const c = await load();
    expect(renderToString(<c.FavoritesView destinations={published} />)).toContain("A carregar os teus favoritos");
    expect(renderToString(<c.ItinerariesView destinations={published} />)).toContain("A carregar os teus roteiros");
    expect(renderToString(<c.AddToItinerary destinationId={mussulo.id} destinationName={mussulo.name} />)).toContain(
      "A carregar os teus roteiros",
    );
  });
});

describe("itineraries", () => {
  it("create, rename, add, reorder, remove and delete, with persistence", async () => {
    const user = userEvent.setup();
    let c = await load();
    const view = render(<c.ItinerariesView destinations={published} />);

    // empty state
    expect(await screen.findByText(/ainda não tens roteiros/i)).toBeInTheDocument();

    // create (with validation)
    await user.click(screen.getByRole("button", { name: /criar roteiro/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/escreve um nome/i);
    await user.type(screen.getByLabelText(/nome do novo roteiro/i), "  Litoral  ");
    await user.click(screen.getByRole("button", { name: /criar roteiro/i }));
    expect(await screen.findByRole("heading", { name: "Litoral" })).toBeInTheDocument();

    // add two stops
    const select = screen.getByLabelText(/adicionar paragem/i);
    await user.selectOptions(select, mussulo.id);
    await user.click(screen.getByRole("button", { name: /^adicionar$/i }));
    await user.selectOptions(screen.getByLabelText(/adicionar paragem/i), kalandula.id);
    await user.click(screen.getByRole("button", { name: /^adicionar$/i }));

    const stopTexts = () => screen.getAllByRole("link").filter((a) => a.getAttribute("href")?.startsWith("/destinations/")).map((a) => a.textContent);
    expect(stopTexts()).toEqual([mussulo.name, kalandula.name]);

    // reorder
    await user.click(screen.getByRole("button", { name: new RegExp(`^Subir ${kalandula.name}`) }));
    expect(stopTexts()).toEqual([kalandula.name, mussulo.name]);
    expect(screen.getByText(new RegExp(`${kalandula.name} movida para a posição 1 de 2`))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: new RegExp(`^Subir ${kalandula.name}`) })).toBeDisabled();

    // persistence: refresh
    view.unmount();
    c = await load();
    render(<c.ItinerariesView destinations={published} />);
    expect(await screen.findByRole("heading", { name: "Litoral" })).toBeInTheDocument();
    expect(stopTexts()).toEqual([kalandula.name, mussulo.name]);

    // rename
    await user.click(screen.getByRole("button", { name: /^renomear$/i }));
    const input = screen.getByLabelText(/nome do roteiro/i);
    await user.clear(input);
    await user.click(screen.getByRole("button", { name: /guardar nome/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/escreve um nome/i);
    await user.type(input, "Costa e quedas");
    await user.click(screen.getByRole("button", { name: /guardar nome/i }));
    expect(await screen.findByRole("heading", { name: "Costa e quedas" })).toBeInTheDocument();

    // remove a stop
    await user.click(screen.getByRole("button", { name: new RegExp(`^Remover ${mussulo.name}`) }));
    expect(stopTexts()).toEqual([kalandula.name]);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).itineraries[0].stops).toEqual([kalandula.id]);

    // delete with confirmation
    await user.click(screen.getByRole("button", { name: /^apagar roteiro$/i }));
    await user.click(screen.getByRole("button", { name: /^cancelar$/i }));
    expect(screen.getByRole("heading", { name: "Costa e quedas" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^apagar roteiro$/i }));
    await user.click(screen.getByRole("button", { name: /sim, apagar/i }));
    expect(await screen.findByText(/ainda não tens roteiros/i)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).itineraries).toEqual([]);
  });

  it("add to an itinerary from the destination page (create and add, toggle)", async () => {
    const user = userEvent.setup();
    const c = await load();
    render(<c.AddToItinerary destinationId={mussulo.id} destinationName={mussulo.name} />);

    await user.click(await screen.findByRole("button", { name: /criar e adicionar/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/escreve um nome/i);

    await user.type(screen.getByLabelText(/cria o teu primeiro roteiro/i), "Dia de praia");
    await user.click(screen.getByRole("button", { name: /criar e adicionar/i }));
    expect(await screen.findByText(/inclui este destino/i)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).itineraries[0].stops).toEqual([mussulo.id]);

    await user.click(screen.getByRole("button", { name: `Remover ${mussulo.name} de Dia de praia` }));
    expect(screen.queryByText(/inclui este destino/i)).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).itineraries[0].stops).toEqual([]);
  });

  it("names over 60 characters are capped by the field and the itinerary limit gives a clear error", async () => {
    const user = userEvent.setup();
    const many = Array.from({ length: 20 }, (_, i) => ({ id: `i${i}`, name: `R${i}`, stops: [], createdAt: "t", updatedAt: "t" }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, favorites: [], itineraries: many }));
    const c = await load();
    render(<c.ItinerariesView destinations={published} />);
    const input = await screen.findByLabelText(/nome do novo roteiro/i);
    expect(input).toHaveAttribute("maxlength", "60");
    await user.type(input, "Extra");
    await user.click(screen.getByRole("button", { name: /criar roteiro/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/limite de 20 roteiros/i);
  });
});
