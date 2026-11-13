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
  it("armazenamento vazio devolve estado vazio sem problema", () => {
    expect(loadState(memory())).toEqual({ state: EMPTY_STATE, issue: null });
  });

  it("lê o que saveState gravou", () => {
    const storage = memory();
    expect(saveState(storage, state)).toEqual({ ok: true });
    expect(loadState(storage)).toEqual({ state, issue: null });
  });

  it("JSON corrompido: estado vazio, aviso e cópia de segurança (sem apagar o original)", () => {
    const storage = memory({ [STORAGE_KEY]: "{isto não é json" });
    expect(loadState(storage)).toEqual({ state: EMPTY_STATE, issue: "corrupt" });
    expect(storage.data.get(BACKUP_KEY)).toBe("{isto não é json");
    expect(storage.data.get(STORAGE_KEY)).toBe("{isto não é json");
  });

  it("dados parcialmente válidos: mantém o válido e avisa", () => {
    const raw = JSON.stringify({ version: 1, favorites: ["dst-001", 5], itineraries: [] });
    const storage = memory({ [STORAGE_KEY]: raw });
    expect(loadState(storage)).toEqual({ state: { version: 1, favorites: ["dst-001"], itineraries: [] }, issue: "corrupt" });
    expect(storage.data.get(BACKUP_KEY)).toBe(raw);
  });

  it("versão desconhecida (futura): não perde dados, guarda cópia", () => {
    const raw = '{"version":9,"x":1}';
    const storage = memory({ [STORAGE_KEY]: raw });
    expect(loadState(storage)).toEqual({ state: EMPTY_STATE, issue: "unsupported-version" });
    expect(storage.data.get(BACKUP_KEY)).toBe(raw);
  });

  it("leitura bloqueada (getItem lança): indisponível", () => {
    const blocked: StorageLike = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {},
    };
    expect(loadState(blocked)).toEqual({ state: EMPTY_STATE, issue: "unavailable" });
  });

  it("falha ao gravar a cópia de segurança não rebenta", () => {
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
  it("devolve ok:false quando o armazenamento está cheio", () => {
    const full: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(saveState(full, state)).toEqual({ ok: false });
  });
});
