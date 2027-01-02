async function startMain() {
  let quickAdversary = document.querySelectorAll("quick-adversary")[0];

  if (quickAdversary) {
    var adversary = document.createElement("adversary");
    adversary.setAttribute("lang", quickAdversary.getAttribute("lang"));
    adversary.innerHTML = buildAdversary(quickAdversary);
    quickAdversary.parentNode.insertBefore(adversary, quickAdversary.nextSibling);
    quickAdversary.remove();
  }

  let adversaryBack = document.querySelectorAll("adversary-back")[0];
  if (adversaryBack) {
    buildAdversaryBack(adversaryBack);
  }

  processRules();

  var adversaryEl = document.querySelectorAll("adversary")[0];
  adversaryEl.innerHTML = replaceIcon(adversaryEl.innerHTML);

  // resize() shrinks text until it fits, measured in the final fonts. The
  // rules' <strong> and the deck-order <i> use faces that only start loading
  // when this content first renders, so force one layout pass to kick off the
  // fetches and wait for them (same approach as board_front.js). Re-renders
  // reuse the iframe document, so this resolves instantly after the first.
  void adversaryEl.offsetHeight;
  if (document.fonts) {
    await document.fonts.ready;
  } else {
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  resize();

  return 4;
}

function buildAdversary(quickAdversary) {
  setLanguageFrom(quickAdversary);
  let adversaryName = quickAdversary.getAttribute("name");
  let flagImage = quickAdversary.getAttribute("flag-image");
  let baseDifficulty = quickAdversary.getAttribute("base-difficulty");
  let baseDifficultyText = "";
  if (baseDifficulty) {
    baseDifficultyText = `<adversary-base-dif>${translate(
      "adversary.baseDifficulty"
    )}  <num>${baseDifficulty}</num></adversary-base-dif>`;
  }

  let lossCondition = quickAdversary.querySelectorAll("loss-condition")[0];
  let lossConditionTitle = lossCondition.getAttribute("name");
  let lossConditionAlt = lossCondition.getAttribute("alternate") ? true : false;
  let lossConditionHeading = translate("adversary.additionalLossCondition");
  if (lossConditionAlt) {
    console.log(lossConditionAlt);
    lossConditionHeading = translate("adversary.specialRule");
  }
  if (lossConditionTitle) {
    lossConditionTitle = lossConditionTitle + ": ";
  }
  let lossConditionRules = lossCondition.getAttribute("rules");
  let topInfoClass = "";
  if (!lossConditionRules || lossConditionRules === "None") {
    // If none, create more space for escalation
    topInfoClass = "class='no-loss-condition'";
    lossConditionRules = translate("adversary.none");
  }
  let escalation = quickAdversary.querySelectorAll("escalation-effect")[0];
  let escalationTitle = escalation.getAttribute("name");
  let escalationEffect = escalation.getAttribute("rules");
  if (escalationTitle) {
    escalationTitle = escalationTitle + ": ";
  }
  if (!escalationEffect || escalationEffect === "None") {
    // If none, create more space for escalation
    escalationEffect = translate("adversary.none");
    topInfoClass = "class='no-escalation'";
  }
  let levels = quickAdversary.querySelectorAll("level");

  let html = `
    <adversary-title>${adversaryName}</adversary-title>
    <img class="flag" src="${flagImage}" />
    ${baseDifficultyText}
    <top-info ${topInfoClass}>
      <loss-condition>
        <section-title>${lossConditionHeading}</section-title>
        <div>
          <strong>${lossConditionTitle}</strong>${lossConditionRules}
        </div>
      </loss-condition>
      <escalation>
        <section-title>${translate(
          "adversary.escalation"
        )} <icon class="escalation"></icon></section-title>
        <div>
          <strong>${escalationTitle}</strong>${escalationEffect}
        </div>
      </escalation>
    </top-info>
    <adversary-levels>
      <header>
        <header-level>${translate("adversary.level")}<br>${
    translate("adversary.difficulty") ? `(${translate("adversary.difficulty")})` : ""
  }</header-level>
        <div>${translate("adversary.fearCards")}</div>
        <div>${translate("adversary.gameEffects")} <span class="cumulative">(${translate(
    "adversary.cumulative"
  )})</span></div>
      </header>`;

  html += buildLevel(quickAdversary.querySelectorAll("level-1")[0]);
  html += buildLevel(quickAdversary.querySelectorAll("level-2")[0]);
  html += buildLevel(quickAdversary.querySelectorAll("level-3")[0]);
  html += buildLevel(quickAdversary.querySelectorAll("level-4")[0]);
  html += buildLevel(quickAdversary.querySelectorAll("level-5")[0]);
  html += buildLevel(quickAdversary.querySelectorAll("level-6")[0]);

  html += `</adversary-levels><adversary-background></adversary-background><created-with>spiritislandbuilder.com</created-with><custom-meeple></custom-meeple>`;

  return html;
}

// The back of the panel: the user's art (the `src` attribute) showing through
// the opening of a fixed border. Built with DOM calls so the URL is never
// parsed as markup.
function buildAdversaryBack(back) {
  let src = back.getAttribute("src");
  back.replaceChildren();
  if (src) {
    let art = document.createElement("img");
    art.setAttribute("src", src);
    back.append(art);
  }
  back.append(document.createElement("adversary-back-border"));
}

function buildLevel(quickLevel) {
  let fearCards = quickLevel.getAttribute("fear-cards");
  fearCards = fearCards.replaceAll(",", "/");
  let pullNumbersRegex = /\d+/g;
  let fearCardNum = "";
  if (fearCards) {
    fearCardNum = fearCards
      .match(pullNumbersRegex)
      .reduce((accumulator, currentValue) => Number(accumulator) + Number(currentValue), 0);
  }
  let name2 = quickLevel.getAttribute("name2");
  let rules2 = quickLevel.getAttribute("rules2");
  let rule2HTML = "";
  if (name2 && rules2) {
    console.log("second rule detected");
    rule2HTML = `<rule><strong>${quickLevel.getAttribute(
      "name2"
    )}:</strong> ${quickLevel.getAttribute("rules2")}</rule>`;
  }

  let levelHTML = `<level>
        <div>${quickLevel.tagName.at(-1)}<level-difficulty>(<num>${quickLevel.getAttribute(
    "difficulty"
  )}</num>)</level-difficulty></div>
        <div>${fearCardNum} (${fearCards})</div>
        <div>
          <rule><strong>${quickLevel.getAttribute("name")}:</strong> ${quickLevel.getAttribute(
    "rules"
  )}</rule>
          ${rule2HTML}
        </div>
      </level>`;
  return levelHTML;
}

function processRules() {
  // Capture lines to control line break heights
  let rules = document.querySelectorAll("rule");
  let rulesArray = Array.from(rules);
  rulesArray.forEach((rule) => {
    processRulesText(rule, "rule-line"); // Function from common
  });
}

function resize() {
  dynamicSizing(document.querySelectorAll("top-info")[0], 55);
  dynamicSizingRules();
}

function dynamicSizing(el, maxSize = el.offsetHeight) {
  let debug = true;
  if (debug) {
    console.log("Shinking: " + el.tagName);
  }
  let j = 0;
  while (checkOverflowHeight(el, 0)) {
    var style = window.getComputedStyle(el, null).getPropertyValue("font-size");
    var line = window.getComputedStyle(el, null).getPropertyValue("line-height");
    var fontSize = parseFloat(style);
    var lineHeight = parseFloat(line);
    el.style.lineHeight = lineHeight - 1 + "px";
    el.style.fontSize = fontSize - 1 + "px";
    // safety valve
    j += 1;
    if (j > 20) {
      console.log("safety");
      break;
    }
  }
}

function dynamicSizingRules() {
  let debug = true;
  let levelsHolder = document.querySelectorAll("adversary-levels")[0];
  if (debug) {
    console.log("Shinking: " + levelsHolder.tagName);
  }
  let rules = document.querySelectorAll("rule");
  let firstRule = rules[0];
  let j = 0;
  while (checkOverflowHeight(levelsHolder, 0)) {
    var style = window.getComputedStyle(firstRule, null).getPropertyValue("font-size");
    var line = window.getComputedStyle(firstRule, null).getPropertyValue("line-height");
    var fontSize = parseFloat(style);
    var lineHeight = parseFloat(line);
    rules.forEach((rule) => {
      rule.style.lineHeight = lineHeight - 1 + "px";
      rule.style.fontSize = fontSize - 1 + "px";
    });

    // safety valve
    j += 1;
    if (j > 20) {
      console.log("safety");
      break;
    }
  }
}
