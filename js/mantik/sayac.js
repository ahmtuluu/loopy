// Bir soruda geçen etkin süre. Ekran gizliyken durur; uzun süre dokunulmazsa ölçüm güvenilmez sayılır.
import { HAREKETSIZ } from './gelisim.js';

/**
 * onceki: undefined = ilk açılış; 0 ya da null = önceki süre bilinmiyor (uygulama aniden kapanmış), ölçülemez.
 * Dönen ms() bilinmiyorsa null verir.
 */
export function sayacKur({ onceki, simdi, gizli = false }) {
  let toplam = onceki ?? 0, son = simdi, sonHareket = simdi, durdu = gizli;
  let gecerli = onceki === undefined || onceki > 0;
  const isle = (t) => {
    if (!durdu) {
      if (t - sonHareket > HAREKETSIZ) gecerli = false;
      toplam += Math.max(0, t - son);
    }
    son = t;
  };
  return {
    hareket(t) { isle(t); sonHareket = t; },
    gizle(t) { isle(t); durdu = true; },
    goster(t) { isle(t); durdu = false; sonHareket = t; },
    ms(t) { isle(t); return gecerli ? toplam : null; },
  };
}

/** Sayacı ekrana bağlar. saklama(ms) gizlenince çağrılır. */
export function sayacBagla(onceki, saklama = () => {}) {
  const s = sayacKur({ onceki, simdi: performance.now(), gizli: document.hidden });
  const hareket = () => s.hareket(performance.now());
  const gorunum = () => {
    if (document.hidden) { s.gizle(performance.now()); saklama(s.ms(performance.now())); } else s.goster(performance.now());
  };
  addEventListener('pointerdown', hareket, true);
  addEventListener('keydown', hareket, true);
  document.addEventListener('visibilitychange', gorunum);
  let sonuc;
  return {
    /** İlk çağrıda durur; sonraki çağrılar aynı süreyi verir. */
    bitir() {
      if (sonuc !== undefined) return sonuc;
      sonuc = s.ms(performance.now());
      removeEventListener('pointerdown', hareket, true);
      removeEventListener('keydown', hareket, true);
      document.removeEventListener('visibilitychange', gorunum);
      return sonuc;
    },
  };
}
