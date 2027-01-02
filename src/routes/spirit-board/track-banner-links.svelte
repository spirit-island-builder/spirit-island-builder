<script>
  // Picks which presence nodes the track banner connects (Finder, Serpent).
  //
  // Linking happens on the board, in a session like Manually Place: the rest of
  // the page is dimmed, every presence node on the board gets a ring and every
  // link a line, and nodes are clicked one after another, each joined
  // to the one before. Only the links are saved; the renderer paints the banner.
  import { tick, onDestroy } from "svelte";
  import {
    addBannerLink,
    removeBannerLink,
    defaultBannerLinks,
    isFirstNode,
  } from "./track-banner-links";

  export let spiritBoard;
  /** Dims the page around the preview: PreviewFrame.focusOn. */
  export let focusPreview = () => null;
  /** Changes whenever the preview has finished rendering. */
  export let previewRenders = 0;

  // Board px. A click this near a node's centre is that node, and this near a
  // link's centre line is that link.
  const NODE_REACH = 65;
  // The X on each link that removes it: how big it is drawn, and how near a
  // click has to be. Small, because between neighbouring nodes there is only
  // a sliver of room, and a click on an X wins over the node rings around it.
  const REMOVE_RADIUS = 13;
  const REMOVE_REACH = 17;
  const NODE_RADIUS = 58;
  const SVG = "http://www.w3.org/2000/svg";

  // True while the session runs.
  let linking = false;
  let endSession = null;
  // Where the preview has put the nodes: {width, height, nodes: {e1: {x, y}}},
  // plus where the presence panel itself is on the board: {left, top}.
  let layout = null;
  // The node the next click is joined to, or null between paths.
  let selected = null;
  // The preview document the listeners are on, while they are on.
  let boardDocument = null;

  $: links = spiritBoard.presenceTrack.bannerLinks || [];
  $: energyNodes = spiritBoard.presenceTrack.energyNodes;
  $: playsNodes = spiritBoard.presenceTrack.playsNodes;

  const previewWindow = () => document.getElementById("preview-iframe")?.contentWindow;

  // The preview is the only thing that knows where middle() nodes, split
  // nodes and spacers end up, so ask it rather than guess.
  async function measure() {
    if (!linking) return;
    await tick();
    const measured = previewWindow()?.getTrackBannerLayout?.() ?? null;
    // Every new link re-renders the board, and partway through a render there
    // are no nodes to find. Keep the last picture, and the node being linked
    // from, until the board is back.
    if (!measured || !Object.keys(measured.nodes).length) return;
    const preview = previewWindow();
    const box = preview.document.querySelector("presence-tracks").getBoundingClientRect();
    layout = { ...measured, left: box.left + preview.scrollX, top: box.top + preview.scrollY };
    if (selected && !layout.nodes[selected]) {
      selected = null;
    }
  }
  $: previewRenders, linking, measure();

  $: nodes = Object.entries(layout?.nodes ?? {}).map(([name, at]) => ({ name, ...at }));

  // Links to nodes the track does not have (yet) are kept but not drawn.
  $: lines = links
    .map((link) => {
      const [a, b] = link.split("-");
      const [from, to] = [layout?.nodes[a], layout?.nodes[b]];
      return from && to ? { a, b, from, to, remove: removeSpot(a, b, from, to) } : null;
    })
    .filter(Boolean);

  // Where a link's X goes: its midpoint, unless a node sits there (a link that
  // skips over a node), in which case a quarter of the way along instead.
  function removeSpot(a, b, from, to) {
    const spots = [0.5, 0.25, 0.75].map((t) => ({
      x: from.x + (to.x - from.x) * t,
      y: from.y + (to.y - from.y) * t,
    }));
    const others = Object.entries(layout.nodes).filter(([name]) => name !== a && name !== b);
    const clear = (spot) =>
      others.every(
        ([, at]) => Math.hypot(at.x - spot.x, at.y - spot.y) > NODE_RADIUS + REMOVE_RADIUS
      );
    return spots.find(clear) ?? spots[0];
  }

  // The renderer runs each track's first node in from the left edge once it is
  // linked. Drawn so the picture matches the banner; it is not a link.
  // It can be broken, and put back, at the mark where it meets the edge.
  $: noEdge = spiritBoard.presenceTrack.bannerNoEdge || [];
  $: leadIns = [...new Set(lines.flatMap((line) => [line.a, line.b]))]
    .filter(isFirstNode)
    .map((name) => ({
      name,
      at: layout.nodes[name],
      broken: noEdge.includes(name),
      mark: { x: REMOVE_RADIUS + 2, y: layout.nodes[name].y },
    }));

  $: banner = spiritBoard.nameAndArt.bannerPath;

  function setLinks(newLinks) {
    spiritBoard.presenceTrack.bannerLinks = newLinks;
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }

  // Every click is joined to the click before it, so a path is clicked out
  // node by node. Going over a link that is already there leaves it alone;
  // links are removed with their X. Clicking the same node twice in a row ends
  // the path (a double-click does that in one go); the next click then starts
  // a new one.
  function pick(name) {
    if (selected === name) {
      selected = null;
      return;
    }
    const from = selected;
    selected = name;
    if (from) {
      const joined = addBannerLink(links, from, name);
      if (joined.length !== links.length) {
        setLinks(joined);
      }
    }
  }

  function toggleEdge(name) {
    selected = null;
    spiritBoard.presenceTrack.bannerNoEdge = noEdge.includes(name)
      ? noEdge.filter((other) => other !== name)
      : [...noEdge, name];
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }

  function removeLink(a, b) {
    selected = null;
    setLinks(removeBannerLink(links, a, b));
  }

  function linkInOrder() {
    selected = null;
    spiritBoard.presenceTrack.bannerNoEdge = [];
    setLinks(
      defaultBannerLinks(
        energyNodes.length,
        playsNodes.length,
        (spiritBoard.presenceTrack.additionalTracks || []).map(
          (track) => track.additionalNodes.length
        )
      )
    );
  }

  function clearLinks() {
    selected = null;
    spiritBoard.presenceTrack.bannerNoEdge = [];
    setLinks([]);
  }

  function setCurved(curved) {
    spiritBoard.presenceTrack.bannerCurved = curved;
    spiritBoard = spiritBoard;
    document.getElementById("updateButton").click();
  }

  function startLinking() {
    endSession = focusPreview({
      title: "Linking track nodes.",
      hint:
        "Click a node, then the next, and the next: each is joined to the one before. " +
        "Click the same node twice to end a path, then start another anywhere. " +
        "Click the X on a link to remove it. The X at the left edge cuts a track's run in " +
        "from the edge, and the + there puts it back.",
      buttons: [
        { label: "Link each track in order", action: linkInOrder },
        { label: "Clear links", action: clearLinks },
        {
          label: "Straight / curved",
          action: () => setCurved(!spiritBoard.presenceTrack.bannerCurved),
        },
      ],
      onEnd: () => {
        linking = false;
        selected = null;
        endSession = null;
      },
    });
    linking = Boolean(endSession);
  }

  // On the preview document, in the capture phase: a click inside the presence
  // panel is ours and goes no further, so it does not also open a form section.
  // The click is placed by where it landed rather than by what it hit, since
  // the presence table ignores the pointer.
  function boardClick(event) {
    const preview = previewWindow();
    const panel = preview?.document.querySelector("presence-tracks");
    const now = preview?.getTrackBannerLayout?.();
    if (!panel || !now) return;
    const box = panel.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    event.preventDefault();
    event.stopPropagation();
    if (x < 0 || y < 0 || x > box.width || y > box.height) return;

    // An X first: it sits inside the reach of the nodes either side of it.
    const removed = lines.find(
      ({ remove }) => Math.hypot(remove.x - x, remove.y - y) <= REMOVE_REACH
    );
    if (removed) {
      removeLink(removed.a, removed.b);
      return;
    }
    const edge = leadIns.find(({ mark }) => Math.hypot(mark.x - x, mark.y - y) <= REMOVE_REACH);
    if (edge) {
      toggleEdge(edge.name);
      return;
    }
    const node = Object.entries(now.nodes).find(
      ([, at]) => Math.hypot(at.x - x, at.y - y) <= NODE_REACH
    );
    if (node) {
      pick(node[0]);
    } else {
      selected = null;
    }
  }

  // Escape ends the path being drawn, or the session if there is none.
  function onEscape(event) {
    if (event.key !== "Escape" || !linking) return;
    if (selected) {
      selected = null;
    } else {
      endSession?.();
    }
  }

  function leaveBoard() {
    if (!boardDocument) return;
    boardDocument.removeEventListener("click", boardClick, true);
    boardDocument.removeEventListener("keydown", onEscape);
    boardDocument.querySelectorAll("track-link-overlay").forEach((el) => el.remove());
    boardDocument = null;
  }

  // The picture over the presence panel: a ring round each node and a line
  // along each link, with the board itself in view underneath. It is only something to look at; boardClick does the
  // clicking. It sits beside the preview's <body>, not in it: every new link
  // re-renders the board, which empties the body, and the picture should not
  // blink off while that happens. Nothing outside the body is ever saved or
  // exported.
  function drawOverlay(board) {
    board.querySelectorAll("track-link-overlay").forEach((el) => el.remove());
    if (!layout) return;
    const overlay = board.createElement("track-link-overlay");
    overlay.style.cssText =
      "position:absolute;z-index:1000;cursor:pointer;" +
      `left:${layout.left}px;top:${layout.top}px;width:${layout.width}px;height:${layout.height}px;`;
    const svg = board.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", `0 0 ${layout.width} ${layout.height}`);
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    // a dark edge, so white reads on parchment and on any banner
    svg.style.filter = "drop-shadow(0 0 3px #000) drop-shadow(0 0 1px #000)";
    const add = (tag, attributes, text) => {
      const el = board.createElementNS(SVG, tag);
      Object.entries(attributes).forEach(([name, value]) => el.setAttribute(name, value));
      if (text) el.textContent = text;
      svg.appendChild(el);
    };
    // Links are a thin line down the middle of where the banner runs, so the
    // banner itself stays in view (and a link shows even with no banner set).
    const line = { "stroke": "#fff", "stroke-width": 8, "stroke-linecap": "round" };
    leadIns
      .filter(({ broken }) => !broken)
      .forEach(({ at }) =>
        add("line", {
          ...line,
          "stroke-dasharray": "4 16",
          "x1": 0,
          "y1": at.y,
          "x2": at.x,
          "y2": at.y,
        })
      );
    lines.forEach(({ from, to }) =>
      add("line", { ...line, x1: from.x, y1: from.y, x2: to.x, y2: to.y })
    );
    // Nodes are rings, so the board's own node shows through each one.
    nodes.forEach((node) => {
      const picked = node.name === selected;
      add("circle", {
        "cx": node.x,
        "cy": node.y,
        "r": NODE_RADIUS,
        "fill": picked ? "rgba(62, 142, 208, 0.35)" : "none",
        "stroke": picked ? "#3e8ed0" : "#fff",
        "stroke-width": picked ? 12 : 7,
      });
    });
    // Last, so each link's X is on top of the rings it sits between.
    // A red X takes something away; a green + (the X turned upright) puts a
    // broken run in from the edge back.
    const mark = ({ x, y }, restores) => {
      const arm = REMOVE_RADIUS * (restores ? 0.55 : 0.42);
      add("circle", {
        "cx": x,
        "cy": y,
        "r": REMOVE_RADIUS,
        "fill": restores ? "#257953" : "#cc0f35",
        "stroke": "#fff",
        "stroke-width": 2,
      });
      (restores
        ? [
            [arm, 0],
            [0, arm],
          ]
        : [
            [arm, arm],
            [arm, -arm],
          ]
      ).forEach(([dx, dy]) =>
        add("line", {
          "x1": x - dx,
          "y1": y - dy,
          "x2": x + dx,
          "y2": y + dy,
          "stroke": "#fff",
          "stroke-width": 3,
          "stroke-linecap": "round",
        })
      );
    };
    lines.forEach(({ remove }) => mark(remove, false));
    leadIns.forEach((leadIn) => mark(leadIn.mark, leadIn.broken));
    overlay.appendChild(svg);
    board.documentElement.appendChild(overlay);
  }

  // Keeps the board in step with the session. Every render replaces the
  // board's body (and a reload its whole document), so this runs after each.
  function markBoard() {
    if (typeof document === "undefined") return;
    const boardNow = previewWindow()?.document ?? null;
    if (boardDocument && (boardDocument !== boardNow || !linking)) {
      leaveBoard();
    }
    if (!linking || !boardNow) return;
    if (!boardDocument) {
      boardNow.addEventListener("click", boardClick, true);
      boardNow.addEventListener("keydown", onEscape);
      boardDocument = boardNow;
    }
    drawOverlay(boardNow);
  }
  $: linking, selected, layout, nodes, lines, leadIns, markBoard();
  onDestroy(() => {
    endSession?.();
    leaveBoard();
  });
</script>

<svelte:window on:keydown={onEscape} />

<div class="field">
  <p class="help mt-0 mb-1">
    For tracks like Finder or Serpent. Click "Set Links" to choose which nodes the banner joins. It
    is drawn with the Banner Art above, and the Tracks Vertical Scale sets how wide the band is.
    Works best with uniform banner art.
    {#if links.length && !banner}
      <strong>Pick the Banner Art above to see the links.</strong>
    {/if}
  </p>
  <div class="buttons mb-0">
    <button class="button is-info is-small mb-0" on:click={startLinking}>Set Links</button>
    <button class="button is-small is-light mb-0" on:click={clearLinks} disabled={!links.length}
      >Clear links</button>
  </div>
  <label class="checkbox is-size-7 mt-1">
    <input
      type="checkbox"
      id="trackBannerCurved"
      checked={Boolean(spiritBoard.presenceTrack.bannerCurved)}
      on:change={(event) => setCurved(event.target.checked)} />
    Curved: bend the banner through the nodes instead of running straight between them
  </label>
</div>
