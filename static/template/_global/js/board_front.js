"use strict";

/* global replaceIcon */
/* global checkOverflowHeight */
/* global checkOverflowWidth */
/* global processRulesText */
/* global getRangeModel */
/* global escapeHTML, attrHTML, cssURL */

let lang = "en";

// Every language the builder carries translations for. `lang` is always one
// of these: startMain falls back to English for anything else.
const SUPPORTED_LANGUAGES = new Set(["en", "fr", "de", "pl", "ar", "zh", "hu", "ko", "ja"]);

// The one place a translation is chosen. `table` is keyed by language code
// (the tables near numLocalize, or the per-case `localize` objects built inside
// IconName). A language missing from it reads as English, with a console
// warning the first time, instead of printing "undefined" on the board.
const _warnedMissingTranslations = new Set();
function localized(table) {
  if (Object.prototype.hasOwnProperty.call(table, lang)) {
    return table[lang];
  }
  const sample = typeof table.en === "string" ? table.en : Object.keys(table.en || {})[0];
  const warning = `No "${lang}" translation for: ${sample}. Showing English.`;
  if (!_warnedMissingTranslations.has(warning)) {
    _warnedMissingTranslations.add(warning);
    console.warn(warning);
  }
  return table.en;
}

// Verbose per-action logging for the growth pipeline. Flip on when debugging;
// keep off in production — it logs every action on every render.
const DEBUG = false;

/* exported startMain */
async function startMain() {
  console.log("Spirit Board startMain");
  if (document.getElementsByTagName("board")[0]) {
    if (DEBUG) {
      console.log("CREATING SPIRIT BOARD");
    }
    const board = document.querySelectorAll("board")[0];
    lang = board.getAttribute("lang") || "en";
    if (!SUPPORTED_LANGUAGES.has(lang)) {
      console.warn(`Unsupported language "${lang}". Showing English.`);
      lang = "en";
    }
    if (DEBUG) {
      console.log("found language " + lang);
    }

    // Cached values depend on `lang` and on custom icon names read from the
    // DOM, both of which can change between renders. The iframe is not
    // reloaded (PreviewFrame.updateSrc reuses srcdoc), so this module's state
    // outlives the body swap — start each render with an empty cache.
    _iconNameCache.clear();

    await setupCustomIcons();

    buildGrowthPanel();

    buildPresenceTracks();

    parseInnatePowers();

    buildSpecialRules();

    const html = board.innerHTML;
    board.innerHTML = replaceIcon(html);

    // dynamicResizing decides line breaks and widths from text measurements,
    // so it must run with the final fonts — fallback-font metrics differ and
    // produce mis-sized boards. Fonts load lazily on first use: force one
    // style/layout pass so the browser starts fetching any @font-face the new
    // content needs, then wait for those loads to finish. On re-renders the
    // iframe document (and its fonts) are reused, so this resolves instantly.
    void board.offsetHeight;
    if (document.fonts) {
      await document.fonts.ready;
    } else {
      // Fallback for browsers without the CSS Font Loading API
      await waitPromise(200);
    }
    dynamicResizing();
    addImages(board);
    addTrackBanners(board);
    tagSectionHeadings();
    addCustomOverlayImages(board);
    // Last, so it is on top of everything above (see board-frame in layout.css).
    board.appendChild(document.createElement("board-frame"));

    return 1;
  } else {
    console.log("nice try, this is not a spirit board!");
  }

  // Added this so that the startMain call from preview-frame can await the async part of startMain
  async function waitPromise(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }
}

// Option-extraction regexes shared by the growth action renderers.
// _innerParenRegex captures up to the first ')'; _outerParenRegex captures
// greedily to the last ')' (tolerating one level of nested parentheses).
// Which one an action uses is part of its historical parsing behavior.
const _innerParenRegex = /\(([^)]+)\)/;
const _outerParenRegex = /\(\s*(.+)\s*\)/;

// Separator splits that ignore anything inside parentheses: reaching a ')'
// without first passing a '(' means the separator was inside a group. The ';'
// one divides a <growth-group values="..."> list into actions, the ',' one
// divides the options of or()/then() and presence-track(). Both matter because
// presence node options carry separators of their own —
// presence-node(split(fire;animal)) is one action, and
// presence-track(2,custom(Gain 1 Rot;custom1)) is two nodes.
const _semicolonOutsideParensRegex = /;(?![^(]*\))/;
const _commaOutsideParensRegex = /,(?![^(]*\))/;

// Comma-split an options string, trimming whitespace around each option so
// "gain-energy(2, dahan)" parses like "gain-energy(2,dahan)". Trimming is
// edge-only: multi-word text options keep their internal spaces. IconName has
// always trimmed its options, so this makes the icon side agree with the text side.
function _splitOptions(optionsString) {
  return optionsString.split(",").map((str) => str.trim());
}

function addImages(board) {
  if (DEBUG) {
    console.log("ADDING IMAGES");
  }
  const spiritImage = board.getAttribute("spirit-image");
  board.removeAttribute("spirit-image");
  const artistCredit = board.getElementsByTagName("artist-name");
  const spiritBorder = board.getAttribute("spirit-border");
  board.removeAttribute("spirit-border");
  const spiritNamePanel = board.querySelectorAll("spirit-name")[0];
  let imageSize = board.getAttribute("spirit-image-scale");
  board.removeAttribute("spirit-image-scale");
  // A bare number (no units) is assumed to be a percentage
  if (imageSize && /^\s*\d*\.?\d+\s*$/.test(imageSize)) {
    imageSize = imageSize.trim() + "%";
  }
  // Optional offset in px from the art's default spot (top-left of the board).
  // Files without the attributes produce exactly the style they always did.
  let imageOffset = "";
  [
    ["spirit-image-x", "left"],
    ["spirit-image-y", "top"],
  ].forEach(([attribute, property]) => {
    const px = parseFloat(board.getAttribute(attribute));
    board.removeAttribute(attribute);
    if (px) {
      imageOffset += ` ${property}:${px}px;`;
    }
  });

  const spiritNameText = document.createElement("spirit-name-text");
  spiritNameText.innerHTML = spiritNamePanel.innerHTML;
  spiritNamePanel.innerHTML = "";
  spiritNamePanel.appendChild(spiritNameText);

  const specialRules = board.querySelectorAll("special-rules-container")[0];
  let height = specialRules.getAttribute("height");
  if (!height) {
    const computedStyle = window.getComputedStyle(specialRules);
    height = computedStyle.getPropertyValue("height");
  }

  //Scale Spirit Name if too large
  let nameFontSize = parseFloat(
    window.getComputedStyle(spiritNameText, null).getPropertyValue("font-size")
  );
  while (checkOverflowWidth(spiritNameText, 0)) {
    nameFontSize -= 1;
    spiritNameText.style.fontSize = nameFontSize + "px";
    if (nameFontSize < 32) {
      if (DEBUG) {
        console.log("too small, break");
      }
      break;
    }
  }

  if (spiritBorder) {
    const spiritBorderSize = board.getAttribute("spirit-border-scale");
    const spiritNameArt = document.createElement("spirit-name-art");
    spiritNamePanel.appendChild(spiritNameArt);
    spiritNameArt.style.backgroundImage = cssURL(spiritBorder);
    const borderHeight = spiritBorderSize !== null ? spiritBorderSize : "100px";
    spiritNameArt.style.backgroundSize = `705px ${borderHeight}`;
  }
  if (spiritImage) {
    //Image now scales to fill gap. 'imageSize' allows the user to specify what % of the gap to cover
    // Both values come from the loaded file: serialize them as an escaped
    // attribute so a quote in either cannot break out of the style="".
    const spiritImageStyle = attrHTML(
      "style",
      `height:${imageSize};${imageOffset} background-image: ${cssURL(spiritImage)};`
    );
    board.innerHTML = `<spirit-image-holder><spirit-image class="spirit-image"${spiritImageStyle}>
      </spirit-image></spirit-image-holder>${board.innerHTML}`;
    artistCredit[0].style.display = "block";
    artistCredit[0].innerHTML = "Artist Credit: " + artistCredit[0].innerHTML;
  }

  //Add Meeple
  const spiritName = board.getElementsByTagName("spirit-name");
  spiritName[0].outerHTML += "<custom-meeple></custom-meeple>";
  spiritName[0].outerHTML += "<created-with>spiritislandbuilder.com</created-with>";
}

// Height of a presence node in px; banner art is centered on the track using it.
const PRESENCE_NODE_HEIGHT = 130;

function addTrackBanners(board) {
  const presenceTracks = board.getElementsByTagName("presence-tracks")[0];

  // Check for Combined Banner
  let combinedBanner = board.getElementsByClassName("combined-track")[0];
  if (combinedBanner) {
    if (DEBUG) {
      console.log("Combined banner");
      console.log(combinedBanner);
    }
    presenceTracks.appendChild(combinedBanner);
    let table = document.getElementById("presence-table");
    let tableRows = presenceTracks.getElementsByTagName("tr");
    let firstRowNodes = tableRows[0].getElementsByTagName("presence-node");
    let lastRowNodes = tableRows[tableRows.length - 1].getElementsByTagName("presence-node");
    let tracksHeight =
      lastRowNodes[1].getBoundingClientRect().top -
      firstRowNodes[1].getBoundingClientRect().top +
      PRESENCE_NODE_HEIGHT;
    let trackTop =
      firstRowNodes[1].getBoundingClientRect().top -
      presenceTracks.getBoundingClientRect().top +
      tracksHeight / 2;
    combinedBanner.style.top = trackTop + "px";
    combinedBanner.style.width = table.getBoundingClientRect().width + "px";
    combinedBanner.style.height = tracksHeight + "px";
    if (DEBUG) {
      console.log(tracksHeight);
    }
  } else {
    // Default: Not combined track
    if (DEBUG) {
      console.log("Default track art");
    }
    const tracks = Array.from(presenceTracks.getElementsByTagName("tr"));
    // Presence track banners only. createTrackBannerArt parks those on <board>
    // for this loop to adopt, but a growth presence-track() nests its own inside
    // the row it belongs to — appending those to <presence-tracks> below would
    // tear them out of the growth panel.
    const bannerArts = Array.from(board.getElementsByTagName("track-banner-art")).filter(
      (banner) => !banner.closest("growth")
    );
    const bannerTags = bannerArts.map((banner) => banner.className);
    bannerArts.forEach((banner) => {
      presenceTracks.appendChild(banner);
    });
    tracks.forEach((track) => {
      let nodes = track.getElementsByTagName("td");
      let trackType = track.id;
      let trackWidth =
        nodes[nodes.length - 1].getBoundingClientRect().right -
        nodes[0].getBoundingClientRect().left;
      let trackTop =
        nodes[1].getBoundingClientRect().top +
        PRESENCE_NODE_HEIGHT / 2 -
        presenceTracks.getBoundingClientRect().top;
      if (track.classList.contains("has-split-node")) {
        trackTop += parseFloat(
          window.getComputedStyle(nodes[1]).getPropertyValue("padding-top").replace(/px/, "")
        );
      }
      let banner = bannerArts[bannerTags.indexOf(trackType)];
      if (banner) {
        banner.style.width = trackWidth + "px";
        banner.style.top = trackTop + "px";
      }
    });
  }

  addGrowthTrackBanners(board);
}

// Growth presence-track() banners. Unlike the presence tracks these already sit
// inside the element they belong to, so nothing has to be reparented — but both
// ends still need measuring:
//   top   — centered on the node row, the same PRESENCE_NODE_HEIGHT / 2 offset
//           the real tracks use, taken from the first node so the growth
//           margins are accounted for.
//   left  — the art starts at the growth panel's edge, the way the presence
//           track banners start at the edge of theirs. Width grows by exactly
//           the same amount, so the right end stays on the last node.
function addGrowthTrackBanners(board) {
  const growthTracks = Array.from(board.querySelectorAll("growth presence-track"));
  growthTracks.forEach((track) => {
    const banner = track.getElementsByTagName("track-banner-art")[0];
    const node = track.getElementsByTagName("presence-node")[0];
    const growthPanel = track.closest("growth");
    if (!banner || !node || !growthPanel) {
      return;
    }
    const trackRect = track.getBoundingClientRect();
    banner.style.top =
      node.getBoundingClientRect().top + PRESENCE_NODE_HEIGHT / 2 - trackRect.top + "px";
    const leftOverhang = trackRect.left - growthPanel.getBoundingClientRect().left;
    banner.style.left = -leftOverhang + "px";
    banner.style.width = trackRect.width + leftOverhang + "px";
  });
}

// escapeHTML() and attrHTML() live in common.js (shared with the other renderers).

function buildGrowthPanel() {
  if (DEBUG) {
    console.log("BUILDING GROWTH PANEL");
  }
  const board = document.querySelectorAll("board")[0];
  const growthHTML = board.getElementsByTagName("growth");

  // Allow custom heading name
  let customNameText = growthHTML[0].getAttribute("customname")
    ? attrHTML("customName", growthHTML[0].getAttribute("customname"))
    : "";

  const growthTitle = `<section-title${customNameText}>${growthHTML[0].title}</section-title>`;

  const subList = Array.from(growthHTML[0].getElementsByTagName("sub-growth"));
  let subTitle = subList
    .map(
      (e) =>
        `<sub-section-title><sub-section-line></sub-section-line><sub-section-header>${e.title}</sub-section-header><sub-section-line></sub-section-line></sub-section-title>`
    )
    .join("");

  const newGrowthTableTagOpen = "<growth-table>";
  const newGrowthTableTagClose = "</growth-table>";

  let newGrowthCellHTML = "";

  let currentHeaderIndex = 0;
  let setIndex = 0;
  let groupIndex = 0;

  for (let i = 0; i < growthHTML[0].children.length; i++) {
    const childElement = growthHTML[0].children[i];
    const nextElement =
      i < growthHTML[0].children.length - 1 ? growthHTML[0].children[i + 1] : undefined;

    if (childElement.nodeName.toLowerCase() === "sub-growth") {
      // Using Growth Sets
      for (let j = 0; j < childElement.children.length; j++) {
        const nextSubElement =
          j < childElement.children.length - 1 ? childElement.children[j + 1] : undefined;

        newGrowthCellHTML += writeGrowthGroup(
          childElement.children[j],
          setIndex,
          groupIndex,
          childElement.title ? currentHeaderIndex : undefined
        );

        // Add single border
        if (nextSubElement && nextSubElement.nodeName.toLowerCase() === "growth-group") {
          newGrowthCellHTML += `<growth-border header=${currentHeaderIndex}></growth-border>`;
        }
        // Increment unconditionally (not just when a border follows) so cell
        // IDs stay unique even if a non-group element sits between groups
        groupIndex += 1;
      }

      if (childElement.title) {
        currentHeaderIndex++;
      }

      if (childElement.getAttribute("bordered") !== undefined && nextElement) {
        newGrowthCellHTML += `<growth-border double></growth-border>`;
        groupIndex = 0;
        setIndex += 1;
      }
    } else {
      // Not Using Growth Sets
      newGrowthCellHTML += writeGrowthGroup(childElement, setIndex, groupIndex);
      if (nextElement && nextElement.nodeName.toLowerCase() === "growth-group") {
        newGrowthCellHTML += "<growth-border></growth-border>";
      }
      groupIndex += 1;
    }
  }
  const fullHTML =
    growthTitle + subTitle + newGrowthTableTagOpen + newGrowthCellHTML + newGrowthTableTagClose;

  board.getElementsByTagName("growth")[0].removeAttribute("title");
  board.getElementsByTagName("growth")[0].innerHTML = fullHTML;

  const growthBottom = document.createElement("growth-bottom");
  growthHTML[0].appendChild(growthBottom);
  const growthBackground = document.createElement("growth-background");
  growthHTML[0].appendChild(growthBackground);
}

function writeGrowthGroup(growthGroup, setIndex = 0, groupIndex = 0, headerIndex = NaN) {
  if (DEBUG) {
    console.log("--Growth Group s" + setIndex + "g" + groupIndex + "--");
    console.log("growthGroup: " + growthGroup.getAttribute("values"));
  }

  let growthGroupHTML = "";

  const headerText = !isNaN(headerIndex) ? attrHTML("header", headerIndex) : "";
  const specialTitleText = growthGroup.getAttribute("special-title")
    ? attrHTML("special-title", growthGroup.getAttribute("special-title"))
    : "";
  const specialTitleTextLeft = growthGroup.getAttribute("special-title-left")
    ? attrHTML("special-title-left", growthGroup.getAttribute("special-title-left"))
    : "";
  const newRowFlag = growthGroup.getAttribute("new-row") ? ` new-row=true` : "";
  const tint = growthGroup.getAttribute("tint");
  const tintText = tint ? attrHTML("tint", tint) : ``;

  if (DEBUG && specialTitleTextLeft) {
    console.log("Found special title");
    console.log(growthGroup);
  }
  growthGroupHTML +=
    `<growth-group` +
    headerText +
    newRowFlag +
    specialTitleText +
    specialTitleTextLeft +
    tintText +
    `>`;

  // Tint
  if (tint) {
    growthGroupHTML += `<tint class='tint'${attrHTML(
      "style",
      `background-color:${tint};`
    )}></tint>`;
  }

  // Costs
  const cost = growthGroup.getAttribute("cost");
  if (cost) {
    const costSplit = _splitOptions(cost);
    if (isNaN(costSplit[0])) {
      // Non-numerical cost (ie. forget a card)
      if (costSplit[1]) {
        // Non-numerical cost with text
        growthGroupHTML += `<growth-cost class='custom nonscaling'>{${costSplit[0]}}<growth-cost-custom-nonscaling-description>${costSplit[1]}</growth-cost-custom-nonscaling-description></growth-cost>`;
      } else {
        // non-numerical cost by itself
        growthGroupHTML +=
          "<growth-cost class='custom nonscaling'>{" +
          costSplit[0] +
          "}<growth-cost-custom-nonscaling-description></growth-cost-custom-nonscaling-description></growth-cost>";
      }
    } else if (costSplit[1]) {
      // User wants to use a non-energy scaling cost
      if (DEBUG) {
        console.log("Cost with custom icon");
      }
      growthGroupHTML += `<growth-cost class='custom'>{${costSplit[1]}}<value>-${costSplit[0]}</value></growth-cost>`;
    } else {
      // Its just a number, so do energy cost
      growthGroupHTML += `<growth-cost>-${costSplit[0]}</growth-cost>`;
    }
  }

  const growthActions = growthGroup
    .getAttribute("values")
    .split(_semicolonOutsideParensRegex)
    .map((str) => str.trim());

  let nextGrowthAction;
  for (let j = 0; j < growthActions.length; j++) {
    try {
      nextGrowthAction = writeGrowthAction(growthActions[j], setIndex, groupIndex, j);
    } catch (e) {
      console.log("Error parsing growth action '" + growthActions[j] + "':", e);
      nextGrowthAction = writeGrowthErrorCell(growthActions[j], setIndex, groupIndex, j);
    }
    growthGroupHTML += nextGrowthAction;
  }

  growthGroupHTML += "</growth-group>";

  return growthGroupHTML;
}

// Fallback cell when a growth action fails to parse. Built directly (not via the
// custom(...) syntax) because the failing action text can itself contain the
// commas and parentheses that syntax splits on.
function writeGrowthErrorCell(growthAction, setIndex = 0, groupIndex = 0, actionIndex = 0) {
  const growthActionID = `s${setIndex}g${groupIndex}a${actionIndex}`;
  return (
    `<growth-cell${attrHTML("id", growthActionID)}>` +
    `<cell-icons class="custom"><div class='custom-scaling'></div></cell-icons>` +
    `<growth-text>error in: ${escapeHTML(growthAction)}</growth-text>` +
    `</growth-cell>`
  );
}

function writeGrowthAction(growthAction, setIndex = 0, groupIndex = 0, actionIndex = 0) {
  const regExpOuterParentheses = /\(\s*(.+)\s*\)/;

  growthAction = growthAction.trim();
  let growthActionHTML = "";
  let growthActionType = growthAction.split("(")[0].split("^")[0];
  let growthActionID = `s${setIndex}g${groupIndex}a${actionIndex}`;
  if (DEBUG) {
    console.log("Growth Action " + growthActionID + ": " + growthAction);
    console.log("Growth Action Type: " + growthActionType);
  }

  // Some tools for OR
  let isOr = false;

  let orGrowthActions;
  let numActions = 1;
  let orText = "or";
  if (growthActionType === "or" || growthActionType === "then") {
    if (DEBUG) {
      console.log("'or' growth detected");
    }
    isOr = true;
    orText = growthActionType;
    const matches = regExpOuterParentheses.exec(growthAction)[1];
    orGrowthActions = matches.split(_commaOutsideParensRegex).map((str) => str.trim());
    growthAction = orGrowthActions[0];
    numActions = orGrowthActions.length;
  }

  // Establish Growth HTML Openers and Closers
  let growthOpen = `<growth-cell id='${growthActionID}'>`;
  let growthTextOpen = "<growth-text>";
  let growthTextClose = "</growth-text></growth-cell>";
  let growthIcons = "";
  let growthText = "";

  // Get the Text and Icons for the Growth Action
  let actionIconsAndText = getGrowthActionTextAndIcons(growthAction, growthActionID);
  growthIcons = actionIconsAndText[0];
  growthText = actionIconsAndText[1];
  for (let a = 1; a < numActions; a++) {
    // For an 'or' growth, loop through the additional actions
    actionIconsAndText = getGrowthActionTextAndIcons(orGrowthActions[a], `${growthActionID}-${a}`);
    growthText += ` ${orText} ${actionIconsAndText[1]}`;
    growthIcons += `${orText}${actionIconsAndText[0]}`;
  }

  //Handle Ors
  if (isOr) {
    growthIcons = `<cell-icons class="choice">${growthIcons}</cell-icons>`;
  }

  //Check for blanks & relax constraint on growth-text if so
  if (growthText.length < 1) {
    growthTextOpen = "<growth-text class=blank-text>";
  }

  growthActionHTML = growthOpen + growthIcons + growthTextOpen + growthText + growthTextClose;
  return growthActionHTML;
}

// Splits a growth action into its type, whatever sits inside the action's own
// parentheses, and the trailing modifiers. The split is brace-counted rather
// than regex-based so that option text can carry '^' and '*' of its own — which
// the presence-node vocabulary needs: in presence-node(gain-power-card^pay(2))
// the '^' belongs to the node, while in presence-node(blank)^2 it is a growth
// repeat. Returns [type, options|null, rest]; options is null when the action
// has no parentheses at all (`moon`, `gain-power-card^2`).
function _splitGrowthAction(growthAction) {
  const growthActionType = /^[^(^*]*/.exec(growthAction)[0];
  let rest = growthAction.slice(growthActionType.length);
  let options = null;
  if (rest.startsWith("(")) {
    let depth = 0;
    let close = -1;
    for (let i = 0; i < rest.length; i++) {
      if (rest[i] === "(") {
        depth += 1;
      } else if (rest[i] === ")") {
        depth -= 1;
        if (depth === 0) {
          close = i;
          break;
        }
      }
    }
    if (close === -1) {
      // Unbalanced. Hand the remainder over as options and let the renderer's
      // own regex decide — an unparseable action becomes an error cell.
      options = rest.slice(1);
      rest = "";
    } else {
      options = rest.slice(1, close);
      rest = rest.slice(close + 1);
    }
  }
  return [growthActionType.trim(), options, rest];
}

// Renderers for growth actions with options, keyed by action name — the keys
// ARE the growth vocabulary (simple no-option actions fall through to the
// default icon + IconName path in getGrowthActionTextAndIcons). Each renderer
// receives the action string with its modifiers stripped, the parsed action
// type, and a context object ({options, nodeID}) for the renderers that need
// the raw option text or a document-unique id. It returns [growthIcons,
// growthText]. Renderers do their own option parsing: which regex they use and
// whether they trim is part of each action's historical behavior — don't unify
// without a snapshot review.
function getGrowthActionTextAndIcons(growthAction, nodeID = "s0g0a0") {
  const [growthActionType, growthActionOptions, growthActionRest] =
    _splitGrowthAction(growthAction);

  // Modifiers trail the action's own parentheses. '*' runs to the end of the
  // string, so take it off first and read '^' from what is left.
  let overrideText = "";
  let modifiers = growthActionRest;
  const overrideIndex = modifiers.indexOf("*");
  if (overrideIndex !== -1) {
    overrideText = modifiers.slice(overrideIndex + 1).trim();
    modifiers = modifiers.slice(0, overrideIndex);
    if (DEBUG) {
      console.log("override detected:" + overrideText);
    }
  }

  //Find if a growth effect is repeated (Fractured Days)
  let repeatOpen = "";
  let repeatText = "";
  if (modifiers.split("^")[1]) {
    const repeat = modifiers.split("^")[1];
    if (!isNaN(repeat)) {
      // Normal repeat
      repeatOpen = `<badge class="repeat"><value>${repeat}</value></badge>`;
      repeatText = `x${repeat}: `;
    } else if (repeat.startsWith("cost(")) {
      // Energy Cost (syntax ^cost(-2) )
      const matches = _innerParenRegex.exec(repeat);
      if (matches) {
        let energy_cost = matches[1];
        repeatOpen = `<badge class="repeat cost"><value>-${energy_cost}</value></badge>`;
        repeatText = `You may pay ${energy_cost} Energy to `;
      } else {
        repeatText = "";
      }
    } else {
      // Reject other options
      repeatText = "";
    }
  }

  const growthActionBody =
    growthActionOptions === null ? growthActionType : `${growthActionType}(${growthActionOptions})`;

  let growthIcons, growthText;
  const renderer = Object.prototype.hasOwnProperty.call(GROWTH_ACTION_RENDERERS, growthActionType)
    ? GROWTH_ACTION_RENDERERS[growthActionType]
    : undefined;
  if (renderer) {
    const iconsAndText = renderer(growthActionBody, growthActionType, {
      options: growthActionOptions,
      nodeID,
    });
    growthIcons = iconsAndText[0];
    growthText = iconsAndText[1];
    // A renderer may supply an override (add-presence-custom's legacy custom
    // text) — applied in the shared postlude below, like the * syntax.
    if (iconsAndText[2] !== undefined) {
      overrideText = iconsAndText[2];
    }
  } else {
    // Simple growth items: a bare icon name plus its IconName text. Anything
    // that takes options has a renderer in GROWTH_ACTION_RENDERERS above.
    growthIcons = "{" + growthActionType + "}";
    growthText = IconName(growthActionType);
  }

  // The invariant cell structure is <growth-cell><cell-icons/><growth-text/>:
  // every action's icons end as exactly one <cell-icons> root. Renderers that
  // emit their own (with mode classes) pass through; presence-node/track
  // cells get the .node escape (board hardware, taller than the standard
  // band); everything else — bare icons, badges, <gain> — gets the bare band.
  growthIcons = growthIcons.trim();
  if (!growthIcons.startsWith("<cell-icons")) {
    const isNodeCell = /^<(split-)?presence-(node|track)\b/.test(growthIcons);
    growthIcons = `<cell-icons${isNodeCell ? ' class="node"' : ""}>${growthIcons}</cell-icons>`;
  }

  // Handle Repeats — the badge rides inside the cell-icons root, absolutely
  // positioned, so it adds no width (see the repeat contract in
  // renderer-css-improvement-plan.md).
  if (repeatText) {
    growthIcons = growthIcons.replace(">", ">" + repeatOpen);
    growthText = repeatText + growthText;
  }

  if (overrideText) {
    growthText = overrideText;
  }

  return [growthIcons, growthText];
}

// Node modifiers that only exist in the presence-track vocabulary. Their
// presence inside presence-node(...) is what tells the two overlapping
// vocabularies apart — see _renderPresenceNode.
const _presenceNodeModifiers = /[\^_~+;]/;

// getPresenceNodeHtml returns markup meant to be dropped straight into a track:
// the wrapper needs growth classes, and its id has to stay clear of the
// "energy<n>"/"card<n>" ids that updatePresenceNodeIDs hands the real tracks.
// Parse → tag → re-serialize, because the function has two return shapes (a
// <presence-node>, or a <split-presence-node> holding several of them).
function _tagGrowthPresenceNode(nodeHtml, nodeID, classes) {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = nodeHtml;
  const nodes = wrapper.getElementsByTagName("presence-node");
  for (let i = 0; i < nodes.length; i++) {
    nodes[i].id = nodes.length > 1 ? `growth-${nodeID}-${i}` : `growth-${nodeID}`;
  }
  wrapper.firstElementChild.classList.add(...classes);
  return wrapper.innerHTML;
}

// One presence node inside a growth cell, shared by presence-node() and
// presence-track(). Returns [growthIcons, growthText] — the text is empty
// except on the growth-vocabulary path, where the node has no subtext of its
// own to describe it.
//
// nodeText is the presence-track node vocabulary (see getPresenceNodeHtml), so
// deep layers (^minor, ^energy(2), ^pay(2)), forced backgrounds (_energy,
// _shadow, _none, _first), subtext placement (~top/~left/~right), combinations
// (+) and split() all work. The growth vocabulary overlaps it on names like
// gain-power-card and reclaim, so the two are told apart by syntax: any
// node-only modifier picks the node vocabulary, otherwise a name with its own
// growth renderer keeps rendering as growth icons inside a plain ring (which is
// how presence-node(reclaim(one)) has always rendered).
function _growthPresenceNode(nodeText, nodeID) {
  if (DEBUG) {
    console.log("Putting Presence Node in Growth: " + nodeText);
  }

  // 'blank' in growth is a growth-sized empty ring (Starlight's growth rows),
  // not the presence track's invisible spacer node.
  if (nodeText.includes("blank")) {
    const [blankIcons] = getGrowthActionTextAndIcons(nodeText, nodeID);
    return [
      `<presence-node class="growth blank"><ring-icon>${blankIcons}
        </ring-icon></presence-node>`,
      "",
    ];
  }

  // 'empty' uses the track's own empty-node art, sized for growth.
  if (nodeText.includes("empty")) {
    const nodeHtml = getPresenceNodeHtml(nodeText, false, 0, "growth-empty", false);
    return [_tagGrowthPresenceNode(nodeHtml, nodeID, ["growth", "blank"]), ""];
  }

  const innerType = _splitGrowthAction(nodeText)[0];
  const isGrowthVocabulary =
    !_presenceNodeModifiers.test(nodeText) &&
    Object.prototype.hasOwnProperty.call(GROWTH_ACTION_RENDERERS, innerType);
  if (isGrowthVocabulary) {
    const [innerIcons, innerText] = getGrowthActionTextAndIcons(nodeText, nodeID);
    return [
      `<presence-node class="growth"><ring-icon>${innerIcons}</ring-icon></presence-node>`,
      innerText,
    ];
  }

  const nodeHtml = getPresenceNodeHtml(nodeText, false, 0, "card", false);
  return [_tagGrowthPresenceNode(nodeHtml, nodeID, ["growth"]), ""];
}

// presence-node(x) — draws one presence track node inside a growth cell.
// Growth-level modifiers still go outside the parentheses:
// presence-node(reclaim-one)^2 repeats, presence-node(2)*My text overrides.
function _renderPresenceNode(growthAction, growthActionType, ctx) {
  const nodeText = ctx.options === null ? "" : ctx.options.trim();
  if (!nodeText) {
    throw new Error("presence-node needs contents, ie. presence-node(reclaim-one)");
  }
  return _growthPresenceNode(nodeText, ctx.nodeID);
}

// The banner art a growth presence-track() draws behind its nodes. A growth
// track has no template element of its own to carry a `banner` attribute, so by
// default it borrows the card play track's — the same borrow <additional-track>
// already does. A banner(...) entry in the node list overrides which track's art
// is used: plays (the default), energy, or none. There is deliberately no
// "banner(<url>)" form; uploaded banners are data URLs, which contain the commas
// and semicolons that growth values split on.
//
// Growth is built before buildPresenceTracks() replaces the presence table's
// innerHTML, so the <energy-track>/<card-play-track> template elements (and
// their banner + banner-v-scale attributes) are still in the DOM here.
function _growthTrackBannerHtml(bannerOption) {
  const bannerChoice = bannerOption.trim().toLowerCase();
  if (bannerChoice === "none") {
    return "";
  }
  const board = document.querySelectorAll("board")[0];
  if (!board) {
    return "";
  }
  const tagName = bannerChoice === "energy" ? "energy-track" : "card-play-track";
  const template = board.getElementsByTagName(tagName)[0];
  const banner = template ? template.getAttribute("banner") : "";
  if (!banner || banner === "null") {
    return "";
  }
  return makeTrackBannerArt(banner, template, "growth-track").outerHTML;
}

// presence-track(x,y,z) — a row of presence track nodes in one growth cell, for
// spirits whose growth shows a stretch of track (Starlight). Each entry is a
// presence-node(...) input, comma-separated the way a real track's `values` are;
// commas inside parentheses stay with their node. Unlike a real track no node is
// 'first' by default — use _first on the one that should carry the solid ring.
// middle()/bonus() are track-table layout and are not supported here.
//
// One entry may be banner(plays|energy|none) instead of a node; it picks the
// track art drawn behind the row. addTrackBanners() centers it once the board
// has been laid out.
function _renderPresenceTrack(growthAction, growthActionType, ctx) {
  const trackText = ctx.options === null ? "" : ctx.options.trim();
  if (!trackText) {
    throw new Error("presence-track needs nodes, ie. presence-track(1,2,reclaim-one)");
  }
  let bannerOption = "";
  const nodeTexts = trackText
    .split(_commaOutsideParensRegex)
    .map((str) => str.trim())
    .filter((str) => {
      if (str.length === 0) {
        return false;
      }
      if (str === "banner" || str.startsWith("banner(")) {
        const matches = _innerParenRegex.exec(str);
        bannerOption = matches ? matches[1].trim() : "";
        return false;
      }
      return true;
    });
  if (!nodeTexts.length) {
    throw new Error("presence-track needs nodes, ie. presence-track(1,2,reclaim-one)");
  }
  if (DEBUG) {
    console.log("Putting Presence Track in Growth: " + nodeTexts.join(" | "));
  }

  let trackIcons = _growthTrackBannerHtml(bannerOption);
  const trackTexts = [];
  nodeTexts.forEach((nodeText, i) => {
    const [nodeIcons, nodeGrowthText] = _growthPresenceNode(nodeText, `${ctx.nodeID}n${i}`);
    trackIcons += nodeIcons;
    if (nodeGrowthText) {
      trackTexts.push(nodeGrowthText);
    }
  });
  return [`<presence-track>${trackIcons}</presence-track>`, trackTexts.join(", ")];
}

const GROWTH_ACTION_RENDERERS = {
  "presence-node": _renderPresenceNode,
  "presence-track": _renderPresenceTrack,
  "reclaim"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    let reclaimIcon = "{reclaim-all}";
    let reclaimText = IconName("reclaim");
    if (matches) {
      let reclaimOptions = _splitOptions(matches[1]);
      let reclaimType = reclaimOptions[0];
      let reclaimModifiersOrText = reclaimOptions[1];
      switch (reclaimType) {
        case "all":
          if (reclaimModifiersOrText) {
            reclaimIcon = `<icon class='reclaim-${reclaimType} modified-reclaim'>
                {${reclaimModifiersOrText}}</icon>`;
          }
          break;
        case "one":
          if (reclaimModifiersOrText) {
            reclaimIcon = `<icon class='reclaim-${reclaimType} modified-reclaim'>
                {${reclaimModifiersOrText}}</icon>`;
          } else {
            reclaimIcon = "{reclaim-" + reclaimType + "}";
          }
          break;
        case "none":
          reclaimIcon = "{reclaim-" + reclaimType + "}";
          break;
        case "half":
          reclaimIcon = "{reclaim-" + reclaimType + "}";
          break;
        case "custom":
          reclaimIcon = "{reclaim-" + reclaimType + "}";
          break;
        default:
          if (!isNaN(reclaimType)) {
            reclaimIcon = `<icon class="reclaim-num"><value>${reclaimType}</value></icon>`;
            reclaimType = "num";
          } else {
            reclaimText = "TEXT NOT RECOGNIZED - use 'all','one',or 'custom'";
          }
      }
      reclaimText = IconName(`reclaim-${reclaimType}${matches[0]}`);
    }
    growthIcons = reclaimIcon;
    growthText = reclaimText;
    return [growthIcons, growthText];
  },
  "gain-card-pay-2"(growthAction, growthActionType) {
    return [
      `<cell-icons class="stack gain-card-pay-2">{${growthActionType}}</cell-icons>`,
      IconName(growthActionType),
    ];
  },
  "take-power-card": _renderGainPowerCard,
  "gain-power-card": _renderGainPowerCard,
  "isolate"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    let isolateIcons = "{isolate}";
    let isolateReqOpen = "";
    let isolateReqClose = "";
    if (matches) {
      let isolateOptions = _splitOptions(matches[1]);
      let isolateRange = isolateOptions[0];
      isolateReqOpen = '<cell-icons class="stack isolate">';
      isolateReqClose = "</cell-icons>";
      isolateIcons += `{range-${isolateRange}}`;
    }
    growthIcons = isolateReqOpen + isolateIcons + isolateReqClose;
    let isolateText = IconName(growthAction);
    growthText = isolateText;
    return [growthIcons, growthText];
  },
  "damage"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    let damageOptions = _splitOptions(matches[1]);
    let range = damageOptions[0];
    let damage = damageOptions[1];
    if (isNaN(damage)) {
      growthIcons = `<cell-icons class="stack damage"><badge class="damage">
          {${damage}}
          </badge>{range-${range}}</cell-icons>`;
    } else {
      growthIcons = `<cell-icons class="stack damage"><badge class="damage">
          <value>${damage}</value>
          </badge>{range-${range}}</cell-icons>`;
    }
    let damageText = IconName(growthAction);
    growthText = damageText;
    return [growthIcons, growthText];
  },
  // defend(x) — Defend x in one of your lands; defend(x,y) — Defend x at range y.
  "defend"(growthAction) {
    const matches = _innerParenRegex.exec(growthAction);
    const [defend = "1", range] = matches ? _splitOptions(matches[1]) : [];
    const stackClass = range ? "stack defend with-range" : "stack defend";
    const rangeHTML = range ? `{range-${range}}` : "";
    return [
      `<cell-icons class="${stackClass}"><badge class="defend"><value>${defend}</value></badge>${rangeHTML}</cell-icons>`,
      IconName(growthAction),
    ];
  },
  "gain-energy"(growthAction) {
    const matches = _outerParenRegex.exec(growthAction);
    return getScalingGainTextAndIcons(matches[1], "energy", "gain-energy");
  },
  "fear"(growthAction) {
    const matches = _innerParenRegex.exec(growthAction);
    return getScalingGainTextAndIcons(matches[1], "fear", "growth-fear");
  },
  "add-presence": _renderAddPresence,
  "add-presence-custom"(growthAction) {
    //no longer needed since the *wildcard was added
    if (DEBUG) {
      console.log(growthAction);
    }
    const fullMatch = _outerParenRegex.exec(growthAction);
    let initialOptions = _splitOptions(fullMatch[1]);
    const customText = initialOptions[0];
    initialOptions.shift();
    const iconsAndText = _renderAddPresence(`add-presence(${initialOptions.join()})`);
    return [iconsAndText[0], customText, customText];
  },
  "push": _renderPushGather,
  "gather": _renderPushGather,
  "lose-range": _renderGainLoseRange,
  "gain-range": _renderGainLoseRange,
  "gain-card-play"(growthAction, growthActionType) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    growthIcons = `{${growthActionType}}`;
    if (matches) {
      const cardplayOptions = _splitOptions(matches[1]);
      const num_card_plays = cardplayOptions[0];
      growthIcons = `<badge class="gain-plays"><value>${num_card_plays}</value></badge>`;
    }
    growthText = IconName("growth-" + growthAction);
    return [growthIcons, growthText];
  },
  "element-marker"(growthAction) {
    const matches = _innerParenRegex.exec(growthAction);
    let num_markers = 1;
    if (matches) {
      let markerOptions = _splitOptions(matches[1]);
      num_markers = markerOptions[0];
    }
    const marker_type = num_markers > 0 ? "markerplus" : "markerminus";
    num_markers = Math.abs(num_markers);
    let markerIcons = "";
    if (num_markers > 1) {
      const numLocs = num_markers;
      let rad_size = 20 + 5 * (numLocs - 2); // this expands slightly as more icons are used
      const positions = _ellipseIconPositions(numLocs, rad_size);
      for (let i = 0; i < numLocs; i++) {
        const marker_loc = `style='transform: translateY(${positions[i].y}px) translateX(${positions[i].x}px)'`;
        markerIcons += `<icon-multi-element><icon class='element ${marker_type}' ${marker_loc}>
            </icon></icon-multi-element>`;
      }
    } else {
      markerIcons = `{${marker_type}}`;
    }
    return [`<gain>${markerIcons}</gain>`, IconName(marker_type, num_markers)];
  },
  "discard"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    growthText = IconName(growthAction);
    if (matches) {
      let discardOptions = _splitOptions(matches[1]);
      const numDiscard = discardOptions[0];
      if (isNaN(numDiscard)) {
        //handle element discards
        const discardElement = numDiscard;
        growthIcons = `<icon class='discard-card modified-discard'>{${discardElement}}</icon>`;
      } else {
        //handle number discards
        let discardAction = numDiscard > 1 ? "discard-cards" : "discard-card";
        growthIcons = "{" + discardAction + "}";
        growthText = IconName(discardAction);
      }
    } else {
      growthIcons = "{discard-card}";
    }
    return [growthIcons, growthText];
  },
  "incarna"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    let incarnaOptions = _splitOptions(matches[1]);
    let incarnaAction = incarnaOptions[0];
    let incarnaRangeOrToken = incarnaOptions[1] !== undefined ? incarnaOptions[1] : 0;
    let customIncarnaIcon = incarnaOptions[2] !== undefined ? incarnaOptions[2] : "incarna";
    switch (incarnaAction) {
      case "move": {
        // "any" has no brace token ({range-any} is the any-element icon), so
        // that one arrow is written by hand.
        const moveArrow = `{range-${incarnaRangeOrToken}}`;
        growthIcons =
          '<cell-icons class="stack incarna-move">' +
          `<icon-row>{incarna-${customIncarnaIcon}}</icon-row>` +
          moveArrow +
          "</cell-icons>";
        break;
      }
      case "empower":
        growthIcons = "{empower-incarna}";
        break;
      case "add-move":
        growthIcons =
          '<cell-icons class="stack incarna-add-move"><icon-row class="upper">+{backslash}{move-arrow}</icon-row><icon-row class="lower"><icon class="incarna add-move ' +
          customIncarnaIcon +
          '"></icon><icon class="' +
          incarnaRangeOrToken +
          ' with-your"></icon></icon-row></cell-icons>';
        break;
      case "replace":
        growthIcons =
          `<cell-icons class="stack incarna-replace"><icon class="incarna with-incarna ${customIncarnaIcon}">` +
          `{no-${incarnaRangeOrToken}}</icon>` +
          `</cell-icons>`;
        break;
      case "add-token":
        growthIcons =
          '<cell-icons class="stack incarna-add-token"><icon-row class="upper">+<icon class="add-token ' +
          incarnaRangeOrToken +
          '"></icon></icon-row><icon-row class="lower"><icon class="incarna ' +
          customIncarnaIcon +
          '"></icon></icon-row></cell-icons>';
        break;
      default:
    }
    if (DEBUG) {
      console.log("sending this to IconName: " + growthAction);
    }
    growthText = IconName(growthAction);
    return [growthIcons, growthText];
  },
  "move-presence"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    const moveOptions = _splitOptions(matches[1]);
    let moveRange = moveOptions[0];
    let moveText = IconName(`growth-${growthAction}`);
    // {range-N} takes non-numeric ranges too (the expander's range-icon path),
    // so moveRange goes in raw.
    // The pieces being moved sit in one <icon-row class="tokens"> above the
    // arrow, whether one presence, several, or presence + token.
    let movedPieces = "{presence}";
    if (moveOptions[1] && !isNaN(moveOptions[1])) {
      // Move X presence together
      movedPieces = "{presence}".repeat(moveOptions[1]);
    } else if (moveOptions[1]) {
      // Move presence + token together
      movedPieces = `{presence}<icon class="${moveOptions[1]} token"></icon>`;
    }
    const moveIcons =
      `<cell-icons class="stack move-presence">` +
      `<icon-row class="tokens">${movedPieces}</icon-row>` +
      `{range-${moveRange}}</cell-icons>`;

    growthIcons = moveIcons;
    growthText = moveText;
    return [growthIcons, growthText];
  },
  "gain-element"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    const elementOptions = _splitOptions(matches[1]);
    const gainedElement = elementOptions[0];
    //Check if they want 2 elements (multiple of the same element, and OR between multiple elements are implemented. AND is not)
    if (elementOptions.length > 1) {
      //Check if they want multiples of the same element or a choice of elements by looking for a numeral
      if (isNaN(elementOptions[1]) && elementOptions.at(-1) !== "and") {
        //No numeral - user wants different elements. For example gain-element(water,fire)

        //Icons
        let elementIcons = "<gain class='or'>";
        for (let i = 0; i < elementOptions.length; i++) {
          elementIcons += `<icon class='element ${elementOptions[i]}'></icon>`;
          if (i < elementOptions.length - 1) {
            elementIcons += "{backslash}";
          }
        }
        elementIcons += "</gain>";
        growthIcons = elementIcons;
      } else {
        // Gain multiple of the same element or gain multiple different elements (all of them, not or)

        let numLocs;
        // Text
        if (elementOptions.at(-1) === "and") {
          // gain multiple different elements
          numLocs = elementOptions.length - 1;
        } else {
          // gain multiple of the same element
          numLocs = elementOptions[1];
        }

        // Icons
        let rad_size = 20 + 5 * (numLocs - 2); // this expands slightly as more icons are used
        let elementIcons = "";
        const positions = _ellipseIconPositions(numLocs, rad_size, 1.3, 0.8, -Math.PI / 12);
        for (let i = 0; i < numLocs; i++) {
          let element_loc = `style='transform: translateY(${positions[i].y}px) translateX(${positions[i].x}px)'`;
          let cur_element = elementOptions.at(-1) === "and" ? elementOptions[i] : elementOptions[0];
          elementIcons += `<icon-multi-element><icon class='element ${cur_element}'
              ${element_loc}
              ></icon></icon-multi-element>`;
        }

        growthIcons = `<gain>${elementIcons}</gain>`;
      }
    } else {
      growthIcons = `<gain><icon class='element ${gainedElement}'></icon></gain>`;
    }
    growthText = IconName(growthAction);
    return [growthIcons, growthText];
  },
  "blank"(growthAction) {
    let blankMatches = _outerParenRegex.exec(growthAction);
    let blankWidth = 75;
    if (blankMatches) {
      let blankOptions = blankMatches[1].trim();
      if (!isNaN(blankOptions)) {
        blankWidth = blankOptions;
      }
    }
    return [`<cell-icons class="custom" style='max-width:${blankWidth}px;'></cell-icons>`, ""];
  },
  // conditional(icon1,icon2,text) — icon1 ?= icon2. There is no stock wording
  // for a condition, so the text is required; commas in it are kept.
  "conditional"(growthAction, growthActionType, ctx) {
    const [icon1, icon2, ...textParts] = _splitOptions(ctx.options || "");
    const conditionalText = textParts.join(", ");
    if (!icon1 || !icon2 || !conditionalText) {
      throw new Error("conditional needs two icons and text, ie. conditional(fire,energy,My text)");
    }
    return [
      `<cell-icons class="conditional"><icon-row class="conditional">{${icon1}}<span class="non-icon">?<span class="equals">=</span></span>{${icon2}}</icon-row></cell-icons>`,
      conditionalText,
    ];
  },
  "custom": _renderCustom,
  "custom-wide": _renderCustom,
  "add-token"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    let tokenOptions = _splitOptions(matches[1]);
    let range = tokenOptions[0];
    let token = tokenOptions[1];
    let tokenNum = tokenOptions[2];
    if (isNaN(range) && range !== "any") {
      // error handling if no range is input
      if (DEBUG) {
        console.log("no range input, setting to 0");
      }
      range = 0;
      token = tokenOptions[0];
      tokenNum = tokenOptions[1];
    }
    let tokenRange = "";
    if (range !== "any") {
      tokenRange = `{range-${range}}`;
      if (DEBUG) {
        console.log("token range isn't any");
      }
    }
    let tokenReqOpen = `<cell-icons class="stack add-token">`;
    let tokenReqClose = "</cell-icons>";
    let tokenIcons = "";
    let tokenConditional = "";
    let operator = tokenOptions.at(-1);
    let iconNameVars = range;
    if (!tokenNum) {
      tokenIcons = `+{${token}}`;
      iconNameVars += `,${"and"},${token}`;
    } else if (!isNaN(tokenNum)) {
      // multiple of the same token
      tokenIcons += "+";
      if (tokenNum > 3) {
        tokenIcons += tokenNum + `{${token}}`;
      } else {
        for (let i = 0; i < tokenNum; i++) {
          tokenIcons += `{${token}}`;
        }
      }
      iconNameVars += `,${"and"},${token},${tokenNum}`;
    } else if (operator === "and" || operator === "or") {
      // two or more different tokens
      const operator = tokenOptions.at(-1);
      tokenIcons += `+{${token}}`;
      if (operator === "and" || operator === "or") {
        for (let i = 2; i < tokenOptions.length - 1; i++) {
          tokenIcons += operator === "or" ? "/" : "";
          tokenIcons += `{${tokenOptions[i]}}`;
        }
      }
      iconNameVars += `,${operator},${tokenOptions.slice(1, -1)}`;
    } else {
      // conditional
      tokenIcons = `+{${token}}`;
      let condition = tokenNum.toLowerCase();
      if (terrainSingle.has(condition)) {
        tokenConditional = `<presence-req><icon class="${condition} terrain-single"></icon></presence-req>`;
      } else if (terrainDouble.has(condition)) {
        tokenConditional = `<presence-req><icon class="${condition} terrain-double"></icon></presence-req>`;
      } else if (terrainNoIcons.has(condition)) {
        //coastal,inland,invaders
        tokenConditional = `<presence-req><span class="non-icon">${condition}</span></presence-req>`;
      } else {
        //a land with a particular token
        tokenConditional = `<presence-req><icon class="your-land add-token"><icon class="${condition}"></icon></icon></presence-req>`;
      }
      operator = "conditional";
      iconNameVars += `,${operator},${token},${condition}`;
    }
    growthIcons =
      tokenReqOpen +
      '<icon-row class="tokens">' +
      tokenIcons +
      "</icon-row>" +
      tokenConditional +
      tokenRange +
      tokenReqClose;
    growthText = IconName(`add-token(${iconNameVars})`);
    return [growthIcons, growthText];
  },
  "replace"(growthAction) {
    let replaceIcons = "";
    let iconNameVars = "0";
    const matches = _innerParenRegex.exec(growthAction);
    let replaceOptions = _splitOptions(matches[1]);
    let range = replaceOptions[0];
    let x_is_num = !isNaN(replaceOptions[0]);

    let shift = 0;
    if (x_is_num) {
      iconNameVars = replaceOptions[0];
      shift += 1;
    }
    iconNameVars += "," + replaceOptions[shift] + "," + replaceOptions[shift + 1];
    if (x_is_num) {
      // Ranged replace
      replaceIcons = `<cell-icons class="stack replace"><icon-row class="replace">
          {no-${replaceOptions[shift]}}
          &#9658;{${replaceOptions[shift + 1]}}
          </icon-row>
          {range-${range}}
          </cell-icons>`;
    } else {
      // Local replace
      replaceIcons = `<cell-icons class="stack replace"><icon-row class="replace">
          {no-${replaceOptions[shift]}}
          &#9658;{${replaceOptions[shift + 1]}}
          </icon-row></cell-icons>`;
    }
    return [replaceIcons, IconName(`replace(${iconNameVars})`)];
  },
  "destroy-presence"(growthAction) {
    const matches = _innerParenRegex.exec(growthAction);
    let destroyOptions = _splitOptions(matches[1]);
    let num = destroyOptions[0] || 1;
    let destroyIcons = "";
    for (let i = 0; i < num; i++) {
      destroyIcons += "{destroyed-presence}";
    }
    destroyIcons = `<icon-row class="destroy">${destroyIcons}</icon-row>`;
    return [destroyIcons, IconName(growthAction)];
  },
  "ignore-range"(growthAction, growthActionType) {
    return ["{ignorerange}", IconName(growthActionType)]; //avoiding the hyphen
  },
};

// Shared by the "gain-energy" and "fear" growth actions, which differ only in the
// tag names wrapping the flat and scaling (per-X) icons. Options are, in order:
// an optional flat amount (0 = none), optionally "text" followed by custom text,
// then an optional scaling entity and scaling amount.
// resource is the badge art class: "energy" or "fear".
function getScalingGainTextAndIcons(optionsString, resource, iconNamePrefix) {
  const options = _splitOptions(optionsString);
  let manyIconOpen = "";
  let manyIconClose = "";
  if (isNaN(options[0]) || options.length !== 1) {
    manyIconOpen = '<cell-icons class="combo">';
    manyIconClose = "</cell-icons>";
  }
  let gainIcons = "";
  let x_is_num = !isNaN(options[0]);
  let x_is_zero = Number(options[0]) === 0; // options are strings, so compare numerically
  let x_is_text = options[0] === "text";
  let x_is_flat = x_is_num && !x_is_zero;
  let y_is_text = options[1] !== undefined ? options[1] === "text" : false;
  let has_custom_text = x_is_text || y_is_text;
  let custom_text = "";
  if (has_custom_text) {
    custom_text += y_is_text ? options[2] : options[1];
  }

  let shift = 0;
  shift += x_is_num ? 1 : 0;
  shift += has_custom_text ? 2 : 0;
  let flatValue = options[0];
  let scaling_entity = options[shift];
  let scaling_value = options[shift + 1] !== undefined ? options[shift + 1] : 1;
  if (!isNaN(scaling_entity)) {
    scaling_value = scaling_entity;
    scaling_entity = undefined;
  }
  const customScalingIcon =
    scaling_entity !== undefined
      ? "{" + scaling_entity + "}"
      : "<div class='custom-scaling'></div>";

  let iconNamevars = "0";
  // Flat gain
  if (x_is_flat) {
    gainIcons = `<badge class="${resource}"><value>${flatValue}</value></badge>`;
    iconNamevars = flatValue + "";
  }

  // Scaling gain
  if (scaling_entity || has_custom_text) {
    let gainBadge = `<badge class="${resource} per"><value>${scaling_value}</value></badge>`;
    gainIcons += `<ring-icon class="per ${resource}">${gainBadge}${customScalingIcon}</ring-icon>`;
    iconNamevars += "," + scaling_value + "," + scaling_entity;
    iconNamevars += has_custom_text ? "," + custom_text : "";
  }
  return [manyIconOpen + gainIcons + manyIconClose, IconName(`${iconNamePrefix}(${iconNamevars})`)];
}

// Shared by take-power-card and gain-power-card, which differ only in the
// icon class taken from the action type.
function _renderGainPowerCard(growthAction, growthActionType) {
  let growthIcons, growthText;
  const matches = _innerParenRegex.exec(growthAction);
  let gainPowerCardIcon = `{${growthActionType}}`;
  if (matches) {
    let gainPowerCardOptions = _splitOptions(matches[1]);
    let gainPowerCardType = gainPowerCardOptions[0] || "";
    let gainPCModifierIcon = gainPowerCardOptions[2];
    // Each modifier is a nested <icon> riding the card art: the shared
    // gain-card-modifier class carries size/shadow/colour, modifier-left /
    // modifier-right carry the position. The type gem (minor/major) sits on
    // the left; the optional third option (e.g. noforget) sits on the right.
    gainPowerCardIcon = `<icon class='${growthActionType}'>
                            <icon class='${gainPowerCardType.toLowerCase()} gain-card-modifier modifier-left'></icon>`;
    if (gainPCModifierIcon) {
      gainPowerCardIcon += `<icon class='${gainPCModifierIcon.toLowerCase()} gain-card-modifier modifier-right'></icon>`;
    }
    gainPowerCardIcon += `</icon>`;
  }
  growthIcons = gainPowerCardIcon;
  growthText = IconName(growthAction);
  return [growthIcons, growthText];
}

// Shared by push and gather. Emits one <piece-move> scene: a land, the moved
// pieces in an <icon-row class="pieces">, and — for terrain compositions
// only — a separate half-arrow. The default land is the canonical Spirit
// Island scene art (icon.land-push / icon.land-gather, arrow baked in);
// token/board conditions overlay the land inside it.
function _renderPushGather(growthAction, growthActionType) {
  const matches = _innerParenRegex.exec(growthAction);

  const moveOptions = _splitOptions(matches[1]);
  const moveTarget = isNaN(moveOptions[0]) ? moveOptions[0] : moveOptions[1];
  const moveRange = isNaN(moveOptions[0]) ? 0 : moveOptions[0];
  const moveClass = moveRange > 0 ? "stack push-gather with-range" : "stack push-gather";
  const rangeHTML = moveRange > 0 ? `{range-${moveRange}}` : ``;
  const shift = moveRange > 0 ? 1 : 0;

  let moveCondition;
  let iconNum = 1;
  let landHTML = `<icon class="land-${growthActionType}"></icon>`;
  if (moveOptions[1 + shift]) {
    moveCondition = moveOptions[1 + shift];
    if (!isNaN(moveCondition)) {
      iconNum = moveCondition;
      moveCondition = ``;
    } else if (terrainDouble.has(moveCondition)) {
      landHTML = `<icon class="${moveCondition} terrain-double">{${growthActionType}-arrow}</icon>`;
    } else if (terrainSingle.has(moveCondition)) {
      landHTML = `<icon class="${moveCondition} terrain-single">{${growthActionType}-arrow}</icon>`;
    } else {
      landHTML = `<icon class="land-${growthActionType}">{${moveCondition}}</icon>`;
    }
    if (moveOptions[2 + shift]) {
      iconNum = moveOptions[2 + shift];
    }
  }

  let piecesHTML = `{${moveTarget}}`;
  if (moveTarget.includes("/")) {
    // "Or" targets, joined by the backslash icon
    piecesHTML = moveTarget
      .split("/")
      .map((target) => `{${target}}`)
      .join("{backslash}");
  } else if (iconNum > 1) {
    piecesHTML = `{${moveTarget}}`.repeat(iconNum);
  }

  const growthIcons =
    `<cell-icons class="${moveClass}">` +
    `<piece-move class="${growthActionType}">${landHTML}` +
    `<icon-row class="pieces">${piecesHTML}</icon-row></piece-move>` +
    `${rangeHTML}</cell-icons>`;
  const growthText = IconName(
    `${growthActionType}(${moveRange},${moveTarget},${moveCondition},${iconNum})`
  );
  return [growthIcons, growthText];
}

// Positions for numLocs icons arranged around an ellipse, shared by the
// gain-element and element-marker renderers. xScale/yScale stretch the circle
// and theta rotates it; the defaults reproduce a plain circle bit-for-bit.
// (A third, differently-tuned copy of this math lives in the presence-node
// code — unify deliberately if ever touched.)
function _ellipseIconPositions(numLocs, radSize, xScale = 1, yScale = 1, theta = 0) {
  const positions = [];
  for (let i = 0; i < numLocs; i++) {
    const pos_angle = (i * 2 * Math.PI) / numLocs - Math.PI * (1 - 1 / 6);
    const x_loc = xScale * radSize * Math.cos(pos_angle);
    const y_loc = yScale * radSize * Math.sin(pos_angle);
    const x = Math.cos(theta) * x_loc + Math.sin(theta) * y_loc;
    const y = -Math.sin(theta) * x_loc + Math.cos(theta) * y_loc;
    positions.push({ x, y });
  }
  return positions;
}

// Shared by lose-range and gain-range; a negative gain-range also renders as a loss.
function _renderGainLoseRange(growthAction, growthActionType) {
  let growthIcons;
  const matches = _innerParenRegex.exec(growthAction);
  let rangeOptions = _splitOptions(matches[1]);
  let range = rangeOptions[0];
  if (range < 0 || growthActionType.includes("lose")) {
    growthIcons = `<cell-icons class="stack gain-range">{lose-range-${Math.abs(
      range
    )}}</cell-icons>`;
  } else {
    growthIcons = `<cell-icons class="stack gain-range">{gain-range-${range}}</cell-icons>`;
  }
  return [growthIcons, IconName(`growth-${growthAction}`)];
}

// Shared by custom and custom-wide, which differ only in the wide-growth class.
function _renderCustom(growthAction, growthActionType) {
  const matches = _outerParenRegex.exec(growthAction);
  let customOptions = _splitOptions(matches[1]);
  let customIcon = customOptions[1];
  let customText = customOptions[0];
  let isWide = growthActionType === "custom-wide" ? " wide" : "";
  let listIcons = "";
  if (customIcon) {
    if (customIcon === "text") {
      customIcon = "<span class='non-icon'>" + customOptions[2] + "</span>";
    } else {
      for (let i = 1; i < customOptions.length; i++) {
        listIcons += `{${customOptions[i]}}`;
      }
      customIcon = listIcons;
    }
  } else {
    customIcon = "<div class='custom-scaling'></div>";
  }
  return [`<cell-icons class='custom${isWide}'>${customIcon}</cell-icons>`, customText];
}

// Parsed shape of an add-presence action, shared by the two renderers that need
// it: _renderAddPresence below (icons) and IconName's "add-presence" case
// (subtext, in nine languages). Those two used to re-derive mode selection and
// option slotting independently, in two dialects that had drifted apart, so
// every new option had to be written twice in two different shapes.
//
// This owns *structure* only — which mode the action is in, and which option
// means what. Each side still owns its own presentation, because the two
// legitimately differ: the icons normalize sand/sands and wetlands/wetland, the
// text rewrites "presence" to "your-presence", and the same joiner renders as
// "&" in icons but " & " in text.
//
// Takes the already-split, already-trimmed option array, NOT the action string,
// and returns a descriptor — so callers hold `presenceOptions` as an object with
// named fields rather than as a bare array indexed by position. IconName splits
// its own options slightly differently from _splitOptions (it prefers ';' when
// the string contains one), and passing the array in keeps that difference where
// it has always been.
//
// The grammar: add-presence(range, ...rest), where the literals "text", "token"
// and "relative" in the second slot each select a mode and anything else is a
// list of land requirements. A token form may carry land requirements too, in
// the slots after its and/or — add-presence(any,token,beasts,or,ocean).
function _parseAddPresence(options) {
  const parsed = {
    range: options[0], // a number, "any", or an element name (scaling range)
    isAnyRange: options[0] === "any",
  };

  if (options.length < 2) {
    parsed.mode = parsed.isAnyRange ? "any" : "plain";
    return parsed;
  }

  switch (options[1]) {
    case "text":
      parsed.mode = "text";
      parsed.text = options[2] || "";
      // Trailing icon names. The legacy test is on options[3] being truthy, so
      // a trailing empty option means "no icons" rather than one blank one.
      parsed.textIcons = options[3] ? options.slice(3) : [];
      return parsed;
    case "token":
      parsed.mode = "token";
      parsed.token = options[2];
      parsed.tokenJoin = options[3]; // "and" | "or" | "instead", matched case-sensitively as ever
      // Without a join word both renderers used to fall off the end of their
      // switch, leaving the icons an empty <presence-req> and the text side to
      // die on `localize[lang]` with an undefined `localize` — an error cell
      // with a TypeError behind it and no hint as to the cause. Say so instead.
      if (!["and", "or", "instead"].includes(parsed.tokenJoin)) {
        throw new Error(
          "add-presence token needs 'and' or 'or' after it, e.g. add-presence(1,token,beasts,and)"
        );
      }
      // Land requirements after the join word. Only the and/or forms take them:
      // "instead" is legacy and superseded by add-token(...). Before this was
      // read, every option past the join word was discarded by both renderers,
      // so nothing that used to render can be reinterpreted by it.
      Object.assign(
        parsed,
        _parseAddPresenceReqs(
          options,
          parsed.tokenJoin === "and" || parsed.tokenJoin === "or" ? 4 : options.length
        )
      );
      return parsed;
    case "relative":
      parsed.mode = "relative";
      parsed.anchor = options[2];
      // Land requirements after the anchor, exactly as the token form takes
      // them after its join word. Everything past the anchor used to be
      // discarded by both renderers, so no file that renders today changes.
      Object.assign(parsed, _parseAddPresenceReqs(options, 3));
      return parsed;
  }

  parsed.mode = "reqs";
  Object.assign(parsed, _parseAddPresenceReqs(options, 1));
  return parsed;
}

// One land-requirement list: every option from `start` up to an "or"/"and"
// terminator (which may be absent), plus how those requirements get joined.
// Shared by the bare requirement form (start 1) and the token form (start 4) so
// the two agree on terminators, joiners and the thresholds below.
//
// The thresholds are expressed against the number of option slots the list was
// given rather than the raw option count, which is what makes them portable to
// a start other than 1 while leaving the start-1 behavior bit-for-bit unchanged.
function _parseAddPresenceReqs(options, start) {
  const reqs = [];
  for (let i = start; i < options.length; i++) {
    const lowered = options[i].toLowerCase();
    if (lowered === "or" || lowered === "and") {
      break;
    }
    reqs.push(options[i]);
  }

  // Negated requirements are moved to the end, keeping their order among
  // themselves and among the positives. Position is what distinguishes the two
  // in the subtext: a run of negations states "without" once and then just
  // names the rest, which reads identically to a bare positive, so
  // (no-blight, disease) and (no-blight, no-disease) would both come out as
  // "Land without Blight and Disease". Grouping the negations last makes the
  // first of them the boundary — everything before it is required, everything
  // from it on is forbidden — giving "Land with Disease and no Blight" for the
  // mixed list. Sorted here rather than in either renderer so the icons and the
  // subtext are driven by one array and cannot end up in different orders. The
  // test matches the subtext renderer's own, which is case-sensitive on the
  // raw option.
  const isNegated = (req) => req.startsWith("no-");
  const orderedReqs = reqs.filter((req) => !isNegated(req)).concat(reqs.filter(isNegated));

  const reqSlots = options.length - start;
  const operatorWord = options.at(-1);
  return {
    reqs: orderedReqs,
    reqSlots,
    operatorWord,
    isOr: operatorWord.toLowerCase() === "or",
    // Three or more requirements are joined by a symbol ("/", "&"), two by the
    // spelled-out word. Historical rule, kept as-is: it keys off the slot count,
    // so it only lines up when an "or"/"and" terminator was supplied.
    symbolic: reqSlots > 3,
    // How many joiners the icon side emits. It has always appended one *after*
    // requirement i while i < reqSlots - 2, which comes up one short when the
    // terminator is missing; the text side puts one *before* every requirement
    // after the first. The two agree on every well-formed action, and this is not
    // the place to change what a malformed one renders — so both rules are kept.
    iconJoinerCount: reqSlots - 2,
  };
}

// The icons for one land-requirement list, without the <presence-req> wrapper.
// A 3+ 'or' list joins with the backslash icon (the text side keeps "/");
// the 3+ 'and' list stays a text "&".
function _addPresenceReqsIcons(presenceOptions) {
  const operator = presenceOptions.symbolic
    ? presenceOptions.isOr
      ? "{backslash}"
      : "&"
    : " " + IconName(presenceOptions.operatorWord) + " ";

  let reqsIcons = "";
  presenceOptions.reqs.forEach((rawReq, i) => {
    // Check for common typos
    let presenceReq = rawReq.toLowerCase();
    presenceReq = presenceReq.includes("sands")
      ? presenceReq
      : presenceReq.replace("sand", "sands");
    presenceReq = presenceReq.replace("wetlands", "wetland");

    // Icons
    switch (presenceReq) {
      case "inland":
      case "coastal":
      case "invaders":
        reqsIcons +=
          presenceOptions.reqSlots < 2
            ? "<span class='non-icon'>" + presenceReq.toUpperCase() + "</span>" // This do-nothing Icon just creates 50px of height to make everything line up. Other ideas?
            : "<span class='non-icon small'>" + presenceReq.toUpperCase() + "</span>";
        break;
      case "no-own-presence":
        reqsIcons += "{no-presence}";
        break;
      default:
        reqsIcons += "{" + presenceReq + "}";
    }

    if (i < presenceOptions.iconJoinerCount) {
      reqsIcons += operator;
    }
  });
  return reqsIcons;
}

// add-presence; also delegated to by the legacy add-presence-custom renderer.
//
// Emits the consolidated growth-cell vocabulary (see "Growth vocabulary
// consolidation" in renderer-css-improvement-plan.md): one <cell-icons> wrapper
// whose classes carry the mode, <icon-row class="plus"> for the "+presence"
// line, <presence-req> rows, and a bare {range-N}. An "any" range emits no
// range element at all — absence is the signal, there is no spacer element.
function _renderAddPresence(growthAction) {
  const matches = _outerParenRegex.exec(growthAction);
  if (!matches) {
    throw new Error("add-presence requires options, e.g. add-presence(1)");
  }
  const presenceOptions = _parseAddPresence(_splitOptions(matches[1]));

  // Extra icons share the "+{presence}" line rather than starting a row of
  // their own, so a land requirement costs no height (the token 'and' form).
  const plusRow = (extra = "") => `<icon-row class="plus">+{presence}${extra}</icon-row>`;
  const rangeHTML = presenceOptions.isAnyRange ? "" : `{range-${presenceOptions.range}}`;
  // The land the presence/token goes in, on a row of its own.
  const landRow = () =>
    presenceOptions.reqs.length
      ? `<presence-req>${_addPresenceReqsIcons(presenceOptions)}</presence-req>`
      : "";

  // The forms that accept land requirements need a row the older layouts never
  // had. Flag the wrapper so CSS can make room without touching the forms that
  // came before. The 'or' and 'relative' variants are flagged separately
  // because each is a different height.
  const hasLandRow =
    (presenceOptions.mode === "token" || presenceOptions.mode === "relative") &&
    presenceOptions.reqs.length > 0;

  let artClasses;
  let innerHTML;
  switch (presenceOptions.mode) {
    case "plain":
      // The bare add-presence(N) form: base cell-icons geometry, no mode class.
      artClasses = "";
      innerHTML = plusRow() + rangeHTML;
      break;
    case "any":
      // add-presence(any): base geometry too — the absent range element is
      // what distinguishes it, not a class.
      artClasses = "";
      innerHTML = plusRow();
      break;
    case "text": {
      // Custom text presence addition. With no trailing icons the
      // <presence-req> is empty on purpose: a min-height rule on the .text
      // form reserves the row the icons would have taken, keeping the cell
      // aligned with its neighbours.
      artClasses = "req text";
      const textIcons = presenceOptions.textIcons.length
        ? `<icon-row>${presenceOptions.textIcons.map((icon) => `{${icon}}`).join("")}</icon-row>`
        : "";
      innerHTML = plusRow() + `<presence-req>${textIcons}</presence-req>` + rangeHTML;
      break;
    }
    case "token":
      switch (presenceOptions.tokenJoin) {
        case "and":
          if (hasLandRow) {
            // "+{presence}{beasts}" on one line, so the land requirement below
            // costs no extra height: without this the token has a row of its
            // own and the cell is four rows tall. The bare 'and' form keeps
            // its original two-row layout.
            artClasses = "req with-land";
            innerHTML =
              plusRow(`<icon class='${presenceOptions.token} add-token'></icon>`) +
              landRow() +
              rangeHTML;
          } else {
            artClasses = "req";
            innerHTML =
              plusRow() +
              `<presence-req><span class='plus-text'>+ </span>` +
              `<icon class='${presenceOptions.token} add-token'></icon></presence-req>` +
              rangeHTML;
          }
          break;
        case "or":
          // Presence or token on one line, inside its own row.
          artClasses = hasLandRow ? "req with-land with-land-or" : "req";
          innerHTML =
            `<icon-row class="or">${plusRow()}{backslash}{${presenceOptions.token}}</icon-row>` +
            landRow() +
            rangeHTML;
          break;
        case "instead":
          // Legacy: superseded by the add-token(...) action. Kept so old
          // hand-written files render; not worth further icon work.
          artClasses = "req";
          innerHTML = plusRow() + "<presence-req></presence-req>" + rangeHTML;
          break;
      }
      break;
    case "relative":
      // <icon-row class="relative"> is display:flex, so the anchor and the
      // range share one line. That leaves room for the land requirement to
      // take a row of its own between the presence and them, rather than
      // riding the presence line the way the token form has to.
      artClasses = hasLandRow ? "req with-land with-land-relative" : "req";
      innerHTML =
        plusRow() +
        landRow() +
        `<icon-row class="relative"><presence-req>{${presenceOptions.anchor.toLowerCase()}}</presence-req>${rangeHTML}</icon-row>`;
      break;
    default:
      // An OR or an AND land requirement on the presence itself.
      artClasses = "req";
      innerHTML =
        plusRow() +
        `<presence-req>${_addPresenceReqsIcons(presenceOptions)}</presence-req>` +
        rangeHTML;
  }

  const classAttr = artClasses ? `add-presence ${artClasses}` : "add-presence";
  const growthIcons = `<cell-icons class="${classAttr}">${innerHTML}</cell-icons>`;
  return [growthIcons, IconName(growthAction)];
}

function buildPresenceTracks() {
  // First build the energy track, then make decisions on plays track
  let { energyHTML, playsNoFirstFlag } = parseEnergyTrackValues();
  let cardPlayHTML = parseCardPlayTrackValues(playsNoFirstFlag);
  if (DEBUG) {
    console.log("BUILDING PRESENCE TRACKS");
  }
  const board = document.querySelectorAll("board")[0];
  const presenceTable = board.getElementsByTagName("presence-tracks")[0];

  // Allow custom heading name
  let customNameText = presenceTable.getAttribute("customname")
    ? ` customName="${presenceTable.getAttribute("customname")}"`
    : "";

  // Enable additional presence tracks
  const additionalTracks = Array.from(document.getElementsByTagName("additional-track"));
  let additionalTrackHTML = "";
  additionalTracks.forEach((additionalTrack, i) => {
    additionalTrackHTML += parseAdditionalTrackTags(additionalTrack, i);
  });

  presenceTable.innerHTML =
    `<presence-title><section-title${customNameText}>Presence</section-title></presence-title>` +
    "<table id='presence-table'><tbody>" +
    energyHTML +
    cardPlayHTML +
    additionalTrackHTML +
    "</tbody></table>";

  //detect combined-banners
  const combinedBanner = presenceTable.getAttribute("banner");
  if (combinedBanner && combinedBanner !== "null") {
    // Prepare banner
    if (DEBUG) {
      console.log("preparing combined banner");
    }
    if (DEBUG) {
      console.log(combinedBanner);
    }
    if (combinedBanner) {
      createTrackBannerArt(combinedBanner, presenceTable, "combined");
    }
    presenceTable.removeAttribute("banner");
  }

  //Allow for Notes
  const presenceNote = presenceTable.getAttribute("note");
  presenceTable.removeAttribute("note");
  if (presenceNote) {
    const note = document.createElement("presence-note");
    const title = presenceTable.querySelectorAll("section-title")[0];
    title.classList.add("has-note");
    note.innerHTML = presenceNote;
    title.after(note);
  }
  const presenceBottom = document.createElement("presence-bottom");
  presenceTable.appendChild(presenceBottom);
}

// Builds the <track-banner-art> element for one track. Where it then goes
// differs: the presence tracks park theirs on <board> and addTrackBanners moves
// and measures them, while a growth presence-track() nests its own.
//
// The art is an <img> stretched to the box's width and to banner-v-scale in
// height, not a CSS background: the image export (dom-to-image-more) rewrites
// every element's `background` shorthand, and in some browsers that drops
// background-size — the banner then came out at the upload's natural size,
// oversized and cut off, in the download only.
function makeTrackBannerArt(banner, trackTemplate, className) {
  const newTrackBanner = document.createElement("track-banner-art");
  newTrackBanner.classList.add(className);
  let bannerScale = trackTemplate ? trackTemplate.getAttribute("banner-v-scale") : "";
  if (!bannerScale) {
    bannerScale = "100";
  }
  if (bannerScale.at(-1) !== "%") {
    bannerScale = bannerScale + "px";
  }
  const bannerImage = document.createElement("img");
  bannerImage.setAttribute("src", banner);
  bannerImage.setAttribute("alt", "");
  // An unparseable scale is dropped here and the stylesheet's 100% applies.
  bannerImage.style.height = bannerScale;
  newTrackBanner.appendChild(bannerImage);
  return newTrackBanner;
}

function createTrackBannerArt(banner, trackTemplate, type, i = "") {
  const board = document.querySelectorAll("board")[0];
  board.appendChild(makeTrackBannerArt(banner, trackTemplate, `${type}-track${i}`));
}

function parseEnergyTrackValues() {
  const board = document.querySelectorAll("board")[0];
  const energyTrackTemplate = board.getElementsByTagName("energy-track")[0];
  const energyValues = energyTrackTemplate.getAttribute("values");
  const energyOptions = energyValues.split(",");

  // Prepare banner
  const energyBanner = energyTrackTemplate.getAttribute("banner");
  if (energyBanner) {
    createTrackBannerArt(energyBanner, energyTrackTemplate, "energy");
  }

  let energyHTML = "<tr id='energy-track'>";

  // This can be scaled to move the first presence icon.
  energyHTML += "<td class='spacer'></td>";
  const isMiddleRowNode = (text) => text.startsWith("middle") || text.startsWith("bonus");
  // The card-play track keeps its starting node unless the energy track opens
  // with a run of two or more middle-row nodes (Wounded Waters) — then the
  // first middle node is the board's only starting node. A single opening
  // middle node (Hearth Vigil) or a middle node later in the track changes
  // nothing on the plays track.
  const playsNoFirstFlag =
    energyOptions.length > 1 &&
    isMiddleRowNode(energyOptions[0]) &&
    isMiddleRowNode(energyOptions[1]);
  let firstIsMiddle = false;
  let isFirst = false;
  for (let i = 0; i < energyOptions.length; i++) {
    // option allows for placing presence track icons in the "middle row"
    let nodeText = energyOptions[i];
    let isMiddle = "";
    let addRing = true;
    const regExpOuterParentheses = /\(\s*(.+)\s*\)/;
    if (i === 0 || (firstIsMiddle && !isMiddleRowNode(nodeText))) {
      isFirst = true;
    }
    firstIsMiddle = false;
    if (isMiddleRowNode(nodeText)) {
      if (DEBUG) {
        console.log("found a middle node: " + nodeText);
      }
      let nodeClass = "middle";
      if (nodeText.startsWith("bonus")) {
        if (DEBUG) {
          console.log("adding bonus text");
        }
        nodeClass += " bonus";
      }
      nodeText = regExpOuterParentheses.exec(nodeText)[1];
      isMiddle = ` rowspan="2" class="${nodeClass}"`;
      if (i === 0) {
        firstIsMiddle = true;
      }
      addRing = false;
    }

    energyHTML +=
      "<td" +
      isMiddle +
      ">" +
      getPresenceNodeHtml(nodeText, isFirst, i, "energy", addRing) +
      "</td>";
    isFirst = false;
  }
  energyHTML += "</tr>";
  board.getElementsByTagName("energy-track")[0].removeAttribute("values");
  if (DEBUG) {
    console.log(energyHTML);
  }
  return { energyHTML: energyHTML, playsNoFirstFlag: playsNoFirstFlag };
}

function parseCardPlayTrackValues(playsNoFirstFlag = false) {
  const board = document.querySelectorAll("board")[0];
  const playsTrackTemplate = board.getElementsByTagName("card-play-track")[0];
  const cardPlayValues = playsTrackTemplate.getAttribute("values");
  const cardPlayOptions = cardPlayValues.split(",");

  // Prepare banner
  const cardPlayBanner = playsTrackTemplate.getAttribute("banner");
  if (cardPlayBanner) {
    createTrackBannerArt(cardPlayBanner, playsTrackTemplate, "plays");
  }

  let cardPlayHTML = "<tr id='plays-track'>";

  // This can be scaled to move the first presence icon.
  cardPlayHTML += "<td class='spacer'></td>";

  for (let i = 0; i < cardPlayOptions.length; i++) {
    let first = i === 0 && !playsNoFirstFlag ? true : false;
    cardPlayHTML +=
      "<td>" + getPresenceNodeHtml(cardPlayOptions[i], first, i, "card", false) + "</td>";
  }
  cardPlayHTML += "</tr>";
  board.getElementsByTagName("card-play-track")[0].removeAttribute("values");
  return cardPlayHTML;
}

function parseAdditionalTrackTags(additionalTrack, i) {
  const board = document.querySelectorAll("board")[0];
  const additionalTrackValues = additionalTrack.getAttribute("values");
  const additionalTrackOptions = additionalTrackValues.split(",");
  const additionalTrackTemplate = board.getElementsByTagName("card-play-track")[0];

  // Prepare banner
  const additionalTrackBanner = additionalTrackTemplate.getAttribute("banner"); //Use CardPlay banner
  if (additionalTrackBanner) {
    createTrackBannerArt(additionalTrackBanner, additionalTrackTemplate, "additional", i);
  }

  let additionalTrackHTML = `<tr id='additional-track${i}' class='additional-track'>`;

  // This can be scaled to move the first presence icon.
  additionalTrackHTML += "<td class='spacer'></td>";

  for (let i = 0; i < additionalTrackOptions.length; i++) {
    additionalTrackHTML +=
      "<td>" + getPresenceNodeHtml(additionalTrackOptions[i], i === 0, i, "card", false) + "</td>";
  }
  additionalTrackHTML += "</tr>";
  additionalTrack.removeAttribute("values");
  return additionalTrackHTML;
}

// Localize
let Energy = {
  en: "Energy",
  fr: "Energie",
  de: "Energie",
  pl: "Energia",
  ar: "طاقة",
  zh: "能量",
  hu: "Energia",
  ko: `에너지`,
  ja: `エネルギー`,
};
let Turn = {
  en: "Turn",
  fr: "Tour",
  de: "Runde",
  pl: "Rundę",
  ar: "دور",
  zh: "回合",
  hu: "Forduló",
  ko: `차례`,
  ja: `ターン`,
};
let CardPlay = {
  en: "Card Play",
  fr: "Jouer une Carte",
  de: "Karte ausspielen",
  pl: "Zagraj jedną",
  ar: "استخدام البطاقة",
  zh: "卡牌使用",
  hu: "Kártyakijátszás",
  ko: `카드 사용 횟수`,
  ja: `カードプレイ`,
};
let CardPlays = {
  en: "Card Plays",
  fr: "Jouer des Cartes",
  de: "Karten ausspielen",
  pl: "Zagrane Karty",
  ar: "استخدامات البطاقة",
  zh: "卡牌使用次數",
  hu: "Kijátszható kártyák",
  ko: `카드 사용 횟수`,
  ja: `カードプレイ`,
};
let Cost = {
  en: "Cost",
  fr: "Coût",
  de: "Kosten",
  pl: "Koszt",
  ar: "التكلفة",
  zh: "費用",
  hu: "Költség",
  ko: `비용`,
  ja: `コスト`,
};
let landtypeNames = {
  en: {
    "ocean": "Ocean",
    "oceans": "Ocean",
    "mountain": "Mountain",
    "jungle": "Jungle",
    "sand": "Sands",
    "sands": "Sands",
    "wetland": "Wetland",
    "jungle-wetland": "Jungle or Wetland",
    "wetland-jungle": "Jungle or Wetland",
    "jungle-sand": "Jungle or Sands",
    "sand-jungle": "Jungle or Sands",
    "jungle-sands": "Jungle or Sands",
    "sands-jungle": "Jungle or Sands",
    "sand-wetland": "Sands or Wetland",
    "wetland-sand": "Sands or Wetland",
    "sands-wetland": "Sands or Wetland",
    "wetland-sands": "Sands or Wetland",
    "mountain-jungle": "Mountain or Jungle",
    "jungle-mountain": "Mountain or Jungle",
    "mountain-wetland": "Mountain or Wetland",
    "wetland-mountain": "Mountain or Wetland",
    "mountain-sand": "Mountain or Sands",
    "sand-mountain": "Mountain or Sands",
    "mountain-sands": "Mountain or Sands",
    "sands-mountain": "Mountain or Sands",
    "inland": "Inland",
    "coastal": "Coastal",
    "land": "land",
    "invaders": "Invaders",
  },
  fr: {
    "ocean": "océan",
    "oceans": "océans",
    "mountain": "montagne",
    "jungle": "jungle",
    "sand": "désert",
    "sands": "déserts",
    "wetland": "fange",
    "jungle-wetland": "jungle ou fange",
    "wetland-jungle": "fange ou jungle",
    "jungle-sand": "jungle ou désert",
    "sand-jungle": "désert ou jungle",
    "jungle-sands": "jungle ou déserts",
    "sands-jungle": "déserts ou jungle",
    "sand-wetland": "désert ou fange",
    "wetland-sand": "fange ou désert",
    "sands-wetland": "déserts ou fange",
    "wetland-sands": "fange ou déserts",
    "mountain-jungle": "montagne ou jungle",
    "jungle-mountain": "jungle ou montagne",
    "mountain-wetland": "montagne ou fange",
    "wetland-mountain": "fange ou montagne",
    "mountain-sand": "montagne ou désert",
    "sand-mountain": "désert ou montagne",
    "mountain-sands": "montagne ou déserts",
    "sands-mountain": "déserts ou montagne",
    "inland": "Intérieures",
    "coastal": "Côtières",
    "land": "région",
    "invaders": "Envahisseurs",
  },
  de: {
    "ocean": "Ozean",
    "oceans": "Ozeane",
    "mountain": "Berg",
    "jungle": "Dschungel",
    "sand": "Wüste",
    "sands": "Wüste",
    "wetland": "Sumpf",
    "jungle-wetland": "Dschungel oder Sumpf",
    "wetland-jungle": "Dschungel oder Sumpf",
    "jungle-sand": "Dschungel oder Wüste",
    "sand-jungle": "Dschungel oder Wüste",
    "jungle-sands": "Dschungel oder Wüste",
    "sands-jungle": "Dschungel oder Wüste",
    "sand-wetland": "Wüste oder Sumpf",
    "wetland-sand": "Wüste oder Sumpf",
    "sands-wetland": "Wüste oder Sumpf",
    "wetland-sands": "Wüste oder Sumpf",
    "mountain-jungle": "Berg oder Dschungel",
    "jungle-mountain": "Berg oder Dschungel",
    "mountain-wetland": "Berg oder Sumpf",
    "wetland-mountain": "Berg oder Sumpf",
    "mountain-sand": "Berg oder Wüste",
    "sand-mountain": "Berg oder Wüste",
    "mountain-sands": "Berg oder Wüste",
    "sands-mountain": "Berg oder Wüste",
    "inland": "Binnengebiet",
    "coastal": "Küste",
    "land": "gebiet",
    "invaders": "Invasoren",
  },
  pl: {
    "ocean": "Ocean",
    "oceans": "Ocean",
    "mountain": "Góry",
    "jungle": "Dżungla",
    "sand": "Pustynia",
    "sands": "Pustynia",
    "wetland": "Mokradła",
    "jungle-wetland": "Dżungla lub Pustynia",
    "wetland-jungle": "Mokradła lub Dżungla",
    "jungle-sand": "Dżungla lub Pustynia",
    "sand-jungle": "Dżungla lub Pustynia",
    "jungle-sands": "Dżungla lub Pustynia",
    "sands-jungle": "Dżungla lub Pustynia",
    "sand-wetland": "Pustynia lub Mokradła",
    "wetland-sand": "Pustynia lub Mokradła",
    "sands-wetland": "Pustynia lub Mokradła",
    "wetland-sands": "Pustynia lub Mokradła",
    "mountain-jungle": "Góry lub Jungle",
    "jungle-mountain": "Góry lub Jungle",
    "mountain-wetland": "Góry lub Mokradła",
    "wetland-mountain": "Góry lub Mokradła",
    "mountain-sand": "Góry lub Pustynia",
    "sand-mountain": "Góry lub Pustynia",
    "mountain-sands": "Góry lub Pustynia",
    "sands-mountain": "Góry lub Pustynia",
    "inland": "Wewnętrzne",
    "coastal": "Zewnętrzne",
    "land": "kraina",
    "invaders": "Najeźdźcy",
  },
  hu: {
    "ocean": "Óceán",
    "oceans": "Óceán",
    "mountain": "Hegyvidék",
    "jungle": "Őserdő",
    "sand": "Sivatag",
    "sands": "Sivatag",
    "wetland": "Mocsár",
    "jungle-wetland": "Őserdő vagy Mocsár",
    "wetland-jungle": "Őserdő vagy Mocsár",
    "jungle-sand": "Őserdő vagy Sivatag",
    "sand-jungle": "Őserdő vagy Sivatag",
    "jungle-sands": "Őserdő vagy Sivatag",
    "sands-jungle": "Őserdő vagy Sivatag",
    "sand-wetland": "Sivatag vagy Mocsár",
    "wetland-sand": "Sivatag vagy Mocsár",
    "sands-wetland": "Sivatag vagy Mocsár",
    "wetland-sands": "Sivatag vagy Mocsár",
    "mountain-jungle": "Hegyvidék vagy Őserdő",
    "jungle-mountain": "Hegyvidék vagy Őserdő",
    "mountain-wetland": "Hegyvidék vagy Mocsár",
    "wetland-mountain": "Hegyvidék vagy Mocsár",
    "mountain-sand": "Hegyvidék vagy Sivatag",
    "sand-mountain": "Hegyvidék vagy Sivatag",
    "mountain-sands": "Hegyvidék vagy Sivatag",
    "sands-mountain": "Hegyvidék vagy Sivatag",
    "inland": "Belső",
    "coastal": "Tengerparti",
    "land": "terület",
    "invaders": "Telepesek",
  },
  zh: {
    "ocean": "海洋",
    "oceans": "海洋",
    "mountain": "山地",
    "jungle": "叢林",
    "sand": "沙漠",
    "sands": "沙漠",
    "wetland": "濕地",
    "jungle-wetland": "叢林或濕地",
    "wetland-jungle": "叢林或濕地",
    "jungle-sand": "叢林或沙漠",
    "sand-jungle": "叢林或沙漠",
    "jungle-sands": "叢林或沙漠",
    "sands-jungle": "叢林或沙漠",
    "sand-wetland": "沙漠或濕地",
    "wetland-sand": "沙漠或濕地",
    "sands-wetland": "沙漠或濕地",
    "wetland-sands": "沙漠或濕地",
    "mountain-jungle": "山地或叢林",
    "jungle-mountain": "山地或叢林",
    "mountain-wetland": "山地或濕地",
    "wetland-mountain": "山地或濕地",
    "mountain-sand": "山地或沙漠",
    "sand-mountain": "山地或沙漠",
    "mountain-sands": "山地或沙漠",
    "sands-mountain": "山地或沙漠",
    "inland": "內陸",
    "coastal": "海岸",
    "land": "區域",
    "invaders": "侵略者",
  },
  ar: {
    "ocean": "محيط",
    "oceans": "محيط",
    "mountain": "جبل",
    "jungle": "غابة",
    "sand": "صحراء",
    "sands": "صحراء",
    "wetland": "أرض رطبة",
    "jungle-wetland": "غابة أو أرض رطبة",
    "wetland-jungle": "غابة أو أرض رطبة",
    "jungle-sand": "غابة أو صحراء",
    "sand-jungle": "غابة أو صحراء",
    "jungle-sands": "غابة أو صحراء",
    "sands-jungle": "غابة أو صحراء",
    "sand-wetland": "صحراء أو أرض رطبة",
    "wetland-sand": "صحراء أو أرض رطبة",
    "sands-wetland": "صحراء أو أرض رطبة",
    "wetland-sands": "صحراء أو أرض رطبة",
    "mountain-jungle": "جبل أو غابة",
    "jungle-mountain": "جبل أو غابة",
    "mountain-wetland": "جبل أو أرض رطبة",
    "wetland-mountain": "جبل أو أرض رطبة",
    "mountain-sand": "جبل أو صحراء",
    "sand-mountain": "جبل أو صحراء",
    "mountain-sands": "جبل أو صحراء",
    "sands-mountain": "جبل أو صحراء",
    "inland": "داخلي",
    "coastal": "ساحلي",
    "land": "أرض",
    "invaders": "غزاة",
  },
  ko: {
    "ocean": "바다",
    "oceans": "바다",
    "mountain": "산악",
    "jungle": "정글",
    "sand": "사막",
    "sands": "사막",
    "wetland": "습지",
    "jungle-wetland": "정글 또는 습지",
    "wetland-jungle": "정글 또는 습지",
    "jungle-sand": "정글 또는 사막",
    "sand-jungle": "정글 또는 사막",
    "jungle-sands": "정글 또는 사막",
    "sands-jungle": "정글 또는 사막",
    "sand-wetland": "사막 또는 습지",
    "wetland-sand": "사막 또는 습지",
    "sands-wetland": "사막 또는 습지",
    "wetland-sands": "사막 또는 습지",
    "mountain-jungle": "산악 또는 정글",
    "jungle-mountain": "산악 또는 정글",
    "mountain-wetland": "산악 또는 습지",
    "wetland-mountain": "산악 또는 습지",
    "mountain-sand": "산악 또는 사막",
    "sand-mountain": "산악 또는 사막",
    "mountain-sands": "산악 또는 사막",
    "sands-mountain": "산악 또는 사막",
    "inland": "내륙",
    "coastal": "해안",
    "land": "지역",
    "invaders": "침략자",
  },
  ja: {
    "ocean": "海",
    "oceans": "海",
    "mountain": "山",
    "jungle": "ジャングル",
    "sand": "砂漠",
    "sands": "砂漠",
    "wetland": "湿地",
    "jungle-wetland": "ジャングルまたは湿地",
    "wetland-jungle": "ジャングルまたは湿地",
    "jungle-sand": "ジャングルまたは砂漠",
    "sand-jungle": "ジャングルまたは砂漠",
    "jungle-sands": "ジャングルまたは砂漠",
    "sands-jungle": "ジャングルまたは砂漠",
    "sand-wetland": "砂漠または湿地",
    "wetland-sand": "砂漠または湿地",
    "sands-wetland": "砂漠または湿地",
    "wetland-sands": "砂漠または湿地",
    "mountain-jungle": "山またはジャングル",
    "jungle-mountain": "山またはジャングル",
    "mountain-wetland": "山または湿地",
    "wetland-mountain": "山または湿地",
    "mountain-sand": "山または砂漠",
    "sand-mountain": "山または砂漠",
    "mountain-sands": "山または砂漠",
    "sands-mountain": "山または砂漠",
    "inland": "内陸",
    "coastal": "沿岸",
    "land": "土地",
    "invaders": "侵略者",
  },
};

// Every language uses Western digits, so each entry maps a digit to itself.
// The lookup still matters: it turns the digit string from an option ("1")
// into a number, which IconName's `num === 0` and `num > 0` checks rely on.
// Do not put native numerals here: IconName tests the looked-up value as a
// number, so a non-digit sends every numeric option down the wrong branch.
let numLocalize = {
  en: {
    0: 0,
    1: 1,
    2: 2,
    3: 3,
    4: 4,
    5: 5,
    6: 6,
    7: 7,
    8: 8,
    9: 9,
  },
  fr: {
    0: 0,
    1: 1,
    2: 2,
    3: 3,
    4: 4,
    5: 5,
    6: 6,
    7: 7,
    8: 8,
    9: 9,
  },
  de: {
    0: 0,
    1: 1,
    2: 2,
    3: 3,
    4: 4,
    5: 5,
    6: 6,
    7: 7,
    8: 8,
    9: 9,
  },
  pl: {
    0: 0,
    1: 1,
    2: 2,
    3: 3,
    4: 4,
    5: 5,
    6: 6,
    7: 7,
    8: 8,
    9: 9,
  },
  ar: {
    0: 0,
    1: 1,
    2: 2,
    3: 3,
    4: 4,
    5: 5,
    6: 6,
    7: 7,
    8: 8,
    9: 9,
  },
  zh: {
    0: 0,
    1: 1,
    2: 2,
    3: 3,
    4: 4,
    5: 5,
    6: 6,
    7: 7,
    8: 8,
    9: 9,
  },
  hu: {
    0: 0,
    1: 1,
    2: 2,
    3: 3,
    4: 4,
    5: 5,
    6: 6,
    7: 7,
    8: 8,
    9: 9,
  },
  ko: {
    0: 0,
    1: 1,
    2: 2,
    3: 3,
    4: 4,
    5: 5,
    6: 6,
    7: 7,
    8: 8,
    9: 9,
  },
  ja: {
    0: 0,
    1: 1,
    2: 2,
    3: 3,
    4: 4,
    5: 5,
    6: 6,
    7: 7,
    8: 8,
    9: 9,
  },
};
const elementNames = new Set(["sun", "moon", "fire", "air", "plant", "water", "earth", "animal"]);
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
const terrainTypes = new Set(["coastal", "inland"]);
const terrainNoIcons = new Set(["coastal", "inland", "invaders"]);
const terrains = new Set([...terrainSingle, ...terrainDouble, ...terrainTypes]);

function getPresenceNodeHtml(
  nodeText,
  first,
  nodeIndex,
  trackType,
  addEnergyRing,
  forceEnergyRing = false,
  forceShadow = false,
  forceNone = false
) {
  //Find values between parenthesis
  const regExp = /\(([^)]+)\)/;
  const regExpOuterParentheses = /\(\s*(.+)\s*\)/;

  // Every node will have a presence-node element with
  // a ring-icon element inside, so we can add these now.
  const presenceNode = document.createElement("presence-node");
  const nodeID = trackType + nodeIndex;
  presenceNode.setAttribute("id", nodeID);
  const ring = document.createElement("ring-icon");
  presenceNode.appendChild(ring);
  // Will be populated with the sub text that will be added at the end
  let subText = "";
  // Will be populated with the raw HTML that will go inside the ring-icon element.
  let inner = "";
  // Will be populated with some info useful for TTS.
  let ttsInfo = "";

  let force_first = false;

  // Setup values
  let addIconShadow = false;

  if (DEBUG) {
    console.log(
      "--Presence Node-- Text:" +
        nodeText +
        ", First?:" +
        first +
        ", nodeIndex:" +
        nodeIndex +
        ", trackType: " +
        trackType
    );
  }

  // Blank nodes
  if (nodeText.startsWith("blank")) {
    ring.classList.add("blank-ring");
  }

  // Check splitpath nodes
  if (nodeText.startsWith("split(")) {
    if (DEBUG) {
      console.log("Split Path node - version 1");
    }
    nodeText = regExpOuterParentheses.exec(nodeText)[1];
    let splitNodes = nodeText.split(";");
    if (DEBUG) {
      console.log(splitNodes);
    }
    let splitSubtext = "";
    for (let i = 0; i < splitNodes.length; i++) {
      let splitNodeHTML = getPresenceNodeHtml(
        splitNodes[i],
        first,
        nodeIndex + "-" + i,
        trackType,
        addEnergyRing,
        forceEnergyRing,
        forceShadow,
        forceNone
      );
      let holder = document.createElement("holder");
      holder.innerHTML = splitNodeHTML;
      let subtext = holder.getElementsByTagName("subtext")[0];
      if (i === 0) {
        splitSubtext += subtext.innerHTML;
        subtext.remove();
        inner += holder.innerHTML;
      } else {
        subtext.innerHTML = splitSubtext + "/" + subtext.innerHTML;
        inner += holder.innerHTML;
        holder.remove();
      }
    }
    inner = `<split-presence-node>${inner}</split-presence-node>`;
    return inner;
  }

  //Handle text override
  let overrideText = "";
  if (nodeText.split("*")[1]) {
    overrideText = nodeText.split("*")[1].split("^")[0].split("_")[0].split("~")[0];
    if (DEBUG) {
      console.log("Override Text: " + overrideText);
    }
  }

  //Correct any inclusion of commas (now that override is done)
  nodeText = nodeText.replaceAll(",", ";");

  //Handle ^ (node notation)
  let addDeepLayers = false;
  let iconDeepLayers;
  if (nodeText.split("^")[1]) {
    iconDeepLayers = nodeText.split("^")[1].split("_")[0].split("*")[0].split("~")[0];
    addDeepLayers = true;
    if (DEBUG) {
      console.log("Adding Icon: " + iconDeepLayers);
    }
  }

  // Handle _ (force node backgrounds)
  let optionsNodeBack;
  if (nodeText.split("_")[1]) {
    optionsNodeBack = nodeText.split("_")[1].split("^")[0].split("*")[0].split("~")[0];
    if (optionsNodeBack.includes("energy")) {
      forceEnergyRing = true;
    }
    if (optionsNodeBack.includes("shadow")) {
      forceShadow = true;
    }
    if (optionsNodeBack.includes("none")) {
      forceNone = true;
    }
    if (optionsNodeBack.includes("nofirst")) {
      first = false;
    } else if (optionsNodeBack.includes("first")) {
      first = true;
      force_first = true;
    }
    if (optionsNodeBack.includes("shift(")) {
      const matches = regExp.exec(optionsNodeBack);
      const shiftOptions = matches[1].split(";");
      let shift = shiftOptions[0] ? shiftOptions[0] + "%" : "0%";
      let slide = shiftOptions[1] ? -1 * shiftOptions[1] + "%" : "0%";
      // store shift info for later
      presenceNode.setAttribute("shift", `translate(${shift},${slide})`);
    }
  }

  // Handle ~ (subtext location)
  if (nodeText.split("~")[1]) {
    let optionsSubtextLocation = nodeText.split("~")[1].split("^")[0].split("*")[0].split("_")[0];
    if (optionsSubtextLocation.includes("top")) {
      presenceNode.classList.add("top-subtext");
    }
    if (optionsSubtextLocation.includes("left")) {
      presenceNode.classList.add("left-subtext");
    }
    if (optionsSubtextLocation.includes("right")) {
      presenceNode.classList.add("right-subtext");
    }
  }

  //Clean the node text
  nodeText = nodeText.split("_")[0].split("^")[0].split("*")[0].split("~")[0];

  //Check for first
  if (first === true && trackType !== "special") {
    presenceNode.classList.add("first");
  }
  if (force_first === true) {
    presenceNode.classList.add("force-first");
  }

  //Get the node inners and subtext
  [inner, subText, addEnergyRing, addIconShadow, ttsInfo] = getPresenceNodeInnerHTML(
    nodeText,
    trackType,
    first
  );

  presenceNode.setAttribute("ttsInfo", ttsInfo);

  if (!forceNone) {
    if ((addEnergyRing || forceEnergyRing) && !forceShadow) {
      inner = '<node-plate class="energy">' + inner + "</node-plate>";
    }
    if (addIconShadow || forceShadow) {
      inner = '<node-plate class="shadow">' + inner + "</node-plate>";
    }
  }
  ring.innerHTML = inner;
  if (addDeepLayers) {
    let valueText = "";
    if (iconDeepLayers.startsWith("energy")) {
      const matches = regExp.exec(iconDeepLayers);
      const valueNum = matches[1];
      valueText = "<value>" + valueNum + "</value>";
      iconDeepLayers = "energy-blank";
    }
    if (iconDeepLayers.startsWith("pay")) {
      const matches = regExp.exec(iconDeepLayers);
      const valueNum = Math.abs(matches[1]);
      valueText = `<value>${-valueNum}</value>`;
      iconDeepLayers = "energy-blank";
      let localize = {
        en: `Pay ${valueNum} Energy to ${subText}`,
        fr: ``,
        de: ``,
        pl: ``,
        ar: ``,
        zh: ``,
        hu: ``,
        ko: ``,
        ja: ``,
      };
      subText = localized(localize);
    }
    presenceNode.innerHTML =
      "<deep-layers>" +
      "<icon class='" +
      iconDeepLayers +
      " " +
      trackType +
      "-deep-layers'>" +
      valueText +
      "</icon></deep-layers>" +
      presenceNode.innerHTML;
    presenceNode.getElementsByTagName("ring-icon")[0].classList.add("deep-layers");
    ring.classList.add("deep-layers");
  }
  if (overrideText) {
    subText = overrideText;
  }
  presenceNode.innerHTML += "<subtext>" + subText + "</subtext>";
  return presenceNode.outerHTML;
}

function getPresenceNodeInnerHTML(
  nodeText,
  trackType = "card",
  first = false,
  addEnergyRing = false
) {
  // Variables
  let subText = "";
  let inner = "";
  const regExp = /\(([^)]+)\)/;
  let addIconShadow = false;
  let ttsInfo = [[], [], [], []]; // energy,bonusenergy,plays,elements

  // Setup node class
  if (trackType === "special") {
    trackType = "special-ring";
    addEnergyRing = false;
  }
  if (trackType === "energy") {
    addEnergyRing = true;
  }

  //This code allows the user to include +energy in this way too: energy(+1)
  if (nodeText.includes("energy(+")) {
    nodeText = nodeText.replace("energy(+", "bonusenergy(");
  }

  //This code allows the user to include gain-card-play in this way too: plays(+1)
  if (nodeText.includes("plays(+")) {
    nodeText = nodeText.replace("plays(+", "gain-card-play(");
  }

  const plusRegex = /\+(?![^()]*(?:\([^()]*\))?\))/gm;
  let splitOptions = nodeText.split(plusRegex).map((item) => item.trim());

  //This code allows user to include +energy such as: +1
  const plus_check = splitOptions.indexOf("");
  if (plus_check !== -1) {
    splitOptions.splice(plus_check, 1);
    splitOptions[plus_check] = `bonusenergy(${splitOptions[plus_check]})`;
    trackType = "energy";
  }

  if (DEBUG) {
    console.log(`Processing ${splitOptions}`);
  }

  const numLocs = splitOptions.length;
  let innerFinal = "";
  let subTextFinal = "";
  for (let i = 0; i < splitOptions.length; i++) {
    let option = splitOptions[i].split("(")[0];
    let fullOption = splitOptions[i];
    // Set by options drawn with a range or a move arrow. Sharing a node with
    // other icons, they take the shadow themselves and the node loses its
    // energy plate (fire+air keeps the plate; move-presence(1)+air does not).
    let hasRangeOrArrow = false;

    // Convert number values into energy/plays
    if (!isNaN(option)) {
      if (trackType === "energy") {
        fullOption = `energy-default(${option})`;
        option = `energy-default`;
      } else if (trackType === "special-ring") {
        fullOption = `special-default(${option})`;
        option = `special-default`;
      } else {
        fullOption = `plays-default(${option})`;
        option = `plays-default`;
      }
    }

    if (DEBUG) {
      console.log(`Option(${i}):${option} with ${splitOptions[i]}`);
    }

    // process the node
    switch (option) {
      case "push": {
        const matches = regExp.exec(fullOption);
        const moveTarget = matches[1];
        let pieces = "";
        if (moveTarget.split(";")[0].toLocaleLowerCase() === "incarna") {
          if (moveTarget.split(";")[1]) {
            pieces = `<icon class="incarna ${moveTarget.split(";")[1]}"></icon>`;
          } else {
            pieces = "{incarna}";
          }
        } else {
          pieces = moveTarget
            .split(";")
            .map((piece) => `{${piece}}`)
            .join("{backslash}");
        }
        inner =
          '<piece-move class="push"><icon class="land-push"></icon>' +
          `<icon-row class="pieces">${pieces}</icon-row></piece-move>`;
        splitOptions[i] = "track-" + fullOption; // rename the option
        break;
      }
      case "gather": {
        const matches = regExp.exec(fullOption);
        const moveTarget = matches[1];
        inner =
          '<piece-move class="gather"><icon class="land-gather"></icon>' +
          `<icon-row class="pieces">{${moveTarget}}</icon-row></piece-move>`;
        splitOptions[i] = "track-" + fullOption; // rename the option
        break;
      }
      case "energy": {
        const matches = regExp.exec(fullOption);
        const num = matches[1];
        inner = `<node-plate class="energy"><value>${num}</value></node-plate>`;
        splitOptions[i] = `energy-special(${num})`; // rename the option
        addEnergyRing = false; //adds its own
        addIconShadow = false;
        ttsInfo[0].push(num);
        break;
      }
      case "energy-default": {
        const matches = regExp.exec(fullOption);
        const num = matches[1];
        inner = `<node-plate class="energy"><value>${num}</value></node-plate>`;
        splitOptions[i] = first ? `energy-first(${num})` : num; // rename the option
        addEnergyRing = false; //adds its own
        addIconShadow = false;
        ttsInfo[0].push(num);
        break;
      }
      case "bonusenergy": {
        const matches = regExp.exec(fullOption);
        const num = matches[1];
        inner = `<node-plate class="energy"><value>+${num}</value></node-plate>`;
        addEnergyRing = false; //adds its own
        addIconShadow = false;
        ttsInfo[1].push(num);
        break;
      }
      case "plays": {
        const matches = regExp.exec(fullOption);
        const num = matches[1];
        inner = `<node-plate class="plays"><value>${
          localized(numLocalize)[num] || num
        }</value></node-plate>`;
        splitOptions[i] = `plays-special(${num})`;
        addEnergyRing = false;
        addIconShadow = false;
        ttsInfo[2].push(num);
        break;
      }
      case "plays-default": {
        const matches = regExp.exec(fullOption);
        const num = matches[1];
        inner = `<node-plate class="plays"><value>${
          localized(numLocalize)[num] || num
        }</value></node-plate>`;
        splitOptions[i] = first ? `plays-first(${num})` : num; // rename the option
        addEnergyRing = false;
        addIconShadow = false;
        ttsInfo[2].push(num);
        break;
      }
      case "special-default": {
        const matches = regExp.exec(fullOption);
        const num = matches[1];
        inner = `<node-plate class="special"><value>${
          localized(numLocalize)[num] || num
        }</value></node-plate>`;
        addEnergyRing = false;
        addIconShadow = false;
        break;
      }
      case "incarna": {
        const matches = regExp.exec(fullOption);
        const incarnaOptions = matches[1].split(";");
        const incarnaAction = incarnaOptions[0];
        const customIncarnaIcon = incarnaOptions[2] ? incarnaOptions[2] : "incarna";
        let addMoveHelper;
        switch (incarnaAction) {
          case "empower":
            inner = "{empower-incarna}";
            break;
          case "addmove":
          case "add-move":
            addMoveHelper = incarnaOptions[1] ? incarnaOptions[1] : "presence";
            hasRangeOrArrow = true;
            inner =
              '<cell-icons class="stack incarna-add-move"><icon-row class="upper">+{backslash}{move-arrow}</icon-row><icon-row class="lower"><icon class="incarna add-move ' +
              customIncarnaIcon +
              '"></icon><icon class="' +
              addMoveHelper +
              ' with-your"></icon></icon-row></cell-icons>';
            break;
          default:
            inner = "{empower-incarna}";
        }
        break;
      }
      case "token": {
        const matches = regExp.exec(fullOption);
        const options = matches[1].split(";");
        if (options[0] && isNaN(options[0])) {
          const tokenAdd = options[0];
          inner = `<icon class='your-land'>{misc-plus}{${tokenAdd}}</icon>`;
          splitOptions[i] = `add-token(${tokenAdd})`;
        } else {
          const range = options[0];
          const tokenAdd = options[1];
          inner = `<cell-icons class="stack range-token"><icon-row class="plus">{misc-plus}{${tokenAdd}}</icon-row>{range-${range}}</cell-icons>`;
          splitOptions[i] = `add-token(${range},and,${tokenAdd})`;
          hasRangeOrArrow = true;
          addEnergyRing = false;
          addIconShadow = true;
        }
        break;
      }
      case "custom": {
        const matches = regExp.exec(fullOption);
        if (DEBUG) {
          console.log("Custom Node w/ Single Icon:" + fullOption);
          console.log(matches);
        }
        const custom_node = matches[1].split(";");
        addIconShadow = true;
        if (custom_node[1]) {
          inner = "<custom-presence-track-icon>";
          if (custom_node[1].split("{")[1]) {
            // User is using icon shorthand
            inner += custom_node[1];
          } else {
            // User is not using icon shorthand
            for (let i = 1; i < custom_node.length; i++) {
              inner += `{${custom_node[i]}}`;
            }
          }
          inner += "</custom-presence-track-icon>";
        } else {
          // One plate class per track type (special used to emit a phantom
          // <special-ring-icon> tag no CSS ever matched).
          const plateClass =
            { "energy": "energy", "card": "plays", "special-ring": "special" }[trackType] ||
            "plays";
          inner = `<node-plate class="${plateClass}"><value></value></node-plate>`;
          addEnergyRing = false;
        }
        break;
      }
      case "move-presence": {
        const matches = regExp.exec(fullOption);
        let moveRange = 1;
        hasRangeOrArrow = true;
        inner =
          "<track-move-presence>{presence}<value>" +
          moveRange +
          "</value>{move-arrow}</track-move-presence>";
        if (matches[1]) {
          moveRange = matches[1];
          if (isNaN(moveRange)) {
            inner =
              "<track-move-presence>{presence}<textvalue>" +
              moveRange +
              "</textvalue>{move-arrow}</track-move-presence>";
          } else {
            inner =
              "<track-move-presence>{presence}<value>" +
              moveRange +
              "</value>{move-arrow}</track-move-presence>";
          }
          addIconShadow = true;
          if (addEnergyRing && splitOptions.length === 1) {
            addIconShadow = false;
          }
        }
        break;
      }
      case "elements":
      case "or": {
        const matches = regExp.exec(fullOption);
        const elementList = matches[1].split(";");
        let elementIcons = "";
        if (elementList.length === 2) {
          elementIcons += "<icon class='" + elementList[0] + " presence-or-first'></icon>";
          elementIcons += "{backslash}";
          elementIcons += "<icon class='" + elementList[1] + " presence-or-second'></icon>";
          inner = "<element-or-wrap>" + elementIcons + "</element-or-wrap>";
        } else {
          const iconText = matches[1];
          inner = "{" + iconText + "}";
        }
        if (option === "or") {
          splitOptions[i] = `or-presence(${elementList[0]},${elementList[1]})`;
        }
        break;
      }
      case "gain-range": {
        const matches = regExp.exec(fullOption);
        const gainRange = matches[1];
        const custom_node = gainRange.split(";");
        inner = "{gain-range-" + custom_node[0] + "}";
        hasRangeOrArrow = true;
        addEnergyRing = false;
        addIconShadow = true;
        if (numLocs > 1) {
          inner = '<node-plate class="shadow">' + inner + "</node-plate>";
        }
        break;
      }
      case "gain-card-play": {
        const matches = regExp.exec(fullOption);
        const gainPlays = matches ? matches[1] : 1;
        inner = '<badge class="gain-plays"><value>' + gainPlays + "</value></badge>";
        addEnergyRing = false;
        break;
      }
      case "damage": {
        const matches = regExp.exec(fullOption);
        let damageOptions = matches[1].split(";");
        if (damageOptions[1]) {
          // damage at range
          let range = damageOptions[0];
          let damage = damageOptions[1];
          inner = `<badge class="damage with-range"><value>${damage}</value>{range-${range}}</badge>`;
          hasRangeOrArrow = true;
        } else {
          // damage in one of your lands
          let damage = damageOptions[0];
          inner = `<badge class="damage"><value>${damage}</value></badge>`;
        }
        addIconShadow = true;
        break;
      }
      case "defend": {
        // defend(x) — in one of your lands; defend(x;y) — at range y. Track
        // values split on every comma, so ';' is the separator here; ',' is
        // accepted too for a growth presence-track()/presence-node().
        const matches = regExp.exec(fullOption);
        const [defend = "1", range] = matches
          ? matches[1].split(/[;,]/).map((str) => str.trim())
          : [];
        const badge = `<badge class="defend"><value>${defend}</value></badge>`;
        inner = range
          ? `<cell-icons class="stack defend with-range">${badge}{range-${range}}</cell-icons>`
          : badge;
        hasRangeOrArrow = Boolean(range);
        addIconShadow = true;
        break;
      }
      case "gain-power-card": {
        const iconText = fullOption;
        const matches = regExp.exec(fullOption);
        if (matches) {
          inner = `<icon class='gain-power-card-blank'>{${matches[1]}}</icon>`;
        } else {
          inner = "{" + iconText + "}";
        }
        break;
      }
      case "take-power-card": {
        const iconText = fullOption;
        const matches = regExp.exec(fullOption);
        if (matches) {
          inner = `<icon class='take-power-card-blank'>{${matches[1]}}</icon>`;
        } else {
          inner = "{" + iconText + "}";
        }
        break;
      }
      case "reclaim": {
        const matches = regExp.exec(fullOption);
        if (matches) {
          const reclaimType = `reclaim-${matches[1]}`;
          inner += `{${reclaimType}}`;
        } else {
          inner += `{${fullOption}}`;
        }
        break;
      }
      case "blank": {
        addEnergyRing = false;
        addIconShadow = false;
        break;
      }
      case "sun":
      case "moon":
      case "air":
      case "fire":
      case "water":
      case "plant":
      case "earth":
      case "animal": {
        ttsInfo[3].push(option);
      }
      // eslint-disable-next-line no-fallthrough
      default: {
        const iconText = fullOption;
        inner = `{${iconText}}`;
        break;
      }
    }

    if (hasRangeOrArrow && numLocs > 1) {
      addEnergyRing = false;
      addIconShadow = true;
    }

    // placement
    if (splitOptions.length === 1) {
      innerFinal = inner;
    } else {
      const pos_angle = (i * 2 * Math.PI) / numLocs - Math.PI * (4.5 / 6);
      const x_loc = 0.4 * Math.cos(pos_angle) * 50 + 50;
      const y_loc = 0.4 * Math.sin(pos_angle) * 50 + 50;
      const track_icon_loc = `style='top:${y_loc.toPrecision(2)}%; left:${x_loc.toPrecision(2)}%;'`;
      let incShadow = "";
      if (addIconShadow) {
        incShadow = "class='add-shadow' ";
        addIconShadow = false;
      }
      innerFinal += `<presence-node-multi ${incShadow}${track_icon_loc}>${inner}</presence-node-multi>`;
    }
  }

  // subText - mostly handled in IconName
  // Find unique names and report multiples
  const nameCounts = {};
  splitOptions.forEach(function (x) {
    nameCounts[x] = (nameCounts[x] || 0) + 1;
  });
  let namesList = Object.keys(nameCounts);
  let countList = Object.values(nameCounts);
  subText = "";
  for (let i = 0; i < namesList.length; i++) {
    subText += IconName(namesList[i], countList[i]);
    if (i < namesList.length - 1) {
      subText += ", ";
    }
  }
  subTextFinal = subText;

  if (DEBUG) {
    console.log(
      "--Result-- Text:" +
        subTextFinal +
        ", Icon:" +
        innerFinal +
        ", addEnergyRing:" +
        addEnergyRing +
        ", addIconShadow: " +
        addIconShadow
    );
  }
  ttsInfo = ttsInfo.map((e) => e.join(",")).join(";");
  return [innerFinal, subTextFinal, addEnergyRing, addIconShadow, ttsInfo];
}

/* exported updatePresenceNodeIDs */
function updatePresenceNodeIDs() {
  const board = document.querySelectorAll("board")[0];
  if (DEBUG) {
    console.log(board);
  }
  const presenceTable = document.getElementById("presence-table");
  const energyTrack = document.getElementById("energy-track");
  const energyNodes = energyTrack.getElementsByTagName("presence-node");
  const playsTrack = document.getElementById("plays-track");
  const playsNodes = playsTrack.getElementsByTagName("presence-node");
  for (let i = 0; i < energyNodes.length; i++) {
    energyNodes[i].id = "energy" + i;
  }
  for (let i = 0; i < playsNodes.length; i++) {
    playsNodes[i].id = "card" + i;
  }
  const additionalTracks = presenceTable.getElementsByClassName("additional-track");
  for (let i = 0; i < additionalTracks.length; i++) {
    const additionalNodes = additionalTracks[i].getElementsByTagName("presence-node");
    for (let j = 0; j < additionalNodes.length; j++) {
      additionalNodes[j].id = "addtrack" + i + "node" + j;
    }
  }
}

// Module-level constants for IconName — avoids per-call allocation
const _iconNameRegex = /\(([^)]+)\)/;
const _iconNameCache = new Map();
const _localizeElements = {
  en: {
    sun: "sun",
    moon: "moon",
    fire: "fire",
    air: "air",
    plant: "plant",
    water: "water",
    earth: "earth",
    animal: "animal",
    star: "element",
    any: "any",
    copy: "Element you have at least 1 of",
  },
  fr: {
    sun: "Soleil",
    moon: "Lune",
    fire: "Feu",
    air: "Air",
    plant: "Flore",
    water: "Eau",
    earth: "Terre",
    animal: "Faune",
    star: "Elément",
    any: "Au choix",
    copy: "Elément dont vous avez au moins 1",
  },
  de: {
    sun: "Sonne",
    moon: "Mond",
    fire: "Feuer",
    air: "Luft",
    plant: "Pflanze",
    water: "Wasser",
    earth: "Erde",
    animal: "Tier",
    star: "Element",
    any: "Beliebig",
    copy: "Element, von dem du mindestens 1 hast",
  },
  pl: {
    sun: "słońce",
    moon: "księżyc",
    fire: "ogień",
    air: "powietrze",
    plant: "roślinność",
    water: "woda",
    earth: "ziemia",
    animal: "zwierzęcość",
    star: "źródło mocy",
    any: "dowolne",
    copy: "Żywioł, którego masz co najmniej 1",
  },
  ar: {
    sun: "الشمس",
    moon: "القمر",
    fire: "نار",
    air: "هواء",
    plant: "نبات",
    water: "ماء",
    earth: "أرض",
    animal: "حيوان",
    star: "عنصر تقليدي",
    any: "أي",
    copy: "عنصر لديك واحد منه على الأقل",
  },
  zh: {
    sun: "日",
    moon: "月",
    fire: "火",
    air: "氣",
    plant: "植物",
    water: "水",
    earth: "土",
    animal: "動物",
    star: "元素",
    any: "任意",
    copy: "你至少有1個的元素",
  },
  hu: {
    sun: "Nap",
    moon: "Hold",
    fire: "Tűz",
    air: "Levegő",
    plant: "Növény",
    water: "Víz",
    earth: "Föld",
    animal: "Állat",
    star: "Elem",
    any: "Bármi",
    copy: "Elem, amiből legalább 1 van",
  },
  ko: {
    sun: "태양",
    moon: "달",
    fire: "불",
    air: "공기",
    plant: "식물",
    water: "물",
    earth: "흙",
    animal: "동물",
    star: "원소",
    any: "아무거나",
    copy: "최소 1개 있는 원소",
  },
  ja: {
    sun: "太陽",
    moon: "月",
    fire: "火",
    air: "空気",
    plant: "植物",
    water: "水",
    earth: "大地",
    animal: "動物",
    star: "エレメント",
    any: "任意",
    copy: "少なくとも1つ持っているエレメント",
  },
};
const _localizeCardTypes = {
  en: { major: "major", minor: "minor", unique: "unique" },
  fr: { major: "Majeur", minor: "Mineur", unique: "Unique" },
  de: { major: "Größere", minor: "Kleinere", unique: "Einzigartige" },
  pl: { major: "Większą", minor: "Mniejszą", unique: "Unikalną" },
  ar: { major: "كبرى", minor: "صغرى", unique: "فريدة" },
  zh: { major: "重要", minor: "次要", unique: "獨特" },
  hu: { major: "Nagyobb", minor: "Kisebb", unique: "Egyedi" },
  ko: { major: "메이저", minor: "마이너", unique: "고유" },
  ja: { major: "メジャー", minor: "マイナー", unique: "ユニーク" },
};
const _localizeTokens = {
  en: {
    explorer: "explorer",
    town: "town",
    city: "city",
    blight: "blight",
    beast: "beasts",
    beasts: "beasts",
    disease: "disease",
    wilds: "wilds",
    badland: "badlands",
    badlands: "badlands",
    strife: "strife",
    vitality: "vitality",
  },
  fr: {
    explorer: "Explorateur",
    town: "Village",
    city: "Ville",
    blight: "Désolation",
    beast: "Bêtes",
    beasts: "Bêtes",
    disease: "Maladie",
    wilds: "Ronces",
    badland: "Terres Hostiles",
    badlands: "Terres Hostiles",
    strife: "Discorde",
    vitality: "Vitalité",
  },
  de: {
    explorer: "Entdecker",
    town: "Siedlung",
    city: "Stadt",
    blight: "Seuche",
    beast: "Bestien",
    beasts: "Bestien",
    disease: "Krankheit",
    wilds: "Wildnis",
    badland: "Ödlande",
    badlands: "Ödlande",
    strife: "Zwist",
    vitality: "Lebenskraft",
  },
  pl: {
    explorer: "odkrywca",
    town: "miasteczko",
    city: "miasto",
    blight: "zaraźliwość",
    beast: "bestie",
    beasts: "bestie",
    disease: "choroba",
    wilds: "dzicz",
    badland: "pustkowia",
    badlands: "pustkowia",
    strife: "niezgoda",
    vitality: "witalność",
  },
  ar: {
    explorer: "مستكشف",
    town: "بلدة",
    city: "مدينة",
    blight: "آفة",
    beast: "وحوش",
    beasts: "وحوش",
    disease: "مرض",
    wilds: "برية",
    badland: "أرض قاحلة",
    badlands: "أراض قاحلة",
    strife: "صراع",
    vitality: "حيوية",
  },
  zh: {
    explorer: "探險者",
    town: "城鎮",
    city: "城市",
    blight: "荒疫",
    beast: "野獸",
    beasts: "野獸",
    disease: "疾病",
    wilds: "荒野",
    badland: "荒地",
    badlands: "荒地",
    strife: "紛爭",
    vitality: "活力",
  },
  hu: {
    explorer: "Felfedező",
    town: "Falu",
    city: "Város",
    blight: "Métely",
    beast: "Fenevad",
    beasts: "Fenevad",
    disease: "Betegség",
    wilds: "Vadon",
    badland: "Pusztaság",
    badlands: "Pusztaság",
    strife: "Viszály",
    vitality: "Vitalitás",
  },
  ko: {
    explorer: "탐험가",
    town: "마을",
    city: "도시",
    blight: "황폐",
    beast: "야수",
    beasts: "야수",
    disease: "질병",
    wilds: "야생",
    badland: "불모지",
    badlands: "불모지",
    strife: "분쟁",
    vitality: "활력",
  },
  ja: {
    explorer: "探検者",
    town: "町",
    city: "都市",
    blight: "荒廃",
    beast: "獣",
    beasts: "獣",
    disease: "病気",
    wilds: "荒野",
    badland: "荒れ地",
    badlands: "荒れ地",
    strife: "争い",
    vitality: "活力",
  },
};
const _localizeConjunctions = {
  en: { and: "and", or: "or", at: "at", from: "from" },
  fr: { and: "et", or: "ou", at: "à", from: "de" },
  de: { and: "und", or: "oder", at: "bei", from: "von" },
  pl: { and: "i", or: "lub", at: "w", from: "z" },
  ar: { and: "و", or: "أو", at: "في", from: "من" },
  zh: { and: "和", or: "或", at: "在", from: "從" },
  hu: { and: "és", or: "vagy", at: "-nál/-nél", from: "-ról/-ről" },
  ko: { and: "그리고", or: "또는", at: "에서", from: "에서" },
  ja: { and: "と", or: "または", at: "で", from: "から" },
};

function IconName(str, iconNum = 1) {
  const cacheKey = str + "|" + iconNum;
  if (_iconNameCache.has(cacheKey)) {
    return _iconNameCache.get(cacheKey);
  }
  let num = "";
  let txt = "";
  let opt3 = "";
  let opt4 = "";
  let options;
  let localize;

  // identify if 'str' contains options
  const matches = _iconNameRegex.exec(str);
  if (matches) {
    options = matches[1];
    if (options.includes(";")) {
      options = matches[1].split(";");
    } else {
      options = matches[1].split(",");
    }
    options = options.map((str) => str.trim());
    num = options[0];
    if (!isNaN(num)) {
      num = localized(numLocalize)[num] || num;
    }
    txt = options[1] || "";
    opt3 = options[2] || "";
    opt4 = options[3] || "";
  }

  // Remove the options, if present
  str = str.split("(")[0];

  // if its a number, but it starts with +/-
  if (str && !isNaN(str) && isNaN(str[0])) {
    num = str[1];
    str = "increase-energy";
  }
  let plural = iconNum > 1 ? "s" : "";
  let subText;

  // handle icon name pre-fixes
  if (str.includes("incarna")) {
    str = str.replace("incarna", "");
    if (str.length === 0) {
      // if it was an incarna growth, we have to rebuild incarna.
      str = "incarna";
    }
  }
  if (str.includes("huge")) {
    str = str.replace("huge", "");
  }
  if (str.includes("large")) {
    str = str.replace("large", "");
  }
  if (str.includes("medium")) {
    str = str.replace("medium", "");
  }
  if (str.includes("small")) {
    str = str.replace("small", "");
  }
  if (str.includes("tiny")) {
    str = str.replace("tiny", "");
  }
  if (str.startsWith("-")) {
    str = str.replace("-", "");
  }

  if (DEBUG) {
    console.log("IconName. Input: " + str);
    if (options) {
      console.log("Options: " + options);
    }
    if (iconNum > 1) {
      console.log("iconNum =" + iconNum);
    }
  }

  if (str.includes("/")) {
    // If it is a split icon, unsplit it.
    localize = {};
    subText = `${IconName(str.split("/")[0])}/${IconName(str.split("/")[1])}`;
    return subText;
  }

  switch (str) {
    case "presence":
      localize = {
        en: "Presence",
        fr: `Présence`,
        de: "Präsenz",
        pl: "Obecnością",
        ar: "حضور",
        zh: "你的靈跡",
        hu: "Jelenléted",
        ko: "현신",
        ja: `プレゼンス`,
      };
      subText = localized(localize);
      break;
    case "your-presence":
      localize = {
        en: "Your Presence",
        fr: `Votre Présence`,
        de: "Deine Präsenz",
        pl: "twoją Obecnością",
        ar: "حضورك",
        zh: "你的靈跡",
        hu: "Jelenléted",
        ko: "당신의 현신",
        ja: `あなたのプレゼンス`,
      };
      subText = localized(localize);
      break;
    case "incarna":
      if (num) {
        switch (num) {
          case "empower":
            localize = {
              en: "Empower Incarna",
              fr: `Renforcer Incarna`,
              de: "Incarna verstärken",
              pl: "Wzmocnij Inkarna",
              ar: `تمكين التجسد`,
              zh: `強化化身`,
              hu: "Megtestesülés Megerősítése",
              ko: `화신의 권능 활성화`,
              ja: `インカルナ強化`,
            };
            break;
          case "addmove":
          case "add-move": {
            const iconTxt = IconName(txt);
            const iconPresence = IconName("presence");
            localize = {
              en: !terrains.has(txt)
                ? `Add/Move Incarna to Land with ${iconTxt}`
                : `Add/Move Incarna to ${iconTxt}`,
              fr: !terrains.has(txt)
                ? `Ajoutez/Déplacez Incarna vers une Région avec ${iconTxt}`
                : `Ajoutez/Déplacez Incarna vers ${iconTxt}`,
              de: !terrains.has(txt)
                ? `Füge hinzu/Verschiebe Incarna in ein Gebiet mit ${iconTxt}`
                : `Füge hinzu/Verschiebe Incarna in ${iconTxt}`,
              pl: !terrains.has(txt)
                ? `Dodaj/Przenieś Inkarna do Krainy z ${iconTxt}`
                : `Dodaj/Przenieś Inkarna do Krainy z ${iconPresence}`,
              ar: !terrains.has(txt)
                ? `أضف/حرّك التجسد إلى أرض مع ${iconTxt}`
                : `أضف/حرّك التجسد إلى أرض مع ${iconPresence}`,
              zh: !terrains.has(txt)
                ? `添加/移動化身到有${iconTxt}的區域`
                : `添加/移動化身到有${iconPresence}的區域`,
              hu: !terrains.has(txt)
                ? `Megtestesülés Lerakása/Mozgatása egy területre, ahol van ${iconTxt}`
                : `Megtestesülés Lerakása/Mozgatása egy területre, ahol van ${iconPresence}`,
              ko: !terrains.has(txt)
                ? `${iconTxt}이 있는 지역에 화신 이동/추가`
                : `${iconPresence}이 있는 지역에 화신 이동/추가`,
              ja: !terrains.has(txt)
                ? `${iconTxt}がある土地にインカルナを追加/移動`
                : `${iconPresence}がある土地にインカルナを追加/移動`,
            };
            break;
          }
          case "replace": {
            const iconTxt = IconName(txt);
            localize = {
              en: `You may Replace ${iconTxt} with your Incarna`,
              fr: `Vous pouvez remplacer ${iconTxt} avec votre Incarna`,
              de: `Du darfst ${iconTxt} durch dein Incarna ersetzen`,
              pl: `Możesz Zamienić ${iconTxt} na twoje Inkarna`,
              ar: `يمكنك استبدال ${iconTxt} بتجسدك`,
              zh: `你可以用你的化身替換${iconTxt}`,
              hu: `Lecserélheted egy ${iconTxt}-ed a Megtestesülésedre`,
              ko: `${iconTxt} 1개를 당신의 화신으로 교체할 수 있다`,
              ja: `${iconTxt}をあなたのインカルナと交換できます`,
            };
            break;
          }
          case "move":
            localize = {
              en: "Move Incarna",
              fr: `Déplacez Incarna`,
              de: "Bewege Incarna",
              pl: "Przesuń Inkarna",
              ar: `حرّك التجسد`,
              zh: `移動化身`,
              hu: "Megtestesülés Mozgatása",
              ko: `화신 이동`,
              ja: `インカルナ移動`,
            };
            break;
          case "add-token": {
            const iconTxt = IconName(txt);
            localize = {
              en: `Add a ${iconTxt} at your Incarna`,
              fr: `Ajoutez un ${iconTxt} à votre Incarna`,
              de: `Füge ein ${iconTxt} zu deinem Incarna hinzu`,
              pl: `Dodaj ${iconTxt} na twoje Inkarna`,
              ar: `أضف ${iconTxt} عند تجسدك`,
              zh: `在你的化身處添加${iconTxt}`,
              hu: `Rakj le egy ${iconTxt}-t a Megtestesülésedre`,
              ko: `당신의 화신이 있는 지역에 ${iconTxt} 1개 추가`,
              ja: `あなたのインカルナに${iconTxt}を追加`,
            };
            break;
          }
          default:
            localize = {
              en: "Empower Incarna",
              fr: `Renforcer Incarna`,
              de: "Incarna verstärken",
              pl: "Wzmocnij Inkarna",
              ar: `تمكين التجسد`,
              zh: `強化化身`,
              hu: "Megtestesülés Megerősítése",
              ko: `화신의 권능 활성화`,
              ja: `インカルナ強化`,
            };
        }
      } else {
        localize = {
          en: "Your Incarna",
          fr: `Votre Incarna`,
          de: "Dein Incarna",
          pl: "Twoje Inkarna",
          ar: "تجسدك",
          zh: "你的化身",
          hu: "a Megtestesülésed",
          ko: `당신의 화신`,
          ja: `あなたのインカルナ`,
        };
      }
      subText = localized(localize);
      break;
    case "energy":
      subText = `${num} ${localized(Energy)}`;
      break;
    case "bonusenergy":
      subText = `+${num} ${localized(Energy)}`;
      break;
    case "energy-first":
      subText = `${localized(Energy)}/${localized(Turn)}`;
      break;
    case "energy-special":
      subText = `${num} ${localized(Energy)}`;
      break;
    case "plays":
      subText = `${num} ${num > 1 ? localized(CardPlays) : localized(CardPlay)}`;
      break;
    case "plays-special":
      subText = `${num} ${num > 1 ? localized(CardPlays) : localized(CardPlay)}`;
      break;
    case "plays-first":
      subText = `${localized(CardPlays)}`;
      break;
    case "add-presence": {
      // Structure comes from the shared parser; the wording below is this
      // side's own.
      const presenceOptions = _parseAddPresence(options);
      // The raw range, deliberately NOT IconName's `num`: `num` has already been
      // through numLocalize. That table maps every digit to itself today, but
      // when it held native numerals for ar and zh, testing the result with
      // isNaN() made every numeric range look like a variable one in those two
      // languages — every add-presence(2,…) picked up a spurious "at Range ٢" —
      // and `num > 0` never held, so the relative form said "at" where it meant
      // "from".
      const range = presenceOptions.range;

      // The land-requirement phrase on its own — "Land with Beasts", "Ocean ",
      // "Land without Blight " — with no "Add a Presence to" in front of it, so
      // the branches below can each frame it their own way. Built here rather
      // than in a helper alongside the icon renderer so that every localized
      // string in this file stays inside IconName.
      //
      // Both users of it (the bare requirement form and the token-with-land
      // form) are mutually exclusive branches below, so it is built once up
      // front. Modes that take no requirements leave `reqs` empty or unset, so
      // nothing here runs for them.
      let reqsText = "";
      if (presenceOptions.reqs && presenceOptions.reqs.length) {
        const operator = presenceOptions.symbolic
          ? presenceOptions.isOr
            ? "/"
            : " & "
          : ` ${IconName(presenceOptions.operatorWord)} `; //looking for 'or' or 'and'

        let landwith = 1; // This flag is used to figure out if 'land with' has been said already. It comes up with add-presence(3,jungle,beasts,or)
        // Whether the requirement just before this one was also negated. A run
        // of them shares the one "without", so no-blight,no-disease,or reads
        // "Land without Blight or Disease" rather than "…or no Disease". Mixed
        // lists still repeat it: dahan,no-blight,and is "…with Dahan and no Blight".
        let afterNegation = false;
        // One phrase per requirement, joined at the end rather than concatenated
        // as we go. The localized phrases below carry trailing spaces and the
        // joiner carries its own, which used to collide: "Mountain  or Land…"
        // with the spelled-out joiner, "Blight /Disease" with the symbolic one.
        // Trimming each phrase lets the joiner alone decide the spacing.
        const reqParts = [];
        presenceOptions.reqs.forEach((rawReq) => {
          const req = rawReq.toLowerCase() === "presence" ? `your-presence` : rawReq;
          const isNegated = req.startsWith("no-");
          let phrase;

          if (isNegated) {
            const iconReqSub = IconName(req.substring(3));
            if (afterNegation) {
              // Carried by the "without" already said; just name the thing.
              phrase = `${iconReqSub}`;
            } else {
              localize = {
                en: landwith ? `Land without ${iconReqSub} ` : `no ${iconReqSub} `,
                fr: landwith ? `Région sans ${iconReqSub} ` : `aucun ${iconReqSub} `,
                de: landwith ? `Land ohne ${iconReqSub} ` : `keine ${iconReqSub} `,
                pl: landwith ? `Kraina bez ${iconReqSub} ` : `bez ${iconReqSub} `,
                ar: landwith ? `أرض بدون ${iconReqSub} ` : `بدون ${iconReqSub} `,
                zh: landwith ? `沒有${iconReqSub}的區域 ` : `沒有${iconReqSub} `,
                hu: landwith ? `${iconReqSub} nélküli terület ` : `${iconReqSub} nélküli `,
                ko: landwith ? `${iconReqSub}가 없는 지역 ` : `${iconReqSub} 없음 `,
                ja: landwith ? `${iconReqSub}のない土地 ` : `${iconReqSub}なし `,
              };
              phrase = localized(localize);
            }
            afterNegation = true;
            landwith = 0;
          } else if (terrainTypes.has(req)) {
            phrase = `${IconName(req + "-land")}`;
            afterNegation = false;
          } else if (terrains.has(req)) {
            phrase = `${IconName(req)}`;
            afterNegation = false;
          } else {
            const iconReq = IconName(req);
            localize = {
              en: landwith ? `Land with ${iconReq}` : `${iconReq}`,
              fr: landwith ? `Région avec ${iconReq}` : `${iconReq}`,
              de: landwith ? `Land mit ${iconReq}` : `${iconReq}`,
              pl: landwith ? `Kraina z ${iconReq}` : `${iconReq}`,
              ar: landwith ? `أرض مع ${iconReq}` : `${iconReq}`,
              zh: landwith ? `有${iconReq}的區域` : `${iconReq}`,
              hu: landwith ? `, ahol van ${iconReq}` : `${iconReq}`,
              ko: landwith ? `${iconReq}가 있는 지역` : `${iconReq}`,
              ja: landwith ? `${iconReq}がある土地` : `${iconReq}`,
            };
            phrase = localized(localize);
            landwith = 0;
            afterNegation = false;
          }
          reqParts.push(phrase.trim());
        });
        reqsText = reqParts.join(operator);
      }
      if (presenceOptions.mode === "any") {
        localize = {
          en: `Add a Presence to any Land`,
          fr: `Ajoutez une Présence sur n'importe quelle Région`,
          de: `Füge eine Präsenz auf einem beliebigen Land hinzu`,
          pl: `Dodaj Obecność do dowolnej Krainy`,
          ar: `أضف حضوراً إلى أي أرض`,
          zh: `添加靈跡到任意區域`,
          hu: `Jelenlét lerakása`,
          ko: `원하는 지역에 현신 1개 추가`,
          ja: `任意の土地にプレゼンスを追加`,
        };
        subText = localized(localize);
      } else if (presenceOptions.mode !== "plain") {
        if (presenceOptions.mode === "text") {
          // User wants a custom text presence addition
          localize = {
            en: `Add a Presence ${opt3}`,
            fr: `Ajoutez une Présence ${opt3}`,
            de: `Füge eine Präsenz hinzu ${opt3}`,
            pl: `Dodaj Obecność ${opt3}`,
            ar: `أضف حضوراً ${opt3}`,
            zh: `添加靈跡 ${opt3}`,
            hu: `Jelenlét lerakása ${opt3}`,
            ko: `${opt3}에 현신 1개 추가`,
            ja: `プレゼンスを追加 ${opt3}`,
          };
          subText = localized(localize);
        } else if (presenceOptions.mode === "relative") {
          let preposition = "at";
          if (range > 0) {
            preposition = "from";
          }
          const iconPreposition = IconName(preposition);
          const iconOpt3 = IconName(opt3);
          if (presenceOptions.reqs.length) {
            // Relative *and* a land requirement — "Add a Presence to Jungle,
            // from Sacred Site". Whole sentences per language for the same
            // reason as the token form: ko and ja put the land first.
            const land = reqsText.trim();
            localize = {
              en: `Add a Presence to ${land} ${iconPreposition} ${iconOpt3}`,
              fr: `Ajoutez une Présence à ${land} ${iconPreposition} ${iconOpt3}`,
              de: `Füge eine Präsenz auf ${land} ${iconPreposition} ${iconOpt3} hinzu`,
              pl: `Dodaj Obecność do ${land} ${iconPreposition} ${iconOpt3}`,
              ar: `أضف حضوراً إلى ${land} ${iconPreposition} ${iconOpt3}`,
              zh: `添加靈跡到${land}${iconPreposition}${iconOpt3}`,
              hu: `Jelenlét lerakása ${land} területre ${iconOpt3} ${iconPreposition}`,
              ko: `${iconOpt3}${iconPreposition} ${land}에 현신 1개 추가`,
              ja: `${iconOpt3}${iconPreposition}${land}にプレゼンスを追加`,
            };
          } else {
            localize = {
              en: `Add a Presence ${iconPreposition} ${iconOpt3}`,
              fr: `Ajoutez une Présence ${iconPreposition} ${iconOpt3}`,
              de: `Füge eine Präsenz ${iconPreposition} ${iconOpt3} hinzu`,
              pl: `Dodaj Obecność ${iconPreposition} ${iconOpt3}`,
              ar: `أضف حضوراً ${iconPreposition} ${iconOpt3}`,
              zh: `添加靈跡 ${iconPreposition} ${iconOpt3}`,
              hu: `Jelenlét lerakása ${iconPreposition} ${iconOpt3}`,
              ko: `${iconOpt3}${iconPreposition} 현신 1개 추가`,
              ja: `${iconOpt3} ${iconPreposition} プレゼンスを追加`,
            };
          }
          subText = localized(localize);
        } else if (presenceOptions.mode === "token" && presenceOptions.reqs.length) {
          // Token *and* a land requirement — "Add a Presence or a Beasts to any
          // Ocean". Written as whole sentences per language rather than by
          // appending the land clause to the token clause, because ko and ja put
          // the land first and the two would not compose.
          const iconToken = IconName(presenceOptions.token);
          // Trimmed: the requirement phrase ends in a space, which is harmless
          // where it finishes the sentence but not in ko/ja, where a particle
          // follows it directly.
          const landText = reqsText.trim();
          const isOrJoin = presenceOptions.tokenJoin === "or";
          const any = presenceOptions.isAnyRange;
          localize = {
            en: `Add a Presence ${isOrJoin ? "or" : "and"} a ${iconToken} to ${
              any ? "any " : ""
            }${landText}`,
            fr: `Ajoutez une Présence ${isOrJoin ? "ou" : "et"} un ${iconToken} à ${
              any ? "n'importe quel " : ""
            }${landText}`,
            de: `Füge eine Präsenz ${isOrJoin ? "oder" : "und"} ein ${iconToken} ${
              any ? "auf einem beliebigen " : "auf "
            }${landText} hinzu`,
            pl: `Dodaj Obecność ${isOrJoin ? "lub" : "i"} ${iconToken} do ${
              any ? "dowolnej " : ""
            }${landText}`,
            ar: `أضف حضوراً ${isOrJoin ? "أو" : "و"} ${iconToken} إلى ${
              any ? "أي " : ""
            }${landText}`,
            zh: `添加靈跡${isOrJoin ? "或" : "和"}${iconToken}到${any ? "任意" : ""}${landText}`,
            hu: `Jelenlét ${isOrJoin ? "vagy" : "és"} ${iconToken} lerakása ${
              any ? "bármely " : ""
            }${landText}`,
            ko: `${any ? "아무 " : ""}${landText}에 현신 1개 ${
              isOrJoin ? "혹은" : "및"
            } ${iconToken} 1개 추가`,
            ja: `${any ? "任意の" : ""}${landText}にプレゼンス${
              isOrJoin ? "または" : "と"
            }${iconToken}を追加`,
          };
          subText = localized(localize);
        } else if (presenceOptions.mode === "token") {
          // User wants to add a token in growth
          switch (presenceOptions.tokenJoin) {
            case "and": {
              //add presence and token
              const iconOpt3 = IconName(opt3);
              localize = {
                en: `Add a Presence and a ${iconOpt3}`,
                fr: `Ajoutez une Présence et un ${iconOpt3}`,
                de: `Füge eine Präsenz und ein ${iconOpt3} hinzu`,
                pl: `Dodaj Obecność i ${iconOpt3}`,
                ar: `أضف حضوراً و ${iconOpt3}`,
                zh: `添加靈跡和${iconOpt3}`,
                hu: `Jelenlét és ${iconOpt3} lerakása`,
                ko: `현신 1개 및 ${iconOpt3} 1개 추가`,
                ja: `プレゼンスと${iconOpt3}を追加`,
              };
              break;
            }
            case "or": {
              //add presence or token
              const iconOpt3 = IconName(opt3);
              localize = {
                en: `Add a Presence or a ${iconOpt3}`,
                fr: `Ajoutez une Présence ou un ${iconOpt3}`,
                de: `Füge eine Präsenz oder ein ${iconOpt3} hinzu`,
                pl: `Dodaj Obecność lub ${iconOpt3}`,
                ar: `أضف حضوراً أو ${iconOpt3}`,
                zh: `添加靈跡或${iconOpt3}`,
                hu: `Jelenlét vagy ${iconOpt3} lerakása`,
                ko: `현신 1개 혹은 ${iconOpt3} 1개 추가`,
                ja: `プレゼンスまたは${iconOpt3}を追加`,
              };
              break;
            }
            case "instead": {
              // Legacy: superseded by the add-token(...) action
              const iconOpt3 = IconName(opt3);
              localize = {
                en: `Add a ${iconOpt3} instead of a Presence`,
                fr: `Ajoutez un ${iconOpt3} au lieu d'une Présence`,
                de: `Füge ein ${iconOpt3} statt einer Präsenz hinzu`,
                pl: `Dodaj ${iconOpt3} zamiast Obecności`,
                ar: `أضف ${iconOpt3} بدلاً من الحضور`,
                zh: `添加${iconOpt3}而非靈跡`,
                hu: `${iconOpt3} lerakása Jelenlét helyett`,
                ko: `현신 대신 ${iconOpt3} 1개 추가`,
                ja: `プレゼンスの代わりに${iconOpt3}を追加`,
              };
              break;
            }
          }
          subText = localized(localize);
        } else {
          // User wants an OR or an AND requirement
          localize = {
            en: presenceOptions.isAnyRange ? `Add a Presence to any ` : `Add a Presence to `,
            fr: presenceOptions.isAnyRange
              ? `Ajoutez une Présence à n'importe quel `
              : `Ajoutez une Présence à `,
            de: presenceOptions.isAnyRange
              ? `Ergänze um eine Präsenz `
              : `Füge eine Präsenz hinzu `,
            pl: presenceOptions.isAnyRange ? `Dodaj Obecność do dowolnej ` : `Dodaj Obecność do `,
            ar: presenceOptions.isAnyRange ? `أضف حضوراً إلى أي ` : `أضف حضوراً إلى `,
            zh: presenceOptions.isAnyRange ? `添加靈跡到任意` : `添加靈跡到`,
            hu: presenceOptions.isAnyRange ? `Jelenlét lerakása bármely ` : `Jelenlét lerakása `,
            ko: presenceOptions.isAnyRange
              ? `아무 대지에 현신 1개 추가 `
              : ` 대지에 현신 1개 추가 `,
            ja: presenceOptions.isAnyRange ? `任意の土地にプレゼンスを追加 ` : `プレゼンスを追加 `,
          };
          subText = localized(localize) + reqsText;
        }
      } else {
        localize = {
          en: `Add a Presence`,
          fr: `Ajoutez une Présence`,
          de: `Füge eine Präsenz hinzu`,
          pl: `Dodaj Obecność`,
          ar: `أضف حضوراً`,
          zh: `添加靈跡`,
          hu: `Jelenlét lerakása`,
          ko: `현신 1개 추가`,
          ja: `プレゼンスを追加`,
        };
        subText = localized(localize);
      }
      // variable range
      if (isNaN(range) && !presenceOptions.isAnyRange) {
        const iconNum = IconName(range);
        localize = {
          en: elementNames.has(range)
            ? ` at Range equal to ${iconNum} Showing`
            : ` at Range ${iconNum}`,
          fr: elementNames.has(range)
            ? ` à Portée égale aux ${iconNum} Présents`
            : ` à Portée ${iconNum}`,
          de: elementNames.has(range)
            ? ` mit Reichweite gleich ausliegender ${iconNum}`
            : ` mit Reichweite ${iconNum}`,
          pl: elementNames.has(range)
            ? ` w Zasięgu równym widocznym ${iconNum}`
            : ` w Zasięgu ${iconNum}`,
          ar: elementNames.has(range) ? ` في مدى يساوي ${iconNum} الظاهرة` : ` في مدى ${iconNum}`,
          zh: elementNames.has(range) ? ` 距離等於顯示的${iconNum}` : ` 距離${iconNum}`,
          hu: elementNames.has(range)
            ? ` a látható ${iconNum}-nek megfelelő távolságra`
            : ` ${iconNum} távolságra`,
          ko: elementNames.has(range) ? ` ${iconNum} 표시와 동일한 거리에` : ` 거리 ${iconNum}에`,
          ja: elementNames.has(range)
            ? ` 表示されている${iconNum}と同じ距離で`
            : ` 距離${iconNum}で`,
        };
        subText = subText + localized(localize);
      }
      break;
    }
    case "gain-element":
      // Growth
      if (txt && !isNaN(txt)) {
        const iconNumTxt = IconName(num, txt);
        localize = {
          en: `Gain ${iconNumTxt}`,
          fr: `Gagnez ${iconNumTxt}`,
          de: `Erhalte ${iconNumTxt}`,
          pl: `Zyskaj ${iconNumTxt}`,
          ar: `احصل على ${iconNumTxt}`,
          zh: `獲得${iconNumTxt}`,
          hu: `${iconNumTxt} szerzése`,
          ko: `${iconNumTxt} 획득`,
          ja: `${iconNumTxt}を獲得`,
        };
      } else if (options.at(-1).toLowerCase() === "and") {
        localize = {
          en: `Gain ${ListLocalize(options.slice(0, -1))}`,
          fr: `Gagnez ${ListLocalize(options.slice(0, -1))}`,
          de: `Erhalte ${ListLocalize(options.slice(0, -1))}`,
          pl: `Zyskaj ${ListLocalize(options.slice(0, -1))}`,
          ar: `احصل على ${ListLocalize(options.slice(0, -1))}`,
          zh: `獲得${ListLocalize(options.slice(0, -1))}`,
          hu: `${ListLocalize(options.slice(0, -1))} szerzése`,
          ko: `${ListLocalize(options.slice(0, -1))} 획득`,
          ja: `${ListLocalize(options.slice(0, -1))}を獲得`,
        };
      } else {
        localize = {
          en: `Gain ${ListLocalize(options, "or")}`,
          fr: `Gagnez ${ListLocalize(options, "or")}`,
          de: `Erhalte ${ListLocalize(options, "or")}`,
          pl: `Zyskaj ${ListLocalize(options, "or")}`,
          ar: `احصل على ${ListLocalize(options, "or")}`,
          zh: `獲得${ListLocalize(options, "or")}`,
          hu: `${ListLocalize(options, "or")} szerzése`,
          ko: `${ListLocalize(options, "or")} 획득`,
          ja: `${ListLocalize(options, "or")}を獲得`,
        };
      }
      subText = localized(localize);
      break;
    case "elements":
    case "or-presence":
      localize = {
        en: "OR",
        fr: `OU`,
        de: "ODER",
        pl: "ALBO",
        ar: "أو",
        zh: "或",
        hu: `VAGY`,
        ko: `혹은`,
        ja: `または`,
      };
      subText = `${IconName(num)} ${localized(localize)} ${IconName(txt)}`;
      break;
    case "gain-power-card":
      if (txt) {
        let numName = IconName(num);
        localize = {
          en: `Gain ${numName} Power Card ${txt}`,
          fr: `Gagnez ${numName} Carte Pouvoir ${txt}`,
          de: `${numName} Fähigkeiten-karte erhalten ${txt}`,
          pl: `Pozyskaj ${numName} Kartę Mocy ${txt}`,
          ar: `احصل على بطاقة قوة ${numName} ${txt}`,
          zh: `獲得${numName}法術牌${txt}`,
          hu: `${numName} Erőkártya szerzése ${txt}`,
          ko: `${txt} 능력 카드 ${numName}장 획득`,
          ja: `${numName} パワーカード獲得 ${txt}`,
        };
      } else if (num) {
        let numName = IconName(num);
        localize = {
          en: `Gain ${numName} Power Card`,
          fr: `Gagnez ${numName} Carte Pouvoir`,
          de: `${numName} Fähigkeiten-karte erhalten`,
          pl: `Pozyskaj ${numName} Kartę Mocy`,
          ar: `احصل على بطاقة قوة ${numName}`,
          zh: `獲得${numName}法術牌`,
          hu: `${numName} Erőkártya szerzése`,
          ko: `능력 카드 ${numName}장 획득`,
          ja: `${numName} パワーカード獲得`,
        };
      } else {
        localize = {
          en: "Gain Power Card",
          fr: `Gagnez Carte Pouvoir`,
          de: "Fähigkeiten-karte erhalten",
          pl: "Pozyskaj Kartę Mocy",
          ar: "احصل على بطاقة قوة",
          zh: "獲得法術牌",
          hu: "Erőkártya szerzése",
          ko: "능력 카드 획득",
          ja: `パワーカード獲得`,
        };
      }
      subText = localized(localize);
      break;
    case "take-power-card":
      if (txt) {
        let numName = IconName(num);
        localize = {
          en: `Take ${numName} Power Card ${txt}`,
          fr: `Prenez ${numName} Carte Pouvoir ${txt}`,
          de: `${numName} Fähigkeiten-karte nehmen ${txt}`,
          pl: `Weź ${numName} Kartę Mocy ${txt}`,
          ar: `خذ بطاقة قوة ${numName} ${txt}`,
          zh: `拿取${numName}法術牌${txt}`,
          hu: `${numName} Erőkártya elvétele ${txt}`,
          ko: `${txt} 능력 카드 ${numName}장 가져오기`,
          ja: `${numName} パワーカードを取る ${txt}`,
        };
      } else if (num) {
        let numName = IconName(num);
        localize = {
          en: `Take ${numName} Power Card`,
          fr: `Prenez ${numName} Carte Pouvoir`,
          de: `${numName} Fähigkeiten-karte nehmen`,
          pl: `Weź ${numName} Kartę Mocy`,
          ar: `خذ بطاقة قوة ${numName}`,
          zh: `拿取${numName}法術牌`,
          hu: `${numName} Erőkártya elvétele`,
          ko: `능력 카드 ${numName}장 가져오기`,
          ja: `${numName} パワーカードを取る`,
        };
      } else {
        localize = {
          en: "Take Power Card",
          fr: `Prenez Carte Pouvoir`,
          de: "Fähigkeiten-karte nehmen",
          pl: "Weź Kartę Mocy",
          ar: "خذ بطاقة قوة",
          zh: "拿取法術牌",
          hu: "Erőkártya elvétele",
          ko: `능력 카드 가져오기`,
          ja: `パワーカードを取る`,
        };
      }
      subText = localized(localize);
      break;
    case "gain-energy":
      // gain-energy(2,  1  ,days-never-were,custom text & chosen icon)
      // gain-energy(num,txt,opt3           ,opt4)
      if (opt4) {
        // custom text
        if (num === 0 || num === "0") {
          // custom text, no flat energy
          localize = {
            en: `Gain ${txt} Energy per ${opt4}`,
            fr: `Gagnez ${txt} Energie par ${opt4}`,
            de: `Erhalte ${txt} Energie pro ${opt4} `,
            pl: `+${txt} Energii za każde ${opt4}`,
            ar: `احصل على ${txt} طاقة لكل ${opt4}`,
            zh: `每個${opt4}獲得${txt}能量`,
            hu: `Szerzel ${txt} Energiát minden ${opt4} után`,
            ko: `${opt4}마다 ${txt} 에너지 획득`,
            ja: `${opt4}ごとに${txt}エネルギーを獲得`,
          };
        } else {
          // custom text, with flat energy
          localize = {
            en: `Gain ${num} Energy and +${txt} more per ${opt4}`,
            fr: `Gagnez ${num} Energie et +${txt} plus par ${opt4}`,
            de: `Erhalte ${num} Energie und +${txt} mehr pro ${opt4}`,
            pl: `+${num} Energii. +${txt} za każde ${opt4}`,
            ar: `احصل على ${num} طاقة و+${txt} إضافية لكل ${opt4}`,
            zh: `獲得${num}能量，每個${opt4}額外+${txt}`,
            hu: `Szerzel ${num} Energiát és +${txt}-t minden ${opt4} után`,
            ko: `${num} 에너지 획득, ${txt} ${opt4}마다 1씩 추가 획득`,
            ja: `${num}エネルギーを獲得し、${opt4}ごとに+${txt}追加`,
          };
        }
      } else if (opt3) {
        const perIcon = IconName(opt3);
        if (num === 0 || num === "0") {
          // scaling, no flat energy
          localize = {
            en: elementNames.has(opt3)
              ? `Gain ${txt} Energy per ${perIcon} Showing`
              : `Gain ${txt} Energy per ${perIcon}`,
            fr: elementNames.has(opt3)
              ? `Gagnez ${txt} Energie par ${perIcon} Présent`
              : `Gagnez ${txt} Energie par ${perIcon}`,
            de: elementNames.has(opt3)
              ? `Erhalte ${txt} Energie pro ausliegendem ${perIcon}`
              : `Erhalte ${txt} Energie pro ${perIcon}`,
            pl: elementNames.has(opt3)
              ? `+${txt} Energii za każdy widoczny ${perIcon}`
              : `+${txt} Energii za każdy ${perIcon}`,
            ar: elementNames.has(opt3)
              ? `احصل على ${txt} طاقة لكل ${perIcon} ظاهر`
              : `احصل على ${txt} طاقة لكل ${perIcon}`,
            zh: elementNames.has(opt3)
              ? `每個顯示的${perIcon}獲得${txt}能量`
              : `每個${perIcon}獲得${txt}能量`,
            hu: elementNames.has(opt3)
              ? `Szerzel ${txt} Energiát minden látható ${perIcon} után`
              : `Szerzel ${txt} Energiát minden ${perIcon} után`,
            ko: elementNames.has(opt3)
              ? `표시된 ${perIcon}당 ${txt} 에너지 획득`
              : `${perIcon}당 ${txt} 에너지 획득`,
            ja: elementNames.has(opt3)
              ? `表示されている${perIcon}ごとに${txt}エネルギーを獲得`
              : `${perIcon}ごとに${txt}エネルギーを獲得`,
          };
        } else {
          // scaling w/ flat energy
          localize = {
            en: elementNames.has(opt3)
              ? `Gain ${num} Energy and +${txt} more per ${perIcon} Showing`
              : `Gain ${num} Energy and +${txt} more per ${perIcon}`,
            fr: elementNames.has(opt3)
              ? `Gagnez ${num} Energie et +${txt} plus par ${perIcon} Présent`
              : `Gagnez ${num} Energie et +${txt} plus par ${perIcon}`,
            de: elementNames.has(opt3)
              ? `Erhalte ${num} Energie und +${txt} mehr pro ausliegender ${perIcon} `
              : `Erhalte ${num} Energie und +${txt} mehr pro ${perIcon}`,
            pl: elementNames.has(opt3)
              ? `+${num} Energii i +${txt} za każdy widoczny ${perIcon}`
              : `+${num} Energii i +${txt} za każdy ${perIcon}`,
            ar: elementNames.has(opt3)
              ? `احصل على ${num} طاقة و+${txt} إضافية لكل ${perIcon} ظاهر`
              : `احصل على ${num} طاقة و+${txt} إضافية لكل ${perIcon}`,
            zh: elementNames.has(opt3)
              ? `獲得${num}能量，每個顯示的${perIcon}額外+${txt}`
              : `獲得${num}能量，每個${perIcon}額外+${txt}`,
            hu: elementNames.has(opt3)
              ? `Szerzel ${num} Energiát és +${txt} minden látható ${perIcon} után`
              : `Szerzel ${num} Energiát és +${txt}-t minden ${perIcon} után`,
            ko: elementNames.has(opt3)
              ? `${num} 에너지 획득 및 표시된 ${perIcon}당 +${txt} 추가`
              : `${num} 에너지 획득 및 ${perIcon}당 +${txt} 추가`,
            ja: elementNames.has(opt3)
              ? `${num}エネルギーを獲得し、表示されている${perIcon}ごとに+${txt}追加`
              : `${num}エネルギーを獲得し、${perIcon}ごとに+${txt}追加`,
          };
        }
      } else {
        // flat energy
        localize = {
          en: `Gain Energy`,
          fr: `Gagnez Energie`,
          de: `Erhalte Energie`,
          pl: `Zbierz Energię`,
          ar: `احصل على طاقة`,
          zh: `獲得能量`,
          hu: `Energia szerzése`,
          ko: `에너지 획득`,
          ja: `エネルギーを獲得`,
        };
      }
      subText = localized(localize);
      break;
    case "gain-card-play":
      subText =
        num && num > 1
          ? `+${num} ${localized(CardPlays)}/${localized(Turn)}`
          : `+1 ${localized(CardPlay)}/${localized(Turn)}`;
      break;
    case "growth-gain-card-play":
      num = num || 1;
      localize = {
        en: num > 1 ? ` +${num} Card Plays this turn` : ` +${num} Card Play this turn`,
        fr: num > 1 ? ` +${num} Cartes jouées ce tour` : ` +${num} Cartes jouées ce tour`,
        de: num > 1 ? "Karte ausspielen" : "Karte ausspielen",
        pl: num > 1 ? "Zagrane Karty" : "Zagraj jedną",
        ar: num > 1 ? ` +${num} استخدامات البطاقة هذا الدور` : ` +${num} استخدام البطاقة هذا الدور`,
        zh: num > 1 ? ` +${num}張卡牌使用次數本回合` : ` +${num}張卡牌使用次數本回合`,
        hu:
          num > 1
            ? ` +${num} kijátszható kártya ebben a fordulóban`
            : ` +${num} kijátszható kártya ebben a fordulóban`,
        ko: num > 1 ? ` 이번 차례에 카드 사용 횟수 +${num}` : ` 이번 차례에 카드 사용 횟수 +${num}`,
        ja: num > 1 ? ` +${num} 今ターンのカードプレイ` : ` +${num} 今ターンのカードプレイ`,
      };
      subText = localized(localize);
      break;
    case "reclaim-all":
    case "reclaim":
      if (txt) {
        const iconTxt = IconName(txt);
        if (elementNames.has(txt)) {
          localize = {
            en: "Reclaim All Cards with " + iconTxt,
            fr: "Récupérez toutes les Cartes avec " + iconTxt,
            de: "Nimm alle Karten wieder auf " + iconTxt,
            pl: "Odzyskaj wszystkie Karty z " + iconTxt,
            ar: "استعد جميع البطاقات مع " + iconTxt,
            zh: "回收所有有" + iconTxt + "的法術牌",
            hu: "Kártyák visszavétele, amin van " + iconTxt,
            ko: iconTxt + "능력 카드 모두 회수 ",
            ja: iconTxt + "を持つすべてのカードを回収",
          };
        } else {
          // non-english need translation updates
          localize = {
            en: `Reclaim All ${iconTxt} Cards`,
            fr: "Récupérez toutes les Cartes avec " + iconTxt,
            de: "Nimm alle Karten wieder auf " + iconTxt,
            pl: "Odzyskaj wszystkie Karty z " + iconTxt,
            ar: "استعد جميع البطاقات مع " + iconTxt,
            zh: "回收所有有" + iconTxt + "的法術牌",
            hu: "Kártyák visszavétele, amin van " + iconTxt,
            ko: iconTxt + "능력 카드 모두 회수 ",
            ja: iconTxt + "を持つすべてのカードを回収",
          };
        }
      } else {
        localize = {
          en: "Reclaim Cards",
          fr: `Récupérez les Cartes`,
          de: "Alle Karten wiedererlangen",
          pl: "Odzyskaj Karty",
          ar: "استعد البطاقات",
          zh: "回收法術牌",
          hu: "Kártyák visszavétele",
          ko: `카드 회수`,
          ja: `カードを回収`,
        };
      }
      subText = localized(localize);
      break;
    case "reclaim-one":
      if (txt) {
        const iconTxt = IconName(txt);
        if (elementNames.has(txt)) {
          localize = {
            en: "Reclaim One Card with " + iconTxt,
            fr: "Récupérer une Carte avec " + iconTxt,
            de: "Nimm eine Karte mit wieder auf " + iconTxt,
            pl: "Odzyskaj Jedną Kartę z " + iconTxt,
            ar: "استعد بطاقة واحدة مع " + iconTxt,
            zh: "回收1張有" + iconTxt + "的法術牌",
            hu: "Egy Erőkártya visszavétele, amin van " + iconTxt,
            ko: iconTxt + "카드 1장 회수",
            ja: iconTxt + "を持つカード1枚を回収",
          };
        } else {
          localize = {
            // non-english need translation updates
            en: `Reclaim One ${iconTxt} Card`,
            fr: "Récupérer une Carte avec " + iconTxt,
            de: "Nimm eine Karte mit wieder auf " + iconTxt,
            pl: "Odzyskaj Jedną Kartę z " + iconTxt,
            ar: "استعد بطاقة واحدة مع " + iconTxt,
            zh: "回收1張有" + iconTxt + "的法術牌",
            hu: "Egy Erőkártya visszavétele, amin van " + iconTxt,
            ko: iconTxt + "카드 1장 회수",
            ja: iconTxt + "を持つカード1枚を回収",
          };
        }
      } else {
        localize = {
          en: "Reclaim One",
          fr: "Récupérer une Carte",
          de: "1 Karte wiedererlangen",
          pl: "Odzyskaj Jedną",
          ar: "استعد بطاقة واحدة",
          zh: "回收1張法術牌",
          hu: "Egy Erőkártya visszavétele",
          ko: `카드 1장 회수`,
          ja: `カード1枚を回収`,
        };
      }
      subText = localized(localize);
      break;
    case "reclaim-num":
      if (num === 1) {
        localize = {
          en: `Reclaim ${num} Card`,
          fr: `Récupérer ${num} carte`,
          de: `${num} Karte zurücknehmen`,
          pl: `Odzyskaj ${num} kartę`,
          ar: `استرداد ${num} بطاقة`,
          zh: `取回${num}张牌`,
          hu: `${num} lap visszavételezése`,
          ko: `카드 ${num}장 회수`,
          ja: `カードを${num}枚回収する`,
        };
      } else {
        localize = {
          en: `Reclaim ${num} Cards`,
          fr: `Récupérer ${num} cartes`,
          de: `${num} Karten zurücknehmen`,
          pl: `Odzyskaj ${num} kart`,
          ar: `استرداد ${num} بطاقات`,
          zh: `取回${num}张牌`,
          hu: `${num} lap visszavételezése`,
          ko: `카드 ${num}장 회수`,
          ja: `カードを${num}枚回収する`,
        };
      }
      subText = localized(localize);
      break;
    case "reclaim-half":
      localize = {
        en: "Reclaim Half <em>(round up)</em>",
        fr: "Récupérez la moitié <em>(arrondi vers le haut)</em>",
        de: "Hälfte der Karten wiedererlangen",
        pl: "Odzyskaj połowę <em>(zaokrąglając w górę)</em>",
        ar: "استعد النصف <em>(تقريب للأعلى)</em>",
        zh: "回收一半法術牌<em>(向上取整)</em>",
        hu: "Erőkártyák felének visszavétele <em>(felfelé kerekítve)</em>",
        ko: "카드 절반 회수 <em>(올림)</em>",
        ja: `半分回収 <em>(切り上げ)</em>`,
      };
      subText = localized(localize);
      break;
    case "reclaim-custom":
      localize = {
        en: "Reclaim " + txt,
        fr: "Récupérez " + txt,
        de: "Karten wiedererlangen " + txt,
        pl: "Odzyskaj " + txt,
        ar: "استعد " + txt,
        zh: "回收" + txt,
        hu: txt + " visszavétele",
        ko: txt + " 카드 회수",
        ja: txt + "を回収",
      };
      subText = localized(localize);
      break;
    case "forget-power-card":
      localize = {
        en: "Forget Power Card",
        fr: "Oubliez des Cartes Pouvoir",
        de: "Fähigkeiten-karte vergessen",
        pl: "Zapomnij Kartę Mocy",
        ar: "انسَ بطاقة القوة",
        zh: "遺忘法術牌",
        hu: "Erőkártya elfelejtése",
        ko: `카드 1장 망각`,
        ja: `パワーカードを忘れる`,
      };
      subText = localized(localize);
      break;
    case "discard":
      if (num) {
        localize = {
          en: "Discard a Power Card with " + num,
          fr: "Défaussez une Carte Pouvoir avec " + num,
          de: "Wirf eine Fähigkeiten-karte ab mit " + num,
          pl: "Odrzuć 1 Kartę Mocy z " + num,
          ar: "تخلص من بطاقة قوة مع " + num,
          zh: "棄置有" + num + "的法術牌",
          hu: "Erőkártya eldobása, amin van " + num,
          ko: "능력 카드" + num + "장을 버리기",
          ja: num + "を持つパワーカードを捨てる",
        };
      } else {
        localize = {
          en: "Discard a Card",
          fr: "Défaussez une Carte",
          de: "1 Fähigkeiten-karte abwerfen",
          pl: "Odrzuć 1 Kartę Mocy",
          ar: "تخلص من بطاقة",
          zh: "棄置1張法術牌",
          hu: "Erőkártya eldobása",
          ko: "능력 카드 1장 버리기",
          ja: `カードを捨てる`,
        };
      }
      subText = localized(localize);
      break;
    case "destroy-presence":
      num = num ? num : 1;
      localize = {
        en: `Destroy ${num} of your Presence`,
        fr: `Détruisez ${num} de votre Présence`,
        de: "Zerstöre 1 deiner Präsenzen",
        pl: "Zniszcz 1 ze swoich Obecności",
        ar: `دمّر ${num} من حضورك`,
        zh: `摧毀${num}個你的靈跡`,
        hu: `${num} Jelenléted Elpusztítása`,
        ko: "현신 ${num}개 파괴",
        ja: `あなたのプレゼンス${num}個を破壊`,
      };
      subText = localized(localize);
      break;
    case "destroyed-presence":
      localize = {
        en: "Destroyed Presence",
        fr: "Destruisez la Présence",
        de: "Zerstörte Präsenz",
        pl: "Zniszczona Obecność",
        ar: "حضور مدمّر",
        zh: "被摧毀的靈跡",
        hu: "Elpusztított Jelenlét",
        ko: "파괴된 현신",
        ja: `破壊されたプレゼンス`,
      };
      if (iconNum > 1) {
        localize = {
          en: "up to " + iconNum + " Destroyed Presence",
          fr: "jusqu'à " + iconNum + " Présence Détruite",
          de: "bis zu " + iconNum + " zerstörte Präsenz",
          pl: "do " + iconNum + " Zniszczonych Obecności",
          ar: "حتى " + iconNum + " حضور مدمّر",
          zh: "至多" + (localized(numLocalize)[iconNum] || iconNum) + " 被摧毀的靈跡",
          hu: "legfeljebb " + iconNum + " Elpusztított Jelenlét",
          ko: "파괴된 현신을" + iconNum + "개까지",
          ja: `最大` + iconNum + `個の破壊されたプレゼンス`,
        };
      }
      subText = localized(localize);
      break;
    case "make-fast":
      localize = {
        en: "One of your Powers may be Fast",
        fr: "Un de vos Pouvoirs peut être Rapide",
        de: "Eine deiner Fähigkeiten darf schnell sein",
        pl: "Jedna z twoich Mocy może być Szybka",
        ar: "يمكن أن تكون إحدى قواك سريعة",
        zh: "可以將你的一個法術改為快速",
        hu: "Egy Erőd ehet Gyors",
        ko: "당신의 능력 1개를 빠른 능력으로 간주",
        ja: `あなたのパワーの1つを高速にできます`,
      };
      subText = localized(localize);
      break;
    case "gain-card-pay-2":
      localize = {
        en: "Pay 2 Energy to Gain a Power Card",
        fr: "Payez 2 Energie pour Gagnez une Carte Pouvoir",
        de: "Zahle 2 Energie, um 1 Fähigkeiten-karte zu erlangen",
        pl: "Wydaj 2 Energii, by Pozyskać Kartę Mocy",
        ar: "ادفع 2 طاقة للحصول على بطاقة قوة",
        zh: "支付2能量以獲得1張法術牌",
        hu: "Fizess 2 Energiát, hogy szerezz 1 Erőkártyát",
        ko: "에너지 2를 지불해서 능력 카드 1장 획득",
        ja: `エネルギー2を支払ってパワーカードを獲得`,
      };
      subText = localized(localize);
      break;
    case "ignore-range":
      localize = {
        en: "You may ignore Range this turn",
        fr: "Vous pouvez ignorer la Portée ce tour-ci",
        de: "Ignoriere diese Runde Reichweite",
        pl: "W tej turze możesz ignorować Zasięg Mocy",
        ar: "يمكنك تجاهل المدى هذا الدور",
        zh: "這回合你可以無視距離上限",
        hu: "A távolságokat figyelmen kívül hagyhatod ebben a fordulóban",
        ko: "이번 차례에 사정거리 무시 가능",
        ja: `今ターンは距離を無視できます`,
      };
      subText = localized(localize);
      break;
    case "markerplus":
      localize = {
        en: "Prepare " + iconNum + " Element Marker" + plural,
        fr: "Preparez " + iconNum + " Marqueur d'Element" + plural,
        de: iconNum + " Element-Marker vorbereiten",
        pl:
          iconNum > 1
            ? "Przygotuj " + iconNum + " Znaczników Żywiołów"
            : "Przygotuj 1 Znacznik Żywiołów",
        ar: "جهّز " + iconNum + " علامة عنصر" + plural,
        zh: "準備" + iconNum + "個元素標記" + plural,
        hu: "Készíts elő " + iconNum + " Elemjelzőt" + plural,
        ko: "원소 마커" + iconNum + "개 준비",
        ja: iconNum + "個のエレメントマーカーを準備" + plural,
      };
      subText = localized(localize);
      break;
    case "markerminus":
      localize = {
        en: "Discard " + iconNum + " Element Marker" + plural,
        fr: "Défaussez " + iconNum + " Marqueur d'Element" + plural,
        de: iconNum + " Element-Marker ablegen",
        pl:
          iconNum > 1 ? "Odrzuć " + iconNum + " Znaczników Żywiołów" : "Odrzuć 1 Znacznik Żywiołów",
        ar: "تخلص من " + iconNum + " علامة عنصر" + plural,
        zh: "棄置" + iconNum + "個元素標記" + plural,
        hu: "Dobj el " + iconNum + " Elemjelzőt" + plural,
        ko: "원소 마커" + iconNum + "개 버리기",
        ja: iconNum + "個のエレメントマーカーを捨てる" + plural,
      };
      subText = localized(localize);
      break;
    case "isolate":
      if (num) {
        localize = {
          en: "Isolate a Land",
          fr: "Isolez une Région",
          de: "Isoliere ein Land",
          pl: "Izoluj Krainę",
          ar: "اعزل أرضاً",
          zh: "隔離一個區域",
          hu: "Izolálj egy területet",
          ko: "대상 지역을 고립시킨다",
          ja: `土地1つを孤立させる`,
        };
      } else {
        localize = {
          en: "Isolate " + iconNum + " of your Lands",
          fr: "Isolez " + iconNum + " de vos Régions",
          de: iconNum + " deiner Gebiete isolieren",
          pl: iconNum > 1 ? "Izoluj " + iconNum + " twoje krainy" : "Izoluj 1 twoją krainę",
          ar: "اعزل " + iconNum + " من أراضيك",
          zh: "阻隔 " + (localized(numLocalize)[iconNum] || iconNum) + " 你的區域",
          hu: "Izoláld " + iconNum + " területedet",
          ko: "당신의 지역 중 " + iconNum + "개의 지역을 고립시킨다",
          ja: `あなたの土地` + iconNum + `個を孤立させる`,
        };
      }
      subText = localized(localize);
      break;
    case "reclaim-none":
      localize = {
        en: "Reclaim None",
        fr: "Ne Récupérez Aucun",
        de: "Nichts wiedererlangen",
        pl: "Nie Odzyskuj Karty",
        ar: "لا تسترد شيئاً",
        zh: "不回收法術牌",
        hu: "Nem vehetsz vissza",
        ko: "회수 없음",
        ja: `回収しない`,
      };
      subText = localized(localize);
      break;
    case "increase-energy":
      localize = {
        en: "+" + num + " Energy",
        fr: "+" + num + " Energie",
        de: "+" + num + " Energie",
        pl: "+" + num + " Energii",
        ar: "+" + num + " طاقة",
        zh: "+" + num + " 能量",
        hu: "+" + num + " Energia",
        ko: "에너지" + "+" + num,
        ja: `+` + num + ` エネルギー`,
      };
      subText = localized(localize);
      break;
    case "move-presence":
    case "growth-move-presence":
      if (txt) {
        if (isNaN(txt)) {
          // Move a presence and a token together
          const iconTxt = IconName(txt);
          localize = {
            en: `Move a Presence and ${iconTxt} together`,
            fr: `Déplacez une Présence et ${iconTxt} ensemble`,
            de: `Verschiebe gemeinsam 1 Präsenz und 1 ${iconTxt}`,
            pl: `Przesuń Obecność i ${iconTxt} jednocześnie`,
            ar: `حرّك حضوراً و${iconTxt} معاً`,
            zh: `一起移動靈跡和${iconTxt}`,
            hu: `Jelenlét és ${iconTxt} mozgatása együtt`,
            ko: `${iconTxt}와 함께 현신 이동`,
            ja: `プレゼンスと${iconTxt}を一緒に移動`,
          };
        } else {
          // Move x presence
          localize = {
            en: "Move up to " + txt + " Presence together",
            fr: "Déplacez jusqu'à " + txt + " Présences ensemble",
            de: "Bewege bis zu " + txt + " Präsenzen gemeinsam",
            pl: "Przesuń do " + txt + " Obecności jednocześnie",
            ar: "حرّك حتى " + txt + " حضور معاً",
            zh: "一起移動最多" + txt + "個靈跡",
            hu: "Legfeljebb " + txt + " Jelenlét mozgatása együtt",
            ko: "현신을 " + txt + "개까지 함께 이동",
            ja: "最大" + txt + "個のプレゼンスを一緒に移動",
          };
        }
      } else {
        // only one parameter
        if (isNaN(num) && !elementNames.has(num)) {
          // its a terrain
          const iconNum = IconName(num);
          localize = {
            en: "Move a Presence to " + iconNum + " land",
            fr: "Déplacez une Présence vers " + iconNum + " Région",
            de: "Verschiebe eine Präsenz in das Gebiet " + iconNum,
            pl: "Przesuń Obecność do " + iconNum,
            ar: "حرّك حضوراً إلى أرض " + iconNum,
            zh: "移動靈跡到" + iconNum + "區域",
            hu: "Jelenlét mozgatása " + iconNum + " területre",
            ko: iconNum + "지역으로 현신 1개 이동",
            ja: iconNum + "の土地にプレゼンスを移動",
          };
        } else {
          // its a number or an element
          if (str.includes("growth")) {
            // no # in growth
            localize = {
              en: "Move a Presence",
              fr: "Déplacez une Presence",
              de: "Präsenz " + num + " bewegen",
              pl: "Przesuń Obecność",
              ar: "حرّك حضوراً",
              zh: "移動靈跡",
              hu: "Jelenlét mozgatása",
              ko: "현신 1개 이동",
              ja: `プレゼンスを移動`,
            };
          } else {
            localize = {
              en: "Move a Presence " + num,
              fr: "Déplacez une Présence " + num,
              de: "Präsenz " + num + " bewegen",
              pl: "Przenieś Obecność " + num,
              ar: "حرّك حضوراً " + num,
              zh: "移動靈跡" + num,
              hu: "Jelenlét mozgatása " + num,
              ko: "현신 " + num + "개 이동",
              ja: "プレゼンスを移動 " + num,
            };
          }
        }
      }
      subText = localized(localize);
      // Check for element-range
      if (elementNames.has(num)) {
        const iconNum = IconName(num);
        localize = {
          en: ` at Range equal to ${iconNum} Showing`,
          fr: ` à Portée égale aux ${iconNum} Présents`,
          de: ` mit Reichweite gleich ausliegender ${iconNum}`,
          pl: ` w Zasięgu równym widocznym ${iconNum}`,
          ar: ` في مدى يساوي ${iconNum} الظاهرة`,
          zh: ` 距離等於顯示的${iconNum}`,
          hu: ` a látható ${iconNum}-nek megfelelő távolságra`,
          ko: `사정거리는 ${iconNum}의 수와 같다`,
          ja: ` 表示されている${iconNum}と同じ距離で`,
        };
        subText += localized(localize);
      }
      break;
    case "damage":
      if (txt) {
        if (elementNames.has(txt)) {
          // Elements are counted on the spirit, not in the land.
          let elementName = IconName(txt);
          localize = {
            en: `1 Damage per ${elementName} Showing`,
            fr: `1 Dégât par ${elementName} Présent`,
            de: `1 Schaden pro ausliegendem ${elementName}`,
            pl: `1 Obrażenie za każdy widoczny ${elementName}`,
            ar: `1 ضرر لكل ${elementName} ظاهر`,
            zh: `每個顯示的${elementName}造成1點傷害`,
            hu: `1 Sebzés minden látható ${elementName} után`,
            ko: `표시된 ${elementName}당 피해 1`,
            ja: `表示されている${elementName}ごとに1ダメージ`,
          };
        } else if (isNaN(txt)) {
          let tokenName = IconName(txt);
          localize = {
            en: `1 Damage per ${tokenName} in a Land`,
            fr: `1 Dégât par ${tokenName} dans une Terre`,
            de: `1 Schaden pro ${tokenName} in einem Land`,
            pl: `1 Obrażenie za ${tokenName} w Krainie`,
            ar: `1 ضرر لكل ${tokenName} في أرض`,
            zh: `每片土地每个${tokenName}造成1点伤害`,
            hu: `1 Sebzés / ${tokenName} egy Területen`,
            ko: `한 지역 내 ${tokenName}당 피해 1`,
            ja: `1つの土地の${tokenName}ごとに1ダメージ`,
          };
        } else {
          localize = {
            en: `${txt} Damage at Range ${num}`,
            fr: `${txt} Dégat à ${num} de portée`,
            de: `${txt} Schaden mit ${num} Reichweite`,
            pl: `${txt} Obrażeń w Zasięgu ${num}`,
            ar: `${txt} ضرر في المدى ${num}`,
            zh: `距離${num}造成${txt}傷害`,
            hu: `${txt} Sebzés ${num} távolságra`,
            ko: `사정거리 ${num}내에 피해 ${txt}`,
            ja: `距離${num}で${txt}ダメージ`,
          };
        }
      } else {
        localize = {
          en: `${num} Damage in one of your Lands`,
          fr: `${num} Dégat à une de vos Régions`,
          de: "1 Schaden in 1 deiner Gebiete",
          pl: "1 Obrażenie w jednej z twoich Krain",
          ar: `${num} ضرر في إحدى أراضيك`,
          zh: `在你的1個區域造成${num}點傷害`,
          hu: `${num} Sebzés az egyik területeden`,
          ko: `당신의 지역 중 한 곳에 피해 ${num}`,
          ja: `あなたの土地1つで${num}ダメージ`,
        };
      }
      subText = localized(localize);
      break;
    case "defend": {
      // defend(x) / defend(x,y): num is the Defend value, txt the range.
      const defendNum = num || 1;
      if (txt) {
        localize = {
          en: `Defend ${defendNum} at Range ${txt}`,
          fr: `Défense ${defendNum} à ${txt} de portée`,
          de: `Verteidigung ${defendNum} mit ${txt} Reichweite`,
          pl: `Obrona ${defendNum} w Zasięgu ${txt}`,
          ar: `دفاع ${defendNum} في المدى ${txt}`,
          zh: `距離${txt}防禦${defendNum}`,
          hu: `Védelem ${defendNum} ${txt} távolságra`,
          ko: `사정거리 ${txt}내에 방어 ${defendNum}`,
          ja: `距離${txt}で防御${defendNum}`,
        };
      } else {
        localize = {
          en: `Defend ${defendNum} in one of your Lands`,
          fr: `Défense ${defendNum} dans une de vos Régions`,
          de: `Verteidigung ${defendNum} in 1 deiner Gebiete`,
          pl: `Obrona ${defendNum} w jednej z twoich Krain`,
          ar: `دفاع ${defendNum} في إحدى أراضيك`,
          zh: `在你的1個區域防禦${defendNum}`,
          hu: `Védelem ${defendNum} az egyik területeden`,
          ko: `당신의 지역 중 한 곳에 방어 ${defendNum}`,
          ja: `あなたの土地1つで防御${defendNum}`,
        };
      }
      subText = localized(localize);
      break;
    }
    case "custom":
      subText = num;
      break;
    case "gain-range":
      localize = {
        en: `+${num} Range`,
        fr: `+${num} Portée`,
        de: `+${num} Reichweite`,
        pl: `+${num} Zasięgu`,
        ar: `+${num} مدى`,
        zh: `+${num} 距離`,
        hu: `+${num} távolság`,
        ko: `사정거리 +${num}`,
        ja: `+${num} 距離`,
      };
      subText = localized(localize);
      if (txt) {
        localize = {
          en: ` on ${txt}`,
          fr: ` sur ${txt}`,
          de: ` auf ${txt}`,
          pl: ` na ${txt}`,
          ar: ` على ${txt}`,
          zh: ` 在${txt}上`,
          hu: ` ${txt} területre`,
          ko: `${txt}에`,
          ja: ` ${txt}で`,
        };
        subText += localized(localize);
      }
      break;
    case "growth-gain-range":
      if (txt) {
        switch (txt) {
          case "powers":
          case "power":
            localize = {
              en: `Your Powers gain +${num} Range this turn`,
              fr: `Vos Pouvoirs gagnent +${num} de Portée ce tour`,
              de: `Deine Fähigkeiten erhalten +${num} Reichweite in diesem Zug`,
              pl: `W tej turze twoje Moce zyskują +${num} zasięgu`,
              ar: `تكتسب قواك +${num} مدى هذا الدور`,
              zh: `你的法術本回合獲得+${num}距離`,
              hu: `+${num} távolság minden Erődre ebben a fordulóban`,
              ko: `이번 차례에 당신의 능력은 사정 거리 +${num}`,
              ja: `今ターン、あなたのパワーは+${num}距離を得る`,
            };
            break;
          case "power cards":
            localize = {
              en: `Your Power Cards gain +${num} Range this turn`,
              fr: `Vos Cartes Pouvoirs gagnent +${num} de Portée ce tour-ci`,
              de: `Deine Fähigkeiten erhalten +${num} Reichweite in diesem Zug`,
              pl: `W tej turze twoje Karty Mocy zyskują +${num} zasięgu`,
              ar: `تكتسب بطاقات القوة لديك +${num} مدى هذا الدور`,
              zh: `你的法術牌本回合獲得+${num}距離`,
              hu: `+${num} távolság minden Erőkártyádra ebben a fordulóban`,
              ko: `이번 차례에 당신의 능력 카드들은 사정 거리 +${num}`,
              ja: `今ターン、あなたのパワーカードは+${num}距離を得る`,
            };
            break;
          case "everything":
            localize = {
              en: `+${num} Range on everything this turn`,
              fr: `+${num} de Portée sur tout ce tour-ci`,
              de: `+${num} Reichweite in diesem Zug`,
              pl: `+${num} zasięgu dla wszystkich twoich akcji w tej turze`,
              ar: `+${num} مدى على كل شيء هذا الدور`,
              zh: `本回合所有東西獲得+${num}距離`,
              hu: `+${num} távolság mindenre ebben a fordulóban`,
              ko: `이번 차례에 사정 거리 +${num}(모든 경우에 대해)`,
              ja: `今ターン、すべてに+${num}距離`,
            };
            break;
          case "innate":
          case "innate power":
          case "innate powers":
            localize = {
              en: `Your Innate Powers gain +${num} Range this turn`,
              fr: `Vos Pouvoirs Innés gagnent +${num} de Portée ce tour`,
              de: `Deine Basisfähigkeiten erhalten +${num} Reichweite während diesem Zug`,
              pl: `W tej turze twoje Wrodzone Moce zyskują +${num} zasięgu`,
              ar: `تكتسب قواك الفطرية +${num} مدى هذا الدور`,
              zh: `你的固有法術本回合獲得+${num}距離`,
              hu: `+${num} távolság az Ősi Erőidre ebben a fordulóban`,
              ko: `이번 차례에 당신의 타고난 능력은 사정 거리 +${num}`,
              ja: `今ターン、あなたの固有パワーは+${num}距離を得る`,
            };
            break;
          default:
            localize = {
              en: `+${num} Range on ${txt} this turn`,
              fr: `+${num} de Portée sur ${txt} ce tour`,
              de: `+${num} Reichweite auf ${txt} in diesem Zug`,
              pl: `W tej turze ${txt} zyskuje +${num} zasięgu`,
              ar: `+${num} مدى على ${txt} هذا الدور`,
              zh: `${txt}本回合獲得+${num}距離`,
              hu: `+${num} távolság ${txt} ebben a fordulóban`,
              ko: `이번 차례에 ${txt} 사정 거리 +${num}`,
              ja: `今ターン、${txt}に+${num}距離`,
            };
        }
      } else {
        localize = {
          en: `Your Powers gain +${num} Range this turn`,
          fr: `Vos Pouvoirs gagnent +${num} de Portée ce tour`,
          de: `Deine Fähigkeiten erhalten +${num} Reichweite in diesem Zug`,
          pl: `W tej turze twoje Moce zyskują +${num} zasięgu`,
          ar: `تكتسب قواك +${num} مدى هذا الدور`,
          zh: `你的法術本回合獲得+${num}距離`,
          hu: `+${num} távolság minden Erődre ebben a fordulóban`,
          ko: `이번 차례에 당신의 능력은 사정 거리 +${num}`,
          ja: `今ターン、あなたのパワーは+${num}距離を得る`,
        };
      }
      subText = localized(localize);
      break;
    case "lose-range":
      localize = {
        en: `-${num} Range`,
        fr: `-${num} Portée`,
        de: `-${num} Reichweite`,
        pl: `-${num} Zasięgu`,
        ar: `-${num} مدى`,
        zh: `-${num} 距離`,
        hu: `-${num} távolság`,
        ko: `사정거리 -${num}`,
        ja: `-${num} 距離`,
      };
      subText = localized(localize);
      if (txt) {
        localize = {
          en: ` on ${txt}`,
          fr: ` sur ${txt}`,
          de: ` auf ${txt}`,
          pl: ` na ${txt}`,
          ar: ` على ${txt}`,
          zh: ` 在${txt}上`,
          hu: ` ${txt} területre`,
          ko: `${txt}에`,
          ja: ` ${txt}で`,
        };
        subText += localized(localize);
      }
      break;
    case "growth-lose-range":
      if (txt) {
        switch (txt) {
          case "powers":
          case "power":
            localize = {
              en: `Your Powers lose ${num} Range this turn`,
              fr: `Vos Pouvoirs perdent ${num} de Portée ce tour`,
              de: `Deine Fähigkeiten verlieren ${num} Reichweite in diesem Zug`,
              pl: `W tej turze twoje Moce tracą ${num} zasięgu`,
              ar: `تفقد قواك ${num} مدى هذا الدور`,
              zh: `你的法術本回合失去${num}距離`,
              hu: `${num} távolságot veszít minden Erőd ebben a fordulóban`,
              ko: `이번 차례에 당신의 능력은 사정 거리 -${num}`,
              ja: `今ターン、あなたのパワーは${num}距離を失う`,
            };
            break;
          case "power cards":
            localize = {
              en: `Your Power Cards lose ${num} Range this turn`,
              fr: `Vos Cartes Pouvoirs perdent ${num} de Portée ce tour-ci`,
              de: `Deine Fähigkeitskarten verlieren ${num} Reichweite in diesem Zug`,
              pl: `W tej turze twoje Karty Mocy tracą ${num} zasięgu`,
              ar: `تفقد بطاقات القوة لديك ${num} مدى هذا الدور`,
              zh: `你的法術牌本回合失去${num}距離`,
              hu: `${num} távolságot veszít minden Erőkártyád ebben a fordulóban`,
              ko: `이번 차례에 당신의 능력 카드들은 사정 거리 -${num}`,
              ja: `今ターン、あなたのパワーカードは${num}距離を失う`,
            };
            break;
          case "everything":
            localize = {
              en: `-${num} Range on everything this turn`,
              fr: `-${num} de Portée sur tout ce tour-ci`,
              de: `-${num} Reichweite in diesem Zug`,
              pl: `-${num} zasięgu dla wszystkich twoich akcji w tej turze`,
              ar: `-${num} مدى على كل شيء هذا الدور`,
              zh: `本回合所有東西失去${num}距離`,
              hu: `-${num} távolság mindenre ebben a fordulóban`,
              ko: `이번 차례에 사정 거리 -${num}(모든 경우에 대해)`,
              ja: `今ターン、すべてに${num}距離を失う`,
            };
            break;
          case "innate":
          case "innate power":
          case "innate powers":
            localize = {
              en: `Your Innate Powers lose ${num} Range this turn`,
              fr: `Vos Pouvoirs Innés perdent ${num} de Portée ce tour`,
              de: `Deine Basisfähigkeiten verlieren ${num} Reichweite während diesem Zug`,
              pl: `W tej turze twoje Wrodzone Moce tracą ${num} zasięgu`,
              ar: `تفقد قواك الفطرية ${num} مدى هذا الدور`,
              zh: `你的固有法術本回合失去${num}距離`,
              hu: `${num} távolságot veszítenek az Ősi Erőid ebben a fordulóban`,
              ko: `이번 차례에 당신의 타고난 능력은 사정 거리 -${num}`,
              ja: `今ターン、あなたの固有パワーは${num}距離を失う`,
            };
            break;
          default:
            localize = {
              en: `-${num} Range on ${txt} this turn`,
              fr: `-${num} de Portée sur ${txt} ce tour`,
              de: `-${num} Reichweite auf ${txt} in diesem Zug`,
              pl: `W tej turze ${txt} traci ${num} zasięgu`,
              ar: `-${num} مدى على ${txt} هذا الدور`,
              zh: `${txt}本回合失去${num}距離`,
              hu: `-${num} távolság ${txt} ebben a fordulóban`,
              ko: `이번 차례에 ${txt} 사정 거리 -${num}`,
              ja: `今ターン、${txt}に${num}距離を失う`,
            };
        }
      } else {
        localize = {
          en: `Your Powers lose ${num} Range this turn`,
          fr: `Vos Pouvoirs perdent ${num} de Portée ce tour`,
          de: `Deine Fähigkeiten verlieren ${num} Reichweite in diesem Zug`,
          pl: `W tej turze twoje Moce tracą ${num} zasięgu`,
          ar: `تفقد قواك ${num} مدى هذا الدور`,
          zh: `你的法術本回合失去${num}距離`,
          hu: `${num} távolságot veszít minden Erőd ebben a fordulóban`,
          ko: `이번 차례에 당신의 능력은 사정 거리 -${num}`,
          ja: `今ターン、あなたのパワーは${num}距離を失う`,
        };
      }
      subText = localized(localize);
      break;
    case "add-token":
      //add-token(range#/token,and/or/conditional,token,num/[othertokens])
      if (isNaN(num) && num !== "any") {
        // its a presence track token
        const iconNum = IconName(num);
        localize = {
          en: `Add 1 ${iconNum} to 1 of your Lands`,
          fr: `Ajoutez 1 ${iconNum} sur 1 de vos Régions`,
          de: `Füge 1 ${iconNum} auf eines deiner Gebiete mit einer Präsenz hinzu`,
          pl: `Dodaj 1 ${iconNum} do jednej z twoich Krain`,
          ar: `أضف 1 ${iconNum} إلى إحدى أراضيك`,
          zh: `添加1個${iconNum}到你的1個區域`,
          hu: `Rakj le 1 ${iconNum} jelzőt az egyik területedre`,
          ko: `당신의 지역에 ${iconNum} 1개 추가`,
          ja: `あなたの土地1つに${iconNum}1個を追加`,
        };
      } else {
        // its a growth token
        if (opt4 && isNaN(opt4)) {
          if (txt === "conditional") {
            //condition
            let token = IconName(opt3);
            let landtype = IconName(opt4);
            let particle = num === "any" ? "any" : "a";
            localize = {
              en: localized(landtypeNames)[opt4]
                ? `Add a ${token} to ${particle} ${landtype}`
                : `Add a ${token} to ${particle} Land with ${landtype}`,
              fr: localized(landtypeNames)[opt4]
                ? `Ajoutez un ${token} à un ${landtype}`
                : `Ajoutez un ${token} à une Région avec ${landtype}`,
              de: localized(landtypeNames)[opt4]
                ? `Füge ein ${token} zu einem ${landtype} hinzu`
                : `Füge ein ${token} zu einem Gebiet mit ${landtype} hinzu`,
              pl: localized(landtypeNames)[opt4]
                ? `Dodaj ${token} do ${landtype}`
                : `Dodaj ${token} do Krainy z ${landtype}`,
              ar: localized(landtypeNames)[opt4]
                ? `أضف ${token} إلى ${landtype}`
                : `أضف ${token} إلى أرض مع ${landtype}`,
              zh: localized(landtypeNames)[opt4]
                ? `添加${token}到${landtype}`
                : `添加${token}到有${landtype}的區域`,
              hu: localized(landtypeNames)[opt4]
                ? `Rakj le egy ${token} jelzőt ${landtype} területre`
                : `Rakj le egy ${token} jelzőt egy területre, ahol van ${landtype}`,
              ko: localized(landtypeNames)[opt4]
                ? `${landtype}에 ${token} 추가`
                : `${landtype}가 있는 지역에 ${token} 추가`,
              ja: localized(landtypeNames)[opt4]
                ? `${landtype}に${token}を追加`
                : `${landtype}がある土地に${token}を追加`,
            };
          } else {
            //multiple tokens of different types
            localize = {
              en: `Add a ${ListLocalize(options.slice(2), txt)} ${txt === "and" ? "together" : ""}`,
              fr: `Ajoutez un ${ListLocalize(options.slice(2), txt)} ${
                txt === "and" ? "ensemble" : ""
              }`,
              de: `Lege ein ${ListLocalize(options.slice(2), txt)} ${
                txt === "and" ? "zusammen" : ""
              }`,
              pl: `Dodaj ${ListLocalize(options.slice(2), txt)} ${
                txt === "and" ? "jednocześnie" : ""
              }`,
              ar: `أضف ${ListLocalize(options.slice(2), txt)} ${txt === "and" ? "معاً" : ""}`,
              zh: `添加${ListLocalize(options.slice(2), txt)} ${txt === "and" ? "一起" : ""}`,
              hu: `Rakj le egy ${ListLocalize(options.slice(2), txt)} ${
                txt === "and" ? "együtt" : ""
              }`,
              ko: `${ListLocalize(options.slice(2), txt)} ${txt === "and" ? "함께" : ""} 추가`,
              ja: `${ListLocalize(options.slice(2), txt)}を追加 ${txt === "and" ? "一緒に" : ""}`,
            };
          }
        } else if (opt4) {
          //multiple tokens of the same type
          const iconOpt3Opt4 = IconName(opt3, opt4);
          localize = {
            en: `Add ${iconOpt3Opt4} together`,
            fr: `Ajoutez ${iconOpt3Opt4} ensemble`,
            de: `Füge ${iconOpt3Opt4} zusammen`,
            pl: `Dodaj ${iconOpt3Opt4} jednocześnie`,
            ar: `أضف ${iconOpt3Opt4} معاً`,
            zh: `一起添加${iconOpt3Opt4}`,
            hu: `Rakj le ${iconOpt3Opt4} jelzőket együtt`,
            ko: `${iconOpt3Opt4} 함께 추가`,
            ja: `${iconOpt3Opt4}を一緒に追加`,
          };
        } else {
          // one token
          const iconOpt3 = IconName(opt3);
          localize = {
            en: `Add a ${iconOpt3}`,
            fr: `Ajoutez un ${iconOpt3}`,
            de: `Füge ein ${iconOpt3} hinzu`,
            pl: `Dodaj ${iconOpt3}`,
            ar: `أضف ${iconOpt3}`,
            zh: `添加${iconOpt3}`,
            hu: `Rakj le egy ${iconOpt3} jelzőt`,
            ko: `${iconOpt3} 1개 추가`,
            ja: `${iconOpt3}を追加`,
          };
        }
      }
      subText = localized(localize);
      break;
    case "replace":
      if (num > 0) {
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localize = {
          en: `You may Replace ${iconTxt} with ${iconOpt3}`,
          fr: `Vous pouvez Remplacer ${iconTxt} par ${iconOpt3}`,
          de: `Du darfst ${iconTxt} durch ${iconOpt3} ersetzen`,
          pl: `Możesz Zamienić ${iconTxt} na ${iconOpt3}`,
          ar: `يمكنك استبدال ${iconTxt} بـ ${iconOpt3}`,
          zh: `你可以用${iconOpt3}替換${iconTxt}`,
          hu: `Lecserélhetsz egy ${iconTxt}-t egy ${iconOpt3} jelzőre`,
          ko: `${iconTxt}를 ${iconOpt3}로 교체할 수 있다`,
          ja: `${iconTxt}を${iconOpt3}と交換できます`,
        };
      } else {
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localize = {
          en: `You may Replace 1 ${iconTxt} in your Lands with ${iconOpt3}`,
          fr: `Vous pouvez Remplacer 1 ${iconTxt} dans votre Région par ${iconOpt3}`,
          de: `Du darfst 1 ${iconTxt} in einem deiner Gebiete mit ${iconOpt3} ersetzen`,
          pl: `Możesz Zamienić 1 ${iconTxt} w jednej z Twoich krain z ${iconOpt3}`,
          ar: `يمكنك استبدال 1 ${iconTxt} في أراضيك بـ ${iconOpt3}`,
          zh: `你可以用${iconOpt3}替換你區域中的1個${iconTxt}`,
          hu: `Lecserélhetsz 1 ${iconTxt}-t az egyik területeden egy ${iconOpt3} jelzőre`,
          ko: `당신의 지역에 ${iconOpt3}를 ${iconTxt}로 교체할 수 있다`,
          ja: `あなたの土地にある${iconTxt}1個を${iconOpt3}と交換できます`,
        };
      }
      subText = localized(localize);
      break;
    case "push":
      num = num === "undefined" ? "" : num * 1;
      txt = txt === "undefined" ? "" : txt;
      opt3 = opt3 === "undefined" ? "" : opt3;
      opt4 = opt4 === "undefined" ? "" : opt4;

      if (num > 0 && !opt3) {
        // Range, no conditions
        // ie. Gather up to 1 Beasts into a Land
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        localize = {
          en: `Push up to ${iconOpt4} ${iconTxt} from a Land`,
          fr: `Repoussez ${iconOpt4} ${iconTxt} d'une Région`,
          de: `Verschiebe bis zu ${iconOpt4} ${iconTxt} aus einem Gebiet`,
          pl: `Wypchnij do ${iconOpt4} ${iconTxt} z krainy`,
          ar: `ادفع حتى ${iconOpt4} ${iconTxt} من أرض`,
          zh: `從一個區域推出最多${iconOpt4}個${iconTxt}`,
          hu: `Tolj el legfeljebb ${iconOpt4} ${iconTxt} jelzőt egy területről`,
          ko: `목표 지역에서 ${iconTxt}를 최대 ${iconOpt4}개까지 밀어낸다`,
          ja: `土地から最大${iconOpt4}個の${iconTxt}を押し出す`,
        };
      } else if (num > 0 && opt3) {
        // Range, with conditions
        // ie. Push 1 Beasts from Jungle
        // ie. Push 1 Beasts from a Land with Wilds
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localize = {
          en: localized(landtypeNames)[opt3]
            ? `Push ${iconOpt4} ${iconTxt} from a ${iconOpt3}`
            : `Push ${iconOpt4} ${iconTxt} from a Land with ${iconOpt3}`,
          fr: localized(landtypeNames)[opt3]
            ? `Repoussez ${iconOpt4} ${iconTxt} depuis ${iconOpt3}`
            : `Repoussez ${iconOpt4} ${iconTxt} d'une Région avec ${iconOpt3}`,
          de: localized(landtypeNames)[opt3]
            ? `Verschiebe ${iconOpt4} ${iconTxt} aus einem ${iconOpt3}`
            : `Verschiebe ${iconOpt4} ${iconTxt} aus einem Land mit ${iconOpt3}`,
          pl: localized(landtypeNames)[opt3]
            ? `Wypchnij ${iconOpt4} ${iconTxt} z ${iconOpt3}`
            : `Wypchnij ${iconOpt4} ${iconTxt} z twojej krainy z ${iconOpt3}`,
          ar: localized(landtypeNames)[opt3]
            ? `ادفع ${iconOpt4} ${iconTxt} من ${iconOpt3}`
            : `ادفع ${iconOpt4} ${iconTxt} من أرض مع ${iconOpt3}`,
          zh: localized(landtypeNames)[opt3]
            ? `從${iconOpt3}推出${iconOpt4}個${iconTxt}`
            : `從有${iconOpt3}的區域推出${iconOpt4}個${iconTxt}`,
          hu: localized(landtypeNames)[opt3]
            ? `Tolj el egy ${iconOpt4} ${iconTxt} jelzőt ${iconOpt3} területről`
            : `Tolj el egy ${iconOpt4} ${iconTxt} jelzőt egy területről, ahol van ${iconOpt3}`,
          ko: localized(landtypeNames)[opt3]
            ? `${iconOpt3}에서 ${iconOpt4} ${iconTxt} 밀어내기`
            : `${iconOpt3}가 있는 지역에서 ${iconOpt4} ${iconTxt} 밀어내기`,
          ja: localized(landtypeNames)[opt3]
            ? `${iconOpt3}から${iconOpt4}個の${iconTxt}を押し出す`
            : `${iconOpt3}がある土地から${iconOpt4}個の${iconTxt}を押し出す`,
        };
      } else if (num === 0 && !opt3) {
        // ie. Push 1 Beasts from 1 of your Lands
        // gather(0,presence,sacred-site,each)
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        localize = {
          en: `Push ${iconOpt4} ${iconTxt} from 1 of your Lands`,
          fr: `Repoussez ${iconOpt4} ${iconTxt} depuis 1 de vos Région`,
          de: `Verschiebe ${iconOpt4} ${iconTxt} aus 1 deiner Gebiete`,
          pl: `Wypchnij ${iconOpt4} ${iconTxt} z twojej krainy`,
          ar: `ادفع ${iconOpt4} ${iconTxt} من إحدى أراضيك`,
          zh: `從你的1個區域推出${iconOpt4}個${iconTxt}`,
          hu: `Tolj el egy ${iconOpt4} ${iconTxt} jelzőt az egyik területedről`,
          ko: `당신의 지역 한 곳에서 ${iconTxt}를 ${iconOpt4}개 밀어낸다`,
          ja: `あなたの土地1つから${iconOpt4}個の${iconTxt}を押し出す`,
        };
      } else if (num === 0 && !isNaN(opt4)) {
        // ie. Push 3 Beasts from Mountain or Wetland
        // push(0,presence,sacred-site,each)
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localize = {
          en: `Push ${iconOpt4} ${iconTxt} from ${iconOpt3}`,
          fr: `Repoussez ${iconOpt4} ${iconTxt} depuis ${iconOpt3}`,
          de: `Verschiebe ${iconOpt4} ${iconTxt} aus ${iconOpt3}`,
          pl: `Wypchnij ${iconOpt4} ${iconTxt} z ${iconOpt3}`,
          ar: `ادفع ${iconOpt4} ${iconTxt} من ${iconOpt3}`,
          zh: `從${iconOpt3}推出${iconOpt4}個${iconTxt}`,
          hu: `Tolj el ${iconOpt4} ${iconTxt} jelzőt ${iconOpt3} területről`,
          ko: `${iconOpt3}에서 ${iconTxt}를 ${iconOpt4}개 밀어낸다`,
          ja: `${iconOpt3}から${iconOpt4}個の${iconTxt}を押し出す`,
        };
      } else if (num === 0 && isNaN(opt4)) {
        // third option is text - Conditional P/G at TEXT
        // ie. Push 1 Beasts from Each Wetland
        const iconTxt = IconName(txt);
        const iconOpt4 = IconName(opt4);
        const iconOpt3 = IconName(opt3);
        localize = {
          en: `Push 1 ${iconTxt} from ${iconOpt4} ${iconOpt3}`,
          fr: `Repoussez 1 ${iconTxt} depuis ${iconOpt4} ${iconOpt3}`,
          de: `Verschiebe 1 ${iconTxt} aus ${iconOpt4} ${iconOpt3}`,
          pl: `Wypchnij ${iconOpt4} ${iconTxt} z ${iconOpt3}`,
          ar: `ادفع 1 ${iconTxt} من ${iconOpt4} ${iconOpt3}`,
          zh: `從${iconOpt4}${iconOpt3}推出1個${iconTxt}`,
          hu: `Tolj el 1 ${iconTxt} jelzőt ${iconOpt4} ${iconOpt3}`,
          ko: `${iconOpt4} ${iconOpt3}에서 ${iconTxt} 1개를 밀어낸다`,
          ja: `${iconOpt4} ${iconOpt3}から${iconTxt}1個を押し出す`,
        };
      } else if (num === 0 && opt3) {
        // only two options, the second is text - P/G
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localize = {
          en: localized(landtypeNames)[opt3]
            ? `Push ${iconOpt4} ${iconTxt} from ${iconOpt3}`
            : `Push ${iconOpt4} ${iconTxt} from 1 of your Lands with ${iconOpt3}`,
          fr: localized(landtypeNames)[opt3]
            ? `Repoussez ${iconOpt4} ${iconTxt} depuis ${iconOpt3}`
            : `Repoussez ${iconOpt4} ${iconTxt} depuis 1 de vos Régions avec ${iconOpt3}`,
          de: localized(landtypeNames)[opt3]
            ? `Verschiebe ${iconOpt4} ${iconTxt} aus ${iconOpt3}`
            : `Verschiebe ${iconOpt4} ${iconTxt} aus 1 deiner Gebiete mit ${iconOpt3}`,
          pl: localized(landtypeNames)[opt3]
            ? `Wypchnij ${iconOpt4} ${iconTxt} z ${iconOpt3}`
            : `Wypchnij ${iconOpt4} ${iconTxt} z twojej krainy z ${iconOpt3}`,
          ar: localized(landtypeNames)[opt3]
            ? `ادفع ${iconOpt4} ${iconTxt} من ${iconOpt3}`
            : `ادفع ${iconOpt4} ${iconTxt} من إحدى أراضيك مع ${iconOpt3}`,
          zh: localized(landtypeNames)[opt3]
            ? `從${iconOpt3}推出${iconOpt4}個${iconTxt}`
            : `從你有${iconOpt3}的1個區域推出${iconOpt4}個${iconTxt}`,
          hu: localized(landtypeNames)[opt3]
            ? `Tolj el egy ${iconOpt4} ${iconTxt} jelzőt ${iconOpt3} területről`
            : `Tolj el egy ${iconOpt4} ${iconTxt} jelzőt az egyik területedről, ahol van ${iconOpt3}`,
          ko: localized(landtypeNames)[opt3]
            ? `${iconOpt3}에서 ${iconOpt4} ${iconTxt} 밀어내기`
            : `${iconOpt3}가 있는 당신의 지역에서 ${iconOpt4} ${iconTxt} 밀어내기`,
          ja: localized(landtypeNames)[opt3]
            ? `${iconOpt3}から${iconOpt4}個の${iconTxt}を押し出す`
            : `${iconOpt3}があるあなたの土地1つから${iconOpt4}個の${iconTxt}を押し出す`,
        };
      } else {
        // only one option
        const iconTxt = IconName(txt);
        localize = {
          en: `Push 1 ${iconTxt} from 1 of your Lands`,
          fr: `Repoussez 1 ${iconTxt} depuis 1 de vos Régions`,
          de: `Verschiebe 1 ${iconTxt} aus 1 deiner Gebiete`,
          pl: `Wypchnij 1 ${iconTxt} z twojej krainy`,
          ar: `ادفع 1 ${iconTxt} من إحدى أراضيك`,
          zh: `從你的1個區域推出1個${iconTxt}`,
          hu: `Tolj el 1 ${iconTxt} jelzőt az egyik területedről`,
          ko: `당신의 지역 1곳에서 ${iconTxt} 1개를 밀어낸다`,
          ja: `あなたの土地1つから${iconTxt}1個を押し出す`,
        };
      }
      subText = localized(localize);
      break;
    case "track-push":
      if (num === "incarna") {
        const iconNum = IconName(num);
        localize = {
          en: `Push ${iconNum}`,
          fr: `Repoussez ${iconNum}`,
          de: `Verschiebe ${iconNum}`,
          pl: `Wypchnij ${iconNum}`,
          ar: `ادفع ${iconNum}`,
          zh: `推出${iconNum}`,
          hu: `Told el a ${iconNum}-t`,
          ko: `${iconNum}을 밀어낸다`,
          ja: `${iconNum}を押し出す`,
        };
      } else {
        subText = IconName(num);
        for (let i = 1; i < options.length; i++) {
          subText += "/" + IconName(options[i]);
        }
        localize = {
          en: `Push 1 ${subText} from 1 of your Lands`,
          fr: `Repoussez 1 ${subText} depuis 1 de vos Régions`,
          de: `Verschiebe 1 ${subText} aus 1 deiner Gebiete`,
          pl: `Wypchnij ${IconName(num)} z twojej krainy`,
          ar: `ادفع 1 ${subText} من إحدى أراضيك`,
          zh: `從你的1個區域推出1個${subText}`,
          hu: `Tolj el 1 ${subText}-t az egyik területedről`,
          ko: `당신의 지역 1곳에서 ${subText} 1개를 민다`,
          ja: `あなたの土地1つから${subText}1個を押し出す`,
        };
      }
      subText = localized(localize);
      break;
    case "gather":
      //IconName(`${growthActionType}(${moveRange},${moveTarget},${moveCondition})`);
      //num=moveRange,txt=moveTarget,opt3=moveCondition
      //gather(0,presence,sacred-site,each)
      //Gather 1 Your Presence into Each Sacred Site
      num = num === "undefined" ? "" : num * 1;
      txt = txt === "undefined" ? "" : txt;
      opt3 = opt3 === "undefined" ? "" : opt3;
      opt4 = opt4 === "undefined" ? "" : opt4;

      if (num > 0 && !opt3) {
        // Range, no conditions
        // ie. Gather up to 1 Beasts into a Land
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        localize = {
          en: `Gather up to ${iconOpt4} ${iconTxt} into a Land`,
          fr: `Rassemblez jusqu'à ${iconOpt4} ${iconTxt} dans une Région`,
          de: `Versammele bis zu ${iconOpt4} ${iconTxt} in einem Gebiet`,
          pl: `Zgromadź do ${iconOpt4} ${iconTxt} w krainie`,
          ar: `اجمع حتى ${iconOpt4} ${iconTxt} في أرض`,
          zh: `聚集最多${iconOpt4}個${iconTxt}到一個區域`,
          hu: `Gyűjts össze legfeljebb ${iconOpt4} ${iconTxt} jelzőt egy területre`,
          ko: `${iconTxt}를 최대 ${iconOpt4}개까지 대상 지역으로 끌어온다`,
          ja: `土地1つに最大${iconOpt4}個の${iconTxt}を集める`,
        };
      } else if (num > 0 && opt3) {
        // Range, with conditions
        // ie. Gather 1 Beasts into Jungle
        // ie. Gather 1 Beasts into a Land with Wilds
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localize = {
          en: localized(landtypeNames)[opt3]
            ? `Gather ${iconOpt4} ${iconTxt} into a ${iconOpt3}`
            : `Gather ${iconOpt4} ${iconTxt} into a Land with ${iconOpt3}`,
          fr: localized(landtypeNames)[opt3]
            ? `Rassemblez ${iconOpt4} ${iconTxt} dans un ${iconOpt3}`
            : `Rassemblez ${iconOpt4} ${iconTxt} dans une Région ${iconOpt3}`,
          de: localized(landtypeNames)[opt3]
            ? `Versammele ${iconOpt4} ${iconTxt} im ${iconOpt3}`
            : `Versammele ${iconOpt4} ${iconTxt} in ein Gebiet mit ${iconOpt3}`,
          pl: localized(landtypeNames)[opt3]
            ? `Zgromadź ${iconOpt4} ${iconTxt} w ${iconOpt3}`
            : `Zgromadź ${iconOpt4} ${iconTxt} w krainie z ${iconOpt3}`,
          ar: localized(landtypeNames)[opt3]
            ? `اجمع ${iconOpt4} ${iconTxt} في ${iconOpt3}`
            : `اجمع ${iconOpt4} ${iconTxt} في أرض مع ${iconOpt3}`,
          zh: localized(landtypeNames)[opt3]
            ? `聚集${iconOpt4}個${iconTxt}到${iconOpt3}`
            : `聚集${iconOpt4}個${iconTxt}到有${iconOpt3}的區域`,
          hu: localized(landtypeNames)[opt3]
            ? `Gyűjts össze egy ${iconOpt4} ${iconTxt} jelzőt ${iconOpt3} területre`
            : `Gyűjts össze egy ${iconOpt4} ${iconTxt} jelzőt egy területre, ahol van ${iconOpt3}`,
          ko: localized(landtypeNames)[opt3]
            ? `${iconOpt3}에 ${iconOpt4} ${iconTxt} 모으기`
            : `${iconOpt3}가 있는 지역에 ${iconOpt4} ${iconTxt} 모으기`,
          ja: localized(landtypeNames)[opt3]
            ? `${iconOpt3}に${iconOpt4}個の${iconTxt}を集める`
            : `${iconOpt3}がある土地に${iconOpt4}個の${iconTxt}を集める`,
        };
      } else if (num === 0 && !opt3) {
        // ie. Gather 1 Beasts into 1 of your Lands
        // gather(0,presence,sacred-site,each)
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        localize = {
          en: `Gather ${iconOpt4} ${iconTxt} into 1 of your Lands`,
          fr: `Rassemblez ${iconOpt4} ${iconTxt} dans 1 de vos Régions`,
          de: `Versammele ${iconOpt4} ${iconTxt} in einem deiner Gebiete`,
          pl: `Zgromaź ${iconOpt4} ${iconTxt} w twojej krainie`,
          ar: `اجمع ${iconOpt4} ${iconTxt} في إحدى أراضيك`,
          zh: `聚集${iconOpt4}個${iconTxt}到你的1個區域`,
          hu: `Gyűjts össze egy ${iconOpt4} ${iconTxt} jelzőt az egyik területedre`,
          ko: `당신의 지역 한 곳으로 ${iconOpt4}을 ${iconTxt}개 끌어온다`,
          ja: `あなたの土地1つに${iconOpt4}個の${iconTxt}を集める`,
        };
      } else if (num === 0 && !isNaN(opt4)) {
        // ie. Gather 3 Beasts into Mountain or Wetland
        // gather(0,presence,sacred-site,each)
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localize = {
          en: `Gather ${iconOpt4} ${iconTxt} into ${iconOpt3}`,
          fr: `Rassemblez ${iconOpt4} ${iconTxt} dans ${iconOpt3}`,
          de: `Versammele ${iconOpt4} ${iconTxt} im ${iconOpt3}`,
          pl: `Zgromadź ${iconOpt4} ${iconTxt} w ${iconOpt3}`,
          ar: `اجمع ${iconOpt4} ${iconTxt} في ${iconOpt3}`,
          zh: `聚集${iconOpt4}個${iconTxt}到${iconOpt3}`,
          hu: `Gyűjts össze ${iconOpt4} ${iconTxt} jelzőt ${iconOpt3} területre`,
          ko: `${iconOpt3}에서 ${iconOpt4}을 ${iconTxt}개 끌어온다`,
          ja: `${iconOpt3}に${iconOpt4}個の${iconTxt}を集める`,
        };
      } else if (num === 0 && isNaN(opt4)) {
        // third option is text - Conditional P/G at TEXT
        // ie. Gather 1 Beasts into Each Wetland
        const iconTxt = IconName(txt);
        const iconOpt4 = IconName(opt4);
        const iconOpt3 = IconName(opt3);
        localize = {
          en: `Gather 1 ${iconTxt} into ${iconOpt4} ${iconOpt3}`,
          fr: `Rassemblez 1 ${iconTxt} dans ${iconOpt4} ${iconOpt3}`,
          de: `Versammele 1 ${iconTxt} in ${iconOpt4} ${iconOpt3}`,
          pl: `Zgromadź 1 ${iconTxt} w ${iconOpt4} ${iconOpt3}`,
          ar: `اجمع 1 ${iconTxt} في ${iconOpt4} ${iconOpt3}`,
          zh: `聚集1個${iconTxt}到${iconOpt4}${iconOpt3}`,
          hu: `Gyűjts össze 1 ${iconTxt} jelzőt ${iconOpt4} ${iconOpt3}`,
          ko: `${iconOpt4} ${iconOpt3}에서 ${iconOpt4}을 1개 끌어온다`,
          ja: `${iconOpt4} ${iconOpt3}に${iconTxt}1個を集める`,
        };
      } else if (num === 0 && opt3) {
        // only two options, the second is text - P/G
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localize = {
          en: localized(landtypeNames)[opt3]
            ? `Gather ${iconOpt4} ${iconTxt} into ${iconOpt3}`
            : `Gather ${iconOpt4} ${iconTxt} into 1 of your Lands with ${iconOpt3}`,
          fr: localized(landtypeNames)[opt3]
            ? `Rassemblez ${iconOpt4} ${iconTxt} dans ${iconOpt3}`
            : `Rassemblez ${iconOpt4} ${iconTxt} dans 1 de vos Régions avec ${iconOpt3}`,
          de: localized(landtypeNames)[opt3]
            ? `Versammele ${iconOpt4} ${iconTxt} in ${iconOpt3}`
            : `Vresammele ${iconOpt4} ${iconTxt} in 1 deiner Gebiete mit ${iconOpt3}`,
          pl: localized(landtypeNames)[opt3]
            ? `Zgromadź ${iconOpt4} ${iconTxt} w ${iconOpt3}`
            : `Zgromadź ${iconOpt4} ${iconTxt} w twojej krainie z ${iconOpt3}`,
          ar: localized(landtypeNames)[opt3]
            ? `اجمع ${iconOpt4} ${iconTxt} في ${iconOpt3}`
            : `اجمع ${iconOpt4} ${iconTxt} في إحدى أراضيك مع ${iconOpt3}`,
          zh: localized(landtypeNames)[opt3]
            ? `聚集${iconOpt4}個${iconTxt}到${iconOpt3}`
            : `聚集${iconOpt4}個${iconTxt}到你有${iconOpt3}的1個區域`,
          hu: localized(landtypeNames)[opt3]
            ? `Gyűjts össze egy ${iconOpt4} ${iconTxt} jelzőt ${iconOpt3} területre`
            : `Gyűjts össze egy ${iconOpt4} ${iconTxt} jelzőt az egyik területedre, ahol van ${iconOpt3}`,
          ko: localized(landtypeNames)[opt3]
            ? `${iconOpt3}에 ${iconOpt4} ${iconTxt} 모으기`
            : `${iconOpt3}가 있는 당신의 지역에 ${iconOpt4} ${iconTxt} 모으기`,
          ja: localized(landtypeNames)[opt3]
            ? `${iconOpt3}に${iconOpt4}個の${iconTxt}を集める`
            : `${iconOpt3}があるあなたの土地1つに${iconOpt4}個の${iconTxt}を集める`,
        };
      } else {
        // only one option
        const iconTxt = IconName(txt);
        localize = {
          en: `Gather 1 ${iconTxt} into 1 of your Lands`,
          fr: `Rassemblez 1 ${iconTxt} dans 1 de vos Régions`,
          de: `Versammele 1 ${iconTxt} in 1 deiner Gebiete`,
          pl: `Zgromaź 1 ${iconTxt} w twojej krainie`,
          ar: `اجمع 1 ${iconTxt} في إحدى أراضيك`,
          zh: `聚集1個${iconTxt}到你的1個區域`,
          hu: `Gyűjts össze 1 ${iconTxt} jelzőt az egyik területedre`,
          ko: `당신의 지역 한 곳으로 ${iconTxt}을 1개 끌어온다`,
          ja: `あなたの土地1つに${iconTxt}1個を集める`,
        };
      }
      subText = localized(localize);
      break;
    case "track-gather":
      if (num === "incarna") {
        const iconNum = IconName(num);
        localize = {
          en: `Gather ${iconNum}`,
          fr: `Rassemblez ${iconNum}`,
          de: `Versammele ${iconNum}`,
          pl: `Zgromadź ${iconNum}`,
          ar: `اجمع ${iconNum}`,
          zh: `聚集${iconNum}`,
          hu: `Gyűjtsd össze a ${iconNum}-t`,
          ko: `${iconNum}을 끌어온다`,
          ja: `${iconNum}を集める`,
        };
      } else {
        subText = IconName(num);
        for (let i = 1; i < options.length; i++) {
          subText += "/" + IconName(options[i]);
        }
        localize = {
          en: `Gather 1 ${subText} into 1 of your Lands`,
          fr: `Rassemblez 1 ${subText} dans 1 de vos Régions`,
          de: `Versammele 1 ${subText} in 1 deiner Gebiete`,
          pl: `Zgromaź 1 ${subText} w twojej krainie`,
          ar: `اجمع 1 ${subText} في إحدى أراضيك`,
          zh: `聚集1個${subText}到你的1個區域`,
          hu: `Gyűjts össze 1 ${subText}-t az egyik területedre`,
          ko: `당신의 지역에서 ${subText}을 1개 끌어온다`,
          ja: `あなたの土地1つに${subText}1個を集める`,
        };
      }
      subText = localized(localize);
      break;
    case "growth-fear":
      // fear(2,  1  ,days-never-were,custom text & chosen icon)
      // fear(num,txt,opt3           ,opt4)
      if (opt4) {
        // custom text
        if (num === 0 || num === "0") {
          // custom text, no flat energy
          localize = {
            en: `Generate ${txt} Fear per ${opt4}`,
            fr: `Générez ${txt} Peur par ${opt4}`,
            de: `Erzeuge ${txt} Furcht pro ${opt4}`,
            pl: `${num} Strachu za każde ${opt4}`,
            ar: `اولّد ${txt} خوف لكل ${opt4}`,
            zh: `每個${opt4}產生${txt}恐懼`,
            hu: `Generálj ${txt} Félelmet minden ${opt4} után`,
            ko: `${opt4} 1개당 공포 ${txt}`,
            ja: `${opt4}ごとに${txt}恐怖を生成`,
          };
        } else {
          // custom text, with flat energy
          localize = {
            en: `Generate ${num} Fear and +${txt} more per ${opt4}`,
            fr: `Générez ${num} Peur et +${txt} de plus par ${opt4}`,
            de: `Erzeuge ${num} Furcht und +${txt} mehr pro ${opt4}`,
            pl: `${num} Strachu i +${txt} Strachu za każde ${opt4} `,
            ar: `اولّد ${num} خوف و+${txt} إضافي لكل ${opt4}`,
            zh: `產生${num}恐懼，每個${opt4}額外+${txt}`,
            hu: `Generálj ${num} Félelmet +${txt} minden ${opt4} után`,
            ko: `공포 ${num}, 그리고 ${opt4} 1개당 +${txt}`,
            ja: `${num}恐怖を生成し、${opt4}ごとに+${txt}追加`,
          };
        }
      } else if (opt3) {
        const perIcon = IconName(opt3);
        if (num === 0 || num === "0") {
          // scaling, no flat fear
          localize = {
            en: elementNames.has(opt3)
              ? `Generate ${txt} Fear per ${perIcon} Showing`
              : `Generate ${txt} Fear per ${perIcon}`,
            fr: elementNames.has(opt3)
              ? `Générez ${txt} Peur par ${perIcon} Présent`
              : `Générez ${txt} Peur par ${perIcon}`,
            de: elementNames.has(opt3)
              ? `Erzeuge ${txt} Furcht pro ausliegendes ${perIcon}`
              : `Erzeuge ${txt} Furcht pro ${perIcon}`,
            pl: elementNames.has(opt3)
              ? `${txt} Strachu za każdy widoczny ${perIcon}`
              : `${txt} Strachu za każdy ${perIcon}`,
            ar: elementNames.has(opt3)
              ? `اولّد ${txt} خوف لكل ${perIcon} ظاهر`
              : `اولّد ${txt} خوف لكل ${perIcon}`,
            zh: elementNames.has(opt3)
              ? `每個顯示的${perIcon}產生${txt}恐懼`
              : `每個${perIcon}產生${txt}恐懼`,
            hu: elementNames.has(opt3)
              ? `Generálj ${txt} Félelmet minden látható ${perIcon} után`
              : `Generálj ${txt} Félelmet minden ${perIcon} után`,
            ko: elementNames.has(opt3)
              ? `표시된 ${perIcon}당 ${txt} 공포 생성`
              : `${perIcon}당 ${txt} 공포 생성`,
            ja: elementNames.has(opt3)
              ? `表示されている${perIcon}ごとに${txt}恐怖を生成`
              : `${perIcon}ごとに${txt}恐怖を生成`,
          };
        } else {
          // scaling w/ flat energy
          localize = {
            en: elementNames.has(opt3)
              ? `Generate ${num} Fear and +${txt} more per ${perIcon} Showing`
              : `Generate ${num} Fear and +${txt} more per ${perIcon}`,
            fr: elementNames.has(opt3)
              ? `Générez ${num} Peur et +${txt} de plus par ${perIcon} Présent`
              : `Générez ${num} Peur et +${txt} de plus par ${perIcon}`,
            de: elementNames.has(opt3)
              ? `Erzeuge ${num} Furcht und +${txt} mehr pro ausliegenden ${perIcon}`
              : `Erzeuge ${num} Furcht und +${txt} mehr pro ${perIcon}`,
            pl: elementNames.has(opt3)
              ? `${num} Strachu i +${txt} za każdy widoczny ${perIcon}`
              : `${num} Strachu i +${txt} za każdy ${perIcon}`,
            ar: elementNames.has(opt3)
              ? `اولّد ${num} خوف و+${txt} إضافي لكل ${perIcon} ظاهر`
              : `اولّد ${num} خوف و+${txt} إضافي لكل ${perIcon}`,
            zh: elementNames.has(opt3)
              ? `產生${num}恐懼，每個顯示的${perIcon}額外+${txt}`
              : `產生${num}恐懼，每個${perIcon}額外+${txt}`,
            hu: elementNames.has(opt3)
              ? `Generálj ${num} Félelmet +${txt} minden látható ${perIcon} után`
              : `Generálj ${num} Félelmet +${txt} minden ${perIcon} után`,
            ko: elementNames.has(opt3)
              ? `${num} 공포 생성 및 표시된 ${perIcon}당 +${txt} 추가`
              : `${num} 공포 생성 및 ${perIcon}당 +${txt} 추가`,
            ja: elementNames.has(opt3)
              ? `${num}恐怖を生成し、表示されている${perIcon}ごとに+${txt}追加`
              : `${num}恐怖を生成し、${perIcon}ごとに+${txt}追加`,
          };
        }
      } else {
        // flat energy
        localize = {
          en: `Generate Fear`,
          fr: `Générer de la peur`,
          de: `Erzeuge Furcht`,
          pl: `Generujesz Strach`,
          ar: `اولّد خوفاً`,
          zh: `產生恐懼`,
          hu: `Generálj Félelmet`,
          ko: `공포 1`,
          ja: `恐怖を生成`,
        };
      }
      subText = localized(localize);
      break;
    case "damage-1":
      localize = {
        en: "1 Damage in one of your Lands",
        fr: "1 Dégat dans une de vos Régions",
        de: "1 Schaden in 1 deiner Gebiete",
        pl: "1 Obrażenie w jednej z twoich Krain",
        ar: "1 ضرر في إحدى أراضيك",
        zh: "在你的1個區域造成1點傷害",
        hu: "1 Sebzés az egyik területeden",
        ko: "당신의 지역 한 곳에 피해 1",
        ja: `あなたの土地1つで1ダメージ`,
      };
      subText = localized(localize);
      break;
    case "damage-2":
      localize = {
        en: "2 Damage in one of your Lands",
        fr: "2 Dégats dans une de vos Régions",
        de: "2 Schaden in 1 deiner Gebiete",
        pl: "2 Obrażenia w jednej z twoich Krain",
        ar: "2 ضرر في إحدى أراضيك",
        zh: "在你的1個區域造成2點傷害",
        hu: "2 Sebzés az egyik területeden",
        ko: "당신의 지역 한 곳에 피해 2",
        ja: `あなたの土地1つで2ダメージ`,
      };
      subText = localized(localize);
      break;
    case "gain-1-time":
      localize = {
        en: "Gain 1 Time",
        fr: "Gagnez 1 Fois",
        de: "Erhalte 1 Zeit",
        pl: "Zyskaj 1 Jednostkę Czasu",
        ar: "احصل على 1 وقت",
        zh: "獲得1時間",
        hu: "Szerzel 1 Időt",
        ko: `시간 1개 획득`,
        ja: `1時間を獲得`,
      };
      subText = localized(localize);
      break;
    case "discard-cards":
    case "discard-2-cards":
      localize = {
        en: "Discard 2 Power Cards",
        fr: "Défaussez 2 Cartes Pouvoir",
        de: "2 Fähigkeiten-karten abwerfen",
        pl: "Odrzuć 2 Karty Mocy",
        ar: "تخلص من 2 بطاقات قوة",
        zh: "棄置2張法術牌",
        hu: "2 Erőkártya eldobása",
        ko: "능력 카드 2장 버리기",
        ja: `パワーカード2枚を捨てる`,
      };
      subText = localized(localize);
      break;
    case "discard-card":
    case "discard-1-card":
      localize = {
        en: "Discard 1 Power Card",
        fr: "Défaussez 1 Carte Pouvoir",
        de: "1 Fähigkeiten-karte abwerfen",
        pl: "Odrzuć 1 Kartę Mocy",
        ar: "تخلص من بطاقة قوة واحدة",
        zh: "棄置1張法術牌",
        hu: "Erőkártya eldobása",
        ko: "능력 카드 1장 버리기",
        ja: `パワーカード1枚を捨てる`,
      };
      subText = localized(localize);
      break;
    case "gain-2-time":
      localize = {
        en: "Gain 2 Time",
        fr: "Gagnez 2 Fois",
        de: "Erhalte 2 Zeit",
        pl: "Zyskaj 2 Jednostki Czasu",
        ar: "احصل على 2 وقت",
        zh: "獲得2時間",
        hu: "Szerzel 2 Időt",
        ko: "시간 2개 획득",
        ja: `2時間を獲得`,
      };
      subText = localized(localize);
      break;
    case "days-never-were":
      localize = {
        en: "Gain Power Card from Days That Never Were",
        fr: `Gagnez Carte Pouvoir des Jours Qui Ne Sont Jamais Arrivés`,
        de: "Fähigkeiten-karte von Tage die nie waren erlangen",
        pl: "Pozyskaj Kartę Mocy z Dni, Które Nigdy Nie Nadeszły",
        ar: "احصل على بطاقة قوة من الأيام التي لم تكن أبداً",
        zh: "從未現時日牌堆中獲得法術牌",
        hu: "Erőkártya szerzése a Sosem Volt Napok pakliból",
        ko: "'존재하지 않았던 나날들'에서 능력 카드 획득",
        ja: `決して訪れなかった日々からパワーカードを獲得`,
      };
      subText = localized(localize);
      break;
    case "blank":
      subText = "<br>";
      subText = subText.repeat(num || 1);
      break;
    case "empty":
      subText = "";
      break;
    // Land types
    case "wetland":
    case "sand":
    case "sands":
    case "mountain":
    case "jungle":
    case "jungle-wetland":
    case "jungle-sand":
    case "jungle-sands":
    case "jungle-mountain":
    case "sand-wetland":
    case "sands-wetland":
    case "sand-jungle":
    case "sands-jungle":
    case "sand-mountain":
    case "sands-mountain":
    case "mountain-wetland":
    case "mountain-sand":
    case "mountain-sands":
    case "mountain-jungle":
    case "wetland-jungle":
    case "wetland-mountain":
    case "wetland-sand":
    case "wetland-sands":
    case "ocean":
    case "oceans":
      subText = localized(landtypeNames)[str];
      break;
    case "inland-land":
    case "coastal-land":
      {
        const landTrim = str.split("-")[0];
        subText = `${Capitalise(localized(landtypeNames)[landTrim])} ${Capitalise(
          localized(landtypeNames)["land"]
        )}`;
      }
      break;
    case "inland":
    case "coastal":
      subText = `${Capitalise(localized(landtypeNames)[str])}`;
      break;
    case "empower-incarna":
      localize = {
        en: "Empower Incarna",
        fr: "Renforcer Incarna",
        de: "Incarna verstärken",
        pl: "Wzmocnij Inkarna",
        ar: `تمكين التجسد`,
        zh: `強化化身`,
        hu: "Megtestesülés Megerősítése",
        ko: `화신의 권능 활성화`,
        ja: `インカルナ強化`,
      };
      subText = localized(localize);
      break;
    // Elements
    case "sun":
    case "moon":
    case "air":
    case "fire":
    case "water":
    case "plant":
    case "earth":
    case "animal":
    case "star":
    case "any":
    case "copy":
      str = Capitalise(localized(_localizeElements)[str]);
      subText = _defaultProcessIcon(str, iconNum);
      break;
    // Major/Minor/Unique
    case "major":
    case "minor":
    case "unique":
      str = Capitalise(localized(_localizeCardTypes)[str]);
      subText = _defaultProcessIcon(str, iconNum);
      break;
    // Tokens
    case "explorer":
    case "town":
    case "city":
    case "blight":
    case "beasts":
    case "beast":
    case "wilds":
    case "disease":
    case "strife":
    case "badland":
    case "badlands":
    case "vitality":
      str = Capitalise(localized(_localizeTokens)[str]) || str;
      subText = _defaultProcessIcon(str, iconNum);
      break;
    // and/or
    case "and":
    case "or":
    case "at":
    case "from":
      subText = localized(_localizeConjunctions)[str];
      break;
    case "":
      subText = "";
      break;
    default:
      subText = _defaultProcessIcon(str, iconNum);
  }

  if (DEBUG) {
    console.log("Return: " + subText);
  }
  _iconNameCache.set(cacheKey, subText);
  return subText;
}

function _defaultProcessIcon(str, iconNum) {
  let result =
    iconNum && iconNum > 1
      ? (localized(numLocalize)[iconNum] || iconNum) + " " + Capitalise(str)
      : Capitalise(str);
  return localized(numLocalize)[result] || result;
}

function Capitalise(str, plural = 0) {
  str = str.trim();
  //check if custom icon
  if (str.startsWith("custom")) {
    str = getCustomIconName(str);
  }

  //others
  const hyphenCheck = str.split("-");
  const terrains = new Set(["wetland", "mountain", "sand", "sands", "jungle"]);
  let return_str = hyphenCheck[0].charAt(0).toUpperCase() + hyphenCheck[0].slice(1);
  if (plural) {
    return_str += makePlural(hyphenCheck[0]);
  }
  for (let i = 1; i < hyphenCheck.length; i++) {
    if (terrains.has(hyphenCheck[i])) {
      return_str += " or ";
    } else {
      return_str += " ";
    }
    return_str += hyphenCheck[i].charAt(0).toUpperCase() + hyphenCheck[i].slice(1);
    if (plural) {
      return_str += makePlural(hyphenCheck[i]);
    }
  }

  return return_str;
}

// How each language punctuates a list. `separator` goes between items before
// the last pair; `space` goes on each side of the final conjunction. Languages
// not listed use ", " and " ". Arabic "and" is a prefix on the word after it.
const _listStyles = {
  ar: { separator: "، " },
  zh: { separator: "、", space: "" },
  ja: { separator: "、", space: "" },
};

// Builds a list of items in the board's language:
//   list1, list2 and list3
//   list1 and list2
//   list1, list2 or list3
// `conjunction` is the key "and" or "or", never a translated word; anything
// else yields an empty string.
function ListLocalize(list, conjunction = "and") {
  if (DEBUG) {
    console.log(list);
  }
  if (conjunction !== "and" && conjunction !== "or") {
    return "";
  }
  const style = _listStyles[lang] || {};
  const separator = style.separator ?? ", ";
  const space = style.space ?? " ";
  const word = localized(_localizeConjunctions)[conjunction];
  const finalJoiner = lang === "ar" && conjunction === "and" ? ` ${word}` : space + word + space;

  let listText = IconName(list[0]);
  for (let i = 1; i < list.length; i++) {
    listText += i === list.length - 1 ? finalJoiner : separator;
    listText += IconName(list[i]);
  }
  return listText;
}

async function setupCustomIcons() {
  const spiritStyle = document.querySelectorAll("style")[0];
  let styleText = spiritStyle.textContent;
  if (styleText) {
    if (DEBUG) {
      console.log("CREATING CUSTOM ICONS");
    }
    let customIconHolder = document.createElement("custom-icons");
    const body = document.querySelectorAll("board")[0];
    body.appendChild(customIconHolder);

    let icons = styleText.split(/icon.custom[1-9]{/);
    icons.shift();
    let backgroundImages = [];
    let iconNames = [];
    icons.forEach((value, i) => {
      iconNames = value.split("data-iconname:")[1].trim().split(";")[0].replaceAll("'", "");
      backgroundImages.push(value.split("background-image:")[1].trim().split(";")[0]);
      let customIconHTML = document.createElement("icon");
      customIconHTML.setAttribute("data-iconname", iconNames);
      customIconHTML.classList.add("custom" + (i + 1));
      customIconHolder.appendChild(customIconHTML);
    });

    await measureCustomIconRatios(spiritStyle);
  }
}

// Custom icon art is user-supplied, so its ratio can't be pre-generated into
// icon-ratios.css the way stock art is. Measure each image and set
// --icon-ratio on the user's own icon.customN rule; awaited before layout so
// the sizing engine sees real widths on the first pass. Art that fails to
// load keeps the square fallback. The rules live in the saved <style> block,
// which is replaced on every body swap, so nothing persists across renders.
function measureCustomIconRatios(spiritStyle) {
  const rules = Array.from((spiritStyle.sheet && spiritStyle.sheet.cssRules) || []);
  return Promise.all(
    rules
      .filter((rule) => /^icon\.custom[1-9]$/.test(rule.selectorText))
      .map((rule) => {
        const url = (rule.style.backgroundImage || "").split(/['"]/)[1];
        if (!url) {
          return null;
        }
        const img = new Image();
        img.src = url;
        return img
          .decode()
          .then(() => {
            rule.style.setProperty("--icon-ratio", `${img.naturalWidth} / ${img.naturalHeight}`);
          })
          .catch(() => {});
      })
  );
}

function getCustomIconName(iconName) {
  //Getting an icon's custom name
  const customIconHolder = document.querySelectorAll("custom-icons")[0];
  let customIcon = customIconHolder.getElementsByClassName(iconName)[0];
  let returnName = customIcon.getAttribute("data-iconname") ?? iconName;
  if (DEBUG) {
    console.log("Retrieving Custom Icon Name for " + iconName + ": " + returnName);
  }
  return returnName;
}

function makePlural(str) {
  if (str.charAt(-1).toUpperCase() !== "S") {
    return "s";
  }
  return "";
}

function growthHeadersAndTitles() {
  // Create Headers (if using Subsets)
  const board = document.querySelectorAll("board")[0];
  const growthTable = board.getElementsByTagName("growth-table")[0];
  const headerWidth = {};
  const headerAdditionalWidth = {};
  let maxIndex = undefined;
  if (DEBUG) {
    console.log("Checking growth for headers");
  }
  for (const c of growthTable.children) {
    if (DEBUG) {
      console.log(c);
    }
    const header = parseInt(c.getAttribute("header"));
    if (!isNaN(header)) {
      maxIndex = header;
      const addWidth =
        parseFloat(window.getComputedStyle(c).getPropertyValue("margin-right").replace(/px/, "")) +
        parseFloat(window.getComputedStyle(c).getPropertyValue("margin-left").replace(/px/, "")) +
        parseFloat(window.getComputedStyle(c).getPropertyValue("width").replace(/px/, ""));

      if (headerWidth[header]) {
        headerWidth[header] += addWidth;
      } else {
        headerWidth[header] = addWidth;
      }
    } else if (maxIndex !== undefined) {
      const addWidth =
        parseFloat(window.getComputedStyle(c).getPropertyValue("margin-right").replace(/px/, "")) +
        parseFloat(window.getComputedStyle(c).getPropertyValue("margin-left").replace(/px/, "")) +
        parseFloat(window.getComputedStyle(c).getPropertyValue("width").replace(/px/, ""));
      if (headerAdditionalWidth[maxIndex]) {
        headerAdditionalWidth[maxIndex] += addWidth;
      } else {
        headerAdditionalWidth[maxIndex] = addWidth;
      }
    } else {
      if (DEBUG) {
        console.log("No header");
      }
    }
  }

  const subGrowthTitle = board.getElementsByTagName("sub-section-title");
  if (board.getElementsByTagName("growth-table").length > 1 && subGrowthTitle.length) {
    console.log("Warning: growth sets does not work correctly when a second growth row is used");
  }
  let position = 0;
  for (let i = 0; i < subGrowthTitle.length; i++) {
    subGrowthTitle[i].style.left = `${position}px`;
    subGrowthTitle[i].style.width = `${headerWidth[i]}px`;
    position += headerWidth[i] + headerAdditionalWidth[i];
  }

  let subHeaders = Array.from(board.getElementsByTagName("sub-section-header"));
  subHeaders.forEach((header, i) => {
    subHeaders[i].style.width =
      Math.ceil(
        parseFloat(window.getComputedStyle(header).getPropertyValue("width").replace(/px/, ""))
      ) +
      1 +
      "px";
  });

  // Create special titles
  const growthTableTitles = board.getElementsByTagName("growth-table");
  for (const table of growthTableTitles) {
    const growthGroupsTitles = table.getElementsByTagName("growth-group");
    for (const group of growthGroupsTitles) {
      const specialTitle = group.getAttribute("special-title");
      const specialTitleLeft = group.getAttribute("special-title-left");
      if (specialTitle) {
        const growthActionsTitles = group.getElementsByTagName("growth-cell");
        let growthGroupWidth = 0;
        for (const action of growthActionsTitles) {
          growthGroupWidth += parseFloat(action.style.width.replace(/px/, ""));
        }
        growthGroupWidth = Math.ceil(growthGroupWidth);
        group.style.width = growthGroupWidth + "px";
        const specialSectionTitle = document.createElement("special-section-title");
        specialSectionTitle.innerHTML = specialTitle;
        // group.appendChild(specialSectionTitle);
        group.insertBefore(specialSectionTitle, group.firstChild);
        //find the parent, add a class that creates space.
        table.classList.add("has-special-title");
        if (specialTitleLeft) {
          specialSectionTitle.classList.add("title-left");
          group.style.width = growthGroupWidth + 100 + "px";
          table.classList.add("title-left");
        }
      }
    }
  }
}

// Growth-panel layout tuning for dynamicResizing:
// - Rows wider than MAX_GROWTH_ROW_WIDTH px auto-wrap onto a second growth table;
//   growth text taller than TALL_GROWTH_TEXT_HEIGHT px (4+ lines) also forces a wrap.
// - Text blocks may grow to MAX_GROWTH_TEXT_HEIGHT_* px (less room when there are
//   two rows) and get rebalanced while under GROWTH_TEXT_REBALANCE_HEIGHT px.
// - Texts wider than GROWTH_TEXT_ADD_LINE_WIDTH (then _SECOND_LINE_WIDTH) px, and
//   wider than their icons, receive forced line breaks.
// - GROWTH_COST_WIDTH must match the growth-cost width in CSS (incl. negative margins).
const MAX_GROWTH_ROW_WIDTH = 1090;
const TALL_GROWTH_TEXT_HEIGHT = 57;
const MAX_GROWTH_TEXT_HEIGHT_ONE_ROW = 75;
const MAX_GROWTH_TEXT_HEIGHT_TWO_ROWS = 50;
const GROWTH_TEXT_REBALANCE_HEIGHT = 70;
const GROWTH_TEXT_ADD_LINE_WIDTH = 135;
const GROWTH_TEXT_ADD_SECOND_LINE_WIDTH = 155;
const GROWTH_COST_WIDTH = 10;

function dynamicResizing() {
  const board = document.querySelectorAll("board")[0];
  const right = board.getElementsByTagName("right")[0];
  const growthSection = board.getElementsByTagName("growth")[0];
  const innatePowerBox = board.getElementsByTagName("innate-powers")[0];
  const presenceTracksBox = board.getElementsByTagName("presence-tracks")[0];

  //Optional: Starlight & Alternate (rumu) type boards
  let starlight = board.getAttribute("starlight") ? true : false;
  let rumu = board.getAttribute("rumu") ? true : false;
  if (starlight) {
    const rightRight = document.createElement("right-right");
    rightRight.appendChild(innatePowerBox);
    board.appendChild(rightRight);
    board.classList.add("starlight");
  } else if (rumu) {
    const rumuRight = document.createElement("rumu-right");
    rumuRight.appendChild(presenceTracksBox);
    rumuRight.appendChild(innatePowerBox);
    right.appendChild(rumuRight);
    board.classList.add("rumu");
  }

  if (DEBUG) {
    console.log("RESIZING: Growth");
  }
  // Growth Sizing

  //Custom growth new line breaks
  let growthTable = board.getElementsByTagName("growth-table")[0];
  if (DEBUG) {
    console.log("growth table before resizing");
    console.log(growthTable);
  }
  let growthGroups = growthSection.getElementsByTagName("growth-group");
  let currTable = growthTable;
  let customNewTablesFlag = false;
  for (let j = 1; j < growthGroups.length; j++) {
    let newTableFlag = growthGroups[j].getAttribute("new-row");
    if (newTableFlag) {
      customNewTablesFlag = true;
      let newGrowthTable = document.createElement("growth-table");
      growthSection.appendChild(newGrowthTable);
      let index = Array.prototype.indexOf.call(
        growthGroups[j].parentElement.children,
        growthGroups[j]
      );
      while (currTable.children.length > index) {
        // brings all remaining growth groups over to the next growth table
        newGrowthTable.appendChild(currTable.children[index]);
      }
      // remove the extra growth border
      currTable.children[index - 1].remove();
      currTable = newGrowthTable;
    }
  }

  let totalWidth = getGrowthTableWidth(growthTable);
  let growthTexts = board.getElementsByTagName("growth-text");
  let tallGrowthText = hasTallGrowthText(growthTexts);
  if (DEBUG) {
    console.log("Tall growth text found? (4 or more lines) " + tallGrowthText);
  }

  function hasTallGrowthText(texts) {
    let hasTall = false;
    for (let i = 0; i < texts.length; i++) {
      hasTall = texts[i].offsetHeight > TALL_GROWTH_TEXT_HEIGHT ? true : hasTall;
      // true if any growth-text is more than 3 lines
    }
    return hasTall;
  }

  let newGrowthTable;
  if (!customNewTablesFlag) {
    //Automatical new growth row (deactivated if custom is used)

    if (totalWidth > MAX_GROWTH_ROW_WIDTH || tallGrowthText) {
      const growthGroups = growthTable.getElementsByTagName("growth-group");
      const growthBorders = growthTable.getElementsByTagName("growth-border");
      newGrowthTable = document.createElement("growth-table");
      const growthLine = document.createElement("growth-row-line");
      let c = 0;
      // growthGroups is a live collection; keep at least one group in the top
      // table or the next iteration appends undefined and kills the render.
      while ((totalWidth > MAX_GROWTH_ROW_WIDTH || tallGrowthText) && growthGroups.length > 1) {
        if (c === 0) {
          newGrowthTable.appendChild(growthGroups[growthGroups.length - 1]);
        } else {
          const growthBorder = document.createElement("growth-border");
          newGrowthTable.insertBefore(growthBorder, newGrowthTable.firstChild);
          newGrowthTable.insertBefore(
            growthGroups[growthGroups.length - 1],
            newGrowthTable.firstChild
          );
        }
        growthBorders[growthBorders.length - 1].remove();
        totalWidth = getGrowthTableWidth(growthTable);
        tallGrowthText = hasTallGrowthText(growthTable.getElementsByTagName("growth-text"));
        c++;
      }
      if (newGrowthTable.children.length > 0) {
        document.getElementsByTagName("growth")[0].append(growthLine);
        document.getElementsByTagName("growth")[0].append(newGrowthTable);
      } else {
        // Single overwide group: nothing could move, so don't add an empty row
        newGrowthTable = undefined;
      }
    }
  }

  const allGrowthCells = board.getElementsByTagName("growth-cell");
  let growthWidthByIcons = [];
  for (let j = 0; j < allGrowthCells.length; j++) {
    growthWidthByIcons[j] = getGrowthActionIconWidth(allGrowthCells[j]);
  }

  // Adjust Growth Text
  if (DEBUG) {
    console.log("ADJUSTING GROWTH TEXT");
  }

  const maxGrowthTextHeight =
    newGrowthTable !== undefined ? MAX_GROWTH_TEXT_HEIGHT_TWO_ROWS : MAX_GROWTH_TEXT_HEIGHT_ONE_ROW;
  for (let i = 0; i < growthTexts.length; i++) {
    // Add lines to very wide text (up to 3 lines total)
    if (DEBUG) {
      console.log(`growthTexts[i]`);
    }
    balanceText(growthTexts[i]); // First balance the text to give an accurate sense of what needs new lines
    if (
      growthTexts[i].offsetWidth > growthWidthByIcons[i] * 1.1 &&
      growthTexts[i].offsetWidth > GROWTH_TEXT_ADD_LINE_WIDTH &&
      growthTexts[i].offsetHeight < TALL_GROWTH_TEXT_HEIGHT
    ) {
      addLine(growthTexts[i]);
      balanceText(growthTexts[i]);
      if (DEBUG) {
        console.log(
          'Added line to:"' +
            growthTexts[i].textContent +
            "(" +
            growthTexts[i].offsetHeight +
            "," +
            growthTexts[i].offsetWidth +
            ")"
        );
      }

      if (
        growthTexts[i].offsetWidth > growthWidthByIcons[i] * 1.1 &&
        growthTexts[i].offsetWidth > GROWTH_TEXT_ADD_SECOND_LINE_WIDTH &&
        growthTexts[i].offsetHeight < TALL_GROWTH_TEXT_HEIGHT
      ) {
        addLine(growthTexts[i]);
        balanceText(growthTexts[i]);
        if (DEBUG) {
          console.log(
            'Added second line to:"' +
              growthTexts[i].textContent +
              "(" +
              growthTexts[i].offsetHeight +
              "," +
              growthTexts[i].offsetWidth +
              ")"
          );
        }
      }
    }
  }
  for (let i = 0; i < growthTexts.length; i++) {
    if (growthTexts[i].offsetHeight < GROWTH_TEXT_REBALANCE_HEIGHT) {
      balanceText(growthTexts[i]);
      if (DEBUG) {
        console.log(
          'Balancing growth text "' +
            growthTexts[i].textContent +
            '" to ' +
            growthTexts[i].style.width +
            " width."
        );
      }
    }
  }
  for (let i = 0; i < growthTexts.length; i++) {
    if (growthTexts[i].offsetHeight > maxGrowthTextHeight) {
      reduceLines(growthTexts[i]);
      balanceText(growthTexts[i]);
      if (DEBUG) {
        console.log("Reducing growth text lines for " + growthTexts[i].textContent);
      }
    }
  }

  //Iterate through growth table(s) to resize
  const growthTables = board.getElementsByTagName("growth-table");

  let tightFlag = false; // flag for tightening presence tracks later
  for (let i = 0; i < growthTables.length; i++) {
    growthTable = growthTables[i];
    if (i === 0 && growthTables.length > 1) {
      growthTable.classList.add("two-table-top");
      tightFlag = true;
      if (DEBUG) {
        console.log("  Flag: will tighten presence tracks");
      }
    }

    const growthCells = growthTable.getElementsByTagName("growth-cell");
    const growthTexts = growthTable.getElementsByTagName("growth-text");
    const growthCosts = growthTable.getElementsByTagName("growth-cost");
    let growthCostsPixels = 0;
    for (let j = 0; j < growthCosts.length; j++) {
      growthCostsPixels += GROWTH_COST_WIDTH;
    }

    const localBorders = growthTable.getElementsByTagName("growth-border");
    let localBorderPixels = 0;
    for (let j = 0; j < localBorders.length; j++) {
      localBorderPixels += localBorders[j].offsetWidth;
    }

    const growthPanelWidth = right.offsetWidth - 10 - localBorderPixels - growthCostsPixels;
    if (DEBUG) {
      console.log("table" + i + " width for growth actions = " + growthPanelWidth);
    }
    let totalCellWidth = 0;
    let growthWidthByIcons = [];
    let growthTextHeights = [];
    let growthTextWidths = [];
    let growthTextAreas = [];
    for (let j = 0; j < growthCells.length; j++) {
      totalCellWidth += growthCells[j].offsetWidth;
      growthWidthByIcons[j] = getGrowthActionIconWidth(growthCells[j]);
      growthTextHeights[j] = growthTexts[j].getBoundingClientRect().height;
      growthTextWidths[j] = growthTexts[j].getBoundingClientRect().width;
      if (DEBUG) {
        console.log(
          growthTextWidths[j] +
            " vs " +
            growthTexts[j].offsetWidth +
            "vs " +
            growthCells[j].offsetWidth
        );
      }
      growthTextAreas[j] = Math.trunc(growthTextWidths[j] * growthTextHeights[j]);
    }
    let adjustedGrowthWidths = growthWidthByIcons.map((gw, i) => Math.max(gw, growthTextWidths[i]));
    const totalAdjustedIconWidth = adjustedGrowthWidths.reduce(
      (partialSum, a) => partialSum + a,
      0
    );

    if (DEBUG) {
      console.log("Height/Width/Area/Huge?/Tighten?/WidthByIcons/AdjustedWidths");
      console.log(growthTextWidths);
      console.log(growthWidthByIcons);
      console.log(adjustedGrowthWidths);
    }

    const averageWidth = totalCellWidth / growthCells.length;
    if (DEBUG) {
      console.log("aveage width = " + averageWidth);
      console.log("total cell width = " + totalCellWidth);
      console.log("growth panel width = " + growthPanelWidth);
    }

    if (i < growthTables.length - 1 || i === 0 || starlight) {
      if (DEBUG) {
        console.log("setting widths");
        console.log(growthPanelWidth);
        console.log(totalAdjustedIconWidth);
      }
      for (let j = 0; j < growthCells.length; j++) {
        if (DEBUG) {
          console.log(adjustedGrowthWidths[j]);
        }
        growthCells[j].style.width =
          adjustedGrowthWidths[j] * (growthPanelWidth / totalAdjustedIconWidth) + "px";
      }
    } else {
      growthTable.classList.add("two-table-bottom");
      for (let j = 0; j < growthCells.length; j++) {
        let iconWidth = getGrowthActionIconWidth(growthCells[j]);
        let textWidth = growthTexts[j].getBoundingClientRect().width;
        let cellWidth = Math.max(iconWidth, textWidth);
        if (DEBUG) {
          console.log("cellwidth = " + cellWidth);
        }
        growthCells[j].style.width = 1.1 * cellWidth + 20 + "px"; //10 for padding (maybe tweak the 1.15) maybe instead update the width based on text & icons
        if (DEBUG) {
          console.log(adjustedGrowthWidths);
        }
        growthCells[j].style.minWidth = "100px";
        if (j < growthCells.length - 1) {
          growthCells[j].style.paddingRight = "20px";
        }
      }
    }

    totalWidth = 0;
    for (let j = 0; j < growthCells.length; j++) {
      totalWidth += growthCells[j].offsetWidth;
    }

    if (i > 0 && !customNewTablesFlag) {
      const growthLines = board.getElementsByTagName("growth-row-line");
      growthLines[i - 1].style.width = totalWidth + "px";
    }
  }

  // Adjust headers and titles
  growthHeadersAndTitles();

  // Relax growth text
  const finalGrowthTexts = board.getElementsByTagName("growth-text");
  for (let i = 0; i < finalGrowthTexts.length; i++) {
    finalGrowthTexts[i].style.width = "unset";
    balanceText(growthTexts[i]);
    if (DEBUG) {
      console.log("relaxing growth texts");
    }
    finalGrowthTexts[i].style.width =
      Math.ceil(
        parseFloat(window.getComputedStyle(finalGrowthTexts[i], null).getPropertyValue("width"))
      ) + "px";
  }

  // Innate Power Sizing
  if (DEBUG) {
    console.log("RESIZING: Innate Powers");
  }
  innatePowerSizing(board); //Moved to its own function

  // Presence Track Sizing
  if (DEBUG) {
    console.log("RESIZING: Presence Tracks");
  }
  //Load tracks
  const presenceTrack = board.getElementsByTagName("presence-tracks")[0];
  const energyTrack = document.getElementById("energy-track");
  const playsTrack = document.getElementById("plays-track");
  const additionalTracks = Array.from(board.getElementsByClassName("additional-track"));
  //Load board ojects
  const growth = board.getElementsByTagName("growth")[0];

  //Check for split nodes and resize as appropriate
  if (energyTrack.getElementsByTagName("split-presence-node")[0]) {
    energyTrack.classList.add("has-split-node");
  }
  if (playsTrack.getElementsByTagName("split-presence-node")[0]) {
    playsTrack.classList.add("has-split-node");
    if (energyTrack.getElementsByTagName("split-presence-node")[0]) {
      playsTrack.classList.add("has-split-node-tight");
    }
  }

  //Check horizontal overflow
  if (checkOverflowWidth(presenceTrack, 0)) {
    let spacers = Array.from(presenceTrack.getElementsByClassName("spacer"));
    spacers.forEach((spacer) => {
      spacer.classList.add("tight");
    });
    if (DEBUG) {
      console.log("> Compressing horizontally; smaller initial spacer");
    }
  }
  if (checkOverflowWidth(presenceTrack, 20)) {
    let tdNodes = Array.from(presenceTrack.getElementsByTagName("td"));
    tdNodes.forEach((tdNode) => {
      tdNode.classList.add("tight");
    });
    if (DEBUG) {
      console.log("> Compressing horizontally; less space between nodes");
    }
  }

  //Auto-tighten for Additional Tracks
  if (additionalTracks.length) {
    if (DEBUG) {
      console.log("Additional Tracks detected, vertical tightening all tracks");
    }
    energyTrack.classList.add("vertical-tight");
    playsTrack.classList.add("vertical-tight");
  }

  //Update Presence Track banners
  let presenceTableRows = Array.from(presenceTrack.getElementsByTagName("tr"));
  presenceTableRows.forEach((row) => {
    let rowTDs = Array.from(row.getElementsByTagName("td"));
    let backgroundSizeEnergy = 0;
    rowTDs.forEach((td) => {
      backgroundSizeEnergy += td.offsetWidth;
    });
    let curBackgroundSize = row.style.backgroundSize ? row.style.backgroundSize : "100% 100%";
    let newBackgroundSize = backgroundSizeEnergy + "px " + curBackgroundSize.split(" ")[1];
    row.style.backgroundSize = newBackgroundSize;
  });

  // Presence node subtext (for longer descriptions, allows flowing over into neighbors.
  let currentTrack;
  if (tightFlag) {
    if (DEBUG) {
      console.log("  Flag: tightening presence tracks");
    }
    board.getElementsByTagName("presence-title")[0].classList.add("tight");
  }

  for (let j = 0; j < 2; j++) {
    // Do Energy Track then Plays Track
    if (j === 0) {
      currentTrack = energyTrack;
      if (DEBUG) {
        console.log("energy track");
      }
    } else {
      currentTrack = playsTrack;
      if (DEBUG) {
        console.log("plays track");
      }
    }
    const subtext = currentTrack.getElementsByTagName("subtext");
    const presence_nodes = currentTrack.getElementsByTagName("presence-node");
    const track_tds = currentTrack.getElementsByTagName("td");
    if (DEBUG) {
      console.log(presence_nodes[0].classList);
      console.log(track_tds);
    }

    let subtextArray = Array.from(subtext);
    let textHeightsArray = subtextArray.map((st) => st.offsetHeight);
    subtextArray.forEach((subtext) => {
      if (subtext.offsetHeight < 50) {
        balanceText(subtext);
      }
    });
    subtextArray.forEach((text, i) => {
      if (DEBUG) {
        console.log(text);
      }
      if (i > 0) {
        if (text.offsetHeight > 50) {
          let leftTextLocation = subtextArray[i - 1].getBoundingClientRect();
          let curTextLocation = text.getBoundingClientRect();
          let rightTextLocation;
          let rightLeft;
          if (i + 1 === subtextArray.length) {
            rightTextLocation = board.getBoundingClientRect();
            rightLeft = rightTextLocation.right - 16;
          } else {
            rightTextLocation = subtextArray[i + 1].getBoundingClientRect();
            rightLeft = rightTextLocation.left - 10;
          }
          if (DEBUG) {
            console.log(leftTextLocation);
            console.log(curTextLocation);
            console.log(rightTextLocation);
          }
          let deltaL = curTextLocation.left - leftTextLocation.right - 10;
          let deltaR = rightLeft - curTextLocation.right;
          let delta = deltaL < deltaR ? deltaL : deltaR;
          if (DEBUG) {
            console.log("delta:" + delta);
          }
          if (delta > 0) {
            delta = delta > 30 ? 30 : delta;
            let newWidth = curTextLocation.width + 2 * delta;
            subtext[i].style.width = newWidth + "px";
            if (DEBUG) {
              console.log(curTextLocation.width + " " + newWidth);
              console.log(text);
              console.log(subtext[i]);
            }
            balanceText(subtext[i]);
          }
        }
      }
    });
    if (DEBUG) {
      console.log("textHeightsArray");
      console.log(textHeightsArray);
    }
  }

  // Adjust table
  innatePowerBox.style.height = rumu
    ? right.clientHeight - growth.clientHeight + "px"
    : right.clientHeight - presenceTrack.clientHeight - growth.clientHeight + "px";
  if (checkOverflowHeight(innatePowerBox)) {
    innatePowerBox.classList.add("wide-levels");
    if (DEBUG) {
      console.log("  > Widening IP levels");
    }
  }
  if (checkOverflowHeight(innatePowerBox)) {
    energyTrack.classList.add("vertical-tight");
    if (DEBUG) {
      console.log("  > Compressing Presence Tracks Vertically");
    }
  }

  //Create space for top subtexts (if applicable)
  const energyNodesWithTopSubtexts = Array.from(energyTrack.getElementsByClassName("top-subtext"));
  const presenceNote = board.getElementsByTagName("presence-note")[0];
  if (energyNodesWithTopSubtexts.length) {
    if (DEBUG) {
      console.log("found energy nodes with top subtexts");
    }
    const maxTopSubtextHeight = Math.max(
      ...energyNodesWithTopSubtexts.map(
        (node) => node.getElementsByTagName("subtext")[0].offsetHeight
      )
    );
    const presenceTrackTitle = board.getElementsByTagName("presence-title")[0];
    if (presenceNote) {
      presenceTrackTitle.style.marginBottom = maxTopSubtextHeight + 3 + "px";
    } else {
      if (DEBUG) {
        console.log("no note, can be more lenient");
      }
      const nodeWithLargestSubtext = energyNodesWithTopSubtexts.reduce((prev, current) => {
        return prev.getElementsByTagName("subtext")[0].offsetHeight >
          current.getElementsByTagName("subtext")[0].offsetHeight
          ? prev
          : current;
      });
      const nodeNum = nodeWithLargestSubtext.id.match(/\d+/)[0]; // "3"
      if (nodeNum > 1) {
        if (DEBUG) {
          console.log("largest top subtext is not under presence heading");
        }
        presenceTrackTitle.style.marginBottom = Math.max(maxTopSubtextHeight - 25, 22) + "px";
      } else {
        if (DEBUG) {
          console.log("large top subtext is under presence heading");
        }
        presenceTrackTitle.style.marginBottom = maxTopSubtextHeight + "px";
      }
    }
  }

  // Set subtext widths to be their width (helps for image export)
  const subtexts = presenceTrack.getElementsByTagName("subtext");
  let subtextArray = Array.from(subtexts);

  subtextArray.forEach((subtext, i) => {
    subtextArray[i].style.width =
      Math.ceil(
        parseFloat(window.getComputedStyle(subtext).getPropertyValue("width").replace(/px/, ""))
      ) + "px";
  });

  // Place middle presence nodes
  const firstRow = energyTrack;
  const firstRowHeight = firstRow.offsetHeight;
  if (DEBUG) {
    console.log("first row height: " + firstRowHeight);
  }
  const middleNodes = presenceTrack.getElementsByClassName("middle");
  for (let i = 0; i < middleNodes.length; i++) {
    let presenceNode = middleNodes[i].getElementsByTagName("presence-node");
    presenceNode[0].style.top = firstRowHeight / 2 + "px";
  }

  if (DEBUG) {
    console.log("RESIZING: INNATE NOTES (IF NEEDED)");
  }
  // Size Innate Power box
  const presenceTracks = board.getElementsByTagName("presence-tracks")[0];
  const innatePowers = board.getElementsByTagName("innate-power");

  // Shrink Innate Power notes if needed for space
  let moveFlag = false;
  let k = 0;

  // First, if overflowing, check if its just one Innate Power and has a note, and move over the note if so
  if (checkOverflowHeight(innatePowerBox, 0)) {
    if (DEBUG) {
      console.log("# of Innate Powers = " + innatePowers.length);
    }
    if (innatePowers.length === 1) {
      const note = innatePowers[0].getElementsByTagName("note")[0];
      if (note) {
        note.classList.add("single-squish");
        if (DEBUG) {
          console.log("  > Single power note detected. Moving note to side.");
        }
        moveFlag = true;
      }
    }
  }

  // Next give left innate more horizontal room
  if (checkOverflowHeight(innatePowerBox, 0)) {
    if (DEBUG) {
      console.log("  > Innate Powers are overflowing, giving more room to IP1");
    }
    innatePowerBox.classList.add("wide-levels");
  }
  // Then tighten up the power levels
  if (checkOverflowHeight(innatePowerBox, 0)) {
    if (DEBUG) {
      console.log("  > Innate Powers overflowing, shrinking space between levels");
    }
    innatePowerBox.classList.add("tight-levels");
  }
  // Then tighten up the power levels again
  if (checkOverflowHeight(innatePowerBox, 0)) {
    if (DEBUG) {
      console.log("  > Innate Powers still overflowing, shrinking space between levels more");
    }
    innatePowerBox.classList.add("really-tight-levels");
  }
  // If one power & overflowing, make it wrap
  if (checkOverflowHeight(innatePowerBox, 0) && innatePowers.length === 1) {
    innatePowers[0].classList.add("two-column");
  }

  // Then tighten up the power level line spacing
  if (checkOverflowHeight(innatePowerBox, 0)) {
    if (DEBUG) {
      console.log("  > Innate Powers overflowing, shrinking level description line height");
    }
    innatePowerBox.classList.add("tight-line-height");
  }

  if (checkOverflowHeight(innatePowerBox, 0)) {
    if (DEBUG) {
      console.log("Innate Powers overflowing, shrinking notes (if applicable)...");
    }
    const descriptionContainers = innatePowerBox.getElementsByTagName("description-container");
    let tallest = 0;
    let tallest_index = 0;
    for (let i = 0; i < descriptionContainers.length; i++) {
      if (descriptionContainers[i].clientHeight > tallest) {
        tallest = descriptionContainers[i].clientHeight;
        tallest_index = i;
      }
    }
    if (DEBUG) {
      console.log("tallest is Innate Power: " + (tallest_index + 1));
    }

    //check for note in tallest innate power
    const noteBox = descriptionContainers[tallest_index].getElementsByTagName("note")[0];
    if (noteBox && !moveFlag) {
      if (DEBUG) {
        console.log("notebox detected, attempting to shrink");
      }
      while (checkOverflowHeight(innatePowerBox, 0)) {
        const style = window.getComputedStyle(noteBox, null).getPropertyValue("font-size");
        const fontSize = parseFloat(style);
        noteBox.style.fontSize = fontSize - 1 + "px";
        const line = window.getComputedStyle(noteBox, null).getPropertyValue("line-height");
        const lineHeight = parseFloat(line);
        noteBox.style.lineHeight = lineHeight - 1 + "px";
        // safety valve
        k += 1;
        if (k > 10) {
          if (DEBUG) {
            console.log("Notes shrunk as far as reasonable");
          }
          break;
        }
      }
    } else {
      if (DEBUG) {
        console.log("Unable to shrink notes - note not detected in tallest power");
      }
    }
  }

  // Shift presence nodes (per user input)
  const presenceNodes = Array.from(presenceTracks.getElementsByTagName("presence-node"));
  presenceNodes.forEach((node) => {
    if (node.getAttribute("shift")) {
      node.parentNode.style.transform = node.getAttribute("shift");
      node.removeAttribute("shift");
    }
  });

  //Optional: Flip X boards
  let flipboard = board.getAttribute("flipboard") ? true : false;
  if (flipboard) {
    board.classList.add("flipboard");
  }
}

function getGrowthTableWidth(growthTable) {
  const growthGroups = growthTable.getElementsByTagName("growth-group");
  const growthBorders = Array.from(growthTable.getElementsByTagName("growth-border"));

  let borderPixels = 0;
  for (let i = 0; i < growthBorders.length; i++) {
    borderPixels += growthBorders[i].offsetWidth;
  }

  let totalGroupWidth = 0;
  for (let i = 0; i < growthGroups.length; i++) {
    totalGroupWidth += growthGroups[i].offsetWidth;
  }

  const totalWidth = totalGroupWidth + borderPixels;
  return totalWidth;
}

function getGrowthActionIconWidth(growthCell) {
  let growthChildren = Array.from(growthCell.children);
  let rect = growthChildren[0].getBoundingClientRect();
  return rect.width;
}

function innatePowerSizing(board) {
  if (DEBUG) {
    console.log("RESIZING: Innate Powers (from board_front.js)");
  }

  if (DEBUG) {
    console.log(board);
  }

  // Check for overflow in name
  let powerTitles = board.getElementsByTagName("innate-power-title");
  for (let i = 0; i < powerTitles.length; i++) {
    let el = powerTitles[i];
    let j = 0;
    while (checkOverflowWidth(el, 0)) {
      const style = window.getComputedStyle(powerTitles[i], null).getPropertyValue("font-size");
      const fontSize = parseFloat(style);
      powerTitles[i].style.fontSize = fontSize - 1 + "px";
      // safety valve
      j += 1;
      if (j > 5) {
        break;
      }
    }
  }

  // Innate Power Notes (scale font size)
  const noteBlocks = board.getElementsByTagName("note");

  for (let i = 0; i < noteBlocks.length; i++) {
    let noteHeight = noteBlocks[i].offsetHeight;
    const lineHeight = parseFloat(
      window.getComputedStyle(noteBlocks[i]).getPropertyValue("line-height").replace(/px/, "")
    );
    if (DEBUG) {
      console.log(lineHeight);
      console.log(lineHeight * 4.25);
    }
    let j = 0;
    while (noteHeight > lineHeight * 4.1) {
      const style = window.getComputedStyle(noteBlocks[i], null).getPropertyValue("font-size");
      const fontSize = parseFloat(style);
      noteBlocks[i].style.fontSize = fontSize - 1 + "px";
      noteHeight = noteBlocks[i].offsetHeight;
      // safety valve
      j += 1;
      if (j > 5) {
        break;
      }
    }
  }

  // Innate Power Levels
  const effects = Array.from(board.getElementsByTagName("effect"));
  const thresholds = Array.from(board.getElementsByTagName("threshold"));
  const levels = board.getElementsByTagName("level");

  let outerThresholdWidth = thresholds.map(
    (threshold) =>
      threshold.clientWidth +
      parseFloat(
        window.getComputedStyle(threshold).getPropertyValue("margin-right").replace(/px/, "")
      )
  );

  thresholds.forEach((threshold, i) => {
    thresholds[i].style.width =
      Math.ceil(
        parseFloat(window.getComputedStyle(threshold).getPropertyValue("width").replace(/px/, ""))
      ) + "px";
  });

  for (let i = 0; i < effects.length; i++) {
    // Scale the text width to the threshold size...
    effects[i].style.paddingLeft = outerThresholdWidth[i] + "px";
    const textHeight = effects[i].offsetHeight;
    const thresholdWidth = thresholds[i].offsetWidth;
    if (textHeight < 50) {
      effects[i].classList.add("single-line");
      if (DEBUG) {
        console.log("single line");
      }
      // Align-middle the text if its a single line
    } else if (textHeight > 100 && thresholdWidth > 80) {
      // Wrap effects below the threshold if its greater than three lines
      if (DEBUG) {
        console.log("wrapping large text");
      }
      effects[i].style.paddingLeft = "0px";
      levels[i].classList.add("description-wrap");
    } else {
      // It doesn't need to wrap. Line up threshold with middle of effect
      thresholds[i].classList.add("no-wrap");
    }
  }
}

function balanceText(el, lineHeight = 23) {
  const initialHeight = el.offsetHeight;
  const initialWidth = el.offsetWidth;
  if (DEBUG) {
    console.log(
      "Balancing Text: " + el.textContent + " H:" + initialHeight + ", W:" + initialWidth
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
        if (DEBUG) {
          console.log("balance overflowing, j=" + j);
        }
        break;
      }
      // tighten until it changes something
      k = k - 1;
      el.style.width = k + "px";
      currentHeight = el.offsetHeight;
      j += 1;
      if (DEBUG) {
        console.log(" H:" + currentHeight + ", W:" + k);
      }
      if (j > 200) {
        if (DEBUG) {
          console.log("Max text reduction reached for");
          console.log(el);
        }
        break;
      }
    }
    if (DEBUG) {
      console.log(
        "reset at w=" + el.offsetWidth + ",h=" + el.offsetHeight + ",overflow=" + overflow
      );
    }
    k = k + 1;
    el.style.width = k + "px";
    if (DEBUG) {
      console.log("reset to w=" + el.offsetWidth + ",h=" + el.offsetHeight);
    }
  } else {
    if (DEBUG) {
      console.log("One line, no balancing possible");
    }
  }
}

function reduceLines(el) {
  const initialHeight = el.offsetHeight;
  let currentHeight = initialHeight;
  let j = 0;
  let k = Math.trunc(el.offsetWidth);
  if (DEBUG) {
    console.log(el.textContent + ": starting height = " + initialHeight);
  }
  while (currentHeight >= initialHeight) {
    k = k + 1;
    el.style.width = k + "px";
    currentHeight = el.offsetHeight;
    j += 1;
    if (j > 50) {
      if (DEBUG) {
        console.log("Max line reduction reached for");
      }
      if (DEBUG) {
        console.log(el);
      }
      break;
    }
  }
  el.style.width = el.offsetWidth + "px";
  if (DEBUG) {
    console.log(el.textContent + ": final height = " + currentHeight);
  }
}

function addLine(el) {
  const initialHeight = el.offsetHeight;
  let currentHeight = initialHeight;
  let j = 0;
  let k = Math.trunc(el.offsetWidth);
  while (currentHeight <= initialHeight) {
    k = k - 1;
    el.style.width = k + "px";
    currentHeight = el.offsetHeight;
    j += 1;
    if (j > 80) {
      if (DEBUG) {
        console.log("Add line maxed out");
      }
      if (DEBUG) {
        console.log(el);
      }
      break;
    }
  }
  el.style.width = k + "px";
}

function parseInnatePowers() {
  if (DEBUG) {
    console.log("BUILDING INNATE POWERS");
  }
  const board = document.querySelectorAll("board")[0];

  let fullHTML = "";
  const innateHTML = board.getElementsByTagName("quick-innate-power");

  for (let i = 0; i < innateHTML.length; i++) {
    fullHTML += parseInnatePower(innateHTML[i], i);
  }

  let innatePowerContainer = board.getElementsByTagName("innate-powers")[0];
  // Allow custom heading name
  let customNameText = innatePowerContainer.getAttribute("customname")
    ? ` customName="${innatePowerContainer.getAttribute("customname")}"`
    : "";

  innatePowerContainer.innerHTML =
    `<section-title${customNameText}>Innate Powers</section-title><innate-power-container>` +
    fullHTML +
    "</innate-power-container><innate-powers-background></innate-powers-background>";
}

function parseInnatePower(innatePowerHTML, index = 0) {
  if (DEBUG) {
    console.log("Parsing Innate Power in boardfront.js");
  }
  const innatePowerID = "ip" + index;
  let currentPowerHTML =
    "<innate-power id='" +
    innatePowerID +
    "' class='" +
    innatePowerHTML.getAttribute("speed") +
    "'>";

  //Innate Power title
  currentPowerHTML +=
    "<innate-power-title id='" +
    innatePowerID +
    "title'>" +
    innatePowerHTML.getAttribute("name") +
    "</innate-power-title>";

  //Innate Power info block
  currentPowerHTML += writeInnatePowerInfoBlock(
    innatePowerID,
    innatePowerHTML.getAttribute("speed"),
    innatePowerHTML.getAttribute("range"),
    innatePowerHTML.getAttribute("target"),
    innatePowerHTML.getAttribute("target-title")
  );

  //Innate Power effect
  currentPowerHTML += "<description-container>";

  let noteValue = innatePowerHTML.getAttribute("note");

  //If the note field is blank, don't include it
  if (noteValue === null || noteValue === "") {
    noteValue = "";
  } else {
    currentPowerHTML += `<note id='${innatePowerID}note'>${noteValue}</note>`;
  }

  //Innate Power Levels and Thresholds
  const currentLevels = innatePowerHTML.getElementsByTagName("level");
  for (let j = 0; j < currentLevels.length; j++) {
    currentPowerHTML += writeInnateLevel(currentLevels[j], innatePowerID + "L" + j);
  }

  currentPowerHTML += "</description-container></innate-power>";
  return currentPowerHTML;
}

// function getRangeModel(rangeString) {
//   if (rangeString === "none" || rangeString === "") {
//     return "<no-range></no-range>";
//   } else {
//     let result = "";
//     for (const item of rangeString.split(",")) {
//       if (!isNaN(item)) {
//         result += `<range>${item}</range>`;
//       } else {
//         result += `<icon class="${item}"></icon>`;
//       }
//     }
//     return result;
//   }
// }

function writeInnateLevel(currentLevel, levelID) {
  if (DEBUG) {
    console.log("writing level");
    console.log(currentLevel);
  }
  let levelHTML = "";
  const currentThreshold = currentLevel.getAttribute("threshold");
  if (currentThreshold === "text") {
    // User wants a special text-only line
    levelHTML += `<level><level-note>${currentLevel.innerHTML}</level-note></level>`;
  } else if (currentThreshold === "new-power") {
    const subpowerOptions = currentLevel.innerHTML.split(";");
    const subpowerName = subpowerOptions[0];
    const subpowerSpeed = subpowerOptions[1];
    const subpowerRange = subpowerOptions[2];
    const subpowerTarget = subpowerOptions[3];
    const subpowerTargetType = subpowerOptions[4] ? subpowerOptions[4] : "Target Land";
    const subID = levelID + "-2";
    //Innate Power title
    levelHTML +=
      "<innate-power-title id='" + subID + "title'>" + subpowerName + "</innate-power-title>";
    //Info Block
    levelHTML += writeInnatePowerInfoBlock(
      subID,
      subpowerSpeed,
      subpowerRange,
      subpowerTarget,
      subpowerTargetType
    );
  } else {
    // User wants a normal thershold-level effect

    let isLong = currentLevel.getAttribute("long");
    if (isLong !== null) {
      isLong = " long";
    } else {
      isLong = "";
    }

    // Break the cost into a numeral and element piece (then do error handling to allow switching the order)
    levelHTML += "<level>";
    levelHTML += writeInnateThreshold(currentThreshold, levelID);
    levelHTML += "<effect class='" + isLong + "' id='" + levelID + "'>";
    const currentDescription = currentLevel.innerHTML;
    levelHTML += currentDescription + "</effect></level>";
  }

  return levelHTML;
}

function writeInnateThreshold(
  currentThreshold,
  levelID = "placeholder",
  thresholdTag = "threshold"
) {
  const regExp = /\(([^)]+)\)/;
  let thresholdHTML = "";
  if (DEBUG) {
    console.log("Writing threshold: " + currentThreshold);
  }
  thresholdHTML += `<${thresholdTag} id='${levelID}t'>`;
  const currentThresholdPieces = currentThreshold.split(",");
  const elementPieces = [];
  const numeralPieces = [];
  for (let k = 0; k < currentThresholdPieces.length; k++) {
    elementPieces[k] = currentThresholdPieces[k].substring(
      currentThresholdPieces[k].indexOf("-") + 1
    );
    numeralPieces[k] = currentThresholdPieces[k].split("-")[0];
  }

  for (let k = 0; k < currentThresholdPieces.length; k++) {
    let currentNumeral = 0;
    let currentElement = "";
    if (isNaN(numeralPieces[k])) {
      currentNumeral = elementPieces[k].trim();
      currentElement = numeralPieces[k];
    } else {
      currentElement = elementPieces[k];
      currentNumeral = numeralPieces[k].trim();
    }
    let numeralTag = currentNumeral >= 10 ? "threshold-num-double" : "threshold-num";
    let currentNumeralHTML = `<${numeralTag}>${currentNumeral}</${numeralTag}>`;
    if (currentElement.toUpperCase() === "OR") {
      currentThresholdPieces[k] = "<threshold-or>or</threshold-or>";
    } else if (currentElement.toUpperCase().startsWith("TEXT")) {
      if (currentElement.split("(")[1]) {
        const customText = regExp.exec(currentElement)[1];
        currentThresholdPieces[k] = currentNumeralHTML + " " + customText;
      } else {
        currentThresholdPieces[k] = currentNumeralHTML + " " + "X";
      }
    } else if (currentElement.toUpperCase().startsWith("COST")) {
      if (currentElement.split("(")[1]) {
        const customCost = regExp.exec(currentElement)[1];
        currentThresholdPieces[k] = `<cost-threshold><cost-text>${localized(
          Cost
        )}</cost-text><icon class='${customCost} cost-custom'>
          <value>-${currentNumeral}</value></icon></cost-threshold>`;
      } else {
        currentThresholdPieces[k] = `<cost-threshold><cost-text>${localized(
          Cost
        )}</cost-text><cost-energy><value>- ${currentNumeral}
        </value></cost-energy></cost-threshold>`;
      }
    } else {
      currentThresholdPieces[k] = currentNumeralHTML + "{" + currentElement + "}";
    }
    thresholdHTML += currentThresholdPieces[k];
  }
  thresholdHTML += `</${thresholdTag}>`;
  return thresholdHTML;
}

function writeInnatePowerInfoBlock(
  innatePowerID,
  powerSpeed,
  powerRange,
  powerTarget,
  targetTitle = "TARGET LAND"
) {
  targetTitle = targetTitle.toUpperCase() === "TARGET LAND" ? "land" : "spirit";

  // localize
  let infoTitles = {
    en: {
      speed: "SPEED",
      range: "RANGE",
      land: "TARGET LAND",
      spirit: "TARGET",
    },
    fr: {
      speed: "VITESSE",
      range: "PORTEE",
      land: "REGION CIBLE",
      spirit: "CIBLE",
    },
    de: {
      speed: "WANN",
      range: "WIE WEIT",
      land: "WO",
      spirit: "WEN",
    },
    pl: {
      speed: "SZYBKOŚĆ",
      range: "ZASIĘG",
      land: "CEL (KRAINA)",
      spirit: "CEL",
    },
    ar: {
      speed: "سرعة",
      range: "مدى",
      land: "الأرض المستهدفة",
      spirit: "هدف",
    },
    zh: {
      speed: "速度",
      range: "距離",
      land: "目標區域",
      spirit: "目標精靈",
    },
    hu: {
      speed: "SEBESSÉG",
      range: "TÁVOLSÁG",
      land: "CÉLTERÜLET",
      spirit: "CÉLPONT",
    },
    ko: {
      speed: "속도",
      range: "사정 거리",
      land: "대상 지역",
      spirit: "대상",
      threshold: "조건 발동",
    },
    ja: {
      speed: "速度",
      range: "距離",
      land: "対象の土地",
      spirit: "対象",
      threshold: "必要条件",
    },
  };

  let newPowerHTML = "";

  //Innate Power Speed and Range Header
  newPowerHTML += `<info-container><info-title><info-title-speed>${
    localized(infoTitles).speed
  }</info-title-speed><info-title-range>${localized(infoTitles).range}</info-title-range>`;

  //Innate Power Target Header
  newPowerHTML += `<info-title-target id='${innatePowerID}targettitle'>
    ${localized(infoTitles)[targetTitle]}
    </info-title-target></info-title><innate-info>`;

  //Innater Power Speed value
  newPowerHTML += `<innate-info-speed class="${powerSpeed.toLowerCase()}"></innate-info-speed>`;

  //Innate Power Range value
  newPowerHTML += `<innate-info-range id="${innatePowerID}range">${getRangeModel(
    powerRange
  )}</innate-info-range>`;

  //Innate Power Target value
  const targetValue = powerTarget;
  newPowerHTML += `<innate-info-target id="${innatePowerID}target">${replaceIcon(
    targetValue
  )}</innate-info-target></innate-info></info-container>`;

  return newPowerHTML;
}

function buildSpecialRules() {
  if (DEBUG) {
    console.log("BUILDING SPECIAL RULES");
  }
  const board = document.querySelectorAll("board")[0];

  const specialRules = board.getElementsByTagName("special-rules-container")[0];
  const specialRuleSection = specialRules.getElementsByTagName("section-title")[0];
  const specialRuleList = specialRules.getElementsByTagName("special-rule");
  const specialRuleNameList = specialRules.getElementsByTagName("special-rules-subtitle");

  // Re-organize slightly and add background
  const specialRulesHolder = document.createElement("special-rules");
  specialRules.after(specialRulesHolder);
  specialRulesHolder.appendChild(specialRules);
  const specialRulesBackground = document.createElement("special-rules-background");
  specialRulesHolder.appendChild(specialRulesBackground);

  // Tag special rules with IDs
  for (let j = 0; j < specialRuleList.length; j++) {
    specialRuleList[j].id = "sr" + j + "effect";
    specialRuleNameList[j].id = "sr" + j + "name";
  }

  parseSpecialRules(board);

  // Transfer over the custom name
  if (specialRules.getAttribute("customname")) {
    specialRuleSection.setAttribute("customname", specialRules.getAttribute("customname"));
  }
}

function parseSpecialRules(board) {
  // Enable snake-like presence track in special rules
  const specialTracks = board.getElementsByTagName("special-rules-track");
  if (specialTracks.length) {
    for (let j = 0; j < specialTracks.length; j++) {
      let specialTrack = specialTracks[j];
      if (specialTrack) {
        let specialValues = specialTrack.getAttribute("values");
        let specialOptions = specialValues.split(",");
        let specialHTML = "";

        for (let i = 0; i < specialOptions.length; i++) {
          let nodeText = specialOptions[i];
          specialHTML +=
            "<td>" + getPresenceNodeHtml(nodeText, i === 0, i, "special", true) + "</td>";
        }
        specialHTML += "</tr>";
        board.getElementsByTagName("special-rules-track")[0].removeAttribute("values");
        specialTrack.innerHTML = specialHTML;
        let subtextList = specialTrack.getElementsByTagName("subtext");
        for (let i = subtextList.length - 1; i >= 0; --i) {
          subtextList[i].remove();
        }
      }
    }
  }

  // Add code for tables.

  // Capture lines to control line break heights
  const specialRuleList = board.getElementsByTagName("special-rule");
  let specialRulesArray = Array.from(specialRuleList);
  specialRulesArray.forEach((specialRule) => {
    processRulesText(specialRule); // Function from common
  });
}

function tagSectionHeadings() {
  let sectionTitles = {
    //localize
    en: {
      growth: "GROWTH",
      presence: "PRESENCE",
      innate: "INNATE POWERS",
      special: "SPECIAL RULES",
    },
    fr: {
      growth: "croissance",
      presence: "pistes de présence",
      innate: "pouvoirs innés",
      special: "règles spéciales",
    },
    de: {
      growth: "WACHSTUM",
      presence: "PRÄSENZ",
      innate: "PERMANENTE FÄHIGKEITEN",
      special: "SPEZIALREGELN",
    },
    pl: {
      growth: "ROZWÓJ",
      presence: "OBECNOŚĆ",
      innate: "WRODZONE MOCE",
      special: "SPECJALNE ZASADY",
    },
    ar: {
      growth: "نمو",
      presence: "وجود",
      innate: "القوة الفطري",
      special: "قواعد خاصة",
    },
    zh: {
      growth: "成長",
      presence: "靈跡",
      innate: "天賦法術",
      special: "特殊規則",
    },
    hu: {
      growth: "NÖVEKEDÉS",
      presence: "JELENLÉT",
      innate: "ŐSI ERŐK",
      special: "KÜLÖNLEGES SZABÁLYOK",
    },
    ko: {
      growth: "성장",
      presence: "현신",
      innate: "타고난 능력",
      special: "특별 규칙",
    },
    ja: {
      growth: "成長",
      presence: "プレゼンス",
      innate: "固有パワー",
      special: "特別ルール",
    },
  };

  const board = document.querySelectorAll("board")[0];
  let sectionHeadings = board.getElementsByTagName("section-title");
  for (let j = 0; j < sectionHeadings.length; j++) {
    let headingName = sectionHeadings[j].textContent.split(" ")[0].toLowerCase();
    sectionHeadings[j].id = "section-title-" + headingName;
    if (sectionHeadings[j].getAttribute("customname")) {
      sectionHeadings[j].textContent = sectionHeadings[j].getAttribute("customname");
      if (DEBUG) {
        console.log("custom heading name detected and assigned");
      }
    } else {
      if (headingName === "growth") {
        sectionHeadings[j].textContent = sectionHeadings[j].textContent.replace(
          "Growth",
          localized(sectionTitles)[headingName]
        );
      } else {
        sectionHeadings[j].textContent = localized(sectionTitles)[headingName];
      }
    }
  }
}

// Where each non-default imgplacement value mounts. Special rules mount
// inside <special-rules-container>, not the <special-rules> holder that
// buildSpecialRules creates, so the art paints above
// <special-rules-background> (a holder child outside the container's
// stacking context).
const _overlayPlacements = {
  "special-rules": "special-rules-container",
  "growth": "growth",
  "presence-tracks": "presence-tracks",
  "innate-powers": "innate-powers",
};

function addCustomOverlayImages(board) {
  const overlayImages = Array.from(board.querySelectorAll("overlay-image"));
  overlayImages.forEach((image, index) => {
    // Mounting below reorders the overlays in the DOM; the editor's hand
    // placement finds one by its position in the file.
    image.dataset.overlayIndex = index;
    let overlayContainer = document.createElement("overlay-container");
    const sectionTag = _overlayPlacements[image.getAttribute("imgplacement")];
    const section = sectionTag ? board.querySelector(sectionTag) : null;
    if (section) {
      // Behind the section's text and icons, in front of its background.
      overlayContainer.classList.add("behind");
      section.appendChild(overlayContainer);
    } else {
      board.appendChild(overlayContainer);
    }
    overlayContainer.appendChild(image);
    image.style.top = image.getAttribute("imgy") + "px";
    image.style.left = image.getAttribute("imgx") + "px";
    if (image.getAttribute("imgwidth")) {
      image.style.width = image.getAttribute("imgwidth") + "px";
    }
    if (image.getAttribute("imgheight")) {
      image.style.height = image.getAttribute("imgheight") + "px";
    }
    if (image.hasAttribute("imgurl")) {
      image.style.backgroundImage = `url(${image.getAttribute("imgurl")})`;
      image.removeAttribute("imgurl");
    }
  });
}
