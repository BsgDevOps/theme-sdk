/** Un unico requestAnimationFrame compartido; se pausa con la pestana oculta. */
export function createLoop() {
  const subs = new Set();
  let raf = 0;
  let last = 0;

  function tick(t) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;
    subs.forEach((fn) => fn(dt));
  }
  function start() {
    if (raf || document.hidden || !subs.size) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVis);

  return {
    add(fn) {
      subs.add(fn);
      start();
      return () => {
        subs.delete(fn);
        if (!subs.size) stop();
      };
    },
    destroy() {
      stop();
      subs.clear();
      document.removeEventListener('visibilitychange', onVis);
    },
  };
}
