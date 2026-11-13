import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isCategoryId } from "@/lib/constants/categories";
import { PROVINCES } from "@/lib/constants/provinces";
import { articles } from "./articles";
import { destinations } from "./destinations";
import { events } from "./events";
import { experiences } from "./experiences";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const unique = (values: string[]) => new Set(values).size === values.length;
const slugs = new Set(destinations.map((d) => d.slug));

describe("integridade do conteúdo (aplica-se também a conteúdo real que venhas a adicionar)", () => {
  it("destinos: ids e slugs únicos, slugs válidos para URL", () => {
    expect(unique(destinations.map((d) => d.id))).toBe(true);
    expect(unique(destinations.map((d) => d.slug))).toBe(true);
    for (const d of destinations) expect(d.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("destinos: província da lista oficial, categorias válidas, textos preenchidos", () => {
    const provinces = new Set(PROVINCES.map((p) => p.name as string));
    for (const d of destinations) {
      expect(provinces.has(d.province), `${d.slug}: província`).toBe(true);
      expect(d.categories.length, `${d.slug}: categorias`).toBeGreaterThan(0);
      expect(d.categories.every(isCategoryId), `${d.slug}: categoria válida`).toBe(true);
      expect(d.shortDescription.trim().length, `${d.slug}: descrição curta`).toBeGreaterThan(20);
      expect(d.description.trim().length, `${d.slug}: descrição`).toBeGreaterThan(60);
      expect(d.activities.length, `${d.slug}: atividades`).toBeGreaterThan(0);
      expect(d.isDemo).toBe(true);
    }
  });

  it("fotografias: ficheiro existe, alt descritivo, crédito e licença obrigatórios", () => {
    for (const d of destinations) {
      for (const photo of d.photos ?? []) {
        expect(photo.src, `${d.slug}: caminho`).toMatch(/^\/images\/destinations\/[a-z0-9-]+\/[A-Za-z0-9._-]+\.(jpe?g|png|webp|avif)$/);
        expect(existsSync(path.join(process.cwd(), "public", photo.src)), `${d.slug}: ficheiro ${photo.src}`).toBe(true);
        expect(photo.alt.trim().length, `${d.slug}: alt`).toBeGreaterThanOrEqual(10);
        expect(photo.credit.trim(), `${d.slug}: crédito`).not.toBe("");
        expect(photo.license.trim(), `${d.slug}: licença`).not.toBe("");
      }
    }
  });

  it("experiências, eventos e histórias: ids únicos e destinos existentes", () => {
    expect(unique(experiences.map((e) => e.id))).toBe(true);
    expect(unique(events.map((e) => e.id))).toBe(true);
    expect(unique(events.map((e) => e.slug))).toBe(true);
    expect(unique(articles.map((a) => a.id))).toBe(true);
    expect(unique(articles.map((a) => a.slug))).toBe(true);
    for (const e of experiences) expect(slugs.has(e.destinationSlug), `experiência ${e.id}`).toBe(true);
    for (const a of articles) expect(slugs.has(a.destinationSlug), `artigo ${a.slug}`).toBe(true);
    for (const e of events) if (e.destinationSlug) expect(slugs.has(e.destinationSlug), `evento ${e.slug}`).toBe(true);
  });

  it("datas em formato ISO e válidas", () => {
    for (const date of [...events.map((e) => e.date), ...articles.map((a) => a.publishedAt)]) {
      expect(date).toMatch(ISO);
      expect(Number.isNaN(Date.parse(`${date}T00:00:00Z`))).toBe(false);
    }
  });

  it("eventos: província da lista oficial", () => {
    const provinces = new Set(PROVINCES.map((p) => p.name as string));
    for (const e of events) expect(provinces.has(e.province), e.slug).toBe(true);
  });
});
