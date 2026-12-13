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
    "presenceNode.payEnergyTo": "",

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
    "incarna.addAAtYourIncarna": "Füge ein {iconTxt} zu deinem Incarna hinzu",
    "incarna.yourIncarna": "Dein Incarna",

    // add-presence
    "addPresence.landWithout": "Gebiet ohne {iconReqSub} ",
    "addPresence.no": "keine {iconReqSub} ",
    "addPresence.alsoWithout": "{iconReqSub}",
    "addPresence.landWith": "Gebiet mit {iconReq}",
    "addPresence.landWithYourPresence": "eigenes Gebiet",
    "addPresence.terrain": "{terrain}",
    "addPresence.anyTerrain": "{terrain}",
    "addPresence.text": "{iconReq}",
    "addPresence.addAPresenceToAnyLand": "Präsenz in beliebigem Gebiet platzieren",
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
    "addPresence.atRangeEqualToShowing": " mit Reichweite gleich ausliegender {iconNum}",
    "addPresence.atRange": " mit Reichweite {iconNum}",

    // gain-element
    "gainElement.gain": "{iconNumTxt}",
    "gainElement.gain2": "{list}",

    // elements
    "elements.or": "ODER",

    // gain-power-card
    "gainPowerCard.gainPowerCard": "{numName} Fähigkeiten-karte erhalten {txt}",
    "gainPowerCard.gainPowerCard2": "{numName} Fähigkeiten-karte erhalten",
    "gainPowerCard.gainPowerCard3": "Fähigkeiten-karte erhalten",

    // take-power-card
    "takePowerCard.takePowerCard": "{numName} Fähigkeiten-karte nehmen {txt}",
    "takePowerCard.takePowerCard2": "{numName} Fähigkeiten-karte nehmen",
    "takePowerCard.takePowerCard3": "Fähigkeiten-karte nehmen",

    // gain-energy
    "gainEnergy.gainEnergyPer": "{txt} Energie pro {opt4} erhalten",
    "gainEnergy.gainEnergyAndMorePer": "{num} Energie und +{txt} mehr pro {opt4} erhalten",
    "gainEnergy.gainEnergyPerShowing": "{txt} Energie pro ausliegendem {perIcon} erhalten",
    "gainEnergy.gainEnergyPer2": "{txt} Energie pro {perIcon} erhalten",
    "gainEnergy.gainEnergyAndMorePerShowing":
      "{num} Energie und +{txt} mehr pro ausliegendem {perIcon} erhalten",
    "gainEnergy.gainEnergyAndMorePer2": "{num} Energie und +{txt} mehr pro {perIcon} erhalten",
    "gainEnergy.gainEnergy": "Energie erhalten",

    // growth-gain-card-play
    "growthGainCardPlay.cardPlaysThisTurn": "Karte ausspielen",
    "growthGainCardPlay.cardPlayThisTurn": "Karte ausspielen",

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
    "forgetPowerCard.forgetPowerCard": "Fähigkeiten-karte vergessen",

    // discard
    "discard.discardAPowerCardWith": "Wirf eine Fähigkeiten-karte ab mit {num}",
    "discard.discardACard": "1 Fähigkeiten-karte abwerfen",

    // destroy-presence
    "destroyPresence.destroyOfYourPresence": "Zerstöre 1 deiner Präsenzen",

    // destroyed-presence
    "destroyedPresence.destroyedPresence": "Zerstörte Präsenz",
    "destroyedPresence.upToDestroyedPresence": "bis zu {iconNum} zerstörte Präsenz",

    // make-fast
    "makeFast.oneOfYourPowersMayBe": "Eine deiner Fähigkeiten darf schnell sein",

    // gain-card-pay-2
    "gainCardPay2.pay2EnergyToGainA": "Zahle 2 Energie, um 1 Fähigkeiten-karte zu erlangen",

    // ignore-range
    "ignoreRange.youMayIgnoreRangeThisTurn": "Ignoriere diese Runde Reichweite",

    // markerplus
    "markerplus.prepareElementMarker": "{iconNum} Element-Marker vorbereiten",
    "markerplus.prepareElementMarker2": "{iconNum} Element-Marker vorbereiten",

    // markerminus
    "markerminus.discardElementMarker": "{iconNum} Element-Marker ablegen",
    "markerminus.discardElementMarker2": "{iconNum} Element-Marker ablegen",

    // isolate
    "isolate.isolateALand": "Isoliere ein Land",
    "isolate.isolateOfYourLands": "{iconNum} deiner Gebiete isolieren",
    "isolate.isolateOfYourLands2": "{iconNum} deiner Gebiete isolieren",

    // reclaim-none
    "reclaimNone.reclaimNone": "Nichts wiedererlangen",

    // increase-energy
    "increaseEnergy.energy": "+{num} Energie",

    // move-presence
    "movePresence.moveAPresenceAndTogether": "1 Präsenz und 1 {iconTxt} gemeinsam bewegen",
    "movePresence.moveUpToPresenceTogether": "Bis zu {txt} Präsenzen gemeinsam bewegen",
    "movePresence.moveAPresenceToLand": "Präsenz in {iconNum} bewegen",
    "movePresence.moveAPresence": "Präsenz bewegen",
    "movePresence.moveAPresence2": "Präsenz {num} bewegen",
    "movePresence.atRangeEqualToShowing": " mit Reichweite gleich ausliegender {iconNum}",

    // damage
    "damage.1DamagePerShowing": "1 Schaden pro ausliegendem {elementName}",
    "damage.1DamagePerInALand": "1 Schaden pro {tokenName} in einem Land",
    "damage.damageAtRange": "{txt} Schaden mit {num} Reichweite",
    "damage.damageInOneOfYourLands": "1 Schaden in 1 deiner Gebiete",

    // defend
    "defend.defendAtRange": "Verteidigung {defendNum} mit {txt} Reichweite",
    "defend.defendInOneOfYourLands": "Verteidigung {defendNum} in 1 deiner Gebiete",

    // gain-range
    "gainRange.range": "+{num} Reichweite",
    "gainRange.on": " auf {txt}",

    // growth-gain-range
    "growthGainRange.yourPowersGainRangeThisTurn":
      "Deine Fähigkeiten erhalten +{num} Reichweite in diesem Zug",
    "growthGainRange.yourPowerCardsGainRangeThis":
      "Deine Fähigkeiten erhalten +{num} Reichweite in diesem Zug",
    "growthGainRange.rangeOnEverythingThisTurn": "+{num} Reichweite in diesem Zug",
    "growthGainRange.yourInnatePowersGainRangeThis":
      "Deine Basisfähigkeiten erhalten +{num} Reichweite während diesem Zug",
    "growthGainRange.rangeOnThisTurn": "+{num} Reichweite auf {txt} in diesem Zug",

    // lose-range
    "loseRange.range": "-{num} Reichweite",
    "loseRange.on": " auf {txt}",

    // growth-lose-range
    "growthLoseRange.yourPowersLoseRangeThisTurn":
      "Deine Fähigkeiten verlieren {num} Reichweite in diesem Zug",
    "growthLoseRange.yourPowerCardsLoseRangeThis":
      "Deine Fähigkeitskarten verlieren {num} Reichweite in diesem Zug",
    "growthLoseRange.rangeOnEverythingThisTurn": "-{num} Reichweite in diesem Zug",
    "growthLoseRange.yourInnatePowersLoseRangeThis":
      "Deine Basisfähigkeiten verlieren {num} Reichweite während diesem Zug",
    "growthLoseRange.rangeOnThisTurn": "-{num} Reichweite auf {txt} in diesem Zug",

    // add-token
    "addToken.add1To1OfYour": "Füge 1 {iconNum} auf eines deiner Gebiete mit einer Präsenz hinzu",
    "addToken.addATo": "Füge ein {token} zu einem {landtype} hinzu",
    "addToken.addAToLandWith": "Füge ein {token} zu einem Gebiet mit {landtype} hinzu",
    "addToken.addATogether": "Lege ein {list} zusammen",
    "addToken.addA": "Lege ein {list} ",
    "addToken.addTogether": "Füge {iconOpt3Opt4} zusammen",
    "addToken.addA2": "Füge ein {iconOpt3} hinzu",

    // replace
    "replace.youMayReplaceWith": "Du darfst {iconTxt} durch {iconOpt3} ersetzen",
    "replace.youMayReplace1InYour":
      "Du darfst 1 {iconTxt} in einem deiner Gebiete mit {iconOpt3} ersetzen",

    // push
    "push.pushUpToFromALand": "Verschiebe bis zu {iconOpt4} {iconTxt} aus einem Gebiet",
    "push.pushFromA": "Verschiebe {iconOpt4} {iconTxt} aus einem {iconOpt3}",
    "push.pushFromALandWith": "Verschiebe {iconOpt4} {iconTxt} aus einem Land mit {iconOpt3}",
    "push.pushFrom1OfYourLands": "Verschiebe {iconOpt4} {iconTxt} aus 1 deiner Gebiete",
    "push.pushFrom": "Verschiebe {iconOpt4} {iconTxt} aus {iconOpt3}",
    "push.push1From": "Verschiebe 1 {iconTxt} aus {iconOpt4} {iconOpt3}",
    "push.pushFrom2": "Verschiebe {iconOpt4} {iconTxt} aus {iconOpt3}",
    "push.pushFrom1OfYourLands2":
      "Verschiebe {iconOpt4} {iconTxt} aus 1 deiner Gebiete mit {iconOpt3}",
    "push.push1From1OfYour": "Verschiebe 1 {iconTxt} aus 1 deiner Gebiete",

    // track-push
    "trackPush.push": "Verschiebe {iconNum}",
    "trackPush.push1From1OfYour": "Verschiebe 1 {subText} aus 1 deiner Gebiete",

    // gather
    "gather.gatherUpToIntoALand": "Versammele bis zu {iconOpt4} {iconTxt} in einem Gebiet",
    "gather.gatherIntoA": "Versammele {iconOpt4} {iconTxt} im {iconOpt3}",
    "gather.gatherIntoALandWith": "Versammele {iconOpt4} {iconTxt} in ein Gebiet mit {iconOpt3}",
    "gather.gatherInto1OfYourLands": "Versammele {iconOpt4} {iconTxt} in einem deiner Gebiete",
    "gather.gatherInto": "Versammele {iconOpt4} {iconTxt} im {iconOpt3}",
    "gather.gather1Into": "Versammele 1 {iconTxt} in {iconOpt4} {iconOpt3}",
    "gather.gatherInto2": "Versammele {iconOpt4} {iconTxt} in {iconOpt3}",
    "gather.gatherInto1OfYourLands2":
      "Vresammele {iconOpt4} {iconTxt} in 1 deiner Gebiete mit {iconOpt3}",
    "gather.gather1Into1OfYour": "Versammele 1 {iconTxt} in 1 deiner Gebiete",

    // track-gather
    "trackGather.gather": "Versammele {iconNum}",
    "trackGather.gather1Into1OfYour": "Versammele 1 {subText} in 1 deiner Gebiete",

    // growth-fear
    "growthFear.generateFearPer": "Erzeuge {txt} Furcht pro {opt4}",
    "growthFear.generateFearAndMorePer": "Erzeuge {num} Furcht und +{txt} mehr pro {opt4}",
    "growthFear.generateFearPerShowing": "Erzeuge {txt} Furcht pro ausliegendes {perIcon}",
    "growthFear.generateFearPer2": "Erzeuge {txt} Furcht pro {perIcon}",
    "growthFear.generateFearAndMorePerShowing":
      "Erzeuge {num} Furcht und +{txt} mehr pro ausliegenden {perIcon}",
    "growthFear.generateFearAndMorePer2": "Erzeuge {num} Furcht und +{txt} mehr pro {perIcon}",
    "growthFear.generateFear": "Erzeuge Furcht",

    // damage-1
    "damage1.1DamageInOneOfYour": "1 Schaden in 1 deiner Gebiete",

    // damage-2
    "damage2.2DamageInOneOfYour": "2 Schaden in 1 deiner Gebiete",

    // gain-1-time
    "gain1Time.gain1Time": "Erhalte 1 Zeit",

    // discard-cards
    "discardCards.discard2PowerCards": "2 Fähigkeiten-karten abwerfen",

    // discard-card
    "discardCard.discard1PowerCard": "1 Fähigkeiten-karte abwerfen",

    // gain-2-time
    "gain2Time.gain2Time": "Erhalte 2 Zeit",

    // days-never-were
    "daysNeverWere.gainPowerCardFromDaysThat": "Fähigkeiten-karte von Tage die nie waren erlangen",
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
      town: "Siedlung",
      city: "Stadt",
      blight: "Seuche",
      beast: "Bestien",
      beasts: "Bestien",
      disease: "Krankheit",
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
};
