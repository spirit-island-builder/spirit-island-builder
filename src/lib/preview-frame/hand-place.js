// Hand placement: drag a piece of art around the rendered preview instead of
// typing coordinates.
//
// Runs from the outer app against the preview iframe's document. The art is
// never re-stacked — it stays behind whatever normally covers it — so two
// helpers are added on top of the board for the duration:
//   - a transparent shield that takes every pointer event (the art itself is
//     usually underneath something, and click-to-edit must not fire), and
//   - a glowing frame that tracks the art's painted rectangle, so its extent
//     is visible even where the art is hidden.
// Both are removed when the session ends, and the next render replaces the
// iframe body anyway, so nothing here can reach a saved file.
//
// All geometry is in the iframe's client pixels, which are board pixels: the
// outer page scales the iframe as a whole, not its contents.

const MIN_SIZE = 20;
const round = (n, places = 0) => {
  const f = 10 ** places;
  return Math.round(n * f) / f;
};

/** -1 if the element is drawn mirrored left-right (flip boards), else 1. */
const mirrorSign = (el, includeSelf) => {
  let sign = 1;
  for (let node = includeSelf ? el : el.parentElement; node; node = node.parentElement) {
    const transform = node.ownerDocument.defaultView.getComputedStyle(node).transform;
    if (transform && transform !== "none" && new DOMMatrixReadOnly(transform).a < 0) {
      sign = -sign;
    }
  }
  return sign;
};

const naturalRatio = (el) => {
  const win = el.ownerDocument.defaultView;
  const match = /url\((["']?)(.*?)\1\)/.exec(win.getComputedStyle(el).backgroundImage);
  if (!match) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new win.Image();
    img.onload = () => resolve(img.naturalWidth / img.naturalHeight || null);
    img.onerror = () => resolve(null);
    img.src = match[2];
  });
};

/** Where a `background-size: contain` image is painted inside its element.
 *  `anchor` is "start" (top-left, mirrored to top-right on flip boards) or
 *  "center"; "fill" is art stretched over the whole element. */
const paintedRect = (el, ratio, anchor) => {
  const box = el.getBoundingClientRect();
  if (anchor === "fill" || !ratio || !box.width || !box.height) {
    return { x: box.left, y: box.top, w: box.width, h: box.height };
  }
  const w = Math.min(box.width, box.height * ratio);
  const h = w / ratio;
  if (anchor === "center") {
    return { x: box.left + (box.width - w) / 2, y: box.top + (box.height - h) / 2, w, h };
  }
  const x = mirrorSign(el, true) < 0 ? box.right - w : box.left;
  return { x, y: box.top, w, h };
};

// ---- Targets -------------------------------------------------------------
// Each maps the painted rectangle onto the element's own styles (`apply`) and
// onto the values the form stores (`result`).

const spiritArt = (doc) => {
  const el = doc.querySelector("spirit-image.spirit-image");
  if (!el) return null;
  const holder = el.parentElement;
  const sign = mirrorSign(el, false);
  const startLeft = parseFloat(el.style.left) || 0;
  const startTop = parseFloat(el.style.top) || 0;
  const startHeight = el.style.height;
  // Keep the unit the user typed for the scale; "%" is of the art area.
  const usesPx = /px\s*$/.test(startHeight);
  // The anchored edge: left, or right when the board is mirrored.
  const edge = (r) => (sign < 0 ? -(r.x + r.w) : r.x);
  // Measured before anything changes. A % height never alters it, because a
  // percentage adds nothing to the holder's content size.
  const areaHeight = holder.getBoundingClientRect().height;
  let left = startLeft;
  let top = startTop;
  let scale = null;

  return {
    el,
    anchor: "start",
    maxWidth: el.getBoundingClientRect().width,
    apply(rect, start, measure) {
      left = startLeft + edge(rect) - edge(start);
      top = startTop + rect.y - start.y;
      // The height goes on in the exact form it will be saved in, so the
      // session lays out like the render that follows it. (A px height taller
      // than the art area stretches the holder and pushes the column up; the
      // same height as a % does not. Showing one and saving the other made
      // the art jump and shrink on Done.)
      scale = null;
      if (rect.w !== start.w) {
        scale = usesPx ? `${round(rect.h)}px` : `${round((rect.h / areaHeight) * 100, 1)}%`;
      }
      el.style.height = scale ?? startHeight;
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
      // If the layout moved underneath (px heights), put the art back under
      // the frame.
      const actual = measure();
      const dx = edge(rect) - edge(actual);
      const dy = rect.y - actual.y;
      if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
        left += dx;
        top += dy;
        el.style.left = `${left}px`;
        el.style.top = `${top}px`;
      }
    },
    restore() {
      el.style.left = startLeft ? `${startLeft}px` : "";
      el.style.top = startTop ? `${startTop}px` : "";
      el.style.height = startHeight;
    },
    result() {
      const out = { x: `${round(left)}`, y: `${round(top)}` };
      if (scale) out.scale = scale;
      return out;
    },
  };
};

const overlayImage = (doc, index) => {
  const el = doc.querySelector(`overlay-image[data-overlay-index="${index}"]`);
  if (!el) return null;
  const sign = mirrorSign(el, false);
  const startX = parseFloat(el.style.left) || 0;
  const startY = parseFloat(el.style.top) || 0;
  const startStyle = { width: el.style.width, height: el.style.height };
  const hasHeight = Boolean(startStyle.height);
  const box = el.getBoundingClientRect();
  let x = startX;
  let y = startY;
  let size = null;

  return {
    el,
    anchor: "center",
    maxWidth: Infinity,
    apply(rect, start) {
      // x and y are the center of the image.
      x = startX + sign * (rect.x + rect.w / 2 - (start.x + start.w / 2));
      y = startY + rect.y + rect.h / 2 - (start.y + start.h / 2);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      size = null;
      if (rect.w !== start.w) {
        const scale = rect.w / start.w;
        size = { w: box.width * scale, h: box.height * scale };
      }
      el.style.width = size ? `${size.w}px` : startStyle.width;
      if (hasHeight) el.style.height = size ? `${size.h}px` : startStyle.height;
    },
    restore() {
      el.style.left = `${startX}px`;
      el.style.top = `${startY}px`;
      el.style.width = startStyle.width;
      el.style.height = startStyle.height;
    },
    result() {
      const out = { x: `${round(x)}`, y: `${round(y)}` };
      if (size) {
        out.w = `${round(size.w)}`;
        if (hasHeight) out.h = `${round(size.h)}`;
      }
      return out;
    },
  };
};

// Power card art is stretched to fill its element (background-size 100%), so
// the painted rectangle is the element itself. By default that is the art
// window; x/y are px from the window's top-left and the scale is a % of it.
const cardArt = (doc, index) => {
  const el = doc.querySelector(`#card${index} card-art .image`);
  if (!el) return null;
  const startStyle = {
    left: el.style.left,
    top: el.style.top,
    width: el.style.width,
    height: el.style.height,
  };
  const startX = parseFloat(startStyle.left) || 0;
  const startY = parseFloat(startStyle.top) || 0;
  const startScale = parseFloat(startStyle.width) || 100;
  let x = startX;
  let y = startY;
  let scale = null;

  return {
    el,
    anchor: "fill",
    maxWidth: Infinity,
    apply(rect, start) {
      x = startX + rect.x - start.x;
      y = startY + rect.y - start.y;
      scale = rect.w === start.w ? null : round((startScale * rect.w) / start.w, 1);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.width = scale ? `${scale}%` : startStyle.width;
      el.style.height = scale ? `${scale}%` : startStyle.height;
    },
    restore() {
      Object.assign(el.style, startStyle);
    },
    result() {
      const out = { x: `${round(x)}`, y: `${round(y)}` };
      if (scale) out.scale = `${scale}%`;
      return out;
    },
  };
};

const TARGETS = {
  "spirit-art": spiritArt,
  "overlay": overlayImage,
  "card-art": cardArt,
};

// ---- Session -------------------------------------------------------------

const GLOW = "#6cf";
const CORNERS = [
  { name: "nw", fx: 0, fy: 0 },
  { name: "ne", fx: 1, fy: 0 },
  { name: "sw", fx: 0, fy: 1 },
  { name: "se", fx: 1, fy: 1 },
];

const css = (el, styles) => Object.assign(el.style, styles);

/**
 * Start hand-placing one piece of art in the preview document.
 *
 * @param {Document} doc    the preview iframe's document, already rendered
 * @param {{kind: "spirit-art"} | {kind: "overlay" | "card-art", index: number}} spec
 * @returns {Promise<null | {finish: (keep: boolean) => void, reset: () => void,
 *           done: Promise<object | null>}>} null if that art is not on the
 *           board. `done` resolves with the new form values, or null if
 *           cancelled.
 */
export async function startHandPlace(doc, spec) {
  const target = TARGETS[spec.kind]?.(doc, spec.index);
  if (!target) return null;

  const ratio = await naturalRatio(target.el);
  const start = paintedRect(target.el, ratio, target.anchor);
  if (!start.w || !start.h) return null;
  const aspect = start.w / start.h;
  let rect = { ...start };

  const shield = doc.createElement("hand-place-shield");
  css(shield, {
    position: "fixed",
    inset: "0",
    zIndex: "100000",
    cursor: "move",
    // Stated outright: card.css switches pointer events off for every element
    // (`* { pointer-events: none }`), which would leave the shield inert.
    pointerEvents: "auto",
    touchAction: "none",
    userSelect: "none",
    display: "block",
  });
  // A drag must never start a text selection: selecting past the edge of the
  // window auto-scrolls the outer page sideways, and that page hides its
  // horizontal overflow, so there is no scrollbar to bring it back.
  shield.addEventListener("mousedown", (e) => e.preventDefault());
  const frame = doc.createElement("hand-place-frame");
  css(frame, {
    position: "fixed",
    display: "block",
    boxSizing: "border-box",
    border: `2px solid ${GLOW}`,
    borderRadius: "3px",
    boxShadow: `0 0 0 1px rgba(0,0,0,.55), 0 0 14px 3px ${GLOW}, inset 0 0 10px 1px rgba(102,204,255,.55)`,
    pointerEvents: "none",
  });
  shield.append(frame);
  CORNERS.forEach((corner) => {
    const handle = doc.createElement("hand-place-handle");
    handle.dataset.corner = corner.name;
    css(handle, {
      position: "absolute",
      left: `${corner.fx * 100}%`,
      top: `${corner.fy * 100}%`,
      width: "22px",
      height: "22px",
      margin: "-12px 0 0 -12px",
      borderRadius: "50%",
      background: "#fff",
      border: `3px solid ${GLOW}`,
      boxShadow: "0 0 0 1px rgba(0,0,0,.55), 0 0 8px 2px " + GLOW,
      boxSizing: "border-box",
      pointerEvents: "auto",
      cursor: corner.fx === corner.fy ? "nwse-resize" : "nesw-resize",
    });
    frame.append(handle);
  });
  doc.body.append(shield);

  const measure = () => paintedRect(target.el, ratio, target.anchor);
  const draw = () => {
    target.apply(rect, start, measure);
    css(frame, {
      left: `${rect.x}px`,
      top: `${rect.y}px`,
      width: `${rect.w}px`,
      height: `${rect.h}px`,
    });
  };

  const clampWidth = (w) => Math.max(MIN_SIZE, Math.min(w, target.maxWidth));

  /** Resize to width `w`, keeping the point at fractions (fx, fy) in place. */
  const resizeAround = (from, w, fx, fy) => {
    w = clampWidth(w);
    const h = w / aspect;
    return { x: from.x + (from.w - w) * fx, y: from.y + (from.h - h) * fy, w, h };
  };

  // Drag: the body moves the art, a corner resizes it against the far corner.
  let drag = null;
  const onDown = (e) => {
    if (e.button) return;
    e.preventDefault();
    const corner = CORNERS.find((c) => c.name === e.target.dataset?.corner);
    drag = { px: e.clientX, py: e.clientY, from: { ...rect }, corner };
    shield.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.px;
    const dy = e.clientY - drag.py;
    const { from, corner } = drag;
    if (!corner) {
      rect = { ...from, x: from.x + dx, y: from.y + dy };
    } else {
      // Grow along whichever axis the pointer has been pulled further.
      const wx = from.w + (corner.fx ? dx : -dx);
      const wy = (from.h + (corner.fy ? dy : -dy)) * aspect;
      rect = resizeAround(from, Math.max(wx, wy), 1 - corner.fx, 1 - corner.fy);
    }
    draw();
  };
  const onUp = () => {
    drag = null;
  };
  const onWheel = (e) => {
    e.preventDefault();
    // Zoom about the pointer when it is over the art, else about the center.
    let fx = (e.clientX - rect.x) / rect.w;
    let fy = (e.clientY - rect.y) / rect.h;
    if (fx < 0 || fx > 1 || fy < 0 || fy > 1) fx = fy = 0.5;
    rect = resizeAround(rect, rect.w * Math.exp(-e.deltaY * 0.0015), fx, fy);
    draw();
  };

  let resolveDone;
  const done = new Promise((resolve) => (resolveDone = resolve));
  let finished = false;
  const outerDoc = doc.defaultView.parent.document;

  const finish = (keep) => {
    if (finished) return;
    finished = true;
    doc.removeEventListener("keydown", onKey, true);
    outerDoc.removeEventListener("keydown", onKey, true);
    shield.remove();
    if (!keep) target.restore();
    resolveDone(keep ? target.result() : null);
  };

  const reset = () => {
    rect = { ...start };
    draw();
  };

  // Keys are heard in both documents: focus is wherever the user last clicked.
  function onKey(e) {
    const step = e.shiftKey ? 10 : 1;
    const moves = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (e.key === "Escape") {
      finish(false);
    } else if (e.key === "Enter") {
      finish(true);
    } else if (moves[e.key]) {
      rect = { ...rect, x: rect.x + moves[e.key][0], y: rect.y + moves[e.key][1] };
      draw();
    } else {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
  }

  shield.addEventListener("pointerdown", onDown);
  shield.addEventListener("pointermove", onMove);
  shield.addEventListener("pointerup", onUp);
  shield.addEventListener("pointercancel", onUp);
  shield.addEventListener("wheel", onWheel, { passive: false });
  doc.addEventListener("keydown", onKey, true);
  outerDoc.addEventListener("keydown", onKey, true);

  draw();
  return { finish, reset, done };
}
