import { describe, expect, it } from "vitest";

import { parsePersisted, serializeState } from "./schema";
import { EMPTY_STATE, type PersonalState } from "../types";
import { LIMITS } from "../constants";

const valid: PersonalState = {
  version: 1,
  favorites: ["dst-001", "dst-004"],
  itineraries: [
    { id: "i1", name: "Fim de semana", stops: ["dst-004", "dst-001"], createdAt: "2026-11-12T10:00:00.000Z", updatedAt: "2026-11-12T10:05:00.000Z" },
  ],
};

describe("parsePersisted", () => {
  it("aceita o que serializeState produz (ida e volta)", () => {
    expect(parsePersisted(serializeState(valid))).toEqual({ kind: "ok", state: valid });
    expect(parsePersisted(serializeState(EMPTY_STATE))).toEqual({ kind: "ok", state: EMPTY_STATE });
  });

  it.each(["", "{", "not json", "null", "42", '"texto"', "[]"])("trata %j como corrupto", (raw) => {
    expect(parsePersisted(raw)).toEqual({ kind: "corrupt" });
  });

  it("objeto sem versão ou com versão inválida é corrupto", () => {
    expect(parsePersisted('{"favorites":[]}')).toEqual({ kind: "corrupt" });
    expect(parsePersisted('{"version":"1","favorites":[],"itineraries":[]}')).toEqual({ kind: "corrupt" });
    expect(parsePersisted('{"version":0,"favorites":[],"itineraries":[]}')).toEqual({ kind: "corrupt" });
  });

  it("versão futura é reconhecida como não suportada", () => {
    expect(parsePersisted('{"version":2,"favorites":[],"itineraries":[]}')).toEqual({ kind: "unsupported-version" });
  });

  it("recupera o que é válido e sinaliza o resto (partial)", () => {
    const raw = JSON.stringify({
      version: 1,
      favorites: ["dst-001", 7, "", null, "dst-001", "dst-002"],
      itineraries: [
        valid.itineraries[0],
        { id: "x", name: "   ", stops: [], createdAt: "a", updatedAt: "b" },
        { id: "y", name: "Sem paragens válidas", stops: "nope", createdAt: "a", updatedAt: "b" },
        "lixo",
      ],
    });
    const outcome = parsePersisted(raw);
    expect(outcome.kind).toBe("partial");
    if (outcome.kind !== "partial") return;
    expect(outcome.state.favorites).toEqual(["dst-001", "dst-002"]);
    expect(outcome.state.itineraries).toEqual([valid.itineraries[0]]);
  });

  it("remove paragens repetidas e respeita os limites", () => {
    const stops = Array.from({ length: LIMITS.stops + 5 }, (_, i) => `d${i}`);
    const raw = JSON.stringify({
      version: 1,
      favorites: [],
      itineraries: [{ id: "i", name: "Longo", stops: ["a", "a", ...stops], createdAt: "a", updatedAt: "b" }],
    });
    const outcome = parsePersisted(raw);
    expect(outcome.kind).toBe("partial");
    if (outcome.kind !== "partial") return;
    expect(outcome.state.itineraries[0].stops).toHaveLength(LIMITS.stops);
    expect(new Set(outcome.state.itineraries[0].stops).size).toBe(LIMITS.stops);
  });

  it("ignora IDs de roteiro repetidos", () => {
    const raw = JSON.stringify({ version: 1, favorites: [], itineraries: [valid.itineraries[0], valid.itineraries[0]] });
    const outcome = parsePersisted(raw);
    expect(outcome.kind).toBe("partial");
    if (outcome.kind === "partial") expect(outcome.state.itineraries).toHaveLength(1);
  });

  it("campos em falta contam como dados danificados", () => {
    const outcome = parsePersisted('{"version":1}');
    expect(outcome).toEqual({ kind: "partial", state: EMPTY_STATE });
  });

  it("não executa nem confia em conteúdo estranho (prototype pollution)", () => {
    const outcome = parsePersisted('{"version":1,"favorites":[],"itineraries":[],"__proto__":{"admin":true}}');
    expect(outcome.kind).toBe("ok");
    expect(({} as Record<string, unknown>).admin).toBeUndefined();
  });
});
