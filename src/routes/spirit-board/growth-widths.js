// Growth cell widths set by hand.
//
// State: spiritBoard.growth.cellWidths is null (automatic), or
//   { rows: [[140, 95.5], [180]], madeFor: "<signature>" }
// with one list of px widths per growth row as the preview laid them out.
// Saved as <growth cell-widths="140,95.5;180">; the renderer applies them after
// all of its own growth sizing (applyGrowthCellWidths in board_front.js).
//
// The widths only make sense for the growth options they were tuned on, so
// `madeFor` records those. Once the options differ, the widths are unlocked:
// not rendered and not saved. Undoing the change brings them back, until the
// user dismisses the message about it, which discards them.

/** Everything in the form that decides how wide growth cells are. */
export const growthSignature = (spiritBoard) =>
  JSON.stringify([
    // Captions are translated, so their lengths change with the language.
    spiritBoard.nameAndArt.language || "en",
    Boolean(spiritBoard.nameAndArt.starlight),
    Boolean(spiritBoard.nameAndArt.rumu),
    spiritBoard.growth.growthSets.map((set) =>
      set.growthGroups.map((group) => [
        group.hasCost ? group.cost : "",
        // Only a title on the left takes up room in the row.
        Boolean(group.hasTitle && group.title && group.hasTitleLeft),
        Boolean(group.newRow),
        group.growthActions.map((action) => action.effect),
      ])
    ),
  ]);

/** "auto" | "locked" (in use) | "unlocked" (set, but for other options). */
export const cellWidthsStatus = (spiritBoard) => {
  const { cellWidths } = spiritBoard.growth;
  if (!cellWidths) return "auto";
  return cellWidths.madeFor === growthSignature(spiritBoard) ? "locked" : "unlocked";
};

/** The cell-widths attribute to save, or "" for none. */
export const cellWidthsToSave = (spiritBoard) =>
  cellWidthsStatus(spiritBoard) === "locked"
    ? spiritBoard.growth.cellWidths.rows.map((row) => row.join(",")).join(";")
    : "";

/** The state for a cell-widths attribute, once the rest of the file is read. */
export const parseCellWidths = (attribute, spiritBoard) => {
  if (!attribute) return null;
  const rows = attribute.split(";").map((row) => row.split(",").map(Number));
  if (!rows.every((row) => row.every((width) => width > 0))) return null;
  return { rows, madeFor: growthSignature(spiritBoard) };
};
