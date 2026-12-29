const iconValues = [
  { label: "air", value: "{air}" },
  { label: "animal", value: "{animal}" },
  { label: "any", value: "{any}" },
  { label: "badlands", value: "{badlands}" },
  { label: "beasts", value: "{beasts}" },
  { label: "blight", value: "{blight}" },
  { label: "bold-close", value: "</b>" },
  { label: "bold-open", value: "<b>" },
  { label: "city", value: "{city}" },
  { label: "custom1", value: "{custom1}" },
  { label: "custom2", value: "{custom2}" },
  { label: "custom3", value: "{custom3}" },
  { label: "custom4", value: "{custom4}" },
  { label: "dahan", value: "{dahan}" },
  { label: "destroyed-presence", value: "{destroyed-presence}" },
  { label: "disease", value: "{disease}" },
  { label: "earth", value: "{earth}" },
  { label: "energy-[#]", value: "{energy-[#]}" },
  { label: "escalation", value: "{escalation}" },
  { label: "explorer", value: "{explorer}" },
  { label: "fast", value: "{fast}" },
  { label: "fear", value: "{fear}" },
  { label: "fire", value: "{fire}" },
  { label: "gain-range-1", value: "{gain-range-1}" },
  { label: "gain-range-2", value: "{gain-range-2}" },
  { label: "gain-range-3", value: "{gain-range-3}" },
  { label: "gain-range-x", value: "{gain-range-x}" },
  { label: "isolate", value: "{isolate}" },
  { label: "italic-close", value: "</i>" },
  { label: "italic-open", value: "<i>" },
  { label: "jungle", value: "{jungle}" },
  { label: "jungle-mountain", value: "{jungle-mountain}" },
  { label: "jungle-presence", value: "{jungle-presence}" },
  { label: "jungle-sand", value: "{jungle-sand}" },
  { label: "jungle-wetland", value: "{jungle-wetland}" },
  { label: "line-break", value: "<br>" },
  { label: "lose-range-1", value: "{lose-range-1}" },
  { label: "lose-range-2", value: "{lose-range-2}" },
  { label: "lose-range-3", value: "{lose-range-3}" },
  { label: "lose-range-x", value: "{lose-range-x}" },
  { label: "major", value: "{major}" },
  { label: "markerminus", value: "{markerminus}" },
  { label: "markerplus", value: "{markerplus}" },
  { label: "minor", value: "{minor}" },
  { label: "moon", value: "{moon}" },
  { label: "mountain", value: "{mountain}" },
  { label: "mountain-jungle", value: "{mountain-jungle}" },
  { label: "mountain-presence", value: "{mountain-presence}" },
  { label: "mountain-sand", value: "{mountain-sand}" },
  { label: "mountain-wetland", value: "{mountain-wetland}" },
  { label: "move-presence-1", value: "{move-presence-1}" },
  { label: "move-presence-2", value: "{move-presence-2}" },
  { label: "move-presence-3", value: "{move-presence-3}" },
  { label: "move-presence-4", value: "{move-presence-4}" },
  { label: "no-own-presence", value: "{no-own-presence}" },
  { label: "no-presence", value: "{no-presence}" },
  { label: "ocean", value: "{ocean}" },
  { label: "or", value: "{or}" },
  { label: "plant", value: "{plant}" },
  { label: "presence", value: "{presence}" },
  { label: "range-[replace_w_icon]", value: "{range-[replace_w_icon]}" },
  { label: "range-0", value: "{range-0}" },
  { label: "range-1", value: "{range-1}" },
  { label: "range-2", value: "{range-2}" },
  { label: "range-3", value: "{range-3}" },
  { label: "range-4", value: "{range-4}" },
  { label: "range-X", value: "{range-X}" },
  { label: "sacred-site", value: "{sacred-site}" },
  { label: "sand", value: "{sand}" },
  { label: "sand-jungle", value: "{sand-jungle}" },
  { label: "sand-mountain", value: "{sand-mountain}" },
  { label: "sand-presence", value: "{sand-presence}" },
  { label: "sand-wetland", value: "{sand-wetland}" },
  { label: "slow", value: "{slow}" },
  {
    label: "special-presence-track",
    value: "<special-rules-track values='5,7,8,10,11,12,13'></special-rules-track>",
  },
  { label: "spirit", value: "{spirit}" },
  { label: "star", value: "{star}" },
  { label: "strife", value: "{strife}" },
  { label: "sun", value: "{sun}" },
  {
    label: "table",
    value:
      "<table><tbody><tr><td>row1cell1</td><td>row1cell2</td></tr><tr><td>row2cell1</td><td>row2cell2</td></tr></tbody></table>",
  },
  { label: "table-cell", value: "<td>cell</td>" },
  { label: "table-row", value: "<tr><td>Content</td></tr>" },
  { label: "terror-1", value: "{terror-1}" },
  { label: "terror-2", value: "{terror-2}" },
  { label: "terror-3", value: "{terror-3}" },
  { label: "town", value: "{town}" },
  { label: "vitality", value: "{vitality}" },
  { label: "water", value: "{water}" },
  { label: "wetland", value: "{wetland}" },
  { label: "wetland-presence", value: "{wetland-presence}" },
  { label: "wilds", value: "{wilds}" },
];

export const iconValuesSorted = iconValues.sort((a, b) => {
  return a.label.localeCompare(b.label);
});

const growthValues = [
  {
    label: "add-presence",
    value: "add-presence()",
    detail: [
      "add-presence(x) : At range x, add a Presence. x can be a number, 'any', or any element (scaling range)",
      "add-presence(x,y) : At range x, add a Presence to a land with y conditions. y can be terrains, tokens, invaders, invader pieces, dahan, blight, etc.",
      "add-presence(x,y,z,...,and/or) : At range x, add a Presence with multiple conditions y, z, etc, the last parameter must be 'or' or 'and'.",
      "add-presence(x,token,y,and/or) : At range x, add a Presence and/or a token y (beasts, disease, etc). Use add-token if only adding tokens.",
      "add-presence(x,token,y,and/or,z,...) : As above, but only to a land meeting conditions z, etc. ie. add-presence(any,token,beasts,or,ocean) is 'Add a Presence or a Beasts to any Ocean'.",
      "add-presence(x,relative,y) : At range x relative to y, add a Presence.",
      "add-presence(x,relative,y,z,...) : As above, but only to a land meeting conditions z, etc. ie. add-presence(1,relative,sacred-site,jungle) is 'Add a Presence to Jungle from Sacred Site'.",
      "add-presence(x,text,*your_text_here*) : At range x, add a Presence with text 'Add a Presence *your_text*'. No icon.",
      "add-presence(x,text,*your_text_here*,y,...) : At range x, add a Presence with text 'Add a Presence *your_text*'. The growth icon will be y and any number of additional icons separated by commas",
    ],
  },
  {
    label: "add-token",
    value: "add-token()",
    detail: [
      "add-token(x,y) : At range x, add token type y",
      "add-token(x,y,z) : At range x, add z tokens of y type",
      "add-token(x,y,z,...,and/or) : At range x, add tokens of type y, z, and/or more. The last parameter must be 'or' or 'and'.",
      "add-token(x,y,z) : At range x, add token of type y to land with condition z (such as terrain or other token presence)",
    ],
  },
  {
    label: "blank",
    value: "blank()",
    detail: [
      "blank() : Creates a blank space. Default is 75px",
      "blank(x) : Creates a blank space roughly x px wide.",
    ],
  },
  {
    label: "conditional",
    value: "conditional()",
    detail: [
      "conditional(x,y,*your_text*) : Icon x, then ?=, then icon y. x and y are icon names; full-size growth icons like gain-power-card keep their normal size. The text is required.",
    ],
  },
  {
    label: "custom",
    value: "custom()",
    detail: [
      "custom(*your_text*) : A custom growth option with the image !!!",
      "custom(*your_text*,x,...) : A custom growth option with the x icon of your choice (ie. town, dahan, element, etc). Can use more than 1 icon and they will appear in a row.",
      "custom(*your_text*,text,x) : A custom growth option with the your custom text x in place of an icon.",
    ],
  },
  {
    label: "damage",
    value: "damage()",
    detail: [
      "damage(x,y) : At range x, deal y Damage",
      "damage(x,y) : When y is an icon (element, token, etc.), 1 Damage per y in a Land, at range x",
    ],
  },
  {
    label: "custom-wide",
    value: "custom-wide()",
    detail: [
      "custom-wide(*your_text*,x,...) : Same as custom(), with a wider space for the icons.",
    ],
  },
  { label: "damage-1", value: "damage-1", detail: [] },
  { label: "damage-2", value: "damage-2", detail: [] },
  { label: "days-never-were", value: "days-never-were", detail: [] },
  {
    label: "defend",
    value: "defend()",
    detail: [
      "defend(x) : Defend x in one of your Lands",
      "defend(x,y) : Defend x at range y (in a presence track, write defend(x;y))",
    ],
  },
  {
    label: "destroy-presence",
    value: "destroy-presence()",
    detail: ["destroy-presence(x) : Destroy x of your Presence"],
  },
  {
    label: "discard",
    value: "discard()",
    detail: [
      "discard(x) : Discard a card with element x (as seen on Ember-Eyed)",
      "discard-cards : As seen on Downpour",
      "discard-card : ",
    ],
  },
  { label: "discard-card", value: "discard-card", detail: [] },
  { label: "discard-cards", value: "discard-cards", detail: [] },
  {
    label: "element-marker",
    value: "element-marker()",
    detail: [
      "element-marker : Prepare 1 element marker",
      "element-marker(x) : If x is positive, Prepare x Element Markers",
      "element-marker(-x) : If x is negative, Discard x Element Markers",
    ],
  },
  {
    label: "energy-per-play",
    value: "energy-per-play",
    detail: ["energy-per-play : Gain 1 Energy per Card Play."],
  },
  {
    label: "fear",
    value: "fear()",
    detail: [
      "fear(x) : Gain x Fear",
      "fear(x) : Gain 1 Fear per Element x",
      "fear(x,y) : Gain x Fear plus 1 Fear per Element y",
      "fear(text,_your_text_here_) : Gain 1 Fear per condition of your choosing. Icon will be a !!!.",
      "fear(x,text,_your_text_here_) : Gain x Fear plus 1 Fear per condition of your choosing. Icon will be a !!!.",
    ],
  },
  {
    label: "forget-power-card",
    value: "forget-power-card",
    detail: ["forget-power-card() : Forget a Power Card"],
  },
  { label: "gain-card-pay-2", value: "gain-card-pay-2", detail: [] },
  {
    label: "gain-card-play",
    value: "gain-card-play()",
    detail: ["gain-card-play() : Gain +1 Card Play", "gain-card-play(x) : Gain +x Card Plays"],
  },
  { label: "gain-1-time", value: "gain-1-time", detail: [] },
  { label: "gain-2-time", value: "gain-2-time", detail: [] },
  {
    label: "gain-element",
    value: "gain-element()",
    detail: [
      "gain-element(x) : Gain Element x, which can be any of the elements or 'any' or 'star'",
      "gain-element(x,y) : If y is a number, gain y of x Element",
      "gain-element(x,y,...) : If y is an element, gain x or y (or z) Elements",
      "gain-element(x,y,z,...,*and*) : Gain elements x, y, and z (or more). The last option must 'and'",
    ],
  },
  {
    label: "gain-energy",
    value: "gain-energy()",
    detail: [
      "gain-energy(x) : Gain x Energy. x is a number.",
      "gain-energy(x) : Gain 1 Energy per Entity x (such as Elements, Sacred Sites, etc)",
      "gain-energy(x,y) : Gain x Energy plus 1 Energy per Entity y",
      "gain-energy(x,y,z) : Gain x Energy plus z Energy per Entity y",
      "gain-energy(x,text,*your_text*) : Gain x Energy plus 1 Energy per condition of your choosing. Icon will be a !!!.",
      "gain-energy(x,text,*your_text*,y) : Gain x Energy plus 1 Energy per condition of your choosing. Icon will be y.",
      "gain-energy(text,*your_text*) : Gain 1 Energy per condition of your choosing. Icon will be a !!!.",
      "gain-energy(text,*your_text*,y) : If y is Entity, gain 1 Energy per Entity w/ your custom text. If y is number, gain y Energy per !!! w/ your custom text.",
      "gain-energy(text,*your_text*,y,z) : Gain z Energy per Entity y of your choosing.",
    ],
  },
  {
    label: "gain-power-card",
    value: "gain-power-card()",
    detail: [
      "gain-power-card() : Gain a Power Card",
      "gain-power-card(x) : Gain x Power Card. x is minor, major, or something else (icon appears in top left). It can also be blank",
      "gain-power-card(x,y) : Gain x Power Card with y condition. y is text to follow 'Gain x Power Card y'. x can be blank",
      "gain-power-card(x,y,z) : Gain x Power Card with y condition. z is an icon that appears in the top right of the Power Card",
    ],
  },
  {
    label: "gain-range",
    value: "gain-range()",
    detail: [
      "gain-range(x) : Gain +x range for Powers this turn",
      "gain-range(x,y) : Gain +x range for y effects (powers, power cards, innate powers, everything) this turn",
    ],
  },
  {
    label: "gather",
    value: "gather()",
    detail: [
      "gather(x) : Gather entity x (dahan, beasts, presence, etc) into 1 of your lands.  For 'or', x may be entity/entity.",
      "gather(x,y) : If y is a condition (terrain, sacred site, beasts, etc), Gather entity x into 1 of your lands with y condition.  For 'or', x may be entity/entity.",
      "gather(x,y) : If y is a number, Gather y of entity x into 1 of your lands.",
      "gather(x,y,z) : Gather z of entity x into lands of condition y.  For 'or', x may be entity/entity. y can be terrain types, sacred site, token types, etc. z can be a numeral or 'each' (or another word at your own risk).",
      "gather(x,y,z) : If z is a word ('each'), Gather x into z lands of condition y. For 'or', x may be entity/entity.",
      "gather(x,y) : At range x, Gather entity y (dahan, beasts, presence, etc) into a land.  For 'or', y may be entity/entity.",
      "gather(x,y,z) : At range x, Gather entity y into a land with condition z. For 'or', y may be entity/entity.",
      "gather(x,y,z) : At range x, Gather numeral z of entity y into a land.",
      "gather(x,y,z,w) : At range x, Gather numeral w of entity y into a land with condition w.",
    ],
  },
  { label: "ignore-range", value: "ignore-range()", detail: [] },
  {
    label: "incarna",
    value: "incarna()",
    detail: [
      "incarna(add-move,x) or incarna(add-move,x,y) : Adds an Incarna. x is an icon (usually presence). y is the incarna icon",
      "incarna(move,x) or incarna(move,x,y) : Moves an Incarna. x is the range & can be a number or 'any'. y is the incarna icon",
      "incarna(empower) : Empowers Incarna",
      "incarna(replace,x,y) : Replaces icon x with incarna. y is the incarna icon",
      "incarna(add-token,x,y) : Adds token/icon x at incarna. y is the incarna icon",
    ],
  },
  {
    label: "isolate",
    value: "isolate()",
    detail: ["isolate() : Isolate one of your Lands", "isolate(x) : At range x, Isolate a land"],
  },
  {
    label: "lose-range",
    value: "lose-range()",
    detail: [
      "lose-range(x) : Lose -x range for Powers this turn",
      "lose-range(x,y) : Lose -x range for y effects (powers, power cards, innate powers, everything) this turn",
    ],
  },
  {
    label: "make-fast",
    value: "make-fast",
    detail: ["make-fast : One of your Powers may be Fast"],
  },
  {
    label: "move-presence",
    value: "move-presence()",
    detail: [
      "move-presence(x) : Move a Presence up to x range. x is a number or element (scaling)",
      "move-presence(x,y) : Move y Presence up to x range together",
      "move-presence(x,y) : Move Presence and token y up to x range. y is a number",
    ],
  },
  {
    label: "or",
    value: "or()",
    // Its arguments are growth actions themselves, completed like the field is.
    holdsValues: true,
    detail: ["or(x,y) : x and y are growth options (like the ones above)"],
  },
  {
    label: "presence-node",
    value: "presence-node()",
    detail: [
      "presence-node(x) : x uses the Presence Track options (see the Presence Tracks section), so 2, moon, reclaim-one, and star^energy(1) all work.",
    ],
  },
  {
    label: "presence-track",
    value: "presence-track()",
    detail: [
      "presence-track(x,y,z,...) : A row of presence track nodes in one growth cell. Each of x, y, z is a presence-node input, comma separated like a real track's nodes.",
    ],
  },
  {
    label: "push",
    value: "push()",
    detail: [
      "push(x) : Push entity x (dahan, beasts, presence, etc) from 1 of your lands. For 'or', x may be entity/entity.",
      "push(x,y) : If y is a condition (terrain, sacred site, beasts, etc), Push entity x from 1 of your lands with y condition.  For 'or', x may be entity/entity.",
      "push(x,y) : If y is a number, Push y of entity x from 1 of your lands.",
      "push(x,y,z) : Push z of entity x from lands of condition y. For 'or', x may be entity/entity. y can be terrain types, sacred site, token types, etc. z can be a numeral or 'each' (or another word at your own risk).",
      "push(x,y,z) : If z is a word ('each'), Push x from z lands of condition y.  For 'or', x may be entity/entity.",
      "push(x,y) : At range x, Push entity y (dahan, beasts, presence, etc) from a land.  For 'or', y may be entity/entity.",
      "push(x,y,z) : At range x, Push entity y from a land with condition z. For 'or', y may be entity/entity.",
      "push(x,y,z) : At range x, Push numeral z of entity y from a land.",
      "push(x,y,z,w) : At range x, Push numeral z of entity y from a land with condition w.",
    ],
  },
  {
    label: "reclaim",
    value: "reclaim()",
    detail: [
      "reclaim(x) : x can be all, one, half, or custom",
      "reclaim(x) : x is a number",
      "reclaim(x,y) : Reclaim x (all or one) cards with element y",
      "reclaim(custom,_your custom reclaim text_) : Custom reclaim text with a unique icon.",
    ],
  },
  {
    label: "replace",
    value: "replace()",
    detail: [
      "replace(x,y) : In your land, Replace entity x with entity y. Entity can be presence or other things too.",
      "replace(x,y,z) : At range x, Replace entity y with entity z.",
    ],
  },
  {
    label: "then",
    value: "then()",
    holdsValues: true,
    detail: ["then(x,y) : x and y are growth options; the second follows the first"],
  },
  {
    label: "take-power-card",
    value: "take-power-card()",
    detail: [
      "take-power-card() : Take a Power Card",
      "take-power-card(x) : Take x Power Card. x is minor, major, or something else (icon appears in top left)",
      "take-power-card(x,y) : Take x Power Card with y condition. y is text to follow 'Take x Power Card'",
      "take-power-card(x,y,z) : Take x Power Card with y condition. z is an icon that appears in the top right of the Power Card",
    ],
  },
];

export const growthValuesSorted = growthValues.sort((a, b) => {
  return a.label.localeCompare(b.label);
});

// Presence track nodes. Unlike the lists above these are not sorted: they are
// in the order they should be offered, most used first, so that "r" leads with
// reclaim-one and not reclaim-all. See presenceNodeSource in ./sources.js for
// where each list is offered.
//
// Kept in step by hand with getPresenceNodeHtml and getPresenceNodeInnerHTML in
// static/template/_global/js/board_front.js, which decide what a node accepts.

const named = (labels) => labels.map((label) => ({ label, value: label }));

const elementNames = ["sun", "moon", "fire", "air", "water", "earth", "plant", "animal"];

// Icons that go inside a node's brackets: push(town;city), token(beasts), ...
const presenceNodeIcons = named([
  ...elementNames,
  "any",
  "star",
  "explorer",
  "town",
  "city",
  "dahan",
  "blight",
  "presence",
  "incarna",
  "beasts",
  "wilds",
  "disease",
  "strife",
  "badlands",
  "vitality",
  "minor",
  "major",
  "custom1",
  "custom2",
  "custom3",
  "custom4",
]);

const presenceNodes = [
  ...named([...elementNames, "any", "star"]),
  { label: "reclaim-one", value: "reclaim-one", note: "Reclaim One" },
  { label: "reclaim-all", value: "reclaim-all", note: "Reclaim Cards" },
  { label: "reclaim-half", value: "reclaim-half", note: "Reclaim Half, round up" },
  { label: "reclaim-none", value: "reclaim-none", note: "Reclaim None" },
  {
    label: "energy",
    value: "energy()",
    detail: [
      "energy(x) : x Energy/Turn. A bare number does the same on the Energy track; this works on any track.",
      "energy(+x) : +x Energy. Just +x works too.",
    ],
  },
  {
    label: "plays",
    value: "plays()",
    detail: [
      "plays(x) : x Card Plays. A bare number does the same on the Plays track; this works on any track.",
      "plays(+x) : +x Card Plays, same as gain-card-play(x).",
    ],
  },
  {
    label: "gain-card-play",
    value: "gain-card-play",
    note: "+1 Card Play",
    detail: ["gain-card-play(x) : +x Card Plays. Without brackets, +1."],
  },
  {
    label: "move-presence",
    value: "move-presence()",
    detail: ["move-presence(x) : Move a Presence up to x range."],
  },
  {
    label: "gain-range",
    value: "gain-range()",
    detail: [
      "gain-range(x) : +x Range.",
      "gain-range(x;y) : +x Range on y. y is 'everything' or your own text.",
    ],
  },
  { label: "markerplus", value: "markerplus", note: "Prepare an Element Marker" },
  { label: "markerminus", value: "markerminus", note: "Discard an Element Marker" },
  {
    label: "gain-power-card",
    value: "gain-power-card",
    note: "Gain a Power Card",
    detail: ["gain-power-card(x) : Gain an x Power Card. x is minor, major or another icon."],
  },
  {
    label: "take-power-card",
    value: "take-power-card",
    note: "Take a Power Card",
    detail: ["take-power-card(x) : Take an x Power Card. x is minor, major or another icon."],
  },
  { label: "forget-power-card", value: "forget-power-card", note: "Forget a Power Card" },
  { label: "gain-card-pay-2", value: "gain-card-pay-2", note: "Pay 2 Energy to gain a Power Card" },
  {
    label: "push",
    value: "push()",
    detail: [
      "push(x) : Push x (dahan, town, beasts, ...) from one of your Lands.",
      "push(x;y) : Push x or y.",
      "push(incarna) : Push your Incarna. push(incarna;x) uses icon x for it.",
    ],
  },
  {
    label: "gather",
    value: "gather()",
    detail: ["gather(x) : Gather x (dahan, town, beasts, ...) into one of your Lands."],
  },
  {
    label: "token",
    value: "token()",
    detail: [
      "token(x) : Add token x (beasts, wilds, strife, ...) in one of your Lands.",
      "token(x;y) : At range x, add token y.",
    ],
  },
  {
    label: "damage",
    value: "damage()",
    detail: ["damage(x) : x Damage in one of your Lands.", "damage(x;y) : At range x, y Damage."],
  },
  {
    label: "defend",
    value: "defend()",
    detail: ["defend(x) : Defend x in one of your Lands.", "defend(x;y) : Defend x at range y."],
  },
  {
    label: "elements",
    value: "elements()",
    detail: ["elements(x;y) : Element x or element y."],
    args: named([...elementNames, "any", "star"]),
  },
  { label: "isolate", value: "isolate", note: "Isolate one of your Lands" },
  {
    label: "incarna",
    value: "incarna()",
    detail: [
      "incarna(empower) : Empower your Incarna.",
      "incarna(add-move;x) : Add or move your Incarna to a Land with x (presence if left out).",
      "incarna(add-move;x;y) : As above, with y as the Incarna icon.",
    ],
    args: named(["empower", "add-move"]),
  },
  {
    label: "custom",
    value: "custom()",
    freeTextFirstArgument: true,
    detail: [
      "custom(your text) : A node with your text under it and nothing in it.",
      "custom(your text;x;...) : As above, with icon x in it. More icons go in a row.",
      "custom(your text;{x}/{y}) : Icons written out, to put text or symbols between them.",
    ],
  },
  { label: "custom1", value: "custom1", note: "Your custom icon 1" },
  { label: "custom2", value: "custom2", note: "Your custom icon 2" },
  { label: "custom3", value: "custom3", note: "Your custom icon 3" },
  { label: "custom4", value: "custom4", note: "Your custom icon 4" },
  { label: "blank", value: "blank", note: "An empty space, no ring" },
  {
    label: "middle",
    value: "middle()",
    detail: [
      "middle(x) : Energy track only. Puts node x between the Energy and Plays tracks. x is any node, so middle(2+fire) works.",
    ],
  },
  {
    label: "bonus",
    value: "bonus()",
    detail: ["bonus(x) : Energy track only. As middle(x), marked as a bonus node."],
  },
  {
    label: "split",
    value: "split()",
    detail: ["split(x;y) : A split path: nodes x and y share the space."],
  },
];

// After "^": the icon behind the node.
const presenceNodeDeepLayers = [
  ...presenceNodeIcons,
  { label: "energy", value: "energy()", note: "an Energy amount" },
  { label: "pay", value: "pay()", note: "an Energy cost: 'Pay x Energy to ...'" },
];

// After "_": the node's background. Several may follow one "_".
const presenceNodeBackgrounds = [
  { label: "energy", value: "energy", note: "Energy plate behind the node" },
  { label: "shadow", value: "shadow", note: "shadow behind the node" },
  { label: "none", value: "none", note: "no plate or shadow" },
  { label: "first", value: "first", note: "draw as a track's starting node" },
  { label: "nofirst", value: "nofirst", note: "do not draw as a starting node" },
  { label: "shift", value: "shift()", note: "shift(x;y): move the node, in % of its size" },
];

// After "~": which side of the node its text goes on.
const presenceNodeSubtextSides = [
  { label: "top", value: "top", note: "text above the node" },
  { label: "left", value: "left", note: "text left of the node" },
  { label: "right", value: "right", note: "text right of the node" },
];

export const presenceNodeValues = {
  nodes: presenceNodes,
  icons: presenceNodeIcons,
  deepLayers: presenceNodeDeepLayers,
  backgrounds: presenceNodeBackgrounds,
  subtextSides: presenceNodeSubtextSides,
};
