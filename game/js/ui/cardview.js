// Builds the DOM for one card: cost lantern, name, illustration, kind ribbon, rarity gem and
// rules text. Used by the hand, rewards, the shop and the deck viewer, so a card always looks
// the same wherever it appears.
(function () {
  function h(tag, attrs, children) { return SG.dom.h(tag, attrs, children); }

  var KIND_LABEL = { strike: 'STRIKE', guard: 'GUARD', rite: 'RITE' };

  /** Rules text with the numbers picked out in amber. */
  function richText(inst) {
    var text = SG.cardText(inst).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return text.replace(/(\d+)/g, '<b>$1</b>');
  }

  /**
   * Make a card element for a card instance {uid, id, up}.
   * opts: small (compact size), slot (hotkey number shown in the corner).
   */
  function make(inst, opts) {
    var options = opts || {};
    var def = SG.CARDS[inst.id];
    var kind = def.rarity === 'status' ? 'status' : def.kind;
    var classes = 'card ' + kind + (inst.up ? ' up' : '') + (options.small ? ' small' : '') + (def.unplayable ? ' unplayable' : '');
    var cost = def.unplayable ? '' : String(SG.cardCost(inst));
    var el = h('div', { class: classes, 'data-uid': String(inst.uid), 'data-id': inst.id }, [
      h('div', { class: 'cost', text: cost, style: def.unplayable ? 'display:none' : null }),
      h('div', { class: 'name', text: def.name + (inst.up ? '+' : '') }),
      h('div', { class: 'art', html: SG.Art.cardArt(inst.id) }),
      h('div', { class: 'ribbon', text: def.rarity === 'status' ? 'STATUS' : KIND_LABEL[def.kind] }),
      h('div', { class: 'rarity-gem ' + def.rarity }),
      h('div', { class: 'text', html: richText(inst) }),
      options.slot ? h('div', { class: 'slot-key', text: String(options.slot) }) : null
    ]);
    return el;
  }

  SG.CardView = { make: make };
})();
