import { expect, test } from "@playwright/test";

const STORAGE_KEY = "vai-angola:personal";

test.describe("favoritos", () => {
  test("guardar, ver em /favorites e persistir depois de recarregar", async ({ page }) => {
    await page.goto("/destinations/ilha-do-mussulo");
    const save = page.getByRole("button", { name: "Guardar nos favoritos", exact: true });
    await expect(save).toBeEnabled(); // só fica ativo depois da hidratação
    await save.click();
    const saved = page.getByRole("button", { name: "Guardado nos favoritos", exact: true });
    await expect(saved).toHaveAttribute("aria-pressed", "true");

    await page.reload();
    await expect(page.getByRole("button", { name: "Guardado nos favoritos", exact: true })).toBeVisible();

    await page.goto("/favorites");
    await expect(page.locator('p[role="status"]', { hasText: "1 destino guardado." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Ilha do Mussulo" })).toBeVisible();

    // Remover pelo coração do cartão
    await page.getByRole("button", { name: "Guardar Ilha do Mussulo nos favoritos" }).click();
    await expect(page.getByRole("heading", { name: "Ainda não guardaste nenhum destino" })).toBeVisible();
  });

  test("funciona só com teclado", async ({ page }) => {
    await page.goto("/destinations/ilha-do-mussulo");
    const save = page.getByRole("button", { name: "Guardar nos favoritos", exact: true });
    await expect(save).toBeEnabled();
    await save.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Guardado nos favoritos", exact: true })).toBeFocused();
  });

  test("o coração num cartão da listagem não abre a ficha", async ({ page }) => {
    await page.goto("/explore");
    const heart = page.getByRole("button", { name: "Guardar Ilha do Mussulo nos favoritos" });
    await expect(heart).toBeEnabled();
    await heart.click();
    await expect(page).toHaveURL(/\/explore$/);
    await expect(heart).toHaveAttribute("aria-pressed", "true");
  });

  test("dados corrompidos no armazenamento não partem a página e avisam", async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, "{isto não é json"), STORAGE_KEY);
    await page.goto("/favorites");
    await expect(page.getByText(/estavam danificados/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Ainda não guardaste nenhum destino" })).toBeVisible();
  });
});

test.describe("roteiros", () => {
  test("criar na ficha, completar, reordenar, renomear, recarregar e apagar", async ({ page }) => {
    // Criar a partir da ficha de um destino
    await page.goto("/destinations/ilha-do-mussulo");
    await page.getByLabel("Cria o teu primeiro roteiro").fill("Dia de praia");
    await page.getByRole("button", { name: "Criar e adicionar" }).click();
    await expect(page.getByText("inclui este destino")).toBeVisible();

    // Abrir em /itineraries e adicionar outra paragem
    await page.goto("/itineraries");
    await expect(page.getByRole("heading", { name: "Dia de praia" })).toBeVisible();
    await page.getByLabel("Adicionar paragem").selectOption({ label: "Quedas de Kalandula (Malanje)" });
    await page.getByRole("button", { name: "Adicionar", exact: true }).click();

    const stops = page.locator("ol > li a[href^='/destinations/']");
    await expect(stops).toHaveText(["Ilha do Mussulo", "Quedas de Kalandula"]);

    // Reordenar
    await page.getByRole("button", { name: /^Subir Quedas de Kalandula/ }).click();
    await expect(stops).toHaveText(["Quedas de Kalandula", "Ilha do Mussulo"]);
    await expect(page.getByText(/Quedas de Kalandula movida para a posição 1 de 2/)).toBeVisible();

    // Persiste depois de recarregar
    await page.reload();
    await expect(page.getByRole("heading", { name: "Dia de praia" })).toBeVisible();
    await expect(stops).toHaveText(["Quedas de Kalandula", "Ilha do Mussulo"]);

    // Renomear (com validação)
    await page.getByRole("button", { name: "Renomear", exact: true }).click();
    const name = page.getByLabel("Nome do roteiro");
    await name.fill("");
    await page.getByRole("button", { name: "Guardar nome" }).click();
    await expect(page.getByRole("alert")).toHaveText("Escreve um nome para o roteiro.");
    await name.fill("Costa e quedas");
    await page.getByRole("button", { name: "Guardar nome" }).click();
    await expect(page.getByRole("heading", { name: "Costa e quedas" })).toBeVisible();

    // Remover uma paragem
    await page.getByRole("button", { name: /^Remover Ilha do Mussulo/ }).click();
    await expect(stops).toHaveText(["Quedas de Kalandula"]);

    // Apagar com confirmação
    await page.getByRole("button", { name: "Apagar roteiro", exact: true }).click();
    await page.getByRole("button", { name: "Cancelar" }).click();
    await expect(page.getByRole("heading", { name: "Costa e quedas" })).toBeVisible();
    await page.getByRole("button", { name: "Apagar roteiro", exact: true }).click();
    await page.getByRole("button", { name: "Sim, apagar" }).click();
    await expect(page.getByRole("heading", { name: "Ainda não tens roteiros" })).toBeVisible();
  });

  test("criar roteiro vazio mostra erro acessível", async ({ page }) => {
    await page.goto("/itineraries");
    await page.getByRole("button", { name: "Criar roteiro" }).click();
    await expect(page.getByRole("alert")).toHaveText("Escreve um nome para o roteiro.");
    await expect(page.getByLabel("Nome do novo roteiro")).toHaveAttribute("aria-invalid", "true");
  });
});
