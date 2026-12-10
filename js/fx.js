/* =====================================================================
   Confetti & sparkle engine (canvas). Exposes window.FX.
   Skips everything when the user prefers reduced motion.
   ===================================================================== */
window.FX = (function () {
  'use strict';
  const canvas = document.getElementById('fx');
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const PALETTE = ['#FFC83D', '#1FAF6A', '#E5484D', '#4CC3FF', '#FF8A3D', '#8B5CF6', '#FFF6E5'];
  let W = 0, H = 0, dpr = 1, parts = [], raf = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  }
  resize();
  window.addEventListener('resize', resize);

  function make(x, y, vx, vy, o) {
    const colors = o.colors || PALETTE;
    const shapes = o.shapes || ['rect', 'rect', 'circle', 'star'];
    return {
      x, y, vx, vy,
      g: o.gravity != null ? o.gravity : 0.24,
      drag: o.drag || 0.985,
      size: (o.size || 9) * (0.6 + Math.random() * 0.8),
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
      tilt: Math.random() * 6.28,
      life: 0, max: (o.life || 120) * (0.7 + Math.random() * 0.6),
      color: colors[(Math.random() * colors.length) | 0],
      shape: shapes[(Math.random() * shapes.length) | 0]
    };
  }

  function add(p) { parts.push(p); if (!raf) raf = requestAnimationFrame(tick); }

  function star(r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r, a = (i * Math.PI) / 5 - Math.PI / 2;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
  }

  function tick() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    parts = parts.filter(p => p.life < p.max && p.y < H + 40);
    for (const p of parts) {
      p.life++;
      p.vx *= p.drag; p.vy = p.vy * p.drag + p.g;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.tilt += 0.12;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (p.max - p.life) / 25);
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      const s = p.size;
      if (p.shape === 'rect') { ctx.scale(1, Math.cos(p.tilt)); ctx.fillRect(-s / 2, -s / 4, s, s / 2); }
      else if (p.shape === 'circle') { ctx.beginPath(); ctx.arc(0, 0, s / 2.6, 0, 6.29); ctx.fill(); }
      else star(s / 1.7);
      ctx.restore();
    }
    raf = parts.length ? requestAnimationFrame(tick) : 0;
    if (!raf) ctx.clearRect(0, 0, W, H);
  }

  /** Radial burst from a point. */
  function burst(x, y, o = {}) {
    if (reduce.matches) return;
    const count = o.count || 60, base = o.angle != null ? o.angle : -Math.PI / 2, spread = o.spread != null ? o.spread : Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const a = base + (Math.random() - 0.5) * spread;
      const v = (o.speed || 9) * (0.4 + Math.random() * 0.8);
      add(make(x, y, Math.cos(a) * v, Math.sin(a) * v, o));
    }
  }

  /** Confetti falling from the top of the screen. */
  function rain(ms = 2600, o = {}) {
    if (reduce.matches) return;
    const end = performance.now() + ms;
    (function drop() {
      for (let i = 0; i < 4; i++) add(make(Math.random() * W, -20, (Math.random() - 0.5) * 2, 2 + Math.random() * 3, Object.assign({ gravity: 0.05, drag: 0.996, life: 420 }, o)));
      if (performance.now() < end) setTimeout(drop, 40);
    })();
  }

  /** Two party cannons from the bottom corners. */
  function cannons() {
    burst(0, H * 0.9, { angle: -Math.PI / 3, spread: 0.7, speed: 22, count: 90, gravity: 0.32 });
    burst(W, H * 0.9, { angle: (-Math.PI * 2) / 3, spread: 0.7, speed: 22, count: 90, gravity: 0.32 });
  }

  return { burst, rain, cannons };
})();
