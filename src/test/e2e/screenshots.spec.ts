import { test } from "@playwright/test";

/**
 * Gera capturas de ecrã reais em docs/screenshots. Só corre com `npm run screenshots`.
 * Estas imagens mostram o conteúdo de DEMONSTRAÇÃO (ilustrações e dados fictícios).
 */
const PAGES = [
  ["home", "/"],
  ["explore", "/explore"],
  ["destination", "/destinations/quedas-de-kalandula"],
  ["events", "/events"],
  ["story", "/stories/fim-de-semana-lento-no-mussulo"],
] as const;

const SIZES = [
  ["mobile", { width: 390, height: 844 }],
  ["desktop", { width: 1440, height: 900 }],
] as const;

for (const [device, viewport] of SIZES) {
  for (const [name, path] of PAGES) {
    test(`captura ${name} (${device})`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      await page.getByText(/^A carregar/).waitFor({ state: "detached" }).catch(() => {});
      await page.screenshot({ path: `docs/screenshots/${name}-${device}.png`, fullPage: true });
    });
  }
}
