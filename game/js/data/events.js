// Bottle rooms: a short text event with two choices. A choice may need something (req) and
// returns a line describing what happened. The effects use the run helpers in run.js, so the
// same bookkeeping (gold floor, HP floor, deck changes) applies everywhere.
(function () {
  var EVENTS = [
    { id: 'tide_pool', title: 'The Whispering Tide Pool',
      text: 'A pool of glassy water mutters your name. Something under the surface is holding a spark of old lantern fire.',
      choices: [
        { label: 'Wade in (lose 9 HP, upgrade a card)', run: function (R) { R.loseHp(9); return R.upgradeRandom() || 'The spark finds nothing to polish.'; } },
        { label: 'Walk past (gain 30 gold)', run: function (R) { R.gainGold(30); return 'Coins glint in the sand as you leave. +30 gold.'; } }
      ] },
    { id: 'drowned_chest', title: "The Drowned Merchant's Chest",
      text: 'A chest, green with weed, clamps its lid shut on a rope of pearls. The latch looks brittle.',
      choices: [
        { label: 'Pry it open (lose 7 HP, gain 90 gold)', run: function (R) { R.loseHp(7); R.gainGold(90); return 'The lid snaps your knuckles, but the pearls are real. +90 gold.'; } },
        { label: 'Take the wick from the lid (heal 14 HP)', run: function (R) { R.heal(14); return 'A clean wick, still dry. You feel steadier. +14 HP.'; } }
      ] },
    { id: 'gull_parliament', title: 'The Gull Parliament',
      text: 'A hundred gulls sit on a wreck and argue in a rhythm you almost understand. One looks at your satchel.',
      choices: [
        { label: 'Feed them (lose 15 gold, +5 max HP)', req: function (run) { return run.gold >= 15; }, run: function (R) { R.gainGold(-15); R.gainMaxHp(5); return 'They fan out in thanks. +5 max HP.'; } },
        { label: 'Shoo them off (gain a random common card)', run: function (R) { return R.gainRandomCard('common'); } }
      ] },
    { id: 'glass_fisher', title: 'The Glass Fisher',
      text: 'An old fisher angles for moonlight with a line of blown glass. A charm swings from the hook.',
      choices: [
        { label: 'Buy the charm (lose 70 gold, gain a keepsake)', req: function (run) { return run.gold >= 70; }, run: function (R) { R.gainGold(-70); return R.gainKeepsake(); } },
        { label: 'Trade stories (heal 8 HP)', run: function (R) { R.heal(8); return 'You tell the one about the lighthouse that walked. +8 HP.'; } }
      ] },
    { id: 'salt_altar', title: 'The Salt Altar',
      text: 'A table of crusted salt, a bowl for offerings. The air tastes like a coin held under the tongue.',
      choices: [
        { label: 'Offer blood (lose 8 HP, gain an uncommon card)', run: function (R) { R.loseHp(8); return R.gainRandomCard('uncommon'); } },
        { label: 'Offer gold (lose 40 gold, upgrade a card)', req: function (run) { return run.gold >= 40; }, run: function (R) { R.gainGold(-40); return R.upgradeRandom() || 'The salt shrugs; nothing to improve.'; } }
      ] },
    { id: 'sunken_choir', title: 'The Sunken Choir',
      text: 'A hymn rises from the water in no language you know. It wants a lantern keeper to carry the low part.',
      choices: [
        { label: 'Sing along (50%: +6 max HP, else lose 10 HP)', run: function (R) { if (R.rng.chance(0.5)) { R.gainMaxHp(6); return 'Your voice settles into the chord. +6 max HP.'; } R.loseHp(10); return 'You miss the note; the water bites. -10 HP.'; } },
        { label: 'Cover your ears (gain 12 gold)', run: function (R) { R.gainGold(12); return 'Quiet. A few coins have floated up beside you. +12 gold.'; } }
      ] },
    { id: 'old_wine', title: 'A Bottle of Old Wine',
      text: 'The cork is wax-sealed and the label has been rained off. Inside, something sloshes warmly.',
      choices: [
        { label: 'Drink (heal 20 HP, gain a Silt card)', run: function (R) { R.heal(20); R.addCard('silt'); return 'Warmth, then a muddy headache. +20 HP, a Silt card joins your deck.'; } },
        { label: 'Sell the bottle (gain 45 gold)', run: function (R) { R.gainGold(45); return 'A collector on a passing skiff pays up. +45 gold.'; } }
      ] },
    { id: 'mapmakers_ghost', title: "The Mapmaker's Ghost",
      text: 'A figure traces your route in the air with a finger of fog. "I could take something off your map," it says.',
      choices: [
        { label: 'Lose a Brine Jab or Sea Wall from your deck', run: function (R) { return R.removeBasic() || 'The ghost finds nothing to take and shrugs.'; } },
        { label: 'Ask for payment instead (gain 40 gold)', run: function (R) { R.gainGold(40); return 'It scrapes together a little silver. +40 gold.'; } }
      ] }
  ];

  SG.EVENTS = EVENTS;
})();
