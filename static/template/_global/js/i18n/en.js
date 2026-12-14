// English text for the inner-page renderers. See README.md in this folder.
//
// messages: whole sentences. {name} marks a slot the renderer fills in; keep
//   every slot the English message has, in whatever order reads naturally.
// terms: single words and names, looked up by key.
/* global SIB_I18N */

SIB_I18N.en = {
  messages: {
    // growth action modifiers: {action} is the text of the action being repeated
    "growth.repeat": "x{repeat}: {action}",
    "growth.payEnergyToRepeat": "You may pay {cost} Energy to {action}",
    // vocabulary
    "vocab.energy": "Energy",
    "vocab.turn": "Turn",
    "vocab.cardPlay": "Card Play",
    "vocab.cardPlays": "Card Plays",
    "vocab.cost": "Cost",

    // presenceNode
    "presenceNode.payEnergyTo": "Pay {valueNum} Energy to {subText}",

    // presence
    "presence.presence": "Presence",

    // your-presence
    "yourPresence.yourPresence": "Your Presence",

    // incarna
    "incarna.empowerIncarna": "Empower Incarna",
    "incarna.addMoveIncarnaToLandWith": "Add/Move Incarna to Land with {iconTxt}",
    "incarna.addMoveIncarnaToLandWithPresence": "Add/Move Incarna to Land with Presence",
    "incarna.addMoveIncarnaTo": "Add/Move Incarna to {iconTxt}",
    "incarna.youMayReplaceWithYourIncarna": "You may Replace {iconTxt} with your Incarna",
    "incarna.moveIncarna": "Move Incarna",
    "incarna.addAAtYourIncarna": "Add a {iconTxt} at your Incarna",
    "incarna.yourIncarna": "Your Incarna",

    // add-presence
    "addPresence.landWithout": "Land without {iconReqSub} ",
    "addPresence.no": "no {iconReqSub} ",
    "addPresence.alsoWithout": "{iconReqSub}",
    "addPresence.landWith": "Land with {iconReq}",
    "addPresence.landWithYourPresence": "Land with Your Presence",
    "addPresence.terrain": "{terrain}",
    "addPresence.anyTerrain": "{terrain}",
    "addPresence.text": "{iconReq}",
    "addPresence.addAPresenceToAnyLand": "Add a Presence to any Land",
    "addPresence.addAPresence": "Add a Presence {opt3}",
    "addPresence.addAPresenceTo": "Add a Presence to {land} {iconPreposition} {iconOpt3}",
    "addPresence.addAPresence2": "Add a Presence {iconPreposition} {iconOpt3}",
    "addPresence.addAPresenceOrATo": "Add a Presence or a {iconToken} to any {landText}",
    "addPresence.addAPresenceOrATo2": "Add a Presence or a {iconToken} to any {landText}",
    "addPresence.addAPresenceOrATo3": "Add a Presence or a {iconToken} to {landText}",
    "addPresence.addAPresenceOrATo4": "Add a Presence or a {iconToken} to {landText}",
    "addPresence.addAPresenceAndATo": "Add a Presence and a {iconToken} to any {landText}",
    "addPresence.addAPresenceAndATo2": "Add a Presence and a {iconToken} to any {landText}",
    "addPresence.addAPresenceAndATo3": "Add a Presence and a {iconToken} to {landText}",
    "addPresence.addAPresenceAndATo4": "Add a Presence and a {iconToken} to {landText}",
    "addPresence.addAPresenceAndA": "Add a Presence and a {iconOpt3}",
    "addPresence.addAPresenceOrA": "Add a Presence or a {iconOpt3}",
    "addPresence.addAInsteadOfAPresence": "Add a {iconOpt3} instead of a Presence",
    "addPresence.addAPresenceToAny": "Add a Presence to any {land}",
    "addPresence.addAPresenceTo2": "Add a Presence to {land}",
    "addPresence.addAPresence3": "Add a Presence",
    "addPresence.atRangeEqualToShowing": " at Range equal to {iconNum} Showing",
    "addPresence.atRange": " at Range {iconNum}",

    // gain-element
    "gainElement.gain": "Gain {iconNumTxt}",
    "gainElement.gain2": "Gain {list}",

    // elements
    "elements.or": "OR",

    // gain-power-card
    "gainPowerCard.gainPowerCard": "Gain {numName} Power Card {txt}",
    "gainPowerCard.gainPowerCard2": "Gain {numName} Power Card",
    "gainPowerCard.gainPowerCard3": "Gain Power Card",

    // take-power-card
    "takePowerCard.takePowerCard": "Take {numName} Power Card {txt}",
    "takePowerCard.takePowerCard2": "Take {numName} Power Card",
    "takePowerCard.takePowerCard3": "Take Power Card",

    // gain-energy
    "gainEnergy.gainEnergyPer": "Gain {txt} Energy per {opt4}",
    "gainEnergy.gainEnergyAndMorePer": "Gain {num} Energy and +{txt} more per {opt4}",
    "gainEnergy.gainEnergyPerShowing": "Gain {txt} Energy per {perIcon} Showing",
    "gainEnergy.gainEnergyPer2": "Gain {txt} Energy per {perIcon}",
    "gainEnergy.gainEnergyAndMorePerShowing":
      "Gain {num} Energy and +{txt} more per {perIcon} Showing",
    "gainEnergy.gainEnergyAndMorePer2": "Gain {num} Energy and +{txt} more per {perIcon}",
    "gainEnergy.gainEnergy": "Gain Energy",

    // growth-gain-card-play
    "growthGainCardPlay.cardPlaysThisTurn": " +{num} Card Plays this turn",
    "growthGainCardPlay.cardPlayThisTurn": " +{num} Card Play this turn",
    "gainCardPlay.cardPlaysPerTurn": "+{num} {cardPlays}/{turn}",
    "gainCardPlay.cardPlayPerTurn": "+{num} {cardPlay}/{turn}",

    // reclaim-all
    "reclaimAll.reclaimAllCardsWith": "Reclaim All Cards with {iconTxt}",
    "reclaimAll.reclaimAllCards": "Reclaim All {iconTxt} Cards",
    "reclaimAll.reclaimCards": "Reclaim Cards",

    // reclaim-one
    "reclaimOne.reclaimOneCardWith": "Reclaim One Card with {iconTxt}",
    "reclaimOne.reclaimOneCard": "Reclaim One {iconTxt} Card",
    "reclaimOne.reclaimOne": "Reclaim One",

    // reclaim-num
    "reclaimNum.reclaimCard": "Reclaim {num} Card",
    "reclaimNum.reclaimCards": "Reclaim {num} Cards",

    // reclaim-half
    "reclaimHalf.reclaimHalfRoundUp": "Reclaim Half <em>(round up)</em>",

    // reclaim-custom
    "reclaimCustom.reclaim": "Reclaim {txt}",

    // forget-power-card
    "forgetPowerCard.forgetPowerCard": "Forget Power Card",

    // discard
    "discard.discardAPowerCardWith": "Discard a Power Card with {num}",
    "discard.discardACard": "Discard a Card",

    // destroy-presence
    "destroyPresence.destroyOfYourPresence": "Destroy {num} of your Presence",

    // destroyed-presence
    "destroyedPresence.destroyedPresence": "Destroyed Presence",
    "destroyedPresence.upToDestroyedPresence": "up to {iconNum} Destroyed Presence",

    // make-fast
    "makeFast.oneOfYourPowersMayBe": "One of your Powers may be Fast",

    // gain-card-pay-2
    "gainCardPay2.pay2EnergyToGainA": "Pay 2 Energy to Gain a Power Card",

    // ignore-range
    "ignoreRange.youMayIgnoreRangeThisTurn": "You may ignore Range this turn",

    // markerplus
    "markerplus.prepareElementMarker": "Prepare {iconNum} Element Marker{plural}",
    "markerplus.prepareElementMarker2": "Prepare {iconNum} Element Marker{plural}",

    // markerminus
    "markerminus.discardElementMarker": "Discard {iconNum} Element Marker{plural}",
    "markerminus.discardElementMarker2": "Discard {iconNum} Element Marker{plural}",

    // isolate
    "isolate.isolateALand": "Isolate a Land",
    "isolate.isolateOfYourLands": "Isolate {iconNum} of your Lands",
    "isolate.isolateOfYourLands2": "Isolate {iconNum} of your Lands",

    // reclaim-none
    "reclaimNone.reclaimNone": "Reclaim None",

    // increase-energy
    "increaseEnergy.energy": "+{num} Energy",

    // move-presence
    "movePresence.moveAPresenceAndTogether": "Move a Presence and {iconTxt} together",
    "movePresence.moveUpToPresenceTogether": "Move up to {txt} Presence together",
    "movePresence.moveAPresenceToLand": "Move a Presence to {iconNum} land",
    "movePresence.moveAPresence": "Move a Presence",
    "movePresence.moveAPresence2": "Move a Presence {num}",
    "movePresence.atRangeEqualToShowing": " at Range equal to {iconNum} Showing",

    // damage
    "damage.1DamagePerShowing": "1 Damage per {elementName} Showing",
    "damage.1DamagePerInALand": "1 Damage per {tokenName} in a Land",
    "damage.damageAtRange": "{txt} Damage at Range {num}",
    "damage.damageInOneOfYourLands": "{num} Damage in one of your Lands",

    // defend
    "defend.defendAtRange": "Defend {defendNum} at Range {txt}",
    "defend.defendInOneOfYourLands": "Defend {defendNum} in one of your Lands",

    // gain-range
    "gainRange.range": "+{num} Range",
    "gainRange.on": " on {txt}",
    "gainRange.rangeOnEverything": "+{num} Range on everything",

    // growth-gain-range
    "growthGainRange.yourPowersGainRangeThisTurn": "Your Powers gain +{num} Range this turn",
    "growthGainRange.yourPowerCardsGainRangeThis": "Your Power Cards gain +{num} Range this turn",
    "growthGainRange.rangeOnEverythingThisTurn": "+{num} Range on everything this turn",
    "growthGainRange.yourInnatePowersGainRangeThis":
      "Your Innate Powers gain +{num} Range this turn",
    "growthGainRange.rangeOnThisTurn": "+{num} Range on {txt} this turn",

    // lose-range
    "loseRange.range": "-{num} Range",
    "loseRange.on": " on {txt}",

    // growth-lose-range
    "growthLoseRange.yourPowersLoseRangeThisTurn": "Your Powers lose {num} Range this turn",
    "growthLoseRange.yourPowerCardsLoseRangeThis": "Your Power Cards lose {num} Range this turn",
    "growthLoseRange.rangeOnEverythingThisTurn": "-{num} Range on everything this turn",
    "growthLoseRange.yourInnatePowersLoseRangeThis":
      "Your Innate Powers lose {num} Range this turn",
    "growthLoseRange.rangeOnThisTurn": "-{num} Range on {txt} this turn",

    // add-token
    "addToken.add1To1OfYour": "Add 1 {iconNum} to 1 of your Lands",
    "addToken.addATo": "Add a {token} to {particle} {landtype}",
    "addToken.addAToLandWith": "Add a {token} to {particle} Land with {landtype}",
    "addToken.addATogether": "Add a {list} together",
    "addToken.addA": "Add a {list} ",
    "addToken.addTogether": "Add {iconOpt3Opt4} together",
    "addToken.addA2": "Add a {iconOpt3}",

    // replace
    "replace.youMayReplaceWith": "You may Replace {iconTxt} with {iconOpt3}",
    "replace.youMayReplace1InYour": "You may Replace 1 {iconTxt} in your Lands with {iconOpt3}",

    // push
    "push.pushUpToFromALand": "Push up to {iconOpt4} {iconTxt} from a Land",
    "push.pushFromA": "Push {iconOpt4} {iconTxt} from a {iconOpt3}",
    "push.pushFromALandWith": "Push {iconOpt4} {iconTxt} from a Land with {iconOpt3}",
    "push.pushFrom1OfYourLands": "Push {iconOpt4} {iconTxt} from 1 of your Lands",
    "push.pushFrom": "Push {iconOpt4} {iconTxt} from {iconOpt3}",
    "push.push1From": "Push 1 {iconTxt} from {iconOpt4} {iconOpt3}",
    "push.pushFrom2": "Push {iconOpt4} {iconTxt} from {iconOpt3}",
    "push.pushFrom1OfYourLands2": "Push {iconOpt4} {iconTxt} from 1 of your Lands with {iconOpt3}",
    "push.push1From1OfYour": "Push 1 {iconTxt} from 1 of your Lands",

    // track-push
    "trackPush.push": "Push {iconNum}",
    "trackPush.push1From1OfYour": "Push 1 {subText} from 1 of your Lands",

    // gather
    "gather.gatherUpToIntoALand": "Gather up to {iconOpt4} {iconTxt} into a Land",
    "gather.gatherIntoA": "Gather {iconOpt4} {iconTxt} into a {iconOpt3}",
    "gather.gatherIntoALandWith": "Gather {iconOpt4} {iconTxt} into a Land with {iconOpt3}",
    "gather.gatherInto1OfYourLands": "Gather {iconOpt4} {iconTxt} into 1 of your Lands",
    "gather.gatherInto": "Gather {iconOpt4} {iconTxt} into {iconOpt3}",
    "gather.gather1Into": "Gather 1 {iconTxt} into {iconOpt4} {iconOpt3}",
    "gather.gatherInto2": "Gather {iconOpt4} {iconTxt} into {iconOpt3}",
    "gather.gatherInto1OfYourLands2":
      "Gather {iconOpt4} {iconTxt} into 1 of your Lands with {iconOpt3}",
    "gather.gather1Into1OfYour": "Gather 1 {iconTxt} into 1 of your Lands",

    // track-gather
    "trackGather.gather": "Gather {iconNum}",
    "trackGather.gather1Into1OfYour": "Gather 1 {subText} into 1 of your Lands",

    // growth-fear
    "growthFear.generateFearPer": "Generate {txt} Fear per {opt4}",
    "growthFear.generateFearAndMorePer": "Generate {num} Fear and +{txt} more per {opt4}",
    "growthFear.generateFearPerShowing": "Generate {txt} Fear per {perIcon} Showing",
    "growthFear.generateFearPer2": "Generate {txt} Fear per {perIcon}",
    "growthFear.generateFearAndMorePerShowing":
      "Generate {num} Fear and +{txt} more per {perIcon} Showing",
    "growthFear.generateFearAndMorePer2": "Generate {num} Fear and +{txt} more per {perIcon}",
    "growthFear.generateFear": "Generate Fear",

    // damage-1
    "damage1.1DamageInOneOfYour": "1 Damage in one of your Lands",

    // damage-2
    "damage2.2DamageInOneOfYour": "2 Damage in one of your Lands",

    // gain-1-time
    "gain1Time.gain1Time": "Gain 1 Time",

    // discard-cards
    "discardCards.discard2PowerCards": "Discard 2 Power Cards",

    // discard-card
    "discardCard.discard1PowerCard": "Discard 1 Power Card",

    // gain-2-time
    "gain2Time.gain2Time": "Gain 2 Time",

    // days-never-were
    "daysNeverWere.gainPowerCardFromDaysThat": "Gain Power Card from Days That Never Were",
    // adversary panel headings
    "adversary.baseDifficulty": "BASE DIFFICULTY",
    "adversary.additionalLossCondition": "Additional Loss Condition",
    "adversary.specialRule": "Special Rule",
    "adversary.none": "None",
    "adversary.difficulty": "Difficulty",
    "adversary.fearCards": "Fear Cards",
    "adversary.cumulative": "cumulative",
    "adversary.escalation": "Escalation",
    "adversary.level": "Level",
    "adversary.gameEffects": "Game Effects",

    // spirit board back headings
    "lore.setup": "SETUP",
    "lore.playstyle": "PLAY STYLE",
    "lore.complexity": "COMPLEXITY",
    "lore.summary": "Summary of Powers",
    "lore.offense": "OFFENSE",
    "lore.control": "CONTROL",
    "lore.fear": "FEAR",
    "lore.defense": "DEFENSE",
    "lore.utility": "UTILITY",
    "lore.uses": "USES",
  },
  terms: {
    land: {
      "ocean": "Ocean",
      "oceans": "Ocean",
      "mountain": "Mountain",
      "jungle": "Jungle",
      "sand": "Sands",
      "sands": "Sands",
      "wetland": "Wetland",
      "jungle-wetland": "Jungle or Wetland",
      "wetland-jungle": "Jungle or Wetland",
      "jungle-sand": "Jungle or Sands",
      "sand-jungle": "Jungle or Sands",
      "jungle-sands": "Jungle or Sands",
      "sands-jungle": "Jungle or Sands",
      "sand-wetland": "Sands or Wetland",
      "wetland-sand": "Sands or Wetland",
      "sands-wetland": "Sands or Wetland",
      "wetland-sands": "Sands or Wetland",
      "mountain-jungle": "Mountain or Jungle",
      "jungle-mountain": "Mountain or Jungle",
      "mountain-wetland": "Mountain or Wetland",
      "wetland-mountain": "Mountain or Wetland",
      "mountain-sand": "Mountain or Sands",
      "sand-mountain": "Mountain or Sands",
      "mountain-sands": "Mountain or Sands",
      "sands-mountain": "Mountain or Sands",
      "inland": "Inland",
      "coastal": "Coastal",
      "inland-land": "Inland Land",
      "coastal-land": "Coastal Land",
      "land": "land",
      "invaders": "Invaders",
    },
    element: {
      sun: "sun",
      moon: "moon",
      fire: "fire",
      air: "air",
      plant: "plant",
      water: "water",
      earth: "earth",
      animal: "animal",
      star: "element",
      any: "any",
      copy: "Element you have at least 1 of",
    },
    cardType: {
      major: "major",
      minor: "minor",
      unique: "unique",
    },
    token: {
      explorer: "explorer",
      town: "town",
      city: "city",
      blight: "blight",
      beast: "beasts",
      beasts: "beasts",
      disease: "disease",
      wilds: "wilds",
      badland: "badlands",
      badlands: "badlands",
      strife: "strife",
      vitality: "vitality",
    },
    conjunction: {
      and: "and",
      or: "or",
      at: "at",
      from: "from",
      each: "Each",
      then: "then",
    },
    infoTitle: {
      speed: "SPEED",
      range: "RANGE",
      land: "TARGET LAND",
      spirit: "TARGET",
      threshold: "IF YOU HAVE",
    },
    sectionTitle: {
      growth: "GROWTH",
      presence: "PRESENCE",
      innate: "INNATE POWERS",
      special: "SPECIAL RULES",
    },
  },
};
