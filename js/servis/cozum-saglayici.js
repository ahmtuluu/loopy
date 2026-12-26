// Yapay zekâ takma noktası. Ekranlar yalnız burayı bilir; sağlayıcı değişirse ekranlar değişmez.
// Sağlayıcı: { ad, anlat({ gorsel, isaret }), konuOner({ gorsel, konular, isaret }),
//   benzer({ gorsel, konu, isaret }), incele({ gorsel, kip, isaret }), dene({ isaret }) }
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
