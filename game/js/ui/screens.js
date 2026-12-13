// Every screen that is not the map or a fight: title, card reward, shop, lighthouse rest,
// bottle event, treasure, run summary, pause and the deck viewer. Each function draws into
// #scene (or the dark #overlay) and calls back into flow.js with what the keeper chose.
(function () {
  function h(tag, attrs, children) { return SG.dom.h(tag, attrs, children); }

  /** Clear #scene; pages other than the title get a dim lighthouse shore along the bottom. */
  function scene(plain) {
    var el = document.getElementById('scene');
    SG.dom.clear(el);
    if (!plain) el.appendChild(h('div', { class: 'decor', html: SG.Art.titleScene() }));
    return el;
  }

  // ---------------------------------------------------------------- overlay

  function openOverlay(content) {
    var o = document.getElementById('overlay');
    SG.dom.clear(o);
    o.appendChild(content);
    o.hidden = false;
  }

  function closeOverlay() {
    var o = document.getElementById('overlay');
    o.hidden = true;
    SG.dom.clear(o);
  }

  function overlayOpen() { return !document.getElementById('overlay').hidden; }

  /** A grid of cards in a closable panel (deck, draw pile, discard pile). */
  function showPile(title, cards) {
    var grid = h('div', { class: 'deck-grid' });
    cards.forEach(function (c) { grid.appendChild(SG.CardView.make(c, { small: true })); });
    if (!cards.length) grid.appendChild(h('p', { text: 'Nothing here.' }));
    openOverlay(h('div', { class: 'panel modal' }, [
      h('h2', { text: title + ' (' + cards.length + ')' }), grid,
      h('button', { class: 'btn big', text: 'Close', onclick: closeOverlay })
    ]));
  }

  /** The whole deck, sorted by kind then name. */
  function showDeck(run) {
    var order = { strike: 0, guard: 1, rite: 2 };
    var cards = run.deck.slice().sort(function (a, b) {
      var da = SG.CARDS[a.id], db = SG.CARDS[b.id];
      return order[da.kind] - order[db.kind] || (da.name < db.name ? -1 : 1);
    });
    showPile('Your deck', cards);
  }

  function showMapOverlay(run) {
    var wrap = h('div', { style: 'position:absolute;inset:0' }, [SG.MapView.build(run, false),
      h('button', { class: 'btn big', style: 'position:absolute;right:40px;top:80px', text: 'Close map', onclick: closeOverlay })]);
    var o = document.getElementById('overlay');
    SG.dom.clear(o);
    o.appendChild(wrap);
    o.hidden = false;
  }

  /** Pause menu. */
  function showPause(handlers) {
    var soundBtn = h('button', { class: 'btn big', text: SG.Audio.isMuted() ? 'Sound: off' : 'Sound: on' });
    soundBtn.onclick = function () { handlers.sound(); soundBtn.textContent = SG.Audio.isMuted() ? 'Sound: off' : 'Sound: on'; };
    openOverlay(h('div', { class: 'panel modal', style: 'width:620px' }, [
      h('h2', { text: 'Paused' }),
      h('p', { html: '<kbd>1</kbd>&ndash;<kbd>9</kbd> play a card<br><kbd>Tab</kbd> or arrow keys: change target<br><kbd>E</kbd> end turn · <kbd>M</kbd> map · <kbd>Esc</kbd> pause<br>Mouse: click a card, or drag it onto an enemy' }),
      h('div', { class: 'choice-row' }, [
        h('button', { class: 'btn big amber', text: 'Resume', onclick: closeOverlay }), soundBtn,
        h('button', { class: 'btn big', text: 'Abandon run', onclick: function () { closeOverlay(); handlers.abandon(); } })
      ])
    ]));
  }

  // ---------------------------------------------------------------- title

  function title(handlers, defaultSeed) {
    var root = h('div', { class: 'screen title-screen' });
    var seedInput = h('input', { type: 'text', value: String(defaultSeed), 'aria-label': 'Seed' });
    root.appendChild(h('div', { class: 'lighthouse', html: SG.Art.titleScene() }));
    [h('h1', { class: 'logo', text: 'Saltglass Lantern' }),
      h('div', { class: 'sub', text: 'a drowned-archipelago deckbuilder' }),
      h('p', { text: 'You are a lantern keeper. Cross twelve floors of drowned islands, ride the Tide, and reach the Undertow.' }),
      h('button', { class: 'btn big amber', text: 'Begin the Crossing', onclick: function () { handlers.start(seedInput.value.trim() || String(defaultSeed)); } }),
      h('div', { class: 'seedrow' }, ['Seed', seedInput, h('button', { class: 'btn', text: 'Roll new', onclick: function () { seedInput.value = String(1 + Math.floor(Math.random() * 99999)); } })]),
      h('div', { class: 'hints', html: '<span><kbd>1</kbd>&ndash;<kbd>9</kbd> play card</span><span><kbd>Tab</kbd> target</span><span><kbd>E</kbd> end turn</span><span><kbd>M</kbd> map</span><span><kbd>Esc</kbd> pause</span>' })
    ].forEach(function (child) { root.appendChild(child); });
    scene(true).appendChild(root);
  }

  // ---------------------------------------------------------------- reward

  /** After a fight: gold, maybe a keepsake, and a pick of 1 from 3 cards (or skip). */
  function reward(run, info, onDone) {
    var root = h('div', { class: 'screen' });
    var row = h('div', { class: 'choice-row scaled' });
    info.cards.forEach(function (id, i) {
      var inst = { uid: -(i + 1), id: id, up: false };
      var card = SG.CardView.make(inst, {});
      card.classList.add('pickable');
      card.addEventListener('click', function () { SG.Audio.play('click'); SG.Run.addCard(run, id); onDone(); });
      row.appendChild(h('div', { class: 'shop-col' }, [card, h('div', { class: 'price', text: SG.CARDS[id].rarity.toUpperCase() })]));
    });
    root.appendChild(h('h1', { text: info.title }));
    root.appendChild(h('p', { text: '+' + info.gold + ' gold' + (info.keepsake ? ' · found the ' + SG.KEEPSAKES[info.keepsake].name + ': ' + SG.KEEPSAKES[info.keepsake].text : '') }));
    root.appendChild(h('h2', { text: 'Choose a card for your deck' }));
    root.appendChild(row);
    root.appendChild(h('button', { class: 'btn big', text: 'Skip', onclick: onDone }));
    scene().appendChild(root);
  }

  // ---------------------------------------------------------------- pick one card from a list

  /** Pick a deck card (to upgrade or remove). */
  function chooseCard(heading, cards, onPick, onCancel) {
    var grid = h('div', { class: 'deck-grid' });
    cards.forEach(function (c) {
      var el = SG.CardView.make(c, { small: true });
      el.classList.add('pickable');
      el.addEventListener('click', function () { closeOverlay(); onPick(c); });
      grid.appendChild(el);
    });
    openOverlay(h('div', { class: 'panel modal' }, [h('h2', { text: heading }), grid,
      h('button', { class: 'btn big', text: 'Never mind', onclick: function () { closeOverlay(); onCancel(); } })]));
  }

  // ---------------------------------------------------------------- rest

  function rest(run, onDone) {
    var root = h('div', { class: 'screen' });
    var upgradeable = SG.Run.upgradeable(run);
    function finish(text) { SG.Fx.toast(text); onDone(); }
    root.appendChild(h('h1', { text: 'The Lighthouse' }));
    root.appendChild(h('p', { text: 'A lamp still burns at the top of the stair. Warm yourself, or work at your cards by its light.' }));
    root.appendChild(h('div', { class: 'choice-row' }, [
      h('div', { class: 'panel shop-col', style: 'width:300px' }, [h('div', { html: SG.Art.icon('heart', '#ff7a6e').replace('<svg', '<svg width="64" height="64"') }),
        h('h2', { text: 'Rest' }), h('p', { text: 'Heal ' + SG.Run.restHeal(run) + ' HP.' }),
        h('button', { class: 'btn big amber', text: 'Rest', onclick: function () { SG.Run.restHealChoice(run); SG.Audio.play('heal'); finish('You feel the lamp warm you.'); } })]),
      h('div', { class: 'panel shop-col', style: 'width:300px' }, [h('div', { html: SG.Art.icon('rest', '#ffe0a1').replace('<svg', '<svg width="64" height="64"') }),
        h('h2', { text: 'Tend the Lamp' }), h('p', { text: 'Upgrade one card.' }),
        h('button', { class: 'btn big amber', text: 'Upgrade', disabled: !upgradeable.length, onclick: function () {
          chooseCard('Choose a card to upgrade', upgradeable, function (card) { SG.Run.upgradeCard(card); SG.Audio.play('win'); finish(SG.CARDS[card.id].name + ' upgraded.'); }, function () {});
        } })])
    ]));
    scene().appendChild(root);
  }

  // ---------------------------------------------------------------- shop

  function shop(run, stock, onLeave) {
    var root = h('div', { class: 'screen', style: 'justify-content:flex-start;padding-top:18px' });
    function refresh() { SG.Flow.refreshTopbar(); shop(run, stock, onLeave); }
    root.appendChild(h('h1', { text: 'The Floating Market' }));
    root.appendChild(h('p', { text: 'Barges lashed together, every lamp for sale. You have ' + run.gold + ' gold.' }));
    var cards = h('div', { class: 'shop-grid scaled' });
    stock.cards.forEach(function (item, i) {
      var card = SG.CardView.make({ uid: -(i + 1), id: item.id, up: false }, {});
      if (item.sold) card.classList.add('sold');
      else if (run.gold >= item.price) card.classList.add('pickable');
      card.addEventListener('click', function () {
        if (item.sold || run.gold < item.price) { SG.Fx.toast(item.sold ? 'Sold' : 'Not enough gold'); return; }
        run.gold -= item.price; item.sold = true; SG.Run.addCard(run, item.id); SG.Audio.play('gold'); refresh();
      });
      cards.appendChild(h('div', { class: 'shop-col' }, [card, h('div', { class: 'price', text: item.sold ? 'SOLD' : item.price + ' gold' })]));
    });
    root.appendChild(cards);
    var extras = h('div', { class: 'shop-extras' });
    if (stock.keepsake) {
      var k = SG.KEEPSAKES[stock.keepsake.id];
      extras.appendChild(h('div', { class: 'shop-item' }, [h('b', { text: k.name }), h('small', { text: k.text }),
        h('button', { class: 'btn amber', text: stock.keepsake.sold ? 'Sold' : 'Buy · ' + stock.keepsake.price + 'g', disabled: stock.keepsake.sold || run.gold < stock.keepsake.price, onclick: function () {
          run.gold -= stock.keepsake.price; stock.keepsake.sold = true; run.keepsakes.push(stock.keepsake.id); SG.Audio.play('gold'); refresh(); } })]));
    }
    extras.appendChild(h('div', { class: 'shop-item' }, [h('b', { text: 'Card removal' }), h('small', { text: 'Strip one card from your deck.' }),
      h('button', { class: 'btn amber', text: stock.removed ? 'Done' : 'Remove · ' + stock.removePrice + 'g', disabled: stock.removed || run.gold < stock.removePrice, onclick: function () {
        chooseCard('Choose a card to remove', run.deck.slice(), function (card) { run.gold -= stock.removePrice; stock.removed = true; SG.Run.removeCard(run, card); SG.Audio.play('gold'); refresh(); }, function () {});
      } })]));
    extras.appendChild(h('div', { class: 'shop-item' }, [h('b', { text: 'Hot fish stew' }), h('small', { text: 'Heal 20 HP.' }),
      h('button', { class: 'btn amber', text: stock.meal ? 'Eaten' : 'Eat · ' + stock.mealPrice + 'g', disabled: stock.meal || run.gold < stock.mealPrice, onclick: function () {
        run.gold -= stock.mealPrice; stock.meal = true; run.hp = Math.min(run.maxHp, run.hp + 20); SG.Audio.play('heal'); refresh(); } })]));
    root.appendChild(extras);
    root.appendChild(h('button', { class: 'btn big', style: 'margin-top:22px', text: 'Leave the market', onclick: onLeave }));
    var sc = scene();
    sc.appendChild(root);
  }

  // ---------------------------------------------------------------- event and treasure

  function event(run, ev, onDone) {
    var root = h('div', { class: 'screen' });
    var box = h('div', { class: 'panel event-box' });
    var choices = h('div', { class: 'event-choices' });
    box.appendChild(h('h2', { text: ev.title }));
    box.appendChild(h('div', { class: 'event-text', text: ev.text }));
    ev.choices.forEach(function (choice) {
      var ok = !choice.req || choice.req(run);
      choices.appendChild(h('button', { class: 'btn', text: choice.label + (ok ? '' : ' (not enough gold)'), disabled: !ok, onclick: function () {
        var result = choice.run(SG.Run.eventHelpers(run));
        SG.Flow.refreshTopbar();
        SG.dom.clear(box);
        box.appendChild(h('h2', { text: ev.title }));
        box.appendChild(h('div', { class: 'event-text', text: result }));
        box.appendChild(h('div', { class: 'event-choices' }, [h('button', { class: 'btn amber', text: 'Continue', onclick: onDone })]));
      } }));
    });
    box.appendChild(choices);
    root.appendChild(h('h1', { text: 'A Bottle on the Tide' }));
    root.appendChild(box);
    scene().appendChild(root);
  }

  function treasure(run, res, onDone) {
    var root = h('div', { class: 'screen' });
    root.appendChild(h('h1', { text: 'A Chest on the Sandbar' }));
    var k = res.keepsake ? SG.KEEPSAKES[res.keepsake] : null;
    root.appendChild(h('p', { text: 'Inside: ' + res.gold + ' gold' + (k ? ' and the ' + k.name + ' (' + k.text + ')' : '') + '.' }));
    root.appendChild(h('button', { class: 'btn big amber', text: 'Take it and go', onclick: onDone }));
    scene().appendChild(root);
  }

  // ---------------------------------------------------------------- run summary

  function summary(run, handlers) {
    var won = run.over === 'win';
    var floors = Math.min(SG.Map.FLOORS, run.floor + (won ? 1 : 0));
    var root = h('div', { class: 'screen' });
    var kinds = { strike: 0, guard: 0, rite: 0 };
    run.deck.forEach(function (c) { if (kinds[SG.CARDS[c.id].kind] !== undefined) kinds[SG.CARDS[c.id].kind]++; });
    root.appendChild(h('div', { class: 'panel summary ' + (won ? 'win' : 'lose') }, [
      h('div', { class: 'headline', text: won ? 'The Undertow is stilled' : 'The lantern goes out' }),
      h('p', { text: won ? 'The tide settles and the archipelago breathes. Your light is the first thing it sees.' : 'Cause: struck down by ' + run.cause + '.' }),
      h('div', { class: 'stat-grid' }, [stat(floors + ' / 12', 'Floors'), stat(String(run.deck.length), 'Cards'), stat(String(run.gold), 'Gold'), stat(run.keepsakes.length + '', 'Keepsakes')]),
      h('p', { text: 'Deck: ' + kinds.strike + ' Strikes, ' + kinds.guard + ' Guards, ' + kinds.rite + ' Rites · fights won: ' + run.stats.fights + ' · seed ' + run.seed }),
      h('div', { class: 'choice-row' }, [
        h('button', { class: 'btn big amber', text: 'Same seed again', onclick: function () { handlers.again(run.seed); } }),
        h('button', { class: 'btn big', text: 'New seed', onclick: function () { handlers.again(String(1 + Math.floor(Math.random() * 99999))); } }),
        h('button', { class: 'btn big', text: 'View deck', onclick: function () { showDeck(run); } })
      ])
    ]));
    scene().appendChild(root);
  }

  function stat(value, label) {
    return h('div', { class: 'stat' }, [h('b', { text: value }), h('span', { text: label })]);
  }

  SG.Screens = { title: title, reward: reward, rest: rest, shop: shop, event: event, treasure: treasure, summary: summary,
    showPile: showPile, showDeck: showDeck, showMapOverlay: showMapOverlay, showPause: showPause, closeOverlay: closeOverlay, overlayOpen: overlayOpen };
})();
