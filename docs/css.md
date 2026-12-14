# How we write CSS

The rules for this package's stylesheets and the look they draw. What exists, and which
sheet and tokens each component has, is `components.yaml` (the design guide's
[Reference](../design-guide/10-reference.md) chapter is written from it). How each
component looks and is used is the design guide. This page is how to write the CSS.
`test/conventions.test.js` and `test/integrity.test.js` enforce most of it.

## The look

- **The page is a wall; components are posters and displays hung on it.** Each has a
  hard edge and visible separation (a hard contact shadow, `--shadow-ink`, plus a soft
  lift, `--shadow-lift`; recessed panels take `--shadow-press`). No soft tints that fade
  into the page, no ambiguous edges.
- **No text is printed on the wall.** Every glyph sits on paper, a panel, a slip, a plate
  or a chip, including free-standing headings and prose. The design guide's explainer
  pages (`@page .dg-doc`) are the one exception.
- **Two surface families.** Paper (white, `--paper-cream`, under all reading text) and
  digital displays (ink-dark or saturated fills with reverse type: bands, tabs, chips,
  badges, the slate block, the Surreal definition). A component picks one.
- **Text reads on white.** A variant's colour is in its rail, frame, title bar and label,
  never a tinted body.
- **Every variant is told apart in grayscale**, by edge geometry, edge weight and label
  treatment, not hue alone. A variant that only recolours another is wrong.
- **80/20.** Tilt, colour hits and grit go on display elements (labels, bands, tabs,
  stamps, banners); body copy, tables, lists and rules text stay level and upright. The
  paste-up register's tags, bills, stickers and plates are its 20%.
- **A chapter re-themes accents, never a variant's identity.** It sets the documented
  accent tokens (`--dc-section-accent`) and leaves `--dc-alert-*`, `--dc-choice-*` and
  `--dc-faction-*` alone.
- **Decisive, not polished.** Flat fills, hard shadows, hard edges. No `text-shadow` on
  display type, tonal gradients on banners, frosted glass or web-2.0 sheen.

| Colour | Means |
|---|---|
| Magenta | Display punch only, never a category |
| HUD blue | A rule or a thing to look up |
| Cyan neon on ink | The Dream Master only |
| Hazard yellow + ink | Danger, a choice you must make |
| Blood, rust, crimson | Harm, cost, a binding ruling |
| Violet, amethyst | Lore, dreams, the arcane |
| Fungi green | Organic, toxic, the living city |

## Print

- **Profile CGATS21_CRPC1, TAC 240%** (the profile enforces it). Keep each token within
  dE ~4 of its print and colours that must differ ≥ 8 apart after conversion.
  `python3 scripts/measure-palette-crpc1.py` measures them as the build does; write its
  figure in the token's comment and on the palette chapter's swatch
  ([print-colour-audit.md](./print-colour-audit.md)).
- **Author colours in sRGB hex.** The PDF carries sRGB; `oklch` only as the interpolation
  space of a `color-mix()`. Keep neutrals exactly neutral so `--ink` prints on black alone.
- **Small text, labels and hairlines in `--ink`** (or a one-ink tint). Hairlines ≥ 1pt.
- **Contrast** ≥ 4.5:1 for body, ≥ 3:1 for large text; reversed type semibold, on solid
  fills only.
- **Type floor 10pt for every glyph** (`--fs-floor`). Every `font-size` is a `--fs-*`
  token; below 13pt levels differ by face, caps or weight, not size.
- **Text is opaque, and no `filter` on an element that holds text** (it prints as a
  picture). Translucent shadows and tints are fine.
- **Images and wall tiles at 300 DPI.**
- **A box stays inside its page's top and foot.** The PDF cuts whatever rises above the
  top of the page's text area, or drops below its foot, and prints the piece on the page
  before or after. A tilt turns about the top corner it would lift (`transform-origin`),
  and a box that can open a page has no negative top margin there.

## Files and layers

`package.json`'s `gutterpress.styles` is the load order; no sheet imports another.
Gutterpress wraps the package in `@layer ext.gp-dimm-city`; a book's own sheets are
unlayered and beat the package at any specificity, so a book needs no `!important` and
no layer. Inside the package, `dc-fonts.css` declares the sublayers once:

```css
@layer dc.tokens, dc.base, dc.components, dc.templates, dc.pages;
```

| Layer | Files | Owns |
|---|---|---|
| `dc.tokens` | `dc-palette.css`, `dc-identity.css`, `dc-component-defaults.css` | Every `:root` token |
| `dc.base` | `dc-core.css` | `html`/`body`, element resets, headings |
| `dc.components` | `components/*.css` | Every `.dc-*` component and its variants |
| `dc.templates` | `page-templates.css` | `.page.*` layouts; what the page and chapter words change |
| `dc.pages` | `page-rules.css` | Every `@page` rule, named page and margin box |
| unlayered | `dc-fonts.css` (first), `dc-native.css` (last) | `@font-face` and the layer statement; native-print fixes that must beat every sublayer |

## Rules

- **Tokens flow down.** Only `dc.tokens` declares on `:root`; everything else reads
  `var(--token)`. A book changes the look by setting tokens in its own sheet, scoped by
  context (`#ch-x .dc-y`, `.page.dc-page-z .dc-y`), never with a bare `.dc-*` rule.
- **One owner per selector.** A `.dc-alert` rule lives in `callouts.css`, an `@page` rule
  in `page-rules.css`. Two rules fighting for one property is a bug: give one of them the
  property. Never `!important`, and never move a sheet out of its layer.
- **A base class plus thin variants.** The base owns structure, spacing, type and break
  behaviour. A variant sets the base's few public tokens (surface, accent, foreground,
  label); a direct property only for a truly one-off value. Visually related components
  (`.dc-skill-card`, `.dc-path-shell`, `.dc-specialty-card`) are not one family.
- **Tokens are a small public API.** One for each decision that recurs or that a book
  should tune; not one per padding and margin. No 1:1 aliases. A fallback matches its
  token's value.
- **Nothing styles a bare `.section`.** A plain `@section` is core's box; chrome lives on a
  variant class (`.dc-section-panel`, …).
- **Locations set tokens only.** A rule keyed on a page or chapter word declares custom
  properties on a component, never `background`, `padding`, `clip-path` or a
  pseudo-element.
- **No column layout.** Columns are core's `@columns N`. The package sets only
  `--gp-column-gap` (at `:root`) and `--gp-column-rule` (on `.dc-column-rule`).
- **Breaks.** Whether a box may split is a token (`--dc-section-break-inside`,
  `--dc-skill-card-break-inside`, …); `.dc-avoid-split` sets it, and no rule gives a
  section, skill card or faction `break-inside: avoid` directly. Pair `break-*` with the
  legacy `page-break-*`. Use `break-before: page` (not `always`) inside columns.
  Pagination that holds for any book (orphans, headings kept with what follows) is the
  package's; a rule for one book's content goes in that book's sheet.
- **Markdown-friendly selectors.** Target the structure markdown already writes
  (`.dc-npc-stat > h4`, `:first-of-type`, `:has()`). A class on an element only where
  position cannot tell two roles apart; raw HTML only where markdown cannot write the
  structure.
- **Names.** Classes `.dc-kebab-case`; tokens `--<scope>-<role>` (`--dc-card-tab-bg`,
  `--brand-magenta`). Page, section and chapter looks are declared words
  (`@section panel`, `@page chapter-start`), never utility classes.
- **Units.** `pt` or `in` for page geometry and type; `px` for component borders and
  padding; `em` only for spacing that scales with its own text.

## Before you commit a visual change

Build the design guide and look at the spreads it touches:

- Is the reading order obvious in five seconds, and the chaos on display elements only?
- Does each component read as one surface family, and each variant in grayscale?
- Would it hold printed a little darker than the screen?
- Is any page under about 40% full, or a one- to three-line continuation, without a
  design reason? Fix that in the package first and in the book's breaks second.
