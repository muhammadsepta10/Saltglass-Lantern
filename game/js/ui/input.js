// Keyboard controls. 1-9 play a hand card, Tab or the arrow keys move the target, E ends the
// turn, M shows the map, Esc pauses. Mouse controls live in combatview.js (click, drag) and the
// screens. The first key or click also unlocks WebAudio, which browsers hold back until then.
(function () {
  function onKey(ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    SG.Audio.unlock();
    var key = ev.key;
    var typing = ev.target && ev.target.tagName === 'INPUT';
    if (typing && key !== 'Escape') return;

    if (key === 'Escape') { ev.preventDefault(); SG.Flow.togglePause(); return; }
    if (SG.Screens.overlayOpen()) {
      if (key === 'm' || key === 'M') SG.Screens.closeOverlay();
      return;
    }
    if (key === 'm' || key === 'M') { SG.Flow.toggleMap(); return; }
    if (!SG.CombatView.isActive()) return;

    if (key >= '1' && key <= '9') { SG.CombatView.playSlot(Number(key)); return; }
    if (key === 'e' || key === 'E') { ev.preventDefault(); SG.CombatView.endTurn(); return; }
    if (key === 'Tab') { ev.preventDefault(); SG.CombatView.cycleTarget(ev.shiftKey ? -1 : 1); return; }
    if (key === 'ArrowRight' || key === 'ArrowDown') { ev.preventDefault(); SG.CombatView.cycleTarget(1); return; }
    if (key === 'ArrowLeft' || key === 'ArrowUp') { ev.preventDefault(); SG.CombatView.cycleTarget(-1); }
  }

  function install() {
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', function () { SG.Audio.unlock(); });
  }

  SG.Input = { install: install };
})();
