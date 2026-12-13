// Text snapshots for the renderers other than the spirit board front:
// adversary.js, board_lore.js, card.js and aspect.js.
//
// For each component a template from static/template/MyCustomContent is
// rendered once per language, the way the tab does it (same scripts, then
// startMain()), and every piece of text left in the page is written to
// tests/components/snapshots/<component>.snap.txt.
//
//   npm run testComponents         compare against the snapshots
//   npm run testComponentsUpdate   rewrite them after an intentional change
//
// jsdom does no layout, so this pins wording, not fit: the shrink-to-fit
// passes see nothing overflowing and leave the text alone.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";
import { makeCompareOrUpdate, readText, repoRoot } from "../lib/harness.js";
import { languageCodes } from "../../src/lib/languages.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const snapshotDir = path.join(here, "snapshots");
const update = process.argv.includes("--update");
const compareOrUpdate = makeCompareOrUpdate(update, "testComponentsUpdate");

const jsDir = path.join(repoRoot, "static", "template", "_global", "js");
const contentDir = path.join(repoRoot, "static", "template", "MyCustomContent");
const i18nDir = path.join(jsDir, "i18n");
const catalogScripts = fs
  .readdirSync(i18nDir)
  .filter((f) => f.endsWith(".js"))
  .sort()
  .map((f) => path.join("i18n", f));

// `scripts` are the renderer scripts the tab loads after common.js and the
// catalogs. `roots` are the elements that carry the lang attribute.
const components = [
  {
    name: "adversary",
    scripts: ["adversary.js"],
    roots: "quick-adversary, adversary",
    files: ["MyAdversary/The_Kingdom_of_England_Adversary.html"],
  },
  {
    name: "lore",
    scripts: ["board_lore.js"],
    roots: "board",
    files: ["MySpirit/board_lore.html"],
  },
  {
    name: "cards",
    scripts: ["board_front.js", "card.js"],
    roots: "quick-card",
    files: ["MyPowerCard/Examples_PowerCards.html", "MyPowerCard/ShiftingMemory_PowerCards.html"],
  },
  {
    name: "aspect",
    scripts: ["board_front.js", "aspect.js"],
    roots: "aspect",
    files: ["MyAspect/Lair_Aspect.html", "MyAspect/Mentor_Aspect.html"],
  },
];

const sources = new Map();
function scriptSource(file) {
  if (!sources.has(file)) {
    sources.set(file, readText(path.join(jsDir, file)));
  }
  return sources.get(file);
}

// The template's body and styles, without its own <script> tags: the suite
// supplies the scripts, as the preview iframe does.
function templateParts(file) {
  const template = new JSDOM(readText(path.join(contentDir, file))).window.document;
  template.querySelectorAll("script").forEach((el) => el.remove());
  const styles = Array.from(template.querySelectorAll("style"), (el) => el.outerHTML).join("");
  return { styles, body: template.body.innerHTML };
}

// Every text node left in the page, one per line.
function pageText(document) {
  const lines = [];
  const walker = document.createTreeWalker(document.body, 4 /* NodeFilter.SHOW_TEXT */);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (parent && (parent.tagName === "SCRIPT" || parent.tagName === "STYLE")) {
      continue;
    }
    const text = node.textContent.replace(/\s+/g, " ").trim();
    if (text) {
      lines.push(text);
    }
  }
  return lines;
}

async function render(component, parts, language) {
  const dom = new JSDOM(
    `<!DOCTYPE html><html><head>${parts.styles}</head><body>${parts.body}</body></html>`,
    { runScripts: "dangerously", virtualConsole: new VirtualConsole() }
  );
  const { document } = dom.window;
  for (const root of document.querySelectorAll(component.roots)) {
    root.setAttribute("lang", language);
  }
  for (const file of ["common.js", ...catalogScripts, ...component.scripts]) {
    const script = document.createElement("script");
    script.textContent = scriptSource(file);
    document.head.appendChild(script);
  }
  try {
    await dom.window.startMain();
  } catch (e) {
    return [`!! startMain throws: ${e.message}`];
  }
  const lines = pageText(document);
  dom.window.close();
  return lines;
}

async function main() {
  fs.mkdirSync(snapshotDir, { recursive: true });
  const failures = [];
  for (const component of components) {
    const out = [];
    for (const file of component.files) {
      const parts = templateParts(file);
      for (const language of languageCodes) {
        out.push(`=== ${file} [${language}]`);
        out.push(...(await render(component, parts, language)), "");
      }
    }
    compareOrUpdate(
      component.name,
      path.join(snapshotDir, `${component.name}.snap.txt`),
      out.join("\n"),
      failures
    );
  }

  console.log(`${components.length} components, ${languageCodes.length} languages`);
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
