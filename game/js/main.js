// Boot: fit the stage to the window, install the keyboard, then either jump to a debug scene
// (?shot=combat&seed=7) or show the title screen. Nothing else lives here.
(function () {
  function boot() {
    SG.dom.fitStage();
    SG.Input.install();
    var params = new URLSearchParams(window.location.search);
    var shot = params.get('shot');
    var seed = params.get('seed');
    if (shot && SG.Shots.show(shot, seed || '7')) return;
    SG.Flow.showTitle();
    if (seed) {
      var input = document.querySelector('.title-screen input');
      if (input) input.value = seed;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
