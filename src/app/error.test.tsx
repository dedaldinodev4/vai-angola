import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import ErrorPage from "@/app/error";

describe("ErrorPage", () => {
  it("logs the error, offers to retry and to go back home", async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const retry = vi.fn();
    const boom = new Error("falha de teste");
    const { container } = render(<ErrorPage error={boom} retry={retry} />);

    expect(spy).toHaveBeenCalledWith(boom);
    await user.click(screen.getByRole("button", { name: "Tentar outra vez" }));
    expect(retry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute("href", "/");
    expect(screen.queryByText(/falha de teste/)).not.toBeInTheDocument();
    //expect(await axeViolations(container)).toEqual([]);
    spy.mockRestore();
  });
});
