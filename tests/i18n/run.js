// Snapshot suite for the *translated text* that board_front.js generates, in
// every supported language. Run with `npm run testI18n`; refresh baselines with
// `npm run testI18nUpdate` after an intentional wording change.
//
// The growth and presence suites snapshot full markup, but only in English.
// This one keeps just the words and repeats them per language, so a refactor
// of IconName and its tables can be proven to leave every language unchanged
// (see translation-system-rollout-plan.md). It reuses the other suites'
// fixtures as its corpus and adds direct IconName inputs (./fixtures.js) for
// cases those never reach.
//
// One snapshot per language, so a wording change in Polish shows up as a diff
// in pl.snap.txt alone.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { boardFrontSrc, createRenderContext, makeCompareOrUpdate } from "../lib/harness.js";
import { fixtures as growthFixtures } from "../growth/fixtures.js";
import { nodeFixtures } from "../presence/fixtures.js";
import { iconNameFixtures } from "./fixtures.js";
import { languageCodes as languages } from "../../src/lib/languages.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const snapshotDir = path.join(here, "snapshots");

const update = process.argv.includes("--update");
const showCoverage = process.argv.includes("--coverage");
const compareOrUpdate = makeCompareOrUpdate(update, "testI18nUpdate");

// Same split as _semicolonOutsideParensRegex in board_front.js: a growth-group
// `values` list divides on ';' outside parentheses.
const semicolonOutsideParens = /;(?![^(]*\))/;

// Record every `str` that reaches IconName's main switch, so the suite can
// report which cases no fixture exercises. The marker must match exactly once.
const switchMarker = '\n  switch (str) {\n    case "presence":';
function instrument(src) {
  if (src.split(switchMarker).length !== 2) {
    throw new Error("i18n suite: IconName's main switch not found exactly once in board_front.js");
  }
  return src.replace(switchMarker, "\n  window.__iconNameSeen.add(str);" + switchMarker);
}

// The case labels of IconName's main switch (4-space indent = top level of the
// function body's switch; nested switches are indented further).
function iconNameCaseLabels() {
  const start = boardFrontSrc.indexOf("\nfunction IconName(");
  const end = boardFrontSrc.indexOf("\nfunction _defaultProcessIcon(");
  const body = boardFrontSrc.slice(start, end);
  return Array.from(body.matchAll(/^ {4}case "([^"]*)":/gm), (m) => m[1]);
}

// `lang` and `_iconNameCache` are top-level let/const in a classic script, so
// they are not window properties: reach them through a script element.
function runScript(win, code) {
  const script = win.document.createElement("script");
  script.textContent = code;
  win.document.head.appendChild(script);
  script.remove();
}

function attempt(fn) {
  try {
    return fn();
  } catch (e) {
    return `!! throws: ${e.message}`;
  }
}

function textOf(win, html) {
  const holder = win.document.createElement("div");
  holder.innerHTML = html;
  return holder.textContent.replace(/\s+/g, " ").trim();
}

function renderLanguage(win, language) {
  runScript(win, `lang = ${JSON.stringify(language)}; _iconNameCache.clear();`);
  const lines = [];

  lines.push("=== growth actions (tests/growth/fixtures.js)");
  for (const fixture of growthFixtures) {
    const actions = (fixture.attrs.values || "").split(semicolonOutsideParens);
    for (const action of actions) {
      // or(...) / then(...) are joined one level up, in writeGrowthAction: take
      // the whole cell, so the joining word shows in the icon band and the text.
      const text = attempt(() =>
        /^\s*(or|then)\(/.test(action)
          ? textOf(win, win.writeGrowthAction(action))
          : win.getGrowthActionTextAndIcons(action)[1]
      );
      lines.push(`${fixture.name} | ${action} => ${text}`);
    }
  }

  lines.push("", "=== presence nodes (tests/presence/fixtures.js)");
  for (const fixture of nodeFixtures) {
    const first = fixture.first || false;
    const trackType = fixture.trackType || "energy";
    const addRing = fixture.addRing !== undefined ? fixture.addRing : trackType === "energy";
    const text = attempt(() =>
      textOf(win, win.getPresenceNodeHtml(fixture.nodeText, first, 0, trackType, addRing))
    );
    lines.push(`${fixture.name} | ${fixture.nodeText} => ${text}`);
  }

  lines.push("", "=== IconName (tests/i18n/fixtures.js)");
  for (const input of iconNameFixtures) {
    const [str, iconNum] = Array.isArray(input) ? input : [input, 1];
    const text = attempt(() => win.IconName(str, iconNum));
    lines.push(`${JSON.stringify(input)} => ${text}`);
  }

  return lines.join("\n") + "\n";
}

function main() {
  fs.mkdirSync(snapshotDir, { recursive: true });
  const failures = [];

  // The track templates are here for the same reason as in the growth suite:
  // presence-track() growth actions borrow their banner from them.
  const win = createRenderContext(
    "<style></style><board>" +
      '<energy-track banner="energy-banner.png" banner-v-scale="70%"></energy-track>' +
      '<card-play-track banner="plays-banner.png"></card-play-track>' +
      "<growth></growth></board>",
    "IconName",
    instrument
  );
  win.__iconNameSeen = new Set();

  for (const language of languages) {
    compareOrUpdate(
      language,
      path.join(snapshotDir, `${language}.snap.txt`),
      renderLanguage(win, language),
      failures
    );
  }

  const labels = iconNameCaseLabels();
  const uncovered = labels.filter((label) => !win.__iconNameSeen.has(label));
  console.log(
    `${languages.length} languages, ${growthFixtures.length} growth fixtures, ` +
      `${nodeFixtures.length} node fixtures, ${iconNameFixtures.length} IconName fixtures`
  );
  console.log(
    `IconName cases exercised: ${labels.length - uncovered.length} of ${labels.length}` +
      (uncovered.length && !showCoverage ? " (--coverage lists the rest)" : "")
  );
  if (showCoverage && uncovered.length) {
    console.log(`not exercised: ${uncovered.join(", ")}`);
  }

  if (update) {
    console.log("baselines updated");
    return;
  }
  if (failures.length) {
    console.error(`\n${failures.length} FAILURE(S):\n`);
    for (const failure of failures) {
      console.error(failure + "\n");
    }
    process.exit(1);
  }
  console.log("all snapshots match");
}

main();
