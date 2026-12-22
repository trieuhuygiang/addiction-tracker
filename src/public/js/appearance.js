// One read for the visible page, shared by the site palette and the timer.
// Cancel stale reads whenever a write starts or finishes.
(() => {
  const account = document.currentScript.dataset.account;
  let timer, active;
  function pause() {
    clearTimeout(timer);
    active?.abort();
    active = null;
  }
  function schedule(delay) {
    pause();
    if (!document.hidden) timer = setTimeout(refresh, delay);
  }
  async function refresh() {
    if (document.hidden) return;
    const controller = new AbortController();
    active = controller;
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch('/api/appearance', {
        cache: 'no-store',
        credentials: 'same-origin',
        redirect: 'error',
        signal: controller.signal,
      });
      if (!response.ok) return;
      const state = await response.json();
      if (active !== controller || document.hidden || String(state.account) !== account) return;
      // The full-screen gallery has no theme picker. Only tint its controls.
      if (document.getElementById('viewer')) document.documentElement.dataset.world = state.theme;
      window.dispatchEvent(new CustomEvent('appearance:read', { detail: state }));
    } catch {
      // Keep the confirmed settings and retry when connectivity returns.
    } finally {
      clearTimeout(timeout);
      if (active === controller) schedule(8000);
    }
  }
  const resume = () => schedule(80);
  window.addEventListener('realmchange', resume);
  window.addEventListener('appearance:write', () => schedule(8000));
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', (e) => schedule(e.persisted ? 80 : 8000));
  window.addEventListener('focus', resume);
  window.addEventListener('online', resume);
  document.addEventListener('visibilitychange', resume);
  schedule(8000);
})();
