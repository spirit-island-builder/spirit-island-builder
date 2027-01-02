# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The web app behind https://spiritislandbuilder.com/ — users build custom components (spirit boards, power cards,
adversaries, scenarios, …) for the board game Spirit Island, preview them, and export to PNG/PDF/Tabletop Simulator.
Unofficial fan project; game assets belong to Greater Than Games.

SvelteKit 1.x + Svelte 3, `adapter-static` with `fallback: "index.html"` — a fully static SPA, no server code.

## Commands

```bash
npm run dev                # vite dev server
npm run build              # static build into build/
npm run preview            # serve the production build
npm run checkFormatAndLint # prettier --check + eslint  (CI runs the --write variant)
npm run writeFormatAndLint # prettier --write + eslint  (use this to fix)
npm run svelteCheck        # svelte-check
```

Node 16. There is no test framework and no `test` script, but `tests/` holds jsdom snapshot suites for the inner-page
renderers. Run them before and after touching anything under `static/template/_global/js/`:

```bash
npm run testGrowth      # growth section markup            (testGrowthUpdate rewrites the snapshots)
npm run testPresence    # presence track markup            (testPresenceUpdate)
npm run testI18n        # generated text in nine languages (testI18nUpdate)
npm run testComponents  # adversary, lore, card and aspect text per language (testComponentsUpdate)
npm run testSanitize    # loaded-file sanitizer
npm run testAutocomplete # what the editor's autocomplete offers (src/lib/auto-complete/sources.js)
npm run checkI18n       # translation gaps; fails only on real mistakes
```

They pin markup and wording, not layout: jsdom does not lay anything out. How a piece looks is still checked by
hand: `npm run dev`, open the tab, exercise the form, watch the preview.

A husky `pre-commit` hook runs `lint-staged` (eslint + prettier on staged `js/svelte/css/json/html`).

## Branching

Work lands directly on `dev`. Pushing to `dev` triggers `.github/workflows/prod-pr.yaml`, which auto-opens a
`dev → main` PR; `main` is production. Don't commit to `main`.

## Architecture: the two layers

The single most important thing to understand. There is an **outer** app (Svelte, the editor UI) and an **inner**
page (plain HTML/CSS/JS, the rendered game piece). They share no framework and communicate only through the DOM.

### Outer: the editor

Despite the directory layout, `src/routes/` is **not** mostly routes. SvelteKit 1.x only routes `+page.svelte`, so
there are exactly three pages: `/` (`+page.svelte`), `/instructions`, `/privacypolicy`.

Everything else — `spirit-board/index.svelte`, `power-cards/index.svelte`, `adversary/index.svelte`, and so on — is
a plain component imported into `+page.svelte` and rendered as a **tab**. The active tab is chosen by URL hash
(`#powerCards`, with a pile of aliases normalized in a `switch` at the top of `+page.svelte`).

Each tab directory follows the same shape:

- `index.svelte` — tab root: holds the state object, `generateHTML()`, `readHTML()`, mounts `<PreviewFrame>`
- `*.svelte` siblings — form sections (`growth.svelte`, `innate-powers.svelte`, `name-and-art.svelte`, …)
- `examples.json` — prebuilt examples for the Examples modal
- `tts-*.json` — Tabletop Simulator object templates

### Inner: the preview iframe

`$lib/preview-frame/index.svelte` owns an `<iframe>` driven by `srcdoc`. Its `<head>` comes from a `slot="head"`
that **each tab supplies**, pointing at absolute paths under `/template/_global/`:

```svelte
<PreviewFrame bind:this={previewFrame} on:hot-reload={reloadPreview}>
  <svelte:fragment slot="head">
    <link href="/template/_global/css/global.css" rel="stylesheet" />
    <link href="/template/_global/css/board_front.css" rel="stylesheet" />
    <script src="/template/_global/js/common.js"></script>
    <script src="/template/_global/js/board_front.js"></script>
  </svelte:fragment>
</PreviewFrame>
```

So `static/template/_global/{css,js,fonts,images}` is the inner website's entire source. It is hand-written
CSS and script — **not** processed by Vite, not imported by Svelte. `_global/js/<component>.js` each define a
`startMain()` that lays out the piece after the body is swapped in.

### The render cycle

```
form edit → state object (plain JS, e.g. `spiritBoard`)
          → generateHTML(state)  →  DocumentFragment of custom tags
          → previewFrame.copyHTMLFrom(fragment)   (replaces iframe body)
          → previewFrame.startMain()              (calls inner window.startMain())
```

`startMain()` returns a **status number** (1 = spirit board, 2 = cards, 3 = aspect, 4 = adversary). `PreviewFrame`
switches on it to decide which custom tags get click-to-edit handlers — click a region of the preview, jump to that
form section.

This gates **only** the clickable interface, which is deliberately incomplete: most tabs have no branch here, so
their previews render fine but aren't click-to-edit. That's unimplemented, not broken — don't "fix" it. Wiring up a
new tab means returning a fresh status number from its `_global/js/<component>.js` and adding the matching branch in
`preview-frame/index.svelte`.

### The custom-tag vocabulary _is_ the save format

The inner page is built from non-standard elements — `<board>`, `<spirit-name>`, `<growth>`, `<presence-tracks>`,
`<innate-powers>`, `<level threshold="...">`, `<special-rules-container>`, `<icon class="custom1">`. They are not
web components; they're unknown tags that `_global/css` styles and `_global/js` post-processes.

That HTML **is** the persistence format. Saving downloads it; loading parses it back:

- `generateHTML(state)` — state → custom-tag DOM
- `readHTML(htmlElement, baseURI)` — custom-tag DOM → state

**These two must stay symmetric.** Adding a field to a tab means touching both, or you silently break round-tripping
of every existing user file. Image paths inside a loaded file are resolved against its `baseURI` via
`Lib.maybeResolveURL` — that's why `readHTML` takes a `baseURI`.

`static/template/MyCustomContent/My*/` holds the canonical templates, blanks, and worked examples in this format.
They're both the examples served to users and the reference for what `generateHTML` must emit.

## Export paths

- **PNG** — `$lib/preview-frame/take-screenshot.js` is injected into the iframe as a module worker
  (`import ... from "./take-screenshot?worker&url"`) and called across the frame boundary.
- **PDF** — `PreviewFrame.getPDF()` screenshots each element, then tiles them onto jsPDF pages.
- **Tabletop Simulator** — `$lib/tts.js` templates `tts-savegame.json` / `bag-template.json` with `json-e`,
  filled from each tab's `tts-*.json`.

## Notable gotchas

- `src/routes/lib.js` (~650 lines) is shared state-mutation helpers, but most of it (`addGrowthSet`,
  `addPresenceTrack`, `addInnatePower`, …) is spirit-board-specific despite the neutral name.
- `.eslintrc.cjs` scopes `static/template/_global/js/*.js` to `sourceType: "script"` with `env.node: false`.
  Classic scripts sharing one global scope — no `import`/`export`, no bundler. `board_front.js` is ~6800 lines
  of it.
- Dev only: `installHotReloadEvent()` (`$lib/hmr-helper.js`) uses undocumented `svelte-hmr` internals so tabs can
  re-render the iframe on HMR. If it breaks after a Svelte upgrade, look there first.
- 14 template HTML files under `static/template/` load `_global/js/general.js`, which **does not exist** (the file
  is now `common.js`). Harmless in-app, since the preview iframe supplies its own `<head>` and ignores the
  template's — but those files are broken if opened standalone in a browser.
- `<presence-tracks banner-links="e1-e2 e2-e3 e2-p3">` draws the track banner along chosen node-to-node links
  (Finder, Serpent) instead of along each row. `board_front.js` ("Linked track banner") paints it on a canvas after
  layout; only the links are saved (plus `banner-curved="true"` for a smooth curve through the nodes, and
  `banner-no-edge="p1"` for first nodes whose automatic run in from the left edge the user has cut). Nodes are
  named by position (`e3` = third energy value, `p3` card plays, `a2.3` = third value of the second
  `<additional-track>`), so anything that adds or removes a track node, or an additional track, must rename the
  links: `insertedNode`/`removedNode`/`removedAdditionalTrack` in `src/routes/spirit-board/track-banner-links.js`.
- Track banners have four mutually exclusive modes in the editor (one banner for name and tracks, custom path,
  per-track, combined image). The mode is editor state only: `generateHTML` writes just the active mode's
  attributes and `readHTML` works the mode back out from them (`src/routes/spirit-board/track-banner-mode.js`).
- `<growth cell-widths="140,95.5;180,90">` holds growth cell widths set by hand, one list per rendered growth row.
  `applyGrowthCellWidths` in `board_front.js` is run both by a render (after all automatic growth sizing, before
  presence tracks and innates) and by every drag in the editor, so the two cannot disagree. The widths are tied to the
  growth options they were made for: `src/routes/spirit-board/growth-widths.js` stops saving and rendering them once
  anything in `growthSignature` changes. A new growth field that affects cell widths belongs in that signature.
- "Manually Move Presence Nodes" (`src/routes/spirit-board/track-node-shift.svelte`) drags nodes on the preview and
  saves each move as `_shift(x;y)` inside that node's own text (`track-node-shift.js` reads and writes it); there is
  no separate state or attribute. The session puts the same `translate()` on the node's cell that the renderer does,
  so the two must change together. "Out of bounds" is measured, not guessed: a node is cut off by any clipping box
  around `<presence-tracks>` (`<right>`), or hidden under `<growth>`, which is stacked above the presence panel.
- Two `<style>`-based extension points in templates: `icon.custom1/2/3` background images for user-supplied icons.
- Generated text is translated. The words live in `static/template/_global/js/i18n/<lang>.js`, one classic script per
  language, which every tab's `slot="head"` must load after `common.js` and before the renderer. Renderers call
  `translate(id, slots)` and `translateTerm(group, key)` from `common.js`; never put a language-keyed object in a
  renderer. The language list for the editor is `src/lib/languages.js`. `translation-system-rollout-plan.md` has the
  design and what is left.
