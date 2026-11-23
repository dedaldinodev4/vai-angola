import { expect, test, type Page } from "@playwright/test";

const ROUTES = [
  "/",
  "/explore",
  "/explore?provincia=luanda&categoria=praia",
  "/destinations/ilha-do-mussulo",
  "/events",
  "/events/festival-musica-da-costa",
  "/experiences",
  "/stories",
  "/stories/fim-de-semana-lento-no-mussulo",
  "/favorites",
  "/itineraries",
];

const AXE_PATH: string = require.resolve("axe-core/axe.min.js");

async function runAxe(page: Page) {
  await page.addScriptTag({ path: AXE_PATH });
  return page.evaluate(async () => {
    // @ts-expect-error axe é injetado na página
    const results = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] });
    return results.violations.map(
      (v: { id: string; help: string; nodes: { target: string[] }[] }) =>
        `${v.id}: ${v.help} -> ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
    );
  });
}

test.describe("acessibilidade no browser (axe, inclui contraste)", () => {
  for (const route of ROUTES) {
    test(`sem violações WCAG A/AA em ${route}`, async ({ page }) => {
      await page.goto(route);
      await expect(page.getByText(/^A carregar/)).toHaveCount(0); // espera por streaming e hidratação
      expect(await runAxe(page)).toEqual([]);
    });
  }

  test("menu móvel aberto sem violações", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    expect(await runAxe(page)).toEqual([]);
  });
});

test.describe("responsivo: sem scroll horizontal", () => {
  for (const width of [360, 390, 768, 1024, 1440]) {
    test(`largura ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ROUTES) {
        await page.goto(route);
        await expect(page.getByText(/^A carregar/)).toHaveCount(0);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${route} a ${width}px`).toBeLessThanOrEqual(0);
      }
    });
  }
});

test.describe("movimento reduzido", () => {
  test("as transições passam a instantâneas quando o utilizador pede menos movimento", async ({ page }) => {
    const transition = () =>
      page
        .getByRole("link", { name: "Explorar destinos" })
        .evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    expect(await transition()).toBeGreaterThan(0.1); // 150ms definidos nos tokens

    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await transition()).toBeLessThan(0.01);
  });
});

test.describe("indexação", () => {
  test("por defeito não é indexável (conteúdo de demonstração)", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /");
  });
});
