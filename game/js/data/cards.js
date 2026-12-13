// Card definitions. Three kinds: strike (attacks), guard (Ward), rite (tricks and powers).
// Each card has base numbers in v and the numbers it has once upgraded in u (merged over v).
// play(cx, v, target) uses the combat helpers in cx (see combat.js makeContext).
// Text uses {name} tokens that are replaced by the current numbers, so upgrades update the text.
(function () {
  var CARDS = {};

  function card(def) {
    def.u = def.u || {};
    def.v = def.v || {};
    CARDS[def.id] = def;
  }

  // ---------- Strikes ----------
  card({ id: 'brine_jab', name: 'Brine Jab', kind: 'strike', rarity: 'common', cost: 1, target: 'enemy',
    v: { d: 6 }, u: { d: 9 }, text: 'Deal {d} damage.',
    play: function (cx, v, t) { cx.attack(t, v.d); } });

  card({ id: 'barnacle_cut', name: 'Barnacle Cut', kind: 'strike', rarity: 'common', cost: 0, target: 'enemy',
    v: { d: 3 }, u: { d: 5 }, text: 'Deal {d} damage.',
    play: function (cx, v, t) { cx.attack(t, v.d); } });

  card({ id: 'hook_haul', name: 'Hook Haul', kind: 'strike', rarity: 'common', cost: 1, target: 'enemy',
    v: { d: 4, b: 1 }, u: { d: 6, b: 2 }, text: 'Deal {d} damage. Apply {b} Brittle.',
    play: function (cx, v, t) { cx.attack(t, v.d); cx.brittle(t, v.b); } });

  card({ id: 'wave_crest', name: 'Wave Crest', kind: 'strike', rarity: 'common', cost: 1, target: 'enemy',
    v: { d: 5, t: 5 }, u: { d: 6, t: 7 }, text: 'Deal {d} damage. High tide (3+): {t} more.',
    play: function (cx, v, t) { cx.attack(t, v.d + (cx.tide() >= 3 ? v.t : 0)); } });

  card({ id: 'spray_volley', name: 'Spray Volley', kind: 'strike', rarity: 'common', cost: 1, target: 'all',
    v: { d: 4 }, u: { d: 6 }, text: 'Deal {d} damage to ALL enemies.',
    play: function (cx, v) { cx.attackAll(v.d); } });

  card({ id: 'reef_rake', name: 'Reef Rake', kind: 'strike', rarity: 'uncommon', cost: 1, target: 'enemy',
    v: { d: 4, n: 2 }, u: { d: 6, n: 2 }, text: 'Deal {d} damage {n} times.',
    play: function (cx, v, t) { for (var i = 0; i < v.n; i++) cx.attack(t, v.d); } });

  card({ id: 'ebb_slash', name: 'Ebb Slash', kind: 'strike', rarity: 'uncommon', cost: 1, target: 'enemy', ebb: 2,
    v: { d: 6, e: 9 }, u: { d: 8, e: 11 }, text: 'Deal {d}. Ebb 2: lower Tide by 2 and deal {e} more.',
    play: function (cx, v, t) { cx.attack(t, v.d); if (cx.ebb(2)) cx.attack(t, v.e); } });

  card({ id: 'undertow_drag', name: 'Undertow Drag', kind: 'strike', rarity: 'uncommon', cost: 2, target: 'enemy',
    v: { d: 9, b: 2 }, u: { d: 12, b: 3 }, text: 'Deal {d} damage. Apply {b} Brittle.',
    play: function (cx, v, t) { cx.attack(t, v.d); cx.brittle(t, v.b); } });

  card({ id: 'rip_current', name: 'Rip Current', kind: 'strike', rarity: 'uncommon', cost: 2, target: 'enemy',
    v: { d: 11, b: 3 }, u: { d: 14, b: 4 }, text: 'Deal {d} damage. High tide (4+): apply {b} Brine.',
    play: function (cx, v, t) { cx.attack(t, v.d); if (cx.tide() >= 4) cx.brine(t, v.b); } });

  card({ id: 'salt_flurry', name: 'Salt Flurry', kind: 'strike', rarity: 'uncommon', cost: 2, target: 'all',
    v: { d: 5, n: 2 }, u: { d: 6, n: 2 }, text: 'Deal {d} damage to ALL enemies {n} times.',
    play: function (cx, v) { for (var i = 0; i < v.n; i++) cx.attackAll(v.d); } });

  card({ id: 'tidal_crush', name: 'Tidal Crush', kind: 'strike', rarity: 'rare', cost: 2, target: 'enemy',
    v: { m: 4 }, u: { m: 5 }, text: 'Deal {m} damage for each point of Tide (at least 1).',
    play: function (cx, v, t) { cx.attack(t, v.m * Math.max(1, cx.tide())); } });

  card({ id: 'lantern_lance', name: 'Lantern Lance', kind: 'strike', rarity: 'rare', cost: 2, target: 'enemy',
    v: { d: 14, b: 3 }, u: { d: 18, b: 4 }, text: 'Deal {d} damage. Apply {b} Brine.',
    play: function (cx, v, t) { cx.attack(t, v.d); cx.brine(t, v.b); } });

  // ---------- Guards ----------
  card({ id: 'sea_wall', name: 'Sea Wall', kind: 'guard', rarity: 'common', cost: 1, target: 'self',
    v: { w: 6 }, u: { w: 9 }, text: 'Gain {w} Ward.',
    play: function (cx, v) { cx.ward(v.w); } });

  card({ id: 'spindrift', name: 'Spindrift', kind: 'guard', rarity: 'common', cost: 0, target: 'self',
    v: { w: 3 }, u: { w: 5 }, text: 'Gain {w} Ward.',
    play: function (cx, v) { cx.ward(v.w); } });

  card({ id: 'tide_cloak', name: 'Tide Cloak', kind: 'guard', rarity: 'common', cost: 1, target: 'self',
    v: { w: 5, t: 4 }, u: { w: 6, t: 6 }, text: 'Gain {w} Ward. High tide (3+): {t} more.',
    play: function (cx, v) { cx.ward(v.w + (cx.tide() >= 3 ? v.t : 0)); } });

  card({ id: 'coral_brace', name: 'Coral Brace', kind: 'guard', rarity: 'common', cost: 1, target: 'self',
    v: { w: 4, c: 1 }, u: { w: 6, c: 1 }, text: 'Gain {w} Ward. Draw {c} card.',
    play: function (cx, v) { cx.ward(v.w); cx.draw(v.c); } });

  card({ id: 'ebb_shelter', name: 'Ebb Shelter', kind: 'guard', rarity: 'uncommon', cost: 1, target: 'self', ebb: 2,
    v: { w: 6, e: 8 }, u: { w: 8, e: 10 }, text: 'Gain {w} Ward. Ebb 2: lower Tide by 2 and gain {e} more.',
    play: function (cx, v) { cx.ward(v.w); if (cx.ebb(2)) cx.ward(v.e); } });

  card({ id: 'salt_mirror', name: 'Salt Mirror', kind: 'guard', rarity: 'uncommon', cost: 1, target: 'self',
    v: { w: 5, b: 1 }, u: { w: 7, b: 2 }, text: 'Gain {w} Ward. Apply {b} Brittle to ALL enemies.',
    play: function (cx, v) { cx.ward(v.w); cx.brittleAll(v.b); } });

  card({ id: 'keepers_vigil', name: "Keeper's Vigil", kind: 'guard', rarity: 'uncommon', cost: 2, target: 'self',
    v: { w: 12 }, u: { w: 16 }, text: 'Gain {w} Ward.',
    play: function (cx, v) { cx.ward(v.w); } });

  card({ id: 'pearl_aegis', name: 'Pearl Aegis', kind: 'guard', rarity: 'rare', cost: 2, target: 'self',
    v: { w: 6, m: 3 }, u: { w: 8, m: 4 }, text: 'Gain {w} Ward plus {m} for each point of Tide.',
    play: function (cx, v) { cx.ward(v.w + v.m * cx.tide()); } });

  card({ id: 'phosphor_bloom', name: 'Phosphor Bloom', kind: 'guard', rarity: 'rare', cost: 1, target: 'self', exhaust: true,
    v: {}, u: { cost: 0 }, text: 'Double your Ward. Exhaust.',
    play: function (cx) { cx.ward(cx.player().ward); } });

  // ---------- Rites ----------
  card({ id: 'fathom_cast', name: 'Fathom Cast', kind: 'rite', rarity: 'common', cost: 1, target: 'self',
    v: { c: 2 }, u: { c: 3 }, text: 'Draw {c} cards.',
    play: function (cx, v) { cx.draw(v.c); } });

  card({ id: 'spare_oil', name: 'Spare Oil', kind: 'rite', rarity: 'common', cost: 0, target: 'self', exhaust: true,
    v: { e: 1 }, u: { e: 2 }, text: 'Gain {e} Energy. Exhaust.',
    play: function (cx, v) { cx.energy(v.e); } });

  card({ id: 'lamp_trim', name: 'Lamp Trim', kind: 'rite', rarity: 'common', cost: 1, target: 'self', exhaust: true,
    v: { h: 4 }, u: { h: 7 }, text: 'Heal {h} HP. Exhaust.',
    play: function (cx, v) { cx.heal(v.h); } });

  card({ id: 'drowned_chant', name: 'Drowned Chant', kind: 'rite', rarity: 'uncommon', cost: 1, target: 'enemy',
    v: { b: 5 }, u: { b: 8 }, text: 'Apply {b} Brine.',
    play: function (cx, v, t) { cx.brine(t, v.b); } });

  card({ id: 'tidebind', name: 'Tidebind', kind: 'rite', rarity: 'uncommon', cost: 1, target: 'all',
    v: { b: 2 }, u: { b: 3 }, text: 'Apply {b} Brittle to ALL enemies.',
    play: function (cx, v) { cx.brittleAll(v.b); } });

  card({ id: 'moon_pull', name: 'Moon Pull', kind: 'rite', rarity: 'uncommon', cost: 1, target: 'self',
    v: { t: 2, c: 1 }, u: { t: 3, c: 1 }, text: 'Raise Tide by {t}. Draw {c}.',
    play: function (cx, v) { cx.raiseTide(v.t); cx.draw(v.c); } });

  card({ id: 'slack_water', name: 'Slack Water', kind: 'rite', rarity: 'uncommon', cost: 0, target: 'self', ebb: 3,
    v: { e: 2, c: 1 }, u: { e: 2, c: 2 }, text: 'Ebb 3: lower Tide by 3, gain {e} Energy and draw {c}.',
    play: function (cx, v) { if (cx.ebb(3)) { cx.energy(v.e); cx.draw(v.c); } } });

  card({ id: 'crest_the_deep', name: 'Crest the Deep', kind: 'rite', rarity: 'uncommon', cost: 1, target: 'self', exhaust: true,
    v: { c: 1 }, u: { c: 2 }, text: 'Set Tide to 5. Draw {c}. Exhaust.',
    play: function (cx, v) { cx.raiseTide(5); cx.draw(v.c); } });

  card({ id: 'steady_flame', name: 'Steady Flame', kind: 'rite', rarity: 'rare', cost: 2, target: 'self', power: 'flame',
    v: { p: 4 }, u: { p: 6 }, text: 'Power. Each turn, start with {p} Ward.',
    play: function (cx, v) { cx.addPower('flame', v.p); } });

  card({ id: 'salt_rain', name: 'Salt Rain', kind: 'rite', rarity: 'rare', cost: 2, target: 'self', power: 'rain',
    v: { p: 1 }, u: { p: 2 }, text: 'Power. Each turn, apply {p} Brine to ALL enemies.',
    play: function (cx, v) { cx.addPower('rain', v.p); } });

  card({ id: 'moonwell', name: 'Moonwell', kind: 'rite', rarity: 'rare', cost: 2, target: 'self', power: 'moon',
    v: { p: 1 }, u: { p: 2 }, text: 'Power. Tide rises {p} extra each turn.',
    play: function (cx, v) { cx.addPower('moon', v.p); } });

  // A dead card: Silt Hounds and Mudlarks stuff these into your discard pile.
  card({ id: 'silt', name: 'Silt', kind: 'rite', rarity: 'status', cost: 99, target: 'self', unplayable: true,
    v: {}, u: {}, text: 'Unplayable. Clogs your deck.', play: function () {} });

  /** Numbers of a card instance: base values, or upgraded values merged over them. */
  function valuesOf(inst) {
    var def = CARDS[inst.id];
    var out = {};
    var key;
    for (key in def.v) out[key] = def.v[key];
    if (inst.up) for (key in def.u) out[key] = def.u[key];
    return out;
  }

  /** Card text with the current numbers filled in for an instance. */
  function textOf(inst) {
    var def = CARDS[inst.id];
    var v = valuesOf(inst);
    return def.text.replace(/\{(\w+)\}/g, function (all, name) {
      return v[name] === undefined ? all : String(v[name]);
    });
  }

  /** Energy cost of a card instance: an upgrade may carry its own cost. */
  function costOf(inst) {
    var def = CARDS[inst.id];
    return inst.up && def.u.cost !== undefined ? def.u.cost : def.cost;
  }

  /** Card ids a reward or shop may offer, grouped by rarity. */
  function poolByRarity(rarity) {
    var out = [];
    for (var id in CARDS) if (CARDS[id].rarity === rarity) out.push(id);
    return out;
  }

  /** The ten cards every keeper starts with. */
  var STARTER_DECK = ['brine_jab', 'brine_jab', 'brine_jab', 'brine_jab', 'sea_wall', 'sea_wall', 'sea_wall', 'sea_wall', 'wave_crest', 'fathom_cast'];

  SG.CARDS = CARDS;
  SG.STARTER_DECK = STARTER_DECK;
  SG.cardValues = valuesOf;
  SG.cardText = textOf;
  SG.cardCost = costOf;
  SG.cardsOfRarity = poolByRarity;
})();
