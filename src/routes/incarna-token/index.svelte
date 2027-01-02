<script>
  import { onMount } from "svelte";

  import * as Lib from "../lib";
  import PreviewFrame from "$lib/preview-frame/index.svelte";
  import LoadDropdown from "$lib/load-dropdown.svelte";
  import SaveDropdown from "$lib/save-dropdown.svelte";

  import NameEffects from "./name-effects.svelte";
  import CustomIcons from "../custom-icons.svelte";
  import CombinedTTS from "../combined-tts-spirit-powers-export.svelte";
  import incarnaJsonTemplate from "./tts-incarna.json";
  import jsone from "json-e";
  import { createTTSSave } from "$lib/tts.js";

  export let incarnaToken;
  export let emptyIncarnaToken;
  export let combinedTTS;
  export let emptyCombinedTTS;
  export let currentPage;

  let previewFrame;

  async function loadHTMLFromURL(url) {
    url = new URL(url, document.baseURI);
    let loadedDocument = await Lib.loadHTML(url);
    readHTML(loadedDocument, url);
    reloadPreview();
  }

  const demoURL = "/template/MyCustomContent/MyIncarna/incarna.html";
  function onLoad() {
    if (incarnaToken.demoBoardWasLoaded === false) {
      loadHTMLFromURL(demoURL).then(() => {
        incarnaToken.demoBoardWasLoaded = true;
        emptyIncarnaToken.demoBoardWasLoaded = true;
      });
    } else {
      reloadPreview();
    }
  }
  onMount(onLoad);

  function reloadPreview() {
    console.log("Updating Preview (f=reloadPreview)");
    previewFrame.copyHTMLFrom(generateHTML(incarnaToken)).then(() => {
      previewFrame.startMain();
    });
  }

  function generateHTML(incarnaToken) {
    const fragment = new DocumentFragment();

    let incarnaTokenHTML = document.createElement("incarna");
    fragment.append(incarnaTokenHTML);

    //Generate HTML for Incarna
    if (incarnaToken.incarna.name) {
      incarnaTokenHTML.setAttribute("name", incarnaToken.incarna.name);
    }
    if (incarnaToken.incarna.icon) {
      incarnaTokenHTML.setAttribute(
        "icon",
        incarnaToken.incarna.icon.replace("{", "").replace("}", "")
      );
    }
    if (incarnaToken.incarna.token) {
      incarnaTokenHTML.setAttribute(
        "token",
        incarnaToken.incarna.token.replace("{", "").replace("}", "")
      );
    }
    if (incarnaToken.incarna.empowered) {
      incarnaTokenHTML.setAttribute("empowered", incarnaToken.incarna.empowered);
    }
    if (incarnaToken.incarna.empoweredOnlyToken) {
      incarnaTokenHTML.setAttribute(
        "empowered-only-token",
        incarnaToken.incarna.empoweredOnlyToken
      );
    }
    if (incarnaToken.incarna.empoweredToken) {
      incarnaTokenHTML.setAttribute(
        "empowered-token",
        incarnaToken.incarna.empoweredToken.replace("{", "").replace("}", "")
      );
    }
    if (incarnaToken.incarna.color) {
      incarnaTokenHTML.setAttribute("color", incarnaToken.incarna.color);
    }

    //Set Custom Icons
    let customIconText = Lib.getCustomIconHTML(incarnaToken.customIcons);
    const incarnaTokenStyle = document.createElement("style");
    fragment.prepend(incarnaTokenStyle);
    incarnaTokenStyle.textContent = customIconText;

    console.log("incarnaToken HTML generated");

    return fragment;
  }

  function readHTML(htmlElement) {
    //Reads the Template HTML file into the Form
    console.log("Loading incarna token into form (f=readHTML)");

    //Create a new blank JSON for the template data
    incarnaToken = JSON.parse(JSON.stringify(emptyIncarnaToken));

    const incarnaTokenHTML = htmlElement.querySelectorAll("incarna")[0];

    //Read Token HTML
    if (incarnaTokenHTML.getAttribute("name")) {
      incarnaToken.incarna.name = incarnaTokenHTML.getAttribute("name");
    }
    if (incarnaTokenHTML.getAttribute("icon")) {
      incarnaToken.incarna.icon = incarnaTokenHTML
        .getAttribute("icon")
        .replace("{", "")
        .replace("}", "");
      console.log(incarnaToken.incarna.icon);
    }
    if (incarnaTokenHTML.getAttribute("token")) {
      incarnaToken.incarna.token = incarnaTokenHTML
        .getAttribute("token")
        .replace("{", "")
        .replace("}", "");
      console.log(incarnaToken.incarna.token);
      incarnaToken.incarna.empoweredToken = incarnaToken.incarna.token;
    }
    if (incarnaTokenHTML.getAttribute("empowered")) {
      incarnaToken.incarna.empowered = incarnaTokenHTML.getAttribute("empowered") === "true";
    }
    if (incarnaTokenHTML.getAttribute("empowered-only-token")) {
      // incarnaToken.incarna.empoweredOnlyToken =
      //   incarnaTokenHTML.getAttribute("empowered-only-token") === "true";
      incarnaToken.incarna.token = "";
    }
    if (incarnaTokenHTML.getAttribute("empowered-token")) {
      incarnaToken.incarna.empoweredToken = incarnaTokenHTML
        .getAttribute("empowered-token")
        .replace("{", "")
        .replace("}", "");
      console.log(incarnaToken.incarna.empoweredToken);
    }

    if (incarnaTokenHTML.getAttribute("color")) {
      incarnaToken.incarna.color = incarnaTokenHTML.getAttribute("color");
    }

    //Custom Icons
    incarnaToken.customIcons = Lib.loadCustomIconsFromHTML(
      htmlElement,
      incarnaToken.customIcons,
      document.baseURI
    );

    console.log("incarnaToken HTML loaded into form");
    console.log(incarnaToken);
  }

  function clearAllFields() {
    if (window.confirm("Are you sure? This permanently clears all fields in Incarna.")) {
      incarnaToken = JSON.parse(JSON.stringify(emptyIncarnaToken));
      reloadPreview();
    }
  }

  function screenshotSetUp() {
    const fileNames = [incarnaToken.incarna.name.replaceAll(" ", "_") + "_incarnaToken.png"];
    const elementNamesInIframe = ["incarna-wrapper"];
    previewFrame.takeScreenshot(fileNames, elementNamesInIframe);
  }

  // Each side as its own image, cut to the token's shape. The preview holds
  // two tokens: a copy that is never empowered and one in the
  // state chosen in the form. Unempowered, the two are the same picture, so
  // only one is downloaded.
  function screenshotSides() {
    const name = incarnaToken.incarna.name.replaceAll(" ", "_");
    if (incarnaToken.incarna.empowered) {
      previewFrame.takeScreenshot(
        [name + "_incarnaToken_unempowered.png", name + "_incarnaToken_empowered.png"],
        ["incarna.clone", "incarna:not(.clone)"]
      );
    } else {
      previewFrame.takeScreenshot([name + "_incarnaToken_unempowered.png"], ["incarna.clone"]);
    }
  }

  function printToPDF(pageType = "letter") {
    const fileName = incarnaToken.incarna.name.replaceAll(" ", "_") + "_incarnaToken.pdf";
    const elementNamesInIframe = ["incarna-wrapper"];
    previewFrame.getPDF(fileName, elementNamesInIframe, pageType, 2, 2);
  }

  function printToPDFLetter() {
    printToPDF("letter");
  }

  function printToPDFA4() {
    printToPDF("a4");
  }

  const packageIncarnaTTSforExport = () => {
    let incarnaJson = jsone(incarnaJsonTemplate, {
      guid: incarnaToken.incarna.name.replaceAll(" ", "_"),
      spiritName: incarnaToken.incarna.name,
    });
    let ttsSave = createTTSSave([incarnaJson]);

    return ttsSave;
  };

  // async function downloadTTSJSON() {
  //   let ttsSave = packageIncarnaTTSforExport();
  //   const jsonFileName = incarnaToken.incarna.name.replaceAll(" ", "_") + "_TTS.json";
  //   downloadString(ttsSaveMIMEType, ttsSave, jsonFileName);
  // }

  // async function loadExample(example) {
  //   await loadHTMLFromURL(example.url);
  //   hideAll();
  // }

  // function hideAll() {
  //   incarnaToken.incarna.isVisible = false;
  //   customIcons.isVisible = false;
  // }
</script>

<div class="columns ml-4 mt-0 mb-1">
  <div class="column is-one-third pt-0">
    <NameEffects bind:incarnaToken />
    <div class="content mb-0 mt-2">Options</div>
    <CustomIcons customIcons={incarnaToken.customIcons} />
    <CombinedTTS
      bind:combinedTTS
      bind:currentPage
      bind:emptyCombinedTTS
      exportIncarnaTTS={packageIncarnaTTSforExport} />
  </div>
  <div class="column pt-0">
    <PreviewFrame id="incarna-preview" bind:this={previewFrame} on:hot-reload={reloadPreview}>
      <svelte:fragment slot="head">
        <link href="/template/_global/css/global.css" rel="stylesheet" />
        <link href="/template/_global/css/incarna.css" rel="stylesheet" />
        <script type="text/javascript" src="/template/_global/js/common.js"></script>
        <script type="text/javascript" src="/template/_global/js/incarna.js" defer></script>
      </svelte:fragment>
    </PreviewFrame>

    <div class="field has-addons mb-2 is-flex-wrap-wrap">
      <!-- <button class="button is-info js-modal-trigger mr-1" on:click={exampleModal.open}>
        Examples
      </button> -->
      <LoadDropdown
        accept="text/html"
        class="button is-success mt-1 mr-1"
        savedKeys={["incarnaToken"]}
        loadObjectURL={loadHTMLFromURL}>
        Load
      </LoadDropdown>
      <SaveDropdown
        saveAction={() => generateHTML(incarnaToken)}
        fileName={`${incarnaToken.incarna.name.replaceAll(" ", "_")}_incarnaToken.html`}
        saveType="html"
        savedKeys={["incarnaToken"]} />
      <div class="dropdown is-hoverable is-up">
        <div class="dropdown-trigger">
          <button
            class="button mt-1 mr-1 is-success"
            aria-haspopup="true"
            aria-controls="incarna-image-menu">
            <span>Download Image...</span>
          </button>
        </div>
        <div class="dropdown-menu" id="incarna-image-menu" role="menu">
          <div class="dropdown-content">
            <button class="button is-success mr-1 dropdown-item" on:click={screenshotSides}
              >{incarnaToken.incarna.empowered
                ? "Unempowered and Empowered"
                : "Unempowered only"}</button>
            <button class="button is-success mt-1 mr-1 dropdown-item" on:click={screenshotSetUp}
              >for TTS</button>
          </div>
        </div>
      </div>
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
      <button class="button is-warning mt-1 mr-1" id="updateButton" on:click={reloadPreview}
        >Update Preview</button>
      <button class="button is-warning mt-1 mr-1" on:click={previewFrame.toggleSize}
        >Toggle Zoom</button>
      <button class="button is-danger mt-1 mr-1" on:click={clearAllFields}>Clear All Fields</button>
    </div>
  </div>
</div>
