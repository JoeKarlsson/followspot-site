# Followspot site

![The Followspot homepage: "The teleprompter that follows your voice" on black, with "follows" under a yellow highlighter](docs/screenshot.png)

The landing page for [Followspot](https://github.com/JoeKarlsson/followspot), a voice-following teleprompter that runs in the browser and listens with a local whisper.cpp model. Read your script out loud and the highlight follows you, through flubs, skips and ad-libs, and the audio never leaves your machine.

## Quick start

Needs Node 22.23.4 or later and npm 12.

```bash
git clone https://github.com/JoeKarlsson/followspot-site.git && cd followspot-site
npm install
npm run dev
```

## Development

```bash
npm test                     # unit tests for the demo's script (src/lib/demo-plan.mjs)
npm run build                # static site in dist/
npx playwright install       # once, for the browser tests
npm run e2e                  # the built site on desktop, Pixel and iPhone, with axe
npm run card                 # re-render public/og.png after changing the headline
```

The homepage demo is a scripted replay, not a recording: `src/lib/demo-plan.mjs` holds the script and what the pretend reader says, and `src/components/Demo.astro` plays it. The look is in [DESIGN.md](DESIGN.md), and Joe's verdicts on it in [DECISIONS.md](DECISIONS.md).

## License

[MIT](LICENSE). Literata is by TypeTogether for Google, under the SIL Open Font License.
