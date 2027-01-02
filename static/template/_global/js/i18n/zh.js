// Chinese text for the inner-page renderers. See README.md in this folder.
//
// messages: whole sentences. {name} marks a slot the renderer fills in; keep
//   every slot the English message has, in whatever order reads naturally.
// terms: single words and names, looked up by key.
/* global SIB_I18N */

SIB_I18N.zh = {
  messages: {
    // vocabulary
    "vocab.energy": "能量",
    "vocab.turn": "回合",
    "vocab.cardPlay": "卡牌使用",
    "vocab.cardPlays": "卡牌使用次數",
    "vocab.cost": "費用",

    // presenceNode
    "presenceNode.payEnergyTo": "",

    // presence
    "presence.presence": "你的靈跡",

    // your-presence
    "yourPresence.yourPresence": "你的靈跡",

    // incarna
    "incarna.empowerIncarna": "強化化身",
    "incarna.addMoveIncarnaToLandWith": "添加/移動化身到有{iconTxt}的區域",
    "incarna.addMoveIncarnaToLandWithPresence": "添加/移動化身到有你的靈跡的區域",
    "incarna.addMoveIncarnaTo": "添加/移動化身到有{iconPresence}的區域",
    "incarna.youMayReplaceWithYourIncarna": "你可以用你的化身替換{iconTxt}",
    "incarna.moveIncarna": "移動化身",
    "incarna.addAAtYourIncarna": "在你的化身處添加{iconTxt}",
    "incarna.yourIncarna": "你的化身",

    // add-presence
    "addPresence.landWithout": "沒有{iconReqSub}的區域 ",
    "addPresence.no": "沒有{iconReqSub} ",
    "addPresence.alsoWithout": "{iconReqSub}",
    "addPresence.landWith": "有{iconReq}的區域",
    "addPresence.landWithYourPresence": "有你的靈跡的區域",
    "addPresence.terrain": "{terrain}",
    "addPresence.anyTerrain": "{terrain}",
    "addPresence.text": "{iconReq}",
    "addPresence.addAPresenceToAnyLand": "添加靈跡到任意區域",
    "addPresence.addAPresence": "添加靈跡 {opt3}",
    "addPresence.addAPresenceTo": "添加靈跡到{land}{iconPreposition}{iconOpt3}",
    "addPresence.addAPresence2": "添加靈跡 {iconPreposition} {iconOpt3}",
    "addPresence.addAPresenceOrATo": "添加靈跡或{iconToken}到任意{landText}",
    "addPresence.addAPresenceOrATo2": "添加靈跡或{iconToken}到任意{landText}",
    "addPresence.addAPresenceOrATo3": "添加靈跡或{iconToken}到{landText}",
    "addPresence.addAPresenceOrATo4": "添加靈跡或{iconToken}到{landText}",
    "addPresence.addAPresenceAndATo": "添加靈跡和{iconToken}到任意{landText}",
    "addPresence.addAPresenceAndATo2": "添加靈跡和{iconToken}到任意{landText}",
    "addPresence.addAPresenceAndATo3": "添加靈跡和{iconToken}到{landText}",
    "addPresence.addAPresenceAndATo4": "添加靈跡和{iconToken}到{landText}",
    "addPresence.addAPresenceAndA": "添加靈跡和{iconOpt3}",
    "addPresence.addAPresenceOrA": "添加靈跡或{iconOpt3}",
    "addPresence.addAInsteadOfAPresence": "添加{iconOpt3}而非靈跡",
    "addPresence.addAPresenceToAny": "添加靈跡到任意{land}",
    "addPresence.addAPresenceTo2": "添加靈跡到{land}",
    "addPresence.addAPresence3": "添加靈跡",
    "addPresence.atRangeEqualToShowing": " 距離等於顯示的{iconNum}",
    "addPresence.atRange": " 距離{iconNum}",

    // gain-element
    "gainElement.gain": "獲得{iconNumTxt}",
    "gainElement.gain2": "獲得{list}",

    // elements
    "elements.or": "或",

    // gain-power-card
    "gainPowerCard.gainPowerCard": "獲得{numName}法術牌{txt}",
    "gainPowerCard.gainPowerCard2": "獲得{numName}法術牌",
    "gainPowerCard.gainPowerCard3": "獲得法術牌",

    // take-power-card
    "takePowerCard.takePowerCard": "拿取{numName}法術牌{txt}",
    "takePowerCard.takePowerCard2": "拿取{numName}法術牌",
    "takePowerCard.takePowerCard3": "拿取法術牌",

    // gain-energy
    "gainEnergy.gainEnergyPer": "每個{opt4}獲得{txt}能量",
    "gainEnergy.gainEnergyAndMorePer": "獲得{num}能量，每個{opt4}額外+{txt}",
    "gainEnergy.gainEnergyPerShowing": "每個顯示的{perIcon}獲得{txt}能量",
    "gainEnergy.gainEnergyPer2": "每個{perIcon}獲得{txt}能量",
    "gainEnergy.gainEnergyAndMorePerShowing": "獲得{num}能量，每個顯示的{perIcon}額外+{txt}",
    "gainEnergy.gainEnergyAndMorePer2": "獲得{num}能量，每個{perIcon}額外+{txt}",
    "gainEnergy.gainEnergy": "獲得能量",

    // growth-gain-card-play
    "growthGainCardPlay.cardPlaysThisTurn": " +{num}張卡牌使用次數本回合",
    "growthGainCardPlay.cardPlayThisTurn": " +{num}張卡牌使用次數本回合",
    "gainCardPlay.cardPlaysPerTurn": "+{num} {cardPlays}/{turn}",
    "gainCardPlay.cardPlayPerTurn": "+{num} {cardPlay}/{turn}",

    // reclaim-all
    "reclaimAll.reclaimAllCardsWith": "回收所有有{iconTxt}的法術牌",
    "reclaimAll.reclaimAllCards": "回收所有有{iconTxt}的法術牌",
    "reclaimAll.reclaimCards": "回收法術牌",

    // reclaim-one
    "reclaimOne.reclaimOneCardWith": "回收1張有{iconTxt}的法術牌",
    "reclaimOne.reclaimOneCard": "回收1張有{iconTxt}的法術牌",
    "reclaimOne.reclaimOne": "回收1張法術牌",

    // reclaim-num
    "reclaimNum.reclaimCard": "取回{num}张牌",
    "reclaimNum.reclaimCards": "取回{num}张牌",

    // reclaim-half
    "reclaimHalf.reclaimHalfRoundUp": "回收一半法術牌<em>(向上取整)</em>",

    // reclaim-custom
    "reclaimCustom.reclaim": "回收{txt}",

    // forget-power-card
    "forgetPowerCard.forgetPowerCard": "遺忘法術牌",

    // discard
    "discard.discardAPowerCardWith": "棄置有{num}的法術牌",
    "discard.discardACard": "棄置1張法術牌",

    // destroy-presence
    "destroyPresence.destroyOfYourPresence": "摧毀{num}個你的靈跡",

    // destroyed-presence
    "destroyedPresence.destroyedPresence": "被摧毀的靈跡",
    "destroyedPresence.upToDestroyedPresence": "至多{iconNum} 被摧毀的靈跡",

    // make-fast
    "makeFast.oneOfYourPowersMayBe": "可以將你的一個法術改為快速",

    // gain-card-pay-2
    "gainCardPay2.pay2EnergyToGainA": "支付2能量以獲得1張法術牌",

    // ignore-range
    "ignoreRange.youMayIgnoreRangeThisTurn": "這回合你可以無視距離上限",

    // markerplus
    "markerplus.prepareElementMarker": "準備{iconNum}個元素標記{plural}",
    "markerplus.prepareElementMarker2": "準備{iconNum}個元素標記{plural}",

    // markerminus
    "markerminus.discardElementMarker": "棄置{iconNum}個元素標記{plural}",
    "markerminus.discardElementMarker2": "棄置{iconNum}個元素標記{plural}",

    // isolate
    "isolate.isolateALand": "隔離一個區域",
    "isolate.isolateOfYourLands": "阻隔 {iconNum} 你的區域",
    "isolate.isolateOfYourLands2": "阻隔 {iconNum} 你的區域",

    // reclaim-none
    "reclaimNone.reclaimNone": "不回收法術牌",

    // increase-energy
    "increaseEnergy.energy": "+{num} 能量",

    // move-presence
    "movePresence.moveAPresenceAndTogether": "一起移動靈跡和{iconTxt}",
    "movePresence.moveUpToPresenceTogether": "一起移動最多{txt}個靈跡",
    "movePresence.moveAPresenceToLand": "移動靈跡到{iconNum}區域",
    "movePresence.moveAPresence": "移動靈跡",
    "movePresence.moveAPresence2": "移動靈跡{num}",
    "movePresence.atRangeEqualToShowing": " 距離等於顯示的{iconNum}",

    // damage
    "damage.1DamagePerShowing": "每個顯示的{elementName}造成1點傷害",
    "damage.1DamagePerInALand": "每片土地每个{tokenName}造成1点伤害",
    "damage.damageAtRange": "距離{num}造成{txt}傷害",
    "damage.damageInOneOfYourLands": "在你的1個區域造成{num}點傷害",

    // defend
    "defend.defendAtRange": "距離{txt}防禦{defendNum}",
    "defend.defendInOneOfYourLands": "在你的1個區域防禦{defendNum}",

    // gain-range
    "gainRange.range": "+{num} 距離",
    "gainRange.on": " 在{txt}上",
    "gainRange.rangeOnEverything": "+{num} 距離 在everything上",

    // growth-gain-range
    "growthGainRange.yourPowersGainRangeThisTurn": "你的法術本回合獲得+{num}距離",
    "growthGainRange.yourPowerCardsGainRangeThis": "你的法術牌本回合獲得+{num}距離",
    "growthGainRange.rangeOnEverythingThisTurn": "本回合所有東西獲得+{num}距離",
    "growthGainRange.yourInnatePowersGainRangeThis": "你的固有法術本回合獲得+{num}距離",
    "growthGainRange.rangeOnThisTurn": "{txt}本回合獲得+{num}距離",

    // lose-range
    "loseRange.range": "-{num} 距離",
    "loseRange.on": " 在{txt}上",

    // growth-lose-range
    "growthLoseRange.yourPowersLoseRangeThisTurn": "你的法術本回合失去{num}距離",
    "growthLoseRange.yourPowerCardsLoseRangeThis": "你的法術牌本回合失去{num}距離",
    "growthLoseRange.rangeOnEverythingThisTurn": "本回合所有東西失去{num}距離",
    "growthLoseRange.yourInnatePowersLoseRangeThis": "你的固有法術本回合失去{num}距離",
    "growthLoseRange.rangeOnThisTurn": "{txt}本回合失去{num}距離",

    // add-token
    "addToken.add1To1OfYour": "添加1個{iconNum}到你的1個區域",
    "addToken.addATo": "添加{token}到{landtype}",
    "addToken.addAToLandWith": "添加{token}到有{landtype}的區域",
    "addToken.addATogether": "添加{list} 一起",
    "addToken.addA": "添加{list} ",
    "addToken.addTogether": "一起添加{iconOpt3Opt4}",
    "addToken.addA2": "添加{iconOpt3}",

    // replace
    "replace.youMayReplaceWith": "你可以用{iconOpt3}替換{iconTxt}",
    "replace.youMayReplace1InYour": "你可以用{iconOpt3}替換你區域中的1個{iconTxt}",

    // push
    "push.pushUpToFromALand": "從一個區域推出最多{iconOpt4}個{iconTxt}",
    "push.pushFromA": "從{iconOpt3}推出{iconOpt4}個{iconTxt}",
    "push.pushFromALandWith": "從有{iconOpt3}的區域推出{iconOpt4}個{iconTxt}",
    "push.pushFrom1OfYourLands": "從你的1個區域推出{iconOpt4}個{iconTxt}",
    "push.pushFrom": "從{iconOpt3}推出{iconOpt4}個{iconTxt}",
    "push.push1From": "從{iconOpt4}{iconOpt3}推出1個{iconTxt}",
    "push.pushFrom2": "從{iconOpt3}推出{iconOpt4}個{iconTxt}",
    "push.pushFrom1OfYourLands2": "從你有{iconOpt3}的1個區域推出{iconOpt4}個{iconTxt}",
    "push.push1From1OfYour": "從你的1個區域推出1個{iconTxt}",

    // track-push
    "trackPush.push": "推出{iconNum}",
    "trackPush.push1From1OfYour": "從你的1個區域推出1個{subText}",

    // gather
    "gather.gatherUpToIntoALand": "聚集最多{iconOpt4}個{iconTxt}到一個區域",
    "gather.gatherIntoA": "聚集{iconOpt4}個{iconTxt}到{iconOpt3}",
    "gather.gatherIntoALandWith": "聚集{iconOpt4}個{iconTxt}到有{iconOpt3}的區域",
    "gather.gatherInto1OfYourLands": "聚集{iconOpt4}個{iconTxt}到你的1個區域",
    "gather.gatherInto": "聚集{iconOpt4}個{iconTxt}到{iconOpt3}",
    "gather.gather1Into": "聚集1個{iconTxt}到{iconOpt4}{iconOpt3}",
    "gather.gatherInto2": "聚集{iconOpt4}個{iconTxt}到{iconOpt3}",
    "gather.gatherInto1OfYourLands2": "聚集{iconOpt4}個{iconTxt}到你有{iconOpt3}的1個區域",
    "gather.gather1Into1OfYour": "聚集1個{iconTxt}到你的1個區域",

    // track-gather
    "trackGather.gather": "聚集{iconNum}",
    "trackGather.gather1Into1OfYour": "聚集1個{subText}到你的1個區域",

    // growth-fear
    "growthFear.generateFearPer": "每個{opt4}產生{txt}恐懼",
    "growthFear.generateFearAndMorePer": "產生{num}恐懼，每個{opt4}額外+{txt}",
    "growthFear.generateFearPerShowing": "每個顯示的{perIcon}產生{txt}恐懼",
    "growthFear.generateFearPer2": "每個{perIcon}產生{txt}恐懼",
    "growthFear.generateFearAndMorePerShowing": "產生{num}恐懼，每個顯示的{perIcon}額外+{txt}",
    "growthFear.generateFearAndMorePer2": "產生{num}恐懼，每個{perIcon}額外+{txt}",
    "growthFear.generateFear": "產生恐懼",

    // damage-1
    "damage1.1DamageInOneOfYour": "在你的1個區域造成1點傷害",

    // damage-2
    "damage2.2DamageInOneOfYour": "在你的1個區域造成2點傷害",

    // gain-1-time
    "gain1Time.gain1Time": "獲得1時間",

    // discard-cards
    "discardCards.discard2PowerCards": "棄置2張法術牌",

    // discard-card
    "discardCard.discard1PowerCard": "棄置1張法術牌",

    // gain-2-time
    "gain2Time.gain2Time": "獲得2時間",

    // days-never-were
    "daysNeverWere.gainPowerCardFromDaysThat": "從未現時日牌堆中獲得法術牌",
    // adversary panel headings
    "adversary.baseDifficulty": "基礎難度",
    "adversary.additionalLossCondition": "額外失敗條件",
    "adversary.specialRule": "特殊規則",
    "adversary.none": "無",
    "adversary.difficulty": "難度",
    "adversary.fearCards": "恐懼卡",
    "adversary.cumulative": "累積",
    "adversary.escalation": "升級",
    "adversary.level": "等級",
    "adversary.gameEffects": "遊戲效果",

    // spirit board back headings
    "lore.setup": "設置",
    "lore.playstyle": "遊戲風格",
    "lore.complexity": "複雜度",
    "lore.summary": "能力總覽",
    "lore.offense": "攻擊",
    "lore.control": "控制",
    "lore.fear": "恐懼",
    "lore.defense": "防禦",
    "lore.utility": "輔助",
    "lore.uses": "使用",
  },
  terms: {
    land: {
      "ocean": "海洋",
      "oceans": "海洋",
      "mountain": "山地",
      "jungle": "叢林",
      "sand": "沙漠",
      "sands": "沙漠",
      "wetland": "濕地",
      "jungle-wetland": "叢林或濕地",
      "wetland-jungle": "叢林或濕地",
      "jungle-sand": "叢林或沙漠",
      "sand-jungle": "叢林或沙漠",
      "jungle-sands": "叢林或沙漠",
      "sands-jungle": "叢林或沙漠",
      "sand-wetland": "沙漠或濕地",
      "wetland-sand": "沙漠或濕地",
      "sands-wetland": "沙漠或濕地",
      "wetland-sands": "沙漠或濕地",
      "mountain-jungle": "山地或叢林",
      "jungle-mountain": "山地或叢林",
      "mountain-wetland": "山地或濕地",
      "wetland-mountain": "山地或濕地",
      "mountain-sand": "山地或沙漠",
      "sand-mountain": "山地或沙漠",
      "mountain-sands": "山地或沙漠",
      "sands-mountain": "山地或沙漠",
      "inland": "內陸",
      "coastal": "海岸",
      "inland-land": "內陸 區域",
      "coastal-land": "海岸 區域",
      "land": "區域",
      "invaders": "侵略者",
    },
    element: {
      sun: "日",
      moon: "月",
      fire: "火",
      air: "氣",
      plant: "植物",
      water: "水",
      earth: "土",
      animal: "動物",
      star: "元素",
      any: "任意",
      copy: "你至少有1個的元素",
    },
    cardType: {
      major: "重要",
      minor: "次要",
      unique: "獨特",
    },
    token: {
      explorer: "探險者",
      town: "城鎮",
      city: "城市",
      blight: "荒疫",
      beast: "野獸",
      beasts: "野獸",
      disease: "疾病",
      wilds: "荒野",
      badland: "荒地",
      badlands: "荒地",
      strife: "紛爭",
      vitality: "活力",
    },
    conjunction: {
      and: "和",
      or: "或",
      at: "在",
      from: "從",
    },
    infoTitle: {
      speed: "速度",
      range: "距離",
      land: "目標區域",
      spirit: "目標精靈",
      threshold: "",
    },
    sectionTitle: {
      growth: "成長",
      presence: "靈跡",
      innate: "天賦法術",
      special: "特殊規則",
    },
  },
};
