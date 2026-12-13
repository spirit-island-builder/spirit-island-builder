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
    "incarna.addMoveIncarnaToLandWith": "Füge hinzu/Verschiebe Incarna in ein Gebiet mit {iconTxt}",
    "incarna.addMoveIncarnaTo": "Füge hinzu/Verschiebe Incarna in {iconTxt}",
    "incarna.youMayReplaceWithYourIncarna": "Du darfst {iconTxt} durch dein Incarna ersetzen",
    "incarna.moveIncarna": "Bewege Incarna",
    "incarna.addAAtYourIncarna": "Füge ein {iconTxt} zu deinem Incarna hinzu",
    "incarna.yourIncarna": "Dein Incarna",

    // add-presence
    "addPresence.landWithout": "Land ohne {iconReqSub} ",
    "addPresence.no": "keine {iconReqSub} ",
    "addPresence.landWith": "Land mit {iconReq}",
    "addPresence.text": "{iconReq}",
    "addPresence.addAPresenceToAnyLand": "Füge eine Präsenz auf einem beliebigen Land hinzu",
    "addPresence.addAPresence": "Füge eine Präsenz hinzu {opt3}",
    "addPresence.addAPresenceTo": "Füge eine Präsenz auf {land} {iconPreposition} {iconOpt3} hinzu",
    "addPresence.addAPresence2": "Füge eine Präsenz {iconPreposition} {iconOpt3} hinzu",
    "addPresence.addAPresenceOrATo":
      "Füge eine Präsenz oder ein {iconToken} auf einem beliebigen {landText} hinzu",
    "addPresence.addAPresenceOrATo2":
      "Füge eine Präsenz oder ein {iconToken} auf einem beliebigen {landText} hinzu",
    "addPresence.addAPresenceOrATo3": "Füge eine Präsenz oder ein {iconToken} auf {landText} hinzu",
    "addPresence.addAPresenceOrATo4": "Füge eine Präsenz oder ein {iconToken} auf {landText} hinzu",
    "addPresence.addAPresenceAndATo":
      "Füge eine Präsenz und ein {iconToken} auf einem beliebigen {landText} hinzu",
    "addPresence.addAPresenceAndATo2":
      "Füge eine Präsenz und ein {iconToken} auf einem beliebigen {landText} hinzu",
    "addPresence.addAPresenceAndATo3": "Füge eine Präsenz und ein {iconToken} auf {landText} hinzu",
    "addPresence.addAPresenceAndATo4": "Füge eine Präsenz und ein {iconToken} auf {landText} hinzu",
    "addPresence.addAPresenceAndA": "Füge eine Präsenz und ein {iconOpt3} hinzu",
    "addPresence.addAPresenceOrA": "Füge eine Präsenz oder ein {iconOpt3} hinzu",
    "addPresence.addAInsteadOfAPresence": "Füge ein {iconOpt3} statt einer Präsenz hinzu",
    "addPresence.addAPresenceToAny": "Ergänze um eine Präsenz ",
    "addPresence.addAPresenceTo2": "Füge eine Präsenz hinzu ",
    "addPresence.addAPresence3": "Füge eine Präsenz hinzu",
    "addPresence.atRangeEqualToShowing": " mit Reichweite gleich ausliegender {iconNum}",
    "addPresence.atRange": " mit Reichweite {iconNum}",

    // gain-element
    "gainElement.gain": "Erhalte {iconNumTxt}",
    "gainElement.gain2": "Erhalte {list}",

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
    "gainEnergy.gainEnergyPer": "Erhalte {txt} Energie pro {opt4} ",
    "gainEnergy.gainEnergyAndMorePer": "Erhalte {num} Energie und +{txt} mehr pro {opt4}",
    "gainEnergy.gainEnergyPerShowing": "Erhalte {txt} Energie pro ausliegendem {perIcon}",
    "gainEnergy.gainEnergyPer2": "Erhalte {txt} Energie pro {perIcon}",
    "gainEnergy.gainEnergyAndMorePerShowing":
      "Erhalte {num} Energie und +{txt} mehr pro ausliegender {perIcon} ",
    "gainEnergy.gainEnergyAndMorePer2": "Erhalte {num} Energie und +{txt} mehr pro {perIcon}",
    "gainEnergy.gainEnergy": "Erhalte Energie",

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
    "reclaimNum.reclaimCard": "{num} Karte zurücknehmen",
    "reclaimNum.reclaimCards": "{num} Karten zurücknehmen",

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
    "movePresence.moveAPresenceAndTogether": "Verschiebe gemeinsam 1 Präsenz und 1 {iconTxt}",
    "movePresence.moveUpToPresenceTogether": "Bewege bis zu {txt} Präsenzen gemeinsam",
    "movePresence.moveAPresenceToLand": "Verschiebe eine Präsenz in das Gebiet {iconNum}",
    "movePresence.moveAPresence": "Präsenz {num} bewegen",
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
      "mountain": "Berg",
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
      "mountain-jungle": "Berg oder Dschungel",
      "jungle-mountain": "Berg oder Dschungel",
      "mountain-wetland": "Berg oder Sumpf",
      "wetland-mountain": "Berg oder Sumpf",
      "mountain-sand": "Berg oder Wüste",
      "sand-mountain": "Berg oder Wüste",
      "mountain-sands": "Berg oder Wüste",
      "sands-mountain": "Berg oder Wüste",
      "inland": "Binnengebiet",
      "coastal": "Küste",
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
