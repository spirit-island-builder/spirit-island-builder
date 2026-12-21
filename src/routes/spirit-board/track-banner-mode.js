// How the presence tracks get their banner art. One banner image serves the
// spirit name and both tracks unless one of three options is switched on:
//
//   "path"      Custom Paths: the banner is drawn along chosen links
//               between nodes (see track-banner-links.js)
//   "perTrack"  Different Banners: each track has its own image
//   "combined"  Combined Banner: one image laid over both tracks
//   ""          none of them: the name's banner on both tracks
//
// The options are mutually exclusive. What was entered for the others stays in
// the form, but only the one in use is written to the saved file — the file
// has no attribute for the mode, so a loaded file's mode is worked out from
// what it holds (deriveTrackBannerMode).

/** The mode a board's banner data amounts to, for files and for editor state
 *  saved before the mode existed. */
export function deriveTrackBannerMode(spiritBoard) {
  const art = spiritBoard.nameAndArt;
  if (spiritBoard.presenceTrack.bannerLinks?.length) {
    return "path";
  }
  if (art.combinedBannerPath) {
    return "combined";
  }
  // Paths read from a file are URL objects, so they are compared as text.
  const text = (value) => String(value || "");
  const sameAsName =
    text(art.energyBannerPath) === text(art.bannerPath) &&
    text(art.playsBannerPath) === text(art.bannerPath) &&
    text(art.energyBannerScale) === text(art.playsBannerScale);
  return sameAsName ? "" : "perTrack";
}

export function trackBannerModeOf(spiritBoard) {
  const mode = spiritBoard.nameAndArt.trackBannerMode;
  return typeof mode === "string" ? mode : deriveTrackBannerMode(spiritBoard);
}

/**
 * What the saved file should say about track banners, for the mode in use:
 * `combined`, `energy` and `plays` are {path, scale} (path "" for none), and
 * `links` is the list for banner-links, `curved` whether they are drawn as
 * one smooth curve, and `noEdge` the list for banner-no-edge.
 */
export function trackBannersToSave(spiritBoard) {
  const art = spiritBoard.nameAndArt;
  const mode = trackBannerModeOf(spiritBoard);
  const none = { path: "", scale: "" };
  if (mode === "combined") {
    return {
      combined: {
        path: art.combinedBannerPath,
        scale: art.combinedBannerScaleV,
        scaleH: art.combinedBannerScaleH,
      },
      energy: none,
      plays: none,
      links: [],
      curved: false,
      noEdge: [],
    };
  }
  if (mode === "perTrack") {
    return {
      combined: none,
      energy: { path: art.energyBannerPath, scale: art.energyBannerScale },
      plays: { path: art.playsBannerPath, scale: art.playsBannerScale },
      links: [],
      curved: false,
      noEdge: [],
    };
  }
  const shared = { path: art.bannerPath, scale: art.unifiedBannerScale };
  const links = mode === "path" ? spiritBoard.presenceTrack.bannerLinks || [] : [];
  return {
    combined: none,
    energy: shared,
    plays: shared,
    links,
    curved: links.length > 0 && Boolean(spiritBoard.presenceTrack.bannerCurved),
    noEdge: links.length ? spiritBoard.presenceTrack.bannerNoEdge || [] : [],
  };
}
