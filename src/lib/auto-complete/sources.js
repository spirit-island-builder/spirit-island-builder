// Completion sources for the AutoComplete component.
//
// A source is a pure function: given the text of a field and where the caret
// is, it says what could be completed there.
//
//   source(text, caret, { force }) => null | {
//     start, end   the part of the text an accepted item replaces
//     query        what has been typed of it so far
//     items        candidates, each { label, value, note?, matchStart, matchLength }
//     trigger      true when the user asked for the list (typed "{", "_", ...),
//                  so the first item may be preselected before anything is typed
//     help         lines of syntax help for the function the caret is inside
//   }
//
// `force` is set when the user asks for the list outright (arrow down in a
// closed field): the source then offers everything that fits the position.
//
// Nothing here remembers anything between calls. The term being completed is
// worked out from the text every time, so pasting, deleting, undoing or
// clicking elsewhere in the field cannot leave the list out of step with it.
//
// tests/autocomplete/run.js covers this file: `npm run testAutocomplete`.

/**
 * The candidates whose label matches what was typed: those that start with it
 * first, then (from three characters on) those that only contain it. Case is
 * ignored. An empty query matches everything.
 */
export function matchItems(values, query) {
  if (!query) {
    return values.map((item) => ({ ...item, matchStart: 0, matchLength: 0 }));
  }
  const wanted = query.toLowerCase();
  const starting = [];
  const containing = [];
  values.forEach((item) => {
    const at = item.label.toLowerCase().indexOf(wanted);
    if (at === 0) {
      starting.push({ ...item, matchStart: 0, matchLength: wanted.length });
    } else if (at > 0 && wanted.length >= 3) {
      containing.push({ ...item, matchStart: at, matchLength: wanted.length });
    }
  });
  return starting.concat(containing);
}

/** True when what was typed already is one of the candidates, in full. */
export function isExactMatch(items, query) {
  return items.some((item) => item.label === query || item.value === query);
}

/**
 * The function calls the position is inside, innermost first:
 * "or(gain-energy(2,|" gives gain-energy, then or.
 */
export function enclosingCalls(text, position) {
  const calls = [];
  let depth = 0;
  for (let i = position - 1; i >= 0; i--) {
    const character = text[i];
    if (character === ")") {
      depth++;
    } else if (character === "(") {
      if (depth > 0) {
        depth--;
      } else {
        const name = /[A-Za-z][A-Za-z0-9-]*$/.exec(text.slice(0, i));
        calls.push({ name: name ? name[0] : "", open: i });
      }
    }
  }
  return calls;
}

// Syntax help for the nearest enclosing function that has any. A caret right
// after the closing bracket at the end of the field still counts as inside:
// that is where it sits after the last argument is typed, and where select-all
// leaves it when the field is focused.
function helpAt(values, text, position) {
  const inside = position === text.length && text.endsWith(")") ? position - 1 : position;
  for (const call of enclosingCalls(text, inside)) {
    const known = values.find((item) => item.label === call.name);
    if (known?.detail?.length) {
      return known.detail;
    }
  }
  return [];
}

/**
 * Icons and markup inside free text: "{" starts a term, which ends at a space
 * or "}". Accepting an item replaces the "{" as well, because the values carry
 * their own brackets (and some are HTML tags with none).
 */
export function iconSource(values, { startCharacter = "{", endCharacters = ["}", " "] } = {}) {
  return (text, caret) => {
    let start = caret - 1;
    for (; start >= 0; start--) {
      const character = text[start];
      if (character === startCharacter) {
        break;
      }
      if (endCharacters.includes(character) || /\s/.test(character)) {
        return null;
      }
    }
    if (start < 0) {
      return null;
    }
    // Editing a term that is already closed ("{fi|re}") replaces all of it.
    // Otherwise only what was typed goes: a "{" put in front of a word must
    // not swallow the word.
    let end = caret;
    let ahead = caret;
    while (ahead < text.length && /[A-Za-z0-9#[\]_-]/.test(text[ahead])) {
      ahead++;
    }
    if (startCharacter === "{" && text[ahead] === "}") {
      end = ahead + 1;
    }
    const query = text.slice(start + 1, caret);
    return { start, end, query, items: matchItems(values, query), trigger: true, help: [] };
  };
}

/**
 * A field that holds one value from a list (a growth action). The whole field
 * is the term. Items with a `detail` list show it as help while the caret is
 * inside their brackets.
 *
 * Items marked `holdsValues` take values from the same list as arguments
 * (or(), then()). Inside their brackets each argument is a term of its own,
 * offered in full as soon as it is started, as the empty field is. Inside any
 * other brackets nothing is offered.
 */
export function fieldSource(values) {
  return (text, caret) => {
    const help = helpAt(values, text, caret);
    const call = enclosingCalls(text, caret)[0];
    if (!call) {
      const items = matchItems(values, text);
      return { start: 0, end: text.length, query: text, items, trigger: false, help };
    }

    // The argument the caret is in: back to the comma that starts it (commas
    // inside an earlier argument's own brackets do not count), forward to
    // whatever ends its name.
    let start = caret;
    for (let depth = 0; start > call.open + 1; start--) {
      const character = text[start - 1];
      if (character === ")") {
        depth++;
      } else if (character === "(") {
        depth--;
      } else if (character === "," && depth === 0) {
        break;
      }
    }
    while (start < caret && text[start] === " ") {
      start++;
    }
    let end = caret;
    while (end < text.length && !"(,)".includes(text[end])) {
      end++;
    }
    const query = text.slice(start, caret);
    const holdsValues = values.find((item) => item.label === call.name)?.holdsValues;
    const items = holdsValues ? matchItems(values, query) : [];
    return { start, end, query, items, trigger: false, help };
  };
}

/**
 * A presence track node: options joined with "+", arguments in brackets
 * separated by ";", then modifiers ("^" icon behind the node, "_" node
 * background, "~" subtext side, "*" replacement subtext).
 *
 * What is offered depends on where the caret is:
 *   after "~"                    the subtext sides
 *   after "_"                    the node backgrounds
 *   after "^"                    icons, energy() and pay()
 *   inside a node's brackets     that node's own `args`, or icons
 *   after "*", or in the text    nothing, it is free text
 *   of custom()
 *   anywhere else                the nodes
 *
 * Numbers are never completed: most nodes are a bare numeral, and the list
 * stays out of the way of typing those.
 */
export function presenceNodeSource({ nodes, icons, deepLayers, backgrounds, subtextSides }) {
  const DELIMITERS = "+(;,)^_~*";
  // These hold nodes, not arguments.
  const WRAPPERS = new Set(["middle", "bonus", "split"]);

  return (text, caret, { force = false } = {}) => {
    const help = helpAt(nodes, text, caret);

    let start = caret;
    while (start > 0 && !DELIMITERS.includes(text[start - 1])) {
      start--;
    }
    const delimiter = start > 0 ? text[start - 1] : "";
    while (start < caret && text[start] === " ") {
      start++;
    }
    const query = text.slice(start, caret);
    let end = caret;
    while (end < text.length && !DELIMITERS.includes(text[end])) {
      end++;
    }
    const nothing = { start, end, query, items: [], trigger: false, help };

    // "*" starts replacement subtext, which runs to the next modifier.
    const lastModifier = Math.max(
      ...["*", "^", "_", "~"].map((modifier) => text.lastIndexOf(modifier, caret - 1))
    );
    if (lastModifier >= 0 && text[lastModifier] === "*") {
      return nothing;
    }

    let candidates = nodes;
    let trigger = false;
    if (delimiter === "~") {
      candidates = subtextSides;
      trigger = true;
    } else if (delimiter === "_") {
      candidates = backgrounds;
      trigger = true;
    } else if (delimiter === "^") {
      candidates = deepLayers;
      trigger = true;
    } else {
      const call = enclosingCalls(text, start)[0];
      if (call && !WRAPPERS.has(call.name)) {
        const node = nodes.find((item) => item.label === call.name);
        const isFirstArgument = !/[;,]/.test(text.slice(call.open, start));
        if (node?.freeTextFirstArgument && isFirstArgument) {
          return nothing;
        }
        candidates = node?.args ?? icons;
        // A node that lists its own arguments offers them as soon as its
        // brackets open: there are only a few, and they are not guessable.
        trigger = Boolean(node?.args) && isFirstArgument;
      }
    }

    if (!query && !trigger && !force) {
      return nothing;
    }
    if (query && !isNaN(query)) {
      return nothing;
    }
    return { start, end, query, items: matchItems(candidates, query), trigger, help };
  };
}

/**
 * The text and caret after an item is accepted. Values that end in "()" leave
 * the caret between the brackets, and reuse brackets that are already there
 * ("mov|(2)" becomes "move-presence(2)", not "move-presence()(2)").
 */
export function applyItem(text, { start, end }, item) {
  let insert = item.value;
  let caret = start + insert.length;
  if (insert.endsWith("()")) {
    if (text[end] === "(") {
      insert = insert.slice(0, -2);
      caret = start + insert.length + 1;
    } else {
      caret--;
    }
  }
  return { text: text.slice(0, start) + insert + text.slice(end), caret };
}
