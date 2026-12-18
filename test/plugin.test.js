// plugin.test.js — what the plugin emits: the loader contract and the
// behavioural edge cases that earned a regression test (table pass-through,
// ROLL THE DIE! boundaries, alert ordering, inline formatting,
// outcome tables, @continue before core's layout transform, @card
// footers). The whole-document check is design-guide.test.js, which renders
// every chapter of the design guide.
//
// `gutterpress/render` is a devDependency used here to run the plugin inside
// core's own markdown pipeline (core markers such as @section/@page/@chapter
// are not this plugin's to render). It is never imported at runtime — see
// conventions.test.js.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import MarkdownIt from "markdown-it";
import { createMarkdownRenderer } from "gutterpress/render";

import dimmCityPlugin, { markers, metadata } from "../plugin.js";

const ROLL_HTML = '<span class="dc-roll-the-die">ROLL THE DIE!</span>';

function createMarkdown(options = {}) {
  return new MarkdownIt({ html: true, ...options }).use(dimmCityPlugin);
}

function createGutterpressMarkdown() {
  return createMarkdownRenderer([{ name: "gp-dimm-city", plugin: dimmCityPlugin, options: {}, markers }]);
}

/** Core stamps source ranges, link tokens and block names (`data-name`) on blocks; they say nothing about the structure under test. */
const stripSource = (html) => html.replace(/ data-(source-range|source-line|gp-source-token|gp-source-occurrence|name)="[^"]*"/g, "");

/** Render through Gutterpress (declared markers need it), with source stamps removed. */
function renderGp(src) {
  const env = {};
  const html = stripSource(createGutterpressMarkdown().render(src, env));
  return { html, warnings: env.layoutWarnings ?? [] };
}

/** A two-column pipe table of the five standard bands, with the given header and result texts. */
const bandTable = (head = ["Roll", "Outcome"], bands = ["20", "11-19", "6-10", "2-5", "1"], texts = ["A", "B", "C", "D", "E"]) => [
  `| ${head[0]} | ${head[1]} |`,
  "| --- | --- |",
  ...bands.map((b, i) => `| ${b} | ${texts[i] ?? "text"} |`),
];

// The two zero-height seam markers every card closes with (cards.css, "The seam"): tests that match the card's trailing divs look past them.
const SEAM_MARKERS = /<span class="dc-card-(?:start|end)"><\/span>/g;

function countRolls(html) {
  return html.split('class="dc-roll-the-die"').length - 1;
}

describe("loader contract", () => {
  test("the default export is a plain (md, options) function", () => {
    expect(typeof dimmCityPlugin).toBe("function");
    expect(dimmCityPlugin.length).toBeLessThanOrEqual(2);
  });

  test("metadata names the package and carries no private version", () => {
    expect(typeof metadata.name).toBe("string");
    expect(metadata.name.length).toBeGreaterThan(0);
    expect("version" in metadata).toBe(false);
  });
});

describe("behaviour carried from the book repo", () => {
  test("preserves unclassified skill tables as native markdown-it tables", () => {
    const table = ["| Name | Detail |", "| :--- | ---: |", "| **Alpha** | [Linked](https://example.test) |"].join("\n");
    const source = ["@skill", "", "#### Test Skill | T0", "", table, "", "@end-skill"].join("\n");
    // Gutterpress writes a column's alignment as `data-align` (its own CSS sets text-align from it), not markdown-it's inline style.
    const expectedTable = new MarkdownIt({ html: true }).render(table).replace(/ style="text-align:(\w+)"/g, ' data-align="$1"');
    const { html } = renderGp(source);

    expect(html).toContain(expectedTable);
    expect(html).toMatch(/<thead>[\s\S]*<th data-align="left">Name<\/th>/);
    expect(html).toMatch(/<tbody>[\s\S]*<strong>Alpha<\/strong>/);
    expect(html).not.toMatch(/dc-outcomes/);
  });

  test("renders a Distance table inside a skill as a plain table", () => {
    const source = ["@skill", "", "#### Close In", "", "| Distance | AP |", "| --- | --- |", "| **Near** | *1 AP* |", "", "@end-skill"].join("\n");
    const { html } = renderGp(source);

    expect(html).toMatch(/<table>[\s\S]*<strong>Near<\/strong>/);
    expect(html).not.toMatch(/dc-distance-tags|dc-dist-/);
  });

  test("transforms only complete roll instructions in markdown text tokens", () => {
    const source = [
      "ROLL THE DIE! and **ROLL THE DIE!** and *ROLL THE DIE!* and [ROLL THE DIE!](#roll).",
      "",
      "REROLL THE DIE! ROLL THE DIE!S PREROLL THE DIE!",
      "",
      "`ROLL THE DIE!` and <code>ROLL THE DIE!</code>.",
      "",
      '<span data-copy="ROLL THE DIE!">ROLL THE DIE!</span> then ROLL THE DIE!',
      "",
      "<br> ROLL THE DIE!",
      "",
      '<span class="dc-roll-the-die">ROLL THE DIE!</span>',
      "",
      "<div>",
      "ROLL THE DIE!",
      "</div>",
      "",
      "```text",
      "ROLL THE DIE!",
      "```",
    ].join("\n");
    const md = createMarkdown();
    const html = md.render(source);

    expect(countRolls(html)).toBe(7);
    expect(html).toContain(`<strong>${ROLL_HTML}</strong>`);
    expect(html).toContain(`<em>${ROLL_HTML}</em>`);
    expect(html).toContain(`<a href="#roll">${ROLL_HTML}</a>`);
    expect(html).toContain("REROLL THE DIE! ROLL THE DIE!S PREROLL THE DIE!");
    expect(html).toContain("<code>ROLL THE DIE!</code>");
    expect(html).toContain('<span data-copy="ROLL THE DIE!">ROLL THE DIE!</span>');
    expect(html).toContain('<pre><code class="language-text">ROLL THE DIE!\n</code></pre>');

    const renderedOnce = md.renderInline("ROLL THE DIE!");
    expect(md.renderInline(renderedOnce)).toBe(renderedOnce);
  });

  test.each(["ROLL THE DIE!", "ROLL A DIE!", "ROLLS A DIE!", "ROLLING THE DIE!"])("wraps the wording %s exactly as written", (wording) => {
    const html = createMarkdown().render(`When it says ${wording} read the ladder.`);

    expect(html).toContain(`<span class="dc-roll-the-die">${wording}</span> read the ladder.`);
    expect(countRolls(html)).toBe(1);
  });

  test("leaves lowercase, other tenses and mid-word wordings alone", () => {
    const source = [
      "roll the die! Roll A Die! roll a die!",
      "",
      "ROLLED THE DIE! ROLLED A DIE! ROLLINGS A DIE! ROLL AN DIE! ROLL THE DICE! ROLL A DIE",
      "",
      "REROLL A DIE! ROLL A DIE!S PREROLLS A DIE! ROLLING THE DIE!X _ROLL A DIE!",
    ].join("\n");
    const html = createMarkdown().render(source);

    expect(countRolls(html)).toBe(0);
    expect(html).toContain("roll the die! Roll A Die! roll a die!");
    expect(html).toContain("ROLLED THE DIE! ROLLED A DIE!");
  });

  test("wraps each wording inside bold and several in one paragraph", () => {
    const source = "**ROLL A DIE!** to hit, ROLLS A DIE! for damage, ROLLING THE DIE! twice, then ROLL THE DIE! and `ROLL A DIE!` stays code.";
    const html = createMarkdown().render(source);
    const span = (text) => `<span class="dc-roll-the-die">${text}</span>`;

    expect(countRolls(html)).toBe(4);
    expect(html).toContain(`<strong>${span("ROLL A DIE!")}</strong> to hit, ${span("ROLLS A DIE!")} for damage, ${span("ROLLING THE DIE!")} twice, then ${span("ROLL THE DIE!")} and`);
    expect(html).toContain("<code>ROLL A DIE!</code>");
  });

  test("leaves headings as plain text", () => {
    const html = createMarkdown().render(["## ROLLING THE DIE!", "", "Setext ROLL A DIE!", "---", "", "### Before ROLL A DIE! after", "", "Body ROLL A DIE! text."].join("\n"));

    expect(countRolls(html)).toBe(1);
    // a heading standing on the page carries its fit span (dcHeadingFit), never a die span
    const text = html.replace(/<span class="dc-fit"[^>]*>(.*?)<\/span>/g, "$1");
    expect(text).toMatch(/<h2>ROLLING THE DIE!<\/h2>/);
    expect(text).toMatch(/<h3>Before ROLL A DIE! after<\/h3>/);
    expect(html).toContain(`Body ${ROLL_HTML.replace("ROLL THE DIE!", "ROLL A DIE!")} text.`);
  });

  test("runs after alert parsing and handles ordinary blockquotes", () => {
    const source = ["> [!NOTE]", "> **ROLL THE DIE!** and `ROLL THE DIE!`.", "", "> *Ordinary* ROLL THE DIE!"].join("\n");
    const html = createMarkdown().render(source);

    expect(countRolls(html)).toBe(2);
    expect(html).toMatch(
      /<div class="dc-alert dc-note">\n<span class="dc-alert-label">Note<\/span>[\s\S]*<strong><span class="dc-roll-the-die">ROLL THE DIE!<\/span><\/strong> and <code>ROLL THE DIE!<\/code>/,
    );
    expect(html).toMatch(/<blockquote>[\s\S]*<em>Ordinary<\/em> <span class="dc-roll-the-die">ROLL THE DIE!<\/span>[\s\S]*<\/blockquote>/);
  });

  test("preserves inline formatting in transformed learning-path and skill content", () => {
    const learningPath = ["@learning-path", "", "### Ghost Route", "", "> *Formatted route* says ROLL THE DIE!", "", "@end-learning-path"].join("\n");
    const skill = [
      "@skill",
      "",
      "#### Signal Cut | T1",
      "",
      "> **Formatted flavor** says ROLL THE DIE!",
      "",
      "1. **0 AP** *Move:* Keep *ability formatting* and ROLL THE DIE!",
      "",
      "@end-skill",
    ].join("\n");

    const learningPathHtml = renderGp(learningPath).html;
    const skillHtml = renderGp(skill).html;

    expect(learningPathHtml).toContain(`<div class="dc-intro"><em>Formatted route</em> says ${ROLL_HTML}</div>`);
    expect(skillHtml).toContain(`<p class="dc-flavor"><strong>Formatted flavor</strong> says ${ROLL_HTML}</p>`);
    expect(skillHtml).toContain(`<p class="dc-ability-text"><em>Move:</em> Keep <em>ability formatting</em> and ${ROLL_HTML}</p>`);
  });

  test("retains custom outcome rendering with safe inline rolls", () => {
    const outcomeTable = [
      "@skill",
      "",
      "#### Risk It",
      "",
      ...bandTable(["Roll", "Outcome"], undefined, ["**ROLL THE DIE!** but not `ROLL THE DIE!`"]),
      "",
      "@end-skill",
    ].join("\n");
    const outcomeMacro = ["@outcome", "20 | Triumph | **ROLL THE DIE!** but not `ROLL THE DIE!`.", "@end-outcome"].join("\n");

    const outcomeHtml = renderGp(outcomeTable).html;
    const macroHtml = renderGp(outcomeMacro).html;

    expect(outcomeHtml).toMatch(/<div role="table" aria-label="Outcomes" class="dc-outcomes">/);
    expect(outcomeHtml).toContain(`<strong>${ROLL_HTML}</strong> but not <code>ROLL THE DIE!</code>`);
    expect(outcomeHtml).not.toMatch(/<table>/);
    expect(countRolls(macroHtml)).toBe(1);
    expect(macroHtml).toContain(`<strong>${ROLL_HTML}</strong> but not <code>ROLL THE DIE!</code>`);
  });

  test("claims skill continuations before the Gutterpress layout transform", () => {
    const skill = [
      "@skill",
      "",
      "#### Long Skill | T2",
      "",
      "1. **0 AP** *First:* Opening text.",
      "",
      "@continue",
      "",
      "2. **1 AP** *Second:* Continued text.",
      "",
      "@end-skill",
    ].join("\n");
    const section = ["@section .panel", "", "First section fragment.", "", "@continue", "", "Second section fragment.", "", "@end-section"].join("\n");
    const md = createGutterpressMarkdown();
    const skillEnv = {};
    const sectionEnv = {};
    const skillHtml = md.render(skill, skillEnv);
    const sectionHtml = md.render(section, sectionEnv);

    expect((skillHtml.match(/class="dc-skill-card/g) ?? []).length).toBe(2);
    expect(skillHtml).toMatch(/class="dc-skill-card dc-skill-card-cont"/);
    expect(skillHtml).toMatch(/<span class="dc-tab-title">Long Skill <svg class="dc-tab-cont-mark"[^>]*><path [^>]*\/><\/svg><\/span>/);
    expect(JSON.stringify(skillEnv.layoutWarnings ?? [])).not.toMatch(/continue_without_section/);

    expect(sectionHtml).toMatch(/class="section panel gp-continued"/);
    expect(JSON.stringify(sectionEnv.layoutWarnings ?? [])).not.toMatch(/continue_without_section/);
  });

  test("tags only the last @card body blockquote as dc-card-footer (dc#44)", () => {
    const singleFooter = ["@card .dc-flaws", "", "#### Title", "", "> Pull quote", "", "Body paragraph.", "", "> Footer blockquote", "", "@end-card"].join("\n");
    const twoBodyBlockquotes = ["@card", "", "#### Title", "", "> Pull quote", "", "> Not the footer", "", "> The real footer", "", "@end-card"].join("\n");

    const singleHtml = renderGp(singleFooter).html;
    const twoHtml = renderGp(twoBodyBlockquotes).html;

    // The pull quote (first blockquote, before the body opens) renders as a
    // plain .dc-card-pull div, so it is never a footer candidate.
    expect(singleHtml).toMatch(/<div class="dc-card-pull">Pull quote<\/div>/);
    expect((singleHtml.match(/dc-card-footer/g) ?? []).length).toBe(1);
    expect(singleHtml).toMatch(/<blockquote class="dc-card-footer">\s*<p>Footer blockquote<\/p>/);

    // Of the two body blockquotes only the last carries the tag.
    expect(twoHtml).toMatch(/<blockquote>\s*<p>Not the footer<\/p>\s*<\/blockquote>/);
    expect(twoHtml).toMatch(/<blockquote class="dc-card-footer">\s*<p>The real footer<\/p>/);
    expect((twoHtml.match(/dc-card-footer/g) ?? []).length).toBe(1);
  });
});

describe("titled alerts", () => {
  const md = () => createGutterpressMarkdown();
  const render = (src) => stripSource(md().render(src, {}));

  test("text after the marker, with a body under it, is the label", () => {
    expect(render("> [!NOTE] Escaping A Grapple\n> If you want to.")).toBe(
      '<div class="dc-alert dc-note">\n<span class="dc-alert-label">Escaping A Grapple</span>\n<p>If you want to.</p>\n</div>\n');
    expect(render("> [!VIBE] Neon *rain*\n> Wet streets.")).toBe(
      '<div class="dc-alert dc-vibe-callout">\n<span class="dc-alert-label">Neon <em>rain</em></span>\n<p>Wet streets.</p>\n</div>\n');
  });

  test("a one-line first paragraph is body text whatever follows it", () => {
    const html = render("> [!WARNING] Never split the party, it always ends badly.\n>\n> - one\n> - two");
    expect(html).toContain('<span class="dc-alert-label">Warning</span>');
    expect(html).toContain("<p>Never split the party, it always ends badly.</p>");
    expect(render("> [!NOTE] Title\n>\n> Body.")).toContain('<span class="dc-alert-label">Note</span>\n<p>Title</p>');
  });

  test("a bold title over a body is the label, as plain text", () => {
    const html = render("> [!NOTE] **Escaping A Grapple**\n> Body.");
    expect(html).toContain('<span class="dc-alert-label">Escaping A Grapple</span>\n<p>Body.</p>');
    expect(html).not.toContain("<strong>");
  });

  test("an untitled alert keeps the default label, and a lone line stays body text", () => {
    expect(render("> [!NOTE]\n> Body.")).toContain('<span class="dc-alert-label">Note</span>\n<p>Body.</p>');
    expect(render("> [!WARNING]\n> Body.")).toContain('<span class="dc-alert-label">Warning</span>');
    expect(render("> [!NOTE] Just one line")).toContain('<span class="dc-alert-label">Note</span>\n<p>Just one line</p>');
  });
});


// The `[!TYPE]` marker comes off the text the core rules already typeset, so
// the first paragraph of an alert reads like any other paragraph.
describe("alert bodies keep the typographer", () => {
  const md = createMarkdown({ typographer: true });
  const alert = (classes, label, body) => `<div class="${classes}">\n<span class="dc-alert-label">${label}</span>\n${body}</div>\n`;
  const NOTE = ["dc-alert dc-note", "Note"];

  test("the first paragraph gets dashes, an ellipsis, curly quotes and entities", () => {
    const html = md.render(["> [!VIBE]", '> Rain --- it "stops" -- 11 ... &mdash; done.'].join("\n"));
    expect(html).toBe(alert("dc-alert dc-vibe-callout", "Vibe", "<p>Rain \u2014 it \u201Cstops\u201D \u2013 11 \u2026 \u2014 done.</p>\n"));
    expect(html).not.toContain("<>");
  });

  test("a marker on the same line as the text works too", () => {
    expect(md.render("> [!NOTE] Title --- here")).toBe(alert(...NOTE, "<p>Title \u2014 here</p>\n"));
  });

  test("later paragraphs and inline markup after the marker are untouched", () => {
    const html = md.render(["> [!NOTE]**Bold** --- first.", ">", '> Second --- "ok" &mdash; done.'].join("\n"));
    expect(html).toBe(alert(...NOTE, "<p><strong>Bold</strong> \u2014 first.</p>\n<p>Second \u2014 \u201Cok\u201D \u2014 done.</p>\n"));
  });

  test("a marker alone on its line leaves no empty paragraph and no leading break", () => {
    for (const marker of ["[!NOTE]", "[!NOTE]  ", "[!NOTE]\\"]) {
      const html = md.render([`> ${marker}`, "> Body --- next."].join("\n"));
      expect(html, JSON.stringify(marker)).toBe(alert(...NOTE, "<p>Body \u2014 next.</p>\n"));
    }
  });

  test("a paragraph that is only the marker renders no paragraph", () => {
    expect(md.render("> [!NOTE]")).toBe(alert(...NOTE, ""));
    expect(md.render(["> [!NOTE]", ">", "> Next --- one."].join("\n"))).toBe(alert(...NOTE, "<p>Next \u2014 one.</p>\n"));
  });

  test("a marker that parses as a link is an ordinary blockquote", () => {
    expect(md.render("> [!NOTE](https://example.com) Link --- text")).toBe(
      '<blockquote>\n<p><a href="https://example.com">!NOTE</a> Link \u2014 text</p>\n</blockquote>\n',
    );
  });
});

// Declared wrappers are a Gutterpress core feature: core reads the plugin's
// `markers` table, so a bare markdown-it instance never sees them.
describe("declared wrapper markers", () => {
  const render = (src) => {
    const env = {};
    const html = createGutterpressMarkdown().render(src, env);
    return { html: stripSource(html), warnings: env.layoutWarnings ?? [] };
  };
  const wrap = (open, close, body = "x") => [open, "", body, "", close].join("\n");

  test("each wrapper emits its element and classes", () => {
    const expected = {
      definition: "dc-prose-panel dc-definition-block",
      "specialty-intro": "dc-specialty-intro",
      "specialty-art": "dc-specialty-art",
      gear: "dc-card dc-entry dc-gear",
      field: "dc-field",
      toc: "dc-toc",
      lede: "dc-intro",
      block: "dc-block",
    };
    const rewritten = ["specialty", "learning-path", "skill", "card", "outcome", "procedure", "callout", "dm-note", "roll-table", "faction", "ladder"]; // declared too, but their content is rewritten: see the next describe blocks
    expect(Object.keys(markers).filter((k) => k !== "specialty-card" && !rewritten.includes(k) && !markers[k].section && !["section", "page", "chapter"].includes(k)).sort()).toEqual(Object.keys(expected).sort());
    for (const [name, cls] of Object.entries(expected)) {
      const { html, warnings } = render(wrap(`@${name}`, `@end-${name}`, "#### Name")); // an entry card needs its name
      expect(html, name).toContain(`<div class="${cls}">`);
      expect(warnings, name).toEqual([]);
    }
  });

  test("@block takes a variant word or a class, plus a title from label", () => {
    for (const [open, cls] of [
      ['@block panel label="A & B"', "dc-block dc-panel"],
      ['@block .dc-panel label="A & B"', "dc-block dc-panel"],
      ['@block slate label="A & B"', "dc-block dc-slate"],
      ['@block .dc-shard label="A & B"', "dc-block dc-shard"],
    ]) {
      const { html } = render(wrap(open, "@end-block"));
      expect(html, open).toContain(`<div class="${cls}"`);
      expect(html, open).toContain('<div class="dc-block-title">A &amp; B</div>');
    }
    expect(render(wrap("@block .dc-shard", "@end-block")).html).not.toContain("dc-block-title");
  });

  test("the codex register is retired: a word that is not a variant adds no class", () => {
    expect(Object.keys(markers.block.variants)).toEqual(["panel", "slate", "shard"]);
    expect(render(wrap("@block codex", "@end-block")).html).toContain('<div class="dc-block"');
  });

  test("section markers are core sections: same HTML as their @section <word> alias", () => {
    // marker -> [the word that aliases it, the classes both write]
    const expected = {
      "card-grid": ["cards", "dc-card-grid"],
      "citizen-walkthrough": ["walkthrough", "dc-section-panel dc-citizen-walkthrough"],
      "fiction-excerpt": ["fiction", "dc-fiction-excerpt"],
      "npc-stat": ["npc", "dc-section-panel dc-npc-stat"],
      flaws: ["flaws", "dc-section-panel dc-section-choose dc-flaws"],
      ideals: ["ideals", "dc-section-panel dc-section-choose dc-ideals"],
      dreams: ["dreams", "dc-section-panel dc-section-choose dc-dreams"],
    };
    expect(Object.keys(markers).filter((k) => markers[k].section).sort()).toEqual(Object.keys(expected).sort());
    for (const [name, [word, cls]] of Object.entries(expected)) {
      const declared = render(wrap(`@${name} .gp-columns-2`, `@end-${name}`, "## T"));
      const aliased = render(wrap(`@section ${word} .gp-columns-2`, "@end-section", "## T"));
      expect(declared.html, name).toContain(`<div class="section ${cls} gp-columns-2"`);
      // The alias also writes data-section="<word>"; everything else is the same element.
      expect(aliased.html.replace(` data-section="${word}"`, ""), name).toBe(declared.html);
      expect(declared.warnings, name).toEqual([]);
      expect(aliased.warnings, name).toEqual([]);
    }
  });

  test("@section takes the variant words panel, flat and the four kinds of text, and a class beside them", () => {
    const words = [
      ["panel", "dc-section-panel"],
      ["flat", "dc-section-flat"],
      ["reference", "dc-section-panel dc-section-reference"],
      ["lore", "dc-section-panel dc-section-lore"],
      ["dm", "dc-section-panel dc-section-dm"],
      ["choose", "dc-section-panel dc-section-choose"],
      ["challenge", "dc-section-panel dc-section-challenge"],
    ];
    expect(Object.keys(markers.section.variants).slice(0, words.length)).toEqual(words.map(([w]) => w));
    for (const [word, cls] of words) {
      const { html, warnings } = render(wrap(`@section ${word} .dc-avoid-split`, "@end-section"));
      expect(html, word).toContain(`<div class="section ${cls} dc-avoid-split"`);
      expect(warnings, word).toEqual([]);
    }
    // A bare @section stays core's plain box.
    expect(render(wrap("@section", "@end-section")).html).toContain('<div class="section">');
  });

  test("@section weapons, explosives and armor are the catalog with their kind's class, and keep a class written beside them", () => {
    for (const word of ["weapons", "explosives", "armor"]) {
      const { html, warnings } = render(wrap(`@section ${word} .dc-pu-cont`, "@end-section"));
      expect(html, word).toContain(`<div class="section dc-section-panel dc-catalog dc-section-${word} dc-pu-cont"`);
      expect(warnings, word).toEqual([]);
    }
  });

  test("@page and @chapter take the location words, and a class or the raw spelling beside them", () => {
    const pages = { "chapter-start": "dc-page-chapter-start", intro: "dc-page-intro", credits: "dc-page-credits", contents: "dc-page-contents", "citizen-file": "dc-page-citizen-file", "specialty-catalog": "dc-page-specialty-catalog" };
    for (const [word, cls] of Object.entries(pages)) {
      const { html, warnings } = render(`@page ${word} .dg-x\n\nx`);
      expect(html, word).toContain(`<div class="page ${cls} dg-x" data-page="${word}"`);
      expect(warnings, word).toEqual([]);
    }
    const chapters = { rules: "dc-chapter-rules", lore: "dc-chapter-lore", "citizen-file": "dc-chapter-citizen-file", specialty: "dc-chapter-specialty" };
    for (const [word, cls] of Object.entries(chapters)) {
      const { html, warnings } = render(`@chapter ${word} #ch-x ch="2"\n\n@page\n\nx`);
      expect(html, word).toContain(`<div class="chapter ${cls}"`);
      expect(html, word).not.toContain("data-chapter-label");
      expect(html, word).toContain("chapter-2");
      expect(warnings, word).toEqual([]);
    }
    // The raw spelling the books still write renders as before: classes only, no variant.
    const raw = render("@page .page-chapter-start .dc-chapter-start\n\nx").html;
    expect(raw).toContain('<div class="page page-chapter-start dc-chapter-start"');
    expect(raw).not.toContain("dc-page-");
    // Any other word after @chapter is still its label.
    expect(render("@chapter C.01 ch=\"1\"\n\n@page\n\nx").html).toContain('data-chapter-label="C.01"');
  });

  test("a section marker closes at the next @section like any section, and @continue keeps its class", () => {
    const { html, warnings } = render(["@npc-stat", "", "x", "", "@section", "", "y", "", "@end-section"].join("\n"));
    expect(html).toMatch(/<div class="section dc-section-panel dc-npc-stat"><p>x<\/p>\s*<\/div><div class="section"/);
    expect(warnings).toEqual([]);
  });

  test("a wrapper left open closes at the next @section and at end of document without a warning", () => {
    const { html, warnings } = render(["@lede", "", "x", "", "@section", "", "y", "", "@end-section"].join("\n"));
    expect(html).toMatch(/<div class="dc-intro"><p>x<\/p>\s*<\/div><div class="section"/);
    expect(render("@toc\n\nz\n").warnings).toEqual([]);
    expect(warnings).toEqual([]);
  });

  test("@specialty-card numbers its cards odd/even across the document", () => {
    const card = (t) => wrap("@specialty-card", "@end-specialty-card", t);
    const { html } = render([card("a"), card("b"), card("c")].join("\n\n"));
    expect([...html.matchAll(/data-position="(\w+)"/g)].map((m) => m[1])).toEqual(["odd", "even", "odd"]);
  });

  test("hand-written markers next to declared ones raise no unknown_marker warnings", () => {
    const src = ["@specialty .augmerc", "", "@lede", "", "x", "", "@end-lede", "", "@learning-path", "", "### T", "", "@end-learning-path", "", "@end-specialty"].join("\n");
    expect(render(src).warnings).toEqual([]);
  });

  test("a bare markdown-it instance ignores the table (declared markers are a Gutterpress feature)", () => {
    expect(createMarkdown().render(wrap("@lede", "@end-lede"))).toContain("@lede");
  });
});

// @specialty, @learning-path and @skill are declared markers whose content the
// plugin rewrites ("declare, then transform"): core opens, nests and closes
// them, and the plugin's core rules rebuild what sits between each pair.
describe("declared specialty, learning path and skill", () => {
  const doc = (...lines) => lines.join("\n");
  const count = (html, re) => (html.match(re) ?? []).length;
  const card = (name, ...more) => doc(`#### ${name}`, "", "> Flavor.", "", "1. **1 AP** *Move:* Do it.", ...more);
  const warningTypes = (warnings) => warnings.map((w) => w.type);

  describe("@specialty", () => {
    test("the variant word and both class spellings give the same wrapper", () => {
      for (const open of ["@specialty augmerc", "@specialty .augmerc", "@specialty {.augmerc}"]) {
        const { html, warnings } = renderGp(doc(open, "", "x", "", "@end-specialty"));
        expect(html, open).toContain('<div class="dc-specialty augmerc"');
        expect(warnings, open).toEqual([]);
      }
    });

    test("every variant is a specialty the stylesheets style", () => {
      const css = readFileSync(new URL("../styles/components/specialty-identity.css", import.meta.url), "utf8");
      const variants = Object.keys(markers.specialty.variants);
      expect(variants.length).toBe(10);
      for (const name of variants) {
        expect(markers.specialty.variants[name], name).toBe(name);
        expect(css, name).toContain(`.dc-specialty.${name}`);
      }
    });

    test("author classes and attributes ride along", () => {
      const { html } = renderGp(doc("@specialty .augmerc .my-class #spec-aug", "", "x"));
      expect(html).toMatch(/<div class="dc-specialty augmerc my-class" id="spec-aug"/);
    });

    test("a new @specialty, @end-specialty and @page each close it with everything inside", () => {
      const inner = doc("@learning-path", "", "### P", "", "@skill", "", card("S"));
      for (const closer of ["@specialty proxy\n\ny", "@end-specialty", "@page"]) {
        const { html, warnings } = renderGp(doc("@specialty augmerc", "", inner, "", closer));
        const balanced = count(html, /<div[\s>]/g) === count(html, /<\/div>/g);
        expect(balanced, closer).toBe(true);
        // the skill card sits inside the augmerc wrapper, which ends before whatever closed it
        expect(html, closer).toMatch(/<div class="dc-specialty augmerc"[\s\S]*dc-skill-card[\s\S]*<\/div>\s*(<div class="(dc-specialty proxy|page)"|$)/);
        expect(warnings, closer).toEqual([]);
      }
    });

    test("cards, wrappers and callouts keep working inside a specialty", () => {
      const src = doc(
        "@specialty .augmerc", "",
        "@specialty-intro", "", "## Augmerc", "", "@end-specialty-intro", "",
        "@card", "", "#### Title", "", "> Pull", "", "Body.", "", "@end-card", "",
        "@callout note", "", "Careful.", "", "@end-callout", "",
        "@end-specialty",
      );
      const { html, warnings } = renderGp(src);
      expect(html).toMatch(/<div class="dc-specialty augmerc"[\s\S]*dc-specialty-intro[\s\S]*<div class="dc-card-heading">Title<\/div>[\s\S]*dc-alert dc-note[\s\S]*<\/div>\s*$/);
      expect(warnings).toEqual([]);
    });
  });

  describe("@learning-path", () => {
    const path = (title, ...rest) => doc("@learning-path", "", `### ${title}`, "", "> Subtitle *here*.", "", "- Alpha", "- Beta", "", ...rest);

    test("the header is rewritten into the shell: title, subtitle, sticker chain", () => {
      const { html } = renderGp(doc("@specialty .proxy", "", path("Refuse Finality", "@skill", "", card("Alpha"), "", "@end-skill", "", "@end-learning-path")));
      expect(html).toContain('<div class="dc-learning-path dc-path-block" data-path-ref="PRX1">');
      expect(html).toContain('<div class="dc-path-shell">');
      expect(html).toContain('<h3 class="dc-spray"><span class="dc-path-sticker">PRX1</span><span class="dc-path-sep"> </span>Refuse Finality</h3>');
      expect(html).toContain('<div class="dc-intro">Subtitle <em>here</em>.</div>');
      expect(html).toContain('<div class="dc-stickers"><span class="dc-sticker"><span class="dc-sticker-ref">1</span>Alpha</span><span class="dc-arrow">»</span>');
      // the shell closes right before the first skill, which sits in the path
      expect(html).toMatch(/<\/span><\/div>\n<\/div>\n<div class="dc-skill-card"/);
    });

    test("the title and the stickers render their inline markdown", () => {
      const { html } = renderGp(doc("@learning-path", "", "### The *Big* \"Title\"", "", "- It's *Alpha*", "- **Beta**", "  - nested", "- Gamma", ""));
      expect(html).toContain('</span>The <em>Big</em> “Title”</h3>');
      expect(html).toContain('<span class="dc-sticker-ref">1</span>It’s <em>Alpha</em></span>');
      expect(html).toContain('<span class="dc-sticker-ref">2</span><strong>Beta</strong></span>');
      expect(html).toContain('<span class="dc-sticker-ref">3</span>Gamma</span>');
      expect(count(html, /class="dc-sticker"/g)).toBe(3);
    });

    test("data-path-ref comes from the enclosing specialty: variant or class, counted per specialty", () => {
      const refs = (html) => [...html.matchAll(/data-path-ref="([^"]*)"/g)].map((m) => m[1]);
      const specialty = (open, n) => doc(open, "", ...Array.from({ length: n }, (_, i) => doc("@learning-path", "", `### P${i}`, "")), "@end-specialty", "");
      const src = doc(
        specialty("@specialty augmerc", 2),
        specialty("@specialty .augmerc", 1),
        specialty("@specialty {.wirephreak}", 1),
        specialty("@specialty .proxy", 2),
        specialty("@specialty .dualist", 1), // no code for it: PATH
      );
      expect(refs(renderGp(src).html)).toEqual(["AUG1", "AUG2", "AUG1", "WPH1", "PRX1", "PRX2", "PATH1"]);
    });

    test("a path outside any specialty is numbered on its own", () => {
      expect([...renderGp(doc("@learning-path", "", "### A", "", "@learning-path", "", "### B")).html.matchAll(/data-path-ref="([^"]*)"/g)].map((m) => m[1])).toEqual(["1", "2"]);
    });

    test("author classes and attributes land on the path wrapper", () => {
      const { html } = renderGp(doc("@learning-path {.custom-path} data-foo=bar", "", "### T"));
      expect(html).toMatch(/<div class="dc-learning-path dc-path-block custom-path" data-foo="bar" data-path-ref="1">/);
    });

    test("an @end-skill leaves the path open; @end-learning-path closes the skills inside it", () => {
      const src = doc(
        "@specialty .proxy", "", path("P", "@skill", "", card("One"), "", "@end-skill", "", "![plate](plate.png)", "", "@end-learning-path"),
        "![after](after.png)",
      );
      const { html, warnings } = renderGp(src);
      expect(html.indexOf("plate.png")).toBeLessThan(html.indexOf("after.png"));
      // the plate is inside the path (before its closing div); the later image is not
      expect(html).toMatch(/plate\.png[\s\S]*<\/p>\s*<\/div>\s*<p class="dc-img-wrapper"><img[^>]*after\.png/);
      expect(warnings).toEqual([]);
    });

    test("a second @learning-path closes the first (and its skills)", () => {
      const { html, warnings } = renderGp(doc("@specialty .proxy", "", path("One", "@skill", "", card("A")), path("Two"), "@end-specialty"));
      expect(count(html, /<div class="dc-learning-path/g)).toBe(2);
      expect(html).toMatch(/dc-skill-card[\s\S]*<\/div>\s*<div class="dc-learning-path dc-path-block" data-path-ref="PRX2">/);
      expect(warnings).toEqual([]);
    });
  });

  describe("@skill", () => {
    test("each #### heading is its own card, with the author's classes and attributes on all of them", () => {
      const src = doc("@skill {.my-class} id=sk variant=2", "", card("First | T1"), "", card("Second | T2 | highlight"));
      const { html } = renderGp(src);
      expect(count(html, /class="dc-skill-card my-class"/g)).toBe(2);
      expect(html).toContain('id="sk" data-variant="2" name="first"');
      expect(html).toContain('name="second"');
      expect(html).toContain('<div class="dc-card-tab">');
      // `| highlight` is not a variant: no highlight class, and the word is not the name or the tier
      expect(html).not.toContain('dc-highlight');
      expect(html).toContain('<h4 class="dc-tab-title">Second</h4>');
      expect(html).toContain('<span class="dc-tab-tier">T2</span>');
    });

    test("a card splits across pages by default and is named after its title", () => {
      const { html } = renderGp(doc("@skill", "", card("Hold the Line")));
      expect(html).toContain('<div class="dc-skill-card" name="hold-the-line">');
    });

    test(".dc-avoid-split keeps every card of the skill whole", () => {
      const { html } = renderGp(doc("@skill .dc-avoid-split", "", card("First | T1"), "", card("Second | T2")));
      expect(count(html, /<div class="dc-skill-card dc-avoid-split" name="(first|second)">/g)).toBe(2);
    });

    test("tiers in a path run PATHREF.N across its skills unless the heading names one", () => {
      const src = doc("@specialty .augmerc", "", "@learning-path", "", "### P", "", "@skill", "", card("A"), "", "@skill", "", card("B | AUG9.9"), "", card("C"), "", "@end-learning-path");
      const tiers = [...renderGp(src).html.matchAll(/<span class="dc-tab-tier">([^<]*)<\/span>/g)].map((m) => m[1]);
      expect(tiers).toEqual(["AUG1.1", "AUG9.9", "AUG1.3"]);
      // outside a path there is nothing to compute, and no empty pill
      const bare = renderGp(doc("@skill", "", card("A"))).html;
      expect(bare).not.toContain("dc-tab-tier");
      expect(bare).toContain('<h4 class="dc-tab-title">A</h4>');
    });

    test("the card body: flavor, abilities, sub-headers, outcome tables", () => {
      const src = doc(
        "@skill", "", card("Gamble"), "",
        "2. **2-X AP** *Push:* More.", "",
        "##### Outcomes", "",
        ...bandTable(["Roll", "Outcome"], undefined, ["Crit", "", "", "", "Boom"]), "",
        "##### A real sub-header", "",
        "- one", "- two",
      );
      const { html } = renderGp(src);
      expect(html).toContain('<p class="dc-flavor">Flavor.</p>');
      expect(html).toContain('<div class="dc-ability">');
      expect(html).toContain('<span class="dc-ap variable">2–X AP</span>');
      expect(html).toContain('<div role="table" aria-label="Outcomes" class="dc-outcomes">');
      expect(html).toContain('<div role="row" class="dc-outcomes-label dc-outcomes-head"><span role="columnheader">Roll</span><span role="columnheader">Outcome</span></div>');
      expect(count(html, />Outcomes</g)).toBe(0); // the "##### Outcomes" sub-header is swallowed: the table carries its own header
      expect(html).not.toContain("<h5");
      expect(html).toContain('<div class="dc-sub-header">A real sub-header</div>');
    });

    test("a paragraph that is only a bold run is the card's sub-head; a run-in label is not", () => {
      const src = doc(
        "Outside.", "", "**Outside bold**", "",
        "@skill", "", card("Merge"), "",
        "**Full Merge**", "",
        "**Shared Senses:** You feel it.", "",
        "Plain text.", "",
        "**Bold** then text.",
      );
      const { html } = renderGp(src);
      expect(html).toContain('<p class="dc-card-subhead"><strong>Full Merge</strong></p>');
      expect(html).toContain("<p><strong>Shared Senses:</strong> You feel it.</p>");
      expect(html).toContain("<p><strong>Outside bold</strong></p>");
      expect(count(html, /dc-card-subhead/g)).toBe(1);
    });

    test("a paragraph or cost row that ends in a colon is a lead-in", () => {
      const { html } = renderGp(doc(
        "Outside:", "", "@skill", "", card("Lead"), "",
        "This act may:", "", "1. **4 AP** *Absolution:* Cure it.", "",
        "2. **3 AP** *Restore:* Do the restoration:", "", "Plain sentence.", "", "**Heading:**", "",
        "- item:", "- other",
      ));
      expect(html).toContain('<p class="dc-lead-in">This act may:</p>');
      expect(html).toContain('<p class="dc-card-subhead dc-lead-in"><strong>Heading:</strong></p>');
      expect(html).toContain('<div class="dc-ability dc-lead-in"');
      expect(html).toContain("<p>Outside:</p>");
      expect(html).toContain("<p>Plain sentence.</p>");
      expect(html).not.toContain("<li class");
      expect(count(html, /dc-lead-in/g)).toBe(3);
    });

    test("a card's short closing paragraph is a sign-off; a long one or a paragraph that is not last is not", () => {
      const short = renderGp(doc("@skill", "", card("Close"), "", "Body text here.", "", "The leash is gone.")).html;
      expect(short).toContain('<p class="dc-card-signoff">The leash is gone.</p>');
      expect(count(short, /dc-card-signoff/g)).toBe(1);
      const long = renderGp(doc("@skill", "", card("Close"), "", "Body.", "", "A closing paragraph that runs well past one hundred and twenty characters of text, so it is not a sign-off line at all, really, and never will be one.")).html;
      expect(long).not.toContain("dc-card-signoff");
      const notLast = renderGp(doc("@skill", "", card("Close"), "", "Short.", "", "- a", "- b")).html;
      expect(notLast).not.toContain("dc-card-signoff");
    });

    test("card marks stay on the card's own paragraphs, not those inside a callout or columns", () => {
      const callout = renderGp(doc("@skill", "", card("Mix"), "", "@callout note", "", "**Heading**", "", "Intro:", "", "@end-callout")).html;
      expect(callout).toContain("<p><strong>Heading</strong></p>\n<p>Intro:</p>");
      expect(count(callout, /dc-card-subhead|dc-lead-in/g)).toBe(0);
      const after = renderGp(doc("@skill", "", card("Mix"), "", "@callout note", "", "Inside:", "", "@end-callout", "", "Outside:", "", "More.")).html;
      expect(after).toContain("<p>Inside:</p>");
      expect(after).toContain('<p class="dc-lead-in">Outside:</p>');
      const columns = renderGp(doc("@skill", "", card("Mix"), "", "@columns 2", "", "**Heading**", "", "Intro:", "", "@end-columns")).html;
      expect(count(columns, /dc-card-subhead|dc-lead-in/g)).toBe(0);
    });

    test("a sign-off is not marked on a mid-ability split, nor on a card's first paragraph", () => {
      const split = renderGp(doc("@skill", "", card("Cut"), "", "Short bit.", "", "@continue", "", "Tail opens.", "", "Short tail.")).html;
      expect(count(split, /dc-card-signoff/g)).toBe(1);
      expect(split).toContain('<p class="dc-card-signoff">Short tail.</p>');
      expect(split).not.toContain('<p class="dc-card-signoff">Tail opens.</p>');
      expect(split).not.toContain('<p class="dc-card-signoff">Short bit.</p>');
      const first = renderGp(doc("@skill", "", "#### Bare", "", "Only paragraph.")).html;
      expect(first).not.toContain("dc-card-signoff");
    });

    test("a bold-only paragraph before a heading in a section is a kicker; before ordinary text it is not", () => {
      const before = renderGp(doc("@section lore", "", "## Title", "", "Body.", "", "**Not a good time.**", "", "### Next", "", "More.", "@end-section")).html;
      expect(before).toContain('<p class="dc-kicker"><strong>Not a good time.</strong></p>');
      const runIn = renderGp(doc("@section lore", "", "## Title", "", "**Sub-heading**", "", "Text follows.", "@end-section")).html;
      expect(runIn).not.toContain("dc-kicker");
    });

    test("a card's closing paragraph of up to 120 characters is a sign-off", () => {
      const at = (n) => "x".repeat(n - 1) + ".";
      expect(renderGp(doc("@skill", "", card("Close"), "", "Body.", "", at(120))).html).toContain("dc-card-signoff");
      expect(renderGp(doc("@skill", "", card("Close"), "", "Body.", "", at(121))).html).not.toContain("dc-card-signoff");
    });

    test("a section's closing bold-only paragraph is its kicker", () => {
      const { html } = renderGp(doc("@section lore", "", "## Title", "", "Body.", "", "**Just a kicker.**", "@end-section", "", "**Outside bold.**"));
      expect(html).toContain('<p class="dc-kicker"><strong>Just a kicker.</strong></p>');
      expect(html).toContain("<p><strong>Outside bold.</strong></p>");
      const run = renderGp(doc("@section lore", "", "## Title", "", "**Lead:** text.", "@end-section")).html;
      expect(run).not.toContain("dc-kicker");
    });

    describe("cost rows", () => {
      const skill = (...lines) => renderGp(["@skill", "", "#### S | T1", "", ...lines, "", "@end-skill"].join("\n")).html;
      const chip = (html) => [...html.matchAll(/<span class="(dc-ap[^"]*)">([^<]*)<\/span>/g)].map((m) => [m[1], m[2]]);

      test("a fixed cost is a plain chip", () => {
        expect(chip(skill("1. **2 AP** *Go:* x"))).toEqual([["dc-ap", "2 AP"]]);
      });

      test("0 AP is free, with a full stop or a double space", () => {
        expect(chip(skill("1. **0 AP** x", "2. **0 AP.** x", "3. **0  AP** x", "4. **0 AP:** x"))).toEqual([
          ["dc-ap free", "0 AP"], ["dc-ap free", "0 AP"], ["dc-ap free", "0 AP"], ["dc-ap free", "0 AP"],
        ]);
        expect(chip(skill("1. **2  AP.** x"))).toEqual([["dc-ap", "2 AP"]]);
      });

      test("a range or X is variable: hyphen, en dash, X", () => {
        expect(chip(skill("1. **1-3 AP** a", "2. **1–3 AP.** a", "3. **1–X AP** a", "4. **2-X AP** a", "5. **VAR AP** a", "6. **3-X** a"))).toEqual([
          ["dc-ap variable", "1–3 AP"], ["dc-ap variable", "1–3 AP"], ["dc-ap variable", "1–X AP"],
          ["dc-ap variable", "2–X AP"], ["dc-ap variable", "VAR AP"], ["dc-ap variable", "3–X AP"],
        ]);
      });

      test("a name after the cost leaves the chip and leads the text; an x in it is not variable", () => {
        const html = skill("1. **3 AP - The Toxin That Binds:** x", "2. **3 AP — Butcher Roach** y");
        expect(chip(html)).toEqual([["dc-ap", "3 AP"], ["dc-ap", "3 AP"]]);
        expect(html).toContain('<p class="dc-ability-text"><em>The Toxin That Binds:</em> x</p>');
        expect(html).toContain('<p class="dc-ability-text"><em>Butcher Roach:</em> y</p>');
      });

      test("qualifiers lead the text; a chip never carries a stop", () => {
        const html = skill("1. **1 AP/100 DC Per Ego Point or Mod Slot:** x", "2. **+1 AP per passenger.** y", "3. **3 AP — Corpse Pilot.** z", "4. **3+ AP** w");
        expect(chip(html)).toEqual([["dc-ap variable", "1 AP"], ["dc-ap variable", "+1 AP"], ["dc-ap", "3 AP"], ["dc-ap variable", "3+ AP"]]);
        expect(html).toContain("<em>1 AP/100 DC Per Ego Point or Mod Slot:</em> x");
        expect(html).toContain("<em>Per passenger:</em> y");
        expect(html).toContain("<em>Corpse Pilot:</em> z");
      });

      test("every range in a chip prints with an en dash", () => {
        expect(chip(skill("1. **1-3 AP** a", "2. **1-X AP** b", "3. **3-X** c", "4. **2 \u2013 4 AP** d")).map((c) => c[1])).toEqual(["1\u20133 AP", "1\u2013X AP", "3\u2013X AP", "2\u20134 AP"]);
      });

      test("a run that does not start at 1, or sits among cost rows, bullets; a plain list from 1 stays numbered", () => {
        expect(skill("1. **1 AP** a", "2. Plain.", "3. **Name: X** t")).toContain("<ul>\n<li>Plain.</li>");
        expect(skill("1. **1 AP** a", "2. **Forced Expulsion: X** t")).toContain("<ul>\n<li><strong>Forced Expulsion: X</strong> t</li>");
        expect(skill("1. one", "2. two")).toContain("<ol>\n<li>one</li>\n<li>two</li>\n</ol>");
      });

      test("a list of the five bands is the outcome ladder", () => {
        const html = skill("**ROLL THE DIE!**", "", "1. **20** Crit text.", "2. **11-19** Hit text.", "3. **6-10** Mixed.", "4. **2-5** Miss.", "5. **1** Fail.");
        expect(chip(html)).toEqual([]);
        expect(html).toContain('<div role="table" aria-label="Outcomes" class="dc-outcomes">');
        expect(html).toContain('<span role="columnheader">Roll</span><span role="columnheader">Outcome</span>');
        expect(html).toContain('<span class="dc-outcome-roll">11–19</span>');
        expect(html).toContain('<span role="cell" class="dc-outcome-text">Hit text.</span>');
        expect(html).not.toContain(" AP");
      });

      test("an ability's own set of die results is the ladder too, each band in its tier; a name stays bold", () => {
        const html = skill("1. **1-10** Low.", "2. **11–15: Mid** Middle.", "3. **16–19** High.", "4. **20** Top.");
        expect(chip(html)).toEqual([]);
        expect(html).toContain('<div role="table" aria-label="Outcomes" class="dc-outcomes">');
        expect([...html.matchAll(/class="dc-outcome-row (\w+)"/g)].map((m) => m[1])).toEqual(["miss", "hit", "hit", "crit"]);
        expect(html).toContain('<span class="dc-outcome-roll">11–15</span></span>\n    <span role="cell" class="dc-outcome-text"><strong>Mid</strong> Middle.</span>');
        expect(html).not.toContain("dc-roll-table");
      });

      test("a name lead is a bulleted option with its colon in the bold", () => {
        const html = skill("1. **Prefrontal Chaos** The creature acts.", "2. **Forced Expulsion: X** Out.");
        expect(chip(html)).toEqual([]);
        expect(html).toContain("<ul>\n<li><strong>Prefrontal Chaos:</strong> The creature acts.</li>\n<li><strong>Forced Expulsion: X</strong> Out.</li>\n</ul>");
      });

      test("an unbolded item between cost rows becomes a bullet, not an orphaned number", () => {
        const html = skill("1. **1 AP** a", "2. Plain.", "3. **2 AP** b");
        expect(html).toContain("<ul>\n<li>Plain.</li>\n</ul>");
        expect(chip(html)).toHaveLength(2);
      });

      test("ROLL THE DIE TWICE! and ROLL TWO DICE! take the roll hook", () => {
        const html = skill("1. **0 AP** **ROLL TWO DICE!** a", "2. **2 AP** ROLL THE DIE TWICE! b", "3. **1 AP** ROLL A DIE! c");
        expect(count(html, /class="dc-roll-the-die"/g)).toBe(3);
        expect(html).toContain('<span class="dc-roll-the-die">ROLL TWO DICE!</span>');
        expect(html).toContain('<span class="dc-roll-the-die">ROLL THE DIE TWICE!</span>');
      });

      test("a name after a colon or comma loses the separator; a parenthetical is plain lead text", () => {
        const html = skill("1. **3 AP: Butcher Roach** Do it.", "2. **2 AP, Wirefly** Go.", "3. **2 AP (once per scene)** Again.", "4. **1 AP (per target)** Hit.");
        expect(html).toContain("<em>Butcher Roach:</em> Do it.");
        expect(html).toContain("<em>Wirefly:</em> Go.");
        expect(html).toContain('<p class="dc-ability-text">(once per scene) Again.</p>');
        expect(html).not.toContain("<em>(");
        expect(chip(html)).toEqual([["dc-ap", "3 AP"], ["dc-ap", "2 AP"], ["dc-ap", "2 AP"], ["dc-ap", "1 AP"]]);
      });

      test("an option's colon is never doubled", () => {
        for (const lead of ["**Grapple** hold them.", "**Grapple**: hold them.", "**Grapple:** hold them."]) {
          expect(skill("1. " + lead)).toContain("<li><strong>Grapple:</strong> hold them.</li>");
        }
      });

      test("an item that opens with a nested list is well-formed", () => {
        const html = skill("1.", "    - nested", "2. **1 AP** after");
        const tags = (re) => (html.match(re) ?? []).length;
        expect(tags(/<ul>/g)).toBe(tags(/<\/ul>/g));
        expect(tags(/<li>/g)).toBe(tags(/<\/li>/g));
        expect(tags(/<div[ >]/g)).toBe(tags(/<\/div>/g));
        expect(html).toContain("<li>nested</li>");
      });

      test("die results must tile a die: d6 set captioned d6, scrap and gaps and overlaps stay lists", () => {
        const six = skill("1. **1-2:** a", "2. **3-4:** b", "3. **5-6:** c");
        expect(six).toContain('<span class="dc-roll-table-die">d6</span>');
        expect(six).toContain("<td>5–6</td>");
        const planewalk = skill("1. **20** a", "2. **11-19** b", "3. **6-10** c", "4. **2-5** d", "5. **1** e");
        expect(planewalk).toContain('<div role="table" aria-label="Outcomes" class="dc-outcomes">');
        for (const bad of [["1. **5** scrap", "2. **10** scrap"], ["1. **1-2** a", "2. **4-6** b"], ["1. **1-4** a", "2. **3-6** b"]]) {
          const html = skill(...bad);
          expect(html).not.toContain("dc-roll-table");
          expect(html).not.toContain("dc-outcomes");
          expect(html).toContain("<ul>");
        }
      });

      test("a nested list under a cost item stays a list", () => {
        const html = skill("1. **2 AP** Choose one:", "    * Disable Limb", "    * Headshot");
        expect(html).toContain('<div class="dc-ability-body">');
        expect(html).toContain('<p class="dc-ability-text">Choose one:</p>');
        expect(html).toMatch(/<ul>\s*<li>Disable Limb<\/li>\s*<li>Headshot<\/li>\s*<\/ul>/);
        expect(chip(html)).toEqual([["dc-ap", "2 AP"]]);
      });
    });

    test("content before the first #### stays outside the card", () => {
      const { html } = renderGp(doc("@skill", "", "---", "", card("Join")));
      expect(html).toMatch(/<hr[^>]*>\s*<div class="dc-skill-card"/);
    });

    test("a page break or another component ends the card; later content is outside it", () => {
      const { html } = renderGp(doc("@skill", "", card("A"), "", "@page-break", "", "after the break"));
      expect(html).toMatch(/<\/div>(?:<span class="dc-card-(?:start|end)"><\/span>){2}<\/div><\/div>\s*<div[^>]*gp-page-break[^>]*><\/div>\s*<p>after the break<\/p>/);
    });

    test("@columns, @column-break and @end-columns inside a card stay in its body, in place", () => {
      const src = doc(
        "@skill", "", card("Split"), "",
        "@columns 2", "", "- one", "- two", "", "@column-break", "", "- three", "", "@end-columns", "",
        "Closing line.", "", card("Next"),
      );
      const { html, warnings } = renderGp(src);
      expect(warnings).toEqual([]);
      expect(count(html, /class="dc-skill-card"/g)).toBe(2);
      // the run sits inside the first card's .dc-card-inner, before the card closes
      expect(html).toMatch(
        /<div class="dc-card-inner">[\s\S]*<div class="gp-columns gp-columns-2"[^>]*>[\s\S]*<li>two<\/li>[\s\S]*<div class="gp-column-break"[^>]*><\/div>[\s\S]*<li>three<\/li>[\s\S]*<\/div>\s*<p[^>]*>Closing line\.<\/p>\s*<\/div>(?:<span class="dc-card-(?:start|end)"><\/span>){2}<\/div><\/div>/,
      );
      // the first card holds the whole run and the closing line: nothing leaks out between the cards
      const firstCard = html.slice(html.indexOf('name="split"'), html.indexOf('name="next"'));
      expect(firstCard).toContain("<li>three</li>");
      expect(firstCard).toContain("Closing line.");
    });

    test("a card after a columns run still starts as a card, and a stray @column-break still ends one", () => {
      const { html } = renderGp(doc("@skill", "", card("A"), "", "@columns 2", "", "text", "", "@end-columns", "", card("B"), "", "@column-break", "", "after"));
      expect(count(html, /class="dc-skill-card"/g)).toBe(2);
      expect(html).toMatch(/<\/div>(?:<span class="dc-card-(?:start|end)"><\/span>){2}<\/div><\/div>\s*<div[^>]*gp-column-break[^>]*><\/div>\s*<p>after<\/p>/);
    });

    test("a columns run opened before the cards wraps them; the cards are not inside the card of an earlier one", () => {
      const { html } = renderGp(doc("@columns 2", "", "@skill", "", card("A"), "", card("B"), "", "@end-skill", "", "@end-columns"));
      expect(html).toMatch(/<div class="gp-columns gp-columns-2"[^>]*>\s*<div class="dc-skill-card"[\s\S]*name="b"[\s\S]*<\/div>(?:<span class="dc-card-(?:start|end)"><\/span>){2}<\/div><\/div>\s*<\/div>/);
    });

    test("@card, @outcome and @procedure inside a skill are rewritten like anywhere else", () => {
      const src = doc(
        "@skill", "", card("Mixed"), "",
        "@procedure", "", "1. First step.", "2. Second step.", "", "@end-procedure", "",
        "@outcome", "20 | Crit | Yes.", "@end-outcome", "",
      );
      const { html } = renderGp(src);
      expect(html).toContain('<ol class="dc-steps">');
      expect(html).toContain('<div role="table" aria-label="Outcomes" class="dc-outcomes">');
    });

    test("@end-skill closes only the skill; stray closers warn", () => {
      const { warnings } = renderGp(doc("@learning-path", "", "### P", "", "@skill", "", card("A"), "", "@end-skill", "", "@end-skill", "", "@end-learning-path", "", "@end-learning-path", "", "@end-specialty"));
      expect(warnings.map((w) => w.type)).toEqual(["declared_marker_close_without_open", "declared_marker_close_without_open", "declared_marker_close_without_open"]);
      expect(warnings.map((w) => w.message.match(/@end-[a-z-]+/)[0])).toEqual(["@end-skill", "@end-learning-path", "@end-specialty"]);
    });

    test("@end-skills is gone: it is not a marker", () => {
      expect(renderGp(doc("@skill", "", card("A"), "", "@end-skills")).html).toContain("@end-skills");
    });

    test("a skill, path or specialty left open closes at the end of the document without a warning", () => {
      expect(renderGp(doc("@specialty .proxy", "", "@learning-path", "", "### P", "", "@skill", "", card("A"))).warnings).toEqual([]);
    });
  });

  describe("@continue inside a skill", () => {
    const skill = (open, ...after) =>
      doc(open, "", "#### Long Skill | T2", "", "1. **0 AP** *First:* Opening text.", "", "@continue", "", "2. **1 AP** *Second:* Continued text.", "", ...after);

    test("opens a continuation card that keeps the skill's classes, in a specialty and path", () => {
      const src = doc("@specialty .augmerc", "", "@learning-path", "", "### P", "", skill("@skill", "@end-skill"), "@end-learning-path", "@end-specialty");
      const { html, warnings } = renderGp(src);
      expect(count(html, /class="dc-skill-card/g)).toBe(2);
      expect(html).toContain('<div class="dc-skill-card dc-skill-card-cont" name="long-skill">');
      expect(html).toContain('<div class="dc-card-tab dc-card-tab-cont">');
      // The mark is drawn, not a character: no Dimm City font has ▸, and a
      // borrowed glyph prints as a Type 3 font that PDF/X preserve-text cannot keep.
      expect(html).toMatch(/<span class="dc-tab-title">Long Skill <svg class="dc-tab-cont-mark"[^>]*><path [^>]*\/><\/svg><\/span>/);
      expect(html).not.toContain('▸');
      expect(html).toContain('<span class="dc-tab-tier">T2</span>');
      expect(html).not.toMatch(/gp-continued/);
      expect(warnings).toEqual([]);
    });

    test("the part before @continue closes straight (.dc-skill-card-cut); the continuation and a plain card do not", () => {
      const { html } = renderGp(skill("@skill", "@end-skill"));
      expect(html).toContain('<div class="dc-skill-card dc-skill-card-cut" name="long-skill">');
      expect(html).toContain('<div class="dc-skill-card dc-skill-card-cont" name="long-skill">');
      expect(count(html, /dc-skill-card-cut/g)).toBe(1);
      expect(count(renderGp(doc("@skill", "", card("Whole"))).html, /dc-skill-card-cut/g)).toBe(0);
    });

    test("the continuation tab carries the card's automatic ID, and a written one wins", () => {
      const auto = renderGp(doc("@specialty .augmerc", "", "@learning-path", "", "### P", "", "@skill", "", "#### Long Skill", "", "Text.", "", "@continue", "", "More.", "@end-skill", "@end-learning-path", "@end-specialty")).html;
      const tiers = [...auto.matchAll(/<span class="dc-tab-tier">([^<]*)<\/span>/g)].map((m) => m[1]);
      expect(tiers).toHaveLength(2);
      expect(tiers[0]).toMatch(/^[A-Z]{3}\d+\.1$/);
      expect(tiers[1]).toBe(tiers[0]);
      expect(renderGp(skill("@skill", "@end-skill")).html).toContain('<span class="dc-tab-tier">T2</span>');
    });

    test("every card ends in the two seam markers, after its inner block", () => {
      const html = renderGp(doc("@skill", "", card("Whole"))).html;
      expect(html).toContain('</div><span class="dc-card-start"></span><span class="dc-card-end"></span></div></div>');
    });

    test("a card kept whole with .dc-avoid-split keeps its avoid on the continuation too", () => {
      expect(renderGp(skill("@skill .dc-avoid-split", "@end-skill")).html).toMatch(/dc-skill-card-cont dc-avoid-split" name="long-skill"/);
    });

    test("the continuation is claimed only inside a skill's card; elsewhere @continue is core's section continuation", () => {
      const afterSkill = doc("@section .panel", "", "first", "", "@skill", "", card("A"), "", "@end-skill", "", "@continue", "", "second", "", "@end-section");
      const beforeCard = doc("@section .panel", "", "@skill", "", "no heading yet", "", "@continue", "", "second", "", "@end-section");
      for (const src of [afterSkill, beforeCard]) {
        const { html, warnings } = renderGp(src);
        expect(html).toMatch(/class="section panel gp-continued"/);
        expect(html).not.toContain("dc-skill-card-cont");
        expect(warningTypes(warnings)).not.toContain("continue_without_section");
      }
    });

    test("a @continue after the next @learning-path or @specialty is not a skill continuation", () => {
      for (const closer of ["@end-learning-path", "@learning-path", "@end-specialty", "@specialty .proxy"]) {
        const { html } = renderGp(doc("@section", "", "@specialty .augmerc", "", skill("@skill").replace(/@continue[\s\S]*$/, ""), closer, "", "@continue", "", "z"));
        expect(html, closer).not.toContain("dc-skill-card-cont");
      }
    });
  });

  describe("validate (structure rules)", () => {
    const problems = (src) => renderGp(src).warnings.filter((w) => w.type === "component_invalid");

    test("a well-formed specialty > path > skill reports nothing", () => {
      const src = doc("@specialty .augmerc", "", "@specialty-intro", "", "## A", "", "@end-specialty-intro", "", "@learning-path", "", "### P", "", "@skill", "", card("A"), "", "@skill", "", card("B"), "", "@end-learning-path", "", "@learning-path", "", "### Q", "", "@skill", "", card("C"), "", "@end-specialty");
      expect(renderGp(src).warnings).toEqual([]);
    });

    test("a skill directly in a specialty is reported at the skill's line", () => {
      const src = doc("@specialty .augmerc", "", "@learning-path", "", "### P", "", "@end-learning-path", "", "@skill", "", card("Loose"), "", "@end-specialty");
      const found = problems(src);
      expect(found).toHaveLength(1);
      expect(found[0].line).toBe(9);
      expect(found[0].message).toBe(
        "@specialty: This skill (and any right after it) is outside a learning path. If an `@end-learning-path` above it closed the path early, remove that line; otherwise move the skills into a `@learning-path`.",
      );
    });

    test("an early @end-learning-path is one problem for the skills it strands, plus one for the path that then nests in a skill", () => {
      // The shape several Field Guide chapters had: a path closed before its skills.
      const lines = [
        "@specialty .proxy", "",
        "@learning-path", "", "### One", "", "@end-learning-path", "",
        "@skill", "", ...card("A").split("\n"), "", "@skill", "", ...card("B").split("\n"), "",
        "@learning-path", "", "### Two", "", "@skill", "", ...card("C").split("\n"), "", "@end-learning-path", "",
        "@end-specialty",
      ];
      const at = (marker, n) => lines.map((l, i) => (l === marker ? i + 1 : 0)).filter(Boolean)[n];
      const found = problems(lines.join("\n"));
      // every skill sits directly in the specialty (the @skill inside "Two" closes the skill that held Two),
      // reported once, at the first skill of the run ...
      const loose = found.filter((p) => p.message.startsWith("@specialty:"));
      expect(loose.map((p) => p.line)).toEqual([at("@skill", 0)]);
      // ... and "Two" itself starts inside skill B
      const nested = found.filter((p) => p.message.startsWith("@skill:"));
      expect(nested.map((p) => p.line)).toEqual([at("@learning-path", 1)]);
      expect(nested[0].message).toBe(
        "@skill: This @learning-path starts inside the skill above it, so it is nested in that skill's card. Close the skill with `@end-skill` before it.",
      );
      expect(found).toHaveLength(2);
    });

    test("a specialty that starts inside a skill is reported too", () => {
      const found = problems(doc("@skill", "", card("A"), "", "@specialty .proxy", "", "x"));
      expect(found).toHaveLength(1);
      expect(found[0].message).toMatch(/^@skill: This @specialty starts inside the skill above it/);
    });

    test("skills outside any specialty are fine (a book may set skills without one)", () => {
      expect(renderGp(doc("@skill", "", card("A"), "", "@skill", "", card("B"))).warnings).toEqual([]);
    });

    test("the rule belongs to the plugin: a bare declaration with no validate says nothing", () => {
      expect(typeof markers.specialty.validate).toBe("function");
      expect(typeof markers.skill.validate).toBe("function");
      expect(markers["learning-path"].validate).toBeUndefined();
    });
  });

  test("a bare markdown-it instance leaves the three markers as text (declared markers are a Gutterpress feature)", () => {
    const html = createMarkdown().render(doc("@specialty .augmerc", "", "@skill", "", card("A")));
    expect(html).toContain("@specialty .augmerc");
    expect(html).not.toContain("dc-skill-card");
  });
});

// @card, @outcome and @procedure are declared the same way: core opens, nests
// and closes them, and ordinary core rules rewrite what sits inside.
describe("declared card, outcome and procedure", () => {
  const doc = (...lines) => lines.join("\n");
  const count = (html, re) => (html.match(re) ?? []).length;
  /** Markup only: core writes no newline after a component's tags. */
  const squash = (html) => html.replace(/>\s+</g, "><").trim();
  const types = (warnings) => warnings.map((w) => w.type);
  const problems = (src) => renderGp(src).warnings.filter((w) => w.type === "component_invalid");
  const skill = (...inside) => doc("@skill", "", "#### Skill | T1", "", "> Flavor.", "", "1. **1 AP** *Move:* Do it.", "", ...inside);

  describe("@card", () => {
    const body = ["#### Title", "", "> Pull *quote*", "", "Body.", "", "> Footer", ""];

    test("heading, pull quote, body and footer", () => {
      const { html, warnings } = renderGp(doc("@card", "", ...body, "@end-card"));
      expect(squash(html)).toBe(
        '<div class="dc-card"><div class="dc-card-heading">Title</div>' +
          '<div class="dc-card-pull">Pull <em>quote</em></div>' +
          '<div class="dc-card-body"><p>Body.</p><blockquote class="dc-card-footer"><p>Footer</p></blockquote></div></div>',
      );
      expect(warnings).toEqual([]);
    });

    test("the classes, id and attributes a card could always take", () => {
      for (const open of ["@card .dc-flaws .wide", "@card {.dc-flaws .wide}", "@card class=dc-flaws,wide"]) {
        expect(renderGp(doc(open, "", "x", "", "@end-card")).html, open).toContain('<div class="dc-card dc-flaws wide">');
      }
      expect(renderGp(doc("@card #pick data-tone=red", "", "x", "", "@end-card")).html).toContain('<div class="dc-card" id="pick" data-tone="red">');
    });

    test("a lightbox card's title that ends in a number lights the number", () => {
      expect(renderGp(doc("@card lightbox", "", "#### BODY TAX: 12", "", "@end-card")).html).toContain('<div class="dc-card-heading">BODY TAX: <span class="dc-lit-value">12</span></div>');
      expect(renderGp(doc("@card lightbox", "", "#### No number", "", "@end-card")).html).not.toContain("dc-lit-value");
      expect(renderGp(doc("@card", "", "#### BODY TAX: 2", "", "@end-card")).html).not.toContain("dc-lit-value");
    });

    test("a card with only a heading has no body; one with no #### heading is all body", () => {
      expect(squash(renderGp(doc("@card", "", "#### Only", "", "@end-card")).html)).toBe('<div class="dc-card"><div class="dc-card-heading">Only</div></div>');
      expect(squash(renderGp(doc("@card", "", "### Not an h4", "", "Text.", "", "@end-card")).html)).toBe('<div class="dc-card"><div class="dc-card-body"><h3>Not an h4</h3><p>Text.</p></div></div>');
    });

    test("an @end-card straight under a quote is a closer, not part of the quote", () => {
      const { html, warnings } = renderGp(doc("@card", "", "#### T", "", "> pull", "", "Body", "", "> footer", "@end-card", "", "after"));
      expect(html).toContain('<blockquote class="dc-card-footer">');
      expect(html).not.toContain("@end-card");
      expect(squash(html)).toMatch(/<\/blockquote><\/div><\/div><p>after<\/p>$/);
      expect(warnings).toEqual([]);
    });

    test("a new @card closes the one before it; one left open closes at the end of the document without a warning", () => {
      const { html, warnings } = renderGp(doc("@card", "", "#### One", "", "@card", "", "#### Two"));
      expect(squash(html)).toBe('<div class="dc-card"><div class="dc-card-heading">One</div></div><div class="dc-card"><div class="dc-card-heading">Two</div></div>');
      expect(warnings).toEqual([]);
    });

    test("a stray @end-card warns", () => {
      expect(types(renderGp("@end-card").warnings)).toEqual(["declared_marker_close_without_open"]);
    });

    test("a card after a skill's card stays inside it, and its own #### is not a new skill card", () => {
      const { html } = renderGp(skill("@card", "", ...body, "@end-card"));
      expect(count(html, /class="dc-skill-card/g)).toBe(1);
      expect(html.replace(SEAM_MARKERS, "")).toMatch(/dc-card-inner">[\s\S]*<div class="dc-card"><div class="dc-card-heading">Title<\/div>[\s\S]*dc-card-body[\s\S]*(<\/div>\s*){4}$/);
      expect(count(html, /<div[\s>]/g)).toBe(count(html, /<\/div>/g));
    });
  });

  describe("@outcome", () => {
    const rows = ["20 | Triumph | Best **case**.", "11–19 | Success | You do it.", "6–10 | Hard Choice | It costs.", "2–5 | Failure | Nope.", "1 | Catastrophe | Worse."];

    test("one row per line, coloured by position, with the label bar", () => {
      const { html, warnings } = renderGp(doc("@outcome", "", ...rows, "", "@end-outcome"));
      expect(html).toContain('<div role="table" aria-label="Outcomes" class="dc-outcomes">');
      expect(html).toContain('<div aria-hidden="true" class="dc-outcomes-label">Outcomes</div>');
      expect([...html.matchAll(/class="dc-outcome-row (\w+)"/g)].map((m) => m[1])).toEqual(["crit", "hit", "mixed", "miss", "fail"]);
      expect([...html.matchAll(/dc-outcome-name">([^<]*)</g)].map((m) => m[1])).toEqual(["Triumph", "Success", "Hard Choice", "Failure", "Catastrophe"]);
      expect([...html.matchAll(/dc-outcome-roll">([^<]*)</g)].map((m) => m[1])).toEqual(["20", "11–19", "6–10", "2–5", "1"]);
      expect(html).toContain('<span role="cell" class="dc-outcome-text">Best <strong>case</strong>.</span>');
      expect(warnings).toEqual([]);
    });

    test("when every row names its tier, the names colour the rows, not their position", () => {
      const tiersOf = (...lines) => [...renderGp(doc("@outcome", "", ...lines, "", "@end-outcome")).html.matchAll(/class="dc-outcome-row (\w+)"/g)].map((m) => m[1]);
      // a two-row check is a hit over a miss, not a crit over a hit
      expect(tiersOf("11+ | Success | Through.", "10- | Failure | Stalled.")).toEqual(["hit", "miss"]);
      // Tough Choice is the mixed band; a name that holds a tier word keeps it
      expect(tiersOf("13+ | Ramp success | Over.", "12- | Ramp failure | Down.", "6-10 | Tough Choice | Pick one.")).toEqual(["hit", "miss", "mixed"]);
      // one row with no tier word and the ladder keeps its positions
      expect(tiersOf("11+ | Success | Through.", "16+ | Bonus Effect | More.", "10- | Failure | Stalled.")).toEqual(["crit", "hit", "mixed"]);
      expect(tiersOf("1--2 | Slim chance | x", "3--4 | Some chance | y")).toEqual(["crit", "hit"]);
    });

    test("a roll typed 11--19 prints as 11\u201319; the \u2013 spelling still does", () => {
      const rollsOf = (...typed) => [...renderGp(doc("@outcome", "", ...typed.map((r) => `${r} | Name | Text`), "", "@end-outcome")).html.matchAll(/dc-outcome-roll">([^<]*)</g)].map((m) => m[1]);
      expect(rollsOf("20", "11--19", "6 -- 10", "2--5", "1")).toEqual(["20", "11\u201319", "6\u201310", "2\u20135", "1"]);
      expect(rollsOf("11\u201319")).toEqual(["11\u201319"]);
    });

    test("a sixth row is a plain hit; rows in separate paragraphs and the compact form read the same", () => {
      const six = renderGp(doc("@outcome", "", ...rows, "0 | Extra | More.", "", "@end-outcome")).html;
      expect([...six.matchAll(/class="dc-outcome-row (\w+)"/g)].map((m) => m[1]).at(-1)).toBe("hit");
      const apart = renderGp(doc("@outcome", "", "20 | A | one", "", "1 | B | two", "", "@end-outcome"));
      const compact = renderGp(doc("@outcome", "20 | A | one", "", "1 | B | two", "@end-outcome"));
      expect(squash(compact.html)).toBe(squash(apart.html));
      expect(count(apart.html, /dc-outcome-row/g)).toBe(2);
      expect(compact.warnings).toEqual([]);
    });

    test("flush, and any class, ride on the wrapper", () => {
      for (const open of ["@outcome flush", "@outcome .flush-me .dc-flush", "@outcome {.dc-flush}"]) {
        expect(renderGp(doc(open, "", "20 | A | x", "", "@end-outcome")).html, open).toMatch(/<div role="table" aria-label="Outcomes" class="dc-outcomes [^"]*dc-flush/);
      }
      expect(renderGp(doc("@outcome", "", "20 | A | x", "", "@end-outcome")).html).not.toContain("dc-flush");
    });

    test("an outcome table in a skill card and an @outcome in it sit side by side in the card", () => {
      const { html } = renderGp(skill(...bandTable(), "", "@outcome", "", "20 | Crit | Yes.", "", "@end-outcome"));
      expect(count(html, /class="dc-skill-card/g)).toBe(1);
      expect(count(html, /<div role="table" aria-label="Outcomes" class="dc-outcomes"/g)).toBe(2);
      expect(html.replace(SEAM_MARKERS, "")).toMatch(/<div class="dc-card-inner">[\s\S]*<div role="table" aria-label="Outcomes" class="dc-outcomes">[\s\S]*Crit<\/span>[\s\S]*<div role="table" aria-label="Outcomes" class="dc-outcomes">[\s\S]*Yes\.[\s\S]*(<\/div>\s*){4}$/);
    });

    test("one left open at the end of the document warns, with core's own message", () => {
      const { warnings } = renderGp(doc("@outcome", "", "20 | A | x"));
      expect(types(warnings)).toEqual(["declared_marker_eof_close"]);
      expect(warnings[0].message).toMatch(/^An open @outcome reached end-of-document/);
    });

    test("a stray @end-outcome warns", () => {
      expect(types(renderGp("@end-outcome").warnings)).toEqual(["declared_marker_close_without_open"]);
    });

    describe("validate", () => {
      test("a well-formed ladder reports nothing", () => {
        expect(problems(doc("@outcome", "", ...rows, "", "@end-outcome"))).toEqual([]);
      });

      test("a line that is not roll | name | text is one problem, at its own line", () => {
        const found = problems(doc("@outcome", "", "20 | Crit | Yes.", "11 Hit You do it", "1 | Fumble", "", "@end-outcome"));
        expect(found.map((p) => p.line)).toEqual([4, 5]);
        expect(found[0].message).toBe('@outcome: "11 Hit You do it" is not a row. Write each one as `roll | name | text`, for example `20 | Crit | You flow.`');
      });

      test("anything but rows (a table, a list, a heading) is reported once and left out", () => {
        const found = problems(doc("@outcome", "", "20 | Crit | Yes.", "", "| Roll | Outcome |", "| --- | --- |", "| 1 | Boom |", "", "- stray", "", "@end-outcome"));
        expect(found.map((p) => p.message)).toEqual([
          "@outcome: Only lines written as `roll | name | text` are used here, so this table is left out.",
          "@outcome: Only lines written as `roll | name | text` are used here, so this list is left out.",
        ]);
        const html = renderGp(doc("@outcome", "", "20 | Crit | Yes.", "", "- stray", "", "@end-outcome")).html;
        expect(count(html, /dc-outcome-row/g)).toBe(1);
      });

      test("an outcome with nothing in it says so", () => {
        const found = problems(doc("@outcome", "", "@end-outcome"));
        expect(found).toHaveLength(1);
        expect(found[0].message).toBe("@outcome: This outcome has no rows. Add one `roll | name | text` line per result.");
      });
    });
  });

  describe("the outcome ladder, recognised by its band values", () => {
    const ladder = (...lines) => renderGp(lines.join("\n")).html;
    const isLadder = (html) => html.includes('<div role="table" aria-label="Outcomes" class="dc-outcomes"');
    const tiers = (html) => [...html.matchAll(/class="dc-outcome-row (\w+)"/g)].map((m) => m[1]);
    const rolls = (html) => [...html.matchAll(/dc-outcome-roll">([^<]*)</g)].map((m) => m[1]);

    test("the five standard bands are the ladder whatever the headers say, in a skill card and outside one", () => {
      for (const head of [["Roll", "Outcome"], ["Roll", "Result"], ["Result", "Effect"], ["Roll Result", "Effect"], ["", ""], ["d20", "What happens"]]) {
        const out = ladder(...bandTable(head));
        expect(isLadder(out), head.join("|")).toBe(true);
        expect(tiers(out)).toEqual(["crit", "hit", "mixed", "miss", "fail"]);
        expect(out).not.toContain("<table>");
        const inSkill = ladder("@skill", "", "#### Risk It", "", ...bandTable(head), "", "@end-skill");
        expect(isLadder(inSkill), `skill ${head.join("|")}`).toBe(true);
      }
    });

    test("the ladder keeps the table's header in its label bar; with no header text the bar says Outcomes", () => {
      const out = ladder(...bandTable(["d20", "Repair **Time**"]));
      expect(out).toContain('<div role="row" class="dc-outcomes-label dc-outcomes-head"><span role="columnheader">d20</span><span role="columnheader">Repair <strong>Time</strong></span></div>');
      const inSkill = ladder("@skill", "", "#### Risk It", "", ...bandTable(["Roll", "Effect"]), "", "@end-skill");
      expect(inSkill).toContain('<div role="row" class="dc-outcomes-label dc-outcomes-head"><span role="columnheader">Roll</span><span role="columnheader">Effect</span></div>');
      const blank = ladder(...bandTable(["", ""]));
      expect(blank).toContain('<div aria-hidden="true" class="dc-outcomes-label">Outcomes</div>');
    });

    test("a band is read however it is typed, and shown the same way", () => {
      const out = ladder(...bandTable(["Roll", "Result"], ["**20**", "11 \u2013 19", "6\u201410", "2 - 5", "1"]));
      expect(rolls(out)).toEqual(["20", "11\u201319", "6\u201310", "2\u20135", "1"]);
      expect(tiers(out)).toEqual(["crit", "hit", "mixed", "miss", "fail"]);
    });

    test("a band typed 11--19 is read like 11\u201319: the same ladder, the same HTML", () => {
      const dashes = ladder(...bandTable(["Roll", "Result"], ["20", "11--19", "6 -- 10", "2---5", "1"]));
      const en = ladder(...bandTable(["Roll", "Result"], ["20", "11\u201319", "6\u201310", "2\u20135", "1"]));
      expect(isLadder(en)).toBe(true);
      expect(rolls(en)).toEqual(["20", "11\u201319", "6\u201310", "2\u20135", "1"]);
      expect(dashes).toBe(en);
    });

    test("the bands in ascending order are the ladder; each row keeps its own tier and text", () => {
      const out = ladder(...bandTable(["Result", "Effect"], ["1", "2-5", "6-10", "11-19", "20"], ["worst", "bad", "mixed", "good", "best"]));
      expect(tiers(out)).toEqual(["fail", "miss", "mixed", "hit", "crit"]);
      expect(out).toMatch(/dc-outcome-text">worst<[\s\S]*dc-outcome-text">best</);
    });

    test("an ability's own set of bands is the ladder too, each row in its band's tier", () => {
      for (const [bands, want] of [
        [["20", "16-19", "11-15", "6-10", "2-5", "1"], ["crit", "hit", "hit", "mixed", "miss", "fail"]], // six bands
        [["20", "11-19", "2-10", "1"], ["crit", "hit", "miss", "fail"]], // a split at 10
        [["1-5", "6-10", "11-19", "20"], ["miss", "mixed", "hit", "crit"]], // four
        [["1", "2\u20135", "6\u201310", "11+"], ["fail", "miss", "mixed", "hit"]], // 11 and up
      ]) {
        const out = ladder(...bandTable(["Roll", "Outcome"], bands, bands.map((b) => `r${b}`)));
        expect(tiers(out), bands.join(",")).toEqual(want);
      }
    });

    test("a band may carry its label, or be the tier's word alone; the label is the row's name", () => {
      const named = ladder(...bandTable(["Roll", "Result"], ["20: Total Wholeness", "11\u201319 \u2013 Success", "Hard Choice (6\u201310)", "On 2-5", "1"]));
      expect(tiers(named)).toEqual(["crit", "hit", "mixed", "miss", "fail"]);
      expect(named).toContain('<span class="dc-outcome-name">Total Wholeness</span><span class="dc-outcome-roll">20</span>');
      expect(named).toContain('<span class="dc-outcome-name">Hard Choice</span><span class="dc-outcome-roll">6\u201310</span>');
      expect(named).toContain('<span class="dc-outcome-name">Miss</span><span class="dc-outcome-roll">2\u20135</span>');
      const words = ladder(...bandTable(["Result", "Outcome"], ["Success", "Hard Choice", "Failure"]));
      expect(tiers(words)).toEqual(["hit", "mixed", "miss"]);
      expect(words).toContain('<span class="dc-outcome-name">Success</span><span class="dc-outcome-roll"></span>');
    });

    test("bands that overlap, leave 1-20, straddle 10/11 or are not results stay a plain table", () => {
      const others = [
        ["20", "11-19", "6-10", "2-5", "2-5"], // a repeated band
        ["20", "11-19", "6-10", "2-5", "0"], // a wrong band
        ["20", "11-19", "6-10", "2-5", "one"], // not numbers
        ["6-14", "15-23", "24+"], // abilities known, not a roll
        ["1-4", "5-8", "9-12"], // a random table's bands
        ["1", "2", "3"], // too few tiers to be a ladder
      ];
      for (const bands of others) {
        const out = ladder(...bandTable(["Roll", "Outcome"], bands));
        expect(isLadder(out), bands.join(",")).toBe(false);
        expect(out).toContain("<table>");
      }
    });

    test("a table that is not two columns is not a ladder", () => {
      const three = ["| Roll | Outcome | Notes |", "| --- | --- | --- |", ...["20", "11-19", "6-10", "2-5", "1"].map((b) => `| ${b} | text | more |`)];
      expect(isLadder(ladder(...three))).toBe(false);
    });

    test("a table inside @roll-table is never a ladder, even with the standard bands", () => {
      const out = ladder("@roll-table", "", ...bandTable(["Roll", "Result"]), "", "@end-roll-table");
      expect(isLadder(out)).toBe(false);
      expect(out).toContain("<table>");
    });

    test("the result text keeps its inline markdown", () => {
      const out = ladder(...bandTable(["Roll", "Result"], undefined, ["**Triumph.** You win", "B", "C", "D", "E"]));
      expect(out).toContain('<span role="cell" class="dc-outcome-text"><strong>Triumph.</strong> You win</span>');
    });

    test("what is written after the table, `{#id .class}`, lands on the ladder: outside a skill card and in one", () => {
      const outside = ladder(...bandTable(), "", "{#roll-x .keep .tight}");
      expect(outside).toContain('<div role="table" aria-label="Outcomes" class="dc-outcomes keep tight" id="roll-x">');
      const inSkill = ladder("@skill", "", "#### Risk It", "", ...bandTable(), "", "{#roll-y .keep}", "", "@end-skill");
      expect(inSkill).toContain('<div role="table" aria-label="Outcomes" class="dc-outcomes keep" id="roll-y">');
      expect(outside + inSkill).not.toContain("<table");
    });

    test("with nothing written on the table the ladder is the bare dc-outcomes div, as before", () => {
      expect(ladder(...bandTable())).toContain('<div role="table" aria-label="Outcomes" class="dc-outcomes">');
    });

    test("the ladder is a table to a screen reader: roles on the wrapper, rows, header and cells, wherever it is emitted", () => {
      const roles = (html) => ({
        table: count(html, /<div role="table" aria-label="Outcomes" class="dc-outcomes[ "]/g),
        rows: count(html, /<div role="row" class="dc-outcome-row /g),
        cells: count(html, /<span role="cell" class="dc-outcome-(?:key|text)/g),
        bare: count(html, /<div class="dc-outcome/g) + count(html, /<span class="dc-outcome-(?:key|text)/g),
      });
      // a table of the five bands, outside a skill card and in one, and an @outcome
      const table = ladder(...bandTable());
      expect(roles(table)).toEqual({ table: 1, rows: 5, cells: 10, bare: 0 });
      expect(table).toContain('<div role="row" class="dc-outcomes-label dc-outcomes-head"><span role="columnheader">Roll</span><span role="columnheader">Outcome</span></div>');
      expect(table).not.toContain("aria-hidden");
      const outcome = renderGp(doc("@outcome", "", "20 | Crit | A", "1 | Fail | B", "", "@end-outcome")).html;
      expect(roles(outcome)).toEqual({ table: 1, rows: 2, cells: 4, bare: 0 });
      // no header text: the label bar only says "Outcomes", so it is hidden, and has no header cells
      expect(outcome).toContain('<div aria-hidden="true" class="dc-outcomes-label">Outcomes</div>');
      expect(outcome).not.toContain("columnheader");
      expect(roles(ladder("@skill", "", "#### S | T1", "", ...bandTable(), "", "@end-skill"))).toMatchObject({ table: 1, rows: 5, bare: 0 });
      // the role comes before the class, and an author's own `role` or `aria-label` is kept
      expect(ladder(...bandTable(), "", '{aria-label="Repair results"}')).toContain('<div role="table" class="dc-outcomes" aria-label="Repair results">');
    });

    test("any other attribute written on the table moves too", () => {
      expect(ladder(...bandTable(), "", '{#roll-z data-kind="repair"}')).toContain('<div role="table" aria-label="Outcomes" class="dc-outcomes" id="roll-z" data-kind="repair">');
    });
  });

  describe("@roll-table", () => {
    const table = ["| Roll | Result |", "| --- | --- |", "| 1-4 | One |", "| 5-8 | Two |"];

    test("wraps the author's own table under a caption with the die chip and the label", () => {
      const { html, warnings } = renderGp(doc('@roll-table label="Wild Magic" die=d12', "", ...table, "", "@end-roll-table"));
      expect(html).toContain('<div class="dc-roll-table" data-label="Wild Magic" data-die="d12">');
      expect(html).toContain('<div class="dc-roll-table-caption"><span class="dc-roll-table-die">d12</span><span class="dc-roll-table-name">Wild Magic</span></div>');
      expect(html).toMatch(/<table>[\s\S]*<td>1-4<\/td>[\s\S]*<td>Two<\/td>[\s\S]*<\/table>/);
      expect(html).not.toContain("dc-outcome");
      expect(warnings).toEqual([]);
    });

    test("the die is d20 unless one is named, the label is optional and escaped", () => {
      const bare = renderGp(doc("@roll-table", "", ...table, "", "@end-roll-table")).html;
      expect(bare).toContain('<div class="dc-roll-table-caption"><span class="dc-roll-table-die">d20</span></div>');
      expect(renderGp(doc('@roll-table label="A & B"', "", ...table, "", "@end-roll-table")).html).toContain('<span class="dc-roll-table-name">A &amp; B</span>');
      expect(renderGp(doc("@roll-table die=banana", "", ...table, "", "@end-roll-table")).html).toContain('dc-roll-table-die">d20<');
    });

    test("it stays in a skill's card", () => {
      const { html } = renderGp(skill("@roll-table", "", ...table, "", "@end-roll-table", "", "After the table."));
      expect(count(html, /class="dc-skill-card/g)).toBe(1);
      expect(html.replace(SEAM_MARKERS, "")).toMatch(/dc-card-inner">[\s\S]*<div class="dc-roll-table"[\s\S]*<p[^>]*>After the table\.<\/p>[\s\S]*(<\/div>\s*){3}$/);
    });

    test("an @roll-table with no table in it says so", () => {
      const { warnings } = renderGp(doc("@roll-table", "", "just text", "", "@end-roll-table"));
      expect(warnings.map((w) => w.message)).toEqual(["@roll-table: It has no table, so nothing is drawn. Write the random table as a pipe table between @roll-table and @end-roll-table."]);
    });
  });

  describe("@procedure", () => {
    test("a numbered list becomes the zero-padded step list, with no wrapper of its own", () => {
      const { html, warnings } = renderGp(doc("@procedure", "", "1. First *step*.", "2. Second step.", "", "@end-procedure"));
      expect(squash(html)).toBe(
        '<ol class="dc-steps"><li><span class="dc-step-no">01</span><span>First <em>step</em>.</span></li>' +
          '<li><span class="dc-step-no">02</span><span>Second step.</span></li></ol>',
      );
      expect(warnings).toEqual([]);
    });

    test("what is written on the @procedure line lands on the list, since the wrapper renders nothing", () => {
      const { html } = renderGp(doc("@procedure #install .tight data-kind=install", "", "1. One", "2. Two", "", "@end-procedure"));
      expect(html).toContain('<ol class="dc-steps tight" id="install" data-kind="install">');
    });

    test("a step with a second paragraph or a nested list is still one step", () => {
      const { html } = renderGp(doc(
        "@procedure", "",
        "1. First.", "",
        "   More on the first.", "",
        "2. Second.", "   - nested one", "   - nested two", "",
        "3. Third.", "",
        "@end-procedure",
      ));
      expect(count(html, /<li><span class="dc-step-no">/g)).toBe(3);
      expect(html).toContain('<span class="dc-step-no">01</span><span>First.<p>More on the first.</p>');
      expect(html).toContain('<span class="dc-step-no">02</span><span>Second.<ul>');
      expect(html).toContain('<span class="dc-step-no">03</span><span>Third.</span>');
      expect(count(html, /<ol[\s>]/g)).toBe(1);
    });

    test("a procedure with two lists puts its attributes on the first only, so the id stays unique", () => {
      const { html } = renderGp(doc("@procedure #steps", "", "1. One", "", "Between.", "", "1. Again", "", "@end-procedure"));
      expect(html.match(/<ol [^>]*id="steps"/g)).toHaveLength(1);
      expect(html.match(/<ol class="dc-steps">/g)).toHaveLength(1);
    });

    test("an @end-procedure straight under the last step closes it, so later lists are left alone", () => {
      const { html, warnings } = renderGp(doc("@procedure", "", "1. One", "2. Two", "@end-procedure", "", "1. Plain", "2. List"));
      expect(count(html, /class="dc-steps"/g)).toBe(1);
      expect(html).not.toContain("@end-procedure");
      expect(html).toMatch(/<\/ol>\s*<ol>\s*<li>Plain<\/li>/);
      expect(warnings).toEqual([]);
    });

    test("one left open at the end of the document warns, with core's own message", () => {
      const { warnings } = renderGp(doc("@procedure", "", "1. One"));
      expect(types(warnings)).toEqual(["declared_marker_eof_close"]);
      expect(warnings[0].message).toMatch(/^An open @procedure reached end-of-document/);
    });

    test("a stray @end-procedure warns", () => {
      expect(types(renderGp("@end-procedure").warnings)).toEqual(["declared_marker_close_without_open"]);
    });

    test("inside a skill's card it stays in the card", () => {
      const { html } = renderGp(skill("@procedure", "", "1. One", "", "@end-procedure"));
      expect(count(html, /class="dc-skill-card/g)).toBe(1);
      expect(html.replace(SEAM_MARKERS, "")).toMatch(/dc-card-inner">[\s\S]*<ol class="dc-steps">[\s\S]*<\/ol>\s*<\/div>\s*<\/div>\s*<\/div>\s*$/);
    });

    test("inside a @callout it nests there, and the callout closes at its own @end-callout", () => {
      const src = doc("@callout note", "", "Before.", "", "@procedure", "", "1. One", "2. Two", "@end-procedure", "", "After.", "", "@end-callout", "", "Outside.");
      const { html, warnings } = renderGp(src);
      expect(squash(html)).toMatch(/dc-alert dc-note"[^>]*><span[^>]*>Note<\/span><p>Before\.<\/p><ol class="dc-steps">.*<\/ol><p>After\.<\/p><\/div><p>Outside\.<\/p>$/);
      expect(warnings).toEqual([]);
    });

    describe("validate", () => {
      test("a procedure with a numbered list reports nothing", () => {
        expect(problems(doc("@procedure", "", "Intro.", "", "1. One", "", "@end-procedure"))).toEqual([]);
      });

      test("a procedure with no numbered list is one problem (a bullet list does not count)", () => {
        const message = "@procedure: It has no numbered list, so no steps are drawn. Write the steps as `1.`, `2.`, `3.` between @procedure and @end-procedure.";
        expect(problems(doc("@procedure", "", "- a", "- b", "", "@end-procedure")).map((p) => [p.line, p.message])).toEqual([[1, message]]);
        expect(problems(doc("x", "", "@procedure", "", "Just text.", "", "@end-procedure")).map((p) => p.line)).toEqual([3]);
      });
    });
  });

  test("a bare markdown-it instance leaves the three markers as text (declared markers are a Gutterpress feature)", () => {
    const html = createMarkdown().render(doc("@procedure", "", "1. One", "", "@end-procedure"));
    expect(html).toContain("@procedure");
    expect(html).not.toContain("dc-steps");
  });
});

// @callout is a declared wrapper (variant = a bare word) and @dm-note is its
// alias with the `dm` variant preset. The only plugin code is the default label.
describe("the kinds of text, @faction and @npc-stat compact", () => {
  const sec = (open, body = "## T") => renderGp([open, "", body, "", "@end-section"].join("\n"));

  test("reference, lore, dm and choose are panels with their own class, and only words on @section", () => {
    for (const word of ["reference", "lore", "dm", "choose"]) {
      const { html, warnings } = sec(`@section ${word}`);
      expect(html, word).toContain(`<div class="section dc-section-panel dc-section-${word}" data-section="${word}">`);
      expect(warnings, word).toEqual([]);
      expect(Object.hasOwn(markers, word), `@${word} is not a marker`).toBe(false);
    }
  });

  test("@ideals, @flaws and @dreams are choose sections with their own class", () => {
    for (const name of ["ideals", "flaws", "dreams"]) {
      const { html } = renderGp([`@${name}`, "", "## T", "", `@end-${name}`].join("\n"));
      expect(html, name).toContain(`class="section dc-section-panel dc-section-choose dc-${name}"`);
    }
  });

  test("@npc-stat takes the compact word, which adds one class; the alias word has no such variant", () => {
    const { html, warnings } = renderGp(["@npc-stat compact", "", "#### Bug", "", "@end-npc-stat"].join("\n"));
    expect(html).toContain('<div class="section dc-section-panel dc-npc-stat dc-npc-compact" data-npc-stat="compact">');
    expect(warnings).toEqual([]);
  });

  describe("@faction", () => {
    const faction = (open) => renderGp([open, "", "#### Name", "", "Text.", "", "@end-faction"].join("\n"));

    test("each kind word is a class and the badge names the kind", () => {
      for (const [kind, label] of [["megacorp", "Megacorp"], ["cabal", "Cabal"], ["cult", "Cult"], ["enforcer", "Enforcer"]]) {
        const { html, warnings } = faction(`@faction ${kind}`);
        expect(html, kind).toContain(`<div class="dc-card dc-faction dc-faction-${kind}" data-faction="${kind}"><span class="dc-faction-kind">${label}</span>`);
        expect(html, kind).toContain("<h4>Name</h4>");
        expect(warnings, kind).toEqual([]);
      }
    });

    test("a label names its own badge, escaped; with neither word nor label there is no badge", () => {
      expect(faction('@faction cult label="Fan & club"').html).toContain('<span class="dc-faction-kind">Fan &amp; club</span>');
      expect(faction('@faction cult label="Fan & club"').html).not.toContain(">Cult<");
      const bare = faction("@faction").html;
      expect(bare).toContain('<div class="dc-card dc-faction">');
      expect(bare).not.toContain("dc-faction-kind");
    });
  });
});

describe(".dc-no-title: the page already names the record", () => {
  const card = (open, end) => renderGp([open, "", "#### Name", "", "Text.", "", end].join("\n"));

  test("a faction's name plate keeps its element and look and is hidden from assistive technology", () => {
    const { html, warnings } = card("@faction megacorp .dc-no-title", "@end-faction");
    expect(html).toContain('<div class="dc-card dc-faction dc-faction-megacorp dc-no-title" data-faction="megacorp"><span class="dc-faction-kind">Megacorp</span>');
    expect(html).toContain('<h4 aria-hidden="true">Name</h4>');
    expect(warnings).toEqual([]);
  });

  test("@npc-stat, compact or not, and @section npc are the same", () => {
    for (const [open, end] of [["@npc-stat .dc-no-title", "@end-npc-stat"], ["@npc-stat compact .dc-no-title", "@end-npc-stat"], ["@section npc .dc-no-title", "@end-section"]]) {
      const { html, warnings } = card(open, end);
      expect(html, open).toContain('<h4 aria-hidden="true">Name</h4>');
      expect(warnings, open).toEqual([]);
    }
  });

  test("without the class nothing changes, and a class on another marker does nothing", () => {
    expect(card("@faction megacorp", "@end-faction").html).toContain("<h4>Name</h4>");
    expect(card("@npc-stat", "@end-npc-stat").html).not.toContain("aria-hidden");
    expect(card("@gear .dc-no-title", "@end-gear").html).not.toContain("aria-hidden");
  });

  test("only the card's own first heading is hidden", () => {
    const { html } = renderGp(["@faction cult .dc-no-title", "", "#### Name", "", "Text.", "", "##### Hooks", "", "@end-faction"].join("\n"));
    expect(html.split("aria-hidden").length - 1).toBe(1);
    expect(html).toContain("<h5>Hooks</h5>");
  });
});

describe("a creature's table is a stat strip", () => {
  const strip = (...lines) => renderGp(lines.join("\n")).html;

  test("a table with HP and Damage columns is tagged, wherever it sits and whatever the other columns are", () => {
    expect(strip("| Name | HP | Damage | Traits |", "| --- | :-: | :-: | --- |", "| Bug | 1 | 1 | Climb |")).toContain('<table class="dc-stat-strip">');
    expect(strip("| Type | Size | **hp** | DAMAGE |", "| --- | --- | --- | --- |", "| Op | S | 4 | 2 |")).toContain('<table class="dc-stat-strip">');
    // a cell holding only a number is tagged for the big figures; text and "2 HP" are not
    const cells = strip("| Name | HP | Damage |", "| --- | --- | --- |", "| Bug | 1 | 2 HP |");
    expect(cells).toContain('<td class="dc-stat-num">1</td>');
    expect(cells).toContain("<td>2 HP</td>");
    expect(cells).toContain("<td>Bug</td>");
    const inSkill = strip("@skill", "", "#### Wirefly", "", "| Name | HP | Damage |", "| --- | --- | --- |", "| Fly | 1 | 1 |", "", "After the table.", "", "@end-skill");
    expect(inSkill).toContain('<table class="dc-stat-strip">');
    expect(inSkill.match(/class="dc-skill-card/g)).toHaveLength(1);
    expect(inSkill).toMatch(/<table class="dc-stat-strip">[\s\S]*<p[^>]*>After the table\.<\/p>/);
  });

  test("a table with only one of the two columns, or neither, is an ordinary table", () => {
    for (const head of [["Name", "HP"], ["Name", "Damage"], ["Type", "AP", "Effect"]]) {
      expect(strip(`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, `| ${head.map(() => "x").join(" | ")} |`)).toContain("<table>");
    }
  });
});

describe("declared callout and dm-note", () => {
  const doc = (...lines) => lines.join("\n");
  const problems = (src) => renderGp(src).warnings.filter((w) => w.type === "component_invalid");
  const callout = (open, body = "Body.", close = "@end-callout") => doc(open, "", body, "", close);
  const VARIANTS = {
    note: ["dc-note", "Note"],
    warning: ["dc-note warning", "Warning"],
    dm: ["dc-dm-note", "Dream Master Note"],
    vibe: ["dc-vibe-callout", "Vibe"],
    origin: ["dc-origin-callout", "Origin"],
    location: ["dc-location-callout", "Location"],
    visit: ["dc-visit-callout", "Visit"],
    example: ["dc-example-callout", "Example"],
    "read-aloud": ["dc-read-aloud-callout", "Read Aloud"],
  };

  test("each variant word gives its class and default label", () => {
    expect(Object.keys(markers.callout.variants)).toEqual(Object.keys(VARIANTS));
    for (const [variant, [cls, label]] of Object.entries(VARIANTS)) {
      const { html, warnings } = renderGp(callout(`@callout ${variant}`));
      expect(html, variant).toMatch(new RegExp(`^<div class="dc-alert ${cls}" data-callout="${variant}"><span class="dc-alert-label">${label}</span>\n<p>Body\\.</p>\n</div>$`));
      expect(warnings, variant).toEqual([]);
    }
  });

  test("no variant is a note", () => {
    const { html, warnings } = renderGp(callout("@callout"));
    expect(html).toBe('<div class="dc-alert dc-note"><span class="dc-alert-label">Note</span>\n<p>Body.</p>\n</div>');
    expect(warnings).toEqual([]);
  });

  test("an explicit label wins, escaped, and the variant keeps its class", () => {
    const { html } = renderGp(callout('@callout vibe label="Hot & <loud>"'));
    expect(html).toContain('<div class="dc-alert dc-vibe-callout" data-callout="vibe" data-label="Hot &amp; &lt;loud&gt;"><span class="dc-alert-label">Hot &amp; &lt;loud&gt;</span>');
    expect(html).not.toContain(">Vibe<");
  });

  test("the default class does not depend on the label: a labelled callout with no variant is still a note", () => {
    const { html } = renderGp(callout('@callout label="Careful"'));
    expect(html).toContain('<div class="dc-alert dc-note" data-label="Careful"><span class="dc-alert-label">Careful</span>');
    expect(renderGp(callout('@callout vibes label="Careful"')).html).toContain('<div class="dc-alert dc-note" data-callout="vibes"');
  });

  test("author classes sit after the variant's, with the compact or the braces spelling", () => {
    for (const open of ['@callout .float-right origin label="Image Is Everything"', '@callout {.float-right} origin label="Image Is Everything"']) {
      const { html, warnings } = renderGp(callout(open));
      expect(html, open).toContain('<div class="dc-alert dc-origin-callout float-right"');
      expect(html, open).toContain('<span class="dc-alert-label">Image Is Everything</span>');
      expect(warnings, open).toEqual([]);
    }
    expect(renderGp(callout("@callout .float-right")).html).toContain('<div class="dc-alert dc-note float-right">');
  });

  test("@dm-note is @callout dm: same HTML, default label, own label, and its own closer", () => {
    const dm = renderGp(callout("@dm-note", "Body.", "@end-dm-note"));
    expect(dm.html).toBe(renderGp(callout("@callout dm")).html);
    expect(dm.html).toContain('<div class="dc-alert dc-dm-note" data-callout="dm"><span class="dc-alert-label">Dream Master Note</span>');
    expect(dm.warnings).toEqual([]);
    expect(renderGp(callout('@dm-note label="Running the Setup"', "Body.", "@end-dm-note")).html).toContain('<span class="dc-alert-label">Running the Setup</span>');
    // the closer ends it: what follows is outside
    expect(renderGp(doc("@dm-note", "", "In.", "", "@end-dm-note", "", "Out.")).html).toMatch(/<p>In\.<\/p>\n<\/div><p>Out\.<\/p>/);
  });

  test("a new callout closes the one still open; one left open closes at the end without a warning", () => {
    const { html, warnings } = renderGp(doc("@callout vibe", "", "A.", "", "@dm-note", "", "B."));
    expect(html.match(/<div class="dc-alert/g)).toHaveLength(2);
    expect(html.match(/<\/div>/g)).toHaveLength(2);
    expect(html).toMatch(/A\.<\/p>\n<\/div><div class="dc-alert dc-dm-note"/);
    expect(warnings).toEqual([]);
  });

  test("a stray closer warns", () => {
    expect(renderGp("@end-callout").warnings.map((w) => w.type)).toEqual(["declared_marker_close_without_open"]);
    expect(renderGp("@end-dm-note").warnings.map((w) => w.type)).toEqual(["declared_marker_close_without_open"]);
  });

  test("an unrecognised variant word is a note, and core says so", () => {
    const { html, warnings } = renderGp(callout("@callout vibes"));
    expect(html).toContain('<div class="dc-alert dc-note" data-callout="vibes"><span class="dc-alert-label">Note</span>');
    expect(warnings.map((w) => w.type)).toEqual(["unknown_variant"]);
    expect(warnings[0].message).toContain('"vibes" is not a variant of @callout');
  });

  describe("validate: variant= is gone", () => {
    test("one problem per callout, on the marker's line, naming the bare word to write", () => {
      const src = doc("Intro.", "", '@callout .float-right variant="origin" label="Image"', "", "A.", "", "@end-callout", "", "@callout variant=note", "", "B.", "", "@end-callout");
      expect(problems(src).map((p) => [p.line, p.message])).toEqual([
        [3, '@callout: no longer takes variant=origin; write "@callout origin" instead.'],
        [9, '@callout: no longer takes variant=note; write "@callout note" instead.'],
      ]);
    });

    test("it is not read as a variant: the callout is a plain note, never silently another variant", () => {
      const { html } = renderGp(callout("@callout variant=vibe"));
      expect(html).toContain('<div class="dc-alert dc-note" data-variant="vibe">');
      expect(html).not.toContain("dc-vibe-callout");
    });

    test("@dm-note says it too, and a bare word raises nothing", () => {
      expect(problems(callout("@dm-note variant=vibe", "x", "@end-dm-note")).map((p) => p.message)).toEqual(['@dm-note: no longer takes variant=vibe; write "@callout vibe" instead.']);
      expect(problems(callout("@callout vibe"))).toEqual([]);
      expect(problems(callout("@dm-note"))).toEqual([]);
    });
  });

  test("a callout in a skill's card stays in the card", () => {
    const { html, warnings } = renderGp(doc("@skill", "", "#### Skill | T1", "", "> Flavor.", "", "1. **1 AP** *Move:* Do it.", "", "@callout warning", "", "Tip.", "", "@end-callout"));
    expect(html.replace(SEAM_MARKERS, "")).toMatch(/dc-card-inner">[\s\S]*<div class="dc-alert dc-note warning"[\s\S]*<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*$/);
    expect(warnings).toEqual([]);
  });

  test("image-only paragraphs are marked, inside a callout too", () => {
    expect(renderGp(callout("@callout", "![alt](a.png)")).html).toContain('<p class="dc-img-wrapper"><img');
    expect(renderGp("text ![alt](a.png) text").html).not.toContain("dc-img-wrapper");
  });
});

// Entry cards, the @field component and the bold-label shortcut onto it, and
// the catalog section that holds a run of entries.
describe("definition variants", () => {
  test("@definition lucid and @definition surreal add their own class", () => {
    for (const word of ["lucid", "surreal"]) {
      const { html, warnings } = renderGp(`@definition ${word}\n\n#### Term\n\nMeaning.\n\n@end-definition`);
      expect(warnings, word).toEqual([]);
      expect(html, word).toContain(`<div class="dc-prose-panel dc-definition-block dc-definition-${word}"`);
    }
  });

  test("a bare @definition has neither variant class", () => {
    const { html } = renderGp("@definition\n\n**Tick:** a heartbeat.\n\n@end-definition");
    expect(html).toContain('<div class="dc-prose-panel dc-definition-block"');
    expect(html).not.toContain("dc-definition-lucid");
    expect(html).not.toContain("dc-definition-surreal");
  });
});

describe("entry cards", () => {
  const KINDS = ["augment", "treasure", "vehicle", "drug", "program"];
  const ENTRIES = ["gear", ...KINDS];
  /** The marker line for an entry: bare `@gear` is general gear, a kind is a word on it. */
  const open = (name) => (name === "gear" ? "@gear" : `@gear ${name}`);

  test("@gear is the one entry marker, and the kinds are its variant words", () => {
    expect(Object.keys(markers.gear.variants)).toEqual(KINDS);
    for (const name of KINDS) expect(markers, `@${name} is retired`).not.toHaveProperty(name);
  });

  test("each entry is a card of the shared .dc-entry family, and a run needs no @end- between entries", () => {
    for (const name of ENTRIES) {
      const { html, warnings } = renderGp(`${open(name)}\n\n#### One\n\n---\n\n${open(name)}\n\n#### Two\n\n@end-gear`);
      expect(warnings, name).toEqual([]);
      expect(html.match(new RegExp(`<div class="dc-card dc-entry dc-${name}"`, "g")), name).toHaveLength(2);
    }
  });

  test("entries of different kinds in one run close each other, in either order", () => {
    const { html, warnings } = renderGp("@gear augment\n\n#### One\n\n@gear\n\n#### Two\n\n@gear drug\n\n#### Three\n\n@end-gear");
    expect(warnings).toEqual([]);
    expect([...html.matchAll(/<div class="dc-card dc-entry (dc-\w+)"/g)].map((m) => m[1])).toEqual(["dc-augment", "dc-gear", "dc-drug"]);
  });

  test("a word that is not a kind is reported and read as general gear", () => {
    const { html, warnings } = renderGp("@gear augmnt\n\n#### One\n\n@end-gear");
    expect(warnings.map((w) => w.type)).toEqual(["unknown_variant"]);
    expect(warnings[0].message).toContain('Did you mean "augment"?');
    expect(html).toContain('<div class="dc-card dc-entry dc-gear"');
  });

  test("an entry with no name, or with two, is reported", () => {
    for (const name of ENTRIES) {
      const none = renderGp(`${open(name)}\n\nJust prose.\n\n@end-gear`).warnings.map((w) => w.message ?? String(w));
      expect(none.join("\n"), name).toContain("has no name");
      const two = renderGp(`${open(name)}\n\n#### One\n\ntext\n\n#### Two\n\n@end-gear`).warnings.map((w) => w.message ?? String(w));
      expect(two.join("\n"), name).toContain('"Two" is a second name');
      expect(renderGp(`${open(name)}\n\n### Three-hash name\n\n##### Sub heading\n\n@end-gear`).warnings, name).toEqual([]);
    }
  });

  test("the retired spellings are plain text again, not a quiet wrong look", () => {
    for (const name of KINDS) expect(renderGp(`@${name}\n\n#### One\n\n@end-${name}`).html, name).toMatch(new RegExp(`<p>@${name}\\b`));
    const gearCallout = renderGp("@callout gear\n\nBody.\n\n@end-callout");
    expect(gearCallout.warnings.map((w) => w.type)).toEqual(["unknown_variant"]);
    expect(gearCallout.html).not.toContain("gear-callout");
    const alert = renderGp("> [!GEAR]\n> Body.").html;
    expect(alert).toContain("<blockquote>");
    expect(alert).not.toContain("dc-alert");
  });
});

describe("@field and the bold labels that mean it", () => {
  /** Every label the shortcut recognises, as the books write it, and the variant it means. */
  const LABELS = {
    "SPECS": "specs",
    "Traits": "traits",
    "Equipment": "equipment",
    "Effects": "effects",
    "Side Effects": "side-effects",
    "Requires": "requires",
    "Wirephreak Gear": "requires",
    "Cybersurgeon Instrument": "requires",
    "Cybersurgeon Instruments": "requires",
    "Cybersurgeon Instrument(s)": "requires",
    "TECHNOENHANCEMENT": "requires",
  };
  const fieldOf = (html) => html.match(/<div class="dc-field[^"]*"[^>]*>[\s\S]*?<\/div>/)?.[0];

  test("the marker takes a variant word and writes the variant's default label", () => {
    const defaults = { specs: "SPECS", traits: "Traits", equipment: "Equipment", effects: "Effects", "side-effects": "Side Effects", requires: "Requires" };
    for (const [variant, label] of Object.entries(defaults)) {
      const { html, warnings } = renderGp(`@field ${variant}\n\nBody.\n\n@end-field`);
      expect(warnings, variant).toEqual([]);
      expect(html, variant).toContain(`<div class="dc-field dc-field-${variant}" data-field="${variant}"><span class="dc-field-label">${label}</span>`);
    }
  });

  test("no @field variant is an item kind: @gear owns those, and @field specs is the one SPECS box", () => {
    const kinds = ["gear", ...Object.keys(markers.gear.variants)];
    expect(Object.keys(markers.field.variants).filter((v) => kinds.includes(v))).toEqual([]);
    expect(Object.keys(markers.field.variants)).toContain("specs");
  });

  test("label=\"…\" replaces the default label; a bare @field has none", () => {
    expect(renderGp('@field specs label="Rules"\n\nBody.\n\n@end-field').html).toContain('<span class="dc-field-label">Rules</span>');
    expect(renderGp('@field specs label="Rules"\n\nBody.\n\n@end-field').html).not.toContain(">SPECS<");
    expect(renderGp("@field\n\nBody.\n\n@end-field").html).not.toContain("dc-field-label");
  });

  test("every recognised label becomes the same markup the marker writes", () => {
    for (const [label, variant] of Object.entries(LABELS)) {
      for (const written of [label, label.toLowerCase()]) {
        const { html, warnings } = renderGp(`@gear augment\n\n#### Name\n\n**${written}:** The body, with *emphasis*.\n\n@end-gear`);
        expect(warnings, label).toEqual([]);
        const explicit = renderGp(`@field ${variant} label="${written}"\n\nThe body, with *emphasis*.\n\n@end-field`).html;
        expect(fieldOf(html), written).toBe(fieldOf(explicit));
        expect(fieldOf(html), written).toContain(`dc-field-${variant}`);
        expect(html, written).not.toContain("<strong>");
      }
    }
  });

  test("a label alone on its line is a bare chip; the next paragraph stays a paragraph", () => {
    const { html } = renderGp("@skill\n\n#### S\n\n**TECHNOENHANCEMENT:**\n\nInstall it.\n\n@end-skill");
    expect(html).toMatch(/<span class="dc-field-label">TECHNOENHANCEMENT<\/span>\n?<\/div>\s*<p[^>]*>Install it\.<\/p>/);
  });

  test("recognised only inside an entry card, @npc-stat (or @section npc) and @skill", () => {
    const line = "**Traits:** Quick, Quiet";
    const inside = [
      ...["@gear", "@gear augment", "@gear treasure", "@gear vehicle", "@gear drug"].map((m) => `${m}\n\n#### N\n\n${line}\n\n@end-gear`),
      `@skill\n\n#### N\n\n${line}\n\n@end-skill`,
      `@npc-stat\n\n#### N\n\n${line}\n\n@end-npc-stat`,
      `@section npc\n\n#### N\n\n${line}\n\n@end-section`,
      `@npc-stat\n\n@columns 2\n\n#### N\n\n${line}\n\n@end-columns\n\n@end-npc-stat`,
      `@skill\n\n#### N\n\n@columns 2\n\n${line}\n\n@end-columns\n\n@end-skill`,
    ];
    for (const src of inside) expect(renderGp(src).html, src).toContain('<div class="dc-field dc-field-traits"');
    const outside = [
      line,
      `@section panel\n\n${line}\n\n@end-section`,
      `@card\n\n#### N\n\n${line}\n\n@end-card`,
      `@gear augment\n\n#### N\n\n@callout note\n\n${line}\n\n@end-callout\n\n@end-gear`,
      `@gear augment\n\n#### N\n\n- ${line}\n\n@end-gear`,
      `@gear augment\n\n#### N\n\n> ${line}\n\n@end-gear`,
      `@gear augment\n\n#### N\n\n@end-gear\n\n${line}`,
      `@gear augment\n\n#### N\n\nA sentence, then **Traits:** inline.\n\n@end-gear`,
      `@gear augment\n\n#### N\n\n**Description:** not a recognised label\n\n@end-gear`,
      `@gear augment\n\n#### N\n\n**Traits** no colon\n\n@end-gear`,
    ];
    for (const src of outside) expect(renderGp(src).html, src).not.toContain("dc-field");
  });

  test("a @field inside a skill stays in the skill's card", () => {
    const { html } = renderGp("@skill\n\n#### S\n\n@field effects\n\nBody.\n\n@end-field\n\nAfter.\n\n@end-skill");
    expect(html.match(/dc-skill-card/g)).toHaveLength(1);
    expect(html).toMatch(/dc-field-effects[\s\S]*<p[^>]*>After\.<\/p>[\s\S]*<\/div>(?:<span class="dc-card-(?:start|end)"><\/span>){2}<\/div><\/div>\s*$/);
  });
});

// The title of a front-matter page is a chevron banner by where it sits.
describe("front-matter titles", () => {
  const h1s = (src) => [...renderGp(src).html.matchAll(/<h1[^>]*>/g)].map((m) => m[0]);

  test("the h1 straight under @page intro, credits or contents is a .dc-chevron", () => {
    for (const word of ["intro", "credits", "contents"]) expect(h1s(`@page ${word}\n\n# Title`), word).toEqual(['<h1 class="dc-chevron">']);
  });

  test("a title that already says .dc-chevron has it once, and keeps its other classes", () => {
    expect(h1s("@page credits\n\n# Credits {.dc-chevron}")).toEqual(['<h1 class="dc-chevron">']);
    expect(h1s("@page intro\n\n# Intro {.mine}")).toEqual(['<h1 class="mine dc-chevron">']);
  });

  test("no other page, and no heading inside a section on the page, gets it", () => {
    expect(h1s("@page chapter-start\n\n# Opener")).toEqual(["<h1>"]);
    expect(h1s("@page\n\n# Plain")).toEqual(["<h1>"]);
    expect(h1s("@page credits\n\n# Credits\n\n@section flat\n\n# Inside\n\n@end-section\n\n# After")).toEqual(['<h1 class="dc-chevron">', "<h1>", '<h1 class="dc-chevron">']);
  });

  test("a page after the front matter is not carried along", () => {
    expect(h1s("@page intro\n\n# One\n\n@page\n\n# Two")).toEqual(['<h1 class="dc-chevron">', "<h1>"]);
  });
});

describe("@section catalog", () => {
  const css = readFileSync(new URL("../styles/components/entries.css", import.meta.url), "utf8");

  test("is a panel with the catalog class", () => {
    const { html, warnings } = renderGp("@section catalog\n\n## Title\n\n@columns 2\n\n@gear augment\n\n#### One\n\n@end-gear\n\n@end-section");
    expect(warnings).toEqual([]);
    expect(html).toContain('<div class="section dc-section-panel dc-catalog"');
  });

  test("a run of entries is siblings in the column run, and a leftover `---` is inside the entry before it", () => {
    const { html } = renderGp("@section catalog\n\n@columns 2\n\n@gear augment\n\n#### One\n\n---\n\n@gear augment\n\n#### Two\n\n---\n\n@gear treasure\n\n#### Three\n\n@end-columns");
    expect(html.match(/<div class="dc-card dc-entry /g)).toHaveLength(3);
    expect(html).toMatch(/<hr[^>]*>\s*<\/div><div class="dc-card dc-entry dc-augment"/);
  });

  test("the divider is the entry's own top rule; a `---` draws nothing in a catalog or at the end of an entry", () => {
    const rule = (sel) => css.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*\\{([^}]*)\\}"))?.[1] ?? "";
    expect(rule(".dc-catalog .dc-entry")).toMatch(/--dc-entry-rule:\s*[1-9]/);
    expect(rule(".dc-catalog .dc-entry")).toMatch(/--dc-entry-rail:\s*0/);
    expect(rule(".dc-catalog hr")).toMatch(/display:\s*none/);
    expect(rule(".dc-entry > hr:last-child")).toMatch(/display:\s*none/);
    expect(rule(".dc-card.dc-entry")).toMatch(/border-top:\s*var\(--dc-entry-rule\)/);
  });
});

describe("@ladder rungs", () => {
  const ladder = (...rungs) => ["@ladder", "", ...rungs.flatMap((r) => [r, "", "Body.", ""]), "@end-ladder"].join("\n");
  const tiers = (html) => [...html.matchAll(/<div class="dc-rung (\w+)">/g)].map((m) => m[1]);

  test("the tier is read from the band at the end of each ### heading, in any of its spellings", () => {
    const { html, warnings } = renderGp(ladder("### Triumphs (20)", "### Success (11\u201319)", "### Hard Choice (6-10)", "### Failure (2-5)", "### Catastrophe (1)"));
    expect(warnings).toEqual([]);
    expect(tiers(html)).toEqual(["crit", "hit", "mixed", "miss", "fail"]);
  });

  test("a hyphen, an en dash, a double hyphen and loose spacing all read as the same band", () => {
    for (const [heading, tier] of [["### A (11-19)", "hit"], ["### A (11\u201319)", "hit"], ["### A (11--19)", "hit"], ["### A ( 6 \u2013 10 )", "mixed"], ["### A (2\u20135)", "miss"], ["### A (**20**)", "crit"]]) {
      expect(tiers(renderGp(ladder(heading)).html), heading).toEqual([tier]);
    }
  });

  test("the heading keeps its text and markup; it becomes the rung's chip and the body follows it", () => {
    const { html } = renderGp(ladder("### ~~Hard~~ Choice (6-10)"));
    expect(html).toContain('<div class="dc-rung mixed">\n<h3 class="dc-rung-title"><s>Hard</s> Choice <span class="dc-rung-band">(6-10)</span></h3>\n<div class="dc-rung-body">\n<p>Body.</p>\n</div>\n</div>');
    expect(html.startsWith('<div class="dc-ladder">')).toBe(true);
  });

  test("a ### that does not end in a standard band is an ordinary heading, and closes the rung before it", () => {
    for (const heading of ["### Notes", "### Round (7)", "### Many (1-20)", "### Page 20"]) {
      const { html } = renderGp(ladder("### Success (11-19)", heading));
      expect(tiers(html), heading).toEqual(["hit"]);
      expect(html, heading).toContain(`<h3>${heading.slice(4)}</h3>\n<p>Body.</p>\n</div>`); // plain h3, outside the rung
    }
  });

  test("content between rungs, an example callout for one, stays inside the ladder and its rung", () => {
    const { html, warnings } = renderGp(["@ladder", "", "### Hard Choice (6-10)", "", "Text.", "", "@callout example", "", "A roll of 8.", "", "@end-callout", "", "### Catastrophe (1)", "", "Boom.", "", "@end-ladder"].join("\n"));
    expect(warnings).toEqual([]);
    expect(html).toMatch(/dc-rung mixed[\s\S]*<div class="dc-rung-body">[\s\S]*<div class="dc-alert[^>]*>[\s\S]*A roll of 8\.<\/p>\n<\/div><\/div>\n<\/div>\n<div class="dc-rung fail">/);
  });

  test("a rung's closing bold line is its kicker; a bold lead-in is not", () => {
    const { html } = renderGp(["@ladder", "", "### Success (11-19)", "", "**EXAMPLE:** a lead-in.", "", "**You did it.**", "", "### Failure (2-5)", "", "Text.", "", "@end-ladder"].join("\n"));
    expect(html).toContain('<p class="dc-kicker"><strong>You did it.</strong></p>');
    expect(html.match(/dc-kicker/g)).toHaveLength(1);
  });

  test("a ladder with no rung is reported", () => {
    expect(renderGp("@ladder\n\n### Notes\n\nText.\n\n@end-ladder").warnings.map((w) => w.message ?? String(w)).join("\n")).toContain("has no rungs");
  });
});

describe("@gear program", () => {
  test("is an entry card of the program kind, with its bold-only cost line marked", () => {
    const { html, warnings } = renderGp("@gear program\n\n#### DDoS\n\n> Bury it.\n\n**1 AP. ATTACK PROGRAM, 2 SesHP**\n\nYou flood it.\n\n@end-gear");
    expect(warnings).toEqual([]);
    expect(html).toContain('<div class="dc-card dc-entry dc-program"');
    expect(html).toContain('<p class="dc-entry-cost"><span class="dc-ap">1 AP</span> <strong>ATTACK PROGRAM, 2 SesHP</strong></p>');
    expect(html).not.toContain("dc-gear");
  });
  test("a cost line that opens with an AP cost shows it as the AP chip; any other cost line is left as written", () => {
    const cost = (line, kind = " program") => renderGp(`@gear${kind}\n\n#### X\n\n**${line}**\n\n@end-gear`).html.match(/<p class="dc-entry-cost">.*?<\/p>/)[0];
    expect(cost("0 AP. UTILITY PROGRAM")).toBe('<p class="dc-entry-cost"><span class="dc-ap free">0 AP</span> <strong>UTILITY PROGRAM</strong></p>');
    expect(cost("2 AP. ATTACK/DEFENSE PROGRAM — 3 SesHP")).toBe('<p class="dc-entry-cost"><span class="dc-ap">2 AP</span> <strong>ATTACK/DEFENSE PROGRAM — 3 SesHP</strong></p>');
    expect(cost("1-X AP")).toBe('<p class="dc-entry-cost"><span class="dc-ap variable">1\u2013X AP</span></p>');
    expect(cost("UTILITY PROGRAM")).toBe('<p class="dc-entry-cost"><strong>UTILITY PROGRAM</strong></p>');
    // gear of any other kind keeps its price tag: 2 AP there is a price like any other
    expect(cost("2 AP", " augment")).toBe('<p class="dc-entry-cost"><strong>2 AP</strong></p>');
  });
});

describe("paste-up: rows and continuation sheets", () => {
  const sheet = (t, w = "") => `@section panel${w}\n\n### ${t}\n\nx\n\n@end-section`;
  test("two adjacent sheets whose widths complete a row are wrapped in div.dc-pu-row, widths kept on the sheets", () => {
    for (const [a, b] of [[" .dc-half", " .dc-half"], [" .dc-narrow", " .dc-wide"], [" .dc-wide", " .dc-narrow"]]) {
      const { html, warnings } = renderGp(`${sheet("A", a)}\n\n${sheet("B", b)}\n\nafter`);
      expect(warnings, a + b).toEqual([]);
      expect(html, a + b).toMatch(new RegExp(`^<div class="dc-pu-row">\\n<div class="section dc-section-panel dc-${a.slice(5)}"[^>]*><h3><span class="dc-fit"[^>]*>A</span></h3>[\\s\\S]*<div class="section dc-section-panel dc-${b.slice(5)}"[^>]*><h3><span class="dc-fit"[^>]*>B</span></h3>[\\s\\S]*</div></div>\\n<p>after</p>`));
    }
  });
  test("a run of four halves is two rows; a sheet with no partner is left alone", () => {
    const four = renderGp([1, 2, 3, 4].map((n) => sheet(`S${n}`, " .dc-half")).join("\n\n")).html;
    expect(four.match(/<div class="dc-pu-row">/g)).toHaveLength(2);
    for (const src of [sheet("A", " .dc-half"), `${sheet("A", " .dc-half")}\n\n${sheet("B", " .dc-wide")}`, `${sheet("A", " .dc-narrow")}\n\ntext\n\n${sheet("B", " .dc-wide")}`]) {
      expect(renderGp(src).html, src).not.toContain("dc-pu-row");
    }
  });
  test("@row is no longer a marker", () => {
    expect(markers).not.toHaveProperty("row");
    expect(markers).not.toHaveProperty("row-wide");
    expect(markers).not.toHaveProperty("row-narrow");
  });
  test("a plain @columns is still core's", () => {
    expect(renderGp("@columns 2\n\na\n\n@end-columns").html).toContain("columns-2");
  });
  test("a continuation sheet that opens with a ## or ### gets the spacer ahead of it; any other does not", () => {
    const cont = (body) => renderGp(`@section panel .dc-pu-cont\n\n${body}\n\n@end-section`).html;
    expect(cont("### Sub\n\nx")).toContain('<div class="dc-pu-spacer"></div>\n<h3>Sub</h3>');
    expect(cont("## Sub\n\nx")).toContain('<div class="dc-pu-spacer"></div>\n<h2>Sub</h2>');
    expect(cont("#### Sub\n\nx")).not.toContain("dc-pu-spacer");
    expect(cont("Text.")).not.toContain("dc-pu-spacer");
    expect(renderGp("@section panel\n\n### Title\n\nx\n\n@end-section").html).not.toContain("dc-pu-spacer");
  });
});

// Warnings belong to Gutterpress, not the plugin: raw HTML is core's
// (`raw_html`, reported by the markdown check), and the plugin adds none of its own.
test("the plugin reports nothing of its own: raw HTML is only core's raw_html, an unpaired sheet nothing", () => {
  const types = (src) => renderGp(src).warnings.map((w) => w.type);
  expect(new Set(types("<div>x</div>\n\nA <span>b</span><br>c"))).toEqual(new Set(["raw_html"]));
  expect(types("@section panel .dc-half\n\n### A\n\nx\n\n@end-section")).toEqual([]);
});

test("a district section uses its existing lore and neon styles without an unused class", () => {
  const { html, warnings } = renderGp("@section district\n\n### The Dark\n\nLore.\n\n@end-section");
  expect(warnings).toEqual([]);
  expect(html).toContain('class="section dc-section-panel dc-section-lore dc-lit"');
  expect(html).not.toContain("dc-section-district");
});

describe("steps and examples", () => {
  test("a ## standing on the page that opens with a step number gets its number chip; inside a section, or a year, it does not", () => {
    expect(renderGp("## 4. Ideal\n\nText.").html).toContain('<h2><span class="dc-step-num">4.</span> Ideal</h2>');
    expect(renderGp("@section panel\n\n## 4. Inside\n\nx\n\n@end-section").html).not.toContain("dc-step-num");
    expect(renderGp("### 4. Third level").html).not.toContain("dc-step-num");
    expect(renderGp("## 2026. A year").html).not.toContain("dc-step-num");
  });
  test("an example that opens with its own heading is labelled by it, with no default Example beside it", () => {
    const own = renderGp("@callout example\n\n### Example: Toxic Evolution\n\nx\n\n@end-callout").html;
    expect(own).toContain('<h3 class="dc-alert-label">Example: Toxic Evolution</h3>');
    expect(own).not.toContain('<span class="dc-alert-label">');
    expect(renderGp("@callout example\n\nJust text.\n\n@end-callout").html).toContain('<span class="dc-alert-label">Example</span>');
    expect(renderGp("@callout note\n\n### A heading\n\nx\n\n@end-callout").html).toContain('<span class="dc-alert-label">Note</span>');
  });
});

describe("a skill card's quotes", () => {
  const card = (...body) => renderGp(["@specialty .augmerc", "", "@learning-path", "", "### Path", "", "@skill", "", "#### Skill", "", ...body, "", "@end-learning-path", "", "@end-specialty", ""].join("\n")).html;
  const classes = (html) => [...html.matchAll(/<p class="(dc-flavor|dc-kicker)">([^<]*)/g)].map((m) => m[1] + ": " + m[2]);

  test("the quote that opens the card is its flavor line; a short quote that closes it is its kicker", () => {
    expect(classes(card("> Opening voice.", "", "1. **1 AP** Do it.", "", "> Closing line.")))
      .toEqual(["dc-flavor: Opening voice.", "dc-kicker: Closing line."]);
  });
  test("a quote with anything after it is not the kicker", () => {
    expect(classes(card("> Opening voice.", "", "Text.", "", "> A quote mid-card.", "", "More text."))).toEqual(["dc-flavor: Opening voice.", "dc-flavor: A quote mid-card."]);
  });
  test("a card that is only a quote keeps it as its flavor line", () => {
    expect(classes(card("> Only voice."))).toEqual(["dc-flavor: Only voice."]);
  });
  test("a long closing quote (an example) stays a quote", () => {
    const long = "Example: " + "three innocuous objects hidden around a corporate machine shop ".repeat(2) + "are quickly assembled.";
    expect(classes(card("> Opening voice.", "", "Text.", "", "> " + long))[1]).toMatch(/^dc-flavor: Example/);
  });
  test("a closing paragraph is still the sign-off, never the kicker", () => {
    const html = card("> Opening voice.", "", "1. **1 AP** Do it.", "", "Only one may be active at a time.");
    expect(html).toContain('<p class="dc-card-signoff"');
    expect(html).not.toContain("dc-kicker");
  });
  test("the kicker is the sticker in the specialty's band colour", () => {
    const read = (f) => readFileSync(new URL(`../styles/${f}`, import.meta.url), "utf8");
    const rule = read("components/cards.css").match(/\.dc-skill-card \.dc-card-inner > p\.dc-kicker \{[^}]*\}/)[0];
    expect(rule).toContain("background: var(--dc-card-kicker-bg);");
    expect(rule).toContain("color: var(--dc-card-kicker-fg);");
    expect(rule).toContain("transform: rotate(-2deg);");
    expect(read("components/specialty-identity.css")).toMatch(/--dc-card-kicker-bg: var\(--spec-band\);\s*--dc-card-kicker-fg: var\(--spec-on-band\);/);
  });
});

describe("neon signs", () => {
  const doc = (...lines) => lines.join("\n");
  const signs = (html) => count(html, /class="dc-neon"/g);
  const count = (html, re) => (html.match(re) ?? []).length;
  /** The word a sign spells: its letters are the glyph paths, so tell signs apart by their width. */
  const widths = (html) => [...html.matchAll(/class="dc-neon-word"[^>]* width="([^"]*)"/g)].map((m) => m[1]);

  test("a chapter opener of a neon chapter hangs the chapter's word above its title", () => {
    const { html } = renderGp(doc("@chapter citizen-file", "", "@page chapter-start", "", "# Citizen File", ""));
    expect(signs(html)).toBe(1);
    expect(html).toMatch(/dc-page-chapter-start"[^>]*><div class="dc-neon"[\s\S]*?<h1>/);
  });

  test("`{.dc-neon-sign}` draws a heading's word in tubes and keeps its text, unseen, in the heading", () => {
    const { html } = renderGp(doc("@section panel .dc-neon-azure", "", "## Hacking {.dc-neon-sign}", "", "Text.", "", "@end-section", ""));
    expect(html).toMatch(/<h2[^>]*class="dc-neon-sign"[^>]*><span class="dc-neon-text">Hacking<\/span><span class="dc-neon-glow" aria-hidden="true"><svg class="dc-neon-word"/);
    expect(signs(html)).toBe(0); // no plate of its own: the heading is the plate
  });

  test("the Dream Master's chapter hangs no sign: its title already says so, and the sign marks the DM among the players' pages", () => {
    expect(signs(renderGp(doc("@chapter dm", "", "@page chapter-start", "", "# Dream Mastery", "")).html)).toBe(0);
  });

  test("the rules and gear chapters hang no sign either", () => {
    expect(signs(renderGp(doc("@chapter rules", "", "@page chapter-start", "", "# Are You Lucid Yet?", "")).html)).toBe(0);
    expect(signs(renderGp(doc("@chapter gear", "", "@page chapter-start", "", "# Gear", "")).html)).toBe(0);
  });

  test("a chapter with no neon word, or a page outside any chapter, gets no sign", () => {
    expect(signs(renderGp(doc("@chapter lore", "", "@page chapter-start", "", "# Lore", "")).html)).toBe(0);
    expect(signs(renderGp(doc("@page chapter-start", "", "# Alone", "")).html)).toBe(0);
  });

  test("the chapter's word does not carry over to a chapter that has none", () => {
    const { html } = renderGp(doc("@chapter citizen-file", "", "@page chapter-start", "", "# A", "", "@chapter lore", "", "@page chapter-start", "", "# B", ""));
    expect(signs(html)).toBe(1);
  });

  test("a specialty's art page hangs no sign", () => {
    const { html } = renderGp(doc("@specialty augmerc", "", "@specialty-art", "", "x", "", "@end-specialty-art", "", "@end-specialty", ""));
    expect(signs(html)).toBe(0);
  });
});

describe("heading fit", () => {
  const fit = (src) => [...renderGp(src).html.matchAll(/<span class="dc-fit" style="([^"]*)">([\s\S]*?)<\/span><\/h/g)]
    .map((m) => ({ text: m[2], ...Object.fromEntries(m[1].split("; ").map((d) => d.replace("--dc-fit-", "").split(": ")).map(([k, v]) => [k, Number(v)])) }));

  test("a section's title carries its width in em, its counts and its longest word's", () => {
    const [t] = fit("@section panel\n\n### Roll the Die!\n\nx\n\n@end-section");
    expect(t).toMatchObject({ text: "Roll the Die!", n: 13, s: 2, "word-n": 4 });
    expect(t.adv).toBeGreaterThan(t["word-adv"] * 2);
  });

  test("h1 and h2 are measured in the title face, h3 and a look class in the display face", () => {
    const at = (h) => fit(`@section panel\n\n${h}\n\nx\n\n@end-section`)[0].adv;
    expect(at("## Mirror")).not.toBe(at("### Mirror"));
    expect(at("## Mirror {.dc-h3}")).toBe(at("### Mirror"));
  });

  test("a .dc-logo heading is measured in the title face at any level", () => {
    const at = (h) => fit(`@section panel\n\n${h}\n\nx\n\n@end-section`)[0].adv;
    expect(at("### Mirror {.dc-logo}")).toBe(at("## Mirror"));
    expect(at("## Mirror {.dc-h3 .dc-logo}")).toBe(at("## Mirror"));
  });

  test("Lixdu's kerning is counted", () => {
    const at = (h) => fit(`@section panel\n\n### ${h}\n\nx\n\n@end-section`)[0].adv;
    expect(at("TO")).toBeLessThan(at("TA"));
  });

  test("a mid-sheet tag and a bill are measured; a plain sub-head, a heading with markup in it or with an unknown character is not", () => {
    expect(fit("@section panel\n\nx\n\n### Fall Damage {.dc-pu-tag}\n\ny\n\n@end-section")).toHaveLength(1);
    expect(fit("@section panel\n\nx\n\n## Hacking {.dc-pu-bill}\n\ny\n\n@end-section")).toHaveLength(1);
    expect(fit("@section panel\n\nx\n\n### Sub\n\ny\n\n@end-section")).toHaveLength(0);
    expect(fit("@columns 2\n\n## In a column\n\nx\n\n@end-columns")).toHaveLength(0);
    expect(fit("@section panel\n\n### A <br> B\n\nx\n\n@end-section")).toHaveLength(0);
    expect(fit("@section panel\n\n### Café\n\nx\n\n@end-section")).toHaveLength(0);
  });

  test("a heading standing on the page, the wall's banner or slip, is measured; a step's chip leaves it alone", () => {
    expect(fit("@page\n\n# Banner\n\n## Slip\n\nx\n\n### Plain slip\n\ny\n\n#### Label").map((t) => t.text)).toEqual(["Banner", "Slip", "Plain slip"]);
    expect(fit("@chapter rules\n\n@page chapter-start\n\n# Opener\n\nlede").map((t) => t.text)).toEqual(["Opener"]);
    expect(fit("## 4. Ideal\n\nx")).toHaveLength(0);
  });
});

describe("the die call", () => {
  const callOf = (src) => [...renderGp(src).html.matchAll(/<p class="dc-die-call">([\s\S]*?)<\/p>/g)].map((m) => m[1]);

  test("a paragraph that is only ROLL THE DIE!, bold or plain, is a die call", () => {
    expect(callOf("**ROLL THE DIE!**")).toEqual([`<strong>${ROLL_HTML}</strong>`]);
    expect(callOf("ROLL THE DIE!")).toEqual([ROLL_HTML]);
    expect(callOf("**ROLL A DIE!**")).toHaveLength(1);
    expect(callOf("Before it.\n\n**ROLL THE DIE!**\n\nAfter it.")).toHaveLength(1);
  });

  test("the words inside a sentence, with other text in the paragraph, in a list, a quote or a heading are not", () => {
    for (const src of [
      "You **ROLL THE DIE!** now.",
      "**ROLL THE DIE!** and then act.",
      "ROLL THE DIE! Then act.",
      "**ROLL THE DIE!** *now*",
      "- **ROLL THE DIE!**",
      "1. **ROLL THE DIE!**",
      "> **ROLL THE DIE!**",
      "## ROLL THE DIE!",
      "`ROLL THE DIE!`",
      "REROLL THE DIE!",
      "**ROLL THE DIE!**\ntwo lines",
    ]) expect(callOf(src), src).toEqual([]);
  });

  test("it is only a marking: the inline mark inside it is the same one as everywhere", () => {
    expect(renderGp("**ROLL THE DIE!**").html).toContain(`<strong>${ROLL_HTML}</strong>`);
  });
});

describe("the entry cost line", () => {
  const cost = (body) => renderGp(`@gear program\n\n#### X\n\n${body}\n\n@end-gear`).html;
  test("a paragraph that is only one bold run gets .dc-entry-cost, in any kind", () => {
    for (const kind of ["", " augment", " drug", " program"]) {
      expect(renderGp(`@gear${kind}\n\n#### X\n\n**2 gp**\n\n@end-gear`).html, kind).toContain('<p class="dc-entry-cost"><strong>2 gp</strong></p>');
    }
  });
  test("a paragraph with a bold run and other text does not", () => {
    for (const body of ["**Bold** then text.", "Text then **bold**.", "**One** and **two**", "*italic*"]) expect(cost(body), body).not.toContain("dc-entry-cost");
  });
  test("a bold die call in an entry is the die call, not its cost line", () => {
    const html = cost("**ROLL THE DIE!**");
    expect(html).not.toContain("dc-entry-cost");
    expect(html).toContain('class="dc-die-call"');
  });
});

describe("polish rules in the stylesheets", () => {
  const css = (f) => readFileSync(new URL(`../styles/${f}`, import.meta.url), "utf8");
  test("an h2 with the h3 look resets title-face word spacing in both layout and fit measurement", () => {
    const heading = css("dc-core.css").match(/h2\.dc-h3 \{[^}]*\}/)[0];
    expect(heading).toContain("word-spacing: normal;");
    expect(heading).toContain("--dc-fit-ws: 0px;");
  });
  test("a ladder's tabs stay inside the box the ladder stands in: its left margin is the 6px they hang by", () => {
    const data = css("components/data.css");
    expect(data).toMatch(/\.dc-ladder \{\s*margin: 8px 0 0 6px;\s*\}/);
    expect(data.match(/\.dc-rung-title \{[^}]*\}/)[0]).toContain("margin: 0 0 -11px -6px;");
  });
  test("a lightbox card's number is yellow, in the title face at its one weight", () => {
    const value = css("components/neon.css").match(/\.dc-lit-value \{[^}]*\}/)[0];
    expect(value).toContain("font-family: var(--font-title);");
    expect(value).toContain("font-weight: 400;");   // Creaturepunk has one weight: no synthesized bold
    expect(value).toContain("color: var(--brand-yellow);");
  });
  test("a warning's rail does not hang below its callout: at a column's foot that part printed at the head of the next column", () => {
    const rail = css("components/callouts.css").match(/\.dc-note\.warning::before,[^{]*\{[^}]*\}/)[0];
    expect(rail).toContain("bottom: 0;");
    expect(rail).not.toMatch(/bottom:\s*-/);
    expect(rail).toContain("transform-origin: 100% 100%;");   // the skew pivots on the foot, so the rail ends level with the box
  });
  test("a # or ## set as the logo and a fiction excerpt's title are one plate: yellow on ink, upright, no outline", () => {
    const plate = css("components/chrome.css").match(/:is\(h1, h2\)\.dc-logo,\s*\.dc-fiction-excerpt > h1 \{[^}]*\}/)[0];
    expect(plate).toContain("color: var(--dc-logo-color);");
    expect(plate).toContain("text-shadow: none;");
    expect(plate).toContain("var(--ink-dark)");
    expect(plate).toContain("box-shadow: 4px 4px 0 var(--shadow-ink);");
    // a bolt in each corner, the plate's own picture: a hexagon head, not the slotted round head of a `##` slip
    expect(plate.match(/var\(--dc-logo-bolt\) (left|right) 5px (top|bottom) 5px \/ 10px 10px no-repeat/g).length).toBe(4);
    const bolt = css("dc-component-defaults.css").match(/--dc-logo-bolt:\s*url\("data:image\/svg\+xml,([^"]*)"\)/)[1];
    expect(bolt).toContain("M5 1.3h10l5 8.7-5 8.7H5L0 10z");   // six sides
    expect(bolt).not.toMatch(/opacity|rgba|gradient/i);          // flat and opaque: a vector with no soft mask
    // a chapter opener tilts its `#` title; a plate is left upright
    expect(css("page-templates.css")).toContain(".dc-page-chapter-start h1:not(.dc-logo, .dc-fiction-excerpt > h1) { transform: rotate(-2deg);");
  });
  test("every rung heading's band is wrapped, whatever the band's spelling or the heading's markup", () => {
    for (const [h, band] of [["### Triumphs (20)", "(20)"], ["### Success (11\u201319)", "(11\u201319)"], ["### **Hard** Choice (6-10)", "(6-10)"], ["### Failure (2--5)", "(2\u20135)"]]) {
      const html = renderGp(["@ladder", "", h, "", "x", "", "@end-ladder"].join("\n")).html;
      expect(html, h).toMatch(/<span class="dc-rung-band">\([^<]*\)<\/span><\/h3>/);
    }
    expect(renderGp("@ladder\n\n### (20)\n\nx\n\n@end-ladder").html).toContain('<span class="dc-rung-band">(20)</span>');
  });
  test("an intro panel keeps with the entry under it; the roll phrase never breaks; a bold row label stays on a line", () => {
    expect(css("components/entries.css")).toMatch(/\.dc-section-panel:has\(\+ \.dc-entry\) \{\s*break-after: avoid;/);
    expect(css("components/cards.css")).toMatch(/\.dc-roll-the-die \{[^}]*white-space: nowrap;/);
    expect(css("dc-core.css")).toMatch(/:is\(td, th\):first-child > strong:first-child \{\s*white-space: nowrap;/);
  });
  test("the specialty catalog shows each card's emblem whole: uncropped, no field behind it, the text wrapping around it", () => {
    const card = css("page-templates.css").match(/\.dc-page-specialty-catalog \.dc-card-grid \.dc-specialty-card \{[^}]*\}/)[0];
    expect(card).toContain("--dc-specialty-card-media-fit: contain;");
    expect(card).toContain("--dc-specialty-card-media-bg: none;");
    expect(card).toMatch(/--dc-specialty-card-media-width: ([\d.]+in);\s*--dc-specialty-card-media-height: \1;/);   // square
    const wrapper = css("components/specialty.css").match(/\.dc-specialty-card \.dc-img-wrapper \{[^}]*\}/)[0];
    expect(wrapper).toContain("float: var(--dc-specialty-card-media-float);");
    expect(wrapper).not.toMatch(/background|clip-path|padding/);   // no frame or mat around the picture
  });
  test("a field label with nothing beside it is the chip alone: no bar, frame or surface", () => {
    const rule = css("components/entries.css").match(/\.dc-field:not\(:has\(> p\)\) \{[^}]*\}/)[0];
    for (const d of ["width: fit-content;", "padding: 0;", "border: 0;", "background: none;", "break-after: avoid;"]) expect(rule).toContain(d);
  });
  test("a skill's opening quote and a requirement note carry no left rail: a drawn quotation mark, and four corner brackets", () => {
    const quote = css("components/cards.css").match(/\.dc-skill-card \.dc-card-inner > p\.dc-flavor \{[^}]*\}/)[0];
    expect(quote).toContain("border-left: 0;");
    expect(quote).toContain("color: var(--dc-accent-ink);");
    expect(quote).toMatch(/background:\s*linear-gradient\(105deg,/);
    expect(quote).not.toContain("transparent");   // every stop opaque: no soft mask in the PDF
    const note = css("components/entries.css").match(/\.dc-field-requires \{[^}]*\}/)[0];
    expect(note).toContain("border: 0;");
    expect(note).toContain("--dc-field-surface: transparent;");
    expect(note.match(/linear-gradient\(var\(--dc-field-accent\), var\(--dc-field-accent\)\)/g).length).toBe(8);   // two arms at each corner
  });
  test("a bleed plate is capped at the content box exactly, so no strip of the wall shows under it", () => {
    expect(css("components/images.css")).toMatch(/img\.gp-bleed \{\s*max-height: var\(--gp-content-h, 100vh\);/);
  });
});

describe("@page inside a specialty", () => {
  // A specialty, its paths and skills run on across an @page: the plugin closes
  // them before the page and re-opens them after it (dcPageScopes).
  const doc = (page, between = "") => [
    "@chapter specialty", "", "@specialty .augmerc .dc-page-wall-4", "",
    "@learning-path", "", "### Path One", "", "@skill", "",
    "#### Skill A", "", "Text A.", "", between, page, "", "#### Skill B", "", "Text B.", "",
    "@end-learning-path", "", "@learning-path", "", "### Path Two", "", "@skill", "",
    "#### Skill C", "", "Text C.", "", "@end-learning-path", "", "@end-specialty", "",
  ].join("\n");

  test("the specialty, its path and its numbering run on across the page", () => {
    const { html, warnings } = renderGp(doc("@page"));
    expect(warnings.filter((w) => w.type === "declared_marker_close_without_open")).toEqual([]);
    expect(html).toContain('<div class="dc-specialty augmerc">');
    expect(html).toMatch(/<div class="dc-learning-path dc-path-block dc-path-cont" data-path-ref="AUG1">\n?<div class="dc-skill-card" name="skill-b">/);
    expect(html).toContain('<span class="dc-tab-tier">AUG1.2</span>');
    expect(html).toContain('data-path-ref="AUG2"');
    expect(html).toContain('<span class="dc-tab-tier">AUG2.1</span>');
    expect(html.match(/class="dc-path-shell"/g)).toHaveLength(2);
    expect(html).not.toContain("dc-skill-cont");
  });

  test("the wall is the page's: a plain @page takes the specialty's, a named one its own", () => {
    const plain = renderGp(doc("@page")).html;
    expect(plain).toMatch(/<div class="page dc-page-wall-4[ "]/);
    expect(plain).not.toMatch(/dc-specialty augmerc dc-page-wall-4 dc-specialty-cont/);
    const named = renderGp(doc("@page wall-2")).html;
    expect(named).toMatch(/<div class="page dc-page-wall-2[ "]/);
    expect(named).not.toMatch(/class="page[^"]*dc-page-wall-4/);
  });

  test("continuation bookkeeping does not leave unstyled classes on tokens", () => {
    const tokens = createGutterpressMarkdown().parse(doc("@page"), {});
    const classes = tokens.flatMap((tok) => (tok.attrGet('class') || '').split(/\s+/));
    expect(classes).not.toContain("dc-specialty-cont");
    expect(classes).not.toContain("dc-skill-cont");
    expect(classes).toContain("dc-path-cont");
  });

  test("a page after sibling skills continues only the current skill", () => {
    const src = [
      "@specialty wirephreak", "@learning-path", "### Path One",
      "@skill", "#### First", "First body.",
      "@skill", "#### Second", "Second body.",
      "@skill", "#### Third", "Third body.",
      "@page", "More of Third.", "@skill", "#### Fourth", "Fourth body.",
      "@end-learning-path", "@end-specialty",
    ].join("\n\n");
    const { html, warnings } = renderGp(src);
    expect(warnings).toEqual([]);
    expect(html.match(/class="dc-learning-path dc-path-block dc-path-cont"/g)).toHaveLength(1);
    expect(html).toContain('<span class="dc-tab-tier">WPH1.4</span>');
    expect(html.match(/dc-skill-card dc-skill-card-cont/g)).toHaveLength(1);
    expect(html).toContain('name="third"');
    expect(html).toContain("More of Third.");
  });

  test("a sibling learning path replaces the previous path before a page", () => {
    const src = [
      "@specialty proxy", "@learning-path", "### Path One",
      "@skill", "#### First", "First body.",
      "@learning-path", "### Path Two", "@skill", "#### Second", "Second body.",
      "@page", "More of Second.", "@skill", "#### Third", "Third body.",
      "@end-learning-path", "@end-specialty",
    ].join("\n\n");
    const { html, warnings } = renderGp(src);
    expect(warnings).toEqual([]);
    expect(html.match(/class="dc-learning-path dc-path-block dc-path-cont"/g)).toHaveLength(1);
    expect(html).toMatch(/dc-path-cont" data-path-ref="PRX2"/);
    expect(html).toContain('<span class="dc-tab-tier">PRX2.2</span>');
    expect(html.match(/dc-skill-card dc-skill-card-cont/g)).toHaveLength(1);
  });

  test("a card the page cuts goes on as a continuation", () => {
    const src = doc("@page").replace("@page\n\n#### Skill B", "@page\n\nMore of A.\n\n#### Skill B");
    const { html } = renderGp(src);
    expect(html).toContain('<div class="dc-skill-card dc-skill-card-cut" name="skill-a">');
    expect(html).toMatch(/<div class="dc-skill-card dc-skill-card-cont" name="skill-a">[\s\S]*?<span class="dc-tab-tier">AUG1\.1<\/span>[\s\S]*?<p>More of A\.<\/p>/);
    expect(html).toContain('<span class="dc-tab-tier">AUG1.2</span>');
  });

  test("an @page outside any specialty opens no continuation", () => {
    const { html } = renderGp("@chapter rules\n\nText.\n\n@page\n\nMore.\n");
    expect(html).not.toMatch(/-cont\b/);
  });

  test("a pinned image is page furniture, never a card's content or sign-off", () => {
    const src = doc("@page").replace("Text B.", "Text B.\n\n![frog](f.png){.gp-pin .gp-bottom}");
    const { html } = renderGp(src);
    expect(html).toMatch(/<p class="dc-img-wrapper"><img src="f\.png" alt="frog" class="gp-pin gp-bottom"><\/p>\n<div class="dc-skill-card" name="skill-b">/);
    expect(html).not.toContain("dc-card-signoff");
  });

  test("an image paragraph that ends a card is not its sign-off", () => {
    const { html } = renderGp("@skill\n\n#### A\n\nText.\n\n![art](a.png)\n");
    expect(html).toContain('<p class="dc-img-wrapper"><img src="a.png" alt="art"></p>');
    expect(html).not.toContain("dc-card-signoff");
  });
});
