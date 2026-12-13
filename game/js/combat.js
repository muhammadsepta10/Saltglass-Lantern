// The combat engine. No DOM here: every rule is a plain function over a state object, and the
// interface learns what happened by draining st.events (draw, play, hit, ward, die ...).
// The enemy turn is stepped one creature at a time (enemyStep) so the screen can animate each act.
//
// Rules in one breath: 3 Energy and 5 cards a turn; Ward soaks damage and fades each turn;
// Brine hurts its holder at the start of their turn then weakens by 1; Brittle makes the holder
// take 50% more damage and weakens at the end of their turn; Tide rises by 1 each of your turns
// (0 to 5) and powers high-tide and Ebb cards.
(function () {
  var HAND_LIMIT = 10;
  var TIDE_MAX = 5;

  var uidCounter = 0;
  function nextUid() { uidCounter += 1; return uidCounter; }

  /** Build a fresh combat for the run against a list of enemy ids. */
  function create(run, enemyIds, rng) {
    var scale = 1 + run.floor * 0.03;
    var enemies = enemyIds.map(function (id) {
      var def = SG.ENEMIES[id];
      var hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale);
      return { uid: nextUid(), id: id, name: def.name, art: def.art, tier: def.tier, hp: hp, maxHp: hp,
        ward: 0, brine: 0, brittle: 0, swell: 0, pattern: def.pattern, phaseIdx: 0, phaseName: '',
        moveIdx: 0, intent: null, dead: false };
    });
    var st = {
      run: run, rng: rng, turn: 0, phase: 'player', over: null, cause: '',
      player: { hp: run.hp, maxHp: run.maxHp, ward: 0, brine: 0, brittle: 0, energy: 0, maxEnergy: 3 },
      tide: 0, powers: { flame: 0, rain: 0, moon: 0 },
      draw: [], hand: [], discard: [], exhaust: [],
      enemies: enemies, queue: [], events: [], selected: 0,
      firstAttackDone: false, floatUsed: false, cardsPlayed: 0
    };
    st.draw = rng.shuffle(run.deck.map(function (c) { return { uid: c.uid, id: c.id, up: c.up }; }));
    enemies.forEach(function (e) { e.intent = SG.nextIntent(e); });
    st.cx = makeContext(st);
    if (SG.hasKeepsake(run, 'cracked_sextant')) st.tide = 2;
    return st;
  }

  function emit(st, event) { st.events.push(event); }

  /** Take every queued event (the interface calls this after each action). */
  function drain(st) {
    var out = st.events;
    st.events = [];
    return out;
  }

  function aliveEnemies(st) {
    return st.enemies.filter(function (e) { return !e.dead; });
  }

  /** The first living enemy at or after the selected slot (selection survives deaths). */
  function targetEnemy(st, uid) {
    var alive = aliveEnemies(st);
    for (var i = 0; i < alive.length; i++) if (alive[i].uid === uid) return alive[i];
    return alive[0] || null;
  }

  // ---------- drawing ----------

  /** Draw n cards; reshuffle the discard pile when the draw pile runs dry. */
  function drawCards(st, n) {
    for (var i = 0; i < n; i++) {
      if (st.draw.length === 0) {
        if (st.discard.length === 0) return;
        st.draw = st.rng.shuffle(st.discard);
        st.discard = [];
        emit(st, { t: 'reshuffle' });
      }
      var card = st.draw.pop();
      if (st.hand.length >= HAND_LIMIT) { st.discard.push(card); continue; }
      st.hand.push(card);
      emit(st, { t: 'draw', uid: card.uid });
    }
  }

  // ---------- tide ----------

  /** Raise the Tide (never past 5). Glass Float rewards reaching the top once per turn. */
  function raiseTide(st, n) {
    var before = st.tide;
    st.tide = Math.min(TIDE_MAX, st.tide + n);
    if (st.tide !== before) emit(st, { t: 'tide', value: st.tide });
    if (before < TIDE_MAX && st.tide === TIDE_MAX && SG.hasKeepsake(st.run, 'glass_float') && !st.floatUsed) {
      st.floatUsed = true;
      st.player.energy += 1;
      emit(st, { t: 'note', text: 'Glass Float: +1 Energy', side: 'player' });
    }
  }

  /** Ebb: pay n Tide for a card bonus. Returns false (and costs nothing) when the Tide is too low. */
  function ebb(st, n) {
    if (st.tide < n) return false;
    st.tide -= n;
    emit(st, { t: 'tide', value: st.tide });
    return true;
  }

  // ---------- damage ----------

  /** Damage a creature takes after Brittle, soaked by its Ward. Returns {hp, blocked}. */
  function applyDamage(target, base) {
    var dmg = target.brittle > 0 ? Math.floor(base * 1.5) : base;
    var blocked = Math.min(target.ward, dmg);
    target.ward -= blocked;
    var hp = dmg - blocked;
    target.hp = Math.max(0, target.hp - hp);
    return { hp: hp, blocked: blocked };
  }

  /** Enter the next boss phase when an enemy's HP crosses its line. */
  function checkPhase(st, e) {
    var def = SG.ENEMIES[e.id];
    if (!def.phases || e.dead || e.phaseIdx >= def.phases.length) return;
    var phase = def.phases[e.phaseIdx];
    if (e.hp / e.maxHp > phase.below) return;
    e.phaseIdx += 1;
    e.phaseName = phase.name;
    e.pattern = phase.pattern;
    e.moveIdx = 0;
    e.ward += phase.ward || 0;
    e.swell += phase.swell || 0;
    e.intent = SG.nextIntent(e);
    emit(st, { t: 'phase', uid: e.uid, name: phase.name });
  }

  function killIfDead(st, e) {
    if (e.hp > 0 || e.dead) return;
    e.dead = true;
    e.intent = null;
    emit(st, { t: 'die', uid: e.uid });
    if (aliveEnemies(st).length === 0) st.over = 'win';
  }

  /** A card or poison damages an enemy. */
  function damageEnemy(st, e, base, quiet) {
    if (e.dead) return;
    var r = applyDamage(e, base);
    emit(st, { t: 'hit', side: 'enemy', uid: e.uid, amount: r.hp, blocked: r.blocked, quiet: !!quiet });
    checkPhase(st, e);
    killIfDead(st, e);
  }

  /** An enemy attack lands on the keeper. */
  function damagePlayer(st, base, source) {
    var p = st.player;
    var r = applyDamage(p, base);
    emit(st, { t: 'hit', side: 'player', amount: r.hp, blocked: r.blocked });
    if (p.hp <= 0 && !st.over) {
      st.over = 'lose';
      st.cause = source;
    }
  }

  // ---------- card context ----------

  /** The helper object card definitions call (see data/cards.js). */
  function makeContext(st) {
    return {
      tide: function () { return st.tide; },
      player: function () { return st.player; },
      ebb: function (n) { return ebb(st, n); },
      raiseTide: function (n) { raiseTide(st, n); },
      attack: function (e, amount) {
        if (!e || e.dead) return;
        damageEnemy(st, e, amount);
        if (!st.firstAttackDone) {
          st.firstAttackDone = true;
          if (SG.hasKeepsake(st.run, 'brass_barnacle')) st.cx.brittle(e, 2);
        }
      },
      attackAll: function (amount) {
        aliveEnemies(st).forEach(function (e) { damageEnemy(st, e, amount); });
        st.firstAttackDone = true;
      },
      ward: function (n) {
        st.player.ward += n;
        emit(st, { t: 'ward', amount: n });
      },
      heal: function (n) {
        var p = st.player;
        var gained = Math.min(n, p.maxHp - p.hp);
        p.hp += gained;
        emit(st, { t: 'heal', amount: gained });
      },
      draw: function (n) { drawCards(st, n); },
      energy: function (n) { st.player.energy += n; emit(st, { t: 'note', text: '+' + n + ' Energy', side: 'player' }); },
      brine: function (e, n) {
        if (!e || e.dead) return;
        var amount = n + (SG.hasKeepsake(st.run, 'ember_shell') ? 1 : 0);
        e.brine += amount;
        emit(st, { t: 'status', uid: e.uid, name: 'Brine', amount: amount });
      },
      brittle: function (e, n) {
        if (!e || e.dead) return;
        e.brittle += n;
        emit(st, { t: 'status', uid: e.uid, name: 'Brittle', amount: n });
      },
      brittleAll: function (n) { aliveEnemies(st).forEach(function (e) { st.cx.brittle(e, n); }); },
      addPower: function (name, n) {
        st.powers[name] += n;
        emit(st, { t: 'note', text: 'Power gained', side: 'player' });
      }
    };
  }

  // ---------- player turn ----------

  /** Begin the keeper's turn: Tide rises, Ward fades, Brine bites, powers fire, cards are drawn. */
  function startPlayerTurn(st) {
    var p = st.player;
    st.turn += 1;
    st.phase = 'player';
    st.floatUsed = false;
    raiseTide(st, 1 + st.powers.moon);
    p.ward = SG.hasKeepsake(st.run, 'anchor_charm') ? Math.min(p.ward, 6) : 0;
    if (p.brine > 0) {
      var burn = p.brine;
      p.hp = Math.max(0, p.hp - burn);
      p.brine -= 1;
      emit(st, { t: 'hit', side: 'player', amount: burn, blocked: 0, brine: true });
      if (p.hp <= 0) { st.over = 'lose'; st.cause = 'Brine'; return; }
    }
    p.energy = p.maxEnergy + (st.turn === 1 && SG.hasKeepsake(st.run, 'salt_lantern') ? 1 : 0);
    if (st.powers.flame) st.cx.ward(st.powers.flame);
    if (SG.hasKeepsake(st.run, 'pearl_thimble')) st.cx.ward(2);
    if (st.powers.rain) aliveEnemies(st).forEach(function (e) { st.cx.brine(e, st.powers.rain); });
    drawCards(st, 5 + (st.turn === 1 && SG.hasKeepsake(st.run, 'kelp_satchel') ? 2 : 0));
    emit(st, { t: 'turn', turn: st.turn });
  }

  /** Begin the fight: first turn of the keeper. */
  function begin(st) { startPlayerTurn(st); }

  function findInHand(st, uid) {
    for (var i = 0; i < st.hand.length; i++) if (st.hand[i].uid === uid) return i;
    return -1;
  }

  /** Can this hand card be played right now? */
  function canPlay(st, card) {
    var def = SG.CARDS[card.id];
    return st.phase === 'player' && !st.over && !def.unplayable && SG.cardCost(card) <= st.player.energy;
  }

  /** Play a card from the hand onto a target enemy uid. Returns true when it was played. */
  function playCard(st, uid, targetUid) {
    var idx = findInHand(st, uid);
    if (idx === -1) return false;
    var card = st.hand[idx];
    if (!canPlay(st, card)) return false;
    var def = SG.CARDS[card.id];
    var target = def.target === 'enemy' ? targetEnemy(st, targetUid) : null;
    if (def.target === 'enemy' && !target) return false;
    st.player.energy -= SG.cardCost(card);
    st.hand.splice(idx, 1);
    emit(st, { t: 'play', uid: card.uid, id: card.id, target: target ? target.uid : null, kind: def.kind });
    def.play(st.cx, SG.cardValues(card), target);
    st.cardsPlayed += 1;
    // Powers stay in force until the fight ends, so they leave the piles for good.
    if (!def.power) (def.exhaust ? st.exhaust : st.discard).push(card);
    return true;
  }

  /** End the keeper's turn: the hand is discarded and the enemies line up to act. */
  function endPlayerTurn(st) {
    if (st.phase !== 'player' || st.over) return;
    st.discard = st.discard.concat(st.hand);
    st.hand = [];
    var p = st.player;
    if (p.brittle > 0) p.brittle -= 1;
    st.phase = 'enemy';
    st.queue = aliveEnemies(st).map(function (e) { return e.uid; });
    emit(st, { t: 'endTurn' });
  }

  // ---------- enemy turn ----------

  /** An enemy carries out its shown intent. */
  function actEnemy(st, e) {
    var it = e.intent;
    emit(st, { t: 'act', uid: e.uid, kind: it.kind });
    if (it.kind === 'attack') {
      for (var i = 0; i < it.hits && !st.over; i++) damagePlayer(st, it.dmg + e.swell, e.name);
    } else if (it.kind === 'block') {
      e.ward += it.amt;
      emit(st, { t: 'ward', uid: e.uid, amount: it.amt });
    } else if (it.kind === 'buff') {
      e.swell += it.amt;
      emit(st, { t: 'status', uid: e.uid, name: 'Swell', amount: it.amt });
    } else if (it.kind === 'debuff') {
      if (it.status === 'silt') {
        for (var s = 0; s < it.n; s++) st.discard.push({ uid: nextUid(), id: 'silt', up: false });
        emit(st, { t: 'note', text: it.n + ' Silt shuffled in', side: 'player' });
      } else {
        st.player[it.status] += it.n;
        emit(st, { t: 'status', uid: 'player', name: it.status === 'brine' ? 'Brine' : 'Brittle', amount: it.n });
      }
    }
  }

  /**
   * Run one enemy's turn. Returns true after an enemy acted (call again after a pause), false
   * once every enemy has acted, the keeper's next turn has begun, or the fight is over.
   */
  function enemyStep(st) {
    if (st.over) return false;
    while (st.queue.length) {
      var e = targetByUid(st, st.queue.shift());
      if (!e || e.dead) continue;
      e.ward = 0;
      if (e.brine > 0) {
        var burn = e.brine;
        e.brine -= 1;
        damageEnemy(st, e, burn, true);
        if (e.dead) { if (st.over) return false; continue; }
      }
      actEnemy(st, e);
      if (st.over) return false;
      e.moveIdx += 1;
      e.intent = SG.nextIntent(e);
      if (e.brittle > 0) e.brittle -= 1;
      return true;
    }
    startPlayerTurn(st);
    return false;
  }

  function targetByUid(st, uid) {
    for (var i = 0; i < st.enemies.length; i++) if (st.enemies[i].uid === uid) return st.enemies[i];
    return null;
  }

  /** True when the enemy phase still has someone to act (the interface keeps stepping). */
  function enemyPhaseBusy(st) { return st.phase === 'enemy' && !st.over; }

  /** Move the target selection to the next or previous living enemy. */
  function cycleTarget(st, dir) {
    var alive = aliveEnemies(st);
    if (alive.length === 0) return;
    var cur = 0;
    for (var i = 0; i < alive.length; i++) if (alive[i].uid === st.selected) cur = i;
    st.selected = alive[(cur + dir + alive.length) % alive.length].uid;
  }

  /** Keepsakes and run-state changes that follow a won fight (run.js reads this). */
  function finish(st) {
    var run = st.run;
    run.hp = Math.max(1, st.player.hp);
    if (SG.hasKeepsake(run, 'keepers_wick')) run.hp = Math.min(run.maxHp, run.hp + 3);
    if (SG.hasKeepsake(run, 'mended_sail')) run.hp = Math.min(run.maxHp, run.hp + 6);
    run.stats.fights += 1;
  }

  SG.Combat = {
    create: create, begin: begin, drain: drain, playCard: playCard, canPlay: canPlay,
    endPlayerTurn: endPlayerTurn, enemyStep: enemyStep, enemyPhaseBusy: enemyPhaseBusy,
    aliveEnemies: aliveEnemies, targetEnemy: targetEnemy, cycleTarget: cycleTarget, finish: finish,
    TIDE_MAX: TIDE_MAX
  };
})();
