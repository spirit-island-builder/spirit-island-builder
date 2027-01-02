// Polish text for the inner-page renderers. See README.md in this folder.
//
// messages: whole sentences. {name} marks a slot the renderer fills in; keep
//   every slot the English message has, in whatever order reads naturally.
// terms: single words and names, looked up by key.
/* global SIB_I18N */

SIB_I18N.pl = {
  messages: {
    // vocabulary
    "vocab.energy": "Energia",
    "vocab.turn": "Rundę",
    "vocab.cardPlay": "Zagraj jedną",
    "vocab.cardPlays": "Zagrane Karty",
    "vocab.cost": "Koszt",

    // presenceNode
    "presenceNode.payEnergyTo": "",

    // presence
    "presence.presence": "Obecnością",

    // your-presence
    "yourPresence.yourPresence": "twoją Obecnością",

    // incarna
    "incarna.empowerIncarna": "Wzmocnij Inkarna",
    "incarna.addMoveIncarnaToLandWith": "Dodaj/Przenieś Inkarna do Krainy z {iconTxt}",
    "incarna.addMoveIncarnaToLandWithPresence": "Dodaj/Przenieś Inkarna do Krainy z Obecnością",
    "incarna.addMoveIncarnaTo": "Dodaj/Przenieś Inkarna do Krainy z {iconPresence}",
    "incarna.youMayReplaceWithYourIncarna": "Możesz Zamienić {iconTxt} na twoje Inkarna",
    "incarna.moveIncarna": "Przesuń Inkarna",
    "incarna.addAAtYourIncarna": "Dodaj {iconTxt} na twoje Inkarna",
    "incarna.yourIncarna": "Twoje Inkarna",

    // add-presence
    "addPresence.landWithout": "w krainie bez {iconReqSub:gen} ",
    "addPresence.no": "bez {iconReqSub:gen} ",
    "addPresence.alsoWithout": "{iconReqSub:gen}",
    "addPresence.landWith": "w krainie z {iconReq:ins}",
    "addPresence.landWithYourPresence": "w krainie z twoją Obecnością",
    "addPresence.terrain": "{terrain:in}",
    "addPresence.anyTerrain": "{terrain:inAny}",
    "addPresence.text": "{iconReq:ins}",
    "addPresence.addAPresenceToAnyLand": "Dodaj Obecność w dowolnej krainie",
    "addPresence.addAPresence": "Dodaj Obecność {opt3}",
    "addPresence.addAPresenceTo": "Dodaj Obecność {land} {iconPreposition} {iconOpt3}",
    "addPresence.addAPresence2": "Dodaj Obecność {iconPreposition} {iconOpt3}",
    "addPresence.addAPresenceOrATo": "Dodaj Obecność lub {iconToken} {landText}",
    "addPresence.addAPresenceOrATo2": "Dodaj Obecność lub {iconToken} {landText}",
    "addPresence.addAPresenceOrATo3": "Dodaj Obecność lub {iconToken} {landText}",
    "addPresence.addAPresenceOrATo4": "Dodaj Obecność lub {iconToken} {landText}",
    "addPresence.addAPresenceAndATo": "Dodaj Obecność i {iconToken} {landText}",
    "addPresence.addAPresenceAndATo2": "Dodaj Obecność i {iconToken} {landText}",
    "addPresence.addAPresenceAndATo3": "Dodaj Obecność i {iconToken} {landText}",
    "addPresence.addAPresenceAndATo4": "Dodaj Obecność i {iconToken} {landText}",
    "addPresence.addAPresenceAndA": "Dodaj Obecność i {iconOpt3}",
    "addPresence.addAPresenceOrA": "Dodaj Obecność lub {iconOpt3}",
    "addPresence.addAInsteadOfAPresence": "Dodaj {iconOpt3} zamiast Obecności",
    "addPresence.addAPresenceToAny": "Dodaj Obecność {land}",
    "addPresence.addAPresenceTo2": "Dodaj Obecność {land}",
    "addPresence.addAPresence3": "Dodaj Obecność",
    "addPresence.atRangeEqualToShowing": " w Zasięgu równym widocznym {iconNum}",
    "addPresence.atRange": " w Zasięgu {iconNum}",

    // gain-element
    "gainElement.gain": "Otrzymaj {count} {element:gen}",
    "gainElement.gain2": "Otrzymaj {list}",

    // elements
    "elements.or": "ALBO",

    // gain-power-card
    "gainPowerCard.gainPowerCard": "Pozyskaj {numName} Kartę Mocy {txt}",
    "gainPowerCard.gainPowerCard2": "Pozyskaj {numName} Kartę Mocy",
    "gainPowerCard.gainPowerCard3": "Pozyskaj Kartę Mocy",

    // take-power-card
    "takePowerCard.takePowerCard": "Weź {numName} Kartę Mocy {txt}",
    "takePowerCard.takePowerCard2": "Weź {numName} Kartę Mocy",
    "takePowerCard.takePowerCard3": "Weź Kartę Mocy",

    // gain-energy
    "gainEnergy.gainEnergyPer": "+{txt} Energii za każde {opt4}",
    "gainEnergy.gainEnergyAndMorePer": "+{num} Energii. +{txt} za każde {opt4}",
    "gainEnergy.gainEnergyPerShowing": "+{txt} Energii za każdy widoczny {perIcon}",
    "gainEnergy.gainEnergyPer2": "+{txt} Energii za każdy {perIcon}",
    "gainEnergy.gainEnergyAndMorePerShowing":
      "Zbierz {num} Energii oraz +{txt} za każdy widoczny {perIcon}",
    "gainEnergy.gainEnergyAndMorePer2": "Zbierz {num} Energii oraz +{txt} za każdy {perIcon}",
    "gainEnergy.gainEnergy": "Zbierz Energię",

    // growth-gain-card-play
    "growthGainCardPlay.cardPlaysThisTurn": "Zagraj +{num} Karty w tej Rundzie",
    "growthGainCardPlay.cardPlayThisTurn": "Zagraj +{num} Kartę w tej Rundzie",
    "gainCardPlay.cardPlaysPerTurn": "+{num} {cardPlays}/{turn}",
    "gainCardPlay.cardPlayPerTurn": "+{num} {cardPlay}/{turn}",

    // reclaim-all
    "reclaimAll.reclaimAllCardsWith": "Odzyskaj wszystkie Karty z {iconTxt}",
    "reclaimAll.reclaimAllCards": "Odzyskaj wszystkie Karty z {iconTxt}",
    "reclaimAll.reclaimCards": "Odzyskaj Karty",

    // reclaim-one
    "reclaimOne.reclaimOneCardWith": "Odzyskaj Jedną Kartę z {iconTxt}",
    "reclaimOne.reclaimOneCard": "Odzyskaj Jedną Kartę z {iconTxt}",
    "reclaimOne.reclaimOne": "Odzyskaj Jedną",

    // reclaim-num
    "reclaimNum.reclaimCard": "Odzyskaj {num} kartę",
    "reclaimNum.reclaimCards": "Odzyskaj {num} kart",

    // reclaim-half
    "reclaimHalf.reclaimHalfRoundUp": "Odzyskaj połowę <em>(zaokrąglając w górę)</em>",

    // reclaim-custom
    "reclaimCustom.reclaim": "Odzyskaj {txt}",

    // forget-power-card
    "forgetPowerCard.forgetPowerCard": "Zapomnij Kartę Mocy",

    // discard
    "discard.discardAPowerCardWith": "Odrzuć 1 Kartę Mocy z {num}",
    "discard.discardACard": "Odrzuć 1 Kartę Mocy",

    // destroy-presence
    "destroyPresence.destroyOfYourPresence": "Zniszcz 1 ze swoich Obecności",

    // destroyed-presence
    "destroyedPresence.destroyedPresence": "Zniszczona Obecność",
    "destroyedPresence.upToDestroyedPresence": "do {iconNum} Zniszczonych Obecności",

    // make-fast
    "makeFast.oneOfYourPowersMayBe": "Jedna z twoich Mocy może być Szybka",

    // gain-card-pay-2
    "gainCardPay2.pay2EnergyToGainA": "Wydaj 2 Energii, by Pozyskać Kartę Mocy",

    // ignore-range
    "ignoreRange.youMayIgnoreRangeThisTurn": "Ignoruj Zasięg w tej Rundzie",

    // markerplus
    "markerplus.prepareElementMarker": "Przygotuj {iconNum} Znaczników Żywiołów",
    "markerplus.prepareElementMarker2": "Przygotuj 1 Znacznik Żywiołów",

    // markerminus
    "markerminus.discardElementMarker": "Odrzuć {iconNum} Znaczników Żywiołów",
    "markerminus.discardElementMarker2": "Odrzuć 1 Znacznik Żywiołów",

    // isolate
    "isolate.isolateALand": "Izoluj Krainę",
    "isolate.isolateOfYourLands": "Izoluj {iconNum} twoje krainy",
    "isolate.isolateOfYourLands2": "Izoluj 1 twoją krainę",

    // reclaim-none
    "reclaimNone.reclaimNone": "Nie Odzyskuj Karty",

    // increase-energy
    "increaseEnergy.energy": "+{num} Energii",

    // move-presence
    "movePresence.moveAPresenceAndTogether": "Przesuń Obecność i {iconTxt} jednocześnie",
    "movePresence.moveUpToPresenceTogether": "Przesuń do {txt} Obecności jednocześnie",
    "movePresence.moveAPresenceToLand": "Przesuń Obecność do {iconNum}",
    "movePresence.moveAPresence": "Przesuń Obecność",
    "movePresence.moveAPresence2": "Przesuń Obecność {num}",
    "movePresence.atRangeEqualToShowing": " w Zasięgu równym widocznym {iconNum}",

    // damage
    "damage.1DamagePerShowing": "1 Obrażenie za każdy widoczny {elementName}",
    "damage.1DamagePerInALand": "1 Obrażenie za {tokenName} w Krainie",
    "damage.damageAtRange": "{txt} Obrażeń w Zasięgu {num}",
    "damage.damageInOneOfYourLands": "1 Obrażenie w jednej z twoich Krain",

    // defend
    "defend.defendAtRange": "Obrona {defendNum} w Zasięgu {txt}",
    "defend.defendInOneOfYourLands": "Obrona {defendNum} w jednej z twoich Krain",

    // gain-range
    "gainRange.range": "+{num} Zasięgu",
    "gainRange.on": " na {txt}",
    "gainRange.rangeOnEverything": "+{num} Zasięgu na everything",

    // growth-gain-range
    "growthGainRange.yourPowersGainRangeThisTurn":
      "W tej Rundzie twoje Moce zyskują +{num} zasięgu",
    "growthGainRange.yourPowerCardsGainRangeThis":
      "W tej Rundzie twoje Karty Mocy zyskują +{num} zasięgu",
    "growthGainRange.rangeOnEverythingThisTurn":
      "+{num} zasięgu dla wszystkich twoich akcji w tej Rundzie",
    "growthGainRange.yourInnatePowersGainRangeThis":
      "W tej Rundzie twoje Wrodzone Moce zyskują +{num} zasięgu",
    "growthGainRange.rangeOnThisTurn": "W tej Rundzie {txt} zyskuje +{num} zasięgu",

    // lose-range
    "loseRange.range": "-{num} Zasięgu",
    "loseRange.on": " na {txt}",

    // growth-lose-range
    "growthLoseRange.yourPowersLoseRangeThisTurn": "W tej Rundzie twoje Moce tracą {num} zasięgu",
    "growthLoseRange.yourPowerCardsLoseRangeThis":
      "W tej Rundzie twoje Karty Mocy tracą {num} zasięgu",
    "growthLoseRange.rangeOnEverythingThisTurn":
      "-{num} zasięgu dla wszystkich twoich akcji w tej Rundzie",
    "growthLoseRange.yourInnatePowersLoseRangeThis":
      "W tej Rundzie twoje Wrodzone Moce tracą {num} zasięgu",
    "growthLoseRange.rangeOnThisTurn": "W tej Rundzie {txt} traci {num} zasięgu",

    // add-token
    "addToken.add1To1OfYour": "Dodaj 1 {iconNum} do jednej z twoich Krain",
    "addToken.addATo": "Dodaj {token} do {landtype}",
    "addToken.addAToLandWith": "Dodaj {token} do Krainy z {landtype}",
    "addToken.addATogether": "Dodaj {list} jednocześnie",
    "addToken.addA": "Dodaj {list} ",
    "addToken.addTogether": "Dodaj {iconOpt3Opt4} jednocześnie",
    "addToken.addA2": "Dodaj {iconOpt3}",

    // replace
    "replace.youMayReplaceWith": "Możesz Zamienić {iconTxt} na {iconOpt3}",
    "replace.youMayReplace1InYour":
      "Możesz Zamienić 1 {iconTxt} w jednej z Twoich krain z {iconOpt3}",

    // push
    "push.pushUpToFromALand": "Wypchnij do {iconOpt4} {iconTxt} z krainy",
    "push.pushFromA": "Wypchnij {iconOpt4} {iconTxt} z {iconOpt3}",
    "push.pushFromALandWith": "Wypchnij {iconOpt4} {iconTxt} z twojej krainy z {iconOpt3}",
    "push.pushFrom1OfYourLands": "Wypchnij {iconOpt4} {iconTxt} z twojej krainy",
    "push.pushFrom": "Wypchnij {iconOpt4} {iconTxt} z {iconOpt3}",
    "push.push1From": "Wypchnij {iconOpt4} {iconTxt} z {iconOpt3}",
    "push.pushFrom2": "Wypchnij {iconOpt4} {iconTxt} z {iconOpt3}",
    "push.pushFrom1OfYourLands2": "Wypchnij {iconOpt4} {iconTxt} z twojej krainy z {iconOpt3}",
    "push.push1From1OfYour": "Wypchnij 1 {iconTxt} z twojej krainy",

    // track-push
    "trackPush.push": "Wypchnij {iconNum}",
    "trackPush.push1From1OfYour": "Wypchnij {numName} z twojej krainy",

    // gather
    "gather.gatherUpToIntoALand": "Zgromadź do {iconOpt4} {iconTxt} w krainie",
    "gather.gatherIntoA": "Zgromadź {iconOpt4} {iconTxt} w {iconOpt3}",
    "gather.gatherIntoALandWith": "Zgromadź {iconOpt4} {iconTxt} w krainie z {iconOpt3}",
    "gather.gatherInto1OfYourLands": "Zgromadź {iconOpt4} {iconTxt} w twojej krainie",
    "gather.gatherInto": "Zgromadź {iconOpt4} {iconTxt} w {iconOpt3}",
    "gather.gather1Into": "Zgromadź 1 {iconTxt} w {iconOpt4} {iconOpt3}",
    "gather.gatherInto2": "Zgromadź {iconOpt4} {iconTxt} w {iconOpt3}",
    "gather.gatherInto1OfYourLands2": "Zgromadź {iconOpt4} {iconTxt} w twojej krainie z {iconOpt3}",
    "gather.gather1Into1OfYour": "Zgromadź 1 {iconTxt} w twojej krainie",

    // track-gather
    "trackGather.gather": "Zgromadź {iconNum}",
    "trackGather.gather1Into1OfYour": "Zgromadź 1 {subText} w twojej krainie",

    // growth-fear
    "growthFear.generateFearPer": "{num} Strachu za każde {opt4}",
    "growthFear.generateFearAndMorePer": "{num} Strachu i +{txt} Strachu za każde {opt4} ",
    "growthFear.generateFearPerShowing": "{txt} Strachu za każdy widoczny {perIcon}",
    "growthFear.generateFearPer2": "{txt} Strachu za każdy {perIcon}",
    "growthFear.generateFearAndMorePerShowing":
      "{num} Strachu i +{txt} za każdy widoczny {perIcon}",
    "growthFear.generateFearAndMorePer2": "{num} Strachu i +{txt} za każdy {perIcon}",
    "growthFear.generateFear": "Generujesz Strach",

    // damage-1
    "damage1.1DamageInOneOfYour": "1 Obrażenie w jednej z twoich Krain",

    // damage-2
    "damage2.2DamageInOneOfYour": "2 Obrażenia w jednej z twoich Krain",

    // gain-1-time
    "gain1Time.gain1Time": "Zyskaj 1 Jednostkę Czasu",

    // discard-cards
    "discardCards.discard2PowerCards": "Odrzuć 2 Karty Mocy",

    // discard-card
    "discardCard.discard1PowerCard": "Odrzuć 1 Kartę Mocy",

    // gain-2-time
    "gain2Time.gain2Time": "Zyskaj 2 Jednostki Czasu",

    // days-never-were
    "daysNeverWere.gainPowerCardFromDaysThat":
      "Pozyskaj Kartę Mocy z Dni, Które Nigdy Nie Nadeszły",
    // adversary panel headings
    "adversary.baseDifficulty": "PODSTAWOWY POZIOM TRUDNOŚCI",
    "adversary.additionalLossCondition": "Dodatkowy Warunek Porażki",
    "adversary.specialRule": "Specjalna Zasada",
    "adversary.none": "Brak",
    "adversary.difficulty": "Poziom Trudności",
    "adversary.fearCards": "Karty Strachu",
    "adversary.cumulative": "kumulatywne",
    "adversary.escalation": "Eskalacja",
    "adversary.level": "Poziom",
    "adversary.gameEffects": "Efekty Gry",

    // spirit board back headings
    "lore.setup": "PRZYGOTOWANIE GRY",
    "lore.playstyle": "STYL GRY",
    "lore.complexity": "ZŁOŻONOŚĆ",
    "lore.summary": "PODSUMOWANIE MOCY",
    "lore.offense": "ATAK",
    "lore.control": "KONTROLA",
    "lore.fear": "STRACH",
    "lore.defense": "OBRONA",
    "lore.utility": "WSZECHSTRONNOŚĆ",
    "lore.uses": "UŻYWA",
  },
  terms: {
    land: {
      "ocean": "Ocean",
      "oceans": "Ocean",
      "mountain": "Góry",
      "jungle": "Dżungla",
      "sand": "Pustynia",
      "sands": "Pustynia",
      "wetland": "Mokradła",
      "jungle-wetland": "Dżungla lub Mokradła",
      "wetland-jungle": "Mokradła lub Dżungla",
      "jungle-sand": "Dżungla lub Pustynia",
      "sand-jungle": "Dżungla lub Pustynia",
      "jungle-sands": "Dżungla lub Pustynia",
      "sands-jungle": "Dżungla lub Pustynia",
      "sand-wetland": "Pustynia lub Mokradła",
      "wetland-sand": "Pustynia lub Mokradła",
      "sands-wetland": "Pustynia lub Mokradła",
      "wetland-sands": "Pustynia lub Mokradła",
      "mountain-jungle": "Góry lub Dżungla",
      "jungle-mountain": "Góry lub Dżungla",
      "mountain-wetland": "Góry lub Mokradła",
      "wetland-mountain": "Góry lub Mokradła",
      "mountain-sand": "Góry lub Pustynia",
      "sand-mountain": "Góry lub Pustynia",
      "mountain-sands": "Góry lub Pustynia",
      "sands-mountain": "Góry lub Pustynia",
      "inland": "Wewnętrzna",
      "coastal": "Nadbrzeżna",
      "inland-land": "w Wewnętrznej krainie",
      "coastal-land": "w Nadbrzeżnej krainie",
      "land": "kraina",
      "invaders": "Najeźdźcy",
    },
    element: {
      sun: "słońce",
      moon: "księżyc",
      fire: "ogień",
      air: "powietrze",
      plant: "roślinność",
      water: "woda",
      earth: "ziemia",
      animal: "zwierzęcość",
      star: "źródło mocy",
      any: "dowolne",
      copy: "Żywioł, którego masz co najmniej 1",
    },
    cardType: {
      major: "Większą",
      minor: "Mniejszą",
      unique: "Unikalną",
    },
    token: {
      explorer: "odkrywca",
      town: "osada",
      city: "miasto",
      blight: "zaraza",
      beast: "bestie",
      beasts: "bestie",
      disease: "choroba",
      wilds: "dzicz",
      badland: "pustkowia",
      badlands: "pustkowia",
      strife: "niezgoda",
      vitality: "witalność",
    },
    conjunction: {
      and: "i",
      or: "lub",
      at: "w",
      from: "z",
    },
    infoTitle: {
      speed: "SZYBKOŚĆ",
      range: "ZASIĘG",
      land: "CEL (KRAINA)",
      spirit: "CEL",
      threshold: "JEŚLI MASZ",
    },
    sectionTitle: {
      growth: "ROZWÓJ",
      presence: "OBECNOŚĆ",
      innate: "WRODZONE MOCE",
      special: "SPECJALNE ZASADY",
    },
  },
  // Grammatical forms of terms. A message asks for one as {slot:form}; a term
  // with no entry here prints in its base form.
  forms: {
    // where a Presence is added: preposition and locative
    in: {
      "ocean": "w Oceanie",
      "oceans": "w Oceanie",
      "mountain": "w Górach",
      "jungle": "w Dżungli",
      "sand": "na Pustyni",
      "sands": "na Pustyni",
      "wetland": "na Mokradłach",
      "jungle-wetland": "w Dżungli lub na Mokradłach",
      "wetland-jungle": "na Mokradłach lub w Dżungli",
      "jungle-sand": "w Dżungli lub na Pustyni",
      "sand-jungle": "w Dżungli lub na Pustyni",
      "jungle-sands": "w Dżungli lub na Pustyni",
      "sands-jungle": "w Dżungli lub na Pustyni",
      "sand-wetland": "na Pustyni lub na Mokradłach",
      "wetland-sand": "na Pustyni lub na Mokradłach",
      "sands-wetland": "na Pustyni lub na Mokradłach",
      "wetland-sands": "na Pustyni lub na Mokradłach",
      "mountain-jungle": "w Górach lub w Dżungli",
      "jungle-mountain": "w Górach lub w Dżungli",
      "mountain-wetland": "w Górach lub na Mokradłach",
      "wetland-mountain": "w Górach lub na Mokradłach",
      "mountain-sand": "w Górach lub na Pustyni",
      "sand-mountain": "w Górach lub na Pustyni",
      "mountain-sands": "w Górach lub na Pustyni",
      "sands-mountain": "w Górach lub na Pustyni",
    },
    // the same with "any"
    inAny: {
      "ocean": "w dowolnym Oceanie",
      "oceans": "w dowolnym Oceanie",
      "mountain": "w dowolnych Górach",
      "jungle": "w dowolnej Dżungli",
      "sand": "na dowolnej Pustyni",
      "sands": "na dowolnej Pustyni",
      "wetland": "na dowolnych Mokradłach",
      "jungle-wetland": "w dowolnej Dżungli lub na dowolnych Mokradłach",
      "wetland-jungle": "na dowolnych Mokradłach lub w dowolnej Dżungli",
      "jungle-sand": "w dowolnej Dżungli lub na dowolnej Pustyni",
      "sand-jungle": "w dowolnej Dżungli lub na dowolnej Pustyni",
      "jungle-sands": "w dowolnej Dżungli lub na dowolnej Pustyni",
      "sands-jungle": "w dowolnej Dżungli lub na dowolnej Pustyni",
      "sand-wetland": "na dowolnej Pustyni lub na dowolnych Mokradłach",
      "wetland-sand": "na dowolnej Pustyni lub na dowolnych Mokradłach",
      "sands-wetland": "na dowolnej Pustyni lub na dowolnych Mokradłach",
      "wetland-sands": "na dowolnej Pustyni lub na dowolnych Mokradłach",
      "mountain-jungle": "w dowolnych Górach lub w dowolnej Dżungli",
      "jungle-mountain": "w dowolnych Górach lub w dowolnej Dżungli",
      "mountain-wetland": "w dowolnych Górach lub na dowolnych Mokradłach",
      "wetland-mountain": "w dowolnych Górach lub na dowolnych Mokradłach",
      "mountain-sand": "w dowolnych Górach lub na dowolnej Pustyni",
      "sand-mountain": "w dowolnych Górach lub na dowolnej Pustyni",
      "mountain-sands": "w dowolnych Górach lub na dowolnej Pustyni",
      "sands-mountain": "w dowolnych Górach lub na dowolnej Pustyni",
    },
    // instrumental, after "z" (with)
    ins: {
      "dahan": "Dahanami",
      "invaders": "Najeźdźcami",
      "explorer": "Odkrywcami",
      "town": "Osadami",
      "city": "Miastami",
      "blight": "Zarazą",
      "beast": "Bestiami",
      "beasts": "Bestiami",
      "disease": "Chorobą",
      "wilds": "Dziczą",
      "badland": "Pustkowiami",
      "badlands": "Pustkowiami",
      "strife": "Niezgodą",
      "vitality": "Witalnością",
      "presence": "Obecnością",
      "your-presence": "twoją Obecnością",
    },
    // genitive: after "bez" (without), and an element after a number from 2 to 4
    gen: {
      dahan: "Dahan",
      invaders: "Najeźdźców",
      explorer: "Odkrywców",
      town: "Osad",
      city: "Miast",
      blight: "Zarazy",
      beast: "Bestii",
      beasts: "Bestii",
      disease: "Choroby",
      wilds: "Dziczy",
      badland: "Pustkowi",
      badlands: "Pustkowi",
      strife: "Niezgody",
      vitality: "Witalności",
      presence: "Obecności",
      sun: "Słońca",
      moon: "Księżyca",
      fire: "Ognia",
      air: "Powietrza",
      water: "Wody",
      earth: "Ziemi",
      plant: "Roślinności",
      animal: "Zwierzęcości",
    },
  },
};
