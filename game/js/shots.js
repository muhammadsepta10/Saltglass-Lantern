// Debug scenes for screenshots: index.html?shot=combat&seed=7 jumps straight to a good-looking
// state, built with the real rules (a walk over the real map, a real combat) and only a little
// staging (a chosen hand, a few statuses, a mid-run deck) so the frame shows a full game at once.
//   ?shot=title | map | combat | reward | shop | rest | event | summary | boss
(function () {
  var EXTRA_CARDS = [
    ['wave_crest', false], ['tide_cloak', true], ['rip_current', false], ['ebb_slash', true], ['keepers_vigil', false],
    ['moon_pull', false], ['drowned_chant', false], ['coral_brace', true], ['salt_mirror', false], ['steady_flame', false],
    ['spray_volley', false], ['undertow_drag', true], ['tidal_crush', false]
  ];

  /** A run part way across the archipelago: a walked path, a grown deck, some keepsakes. */
  function midRun(seed, floor) {
    var run = SG.Run.create(seed);
    for (var f = 0; f <= floor; f++) {
      var options = SG.Run.availableNodes(run);
      var pick = options[(f * 2 + options.length + SG.hashSeed(seed) % 3) % options.length];
      SG.Run.enterNode(run, pick);
    }
    run.floor = floor;
    EXTRA_CARDS.forEach(function (c) { run.deck.push(SG.Run.makeCard(c[0], c[1])); });
    run.keepsakes.push('cracked_sextant', 'pearl_thimble', 'glass_float');
    run.hp = 58;
    run.gold = 143;
    run.stats.fights = floor;
    return run;
  }

  /** A line of text laid over a debug scene, saying in plain words what the frame shows. */
  function caption(text, size, top) {
    var el = document.createElement('div');
    el.className = 'judge-caption ' + size;
    el.textContent = text;
    if (top) el.style.top = top + 'px';
    document.getElementById('stage').appendChild(el);
  }

  function node(run, type, floor) {
    return { id: floor + ':x', floor: floor, lane: 1, type: type, next: [] };
  }

  /** A fight in progress: 3 enemies with intents, a full hand, high tide, a couple of statuses. */
  function combatScene(run, ids, handIds) {
    var rng = SG.makeRng('shot-combat:' + run.seed);
    var st = SG.Combat.create(run, ids, rng);
    SG.Combat.begin(st);
    st.draw = st.hand.concat(st.draw);
    st.hand = handIds.map(function (spec, i) { return { uid: 900 + i, id: spec[0], up: !!spec[1] }; });
    st.draw = st.draw.slice(0, 9);
    st.discard = st.draw.splice(0, 4);
    st.tide = 4;
    st.turn = 3;
    st.player.hp = Math.min(st.player.hp, 58);
    st.player.ward = 5;
    st.enemies[0].hp = Math.round(st.enemies[0].maxHp * 0.7);
    st.cx.brine(st.enemies[0], 3);
    var second = st.enemies[1] || st.enemies[0];
    st.cx.brittle(second, 2);
    st.selected = second.uid;
    SG.Combat.drain(st);
    SG.Flow.setRun(run);
    SG.Flow.refreshTopbar();
    SG.CombatView.mount(st, function () {});
  }

  var SCENES = {
    title: function () { SG.Flow.showTitle(); },
    map: function (seed) {
      var run = midRun(seed, 5);
      SG.Flow.setRun(run);
      SG.Flow.showMap();
      caption('MAP: 12 FLOORS TO THE BOSS', 'thumb', 128);
    },
    combat: function (seed) {
      var run = midRun(seed, 6);
      combatScene(run, ['kelp', 'lamp', 'gull'], [['wave_crest', false], ['tide_cloak', true], ['rip_current', false], ['ebb_slash', true], ['spray_volley', false], ['moon_pull', false]]);
      caption('DECK · HAND · ENERGY · ENEMY INTENTS · TIDE', 'cover');
    },
    victory: function (seed) {
      var run = midRun(seed, 11);
      run.hp = 31;
      SG.Run.finishRun(run, 'win', 'The Undertow is stilled');
      SG.Flow.setRun(run);
      SG.Flow.refreshTopbar();
      SG.Screens.summary(run, { again: SG.Flow.startRun });
      caption('VICTORY: RUN COMPLETE', 'thumb');
    },
    boss: function (seed) {
      var run = midRun(seed, 11);
      combatScene(run, ['undertow'], [['tidal_crush', false], ['keepers_vigil', false], ['undertow_drag', true], ['wave_crest', false], ['drowned_chant', false]]);
    },
    reward: function (seed) {
      var run = midRun(seed, 7);
      SG.Flow.setRun(run);
      SG.Flow.refreshTopbar();
      SG.Screens.reward(run, { title: 'Victory', gold: 19, keepsake: null, cards: ['tidal_crush', 'salt_rain', 'ebb_shelter'] }, SG.Flow.showMap);
    },
    shop: function (seed) {
      var run = midRun(seed, 8);
      var n = node(run, 'market', 8);
      SG.Flow.setRun(run);
      SG.Flow.refreshTopbar();
      SG.Screens.shop(run, SG.Run.buildShop(run, n), SG.Flow.showMap);
    },
    rest: function (seed) {
      var run = midRun(seed, 10);
      SG.Flow.setRun(run);
      SG.Flow.refreshTopbar();
      SG.Screens.rest(run, SG.Flow.showMap);
    },
    event: function (seed) {
      var run = midRun(seed, 4);
      SG.Flow.setRun(run);
      SG.Flow.refreshTopbar();
      SG.Screens.event(run, SG.EVENTS[0], SG.Flow.showMap);
    },
    summary: function (seed) {
      var run = midRun(seed, 11);
      run.hp = 0;
      SG.Run.finishRun(run, 'lose', 'The Undertow');
      SG.Flow.setRun(run);
      SG.Flow.refreshTopbar();
      SG.Screens.summary(run, { again: SG.Flow.startRun });
    }
  };

  /** Show a debug scene by name; returns false when the name is unknown. */
  function show(name, seed) {
    if (!SCENES[name]) return false;
    SCENES[name](seed);
    return true;
  }

  SG.Shots = { show: show };
})();
