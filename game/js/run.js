// The run: everything that outlives a single fight. HP, gold, the deck, keepsakes, the map and
// where the keeper stands on it, plus the rules for rewards, shops, rests and bottle events.
// No DOM here either: ui/screens.js asks this file what is on offer and tells it what was chosen.
(function () {
  var START_HP = 75;
  var START_GOLD = 60;
  var cardUid = 100000;

  /** A card in the deck: a unique id for the interface, which card, and whether it is upgraded. */
  function makeCard(id, up) {
    cardUid += 1;
    return { uid: cardUid, id: id, up: !!up };
  }

  /** Start a new run from a seed. */
  function create(seed) {
    var rng = SG.makeRng('run:' + seed);
    var run = {
      seed: seed, rng: rng, hp: START_HP, maxHp: START_HP, gold: START_GOLD,
      deck: SG.STARTER_DECK.map(function (id) { return makeCard(id, false); }),
      keepsakes: ['keepers_wick'], map: null, pos: null, floor: -1,
      stats: { fights: 0, elites: 0, goldEarned: 0 }, over: null, cause: ''
    };
    run.map = SG.Map.generate(SG.makeRng('map:' + seed));
    return run;
  }

  // ---------- map movement ----------

  /** The rooms the keeper may enter next. */
  function availableNodes(run) {
    if (!run.pos) return run.map.floors[0].slice();
    return run.pos.next.map(function (id) { return SG.Map.nodeById(run.map, id); });
  }

  /** Step onto a room. Returns false when that room is not reachable from here. */
  function enterNode(run, node) {
    var ok = availableNodes(run).indexOf(node) !== -1;
    if (!ok) return false;
    run.pos = node;
    run.floor = node.floor;
    node.visited = true;
    return true;
  }

  // ---------- fights and rewards ----------

  /** The enemy ids for the fight in a room. */
  function encounterFor(run, node) {
    var rng = SG.makeRng('fight:' + run.seed + ':' + node.id);
    var bucket = 'easy';
    if (node.type === 'boss') bucket = 'boss';
    else if (node.type === 'elite') bucket = 'elite';
    else if (node.floor >= 7) bucket = 'hard';
    else if (node.floor >= 3) bucket = rng.chance(0.25) ? 'easy' : 'mid';
    return rng.pick(SG.ENCOUNTERS[bucket]).slice();
  }

  /** Gold for a won fight. */
  function goldFor(run, node) {
    var rng = SG.makeRng('gold:' + run.seed + ':' + node.id);
    var base = node.type === 'elite' ? rng.int(28, 40) : rng.int(12, 22);
    return node.type === 'boss' ? 0 : base;
  }

  /** Three different cards to choose from after a fight; elites lean rarer. */
  function cardChoices(run, node) {
    var rng = SG.makeRng('reward:' + run.seed + ':' + node.id);
    var table = node.type === 'elite'
      ? [{ w: 40, r: 'common' }, { w: 45, r: 'uncommon' }, { w: 15, r: 'rare' }]
      : [{ w: 60, r: 'common' }, { w: 34, r: 'uncommon' }, { w: 6, r: 'rare' }];
    var picks = [];
    var guard = 0;
    while (picks.length < 3 && guard++ < 60) {
      var pool = SG.cardsOfRarity(rng.weighted(table).r);
      var id = rng.pick(pool);
      if (picks.indexOf(id) === -1) picks.push(id);
    }
    return picks;
  }

  // ---------- deck changes ----------

  function addCard(run, id) {
    run.deck.push(makeCard(id, false));
  }

  function upgradeCard(card) { card.up = true; }

  function removeCard(run, card) {
    var i = run.deck.indexOf(card);
    if (i !== -1) run.deck.splice(i, 1);
  }

  /** Cards that can still be upgraded. */
  function upgradeable(run) {
    return run.deck.filter(function (c) { return !c.up && SG.CARDS[c.id].rarity !== 'status'; });
  }

  // ---------- rest, shop, treasure ----------

  /** HP the Lighthouse restores. */
  function restHeal(run) { return Math.floor(run.maxHp * 0.3); }

  /** Lighthouse: heal. */
  function restHealChoice(run) {
    run.hp = Math.min(run.maxHp, run.hp + restHeal(run));
  }

  function priceOf(rarity, rng) {
    var base = rarity === 'rare' ? 140 : rarity === 'uncommon' ? 75 : 45;
    return base + rng.int(-6, 8);
  }

  /** The stock a Market sells: 5 cards, a keepsake, a card removal and a hot meal. */
  function buildShop(run, node) {
    var rng = SG.makeRng('shop:' + run.seed + ':' + node.id);
    var cards = [];
    var rarities = ['common', 'common', 'uncommon', 'uncommon', 'rare'];
    rarities.forEach(function (rarity) {
      var guard = 0;
      var id;
      do { id = rng.pick(SG.cardsOfRarity(rarity)); } while (cards.some(function (c) { return c.id === id; }) && guard++ < 20);
      cards.push({ id: id, price: priceOf(rarity, rng), sold: false });
    });
    var found = SG.findableKeepsakes(run);
    var keepsake = found.length ? { id: rng.pick(found), price: rng.int(110, 160), sold: false } : null;
    return { cards: cards, keepsake: keepsake, removePrice: 70, removed: false, mealPrice: 40, meal: false };
  }

  /** Treasure room: a keepsake and some gold. */
  function openTreasure(run, node) {
    var rng = SG.makeRng('treasure:' + run.seed + ':' + node.id);
    var found = SG.findableKeepsakes(run);
    var id = found.length ? rng.pick(found) : null;
    if (id) run.keepsakes.push(id);
    var gold = rng.int(25, 45);
    run.gold += gold;
    run.stats.goldEarned += gold;
    return { keepsake: id, gold: gold };
  }

  // ---------- bottle events ----------

  /** Pick the event for a Bottle room. */
  function eventFor(run, node) {
    var rng = SG.makeRng('event:' + run.seed + ':' + node.id);
    return rng.pick(SG.EVENTS);
  }

  /** Helpers an event choice may call (the R argument of data/events.js). */
  function eventHelpers(run) {
    return {
      rng: run.rng,
      loseHp: function (n) { run.hp = Math.max(1, run.hp - n); },
      heal: function (n) { run.hp = Math.min(run.maxHp, run.hp + n); },
      gainGold: function (n) { run.gold = Math.max(0, run.gold + n); if (n > 0) run.stats.goldEarned += n; },
      gainMaxHp: function (n) { run.maxHp += n; run.hp += n; },
      addCard: function (id) { addCard(run, id); },
      gainRandomCard: function (rarity) {
        var id = run.rng.pick(SG.cardsOfRarity(rarity));
        addCard(run, id);
        return 'You pick up ' + SG.CARDS[id].name + '.';
      },
      gainKeepsake: function () {
        var found = SG.findableKeepsakes(run);
        if (!found.length) return 'The charm crumbles to sand.';
        var id = run.rng.pick(found);
        run.keepsakes.push(id);
        return 'You pocket the ' + SG.KEEPSAKES[id].name + '.';
      },
      upgradeRandom: function () {
        var list = upgradeable(run);
        if (!list.length) return '';
        var card = run.rng.pick(list);
        upgradeCard(card);
        return SG.CARDS[card.id].name + ' glows brighter (upgraded).';
      },
      removeBasic: function () {
        var list = run.deck.filter(function (c) { return c.id === 'brine_jab' || c.id === 'sea_wall'; });
        if (!list.length) return '';
        var card = run.rng.pick(list);
        removeCard(run, card);
        return SG.CARDS[card.id].name + ' fades from your deck.';
      }
    };
  }

  // ---------- end of run ----------

  /** Mark the run lost or won and say why. */
  function finishRun(run, outcome, cause) {
    run.over = outcome;
    run.cause = cause;
  }

  SG.Run = {
    create: create, makeCard: makeCard, availableNodes: availableNodes, enterNode: enterNode,
    encounterFor: encounterFor, goldFor: goldFor, cardChoices: cardChoices,
    addCard: addCard, upgradeCard: upgradeCard, removeCard: removeCard, upgradeable: upgradeable,
    restHeal: restHeal, restHealChoice: restHealChoice, buildShop: buildShop, openTreasure: openTreasure,
    eventFor: eventFor, eventHelpers: eventHelpers, finishRun: finishRun
  };
})();
