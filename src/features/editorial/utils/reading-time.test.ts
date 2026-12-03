import { describe, expect, it } from "vitest";
import { articles } from "@/mocks/articles";
import { countWords, estimateReadingMinutes } from "./reading-time";

describe("estimateReadingMinutes", () => {
  it("has a minimum of 1 minute", () => {
    expect(estimateReadingMinutes([])).toBe(1);
    expect(estimateReadingMinutes(["uma frase curta"])).toBe(1);
  });

  it("rounds up", () => {
    const words = (n: number) => Array(n).fill("palavra").join(" ");
    expect(estimateReadingMinutes([words(200)])).toBe(1);
    expect(estimateReadingMinutes([words(201)])).toBe(2);
    expect(estimateReadingMinutes([words(300), words(300)])).toBe(3);
  });

  it("ignores extra whitespace", () => {
    expect(countWords(["  um   dois \n três  "])).toBe(3);
  });

  it("every demo article has a body and a computable reading time", () => {
    for (const a of articles) {
      expect(a.body.length).toBeGreaterThan(1);
      expect(estimateReadingMinutes(a.body)).toBeGreaterThanOrEqual(1);
    }
  });
});
