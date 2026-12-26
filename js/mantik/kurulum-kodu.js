// Şifreli kurulum kodu: [sürüm 1][tuz 16][IV 12][şifreli anahtar + etiket][crc32 4], base64url.
// PBKDF2-SHA256 (OWASP 2026: 600.000 yineleme) ile AES-256-GCM. Sürüm değişmeden bu değerler değişmez.
// crc yalnız kesilmiş linki yanlış paroladan ayırmak içindir; güvenliği GCM etiketi sağlar.
import { crc32 } from './crc.js';

const SURUM = 1, TUZ = 16, IV = 12, ETIKET = 16, YINELEME = 600000;
export const PAROLA_BOYU = 20; // rakam: 10^20, yaklaşık 66 bit
const EN_KISA = 1 + TUZ + IV + ETIKET + 20 + 4;

export class KurulumHatasi extends Error {
  constructor(tur) {
    super({ kod: 'Kurulum linki eksik ya da bozuk. Linkin tamamını yeniden kopyala ya da yenisini iste.', surum: 'Bu link uygulamanın daha yeni sürümü için. Uygulamayı güncelleyip yeniden dene.', parola: 'Parola yanlış. Rakamları yeniden kontrol et.', guvensiz: 'Bu adres güvenli bağlantı (https) değil, kurulum burada yapılamaz.' }[tur]);
    this.tur = tur;
  }
}
export const anahtarBicimi = (a) => /^[\x21-\x7e]{20,300}$/.test(a);
export const parolaDuz = (p) => p.replace(/\D/g, '');
export const parolaGrupla = (p) => parolaDuz(p).slice(0, PAROLA_BOYU).replace(/(\d{4})(?=\d)/g, '$1 ');

export function parolaUret() {
  let p = '';
  // 250 ve üstü atılır, her rakam eşit olasılıkla gelir.
  while (p.length < PAROLA_BOYU) for (const b of crypto.getRandomValues(new Uint8Array(32))) if (b < 250 && p.length < PAROLA_BOYU) p += b % 10;
  return p;
}

const ek = () => new TextEncoder().encode(`soru-havuzu-kurulum:${SURUM}`);
async function turet(parola, tuz, is) {
  const ham = await crypto.subtle.importKey('raw', new TextEncoder().encode(parolaDuz(parola)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: tuz, iterations: YINELEME }, ham, { name: 'AES-GCM', length: 256 }, false, [is]);
}

export async function kodUret(anahtar, parola) {
  if (!anahtarBicimi(anahtar) || parolaDuz(parola).length !== PAROLA_BOYU) throw new Error('Anahtar ya da parola biçimi uygun değil.');
  const tuz = crypto.getRandomValues(new Uint8Array(TUZ)), iv = crypto.getRandomValues(new Uint8Array(IV));
  const sifreli = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: ek() }, await turet(parola, tuz, 'encrypt'), new TextEncoder().encode(anahtar)));
  const b = new Uint8Array(1 + TUZ + IV + sifreli.length + 4);
  b[0] = SURUM; b.set(tuz, 1); b.set(iv, 1 + TUZ); b.set(sifreli, 1 + TUZ + IV);
  new DataView(b.buffer).setUint32(b.length - 4, crc32(b.subarray(0, -4)));
  return btoa(String.fromCharCode(...b)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

/** Link ya da kod, çevresinde mesaj metni olsa da kod kısmını verir. */
export function kodAyikla(metin) {
  const link = /#kur=([A-Za-z0-9_-]*)/.exec(metin);
  if (link) return link[1];
  const m = metin.trim();
  return /^[A-Za-z0-9_-]+$/.test(m) ? m : '';
}

/** Parola sormadan önce kodun bütün olduğunu denetler. */
export function kodAc(kod) {
  let b;
  try { b = Uint8Array.from(atob(kod.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0)); } catch { throw new KurulumHatasi('kod'); }
  if (b.length < EN_KISA || b.length > 600 || crc32(b.subarray(0, -4)) !== new DataView(b.buffer).getUint32(b.length - 4)) throw new KurulumHatasi('kod');
  if (b[0] !== SURUM) throw new KurulumHatasi('surum');
  return { tuz: b.slice(1, 1 + TUZ), iv: b.slice(1 + TUZ, 1 + TUZ + IV), sifreli: b.slice(1 + TUZ + IV, -4) };
}

export async function kodCoz(kod, parola) {
  const { tuz, iv, sifreli } = kodAc(kod);
  if (!globalThis.crypto?.subtle) throw new KurulumHatasi('guvensiz');
  let a;
  try {
    a = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: ek() }, await turet(parola, tuz, 'decrypt'), sifreli));
  } catch { throw new KurulumHatasi('parola'); }
  if (!anahtarBicimi(a)) throw new KurulumHatasi('kod');
  return a;
}
