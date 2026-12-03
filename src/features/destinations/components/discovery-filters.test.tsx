import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_QUERY } from "@/features/destinations/utils/discovery";
import { DiscoveryFilters } from "./discovery-filters";



vi.mock("next/navigation", () => ({ usePathname: () => "/explore" }));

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


describe("DiscoveryFilters", () => {
  it("reflects the current query and offers 'Limpar filtros' (clear filters)", async () => {
    const { container } = render(
      <DiscoveryFilters query={{ ...DEFAULT_QUERY, q: "mar", province: "luanda", categories: ["beach"], sort: "name" }} />,
    );
    expect(screen.getByLabelText("Pesquisar")).toHaveValue("mar");
    expect(screen.getByLabelText("Província")).toHaveValue("luanda");
    expect(screen.getByLabelText("Ordenar por")).toHaveValue("name");
    expect(screen.getByLabelText("Praia")).toBeChecked();
    expect(screen.getByLabelText("Natureza")).not.toBeChecked();
    expect(screen.getByRole("link", { name: "Limpar filtros" })).toHaveAttribute("href", "/explore");
    //expect(await axeViolations(container)).toEqual([]);
  });

  it("without filters hides 'Limpar filtros' and the form uses GET to /explore", () => {
    render(<DiscoveryFilters query={DEFAULT_QUERY} />);
    expect(screen.queryByRole("link", { name: "Limpar filtros" })).not.toBeInTheDocument();
    const form = screen.getByRole("search", { name: "Filtrar destinos" });
    expect(form).toHaveAttribute("method", "get");
    expect(form).toHaveAttribute("action", "/explore");
  });

  it("list the 21 pronvinces and all categories", () => {
    render(<DiscoveryFilters query={DEFAULT_QUERY} />);
    expect(screen.getByLabelText("Província").querySelectorAll("option")).toHaveLength(22);
    expect(screen.getAllByRole("checkbox")).toHaveLength(5);
  });
});