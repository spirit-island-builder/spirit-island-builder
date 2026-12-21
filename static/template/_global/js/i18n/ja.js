// Japanese text for the inner-page renderers. See README.md in this folder.
//
// messages: whole sentences. {name} marks a slot the renderer fills in; keep
//   every slot the English message has, in whatever order reads naturally.
// terms: single words and names, looked up by key.
/* global SIB_I18N */

SIB_I18N.ja = {
  messages: {
    // vocabulary
    "vocab.energy": "エネルギー",
    "vocab.turn": "ターン",
    "vocab.cardPlay": "カードプレイ",
    "vocab.cardPlays": "カードプレイ",
    "vocab.cost": "コスト",

    // presenceNode
    "presenceNode.payEnergyTo": "",

    // presence
    "presence.presence": "プレゼンス",

    // your-presence
    "yourPresence.yourPresence": "あなたのプレゼンス",

    // incarna
    "incarna.empowerIncarna": "インカルナ強化",
    "incarna.addMoveIncarnaToLandWith": "{iconTxt}がある土地にインカルナを追加/移動",
    "incarna.addMoveIncarnaToLandWithPresence": "プレゼンスがある土地にインカルナを追加/移動",
    "incarna.addMoveIncarnaTo": "{iconPresence}がある土地にインカルナを追加/移動",
    "incarna.youMayReplaceWithYourIncarna": "{iconTxt}をあなたのインカルナと交換できます",
    "incarna.moveIncarna": "インカルナ移動",
    "incarna.addAAtYourIncarna": "あなたのインカルナに{iconTxt}を追加",
    "incarna.yourIncarna": "あなたのインカルナ",

    // add-presence
    "addPresence.landWithout": "{iconReqSub}のない土地 ",
    "addPresence.no": "{iconReqSub}なし ",
    "addPresence.alsoWithout": "{iconReqSub}",
    "addPresence.landWith": "{iconReq}がある土地",
    "addPresence.landWithYourPresence": "あなたのプレゼンスがある土地",
    "addPresence.terrain": "{terrain}",
    "addPresence.anyTerrain": "{terrain}",
    "addPresence.text": "{iconReq}",
    "addPresence.addAPresenceToAnyLand": "任意の土地にプレゼンスを追加",
    "addPresence.addAPresence": "プレゼンスを追加 {opt3}",
    "addPresence.addAPresenceTo": "{iconOpt3}{iconPreposition}{land}にプレゼンスを追加",
    "addPresence.addAPresence2": "{iconOpt3} {iconPreposition} プレゼンスを追加",
    "addPresence.addAPresenceOrATo": "任意の{landText}にプレゼンスまたは{iconToken}を追加",
    "addPresence.addAPresenceOrATo2": "任意の{landText}にプレゼンスと{iconToken}を追加",
    "addPresence.addAPresenceOrATo3": "{landText}にプレゼンスまたは{iconToken}を追加",
    "addPresence.addAPresenceOrATo4": "{landText}にプレゼンスと{iconToken}を追加",
    "addPresence.addAPresenceAndATo": "任意の{landText}にプレゼンスまたは{iconToken}を追加",
    "addPresence.addAPresenceAndATo2": "任意の{landText}にプレゼンスと{iconToken}を追加",
    "addPresence.addAPresenceAndATo3": "{landText}にプレゼンスまたは{iconToken}を追加",
    "addPresence.addAPresenceAndATo4": "{landText}にプレゼンスと{iconToken}を追加",
    "addPresence.addAPresenceAndA": "プレゼンスと{iconOpt3}を追加",
    "addPresence.addAPresenceOrA": "プレゼンスまたは{iconOpt3}を追加",
    "addPresence.addAInsteadOfAPresence": "プレゼンスの代わりに{iconOpt3}を追加",
    "addPresence.addAPresenceToAny": "任意の土地にプレゼンスを追加 {land}",
    "addPresence.addAPresenceTo2": "プレゼンスを追加 {land}",
    "addPresence.addAPresence3": "プレゼンスを追加",
    "addPresence.atRangeEqualToShowing": " 表示されている{iconNum}と同じ距離で",
    "addPresence.atRange": " 距離{iconNum}で",

    // gain-element
    "gainElement.gain": "{iconNumTxt}を獲得",
    "gainElement.gain2": "{list}を獲得",

    // elements
    "elements.or": "または",

    // gain-power-card
    "gainPowerCard.gainPowerCard": "{numName} パワーカード獲得 {txt}",
    "gainPowerCard.gainPowerCard2": "{numName} パワーカード獲得",
    "gainPowerCard.gainPowerCard3": "パワーカード獲得",

    // take-power-card
    "takePowerCard.takePowerCard": "{numName} パワーカードを取る {txt}",
    "takePowerCard.takePowerCard2": "{numName} パワーカードを取る",
    "takePowerCard.takePowerCard3": "パワーカードを取る",

    // gain-energy
    "gainEnergy.gainEnergyPer": "{opt4}ごとに{txt}エネルギーを獲得",
    "gainEnergy.gainEnergyAndMorePer": "{num}エネルギーを獲得し、{opt4}ごとに+{txt}追加",
    "gainEnergy.gainEnergyPerShowing": "表示されている{perIcon}ごとに{txt}エネルギーを獲得",
    "gainEnergy.gainEnergyPer2": "{perIcon}ごとに{txt}エネルギーを獲得",
    "gainEnergy.gainEnergyAndMorePerShowing":
      "{num}エネルギーを獲得し、表示されている{perIcon}ごとに+{txt}追加",
    "gainEnergy.gainEnergyAndMorePer2": "{num}エネルギーを獲得し、{perIcon}ごとに+{txt}追加",
    "gainEnergy.gainEnergy": "エネルギーを獲得",

    // growth-gain-card-play
    "growthGainCardPlay.cardPlaysThisTurn": " +{num} 今ターンのカードプレイ",
    "growthGainCardPlay.cardPlayThisTurn": " +{num} 今ターンのカードプレイ",
    "gainCardPlay.cardPlaysPerTurn": "+{num} {cardPlays}/{turn}",
    "gainCardPlay.cardPlayPerTurn": "+{num} {cardPlay}/{turn}",

    // reclaim-all
    "reclaimAll.reclaimAllCardsWith": "{iconTxt}を持つすべてのカードを回収",
    "reclaimAll.reclaimAllCards": "{iconTxt}を持つすべてのカードを回収",
    "reclaimAll.reclaimCards": "カードを回収",

    // reclaim-one
    "reclaimOne.reclaimOneCardWith": "{iconTxt}を持つカード1枚を回収",
    "reclaimOne.reclaimOneCard": "{iconTxt}を持つカード1枚を回収",
    "reclaimOne.reclaimOne": "カード1枚を回収",

    // reclaim-num
    "reclaimNum.reclaimCard": "カードを{num}枚回収する",
    "reclaimNum.reclaimCards": "カードを{num}枚回収する",

    // reclaim-half
    "reclaimHalf.reclaimHalfRoundUp": "半分回収 <em>(切り上げ)</em>",

    // reclaim-custom
    "reclaimCustom.reclaim": "{txt}を回収",

    // forget-power-card
    "forgetPowerCard.forgetPowerCard": "パワーカードを忘れる",

    // discard
    "discard.discardAPowerCardWith": "{num}を持つパワーカードを捨てる",
    "discard.discardACard": "カードを捨てる",

    // destroy-presence
    "destroyPresence.destroyOfYourPresence": "あなたのプレゼンス{num}個を破壊",

    // destroyed-presence
    "destroyedPresence.destroyedPresence": "破壊されたプレゼンス",
    "destroyedPresence.upToDestroyedPresence": "最大{iconNum}個の破壊されたプレゼンス",

    // make-fast
    "makeFast.oneOfYourPowersMayBe": "あなたのパワーの1つを高速にできます",

    // gain-card-pay-2
    "gainCardPay2.pay2EnergyToGainA": "エネルギー2を支払ってパワーカードを獲得",

    // ignore-range
    "ignoreRange.youMayIgnoreRangeThisTurn": "今ターンは距離を無視できます",

    // markerplus
    "markerplus.prepareElementMarker": "{iconNum}個のエレメントマーカーを準備{plural}",
    "markerplus.prepareElementMarker2": "{iconNum}個のエレメントマーカーを準備{plural}",

    // markerminus
    "markerminus.discardElementMarker": "{iconNum}個のエレメントマーカーを捨てる{plural}",
    "markerminus.discardElementMarker2": "{iconNum}個のエレメントマーカーを捨てる{plural}",

    // isolate
    "isolate.isolateALand": "土地1つを孤立させる",
    "isolate.isolateOfYourLands": "あなたの土地{iconNum}個を孤立させる",
    "isolate.isolateOfYourLands2": "あなたの土地{iconNum}個を孤立させる",

    // reclaim-none
    "reclaimNone.reclaimNone": "回収しない",

    // increase-energy
    "increaseEnergy.energy": "+{num} エネルギー",

    // move-presence
    "movePresence.moveAPresenceAndTogether": "プレゼンスと{iconTxt}を一緒に移動",
    "movePresence.moveUpToPresenceTogether": "最大{txt}個のプレゼンスを一緒に移動",
    "movePresence.moveAPresenceToLand": "{iconNum}の土地にプレゼンスを移動",
    "movePresence.moveAPresence": "プレゼンスを移動",
    "movePresence.moveAPresence2": "プレゼンスを移動 {num}",
    "movePresence.atRangeEqualToShowing": " 表示されている{iconNum}と同じ距離で",

    // damage
    "damage.1DamagePerShowing": "表示されている{elementName}ごとに1ダメージ",
    "damage.1DamagePerInALand": "1つの土地の{tokenName}ごとに1ダメージ",
    "damage.damageAtRange": "距離{num}で{txt}ダメージ",
    "damage.damageInOneOfYourLands": "あなたの土地1つで{num}ダメージ",

    // defend
    "defend.defendAtRange": "距離{txt}で防御{defendNum}",
    "defend.defendInOneOfYourLands": "あなたの土地1つで防御{defendNum}",

    // gain-range
    "gainRange.range": "+{num} 距離",
    "gainRange.on": " {txt}で",
    "gainRange.rangeOnEverything": "+{num} 距離 everythingで",

    // growth-gain-range
    "growthGainRange.yourPowersGainRangeThisTurn": "今ターン、あなたのパワーは+{num}距離を得る",
    "growthGainRange.yourPowerCardsGainRangeThis":
      "今ターン、あなたのパワーカードは+{num}距離を得る",
    "growthGainRange.rangeOnEverythingThisTurn": "今ターン、すべてに+{num}距離",
    "growthGainRange.yourInnatePowersGainRangeThis":
      "今ターン、あなたの固有パワーは+{num}距離を得る",
    "growthGainRange.rangeOnThisTurn": "今ターン、{txt}に+{num}距離",

    // lose-range
    "loseRange.range": "-{num} 距離",
    "loseRange.on": " {txt}で",

    // growth-lose-range
    "growthLoseRange.yourPowersLoseRangeThisTurn": "今ターン、あなたのパワーは{num}距離を失う",
    "growthLoseRange.yourPowerCardsLoseRangeThis":
      "今ターン、あなたのパワーカードは{num}距離を失う",
    "growthLoseRange.rangeOnEverythingThisTurn": "今ターン、すべてに{num}距離を失う",
    "growthLoseRange.yourInnatePowersLoseRangeThis":
      "今ターン、あなたの固有パワーは{num}距離を失う",
    "growthLoseRange.rangeOnThisTurn": "今ターン、{txt}に{num}距離を失う",

    // add-token
    "addToken.add1To1OfYour": "あなたの土地1つに{iconNum}1個を追加",
    "addToken.addATo": "{landtype}に{token}を追加",
    "addToken.addAToLandWith": "{landtype}がある土地に{token}を追加",
    "addToken.addATogether": "{list}を追加 一緒に",
    "addToken.addA": "{list}を追加 ",
    "addToken.addTogether": "{iconOpt3Opt4}を一緒に追加",
    "addToken.addA2": "{iconOpt3}を追加",

    // replace
    "replace.youMayReplaceWith": "{iconTxt}を{iconOpt3}と交換できます",
    "replace.youMayReplace1InYour": "あなたの土地にある{iconTxt}1個を{iconOpt3}と交換できます",

    // push
    "push.pushUpToFromALand": "土地から最大{iconOpt4}個の{iconTxt}を押し出す",
    "push.pushFromA": "{iconOpt3}から{iconOpt4}個の{iconTxt}を押し出す",
    "push.pushFromALandWith": "{iconOpt3}がある土地から{iconOpt4}個の{iconTxt}を押し出す",
    "push.pushFrom1OfYourLands": "あなたの土地1つから{iconOpt4}個の{iconTxt}を押し出す",
    "push.pushFrom": "{iconOpt3}から{iconOpt4}個の{iconTxt}を押し出す",
    "push.push1From": "{iconOpt4} {iconOpt3}から{iconTxt}1個を押し出す",
    "push.pushFrom2": "{iconOpt3}から{iconOpt4}個の{iconTxt}を押し出す",
    "push.pushFrom1OfYourLands2":
      "{iconOpt3}があるあなたの土地1つから{iconOpt4}個の{iconTxt}を押し出す",
    "push.push1From1OfYour": "あなたの土地1つから{iconTxt}1個を押し出す",

    // track-push
    "trackPush.push": "{iconNum}を押し出す",
    "trackPush.push1From1OfYour": "あなたの土地1つから{subText}1個を押し出す",

    // gather
    "gather.gatherUpToIntoALand": "土地1つに最大{iconOpt4}個の{iconTxt}を集める",
    "gather.gatherIntoA": "{iconOpt3}に{iconOpt4}個の{iconTxt}を集める",
    "gather.gatherIntoALandWith": "{iconOpt3}がある土地に{iconOpt4}個の{iconTxt}を集める",
    "gather.gatherInto1OfYourLands": "あなたの土地1つに{iconOpt4}個の{iconTxt}を集める",
    "gather.gatherInto": "{iconOpt3}に{iconOpt4}個の{iconTxt}を集める",
    "gather.gather1Into": "{iconOpt4} {iconOpt3}に{iconTxt}1個を集める",
    "gather.gatherInto2": "{iconOpt3}に{iconOpt4}個の{iconTxt}を集める",
    "gather.gatherInto1OfYourLands2":
      "{iconOpt3}があるあなたの土地1つに{iconOpt4}個の{iconTxt}を集める",
    "gather.gather1Into1OfYour": "あなたの土地1つに{iconTxt}1個を集める",

    // track-gather
    "trackGather.gather": "{iconNum}を集める",
    "trackGather.gather1Into1OfYour": "あなたの土地1つに{subText}1個を集める",

    // growth-fear
    "growthFear.generateFearPer": "{opt4}ごとに{txt}恐怖を生成",
    "growthFear.generateFearAndMorePer": "{num}恐怖を生成し、{opt4}ごとに+{txt}追加",
    "growthFear.generateFearPerShowing": "表示されている{perIcon}ごとに{txt}恐怖を生成",
    "growthFear.generateFearPer2": "{perIcon}ごとに{txt}恐怖を生成",
    "growthFear.generateFearAndMorePerShowing":
      "{num}恐怖を生成し、表示されている{perIcon}ごとに+{txt}追加",
    "growthFear.generateFearAndMorePer2": "{num}恐怖を生成し、{perIcon}ごとに+{txt}追加",
    "growthFear.generateFear": "恐怖を生成",

    // damage-1
    "damage1.1DamageInOneOfYour": "あなたの土地1つで1ダメージ",

    // damage-2
    "damage2.2DamageInOneOfYour": "あなたの土地1つで2ダメージ",

    // gain-1-time
    "gain1Time.gain1Time": "1時間を獲得",

    // discard-cards
    "discardCards.discard2PowerCards": "パワーカード2枚を捨てる",

    // discard-card
    "discardCard.discard1PowerCard": "パワーカード1枚を捨てる",

    // gain-2-time
    "gain2Time.gain2Time": "2時間を獲得",

    // days-never-were
    "daysNeverWere.gainPowerCardFromDaysThat": "決して訪れなかった日々からパワーカードを獲得",
    // adversary panel headings
    "adversary.baseDifficulty": "基本難易度",
    "adversary.additionalLossCondition": "追加の敗北条件",
    "adversary.specialRule": "特別ルール",
    "adversary.none": "なし",
    "adversary.difficulty": "難易度",
    "adversary.fearCards": "恐怖カード",
    "adversary.cumulative": "累積",
    "adversary.escalation": "激化",
    "adversary.level": "レベル",
    "adversary.gameEffects": "ゲーム効果",

    // spirit board back headings
    "lore.setup": "セットアップ",
    "lore.playstyle": "プレイスタイル",
    "lore.complexity": "複雑さ",
    "lore.summary": "パワーの概要",
    "lore.offense": "攻撃",
    "lore.control": "コントロール",
    "lore.fear": "恐怖",
    "lore.defense": "防御",
    "lore.utility": "支援",
    "lore.uses": "使用",
  },
  terms: {
    land: {
      "ocean": "海",
      "oceans": "海",
      "mountain": "山",
      "jungle": "ジャングル",
      "sand": "砂漠",
      "sands": "砂漠",
      "wetland": "湿地",
      "jungle-wetland": "ジャングルまたは湿地",
      "wetland-jungle": "ジャングルまたは湿地",
      "jungle-sand": "ジャングルまたは砂漠",
      "sand-jungle": "ジャングルまたは砂漠",
      "jungle-sands": "ジャングルまたは砂漠",
      "sands-jungle": "ジャングルまたは砂漠",
      "sand-wetland": "砂漠または湿地",
      "wetland-sand": "砂漠または湿地",
      "sands-wetland": "砂漠または湿地",
      "wetland-sands": "砂漠または湿地",
      "mountain-jungle": "山またはジャングル",
      "jungle-mountain": "山またはジャングル",
      "mountain-wetland": "山または湿地",
      "wetland-mountain": "山または湿地",
      "mountain-sand": "山または砂漠",
      "sand-mountain": "山または砂漠",
      "mountain-sands": "山または砂漠",
      "sands-mountain": "山または砂漠",
      "inland": "内陸",
      "coastal": "沿岸",
      "inland-land": "内陸 土地",
      "coastal-land": "沿岸 土地",
      "land": "土地",
      "invaders": "侵略者",
    },
    element: {
      sun: "太陽",
      moon: "月",
      fire: "火",
      air: "空気",
      plant: "植物",
      water: "水",
      earth: "大地",
      animal: "動物",
      star: "エレメント",
      any: "任意",
      copy: "少なくとも1つ持っているエレメント",
    },
    cardType: {
      major: "メジャー",
      minor: "マイナー",
      unique: "ユニーク",
    },
    token: {
      explorer: "探検者",
      town: "町",
      city: "都市",
      blight: "荒廃",
      beast: "獣",
      beasts: "獣",
      disease: "病気",
      wilds: "荒野",
      badland: "荒れ地",
      badlands: "荒れ地",
      strife: "争い",
      vitality: "活力",
    },
    conjunction: {
      and: "と",
      or: "または",
      at: "で",
      from: "から",
    },
    infoTitle: {
      speed: "速度",
      range: "距離",
      land: "対象の土地",
      spirit: "対象",
      threshold: "必要条件",
    },
    sectionTitle: {
      growth: "成長",
      presence: "プレゼンス",
      innate: "固有パワー",
      special: "特別ルール",
    },
  },
};
