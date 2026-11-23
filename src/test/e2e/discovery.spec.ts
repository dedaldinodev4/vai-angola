import { expect, test } from "@playwright/test";

const status = (page: import("@playwright/test").Page, text: string) =>
  page.locator('p[role="status"]', { hasText: text });

test.describe("descoberta de destinos", () => {
  test("filtros combinados, limpar e URL partilhável", async ({ page }) => {
    await page.goto("/explore");
    await expect(status(page, "8 destinos encontrados.")).toBeVisible();

    await page.getByLabel("Província").selectOption("luanda");
    await page.getByRole("button", { name: "Aplicar filtros" }).click();
    await expect(page).toHaveURL(/provincia=luanda/);
    await expect(status(page, "3 destinos encontrados.")).toBeVisible();

    await page.getByLabel("Praia").check();
    await page.getByRole("button", { name: "Aplicar filtros" }).click();
    await expect(page).toHaveURL(/categoria=praia/);
    await expect(status(page, "1 destino encontrado.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Ilha do Mussulo" })).toBeVisible();

    // Estado preservado no formulário depois de recarregar (vem do URL)
    await page.reload();
    await expect(page.getByLabel("Província")).toHaveValue("luanda");
    await expect(page.getByLabel("Praia")).toBeChecked();

    await page.getByRole("link", { name: "Limpar filtros" }).click();
    await expect(page).toHaveURL(/\/explore$/);
    await expect(status(page, "8 destinos encontrados.")).toBeVisible();
  });

  test("pesquisa por texto, sem acentos nem maiúsculas", async ({ page }) => {
    await page.goto("/explore");
    await page.getByLabel("Pesquisar").fill("HUILA");
    await page.getByLabel("Pesquisar").press("Enter");
    await expect(status(page, "2 destinos encontrados.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Fenda da Tundavala" })).toBeVisible();
  });

  test("combinação sem resultados mostra o estado vazio com saída", async ({ page }) => {
    await page.goto("/explore?provincia=huila&categoria=praia");
    await expect(page.getByRole("heading", { name: "Nada com estes filtros" })).toBeVisible();
    await page.getByRole("link", { name: "Limpar filtros" }).last().click();
    await expect(status(page, "8 destinos encontrados.")).toBeVisible();
  });

  test("paginação", async ({ page }) => {
    await page.goto("/explore");
    const pagination = page.getByRole("navigation", { name: "Paginação" });
    await expect(pagination.getByRole("link", { name: "Página 1" })).toHaveAttribute("aria-current", "page");
    await pagination.getByRole("link", { name: "Seguinte" }).click();
    await expect(page).toHaveURL(/pagina=2/);
    await expect(pagination.getByRole("link", { name: "Página 2" })).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(2);
  });

  test("do cartão à ficha do destino e ao conteúdo relacionado", async ({ page }) => {
    await page.goto("/explore?q=kalandula");
    await page.getByRole("link", { name: "Quedas de Kalandula" }).click();
    await expect(page).toHaveURL(/\/destinations\/quedas-de-kalandula$/);
    await expect(page.getByRole("heading", { level: 1, name: "Quedas de Kalandula" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Neste destino" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Para continuar" })).toBeVisible();
  });
});

test.describe("galeria do destino", () => {
  test("troca de imagem por miniatura e por Seguinte/Anterior", async ({ page }) => {
    await page.goto("/destinations/ilha-do-mussulo");
    const counter = page.locator('p[role="status"].sr-only');
    await expect(page.getByRole("button", { name: "Ver imagem 1 de 3" })).toHaveAttribute("aria-current", "true");
    await page.getByRole("button", { name: "Ver imagem 3 de 3" }).click();
    await expect(counter).toHaveText("Imagem 3 de 3");
    await page.getByRole("button", { name: "Seguinte" }).click();
    await expect(counter).toHaveText("Imagem 1 de 3");
    await page.getByRole("button", { name: "Anterior" }).click();
    await expect(counter).toHaveText("Imagem 3 de 3");
  });
});

test.describe("eventos e histórias", () => {
  test("eventos terminados ficam escondidos até serem pedidos", async ({ page }) => {
    await page.goto("/events");
    await expect(page.getByRole("heading", { name: "Festival de Música da Costa" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Mostra de Artesanato da Baía" })).toHaveCount(0);

    await page.getByRole("link", { name: "Mostrar" }).click();
    await expect(page).toHaveURL(/passados=1/);
    await expect(page.getByRole("heading", { name: "Já aconteceram" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Mostra de Artesanato da Baía" })).toBeVisible();
  });

  test("detalhe de evento mostra o estado face a hoje", async ({ page }) => {
    await page.goto("/events/mostra-de-artesanato-da-baia");
    await expect(page.getByText("Este evento já terminou.")).toBeVisible();
    await page.goto("/events/festival-musica-da-costa");
    await expect(page.getByText(/Faltam \d+ dias\.|Acontece (hoje|amanhã)\./)).toBeVisible();
  });

  test("leitura de uma história", async ({ page }) => {
    await page.goto("/stories");
    await page.getByRole("link", { name: "Um fim de semana lento no Mussulo" }).click();
    await expect(page).toHaveURL(/\/stories\/fim-de-semana-lento-no-mussulo$/);
    await expect(page.getByText(/min de leitura/)).toBeVisible();
    await expect(page.getByText(/Texto de demonstração/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Ilha do Mussulo/ })).toBeVisible();
  });

  test("experiências filtram por província e categoria", async ({ page }) => {
    await page.goto("/experiences");
    await page.getByLabel("Província").selectOption("luanda");
    await page.getByLabel("Praia").check();
    await page.getByRole("button", { name: "Aplicar filtros" }).click();
    await expect(page.locator('p[role="status"]', { hasText: "1 experiência encontrada." })).toBeVisible();
  });
});
