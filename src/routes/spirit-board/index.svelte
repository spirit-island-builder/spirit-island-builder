<script>
  import { onMount } from "svelte";
  import jsone from "json-e";
  import { dev } from "$app/environment";

  import * as Lib from "../lib";
  import { downloadString } from "$lib/download";
  import PreviewFrame from "$lib/preview-frame/index.svelte";
  import Examples from "$lib/example-modal.svelte";
  import LoadButton from "$lib/load-button.svelte";

  import NameAndArt from "./name-and-art.svelte";
  import SpecialRules from "./special-rules.svelte";
  import Growth from "./growth.svelte";
  import { cellWidthsToSave, parseCellWidths } from "./growth-widths";
  import PresenceTracks from "./presence-tracks.svelte";
  import { parseBannerLinks, formatBannerLinks, parseBannerNoEdge } from "./track-banner-links";
  import { deriveTrackBannerMode, trackBannersToSave } from "./track-banner-mode";
  import InnatePowers from "./innate-powers.svelte";
  import ArtOverlays from "./art-overlays.svelte";
  import LanguageOptions from "./language-options.svelte";
  import CustomIcons from "../custom-icons.svelte";
  import CombinedTTS from "../combined-tts-spirit-powers-export.svelte";

  import { createTTSSave, toFixedNumber, ttsSaveMIMEType, getThresholdTTSJSON } from "$lib/tts.js";

  import examples from "./examples.json";
  import spiritBoardJsonTemplate from "./tts-spirit-board.json";
  import InstructionsLink from "$lib/instructions/link.svelte";
  import LoadDropdown from "$lib/load-dropdown.svelte";
  import SaveDropdown from "$lib/save-dropdown.svelte";
  import DownloadImageModal from "./download-image-modal.svelte";

  export let spiritBoard;
  export let emptySpiritBoard;
  export let combinedTTS;
  export let emptyCombinedTTS;
  export let currentPage;

  function clearAllFields() {
    if (
      window.confirm("Are you sure? This permanently clears all fields in Spirit Board Play Side.")
    ) {
      spiritBoard = JSON.parse(JSON.stringify(emptySpiritBoard));
      reloadPreview();
    }
  }

  function hideAll() {
    spiritBoard.nameAndArt.isVisible = false;
    spiritBoard.specialRules.isVisible = false;
    spiritBoard.growth.isVisible = false;
    spiritBoard.presenceTrack.isVisible = false;
    spiritBoard.innatePowers.isVisible = false;
    spiritBoard.customIcons.isVisible = false;
    combinedTTS.isVisible = false;
  }

  const openEditorHeading = (e) => {
    let outcome;
    e.stopPropagation(); // we stop the event from propegating up to 'board', which would cause this to trigger twice
    if (e.target.tagName === "SPECIAL-RULES-CONTAINER") {
      outcome = !spiritBoard.specialRules.isVisible;
      hideAll();
      spiritBoard.specialRules.isVisible = outcome;
    }
    if (e.target.tagName === "PRESENCE-TRACKS") {
      outcome = !spiritBoard.presenceTrack.isVisible;
      hideAll();
      spiritBoard.presenceTrack.isVisible = outcome;
    }
    if (e.target.tagName === "GROWTH") {
      outcome = !spiritBoard.growth.isVisible;
      hideAll();
      spiritBoard.growth.isVisible = outcome;
    }
    if (e.target.tagName === "INNATE-POWERS") {
      outcome = !spiritBoard.innatePowers.isVisible;
      hideAll();
      spiritBoard.innatePowers.isVisible = outcome;
    }
    if (e.target.tagName === "SPIRIT-IMAGE" || e.target.tagName === "SPIRIT-NAME-TEXT") {
      outcome = !spiritBoard.nameAndArt.isVisible;
      hideAll();
      spiritBoard.nameAndArt.isVisible = outcome;
    }
  };

  let previewFrame;
  // Counts finished renders, for form sections that read the rendered board.
  let previewRenders = 0;
  let exampleModal;
  let downloadImageModal;

  async function loadHTMLFromURL(url) {
    url = new URL(url, document.baseURI);
    let loadedDocument = await Lib.loadHTML(url);
    readHTML(loadedDocument, url);
    reloadPreview();
  }

  const demoURL = "/template/MyCustomContent/MySpirit/OFFICIAL_Volcano Looming High.html";
  function onLoad() {
    if (spiritBoard.demoBoardWasLoaded === false) {
      loadHTMLFromURL(demoURL).then(() => {
        spiritBoard.demoBoardWasLoaded = true;
        emptySpiritBoard.demoBoardWasLoaded = true;
      });
    } else {
      reloadPreview();
    }
  }
  onMount(onLoad);

  function generateHTML(spiritBoard) {
    const fragment = new DocumentFragment();

    const board = document.createElement("board");
    fragment.append(board);
    board.setAttribute("spirit-image", spiritBoard.nameAndArt.artPath);
    board.setAttribute("spirit-image-scale", spiritBoard.nameAndArt.artScale);
    // Offsets are only written when set, so untouched boards save as before.
    if (parseFloat(spiritBoard.nameAndArt.artX)) {
      board.setAttribute("spirit-image-x", spiritBoard.nameAndArt.artX);
    }
    if (parseFloat(spiritBoard.nameAndArt.artY)) {
      board.setAttribute("spirit-image-y", spiritBoard.nameAndArt.artY);
    }
    board.setAttribute("spirit-border", spiritBoard.nameAndArt.bannerPath);
    // Written only when set: without it the name banner is its usual height.
    if (spiritBoard.nameAndArt.bannerScale) {
      board.setAttribute("spirit-border-scale", spiritBoard.nameAndArt.bannerScale);
    }
    board.setAttribute("clickable-GUI", spiritBoard.isClickable);

    if (spiritBoard.nameAndArt.language) {
      board.setAttribute("lang", spiritBoard.nameAndArt.language);
    } else {
      board.setAttribute("lang", "en");
    }

    //Set Spirit Name and Image
    const spiritName = document.createElement("spirit-name");
    if (spiritName) {
      spiritName.textContent = spiritBoard.nameAndArt.name;
    }
    board.appendChild(spiritName);

    const artistName = document.createElement("artist-name");
    artistName.textContent = spiritBoard.nameAndArt.artistCredit;
    board.appendChild(artistName);

    if (spiritBoard.nameAndArt.starlight) {
      board.setAttribute("starlight", spiritBoard.nameAndArt.starlight);
    }

    if (spiritBoard.nameAndArt.rumu) {
      board.setAttribute("rumu", spiritBoard.nameAndArt.rumu);
    }

    if (spiritBoard.nameAndArt.flipboard) {
      board.setAttribute("flipboard", spiritBoard.nameAndArt.flipboard);
    }

    //Set Special Rules
    const specialRulesContainer = document.createElement("special-rules-container");
    board.appendChild(specialRulesContainer);

    let specialRulesHeader = document.createElement("section-title");

    specialRulesHeader.textContent = "SPECIAL RULES";
    specialRulesContainer.appendChild(specialRulesHeader);
    spiritBoard.specialRules.rules.forEach((rule) => {
      let newRuleName = document.createElement("special-rules-subtitle");
      newRuleName.textContent = rule.name;
      let newRuleEffect = document.createElement("special-rule");
      newRuleEffect.innerHTML = rule.effect;
      specialRulesContainer.appendChild(newRuleName);
      specialRulesContainer.appendChild(newRuleEffect);
    });
    if (spiritBoard.specialRules.customHeading) {
      console.log("Custom Special Rule Heading detected");
      specialRulesContainer.setAttribute("customname", spiritBoard.specialRules.customHeading);
    }

    const right = document.createElement("right");
    board.appendChild(right);

    //Set Growth
    const growthContainer = document.createElement("growth");
    right.appendChild(growthContainer);
    if (!spiritBoard.growth.useGrowthSets) {
      growthContainer.setAttribute("title", `Growth (${spiritBoard.growth.directions})`);
    } else {
      growthContainer.setAttribute("title", `Growth`);
    }

    spiritBoard.growth.growthSets.forEach((growthSet, i) => {
      let containerLayer;
      let newSubgroup;
      if (spiritBoard.growth.growthSets.length > 1) {
        newSubgroup = document.createElement("sub-growth");
        newSubgroup.setAttribute("title", `${growthSet.choiceText}`);
        if (i < spiritBoard.growth.growthSets.length - 1) {
          newSubgroup.setAttribute("bordered", "");
        }
        containerLayer = newSubgroup;
      } else {
        containerLayer = growthContainer;
      }
      growthSet.growthGroups.forEach((growthGroup) => {
        let growthGroupOutput = document.createElement("growth-group");

        //Cost
        if (growthGroup.hasCost) {
          growthGroupOutput.setAttribute("cost", growthGroup.cost);
        }
        //Tint
        if (growthGroup.hasTint) {
          growthGroupOutput.setAttribute("tint", growthGroup.tint);
        }
        //Title
        if (growthGroup.hasTitle) {
          growthGroupOutput.setAttribute("special-title", growthGroup.title);
        }
        //Title-left
        if (growthGroup.hasTitleLeft) {
          growthGroupOutput.setAttribute("special-title-left", true);
        }
        //New Row
        if (growthGroup.newRow) {
          growthGroupOutput.setAttribute("new-row", true);
        }
        //Values
        let values = "";
        growthGroup.growthActions.forEach((growthAction) => {
          values += growthAction.effect + ";";
        });
        growthGroupOutput.setAttribute("values", values.slice(0, -1)); //slice removes last semicolon

        containerLayer.appendChild(growthGroupOutput);
      });

      if (spiritBoard.growth.growthSets.length > 1) {
        //Add growth set to the growth if using sets
        growthContainer.appendChild(newSubgroup);
      }
    });
    if (spiritBoard.growth.customHeading) {
      console.log("Custom Growth Heading detected");
      growthContainer.setAttribute("customname", spiritBoard.growth.customHeading);
    }

    // Only when set by hand, and only while they fit the growth options.
    const cellWidths = cellWidthsToSave(spiritBoard);
    if (cellWidths) {
      growthContainer.setAttribute("cell-widths", cellWidths);
    }

    //Set Presence Tracks
    const presenceTrackContainer = document.createElement("presence-tracks");
    right.appendChild(presenceTrackContainer);
    if (spiritBoard.presenceTrack.note) {
      presenceTrackContainer.setAttribute("note", spiritBoard.presenceTrack.note);
    } else {
      if (presenceTrackContainer.getAttribute("note")) {
        presenceTrackContainer.removeAttribute("note");
      }
    }
    checkTracksForCommas(); //swap commas for semicolons

    // Only the track banner option in use is written (see track-banner-mode.js).
    const trackBanners = trackBannersToSave(spiritBoard);

    // The nodes a linked track banner connects (Finder, Serpent). Written only
    // when there are links: without the attribute the banners are straight.
    if (trackBanners.links.length) {
      presenceTrackContainer.setAttribute("banner-links", formatBannerLinks(trackBanners.links));
    }
    if (trackBanners.curved) {
      presenceTrackContainer.setAttribute("banner-curved", "true");
    }
    if (trackBanners.noEdge.length) {
      presenceTrackContainer.setAttribute("banner-no-edge", trackBanners.noEdge.join(" "));
    }

    // Banner attributes are written only when set: setAttribute would turn a
    // null into the string "null", which then reads back as an image path.
    const setBanner = (element, path, scaleV, scaleH) => {
      if (Lib.isMissingImageURL(path)) {
        return;
      }
      element.setAttribute("banner", path);
      if (scaleV) {
        element.setAttribute("banner-v-scale", scaleV);
      }
      if (scaleH) {
        element.setAttribute("banner-h-scale", scaleH);
      }
    };

    setBanner(
      presenceTrackContainer,
      trackBanners.combined.path,
      trackBanners.combined.scale,
      trackBanners.combined.scaleH
    );

    let energyTrack = document.createElement("energy-track");
    setBanner(energyTrack, trackBanners.energy.path, trackBanners.energy.scale);
    let energyValues = "";
    spiritBoard.presenceTrack.energyNodes.forEach((energyNode) => {
      energyValues += energyNode.effect + ",";
    });
    energyTrack.setAttribute("values", energyValues.slice(0, -1));
    presenceTrackContainer.appendChild(energyTrack);

    let playsTrack = document.createElement("card-play-track");
    setBanner(playsTrack, trackBanners.plays.path, trackBanners.plays.scale);
    let playsValues = "";
    spiritBoard.presenceTrack.playsNodes.forEach((playsNode) => {
      playsValues += playsNode.effect + ",";
    });
    playsTrack.setAttribute("values", playsValues.slice(0, -1));
    presenceTrackContainer.appendChild(playsTrack);

    if (spiritBoard.presenceTrack.customHeading) {
      console.log("Custom Presence Track Heading detected");
      presenceTrackContainer.setAttribute("customname", spiritBoard.presenceTrack.customHeading);
    }

    if (spiritBoard.presenceTrack.additionalTracks) {
      console.log("adding additional tracks ***");
      spiritBoard.presenceTrack.additionalTracks.forEach((additionalTrack) => {
        let additionalTrackHTML = document.createElement("additional-track");
        if (additionalTrack.bannerPath) {
          additionalTrackHTML.setAttribute("banner", additionalTrack.bannerPath);
        }
        if (additionalTrack.bannerScale) {
          additionalTrackHTML.setAttribute("banner-v-scale", additionalTrack.bannerScale);
        }
        let additionalValues = "";
        additionalTrack.additionalNodes.forEach((additionalNode) => {
          additionalValues += additionalNode.effect + ",";
        });
        additionalTrackHTML.setAttribute("values", additionalValues.slice(0, -1));
        presenceTrackContainer.appendChild(additionalTrackHTML);
        console.log(additionalTrackHTML);
      });
    }

    //Set Innate Powers
    const innatePowerContainer = document.createElement("innate-powers");
    right.appendChild(innatePowerContainer);

    spiritBoard.innatePowers.powers.forEach((power) => {
      let newInnatePower = document.createElement("quick-innate-power");
      newInnatePower.setAttribute("name", power.name);
      newInnatePower.setAttribute("speed", power.speed.toLowerCase());
      newInnatePower.setAttribute("range", power.range);
      newInnatePower.setAttribute("target", power.target);
      newInnatePower.setAttribute("target-title", power.targetTitle);
      if (power.note) {
        newInnatePower.setAttribute("note", power.note);
      } // may need to clear it?
      power.levels.forEach((level) => {
        let newLevel = document.createElement("level");
        newLevel.setAttribute("threshold", level.threshold);
        newLevel.innerHTML = level.effect;
        if (level.isLong) {
          newLevel.setAttribute("long", "");
        }
        newInnatePower.appendChild(newLevel);
      });
      innatePowerContainer.appendChild(newInnatePower);
    });

    if (spiritBoard.innatePowers.customHeading) {
      console.log("Custom Innate Power Heading detected");
      innatePowerContainer.setAttribute("customname", spiritBoard.innatePowers.customHeading);
    }

    //Set Custom Icons
    let customIconText = Lib.getCustomIconHTML(spiritBoard.customIcons);
    const spiritStyle = document.createElement("style");
    fragment.prepend(spiritStyle);
    spiritStyle.textContent = customIconText;

    //Add Custom Overlays
    spiritBoard.nameAndArt.overlayImages.forEach((image) => {
      let overlayImage = document.createElement("overlay-image");
      overlayImage.setAttribute("imgurl", image.name);
      overlayImage.setAttribute("imgx", image.x);
      overlayImage.setAttribute("imgy", image.y);
      overlayImage.setAttribute("imgwidth", image.w);
      overlayImage.setAttribute("imgheight", image.h);
      if (image.placement) {
        overlayImage.setAttribute("imgplacement", image.placement);
      }
      board.appendChild(overlayImage);
    });

    return fragment;
  }

  function checkTracksForCommas() {
    //The original template is inconsistent in its use of commas and semicolons. For Presence Tracks, commas are used to separate node values and therefore
    //semicolons are used to separate arguments, but intuitively it should be the opposite (and Growth is indeed the opposite). Since the user of the
    //form doesn't need to separate the node values, this will detect any 'erroneously' used commas and switch them to semicolons.
    spiritBoard.presenceTrack.playsNodes.forEach((playsNode) => {
      playsNode.effect = playsNode.effect.replace(",", ";");
    });
    spiritBoard.presenceTrack.energyNodes.forEach((energyNode) => {
      energyNode.effect = energyNode.effect.replace(",", ";");
    });
    spiritBoard = spiritBoard;
  }

  function readHTML(htmlElement, baseURI) {
    //Reads the Template HTML file into the Form
    //Load Spirit Name and Image
    spiritBoard = JSON.parse(JSON.stringify(emptySpiritBoard));

    const spiritName = htmlElement.querySelectorAll("spirit-name")[0];
    if (spiritName) {
      spiritBoard.nameAndArt.name = spiritName.textContent.trim();
    }
    const board = htmlElement.querySelectorAll("board")[0];
    spiritBoard.nameAndArt.artPath = Lib.maybeResolveURL(
      board.getAttribute("spirit-image"),
      baseURI
    );
    spiritBoard.nameAndArt.artScale = board.getAttribute("spirit-image-scale");
    spiritBoard.nameAndArt.artX = board.getAttribute("spirit-image-x") || "";
    spiritBoard.nameAndArt.artY = board.getAttribute("spirit-image-y") || "";
    spiritBoard.nameAndArt.bannerPath = Lib.maybeResolveURL(
      board.getAttribute("spirit-border"),
      baseURI
    );
    spiritBoard.nameAndArt.bannerScale = Lib.cleanSavedValue(
      board.getAttribute("spirit-border-scale")
    );

    spiritBoard.nameAndArt.starlight = false;
    if (board.getAttribute("starlight")) {
      spiritBoard.nameAndArt.starlight = board.getAttribute("starlight");
      console.log(spiritBoard.nameAndArt.starlight);
      console.log(spiritBoard);
    }

    spiritBoard.nameAndArt.flipboard = false;
    if (board.getAttribute("flipboard")) {
      spiritBoard.nameAndArt.flipboard = board.getAttribute("flipboard");
    }

    spiritBoard.nameAndArt.rumu = false;
    if (board.getAttribute("rumu")) {
      spiritBoard.nameAndArt.rumu = board.getAttribute("rumu");
    }

    const artistName = htmlElement.querySelectorAll("artist-name")[0];
    if (artistName) {
      spiritBoard.nameAndArt.artistCredit = artistName.textContent.trim();
    }

    const language = board.getAttribute("lang");
    if (language) {
      spiritBoard.nameAndArt.language = language;
    }

    //Load Special Rules
    const specialRulesBlock = htmlElement.querySelectorAll("special-rules-container")[0];
    const specialRulesNames = htmlElement.querySelectorAll("special-rules-subtitle");
    const specialRulesEffects = htmlElement.querySelectorAll("special-rule");
    spiritBoard.specialRules.rules.splice(0, spiritBoard.specialRules.rules.length); //Clear the Form first
    specialRulesNames.forEach((specialRulesName, j) => {
      spiritBoard = Lib.addSpecialRule(
        spiritBoard,
        specialRulesName.textContent,
        specialRulesEffects[j].innerHTML.trim()
      );
    });
    spiritBoard.specialRules.customHeading = specialRulesBlock.getAttribute("customname")
      ? specialRulesBlock.getAttribute("customname")
      : "";

    //Load Growth
    const growthContainer = htmlElement.querySelectorAll("growth");
    let htmlGrowthSets = growthContainer[0].querySelectorAll("sub-growth");
    let containerLayer;
    spiritBoard.growth.useGrowthSets = false;
    if (htmlGrowthSets[0]) {
      // if the HTML file isn't using subgroups (Growth Sets), then there's a whole layer that's missing... this gynamstics accounts for it.
      spiritBoard.growth.useGrowthSets = true;
      containerLayer = htmlGrowthSets;
    } else {
      containerLayer = growthContainer;
    }

    // Identify text inside the parathesis of the growth option (if any) ie. for Growth (Pick Two), this code will find Pick Two
    let regExpOuterParentheses = /\(\s*(.+)\s*\)/;
    let innerDirections = regExpOuterParentheses.exec(growthContainer[0].title);
    spiritBoard.growth.directions = innerDirections !== null ? innerDirections[1] : "";

    spiritBoard.growth.growthSets.splice(0, spiritBoard.growth.growthSets.length); //Clear the Form first
    containerLayer.forEach((topGrowthLayer, i) => {
      let groups = topGrowthLayer.querySelectorAll("growth-group");
      spiritBoard = Lib.addGrowthSet(spiritBoard, containerLayer[i].getAttribute("title"));
      groups.forEach((group, j) => {
        spiritBoard = Lib.addGrowthGroup(
          spiritBoard,
          i,
          group.getAttribute("cost"),
          group.getAttribute("tint"),
          group.getAttribute("special-title"),
          group.getAttribute("special-title-left"),
          group.getAttribute("new-row")
        );
        let values = Lib.splitGrowthValues(group.getAttribute("values"));
        values.forEach((growthValue) => {
          spiritBoard = Lib.addGrowthAction(spiritBoard, i, j, growthValue);
        });
      });
    });
    //Check custom growth heading
    spiritBoard.growth.customHeading = growthContainer[0].getAttribute("customname")
      ? growthContainer[0].getAttribute("customname")
      : "";

    spiritBoard.growth.cellWidths = parseCellWidths(
      growthContainer[0].getAttribute("cell-widths"),
      spiritBoard
    );

    //Load Presence Tracks
    let presenceTracks = htmlElement.querySelectorAll("presence-tracks")[0];
    // maybeResolveURL returns "" for an empty or malformed path ("null",
    // "https://…/null"), so those fall through to the no-combined-banner branch.
    const combinedBannerPath = Lib.maybeResolveURL(presenceTracks.getAttribute("banner"), baseURI);
    if (combinedBannerPath) {
      spiritBoard.nameAndArt.combinedBannerPath = combinedBannerPath;
      spiritBoard.nameAndArt.combinedBannerScaleV = Lib.cleanSavedValue(
        presenceTracks.getAttribute("banner-v-scale")
      );
      spiritBoard.nameAndArt.combinedBannerScaleH = Lib.cleanSavedValue(
        presenceTracks.getAttribute("banner-h-scale")
      );
    } else {
      spiritBoard.nameAndArt.combinedBannerPath = "";
      spiritBoard.nameAndArt.combinedBannerScaleV = "";
      spiritBoard.nameAndArt.combinedBannerScaleH = "";
    }

    spiritBoard.presenceTrack.bannerLinks = parseBannerLinks(
      presenceTracks.getAttribute("banner-links")
    );
    spiritBoard.presenceTrack.bannerCurved =
      presenceTracks.getAttribute("banner-curved") === "true";
    spiritBoard.presenceTrack.bannerNoEdge = parseBannerNoEdge(
      presenceTracks.getAttribute("banner-no-edge")
    );

    let presenceNote = presenceTracks.getAttribute("note");
    if (presenceNote) {
      spiritBoard.presenceTrack.note = presenceNote;
    } else {
      spiritBoard.presenceTrack.note = "";
    }
    let energyTrack = htmlElement.querySelectorAll("energy-track")[0];
    spiritBoard.nameAndArt.energyBannerPath = Lib.maybeResolveURL(
      energyTrack.getAttribute("banner"),
      baseURI
    );
    spiritBoard.nameAndArt.energyBannerScale = Lib.cleanSavedValue(
      energyTrack.getAttribute("banner-v-scale")
    );
    let energyValues = energyTrack.getAttribute("values").split(",");
    spiritBoard.presenceTrack.energyNodes.splice(0, spiritBoard.presenceTrack.energyNodes.length); //Clear the Form first
    energyValues.forEach((value) => {
      spiritBoard = Lib.addEnergyTrackNode(spiritBoard, value);
    });
    let playsTrack = htmlElement.querySelectorAll("card-play-track")[0];
    spiritBoard.nameAndArt.playsBannerPath = Lib.maybeResolveURL(
      playsTrack.getAttribute("banner"),
      baseURI
    );
    spiritBoard.nameAndArt.playsBannerScale = Lib.cleanSavedValue(
      playsTrack.getAttribute("banner-v-scale")
    );
    let playsValues = playsTrack.getAttribute("values").split(",");
    spiritBoard.presenceTrack.playsNodes.splice(0, spiritBoard.presenceTrack.playsNodes.length); //Clear the Form first
    playsValues.forEach((value) => {
      spiritBoard = Lib.addPlaysTrackNode(spiritBoard, value);
    });

    let additionalTracks = htmlElement.querySelectorAll("additional-track");
    for (let i = 0; i < additionalTracks.length; i++) {
      console.log("adding track: " + (i + 1));
      let additionalTrackEl = additionalTracks[i];
      spiritBoard = Lib.addPresenceTrack(spiritBoard);
      let additionalTrackJSON = spiritBoard.presenceTrack.additionalTracks[i];
      console.log(additionalTrackJSON);
      additionalTrackJSON.bannerPath = Lib.maybeResolveURL(
        additionalTrackEl.getAttribute("banner"),
        baseURI
      );
      additionalTrackJSON.bannerScale = Lib.cleanSavedValue(
        additionalTrackEl.getAttribute("banner-v-scale")
      );
      let additionalValues = additionalTrackEl.getAttribute("values").split(",");
      additionalTrackJSON.additionalNodes.splice(0, additionalTrackJSON.additionalNodes.length); //Clear the Form first
      additionalValues.forEach((value) => {
        additionalTrackJSON = Lib.addAdditionalTrackNode(additionalTrackJSON, value);
        spiritBoard = spiritBoard;
      });
    }
    // The file does not name the track banner option; it follows from what
    // the file holds. With one banner for everything (linked or not), the
    // tracks' scale is the single "Tracks" scale of the form.
    const trackBannerMode = deriveTrackBannerMode(spiritBoard);
    spiritBoard.nameAndArt.trackBannerMode = trackBannerMode;
    if (trackBannerMode === "" || trackBannerMode === "path") {
      spiritBoard.nameAndArt.unifiedBannerScale = spiritBoard.nameAndArt.energyBannerScale;
    }
    spiritBoard.presenceTrack.customHeading = presenceTracks.getAttribute("customname")
      ? presenceTracks.getAttribute("customname")
      : "";

    //Load Innate Powers
    let innatePowerBlock = htmlElement.querySelectorAll("innate-powers")[0];
    let innatePowers = htmlElement.querySelectorAll("quick-innate-power");
    spiritBoard.innatePowers.powers.splice(0, spiritBoard.innatePowers.powers.length); //Clear the Form first
    innatePowers.forEach((innatePower, k) => {
      spiritBoard = Lib.addInnatePower(
        spiritBoard,
        innatePower.getAttribute("name"),
        innatePower.getAttribute("speed"),
        innatePower.getAttribute("range"),
        innatePower.getAttribute("target"),
        innatePower.getAttribute("target-title"),
        innatePower.getAttribute("note")
      );
      let htmlLevels = innatePower.querySelectorAll("level");
      htmlLevels.forEach((htmlLevel) => {
        spiritBoard = Lib.addLevel(
          spiritBoard,
          k,
          htmlLevel.getAttribute("threshold"),
          htmlLevel.innerHTML.trim(),
          htmlLevel.hasAttribute("long")
        );
      });
    });
    spiritBoard.innatePowers.customHeading = innatePowerBlock.getAttribute("customname")
      ? innatePowerBlock.getAttribute("customname")
      : "";

    //Load Custom Icons
    spiritBoard.customIcons = Lib.loadCustomIconsFromHTML(
      htmlElement,
      spiritBoard.customIcons,
      document.baseURI
    );

    //Load Custom Overlays
    const overlayImages = Array.from(board.querySelectorAll("overlay-image"));
    overlayImages.forEach((image) => {
      spiritBoard.nameAndArt.overlayImages.push({
        id: spiritBoard.nameAndArt.overlayImages.length,
        name: image.getAttribute("imgurl", image.name),
        x: image.getAttribute("imgx", image.x),
        y: image.getAttribute("imgy", image.y),
        w: image.getAttribute("imgwidth", image.w),
        h: image.getAttribute("imgheight", image.h),
        placement: image.getAttribute("imgplacement") || "",
      });
    });
  }

  function reloadPreview() {
    console.log("Updating Preview Board (f=generateHTML)");
    const rendered = previewFrame
      .copyHTMLFrom(generateHTML(spiritBoard))
      .then(() => previewFrame.startMain())
      .then(() => {
        previewRenders += 1;
      });
    document.getElementById("updateButton").classList.remove("is-flashy");
    return rendered;
  }

  /** Drag a piece of art into place on the preview instead of typing numbers.
   *  `spec` is {kind: "spirit-art"} or {kind: "overlay", index}. */
  async function handPlace(spec) {
    // The session edits the rendered board, so it has to match the form first.
    await reloadPreview();
    const placed = await previewFrame.handPlace(spec);
    if (!placed) return;
    const art = spiritBoard.nameAndArt;
    if (spec.kind === "spirit-art") {
      art.artX = placed.x;
      art.artY = placed.y;
      if (placed.scale) art.artScale = placed.scale;
    } else {
      Object.assign(art.overlayImages[spec.index], placed);
    }
    spiritBoard = spiritBoard;
    reloadPreview();
  }

  /** Dims the page around the preview for a session a form section runs on
   *  the board. See PreviewFrame.focusOn. */
  const focusPreview = (options) => previewFrame.focusOn(options);

  async function loadExample(example) {
    await loadHTMLFromURL(example.url);
    hideAll();
  }

  const packagePlayTTSforExport = () => {
    let debug = false;
    let previewFrameDoc = document.getElementById("preview-iframe").contentWindow.document;
    const board = previewFrameDoc.querySelectorAll("board")[0];
    const rightSide = previewFrameDoc.querySelectorAll("right")[0];
    const boardRect = board.getBoundingClientRect();

    //Snap Points — presence tracks and growth's presence-node(...)/presence-track(...)
    //rings are real placement spots. A special-rules-track is illustration, so it
    //gets no snap points (it lives outside <right>, but filter explicitly).
    let presenceNodes = Array.from(rightSide.getElementsByTagName("presence-node")).filter(
      (node) => !node.closest("special-rules-track")
    );
    let snapPoints = [];
    if (debug) {
      console.log("TTS Export");
      console.log(presenceNodes);
      console.log("Snap Points");
    }
    presenceNodes.forEach((node) => {
      let rect = node.getElementsByTagName("ring-icon")[0].getBoundingClientRect();
      if (node.classList.contains("first")) {
        console.log("skip first");
      } else {
        snapPoints.push({
          Position: {
            x: toFixedNumber(
              (-(boardRect.width / boardRect.height) *
                (rect.x + rect.width / 2 - boardRect.x - boardRect.width / 2)) /
                (boardRect.width / 2),
              4
            ),
            y: 0.2,
            z: toFixedNumber(
              (rect.y + rect.height / 2 - boardRect.y - boardRect.height / 2) /
                (boardRect.height / 2),
              4
            ),
          },
        });
      }
    });

    //Lua scripting - thresholds (see tts.js)
    if (debug) {
      console.log("IP Thresholds (on lib.js)");
    }
    let thresholds = getThresholdTTSJSON(board);

    //Lua scripting - track energy & elements
    if (debug) {
      console.log("Elements");
    }
    let trackElements = [];
    let trackEnergy = [];
    let bonusEnergy = [];
    // Growth's presence nodes export like track nodes (Starlight's growth
    // tracks are real positions). A special-rules-track is illustration and
    // must not feed the Lua energy / element tables.
    let boardNodes = Array.from(board.getElementsByTagName("presence-node")).filter(
      (node) => !node.closest("special-rules-track")
    );
    // let lowestEnergy = -1;

    boardNodes.forEach((node) => {
      let ttsInfo = node.getAttribute("ttsInfo");
      let ttsInfoArr = ttsInfo ? ttsInfo.split(";") : "";
      let rect = node.getElementsByTagName("ring-icon")[0].getBoundingClientRect();
      let xLoc = toFixedNumber(
        (-(boardRect.width / boardRect.height) *
          (rect.x + rect.width / 2 - boardRect.x - boardRect.width / 2)) /
          (boardRect.width / 2),
        4
      );
      let zLoc = toFixedNumber(
        (rect.y + rect.height / 2 - boardRect.y - boardRect.height / 2) / (boardRect.height / 2),
        4
      );

      // check if node has elements
      if (ttsInfoArr[3]) {
        // count them
        let elementList = ttsInfoArr[3].split(",");
        let elementCounts = [0, 0, 0, 0, 0, 0, 0, 0];
        for (let i = 0; i < elementList.length; i++) {
          if (elementList[i].startsWith("sun")) {
            elementCounts[0]++;
          }
          if (elementList[i].startsWith("moon")) {
            elementCounts[1]++;
          }
          if (elementList[i].startsWith("fire")) {
            elementCounts[2]++;
          }
          if (elementList[i].startsWith("air")) {
            elementCounts[3]++;
          }
          if (elementList[i].startsWith("water")) {
            elementCounts[4]++;
          }
          if (elementList[i].startsWith("earth")) {
            elementCounts[5]++;
          }
          if (elementList[i].startsWith("plant")) {
            elementCounts[6]++;
          }
          if (elementList[i].startsWith("animal")) {
            elementCounts[7]++;
          }
        }
        trackElements.push({
          elements: elementCounts.join(""),
          position: {
            x: xLoc,
            y: 0,
            z: zLoc,
          },
        });
      }

      // Bonus Energy
      // check if node has bonus energy
      if (ttsInfoArr[1]) {
        let bonusEnergyNum = ttsInfoArr[1];

        bonusEnergy.push({
          count: Number(bonusEnergyNum),
          position: {
            x: xLoc,
            y: 0,
            z: zLoc,
          },
        });
      }

      // Energy
      // check if node has energy
      if (ttsInfoArr[0]) {
        let energyNum = ttsInfoArr[0];
        trackEnergy.push({
          count: Number(energyNum),
          position: {
            x: xLoc,
            y: 0,
            z: zLoc,
          },
        });
      }

      // if (ttsInfoArr[0]) {
      //   let energyNum = ttsInfoArr[0];
      //   if (energyNum > lowestEnergy) {
      //     lowestEnergy = energyNum;
      //     trackEnergy.push({
      //       count: Number(lowestEnergy),
      //       position: {
      //         x: xLoc,
      //         y: 0,
      //         z: zLoc,
      //       },
      //     });
      //   }
      // }
    });

    trackEnergy.sort((a, b) => b.count - a.count);

    let spiritBoardJson = jsone(spiritBoardJsonTemplate, {
      guid: spiritBoard.nameAndArt.name.replaceAll(" ", "_"),
      spiritName: spiritBoard.nameAndArt.name,
      bonusEnergy,
      snapPoints,
      thresholds,
      trackElements,
      trackEnergy,
    });
    let ttsSave = createTTSSave([spiritBoardJson]);

    return ttsSave;
  };

  async function downloadTTSJSON() {
    let ttsSave = packagePlayTTSforExport();
    const jsonFileName = spiritBoard.nameAndArt.name.replaceAll(" ", "_") + "_TTS.json";
    downloadString(ttsSaveMIMEType, ttsSave, jsonFileName);
  }

  /** File-name suffix and the `board` class that selects each image layer
   *  (see _global/css/board_front/layers.css). "full" is the plain board. */
  const IMAGE_LAYERS = {
    full: { suffix: "", layerClass: null },
    background: { suffix: "_background", layerClass: "layer-background" },
    foreground: { suffix: "_foreground", layerClass: "layer-foreground" },
  };

  /** Download the board as PNG, one file per requested layer. Layers are
   *  captured one after another: they all toggle classes on the same
   *  <board>, so they can't be in flight at the same time. */
  async function downloadImages(layers) {
    const baseName = spiritBoard.nameAndArt.name.replaceAll(" ", "_") + "_SpiritBoard";
    for (const layer of layers) {
      const { suffix, layerClass } = IMAGE_LAYERS[layer];
      const classes = ["for-image-download"];
      if (layerClass) classes.push(layerClass);
      await previewFrame.takeScreenshot([`${baseName}${suffix}.png`], ["board"], classes);
    }
  }

  function printToPDF(pageType = "letter") {
    const fileName = spiritBoard.nameAndArt.name.replaceAll(" ", "_") + "_SpiritBoard.pdf";
    const elementNamesInIframe = ["board"];
    previewFrame.getPDF(fileName, elementNamesInIframe, pageType, 9, 6, "front");
  }

  function printToPDFLetter() {
    printToPDF("letter");
  }

  function printToPDFA4() {
    printToPDF("a4");
  }

  function toggleClickableInterface() {
    //find the board
    let previewFrame = document.getElementById("preview-iframe").contentWindow;
    let board = previewFrame.document.getElementsByTagName("board")[0];
    if (board.getAttribute("clickable-gui") === "true") {
      board.classList.add("devwrap");
      board.setAttribute("clickable-gui", "false");
    } else {
      board.classList.remove("devwrap");
      board.setAttribute("clickable-gui", "true");
    }
    //check if its clickable
  }

  let overlayImage;
  function addOverlay() {
    let previewFrame = document.getElementById("preview-iframe").contentWindow;
    let eventCardDOM = previewFrame.document.getElementsByTagName("board")[0];
    const overlay = previewFrame.document.createElement("dev-overlay");
    eventCardDOM.appendChild(overlay);
    overlay.style.backgroundImage = `url('${overlayImage}')`;
  }

  function togglePrinterClean() {
    let previewFrame = document.getElementById("preview-iframe").contentWindow;
    let spiritBoard = previewFrame.document.getElementsByTagName("board")[0];
    spiritBoard.classList.add("printer-clean");
  }

  function toggleTransparent() {
    let previewFrame = document.getElementById("preview-iframe").contentWindow;
    let spiritBoard = previewFrame.document.getElementsByTagName("board")[0];
    spiritBoard.classList.add("transparent");
  }

  function devExportLayoutToSI() {
    function extractSpiritLayout() {
      let previewFrame = document.getElementById("preview-iframe").contentWindow;
      const board = previewFrame.document.getElementsByTagName("board")[0];
      if (!board) {
        console.error("No <board> element found");
        return null;
      }

      const boardRect = board.getBoundingClientRect();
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
        spiritName: `${spiritBoard.nameAndArt.name}`,
        imageWidth: Math.round(W),
        imageHeight: Math.round(H),
        growthGroups: [],
        presenceNodes: [],
        specialRules: [],
        innates: [],
      };

      // Growth groups and their individual action cells
      board.querySelectorAll("growth-group").forEach((group, gi) => {
        const cells = [];
        group.querySelectorAll("growth-cell[id]").forEach((cell) => {
          cells.push(region(cell, cell.id));
        });
        result.growthGroups.push({ ...region(group, `growth_group_${gi}`), cells });
      });

      // Special Rules effect boxes (ids like "sr0effect")
      board.querySelectorAll("special-rule[id]").forEach((sr) => {
        const nameEl = board.querySelector(`#${sr.id.replace("effect", "name")}`);
        result.specialRules.push({
          ...region(sr, sr.id),
          name: nameEl?.textContent?.trim() ?? "",
        });
      });

      // Presence track nodes (energy + card plays tracks). Growth cells own
      // their own regions above, so skip the presence nodes living inside them.
      board.querySelectorAll("presence-node[id]").forEach((node) => {
        if (node.closest("growth")) return;
        const ring = node.querySelectorAll("ring-icon")[0];
        const track = node.closest("#energy-track") ? "energy" : "card";
        result.presenceNodes.push({ track, ...region(ring, node.id) });
      });

      // Innate powers and their threshold levels
      board.querySelectorAll("innate-power[id]").forEach((ip) => {
        const levels = [];
        ip.querySelectorAll("level").forEach((level, li) => {
          levels.push({
            ...region(level, `${ip.id}L${li}`),
            thresholdId: level.querySelector("threshold[id]")?.id ?? null,
            effectId: level.querySelector("effect[id]")?.id ?? null,
          });
        });
        result.innates.push({
          ...region(ip, ip.id),
          title: ip.querySelector("innate-power-title")?.textContent?.trim() ?? "",
          levels,
        });
      });

      return result;
    }
    console.log("we are here");
    const layout = extractSpiritLayout();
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
    <NameAndArt bind:spiritBoard {handPlace} {focusPreview} {previewRenders} />
    <SpecialRules bind:spiritBoard />
    <Growth bind:spiritBoard {focusPreview} {previewRenders} renderPreview={reloadPreview} />
    <PresenceTracks
      bind:spiritBoard
      {focusPreview}
      {previewRenders}
      renderPreview={reloadPreview} />
    <InnatePowers bind:spiritBoard />
    <div class="content mb-0 mt-2">Options</div>
    <CustomIcons customIcons={spiritBoard.customIcons} />
    <ArtOverlays bind:spiritBoard {handPlace} />
    <LanguageOptions bind:spiritBoard />
    <CombinedTTS
      bind:combinedTTS
      bind:currentPage
      bind:emptyCombinedTTS
      exportPlayTTS={packagePlayTTSforExport} />
  </div>
  <div class="column pt-0">
    <PreviewFrame
      id="spirit-preview"
      bind:this={previewFrame}
      on:hot-reload={reloadPreview}
      clickFunction={() => openEditorHeading}>
      <svelte:fragment slot="head">
        <link href="/template/_global/css/global.css" rel="stylesheet" />
        <link href="/template/_global/css/board_front.css" rel="stylesheet" />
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
      </svelte:fragment>
    </PreviewFrame>

    <div class="field has-addons mb-0 is-flex-wrap-wrap">
      <button class="button is-info js-modal-trigger mt-1 mr-1" on:click={exampleModal.open}>
        Examples
      </button>
      <InstructionsLink class="button is-info mt-1  mr-1" anchor="spirit-board-play-side" />
      <LoadDropdown
        accept="text/html"
        class="button is-success mt-1 mr-1"
        savedKeys={["spiritBoard"]}
        loadObjectURL={loadHTMLFromURL}>
        Load
      </LoadDropdown>
      <SaveDropdown
        saveAction={() => generateHTML(spiritBoard)}
        fileName={`${spiritBoard.nameAndArt.name.replaceAll(" ", "_")}_SpiritBoard.html`}
        saveType="html"
        savedKeys={["spiritBoard"]} />
      <button class="button is-warning mt-1 mr-1" id="updateButton" on:click={reloadPreview}
        >Update Preview</button>
      <!-- <button class="button is-warning mt-1 mr-1" on:click={previewFrame.toggleSize}
        >Toggle Zoom</button> -->
      <button class="button is-danger mt-1 mr-1" on:click={clearAllFields}>Clear All Fields</button>
    </div>
    <div class="field has-addons mb-0 is-flex-wrap-wrap">
      <button
        class="button is-success mt-1 mr-1"
        aria-haspopup="dialog"
        on:click={downloadImageModal.open}>Download Image...</button>
      <button class="button is-success mt-1 mr-1" on:click={downloadTTSJSON}
        >Export TTS file</button>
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
      <button class="button is-warning mt-1 mr-1 is-small" on:click={toggleTransparent}
        >Transparent</button>
    </div>
    <div class="field has-addons mb-1 is-flex-wrap-wrap">
      {#if dev}
        <button class="button is-danger mt-1 mr-1" on:click={toggleClickableInterface}
          >Toggle Clickable GUI</button>
        <LoadButton
          accept="image/png, image/jpeg"
          class="button is-file-load is-small mt-1"
          loadDataURL={(url) => {
            overlayImage = url;
          }}>Load Overlay</LoadButton>
        <button class="button is-danger mt-1 mr-1" on:click={addOverlay}>Add Overlay</button>
        <SaveDropdown
          saveAction={devExportLayoutToSI}
          fileName={`${spiritBoard.nameAndArt.name.toLowerCase().replaceAll(" ", "_")}-layout.json`}
          saveType="string"
          mimeType="application/json;charset=utf-8" />
      {/if}
    </div>
  </div>
</div>
<Examples
  bind:this={exampleModal}
  {loadExample}
  title="Load Examples & Official Spirits"
  {examples} />
<DownloadImageModal bind:this={downloadImageModal} onDownload={downloadImages} />
