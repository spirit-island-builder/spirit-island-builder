<script>
  export let id;
  export let baseURI = "/";
  let classList;
  export { classList as class };

  import { tick, onMount, onDestroy, createEventDispatcher } from "svelte";
  import { browser } from "$app/environment";
  import { installHotReloadEvent } from "$lib/hmr-helper.js";
  import { jsPDF } from "jspdf";

  // Using a query string of `?worker&url` gives a URL from which we can
  // pass to `<script type="module">` tag, which we can inject into the
  // preview frame.
  import takeScreenshotURL from "./take-screenshot?worker&url";

  import { downloadImage } from "$lib/download";
  import { showToast } from "$lib/alert.js";
  import { startHandPlace } from "./hand-place.js";

  export let clickFunction = () => {};

  let previewIframe;
  let wrapper;
  let large = false;

  let previewTemplate;

  const waitForEvent = (eventTarget, eventType, rejectEventType) => {
    return new Promise((resolve, reject) => {
      eventTarget.addEventListener(eventType, resolve, { once: true });
      if (rejectEventType) {
        eventTarget.addEventListener(rejectEventType, reject, { once: true });
      }
    });
  };

  // Tabs render in two calls: copyHTMLFrom(...).then(startMain). startMain
  // rewrites the custom tags in place, so a second copy that lands between a
  // first copy and its startMain leaves the first startMain running against
  // the second body, and the second startMain against an already-processed
  // one (board_front.js then trips on a <growth-group> with no `values`).
  // The custom-icons re-render below can arrive in exactly that window, so
  // it waits until no render is in flight.
  let renderInFlight = false;
  let rerenderRequested = false;
  const dispatch = createEventDispatcher();

  export const copyHTMLFrom = async (fragment) => {
    renderInFlight = true;
    await updateSrc();
    previewIframe.contentDocument.body.replaceChildren(
      previewIframe.contentDocument.importNode(fragment, true)
    );
  };

  /** Canvas pixels per CSS pixel for PNG downloads. */
  const PNG_SCALE = 1.8;

  /** Download each element as a PNG. `options` is a class, or a list of
   *  classes, added to the element while it is captured, so CSS can lay it
   *  out for export (e.g. rotating landscape aspects upright) or hide part
   *  of it (the spirit board's background/foreground layers). */
  export const takeScreenshot = async (
    fileNames,
    elementNamesInIframe,
    options = "for-image-download"
  ) => {
    const classes = Array.isArray(options) ? options : [options];
    const elements = elementNamesInIframe
      .map((name) => previewIframe.contentDocument.querySelector(name))
      .filter(Boolean);
    elements.forEach((element) => element.classList.add(...classes));
    try {
      await Promise.all(
        elementNamesInIframe.map(async (elementNameInIframe, index) => {
          const imageURL = await previewIframe.contentWindow.takeScreenshot(
            elementNameInIframe,
            PNG_SCALE
          );
          downloadImage(imageURL, fileNames[index]);
        })
      );
    } catch (err) {
      console.error(err);
      showToast(`❌ Image export failed: ${err.message}`);
    } finally {
      // Whatever happened, don't leave the preview in its export layout.
      elements.forEach((element) => element.classList.remove(...classes));
    }
  };

  /** Download the elements as one PNG, tiled left to right in rows of at
   *  most `columns`, in the order given. Each is captured exactly as
   *  `takeScreenshot` would capture it on its own. */
  export const takeCombinedScreenshot = async (
    fileName,
    elementNamesInIframe,
    columns = 4,
    options = "for-image-download"
  ) => {
    const classes = Array.isArray(options) ? options : [options];
    const elements = elementNamesInIframe
      .map((name) => previewIframe.contentDocument.querySelector(name))
      .filter(Boolean);
    elements.forEach((element) => element.classList.add(...classes));
    try {
      const images = await Promise.all(
        elementNamesInIframe.map(async (name) => {
          const image = new Image();
          image.src = await previewIframe.contentWindow.takeScreenshot(name, PNG_SCALE);
          await image.decode();
          return image;
        })
      );
      const cols = Math.min(columns, images.length);
      const rows = Math.ceil(images.length / cols);
      const cellWidth = Math.max(...images.map((image) => image.naturalWidth));
      const cellHeight = Math.max(...images.map((image) => image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = cols * cellWidth;
      canvas.height = rows * cellHeight;
      const ctx = canvas.getContext("2d");
      images.forEach((image, n) => {
        ctx.drawImage(image, (n % cols) * cellWidth, Math.floor(n / cols) * cellHeight);
      });
      downloadImage(canvas.toDataURL(), fileName);
    } catch (err) {
      console.error(err);
      showToast(`❌ Image export failed: ${err.message}`);
    } finally {
      elements.forEach((element) => element.classList.remove(...classes));
    }
  };

  // Guides for printing fronts and backs onto the two sides of one sheet.
  // Everything is centered on the page, so the two sides line up no matter
  // which edge the sheet is flipped on, on both Letter and A4.
  const DUPLEX_GUIDE = {
    front: [
      "SIDE 1 of 2 (Play side). Print at Actual Size / 100% - turn off 'Fit to page'.",
      "Then put this sheet back in the printer and print the Lore side PDF on the back.",
      "Flip it like turning a book page, so the TOP edge stays on the same side.",
    ],
    back: [
      "SIDE 2 of 2 (Lore side). Print on the back of the Play side, at Actual Size / 100%.",
      "The TOP marks on both sides should be on the same edge of the sheet.",
      "Not sure how your printer feeds? Pencil an X in one corner of a test sheet and see where it lands.",
    ],
  };

  // A front and its back as two pages of one PDF (getPDF's "pair").
  const PAIR_GUIDE = {
    front: [
      "FRONT (page 1 of 2). Print at Actual Size / 100% - turn off 'Fit to page'.",
      "Print both pages double-sided, so the back lands behind this side.",
      "No duplex printer? Print this page, put the sheet back in and print page 2 on the other side.",
    ],
    back: [
      "BACK (page 2 of 2). This prints on the back of the page before it, at Actual Size / 100%.",
      "The TOP marks on both sides should be on the same edge of the sheet.",
      "If the back comes out upside down, switch between 'Flip on long edge' and 'Flip on short edge'.",
    ],
  };

  // Keyed by print mode ("duplex" | "fronts" | "backs"), then by side.
  const CARD_GUIDE = {
    duplex: {
      front: (sheet, sheets) => [
        `FRONTS (sheet ${sheet} of ${sheets}). Print at Actual Size / 100% - turn off 'Fit to page'.`,
        "Print the whole PDF double-sided with 'Flip on short edge', so each backs page lands behind its fronts.",
        "No duplex printer? Create the 'Fronts only' and 'Backs only' PDFs instead.",
      ],
      back: (sheet, sheets) => [
        `BACKS (sheet ${sheet} of ${sheets}). These print on the back of the fronts page before this one.`,
        "The TOP marks on both sides should be on the same edge of the sheet.",
        "If the backs come out upside down, switch to 'Flip on long edge'.",
      ],
    },
    fronts: {
      front: (sheet, sheets) => [
        `PRINT THE FRONTS (sheet ${sheet} of ${sheets}). Print at Actual Size / 100% - turn off 'Fit to page'.`,
        "Then put the printed sheets back in the printer and print the 'Backs only' PDF on the other side.",
        "Flip them like turning a book page, so the TOP edge stays on the same side.",
      ],
    },
    backs: {
      back: (sheet, sheets) => [
        `PRINT THE BACKS (sheet ${sheet} of ${sheets}). Print on the back of the fronts, at Actual Size / 100%.`,
        "The TOP marks on both sides should be on the same edge. Back sheet 1 goes on front sheet 1, and so on.",
        "Not sure how your printer feeds? Pencil an X in one corner of a test sheet and see where it lands.",
      ],
    },
    stacked: {
      front: (sheet, sheets) => [
        `FRONTS ABOVE BACKS (sheet ${sheet} of ${sheets}). Print single-sided at Actual Size / 100% - turn off 'Fit to page'.`,
        "Each card's back is directly below its front. Fold on the line between them and both sides read the right way up.",
      ],
    },
  };

  /** Crop marks around a cols x rows grid of wid x hit cells at (x, y), plus a
   *  TOP marker and guide text in the top margin. Holding the sheet to a light
   *  shows how well the two sides lined up. With a `gap` between cells, every
   *  cell gets a mark on each of its edges instead of sharing one. */
  const drawPrintGuide = (doc, lines, x, y, wid, hit, cols = 1, rows = 1, gap = 0) => {
    const pw = doc.getPageWidth();
    const gw = cols * wid + (cols - 1) * gap;
    const gh = rows * hit + (rows - 1) * gap;
    // Where the cuts go along one axis: shared cell edges without a gap, both
    // edges of every cell with one.
    const cuts = (count, size) => {
      const at = new Set();
      for (let i = 0; i < count; i++) {
        at.add(i * (size + gap));
        at.add(i * (size + gap) + size);
      }
      return [...at];
    };
    // A card grid leaves too little top margin for both the guide text and
    // crop marks, so there the column marks only go below the grid.
    const roomy = y > 0.95;
    const off = roomy ? 0.06 : 0.04;
    const len = roomy ? 0.25 : 0.15;

    doc.setDrawColor(150);
    doc.setFillColor(150);
    doc.setTextColor(110);
    doc.setLineWidth(0.01);

    cuts(cols, wid).forEach((dx) => {
      const cx = x + dx;
      if (roomy) doc.line(cx, y - off, cx, y - off - len);
      doc.line(cx, y + gh + off, cx, y + gh + off + len);
    });
    cuts(rows, hit).forEach((dy) => {
      const cy = y + dy;
      doc.line(x - off, cy, x - off - len, cy);
      doc.line(x + gw + off, cy, x + gw + off + len, cy);
    });

    if (!lines.length) return;
    const tx = pw / 2;
    if (roomy) {
      // TOP marker centered above the text, pointing at the top edge.
      const ty = 0.2;
      doc.triangle(tx - 0.09, ty + 0.12, tx + 0.09, ty + 0.12, tx, ty, "F");
      doc.setFontSize(8);
      doc.text("TOP", tx, ty + 0.25, { align: "center" });
      doc.setFontSize(7.5);
      lines.forEach((line, n) => {
        doc.text(line, tx, ty + 0.42 + n * 0.13, { align: "center" });
      });
    } else {
      // Compact: TOP marker to the left of the text block.
      doc.setFontSize(7);
      const ty = 0.3;
      const textW = Math.max(...lines.map((line) => doc.getTextWidth(line)));
      const mx = tx - textW / 2 - 0.25;
      doc.triangle(mx - 0.08, ty + 0.06, mx + 0.08, ty + 0.06, mx, ty - 0.05, "F");
      doc.text("TOP", mx, ty + 0.18, { align: "center" });
      lines.forEach((line, n) => {
        doc.text(line, tx, ty + n * 0.12, { align: "center" });
      });
    }
  };

  /** Power cards and aspects: many fronts sharing one back, wid x hit inches
   *  each. mode "duplex": each sheet of fronts is followed by its sheet
   *  of backs; "fronts" / "backs": just that side, for printers that can't
   *  print both. Every back is mirrored left-right so it lands behind its own
   *  front. "stacked": single-sided, each row of fronts has a row of backs
   *  directly below it, turned by `stackedBackTurn` degrees (0 or 180) so that
   *  folding the pair along the line between them leaves both sides the right
   *  way up. `gap` (inches) separates the cards, for cutters that
   *  need room between them; 0 butts them together so one cut frees two. */
  export const getCardSheetPDF = async (
    fileName,
    frontElements,
    backElement,
    pageType,
    mode = "duplex",
    wid = 2.48,
    hit = 3.465,
    gap = 0,
    stackedBackTurn = 180
  ) => {
    showToast(`💾 Saving file locally`);
    const doc = new jsPDF({ orientation: "landscape", unit: "in", format: pageType });
    const pw = doc.getPageWidth();
    const ph = doc.getPageHeight();
    const margin = 0.5;
    // With a gap, the sides give up some margin so Letter still fits four
    // power cards across. The top keeps all of it for the guide text.
    const sideMargin = gap ? 0.35 : margin;
    const fit = (space, size) => Math.floor((space + gap) / (size + gap));
    const cols = fit(pw - 2 * sideMargin, wid);
    if (!backElement) mode = "fronts";
    const stacked = mode === "stacked";
    // Stacked sheets spend every second row on backs.
    const allRows = fit(ph - 2 * margin, hit);
    const rows = stacked ? allRows - (allRows % 2) : allRows;
    const perSheet = stacked ? (cols * rows) / 2 : cols * rows;
    const sheets = Math.ceil(frontElements.length / perSheet);
    const stepX = wid + gap;
    const stepY = hit + gap;
    const x0 = (pw - (cols * stepX - gap)) / 2;
    const y0 = (ph - (rows * stepY - gap)) / 2;

    const scale = large ? 2 : 1.5;
    // JPEG: a sheet of cards prints on white paper, so the transparent
    // corners gain nothing from PNG, and the file is several times smaller.
    const takeShot = (el) => previewIframe.contentWindow.takeScreenshot(el, scale, "jpeg");
    const printFronts = mode !== "backs";
    const printBacks = mode !== "fronts";
    let backImage, frontImages;
    try {
      [backImage, ...frontImages] = await Promise.all([
        printBacks ? takeShot(backElement) : null,
        ...(printFronts ? frontElements.map(takeShot) : []),
      ]);
    } catch (err) {
      console.error(err);
      showToast(`❌ PDF export failed: ${err.message}`);
      return;
    }

    let firstPage = true;
    const nextPage = () => {
      if (!firstPage) doc.addPage();
      firstPage = false;
    };

    for (let s = 0; s < sheets; s++) {
      const onSheet = frontElements.slice(s * perSheet, (s + 1) * perSheet);

      if (stacked) {
        nextPage();
        const guide = CARD_GUIDE[mode].front(s + 1, sheets);
        drawPrintGuide(doc, guide, x0, y0, wid, hit, cols, rows, gap);
        onSheet.forEach((_, n) => {
          const x = x0 + (n % cols) * stepX;
          const y = y0 + Math.floor(n / cols) * 2 * stepY;
          doc.addImage(frontImages[s * perSheet + n], "JPEG", x, y, wid, hit);
          // Same alias each time, so the back image is embedded only once.
          if (stackedBackTurn === 180) {
            // jsPDF turns an image about the bottom-left corner of the box it
            // is given, so a half turn lands it one box right and one box
            // down: hand it the box up and to the right of the target.
            const by = y + stepY - hit;
            doc.addImage(backImage, "JPEG", x + wid, by, wid, hit, "cardBack", undefined, 180);
          } else {
            doc.addImage(backImage, "JPEG", x, y + stepY, wid, hit, "cardBack");
          }
        });
        continue;
      }

      if (printFronts) {
        nextPage();
        // Without backs there's nothing to line up, so just the crop marks.
        const guide = backElement ? CARD_GUIDE[mode].front(s + 1, sheets) : [];
        drawPrintGuide(doc, guide, x0, y0, wid, hit, cols, rows, gap);
        onSheet.forEach((_, n) => {
          const col = n % cols;
          const row = Math.floor(n / cols);
          const image = frontImages[s * perSheet + n];
          doc.addImage(image, "JPEG", x0 + col * stepX, y0 + row * stepY, wid, hit);
        });
      }

      if (printBacks) {
        nextPage();
        const guide = CARD_GUIDE[mode].back(s + 1, sheets);
        drawPrintGuide(doc, guide, x0, y0, wid, hit, cols, rows, gap);
        onSheet.forEach((_, n) => {
          const col = cols - 1 - (n % cols);
          const row = Math.floor(n / cols);
          const x = x0 + col * stepX;
          const y = y0 + row * stepY;
          // Same alias each time, so the back image is embedded only once.
          doc.addImage(backImage, "JPEG", x, y, wid, hit, "cardBack");
        });
      }
    }
    doc.save(fileName);
  };

  /** One or more elements tiled onto pages at wid x hit inches each.
   *  duplexSide "pair": the elements are fronts and backs in turn, each
   *  centered on a page of its own with a print guide, so every back prints
   *  behind the front before it. */
  export const getPDF = async (
    fileName,
    elementNamesInIframe,
    pageType,
    wid = 9,
    hit = 6,
    duplexSide = null, // "front" | "back" | "pair": center the board and add a back-to-back print guide
    orientation = "landscape"
  ) => {
    showToast(`💾 Saving file locally`);
    const doc = new jsPDF({ orientation, unit: "in", format: pageType });
    const pw = doc.getPageWidth();
    const ph = doc.getPageHeight();
    const margin = 0.5;
    const colperpage = Math.floor((pw - 2 * margin) / wid);
    const rowperpage = Math.floor((ph - 2 * margin) / hit);
    const cardperpage = colperpage * rowperpage;

    const scale = large ? 2 : 1.5;
    let images;
    try {
      images = await Promise.all(
        elementNamesInIframe.map((name) => previewIframe.contentWindow.takeScreenshot(name, scale))
      );
    } catch (err) {
      console.error(err);
      showToast(`❌ PDF export failed: ${err.message}`);
      return;
    }

    const paired = duplexSide === "pair";
    if (duplexSide && !paired) {
      drawPrintGuide(doc, DUPLEX_GUIDE[duplexSide], (pw - wid) / 2, (ph - hit) / 2, wid, hit);
    }

    images.forEach((imageURL, n) => {
      const page = paired ? n + 1 : Math.floor(n / cardperpage) + 1;
      if (page > doc.getNumberOfPages()) doc.addPage();
      doc.setPage(page);

      let x = margin + (n % colperpage) * wid;
      let y = margin + (Math.floor(n / colperpage) % rowperpage) * hit;
      if (duplexSide) {
        x = (pw - wid) / 2;
        y = (ph - hit) / 2;
      }
      if (paired) {
        drawPrintGuide(doc, PAIR_GUIDE[n % 2 ? "back" : "front"], x, y, wid, hit);
      }
      doc.addImage(imageURL, "PNG", x, y, wid, hit);
    });
    doc.save(fileName);
  };

  //startMain also handles clicks
  const runStartMain = async () => {
    const status = await previewIframe.contentWindow.startMain();
    if (status === 1) {
      const specialRulesSectionElement =
        previewIframe.contentDocument.getElementsByTagName("special-rules-container")[0];
      specialRulesSectionElement.addEventListener("click", clickFunction());

      const growthSectionElement = previewIframe.contentDocument.getElementsByTagName("growth")[0];
      growthSectionElement.addEventListener("click", clickFunction());

      const presenceSectionElement =
        previewIframe.contentDocument.getElementsByTagName("presence-tracks")[0];
      presenceSectionElement.addEventListener("click", clickFunction());

      const innatePowersSectionElement =
        previewIframe.contentDocument.getElementsByTagName("innate-powers")[0];
      innatePowersSectionElement.addEventListener("click", clickFunction());

      const boardElement = previewIframe.contentDocument.getElementsByTagName("board")[0];
      boardElement.addEventListener("click", clickFunction());
    }
    if (status === 2) {
      const names = Array.from(previewIframe.contentDocument.getElementsByTagName("name"));
      console.log(names);
      names.forEach((name) => {
        name.addEventListener("click", clickFunction());
      });

      const cards = Array.from(previewIframe.contentDocument.getElementsByTagName("card"));
      console.log(cards);
      cards.forEach((card) => {
        card.addEventListener("click", clickFunction());
      });
    }
    if (status === 3) {
      const aspectEffectsElement = Array.from(
        previewIframe.contentDocument.getElementsByTagName("aspect-background")
      );
      aspectEffectsElement.forEach((effectElement) => {
        effectElement.addEventListener("click", clickFunction());
      });

      const aspectSubtextElement = Array.from(
        previewIframe.contentDocument.getElementsByTagName("aspect-name")
      );
      aspectSubtextElement.forEach((subtextElement) => {
        subtextElement.addEventListener("click", clickFunction());
      });

      const aspectNameElement = Array.from(
        previewIframe.contentDocument.getElementsByTagName("aspect-subtext")
      );
      aspectNameElement.forEach((nameElement) => {
        nameElement.addEventListener("click", clickFunction());
      });

      const aspectBackElement =
        previewIframe.contentDocument.getElementsByTagName("aspect-back-overlay")[0];
      if (aspectBackElement) {
        aspectBackElement.addEventListener("click", clickFunction());
      }
    }
    if (status === 4) {
      const adversaryLevelsEl =
        previewIframe.contentDocument.getElementsByTagName("ADVERSARY-LEVELS")[0];
      adversaryLevelsEl.addEventListener("click", clickFunction());

      const adversaryTopInfoEl = previewIframe.contentDocument.getElementsByTagName("TOP-INFO")[0];
      adversaryTopInfoEl.addEventListener("click", clickFunction());

      const adversaryTitleEl =
        previewIframe.contentDocument.getElementsByTagName("ADVERSARY-TITLE")[0];
      adversaryTitleEl.addEventListener("click", clickFunction());

      const adversaryBackEl =
        previewIframe.contentDocument.getElementsByTagName("ADVERSARY-BACK")[0];
      if (adversaryBackEl) {
        adversaryBackEl.addEventListener("click", clickFunction());
      }
    }
  };

  export const startMain = async () => {
    try {
      await runStartMain();
    } finally {
      renderInFlight = false;
      if (rerenderRequested) {
        rerenderRequested = false;
        dispatch("hot-reload");
      }
    }
  };

  /** The running hand-placement session (see hand-place.js), if any. While
   *  set, the rest of the page is dimmed and only the preview is live. */
  let placing = null;

  /** Let the user drag one piece of art around the preview. The preview must
   *  already be rendered from current state. Resolves with the new form
   *  values, or null if the user cancelled or that art isn't on the board. */
  export const handPlace = async (spec) => {
    if (placing) return null;
    const session = await startHandPlace(previewIframe.contentDocument, spec);
    if (!session) {
      showToast("Nothing to place yet - add the image first.");
      return null;
    }
    placing = session;
    const restoreScroll = bringPreviewIntoView();
    try {
      return await session.done;
    } finally {
      placing = null;
      restoreScroll();
    }
  };

  /** Scrolls the preview into the window for a session that dims the rest of
   *  the page. Returns a function to call when the session ends. */
  function bringPreviewIntoView() {
    // The page hides about 12px of horizontal overflow, so anything that
    // scrolls it sideways (scrollIntoView, a drag running off the edge)
    // shifts every menu left with no scrollbar to undo it. Scroll vertically
    // only, and put the horizontal position back when the session ends.
    const root = document.documentElement;
    const scrollLeft = root.scrollLeft;
    const box = wrapper.getBoundingClientRect();
    if (box.top < 0) {
      window.scrollBy(0, box.top - 10);
    } else if (box.bottom > window.innerHeight) {
      window.scrollBy(0, Math.min(box.top - 10, box.bottom - window.innerHeight + 10));
    }
    return () => {
      root.scrollLeft = scrollLeft;
    };
  }

  /** A session some form section runs on the preview, shown the way hand
   *  placement is: the rest of the page dimmed, a bar of instructions at the
   *  bottom. Unlike hand placement, what happens on the board is the caller's
   *  business. */
  let focused = null;

  /** Dim the page around the preview and show `title`, `hint` and `buttons`
   *  ({label, kind, action}) in the bar, with a Done button after them.
   *  `onEnd` runs when the session ends, however it ends. Returns the function
   *  that ends it, or null if a session is already running. */
  export const focusOn = ({ title, hint, buttons = [], onEnd = () => {} }) => {
    if (placing || focused) return null;
    const restoreScroll = bringPreviewIntoView();
    const end = () => {
      if (!focused) return;
      focused = null;
      restoreScroll();
      onEnd();
    };
    focused = { title, hint, buttons, end };
    return end;
  };

  export const writeGrowthAction = (action) => {
    return previewIframe.contentWindow.writeGrowthAction(action);
  };

  export const toggleSize = () => {
    large = !large;
    if (large) {
      const scrollAmount = getComputedStyle(wrapper).getPropertyValue("--scroll-amount");
      tick().then(() => window.scrollBy(0, scrollAmount));
    }
  };

  /** Holds a promise that will fire when the frame has finished loading.
   *
   *  This should only be used by updateSrc.
   */
  let loaded;
  /**
   * Update frame srcdoc if necessary, and return a promise that resolves
   * when the frame has finished loading.
   */
  function updateSrc() {
    if (previewIframe.srcdoc === previewTemplate.innerHTML) {
      return loaded;
    } else {
      loaded = waitForEvent(previewIframe, "load");
      previewIframe.srcdoc = previewTemplate.innerHTML;
      return loaded;
    }
  }
  onMount(updateSrc);

  installHotReloadEvent();

  // Lib.loadCustomIconsFromHTML measures icons from older files asynchronously,
  // after the tab has already rendered. It announces completion on `document`;
  // we forward it on the same "hot-reload" channel every tab already wires to
  // its reloadPreview, so the preview re-renders from state with the ratios in.
  // Only the mounted tab's frame hears it, since tabs mount one at a time.
  // If a render is still in flight, startMain dispatches once it is done.
  const onCustomIconsMeasured = () => {
    if (renderInFlight) {
      rerenderRequested = true;
    } else {
      dispatch("hot-reload");
    }
  };
  if (browser) {
    document.addEventListener("custom-icons-measured", onCustomIconsMeasured);
  }
  onDestroy(() => {
    if (browser) {
      document.removeEventListener("custom-icons-measured", onCustomIconsMeasured);
    }
  });
</script>

{#if placing}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <div class="hand-place-backdrop" on:click={() => placing.finish(true)} />
  <div class="hand-place-bar">
    <span class="hand-place-hint">
      <strong>Manually placing.</strong> Drag to move, drag a corner or scroll to resize, arrow keys
      to nudge.
    </span>
    <button class="button is-small is-success" on:click={() => placing.finish(true)}>Done</button>
    <button class="button is-small is-light" on:click={() => placing.reset()}>Reset</button>
    <button class="button is-small is-light" on:click={() => placing.finish(false)}>Cancel</button>
  </div>
{/if}
{#if focused}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <div class="hand-place-backdrop" on:click={focused.end} />
  <div class="hand-place-bar">
    <span class="hand-place-hint"><strong>{focused.title}</strong> {focused.hint}</span>
    <button class="button is-small is-success" on:click={focused.end}>Done</button>
    {#each focused.buttons as button}
      <button class={"button is-small " + (button.kind || "is-light")} on:click={button.action}
        >{button.label}</button>
    {/each}
  </div>
{/if}
<div
  {id}
  class={"preview-wrap " + classList}
  class:large
  class:hand-placing={placing || focused}
  bind:this={wrapper}>
  <template bind:this={previewTemplate}>
    <html lang="en">
      <head>
        <base href={browser ? new URL(baseURI, document.baseURI) : baseURI} />
        <script type="module" src={takeScreenshotURL}></script>
        <slot name="head" />
      </head>
      <body />
    </html>
  </template>
  <iframe bind:this={previewIframe} class="preview-frame" id="preview-iframe" title="Preview" />
</div>

<style>
  /* Hand placement: everything but the preview is dimmed and inert. */
  .hand-place-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1000;
    background: rgba(12, 14, 22, 0.65);
  }

  .preview-wrap.hand-placing {
    position: relative;
    z-index: 1001;
  }

  .hand-place-bar {
    position: fixed;
    /* Bottom of the window: art usually goes near the top of the board. */
    bottom: 14px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1002;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 6px;
    max-width: calc(100vw - 20px);
    padding: 8px 12px;
    border-radius: 6px;
    background: #fff;
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.45);
    font-size: 0.85rem;
  }

  .hand-place-hint {
    margin-right: 6px;
  }

  .hand-place-hint strong {
    color: inherit;
  }

  :global([data-theme="dark"]) .hand-place-bar {
    background: #1f1f1f;
    color: #e6e6e6;
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.14), 0 4px 18px rgba(0, 0, 0, 0.7);
  }
</style>
