<script>
  import { onMount } from "svelte";
  import { dev } from "$app/environment";

  import * as Lib from "../lib";
  import { downloadHTML, downloadString } from "$lib/download";
  import PreviewFrame from "$lib/preview-frame/index.svelte";
  import LoadDropdown from "$lib/load-dropdown.svelte";
  import LoadButton from "$lib/load-button.svelte";
  import SaveDropdown from "$lib/save-dropdown.svelte";
  import Examples from "$lib/example-modal.svelte";
  import PrintModal from "$lib/print-modal.svelte";
  import examples from "./examples.json";

  import PowerCard from "./power-card.svelte";
  import CustomIcons from "../custom-icons.svelte";
  import CombinedTTS from "../combined-tts-spirit-powers-export.svelte";

  import powerCardsJsonTemplate from "./tts-power-card.json";
  import jsone from "json-e";
  import { createTTSSave, getThresholdTTSJSON, ttsSaveMIMEType } from "$lib/tts.js";
  import InstructionsLink from "$lib/instructions/link.svelte";
  import LanguageOptions from "./language-options.svelte";
  import ReorderCards from "./reorder-cards.svelte";
  import DownloadImageModal from "./download-image-modal.svelte";

  export let powerCards;
  export let emptyPowerCards;
  export let combinedTTS;
  export let emptyCombinedTTS;
  export let currentPage;

  let previewFrame;
  let exampleModal;
  let printModal;
  let downloadImageModal;

  async function loadHTMLFromURL(url) {
    url = new URL(url, document.baseURI);
    let loadedDocument = await Lib.loadHTML(url);
    readHTML(loadedDocument, url);
    reloadPreview();
  }

  const additiveLoadExportFunction = (url) => {
    additiveLoadHTMLFromURL(url);
  };

  async function additiveLoadHTMLFromURL(url) {
    url = new URL(url, document.baseURI);
    let loadedDocument = await Lib.loadHTML(url);
    additiveReadHTML(loadedDocument, url);
    powerCards = powerCards;
    reloadPreview();
  }

  const demoURL = "/template/MyCustomContent/MyPowerCard/Examples_PowerCards.html";
  function onLoad() {
    if (powerCards.demoBoardWasLoaded === false) {
      loadHTMLFromURL(demoURL).then(() => {
        powerCards.demoBoardWasLoaded = true;
        emptyPowerCards.demoBoardWasLoaded = true;
      });
    } else {
      reloadPreview();
    }
  }
  onMount(onLoad);

  function reloadPreview() {
    console.log("Updating Preview (f=reloadPreview)");
    return previewFrame.copyHTMLFrom(generateHTML(powerCards)).then(() => previewFrame.startMain());
  }

  /** Drag card `index`'s art into place on the preview instead of typing numbers. */
  async function handPlace(index) {
    // The session edits the rendered cards, so they have to match the form first.
    await reloadPreview();
    const placed = await previewFrame.handPlace({ kind: "card-art", index });
    if (!placed) return;
    const card = powerCards.cards[index];
    card.artX = placed.x;
    card.artY = placed.y;
    if (placed.scale) card.artScale = placed.scale;
    powerCards = powerCards;
    reloadPreview();
  }

  function clearAllFields() {
    if (
      window.confirm("Are you sure? This permanently clears all fields in Spirit Board Play Side.")
    ) {
      powerCards = JSON.parse(JSON.stringify(emptyPowerCards));
      reloadPreview();
    }
  }

  function generateHTML(powerCards) {
    const fragment = new DocumentFragment();

    //Loop through cards
    powerCards.cards.forEach((card) => {
      let newPowerCard = document.createElement("quick-card");
      newPowerCard.setAttribute("name", card.name);
      newPowerCard.setAttribute("speed", card.speed.toLowerCase());
      newPowerCard.setAttribute("cost", card.cost);
      newPowerCard.setAttribute("type", card.type);
      newPowerCard.setAttribute("image", card.cardImage);
      // Art placement is only written when set, so untouched cards save as before.
      if (parseFloat(card.artX)) newPowerCard.setAttribute("image-x", card.artX);
      if (parseFloat(card.artY)) newPowerCard.setAttribute("image-y", card.artY);
      if (parseFloat(card.artScale)) newPowerCard.setAttribute("image-scale", card.artScale);
      newPowerCard.setAttribute("range", card.range);
      newPowerCard.setAttribute("target", card.target);
      newPowerCard.setAttribute("target-title", card.targetTitle);
      newPowerCard.setAttribute("artist-name", card.cardArtist);
      newPowerCard.setAttribute("subtitle", card.aspectSubtitle);
      newPowerCard.setAttribute("stack-view", card.isVisible);
      newPowerCard.setAttribute("lang", powerCards.language);

      let elementalList = card.powerElements;
      let elementListHTML = [];
      for (let key in elementalList) {
        if (elementalList[key]) elementListHTML.push(key);
      }
      newPowerCard.setAttribute("elements", elementListHTML.join());

      fragment.append(newPowerCard);
      let newPowerCardRules = document.createElement("rules");
      newPowerCardRules.innerHTML = card.rules;
      newPowerCard.appendChild(newPowerCardRules);
      if (card.threshold) {
        let newPowerCardThreshold = document.createElement("threshold");
        newPowerCardThreshold.innerHTML = card.threshold;
        newPowerCardThreshold.setAttribute("condition", card.thresholdCondition);
        if (card.thresholdText) {
          newPowerCardThreshold.setAttribute("text", card.thresholdText);
        }
        newPowerCard.appendChild(newPowerCardThreshold);
        if (card.hasSecondThreshold) {
          let newSecondThreshold = document.createElement("threshold");
          newSecondThreshold.innerHTML = card.secondThreshold;
          newSecondThreshold.setAttribute("condition", card.secondThresholdCondition);
          newPowerCard.appendChild(newSecondThreshold);
        }
      }
    });

    // Card Set Info
    const cardSetInfoHTML = document.createElement("card-set-info");
    fragment.append(cardSetInfoHTML);
    //Add spirit name
    if (powerCards.spiritName) {
      cardSetInfoHTML.setAttribute("spirit-name", powerCards.spiritName);
    }
    if (powerCards.cardsPerRow) {
      cardSetInfoHTML.setAttribute("cards-per-row", powerCards.cardsPerRow);
    } else {
      cardSetInfoHTML.setAttribute("cards-per-row", "fourCard");
    }
    setCardsPerRow(powerCards.cardsPerRow);
    if (powerCards.stackView) {
      cardSetInfoHTML.setAttribute("stack-view-on", powerCards.stackView);
    }

    //Set Custom Icons
    let customIconText = Lib.getCustomIconHTML(powerCards.customIcons);
    const cardsStyle = document.createElement("style");
    fragment.prepend(cardsStyle);
    cardsStyle.textContent = customIconText;

    // Card Back
    if (powerCards.cardBackImage) {
      const cardBack = document.createElement("card-back");
      const cardBackArt = document.createElement("img");
      const cardBackOverlay = document.createElement("card-back-overlay");
      fragment.append(cardBack);
      cardBack.append(cardBackArt);
      if (powerCards.defaultCardBack === true) {
        cardBack.setAttribute("defaultimage", powerCards.defaultCardBack);
      } else {
        cardBack.append(cardBackOverlay);
        cardBack.removeAttribute("defaultimage");
      }
      cardBack.setAttribute("id", "cardBack");
      cardBackArt.classList.add("image-back");
      cardBackArt.setAttribute("src", powerCards.cardBackImage);
    }

    return fragment;
  }

  function readHTML(htmlElement, baseURI) {
    console.log("Loading power cards into form (f=readHTML)");
    //Reads the Template HTML file into the Form
    const powerCardsHTML = htmlElement.querySelectorAll("quick-card");
    console.log("Loading " + powerCardsHTML.length + " cards...");

    //Language
    powerCards.language = powerCardsHTML[0].getAttribute("lang") || "en";

    //Clear the form first
    powerCards.cards.splice(0, powerCards.cards.length); //Clear the Form first

    //Iterate through the cards
    powerCardsHTML.forEach((powerCardHTML) => {
      addPowerCard(powerCards, powerCardHTML, baseURI);
    });

    //Load Custom Icons
    powerCards.customIcons = Lib.loadCustomIconsFromHTML(
      htmlElement,
      powerCards.customIcons,
      document.baseURI
    );

    const cardBack = htmlElement.querySelectorAll("card-back")[0];
    if (cardBack) {
      let cardBackImage = cardBack.querySelectorAll("img")[0];
      powerCards.cardBackImage = Lib.maybeResolveURL(cardBackImage.getAttribute("src"), baseURI);
      powerCards.defaultCardBack = cardBack.hasAttribute("defaultimage") ? true : false;
    }

    const cardSetInfoHTML = htmlElement.querySelectorAll("card-set-info")[0];
    //Add spirit name
    const spiritNameHTML = htmlElement.querySelectorAll("spirit-name")[0];
    if (spiritNameHTML) {
      powerCards.spiritName = spiritNameHTML.innerHTML;
    } else if (cardSetInfoHTML) {
      powerCards.spiritName = cardSetInfoHTML.getAttribute("spirit-name");
    } else {
      powerCards.spiritName = "";
    }

    powerCards.stackView = false;
    if (cardSetInfoHTML) {
      powerCards.stackView = cardSetInfoHTML.hasAttribute("stack-view-on") ? true : false;
    }

    powerCards.cardsPerRow = "fourCard";
    if (cardSetInfoHTML) {
      powerCards.cardsPerRow = cardSetInfoHTML.getAttribute("cards-per-row");
      setCardsPerRow(powerCards.cardsPerRow);
    }
  }

  function additiveReadHTML(htmlElement, baseURI) {
    console.log("Attempting additive load form (f=readHTML)");
    //Reads the Template HTML file into the Form
    const newPowerCardsHTML = htmlElement.querySelectorAll("quick-card");
    console.log("Loading " + newPowerCardsHTML.length + " cards...");

    //Iterate through the cards
    newPowerCardsHTML.forEach((powerCardHTML) => {
      addPowerCard(powerCards, powerCardHTML, baseURI);
    });
  }

  function addPowerCard(powerCards, powerCardHTML, baseURI) {
    let rulesHTML = powerCardHTML.querySelectorAll("rules")[0];
    let rulesPush = "";
    if (rulesHTML) {
      rulesPush = rulesHTML.innerHTML.trim();
    }
    let thresholdHTML = powerCardHTML.querySelectorAll("threshold");
    let thresholdPush = "";
    let hasThresholdPush = false;
    let thresholdConditionPush = "";
    let thresholdTextPush = "";
    let hasSecondThresholdPush = false;
    let thresholdSecondPush = "";
    let thresholdSecondConditionPush = "";
    if (thresholdHTML[0]) {
      hasThresholdPush = true;
      thresholdPush = thresholdHTML[0].innerHTML.trim();
      thresholdConditionPush = thresholdHTML[0].getAttribute("condition");
      thresholdTextPush = thresholdHTML[0].getAttribute("text");
    }
    if (thresholdHTML[1]) {
      hasSecondThresholdPush = true;
      thresholdSecondPush = thresholdHTML[1].innerHTML.trim();
      thresholdSecondConditionPush = thresholdHTML[1].getAttribute("condition");
    }

    //Parse elements
    let elementList = powerCardHTML.getAttribute("elements").split(",");
    let elementsForm = {
      air: false,
      sun: false,
      moon: false,
      water: false,
      fire: false,
      earth: false,
      plant: false,
      animal: false,
    };
    elementList.forEach((element) => {
      elementsForm[element] = true;
    });

    //Check for Null targeting
    let targetTitleCheck =
      powerCardHTML.getAttribute("target-title").toUpperCase() || "TARGET LAND";

    //Add the card
    powerCards.cards.push({
      id: powerCards.cards.length,
      name: powerCardHTML.getAttribute("name"),
      speed: powerCardHTML.getAttribute("speed"),
      cost: powerCardHTML.getAttribute("cost"),
      type: powerCardHTML.getAttribute("type") || "",
      cardImage: Lib.maybeResolveURL(powerCardHTML.getAttribute("image"), baseURI),
      artX: powerCardHTML.getAttribute("image-x") || "",
      artY: powerCardHTML.getAttribute("image-y") || "",
      artScale: powerCardHTML.getAttribute("image-scale") || "",
      powerElements: elementsForm,
      range: powerCardHTML.getAttribute("range"),
      target: powerCardHTML.getAttribute("target"),
      targetTitle: targetTitleCheck,
      cardArtist: powerCardHTML.getAttribute("artist-name"),
      rules: rulesPush,
      hasThreshold: hasThresholdPush,
      threshold: thresholdPush,
      thresholdCondition: thresholdConditionPush,
      thresholdText: thresholdTextPush,
      hasSecondThreshold: hasSecondThresholdPush,
      secondThreshold: thresholdSecondPush,
      secondThresholdCondition: thresholdSecondConditionPush,
      aspectSubtitle: powerCardHTML.getAttribute("subtitle") || "",
    });

    return powerCards;
  }

  const exportSinglePowerCard = (powerCardSingle) => {
    let htmlFileName = "";
    if (powerCardSingle.spiritName) {
      htmlFileName = `${powerCardSingle.spiritName.replaceAll(" ", "_").slice(0, 8)}_`;
    }
    htmlFileName += powerCardSingle.cards[0].name.replaceAll(" ", "_") + "_PowerCards.html";
    downloadHTML(generateHTML(powerCardSingle), htmlFileName);
  };

  function screenshotSetUp(layout = "separate") {
    const fileNames = [];
    const elementNamesInIframe = [];
    powerCards.cards.forEach((card, index) => {
      elementNamesInIframe.push(`#card${index}`);
      if (powerCards.type === "major" || powerCards.type === "minor") {
        fileNames.push(powerCards.type + "_" + card.name.replaceAll(" ", "_") + "_PowerCard.png");
      } else if (powerCards.spiritName) {
        fileNames.push(
          powerCards.spiritName.replaceAll(" ", "_").slice(0, 8) +
            "-" +
            card.name.replaceAll(" ", "_") +
            "_PowerCard.png"
        );
      } else {
        fileNames.push(card.name.replaceAll(" ", "_") + "_PowerCard.png");
      }
    });
    if (powerCards.cardBackImage) {
      elementNamesInIframe.push(`#cardBack`);
      fileNames.push(powerCards.spiritName.replaceAll(" ", "_") + "_BackImage.png");
    }
    if (layout === "combined") {
      const fileName = getFileName(powerCards).replace(/\.html$/, ".png");
      previewFrame.takeCombinedScreenshot(fileName, elementNamesInIframe);
    } else {
      previewFrame.takeScreenshot(fileNames, elementNamesInIframe);
    }
  }

  // Only worth asking when there is more than one image to download.
  function downloadImageClicked() {
    const imageCount = powerCards.cards.length + (powerCards.cardBackImage ? 1 : 0);
    if (imageCount > 1) {
      downloadImageModal.open();
    } else {
      screenshotSetUp();
    }
  }

  const packagePowersTTSforExport = () => {
    let previewFrameDoc = document.getElementById("preview-iframe").contentWindow.document;

    const cardsTemplate = previewFrameDoc.querySelectorAll("card");
    let powerCardsJson = [];
    powerCards.cards.forEach((card, index) => {
      let cardTemplate = cardsTemplate[index];

      let elements = "";
      elements += card.powerElements.sun ? 1 : 0;
      elements += card.powerElements.moon ? 1 : 0;
      elements += card.powerElements.fire ? 1 : 0;
      elements += card.powerElements.air ? 1 : 0;
      elements += card.powerElements.water ? 1 : 0;
      elements += card.powerElements.earth ? 1 : 0;
      elements += card.powerElements.plant ? 1 : 0;
      elements += card.powerElements.animal ? 1 : 0;

      let energy = [];
      energy = card.cost;

      let tags = [];
      tags.push(card.speed.charAt(0).toUpperCase() + card.speed.slice(1));
      tags.push("Unique");

      let thresholdText;
      let thresholds = [];
      // let thresholdsOLD = [];
      if (card.hasThreshold && card.thresholdCondition.length > 0) {
        thresholdText =
          'function onLoad(saved_data)\n    if saved_data ~= "" then\n        local loaded_data = JSON.decode(saved_data)\n        self.setTable("thresholds", loaded_data.thresholds)\n    end\nend\n-- card loading end';
        //"{\"thresholds\": [{\"elements\": \"00030000\", \"position\": {\"x\": 0.07, \"y\": 0, \"z\": 1.09}}]}"
        const thresholdNode = cardTemplate.getElementsByTagName("threshold-condition")[0];

        let icons = Array.from(thresholdNode.getElementsByTagName("icon"));
        let elementNums = thresholdNode.innerHTML
          .split("<icon")
          .map((x) => (isNaN(x) ? x.split("icon>")[1] : x));

        let elementCounts = [0, 0, 0, 0, 0, 0, 0, 0];
        icons.forEach((icon, i) => {
          if (icon.classList.contains("sun")) {
            elementCounts[0] = elementNums[i];
          } else if (icon.classList.contains("moon")) {
            elementCounts[1] = elementNums[i];
          } else if (icon.classList.contains("fire")) {
            elementCounts[2] = elementNums[i];
          } else if (icon.classList.contains("air")) {
            elementCounts[3] = elementNums[i];
          } else if (icon.classList.contains("water")) {
            elementCounts[4] = elementNums[i];
          } else if (icon.classList.contains("earth")) {
            elementCounts[5] = elementNums[i];
          } else if (icon.classList.contains("plant")) {
            elementCounts[6] = elementNums[i];
          } else if (icon.classList.contains("animal")) {
            elementCounts[7] = elementNums[i];
          }
        });
        console.log(elementCounts);
      } else {
        // No Threshold
        thresholdText = "";
      }
      thresholds = getThresholdTTSJSON(
        cardTemplate,
        cardTemplate.getElementsByTagName("threshold-condition")
      );
      thresholds = JSON.stringify({ thresholds });
      // console.log(thresholdsOLD);
      console.log(thresholds);

      let powerCardJson = jsone(powerCardsJsonTemplate, {
        guid: card.name.replaceAll(" ", "_"),
        cardName: card.name,
        elements,
        energy,
        tags,
        thresholdText,
        thresholds,
      });
      powerCardsJson.push(powerCardJson);
    });
    let ttsSave = createTTSSave(powerCardsJson);
    return ttsSave;
  };

  async function downloadTTSJSON() {
    let ttsSave = packagePowersTTSforExport();
    let saveName = "export";
    if (powerCards.spiritName) {
      saveName = powerCards.spiritName;
    }
    const jsonFileName = saveName.replaceAll(" ", "_") + "_cards_TTS.json";
    downloadString(ttsSaveMIMEType, ttsSave, jsonFileName);
  }

  const openEditorHeading = (e) => {
    console.log(e.target.tagName);
    console.log(e.target.id);
    console.log(e.target);
    console.log(e);
    let outcome;
    let regFindNumbers = /^\d+|\d+\b|\d+(?=\w)/g;
    let numMatches = e.target.id.match(regFindNumbers);
    let card = powerCards.cards[numMatches[0]];
    // e.stopPropagation(); // we stop the event from propegating up to 'board', which would cause this to trigger twice
    outcome = !card.isVisible;
    hideAll();
    card.isVisible = outcome;
    powerCards = powerCards;
    let htmlCard = e.target;
    if (htmlCard.classList.contains("stack-view")) {
      htmlCard.classList.remove("stack-view");
    } else {
      htmlCard.classList.add("stack-view");
    }
  };

  function hideAll() {
    powerCards.cards.forEach((card) => (card.isVisible = false));
    powerCards.customIcons.isVisible = false;
  }

  async function loadExample(example) {
    await loadHTMLFromURL(example.url);
    hideAll();
  }

  function printToPDF(pageType, mode, gap) {
    const baseName = powerCards.spiritName
      ? powerCards.spiritName.replaceAll(" ", "_") + "_PowerCardSet"
      : "Custom_PowerCardSet";
    const suffix = { duplex: "", fronts: "_Fronts", backs: "_Backs", stacked: "_FrontsAboveBacks" }[
      mode
    ];
    const fileName = baseName + suffix + ".pdf";
    const elementNamesInIframe = [];
    for (let i = 0; i < powerCards.cards.length; i++) {
      elementNamesInIframe.push(`#card${i}`);
    }
    const backElement = powerCards.cardBackImage ? "#cardBack" : null;
    previewFrame.getCardSheetPDF(
      fileName,
      elementNamesInIframe,
      backElement,
      pageType,
      mode,
      undefined, // default card size
      undefined,
      gap
    );
  }

  function getFileName(powerCards) {
    let fileName = "";
    if (powerCards.spiritName) {
      fileName = powerCards.spiritName.replaceAll(" ", "_") + "_PowerCards.html";
    } else {
      fileName = "Custom_PowerCards.html";
    }
    return fileName;
  }

  function togglePrinterClean() {
    let previewFrame = document.getElementById("preview-iframe").contentWindow;
    let cards = Array.from(previewFrame.document.getElementsByTagName("card"));
    cards.forEach((card) => {
      card.classList.add("printer-clean");
    });
  }

  // Dev-only: lay a half-transparent greyscale reference image over the first card.
  let overlayImage;
  function addOverlay() {
    if (!overlayImage) return;
    let previewFrame = document.getElementById("preview-iframe").contentWindow;
    let firstCard = previewFrame.document.getElementsByTagName("card")[0];
    if (!firstCard) return;
    const overlay = previewFrame.document.createElement("dev-overlay");
    firstCard.appendChild(overlay);
    overlay.style.backgroundImage = `url('${overlayImage}')`;
  }

  function setStackView() {
    let previewFrame = document.getElementById("preview-iframe").contentWindow;
    let cardHolder = previewFrame.document.getElementsByTagName("cards")[0];
    // if (!cardHolder.classList.contains("enable-stack-view")) {
    cardHolder.classList.add("enable-stack-view");
    powerCards.stackView = true;
    // }
    let cards = Array.from(previewFrame.document.getElementsByTagName("card"));
    cards.forEach((card) => {
      if (!card.classList.contains("stack-view")) {
        card.classList.add("stack-view");
      }
    });
  }

  function unsetStackView() {
    let previewFrame = document.getElementById("preview-iframe").contentWindow;
    let cardHolder = previewFrame.document.getElementsByTagName("cards")[0];
    cardHolder.classList.remove("enable-stack-view");
    powerCards.stackView = false;
  }

  function setCardsPerRow(classCards) {
    let previewWrap = document.getElementById("power-cards-preview");
    if (previewWrap) {
      previewWrap.classList.remove("twoCard");
      previewWrap.classList.remove("threeCard");
      previewWrap.classList.remove("fourCard");
      previewWrap.classList.add(classCards);
    }
    powerCards.cardsPerRow = classCards;
  }
</script>

<div class="columns ml-4 mt-0 mb-1">
  <div class="column is-one-third pt-0">
    <PowerCard
      bind:powerCards
      {handPlace}
      exportSingleCard={exportSinglePowerCard}
      additivePowerLoad={additiveLoadExportFunction} />
    <div class="content mb-0 mt-2">Options</div>
    <CustomIcons customIcons={powerCards.customIcons} />
    <LanguageOptions bind:powerCards />
    <ReorderCards bind:powerCards />
    <CombinedTTS
      bind:combinedTTS
      bind:currentPage
      bind:emptyCombinedTTS
      bind:powerCards
      exportPowersTTS={packagePowersTTSforExport} />
  </div>
  <div class="column pt-0">
    <PreviewFrame
      id="power-cards-preview"
      bind:this={previewFrame}
      on:hot-reload={reloadPreview}
      clickFunction={() => openEditorHeading}>
      <svelte:fragment slot="head">
        <link href="/template/_global/css/global.css" rel="stylesheet" />
        <link href="/template/_global/css/card.css" rel="stylesheet" />
        <script type="text/javascript" src="/template/_global/js/common.js"></script>
        <script type="text/javascript" src="/template/_global/js/i18n/en.js"></script>
        <script type="text/javascript" src="/template/_global/js/i18n/fr.js"></script>
        <script type="text/javascript" src="/template/_global/js/i18n/de.js"></script>
        <script type="text/javascript" src="/template/_global/js/i18n/pl.js"></script>
        <script type="text/javascript" src="/template/_global/js/i18n/ar.js"></script>
        <script type="text/javascript" src="/template/_global/js/i18n/zh.js"></script>
        <script type="text/javascript" src="/template/_global/js/i18n/hu.js"></script>
        <script type="text/javascript" src="/template/_global/js/i18n/ko.js"></script>
        <script type="text/javascript" src="/template/_global/js/i18n/ja.js"></script>
        <script type="text/javascript" src="/template/_global/js/board_front.js"></script>
        <script type="text/javascript" src="/template/_global/js/card.js"></script>
      </svelte:fragment>
    </PreviewFrame>
    <div class="field has-addons mb-0 is-flex-wrap-wrap">
      <button class="button is-info js-modal-trigger mr-1 mt-1" on:click={exampleModal.open}>
        Examples
      </button>
      <InstructionsLink class="button is-info mt-1 mr-1" anchor="power-cards" />
      <LoadDropdown
        accept="text/html"
        class="button is-success mt-1 mr-1"
        savedKeys={["powerCards"]}
        loadObjectURL={loadHTMLFromURL}>
        Load
      </LoadDropdown>
      <SaveDropdown
        saveAction={() => generateHTML(powerCards)}
        fileName={getFileName(powerCards)}
        saveType="html"
        savedKeys={["powerCards"]} />
      <button class="button is-warning mt-1 mr-1" id="updateButton" on:click={reloadPreview}
        >Update Preview</button>
      <button class="button is-danger mt-1 mr-1" on:click={clearAllFields}>Clear All Fields</button>
    </div>
    <div class="field has-addons mb-0 is-flex-wrap-wrap">
      <button
        class="button is-success mt-1  mr-1"
        aria-haspopup="dialog"
        on:click={downloadImageClicked}>Download Image...</button>
      <button class="button is-success mt-1  mr-1" on:click={downloadTTSJSON}
        >Export TTS file</button>
      <button class="button is-success mt-1 mr-1" aria-haspopup="dialog" on:click={printModal.open}
        >Create PDF...</button>
    </div>
    <div class="field has-addons mb-0 is-flex-wrap-wrap">
      <button class="button is-warning mt-1 mr-1 is-small" on:click={togglePrinterClean}
        >Printer-Friendly</button>
      {#if !powerCards.stackView}
        <button class="button is-warning mt-1 mr-1 is-small" on:click={setStackView}
          >Enable Stack View</button>
      {:else}
        <button class="button is-warning mt-1 mr-1 is-small" on:click={unsetStackView}
          >Disable Stack View</button>
      {/if}
      <button
        class="button is-warning mt-1 mr-1 is-small"
        on:click={() => setCardsPerRow("twoCard")}>Cards Per Page: 2</button>
      <button
        class="button is-warning mt-1 mr-1 is-small"
        on:click={() => setCardsPerRow("threeCard")}>3</button>
      <button
        class="button is-warning mt-1 mr-1 is-small"
        on:click={() => setCardsPerRow("fourCard")}>4</button>
    </div>
    {#if dev}
      <div class="field has-addons mb-1 is-flex-wrap-wrap">
        <LoadButton
          accept="image/png, image/jpeg"
          class="button is-file-load is-small mt-1"
          loadDataURL={(url) => {
            overlayImage = url;
          }}>Load Overlay</LoadButton>
        <button class="button is-danger mt-1 mr-1" on:click={addOverlay}>Add Overlay</button>
      </div>
    {/if}
  </div>
</div>
<Examples bind:this={exampleModal} {loadExample} title="Load Examples" {examples} />
<DownloadImageModal bind:this={downloadImageModal} onDownload={screenshotSetUp} />
<PrintModal
  bind:this={printModal}
  onPrint={printToPDF}
  hasBacks={Boolean(powerCards.cardBackImage)} />
