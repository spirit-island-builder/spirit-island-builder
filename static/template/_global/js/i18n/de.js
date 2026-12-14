// German text for the inner-page renderers. See README.md in this folder.
//
// messages: whole sentences. {name} marks a slot the renderer fills in; keep
//   every slot the English message has, in whatever order reads naturally.
// terms: single words and names, looked up by key.
/* global SIB_I18N */

SIB_I18N.de = {
  messages: {
    // vocabulary
    "vocab.energy": "Energie",
    "vocab.turn": "Runde",
    "vocab.cardPlay": "Karte ausspielen",
    "vocab.cardPlays": "Karten ausspielen",
    "vocab.cost": "Kosten",

    // presenceNode
    "presenceNode.payEnergyTo": "{valueNum} Energie zahlen: {subText}",

    // presence
    "presence.presence": "Präsenz",

    // your-presence
    "yourPresence.yourPresence": "Deine Präsenz",

    // incarna
    "incarna.empowerIncarna": "Incarna verstärken",
    "incarna.addMoveIncarnaToLandWith": "Incarna in 1 Gebiet mit {iconTxt} platzieren/bewegen",
    "incarna.addMoveIncarnaToLandWithPresence":
      "Incarna in 1 Gebiet mit eigener Präsenz platzieren/bewegen",
    "incarna.addMoveIncarnaTo": "Incarna in {iconTxt} platzieren/bewegen",
    "incarna.youMayReplaceWithYourIncarna": "Du darfst {iconTxt} durch dein Incarna ersetzen",
    "incarna.moveIncarna": "Incarna bewegen",
    "incarna.addAAtYourIncarna": "{iconTxt} bei deinem Incarna platzieren",
    "incarna.yourIncarna": "Dein Incarna",

    // add-presence
    "addPresence.landWithout": "Gebiet ohne {iconReqSub:plural} ",
    "addPresence.no": "keine {iconReqSub} ",
    "addPresence.alsoWithout": "{iconReqSub}",
    "addPresence.landWith": "Gebiet mit {iconReq:plural}",
    "addPresence.landWithYourPresence": "eigenes Gebiet",
    "addPresence.terrain": "{terrain}",
    "addPresence.anyTerrain": "{terrain}",
    "addPresence.text": "{iconReq}",
    "addPresence.addAPresenceToAnyLand": "Präsenz platzieren",
    "addPresence.addAPresence": "Präsenz platzieren {opt3}",
    "addPresence.addAPresenceTo": "Präsenz in {land} {iconPreposition} {iconOpt3} platzieren",
    "addPresence.addAPresence2": "Präsenz {iconPreposition} {iconOpt3} platzieren",
    "addPresence.addAPresenceOrATo": "Präsenz oder {iconToken} in beliebigem {landText} platzieren",
    "addPresence.addAPresenceOrATo2":
      "Präsenz oder {iconToken} in beliebigem {landText} platzieren",
    "addPresence.addAPresenceOrATo3": "Präsenz oder {iconToken} in {landText} platzieren",
    "addPresence.addAPresenceOrATo4": "Präsenz oder {iconToken} in {landText} platzieren",
    "addPresence.addAPresenceAndATo": "Präsenz und {iconToken} in beliebigem {landText} platzieren",
    "addPresence.addAPresenceAndATo2":
      "Präsenz und {iconToken} in beliebigem {landText} platzieren",
    "addPresence.addAPresenceAndATo3": "Präsenz und {iconToken} in {landText} platzieren",
    "addPresence.addAPresenceAndATo4": "Präsenz und {iconToken} in {landText} platzieren",
    "addPresence.addAPresenceAndA": "Präsenz und {iconOpt3} platzieren",
    "addPresence.addAPresenceOrA": "Präsenz oder {iconOpt3} platzieren",
    "addPresence.addAInsteadOfAPresence": "{iconOpt3} statt Präsenz platzieren",
    "addPresence.addAPresenceToAny": "Präsenz in beliebigem {land} platzieren",
    "addPresence.addAPresenceTo2": "Präsenz in {land} platzieren",
    "addPresence.addAPresence3": "Präsenz platzieren",
    "addPresence.atRangeEqualToShowing": " mit Reichweite gleich sichtbarer {iconNum}",
    "addPresence.atRange": " mit Reichweite {iconNum}",

    // gain-element
    "gainElement.gain": "{iconNumTxt}",
    "gainElement.gain2": "{list}",

    // elements
    "elements.or": "ODER",

    // gain-power-card
    "gainPowerCard.gainPowerCard": "{numName} Fähigkeiten\u00ADkarte erhalten {txt}",
    "gainPowerCard.gainPowerCard2": "{numName} Fähigkeiten\u00ADkarte erhalten",
    "gainPowerCard.gainPowerCard3": "Fähigkeiten\u00ADkarte erhalten",

    // take-power-card
    "takePowerCard.takePowerCard": "{numName} Fähigkeiten\u00ADkarte nehmen {txt}",
    "takePowerCard.takePowerCard2": "{numName} Fähigkeiten\u00ADkarte nehmen",
    "takePowerCard.takePowerCard3": "Fähigkeiten\u00ADkarte nehmen",

    // gain-energy
    "gainEnergy.gainEnergyPer": "{txt} Energie pro {opt4} erhalten",
    "gainEnergy.gainEnergyAndMorePer": "Energie erhalten und +{txt} pro {opt4}",
    "gainEnergy.gainEnergyPerShowing": "{txt} Energie pro sichtbares {perIcon} erhalten",
    "gainEnergy.gainEnergyPer2": "{txt} Energie pro {perIcon} erhalten",
    "gainEnergy.gainEnergyAndMorePerShowing":
      "Energie erhalten und +{txt} pro sichtbares {perIcon}",
    "gainEnergy.gainEnergyAndMorePer2": "Energie erhalten und +{txt} pro {perIcon}",
    "gainEnergy.gainEnergy": "Energie erhalten",

    // growth-gain-card-play
    "growthGainCardPlay.cardPlaysThisTurn": "+{num} Karten ausspielen",
    "growthGainCardPlay.cardPlayThisTurn": "+{num} Karte ausspielen",
    "gainCardPlay.cardPlaysPerTurn": "+{num} {cardPlays}",
    "gainCardPlay.cardPlayPerTurn": "+{num} {cardPlay}",

    // reclaim-all
    "reclaimAll.reclaimAllCardsWith": "Nimm alle Karten wieder auf {iconTxt}",
    "reclaimAll.reclaimAllCards": "Nimm alle Karten wieder auf {iconTxt}",
    "reclaimAll.reclaimCards": "Alle Karten wiedererlangen",

    // reclaim-one
    "reclaimOne.reclaimOneCardWith": "Nimm eine Karte mit wieder auf {iconTxt}",
    "reclaimOne.reclaimOneCard": "Nimm eine Karte mit wieder auf {iconTxt}",
    "reclaimOne.reclaimOne": "1 Karte wiedererlangen",

    // reclaim-num
    "reclaimNum.reclaimCard": "{num} Karte wiedererlangen",
    "reclaimNum.reclaimCards": "{num} Karten wiedererlangen",

    // reclaim-half
    "reclaimHalf.reclaimHalfRoundUp": "Hälfte der Karten wiedererlangen",

    // reclaim-custom
    "reclaimCustom.reclaim": "Karten wiedererlangen {txt}",

    // forget-power-card
    "forgetPowerCard.forgetPowerCard": "Fähigkeiten\u00ADkarte vergessen",

    // discard
    "discard.discardAPowerCardWith": "Wirf eine Fähigkeiten\u00ADkarte ab mit {num}",
    "discard.discardACard": "1 Fähigkeiten\u00ADkarte abwerfen",

    // destroy-presence
    "destroyPresence.destroyOfYourPresence": "{num} eigene Präsenz vernichten",

    // destroyed-presence
    "destroyedPresence.destroyedPresence": "Vernichtete Präsenz",
    "destroyedPresence.upToDestroyedPresence": "Bis zu {iconNum} vernichtete Präsenzen",

    // make-fast
    "makeFast.oneOfYourPowersMayBe": "Eine deiner Fähigkeiten darf schnell sein",

    // gain-card-pay-2
    "gainCardPay2.pay2EnergyToGainA": "2 Energie zahlen: Fähigkeiten\u00ADkarte erhalten",

    // ignore-range
    "ignoreRange.youMayIgnoreRangeThisTurn": "Ignoriere alle Reichweiten",

    // markerplus
    "markerplus.prepareElementMarker": "{iconNum} Element-Plättchen vorbereiten",
    "markerplus.prepareElementMarker2": "{iconNum} Element-Plättchen vorbereiten",

    // markerminus
    "markerminus.discardElementMarker": "{iconNum} Element-Plättchen abgeben",
    "markerminus.discardElementMarker2": "{iconNum} Element-Plättchen abgeben",

    // isolate
    "isolate.isolateALand": "1 Gebiet isolieren",
    "isolate.isolateOfYourLands": "{iconNum} deiner Gebiete isolieren",
    "isolate.isolateOfYourLands2": "{iconNum} deiner Gebiete isolieren",

    // reclaim-none
    "reclaimNone.reclaimNone": "Nichts wiedererlangen",

    // increase-energy
    "increaseEnergy.energy": "+{num} Energie",

    // move-presence
    "movePresence.moveAPresenceAndTogether": "1 Präsenz und 1 {iconTxt} zusammen bewegen",
    "movePresence.moveUpToPresenceTogether": "Bis zu {txt} Präsenzen zusammen bewegen",
    "movePresence.moveAPresenceToLand": "Präsenz in {iconNum} bewegen",
    "movePresence.moveAPresence": "Präsenz bewegen",
    "movePresence.moveAPresence2": "Präsenz bewegen",
    "movePresence.atRangeEqualToShowing": " mit Reichweite gleich sichtbarer {iconNum}",

    // damage
    "damage.1DamagePerShowing": "1 Schaden pro sichtbares {elementName}",
    "damage.1DamagePerInALand": "1 Schaden pro {tokenName} in einem Gebiet",
    "damage.damageAtRange": "{txt} Schaden mit Reichweite {num}",
    "damage.damageInOneOfYourLands": "{num} Schaden in 1 deiner Gebiete",

    // defend
    "defend.defendAtRange": "Verteidigen {defendNum} mit Reichweite {txt}",
    "defend.defendInOneOfYourLands": "Verteidigen {defendNum} in 1 deiner Gebiete",

    // gain-range
    "gainRange.range": "+{num} Reichweite",
    "gainRange.on": " auf {txt}",
    "gainRange.rangeOnEverything": "alle Reichweiten +{num}",

    // growth-gain-range
    "growthGainRange.yourPowersGainRangeThisTurn":
      "Deine Fähigkeiten erhalten +{num} Reichweite in dieser Runde",
    "growthGainRange.yourPowerCardsGainRangeThis":
      "Deine Fähigkeiten\u00ADkarten erhalten +{num} Reichweite in dieser Runde",
    "growthGainRange.rangeOnEverythingThisTurn": "Alle Reichweiten +{num} in dieser Runde",
    "growthGainRange.yourInnatePowersGainRangeThis":
      "Deine Permanenten Fähigkeiten erhalten +{num} Reichweite in dieser Runde",
    "growthGainRange.rangeOnThisTurn": "+{num} Reichweite auf {txt} in dieser Runde",

    // lose-range
    "loseRange.range": "-{num} Reichweite",
    "loseRange.on": " auf {txt}",

    // growth-lose-range
    "growthLoseRange.yourPowersLoseRangeThisTurn":
      "Deine Fähigkeiten verlieren {num} Reichweite in dieser Runde",
    "growthLoseRange.yourPowerCardsLoseRangeThis":
      "Deine Fähigkeiten\u00ADkarten verlieren {num} Reichweite in dieser Runde",
    "growthLoseRange.rangeOnEverythingThisTurn": "Alle Reichweiten -{num} in dieser Runde",
    "growthLoseRange.yourInnatePowersLoseRangeThis":
      "Deine Permanenten Fähigkeiten verlieren {num} Reichweite in dieser Runde",
    "growthLoseRange.rangeOnThisTurn": "-{num} Reichweite auf {txt} in dieser Runde",

    // add-token
    "addToken.add1To1OfYour": "1 {iconNum} in 1 eigenen Gebiet platzieren",
    "addToken.addATo": "{token} in {landtype} platzieren",
    "addToken.addAToLandWith": "{token} in Gebiet mit {landtype} platzieren",
    "addToken.addATogether": "{list} zusammen platzieren",
    "addToken.addA": "{list} platzieren",
    "addToken.addTogether": "{iconOpt3Opt4} in 1 Gebiet platzieren",
    "addToken.addA2": "{iconOpt3} platzieren",

    // replace
    "replace.youMayReplaceWith": "Du darfst {iconTxt} durch {iconOpt3} ersetzen",
    "replace.youMayReplace1InYour":
      "Du darfst 1 {iconTxt} in einem deiner Gebiete mit {iconOpt3} ersetzen",

    // push
    "push.pushUpToFromALand": "Bis zu {iconOpt4} {iconTxt} verschieben",
    "push.pushFromA": "{iconOpt4} {iconTxt} aus {iconOpt3} verschieben",
    "push.pushFromALandWith": "{iconOpt4} {iconTxt} aus Gebiet mit {iconOpt3} verschieben",
    "push.pushFrom1OfYourLands": "{iconOpt4} {iconTxt} aus 1 eigenen Gebiet verschieben",
    "push.pushFrom": "{iconOpt4} {iconTxt} aus {iconOpt3} verschieben",
    "push.push1From": "1 {iconTxt} von {iconOpt4} {iconOpt3} verschieben",
    "push.pushFrom2": "{iconOpt4} {iconTxt} aus {iconOpt3} verschieben",
    "push.pushFrom1OfYourLands2":
      "{iconOpt4} {iconTxt} aus 1 eigenen Gebiet mit {iconOpt3} verschieben",
    "push.push1From1OfYour": "1 {iconTxt} aus 1 eigenen Gebiet verschieben",

    // track-push
    "trackPush.push": "Incarna verschieben",
    "trackPush.push1From1OfYour": "1 {subText} aus 1 eigenen Gebiet verschieben",

    // gather
    "gather.gatherUpToIntoALand": "Bis zu {iconOpt4} {iconTxt} versammeln",
    "gather.gatherIntoA": "{iconOpt4} {iconTxt} in {iconOpt3} versammeln",
    "gather.gatherIntoALandWith": "{iconOpt4} {iconTxt} in Gebiet mit {iconOpt3} versammeln",
    "gather.gatherInto1OfYourLands": "{iconOpt4} {iconTxt} in 1 eigenes Gebiet versammeln",
    "gather.gatherInto": "{iconOpt4} {iconTxt} in {iconOpt3} versammeln",
    "gather.gather1Into": "1 {iconTxt} in {iconOpt4} {iconOpt3} versammeln",
    "gather.gatherInto2": "{iconOpt4} {iconTxt} in {iconOpt3} versammeln",
    "gather.gatherInto1OfYourLands2":
      "{iconOpt4} {iconTxt} in 1 eigenes Gebiet mit {iconOpt3} versammeln",
    "gather.gather1Into1OfYour": "1 {iconTxt} in 1 eigenes Gebiet versammeln",

    // track-gather
    "trackGather.gather": "{iconNum} versammeln",
    "trackGather.gather1Into1OfYour": "1 {subText} in 1 eigenes Gebiet versammeln",

    // growth-fear
    "growthFear.generateFearPer": "Erzeuge {txt} Furcht pro {opt4}",
    "growthFear.generateFearAndMorePer": "Erzeuge {num} Furcht und +{txt} mehr pro {opt4}",
    "growthFear.generateFearPerShowing": "Erzeuge {txt} Furcht pro sichtbares {perIcon}",
    "growthFear.generateFearPer2": "Erzeuge {txt} Furcht pro {perIcon}",
    "growthFear.generateFearAndMorePerShowing":
      "Erzeuge {num} Furcht und +{txt} mehr pro sichtbares {perIcon}",
    "growthFear.generateFearAndMorePer2": "Erzeuge {num} Furcht und +{txt} mehr pro {perIcon}",
    "growthFear.generateFear": "Erzeuge Furcht",

    // damage-1
    "damage1.1DamageInOneOfYour": "1 Schaden in 1 deiner Gebiete",

    // damage-2
    "damage2.2DamageInOneOfYour": "2 Schaden in 1 deiner Gebiete",

    // gain-1-time
    "gain1Time.gain1Time": "Erhalte 1 Zeit",

    // discard-cards
    "discardCards.discard2PowerCards": "2 Fähigkeiten\u00ADkarten abwerfen",

    // discard-card
    "discardCard.discard1PowerCard": "1 Fähigkeiten\u00ADkarte abwerfen",

    // gain-2-time
    "gain2Time.gain2Time": "Erhalte 2 Zeit",

    // days-never-were
    "daysNeverWere.gainPowerCardFromDaysThat":
      "Fähigkeiten\u00ADkarte von Tage die nie waren erlangen",
    // adversary panel headings
    "adversary.baseDifficulty": "GRUNDSCHWIERIGKEIT",
    "adversary.additionalLossCondition": "Zusätzliche Niederlage-Bedingungen",
    "adversary.specialRule": "Sonderregel",
    "adversary.none": "Keine",
    "adversary.difficulty": "",
    "adversary.fearCards": "Furchtkarten",
    "adversary.cumulative": "kumulativ",
    "adversary.escalation": "Eskalation Stufe II",
    "adversary.level": "Level",
    "adversary.gameEffects": "Effekte",

    // spirit board back headings
    "lore.setup": "SPIELVORBEREITUNG",
    "lore.playstyle": "SPIELSTIL",
    "lore.complexity": "KOMPLEXITÄT",
    "lore.summary": "ZUSAMMEN-FASSUNG FÄHIGKEITEN",
    "lore.offense": "ANGRIFF",
    "lore.control": "BEWEGUNG",
    "lore.fear": "FURCHT",
    "lore.defense": "VERTEIDIGUNG",
    "lore.utility": "SONSTIGES",
    "lore.uses": "BENUTZT",
  },
  terms: {
    land: {
      "ocean": "Ozean",
      "oceans": "Ozeane",
      "mountain": "Berge",
      "jungle": "Dschungel",
      "sand": "Wüste",
      "sands": "Wüste",
      "wetland": "Sumpf",
      "jungle-wetland": "Dschungel oder Sumpf",
      "wetland-jungle": "Dschungel oder Sumpf",
      "jungle-sand": "Dschungel oder Wüste",
      "sand-jungle": "Dschungel oder Wüste",
      "jungle-sands": "Dschungel oder Wüste",
      "sands-jungle": "Dschungel oder Wüste",
      "sand-wetland": "Wüste oder Sumpf",
      "wetland-sand": "Wüste oder Sumpf",
      "sands-wetland": "Wüste oder Sumpf",
      "wetland-sands": "Wüste oder Sumpf",
      "mountain-jungle": "Berge oder Dschungel",
      "jungle-mountain": "Berge oder Dschungel",
      "mountain-wetland": "Berge oder Sumpf",
      "wetland-mountain": "Berge oder Sumpf",
      "mountain-sand": "Berge oder Wüste",
      "sand-mountain": "Berge oder Wüste",
      "mountain-sands": "Berge oder Wüste",
      "sands-mountain": "Berge oder Wüste",
      "inland": "Binnengebiet",
      "coastal": "Küste",
      "inland-land": "Binnengebiet",
      "coastal-land": "Küstengebiet",
      "land": "gebiet",
      "invaders": "Invasoren",
    },
    element: {
      sun: "Sonne",
      moon: "Mond",
      fire: "Feuer",
      air: "Luft",
      plant: "Pflanze",
      water: "Wasser",
      earth: "Erde",
      animal: "Tier",
      star: "Element",
      any: "Beliebig",
      copy: "Element, von dem du mindestens 1 hast",
    },
    cardType: {
      major: "Größere",
      minor: "Kleinere",
      unique: "Einzigartige",
    },
    token: {
      explorer: "Entdecker",
      town: "Dorf",
      city: "Stadt",
      blight: "Ödnis",
      beast: "Bestie",
      beasts: "Bestie",
      disease: "Seuche",
      wilds: "Wildnis",
      badland: "Ödlande",
      badlands: "Ödlande",
      strife: "Zwist",
      vitality: "Lebenskraft",
    },
    conjunction: {
      and: "und",
      or: "oder",
      at: "bei",
      from: "von",
      each: "JEDEM",
    },
    infoTitle: {
      speed: "WANN",
      range: "WIE WEIT",
      land: "WO",
      spirit: "WEN",
      threshold: "HAST DU ...",
    },
    sectionTitle: {
      growth: "WACHSTUM",
      presence: "PRÄSENZ",
      innate: "PERMANENTE FÄHIGKEITEN",
      special: "SPEZIALREGELN",
    },
  },
  // Grammatical forms of terms. A message asks for one as {slot:form}; a term
  // with no entry here prints in its base form.
  forms: {
    // after "Gebiet mit" / "Gebiet ohne": the boards count Beasts in the plural
    plural: {
      beast: "Bestien",
      beasts: "Bestien",
    },
  },
};
