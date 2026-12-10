/* =====================================================================
   Tiny synthesized sound effects (Web Audio) — no audio files needed.
   Exposes window.TWSound. Plays only after a user click.
   ===================================================================== */
window.TWSound = (function () {
  'use strict';
  const KEY = 'twg-this-or-that:sound';
  let ctx = null;
  let on = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* ignore */ }

  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, start, dur, type, vol, slideTo) {
    const c = audio();
    if (!c) return;
    const t = c.currentTime + start;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  const play = fn => { if (!on) return; try { fn(); } catch (e) { /* audio unavailable */ } };

  return {
    pop: letter => play(() => {
      const base = letter === 'B' ? 520 : 660;
      tone(base, 0, 0.12, 'triangle', 0.16, base * 1.5);
      tone(base * 1.5, 0.07, 0.16, 'sine', 0.09);
    }),
    correct: () => play(() => [659, 830, 988, 1319].forEach((f, i) => tone(f, i * 0.07, 0.22, 'triangle', 0.13))),
    wrong: () => play(() => { tone(330, 0, 0.18, 'sine', 0.1, 250); tone(250, 0.16, 0.28, 'sine', 0.09, 196); }),
    whoosh: () => play(() => tone(260, 0, 0.2, 'sine', 0.06, 820)),
    fanfare: () => play(() => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.32, 'triangle', 0.13))),
    isOn: () => on,
    set(v) {
      on = !!v;
      try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* ignore */ }
      if (on) play(() => tone(880, 0, 0.1, 'sine', 0.08));
    }
  };
})();
