import * as core from './core/sdk.js';
import christmas from './themes/christmas/index.js';

// Capturado en evaluacion (solo existe cuando se carga como <script> clasico / IIFE).
const script = typeof document !== 'undefined' ? document.currentScript : null;

core.registerTheme('christmas', christmas);

const api = {
  version: core.VERSION,
  init: core.init,
  destroy: core.destroy,
  enable: core.enable,
  disable: core.disable,
  toggleEffect: core.toggleEffect,
  setEffect: core.setEffect,
  setConfig: core.setConfig,
  getConfig: core.getConfig,
  isActive: core.isActive,
  refresh: core.refresh,
  registerTheme: core.registerTheme,
};

if (typeof window !== 'undefined') {
  window.ThemeSDK = api;
  // Auto-inicio: <script src=".../sdk.min.js" data-config="https://.../config.json"></script>
  if (script && script.dataset.autostart !== 'false') {
    const pre = window.ThemeSDKConfig || {};
    api.init({
      ...pre,
      configUrl: script.dataset.config || pre.configUrl,
      ...(script.dataset.theme ? { theme: script.dataset.theme } : {}),
    });
  }
}

export default api;
export const { init, destroy, enable, disable, toggleEffect, setEffect, setConfig, getConfig } = api;
