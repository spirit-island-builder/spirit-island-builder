<script>
  import { onDestroy } from "svelte";
  import { showToast } from "$lib/alert";
  import { growthSignature } from "./growth-widths";

  export let spiritBoard;
  /** "auto" | "locked" | "unlocked", see growth-widths.js. */
  export let status;
  /** Dims the page around the preview: PreviewFrame.focusOn. */
  export let focusPreview = () => null;
  /** Re-renders the preview from the form; resolves when it is done. */
  export let renderPreview = async () => {};
  /** Changes whenever the preview has finished rendering. */
  export let previewRenders = 0;

  const MIN_WIDTH = 30;
  const GLOW = "#6cf";
  const OVER = "#ff5c5c";

  // The running session, or null:
  // {rows, changed, selected: [row, cell], drag, overlay, board document}
  let session = null;
  let endSession = null;
  let starting = false;

  const previewWindow = () => document.getElementById("preview-iframe")?.contentWindow;
  const getBoard = () => previewWindow()?.document.querySelector("board");

  async function start() {
    if (session || starting) return;
    starting = true;
    try {
      // The session edits the rendered board, so it has to match the form first.
      await renderPreview();
    } finally {
      starting = false;
    }
    const preview = previewWindow();
    const board = getBoard();
    if (!board || !preview.applyGrowthCellWidths) {
      showToast("The preview is out of date - refresh the page (Ctrl+F5) and try again.");
      return;
    }
    const rows = preview.measureGrowthCellWidths(board);
    if (!rows.flat().length) {
      showToast("Nothing to adjust yet - add a growth action first.");
      return;
    }
    let outcome = "keep";
    const endWith = (how) => () => {
      outcome = how;
      endSession?.();
    };
    endSession = focusPreview({
      title: "Growth widths.",
      hint:
        "Drag the right edge of a growth option to resize it; the rest of the row moves along. " +
        "Or click one and use the left and right arrow keys (Shift for bigger steps). " +
        "The dashed line is where the row runs out of room.",
      buttons: [
        { label: "Cancel", action: endWith("cancel") },
        { label: "Back to automatic", action: endWith("auto") },
      ],
      onEnd: () => finish(outcome),
    });
    if (!endSession) return;
    session = { rows, changed: false, selected: [0, 0], drag: null, overlay: null, doc: null };
    show();
  }

  function finish(outcome) {
    const { rows, changed } = session;
    removeOverlay();
    session = null;
    endSession = null;
    if (outcome === "auto") {
      spiritBoard.growth.cellWidths = null;
    } else if (outcome === "keep" && changed) {
      spiritBoard.growth.cellWidths = { rows, madeFor: growthSignature(spiritBoard) };
    }
    spiritBoard = spiritBoard;
    // A full render, as the innates are fitted to what growth leaves them.
    renderPreview();
  }

  function removeOverlay() {
    session.overlay?.remove();
    session.doc?.removeEventListener("keydown", onKey, true);
    session.overlay = null;
    session.doc = null;
  }

  function setWidth([row, cell], width) {
    session.rows[row][cell] = Math.max(MIN_WIDTH, Math.round(width * 10) / 10);
    session.changed = true;
    requestShow();
  }

  let frameRequested = false;
  function requestShow() {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(() => {
      frameRequested = false;
      show();
    });
  }

  // Puts the session's widths on the board, exactly as a render would, and
  // draws the handles over the result.
  function show() {
    // Also runs while the page is rendered on the server, where there is no
    // document; there is never a session there.
    if (!session) return;
    const board = getBoard();
    if (!board) return;
    const preview = previewWindow();
    if (!preview.applyGrowthCellWidths(board, session.rows)) return;
    preview.addGrowthTrackBanners(board);
    draw(board);
  }

  // Something else (a custom icon finishing loading) can render the board
  // mid-session, which puts the widths from before the session back.
  $: previewRenders, show();

  const make = (parent, styles, text = "") => {
    const el = parent.ownerDocument.createElement("growth-width-mark");
    Object.assign(el.style, { position: "absolute", display: "block", boxSizing: "border-box" });
    Object.assign(el.style, styles);
    el.textContent = text;
    parent.append(el);
    return el;
  };

  const tag = {
    padding: "0 5px",
    borderRadius: "3px",
    background: "rgba(0,0,0,.75)",
    font: "bold 15px/20px sans-serif",
    whiteSpace: "nowrap",
    pointerEvents: "none",
  };

  // The overlay sits beside the preview's <body>, not in it, so a render does
  // not remove it and it can never reach a saved file or an export.
  function draw(board) {
    const doc = board.ownerDocument;
    if (session.doc !== doc) {
      removeOverlay();
      const overlay = doc.createElement("growth-width-overlay");
      Object.assign(overlay.style, {
        position: "fixed",
        inset: "0",
        zIndex: "100000",
        display: "block",
        pointerEvents: "auto",
        touchAction: "none",
        userSelect: "none",
      });
      overlay.addEventListener("mousedown", (e) => e.preventDefault());
      overlay.addEventListener("pointerdown", onDown);
      overlay.addEventListener("pointermove", onMove);
      overlay.addEventListener("pointerup", onUp);
      overlay.addEventListener("pointercancel", onUp);
      doc.documentElement.append(overlay);
      doc.addEventListener("keydown", onKey, true);
      session.overlay = overlay;
      session.doc = doc;
    }
    const { overlay, rows, selected } = session;
    overlay.replaceChildren();

    board.querySelectorAll("growth-table").forEach((table, row) => {
      const cells = Array.from(table.querySelectorAll("growth-cell"));
      if (!cells.length) return;
      const boxes = cells.map((cell) => cell.getBoundingClientRect());
      // Starlight's growth takes several lines in one table.
      const lines = [[]];
      boxes.forEach((box, i) => {
        if (i && box.left < boxes[i - 1].left) lines.push([]);
        lines[lines.length - 1].push(box);
      });
      const extents = new Map();
      lines.forEach((line) => {
        const top = Math.min(...line.map((box) => box.top));
        const height = Math.max(...line.map((box) => box.bottom)) - top;
        line.forEach((box) => extents.set(box, { top, height }));

        // Where the row runs out of room, and how far off that it is.
        const limit = table.getBoundingClientRect().left + Number(table.dataset.rowWidth) - 5;
        const spare = Math.round(limit - line[line.length - 1].right);
        const color = spare < 0 ? OVER : GLOW;
        make(overlay, {
          left: `${limit}px`,
          top: `${top - 4}px`,
          height: `${height + 8}px`,
          borderLeft: `3px dashed ${color}`,
          pointerEvents: "none",
        });
        make(
          overlay,
          { ...tag, right: `calc(100% - ${limit + 3}px)`, top: `${top - 26}px`, color },
          spare < 0 ? `${-spare}px too wide` : `${spare}px to spare`
        );
      });

      boxes.forEach((box, cell) => {
        const { top, height } = extents.get(box);
        const picked = selected[0] === row && selected[1] === cell;
        const outline = make(overlay, {
          left: `${box.left}px`,
          top: `${top}px`,
          width: `${box.width}px`,
          height: `${height}px`,
          border: `${picked ? 3 : 1}px solid ${GLOW}`,
          background: picked ? "rgba(102,204,255,.18)" : "transparent",
          cursor: "pointer",
        });
        outline.dataset.cell = `${row},${cell}`;
        if (picked) {
          make(
            outline,
            { ...tag, left: "50%", top: "0", transform: "translateX(-50%)", color: "#fff" },
            `${Math.round(rows[row][cell])}px`
          );
        }
      });
      // After the outlines, so a handle is never under the next cell.
      boxes.forEach((box, cell) => {
        const { top, height } = extents.get(box);
        const handle = make(overlay, {
          left: `${box.right - 11}px`,
          top: `${top}px`,
          width: "16px",
          height: `${height}px`,
          cursor: "ew-resize",
        });
        handle.dataset.cell = `${row},${cell}`;
        handle.dataset.handle = "true";
        make(handle, {
          left: "4px",
          top: "25%",
          width: "8px",
          height: "50%",
          borderRadius: "4px",
          background: "#fff",
          border: `2px solid ${GLOW}`,
          boxShadow: "0 0 0 1px rgba(0,0,0,.55)",
          pointerEvents: "none",
        });
      });
    });
  }

  function onDown(event) {
    const { cell, handle } = event.target.dataset;
    if (event.button || !cell) return;
    event.preventDefault();
    const at = cell.split(",").map(Number);
    session.selected = at;
    if (handle) {
      session.drag = { at, x: event.clientX, width: session.rows[at[0]][at[1]] };
      session.overlay.setPointerCapture(event.pointerId);
      session.overlay.style.cursor = "ew-resize";
    }
    requestShow();
  }

  function onMove(event) {
    if (!session?.drag) return;
    const { at, x, width } = session.drag;
    setWidth(at, width + event.clientX - x);
  }

  function onUp() {
    if (!session) return;
    session.drag = null;
    session.overlay.style.cursor = "";
  }

  // Heard in both documents: focus is wherever the user last clicked.
  function onKey(event) {
    if (!session) return;
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step) {
      const [row, cell] = session.selected;
      setWidth([row, cell], session.rows[row][cell] + step * (event.shiftKey ? 10 : 1));
    } else if (event.key === "Escape") {
      cancel();
    } else if (event.key === "Enter" && !event.target.closest?.(".hand-place-bar")) {
      endSession();
    } else {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  function cancel() {
    session.changed = false;
    endSession();
  }

  function backToAutomatic() {
    spiritBoard.growth.cellWidths = null;
    spiritBoard = spiritBoard;
    renderPreview();
  }

  onDestroy(() => {
    if (session) cancel();
  });
</script>

<svelte:window on:keydown|capture={onKey} />

<div class="control mb-2">
  <button class="button is-warning is-light is-small row-button" on:click={start}
    >Manually Set Growth Widths</button>
  {#if status === "locked"}
    <button class="button is-warning is-light is-small row-button" on:click={backToAutomatic}
      >Reset Growth Widths</button>
  {/if}
</div>
