// French text for the inner-page renderers. See README.md in this folder.
//
// messages: whole sentences. {name} marks a slot the renderer fills in; keep
//   every slot the English message has, in whatever order reads naturally.
// terms: single words and names, looked up by key.
/* global SIB_I18N */

SIB_I18N.fr = {
  messages: {
    // vocabulary
    "vocab.energy": "Energie",
    "vocab.turn": "Tour",
    "vocab.cardPlay": "Jouer une Carte",
    "vocab.cardPlays": "Jouer des Cartes",
    "vocab.cost": "Coût",

    // presenceNode
    "presenceNode.payEnergyTo": "",

    // presence
    "presence.presence": "Présence",

    // your-presence
    "yourPresence.yourPresence": "Votre Présence",

    // incarna
    "incarna.empowerIncarna": "Renforcer Incarna",
    "incarna.addMoveIncarnaToLandWith": "Ajoutez/Déplacez Incarna vers une Région avec {iconTxt}",
    "incarna.addMoveIncarnaToLandWithPresence":
      "Ajoutez/Déplacez Incarna vers une Région avec Présence",
    "incarna.addMoveIncarnaTo": "Ajoutez/Déplacez Incarna vers {iconTxt}",
    "incarna.youMayReplaceWithYourIncarna": "Vous pouvez remplacer {iconTxt} avec votre Incarna",
    "incarna.moveIncarna": "Déplacez Incarna",
    "incarna.addAAtYourIncarna": "Ajoutez un {iconTxt} à votre Incarna",
    "incarna.yourIncarna": "Votre Incarna",

    // add-presence
    "addPresence.landWithout": "Région sans {iconReqSub} ",
    "addPresence.no": "aucun {iconReqSub} ",
    "addPresence.alsoWithout": "{iconReqSub}",
    "addPresence.landWith": "Région avec {iconReq}",
    "addPresence.landWithYourPresence": "Région avec Votre Présence",
    "addPresence.terrain": "{terrain}",
    "addPresence.anyTerrain": "{terrain}",
    "addPresence.text": "{iconReq}",
    "addPresence.addAPresenceToAnyLand": "Ajoutez une Présence sur n'importe quelle Région",
    "addPresence.addAPresence": "Ajoutez une Présence {opt3}",
    "addPresence.addAPresenceTo": "Ajoutez une Présence à {land} {iconPreposition} {iconOpt3}",
    "addPresence.addAPresence2": "Ajoutez une Présence {iconPreposition} {iconOpt3}",
    "addPresence.addAPresenceOrATo":
      "Ajoutez une Présence ou un {iconToken} à n'importe quel {landText}",
    "addPresence.addAPresenceOrATo2":
      "Ajoutez une Présence ou un {iconToken} à n'importe quel {landText}",
    "addPresence.addAPresenceOrATo3": "Ajoutez une Présence ou un {iconToken} à {landText}",
    "addPresence.addAPresenceOrATo4": "Ajoutez une Présence ou un {iconToken} à {landText}",
    "addPresence.addAPresenceAndATo":
      "Ajoutez une Présence et un {iconToken} à n'importe quel {landText}",
    "addPresence.addAPresenceAndATo2":
      "Ajoutez une Présence et un {iconToken} à n'importe quel {landText}",
    "addPresence.addAPresenceAndATo3": "Ajoutez une Présence et un {iconToken} à {landText}",
    "addPresence.addAPresenceAndATo4": "Ajoutez une Présence et un {iconToken} à {landText}",
    "addPresence.addAPresenceAndA": "Ajoutez une Présence et un {iconOpt3}",
    "addPresence.addAPresenceOrA": "Ajoutez une Présence ou un {iconOpt3}",
    "addPresence.addAInsteadOfAPresence": "Ajoutez un {iconOpt3} au lieu d'une Présence",
    "addPresence.addAPresenceToAny": "Ajoutez une Présence à n'importe quel {land}",
    "addPresence.addAPresenceTo2": "Ajoutez une Présence à {land}",
    "addPresence.addAPresence3": "Ajoutez une Présence",
    "addPresence.atRangeEqualToShowing": " à Portée égale aux {iconNum} Présents",
    "addPresence.atRange": " à Portée {iconNum}",

    // gain-element
    "gainElement.gain": "Gagnez {iconNumTxt}",
    "gainElement.gain2": "Gagnez {list}",

    // elements
    "elements.or": "OU",

    // gain-power-card
    "gainPowerCard.gainPowerCard": "Gagnez {numName} Carte Pouvoir {txt}",
    "gainPowerCard.gainPowerCard2": "Gagnez {numName} Carte Pouvoir",
    "gainPowerCard.gainPowerCard3": "Gagnez Carte Pouvoir",

    // take-power-card
    "takePowerCard.takePowerCard": "Prenez {numName} Carte Pouvoir {txt}",
    "takePowerCard.takePowerCard2": "Prenez {numName} Carte Pouvoir",
    "takePowerCard.takePowerCard3": "Prenez Carte Pouvoir",

    // gain-energy
    "gainEnergy.gainEnergyPer": "Gagnez {txt} Energie par {opt4}",
    "gainEnergy.gainEnergyAndMorePer": "Gagnez {num} Energie et +{txt} plus par {opt4}",
    "gainEnergy.gainEnergyPerShowing": "Gagnez {txt} Energie par {perIcon} Présent",
    "gainEnergy.gainEnergyPer2": "Gagnez {txt} Energie par {perIcon}",
    "gainEnergy.gainEnergyAndMorePerShowing":
      "Gagnez {num} Energie et +{txt} plus par {perIcon} Présent",
    "gainEnergy.gainEnergyAndMorePer2": "Gagnez {num} Energie et +{txt} plus par {perIcon}",
    "gainEnergy.gainEnergy": "Gagnez Energie",

    // growth-gain-card-play
    "growthGainCardPlay.cardPlaysThisTurn": " +{num} Cartes jouées ce tour",
    "growthGainCardPlay.cardPlayThisTurn": " +{num} Cartes jouées ce tour",
    "gainCardPlay.cardPlaysPerTurn": "+{num} {cardPlays}/{turn}",
    "gainCardPlay.cardPlayPerTurn": "+{num} {cardPlay}/{turn}",

    // reclaim-all
    "reclaimAll.reclaimAllCardsWith": "Récupérez toutes les Cartes avec {iconTxt}",
    "reclaimAll.reclaimAllCards": "Récupérez toutes les Cartes avec {iconTxt}",
    "reclaimAll.reclaimCards": "Récupérez les Cartes",

    // reclaim-one
    "reclaimOne.reclaimOneCardWith": "Récupérer une Carte avec {iconTxt}",
    "reclaimOne.reclaimOneCard": "Récupérer une Carte avec {iconTxt}",
    "reclaimOne.reclaimOne": "Récupérer une Carte",

    // reclaim-num
    "reclaimNum.reclaimCard": "Récupérer {num} carte",
    "reclaimNum.reclaimCards": "Récupérer {num} cartes",

    // reclaim-half
    "reclaimHalf.reclaimHalfRoundUp": "Récupérez la moitié <em>(arrondi vers le haut)</em>",

    // reclaim-custom
    "reclaimCustom.reclaim": "Récupérez {txt}",

    // forget-power-card
    "forgetPowerCard.forgetPowerCard": "Oubliez des Cartes Pouvoir",

    // discard
    "discard.discardAPowerCardWith": "Défaussez une Carte Pouvoir avec {num}",
    "discard.discardACard": "Défaussez une Carte",

    // destroy-presence
    "destroyPresence.destroyOfYourPresence": "Détruisez {num} de votre Présence",

    // destroyed-presence
    "destroyedPresence.destroyedPresence": "Destruisez la Présence",
    "destroyedPresence.upToDestroyedPresence": "jusqu'à {iconNum} Présence Détruite",

    // make-fast
    "makeFast.oneOfYourPowersMayBe": "Un de vos Pouvoirs peut être Rapide",

    // gain-card-pay-2
    "gainCardPay2.pay2EnergyToGainA": "Payez 2 Energie pour Gagnez une Carte Pouvoir",

    // ignore-range
    "ignoreRange.youMayIgnoreRangeThisTurn": "Vous pouvez ignorer la Portée ce tour-ci",

    // markerplus
    "markerplus.prepareElementMarker": "Preparez {iconNum} Marqueur d'Element{plural}",
    "markerplus.prepareElementMarker2": "Preparez {iconNum} Marqueur d'Element{plural}",

    // markerminus
    "markerminus.discardElementMarker": "Défaussez {iconNum} Marqueur d'Element{plural}",
    "markerminus.discardElementMarker2": "Défaussez {iconNum} Marqueur d'Element{plural}",

    // isolate
    "isolate.isolateALand": "Isolez une Région",
    "isolate.isolateOfYourLands": "Isolez {iconNum} de vos Régions",
    "isolate.isolateOfYourLands2": "Isolez {iconNum} de vos Régions",

    // reclaim-none
    "reclaimNone.reclaimNone": "Ne Récupérez Aucun",

    // increase-energy
    "increaseEnergy.energy": "+{num} Energie",

    // move-presence
    "movePresence.moveAPresenceAndTogether": "Déplacez une Présence et {iconTxt} ensemble",
    "movePresence.moveUpToPresenceTogether": "Déplacez jusqu'à {txt} Présences ensemble",
    "movePresence.moveAPresenceToLand": "Déplacez une Présence vers {iconNum} Région",
    "movePresence.moveAPresence": "Déplacez une Presence",
    "movePresence.moveAPresence2": "Déplacez une Présence {num}",
    "movePresence.atRangeEqualToShowing": " à Portée égale aux {iconNum} Présents",

    // damage
    "damage.1DamagePerShowing": "1 Dégât par {elementName} Présent",
    "damage.1DamagePerInALand": "1 Dégât par {tokenName} dans une Terre",
    "damage.damageAtRange": "{txt} Dégat à {num} de portée",
    "damage.damageInOneOfYourLands": "{num} Dégat à une de vos Régions",

    // defend
    "defend.defendAtRange": "Défense {defendNum} à {txt} de portée",
    "defend.defendInOneOfYourLands": "Défense {defendNum} dans une de vos Régions",

    // gain-range
    "gainRange.range": "+{num} Portée",
    "gainRange.on": " sur {txt}",
    "gainRange.rangeOnEverything": "+{num} Portée sur everything",

    // growth-gain-range
    "growthGainRange.yourPowersGainRangeThisTurn": "Vos Pouvoirs gagnent +{num} de Portée ce tour",
    "growthGainRange.yourPowerCardsGainRangeThis":
      "Vos Cartes Pouvoirs gagnent +{num} de Portée ce tour-ci",
    "growthGainRange.rangeOnEverythingThisTurn": "+{num} de Portée sur tout ce tour-ci",
    "growthGainRange.yourInnatePowersGainRangeThis":
      "Vos Pouvoirs Innés gagnent +{num} de Portée ce tour",
    "growthGainRange.rangeOnThisTurn": "+{num} de Portée sur {txt} ce tour",

    // lose-range
    "loseRange.range": "-{num} Portée",
    "loseRange.on": " sur {txt}",

    // growth-lose-range
    "growthLoseRange.yourPowersLoseRangeThisTurn": "Vos Pouvoirs perdent {num} de Portée ce tour",
    "growthLoseRange.yourPowerCardsLoseRangeThis":
      "Vos Cartes Pouvoirs perdent {num} de Portée ce tour-ci",
    "growthLoseRange.rangeOnEverythingThisTurn": "-{num} de Portée sur tout ce tour-ci",
    "growthLoseRange.yourInnatePowersLoseRangeThis":
      "Vos Pouvoirs Innés perdent {num} de Portée ce tour",
    "growthLoseRange.rangeOnThisTurn": "-{num} de Portée sur {txt} ce tour",

    // add-token
    "addToken.add1To1OfYour": "Ajoutez 1 {iconNum} sur 1 de vos Régions",
    "addToken.addATo": "Ajoutez un {token} à un {landtype}",
    "addToken.addAToLandWith": "Ajoutez un {token} à une Région avec {landtype}",
    "addToken.addATogether": "Ajoutez un {list} ensemble",
    "addToken.addA": "Ajoutez un {list} ",
    "addToken.addTogether": "Ajoutez {iconOpt3Opt4} ensemble",
    "addToken.addA2": "Ajoutez un {iconOpt3}",

    // replace
    "replace.youMayReplaceWith": "Vous pouvez Remplacer {iconTxt} par {iconOpt3}",
    "replace.youMayReplace1InYour":
      "Vous pouvez Remplacer 1 {iconTxt} dans votre Région par {iconOpt3}",

    // push
    "push.pushUpToFromALand": "Repoussez {iconOpt4} {iconTxt} d'une Région",
    "push.pushFromA": "Repoussez {iconOpt4} {iconTxt} depuis {iconOpt3}",
    "push.pushFromALandWith": "Repoussez {iconOpt4} {iconTxt} d'une Région avec {iconOpt3}",
    "push.pushFrom1OfYourLands": "Repoussez {iconOpt4} {iconTxt} depuis 1 de vos Région",
    "push.pushFrom": "Repoussez {iconOpt4} {iconTxt} depuis {iconOpt3}",
    "push.push1From": "Repoussez 1 {iconTxt} depuis {iconOpt4} {iconOpt3}",
    "push.pushFrom2": "Repoussez {iconOpt4} {iconTxt} depuis {iconOpt3}",
    "push.pushFrom1OfYourLands2":
      "Repoussez {iconOpt4} {iconTxt} depuis 1 de vos Régions avec {iconOpt3}",
    "push.push1From1OfYour": "Repoussez 1 {iconTxt} depuis 1 de vos Régions",

    // track-push
    "trackPush.push": "Repoussez {iconNum}",
    "trackPush.push1From1OfYour": "Repoussez 1 {subText} depuis 1 de vos Régions",

    // gather
    "gather.gatherUpToIntoALand": "Rassemblez jusqu'à {iconOpt4} {iconTxt} dans une Région",
    "gather.gatherIntoA": "Rassemblez {iconOpt4} {iconTxt} dans un {iconOpt3}",
    "gather.gatherIntoALandWith": "Rassemblez {iconOpt4} {iconTxt} dans une Région {iconOpt3}",
    "gather.gatherInto1OfYourLands": "Rassemblez {iconOpt4} {iconTxt} dans 1 de vos Régions",
    "gather.gatherInto": "Rassemblez {iconOpt4} {iconTxt} dans {iconOpt3}",
    "gather.gather1Into": "Rassemblez 1 {iconTxt} dans {iconOpt4} {iconOpt3}",
    "gather.gatherInto2": "Rassemblez {iconOpt4} {iconTxt} dans {iconOpt3}",
    "gather.gatherInto1OfYourLands2":
      "Rassemblez {iconOpt4} {iconTxt} dans 1 de vos Régions avec {iconOpt3}",
    "gather.gather1Into1OfYour": "Rassemblez 1 {iconTxt} dans 1 de vos Régions",

    // track-gather
    "trackGather.gather": "Rassemblez {iconNum}",
    "trackGather.gather1Into1OfYour": "Rassemblez 1 {subText} dans 1 de vos Régions",

    // growth-fear
    "growthFear.generateFearPer": "Générez {txt} Peur par {opt4}",
    "growthFear.generateFearAndMorePer": "Générez {num} Peur et +{txt} de plus par {opt4}",
    "growthFear.generateFearPerShowing": "Générez {txt} Peur par {perIcon} Présent",
    "growthFear.generateFearPer2": "Générez {txt} Peur par {perIcon}",
    "growthFear.generateFearAndMorePerShowing":
      "Générez {num} Peur et +{txt} de plus par {perIcon} Présent",
    "growthFear.generateFearAndMorePer2": "Générez {num} Peur et +{txt} de plus par {perIcon}",
    "growthFear.generateFear": "Générer de la peur",

    // damage-1
    "damage1.1DamageInOneOfYour": "1 Dégat dans une de vos Régions",

    // damage-2
    "damage2.2DamageInOneOfYour": "2 Dégats dans une de vos Régions",

    // gain-1-time
    "gain1Time.gain1Time": "Gagnez 1 Fois",

    // discard-cards
    "discardCards.discard2PowerCards": "Défaussez 2 Cartes Pouvoir",

    // discard-card
    "discardCard.discard1PowerCard": "Défaussez 1 Carte Pouvoir",

    // gain-2-time
    "gain2Time.gain2Time": "Gagnez 2 Fois",

    // days-never-were
    "daysNeverWere.gainPowerCardFromDaysThat":
      "Gagnez Carte Pouvoir des Jours Qui Ne Sont Jamais Arrivés",
    // adversary panel headings
    "adversary.baseDifficulty": "DIFFICULTÉ DE BASE",
    "adversary.additionalLossCondition": "Conditions supplémentaires de défaite",
    "adversary.specialRule": "Règles spéciales",
    "adversary.none": "Aucune",
    "adversary.difficulty": "Difficulté",
    "adversary.fearCards": "Cartes Peur",
    "adversary.cumulative": "cumulatifs",
    "adversary.escalation": "Escalade",
    "adversary.level": "Niveau",
    "adversary.gameEffects": "Effets",

    // spirit board back headings
    "lore.setup": "MISE EN PLACE",
    "lore.playstyle": "STYLE DE JEU",
    "lore.complexity": "COMPLEXITÉ",
    "lore.summary": "RÉSUMÉ DES FORCES",
    "lore.offense": "ATTAQUE",
    "lore.control": "CONTRÔLE",
    "lore.fear": "PEUR",
    "lore.defense": "DÉFENSE",
    "lore.utility": "SOUTIEN",
    "lore.uses": "UTILISE",
  },
  terms: {
    land: {
      "ocean": "océan",
      "oceans": "océans",
      "mountain": "montagne",
      "jungle": "jungle",
      "sand": "désert",
      "sands": "déserts",
      "wetland": "fange",
      "jungle-wetland": "jungle ou fange",
      "wetland-jungle": "fange ou jungle",
      "jungle-sand": "jungle ou désert",
      "sand-jungle": "désert ou jungle",
      "jungle-sands": "jungle ou déserts",
      "sands-jungle": "déserts ou jungle",
      "sand-wetland": "désert ou fange",
      "wetland-sand": "fange ou désert",
      "sands-wetland": "déserts ou fange",
      "wetland-sands": "fange ou déserts",
      "mountain-jungle": "montagne ou jungle",
      "jungle-mountain": "jungle ou montagne",
      "mountain-wetland": "montagne ou fange",
      "wetland-mountain": "fange ou montagne",
      "mountain-sand": "montagne ou désert",
      "sand-mountain": "désert ou montagne",
      "mountain-sands": "montagne ou déserts",
      "sands-mountain": "déserts ou montagne",
      "inland": "Intérieures",
      "coastal": "Côtières",
      "inland-land": "Intérieures Région",
      "coastal-land": "Côtières Région",
      "land": "région",
      "invaders": "Envahisseurs",
    },
    element: {
      sun: "Soleil",
      moon: "Lune",
      fire: "Feu",
      air: "Air",
      plant: "Flore",
      water: "Eau",
      earth: "Terre",
      animal: "Faune",
      star: "Elément",
      any: "Au choix",
      copy: "Elément dont vous avez au moins 1",
    },
    cardType: {
      major: "Majeur",
      minor: "Mineur",
      unique: "Unique",
    },
    token: {
      explorer: "Explorateur",
      town: "Village",
      city: "Ville",
      blight: "Désolation",
      beast: "Bêtes",
      beasts: "Bêtes",
      disease: "Maladie",
      wilds: "Ronces",
      badland: "Terres Hostiles",
      badlands: "Terres Hostiles",
      strife: "Discorde",
      vitality: "Vitalité",
    },
    conjunction: {
      and: "et",
      or: "ou",
      at: "à",
      from: "de",
    },
    infoTitle: {
      speed: "VITESSE",
      range: "PORTEE",
      land: "REGION CIBLE",
      spirit: "CIBLE",
      threshold: "SI VOUS AVEZ",
    },
    sectionTitle: {
      growth: "croissance",
      presence: "pistes de présence",
      innate: "pouvoirs innés",
      special: "règles spéciales",
    },
  },
};
