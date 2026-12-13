// Enemy definitions: 7 normal sea creatures, 3 elites and the boss, the Undertow.
// An enemy cycles through its pattern, one intent per turn, so a careful keeper can read the
// intent icon and number and plan a block. The boss has phases: crossing an HP line swaps the
// pattern and may grant Ward or Swell (Swell adds damage to every later attack).
//
// Intent kinds: attack {dmg, hits}, block {amt}, debuff {status: brine|brittle|silt, n},
// buff {amt} (gain Swell). Constructors below keep the tables short.
(function () {
  function atk(dmg, hits) { return { kind: 'attack', dmg: dmg, hits: hits || 1 }; }
  function blk(amt) { return { kind: 'block', amt: amt }; }
  function dbf(status, n) { return { kind: 'debuff', status: status, n: n }; }
  function buf(amt) { return { kind: 'buff', amt: amt }; }

  var ENEMIES = {
    // ---------- normal ----------
    crab: { id: 'crab', name: 'Brine Crab', tier: 'normal', hp: [18, 22], art: 'crab',
      pattern: [atk(6), blk(6), atk(8)] },
    gull: { id: 'gull', name: 'Wreck Gull', tier: 'normal', hp: [16, 20], art: 'gull',
      pattern: [atk(4, 2), atk(3, 3), buf(2)] },
    kelp: { id: 'kelp', name: 'Kelp Shambler', tier: 'normal', hp: [30, 34], art: 'kelp',
      pattern: [dbf('brine', 3), atk(8), atk(11), blk(8)] },
    hound: { id: 'hound', name: 'Silt Hound', tier: 'normal', hp: [26, 30], art: 'hound',
      pattern: [dbf('silt', 1), atk(8), atk(5, 2)] },
    siren: { id: 'siren', name: 'Tide Siren', tier: 'normal', hp: [24, 28], art: 'siren',
      pattern: [dbf('brittle', 2), atk(9), blk(9), atk(6)] },
    lamp: { id: 'lamp', name: 'Lanternfish', tier: 'normal', hp: [22, 26], art: 'lamp',
      pattern: [buf(2), atk(6), atk(8)] },
    brute: { id: 'brute', name: 'Barnacle Brute', tier: 'normal', hp: [38, 44], art: 'brute',
      pattern: [blk(10), atk(14), atk(8), dbf('brittle', 2)] },

    // ---------- elites ----------
    warden: { id: 'warden', name: 'Drowned Warden', tier: 'elite', hp: [62, 68], art: 'warden',
      pattern: [buf(3), atk(12), atk(7, 2), dbf('brine', 4), atk(16)] },
    matriarch: { id: 'matriarch', name: 'Coral Matriarch', tier: 'elite', hp: [58, 64], art: 'matriarch',
      pattern: [blk(14), atk(11), dbf('brine', 5), atk(6, 3)] },
    bellringer: { id: 'bellringer', name: 'Bellringer Ghost', tier: 'elite', hp: [52, 58], art: 'bellringer',
      pattern: [dbf('brittle', 3), atk(9, 2), buf(3), atk(14)] },

    // ---------- boss ----------
    undertow: { id: 'undertow', name: 'The Undertow', tier: 'boss', hp: [130, 130], art: 'undertow',
      pattern: [atk(11), dbf('brine', 2), blk(10), atk(6, 2)],
      phases: [
        { below: 0.6, name: 'The Deep Pull', ward: 12, swell: 1,
          pattern: [atk(13), dbf('brittle', 2), atk(7, 3), buf(2)] },
        { below: 0.3, name: 'Maelstrom', ward: 8, swell: 1,
          pattern: [atk(18), atk(9, 3), dbf('silt', 2), atk(12, 2)] }
      ] }
  };

  /** Fight groups by difficulty. Floor index picks the bucket in run.js. */
  var ENCOUNTERS = {
    easy: [['crab'], ['gull', 'gull'], ['crab', 'gull'], ['lamp']],
    mid: [['kelp', 'gull'], ['hound', 'crab'], ['siren', 'gull'], ['lamp', 'gull', 'gull'], ['brute']],
    hard: [['siren', 'hound'], ['brute', 'gull'], ['kelp', 'lamp', 'gull'], ['hound', 'siren', 'crab'], ['brute', 'lamp']],
    elite: [['warden'], ['matriarch'], ['bellringer']],
    boss: [['undertow']]
  };

  /** The intent an enemy shows for its next turn, from its current phase pattern. */
  function nextIntent(enemy) {
    var pattern = enemy.pattern;
    return pattern[enemy.moveIdx % pattern.length];
  }

  SG.ENEMIES = ENEMIES;
  SG.ENCOUNTERS = ENCOUNTERS;
  SG.nextIntent = nextIntent;
})();
