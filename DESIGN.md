# DESIGN.md

How the Followspot site looks, as built. Every value names its file. DECISIONS.md outranks this file; the app's own `followspot/DESIGN.md` is where the colors and the prompter's look come from.

## 1. Overview

The page is the prompter's stage: the app's black, its one yellow for "you are here", and Literata, a book serif, so the copy reads like a printed script. The headline is set like a prompter line already read up to "follows". The demo is the prompter itself, rebuilt in HTML in the app's own system font, playing a scripted replay.

It is not a SaaS landing page: no gradients, glows, feature cards, icon tiles, logo walls or invented numbers. It is always dark (`<meta name="color-scheme" content="only dark">`, `src/layouts/Base.astro`).

## 2. Colors

| Name | Hex | Role | Source |
| --- | --- | --- | --- |
| `--stage` | `#0c0a08` | Page background; the "Your computer" label's knockout | `src/styles/global.css` |
| `--wing` | `#181512` | Code block, quiet button hover | `src/styles/global.css` |
| `--ink` | `#f4efe6` | Body text, unread headline words, table rule | `src/styles/global.css` |
| `--said` | `#8f8a84` | Headline words "already read", table row heads, notes, the dashed "to check" blank, quiet button outline | `src/styles/global.css` |
| `--muted` | `#b5afa6` | Version line under the actions, demo caption and readout label | `src/styles/global.css` |
| `--now` | `#ffd84d` | The highlighter on "follows", primary buttons, the "Your computer" boundary, link hover fill, focus ring, the demo's current word and matched words | `src/styles/global.css` |
| `--now-hover` | `#ffe9a8` | Primary button hover | `src/styles/global.css` |
| `--now-ink` | `#1a1612` | Text on yellow | `src/styles/global.css` |
| `--cue` | `#d9a441` | Stage directions: the margin notes and the demo's cues | `src/styles/global.css` |
| `--rule` | `#2e2924` | Lines between table rows | `src/styles/global.css` |
| Prompter | `#000`, text `#f5f5f5`, read `#6b6b6b`, reading line `#4d4321` | The demo's prompter, as in the app | `src/components/Demo.astro` |
| HUD | `#141414`, text `#ddd`; dot off `#555`, listening `#3ddc84` | The demo's status panel | `src/components/Demo.astro` |

**Accent rationing:** yellow means "now" or "act": the current word, the primary buttons and the one diagram's boundary. Everything else is ink or grey.

## 3. Typography

| Role | Font | Size | Weight | Line height | Source |
| --- | --- | --- | --- | --- | --- |
| Body | Literata | 1.1875rem (19px) | 400 | 1.6 | `src/styles/global.css` `body` |
| H1 | Literata | `clamp(2.25rem, 1rem + 6vw, 5.5rem)` | 800 | 1.08 | `h1` |
| H2 | Literata | `clamp(2.125rem, 1.2rem + 2.6vw, 3.75rem)` | 800 | 1.1 | `h2` |
| Lede | Literata | 1.375rem | 400 | 1.6 | `.lede` |
| Buttons | Literata | 1.0625rem | 600 | | `.btn` |
| Margin directions | Literata italic | 16px | 400 | | `.beats .dir` |
| Footer headings | Literata | 16px | 800 | | `footer h2` |
| Demo script | system stack (SF Pro on a Mac) | `clamp(22px, 3.1vw, 40px)` | 600 | 1.35 | `src/components/Demo.astro` `.script` |
| Demo cues | system stack, italic | 0.42em of the script | 400 | | `.script .cue` |
| Demo HUD | system stack | 13px | 400 | 1.4 | `.hud` |
| Code block | `ui-monospace, 'SF Mono', Menlo` | 0.9375rem | 400 | 1.6 | `pre` |
| Inline code (commands, the SHA-256) | same | 0.9em, on `--wing` | 400 | | `code`; the hash wraps anywhere (`code.hash`) |

Every font size is in rem, so a reader's browser text size applies; `body` sets `font-size-adjust: from-font` so Georgia matches Literata's x-height while the font swaps in. Literata is self-hosted as two latin-subset variable files, `public/fonts/literata-latin.woff2` (weights 400 to 800) and `literata-italic-latin.woff2` (400), `font-display: swap`, the roman one preloaded (`Base.astro`).

## 4. Layout

One column, `max-width: 1120px`, 32px side padding (`.wrap`). Sections are separated by 112px of space, never rules (`section.reading`). Two grids: "Local only" is `1.1fr 1fr` (copy, then the diagram); the features are a 190px margin column for the stage direction beside the text, max 900px (`.beats`).

## 5. Responsive behavior

- **820px and below** (`global.css`, `Demo.astro`): the nav keeps only Download; header and `.wrap` padding drop to 20px; "Local only", the features and the demo controls stack to one column; stage directions move above their line, left aligned; the footer goes to two columns; the demo readout reserves `10em` so the caption below it never jumps while it plays.
- **360px and below:** the wordmark drops to 18px and its icon to 24px so the header fits.
- **320 and 390px:** no sideways scroll (tested in `e2e/site.spec.ts`). The comparison table scrolls inside its own focusable region.
- **2560px:** the column stays 1120px, centered on black (tested for sideways scroll).
- **Touch:** buttons are 48px tall; the wordmark has 6px of vertical padding; footer links are at least 44px wide and get 10px top and bottom padding on phones. No `(hover: hover)` rules: hover only changes colors.

## 6. Shapes and depth

| Element | Radius | Border | Source |
| --- | --- | --- | --- |
| Buttons | 6px | quiet button: 1.5px `--said` outline drawn inside | `.btn` |
| Headline highlighter | 0.04em | none | `h1 mark` |
| Diagram boundary | 12px | 2px `--now` | `.boundary` |
| Code block | 8px | none | `pre` |
| Demo prompter | 12px | none | `.prompter` |
| Demo HUD | 8px | none | `.hud` |
| "to check" blank | 3px | 1.5px dashed `--said` | `.missing` |

No shadows anywhere.

## 7. Components

### Buttons (`.btn`)

| Variant | Rest | Hover | Pressed | Keyboard focus | Disabled |
| --- | --- | --- | --- | --- | --- |
| Primary (Download, Play) | `--now` fill, `--now-ink` 600 text | `--now-hover` | not styled | 2px `--now` ring, 3px offset | not used |
| Quiet (Watch it follow a reader, Start over) | transparent, `--ink` text, 1.5px `--said` outline | `--wing` fill | not styled | 2px `--now` ring, 3px offset | not used |

### Skip link (`.skip`)

Hidden above the page until focused, then a yellow chip at the top left that jumps to `#main`.

### Links

Inherit the text color, underlined, 3px offset; hover fills them with `--now` and `--now-ink` text, like a highlighter (`a:hover`).

### Demo (`src/components/Demo.astro`)

| State | Play button | HUD | Readout |
| --- | --- | --- | --- |
| Before play | "Play" | grey dot, "Paused" | how to start it |
| Playing | "Pause" | green dot, "Listening", or "Listening, quiet" during the pause | "Whisper heard (matches in yellow):" the last nine words, then the step's note |
| Paused | "Play" | grey dot, "Paused" | as it was |
| Done | "Play again" | grey dot, "Done" | the last words heard |

The Play button keeps `min-width: 9ch` so Play, Pause and Play again are one width and Start over never moves. The "scripted replay" caption sits beside the controls (under them on phones), above the readout.

Screen readers get each note once through a visually hidden `aria-live` region, not every word.

## 8. Motion

- The demo's script scrolls with `transform`, 380ms `cubic-bezier(0.2, 0.7, 0.2, 1)`, only while the visitor has pressed Play. Words change color with no transition.
- Nothing animates on load or on scroll.
- `prefers-reduced-motion: reduce`: the scroll jumps instead of gliding. The replay still plays on request, since the visitor started it.

## 9. Do's and don'ts

- Do keep the headline "The teleprompter that follows your voice" (2026-12-09).
- Do mark the current word with a highlighter, as option B did; the hover spotlight from option A was rejected (2026-12-09).
- Do use Literata for the page (2026-12-09).
- Don't use a video for the demo: it's the prompter in HTML, and it says it's a replay (2026-12-09).
- Do keep the page short and say each claim once (2026-12-09: round 1 felt complicated).
- Don't put the reading sections on paper (option H, not picked, 2026-12-09).
- Don't add feature cards, icon tiles, a logo wall, testimonials or user counts.

## 10. Example prompts

1. "Add a margin-note feature: a `.dir` paragraph in Literata italic 16px `--cue` (`#d9a441`) in brackets, then a `.say` paragraph whose first sentence is `<strong>` 800. No icon."
2. "Add a step to the demo: append to `demoSteps` in `src/lib/demo-plan.mjs` (read, adlib, pause or skip), give it a one-line `note`, and run `npm test`."
3. "Add a section: an h2 in Literata 800 `clamp(34px, 4.6vw, 60px)` on `--stage`, 112px of space above, no rule, no eyebrow."

## 11. Known gaps

- Pressed and disabled button states aren't styled.
- Literata's italic file has only weight 400; bold italic is synthesized.
- The domain in `astro.config.mjs` is proposed, not confirmed.
- One comparison fact is still a dashed "to check" blank: whether Textream lets you pick its speech model.
