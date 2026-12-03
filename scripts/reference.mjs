// Writes design-guide/10-reference.md from components.yaml, the one inventory.
// Run after changing components.yaml: `bun run reference`. The catalog test
// fails while the chapter is out of date.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "..");
export const OUT = path.join(ROOT, "design-guide/10-reference.md");

const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const code = (s) => {
  const t = String(s).replace(/\|/g, "\\|");
  return t.includes("`") ? "`` " + t + " ``" : "`" + t + "`";
};
const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");
const table = (head, rows) =>
  [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");

export function reference() {
  const live = Bun.YAML.parse(readFileSync(path.join(ROOT, "components.yaml"), "utf8")).components.filter((e) => e.status === "live");
  const markers = live.filter((e) => list(e.markers).length);
  const modifiers = live.filter((e) => list(e.modifier).length);
  const authored = live.filter((e) => e.origin === "author" && !list(e.markers).length && !list(e.modifier).length);
  const tokens = live.filter((e) => list(e.tokens).length);
  return `<!-- Written by scripts/reference.mjs from components.yaml. Edit the catalog, then run \`bun run reference\`. -->

@chapter #ch-reference .reference .dg-guide ch="10"

@page .dg-doc

Chapter 10 {.dg-kicker}

# Reference

Every live entry in the package's \`components.yaml\`: the markers, the classes you can add, and the tokens each component exposes. The chapters before this one show each in use. {.dg-lede}

## Markers

${table(["Marker", "You write"], markers.map((e) => [list(e.markers).map(code).join(" "), code(e.recipe)]))}

## Classes you can add

${table(["Class", "Effect"], modifiers.map((e) => [list(e.modifier).map((c) => code("." + c)).join(" "), cell(e.description)]))}

## Classes and HTML you write

${table(["Component", "You write"], authored.map((e) => [e.name, code(e.recipe)]))}

## Tokens by component

Reset any of these in a book's own sheet, at \`:root\` or at a chapter id. Defaults live in the package's \`styles/dc-component-defaults.css\`.

${table(["Component", "Tokens"], tokens.map((e) => [e.name, list(e.tokens).map(code).join(" ")]))}
`;
}

if (import.meta.main) writeFileSync(OUT, reference());
