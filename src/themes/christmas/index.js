import snow from './snow.js';
import lights from './lights.js';
import snowmen from './snowmen.js';
import sleigh from './sleigh.js';
import tree from './tree.js';
import gifts from './gifts.js';
import messages from './messages.js';

/**
 * Contrato de una tematica:
 *   defaults: opciones por defecto de cada efecto
 *   effects:  { nombre: { create(ctx, opts) -> { update(opts), destroy() }, staticSafe } }
 * `staticSafe` = el efecto sigue siendo aceptable con prefers-reduced-motion (se monta sin animacion).
 */
export default {
  defaults: {
    snow: { enabled: true, intensity: 1, speed: 1, size: 1, position: 'full' },
    lights: { enabled: true, intensity: 1, speed: 1, size: 1, position: 'top' },
    snowmen: { enabled: true, size: 1, position: 'bottom-left' },
    sleigh: { enabled: true, size: 1, speed: 1, position: 'top', frequency: 25 },
    tree: { enabled: true, size: 1, position: 'bottom-right' },
    gifts: { enabled: true, size: 1, position: 'bottom-right', frequency: 8 },
    messages: { enabled: true, size: 1, position: 'top', frequency: 30 },
  },
  effects: {
    snow: { create: snow, staticSafe: false },
    lights: { create: lights, staticSafe: true },
    snowmen: { create: snowmen, staticSafe: true },
    sleigh: { create: sleigh, staticSafe: false },
    tree: { create: tree, staticSafe: true },
    gifts: { create: gifts, staticSafe: true },
    messages: { create: messages, staticSafe: true },
  },
};
