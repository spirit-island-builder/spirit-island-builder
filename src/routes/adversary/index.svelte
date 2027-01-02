<script>
  import { onMount } from "svelte";

  import * as Lib from "../lib";
  import { dev } from "$app/environment";
  import PreviewFrame from "$lib/preview-frame/index.svelte";
  import LoadButton from "$lib/load-button.svelte";
  import LoadDropdown from "$lib/load-dropdown.svelte";
  import SaveDropdown from "$lib/save-dropdown.svelte";
  import examples from "./examples.json";
  import NameLossAndEscalation from "./name-loss-escalation.svelte";
  import AdversaryLevels from "./adversary-levels.svelte";
  import BackSide from "./back-side.svelte";
  import CustomIcons from "../custom-icons.svelte";
  import InstructionsLink from "$lib/instructions/link.svelte";
  import LanguageOptions from "./language-options.svelte";
  import Examples from "$lib/example-modal.svelte";

  export let adversary;
  export let emptyAdversary;

  let exampleModal;
  let previewFrame;

  async function loadHTMLFromURL(url) {
    url = new URL(url, document.baseURI);
    let loadedDocument = await Lib.loadHTML(url);
    readHTML(loadedDocument, url);
    reloadPreview();
  }

  function hideAll() {
    adversary.nameLossEscalation.isVisible = false;
    adversary.levelSummary.isVisible = false;
    adversary.back.isVisible = false;
    adversary.customIcons.isVisible = false;
    adversary.languageOptions.isVisible = false;
  }

  const demoURL = "/template/MyCustomContent/MyAdversary/THE_IBERIAN_UNION_Adversary.html";
  function onLoad() {
    if (adversary.demoBoardWasLoaded === false) {
      loadHTMLFromURL(demoURL).then(() => {
        adversary.demoBoardWasLoaded = true;
        emptyAdversary.demoBoardWasLoaded = true;
      });
    } else {
      reloadPreview();
    }
  }
  onMount(onLoad);

  const openEditorHeading = (e) => {
    let outcome;
    console.log("openeditorheading: " + e.target.tagName);
    e.stopPropagation(); // we stop the event from propegating up to 'board', which would cause this to trigger twice
    if (e.target.tagName === "ADVERSARY-LEVELS") {
      outcome = !adversary.levelSummary.isVisible;
      hideAll();
      adversary.levelSummary.isVisible = outcome;
    }
    if (e.target.tagName === "TOP-INFO") {
      outcome = !adversary.nameLossEscalation.isVisible;
      hideAll();
      adversary.nameLossEscalation.isVisible = outcome;
    }
    if (e.target.tagName === "ADVERSARY-TITLE") {
      outcome = !adversary.nameLossEscalation.isVisible;
      hideAll();
      adversary.nameLossEscalation.isVisible = outcome;
    }
    if (e.target.tagName === "ADVERSARY-BACK") {
      outcome = !adversary.back.isVisible;
      hideAll();
      adversary.back.isVisible = outcome;
    }
  };

  function reloadPreview() {
    console.log("Updating Preview Adversary (f=generateHTML)");
    previewFrame.copyHTMLFrom(generateHTML(adversary)).then(() => {
      previewFrame.startMain();
    });
  }

  function generateHTML(adversary) {
    const fragment = new DocumentFragment();

    //Set Adversary Name, Diffuclty and Flag Image
    const adversaryHeader = document.createElement("quick-adversary");
    adversaryHeader.setAttribute("name", adversary.nameLossEscalation.name);
    adversaryHeader.setAttribute("base-difficulty", adversary.nameLossEscalation.baseDif);
    adversaryHeader.setAttribute("flag-image", adversary.nameLossEscalation.flagImg);
    fragment.append(adversaryHeader);

    //Set Loss Condition
    const lossConditionHeader = document.createElement("loss-condition");
    lossConditionHeader.setAttribute("name", adversary.nameLossEscalation.lossCondition.name);
    lossConditionHeader.setAttribute("rules", adversary.nameLossEscalation.lossCondition.effect);
    if (adversary.nameLossEscalation.lossCondition.alternate) {
      lossConditionHeader.setAttribute(
        "alternate",
        adversary.nameLossEscalation.lossCondition.alternate
      );
    }
    adversaryHeader.append(lossConditionHeader);

    //Set Escalation
    const escalationHeader = document.createElement("escalation-effect");
    escalationHeader.setAttribute("name", adversary.nameLossEscalation.escalation.name);
    escalationHeader.setAttribute("rules", adversary.nameLossEscalation.escalation.effect);
    adversaryHeader.append(escalationHeader);

    //Set Levels
    adversary.levelSummary.levels.forEach((level, i) => {
      let HTMLlevel = document.createElement("level-" + (i + 1));
      HTMLlevel.setAttribute("name", level.name);
      HTMLlevel.setAttribute("difficulty", level.difficulty);
      HTMLlevel.setAttribute("fear-cards", level.fearCards);
      HTMLlevel.setAttribute("rules", level.effect);
      if (level.hasRule2) {
        HTMLlevel.setAttribute("name2", level.name2);
        HTMLlevel.setAttribute("rules2", level.effect2);
      }
      adversaryHeader.append(HTMLlevel);
    });

    //Set Back Side
    if (adversary.back.hasBack) {
      const adversaryBack = document.createElement("adversary-back");
      adversaryBack.setAttribute("src", adversary.back.image);
      fragment.append(adversaryBack);
    }

    //Set Custom Icons
    let customIconText = Lib.getCustomIconHTML(adversary.customIcons);
    const adversaryStyle = document.createElement("style");
    fragment.prepend(adversaryStyle);
    adversaryStyle.textContent = customIconText;

    // Set language
    if (adversary.language) {
      adversaryHeader.setAttribute("lang", adversary.language);
    } else {
      adversaryHeader.setAttribute("lang", "en");
    }

    return fragment;
  }

  function readHTML(htmlElement, baseURI) {
    console.log("Loading adversary into form (f=readHTML)");
    //Reads the Template HTML file into the Form
    //Load Adversary Name, Base Difficulty and Flag Image
    adversary = JSON.parse(JSON.stringify(emptyAdversary));

    const adversaryHeader = htmlElement.querySelectorAll("quick-adversary")[0];
    adversary.nameLossEscalation.name = adversaryHeader.getAttribute("name");
    adversary.nameLossEscalation.baseDif = adversaryHeader.getAttribute("base-difficulty");
    adversary.nameLossEscalation.flagImg = Lib.maybeResolveURL(
      adversaryHeader.getAttribute("flag-image"),
      baseURI
    );

    //Load Loss Condition
    const lossConditionHeader = htmlElement.querySelectorAll("loss-condition")[0];
    adversary.nameLossEscalation.lossCondition.name = lossConditionHeader.getAttribute("name");
    adversary.nameLossEscalation.lossCondition.effect = lossConditionHeader.getAttribute("rules");
    adversary.nameLossEscalation.lossCondition.alternate = lossConditionHeader.getAttribute(
      "alternate"
    )
      ? true
      : false;

    //Load Escalation
    const escalationHeader = htmlElement.querySelectorAll("escalation-effect")[0];
    adversary.nameLossEscalation.escalation.name = escalationHeader.getAttribute("name");
    adversary.nameLossEscalation.escalation.effect = escalationHeader.getAttribute("rules");

    //Load Levels
    for (let i = 0; i < 6; i++) {
      let HTMLLevel = htmlElement.querySelectorAll("level-" + (i + 1))[0];
      adversary.levelSummary.levels[i].name = HTMLLevel.getAttribute("name");
      adversary.levelSummary.levels[i].difficulty = HTMLLevel.getAttribute("difficulty");
      adversary.levelSummary.levels[i].fearCards = HTMLLevel.getAttribute("fear-cards");
      adversary.levelSummary.levels[i].effect = HTMLLevel.getAttribute("rules");
      adversary.levelSummary.levels[i].name2 = HTMLLevel.getAttribute("name2");
      adversary.levelSummary.levels[i].effect2 = HTMLLevel.getAttribute("rules2");
      if (HTMLLevel.getAttribute("name2")) {
        adversary.levelSummary.levels[i].hasRule2 = true;
      }
    }

    //Load Back Side
    const adversaryBack = htmlElement.querySelectorAll("adversary-back")[0];
    if (adversaryBack) {
      adversary.back.hasBack = true;
      adversary.back.image = Lib.maybeResolveURL(adversaryBack.getAttribute("src"), baseURI);
    }

    //Custom Icons
    adversary.customIcons = Lib.loadCustomIconsFromHTML(
      htmlElement,
      adversary.customIcons,
      document.baseURI
    );

    //Language
    if (adversaryHeader.getAttribute("lang")) {
      adversary.language = adversaryHeader.getAttribute("lang");
    }
  }

  function clearAllFields() {
    if (window.confirm("Are you sure? This permanently clears all fields in Adversary.")) {
      adversary = JSON.parse(JSON.stringify(emptyAdversary));
      reloadPreview();
    }
  }

  function screenshotSetUp() {
    const baseName = adversary.nameLossEscalation.name.replaceAll(" ", "_");
    const fileNames = [baseName + "_Adversary.png"];
    const elementNamesInIframe = ["adversary"];
    if (adversary.back.hasBack) {
      fileNames.push(baseName + "_AdversaryBack.png");
      elementNamesInIframe.push("adversary-back");
    }
    previewFrame.takeScreenshot(fileNames, elementNamesInIframe);
  }

  async function loadExample(example) {
    await loadHTMLFromURL(example.url);
    hideAll();
  }

  let overlayImage;
  function addOverlay() {
    let previewFrame = document.getElementById("preview-iframe").contentWindow;
    let eventCardDOM = previewFrame.document.getElementsByTagName("adversary")[0];
    const overlay = previewFrame.document.createElement("dev-overlay");
    eventCardDOM.appendChild(overlay);
    overlay.style.backgroundImage = `url('${overlayImage}')`;
  }

  function printToPDF(pageType = "letter") {
    const fileName = adversary.nameLossEscalation.name.replaceAll(" ", "_") + "_Adversary.pdf";
    if (adversary.back.hasBack) {
      // Front on page 1, back on page 2, both centered so they line up when
      // the sheet is printed on both sides.
      previewFrame.getPDF(fileName, ["adversary", "adversary-back"], pageType, 6, 4, "pair");
      return;
    }
    const elementNamesInIframe = ["adversary"];
    previewFrame.getPDF(fileName, elementNamesInIframe, pageType, 6, 4);
  }

  function printToPDFLetter() {
    printToPDF("letter");
  }

  function printToPDFA4() {
    printToPDF("a4");
  }

  function togglePrinterClean() {
    let previewFrame = document.getElementById("preview-iframe").contentWindow;
    let spiritBoard = previewFrame.document.getElementsByTagName("adversary")[0];
    spiritBoard.classList.add("printer-clean");
  }

  function devExportLayoutToSI() {
    function extractAdversaryLayout() {
      let previewFrame = document.getElementById("preview-iframe").contentWindow;
      const adversaryHTML = previewFrame.document.getElementsByTagName("adversary")[0];
      if (!adversaryHTML) {
        console.error("No <adversaryHTML> element found");
        return null;
      }

      const boardRect = adversaryHTML.getBoundingClientRect();
      const W = boardRect.width;
      const H = boardRect.height;

      function region(el, id) {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const x = r.left - boardRect.left;
        const y = r.top - boardRect.top;
        return {
          id,
          xPct: +((x / W) * 100).toFixed(3),
          yPct: +((y / H) * 100).toFixed(3),
          wPct: +((r.width / W) * 100).toFixed(3),
          hPct: +((r.height / H) * 100).toFixed(3),
        };
      }

      const result = {
        adversaryName: `${adversary.nameLossEscalation.name}`,
        imageWidth: Math.round(W),
        imageHeight: Math.round(H),
        levels: [],
      };

      // levels and their individual action cells
      adversaryHTML.querySelectorAll("level").forEach((level, li) => {
        result.levels.push(region(level, `level${li + 1}`));
      });

      return result;
    }
    console.log("we are here");
    const layout = extractAdversaryLayout();
    console.log(JSON.stringify(layout, null, 2));
    try {
      // copy(JSON.stringify(layout, null, 2));
      console.log("Copied to clipboard!");
      return JSON.stringify(layout, null, 2);
    } catch (e) {
      console.log("error in json export");
    }
  }
</script>

<div class="columns ml-4 mt-0 mb-1">
  <div class="column is-one-third pt-0">
    <NameLossAndEscalation bind:adversary />
    <AdversaryLevels bind:adversary />
    <BackSide bind:adversary />
    <div class="content mb-0 mt-2">Options</div>
    <CustomIcons customIcons={adversary.customIcons} />
    <LanguageOptions bind:adversary />
  </div>
  <div class="column pt-0">
    <PreviewFrame
      id="adversary-preview"
      class={adversary.back.hasBack ? "with-back" : ""}
      bind:this={previewFrame}
      clickFunction={() => openEditorHeading}
      on:hot-reload={reloadPreview}>
      <svelte:fragment slot="head">
        <link href="/template/_global/css/global.css" rel="stylesheet" />
        <link href="/template/_global/css/adversary.css" rel="stylesheet" />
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
        <script type="text/javascript" src="/template/_global/js/adversary.js"></script>
      </svelte:fragment>
    </PreviewFrame>
    <div class="field has-addons mb-0 is-flex-wrap-wrap">
      <button class="button is-info js-modal-trigger mr-1 mt-1" on:click={exampleModal.open}>
        Examples
      </button>
      <InstructionsLink class="button mt-1 is-info mr-1" anchor="adversary" />
      <LoadDropdown
        accept="text/html"
        class="button is-success mt-1 mr-1"
        savedKeys={["adversary"]}
        loadObjectURL={loadHTMLFromURL}>
        Load
      </LoadDropdown>
      <SaveDropdown
        saveAction={() => generateHTML(adversary)}
        fileName={`${adversary.nameLossEscalation.name.replaceAll(" ", "_")}_Adversary.html`}
        saveType="html"
        savedKeys={["adversary"]} />
      <button class="button is-warning mt-1 mr-1" id="updateButton" on:click={reloadPreview}
        >Update Preview</button>
      <button class="button is-warning mt-1 mr-1" on:click={previewFrame.toggleSize}
        >Toggle Zoom</button>
      <button class="button is-danger mt-1 mr-1" on:click={clearAllFields}>Clear All Fields</button>
    </div>
    <div class="field has-addons mb-0 is-flex-wrap-wrap">
      <button class="button is-success mt-1 mr-1" on:click={screenshotSetUp}>Download Image</button>
      <div class="dropdown is-hoverable is-up">
        <div class="dropdown-trigger">
          <button
            class="button mt-1 mr-1 is-success"
            aria-haspopup="true"
            aria-controls="dropdown-menu4">
            <span>Create PDF...</span>
          </button>
        </div>
        <div class="dropdown-menu" id="dropdown-menu4" role="menu">
          <div class="dropdown-content">
            <button class="button is-success mr-1 dropdown-item" on:click={printToPDFLetter}
              >Letter size</button>
            <button class="button is-success mt-1 mr-1 dropdown-item" on:click={printToPDFA4}
              >A4 size</button>
          </div>
        </div>
      </div>
      <button class="button is-warning mt-1 mr-1 is-small" on:click={togglePrinterClean}
        >Printer-Friendly</button>
    </div>
    <div class="field has-addons mt-1 mb-0 is-flex-wrap-wrap">
      {#if dev}
        <LoadButton
          accept="image/png, image/jpeg"
          class="button is-file-load is-small"
          loadDataURL={(url) => {
            overlayImage = url;
          }}>Load Overlay</LoadButton>
        <button class="button is-danger mr-1" on:click={addOverlay}>Add Overlay</button>
        <SaveDropdown
          saveAction={devExportLayoutToSI}
          fileName={`${adversary.nameLossEscalation.name
            .toLowerCase()
            .replaceAll(" ", "_")}-layout.json`}
          saveType="string"
          mimeType="application/json;charset=utf-8" />
      {/if}
    </div>
  </div>
</div>
<Examples
  bind:this={exampleModal}
  {loadExample}
  title="Load Examples & Official Adversaries"
  {examples} />
