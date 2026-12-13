// The branching map: 12 floors of rooms in up to 4 lanes, then the boss floor. Rooms connect to
// the rooms one floor up that sit in the same or a neighbouring lane, so the keeper always has a
// few roads to weigh: the quick fight, the risky elite, the safe lighthouse.
//
// Room types: fight, elite, rest (Lighthouse), market, bottle (event), treasure, boss.
(function () {
  var FLOORS = 12;
  var LANES = 4;

  var ROOM_WEIGHTS = [
    { type: 'fight', w: 44 }, { type: 'bottle', w: 18 }, { type: 'market', w: 10 },
    { type: 'rest', w: 10 }, { type: 'elite', w: 12 }
  ];

  /** Choose which lanes hold rooms on a floor: 3 or 4 of them (always 3 on the floor before the boss). */
  function chooseLanes(rng, floor) {
    if (floor === FLOORS - 1) return rng.chance(0.5) ? [0, 1, 2] : [1, 2, 3];
    var lanes = [0, 1, 2, 3];
    if (rng.chance(0.5)) lanes.splice(rng.int(0, 3), 1);
    return lanes;
  }

  /** Pick a room type for a floor using the weights and a few placement rules. */
  function roomTypeFor(rng, floor) {
    if (floor === 0) return 'fight';
    if (floor === 5) return 'treasure';
    if (floor === FLOORS - 1) return 'rest';
    var pool = ROOM_WEIGHTS.filter(function (r) {
      if (r.type === 'elite' && floor < 3) return false;
      if ((r.type === 'rest' || r.type === 'market') && floor < 2) return false;
      return true;
    });
    return rng.weighted(pool).type;
  }

  /** Link each room to rooms one floor up within one lane; every room gets at least one road in and out. */
  function connect(floors) {
    for (var f = 0; f < floors.length - 1; f++) {
      var here = floors[f];
      var up = floors[f + 1];
      here.forEach(function (node) {
        up.forEach(function (other) {
          if (Math.abs(other.lane - node.lane) <= 1) node.next.push(other.id);
        });
        if (node.next.length === 0) node.next.push(nearest(up, node.lane).id);
      });
      up.forEach(function (other) {
        var hasIn = here.some(function (node) { return node.next.indexOf(other.id) !== -1; });
        if (!hasIn) nearest(here, other.lane).next.push(other.id);
      });
    }
  }

  function nearest(nodes, lane) {
    var best = nodes[0];
    nodes.forEach(function (n) { if (Math.abs(n.lane - lane) < Math.abs(best.lane - lane)) best = n; });
    return best;
  }

  /** Thin out roads so the map is not a solid web, never stranding a room. */
  function pruneRoads(rng, floors) {
    for (var f = 0; f < floors.length - 1; f++) {
      var incoming = {};
      floors[f].forEach(function (n) { n.next.forEach(function (id) { incoming[id] = (incoming[id] || 0) + 1; }); });
      floors[f].forEach(function (node) {
        var kept = node.next.length;
        node.next = node.next.filter(function (id) {
          if (kept <= 1 || incoming[id] <= 1 || !rng.chance(0.3)) return true;
          incoming[id] -= 1;
          kept -= 1;
          return false;
        });
      });
    }
  }

  /** Make sure a run offers at least two elites and one market, whatever the dice said. */
  function guaranteeRooms(rng, floors) {
    function count(type) {
      var n = 0;
      floors.forEach(function (row) { row.forEach(function (node) { if (node.type === type) n++; }); });
      return n;
    }
    function force(type, lo, hi) {
      var row = floors[rng.int(lo, hi)];
      var node = rng.pick(row);
      if (node.type === 'fight' || node.type === 'bottle') node.type = type;
    }
    for (var guard = 0; guard < 12 && count('elite') < 2; guard++) force('elite', 3, 9);
    for (var g2 = 0; g2 < 12 && count('market') < 2; g2++) force('market', 2, 9);
  }

  /** Build the whole map from the run's rng. Returns {floors: [[node]], boss: node}. */
  function generate(rng) {
    var floors = [];
    for (var f = 0; f < FLOORS; f++) {
      var lanes = chooseLanes(rng, f);
      floors.push(lanes.map(function (lane) {
        return { id: f + ':' + lane, floor: f, lane: lane, type: roomTypeFor(rng, f), next: [] };
      }));
    }
    var boss = { id: FLOORS + ':1', floor: FLOORS, lane: 1.5, type: 'boss', next: [] };
    floors.push([boss]);
    connect(floors);
    pruneRoads(rng, floors);
    guaranteeRooms(rng, floors);
    return { floors: floors, boss: boss };
  }

  /** Look a node up by id. */
  function nodeById(map, id) {
    for (var f = 0; f < map.floors.length; f++) {
      for (var i = 0; i < map.floors[f].length; i++) if (map.floors[f][i].id === id) return map.floors[f][i];
    }
    return null;
  }

  SG.Map = { FLOORS: FLOORS, LANES: LANES, generate: generate, nodeById: nodeById };
})();
