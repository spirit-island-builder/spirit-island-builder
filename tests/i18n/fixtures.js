// Inputs for the i18n snapshot suite (see run.js).
//
// `languages` is every code IconName carries text for.
//
// `iconNameFixtures` are direct IconName() inputs for cases the growth and
// presence fixtures never reach. An entry is either the `str` argument, or
// [str, iconNum] when the count matters. `npm run testI18n -- --coverage`
// lists the cases of IconName's main switch that nothing here exercises.

export const languages = ["en", "de", "pl", "fr", "zh", "hu", "ar", "ko", "ja"];

export const iconNameFixtures = [
  // presence / energy / plays
  "your-presence",
  "energy(2)",
  "plays(1)",
  "plays(3)",
  "+2",
  "increase-energy(1)",
  "destroyed-presence",
  ["destroyed-presence", 2],

  // one-line actions
  "forget-power-card",
  "make-fast",
  "empower-incarna",
  "defend(2)",
  "defend(2,1)",
  "lose-range(1)",
  "lose-range(1,sun)",
  "damage-1",
  "damage-2",
  "gain-1-time",
  "gain-2-time",
  "discard-card",
  "discard-1-card",
  "discard-2-cards",
  "days-never-were",

  // land types
  "sand",
  "sands",
  "jungle-wetland",
  "jungle-sand",
  "jungle-sands",
  "jungle-mountain",
  "sand-wetland",
  "sands-wetland",
  "sand-jungle",
  "sands-jungle",
  "sand-mountain",
  "sands-mountain",
  "mountain-wetland",
  "mountain-sand",
  "mountain-sands",
  "mountain-jungle",
  "wetland-jungle",
  "wetland-mountain",
  "wetland-sand",
  "wetland-sands",
  "ocean",
  "oceans",
  "inland",
  "coastal",
  "inland-land",
  "coastal-land",

  // vocabulary: every element, card type, token and conjunction, singly and counted
  "sun",
  "moon",
  "fire",
  "air",
  "water",
  "earth",
  "plant",
  "animal",
  "star",
  "any",
  "copy",
  ["fire", 2],
  ["animal", 3],
  "major",
  "minor",
  "unique",
  "explorer",
  "town",
  "city",
  "blight",
  "beast",
  "beasts",
  "wilds",
  "disease",
  "strife",
  "badland",
  "badlands",
  "vitality",
  ["town", 2],
  ["beasts", 2],
  "and",
  "or",
  "at",
  "from",

  // prefixes, split icons and the default path
  "fire/water",
  "town/city",
  "hugefire",
  "incarna",
  "dahan",
  ["dahan", 2],
  "sacred-site",
  "",
];
