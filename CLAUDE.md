# Followspot site

The static Astro landing page for Followspot (the app lives in `~/Documents/dev/joe/followspot`). One page: `src/pages/index.astro`, the layout in `src/layouts/Base.astro`, the demo in `src/components/Demo.astro` with its script in `src/lib/demo-plan.mjs`.

Read DESIGN.md before any visual change; update it in the same commit. DECISIONS.md holds Joe's verdicts and outranks it.

## Rules

- The colors, the prompter font and the demo's look come from the app (`followspot/DESIGN.md`). Change them there first.
- The demo is a scripted replay and must say so on the page. Keep every step something the real tracker does.
- Facts on the page (version, model sizes, prices) come from the app's README, its releases or a cited source. A fact nobody has checked is a dashed "to check" blank, never a guess.
- The CSP rides in a meta tag: no inline `<style>`/`<script>` or `style=""` in markup. Set styles from scripts with `element.style`.
- Change the demo steps: `npm test`. Change anything visible: `npm run build && npm run e2e`.
