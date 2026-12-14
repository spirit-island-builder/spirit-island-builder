# Translation system rollout plan

As of 2026-12-14. Steps 0 to 4 and step 6 are done and committed on `dev`. Step 5 has started for German
and Polish, from official references; the other languages wait on open
decision 1.

## Overview

The auto-generated text on Spirit Island Builder boards moves from inline per-language strings inside `IconName` to
per-language message catalogs, a term table with grammatical forms, and one resolver with an English fallback. The
goal is wording that can match the official translated boards in all nine supported languages: English, German,
Polish, French, Chinese, Hungarian, Arabic, Korean and Japanese.

The work is seven steps. Each step ships to `dev` on its own. Steps 0 to 4 change no translated wording except three
named bug fixes, so they are verified by byte-diffing output. Step 5 is the first that deliberately changes wording.

What stays the same:

- Whole-sentence templates per language, so each language keeps its own word order.
- The `*custom text` wildcard, custom headings and the remove-all-text button.
- No new runtime dependency and no bundler for the inner page. Catalogs are classic scripts.
- The saved-file format. The `lang` attribute and the growth and presence-track syntax do not change, so existing
  user files load as before.

## Status

Steps 0 to 4 and step 6 are committed on `dev` and not pushed. The repo owner has not yet looked at the rendered
boards for steps 3, 4 and 6. Whoever takes a step sets its status and puts their name, or the agent session, in
Owner. Status is one of: Not started, In progress, In review, Done.

| Step | What it delivers                                            | Depends on | Changes wording               | Status      | Owner              | Notes                                                                                                  |
| ---- | ----------------------------------------------------------- | ---------- | ----------------------------- | ----------- | ------------------ | ------------------------------------------------------------------------------------------------------ |
| 0    | Nine-language text snapshot suite                           | None       | No                            | Done        | Claude, 2026-12-12 | `tests/i18n/`, commit `1da4bd2f`                                                                       |
| 1    | Plain bugs fixed                                            | 0          | Only the listed fixes         | Done        | Claude, 2026-12-12 | Commit `8db65da7`. German and Polish wording is a best attempt. See step 1                             |
| 1b   | Arabic and Chinese use Western digits                       | 0          | Arabic and Chinese only       | Done        | Claude, 2026-12-12 | Commit `8db65da7`. Decided by the repo owner                                                           |
| 2    | Resolver with English fallback                              | 0          | No                            | Done        | Claude, 2026-12-12 | Commit `8db65da7`. `localized(table)` was replaced by `translate()` in step 3                          |
| 3    | Strings extracted to per-language catalogs                  | 2          | Three fixes, listed in step 3 | In review   | Claude, 2026-12-12 | Commits `ac5bd6bf`, `4159bdd5`, `42837169`, `5e93e713`. Done by a codemod in one commit, not per group |
| 4    | Completeness check and one language list                    | 3          | Korean button label           | In review   | Claude, 2026-12-12 | Commit `df5565f3`. The check lives in `tests/i18n/`, not `tools/i18n/`                                 |
| 5    | Term table with grammatical forms                           | 3          | Yes, one language at a time   | In progress | Claude, 2026-12-13 | German from 13 boards, Polish one. Form mechanism partly built. See step 5                             |
| 6    | Adversary, aspect, lore and card strings on the same system | 3          | Aspect innate power headings  | In review   | Claude, 2026-12-12 | Commits `05239b3b`, `58d5340d`. Adds `npm run testComponents`                                          |

Step 5 is the only step left. In review means committed and verified by the suites, and waiting for the repo owner to
look at the boards.

## Ground rules for picking up a step

These apply to every step, whether a person or an agent does the work.

**Before starting**

- Read `CLAUDE.md` in the repo root. It explains the outer Svelte editor and the inner plain-script page that this
  work lives in.
- Take one step only, and only if the steps it depends on are Done. Set its status to In progress and fill in Owner.
- Work on the `dev` branch. Never commit to `main`.

**While working**

- Files under `static/template/_global/js/` are classic scripts sharing one global scope. No `import`, no `export`,
  no bundler.
- Do not change the saved-file format. `generateHTML` and `readHTML` in each tab stay untouched by this plan.
- A step that is marked as not changing wording must produce byte-identical output. Run `npm run testI18n`,
  `npm run testGrowth`, `npm run testPresence` and `npm run testComponents` without updating baselines and require
  "all snapshots match" before adding anything else. Where a later step says the harness prints IDENTICAL, this is
  what it means.
- A step that changes wording on purpose refreshes baselines with the matching `Update` script, and the snapshot
  diff is the list of changed lines to review.
- `IconName` memoises. Clear `_iconNameCache` whenever the language changes in a test, or stale results hide
  per-language differences.
- Keep new syntax and new messages out of the regression corpus. The corpus exists to prove old behaviour is
  unchanged.

**Before handing over**

- Run the snapshot suites: `npm run testI18n`, `npm run testGrowth`, `npm run testPresence`,
  `npm run testComponents`. Run `npm run checkI18n` and require "no errors".
- Do not write scripts that contain backslashes through a Bash heredoc on this machine: the backslashes are
  collapsed. Write the file with an editor tool instead.
- Git checks files out with CRLF here (`core.autocrlf`). The test harness reads everything as LF; do the same in any
  new script that matches text across lines.
- Run prettier and eslint on the files you touched. `npm run checkFormatAndLint` fails on files this plan does not
  touch (line endings under `src/`, lint errors under `tools/visreg/`), so judge your own files only.
- Edits under `static/template/_global/` only show in the preview after a hard refresh (Ctrl+F5). Form edits re-run
  the stale script.
- If a dev server is already running on port 5173, use it. Do not start a second one.
- The repo owner commits, unless they have said otherwise for the session. Leave the working tree ready and propose
  a commit message. Never push.
- The repo owner checks the rendered boards by eye. Do not add screenshot or pixel comparisons unless asked.
- Update this file: set the status, add a line in Notes with what changed and anything the next step needs to know.

## Background: how translation works today

Translation lives almost entirely in `IconName(str, iconNum)` in `static/template/_global/js/board_front.js`, a
`switch` of about 2,500 lines holding about 1,280 language-keyed strings. Each case builds an object with one
sentence per language and returns `localize[lang]`. The language comes from the `lang` attribute on `<board>`.

Supporting tables sit beside it: `_localizeElements`, `_localizeTokens`, `_localizeCardTypes`,
`_localizeConjunctions`, `numLocalize`, `landtypeNames`, `Energy`, `Turn`, `CardPlay` and `CardPlays`.
`adversary.js`, `aspect.js`, `board_lore.js` and `card.js` each keep a separate `localize` global.

The whole-sentence approach is sound and is kept. The problems are in how sentences are composed and stored.

| Problem                                                   | Where it shows                                                                                                          | Effect                                                                            |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Nouns are translated once, in one form, then interpolated | Polish `presence` is fixed as "Obecnością" (instrumental); tokens are nominative but follow "z" and "bez"               | Wrong case in most Polish sentences                                               |
| Suffixes are faked with hyphens                           | Hungarian `${iconTxt}-t`, `${iconTxt}-ed`, `at: "-nál/-nél"`                                                            | Text no official board would print                                                |
| Gender is hardcoded in the template                       | German `Füge ein ${iconTxt}`, `keine ${iconReqSub}`; French `Ajoutez un ${iconTxt}`                                     | Wrong article for some tokens                                                     |
| English rules are applied to every language               | `makePlural` adds "s"; `Capitalise` inserts a literal " or " and re-capitalises the deliberately lowercase Polish terms | English artefacts in other languages                                              |
| No fallback                                               | `subText = localize[lang]`                                                                                              | A missing language key prints `undefined`                                         |
| Languages drift without anyone noticing                   | `ListLocalize` implements English only                                                                                  | "Gain element A or B" renders an empty list in the other eight languages          |
| Languages drift without anyone noticing                   | German and Polish `gain-power-card` and `take-power-card`                                                               | Card type and custom text are dropped                                             |
| Languages drift without anyone noticing                   | German `damage-2` reads "1 Schaden in 2 deiner Gebiete"                                                                 | Numbers swapped                                                                   |
| Strings and control flow are interleaved                  | The whole `switch`                                                                                                      | Translators must edit JavaScript; every language's object is rebuilt on each call |
| The language list is repeated                             | Five `language-options.svelte` files                                                                                    | Adding a language means editing five places plus every case                       |

None of the current wording has been compared against official translated boards. That comparison is part of step 5.

## Target design

Three parts replace the inline strings. `IconName` keeps only what is language-independent: parsing the options and
choosing which message applies.

The resolver, the current-language state and the catalog registry live in `common.js`, which every tab loads, so
all renderers share them. `IconName` stays in `board_front.js`.

**1. Message catalogs, one file per language**

Each catalog is a classic script at `static/template/_global/js/i18n/<lang>.js` that registers onto one global,
`SIB_I18N`. Keys are message ids named after the case and branch. Values are whole sentences with named slots. The
English catalog is the reference that every other catalog is checked against.

```js
// i18n/en.js
SIB_I18N.en = {
  messages: {
    "incarna.addToken": "Add a {token} at your Incarna",
    "gainEnergy.perElement.showing": "Gain {amount} Energy per {element} Showing",
  },
  terms: {
    /* see part 2 */
  },
};
```

**2. Term table with grammatical forms**

Tokens, elements, presence, card types and land types become entries that can carry more than one form. A template
asks for the form it needs with `{slot:form}`. Languages without inflection keep a single string.

```js
// i18n/pl.js
terms: {
  beasts: { nom: "bestie", gen: "bestii", ins: "bestiami", gender: "f" },
},
messages: {
  "addPresence.landWithout": "Kraina bez {token:gen}",
  "addPresence.landWith": "Kraina z {token:ins}",
},
```

A form that is not defined falls back to the term's base form. A custom icon has no forms, so its user-supplied name
is used as it is.

**3. One resolver**

`translate(id, slots)` looks up the message in the current language, falls back to English, and logs a warning that
names the missing id and language. `translateTerm(group, key)` does the same for a single term. Both are in
`common.js` and exist today. Resolving `{slot:form}` through the term table is step 5 and does not exist yet. Plural choice uses the
browser's `Intl.PluralRules` and list joining uses `Intl.ListFormat`, so neither needs a library.

**Considered and not chosen**

ICU MessageFormat and Fluent handle plurals and selects well, but each needs a runtime library in a page that has no
bundler, and neither removes the need for a term table to handle grammatical case.

## Step 0: Regression harness

`npm run testI18n` snapshots the text `board_front.js` generates in all nine languages, so a refactor can be proven to
leave every language unchanged. It is implemented and passing.

The repo already had jsdom snapshot suites for growth and presence markup (`tests/growth`, `tests/presence`), in
English only. The new suite sits beside them and reuses their fixtures, in place of the separate `vm`-based diff
script first planned.

**What exists**

- [x] `tests/i18n/run.js`. For each language it sets `lang`, clears `_iconNameCache`, and records the text of every
      growth action fixture (through `getGrowthActionTextAndIcons`), every presence node fixture (through
      `getPresenceNodeHtml`) and every direct `IconName` input.
- [x] `tests/i18n/fixtures.js`. The language list, plus 91 direct `IconName` inputs for cases the growth and presence
      fixtures never reach.
- [x] `tests/i18n/snapshots/<lang>.snap.txt`. One baseline per language, so a Polish wording change is a diff in
      `pl.snap.txt` alone.
- [x] `npm run testI18n` compares; `npm run testI18nUpdate` rewrites the baselines after an intentional change.
- [x] `npm run testI18n -- --coverage` lists the cases of `IconName`'s main switch that no fixture reaches. Today that
      is 1 of 125: `empower-incarna`, which is unreachable (see "Defects found along the way").
- [x] `tests/lib/harness.js` gained an optional source transform, used to record which `IconName` cases ran.

**Details that matter to later steps**

- `lang` and `_iconNameCache` are top-level `let`/`const` in a classic script, so they are not `window` properties.
  The suite reaches them by appending a `<script>` element.
- The coverage report finds `IconName`'s main switch by the text `switch (str) {` followed by `case "presence":`. If
  step 3 changes that, update `switchMarker` in `run.js`.
- From step 3 on, `createRenderContext` in `tests/lib/harness.js` must also load the catalog scripts, in the order
  the tabs load them.
- Lines reading `!! throws:` in the snapshots are the growth suite's deliberate malformed-input fixtures.

**Verified**

- A clean run reports "all snapshots match".
- Changing one English string made the suite fail on exactly that line of `en.snap.txt`.

## Step 1: Plain bug fixes

The defects below are fixed in `board_front.js`, inside the current structure. Baselines were refreshed, and the only
snapshot lines that changed are the ones these fixes target.

**Fixed**

- [x] `ListLocalize` works in every language. Its `switch` handled `en` only, so "gain element" and multi-token
      "add token" printed an empty list in the other eight languages, even for a single element
      (`gain-element(fire)` in German was "Erhalte "). It now joins with the words in `_localizeConjunctions`.
- [x] `gain-element`: the Polish branch passed the translated word `"lub"` where a key is expected. It passes `"or"`.
- [x] `add-token` with several tokens: every language except English compared the conjunction key against a
      translated word (`txt === "und"`), so "together" was never added. All compare against `"and"`.
- [x] German `damage-2` read "1 Schaden in 2 deiner Gebiete". It reads "2 Schaden in 1 deiner Gebiete", parallel to
      `damage-1`.
- [x] German and Polish `gain-power-card` and `take-power-card` include the card type and the custom text.
- [x] The case label `"wetland-jugnle"` was misspelled, so `wetland-jungle` skipped the land-type table. Corrected.

**One English line changed**

Fixing the misspelled label means `wetland-jungle` now reads from `landtypeNames`, which says "Jungle or Wetland" for
both orders. A Spread of Rampant Green's growth text changes from "Add a Presence to Wetland or Jungle" to "Add a
Presence to Jungle or Wetland". The growth snapshot for that board was updated. If the official board says "Wetland
or Jungle", change the `wetland-jungle` entries in `landtypeNames`.

**Wording that needs a native speaker**

These are best attempts, written to match the style of the neighbouring strings, and have not been checked against
official boards.

| Language | Input                                | Now reads                           |
| -------- | ------------------------------------ | ----------------------------------- |
| German   | `gain-power-card(minor)`             | Kleinere Fähigkeiten-karte erhalten |
| German   | `take-power-card(minor)`             | Kleinere Fähigkeiten-karte nehmen   |
| Polish   | `gain-power-card(minor)`             | Pozyskaj Mniejszą Kartę Mocy        |
| Polish   | `take-power-card(minor)`             | Weź Mniejszą Kartę Mocy             |
| Arabic   | `gain-element(fire,water,earth,and)` | احصل على نار، ماء وأرض              |
| Chinese  | `gain-element(fire,water,earth,and)` | 獲得火、水和土                      |
| Japanese | `gain-element(fire,water,and)`       | 火と水を獲得                        |
| Korean   | `gain-element(fire,water,and)`       | 불 그리고 물 획득                   |

List punctuation per language is set in `_listStyles` next to `ListLocalize`.

## Step 1b: Arabic and Chinese use Western digits

Arabic and Chinese now print Western digits, like the other seven languages. This was the repo owner's decision on
2026-12-12: published Arabic and Chinese games commonly use Western digits, and the native-numeral tables predated
that knowledge. It also removes the wrong-branch defect, of which the numerals were the only cause.

**Done**

- [x] The 20 Arabic and Chinese entries in `numLocalize` map each digit to itself.
- [x] A comment above `numLocalize` says why native numerals must not go back in.
- [x] The `add-presence` comment that described the old numeral behaviour is brought up to date.

**What changed**

- 77 snapshot lines in Arabic and 79 in Chinese. No line changed in any other language, and the growth and presence
  suites match without an update.
- Most changed lines are the same sentence with a Western digit in place of the native numeral.
- The rest now take the same branch as English. Chinese `add-token(1,badlands)` went from "添加 1 個一到你的 1 個區域" to
  "添加荒地"; `plays(2)` now uses the plural form.

**Not checked**

Whether the Arabic and Chinese sentences those corrected branches produce are well worded. That needs a reader of
each language and belongs with step 5.

**For step 3**

`numLocalize` is now identity in all nine languages, but it cannot simply be deleted. Its lookup also turns the digit
string from an option (`"1"`) into a number, and `IconName`'s `num === 0` and `num > 0` checks rely on that. Replace it
with an explicit conversion when the vocabulary group is extracted.

A presence node such as energy 3 reads "33" in the i18n snapshots, in every language. That is the node's value and
its subtext read together by the suite's text extraction, not a doubled digit on the board.

## Step 2: Resolver with fallback

`localized(table)` in `board_front.js` is now the only place a language is selected. A missing translation shows
English and logs one console warning, in place of printing `undefined`. The inline per-language objects stay where
they are in this step. Output is unchanged: all three suites match without a baseline update.

**Done**

- [x] `localized(table)` returns `table[lang]`; if the language is missing it returns `table.en` and warns once per
      distinct message. It is named `localized`, not `t`, to avoid a one-letter global in a scope shared by several
      classic scripts. Step 3 can rename it when the signature changes to `(id, slots)`.
- [x] All 145 reads of the form `something[lang]` go through it: the per-case `localize` objects in `IconName`, and
      `Energy`, `Turn`, `CardPlay`, `CardPlays`, `Cost`, `numLocalize`, `landtypeNames`, the four `_localize*` tables,
      `infoTitles` and `sectionTitles`.
- [x] `startMain` treats an unknown `lang` attribute as English and warns. The supported codes are in
      `SUPPORTED_LANGUAGES`.

**Not covered**

The fallback is per table, not per term. A term missing from one language's sub-table (a token name absent from
`_localizeTokens.pl`, say) is still `undefined`. Step 3 closes this when terms move into the catalogs.

**Verified**

- `lang="xx"` on `<board>` renders in English with one warning.
- A table without the current language returns its English entry with one warning.

## Step 3: Extract catalogs

**As built (2026-12-12)**

- All 143 language-keyed objects left `board_front.js` in one commit, produced by a syntax-tree codemod, in place of
  the planned commit per group. The file went from 7696 to about 5370 lines.
- The resolver is `translate(id, slots)` and `translateTerm(group, key)`, not `t()`. `localized()` is gone.
- Message ids were generated: `<case in camelCase>.<first words of the English text>`, some with a number suffix.
  Slot names are the code's variable names (`{iconTxt}`, `{opt3}`). Renaming both to something a translator can
  read is cheap now that `npm run checkI18n` catches a mismatch, and is worth doing before step 5.
- Terms are grouped: `land`, `element`, `cardType`, `token`, `conjunction`, `infoTitle`, `sectionTitle`.
- `.prettierignore` never excluded `_global/js`, so only `.eslintignore` changed.
- Verified three ways: the snapshot suites matched without an update, a differential run compared 736,047 generated
  inputs between the old and new renderer with no difference, and a browser run switched languages on each tab.
- Translators' notes are in `static/template/_global/js/i18n/README.md`.

Three things changed wording, each a fix:

| Change                                     | Before                                                  | After                               |
| ------------------------------------------ | ------------------------------------------------------- | ----------------------------------- |
| Korean `destroy-presence`                  | Printed a literal `${num}`                              | Prints the number                   |
| `or(...)` growth in a non-English language | Joined with English "or", in the icon band and the text | Joined with the language's own word |
| `IconName("empower-incarna")`              | "Empower "                                              | "Empower Incarna", translated       |

Left over, for step 5: list punctuation is still chosen by language code in `_listStyles` and `ListLocalize` in
`board_front.js`; `then(...)` and the two repeat prefixes ("x2: ", "You may pay 2 Energy to") have ids but only an
English entry.

**Original plan**

Every translated string moves out of `IconName` into per-language catalog files, with no change to output. This is
the largest step and is mechanical. It lands as several commits, one group of cases at a time, each verified on its
own.

**Set-up, first commit**

The shared machinery moves to `common.js` here, before any catalog exists, so nothing is built in `board_front.js`
and moved later. `IconName` and its option parsing stay in `board_front.js`: they are spirit-board grammar.

- [x] Bring `common.js` under lint and formatting: add `!static/template/_global/js/common.js` to `.eslintignore` and
      `.prettierignore`, next to the existing `board_front.js` exception. Land the resulting one-off formatting diff
      as its own commit, with no other change in it.
- [x] Move `lang`, `SUPPORTED_LANGUAGES` and `localized()` from `board_front.js` to `common.js`, and add the
      `SIB_I18N` registry there.
- [x] In the same commit, delete the top-level `let lang` from `board_front.js`, `adversary.js` and `board_lore.js`.
      Two top-level `let lang` declarations in one page are a redeclaration error that stops the second script
      loading. `aspect.js` and `card.js` use a function-local `lang` and are left alone until step 6.
- [x] Add one helper in `common.js` that reads the `lang` attribute from an element, applies the unsupported-code
      fallback, and sets `lang`. Call it from `startMain` in `board_front.js`, `adversary.js` and `board_lore.js` in
      place of their own attribute reads.
- [x] Create `static/template/_global/js/i18n/` with one classic script per language (`en.js`, `de.js`, `pl.js`,
      `fr.js`, `zh.js`, `hu.js`, `ar.js`, `ko.js`, `ja.js`), each registering
      `SIB_I18N.<lang> = { messages: {}, terms: {} }`.
- [x] Change the resolver to `t(id, slots)`: look up `SIB_I18N[lang].messages[id]`, fall back to English, fill
      `{name}` slots. Keep the step 2 form working until the last group is moved.
- [x] Load the catalog scripts after `common.js` and before `board_front.js` in the `slot="head"` of the three tabs
      that load it: `src/routes/spirit-board/index.svelte`, `src/routes/aspect/index.svelte` and
      `src/routes/power-cards/index.svelte`.
- [x] Add the same script tags to the template HTML files under `static/template/` that load `board_front.js`, so
      they still work when opened standalone.
- [x] Extend `.eslintrc.cjs` so the `i18n/*.js` files get the same classic-script settings as `_global/js/*.js`.
- [x] Teach the harness to load the catalogs into the new context. It already loads `common.js`.
- [x] Check the adversary and spirit board back tabs by eye in a non-English language. No snapshot suite covers
      `adversary.js` or `board_lore.js`, and both are touched by the `lang` change.

**Then one commit per group**

| Group                | Cases in `IconName`                                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Vocabulary           | The four `_localize*` tables, `numLocalize`, `landtypeNames`, `Energy`, `Turn`, `CardPlay`, `CardPlays`              |
| Presence and incarna | `presence`, `your-presence`, `incarna`, `empower-incarna`, `add-presence`                                            |
| Gaining              | `gain-element`, `gain-power-card`, `take-power-card`, `gain-energy`, `gain-1-time`, `gain-2-time`, `days-never-were` |
| Movement             | The gather, push and move cases                                                                                      |
| Tokens and damage    | `add-token`, `replace`, destroy, `damage-1`, `damage-2`, the isolate and defend cases                                |
| Fear and the rest    | The fear cases, reclaim, discard, and anything left                                                                  |

For each group: name the message ids after the case and branch (`gainEnergy.perElement.showing`), move the strings,
turn each `${variable}` into a named slot, and delete the inline object.

**Done when**

- The harness prints IDENTICAL after every commit.
- `IconName` contains no language-keyed object and no language code.
- A board renders in each tab after a hard refresh, and the standalone template files still load.

## Step 4: Completeness check and a single language list

**As built (2026-12-12)**

- The check is `tests/i18n/check-catalogs.js`, run by `npm run checkI18n` (`-- --quiet` for totals only). `tools/`
  is excluded from git on the owner's machine, so nothing for the repo can live there.
- A slot is judged against what the renderer passes for that id, read from the `translate("id", { ... })` calls,
  not against the English message. Several translations rightly use a slot the English sentence leaves out.
- It fails on: an id English lacks, a slot the renderer never fills, an id the renderer asks for that English
  lacks, and the language lists disagreeing (`src/lib/languages.js`, the catalog files, `SUPPORTED_LANGUAGES` in
  `common.js`, the catalog script tags in the five tabs). Missing ids, empty messages, dropped slots and terms
  English lacks are reported without failing.
- The list is `src/lib/languages.js`; the buttons are `src/lib/language-buttons.svelte`. Each tab still offers
  only the languages it offered before, through an `exclude` list: power cards leave out Japanese, the spirit board
  back leaves out Korean and Japanese. The button order is now the same in every tab.
- The translators' README is `static/template/_global/js/i18n/README.md`, written in step 3 and extended here.

**Original plan**

Missing translations become a printed list, and adding a language becomes one catalog file plus one list entry.

**Work**

- [x] Add `tools/i18n/check-catalogs.js`. It loads every catalog, compares message ids and slot names against
      English, and prints per language: missing ids, extra ids, and messages whose slots differ from the English ones.
- [x] Add `"checkI18n": "node tools/i18n/check-catalogs.js"` to the scripts in `package.json`. It exits non-zero on
      extra ids or slot mismatches, and reports missing ids without failing, since incomplete languages are allowed.
- [x] Move the language list (code and display name) into one module under `src/lib/`. Import it in the five
      `language-options.svelte` files (spirit board, spirit board back, power cards, aspect, adversary) and render the
      buttons from it.
- [x] Correct the Korean button label while there: it reads "한국인" (Korean person); the language is "한국어".
- [x] Write `tools/i18n/README.md` for translators: where the catalogs are, how slots work, how to run the check.

**Done when**

- `npm run checkI18n` prints a gap report for each language.
- The language buttons in all five tabs come from one list and behave as before.
- The harness prints IDENTICAL.

## Step 5: Term table with grammatical forms

**Read first (note from step 3, 2026-12-12)**

The mechanism below is harder than it reads. `IconName` resolves a term to finished text before it reaches a
message: the code does `const iconTxt = IconName(txt)` and passes the string as a slot. By the time
`translate()` sees `{iconTxt}` it is "Bestien", not the term `beasts`, so `{iconTxt:gen}` has nothing to look
a form up in. The first commit of this step therefore has to change what the call sites pass: the term's group and
key, or an object carrying all its forms, with custom icon names and free text passing through as plain strings.
Design that against one real language (Polish is first in the table) and not in the abstract.

This is the step that moves wording toward the official boards, and the first that changes translated text on
purpose. It is done one language at a time, and each language is its own commit and its own review.

**German, first pass (2026-12-13)**

The repo owner supplied a photo of the growth rows of four official German boards: Lure of the Deep Wilderness,
Stone's Unyielding Defiance, Wandering Voice Keens Delirium and Downpour Drenches the World. All 27 captions on
them now render word for word. None of it needed term forms, so the mechanism below is still not built.

What the boards show, and what was changed to match:

- Captions are noun-first infinitives with no article: "Präsenz platzieren", "Energie erhalten", "Präsenz bewegen",
  "Alle Karten wiedererlangen", "2 Fähigkeitenkarten abwerfen". The catalog had imperatives ("Füge eine Präsenz
  hinzu", "Erhalte Energie").
- Gained elements are named with no verb: "2 Erde", "Luft", "Mond, Luft oder Pflanze".
- A land is "Gebiet", not "Land". Your own land is "eigenes Gebiet", your Presence "eigene Präsenz".
- The mountain terrain is "Berge". Inland is "Binnengebiet"; "Küstengebiet" is assumed by analogy.

Renderer changes that made this possible, each leaving every other language byte-identical:

- `addPresence.addAPresenceTo2` and `addPresence.addAPresenceToAny` take the land as a `{land}` slot; it used to be
  appended after the message, which German word order cannot use.
- New messages `addPresence.landWithYourPresence` and `incarna.addMoveIncarnaToLandWithPresence`.
- New land terms `inland-land` and `coastal-land`, replacing a two-word composition in `IconName`.

Only messages whose verb is on the photo were rewritten: the add-presence, gain-energy, gain-element, move-presence
and incarna add/move families, and `reclaimNum`. Within those, everything not on the four boards is extrapolated
from the pattern and has not been checked against a board. Push, gather, fear, damage, isolate, destroy, add-token,
replace, range and the modified reclaim forms are still imperatives and still unchecked. So are the token names.

**German, second pass (2026-12-14)**

The repo owner supplied photos of four more official German boards, whole this time: Many Minds Move as One, Stone's
Unyielding Defiance, Relentless Gaze of the Sun and Finder of Paths Unseen. Every growth and presence-track caption
on them that the builder generates now renders as printed, with the two differences listed below.

What the boards show, and what was changed to match:

- Town is "Dorf" (was "Siedlung"). Blight is "Ödnis" (was "Seuche"). One Beasts is "Bestie" (was "Bestien").
- Presence is "vernichtet", Invaders are "zerstört": "Bis zu 3 vernichtete Präsenzen in 1 Gebiet platzieren".
- A turn is "Runde" everywhere; the range messages said "Zug".
- Gather in growth is an infinitive, "Bis zu 1 Bestie versammeln". On a track, push is an imperative, "Verschiebe 1
  Dorf/Stadt aus 1 eigenen Gebiet". The imperative is spelled "Versammle", not "Versammele".
- "Ignoriere alle Reichweiten", "+1 Karte ausspielen" (growth and track, no "/Runde"), "Bis zu 3 Präsenzen zusammen
  bewegen", "Präsenz bewegen" on a track, "alle Reichweiten +1", "Verteidigen 2", "2 Energie zahlen:
  Fähigkeitenkarte erhalten".
- Adding a Presence at any range is plain "Präsenz platzieren" on Finder.
- "Fähigkeitenkarte" is one word, hyphenated only where it wraps. The catalog now writes it with a soft hyphen
  (`­`) in place of the hard one, which showed even on one line.

Renderer changes, each leaving every other language byte-identical:

- `gain-card-play` on a track reads `gainCardPlay.cardPlayPerTurn` and `gainCardPlay.cardPlaysPerTurn`; it used to
  glue "+n", the card-play word, "/" and the turn word together in code.
- `gain-range(n;everything)` on a track reads `gainRange.rangeOnEverything`; it used to append the raw word
  "everything" to the translated range text, which it still does for any other target.
- `presenceNode.payEnergyTo` has a German entry, so a `^pay(2)` node has a caption in German.

Extrapolated from these patterns and not on any photo: the whole growth push family as infinitives ("1 Entdecker aus
1 eigenen Gebiet verschieben"), the gather messages other than "Bis zu … versammeln", the add-token family as
"… platzieren" (which also removes the wrong "ein" before feminine tokens), "1 eigene Präsenz vernichten", "1 Gebiet
isolieren", and the growth range sentences. `damage.damageInOneOfYourLands` prints its number again.

Known differences from the photos, left as they are:

- Finder's node reads "Präsenz bewegen, 1 Luft"; the builder says "Präsenz bewegen, Luft".
- Stone's node reads "Erde, beliebig"; the builder says "Erde, Beliebig", as Sun's "4, Beliebig" and Finder's "+1
  Energie, Beliebig" do.

Still unchecked: fear ("Erzeuge Furcht"), replace, the modified reclaim forms, the incarna sentences, and the tokens
not on a photo. "Ödlande" (badlands) is suspect: the official name is probably "Ödland", but it is on no board seen so
far. Tokens have one form, so a count above one reads "2 Bestie", "2 Dorf"; that needs the plural mechanism below.

**German, third batch of photos (2026-12-14)**

Bringer of Dreams and Nightmares, Grinning Trickster Stirs Up Trouble, Shifting Memory of Ages and Vengeance as a
Burning Plague. Nothing in the second pass was contradicted except the track push, below.

- Disease is "Seuche" (was "Krankheit"). An element marker is an "Element-Plättchen" (was "Element-Marker"), and
  giving one up is "abgeben" (was "ablegen").
- Trickster's track reads "1 Dahan aus 1 eigenen Gebiet verschieben", an infinitive, where Finder's reads "Verschiebe
  1 Dorf/Stadt aus 1 eigenen Gebiet". The boards disagree. The catalog now uses the infinitive for track push and
  gather, the form every other caption has, so Finder's node no longer matches word for word.
- The "Invaders" land requirement was English in every language: `IconName` had no case for it, though all nine
  catalogs carry the term. It now reads `terms.land.invaders` ("Invasoren"), and the word printed in the icon band
  for `invaders`, `inland` and `coastal` is the translated term in capitals. English is unchanged; the other seven
  languages gain their own word. `tests/i18n/fixtures.js` has a new `invaders` input for this.

Differences left as they are: Bringer's caption starts "1 Präsenz in Gebiet mit Dahan oder Invasoren platzieren", the
builder leaves out the "1"; Shifting Memory joins the parts of a node with "und" and ":" ("3 und 1 Element-Plättchen
vorbereiten", "2 Element-Plättchen abgeben: +1 Karte ausspielen") where the builder always uses a comma; Trickster's
"Energie erhalten (X = „Karten ausspielen“)" is `energy-per-play`, which has no generated text in any language.

**German, fourth batch of photos (2026-12-14)**

Wandering Voice Keens Delirium (whole board), Heart of the Wildfire, Volcano Looming High, Sharp Fangs Behind the
Leaves and Ocean's Hungry Grasp. Thirteen boards have now been compared.

- "Showing" is "sichtbar": "Energie erhalten und +1 pro sichtbares Feuer", "1 Schaden pro sichtbares Feuer". The
  catalog said "ausliegend". The flat-plus-scaling energy messages no longer print the flat number, as on the board,
  where the coin shows it. "sichtbares" is neuter and is wrong before "Luft", "Sonne", "Erde", "Pflanze" and "Mond";
  fixing that needs a form per element.
- German has its first `forms` entry: after "Gebiet mit" and "Gebiet ohne" a Beasts requirement is plural ("Präsenz in
  Dschungel oder Gebiet mit Bestien platzieren"), while the token placed or gathered stays "Bestie".
- Ocean's "1 Präsenz in JEDEM Ozean versammeln" and "1 Präsenz von JEDEM Ozean verschieben". The word "each" was
  English in every language; `IconName` now reads it from `terms.conjunction.each`, which only English and German
  have, so the other seven still show "Each" and `checkI18n` counts one more missing term for them.
- A track node that pushes the Incarna reads "Incarna verschieben" (was "Dein Incarna verschieben").
- Confirmed as already rendered: the Incarna add/move caption, "Sonne ODER Mond", "+1 Karte ausspielen" in growth,
  "Präsenz in beliebigem Ozean platzieren", "Präsenz in Küstengebiet platzieren" and "KÜSTE" in the icon band.

Difference left as it is: the older boards join the parts of a track node with "und" ("Feuer und Pflanze", "5 und 1
Karte wiedererlangen", "3 und 1 Element-Plättchen vorbereiten"), the newer ones with a comma ("2, Sonne", "Erde, 1
Karte wiedererlangen"). The builder joins with a comma in code, in every language. The repo owner decided on
2026-12-14 to keep the comma, since the boards themselves are not consistent.

**Polish, first pass, and the form mechanism (2026-12-13)**

Reference: the Polish publisher's wiki, https://spirit-island.wiki.lacerta.pl/duchy/start, which gives the growth
captions of twelve spirits as text (base game, Serpent, Wildfire, Downpour, Finder). Its glossary is
https://spirit-island.wiki.lacerta.pl/slowniczek/start. Every growth caption on those twelve pages that the builder
has an action for now renders as the wiki has it, with three known differences listed below.

The form mechanism exists, in a smaller shape than the checklist below describes:

- `translate()` in `common.js` reads `{slot:form}`. It is honoured when the slot value was made by `termSlot(key)` in
  `board_front.js` and the language has `forms.<form>.<key>`; otherwise the slot prints as before.
- Forms live in a `forms` section of the catalog, keyed by form name and then by the icon key, not inside `terms`.
  Terms are still plain strings. Only `pl.js` has the section.
- Only the add-presence land requirements and counted gain-element pass term slots so far. Every other call site
  still passes finished text, so a form asked for there is ignored. Converting a call site is one line.
- New messages, the same in every other language as what was printed before: `addPresence.terrain`,
  `addPresence.anyTerrain`, `addPresence.alsoWithout`. `gainElement.gain` also receives `{count}` and `{element}`.
- Not built: plural selection through `Intl.PluralRules`, and taking non-English terms out of `Capitalise` and
  `makePlural`.

Polish changes: land requirements carry their own preposition and case ("w Dżungli", "na Mokradłach", "w krainie z
Dahanami", "w krainie bez Zarazy", "w dowolnym Oceanie"); "Otrzymaj 2 Wody"; "Zbierz 2 Energii oraz +1 za każdy
widoczny Ogień"; "Zagraj +1 Kartę w tej Rundzie"; "Ignoruj Zasięg w tej Rundzie"; "turze" became "Rundzie"
throughout; town is "osada" and blight "zaraza"; coastal is "Nadbrzeżna", which was "Zewnętrzne"; the
"Zgromaź" typo and two wrong two-terrain names are fixed.

Known differences from the wiki, left as they are:

- The wiki joins two terrains with "albo" ("w Dżungli albo na Mokradłach"); the builder uses the one "or" word,
  "lub", everywhere.
- Ocean's board says "Dodaj 1 Obecność"; the builder says "Dodaj Obecność", as the other eleven boards do.
- Ocean's "Zgromadź 1 Obecność w KAŻDYM Oceanie" and "Wypchnij 1 Obecność z KAŻDEGO Oceanu" were not looked at.

Not checked against any source: gain-element without a count ("Otrzymaj Ogień lub Woda" wants the accusative
"Wodę"), "za każdy widoczny" before a feminine element, push, gather and fear with a token name (nominative after
a number or "za każdy"), the "w krainie z twoją Obecnością" wording, and the tokens the wiki does not have (wilds,
disease, strife, badlands). The growth heading on the wiki is "Opcje Rozwoju"; the catalog keeps "ROZWÓJ".

**Mechanism, first commit, no wording change**

- [ ] Extend the resolver so a slot can request a form: `{token:gen}`. A missing form falls back to the term's base
      form. A custom icon name is used unchanged.
- [ ] Allow a term to be a string or an object of forms. Existing string terms keep working.
- [ ] Add plural selection through `Intl.PluralRules`, so a message can supply `one`, `few`, `many` and `other`
      variants keyed on a number slot.
- [ ] Stop passing non-English terms through `Capitalise` and `makePlural`. Capitalisation and plurals come from the
      catalog. English keeps its current behaviour.
- [ ] Move the literal English " or " that `Capitalise` inserts between terrain names into the catalogs.
- [ ] Confirm with the harness that output is IDENTICAL before any language is reworked.

**Then per language**

| Order | Language                          | What the forms fix                                                                                       |
| ----- | --------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1     | Polish                            | Case after "z", "bez", "do", "na"; plural forms after numbers; lowercase term convention                 |
| 2     | Hungarian                         | Accusative and possessive suffixes with vowel harmony, replacing the hyphenated `-t`, `-ed`, `-nál/-nél` |
| 3     | German                            | Article and "kein" agreement by gender and case                                                          |
| 4     | French                            | Article and "aucun" agreement by gender; elision                                                         |
| 5     | Arabic, Chinese, Korean, Japanese | Little or nothing expected; Korean particles that depend on the final consonant are the likely exception |

For each language:

- [ ] Fill the forms for every term the language needs.
- [ ] Rewrite the messages to request forms, checking each against the official board wording.
- [ ] Run the harness and attach the list of changed lines to Notes for the reviewer.

**Done when, per language**

- The harness diff is confined to that language.
- A reviewer who knows the official boards in that language has read the changed lines.

**Blocked on**

Open decision 1: where the official wording for each language comes from.

## Step 6: Other components

**As built (2026-12-12)**

- `adversary.js` and `board_lore.js` read `adversary.*` and `lore.*` messages. Their tabs load the catalogs.
- `card.js` uses the existing `infoTitle` terms, plus a new `infoTitle.threshold`, in place of a `card.*` prefix:
  its table was a copy of those terms. It sets the shared language once per card, before the card's text is built.
- `aspect.js` carried the same table and never read it. The table is deleted.
- The aspect tab's language buttons did nothing: the language was read into an unused variable. The aspect now sets
  the shared language, which translates the SPEED / RANGE / TARGET headings of its innate powers. This is the one
  wording change in the step, in its own commit (`58d5340d`).
- `npm run testComponents` (`tests/components/`) snapshots all the text these four renderers produce, per
  language, from one or two templates each. Baselines were taken before the change and matched after it.
- Two `lang !== "en"` tests remain, in `card.js` (threshold label) and `board_lore.js` (setup and play style
  titles). They keep English output as it was.
- The standalone template files for these components still load `general.js`, which does not exist, so they were
  already broken when opened directly and were left alone.

**Original plan**

The adversary, aspect, spirit board back and card renderers move their strings onto the same catalogs and resolver,
so the inner page has one translation system. The resolver, the language state and the registry are already in
`common.js` from step 3; this step only converts strings.

**Work**

- [x] Move the `localize` globals in `adversary.js`, `aspect.js`, `board_lore.js` and `card.js` into the catalogs
      under a prefix per component (`adversary.*`, `aspect.*`, `lore.*`, `card.*`), and replace their reads with `t()`.
- [x] Switch `aspect.js` and `card.js` from their function-local `lang` to the shared one in `common.js`. The other
      renderers already use it from step 3.
- [x] Load the catalog scripts in the `slot="head"` of the tabs that do not yet load them: adversary and spirit board
      back.
- [x] Extend the harness corpus, or add a second small script, to cover the headings and labels these renderers
      produce.

**Done when**

- No file under `static/template/_global/js/` except the catalogs holds a language-keyed object.
- `npm run checkI18n` covers the strings of all components.
- Each affected tab renders in a non-English language as it did before.

## Defects found along the way

**Fixed**

| Defect                                                                                                                                                          | Fixed in                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Arabic and Chinese took the wrong branch wherever `IconName` tests the first option as a number, because the option had been rewritten to native numerals first | Step 1b                   |
| Korean `destroy-presence` printed a literal `${num}`                                                                                                            | Step 3, commit `4159bdd5` |
| `or(...)` growth printed English "or" in every language                                                                                                         | Step 3, commit `5e93e713` |
| `IconName("empower-incarna")` returned "Empower "                                                                                                               | Step 3, commit `5e93e713` |
| The Korean language button read "한국인" (Korean person)                                                                                                        | Step 4                    |
| The aspect tab's language buttons changed nothing                                                                                                               | Step 6, commit `58d5340d` |
| The suites failed on a CRLF checkout                                                                                                                            | Step 3, commit `5e93e713` |

**Open**

| Defect                                                                                                                                      | Evidence                                                                                                                                                      | Proposed home                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `then(...)` and the two growth repeat prefixes are English in every language                                                                | `npm run checkI18n` lists `conjunction.then`, `growth.repeat` and `growth.payEnergyToRepeat` as missing in all eight languages                                | Translators, or step 5                                                |
| `presenceNode.payEnergyTo` is empty in every language but English                                                                           | `npm run checkI18n`, under "empty"                                                                                                                            | Translators, or step 5                                                |
| Stray spaces where an optional word is empty                                                                                                | `add-token(0,beasts,wilds,or)` reads "Add a Beasts or Wilds " with a trailing space; Korean has a doubled space                                               | Step 5: build the optional word into the message                      |
| Translations that leave out a slot the English message has, some of which lose a number                                                     | `npm run checkI18n`, under "leaves out a slot": German `damage.damageInOneOfYourLands` drops `{num}`                                                          | Step 5, per language                                                  |
| The spirit board back has Korean and Japanese text but its tab offers neither; power cards have Japanese text but the tab does not offer it | `exclude` lists in the two `language-options.svelte` files                                                                                                    | Repo owner: remove the `exclude` to offer them                        |
| `npm run testI18n` shows `energy-number \| 3 => 33` and `plays-number \| 2 => 22`                                                           | The node prints its number twice in the markup: once in the ring (`<value>`) and once as the label under it (`<subtext>`). The suite reads both as one string | Repo owner to decide whether the label under a plain number is wanted |
| Eight standalone template files for adversary, aspect, lore and cards load `general.js`, which does not exist                               | `grep -l general.js static/template/MyCustomContent/*/*.html`                                                                                                 | Outside this plan                                                     |

## Open decisions

Three decisions belong to the repo owner. Only the first is open, and it blocks step 5.

| #   | Decision                                                                                               | Recommendation                                                                                                                                            | Blocks        | Decided                    |
| --- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | -------------------------- |
| 1   | Where the official wording for each language comes from: owned boards, scans, or volunteer translators | Start step 5 with the languages that have a reference in hand                                                                                             | Step 5        |                            |
| 2   | Slot syntax in catalogs                                                                                | `{name}` and `{name:form}`: trivial to parse, readable by non-programmers                                                                                 | Step 3 set-up | 2026-12-12: as recommended |
| 3   | How far to go                                                                                          | Steps 0 to 2 regardless. Steps 3 and 4 if more languages or contributors are expected. Step 5 is the only one that improves fidelity, and it needs step 3 | Nothing       |                            |

Record each decision in the Decided column with the date.
