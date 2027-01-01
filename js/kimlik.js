// Uygulamanın görünen kimliği. Yalnız burayı değiştir, sonra: node araclar/surum.mjs
// (sayfa başlığı, manifest ve SVG simge buradan üretilir). Veritabanı, önbellek ve yedek adları
// bilerek buraya bağlı değil: ad değişince kayıtlı sorular yerinde kalır.
export const KIMLIK = {
  ad: 'Loopy',
  slogan: 'Çözene kadar döner.',
  aciklama: 'Çözemediğin YKS sorularını topla, zamanı gelince yeniden çöz.',
  imza: ['made by', 'ahulu'],
  surum: '0.5.1',
  renk: '#14493d',
  zemin: '#eef2ee',
};

/** Logo: gidip geri dönen ilmek, ortasında bekleyen soru. 512x512 çizim alanı. */
export const LOGO = {
  ilmek: 'M58 372C240 372 384 304 408 196C424 124 376 88 316 88C252 88 200 130 187 196C166 306 268 372 454 340',
  soru: { x: 297, y: 190, r: 46 },
};

export const simgeSvg = (maskeli = false) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" rx="${maskeli ? 0 : 112}" fill="${KIMLIK.renk}"/>
<g transform="translate(256 262) scale(${maskeli ? 0.74 : 0.92}) translate(-256 -230)">
<path d="${LOGO.ilmek}" fill="none" stroke="#f3f7f2" stroke-width="44" stroke-linecap="round"/>
<circle cx="${LOGO.soru.x}" cy="${LOGO.soru.y}" r="${LOGO.soru.r}" fill="#f4c13d"/>
</g></svg>
`;

// Damga harfleri tek çizgiyle elle çizildi, cihazın yazı tipine bağlı değil. [genişlik, yol]
const YUVARLAK = 'M18 9A9 9 0 1 1 0 9A9 9 0 1 1 18 9';
const HARFLER = {
  a: [18, `${YUVARLAK}M18 0V18`],
  b: [18, `${YUVARLAK}M0 -14V18`],
  d: [18, `${YUVARLAK}M18 -14V18`],
  e: [18, 'M0 9H18A9 9 0 1 0 15.400 15.400'],
  h: [16, 'M0 -14V18M0 9A8 8 0 0 1 16 9V18'],
  l: [0, 'M0 -14V18'],
  m: [26, 'M0 0V18M0 7A6.500 6.500 0 0 1 13 7V18M13 7A6.500 6.500 0 0 1 26 7V18'],
  u: [16, 'M0 0V9A8 8 0 0 0 16 9V0M16 9V18'],
  y: [16, 'M0 0V9A8 8 0 0 0 16 9V0M16 0V18A8 8 0 0 1 8 26H4'],
};
function satir(metin, orta, y, olcek, kalinlik) {
  let x = 0;
  const harfler = [];
  for (const c of metin) {
    if (c === ' ') { x += 10; continue; }
    const [en, yol] = HARFLER[c];
    harfler.push({ yol, x });
    x += en + 9;
  }
  const bas = orta - ((x - 9) * olcek) / 2;
  return harfler.map((h) => ({ yol: h.yol, donusum: `translate(${bas + h.x * olcek} ${y}) scale(${olcek})`, kalinlik: kalinlik / olcek }));
}
export const DAMGA = {
  kutu: '0 0 152 88',
  cerceve: [{ x: 2.5, y: 2.5, en: 147, boy: 83, r: 14, kalinlik: 3 }, { x: 8, y: 8, en: 136, boy: 72, r: 9, kalinlik: 1 }],
  harfler: [...satir(KIMLIK.imza[0], 76, 23, 0.5, 2), ...satir(KIMLIK.imza[1], 76, 53, 1, 4.6)],
};
