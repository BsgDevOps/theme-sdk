import { el } from '../../core/util.js';

const SVG =
  '<svg viewBox="0 -10 100 160" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">' +
  '<g stroke="#7a9bbd" stroke-width="1.5" fill="#fff">' +
  '<circle cx="50" cy="112" r="34"/><circle cx="50" cy="68" r="26"/><circle cx="50" cy="32" r="20"/></g>' +
  '<g stroke="#6b4423" stroke-width="3" stroke-linecap="round"><path d="M26 64L4 48M74 64L96 48"/></g>' +
  '<rect x="30" y="10" width="40" height="6" rx="3" fill="#2c3e50"/>' +
  '<rect x="37" y="-8" width="26" height="20" rx="2" fill="#2c3e50"/><rect x="37" y="4" width="26" height="4" fill="#c0392b"/>' +
  '<circle cx="43" cy="28" r="2.4" fill="#222"/><circle cx="57" cy="28" r="2.4" fill="#222"/>' +
  '<path d="M50 34L68 38L50 40Z" fill="#e67e22"/>' +
  '<rect x="32" y="48" width="36" height="9" rx="4" fill="#c0392b"/><rect x="58" y="52" width="9" height="22" rx="3" fill="#c0392b"/>' +
  '<circle cx="50" cy="66" r="3" fill="#2c3e50"/><circle cx="50" cy="78" r="3" fill="#2c3e50"/>' +
  '</svg>';

/** Muneco(s) de nieve SVG con balanceo suave. */
export default function snowmen(ctx, opts) {
  const style = el('style');
  const box = el('div');
  ctx.root.append(style, box);

  function build(o) {
    const h = (ctx.isMobile ? 80 : 120) * o.size;
    const sides = o.position === 'both' ? ['left', 'right'] : [o.position === 'bottom-right' ? 'right' : 'left'];
    style.textContent =
      `.s{position:absolute;bottom:0;height:${h}px;width:${h * 0.625}px;transform-origin:50% 100%;` +
      (ctx.animate ? 'animation:sw 4s ease-in-out infinite alternate;' : '') +
      '}.s.left{left:10px}.s.right{right:10px;animation-delay:-2s}' +
      '@keyframes sw{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}';
    box.replaceChildren();
    for (const s of sides) {
      const d = el('div', { class: `s ${s}` });
      d.innerHTML = SVG; // contenido estatico propio, no hay datos externos
      box.appendChild(d);
    }
  }
  build(opts);
  return { update: build, destroy() {} };
}
