// Hungarian text for the inner-page renderers. See README.md in this folder.
//
// messages: whole sentences. {name} marks a slot the renderer fills in; keep
//   every slot the English message has, in whatever order reads naturally.
// terms: single words and names, looked up by key.
/* global SIB_I18N */

SIB_I18N.hu = {
  messages: {
    // vocabulary
    "vocab.energy": "Energia",
    "vocab.turn": "Forduló",
    "vocab.cardPlay": "Kártyakijátszás",
    "vocab.cardPlays": "Kijátszható kártyák",
    "vocab.cost": "Költség",

    // presenceNode
    "presenceNode.payEnergyTo": "",

    // presence
    "presence.presence": "Jelenléted",

    // your-presence
    "yourPresence.yourPresence": "Jelenléted",

    // incarna
    "incarna.empowerIncarna": "Megtestesülés Megerősítése",
    "incarna.addMoveIncarnaToLandWith":
      "Megtestesülés Lerakása/Mozgatása egy területre, ahol van {iconTxt}",
    "incarna.addMoveIncarnaToLandWithPresence":
      "Megtestesülés Lerakása/Mozgatása egy területre, ahol van Jelenléted",
    "incarna.addMoveIncarnaTo":
      "Megtestesülés Lerakása/Mozgatása egy területre, ahol van {iconPresence}",
    "incarna.youMayReplaceWithYourIncarna": "Lecserélheted egy {iconTxt}-ed a Megtestesülésedre",
    "incarna.moveIncarna": "Megtestesülés Mozgatása",
    "incarna.addAAtYourIncarna": "Rakj le egy {iconTxt}-t a Megtestesülésedre",
    "incarna.yourIncarna": "a Megtestesülésed",

    // add-presence
    "addPresence.landWithout": "{iconReqSub} nélküli terület ",
    "addPresence.no": "{iconReqSub} nélküli ",
    "addPresence.alsoWithout": "{iconReqSub}",
    "addPresence.landWith": ", ahol van {iconReq}",
    "addPresence.landWithYourPresence": ", ahol van Jelenléted",
    "addPresence.terrain": "{terrain}",
    "addPresence.anyTerrain": "{terrain}",
    "addPresence.text": "{iconReq}",
    "addPresence.addAPresenceToAnyLand": "Jelenlét lerakása",
    "addPresence.addAPresence": "Jelenlét lerakása {opt3}",
    "addPresence.addAPresenceTo": "Jelenlét lerakása {land} területre {iconOpt3} {iconPreposition}",
    "addPresence.addAPresence2": "Jelenlét lerakása {iconPreposition} {iconOpt3}",
    "addPresence.addAPresenceOrATo": "Jelenlét vagy {iconToken} lerakása bármely {landText}",
    "addPresence.addAPresenceOrATo2": "Jelenlét vagy {iconToken} lerakása bármely {landText}",
    "addPresence.addAPresenceOrATo3": "Jelenlét vagy {iconToken} lerakása {landText}",
    "addPresence.addAPresenceOrATo4": "Jelenlét vagy {iconToken} lerakása {landText}",
    "addPresence.addAPresenceAndATo": "Jelenlét és {iconToken} lerakása bármely {landText}",
    "addPresence.addAPresenceAndATo2": "Jelenlét és {iconToken} lerakása bármely {landText}",
    "addPresence.addAPresenceAndATo3": "Jelenlét és {iconToken} lerakása {landText}",
    "addPresence.addAPresenceAndATo4": "Jelenlét és {iconToken} lerakása {landText}",
    "addPresence.addAPresenceAndA": "Jelenlét és {iconOpt3} lerakása",
    "addPresence.addAPresenceOrA": "Jelenlét vagy {iconOpt3} lerakása",
    "addPresence.addAInsteadOfAPresence": "{iconOpt3} lerakása Jelenlét helyett",
    "addPresence.addAPresenceToAny": "Jelenlét lerakása bármely {land}",
    "addPresence.addAPresenceTo2": "Jelenlét lerakása {land}",
    "addPresence.addAPresence3": "Jelenlét lerakása",
    "addPresence.atRangeEqualToShowing": " a látható {iconNum}-nek megfelelő távolságra",
    "addPresence.atRange": " {iconNum} távolságra",

    // gain-element
    "gainElement.gain": "{iconNumTxt} szerzése",
    "gainElement.gain2": "{list} szerzése",

    // elements
    "elements.or": "VAGY",

    // gain-power-card
    "gainPowerCard.gainPowerCard": "{numName} Erőkártya szerzése {txt}",
    "gainPowerCard.gainPowerCard2": "{numName} Erőkártya szerzése",
    "gainPowerCard.gainPowerCard3": "Erőkártya szerzése",

    // take-power-card
    "takePowerCard.takePowerCard": "{numName} Erőkártya elvétele {txt}",
    "takePowerCard.takePowerCard2": "{numName} Erőkártya elvétele",
    "takePowerCard.takePowerCard3": "Erőkártya elvétele",

    // gain-energy
    "gainEnergy.gainEnergyPer": "Szerzel {txt} Energiát minden {opt4} után",
    "gainEnergy.gainEnergyAndMorePer": "Szerzel {num} Energiát és +{txt}-t minden {opt4} után",
    "gainEnergy.gainEnergyPerShowing": "Szerzel {txt} Energiát minden látható {perIcon} után",
    "gainEnergy.gainEnergyPer2": "Szerzel {txt} Energiát minden {perIcon} után",
    "gainEnergy.gainEnergyAndMorePerShowing":
      "Szerzel {num} Energiát és +{txt} minden látható {perIcon} után",
    "gainEnergy.gainEnergyAndMorePer2": "Szerzel {num} Energiát és +{txt}-t minden {perIcon} után",
    "gainEnergy.gainEnergy": "Energia szerzése",

    // growth-gain-card-play
    "growthGainCardPlay.cardPlaysThisTurn": " +{num} kijátszható kártya ebben a fordulóban",
    "growthGainCardPlay.cardPlayThisTurn": " +{num} kijátszható kártya ebben a fordulóban",
    "gainCardPlay.cardPlaysPerTurn": "+{num} {cardPlays}/{turn}",
    "gainCardPlay.cardPlayPerTurn": "+{num} {cardPlay}/{turn}",

    // reclaim-all
    "reclaimAll.reclaimAllCardsWith": "Kártyák visszavétele, amin van {iconTxt}",
    "reclaimAll.reclaimAllCards": "Kártyák visszavétele, amin van {iconTxt}",
    "reclaimAll.reclaimCards": "Kártyák visszavétele",

    // reclaim-one
    "reclaimOne.reclaimOneCardWith": "Egy Erőkártya visszavétele, amin van {iconTxt}",
    "reclaimOne.reclaimOneCard": "Egy Erőkártya visszavétele, amin van {iconTxt}",
    "reclaimOne.reclaimOne": "Egy Erőkártya visszavétele",

    // reclaim-num
    "reclaimNum.reclaimCard": "{num} lap visszavételezése",
    "reclaimNum.reclaimCards": "{num} lap visszavételezése",

    // reclaim-half
    "reclaimHalf.reclaimHalfRoundUp":
      "Erőkártyák felének visszavétele <em>(felfelé kerekítve)</em>",

    // reclaim-custom
    "reclaimCustom.reclaim": "{txt} visszavétele",

    // forget-power-card
    "forgetPowerCard.forgetPowerCard": "Erőkártya elfelejtése",

    // discard
    "discard.discardAPowerCardWith": "Erőkártya eldobása, amin van {num}",
    "discard.discardACard": "Erőkártya eldobása",

    // destroy-presence
    "destroyPresence.destroyOfYourPresence": "{num} Jelenléted Elpusztítása",

    // destroyed-presence
    "destroyedPresence.destroyedPresence": "Elpusztított Jelenlét",
    "destroyedPresence.upToDestroyedPresence": "legfeljebb {iconNum} Elpusztított Jelenlét",

    // make-fast
    "makeFast.oneOfYourPowersMayBe": "Egy Erőd ehet Gyors",

    // gain-card-pay-2
    "gainCardPay2.pay2EnergyToGainA": "Fizess 2 Energiát, hogy szerezz 1 Erőkártyát",

    // ignore-range
    "ignoreRange.youMayIgnoreRangeThisTurn":
      "A távolságokat figyelmen kívül hagyhatod ebben a fordulóban",

    // markerplus
    "markerplus.prepareElementMarker": "Készíts elő {iconNum} Elemjelzőt{plural}",
    "markerplus.prepareElementMarker2": "Készíts elő {iconNum} Elemjelzőt{plural}",

    // markerminus
    "markerminus.discardElementMarker": "Dobj el {iconNum} Elemjelzőt{plural}",
    "markerminus.discardElementMarker2": "Dobj el {iconNum} Elemjelzőt{plural}",

    // isolate
    "isolate.isolateALand": "Izolálj egy területet",
    "isolate.isolateOfYourLands": "Izoláld {iconNum} területedet",
    "isolate.isolateOfYourLands2": "Izoláld {iconNum} területedet",

    // reclaim-none
    "reclaimNone.reclaimNone": "Nem vehetsz vissza",

    // increase-energy
    "increaseEnergy.energy": "+{num} Energia",

    // move-presence
    "movePresence.moveAPresenceAndTogether": "Jelenlét és {iconTxt} mozgatása együtt",
    "movePresence.moveUpToPresenceTogether": "Legfeljebb {txt} Jelenlét mozgatása együtt",
    "movePresence.moveAPresenceToLand": "Jelenlét mozgatása {iconNum} területre",
    "movePresence.moveAPresence": "Jelenlét mozgatása",
    "movePresence.moveAPresence2": "Jelenlét mozgatása {num}",
    "movePresence.atRangeEqualToShowing": " a látható {iconNum}-nek megfelelő távolságra",

    // damage
    "damage.1DamagePerShowing": "1 Sebzés minden látható {elementName} után",
    "damage.1DamagePerInALand": "1 Sebzés / {tokenName} egy Területen",
    "damage.damageAtRange": "{txt} Sebzés {num} távolságra",
    "damage.damageInOneOfYourLands": "{num} Sebzés az egyik területeden",

    // defend
    "defend.defendAtRange": "Védelem {defendNum} {txt} távolságra",
    "defend.defendInOneOfYourLands": "Védelem {defendNum} az egyik területeden",

    // gain-range
    "gainRange.range": "+{num} távolság",
    "gainRange.on": " {txt} területre",
    "gainRange.rangeOnEverything": "+{num} távolság everything területre",

    // growth-gain-range
    "growthGainRange.yourPowersGainRangeThisTurn":
      "+{num} távolság minden Erődre ebben a fordulóban",
    "growthGainRange.yourPowerCardsGainRangeThis":
      "+{num} távolság minden Erőkártyádra ebben a fordulóban",
    "growthGainRange.rangeOnEverythingThisTurn": "+{num} távolság mindenre ebben a fordulóban",
    "growthGainRange.yourInnatePowersGainRangeThis":
      "+{num} távolság az Ősi Erőidre ebben a fordulóban",
    "growthGainRange.rangeOnThisTurn": "+{num} távolság {txt} ebben a fordulóban",

    // lose-range
    "loseRange.range": "-{num} távolság",
    "loseRange.on": " {txt} területre",

    // growth-lose-range
    "growthLoseRange.yourPowersLoseRangeThisTurn":
      "{num} távolságot veszít minden Erőd ebben a fordulóban",
    "growthLoseRange.yourPowerCardsLoseRangeThis":
      "{num} távolságot veszít minden Erőkártyád ebben a fordulóban",
    "growthLoseRange.rangeOnEverythingThisTurn": "-{num} távolság mindenre ebben a fordulóban",
    "growthLoseRange.yourInnatePowersLoseRangeThis":
      "{num} távolságot veszítenek az Ősi Erőid ebben a fordulóban",
    "growthLoseRange.rangeOnThisTurn": "-{num} távolság {txt} ebben a fordulóban",

    // add-token
    "addToken.add1To1OfYour": "Rakj le 1 {iconNum} jelzőt az egyik területedre",
    "addToken.addATo": "Rakj le egy {token} jelzőt {landtype} területre",
    "addToken.addAToLandWith": "Rakj le egy {token} jelzőt egy területre, ahol van {landtype}",
    "addToken.addATogether": "Rakj le egy {list} együtt",
    "addToken.addA": "Rakj le egy {list} ",
    "addToken.addTogether": "Rakj le {iconOpt3Opt4} jelzőket együtt",
    "addToken.addA2": "Rakj le egy {iconOpt3} jelzőt",

    // replace
    "replace.youMayReplaceWith": "Lecserélhetsz egy {iconTxt}-t egy {iconOpt3} jelzőre",
    "replace.youMayReplace1InYour":
      "Lecserélhetsz 1 {iconTxt}-t az egyik területeden egy {iconOpt3} jelzőre",

    // push
    "push.pushUpToFromALand": "Tolj el legfeljebb {iconOpt4} {iconTxt} jelzőt egy területről",
    "push.pushFromA": "Tolj el egy {iconOpt4} {iconTxt} jelzőt {iconOpt3} területről",
    "push.pushFromALandWith":
      "Tolj el egy {iconOpt4} {iconTxt} jelzőt egy területről, ahol van {iconOpt3}",
    "push.pushFrom1OfYourLands": "Tolj el egy {iconOpt4} {iconTxt} jelzőt az egyik területedről",
    "push.pushFrom": "Tolj el {iconOpt4} {iconTxt} jelzőt {iconOpt3} területről",
    "push.push1From": "Tolj el 1 {iconTxt} jelzőt {iconOpt4} {iconOpt3}",
    "push.pushFrom2": "Tolj el egy {iconOpt4} {iconTxt} jelzőt {iconOpt3} területről",
    "push.pushFrom1OfYourLands2":
      "Tolj el egy {iconOpt4} {iconTxt} jelzőt az egyik területedről, ahol van {iconOpt3}",
    "push.push1From1OfYour": "Tolj el 1 {iconTxt} jelzőt az egyik területedről",

    // track-push
    "trackPush.push": "Told el a {iconNum}-t",
    "trackPush.push1From1OfYour": "Tolj el 1 {subText}-t az egyik területedről",

    // gather
    "gather.gatherUpToIntoALand":
      "Gyűjts össze legfeljebb {iconOpt4} {iconTxt} jelzőt egy területre",
    "gather.gatherIntoA": "Gyűjts össze egy {iconOpt4} {iconTxt} jelzőt {iconOpt3} területre",
    "gather.gatherIntoALandWith":
      "Gyűjts össze egy {iconOpt4} {iconTxt} jelzőt egy területre, ahol van {iconOpt3}",
    "gather.gatherInto1OfYourLands":
      "Gyűjts össze egy {iconOpt4} {iconTxt} jelzőt az egyik területedre",
    "gather.gatherInto": "Gyűjts össze {iconOpt4} {iconTxt} jelzőt {iconOpt3} területre",
    "gather.gather1Into": "Gyűjts össze 1 {iconTxt} jelzőt {iconOpt4} {iconOpt3}",
    "gather.gatherInto2": "Gyűjts össze egy {iconOpt4} {iconTxt} jelzőt {iconOpt3} területre",
    "gather.gatherInto1OfYourLands2":
      "Gyűjts össze egy {iconOpt4} {iconTxt} jelzőt az egyik területedre, ahol van {iconOpt3}",
    "gather.gather1Into1OfYour": "Gyűjts össze 1 {iconTxt} jelzőt az egyik területedre",

    // track-gather
    "trackGather.gather": "Gyűjtsd össze a {iconNum}-t",
    "trackGather.gather1Into1OfYour": "Gyűjts össze 1 {subText}-t az egyik területedre",

    // growth-fear
    "growthFear.generateFearPer": "Generálj {txt} Félelmet minden {opt4} után",
    "growthFear.generateFearAndMorePer": "Generálj {num} Félelmet +{txt} minden {opt4} után",
    "growthFear.generateFearPerShowing": "Generálj {txt} Félelmet minden látható {perIcon} után",
    "growthFear.generateFearPer2": "Generálj {txt} Félelmet minden {perIcon} után",
    "growthFear.generateFearAndMorePerShowing":
      "Generálj {num} Félelmet +{txt} minden látható {perIcon} után",
    "growthFear.generateFearAndMorePer2": "Generálj {num} Félelmet +{txt} minden {perIcon} után",
    "growthFear.generateFear": "Generálj Félelmet",

    // damage-1
    "damage1.1DamageInOneOfYour": "1 Sebzés az egyik területeden",

    // damage-2
    "damage2.2DamageInOneOfYour": "2 Sebzés az egyik területeden",

    // gain-1-time
    "gain1Time.gain1Time": "Szerzel 1 Időt",

    // discard-cards
    "discardCards.discard2PowerCards": "2 Erőkártya eldobása",

    // discard-card
    "discardCard.discard1PowerCard": "Erőkártya eldobása",

    // gain-2-time
    "gain2Time.gain2Time": "Szerzel 2 Időt",

    // days-never-were
    "daysNeverWere.gainPowerCardFromDaysThat": "Erőkártya szerzése a Sosem Volt Napok pakliból",
    // adversary panel headings
    "adversary.baseDifficulty": "ALAPNEHÉZSÉG",
    "adversary.additionalLossCondition": "További Vereségfeltétel",
    "adversary.specialRule": "Különleges Szabály",
    "adversary.none": "Nincs",
    "adversary.difficulty": "Nehézség",
    "adversary.fearCards": "Félelem Kártyák",
    "adversary.cumulative": "halmozott",
    "adversary.escalation": "Eszkaláció",
    "adversary.level": "Szint",
    "adversary.gameEffects": "Játékhatások",

    // spirit board back headings
    "lore.setup": "ELŐKÉSZÜLETEK",
    "lore.playstyle": "JÁTÉKSTÍLUS",
    "lore.complexity": "ÖSSZETETTSÉG",
    "lore.summary": "ERŐINEK ÖSSZEGZÉSE",
    "lore.offense": "TÁMADÁS",
    "lore.control": "IRÁNYÍTÁS",
    "lore.fear": "FÉLELEM",
    "lore.defense": "VÉDELEM",
    "lore.utility": "EGYÉB",
    "lore.uses": "HASZNÁL",
  },
  terms: {
    land: {
      "ocean": "Óceán",
      "oceans": "Óceán",
      "mountain": "Hegyvidék",
      "jungle": "Őserdő",
      "sand": "Sivatag",
      "sands": "Sivatag",
      "wetland": "Mocsár",
      "jungle-wetland": "Őserdő vagy Mocsár",
      "wetland-jungle": "Őserdő vagy Mocsár",
      "jungle-sand": "Őserdő vagy Sivatag",
      "sand-jungle": "Őserdő vagy Sivatag",
      "jungle-sands": "Őserdő vagy Sivatag",
      "sands-jungle": "Őserdő vagy Sivatag",
      "sand-wetland": "Sivatag vagy Mocsár",
      "wetland-sand": "Sivatag vagy Mocsár",
      "sands-wetland": "Sivatag vagy Mocsár",
      "wetland-sands": "Sivatag vagy Mocsár",
      "mountain-jungle": "Hegyvidék vagy Őserdő",
      "jungle-mountain": "Hegyvidék vagy Őserdő",
      "mountain-wetland": "Hegyvidék vagy Mocsár",
      "wetland-mountain": "Hegyvidék vagy Mocsár",
      "mountain-sand": "Hegyvidék vagy Sivatag",
      "sand-mountain": "Hegyvidék vagy Sivatag",
      "mountain-sands": "Hegyvidék vagy Sivatag",
      "sands-mountain": "Hegyvidék vagy Sivatag",
      "inland": "Belső",
      "coastal": "Tengerparti",
      "inland-land": "Belső Terület",
      "coastal-land": "Tengerparti Terület",
      "land": "terület",
      "invaders": "Telepesek",
    },
    element: {
      sun: "Nap",
      moon: "Hold",
      fire: "Tűz",
      air: "Levegő",
      plant: "Növény",
      water: "Víz",
      earth: "Föld",
      animal: "Állat",
      star: "Elem",
      any: "Bármi",
      copy: "Elem, amiből legalább 1 van",
    },
    cardType: {
      major: "Nagyobb",
      minor: "Kisebb",
      unique: "Egyedi",
    },
    token: {
      explorer: "Felfedező",
      town: "Falu",
      city: "Város",
      blight: "Métely",
      beast: "Fenevad",
      beasts: "Fenevad",
      disease: "Betegség",
      wilds: "Vadon",
      badland: "Pusztaság",
      badlands: "Pusztaság",
      strife: "Viszály",
      vitality: "Vitalitás",
    },
    conjunction: {
      and: "és",
      or: "vagy",
      at: "-nál/-nél",
      from: "-ról/-ről",
    },
    infoTitle: {
      speed: "SEBESSÉG",
      range: "TÁVOLSÁG",
      land: "CÉLTERÜLET",
      spirit: "CÉLPONT",
      threshold: "Ha kijátszottál",
    },
    sectionTitle: {
      growth: "NÖVEKEDÉS",
      presence: "JELENLÉT",
      innate: "ŐSI ERŐK",
      special: "KÜLÖNLEGES SZABÁLYOK",
    },
  },
};
