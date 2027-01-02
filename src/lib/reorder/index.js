// Reordering rows of a form list: by dragging a handle with the mouse, or with
// the up/down arrows that replace the handle on touch screens (arrows.svelte).
//
//   <div use:reorderRow={{ kind: "card", position: i, onMove }}>
//     <div class="my-handle" data-reorder-handle />
//     <ReorderArrows canUp={i > 0} canDown={...} on:up={...} on:down={...} />
//     ...
//   </div>
//   <div use:reorderEnd={{ kind: "card", position: list.length, onMove }}>...</div>
//
// `kind` keeps lists apart: a row only accepts rows of its own kind, so lists
// can be nested (growth actions inside growth groups). `position` is whatever
// the caller needs to find a row again, and comes back in
// onMove(from, to, after): the row at `from` was dropped on the row at `to`,
// in its lower half if `after`. For rows that sit side by side, pass
// `horizontal: true`: then it is the right half, and the line is upright. reorderEnd is a drop target that is not a row
// (the end of a list, or an empty list) and always reports after = false. It
// shows the insert line above itself, or below with `lineBelow: true` for a
// target that sits above its list.
//
// A handle needs its own look, or class="reorder-handle" for the plain one.
// Move buttons a list already had can stay for touch only with
// class="reorder-touch-only" instead of using arrows.svelte.
//
// The row is only draggable while its handle is held, so text in the row's
// inputs can still be selected with the mouse.
import "./reorder.css";

// The drag in progress: { kind, from, node }. A drag never leaves the page, so
// this holds what a drop needs and nothing is read back from the event.
let drag = null;
// The row showing the insert line.
let marked = null;

const clearMark = () => {
  marked?.classList.remove("reorder-before", "reorder-after");
  marked = null;
};

const mark = (node, after) => {
  if (marked !== node) clearMark();
  node.classList.toggle("reorder-before", !after);
  node.classList.toggle("reorder-after", after);
  marked = node;
};

const endDrag = () => {
  if (drag) drag.node.draggable = false;
  drag = null;
  clearMark();
};

// Whether the pointer is in the half of the row that means "after it".
const inSecondHalf = (node, event, horizontal) => {
  const box = node.getBoundingClientRect();
  return horizontal
    ? event.clientX > box.left + box.width / 2
    : event.clientY > box.top + box.height / 2;
};

/** Makes `node` accept drops of its kind. Returns the function that undoes it. */
function acceptDrops(node, getParams, isAfter, lineBelow = isAfter) {
  const accepts = () => drag !== null && drag.kind === getParams().kind;

  const over = (event) => {
    if (!accepts()) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    mark(node, lineBelow(event));
  };
  const leave = (event) => {
    if (marked === node && !node.contains(event.relatedTarget)) clearMark();
  };
  const drop = (event) => {
    if (!accepts()) return;
    event.preventDefault();
    const { from } = drag;
    const after = isAfter(event);
    const { position, onMove } = getParams();
    // The move may rebuild the dragged row, and then no dragend arrives.
    endDrag();
    onMove(from, position, after);
  };

  node.addEventListener("dragenter", over);
  node.addEventListener("dragover", over);
  node.addEventListener("dragleave", leave);
  node.addEventListener("drop", drop);
  return () => {
    node.removeEventListener("dragenter", over);
    node.removeEventListener("dragover", over);
    node.removeEventListener("dragleave", leave);
    node.removeEventListener("drop", drop);
    if (marked === node) clearMark();
  };
}

/** Svelte action for a row that can be moved and dropped on. */
export function reorderRow(node, params) {
  // "" or "horizontal": reorder.css turns the insert line to match.
  node.setAttribute("data-reorder-row", params.horizontal ? "horizontal" : "");

  const release = () => {
    if (!drag) node.draggable = false;
  };
  const press = (event) => {
    const handle = event.target.closest?.("[data-reorder-handle]");
    // A handle of a row nested in this one is not ours.
    if (!handle || handle.closest("[data-reorder-row]") !== node) return;
    node.draggable = true;
    // No mouseup follows a drag; dragend cleans up then.
    window.addEventListener("mouseup", release, { once: true });
  };
  const start = (event) => {
    // Drags of nested rows bubble up to here.
    if (event.target !== node) return;
    drag = { kind: params.kind, from: params.position, node };
    event.dataTransfer.effectAllowed = "move";
    // Firefox starts no drag without data. A type of our own keeps text
    // inputs from taking the drop as text.
    event.dataTransfer.setData("application/x-reorder", params.kind);
  };
  const end = (event) => {
    if (event.target === node) endDrag();
  };

  node.addEventListener("mousedown", press);
  node.addEventListener("dragstart", start);
  node.addEventListener("dragend", end);
  const stopAccepting = acceptDrops(
    node,
    () => params,
    (event) => inSecondHalf(node, event, params.horizontal)
  );

  return {
    update(newParams) {
      params = newParams;
    },
    destroy() {
      node.removeEventListener("mousedown", press);
      node.removeEventListener("dragstart", start);
      node.removeEventListener("dragend", end);
      window.removeEventListener("mouseup", release);
      stopAccepting();
    },
  };
}

/** Svelte action for a drop target that stands for a place in a list. */
export function reorderEnd(node, params) {
  const stopAccepting = acceptDrops(
    node,
    () => params,
    () => false,
    () => Boolean(params.lineBelow)
  );
  return {
    update(newParams) {
      params = newParams;
    },
    destroy: stopAccepting,
  };
}

/**
 * Moves fromList[fromIndex] to sit before what is now toList[toIndex]
 * (toIndex = toList.length for the end), then renumbers the `id`s the lists are
 * keyed by. Returns false when the item is already there.
 */
export function moveItem(fromList, fromIndex, toList, toIndex) {
  const sameList = fromList === toList;
  if (sameList && (toIndex === fromIndex || toIndex === fromIndex + 1)) return false;
  const [item] = fromList.splice(fromIndex, 1);
  toList.splice(sameList && fromIndex < toIndex ? toIndex - 1 : toIndex, 0, item);
  fromList.forEach((entry, i) => (entry.id = i));
  if (!sameList) toList.forEach((entry, i) => (entry.id = i));
  return true;
}
