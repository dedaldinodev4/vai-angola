import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { events } from "@/mocks/events";
import { EventRow } from "./event-row";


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


describe("Events - EventRow", () => {
  it("links to the detail page and flags finished events", () => {
    const past = events.find((e) => e.slug === "mostra-de-artesanato-da-baia")!;
    render(<ul><EventRow event={past} status="past" /></ul>);
    expect(screen.getByRole("link", { name: past.title })).toHaveAttribute("href", `/events/${past.slug}`);
    expect(screen.getByText(/já terminado/i)).toBeInTheDocument();
  });

  // it("passes axe", async () => {
  //   const { container } = render(<ul><EventRow event={events[0]} /></ul>);
  //   expect(await axeViolations(container)).toEqual([]);
  // });
});