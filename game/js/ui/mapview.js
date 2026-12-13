// The map screen: the archipelago drawn left to right, floor by floor, ending in the boss. Rooms
// you can enter pulse amber; the road you have taken is lit; the rest is dim but visible, so the
// road ahead can be planned. Also used read-only as the M overlay during a fight.
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var X0 = 140;
  var X1 = 1470;
  var Y0 = 150;
  var LANE_GAP = 190;

  /** Small stable wobble per room so the map looks hand-drawn, not gridded. */
  function wobble(id, salt) {
    var n = SG.hashSeed(id + salt) % 1000;
    return (n / 1000 - 0.5) * 44;
  }

  function position(node) {
    var step = (X1 - X0) / SG.Map.FLOORS;
    if (node.type === 'boss') return { x: X1 + 10, y: Y0 + 1.5 * LANE_GAP };
    return { x: X0 + node.floor * step + wobble(node.id, 'x') * 0.6, y: Y0 + node.lane * LANE_GAP + wobble(node.id, 'y') };
  }

  function el(name, attrs, parent) {
    var node = document.createElementNS(NS, name);
    for (var key in attrs) node.setAttribute(key, attrs[key]);
    if (parent) parent.appendChild(node);
    return node;
  }

  /** A soft curved road between two rooms. */
  function road(from, to, lit, parent) {
    var mx = (from.x + to.x) / 2;
    el('path', { d: 'M' + from.x + ' ' + from.y + ' C' + mx + ' ' + from.y + ' ' + mx + ' ' + to.y + ' ' + to.x + ' ' + to.y,
      fill: 'none', stroke: lit ? '#ffb84a' : '#5ec9b8', 'stroke-width': lit ? 6 : 3, 'stroke-dasharray': lit ? '0' : '3 9',
      'stroke-linecap': 'round', opacity: lit ? 0.95 : 0.4 }, parent);
  }

  /** The backdrop: sea, islands under the rooms, a lighthouse at the end. */
  function backdrop(svg) {
    el('rect', { x: 0, y: 0, width: 1600, height: 860, fill: '#0b2038' }, svg);
    for (var i = 0; i < 6; i++) {
      el('path', { d: 'M0 ' + (90 + i * 150) + ' q100 -24 200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0', fill: 'none', stroke: '#16456a', 'stroke-width': 3, opacity: 0.5 }, svg);
    }
    for (var f = 0; f <= SG.Map.FLOORS; f++) {
      var gx = X0 + f * ((X1 - X0) / SG.Map.FLOORS);
      var label = el('text', { x: gx, y: 806, 'text-anchor': 'middle', fill: '#93b5b3', 'font-size': 15 }, svg);
      label.textContent = f === SG.Map.FLOORS ? 'BOSS' : String(f + 1);
    }
  }

  /** Build the map element for a run. interactive: rooms can be clicked to travel. */
  function build(run, interactive) {
    var root = document.createElement('div');
    root.className = 'map-screen';
    var title = document.createElement('div');
    title.className = 'map-title';
    title.textContent = 'The Drowned Archipelago';
    var sub = document.createElement('div');
    sub.className = 'map-sub';
    sub.textContent = interactive ? 'Choose where the lantern leads next. The Undertow waits at the end of the road.' : 'Your route so far (press M to close)';
    var svg = el('svg', { class: 'map-svg', viewBox: '0 0 1600 860' });
    backdrop(svg);
    var avail = interactive ? SG.Run.availableNodes(run) : [];
    var positions = {};
    run.map.floors.forEach(function (row) { row.forEach(function (n) { positions[n.id] = position(n); }); });

    run.map.floors.forEach(function (row) {
      row.forEach(function (n) {
        n.next.forEach(function (id) {
          var target = SG.Map.nodeById(run.map, id);
          road(positions[n.id], positions[id], n.visited && target.visited, svg);
        });
      });
    });

    run.map.floors.forEach(function (row) {
      row.forEach(function (n) { drawRoom(svg, run, n, positions[n.id], avail.indexOf(n) !== -1, interactive); });
    });

    var legend = document.createElement('div');
    legend.className = 'legend';
    ['fight', 'elite', 'rest', 'market', 'bottle', 'treasure', 'boss'].forEach(function (type) {
      var r = SG.Art.room[type];
      var span = document.createElement('span');
      span.innerHTML = SG.Art.icon(r.icon, r.color) + r.label;
      legend.appendChild(span);
    });
    root.appendChild(title);
    root.appendChild(sub);
    root.appendChild(svg);
    root.appendChild(legend);
    return root;
  }

  function drawRoom(svg, run, node, p, available, interactive) {
    var r = SG.Art.room[node.type];
    var big = node.type === 'boss';
    var radius = big ? 46 : 27;
    var here = run.pos === node;
    var g = el('g', { class: 'node' + (available ? ' avail' : ''), transform: 'translate(' + p.x + ',' + p.y + ')' }, svg);
    if (available) el('circle', { class: 'halo', r: radius + 11, fill: 'none', stroke: '#ffb84a', 'stroke-width': 4 }, g);
    el('circle', { r: radius, fill: node.visited ? '#1d6f6a' : '#0f2a48', stroke: here ? '#ffe0a1' : node.visited ? '#5ec9b8' : available ? '#ffb84a' : '#3f6f95', 'stroke-width': here ? 5 : 3 }, g);
    var icon = el('g', { transform: 'translate(' + (-radius * 0.62) + ',' + (-radius * 0.62) + ') scale(' + (radius * 1.24 / 32) + ')', opacity: node.visited && !here ? 0.55 : 1 }, g);
    icon.innerHTML = SG.Art.icon(r.icon, r.color).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    if (here) {
      var flame = el('circle', { cy: -radius - 12, r: 7, fill: '#ffb84a' }, g);
      flame.setAttribute('class', 'halo');
    }
    if (available || big) {
      var label = el('text', { y: radius + 26, 'text-anchor': 'middle', fill: big ? '#ff8a7c' : '#ffe0a1', 'font-size': big ? 24 : 19, 'font-weight': 800 }, g);
      label.textContent = big ? 'THE UNDERTOW' : r.label;
    }
    var tip = el('title', {}, g);
    tip.textContent = r.label + (node.visited ? ' (visited)' : '');
    if (available && interactive) g.addEventListener('click', function () { SG.Flow.chooseNode(node); });
  }

  SG.MapView = { build: build };
})();
