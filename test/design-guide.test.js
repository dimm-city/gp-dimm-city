// design-guide.test.js — the design guide (design-guide/) is this package's
// fixture: it is the book that documents the package AND the markdown every
// test here renders through core's pipeline with the working-copy plugin.
//
//   - the manifest loads the package from this repository (`../`), never a
//     published pin — otherwise the guide would be testing npm, not the diff;
//   - every chapter renders without a layout warning or an unrendered marker;
//   - every chapter closes every element it opens;
//   - every macro and alert type the plugin handles is demonstrated somewhere
//     in the guide, so a new macro cannot ship undocumented.
// What each component writes is asserted in plugin.test.js.
import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { createMarkdownRenderer } from "gutterpress/render";

import plugin, { markers } from "../plugin.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const GUIDE = path.join(ROOT, "design-guide");
const read = (rel) => readFileSync(path.join(GUIDE, rel), "utf8");

/** The manifest with its comment lines dropped — a comment may quote a pin as an example. */
const manifest = read("manifest.yaml").replace(/^[ \t]*#.*\n/gm, "");
/** The chapters, in manifest order — the only `.md` entries in the manifest. */
const chapters = [...manifest.matchAll(/^\s*-\s*(\S+\.md)\s*$/gm)].map((m) => m[1]);

/** The finding codes the manifest's `checks:` turns off (raw_html: its specimen stages are HTML). */
const checksOff = new Set(
  [...(manifest.match(/^checks:\n((?:[ \t]+.*\n?)+)/m)?.[1] ?? "").matchAll(/^\s*([\w.-]+):\s*off\s*$/gm)].map((m) => m[1]),
);

/**
 * Render a chapter and keep the warnings Gutterpress would report for this
 * book: a finding whose code the manifest turns off is dropped, as the check
 * runner drops it, and an info note (`flush_art`) is not a warning.
 */
function render(rel) {
  const md = createMarkdownRenderer([{ name: "gp-dimm-city", plugin, options: {}, markers }]);
  const env = {};
  const html = md.render(read(rel), env);
  const warnings = (env.layoutWarnings ?? []).filter((w) => !checksOff.has(w.type) && (w.severity ?? "warning") !== "info");
  return { html, warnings };
}

const VOID = new Set(["area", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

/** The first element the HTML leaves unclosed or closes out of order, or null. */
function unbalanced(html) {
  const open = [];
  for (const [, close, name, selfClosing] of html.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g)) {
    const tag = name.toLowerCase();
    if (VOID.has(tag) || selfClosing) continue;
    if (!close) open.push(tag);
    else if (open.pop() !== tag) return `</${tag}> closes ${open.length ? "out of order" : "nothing"}`;
  }
  return open.length ? `<${open.at(-1)}> is never closed` : null;
}

describe("the manifest", () => {
  test("loads the package from this repository, not a published version", () => {
    const extensions = manifest.match(/^extensions:\n((?:[ \t]+.*\n)+)/m)?.[1] ?? "";
    expect(extensions.trim().split("\n")[0].trim()).toBe("- use: ../");
    expect(manifest).not.toMatch(/gp-dimm-city@/);
  });

  test("lists every chapter on disk, and every chapter it lists exists", () => {
    const onDisk = readdirSync(GUIDE).filter((f) => f.endsWith(".md")).sort();
    expect(chapters.length).toBeGreaterThan(0);
    expect([...chapters].sort()).toEqual(onDisk);
  });
});

describe("every chapter", () => {
  for (const rel of chapters) {
    test(`${rel} renders without layout warnings or unrendered markers`, () => {
      const { html, warnings } = render(rel);
      expect(warnings).toEqual([]);
      // A marker the plugin did not consume is left as a paragraph of text.
      expect(html.match(/<p[^>]*>@[a-z-]+/g) ?? []).toEqual([]);
    });

    test(`${rel} closes every element it opens`, () => {
      expect(unbalanced(render(rel).html)).toBeNull();
    });

    test(`${rel} references only local images that exist`, () => {
      const prose = read(rel).replace(/^```[\s\S]*?^```/gm, "").replace(/`[^`\n]*`/g, ""); // code may show an example path
      const refs = [...prose.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)].map((m) => m[1]).filter((r) => !/^https?:/.test(r));
      for (const ref of refs) expect(existsSync(path.join(GUIDE, ref)), `${rel} → ${ref}`).toBe(true);
    });
  }
});

describe("coverage", () => {
  const source = chapters.map(read).join("\n");
  const code = readFileSync(path.join(ROOT, "plugin.js"), "utf8");

  test("the guide demonstrates every macro the plugin handles", () => {
    // Every marker literal the plugin names (`'@continue'`), plus every marker it
    // declares in its `markers` table.
    const declared = Object.keys(markers).map((name) => `@${name}`);
    expect(declared.length).toBeGreaterThan(5);
    const macros = [...new Set([...[...code.matchAll(/'(@[a-z-]+)'/g)].map((m) => m[1]), ...declared])]
      .filter((m) => !m.startsWith("@end-"));
    expect(macros.length).toBeGreaterThan(20);
    const missing = macros.filter((m) => !new RegExp(`^${m}(\\s|$)`, "m").test(source));
    expect(missing).toEqual([]);
  });

  test("the guide demonstrates every alert type the plugin handles", () => {
    const table = code.match(/DC_ALERT_TYPES = \{([\s\S]*?)\n\};/)?.[1] ?? "";
    const shared = code.match(/ALERT_CALLOUTS = \[([^\]]*)\]/)?.[1] ?? "";
    const types = [
      ...[...shared.matchAll(/'([a-z]+)'/g)].map((m) => m[1].toUpperCase()),
      ...[...table.matchAll(/^\s*([A-Z_]+):/gm)].map((m) => m[1]),
    ];
    expect(types.length).toBeGreaterThan(5);
    const missing = types.filter((t) => !source.includes(`[!${t}]`));
    expect(missing).toEqual([]);
  });
});
