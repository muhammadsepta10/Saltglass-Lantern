// Visual effects layered over the stage: floating damage numbers, flying cards, banners, toasts.
// Everything is positioned in stage units inside #fx, so effects survive the scene re-rendering.
(function () {
  function h(tag, attrs, children) { return SG.dom.h(tag, attrs, children); }

  function layer() { return document.getElementById('fx'); }

  /** A number or word that floats up from a point and fades (damage, Ward, heal, status). */
  function floatText(x, y, text, kind) {
    var el = h('div', { class: 'num ' + (kind || 'dmg'), text: text });
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    layer().appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1200);
  }

  /** A clone of a card element flies from where it was to a target point, shrinking away. */
  function flyCard(cardEl, from, to) {
    var clone = cardEl.cloneNode(true);
    clone.className = cardEl.className.replace(/\b(lifted|dragging|fresh)\b/g, '') + ' fly';
    clone.style.left = (from.x - cardEl.offsetWidth / 2) + 'px';
    clone.style.top = (from.y - cardEl.offsetHeight / 2) + 'px';
    clone.style.setProperty('--tx', (to.x - cardEl.offsetWidth / 2) + 'px');
    clone.style.setProperty('--ty', (to.y - cardEl.offsetHeight / 2) + 'px');
    clone.style.transform = '';
    layer().appendChild(clone);
    setTimeout(function () { if (clone.parentNode) clone.parentNode.removeChild(clone); }, 450);
  }

  /** A big word across the battlefield ("Turn 3", a boss phase). */
  function banner(text) {
    var el = h('div', { class: 'turn-banner', text: text });
    layer().appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1400);
  }

  var toastTimer = null;

  /** A short message under the top bar. */
  function toast(text) {
    var el = document.getElementById('toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 1600);
  }

  /** Restart a CSS animation class on an element (shake, lunge). */
  function pulseClass(el, name, ms) {
    if (!el) return;
    el.classList.remove(name);
    void el.offsetWidth;
    el.classList.add(name);
    setTimeout(function () { el.classList.remove(name); }, ms || 400);
  }

  SG.Fx = { floatText: floatText, flyCard: flyCard, banner: banner, toast: toast, pulseClass: pulseClass };
})();
