import { VERSION } from '../version.js';
import { DEFAULTS, fetchRemoteConfig } from './config.js';
import { inWindow } from './dates.js';
import { createOverlay } from './overlay.js';
import { createLoop } from './loop.js';
import { deepMerge, el } from './util.js';
import { createToggle } from './toggle.js';

const themes = {};
const PREF_KEY = 'theme-sdk:user-pref';
/** Eleccion explicita del usuario: 'on' | 'off' | null (sin elegir => manda cfg.defaultEnabled). */
function readPref() {
  try {
    const v = localStorage.getItem(PREF_KEY);
    return v === 'on' || v === 'off' ? v : null;
  } catch (_) {
    return null;
  }
}
const isUserOff = (cfg) => (state.pref ? state.pref === 'off' : !cfg.defaultEnabled);
const state = {
  toggle: null,
  pref: readPref(), // preferencia del usuario final, persistida en localStorage
  fadeT: 0,
  inited: false,
  local: {}, // init options + cambios en runtime (maxima prioridad)
  remote: {}, // config centralizada
  configUrl: null,
  lastFetch: 0,
  cfg: DEFAULTS,
  themeName: null,
  overlay: null,
  loop: null,
  mounted: new Map(),
  mq: null,
  poll: 0,
};

export function registerTheme(name, theme) {
  themes[name] = { ...theme, name };
}

/** Prioridad (menor -> mayor): DEFAULTS < defaults del tema < config remota < overrides locales. */
function effective() {
  const themeName = state.local.theme ?? state.remote.theme ?? DEFAULTS.theme;
  const theme = themes[themeName];
  const cfg = deepMerge(DEFAULTS, { effects: (theme && theme.defaults) || {} }, state.remote, state.local);
  return { theme, cfg };
}

function unmount(name) {
  const m = state.mounted.get(name);
  if (!m) return;
  try {
    m.inst.destroy();
  } catch (_) {}
  m.root.remove();
  state.mounted.delete(name);
}

function teardown() {
  for (const name of [...state.mounted.keys()]) unmount(name);
  if (state.loop) state.loop.destroy();
  if (state.overlay) state.overlay.destroy();
  state.loop = null;
  state.overlay = null;
  state.themeName = null;
}

function destroyToggle() {
  if (state.toggle) state.toggle.destroy();
  state.toggle = null;
}

function syncToggle(cfg) {
  if (cfg.userToggle === false) return destroyToggle();
  if (state.toggle) {
    state.toggle.place(cfg.togglePosition, cfg.zIndex);
    return;
  }
  state.toggle = createToggle({
    position: cfg.togglePosition,
    zIndex: cfg.zIndex,
    checked: !isUserOff(cfg),
    onChange: (on) => setUserOff(!on),
  });
}

function fadeIn(ov) {
  ov.host.style.opacity = '0';
  requestAnimationFrame(() => requestAnimationFrame(() => (ov.host.style.opacity = '1')));
}

function setUserOff(off) {
  state.pref = off ? 'off' : 'on';
  try {
    localStorage.setItem(PREF_KEY, state.pref);
  } catch (_) {}
  clearTimeout(state.fadeT);
  if (off && state.overlay) {
    state.overlay.host.style.opacity = '0'; // fade-out y luego se libera todo
    const instant = state.mq && state.mq.matches;
    state.fadeT = setTimeout(sync, instant ? 0 : 450);
  } else {
    sync();
    if (state.overlay) fadeIn(state.overlay);
  }
}

function mount(name, def, opts, animate) {
  const root = el('div', { class: 'layer' });
  state.overlay.shadow.appendChild(root);
  const ctx = {
    root,
    loop: state.loop,
    animate,
    isMobile: window.matchMedia('(max-width: 640px)').matches,
    getConfig: () => state.cfg,
  };
  state.mounted.set(name, { inst: def.create(ctx, opts), root, animate });
}

function sync() {
  if (!state.inited) return;
  const { theme, cfg } = effective();
  state.cfg = cfg;
  const reduced = !!(state.mq && state.mq.matches && cfg.respectReducedMotion);
  const killed = state.remote.killSwitch === true;
  const inSeason = !!(theme && cfg.enabled && !killed && (cfg.ignoreDates || inWindow(cfg.startDate, cfg.endDate)));

  if (!inSeason) {
    destroyToggle();
    return teardown();
  }
  if (!document.body) return void document.addEventListener('DOMContentLoaded', sync, { once: true });
  syncToggle(cfg); // el interruptor sigue visible aunque el usuario apague los efectos
  if (isUserOff(cfg)) return teardown();

  if (state.themeName && state.themeName !== theme.name) teardown();
  state.themeName = theme.name;
  if (!state.overlay) {
    state.overlay = createOverlay(cfg.zIndex);
    state.loop = createLoop();
    fadeIn(state.overlay);
  }
  state.overlay.setZ(cfg.zIndex);

  const defs = theme.effects;
  for (const name of [...state.mounted.keys()]) if (!defs[name]) unmount(name);

  for (const name of Object.keys(defs)) {
    const def = defs[name];
    const opts = cfg.effects[name];
    const want = !!(opts && opts.enabled) && (!reduced || def.staticSafe);
    const cur = state.mounted.get(name);
    if (cur && (!want || cur.animate === reduced)) unmount(name); // apagar o cambiar modo de animacion
    if (want) {
      const live = state.mounted.get(name);
      if (live) live.inst.update(opts);
      else mount(name, def, opts, !reduced);
    }
  }
}

async function loadRemote() {
  if (!state.configUrl) return;
  const json = await fetchRemoteConfig(state.configUrl);
  state.lastFetch = Date.now();
  if (json) state.remote = json;
}

function startPolling() {
  clearInterval(state.poll);
  state.poll = setInterval(async () => {
    const due = state.configUrl && Date.now() - state.lastFetch >= (state.cfg.refreshMinutes || 10) * 60000;
    if (due) await loadRemote();
    sync(); // tambien re-evalua la ventana de fechas
  }, 30000);
}

export async function init(opts = {}) {
  if (state.inited) return setConfig(opts);
  const { configUrl, ...local } = opts;
  state.inited = true;
  state.local = local;
  state.configUrl = configUrl || null;
  state.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (state.mq.addEventListener) state.mq.addEventListener('change', sync);
  await loadRemote();
  sync();
  startPolling();
}

export function setConfig(partial) {
  state.local = deepMerge(state.local, partial);
  sync();
}

export function destroy() {
  clearInterval(state.poll);
  clearTimeout(state.fadeT);
  if (state.mq && state.mq.removeEventListener) state.mq.removeEventListener('change', sync);
  destroyToggle();
  teardown();
  state.inited = false;
  state.local = {};
  state.remote = {};
  state.configUrl = null;
  state.mq = null;
}

export const enable = () => setConfig({ enabled: true });
export const disable = () => setConfig({ enabled: false });
export const getConfig = () => state.cfg;
export const isActive = () => !!state.overlay;
export async function refresh() {
  await loadRemote();
  sync();
}
export function toggleEffect(name, on) {
  const cur = state.cfg.effects && state.cfg.effects[name];
  const next = typeof on === 'boolean' ? on : !(cur && cur.enabled);
  setConfig({ effects: { [name]: { enabled: next } } });
}
export function setEffect(name, opts) {
  setConfig({ effects: { [name]: opts } });
}

export { VERSION };
