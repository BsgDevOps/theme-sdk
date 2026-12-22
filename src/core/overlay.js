/**
 * Overlay fijo, no interactivo, aislado con Shadow DOM:
 * no hereda ni filtra CSS y no intercepta clics (pointer-events: none).
 */
export function createOverlay(zIndex) {
  const host = document.createElement('div');
  host.setAttribute('data-theme-sdk', '');
  host.setAttribute('aria-hidden', 'true');
  const shadow = host.attachShadow({ mode: 'open' });
  const base = document.createElement('style');
  base.textContent =
    ':host{all:initial;position:fixed;inset:0;pointer-events:none;overflow:hidden;contain:layout style;}' +
    '.layer{position:absolute;inset:0;pointer-events:none;}';
  shadow.appendChild(base);
  host.style.zIndex = String(zIndex);
  host.style.transition = 'opacity .4s ease'; // fade al encender/apagar desde el interruptor
  document.body.appendChild(host);
  return {
    host,
    shadow,
    setZ(z) {
      host.style.zIndex = String(z);
    },
    destroy() {
      host.remove();
    },
  };
}
