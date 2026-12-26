// Fotoğraf hazırlama. Yeniden kodlama konum gibi EXIF bilgilerini de atar.
export const UZUN_KENAR = 1600;
const CALISMA_KENARI = 2600;
const KUCUK_KENAR = 360;

function tuval(en, boy) {
  const t = document.createElement('canvas');
  t.width = Math.max(1, Math.round(en));
  t.height = Math.max(1, Math.round(boy));
  return t;
}

async function resimAc(dosya) {
  try {
    return await createImageBitmap(dosya, { imageOrientation: 'from-image' });
  } catch {
    const url = URL.createObjectURL(dosya);
    try {
      const r = new Image();
      r.src = url;
      await r.decode();
      return r;
    } catch {
      throw new Error('Bu fotoğraf açılamadı. JPG ya da PNG olarak yeniden dene.');
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

export async function dosyayiAc(dosya) {
  const r = await resimAc(dosya);
  const en = r.naturalWidth ?? r.width, boy = r.naturalHeight ?? r.height;
  const o = Math.min(1, CALISMA_KENARI / Math.max(en, boy));
  const t = tuval(en * o, boy * o);
  t.getContext('2d').drawImage(r, 0, 0, t.width, t.height);
  r.close?.();
  return t;
}

export function dondur(kaynak) {
  const t = tuval(kaynak.height, kaynak.width);
  const c = t.getContext('2d');
  c.translate(t.width, 0);
  c.rotate(Math.PI / 2);
  c.drawImage(kaynak, 0, 0);
  return t;
}

function kes(kaynak, k, kenar) {
  const sx = k.x * kaynak.width, sy = k.y * kaynak.height, sw = k.en * kaynak.width, sh = k.boy * kaynak.height;
  const o = Math.min(1, kenar / Math.max(sw, sh));
  const t = tuval(sw * o, sh * o);
  const c = t.getContext('2d');
  c.fillStyle = '#fff';
  c.fillRect(0, 0, t.width, t.height);
  c.imageSmoothingQuality = 'high';
  c.drawImage(kaynak, sx, sy, sw, sh, 0, 0, t.width, t.height);
  return t;
}

const jpeg = (t, kalite) => new Promise((ok, red) => {
  t.toBlob((b) => (b ? ok(b) : red(new Error('Fotoğraf hazırlanamadı. Tekrar dene.'))), 'image/jpeg', kalite);
});

/** kirp: { x, y, en, boy } hepsi 0..1 */
export async function fotoHazirla(kaynak, kirp) {
  const t = kes(kaynak, kirp, UZUN_KENAR);
  const [blob, kucuk] = await Promise.all([jpeg(t, 0.82), jpeg(kes(kaynak, kirp, KUCUK_KENAR), 0.75)]);
  return { blob, kucuk, en: t.width, boy: t.height };
}
