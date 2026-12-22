/** Nieve en un unico <canvas>, ~90 particulas por defecto (mitad en movil). */
export default function snow(ctx, opts) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  ctx.root.appendChild(canvas);
  const g = canvas.getContext('2d');
  let o = opts;
  let W = 0;
  let H = 0;
  const flakes = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const limit = () => (o.position === 'top' ? H * 0.45 : H);

  function make(initial) {
    const r = (1 + Math.random() * 2.6) * o.size;
    return {
      x: Math.random() * W,
      y: initial ? Math.random() * limit() : -r * 2,
      r,
      vy: (25 + r * 14) * o.speed * (0.7 + Math.random() * 0.6),
      ph: Math.random() * 6.28,
      amp: 8 + Math.random() * 18,
      w: 0.5 + Math.random() * 1.2,
      a: 0.6 + Math.random() * 0.35,
    };
  }
  function populate() {
    const target = Math.round(90 * o.intensity * (ctx.isMobile ? 0.5 : 1));
    while (flakes.length < target) flakes.push(make(true));
    flakes.length = Math.min(flakes.length, target);
  }

  function frame(dt) {
    g.clearRect(0, 0, W, H);
    g.strokeStyle = 'rgba(90,130,180,.35)';
    g.lineWidth = 0.6;
    const lim = limit();
    for (const f of flakes) {
      f.y += f.vy * dt;
      f.ph += f.w * dt;
      if (f.y > lim + f.r) Object.assign(f, make(false));
      g.globalAlpha = f.a;
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(f.x + Math.sin(f.ph) * f.amp, f.y, f.r, 0, 6.2832);
      g.fill();
      g.stroke();
    }
  }

  resize();
  populate();
  window.addEventListener('resize', resize, { passive: true });
  const off = ctx.loop.add(frame);

  return {
    update(n) {
      o = n;
      populate();
    },
    destroy() {
      off();
      window.removeEventListener('resize', resize);
      canvas.width = canvas.height = 0;
    },
  };
}
