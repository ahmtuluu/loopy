// Bildirim, simge rozeti ve takvim dosyası. Sunucu yok: bildirimi tarayıcı uygun gördüğünde
// servis çalışanı (sw.js) gösterir. Ne göstereceği burada önceden yazılır.
import * as depo from '../veri/depo.js';
import { ayarlar, ayarla, sinavGunu } from '../durum.js';
import { bildirimPlani, takvimDosyasi } from '../mantik/hatirlatma.js';
import { gunEkle, gunStr } from '../mantik/tarih.js';
import { HATIRLAT_M as M } from '../metinler.js';

const ETIKET = 'loopy-gunluk';
export const bildirimVar = () => 'Notification' in window && 'serviceWorker' in navigator && 'periodicSync' in (window.ServiceWorkerRegistration?.prototype ?? {});
export const bildirimAcik = () => ayarlar.bildirim && bildirimVar() && Notification.permission === 'granted';

/** Açıldıysa null, açılmadıysa nedenini söyleyen metin. */
export async function bildirimAc() {
  if (await Notification.requestPermission() !== 'granted') return M.izinYok;
  const kayit = await navigator.serviceWorker.ready;
  try { await kayit.periodicSync.register(ETIKET, { minInterval: 12 * 3600000 }); } catch { return M.kurulmali; }
  await ayarla('bildirim', true);
  return null;
}
export async function bildirimKapat() {
  await ayarla('bildirim', false);
  await depo.ayarSil('bildirimPlani');
  navigator.clearAppBadge?.().catch(() => {});
  const kayit = await navigator.serviceWorker.getRegistration();
  await kayit?.periodicSync?.unregister(ETIKET).catch(() => {});
  for (const b of await kayit?.getNotifications?.() ?? []) b.close();
}

/** Sayılar uygulama her açıldığında ve set bitince yenilenir. Kapalıyken hiçbir şey yazılmaz. */
export async function planYaz(v) {
  if (!bildirimAcik()) return;
  const calisildi = v.solma.sonGun === v.gun && v.cozulenler.size > 0;
  const plan = bildirimPlani({ sorular: v.canli, bugun: v.gun, calisildi, molalar: ayarlar.molalar, sinavGunu, yaz: M.bildirim });
  await depo.ayarYaz('bildirimPlani', plan);
  const n = plan[v.gun]?.sayi ?? 0;
  (n ? navigator.setAppBadge?.(n) : navigator.clearAppBadge?.())?.catch(() => {});
}

export function takvimIndir(saat) {
  const simdi = new Date(), bugun = gunStr(simdi);
  const gecti = saat <= `${String(simdi.getHours()).padStart(2, '0')}:${String(simdi.getMinutes()).padStart(2, '0')}`;
  const metin = takvimDosyasi({ saat, bas: gecti ? gunEkle(bugun, 1) : bugun, son: sinavGunu, baslik: M.takvimBaslik, aciklama: M.takvimAciklama, adres: location.origin + location.pathname, simdi: simdi.getTime() });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([metin], { type: 'text/calendar' }));
  a.download = 'loopy-hatirlatma.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
