// The strip along the top: title, HP, gold, floor, the seed, keepsakes (hover for text) and the
// Deck / Map / Sound / Pause buttons. It is rebuilt whenever the run changes.
(function () {
  function h(tag, attrs, children) { return SG.dom.h(tag, attrs, children); }

  function chip(kind, iconName, color, text) {
    return h('div', { class: 'chip ' + kind }, [h('span', { html: SG.Art.icon(iconName, color) }), h('span', { text: text })]);
  }

  /** Render the bar for a run, or the bare title when there is none. mode: 'run' | 'bare'. */
  function render(run, handlers) {
    var bar = document.getElementById('topbar');
    SG.dom.clear(bar);
    bar.appendChild(h('div', { class: 'brand', text: 'Saltglass Lantern' }));
    if (!run) return;
    var floorText = run.floor < 0 ? 'Floor 0 / 12' : run.pos && run.pos.type === 'boss' ? 'The Undertow' : 'Floor ' + (run.floor + 1) + ' / 12';
    bar.appendChild(chip('hp', 'heart', '#ff7a6e', run.hp + ' / ' + run.maxHp + ' HP'));
    bar.appendChild(chip('gold', 'coin', '#ffb84a', run.gold + ' gold'));
    bar.appendChild(chip('floor', 'boss', '#b5eee0', floorText));
    bar.appendChild(chip('seed', 'wave', '#93b5b3', 'Seed ' + run.seed));
    bar.appendChild(h('div', { class: 'spacer' }));
    var list = h('div', { class: 'keepsakes' });
    run.keepsakes.forEach(function (id) {
      var k = SG.KEEPSAKES[id];
      list.appendChild(h('div', { class: 'keepsake' }, [
        h('span', { html: SG.Art.keepsakeIcon(id) }),
        h('div', { class: 'tip' }, [h('b', { text: k.name }), h('br'), k.text])
      ]));
    });
    bar.appendChild(list);
    bar.appendChild(h('button', { class: 'btn', text: 'Deck (' + run.deck.length + ')', onclick: handlers.deck }));
    bar.appendChild(h('button', { class: 'btn', html: 'Map <kbd>M</kbd>', onclick: handlers.map }));
    bar.appendChild(h('button', { class: 'btn', title: 'Toggle sound', html: SG.Art.icon(SG.Audio.isMuted() ? 'mute' : 'sound', '#b5eee0').replace('<svg', '<svg width="20" height="20" style="vertical-align:middle"'), onclick: handlers.sound }));
    bar.appendChild(h('button', { class: 'btn', html: 'Pause <kbd>Esc</kbd>', onclick: handlers.pause }));
  }

  SG.Topbar = { render: render };
})();
