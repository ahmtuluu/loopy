// Yapay zekâ takma noktası. Ekranlar yalnız burayı bilir; sağlayıcı değişirse ekranlar değişmez.
// Sağlayıcı: { ad, anlat({ gorsel, dogru, isaret, ikinci }), konuOner({ gorsel, konular, isaret }),
//   benzer({ gorsel, konu, isaret }), incele({ gorsel, kip, dogru, isaret, ikinci }), dene({ isaret }) }
// dogru: kayıtlı şık ya da null. Yalnız dönen şıkla cihazda karşılaştırılır, modele ASLA gönderilmez.
// ikinci(): sonuç güvenilmez bulunup ikinci istek giderken çağrılır.
// Bağlı değilken hiçbir ekranda yapay zekâ düğmesi görünmez.
let saglayici = null;

export function saglayiciBagla(s) {
  if (s !== null && (typeof s?.ad !== 'string' || !['anlat', 'konuOner', 'benzer', 'incele', 'dene'].every((f) => typeof s[f] === 'function'))) {
    throw new TypeError('Sağlayıcıda ad, anlat, konuOner, benzer, incele ve dene olmalı');
  }
  saglayici = s;
}
export const saglayiciVar = () => saglayici !== null;
export function saglayiciAl() {
  if (!saglayici) throw new Error('Yapay zekâ bağlı değil');
  return saglayici;
}
