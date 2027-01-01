// Gemini sağlayıcısı (Interactions API). Belgeler 26 Aralık 2026'da okundu:
// aistudio.google.com/docs/models/gemini-helium, /thinking, /structured-output, /image-understanding, /api-errors
// Belge örneklerindeki Api-Revision başlığı bilerek yok: tarayıcı ön isteği onunla 403 alıyor.
// Yayımlanan uygulamada anahtar cihazda tutulmaz; araya kendi sunucun girer.
import { incelemeIstegi, incelemeSemasi, incelemeDogrula } from '../mantik/inceleme.js';
import { YzHatasi, ANLATIM_ISTEGI, ANLATIM_SEMASI, KONU_SEMASI, BENZER_SEMASI, konuIstegi, benzerIstegi, metinAnlatimIstegi, anlatimDogrula, konuDogrula, benzerDogrula } from '../mantik/yapay-zeka.js';

export const VARSAYILAN_MODEL = 'gemini-helium';
const ADRES = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const SURE = 120000;
/** anlat ve incele'nin hızlı ilk denemesi. İki denemenin toplamı yine SURE'yi geçmez. */
const HIZLI_SURE = 45000;
const BEKLEMELER = [1500, 4000];
const ENGEL = /safety|recitation|prohibited|spii|blocklist|content_blocked/i;

export { anahtarBicimi } from '../mantik/kurulum-kodu.js';
export const modelBicimi = (m) => /^[a-z0-9][a-z0-9.-]{2,80}$/.test(m);

async function base64(blob) {
  const b = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
  return btoa(s);
}

/** Hata gövdesi iki biçimde gelebiliyor: { error: { code: 'metin' } } ya da [{ error: { code: 403, status, details } }]. */
export function hataTuru(durum, govde) {
  const e = (Array.isArray(govde) ? govde[0] : govde)?.error ?? {};
  const iz = [e.code, e.status, ...(Array.isArray(e.details) ? e.details.map((d) => d?.reason) : [])].join(' ').toLowerCase();
  if (ENGEL.test(iz)) return 'engel';
  if (durum === 401 || /authentication|api_key_invalid/.test(iz)) return 'anahtar';
  if (durum === 402) return 'odeme';
  if (durum === 403) return 'izin';
  if (durum === 404) return 'model';
  if (durum === 429) return /quota_exceeded/.test(iz) ? 'kota' : 'yogun';
  if (durum === 408 || durum === 504) return 'zaman';
  if (durum >= 500) return 'sunucu';
  return 'istek';
}

export function metniAl(c) {
  if ((c?.errors ?? []).some((e) => ENGEL.test(e?.code ?? ''))) throw new YzHatasi('engel');
  if (c?.status === 'incomplete') throw new YzHatasi('yarim');
  const metin = (Array.isArray(c?.steps) ? c.steps : []).filter((s) => s?.type === 'model_output')
    .flatMap((s) => (Array.isArray(s.content) ? s.content : [])).filter((p) => p?.type === 'text' && typeof p.text === 'string').map((p) => p.text).join('');
  if (!metin) throw new YzHatasi(c?.status === 'failed' ? 'sunucu' : 'bozuk');
  return metin;
}

const bekle = (ms, isaret) => new Promise((ok, red) => {
  const z = setTimeout(ok, ms);
  isaret?.addEventListener('abort', () => { clearTimeout(z); red(new YzHatasi('iptal')); }, { once: true });
});

async function birKez(govde, anahtar, isaret, getir, sure) {
  const kes = new AbortController();
  let doldu = false;
  const z = setTimeout(() => { doldu = true; kes.abort(); }, sure);
  const iptal = () => kes.abort();
  isaret?.addEventListener('abort', iptal, { once: true });
  try {
    // Yalnız site kökü gider: web sitesiyle sınırlanmış eski tür anahtarlar bunu ister.
    const c = await getir(ADRES, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': anahtar }, body: govde,
      signal: kes.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'strict-origin', redirect: 'error',
    });
    const veri = await c.json().catch((e) => { if (kes.signal.aborted) throw e; return null; });
    if (!c.ok) throw new YzHatasi(hataTuru(c.status, veri));
    return metniAl(veri);
  } catch (e) {
    if (e instanceof YzHatasi) throw e;
    if (doldu) throw new YzHatasi('zaman');
    if (isaret?.aborted) throw new YzHatasi('iptal');
    throw new YzHatasi('internet');
  } finally {
    clearTimeout(z);
    isaret?.removeEventListener('abort', iptal);
  }
}

/** ayar(): { anahtar, model } döner. Anahtar yalnız istek anında okunur, burada tutulmaz. */
export function geminiSaglayici(ayar, { getir = (...a) => fetch(...a), sure = SURE, hizliSure = HIZLI_SURE, beklemeler = BEKLEMELER } = {}) {
  /** kalan(): bu denemeye düşen süre (ms), 0 ise istek gitmez. tekrar: yoğunluk ve sunucu hatasında yineleme sayısı. */
  async function iste({ metin, gorsel, sema, dusunme, isaret, kalan = () => sure, tekrar = beklemeler.length }) {
    const { anahtar, model } = await ayar();
    if (!anahtar) throw new YzHatasi('anahtar');
    if (globalThis.navigator?.onLine === false) throw new YzHatasi('internet');
    const govde = JSON.stringify({
      model, store: false,
      input: [{ type: 'text', text: metin }, ...(gorsel ? [{ type: 'image', data: await base64(gorsel), mime_type: gorsel.type }] : [])],
      ...(sema ? { response_format: { type: 'text', mime_type: 'application/json', schema: sema } } : {}),
      generation_config: { thinking_level: dusunme },
    });
    if (isaret?.aborted) throw new YzHatasi('iptal');
    for (let i = 0; ; i++) {
      const ms = kalan();
      if (ms <= 0) throw new YzHatasi('zaman');
      try {
        return await birKez(govde, anahtar, isaret, getir, ms);
      } catch (e) {
        if (i >= tekrar || !['yogun', 'sunucu'].includes(e.tur) || isaret?.aborted) throw e;
        await bekle(beklemeler[i] * (1 + Math.random() * 0.3), isaret);
      }
    }
  }
  /**
   * Az düşünen hızlı istek; sonuç güvenilmezse bir kez 'high' ile yeniden. Hızlı deneme süreye takılırsa aynı düzeyle kalan sürede.
   * İkinci istek sonuç vermezse ilk geçerli sonuç döner; ekran onun uyarısını zaten gösterir.
   */
  async function ikiAsamali({ istek, dusunme, coz, guvenilir, isaret, ikinci }) {
    const bas = performance.now();
    // Sona birkaç saniye kaldıysa yeni istek yalnız kota harcar.
    const kalan = () => { const k = sure - (performance.now() - bas); return k < sure / 20 ? 0 : k; };
    const hizli = dusunme === 'low';
    let ilk = null, yeniden = 'high';
    try {
      ilk = coz(await iste({ ...istek, dusunme, isaret, kalan: () => (hizli ? Math.min(hizliSure, kalan()) : kalan()) }));
      if (guvenilir(ilk)) return ilk;
    } catch (e) {
      if (hizli && e.tur === 'zaman') yeniden = dusunme;
      else if (!['bozuk', 'yarim'].includes(e.tur)) throw e;
    }
    ikinci?.();
    try {
      return coz(await iste({ ...istek, dusunme: yeniden, isaret, kalan, tekrar: 0 }));
    } catch (e) {
      if (!ilk || e.tur === 'iptal') throw e;
      return ilk;
    }
  }
  const sikTutuyor = (r, dogru) => r.sik !== null && (!dogru || r.sik === dogru);

  return {
    ad: 'Gemini',
    // Kayıtlı doğru şık bilerek gönderilmez, yalnız burada karşılaştırılır: model ona uydurma gerekçe yazmasın.
    // Kayıtlı cevap yoksa karşılaştırma yapılamaz, baştan biraz daha çok düşündürülür.
    anlat({ gorsel, dogru, isaret, ikinci }) {
      return ikiAsamali({
        istek: { metin: ANLATIM_ISTEGI, gorsel, sema: ANLATIM_SEMASI }, dusunme: dogru ? 'low' : 'medium',
        coz: anlatimDogrula, guvenilir: (r) => sikTutuyor(r, dogru), isaret, ikinci,
      });
    },
    async konuOner({ gorsel, konular, isaret }) {
      return konuDogrula(await iste({ metin: konuIstegi(konular), gorsel, sema: KONU_SEMASI, dusunme: 'low', isaret }), konular);
    },
    /**
     * Yeni soru yazdırır, sonra ayrı bir istekte çözdürür. Çözücüye yazarın cevabı söylenmez.
     * İki cevap tutmazsa bir kez daha denenir: en kötü durumda 4 istek (kota ve internet hatasında hemen durur).
     */
    async benzer({ gorsel, konu, isaret }) {
      for (let tur = 1; ; tur++) {
        try {
          const s = benzerDogrula(await iste({ metin: benzerIstegi(konu), gorsel, sema: BENZER_SEMASI, dusunme: 'high', isaret }));
          const anlatim = anlatimDogrula(await iste({ metin: metinAnlatimIstegi(s), sema: ANLATIM_SEMASI, dusunme: 'high', isaret }));
          if (anlatim.sik !== s.dogru) throw new YzHatasi('tutmadi');
          return { ...s, anlatim };
        } catch (e) {
          if (!['tutmadi', 'bozuk', 'yarim', 'okunmuyor'].includes(e.tur)) throw e;
          if (tur === 2) throw new YzHatasi('tutmadi');
        }
      }
    },
    /** gorsel: soru ve el yazısı birlikte. kip: 'tam' (cevaptan sonra) | 'ara' (çözerken, sonuç söylenmez). */
    incele({ gorsel, kip, dogru, isaret, ikinci }) {
      return ikiAsamali({
        istek: { metin: incelemeIstegi(kip), gorsel, sema: incelemeSemasi(kip) }, dusunme: 'low',
        coz: (m) => incelemeDogrula(m, kip), guvenilir: (r) => r.emin !== 'dusuk' && sikTutuyor(r, dogru), isaret, ikinci,
      });
    },
    async dene({ isaret } = {}) { await iste({ metin: 'Yalnız "tamam" yaz.', dusunme: 'minimal', isaret }); },
  };
}
