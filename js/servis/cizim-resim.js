// Soru fotoğrafı ve üstündeki el yazısı tek görüntü olur. Asıl fotoğrafa ve çizime dokunmaz.
import { cizimAlani } from '../mantik/inceleme.js';
import { cizgiParcasi, MUREKKEP } from '../mantik/cizim.js';

const UZUN_KENAR = 2000;

/** { blob, alan }. alan: görüntünün soru görseli oranındaki yeri; kutu buradan geri çevrilir. */
export async function birlesikResim(foto, cizgiler) {
  const r = await createImageBitmap(foto), alan = cizimAlani(cizgiler);
  const olcek = UZUN_KENAR / Math.max(alan.en * r.width, alan.boy * r.height);
  const t = document.createElement('canvas'), en = r.width * olcek, boy = r.height * olcek;
  t.width = Math.round(alan.en * en); t.height = Math.round(alan.boy * boy);
  const c = t.getContext('2d'), yer = { x: -alan.x * en, y: -alan.y * boy, en, boy };
  c.fillStyle = '#fff'; c.fillRect(0, 0, t.width, t.height);
  c.imageSmoothingQuality = 'high';
  c.drawImage(r, yer.x, yer.y, en, boy);
  r.close();
  c.strokeStyle = MUREKKEP; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const z of cizgiler) for (let i = 0; i < z.n.length; i += 3) cizgiParcasi(c, z, i, yer);
  const blob = await new Promise((ok, red) => { t.toBlob((b) => (b ? ok(b) : red(new Error('Çizim hazırlanamadı. Tekrar dene.'))), 'image/jpeg', 0.85); });
  return { blob, alan };
}
