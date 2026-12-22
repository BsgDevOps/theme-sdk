import { el } from '../../core/util.js';

// [x, y, color] de las bolas decorativas
const BALLS = [
  [44, 42, '#e74c3c'], [57, 48, '#f1c40f'],
  [50, 60, '#f1c40f'], [36, 68, '#3498db'], [60, 72, '#e74c3c'],
  [42, 84, '#ff6bd6'], [66, 86, '#f1c40f'], [30, 100, '#f1c40f'], [52, 96, '#e74c3c'], [70, 102, '#3498db'],
];

function svg() {
  const balls = BALLS.map(
    ([x, y, c], i) =>
      `<circle class="b" cx="${x}" cy="${y}" r="3.2" fill="${c}" style="animation-delay:${((i * 0.37) % 2).toFixed(2)}s"/>`
  ).join('');
  return (
    '<svg viewBox="0 -4 100 140" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">' +
    '<rect x="43" y="114" width="14" height="18" rx="2" fill="#7b4a22"/>' +
    '<g stroke="#0e5a2a" stroke-width="1" stroke-linejoin="round">' +
    '<polygon points="50,58 94,116 6,116" fill="#1f8a45"/>' +
    '<polygon points="50,34 86,84 14,84" fill="#26a152"/>' +
    '<polygon points="50,14 80,52 20,52" fill="#2fb85e"/></g>' +
    '<path d="M24 54Q50 66 76 54M16 86Q50 102 84 86M10 116Q50 132 90 116" fill="none" stroke="#f1c40f" stroke-width="1.6" stroke-dasharray="2 3" stroke-linecap="round" opacity=".85"/>' +
    balls +
    '<polygon class="st" points="50,-2 53,5 61,5 55,10 57,18 50,13 43,18 45,10 39,5 47,5" fill="#ffd23b" stroke="#c9a000" stroke-width=".8"/>' +
    '</svg>'
  );
}

/** Arbol de Navidad SVG: bolas que titilan y estrella que pulsa (CSS puro). */
export default function tree(ctx, opts) {
  const style = el('style');
  const box = el('div');
  ctx.root.append(style, box);

  function build(o) {
    const h = (ctx.isMobile ? 120 : 190) * o.size;
    const w = h * (100 / 140);
    const pos =
      o.position === 'bottom-left' ? 'left:10px' : o.position === 'bottom-center' ? 'left:50%;margin-left:' + -w / 2 + 'px' : 'right:10px';
    style.textContent =
      `.t{position:absolute;bottom:0;${pos};width:${w}px;height:${h}px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}` +
      (ctx.animate
        ? '.b{animation:tw 1.6s ease-in-out infinite alternate}' +
          '.st{transform-box:fill-box;transform-origin:center;animation:pu 2s ease-in-out infinite}' +
          '@keyframes tw{from{opacity:.55}to{opacity:1}}' +
          '@keyframes pu{0%,100%{transform:scale(1)}50%{transform:scale(1.2)}}'
        : '');
    box.replaceChildren();
    const t = el('div', { class: 't' });
    t.innerHTML = svg(); // contenido estatico propio, sin datos externos
    box.appendChild(t);
  }
  build(opts);
  return { update: build, destroy() {} };
}
