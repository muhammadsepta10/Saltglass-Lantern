// Seeded random numbers. Every run, map, shuffle and reward comes from one seed so a seed shown
// on screen can be typed back in (?seed=7) to replay the same archipelago.
// All game scripts share one global namespace, SG, because file:// pages cannot load ES modules.
var SG = window.SG || {};
window.SG = SG;

(function () {
  /** Turn any text or number into a 32 bit unsigned integer seed (FNV-1a). */
  function hashSeed(value) {
    var text = String(value);
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /** A small fast generator (mulberry32). Returns an object with the helpers the game needs. */
  function makeRng(seed) {
    var state = hashSeed(seed) || 1;

    function next() {
      state = (state + 0x6d2b79f5) | 0;
      var t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    return {
      next: next,
      /** Integer in [lo, hi] inclusive. */
      int: function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
      /** True with the given chance (0..1). */
      chance: function (p) { return next() < p; },
      /** One random item of an array. */
      pick: function (list) { return list[Math.floor(next() * list.length)]; },
      /** A shuffled copy (Fisher-Yates). */
      shuffle: function (list) {
        var copy = list.slice();
        for (var i = copy.length - 1; i > 0; i--) {
          var j = Math.floor(next() * (i + 1));
          var tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
        }
        return copy;
      },
      /** Pick by weight: items is [{w: number, ...}]. */
      weighted: function (items) {
        var total = 0;
        for (var i = 0; i < items.length; i++) total += items[i].w;
        var roll = next() * total;
        for (var k = 0; k < items.length; k++) {
          roll -= items[k].w;
          if (roll < 0) return items[k];
        }
        return items[items.length - 1];
      }
    };
  }

  SG.hashSeed = hashSeed;
  SG.makeRng = makeRng;
})();
