// The game flow: which screen comes next. Title -> map -> room (fight, rest, market, bottle,
// treasure) -> map ... -> boss -> summary. This file owns the current run and wires the rules
// (run.js, combat.js) to the screens (ui/*.js); it holds no rules and no drawing of its own.
(function () {
  var run = null;

  // ---------------------------------------------------------------- top bar

  function topbarHandlers() {
    return {
      deck: function () { if (run) SG.Screens.showDeck(run); },
      map: toggleMap,
      sound: toggleSound,
      pause: togglePause
    };
  }

  function refreshTopbar() { SG.Topbar.render(run, topbarHandlers()); }

  function toggleSound() {
    SG.Audio.setMuted(!SG.Audio.isMuted());
    refreshTopbar();
  }

  function toggleMap() {
    if (!run) return;
    if (SG.Screens.overlayOpen()) SG.Screens.closeOverlay();
    else if (document.querySelector('.map-screen')) return;
    else SG.Screens.showMapOverlay(run);
  }

  function togglePause() {
    if (SG.Screens.overlayOpen()) { SG.Screens.closeOverlay(); return; }
    if (!run) return;
    SG.Screens.showPause({ sound: toggleSound, abandon: showTitle });
  }

  // ---------------------------------------------------------------- screens

  function showTitle() {
    run = null;
    SG.Topbar.render(null, topbarHandlers());
    SG.Screens.title({ start: startRun }, 1 + Math.floor(Math.random() * 99999));
  }

  /** Begin a run from a seed (text or number). */
  function startRun(seed) {
    SG.Audio.unlock();
    run = SG.Run.create(seed);
    showMap();
  }

  function showMap() {
    refreshTopbar();
    var scene = document.getElementById('scene');
    SG.dom.clear(scene);
    scene.appendChild(SG.MapView.build(run, true));
  }

  /** The keeper picks a room on the map. */
  function chooseNode(node) {
    if (!SG.Run.enterNode(run, node)) return;
    SG.Audio.play('click');
    refreshTopbar();
    if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') startCombat(node);
    else if (node.type === 'rest') SG.Screens.rest(run, showMap);
    else if (node.type === 'market') SG.Screens.shop(run, SG.Run.buildShop(run, node), showMap);
    else if (node.type === 'bottle') SG.Screens.event(run, SG.Run.eventFor(run, node), showMap);
    else if (node.type === 'treasure') { var res = SG.Run.openTreasure(run, node); refreshTopbar(); SG.Screens.treasure(run, res, showMap); }
  }

  // ---------------------------------------------------------------- fights

  function startCombat(node) {
    var rng = SG.makeRng('combat:' + run.seed + ':' + node.id);
    var st = SG.Combat.create(run, SG.Run.encounterFor(run, node), rng);
    SG.Combat.begin(st);
    SG.CombatView.mount(st, function (done) { afterCombat(node, done); });
  }

  /** The fight is decided: rewards on a win, the summary on a loss or after the boss. */
  function afterCombat(node, st) {
    if (st.over === 'lose') {
      run.hp = 0;
      SG.Run.finishRun(run, 'lose', st.cause);
      refreshTopbar();
      SG.Screens.summary(run, { again: startRun });
      return;
    }
    SG.Combat.finish(st);
    if (node.type === 'elite') run.stats.elites += 1;
    if (node.type === 'boss') {
      SG.Run.finishRun(run, 'win', 'The Undertow is stilled');
      refreshTopbar();
      SG.Screens.summary(run, { again: startRun });
      return;
    }
    var gold = SG.Run.goldFor(run, node);
    run.gold += gold;
    run.stats.goldEarned += gold;
    var keepsake = null;
    if (node.type === 'elite') {
      var found = SG.findableKeepsakes(run);
      if (found.length) { keepsake = SG.makeRng('elite-gift:' + run.seed + ':' + node.id).pick(found); run.keepsakes.push(keepsake); }
    }
    refreshTopbar();
    SG.Screens.reward(run, { title: node.type === 'elite' ? 'Elite defeated' : 'Victory', gold: gold, keepsake: keepsake, cards: SG.Run.cardChoices(run, node) }, showMap);
  }

  SG.Flow = { showTitle: showTitle, startRun: startRun, showMap: showMap, chooseNode: chooseNode, startCombat: startCombat,
    afterCombat: afterCombat, topbarHandlers: topbarHandlers, refreshTopbar: refreshTopbar, toggleMap: toggleMap, togglePause: togglePause,
    getRun: function () { return run; }, setRun: function (r) { run = r; } };
})();
