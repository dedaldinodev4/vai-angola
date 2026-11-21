import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StorageNotice } from "@/features/personal/components/storage-notice";
import type { StorageIssue } from "@/features/personal/types";


beforeEach(() => localStorage.clear());
afterEach(() => cleanup());


describe("Personal - StorageNotice", () => {
  it.each<[StorageIssue, RegExp]>([
    ["corrupt", /danificados/],
    ["unsupported-version", /versão mais recente/],
    ["unavailable", /não permite guardar/],
    ["write-failed", /não foi possível guardar/i],
  ])("show alert for %s", (issue, text) => {
    render(<StorageNotice issue={issue} />);
    expect(screen.getByRole("status")).toHaveTextContent(text);
  });

  it("No show nothing, when don't have problem", () => {
    const { container } = render(<StorageNotice issue={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});




