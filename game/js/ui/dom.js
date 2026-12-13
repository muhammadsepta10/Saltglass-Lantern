// Tiny DOM helpers and the stage scaler. The game is laid out on a fixed 1600x1000 stage; the
// stage is scaled to fit the window, so pointer positions must be converted back to stage units.
(function () {
  var STAGE_W = 1600;
  var STAGE_H = 1000;
  var scale = 1;

  /** Make an element: h('div', {class: 'card', onclick: fn}, [child, 'text']). */
  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    if (attrs) {
      for (var key in attrs) {
        var value = attrs[key];
        if (value === null || value === undefined || value === false) continue;
        if (key === 'class') el.className = value;
        else if (key === 'html') el.innerHTML = value;
        else if (key === 'text') el.textContent = value;
        else if (key.slice(0, 2) === 'on') el.addEventListener(key.slice(2), value);
        else el.setAttribute(key, value === true ? '' : value);
      }
    }
    (children || []).forEach(function (child) {
      if (child === null || child === undefined) return;
      el.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return el;
  }

  function $(selector, root) { return (root || document).querySelector(selector); }

  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  /** Scale the stage to the window, keeping the 16:10 shape. */
  function fitStage() {
    var stage = document.getElementById('stage');
    scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    stage.style.transform = 'scale(' + scale + ')';
  }

  /** Convert a pointer position in the window into stage units. */
  function stagePoint(clientX, clientY) {
    var rect = document.getElementById('stage').getBoundingClientRect();
    return { x: (clientX - rect.left) / scale, y: (clientY - rect.top) / scale };
  }

  /** Centre of an element in stage units. */
  function centerOf(el) {
    var r = el.getBoundingClientRect();
    return stagePoint(r.left + r.width / 2, r.top + r.height / 2);
  }

  /** Wait helper for animation sequences. */
  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  window.addEventListener('resize', fitStage);

  SG.dom = { h: h, $: $, clear: clear, fitStage: fitStage, stagePoint: stagePoint, centerOf: centerOf, wait: wait,
    STAGE_W: STAGE_W, STAGE_H: STAGE_H };
})();
