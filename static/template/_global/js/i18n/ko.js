// Korean text for the inner-page renderers. See README.md in this folder.
//
// messages: whole sentences. {name} marks a slot the renderer fills in; keep
//   every slot the English message has, in whatever order reads naturally.
// terms: single words and names, looked up by key.
/* global SIB_I18N */

SIB_I18N.ko = {
  messages: {
    // vocabulary
    "vocab.energy": "에너지",
    "vocab.turn": "차례",
    "vocab.cardPlay": "카드 사용 횟수",
    "vocab.cardPlays": "카드 사용 횟수",
    "vocab.cost": "비용",

    // presenceNode
    "presenceNode.payEnergyTo": "",

    // presence
    "presence.presence": "현신",

    // your-presence
    "yourPresence.yourPresence": "당신의 현신",

    // incarna
    "incarna.empowerIncarna": "화신의 권능 활성화",
    "incarna.addMoveIncarnaToLandWith": "{iconTxt}이 있는 지역에 화신 이동/추가",
    "incarna.addMoveIncarnaToLandWithPresence": "현신이 있는 지역에 화신 이동/추가",
    "incarna.addMoveIncarnaTo": "{iconPresence}이 있는 지역에 화신 이동/추가",
    "incarna.youMayReplaceWithYourIncarna": "{iconTxt} 1개를 당신의 화신으로 교체할 수 있다",
    "incarna.moveIncarna": "화신 이동",
    "incarna.addAAtYourIncarna": "당신의 화신이 있는 지역에 {iconTxt} 1개 추가",
    "incarna.yourIncarna": "당신의 화신",

    // add-presence
    "addPresence.landWithout": "{iconReqSub}가 없는 지역 ",
    "addPresence.no": "{iconReqSub} 없음 ",
    "addPresence.alsoWithout": "{iconReqSub}",
    "addPresence.landWith": "{iconReq}가 있는 지역",
    "addPresence.landWithYourPresence": "당신의 현신가 있는 지역",
    "addPresence.terrain": "{terrain}",
    "addPresence.anyTerrain": "{terrain}",
    "addPresence.text": "{iconReq}",
    "addPresence.addAPresenceToAnyLand": "원하는 지역에 현신 1개 추가",
    "addPresence.addAPresence": "{opt3}에 현신 1개 추가",
    "addPresence.addAPresenceTo": "{iconOpt3}{iconPreposition} {land}에 현신 1개 추가",
    "addPresence.addAPresence2": "{iconOpt3}{iconPreposition} 현신 1개 추가",
    "addPresence.addAPresenceOrATo": "아무 {landText}에 현신 1개 혹은 {iconToken} 1개 추가",
    "addPresence.addAPresenceOrATo2": "아무 {landText}에 현신 1개 및 {iconToken} 1개 추가",
    "addPresence.addAPresenceOrATo3": "{landText}에 현신 1개 혹은 {iconToken} 1개 추가",
    "addPresence.addAPresenceOrATo4": "{landText}에 현신 1개 및 {iconToken} 1개 추가",
    "addPresence.addAPresenceAndATo": "아무 {landText}에 현신 1개 혹은 {iconToken} 1개 추가",
    "addPresence.addAPresenceAndATo2": "아무 {landText}에 현신 1개 및 {iconToken} 1개 추가",
    "addPresence.addAPresenceAndATo3": "{landText}에 현신 1개 혹은 {iconToken} 1개 추가",
    "addPresence.addAPresenceAndATo4": "{landText}에 현신 1개 및 {iconToken} 1개 추가",
    "addPresence.addAPresenceAndA": "현신 1개 및 {iconOpt3} 1개 추가",
    "addPresence.addAPresenceOrA": "현신 1개 혹은 {iconOpt3} 1개 추가",
    "addPresence.addAInsteadOfAPresence": "현신 대신 {iconOpt3} 1개 추가",
    "addPresence.addAPresenceToAny": "아무 대지에 현신 1개 추가 {land}",
    "addPresence.addAPresenceTo2": " 대지에 현신 1개 추가 {land}",
    "addPresence.addAPresence3": "현신 1개 추가",
    "addPresence.atRangeEqualToShowing": " {iconNum} 표시와 동일한 거리에",
    "addPresence.atRange": " 거리 {iconNum}에",

    // gain-element
    "gainElement.gain": "{iconNumTxt} 획득",
    "gainElement.gain2": "{list} 획득",

    // elements
    "elements.or": "혹은",

    // gain-power-card
    "gainPowerCard.gainPowerCard": "{txt} 능력 카드 {numName}장 획득",
    "gainPowerCard.gainPowerCard2": "능력 카드 {numName}장 획득",
    "gainPowerCard.gainPowerCard3": "능력 카드 획득",

    // take-power-card
    "takePowerCard.takePowerCard": "{txt} 능력 카드 {numName}장 가져오기",
    "takePowerCard.takePowerCard2": "능력 카드 {numName}장 가져오기",
    "takePowerCard.takePowerCard3": "능력 카드 가져오기",

    // gain-energy
    "gainEnergy.gainEnergyPer": "{opt4}마다 {txt} 에너지 획득",
    "gainEnergy.gainEnergyAndMorePer": "{num} 에너지 획득, {txt} {opt4}마다 1씩 추가 획득",
    "gainEnergy.gainEnergyPerShowing": "표시된 {perIcon}당 {txt} 에너지 획득",
    "gainEnergy.gainEnergyPer2": "{perIcon}당 {txt} 에너지 획득",
    "gainEnergy.gainEnergyAndMorePerShowing": "{num} 에너지 획득 및 표시된 {perIcon}당 +{txt} 추가",
    "gainEnergy.gainEnergyAndMorePer2": "{num} 에너지 획득 및 {perIcon}당 +{txt} 추가",
    "gainEnergy.gainEnergy": "에너지 획득",

    // growth-gain-card-play
    "growthGainCardPlay.cardPlaysThisTurn": " 이번 차례에 카드 사용 횟수 +{num}",
    "growthGainCardPlay.cardPlayThisTurn": " 이번 차례에 카드 사용 횟수 +{num}",
    "gainCardPlay.cardPlaysPerTurn": "+{num} {cardPlays}/{turn}",
    "gainCardPlay.cardPlayPerTurn": "+{num} {cardPlay}/{turn}",

    // reclaim-all
    "reclaimAll.reclaimAllCardsWith": "{iconTxt}능력 카드 모두 회수 ",
    "reclaimAll.reclaimAllCards": "{iconTxt}능력 카드 모두 회수 ",
    "reclaimAll.reclaimCards": "카드 회수",

    // reclaim-one
    "reclaimOne.reclaimOneCardWith": "{iconTxt}카드 1장 회수",
    "reclaimOne.reclaimOneCard": "{iconTxt}카드 1장 회수",
    "reclaimOne.reclaimOne": "카드 1장 회수",

    // reclaim-num
    "reclaimNum.reclaimCard": "카드 {num}장 회수",
    "reclaimNum.reclaimCards": "카드 {num}장 회수",

    // reclaim-half
    "reclaimHalf.reclaimHalfRoundUp": "카드 절반 회수 <em>(올림)</em>",

    // reclaim-custom
    "reclaimCustom.reclaim": "{txt} 카드 회수",

    // forget-power-card
    "forgetPowerCard.forgetPowerCard": "카드 1장 망각",

    // discard
    "discard.discardAPowerCardWith": "능력 카드{num}장을 버리기",
    "discard.discardACard": "능력 카드 1장 버리기",

    // destroy-presence
    "destroyPresence.destroyOfYourPresence": "현신 {num}개 파괴",

    // destroyed-presence
    "destroyedPresence.destroyedPresence": "파괴된 현신",
    "destroyedPresence.upToDestroyedPresence": "파괴된 현신을{iconNum}개까지",

    // make-fast
    "makeFast.oneOfYourPowersMayBe": "당신의 능력 1개를 빠른 능력으로 간주",

    // gain-card-pay-2
    "gainCardPay2.pay2EnergyToGainA": "에너지 2를 지불해서 능력 카드 1장 획득",

    // ignore-range
    "ignoreRange.youMayIgnoreRangeThisTurn": "이번 차례에 사정거리 무시 가능",

    // markerplus
    "markerplus.prepareElementMarker": "원소 마커{iconNum}개 준비",
    "markerplus.prepareElementMarker2": "원소 마커{iconNum}개 준비",

    // markerminus
    "markerminus.discardElementMarker": "원소 마커{iconNum}개 버리기",
    "markerminus.discardElementMarker2": "원소 마커{iconNum}개 버리기",

    // isolate
    "isolate.isolateALand": "대상 지역을 고립시킨다",
    "isolate.isolateOfYourLands": "당신의 지역 중 {iconNum}개의 지역을 고립시킨다",
    "isolate.isolateOfYourLands2": "당신의 지역 중 {iconNum}개의 지역을 고립시킨다",

    // reclaim-none
    "reclaimNone.reclaimNone": "회수 없음",

    // increase-energy
    "increaseEnergy.energy": "에너지+{num}",

    // move-presence
    "movePresence.moveAPresenceAndTogether": "{iconTxt}와 함께 현신 이동",
    "movePresence.moveUpToPresenceTogether": "현신을 {txt}개까지 함께 이동",
    "movePresence.moveAPresenceToLand": "{iconNum}지역으로 현신 1개 이동",
    "movePresence.moveAPresence": "현신 1개 이동",
    "movePresence.moveAPresence2": "현신 {num}개 이동",
    "movePresence.atRangeEqualToShowing": "사정거리는 {iconNum}의 수와 같다",

    // damage
    "damage.1DamagePerShowing": "표시된 {elementName}당 피해 1",
    "damage.1DamagePerInALand": "한 지역 내 {tokenName}당 피해 1",
    "damage.damageAtRange": "사정거리 {num}내에 피해 {txt}",
    "damage.damageInOneOfYourLands": "당신의 지역 중 한 곳에 피해 {num}",

    // defend
    "defend.defendAtRange": "사정거리 {txt}내에 방어 {defendNum}",
    "defend.defendInOneOfYourLands": "당신의 지역 중 한 곳에 방어 {defendNum}",

    // gain-range
    "gainRange.range": "사정거리 +{num}",
    "gainRange.on": "{txt}에",
    "gainRange.rangeOnEverything": "사정거리 +{num}everything에",

    // growth-gain-range
    "growthGainRange.yourPowersGainRangeThisTurn": "이번 차례에 당신의 능력은 사정 거리 +{num}",
    "growthGainRange.yourPowerCardsGainRangeThis":
      "이번 차례에 당신의 능력 카드들은 사정 거리 +{num}",
    "growthGainRange.rangeOnEverythingThisTurn": "이번 차례에 사정 거리 +{num}(모든 경우에 대해)",
    "growthGainRange.yourInnatePowersGainRangeThis":
      "이번 차례에 당신의 타고난 능력은 사정 거리 +{num}",
    "growthGainRange.rangeOnThisTurn": "이번 차례에 {txt} 사정 거리 +{num}",

    // lose-range
    "loseRange.range": "사정거리 -{num}",
    "loseRange.on": "{txt}에",

    // growth-lose-range
    "growthLoseRange.yourPowersLoseRangeThisTurn": "이번 차례에 당신의 능력은 사정 거리 -{num}",
    "growthLoseRange.yourPowerCardsLoseRangeThis":
      "이번 차례에 당신의 능력 카드들은 사정 거리 -{num}",
    "growthLoseRange.rangeOnEverythingThisTurn": "이번 차례에 사정 거리 -{num}(모든 경우에 대해)",
    "growthLoseRange.yourInnatePowersLoseRangeThis":
      "이번 차례에 당신의 타고난 능력은 사정 거리 -{num}",
    "growthLoseRange.rangeOnThisTurn": "이번 차례에 {txt} 사정 거리 -{num}",

    // add-token
    "addToken.add1To1OfYour": "당신의 지역에 {iconNum} 1개 추가",
    "addToken.addATo": "{landtype}에 {token} 추가",
    "addToken.addAToLandWith": "{landtype}가 있는 지역에 {token} 추가",
    "addToken.addATogether": "{list} 함께 추가",
    "addToken.addA": "{list}  추가",
    "addToken.addTogether": "{iconOpt3Opt4} 함께 추가",
    "addToken.addA2": "{iconOpt3} 1개 추가",

    // replace
    "replace.youMayReplaceWith": "{iconTxt}를 {iconOpt3}로 교체할 수 있다",
    "replace.youMayReplace1InYour": "당신의 지역에 {iconOpt3}를 {iconTxt}로 교체할 수 있다",

    // push
    "push.pushUpToFromALand": "목표 지역에서 {iconTxt}를 최대 {iconOpt4}개까지 밀어낸다",
    "push.pushFromA": "{iconOpt3}에서 {iconOpt4} {iconTxt} 밀어내기",
    "push.pushFromALandWith": "{iconOpt3}가 있는 지역에서 {iconOpt4} {iconTxt} 밀어내기",
    "push.pushFrom1OfYourLands": "당신의 지역 한 곳에서 {iconTxt}를 {iconOpt4}개 밀어낸다",
    "push.pushFrom": "{iconOpt3}에서 {iconTxt}를 {iconOpt4}개 밀어낸다",
    "push.push1From": "{iconOpt4} {iconOpt3}에서 {iconTxt} 1개를 밀어낸다",
    "push.pushFrom2": "{iconOpt3}에서 {iconOpt4} {iconTxt} 밀어내기",
    "push.pushFrom1OfYourLands2": "{iconOpt3}가 있는 당신의 지역에서 {iconOpt4} {iconTxt} 밀어내기",
    "push.push1From1OfYour": "당신의 지역 1곳에서 {iconTxt} 1개를 밀어낸다",

    // track-push
    "trackPush.push": "{iconNum}을 밀어낸다",
    "trackPush.push1From1OfYour": "당신의 지역 1곳에서 {subText} 1개를 민다",

    // gather
    "gather.gatherUpToIntoALand": "{iconTxt}를 최대 {iconOpt4}개까지 대상 지역으로 끌어온다",
    "gather.gatherIntoA": "{iconOpt3}에 {iconOpt4} {iconTxt} 모으기",
    "gather.gatherIntoALandWith": "{iconOpt3}가 있는 지역에 {iconOpt4} {iconTxt} 모으기",
    "gather.gatherInto1OfYourLands": "당신의 지역 한 곳으로 {iconOpt4}을 {iconTxt}개 끌어온다",
    "gather.gatherInto": "{iconOpt3}에서 {iconOpt4}을 {iconTxt}개 끌어온다",
    "gather.gather1Into": "{iconOpt4} {iconOpt3}에서 {iconOpt4}을 1개 끌어온다",
    "gather.gatherInto2": "{iconOpt3}에 {iconOpt4} {iconTxt} 모으기",
    "gather.gatherInto1OfYourLands2": "{iconOpt3}가 있는 당신의 지역에 {iconOpt4} {iconTxt} 모으기",
    "gather.gather1Into1OfYour": "당신의 지역 한 곳으로 {iconTxt}을 1개 끌어온다",

    // track-gather
    "trackGather.gather": "{iconNum}을 끌어온다",
    "trackGather.gather1Into1OfYour": "당신의 지역에서 {subText}을 1개 끌어온다",

    // growth-fear
    "growthFear.generateFearPer": "{opt4} 1개당 공포 {txt}",
    "growthFear.generateFearAndMorePer": "공포 {num}, 그리고 {opt4} 1개당 +{txt}",
    "growthFear.generateFearPerShowing": "표시된 {perIcon}당 {txt} 공포 생성",
    "growthFear.generateFearPer2": "{perIcon}당 {txt} 공포 생성",
    "growthFear.generateFearAndMorePerShowing": "{num} 공포 생성 및 표시된 {perIcon}당 +{txt} 추가",
    "growthFear.generateFearAndMorePer2": "{num} 공포 생성 및 {perIcon}당 +{txt} 추가",
    "growthFear.generateFear": "공포 1",

    // damage-1
    "damage1.1DamageInOneOfYour": "당신의 지역 한 곳에 피해 1",

    // damage-2
    "damage2.2DamageInOneOfYour": "당신의 지역 한 곳에 피해 2",

    // gain-1-time
    "gain1Time.gain1Time": "시간 1개 획득",

    // discard-cards
    "discardCards.discard2PowerCards": "능력 카드 2장 버리기",

    // discard-card
    "discardCard.discard1PowerCard": "능력 카드 1장 버리기",

    // gain-2-time
    "gain2Time.gain2Time": "시간 2개 획득",

    // days-never-were
    "daysNeverWere.gainPowerCardFromDaysThat": "'존재하지 않았던 나날들'에서 능력 카드 획득",
    // adversary panel headings
    "adversary.baseDifficulty": "기본 난이도",
    "adversary.additionalLossCondition": "추가 패배 조건",
    "adversary.specialRule": "특수 규칙",
    "adversary.none": "없음",
    "adversary.difficulty": "난이도",
    "adversary.fearCards": "공포 카드 구성",
    "adversary.cumulative": "누적",
    "adversary.escalation": "II단계 침략 확대",
    "adversary.level": "레벨",
    "adversary.gameEffects": "게임 효과",

    // spirit board back headings
    "lore.setup": "준비",
    "lore.playstyle": "플레이 스타일",
    "lore.complexity": "복잡도",
    "lore.summary": "파워 요약",
    "lore.offense": "공격",
    "lore.control": "통제",
    "lore.fear": "공포",
    "lore.defense": "방어",
    "lore.utility": "지원",
    "lore.uses": "사용",
  },
  terms: {
    land: {
      "ocean": "바다",
      "oceans": "바다",
      "mountain": "산악",
      "jungle": "정글",
      "sand": "사막",
      "sands": "사막",
      "wetland": "습지",
      "jungle-wetland": "정글 또는 습지",
      "wetland-jungle": "정글 또는 습지",
      "jungle-sand": "정글 또는 사막",
      "sand-jungle": "정글 또는 사막",
      "jungle-sands": "정글 또는 사막",
      "sands-jungle": "정글 또는 사막",
      "sand-wetland": "사막 또는 습지",
      "wetland-sand": "사막 또는 습지",
      "sands-wetland": "사막 또는 습지",
      "wetland-sands": "사막 또는 습지",
      "mountain-jungle": "산악 또는 정글",
      "jungle-mountain": "산악 또는 정글",
      "mountain-wetland": "산악 또는 습지",
      "wetland-mountain": "산악 또는 습지",
      "mountain-sand": "산악 또는 사막",
      "sand-mountain": "산악 또는 사막",
      "mountain-sands": "산악 또는 사막",
      "sands-mountain": "산악 또는 사막",
      "inland": "내륙",
      "coastal": "해안",
      "inland-land": "내륙 지역",
      "coastal-land": "해안 지역",
      "land": "지역",
      "invaders": "침략자",
    },
    element: {
      sun: "태양",
      moon: "달",
      fire: "불",
      air: "공기",
      plant: "식물",
      water: "물",
      earth: "흙",
      animal: "동물",
      star: "원소",
      any: "아무거나",
      copy: "최소 1개 있는 원소",
    },
    cardType: {
      major: "메이저",
      minor: "마이너",
      unique: "고유",
    },
    token: {
      explorer: "탐험가",
      town: "마을",
      city: "도시",
      blight: "황폐",
      beast: "야수",
      beasts: "야수",
      disease: "질병",
      wilds: "야생",
      badland: "불모지",
      badlands: "불모지",
      strife: "분쟁",
      vitality: "활력",
    },
    conjunction: {
      and: "그리고",
      or: "또는",
      at: "에서",
      from: "에서",
    },
    infoTitle: {
      speed: "속도",
      range: "사정 거리",
      land: "대상 지역",
      spirit: "대상",
      threshold: "조건 발동",
    },
    sectionTitle: {
      growth: "성장",
      presence: "현신",
      innate: "타고난 능력",
      special: "특별 규칙",
    },
  },
};
