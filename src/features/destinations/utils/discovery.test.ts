import { describe, expect, it } from "vitest";
import { destinations } from "@/mocks/destinations";
import {
  DEFAULT_QUERY,
  discover,
  filterDestinations,
  hasActiveFilters, 
  normalizeText,
  paginate, 
  searchDestinations,
  sortDestinations,
} from "./discovery";

const all = [...destinations];
const names = (items: { name: string }[]) => items.map((d) => d.name);

describe("normalizeText", () => {
  it("removes accents, case and surrounding whitespace", () => {
    expect(normalizeText("  Huíla ")).toBe("huila");
    expect(normalizeText("HISTÓRIA")).toBe("historia");
  });
});

describe("searchDestinations", () => {
  it("returns everything when the query is empty", () => {
    expect(searchDestinations(all, "   ")).toHaveLength(all.length);
  });

  it("ignores accents and case", () => {
    expect(names(searchDestinations(all, "HUILA"))).toEqual(
      expect.arrayContaining(["Fenda da Tundavala", "Serra da Leba"]),
    );
  });

  it("requires every word to match", () => {
    expect(names(searchDestinations(all, "queda kalandula"))).toEqual(["Quedas de Kalandula"]);
    expect(searchDestinations(all, "kalandula praia")).toEqual([]);
  });

  it("matches by activity and by category", () => {
    expect(names(searchDestinations(all, "passeio de barco"))).toContain("Ilha do Mussulo");
    expect(names(searchDestinations(all, "história"))).toContain("Fortaleza de São Miguel");
  });

  it("does not mutate the original list", () => {
    const copy = [...all];
    searchDestinations(all, "queda");
    expect(all).toEqual(copy);
  });
});

describe("filterDestinations", () => {
  it("filters by province", () => {
    const result = filterDestinations(all, { province: "luanda", categories: [] });
    expect(result.every((d) => d.province === "Luanda")).toBe(true);
    expect(result).toHaveLength(3);
  });

  it("categories: any one is enough (OR)", () => {
    const result = filterDestinations(all, { province: null, categories: ["beach", "history"] });
    expect(names(result)).toEqual(
      expect.arrayContaining(["Ilha do Mussulo", "Praia Morena", "Fortaleza de São Miguel"]),
    );
  });

  it("combines province and category (AND)", () => {
    const result = filterDestinations(all, { province: "luanda", categories: ["beach"] });
    expect(names(result)).toEqual(["Ilha do Mussulo"]);
  });

  it("returns everything without filters", () => {
    expect(filterDestinations(all, { province: null, categories: [] })).toHaveLength(all.length);
  });

  it("a province without destinations returns an empty list", () => {
    expect(filterDestinations(all, { province: "cabinda", categories: [] })).toEqual([]);
  });
});

describe("sortDestinations", () => {
  it("sorts by name using Portuguese collation", () => {
    const sorted = names(sortDestinations(all, "name"));
    expect(sorted).toEqual([...sorted].sort((a, b) => a.localeCompare(b, "pt", { sensitivity: "base" })));
  });

  it("the featured sort puts featured destinations first", () => {
    const sorted = sortDestinations(all, "discovery");
    const firstNonFeatured = sorted.findIndex((d) => !d.featured);
    expect(sorted.slice(firstNonFeatured).every((d) => !d.featured)).toBe(true);
  });

  it("sorts by province, then by name", () => {
    const sorted = sortDestinations(all, "province");
    expect(sorted[0].province).toBe("Benguela");
  });

  it("does not mutate the original list", () => {
    const copy = [...all];
    sortDestinations(all, "name");
    expect(all).toEqual(copy);
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 8 }, (_, i) => i + 1);

  it("splits into pages", () => {
    expect(paginate(items, 1, 6)).toMatchObject({ items: [1, 2, 3, 4, 5, 6], page: 1, totalPages: 2, totalItems: 8 });
    expect(paginate(items, 2, 6).items).toEqual([7, 8]);
  });

  it("clamps out-of-range pages", () => {
    expect(paginate(items, 99, 6).page).toBe(2);
    expect(paginate(items, 0, 6).page).toBe(1);
    expect(paginate(items, Number.NaN, 6).page).toBe(1);
  });

  it("an empty list has one page", () => {
    expect(paginate([], 1, 6)).toMatchObject({ items: [], page: 1, totalPages: 1, totalItems: 0 });
  });
});

describe("discover (combined filters)", () => {
  it("applies search, province, category, sort and page", () => {
    const result = discover(all, { ...DEFAULT_QUERY, q: "fotografia", province: "malanje", categories: ["nature"], sort: "name" });
    expect(names(result.items)).toEqual(["Pedras Negras de Pungo Andongo", "Quedas de Kalandula"]);
    expect(result.totalItems).toBe(2);
  });

  it("with the default query returns a full first page", () => {
    const result = discover(all, DEFAULT_QUERY);
    expect(result.items).toHaveLength(6);
    expect(result.totalPages).toBe(2);
  });

  it("clearing filters returns to the full set", () => {
    const filtered = discover(all, { ...DEFAULT_QUERY, province: "huila" });
    const cleared = discover(all, DEFAULT_QUERY);
    expect(filtered.totalItems).toBeLessThan(cleared.totalItems);
    expect(cleared.totalItems).toBe(all.length);
  });

  it("a combination with no matches returns empty", () => {
    expect(discover(all, { ...DEFAULT_QUERY, province: "huila", categories: ["beach"] }).totalItems).toBe(0);
  });
});

describe("hasActiveFilters", () => {
  it("detects active filters", () => {
    expect(hasActiveFilters(DEFAULT_QUERY)).toBe(false);
    expect(hasActiveFilters({ ...DEFAULT_QUERY, q: " x " })).toBe(true);
    expect(hasActiveFilters({ ...DEFAULT_QUERY, province: "luanda" })).toBe(true);
    expect(hasActiveFilters({ ...DEFAULT_QUERY, categories: ["beach"] })).toBe(true);
    expect(hasActiveFilters({ ...DEFAULT_QUERY, sort: "name" })).toBe(false);
  });
});
