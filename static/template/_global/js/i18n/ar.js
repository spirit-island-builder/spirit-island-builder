// Arabic text for the inner-page renderers. See README.md in this folder.
//
// messages: whole sentences. {name} marks a slot the renderer fills in; keep
//   every slot the English message has, in whatever order reads naturally.
// terms: single words and names, looked up by key.
/* global SIB_I18N */

SIB_I18N.ar = {
  messages: {
    // vocabulary
    "vocab.energy": "طاقة",
    "vocab.turn": "دور",
    "vocab.cardPlay": "استخدام البطاقة",
    "vocab.cardPlays": "استخدامات البطاقة",
    "vocab.cost": "التكلفة",

    // presenceNode
    "presenceNode.payEnergyTo": "",

    // presence
    "presence.presence": "حضور",

    // your-presence
    "yourPresence.yourPresence": "حضورك",

    // incarna
    "incarna.empowerIncarna": "تمكين التجسد",
    "incarna.addMoveIncarnaToLandWith": "أضف/حرّك التجسد إلى أرض مع {iconTxt}",
    "incarna.addMoveIncarnaToLandWithPresence": "أضف/حرّك التجسد إلى أرض مع حضور",
    "incarna.addMoveIncarnaTo": "أضف/حرّك التجسد إلى أرض مع {iconPresence}",
    "incarna.youMayReplaceWithYourIncarna": "يمكنك استبدال {iconTxt} بتجسدك",
    "incarna.moveIncarna": "حرّك التجسد",
    "incarna.addAAtYourIncarna": "أضف {iconTxt} عند تجسدك",
    "incarna.yourIncarna": "تجسدك",

    // add-presence
    "addPresence.landWithout": "أرض بدون {iconReqSub} ",
    "addPresence.no": "بدون {iconReqSub} ",
    "addPresence.alsoWithout": "{iconReqSub}",
    "addPresence.landWith": "أرض مع {iconReq}",
    "addPresence.landWithYourPresence": "أرض مع حضورك",
    "addPresence.terrain": "{terrain}",
    "addPresence.anyTerrain": "{terrain}",
    "addPresence.text": "{iconReq}",
    "addPresence.addAPresenceToAnyLand": "أضف حضوراً إلى أي أرض",
    "addPresence.addAPresence": "أضف حضوراً {opt3}",
    "addPresence.addAPresenceTo": "أضف حضوراً إلى {land} {iconPreposition} {iconOpt3}",
    "addPresence.addAPresence2": "أضف حضوراً {iconPreposition} {iconOpt3}",
    "addPresence.addAPresenceOrATo": "أضف حضوراً أو {iconToken} إلى أي {landText}",
    "addPresence.addAPresenceOrATo2": "أضف حضوراً أو {iconToken} إلى أي {landText}",
    "addPresence.addAPresenceOrATo3": "أضف حضوراً أو {iconToken} إلى {landText}",
    "addPresence.addAPresenceOrATo4": "أضف حضوراً أو {iconToken} إلى {landText}",
    "addPresence.addAPresenceAndATo": "أضف حضوراً و {iconToken} إلى أي {landText}",
    "addPresence.addAPresenceAndATo2": "أضف حضوراً و {iconToken} إلى أي {landText}",
    "addPresence.addAPresenceAndATo3": "أضف حضوراً و {iconToken} إلى {landText}",
    "addPresence.addAPresenceAndATo4": "أضف حضوراً و {iconToken} إلى {landText}",
    "addPresence.addAPresenceAndA": "أضف حضوراً و {iconOpt3}",
    "addPresence.addAPresenceOrA": "أضف حضوراً أو {iconOpt3}",
    "addPresence.addAInsteadOfAPresence": "أضف {iconOpt3} بدلاً من الحضور",
    "addPresence.addAPresenceToAny": "أضف حضوراً إلى أي {land}",
    "addPresence.addAPresenceTo2": "أضف حضوراً إلى {land}",
    "addPresence.addAPresence3": "أضف حضوراً",
    "addPresence.atRangeEqualToShowing": " في مدى يساوي {iconNum} الظاهرة",
    "addPresence.atRange": " في مدى {iconNum}",

    // gain-element
    "gainElement.gain": "احصل على {iconNumTxt}",
    "gainElement.gain2": "احصل على {list}",

    // elements
    "elements.or": "أو",

    // gain-power-card
    "gainPowerCard.gainPowerCard": "احصل على بطاقة قوة {numName} {txt}",
    "gainPowerCard.gainPowerCard2": "احصل على بطاقة قوة {numName}",
    "gainPowerCard.gainPowerCard3": "احصل على بطاقة قوة",

    // take-power-card
    "takePowerCard.takePowerCard": "خذ بطاقة قوة {numName} {txt}",
    "takePowerCard.takePowerCard2": "خذ بطاقة قوة {numName}",
    "takePowerCard.takePowerCard3": "خذ بطاقة قوة",

    // gain-energy
    "gainEnergy.gainEnergyPer": "احصل على {txt} طاقة لكل {opt4}",
    "gainEnergy.gainEnergyAndMorePer": "احصل على {num} طاقة و+{txt} إضافية لكل {opt4}",
    "gainEnergy.gainEnergyPerShowing": "احصل على {txt} طاقة لكل {perIcon} ظاهر",
    "gainEnergy.gainEnergyPer2": "احصل على {txt} طاقة لكل {perIcon}",
    "gainEnergy.gainEnergyAndMorePerShowing":
      "احصل على {num} طاقة و+{txt} إضافية لكل {perIcon} ظاهر",
    "gainEnergy.gainEnergyAndMorePer2": "احصل على {num} طاقة و+{txt} إضافية لكل {perIcon}",
    "gainEnergy.gainEnergy": "احصل على طاقة",

    // growth-gain-card-play
    "growthGainCardPlay.cardPlaysThisTurn": " +{num} استخدامات البطاقة هذا الدور",
    "growthGainCardPlay.cardPlayThisTurn": " +{num} استخدام البطاقة هذا الدور",
    "gainCardPlay.cardPlaysPerTurn": "+{num} {cardPlays}/{turn}",
    "gainCardPlay.cardPlayPerTurn": "+{num} {cardPlay}/{turn}",

    // reclaim-all
    "reclaimAll.reclaimAllCardsWith": "استعد جميع البطاقات مع {iconTxt}",
    "reclaimAll.reclaimAllCards": "استعد جميع البطاقات مع {iconTxt}",
    "reclaimAll.reclaimCards": "استعد البطاقات",

    // reclaim-one
    "reclaimOne.reclaimOneCardWith": "استعد بطاقة واحدة مع {iconTxt}",
    "reclaimOne.reclaimOneCard": "استعد بطاقة واحدة مع {iconTxt}",
    "reclaimOne.reclaimOne": "استعد بطاقة واحدة",

    // reclaim-num
    "reclaimNum.reclaimCard": "استرداد {num} بطاقة",
    "reclaimNum.reclaimCards": "استرداد {num} بطاقات",

    // reclaim-half
    "reclaimHalf.reclaimHalfRoundUp": "استعد النصف <em>(تقريب للأعلى)</em>",

    // reclaim-custom
    "reclaimCustom.reclaim": "استعد {txt}",

    // forget-power-card
    "forgetPowerCard.forgetPowerCard": "انسَ بطاقة القوة",

    // discard
    "discard.discardAPowerCardWith": "تخلص من بطاقة قوة مع {num}",
    "discard.discardACard": "تخلص من بطاقة",

    // destroy-presence
    "destroyPresence.destroyOfYourPresence": "دمّر {num} من حضورك",

    // destroyed-presence
    "destroyedPresence.destroyedPresence": "حضور مدمّر",
    "destroyedPresence.upToDestroyedPresence": "حتى {iconNum} حضور مدمّر",

    // make-fast
    "makeFast.oneOfYourPowersMayBe": "يمكن أن تكون إحدى قواك سريعة",

    // gain-card-pay-2
    "gainCardPay2.pay2EnergyToGainA": "ادفع 2 طاقة للحصول على بطاقة قوة",

    // ignore-range
    "ignoreRange.youMayIgnoreRangeThisTurn": "يمكنك تجاهل المدى هذا الدور",

    // markerplus
    "markerplus.prepareElementMarker": "جهّز {iconNum} علامة عنصر{plural}",
    "markerplus.prepareElementMarker2": "جهّز {iconNum} علامة عنصر{plural}",

    // markerminus
    "markerminus.discardElementMarker": "تخلص من {iconNum} علامة عنصر{plural}",
    "markerminus.discardElementMarker2": "تخلص من {iconNum} علامة عنصر{plural}",

    // isolate
    "isolate.isolateALand": "اعزل أرضاً",
    "isolate.isolateOfYourLands": "اعزل {iconNum} من أراضيك",
    "isolate.isolateOfYourLands2": "اعزل {iconNum} من أراضيك",

    // reclaim-none
    "reclaimNone.reclaimNone": "لا تسترد شيئاً",

    // increase-energy
    "increaseEnergy.energy": "+{num} طاقة",

    // move-presence
    "movePresence.moveAPresenceAndTogether": "حرّك حضوراً و{iconTxt} معاً",
    "movePresence.moveUpToPresenceTogether": "حرّك حتى {txt} حضور معاً",
    "movePresence.moveAPresenceToLand": "حرّك حضوراً إلى أرض {iconNum}",
    "movePresence.moveAPresence": "حرّك حضوراً",
    "movePresence.moveAPresence2": "حرّك حضوراً {num}",
    "movePresence.atRangeEqualToShowing": " في مدى يساوي {iconNum} الظاهرة",

    // damage
    "damage.1DamagePerShowing": "1 ضرر لكل {elementName} ظاهر",
    "damage.1DamagePerInALand": "1 ضرر لكل {tokenName} في أرض",
    "damage.damageAtRange": "{txt} ضرر في المدى {num}",
    "damage.damageInOneOfYourLands": "{num} ضرر في إحدى أراضيك",

    // defend
    "defend.defendAtRange": "دفاع {defendNum} في المدى {txt}",
    "defend.defendInOneOfYourLands": "دفاع {defendNum} في إحدى أراضيك",

    // gain-range
    "gainRange.range": "+{num} مدى",
    "gainRange.on": " على {txt}",
    "gainRange.rangeOnEverything": "+{num} مدى على everything",

    // growth-gain-range
    "growthGainRange.yourPowersGainRangeThisTurn": "تكتسب قواك +{num} مدى هذا الدور",
    "growthGainRange.yourPowerCardsGainRangeThis": "تكتسب بطاقات القوة لديك +{num} مدى هذا الدور",
    "growthGainRange.rangeOnEverythingThisTurn": "+{num} مدى على كل شيء هذا الدور",
    "growthGainRange.yourInnatePowersGainRangeThis": "تكتسب قواك الفطرية +{num} مدى هذا الدور",
    "growthGainRange.rangeOnThisTurn": "+{num} مدى على {txt} هذا الدور",

    // lose-range
    "loseRange.range": "-{num} مدى",
    "loseRange.on": " على {txt}",

    // growth-lose-range
    "growthLoseRange.yourPowersLoseRangeThisTurn": "تفقد قواك {num} مدى هذا الدور",
    "growthLoseRange.yourPowerCardsLoseRangeThis": "تفقد بطاقات القوة لديك {num} مدى هذا الدور",
    "growthLoseRange.rangeOnEverythingThisTurn": "-{num} مدى على كل شيء هذا الدور",
    "growthLoseRange.yourInnatePowersLoseRangeThis": "تفقد قواك الفطرية {num} مدى هذا الدور",
    "growthLoseRange.rangeOnThisTurn": "-{num} مدى على {txt} هذا الدور",

    // add-token
    "addToken.add1To1OfYour": "أضف 1 {iconNum} إلى إحدى أراضيك",
    "addToken.addATo": "أضف {token} إلى {landtype}",
    "addToken.addAToLandWith": "أضف {token} إلى أرض مع {landtype}",
    "addToken.addATogether": "أضف {list} معاً",
    "addToken.addA": "أضف {list} ",
    "addToken.addTogether": "أضف {iconOpt3Opt4} معاً",
    "addToken.addA2": "أضف {iconOpt3}",

    // replace
    "replace.youMayReplaceWith": "يمكنك استبدال {iconTxt} بـ {iconOpt3}",
    "replace.youMayReplace1InYour": "يمكنك استبدال 1 {iconTxt} في أراضيك بـ {iconOpt3}",

    // push
    "push.pushUpToFromALand": "ادفع حتى {iconOpt4} {iconTxt} من أرض",
    "push.pushFromA": "ادفع {iconOpt4} {iconTxt} من {iconOpt3}",
    "push.pushFromALandWith": "ادفع {iconOpt4} {iconTxt} من أرض مع {iconOpt3}",
    "push.pushFrom1OfYourLands": "ادفع {iconOpt4} {iconTxt} من إحدى أراضيك",
    "push.pushFrom": "ادفع {iconOpt4} {iconTxt} من {iconOpt3}",
    "push.push1From": "ادفع 1 {iconTxt} من {iconOpt4} {iconOpt3}",
    "push.pushFrom2": "ادفع {iconOpt4} {iconTxt} من {iconOpt3}",
    "push.pushFrom1OfYourLands2": "ادفع {iconOpt4} {iconTxt} من إحدى أراضيك مع {iconOpt3}",
    "push.push1From1OfYour": "ادفع 1 {iconTxt} من إحدى أراضيك",

    // track-push
    "trackPush.push": "ادفع {iconNum}",
    "trackPush.push1From1OfYour": "ادفع 1 {subText} من إحدى أراضيك",

    // gather
    "gather.gatherUpToIntoALand": "اجمع حتى {iconOpt4} {iconTxt} في أرض",
    "gather.gatherIntoA": "اجمع {iconOpt4} {iconTxt} في {iconOpt3}",
    "gather.gatherIntoALandWith": "اجمع {iconOpt4} {iconTxt} في أرض مع {iconOpt3}",
    "gather.gatherInto1OfYourLands": "اجمع {iconOpt4} {iconTxt} في إحدى أراضيك",
    "gather.gatherInto": "اجمع {iconOpt4} {iconTxt} في {iconOpt3}",
    "gather.gather1Into": "اجمع 1 {iconTxt} في {iconOpt4} {iconOpt3}",
    "gather.gatherInto2": "اجمع {iconOpt4} {iconTxt} في {iconOpt3}",
    "gather.gatherInto1OfYourLands2": "اجمع {iconOpt4} {iconTxt} في إحدى أراضيك مع {iconOpt3}",
    "gather.gather1Into1OfYour": "اجمع 1 {iconTxt} في إحدى أراضيك",

    // track-gather
    "trackGather.gather": "اجمع {iconNum}",
    "trackGather.gather1Into1OfYour": "اجمع 1 {subText} في إحدى أراضيك",

    // growth-fear
    "growthFear.generateFearPer": "اولّد {txt} خوف لكل {opt4}",
    "growthFear.generateFearAndMorePer": "اولّد {num} خوف و+{txt} إضافي لكل {opt4}",
    "growthFear.generateFearPerShowing": "اولّد {txt} خوف لكل {perIcon} ظاهر",
    "growthFear.generateFearPer2": "اولّد {txt} خوف لكل {perIcon}",
    "growthFear.generateFearAndMorePerShowing": "اولّد {num} خوف و+{txt} إضافي لكل {perIcon} ظاهر",
    "growthFear.generateFearAndMorePer2": "اولّد {num} خوف و+{txt} إضافي لكل {perIcon}",
    "growthFear.generateFear": "اولّد خوفاً",

    // damage-1
    "damage1.1DamageInOneOfYour": "1 ضرر في إحدى أراضيك",

    // damage-2
    "damage2.2DamageInOneOfYour": "2 ضرر في إحدى أراضيك",

    // gain-1-time
    "gain1Time.gain1Time": "احصل على 1 وقت",

    // discard-cards
    "discardCards.discard2PowerCards": "تخلص من 2 بطاقات قوة",

    // discard-card
    "discardCard.discard1PowerCard": "تخلص من بطاقة قوة واحدة",

    // gain-2-time
    "gain2Time.gain2Time": "احصل على 2 وقت",

    // days-never-were
    "daysNeverWere.gainPowerCardFromDaysThat": "احصل على بطاقة قوة من الأيام التي لم تكن أبداً",
    // adversary panel headings
    "adversary.baseDifficulty": "الصعوبة الأساسية",
    "adversary.additionalLossCondition": "شرط خسارة إضافي",
    "adversary.specialRule": "قاعدة خاصة",
    "adversary.none": "لا شيء",
    "adversary.difficulty": "الصعوبة",
    "adversary.fearCards": "بطاقات الخوف",
    "adversary.cumulative": "تراكمي",
    "adversary.escalation": "تصعيد",
    "adversary.level": "المستوى",
    "adversary.gameEffects": "تأثيرات اللعبة",

    // spirit board back headings
    "lore.setup": "الإعداد",
    "lore.playstyle": "أسلوب اللعب",
    "lore.complexity": "التعقيد",
    "lore.summary": "ملخص القوى",
    "lore.offense": "الهجوم",
    "lore.control": "السيطرة",
    "lore.fear": "الخوف",
    "lore.defense": "الدفاع",
    "lore.utility": "المنفعة",
    "lore.uses": "يستخدم",
  },
  terms: {
    land: {
      "ocean": "محيط",
      "oceans": "محيط",
      "mountain": "جبل",
      "jungle": "غابة",
      "sand": "صحراء",
      "sands": "صحراء",
      "wetland": "أرض رطبة",
      "jungle-wetland": "غابة أو أرض رطبة",
      "wetland-jungle": "غابة أو أرض رطبة",
      "jungle-sand": "غابة أو صحراء",
      "sand-jungle": "غابة أو صحراء",
      "jungle-sands": "غابة أو صحراء",
      "sands-jungle": "غابة أو صحراء",
      "sand-wetland": "صحراء أو أرض رطبة",
      "wetland-sand": "صحراء أو أرض رطبة",
      "sands-wetland": "صحراء أو أرض رطبة",
      "wetland-sands": "صحراء أو أرض رطبة",
      "mountain-jungle": "جبل أو غابة",
      "jungle-mountain": "جبل أو غابة",
      "mountain-wetland": "جبل أو أرض رطبة",
      "wetland-mountain": "جبل أو أرض رطبة",
      "mountain-sand": "جبل أو صحراء",
      "sand-mountain": "جبل أو صحراء",
      "mountain-sands": "جبل أو صحراء",
      "sands-mountain": "جبل أو صحراء",
      "inland": "داخلي",
      "coastal": "ساحلي",
      "inland-land": "داخلي أرض",
      "coastal-land": "ساحلي أرض",
      "land": "أرض",
      "invaders": "غزاة",
    },
    element: {
      sun: "الشمس",
      moon: "القمر",
      fire: "نار",
      air: "هواء",
      plant: "نبات",
      water: "ماء",
      earth: "أرض",
      animal: "حيوان",
      star: "عنصر تقليدي",
      any: "أي",
      copy: "عنصر لديك واحد منه على الأقل",
    },
    cardType: {
      major: "كبرى",
      minor: "صغرى",
      unique: "فريدة",
    },
    token: {
      explorer: "مستكشف",
      town: "بلدة",
      city: "مدينة",
      blight: "آفة",
      beast: "وحوش",
      beasts: "وحوش",
      disease: "مرض",
      wilds: "برية",
      badland: "أرض قاحلة",
      badlands: "أراض قاحلة",
      strife: "صراع",
      vitality: "حيوية",
    },
    conjunction: {
      and: "و",
      or: "أو",
      at: "في",
      from: "من",
    },
    infoTitle: {
      speed: "سرعة",
      range: "مدى",
      land: "الأرض المستهدفة",
      spirit: "هدف",
      threshold: "",
    },
    sectionTitle: {
      growth: "نمو",
      presence: "وجود",
      innate: "القوة الفطري",
      special: "قواعد خاصة",
    },
  },
};
