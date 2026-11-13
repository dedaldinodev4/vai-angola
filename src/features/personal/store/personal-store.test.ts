import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BACKUP_KEY, STORAGE_KEY } from "./storage";
import { addStop, createItinerary, toggleFavorite } from "../utils/state";

type Fake = { data: Map<string, string>; getItem(k: string): string | null; setItem(k: string, v: string): void };
function fakeStorage(initial: Record<string, string> = {}): Fake {
  const data = new Map(Object.entries(initial));
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

let storageListener: ((e: { key: string | null }) => void) | null = null;

function stubWindow(localStorage: unknown) {
  storageListener = null;
  vi.stubGlobal("window", {
    localStorage,
    addEventListener: (type: string, cb: (e: { key: string | null }) => void) => {
      if (type === "storage") storageListener = cb;
    },
    removeEventListener: (type: string) => {
      if (type === "storage") storageListener = null;
    },
  });
}

/** Simula "recarregar a página": módulo novo, mesmo localStorage. */
async function freshStore() {
  vi.resetModules();
  return import("./personal-store");
}

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllGlobals());

describe("store", () => {
  it("snapshot do servidor é vazio e não está pronto (igual ao primeiro render do cliente)", async () => {
    const store = await freshStore();
    expect(store.getServerSnapshot()).toMatchObject({ ready: false, issue: null });
    expect(store.getServerSnapshot().data.favorites).toEqual([]);
    expect(store.getServerSnapshot()).toBe(store.getServerSnapshot());
  });

  it("no cliente, lê o armazenamento e fica pronto", async () => {
    stubWindow(fakeStorage());
    const store = await freshStore();
    expect(store.getSnapshot()).toMatchObject({ ready: true, issue: null });
    expect(store.getSnapshot()).toBe(store.getSnapshot()); // referência estável (exigido por useSyncExternalStore)
  });

  it("guarda e sobrevive a um 'refresh'", async () => {
    const ls = fakeStorage();
    stubWindow(ls);
    let store = await freshStore();
    expect(store.apply((s) => toggleFavorite(s, "dst-001")).ok).toBe(true);
    expect(store.apply((s) => createItinerary(s, { id: "i1", name: "Costa", now: "t" })).ok).toBe(true);
    expect(store.apply((s) => addStop(s, "i1", "dst-004", "t2")).ok).toBe(true);
    expect(ls.data.has(STORAGE_KEY)).toBe(true);

    store = await freshStore(); // refresh
    const { data, issue } = store.getSnapshot();
    expect(issue).toBeNull();
    expect(data.favorites).toEqual(["dst-001"]);
    expect(data.itineraries).toEqual([{ id: "i1", name: "Costa", stops: ["dst-004"], createdAt: "t", updatedAt: "t2" }]);
  });

  it("transição inválida não grava nem notifica", async () => {
    const ls = fakeStorage();
    stubWindow(ls);
    const store = await freshStore();
    const listener = vi.fn();
    store.subscribe(listener);
    const result = store.apply((s) => createItinerary(s, { id: "i", name: " ", now: "t" }));
    expect(result).toEqual({ ok: false, error: "name-empty" });
    expect(listener).not.toHaveBeenCalled();
    expect(ls.data.has(STORAGE_KEY)).toBe(false);
  });

  it("notifica quem subscreveu quando o estado muda", async () => {
    stubWindow(fakeStorage());
    const store = await freshStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.apply((s) => toggleFavorite(s, "dst-001"));
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    store.apply((s) => toggleFavorite(s, "dst-002"));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("dados corrompidos: começa vazio, avisa e guarda cópia", async () => {
    const ls = fakeStorage({ [STORAGE_KEY]: "{{lixo" });
    stubWindow(ls);
    const store = await freshStore();
    expect(store.getSnapshot()).toMatchObject({ ready: true, issue: "corrupt" });
    expect(store.getSnapshot().data.favorites).toEqual([]);
    expect(ls.data.get(BACKUP_KEY)).toBe("{{lixo");
  });

  it("falha ao gravar: mantém em memória e avisa; recupera quando voltar a gravar", async () => {
    let failing = true;
    const ls = fakeStorage();
    stubWindow({
      getItem: ls.getItem,
      setItem: (k: string, v: string) => {
        if (failing) throw new Error("QuotaExceededError");
        ls.setItem(k, v);
      },
    });
    const store = await freshStore();
    store.apply((s) => toggleFavorite(s, "dst-001"));
    expect(store.getSnapshot()).toMatchObject({ issue: "write-failed" });
    expect(store.getSnapshot().data.favorites).toEqual(["dst-001"]);
    failing = false;
    store.apply((s) => toggleFavorite(s, "dst-002"));
    expect(store.getSnapshot().issue).toBeNull();
    expect(ls.data.has(STORAGE_KEY)).toBe(true);
  });

  it("localStorage bloqueado: funciona em memória e avisa", async () => {
    vi.stubGlobal("window", {
      get localStorage() {
        throw new Error("SecurityError");
      },
      addEventListener: () => {},
      removeEventListener: () => {},
    });
    const store = await freshStore();
    expect(store.getSnapshot()).toMatchObject({ ready: true, issue: "unavailable" });
    expect(store.apply((s) => toggleFavorite(s, "dst-001")).ok).toBe(true);
    expect(store.getSnapshot().data.favorites).toEqual(["dst-001"]);
    expect(store.getSnapshot().issue).toBe("unavailable");
  });

  it("sincroniza com outro separador (evento storage)", async () => {
    const ls = fakeStorage();
    stubWindow(ls);
    const store = await freshStore();
    const listener = vi.fn();
    store.subscribe(listener);
    expect(store.getSnapshot().data.favorites).toEqual([]);

    ls.data.set(STORAGE_KEY, JSON.stringify({ version: 1, favorites: ["dst-009"], itineraries: [] }));
    storageListener?.({ key: STORAGE_KEY });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().data.favorites).toEqual(["dst-009"]);

    storageListener?.({ key: "outra-chave" });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("newId gera valores diferentes", async () => {
    const store = await freshStore();
    const ids = new Set(Array.from({ length: 50 }, () => store.newId()));
    expect(ids.size).toBe(50);
  });
});
