/* global attrHTML, cssURL */

function startMain() {
  console.log("Start Main cards");

  var quickCards = document.querySelectorAll("quick-card");
  let cardHolder = document.createElement("cards");
  document.body.appendChild(cardHolder);
  let cardIndex = 0;
  for (var quickCard of quickCards) {
    var data = getData(quickCard, cardIndex);
    var card = constructCard(data, cardIndex);
    cardHolder.appendChild(card);
    // insertAfter(card, quickCard);
    quickCard.remove();
    cardIndex++;
  }

  let cardBack = document.querySelectorAll("card-back");
  if (cardBack[0]) {
    console.log(cardBack);
    cardHolder.appendChild(cardBack[0]);
    cardBack[0].style.zIndex = cardIndex;
  }

  const cards = document.querySelectorAll("card");
  for (let i = 0; i < cards.length; ++i) {
    cards[i].innerHTML = replaceIcon(cards[i].innerHTML);
    cards[i].style.zIndex = i + 1;
  }

  setTimeout(() => {
    resize();
  }, 200);

  const stackView = document.querySelectorAll("stack-view-on")[0];
  if (stackView) {
    cardHolder.classList.add("enable-stack-view");
  }

  return 2;
}

function constructCard(data, cardIndex) {
  var card = document.createElement("card");
  let lang = data.lang;
  card.id = `card${cardIndex}`;
  card.className = data.speed;
  if (data.type) {
    card.classList.add(data.type);
    console.log(data);
  }
  let targetType = "spirit";
  if (data.targetTitle.toUpperCase() === "TARGET LAND") {
    targetType = "land";
  }
  // Optional art placement: px from the art window's top-left, and a size as a
  // % of the window. Cards without the attributes get the style they always had.
  let imagePlacement = "";
  const imageX = parseFloat(data.imageX);
  const imageY = parseFloat(data.imageY);
  const imageScale = parseFloat(data.imageScale);
  if (imageX) imagePlacement += ` left:${imageX}px;`;
  if (imageY) imagePlacement += ` top:${imageY}px;`;
  if (imageScale > 0) imagePlacement += ` width:${imageScale}%; height:${imageScale}%;`;
  card.innerHTML = `
  <card-art><div class="image"${attrHTML(
    "style",
    `background-image:${cssURL(data.image)};${imagePlacement}`
  )}></div></card-art>
  <card-frame></card-frame>
  <power-subtitle>${data.subtitle || ""}</power-subtitle>
  <cost></cost>
  <type-watermark></type-watermark>
  <cost id='${card.id}cost'>${data.cost}</cost>
  <name-holder><name id='${card.id}name'>${data.name}</name></name-holder>
  
  ${data.printFriendly ? "<element-background></element-background>" : ""}

  ${getElementHtml(data.elements)}

  <info-title>
    <info-title-speed>${localize[lang]["speed"]}</info-title-speed>
    <info-title-range>${localize[lang]["range"]}</info-title-range>
    <info-title-target id='${card.id}targettitle'>${localize[lang][targetType]}</info-title-target>
  </info-title>

  <info>
    <info-speed><icon${attrHTML("class", data.speed)}></icon></info-speed>
    <info-range id='${card.id}range'>
      ${data.range}
    </info-range>
    <info-target id='${card.id}target'>
      ${data.target}
    </info-target>
  </info>

  <rules-container>
    ${data.innerHTML}
  </rules-container>

  <artist-name>${data.artistName}</artist-name>
  `;
  card.setAttribute("lang", lang);
  setThreshold(card, cardIndex);
  return card;
}

function resize() {
  //Name
  let nameBlocks = document.querySelectorAll("name");
  let nameHolders = document.querySelectorAll("name-holder");
  for (let i = 0; i < nameBlocks.length; i++) {
    dynamicSizing(nameBlocks[i], nameHolders[i]);
    balanceText(nameBlocks[i], 33);
  }

  //Rules & Threshold
  let rulesContainers = document.querySelectorAll("rules-container");

  for (let i = 0; i < rulesContainers.length; i++) {
    let rulesBlock = rulesContainers[i].querySelectorAll("rules")[0];
    let thresholdBlock = rulesContainers[i].querySelectorAll("threshold")[0];
    let limitingBlock = thresholdBlock == undefined ? rulesContainers[i] : thresholdBlock;
    let j = 0;
    while (checkOverflowHeight(limitingBlock)) {
      var style = window.getComputedStyle(rulesBlock, null).getPropertyValue("font-size");
      var line = window.getComputedStyle(rulesBlock, null).getPropertyValue("line-height");
      var fontSize = parseFloat(style);
      var lineHeight = parseFloat(line);
      rulesBlock.style.fontSize = fontSize - 1 + "px";
      rulesBlock.style.lineHeight = lineHeight - 1 + "px";
      if (thresholdBlock) {
        thresholdBlock.style.fontSize = fontSize - 1 + "px";
        thresholdBlock.style.lineHeight = lineHeight - 1 + "px";
      }
      // safety valve
      j += 1;
      if (j > 10) {
        console.log("safety");
        break;
      }
    }
  }

  // Set widths for image export
  let rulesDivs = Array.from(rulesContainers[0].querySelectorAll("div"));

  rulesDivs.forEach((ruleDiv) => {
    ruleDiv.style.width =
      Math.ceil(
        parseFloat(window.getComputedStyle(ruleDiv).getPropertyValue("width").replace(/px/, ""))
      ) + "px";
  });

  //Images (this seems to be an incomplete idea)
  let imageContainers = document.querySelectorAll("img");
  for (let i = 0; i < imageContainers.length; i++) {}
}

function setThreshold(card) {
  var thresholds = card.querySelectorAll("threshold");
  let lang = card.getAttribute("lang");
  if (thresholds.length) {
    // deal with custom text
    var threshold = thresholds[0];
    var customThresholdText = threshold.getAttribute("text");

    //set elemental thresholds got first threshold
    var conditions = threshold.getAttribute("condition");
    if (conditions) {
      let newThreshold = writeInnateThreshold(
        conditions,
        `${card.id}thresholdCondition`,
        "conditionals"
      );
      threshold.innerHTML = `<threshold-condition>${newThreshold}:</threshold-condition>${threshold.innerHTML}`;
    }

    //add additional thresholds
    let secondThreshold = thresholds[1];
    if (secondThreshold) {
      var addCondition = secondThreshold.getAttribute("condition");
      let newThreshold = writeInnateThreshold(
        addCondition,
        `${card.id}thresholdCondition1`,
        "conditionals"
      );
      threshold.innerHTML += `<threshold-condition>${newThreshold}:</threshold-condition>${secondThreshold.innerHTML}`;
      secondThreshold.remove();
    }
    if (lang !== "en" && !customThresholdText) {
      customThresholdText = localize[lang]["threshold"];
    }
    if (customThresholdText) {
      threshold.className = "threshold-custom";
      let customThresholdElement = `<custom-threshold-flex><arrow-left></arrow-left><custom-threshold-text>${customThresholdText}</custom-threshold-text><arrow-right></arrow-right></custom-threshold-flex>`;
      threshold.innerHTML = customThresholdElement + threshold.innerHTML;
    }
  }
}

function getThresholdElements(conditions) {
  console.log("threshold in card");
  console.log(conditions);
  let newThreshold = writeInnateThreshold(conditions);
  console.log(newThreshold);
  var result = "";
  var condition = conditions.split(",");
  for (let i = 0; i < condition.length; i++) {
    var number = condition[i].split("-")[0].trim();
    var element = condition[i].split("-")[1].trim();
    if (i === 0) {
      result += `${number}{${element}}`;
    } else {
      result += ` ${number}{${element}}`;
    }
  }
  console.log(result);
  return result;
}

function getElementHtml(elements) {
  var result = "";
  for (var element of elements) {
    result += `<element${attrHTML("class", element)}></element>`;
  }

  return result;
}

function getData(quickCard, cardIndex) {
  return {
    // cardId: cardIndex,
    speed: quickCard.getAttribute("speed"),
    cost: quickCard.getAttribute("cost"),
    name: quickCard.getAttribute("name"),
    type: quickCard.getAttribute("type"),
    image: quickCard.getAttribute("image"),
    imageX: quickCard.getAttribute("image-x"),
    imageY: quickCard.getAttribute("image-y"),
    imageScale: quickCard.getAttribute("image-scale"),
    elements: (quickCard.getAttribute("elements") || "").split(","),
    range: getRangeModel(quickCard.getAttribute("range")),
    target: getTargetModel(quickCard.getAttribute("target")),
    targetTitle: quickCard.getAttribute("target-title") || "TARGET LAND",
    artistName: quickCard.getAttribute("artist-name"),
    printFriendly: quickCard.getAttribute("print-friendly") === "yes",
    innerHTML: getRulesNew(quickCard, cardIndex),
    subtitle: quickCard.getAttribute("subtitle"),
    lang: quickCard.getAttribute("lang") || "en",
  };
}

function getRulesNew(quickCard, cardIndex) {
  var rules = quickCard.querySelectorAll("rules")[0];

  let rulesHTML = "<rules>" + getFormatRulesText(rules.innerHTML) + "</rules>";
  rulesHTML = `<rules id='card${cardIndex}rules'>${getFormatRulesText(rules.innerHTML)}</rules>`;

  var thresholds = quickCard.querySelectorAll("threshold");
  if (thresholds.length) {
    thresholds.forEach((threshold) => {
      threshold.innerHTML = getFormatRulesText(threshold.innerHTML);
      threshold.setAttribute("id", `card${cardIndex}threshold`);
      rulesHTML += threshold.outerHTML;
    });
  }

  return rulesHTML;
}

function getFormatRulesText(rulesHTML) {
  let ruleLines = rulesHTML.split("\n");
  let rulesFormatted = "";
  for (let i = 0; i < ruleLines.length; i++) {
    if (ruleLines[i] && ruleLines[i].trim().length) {
      rulesFormatted += "<div>" + ruleLines[i] + "</div>";
    } else if (i > 0 && i < ruleLines.length - 1) {
      rulesFormatted += "<br>";
      // allows user's line breaks to show up on the card
    }
  }

  return rulesFormatted;
}

// function getRangeModel(rangeString) {
//   if (rangeString === "none") {
//     return "<no-range></no-range>";
//   } else {
//     var result = "";
//     let rangeItems = rangeString.split(",");
//     let numberCount = rangeItems.filter((x) => !isNaN(x)).length;
//     let rangeClass = numberCount > 1 ? "class='multi-range'" : "";
//     for (var item of rangeString.split(",")) {
//       if (!isNaN(item)) {
//         result += `<range ${rangeClass}>${item}</range>`;
//       } else if (item.startsWith("{")) {
//         result += item;
//       } else {
//         result += `{${item}}`;
//       }
//     }
//     return result;
//   }
// }

function getTargetModel(targetString) {
  return replaceIcon(targetString);
}

function insertAfter(newNode, referenceNode) {
  referenceNode.parentNode.insertBefore(newNode, referenceNode.nextSibling);
}

function dynamicSizing(el, container, maxSize = container.offsetHeight) {
  let debug = false;
  if (debug) {
    console.log("Shrinking: " + el.textContent);
  }
  //Shrink text to fit
  let j = 0;
  while (checkOverflowHeight(container, 0)) {
    var style = window.getComputedStyle(el, null).getPropertyValue("font-size");
    var line = window.getComputedStyle(el, null).getPropertyValue("line-height");
    var fontSize = parseFloat(style);
    var lineHeight = parseFloat(line);
    el.style.fontSize = fontSize - 1 + "px";
    el.style.lineHeight = lineHeight - 1 + "px";
    // safety valve
    j += 1;
    if (j > 10) {
      console.log("safety");
      break;
    }
  }
}

function balanceText(el) {
  // Balances text in an element
  let debug = false;
  const initialHeight = el.offsetHeight;
  const initialWidth = el.offsetWidth;
  const lineHeight = parseFloat(window.getComputedStyle(el, null).getPropertyValue("line-height"));
  if (debug) {
    console.log(
      "Balancing: " +
        el.textContent +
        " H:" +
        initialHeight +
        ", W:" +
        initialWidth +
        ", LH:" +
        lineHeight
    );
  }

  if (initialHeight > lineHeight + 2) {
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
  } else {
    if (debug) {
      console.log("No balance needed");
    }
  }
}

let localize = {
  en: {
    speed: "SPEED",
    range: "RANGE",
    land: "TARGET LAND",
    spirit: "TARGET",
    threshold: "IF YOU HAVE",
  },
  fr: {
    speed: "VITESSE",
    range: "PORTEE",
    land: "REGION CIBLE",
    spirit: "CIBLE",
    threshold: "SI VOUS AVEZ",
  },
  de: {
    speed: "WANN",
    range: "WIE WEIT",
    land: "WO",
    spirit: "WEN",
    threshold: "HAST DU ...",
  },
  pl: {
    speed: "SZYBKOŚĆ",
    range: "ZASIĘG",
    land: "CEL (KRAINA)",
    spirit: "CEL",
    threshold: "JEŚLI MASZ",
  },
  ar: {
    speed: "سرعة",
    range: "مدى",
    land: "الأرض المستهدفة",
    spirit: "هدف",
    threshold: "",
  },
  zh: {
    speed: "速度",
    range: "距離",
    land: "目標區域",
    spirit: "目標精靈",
    threshold: "",
  },
  hu: {
    speed: "SEBESSÉG",
    range: "TÁVOLSÁG",
    land: "CÉLTERÜLET",
    spirit: "CÉLPONT",
    threshold: "Ha kijátszottál",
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
