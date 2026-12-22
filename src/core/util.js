/** Crea un elemento con atributos opcionales. */
export function el(tag, attrs, text) {
  const n = document.createElement(tag);
  if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text != null) n.textContent = text;
  return n;
}

/** Merge profundo de objetos planos (los arrays se reemplazan). No muta los argumentos. */
export function deepMerge(...objs) {
  const out = {};
  for (const o of objs) {
    if (!o || typeof o !== 'object') continue;
    for (const k of Object.keys(o)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      const v = o[k];
      if (v && typeof v === 'object' && !Array.isArray(v)) out[k] = deepMerge(out[k], v);
      else if (v !== undefined) out[k] = v;
    }
  }
  return out;
}
