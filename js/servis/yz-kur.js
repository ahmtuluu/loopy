// Cihazdaki anahtara göre sağlayıcıyı bağlar. Anahtar ayarlar deposunda ayrı durur:
// bellekteki ayarlara, yedeğe ve ekrana hiç girmez.
import * as depo from '../veri/depo.js';
import { ayarlar } from '../durum.js';
import { saglayiciBagla } from './cozum-saglayici.js';
import { geminiSaglayici, VARSAYILAN_MODEL } from './gemini.js';

const YER = 'yzAnahtar';
export const seciliModel = () => ayarlar.yzModel || VARSAYILAN_MODEL;

export async function yzKur() {
  const varMi = Boolean(await depo.ayar(YER));
  saglayiciBagla(varMi ? geminiSaglayici(async () => ({ anahtar: await depo.ayar(YER), model: seciliModel() })) : null);
  return varMi;
}
export async function anahtarYaz(anahtar) { await depo.ayarYaz(YER, anahtar); await yzKur(); }
export async function anahtarSil() { await depo.ayarSil(YER); await yzKur(); }
/** Kaydetmeden önce deneme: hatalı anahtar cihaza yazılmaz. */
export const anahtarDene = (anahtar, model) => geminiSaglayici(async () => ({ anahtar, model })).dene();
