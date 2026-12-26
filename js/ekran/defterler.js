// Karalamalar soru bitene kadar cihazda durur; uygulama kapansa da kaybolmaz.
import * as depo from '../veri/depo.js';
import { defterKur } from '../mantik/cizim.js';

export async function defterAl(soruId) {
  const k = await depo.defter(soruId);
  return k ? defterKur(k.cizgiler) : undefined;
}

/** Her çizgide değil, kısa bir duraklamadan sonra yazar. */
export function defterSaklayici(soruId, defteriVer) {
  let zamanlayici = null;
  const yaz = () => {
    if (zamanlayici === null) return;
    clearTimeout(zamanlayici);
    zamanlayici = null;
    depo.defterYaz({ soruId, cizgiler: defteriVer().cizgiler }).catch((e) => console.warn('Karalama saklanamadı:', e.message));
  };
  const gizlenince = () => { if (document.hidden) yaz(); };
  document.addEventListener('visibilitychange', gizlenince);
  return {
    degisti() { clearTimeout(zamanlayici); zamanlayici = setTimeout(yaz, 500); },
    kapat() { yaz(); document.removeEventListener('visibilitychange', gizlenince); },
  };
}
