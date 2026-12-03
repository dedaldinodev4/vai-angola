import { describe, expect, it } from "vitest";
import { eventDateParts, formatFullDate, formatLongDate, todayInLuanda } from "./date";

describe("todayInLuanda", () => {
  it("returns the calendar date in Luanda (UTC+1)", () => {
    expect(todayInLuanda(new Date("2026-11-11T12:00:00Z"))).toBe("2026-11-11");
  });

  it("rolls over to the next day once it is past midnight in Luanda", () => {
    expect(todayInLuanda(new Date("2026-11-11T23:30:00Z"))).toBe("2026-11-12");
  });

  it("does not roll over before 23:00 UTC", () => {
    expect(todayInLuanda(new Date("2026-11-11T22:59:00Z"))).toBe("2026-11-11");
  });
});

describe("date formatters", () => {
  it("does not depend on the server time zone", () => {
    expect(eventDateParts("2027-03-13")).toMatchObject({ day: "13", month: "mar" });
    expect(formatLongDate("2026-10-02")).toBe("2 de outubro de 2026");
    expect(formatFullDate("2027-03-13")).toContain("2027");
  });
});
