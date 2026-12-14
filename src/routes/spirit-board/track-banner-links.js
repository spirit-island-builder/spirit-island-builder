// The links a linked track banner is drawn along: the editor's side of
// <presence-tracks banner-links="e1-e2 e2-e3 e2-p3">. The renderer's side is
// "Linked track banner" in static/template/_global/js/board_front.js.
//
// A link is the string "a-b". An end is e<n> or p<n>: the nth node of the
// energy or card-play track, from 1. Nodes are named by position, so adding or
// removing a node has to rename the links after it: insertedNode() and
// removedNode().

const END = /^[ep][1-9]\d*$/;

const rank = (end) => [end[0] === "e" ? 1 : 2, parseInt(end.slice(1), 10)];

/** One spelling per link, whichever way round it was made. */
export function bannerLink(a, b) {
  const [ra, rb] = [rank(a), rank(b)];
  return ra[0] < rb[0] || (ra[0] === rb[0] && ra[1] <= rb[1]) ? `${a}-${b}` : `${b}-${a}`;
}

const clean = (links) => [
  ...new Set(
    links
      .map((link) => link.split("-"))
      .filter(([a, b, more]) => !more && END.test(a) && END.test(b) && a !== b)
      .map(([a, b]) => bannerLink(a, b))
  ),
];

/** The banner-links attribute -> links. Anything malformed is dropped. */
export function parseBannerLinks(text) {
  return clean((text || "").split(/\s+/).filter(Boolean));
}

export function formatBannerLinks(links) {
  return (links || []).join(" ");
}

/** The links plus a-b, if it is not there already. */
export function addBannerLink(links, a, b) {
  return clean([...links, `${a}-${b}`]);
}

export function removeBannerLink(links, a, b) {
  const link = bannerLink(a, b);
  return links.filter((other) => other !== link);
}

/** Each track in order: what straight banners show. */
export function defaultBannerLinks(energyCount, playsCount) {
  const links = [];
  [
    ["e", energyCount],
    ["p", playsCount],
  ].forEach(([track, count]) => {
    for (let n = 1; n < count; n++) links.push(`${track}${n}-${track}${n + 1}`);
  });
  return links;
}

const renumber = (links, track, change) =>
  links.map((link) =>
    link
      .split("-")
      .map((end) => (end[0] === track ? track + change(parseInt(end.slice(1), 10)) : end))
      .join("-")
  );

/**
 * A node was added to `track` ("e" or "p") and now sits at position `number`.
 * Later nodes move up one; a link that ran across the gap now runs through
 * the new node.
 */
export function insertedNode(links, track, number) {
  let moved = renumber(clean(links || []), track, (n) => (n >= number ? n + 1 : n));
  const across = `${track}${number - 1}-${track}${number + 1}`;
  if (moved.includes(across)) {
    moved = moved.filter((link) => link !== across);
    moved.push(
      `${track}${number - 1}-${track}${number}`,
      `${track}${number}-${track}${number + 1}`
    );
  }
  return clean(moved);
}

/**
 * The node at position `number` of `track` was removed. Its links go, later
 * nodes move down one, and if it sat between exactly two others they are
 * linked to each other.
 */
export function removedNode(links, track, number) {
  const gone = track + number;
  const down = (kept) => renumber(kept, track, (n) => (n > number ? n - 1 : n));
  const neighbours = [];
  const kept = clean(links || []).filter((link) => {
    const [a, b] = link.split("-");
    if (a !== gone && b !== gone) return true;
    neighbours.push(a === gone ? b : a);
    return false;
  });
  const moved = down(kept);
  if (neighbours.length === 2) {
    const [a, b] = down([neighbours.join("-")])[0].split("-");
    if (a !== b) moved.push(bannerLink(a, b));
  }
  return clean(moved);
}
