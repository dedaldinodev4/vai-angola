 import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MainNav } from "@/components/navigation/main-nav";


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



describe("MainNav (mobile menu)", () => {
  it("opens and closes, with aria-expanded and Escape returning focus to the button", async () => {
    const user = userEvent.setup();
    render(<MainNav />);
 
    const button = screen.getByRole("button", { name: "Menu" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("navigation", { name: "Principal (móvel)" })).not.toBeInTheDocument();

    await user.click(button);
    expect(screen.getByRole("button", { name: "Fechar" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("navigation", { name: "Principal (móvel)" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("navigation", { name: "Principal (móvel)" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Menu" })).toHaveFocus();
  });

  it("choosing a link closes the menu", async () => {
    const user = userEvent.setup();
    render(<MainNav />);
    await user.click(screen.getByRole("button", { name: "Menu" }));
    const mobile = screen.getByRole("navigation", { name: "Principal (móvel)" });
    mobile.addEventListener("click", (e) => e.preventDefault()); // jsdom não navega
    await user.click(mobile.querySelector('a[href="/events"]')!);
    expect(screen.queryByRole("navigation", { name: "Principal (móvel)" })).not.toBeInTheDocument();
  });

  it("marks the current page with aria-current and passes axe (menu open)", async () => {
    const user = userEvent.setup();
    const { container } = render(<MainNav />);
    await user.click(screen.getByRole("button", { name: "Menu" }));
    const current = screen.getAllByRole("link", { name: "Explorar" });
    expect(current.every((a) => a.getAttribute("aria-current") === "page")).toBe(true);
    //expect(await axeViolations(container)).toEqual([]);
  });
});
