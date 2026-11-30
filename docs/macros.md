

The canonical inventory of macros and classes is `../components.yaml`; `../README.md` lists the macros an author reaches for.

### Plugin class naming convention

All classes emitted by `plugin.js` must use the `dc-` prefix
(e.g. `dc-skill-card`, `dc-outcomes-label`). When adding new plugin output,
always check that the emitted class name has a matching CSS rule before shipping.


**Declared markers.** `@definition`, `@faction` (`megacorp`, `cabal`, `cult`, `enforcer`), `@specialty-intro`, `@specialty-art`, `@specialty-card`, `@gear` (`augment`, `treasure`, `vehicle`, `drug`), `@field`, `@toc`, `@lede` and `@block` (`panel`, `slate`, `shard`) are declared in the `markers` table exported by `plugin.js`, so Gutterpress core parses and closes them.

**Section variants.** `section` is declared in `plugin.js` with variant words, not as a wrapper: `@section panel` and `@section flat` are the two general looks (`dc-section-panel`, `dc-section-flat`), `reference`, `lore`, `dm`, `choose` and `challenge` (an obstacle the crew must beat) are panels that say what kind of text they hold (each is `dc-section-panel` plus `dc-section-<word>`, and a word only, with no marker of its own), and `npc`, `fiction`, `walkthrough`, `cards`, `flaws`, `ideals` and `dreams` are the section components below by word. A bare `@section` is core's plain box and this package styles nothing on it. `.dc-avoid-split` keeps a section whole and `.dc-snug` tightens its paragraph and list gaps; both are author classes on the marker line (`@section panel .dc-avoid-split`). The CSS is in `styles/components/section.css` (and `paste-up.css` for the sheet's tags, bills and stickers).

**Location words.** `page` and `chapter` are declared the same way. `@page chapter-start`, `intro`, `credits`, `contents` and `citizen-file` write `dc-page-<word>`; `@chapter rules`, `dm`, `gear`, `lore`, `citizen-file` and `specialty` write `dc-chapter-<word>`. Core adds `@page blank` and `@page full-bleed`. A word on `@chapter` that is not declared stays the chapter's label. A location only sets tokens on the components inside it (`styles/page-templates.css`); it draws nothing of its own.

**Declared section markers.** `@card-grid`, `@citizen-walkthrough`, `@fiction-excerpt`, `@npc-stat`, `@flaws`, `@ideals` and `@dreams` are the section-styled components, declared with `section: true`. Each is a real core `@section` carrying its class (a card-like one also carries `dc-section-panel`), and each is also a word on `@section`: `@npc-stat` is `@section npc`, `@fiction-excerpt` is `@section fiction`, `@citizen-walkthrough` is `@section walkthrough`, `@card-grid` is `@section cards`, and `@flaws`/`@ideals`/`@dreams` keep their names (each is `@section choose` plus its own class). `@npc-stat compact` adds `dc-npc-compact`. The two spellings write the same classes (the word form adds `data-section="<word>"`). `@end-npc-stat` acts as `@end-section`; the section closes at the next `@section`/`@page` like any section, and `@continue` keeps its class. A bare `@section` is core's plain box; `@section panel` and `@section flat` are the general looks. Sections split across pages by default. Modifiers (`.gp-columns-2`, `.dc-snug`, `.dc-avoid-split`) stay author classes: `@card-grid .dc-snug`. See [adding-macros.md](./adding-macros.md#declared-markers-the-default-for-a-plain-wrapper) for how to add one.

**Declared, then transformed.** `@specialty`, `@learning-path` and `@skill` are declared in the same table, so core opens, nests and closes them, and the plugin's core rules rewrite what sits inside each (`dcLearningPaths`, `dcSkillCards`). They nest as specialty > learning path > skill:

- `@specialty augmerc` and `@specialty .augmerc` (or `{.augmerc}`) are the same wrapper. The names are `augmerc`, `proxy`, `streetwarden`, `gutterdruid`, `cybersurgeon`, `wirephreak`, `technosorcerer`, `etherlock`, `dualist` and `generalist`, the specialties `.dc-specialty.<name>` styles.
- Opening a marker that is already open closes it and everything inside it: a second `@skill` closes the first, a second `@learning-path` closes the first path and its skills, a second `@specialty` closes everything. `@end-<name>` closes that marker and what is inside it, so `@end-skill` closes only the skill and `@end-learning-path` closes the path with its skills. `@section`, `@chapter` and `@continue` close all three. `@page` does not: inside a specialty it starts a page and the specialty, its path and the skill run on (the plugin closes them before the page and re-opens them after it, marked `dc-specialty-cont`, `dc-path-cont`), keeping the path's number and the skills' tiers; a card the page cuts continues on the new page as after `@continue`. The wall is the page's: a plain `@page` takes the specialty's, `@page wall-N` its own. A pinned image (`{.gp-pin}`) in a skill is moved out of the cards, so the page frames it. `@page-break` still breaks the page without starting a new one. A closer with nothing open warns (`declared_marker_close_without_open`).
- A skill belongs in a learning path and a path in a specialty. The plugin checks that and reports it in plain words: skills sitting directly in a specialty (one problem per run of them: "This skill (and any right after it) is outside a learning path…"), a learning path or specialty that starts inside a skill. The usual cause is an `@end-learning-path` above the skills it was meant to close.
- Each `####` heading in a skill is its own card, wearing the classes and attributes of the `@skill` line (`@skill {.dc-avoid-split}`). Inside a path a card's tier is `PATHREF.N` unless its heading names one; `data-path-ref` is the enclosing specialty's code (`AUG`, `PRX`, … `PATH` for a specialty without one) and the path's number in it.
- `@continue` inside a skill's card closes the card and opens a continuation card whose tab shows the name and a small drawn triangle. Anywhere else it is core's section continuation.
- `@end-skills` no longer exists, and `@end-skill` no longer closes the learning path around the skill.

**Content components.** `@card`, `@outcome` and `@procedure` are declared the same way, and rules (`dcCards`, `dcOutcomes`, `dcProcedures`) rewrite what sits inside each:

- `@card` is `div.dc-card`. Inside it the first `####` is `.dc-card-heading`, a quote straight after the heading is `.dc-card-pull`, everything else is `.dc-card-body`, and the last quote in the body is tagged `.dc-card-footer`. A card with only a heading has no body. It takes classes, `#id` and `key=value` attributes (`@card .dc-flaws`, `@card {.dc-flaws}`, `@card class=dc-flaws`).
- A two-column pipe table of d20 results is the same ladder, in a skill card or outside one (`dcSkillCards`, `dcLadderTables`): the five standard bands, an ability's own bands (`16-19`, `11-15`, `1-5`, `2-10`, `11+`), labelled bands (`20: Name`, `Name (20)`) or tier words, each row in its band's tier (`parseResultCell`, `tierOfBand`). It is recognised by its first column only; bands that overlap, leave 1-20 or straddle 10/11 are a plain table.
- Raw HTML an author writes (`html_block`, `html_inline`, in a table cell too) is reported as a `raw_html` layout warning on its line, before any rule rewrites the tokens (`rawHtmlWarnings`); comments are not, and `rawHtml: "off"` in the extension's options turns it off. `rawHtmlAllowTags: [br, small, span]` instead permits only the named, reviewed inline tags: `br` is void; `small` and `span` must nest and balance within one inline block. Other tags, block HTML and unbalanced pairs still warn; rendered HTML is unchanged.
- Two adjacent sheets whose widths complete a row (`.dc-half` twice, `.dc-narrow` and `.dc-wide` either way) are wrapped in `div.dc-pu-row` (`dcRows`); a sheet with a width and no partner is a `row_unpaired` warning. There is no row marker.
- A `##` standing on the page that opens with a step number (`## 4. Ideal`) gets its number in `span.dc-step-num`, a chip in the chapter's colour on the page slip (`dcSteps`).
- An example callout that opens with its own heading is labelled by it (`h3.dc-alert-label`), with no default "Example" (`dcCallouts`).
- `@roll-table [die=d20] [label="…"]` wraps a pipe table under a caption with a die chip (`dcRollTables`); its table is never read as a ladder.
- A pipe table with an `HP` column and a `Damage` column gets `.dc-stat-strip` (`dcStatStrips`), wherever it sits.
- `@outcome` is `div.dc-outcomes`, one row per `roll | name | text` line, coloured by position (crit, hit, mixed, miss, fail; a sixth row is a plain hit). `@outcome flush` (or `.dc-flush`) adds `.dc-flush`. The lines can be in one paragraph or several, with or without blank lines around the markers.
- `@procedure` turns each numbered list inside it into the zero-padded step list (`ol.dc-steps`). It has no element of its own, so it adds no wrapper to the HTML. A step can hold a second paragraph or a nested list; they stay inside that step.
- They nest like every declared marker. A `@card`, `@outcome` or `@procedure` written in a skill (even after its card, with no `@end-skill`) is part of that skill's card, so an outcome ladder under a skill's abilities is where it should be. A new one closes the one before it, `@end-<name>` closes it, and `@page`, `@section`, `@chapter` and `@continue` close them all. A closer directly under a list item or a quote is a closer: `@end-card` no longer needs a blank line before it.
- `@callout` and `@dm-note` (below) are declared too, and nest the same way: `@callout`, `@procedure`, `@end-procedure`, `@end-callout` is a callout with a procedure in it. One in a skill stays in the skill's card.
- A `@card` left open at the end of the document closes silently. A `@procedure` or `@outcome` left open gets core's `declared_marker_eof_close` warning, because whatever follows it is read as its steps or its rows. A closer with nothing open warns (`declared_marker_close_without_open`).
- The plugin reports, in plain words with the fix: an `@outcome` line that is not `roll | name | text`, a table, list or heading inside an `@outcome` (they are left out), an `@outcome` with no rows, and a `@procedure` with no numbered list (a bullet list does not count).

**Entry cards, fields and the catalog.** `@gear` is the one item marker: a declared wrapper of a card family (`dc-card dc-entry`), where a bare word picks the kind (`@gear augment`, `treasure`, `vehicle`, `drug`; bare `@gear` is general gear, `dc-gear`). Each kind only sets tokens (`styles/components/entries.css`). It reports an entry with no `####`/`###` name, or with a second one (`validateEntry`), and a word that is not a kind (`unknown_variant`, read as general gear). `@field specs` is the one SPECS box. `@field` is a declared wrapper too (`div.dc-field.dc-field-<variant>`, variants `specs`, `traits`, `equipment`, `effects`, `side-effects`, `requires`, default label per variant, `label="…"` to override, `dcFields`). Its shortcut is the `FIELD_LABELS` table in `plugin.js`: inside an entry card, `@npc-stat` / `@section npc` or `@skill`, a paragraph that opens with a listed bold label (`**SPECS:**`, `**Traits:**`, `**Wirephreak Gear:**`, `**TECHNOENHANCEMENT:**` …) is rewritten to the same markup (`dcFieldLines`). A new label is one line in the table; a new field type is a variant there plus a token-setter rule. `@section catalog` is a panel (`dc-section-panel dc-catalog`) that rules its entries instead of boxing them; `@section weapons`, `explosives` and `armor` are that catalog in one colour and chip label per kind of gear (`dc-section-<word>`: the title, table heads, rail, and the rule over entries and `####` sub-heads).

**Callouts.** `@callout` is a declared wrapper, `div.dc-alert` with the variant's class, and `@dm-note` is its alias with the `dm` variant preset (`@dm-note` is `@callout dm`; `@end-dm-note` closes it). The variant is a bare word: `note`, `warning`, `dm`, `vibe`, `origin`, `location`, `visit`, `example` (the one spelling for a worked example) or `read-aloud` (text the DM reads to the table), as in `@callout vibe` or `@callout .float-right origin label="Image Is Everything"`. A core rule (`dcCallouts`) adds the variant's name as the label (`Dream Master Note` for `dm`) unless `label="…"` is given. No variant is a note.

- `variant=` is no longer accepted: `@callout variant=note` is read as a plain attribute, so the callout would be a note. The plugin reports each one in plain words, on its line: `@callout: no longer takes variant=note; write "@callout note" instead.`
- A bare word that is not a variant (`@callout vibes`) is a note, and core warns (`unknown_variant`).
- `> [!TYPE]` is the one-paragraph form of the same callouts (plus `FLAVOR` and `PULLQUOTE`).

**All shipped macros:**
`@chapter`, `@page`, `@section`, `@end-section`, `@spread`, `@page-break`, `@column-break`, `@specialty`, `@end-specialty`,
`@specialty-intro`, `@end-specialty-intro`, `@specialty-art`, `@end-specialty-art`,
`@specialty-card`, `@end-specialty-card`, `@learning-path`, `@end-learning-path`,
`@skill`, `@end-skill`, `@continue`, `@outcome`, `@end-outcome`,
`@block`, `@end-block`, `@card`, `@end-card`,
`@definition`, `@end-definition`, `@faction`, `@end-faction`,
`@roll-table`, `@end-roll-table`, `@procedure`, `@end-procedure`,
`@callout`, `@end-callout`, `@dm-note`, `@end-dm-note`,
`@toc`, `@end-toc`,
`@gear`, `@end-gear`, `@field`, `@end-field`, `@lede`, `@end-lede`,
`@card-grid`, `@end-card-grid`,
`@citizen-walkthrough`, `@end-citizen-walkthrough`, `@fiction-excerpt`, `@end-fiction-excerpt`,
`@npc-stat`, `@end-npc-stat`, `@flaws`, `@end-flaws`, `@ideals`, `@end-ideals`, `@dreams`, `@end-dreams`

**Retired — not implemented, do not use.** None of these is recognised by the plugin; the marker lines pass through as literal text (or, for a class, render the class with no rule behind it). `components.yaml` has a `status: retired` entry for each, with `replaced_by`.

- `@tabbed` and `@section .dc-tabbed`: write `@section panel` (its first heading prints as the bar).
- `@column-panel`: write `@section panel` with the body in `@columns 2`.
- `@sidebar inset` and `@page .page-sidebar`: write `@callout` for a short aside in the text flow.
- `@sidebar`: write `@callout note .dc-sidebar` (the float is a class on a callout now). `@sidebar-box`: write `@definition` (a `####` heading, `---` and body). `@glossary`: write `@definition` (a run of `#### Term` entries or `**Term** — gloss` paragraphs). `@section aside`: write `@callout`. `@block codex`: write `@section reference` for a look-up panel, or `@block panel` for a small box inside a section. (All retired in 1.6.0.)
- `@section .dc-plain`: write `@section` (a bare section is already plain).
- `.dc-allow-split` is gone from sections and skill cards: both split by default; write `.dc-avoid-split` where one must stay whole.
- `@chapter C.01` followed by `@page intro` (the labelled chapter-opener): open a chapter with `@page chapter-start` and a `# Title`.
- `@chapter-opener`: the same; a chapter opens with `@page chapter-start`.
- `@tape` (removed in 1.2.0: write the raw `<div class="dc-tape">Label</div>`; it can return as a declared marker once core has a self-closing marker, gutterpress#344).
- `@augment`, `@treasure`, `@vehicle`, `@drug`: write `@gear augment`, `@gear treasure`, `@gear vehicle`, `@gear drug`, each closed by `@end-gear`. `@callout gear` and `> [!GEAR]`: write `@field specs` (a `**SPECS:**` paragraph in an entry already is one). (All retired in 1.6.2.)
- `@options-table`: use a pipe table. (`@roll-table` came back in 1.6.0 as a different, neutral random-table component.)
- `@class-entry` / `@end-class-entry` (retired 2026-05-24): write `@section panel` with plain child elements.
- The raw page spellings `@page .page-chapter-start .dc-chapter-start`, `.page-toc`, `.page-credits .dc-credits`, `.page-intro` and `.dc-citizen-file-page`: still render their classes but get no template rules. Write the page word.
