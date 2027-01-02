<script>
  // Moves presence nodes by hand on the board, in a session like Manually Set
  // Growth Widths: the rest of the page is dimmed, every node gets a ring, and
  // a ring is dragged (or nudged with the arrow keys) to where the node should
  // be. Each move is saved as _shift(x;y) in that node's own text, so it is
  // the same thing a user could have typed.
  import { onDestroy } from "svelte";
  import { showToast } from "$lib/alert";
  import { canShift, readShift, writeShift } from "./track-node-shift";

  export let spiritBoard;
  /** Dims the page around the preview: PreviewFrame.focusOn. */
  export let focusPreview = () => null;
  /** Re-renders the preview from the form; resolves when it is done. */
  export let renderPreview = async () => {};
  /** Changes whenever the preview has finished rendering. */
  export let previewRenders = 0;

  const GLOW = "#6cf";
  const OVER = "#ff5c5c";
  // Board px a node may poke past a limit before it is called out of bounds:
  // the corners of a ring's box are empty.
  const SLACK = 4;

  // The running session, or null: {shifts: Map(key -> {x, y, start}), selected,
  // drag, items, out, overlay, doc}. A key is "e:0", "p:3", "1:2" (track:index).
  let session = null;
  let endSession = null;
  let starting = false;

  const previewWindow = () => document.getElementById("preview-iframe")?.contentWindow;
  const getBoard = () => previewWindow()?.document.querySelector("board");

  const formTracks = (board) => [
    ["e", board.presenceTrack.energyNodes],
    ["p", board.presenceTrack.playsNodes],
    ...(board.presenceTrack.hasAdditionalTracks ? board.presenceTrack.additionalTracks : []).map(
      (track, t) => [t, track.additionalNodes]
    ),
  ];

  $: shifted = formTracks(spiritBoard).some(([, nodes]) =>
    nodes.some(({ effect }) => {
      const { x, y } = readShift(effect);
      return x || y;
    })
  );

  // The nodes on the board that can be moved, matched to the form's by place.
  // The renderer puts a shift on whatever holds the node: its table cell.
  function collect(board) {
    const doc = board.ownerDocument;
    const rows = [
      doc.getElementById("energy-track"),
      doc.getElementById("plays-track"),
      ...board.querySelectorAll("presence-tracks tr.additional-track"),
    ];
    const items = [];
    formTracks(spiritBoard).forEach(([track, nodes], r) => {
      const cells = Array.from(rows[r]?.children ?? []).filter(
        (cell) => !cell.classList.contains("spacer")
      );
      // A board that does not match the form is not one to edit.
      if (cells.length !== nodes.length) return;
      cells.forEach((cell, index) => {
        const found = cell.getElementsByTagName("presence-node");
        if (found.length !== 1 || !canShift(nodes[index].effect)) return;
        const node = found[0];
        items.push({ key: `${track}:${index}`, list: nodes, index, node, holder: node.parentNode });
      });
    });
    return items;
  }

  // Exactly what the renderer writes for _shift(x;y).
  const transformOf = ({ x, y }) => (x || y ? `translate(${x}%,${-1 * y}%)` : "");

  async function start() {
    if (session || starting) return;
    starting = true;
    try {
      // The session edits the rendered board, so it has to match the form first.
      await renderPreview();
    } finally {
      starting = false;
    }
    const board = getBoard();
    const items = board ? collect(board) : [];
    if (!items.length) {
      showToast("Nothing to move yet - add a presence node first.");
      return;
    }
    let outcome = "keep";
    endSession = focusPreview({
      title: "Moving presence nodes.",
      hint:
        "Drag a node to move it, or click one and use the arrow keys (Shift for bigger steps). " +
        "A node turns red when it is out of bounds: cut off at the edge, or hidden behind " +
        "Growth. Split nodes cannot be moved.",
      buttons: [
        {
          label: "Cancel",
          action: () => {
            outcome = "cancel";
            endSession?.();
          },
        },
        { label: "Reset this node", action: resetSelected },
        { label: "Reset all nodes", action: resetAll },
      ],
      onEnd: () => finish(outcome),
    });
    if (!endSession) return;
    const shifts = new Map();
    items.forEach(({ key, list, index }) => {
      const at = readShift(list[index].effect);
      shifts.set(key, { ...at, start: at });
    });
    session = { shifts, selected: null, drag: null, items, out: 0, overlay: null, doc: null };
    show();
  }

  const moved = ({ x, y, start }) => x !== start.x || y !== start.y;

  function finish(outcome) {
    const { shifts, items, out } = session;
    removeOverlay();
    session = null;
    endSession = null;
    if (outcome === "keep") {
      let changed = false;
      items.forEach(({ key, list, index }) => {
        const shift = shifts.get(key);
        if (!shift || !moved(shift)) return;
        list[index].effect = writeShift(list[index].effect, shift.x, shift.y);
        changed = true;
      });
      if (changed && out) {
        showToast(
          out === 1
            ? "1 presence node is out of bounds and will not show in full."
            : `${out} presence nodes are out of bounds and will not show in full.`,
          6000
        );
      }
      spiritBoard = spiritBoard;
    }
    // A full render: the banners are placed by where the nodes are.
    renderPreview();
  }

  function removeOverlay() {
    session.overlay?.remove();
    session.doc?.removeEventListener("keydown", onKey, true);
    session.doc?.removeEventListener("keyup", onKeyUp, true);
    session.overlay = null;
    session.doc = null;
  }

  // Shifts are whole percentages.
  const round = (value) => Math.round(value) || 0;

  function setShift(key, x, y) {
    const shift = session.shifts.get(key);
    if (!shift) return;
    shift.x = round(x);
    shift.y = round(y);
    requestShow();
  }

  function resetSelected() {
    const shift = session?.shifts.get(session.selected);
    if (!shift) {
      showToast("Click a node first.");
      return;
    }
    setShift(session.selected, 0, 0);
    redrawLinkedBanner();
  }

  function resetAll() {
    if (!session) return;
    session.shifts.forEach((shift, key) => setShift(key, 0, 0));
    redrawLinkedBanner();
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

  // Puts the session's shifts on the board, exactly as a render would, and
  // draws the rings over the result.
  function show() {
    // Also runs while the page is rendered on the server, where there is no
    // document; there is never a session there.
    if (!session) return;
    const board = getBoard();
    if (!board) return;
    const items = collect(board);
    // Partway through a render there are no nodes to find.
    if (!items.length) return;
    session.items = items;
    items.forEach(({ key, holder }) => {
      const shift = session.shifts.get(key);
      if (shift) holder.style.transform = transformOf(shift);
    });
    // Straight banners are measured off the cells, shift and all.
    previewWindow().addTrackBanners?.(board);
    draw(board);
  }

  // The banner painted along banner-links follows the nodes too, but painting
  // it is too slow to do on every frame of a drag.
  function redrawLinkedBanner() {
    requestAnimationFrame(() => {
      const board = session && getBoard();
      if (board) previewWindow().drawLinkedTrackBanner?.(board);
    });
  }

  // Something else (a custom icon finishing loading) can render the board
  // mid-session, which puts the shifts from before the session back.
  $: previewRenders, show();

  // ---- Bounds --------------------------------------------------------------
  // A shift is a plain CSS translate, so nothing stops a node going anywhere.
  // What stops it being seen is the board: every box around the presence panel
  // that clips its contents cuts the node off, and the Growth panel is stacked
  // above the presence panel, so a node that slides under it is hidden.

  function measureLimits(board) {
    const win = board.ownerDocument.defaultView;
    const clip = { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity };
    for (let el = board.querySelector("presence-tracks"); el; el = el.parentElement) {
      const style = win.getComputedStyle(el);
      if (style.overflowX !== "visible" || style.overflowY !== "visible") {
        const box = el.getBoundingClientRect();
        clip.left = Math.max(clip.left, box.left);
        clip.top = Math.max(clip.top, box.top);
        clip.right = Math.min(clip.right, box.right);
        clip.bottom = Math.min(clip.bottom, box.bottom);
      }
      if (el === board) break;
    }
    const growth = board.querySelector("growth")?.getBoundingClientRect() ?? null;
    return { clip, growth };
  }

  // The part of a node that is looked at: its ring and the text under it.
  function nodeBox(node) {
    const parts = [node.getElementsByTagName("ring-icon")[0], ...node.querySelectorAll("subtext")]
      .filter(Boolean)
      .map((el) => el.getBoundingClientRect())
      .filter((box) => box.width && box.height);
    if (!parts.length) return node.getBoundingClientRect();
    return {
      left: Math.min(...parts.map((box) => box.left)),
      top: Math.min(...parts.map((box) => box.top)),
      right: Math.max(...parts.map((box) => box.right)),
      bottom: Math.max(...parts.map((box) => box.bottom)),
    };
  }

  /** "" if the node shows in full, else what is wrong with where it is. */
  function outOfBounds(box, { clip, growth }) {
    if (
      growth &&
      box.left < growth.right - SLACK &&
      box.right > growth.left + SLACK &&
      box.top < growth.bottom - SLACK &&
      box.bottom > growth.top + SLACK
    ) {
      return "Out of bounds: hidden behind Growth";
    }
    if (
      box.left < clip.left - SLACK ||
      box.right > clip.right + SLACK ||
      box.top < clip.top - SLACK ||
      box.bottom > clip.bottom + SLACK
    ) {
      return "Out of bounds: cut off at the edge";
    }
    return "";
  }

  // ---- Drawing -------------------------------------------------------------

  const make = (parent, styles, text = "") => {
    const el = parent.ownerDocument.createElement("node-shift-mark");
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
    transform: "translateX(-50%)",
  };

  // The overlay sits beside the preview's <body>, not in it, so a render does
  // not remove it and it can never reach a saved file or an export.
  function draw(board) {
    const doc = board.ownerDocument;
    if (session.doc !== doc) {
      removeOverlay();
      const overlay = doc.createElement("node-shift-overlay");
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
      doc.addEventListener("keyup", onKeyUp, true);
      session.overlay = overlay;
      session.doc = doc;
    }
    const { overlay, items, shifts, selected } = session;
    overlay.replaceChildren();

    const limits = measureLimits(board);
    const marks = items.map((item) => {
      const ring = item.node.getElementsByTagName("ring-icon")[0] || item.node;
      return {
        ...item,
        ring: ring.getBoundingClientRect(),
        problem: outOfBounds(nodeBox(item.node), limits),
        picked: item.key === selected,
      };
    });
    session.out = marks.filter(({ problem }) => problem).length;

    // The picked node last, so its ring is the one a drag takes hold of.
    marks
      .sort((a, b) => a.picked - b.picked)
      .forEach(({ key, ring, problem, picked }) => {
        const color = problem ? OVER : GLOW;
        const outline = make(overlay, {
          left: `${ring.left}px`,
          top: `${ring.top}px`,
          width: `${ring.width}px`,
          height: `${ring.height}px`,
          borderRadius: "50%",
          border: `${picked ? 4 : 2}px solid ${color}`,
          background: picked ? "rgba(102,204,255,.18)" : "transparent",
          boxShadow: "0 0 0 1px rgba(0,0,0,.55)",
          cursor: "move",
        });
        outline.dataset.key = key;
        const shift = shifts.get(key);
        const label = problem || (picked || moved(shift) ? `${shift.x} ; ${shift.y}` : "");
        if (!label) return;
        // Above the ring, or under it where there is no room above.
        const above = ring.top >= 26;
        make(
          overlay,
          {
            ...tag,
            left: `${ring.left + ring.width / 2}px`,
            top: above ? `${ring.top - 24}px` : `${ring.bottom + 4}px`,
            color: problem ? OVER : "#fff",
          },
          label
        );
      });
  }

  // ---- Moving --------------------------------------------------------------

  // -1 if the node's own left-to-right runs right-to-left on screen.
  function mirrorSign(el) {
    const win = el.ownerDocument.defaultView;
    let sign = 1;
    for (let node = el.parentElement; node; node = node.parentElement) {
      const transform = win.getComputedStyle(node).transform;
      if (transform && transform !== "none" && new win.DOMMatrixReadOnly(transform).a < 0) {
        sign = -sign;
      }
    }
    return sign;
  }

  // A shift is a percentage of the box it is put on. Board px -> that.
  function movedBy(key, dx, dy, from) {
    const item = session.items.find((it) => it.key === key);
    if (!item) return;
    const box = item.holder.getBoundingClientRect();
    if (!box.width || !box.height) return;
    setShift(
      key,
      from.x + ((mirrorSign(item.holder) * dx) / box.width) * 100,
      from.y - (dy / box.height) * 100
    );
  }

  function onDown(event) {
    const { key } = event.target.dataset;
    if (event.button) return;
    event.preventDefault();
    session.selected = key ?? null;
    if (key) {
      const { x, y } = session.shifts.get(key);
      session.drag = { key, px: event.clientX, py: event.clientY, from: { x, y } };
      session.overlay.setPointerCapture(event.pointerId);
      session.overlay.style.cursor = "move";
    }
    requestShow();
  }

  function onMove(event) {
    if (!session?.drag) return;
    const { key, px, py, from } = session.drag;
    movedBy(key, event.clientX - px, event.clientY - py, from);
  }

  function onUp() {
    if (!session?.drag) return;
    session.drag = null;
    session.overlay.style.cursor = "";
    redrawLinkedBanner();
  }

  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

  // Heard in both documents: focus is wherever the user last clicked.
  function onKey(event) {
    if (!session) return;
    const arrow = ARROWS[event.key];
    if (arrow) {
      const shift = session.shifts.get(session.selected);
      if (!shift) return;
      // One percent a press: a board px is less than that on a tall cell.
      const step = event.shiftKey ? 10 : 1;
      setShift(session.selected, shift.x + arrow[0] * step, shift.y - arrow[1] * step);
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

  function onKeyUp(event) {
    if (session && ARROWS[event.key]) redrawLinkedBanner();
  }

  function cancel() {
    session.shifts.forEach((shift) => Object.assign(shift, shift.start));
    endSession();
  }

  function resetShifts() {
    formTracks(spiritBoard).forEach(([, nodes]) =>
      nodes.forEach((node) => {
        const { x, y } = readShift(node.effect);
        if (x || y) node.effect = writeShift(node.effect, 0, 0);
      })
    );
    spiritBoard = spiritBoard;
    renderPreview();
  }

  onDestroy(() => {
    if (session) cancel();
  });
</script>

<svelte:window on:keydown|capture={onKey} on:keyup|capture={onKeyUp} />

<div class="control mb-2">
  <button
    id="moveNodesButton"
    class="button is-warning is-light is-small row-button"
    on:click={start}>Manually Move Presence Nodes</button>
  {#if shifted}
    <button class="button is-warning is-light is-small row-button" on:click={resetShifts}
      >Reset Node Positions</button>
  {/if}
</div>
