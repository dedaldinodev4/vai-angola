import { expect, test } from "@playwright/test";

test.describe("navegação", () => {
  test("a homepage carrega com as secções principais", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Descobre mais. Vive Angola." })).toBeVisible();
    for (const name of ["Lugares para começar", "Explorar por província", "Para fazer lá", "Na agenda", "Histórias"]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }
    await expect(page.getByText(/Evento fictício/).first()).toBeVisible(); // conteúdo de demonstração identificado
  });

  test("a navegação principal leva a cada secção", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Principal" });
    for (const [label, path, heading] of [
      ["Explorar", "/explore", "Explorar destinos"],
      ["Experiências", "/experiences", "Experiências"],
      ["Eventos", "/events", "Eventos"],
      ["Histórias", "/stories", "Histórias"],
      ["Favoritos", "/favorites", "Favoritos"],
      ["Roteiros", "/itineraries", "Roteiros"],
    ] as const) {
      await nav.getByRole("link", { name: label }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    }
  });

  test("rota inexistente mostra 404", async ({ page }) => {
    const response = await page.goto("/rota-inexistente");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Esta página não foi encontrada" })).toBeVisible();
  });

  test("destino inexistente mostra a página 'não encontrada'", async ({ page }) => {
    await page.goto("/destinations/nao-existe");
    await expect(page.getByRole("heading", { level: 1, name: "Esta página não foi encontrada" })).toBeVisible();
  });
});

test.describe("menu móvel", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("abre, navega e fecha; Escape fecha e devolve o foco", async ({ page }) => {
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Menu" });
    await expect(page.getByRole("navigation", { name: "Principal" })).toBeHidden(); // barra de desktop escondida
    await menu.click();
    const mobileNav = page.getByRole("navigation", { name: "Principal (móvel)" });
    await expect(mobileNav).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(mobileNav).toBeHidden();
    await expect(menu).toBeFocused();

    await menu.click();
    await mobileNav.getByRole("link", { name: "Eventos" }).click();
    await expect(page).toHaveURL(/\/events$/);
    await expect(mobileNav).toBeHidden();
  });
});
