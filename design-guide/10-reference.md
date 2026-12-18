<!-- Written by scripts/reference.mjs from components.yaml. Edit the catalog, then run `bun run reference`. -->

@chapter #ch-reference .reference .dg-guide ch="10"

@page .dg-doc

Chapter 10 {.dg-kicker}

# Reference

Every live entry in the package's `components.yaml`: the markers, the classes you can add, and the tokens each component exposes. The chapters before this one show each in use. {.dg-lede}

## Markers

| Marker | You write |
|---|---|
| `@callout` | `@callout [note\|warning\|dm\|vibe\|origin\|location\|visit\|example\|read-aloud] label="…" … @end-callout` |
| `@dm-note` | `@dm-note label="…" … @end-dm-note` |
| `@definition` | `` @definition … @end-definition  (a term, a run of `#### Term` entries as a glossary, or `#### heading` / `---` / body) `` |
| `@definition lucid` | `@definition lucid #### Lucid … @end-definition` |
| `@definition surreal` | `@definition surreal #### Surreal … @end-definition` |
| `@procedure` | `@procedure … 1. step … @end-procedure` |
| `@block` | `` @block panel\|slate\|shard label="Title" … @end-block  (`.dc-panel` class form works too) `` |
| `@roll-table` | `@roll-table [die=d20] [label="…"] / \| Roll \| Result \| table with the author's own equal bands (1-4, 5-8, …) … @end-roll-table` |
| `@card lightbox` | `@card lightbox .dc-neon-azure / #### BODY TAX: 2 / body … @end-card` |
| `@card` | `@card / #### Heading / > pull quote / body / > footer … @end-card` |
| `@flaws` `@ideals` `@dreams` `@section flaws` `@section ideals` `@section dreams` | `@flaws \| @ideals \| @dreams … @end-flaws \| @end-ideals \| @end-dreams  (or @section flaws \| ideals \| dreams)` |
| `@gear` | `@gear [augment\|treasure\|vehicle\|drug] #### Name … @end-gear  (a @gear after a @gear closes the first)` |
| `@gear augment` | `@gear augment #### Name … @end-gear` |
| `@gear treasure` | `@gear treasure #### Name … @end-gear` |
| `@gear vehicle` | `@gear vehicle #### Name … @end-gear` |
| `@gear drug` | `@gear drug #### Name … @end-gear` |
| `@gear program` | `@gear program / #### Name / > tagline / **1 AP. ATTACK PROGRAM, 2 SesHP** / what it does … @end-gear` |
| `@field` | `@field [specs\|traits\|equipment\|effects\|side-effects\|requires] label="…" … @end-field  (or, inside a card, a paragraph that opens with **Label:**)` |
| `@lede` | `@lede … @end-lede` |
| `@toc` | `@toc … @end-toc  (also authored as raw <div class="dc-toc">)` |
| `@outcome` | `@outcome [flush] / 20 \| Triumph \| text / 11–19 \| Success \| text / 6–10 \| Hard Choice \| text / 2–5 \| Failure \| text / 1 \| Catastrophe \| text … @end-outcome, or any two-column pipe table whose first column holds a d20 result on every row (any headers, any order), in a skill card or outside one: the five standard bands 20, 11-19, 6-10, 2-5, 1, or an ability's own set (six bands, 16-19 over 11-15, 1-5, 2-10, 11+), a band with a label ("20: Total Wholeness", "20 – Triumph", "Triumph (20)", "On 11–19") or a tier's word alone ("Success"); each row takes the colour of the tier its band falls in, and a label is the row's name. Bands that overlap, leave 1-20 or straddle 10/11 stay a table; @roll-table is never a ladder. When every row's name is or contains a tier word (Success, Failure, Tough Choice, "Ramp success"…), the names colour the rows instead of their order, so a two-row Success/Failure check reads green then red; otherwise rows take the ladder's colours by position` |
| `@ladder` | `@ladder / ### Triumphs (20) / text / ### Success (11–19) / text / ### Hard Choice (6-10) / text / ### Failure (2-5) / text / ### Catastrophe (1) / text … @end-ladder  (headings are the author's own words; only the band at the end is read; a hyphen, an en dash or -- all work)` |
| `@specialty` | `@specialty augmerc\|proxy\|streetwarden\|gutterdruid\|cybersurgeon\|wirephreak\|technosorcerer\|etherlock\|dualist\|generalist (or .augmerc, {.augmerc}) … @end-specialty` |
| `@specialty-intro` | `@specialty-intro … @end-specialty-intro` |
| `@specialty-art` | `@specialty-art … @end-specialty-art` |
| `@specialty-card` | `@specialty-card … @end-specialty-card  (data-position=odd\|even alternates per card)` |
| `@learning-path` | `@learning-path / ### Title / > subtitle / - Skill A / - Skill B … @end-learning-path` |
| `@skill` | `@skill [id=…] [{.dc-avoid-split}] / #### Name \| Tier / > flavor / 1. **N AP** *Ability:* text / ##### Sub-header / > closing line … @end-skill` |
| `@card-grid` `@section cards` | `@card-grid / @columns 2 / @specialty … / @end-columns / @end-card-grid  (or @section cards)` |
| `@citizen-walkthrough` `@section walkthrough` | `@citizen-walkthrough [@columns 2 … @end-columns] … @end-citizen-walkthrough  (or @section walkthrough)` |
| `@page citizen-file` | `@page citizen-file` |
| `@page specialty-catalog` | `@page specialty-catalog  ## title  @card-grid @columns 2 … ten @specialty / @specialty-card (Dualist fifth, Generalist last) … @end-columns @end-card-grid` |
| `@fiction-excerpt` `@section fiction` | `@fiction-excerpt … @end-fiction-excerpt  (or @section fiction)` |
| `@npc-stat` `@section npc` | `@npc-stat [compact] [### bar] [@columns 2 … @end-columns] … @end-npc-stat  (or @section npc)` |
| `@page chapter-start` | `@page chapter-start` |
| `@page wall-2` `@page wall-4` `@page wall-6` `@page wall-7` `@page wall-10` `@page wall-11` `@page wall-14` | `` @page wall-4   (or `.dc-page-wall-4` beside another page word: @page chapter-start .dc-page-wall-4) `` |
| `@page credits` | `@page credits` |
| `@page contents` | `@page contents` |
| `@page intro` | `@page intro` |
| `@chapter rules` | `@chapter rules #id ch="N"` |
| `@chapter lore` | `@chapter lore #id ch="N"` |
| `@chapter dm` | `@chapter dm #id ch="N"` |
| `@chapter gear` | `@chapter gear #id ch="N"` |
| `@chapter citizen-file` | `@chapter citizen-file #id ch="N"` |
| `@chapter specialty` | `@chapter specialty #id ch="N"` |
| `@section panel` | `@section panel … @end-section  (or @section .dc-section-panel)` |
| `@section catalog` | `@section catalog ## Title … @columns 2 @gear augment … @end-columns @end-section` |
| `@section weapons` | `@section weapons ### Title … tables, entries, #### sub-heads … @end-section` |
| `@section explosives` | `@section explosives ### Title … tables, entries, #### sub-heads … @end-section` |
| `@section armor` | `@section armor ### Title … tables, entries, #### sub-heads … @end-section` |
| `@section flat` | `@section flat … @end-section  (or @section .dc-section-flat)` |
| `@section reference` | `@section reference … @end-section  (a table or list to look up: prices, conditions, a menu of options)` |
| `@section challenge` | `@section challenge / ### Title / description, options (####), @outcome … @end-section  (one obstacle the crew must beat: a chase leg, a heist beat, a trap)` |
| `@section lore` | `@section lore … @end-section  (setting and world text)` |
| `@section district` | `@section district .dc-neon-pink … @end-section  (a place: a district, a venue)` |
| `@section dm` | `@section dm … @end-section  (advice for the Dream Master, behind the screen)` |
| `@section choose` | `@section choose … @end-section  (a pick-one choice the player writes on the Citizen File)` |
| `@faction` | `@faction [megacorp\|cabal\|cult\|enforcer] [label="…"] / #### Name / fields and prose … @end-faction` |

## Classes you can add

| Class | Effect |
|---|---|
| `.dc-neon-sign` | Draw a heading's word as a neon sign, in tubes, at the heading's own size. |
| `.dc-flush` | Run a tape, stat block, sticker chain, pull quote or outcome ladder edge to edge, with no side margin. |
| `.dc-chevron` | Set a heading as a deep-magenta chevron banner (an h1 under @page intro, credits or contents already is one). |
| `.dc-spray` | Set a heading as a stencil tag: a stepped overspray edge and a dashed stencil line. |
| `.dc-logo` | Set a heading or a line like the CREATUREPUNK logo: yellow Creaturepunk caps, on an ink plate for a # or ##, with an ink outline for anything smaller. |
| `.dc-spec-tweak` `.dc-no-top` | Set a heading as a Spec Tweak title, sized to one line; .dc-no-top drops its top margin. |
| `.dc-avoid-split` | Keep this section, skill card, faction or creature on one page: it moves to the next page rather than splitting. |
| `.dc-snug` | Tighten the space under paragraphs and list items in this section or page, for one that overflows by a line or two. |
| `.dc-column-rule` | Draw a hairline between the columns of this run; runs have none by default. |
| `.dc-half` `.dc-narrow` `.dc-wide` | A sheet's width in a row: half, narrow (38%) or wide (62%); two adjacent sheets whose widths complete a row sit side by side. |
| `.dc-pu-cont` | A paste-up sheet that carries on from the one before it: a clean top, no title tag. |
| `.dc-pu-bill` `.dc-pu-bill-mid` | A ## that shouts: cream display type on ink at twice h1 (1.5x with .dc-pu-bill-mid). |
| `.dc-pu-tag` | A sub-head pasted on mid-sheet as a tag, like the sheet's own title. |
| `.dc-pu-plate` | A framed print pasted on the wall: a cream frame, a hard shadow, a tilt. |
| `.dc-pu-cutout` | A cut-out pinned to the wall: transparent art, tilted. |
| `.dc-h3` `.dc-h4` `.dc-h5` `.dc-h6` | Give a heading, or a paragraph, the look of a lower level without changing its place in the outline. |
| `.dc-img-float-left` `.dc-img-float-right` | Float an image to one side at 44% of the column, text wrapping beside it (core's .gp-left and .gp-right do the same). |
| `.dc-sidebar` | Float a callout to the right at about a third of the width, body text wrapping on its left. |
| `.dc-no-title` | Hide a faction or creature card's name plate from screen readers, for a page that already names the record. |

## Classes and HTML you write

| Component | You write |
|---|---|
| block-variants | `@block panel \| slate \| shard` |
| tape | `<div class="dc-tape">…</div>  (add dc-flush to run edge to edge)` |
| classtag | `raw <span class="dc-classtag <specialty>">` |
| tag | `raw <span class="dc-tag">` |
| human-callout | `raw <div class="dc-sidebar"><div class="dc-human-callout">…  (NPC sidebar)` |
| at-a-glance-card | `@columns 3 / raw <div class="dc-at-a-glance-card"> × 3 / @end-columns` |
| stat-block | `raw <div class="dc-stat [dc-flush]"> with .dc-stat-head, .dc-stat-grid cells and .dc-stat-line` |
| full-page | `@page .dc-full-page  (core's @page full-bleed gets the same geometry and named page)` |

## Tokens by component

Reset any of these in a book's own sheet, at `:root` or at a chapter id. Defaults live in the package's `styles/dc-component-defaults.css`.

| Component | Tokens |
|---|---|
| alert | `--dc-alert-bg` `--dc-alert-border` `--dc-alert-fg` `--dc-alert-label-color` `--dc-alert-border-width` `--dc-alert-label-size` `--dc-alert-body-size` `--dc-alert-label-weight` `--dc-alert-label-spacing` `--dc-alert-label-margin` `--dc-alert-margin-top` `--dc-alert-shape` `--dc-alert-frame` `--dc-alert-frame-width` `--dc-alert-overflow` `--dc-alert-label-bg` `--dc-alert-label-pad` |
| flavor | `--dc-flavor-accent` `--dc-flavor-accent-width` `--dc-flavor-color` `--dc-flavor-bg` |
| pullquote | `--dc-pullquote-accent` `--dc-pullquote-bg` |
| definition | `--dc-definition-block-surface` `--dc-definition-block-accent` `--dc-definition-block-accent-width` `--dc-definition-block-shape` `--dc-definition-block-fg` `--dc-definition-block-term` `--dc-definition-block-style` `--dc-definition-block-frame` `--dc-definition-block-rule-bottom` `--dc-definition-block-pad` |
| definition-lucid | `--dc-definition-block-surface` `--dc-definition-block-accent` `--dc-definition-block-shape` `--dc-definition-block-frame` `--dc-definition-block-style` `--dc-definition-block-pad` |
| definition-surreal | `--dc-definition-block-surface` `--dc-definition-block-accent` `--dc-definition-block-shape` `--dc-definition-block-fg` `--dc-definition-block-term` `--dc-definition-block-frame` `--dc-definition-block-style` `--dc-definition-block-pad` |
| procedure | `--dc-steps-accent` `--dc-steps-surface` |
| block | `--dc-block-bg` `--dc-block-fg` `--dc-block-accent` `--dc-block-title-bg` `--dc-block-title-fg` `--dc-block-title-rule` `--dc-block-tag` `--dc-block-tag-edge` |
| roll-table | `--dc-roll-table-accent` `--dc-roll-table-surface` `--dc-roll-table-head-bg` |
| neon-sign-heading | `--dc-neon` `--dc-neon-core` `--dc-neon-ring-1` `--dc-neon-ring-2` |
| card-lightbox | `--dc-neon` `--dc-neon-core` |
| card | `--dc-card-shape` `--dc-choice-accent` `--dc-choice-surface` `--dc-choice-tint` `--dc-choice-kind` `--dc-choice-edge` `--dc-choice-band` `--dc-choice-rail` |
| card-variants | `--dc-choice-accent` `--dc-choice-surface` `--dc-choice-tint` `--dc-choice-kind` `--dc-choice-edge` `--dc-choice-band` `--dc-choice-rail` `--dc-card-shape` |
| gear | `--dc-entry-accent` `--dc-entry-ink` `--dc-entry-surface` `--dc-entry-rail` `--dc-entry-rule` `--dc-entry-kind` `--dc-entry-art-width` `--dc-entry-shape` `--dc-entry-radius` `--dc-entry-ornament` `--dc-entry-orn-inset` `--dc-entry-orn-bg` `--dc-entry-orn-border` `--dc-entry-orn-clip` `--dc-entry-orn-z` `--dc-entry-frame` `--dc-entry-badge-bg` `--dc-entry-badge-fg` `--dc-entry-badge-shape` `--dc-entry-badge-radius` |
| augment | `--dc-entry-accent` `--dc-entry-ink` `--dc-entry-surface` `--dc-entry-rail` `--dc-entry-rule` `--dc-entry-kind` `--dc-entry-shape` `--dc-entry-ornament` `--dc-entry-orn-inset` `--dc-entry-orn-bg` `--dc-entry-orn-border` `--dc-entry-orn-clip` `--dc-entry-orn-z` `--dc-entry-frame` `--dc-entry-badge-bg` `--dc-entry-badge-fg` `--dc-entry-badge-shape` |
| treasure | `--dc-entry-accent` `--dc-entry-ink` `--dc-entry-surface` `--dc-entry-rail` `--dc-entry-rule` `--dc-entry-kind` `--dc-entry-shape` `--dc-entry-ornament` `--dc-entry-orn-inset` `--dc-entry-orn-bg` `--dc-entry-orn-border` `--dc-entry-orn-clip` `--dc-entry-orn-z` `--dc-entry-frame` `--dc-entry-badge-bg` `--dc-entry-badge-fg` `--dc-entry-badge-shape` |
| vehicle | `--dc-entry-accent` `--dc-entry-ink` `--dc-entry-surface` `--dc-entry-rail` `--dc-entry-rule` `--dc-entry-kind` `--dc-entry-shape` `--dc-entry-ornament` `--dc-entry-orn-inset` `--dc-entry-orn-bg` `--dc-entry-orn-border` `--dc-entry-orn-clip` `--dc-entry-orn-z` `--dc-entry-frame` `--dc-entry-badge-bg` `--dc-entry-badge-fg` `--dc-entry-badge-shape` |
| drug | `--dc-entry-accent` `--dc-entry-ink` `--dc-entry-surface` `--dc-entry-rail` `--dc-entry-rule` `--dc-entry-kind` `--dc-entry-shape` `--dc-entry-ornament` `--dc-entry-orn-inset` `--dc-entry-orn-bg` `--dc-entry-orn-border` `--dc-entry-orn-clip` `--dc-entry-orn-z` `--dc-entry-frame` `--dc-entry-badge-bg` `--dc-entry-badge-fg` `--dc-entry-badge-shape` |
| program | `--dc-entry-accent` `--dc-entry-ink` `--dc-entry-surface` `--dc-entry-rail` `--dc-entry-rule` `--dc-entry-kind` `--dc-entry-shape` `--dc-entry-ornament` `--dc-entry-orn-inset` `--dc-entry-orn-bg` `--dc-entry-orn-border` `--dc-entry-orn-clip` `--dc-entry-orn-z` `--dc-entry-frame` `--dc-entry-badge-bg` `--dc-entry-badge-fg` `--dc-entry-badge-shape` |
| field | `--dc-field-accent` `--dc-field-surface` `--dc-field-fg` `--dc-field-label-fg` `--dc-field-edge-width` `--dc-field-edge-style` |
| lede | `--dc-intro-bg` `--dc-intro-accent` `--dc-intro-color` `--dc-intro-size` `--dc-intro-weight` `--dc-intro-style` `--dc-intro-rail` `--dc-intro-ring` `--dc-intro-shape` `--dc-intro-ink` |
| tape | `--dc-tape-bg` `--dc-tape-border` `--dc-tape-color` `--dc-tape-shape` |
| outcome | `--dc-outcomes-surface` `--dc-outcomes-border` `--dc-outcomes-inner-border` `--dc-outcomes-divider` `--dc-outcomes-label-bg` `--dc-outcomes-label-color` `--dc-outcome-key-color` `--dc-outcome-name-color` `--dc-outcome-name-opacity` `--dc-outcome-key-col` |
| ladder | `--dc-outcomes-surface` `--dc-outcomes-border` `--dc-outcomes-inner-border` `--dc-outcome-key-color` |
| specialty | `--spec-accent` `--spec-mid` `--spec-dark` `--spec-band` `--spec-on-band` `--spec-chip-bg` `--spec-chip-fg` `--spec-chip-edge` `--dc-skill-tab-shape` `--dc-skill-body-shape` `--dc-path-title-shape` `--dc-path-shell-clip` `--dc-specialty-intro-title-shape` `--dc-specialty-intro-clip` |
| specialty-intro | `--dc-specialty-intro-bg` `--dc-specialty-intro-title-bg` `--dc-specialty-intro-title-color` `--dc-specialty-intro-h3-color` `--dc-band-rule` `--dc-band-rule-h` `--dc-band-tick` `--dc-band-tick-style` `--dc-band-tick-w` `--dc-band-rule-skew` `--dc-band-rule-bleed` `--dc-band-facet` `--dc-band-facet-width` `--dc-band-facet-clip` `--dc-band-rim` `--dc-band-reg` |
| specialty-card | `--dc-specialty-card-bg` `--dc-specialty-card-accent` `--dc-specialty-card-fg` `--dc-specialty-card-media-height` `--dc-specialty-card-media-width` `--dc-specialty-card-title-align` `--dc-specialty-card-band-bg` `--dc-specialty-card-band-fg` `--dc-specialty-card-band-shape` `--dc-specialty-card-shell-shape` `--dc-specialty-card-pad-x` `--dc-specialty-card-title-color` `--dc-specialty-card-media-float` `--dc-specialty-card-media-float-even` `--dc-specialty-card-media-margin` `--dc-specialty-card-media-margin-even` `--dc-specialty-card-media-fit` `--dc-specialty-card-media-bg` `--dc-specialty-card-media-wrap` `--dc-specialty-card-tagline-display` `--dc-specialty-card-name-size` |
| learning-path | `--dc-path-title-bg` `--dc-path-title-color` `--dc-path-code-bg` `--dc-path-code-fg` `--dc-path-chip-bg` `--dc-path-chip-fg` `--dc-path-chip-edge` `--dc-path-note-rail` `--dc-band-rule` `--dc-band-rule-h` `--dc-band-tick` `--dc-band-tick-style` `--dc-band-tick-w` `--dc-band-rule-skew` `--dc-band-rule-bleed` `--dc-band-facet` `--dc-band-facet-width` `--dc-band-facet-clip` `--dc-band-rim` `--dc-band-reg` `--dc-path-accent` `--dc-path-shell-padding-top` `--dc-path-shell-padding-bottom` `--dc-arrow-color` |
| skill | `--dc-card-accent` `--dc-card-surface` `--dc-card-tab-bg` `--dc-card-tab-title-color` `--dc-bolt` `--dc-bolt-face` `--dc-bolt-size` `--dc-skill-foot-bolt-left` `--dc-skill-foot-bolt-bottom` `--dc-card-gap` `--dc-card-tab-shadow` `--dc-tier-bg` `--dc-tier-fg` `--dc-tier-edge` `--dc-skill-card-break-inside` `--dc-card-kicker-bg` `--dc-card-kicker-fg` |
| ap-chip | `--dc-ap-bg` `--dc-ap-fg` `--dc-ap-border` |
| roll-the-die | `--dc-accent-ink` |
| die-call | `--dc-die-call-bg` `--dc-die-call-fg` |
| page-specialty-catalog | `--dc-card-grid-display` `--dc-card-grid-item-display` `--dc-card-grid-gap` `--dc-card-grid-item-span` `--dc-card-grid-row` `--dc-card-grid-row-wide` |
| fiction-excerpt | `--dc-fiction-bg` `--dc-fiction-cavity` `--dc-fiction-title-size` `--dc-fiction-hole` `--dc-fiction-shape` `--dc-fiction-line-height` `--dc-fiction-art-float` `--dc-fiction-art-width` `--dc-fiction-art-outline` `--dc-fiction-art-shadow` |
| npc-stat | `--dc-npc-stat-primary` `--dc-npc-stat-secondary` `--dc-npc-stat-label-color` `--dc-npc-stat-rule` `--dc-npc-stat-rule-width` `--dc-npc-stat-break-inside` |
| npc-stat-compact | `--dc-npc-stat-primary` `--dc-npc-stat-secondary` `--dc-npc-stat-rule` |
| page-chapter-start | `--dc-page-title-ink` `--dc-page-slip-bg` `--dc-page-slip-ink` `--dc-page-slip-edge` `--dc-page-slip-shadow` `--dc-page-slip-bolt` `--dc-page-slip-bolt-face` `--dc-page-slip-bolt-size` `--dc-page-slip-gap` `--dc-page-slip-foot` `--dc-page-sheet-pad` `--dc-heading-gap` |
| page-credits | `--dc-intro-gap` `--dc-section-gap` `--dc-section-grow` `--dc-section-drop` `--dc-credits-art-height` |
| page-contents | `--dc-toc-rail-y` `--dc-toc-rail-x` `--dc-toc-shadow` `--dc-toc-badge` `--dc-intro-gap` |
| page-intro | `--dc-intro-gap` `--dc-chevron-bg` `--dc-section-accent` `--dc-section-drop` |
| chapter-rules | `--dc-section-accent` |
| chapter-lore | `--dc-section-accent` `--dc-section-bg` |
| chapter-dm | `--dc-section-accent` |
| chapter-gear | `--dc-section-accent` |
| chapter-citizen-file | `--dc-section-accent` |
| chapter-specialty | `--dc-section-accent` |
| chevron | `--dc-chevron-bg` `--dc-chevron-color` `--dc-chevron-font-size` |
| spray | `--dc-spray-bg` `--dc-spray-color` `--dc-spray-stencil` |
| logo | `--dc-logo-color` `--dc-logo-outline` `--dc-logo-outline-width` `--dc-logo-bolt` |
| classtag | `--dc-classtag-color` |
| tag | `--dc-tag-bg` `--dc-tag-fg` `--dc-tag-border` |
| at-a-glance-card | `--dc-at-a-glance-accent` `--dc-at-a-glance-value` |
| avoid-split | `--dc-section-break-inside` `--dc-section-edge` `--dc-npc-stat-break-inside` `--dc-skill-card-break-inside` `--dc-faction-break-inside` |
| snug | `--dc-flow-gap` `--dc-td-pad-y` `--dc-th-pad-y` |
| column-rule | `--gp-column-rule` |
| paste-up-width | `--dc-pu-row-cols` `--dc-pu-pair-gap` |
| paste-up-continuation | `--dc-pu-band` |
| section-panel | `--dc-section-bg` `--dc-section-accent` `--dc-section-surface` `--dc-section-shadow` `--dc-section-clip` `--dc-section-cut-tl` `--dc-section-cut-br` `--dc-section-cut-bl` `--dc-section-rail` `--dc-section-gap` `--dc-section-edge` `--dc-section-break-inside` `--dc-section-measure` `--dc-section-pad-top` `--dc-section-pad-right` `--dc-section-pad-bottom` `--dc-section-pad-left` `--dc-section-bar-mix` `--dc-section-bar-tone` `--dc-section-bar-fg` `--dc-section-bar-rule` `--dc-section-bar-rule-sub` `--dc-section-flag` `--dc-section-shadow-y` `--dc-section-ink-mix` `--dc-section-ink-tone` `--dc-section-top` |
| section-catalog | `--dc-entry-surface` `--dc-entry-rail` `--dc-entry-rule` `--dc-catalog-break-inside` |
| section-weapons | `--dc-section-accent` `--dc-section-bar-mix` `--dc-section-bar-fg` `--dc-section-tab` `--dc-section-tab-bg` |
| section-explosives | `--dc-section-accent` `--dc-section-bar-mix` `--dc-section-bar-fg` `--dc-section-tab` `--dc-section-tab-bg` |
| section-armor | `--dc-section-accent` `--dc-section-bar-mix` `--dc-section-bar-fg` `--dc-section-tab` `--dc-section-tab-bg` |
| section-flat | `--dc-section-bg` `--dc-section-accent` `--dc-section-drop` `--dc-section-gap` `--dc-section-grow` `--dc-section-pad-top` `--dc-section-pad-right` `--dc-section-pad-bottom` `--dc-section-pad-left` |
| section-reference | `--dc-section-accent` `--dc-section-bg` `--dc-section-clip` `--dc-section-rail` `--dc-section-pad-top` `--dc-section-pad-bottom` `--dc-section-pad-left` `--dc-section-pad-right` |
| section-challenge | `--dc-section-accent` `--dc-section-bar-tone` `--dc-section-bar-fg` `--dc-section-bar-rule` `--dc-section-bar-rule-sub` `--dc-section-rail` `--dc-section-flag` |
| section-lore | `--dc-section-accent` `--dc-section-bg` `--dc-section-clip` `--dc-section-rail` |
| section-district | `--dc-neon` `--dc-neon-core` |
| section-dm | `--dc-section-accent` `--dc-section-top` `--dc-dm-sign` |
| section-choose | `--dc-section-bg` `--dc-section-accent` `--dc-section-tab` `--dc-section-tab-bg` `--dc-section-tab-fg` |
| faction | `--dc-faction-accent` `--dc-faction-badge-fg` `--dc-faction-break-inside` `--dc-faction-shape` `--dc-faction-surface` `--dc-faction-band` `--dc-faction-band-height` `--dc-faction-pad-bottom` `--dc-faction-badge-shape` `--dc-faction-title` `--dc-faction-title-bg` `--dc-faction-title-pad` |
| stat-strip | `--dc-stat-strip-accent` `--dc-stat-strip-value` |
