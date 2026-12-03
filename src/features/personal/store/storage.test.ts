import { describe, expect, it } from "vitest";
import { BACKUP_KEY, loadState, saveState, STORAGE_KEY, type StorageLike } from "./storage";
import { EMPTY_STATE, type PersonalState } from "../types";

function memory(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

const state: PersonalState = { version: 1, favorites: ["dst-001"], itineraries: [] };

describe("loadState", () => {
  it("empty storage returns an empty state with no issue", () => {
    expect(loadState(memory())).toEqual({ state: EMPTY_STATE, issue: null });
  });

  it("reads what saveState wrote", () => {
    const storage = memory();
    expect(saveState(storage, state)).toEqual({ ok: true });
    expect(loadState(storage)).toEqual({ state, issue: null });
  });

  it("corrupt JSON: empty state, a warning and a backup (the original is kept)", () => {
    const storage = memory({ [STORAGE_KEY]: "{isto não é json" });
    expect(loadState(storage)).toEqual({ state: EMPTY_STATE, issue: "corrupt" });
    expect(storage.data.get(BACKUP_KEY)).toBe("{isto não é json");
    expect(storage.data.get(STORAGE_KEY)).toBe("{isto não é json");
  });

  it("partially valid data: keeps what is valid and warns", () => {
    const raw = JSON.stringify({ version: 1, favorites: ["dst-001", 5], itineraries: [] });
    const storage = memory({ [STORAGE_KEY]: raw });
    expect(loadState(storage)).toEqual({ state: { version: 1, favorites: ["dst-001"], itineraries: [] }, issue: "corrupt" });
    expect(storage.data.get(BACKUP_KEY)).toBe(raw);
  });

  it("unknown (future) version: loses no data and keeps a backup", () => {
    const raw = '{"version":9,"x":1}';
    const storage = memory({ [STORAGE_KEY]: raw });
    expect(loadState(storage)).toEqual({ state: EMPTY_STATE, issue: "unsupported-version" });
    expect(storage.data.get(BACKUP_KEY)).toBe(raw);
  });

  it("blocked read (getItem throws): unavailable", () => {
    const blocked: StorageLike = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {},
    };
    expect(loadState(blocked)).toEqual({ state: EMPTY_STATE, issue: "unavailable" });
  });

  it("failing to write the backup does not crash", () => {
    const storage: StorageLike = {
      getItem: () => "lixo",
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(loadState(storage)).toEqual({ state: EMPTY_STATE, issue: "corrupt" });
  });
});

describe("saveState", () => {
  it("returns ok:false when storage is full", () => {
    const full: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(saveState(full, state)).toEqual({ ok: false });
  });
});
