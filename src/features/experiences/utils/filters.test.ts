import { describe, expect, it } from "vitest";
import { destinations } from "@/mocks/destinations";
import { experiences } from "@/mocks/experiences";

import { DEFAULT_EXPERIENCE_FILTERS, filterExperiences } from "./filters";
import { parseExperienceFilters } from "./parse-filters";

const slugs = (list: { destinationSlug: string }[]) => list.map((e) => e.destinationSlug);

describe("filterExperiences", () => { 
  it("returns everything without filters", () => {
    expect(filterExperiences(experiences, destinations, DEFAULT_EXPERIENCE_FILTERS)).toHaveLength(experiences.length);
  });

  it("filters by the destination's province", () => {
    const result = filterExperiences(experiences, destinations, { province: "malanje", categories: [] });
    expect(slugs(result).sort()).toEqual(["pedras-negras-de-pungo-andongo"]);
  });

  it("filters by the destination's categories (any one)", () => {
    const result = filterExperiences(experiences, destinations, { province: null, categories: ["beach"] });
    expect(slugs(result).sort()).toEqual(["ilha-do-mussulo"]);
  }); 

  it("combines province and category", () => {
    const result = filterExperiences(experiences, destinations, { province: "luanda", categories: ["beach"] });
    expect(slugs(result)).toEqual(["ilha-do-mussulo"]);
  });

  it("a combination with no matches returns empty", () => {
    expect(filterExperiences(experiences, destinations, { province: "huila", categories: ["beach"] })).toEqual([]);
  });

  it("an experience with an unknown destination only appears without filters", () => {
    const orphan = [{ ...experiences[0], destinationSlug: "nao-existe" }];
    expect(filterExperiences(orphan, destinations, DEFAULT_EXPERIENCE_FILTERS)).toHaveLength(1);
    expect(filterExperiences(orphan, destinations, { province: "luanda", categories: [] })).toEqual([]);
  });
});

describe("parseExperienceFilters", () => {
  it("reads and validates", () => {
    expect(parseExperienceFilters({ province: "luanda", category: ["beach", "xx"] })).toEqual({
      province: "luanda",
      categories: ["beach"],
    });
    expect(parseExperienceFilters({ province: "xx" })).toEqual(DEFAULT_EXPERIENCE_FILTERS);
  });
});
