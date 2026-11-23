/**
 * Contraste WCAG 2.x das combinações de cor usadas na interface (com transparências compostas).
 * Lê as cores de src/app/globals.css (fonte única de verdade).
 * Uso: npm run audit:contrast   (sai com erro se alguma combinação EM USO ficar abaixo do mínimo)
 * Linhas "referência" mostram alternativas descartadas e não contam como falha.
 */
import { readFileSync } from "node:fs";

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
const T = Object.fromEntries([...css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6});/gi)].map(([, n, h]) => [n, hex(h)]));

const over = (fg, alpha, bg) => fg.map((c, i) => c * alpha + bg[i] * (1 - alpha));
const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Fundos usados (compostos sobre "paper", a cor da página).
const BG = {
  paper: T.paper,
  white: T.white,
  "sand/45": over(T.sand, 0.45, T.paper),
  "sand/60": over(T.sand, 0.6, T.paper),
  ink: T.ink,
  "terracotta-deep": T["terracotta-deep"],
};

const rows = []; // { label, fg, bg, min, on, ref }
const add = (label, name, alpha, on, min, ref = false) =>
  rows.push({ label, fg: over(T[name], alpha, BG[on]), bg: BG[on], min, on, ref });

// Texto (mínimo 4.5:1).
for (const on of ["paper", "white", "sand/45", "sand/60"]) {
  for (const a of [1, 0.9, 0.85, 0.8, 0.75, 0.7]) add(`texto ink/${Math.round(a * 100)}`, "ink", a, on, 4.5);
  add("texto olive-deep", "olive-deep", 1, on, 4.5);
  if (on !== "sand/60") add("texto terracotta-deep", "terracotta-deep", 1, on, 4.5); // sand/60 só tem texto escuro
}
for (const a of [1, 0.8, 0.75]) add(`texto paper/${Math.round(a * 100)} (rodapé)`, "paper", a, "ink", 4.5);
add("texto white (botão)", "white", 1, "terracotta-deep", 4.5);
add("texto white (hover do botão)", "white", 1, "ink", 4.5);
add("texto ink/70 (paginação desativada)", "ink", 0.7, "paper", 4.5);

// Componentes de interface (mínimo 3:1, WCAG 1.4.11).
for (const on of ["paper", "white"]) {
  add("borda de campo ink/60 (em uso)", "ink", 0.6, on, 3);
  add("borda de campo ink/50 (referência)", "ink", 0.5, on, 3, true);
  add("borda de campo ink/40 (referência)", "ink", 0.4, on, 3, true);
}
for (const on of ["paper", "white", "sand/45"]) add("anel de foco terracotta-deep", "terracotta-deep", 1, on, 3);
add("coração terracotta-deep", "terracotta-deep", 1, "white", 3);

let failures = 0;
console.log("ratio  mín  resultado  combinação");
for (const r of rows) {
  const value = ratio(r.fg, r.bg);
  const ok = value >= r.min;
  if (!ok && !r.ref) failures++;
  const status = ok ? "ok" : r.ref ? "abaixo" : "FALHA";
  console.log(`${value.toFixed(2).padStart(5)}  ${r.min.toFixed(1)}  ${status.padEnd(9)}  ${r.label} sobre ${r.on}`);
}
console.log(`\n${failures} combinação(ões) em uso abaixo do mínimo.`);
process.exitCode = failures ? 1 : 0;
