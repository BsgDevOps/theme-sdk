import { el } from '../../core/util.js';

const COLORS = ['#ff3b3b', '#ffd23b', '#3bdc6a', '#3b9bff', '#ff6bd6'];

/** Guirnalda de luces (DOM + CSS puro, sin JS por frame). */
export default function lights(ctx, opts) {
  const style = el('style');
  const wrap = el('div');
  ctx.root.append(style, wrap);
  let o = opts;
  let timer = 0;

  function build() {
    const bottom = o.position === 'bottom';
    const size = (ctx.isMobile ? 10 : 14) * o.size;
    const gap = Math.max(size * 2.2, (46 * o.size) / Math.max(o.intensity, 0.3));
    const n = Math.min(90, Math.ceil(window.innerWidth / gap));
    const side = bottom ? 'bottom' : 'top';
    style.textContent =
      `.w{position:absolute;left:0;right:0;${side}:0;height:${size * 4}px}` +
      `.w::before{content:"";position:absolute;left:0;right:0;${side}:3px;height:2px;background:#2d4a2d;opacity:.55}` +
      `i{position:absolute;width:${size}px;height:${size * 1.4}px;margin-left:${-size / 2}px;` +
      `border-radius:50% 50% 50% 50%/40% 40% 60% 60%;background:var(--c);box-shadow:0 0 ${size * 0.9}px var(--c);` +
      (ctx.animate ? `animation:tw ${(1.6 / o.speed).toFixed(2)}s ease-in-out infinite alternate;` : '') +
      '}' +
      '@keyframes tw{from{opacity:.4;filter:brightness(.8)}to{opacity:1;filter:brightness(1.35)}}';
    wrap.className = 'w';
    wrap.replaceChildren();
    for (let i = 0; i < n; i++) {
      const k = i % 4;
      const drop = 4 + k * (4 - k) * 2; // pequena catenaria entre "ganchos"
      const b = el('i');
      b.style.cssText = `left:${(((i + 0.5) / n) * 100).toFixed(2)}%;${side}:${drop}px;--c:${COLORS[i % COLORS.length]};animation-delay:${(i % 5) * 0.25}s`;
      wrap.appendChild(b);
    }
  }
  const onResize = () => {
    clearTimeout(timer);
    timer = setTimeout(build, 150);
  };

  build();
  window.addEventListener('resize', onResize, { passive: true });
  return {
    update(n) {
      o = n;
      build();
    },
    destroy() {
      clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    },
  };
}
