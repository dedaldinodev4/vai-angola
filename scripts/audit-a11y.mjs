/**
 * Auditoria automática de acessibilidade sobre o HTML servido (axe-core + jsdom).
 * Uso: npm run build && npm start (noutro terminal) && npm run audit:a11y [URL_BASE]
 *
 * Limites: o jsdom não faz layout, por isso NÃO verifica contraste de cor nem tamanhos de alvo.
 * Corre os scripts inline (para resolver o streaming do Next) mas não carrega JavaScript externo,
 * logo não audita o estado depois da hidratação.
 */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { JSDOM, VirtualConsole } from "jsdom";

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const base = process.argv[2] ?? "http://localhost:3000";

const routes = [
  "/",
  "/explore",
  "/explore?provincia=luanda&categoria=praia",
  "/explore?provincia=huila&categoria=praia",
  "/destinations/ilha-do-mussulo",
  "/events",
  "/events?passados=1",
  "/events/festival-musica-da-costa",
  "/experiences",
  "/experiences?provincia=huila&categoria=praia",
  "/stories",
  "/stories/fim-de-semana-lento-no-mussulo",
  "/favorites",
  "/itineraries",
  "/rota-inexistente",
];

let total = 0;
for (const route of routes) {
  const res = await fetch(base + route);
  const html = await res.text();
  const dom = new JSDOM(html, {
    runScripts: "dangerously",
    pretendToBeVisual: true,
    url: base + route,
    virtualConsole: new VirtualConsole(), // sem saída: ignora avisos do jsdom
  });
  await new Promise((r) => setTimeout(r, 150)); // deixa os scripts inline do streaming correrem
  dom.window.eval(axeSource);
  const results = await dom.window.axe.run(dom.window.document, {
    rules: { "color-contrast": { enabled: false } },
  });
  const count = results.violations.reduce((n, v) => n + v.nodes.length, 0);
  total += count;
  console.log(`${res.status} ${route}: ${results.violations.length} regra(s), ${count} elemento(s), ${results.passes.length} regras ok`);
  for (const v of results.violations) {
    console.log(`   [${v.impact}] ${v.id}: ${v.help}`);
    for (const n of v.nodes.slice(0, 3)) console.log(`      ${n.target.join(" ")}  ${n.html.slice(0, 110).replace(/\s+/g, " ")}`);
  }
  dom.window.close();
}
console.log(`\nTotal: ${total} elemento(s) com violações em ${routes.length} páginas.`);
process.exitCode = total > 0 ? 1 : 0;
