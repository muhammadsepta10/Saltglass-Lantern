// Sound, synthesized live with WebAudio: no audio files. A handful of short voices (play, hit,
// block, win, lose, draw, tide) built from oscillators and filtered noise, plus a mute toggle.
// Browsers start audio only after a click or key press, so the context is made lazily.
(function () {
  var ctx = null;
  var master = null;
  var muted = false;

  /** Create (or resume) the audio context. Returns null if WebAudio is unavailable. */
  function ensure() {
    if (muted) return null;
    if (!ctx) {
      var Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /** One enveloped oscillator note. */
  function tone(freq, start, length, type, volume, slideTo) {
    var c = ensure();
    if (!c) return;
    var t0 = c.currentTime + start;
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + length);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume || 0.4, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + length + 0.05);
  }

  /** A burst of filtered noise, for hits and splashes. */
  function noise(start, length, freq, volume) {
    var c = ensure();
    if (!c) return;
    var t0 = c.currentTime + start;
    var frames = Math.floor(c.sampleRate * length);
    var buffer = c.createBuffer(1, frames, c.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    var src = c.createBufferSource();
    src.buffer = buffer;
    var filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    var gain = c.createGain();
    gain.gain.value = volume || 0.5;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  var voices = {
    play: function () { tone(520, 0, 0.12, 'triangle', 0.3, 780); tone(780, 0.05, 0.14, 'sine', 0.2); },
    draw: function () { noise(0, 0.07, 3200, 0.25); },
    hit: function () { noise(0, 0.18, 900, 0.7); tone(140, 0, 0.16, 'square', 0.28, 60); },
    hurt: function () { noise(0, 0.28, 500, 0.8); tone(110, 0, 0.3, 'sawtooth', 0.3, 50); },
    block: function () { tone(880, 0, 0.18, 'triangle', 0.35); tone(1320, 0.03, 0.22, 'sine', 0.2); },
    heal: function () { tone(660, 0, 0.14, 'sine', 0.3); tone(990, 0.1, 0.2, 'sine', 0.25); },
    status: function () { tone(300, 0, 0.25, 'sine', 0.3, 520); },
    tide: function () { noise(0, 0.5, 700, 0.25); tone(200, 0, 0.5, 'sine', 0.15, 330); },
    turn: function () { tone(392, 0, 0.12, 'triangle', 0.25); tone(587, 0.1, 0.2, 'triangle', 0.25); },
    click: function () { tone(660, 0, 0.05, 'square', 0.12); },
    gold: function () { tone(1046, 0, 0.08, 'square', 0.18); tone(1568, 0.07, 0.16, 'square', 0.18); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, i * 0.12, 0.35, 'triangle', 0.35); }); },
    lose: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, i * 0.2, 0.5, 'sawtooth', 0.25); }); }
  };

  /** Play a named voice (ignored while muted). */
  function play(name) {
    if (muted || !voices[name]) return;
    try { voices[name](); } catch (err) { /* audio is optional */ }
  }

  function setMuted(value) {
    muted = value;
    if (master) master.gain.value = muted ? 0 : 0.35;
  }

  SG.Audio = { play: play, setMuted: setMuted, isMuted: function () { return muted; }, unlock: ensure };
})();
