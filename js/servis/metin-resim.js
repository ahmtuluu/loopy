// Yazılı soruyu resme çevirir: çözme tahtası, tekrar, deneme ve yedek fotoğraflı soruyla aynı yoldan çalışır.
const EN = 1200, BOSLUK = 56, PUNTO = 36, SATIR = 54;
const YAZI = `${PUNTO}px system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif`;

/** olc(metin) genişlik verir. Tek başına sığmayan uzun parça harf harf bölünür. */
export function satirlara(metin, en, olc) {
  const cikti = [];
  for (const paragraf of metin.split(/\r?\n/)) {
    let s = '';
    for (let k of paragraf.split(/\s+/).filter(Boolean)) {
      if (olc(s ? `${s} ${k}` : k) <= en) { s = s ? `${s} ${k}` : k; continue; }
      if (s) cikti.push(s);
      while (olc(k) > en) {
        let n = k.length - 1;
        while (n > 1 && olc(k.slice(0, n)) > en) n--;
        cikti.push(k.slice(0, n));
        k = k.slice(n);
      }
      s = k;
    }
    cikti.push(s);
  }
  return cikti;
}

export function soruResmi({ soru, siklar }) {
  const t = document.createElement('canvas');
  const c = t.getContext('2d');
  c.font = YAZI;
  const olc = (x) => c.measureText(x).width, en = EN - 2 * BOSLUK, girinti = 62;
  const govde = satirlara(soru, en, olc), sik = siklar.map((x) => satirlara(x, en - girinti, olc));
  t.width = EN;
  t.height = Math.ceil(2 * BOSLUK + govde.length * SATIR + 26 + sik.reduce((n, x) => n + x.length * SATIR + 10, 0));
  c.fillStyle = '#fff';
  c.fillRect(0, 0, t.width, t.height);
  c.font = YAZI; // Boyut değişince tuval ayarları sıfırlanır.
  c.fillStyle = '#16251f';
  c.textBaseline = 'top';
  let y = BOSLUK;
  for (const x of govde) { c.fillText(x, BOSLUK, y); y += SATIR; }
  y += 26;
  sik.forEach((satirlar, i) => {
    c.fillText(`${'ABCDE'[i]})`, BOSLUK, y);
    for (const x of satirlar) { c.fillText(x, BOSLUK + girinti, y); y += SATIR; }
    y += 10;
  });
  return t;
}
