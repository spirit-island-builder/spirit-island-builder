// Reads and writes the _shift(x;y) option in a presence node's text.
//
// A node is written  main_options^corner*words~subtext , the four markers in
// any order, optionally wrapped in middle( ) or bonus( ). Every option lives in
// the one stretch after the first "_" ("1_shift(25;10)nofirst"); the renderer
// (getPresenceNodeHtml in board_front.js) ignores a second one. x is a
// percentage of the node's cell width, rightwards; y of its height, upwards.

const SHIFT = /shift\(([^)]*)\)/;
const MARKER = /[_^*~]/;

const number = (text) => {
  const value = parseFloat(text);
  return Number.isFinite(value) ? value : 0;
};

/** 12.34 -> "12", -0 -> "0". */
const tidy = (value) => String(Math.round(value) || 0);

// The text inside middle( ) or bonus( ), and what is around it.
const unwrap = (effect) => {
  if (!/^(middle|bonus)/.test(effect)) return { before: "", inner: effect, after: "" };
  const open = effect.indexOf("(");
  const close = effect.lastIndexOf(")");
  if (open < 0 || close < open) return null;
  return {
    before: effect.slice(0, open + 1),
    inner: effect.slice(open + 1, close),
    after: effect.slice(close),
  };
};

// Where the options are: [start, end) of the text after the first "_".
const optionsOf = (inner) => {
  const start = inner.indexOf("_");
  if (start < 0) return null;
  const rest = inner.slice(start + 1).search(MARKER);
  return [start + 1, rest < 0 ? inner.length : start + 1 + rest];
};

/** False for nodes _shift cannot move: split( ) uses ";" for its own parts. */
export const canShift = (effect) => {
  const parts = unwrap(effect || "");
  return Boolean(parts) && !parts.inner.trim().startsWith("split(");
};

/** The shift a node's text asks for: {x, y}, zeros if none. */
export const readShift = (effect) => {
  const parts = unwrap(effect || "");
  const range = parts && optionsOf(parts.inner);
  const match = range && SHIFT.exec(parts.inner.slice(...range));
  if (!match) return { x: 0, y: 0 };
  const [x, y] = match[1].split(/[;,]/);
  return { x: number(x), y: number(y) };
};

/** The node's text with its shift set to x, y; no shift at all for 0, 0. */
export const writeShift = (effect, x, y) => {
  const parts = unwrap(effect || "");
  if (!parts || !canShift(effect)) return effect;
  let { inner } = parts;
  const shift = Number(tidy(x)) || Number(tidy(y)) ? `shift(${tidy(x)};${tidy(y)})` : "";
  const range = optionsOf(inner);
  if (range) {
    const options = shift + inner.slice(...range).replace(SHIFT, "");
    // "2_shift(5;5)" with the shift taken away is "2", not "2_".
    const start = options ? range[0] : range[0] - 1;
    inner = inner.slice(0, start) + options + inner.slice(range[1]);
  } else if (shift) {
    // Straight after the node itself, ahead of any ^ * ~ part.
    const marker = inner.search(MARKER);
    const at = marker < 0 ? inner.length : marker;
    inner = `${inner.slice(0, at)}_${shift}${inner.slice(at)}`;
  }
  return parts.before + inner + parts.after;
};
