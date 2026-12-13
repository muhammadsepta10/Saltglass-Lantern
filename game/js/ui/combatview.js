// The combat screen. It draws the engine's state (combat.js) and turns the engine's events into
// animation and sound: cards fly, numbers float, enemies shake, intents pulse.
// Input: click a card to play it on the selected target, drag it onto any enemy, click an enemy
// to select it, press End Turn. Keyboard shortcuts come from input.js through the exports.
(function () {
  function h(tag, attrs, children) { return SG.dom.h(tag, attrs, children); }

  var view = null; // { st, onEnd, busy, fresh, els, playFrom }

  var INTENT_LABEL = { attack: 'Attack', block: 'Block', debuff: 'Debuff', buff: 'Buff' };

  // ---------------------------------------------------------------- mounting

  /** Build the combat scaffold in #scene and start showing state st. onEnd(st) runs when the fight is decided. */
  function mount(st, onEnd) {
    var scene = document.getElementById('scene');
    SG.dom.clear(scene);
    view = { st: st, onEnd: onEnd, busy: false, fresh: {}, playFrom: null, els: {}, drag: null };
    var root = h('div', { class: 'combat' });
    root.appendChild(h('div', { class: 'sea-back', html: SG.Art.seaBackdrop() }));
    view.els.tide = h('div', { class: 'tide' });
    view.els.player = h('div', { class: 'player-zone' });
    view.els.enemies = h('div', { class: 'enemy-row' });
    view.els.draw = h('div', { class: 'pile draw' });
    view.els.discard = h('div', { class: 'pile discard' });
    view.els.energy = h('div', { class: 'energy' });
    view.els.hand = h('div', { class: 'hand' });
    view.els.handLabel = h('div', { class: 'hand-label' });
    view.els.endTurn = h('div', { class: 'end-turn' });
    [view.els.tide, view.els.player, view.els.enemies, view.els.draw, view.els.discard, view.els.energy,
      view.els.handLabel, view.els.hand, view.els.endTurn,
      h('div', { class: 'hints', html: '<kbd>1</kbd>&ndash;<kbd>9</kbd> play card<kbd>Tab</kbd><kbd>&larr;</kbd><kbd>&rarr;</kbd> change target <kbd>E</kbd> end turn <kbd>M</kbd> map <kbd>Esc</kbd> pause · drag a card onto an enemy' })
    ].forEach(function (el) { root.appendChild(el); });
    scene.appendChild(root);
    if (!st.selected) st.selected = SG.Combat.aliveEnemies(st)[0].uid;
    processEvents();
    render();
  }

  function isActive() { return !!view && !!document.querySelector('.combat'); }

  // ---------------------------------------------------------------- rendering

  function hpBar(hp, max, extra) {
    var pct = Math.max(0, Math.min(100, (hp / max) * 100));
    return h('div', { class: 'hpbar ' + (extra || '') }, [
      h('div', { class: 'fill', style: 'width:' + pct + '%' }),
      h('div', { class: 'num', text: hp + ' / ' + max })
    ]);
  }

  function statusChip(kind, label, value) {
    return h('span', { class: 'status ' + kind }, [label + ' ' + value]);
  }

  /** The row of status chips for a creature (Ward, Brine, Brittle, Swell). */
  function statusRow(c) {
    var row = h('div', { class: 'statuses' });
    if (c.ward > 0) row.appendChild(statusChip('ward', 'Ward', c.ward));
    if (c.brine > 0) row.appendChild(statusChip('brine', 'Brine', c.brine));
    if (c.brittle > 0) row.appendChild(statusChip('brittle', 'Brittle', c.brittle));
    if (c.swell > 0) row.appendChild(statusChip('swell', 'Swell +', c.swell));
    return row;
  }

  /** What an attack intent will really deal this keeper, counting Swell and Brittle. */
  function shownDamage(st, e) {
    var raw = e.intent.dmg + e.swell;
    return st.player.brittle > 0 ? Math.floor(raw * 1.5) : raw;
  }

  /** The intent bubble above an enemy: icon, number and a plain word. */
  function intentView(st, e) {
    var it = e.intent;
    if (!it) return h('div', { class: 'intent' });
    var color = { attack: '#ff7566', block: '#7cc4ff', debuff: '#c58bff', buff: '#ffcf5a' }[it.kind];
    var number = '';
    var what = INTENT_LABEL[it.kind];
    if (it.kind === 'attack') {
      number = String(shownDamage(st, e)) + (it.hits > 1 ? ' x' + it.hits : '');
      what = 'Attack ' + (shownDamage(st, e) * it.hits) + ' total';
    } else if (it.kind === 'block') { number = String(it.amt); what = 'Ward ' + it.amt; }
    else if (it.kind === 'buff') { number = '+' + it.amt; what = 'Swell: hits harder'; }
    else if (it.kind === 'debuff') {
      number = String(it.n);
      what = it.status === 'silt' ? 'Clogs your deck' : it.status === 'brine' ? 'Brine: poison' : 'Brittle: +50% dmg';
    }
    var iconName = it.kind === 'block' ? 'block' : it.kind;
    return h('div', { class: 'intent ' + it.kind }, [
      h('div', { class: 'bubble' }, [h('span', { html: SG.Art.icon(iconName, color) }), h('span', { class: 'n', text: number })]),
      h('div', { class: 'what', text: what })
    ]);
  }

  function enemyView(st, e, targetUid) {
    var cls = 'enemy ' + e.tier + (e.dead ? ' dead' : '') + (e.uid === targetUid ? ' targeted' : '');
    var el = h('div', { class: cls, 'data-uid': String(e.uid), onclick: function () { selectEnemy(e.uid); } }, [
      e.phaseName ? h('div', { class: 'phase-tag', text: e.phaseName.toUpperCase() }) : null,
      intentView(st, e),
      h('div', { class: 'sprite bob', html: SG.Art.enemy(e.art), style: e.tier === 'boss' ? 'width:340px;height:294px;margin-left:-25px' : null }),
      h('div', { class: 'ename' }, [e.name, e.tier !== 'normal' ? h('small', { text: e.tier.toUpperCase() }) : null]),
      hpBar(e.hp, e.maxHp),
      statusRow(e)
    ]);
    return el;
  }

  function renderEnemies() {
    var st = view.st;
    var target = SG.Combat.targetEnemy(st, st.selected);
    SG.dom.clear(view.els.enemies);
    st.enemies.forEach(function (e) { view.els.enemies.appendChild(enemyView(st, e, target ? target.uid : -1)); });
  }

  function renderPlayer() {
    var st = view.st;
    var p = st.player;
    var el = view.els.player;
    SG.dom.clear(el);
    var powers = h('div', { class: 'statuses' });
    if (st.powers.flame) powers.appendChild(statusChip('power', 'Steady Flame', st.powers.flame));
    if (st.powers.rain) powers.appendChild(statusChip('power', 'Salt Rain', st.powers.rain));
    if (st.powers.moon) powers.appendChild(statusChip('power', 'Moonwell', '+' + st.powers.moon));
    [h('div', { class: 'sprite bob', html: SG.Art.keeper() }), h('div', { class: 'ename', text: 'Lantern Keeper' }), hpBar(p.hp, p.maxHp, 'player'), statusRow(p), powers]
      .forEach(function (child) { el.appendChild(child); });
  }

  function renderTide() {
    var st = view.st;
    var el = view.els.tide;
    SG.dom.clear(el);
    var pct = (st.tide / SG.Combat.TIDE_MAX) * 100;
    var marks = '';
    for (var i = 1; i <= SG.Combat.TIDE_MAX; i++) {
      marks += '<div class="mark ' + (i === 3 ? 'high' : '') + '" style="bottom:' + (i / SG.Combat.TIDE_MAX) * 100 + '%"><span>' + i + (i === 3 ? ' high' : '') + '</span></div>';
    }
    el.innerHTML = '<div class="label">TIDE</div>' +
      '<div class="tube"><div class="clip"><div class="water" style="height:' + pct + '%"><svg viewBox="0 0 108 16"><path d="M0 8 q13.5 -12 27 0 t27 0 t27 0 t27 0 V16 H0 Z" fill="#66e0cc"/></svg></div></div>' + marks + '</div>' +
      '<div class="val">' + st.tide + '<small> / ' + SG.Combat.TIDE_MAX + '</small></div>' +
      '<div class="high-note">' + (st.tide >= 3 ? 'HIGH TIDE' : 'rising') + '</div>';
  }

  function renderPiles() {
    var st = view.st;
    function pile(el, label, count, sub) {
      SG.dom.clear(el);
      el.appendChild(h('div', { text: label }));
      el.appendChild(h('div', { class: 'stack' }, [h('i'), h('i'), h('i'), h('div', { class: 'count', text: String(count) })]));
      el.appendChild(h('div', { class: 'sub', text: sub }));
    }
    pile(view.els.draw, 'DECK', st.draw.length, 'draw pile · click to peek');
    pile(view.els.discard, 'DISCARD', st.discard.length, st.exhaust.length ? st.exhaust.length + ' exhausted' : 'used cards');
    view.els.draw.onclick = function () { SG.Screens.showPile('Draw pile (shuffled order hidden)', st.draw.slice().sort(byName)); };
    view.els.discard.onclick = function () { SG.Screens.showPile('Discard pile', st.discard.slice().sort(byName)); };
  }

  function byName(a, b) { return SG.CARDS[a.id].name < SG.CARDS[b.id].name ? -1 : 1; }

  function renderEnergy() {
    var p = view.st.player;
    var el = view.els.energy;
    el.className = 'energy' + (p.energy === 0 ? ' empty' : '');
    el.innerHTML = '<div class="orb">' + p.energy + '<small>/' + p.maxEnergy + '</small></div>' +
      '<div class="lbl">ENERGY<small>lantern oil</small></div>';
  }

  function renderEndTurn() {
    var st = view.st;
    var locked = view.busy || st.phase !== 'player' || !!st.over;
    var nothing = !st.hand.some(function (c) { return SG.Combat.canPlay(st, c); });
    SG.dom.clear(view.els.endTurn);
    view.els.endTurn.appendChild(h('button', { class: 'btn big amber', html: 'End Turn', disabled: locked, style: nothing && !locked ? 'box-shadow:0 0 22px #ffb84a' : null, onclick: endTurn }));
    view.els.endTurn.appendChild(h('div', { class: 'hint', html: 'press <kbd>E</kbd> · turn ' + st.turn }));
  }

  function renderHand() {
    var st = view.st;
    var el = view.els.hand;
    SG.dom.clear(el);
    view.els.handLabel.textContent = 'HAND (' + st.hand.length + ')';
    var mid = (st.hand.length - 1) / 2;
    var overlap = st.hand.length > 6 ? 10 + (st.hand.length - 6) * 9 : 10; // big hands fan tighter
    st.hand.forEach(function (inst, i) {
      var card = SG.CardView.make(inst, { slot: i < 9 ? i + 1 : 0 });
      card.style.margin = '0 -' + overlap + 'px';
      var offset = i - mid;
      card.style.transform = 'translateY(' + Math.round(Math.abs(offset) * Math.abs(offset) * 3) + 'px) rotate(' + (offset * 3) + 'deg)';
      if (!SG.Combat.canPlay(st, inst) && !SG.CARDS[inst.id].unplayable) card.classList.add('cant');
      if (view.fresh[inst.uid]) { card.classList.add('fresh'); card.style.animationDelay = (i * 0.07) + 's'; }
      card.addEventListener('pointerdown', function (ev) { startDrag(ev, card, inst); });
      el.appendChild(card);
    });
    view.fresh = {};
  }

  /** Redraw everything from the engine state. */
  function render() {
    if (!isActive()) return;
    renderEnemies();
    renderPlayer();
    renderTide();
    renderPiles();
    renderEnergy();
    renderHand();
    renderEndTurn();
    SG.Topbar.render(view.st.run, SG.Flow.topbarHandlers());
  }

  // ---------------------------------------------------------------- events to animation

  function enemyEl(uid) { return document.querySelector('.enemy[data-uid="' + uid + '"]'); }

  function pointOf(el, dy) {
    var c = SG.dom.centerOf(el);
    return { x: c.x, y: c.y + (dy || 0) };
  }

  /** Where a creature's numbers should appear: an enemy's sprite or the keeper. */
  function anchorFor(uid) {
    var el = uid === 'player' || uid === undefined ? view.els.player.querySelector('.sprite') : enemyEl(uid) && enemyEl(uid).querySelector('.sprite');
    return el ? pointOf(el, -30) : { x: 800, y: 300 };
  }

  var lastDrawSound = 0;

  /** Drain the engine's events and show each one. Safe to call after any engine action. */
  function processEvents() {
    var st = view.st;
    SG.Combat.drain(st).forEach(function (ev) {
      var at;
      if (ev.t === 'draw') {
        view.fresh[ev.uid] = true;
        if (Date.now() - lastDrawSound > 60) { SG.Audio.play('draw'); lastDrawSound = Date.now(); }
      } else if (ev.t === 'play') {
        SG.Audio.play('play');
        var from = view.playFrom || { x: 800, y: 800 };
        var target = ev.target ? anchorFor(ev.target) : { x: 800, y: 330 };
        var ghost = view.playGhost;
        if (ghost) SG.Fx.flyCard(ghost, from, target);
        view.playGhost = null;
      } else if (ev.t === 'hit') {
        at = anchorFor(ev.side === 'enemy' ? ev.uid : 'player');
        if (ev.amount > 0) SG.Fx.floatText(at.x, at.y, ev.quiet ? '-' + ev.amount : String(ev.amount), ev.brine || ev.quiet ? 'status' : 'dmg');
        if (ev.blocked > 0) SG.Fx.floatText(at.x - 50, at.y + 40, 'Ward -' + ev.blocked, 'blk');
        SG.Audio.play(ev.amount > 0 ? (ev.side === 'player' ? 'hurt' : 'hit') : 'block');
        if (ev.side === 'enemy') SG.Fx.pulseClass(enemyEl(ev.uid), 'shake', 380);
        else SG.Fx.pulseClass(view.els.player, 'hurt', 380);
      } else if (ev.t === 'ward') {
        at = anchorFor(ev.uid);
        SG.Fx.floatText(at.x, at.y, '+' + ev.amount + ' Ward', 'blk');
        SG.Audio.play('block');
      } else if (ev.t === 'heal') {
        at = anchorFor('player');
        if (ev.amount > 0) SG.Fx.floatText(at.x, at.y, '+' + ev.amount + ' HP', 'heal');
        SG.Audio.play('heal');
      } else if (ev.t === 'status') {
        at = anchorFor(ev.uid);
        SG.Fx.floatText(at.x, at.y, '+' + ev.amount + ' ' + ev.name, 'status');
        SG.Audio.play('status');
      } else if (ev.t === 'note') {
        at = anchorFor('player');
        SG.Fx.floatText(at.x, at.y - 40, ev.text, 'note');
      } else if (ev.t === 'tide') {
        SG.Audio.play('tide');
      } else if (ev.t === 'act') {
        if (ev.kind === 'attack') SG.Fx.pulseClass(enemyEl(ev.uid), 'lunge', 520);
      } else if (ev.t === 'die') {
        SG.Audio.play('hit');
      } else if (ev.t === 'phase') {
        SG.Fx.banner(ev.name);
      } else if (ev.t === 'reshuffle') {
        SG.Fx.toast('Discard shuffled into the deck');
      } else if (ev.t === 'turn' && ev.turn > 1) {
        SG.Fx.banner('Your turn');
        SG.Audio.play('turn');
      }
    });
  }

  // ---------------------------------------------------------------- actions

  function selectEnemy(uid) {
    if (!view || view.st.over) return;
    var e = SG.Combat.targetEnemy(view.st, uid);
    if (e) view.st.selected = e.uid;
    SG.Audio.play('click');
    renderEnemies();
  }

  /** Move the target arrow (Tab, arrow keys). */
  function cycleTarget(dir) {
    if (!isActive() || view.busy) return;
    SG.Combat.cycleTarget(view.st, dir);
    SG.Audio.play('click');
    renderEnemies();
  }

  /** Try to play a hand card; targetUid defaults to the selected enemy. */
  function playCard(inst, targetUid) {
    var st = view.st;
    if (view.busy || st.phase !== 'player' || st.over) return;
    var cardEl = view.els.hand.querySelector('[data-uid="' + inst.uid + '"]');
    if (!SG.Combat.canPlay(st, inst)) {
      var def = SG.CARDS[inst.id];
      SG.Fx.toast(def.unplayable ? 'Silt cannot be played' : 'Not enough Energy');
      SG.Fx.pulseClass(cardEl, 'shake', 380);
      return;
    }
    view.playFrom = cardEl ? pointOf(cardEl) : null;
    view.playGhost = cardEl;
    var ok = SG.Combat.playCard(st, inst.uid, targetUid === undefined ? st.selected : targetUid);
    if (!ok) { view.playGhost = null; return; }
    processEvents();
    render();
    checkOver();
  }

  /** Play the Nth card of the hand (keys 1-9). */
  function playSlot(n) {
    if (!isActive()) return;
    var inst = view.st.hand[n - 1];
    if (inst) playCard(inst);
  }

  /** End the keeper's turn and let each enemy act in turn. */
  function endTurn() {
    if (!isActive() || view.busy || view.st.phase !== 'player' || view.st.over) return;
    var st = view.st;
    view.busy = true;
    SG.Combat.endPlayerTurn(st);
    processEvents();
    render();
    enemyPhase();
  }

  function enemyPhase() {
    var st = view.st;
    SG.dom.wait(500).then(function step() {
      if (!isActive()) return;
      var more = SG.Combat.enemyStep(st);
      processEvents();
      render();
      if (st.over) { view.busy = false; checkOver(); return; }
      if (more) { SG.dom.wait(780).then(step); return; }
      view.busy = false;
      render();
    });
  }

  function checkOver() {
    var st = view.st;
    if (!st.over) return;
    view.busy = true;
    SG.Audio.play(st.over === 'win' ? 'win' : 'lose');
    SG.dom.wait(st.over === 'win' ? 900 : 1100).then(function () { if (view) view.onEnd(st); });
  }

  // ---------------------------------------------------------------- dragging a card

  function startDrag(ev, cardEl, inst) {
    if (ev.button !== undefined && ev.button !== 0) return;
    if (view.busy || view.st.phase !== 'player') return;
    var startX = ev.clientX;
    var startY = ev.clientY;
    var moved = false;
    var unit = SG.dom.stagePoint(1, 0).x - SG.dom.stagePoint(0, 0).x; // stage units per screen pixel
    var def = SG.CARDS[inst.id];

    function enemyUnder(x, y) {
      var list = document.elementsFromPoint(x, y);
      for (var i = 0; i < list.length; i++) {
        var node = list[i].closest ? list[i].closest('.enemy') : null;
        if (node && !node.classList.contains('dead')) return node;
      }
      return null;
    }

    function onMove(e) {
      var dx = (e.clientX - startX) * unit;
      var dy = (e.clientY - startY) * unit;
      if (!moved && Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) < 9) return;
      moved = true;
      cardEl.classList.add('dragging');
      cardEl.style.setProperty('--drag', 'translate(' + dx + 'px,' + dy + 'px) scale(1.1)');
      var hover = def.target === 'enemy' ? enemyUnder(e.clientX, e.clientY) : null;
      Array.prototype.forEach.call(document.querySelectorAll('.enemy.drop'), function (n) { n.classList.remove('drop'); });
      if (hover) hover.classList.add('drop');
    }

    function onUp(e) {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      Array.prototype.forEach.call(document.querySelectorAll('.enemy.drop'), function (n) { n.classList.remove('drop'); });
      if (!moved) { playCard(inst); return; }
      cardEl.classList.remove('dragging');
      var stagePos = SG.dom.stagePoint(e.clientX, e.clientY);
      var node = def.target === 'enemy' ? enemyUnder(e.clientX, e.clientY) : null;
      if (def.target === 'enemy') {
        if (node) { view.st.selected = Number(node.getAttribute('data-uid')); playCard(inst, Number(node.getAttribute('data-uid'))); }
        else render();
      } else if (stagePos.y < 620) playCard(inst);
      else render();
    }

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  SG.CombatView = { mount: mount, render: render, isActive: isActive, playSlot: playSlot, endTurn: endTurn, cycleTarget: cycleTarget,
    isBusy: function () { return !!view && view.busy; } };
})();
