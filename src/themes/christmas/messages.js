import { el } from '../../core/util.js';

const KEY = 'theme-sdk:msg-dismissed';

/** Mensajes rotativos en una "pildora". Texto SIEMPRE via textContent (la config remota no inyecta HTML). */
export default function messages(ctx, opts) {
  const style = el('style');
  const pill = el('div', { class: 'p', role: 'status', 'aria-live': 'polite' });
  const text = el('span');
  const close = el('button', { type: 'button', 'aria-label': 'Cerrar mensaje' }, '×');
  pill.append(text, close);
  ctx.root.append(style, pill);

  let o = opts;
  let idx = 0;
  let tShow = 0;
  let tHide = 0;
  let dismissed = false;
  try {
    dismissed = sessionStorage.getItem(KEY) === '1';
  } catch (_) {}

  function css() {
    const bottom = o.position === 'bottom';
    style.textContent =
      `.p{position:absolute;left:50%;${bottom ? 'bottom:16px' : 'top:90px'};transform:translate(-50%,${bottom ? '10px' : '-10px'});` +
      `max-width:90vw;display:flex;gap:10px;align-items:center;padding:8px 16px;border-radius:999px;` +
      `background:rgba(20,40,70,.9);color:#fff;font:${(14 * o.size).toFixed(1)}px/1.3 system-ui,sans-serif;` +
      `opacity:0;${ctx.animate ? 'transition:opacity .5s,transform .5s;' : ''}box-shadow:0 4px 14px rgba(0,0,0,.25)}` +
      '.p.on{opacity:1;transform:translate(-50%,0)}' +
      'button{pointer-events:auto;cursor:pointer;background:none;border:0;color:#fff;font-size:18px;line-height:1;padding:0 2px}';
  }
  const list = () =>
    (ctx.getConfig().messages || []).map((m) => (typeof m === 'string' ? m : m && m.text)).filter(Boolean);

  function schedule(ms) {
    clearTimeout(tShow);
    tShow = setTimeout(show, ms);
  }
  function show() {
    const l = list();
    if (dismissed || !l.length) return schedule(Math.max(5, o.frequency) * 1000);
    text.textContent = l[idx++ % l.length];
    pill.classList.add('on');
    tHide = setTimeout(hide, 7000);
  }
  function hide() {
    pill.classList.remove('on');
    schedule(Math.max(5, o.frequency) * 1000);
  }
  close.addEventListener('click', () => {
    dismissed = true;
    clearTimeout(tHide);
    pill.classList.remove('on');
    try {
      sessionStorage.setItem(KEY, '1');
    } catch (_) {}
  });

  css();
  schedule(1500);
  return {
    update(n) {
      o = n;
      css();
    },
    destroy() {
      clearTimeout(tShow);
      clearTimeout(tHide);
    },
  };
}
