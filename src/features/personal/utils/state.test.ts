import { describe, expect, it } from "vitest";
import {
  addStop,
  createItinerary,
  deleteItinerary,
  errorMessage,
  isFavorite,
  moveStop,
  removeStop,
  renameItinerary,
  toggleFavorite,
  validateName,
} from "./state";
import { EMPTY_STATE, type PersonalError, type PersonalState } from "../types";
import { LIMITS } from "../constants";

const T1 = "2026-11-12T10:00:00.000Z";
const T2 = "2026-11-12T11:00:00.000Z";

function unwrap(result: ReturnType<typeof createItinerary>): PersonalState {
  if (!result.ok) throw new Error(`esperado ok, recebido ${result.error}`);
  return result.state;
}
function errorOf(result: ReturnType<typeof createItinerary>): PersonalError {
  if (result.ok) throw new Error("esperado erro");
  return result.error;
}

const withItinerary = (stops: string[] = []) => {
  const s = unwrap(createItinerary(EMPTY_STATE, { id: "i1", name: "Norte", now: T1 }));
  return stops.reduce((acc, d) => unwrap(addStop(acc, "i1", d, T1)), s);
};

describe("favorites", () => {
  it("should add an favorite", () => {
    const a = unwrap(toggleFavorite(EMPTY_STATE, "dst-001"));
    expect(a.favorites).toEqual(["dst-001"]);
    expect(isFavorite(a, "dst-001")).toBe(true);
  });

  it("should remove an favorite", () => {
    const added = unwrap(toggleFavorite(EMPTY_STATE, "dst-001"));

    const data = unwrap(toggleFavorite(added, "dst-001"));
    expect(data.favorites).toEqual([]);
    expect(isFavorite(data, "dst-001")).toBe(false);
  });

  it("não altera o estado anterior (imutável)", () => {
    const a = unwrap(toggleFavorite(EMPTY_STATE, "dst-001"));
    expect(EMPTY_STATE.favorites).toEqual([]);
    expect(a).not.toBe(EMPTY_STATE);
  });

  it("respeita o limite", () => {
    const full: PersonalState = { ...EMPTY_STATE, favorites: Array.from({ length: LIMITS.favorites }, (_, i) => `d${i}`) };
    expect(errorOf(toggleFavorite(full, "novo"))).toBe("favorites-limit");
    expect(unwrap(toggleFavorite(full, "d0")).favorites).toHaveLength(LIMITS.favorites - 1);
  });
});

describe("validateName", () => {
  it("apara espaços e valida tamanho", () => {
    expect(validateName("  Costa  ")).toEqual({ ok: true, name: "Costa" });
    expect(validateName("   ")).toEqual({ ok: false, error: "name-empty" });
    expect(validateName("a".repeat(LIMITS.nameMax))).toMatchObject({ ok: true });
    expect(validateName("a".repeat(LIMITS.nameMax + 1))).toEqual({ ok: false, error: "name-too-long" });
  });
});

describe("criar, renomear e apagar roteiros", () => {
  it("cria com nome aparado, sem paragens e datas iguais", () => {
    const s = unwrap(createItinerary(EMPTY_STATE, { id: "i1", name: "  Costa  ", now: T1 }));
    expect(s.itineraries).toEqual([{ id: "i1", name: "Costa", stops: [], createdAt: T1, updatedAt: T1 }]);
  });

  it("rejeita nome vazio e longo demais", () => {
    expect(errorOf(createItinerary(EMPTY_STATE, { id: "i", name: " ", now: T1 }))).toBe("name-empty");
    expect(errorOf(createItinerary(EMPTY_STATE, { id: "i", name: "x".repeat(61), now: T1 }))).toBe("name-too-long");
  });

  it("respeita o limite de roteiros", () => {
    let s = EMPTY_STATE;
    for (let i = 0; i < LIMITS.itineraries; i++) s = unwrap(createItinerary(s, { id: `i${i}`, name: `R${i}`, now: T1 }));
    expect(errorOf(createItinerary(s, { id: "extra", name: "Extra", now: T1 }))).toBe("itineraries-limit");
  });

  it("renomeia e atualiza updatedAt, mantendo createdAt", () => {
    const s = unwrap(renameItinerary(withItinerary(), "i1", "  Sul ", T2));
    expect(s.itineraries[0]).toMatchObject({ name: "Sul", createdAt: T1, updatedAt: T2 });
  });

  it("renomear com nome inválido ou roteiro inexistente falha", () => {
    expect(errorOf(renameItinerary(withItinerary(), "i1", "", T2))).toBe("name-empty");
    expect(errorOf(renameItinerary(withItinerary(), "nope", "X", T2))).toBe("not-found");
  });

  it("apaga só o roteiro pedido", () => {
    let s = withItinerary();
    s = unwrap(createItinerary(s, { id: "i2", name: "Outro", now: T1 }));
    s = unwrap(deleteItinerary(s, "i1"));
    expect(s.itineraries.map((i) => i.id)).toEqual(["i2"]);
    expect(errorOf(deleteItinerary(s, "i1"))).toBe("not-found");
  });
});

describe("paragens", () => {
  it("adiciona pela ordem e atualiza updatedAt", () => {
    const s = unwrap(addStop(withItinerary(["a"]), "i1", "b", T2));
    expect(s.itineraries[0].stops).toEqual(["a", "b"]);
    expect(s.itineraries[0].updatedAt).toBe(T2);
  });

  it("não aceita repetidas nem além do limite", () => {
    expect(errorOf(addStop(withItinerary(["a"]), "i1", "a", T2))).toBe("duplicate-stop");
    const full = withItinerary(Array.from({ length: LIMITS.stops }, (_, i) => `d${i}`));
    expect(errorOf(addStop(full, "i1", "extra", T2))).toBe("stops-limit");
  });

  it("remove e falha se não existir", () => {
    const s = unwrap(removeStop(withItinerary(["a", "b", "c"]), "i1", "b", T2));
    expect(s.itineraries[0].stops).toEqual(["a", "c"]);
    expect(errorOf(removeStop(s, "i1", "b", T2))).toBe("not-found");
  });

  it("move para cima, para baixo e para qualquer posição", () => {
    const base = withItinerary(["a", "b", "c", "d"]);
    expect(unwrap(moveStop(base, "i1", 2, 1, T2)).itineraries[0].stops).toEqual(["a", "c", "b", "d"]);
    expect(unwrap(moveStop(base, "i1", 0, 1, T2)).itineraries[0].stops).toEqual(["b", "a", "c", "d"]);
    expect(unwrap(moveStop(base, "i1", 0, 3, T2)).itineraries[0].stops).toEqual(["b", "c", "d", "a"]);
    expect(unwrap(moveStop(base, "i1", 3, 0, T2)).itineraries[0].stops).toEqual(["d", "a", "b", "c"]);
  });

  it("mover para a mesma posição não muda nada (mesma lista, mesma data)", () => {
    const base = withItinerary(["a", "b"]);
    const moved = unwrap(moveStop(base, "i1", 1, 1, T2));
    expect(moved.itineraries[0].stops).toEqual(["a", "b"]);
    expect(moved.itineraries[0].updatedAt).toBe(T1);
  });

  it("posições inválidas falham", () => {
    const base = withItinerary(["a", "b"]);
    for (const [from, to] of [[-1, 0], [0, 2], [2, 0], [0.5, 1], [Number.NaN, 0]]) {
      expect(errorOf(moveStop(base, "i1", from, to, T2))).toBe("invalid-position");
    }
    expect(errorOf(moveStop(withItinerary(), "i1", 0, 0, T2))).toBe("invalid-position");
  });

  it("não altera o estado anterior", () => {
    const base = withItinerary(["a", "b"]);
    unwrap(moveStop(base, "i1", 0, 1, T2));
    expect(base.itineraries[0].stops).toEqual(["a", "b"]);
  });
});

describe("errorMessage", () => {
  it("tem texto para todos os erros", () => {
    const all: PersonalError[] = ["name-empty", "name-too-long", "itineraries-limit", "favorites-limit", "not-found", "duplicate-stop", "stops-limit", "invalid-position"];
    for (const e of all) expect(errorMessage(e).length).toBeGreaterThan(5);
  });
});
