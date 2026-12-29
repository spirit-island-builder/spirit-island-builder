"use strict";

/* global replaceIcon */
/* global checkOverflowHeight */
/* global checkOverflowWidth */
/* global processRulesText */
/* global getRangeModel */
/* global escapeHTML, attrHTML, cssURL */
/* global lang, setLanguageFrom, translate, translateTerm */

// Verbose per-action logging for the growth pipeline. Flip on when debugging;
// keep off in production — it logs every action on every render.
const DEBUG = false;

/* exported startMain */
async function startMain() {
  console.log("Spirit Board startMain");
  if (document.getElementsByTagName("board")[0]) {
    if (DEBUG) {
      console.log("CREATING SPIRIT BOARD");
    }
    const board = document.querySelectorAll("board")[0];
    setLanguageFrom(board);
    if (DEBUG) {
      console.log("found language " + lang);
    }

    // Cached values depend on `lang` and on custom icon names read from the
    // DOM, both of which can change between renders. The iframe is not
    // reloaded (PreviewFrame.updateSrc reuses srcdoc), so this module's state
    // outlives the body swap — start each render with an empty cache.
    _iconNameCache.clear();

    await setupCustomIcons();

    buildGrowthPanel();

    buildPresenceTracks();

    parseInnatePowers();

    buildSpecialRules();

    const html = board.innerHTML;
    board.innerHTML = replaceIcon(html);

    // dynamicResizing decides line breaks and widths from text measurements,
    // so it must run with the final fonts — fallback-font metrics differ and
    // produce mis-sized boards. Fonts load lazily on first use: force one
    // style/layout pass so the browser starts fetching any @font-face the new
    // content needs, then wait for those loads to finish. On re-renders the
    // iframe document (and its fonts) are reused, so this resolves instantly.
    void board.offsetHeight;
    if (document.fonts) {
      await document.fonts.ready;
    } else {
      // Fallback for browsers without the CSS Font Loading API
      await waitPromise(200);
    }
    dynamicResizing();
    addImages(board);
    addTrackBanners(board);
    await drawLinkedTrackBanner(board);
    tagSectionHeadings();
    addCustomOverlayImages(board);
    // Last, so it is on top of everything above (see board-frame in layout.css).
    board.appendChild(document.createElement("board-frame"));

    return 1;
  } else {
    console.log("nice try, this is not a spirit board!");
  }

  // Added this so that the startMain call from preview-frame can await the async part of startMain
  async function waitPromise(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }
}

// Option-extraction regexes shared by the growth action renderers.
// _innerParenRegex captures up to the first ')'; _outerParenRegex captures
// greedily to the last ')' (tolerating one level of nested parentheses).
// Which one an action uses is part of its historical parsing behavior.
const _innerParenRegex = /\(([^)]+)\)/;
const _outerParenRegex = /\(\s*(.+)\s*\)/;

// Separator splits that ignore anything inside parentheses: reaching a ')'
// without first passing a '(' means the separator was inside a group. The ';'
// one divides a <growth-group values="..."> list into actions, the ',' one
// divides the options of or()/then() and presence-track(). Both matter because
// presence node options carry separators of their own —
// presence-node(split(fire;animal)) is one action, and
// presence-track(2,custom(Gain 1 Rot;custom1)) is two nodes.
const _semicolonOutsideParensRegex = /;(?![^(]*\))/;
const _commaOutsideParensRegex = /,(?![^(]*\))/;

// Comma-split an options string, trimming whitespace around each option so
// "gain-energy(2, dahan)" parses like "gain-energy(2,dahan)". Trimming is
// edge-only: multi-word text options keep their internal spaces. IconName has
// always trimmed its options, so this makes the icon side agree with the text side.
function _splitOptions(optionsString) {
  return optionsString.split(",").map((str) => str.trim());
}

function addImages(board) {
  if (DEBUG) {
    console.log("ADDING IMAGES");
  }
  const spiritImage = board.getAttribute("spirit-image");
  board.removeAttribute("spirit-image");
  const artistCredit = board.getElementsByTagName("artist-name");
  const spiritBorder = board.getAttribute("spirit-border");
  board.removeAttribute("spirit-border");
  const spiritNamePanel = board.querySelectorAll("spirit-name")[0];
  let imageSize = board.getAttribute("spirit-image-scale");
  board.removeAttribute("spirit-image-scale");
  // A bare number (no units) is assumed to be a percentage
  if (imageSize && /^\s*\d*\.?\d+\s*$/.test(imageSize)) {
    imageSize = imageSize.trim() + "%";
  }
  // Optional offset in px from the art's default spot (top-left of the board).
  // Files without the attributes produce exactly the style they always did.
  let imageOffset = "";
  [
    ["spirit-image-x", "left"],
    ["spirit-image-y", "top"],
  ].forEach(([attribute, property]) => {
    const px = parseFloat(board.getAttribute(attribute));
    board.removeAttribute(attribute);
    if (px) {
      imageOffset += ` ${property}:${px}px;`;
    }
  });

  const spiritNameText = document.createElement("spirit-name-text");
  spiritNameText.innerHTML = spiritNamePanel.innerHTML;
  spiritNamePanel.innerHTML = "";
  spiritNamePanel.appendChild(spiritNameText);

  const specialRules = board.querySelectorAll("special-rules-container")[0];
  let height = specialRules.getAttribute("height");
  if (!height) {
    const computedStyle = window.getComputedStyle(specialRules);
    height = computedStyle.getPropertyValue("height");
  }

  //Scale Spirit Name if too large
  let nameFontSize = parseFloat(
    window.getComputedStyle(spiritNameText, null).getPropertyValue("font-size")
  );
  while (checkOverflowWidth(spiritNameText, 0)) {
    nameFontSize -= 1;
    spiritNameText.style.fontSize = nameFontSize + "px";
    if (nameFontSize < 32) {
      if (DEBUG) {
        console.log("too small, break");
      }
      break;
    }
  }

  if (spiritBorder) {
    const spiritBorderSize = board.getAttribute("spirit-border-scale");
    const spiritNameArt = document.createElement("spirit-name-art");
    spiritNamePanel.appendChild(spiritNameArt);
    spiritNameArt.style.backgroundImage = cssURL(spiritBorder);
    const borderHeight = spiritBorderSize !== null ? spiritBorderSize : "100px";
    spiritNameArt.style.backgroundSize = `705px ${borderHeight}`;
  }
  if (spiritImage) {
    //Image now scales to fill gap. 'imageSize' allows the user to specify what % of the gap to cover
    // Both values come from the loaded file: serialize them as an escaped
    // attribute so a quote in either cannot break out of the style="".
    const spiritImageStyle = attrHTML(
      "style",
      `height:${imageSize};${imageOffset} background-image: ${cssURL(spiritImage)};`
    );
    board.innerHTML = `<spirit-image-holder><spirit-image class="spirit-image"${spiritImageStyle}>
      </spirit-image></spirit-image-holder>${board.innerHTML}`;
    artistCredit[0].style.display = "block";
    artistCredit[0].innerHTML = "Artist Credit: " + artistCredit[0].innerHTML;
  }

  //Add Meeple
  const spiritName = board.getElementsByTagName("spirit-name");
  spiritName[0].outerHTML += "<custom-meeple></custom-meeple>";
  spiritName[0].outerHTML += "<created-with>spiritislandbuilder.com</created-with>";
}

// Height of a presence node in px; banner art is centered on the track using it.
const PRESENCE_NODE_HEIGHT = 130;

function addTrackBanners(board) {
  const presenceTracks = board.getElementsByTagName("presence-tracks")[0];

  // Check for Combined Banner
  let combinedBanner = board.getElementsByClassName("combined-track")[0];
  if (combinedBanner) {
    if (DEBUG) {
      console.log("Combined banner");
      console.log(combinedBanner);
    }
    presenceTracks.appendChild(combinedBanner);
    let table = document.getElementById("presence-table");
    let tableRows = presenceTracks.getElementsByTagName("tr");
    let firstRowNodes = tableRows[0].getElementsByTagName("presence-node");
    let lastRowNodes = tableRows[tableRows.length - 1].getElementsByTagName("presence-node");
    let tracksHeight =
      lastRowNodes[1].getBoundingClientRect().top -
      firstRowNodes[1].getBoundingClientRect().top +
      PRESENCE_NODE_HEIGHT;
    let trackTop =
      firstRowNodes[1].getBoundingClientRect().top -
      presenceTracks.getBoundingClientRect().top +
      tracksHeight / 2;
    combinedBanner.style.top = trackTop + "px";
    combinedBanner.style.width = table.getBoundingClientRect().width + "px";
    combinedBanner.style.height = tracksHeight + "px";
    if (DEBUG) {
      console.log(tracksHeight);
    }
  } else {
    // Default: Not combined track
    if (DEBUG) {
      console.log("Default track art");
    }
    const tracks = Array.from(presenceTracks.getElementsByTagName("tr"));
    // Presence track banners only. createTrackBannerArt parks those on <board>
    // for this loop to adopt, but a growth presence-track() nests its own inside
    // the row it belongs to — appending those to <presence-tracks> below would
    // tear them out of the growth panel.
    const bannerArts = Array.from(board.getElementsByTagName("track-banner-art")).filter(
      (banner) => !banner.closest("growth")
    );
    const bannerTags = bannerArts.map((banner) => banner.className);
    bannerArts.forEach((banner) => {
      presenceTracks.appendChild(banner);
    });
    tracks.forEach((track) => {
      let nodes = track.getElementsByTagName("td");
      let trackType = track.id;
      let trackWidth =
        nodes[nodes.length - 1].getBoundingClientRect().right -
        nodes[0].getBoundingClientRect().left;
      let trackTop =
        nodes[1].getBoundingClientRect().top +
        PRESENCE_NODE_HEIGHT / 2 -
        presenceTracks.getBoundingClientRect().top;
      if (track.classList.contains("has-split-node")) {
        trackTop += parseFloat(
          window.getComputedStyle(nodes[1]).getPropertyValue("padding-top").replace(/px/, "")
        );
      }
      let banner = bannerArts[bannerTags.indexOf(trackType)];
      if (banner) {
        banner.style.width = trackWidth + "px";
        banner.style.top = trackTop + "px";
      }
    });
  }

  addGrowthTrackBanners(board);
}

// Growth presence-track() banners. Unlike the presence tracks these already sit
// inside the element they belong to, so nothing has to be reparented — but both
// ends still need measuring:
//   top   — centered on the node row, the same PRESENCE_NODE_HEIGHT / 2 offset
//           the real tracks use, taken from the first node so the growth
//           margins are accounted for.
//   left  — the art starts at the growth panel's edge, the way the presence
//           track banners start at the edge of theirs. Width grows by exactly
//           the same amount, so the right end stays on the last node.
function addGrowthTrackBanners(board) {
  const growthTracks = Array.from(board.querySelectorAll("growth presence-track"));
  growthTracks.forEach((track) => {
    const banner = track.getElementsByTagName("track-banner-art")[0];
    const node = track.getElementsByTagName("presence-node")[0];
    const growthPanel = track.closest("growth");
    if (!banner || !node || !growthPanel) {
      return;
    }
    const trackRect = track.getBoundingClientRect();
    banner.style.top =
      node.getBoundingClientRect().top + PRESENCE_NODE_HEIGHT / 2 - trackRect.top + "px";
    const leftOverhang = trackRect.left - growthPanel.getBoundingClientRect().left;
    banner.style.left = -leftOverhang + "px";
    banner.style.width = trackRect.width + leftOverhang + "px";
  });
}

// ===== Linked track banner =====
// For tracks that are not two straight rows (Serpent, Finder):
//
//   <presence-tracks banner-links="e1-e2 e2-e3 e3-p3 ...">
//
// Each link joins two presence nodes: e<n> / p<n> is the nth value of the
// energy / card-play track, counting from 1 and counting middle() values, and
// a<t>.<n> the nth value of the t-th <additional-track>. A
// track's first node, once linked, also gets a run in from the left edge of
// the panel, which is where a straight banner starts. With links present the
// track banner is not stretched over a row: it is painted along the links, on
// a canvas, once the nodes have been laid out. The image comes from the first
// banner set of presence-tracks, energy-track and card-play-track, and that
// element's banner-v-scale sets the band's width.
//
// banner-no-edge="p1 a1.1" names the first nodes that do not get that run in
// from the left edge.
//
// banner-curved="true" bends the banner through the nodes in one smooth curve
// instead of running straight from each node to the next.
//
// Only the links are saved. The picture is redrawn from where the nodes land.

// The banner image's full height covers this many px at 100% scale — the
// height of a straight track's <track-banner-art>.
const LINKED_BANNER_BAND = 130;
// Canvas pixels per board pixel, so the banner stays sharp in a 2x export.
const LINKED_BANNER_PX = 2;
// A banner runs straight on through a node only if it turns less than this
// many degrees there; otherwise the two links are separate strokes.
const LINKED_BANNER_MAX_TURN = 80;
// A curved banner rounds a corner off, so it can take a sharper one.
const LINKED_BANNER_MAX_TURN_CURVED = 120;
// A curve is painted as straight pieces about this many board px long.
const LINKED_BANNER_CURVE_STEP = 8;
// At a node nothing else links to, the banner ends as a straight one does:
// fading out over the node, and gone this many board px past its centre.
const LINKED_BANNER_DEAD_END = 24;

// What buildPresenceTracks found for this render: {src, scale, links, curved,
// noEdge}, or null.
let _linkedBanner = null;
// The last picture drawn. A form edit re-renders the whole board, and most
// edits leave the nodes, the links and the image where they were.
const _linkedBannerCache = { key: "", url: "" };

// The names banner-links gives nodes: e3, p1, a2.4.
const LINKED_BANNER_END = /^(?:[ep]|a[1-9]\d*\.)[1-9]\d*$/;

// "e1-e2 e2-p3" -> [["e1","e2"],["e2","p3"]]. Anything malformed is dropped.
function parseBannerLinks(text) {
  const seen = new Set();
  const links = [];
  (text || "").split(/\s+/).forEach((link) => {
    const ends = link.split("-");
    if (ends.length !== 2 || !ends.every((end) => LINKED_BANNER_END.test(end))) {
      return;
    }
    const [a, b] = ends;
    if (a === b || seen.has(`${a}-${b}`) || seen.has(`${b}-${a}`)) {
      return;
    }
    seen.add(`${a}-${b}`);
    links.push([a, b]);
  });
  return links;
}

// Read before buildPresenceTracks replaces the track templates with the table.
function _linkedBannerSource(presenceTable) {
  const links = parseBannerLinks(presenceTable.getAttribute("banner-links"));
  if (!links.length) {
    return null;
  }
  const templates = [
    presenceTable,
    presenceTable.getElementsByTagName("energy-track")[0],
    presenceTable.getElementsByTagName("card-play-track")[0],
  ];
  for (const template of templates) {
    const src = template ? template.getAttribute("banner") : "";
    if (src && src !== "null") {
      return {
        src,
        scale: template.getAttribute("banner-v-scale") || "",
        links,
        curved: presenceTable.getAttribute("banner-curved") === "true",
        noEdge: (presenceTable.getAttribute("banner-no-edge") || "").split(/\s+/),
      };
    }
  }
  return null;
}

// banner-v-scale as a share of LINKED_BANNER_BAND: "50%" -> 0.5, "65" (px) -> 0.5.
function _linkedBannerWidth(scale) {
  const number = parseFloat(scale);
  if (!(number > 0)) {
    return 1;
  }
  const width = /%\s*$/.test(scale) ? number / 100 : number / LINKED_BANNER_BAND;
  return Math.min(3, Math.max(0.1, width));
}

// Where the presence nodes are, relative to <presence-tracks>, under the names
// banner-links uses. The editor draws its link picker from this too.
/* exported getTrackBannerLayout */
function getTrackBannerLayout() {
  const presenceTracks = document.getElementsByTagName("presence-tracks")[0];
  if (!presenceTracks) {
    return null;
  }
  const origin = presenceTracks.getBoundingClientRect();
  const nodes = {};
  const rows = [
    [document.getElementById("energy-track"), "e"],
    [document.getElementById("plays-track"), "p"],
  ];
  Array.from(presenceTracks.getElementsByClassName("additional-track")).forEach((row, t) => {
    rows.push([row, `a${t + 1}.`]);
  });
  rows.forEach(([row, prefix]) => {
    if (!row) {
      return;
    }
    Array.from(row.getElementsByTagName("presence-node")).forEach((node, i) => {
      const ring = node.getElementsByTagName("ring-icon")[0] || node;
      const rect = ring.getBoundingClientRect();
      nodes[prefix + (i + 1)] = {
        x: rect.left + rect.width / 2 - origin.left,
        y: rect.top + rect.height / 2 - origin.top,
      };
    });
  });
  return { width: origin.width, height: origin.height, nodes };
}

async function drawLinkedTrackBanner(board) {
  const art = board.querySelector("track-banner-art.linked-track");
  if (!art || !_linkedBanner) {
    return;
  }
  const presenceTracks = board.getElementsByTagName("presence-tracks")[0];
  presenceTracks.appendChild(art);
  const layout = getTrackBannerLayout();

  // Links name nodes; the strokes need points.
  const points = [];
  const pointOf = new Map();
  const pointFor = (name) => {
    const node = layout.nodes[name];
    if (!node) {
      return -1; // a link to a node the track no longer has
    }
    if (!pointOf.has(name)) {
      pointOf.set(name, points.length);
      points.push([node.x, node.y]);
    }
    return pointOf.get(name);
  };
  const edges = [];
  _linkedBanner.links.forEach(([a, b]) => {
    const from = pointFor(a);
    const to = pointFor(b);
    if (from >= 0 && to >= 0) {
      edges.push([from, to]);
    }
  });
  // A straight banner starts flush with the panel's left edge, so a linked one
  // does too: each track's first node is joined to a point level with it and
  // off the left side, unless banner-no-edge says not to.
  Array.from(pointOf.keys()).forEach((first) => {
    if (/^(?:[ep]|a\d+\.)1$/.test(first) && !_linkedBanner.noEdge.includes(first)) {
      points.push([-LINKED_BANNER_BAND, layout.nodes[first].y]);
      edges.push([points.length - 1, pointOf.get(first)]);
    }
  });
  if (!edges.length || !(layout.width > 0) || !(layout.height > 0)) {
    art.remove();
    return;
  }

  const width = _linkedBannerWidth(_linkedBanner.scale);
  const key = JSON.stringify([
    _linkedBanner.src,
    _linkedBanner.curved,
    width,
    layout.width,
    layout.height,
    points,
    edges,
  ]);
  if (_linkedBannerCache.key !== key) {
    try {
      const texture = await _loadLinkedBannerTexture(_linkedBanner.src);
      const canvas = _paintLinkedBanner(texture, points, edges, {
        width,
        curved: _linkedBanner.curved,
        boardWidth: layout.width,
        boardHeight: layout.height,
      });
      _linkedBannerCache.url = canvas.toDataURL("image/png");
      _linkedBannerCache.key = key;
    } catch (error) {
      // The image did not load, or it is from another site and may not be read.
      console.warn("Linked track banner could not be drawn:", error);
      art.remove();
      return;
    }
  }
  const image = art.getElementsByTagName("img")[0];
  image.src = _linkedBannerCache.url;
  if (image.decode) {
    await image.decode().catch(() => {});
  }
}

// The banner image as premultiplied floats, no taller than the band it fills.
async function _loadLinkedBannerTexture(src) {
  const image = new Image();
  // Saved files often point at spiritislandbuilder.com, which is another site
  // when the builder runs anywhere else. A canvas may only read such an image
  // back if it was fetched with CORS (the site allows that).
  if (!/^(data|blob):/i.test(src)) {
    image.crossOrigin = "anonymous";
  }
  image.src = src;
  await image.decode();
  const maxHeight = LINKED_BANNER_BAND * LINKED_BANNER_PX;
  const shrink = Math.min(1, maxHeight / image.naturalHeight);
  const w = Math.max(2, Math.round(image.naturalWidth * shrink));
  const h = Math.max(2, Math.round(image.naturalHeight * shrink));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0, w, h);
  const bytes = context.getImageData(0, 0, w, h).data;
  const d = new Float32Array(bytes.length);
  for (let i = 0; i < bytes.length; i += 4) {
    const alpha = bytes[i + 3] / 255;
    d[i] = (bytes[i] / 255) * alpha;
    d[i + 1] = (bytes[i + 1] / 255) * alpha;
    d[i + 2] = (bytes[i + 2] / 255) * alpha;
    d[i + 3] = alpha;
  }
  return { w, h, d };
}

// Groups links into strokes. At every point its links are paired off by
// smallest turn, so a banner carries straight on where it can and only the
// leftover links end there. Returns lists of point indexes.
function _linkedBannerChains(points, edges, maxTurn) {
  const linksAt = points.map(() => []);
  edges.forEach(([a, b], e) => {
    linksAt[a].push(e);
    linksAt[b].push(e);
  });
  const farEnd = (e, n) => (edges[e][0] === n ? edges[e][1] : edges[e][0]);
  const onward = edges.map(() => ({})); // onward[e][n]: the link e continues as, through n
  points.forEach((point, n) => {
    const pairs = [];
    for (let i = 0; i < linksAt[n].length; i++) {
      for (let j = i + 1; j < linksAt[n].length; j++) {
        const from = points[farEnd(linksAt[n][i], n)];
        const to = points[farEnd(linksAt[n][j], n)];
        const angleIn = Math.atan2(point[1] - from[1], point[0] - from[0]);
        const angleOut = Math.atan2(to[1] - point[1], to[0] - point[0]);
        let turn = Math.abs(angleOut - angleIn);
        if (turn > Math.PI) {
          turn = 2 * Math.PI - turn;
        }
        pairs.push([(turn * 180) / Math.PI, linksAt[n][i], linksAt[n][j]]);
      }
    }
    pairs.sort((a, b) => a[0] - b[0]);
    const paired = new Set();
    pairs.forEach(([turn, e1, e2]) => {
      if (turn > maxTurn || paired.has(e1) || paired.has(e2)) {
        return;
      }
      paired.add(e1).add(e2);
      onward[e1][n] = e2;
      onward[e2][n] = e1;
    });
  });
  const used = edges.map(() => false);
  const follow = (e, n) => {
    const passed = [];
    while (onward[e][n] !== undefined && !used[onward[e][n]]) {
      e = onward[e][n];
      used[e] = true;
      n = farEnd(e, n);
      passed.push(n);
    }
    return passed;
  };
  const chains = [];
  edges.forEach(([a, b], e) => {
    if (used[e]) {
      return;
    }
    used[e] = true;
    const ahead = follow(e, b);
    const behind = follow(e, a);
    chains.push([...behind.reverse(), a, b, ...ahead]);
  });
  return chains;
}

// A stroke's points with a smooth curve run through them: the same points,
// with more in between, about `step` apart. A centripetal Catmull-Rom spline,
// which passes through every point and does not loop or overshoot at a tight
// corner. A stroke's two ends leave in a straight line.
function _linkedBannerCurve(path, step) {
  if (path.length < 3) {
    return path;
  }
  const mirrored = (about, point) => [2 * about[0] - point[0], 2 * about[1] - point[1]];
  const through = [
    mirrored(path[0], path[1]),
    ...path,
    mirrored(path[path.length - 1], path[path.length - 2]),
  ];
  const knot = (a, b) => Math.max(1e-6, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])));
  const mix = (a, b, ta, tb, t) => [
    (a[0] * (tb - t) + b[0] * (t - ta)) / (tb - ta),
    (a[1] * (tb - t) + b[1] * (t - ta)) / (tb - ta),
  ];
  const curve = [path[0]];
  for (let i = 1; i < through.length - 2; i++) {
    const [p0, p1, p2, p3] = [through[i - 1], through[i], through[i + 1], through[i + 2]];
    const t0 = 0;
    const t1 = t0 + knot(p0, p1);
    const t2 = t1 + knot(p1, p2);
    const t3 = t2 + knot(p2, p3);
    const pieces = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let piece = 1; piece < pieces; piece++) {
      const t = t1 + ((t2 - t1) * piece) / pieces;
      const a1 = mix(p0, p1, t0, t1, t);
      const a2 = mix(p1, p2, t1, t2, t);
      const a3 = mix(p2, p3, t2, t3, t);
      const b1 = mix(a1, a2, t0, t2, t);
      const b2 = mix(a2, a3, t1, t3, t);
      curve.push(mix(b1, b2, t1, t2, t));
    }
    curve.push(p2);
  }
  return curve;
}

// One stroke as line segments, each knowing how far along the stroke it starts.
function _linkedBannerStroke(path, extendStart, extendEnd, margin) {
  // A negative extension stops the stroke short of its last point instead:
  // that much is taken off the end, though never more than 45% of the stroke
  // from either end, so that a short one keeps a middle.
  const shortened = (points, by) => {
    const kept = points.slice();
    let left = by;
    while (left > 0 && kept.length > 1) {
      const end = kept[kept.length - 1];
      const before = kept[kept.length - 2];
      const length = Math.hypot(end[0] - before[0], end[1] - before[1]);
      if (length > left) {
        const share = (length - left) / length;
        kept[kept.length - 1] = [
          before[0] + (end[0] - before[0]) * share,
          before[1] + (end[1] - before[1]) * share,
        ];
        break;
      }
      left -= length;
      kept.pop();
    }
    return kept;
  };
  if (extendStart < 0 || extendEnd < 0) {
    let total = 0;
    for (let i = 1; i < path.length; i++) {
      total += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    }
    const most = total * 0.45;
    path = shortened(path, Math.min(most, Math.max(0, -extendEnd)));
    path = shortened(path.reverse(), Math.min(most, Math.max(0, -extendStart))).reverse();
    extendStart = Math.max(0, extendStart);
    extendEnd = Math.max(0, extendEnd);
  }
  const beyond = (from, to, by) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    return [to[0] + ((to[0] - from[0]) / length) * by, to[1] + ((to[1] - from[1]) / length) * by];
  };
  // +1 so both ends have a segment to project past, even when not extended
  const full = [
    beyond(path[1], path[0], extendStart + 1),
    ...path,
    beyond(path[path.length - 2], path[path.length - 1], extendEnd + 1),
  ];
  const segments = [];
  let along = 0;
  for (let i = 0; i < full.length - 1; i++) {
    const [ax, ay] = full[i];
    const [bx, by] = full[i + 1];
    const length = Math.hypot(bx - ax, by - ay);
    if (length < 1e-6) {
      continue;
    }
    segments.push({ ax, ay, dx: (bx - ax) / length, dy: (by - ay) / length, length, along });
    along += length;
  }
  const xs = full.map((point) => point[0]);
  const ys = full.map((point) => point[1]);
  return {
    segments,
    length: along,
    left: Math.min(...xs) - margin,
    top: Math.min(...ys) - margin,
    right: Math.max(...xs) + margin,
    bottom: Math.max(...ys) + margin,
  };
}

// Paints one stroke into `out` (straight-alpha RGBA bytes). Every pixel finds
// its nearest point on the stroke — how far along, how far across — and reads
// the banner image there, so the image runs along the path and its own brushed
// edge becomes the path's edge. The image's ends are skipped: its middle is
// read back and forth. The stroke's own ends fade out in a round cap.
function _paintLinkedBannerStroke(out, outW, outH, stroke, texture, offset, band, width) {
  const perTexel = band / texture.h; // canvas px per image px, along the stroke
  const perTexelAcross = perTexel * width; // ...and across it
  const start = texture.w * 0.12;
  const span = texture.w * 0.7;
  const radius = (band * width) / 2;
  const last = stroke.segments.length - 1;
  const x0 = Math.max(0, Math.floor(stroke.left));
  const x1 = Math.min(outW, Math.ceil(stroke.right));
  const y0 = Math.max(0, Math.floor(stroke.top));
  const y1 = Math.min(outH, Math.ceil(stroke.bottom));
  const data = texture.d;

  // A curved stroke is a lot of segments, and most are nowhere near any one
  // pixel: sort them into squares of the canvas by which they could reach.
  const cell = 64;
  const columns = Math.max(1, Math.ceil((x1 - x0) / cell));
  const rows = Math.max(1, Math.ceil((y1 - y0) / cell));
  const within = Array.from({ length: columns * rows }, () => []);
  const column = (x) => Math.min(columns - 1, Math.max(0, Math.floor((x - x0) / cell)));
  const row = (y) => Math.min(rows - 1, Math.max(0, Math.floor((y - y0) / cell)));
  stroke.segments.forEach((segment, i) => {
    const bx = segment.ax + segment.dx * segment.length;
    const by = segment.ay + segment.dy * segment.length;
    const reach = radius + 1;
    for (
      let r = row(Math.min(segment.ay, by) - reach);
      r <= row(Math.max(segment.ay, by) + reach);
      r++
    ) {
      for (
        let c = column(Math.min(segment.ax, bx) - reach);
        c <= column(Math.max(segment.ax, bx) + reach);
        c++
      ) {
        within[r * columns + c].push(i);
      }
    }
  });

  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      let nearest = Infinity;
      let index = 0;
      const candidates = within[row(y) * columns + column(x)];
      for (let k = 0; k < candidates.length; k++) {
        const i = candidates[k];
        const segment = stroke.segments[i];
        const rx = x - segment.ax;
        const ry = y - segment.ay;
        const t = Math.min(segment.length, Math.max(0, rx * segment.dx + ry * segment.dy));
        const ex = rx - segment.dx * t;
        const ey = ry - segment.dy * t;
        const distance = ex * ex + ey * ey;
        if (distance < nearest) {
          nearest = distance;
          index = i;
        }
      }
      if (nearest > radius * radius) {
        continue;
      }
      const segment = stroke.segments[index];
      const rx = x - segment.ax;
      const ry = y - segment.ay;
      let t = rx * segment.dx + ry * segment.dy;
      let past = 0;
      if (index === 0 && t < 0) {
        past = -t;
      } else if (index === last && t > segment.length) {
        past = t - segment.length;
      } else {
        t = Math.min(segment.length, Math.max(0, t));
      }
      let across = rx * segment.dy - ry * segment.dx;
      // On the outside of a corner the nearest point is the corner itself, so
      // the distance is the one to that point, not to either segment's line.
      if (!past) {
        across = Math.sign(across) * Math.sqrt(nearest);
      }
      // Along the stroke the outer 30% of the band fades out. Past its end the
      // fade starts further in, the further past, which takes the corners off
      // and leaves the end round, not blunt.
      const solid = (0.7 - 0.3 * Math.min(1, past / (0.5 * radius))) * radius;
      let cap = (Math.hypot(past, across) - solid) / (radius - solid);
      cap = Math.min(1, Math.max(0, cap));
      cap = 1 - cap * cap * (3 - 2 * cap);
      if (cap <= 0) {
        continue;
      }

      let u = ((segment.along + t) / perTexel + offset) % (2 * span);
      if (u < 0) {
        u += 2 * span;
      }
      if (u > span) {
        u = 2 * span - u;
      }
      const tx = start + u;
      const ty = texture.h / 2 - across / perTexelAcross;
      if (tx < 0 || ty < 0 || tx > texture.w - 1 || ty > texture.h - 1) {
        continue;
      }
      const tx0 = Math.floor(tx);
      const ty0 = Math.floor(ty);
      const tx1 = Math.min(tx0 + 1, texture.w - 1);
      const ty1 = Math.min(ty0 + 1, texture.h - 1);
      const fx = tx - tx0;
      const fy = ty - ty0;
      const i00 = (ty0 * texture.w + tx0) * 4;
      const i10 = (ty0 * texture.w + tx1) * 4;
      const i01 = (ty1 * texture.w + tx0) * 4;
      const i11 = (ty1 * texture.w + tx1) * 4;
      const w00 = (1 - fx) * (1 - fy) * cap;
      const w10 = fx * (1 - fy) * cap;
      const w01 = (1 - fx) * fy * cap;
      const w11 = fx * fy * cap;
      const alpha =
        data[i00 + 3] * w00 + data[i10 + 3] * w10 + data[i01 + 3] * w01 + data[i11 + 3] * w11;
      if (alpha <= 0) {
        continue;
      }

      // this stroke over whatever earlier strokes left here
      const o = (y * outW + x) * 4;
      const under = (out[o + 3] / 255) * (1 - alpha);
      const total = alpha + under;
      for (let c = 0; c < 3; c++) {
        const color =
          data[i00 + c] * w00 + data[i10 + c] * w10 + data[i01 + c] * w01 + data[i11 + c] * w11;
        out[o + c] = ((color + (out[o + c] / 255) * under) / total) * 255;
      }
      out[o + 3] = total * 255;
    }
  }
}

function _paintLinkedBanner(texture, points, edges, { width, curved, boardWidth, boardHeight }) {
  const px = LINKED_BANNER_PX;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(boardWidth * px);
  canvas.height = Math.ceil(boardHeight * px);
  const context = canvas.getContext("2d");
  const picture = context.createImageData(canvas.width, canvas.height);
  const band = LINKED_BANNER_BAND * px;
  const scaled = points.map(([x, y]) => [x * px, y * px]);

  const linkCount = points.map(() => 0);
  edges.forEach(([a, b]) => {
    linkCount[a]++;
    linkCount[b]++;
  });
  // A stroke that ends where others pass stops at that node's centre, and its
  // round cap is hidden under them. One that ends the track is cut short of
  // its last node by enough that the cap, which reaches half a band's width
  // past the stroke's end, has faded out just past the node's centre.
  const capReach = (band * width) / 2;
  const extend = (n) => (linkCount[n] === 1 ? LINKED_BANNER_DEAD_END * px - capReach : 0);
  const maxTurn = curved ? LINKED_BANNER_MAX_TURN_CURVED : LINKED_BANNER_MAX_TURN;
  _linkedBannerChains(scaled, edges, maxTurn)
    .map((chain) => {
      const path = chain.map((n) => scaled[n]);
      return _linkedBannerStroke(
        curved ? _linkedBannerCurve(path, LINKED_BANNER_CURVE_STEP * px) : path,
        extend(chain[0]),
        extend(chain[chain.length - 1]),
        band / 2 + 2
      );
    })
    // short branches first, so the long runs lie unbroken on top of them
    .sort((a, b) => a.length - b.length)
    .forEach((stroke, i) => {
      _paintLinkedBannerStroke(
        picture.data,
        canvas.width,
        canvas.height,
        stroke,
        texture,
        // each stroke starts somewhere else in the image, so rows do not match
        i * texture.w * 0.27,
        band,
        width
      );
    });
  context.putImageData(picture, 0, 0);
  return canvas;
}

// escapeHTML() and attrHTML() live in common.js (shared with the other renderers).

function buildGrowthPanel() {
  if (DEBUG) {
    console.log("BUILDING GROWTH PANEL");
  }
  const board = document.querySelectorAll("board")[0];
  const growthHTML = board.getElementsByTagName("growth");

  // Allow custom heading name
  let customNameText = growthHTML[0].getAttribute("customname")
    ? attrHTML("customName", growthHTML[0].getAttribute("customname"))
    : "";

  const growthTitle = `<section-title${customNameText}>${growthHTML[0].title}</section-title>`;

  const subList = Array.from(growthHTML[0].getElementsByTagName("sub-growth"));
  let subTitle = subList
    .map(
      (e) =>
        `<sub-section-title><sub-section-line></sub-section-line><sub-section-header>${e.title}</sub-section-header><sub-section-line></sub-section-line></sub-section-title>`
    )
    .join("");

  const newGrowthTableTagOpen = "<growth-table>";
  const newGrowthTableTagClose = "</growth-table>";

  let newGrowthCellHTML = "";

  let currentHeaderIndex = 0;
  let setIndex = 0;
  let groupIndex = 0;

  for (let i = 0; i < growthHTML[0].children.length; i++) {
    const childElement = growthHTML[0].children[i];
    const nextElement =
      i < growthHTML[0].children.length - 1 ? growthHTML[0].children[i + 1] : undefined;

    if (childElement.nodeName.toLowerCase() === "sub-growth") {
      // Using Growth Sets
      for (let j = 0; j < childElement.children.length; j++) {
        const nextSubElement =
          j < childElement.children.length - 1 ? childElement.children[j + 1] : undefined;

        newGrowthCellHTML += writeGrowthGroup(
          childElement.children[j],
          setIndex,
          groupIndex,
          childElement.title ? currentHeaderIndex : undefined
        );

        // Add single border
        if (nextSubElement && nextSubElement.nodeName.toLowerCase() === "growth-group") {
          newGrowthCellHTML += `<growth-border header=${currentHeaderIndex}></growth-border>`;
        }
        // Increment unconditionally (not just when a border follows) so cell
        // IDs stay unique even if a non-group element sits between groups
        groupIndex += 1;
      }

      if (childElement.title) {
        currentHeaderIndex++;
      }

      if (childElement.getAttribute("bordered") !== undefined && nextElement) {
        newGrowthCellHTML += `<growth-border double></growth-border>`;
        groupIndex = 0;
        setIndex += 1;
      }
    } else {
      // Not Using Growth Sets
      newGrowthCellHTML += writeGrowthGroup(childElement, setIndex, groupIndex);
      if (nextElement && nextElement.nodeName.toLowerCase() === "growth-group") {
        newGrowthCellHTML += "<growth-border></growth-border>";
      }
      groupIndex += 1;
    }
  }
  const fullHTML =
    growthTitle + subTitle + newGrowthTableTagOpen + newGrowthCellHTML + newGrowthTableTagClose;

  board.getElementsByTagName("growth")[0].removeAttribute("title");
  board.getElementsByTagName("growth")[0].innerHTML = fullHTML;

  const growthBottom = document.createElement("growth-bottom");
  growthHTML[0].appendChild(growthBottom);
  const growthBackground = document.createElement("growth-background");
  growthHTML[0].appendChild(growthBackground);
}

function writeGrowthGroup(growthGroup, setIndex = 0, groupIndex = 0, headerIndex = NaN) {
  if (DEBUG) {
    console.log("--Growth Group s" + setIndex + "g" + groupIndex + "--");
    console.log("growthGroup: " + growthGroup.getAttribute("values"));
  }

  let growthGroupHTML = "";

  const headerText = !isNaN(headerIndex) ? attrHTML("header", headerIndex) : "";
  const specialTitleText = growthGroup.getAttribute("special-title")
    ? attrHTML("special-title", growthGroup.getAttribute("special-title"))
    : "";
  const specialTitleTextLeft = growthGroup.getAttribute("special-title-left")
    ? attrHTML("special-title-left", growthGroup.getAttribute("special-title-left"))
    : "";
  const newRowFlag = growthGroup.getAttribute("new-row") ? ` new-row=true` : "";
  const tint = growthGroup.getAttribute("tint");
  const tintText = tint ? attrHTML("tint", tint) : ``;

  if (DEBUG && specialTitleTextLeft) {
    console.log("Found special title");
    console.log(growthGroup);
  }
  growthGroupHTML +=
    `<growth-group` +
    headerText +
    newRowFlag +
    specialTitleText +
    specialTitleTextLeft +
    tintText +
    `>`;

  // Tint
  if (tint) {
    growthGroupHTML += `<tint class='tint'${attrHTML(
      "style",
      `background-color:${tint};`
    )}></tint>`;
  }

  // Costs
  const cost = growthGroup.getAttribute("cost");
  if (cost) {
    const costSplit = _splitOptions(cost);
    if (isNaN(costSplit[0])) {
      // Non-numerical cost (ie. forget a card)
      if (costSplit[1]) {
        // Non-numerical cost with text
        growthGroupHTML += `<growth-cost class='custom nonscaling'>{${costSplit[0]}}<growth-cost-custom-nonscaling-description>${costSplit[1]}</growth-cost-custom-nonscaling-description></growth-cost>`;
      } else {
        // non-numerical cost by itself
        growthGroupHTML +=
          "<growth-cost class='custom nonscaling'>{" +
          costSplit[0] +
          "}<growth-cost-custom-nonscaling-description></growth-cost-custom-nonscaling-description></growth-cost>";
      }
    } else if (costSplit[1]) {
      // User wants to use a non-energy scaling cost
      if (DEBUG) {
        console.log("Cost with custom icon");
      }
      growthGroupHTML += `<growth-cost class='custom'>{${costSplit[1]}}<value>-${costSplit[0]}</value></growth-cost>`;
    } else {
      // Its just a number, so do energy cost
      growthGroupHTML += `<growth-cost>-${costSplit[0]}</growth-cost>`;
    }
  }

  const growthActions = growthGroup
    .getAttribute("values")
    .split(_semicolonOutsideParensRegex)
    .map((str) => str.trim());

  let nextGrowthAction;
  for (let j = 0; j < growthActions.length; j++) {
    try {
      nextGrowthAction = writeGrowthAction(growthActions[j], setIndex, groupIndex, j);
    } catch (e) {
      console.log("Error parsing growth action '" + growthActions[j] + "':", e);
      nextGrowthAction = writeGrowthErrorCell(growthActions[j], setIndex, groupIndex, j);
    }
    growthGroupHTML += nextGrowthAction;
  }

  growthGroupHTML += "</growth-group>";

  return growthGroupHTML;
}

// Fallback cell when a growth action fails to parse. Built directly (not via the
// custom(...) syntax) because the failing action text can itself contain the
// commas and parentheses that syntax splits on.
function writeGrowthErrorCell(growthAction, setIndex = 0, groupIndex = 0, actionIndex = 0) {
  const growthActionID = `s${setIndex}g${groupIndex}a${actionIndex}`;
  return (
    `<growth-cell${attrHTML("id", growthActionID)}>` +
    `<cell-icons class="custom"><div class='custom-scaling'></div></cell-icons>` +
    `<growth-text>error in: ${escapeHTML(growthAction)}</growth-text>` +
    `</growth-cell>`
  );
}

function writeGrowthAction(growthAction, setIndex = 0, groupIndex = 0, actionIndex = 0) {
  const regExpOuterParentheses = /\(\s*(.+)\s*\)/;

  growthAction = growthAction.trim();
  let growthActionHTML = "";
  let growthActionType = growthAction.split("(")[0].split("^")[0];
  let growthActionID = `s${setIndex}g${groupIndex}a${actionIndex}`;
  if (DEBUG) {
    console.log("Growth Action " + growthActionID + ": " + growthAction);
    console.log("Growth Action Type: " + growthActionType);
  }

  // Some tools for OR
  let isOr = false;

  let orGrowthActions;
  let numActions = 1;
  let orText = "or";
  if (growthActionType === "or" || growthActionType === "then") {
    if (DEBUG) {
      console.log("'or' growth detected");
    }
    isOr = true;
    orText = growthActionType;
    const matches = regExpOuterParentheses.exec(growthAction)[1];
    orGrowthActions = matches.split(_commaOutsideParensRegex).map((str) => str.trim());
    growthAction = orGrowthActions[0];
    numActions = orGrowthActions.length;
  }

  // Establish Growth HTML Openers and Closers
  let growthOpen = `<growth-cell id='${growthActionID}'>`;
  let growthTextOpen = "<growth-text>";
  let growthTextClose = "</growth-text></growth-cell>";
  let growthIcons = "";
  let growthText = "";

  // The word between the choices, in the board's language ("or" / "then").
  const orWord = translateTerm("conjunction", orText);
  const orSpace = (_listStyles[lang] || {}).space ?? " ";

  // Get the Text and Icons for the Growth Action
  let actionIconsAndText = getGrowthActionTextAndIcons(growthAction, growthActionID);
  growthIcons = actionIconsAndText[0];
  growthText = actionIconsAndText[1];
  for (let a = 1; a < numActions; a++) {
    // For an 'or' growth, loop through the additional actions
    actionIconsAndText = getGrowthActionTextAndIcons(orGrowthActions[a], `${growthActionID}-${a}`);
    growthText += orSpace + orWord + orSpace + actionIconsAndText[1];
    growthIcons += orWord + actionIconsAndText[0];
  }

  //Handle Ors
  if (isOr) {
    growthIcons = `<cell-icons class="choice">${growthIcons}</cell-icons>`;
  }

  //Check for blanks & relax constraint on growth-text if so
  if (growthText.length < 1) {
    growthTextOpen = "<growth-text class=blank-text>";
  }

  growthActionHTML = growthOpen + growthIcons + growthTextOpen + growthText + growthTextClose;
  return growthActionHTML;
}

// Splits a growth action into its type, whatever sits inside the action's own
// parentheses, and the trailing modifiers. The split is brace-counted rather
// than regex-based so that option text can carry '^' and '*' of its own — which
// the presence-node vocabulary needs: in presence-node(gain-power-card^pay(2))
// the '^' belongs to the node, while in presence-node(blank)^2 it is a growth
// repeat. Returns [type, options|null, rest]; options is null when the action
// has no parentheses at all (`moon`, `gain-power-card^2`).
function _splitGrowthAction(growthAction) {
  const growthActionType = /^[^(^*]*/.exec(growthAction)[0];
  let rest = growthAction.slice(growthActionType.length);
  let options = null;
  if (rest.startsWith("(")) {
    let depth = 0;
    let close = -1;
    for (let i = 0; i < rest.length; i++) {
      if (rest[i] === "(") {
        depth += 1;
      } else if (rest[i] === ")") {
        depth -= 1;
        if (depth === 0) {
          close = i;
          break;
        }
      }
    }
    if (close === -1) {
      // Unbalanced. Hand the remainder over as options and let the renderer's
      // own regex decide — an unparseable action becomes an error cell.
      options = rest.slice(1);
      rest = "";
    } else {
      options = rest.slice(1, close);
      rest = rest.slice(close + 1);
    }
  }
  return [growthActionType.trim(), options, rest];
}

// Renderers for growth actions with options, keyed by action name — the keys
// ARE the growth vocabulary (simple no-option actions fall through to the
// default icon + IconName path in getGrowthActionTextAndIcons). Each renderer
// receives the action string with its modifiers stripped, the parsed action
// type, and a context object ({options, nodeID}) for the renderers that need
// the raw option text or a document-unique id. It returns [growthIcons,
// growthText]. Renderers do their own option parsing: which regex they use and
// whether they trim is part of each action's historical behavior — don't unify
// without a snapshot review.
function getGrowthActionTextAndIcons(growthAction, nodeID = "s0g0a0") {
  const [growthActionType, growthActionOptions, growthActionRest] =
    _splitGrowthAction(growthAction);

  // Modifiers trail the action's own parentheses. '*' runs to the end of the
  // string, so take it off first and read '^' from what is left.
  let overrideText = "";
  let modifiers = growthActionRest;
  const overrideIndex = modifiers.indexOf("*");
  if (overrideIndex !== -1) {
    overrideText = modifiers.slice(overrideIndex + 1).trim();
    modifiers = modifiers.slice(0, overrideIndex);
    if (DEBUG) {
      console.log("override detected:" + overrideText);
    }
  }

  //Find if a growth effect is repeated (Fractured Days)
  let repeatOpen = "";
  let repeatMessage = "";
  let repeatSlots = {};
  if (modifiers.split("^")[1]) {
    const repeat = modifiers.split("^")[1];
    if (!isNaN(repeat)) {
      // Normal repeat
      repeatOpen = `<badge class="repeat"><value>${repeat}</value></badge>`;
      repeatMessage = "growth.repeat";
      repeatSlots = { repeat };
    } else if (repeat.startsWith("cost(")) {
      // Energy Cost (syntax ^cost(-2) )
      const matches = _innerParenRegex.exec(repeat);
      if (matches) {
        let energy_cost = matches[1];
        repeatOpen = `<badge class="repeat cost"><value>-${energy_cost}</value></badge>`;
        repeatMessage = "growth.payEnergyToRepeat";
        repeatSlots = { cost: energy_cost };
      }
    }
    // Anything else after ^ is ignored.
  }

  const growthActionBody =
    growthActionOptions === null ? growthActionType : `${growthActionType}(${growthActionOptions})`;

  let growthIcons, growthText;
  const renderer = Object.prototype.hasOwnProperty.call(GROWTH_ACTION_RENDERERS, growthActionType)
    ? GROWTH_ACTION_RENDERERS[growthActionType]
    : undefined;
  if (renderer) {
    const iconsAndText = renderer(growthActionBody, growthActionType, {
      options: growthActionOptions,
      nodeID,
    });
    growthIcons = iconsAndText[0];
    growthText = iconsAndText[1];
    // A renderer may supply an override (add-presence-custom's legacy custom
    // text) — applied in the shared postlude below, like the * syntax.
    if (iconsAndText[2] !== undefined) {
      overrideText = iconsAndText[2];
    }
  } else {
    // Simple growth items: a bare icon name plus its IconName text. Anything
    // that takes options has a renderer in GROWTH_ACTION_RENDERERS above.
    growthIcons = "{" + growthActionType + "}";
    growthText = IconName(growthActionType);
  }

  // The invariant cell structure is <growth-cell><cell-icons/><growth-text/>:
  // every action's icons end as exactly one <cell-icons> root. Renderers that
  // emit their own (with mode classes) pass through; presence-node/track
  // cells get the .node escape (board hardware, taller than the standard
  // band); everything else — bare icons, badges, <gain> — gets the bare band.
  growthIcons = growthIcons.trim();
  if (!growthIcons.startsWith("<cell-icons")) {
    const isNodeCell = /^<(split-)?presence-(node|track)\b/.test(growthIcons);
    growthIcons = `<cell-icons${isNodeCell ? ' class="node"' : ""}>${growthIcons}</cell-icons>`;
  }

  // Handle Repeats — the badge rides inside the cell-icons root, absolutely
  // positioned, so it adds no width (see the repeat contract in
  // renderer-css-improvement-plan.md).
  if (repeatMessage) {
    growthIcons = growthIcons.replace(">", ">" + repeatOpen);
    growthText = translate(repeatMessage, { ...repeatSlots, action: growthText });
  }

  if (overrideText) {
    growthText = overrideText;
  }

  return [growthIcons, growthText];
}

// Node modifiers that only exist in the presence-track vocabulary. Their
// presence inside presence-node(...) is what tells the two overlapping
// vocabularies apart — see _renderPresenceNode.
const _presenceNodeModifiers = /[\^_~+;]/;

// getPresenceNodeHtml returns markup meant to be dropped straight into a track:
// the wrapper needs growth classes, and its id has to stay clear of the
// "energy<n>"/"card<n>" ids that updatePresenceNodeIDs hands the real tracks.
// Parse → tag → re-serialize, because the function has two return shapes (a
// <presence-node>, or a <split-presence-node> holding several of them).
function _tagGrowthPresenceNode(nodeHtml, nodeID, classes) {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = nodeHtml;
  const nodes = wrapper.getElementsByTagName("presence-node");
  for (let i = 0; i < nodes.length; i++) {
    nodes[i].id = nodes.length > 1 ? `growth-${nodeID}-${i}` : `growth-${nodeID}`;
  }
  wrapper.firstElementChild.classList.add(...classes);
  return wrapper.innerHTML;
}

// One presence node inside a growth cell, shared by presence-node() and
// presence-track(). Returns [growthIcons, growthText] — the text is empty
// except on the growth-vocabulary path, where the node has no subtext of its
// own to describe it.
//
// nodeText is the presence-track node vocabulary (see getPresenceNodeHtml), so
// deep layers (^minor, ^energy(2), ^pay(2)), forced backgrounds (_energy,
// _shadow, _none, _first), subtext placement (~top/~left/~right), combinations
// (+) and split() all work. The growth vocabulary overlaps it on names like
// gain-power-card and reclaim, so the two are told apart by syntax: any
// node-only modifier picks the node vocabulary, otherwise a name with its own
// growth renderer keeps rendering as growth icons inside a plain ring (which is
// how presence-node(reclaim(one)) has always rendered).
function _growthPresenceNode(nodeText, nodeID) {
  if (DEBUG) {
    console.log("Putting Presence Node in Growth: " + nodeText);
  }

  // 'blank' in growth is a growth-sized empty ring (Starlight's growth rows),
  // not the presence track's invisible spacer node.
  if (nodeText.includes("blank")) {
    const [blankIcons] = getGrowthActionTextAndIcons(nodeText, nodeID);
    return [
      `<presence-node class="growth blank"><ring-icon>${blankIcons}
        </ring-icon></presence-node>`,
      "",
    ];
  }

  // 'empty' uses the track's own empty-node art, sized for growth.
  if (nodeText.includes("empty")) {
    const nodeHtml = getPresenceNodeHtml(nodeText, false, 0, "growth-empty", false);
    return [_tagGrowthPresenceNode(nodeHtml, nodeID, ["growth", "blank"]), ""];
  }

  const innerType = _splitGrowthAction(nodeText)[0];
  const isGrowthVocabulary =
    !_presenceNodeModifiers.test(nodeText) &&
    Object.prototype.hasOwnProperty.call(GROWTH_ACTION_RENDERERS, innerType);
  if (isGrowthVocabulary) {
    const [innerIcons, innerText] = getGrowthActionTextAndIcons(nodeText, nodeID);
    return [
      `<presence-node class="growth"><ring-icon>${innerIcons}</ring-icon></presence-node>`,
      innerText,
    ];
  }

  const nodeHtml = getPresenceNodeHtml(nodeText, false, 0, "card", false);
  return [_tagGrowthPresenceNode(nodeHtml, nodeID, ["growth"]), ""];
}

// presence-node(x) — draws one presence track node inside a growth cell.
// Growth-level modifiers still go outside the parentheses:
// presence-node(reclaim-one)^2 repeats, presence-node(2)*My text overrides.
function _renderPresenceNode(growthAction, growthActionType, ctx) {
  const nodeText = ctx.options === null ? "" : ctx.options.trim();
  if (!nodeText) {
    throw new Error("presence-node needs contents, ie. presence-node(reclaim-one)");
  }
  return _growthPresenceNode(nodeText, ctx.nodeID);
}

// The banner art a growth presence-track() draws behind its nodes. A growth
// track has no template element of its own to carry a `banner` attribute, so by
// default it borrows the card play track's — the same borrow <additional-track>
// already does. A banner(...) entry in the node list overrides which track's art
// is used: plays (the default), energy, or none. There is deliberately no
// "banner(<url>)" form; uploaded banners are data URLs, which contain the commas
// and semicolons that growth values split on.
//
// Growth is built before buildPresenceTracks() replaces the presence table's
// innerHTML, so the <energy-track>/<card-play-track> template elements (and
// their banner + banner-v-scale attributes) are still in the DOM here.
function _growthTrackBannerHtml(bannerOption) {
  const bannerChoice = bannerOption.trim().toLowerCase();
  if (bannerChoice === "none") {
    return "";
  }
  const board = document.querySelectorAll("board")[0];
  if (!board) {
    return "";
  }
  const tagName = bannerChoice === "energy" ? "energy-track" : "card-play-track";
  const template = board.getElementsByTagName(tagName)[0];
  const banner = template ? template.getAttribute("banner") : "";
  if (!banner || banner === "null") {
    return "";
  }
  return makeTrackBannerArt(banner, template, "growth-track").outerHTML;
}

// presence-track(x,y,z) — a row of presence track nodes in one growth cell, for
// spirits whose growth shows a stretch of track (Starlight). Each entry is a
// presence-node(...) input, comma-separated the way a real track's `values` are;
// commas inside parentheses stay with their node. Unlike a real track no node is
// 'first' by default — use _first on the one that should carry the solid ring.
// middle()/bonus() are track-table layout and are not supported here.
//
// One entry may be banner(plays|energy|none) instead of a node; it picks the
// track art drawn behind the row. addTrackBanners() centers it once the board
// has been laid out.
function _renderPresenceTrack(growthAction, growthActionType, ctx) {
  const trackText = ctx.options === null ? "" : ctx.options.trim();
  if (!trackText) {
    throw new Error("presence-track needs nodes, ie. presence-track(1,2,reclaim-one)");
  }
  let bannerOption = "";
  const nodeTexts = trackText
    .split(_commaOutsideParensRegex)
    .map((str) => str.trim())
    .filter((str) => {
      if (str.length === 0) {
        return false;
      }
      if (str === "banner" || str.startsWith("banner(")) {
        const matches = _innerParenRegex.exec(str);
        bannerOption = matches ? matches[1].trim() : "";
        return false;
      }
      return true;
    });
  if (!nodeTexts.length) {
    throw new Error("presence-track needs nodes, ie. presence-track(1,2,reclaim-one)");
  }
  if (DEBUG) {
    console.log("Putting Presence Track in Growth: " + nodeTexts.join(" | "));
  }

  let trackIcons = _growthTrackBannerHtml(bannerOption);
  const trackTexts = [];
  nodeTexts.forEach((nodeText, i) => {
    const [nodeIcons, nodeGrowthText] = _growthPresenceNode(nodeText, `${ctx.nodeID}n${i}`);
    trackIcons += nodeIcons;
    if (nodeGrowthText) {
      trackTexts.push(nodeGrowthText);
    }
  });
  return [`<presence-track>${trackIcons}</presence-track>`, trackTexts.join(", ")];
}

const GROWTH_ACTION_RENDERERS = {
  "presence-node": _renderPresenceNode,
  "presence-track": _renderPresenceTrack,
  "reclaim"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    let reclaimIcon = "{reclaim-all}";
    let reclaimText = IconName("reclaim");
    if (matches) {
      let reclaimOptions = _splitOptions(matches[1]);
      let reclaimType = reclaimOptions[0];
      let reclaimModifiersOrText = reclaimOptions[1];
      switch (reclaimType) {
        case "all":
          if (reclaimModifiersOrText) {
            reclaimIcon = `<icon class='reclaim-${reclaimType} modified-reclaim'>
                {${reclaimModifiersOrText}}</icon>`;
          }
          break;
        case "one":
          if (reclaimModifiersOrText) {
            reclaimIcon = `<icon class='reclaim-${reclaimType} modified-reclaim'>
                {${reclaimModifiersOrText}}</icon>`;
          } else {
            reclaimIcon = "{reclaim-" + reclaimType + "}";
          }
          break;
        case "none":
          reclaimIcon = "{reclaim-" + reclaimType + "}";
          break;
        case "half":
          reclaimIcon = "{reclaim-" + reclaimType + "}";
          break;
        case "custom":
          reclaimIcon = "{reclaim-" + reclaimType + "}";
          break;
        default:
          if (!isNaN(reclaimType)) {
            reclaimIcon = `<icon class="reclaim-num"><value>${reclaimType}</value></icon>`;
            reclaimType = "num";
          } else {
            reclaimText = "TEXT NOT RECOGNIZED - use 'all','one',or 'custom'";
          }
      }
      reclaimText = IconName(`reclaim-${reclaimType}${matches[0]}`);
    }
    growthIcons = reclaimIcon;
    growthText = reclaimText;
    return [growthIcons, growthText];
  },
  "gain-card-pay-2"(growthAction, growthActionType) {
    return [
      `<cell-icons class="stack gain-card-pay-2">{${growthActionType}}</cell-icons>`,
      IconName(growthActionType),
    ];
  },
  "take-power-card": _renderGainPowerCard,
  "gain-power-card": _renderGainPowerCard,
  "isolate"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    let isolateIcons = "{isolate}";
    let isolateReqOpen = "";
    let isolateReqClose = "";
    if (matches) {
      let isolateOptions = _splitOptions(matches[1]);
      let isolateRange = isolateOptions[0];
      isolateReqOpen = '<cell-icons class="stack isolate">';
      isolateReqClose = "</cell-icons>";
      isolateIcons += `{range-${isolateRange}}`;
    }
    growthIcons = isolateReqOpen + isolateIcons + isolateReqClose;
    let isolateText = IconName(growthAction);
    growthText = isolateText;
    return [growthIcons, growthText];
  },
  "damage"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    let damageOptions = _splitOptions(matches[1]);
    let range = damageOptions[0];
    let damage = damageOptions[1];
    if (isNaN(damage)) {
      growthIcons = `<cell-icons class="stack damage"><badge class="damage">
          {${damage}}
          </badge>{range-${range}}</cell-icons>`;
    } else {
      growthIcons = `<cell-icons class="stack damage"><badge class="damage">
          <value>${damage}</value>
          </badge>{range-${range}}</cell-icons>`;
    }
    let damageText = IconName(growthAction);
    growthText = damageText;
    return [growthIcons, growthText];
  },
  // defend(x) — Defend x in one of your lands; defend(x,y) — Defend x at range y.
  "defend"(growthAction) {
    const matches = _innerParenRegex.exec(growthAction);
    const [defend = "1", range] = matches ? _splitOptions(matches[1]) : [];
    const stackClass = range ? "stack defend with-range" : "stack defend";
    const rangeHTML = range ? `{range-${range}}` : "";
    return [
      `<cell-icons class="${stackClass}"><badge class="defend"><value>${defend}</value></badge>${rangeHTML}</cell-icons>`,
      IconName(growthAction),
    ];
  },
  "gain-energy"(growthAction) {
    const matches = _outerParenRegex.exec(growthAction);
    return getScalingGainTextAndIcons(matches[1], "energy", "gain-energy");
  },
  "fear"(growthAction) {
    const matches = _innerParenRegex.exec(growthAction);
    return getScalingGainTextAndIcons(matches[1], "fear", "growth-fear");
  },
  "add-presence": _renderAddPresence,
  "add-presence-custom"(growthAction) {
    //no longer needed since the *wildcard was added
    if (DEBUG) {
      console.log(growthAction);
    }
    const fullMatch = _outerParenRegex.exec(growthAction);
    let initialOptions = _splitOptions(fullMatch[1]);
    const customText = initialOptions[0];
    initialOptions.shift();
    const iconsAndText = _renderAddPresence(`add-presence(${initialOptions.join()})`);
    return [iconsAndText[0], customText, customText];
  },
  "push": _renderPushGather,
  "gather": _renderPushGather,
  "lose-range": _renderGainLoseRange,
  "gain-range": _renderGainLoseRange,
  "gain-card-play"(growthAction, growthActionType) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    growthIcons = `{${growthActionType}}`;
    if (matches) {
      const cardplayOptions = _splitOptions(matches[1]);
      const num_card_plays = cardplayOptions[0];
      growthIcons = `<badge class="gain-plays"><value>${num_card_plays}</value></badge>`;
    }
    growthText = IconName("growth-" + growthAction);
    return [growthIcons, growthText];
  },
  "element-marker"(growthAction) {
    const matches = _innerParenRegex.exec(growthAction);
    let num_markers = 1;
    if (matches) {
      let markerOptions = _splitOptions(matches[1]);
      num_markers = markerOptions[0];
    }
    const marker_type = num_markers > 0 ? "markerplus" : "markerminus";
    num_markers = Math.abs(num_markers);
    let markerIcons = "";
    if (num_markers > 1) {
      const numLocs = num_markers;
      let rad_size = 20 + 5 * (numLocs - 2); // this expands slightly as more icons are used
      const positions = _ellipseIconPositions(numLocs, rad_size);
      for (let i = 0; i < numLocs; i++) {
        const marker_loc = `style='transform: translateY(${positions[i].y}px) translateX(${positions[i].x}px)'`;
        markerIcons += `<icon-multi-element><icon class='element ${marker_type}' ${marker_loc}>
            </icon></icon-multi-element>`;
      }
    } else {
      markerIcons = `{${marker_type}}`;
    }
    return [`<gain>${markerIcons}</gain>`, IconName(marker_type, num_markers)];
  },
  "discard"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    growthText = IconName(growthAction);
    if (matches) {
      let discardOptions = _splitOptions(matches[1]);
      const numDiscard = discardOptions[0];
      if (isNaN(numDiscard)) {
        //handle element discards
        const discardElement = numDiscard;
        growthIcons = `<icon class='discard-card modified-discard'>{${discardElement}}</icon>`;
      } else {
        //handle number discards
        let discardAction = numDiscard > 1 ? "discard-cards" : "discard-card";
        growthIcons = "{" + discardAction + "}";
        growthText = IconName(discardAction);
      }
    } else {
      growthIcons = "{discard-card}";
    }
    return [growthIcons, growthText];
  },
  "incarna"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    let incarnaOptions = _splitOptions(matches[1]);
    let incarnaAction = incarnaOptions[0];
    let incarnaRangeOrToken = incarnaOptions[1] !== undefined ? incarnaOptions[1] : 0;
    let customIncarnaIcon = incarnaOptions[2] !== undefined ? incarnaOptions[2] : "incarna";
    switch (incarnaAction) {
      case "move": {
        // "any" has no brace token ({range-any} is the any-element icon), so
        // that one arrow is written by hand.
        const moveArrow = `{range-${incarnaRangeOrToken}}`;
        growthIcons =
          '<cell-icons class="stack incarna-move">' +
          `<icon-row>{incarna-${customIncarnaIcon}}</icon-row>` +
          moveArrow +
          "</cell-icons>";
        break;
      }
      case "empower":
        growthIcons = "{empower-incarna}";
        break;
      case "add-move":
        growthIcons =
          '<cell-icons class="stack incarna-add-move"><icon-row class="upper">+{backslash}{move-arrow}</icon-row><icon-row class="lower"><icon class="incarna add-move ' +
          customIncarnaIcon +
          '"></icon><icon class="' +
          incarnaRangeOrToken +
          ' with-your"></icon></icon-row></cell-icons>';
        break;
      case "replace":
        growthIcons =
          `<cell-icons class="stack incarna-replace"><icon class="incarna with-incarna ${customIncarnaIcon}">` +
          `{no-${incarnaRangeOrToken}}</icon>` +
          `</cell-icons>`;
        break;
      case "add-token":
        growthIcons =
          '<cell-icons class="stack incarna-add-token"><icon-row class="upper">+<icon class="add-token ' +
          incarnaRangeOrToken +
          '"></icon></icon-row><icon-row class="lower"><icon class="incarna ' +
          customIncarnaIcon +
          '"></icon></icon-row></cell-icons>';
        break;
      default:
    }
    if (DEBUG) {
      console.log("sending this to IconName: " + growthAction);
    }
    growthText = IconName(growthAction);
    return [growthIcons, growthText];
  },
  "move-presence"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    const moveOptions = _splitOptions(matches[1]);
    let moveRange = moveOptions[0];
    let moveText = IconName(`growth-${growthAction}`);
    // {range-N} takes non-numeric ranges too (the expander's range-icon path),
    // so moveRange goes in raw.
    // The pieces being moved sit in one <icon-row class="tokens"> above the
    // arrow, whether one presence, several, or presence + token.
    let movedPieces = "{presence}";
    if (moveOptions[1] && !isNaN(moveOptions[1])) {
      // Move X presence together
      movedPieces = "{presence}".repeat(moveOptions[1]);
    } else if (moveOptions[1]) {
      // Move presence + token together
      movedPieces = `{presence}<icon class="${moveOptions[1]} token"></icon>`;
    }
    const moveIcons =
      `<cell-icons class="stack move-presence">` +
      `<icon-row class="tokens">${movedPieces}</icon-row>` +
      `{range-${moveRange}}</cell-icons>`;

    growthIcons = moveIcons;
    growthText = moveText;
    return [growthIcons, growthText];
  },
  "gain-element"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    const elementOptions = _splitOptions(matches[1]);
    const gainedElement = elementOptions[0];
    //Check if they want 2 elements (multiple of the same element, and OR between multiple elements are implemented. AND is not)
    if (elementOptions.length > 1) {
      //Check if they want multiples of the same element or a choice of elements by looking for a numeral
      if (isNaN(elementOptions[1]) && elementOptions.at(-1) !== "and") {
        //No numeral - user wants different elements. For example gain-element(water,fire)

        //Icons
        let elementIcons = "<gain class='or'>";
        for (let i = 0; i < elementOptions.length; i++) {
          elementIcons += `<icon class='element ${elementOptions[i]}'></icon>`;
          if (i < elementOptions.length - 1) {
            elementIcons += "{backslash}";
          }
        }
        elementIcons += "</gain>";
        growthIcons = elementIcons;
      } else {
        // Gain multiple of the same element or gain multiple different elements (all of them, not or)

        let numLocs;
        // Text
        if (elementOptions.at(-1) === "and") {
          // gain multiple different elements
          numLocs = elementOptions.length - 1;
        } else {
          // gain multiple of the same element
          numLocs = elementOptions[1];
        }

        // Icons
        let rad_size = 20 + 5 * (numLocs - 2); // this expands slightly as more icons are used
        let elementIcons = "";
        const positions = _ellipseIconPositions(numLocs, rad_size, 1.3, 0.8, -Math.PI / 12);
        for (let i = 0; i < numLocs; i++) {
          let element_loc = `style='transform: translateY(${positions[i].y}px) translateX(${positions[i].x}px)'`;
          let cur_element = elementOptions.at(-1) === "and" ? elementOptions[i] : elementOptions[0];
          elementIcons += `<icon-multi-element><icon class='element ${cur_element}'
              ${element_loc}
              ></icon></icon-multi-element>`;
        }

        growthIcons = `<gain>${elementIcons}</gain>`;
      }
    } else {
      growthIcons = `<gain><icon class='element ${gainedElement}'></icon></gain>`;
    }
    growthText = IconName(growthAction);
    return [growthIcons, growthText];
  },
  "blank"(growthAction) {
    let blankMatches = _outerParenRegex.exec(growthAction);
    let blankWidth = 75;
    if (blankMatches) {
      let blankOptions = blankMatches[1].trim();
      if (!isNaN(blankOptions)) {
        blankWidth = blankOptions;
      }
    }
    return [`<cell-icons class="custom" style='max-width:${blankWidth}px;'></cell-icons>`, ""];
  },
  // conditional(icon1,icon2,text) — icon1 ?= icon2. There is no stock wording
  // for a condition, so the text is required; commas in it are kept.
  "conditional"(growthAction, growthActionType, ctx) {
    const [icon1, icon2, ...textParts] = _splitOptions(ctx.options || "");
    const conditionalText = textParts.join(", ");
    if (!icon1 || !icon2 || !conditionalText) {
      throw new Error("conditional needs two icons and text, ie. conditional(fire,energy,My text)");
    }
    return [
      `<cell-icons class="conditional"><icon-row class="conditional">{${icon1}}<span class="non-icon">?<span class="equals">=</span></span>{${icon2}}</icon-row></cell-icons>`,
      conditionalText,
    ];
  },
  "custom": _renderCustom,
  "custom-wide": _renderCustom,
  "add-token"(growthAction) {
    let growthIcons, growthText;
    const matches = _innerParenRegex.exec(growthAction);
    let tokenOptions = _splitOptions(matches[1]);
    let range = tokenOptions[0];
    let token = tokenOptions[1];
    let tokenNum = tokenOptions[2];
    if (isNaN(range) && range !== "any") {
      // error handling if no range is input
      if (DEBUG) {
        console.log("no range input, setting to 0");
      }
      range = 0;
      token = tokenOptions[0];
      tokenNum = tokenOptions[1];
    }
    let tokenRange = "";
    if (range !== "any") {
      tokenRange = `{range-${range}}`;
      if (DEBUG) {
        console.log("token range isn't any");
      }
    }
    let tokenReqOpen = `<cell-icons class="stack add-token">`;
    let tokenReqClose = "</cell-icons>";
    let tokenIcons = "";
    let tokenConditional = "";
    let operator = tokenOptions.at(-1);
    let iconNameVars = range;
    if (!tokenNum) {
      tokenIcons = `+{${token}}`;
      iconNameVars += `,${"and"},${token}`;
    } else if (!isNaN(tokenNum)) {
      // multiple of the same token
      tokenIcons += "+";
      if (tokenNum > 3) {
        tokenIcons += tokenNum + `{${token}}`;
      } else {
        for (let i = 0; i < tokenNum; i++) {
          tokenIcons += `{${token}}`;
        }
      }
      iconNameVars += `,${"and"},${token},${tokenNum}`;
    } else if (operator === "and" || operator === "or") {
      // two or more different tokens
      const operator = tokenOptions.at(-1);
      tokenIcons += `+{${token}}`;
      if (operator === "and" || operator === "or") {
        for (let i = 2; i < tokenOptions.length - 1; i++) {
          tokenIcons += operator === "or" ? "/" : "";
          tokenIcons += `{${tokenOptions[i]}}`;
        }
      }
      iconNameVars += `,${operator},${tokenOptions.slice(1, -1)}`;
    } else {
      // conditional
      tokenIcons = `+{${token}}`;
      let condition = tokenNum.toLowerCase();
      if (terrainSingle.has(condition)) {
        tokenConditional = `<presence-req><icon class="${condition} terrain-single"></icon></presence-req>`;
      } else if (terrainDouble.has(condition)) {
        tokenConditional = `<presence-req><icon class="${condition} terrain-double"></icon></presence-req>`;
      } else if (terrainNoIcons.has(condition)) {
        //coastal,inland,invaders
        tokenConditional = `<presence-req><span class="non-icon">${condition}</span></presence-req>`;
      } else {
        //a land with a particular token
        tokenConditional = `<presence-req><icon class="your-land add-token"><icon class="${condition}"></icon></icon></presence-req>`;
      }
      operator = "conditional";
      iconNameVars += `,${operator},${token},${condition}`;
    }
    growthIcons =
      tokenReqOpen +
      '<icon-row class="tokens">' +
      tokenIcons +
      "</icon-row>" +
      tokenConditional +
      tokenRange +
      tokenReqClose;
    growthText = IconName(`add-token(${iconNameVars})`);
    return [growthIcons, growthText];
  },
  "replace"(growthAction) {
    let replaceIcons = "";
    let iconNameVars = "0";
    const matches = _innerParenRegex.exec(growthAction);
    let replaceOptions = _splitOptions(matches[1]);
    let range = replaceOptions[0];
    let x_is_num = !isNaN(replaceOptions[0]);

    let shift = 0;
    if (x_is_num) {
      iconNameVars = replaceOptions[0];
      shift += 1;
    }
    iconNameVars += "," + replaceOptions[shift] + "," + replaceOptions[shift + 1];
    if (x_is_num) {
      // Ranged replace
      replaceIcons = `<cell-icons class="stack replace"><icon-row class="replace">
          {no-${replaceOptions[shift]}}
          &#9658;{${replaceOptions[shift + 1]}}
          </icon-row>
          {range-${range}}
          </cell-icons>`;
    } else {
      // Local replace
      replaceIcons = `<cell-icons class="stack replace"><icon-row class="replace">
          {no-${replaceOptions[shift]}}
          &#9658;{${replaceOptions[shift + 1]}}
          </icon-row></cell-icons>`;
    }
    return [replaceIcons, IconName(`replace(${iconNameVars})`)];
  },
  "destroy-presence"(growthAction) {
    const matches = _innerParenRegex.exec(growthAction);
    let destroyOptions = _splitOptions(matches[1]);
    let num = destroyOptions[0] || 1;
    let destroyIcons = "";
    for (let i = 0; i < num; i++) {
      destroyIcons += "{destroyed-presence}";
    }
    destroyIcons = `<icon-row class="destroy">${destroyIcons}</icon-row>`;
    return [destroyIcons, IconName(growthAction)];
  },
  "ignore-range"(growthAction, growthActionType) {
    return ["{ignorerange}", IconName(growthActionType)]; //avoiding the hyphen
  },
};

// Shared by the "gain-energy" and "fear" growth actions, which differ only in the
// tag names wrapping the flat and scaling (per-X) icons. Options are, in order:
// an optional flat amount (0 = none), optionally "text" followed by custom text,
// then an optional scaling entity and scaling amount.
// resource is the badge art class: "energy" or "fear".
function getScalingGainTextAndIcons(optionsString, resource, iconNamePrefix) {
  const options = _splitOptions(optionsString);
  let manyIconOpen = "";
  let manyIconClose = "";
  if (isNaN(options[0]) || options.length !== 1) {
    manyIconOpen = '<cell-icons class="combo">';
    manyIconClose = "</cell-icons>";
  }
  let gainIcons = "";
  let x_is_num = !isNaN(options[0]);
  let x_is_zero = Number(options[0]) === 0; // options are strings, so compare numerically
  let x_is_text = options[0] === "text";
  let x_is_flat = x_is_num && !x_is_zero;
  let y_is_text = options[1] !== undefined ? options[1] === "text" : false;
  let has_custom_text = x_is_text || y_is_text;
  let custom_text = "";
  if (has_custom_text) {
    custom_text += y_is_text ? options[2] : options[1];
  }

  let shift = 0;
  shift += x_is_num ? 1 : 0;
  shift += has_custom_text ? 2 : 0;
  let flatValue = options[0];
  let scaling_entity = options[shift];
  let scaling_value = options[shift + 1] !== undefined ? options[shift + 1] : 1;
  if (!isNaN(scaling_entity)) {
    scaling_value = scaling_entity;
    scaling_entity = undefined;
  }
  const customScalingIcon =
    scaling_entity !== undefined
      ? "{" + scaling_entity + "}"
      : "<div class='custom-scaling'></div>";

  let iconNamevars = "0";
  // Flat gain
  if (x_is_flat) {
    gainIcons = `<badge class="${resource}"><value>${flatValue}</value></badge>`;
    iconNamevars = flatValue + "";
  }

  // Scaling gain
  if (scaling_entity || has_custom_text) {
    let gainBadge = `<badge class="${resource} per"><value>${scaling_value}</value></badge>`;
    gainIcons += `<ring-icon class="per ${resource}">${gainBadge}${customScalingIcon}</ring-icon>`;
    iconNamevars += "," + scaling_value + "," + scaling_entity;
    iconNamevars += has_custom_text ? "," + custom_text : "";
  }
  return [manyIconOpen + gainIcons + manyIconClose, IconName(`${iconNamePrefix}(${iconNamevars})`)];
}

// Shared by take-power-card and gain-power-card, which differ only in the
// icon class taken from the action type.
function _renderGainPowerCard(growthAction, growthActionType) {
  let growthIcons, growthText;
  const matches = _innerParenRegex.exec(growthAction);
  let gainPowerCardIcon = `{${growthActionType}}`;
  if (matches) {
    let gainPowerCardOptions = _splitOptions(matches[1]);
    let gainPowerCardType = gainPowerCardOptions[0] || "";
    let gainPCModifierIcon = gainPowerCardOptions[2];
    // Each modifier is a nested <icon> riding the card art: the shared
    // gain-card-modifier class carries size/shadow/colour, modifier-left /
    // modifier-right carry the position. The type gem (minor/major) sits on
    // the left; the optional third option (e.g. noforget) sits on the right.
    gainPowerCardIcon = `<icon class='${growthActionType}'>
                            <icon class='${gainPowerCardType.toLowerCase()} gain-card-modifier modifier-left'></icon>`;
    if (gainPCModifierIcon) {
      gainPowerCardIcon += `<icon class='${gainPCModifierIcon.toLowerCase()} gain-card-modifier modifier-right'></icon>`;
    }
    gainPowerCardIcon += `</icon>`;
  }
  growthIcons = gainPowerCardIcon;
  growthText = IconName(growthAction);
  return [growthIcons, growthText];
}

// Shared by push and gather. Emits one <piece-move> scene: a land, the moved
// pieces in an <icon-row class="pieces">, and — for terrain compositions
// only — a separate half-arrow. The default land is the canonical Spirit
// Island scene art (icon.land-push / icon.land-gather, arrow baked in);
// token/board conditions overlay the land inside it.
function _renderPushGather(growthAction, growthActionType) {
  const matches = _innerParenRegex.exec(growthAction);

  const moveOptions = _splitOptions(matches[1]);
  const moveTarget = isNaN(moveOptions[0]) ? moveOptions[0] : moveOptions[1];
  const moveRange = isNaN(moveOptions[0]) ? 0 : moveOptions[0];
  const moveClass = moveRange > 0 ? "stack push-gather with-range" : "stack push-gather";
  const rangeHTML = moveRange > 0 ? `{range-${moveRange}}` : ``;
  const shift = moveRange > 0 ? 1 : 0;

  let moveCondition;
  let iconNum = 1;
  let landHTML = `<icon class="land-${growthActionType}"></icon>`;
  if (moveOptions[1 + shift]) {
    moveCondition = moveOptions[1 + shift];
    if (!isNaN(moveCondition)) {
      iconNum = moveCondition;
      moveCondition = ``;
    } else if (terrainDouble.has(moveCondition)) {
      landHTML = `<icon class="${moveCondition} terrain-double">{${growthActionType}-arrow}</icon>`;
    } else if (terrainSingle.has(moveCondition)) {
      landHTML = `<icon class="${moveCondition} terrain-single">{${growthActionType}-arrow}</icon>`;
    } else {
      landHTML = `<icon class="land-${growthActionType}">{${moveCondition}}</icon>`;
    }
    if (moveOptions[2 + shift]) {
      iconNum = moveOptions[2 + shift];
    }
  }

  let piecesHTML = `{${moveTarget}}`;
  if (moveTarget.includes("/")) {
    // "Or" targets, joined by the backslash icon
    piecesHTML = moveTarget
      .split("/")
      .map((target) => `{${target}}`)
      .join("{backslash}");
  } else if (iconNum > 1) {
    piecesHTML = `{${moveTarget}}`.repeat(iconNum);
  }

  const growthIcons =
    `<cell-icons class="${moveClass}">` +
    `<piece-move class="${growthActionType}">${landHTML}` +
    `<icon-row class="pieces">${piecesHTML}</icon-row></piece-move>` +
    `${rangeHTML}</cell-icons>`;
  const growthText = IconName(
    `${growthActionType}(${moveRange},${moveTarget},${moveCondition},${iconNum})`
  );
  return [growthIcons, growthText];
}

// Positions for numLocs icons arranged around an ellipse, shared by the
// gain-element and element-marker renderers. xScale/yScale stretch the circle
// and theta rotates it; the defaults reproduce a plain circle bit-for-bit.
// (A third, differently-tuned copy of this math lives in the presence-node
// code — unify deliberately if ever touched.)
function _ellipseIconPositions(numLocs, radSize, xScale = 1, yScale = 1, theta = 0) {
  const positions = [];
  for (let i = 0; i < numLocs; i++) {
    const pos_angle = (i * 2 * Math.PI) / numLocs - Math.PI * (1 - 1 / 6);
    const x_loc = xScale * radSize * Math.cos(pos_angle);
    const y_loc = yScale * radSize * Math.sin(pos_angle);
    const x = Math.cos(theta) * x_loc + Math.sin(theta) * y_loc;
    const y = -Math.sin(theta) * x_loc + Math.cos(theta) * y_loc;
    positions.push({ x, y });
  }
  return positions;
}

// Shared by lose-range and gain-range; a negative gain-range also renders as a loss.
function _renderGainLoseRange(growthAction, growthActionType) {
  let growthIcons;
  const matches = _innerParenRegex.exec(growthAction);
  let rangeOptions = _splitOptions(matches[1]);
  let range = rangeOptions[0];
  if (range < 0 || growthActionType.includes("lose")) {
    growthIcons = `<cell-icons class="stack gain-range">{lose-range-${Math.abs(
      range
    )}}</cell-icons>`;
  } else {
    growthIcons = `<cell-icons class="stack gain-range">{gain-range-${range}}</cell-icons>`;
  }
  return [growthIcons, IconName(`growth-${growthAction}`)];
}

// Shared by custom and custom-wide, which differ only in the wide-growth class.
function _renderCustom(growthAction, growthActionType) {
  const matches = _outerParenRegex.exec(growthAction);
  let customOptions = _splitOptions(matches[1]);
  let customIcon = customOptions[1];
  let customText = customOptions[0];
  let isWide = growthActionType === "custom-wide" ? " wide" : "";
  let listIcons = "";
  if (customIcon) {
    if (customIcon === "text") {
      customIcon = "<span class='non-icon'>" + customOptions[2] + "</span>";
    } else {
      for (let i = 1; i < customOptions.length; i++) {
        listIcons += `{${customOptions[i]}}`;
      }
      customIcon = listIcons;
    }
  } else {
    customIcon = "<div class='custom-scaling'></div>";
  }
  return [`<cell-icons class='custom${isWide}'>${customIcon}</cell-icons>`, customText];
}

// Parsed shape of an add-presence action, shared by the two renderers that need
// it: _renderAddPresence below (icons) and IconName's "add-presence" case
// (subtext, in nine languages). Those two used to re-derive mode selection and
// option slotting independently, in two dialects that had drifted apart, so
// every new option had to be written twice in two different shapes.
//
// This owns *structure* only — which mode the action is in, and which option
// means what. Each side still owns its own presentation, because the two
// legitimately differ: the icons normalize sand/sands and wetlands/wetland, the
// text rewrites "presence" to "your-presence", and the same joiner renders as
// "&" in icons but " & " in text.
//
// Takes the already-split, already-trimmed option array, NOT the action string,
// and returns a descriptor — so callers hold `presenceOptions` as an object with
// named fields rather than as a bare array indexed by position. IconName splits
// its own options slightly differently from _splitOptions (it prefers ';' when
// the string contains one), and passing the array in keeps that difference where
// it has always been.
//
// The grammar: add-presence(range, ...rest), where the literals "text", "token"
// and "relative" in the second slot each select a mode and anything else is a
// list of land requirements. A token form may carry land requirements too, in
// the slots after its and/or — add-presence(any,token,beasts,or,ocean).
function _parseAddPresence(options) {
  const parsed = {
    range: options[0], // a number, "any", or an element name (scaling range)
    isAnyRange: options[0] === "any",
  };

  if (options.length < 2) {
    parsed.mode = parsed.isAnyRange ? "any" : "plain";
    return parsed;
  }

  switch (options[1]) {
    case "text":
      parsed.mode = "text";
      parsed.text = options[2] || "";
      // Trailing icon names. The legacy test is on options[3] being truthy, so
      // a trailing empty option means "no icons" rather than one blank one.
      parsed.textIcons = options[3] ? options.slice(3) : [];
      return parsed;
    case "token":
      parsed.mode = "token";
      parsed.token = options[2];
      parsed.tokenJoin = options[3]; // "and" | "or" | "instead", matched case-sensitively as ever
      // Without a join word both renderers used to fall off the end of their
      // switch, leaving the icons an empty <presence-req> and the text side to
      // die on `localize[lang]` with an undefined `localize` — an error cell
      // with a TypeError behind it and no hint as to the cause. Say so instead.
      if (!["and", "or", "instead"].includes(parsed.tokenJoin)) {
        throw new Error(
          "add-presence token needs 'and' or 'or' after it, e.g. add-presence(1,token,beasts,and)"
        );
      }
      // Land requirements after the join word. Only the and/or forms take them:
      // "instead" is legacy and superseded by add-token(...). Before this was
      // read, every option past the join word was discarded by both renderers,
      // so nothing that used to render can be reinterpreted by it.
      Object.assign(
        parsed,
        _parseAddPresenceReqs(
          options,
          parsed.tokenJoin === "and" || parsed.tokenJoin === "or" ? 4 : options.length
        )
      );
      return parsed;
    case "relative":
      parsed.mode = "relative";
      parsed.anchor = options[2];
      // Land requirements after the anchor, exactly as the token form takes
      // them after its join word. Everything past the anchor used to be
      // discarded by both renderers, so no file that renders today changes.
      Object.assign(parsed, _parseAddPresenceReqs(options, 3));
      return parsed;
  }

  parsed.mode = "reqs";
  Object.assign(parsed, _parseAddPresenceReqs(options, 1));
  return parsed;
}

// One land-requirement list: every option from `start` up to an "or"/"and"
// terminator (which may be absent), plus how those requirements get joined.
// Shared by the bare requirement form (start 1) and the token form (start 4) so
// the two agree on terminators, joiners and the thresholds below.
//
// The thresholds are expressed against the number of option slots the list was
// given rather than the raw option count, which is what makes them portable to
// a start other than 1 while leaving the start-1 behavior bit-for-bit unchanged.
function _parseAddPresenceReqs(options, start) {
  const reqs = [];
  for (let i = start; i < options.length; i++) {
    const lowered = options[i].toLowerCase();
    if (lowered === "or" || lowered === "and") {
      break;
    }
    reqs.push(options[i]);
  }

  // Negated requirements are moved to the end, keeping their order among
  // themselves and among the positives. Position is what distinguishes the two
  // in the subtext: a run of negations states "without" once and then just
  // names the rest, which reads identically to a bare positive, so
  // (no-blight, disease) and (no-blight, no-disease) would both come out as
  // "Land without Blight and Disease". Grouping the negations last makes the
  // first of them the boundary — everything before it is required, everything
  // from it on is forbidden — giving "Land with Disease and no Blight" for the
  // mixed list. Sorted here rather than in either renderer so the icons and the
  // subtext are driven by one array and cannot end up in different orders. The
  // test matches the subtext renderer's own, which is case-sensitive on the
  // raw option.
  const isNegated = (req) => req.startsWith("no-");
  const orderedReqs = reqs.filter((req) => !isNegated(req)).concat(reqs.filter(isNegated));

  const reqSlots = options.length - start;
  const operatorWord = options.at(-1);
  return {
    reqs: orderedReqs,
    reqSlots,
    operatorWord,
    isOr: operatorWord.toLowerCase() === "or",
    // Three or more requirements are joined by a symbol ("/", "&"), two by the
    // spelled-out word. Historical rule, kept as-is: it keys off the slot count,
    // so it only lines up when an "or"/"and" terminator was supplied.
    symbolic: reqSlots > 3,
    // How many joiners the icon side emits. It has always appended one *after*
    // requirement i while i < reqSlots - 2, which comes up one short when the
    // terminator is missing; the text side puts one *before* every requirement
    // after the first. The two agree on every well-formed action, and this is not
    // the place to change what a malformed one renders — so both rules are kept.
    iconJoinerCount: reqSlots - 2,
  };
}

// The icons for one land-requirement list, without the <presence-req> wrapper.
// A 3+ 'or' list joins with the backslash icon (the text side keeps "/");
// the 3+ 'and' list stays a text "&".
function _addPresenceReqsIcons(presenceOptions) {
  const operator = presenceOptions.symbolic
    ? presenceOptions.isOr
      ? "{backslash}"
      : "&"
    : " " + IconName(presenceOptions.operatorWord) + " ";

  let reqsIcons = "";
  presenceOptions.reqs.forEach((rawReq, i) => {
    // Check for common typos
    let presenceReq = rawReq.toLowerCase();
    presenceReq = presenceReq.includes("sands")
      ? presenceReq
      : presenceReq.replace("sand", "sands");
    presenceReq = presenceReq.replace("wetlands", "wetland");

    // Icons
    switch (presenceReq) {
      case "inland":
      case "coastal":
      case "invaders":
        reqsIcons +=
          presenceOptions.reqSlots < 2
            ? "<span class='non-icon'>" +
              translateTerm("land", presenceReq).toUpperCase() +
              "</span>" // This do-nothing Icon just creates 50px of height to make everything line up. Other ideas?
            : "<span class='non-icon small'>" +
              translateTerm("land", presenceReq).toUpperCase() +
              "</span>";
        break;
      case "no-own-presence":
        reqsIcons += "{no-presence}";
        break;
      default:
        reqsIcons += "{" + presenceReq + "}";
    }

    if (i < presenceOptions.iconJoinerCount) {
      reqsIcons += operator;
    }
  });
  return reqsIcons;
}

// add-presence; also delegated to by the legacy add-presence-custom renderer.
//
// Emits the consolidated growth-cell vocabulary (see "Growth vocabulary
// consolidation" in renderer-css-improvement-plan.md): one <cell-icons> wrapper
// whose classes carry the mode, <icon-row class="plus"> for the "+presence"
// line, <presence-req> rows, and a bare {range-N}. An "any" range emits no
// range element at all — absence is the signal, there is no spacer element.
function _renderAddPresence(growthAction) {
  const matches = _outerParenRegex.exec(growthAction);
  if (!matches) {
    throw new Error("add-presence requires options, e.g. add-presence(1)");
  }
  const presenceOptions = _parseAddPresence(_splitOptions(matches[1]));

  // Extra icons share the "+{presence}" line rather than starting a row of
  // their own, so a land requirement costs no height (the token 'and' form).
  const plusRow = (extra = "") => `<icon-row class="plus">+{presence}${extra}</icon-row>`;
  const rangeHTML = presenceOptions.isAnyRange ? "" : `{range-${presenceOptions.range}}`;
  // The land the presence/token goes in, on a row of its own.
  const landRow = () =>
    presenceOptions.reqs.length
      ? `<presence-req>${_addPresenceReqsIcons(presenceOptions)}</presence-req>`
      : "";

  // The forms that accept land requirements need a row the older layouts never
  // had. Flag the wrapper so CSS can make room without touching the forms that
  // came before. The 'or' and 'relative' variants are flagged separately
  // because each is a different height.
  const hasLandRow =
    (presenceOptions.mode === "token" || presenceOptions.mode === "relative") &&
    presenceOptions.reqs.length > 0;

  let artClasses;
  let innerHTML;
  switch (presenceOptions.mode) {
    case "plain":
      // The bare add-presence(N) form: base cell-icons geometry, no mode class.
      artClasses = "";
      innerHTML = plusRow() + rangeHTML;
      break;
    case "any":
      // add-presence(any): base geometry too — the absent range element is
      // what distinguishes it, not a class.
      artClasses = "";
      innerHTML = plusRow();
      break;
    case "text": {
      // Custom text presence addition. With no trailing icons the
      // <presence-req> is empty on purpose: a min-height rule on the .text
      // form reserves the row the icons would have taken, keeping the cell
      // aligned with its neighbours.
      artClasses = "req text";
      const textIcons = presenceOptions.textIcons.length
        ? `<icon-row>${presenceOptions.textIcons.map((icon) => `{${icon}}`).join("")}</icon-row>`
        : "";
      innerHTML = plusRow() + `<presence-req>${textIcons}</presence-req>` + rangeHTML;
      break;
    }
    case "token":
      switch (presenceOptions.tokenJoin) {
        case "and":
          if (hasLandRow) {
            // "+{presence}{beasts}" on one line, so the land requirement below
            // costs no extra height: without this the token has a row of its
            // own and the cell is four rows tall. The bare 'and' form keeps
            // its original two-row layout.
            artClasses = "req with-land";
            innerHTML =
              plusRow(`<icon class='${presenceOptions.token} add-token'></icon>`) +
              landRow() +
              rangeHTML;
          } else {
            artClasses = "req";
            innerHTML =
              plusRow() +
              `<presence-req><span class='plus-text'>+ </span>` +
              `<icon class='${presenceOptions.token} add-token'></icon></presence-req>` +
              rangeHTML;
          }
          break;
        case "or":
          // Presence or token on one line, inside its own row.
          artClasses = hasLandRow ? "req with-land with-land-or" : "req";
          innerHTML =
            `<icon-row class="or">${plusRow()}{backslash}{${presenceOptions.token}}</icon-row>` +
            landRow() +
            rangeHTML;
          break;
        case "instead":
          // Legacy: superseded by the add-token(...) action. Kept so old
          // hand-written files render; not worth further icon work.
          artClasses = "req";
          innerHTML = plusRow() + "<presence-req></presence-req>" + rangeHTML;
          break;
      }
      break;
    case "relative":
      // <icon-row class="relative"> is display:flex, so the anchor and the
      // range share one line. That leaves room for the land requirement to
      // take a row of its own between the presence and them, rather than
      // riding the presence line the way the token form has to.
      artClasses = hasLandRow ? "req with-land with-land-relative" : "req";
      innerHTML =
        plusRow() +
        landRow() +
        `<icon-row class="relative"><presence-req>{${presenceOptions.anchor.toLowerCase()}}</presence-req>${rangeHTML}</icon-row>`;
      break;
    default:
      // An OR or an AND land requirement on the presence itself.
      artClasses = "req";
      innerHTML =
        plusRow() +
        `<presence-req>${_addPresenceReqsIcons(presenceOptions)}</presence-req>` +
        rangeHTML;
  }

  const classAttr = artClasses ? `add-presence ${artClasses}` : "add-presence";
  const growthIcons = `<cell-icons class="${classAttr}">${innerHTML}</cell-icons>`;
  return [growthIcons, IconName(growthAction)];
}

function buildPresenceTracks() {
  // First build the energy track, then make decisions on plays track
  let { energyHTML, playsNoFirstFlag } = parseEnergyTrackValues();
  let cardPlayHTML = parseCardPlayTrackValues(playsNoFirstFlag);
  if (DEBUG) {
    console.log("BUILDING PRESENCE TRACKS");
  }
  const board = document.querySelectorAll("board")[0];
  const presenceTable = board.getElementsByTagName("presence-tracks")[0];
  _linkedBanner = _linkedBannerSource(presenceTable);

  // Allow custom heading name
  let customNameText = presenceTable.getAttribute("customname")
    ? ` customName="${presenceTable.getAttribute("customname")}"`
    : "";

  // Enable additional presence tracks
  const additionalTracks = Array.from(document.getElementsByTagName("additional-track"));
  let additionalTrackHTML = "";
  additionalTracks.forEach((additionalTrack, i) => {
    additionalTrackHTML += parseAdditionalTrackTags(additionalTrack, i);
  });

  presenceTable.innerHTML =
    `<presence-title><section-title${customNameText}>Presence</section-title></presence-title>` +
    "<table id='presence-table'><tbody>" +
    energyHTML +
    cardPlayHTML +
    additionalTrackHTML +
    "</tbody></table>";

  //detect combined-banners
  const combinedBanner = presenceTable.getAttribute("banner");
  if (_linkedBanner) {
    // The banner is painted along banner-links instead (drawLinkedTrackBanner),
    // so the straight art the track writers parked on <board> gives way to an
    // empty picture for it to fill.
    Array.from(board.children)
      .filter((el) =>
        el.matches(
          "track-banner-art.energy-track, track-banner-art.plays-track, " +
            'track-banner-art[class^="additional-track"]'
        )
      )
      .forEach((el) => el.remove());
    const linkedArt = document.createElement("track-banner-art");
    linkedArt.classList.add("linked-track");
    const linkedImage = document.createElement("img");
    linkedImage.setAttribute("alt", "");
    linkedArt.appendChild(linkedImage);
    board.appendChild(linkedArt);
    presenceTable.removeAttribute("banner");
  } else if (combinedBanner && combinedBanner !== "null") {
    // Prepare banner
    if (DEBUG) {
      console.log("preparing combined banner");
    }
    if (DEBUG) {
      console.log(combinedBanner);
    }
    if (combinedBanner) {
      createTrackBannerArt(combinedBanner, presenceTable, "combined");
    }
    presenceTable.removeAttribute("banner");
  }

  //Allow for Notes
  const presenceNote = presenceTable.getAttribute("note");
  presenceTable.removeAttribute("note");
  if (presenceNote) {
    const note = document.createElement("presence-note");
    const title = presenceTable.querySelectorAll("section-title")[0];
    title.classList.add("has-note");
    note.innerHTML = presenceNote;
    title.after(note);
  }
  const presenceBottom = document.createElement("presence-bottom");
  presenceTable.appendChild(presenceBottom);
}

// Builds the <track-banner-art> element for one track. Where it then goes
// differs: the presence tracks park theirs on <board> and addTrackBanners moves
// and measures them, while a growth presence-track() nests its own.
//
// The art is an <img> stretched to the box's width and to banner-v-scale in
// height, not a CSS background: the image export (dom-to-image-more) rewrites
// every element's `background` shorthand, and in some browsers that drops
// background-size — the banner then came out at the upload's natural size,
// oversized and cut off, in the download only.
function makeTrackBannerArt(banner, trackTemplate, className) {
  const newTrackBanner = document.createElement("track-banner-art");
  newTrackBanner.classList.add(className);
  let bannerScale = trackTemplate ? trackTemplate.getAttribute("banner-v-scale") : "";
  if (!bannerScale) {
    bannerScale = "100";
  }
  if (bannerScale.at(-1) !== "%") {
    bannerScale = bannerScale + "px";
  }
  const bannerImage = document.createElement("img");
  bannerImage.setAttribute("src", banner);
  bannerImage.setAttribute("alt", "");
  // An unparseable scale is dropped here and the stylesheet's 100% applies.
  bannerImage.style.height = bannerScale;
  newTrackBanner.appendChild(bannerImage);
  return newTrackBanner;
}

function createTrackBannerArt(banner, trackTemplate, type, i = "") {
  const board = document.querySelectorAll("board")[0];
  board.appendChild(makeTrackBannerArt(banner, trackTemplate, `${type}-track${i}`));
}

function parseEnergyTrackValues() {
  const board = document.querySelectorAll("board")[0];
  const energyTrackTemplate = board.getElementsByTagName("energy-track")[0];
  const energyValues = energyTrackTemplate.getAttribute("values");
  const energyOptions = energyValues.split(",");

  // Prepare banner
  const energyBanner = energyTrackTemplate.getAttribute("banner");
  if (energyBanner) {
    createTrackBannerArt(energyBanner, energyTrackTemplate, "energy");
  }

  let energyHTML = "<tr id='energy-track'>";

  // This can be scaled to move the first presence icon.
  energyHTML += "<td class='spacer'></td>";
  const isMiddleRowNode = (text) => text.startsWith("middle") || text.startsWith("bonus");
  // The card-play track keeps its starting node unless the energy track opens
  // with a run of two or more middle-row nodes (Wounded Waters) — then the
  // first middle node is the board's only starting node. A single opening
  // middle node (Hearth Vigil) or a middle node later in the track changes
  // nothing on the plays track.
  const playsNoFirstFlag =
    energyOptions.length > 1 &&
    isMiddleRowNode(energyOptions[0]) &&
    isMiddleRowNode(energyOptions[1]);
  let firstIsMiddle = false;
  let isFirst = false;
  for (let i = 0; i < energyOptions.length; i++) {
    // option allows for placing presence track icons in the "middle row"
    let nodeText = energyOptions[i];
    let isMiddle = "";
    let addRing = true;
    const regExpOuterParentheses = /\(\s*(.+)\s*\)/;
    if (i === 0 || (firstIsMiddle && !isMiddleRowNode(nodeText))) {
      isFirst = true;
    }
    firstIsMiddle = false;
    if (isMiddleRowNode(nodeText)) {
      if (DEBUG) {
        console.log("found a middle node: " + nodeText);
      }
      let nodeClass = "middle";
      if (nodeText.startsWith("bonus")) {
        if (DEBUG) {
          console.log("adding bonus text");
        }
        nodeClass += " bonus";
      }
      nodeText = regExpOuterParentheses.exec(nodeText)[1];
      isMiddle = ` rowspan="2" class="${nodeClass}"`;
      if (i === 0) {
        firstIsMiddle = true;
      }
      addRing = false;
    }

    energyHTML +=
      "<td" +
      isMiddle +
      ">" +
      getPresenceNodeHtml(nodeText, isFirst, i, "energy", addRing) +
      "</td>";
    isFirst = false;
  }
  energyHTML += "</tr>";
  board.getElementsByTagName("energy-track")[0].removeAttribute("values");
  if (DEBUG) {
    console.log(energyHTML);
  }
  return { energyHTML: energyHTML, playsNoFirstFlag: playsNoFirstFlag };
}

function parseCardPlayTrackValues(playsNoFirstFlag = false) {
  const board = document.querySelectorAll("board")[0];
  const playsTrackTemplate = board.getElementsByTagName("card-play-track")[0];
  const cardPlayValues = playsTrackTemplate.getAttribute("values");
  const cardPlayOptions = cardPlayValues.split(",");

  // Prepare banner
  const cardPlayBanner = playsTrackTemplate.getAttribute("banner");
  if (cardPlayBanner) {
    createTrackBannerArt(cardPlayBanner, playsTrackTemplate, "plays");
  }

  let cardPlayHTML = "<tr id='plays-track'>";

  // This can be scaled to move the first presence icon.
  cardPlayHTML += "<td class='spacer'></td>";

  for (let i = 0; i < cardPlayOptions.length; i++) {
    let first = i === 0 && !playsNoFirstFlag ? true : false;
    cardPlayHTML +=
      "<td>" + getPresenceNodeHtml(cardPlayOptions[i], first, i, "card", false) + "</td>";
  }
  cardPlayHTML += "</tr>";
  board.getElementsByTagName("card-play-track")[0].removeAttribute("values");
  return cardPlayHTML;
}

function parseAdditionalTrackTags(additionalTrack, i) {
  const board = document.querySelectorAll("board")[0];
  const additionalTrackValues = additionalTrack.getAttribute("values");
  const additionalTrackOptions = additionalTrackValues.split(",");
  const additionalTrackTemplate = board.getElementsByTagName("card-play-track")[0];

  // Prepare banner
  const additionalTrackBanner = additionalTrackTemplate.getAttribute("banner"); //Use CardPlay banner
  if (additionalTrackBanner) {
    createTrackBannerArt(additionalTrackBanner, additionalTrackTemplate, "additional", i);
  }

  let additionalTrackHTML = `<tr id='additional-track${i}' class='additional-track'>`;

  // This can be scaled to move the first presence icon.
  additionalTrackHTML += "<td class='spacer'></td>";

  for (let i = 0; i < additionalTrackOptions.length; i++) {
    additionalTrackHTML +=
      "<td>" + getPresenceNodeHtml(additionalTrackOptions[i], i === 0, i, "card", false) + "</td>";
  }
  additionalTrackHTML += "</tr>";
  additionalTrack.removeAttribute("values");
  return additionalTrackHTML;
}

// Options arrive as strings. A single digit comes back as a number, which
// IconName's `num > 0` and `num === 0` checks rely on; anything else comes back
// undefined, so callers write `_asDigit(x) || x`. Zero is falsy, so "0" stays a
// string through that idiom, and the checks that care test for both.
//
// Every language prints Western digits. Do not swap native numerals in here:
// the result is tested as a number, so a non-digit sends every numeric option
// down the wrong branch.
function _asDigit(value) {
  return /^[0-9]$/.test(String(value)) ? Number(value) : undefined;
}

const elementNames = new Set(["sun", "moon", "fire", "air", "plant", "water", "earth", "animal"]);
const terrainSingle = new Set(["wetland", "wetlands", "mountain", "sand", "sands", "jungle"]);
const terrainDouble = new Set([
  "ocean",
  "jungle-wetland",
  "wetland-jungle",
  "jungle-sand",
  "sand-jungle",
  "jungle-sands",
  "sands-jungle",
  "sand-wetland",
  "wetland-sand",
  "sands-wetland",
  "wetland-sands",
  "mountain-jungle",
  "jungle-mountain",
  "mountain-wetland",
  "wetland-mountain",
  "mountain-sand",
  "sand-mountain",
  "mountain-sands",
  "sands-mountain",
]);
const terrainTypes = new Set(["coastal", "inland"]);
const terrainNoIcons = new Set(["coastal", "inland", "invaders"]);
const terrains = new Set([...terrainSingle, ...terrainDouble, ...terrainTypes]);

function getPresenceNodeHtml(
  nodeText,
  first,
  nodeIndex,
  trackType,
  addEnergyRing,
  forceEnergyRing = false,
  forceShadow = false,
  forceNone = false
) {
  //Find values between parenthesis
  const regExp = /\(([^)]+)\)/;
  const regExpOuterParentheses = /\(\s*(.+)\s*\)/;

  // Every node will have a presence-node element with
  // a ring-icon element inside, so we can add these now.
  const presenceNode = document.createElement("presence-node");
  const nodeID = trackType + nodeIndex;
  presenceNode.setAttribute("id", nodeID);
  const ring = document.createElement("ring-icon");
  presenceNode.appendChild(ring);
  // Will be populated with the sub text that will be added at the end
  let subText = "";
  // Will be populated with the raw HTML that will go inside the ring-icon element.
  let inner = "";
  // Will be populated with some info useful for TTS.
  let ttsInfo = "";

  let force_first = false;

  // Setup values
  let addIconShadow = false;

  if (DEBUG) {
    console.log(
      "--Presence Node-- Text:" +
        nodeText +
        ", First?:" +
        first +
        ", nodeIndex:" +
        nodeIndex +
        ", trackType: " +
        trackType
    );
  }

  // Blank nodes
  if (nodeText.startsWith("blank")) {
    ring.classList.add("blank-ring");
  }

  // Check splitpath nodes
  if (nodeText.startsWith("split(")) {
    if (DEBUG) {
      console.log("Split Path node - version 1");
    }
    nodeText = regExpOuterParentheses.exec(nodeText)[1];
    let splitNodes = nodeText.split(";");
    if (DEBUG) {
      console.log(splitNodes);
    }
    let splitSubtext = "";
    for (let i = 0; i < splitNodes.length; i++) {
      let splitNodeHTML = getPresenceNodeHtml(
        splitNodes[i],
        first,
        nodeIndex + "-" + i,
        trackType,
        addEnergyRing,
        forceEnergyRing,
        forceShadow,
        forceNone
      );
      let holder = document.createElement("holder");
      holder.innerHTML = splitNodeHTML;
      let subtext = holder.getElementsByTagName("subtext")[0];
      if (i === 0) {
        splitSubtext += subtext.innerHTML;
        subtext.remove();
        inner += holder.innerHTML;
      } else {
        subtext.innerHTML = splitSubtext + "/" + subtext.innerHTML;
        inner += holder.innerHTML;
        holder.remove();
      }
    }
    inner = `<split-presence-node>${inner}</split-presence-node>`;
    return inner;
  }

  //Handle text override
  let overrideText = "";
  if (nodeText.split("*")[1]) {
    overrideText = nodeText.split("*")[1].split("^")[0].split("_")[0].split("~")[0];
    if (DEBUG) {
      console.log("Override Text: " + overrideText);
    }
  }

  //Correct any inclusion of commas (now that override is done)
  nodeText = nodeText.replaceAll(",", ";");

  //Handle ^ (node notation)
  let addDeepLayers = false;
  let iconDeepLayers;
  if (nodeText.split("^")[1]) {
    iconDeepLayers = nodeText.split("^")[1].split("_")[0].split("*")[0].split("~")[0];
    addDeepLayers = true;
    if (DEBUG) {
      console.log("Adding Icon: " + iconDeepLayers);
    }
  }

  // Handle _ (force node backgrounds)
  let optionsNodeBack;
  if (nodeText.split("_")[1]) {
    optionsNodeBack = nodeText.split("_")[1].split("^")[0].split("*")[0].split("~")[0];
    if (optionsNodeBack.includes("energy")) {
      forceEnergyRing = true;
    }
    if (optionsNodeBack.includes("shadow")) {
      forceShadow = true;
    }
    if (optionsNodeBack.includes("none")) {
      forceNone = true;
    }
    if (optionsNodeBack.includes("nofirst")) {
      first = false;
    } else if (optionsNodeBack.includes("first")) {
      first = true;
      force_first = true;
    }
    if (optionsNodeBack.includes("shift(")) {
      const matches = regExp.exec(optionsNodeBack);
      const shiftOptions = matches[1].split(";");
      let shift = shiftOptions[0] ? shiftOptions[0] + "%" : "0%";
      let slide = shiftOptions[1] ? -1 * shiftOptions[1] + "%" : "0%";
      // store shift info for later
      presenceNode.setAttribute("shift", `translate(${shift},${slide})`);
    }
  }

  // Handle ~ (subtext location)
  if (nodeText.split("~")[1]) {
    let optionsSubtextLocation = nodeText.split("~")[1].split("^")[0].split("*")[0].split("_")[0];
    if (optionsSubtextLocation.includes("top")) {
      presenceNode.classList.add("top-subtext");
    }
    if (optionsSubtextLocation.includes("left")) {
      presenceNode.classList.add("left-subtext");
    }
    if (optionsSubtextLocation.includes("right")) {
      presenceNode.classList.add("right-subtext");
    }
  }

  //Clean the node text
  nodeText = nodeText.split("_")[0].split("^")[0].split("*")[0].split("~")[0];

  //Check for first
  if (first === true && trackType !== "special") {
    presenceNode.classList.add("first");
  }
  if (force_first === true) {
    presenceNode.classList.add("force-first");
  }

  //Get the node inners and subtext
  [inner, subText, addEnergyRing, addIconShadow, ttsInfo] = getPresenceNodeInnerHTML(
    nodeText,
    trackType,
    first
  );

  presenceNode.setAttribute("ttsInfo", ttsInfo);

  if (!forceNone) {
    if ((addEnergyRing || forceEnergyRing) && !forceShadow) {
      inner = '<node-plate class="energy">' + inner + "</node-plate>";
    }
    if (addIconShadow || forceShadow) {
      inner = '<node-plate class="shadow">' + inner + "</node-plate>";
    }
  }
  ring.innerHTML = inner;
  if (addDeepLayers) {
    let valueText = "";
    if (iconDeepLayers.startsWith("energy")) {
      const matches = regExp.exec(iconDeepLayers);
      const valueNum = matches[1];
      valueText = "<value>" + valueNum + "</value>";
      iconDeepLayers = "energy-blank";
    }
    if (iconDeepLayers.startsWith("pay")) {
      const matches = regExp.exec(iconDeepLayers);
      const valueNum = Math.abs(matches[1]);
      valueText = `<value>${-valueNum}</value>`;
      iconDeepLayers = "energy-blank";
      let localText = translate("presenceNode.payEnergyTo", { valueNum, subText });
      subText = localText;
    }
    presenceNode.innerHTML =
      "<deep-layers>" +
      "<icon class='" +
      iconDeepLayers +
      " " +
      trackType +
      "-deep-layers'>" +
      valueText +
      "</icon></deep-layers>" +
      presenceNode.innerHTML;
    presenceNode.getElementsByTagName("ring-icon")[0].classList.add("deep-layers");
    ring.classList.add("deep-layers");
  }
  if (overrideText) {
    subText = overrideText;
  }
  presenceNode.innerHTML += "<subtext>" + subText + "</subtext>";
  return presenceNode.outerHTML;
}

function getPresenceNodeInnerHTML(
  nodeText,
  trackType = "card",
  first = false,
  addEnergyRing = false
) {
  // Variables
  let subText = "";
  let inner = "";
  const regExp = /\(([^)]+)\)/;
  let addIconShadow = false;
  let ttsInfo = [[], [], [], []]; // energy,bonusenergy,plays,elements

  // Setup node class
  if (trackType === "special") {
    trackType = "special-ring";
    addEnergyRing = false;
  }
  if (trackType === "energy") {
    addEnergyRing = true;
  }

  //This code allows the user to include +energy in this way too: energy(+1)
  if (nodeText.includes("energy(+")) {
    nodeText = nodeText.replace("energy(+", "bonusenergy(");
  }

  //This code allows the user to include gain-card-play in this way too: plays(+1)
  if (nodeText.includes("plays(+")) {
    nodeText = nodeText.replace("plays(+", "gain-card-play(");
  }

  const plusRegex = /\+(?![^()]*(?:\([^()]*\))?\))/gm;
  let splitOptions = nodeText.split(plusRegex).map((item) => item.trim());

  //This code allows user to include +energy such as: +1
  const plus_check = splitOptions.indexOf("");
  if (plus_check !== -1) {
    splitOptions.splice(plus_check, 1);
    splitOptions[plus_check] = `bonusenergy(${splitOptions[plus_check]})`;
    trackType = "energy";
  }

  if (DEBUG) {
    console.log(`Processing ${splitOptions}`);
  }

  const numLocs = splitOptions.length;
  let innerFinal = "";
  let subTextFinal = "";
  for (let i = 0; i < splitOptions.length; i++) {
    let option = splitOptions[i].split("(")[0];
    let fullOption = splitOptions[i];
    // Set by options drawn with a range or a move arrow. Sharing a node with
    // other icons, they take the shadow themselves and the node loses its
    // energy plate (fire+air keeps the plate; move-presence(1)+air does not).
    let hasRangeOrArrow = false;

    // Convert number values into energy/plays
    if (!isNaN(option)) {
      if (trackType === "energy") {
        fullOption = `energy-default(${option})`;
        option = `energy-default`;
      } else if (trackType === "special-ring") {
        fullOption = `special-default(${option})`;
        option = `special-default`;
      } else {
        fullOption = `plays-default(${option})`;
        option = `plays-default`;
      }
    }

    if (DEBUG) {
      console.log(`Option(${i}):${option} with ${splitOptions[i]}`);
    }

    // process the node
    switch (option) {
      case "push": {
        const matches = regExp.exec(fullOption);
        const moveTarget = matches[1];
        let pieces = "";
        if (moveTarget.split(";")[0].toLocaleLowerCase() === "incarna") {
          if (moveTarget.split(";")[1]) {
            pieces = `<icon class="incarna ${moveTarget.split(";")[1]}"></icon>`;
          } else {
            pieces = "{incarna}";
          }
        } else {
          pieces = moveTarget
            .split(";")
            .map((piece) => `{${piece}}`)
            .join("{backslash}");
        }
        inner =
          '<piece-move class="push"><icon class="land-push"></icon>' +
          `<icon-row class="pieces">${pieces}</icon-row></piece-move>`;
        splitOptions[i] = "track-" + fullOption; // rename the option
        break;
      }
      case "gather": {
        const matches = regExp.exec(fullOption);
        const moveTarget = matches[1];
        inner =
          '<piece-move class="gather"><icon class="land-gather"></icon>' +
          `<icon-row class="pieces">{${moveTarget}}</icon-row></piece-move>`;
        splitOptions[i] = "track-" + fullOption; // rename the option
        break;
      }
      case "energy": {
        const matches = regExp.exec(fullOption);
        const num = matches[1];
        inner = `<node-plate class="energy"><value>${num}</value></node-plate>`;
        splitOptions[i] = `energy-special(${num})`; // rename the option
        addEnergyRing = false; //adds its own
        addIconShadow = false;
        ttsInfo[0].push(num);
        break;
      }
      case "energy-default": {
        const matches = regExp.exec(fullOption);
        const num = matches[1];
        inner = `<node-plate class="energy"><value>${num}</value></node-plate>`;
        splitOptions[i] = first ? `energy-first(${num})` : num; // rename the option
        addEnergyRing = false; //adds its own
        addIconShadow = false;
        ttsInfo[0].push(num);
        break;
      }
      case "bonusenergy": {
        const matches = regExp.exec(fullOption);
        const num = matches[1];
        inner = `<node-plate class="energy"><value>+${num}</value></node-plate>`;
        addEnergyRing = false; //adds its own
        addIconShadow = false;
        ttsInfo[1].push(num);
        break;
      }
      case "plays": {
        const matches = regExp.exec(fullOption);
        const num = matches[1];
        inner = `<node-plate class="plays"><value>${_asDigit(num) || num}</value></node-plate>`;
        splitOptions[i] = `plays-special(${num})`;
        addEnergyRing = false;
        addIconShadow = false;
        ttsInfo[2].push(num);
        break;
      }
      case "plays-default": {
        const matches = regExp.exec(fullOption);
        const num = matches[1];
        inner = `<node-plate class="plays"><value>${_asDigit(num) || num}</value></node-plate>`;
        splitOptions[i] = first ? `plays-first(${num})` : num; // rename the option
        addEnergyRing = false;
        addIconShadow = false;
        ttsInfo[2].push(num);
        break;
      }
      case "special-default": {
        const matches = regExp.exec(fullOption);
        const num = matches[1];
        inner = `<node-plate class="special"><value>${_asDigit(num) || num}</value></node-plate>`;
        addEnergyRing = false;
        addIconShadow = false;
        break;
      }
      case "incarna": {
        const matches = regExp.exec(fullOption);
        const incarnaOptions = matches[1].split(";");
        const incarnaAction = incarnaOptions[0];
        const customIncarnaIcon = incarnaOptions[2] ? incarnaOptions[2] : "incarna";
        let addMoveHelper;
        switch (incarnaAction) {
          case "empower":
            inner = "{empower-incarna}";
            break;
          case "addmove":
          case "add-move":
            addMoveHelper = incarnaOptions[1] ? incarnaOptions[1] : "presence";
            hasRangeOrArrow = true;
            inner =
              '<cell-icons class="stack incarna-add-move"><icon-row class="upper">+{backslash}{move-arrow}</icon-row><icon-row class="lower"><icon class="incarna add-move ' +
              customIncarnaIcon +
              '"></icon><icon class="' +
              addMoveHelper +
              ' with-your"></icon></icon-row></cell-icons>';
            break;
          default:
            inner = "{empower-incarna}";
        }
        break;
      }
      case "token": {
        const matches = regExp.exec(fullOption);
        const options = matches[1].split(";");
        if (options[0] && isNaN(options[0])) {
          const tokenAdd = options[0];
          inner = `<icon class='your-land'>{misc-plus}{${tokenAdd}}</icon>`;
          splitOptions[i] = `add-token(${tokenAdd})`;
        } else {
          const range = options[0];
          const tokenAdd = options[1];
          inner = `<cell-icons class="stack range-token"><icon-row class="plus">{misc-plus}{${tokenAdd}}</icon-row>{range-${range}}</cell-icons>`;
          splitOptions[i] = `add-token(${range},and,${tokenAdd})`;
          hasRangeOrArrow = true;
          addEnergyRing = false;
          addIconShadow = true;
        }
        break;
      }
      case "custom": {
        const matches = regExp.exec(fullOption);
        if (DEBUG) {
          console.log("Custom Node w/ Single Icon:" + fullOption);
          console.log(matches);
        }
        const custom_node = matches[1].split(";");
        addIconShadow = true;
        if (custom_node[1]) {
          inner = "<custom-presence-track-icon>";
          if (custom_node[1].split("{")[1]) {
            // User is using icon shorthand
            inner += custom_node[1];
          } else {
            // User is not using icon shorthand
            for (let i = 1; i < custom_node.length; i++) {
              inner += `{${custom_node[i]}}`;
            }
          }
          inner += "</custom-presence-track-icon>";
        } else {
          // One plate class per track type (special used to emit a phantom
          // <special-ring-icon> tag no CSS ever matched).
          const plateClass =
            { "energy": "energy", "card": "plays", "special-ring": "special" }[trackType] ||
            "plays";
          inner = `<node-plate class="${plateClass}"><value></value></node-plate>`;
          addEnergyRing = false;
        }
        break;
      }
      case "move-presence": {
        const matches = regExp.exec(fullOption);
        let moveRange = 1;
        hasRangeOrArrow = true;
        inner =
          "<track-move-presence>{presence}<value>" +
          moveRange +
          "</value>{move-arrow}</track-move-presence>";
        if (matches[1]) {
          moveRange = matches[1];
          if (isNaN(moveRange)) {
            inner =
              "<track-move-presence>{presence}<textvalue>" +
              moveRange +
              "</textvalue>{move-arrow}</track-move-presence>";
          } else {
            inner =
              "<track-move-presence>{presence}<value>" +
              moveRange +
              "</value>{move-arrow}</track-move-presence>";
          }
          addIconShadow = true;
          if (addEnergyRing && splitOptions.length === 1) {
            addIconShadow = false;
          }
        }
        break;
      }
      case "elements":
      case "or": {
        const matches = regExp.exec(fullOption);
        const elementList = matches[1].split(";");
        let elementIcons = "";
        if (elementList.length === 2) {
          elementIcons += "<icon class='" + elementList[0] + " presence-or-first'></icon>";
          elementIcons += "{backslash}";
          elementIcons += "<icon class='" + elementList[1] + " presence-or-second'></icon>";
          inner = "<element-or-wrap>" + elementIcons + "</element-or-wrap>";
        } else {
          const iconText = matches[1];
          inner = "{" + iconText + "}";
        }
        if (option === "or") {
          splitOptions[i] = `or-presence(${elementList[0]},${elementList[1]})`;
        }
        break;
      }
      case "gain-range": {
        const matches = regExp.exec(fullOption);
        const gainRange = matches[1];
        const custom_node = gainRange.split(";");
        inner = "{gain-range-" + custom_node[0] + "}";
        hasRangeOrArrow = true;
        addEnergyRing = false;
        addIconShadow = true;
        if (numLocs > 1) {
          inner = '<node-plate class="shadow">' + inner + "</node-plate>";
        }
        break;
      }
      case "gain-card-play": {
        const matches = regExp.exec(fullOption);
        const gainPlays = matches ? matches[1] : 1;
        inner = '<badge class="gain-plays"><value>' + gainPlays + "</value></badge>";
        addEnergyRing = false;
        break;
      }
      case "damage": {
        const matches = regExp.exec(fullOption);
        // damage(n) — in one of your lands; damage(r;n) — at range r. Same
        // shape as defend below: a bare badge, or a stack with the range
        // arrow under it.
        const damageOptions = matches[1].split(";").map((str) => str.trim());
        const [range, damage] = damageOptions[1] ? damageOptions : [undefined, damageOptions[0]];
        const badge = `<badge class="damage"><value>${damage}</value></badge>`;
        inner = range
          ? `<cell-icons class="stack damage with-range">${badge}{range-${range}}</cell-icons>`
          : badge;
        hasRangeOrArrow = Boolean(range);
        addIconShadow = true;
        break;
      }
      case "defend": {
        // defend(x) — in one of your lands; defend(x;y) — at range y. Track
        // values split on every comma, so ';' is the separator here; ',' is
        // accepted too for a growth presence-track()/presence-node().
        const matches = regExp.exec(fullOption);
        const [defend = "1", range] = matches
          ? matches[1].split(/[;,]/).map((str) => str.trim())
          : [];
        const badge = `<badge class="defend"><value>${defend}</value></badge>`;
        inner = range
          ? `<cell-icons class="stack defend with-range">${badge}{range-${range}}</cell-icons>`
          : badge;
        hasRangeOrArrow = Boolean(range);
        addIconShadow = true;
        break;
      }
      case "gain-power-card": {
        const iconText = fullOption;
        const matches = regExp.exec(fullOption);
        if (matches) {
          inner = `<icon class='gain-power-card-blank'>{${matches[1]}}</icon>`;
        } else {
          inner = "{" + iconText + "}";
        }
        break;
      }
      case "take-power-card": {
        const iconText = fullOption;
        const matches = regExp.exec(fullOption);
        if (matches) {
          inner = `<icon class='take-power-card-blank'>{${matches[1]}}</icon>`;
        } else {
          inner = "{" + iconText + "}";
        }
        break;
      }
      case "reclaim": {
        const matches = regExp.exec(fullOption);
        if (matches) {
          const reclaimType = `reclaim-${matches[1]}`;
          inner += `{${reclaimType}}`;
        } else {
          inner += `{${fullOption}}`;
        }
        break;
      }
      case "blank": {
        addEnergyRing = false;
        addIconShadow = false;
        break;
      }
      case "sun":
      case "moon":
      case "air":
      case "fire":
      case "water":
      case "plant":
      case "earth":
      case "animal": {
        ttsInfo[3].push(option);
      }
      // eslint-disable-next-line no-fallthrough
      default: {
        const iconText = fullOption;
        inner = `{${iconText}}`;
        break;
      }
    }

    if (hasRangeOrArrow && numLocs > 1) {
      addEnergyRing = false;
      addIconShadow = true;
    }

    // placement
    if (splitOptions.length === 1) {
      innerFinal = inner;
    } else {
      const pos_angle = (i * 2 * Math.PI) / numLocs - Math.PI * (4.5 / 6);
      const x_loc = 0.4 * Math.cos(pos_angle) * 50 + 50;
      const y_loc = 0.4 * Math.sin(pos_angle) * 50 + 50;
      const track_icon_loc = `style='top:${y_loc.toPrecision(2)}%; left:${x_loc.toPrecision(2)}%;'`;
      let incShadow = "";
      if (addIconShadow) {
        incShadow = "class='add-shadow' ";
        addIconShadow = false;
      }
      innerFinal += `<presence-node-multi ${incShadow}${track_icon_loc}>${inner}</presence-node-multi>`;
    }
  }

  // subText - mostly handled in IconName
  // Find unique names and report multiples
  const nameCounts = {};
  splitOptions.forEach(function (x) {
    nameCounts[x] = (nameCounts[x] || 0) + 1;
  });
  let namesList = Object.keys(nameCounts);
  let countList = Object.values(nameCounts);
  subText = "";
  for (let i = 0; i < namesList.length; i++) {
    subText += IconName(namesList[i], countList[i]);
    if (i < namesList.length - 1) {
      subText += ", ";
    }
  }
  subTextFinal = subText;

  if (DEBUG) {
    console.log(
      "--Result-- Text:" +
        subTextFinal +
        ", Icon:" +
        innerFinal +
        ", addEnergyRing:" +
        addEnergyRing +
        ", addIconShadow: " +
        addIconShadow
    );
  }
  ttsInfo = ttsInfo.map((e) => e.join(",")).join(";");
  return [innerFinal, subTextFinal, addEnergyRing, addIconShadow, ttsInfo];
}

/* exported updatePresenceNodeIDs */
function updatePresenceNodeIDs() {
  const board = document.querySelectorAll("board")[0];
  if (DEBUG) {
    console.log(board);
  }
  const presenceTable = document.getElementById("presence-table");
  const energyTrack = document.getElementById("energy-track");
  const energyNodes = energyTrack.getElementsByTagName("presence-node");
  const playsTrack = document.getElementById("plays-track");
  const playsNodes = playsTrack.getElementsByTagName("presence-node");
  for (let i = 0; i < energyNodes.length; i++) {
    energyNodes[i].id = "energy" + i;
  }
  for (let i = 0; i < playsNodes.length; i++) {
    playsNodes[i].id = "card" + i;
  }
  const additionalTracks = presenceTable.getElementsByClassName("additional-track");
  for (let i = 0; i < additionalTracks.length; i++) {
    const additionalNodes = additionalTracks[i].getElementsByTagName("presence-node");
    for (let j = 0; j < additionalNodes.length; j++) {
      additionalNodes[j].id = "addtrack" + i + "node" + j;
    }
  }
}

// Module-level constants for IconName — avoids per-call allocation
const _iconNameRegex = /\(([^)]+)\)/;
const _iconNameCache = new Map();

// A message slot that still knows which term it holds, so a catalog can ask
// for a grammatical form of it: "w krainie z {iconReq:ins}". Printed without a
// form it is exactly IconName(key).
function termSlot(key) {
  const text = IconName(key);
  return {
    termKey: String(key).trim().toLowerCase(),
    toString() {
      return text;
    },
  };
}

function IconName(str, iconNum = 1) {
  const cacheKey = str + "|" + iconNum;
  if (_iconNameCache.has(cacheKey)) {
    return _iconNameCache.get(cacheKey);
  }
  let num = "";
  let txt = "";
  let opt3 = "";
  let opt4 = "";
  let options;
  let localText;

  // identify if 'str' contains options
  const matches = _iconNameRegex.exec(str);
  if (matches) {
    options = matches[1];
    if (options.includes(";")) {
      options = matches[1].split(";");
    } else {
      options = matches[1].split(",");
    }
    options = options.map((str) => str.trim());
    num = options[0];
    if (!isNaN(num)) {
      num = _asDigit(num) || num;
    }
    txt = options[1] || "";
    opt3 = options[2] || "";
    opt4 = options[3] || "";
  }

  // Remove the options, if present
  str = str.split("(")[0];

  // if its a number, but it starts with +/-
  if (str && !isNaN(str) && isNaN(str[0])) {
    num = str[1];
    str = "increase-energy";
  }
  let plural = iconNum > 1 ? "s" : "";
  let subText;

  // handle icon name pre-fixes
  if (str.includes("incarna") && str !== "empower-incarna") {
    str = str.replace("incarna", "");
    if (str.length === 0) {
      // if it was an incarna growth, we have to rebuild incarna.
      str = "incarna";
    }
  }
  if (str.includes("huge")) {
    str = str.replace("huge", "");
  }
  if (str.includes("large")) {
    str = str.replace("large", "");
  }
  if (str.includes("medium")) {
    str = str.replace("medium", "");
  }
  if (str.includes("small")) {
    str = str.replace("small", "");
  }
  if (str.includes("tiny")) {
    str = str.replace("tiny", "");
  }
  if (str.startsWith("-")) {
    str = str.replace("-", "");
  }

  if (DEBUG) {
    console.log("IconName. Input: " + str);
    if (options) {
      console.log("Options: " + options);
    }
    if (iconNum > 1) {
      console.log("iconNum =" + iconNum);
    }
  }

  if (str.includes("/")) {
    // If it is a split icon, unsplit it.
    subText = `${IconName(str.split("/")[0])}/${IconName(str.split("/")[1])}`;
    return subText;
  }

  switch (str) {
    case "presence":
      localText = translate("presence.presence");
      subText = localText;
      break;
    case "your-presence":
      localText = translate("yourPresence.yourPresence");
      subText = localText;
      break;
    case "incarna":
      if (num) {
        switch (num) {
          case "empower":
            localText = translate("incarna.empowerIncarna");
            break;
          case "addmove":
          case "add-move": {
            const iconTxt = IconName(txt);
            const iconPresence = IconName("presence");
            // "Land with Presence" is its own message: de says "mit eigener
            // Präsenz", which no slot around the bare word can produce.
            localText = terrains.has(txt)
              ? translate("incarna.addMoveIncarnaTo", { iconTxt, iconPresence })
              : txt === "presence"
              ? translate("incarna.addMoveIncarnaToLandWithPresence")
              : translate("incarna.addMoveIncarnaToLandWith", { iconTxt });
            break;
          }
          case "replace": {
            const iconTxt = IconName(txt);
            localText = translate("incarna.youMayReplaceWithYourIncarna", { iconTxt });
            break;
          }
          case "move":
            localText = translate("incarna.moveIncarna");
            break;
          case "add-token": {
            const iconTxt = IconName(txt);
            localText = translate("incarna.addAAtYourIncarna", { iconTxt });
            break;
          }
          default:
            localText = translate("incarna.empowerIncarna");
        }
      } else {
        localText = translate("incarna.yourIncarna");
      }
      subText = localText;
      break;
    case "energy":
      subText = `${num} ${translate("vocab.energy")}`;
      break;
    case "bonusenergy":
      subText = `+${num} ${translate("vocab.energy")}`;
      break;
    case "energy-first":
      subText = `${translate("vocab.energy")}/${translate("vocab.turn")}`;
      break;
    case "energy-special":
      subText = `${num} ${translate("vocab.energy")}`;
      break;
    case "plays":
      subText = `${num} ${num > 1 ? translate("vocab.cardPlays") : translate("vocab.cardPlay")}`;
      break;
    case "plays-special":
      subText = `${num} ${num > 1 ? translate("vocab.cardPlays") : translate("vocab.cardPlay")}`;
      break;
    case "plays-first":
      subText = `${translate("vocab.cardPlays")}`;
      break;
    case "add-presence": {
      // Structure comes from the shared parser; the wording below is this
      // side's own.
      const presenceOptions = _parseAddPresence(options);
      // The raw range, deliberately NOT IconName's `num`: `num` has already been
      // through numLocalize. That table maps every digit to itself today, but
      // when it held native numerals for ar and zh, testing the result with
      // isNaN() made every numeric range look like a variable one in those two
      // languages — every add-presence(2,…) picked up a spurious "at Range ٢" —
      // and `num > 0` never held, so the relative form said "at" where it meant
      // "from".
      const range = presenceOptions.range;

      // The land-requirement phrase on its own — "Land with Beasts", "Ocean ",
      // "Land without Blight " — with no "Add a Presence to" in front of it, so
      // the branches below can each frame it their own way. Built here rather
      // than in a helper alongside the icon renderer so that every localized
      // string in this file stays inside IconName.
      //
      // Both users of it (the bare requirement form and the token-with-land
      // form) are mutually exclusive branches below, so it is built once up
      // front. Modes that take no requirements leave `reqs` empty or unset, so
      // nothing here runs for them.
      let reqsText = "";
      if (presenceOptions.reqs && presenceOptions.reqs.length) {
        const operator = presenceOptions.symbolic
          ? presenceOptions.isOr
            ? "/"
            : " & "
          : ` ${IconName(presenceOptions.operatorWord)} `; //looking for 'or' or 'and'

        let landwith = 1; // This flag is used to figure out if 'land with' has been said already. It comes up with add-presence(3,jungle,beasts,or)
        // Whether the requirement just before this one was also negated. A run
        // of them shares the one "without", so no-blight,no-disease,or reads
        // "Land without Blight or Disease" rather than "…or no Disease". Mixed
        // lists still repeat it: dahan,no-blight,and is "…with Dahan and no Blight".
        let afterNegation = false;
        // One phrase per requirement, joined at the end rather than concatenated
        // as we go. The localized phrases below carry trailing spaces and the
        // joiner carries its own, which used to collide: "Mountain  or Land…"
        // with the spelled-out joiner, "Blight /Disease" with the symbolic one.
        // Trimming each phrase lets the joiner alone decide the spacing.
        const reqParts = [];
        presenceOptions.reqs.forEach((rawReq) => {
          const req = rawReq.toLowerCase() === "presence" ? `your-presence` : rawReq;
          const isNegated = req.startsWith("no-");
          let phrase;

          if (isNegated) {
            const iconReqSub = termSlot(req.substring(3));
            if (afterNegation) {
              // Carried by the "without" already said; just name the thing.
              phrase = translate("addPresence.alsoWithout", { iconReqSub });
            } else {
              localText = landwith
                ? translate("addPresence.landWithout", { iconReqSub })
                : translate("addPresence.no", { iconReqSub });
              phrase = localText;
            }
            afterNegation = true;
            landwith = 0;
          } else if (terrainTypes.has(req)) {
            phrase = `${IconName(req + "-land")}`;
            afterNegation = false;
          } else if (terrains.has(req)) {
            // Through a message so a language can put the terrain in the case,
            // and behind the preposition, that "add a Presence" needs: pl has
            // "w Dżungli" but "na Mokradłach", and "w dowolnym Oceanie".
            const terrain = termSlot(req);
            phrase = presenceOptions.isAnyRange
              ? translate("addPresence.anyTerrain", { terrain })
              : translate("addPresence.terrain", { terrain });
            afterNegation = false;
          } else {
            const iconReq = termSlot(req);
            // "Land with Your Presence" is its own message for the same reason
            // as the incarna one: the German boards say "eigenes Gebiet".
            localText = !landwith
              ? translate("addPresence.text", { iconReq })
              : req === "your-presence"
              ? translate("addPresence.landWithYourPresence")
              : translate("addPresence.landWith", { iconReq });
            phrase = localText;
            landwith = 0;
            afterNegation = false;
          }
          reqParts.push(phrase.trim());
        });
        reqsText = reqParts.join(operator);
      }
      if (presenceOptions.mode === "any") {
        localText = translate("addPresence.addAPresenceToAnyLand");
        subText = localText;
      } else if (presenceOptions.mode !== "plain") {
        if (presenceOptions.mode === "text") {
          // User wants a custom text presence addition
          localText = translate("addPresence.addAPresence", { opt3 });
          subText = localText;
        } else if (presenceOptions.mode === "relative") {
          let preposition = "at";
          if (range > 0) {
            preposition = "from";
          }
          const iconPreposition = IconName(preposition);
          const iconOpt3 = IconName(opt3);
          if (presenceOptions.reqs.length) {
            // Relative *and* a land requirement — "Add a Presence to Jungle,
            // from Sacred Site". Whole sentences per language for the same
            // reason as the token form: ko and ja put the land first.
            const land = reqsText.trim();
            localText = translate("addPresence.addAPresenceTo", {
              land,
              iconPreposition,
              iconOpt3,
            });
          } else {
            localText = translate("addPresence.addAPresence2", { iconPreposition, iconOpt3 });
          }
          subText = localText;
        } else if (presenceOptions.mode === "token" && presenceOptions.reqs.length) {
          // Token *and* a land requirement — "Add a Presence or a Beasts to any
          // Ocean". Written as whole sentences per language rather than by
          // appending the land clause to the token clause, because ko and ja put
          // the land first and the two would not compose.
          const iconToken = IconName(presenceOptions.token);
          // Trimmed: the requirement phrase ends in a space, which is harmless
          // where it finishes the sentence but not in ko/ja, where a particle
          // follows it directly.
          const landText = reqsText.trim();
          const isOrJoin = presenceOptions.tokenJoin === "or";
          const any = presenceOptions.isAnyRange;
          localText = isOrJoin
            ? any
              ? isOrJoin
                ? translate("addPresence.addAPresenceOrATo", { iconToken, landText })
                : translate("addPresence.addAPresenceOrATo2", { iconToken, landText })
              : isOrJoin
              ? translate("addPresence.addAPresenceOrATo3", { iconToken, landText })
              : translate("addPresence.addAPresenceOrATo4", { iconToken, landText })
            : any
            ? isOrJoin
              ? translate("addPresence.addAPresenceAndATo", { iconToken, landText })
              : translate("addPresence.addAPresenceAndATo2", { iconToken, landText })
            : isOrJoin
            ? translate("addPresence.addAPresenceAndATo3", { iconToken, landText })
            : translate("addPresence.addAPresenceAndATo4", { iconToken, landText });
          subText = localText;
        } else if (presenceOptions.mode === "token") {
          // User wants to add a token in growth
          switch (presenceOptions.tokenJoin) {
            case "and": {
              //add presence and token
              const iconOpt3 = IconName(opt3);
              localText = translate("addPresence.addAPresenceAndA", { iconOpt3 });
              break;
            }
            case "or": {
              //add presence or token
              const iconOpt3 = IconName(opt3);
              localText = translate("addPresence.addAPresenceOrA", { iconOpt3 });
              break;
            }
            case "instead": {
              // Legacy: superseded by the add-token(...) action
              const iconOpt3 = IconName(opt3);
              localText = translate("addPresence.addAInsteadOfAPresence", { iconOpt3 });
              break;
            }
          }
          subText = localText;
        } else {
          // User wants an OR or an AND requirement
          // The land is a slot, not a suffix: de puts the verb after it
          // ("Präsenz in Binnengebiet platzieren").
          localText = presenceOptions.isAnyRange
            ? translate("addPresence.addAPresenceToAny", { land: reqsText })
            : translate("addPresence.addAPresenceTo2", { land: reqsText });
          subText = localText;
        }
      } else {
        localText = translate("addPresence.addAPresence3");
        subText = localText;
      }
      // variable range
      if (isNaN(range) && !presenceOptions.isAnyRange) {
        const iconNum = IconName(range);
        localText = elementNames.has(range)
          ? translate("addPresence.atRangeEqualToShowing", { iconNum })
          : translate("addPresence.atRange", { iconNum });
        subText = subText + localText;
      }
      break;
    }
    case "gain-element":
      // Growth
      if (txt && !isNaN(txt)) {
        const iconNumTxt = IconName(num, txt);
        // count and element separately as well, for languages where the
        // number changes the element's case: pl "Otrzymaj 2 Wody".
        localText = translate("gainElement.gain", {
          iconNumTxt,
          count: txt,
          element: termSlot(num),
        });
      } else if (options.at(-1).toLowerCase() === "and") {
        localText = translate("gainElement.gain2", { list: ListLocalize(options.slice(0, -1)) });
      } else {
        localText = translate("gainElement.gain2", { list: ListLocalize(options, "or") });
      }
      subText = localText;
      break;
    case "elements":
    case "or-presence":
      localText = translate("elements.or");
      subText = `${IconName(num)} ${localText} ${IconName(txt)}`;
      break;
    case "gain-power-card":
      if (txt) {
        let numName = IconName(num);
        localText = translate("gainPowerCard.gainPowerCard", { numName, txt });
      } else if (num) {
        let numName = IconName(num);
        localText = translate("gainPowerCard.gainPowerCard2", { numName });
      } else {
        localText = translate("gainPowerCard.gainPowerCard3");
      }
      subText = localText;
      break;
    case "take-power-card":
      if (txt) {
        let numName = IconName(num);
        localText = translate("takePowerCard.takePowerCard", { numName, txt });
      } else if (num) {
        let numName = IconName(num);
        localText = translate("takePowerCard.takePowerCard2", { numName });
      } else {
        localText = translate("takePowerCard.takePowerCard3");
      }
      subText = localText;
      break;
    case "gain-energy":
      // gain-energy(2,  1  ,days-never-were,custom text & chosen icon)
      // gain-energy(num,txt,opt3           ,opt4)
      if (opt4) {
        // custom text
        if (num === 0 || num === "0") {
          // custom text, no flat energy
          localText = translate("gainEnergy.gainEnergyPer", { txt, opt4 });
        } else {
          // custom text, with flat energy
          localText = translate("gainEnergy.gainEnergyAndMorePer", { num, txt, opt4 });
        }
      } else if (opt3) {
        const perIcon = IconName(opt3);
        if (num === 0 || num === "0") {
          // scaling, no flat energy
          localText = elementNames.has(opt3)
            ? translate("gainEnergy.gainEnergyPerShowing", { txt, perIcon })
            : translate("gainEnergy.gainEnergyPer2", { txt, perIcon });
        } else {
          // scaling w/ flat energy
          localText = elementNames.has(opt3)
            ? translate("gainEnergy.gainEnergyAndMorePerShowing", { num, txt, perIcon })
            : translate("gainEnergy.gainEnergyAndMorePer2", { num, txt, perIcon });
        }
      } else {
        // flat energy
        localText = translate("gainEnergy.gainEnergy");
      }
      subText = localText;
      break;
    case "gain-card-play": {
      const turn = translate("vocab.turn");
      if (num && num > 1) {
        const cardPlays = translate("vocab.cardPlays");
        subText = translate("gainCardPlay.cardPlaysPerTurn", { num, cardPlays, turn });
      } else {
        const cardPlay = translate("vocab.cardPlay");
        subText = translate("gainCardPlay.cardPlayPerTurn", { num: 1, cardPlay, turn });
      }
      break;
    }
    case "growth-gain-card-play":
      num = num || 1;
      localText =
        num > 1
          ? translate("growthGainCardPlay.cardPlaysThisTurn", { num })
          : translate("growthGainCardPlay.cardPlayThisTurn", { num });
      subText = localText;
      break;
    case "reclaim-all":
    case "reclaim":
      if (txt) {
        const iconTxt = IconName(txt);
        if (elementNames.has(txt)) {
          localText = translate("reclaimAll.reclaimAllCardsWith", { iconTxt });
        } else {
          // non-english need translation updates
          localText = translate("reclaimAll.reclaimAllCards", { iconTxt });
        }
      } else {
        localText = translate("reclaimAll.reclaimCards");
      }
      subText = localText;
      break;
    case "reclaim-one":
      if (txt) {
        const iconTxt = IconName(txt);
        if (elementNames.has(txt)) {
          localText = translate("reclaimOne.reclaimOneCardWith", { iconTxt });
        } else {
          localText = translate("reclaimOne.reclaimOneCard", { iconTxt });
        }
      } else {
        localText = translate("reclaimOne.reclaimOne");
      }
      subText = localText;
      break;
    case "reclaim-num":
      if (num === 1) {
        localText = translate("reclaimNum.reclaimCard", { num });
      } else {
        localText = translate("reclaimNum.reclaimCards", { num });
      }
      subText = localText;
      break;
    case "reclaim-half":
      localText = translate("reclaimHalf.reclaimHalfRoundUp");
      subText = localText;
      break;
    case "reclaim-custom":
      localText = translate("reclaimCustom.reclaim", { txt });
      subText = localText;
      break;
    case "forget-power-card":
      localText = translate("forgetPowerCard.forgetPowerCard");
      subText = localText;
      break;
    case "discard":
      if (num) {
        localText = translate("discard.discardAPowerCardWith", { num });
      } else {
        localText = translate("discard.discardACard");
      }
      subText = localText;
      break;
    case "destroy-presence":
      num = num ? num : 1;
      localText = translate("destroyPresence.destroyOfYourPresence", { num });
      subText = localText;
      break;
    case "destroyed-presence":
      localText = translate("destroyedPresence.destroyedPresence");
      if (iconNum > 1) {
        localText = translate("destroyedPresence.upToDestroyedPresence", { iconNum });
      }
      subText = localText;
      break;
    case "make-fast":
      localText = translate("makeFast.oneOfYourPowersMayBe");
      subText = localText;
      break;
    case "gain-card-pay-2":
      localText = translate("gainCardPay2.pay2EnergyToGainA");
      subText = localText;
      break;
    case "ignore-range":
      localText = translate("ignoreRange.youMayIgnoreRangeThisTurn");
      subText = localText;
      break;
    case "markerplus":
      localText =
        iconNum > 1
          ? translate("markerplus.prepareElementMarker", { iconNum, plural })
          : translate("markerplus.prepareElementMarker2", { iconNum, plural });
      subText = localText;
      break;
    case "markerminus":
      localText =
        iconNum > 1
          ? translate("markerminus.discardElementMarker", { iconNum, plural })
          : translate("markerminus.discardElementMarker2", { iconNum, plural });
      subText = localText;
      break;
    case "isolate":
      if (num) {
        localText = translate("isolate.isolateALand");
      } else {
        localText =
          iconNum > 1
            ? translate("isolate.isolateOfYourLands", { iconNum })
            : translate("isolate.isolateOfYourLands2", { iconNum });
      }
      subText = localText;
      break;
    case "reclaim-none":
      localText = translate("reclaimNone.reclaimNone");
      subText = localText;
      break;
    case "increase-energy":
      localText = translate("increaseEnergy.energy", { num });
      subText = localText;
      break;
    case "move-presence":
    case "growth-move-presence":
      if (txt) {
        if (isNaN(txt)) {
          // Move a presence and a token together
          const iconTxt = IconName(txt);
          localText = translate("movePresence.moveAPresenceAndTogether", { iconTxt });
        } else {
          // Move x presence
          localText = translate("movePresence.moveUpToPresenceTogether", { txt });
        }
      } else {
        // only one parameter
        if (isNaN(num) && !elementNames.has(num)) {
          // its a terrain
          const iconNum = IconName(num);
          localText = translate("movePresence.moveAPresenceToLand", { iconNum });
        } else {
          // its a number or an element
          if (str.includes("growth")) {
            // no # in growth
            localText = translate("movePresence.moveAPresence", { num });
          } else {
            localText = translate("movePresence.moveAPresence2", { num });
          }
        }
      }
      subText = localText;
      // Check for element-range
      if (elementNames.has(num)) {
        const iconNum = IconName(num);
        localText = translate("movePresence.atRangeEqualToShowing", { iconNum });
        subText += localText;
      }
      break;
    case "damage":
      if (txt) {
        if (elementNames.has(txt)) {
          // Elements are counted on the spirit, not in the land.
          let elementName = IconName(txt);
          localText = translate("damage.1DamagePerShowing", { elementName });
        } else if (isNaN(txt)) {
          let tokenName = IconName(txt);
          localText = translate("damage.1DamagePerInALand", { tokenName });
        } else {
          localText = translate("damage.damageAtRange", { txt, num });
        }
      } else {
        localText = translate("damage.damageInOneOfYourLands", { num });
      }
      subText = localText;
      break;
    case "defend": {
      // defend(x) / defend(x,y): num is the Defend value, txt the range.
      const defendNum = num || 1;
      if (txt) {
        localText = translate("defend.defendAtRange", { defendNum, txt });
      } else {
        localText = translate("defend.defendInOneOfYourLands", { defendNum });
      }
      subText = localText;
      break;
    }
    case "custom":
      subText = num;
      break;
    case "gain-range":
      if (txt === "everything") {
        subText = translate("gainRange.rangeOnEverything", { num });
        break;
      }
      localText = translate("gainRange.range", { num });
      subText = localText;
      if (txt) {
        localText = translate("gainRange.on", { txt });
        subText += localText;
      }
      break;
    case "growth-gain-range":
      if (txt) {
        switch (txt) {
          case "powers":
          case "power":
            localText = translate("growthGainRange.yourPowersGainRangeThisTurn", { num });
            break;
          case "power cards":
            localText = translate("growthGainRange.yourPowerCardsGainRangeThis", { num });
            break;
          case "everything":
            localText = translate("growthGainRange.rangeOnEverythingThisTurn", { num });
            break;
          case "innate":
          case "innate power":
          case "innate powers":
            localText = translate("growthGainRange.yourInnatePowersGainRangeThis", { num });
            break;
          default:
            localText = translate("growthGainRange.rangeOnThisTurn", { num, txt });
        }
      } else {
        localText = translate("growthGainRange.yourPowersGainRangeThisTurn", { num });
      }
      subText = localText;
      break;
    case "lose-range":
      localText = translate("loseRange.range", { num });
      subText = localText;
      if (txt) {
        localText = translate("loseRange.on", { txt });
        subText += localText;
      }
      break;
    case "growth-lose-range":
      if (txt) {
        switch (txt) {
          case "powers":
          case "power":
            localText = translate("growthLoseRange.yourPowersLoseRangeThisTurn", { num });
            break;
          case "power cards":
            localText = translate("growthLoseRange.yourPowerCardsLoseRangeThis", { num });
            break;
          case "everything":
            localText = translate("growthLoseRange.rangeOnEverythingThisTurn", { num });
            break;
          case "innate":
          case "innate power":
          case "innate powers":
            localText = translate("growthLoseRange.yourInnatePowersLoseRangeThis", { num });
            break;
          default:
            localText = translate("growthLoseRange.rangeOnThisTurn", { num, txt });
        }
      } else {
        localText = translate("growthLoseRange.yourPowersLoseRangeThisTurn", { num });
      }
      subText = localText;
      break;
    case "add-token":
      //add-token(range#/token,and/or/conditional,token,num/[othertokens])
      if (isNaN(num) && num !== "any") {
        // its a presence track token
        const iconNum = IconName(num);
        localText = translate("addToken.add1To1OfYour", { iconNum });
      } else {
        // its a growth token
        if (opt4 && isNaN(opt4)) {
          if (txt === "conditional") {
            //condition
            let token = IconName(opt3);
            let landtype = IconName(opt4);
            let particle = num === "any" ? "any" : "a";
            localText = translateTerm("land", opt4)
              ? translate("addToken.addATo", { token, particle, landtype })
              : translate("addToken.addAToLandWith", { token, particle, landtype });
          } else {
            //multiple tokens of different types
            localText =
              txt === "and"
                ? translate("addToken.addATogether", { list: ListLocalize(options.slice(2), txt) })
                : translate("addToken.addA", { list: ListLocalize(options.slice(2), txt) });
          }
        } else if (opt4) {
          //multiple tokens of the same type
          const iconOpt3Opt4 = IconName(opt3, opt4);
          localText = translate("addToken.addTogether", { iconOpt3Opt4 });
        } else {
          // one token
          const iconOpt3 = IconName(opt3);
          localText = translate("addToken.addA2", { iconOpt3 });
        }
      }
      subText = localText;
      break;
    case "replace":
      if (num > 0) {
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localText = translate("replace.youMayReplaceWith", { iconTxt, iconOpt3 });
      } else {
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localText = translate("replace.youMayReplace1InYour", { iconTxt, iconOpt3 });
      }
      subText = localText;
      break;
    case "push":
      num = num === "undefined" ? "" : num * 1;
      txt = txt === "undefined" ? "" : txt;
      opt3 = opt3 === "undefined" ? "" : opt3;
      opt4 = opt4 === "undefined" ? "" : opt4;

      if (num > 0 && !opt3) {
        // Range, no conditions
        // ie. Gather up to 1 Beasts into a Land
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        localText = translate("push.pushUpToFromALand", { iconOpt4, iconTxt });
      } else if (num > 0 && opt3) {
        // Range, with conditions
        // ie. Push 1 Beasts from Jungle
        // ie. Push 1 Beasts from a Land with Wilds
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localText = translateTerm("land", opt3)
          ? translate("push.pushFromA", { iconOpt4, iconTxt, iconOpt3 })
          : translate("push.pushFromALandWith", { iconOpt4, iconTxt, iconOpt3 });
      } else if (num === 0 && !opt3) {
        // ie. Push 1 Beasts from 1 of your Lands
        // gather(0,presence,sacred-site,each)
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        localText = translate("push.pushFrom1OfYourLands", { iconOpt4, iconTxt });
      } else if (num === 0 && !isNaN(opt4)) {
        // ie. Push 3 Beasts from Mountain or Wetland
        // push(0,presence,sacred-site,each)
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localText = translate("push.pushFrom", { iconOpt4, iconTxt, iconOpt3 });
      } else if (num === 0 && isNaN(opt4)) {
        // third option is text - Conditional P/G at TEXT
        // ie. Push 1 Beasts from Each Wetland
        const iconTxt = IconName(txt);
        const iconOpt4 = IconName(opt4);
        const iconOpt3 = IconName(opt3);
        localText = translate("push.push1From", { iconTxt, iconOpt4, iconOpt3 });
      } else if (num === 0 && opt3) {
        // only two options, the second is text - P/G
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localText = translateTerm("land", opt3)
          ? translate("push.pushFrom2", { iconOpt4, iconTxt, iconOpt3 })
          : translate("push.pushFrom1OfYourLands2", { iconOpt4, iconTxt, iconOpt3 });
      } else {
        // only one option
        const iconTxt = IconName(txt);
        localText = translate("push.push1From1OfYour", { iconTxt });
      }
      subText = localText;
      break;
    case "track-push":
      if (num === "incarna") {
        const iconNum = IconName(num);
        localText = translate("trackPush.push", { iconNum });
      } else {
        subText = IconName(num);
        for (let i = 1; i < options.length; i++) {
          subText += "/" + IconName(options[i]);
        }
        localText = translate("trackPush.push1From1OfYour", { subText, numName: IconName(num) });
      }
      subText = localText;
      break;
    case "gather":
      //IconName(`${growthActionType}(${moveRange},${moveTarget},${moveCondition})`);
      //num=moveRange,txt=moveTarget,opt3=moveCondition
      //gather(0,presence,sacred-site,each)
      //Gather 1 Your Presence into Each Sacred Site
      num = num === "undefined" ? "" : num * 1;
      txt = txt === "undefined" ? "" : txt;
      opt3 = opt3 === "undefined" ? "" : opt3;
      opt4 = opt4 === "undefined" ? "" : opt4;

      if (num > 0 && !opt3) {
        // Range, no conditions
        // ie. Gather up to 1 Beasts into a Land
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        localText = translate("gather.gatherUpToIntoALand", { iconOpt4, iconTxt });
      } else if (num > 0 && opt3) {
        // Range, with conditions
        // ie. Gather 1 Beasts into Jungle
        // ie. Gather 1 Beasts into a Land with Wilds
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localText = translateTerm("land", opt3)
          ? translate("gather.gatherIntoA", { iconOpt4, iconTxt, iconOpt3 })
          : translate("gather.gatherIntoALandWith", { iconOpt4, iconTxt, iconOpt3 });
      } else if (num === 0 && !opt3) {
        // ie. Gather 1 Beasts into 1 of your Lands
        // gather(0,presence,sacred-site,each)
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        localText = translate("gather.gatherInto1OfYourLands", { iconOpt4, iconTxt });
      } else if (num === 0 && !isNaN(opt4)) {
        // ie. Gather 3 Beasts into Mountain or Wetland
        // gather(0,presence,sacred-site,each)
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localText = translate("gather.gatherInto", { iconOpt4, iconTxt, iconOpt3 });
      } else if (num === 0 && isNaN(opt4)) {
        // third option is text - Conditional P/G at TEXT
        // ie. Gather 1 Beasts into Each Wetland
        const iconTxt = IconName(txt);
        const iconOpt4 = IconName(opt4);
        const iconOpt3 = IconName(opt3);
        localText = translate("gather.gather1Into", { iconTxt, iconOpt4, iconOpt3 });
      } else if (num === 0 && opt3) {
        // only two options, the second is text - P/G
        const iconOpt4 = IconName(opt4);
        const iconTxt = IconName(txt);
        const iconOpt3 = IconName(opt3);
        localText = translateTerm("land", opt3)
          ? translate("gather.gatherInto2", { iconOpt4, iconTxt, iconOpt3 })
          : translate("gather.gatherInto1OfYourLands2", { iconOpt4, iconTxt, iconOpt3 });
      } else {
        // only one option
        const iconTxt = IconName(txt);
        localText = translate("gather.gather1Into1OfYour", { iconTxt });
      }
      subText = localText;
      break;
    case "track-gather":
      if (num === "incarna") {
        const iconNum = IconName(num);
        localText = translate("trackGather.gather", { iconNum });
      } else {
        subText = IconName(num);
        for (let i = 1; i < options.length; i++) {
          subText += "/" + IconName(options[i]);
        }
        localText = translate("trackGather.gather1Into1OfYour", { subText });
      }
      subText = localText;
      break;
    case "growth-fear":
      // fear(2,  1  ,days-never-were,custom text & chosen icon)
      // fear(num,txt,opt3           ,opt4)
      if (opt4) {
        // custom text
        if (num === 0 || num === "0") {
          // custom text, no flat energy
          localText = translate("growthFear.generateFearPer", { txt, opt4, num });
        } else {
          // custom text, with flat energy
          localText = translate("growthFear.generateFearAndMorePer", { num, txt, opt4 });
        }
      } else if (opt3) {
        const perIcon = IconName(opt3);
        if (num === 0 || num === "0") {
          // scaling, no flat fear
          localText = elementNames.has(opt3)
            ? translate("growthFear.generateFearPerShowing", { txt, perIcon })
            : translate("growthFear.generateFearPer2", { txt, perIcon });
        } else {
          // scaling w/ flat energy
          localText = elementNames.has(opt3)
            ? translate("growthFear.generateFearAndMorePerShowing", { num, txt, perIcon })
            : translate("growthFear.generateFearAndMorePer2", { num, txt, perIcon });
        }
      } else {
        // flat energy
        localText = translate("growthFear.generateFear");
      }
      subText = localText;
      break;
    case "damage-1":
      localText = translate("damage1.1DamageInOneOfYour");
      subText = localText;
      break;
    case "damage-2":
      localText = translate("damage2.2DamageInOneOfYour");
      subText = localText;
      break;
    case "gain-1-time":
      localText = translate("gain1Time.gain1Time");
      subText = localText;
      break;
    case "discard-cards":
    case "discard-2-cards":
      localText = translate("discardCards.discard2PowerCards");
      subText = localText;
      break;
    case "discard-card":
    case "discard-1-card":
      localText = translate("discardCard.discard1PowerCard");
      subText = localText;
      break;
    case "gain-2-time":
      localText = translate("gain2Time.gain2Time");
      subText = localText;
      break;
    case "days-never-were":
      localText = translate("daysNeverWere.gainPowerCardFromDaysThat");
      subText = localText;
      break;
    case "blank":
      subText = "<br>";
      subText = subText.repeat(num || 1);
      break;
    case "empty":
      subText = "";
      break;
    // Land types
    case "wetland":
    case "sand":
    case "sands":
    case "mountain":
    case "jungle":
    case "jungle-wetland":
    case "jungle-sand":
    case "jungle-sands":
    case "jungle-mountain":
    case "sand-wetland":
    case "sands-wetland":
    case "sand-jungle":
    case "sands-jungle":
    case "sand-mountain":
    case "sands-mountain":
    case "mountain-wetland":
    case "mountain-sand":
    case "mountain-sands":
    case "mountain-jungle":
    case "wetland-jungle":
    case "wetland-mountain":
    case "wetland-sand":
    case "wetland-sands":
    case "ocean":
    case "oceans":
    case "inland-land":
    case "coastal-land":
    case "invaders":
      subText = translateTerm("land", str);
      break;
    case "inland":
    case "coastal":
      subText = `${Capitalise(translateTerm("land", str))}`;
      break;
    case "empower-incarna":
      localText = translate("incarna.empowerIncarna");
      subText = localText;
      break;
    // Elements
    case "sun":
    case "moon":
    case "air":
    case "fire":
    case "water":
    case "plant":
    case "earth":
    case "animal":
    case "star":
    case "any":
    case "copy":
      str = Capitalise(translateTerm("element", str));
      subText = _defaultProcessIcon(str, iconNum);
      break;
    // Major/Minor/Unique
    case "major":
    case "minor":
    case "unique":
      str = Capitalise(translateTerm("cardType", str));
      subText = _defaultProcessIcon(str, iconNum);
      break;
    // Tokens
    case "explorer":
    case "town":
    case "city":
    case "blight":
    case "beasts":
    case "beast":
    case "wilds":
    case "disease":
    case "strife":
    case "badland":
    case "badlands":
    case "vitality":
      str = Capitalise(translateTerm("token", str)) || str;
      subText = _defaultProcessIcon(str, iconNum);
      break;
    // and/or
    case "and":
    case "or":
    case "at":
    case "from":
    case "each":
      subText = translateTerm("conjunction", str);
      break;
    case "":
      subText = "";
      break;
    default:
      subText = _defaultProcessIcon(str, iconNum);
  }

  if (DEBUG) {
    console.log("Return: " + subText);
  }
  _iconNameCache.set(cacheKey, subText);
  return subText;
}

function _defaultProcessIcon(str, iconNum) {
  let result =
    iconNum && iconNum > 1
      ? (_asDigit(iconNum) || iconNum) + " " + Capitalise(str)
      : Capitalise(str);
  return _asDigit(result) || result;
}

function Capitalise(str, plural = 0) {
  str = str.trim();
  //check if custom icon
  if (str.startsWith("custom")) {
    str = getCustomIconName(str);
  }

  //others
  const hyphenCheck = str.split("-");
  const terrains = new Set(["wetland", "mountain", "sand", "sands", "jungle"]);
  let return_str = hyphenCheck[0].charAt(0).toUpperCase() + hyphenCheck[0].slice(1);
  if (plural) {
    return_str += makePlural(hyphenCheck[0]);
  }
  for (let i = 1; i < hyphenCheck.length; i++) {
    if (terrains.has(hyphenCheck[i])) {
      return_str += " or ";
    } else {
      return_str += " ";
    }
    return_str += hyphenCheck[i].charAt(0).toUpperCase() + hyphenCheck[i].slice(1);
    if (plural) {
      return_str += makePlural(hyphenCheck[i]);
    }
  }

  return return_str;
}

// How each language punctuates a list. `separator` goes between items before
// the last pair; `space` goes on each side of the final conjunction. Languages
// not listed use ", " and " ". Arabic "and" is a prefix on the word after it.
const _listStyles = {
  ar: { separator: "، " },
  zh: { separator: "、", space: "" },
  ja: { separator: "、", space: "" },
};

// Builds a list of items in the board's language:
//   list1, list2 and list3
//   list1 and list2
//   list1, list2 or list3
// `conjunction` is the key "and" or "or", never a translated word; anything
// else yields an empty string.
function ListLocalize(list, conjunction = "and") {
  if (DEBUG) {
    console.log(list);
  }
  if (conjunction !== "and" && conjunction !== "or") {
    return "";
  }
  const style = _listStyles[lang] || {};
  const separator = style.separator ?? ", ";
  const space = style.space ?? " ";
  const word = translateTerm("conjunction", conjunction);
  const finalJoiner = lang === "ar" && conjunction === "and" ? ` ${word}` : space + word + space;

  let listText = IconName(list[0]);
  for (let i = 1; i < list.length; i++) {
    listText += i === list.length - 1 ? finalJoiner : separator;
    listText += IconName(list[i]);
  }
  return listText;
}

async function setupCustomIcons() {
  const spiritStyle = document.querySelectorAll("style")[0];
  let styleText = spiritStyle.textContent;
  if (styleText) {
    if (DEBUG) {
      console.log("CREATING CUSTOM ICONS");
    }
    let customIconHolder = document.createElement("custom-icons");
    const body = document.querySelectorAll("board")[0];
    body.appendChild(customIconHolder);

    let icons = styleText.split(/icon.custom[1-9]{/);
    icons.shift();
    let backgroundImages = [];
    let iconNames = [];
    icons.forEach((value, i) => {
      iconNames = value.split("data-iconname:")[1].trim().split(";")[0].replaceAll("'", "");
      backgroundImages.push(value.split("background-image:")[1].trim().split(";")[0]);
      let customIconHTML = document.createElement("icon");
      customIconHTML.setAttribute("data-iconname", iconNames);
      customIconHTML.classList.add("custom" + (i + 1));
      customIconHolder.appendChild(customIconHTML);
    });

    await measureCustomIconRatios(spiritStyle);
  }
}

// Custom icon art is user-supplied, so its ratio can't be pre-generated into
// icon-ratios.css the way stock art is. Measure each image and set
// --icon-ratio on the user's own icon.customN rule; awaited before layout so
// the sizing engine sees real widths on the first pass. Art that fails to
// load keeps the square fallback. The rules live in the saved <style> block,
// which is replaced on every body swap, so nothing persists across renders.
function measureCustomIconRatios(spiritStyle) {
  const rules = Array.from((spiritStyle.sheet && spiritStyle.sheet.cssRules) || []);
  return Promise.all(
    rules
      .filter((rule) => /^icon\.custom[1-9]$/.test(rule.selectorText))
      .map((rule) => {
        const url = (rule.style.backgroundImage || "").split(/['"]/)[1];
        if (!url) {
          return null;
        }
        const img = new Image();
        img.src = url;
        return img
          .decode()
          .then(() => {
            rule.style.setProperty("--icon-ratio", `${img.naturalWidth} / ${img.naturalHeight}`);
          })
          .catch(() => {});
      })
  );
}

function getCustomIconName(iconName) {
  //Getting an icon's custom name
  const customIconHolder = document.querySelectorAll("custom-icons")[0];
  let customIcon = customIconHolder.getElementsByClassName(iconName)[0];
  let returnName = customIcon.getAttribute("data-iconname") ?? iconName;
  if (DEBUG) {
    console.log("Retrieving Custom Icon Name for " + iconName + ": " + returnName);
  }
  return returnName;
}

function makePlural(str) {
  if (str.charAt(-1).toUpperCase() !== "S") {
    return "s";
  }
  return "";
}

// Sizes and places the heading over each growth set from the widths of the
// groups under it. Safe to run again whenever those widths change.
function positionGrowthSetTitles(board) {
  const growthTable = board.getElementsByTagName("growth-table")[0];
  const headerWidth = {};
  const headerAdditionalWidth = {};
  let maxIndex = undefined;
  if (DEBUG) {
    console.log("Checking growth for headers");
  }
  for (const c of growthTable.children) {
    if (c.tagName === "GROWTH-LINE-BREAK") {
      continue;
    }
    if (DEBUG) {
      console.log(c);
    }
    const header = parseInt(c.getAttribute("header"));
    if (!isNaN(header)) {
      maxIndex = header;
      const addWidth =
        parseFloat(window.getComputedStyle(c).getPropertyValue("margin-right").replace(/px/, "")) +
        parseFloat(window.getComputedStyle(c).getPropertyValue("margin-left").replace(/px/, "")) +
        parseFloat(window.getComputedStyle(c).getPropertyValue("width").replace(/px/, ""));

      if (headerWidth[header]) {
        headerWidth[header] += addWidth;
      } else {
        headerWidth[header] = addWidth;
      }
    } else if (maxIndex !== undefined) {
      const addWidth =
        parseFloat(window.getComputedStyle(c).getPropertyValue("margin-right").replace(/px/, "")) +
        parseFloat(window.getComputedStyle(c).getPropertyValue("margin-left").replace(/px/, "")) +
        parseFloat(window.getComputedStyle(c).getPropertyValue("width").replace(/px/, ""));
      if (headerAdditionalWidth[maxIndex]) {
        headerAdditionalWidth[maxIndex] += addWidth;
      } else {
        headerAdditionalWidth[maxIndex] = addWidth;
      }
    } else {
      if (DEBUG) {
        console.log("No header");
      }
    }
  }

  const subGrowthTitle = board.getElementsByTagName("sub-section-title");
  if (board.getElementsByTagName("growth-table").length > 1 && subGrowthTitle.length) {
    console.log("Warning: growth sets does not work correctly when a second growth row is used");
  }
  let position = 0;
  for (let i = 0; i < subGrowthTitle.length; i++) {
    subGrowthTitle[i].style.left = `${position}px`;
    subGrowthTitle[i].style.width = `${headerWidth[i]}px`;
    position += headerWidth[i] + headerAdditionalWidth[i];
  }
}

function growthHeadersAndTitles() {
  // Create Headers (if using Subsets)
  const board = document.querySelectorAll("board")[0];
  positionGrowthSetTitles(board);

  let subHeaders = Array.from(board.getElementsByTagName("sub-section-header"));
  subHeaders.forEach((header, i) => {
    subHeaders[i].style.width =
      Math.ceil(
        parseFloat(window.getComputedStyle(header).getPropertyValue("width").replace(/px/, ""))
      ) +
      1 +
      "px";
  });

  // Create special titles
  const growthTableTitles = board.getElementsByTagName("growth-table");
  for (const table of growthTableTitles) {
    const growthGroupsTitles = table.getElementsByTagName("growth-group");
    for (const group of growthGroupsTitles) {
      const specialTitle = group.getAttribute("special-title");
      const specialTitleLeft = group.getAttribute("special-title-left");
      if (specialTitle) {
        const growthActionsTitles = group.getElementsByTagName("growth-cell");
        let growthGroupWidth = 0;
        for (const action of growthActionsTitles) {
          growthGroupWidth += parseFloat(action.style.width.replace(/px/, ""));
        }
        growthGroupWidth = Math.ceil(growthGroupWidth);
        group.style.width = growthGroupWidth + "px";
        const specialSectionTitle = document.createElement("special-section-title");
        specialSectionTitle.innerHTML = specialTitle;
        // group.appendChild(specialSectionTitle);
        group.insertBefore(specialSectionTitle, group.firstChild);
        //find the parent, add a class that creates space.
        table.classList.add("has-special-title");
        if (specialTitleLeft) {
          specialSectionTitle.classList.add("title-left");
          group.style.width = growthGroupWidth + 100 + "px";
          table.classList.add("title-left");
        }
      }
    }
  }
}

// Lets each growth caption wrap to its cell, then tightens it.
function relaxGrowthTexts(board) {
  for (const text of board.getElementsByTagName("growth-text")) {
    text.style.width = "unset";
    balanceText(text);
    text.style.width =
      Math.ceil(parseFloat(window.getComputedStyle(text, null).getPropertyValue("width"))) + "px";
  }
}

// ===== Growth cell widths set by hand =====
// <growth cell-widths="140,95.5,210;180,90"> gives every growth cell its width
// in px: one list per growth row, in reading order. The editor measures them
// off the rendered board (measureGrowthCellWidths) and calls the same
// applyGrowthCellWidths on every drag that a render calls here, so what the
// user tuned is what the next render draws. Without the attribute none of this
// runs. The editor drops the attribute when the growth options change
// (src/routes/spirit-board/growth-widths.js).

/* exported measureGrowthCellWidths */
function measureGrowthCellWidths(board) {
  return Array.from(board.getElementsByTagName("growth-table"), (table) =>
    Array.from(
      table.getElementsByTagName("growth-cell"),
      (cell) => Math.round(cell.getBoundingClientRect().width * 10) / 10
    )
  );
}

function applySavedGrowthCellWidths(board) {
  const growth = board.getElementsByTagName("growth")[0];
  const saved = growth.getAttribute("cell-widths");
  if (!saved) {
    return;
  }
  const rows = saved.split(";").map((row) => row.split(",").map(Number));
  if (!applyGrowthCellWidths(board, rows)) {
    // Made for other growth rows than these. The editor tells the user.
    growth.setAttribute("cell-widths-ignored", "");
  }
}

// Starlight's growth wraps onto several lines inside one table. Keeps every
// group on the line the automatic layout gave it, or a pixel too many would
// send one down to the next: a break between the lines, and a table too wide
// to wrap anywhere else. data-row-width is the room there really is.
function holdGrowthLines(table) {
  if (table.dataset.rowWidth) {
    return;
  }
  const children = Array.from(table.children);
  const lineStarts = children.filter(
    (child, i) =>
      i > 0 && child.getBoundingClientRect().left < children[i - 1].getBoundingClientRect().left
  );
  table.dataset.rowWidth = table.getBoundingClientRect().width;
  if (window.getComputedStyle(table).flexWrap !== "wrap") {
    return;
  }
  lineStarts.forEach((child) => {
    const lineBreak = document.createElement("growth-line-break");
    lineBreak.style.flex = "0 0 100%";
    table.insertBefore(lineBreak, child);
  });
  table.style.width = "10000px";
}

// Gives every growth cell exactly the width in `rows`, then refits what hangs
// off those widths: captions, set headings, row lines. Nothing is stretched or
// squeezed to fit, so a row can end short of the panel's edge or run past it.
// Returns false, changing nothing, if `rows` does not match the rows there are.
function applyGrowthCellWidths(board, rows) {
  const tables = Array.from(board.getElementsByTagName("growth-table"));
  const cells = tables.map((table) => Array.from(table.getElementsByTagName("growth-cell")));
  const matches =
    rows.length === tables.length &&
    rows.every(
      (row, i) => row.length === cells[i].length && row.every((width) => width > 0 && width < 5000)
    );
  if (!matches) {
    return false;
  }

  // Flex items shrink by default, which would squeeze an overfull row. Titles
  // to the left of a group take up room in the row, so they are held as they are.
  const held = Array.from(board.querySelectorAll("growth-table special-section-title"))
    .filter((title) => window.getComputedStyle(title).position !== "absolute")
    .map((title) => [title, title.getBoundingClientRect().width]);
  held.forEach(([title, width]) => {
    title.style.flex = "none";
    title.style.width = width + "px";
  });
  // The line over a lower row keeps its automatic length, plus or minus what
  // the row's cells gain or lose.
  const rowLines = Array.from(board.getElementsByTagName("growth-row-line"));
  const rowWidth = (i) => cells[i].reduce((sum, cell) => sum + cell.offsetWidth, 0);
  rowLines.forEach((line, i) => {
    line.dataset.extra = line.dataset.extra ?? line.offsetWidth - rowWidth(i + 1);
  });
  tables.forEach((table, i) => {
    holdGrowthLines(table);
    for (const child of table.children) {
      child.style.flexShrink = "0";
      if (child.tagName === "GROWTH-GROUP") {
        child.style.width = "max-content";
      }
    }
    cells[i].forEach((cell, j) => {
      cell.style.flex = "none";
      cell.style.minWidth = "0";
      cell.style.width = rows[i][j] + "px";
    });
  });

  relaxGrowthTexts(board);
  positionGrowthSetTitles(board);
  rowLines.forEach((line, i) => {
    line.style.width = rowWidth(i + 1) + Number(line.dataset.extra) + "px";
  });
  return true;
}

// Growth-panel layout tuning for dynamicResizing:
// - Rows wider than MAX_GROWTH_ROW_WIDTH px auto-wrap onto a second growth table;
//   growth text taller than TALL_GROWTH_TEXT_HEIGHT px (4+ lines) also forces a wrap.
// - Text blocks may grow to MAX_GROWTH_TEXT_HEIGHT_* px (less room when there are
//   two rows) and get rebalanced while under GROWTH_TEXT_REBALANCE_HEIGHT px.
// - Texts wider than GROWTH_TEXT_ADD_LINE_WIDTH (then _SECOND_LINE_WIDTH) px, and
//   wider than their icons, receive forced line breaks.
// - GROWTH_COST_WIDTH must match the growth-cost width in CSS (incl. negative margins).
const MAX_GROWTH_ROW_WIDTH = 1090;
const TALL_GROWTH_TEXT_HEIGHT = 57;
const MAX_GROWTH_TEXT_HEIGHT_ONE_ROW = 75;
const MAX_GROWTH_TEXT_HEIGHT_TWO_ROWS = 50;
const GROWTH_TEXT_REBALANCE_HEIGHT = 70;
const GROWTH_TEXT_ADD_LINE_WIDTH = 135;
const GROWTH_TEXT_ADD_SECOND_LINE_WIDTH = 155;
const GROWTH_COST_WIDTH = 10;

function dynamicResizing() {
  const board = document.querySelectorAll("board")[0];
  const right = board.getElementsByTagName("right")[0];
  const growthSection = board.getElementsByTagName("growth")[0];
  const innatePowerBox = board.getElementsByTagName("innate-powers")[0];
  const presenceTracksBox = board.getElementsByTagName("presence-tracks")[0];

  //Optional: Starlight & Alternate (rumu) type boards
  let starlight = board.getAttribute("starlight") ? true : false;
  let rumu = board.getAttribute("rumu") ? true : false;
  if (starlight) {
    const rightRight = document.createElement("right-right");
    rightRight.appendChild(innatePowerBox);
    board.appendChild(rightRight);
    board.classList.add("starlight");
  } else if (rumu) {
    const rumuRight = document.createElement("rumu-right");
    rumuRight.appendChild(presenceTracksBox);
    rumuRight.appendChild(innatePowerBox);
    right.appendChild(rumuRight);
    board.classList.add("rumu");
  }

  if (DEBUG) {
    console.log("RESIZING: Growth");
  }
  // Growth Sizing

  //Custom growth new line breaks
  let growthTable = board.getElementsByTagName("growth-table")[0];
  if (DEBUG) {
    console.log("growth table before resizing");
    console.log(growthTable);
  }
  let growthGroups = growthSection.getElementsByTagName("growth-group");
  let currTable = growthTable;
  let customNewTablesFlag = false;
  for (let j = 1; j < growthGroups.length; j++) {
    let newTableFlag = growthGroups[j].getAttribute("new-row");
    if (newTableFlag) {
      customNewTablesFlag = true;
      let newGrowthTable = document.createElement("growth-table");
      growthSection.appendChild(newGrowthTable);
      let index = Array.prototype.indexOf.call(
        growthGroups[j].parentElement.children,
        growthGroups[j]
      );
      while (currTable.children.length > index) {
        // brings all remaining growth groups over to the next growth table
        newGrowthTable.appendChild(currTable.children[index]);
      }
      // remove the extra growth border
      currTable.children[index - 1].remove();
      currTable = newGrowthTable;
    }
  }

  let totalWidth = getGrowthTableWidth(growthTable);
  let growthTexts = board.getElementsByTagName("growth-text");
  let tallGrowthText = hasTallGrowthText(growthTexts);
  if (DEBUG) {
    console.log("Tall growth text found? (4 or more lines) " + tallGrowthText);
  }

  function hasTallGrowthText(texts) {
    let hasTall = false;
    for (let i = 0; i < texts.length; i++) {
      hasTall = texts[i].offsetHeight > TALL_GROWTH_TEXT_HEIGHT ? true : hasTall;
      // true if any growth-text is more than 3 lines
    }
    return hasTall;
  }

  let newGrowthTable;
  if (!customNewTablesFlag) {
    //Automatical new growth row (deactivated if custom is used)

    if (totalWidth > MAX_GROWTH_ROW_WIDTH || tallGrowthText) {
      const growthGroups = growthTable.getElementsByTagName("growth-group");
      const growthBorders = growthTable.getElementsByTagName("growth-border");
      newGrowthTable = document.createElement("growth-table");
      const growthLine = document.createElement("growth-row-line");
      let c = 0;
      // growthGroups is a live collection; keep at least one group in the top
      // table or the next iteration appends undefined and kills the render.
      while ((totalWidth > MAX_GROWTH_ROW_WIDTH || tallGrowthText) && growthGroups.length > 1) {
        if (c === 0) {
          newGrowthTable.appendChild(growthGroups[growthGroups.length - 1]);
        } else {
          const growthBorder = document.createElement("growth-border");
          newGrowthTable.insertBefore(growthBorder, newGrowthTable.firstChild);
          newGrowthTable.insertBefore(
            growthGroups[growthGroups.length - 1],
            newGrowthTable.firstChild
          );
        }
        growthBorders[growthBorders.length - 1].remove();
        totalWidth = getGrowthTableWidth(growthTable);
        tallGrowthText = hasTallGrowthText(growthTable.getElementsByTagName("growth-text"));
        c++;
      }
      if (newGrowthTable.children.length > 0) {
        document.getElementsByTagName("growth")[0].append(growthLine);
        document.getElementsByTagName("growth")[0].append(newGrowthTable);
      } else {
        // Single overwide group: nothing could move, so don't add an empty row
        newGrowthTable = undefined;
      }
    }
  }

  const allGrowthCells = board.getElementsByTagName("growth-cell");
  let growthWidthByIcons = [];
  for (let j = 0; j < allGrowthCells.length; j++) {
    growthWidthByIcons[j] = getGrowthActionIconWidth(allGrowthCells[j]);
  }

  // Adjust Growth Text
  if (DEBUG) {
    console.log("ADJUSTING GROWTH TEXT");
  }

  const maxGrowthTextHeight =
    newGrowthTable !== undefined ? MAX_GROWTH_TEXT_HEIGHT_TWO_ROWS : MAX_GROWTH_TEXT_HEIGHT_ONE_ROW;
  for (let i = 0; i < growthTexts.length; i++) {
    // Add lines to very wide text (up to 3 lines total)
    if (DEBUG) {
      console.log(`growthTexts[i]`);
    }
    balanceText(growthTexts[i]); // First balance the text to give an accurate sense of what needs new lines
    if (
      growthTexts[i].offsetWidth > growthWidthByIcons[i] * 1.1 &&
      growthTexts[i].offsetWidth > GROWTH_TEXT_ADD_LINE_WIDTH &&
      growthTexts[i].offsetHeight < TALL_GROWTH_TEXT_HEIGHT
    ) {
      addLine(growthTexts[i]);
      balanceText(growthTexts[i]);
      if (DEBUG) {
        console.log(
          'Added line to:"' +
            growthTexts[i].textContent +
            "(" +
            growthTexts[i].offsetHeight +
            "," +
            growthTexts[i].offsetWidth +
            ")"
        );
      }

      if (
        growthTexts[i].offsetWidth > growthWidthByIcons[i] * 1.1 &&
        growthTexts[i].offsetWidth > GROWTH_TEXT_ADD_SECOND_LINE_WIDTH &&
        growthTexts[i].offsetHeight < TALL_GROWTH_TEXT_HEIGHT
      ) {
        addLine(growthTexts[i]);
        balanceText(growthTexts[i]);
        if (DEBUG) {
          console.log(
            'Added second line to:"' +
              growthTexts[i].textContent +
              "(" +
              growthTexts[i].offsetHeight +
              "," +
              growthTexts[i].offsetWidth +
              ")"
          );
        }
      }
    }
  }
  for (let i = 0; i < growthTexts.length; i++) {
    if (growthTexts[i].offsetHeight < GROWTH_TEXT_REBALANCE_HEIGHT) {
      balanceText(growthTexts[i]);
      if (DEBUG) {
        console.log(
          'Balancing growth text "' +
            growthTexts[i].textContent +
            '" to ' +
            growthTexts[i].style.width +
            " width."
        );
      }
    }
  }
  for (let i = 0; i < growthTexts.length; i++) {
    if (growthTexts[i].offsetHeight > maxGrowthTextHeight) {
      reduceLines(growthTexts[i]);
      balanceText(growthTexts[i]);
      if (DEBUG) {
        console.log("Reducing growth text lines for " + growthTexts[i].textContent);
      }
    }
  }

  //Iterate through growth table(s) to resize
  const growthTables = board.getElementsByTagName("growth-table");

  let tightFlag = false; // flag for tightening presence tracks later
  for (let i = 0; i < growthTables.length; i++) {
    growthTable = growthTables[i];
    if (i === 0 && growthTables.length > 1) {
      growthTable.classList.add("two-table-top");
      tightFlag = true;
      if (DEBUG) {
        console.log("  Flag: will tighten presence tracks");
      }
    }

    const growthCells = growthTable.getElementsByTagName("growth-cell");
    const growthTexts = growthTable.getElementsByTagName("growth-text");
    const growthCosts = growthTable.getElementsByTagName("growth-cost");
    let growthCostsPixels = 0;
    for (let j = 0; j < growthCosts.length; j++) {
      growthCostsPixels += GROWTH_COST_WIDTH;
    }

    const localBorders = growthTable.getElementsByTagName("growth-border");
    let localBorderPixels = 0;
    for (let j = 0; j < localBorders.length; j++) {
      localBorderPixels += localBorders[j].offsetWidth;
    }

    const growthPanelWidth = right.offsetWidth - 10 - localBorderPixels - growthCostsPixels;
    if (DEBUG) {
      console.log("table" + i + " width for growth actions = " + growthPanelWidth);
    }
    let totalCellWidth = 0;
    let growthWidthByIcons = [];
    let growthTextHeights = [];
    let growthTextWidths = [];
    let growthTextAreas = [];
    for (let j = 0; j < growthCells.length; j++) {
      totalCellWidth += growthCells[j].offsetWidth;
      growthWidthByIcons[j] = getGrowthActionIconWidth(growthCells[j]);
      growthTextHeights[j] = growthTexts[j].getBoundingClientRect().height;
      growthTextWidths[j] = growthTexts[j].getBoundingClientRect().width;
      if (DEBUG) {
        console.log(
          growthTextWidths[j] +
            " vs " +
            growthTexts[j].offsetWidth +
            "vs " +
            growthCells[j].offsetWidth
        );
      }
      growthTextAreas[j] = Math.trunc(growthTextWidths[j] * growthTextHeights[j]);
    }
    let adjustedGrowthWidths = growthWidthByIcons.map((gw, i) => Math.max(gw, growthTextWidths[i]));
    const totalAdjustedIconWidth = adjustedGrowthWidths.reduce(
      (partialSum, a) => partialSum + a,
      0
    );

    if (DEBUG) {
      console.log("Height/Width/Area/Huge?/Tighten?/WidthByIcons/AdjustedWidths");
      console.log(growthTextWidths);
      console.log(growthWidthByIcons);
      console.log(adjustedGrowthWidths);
    }

    const averageWidth = totalCellWidth / growthCells.length;
    if (DEBUG) {
      console.log("aveage width = " + averageWidth);
      console.log("total cell width = " + totalCellWidth);
      console.log("growth panel width = " + growthPanelWidth);
    }

    if (i < growthTables.length - 1 || i === 0 || starlight) {
      if (DEBUG) {
        console.log("setting widths");
        console.log(growthPanelWidth);
        console.log(totalAdjustedIconWidth);
      }
      for (let j = 0; j < growthCells.length; j++) {
        if (DEBUG) {
          console.log(adjustedGrowthWidths[j]);
        }
        growthCells[j].style.width =
          adjustedGrowthWidths[j] * (growthPanelWidth / totalAdjustedIconWidth) + "px";
      }
    } else {
      growthTable.classList.add("two-table-bottom");
      for (let j = 0; j < growthCells.length; j++) {
        let iconWidth = getGrowthActionIconWidth(growthCells[j]);
        let textWidth = growthTexts[j].getBoundingClientRect().width;
        let cellWidth = Math.max(iconWidth, textWidth);
        if (DEBUG) {
          console.log("cellwidth = " + cellWidth);
        }
        growthCells[j].style.width = 1.1 * cellWidth + 20 + "px"; //10 for padding (maybe tweak the 1.15) maybe instead update the width based on text & icons
        if (DEBUG) {
          console.log(adjustedGrowthWidths);
        }
        growthCells[j].style.minWidth = "100px";
        if (j < growthCells.length - 1) {
          growthCells[j].style.paddingRight = "20px";
        }
      }
    }

    totalWidth = 0;
    for (let j = 0; j < growthCells.length; j++) {
      totalWidth += growthCells[j].offsetWidth;
    }

    if (i > 0 && !customNewTablesFlag) {
      const growthLines = board.getElementsByTagName("growth-row-line");
      growthLines[i - 1].style.width = totalWidth + "px";
    }
  }

  // Adjust headers and titles
  growthHeadersAndTitles();

  // Relax growth text
  relaxGrowthTexts(board);

  // Widths the user has set by hand have the last word on the growth panel.
  // Before the presence tracks and innates, which are fitted to its height.
  applySavedGrowthCellWidths(board);

  // Innate Power Sizing
  if (DEBUG) {
    console.log("RESIZING: Innate Powers");
  }
  innatePowerSizing(board); //Moved to its own function

  // Presence Track Sizing
  if (DEBUG) {
    console.log("RESIZING: Presence Tracks");
  }
  //Load tracks
  const presenceTrack = board.getElementsByTagName("presence-tracks")[0];
  const energyTrack = document.getElementById("energy-track");
  const playsTrack = document.getElementById("plays-track");
  const additionalTracks = Array.from(board.getElementsByClassName("additional-track"));
  //Load board ojects
  const growth = board.getElementsByTagName("growth")[0];

  //Check for split nodes and resize as appropriate
  if (energyTrack.getElementsByTagName("split-presence-node")[0]) {
    energyTrack.classList.add("has-split-node");
  }
  if (playsTrack.getElementsByTagName("split-presence-node")[0]) {
    playsTrack.classList.add("has-split-node");
    if (energyTrack.getElementsByTagName("split-presence-node")[0]) {
      playsTrack.classList.add("has-split-node-tight");
    }
  }

  //Check horizontal overflow
  if (checkOverflowWidth(presenceTrack, 0)) {
    let spacers = Array.from(presenceTrack.getElementsByClassName("spacer"));
    spacers.forEach((spacer) => {
      spacer.classList.add("tight");
    });
    if (DEBUG) {
      console.log("> Compressing horizontally; smaller initial spacer");
    }
  }
  if (checkOverflowWidth(presenceTrack, 20)) {
    let tdNodes = Array.from(presenceTrack.getElementsByTagName("td"));
    tdNodes.forEach((tdNode) => {
      tdNode.classList.add("tight");
    });
    if (DEBUG) {
      console.log("> Compressing horizontally; less space between nodes");
    }
  }

  //Auto-tighten for Additional Tracks
  if (additionalTracks.length) {
    if (DEBUG) {
      console.log("Additional Tracks detected, vertical tightening all tracks");
    }
    energyTrack.classList.add("vertical-tight");
    playsTrack.classList.add("vertical-tight");
  }

  //Update Presence Track banners
  let presenceTableRows = Array.from(presenceTrack.getElementsByTagName("tr"));
  presenceTableRows.forEach((row) => {
    let rowTDs = Array.from(row.getElementsByTagName("td"));
    let backgroundSizeEnergy = 0;
    rowTDs.forEach((td) => {
      backgroundSizeEnergy += td.offsetWidth;
    });
    let curBackgroundSize = row.style.backgroundSize ? row.style.backgroundSize : "100% 100%";
    let newBackgroundSize = backgroundSizeEnergy + "px " + curBackgroundSize.split(" ")[1];
    row.style.backgroundSize = newBackgroundSize;
  });

  // Presence node subtext (for longer descriptions, allows flowing over into neighbors.
  let currentTrack;
  if (tightFlag) {
    if (DEBUG) {
      console.log("  Flag: tightening presence tracks");
    }
    board.getElementsByTagName("presence-title")[0].classList.add("tight");
  }

  for (let j = 0; j < 2; j++) {
    // Do Energy Track then Plays Track
    if (j === 0) {
      currentTrack = energyTrack;
      if (DEBUG) {
        console.log("energy track");
      }
    } else {
      currentTrack = playsTrack;
      if (DEBUG) {
        console.log("plays track");
      }
    }
    const subtext = currentTrack.getElementsByTagName("subtext");
    const presence_nodes = currentTrack.getElementsByTagName("presence-node");
    const track_tds = currentTrack.getElementsByTagName("td");
    if (DEBUG) {
      console.log(presence_nodes[0].classList);
      console.log(track_tds);
    }

    let subtextArray = Array.from(subtext);
    let textHeightsArray = subtextArray.map((st) => st.offsetHeight);
    subtextArray.forEach((subtext) => {
      if (subtext.offsetHeight < 50) {
        balanceText(subtext);
      }
    });
    subtextArray.forEach((text, i) => {
      if (DEBUG) {
        console.log(text);
      }
      if (i > 0) {
        if (text.offsetHeight > 50) {
          let leftTextLocation = subtextArray[i - 1].getBoundingClientRect();
          let curTextLocation = text.getBoundingClientRect();
          let rightTextLocation;
          let rightLeft;
          if (i + 1 === subtextArray.length) {
            rightTextLocation = board.getBoundingClientRect();
            rightLeft = rightTextLocation.right - 16;
          } else {
            rightTextLocation = subtextArray[i + 1].getBoundingClientRect();
            rightLeft = rightTextLocation.left - 10;
          }
          if (DEBUG) {
            console.log(leftTextLocation);
            console.log(curTextLocation);
            console.log(rightTextLocation);
          }
          let deltaL = curTextLocation.left - leftTextLocation.right - 10;
          let deltaR = rightLeft - curTextLocation.right;
          let delta = deltaL < deltaR ? deltaL : deltaR;
          if (DEBUG) {
            console.log("delta:" + delta);
          }
          if (delta > 0) {
            delta = delta > 30 ? 30 : delta;
            let newWidth = curTextLocation.width + 2 * delta;
            subtext[i].style.width = newWidth + "px";
            if (DEBUG) {
              console.log(curTextLocation.width + " " + newWidth);
              console.log(text);
              console.log(subtext[i]);
            }
            balanceText(subtext[i]);
          }
        }
      }
    });
    if (DEBUG) {
      console.log("textHeightsArray");
      console.log(textHeightsArray);
    }
  }

  // Adjust table
  innatePowerBox.style.height = rumu
    ? right.clientHeight - growth.clientHeight + "px"
    : right.clientHeight - presenceTrack.clientHeight - growth.clientHeight + "px";
  if (checkOverflowHeight(innatePowerBox)) {
    innatePowerBox.classList.add("wide-levels");
    if (DEBUG) {
      console.log("  > Widening IP levels");
    }
  }
  if (checkOverflowHeight(innatePowerBox)) {
    energyTrack.classList.add("vertical-tight");
    if (DEBUG) {
      console.log("  > Compressing Presence Tracks Vertically");
    }
  }

  //Create space for top subtexts (if applicable)
  const energyNodesWithTopSubtexts = Array.from(energyTrack.getElementsByClassName("top-subtext"));
  const presenceNote = board.getElementsByTagName("presence-note")[0];
  if (energyNodesWithTopSubtexts.length) {
    if (DEBUG) {
      console.log("found energy nodes with top subtexts");
    }
    const maxTopSubtextHeight = Math.max(
      ...energyNodesWithTopSubtexts.map(
        (node) => node.getElementsByTagName("subtext")[0].offsetHeight
      )
    );
    const presenceTrackTitle = board.getElementsByTagName("presence-title")[0];
    if (presenceNote) {
      presenceTrackTitle.style.marginBottom = maxTopSubtextHeight + 3 + "px";
    } else {
      if (DEBUG) {
        console.log("no note, can be more lenient");
      }
      const nodeWithLargestSubtext = energyNodesWithTopSubtexts.reduce((prev, current) => {
        return prev.getElementsByTagName("subtext")[0].offsetHeight >
          current.getElementsByTagName("subtext")[0].offsetHeight
          ? prev
          : current;
      });
      const nodeNum = nodeWithLargestSubtext.id.match(/\d+/)[0]; // "3"
      if (nodeNum > 1) {
        if (DEBUG) {
          console.log("largest top subtext is not under presence heading");
        }
        presenceTrackTitle.style.marginBottom = Math.max(maxTopSubtextHeight - 25, 22) + "px";
      } else {
        if (DEBUG) {
          console.log("large top subtext is under presence heading");
        }
        presenceTrackTitle.style.marginBottom = maxTopSubtextHeight + "px";
      }
    }
  }

  // Set subtext widths to be their width (helps for image export)
  const subtexts = presenceTrack.getElementsByTagName("subtext");
  let subtextArray = Array.from(subtexts);

  subtextArray.forEach((subtext, i) => {
    subtextArray[i].style.width =
      Math.ceil(
        parseFloat(window.getComputedStyle(subtext).getPropertyValue("width").replace(/px/, ""))
      ) + "px";
  });

  // Place middle presence nodes
  const firstRow = energyTrack;
  const firstRowHeight = firstRow.offsetHeight;
  if (DEBUG) {
    console.log("first row height: " + firstRowHeight);
  }
  const middleNodes = presenceTrack.getElementsByClassName("middle");
  for (let i = 0; i < middleNodes.length; i++) {
    let presenceNode = middleNodes[i].getElementsByTagName("presence-node");
    presenceNode[0].style.top = firstRowHeight / 2 + "px";
  }

  if (DEBUG) {
    console.log("RESIZING: INNATE NOTES (IF NEEDED)");
  }
  // Size Innate Power box
  const presenceTracks = board.getElementsByTagName("presence-tracks")[0];
  const innatePowers = board.getElementsByTagName("innate-power");

  // Shrink Innate Power notes if needed for space
  let moveFlag = false;
  let k = 0;

  // First, if overflowing, check if its just one Innate Power and has a note, and move over the note if so
  if (checkOverflowHeight(innatePowerBox, 0)) {
    if (DEBUG) {
      console.log("# of Innate Powers = " + innatePowers.length);
    }
    if (innatePowers.length === 1) {
      const note = innatePowers[0].getElementsByTagName("note")[0];
      if (note) {
        note.classList.add("single-squish");
        if (DEBUG) {
          console.log("  > Single power note detected. Moving note to side.");
        }
        moveFlag = true;
      }
    }
  }

  // Next give left innate more horizontal room
  if (checkOverflowHeight(innatePowerBox, 0)) {
    if (DEBUG) {
      console.log("  > Innate Powers are overflowing, giving more room to IP1");
    }
    innatePowerBox.classList.add("wide-levels");
  }
  // Then tighten up the power levels
  if (checkOverflowHeight(innatePowerBox, 0)) {
    if (DEBUG) {
      console.log("  > Innate Powers overflowing, shrinking space between levels");
    }
    innatePowerBox.classList.add("tight-levels");
  }
  // Then tighten up the power levels again
  if (checkOverflowHeight(innatePowerBox, 0)) {
    if (DEBUG) {
      console.log("  > Innate Powers still overflowing, shrinking space between levels more");
    }
    innatePowerBox.classList.add("really-tight-levels");
  }
  // If one power & overflowing, make it wrap
  if (checkOverflowHeight(innatePowerBox, 0) && innatePowers.length === 1) {
    innatePowers[0].classList.add("two-column");
  }

  // Then tighten up the power level line spacing
  if (checkOverflowHeight(innatePowerBox, 0)) {
    if (DEBUG) {
      console.log("  > Innate Powers overflowing, shrinking level description line height");
    }
    innatePowerBox.classList.add("tight-line-height");
  }

  if (checkOverflowHeight(innatePowerBox, 0)) {
    if (DEBUG) {
      console.log("Innate Powers overflowing, shrinking notes (if applicable)...");
    }
    const descriptionContainers = innatePowerBox.getElementsByTagName("description-container");
    let tallest = 0;
    let tallest_index = 0;
    for (let i = 0; i < descriptionContainers.length; i++) {
      if (descriptionContainers[i].clientHeight > tallest) {
        tallest = descriptionContainers[i].clientHeight;
        tallest_index = i;
      }
    }
    if (DEBUG) {
      console.log("tallest is Innate Power: " + (tallest_index + 1));
    }

    //check for note in tallest innate power
    const noteBox = descriptionContainers[tallest_index].getElementsByTagName("note")[0];
    if (noteBox && !moveFlag) {
      if (DEBUG) {
        console.log("notebox detected, attempting to shrink");
      }
      while (checkOverflowHeight(innatePowerBox, 0)) {
        const style = window.getComputedStyle(noteBox, null).getPropertyValue("font-size");
        const fontSize = parseFloat(style);
        noteBox.style.fontSize = fontSize - 1 + "px";
        const line = window.getComputedStyle(noteBox, null).getPropertyValue("line-height");
        const lineHeight = parseFloat(line);
        noteBox.style.lineHeight = lineHeight - 1 + "px";
        // safety valve
        k += 1;
        if (k > 10) {
          if (DEBUG) {
            console.log("Notes shrunk as far as reasonable");
          }
          break;
        }
      }
    } else {
      if (DEBUG) {
        console.log("Unable to shrink notes - note not detected in tallest power");
      }
    }
  }

  // Shift presence nodes (per user input)
  const presenceNodes = Array.from(presenceTracks.getElementsByTagName("presence-node"));
  presenceNodes.forEach((node) => {
    if (node.getAttribute("shift")) {
      node.parentNode.style.transform = node.getAttribute("shift");
      node.removeAttribute("shift");
    }
  });

  //Optional: Flip X boards
  let flipboard = board.getAttribute("flipboard") ? true : false;
  if (flipboard) {
    board.classList.add("flipboard");
  }
}

function getGrowthTableWidth(growthTable) {
  const growthGroups = growthTable.getElementsByTagName("growth-group");
  const growthBorders = Array.from(growthTable.getElementsByTagName("growth-border"));

  let borderPixels = 0;
  for (let i = 0; i < growthBorders.length; i++) {
    borderPixels += growthBorders[i].offsetWidth;
  }

  let totalGroupWidth = 0;
  for (let i = 0; i < growthGroups.length; i++) {
    totalGroupWidth += growthGroups[i].offsetWidth;
  }

  const totalWidth = totalGroupWidth + borderPixels;
  return totalWidth;
}

function getGrowthActionIconWidth(growthCell) {
  let growthChildren = Array.from(growthCell.children);
  let rect = growthChildren[0].getBoundingClientRect();
  return rect.width;
}

function innatePowerSizing(board) {
  if (DEBUG) {
    console.log("RESIZING: Innate Powers (from board_front.js)");
  }

  if (DEBUG) {
    console.log(board);
  }

  // Check for overflow in name
  let powerTitles = board.getElementsByTagName("innate-power-title");
  for (let i = 0; i < powerTitles.length; i++) {
    let el = powerTitles[i];
    let j = 0;
    while (checkOverflowWidth(el, 0)) {
      const style = window.getComputedStyle(powerTitles[i], null).getPropertyValue("font-size");
      const fontSize = parseFloat(style);
      powerTitles[i].style.fontSize = fontSize - 1 + "px";
      // safety valve
      j += 1;
      if (j > 5) {
        break;
      }
    }
  }

  // Innate Power Notes (scale font size)
  const noteBlocks = board.getElementsByTagName("note");

  for (let i = 0; i < noteBlocks.length; i++) {
    let noteHeight = noteBlocks[i].offsetHeight;
    const lineHeight = parseFloat(
      window.getComputedStyle(noteBlocks[i]).getPropertyValue("line-height").replace(/px/, "")
    );
    if (DEBUG) {
      console.log(lineHeight);
      console.log(lineHeight * 4.25);
    }
    let j = 0;
    while (noteHeight > lineHeight * 4.1) {
      const style = window.getComputedStyle(noteBlocks[i], null).getPropertyValue("font-size");
      const fontSize = parseFloat(style);
      noteBlocks[i].style.fontSize = fontSize - 1 + "px";
      noteHeight = noteBlocks[i].offsetHeight;
      // safety valve
      j += 1;
      if (j > 5) {
        break;
      }
    }
  }

  // Innate Power Levels
  const effects = Array.from(board.getElementsByTagName("effect"));
  const thresholds = Array.from(board.getElementsByTagName("threshold"));
  const levels = board.getElementsByTagName("level");

  let outerThresholdWidth = thresholds.map(
    (threshold) =>
      threshold.clientWidth +
      parseFloat(
        window.getComputedStyle(threshold).getPropertyValue("margin-right").replace(/px/, "")
      )
  );

  thresholds.forEach((threshold, i) => {
    thresholds[i].style.width =
      Math.ceil(
        parseFloat(window.getComputedStyle(threshold).getPropertyValue("width").replace(/px/, ""))
      ) + "px";
  });

  for (let i = 0; i < effects.length; i++) {
    // Scale the text width to the threshold size...
    effects[i].style.paddingLeft = outerThresholdWidth[i] + "px";
    const textHeight = effects[i].offsetHeight;
    const thresholdWidth = thresholds[i].offsetWidth;
    if (textHeight < 50) {
      effects[i].classList.add("single-line");
      if (DEBUG) {
        console.log("single line");
      }
      // Align-middle the text if its a single line
    } else if (textHeight > 100 && thresholdWidth > 80) {
      // Wrap effects below the threshold if its greater than three lines
      if (DEBUG) {
        console.log("wrapping large text");
      }
      effects[i].style.paddingLeft = "0px";
      levels[i].classList.add("description-wrap");
    } else {
      // It doesn't need to wrap. Line up threshold with middle of effect
      thresholds[i].classList.add("no-wrap");
    }
  }
}

function balanceText(el, lineHeight = 23) {
  const initialHeight = el.offsetHeight;
  const initialWidth = el.offsetWidth;
  if (DEBUG) {
    console.log(
      "Balancing Text: " + el.textContent + " H:" + initialHeight + ", W:" + initialWidth
    );
  }
  if (initialHeight > lineHeight) {
    // No action needed for 1 liners (~19px growth, ~22px presence)
    let currentHeight = initialHeight;
    let j = 0;
    let k = Math.trunc(initialWidth);
    let overflow = false;
    while (currentHeight <= initialHeight) {
      overflow = checkOverflowWidth(el, 0);
      if (overflow) {
        if (DEBUG) {
          console.log("balance overflowing, j=" + j);
        }
        break;
      }
      // tighten until it changes something
      k = k - 1;
      el.style.width = k + "px";
      currentHeight = el.offsetHeight;
      j += 1;
      if (DEBUG) {
        console.log(" H:" + currentHeight + ", W:" + k);
      }
      if (j > 200) {
        if (DEBUG) {
          console.log("Max text reduction reached for");
          console.log(el);
        }
        break;
      }
    }
    if (DEBUG) {
      console.log(
        "reset at w=" + el.offsetWidth + ",h=" + el.offsetHeight + ",overflow=" + overflow
      );
    }
    k = k + 1;
    el.style.width = k + "px";
    if (DEBUG) {
      console.log("reset to w=" + el.offsetWidth + ",h=" + el.offsetHeight);
    }
  } else {
    if (DEBUG) {
      console.log("One line, no balancing possible");
    }
  }
}

function reduceLines(el) {
  const initialHeight = el.offsetHeight;
  let currentHeight = initialHeight;
  let j = 0;
  let k = Math.trunc(el.offsetWidth);
  if (DEBUG) {
    console.log(el.textContent + ": starting height = " + initialHeight);
  }
  while (currentHeight >= initialHeight) {
    k = k + 1;
    el.style.width = k + "px";
    currentHeight = el.offsetHeight;
    j += 1;
    if (j > 50) {
      if (DEBUG) {
        console.log("Max line reduction reached for");
      }
      if (DEBUG) {
        console.log(el);
      }
      break;
    }
  }
  el.style.width = el.offsetWidth + "px";
  if (DEBUG) {
    console.log(el.textContent + ": final height = " + currentHeight);
  }
}

function addLine(el) {
  const initialHeight = el.offsetHeight;
  const initialStyleWidth = el.style.width;
  let k = Math.trunc(el.offsetWidth);
  for (let j = 0; j <= 80; j++) {
    k = k - 1;
    el.style.width = k + "px";
    // Narrower than its longest word (common in German): no line to gain here
    if (checkOverflowWidth(el, 0)) {
      break;
    }
    if (el.offsetHeight > initialHeight) {
      return;
    }
  }
  // Couldn't add a line. Put the width back, or the growth cell gets sized
  // from a box too narrow for its text.
  el.style.width = initialStyleWidth;
  if (DEBUG) {
    console.log("Could not add a line to: " + el.textContent);
  }
}

function parseInnatePowers() {
  if (DEBUG) {
    console.log("BUILDING INNATE POWERS");
  }
  const board = document.querySelectorAll("board")[0];

  let fullHTML = "";
  const innateHTML = board.getElementsByTagName("quick-innate-power");

  for (let i = 0; i < innateHTML.length; i++) {
    fullHTML += parseInnatePower(innateHTML[i], i);
  }

  let innatePowerContainer = board.getElementsByTagName("innate-powers")[0];
  // Allow custom heading name
  let customNameText = innatePowerContainer.getAttribute("customname")
    ? ` customName="${innatePowerContainer.getAttribute("customname")}"`
    : "";

  innatePowerContainer.innerHTML =
    `<section-title${customNameText}>Innate Powers</section-title><innate-power-container>` +
    fullHTML +
    "</innate-power-container><innate-powers-background></innate-powers-background>";
}

function parseInnatePower(innatePowerHTML, index = 0) {
  if (DEBUG) {
    console.log("Parsing Innate Power in boardfront.js");
  }
  const innatePowerID = "ip" + index;
  let currentPowerHTML =
    "<innate-power id='" +
    innatePowerID +
    "' class='" +
    innatePowerHTML.getAttribute("speed") +
    "'>";

  //Innate Power title
  currentPowerHTML +=
    "<innate-power-title id='" +
    innatePowerID +
    "title'>" +
    innatePowerHTML.getAttribute("name") +
    "</innate-power-title>";

  //Innate Power info block
  currentPowerHTML += writeInnatePowerInfoBlock(
    innatePowerID,
    innatePowerHTML.getAttribute("speed"),
    innatePowerHTML.getAttribute("range"),
    innatePowerHTML.getAttribute("target"),
    innatePowerHTML.getAttribute("target-title")
  );

  //Innate Power effect
  currentPowerHTML += "<description-container>";

  let noteValue = innatePowerHTML.getAttribute("note");

  //If the note field is blank, don't include it
  if (noteValue === null || noteValue === "") {
    noteValue = "";
  } else {
    currentPowerHTML += `<note id='${innatePowerID}note'>${noteValue}</note>`;
  }

  //Innate Power Levels and Thresholds
  const currentLevels = innatePowerHTML.getElementsByTagName("level");
  for (let j = 0; j < currentLevels.length; j++) {
    currentPowerHTML += writeInnateLevel(currentLevels[j], innatePowerID + "L" + j);
  }

  currentPowerHTML += "</description-container></innate-power>";
  return currentPowerHTML;
}

// function getRangeModel(rangeString) {
//   if (rangeString === "none" || rangeString === "") {
//     return "<no-range></no-range>";
//   } else {
//     let result = "";
//     for (const item of rangeString.split(",")) {
//       if (!isNaN(item)) {
//         result += `<range>${item}</range>`;
//       } else {
//         result += `<icon class="${item}"></icon>`;
//       }
//     }
//     return result;
//   }
// }

function writeInnateLevel(currentLevel, levelID) {
  if (DEBUG) {
    console.log("writing level");
    console.log(currentLevel);
  }
  let levelHTML = "";
  const currentThreshold = currentLevel.getAttribute("threshold");
  if (currentThreshold === "text") {
    // User wants a special text-only line
    levelHTML += `<level><level-note>${currentLevel.innerHTML}</level-note></level>`;
  } else if (currentThreshold === "new-power") {
    const subpowerOptions = currentLevel.innerHTML.split(";");
    const subpowerName = subpowerOptions[0];
    const subpowerSpeed = subpowerOptions[1];
    const subpowerRange = subpowerOptions[2];
    const subpowerTarget = subpowerOptions[3];
    const subpowerTargetType = subpowerOptions[4] ? subpowerOptions[4] : "Target Land";
    const subID = levelID + "-2";
    //Innate Power title
    levelHTML +=
      "<innate-power-title id='" + subID + "title'>" + subpowerName + "</innate-power-title>";
    //Info Block
    levelHTML += writeInnatePowerInfoBlock(
      subID,
      subpowerSpeed,
      subpowerRange,
      subpowerTarget,
      subpowerTargetType
    );
  } else {
    // User wants a normal thershold-level effect

    let isLong = currentLevel.getAttribute("long");
    if (isLong !== null) {
      isLong = " long";
    } else {
      isLong = "";
    }

    // Break the cost into a numeral and element piece (then do error handling to allow switching the order)
    levelHTML += "<level>";
    levelHTML += writeInnateThreshold(currentThreshold, levelID);
    levelHTML += "<effect class='" + isLong + "' id='" + levelID + "'>";
    const currentDescription = currentLevel.innerHTML;
    levelHTML += currentDescription + "</effect></level>";
  }

  return levelHTML;
}

function writeInnateThreshold(
  currentThreshold,
  levelID = "placeholder",
  thresholdTag = "threshold"
) {
  const regExp = /\(([^)]+)\)/;
  let thresholdHTML = "";
  if (DEBUG) {
    console.log("Writing threshold: " + currentThreshold);
  }
  thresholdHTML += `<${thresholdTag} id='${levelID}t'>`;
  const currentThresholdPieces = currentThreshold.split(",");
  const elementPieces = [];
  const numeralPieces = [];
  for (let k = 0; k < currentThresholdPieces.length; k++) {
    elementPieces[k] = currentThresholdPieces[k].substring(
      currentThresholdPieces[k].indexOf("-") + 1
    );
    numeralPieces[k] = currentThresholdPieces[k].split("-")[0];
  }

  for (let k = 0; k < currentThresholdPieces.length; k++) {
    let currentNumeral = 0;
    let currentElement = "";
    if (isNaN(numeralPieces[k])) {
      currentNumeral = elementPieces[k].trim();
      currentElement = numeralPieces[k];
    } else {
      currentElement = elementPieces[k];
      currentNumeral = numeralPieces[k].trim();
    }
    let numeralTag = currentNumeral >= 10 ? "threshold-num-double" : "threshold-num";
    let currentNumeralHTML = `<${numeralTag}>${currentNumeral}</${numeralTag}>`;
    if (currentElement.toUpperCase() === "OR") {
      currentThresholdPieces[k] = "<threshold-or>or</threshold-or>";
    } else if (currentElement.toUpperCase().startsWith("TEXT")) {
      if (currentElement.split("(")[1]) {
        const customText = regExp.exec(currentElement)[1];
        currentThresholdPieces[k] = currentNumeralHTML + " " + customText;
      } else {
        currentThresholdPieces[k] = currentNumeralHTML + " " + "X";
      }
    } else if (currentElement.toUpperCase().startsWith("COST")) {
      if (currentElement.split("(")[1]) {
        const customCost = regExp.exec(currentElement)[1];
        currentThresholdPieces[k] = `<cost-threshold><cost-text>${translate(
          "vocab.cost"
        )}</cost-text><icon class='${customCost} cost-custom'>
          <value>-${currentNumeral}</value></icon></cost-threshold>`;
      } else {
        currentThresholdPieces[k] = `<cost-threshold><cost-text>${translate(
          "vocab.cost"
        )}</cost-text><cost-energy><value>- ${currentNumeral}
        </value></cost-energy></cost-threshold>`;
      }
    } else {
      currentThresholdPieces[k] = currentNumeralHTML + "{" + currentElement + "}";
    }
    thresholdHTML += currentThresholdPieces[k];
  }
  thresholdHTML += `</${thresholdTag}>`;
  return thresholdHTML;
}

function writeInnatePowerInfoBlock(
  innatePowerID,
  powerSpeed,
  powerRange,
  powerTarget,
  targetTitle = "TARGET LAND"
) {
  targetTitle = targetTitle.toUpperCase() === "TARGET LAND" ? "land" : "spirit";

  let newPowerHTML = "";

  //Innate Power Speed and Range Header
  newPowerHTML += `<info-container><info-title><info-title-speed>${translateTerm(
    "infoTitle",
    "speed"
  )}</info-title-speed><info-title-range>${translateTerm("infoTitle", "range")}</info-title-range>`;

  //Innate Power Target Header
  newPowerHTML += `<info-title-target id='${innatePowerID}targettitle'>
    ${translateTerm("infoTitle", targetTitle)}
    </info-title-target></info-title><innate-info>`;

  //Innater Power Speed value
  newPowerHTML += `<innate-info-speed class="${powerSpeed.toLowerCase()}"></innate-info-speed>`;

  //Innate Power Range value
  newPowerHTML += `<innate-info-range id="${innatePowerID}range">${getRangeModel(
    powerRange
  )}</innate-info-range>`;

  //Innate Power Target value
  const targetValue = powerTarget;
  newPowerHTML += `<innate-info-target id="${innatePowerID}target">${replaceIcon(
    targetValue
  )}</innate-info-target></innate-info></info-container>`;

  return newPowerHTML;
}

function buildSpecialRules() {
  if (DEBUG) {
    console.log("BUILDING SPECIAL RULES");
  }
  const board = document.querySelectorAll("board")[0];

  const specialRules = board.getElementsByTagName("special-rules-container")[0];
  const specialRuleSection = specialRules.getElementsByTagName("section-title")[0];
  const specialRuleList = specialRules.getElementsByTagName("special-rule");
  const specialRuleNameList = specialRules.getElementsByTagName("special-rules-subtitle");

  // Re-organize slightly and add background
  const specialRulesHolder = document.createElement("special-rules");
  specialRules.after(specialRulesHolder);
  specialRulesHolder.appendChild(specialRules);
  const specialRulesBackground = document.createElement("special-rules-background");
  specialRulesHolder.appendChild(specialRulesBackground);

  // Tag special rules with IDs
  for (let j = 0; j < specialRuleList.length; j++) {
    specialRuleList[j].id = "sr" + j + "effect";
    specialRuleNameList[j].id = "sr" + j + "name";
  }

  parseSpecialRules(board);

  // Transfer over the custom name
  if (specialRules.getAttribute("customname")) {
    specialRuleSection.setAttribute("customname", specialRules.getAttribute("customname"));
  }
}

function parseSpecialRules(board) {
  // Enable snake-like presence track in special rules
  const specialTracks = board.getElementsByTagName("special-rules-track");
  if (specialTracks.length) {
    for (let j = 0; j < specialTracks.length; j++) {
      let specialTrack = specialTracks[j];
      if (specialTrack) {
        let specialValues = specialTrack.getAttribute("values");
        let specialOptions = specialValues.split(",");
        let specialHTML = "";

        for (let i = 0; i < specialOptions.length; i++) {
          let nodeText = specialOptions[i];
          specialHTML +=
            "<td>" + getPresenceNodeHtml(nodeText, i === 0, i, "special", true) + "</td>";
        }
        specialHTML += "</tr>";
        board.getElementsByTagName("special-rules-track")[0].removeAttribute("values");
        specialTrack.innerHTML = specialHTML;
        let subtextList = specialTrack.getElementsByTagName("subtext");
        for (let i = subtextList.length - 1; i >= 0; --i) {
          subtextList[i].remove();
        }
      }
    }
  }

  // Add code for tables.

  // Capture lines to control line break heights
  const specialRuleList = board.getElementsByTagName("special-rule");
  let specialRulesArray = Array.from(specialRuleList);
  specialRulesArray.forEach((specialRule) => {
    processRulesText(specialRule); // Function from common
  });
}

function tagSectionHeadings() {
  const board = document.querySelectorAll("board")[0];
  let sectionHeadings = board.getElementsByTagName("section-title");
  for (let j = 0; j < sectionHeadings.length; j++) {
    let headingName = sectionHeadings[j].textContent.split(" ")[0].toLowerCase();
    sectionHeadings[j].id = "section-title-" + headingName;
    if (sectionHeadings[j].getAttribute("customname")) {
      sectionHeadings[j].textContent = sectionHeadings[j].getAttribute("customname");
      if (DEBUG) {
        console.log("custom heading name detected and assigned");
      }
    } else {
      if (headingName === "growth") {
        sectionHeadings[j].textContent = sectionHeadings[j].textContent.replace(
          "Growth",
          translateTerm("sectionTitle", headingName)
        );
      } else {
        sectionHeadings[j].textContent = translateTerm("sectionTitle", headingName);
      }
    }
  }
}

// Where each non-default imgplacement value mounts. Special rules mount
// inside <special-rules-container>, not the <special-rules> holder that
// buildSpecialRules creates, so the art paints above
// <special-rules-background> (a holder child outside the container's
// stacking context).
const _overlayPlacements = {
  "special-rules": "special-rules-container",
  "growth": "growth",
  "presence-tracks": "presence-tracks",
  "innate-powers": "innate-powers",
};

function addCustomOverlayImages(board) {
  const overlayImages = Array.from(board.querySelectorAll("overlay-image"));
  overlayImages.forEach((image, index) => {
    // Mounting below reorders the overlays in the DOM; the editor's hand
    // placement finds one by its position in the file.
    image.dataset.overlayIndex = index;
    let overlayContainer = document.createElement("overlay-container");
    const sectionTag = _overlayPlacements[image.getAttribute("imgplacement")];
    const section = sectionTag ? board.querySelector(sectionTag) : null;
    if (section) {
      // Behind the section's text and icons, in front of its background.
      overlayContainer.classList.add("behind");
      section.appendChild(overlayContainer);
    } else {
      board.appendChild(overlayContainer);
    }
    overlayContainer.appendChild(image);
    image.style.top = image.getAttribute("imgy") + "px";
    image.style.left = image.getAttribute("imgx") + "px";
    if (image.getAttribute("imgwidth")) {
      image.style.width = image.getAttribute("imgwidth") + "px";
    }
    if (image.getAttribute("imgheight")) {
      image.style.height = image.getAttribute("imgheight") + "px";
    }
    if (image.hasAttribute("imgurl")) {
      image.style.backgroundImage = `url(${image.getAttribute("imgurl")})`;
      image.removeAttribute("imgurl");
    }
  });
}
