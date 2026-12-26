// Çizim defteri: çizgiler, silgi ve geri alma. Noktalar soru görselinin oranı olarak durur,
// ekran dönünce çizgi sorunun üstünde aynı yerde kalır.
// Çizgi: { n: [x, y, basinc, x, y, basinc, ...] }
export function defterAc() {
  return { cizgiler: [], gecmis: [] };
}
/** Saklanan çizgilerden defter kurar; geri al düğmesi yine çizgi çizgi çalışır. */
export function defterKur(cizgiler) {
  return { cizgiler: [...cizgiler], gecmis: cizgiler.map((c) => ({ ekle: c })) };
}
export function cizgiEkle(d, cizgi) {
  d.cizgiler.push(cizgi);
  d.gecmis.push({ ekle: cizgi });
}

function parcaUzaklik(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

/** (x, y) noktasına değen çizgileri siler, silinen sayısını döner. en/boy: görselin piksel ölçüsü. */
export function cizgiSil(d, x, y, yaricap, en, boy) {
  const degen = d.cizgiler.filter(({ n }) => {
    for (let i = 0; i < n.length; i += 3) {
      const j = i + 3 < n.length ? i + 3 : i;
      if (parcaUzaklik(x * en, y * boy, n[i] * en, n[i + 1] * boy, n[j] * en, n[j + 1] * boy) <= yaricap) return true;
    }
    return false;
  });
  if (degen.length) {
    d.gecmis.push({ sil: degen, onceki: d.cizgiler });
    d.cizgiler = d.cizgiler.filter((c) => !degen.includes(c));
  }
  return degen.length;
}

export function temizle(d) {
  if (!d.cizgiler.length) return;
  d.gecmis.push({ sil: d.cizgiler, onceki: d.cizgiler });
  d.cizgiler = [];
}

export function geriAl(d) {
  const son = d.gecmis.pop();
  if (!son) return false;
  d.cizgiler = son.ekle ? d.cizgiler.filter((c) => c !== son.ekle) : [...son.onceki];
  return true;
}

/** Kalemin silgi ucu (32) ya da yan düğmesi (2) basılıyken silgi çalışır. */
export const silgiMi = (olay, arac) => arac === 'silgi' || (olay.pointerType === 'pen' && (olay.buttons & 34) !== 0);

/** Kalem bir kez görüldüyse parmak ve avuç içi çizmez; kullanıcı isterse açar. */
export function cizebilir(olay, { kalemVar, parmakAcik }) {
  if (olay.pointerType === 'touch') return olay.isPrimary && (!kalemVar || parmakAcik);
  return olay.pointerType === 'pen' || olay.button === 0;
}

/**
 * Görselin yeri ve ölçüsü. Karalamalar görselin dışına taşmışsa (ekran döndüyse) hepsi
 * görünür kalacak kadar küçültülür. sahne ve resim: { en, boy }.
 */
export function yerlesim(d, sahne, resim, kenar) {
  const yatay = sahne.en >= 600 && sahne.en > sahne.boy * 1.1;
  // Yatayda sağda, dikeyde altta karalama yeri kalsın.
  const enSinir = (yatay ? sahne.en * 0.64 : sahne.en) - 2 * kenar, boySinir = (yatay ? sahne.boy : sahne.boy * 0.7) - 2 * kenar;
  let sol = 0, ust = 0, sag = 1, alt = 1;
  for (const { n } of d.cizgiler) {
    for (let i = 0; i < n.length; i += 3) {
      sol = Math.min(sol, n[i]); sag = Math.max(sag, n[i]);
      ust = Math.min(ust, n[i + 1]); alt = Math.max(alt, n[i + 1]);
    }
  }
  const o = Math.min(enSinir / resim.en, boySinir / resim.boy, sahne.en / ((sag - sol) * resim.en), sahne.boy / ((alt - ust) * resim.boy));
  const en = resim.en * o, boy = resim.boy * o;
  const oturt = (v, enAz, enCok) => Math.max(enAz, Math.min(enCok, v));
  return {
    x: oturt(yatay ? kenar : (sahne.en - en) / 2, -sol * en, sahne.en - sag * en),
    y: oturt(kenar, -ust * boy, sahne.boy - alt * boy), en, boy,
  };
}
