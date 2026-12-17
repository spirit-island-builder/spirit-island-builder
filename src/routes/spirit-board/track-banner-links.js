// The links a linked track banner is drawn along: the editor's side of
// <presence-tracks banner-links="e1-e2 e2-e3 e2-p3">. The renderer's side is
// "Linked track banner" in static/template/_global/js/board_front.js.
//
// A link is the string "a-b". An end is a track and a node number, from 1:
//
//   e3     third node of the energy track
//   p3     third node of the card-play track
//   a2.3   third node of the second additional track
//
// A track's first node (e1, p1, a2.1), once linked, also gets a run in from
// the left edge of the panel, which is not a link and is not saved. The ones
// the user has broken are: <presence-tracks banner-no-edge="p1 a2.1">.
//
// Nodes are named by position, so adding or removing a node has to rename the
// links after it — insertedNode() and removedNode() — and so does removing an
// additional track: removedAdditionalTrack().

const END = /^(e|p|a[1-9]\d*\.)([1-9]\d*)$/;

/** Whether a node is the first of its track: the ones that reach the edge. */
export const isFirstNode = (end) => END.test(end) && parts(end)[1] === 1;

/** The banner-no-edge attribute -> first nodes. Anything else is dropped. */
export function parseBannerNoEdge(text) {
  return [...new Set((text || "").split(/\s+/).filter(isFirstNode))];
}

/** The track part of a node's name for the nth additional track, from 1. */
export const additionalTrack = (n) => `a${n}.`;

/** "a2.3" -> ["a2.", 3] */
const parts = (end) => {
  const [, track, number] = END.exec(end);
  return [track, parseInt(number, 10)];
};

// energy, card plays, then the additional tracks in order
const trackRank = (track) =>
  track === "e" ? 0 : track === "p" ? 1 : 1 + parseInt(track.slice(1), 10);

/** One spelling per link, whichever way round it was made. */
export function bannerLink(a, b) {
  const [[trackA, numberA], [trackB, numberB]] = [parts(a), parts(b)];
  const [rankA, rankB] = [trackRank(trackA), trackRank(trackB)];
  return rankA < rankB || (rankA === rankB && numberA <= numberB) ? `${a}-${b}` : `${b}-${a}`;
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

/**
 * Each track in order: what straight banners show. `additionalCounts` is how
 * many nodes each additional track has.
 */
export function defaultBannerLinks(energyCount, playsCount, additionalCounts = []) {
  const links = [];
  [
    ["e", energyCount],
    ["p", playsCount],
    ...additionalCounts.map((count, i) => [additionalTrack(i + 1), count]),
  ].forEach(([track, count]) => {
    for (let n = 1; n < count; n++) links.push(`${track}${n}-${track}${n + 1}`);
  });
  return links;
}

const renumber = (links, track, change) =>
  links.map((link) =>
    link
      .split("-")
      .map((end) => {
        const [endTrack, number] = parts(end);
        return endTrack === track ? track + change(number) : end;
      })
      .join("-")
  );

/**
 * A node was added to `track` ("e", "p" or additionalTrack(n)) and now sits at
 * position `number`. Later nodes move up one; a link that ran across the gap
 * now runs through the new node.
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

export function removedAdditionalTrackNoEdge(noEdge, n) {
  return (noEdge || [])
    .filter(isFirstNode)
    .map(parts)
    .filter(([track]) => track !== additionalTrack(n))
    .map(([track, number]) => {
      const t = track[0] === "a" ? parseInt(track.slice(1), 10) : 0;
      return (t > n ? additionalTrack(t - 1) : track) + number;
    });
}

/**
 * The nth additional track (from 1) was removed. Links to its nodes go, and
 * the additional tracks after it are each one earlier. removedAdditionalTrackNoEdge
 * does the same for the banner-no-edge list.
 */
export function removedAdditionalTrack(links, n) {
  const gone = additionalTrack(n);
  return clean(
    clean(links || [])
      .map((link) => link.split("-").map(parts))
      .filter((ends) => ends.every(([track]) => track !== gone))
      .map((ends) =>
        ends
          .map(([track, number]) => {
            const t = track[0] === "a" ? parseInt(track.slice(1), 10) : 0;
            return (t > n ? additionalTrack(t - 1) : track) + number;
          })
          .join("-")
      )
  );
}
