import { el } from '../../core/util.js';

const SVG =
  '<svg viewBox="0 0 220 72" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">' +
  // reno
  '<g stroke-linecap="round">' +
  '<path d="M28 46L24 60M52 46L56 60" stroke="#6b4423" stroke-width="3" fill="none"/>' +
  '<ellipse cx="40" cy="38" rx="18" ry="10" fill="#8b5a2b"/>' +
  '<path d="M52 34L60 26" stroke="#8b5a2b" stroke-width="9" fill="none"/>' +
  '<circle cx="64" cy="24" r="7" fill="#8b5a2b"/>' +
  '<path d="M62 18L58 8M60 12L54 10M66 17L68 6M67 11L72 9" stroke="#5a3a1a" stroke-width="2" fill="none"/>' +
  '<circle cx="22" cy="34" r="3" fill="#fff"/><circle cx="66" cy="22" r="1.2" fill="#222"/></g>' +
  '<circle class="nose" cx="71" cy="26" r="3.2" fill="#ff3b3b"/>' +
  // riendas
  '<path d="M57 38Q80 40 100 46" stroke="#d4af37" stroke-width="1.5" fill="none"/>' +
  // trineo
  '<path d="M100 40L100 52Q104 62 120 62L190 62Q205 62 208 44L200 44Q198 54 190 54L118 54Q108 54 108 40Z" fill="#c0392b"/>' +
  '<path d="M96 67L205 67Q214 67 214 58M118 62L118 67M190 62L190 67" stroke="#d4af37" stroke-width="3" fill="none" stroke-linecap="round"/>' +
  // saco de regalos
  '<ellipse cx="184" cy="42" rx="14" ry="13" fill="#a0522d"/><rect x="178" y="27" width="12" height="5" rx="2" fill="#f1c40f"/>' +
  // Santa
  '<rect x="136" y="30" width="30" height="26" rx="10" fill="#e74c3c"/>' +
  '<circle cx="151" cy="24" r="8" fill="#f5cba7"/>' +
  '<path d="M144 26Q151 42 158 26Z" fill="#fff"/>' +
  '<polygon points="143,20 151,5 159,20" fill="#e74c3c"/><rect x="142" y="18" width="18" height="4" rx="2" fill="#fff"/>' +
  '<circle cx="151" cy="5" r="3" fill="#fff"/><circle cx="148" cy="23" r="1" fill="#222"/><circle cx="154" cy="23" r="1" fill="#222"/>' +
  '</svg>';

/** Santa y su trineo cruzan la pantalla cada `frequency` segundos (animacion CSS; omitido con reduced-motion). */
export default function sleigh(ctx, opts) {
  const style = el('style');
  const box = el('div');
  ctx.root.append(style, box);

  function build(o) {
    const w = (ctx.isMobile ? 130 : 220) * o.size;
    const flight = 14 / o.speed; // segundos cruzando
    const pause = Math.max(2, o.frequency || 25); // segundos entre vuelos
    const pct = ((flight / (flight + pause)) * 100).toFixed(2);
    const top = o.position === 'middle' ? '28vh' : '100px';
    style.textContent =
      `.f{position:absolute;left:0;top:${top};width:${w}px;height:${w * (72 / 220)}px;` +
      `animation:fly ${flight + pause}s linear infinite 3s backwards}` +
      `.f>div{width:100%;height:100%;animation:bob 1.3s ease-in-out infinite alternate;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}` +
      '.nose{animation:glow .8s ease-in-out infinite alternate;filter:drop-shadow(0 0 4px #ff3b3b)}' +
      `@keyframes fly{0%{transform:translateX(${-w - 20}px)}${pct}%,100%{transform:translateX(calc(100vw + 20px))}}` +
      '@keyframes bob{from{transform:translateY(-6px) rotate(-2deg)}to{transform:translateY(6px) rotate(2deg)}}' +
      '@keyframes glow{from{opacity:.55}to{opacity:1}}';
    box.replaceChildren();
    const f = el('div', { class: 'f' });
    const inner = el('div');
    inner.innerHTML = SVG; // contenido estatico propio, sin datos externos
    f.appendChild(inner);
    box.appendChild(f);
  }
  build(opts);
  return { update: build, destroy() {} };
}
