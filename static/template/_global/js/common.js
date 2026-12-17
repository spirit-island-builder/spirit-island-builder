// Shared by every inner-page renderer. Classic script: these top-level functions
// are globals that the component scripts loaded after it call.
/* exported escapeHTML, attrHTML, cssURL, replaceIcon, checkOverflowHeight, checkOverflowWidth */
/* exported balanceText, processRulesText, getRangeModel */
/* exported SIB_I18N, setLanguageFrom, translate, translateTerm */

// ---------------------------------------------------------------------------
// Localization
//
// The text a renderer prints comes from per-language catalogs, one classic
// script each under i18n/, loaded after this file and before the renderer:
//
//   SIB_I18N.de = { messages: { id: "text with {slots}" }, terms: { group: { key: "word" } } }
//
// English is the reference catalog: anything missing from another language
// reads as English, with a console warning the first time.
// ---------------------------------------------------------------------------

// The language of the piece being rendered. Always one of SUPPORTED_LANGUAGES;
// set it through setLanguageFrom().
let lang = "en";
const SUPPORTED_LANGUAGES = new Set(["en", "fr", "de", "pl", "ar", "zh", "hu", "ko", "ja"]);
const SIB_I18N = {};

// Reads the lang attribute of the piece's root element (<board>, ...) and makes
// it the current language. A missing or unsupported code means English.
function setLanguageFrom(element) {
  let requested = (element && element.getAttribute("lang")) || "en";
  if (!SUPPORTED_LANGUAGES.has(requested)) {
    console.warn(`Unsupported language "${requested}". Showing English.`);
    requested = "en";
  }
  lang = requested;
  return lang;
}

const _warnedMissingTranslations = new Set();
function _warnMissingTranslation(warning) {
  if (!_warnedMissingTranslations.has(warning)) {
    _warnedMissingTranslations.add(warning);
    console.warn(warning);
  }
}

function _catalogSection(language, section) {
  const catalog = SIB_I18N[language];
  return (catalog && catalog[section]) || {};
}

// The message `id` in the current language, with each {name} replaced by
// slots[name]. A {name} with no matching slot is left as written, so icon
// shorthand such as {fire} in a message passes through untouched.
function translate(id, slots) {
  let message = _catalogSection(lang, "messages")[id];
  if (message === undefined) {
    message = _catalogSection("en", "messages")[id];
    if (message === undefined) {
      _warnMissingTranslation(`No message "${id}" in any catalog.`);
      return id;
    }
    _warnMissingTranslation(`No "${lang}" translation for "${id}". Showing English.`);
  }
  if (!slots) {
    return message;
  }
  return message.replace(/\{([A-Za-z_]\w*)(?::(\w+))?\}/g, (match, name, form) => {
    if (!Object.prototype.hasOwnProperty.call(slots, name)) {
      return match;
    }
    const value = slots[name];
    // {name:form} asks for a grammatical form of the term in the slot, such as
    // {token:ins} for the Polish instrumental. It is honoured when the renderer
    // passed the slot as a term (termSlot() in board_front.js) and the current
    // language lists that form under forms.<form>.<term key>. Otherwise the
    // slot prints as it would without the form.
    if (form && value && value.termKey !== undefined) {
      const forms = _catalogSection(lang, "forms")[form];
      if (forms && Object.prototype.hasOwnProperty.call(forms, value.termKey)) {
        return forms[value.termKey];
      }
    }
    return String(value);
  });
}

// The word filed under `key` in a term group ("token", "element", "land", ...)
// in the current language. Returns undefined when no catalog has the key, which
// callers use to tell a known term from free text.
function translateTerm(group, key) {
  const own = _catalogSection(lang, "terms")[group];
  if (own && Object.prototype.hasOwnProperty.call(own, key)) {
    return own[key];
  }
  const english = _catalogSection("en", "terms")[group];
  if (lang !== "en" && english && Object.prototype.hasOwnProperty.call(english, key)) {
    _warnMissingTranslation(`No "${lang}" translation for ${group} "${key}". Showing English.`);
    return english[key];
  }
  return undefined;
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Entity-escape user-supplied text for use as element content in generated markup.
function escapeHTML(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

// Serialize one attribute for generated markup: always double-quoted, with the
// value entity-escaped so user-supplied text (quotes, ampersands, brackets)
// cannot break out of the tag. Returns a leading space for easy concatenation.
function attrHTML(name, value) {
  return ` ${name}="${escapeHTML(value).replaceAll('"', "&quot;")}"`;
}

// A CSS url() token for a user-supplied URL: quoted, with the characters that
// would end the string escaped, so ")" or quotes in the URL cannot start
// further declarations. Use attrHTML() around it when it goes into a style="".
function cssURL(url) {
  return `url("${String(url).replaceAll("\\", "\\\\").replaceAll('"', '\\"')}")`;
}

function replaceIcon(html) {
  let result = html;

  let regEx = new RegExp("(\\{[^\\}]*\\})", "ig");
  let matchs = result.match(regEx);
  const elementNames = new Set([
    "sun",
    "moon",
    "fire",
    "air",
    "plant",
    "water",
    "earth",
    "animal",
    "any",
    "markerplus",
    "markerminus",
  ]);
  const terrainSingle = new Set(["wetland", "wetlands", "mountain", "sand", "sands", "jungle"]);
  const terrainDouble = new Set([
    "ocean",
    "jungle-wetland",
    "wetland-jungle",
    "jungle-sand",
    "sand-jungle",
    "jungle-sands",
    "sands-jungle",
    "sand-wetland",
    "wetland-sand",
    "sands-wetland",
    "wetland-sands",
    "mountain-jungle",
    "jungle-mountain",
    "mountain-wetland",
    "wetland-mountain",
    "mountain-sand",
    "sand-mountain",
    "mountain-sands",
    "sands-mountain",
  ]);

  for (let match of matchs || []) {
    const iconHtml = getIconHTML(match);
    result = result.replace(new RegExp(escapeRegExp(match), "ig"), iconHtml);
  }

  return result;

  // Function that processes matches into icon HTML
  function getIconHTML(match) {
    let iconName = match.replace("{", "").replace("}", "");
    let iconHtml;

    let iconNamePieces = iconName.split(",");
    let elementCount = "";
    if (iconNamePieces[1]) {
      iconName = iconNamePieces[0];
      elementCount = iconNamePieces[1].trim();
    }

    iconHtml = "";

    // Catch "/" options to merge into single icon
    let iconSplit = iconName.split("/");
    if (iconSplit[1]) {
      let finalIcon = "";
      iconSplit.forEach((icon, i) => {
        finalIcon += getIconHTML("{" + icon + "}");
        if (i < iconSplit.length - 1) {
          finalIcon += "/";
        }
      });
      const allElements = iconSplit.every((n) => elementNames.has(n));
      return bind(elementCount, finalIcon, allElements);
    }

    let HTMLTag = "icon";
    let iconClass = [];
    let no_icon = "";

    // Check for Prefixes
    if (iconName.split("-")[1]) {
      let prefix = iconName.split(/-(.*)/s)[0];
      let postfix = iconName.split(/-(.*)/s)[1];

      if (prefix.includes("huge")) {
        //.includes("energy")
        iconClass.push("huge");
        iconName = postfix;
      }
      if (prefix.includes("large")) {
        iconClass.push("large");
        iconName = postfix;
      }
      if (prefix.includes("medium")) {
        iconClass.push("medium");
        iconName = postfix;
      }
      if (prefix.includes("small")) {
        iconClass.push("small");
        iconName = postfix;
      }
      if (prefix.includes("tiny")) {
        iconClass.push("tiny");
        iconName = postfix;
      }

      // Check for 'no'
      if (prefix.includes("no")) {
        no_icon = "<no-icon></no-icon>";
        iconName = postfix;
      }

      // Check for Incarna
      if (prefix.includes("incarna")) {
        iconClass.push("incarna");
        iconName = postfix;
      }
    }

    // Check for terrain types
    if (terrainSingle.has(iconName)) {
      iconClass.push("terrain-single");
    } else if (terrainDouble.has(iconName)) {
      iconClass.push("terrain-double");
    }

    // Check for elements
    if (elementNames.has(iconName)) {
      iconClass.push("element");
    }

    // Check for Custom
    let regex = /custom(\d+)/;
    const matches = regex.exec(iconName);
    if (matches) {
      iconClass.push("custom-icon");
    }

    // Check for Range
    let range_num = "";
    let num_val = "";
    if (iconName.startsWith("range-")) {
      HTMLTag = "range";
      range_num = iconName.substring(6);
      console.log(range_num);
      if (range_num.toLowerCase() === "any") {
        range_num = "<textvalue>ANY</textvalue>";
      } else if (isNaN(range_num) && !/^\d[^<>]*$/.test(range_num)) {
        // Not a number, and not text starting with one ("1+"): an icon name
        // range_num = `<icon class="range-small-icon ${range_num}"></icon>`;
        range_num = getIconHTML(`{${range_num}}`);
        range_num = `<range-value class="range-icon">${range_num}</range-value>`;
      } else {
        range_num = `<range-value>${range_num}</range-value>`;
      }
      iconName = "range";
      num_val = range_num;
    } else if (iconName.startsWith("gain-range-")) {
      HTMLTag = "range";
      range_num = "+" + iconName.substring(11);
      range_num = `<range-value>${range_num}</range-value>`;
      iconName = "gain-range";
      num_val = range_num;
    } else if (iconName.startsWith("lose-range-")) {
      HTMLTag = "range";
      range_num = "-" + iconName.substring(11);
      range_num = `<range-value>${range_num}</range-value>`;
      iconName = "gain-range";
      num_val = range_num;
    }

    // gain energy icons
    if (iconName.startsWith("energy-") && !iconName.startsWith("energy-per")) {
      let energy_num = iconName.substring(7);
      if (isNaN(energy_num)) {
        // energy_num = energy_num.charAt(0)
        energy_num = `<value class="value-text">${energy_num}</value>`;
      } else {
        energy_num = `<value>${energy_num}</value>`;
      }
      HTMLTag = "custom-energy"; //"<growth-energy><value>" + flatEnergy + "</value></growth-energy>"
      iconName = "";
      num_val = energy_num;
      console.log(`${HTMLTag} ${num_val} ${iconName}`);
    } else if (iconName.startsWith("gain-energy-")) {
      let energy_num = iconName.substring(12);
      if (isNaN(energy_num)) {
        // Not a number: leave the icon name as it is.
      } else {
        HTMLTag = "custom-energy"; //"<growth-energy><value>" + flatEnergy + "</value></growth-energy>"
        energy_num = `<value>${energy_num}</value>`;
        iconName = "gain";
        num_val = energy_num;
        console.log("energy gain icon test");
      }
    }

    // Output a line break, otherwise output normal
    if (iconName.startsWith("line-break")) {
      iconHtml = "<br>";
    } else {
      //FINAL OUTPUT
      iconClass.push(iconName);
      iconHtml +=
        `<${HTMLTag} class="${iconClass.join(" ")}">` + num_val + no_icon + `</${HTMLTag}>`;
      if (elementCount) {
        iconHtml = bind(elementCount, iconHtml, iconClass.includes("element"));
      }
    }

    return iconHtml;
  }

  // Wrap a count + icon(s) so they never break across lines. Element counts
  // get the Energy Font via binder.element (see global.css).
  function bind(count, inner, isElement) {
    const cls = isElement ? ' class="element"' : "";
    const countHtml = count ? `<icon-count>${count}</icon-count>` : "";
    return `<binder${cls}>${countHtml}${inner}</binder>`;
  }
}

function checkOverflowHeight(el, slack = 2) {
  let debug = false;
  let curOverflow = el.style.overflowY;
  if (!curOverflow || curOverflow === "visible") {
    el.style.overflowY = "auto";
  }
  let isOverflowing = el.clientHeight + slack < el.scrollHeight;

  if (debug) {
    console.log(
      "check overflowY = " + (el.clientHeight + slack) + " " + slack + "," + el.scrollHeight
    );
  }
  el.style.overflowY = curOverflow;
  if (debug) {
    console.log(`Common: Check OverflowHeight (${el.tagName}); Result: ${isOverflowing}`);
  }
  return isOverflowing;
}

function checkOverflowWidth(el, slack = 30) {
  let debug = false;
  if (debug) {
    console.log(`Common: Check OverflowWidth (${el.tagName})`);
  }
  let curOverflow = el.style.overflowX;
  if (!curOverflow || curOverflow === "visible") {
    el.style.overflowX = "auto";
  }
  let isOverflowing = el.clientWidth + slack < el.scrollWidth ? el.scrollWidth : false;
  el.style.overflowX = curOverflow;

  return isOverflowing;
}

function balanceText(el, lineHeight = 23) {
  // Balances text in an element
  let debug = false;
  const initialHeight = el.offsetHeight;
  const initialWidth = el.offsetWidth;
  if (debug) {
    console.log(
      "Common. Balancing Text: " + el.tagName + " H:" + initialHeight + ", W:" + initialWidth
    );
  }
  if (initialHeight > lineHeight) {
    // No action needed for 1 liners (~19px growth, ~22px presence)
    let currentHeight = initialHeight;
    let j = 0;
    let k = Math.trunc(initialWidth);
    let overflow = false;
    while (currentHeight <= initialHeight) {
      overflow = checkOverflowWidth(el, 0);
      if (overflow) {
        if (debug) {
          console.log("balance overflowing, j=" + j);
        }
        break;
      }
      // tighten until it changes something
      k = k - 1;
      el.style.width = k + "px";
      currentHeight = el.offsetHeight;
      j += 1;
      if (debug) {
        console.log(" H:" + currentHeight + ", W:" + k);
      }
      if (j > 200) {
        if (debug) {
          console.log("Max text reduction reached for");
          console.log(el);
        }
        break;
      }
    }
    if (debug) {
      console.log(
        "reset at w=" + el.offsetWidth + ",h=" + el.offsetHeight + ",overflow=" + overflow
      );
    }
    k = k + 1;
    el.style.width = k + "px";
    if (debug) {
      console.log("reset to w=" + el.offsetWidth + ",h=" + el.offsetHeight);
    }
    // el.style.width = el.offsetWidth + "px";
  }
}

function processRulesText(element, lineTagName = "special-rule-line") {
  let separateLines = element.innerHTML.split(/\r?\n|\r|\n/g);
  element.innerHTML = "";
  let listOpen = false;
  let debug = false;
  let ruleLine;
  let inlineList;
  separateLines.forEach((line) => {
    if (line.replace(/\W/g, "").length > 0) {
      // If the line isn't blank
      if (debug) {
        console.log(line);
      }
      if (line.trim().startsWith("*")) {
        if (debug) {
          console.log("bullet detected");
        }
        if (!ruleLine) {
          console.log("starting rule line (none present)");
          ruleLine = document.createElement(lineTagName);
        }
        if (!listOpen) {
          if (debug) {
            console.log("opening new list");
          }
          // List hasn't been opened, open list and add it to document
          // let ruleListItem = document.createElement(lineTagName);
          inlineList = document.createElement("ul");
          ruleLine.appendChild(inlineList);
          // element.appendChild(ruleListItem);
          listOpen = true;
        }
        if (debug) {
          console.log("adding item to list");
        }
        // Add list item to list (that either existed or was opened)
        let listItem = document.createElement("li");
        listItem.innerHTML = line.substring(1).trim();
        inlineList.appendChild(listItem);
      } else {
        if (listOpen) {
          listOpen = false;
          ruleLine.innerHTML += line; // add the last line to the end, below the lines
        } else {
          // New line is not part of a list, so just add it.
          ruleLine = document.createElement(lineTagName);
          ruleLine.innerHTML = line;
        }
        element.appendChild(ruleLine);
      }
    } else if (listOpen) {
      listOpen = false;
      element.appendChild(ruleLine);
    }
  });
}

function getRangeModel(rangeString) {
  if (rangeString === "none") {
    return "<no-range></no-range>";
  } else {
    let result = "";
    let rangeItems = rangeString.split(",");
    let numberCount = rangeItems.filter((x) => !isNaN(x)).length;
    let rangeClass = numberCount > 1 ? "class='multi-range'" : "";
    for (let item of rangeString.split(",")) {
      if (!isNaN(item)) {
        result += `<range ${rangeClass}>${item}</range>`;
      } else if (item.startsWith("{")) {
        result += item;
      } else {
        result += `{${item}}`;
      }
    }
    return result;
  }
}
