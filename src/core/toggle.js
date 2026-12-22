import { el } from './util.js';

const POS = {
  'top-right': 'top:48px;right:12px',
  'top-left': 'top:48px;left:12px',
  'bottom-right': 'bottom:12px;right:12px',
  'bottom-left': 'bottom:12px;left:12px',
};

/**
 * Interruptor para que el usuario final apague/encienda los efectos.
 * Vive en su propio host (Shadow DOM) porque debe seguir visible aunque el overlay se desmonte.
 * Es el unico elemento interactivo del SDK (junto con la X de los mensajes).
 */
export function createToggle({ position, zIndex, checked, onChange }) {
  const host = el('div', { 'data-theme-sdk-toggle': '' });
  const shadow = host.attachShadow({ mode: 'open' });
  const style = el('style');
  style.textContent =
    ':host{all:initial}' +
    'button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:999px;' +
    'background:rgba(255,255,255,.94);box-shadow:0 2px 8px rgba(0,0,0,.22);cursor:pointer;font:13px system-ui,sans-serif;color:#1c2b3a;' +
    'opacity:.85;transition:opacity .2s,transform .2s}' +
    'button:hover{opacity:1;transform:scale(1.04)}button:active{transform:scale(.97)}' +
    'button:focus-visible{outline:2px solid #1c6dd0;outline-offset:2px}' +
    '.ico{font-size:16px;line-height:1;filter:grayscale(1);opacity:.55;transition:filter .3s,opacity .3s,transform .4s}' +
    '.track{position:relative;width:40px;height:22px;border-radius:999px;background:#9aa7b4;transition:background .3s}' +
    '.knob{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;' +
    'box-shadow:0 1px 3px rgba(0,0,0,.35);transition:transform .3s cubic-bezier(.4,1.7,.5,1)}' +
    '[aria-checked=true] .track{background:#2e9b4f}[aria-checked=true] .knob{transform:translateX(18px)}' +
    '[aria-checked=true] .ico{filter:none;opacity:1;transform:rotate(-12deg)}' +
    '@media (prefers-reduced-motion:reduce){*{transition:none!important}}';

  const btn = el('button', { type: 'button', role: 'switch' });
  const ico = el('span', { class: 'ico', 'aria-hidden': 'true' }, '🎄');
  const label = el('span', { class: 'lbl', 'aria-hidden': 'true' }, 'Navidad'); // visible aunque este apagado
  const track = el('span', { class: 'track' });
  track.appendChild(el('span', { class: 'knob' }));
  btn.append(ico, label, track);
  shadow.append(style, btn);

  function setChecked(v) {
    btn.setAttribute('aria-checked', String(v));
    btn.setAttribute('aria-label', v ? 'Efectos temáticos activados. Desactivar' : 'Efectos temáticos desactivados. Activar');
    btn.title = v ? 'Desactivar efectos' : 'Activar efectos';
  }
  function place(p, z) {
    host.style.cssText = `position:fixed;${POS[p] || POS['top-right']};z-index:${z + 1}`;
  }
  btn.addEventListener('click', () => {
    const next = btn.getAttribute('aria-checked') !== 'true';
    setChecked(next);
    onChange(next);
  });

  setChecked(checked);
  place(position, zIndex);
  document.body.appendChild(host);

  return {
    place,
    setChecked,
    destroy() {
      host.remove();
    },
  };
}
