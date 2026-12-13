/* global attrHTML */

function startMain() {
  let board = document.querySelectorAll("board")[0];

  setLanguageFrom(board);

  board.innerHTML = replaceIcon(board.innerHTML);
  buildLoreBoard();
  let right = document.createElement("right");
  let lore = document.querySelectorAll("lore-description")[0];
  let secondContainer = document.querySelectorAll("second-section-container")[0];
  let thirdContainer = document.querySelectorAll("third-section-container")[0];
  right.appendChild(lore);
  right.appendChild(secondContainer);
  right.appendChild(thirdContainer);
  board.appendChild(right);

  setTimeout(() => {
    resize();
  }, 200);
}

function resize() {
  dynamicSizing(document.querySelectorAll("lore-description")[0]);

  let board = document.querySelectorAll("board")[0];
  let secondContainer = document.querySelectorAll("second-section-container")[0];
  let setup = document.querySelectorAll("setup-description")[0];
  let playstyle = document.querySelectorAll("play-style-description")[0];

  //Optional: Finder type boards
  let finder = board.getAttribute("finderstyle") ? true : false;
  if (finder) {
    board.classList.add("finderstyle");
  } else if (checkOverflowHeight(secondContainer)) {
    // If not finder, see if we need to be verbose
    board.classList.add("verbose");
  }

  let j = 0;
  while (checkOverflowHeight(secondContainer)) {
    var style = window.getComputedStyle(setup, null).getPropertyValue("font-size");
    var fontSize = parseFloat(style);
    setup.style.fontSize = fontSize - 1 + "px";
    playstyle.style.fontSize = fontSize - 1 + "px";
    // safety valve
    j += 1;
    if (j > 8) {
      console.log("safety");
      break;
    }
  }
  // dynamicSizing(document.querySelectorAll('setup-description')[0]);
  // dynamicSizing(document.querySelectorAll('play-style-description')[0]);

  let loreImage = document.querySelectorAll("img")[0];
  var loreOverlay = document.createElement("lore-overlay");
  loreImage.after(loreOverlay);
  var imgWidth = window.getComputedStyle(loreImage, null).getPropertyValue("width");
  let imageScale = loreImage.getAttribute("scale");
  if (imageScale) {
    if (isNaN(imageScale)) {
      loreImage.style.width = imageScale;
    } else {
      loreImage.style.width = imageScale + "%";
    }
  }

  dynamicSizing(document.querySelectorAll("spirit-name")[0]);
}

function buildLoreBoard() {
  //Quick Complexity
  var quickComplexity = document.getElementsByTagName("complexity")[0].getAttribute("value");
  if (quickComplexity) {
    var quickDescriptor = document.getElementsByTagName("complexity")[0].getAttribute("descriptor");
    var inner = `<complexity-line></complexity-line>
                  <com-box><complexity-title>${translate("lore.complexity")}</complexity-title>
                  <complexity-value value="${quickComplexity}" style="width: 300px;">${quickDescriptor}</complexity-value></com-box>
                  <complexity-line></complexity-line>`;
    document.getElementsByTagName("complexity")[0].innerHTML = inner;
  }

  var complexityValue = document.getElementsByTagName("complexity-value")[0].getAttribute("value");
  complexityValue = Math.min(Math.max(complexityValue, 0), 10); // Bounded between 0 and 10
  //add 51px for each value (630px at a value of 10)
  var basePixels = 120;
  var addedPixels = complexityValue * 51;
  var totalPixels = basePixels + addedPixels + "px";
  document.getElementsByTagName("complexity-value")[0].style.width = totalPixels;

  // Quick Summary of Powers
  var valueSummary = document.getElementsByTagName("summary-of-powers")[0].getAttribute("values");
  if (valueSummary) {
    var values = valueSummary.split(",");
    var offenseValue = values[0];
    var controlValue = values[1];
    var fearValue = values[2];
    var defenseValue = values[3];
    var utilityValue = values[4];
    var powerTable = document.createElement("table");

    powerTable.className = "powers-summary";
    powerTable.innerHTML = `
                    <tbody><tr class="power-bars">
                        <td>
                            <div class="summary-of-powers-title">${translate("lore.summary")}
                        </div></td>
                        <td valign="bottom">
                            <power-bar class="offense"${attrHTML(
                              "value",
                              offenseValue
                            )}></power-bar>
                        </td>
                        <td valign="bottom">
                            <power-bar class="control"${attrHTML(
                              "value",
                              controlValue
                            )}></power-bar>
                        </td>
                        <td valign="bottom">
                            <power-bar class="fear"${attrHTML("value", fearValue)}></power-bar>
                        </td>
                        <td valign="bottom">
                            <power-bar class="defense"${attrHTML(
                              "value",
                              defenseValue
                            )}></power-bar>
                        </td>
                        <td valign="bottom">
                            <power-bar class="utility"${attrHTML(
                              "value",
                              utilityValue
                            )}></power-bar>
                        </td>
                    </tr>
                    <tr>
                        <td></td>
                        <td>
                            <div>${translate("lore.offense")}</div>
                        </td>
                        <td>
                            <div>${translate("lore.control")}</div>
                        </td>
                        <td>
                            <div>${translate("lore.fear")}</div>
                        </td>
                        <td>
                            <div>${translate("lore.defense")}</div>
                        </td>
                        <td>
                            <div>${translate("lore.utility")}</div>
                        </td>
                    </tr>
                </tbody>
		  `;
    document.getElementsByTagName("summary-of-powers")[0].appendChild(powerTable);
  }

  var summaryOfPowers = document.getElementsByTagName("summary-of-powers")[0];
  var offenseTag = summaryOfPowers.getElementsByClassName("offense")[0];
  var controlTag = summaryOfPowers.getElementsByClassName("control")[0];
  var fearTag = summaryOfPowers.getElementsByClassName("fear")[0];
  var defenseTag = summaryOfPowers.getElementsByClassName("defense")[0];
  var utilityTag = summaryOfPowers.getElementsByClassName("utility")[0];

  // Any negative value renders as a fixed-size stub hanging below the baseline (sized in CSS); it does not scale.
  [offenseTag, controlTag, fearTag, defenseTag, utilityTag].forEach((barTag) => {
    var barValue = Number(barTag.getAttribute("value"));
    if (barValue < 0) {
      barTag.classList.add("negative");
    } else {
      barTag.style.height = barValue * 10 + "%";
    }
  });

  let uses = document.getElementsByTagName("summary-of-powers")[0].getAttribute("uses");
  let table = document.getElementsByClassName("powers-summary")[0];
  let topRow = table.getElementsByTagName("tr")[0];
  let note = document.getElementsByTagName("note")[0];
  if (note) {
    console.log("found note");
    table.classList.add("has-note");
    let noteRow = document.createElement("tr");
    noteRow.className = "note-row";
    topRow.parentNode.insertBefore(noteRow, topRow);
    noteRow.appendChild(document.createElement("td"));
    let noteCol = document.createElement("td");
    noteCol.colSpan = "5";
    noteCol.classList.add("note");
    noteRow.appendChild(noteCol);
    let noteWrap = document.createElement("note-wrap");
    noteCol.appendChild(note);
    // noteWrap.innerHTML = note.textContent;

    // note.remove();
  } else {
    console.log("no note");
    console.log(note);
  }
  let countRows = table.querySelectorAll("tr").length;
  if (uses) {
    table.classList.add("has-uses");
    topRow = table.getElementsByTagName("tr")[0]; // reset top row in case note was added
    let lineCol = document.createElement("td");
    lineCol.className = "power-divider";
    lineCol.rowSpan = countRows - 1;
    let usesCol = document.createElement("td");
    usesCol.rowSpan = countRows; //if we added a note, span that column too
    usesCol.className = "uses-icon";
    usesCol.append(translate("lore.uses"));
    let usesList = uses.split(",");
    let iconHolder = document.createElement("uses-icon-holder");
    for (let i = 0; i < usesList.length; i++) {
      let usesIcon = document.createElement("icon");
      usesIcon.className = usesList[i] + " uses-icon";
      iconHolder.append(usesIcon);
    }
    usesCol.append(iconHolder);
    topRow.append(lineCol);
    topRow.append(usesCol);
  }

  //Translate other non-english headings
  if (lang !== "en") {
    let setupText = document.getElementsByTagName("setup-title")[0];
    setupText.innerHTML = translate("lore.setup") + ":";
    let playstyleText = document.getElementsByTagName("play-style-title")[0];
    playstyleText.innerHTML = translate("lore.playstyle") + ":";
  }
}

function dynamicSizing(el, maxSize = el.offsetHeight) {
  let j = 0;
  while (checkOverflowHeight(el)) {
    var style = window.getComputedStyle(el, null).getPropertyValue("font-size");
    var fontSize = parseFloat(style);
    el.style.fontSize = fontSize - 1 + "px";

    // safety valve
    j += 1;
    if (j > 8) {
      console.log("safety");
      break;
    }
  }
}

function checkOverflowHeight(el) {
  let curOverflow = el.style.overflow;
  if (!curOverflow || curOverflow === "visible") {
    el.style.overflow = "hidden";
  }
  let isOverflowing = el.clientWidth < el.scrollWidth || el.clientHeight < el.scrollHeight;
  el.style.overflow = curOverflow;
  return isOverflowing;
}
