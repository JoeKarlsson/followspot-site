# DESIGN.md

How the Followspot site looks, as built. Every value names its file. DECISIONS.md outranks this file; the app's own `followspot/DESIGN.md` is where the colors and the prompter's look come from.

## 1. Overview

The page is the prompter's stage: the app's black, its one yellow for "you are here", and Literata, a book serif, so the copy reads like a printed script. The headline is set like a prompter line already read up to "follows". The demo is the prompter itself, rebuilt in HTML in the app's own system font, playing a scripted replay on its own from the moment the page loads.

Joe wants it visual, not text heavy (2026-12-09): a diagram, small pictures of the app's features drawn in the prompter's look, a table and closed FAQs, each with a line or two of copy. No gradients, glows, pills, icon tiles, logo walls or invented numbers. It is always dark (`<meta name="color-scheme" content="only dark">`, `src/layouts/Base.astro`).

## 2. Colors

| Name | Hex | Role | Source |
| --- | --- | --- | --- |
| `--stage` | `#0c0a08` | Page background; the "Your Mac" label's knockout | `src/styles/global.css` |
| `--wing` | `#181512` | The demo's readout panel, key caps, inline code, quiet button hover | `src/styles/global.css` |
| `--ink` | `#f4efe6` | Body text, unread headline words, step icons, table rule | `src/styles/global.css` |
| `--said` | `#8f8a84` | Headline words "already read", table row heads, notes, quiet button outline, key cap edges | `src/styles/global.css` |
| `--muted` | `#b5afa6` | Version line, demo caption, heard words, step and card captions, FAQ answers | `src/styles/global.css` |
| `--now` | `#ffd84d` | The highlighter on "follows" and on the demo's current word, matched words, primary buttons, the "Your Mac" boundary and its arrows, FAQ markers, link hover fill, focus ring | `src/styles/global.css` |
| `--now-hover` | `#ffe9a8` | Primary button hover | `src/styles/global.css` |
| `--now-ink` | `#1a1612` | Text on yellow | `src/styles/global.css` |
| `--cue` | `#d9a441` | Stage directions: the demo's cue and the `[smile]` in the Markdown picture | `src/styles/global.css` |
| `--rule` | `#2e2924` | Lines between table rows and FAQ items | `src/styles/global.css` |
| Prompter | `#000`, text `#f5f5f5`, read `#6b6b6b`, reading line `#4d4321` | The demo's prompter and the feature pictures, as in the app | `src/components/Demo.astro`, `.art` |
| Picture details | camera silhouette `#555` filling the frame like a webcam shot, under the app's text shadow; recording dot `#ff453a`; the missing prompter's lines as `#3a3a3a` bars | Only inside the feature pictures | `.art.camera`, `.art.rec` |
| HUD | `#141414`, text `#ddd`; dot off `#555`, listening `#3ddc84` | The demo's status badge | `src/components/Demo.astro` |

**Accent rationing:** yellow means "now" or "act": the current word, the primary buttons and the one diagram's boundary. Everything else is ink or grey.

## 3. Typography

| Role | Font | Size | Weight | Line height | Source |
| --- | --- | --- | --- | --- | --- |
| Body | Literata | 1.1875rem (19px) | 400 | 1.6 | `src/styles/global.css` `body` |
| H1 | Literata | `clamp(2.25rem, 1rem + 6vw, 5.5rem)`, max 22ch (two lines on desktop) | 800 | 1.08 | `h1` |
| H2 | Literata | `clamp(2.125rem, 1.2rem + 2.6vw, 3.75rem)` | 800 | 1.1 | `h2` |
| H3 (feature names) | Literata | 1.375rem | 800 | 1.25 | `h3` |
| Lede | Literata | 1.375rem | 400 | 1.6 | `.lede` |
| Step titles | Literata | 1.25rem | 800 | | `.steps b` |
| Promises line | Literata | 1.25rem | 600 | | `.promises` |
| FAQ questions | Literata | 1.1875rem | 600 | | `.faq summary` |
| Buttons | Literata | 1.0625rem | 600 | | `.btn` |
| Footer headings | Literata | 1rem | 800 | | `footer h2` |
| Demo script | system stack (SF Pro on a Mac) | `clamp(1.5rem, 3.4vw, 2.75rem)` | 600 | 1.4 | `src/components/Demo.astro` `.script` |
| Demo cue | system stack, italic | 0.5em of the script | 400 | | `.script .cue` |
| Demo HUD | system stack | 0.875rem | 400 | 1.4 | `.hud` |
| Demo readout | Literata | 1.125rem (1.0625rem on phones) | 400, label 800 | | `.readout` |
| Feature pictures | system stack 1.375rem; key caps and REC 1rem; the Markdown picture in `ui-monospace` 1.0625rem | | 600 | | `.art`, `kbd` |
| Also line | Literata | 1.0625rem, `--muted` | 400 | | `.also` |
| Inline code | `ui-monospace, 'SF Mono', Menlo` | 0.9em, on `--wing` | 400 | | `code`, wraps anywhere |

Until Literata loads, text is set in Georgia scaled to Literata's widths ('Literata Fallback': 104.5% at 400, 101.2% at 800), so the headline wraps the same before and after the swap and nothing below it jumps. An e2e test on the Pixel project holds the shift under 0.01.

Every font size is in rem, so a reader's browser text size applies; `body` sets `font-size-adjust: from-font` so Georgia matches Literata's x-height while the font swaps in. Literata is self-hosted as two latin-subset variable files, `public/fonts/literata-latin.woff2` (weights 400 to 800) and `literata-italic-latin.woff2` (400), `font-display: swap`, the roman one preloaded (`Base.astro`).

## 4. Layout

One column, `max-width: 1120px`, 32px side padding (`.wrap`). Sections are separated by 112px of space, never rules (`section.reading`). Order: hero, demo, How it works, Made for recording, How it compares, Questions, a one-line download close, footer.

The skip link, header and footer live in `src/layouts/Base.astro`, so the 404 page (`src/pages/404.astro`) shares them. The 404 is the hero alone: "That line isn't in the script" with "in" under the highlighter, one line, and "Back to the top". The footer's first column ends with a muted line saying the site counts visits with Plausible.

Two three-column grids: the "How it works" steps (icon and a title, no caption) inside the "Your Mac" boundary, with a yellow arrow centered in each 28px gap (`.steps`), and six feature pictures in two rows, each with an h3 and one short line (`.cards`): camera self-view, Mirror, click a word, shortcuts, hidden from recordings, Markdown. One muted "Also:" line under them names the smaller features (`.also`). FAQ answers stop at 65ch.

## 5. Responsive behavior

- **820px and below** (`global.css`, `Demo.astro`): the nav keeps only Download; header and `.wrap` padding drop to 20px; the hero's padding drops to 24px and its gaps to 20px so the demo's first line shows on a 390x844 screen; the steps and the feature pictures stack to one column, the step arrows turn to ↓ above each step; the footer goes to two columns; the demo readout reserves `calc(5lh + 34px)` (three lines heard plus two of note; `calc(2lh + 38px)` on desktop) so the frame and Pause never move while it plays (tested at 320px in `e2e/site.spec.ts`).
- **360px and below:** the wordmark drops to 18px and its icon to 24px so the header fits, with 8px of vertical padding so it stays a 44px tap target.
- **320 and 390px:** no sideways scroll (tested). The comparison table scrolls inside its own focusable region. Its row labels stay pinned on the left while it scrolls.
- **Windows High Contrast:** the demo's current word uses the system `Highlight` colors and read words `GrayText`, so the highlight survives forced colors (`src/components/Demo.astro`).
- **2560px:** the column stays 1120px, centered on black (tested for sideways scroll).
- **Touch:** buttons are 48px tall, Pause included; the wordmark has 6px of vertical padding; footer links are at least 44px wide and get 10px top and bottom padding on phones. No `(hover: hover)` rules: hover only changes colors.

## 6. Shapes and depth

| Element | Radius | Border | Source |
| --- | --- | --- | --- |
| Buttons | 6px | quiet button: 1.5px `--said` outline drawn inside | `.btn` |
| Highlighters | 0.04em on the headline, 0.1em on the demo's word, 3px in the pictures | none | `h1 mark`, `.w.now`, `.art mark` |
| Diagram boundary | 12px | 2px `--now` | `.boundary` |
| Demo frame (prompter plus readout) | 14px | none | `.frame` |
| Feature pictures | 8px | none | `.art` |
| Key caps | 6px | 1.5px `--said`, 4px bottom | `kbd` |
| Demo HUD | 8px | none | `.hud` |

No shadows anywhere.

## 7. Components

### Buttons (`.btn`)

| Variant | Rest | Hover | Pressed | Keyboard focus | Disabled |
| --- | --- | --- | --- | --- | --- |
| Primary (Download, Download for Mac) | `--now` fill, `--now-ink` 600 text | `--now-hover` | not styled | 2px `--now` ring, 3px offset | not used |
| Quiet (View on GitHub, the demo's Pause/Play) | transparent, `--ink` text, 1.5px `--said` outline | `--wing` fill | not styled | 2px `--now` ring, 3px offset | not used |

Every Download button links straight to the latest release's DMG, read from GitHub at build time (`src/lib/release.mjs`). Every link that leaves the page opens in a new tab (`out` in `index.astro`, Joe 2026-12-09).

### Skip link (`.skip`)

Hidden above the page until focused, then a yellow chip at the top left that jumps to `#main`.

### Links

Inherit the text color, underlined, 3px offset; hover fills them with `--now` and `--now-ink` text, like a highlighter (`a:hover`).

### Demo (`src/components/Demo.astro`)

| State | Button | HUD | Readout |
| --- | --- | --- | --- |
| Playing (from page load) | "Pause" | green dot, "Listening", or "Listening, quiet" during the pause | "Whisper heard", the last eight words (matches in yellow bold, ad-libs grey italic), then the step's few-word note, if it has one |
| End of the script | "Pause" | green dot, "Done" for 2.5s, then it starts over | the last words heard |
| Paused | "Play" | grey dot, "Paused" | as it was; hidden while nothing has been heard yet |

The button keeps `min-width: 9ch` so Pause and Play are one width. "A replay, not your microphone" sits under the frame, left of the button. There's no `aria-live` region: a looping demo would talk forever. The notes are plain text a screen reader can read.

## 8. Motion

- The demo plays on load and loops, by Joe's request (2026-12-09); Pause is there for WCAG 2.2.2. The script scrolls with `transform`, 380ms `cubic-bezier(0.2, 0.7, 0.2, 1)`. Words change color with no transition.
- Nothing else animates.
- `prefers-reduced-motion: reduce`: the demo starts paused on a still from mid-script (just after the ad-lib, so a highlighted word, read words and a note all show), with "Play"; the scroll jumps instead of gliding.

## 9. Do's and don'ts

- Do keep the headline "The teleprompter that follows your voice" (2026-12-09).
- Do mark the current word with a highlighter, as option B did; the hover spotlight from option A was rejected (2026-12-09).
- Do use Literata for the page (2026-12-09).
- Don't use a video for the demo: it's the prompter in HTML, and it says it's a replay (2026-12-09). A real clip of Joe using the app is welcome as an addition.
- Do show, don't tell: a picture or diagram and one short line, never paragraphs, and never a line that restates what the picture shows (2026-12-09).
- Don't add in-page "helper" links like "Won't open?" (2026-12-09).
- Don't put checksums, attestations or terminal commands on the page (2026-12-09).
- Don't put the reading sections on paper (option H, not picked, 2026-12-09).
- Don't add pills, icon tiles, a logo wall, testimonials or user counts.

## 10. Example prompts

1. "Add a feature: an `<article>` in `.cards` with a `.art` picture drawn in the prompter's look (black, system font 600, a `mark` for the current word), an h3, and one `<p>` of at most 12 words. No icon."
2. "Add a step to the demo: append to `demoSteps` in `src/lib/demo-plan.mjs` (read with `span`, adlib, pause or skip), give it a one-line `note`, and run `npm test`."
3. "Add a FAQ: a `<details>` in `.faq` with a question as the summary and a one- or two-sentence answer."

## 11. Known gaps

- Pressed and disabled button states aren't styled.
- Literata's italic file has only weight 400; bold italic is synthesized.
- The feature pictures are drawn stand-ins; a real clip or crops of the app would be stronger (Joe will record one).
