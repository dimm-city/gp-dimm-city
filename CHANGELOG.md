# Changelog

All notable changes to gp-dimm-city are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/) and the project uses
[Semantic Versioning](https://semver.org/). The release workflow refuses to
cut a version that has no `## [X.Y.Z]` heading below.

## [Unreleased]

### Added

- **`.dc-no-title` on `@faction` and `@npc-stat`.** For a page that already names the
  record (an `h1`): the card's name plate is drawn as before and carries
  `aria-hidden="true"`, so a screen reader does not meet the name twice. Without the
  class nothing changes. (#159)

### Changed

- **The outcome ladder is a table to a screen reader.** `.dc-outcomes` (from `@outcome`,
  a table of the five bands, a skill card's ladder) has `role="table"` and
  `aria-label="Outcomes"`; its head bar and each row are `role="row"`, the head's cells
  `role="columnheader"`, the key and text `role="cell"`, and a label bar that only says
  "Outcomes" is `aria-hidden`. No change to the look or the PDF. A host that added these
  roles itself no longer needs to. (#158)

## [1.10.7] - 2026-12-15

### Fixed

- **No stray marks at the foot of a page.** The first skill card after an `@page` inside
  a learning path started 4px above the page, and a tilted `.dc-pu-plate` or
  `.dc-pu-cutout` that opened a page lifted a corner above it. The PDF printed each piece
  at the foot of the page before: a dark line under the folio, or a sliver of the
  picture's frame. The card now starts on the page's top edge, and the pictures turn
  about their top corner, so one side hangs a little lower than it did.

## [1.10.6] - 2026-12-06

### Changed

- **Needs Gutterpress 0.11.26 or later** (was 0.11.22), in `engines.gutterpress`
  and the README. The package is 67 MB with its 300 DPI walls, and Gutterpress
  before 0.11.26 refuses an npm plugin over 50 MB.
  The stylesheets' fallback sheet size for Gutterpress before 0.11.23
  (`var(--gp-page-width, 8.625in)`, `var(--gp-page-height, 11.25in)`) is gone.
- **One inventory.** `components.yaml` is the list of what an author can write. The
  design guide's Reference chapter is written from it (`bun run reference`; a test
  fails while the two differ). `docs/macros.md` and
  `docs/components-and-palette-reference.md` are gone.
- **One CSS page.** `docs/constitution.md`, `docs/css-architecture.md` and
  `docs/css-components.md` are merged into the short [docs/css.md](docs/css.md).
  The palette check no longer reads the constitution's copy of the CMYK figures;
  the token comments and the palette chapter keep theirs.
- **Wrappers are tokens.** The alert, paste-up row and spacer, ladder rung, card
  heading, pull and body, and the learning path's shell and subtitle are built as
  markdown-it tokens, not HTML strings. Output is the same except one line break
  after a `> [!TYPE]` alert's opening `<div>`, as `@callout` already had.

### Fixed

- **Page continuations track the current skill and learning path.** Opening a
  sibling scope now replaces the previous one, matching Gutterpress's automatic
  closing behavior. A later `@page` no longer emits closing markers for scopes
  already closed or adds an empty duplicate learning-path wrapper. Card content
  and continuation numbering are retained.
- **Internal continuation bookkeeping does not become unstyled classes.**
  Specialty and skill continuation origins stay on tokens after their temporary
  class hooks are removed. The unused district class is also removed; the
  existing lore and neon styles remain.
- **An H2 with the H3 look keeps H3 word spacing.** `h2.dc-h3` resets both the
  title face's word spacing and the heading-fit space token, so correcting an
  outline's heading levels does not widen its printed label.

### Removed

- **The package's own warnings.** Raw HTML is now reported by Gutterpress (finding code
  `raw_html`), which a book turns off with `checks: { raw_html: off }` and skips a reviewed
  line or table of with a `gp-check-disable` comment. The `rawHtml` and
  `rawHtmlAllowTags` options are gone. A paste-up sheet with a width and no partner still
  prints full width, but is no longer reported (`row_unpaired`).
- **Walls 1, 3, 5, 8, 9, 12 and 13.** `@page wall-1`, `wall-3`, `wall-5`,
  `wall-8`, `wall-9`, `wall-12` and `wall-13` (and their `.dc-page-wall-N`
  classes, named pages and tiles in `images/`) are gone. The shipped walls are
  2, 4, 6, 7, 10, 11 and 14. The scripts that draw the retired walls stay in
  `scripts/` (`python3 scripts/draw-walls.py stone-rubble circuit moss techlab
  bazaar`), but `scripts/wall-tiles.py` writes CSS only for the shipped ones.
  A book that names a retired wall falls back to the brick; move it to 2, 4 or 6.
- **The design guide snapshot** (`test/__snapshots__/`, 444 KB) and
  `npm run test:update-snapshot`. Each chapter is now checked to close every
  element it opens; what each component writes is asserted in `test/plugin.test.js`.
- **A committed Python cache file** (`scripts/__pycache__/`), now ignored.
- **Retired entries in `components.yaml`.** The catalog lists only what an author can
  write; the 41 tombstones, and the `replaced_by` field, are gone. None of these
  spellings has worked since the release that retired it. What to write instead:
  - `@tabbed`, `@section .dc-tabbed`, `@class-entry`: `@section panel`.
    `@column-panel`: `@section panel` with the body in `@columns 2`.
  - `@section .dc-plain`: `@section`. `@section aside`, `@sidebar inset`: `@callout`.
  - `@sidebar`: `@callout note .dc-sidebar`. `@sidebar-box`, `@glossary`: `@definition`.
  - `@block codex`: `@section reference`, or `@block panel` inside a section.
  - `.dc-allow-split`: nothing; sections and skill cards split by default
    (`.dc-avoid-split` keeps one whole).
  - `@chapter-opener`, and `@chapter C.01` then `@page intro`: `@page chapter-start`.
  - `@row`, `@row-wide`, `@row-narrow`: a width on each sheet (`.dc-half` twice, or
    `.dc-narrow` with `.dc-wide`).
  - `@augment`, `@treasure`, `@vehicle`, `@drug`: `@gear augment` (and so on).
    `@callout gear`, `> [!GEAR]`: `@field specs`.
  - `@options-table`: a pipe table. `@tape`: `<div class="dc-tape">Label</div>`.

## [1.10.5] - 2026-11-24

### Fixed

- **A roll ladder's tabs stay inside the page.** Each rung's tab hangs 6px off
  its plate's left edge. On a `@ladder` standing straight on a page that put
  the tabs 6px outside the page's content box: the page's clip cut their left
  border off, and on a page that also carried pinned art (where the page does
  not clip) the build stopped with "content outside the page content box".
  The ladder now keeps that 6px as its own left margin, so the tabs are whole
  and inside the page everywhere. A ladder's plates are 6px narrower.

## [1.10.4] - 2026-11-24

### Changed

- **The specialty catalog shows each emblem whole.** On `@page specialty-catalog`
  a card's picture was cropped to a 0.7in strip across the card, which no
  emblem survived. It is now 1.45in square under the name band, uncropped, with
  no frame or field, and the tagline and pitch wrap around it. All ten cards
  carry the same size; Dualist and Generalist still close each page full width.
  The spread is still two pages, five cards on each. A book whose emblems are
  round sets `--dc-specialty-card-media-wrap: circle(50%)` on the page and the
  pitch follows the circle.
- **Specialty card tokens.** New: `--dc-specialty-card-media-fit` (`cover`;
  `contain` shows the whole picture), `-media-bg` (the field behind it),
  `-media-wrap` (the outline the text wraps to) and `-tagline-display`
  (`flow-root` stops the tagline's rule at the picture). Gone with the framed portrait:
  `--dc-specialty-card-display`, `-media-order`, `-media-shape`, `-media-mat`,
  `--dc-card-grid-media-wide` and each specialty's `--spec-media-shape`.

- **A lightbox card's number is yellow, in the Creaturepunk face.** The number
  that ends a `@card lightbox` title (a price, a tax, a level) was set in the
  title's face and the tube's pale core. It is now the graffiti caps in
  `--brand-yellow` on the ink head, on every lightbox card, whatever its hue.
- **A logo plate is bolted at its four corners.** Each corner of the plate
  (a `#` or `##` written `{.dc-logo}`, a fiction excerpt's title) carries a
  hexagon bolt head with a socket, in the logo's yellow. It is the plate's own
  hardware: the grey slotted heads stay on a `##` slip, a skill card and a
  sign. Token `--dc-logo-bolt` (an inline SVG; `none` takes the bolts off).
- **A fiction excerpt's title is the logo plate.** A story's `#` title was a
  tilted line of chapter-coloured type on the page. It is now the plate the
  logo headings use: logo yellow on ink with a hard shadow, upright and
  centred, at `--dc-fiction-title-size`. The plate is the package's now, not a
  book's: a `#` or `##` written `{.dc-logo}` is one wherever it stands, with no
  outline (on ink it only thickened the letters). A smaller heading or a
  paragraph set as the logo keeps the outlined look.
- **A quote that closes a skill is its kicker.** Write a skill's last line as
  a quote (`> You don't need an opening. You make one.`) and it prints as the
  street-line sticker at the card's foot, in the specialty's band colour with
  the band's own type colour, not the sheet's yellow. The quote that opens the
  card is still its flavor line. Only a short quote (120 characters or under)
  that truly ends the card is one: a quote with anything after it, a long
  closing example and a closing paragraph (the sign-off) are unchanged. Tokens
  `--dc-card-kicker-bg` / `-fg`.
- **A skill's opening quote and its requirement note lose their left rails.**
  Both were one more box with a rail down the left, like every sheet and
  callout. The quote (`>` at the top of a `@skill`) now opens with a heavy
  quotation mark in the specialty's colour and is set in the specialty's
  text-safe ink, with no rail or field. A requirement (`**Requires:**`,
  `**Wirephreak Gear:**`, `**Cybersurgeon Instruments:**`) is held in four
  corner brackets, with no rail and no grey bar. A flavor line anywhere else is
  unchanged.
- **A field label with nothing beside it is the chip alone.** A bold label
  on a line of its own in a card (`**TECHNOENHANCEMENT:**`) drew a full-width
  grey bar holding one word. It is now the chip, as wide as its word, with no
  bar, frame or surface, and it still stays with the block it heads.
- **The rules chapter's opener hangs no neon sign.** The RULES sign above the
  opener's title is gone, as the Dream Master's and the gear chapter's were
  (owner, 2026-11-24). Only a Citizen File opener whose title stands straight
  on the page still hangs one.
- **One text inset and one gap for sheets.** Text starts 0.15in clear of the
  rail in every kind of sheet: the padding was measured from the box edge with
  the rail inside it, which left 7pt beside a panel's rail and 6pt beside a
  reference or lore sheet's. And every box that stands on a page beside a
  sheet keeps the sheets' spacing (the band above, the foot below): a Dream
  Master or choose sheet, a callout, a ladder, a lit card and a column run
  stood 6pt to 20pt from their neighbours, depending on the pair.
- **Callouts and ledes carry no bolt heads.** Every callout register and the
  lede had a bolt head in each top corner, beside a label, a rail and a frame:
  on a one-line note the hardware was louder than the line. Bolts stay on what
  is bolted to the wall (a skill card, a sign plate, a `##` slip). A callout is
  told by its silhouette, edge and label, as before.
- **`--dc-section-measure` holds every full-width text block.** The token
  capped the prose of a sheet only. It now also holds a skill card's text and
  ability rows, a path banner's, a specialty intro's, a fiction excerpt's and a
  lede's, so a book that sets it (`.chapter { --dc-section-measure: 5.6in; }`)
  gets one line length everywhere: at 12pt a 7in line runs 95 characters or
  more, and 5.6in is about 72. Unset (the default) nothing changes; tables and
  text in columns are never capped.
- **The contents page uses the chapters' own colours.** A chapter's number
  was a neon plate in its sign's tube colour (pink, chrome, orange, cyan,
  yellow), which matched nothing a reader sees while turning pages. It is now
  the chapter's coupon: the chip at the foot of every page of that chapter, in
  the same colour, caps and ink edge. Page numbers take the chapter's colour,
  the row rules are neutral, and an entry under a chapter gets a page number
  too. An entry that links to a specialty opens with a swatch of that
  specialty's colour.
- **One yellow sticker to a sheet.** On a paste-up sheet every closing bold
  line and every bold line before a heading was a tilted yellow sticker: a
  spread of four sheets carried five, and none read as emphasis. Only the line
  that closes a sheet is a sticker now. A line mid-sheet and the closing line
  of a sheet in a row are the tear-off strip (a dotted rule, the line in bold,
  the sheet's accent stub), and `**Line.** {.dc-strip}` makes any closing line
  the strip where a page still holds two.
- **A lit card's value is the largest thing on it.** The number in a
  lightbox card's heading (`#### BODY TAX: 2`) is set half as large again as
  the title beside it. It was the title's own size, the smallest thing on a
  card read for that number.
- **A reference or lore sheet takes its chapter's colour.** `@section
  reference` was HUD blue and `@section lore` violet in every chapter, so a
  rust rules chapter carried pale-blue and violet sheets beside its own. A
  reference sheet's pale band and table head are now a 30% tint of the
  chapter's colour, and a lore sheet's deep bar and rule the chapter's colour
  over ink (violet only in a `@chapter lore`). Each kind is still told apart by
  its silhouette: the ruled pale band and small cuts, the torn top and long
  slashes. A sub-head inside a sheet prints in the sheet's own ink, not the
  base teal. `dm` sheets and catalog kinds are unchanged.
- **Sub-heads are set in the label face.** `####`, `#####` and `######`
  (and the `.dc-h4` to `.dc-h6` looks) print in bold Tomorrow caps, not Lixdu.
  Lixdu's wide caps suit a bar's few words at 14pt and up; at 10 to 12pt in a
  text column its K, W, M and Y were hard to tell apart ("BLACK PILL",
  "SYSCHK"), and a wide black sub-head weighed as much as the tag above it. A
  `###` that is a sheet's tag stays in Lixdu whatever look class it carries.
- **A program's cost is the AP chip.** A `@gear program` cost line that opens
  with an AP cost (`**1 AP. ATTACK PROGRAM, 2 SesHP**`) shows it as the chip a
  specialty ability shows (grey for 0 AP), followed by the kind of program. It
  was a boxed text label, a second way of writing the same thing.
- **The » between a learning path's chain chips takes the specialty's colour.**
  It was the package's red on every specialty, which clashed with the green,
  blue and cyan bands.
- **Running text is no longer hyphenated.** Body text is set ragged right, so
  automatic hyphenation only broke words ("ta-ble", "me-ters", "opti-mization")
  without evening the lines. Words now wrap whole; a soft hyphen typed in the
  source still breaks. Lines re-wrap, so a tightly fitted page can move by a line.

### Fixed

- **A warning at a column's foot no longer leaves a yellow triangle at the top
  of the next column.** The hazard rail's own box reached 24px under its
  callout so the slanted stripes left no gap. When the callout was the last
  thing in a column, that overhang was laid out at the head of the next
  column and printed there. The rail now ends level with the callout's foot
  (its skew pivots there) and is raised only at the top.
- **A bleed plate covers its sheet to the foot.** `{.gp-bleed}` art stopped 4px
  short of the page, so a strip of the wall and street showed under it (1.10.3,
  on Gutterpress 0.11.26 and later). It is capped at the content box exactly.

## [1.10.3] - 2026-11-22

Paste-up becomes part of the package proper, gear sections get a kind each,
and the styles say where a reader is and what they are reading.

### Semantic styles

- **`@chapter dm` and `@chapter gear`.** The Dream Master's chapter (ink) and
  the armory (amber) are places of their own, not two more rust rules
  chapters. A chapter's colour is every plain panel's tag and rail, its opener
  and its footer chip; a section's kind (reference, lore, dm, catalog) keeps
  its own colour and silhouette in any chapter.
- **A specialty's pages carry chapter 2's chip.** A specialty block has no
  `.page` of its own, so its pages showed the default magenta chip (chapter
  1's colour). `scripts/wall-tiles.py` gives a block's children the wall's
  chapter twin.
- **One roll-result look.** Every two-column table of d20 results is the
  outcome ladder: an ability's own bands (16-19 over 11-15, 1-5, 2-10, 11+),
  labelled bands ("20: Total Wholeness", "Triumph (20)") and tier words
  ("Success") included, each row in its band's tier colour. Bands that
  overlap or straddle 10/11 stay a table; `@roll-table` is never a ladder.
- **Semantic tier colours.** The outcome ladder and its rungs read as a
  traffic light, best to worst: Triumph deep green (`--neon-civic-ring-1`),
  Success green (`--neon-civic`), Hard Choice yellow (`--brand-yellow`),
  Failure red (`--blood`), Catastrophe black (`--ink-dark`). Each tier has its
  own lightness, so they part in grayscale; the light tiers carry ink text,
  and every chip clears 5.1:1.
- **Steps.** A `##` standing on the page that opens with a step number
  (`## 4. Ideal`) has its number set as a chip in the chapter's colour, so a
  procedure's steps read as one sequence.
- **Examples.** An example that opens with its own heading is labelled by it,
  with no default "Example" tag beside it.

### Added

- **`@callout read-aloud`: text the Dream Master reads to the table.** A
  speech bubble with a tail at its foot: an amber rail and chip, body-size
  upright type. A long one splits across pages.
- **`@section challenge`: an obstacle the crew must beat.** A chase leg, a
  heist beat, a trap, as one sheet: a 2pt ink frame, a brand-yellow rail, its
  title on an ink tag in yellow Creaturepunk caps at the `##` size, and each
  option's sub-head under an ink rule. A long one splits between whole
  paragraphs and list items. Snippet `section-challenge`.
- **Each specialty's wall carries its own marks.** Drawn at the page's
  scale so they read across a spread, each on a random stream of its own so
  the wall underneath is unchanged, and no two kinds made alike:
  Cybersurgeon (wall 10): blood as impacts, an artery's pulsed arc, a cough
  of mist and drips run to the floor, gentian violet slung in a ropey arc, a
  copper green sprayed to a speckle, bleach patches, scalpel scratches in
  rows, and vomit, its bloody handprint now a paw print (no one in Dimm City
  has hands);
  Streetwarden (13): claw rakes, muddy paw trails, scratched trail signs,
  ivy and moss in the cracks;
  Gutterdruid (9): root fractures, ivy, five kinds of fungus, claw gouges,
  slime trails ending in slugs and seeping damp;
  Wirephreak (8): glitch bands, pixel corruption in the boards' own colours,
  drilled holes, stencilled reticles, tape and sticker tracking markers;
  Technosorcerer (12): circuit traces scorched into the plaster, branching
  discharge burns, shards of plaster and brick slipped out of place, and
  scrawled invented code;
  Etherlock (11): stone and plates bowed toward the rifts, occult circles cut
  into the stone, violet burns and stains, ash (the candle wax drawn for it
  in beta.13 is taken out).
  Augmerc's wall (7) is unchanged.
- **Wall 14, Proxy's (`@page wall-14`, `.dc-page-wall-14`).** Wall 6's setts,
  two tiles wide, with burned invented sigils, ritual knife cuts, soot rings
  and scorches, and cracks radiating from impact points
  (`scripts/wall-proxy.py`, drawn from `images/wall-6.png`). Wall 6 is used
  well beyond the Proxy chapter, so its marks get a wall of their own;
  anchored to the sheet, so a spread's two pages show the tile's two halves
  and meet at the spine. A book moves Proxy to it by naming
  `.dc-page-wall-14`.
- **Walls 12 and 13 (`@page wall-12`, `wall-13`).** Drawn like walls 7 to 11,
  18in x 12in tiles anchored to the sheet:
  12, a technosorcerer's lab (`scripts/wall-techlab.py`): spalled plaster
  with conduit, a breaker panel, a pegboard of tools, caged amber bulbs and
  teal LED strips with their light baked in, circuit-sigil diagrams in an
  invented glyph script, shelves of jars, candles and a skull;
  13, a bazaar's back wall (`scripts/wall-bazaar.py`): seven different stalls
  under patched, faded awnings, bulb strings, hanging goods, crates and sacks
  along the foot, peeling posters and signs in an invented glyph script.

- **Walls 9, 10 and 11 (`@page wall-9` … `wall-11`, `.dc-page-wall-9` …).**
  Drawn like walls 7 and 8 (no photograph), each an 18in x 12in tile anchored
  to the sheet, so a spread shows no repeat:
  9, moss and fungus on stone (`scripts/wall-moss.py`): coursed rubble in
  lime mortar under moss, lichen, bracket fungi, mushrooms, mould, damp
  streaks, roots and creepers;
  10, a dingy operating room (`scripts/wall-surgery.py`): small clinical
  tiles gone grey and yellow, cracked and missing, with blood spatter,
  cast-off, runs caught on the grout, a dragged hand, and filth;
  11, into the aether (`scripts/wall-aether.py`): stone and riveted metal
  torn by rifts that twist the wall and pull it in as shrinking shards.
  Wall numbers now take two digits.

- **Wall 7, rusted steel plate (`@page wall-7`, `.dc-page-wall-7`).** Riveted
  steel plates in a running bond under rust patches and streaks, battered:
  dents, bullet holes (singly and in bursts, rust bleeding from them),
  glancing hits, torch cuts in the steel's heat colours, scorches and claw
  marks. Drawn by `scripts/wall-metal.py` (no photograph), a 17.5in x 15in
  tile, so a spread shows no repeat. Its plate grid is anchored to the sheet
  and a right page carries on from the left page, so a spread is one
  continuous wall.
- **Wall 8, circuits set into the wall (`@page wall-8`, `.dc-page-wall-8`).**
  A grey render, pored, patched and hairline-cracked, with a few printed
  circuit boards set into it at random, each in a recess hacked out of the
  render (a broken edge, a shadow inside, cracks running out, grime washed
  down below). The boards: traces routed at 0/45/90 degrees, pads, vias and
  chip footprints under aged solder mask, cracked and chipped, corners broken
  off with traces dangling from the break, mask peeled to bare glass-epoxy
  and tarnished, verdigrised copper, burn marks. Drawn by
  `scripts/wall-circuit.py` (no photograph). Anchored to the sheet as wall 7
  is, so a board the spine cuts carries on across the spread.
- **`{.dc-logo}`: the CREATUREPUNK logo look.** Any heading, or a line of
  text, in yellow Creaturepunk caps with an ink outline (`## Gutter Rats
  {.dc-logo}`). The outline is sixteen hard text shadows, not
  `-webkit-text-stroke`: Chromium prints stroked text in a Type 3 font, which
  the PDF/X preserve-text split cannot keep, while the shadows leave the text
  live in its TrueType font. Tokens: `--dc-logo-color` (`--brand-yellow`),
  `--dc-logo-outline` (`--ink`), `--dc-logo-outline-width` (0.05em). The
  plugin measures a `.dc-logo` heading in Creaturepunk at any level, so its
  one-line fit is right. The design guide shows it under *The logo look*
  (Typography) and lists it in the reference.

- **Creaturepunk, a feral display face.** Caps scrawled with a brush: stroke
  ends that hook like talons, spiked stem tops, fangs under the bars, a
  sloppy hand (each letter tilts and sits a little off the baseline, joins
  overshoot, edges are chewed), and on some letters claw rakes, bite marks
  with fang punctures, or drips. A-Z, 0-9, common punctuation and "…";
  lowercase maps to the caps. `font-family: 'Creaturepunk'` (declared in
  `dc-fonts.css`). Licensed CC BY 4.0
  (`fonts/creaturepunk/LICENSE.txt`). `Creaturepunk.ttf` is the source: edit
  it in `docs/creaturepunk-font-demo.html`, which, served locally, loads the
  file, lets you drag outline points and set side bearings with the whole
  specimen redrawing live, and downloads the edited `.ttf`. The generator in
  `source-art/creaturepunk/` stays as the deterministic reset: it rebuilds
  the same `.ttf` every time, overwriting hand edits.

- **Gear sections by kind: `@section weapons`, `explosives`, `armor`.** The
  catalog in one colour and one chip label per kind of gear, so firearms,
  grenades and armor read as one system and each is told at a glance, in
  grayscale too: weapons in blood (WEAPONS), explosives in hazard yellow with
  ink type (EXPLOSIVES), armor in slate steel (PROTECTION). The colour is the
  title, every table's head row, the rail, and the 3pt rule over each entry
  inside (in place of the entry kind's own) and over a `####` sub-head, set
  like an entry's name. Snippets `section-weapons`, `section-explosives`,
  `section-armor`.

- **Neon signs (prototype; not yet in the constitution).** The city's own
  signage, placed by the plugin with no new markup: a sign spelling the
  chapter's word hangs above the title banner of a Rules, Dream Master or Gear
  opener, and one spelling the specialty hangs on each specialty's art page.
  A small `--ink` plate, bolted at two corners, carries the word as four
  stacked layers of SVG paths (outer ring, inner ring, tube, pale core) with
  round joins: the letters are Tomorrow's capitals as path data
  (`scripts/neon-glyphs.py` writes them into `plugin.js`), because stroked
  text prints as a Type 3 font, which the PDF/X build flattens to an image; one letter of each sign is a dead grey tube, and the Dream Master's
  sign is lit only at its D and M. Tube colours are the `--neon-*` ladders in
  `dc-palette.css` (orange, cyan, yellow, hot pink, fungi, civic green,
  chrome, azure), each the colour the press prints, so the PDF matches print.
  An opener's sign takes no flow height; nothing else on the page moves.
  `styles/components/neon.css`; the plan and soft proof are
  `docs/plans/2026-11-11-neon-signage.md` and `proofs/neon/`.
- **Lit plates and lightboxes.** Neon for words that must stay live text: an
  ink plate with the text in the tube's pale core and the tube drawn round its
  edge as stepped, opaque inset rings (no blur, prints as vector). Each takes
  a `.dc-neon-<hue>` class on its marker line (orange, cyan, yellow, pink,
  fungi, civic, chrome, azure, or `off`, a dead tube in grey glass). None
  changes an element's height.
  - **`@card lightbox`**: a white face in a lit frame (ink on both sides of
    the tube), the title a lit plate, and a number that ends the title
    (`#### BODY TAX: 2`) lit in a window at the plate's right end. Snippet
    `card-lightbox`.
  - **`@section district`**: a place's lore sheet with a lit name tag.
    Snippet `section-district`.
  - **`.dc-lit` on any sheet**: its tag is a lit plate, its sub-heads take a
    tube bar and the hue's dark ring, and its tables' head rows are lit.
  - **`{.dc-neon-sign}` on a heading**: its word drawn as a neon sign, in
    tubes, at the heading's own size (a paste-up bill's ink is the plate). The
    text stays in the page, unseen, for search and links. Snippet
    `neon-sign-heading`.
  - **Programs** have a lit azure PROGRAM strip.
  - **The contents**: a chapter line that ends with its chapter's word
    (`{.dc-toc-rules}`) has its number lit in that chapter's tube colour.
  - **Visit callouts**: their stamp is lit in civic green. A location keeps
    the origin's paper stamp, so the two read as a pair.
- **Grimy streets, one to contrast each wall.** The ground strip under a wall
  page is one of three streets: setts (`images/ground.png`, also under the
  plain brick), bonded flagstones (`ground-flags.png`) or cracked asphalt
  (`ground-asphalt.png`), each wall paired with one that contrasts with it
  (walls 1 and 4 flagstones, 2 and 6 asphalt, 3 and 5 setts). All three are
  grimed in the book's flat, drawn look: ragged stains in two tones, soot
  pooled at the wall's foot, grit and chips, a ragged gutter. Nothing to
  write: the wall a page names picks its street. `scripts/wall-tiles.py
  --grounds` redraws them. (1.10.3-alpha.2 had a street of each wall's own
  stone, `ground-1.png` … `ground-5.png`; it read as the wall carrying on.)
- **A warning on raw HTML.** Every HTML tag written into the markdown is
  reported on its line (`raw_html`), in a table cell too: the package cannot
  check it, and a tag left open styles everything after it (a
  `<small>…<small>` in one ladder row set the rest of the Field Guide small).
  HTML comments are not reported. `rawHtml: "off"` in the extension's options
  turns it off; the design guide does, since its specimen stages are HTML.

### Changed

- **An outcome is coloured by its names when every row names a tier.** A
  two-row Success/Failure check reads green then red, and "Ramp success" /
  "Ramp failure" rows read by their words; any other set keeps the ladder's
  colours by position.
- **Gear inside a creature is drawn flat.** A `@gear` in an `@npc-stat` is a
  ruled part of the stat block, not a card in a box.
- **A bleed plate is one page.** `{.gp-bleed}` art taller than the page stops
  at the content box and is cropped to fill it, so no strip of it prints alone
  on the next page.
- **A long creature dossier breaks between its parts.** One creature with gear
  entries or `#####` sub-sections may run past a page; it now breaks before a
  gear entry or a sub-section, never inside a paragraph, list or entry.
- **A box's title keeps one line when it nearly does.** A paste-up sheet's
  tag (and a mid-sheet `.dc-pu-tag`), a bill and the Dream Master booth's
  head that would wrap by a little are set up to 15% smaller (`--fs-fit`,
  0.85) to stay on one line; one that needs more wraps at its own size, as
  before. ROLL THE DIE!, DIMM CITY IS ALIVE, TIME AND MOVEMENT and most of the
  Monoverse and rules tags now sit on one line. CSS cannot measure text, so
  the plugin writes each title's width in em on a `span.dc-fit` (`dcHeadingFit`,
  from the heading fonts' advances, Lixdu's kerning and the ink of
  Creaturepunk's slanted last letter; `scripts/heading-metrics.py` writes the
  table into `plugin.js`), and `dc-core.css` sizes it against its box: every
  panel and flat section is now a size container (`container-type:
  inline-size`), each title kind names its measure in `cqi`, and every
  letter-spacing on a heading is told to the fit (`--dc-fit-ls`). Nothing runs
  in the page, so the preview and the PDF agree. In a row a tag keeps the
  width it had (the whole room, not 88%).
- **The wall's own headings keep one line when they nearly do.** The same
  rule now holds for a page's `#` banner (the chapter opener's included), its
  `##` and `###` slips and a fiction excerpt's title. Their box is not a
  section, so each heading is its own size container and fits its own text
  width: in a page, in a column and inside the banner's padding, which clears
  its cut end. The page is never made a container (containment would move what
  is pinned to it). A word wider than its slip, which ran off the slip, is now
  set smaller. In the Field Guide, WHAT DO YOU DREAM OF DOING? (chapter 2)
  sits on one line at 97%; every other page of chapters 0 to 5 prints as
  before. A step's slip (`## 4. Ideal`) holds a chip and keeps its size.
- **The Dream Master's chapter hangs no neon sign.** Its opener's DREAM MASTER
  sign repeated the title (DREAM MASTERY); the sign marks the Dream Master's
  sheets among the players' pages, so the chapter that is all the Dream
  Master's hangs none, opener or booth (owner, 2026-11-13).
- **The gear chapter's opener hangs no neon sign.** Its GEAR sign repeated
  the title (…and Gear), so it is gone; Rules and Citizen File openers keep
  theirs (owner, 2026-11-13).
- **The stone walls (1 to 6) are grim.** They were clean, calm ash stone; now
  they are Dimm City's: dim, dirty, damp and dangerous. One shared pass,
  `scripts/wall_grime.py`, weathers all six with each wall's joint mask, so
  they read as one city: soot and grime packed in the joints and run down
  from the ledges, washed down the faces and heavier toward the foot; damp
  streaks, dark wet patches, darker rising damp under a wavy tide mark and
  tide-ringed leaks; black and green mould, a slimy algal film, small shelf
  fungi and caps in the joints; soot blooms, scorches, a flame's lick and
  grease stains; chipped arrises, cracks, bullet pocks singly and in bursts;
  four sets of three or four claw gouges torn into the stone, at their own
  spacing and lengths (a shadowed wall and a lit lip, a dirty floor, a blunt
  torn bite and a long drag out to torn tines, broken where they cross a
  joint, flakes and grit spilled along them; some fresh, some old and filled
  with dirt, dried blood dragged down one or two); scratched tallies and
  glyphs; and specks and spatters of dried blood, so most pages show some,
  grim, not gory. The light end is dulled and each wall averages #9d9990,
  as the brick now does, still lighter than walls 7 to 13. The tile is
  placed from the text area's corner, so the text area is the same rectangle
  of it on every page: big dark marks are toned down there, and some of each
  kind of damage sits in the side margins, where every page shows it. The
  tiles grow from 6in to about 9in x 12in (the same stones and block sizes),
  so a page shows no mark twice; each is an exact palette with entries kept
  for the blood and the greens, every colour well under the 240% ink limit
  (205% at most).

- **The brick is grim too.** `images/brick-wall.png` was the brick line
  drawing multiplied into `--bg`, 900px across a 1.5in repeat; it is now
  drawn by `scripts/wall-brick.py`: the same drawing over the same `--bg`,
  its bricks the same size, laid six by six into a 9in x 11.64in tile at
  300 DPI and weathered by the stone walls' pass, its joints taken from the
  drawing's lines, so it averages #9c9990 with them. The four rules that
  paint it (`dc-native.css` §1, `@page full` and `@page citizen-file` in
  `page-rules.css`, the design guide's stage) size it 9in across. The stone
  walls and the streets took their tones from the brick tile; they now
  compute the clean brick from the drawing (`wall_grime.clean_brick`, byte
  for byte the old tile), so they are unchanged.

- **The stone walls (1 to 6) are drawn at 300 DPI.** They were cut from a
  painted sheet and printed at 240 DPI with about 110 DPI of real detail, so
  they printed soft. They are now drawn, like walls 7 to 13, by
  `scripts/wall-stone-rubble.py` (1 coursed rubble, 3 random rubble, 5
  flagstone) and `scripts/wall-stone-coursed.py` (2 ashlar, 4 running bond, 6
  square setts): the same stone types and block sizes, their tones ranked onto
  the brick tile's (each tile's average and contrast as before), 6in tiles so
  a page repeats less. `scripts/wall-tiles.py` now only writes the CSS (every
  wall at 300 DPI) and draws the streets; the sheet-quilting bake is gone.

- **The drawn walls (7 to 13) are drawn at 300 DPI.** Each script draws at
  `DPI = 300` with every length scaled from its 240 DPI design (never
  upsampled), so the walls carry print-resolution detail at the same size in
  inches and the same look; a PDF page embeds them at a native 300 ppi.
  `DRAWN_DPI` in `scripts/wall-tiles.py` sizes them. The package is about
  75 MB, past the 50 MB cap older Gutterpress releases put on a plugin:
  installing it from npm needs a Gutterpress without that cap
  (dimm-city/gutterpress#529). The package test no longer checks the size.

- **The lede is a callout with no label.** `@lede` (`.dc-intro`) is now drawn
  as a callout: a white sheet cut to the note's chamfers, an 8px accent rail, a
  2pt inset ring in the accent and a bolt in each top corner, around its own
  upright semibold type. New tokens `--dc-intro-ring` and `--dc-intro-shape`;
  `--dc-intro-rule`, `--dc-intro-drop` and `--dc-intro-pad-bottom` are retired
  (no foot rule, and a clipped sheet has no outer shadow). A learning path's
  subtitle keeps its look.
- **Fiction headings have no underline.** A fiction excerpt's `#` and `##`
  (`@section fiction`, `@fiction-excerpt`) drop the h1/h2 rule under them.

- **Headings.** `h1` and `h2` are set in Creaturepunk (`--font-title`), with
  their own tracking (`--ls-title`, 0.04em); `h3` to `h6` stay in Lixdu, `h6`
  included (it was the mono label face). Sizes step by cap height (Creaturepunk
  caps are 0.75em, Lixdu's the full em): `--fs-h2` 22pt, a sheet's `##` bar
  `--fs-h2-bar` 20pt, `--fs-h3` 14pt, `--fs-h4` 12pt. Stat numbers
  (`--fs-stat`) and contents entries, spray titles and stickers (`--fs-lead`)
  keep their 16pt. A paste-up tag wraps with `text-wrap: pretty`.
  Creaturepunk is drawn 10% larger (`size-adjust: 110%` on its
  `@font-face`), so its short caps hold their own beside Lixdu at the same
  font size and line box.
- **Design pass.** Neon sign plates have a grey bezel; a lit panel's rail and
  details take its hue; lit tags and PROGRAM strips keep 1.5pt of ink between
  text and tube (the PROGRAM plate is navy, so it does not read as the Dream
  Master's); the Dream Master note's label is lit; origin and location stamps
  clear their bolt.
- **The Dream Master's sheet is a lit booth.** `@section dm` is no longer a
  paste-up sheet with a folder tab: it is a lightbox (a white face in a cyan
  neon frame) whose ink head carries its title in the tube's pale core. Among
  the players' pages it also carries the DREAM MASTER neon sign, lit at its D
  and M; in the Dream Master's own chapter, whose opener hangs the sign, it
  does not repeat it.
- **No neon sign on a specialty's art page.** Chapter openers keep theirs.
- **Bigger reading type.** Specialty intro prose is 11pt (was the 10pt floor)
  on compact leading (1.35), and table text is 11pt: every table's cells,
  reference and roll tables, and the outcome ladder's text. Header rows and
  label chips stay at the 10pt floor. Tables use compact leading too (a table
  is scanned, not read), which keeps most of the growth off the page count.
- **No rule between columns by default.** `@columns 2 .dc-column-rule` draws
  the hairline where a run wants it (snippet `column-rule`).
- **The gear chapter is signal indigo**, not charred amber (brown): its
  opener, plain sheet tags and footer chip (`dc-chip-indigo`).
- **`.dc-snug` closes up table rows too** (3px cell padding), so a page that
  overflows by a line or two fits.
- **Outcome rungs are tighter.** A rung's closing strip takes a rung's own
  gap, its plate opens 15px under the top, rungs sit 6px apart and a callout
  inside one sits a paragraph's gap under the text.
- **Paste-up is how a section looks.** A `panel`, `reference`, `lore`, `dm` or
  `catalog` section (and the gear kinds) is a sheet pasted on the wall with
  nothing to write: tag over the paper's edge, closing line a sticker, one hard
  shadow, kept whole. A chapter opener's `#` title is tilted, and a fiction
  excerpt's closing line is a sticker. The hung-panel look those replace is
  retired, and so is `.dc-paste-up`: delete it from marker lines (it styles
  nothing now). A creature (`npc`), the Citizen File walkthrough, the `choose`
  sections and a fiction excerpt's text keep their own looks. A book whose
  long sections now run onto another page splits them in markup, the second
  part `.dc-pu-cont`.
- **A sheet keeps its shadow inside the page.** A paste-up sheet set its right
  margin to 0, so its 3px hard shadow reached past the content box and
  Chromium shrank the whole book to fit (the Field Guide printed at 99.6%). It
  keeps the 3px every panel keeps. And a sheet sits `--dc-pu-inset` (now
  0.08in by default, was 0) in from the content edge, so its tilted tag, which
  hangs about 0.07in off the sheet's left edge, stays inside it; a book whose
  pages clip the overhang may set 0.
- **Paste-up works like the rest of the package.** `styles/paste-up.css` is
  gone: its rules live with the components they style (sheets, tags, bills,
  stickers and rows in `section.css`, plates and cut-outs in `images.css`), and
  a paste-up chapter needs no raw HTML.
  - Two sheets side by side need no wrapper: each sheet says its width on
    its section line (`.dc-half`, `.dc-narrow` 38%, `.dc-wide` 62%), and the
    plugin wraps two adjacent sheets whose widths complete a row in the same
    `div.dc-pu-row`, replacing `<div class="dc-pu-row">` … `</div>`. A sheet
    with a width and no partner is reported (`row_unpaired`). The `@row`,
    `@row-wide` and `@row-narrow` markers of 1.10.3-alpha.1 and alpha.2 are
    retired: delete their lines and write the widths on the two sheets.
  - A `.dc-pu-cont` sheet that opens with a `##` or `###` gets its
    `.dc-pu-spacer` from the plugin; drop `<div class="dc-pu-spacer"></div>`.
  - `{.dc-pu-tag}` pastes a sub-head on as a tag mid-sheet, in the sheet's bar
    colours.
  - A plate takes core's `.gp-size-NN` for its width (40% without one).
  - In a paste-up chapter the opener's `#` title is tilted -2deg and a fiction
    excerpt's closing line is a sticker (both were the Field Guide's own CSS).
  - The catalog has one entry per piece, and design guide chapter 6 a specimen.

### Fixed

- **A lone `**ROLL THE DIE!**` in a gear entry is the die call,** not the
  item's cost tag (it was drawn magenta on magenta, its icon over the words).
- **The line that introduces an outcomes block stays with it** (`**Effect:**`
  no longer ends a page with its outcomes on the next).
- **A chapter opener's tilted title stays inside the content box,** which a
  long title overran by 3px and failed the PDF build.
- **An art plate on a stone wall meets its intro page across the spine.** A
  stone wall (1 to 6) is placed from each page's text corner; the
  margin-free art plate has none, so its wall started at the sheet's corner
  and its courses jumped at the spine (Proxy's setts). A margin-free page on
  such a wall now carries on from the page it faces (`TEXT_ANCHOR` in
  `scripts/wall-tiles.py`). The drawn walls (7 to 13), anchored to the sheet,
  were checked spread by spread and already run on unbroken.

- **Claw gouges on small bricks read as one tear.** A gouge broke at every
  joint, so on the brick wall and wall 4 (courses under 0.2in) it read as a
  ladder of dashes. Where the courses are that close it now tears through
  the joint, a little shallower; the stone walls keep their breaks. Blood
  (spatter, specks) no longer lands in a gouge that does not bleed, so a
  claw set shows blood in one groove or two (the brick's freshest set showed
  three).
- **A long word no longer runs off its tag.** THE ENTERTAINMENT DISTRICT's
  ENTERTAINMENT was wider than its half sheet, so its tag ran under the next
  sheet's and the word was cut. A title's longest word is now set smaller
  until it fits its box (for a tag, from its hung edge to the paper's text
  edge), with the 10pt floor.
- **A dark line at the foot of a page before a `@page-break`.** A skill card
  sits 4px high (its tab's outline stays inside its box); after a forced
  break Chromium keeps that margin, so the card started 4px above its page
  and the top of its tab's outline printed along the foot of the page
  before (Augmerc, Proxy, Streetwarden, Etherlock). A card that follows a
  `@page-break` (or an empty block straight after one) now starts on its
  page's top edge.

- **Blank preview pages after a fiction excerpt at a page foot.** The
  excerpt's broken wall reaches 16px past its box; at a page foot that reach
  overflowed onto the next page, and the HTML preview gave it a page of its
  own (Field Guide pages 5 and 13: the second a spacer, as every page after
  the first blank had shifted by one and the specialty catalog must open on
  a left page). The excerpt now clips at that reach (`overflow: clip`,
  `overflow-clip-margin: 16px`), so the wall still paints and nothing spills.

- **Creaturepunk letters that read as other characters, from print review.**
  The redrawn alphabet keeps every fix: C has a left side and cannot read as
  "<", U has two full stems (not "J"), M has its V between two stems (not
  "H"), J ends in a bowl, & is a loop over crossing strokes, and "…" is in the
  font instead of falling back.

- **A paste-up tag widens to its longest word.** A word wider than the tag's
  88% cap (QUICKSTART) ran past the tag in cream on the white paper.
- **A catalog entry's picture paints above the next entry**, whose rule was
  drawn across it (the Gutter Snap grenade).
- **`@page` inside a specialty.** It used to close the specialty, its learning
  path and the open skill (core closes every component at a page), so what
  followed lost its colours, cards and numbering; books used `@page-break`
  instead and could neither change the wall nor frame a pinned image. Now the
  plugin closes them before the page and re-opens them after it: the
  specialty's identity, the path's number (no second header) and the skills'
  tiers run on, and a card the page cuts continues as after `@continue`. The
  wall is the page's (a plain `@page` takes the specialty's).
- **Pinned art in a specialty is framed by its page.** A `{.gp-pin}` image in a
  skill was placed inside the card above it (a card is a positioned box), and
  the learning path was positioned too, so a pin anchored to a card or a whole
  multi-page path. A pinned image is moved out of the cards, and the learning
  path is no longer positioned. An image paragraph that ends a card is no
  longer marked as its sign-off.
- **A first table cell with a bold lead and text wraps.** The rule that keeps a
  label cell on one line now holds only the bold name (`td:first-child >
  strong:first-child`); before, `:only-child` ignored the text, so a cell like
  "**Tiny:** Under 1 meter tall…" ran on one line past its panel and was cut
  off.
- **`@procedure` steps.** A step with a second paragraph or a nested list is one
  step, with its extra content inside it, instead of one step per paragraph.
- **Learning-path titles and stickers** render their inline markdown (emphasis,
  typeset quotes) instead of printing it raw.
- **Neon signs** hang only where they belong: a specialty's art page outside its
  `@specialty` gets no sign, and a chapter's word does not outlive its chapter.
- The per-row `data-ability-penultimate` and `data-ability-last` attributes are
  gone from skill-card ability rows; no stylesheet read them.

### Maintenance

- **The wall scripts draw about twice as fast, and every tile is unchanged.**
  Real FFTs in place of complex ones where that keeps every pixel, cached
  kernel spectra, fewer tile-sized temporaries, and a threaded FFT
  (`scripts/wall_fft.py`, bit for bit numpy's) for walls 9 to 13; each tile
  is byte-identical to before, and peak memory is down by up to half.
  `scripts/draw-walls.py` draws them all two at a time and then writes the
  CSS: every wall in about 7 minutes on four cores, from about 18 one by
  one. A port to Bun was measured first and dropped: a JavaScript FFT runs
  the dominant transform 4 to 8 times slower than numpy.

- **Book workarounds moved into the package.** A `@flaws` table splits across
  pages with its header once; a ladder rung's closing sticker has room inside
  its frame; a program card's comb meets its foot. New tokens replace book
  overrides: `--dc-td-pad-y` / `--dc-th-pad-y` (table density),
  `--dc-section-measure` (a panel's prose width, reset inside a paste-up row),
  `--dc-alert-overflow` (a warning clips its hazard rail by default, so it never
  spills onto the next page; `visible` turns that off) and
  `--dc-definition-block-style` on the Surreal definition.
- **`section.css` is five sheets**, in the same cascade order: `section.css`,
  `enclosures.css`, `creatures.css`, `fiction-excerpt.css`, `paste-up.css`.
- **Removed** `--dc-pullquote-accent-soft` and `--dc-card-body-mark` (documented
  but read by nothing), `--callout-border-width-small`, `--fw-bold` and the
  dead `.dc-section-catalog` selector.
- `plugin.js` is reordered (data, helpers, rules, validators, markers), its
  duplicated helpers are unified and its comments right-sized; the stylesheets
  lose repeated mega-selectors (now nested), history and tracker comments, and
  component rules that sat in the template and engine sheets.
- `dcSkillCards` is split: the skill rule keeps the path numbering, and one
  skill's cards are built by small functions over one explicit state object
  (open, continue and end a card; which layout tokens are the card's; the
  blocks a card renders; paragraph marks). Output is unchanged.

## [1.10.2] - 2026-11-07

A print-colour audit against DriveThruRPG's press profile, CGATS21_CRPC1
([docs/print-colour-audit.md](docs/print-colour-audit.md)). Colour, tokens and
documentation, plus two passes on the Field Guide: its review notes, which put
text on white, and a page-by-page review of the built book, whose plugin
findings are fixed here. A skill card's cost rows and a titled alert change
markup (below); nothing else does. One token is gone: `--dc-page-slip-tape`
(the `##` slip is bolted now, not taped). The Field Guide prints at the same
length as before, 244 pages: 242 of content where there were 240, and two
blank pages at the end where there were four.

### Added

- **A skill card that splits across pages is marked.** The part that goes on
  ends in a dashed seam in the specialty's tab colour with a small ▸, and the
  part that continues starts with a matching one. CSS only (a stretched SVG
  border image on the cloned `.dc-card-inner`, vector in the PDF, one colour
  per specialty in `cards.css`) plus two zero-height markers the plugin adds
  to every card (`.dc-card-start`, `.dc-card-end`) that hide the seam at the
  card's real top and foot. No height is added and no text moves: an unbroken
  card prints as before.
- **`@continue` is a polished continuation.** The part before it closes with a
  straight ink foot, its hard shadow, the bottom-left bolt and a ▸ flag
  (`.dc-skill-card-cut`); the continuation card has the full tab with the
  card's ID, written or automatic (it lost the automatic one), and the
  top-right bolt. The hud-blue rule on the continuation tab is gone. A
  `@continue` card takes about 0.3in more than before.
- **`@ladder` … `@end-ladder`: the outcome ladder unfolded.** A run of `###`
  sections whose headings end in a band in parentheses (`(20)`, `(11–19)`,
  `(6-10)`, `(2-5)`, `(1)`; a hyphen, an en dash or `--`) becomes one rung per
  band. The tier is read from the band, headings stay as written, and the
  colours are the outcome ladder's. The heading is the tier's chip, hung as a
  tab off the rung's left edge; the body is the ladder's machined plate (four
  6px chamfers) with a 2px tether rail in the tier colour. A rung never splits;
  the ladder breaks between rungs. Reported when no heading ends in a band.
- **`@gear program`: a data cartridge** for deck software. A white plate in an
  ink frame, an ink label strip with a PROGRAM badge, a connector comb cut in
  the foot, a HUD-blue name and the usual stamped cost tag. It reads apart
  from the augment in grayscale; no cyan on ink.
- **The die call.** A paragraph that is only `**ROLL THE DIE!**` (or the bare
  words, or `ROLL A DIE!` and the like) becomes `.dc-die-call`: a raised
  deep-magenta chip with a d20 facet cut at its left, tipped -2deg over a 2px
  ink shadow. Automatic; the same words in a sentence, list or quote are
  unchanged. Tokens `--dc-die-call-bg`, `--dc-die-call-fg`.
- **The street line.** The `.dc-kicker` a section's bold closing line already
  carried is now a tear-off strip: a dotted ink perforation across the panel,
  the line in 11pt bold body type, with a stub of the panel's accent. No markup
  change; a ladder rung's closing line gets the same strip in the tier colour.
- **`.dc-paste-up`: the paste-up wall register, opt-in.** Write it on a chapter
  (`@chapter rules .dc-paste-up #id ch="N"`) or one section to set the sheets,
  title tags, yellow stickers, bills, rows, continuation sheets and pasted
  cut-outs and plates of constitution section IV. The helpers are `.dc-pu-row`,
  `.dc-pu-cont`, `.dc-pu-spacer`, `.dc-pu-bill`, `.dc-pu-cutout` and
  `.dc-pu-plate`; the geometry is `--dc-pu-*` tokens. Nothing changes for a book
  that does not use it.

- **The measured figures are checked in CI.** `python3 scripts/measure-palette-crpc1.py --check`
  measures every token as the build separates it and fails when a figure
  written in a token comment, a constitution §V row, a palette-chapter swatch
  or [docs/print-colour-audit-measurements.md](docs/print-colour-audit-measurements.md)
  is not the build's; `--write` regenerates that file's blocks. CI runs it on
  `ubuntu-26.04`, whose Ghostscript (10.06.0) honours the output profile where
  `ubuntu-latest`'s (24.04, 10.02.1) does not, and now also runs for pull
  requests into `release/*` branches, where the prereleases are cut.
- A convention test refuses a gradient with a transparent stop anywhere in
  `styles/` (the PDF/X shading PDF.js cannot read, below). `--light-gloss`,
  the public token nothing in the package applies, is the one exception.

### Changed

- **The paper is white.** `--paper-cream` and `--paper-light` are `#ffffff`, the
  unprinted stock with no ink (was `#f0eee9` and `#e2ded7`).
- **Text reads on white.** A callout, a `reference`, `lore` or `dm` section, the
  fiction excerpt, the shard block, a faction card, a gear entry, an effect
  field and a choice card's quote no longer tint or darken their body. The
  colour that named them is in the edge: a callout's rail is twice as heavy
  (`--dc-alert-border-width` 8px), the note, tip and example gain a 2pt ring
  in their accent (`--dc-alert-frame`) and the label is a filled chip
  (`--dc-alert-label-bg` is the accent, with paper type). The vibe, origin,
  location and visit callouts are framed in their accent along their whole
  outline, diagonals, torn foot and signpost point included
  (`--dc-alert-frame-width`, 3pt). The Dream Master note carries its label in
  cyan on an ink bar across its top, as a `dm` section does, over a white
  sheet in an ink ring. Title bars, tabs, badges, the slate block and the
  Surreal definition keep their fills.
- **A `###` slip runs the full width of its column**, as the `##` slip does.
  `####` and smaller still shrink to their words.
- **One gap under a heading.** `--dc-page-slip-foot` (6pt) is the space below a
  free-standing heading, whatever follows it: a panel (was 20pt), a callout, a
  table or a sheet of loose text (was none).
- **The fiction excerpt's title is a step smaller:** its `h1` reads
  `--dc-fiction-title-size`, the `##` size by default.
- **Lists hang their marker.** A bulleted list has a 1.1em indent with the `»`
  hung in it, so a wrapped line aligns under the first word; a numbered list
  hangs right-aligned numerals in 1.6em; each nested level steps in one hang.
  Tight and loose lists share one pitch, a list adds no space of its own above,
  and a bulleted list directly followed by a numbered one has one item's pitch
  between them. The marker is the accent ink of the component it sits in.
- **In a skill card, only a cost is a cost chip.** A numbered item with a bold
  lead used to become an AP chip whatever the lead said, with " AP" appended:
  die results printed as "20 AP", option names as "Prefrontal Chaos AP".
  - A lead is a cost when it reads as a number, a range, `X` or `VAR` followed
    by `AP`. The chip is only that readout: a trailing stop is dropped, every
    range prints with an en dash, and the text of every cost row starts in one
    column.
  - `0 AP` is free however it is typed (`0 AP.`, two spaces). A range, `X`, `N+`
    or a per-unit rate (`+1 AP per passenger`) is variable. Only the cost
    decides, so "The Toxin That Binds" no longer reads as an `X`.
  - A name after the cost (`**3 AP — Butcher Roach**`) moves into the row as its
    italic run-in; a qualifier leads the row text.
  - A list of bold die results that tile a die from 1 to its top value is the
    outcome ladder (the five d20 bands) or a roll table captioned with its
    die; any other list of numbers stays a list.
  - A bold name lead is an option: a bulleted item with the name in bold ink. A
    plain list that starts at 1 keeps its numbers.
  - A nested list under a cost item stays a list (`.dc-ability-body`). A
    `@skill` with no ID draws no empty pill. Bold game terms in a cost row print
    in ink, not blood. `ROLL TWO DICE!` and `ROLL THE DIE TWICE!` take the roll
    hook.
- **A titled alert.** `> [!NOTE] Escaping A Grapple` over a body puts the title
  in the label chip in place of "Note". A one-line alert is unchanged.
- **Skill cards break across pages on purpose.** New marks from the plugin:
  `dc-card-subhead` (a bold-only paragraph), `dc-ability-title` (a cost row
  that is only a name), `dc-lead-in` (a line that ends in a colon),
  `dc-card-signoff` (a short closing line) and, in a section, `dc-kicker` (a
  bold-only closing paragraph).
  - The first blocks of a card move together, so a card never opens a page foot
    with its tab and one line. A sub-heading, a label and a lead-in stay with
    what follows; a short closing line stays with what precedes it.
  - A plain table may split between rows, with its header repeated. An outcome
    ladder and a roll-table plate stay whole: each moves to the next page with
    the line that leads into it, so a ladder is never read across a page turn.
  - The requirement band never splits and never ends a page alone.
  - A fragment keeps the card's padding at a page break. A continued Proxy or
    Gutterdruid card has a straight top, and the gate and corner cuts that
    mark those specialties print only at a card's real top. A specialty's last
    card keeps its foot inside the page.
  - In the Field Guide's specialty chapters, white holes of an inch or more
    inside cards fell from 15 (26in in all) to 12 (18in), and single
    carried-over lines from 18 to 8.
- **Sheets, panels, sections and callouts keep their padding where they break**
  (`box-decoration-break: clone`). No unbroken box is taller. A `dm` section's
  tab band is not repeated on a continuation.
- **The footer has clearance.** 0.10in of wall shows between a sheet that fills
  a page and the page and chapter chips (`--bottom-margin` 0.95in, new
  `--chip-gap` 0.10in; they were 0.875in and 0.025in). The chips do not move.
  At 0.12in the Field Guide runs two pages longer.
- **A rule is a seam, not a pink line.** `---` is a 1pt ink hairline
  (`--dc-rule`), and inside a skill card a 1.5pt seam in the specialty's
  colour. It stays with the block after it and is not drawn first or last in
  its container, before a heading, a table or a component, or on the bare wall.
- **The `choose` form's stamp is out of the flow**, across the form's top edge,
  so it no longer shortens the first line or crowds a two-line heading
  (`--dc-choose-stamp-room`, `--dc-choose-stamp-top`, `--dc-choose-stamp-lift`).
- **Smaller changes.** Running text has one ink (`body` sets `--ink`; list
  items and table cells printed pure black). A heading breaks only between
  words. Curly quotes, dashes and the ellipsis in a heading print in Tomorrow
  Bold, through a `unicode-range` face for lixdu, which covers only ASCII. The
  `»` in an ability-chain strip belongs to the chip before it, so a row never
  starts with one. A table whose header cells are all empty draws no header
  row. The outcome ladder's colour bar runs the full height of its row. The
  gap under a specialty opener's title equals the gap under its sub-headings.
  The procedure plate's staple is gone.
- **A `##` slip is bolted to the wall, not taped:** a slotted bolt head in each
  top corner (`--dc-page-slip-bolt`, `--dc-page-slip-bolt-face`,
  `--dc-page-slip-bolt-size`), opaque, in place of the translucent tape strip.
- **A specialty opener's title prints on its band again.** The band's rules
  matched the title as the intro's first child, and in print Gutterpress puts
  an inline anchor before it (the intro starts on a left page), so the PDF
  showed a plain heading. They match the first `h2` now, and the gap under the
  band equals the gap under the sub-headings. Each opener is a little shorter;
  Wirephreak's fits on one page again.
- **The same anchor no longer defeats three more rules.** The anchor is also
  the first child of a page, chapter or spread that Gutterpress measures (a
  forced side break, a running head, pinned art). A `choose` form that opens
  such a page or chapter kept its stamp clipped at the top margin (and, after
  a blank page, spilled onto it), a heading that opens one kept its top
  margin, and a rule first in a specialty intro printed. They skip the anchor
  now (`:is(:first-child, :where(gp-anchor:first-child) + *)`); the preview
  is unchanged. A test flags a bare `:first-child` on a direct child of a
  page, chapter, spread or intro.
- **Callouts and skill cards are bolted, not taped.** Tape that said "held to
  the wall" is replaced by the `##` slip's bolt. Every callout (note, tip,
  important, warning, caution, Dream Master note, vibe, origin, location,
  visit, example) has a bolt in each top corner; on the Dream Master note they
  sit on the white body, below the ink bar. A skill card has one at its top
  right and one at its bottom left, placed per specialty clear of its foot cut
  (`--dc-skill-foot-bolt-left`, `--dc-skill-foot-bolt-bottom`), and moved to
  the text column when the card ends in a cost row. A bolt prints once, at a
  callout's real top. One bolt is shared by all of them: `--dc-bolt`,
  `--dc-bolt-face`, `--dc-bolt-size`, which the slip's `--dc-page-slip-bolt*`
  tokens default to. `--dc-card-body-mark` no longer draws anything.
- **The origin and location callouts lose their folded corner:** the top right
  is square, the torn foot and stamp stay, and the text does not move.
- The tape divider (`.dc-tape`), the example callout's taped-on tag and hazard
  tape are unchanged: they label or warn, they do not hold a sheet up.
- **One type scale, and every size is on it.** An audit of every `font-size`
  found no rule under the 10pt floor, but twenty literal sizes off the scale
  (`15px`, `1.6rem`, `0.95em`, `15pt`…). Each is now a `--fs-*` token: the
  package prints 10, 11, 12, 13, 16, 20 and 26pt and nothing between. The
  largest moves are a point: TOC links and stat-strip numbers 15pt to 16pt, the
  NPC chip line 12pt to 11pt, `h1.dc-chevron` 16.8pt to 20pt. `--fs-sm` and
  `--fs-body-xs` (11.5pt, used once) are aliases of `--fs-body-sm`.
- **Headings have their own line-height token.** `--lh-display` (1.35, the
  value they had) is separate from `--lh-tight`, which compact text reads.
  The spray title reads it too (it was 1.5), with padding that keeps its
  slab's height.
- **`######` is a label, not a smaller `#####`.** The two were a point apart
  and alike in everything else. H6 takes the label face (Tomorrow, bold caps)
  at the 10pt floor.
- **Three substrates.** White paper, `--concrete-pale` and the wall. `--paper-light`
  and `--paper-form` are aliases of `--paper-cream`. `--paper-zine`, `--hud-panel` and
  `--paper-aged` are aliases of `--concrete-pale`. `--paper-form` had become
  darker than the paper it was meant to sit just under, and `--paper-aged` was
  dE 1.0 from the wall; it is now 6.4 off it, so field chips, `code` and outcome
  rows stand off the wall.
- **The purples are re-spaced inside the press gamut, against the build's own
  separation.** In print, magenta-deep, violet, amethyst and Proxy's dark all
  came out as one plum (within dE 1.4-3.8). alpha.1 moved them apart but
  measured through LittleCMS at perceptual intent, which the build does not use
  (next entry); through the build's separation its closest pairs printed
  7.1-8.8 apart, not the "at least 8.3" it claimed. alpha.2 re-spaces them once
  more, searched against the build's conversion. New values and their
  separations: `--brand-magenta` `#cf217e` (pink; C2 M100 Y1 K12 = 115%),
  `--proxy-mid` `#9c0f63` (C12 M100 Y8 K32 = 152%), `--brand-magenta-deep`
  `#690045` (C24 M94 Y15 K56 = 189%), `--crystal-amethyst` `#905aa5` (C45 M80
  Y0 K2 = 127%), `--brand-violet` `#662d87` (C62 M100 Y0 K16 = 178%),
  `--signal-indigo` `#396cb7` (bluer; C86 M54 Y0 K0 = 140%), `--wirephreak-mid`
  `#093c81` (C100 M73 Y0 K27 = 200%) and `--wirephreak-dark` `#181b45` (C66 M58
  Y16 K69 = 209%). Each prints within dE 4.2 of the screen and at least 11.6
  from the others after conversion; every text pairing on them holds 5.0:1 or
  more.
- **Near-duplicate colours are aliases:** `--proxy-dark` is `--brand-magenta-deep`,
  `--streetwarden-dark` and `--gutterdruid-dark` are `--fungi-rot`, `--dualist-mid`
  is `--augmerc-mid`, `--dualist-dark` is `--augmerc-dark` (alpha.2; it was dE 2.4
  from it), `--cybersurgeon-mid` is `--crystal-slate`,
  `--tint-magenta-rose` is `--brand-magenta` and `--tint-hud-teal` is `--hud-blue`.
- **A paper tint must hold a printable dot.** On white paper a `color-mix()`
  tint with a dominant ink of 2-4% does not hold on Indigo or inkjet presses,
  so a tint mixes `in oklch` at a share that gives 8-10% (constitution §V).
  With text on white (above), no body surface uses one any more.
- **Small text is `--ink`.** Labels, heading slips, tags, flavour lines, entry
  names, h4-h6, `em`, the contents list and NPC secondary lines used `--ink-dark`,
  `--ink-smoke`, `--ink-mid` or `--ink-dust`, which print on four plates. They now
  use `--ink`, which Gutterpress's k-only pass prints in black alone.
  `--ink-dark` stays on fills and rules.
- **Hairlines are at least 1pt.** Every 1px or 0.75pt rule is now 1pt. The dark
  ones are `--ink`. `--border-hairline`, which draws the column rule and the
  table rule, is an alias of `--ink`, and the AP chip, tag, tape and heading-slip
  edges default to `--ink`.
- **Every CMYK and TAC figure is measured the way the PDF/X build separates
  it.** This covers the token comments, constitution §V and the palette
  chapter's swatches. `scripts/measure-palette-crpc1.py` runs a swatch of each
  colour through Ghostscript's pdfwrite with the CGATS21_CRPC1 profile as the
  output profile, exactly as `gutterpress build --format pdfx` does (its
  default intent: relative colorimetric with black-point compensation), and
  reads the `c m y k k` operands back out of the PDF, so the figures are the
  build's to the digit; it needs Ghostscript 10.03 or newer, and keeps Pillow's
  LittleCMS only to show the printed colour and its distance from the screen.
  alpha.1 measured with LittleCMS at perceptual intent, which the build never
  used: those figures ran 10-30% TAC under the build's on the purples and
  15-20% under on the inks (`--ink` 196% → 211%). The figures before
  1.10.2 came from Ghostscript's default profile (`#000` = 295%), which
  Ghostscript 10.02.1 (Ubuntu 24.04's package) uses even when the CRPC1
  profile is given; 10.03 and newer honour the profile, and gutterpress (#495)
  warns when a build's Ghostscript did not. The production rule is now "TAC
  240%, enforced by the CGATS21_CRPC1 profile"; no token exceeds 211%. The
  SWOP/GRACoL target is gone. Constitution §V says how the figures are
  measured.
- **The ground prints at 300 DPI.** `images/ground.png`, the 10in × 0.6in strip
  of pavement at the foot of every page, is 3000 × 182 px (was 2400 × 144,
  240 DPI): `scripts/wall-tiles.py --ground` draws it at `GROUND_DPI` with the
  same geometry (a copy scaled back to the old size differs by 3/255 on
  average), for the 58 CSS px (0.604in) Chromium paints a 0.6in background
  at, so on a page the PDF keeps as vector its rows measure 301 DPI, not 298.
  The six stone-wall tiles stay at about 240 DPI: their sheet
  (1024 × 1536, about 512px a panel) holds about 110 DPI of real detail, so
  no upsampling would sharpen them, and no Gutterpress check sees a CSS
  background. They are accepted as texture; the constitution's production
  rules, the script's header and the `dc-native.css` wall comment now say
  so, and that a sharper wall needs a source sheet of at least 2048 × 3072.
- **The design guide's placeholder art prints at 300 DPI.** `scripts/make-placeholders.mjs`
  drew 300 × 340 cards, 600 × 800 portraits and a 640 × 360 banner, which the
  guide prints at 3.92in (77 DPI) and 8.63in (70-74 DPI); the PDF/X build
  warned on 14 images and flagged four pages. The cards are now 1500 × 1700,
  the portraits 2700 × 3600, the banner 6400 × 3600 (the art plate crops it
  to cover the 11.25in sheet, so its height sets its resolution) and the three
  stand-ins twice their size, each at least 300 DPI at the largest size the
  guide prints it, as opaque palette PNGs of 12-113 KB (the flat shapes
  compress; the folder grows from 4.07 MB to 4.61 MB). The hand-drawn `founder-house.png`
  (952 px, 110 DPI across the sheet it is pinned to) is replaced by a
  generated stand-in of the same aspect, as the Part 2 overview says the
  guide's pictures are: the layout is the specimen, the art a proxy.
  `scavenger.png` (1920 px) is at least 500 DPI everywhere the guide prints
  it and stays. The build reports no image under the bar.
- **Two docs describe the build as it is.** `docs/print-transparency-inventory.md`
  now opens with the `preserve-text` model (translucent artwork rasterised at
  300 DPI, text kept live), lists what is translucent today and what is
  pre-composited, and verifies a book by the build's own report; the 1.7
  pre-composite pass and its measurements are kept under a historical heading.
  `docs/css-roadmap.md`'s accepted warnings are the three ellipsis notes
  `validate --phase pre-build` reports today; the heading-order warnings are
  off by configuration (alpha.2) and the `clip-path` warnings are gone with
  Gutterpress's rule.
- **The transparency decision is written down, in one voice.** Translucent
  artwork (shadows, lifts, bevels, tape) is allowed by design; the accepted
  cost is that a PDF/X page carrying any of it prints its artwork as one
  300 DPI picture and the file grows, while `preserve-text` keeps the text
  live; text colours stay opaque. The constitution's production rules, the
  transparency inventory, the roadmap (item 19, the print-discipline and
  Field Guide art notes), the placeholder generator's header and the wall,
  slip, section and entry comments now say that and no longer ask a page to
  stay vector. The generator's claim that an alpha channel flattens the
  whole page was true of `flatten-page` only: under `preserve-text` the
  image is composited with the page's artwork and the text is kept.
- **A colour-space rule in constitution §V.** Chromium writes every colour
  into the PDF as sRGB `DeviceRGB` clipped to the sRGB gamut (`oklch(62% 0.30
  340)` comes out `.927 0 .739`, `color(display-p3 1 0 0)` comes out `1 0 0`),
  so tokens are authored as sRGB hex and chosen by their CRPC1 round trip,
  `oklch` is an interpolation space for mixing only, neutrals stay exactly
  neutral for the K-only rewrite, the saturated sRGB corners are avoided, and
  `color()` / `oklch()` are not used to author a colour.
- **The paste-up register is a Dimm City register** (constitution §IV), not
  one book's chapter: any section, run of pages or chapter may use it where the
  content suits it, with its rules for sheets, tags, stickers, bills and pasted
  art. §X points to its plate guidance.
- **The print qualification is re-run on this release.**
  `docs/print-qualification.md` now records the 176-page guide built with
  Gutterpress 0.11.24-alpha.1 and Ghostscript 10.05.0 (which honours the
  CRPC1 profile; the 1.8.0 run's 10.02.1 did not): 78 pages split with live
  text and 98 vector, no fallback, 23 embedded CID TrueType subsets and no
  Type 3, OutputIntent CGATS21-2-CRPC1, no dark four-colour text at 24pt or
  under, the heaviest page at 221.6% TAC, and no image under 300 DPI. The
  four comparison crops are retaken from this build, since the paper, the
  hairlines and the gloss changed in 1.10.2.

### Deprecated

- **Six tokens no package rule reads** are candidates for removal in 1.11:
  `--ink-mid`, `--deep-rust`, `--surface-tint-3`, `--font-sans`, `--fw-bold` and
  `--callout-border-width-small` (`styles/dc-palette.css`). They stay public
  and keep their values through 1.10; their comments and the palette
  reference now say that nothing in the package reads them (the design
  guide's own sheet reads `--deep-rust`, `--surface-tint-3` and `--font-sans`).
  `--tint-hud-teal` is an alias of `--hud-blue` and stays one.

### Fixed

- **A struck word in a heading or bar is legible.** `ROLL ~~M~~OR~~E~~ DIE!`
  struck the letters with a hairline in the bar's own cream; `s`/`del` in a
  heading now takes a heavy strike in the shadow ink.
- **`small`, `sub` and `sup` hold the 10pt floor.** They had no rule, so the
  browser's `font-size: smaller` printed 8.3pt in a table cell and 7pt when
  nested (one such cell is in the Field Guide).
- The specialty-intro title's default type is cream. The old default, `--bg` on
  magenta, was 2.73:1.
- The pullquote (20pt) prints in black alone. It was `--ink-dark`, which the
  PDF/X build's black-text check reported as four-colour text at 24pt or under
  on the Part 2 example pages; the headings' base look is `--ink` too (every
  level already set its own colour, so none changes).
- The band and tab gloss is pre-mixed into each fill (the path banner, the card
  tab, the specialty card band). Layering the translucent `--light-gloss`
  gradient made Chromium write a type-1 shading that PDF.js cannot read (24
  warnings on the design guide) and made those pages transparent on its own;
  the rendered bands are unchanged, and the token stays for books that read it.

## [1.10.1] - 2026-11-03

### Added

- **Six stone walls a page can take instead of the brick:** `@page wall-1` …
  `wall-6` (coursed rubble, ashlar, random rubble, running bond, flagstone,
  square setts), or `.dc-page-wall-N` beside another page word (`@page
  chapter-start .dc-page-wall-3`), or on a specialty, which has no page of its
  own (`@specialty .augmerc .dc-page-wall-3`: the class only names its pages,
  so nothing on them moves, and its art plate keeps its full-bleed page). Flagstone is bedded into flat courses and the setts
  are half-lapped, so neither reads as paving. Each paints the whole sheet, margin band
  included, from a tile about 4.5in square regrown from its panel (patches of
  the stone quilted along the mortar; the setts laid one by one), so it shows
  no join and no grid of the same stones, and keeps the chapter
  chip's colour (one named page per wall and hue; the `specialty`, `rules` and
  `lore` chapters are wired, a book wires its own chapters the same way). The
  stone is in the brick's colours: ash (`--bg`) faces, grey joints and the
  brick's average tone, over a `--bg` fill. The tiles are opaque PNGs printed
  at 240 DPI; `scripts/wall-tiles.py` bakes them and their CSS from
  `source-art/wall-sheet.png`. Page words with chrome of their own
  (`contents`, `credits`, `intro`, `citizen-file`) keep the brick.
- **The wall stands on the ground:** every page, brick or stone, has a 0.6in
  strip of pavement along the foot of the sheet (`images/ground.png`, from the
  sett panel), just under the footer chips: its rows recede toward the wall and
  its joints all lean the same way, so the two pages of a spread show one view,
  not two mirrored ones. It sits right in print and in the app's viewer, on a
  full-bleed plate too.
- **A specialty's art plate shows its page through.** The specialty art is
  transparent, and the plate no longer fills in behind it (the dark fill stays
  for a plate with no picture). On a specialty that names a wall the plate takes
  that wall and its ground (`dc-wall-N-full`, margin-free like `@page full`),
  so it stands in the section with the pages around it; elsewhere it shows the
  brick. In the app's viewer the plate now fills its sheet: the wall's page
  name used to sit on the specialty block, which the viewer laid as one run in
  the wall's margins (print was right).

### Changed

- **The fiction excerpt is a hole smashed in the wall.** The story sits on the
  page behind a broken edge that steps along the brick courses, with fractured
  brick ends and a few hairline cracks into the bricks; the wall's thickness
  shows as one dark face all round (`--dc-fiction-cavity`), every step's sides
  joined. It replaces the dog-eared page in a thin torn rim, which read as a
  frame. Two clipped layers draw it, the face (`--dc-fiction-hole`) and the
  page (`--dc-fiction-shape`), both polygons generated by the new
  `scripts/fiction-break.py`: each edge holds whole 172px runs of steps (CSS
  `round()`), so the bricks keep their size at any box size, and being vector
  it has no seams at any zoom and prints sharp. The edge reaches 16px past the
  box and the excerpt's margin is that reach (was 8px), so it stays inside the
  column: the page's shrink-to-fit guard and print both clip anything past it.
  The padding shrinks to match, so the text sits where it did. A chapter-start
  page no longer deepens the excerpt.

### Removed

- **The "Citizen File" running head:** a `citizen-file` page no longer prints
  the amber tab in its outer top corner. It keeps its 0.875in top margin, so
  its pages break where they did, and its footers.
- **The fiction excerpt's old edge tokens:** `--dc-fiction-rule`,
  `--dc-fiction-shadow`, `--dc-fiction-depth`, `--dc-fiction-depth-bg`,
  `--dc-fiction-lip` and `--dc-fiction-rim`. A book that set one keeps the
  default look. `--dc-fiction-hole` and `--dc-fiction-shape` are now the
  generated hole and page, not tokens to set; `--dc-fiction-bg`,
  `--dc-fiction-cavity`, `--dc-fiction-line-height` and `--dc-fiction-art-*`
  work as before.

## [1.10.0] - 2026-10-31

### Changed

- **Needs Gutterpress 0.11.22 or later** (was 0.11.20-alpha.3), in
  `engines.gutterpress` and the README. With `size` gone from
  `styles/page-rules.css` (below), the page size comes from the book's
  manifest, which Gutterpress writes from 0.11.22 on. On 0.11.21 a book would
  fall back to Letter (the design guide's full-bleed plates fail its build);
  now Gutterpress refuses to load the extension there and says to update.
  Margins set in Book setup > Book > Margins (`page.margin`, new in
  Gutterpress 0.11.23) leave the full-bleed plates and named pages theirs
  from 0.11.23-beta.1 (dimm-city/gutterpress#454).
- **Full-page art plates are the sheet the book prints.** `.dc-specialty-art`
  and `.dc-full-page` / `@page full-bleed` take their size from
  `--gp-page-width` / `--gp-page-height` (Gutterpress 0.11.23-beta.1 on), so
  they follow the book's page size instead of a copy of the `dtrpg` sheet; on
  0.11.22 they fall back to that sheet. At that sheet the PDF is identical.
- **Tests and the guide build run on Gutterpress 0.11.23.** The dev
  dependency moves from 0.11.20-alpha.3, three releases behind, to the 0.11.23
  line the 1.10 release targets. The guide is 172 pages, four fewer than on
  0.11.23-alpha.6: Gutterpress now keeps the guide's own `break-before: auto`
  on specialty specimens in doc pages (dimm-city/gutterpress#476), so the
  blank pages it put before them are gone; the Part 2 example still opens its
  spread on a left page. The design
  guide's manifest uses 0.11.23's flat shape: `chapters:` (was
  `source.files`), no `page.tolerance` (the preset's), and no
  `validate.source.markdownlint` (the repo's `.markdownlint.jsonc` is found by
  walking up to the repository root).
- **Docs follow Gutterpress 0.11.23.** Vendored copies live under
  `extensions/npm/` (a book vendored earlier keeps `plugins/npm/` until its
  next `ext add` or `ext update`), the app adds an npm extension on Book
  setup's Extensions tab, and the README and `package.json` give the same minimum
  Gutterpress version. The README's `ext list` sample shows
  1.9.0 with the badges in the order Gutterpress prints them.
- **The design guide and the snippets type the plain spellings** (`---`, `--`,
  `...`, `-`, `'`). `source.characters` findings on the guide drop from 367 to
  0 (its six minus signs are typed on purpose, and Gutterpress no longer
  flags them from 0.11.23-beta.1), and the five snippets paste into a book
  with none.

### Removed

- **`size` from `styles/page-rules.css`'s `@page`.** Gutterpress 0.11.23
  writes the manifest's page size after every stylesheet and reports a `size`
  in a look as `printsafe/page-size-in-stylesheet` on every build. The sheet is
  the same 8.625 × 11.25 in.
- **`--page-width` and `--page-height` from `dc-palette.css`.** They copied
  the `dtrpg` sheet and did not follow a book's page size; read
  `--gp-page-width` / `--gp-page-height` instead.
- **`gutterpress.tokensFile` from `package.json`.** Gutterpress 0.11.23 reads
  every enabled look's `:root` tokens and no longer reads the field.
- **The `lint` npm script and the `gutterpress lint` row in the design guide.**
  The command does not exist; the print-safety lint runs inside
  `gutterpress build` and `gutterpress validate`, and
  `gutterpress validate <book> --category source` runs the source checks
  alone.

### Fixed

- **`@outcome` rolls and ladder bands accept `--`.** `11--19` prints as
  11–19 and a ladder table typed that way is recognised; the `–` spelling
  still works. The character check asks for `--`, and Gutterpress 0.11.23's
  example books type it.
- **An alert's first paragraph is typeset like any other.** `---`, `--`, `...`
  and straight quotes inside `> [!NOTE]`, `> [!VIBE]` and the other alert
  blocks printed as typed, and `&mdash;` printed as `<>`, in the paragraph
  that followed the marker; later paragraphs were fine. The marker is now cut
  from the text markdown-it had already typeset rather than re-parsed. The six
  em dashes the guide had to leave typed for this (chapters 5 and 11) type
  `---` now.
- **The guide keeps its six minus signs.** The `−1` (U+2212) in chapters 6,
  11, 304 and 306 print as typed; a minus is not a hyphen and is not converted
  to one. The character check flags them until Gutterpress 0.11.23 stops
  asking for `-`.

## [1.9.0] - 2026-10-26

### Changed

- **A specialty opens as a spread, and every learning path opens a page.**
  `.dc-specialty-intro` takes `break-before: left` and `.dc-specialty-art`
  `break-before: page`, so with the intro written first the plate faces it on
  the right (an intro longer than a page pushes the plate to the next left
  page). Every `.dc-learning-path` in a specialty takes `break-before: page`,
  and its banner sits flush with the page top. The plate's break moved from
  `chrome.css` to `page-templates.css` with the other specialty break rules.
  A book that wrote the plate before the intro should swap them. Until
  dimm-city/gutterpress#421 is fixed the live preview can put an intro on a
  right-hand page; the PDF places it correctly.
- **Design guide:** specialty specimens on doc pages (`.page.dg-doc`) keep
  their place in the flow (`guide.css` §8).
- **A panel's sub-headings sit one step below its title bar.** Under a 16pt
  `##` bar an `###` is 13pt; under a 13pt bar (`###`, or `##` with
  `{.dc-h3}`) an `###` is 11pt, and an `####` is 11pt in any panel. They
  were the bar's size or larger and read as a second title; books had stepped
  them down by hand with `{.dc-h4}`/`{.dc-h5}`, which still win. Panels with
  no bar, lore's captions and creature names keep their own. Sub-headings in a
  panel take `--space-lg` above, and an `###` in a column run takes the rail
  too (`section.css`; documented in design-guide ch. 6, Sub-headings in a
  panel). Books reflow: the Field Guide is four pages shorter.
- **Every column of an `@columns` run starts on one hang line.** The box
  that opens a column takes no top margin; Chromium kept it in the first
  column and after a forced break but dropped it at an unforced one
  (`page-templates.css`, COLUMN TOPS).
- **A definition of three paragraphs or more is set upright.** Italic stays
  for a short gloss; surreal keeps its italic (`data.css`).
- **A flavor line that leads into more text stays with it** (`break-after:
  avoid`), never alone at a page foot (`chrome.css`).
- **A wall heading sits on its text.** A `##`/`###`/`####` written straight
  on a page now lines up with the left edge of the paper sheet below it and
  sits on it with no gap, its dashed foot the sheet's top seam. Tags used to
  hang in 0.12in (every second one 0.3in) with a gap under them, so they
  looked misaligned and detached from their text (`page-templates.css`).
- **A run of prose in `@columns` is one sheet that does not split** across a
  page, and a `####`/`#####` inside it takes more room above than below and
  never ends a column (`page-templates.css`).

### Removed

- **`--dc-page-slip-offset`**, the hang-in of wall tags, which no longer hang
  in. A book that set it can drop it.

### Added

- **`--dc-specialty-intro-h3-color`**: the intro's `###` headings (and their
  underline) in each specialty's own colour. It defaults to `--blood`, and
  every `.dc-specialty.<name>` sets it to its `--spec-ink`, the text-safe ink
  (5.6:1 to 10.3:1 on the heading's cream band across the Field Guide's eight
  specialties).

## [1.8.2] - 2026-10-25

### Changed

- **The binding margin is DriveThruRPG's 0.5in, no longer 0.75in.**
  `--binding-margin` (`styles/dc-palette.css`) and so the spine-side margin of
  `@page :left`/`:right` is 0.5in on the sheet, which has no bleed at the
  spine, so 0.5in from the trim: the minimum DriveThruRPG states for text and
  non-bleeding art at the binding edge, and the value the gutterpress `dtrpg`
  preset's `page.gutter` carries. The 0.75in dated from the Field Guide's first
  layout (February 2026), where it arrived with a generic "gutter at least
  0.75in" review heuristic under a comment that itself said 0.625in; no
  DriveThruRPG rule asked for it. The text column grows from 7.25in to 7.5in,
  so every book reflows. A book that set `page.gutter: 54` to match the old
  margin should drop it and inherit the preset's 36pt: with the margin at
  0.5in, a 54pt gutter fails `pdf.print.safe-margins` on every binding edge.
  The design guide's page-geometry table, `docs/css-architecture.md` (which
  also showed a stale `--page-margin: 0.5in`; it is 0.625in) and the
  `dc-native.css` margin-box arithmetic (180 x 54pt) say the same.

## [1.8.1] - 2026-10-16

### Fixed

- **The page clip guard is scoped in one selector.** `.page` clips its
  horizontal overflow (a guard against Chromium's whole-document
  shrink-to-fit) except on a page holding pinned or bleed art. That exception
  was a second rule resetting `overflow-x: visible`, which Gutterpress's
  `printsafe/page-containment` check cannot see, so every build warned. The
  guard is now `.page:not(:has(.gp-bleed, .gp-pin, .gp-behind,
  .dc-specialty-art, .dc-full-page))`: the same pages clip, and the warning is
  gone.

## [1.8.0] - 2026-10-16

### Changed

- **The specialty catalog is a two-page spread of equal cards.** On
  `@page specialty-catalog` the cards are a two-column grid (it was wrapped
  flex rows, which the preview paginated differently from print). The left
  page holds the title, four cards and Dualist; the right page a `@lede`,
  four cards and Generalist. Dualist and Generalist span both columns as
  dense cards (portrait beside the text). Every one-column card is one size
  (3.15in, with a 0.7in portrait) and both full-width cards another (1.7in,
  with a 1.2in-wide portrait). **List Dualist fifth and Generalist last, and
  put the right page's `@lede` right after Dualist**: the cards keep the
  book's order, and whatever follows Dualist opens the right page (a literal
  `break-before: page`, which the preview honours too). Measured in the
  preview at the sheet's own size: the Field Guide's catalog ends 0.46in and
  0.41in above the foot of its two pages, the design guide's 0.29in and
  0.41in. The `--dc-card-grid-row` minimum now holds every one-column card
  to one height; new tokens: `--dc-card-grid-row-wide`,
  `--dc-card-grid-item-span`, `--dc-card-grid-media-wide`.
- **No number chip on a specialty card's portrait.** The `01`–`10` index chip
  and `--dc-specialty-card-index` are removed.

- **A chapter opener's pages carry the folio and chapter chip** (#12).
  `@page chapter-start` dropped both footers, and because a named page covers
  every page its box spans, an opener that ran onto a second page printed
  that page unnumbered too, so authors ended openers with `@page` to get the
  numbers back. Chromium cannot drop the folio on the opener's first page
  alone, so the suppression is removed: every opener page is numbered, the
  first included, with its chip in the chapter's colour like any page. The
  `chapter-start` named page is gone; the page word and its styling stay.
- **The brick wall tile is 900px wide instead of 2550px** (#1), which is
  600 DPI at its 1.5in repeat, twice the 300 DPI print bar. The package's
  unpacked size falls by 1.6 MB, and the wall looks the same in print.
- **Print qualification for `preserve-text` PDF/X** (#43). The design guide
  now builds its PDF/X with `pdfx.transparency: preserve-text`, and
  `docs/print-qualification.md` records the measured result: the pinned
  versions, a component table with crops, and the limits authors need to
  know (opaque text, no `filter` on text, text above artwork, 300 DPI
  artwork, `pdfx.flattenPages`).

- **Depth, recess and light, now that translucency prints.** Components get
  a soft, translucent lift off the wall (`--shadow-lift`) under their hard
  contact shadow: section panels (`--dc-section-lift`), path banners, skill
  cards and specialty cards. The section's hard shadow and the skill-card and
  `##` slip tape are translucent, so the brick reads through them. Recessed
  things sink: the fiction excerpt's cavity and the `lore`/`dm`/`choose`
  panels and title bars take a soft inset (`--shadow-press`). Title bands and
  skill-card tabs carry a top gloss (`--light-gloss`). All of it is `box-shadow` and
  gradients; a PDF/X build needs `pdfx.transparency: preserve-text`. A new
  convention test allows `filter` only on a `::before`/`::after` layer:
  Chromium prints the text of a filtered element as a picture.
- **A specialty card looks like its specialty's skill cards.** The card is
  now that specialty's path banner as a sheet: the name on the specialty's
  band colour, cut in the banner's title shape with its gloss and rule, and
  a paper sheet with an ink outline in the banner's silhouette. The thick
  top and left borders, the per-specialty card cut and the Augmerc override
  are gone. Removed tokens: `--dc-specialty-card-border`,
  `--dc-specialty-card-band-height`, `--dc-specialty-card-shadow`. New:
  `--dc-specialty-card-band-bg`, `--dc-specialty-card-band-fg`,
  `--dc-specialty-card-band-shape`, `--dc-specialty-card-pad-x`. A card's
  portrait floats on its frame (the image wrapper) rather than on the image.

- **Needs Gutterpress 0.11.20-alpha.3 or later**, the first with PDF/X
  `preserve-text`, which the translucent styles below print with. The
  requirement is in `package.json`'s `engines.gutterpress`: a Gutterpress
  that checks it (gutterpress#402) refuses to load this package and names the
  version to update to. Older Gutterpress versions ignore the field.
- **Shadows and tints are translucent again, for books that opt in to
  Gutterpress's `pdfx.transparency: preserve-text`** (Gutterpress #385). The
  poster shadow (`--shadow-ink`, so the skill-card body shadow and the section
  drop), the sticker and path-chip shadows, the rule divider, the spray smudge,
  the pull-quote accent, and the AP-chip and outcome-key bevels are
  `color-mix(…, transparent)` again instead of being pre-mixed onto one
  surface, so a shadow on the brick wall darkens the brick instead of painting
  a flat tone. The AP chip's soft `3px 3px 6px` shadow is back. Text colours
  stay opaque: a translucent glyph prints fully opaque on a split page. The
  wall tile stays opaque. `--wall-tone` is removed (nothing uses it). The
  convention test *paint nothing transparent* becomes *keep text opaque*, and
  its repeating-gradient check is kept as its own test.
  - A book that keeps Gutterpress's default (`flatten-page`) and builds
    PDF/X-1a gets more pages flattened to an image than with 1.7.2: set
    `pdfx.transparency: preserve-text` in the book's manifest. Requires the
    Gutterpress release that ships that option.
- **Lixdu is never faked bold.** Lixdu has one face, regular, but chapter
  chips, folio chips, outcome rolls, block and card titles and headings asked
  for a bold weight, so Chromium synthesized one, which prints as a Type 3
  font that Gutterpress's PDF/X `preserve-text` split cannot keep. Every rule
  that sets `--font-display` now sets `font-weight: 400` (a convention test
  enforces it), and headings set `font-synthesis-weight: none` so `**bold**`
  inside a heading prints in Lixdu's own stroke. That text is slightly thinner
  than the synthetic bold.
- **A continuation card's tab draws its "continued" triangle** as a small
  inline SVG in the title's colour, instead of a `▸` character. No Dimm City
  font has that glyph, so Chromium borrowed one from a system font and printed
  it as a Type 3 font; on the Field Guide that was the last one, and it made
  its page fall back to whole-page flattening under `preserve-text`.

## [1.7.4] - 2026-10-15

### Changed

- **Proxy and Wirephreak swap colours.** Proxy now takes the magenta (the more
  purple of the two: `--brand-magenta` accent, `#9a1896` mid, `#8a1a90` dark,
  a deep-magenta title band with a cream tier chip) and Wirephreak the electric
  indigo (`--signal-indigo` accent, `#2f2290` mid, `#1e0f50` dark, an indigo
  band and chip). Each keeps its own shapes and band register (Proxy's facet
  plane, Wirephreak's ticked LED rule). The Surreal definition block keeps its
  indigo-black surface, now read from `--wirephreak-dark`.
- **The design guide and tests run on Gutterpress 0.11.20-alpha.3** (a
  development dependency only: the published package does not depend on
  Gutterpress). Its preview repeats a table header only where print does
  (dimm-city/gutterpress#398). The tests drop core's new `data-name` block
  stamp before comparing markup, as they already drop its source stamps, and
  read a column's alignment from `data-align`, which core now writes in place
  of markdown-it's inline `text-align`.

## [1.7.3] - 2026-10-15

### Fixed

- **A specialty opener's art runs to the bottom edge of the sheet** (#54). The
  image sits in a paragraph wrapper that stayed at its content height, so the
  image's `height: 100%` resolved to nothing and it kept its own aspect ratio,
  and core's in-flow image cap (`max-height: calc(var(--gp-content-h) - 4px)`)
  held it 4px under the page besides. On the Field Guide's 8 openers the art
  stopped 6.36pt (0.04in) short of the 810pt sheet, inside the bleed band, with
  only the plate's dark backdrop under the gap. The wrapper now fills the
  plate and the plate's image drops the cap (the plate is exactly one sheet
  and clips its own overflow), so the art reaches every edge. Gutterpress
  0.11.20's art safe-area overlay no longer flags those pages.
- **The release run's tarball tests have a timeout sized for `npm pack`.** The
  first of them runs `npm pack`, which on a busy runner can take longer than
  bun's default 5s test timeout; that failed the 1.7.1 release run before it
  published.

## [1.7.2] - 2026-10-15

No package rule counts a book's rows or blocks any more: a threshold like
"four blocks or fewer" or "12 rows or more" only holds for the content it was
measured on, so it belongs in that book's own sheet.

### Removed

- **The long-choose-table rule from 1.7.1** (`.dc-section-choose > table:has(>
  tbody > tr:nth-child(12))`), which never reached npm. Tables are kept whole,
  as in 1.7.0. A book with a
  table taller than the page under its heading lets that one split from its own
  sheet, e.g. `.dc-flaws > table { break-inside: auto; }` for the Field Guide's
  Flaw table.
- **The panel break rules that counted blocks** (`components/section.css`,
  "Where a panel may break"): a panel of four blocks or fewer kept whole, and a
  panel of five or more keeping its 2nd block with its 3rd and its last block
  with the one above. A panel now splits where the page ends; its heading still
  stays with the block under it, and text still keeps 3 orphans and 3 widows.
  A book that wants the 1.7.1 behaviour copies the three rules into its own
  sheet; the design guide does (`design-guide/styles/guide.css` §7).

### Changed

- **A skill card's opening** is written `:first-child, :first-child + *`
  instead of `:nth-child(-n+2)`. Same rule: the flavor line and the block
  after it stay with what follows.

## [1.7.1] - not released

Never published: its release run failed in the test job (the tarball test
timeout fixed in 1.7.3), and 1.7.2 removed its one change before the next run.

### Fixed

- **A long table of choices splits between rows.** A table of 12 rows or more
  in a `choose` section (`@flaws`, `@ideals`, `@section choose`) may now break
  between rows; each row is a whole option and the header repeats. At the 10pt
  floor the Field Guide's 19-row Flaw table no longer fit under its heading,
  so the whole table jumped to the next page, left the opening page empty and
  pushed the section's last two lines onto a third page. Shorter tables, and
  tables outside `choose` sections, still stay whole.

## [1.7.0] - 2026-10-15

A redesign pass by component family. A reader should know what kind of box they
are looking at from its silhouette, fill value and colour before reading a word,
and every variant is told apart in grayscale as well as in colour (value, edge
and label, never hue alone). Magenta is display punch only (chevrons, spray
titles, pull quotes, `ROLL THE DIE!`, the VAR chip, the default panel accent);
the other roles are HUD blue for player rules and look-ups, cyan on ink for the
Dream Master only, hazard yellow with ink for danger and choices, blood and rust
for harm and cost, violet for the world, fungi green for the organic. The
constitution is revised to match: §II adds the colour roles and the grayscale
rule, §V and §VI set a 10pt type floor, and §VII describes the new
components.

A second pass, from review of 1.7.0-alpha.1, set a 10pt type floor for all
text, took every word off the brick wall, tied shape to meaning and added a
little grit.

### Added

- **`@page specialty-catalog`**: the specialty catalog is a designed two-page
  spread. It opens on a left page; the title, the lede and four cards fill the
  left page and six the right, in aligned rows of equal height. Each card is a
  poster: portrait on top in an ink mat cut to its specialty's silhouette,
  name, tagline, pitch and an index chip. Snippet *Specialty Catalog Page*.
- **`@callout location` and `> [!LOCATION]`**: a place written up, drawn as
  the origin callout's document (dog-eared corner, torn foot, worn rubber
  stamp) in map teal: cool paper, a teal rail, a deep-teal stamp.
- **`@definition lucid` and `@definition surreal`**: the two roll states drawn
  as opposites. Lucid is a light, machined, upright sheet in a blue frame;
  Surreal is an inverted violet-black sheet with a skewed torn edge,
  off-register inks and a leaning headword.
- **No text on the wall.** On wall pages free-standing text gets a substrate
  with no markup: a `#` title is an accent banner, `##` a pasted paper slip
  (accent rail, dashed foot, tape), `###` a plain slip, `####` and below a
  label slip, and loose paragraphs, lists and quotes share one paper sheet per
  run. A bare `@section` is a paper sheet; flavor lines and the spec tweak sit
  on paper strips; the Citizen File running head is an amber tab. Tokens
  `--dc-page-slip-*`, `--dc-page-sheet-pad`, `--dc-page-title-ink`,
  `--dc-flavor-bg`.
- **Grit**, vector and opaque, on edges and labels only: chipped corners,
  tape strips, misregistered second-ink rules (`--dc-band-reg` on the tech
  specialties), worn stamp rings, torn feet, a staple on the procedure plate.
- **`--dc-accent-ink`**: the text-safe ink of the component you are in. Every
  alert, section kind, block, card, faction, entry, table and specialty sets
  it; chapter accents flow through.

### Changed

- **Type floor: 10pt for all text**, chips, tabs, tier pills, AP chips,
  badges, stamps, folio and chapter chips, stickers and labels included. New
  token `--fs-floor` (10pt); `--fs-h6` is the floor (was 9pt). Chrome that
  grew was refitted so nothing wraps or clips; a five-step sticker chain may
  now wrap to two rows.
- **ROLL THE DIE! takes the colour of its component** (deep magenta in a
  magenta panel, blood in a blood box, the specialty's ink on a skill card).
  `--dc-roll-the-die-color` is replaced by `--dc-accent-ink`.
- **Fiction is a cavity.** `@fiction-excerpt` is an aged page sunk into a
  ragged hole in the wall: a dark torn rim, a hard shadow down the top and
  left, a lit lip at the bottom and right, deeper on a chapter opener. New
  tokens `--dc-fiction-depth`, `-depth-bg`, `-cavity`, `-lip`, `-rim`,
  `-hole`; `--dc-fiction-lift` and `-lift-bg` are removed.
- **Shape carries meaning.** Player rules and look-ups are machined chamfers;
  Dream-Master-only boxes are file folders (the `dm` section's tab carries the
  words, replacing its chip); danger and enforcement are sign plates; lore and
  cabal long asymmetric slashes; fiction, backstory, cult and flaws torn;
  choices ticket notches; gear tags; magic facets; organic boxes wobble. The
  eight alerts, every section kind, block, choice card, faction, entry, table
  and all ten specialties are re-cut to match, and every clipped edge is
  padded clear of its cut by 2pt or more.
- **Folio and chapter chips** are fixed-height boxes with their type centred,
  on recto and verso. The chapter chip is a stamped coupon in the chapter's
  colour, replacing the dashed outline.

- **Alerts: eight registers, eight silhouettes.** Each has its own fill value,
  edge and label. Bodies are italic, as before; the example's is upright.
  - note: the calm HUD-blue panel with a blue rail, as before.
  - warning: a light cream hazard sign: a yellow and black stripe rail, an ink
    frame and a yellow caution-tape label. It signals consequence.
  - dm: an ink slab with a cyan rail and a cyan chip. It signals the Dream Master
    only.
  - vibe: a barely violet flat sheet in one violet edge, italic, with no
    rail: the world's voice, not a slab.
  - origin: warm paper, a rust rail, a dog-eared corner and a crimson rubber-stamp
    label: second-person backstory.
  - location: the origin's document in map teal: a place written up.
  - visit: a fungi-green signpost with a map-pin label: a place.
  - example: a cyan rail with a taped-on label.
  New tokens `--dc-alert-frame`, `-label-bg` and `-label-pad` carry the frame
  and label chrome. The hazard rail, the dog-ear fold, the spray stencil line and
  the NPC card foot are drawn in vector (borders and clip-path), because
  gradients are dropped or rasterised in PDF/X. The DM and visit bodies are
  semibold (reversed type).
- **Section kinds read from their bar and sheet.** Panel keeps the solid accent
  bar on cream (magenta by default, the only kind a chapter re-themes); reference
  a pale HUD band; lore a deep violet bar over a lilac sheet; dm an ink bar with a
  cyan rule, a cyan rail and a Dream Master chip (cyan on ink is now the Dream
  Master's alone), with a strip of its own when it has no heading. `choose` is a
  printed form, not a panel: a paper sheet a hair lighter than cream, an ink
  edge, no bar or cut corners, an ink title over a double rule, heavy ink tick
  boxes, dotted write-in rules and a yellow *Choose* stamp. The title bar is
  one rule reading new tokens (`--dc-section-bar-mix` / `-bar-tone` / `-bar-fg` /
  `-bar-rule` / `-bar-rule-sub`, and `--dc-section-flag`); each kind sets them
  instead of repainting the bar, and so does the catalog. A block's band reads
  `--dc-block-title-rule` and `--dc-block-tag`.
- **Blocks: three registers.** `@block panel` stays HUD blue; `slate` is an ink
  body under a blood band with a stamped *Binding* tag (not magenta, not the
  Dream Master's cyan); `shard` is light zine paper with a torn foot and a taupe
  label strip, no accent hue.
- **Choice cards say which choice they are.** A Flaw is blood with a cracked edge,
  an Ideal HUD blue with a steady tablet shape, a Dream violet with a rising edge,
  each with a one-word chip and a kind-tinted quote. The kind sets
  `--dc-choice-accent`, `-surface`, `-tint` and `-kind`, and a card inside them
  reads them (the choice chrome is scoped to `@flaws`/`@ideals`/`@dreams`, so a
  gear entry or a faction keeps the plain card).
  The card name is the first `####`; the docs and snippets say `####` throughout.
- **Factions have their own silhouettes.** Megacorp a hard blue rectangle with a
  cyan-edged band, cabal violet with long corner cuts, cult blood and torn, enforcer
  an octagon with a hazard-stripe band and a yellow name label. The bands are
  vector (solid inset shadows; the enforcer's tape is a skewed dashed border), not
  gradients. New tokens `--dc-faction-surface`, `-band` (a box-shadow list),
  `-band-height`, `-pad-bottom`, `-badge-shape`, `-title`, `-title-bg` and
  `-title-pad`.
- **A creature's stat line is a chip.** The first line of an `@npc-stat`'s primary
  stat paragraph is set 12pt bold, cream on the block's colour (`::first-line`, no
  markup); the rest falls under it as a small-caps tag.
- **Entry cards differ by silhouette, surface and badge.** Gear is a hang tag
  (a paper card in a heavy ink frame, an eyelet, a rust rail), an augment a spec
  chip (a stepped notch, a cyan rule), treasure a gem (an octagon cut, a facet), a
  vehicle an industrial plate (an inner seam, a yellow badge), a drug a
  prescription label (the one rounded shape, an *Rx · Drug* pill). Every mark is a
  solid fill, border or clip, so it prints as vector in PDF/X (no gradients). New
  tokens `--dc-entry-radius`, `-ornament`, `-orn-inset`, `-orn-bg`, `-orn-border`,
  `-orn-clip`, `-orn-z`, `-frame` and `-badge-bg`, `-badge-fg`, `-badge-shape`,
  `-badge-radius`. Chips and tags never hyphenate. Field labels share one chip: effects are a solid teal frame
  with a +, side effects a dashed blood frame with a – (`--dc-field-edge-width`,
  `-edge-style`).
- **Catalog entries are kept whole.** An entry never splits across a column or a
  page (the catalog itself still splits between entries), and its title bar is a
  ledger band with an INVENTORY chip instead of an accent bar.
- **Procedure is off the wall.** `@procedure` is an instruction plate: a cream
  sheet with an ink frame and a hard shadow, a solid HUD-blue number strip, step
  text in ink and ruled dividers (`--dc-steps-accent`, `--dc-steps-surface`).
- **At-a-glance has a hierarchy.** The tile is a reversed label band over a large
  value, with an ink frame and a hard shadow (`--dc-at-a-glance-accent`, `-value`).
  The outcome ladder's chip column is `max(130px, 26%)` (`--dc-outcome-key-col`)
  so long band names wrap cleanly.
- **Definition is a dictionary page,** not a tinted note: cream, a heavy rule over
  it, the term set first as a blue headword; the shape is `none` by default.
- **The lede is the opening statement.** Upright semibold ink type at 13pt on a
  light panel (lighter than the wall) with a heavy accent rail and an ink foot rule
  (`--dc-intro-color`, `-size`, `-weight`, `-style`, `-rail`, `-rule`). Flavor is a
  rail and no box, in ink-dark. Contents and credits ledes keep body size.
- **NPC flavor lines** are a ruled line, not a box.
- **Chrome.** `.dc-tag` is an inline chip with a hard edge and an ink hairline
  (`--dc-tag-bg`, `-fg`, `-border`); `.dc-tape` is masking tape with torn ends and
  ink edges (`--dc-tape-shape`); `.dc-spray` is a stencil tag with a stepped edge
  and a dashed stencil line (`--dc-spray-stencil`) against the chevron's deep
  banner; the spec tweak fits one line; the NPC sidebar is a contact card with a
  blue ID band and an ink strip foot.
- **Specialties are told apart.** The title bands (path banner and specialty-intro
  title) are each specialty's own signal colour with its own register: an LED rim
  and a rule of LED dots on the tech specialties, a facet plane on the magic ones, a
  hazard-tape rule on Streetwarden, a torn bottom edge on Technosorcerer and Gutterdruid, all
  drawn as solid fills, dotted/dashed borders and clip-paths (no gradient, so they
  survive PDF/X). New tokens `--dc-band-rule`, `-rule-h`, `-tick`, `-tick-style`,
  `-tick-w`, `-rule-skew`, `-rule-bleed`, `-facet`, `-facet-width`,
  `-facet-clip` and `-rim`, and `--dc-path-code-*`, `--dc-path-chip-*`,
  `--dc-path-note-rail`. A path with no subtitle is the band alone.
- **The tier pill is the specialty's own.** `--dc-tier-bg`, `-fg` and `-edge`,
  set per specialty, replace the bronze, gold and silver by position (the
  `--tier-*` tokens are gone).
- **AP chips differ in grayscale.** Free is an unlit LED, a grey lens with a hollow
  lamp and an ink edge (it was the same blood red as increased), reduced is pale
  blue with a drawn down triangle, increased blood with a drawn up triangle (CSS
  shapes, not font glyphs), VAR deep magenta (cream on the bright one was 4.06:1),
  special amber with cream type.
- **Augmerc and Wirephreak swap colours.** The Augmerc is signal cyan (a
  teal-black LED rule with cyan ticks, deep-teal ink) and the Wirephreak deep
  magenta (a cyan LED rule with ink ticks); `--augmerc-*` and `--wirephreak-*`
  swap values. Their silhouettes are unchanged.
- **Proxy and Technosorcerer swap looks; Generalist leaves violet.** The
  Proxy is now electric indigo (`--signal-indigo`) with the tech-and-magic
  register (a centre gate notch, an LED rule, a facet plane), and the
  Technosorcerer takes the scorch-orange landfill-and-magic register (a burnt
  corner, a torn foot, a scorch patch, aged-paper card) that suits ritual on
  scrap. `--proxy-*` and `--technosorcerer-*` swap values to match, and every
  skill card, learning path, intro and specialty card follows. Violet is the
  world's colour (lore, vibe, cabal, treasure), so the Generalist is cool slate
  (`--crystal-slate`). The Technosorcerer's band is a shade lighter so ink on it
  holds 4.5:1.
- **New neutrals.** `--paper-form` (the `choose` sheet) and `--paper-zine` (the
  fiction excerpt and shard sheets).
- **Ink coverage under 280%.** Measured through the build's own PDF/X
  conversion: `--ink` is `#1e1d1c` (278%, was 284%) and `--ink-dark` is
  `#2f2622` (266%, was 271%). `--deep-rust`, `--fungi-rot` and six
  specialty darks are lifted to 268% or less. Every palette and identity token
  carries its measured CMYK and TAC. No raw `#000`/`#fff` remains in a
  `color-mix()`.
- **Pagination.** A panel of four blocks or fewer stays whole; a long panel
  never opens or ends on a single block; panel and callout text keeps three
  orphans and widows; skill cards split between ability rows.
- **Lore, dm and choose are sunk into the wall.** No drop shadow: the wall's
  top edge casts a hard shadow down over the sheet's top and its title bar, and
  a light lip runs along the bottom and right (`--dc-section-recess`, `-depth`,
  `-shade`, `-lip`). Panel and reference still hang. `@flaws`, `@ideals` and
  `@dreams` are choose sections, so they are recessed too.
- **Edges are solid; the dash is kept where it is the object.** Clip-path and
  border colour tell kinds apart. Solid now: the choose edge, the flaw card
  edge, the vibe edge, the example rail and its label, the cult rail, the shard
  rule, the skill-card continuation tab, procedure and definition dividers,
  `hr`, the stat-strip cells, the vehicle seam, the gear price tag, the NPC
  stat rule and the human-callout foot. Still dashed or dotted: the warning's
  hazard rail and the enforcer's band, the `##` slip foot and `.dc-spray`
  stencil line, write-in rules on a form, the origin stamp ring, the
  side-effect field frame, link and ROLL THE DIE! underlines, the LED ticks.
- **Labels are raised.** Every label stands off what it sits on with a hard
  2px ink shadow (`--dc-label-shadow`), or an inset bottom-and-right edge where
  a clip-path would cut it (`--dc-label-edge`). Every alert label is now a chip
  (`--dc-alert-label-bg` defaults to cream; `--dc-alert-label-shadow`).

### Fixed

- **No text on the wall from `@flaws`, `@ideals` or `@dreams`.** A headless one
  dropped its sheet on the assumption it held only cards; one that also holds
  prose or a table keeps its sheet.
- **`> [!NOTE]` alerts** from the gutterpress-gfm-alerts extension (`.gp-alert`)
  are drawn as the matching callout (note, tip and important as the note;
  warning and caution as the warning) instead of bare text on the wall.

- The learning-path title band lines up with the path frame's top-right cut
  for every specialty: it spans the frame and is cut from the same point list,
  where it stopped 12px short.
- The design guide's heading specimens sit on paper, not on brick.
- The folio and chapter chips are 0.225in tall with their type centred in
  them, and sit 0.025in below the text block (page margins are unchanged from
  1.6.3). The chapter chip takes the chapter's colour (named pages `dc-chip-<hue>`) and lost a
  stray notch.
- The `dm` section's folder tab stays with its box when the section splits
  across a page; it had left cyan type on grey paper.
- The page-level wall-text rules skip components (`[class*="dc-"]`), so a
  `@procedure`, `@lede` or `@toc` placed straight on a page keeps its look.
- Reversed type is semibold: slate and Surreal bodies, skill-tab names. Cream
  on the default magenta bar is 4.7:1 (`--dc-section-bar-mix` 90%); outcome
  band names are at least 4.5:1.
- Flaw, Ideal and Dream cards differ in grayscale (edge style, fill value,
  silhouette depth); `reference`, `lore`, `panel` and `dm` title bars differ
  in treatment, not only colour.
- A wrapped learning-path sticker chain never ends a line on its arrow.
- Heading slips keep with what follows, prose sheets take orphans and widows
  of 3, and `###`/`####` slips hang offset (`--dc-page-slip-gap`,
  `-slip-offset`, `--dc-heading-gap`).
- Tests guard the 10pt floor, page-level components, the Lucid/Surreal
  variants, opaque paint and repeating gradients.
- The tape divider's crimson dashes print in PDF/X: they were a repeating
  gradient, which PDF/X drops, and are now an ordinary gradient tiled every
  10px (#41).
- A learning-path banner contains its slanted band rule, so the overhang no
  longer widens the page and a book builds without `allowShrink`.

- **Contrast and type.** The special AP chip (ink on amber, 3.5:1), the tier pills
  (the accent failed 4.5:1 for 9px type on the magenta and orange bands), the learning-path
  subtitle (ink-smoke on `--paper-stain`, 3.4:1), the magenta title band (cream on
  bright magenta, 3.6:1; now the Wirephreak's) now pass 4.5:1, and the NPC flavor line is a ruled line on the paper instead of italic on a grey box. The DM alert
  body is set at the 10pt floor instead of 9pt.
- **A chapter no longer repaints the alerts.** The Dream Mastery chapter's override
  turned every alert grey-brown and rust in Part 2; the alert identity now survives
  re-theming. Its DM panel heading was ink on ink (an empty-looking bar) and is
  readable.
- **Names stay on one line where they can.** An NPC name in a two-column run,
  a catalog entry name and TECHNOSORCERER on its specialty card no longer wrap
  mid-name or orphan a letter.
- **Empty strips are gone.** A learning path with no subtitle or stickers is the
  band alone, not a band over an empty well.
- **The design guide's choice-card snippets work.** They wrote `### Name`, which
  core does not turn into the card heading (only the first `####` is); they now
  write `####`. The Part 2 Fodder description sat between the quote and the stat
  lines and was set as a stat line; it is now inside the quote.
- **README example.** The author-override example set `--dc-alert-accent`, a token
  that does not exist; it now sets `--dc-section-accent` on `.dc-section-panel`.
- A skill card no longer leaves two lines and empty cream on a page, and a
  page-level callout no longer pulls the previous block onto its page. The
  guide's sample book has no stub or one-card pages left.
- The guide's Introduction page sets its story in `@fiction-excerpt`.

### Removed

- **The highlight skill-card variant** (`#### Name | Tier | highlight`, `@skill {.dc-highlight}`) is gone, and the guide no longer describes a capstone skill: the game has none. A third `|` part in a skill heading is ignored.

## [1.6.3] - 2026-10-12

Content and markers by default, overrides when wanted: the defaults now do more,
so a book writes fewer `.dc-avoid-split`, `.dc-snug`, `{.dc-chevron}` and `gp-*`
classes, and every override that stays is documented and has a token a book can
set from its own CSS.

### Changed

- **Each kind of box has its own shape.** As the skill cards change shape per
  specialty, every section variant and boxed component now cuts its own corners,
  so its silhouette says what it is:
  - panel: top right (unchanged); reference: all four, small; lore: top left and
    bottom right, long; dm: top right and bottom left; choose: bottom right;
    catalog: both top; `@npc-stat`: both right; citizen walkthrough: top left.
    The title bar follows the panel's top corners. New tokens
    `--dc-section-cut-tl`, `--dc-section-cut-br`, `--dc-section-cut-bl` sit
    beside `--dc-section-clip` (the top-right cut).
  - callouts and alerts: top left and bottom left; `@card`: bottom left;
    `@faction`: both bottom; entry cards (`@gear` and its kinds): all but the
    bottom left; fiction excerpt: all but the top left; `@definition`: all but
    the top right. Each reads a `--dc-<component>-shape` token; a catalog's
    ruled entries keep the square box.
  - Shapes are paint only: no page breaks move (the Field Guide and SysOps
    paginate as before).
- **Fiction is set into the page.** The fiction excerpt reads as a recess, not a
  card: a hard inner shadow along the top and left and a light edge bottom and
  right (`--dc-fiction-shadow`), under its cut corners. The chapter-start excerpt
  drops its raised offset shadow (and the 6px right margin kept for it) and keeps
  its two ink rules.
- **Lore is violet, not brass.** `@section lore` and `@chapter lore` drop the
  amber bars on aged and light-brown paper: violet bars (`--brand-violet`) on the
  panels' clean cream, italic sub-heads in violet.
- **No tan boxes.** A treasure entry is violet on cream (rail, kind word and
  name in `--brand-violet`) instead of amber on the gold tint, and `@definition`
  sits on a pale HUD-blue tint of cream that matches its cyan rail instead of the
  orange tint.
- **ROLL THE DIE! stands out more.** Its underline is dotted, and its colour is the
  brand's deep cyber-magenta (`--brand-magenta-deep`) instead of `--blood`, which
  sat close to the body ink and is also the colour of other bold text. It keeps AA
  contrast on every paper (7.0:1 on paper-cream). A book that wants the old colour
  sets `--dc-roll-the-die-color: var(--blood)`.
- **A creature stays whole by default.** An `@npc-stat` with no `####`, or one (a
  species and its one variant), is one creature, read at one glance: it keeps its
  padding inside its box and moves to the next page rather than splitting, as
  `.dc-avoid-split` did. `.dc-avoid-split` on one is now redundant. A block with
  two or more `####` entries is unchanged (it breaks between entries, never inside
  one). `--dc-npc-stat-break-inside: auto` lets one split.
- **A catalog splits by default, and an explicit override still wins.** A
  `@section catalog` reads its own token, `--dc-catalog-break-inside` (default
  `auto`), because a run of entries kept whole leaves the foot of the page before
  it blank. An author's `.dc-avoid-split` on it still keeps it whole, as it always
  did, and so does `--dc-catalog-break-inside: avoid` from a book's CSS. A
  container's `--dc-section-break-inside` does not reach a catalog.
- **Keeping a box whole is a token per component.** `--dc-section-break-inside`,
  `--dc-catalog-break-inside`, `--dc-npc-stat-break-inside`,
  `--dc-skill-card-break-inside` and `--dc-faction-break-inside` are declared at
  `:root` (`avoid` or `auto`), and each component reads its own. `.dc-avoid-split`
  is now a setter of them (and of `--dc-section-edge: 0px`, which keeps a whole
  section's padding inside its box), so a book writes the same declarations for
  one box from its own sheet (`#core-loop { --dc-section-break-inside: avoid;
  --dc-section-edge: 0px; }`). A sheet that sets only the first still keeps the
  section whole; the second keeps the pagination identical to the class. Sections,
  skill cards and factions render as before. The skill card's `:not(.dc-avoid-split)`
  guards on its keep-with-next chains are gone: a card kept whole is unaffected by
  chains until it is taller than a page.
- **The space under paragraphs and list items is `--dc-flow-gap`.** `.dc-snug` is
  now a setter of it (0.04in), and a book sets it on any box. Unset, each
  component keeps its own spacing, so nothing changes until it is set. A
  `revert-layer` fallback in the template layer hands the margin back to the
  component while the token is unset.
- **Entry art has a default.** An image with no class inside a `@gear` entry
  floats right at half the card (`--dc-entry-art-width`, 50%), as
  `{.gp-right .gp-medium}` does. An image with no class on its own line under the
  credits colophon is a band across the foot of the sheet, the page's full width
  and `--dc-credits-art-height` (2.75in) tall, cropped to fit. Both read only an
  image with no class, so a `gp-*` class an author writes still wins (the plugin's
  layer outranks core's).
- **A front-matter title is a chevron by context.** The plugin writes `.dc-chevron`
  on the `h1` straight under `@page intro`, `credits` and `contents`, so those
  titles need no `{.dc-chevron}`; the class still works on any other heading and
  is not doubled where it is written. The snippets for the three pages no longer
  write it.

### Fixed

- **A ladder table keeps what the author wrote on it.** `{#id .class}` after a
  table of the five bands, outside a skill card and in one, was dropped with the
  table; it now lands on the `.dc-outcomes` element, with any other attribute.
- **`@procedure` keeps the attributes on its line.** The wrapper renders nothing,
  so `@procedure #steps .tight` lost its id and class; they now land on the list
  (the first, when there are several, so an id stays unique).

### Removed

- **Two selectors that matched nothing in the design guide or either book:**
  `.dc-skill-card:only-child` and `.dc-sidebar:empty`, and the
  `.dc-card.dc-faction.dc-avoid-split` rule the faction token replaces. The 94
  selectors that match nothing in the two books were checked against the design
  guide too: 79 are documented there (`.dc-stat*`, `.dc-tape`, `.dc-spec-tweak`,
  `.dc-npc-compact`, `.dc-img-float-*`, `.dc-sidebar`, the `@npc-stat` stat-line
  rules and others), and the rest are element baselines, a rule a test asserts, or
  the loose-list half of a live selector, so they stay (see
  `docs/cleanup-backlog.md`).

### Added

- **README: "Author overrides".** One section for the supported overrides: core's
  `gp-*` classes (a pointer to the Gutterpress guide), each plugin modifier with
  what it does and the token that does the same from a book's CSS,
  `@page-break`, `@columns`, `{#id}`, and the coming `[data-name]` hook. The
  "what are you writing" tables no longer list `.dc-avoid-split`, `.dc-snug` or
  `.dc-sidebar` as if ordinary content needed them, in the README and the design
  guide.
- **The catalog names every class an author can write.** `components.yaml`:
  `modifier:` takes a class or a list, `description:` is one line for every
  modifier and author-facing class, and `.dc-h3` … `.dc-h6`, `.dc-chevron`,
  `.dc-flush`, `.dc-spray`, `.dc-spec-tweak` / `.dc-no-top`, `.dc-sidebar` and the
  image floats are entries with their modifier, for the app's completions. The
  integrity test checks both.

## [1.6.2] - 2026-10-12

### Changed

- **`@gear` is the one item marker; the kinds are words on it.** `@gear augment`,
  `@gear treasure`, `@gear vehicle` and `@gear drug` give the cybernetic, magic
  item, vehicle and drug cards, each with the look and the small kind word it
  had. A bare `@gear` is general gear. The entries still share one card
  family and one check (an entry with no name, or with two, is reported), and a
  word that is not a kind is reported and read as general gear. A run still
  needs an `@end-gear` only after its last entry, and `@section catalog` takes
  `@gear <kind>` entries as it took the old markers. Entry cards now carry
  `data-gear="<kind>"`.
- **`@field specs` is the one SPECS box.** A `**SPECS:**` paragraph inside an
  entry, an `@npc-stat` or a skill was already that field; it is now the only
  way to get the box, since `@callout gear` drew the same one.
- **The card footer is tagged by the plugin alone.** The `blockquote:last-of-type`
  fallback beside `.dc-card-footer` is gone from `section.css`; the plugin
  always tags the footer.
- **A specialty's last learning path clips its card shadows.** The poster
  shadow hangs 6px below a skill card; when the last card of a specialty ended
  in the last 6px of a page, that overhang alone opened an empty page before
  the next chapter. `.dc-specialty > .dc-learning-path:last-child` now clips
  its block overflow (`overflow-y: clip; overflow-clip-margin: 8px`), so a book
  no longer needs its own rule for it.
- **A field may split between lines, as the callout it replaced did.** `.dc-field`
  no longer has `break-inside: avoid` and sets `orphans: 2; widows: 2`, so the
  label chip stays with the first two lines of its text and no single line is
  left alone at either end. A short field still stays whole. The 30 SPECS boxes
  that were pushed whole to the next page no longer cost a book pages.
- **Skill card text never leaves one line alone at a page edge.** Paragraphs,
  list items and ability text inside `.dc-skill-card` set `orphans: 3; widows: 2`.
  Chromium keeps the orphans and drops the widows when a paragraph is too short
  to satisfy both, so the body's 2 + 2 let a three-line paragraph split 2 + 1;
  with 3 it moves whole. Cards still split by default.
- **A panel's bottom edge is paint, not layout, so it cannot open a page.**
  Since 1.4.1 the `::before` surface and `::after` shadow layers extended below
  the box by `--dc-section-edge` (a negative `bottom`). That extension is
  positioned content, and when a panel ended in the last pixels of a page, such
  as a `@section reference .dc-snug` pulled back to fit, Chromium fragmented it
  onto a page of its own holding only the panel's bottom rule: on a book's last
  chapter, the page DriveThruRPG needs fully blank. The layers are now exactly
  the box, and the edge and the shadow's 3px hang below it as `box-shadow`
  copies pushed down by `--dc-section-edge`, with the clip-path reaching down
  to match, so a panel looks as before and opens no page.
- Comments in the plugin, stylesheets, catalog, snippets and docs that described
  removed code, files or behaviour are gone or rewritten. No declaration or
  behaviour changed with them.

### Removed

- The `data-break-inside="avoid"` attribute on skill cards, outcome ladders and
  card sub-lists. Nothing read it since the pagination polyfill was removed;
  break control is the CSS `break-inside` rules.
- `@augment`, `@treasure`, `@vehicle`, `@drug` (and their `@end-` forms):
  write `@gear <kind>`. They are tombstoned in `components.yaml`.
- `@callout gear` and `> [!GEAR]`, with `.dc-gear-callout`: write `@field specs`.
  `components.yaml` has a tombstone for each.

### Moving from 1.6.1

| Before | Now |
|---|---|
| `@augment` … `@end-augment` | `@gear augment` … `@end-gear` |
| `@treasure` … `@end-treasure` | `@gear treasure` … `@end-gear` |
| `@vehicle` … `@end-vehicle` | `@gear vehicle` … `@end-gear` |
| `@drug` … `@end-drug` | `@gear drug` … `@end-gear` |
| `@callout gear label="SPECS"` … `@end-callout` | `@field specs` … `@end-field` |
| `> [!GEAR]` | `@field specs` |

Any other `@callout gear label="…"` becomes `@field specs label="…"` for a
one-paragraph box, or `@callout note` (or `warning`) for a longer note. The old
spellings are not recognised any more: a marker line prints as text, and
`@callout gear` reports an unknown variant. A book that sets its own rule on
`.dc-gear-callout` should move it to `.dc-field-specs`.

## [1.6.1] - 2026-10-12

### Changed

- **Faction cards split across pages.** A `@faction` profile runs to half a page
  or more; kept whole, a chapter of factions left half-empty pages. It now
  splits between paragraphs like an entry; the name stays with its first lines,
  and `.dc-avoid-split` on the marker keeps one whole.
- **The outcome ladder keeps its table's header.** The two header cells
  (`Roll | Result`, `d20 | Repair Time`, …) now sit in the ladder's label bar
  over the two columns, instead of being dropped for a fixed "Outcomes" label.
  A table with an empty header, and `@outcome`, still say "Outcomes". The bar
  is the same height, so no page moves.
- **ROLL THE DIE! is set in the text, not as a chip.** The phrase (and ROLL A
  DIE!, ROLLS A DIE!, ROLLING THE DIE!) keeps the font and size of the text
  around it and is bold, in a contrasting colour (`--dc-roll-the-die-color`,
  default `--blood`), and underlined.

### Removed

- `--dc-roll-the-die-border`: the phrase has no border any more.

## [1.6.0] - 2026-10-12

### Added

- **The d20 ladder is recognised by its bands.** A two-column pipe table whose
  first column holds exactly the five standard bands (`20`, `11-19`, `6-10`,
  `2-5`, `1`, in either order) is drawn as the coloured outcome ladder, in a
  skill card or anywhere else, whatever its headers say (`Roll | Result`,
  `Result | Effect`, empty). A band is read however it is typed (`11-19`,
  `11 – 19`, `**20**`) and shown as `11–19`. Any other set of bands (six bands,
  a split at 10) stays a plain table. Before, only a `Roll | Outcome` header
  triggered it, and only inside a skill card.
- **`@roll-table`**, a neutral random-table component for tables with equal
  bands (`1-4`, `5-8`, …): a caption with a die chip (`die=d20`, any `dN`) and
  a `label`, a mono range column, equal-weight rows and no tier colours. The
  table inside stays a plain pipe table and is never read as a ladder.
- **Four kinds of text, as words on `@section`:** `reference` (a look-up:
  HUD blue, a pale title band, tight rows), `lore` (the world: brass on aged
  paper, a long shard corner, italic sub-heads), `dm` (behind the screen: an ink
  bar with a Dream Master chip on a cold body) and `choose` (a choice the
  player writes on the Citizen File: a lighter form sheet, dotted write-in
  rules, tick boxes, a "Your choice" chip, in the chapter's accent). Each is a
  panel plus one class that sets the panel's tokens, with no marker of its own.
  New tokens `--dc-section-tab`, `--dc-section-tab-bg` and `--dc-section-tab-fg`
  draw the chip. `@flaws`, `@ideals` and `@dreams` are now `choose` sections
  with their own class.
- **`@callout example`**, the one spelling for a worked example: a dashed cyan
  edge, a taped-on label, upright text. It replaces `@block shard label="Example"`
  and `**Example:**` paragraphs.
- **`@faction megacorp | cabal | cult | enforcer`**, an organization's profile:
  a card whose rail and kind badge take the kind's colour (`--dc-faction-accent`,
  `--dc-faction-badge-fg`). `label="…"` names a badge of your own.
- **`@npc-stat compact`** for a small creature, a companion or a drone: no
  panel, a framed box, the two stat lines as chips side by side.
- **The stat strip.** A table with an `HP` column and a `Damage` column is set
  as a strip of labels and big numbers (a cell holding only a number is set large) wherever it sits, with no marker
  (`--dc-stat-strip-accent`, `--dc-stat-strip-value`). A creature inside a
  skill's ability text needs this: a section marker there would end the skill.
- **A chapter-start page with no fiction excerpt still opens like a chapter.**
  The `# Title` is a band in the chapter's accent and the paragraph under it is
  the lede (an `@lede` keeps its own look). A page with a fiction excerpt is
  unchanged.
- **`@definition` reads as a glossary** when it holds a run of `#### Term`
  entries: a small mono-caps term, a dashed rule between entries, and the block
  may split between them. A `---` inside is the same dashed rule.
- `| highlight` on a skill heading is documented as the capstone look (the
  card that pays off a path); it is not a new word.

- **Entry cards: `@augment`, `@treasure`, `@vehicle`, `@drug`.** Cybernetics and
  mods, magic items and relics, vehicles, and drugs and consumables each get
  their own marker, snippet and catalog entry. They share one card style family
  (`.dc-entry`) and each kind is a token setter on it (rail colour, name colour,
  surface, and a small kind word over the name), so the CSS stays small. Existing
  entry markdown (`#### Name`, a blockquote tagline, a `**SPECS:**` paragraph,
  prose) works unchanged inside them. An entry with no name, or with two names
  run together, is reported as a problem.
- **`@field`, and bold labels that mean it.** A labelled field with variants
  `specs`, `traits`, `equipment`, `effects`, `side-effects` and `requires`; the
  default label is the variant's name and `label="…"` replaces it. Inside an
  entry card, an `@npc-stat` and a `@skill`, a paragraph that opens with a label
  the books already write (`**SPECS:**`, `**Traits:**`, `**Equipment:**`,
  `**Effects:**`, `**Side Effects:**`, `**Requires:**`, `**Wirephreak Gear:**`,
  `**Cybersurgeon Instrument(s):**`, `**TECHNOENHANCEMENT:**`) becomes the same
  field, so books need no content change. The labels are one table in
  `plugin.js`.
- **`@section catalog`.** A panel for a run of entries that rules them instead of
  boxing them: each entry takes a rule in its own accent colour over it, so the
  hand-typed `---` between entries is not needed (one left in draws nothing).
  Write `@columns 2` under the intro as before.
- New tokens `--dc-entry-accent`, `--dc-entry-ink`, `--dc-entry-surface`,
  `--dc-entry-rail`, `--dc-entry-rule`, `--dc-entry-kind` and
  `--dc-field-accent`, `--dc-field-surface`, `--dc-field-fg`,
  `--dc-field-label-fg`.

### Changed

- **Skill cards split across pages by default.** A whole card is a third to half
  a page, so keeping each one atomic left most specialty pages holding one card
  and a third of the sheet empty. A card now splits at sensible places: it never
  opens with only its tab, an ability row is never cut, a lead-in stays with what
  it introduces, and the last block stays with the one above. `.dc-avoid-split`
  (written on the `@skill` line, as on a section) keeps one whole.
  `.dc-allow-split` is retired: it is the default.
- A table of five bands now shows its roll as `11–19` (an en dash) however the
  author typed it, and its tier and name come from the band.
- `@gear` is now an entry card (`dc-card dc-entry dc-gear`) and takes a `####`
  name as well as `###`; its rules moved from `section.css` to the new
  `styles/components/entries.css`. `@callout gear label="SPECS"` still works.

### Removed

- `@glossary` and `.dc-terms`: write `@definition` (a run of `#### Term` entries,
  or `**Term** — gloss` paragraphs).
- `@sidebar-box` and the `--dc-sidebar-box-*` tokens: write `@definition` (a
  `####` heading, `---` and body make the same box).
- `@section aside`: write `@callout`.
- `@sidebar` and `--dc-sidebar-surface` / `--dc-sidebar-border`: write
  `@callout note .dc-sidebar`. `.dc-sidebar` remains as a float placement only.
- `@block codex` (`.dc-codex`): write `@section reference` for a look-up panel, or `@block panel` for a small box inside a section (a section cannot nest).
- `.dc-allow-split` on `@skill` (see above).

## [1.5.0] - 2026-10-12

Needs **Gutterpress 0.11.17 or later**: that core resolves the variant
words on `@section`, `@page` and `@chapter` that this release declares.

### Added

- **Page and chapter words.** `@page chapter-start`, `intro`, `credits`,
  `contents` and `citizen-file` write `dc-page-<word>`; `@chapter rules`, `lore`,
  `citizen-file` and `specialty` write `dc-chapter-<word>` and set the section
  colour of the chapter (rust, brass on aged paper, magenta-deep, blue-dark).
  A location only sets tokens; it never draws a component's chrome. Snippets
  and catalog entries for each word.
- **Panel edge tokens.** `--dc-section-clip` (the chamfer, 18px) and
  `--dc-section-rail` (the rail, 5px) are read by the panel's `::before` and
  `::after`; `--dc-section-gap` and `--dc-section-grow` set the space below a
  panel or flat section and let a flat section fill a flex-column page.
  `--dc-intro-gap`, `--dc-intro-pad-bottom` and `--dc-toc-rail-y`,
  `--dc-toc-rail-x`, `--dc-toc-shadow`, `--dc-toc-badge` do the same for the
  lede and the contents card.
- **Section variants: `@section panel`, `@section flat`, `@section aside`.**
  A bare `@section` is now core's plain box and this package styles nothing on
  it; the look comes from a word after `@section`. `panel` is the card the bare
  section used to be (cream substrate, accent rail, clipped corner, shadow,
  title bar). `flat` is the rail on a plain host with no card, the look the
  intro section and the credits colophon share (its extra shadow is the new
  token `--dc-section-drop`). `aside` is an inset note, built
  on the `@sidebar-box` treatment with its rail on `--dc-section-accent`.
  Needs Gutterpress with page, chapter and section variants. A test now fails
  if any rule in `styles/` matches `.section` without a `dc-` class.
- **The section components are words on `@section`.** `@npc-stat` is
  `@section npc`, `@fiction-excerpt` is `@section fiction`,
  `@citizen-walkthrough` is `@section walkthrough`, `@card-grid` is
  `@section cards`, and `@flaws`, `@ideals` and `@dreams` are
  `@section flaws`, `@section ideals` and `@section dreams`. Each pair writes
  the same classes. The card-like ones (`npc`, `walkthrough`, `flaws`,
  `ideals`, `dreams`) now also carry `dc-section-panel`. `@gear` and
  `@outcome` are not sections, so they have no word.
- **`.dc-avoid-split`.** Keeps a section whole: it moves to the next page rather
  than splitting. Sections now split by default.
- **`@fiction-excerpt` has its own look.** Aged paper (`--paper-aged`), no
  rail, no title bar, narrative leading, and the first image floats. On a
  chapter-start page (`@page chapter-start`) it takes
  the heavier opener edge, 2px ink rules and an offset shadow, so a book no longer
  needs its own rule for it. New tokens: `--dc-fiction-rule`,
  `--dc-fiction-shadow`.
- **`@gear` is styled.** A card with an orange rail; the name, the italic
  tagline and the bold price line are picked out by shape, and a trailing
  `@callout gear label="SPECS"` sits a gap below the body. It was a bare card
  before.
- A callout directly before a panel now has a gap between them.
- Snippets `section-panel`, `section-flat` and `section-aside` for the snippet
  picker, and catalog entries for the three variants and `.dc-avoid-split`.

### Changed

- README: books commit the manifest pin, not `plugins/npm/` (Gutterpress ignores the
  downloaded copy and restores the pinned version on a fresh clone); installing a
  version removes the old copy, so the manual `git rm` step is gone.
- Documentation: a "Pick a section" table (in the README and at the start of the
  design guide) maps what you are writing to the marker; `components.yaml` now
  lists every marker, section, page and chapter word and modifier with its
  snippet, and names the replacement for each retired item (`@tabbed`,
  `@column-panel`, `@sidebar inset`, `.dc-plain`, `.dc-allow-split` on a
  section, the labelled opener); a new test fails when a declared word has no
  entry or snippet. `docs/` describes the section variants, the page and
  chapter words and the two rules that govern them. A spelling pass over the
  design guide, docs, catalog, snippets and comments fixed one mistake (a
  stylesheet comment).
- **Page templates are token-only.** The rules for the contents, credits, intro
  and chapter-start pages set `--dc-*` tokens on the components they adjust (the
  lede, the contents card, the flat section) and style only the page's own
  element and plain elements; the components read the tokens. The credits
  colophon's flex column is gone (its type size moves to the flat section's
  children, its growth and bottom gap to tokens) and the intro chevron's
  redundant margin and shadow resets are dropped. A test fails if a rule keyed
  on a page or chapter class declares anything but custom properties on a
  component.
- **Core's `@page full-bleed` and `.dc-full-page` are one page.** Both get the
  plate geometry and the package's `full` named page.
- **A bare `@section` no longer looks like a card.** Write `@section panel`
  where you want the card. A bare `@section` still groups its content and now
  has no surface, rail, shadow or title bar. The first heading in it is an
  ordinary heading.
- **`@section .dc-npc-stat`, `.dc-citizen-walkthrough`, `.dc-flaws`,
  `.dc-ideals` and `.dc-dreams` no longer get the card.** The card now comes
  from `.dc-section-panel`, which the marker and the word write beside the class.
  Use `@npc-stat` (or `@section npc`) and the like; the raw class spelling is a
  plain section.
- **The intro section and the credits colophon are `@section flat`.** The rules
  that matched `.page-intro > .section` and `.section.credits-colophon` now match
  `.dc-section-flat` on those pages, and set only `--dc-section-accent` and
  `--dc-section-drop`. Write `@section flat` in place of a bare `@section` under
  an intro lede and of `@section .credits-colophon`.
- **Sections split across pages by default.** Nothing in this package sets
  `break-inside` on a section any more, including inside `@columns` and for
  an `@npc-stat` with no `####` entries. Add `.dc-avoid-split` to keep one whole.
- `@card-grid` no longer sets its own surface, padding or `break-inside`; it is a
  bare wrapper with a top margin.

### Removed

- **The raw page spellings are no longer styled.** `@page .page-chapter-start
  .dc-chapter-start`, `@page .page-toc`, `@page .page-credits .dc-credits`,
  `@page .page-intro` and `@page .dc-citizen-file-page` still render their
  classes but get no template rules and no named page (so the footer, margins
  and masthead are gone). Write the word instead: `@page chapter-start`,
  `contents`, `credits`, `intro`, `citizen-file`. Book rules keyed on the old
  classes (`.page.page-chapter-start.dc-chapter-start.chapter-03 …`) key on
  `.page.dc-page-chapter-start.chapter-03 …`.
- **`.dc-allow-split` on sections.** Sections split by default, so there is
  nothing to allow. Delete it from `@section` and `@npc-stat` lines; add
  `.dc-avoid-split` where a section should stay on one page. `@skill
  {.dc-allow-split}` is a separate switch on skill cards and is unchanged.
- **`.dc-plain` and the `--dc-section-break-inside` token.** A bare `@section`
  is already plain. Write `@section` where you wrote `@section .dc-plain`. The
  `@columns` rule in `dc-native.css` that set the token, and the `@npc-stat`
  rules that only existed to flip it, are gone.
- **`.credits-colophon`.** See Changed: write `@section flat`.

- **`@tabbed` and `.dc-tabbed`.** The hung-tab section (the heading cut out
  as a tab above the panel) had no use in either book, and its two tokens
  `--dc-section-tab-overlap` and `--dc-section-tab-indent` go with it. Write a
  `@section panel`: its first heading prints as the bar across the top.
- **The labelled chapter-opener styling.** A `@chapter C.01` followed by
  `@page intro` no longer gets the stacked `C.01` badge, the chevron title or
  the clipped panel: the rules that keyed on
  `.chapter[data-chapter-label] > .page[data-page="intro"]` and the
  `.chapter-opener` badge are gone, with the `--dc-chapter-opener-*` tokens,
  `--fs-chapter` and `--augmerc-deep`. Gutterpress core still writes
  `data-chapter-label` and `.chapter-opener`; this package no longer styles
  them. Open a chapter with `@page chapter-start` and a
  `# Title`, as both books do. The design guide's chapter-opener, specialty
  overview and rules chapters now use that form.
- **`@sidebar .inset` and `@page .page-sidebar`.** The full-height rail pinned
  to a page edge, the template that reserved its column, and the tokens
  `--dc-sidebar-inset-column`, `--dc-sidebar-inset-gutter`,
  `--dc-sidebar-callout-accent`, `--dc-sidebar-callout-bg` and
  `--dc-sidebar-accent` are gone. `@sidebar` itself (the floated box) stays,
  and `@sidebar` no longer takes an `inset` variant word. For a short aside in
  the text flow, use `@sidebar-box`.
- **The forced 1.6 line height on the chapter-start page's paragraphs.** The
  rule `.page-chapter-start.dc-chapter-start p` reached every paragraph on the
  wrapper, including ordinary sections on the sheets after the title. Those
  paragraphs now take the book's normal leading. Set `line-height` in your
  own sheet if a chapter opener needs looser text.

## [1.4.1] - 2026-10-11

### Fixed

- **A splittable section that ends flush at a page foot no longer leaves a
  nearly blank page after it.** When a `.dc-allow-split` section (or an
  `@npc-stat` with `####` entries) filled its last page to the foot, its
  bottom padding, and the card edge and shadow that cover it, moved to the
  next page as a thin strip. The card's bottom edge now takes no layout space
  on those sections: the surface and shadow layers hang below the box into the
  margin, and the margin below grows by the same amount, so nothing after the
  card moves. Sections that cannot split are unchanged. An element with a
  top margin over 12pt (such as `.dc-tape`) directly after a splittable
  section now sits up to one padding closer to it.

## [1.4.0] - 2026-10-11

One way to set content in columns: Gutterpress core's `@columns N` …
`@column-break` … `@end-columns`. Everything else this package did with
columns is removed or now takes that marker. **This release needs
Gutterpress 0.11.17-alpha.6 or later**: that core draws the column hairline
(`--gp-column-rule`), reads a bare `@columns` as two, lets `@section`s sit
inside an `@columns` run, and no longer splits a keep-together section that
follows other content. Two rules here that only undid that last core
behaviour (on a single-creature `@npc-stat` and on a section after a
`.dc-intro` lede) are removed with it.

### Changed

- **`@columns` works inside a `@skill` card.** A `@columns 2` … `@end-columns`
  run (and any `@column-break` in it) used to end the card at the marker, so
  the columns and everything after them landed outside the card. They now stay
  in the card's body, in place.
- **`@card-grid`, `@npc-stat`, `@citizen-walkthrough` and the credits
  colophon take `@columns 2` inside them.** `@card-grid` no longer sets its own
  columns: write `@columns 2` around its cards (the grid keeps its chrome reset
  and card density). An `@npc-stat` keeps creatures whole and breaks between
  entries whether they sit directly in the block or in an `@columns` run in it
  (a one-creature block follows a section at a page foot without splitting, and
  the bar is never left alone above an empty first row);
  a walkthrough keeps the two-line heading height in its column runs. The
  credits snippet writes the colophon names in `@columns 2` instead of a
  `dc-colophon-grid` div.
- **The column gap and hairline are two tokens, set once.** `--gp-column-gap`
  (the gutter) and `--gp-column-rule` (a 1pt hairline) are set at `:root`
  instead of by rules on `.gp-columns-2` / `.gp-columns-3`. Three columns now
  use the same gap as two (0.15in, was 0.18in). The hairline needs the next
  Gutterpress; until then no column rule is drawn. `.dc-card-grid` and the
  credits colophon set `--gp-column-rule: none`, as they never drew one.
- The rules that let a section or a callout fragment inside a column run now
  match any run (`@columns N`, or a count class on a panel), not only the
  two- and three-column count classes; the guard on a page that was itself a
  column run (`@page .gp-columns-2`) is gone with that form.

### Removed

- **`.dc-two-col` (`@skill {.dc-two-col}`) is gone.** A card that wants columns
  wraps just that part of its body in `@columns 2`; the flavor line and sub-headers
  stay full width. Books that wrote the class should replace it.
- **`.dc-cards-two-col` is gone.** Written on a wrapper (typically
  `@specialty .augmerc .dc-cards-two-col`), it set every skill card inside
  two-column, which broke the layout of cards that should not be columned:
  short blocks split into one-line fragments, a lone line in the right
  column, list blocks divided unevenly. A wrapper no longer decides its
  cards' columns. A card that needs two columns says so itself with
  `@columns 2` inside it, and a section of running text uses core's
  `@columns 2`. Books that wrote the class should delete it from their
  `@specialty` lines; until they do it does nothing.
- **`.column-break`** (`---{.column-break}`, an `<hr>`): write core's
  `@column-break`.
- **`.dc-colophon-grid`**, **`.dc-at-a-glance-cards`** (a three-across grid;
  keep the `.dc-at-a-glance-card` cards and set them in `@columns 3`), and the
  `column-fill: balance` rule on `.gp-columns-2` / `.gp-columns-3` (it restated
  the CSS default).
- The `.gp-grid-2` / `.gp-grid-3` support added in 1.3.0: the float-containment
  default is a plain `:where(.section) { display: flow-root }` again, and the
  grid-row spans for a panel's header bar are gone. A long run of gear entries
  packs two-up in `@columns 2` inside a `@section .dc-allow-split`.
- **`@column-panel` / `.dc-column-panel` are gone.** Columns have one spelling,
  core's `@columns N`. Write a plain `@section` with the body in `@columns 2`;
  the heading and intro paragraph stay above the run, full width. Before:
  `@column-panel .gp-columns-2` … `@end-column-panel`; after: `@section` / `##
  Heading` / `@columns 2` … `@end-columns` / `@end-section`. The migrated
  panel looks like a normal `@section` card.

## [1.3.0] - 2026-10-11

### Changed

- **The die chip now covers every wording of the instruction and no longer
  disturbs the line it sits in.** Besides `ROLL THE DIE!`, the chip wraps
  `ROLL A DIE!`, `ROLLS A DIE!` and `ROLLING THE DIE!` (uppercase, as written;
  the text is never altered). It is redrawn as a stamped label (cream fill,
  blood-red lettering, magenta rule and offset shadow) set as a plain inline
  box, so a line holding a chip keeps the line height of the lines around it
  and a chip never splits across two lines. Headings are left as plain heading
  text. `--dc-roll-the-die-color` and `--dc-roll-the-die-border` work as before. (#18)
- **A run of cards or gear entries can pack two-up** (#15). Core's `.gp-grid-2` and
  `.gp-grid-3` did nothing on a `@section` or `@column-panel`: the plugin's
  float-containment default (`display: flow-root`) sat in a later cascade layer
  and beat core's `display: grid` at any specificity, so every card took a full
  row. The default now steps aside for the two grid classes, and the header bar
  and preamble paragraph of a grid panel span the first row.
  `@column-panel .gp-grid-2 .dc-allow-split` is the gear and item layout; the
  design guide's Gear section shows it.

### Fixed

- A heading word wider than its box now breaks instead of running under the
  next column or being clipped at the edge. This applies to `h1`-`h6` and the
  `.dc-h3`-`.dc-h6` looks in every context (a two-column run is about 3.4in
  per column), not only inside cards. Headings whose words fit are unchanged,
  and an author's soft hyphen (`&shy;`) still picks the break. (#13)
- In a loose bulleted list (blank lines between items) the `»` bullet no longer
  prints alone on a line above the item's text. A loose item's text is wrapped
  in a paragraph, so the bullet is now drawn on that first paragraph and sits
  inline with the first line, in alerts and callouts too. Tight lists and
  every other list render exactly as before. (#17)
- **`@npc-stat` blocks with `####` entries no longer split a creature across
  pages or columns** (#16). The block may now break between entries (so
  `@npc-stat .gp-columns-2` no longer jumps whole to the next page and leaves
  a large empty area), the title bar stays with the first entry, and each
  entry's name, stat lines and traits are kept together. Add `.dc-allow-split`
  for an unusually long entry. A block with no `####` is unchanged.
- The chapter opener's `# Title` is never split across two sheets: it keeps
  together and stays with the block after it, so a long opener moves the
  whole title to the next page instead of leaving one line of it at the
  foot of the page before. (#12)
- A callout label (`@callout gear label="SPECS"`, `[!NOTE]`, any variant) no
  longer sits alone at the foot of a column or page with its body in the next
  one: `.dc-alert-label` now carries `break-after: avoid`, which matters in the
  multicol runs where a callout is allowed to split. A `@column-panel` header
  bar can still be left at a page foot when its first block is not a
  paragraph; that is a Chromium limit (it ignores `break-after: avoid` on a
  `column-span: all` box), documented in `section.css`. (#14)
- **A split column panel that ends in an `@card` or `@outcome` shrinks to its
  content** (#15). Both drew a decoration with an absolutely positioned box,
  which stopped Chromium balancing the panel's last fragment: it ran the full
  page height, so the next panel could not start beneath it. The `@card` body's
  decorative tick is now the skill card's alone (it was never part of the
  `@card` primitive's tokens), and the outcome ladder's inner hairline is an
  inset shadow.
- **A column panel that ends flush with the page foot no longer spills its
  bottom edge onto an extra page** (#15). The panel's bottom padding and rule
  are painted as shadows below a box that ends with its content, so there is
  no trailing box edge to push to the next sheet. Same picture, same spacing;
  a neighbour with a larger top margin than the panel's bottom margin can now
  sit up to 10px closer, because the padding that used to sit inside the panel
  no longer adds to that gap.

## [1.2.0] - 2026-10-10

Requires Gutterpress 0.11.16 or newer (the desktop app or CLI): older
versions reject the `section: true` markers below and do not report a
mistyped `@callout` variant (`unknown_variant`).
Books pinned to an earlier gp-dimm-city are unaffected until re-pinned.

### Changed

- **Eleven plain wrappers are now declared in a `markers` table** instead of
  being hand-written in the plugin's state machine: `@sidebar`,
  `@sidebar-box`, `@definition`, `@specialty-intro`, `@specialty-art`,
  `@specialty-card`, `@gear`, `@toc`, `@lede`, `@glossary` and `@block`.
  Gutterpress core now parses, nests and closes them, and the editor lists
  them. The emitted elements and classes are unchanged; rendering the design
  guide and both books through the old and new plugin gives the same HTML
  apart from the attributes listed below. The state machine loses about 300
  lines.
- New on these wrappers: `data-source-range`, `data-label="…"` on a labelled
  `@block`, and `data-sidebar="inset"` when written `@sidebar inset`.
- `@sidebar inset` works beside `@sidebar .inset`. `@block panel|slate|shard|codex`
  works beside `@block .dc-panel` (the `.dc-*` class form is unchanged).
- `@lede`, `@toc` and `@glossary` now accept extra classes and an `#id`,
  as the other wrappers always did.
- `@specialty-card`'s `data-position="odd|even"` now comes from a small core
  rule that numbers the cards in document order, as before.
- Snippets for `@sidebar-box`, `@glossary`, `@toc` and `@specialty-intro`.
  The `@block` snippet uses the variant word, and the chapter-start snippet
  opens its excerpt with `@fiction-excerpt`.
- **Nine section-styled components are declared as real core sections**
  (Gutterpress 0.11.16, `section: true`): `@column-panel`, `@tabbed`,
  `@card-grid`, `@citizen-walkthrough`, `@fiction-excerpt`, `@npc-stat`,
  `@flaws`, `@ideals` and `@dreams`, each with an `@end-…` closer and a
  snippet. `@npc-stat` is exactly `@section .dc-npc-stat`: same element, same
  classes, so every book that writes `@section .dc-…` renders as before.
  Modifier classes stay author classes (`@column-panel .gp-columns-2`). No
  variants: none of these is styled per specialty. The design guide uses the
  new markers; `components.yaml` lists them as plugin-origin, and its
  `card-variants` entry now describes `.section.dc-flaws` (the class the CSS
  actually selects).
- **`@specialty`, `@learning-path` and `@skill` are declared too, then
  transformed** ("declare, then transform"). Core now opens, nests and closes
  them, and two ordinary markdown-it core rules (`dcLearningPaths`,
  `dcSkillCards`, over a small inlined `forEachComponent` helper) rewrite what
  sits inside: the path's title, subtitle and sticker chain, `data-path-ref`,
  and one skill card per `####` heading. The state machine drops from 865 to
  468 lines (`plugin.js` is 97 lines shorter overall, new rules included):
  its skill, path and specialty flags and branches are gone. `@continue`
  inside a skill's card still opens the
  `{name} ▸` continuation card; the classifier that claims it ahead of core
  now reads core's marker tokens instead of the raw paragraphs.
- **`@card`, `@outcome` and `@procedure` are declared and transformed the same
  way.** Three more core rules (`dcCards`, `dcOutcomes`, `dcProcedures`) run
  ahead of the skill rules and rewrite what sits inside each. The state
  machine drops from 468 to 122 lines: it now holds only `@callout`,
  `@dm-note`, `@tape`, the retired `@roll-table` / `@options-table` no-ops and
  the image-only paragraph class. `plugin.js` is another 208 lines shorter
  (1,765 to 1,557), new rules, validation and docs comments included. The
  emitted HTML is unchanged: rendering the design guide and both books
  through the old and new plugin gives the same markup apart from the
  attributes and the one page listed below.
  - `@card` is `div.dc-card` with its heading, pull quote, body and footer as
    before, and takes classes, `#id` and `key=value` as before.
  - `@outcome` is `div.dc-outcomes`; `flush` is now a declared variant (it
    adds `.dc-flush` and `data-outcome="flush"`), and `@outcome .dc-flush`
    works too. The compact form (rows with no blank lines) still works.
  - `@procedure` still renders only the `ol.dc-steps`: its declared wrapper is
    hidden, so no `div` appears in the HTML.
  - A `@card`, `@outcome` or `@procedure` inside a skill stays inside the
    skill's card, as before.
  - New on cards and outcomes: `data-source-range`, so the editor can map them.
- **More structure checks.** An `@outcome` line that is not `roll | name |
  text`, a table, list or heading inside an `@outcome` (they are left out), an
  `@outcome` with no rows, and a `@procedure` with no numbered list are
  reported in plain words, at the line.
- `@specialty augmerc` is the new spelling for a specialty (names:
  `augmerc`, `proxy`, `streetwarden`, `gutterdruid`, `cybersurgeon`,
  `wirephreak`, `technosorcerer`, `etherlock`, `dualist`, `generalist`, each
  styled by `.dc-specialty.<name>`). `@specialty .augmerc` and
  `@specialty {.augmerc}` work unchanged and give the same element.
  `data-path-ref` reads the enclosing specialty's variant or class, so
  `@specialty .augmerc` still gives `AUG1`.
- **Structure checks, in plain words.** Skills sitting directly in a
  `@specialty` are reported once per run, at the first one ("This skill (and
  any right after it) is outside a learning path…"), and so
  is a `@learning-path` or `@specialty` that starts inside a skill. The usual
  cause is an `@end-learning-path` above the skills it was meant to close.
- Snippets: `specialty` shows the whole specialty > learning path > skill
  hierarchy, and `learning-path` shows its skills.
- **`@callout` and `@dm-note` are declared, and the state machine is gone.**
  `@callout` is a declared wrapper (`div.dc-alert` + the variant's class,
  author classes and `label="…"` as before) and `@dm-note` is its alias with
  the `dm` variant preset, so `@dm-note` is `@callout dm` and `@end-dm-note`
  still closes it. One small core rule (`dcCallouts`) adds the variant's
  default label ("Note", "Warning", "Dream Master Note", "Vibe", "Origin",
  "Visit", "Gear") when there is no `label="…"`; an explicit label wins. A
  missing or unrecognised variant is a plain note, as before. With `@tape`
  and the retired `@roll-table` / `@options-table` stripper gone too,
  `dimm_city_transform` and its `closeAll()` are deleted. What is left are
  four small core rules: the `@continue` bridge into skill cards, `> [!TYPE]`
  alerts, `ROLL THE DIE!`, and the image-only paragraph class (now
  `dcImageParagraphs`). `plugin.js` goes from 1,557 to 1,381 lines.
  The emitted callout is the same element, classes and label span as before.
  Core adds `data-callout="<variant>"` (and `data-label` when labelled) and
  `data-source-range`, and writes no newline between the wrapper and its label.
- `docs/adding-macros.md` and `docs/macros.md` now describe a plugin with no
  hand-written markers: the "hand-written marker" recipe is gone.
- devDependency `gutterpress` is `0.11.16`.
- `docs/plans/specialty-section-variants.md`: the plan for styling section
  components per specialty (`@npc-stat wirephreak`), for a later release.

### Removed

- **`@callout variant=…` is gone**, with no compatibility mapping: the variant
  is a bare word (`@callout note`, `@callout vibe`, `@callout .float-right
  origin label="…"`). Core reads `variant=origin` as a plain attribute, so the
  callout would render as a note; instead every `@callout` or `@dm-note`
  written that way gets one Problems message on its line: `@callout: no longer
  takes variant=origin; write "@callout origin" instead.` Edit the books:
  `variant=note` to `note`, `variant="vibe"` to `vibe`, `variant=origin` or
  `variant="origin"` to `origin`.
- **`@tape` is removed.** The marker was one line with no body and no
  `@end-tape`, which a declared marker cannot express yet: a `selfClosing`
  marker feature was requested upstream as gutterpress#344, and `@tape` can
  return as a declared marker once it exists. Until then write the raw
  `<div class="dc-tape">Label</div>` (`dc-flush` to run edge to edge), which
  renders the same HTML; the `.dc-tape` CSS stays. The design guide's
  examples use the raw form. A leftover `@tape label="…"` line now prints as
  the text it is.
- **The `@roll-table` / `@options-table` no-op handling** (deprecated in
  17.3.0), its `roll-table` entry in `components.yaml` and the design guide's
  note. Neither is a marker any more, so a stray one prints as text.
- `@block variant=panel`. No book or guide page used it; write `@block panel`.
- `@end-skills` (no book used it; it is plain text now).
- `@end-skill` no longer closes the `@learning-path` around the skill. It
  closes the skill, like every declared closer; `@end-learning-path` ends the
  path.

### Behaviour notes

- Declared wrappers nest as a stack and close at the next `@page`,
  `@section` or `@chapter`, or at the end of the file. A hand-written marker
  (`@learning-path`, `@callout`, …) no longer closes a wrapper that is still
  open. No book relied on that.
- A wrapper's `key=value` attribute is always `data-key` now: `lang=en` is
  `data-lang`, where the old code emitted `lang` (likewise `dir`, `role`,
  `tabindex` and `aria-*`).
- `@end-<wrapper>` with no open wrapper now warns
  (`declared_marker_close_without_open`) instead of being ignored. That now
  includes a stray `@end-skill`, `@end-learning-path` and `@end-specialty`.
- Specialties, paths and skills close like every declared marker: a new one
  of the same kind closes the previous and what is inside it, `@end-<name>`
  closes it and what is inside it, and `@page`, `@section`, `@chapter` and
  `@continue` close all of them. A `@page` written inside a specialty used to
  leave the specialty open across the page; it now ends the specialty. Use
  `@page-break` to break a page inside one.
- A `@skill` glued to the line above it (no blank line) is now a marker, as
  every declared marker is; it used to print as the text "@skill".
- A skill inside a learning path is numbered `PATHREF.N` by its place in the
  path. An `@end-skill` in the middle of a path used to end the path (the
  skills after it lost their tier); the path now stays open.
- A closer straight under a list item or a quote is a closer now, because core
  reads declared markers there: `@end-procedure` under the last step and
  `@end-card` under the footer quote no longer need a blank line (they used to
  be folded into the item or the quote and never closed).
- `@procedure` and `@outcome` left open at the end of a file warn with core's
  `declared_marker_eof_close` ("An open @procedure reached end-of-document…"),
  replacing the plugin's `unclosed_procedure`. An unclosed `@outcome` used to
  swallow the rest of the file without a word. `@card` still closes silently.
- `@end-card`, `@end-outcome` and `@end-procedure` with nothing open now warn
  (`declared_marker_close_without_open`) instead of being ignored.
- `@callout` and `@dm-note` nest like every declared marker: a new one closes
  the one still open (with what is inside it), `@end-callout` and
  `@end-dm-note` close it, and `@page`, `@section`, `@chapter` and `@continue`
  close it (a callout left open at a `@page` used to run on, and the next
  page's `<div>` ended up inside it). `@callout`, `@procedure`, `@end-procedure`, `@end-callout` is a
  callout with the procedure in it. One book chapter wrote exactly that; it
  used to close the callout at the `@procedure` and leave the steps and the
  closing paragraph outside its box, and now renders them inside it, as
  written.
- A callout written in a skill (even after its card, with no `@end-skill`)
  stays in the skill's card, as before. A stray `@end-callout` or
  `@end-dm-note` warns (`declared_marker_close_without_open`) instead of being
  ignored, and a bare word that is not a variant (`@callout vibes`) is a note
  with core's `unknown_variant` warning.
- `@dm-note` now takes author classes and an `#id` like `@callout` (it used to
  ignore them).
- A callout or `@dm-note` glued to the line above it (no blank line) is now a
  marker, as every declared marker is; it used to be folded into the
  paragraph.
- A bare word after `@card`, `@outcome` or `@procedure` is no longer a class
  (core reads it as a variant, and only `flush` is one): write `@card .wide`.
  No book or guide page used one.
- An `@outcome` shows only the lines of its own paragraphs: a list or heading
  inside it is no longer read as a row (it is reported instead).
- Core drops a declared marker that is already open and nests the next one, so
  a book that closes a path early (`@end-learning-path` above its skills) now
  has its next `@learning-path` nested in the last skill. The checks above name
  each place; remove the early `@end-learning-path`.

## [1.1.5] - 2026-10-09

### Changed

- **The chapter-opener chevron rules move from `chrome.css` into the
  chapter-opener template in `page-templates.css`.** No component sheet
  selects `.chapter`/`.page` any more, and the integrity test enforces
  that with no exceptions. Pixel-identical in both books.
- `docs/cleanup-backlog.md` gains a "Still considering" section:
  - the Field Guide's sidebar areas, with the inset-rail rules;
  - the specialty-card redesign;
  - the configurable chapter prefix;
  - the offset tokens.
- `docs/css-roadmap.md` records the warnings that are known and accepted:
  - the design guide's 8 heading jumps inside component examples, which
    need an `h4`;
  - the `clip-path` and `page-containment` lint false positives, reported
    as dimm-city/gutterpress#339.

## [1.1.4] - 2026-10-09

### Changed

- **The columns contract is refined.** Page and section column layouts
  stay in `page-templates.css`. A component may lay out its own insides in
  columns in its own sheet, on a selector rooted in its `.dc-*` class (the
  two-column skill cards, the card grid). The integrity test enforces that
  rule in place of an exception list. No CSS moved.
- The integrity test's remaining exceptions are genuine hooks: the outcome
  tiers, the chapter classes gutterpress adds itself, and the design
  guide's page labels.
- `docs/css-roadmap.md` records what the CSS review left to do, and in
  which order.

### Removed

- Two unused design-guide classes: `dg-face-sample` and the
  `dc-banner-demo` section class.

## [1.1.3] - 2026-10-09

### Removed

- Distance tags: the plugin no longer turns a `Distance` table inside a skill
  into pills (`buildDistanceTags`); it now renders as a plain table. Also
  removed `.dc-distance-tags`, `.dc-dist-tag`, `.dc-dist-ap`, `.dc-dist-name`
  and the `--dc-dist-*` tokens. No book had such a table.
- Unused combinations: `.dc-flush` on `.dc-intro`, `.dc-sub-header` and
  `.dc-steps`; `.dc-intro + .dc-alert`; `.dc-card-grid > h1/h2/.dc-intro`
  (put headings and ledes outside the grid); `.section > h2.dc-h3:not(:first-child)`;
  `.dc-toc ol > li > strong`.

## [1.1.2] - 2026-10-08

**Notes for books upgrading from 1.1.1:**

- Build on gutterpress 0.11.15 or later and drop `@page .dc-printer-page`
  and your own `print.signature`: the `dtrpg` preset now does both.
- Field Guide classes that moved into the package: `.fg-snug` becomes
  `.dc-snug`, and the book-wide two-column skill cards become
  `.dc-cards-two-col` on the specialty markers.
- Section panels, padding and splitting are tokens now. A book that
  restyled `.section` chrome by overriding properties should set the
  tokens instead (see the palette reference's Section table).

### Added

- **`.dc-cards-two-col`**: on any ancestor (`@specialty`, `@chapter`,
  `@page`, `@section`), every skill card inside gets a two-column body.
  This is the Field Guide's book-wide form as an opt-in. A card's own
  `.dc-two-col`, or `.dc-allow-split`, keeps its own form.
- **`.dc-snug`**: tighter paragraph and list-item spacing on a section or
  page, for one that would otherwise overflow by a line or two (from the
  Field Guide's `.fg-snug`).
- **Split skill cards keep their lead-ins with what follows.**
  `.dc-specialty .dc-skill-card.dc-allow-split` keeps its tab, first
  blocks and lead-in paragraphs with the next block (from the Field
  Guide's own sheet).
- **Section tokens.** A section's panel, shadow and padding now come from
  tokens (`--dc-section-surface`, `--dc-section-shadow`,
  `--dc-section-pad-*`), as does whether a box may split
  (`--dc-section-break-inside`, `--dc-alert-break-inside`). Variants and
  page templates set tokens instead of cancelling properties.
- **`test/integrity.test.js`**, which checks that:
  - every class the books use is styled;
  - every token that is read, or that the palette reference documents,
    is declared;
  - each stylesheet keeps its stated contract.

### Changed

- **Tested against gutterpress 0.11.15** (stable; was 0.11.15-alpha.1).
- **CSS quick wins from an architecture review.**
  - New tokens: `--shadow-ink` (the opaque wall-shadow colour, written
    out five times before) and four exact-value `--tint-*` mix sources
    for the literal `rgb()` colours inside `color-mix()`.
  - `--dc-section-tab-overlap` and `--dc-section-tab-indent` are now
    public `:root` tokens.
  - The TOC/credits masthead `h1` is now one rule instead of two.
  - Dead declarations are gone: the `--shadow-poster` layer a specialty
    card's own `clip-path` clipped away, `page-break-inside`, an empty
    rule, a no-op height reset, three `opacity: 1`, and the
    `break-before: always` Chromium ignores on learning paths.
  - `dc-native.css` loses its tombstones and is renumbered §1–8.
  - Pixel-identical in both books, except the even specialty cards,
    whose left border is now `1.5pt` like the rest (was `1.5px`).

- **Section styling is opt-in per variant, not cancelled by a central list.**
  - `.dc-plain`, `.dc-tabbed`, `.dc-column-panel` and `.dc-card-grid` set
    the section tokens.
  - The header bar's negative margins are derived from the padding.
  - The shared page templates (intro, credits, chapter opener) own their
    styling in `page-templates.css`; the chapter opener moves there from
    `section.css`.
  - Pixel-identical in both books.
- **The credits colophon shows its 4px front-matter rail again.** A rule in
  `dc-native.css` had overridden it. This is the one visible change, on
  each book's credits page.
- **Box splitting is decided in one place.**
  - Multi-column runs and `.dc-allow-split` set the break-inside tokens.
  - This replaces an avoid → auto → avoid override chain.

### Removed

- **`.dc-printer-page` and its `@page printer-blank`** (deprecated in
  1.1.1). gutterpress 0.11.15's `dtrpg` preset pads the interior to the
  4-page signature and reserves the blank last page itself, so a book
  needs neither the marker nor its own `print.signature`. The Field
  Guide, built on 0.11.15 without either, keeps its 232 pages
  pixel-identical and still ends on four blank pages.
- `--shadow-tint`, and `.dc-roll-the-die`'s `box-shadow: var(--shadow-tint)`:
  a bare colour is not a valid shadow, so it never rendered.
- `.dc-suppress-footer` and its `@page clean` (and the design guide's
  mirror of it): no book used footer suppression.
- The design guide's dual specialist and generalist skill-tree specimens
  (Variant Gallery; The Specialty System's "One source" section, now
  "eight shapes"). Those two specialties take their skills from the other
  eight and have no trees of their own, so the specimens printed a
  generic `PATH1` sticker for something that cannot exist.

### Fixed

- The catalog's glossary entries: a glossary item is a plain paragraph
  inside `@glossary`, and no doc or gallery page writes `.dc-terms-item`
  any more, so `glossary-item-authored` is retired.

## [1.1.1] - 2026-10-08

**Notes for books upgrading from 1.1.0:**

- A learning-path banner is now an `h3` (was `h2`), and a skill's title an
  `h4` (was a `span`). A book stylesheet that targets `h2.dc-spray` or
  `span.dc-tab-title` needs the new tag.
- Unused components were removed; check `docs/cleanup-backlog.md` and the
  Removed list below before relying on any of them.
- Tested against gutterpress 0.11.15-alpha.1, whose `dtrpg` preset now
  does the DriveThruRPG blank last page and K-only black text.

### Added

- **Heading look classes `.dc-h3`–`.dc-h6`.** A heading keeps its outline
  level and takes another level's look (`## Useful Items {.dc-h3}`), so a
  book can stop skipping levels to get a smaller label: gutterpress flags
  every skip. The section header bar and the in-section accent rule follow
  the class, not the tag. On a paragraph, the class sets a line in
  heading type outside the outline. The Field Guide's 13 skipped levels
  are fixed this way and render pixel-identical. Documented in the
  design guide's Typography chapter (Level and look).

### Changed

- **Tested against gutterpress 0.11.15-alpha.1** (devDependency, was
  0.11.13), the release that upstreams this package's two DriveThruRPG
  workarounds: `preset: dtrpg` now pads to a 4-page signature and always
  ends on a blank reserved page (`print.reserveLastPage`,
  dimm-city/gutterpress#332), and prints near-black text on the black plate
  only in PDF/X builds (`pdfx.blackText: k-only`, dimm-city/gutterpress#331).
  Verified on the Field Guide with the alpha: its 228 content pages render
  pixel-identical to 0.11.13, and without any workaround the book ends on
  4 pure-white pages (232). The design guide's Publishing chapter documents
  both settings.
- **Specialty chapters nest in the outline.** A learning path's title was
  emitted as an `h2`, the same level as the specialty name, and a skill's
  title as a plain `span`, so the app's contents panel and the PDF
  bookmarks listed every skill tree beside its specialty and no skills at
  all. The plugin now emits the heading levels the markdown is written
  at: specialty (`##`) > learning path (`h3.dc-spray`) > skill
  (`h4.dc-tab-title`). The CSS follows, and both books render
  pixel-identical. A stylesheet that targeted `h2.dc-spray` or
  `span.dc-tab-title` needs the new tag. A real space
  (`span.dc-path-sep`, carrying the 10px gap the sticker's margin used to
  give) separates a banner's tree code from its title, so the outline
  reads "PRX1 Refuse Finality", not "PRX1Refuse Finality".

### Fixed

- **DriveThruRPG PDF/X builds keep live text.** The brick wall was an RGBA
  tile blended with `background-blend-mode: multiply`, so every walled page
  carried transparency, which PDF/X-1a cannot represent: Ghostscript
  flattened each one to a raster image — no live text or embedded fonts
  (a one-page book failed validation outright), and black text left
  four-colour, because `pdfx.blackText: k-only` only reaches vector text.
  The wall is now `images/brick-wall.png`, the same tile multiplied into
  `--bg` and flattened to an opaque image, painted with no blend mode:
  it renders the same (design guide wall pages differ by 0.15/255 on
  average), and with gutterpress 0.11.15-alpha.1 a DriveThruRPG build's
  body text now prints on the black plate only (separations: C = M = Y = 0
  under every glyph). A book that retints `--bg` no longer tints the
  brick; see the note in `dc-native.css` for baking a tile.
- **Nothing in the package paints transparent.** The 25 other uses of
  transparency — semi-transparent shadows, tinted fills, `opacity` on
  stickers, rules, the tape dashes and the pull-quote mark — each flattened
  their page in PDF/X-1a just as the wall did. Each is now pre-composited
  with `color-mix()` onto the surface it sits on, so it prints the same
  colour, opaque. Shadows on the wall mix against the new `--wall-tone`
  (`#c1beb8`, the tile's measured mean). Measured on both books: layout and
  page counts unchanged, and no page changes more than 0.7% of its pixels.
  The AP chip loses its soft 6px blurred shadow, which has no opaque form,
  and keeps its hard one. Every change, with where to look, is in
  `docs/print-transparency-inventory.md`. A new convention test fails on
  any transparency in the stylesheets, with no exemptions (the one
  translucent holdout, the unused cover-page composite, was removed).

- **No stray ink line across the folio row.** A skill card, learning-path
  banner or specialty intro that opened a page printed the top 2–4px of its
  outline at the foot of the PREVIOUS page: a full-width black (or accent)
  line between the folio and chapter chips. The outlines reached above
  their component's box (`top: -4px`, `translateY(-2px)`), and Chromium
  fragments that part onto the page before. Each outline now sits inside
  its own box: the card starts 4px higher and pads its tab 4px down
  (`padding-top: 4px; margin-top: -4px`), the banner 2px likewise, and
  the intro pads its content 2px. Mid-page nothing moves; a component that
  opens a page sits 2–4px lower. Measured: the line is gone from all 17 Field Guide pages and
  the 1 design guide page that had it; page counts are unchanged (232, 132) and
  no text changes page. (It became visible with 1.1.0's DriveThruRPG
  margins, which moved the page breaks; the cause dates from 1.0.0.)

- **Accent rails print as vectors in PDF/X.** The 3–5px coloured rail down
  the left of sections, ledes, path banners, the Panel and Shard blocks,
  and the front-matter and intro panels was a hard-stop
  `linear-gradient`. The PDF/X conversion turned each gradient into a
  45 ppi bitmap, so the rail's edge printed soft, and
  `gutterpress preflight` flagged the pages as low-resolution. Each rail
  is now an inset `box-shadow` over a flat fill: it looks the same and
  prints as a vector.
- **Design guide: preflight checks the right page size.** Its manifest
  declared 612 × 792 pt (the bare Letter trim), so `gutterpress preflight`
  failed every build on page size. It now declares the sheet the CSS
  prints: 621 × 810 pt, the trim plus DriveThruRPG's bleed.

- **`.gp-columns-flow` works.** Core declares it in its own layer, which
  this package's `column-fill: balance` on every `.gp-columns-2/-3`
  outranked, so a run marked to flow stayed balanced. The balance rule now
  skips runs marked `.gp-columns-flow`.

- **Catalog statuses.** `plain`, `img-float`, `full-page` and
  `printer-page` were marked `unused` although a book uses each: the
  design guide renders the first two, SysOps uses `full-page`, and the
  Field Guide still ends on `@page .dc-printer-page` until it builds on a
  stable gutterpress 0.11.15. They are `live` now.
### Removed

- `images/brick-bg-01.png`, the RGBA wall tile, is no longer published
  (it now lives in the repository's `source-art/`). Neither Dimm City book
  referenced it; a book that did should use `images/brick-wall.png`.
- **Dead styling, from an orphan audit of the package, the design guide and
  the Field Guide.** Each item was used by no book (Field Guide, Design
  Guide, SysOps), and both books render pixel-identical without it:
  - components: the cover-page composite (`.dc-cover-*`, with
    `--dc-cover-meta-border`), the contents-page rows (`.dc-toc-row/-no/
    -title/-page`), `.dc-portrait` (with `--dc-portrait-*`), the roll badges
    `.dc-roll-lucid/-surreal` (with their colour tokens), `.dc-path-subtitle`,
    the glossary item `.dc-terms .dc-item` (with `--card-border-color`),
    `.dc-dashed-rule`, `.dc-tape.dc-margin-sm`, `.dc-sidebar-box-divider`,
    `.dc-outcome-table` and `.dc-callout`. Their catalog entries are now
    `retired`.
  - rules for markup the plugin no longer produces: `.dc-sticker.active`,
    the `ol`/`li` rules under `.dc-ability` (abilities are no longer
    lists), and `h5` and `ol > li` inside a two-column skill card (both
    are converted before they get there).
  - stale comments naming deleted files or classes (`dc-tokens-print.css`,
    `components.css`, `tokens.css`, the `.pmd-*` utilities, `.dc-accent-X`,
    old design-guide chapter names, undeclared tokens).
  Styling the audit found unused but still reachable is listed in
  `docs/cleanup-backlog.md` for review.

### Deprecated

- **`@page .dc-printer-page`.** gutterpress 0.11.15+ reserves the blank
  last page in core. The class still works — a book that keeps it gets one
  printer page plus padding, still ending blank — and goes in the next
  major.

## [1.1.0] - 2026-10-07

**Layout note for books upgrading from 1.0.x:** the page margins now follow
DriveThruRPG's print specification (text at least 0.5in inside the trim),
which takes 0.25in off every page and reflows the whole book. Build and
review your book after upgrading; the Field Guide needed a short layout
pass (see `dc-op-manual`, branch `design/plugin-updates`). DriveThruRPG
books should also end with `@page .dc-printer-page` and set
`print: signature: 4` in `manifest.yaml`.

### Added

- **`@page .dc-printer-page`**, a completely blank last page (no wall, no
  footer). DriveThruRPG reserves a book's final page for printer
  information: the interior must be one page short of its signature (4 for
  US Letter) or end on a blank page. End the last chapter with this marker
  and set `print: signature: 4` in the manifest — gutterpress pads with
  blank pages to the next multiple of 4 — and the book always ends blank.
  Verified in the Field Guide (228 content pages + 4 blank = 232).
- **Variant Gallery** (design guide chapter 11): every element with more than
  one variant, its variants on one stage — all ten skill trees (each
  specialty's first learning path with one skill card, Field Guide content
  excerpted), the skill-card switches (tier override, both highlight forms,
  two columns, outcome table), every AP chip, the ten specialty intros and
  cards, class tags, alerts, blocks, choice cards, and the flush, heading,
  section, sidebar and image-float variants.
- **The design guide lives here.** `design-guide/` is the Dimm City Design
  Guide book, moved from `dimm-city/dc-op-manual`. Its manifest loads the
  package from this checkout (`extensions: - ../`), so it documents and
  renders the working copy: `npm run dev` previews it, `npm run build`
  renders the PDF, and the test suite uses it as the fixture
  (`test/design-guide.test.js`: every chapter renders clean, every macro and
  alert type is demonstrated, and each chapter's HTML is snapshotted under
  `test/__snapshots__/`). CI builds the PDF with the PR's plugin and CSS and
  uploads it; the release workflow attaches it to the GitHub release; a
  *Publish design guide* workflow deploys the HTML build to GitHub Pages.
- **`@glossary` is demonstrated** in the component gallery, which used raw
  HTML for the term-list specimen before.

### Changed

- **Page margins follow DriveThruRPG's print specification.** Its
  [Quick Specifications for Print Books](https://help.drivethrupartners.com/hc/en-us/articles/12780800178583-Quick-Specifications-for-Print-Books)
  require all text at least 0.5in inside the trim. The bleed (0.125in on
  the three outside edges, none at the spine) and the outside and binding
  margins already complied; the top did not (0.375in from the trim) and
  neither did the footer chips (0.43in). Top margin 0.5in → 0.625in on the
  sheet (0.5in from the trim); bottom 0.75in → 0.875in, as the new
  `--bottom-margin` token, so the chips print 0.55in from the trim. The
  "Citizen File" running head, which printed 0.1in from the trim, sits at
  the foot of a 0.875in top margin. Footer chips re-homed by a `.gp-flush`
  pin are top-aligned like native ones (gutterpress centres them, which put
  them 0.24in from the trim). A card title too long for its card breaks
  rather than running into the margin. **This reflows every book:** the
  Field Guide goes from 221 to 238 pages and now has no text inside 0.5in
  of the trim (it had 1,273 words on 204 pages); the design guide goes from
  126 to 131.
- **Design guide: explainer pages print plain, specimens sit on the wall.**
  Part 1 pages (and the Part 2 overview) are `@page .dg-doc`, a named page
  with a white background and neutral headings, tables and contents, so guide
  text can't be mistaken for a component. Each rendered result is wrapped in
  a framed `.dg-stage` that carries the brick wall; whole-page specimens and
  the Part 2 example pages keep the full brick page. Chapter ledes, the
  contents lists, and the explainer notes and column panels that used
  package components are now plain guide markup. All of this lives in
  `design-guide/` (markdown and `styles/guide.css`); the package is unchanged.
- **Design guide: print-design review pass.** Readability and finish fixes
  from a review against the print-quality rubrics, all in `design-guide/`:
  - Code boxes are set in IBM Plex Mono (OFL, bundled in
    `design-guide/fonts/ibm-plex-mono/`), 9pt on 1.4 leading, without the
    doubled blank lines; fences of 20+ lines may split across pages.
  - Guide text is capped at a 5.1in measure (about 65–70 characters) on 1.4
    leading; tables are 10pt and may run across pages.
  - Chapters open with a "Chapter N" label; H1 26pt, H3 13pt. Doc pages
    carry a plain running foot (folio and chapter title); the contents list
    has page numbers; Part 2 has a title page and E.1–E.6 chapter badges.
  - YOU WRITE / RESULT labels are 8pt; YOU WRITE is cream on blood (7.7:1).
  - Specimen stages stay whole unless marked `dg-tall`; prose specimens sit
    on paper (`dg-on-paper`); two Do/Don't pairs (flavor in bold italic,
    body text on bare wall).
  - Typeface specimens for lixdu, Titillium Web and Tomorrow; palette
    swatches are 1in and each carries a CMYK build from the CGATS21_CRPC1
    profile (the hand-entered four-row CMYK table is replaced).
  - Fixed: the type-scale table listed H1–H4 at stale sizes; the guide's
    inline-code style leaked into the Part 2 examples (invisible text on a
    dark callout), and its `hr` rule replaced the package's dashed rule in
    the specimen; the inset-sidebar and art-plate specimens no longer leave
    a RESULT tab stranded at a page foot.
- **Tests run against gutterpress 0.11.13** (devDependency, was 0.10.11).
- **`test/fixtures/all-macros.md` and its snapshot are gone**; the design
  guide is the fixture. `npm run test:update-snapshot` is now bun's own
  `--update-snapshots`; `scripts/update-snapshot.mjs` is removed.

### Fixed

- **No blank page after a two-column page that ends in a spanner.** A
  `@page .gp-columns-2` page ending in a full-width section printed an
  extra blank page under the DriveThruRPG margins (Field Guide: Quickstart
  vs. Deep Dive): the section's bottom margin pushed the page box past its
  one-sheet minimum. A multicol page's last child has no bottom margin.
  Design guide unchanged; Field Guide loses the blank page.
- **The introduction page keeps the normal margins.** `.page-intro` shared
  the `front-matter` named page with the Contents and Credits, whose side
  and bottom margins are zeroed for their full-bleed masthead — so the
  intro's chevron, lede and section sat flush on the sheet edge. It has its
  own named page now, `front-matter-intro`: default margins, no footers.
  The Field Guide writes its introduction as a plain `@page` and is
  unaffected.
- **No more pages printed as images.** `filter: drop-shadow()` on the
  intro page and on the labelled chapter-opener page made Chromium print
  each of those pages as one 300ppi bitmap with a soft mask: no live text,
  and a transparency mask PDF/X-1a forbids. Both shadows are vector now
  (box-shadow on the lede, section and opener badge; the opener section's
  own clipped `::after`). Design guide: 8 pages regain live text. The
  Field Guide uses neither and is unaffected.
- **No hairline across the page after the credits.** The colophon fills to
  the sheet's bottom edge, so its poster shadow's 3pt drop overflowed the
  sheet and printed as a line across the top of the next page — over the
  Field Guide's Contents masthead. The colophon keeps the shadow's side
  offset and drops the downward one. (Clipping the page was rejected: it
  would also clip a pinned or bleed plate.) Field Guide: p.2 loses the
  line, and p.1 shows the colophon's side shadow starting level with its
  top; nothing else changes.
- **Specialty art plates print full bleed.** The `.page` overflow guard
  (page-templates.css) exempted pages holding `.gp-bleed`/`.gp-pin` art but
  not `.dc-specialty-art` or `.dc-full-page`, so a plate on a page with no
  other pinned art was cut at the text column — a 100pt strip of bare wall
  down its outside edge (design guide p.45, p.105). The Field Guide's
  plates were full width only because its specialty pages also carry
  pinned art. Field Guide unchanged.
- **A long standalone banner title keeps its skew tab inside the margin.**
  `.dc-spray`'s `::before` tab overhangs its right edge by 18px; a title
  that filled its column pushed the tab past the margin, which is print
  shrink-to-fit for the whole book once the page does not clip (found by
  the build's width audit after the plate fix). Standalone banners cap at
  the column less the tab; learning-path banners, which span their shell
  with the tab pulled inside, are exempt. Field Guide unchanged.
- **A learning-path banner stays with its first card.** The shell is never
  split and keeps with the next card, and the first path after a
  specialty's art page drops its 8px top margin — moved into the package
  from the Field Guide's own sheet, which measured both. Without them the
  design guide printed the Biting Distance banner alone, with the edge of
  the first card's tab at the page foot. The package's `break-before:
  always` on `.dc-learning-path` is not a value Chromium supports and does
  nothing; it is left as is (making it valid would put every path on a new
  page). Field Guide unchanged.
- **A credits page that overflows no longer prints under the next page.**
  `.page.page-credits` had an exact one-sheet `height`; when its colophon
  did not fit, the colophon moved to a second sheet but the page box stayed
  one sheet tall, so the following page started on that same sheet and was
  painted over it (design guide: the Introduction over the colophon). It is
  a `min-height` now: a page that fits is still exactly one sheet, so the
  pinned plate still seats on the sheet edge, and the Field Guide renders
  pixel-identical. The design guide's credits example also pins its plate
  like the Field Guide's (`.gp-pin .gp-bottom .gp-full`) instead of placing
  it in the colophon, which is what had made it overflow.
- **Variable AP chips print as variable.** The plugin emitted
  `.dc-ap.variable` but the CSS only styled `.dc-ap.var`, and a `VAR AP`
  cost got no variable class at all. Both spellings are styled now, and
  `VAR` is detected alongside ranges and `X`. Visible change in the Field
  Guide: 13 pages, each a range-cost chip (`2-X AP` and the like) turning
  from standard blue to variable magenta; no layout change.
- **Short two-column runs no longer print full-page height.** `dc-native.css`
  §10b set `column-fill: auto` on every `.gp-columns-*` run; with no fixed
  height that fills the first column to the page foot, so a short column
  panel became a full-height box with an empty right column, and a heading
  above one was stranded alone when the box could not fit under it. The
  rule is `balance` again, and the two per-shape `balance` exceptions it
  made redundant are removed. A run that needs sequential fill opts in with
  core's `.gp-columns-flow`. The Field Guide's 221 pages render
  pixel-identical before and after.
- **A lede never splits** (`.dc-intro { break-inside: avoid }`), and the
  section after a lede may start a new page. Core glues every section to
  what precedes it, which chained heading → lede → section; when the section
  could not fit, the lede split and painted an empty panel to the page foot.
- **`@sidebar .inset` with a single paragraph** set that paragraph in
  centred display caps: the rail's closing-line rule matched it as the last
  child. It now applies only from the second paragraph on. The inset rail
  also keeps the sidebar's paper surface instead of a transparent one that
  put its text on the brick wall.
- Two design guide chapters (`303`, `306`) closed `@procedure` on the line
  right after a list item, which markdown folds into that item, so the
  marker never closed and the chapter rendered with a layout warning.

## [1.0.1] - 2026-09-25

### Changed

- **The layer statement drops `book`**: `dc-fonts.css` now declares `@layer
  dc.tokens, dc.base, dc.components, dc.templates, dc.pages;`. Gutterpress
  0.11.0 wraps every extension's CSS in its own cascade layer (`@layer
  ext.gp-dimm-city` for this package), so the package's own `dc.*` layers are
  now sublayers nested inside that wrapper rather than top-level layers, and
  a `book` sublayer declared here would only be reachable from inside this
  package — a consuming book's separate `styles:` sheet can't nest into it.
  Nothing in this package or any known consuming book ever put rules inside
  `@layer book`, so there is no rendered change.

### Docs

- **README quick start now requires Gutterpress 0.11.0+** and drops the
  `gutterpress ext remove ./extensions/clean-book` workaround: Gutterpress
  now layers every extension's CSS itself (in `extensions:` list order), so
  this package's rules can no longer be jumped by an unlayered starter look,
  and `gutterpress new` no longer scaffolds one anyway. The "Your own CSS"
  section no longer recommends wrapping book overrides in `@layer book` —
  a book's own `styles:` sheets are unlayered by the engine and already beat
  this whole package at any specificity.

## [1.0.0] - 2026-09-25

First release as a standalone package. Extracted from the private
`dimm-city/dc-op-manual` repository, where it lived at `dc-design-guide/` as a
folder extension that the Dimm City books referenced by relative path. The
design guide *book* stays in that repository and now consumes this package
exactly like any other book.

### Added

- **Installable from npm.** `gutterpress ext add gp-dimm-city` vendors the
  package under a book's `plugins/npm/` and pins the exact version — no Node
  packages in the book repo. `"type": "module"` in `package.json`, which the
  old folder package lacked: Gutterpress's npm loader parses a `.js` entry as
  CommonJS without it and refuses the plugin.
- **The brick-wall tile ships.** `dc-native.css` paints the page background
  from `images/brick-bg-01.png`; the old package's `files` list never included
  it, so a published copy would have failed every build with a missing asset.
  `test/package.test.js` now follows every `url()` in every stylesheet into
  the tarball.
- **Font licences.** Titillium Web and Tomorrow ship with the OFL 1.1 text
  from their upstream repositories beside the files; Lixdu ships with its own
  licence file. Fonts are grouped per family under `fonts/` with readable
  names instead of export UUIDs (byte-identical; fonts inline at build time,
  so the rename cannot change a page).
- **Snippets** for the desktop app's snippet picker: every macro an author
  reaches for (`@skill`, `@learning-path`, `@specialty`, `@callout`, `@card`,
  `@gear`, `@block`, `@outcome`, alerts, …) and the three front-matter pages
  every Dimm City book writes (contents, credits, chapter start).
- **Tests** (`bun test`): a fixture snapshot of every macro's output, the
  behavioural tests carried over from the book repo, and package checks —
  every declared path and every stylesheet asset in the tarball, one licence
  per font directory, the cascade contract below, and no runtime imports.
- **CI and release workflows**: tests on every push and PR; a manual release
  workflow that bumps, tags, publishes to npm with provenance via OIDC
  trusted publishing, and cuts the GitHub release.

### Changed

- **`css/` is `styles/`**, matching Gutterpress's extension template. Same
  sixteen sheets in the same cascade order; `tokensFile` now points at
  `styles/dc-palette.css` (the brand palette) rather than the specialty
  identity tokens.
- **The layer statement is `@layer dc.tokens, dc.base, dc.components,
  dc.templates, dc.pages, book;`** — `dc.guide` is gone. A book's own sheets
  belong in `@layer book`, the last layer, which outranks every `dc.*` layer;
  a book that must beat the unlayered `dc-native.css` lists an unlayered sheet
  after the extension. (`dc.guide` existed for the design guide's own
  scaffolding; that book now uses `book` like everyone else.)
- **Front-matter chrome moved in from the books.** The contents-page rows,
  credits role labels and prose, and chapter-start heading rules that lived
  in the design guide's sheet (`dg-overrides.css`, layer `dc.guide`) and the
  credits-page flex layout from the field guide's native sheet are now in
  `page-templates.css` and `dc-native.css`: every Dimm City book writes these
  pages. Values are carried as rendered. Two rules that only ever lost to
  them by layer order were reconciled so nothing changes on the page: the
  dead magenta TOC-divider rule (`page-templates.css`) is removed, and the
  credits role-label colour now says `--ink`, which is what it always
  rendered.
- **Specialty break control moved in from the field guide**: `.dc-specialty
  .dc-learning-path { break-before: always }` and the `.dc-allow-split`
  escape, in `page-templates.css`.
- Plugin `metadata` no longer carries its own `version` (17.3.0 in the book
  repo); `package.json` is the only version. Its `name` is now "Dimm City".
- Stale comments across the stylesheets and plugin that named files from the
  book repo (`dc-components.css`, `native-furniture.css`, `dc-tokens.css`,
  `engineStyles`, `fg-overrides.css`, `dg-overrides.css`, `index.css`) now
  name the package's own files or "the book's own sheet".

### Removed

- `index.css` (an `@import` entry point that reached into the field guide's
  folder) and `dg-overrides.css` (design-guide-only scaffolding, now that
  book's own sheet) are not part of the package.
- The catalog entries `palette-swatch` and `table`, and the `ignore:` block —
  all design-guide-only.
- The `dimm-city-components` package name.
