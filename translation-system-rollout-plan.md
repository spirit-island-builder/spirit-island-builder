# Translation system rollout plan

As of 2026-12-12. Steps 0, 1, 1b and 2 are implemented and waiting for the repo owner's review and commit.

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

Steps 0, 1, 1b and 2 are implemented in the working tree and in review. Nothing is committed. Whoever takes a step sets
its status and puts their name, or the agent session, in Owner. Status is one of: Not started, In progress, In
review, Done.

| Step | What it delivers                                            | Depends on | Changes wording             | Status      | Owner              | Notes                                                                                |
| ---- | ----------------------------------------------------------- | ---------- | --------------------------- | ----------- | ------------------ | ------------------------------------------------------------------------------------ |
| 0    | Nine-language text snapshot suite                           | None       | No                          | In review   | Claude, 2026-12-12 | Built as `tests/i18n/` beside the existing suites, not as `tools/i18n/`              |
| 1    | Plain bugs fixed                                            | 0          | Only the listed fixes       | In review   | Claude, 2026-12-12 | One English line changed; German and Polish wording is a best attempt. See step 1    |
| 1b   | Arabic and Chinese use Western digits                       | 0          | Arabic and Chinese only     | In review   | Claude, 2026-12-12 | Fixes the wrong-branch defect. Decided by the repo owner. See step 1b                |
| 2    | Resolver with English fallback                              | 0          | No                          | In review   | Claude, 2026-12-12 | The function is `localized(table)`                                                   |
| 3    | Strings extracted to per-language catalogs                  | 2          | No                          | Not started |                    | Set-up moves the shared machinery to `common.js`; then one commit per group of cases |
| 4    | Completeness check and one language list                    | 3          | No                          | Not started |                    |                                                                                      |
| 5    | Term table with grammatical forms                           | 3          | Yes, one language at a time | Not started |                    | Blocked on open decision 1                                                           |
| 6    | Adversary, aspect, lore and card strings on the same system | 3          | No                          | Not started |                    |                                                                                      |

Steps 1, 1b and 2 are independent of each other. Steps 4, 5 and 6 are independent of each other once step 3 is done.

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
  `npm run testGrowth` and `npm run testPresence` without updating baselines and require "all snapshots match" before
  adding anything else. Where a later step says the harness prints IDENTICAL, this is what it means.
- A step that changes wording on purpose refreshes baselines with the matching `Update` script, and the snapshot
  diff is the list of changed lines to review.
- `IconName` memoises. Clear `_iconNameCache` whenever the language changes in a test, or stale results hide
  per-language differences.
- Keep new syntax and new messages out of the regression corpus. The corpus exists to prove old behaviour is
  unchanged.

**Before handing over**

- Run the snapshot suites: `npm run testI18n`, `npm run testGrowth`, `npm run testPresence`. `CLAUDE.md` says the
  repo has no tests; that is out of date.
- Run prettier and eslint on the files you touched. `npm run checkFormatAndLint` fails on files this plan does not
  touch (line endings under `src/`, lint errors under `tools/visreg/`), so judge your own files only.
- Edits under `static/template/_global/` only show in the preview after a hard refresh (Ctrl+F5). Form edits re-run
  the stale script.
- If a dev server is already running on port 5173, use it. Do not start a second one.
- The repo owner commits. Leave the working tree ready and propose a commit message; do not run `git commit`.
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

`t(id, slots)` looks up the message in the current language, falls back to English, and logs a warning that names the
missing id and language. It fills slots, resolving `{slot:form}` through the term table. Plural choice uses the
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

Every translated string moves out of `IconName` into per-language catalog files, with no change to output. This is
the largest step and is mechanical. It lands as several commits, one group of cases at a time, each verified on its
own.

**Set-up, first commit**

The shared machinery moves to `common.js` here, before any catalog exists, so nothing is built in `board_front.js`
and moved later. `IconName` and its option parsing stay in `board_front.js`: they are spirit-board grammar.

- [ ] Bring `common.js` under lint and formatting: add `!static/template/_global/js/common.js` to `.eslintignore` and
      `.prettierignore`, next to the existing `board_front.js` exception. Land the resulting one-off formatting diff
      as its own commit, with no other change in it.
- [ ] Move `lang`, `SUPPORTED_LANGUAGES` and `localized()` from `board_front.js` to `common.js`, and add the
      `SIB_I18N` registry there.
- [ ] In the same commit, delete the top-level `let lang` from `board_front.js`, `adversary.js` and `board_lore.js`.
      Two top-level `let lang` declarations in one page are a redeclaration error that stops the second script
      loading. `aspect.js` and `card.js` use a function-local `lang` and are left alone until step 6.
- [ ] Add one helper in `common.js` that reads the `lang` attribute from an element, applies the unsupported-code
      fallback, and sets `lang`. Call it from `startMain` in `board_front.js`, `adversary.js` and `board_lore.js` in
      place of their own attribute reads.
- [ ] Create `static/template/_global/js/i18n/` with one classic script per language (`en.js`, `de.js`, `pl.js`,
      `fr.js`, `zh.js`, `hu.js`, `ar.js`, `ko.js`, `ja.js`), each registering
      `SIB_I18N.<lang> = { messages: {}, terms: {} }`.
- [ ] Change the resolver to `t(id, slots)`: look up `SIB_I18N[lang].messages[id]`, fall back to English, fill
      `{name}` slots. Keep the step 2 form working until the last group is moved.
- [ ] Load the catalog scripts after `common.js` and before `board_front.js` in the `slot="head"` of the three tabs
      that load it: `src/routes/spirit-board/index.svelte`, `src/routes/aspect/index.svelte` and
      `src/routes/power-cards/index.svelte`.
- [ ] Add the same script tags to the template HTML files under `static/template/` that load `board_front.js`, so
      they still work when opened standalone.
- [ ] Extend `.eslintrc.cjs` so the `i18n/*.js` files get the same classic-script settings as `_global/js/*.js`.
- [ ] Teach the harness to load the catalogs into the new context. It already loads `common.js`.
- [ ] Check the adversary and spirit board back tabs by eye in a non-English language. No snapshot suite covers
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

Missing translations become a printed list, and adding a language becomes one catalog file plus one list entry.

**Work**

- [ ] Add `tools/i18n/check-catalogs.js`. It loads every catalog, compares message ids and slot names against
      English, and prints per language: missing ids, extra ids, and messages whose slots differ from the English ones.
- [ ] Add `"checkI18n": "node tools/i18n/check-catalogs.js"` to the scripts in `package.json`. It exits non-zero on
      extra ids or slot mismatches, and reports missing ids without failing, since incomplete languages are allowed.
- [ ] Move the language list (code and display name) into one module under `src/lib/`. Import it in the five
      `language-options.svelte` files (spirit board, spirit board back, power cards, aspect, adversary) and render the
      buttons from it.
- [ ] Correct the Korean button label while there: it reads "한국인" (Korean person); the language is "한국어".
- [ ] Write `tools/i18n/README.md` for translators: where the catalogs are, how slots work, how to run the check.

**Done when**

- `npm run checkI18n` prints a gap report for each language.
- The language buttons in all five tabs come from one list and behave as before.
- The harness prints IDENTICAL.

## Step 5: Term table with grammatical forms

This is the step that moves wording toward the official boards, and the first that changes translated text on
purpose. It is done one language at a time, and each language is its own commit and its own review.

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

The adversary, aspect, spirit board back and card renderers move their strings onto the same catalogs and resolver,
so the inner page has one translation system. The resolver, the language state and the registry are already in
`common.js` from step 3; this step only converts strings.

**Work**

- [ ] Move the `localize` globals in `adversary.js`, `aspect.js`, `board_lore.js` and `card.js` into the catalogs
      under a prefix per component (`adversary.*`, `aspect.*`, `lore.*`, `card.*`), and replace their reads with `t()`.
- [ ] Switch `aspect.js` and `card.js` from their function-local `lang` to the shared one in `common.js`. The other
      renderers already use it from step 3.
- [ ] Load the catalog scripts in the `slot="head"` of the tabs that do not yet load them: adversary and spirit board
      back.
- [ ] Extend the harness corpus, or add a second small script, to cover the headings and labels these renderers
      produce.

**Done when**

- No file under `static/template/_global/js/` except the catalogs holds a language-keyed object.
- `npm run checkI18n` covers the strings of all components.
- Each affected tab renders in a non-English language as it did before.

## Defects found along the way

The step 0 suite exposed defects beyond the ones step 1 set out to fix. The first is fixed by step 1b. The rest are open.

| Defect                                                                                                                                                                                                                       | Evidence                                                                                                         | Proposed home                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Arabic and Chinese took the wrong branch wherever `IconName` tests the first option as a number. The option was rewritten to native numerals first (`numLocalize`), so `isNaN(num)`, `num > 0` and `num === 0` all misfired. | Chinese `add-token(1,badlands)` read "添加 1 個一到你的 1 個區域" where English reads "Add a Badlands".          | Fixed in step 1b by switching both languages to Western digits. |
| Three English fragments are added outside `IconName`, in `getGrowthActionTextAndIcons`, in every language.                                                                                                                   | "x2: " for repeats, "You may pay 2 Energy to " for `^cost()`, and "Then" for `then()`.                           | Step 3: give them message ids like any other string.            |
| The `empower-incarna` case in `IconName` is unreachable: the `incarna` prefix is stripped before the switch, leaving "empower-". `{empower-incarna}` is only ever used as an icon; the text comes from `incarna(empower)`.   | `IconName("empower-incarna")` returns "Empower ".                                                                | Step 3: delete the dead case.                                   |
| Stray spaces where an optional word is empty.                                                                                                                                                                                | `add-token(0,beasts,wilds,or)` reads "Add a Beasts or Wilds " with a trailing space; Korean has a doubled space. | Step 3: build the optional word into the message.               |
| The Korean language button reads "한국인" (Korean person); the language is "한국어".                                                                                                                                         | `language-options.svelte` in five tabs.                                                                          | Step 4, already listed there.                                   |

## Open decisions

Three decisions belong to the repo owner. Only the first blocks work, and only step 5.

| #   | Decision                                                                                               | Recommendation                                                                                                                                            | Blocks        | Decided |
| --- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------- |
| 1   | Where the official wording for each language comes from: owned boards, scans, or volunteer translators | Start step 5 with the languages that have a reference in hand                                                                                             | Step 5        |         |
| 2   | Slot syntax in catalogs                                                                                | `{name}` and `{name:form}`: trivial to parse, readable by non-programmers                                                                                 | Step 3 set-up |         |
| 3   | How far to go                                                                                          | Steps 0 to 2 regardless. Steps 3 and 4 if more languages or contributors are expected. Step 5 is the only one that improves fidelity, and it needs step 3 | Nothing       |         |

Record each decision in the Decided column with the date.
