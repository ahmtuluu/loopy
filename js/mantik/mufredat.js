// 2027 YKS konu başlıkları.
// Resmî belge: MEB TTKB, 17 Aralık 2026, 556 sayfa. 26 Aralık 2026'da ünite ve kazanım başlıklarıyla
// karşılaştırıldı. Belge konuları sınıfa göre dizer, TYT/AYT diye ayırmaz: oturumlar sınıf düzeyinden
// ve ikincil kaynaklardan (egitim.net.tr 18939h / 18940h) çıkarıldı.
// Konu kimliği addan üretilir: bir adı değiştirirsen TASINANLAR'a { eskiKimlik: yeniKimlik } yaz.
export const KAYNAK = {
  yil: 2027,
  kontrol: '2026-12-26',
  resmi: 'https://ttkb.meb.gov.tr/dosyalar/duyurular/ekler/tytaytveydtsinav.pdf',
};

/** İlk oturum (TYT). Kaynak: osym.gov.tr/yks-19-20-haziran-2027de-yapilacak, 26 Aralık 2026'da bakıldı. */
export const SINAV_GUNU = '2027-06-19';

export const ALANLAR = [
  { id: 'say', ad: 'Sayısal', aciklama: 'Matematik ve fen' },
  { id: 'ea', ad: 'Eşit ağırlık', aciklama: 'Matematik, edebiyat, tarih, coğrafya' },
  { id: 'soz', ad: 'Sözel', aciklama: 'Edebiyat ve sosyal bilimler' },
  { id: 'dil', ad: 'Dil', aciklama: 'TYT ve yabancı dil' },
];

const HAM = [
  ['tyt-turkce', 'TYT', 'Türkçe', null, 'Sözcükte anlam|Cümlede anlam|Paragraf|Anlatım biçimleri ve düşünceyi geliştirme|Yazım kuralları|Noktalama işaretleri|İsim, sıfat, zamir, zarf|İsim ve sıfat tamlamaları|Edat, bağlaç, ünlem|Fiiller ve fiilimsiler|Cümlenin ögeleri|Cümle türleri|Anlatım bozuklukları'],
  ['tyt-matematik', 'TYT', 'Matematik', null, 'Temel kavramlar ve sayı basamakları|Bölme ve bölünebilme|EBOB ve EKOK|Rasyonel sayılar|Basit eşitsizlikler|Mutlak değer|Üslü ifadeler|Köklü ifadeler|Çarpanlara ayırma|Oran ve orantı|Denklem çözme|Sayı ve kesir problemleri|Yaş problemleri|Hareket problemleri|Yüzde, kâr ve zarar problemleri|Karışım problemleri|İşçi problemleri|Kümeler ve Kartezyen çarpım|Mantık|Fonksiyonlar|Polinomlar|İkinci dereceden denklemler|Sayma ve olasılık|Veri ve istatistik'],
  ['tyt-geometri', 'TYT', 'Geometri', null, 'Doğruda ve üçgende açılar|Dik ve özel üçgenler|Dik üçgende trigonometrik oranlar|Açıortay ve kenarortay|Üçgende eşlik ve benzerlik|Üçgende alan|Açı-kenar ilişkileri|Çokgenler|Dörtgenler ve özel dörtgenler|Çember ve daire|Analitik geometri|Katı cisimler'],
  ['tyt-fizik', 'TYT', 'Fizik', null, 'Fizik bilimine giriş|Madde ve özellikleri|Hareket ve kuvvet|İş, güç ve enerji|Isı, sıcaklık ve genleşme|Elektrostatik|Elektrik akımı ve devreler|Manyetizma|Basınç ve kaldırma kuvveti|Dalgalar|Optik'],
  ['tyt-kimya', 'TYT', 'Kimya', null, 'Kimya bilimi|Atom ve periyodik sistem|Kimyasal türler arası etkileşimler|Maddenin hâlleri|Doğa ve kimya|Kimyanın temel kanunları|Mol kavramı ve kimyasal hesaplamalar|Karışımlar|Asitler, bazlar ve tuzlar|Günlük hayatta kimya'],
  ['tyt-biyoloji', 'TYT', 'Biyoloji', null, 'Canlıların ortak özellikleri|Temel bileşikler|Hücre ve organeller|Hücre zarından madde geçişleri|Canlıların sınıflandırılması|Hücre bölünmeleri|Eşeyli ve eşeysiz üreme|Kalıtım|Ekosistem ekolojisi|Güncel çevre sorunları|Doğal kaynaklar ve biyolojik çeşitlilik'],
  ['tyt-tarih', 'TYT', 'Tarih', null, 'Tarih bilimi ve zaman|İlk Çağ uygarlıkları|Orta Çağ\'da dünya|İlk ve Orta Çağlarda Türk dünyası|İslam medeniyeti ve Türk-İslam devletleri|Selçuklu Türkiyesi|Osmanlı: kuruluş ve gelişme|Osmanlı kültür ve medeniyeti|Avrupa\'daki siyasi ve toplumsal gelişmeler|Osmanlı\'da değişim ve modernleşme|20. yüzyıl başında Osmanlı|Birinci Dünya Savaşı|Millî Mücadele|Atatürk ilke ve inkılapları|Atatürk Dönemi dış politika'],
  ['tyt-cografya', 'TYT', 'Coğrafya', null, 'Doğa ve insan|Dünya\'nın şekli ve hareketleri|Coğrafi konum ve harita bilgisi|Atmosfer ve iklim|Sıcaklık, basınç, rüzgâr ve yağış|İç ve dış kuvvetler|Su, toprak ve bitki örtüsü|Türkiye\'nin yer şekilleri|Nüfus, göç ve yerleşme|Ekonomik faaliyetler|Bölgeler ve ulaşım|Doğal afetler ve çevre'],
  ['tyt-felsefe', 'TYT', 'Felsefe', null, 'Felsefenin konusu ve özellikleri|Felsefi düşünme ve akıl yürütme|Bilgi felsefesi|Varlık felsefesi|Ahlak felsefesi|Bilim felsefesi|Din felsefesi|Siyaset felsefesi|Sanat felsefesi'],
  ['tyt-din', 'TYT', 'Din Kültürü', null, 'Bilgi ve inanç|Din ve İslam|İslam\'da ibadet|Ahlak ve değerler|Allah-insan ilişkisi|Hz. Muhammed\'in hayatı ve örnekliği|Din ve hayat|Kur\'an\'da bazı kavramlar|Dünya ve ahiret|İnançla ilgili meseleler|İslam düşüncesinde yorumlar|İslam, bilim ve medeniyet|Anadolu\'da İslam ve tasavvuf|Güncel dinî meseleler|Diğer dinler'],
  ['ayt-matematik', 'AYT', 'Matematik', 'say ea', 'Temel kavramlar|Kümeler ve mantık|Denklem ve eşitsizlikler|Fonksiyonlar ve uygulamaları|Polinomlar|İkinci dereceden denklemler ve karmaşık sayılar|Parabol|Denklem ve eşitsizlik sistemleri|Permütasyon ve kombinasyon|Binom açılımı|Olasılık|Trigonometri|Üstel ve logaritmik fonksiyonlar|Diziler|Limit ve süreklilik|Türev|İntegral'],
  ['ayt-geometri', 'AYT', 'Geometri', 'say ea', 'Üçgende açı, uzunluk ve alan|Üçgende eşlik ve benzerlik|Çokgenler ve dörtgenler|Çember ve daire|Doğrunun analitiği|Çemberin analitiği|Dönüşüm geometrisi|Uzay geometri ve katı cisimler'],
  ['ayt-fizik', 'AYT', 'Fizik', 'say', 'Vektörler|Bağıl hareket|Newton\'un hareket yasaları|Bir ve iki boyutta hareket|Enerji ve hareket|İtme ve çizgisel momentum|Tork, denge ve kütle merkezi|Basit makineler|Elektriksel kuvvet ve alan|Elektriksel potansiyel|Sığa ve sığaçlar|Manyetik alan ve kuvvet|Elektromanyetik indüksiyon|Alternatif akım ve transformatörler|Çembersel hareket|Dönme ve yuvarlanma|Açısal momentum|Kütle çekimi ve Kepler|Basit harmonik hareket|Dalga mekaniği|Atom fiziği ve radyoaktivite|Modern fizik|Modern fiziğin uygulamaları'],
  ['ayt-kimya', 'AYT', 'Kimya', 'say', 'Modern atom teorisi|Gazlar|Sıvı çözeltiler ve derişim|Çözünürlük|Tepkimelerde enerji|Tepkimelerde hız|Kimyasal denge|Asit-baz dengesi|Çözünürlük dengesi|Kimya ve elektrik|Elektrokimyasal hücreler ve elektroliz|Karbon kimyasına giriş|Hidrokarbonlar|Fonksiyonel gruplu organik bileşikler|Enerji kaynakları ve bilimsel gelişmeler'],
  ['ayt-biyoloji', 'AYT', 'Biyoloji', 'say', 'Sinir ve endokrin sistem|Duyu organları|Destek ve hareket sistemi|Sindirim sistemi|Dolaşım ve bağışıklık|Solunum sistemi|Üriner sistem|Üreme sistemi ve embriyonik gelişim|Komünite ve popülasyon ekolojisi|Nükleik asitler|Genetik şifre ve protein sentezi|Genetik mühendisliği ve biyoteknoloji|Fotosentez ve kemosentez|Hücresel solunum|Bitkilerin yapısı ve madde taşınması|Bitkilerde eşeyli üreme|Canlılar ve çevre'],
  ['ayt-edebiyat', 'AYT', 'Edebiyat', 'ea soz', 'Sözcük, cümle ve paragrafta anlam|Güzel sanatlar ve edebiyat|Edebî metinlerin özellikleri|Şiir bilgisi ve edebî sanatlar|İslamiyet öncesi Türk edebiyatı|Geçiş dönemi|Halk edebiyatı|Divan edebiyatı|Tanzimat edebiyatı|Servetifünun ve Fecriati|Millî Edebiyat|Cumhuriyet Dönemi|Hikâye, roman ve tiyatro|Masal, fabl, destan ve efsane|Öğretici metinler|Edebî akımlar|Sanatçılar ve eserleri'],
  ['ayt-tarih', 'AYT', 'Tarih', 'ea soz', 'Tarih bilimi ve ilk uygarlıklar|Orta Çağ\'da dünya|İlk ve Orta Çağlarda Türk dünyası|İslam medeniyetinin doğuşu|İlk Türk-İslam devletleri|Selçuklu Türkiyesi|Osmanlı: kuruluş ve yükselme|Osmanlı devlet ve toplum yapısı|Değişen dünya dengelerinde Osmanlı|Değişim çağında Avrupa ve Osmanlı|Devrimler çağında devlet ve toplum|Uluslararası ilişkilerde denge stratejisi|XIX ve XX. yüzyılda sosyoekonomik hayat|20. yüzyıl başında Osmanlı ve dünya|Millî Mücadele|Atatürkçülük ve Türk inkılabı|İki savaş arası dönem|İkinci Dünya Savaşı ve sonrası|Çağdaş Türk ve dünya tarihi'],
  ['ayt-cografya', 'AYT', 'Coğrafya', 'ea soz', 'Doğal sistemler ve ekosistemler|Biyoçeşitlilik ve madde döngüleri|Nüfus politikaları ve yerleşme|Şehirlerin fonksiyonları|Ekonomik faaliyetler ve doğal kaynaklar|Türkiye\'nin ekonomik coğrafyası|Tarım, hayvancılık, madencilik ve sanayi|Ulaşım, ticaret ve turizm|Bölgeler ve bölgesel kalkınma|Küresel ve bölgesel örgütler|Ülkeler ve kültür bölgeleri|Jeopolitik konum|Çevre sorunları ve doğal afetler'],
  ['ayt-felsefe', 'AYT', 'Felsefe Grubu', 'soz', 'Felsefe: temel alanlar|Felsefe: İlk Çağ|Felsefe: Orta Çağ|Felsefe: 15-17. yüzyıl|Felsefe: 18-19. yüzyıl|Felsefe: 20. yüzyıl|Mantık: temel kavramlar|Mantık: klasik mantık ve kıyas|Mantık: sembolik mantık|Sosyoloji: doğuşu ve yöntemleri|Sosyoloji: modernleşme ve değişme|Sosyoloji: kültür ve toplumsal yapı|Sosyoloji: tabakalaşma ve hareketlilik|Sosyoloji: toplumsal kurumlar|Psikoloji: konusu ve yöntemleri|Psikoloji: gelişim dönemleri|Psikoloji: zekâ ve kişilik|Psikoloji: öğrenme ve bellek|Psikoloji: stres|Psikoloji: sosyal davranış'],
  ['ayt-din', 'AYT', 'Din Kültürü', 'soz', 'Bilgi, inanç ve ibadet|Ahlak ve değerler|Dünya ve ahiret|Kur\'an\'a göre Hz. Muhammed|Kur\'an\'da temel kavramlar|İnançla ilgili meseleler|İslam ve bilim|Anadolu\'da İslam|Tasavvufi yorumlar|Güncel dinî meseleler|Diğer dinler'],
  // YDT başlıkları konu değil soru türü. Belge dilleri sınıf temalarına göre anlatır, soru türü yazmaz: doğrulanmadı.
  ['ydt-dil', 'YDT', 'Yabancı Dil', 'dil', 'Kelime bilgisi|Dil bilgisi|Boşluk doldurma (cloze)|Cümle tamamlama|Çeviri|Okuma parçası|Diyalog tamamlama|Anlamca yakın cümle|Paragraf tamamlama|Duruma uygun ifade|Anlam bütünlüğünü bozan cümle'],
];

const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export function kisalt(ad) {
  return ad.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => HARF[c])
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const DERSLER = HAM.map(([id, oturum, ad, alanlar, konular]) => ({
  id, oturum, ad,
  tur: id.split('-')[1], // rozet rengi ve simgesi
  dogrulandi: oturum !== 'YDT',
  tamAd: oturum === 'YDT' ? ad : `${oturum} ${ad}`,
  alanlar: alanlar ? alanlar.split(' ') : ALANLAR.map((a) => a.id),
  konular: [...konular.split('|'), 'Diğer'].map((k) => ({ id: `${id}/${kisalt(k)}`, ad: k })),
}));

export const TASINANLAR = { 'tyt-turkce/fiiller-ek-fiil-fiilimsi': 'tyt-turkce/fiiller-ve-fiilimsiler' };
/** 2027 belgesinde karşılığı olmayan başlıklar: yeni soruya önerilmez, eski kayıtta adı görünür. */
const ESKILER = {
  'tyt-turkce/ses-bilgisi': 'Ses bilgisi', 'tyt-turkce/sozcukte-yapi': 'Sözcükte yapı', 'tyt-turkce/fiilde-cati': 'Fiilde çatı',
  'tyt-din/kur-an-vahiy-ve-akil': 'Kur\'an, vahiy ve akıl',
};

const dersHarita = new Map(DERSLER.map((d) => [d.id, d]));
const konuHarita = new Map(DERSLER.flatMap((d) => d.konular.map((k) => [k.id, k])));

export const alanDersleri = (alan) => DERSLER.filter((d) => d.alanlar.includes(alan));
export const ders = (id) => dersHarita.get(id) ?? { id, ad: id, tamAd: id, oturum: '', alanlar: [], konular: [], tur: '' };
export const guncelKonu = (id) => TASINANLAR[id] ?? id;
export const konu = (id) => konuHarita.get(guncelKonu(id)) ?? { id, ad: ESKILER[id] ?? String(id).split('/').pop() };
