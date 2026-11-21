import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Pagination } from "@/features/destinations/components/pagination";
import { DEFAULT_QUERY } from "@/features/destinations/utils/discovery";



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



describe("Destinations - Pagination", () => {
  it("first page: previous does not active, current page marked, links with URL right", async () => {
    const { container } = render(<Pagination query={DEFAULT_QUERY} page={1} totalPages={2} />);
    expect(screen.getByRole("link", { name: "Página 1" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Página 2" })).toHaveAttribute("href", "/explore?page=2");
    expect(screen.getByRole("link", { name: "Seguinte" })).toHaveAttribute("href", "/explore?page=2");
    expect(screen.queryByRole("link", { name: "Anterior" })).not.toBeInTheDocument();
    //expect(await axeViolations(container)).toEqual([]);
  });

  it("using filters in others pages", () => {
    const { container, rerender } = render(
      <Pagination query={{ ...DEFAULT_QUERY, province: "luanda", sort: "name" }} page={2} totalPages={3} />,
    );
    expect(screen.getByRole("link", { name: "Anterior" })).toHaveAttribute("href", "/explore?province=luanda&order=name");
    expect(screen.getByRole("link", { name: "Seguinte" })).toHaveAttribute("href", "/explore?province=luanda&order=name&page=3");
    rerender(<Pagination query={DEFAULT_QUERY} page={1} totalPages={1} />);
    expect(container).toBeEmptyDOMElement();
  });
});
