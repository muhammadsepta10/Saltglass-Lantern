// Keepsakes: ten small charms the keeper carries for the whole run. combat.js and run.js ask
// has(run, id) at the moment each one matters, so a keepsake is just a name, a rarity and a
// sentence here; the effect lives next to the rule it bends (search for the id).
(function () {
  var KEEPSAKES = {
    keepers_wick: { id: 'keepers_wick', name: "Keeper's Wick", rarity: 'start',
      text: 'After each fight, heal 3 HP.' },
    cracked_sextant: { id: 'cracked_sextant', name: 'Cracked Sextant', rarity: 'common',
      text: 'Each fight begins with the Tide at 2.' },
    salt_lantern: { id: 'salt_lantern', name: 'Salt-Crusted Lantern', rarity: 'uncommon',
      text: 'Gain 1 extra Energy on the first turn of each fight.' },
    pearl_thimble: { id: 'pearl_thimble', name: 'Pearl Thimble', rarity: 'common',
      text: 'Start every turn with 2 Ward.' },
    kelp_satchel: { id: 'kelp_satchel', name: 'Kelpwoven Satchel', rarity: 'common',
      text: 'Draw 2 extra cards on the first turn of each fight.' },
    brass_barnacle: { id: 'brass_barnacle', name: 'Brass Barnacle', rarity: 'uncommon',
      text: 'The first attack of each fight also applies 2 Brittle.' },
    mended_sail: { id: 'mended_sail', name: 'Mended Sail', rarity: 'uncommon',
      text: 'After each fight, heal 6 HP more.' },
    glass_float: { id: 'glass_float', name: 'Glass Float', rarity: 'rare',
      text: 'When the Tide reaches 5, gain 1 Energy (once per turn).' },
    ember_shell: { id: 'ember_shell', name: 'Ember Shell', rarity: 'rare',
      text: 'Brine you apply is 1 stronger.' },
    anchor_charm: { id: 'anchor_charm', name: 'Anchor Charm', rarity: 'uncommon',
      text: 'Keep up to 6 Ward at the start of your turn.' }
  };

  /** True when the run carries the keepsake. */
  function has(run, id) {
    return run.keepsakes.indexOf(id) !== -1;
  }

  /** Keepsake ids still available to find (not owned, not the starting one). */
  function findable(run) {
    var out = [];
    for (var id in KEEPSAKES) if (KEEPSAKES[id].rarity !== 'start' && !has(run, id)) out.push(id);
    return out;
  }

  SG.KEEPSAKES = KEEPSAKES;
  SG.hasKeepsake = has;
  SG.findableKeepsakes = findable;
})();
