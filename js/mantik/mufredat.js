// YKS 2028 konu listesi. Tek yer burası: konu, sınıf, oturum ya da sınav tarihi değişirse yalnız bu dosya değişir.
//
// Kaynak: Türkiye Yüzyılı Maarif Modeli ortaöğretim programları (9-12), ünite ve içerik çerçevesi başlıkları.
// tymm.meb.gov.tr/ogretim-programlari ve mufredat.meb.gov.tr, 26 Aralık 2026'da okundu.
// 2028 öğrencisi bu programlardan sorumlu: meb.gov.tr haberi, 15 Aralık 2025 (KAYNAK.haber).
//
// GEÇİCİ: hangi konunun TYT, hangisinin AYT olduğu 2028 için açıklanmadı. Buradaki dağılım bizim:
//   TYT = 9 ve 10. sınıf konuları + bugünkü TYT'de olup programda süren konular,
//   AYT = 11 ve 12. sınıf konuları + bugünkü AYT'de olup programda süren konular.
// ÖSYM açıklayınca OTURUM_KESIN true olur ve satırlar düzeltilir.
//
// Konu kimliği addan üretilir: bir adı değiştirirsen TASINANLAR'a eski kimliği ekle.
export const KAYNAK = {
  yil: 2028,
  kontrol: '2026-12-26',
  program: 'https://tymm.meb.gov.tr/ogretim-programlari',
  haber: 'https://www.meb.gov.tr/yks-ve-lgsde-yeni-mufredata-uyumlu-soru-modeli-2028de-hayata-gececek/haber/39265/tr',
};
export const OTURUM_KESIN = false;

/**
 * İlk oturum (TYT). ÖSYM 2028 takvimini açıklamadı (osym.gov.tr sınav takvimi, 26 Aralık 2026'da bakıldı).
 * gun yalnız iç hesap için tahmin: haziranın üçüncü cumartesisi. kesin false iken ekranda gün yazmaz.
 */
export const SINAV = { gun: '2028-06-17', ay: 'Haziran 2028', kesin: false };

export const ALANLAR = [
  { id: 'say', ad: 'Sayısal', aciklama: 'Matematik ve fen' },
  { id: 'ea', ad: 'Eşit ağırlık', aciklama: 'Matematik, edebiyat, tarih, coğrafya' },
  { id: 'soz', ad: 'Sözel', aciklama: 'Edebiyat ve sosyal bilimler' },
  { id: 'dil', ad: 'Dil', aciklama: 'TYT ve yabancı dil' },
];

// [ders, oturum, ad, alanlar, [[sınıf, ünite, 'konu|konu'], ...]]. Sınıf 0: programda bu başlıkla yer almıyor.
const HAM = [
  ['tyt-turkce', 'TYT', 'Türkçe', null, [
    [0, '', 'Sözcükte anlam|Cümlede anlam|Paragraf|Anlatım biçimleri ve düşünceyi geliştirme|Yazım kuralları|Noktalama işaretleri|İsim, sıfat, zamir, zarf|İsim ve sıfat tamlamaları|Edat, bağlaç, ünlem|Fiiller ve fiilimsiler|Cümlenin ögeleri|Cümle türleri|Anlatım bozuklukları'],
  ]],
  ['tyt-matematik', 'TYT', 'Matematik', null, [
    [9, 'Sayılar', 'Üslü ve köklü gösterimler|Gerçek sayı aralıkları ve kümeler|Sayı kümeleri ve işlem özellikleri'],
    [9, 'Nicelikler ve Değişimler', 'Doğrusal fonksiyonlar|Mutlak değer|Doğrusal denklem ve eşitsizlik problemleri'],
    [9, 'Algoritma ve Bilişim', 'Algoritma problemleri|Mantık bağlaçları ve niceleyiciler'],
    [9, 'İstatistiksel Araştırma Süreci', 'Tek değişkenli veri dağılımları'],
    [9, 'Veriden Olasılığa', 'Deneysel ve teorik olasılık'],
    [10, 'İstatistiksel Araştırma Süreci', 'İki kategorik değişkenli veriler'],
    [10, 'Sayılar', 'Asal çarpanlar ve bölenler|EBOB ve EKOK|Bölünebilme'],
    [10, 'Nicelikler ve Değişimler', 'Fonksiyonlar|Karesel fonksiyonlar|Karekök ve rasyonel fonksiyonlar|Ters fonksiyon|Fonksiyonlarla denklem ve eşitsizlik problemleri'],
    [10, 'Sayma, Algoritma ve Bilişim', 'Sayma stratejileri|İşlemlerin algoritması'],
    [10, 'Veriden Olasılığa', 'Koşullu olasılık ve Bayes teoremi'],
    [12, 'Nicelikler ve Değişimler', 'Polinomlar'],
  ]],
  ['tyt-geometri', 'TYT', 'Geometri', null, [
    [9, 'Geometrik Şekiller', 'Üçgende açı ve kenar özellikleri'],
    [9, 'Eşlik ve Benzerlik', 'Geometrik dönüşümler|Üçgende eşlik ve benzerlik|Tales, Öklid ve Pisagor teoremleri'],
    [10, 'Geometrik Şekiller', 'Dik üçgende trigonometrik oranlar|Üçgende yardımcı elemanlar|Üçgende alan|Sinüs ve kosinüs teoremleri'],
    [10, 'Analitik İnceleme', 'Nokta ve doğrunun analitiği'],
    [11, 'Geometrik Şekiller', 'Dörtgenler ve özel dörtgenler|Çokgenler'],
    [12, 'Geometrik Şekiller', 'Çember ve daire'],
    [12, 'Geometrik Cisimler', 'Geometrik cisimler'],
  ]],
  ['tyt-fizik', 'TYT', 'Fizik', null, [
    [9, 'Fizik Bilimi ve Kariyer Keşfi', 'Fizik bilimi ve alt dalları'],
    [9, 'Kuvvet ve Hareket', 'Nicelikler ve vektörler|Doğadaki temel kuvvetler|Hareket türleri'],
    [9, 'Akışkanlar', 'Basınç ve kaldırma kuvveti|Bernoulli ilkesi'],
    [9, 'Enerji', 'İç enerji, ısı ve sıcaklık|Hâl değişimi ve ısıl denge|Isı aktarımı'],
    [10, 'Kuvvet ve Hareket', 'Sabit hızlı ve sabit ivmeli hareket'],
    [10, 'Enerji', 'İş, enerji ve güç|Mekanik enerji ve enerji kaynakları'],
    [10, 'Elektrik', 'Elektrik akımı ve devreler|Elektrik güvenliği ve topraklama'],
    [10, 'Dalgalar', 'Dalgalar|Rezonans ve deprem'],
    [11, 'Elektrik ve Manyetizma', 'Manyetizma'],
    [11, 'Optik', 'Optik'],
  ]],
  ['tyt-kimya', 'TYT', 'Kimya', null, [
    [9, 'Etkileşim', 'Kimya bilimi|Atom ve periyodik tablo'],
    [9, 'Çeşitlilik', 'Metalik, iyonik ve kovalent bağ|Lewis yapısı ve molekül polarlığı|Bileşiklerin adlandırılması|Moleküller arası etkileşimler|Katılar ve sıvılar'],
    [9, 'Sürdürülebilirlik', 'Nanoparçacıklar ve çevre'],
    [10, 'Etkileşim', 'Kimyasal tepkimeler|Mol kavramı ve kimyasal hesaplamalar|Gazlar'],
    [10, 'Çeşitlilik', 'Çözünme ve çözünürlük|Çözeltiler ve derişim|Koligatif özellikler'],
    [10, 'Sürdürülebilirlik', 'Yeşil kimya ve sürdürülebilirlik'],
  ]],
  ['tyt-biyoloji', 'TYT', 'Biyoloji', null, [
    [9, 'Yaşam', 'Biyoloji bilimi ve bilimsel araştırma|Canlıların ortak özellikleri|Temel bileşenler'],
    [9, 'Organizasyon', 'Hücre ve organeller|Hücre zarından madde geçişleri|Canlıların sınıflandırılması|Biyoçeşitlilik'],
    [10, 'Enerji', 'Fotosentez ve kemosentez|Sindirim, emilim ve taşınma|Hücresel solunum ve fermantasyon'],
    [10, 'Ekoloji', 'Ekosistemler|Ekolojik sürdürülebilirlik'],
    [12, 'Üreme', 'Hücre bölünmeleri|Eşeyli ve eşeysiz üreme'],
    [12, 'Gen', 'Kalıtım'],
  ]],
  ['tyt-tarih', 'TYT', 'Tarih', null, [
    [9, 'Geçmişin İnşa Sürecinde Tarih', 'Tarih bilimi'],
    [9, 'Eski Çağ Medeniyetleri', 'Eski Çağ medeniyetleri'],
    [9, 'Orta Çağ Medeniyetleri', 'Orta Çağ medeniyetleri'],
    [10, 'Türkistan\'dan Türkiye\'ye', 'Türkistan\'dan Türkiye\'ye (1040-1299)'],
    [10, 'Beylikten Devlete Osmanlı', 'Beylikten devlete Osmanlı (1299-1453)'],
    [10, 'Cihan Devleti Osmanlı', 'Cihan devleti Osmanlı (1453-1683)'],
    [11, 'Değişen Dünyada Osmanlı Devleti', 'Değişen dünyada Osmanlı (1683-1789)'],
    [11, 'Dönüşüm Sürecinde Osmanlı', 'Dönüşüm sürecinde Osmanlı (1789-1908)'],
    [11, 'Savaşlar Sarmalında Osmanlı', 'Savaşlar sarmalında Osmanlı (1908-1918)'],
    [12, 'Modern Türk Devletinin Doğuşu', 'Millî Mücadele|Atatürk Dönemi dış politika'],
    [12, 'Türk İnkılabı ve Atatürkçülük', 'Atatürk ilke ve inkılapları'],
  ]],
  ['tyt-cografya', 'TYT', 'Coğrafya', null, [
    [9, 'Coğrafyanın Doğası', 'Coğrafya bilimi'],
    [9, 'Mekânsal Bilgi Teknolojileri', 'Haritalar|Türkiye\'nin coğrafi konumu'],
    [9, 'Doğal Sistemler ve Süreçler', 'Hava olayları ve iklim'],
    [9, 'Beşerî Sistemler ve Süreçler', 'Nüfus ve göç'],
    [9, 'Afetler ve Sürdürülebilir Çevre', 'Afetler ve çevre'],
    [9, 'Bölgeler, Ülkeler ve Küresel Bağlantılar', 'Bölge ve bölge sınırı'],
    [10, 'Mekânsal Bilgi Teknolojileri', 'CBS ve uzaktan algılama'],
    [10, 'Doğal Sistemler ve Süreçler', 'Tektonik süreçler, aşınım ve birikim'],
    [10, 'Beşerî Sistemler ve Süreçler', 'Yerleşmeler'],
    [10, 'Ekonomik Faaliyetler ve Etkileri', 'Ekonomik faaliyetler'],
    [10, 'Bölgeler, Ülkeler ve Küresel Bağlantılar', 'Türk kültürünün mekânsal özellikleri'],
  ]],
  ['tyt-felsefe', 'TYT', 'Felsefe', null, [
    [10, 'Felsefenin Doğası', 'Felsefenin doğası'],
    [10, 'Felsefe, Mantık ve Argümantasyon', 'Mantık ve argümantasyon'],
    [10, 'Varlık Felsefesi', 'Varlık felsefesi'],
    [10, 'Bilgi Felsefesi', 'Bilgi felsefesi'],
    [10, 'Ahlak Felsefesi', 'Ahlak felsefesi'],
    [10, 'Estetik ve Sanat Felsefesi', 'Estetik ve sanat felsefesi'],
    [10, 'Siyaset Felsefesi', 'Siyaset felsefesi'],
    [10, 'Din Felsefesi', 'Din felsefesi'],
    [10, 'Bilim Felsefesi', 'Bilim felsefesi'],
  ]],
  ['tyt-din', 'TYT', 'Din Kültürü', null, [
    [9, '', 'Allah-insan ilişkisi|İslam\'da inanç esasları|İslam\'da ibadetler|İslam\'da ahlak ilkeleri|Kur\'an\'a göre Hz. Muhammed'],
    [10, '', 'İslam\'da varlık ve bilgi|Allah\'ı tanımak|İslam\'ın evrensel mesajları|Din, çevre ve teknoloji|İslam düşüncesinde itikadi-siyasi ve fıkhi yorumlar'],
    [11, '', 'İnançla ilgili meseleler'],
    [12, '', 'Güncel dinî meseleler'],
  ]],
  ['ayt-matematik', 'AYT', 'Matematik', 'say ea', [
    [10, 'Nicelikler ve Değişimler', 'Fonksiyonlar|Karesel fonksiyonlar'],
    [10, 'Sayma, Algoritma ve Bilişim', 'Sayma stratejileri'],
    [10, 'Veriden Olasılığa', 'Koşullu olasılık ve Bayes teoremi'],
    [11, 'İstatistiksel Araştırma Süreci', 'İki nicel değişkenli veriler'],
    [11, 'Nicelikler ve Değişimler', 'Trigonometrik fonksiyonlar|Üstel ve logaritmik fonksiyonlar|Bileşke ve fonksiyonlarda dört işlem'],
    [12, 'Nicelikler ve Değişimler', 'Diziler|Polinomlar|Polinom ve rasyonel denklem ve eşitsizlikler'],
    [12, 'Değişimin Matematiği', 'Limit ve süreklilik|Türev|Türev uygulamaları'],
    [12, 'Hazır Veriler Üzerinde Çalışma', 'Hazır verilerle çalışma'],
  ]],
  ['ayt-geometri', 'AYT', 'Geometri', 'say ea', [
    [9, 'Eşlik ve Benzerlik', 'Dönüşüm geometrisi|Üçgende eşlik ve benzerlik'],
    [10, 'Geometrik Şekiller', 'Sinüs ve kosinüs teoremleri'],
    [10, 'Analitik İnceleme', 'Nokta ve doğrunun analitiği'],
    [11, 'Geometrik Şekiller', 'Çokgenler ve dörtgenler'],
    [12, 'Geometrik Şekiller', 'Çember ve daire'],
    [12, 'Geometrik Cisimler', 'Geometrik cisimler'],
  ]],
  ['ayt-fizik', 'AYT', 'Fizik', 'say', [
    [9, 'Kuvvet ve Hareket', 'Vektörler'],
    [11, 'Kuvvet ve Hareket', 'Bir ve iki boyutta hareket|Newton\'un hareket yasaları|Sürtünme kuvveti ve limit hız|Çembersel hareket'],
    [11, 'Elektrik ve Manyetizma', 'Elektriksel kuvvet ve alan|Manyetik alan ve kuvvet|Elektromanyetik indüksiyon|Alternatif akım ve transformatörler'],
    [11, 'Optik', 'Aydınlanma ve aynalar|Kırılma, prizmalar ve mercekler'],
    [12, 'Kuvvet ve Hareket', 'Tork, denge ve kütle merkezi|İtme ve momentum|Eylemsizlik momenti ve açısal momentum'],
    [12, 'Enerji', 'Yaylar ve esneklik potansiyel enerjisi|Enerjinin korunumu ve verim'],
    [12, 'Dalgalar', 'Kırınım ve girişim|Elektromanyetik dalgalar'],
    [12, 'Madde ve Doğası', 'Siyah cisim ışıması ve fotoelektrik etki|Yarı iletkenler ve süper iletkenler|Modern atom teorisi ve standart model|Nükleer enerji'],
  ]],
  ['ayt-kimya', 'AYT', 'Kimya', 'say', [
    [9, 'Etkileşim', 'Modern atom teorisi'],
    [10, 'Etkileşim', 'Gazlar'],
    [10, 'Çeşitlilik', 'Sıvı çözeltiler ve derişim|Çözünürlük'],
    [11, 'Etkileşim', 'Tepkimelerde enerji|Tepkimelerde hız'],
    [11, 'Çeşitlilik', 'Kimyasal denge|Asit-baz dengesi|Çözünürlük dengesi'],
    [11, 'Sürdürülebilirlik', 'Nanoteknoloji ve sürdürülebilirlik'],
    [12, 'Etkileşim', 'Redoks tepkimeleri|Elektrokimyasal hücreler ve elektroliz'],
    [12, 'Çeşitlilik', 'Organik kimyaya giriş|Hidrokarbonlar|Fonksiyonel gruplu organik bileşikler'],
    [12, 'Sürdürülebilirlik', 'Nanobilim, yeşil kimya ve sürdürülebilirlik'],
  ]],
  ['ayt-biyoloji', 'AYT', 'Biyoloji', 'say', [
    [10, 'Enerji', 'Fotosentez ve kemosentez|Hücresel solunum|Sindirim sistemi'],
    [10, 'Ekoloji', 'Komünite ve popülasyon ekolojisi'],
    [11, 'Tepki', 'Bitkilerde hormonlar ve tepki|Sinir sistemi|Duyu organları|Destek ve hareket sistemi|Bağışıklık'],
    [11, 'Homeostazi', 'Homeostazi ve geri bildirim|Endokrin sistem|Dolaşım sistemi|Solunum sistemi|Boşaltım sistemi'],
    [12, 'Üreme', 'Hücre bölünmeleri|Üreme sistemi ve embriyonik gelişim|Bitkilerde eşeyli üreme'],
    [12, 'Gen', 'Nükleik asitler|Gen ifadesi|Kalıtım|Biyoteknoloji'],
  ]],
  ['ayt-edebiyat', 'AYT', 'Edebiyat', 'ea soz', [
    [0, '', 'Sözcük, cümle ve paragrafta anlam|Güzel sanatlar ve edebiyat|Edebî metinlerin özellikleri|Şiir bilgisi ve edebî sanatlar|İslamiyet öncesi Türk edebiyatı|Geçiş dönemi|Halk edebiyatı|Divan edebiyatı|Tanzimat edebiyatı|Servetifünun ve Fecriati|Millî Edebiyat|Cumhuriyet Dönemi|Hikâye, roman ve tiyatro|Masal, fabl, destan ve efsane|Öğretici metinler|Edebî akımlar|Sanatçılar ve eserleri'],
  ]],
  ['ayt-tarih', 'AYT', 'Tarih', 'ea soz', [
    [9, 'Geçmişin İnşa Sürecinde Tarih', 'Tarih bilimi'],
    [9, 'Eski Çağ Medeniyetleri', 'Eski Çağ medeniyetleri'],
    [9, 'Orta Çağ Medeniyetleri', 'Orta Çağ medeniyetleri'],
    [10, 'Türkistan\'dan Türkiye\'ye', 'Türkistan\'dan Türkiye\'ye (1040-1299)'],
    [10, 'Beylikten Devlete Osmanlı', 'Beylikten devlete Osmanlı (1299-1453)'],
    [10, 'Cihan Devleti Osmanlı', 'Cihan devleti Osmanlı (1453-1683)'],
    [11, 'Değişen Dünyada Osmanlı Devleti', 'Değişen dünyada Osmanlı (1683-1789)'],
    [11, 'Dönüşüm Sürecinde Osmanlı', 'Dönüşüm sürecinde Osmanlı (1789-1908)'],
    [11, 'Savaşlar Sarmalında Osmanlı', 'Savaşlar sarmalında Osmanlı (1908-1918)'],
    [12, 'Modern Türk Devletinin Doğuşu', 'Millî Mücadele|Atatürk Dönemi iç ve dış siyaset'],
    [12, 'Türk İnkılabı ve Atatürkçülük', 'Atatürkçülük ve Türk inkılabı'],
    [12, 'II. Dünya Savaşı\'ndan Küreselleşme Sürecine Türkiye', 'İkinci Dünya Savaşı|Soğuk Savaş\'tan küreselleşmeye Türkiye'],
  ]],
  ['ayt-cografya', 'AYT', 'Coğrafya', 'ea soz', [
    [11, 'Mekânsal Bilgi Teknolojileri', 'Web tabanlı CBS uygulamaları'],
    [11, 'Doğal Sistemler ve Süreçler', 'Su kaynakları'],
    [11, 'Beşerî Sistemler ve Süreçler', 'Yerleşmelerin organizasyonu ve etki alanları'],
    [11, 'Ekonomik Faaliyetler ve Etkileri', 'Tarım ve gıda güvencesi|Madenler ve enerji kaynakları|Sanayileşme'],
    [11, 'Afetler ve Sürdürülebilir Çevre', 'Küresel iklim değişikliği'],
    [11, 'Bölgeler, Ülkeler ve Küresel Bağlantılar', 'Türkiye\'nin kültürel hinterlandı'],
    [12, 'Doğal Sistemler ve Süreçler', 'Toprak ve bitki türleri'],
    [12, 'Beşerî Sistemler ve Süreçler', 'Kültür ve mekân'],
    [12, 'Ekonomik Faaliyetler ve Etkileri', 'Ulaşım, ticaret ve turizm'],
    [12, 'Afetler ve Sürdürülebilir Çevre', 'Çevre politikaları ve ortak miras'],
    [12, 'Bölgeler, Ülkeler ve Küresel Bağlantılar', 'Uluslararası birliktelik ve anlaşmazlıklar|Örnek ülkeler'],
  ]],
  ['ayt-felsefe', 'AYT', 'Felsefe Grubu', 'soz', [
    [10, 'Felsefe', 'Felsefe: temel alanlar'],
    [11, 'Felsefe', 'Felsefe: çevre sorunları|Felsefe: teknoloji ve hayat|Felsefe: akıl ve inanç|Felsefe: edebiyat|Felsefe: hayatın anlamı|Felsefe: hukuk'],
    [0, 'Mantık', 'Mantık: mantığın doğası|Mantık: Aristotelesçi mantık|Mantık: sembolik mantık|Mantık: mantık çeşitleri ve uygulamaları'],
    [0, 'Sosyoloji', 'Sosyoloji: doğuşu ve yöntemleri|Sosyoloji: Türkiye\'de modernleşme|Sosyoloji: kültür ve toplumsal yapı|Sosyoloji: toplumsal kurumlar|Sosyoloji: güncel meseleler'],
    [0, 'Psikoloji', 'Psikoloji: konusu ve yöntemleri|Psikoloji: gelişimi anlamak|Psikoloji: öğrenme|Psikoloji: bireysel ve sosyal uyum'],
  ]],
  ['ayt-din', 'AYT', 'Din Kültürü', 'soz', [
    [11, '', 'Kader, irade ve sorumluluk|Din, felsefe, bilim ve sanat|İslam medeniyeti ve gönül coğrafyamız|İnançla ilgili meseleler|Yahudilik ve Hristiyanlık'],
    [12, '', 'Kur\'an-ı Kerim|Din ve aile|Güncel dinî meseleler|Tasavvufi yorumlar|Hint ve Çin dinleri'],
  ]],
  ['ydt-dil', 'YDT', 'Yabancı Dil', 'dil', [
    [0, '', 'Kelime bilgisi|Dil bilgisi|Boşluk doldurma (cloze)|Cümle tamamlama|Çeviri|Okuma parçası|Diyalog tamamlama|Anlamca yakın cümle|Paragraf tamamlama|Duruma uygun ifade|Anlam bütünlüğünü bozan cümle'],
  ]],
  // YDT başlıkları konu değil soru türü.
];

const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
export function kisalt(ad) {
  return ad.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => HARF[c])
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// Program Türkçe ve edebiyatı konu başlığıyla değil temayla ve beceriyle yazar, YDT listesi de soru türüdür:
// bu üç derste başlıklar resmî programla eşlenemedi.
const DOGRULANMAYAN = ['tyt-turkce', 'ayt-edebiyat', 'ydt-dil'];

export const DERSLER = HAM.map(([id, oturum, ad, alanlar, uniteler]) => ({
  id, oturum, ad,
  tur: id.split('-')[1], // rozet rengi ve simgesi
  dogrulandi: !DOGRULANMAYAN.includes(id),
  tamAd: oturum === 'YDT' ? ad : `${oturum} ${ad}`,
  alanlar: alanlar ? alanlar.split(' ') : ALANLAR.map((a) => a.id),
  konular: [...uniteler.flatMap(([sinif, unite, konular]) => konular.split('|').map((k) => ({
    id: `${id}/${kisalt(k)}`, ad: k, sinif, grup: [sinif && `${sinif}. sınıf`, unite].filter(Boolean).join(', '),
  }))), { id: `${id}/diger`, ad: 'Diğer', sinif: 0, grup: '' }],
}));

/**
 * Eski konu kimliği → yeni kimlik. Yalnız eski başlığın tamamı yeni başlığın içinde kalıyorsa yazılır.
 * Kayıtlar değiştirilmez, eşleme okurken yapılır: geri dönüş her zaman mümkün.
 */
const ESLEME = {
  'tyt-matematik': {
    'bolme-ve-bolunebilme': 'bolunebilme',
    'uslu-ifadeler': 'uslu-ve-koklu-gosterimler',
    'koklu-ifadeler': 'uslu-ve-koklu-gosterimler',
    'mantik': 'mantik-baglaclari-ve-niceleyiciler',
  },
  'tyt-geometri': {
    'aciortay-ve-kenarortay': 'ucgende-yardimci-elemanlar',
    'aci-kenar-iliskileri': 'ucgende-aci-ve-kenar-ozellikleri',
    'analitik-geometri': 'nokta-ve-dogrunun-analitigi',
    'kati-cisimler': 'geometrik-cisimler',
  },
  'tyt-fizik': {
    'fizik-bilimine-giris': 'fizik-bilimi-ve-alt-dallari',
    'is-guc-ve-enerji': 'is-enerji-ve-guc',
  },
  'tyt-kimya': {
    'atom-ve-periyodik-sistem': 'atom-ve-periyodik-tablo',
  },
  'tyt-biyoloji': {
    'temel-bilesikler': 'temel-bilesenler',
    'ekosistem-ekolojisi': 'ekosistemler',
  },
  'tyt-tarih': {
    'tarih-bilimi-ve-zaman': 'tarih-bilimi',
    'ilk-cag-uygarliklari': 'eski-cag-medeniyetleri',
    'orta-cag-da-dunya': 'orta-cag-medeniyetleri',
    'selcuklu-turkiyesi': 'turkistan-dan-turkiye-ye-1040-1299',
    '20-yuzyil-basinda-osmanli': 'savaslar-sarmalinda-osmanli-1908-1918',
    'birinci-dunya-savasi': 'savaslar-sarmalinda-osmanli-1908-1918',
  },
  'tyt-cografya': {
    'atmosfer-ve-iklim': 'hava-olaylari-ve-iklim',
    'sicaklik-basinc-ruzgar-ve-yagis': 'hava-olaylari-ve-iklim',
    'ic-ve-dis-kuvvetler': 'tektonik-surecler-asinim-ve-birikim',
    'dogal-afetler-ve-cevre': 'afetler-ve-cevre',
  },
  'tyt-felsefe': {
    'felsefenin-konusu-ve-ozellikleri': 'felsefenin-dogasi',
    'felsefi-dusunme-ve-akil-yurutme': 'mantik-ve-argumantasyon',
    'sanat-felsefesi': 'estetik-ve-sanat-felsefesi',
  },
  'tyt-din': {
    'islam-da-ibadet': 'islam-da-ibadetler',
    'ahlak-ve-degerler': 'islam-da-ahlak-ilkeleri',
    'hz-muhammed-in-hayati-ve-ornekligi': 'kur-an-a-gore-hz-muhammed',
  },
  'ayt-matematik': {
    'fonksiyonlar-ve-uygulamalari': 'fonksiyonlar',
    'parabol': 'karesel-fonksiyonlar',
    'permutasyon-ve-kombinasyon': 'sayma-stratejileri',
  },
  'ayt-geometri': {
    'dogrunun-analitigi': 'nokta-ve-dogrunun-analitigi',
    'uzay-geometri-ve-kati-cisimler': 'geometrik-cisimler',
  },
  'ayt-fizik': {
    'itme-ve-cizgisel-momentum': 'itme-ve-momentum',
    'acisal-momentum': 'eylemsizlik-momenti-ve-acisal-momentum',
  },
  'ayt-kimya': {
    'karbon-kimyasina-giris': 'organik-kimyaya-giris',
  },
  'ayt-biyoloji': {
    'uriner-sistem': 'bosaltim-sistemi',
    'genetik-sifre-ve-protein-sentezi': 'gen-ifadesi',
    'genetik-muhendisligi-ve-biyoteknoloji': 'biyoteknoloji',
  },
  'ayt-tarih': {
    'orta-cag-da-dunya': 'orta-cag-medeniyetleri',
    'selcuklu-turkiyesi': 'turkistan-dan-turkiye-ye-1040-1299',
    'degisen-dunya-dengelerinde-osmanli': 'degisen-dunyada-osmanli-1683-1789',
  },
  'ayt-cografya': {
    'kuresel-ve-bolgesel-orgutler': 'uluslararasi-birliktelik-ve-anlasmazliklar',
  },
  'ayt-felsefe': {
    'mantik-temel-kavramlar': 'mantik-mantigin-dogasi',
    'mantik-klasik-mantik-ve-kiyas': 'mantik-aristotelesci-mantik',
    'sosyoloji-tabakalasma-ve-hareketlilik': 'sosyoloji-kultur-ve-toplumsal-yapi',
    'psikoloji-gelisim-donemleri': 'psikoloji-gelisimi-anlamak',
    'psikoloji-zeka-ve-kisilik': 'psikoloji-gelisimi-anlamak',
    'psikoloji-sosyal-davranis': 'psikoloji-bireysel-ve-sosyal-uyum',
  },
  'tyt-turkce': {
    'fiiller-ek-fiil-fiilimsi': 'fiiller-ve-fiilimsiler',
  },
};
export const TASINANLAR = Object.fromEntries(Object.entries(ESLEME).flatMap(([d, o]) => Object.entries(o).map(([e, y]) => [`${d}/${e}`, `${d}/${y}`])));

/** 2028 programında birebir karşılığı olmayan başlıklar: yeni soruya önerilmez, eski kayıtta adıyla durur. */
const ESKI_ADLAR = {
  'tyt-matematik': 'Temel kavramlar ve sayı basamakları|Rasyonel sayılar|Basit eşitsizlikler|Çarpanlara ayırma|Oran ve orantı|Denklem çözme|Sayı ve kesir problemleri|Yaş problemleri|Hareket problemleri|Yüzde, kâr ve zarar problemleri|Karışım problemleri|İşçi problemleri|Kümeler ve Kartezyen çarpım|İkinci dereceden denklemler|Sayma ve olasılık|Veri ve istatistik',
  'tyt-geometri': 'Doğruda ve üçgende açılar|Dik ve özel üçgenler',
  'tyt-fizik': 'Madde ve özellikleri|Hareket ve kuvvet|Isı, sıcaklık ve genleşme|Elektrostatik',
  'tyt-kimya': 'Kimyasal türler arası etkileşimler|Maddenin hâlleri|Doğa ve kimya|Kimyanın temel kanunları|Karışımlar|Asitler, bazlar ve tuzlar|Günlük hayatta kimya',
  'tyt-biyoloji': 'Güncel çevre sorunları|Doğal kaynaklar ve biyolojik çeşitlilik',
  'tyt-tarih': 'İlk ve Orta Çağlarda Türk dünyası|İslam medeniyeti ve Türk-İslam devletleri|Osmanlı: kuruluş ve gelişme|Osmanlı kültür ve medeniyeti|Avrupa\'daki siyasi ve toplumsal gelişmeler|Osmanlı\'da değişim ve modernleşme',
  'tyt-cografya': 'Doğa ve insan|Dünya\'nın şekli ve hareketleri|Coğrafi konum ve harita bilgisi|Su, toprak ve bitki örtüsü|Türkiye\'nin yer şekilleri|Nüfus, göç ve yerleşme|Bölgeler ve ulaşım',
  'tyt-din': 'Bilgi ve inanç|Din ve İslam|Din ve hayat|Kur\'an\'da bazı kavramlar|Dünya ve ahiret|İslam düşüncesinde yorumlar|İslam, bilim ve medeniyet|Anadolu\'da İslam ve tasavvuf|Diğer dinler|Kur\'an, vahiy ve akıl',
  'ayt-matematik': 'Temel kavramlar|Kümeler ve mantık|Denklem ve eşitsizlikler|İkinci dereceden denklemler ve karmaşık sayılar|Denklem ve eşitsizlik sistemleri|Binom açılımı|Olasılık|Trigonometri|İntegral',
  'ayt-geometri': 'Üçgende açı, uzunluk ve alan|Çemberin analitiği',
  'ayt-fizik': 'Bağıl hareket|Enerji ve hareket|Basit makineler|Elektriksel potansiyel|Sığa ve sığaçlar|Dönme ve yuvarlanma|Kütle çekimi ve Kepler|Basit harmonik hareket|Dalga mekaniği|Atom fiziği ve radyoaktivite|Modern fizik|Modern fiziğin uygulamaları',
  'ayt-kimya': 'Kimya ve elektrik|Enerji kaynakları ve bilimsel gelişmeler',
  'ayt-biyoloji': 'Sinir ve endokrin sistem|Dolaşım ve bağışıklık|Bitkilerin yapısı ve madde taşınması|Canlılar ve çevre',
  'ayt-tarih': 'Tarih bilimi ve ilk uygarlıklar|İlk ve Orta Çağlarda Türk dünyası|İslam medeniyetinin doğuşu|İlk Türk-İslam devletleri|Osmanlı: kuruluş ve yükselme|Osmanlı devlet ve toplum yapısı|Değişim çağında Avrupa ve Osmanlı|Devrimler çağında devlet ve toplum|Uluslararası ilişkilerde denge stratejisi|XIX ve XX. yüzyılda sosyoekonomik hayat|20. yüzyıl başında Osmanlı ve dünya|İki savaş arası dönem|İkinci Dünya Savaşı ve sonrası|Çağdaş Türk ve dünya tarihi',
  'ayt-cografya': 'Doğal sistemler ve ekosistemler|Biyoçeşitlilik ve madde döngüleri|Nüfus politikaları ve yerleşme|Şehirlerin fonksiyonları|Ekonomik faaliyetler ve doğal kaynaklar|Türkiye\'nin ekonomik coğrafyası|Tarım, hayvancılık, madencilik ve sanayi|Bölgeler ve bölgesel kalkınma|Ülkeler ve kültür bölgeleri|Jeopolitik konum|Çevre sorunları ve doğal afetler',
  'ayt-felsefe': 'Felsefe: İlk Çağ|Felsefe: Orta Çağ|Felsefe: 15-17. yüzyıl|Felsefe: 18-19. yüzyıl|Felsefe: 20. yüzyıl|Sosyoloji: modernleşme ve değişme|Psikoloji: öğrenme ve bellek|Psikoloji: stres',
  'ayt-din': 'Bilgi, inanç ve ibadet|Ahlak ve değerler|Dünya ve ahiret|Kur\'an\'a göre Hz. Muhammed|Kur\'an\'da temel kavramlar|İslam ve bilim|Anadolu\'da İslam|Diğer dinler',
  'tyt-turkce': 'Ses bilgisi|Sözcükte yapı|Fiilde çatı',
};
const ESKILER = new Map(Object.entries(ESKI_ADLAR).flatMap(([d, l]) => l.split('|').map((ad) => [`${d}/${kisalt(ad)}`, ad])));

const dersHarita = new Map(DERSLER.map((d) => [d.id, d]));
const konuHarita = new Map(DERSLER.flatMap((d) => d.konular.map((k) => [k.id, k])));

export const alanDersleri = (alan) => DERSLER.filter((d) => d.alanlar.includes(alan));
export const ders = (id) => dersHarita.get(id) ?? { id, ad: id, tamAd: id, oturum: '', alanlar: [], konular: [], tur: '' };
export const guncelKonu = (id) => TASINANLAR[id] ?? id;
/** eski: true ise başlık 2028 programında yok (eski müfredat). */
export const konu = (id) => konuHarita.get(guncelKonu(id)) ?? { id, ad: ESKILER.get(id) ?? String(id).split('/').pop(), eski: true };
