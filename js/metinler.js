// 0.4 ve sonrasında gelen bütün kullanıcı metinleri. Yalnız burayı değiştir, ekranlarda metin arama.
// Dil: kısa, "sen", emoji ve uzun tire yok. Sayıdan sonra ek yazma ("34'ü"), "34 tanesi" de.
const dk = (ms) => {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} saniye` : s % 60 ? `${Math.floor(s / 60)} dk ${s % 60} sn` : `${s / 60} dakika`;
};
export const sureMetni = dk;

export const SINAV_M = {
  rozet: (ay) => `YKS ${ay}`,
  aciklanmadi: (ay) => `${ay}, tarih açıklanmadı.`,
  baslik: 'Sınav tarihi',
  bilgi: 'ÖSYM günü açıklayınca buraya yaz, geri sayım başlar. O zamana kadar plan haziran ortasına göre yapılır.',
  yazildi: (gun) => `Yazdığın tarih: ${gun}.`,
  alan: 'TYT günü',
  kaldir: 'Tarihi kaldır',
  gecersiz: 'Bugünden sonraki bir gün seç.',
};

export const KONU_M = {
  eski: 'eski müfredat',
  gecici: 'TYT ve AYT ayrımı geçici: 2028 dağılımı henüz açıklanmadı.',
  hakkinda: (tarih) => `Konular Türkiye Yüzyılı Maarif Modeli 9-12 programlarından alındı, ${tarih} günü kontrol edildi. 2028 YKS için TYT ve AYT dağılımı ile soru sayıları açıklanmadı, buradaki ayrım bize ait ve geçici. Türkçe, Edebiyat ve Yabancı Dil başlıkları programda bu adlarla geçmediği için doğrulanamadı.`,
  eskiBilgi: 'Programdan çıkan ya da bölünen konulardaki eski soruların silinmedi, yanlarında "eski müfredat" yazıyor. İstersen konusunu değiştirebilirsin.',
};

export const GELISIM_M = {
  hiz: (x) => `Benzer sorularda soru başına ${dk(x.once)} harcıyordun, son iki haftada ${dk(x.simdi)}. Doğruların da düşmedi.`,
  hafta: (x) => `Bu hafta ${x.bu} soru çözdün. Geçen hafta bugüne kadar ${x.gecen} soruydu.`,
  ogrenilen: (x) => `Son 7 günde ${x.sayi} soruyu tamamen öğrendin.`,
  dogruluk: (x) => `Son ${x.adet} sorunun ${x.simdi} tanesi doğru. Ondan önceki ${x.adet} soruda ${x.once} taneydi.`,
  toplam: (x) => `Tekrarlarla birlikte şimdiye kadar ${x.soru} soru çözdün, ${x.dogru} tanesi doğru.`,
  setSure: (ms) => `Soru başına ${dk(ms)} harcadın.`,
  yarin: (n) => `Yarın ${n} sorunun günü geliyor.`,
  tablo: { baslik: 'Geçen haftayla karşılaştırma', bu: 'Bu hafta', gecen: 'Geçen hafta', gun: 'Gün', soru: 'Soru', dogru: 'Doğru', sure: 'Soru başına', not: 'İki haftanın da aynı günleri sayılır.' },
};

export const GERI_M = {
  kacan: (n) => (n === 1 ? 'Dün çalışmadın.' : `${n} gündür çalışmadın.`),
  biriken: (n) => `${n} sorunun tekrar günü geldi, seni bekliyor.`,
  solma: ['', 'Ormanın solmaya başladı.', 'Ormanın soldu.', 'Ormanın iyice soldu.', 'Ormanın kurumuş gibi duruyor.'],
  canlan: 'Bugün çözersen canlanmaya başlar.',
  toparla: (adet, gun) => `Hepsini bugün yapma. Günde ${adet} soruyla yaklaşık ${gun} günde toparlarsın.`,
  toparlaBitti: 'Bugünkü toparlama tamam',
  toparlaKalan: (n) => `${n} soru daha bekliyor. Kalanı yarına bırak.`,
  mola: 'Bugün mola günün. Çözmesen de ormanın solmaz.',
};

const agacSayisi = (n) => (n ? `${n} ağaç` : 'Henüz ağaç yok');
export const ORMAN_M = {
  baslik: 'Orman',
  ac: 'Ormana git',
  durum: (o) => (o.agac ? `${agacSayisi(o.agac)}, bir de ${o.asama.ad.toLocaleLowerCase('tr')}` : { tohum: 'Tohum toprakta', filiz: 'İlk filizin çıktı', fidan: 'İlk fidanın büyüyor', genc: 'İlk ağacına az kaldı' }[o.asama.id]),
  kalan: (o) => `Sıradaki: ${o.sonraki.ad.toLocaleLowerCase('tr')}. Yaklaşık ${Math.max(1, Math.ceil(o.asamaya / 4))} doğru daha.`,
  unvan: (o) => (o.agac === 0 ? 'İlk ağacın yolda.' : o.sonrakiUnvan ? `${o.sonrakiUnvan.ad} için ${o.sonrakiUnvan.agac} ağaç gerekiyor.` : 'Ormanı kurdun.'),
  yollar: 'Yol',
  saksi: 'Saksıdaki büyüyünce ağaç olup ormana geçer. Kesik çizgili yerler boş, yeni ağaçların oraya gelecek.',
  dokun: 'Bir ağaca dokunursan hangi gün büyüdüğünü görürsün.',
  tur: { mese: 'Meşe', cam: 'Çam', hus: 'Huş', selvi: 'Selvi', akasya: 'Akasya', elma: 'Elma' },
  agac: (n, tur) => `${n}. ağaç: ${tur.toLocaleLowerCase('tr')}`,
  agacGun: (gun) => `${gun} günü büyüdü`,
  oncekiAgac: 'Önceki ağaç', sonrakiAgac: 'Sonraki ağaç',
  resim: (o, solgun) => `Ormanın: ${agacSayisi(o.agac)}, sırada ${o.asama.ad.toLocaleLowerCase('tr')}${solgun ? ', solgun' : ''}`,
  solgun: (n) => `${GERI_M.solma[n]} Ağaçların duruyor, hiçbiri eksilmedi. Çözdüğün her gün biraz daha canlanır.`,
  canli: 'Ormanın canlı.',
  nasil: 'Nasıl büyür?',
  kurallar: [
    'Her soruda fidan çıkmaz. Aynı bitki, çözdükçe tohumdan ağaca büyür.',
    'İpucusuz doğru iyi büyütür. En çok büyüten, 21 gün sonra da bildiğin soru.',
    'Yanlışın cezası yok, işaretlediğin yanlış şık da biraz büyütür. Boş geçtiğin sayılmaz.',
    'Aynı soru 3 günden önce ikinci kez sayılmaz. Günlük bir sınır da var.',
    'Gelmediğin günlerde orman solar. Kazandığın ağaç hiç silinmez.',
  ],
  buyudu: { filiz: 'Tohumun filiz verdi.', fidan: 'Filizin fidan oldu.', genc: 'Fidanın genç ağaç oldu.', agac: (n) => (n === 1 ? 'İlk ağacın büyüdü.' : `Bir ağaç daha büyüdü. Artık ${n} ağacın var.`) },
  unvanOldu: (ad) => `Burası artık bir ${ad.toLocaleLowerCase('tr')}.`,
  buyuyor: (o) => `${{ tohum: 'Tohumun', filiz: 'Filizin', fidan: 'Fidanın', genc: 'Genç ağacın' }[o.asama.id]} biraz daha büyüdü.`,
  buyumedi: 'Bu set ormanı büyütmedi. Aynı sorular 3 gün geçmeden yeniden sayılmıyor, boş geçtiklerin de sayılmıyor.',
};

export const MOLA_M = {
  baslik: 'Mola günü',
  bilgi: 'Çalışmayacağın günü seç. O gün orman solmaz, bildirim gelmez. Ayda en çok 5 gün.',
  alan: 'Gün', ekle: 'Mola ekle', sil: (g) => `${g} molasını kaldır`,
  engel: { var: 'Bu gün zaten mola.', gecmis: 'En çok 3 gün geriye mola ekleyebilirsin.', uzak: 'En çok 60 gün sonrasını seçebilirsin.', dolu: 'Bu ayki 5 mola gününü doldurdun.' },
};

export const HATIRLAT_M = {
  baslik: 'Hatırlatma',
  takvimBilgi: 'En sağlam yol takvim: seçtiğin saatte her gün telefonun ya da tabletin haber verir. İnen dosyayı takvim uygulamanla aç.',
  saat: 'Saat', takvimEkle: 'Takvime ekle',
  takvimIndi: 'Takvim dosyası indi. Açıp kaydet. İstemezsen takvimden silersin.',
  takvimBaslik: 'Loopy: bugünün soruları',
  takvimAciklama: 'Tekrar günü gelen soruları çöz. Bu hatırlatmayı istemezsen takvimden sil.',
  bildirimBilgi: 'Bildirimi de deneyebilirsin. Garantisi yok: ne zaman geleceğine Chrome karar verir, bazı günler hiç gelmeyebilir. Günde en çok bir tane gelir, akşam 9 ile sabah 10 arasında gelmez.',
  ac: 'Bildirimi aç', kapat: 'Bildirimi kapat',
  acildi: 'Bildirim açık.', kapandi: 'Bildirim kapandı.',
  izinYok: 'Bildirim izni kapalı. Chrome\'un site ayarlarından açabilirsin.',
  kurulmali: 'Tarayıcı arka plan iznini vermedi. Uygulama ana ekranda kuruluysa birkaç gün kullanıp tekrar dene.',
  bildirim: (sayi, kacinci) => (kacinci > 0 ? `${sayi} soru birikti. Ormanın soluyor, bugün birkaçını çöz.` : `${sayi} sorunun tekrar günü geldi.`),
};

export const BENZER_M = {
  dugme: 'Benzer bir soru',
  baslik: 'Benzer soru',
  bekle: 'Soru yazılıyor, sonra ayrıca çözülüp kontrol ediliyor. Birkaç dakika sürebilir',
  not: 'Yapay zekâ yazdı, hatalı olabilir.',
  kaynak: 'Yapay zekâ sorusu',
  dogru: 'Doğru', yanlis: (x) => `Doğru cevap ${x}`, sen: (x) => `Sen ${x} dedin.`,
  cozum: 'Çözüm',
  sayilmaz: 'Bu soru ormanı büyütmez, istatistiğe girmez. Havuza eklersen normal soru gibi tekrara girer.',
  ekle: 'Havuza ekle', eklendi: (gun) => `Havuza eklendi. ${gun} günü yeniden gelecek.`,
  yenisi: 'Bir tane daha', kapat: 'Kapat', yeniden: 'Tekrar dene',
};
/** Google'a gönderme onayı. Metin değişirse ekran/yardim.js içindeki ONAY artırılır, onay yeniden istenir. */
export const ONAY_M = {
  baslik: 'Soru Google\'a gidecek',
  metin: 'Bu sorunun fotoğrafı Gemini\'ye gönderilir. "Çözümüme bak" ya da "Yazdığıma bak" dersen ekrana yazdıkların da gider. Ücretsiz kullanımda Google bu içeriği ürünlerini geliştirmek için kullanabilir ve insanlar inceleyebilir. Fotoğrafta ve yazında adın, numaran ya da yüzün olmasın.',
  tamam: 'Anladım, gönder',
  hakkinda: 'Fotoğraflar ve yazdıkların bu cihazda durur. Yapay zekâ düğmesine basarsan o sorunun fotoğrafı, çözümüne baktırırsan yazdıkların da Google\'a gider. İzleme yoktur.',
};

/** İpucu ve çözüm beklerken. ikinci: ilk sonuç güvenilmez bulununca, "Çözümüme bak"ta da. */
export const YZ_BEKLE_M = { soru: 'Soru okunuyor, biraz sürebilir', ikinci: 'Tekrar kontrol ediliyor, biraz daha sürebilir' };

/** "Çözümüme bak" ve çözerken "Yazdığıma bak". */
export const INCELE_M = {
  dugme: 'Çözümüme bak', baslik: 'Çözümün',
  bekle: 'Yazdıkların okunuyor, biraz sürebilir',
  bos: 'Ekranda yazın yok. Çözümünü soruya ya da yanına yazarsan bakabilirim.',
  hata: 'Hata burada başlıyor', yarim: 'Hata yok, burada kalmışsın', tamam: 'Çözümünde hata görünmüyor', eminDegil: 'Emin olamadım.',
  isaretHata: 'Buraya bak', isaretKaldi: 'Burada kalmışsın',
  dogruKisim: 'Buraya kadar iyi', ne: 'Ne yanlış?', neSupheli: 'Şüphelendiğim yer', neden: 'Neden?', dogrusu: 'Doğrusu',
  devam: 'Buradan devam et', ilkAdim: 'İlk adımı göster', sonrakiAdim: 'Sonraki adım',
  yerYok: 'Yerini yazının üstünde gösteremiyorum, aşağıya yazdım.',
  gizle: 'İşareti gizle', goster: 'İşareti göster', geri: 'Sonuca dön', yeniden: 'Yeniden bak', kapat: 'Kapat',
  not: 'Yapay zekâ baktı, yanılabilir.',
  celiski: {
    sik: 'Gemini\'nin bulduğu sonuç kayıtlı cevapla uyuşmuyor. Bu işaret hatalı olabilir.',
    dogruydu: 'Cevabın doğru çıktı. Bu işaret hatalı olabilir.',
    yanlisti: 'İşaretlediğin şık kayıtlı cevapla uyuşmuyor. Şıkkı yanlış işaretlemiş olabilirsin, belki de Gemini hatayı kaçırdı.',
  },
  araDugme: 'Yazdığıma bak',
  araHata: 'İşaretli yeri yeniden kontrol et.', araYarim: 'Şimdiye kadar hata görmedim.', araSonra: 'Sıradaki adım:',
  araNe: 'Bu satırı bir daha hesapla.', araSupheli: 'Bu ipucu hatalı olabilir.',
  kayitli: 'Son çözümüne bak',
};
/** Yapay zekâ hata türlerine eklenenler (mantik/yapay-zeka.js okur). */
export const YZ_HATA_M = {
  sekil: 'Bu soru bir şekle, grafiğe ya da tabloya dayanıyor. Yalnız yazıyla benzeri çıkmıyor, o yüzden yeni soru yazılmadı.',
  yazi: 'Yazın okunamadı. Biraz daha büyük ve aralıklı yazıp tekrar dene.',
  tutmadi: 'Yazılan soru kontrolden geçmedi, yanlış soru göstermemek için attık. İstersen tekrar dene.',
};

/** "Nasıl kullanılır?" ekranındaki yazılı bölüme eklenir; videoda yok. */
export const REHBER_M = {
  baslik: 'Videodan sonra eklenenler',
  bolumler: [
    ['Menü değişti', 'Videoda Ayarlar alt menüde görünüyor. Artık orada Orman var, Ayarlar için sağ üstteki dişliye dokun.'],
    ['Orman', 'Soru çözdükçe tohumun ağaca büyür. Her soruda yeni fidan çıkmaz, orman kurmak aylar sürer. Alttaki Orman sekmesinden bakabilirsin. Bir ağaca dokunursan hangi gün büyüdüğünü görürsün.'],
    ['Çözümüne baktır', 'Çözümünü ekrana yaz, cevap verdikten sonra "Çözümüme bak" düğmesine dokun. Yapay zekâ ilk hatanın yerini yazının üstünde işaretler, sonra oradan nasıl devam edeceğini adım adım gösterir. Çözerken takılırsan "Yazdığıma bak" düğmesine dokun. Yalnız nereye bakacağını ve sıradaki adımı söyler, bu ipucu sayılır. Yapay zekâ yanılabilir.'],
    ['Gelmediğin günler', 'Çalışmadığın günlerde orman solar, kaç sorunun biriktiğini de görürsün. Ağaçların silinmez, çözmeye başlayınca canlanır. Çok biriktiyse set küçülür. Gelemeyeceğin gün için Ayarlar\'dan mola günü ekle.'],
    ['Hatırlatma', 'Ayarlar\'da saatini seçip takvime ekleyebilirsin. Bildirimi de açabilirsin ama her gün geleceğinin garantisi yok.'],
    ['Benzer soru', 'Cevap verdikten sonra "Benzer bir soru" düğmesine dokun. Yapay zekâ yeni bir soru yazar, sonra onu baştan çözer. İki cevap tutarsa sana gösterir. İnternet ve yapay zekâ bağlantısı ister.'],
    ['Gelişimin', 'Soru başına süren artık kaydediliyor. Yeterince soru çözünce hızının ve doğru sayının nasıl değiştiğini Bugün ve Profil ekranında görürsün.'],
    ['2028 konuları', 'Konu listesi yeni programa göre. Eski konulardaki soruların yerinde duruyor.'],
  ],
};
