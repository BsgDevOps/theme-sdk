/** Valores por defecto del SDK (capa mas baja de la configuracion). */
export const DEFAULTS = {
  enabled: true,
  theme: 'christmas',
  startDate: null,
  endDate: null,
  ignoreDates: false,
  respectReducedMotion: true,
  refreshMinutes: 10,
  zIndex: 2147483000,
  userToggle: true, // interruptor para que el usuario final apague/encienda los efectos
  defaultEnabled: false, // estado inicial para quien aun no eligio: false = arranca APAGADO (opt-in)
  togglePosition: 'top-right', // top-right | top-left | bottom-right | bottom-left
  messages: [],
  effects: {},
};

/** Descarga la config remota. Devuelve null ante cualquier fallo (se conserva la ultima valida). */
export async function fetchRemoteConfig(url, timeoutMs = 4000) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const t = ctrl && setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    // 'no-cache' => revalida con ETag: barato si no hubo cambios.
    const res = await fetch(url, { cache: 'no-cache', signal: ctrl && ctrl.signal });
    if (!res.ok) return null;
    const json = await res.json();
    return json && typeof json === 'object' ? json : null;
  } catch (_) {
    return null;
  } finally {
    if (t) clearTimeout(t);
  }
}
