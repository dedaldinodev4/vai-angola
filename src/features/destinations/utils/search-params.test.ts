import { describe, expect, it } from "vitest";
import { DEFAULT_QUERY } from "./discovery";
import { buildExploreHref, parseDiscoveryQuery } from "./search-params";

describe("parseDiscoveryQuery", () => {
  it("returns the default without parameters", () => {
    expect(parseDiscoveryQuery({})).toEqual(DEFAULT_QUERY);
  });

  it("reads valid parameters", () => {
    expect(
      parseDiscoveryQuery({ q: " queda ", province: "malanje", category: ["nature", "beach"], order: "name", page: "2" }),
    ).toEqual({ q: "queda", province: "malanje", categories: ["nature", "beach"], sort: "name", page: 2 });
  });

  it("accepts a single category as a plain string", () => {
    expect(parseDiscoveryQuery({ category: "beach" }).categories).toEqual(["beach"]);
  });

  it("ignores invalid values", () => {
    const result = parseDiscoveryQuery({
      province: "atlantida",
      category: ["beach", "xyz", "beach"],
      order: "aleatorio",
      page: "-3",
    });
    expect(result.province).toBeNull();
    expect(result.categories).toEqual(["beach"]);
    expect(result.sort).toBe("discovery");
    expect(result.page).toBe(1);
  });

  it("handles non-numeric and too-large page values", () => {
    expect(parseDiscoveryQuery({ page: "abc" }).page).toBe(1);
    expect(parseDiscoveryQuery({ page: "99999" }).page).toBe(1);
    expect(parseDiscoveryQuery({ page: "1.5" }).page).toBe(1);
  });

  it("limits the query length", () => {
    expect(parseDiscoveryQuery({ q: "a".repeat(500) }).q).toHaveLength(80);
  });

  it("uses the first value when a scalar parameter is repeated", () => {
    expect(parseDiscoveryQuery({ province: ["luanda", "huila"] }).province).toBe("luanda");
  });
});

describe("buildExploreHref", () => {
  it("returns /explore without filters", () => {
    expect(buildExploreHref()).toBe("/explore");
    expect(buildExploreHref(DEFAULT_QUERY)).toBe("/explore");
  });

  it("omits defaults and includes the rest", () => {
    expect(buildExploreHref({ province: "huila", categories: ["nature", "beach"], sort: "name", page: 2 })).toBe(
      "/explore?province=huila&category=nature&category=beach&order=name&page=2",
    );
  });

  it("encodes the query", () => {
    expect(buildExploreHref({ q: "queda de água" })).toBe("/explore?q=queda+de+%C3%A1gua");
  });

  it("round-trips with parseDiscoveryQuery", () => {
    const query = { q: "mar", province: "luanda" as const, categories: ["beach" as const], sort: "province" as const, page: 2 };
    const url = new URL(buildExploreHref(query), "http://x");
    const raw = { q: url.searchParams.get("q") ?? undefined, province: url.searchParams.get("province") ?? undefined, category: url.searchParams.getAll("category"), order: url.searchParams.get("order") ?? undefined, page: url.searchParams.get("page") ?? undefined };
    expect(parseDiscoveryQuery(raw)).toEqual(query);
  });
});
