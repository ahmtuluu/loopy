// Ana ekrana kurulum ve sürüm güncellemesi.
let istek = null;
addEventListener('beforeinstallprompt', (o) => { o.preventDefault(); istek = o; });
addEventListener('appinstalled', () => { istek = null; });
export const kurulumVar = () => istek !== null;
export async function kur() { const i = istek; istek = null; await i?.prompt(); }

/** Yeni sürüm indiğinde yeniSurum(gec) çağrılır. gec() çağrılmadan sayfa yenilenmez. */
export async function guncellemeIzle(yeniSurum) {
  if (!('serviceWorker' in navigator)) return;
  let gecildi = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (gecildi) location.reload(); });
  const kayit = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
  const haber = () => {
    if (kayit.waiting && navigator.serviceWorker.controller) {
      yeniSurum(() => { gecildi = true; kayit.waiting?.postMessage('gec'); });
    }
  };
  haber();
  kayit.addEventListener('updatefound', () => {
    const y = kayit.installing;
    y?.addEventListener('statechange', () => { if (y.state === 'installed') haber(); });
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kayit.update().catch(() => {}); });
}
