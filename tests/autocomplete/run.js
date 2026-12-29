// Checks for src/lib/auto-complete/sources.js, which decides what the editor's
// autocomplete offers and what accepting an item does to the text. Run with
// `npm run testAutocomplete`.
//
// Each case is a field's text with "|" where the caret is. The sources are
// pure functions, so nothing here needs a browser; how the list looks and
// behaves under the keyboard is still checked by hand.
//
// The last section runs every presence node used by the templates and examples
// through the presence source, typed one character at a time. Whatever a user
// has to type to get those nodes, the list must never be preselecting
// something else when the last character goes in: Enter would then change the
// node instead of moving on to the next one.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  iconSource,
  fieldSource,
  presenceNodeSource,
  applyItem,
  isExactMatch,
  enclosingCalls,
} from "../../src/lib/auto-complete/sources.js";
import {
  iconValuesSorted,
  growthValuesSorted,
  presenceNodeValues,
} from "../../src/lib/auto-complete/autoCompleteValues.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..", "..");

let failures = 0;
let checks = 0;
const check = (name, actual, expected) => {
  checks++;
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    failures++;
    console.log(`  FAIL ${name}\n       expected ${e}\n       got      ${a}`);
  }
};

const icons = iconSource(iconValuesSorted);
const growth = fieldSource(growthValuesSorted);
const presence = presenceNodeSource(presenceNodeValues);

// "ab|c" -> ["abc", 2]
const at = (marked) => [marked.replace("|", ""), marked.indexOf("|")];
const ask = (source, marked, options) => source(...at(marked), options);
const labels = (found) => (found ? found.items.map((item) => item.label) : null);
// Type-and-accept: the text and caret after taking the item with this label.
const accept = (source, marked, label, options) => {
  const [text] = at(marked);
  const found = ask(source, marked, options);
  const item = found.items.find((candidate) => candidate.label === label);
  if (!item) {
    return `no "${label}" in [${labels(found).join(", ")}]`;
  }
  const result = applyItem(text, found, item);
  return result.text.slice(0, result.caret) + "|" + result.text.slice(result.caret);
};

console.log("icons in free text");
check("nothing without a {", ask(icons, "Deal 1 Damage|"), null);
check("{ offers everything", labels(ask(icons, "Gain {|")).length, iconValuesSorted.length);
check("prefix", labels(ask(icons, "Gain {fi|")), ["fire"]);
check("case is ignored", labels(ask(icons, "Gain {FI|")), ["fire"]);
check("starting with comes before containing", labels(ask(icons, "{san|")).slice(0, 2), [
  "sand",
  "sand-jungle",
]);
check("containing", labels(ask(icons, "{san|")).includes("jungle-sand"), true);
check("a space ends the term", ask(icons, "{fire and|"), null);
check("} ends the term", ask(icons, "{fire}|"), null);
check("the term nearest the caret", labels(ask(icons, "{fire} {wat|")), ["water"]);
check("accepting replaces the {", accept(icons, "Gain {fi| now", "fire"), "Gain {fire}| now");
check("markup has no brackets", accept(icons, "{bold-o|", "bold-open"), "<b>|");
check("an open term keeps what follows", accept(icons, "{fi|Damage", "fire"), "{fire}|Damage");
check("a closed term is replaced whole", accept(icons, "{fea|re} x", "fear"), "{fear}| x");

console.log("growth actions");
check("empty offers everything", labels(ask(growth, "|")).length, growthValuesSorted.length);
check("prefix", labels(ask(growth, "recl|")), ["reclaim"]);
check("no match inside arguments", labels(ask(growth, "gain-energy(2|)")), []);
check(
  "accepting puts the caret in the brackets",
  accept(growth, "gain-en|", "gain-energy"),
  "gain-energy(|)"
);
check("no brackets, caret at the end", accept(growth, "make|", "make-fast"), "make-fast|");
check("help inside the brackets", ask(growth, "gain-energy(|)").help.length > 0, true);
check("help with the field selected", ask(growth, "gain-energy(2)|").help.length > 0, true);
check("no help outside them", ask(growth, "gain-ener|").help, []);
check(
  "help is for the innermost function",
  ask(growth, "or(gain-energy(2),reclaim(|").help[0].startsWith("reclaim("),
  true
);
check("or the next one out that has any", ask(growth, "or(foo(|").help[0].startsWith("or("), true);
check(
  "enclosing calls, innermost first",
  enclosingCalls("or(push(dahan),gather(", 22).map((call) => call.name),
  ["gather", "or"]
);

check(
  "inside or(), everything at once",
  labels(ask(growth, "or(|")).length,
  growthValuesSorted.length
);
check("inside or()", labels(ask(growth, "or(recl|")), ["reclaim"]);
check("accepting inside or()", accept(growth, "or(gain-en|", "gain-energy"), "or(gain-energy(|)");
check(
  "the second argument",
  accept(growth, "or(gain-energy(2,fire),recl|)", "reclaim"),
  "or(gain-energy(2,fire),reclaim(|))"
);
check(
  "a space after the comma",
  accept(growth, "then(reclaim(one), dis|)", "discard-card"),
  "then(reclaim(one), discard-card|)"
);
check("nested", labels(ask(growth, "or(then(fea|")), ["fear"]);
check(
  "brackets already there",
  accept(growth, "or(gain-el|(2),fear(1))", "gain-element"),
  "or(gain-element(|2),fear(1))"
);
check("not inside other brackets", labels(ask(growth, "or(gain-energy(fea|")), []);
check("nor in a plain action's", labels(ask(growth, "add-presence(1,fea|")), []);
check(
  "after the closing bracket is the whole field",
  ask(growth, "or(fear(1),reclaim(one))|").start,
  0
);

console.log("presence nodes");
check("numbers are left alone", labels(ask(presence, "2|")), []);
check("after a +, too", labels(ask(presence, "5+1|")), []);
check("nothing until something is typed", labels(ask(presence, "|")), []);
check("unless asked", labels(ask(presence, "|", { force: true })).length > 20, true);
check("a node", labels(ask(presence, "recl|")), [
  "reclaim-one",
  "reclaim-all",
  "reclaim-half",
  "reclaim-none",
]);
check("after a +", accept(presence, "5+recl|", "reclaim-one"), "5+reclaim-one|");
check("spaces around the +", accept(presence, "5 + fi|", "fire"), "5 + fire|");
check("brackets", accept(presence, "mov|", "move-presence"), "move-presence(|)");
check(
  "brackets already there",
  accept(presence, "mov|(2)+air", "move-presence"),
  "move-presence(|2)+air"
);
check(
  "the rest of the word goes too",
  accept(presence, "mo|on+fire", "move-presence"),
  "move-presence(|)+fire"
);
check("icons inside brackets", labels(ask(presence, "push(to|")), ["town"]);
check("and after a ;", accept(presence, "push(town;ci|)", "city"), "push(town;city|)");
check("no nodes inside brackets", labels(ask(presence, "push(recl|")), []);
check("nodes inside middle()", labels(ask(presence, "middle(2+moo|")), ["moon"]);
check("nodes inside split()", labels(ask(presence, "split(fire;wat|")), ["water"]);
check("a node's own arguments, at once", labels(ask(presence, "incarna(|)")), [
  "empower",
  "add-move",
]);
check("elements() takes elements", labels(ask(presence, "elements(water;an|")), ["animal", "any"]);
check("custom() text is free", labels(ask(presence, "custom(gain|")), []);
check("its icons are not", labels(ask(presence, "custom(Gain 1 Rot;wat|")), ["water"]);
check("~ offers the sides", labels(ask(presence, "moon~|")), ["top", "left", "right"]);
check("_ offers the backgrounds", labels(ask(presence, "fire_|")).includes("nofirst"), true);
check("^ offers pay()", accept(presence, "gain-power-card^pa|", "pay"), "gain-power-card^pay(|)");
check("* text is free", labels(ask(presence, "fire*fire and wat|")), []);
check("until the next modifier", labels(ask(presence, "fire*Fire~to|")), ["top"]);
check("help", ask(presence, "push(|)").help.length, 3);
check("help inside middle()", ask(presence, "middle(push(town|").help[0].startsWith("push("), true);
check("help for a node with optional brackets", ask(presence, "gain-card-play(|").help.length, 1);

console.log("presence nodes in the templates and examples");
// Every node value in every saved board, typed out. See the top of the file.
const corpus = new Set();
const collect = (text) => {
  const pattern = /<(?:energy-track|card-play-track|additional-track)[^>]*?values=\\?"([^"\\]*)/g;
  for (const match of text.matchAll(pattern)) {
    match[1]
      .replace(/&amp;/g, "&")
      .split(",")
      .forEach((node) => corpus.add(node));
  }
};
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.endsWith(".html")) {
      collect(fs.readFileSync(full, "utf8"));
    }
  });
walk(path.join(repoRoot, "static", "template", "MyCustomContent"));
collect(
  fs.readFileSync(path.join(repoRoot, "src", "routes", "spirit-board", "examples.json"), "utf8")
);

// What the component preselects once `text` has been typed: see refresh() in
// src/lib/auto-complete/index.svelte.
const preselected = (text) => {
  const found = presence(text, text.length);
  if (!found || !found.items.length || isExactMatch(found.items, found.query)) {
    return null;
  }
  return found.query || found.trigger ? found.items[0].label : null;
};
// Names the renderer accepts that the list deliberately leaves out, where
// typing them in full leaves a longer suggestion preselected.
const knownUnlisted = new Set([]);
let typed = 0;
corpus.forEach((node) => {
  typed++;
  const suggestion = preselected(node);
  if (suggestion && !knownUnlisted.has(node)) {
    failures++;
    console.log(`  FAIL "${node}" typed in full still preselects "${suggestion}"`);
  }
});
checks += typed;
console.log(`  ${typed} distinct nodes typed`);

console.log(failures ? `\n${failures} of ${checks} checks failed` : `\nall ${checks} checks pass`);
process.exit(failures ? 1 : 0);
