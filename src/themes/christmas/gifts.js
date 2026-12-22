import { el } from '../../core/util.js';

function gift(box, ribbon, w, h) {
  return (
    `<svg viewBox="0 0 50 50" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">` +
    `<rect x="4" y="18" width="42" height="30" rx="2" fill="${box}"/>` +
    `<rect x="2" y="12" width="46" height="9" rx="2" fill="${box}" stroke="rgba(0,0,0,.15)"/>` +
    `<rect x="22" y="12" width="6" height="36" fill="${ribbon}"/>` +
    `<circle cx="19" cy="9" r="5" fill="none" stroke="${ribbon}" stroke-width="3"/>` +
    `<circle cx="31" cy="9" r="5" fill="none" stroke="${ribbon}" stroke-width="3"/></svg>`
  );
}

/** Regalos que "saltan" cada `frequency` segundos (animacion CSS, sin JS por frame). */
export default function gifts(ctx, opts) {
  const style = el('style');
  const box = el('div');
  ctx.root.append(style, box);

  function build(o) {
    const u = (ctx.isMobile ? 30 : 44) * o.size;
    const side = o.position === 'bottom-left' ? 'left' : 'right';
    const freq = Math.max(2, o.frequency || 8);
    style.textContent =
      `.g{position:absolute;bottom:0;${side}:10px;display:flex;align-items:flex-end;gap:2px}` +
      '.g svg{transform-origin:50% 100%;' +
      (ctx.animate ? `animation:bn ${freq}s ease-in-out infinite;` : '') +
      '}.g svg:nth-child(2){animation-delay:.25s}.g svg:nth-child(3){animation-delay:.5s}' +
      '@keyframes bn{0%,12%,100%{transform:translateY(0)}4%{transform:translateY(-14px) rotate(-4deg)}8%{transform:translateY(0)}}';
    box.replaceChildren();
    const row = el('div', { class: 'g' });
    row.innerHTML = // contenido estatico propio
      gift('#c0392b', '#f1c40f', u, u) + gift('#27ae60', '#ecf0f1', u * 0.8, u * 0.8) + gift('#2980b9', '#e74c3c', u * 0.65, u * 0.65);
    box.appendChild(row);
  }
  build(opts);
  return { update: build, destroy() {} };
}
