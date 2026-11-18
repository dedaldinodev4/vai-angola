import { describe, expect, it } from "vitest";
import { resolveSiteConfig } from "./site";

describe("resolveSiteConfig", () => {
  it("padrões seguros: localhost e sem indexação", () => {
    expect(resolveSiteConfig({})).toEqual({ url: "http://localhost:3000", allowIndexing: false });
  });

  it("aceita um URL público e remove barras finais", () => {
    expect(resolveSiteConfig({ SITE_URL: "https://vai-angola.example/" }).url).toBe("https://vai-angola.example");
    expect(resolveSiteConfig({ SITE_URL: "https://x.example/base//" }).url).toBe("https://x.example/base");
  });
 
  it("ignora URLs inválidos ou de outros protocolos", () => {
    for (const SITE_URL of ["isto não é url", "javascript:alert(1)", "ftp://x.example", "   "]) {
      expect(resolveSiteConfig({ SITE_URL }).url).toBe("http://localhost:3000");
    }
  });

  it("indexação só com ALLOW_INDEXING exatamente 'true'", () => {
    expect(resolveSiteConfig({ ALLOW_INDEXING: "true" }).allowIndexing).toBe(true);
    for (const v of ["TRUE", "1", "yes", "false", ""]) expect(resolveSiteConfig({ ALLOW_INDEXING: v }).allowIndexing).toBe(false);
  });
});
