import axe from "axe-core";

/** Corre o axe-core sobre um elemento do jsdom e devolve um resumo legível das violações. */
export async function axeViolations(container: Element): Promise<string[]> {
  const results = await axe.run(container, {
    // Fragmentos de componente: as regras de página inteira não se aplicam.
    rules: { region: { enabled: false }, "page-has-heading-one": { enabled: false }, "color-contrast": { enabled: false } },
  });
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(" | ")})`);
}
