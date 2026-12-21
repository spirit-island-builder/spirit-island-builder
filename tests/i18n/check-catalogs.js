// Catalog check: compares every language's catalog against English and checks
// that the places which list the languages agree with each other.
//
//   npm run checkI18n              gap report; exits 1 only on errors
//   npm run checkI18n -- --quiet   errors and per-language totals only
//
// Errors (exit 1) are things that print wrong text or break a language:
//   - a message id or term that English does not have (it can never be shown)
//   - a slot in a message, English included, that the renderer never fills in
//     for that id (it would print as a literal "{name}")
//   - a message id the renderer asks for that English does not have
//   - the language lists disagreeing: src/lib/languages.js, the catalog files,
//     SUPPORTED_LANGUAGES in common.js, and the catalog <script> tags in the
//     tabs that load them
//
// Gaps (reported, exit 0) are unfinished translation, which is allowed:
//   - missing ids and terms (shown in English)
//   - empty messages
//   - a translation that leaves out a slot the English message has
//   - terms a language has that English does not
//   - English ids the renderer never asks for
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
// acorn comes with eslint, a devDependency of this repo.
import { parse } from "acorn";
import { languageCodes } from "../../src/lib/languages.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..", "..");
const jsDir = path.join(repoRoot, "static", "template", "_global", "js");
const i18nDir = path.join(jsDir, "i18n");
const quiet = process.argv.includes("--quiet");

// Renderer scripts whose text comes from the catalogs.
const rendererFiles = [
  "common.js",
  "board_front.js",
  "adversary.js",
  "board_lore.js",
  "card.js",
  "aspect.js",
];
// Tabs whose preview loads the catalogs.
const tabsLoadingCatalogs = [
  "spirit-board",
  "spirit-board-back",
  "aspect",
  "power-cards",
  "adversary",
];

const errors = [];
const slotPattern = /\{([A-Za-z_]\w*)(?::\w+)?\}/g;

function read(file) {
  return fs.readFileSync(file, "utf8").split("\r\n").join("\n");
}

function sameSet(a, b) {
  return a.length === b.length && a.every((item) => b.includes(item));
}

function describeSet(codes) {
  return codes.slice().sort().join(", ");
}

// --- load the catalogs the way the page does: classic scripts filling SIB_I18N
const catalogFiles = fs
  .readdirSync(i18nDir)
  .filter((f) => f.endsWith(".js"))
  .sort();
const catalogCodes = catalogFiles.map((f) => f.replace(/\.js$/, ""));
const context = vm.createContext({ SIB_I18N: {} });
for (const file of catalogFiles) {
  vm.runInContext(read(path.join(i18nDir, file)), context, { filename: file });
}
const catalogs = context.SIB_I18N;
for (const code of catalogCodes) {
  if (!catalogs[code]) {
    errors.push(`i18n/${code}.js does not register SIB_I18N.${code}`);
  }
}

// --- the language lists must agree
if (!sameSet(catalogCodes, languageCodes)) {
  errors.push(
    `catalog files (${describeSet(catalogCodes)}) differ from src/lib/languages.js ` +
      `(${describeSet(languageCodes)})`
  );
}
const supportedMatch = /const SUPPORTED_LANGUAGES = new Set\(\[([^\]]*)\]\)/.exec(
  read(path.join(jsDir, "common.js"))
);
if (!supportedMatch) {
  errors.push("SUPPORTED_LANGUAGES not found in common.js");
} else {
  const supported = Array.from(supportedMatch[1].matchAll(/"([^"]+)"/g), (m) => m[1]);
  if (!sameSet(supported, languageCodes)) {
    errors.push(
      `SUPPORTED_LANGUAGES in common.js (${describeSet(supported)}) differs from ` +
        `src/lib/languages.js (${describeSet(languageCodes)})`
    );
  }
}
for (const tab of tabsLoadingCatalogs) {
  const source = read(path.join(repoRoot, "src", "routes", tab, "index.svelte"));
  const loaded = Array.from(
    source.matchAll(/\/template\/_global\/js\/i18n\/(\w+)\.js/g),
    (m) => m[1]
  );
  if (!sameSet(Array.from(new Set(loaded)), languageCodes)) {
    errors.push(
      `src/routes/${tab}/index.svelte loads catalogs (${describeSet(loaded)}) that differ ` +
        `from src/lib/languages.js (${describeSet(languageCodes)})`
    );
  }
}

// --- message ids the renderer asks for
const english = catalogs.en || { messages: {}, terms: {} };
const englishIds = Object.keys(english.messages);
const rendererSource = rendererFiles.map((f) => read(path.join(jsDir, f))).join("\n");

// Every translate("id", { slots }) call in the renderer: id -> the slot names
// some call passes. `null` means a call whose slots cannot be read from the
// source (a spread or a variable), so that id's slots go unchecked.
const slotsPassed = new Map();
function recordCall(node) {
  const [idNode, slotsNode] = node.arguments;
  if (!idNode || idNode.type !== "Literal" || typeof idNode.value !== "string") {
    return;
  }
  const id = idNode.value;
  if (!slotsPassed.has(id)) {
    slotsPassed.set(id, new Set());
  }
  if (!slotsNode || slotsPassed.get(id) === null) {
    return;
  }
  const readable =
    slotsNode.type === "ObjectExpression" &&
    slotsNode.properties.every(
      (property) =>
        property.type === "Property" &&
        !property.computed &&
        (property.key.type === "Identifier" || property.key.type === "Literal")
    );
  if (!readable) {
    slotsPassed.set(id, null);
    return;
  }
  for (const property of slotsNode.properties) {
    slotsPassed.get(id).add(property.key.name ?? String(property.key.value));
  }
}
function walk(node) {
  if (!node || typeof node.type !== "string") {
    return;
  }
  if (
    node.type === "CallExpression" &&
    node.callee.type === "Identifier" &&
    node.callee.name === "translate"
  ) {
    recordCall(node);
  }
  for (const key of Object.keys(node)) {
    const child = node[key];
    if (Array.isArray(child)) {
      child.forEach(walk);
    } else if (child && typeof child === "object") {
      walk(child);
    }
  }
}
for (const file of rendererFiles) {
  walk(parse(read(path.join(jsDir, file)), { ecmaVersion: "latest", sourceType: "script" }));
}
const requestedIds = new Set(slotsPassed.keys());
for (const id of requestedIds) {
  if (!Object.prototype.hasOwnProperty.call(english.messages, id)) {
    errors.push(`the renderer asks for message "${id}", which en.js does not have`);
  }
}
// An id can also reach translate() through a variable, so count any quoted
// occurrence of the id as a use before calling it unused.
const unusedIds = englishIds.filter((id) => !rendererSource.includes(`"${id}"`));

function slotsOf(message) {
  return new Set(Array.from(String(message).matchAll(slotPattern), (m) => m[1]));
}

// A slot is usable when the renderer passes it. Where the calls cannot be
// read from the source, the English message is the only reference there is.
function checkSlotsAreFilled(code, id, message) {
  const passed = slotsPassed.get(id);
  if (passed === null) {
    return;
  }
  const allowed = passed || slotsOf(english.messages[id]);
  for (const slot of slotsOf(message)) {
    if (!allowed.has(slot)) {
      errors.push(`${code}: "${id}" uses {${slot}}, which the renderer does not fill in`);
    }
  }
}
for (const id of englishIds) {
  checkSlotsAreFilled("en", id, english.messages[id]);
}

// --- each language against English
const report = [];
for (const code of catalogCodes) {
  if (code === "en" || !catalogs[code]) {
    continue;
  }
  const catalog = catalogs[code];
  const messages = catalog.messages || {};
  const terms = catalog.terms || {};
  const gaps = { missing: [], empty: [], droppedSlots: [], missingTerms: [], extraTerms: [] };

  for (const id of englishIds) {
    if (!Object.prototype.hasOwnProperty.call(messages, id)) {
      gaps.missing.push(id);
      continue;
    }
    const message = messages[id];
    if (message === "" && english.messages[id] !== "") {
      gaps.empty.push(id);
      continue;
    }
    const wanted = slotsOf(english.messages[id]);
    const have = slotsOf(message);
    checkSlotsAreFilled(code, id, message);
    const dropped = Array.from(wanted).filter((slot) => !have.has(slot));
    if (dropped.length) {
      gaps.droppedSlots.push(`${id} (${dropped.map((slot) => `{${slot}}`).join(" ")})`);
    }
  }
  for (const id of Object.keys(messages)) {
    if (!Object.prototype.hasOwnProperty.call(english.messages, id)) {
      errors.push(`${code}: message "${id}" is not in en.js`);
    }
  }

  for (const group of Object.keys(english.terms)) {
    const own = terms[group] || {};
    for (const key of Object.keys(english.terms[group])) {
      if (!Object.prototype.hasOwnProperty.call(own, key)) {
        gaps.missingTerms.push(`${group}.${key}`);
      }
    }
  }
  for (const group of Object.keys(terms)) {
    for (const key of Object.keys(terms[group])) {
      const englishGroup = english.terms[group];
      if (!englishGroup || !Object.prototype.hasOwnProperty.call(englishGroup, key)) {
        gaps.extraTerms.push(`${group}.${key}`);
      }
    }
  }

  const total = englishIds.length;
  const done = total - gaps.missing.length - gaps.empty.length;
  report.push(
    `${code}: ${done} of ${total} messages translated` +
      `, ${gaps.missingTerms.length} terms missing` +
      `, ${gaps.droppedSlots.length} messages leave out a slot`
  );
  if (!quiet) {
    const sections = [
      ["missing (shown in English)", gaps.missing],
      ["empty", gaps.empty],
      ["leaves out a slot the English message has", gaps.droppedSlots],
      ["terms missing (shown in English)", gaps.missingTerms],
      ["terms English does not have", gaps.extraTerms],
    ];
    for (const [title, items] of sections) {
      if (items.length) {
        report.push(`  ${title}:`);
        for (const item of items) {
          report.push(`    ${item}`);
        }
      }
    }
  }
}

console.log(`${catalogCodes.length} catalogs, ${englishIds.length} English messages`);
console.log(report.join("\n"));
if (unusedIds.length) {
  console.log(`en: ${unusedIds.length} ids the renderer never asks for:`);
  for (const id of unusedIds) {
    console.log(`    ${id}`);
  }
}
if (errors.length) {
  console.error(`\n${errors.length} ERROR(S):`);
  for (const error of errors) {
    console.error(`  ${error}`);
  }
  process.exit(1);
}
console.log("\nno errors");
