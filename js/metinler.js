/* =====================================================================
   MASAÜSTÜ KAOSU – METİNLER
   ---------------------------------------------------------------------
   Oyundaki BÜTÜN yazılar burada. Bir yazıyı değiştirmek için sadece
   tırnak içindeki kısmı değiştir. Kodlara dokunmana gerek yok.
   {sayi}, {sure} gibi süslü parantezli yerler oyun tarafından doldurulur;
   onları silme.
   ===================================================================== */
window.Oyun = window.Oyun || {};

Oyun.METIN = {
  oyunAdi: 'Masaüstü Kaosu',
  altBaslik: 'Kutuyu çiz, çöpe fırlat!',

  /* ---- Ana menü ---- */
  menuSerbest: 'Serbest Mod',
  menuSerbestAciklama: 'Rahatla. Sınır yok, acele yok.',
  menuIpucu: 'Masaüstünde boş bir yere bas, sürükle, bırak.',

  /* ---- Serbest Mod ayar paneli ---- */
  serbestBaslik: 'Serbest Mod',
  serbestKlasorSayisi: 'Klasör sayısı',
  serbestSonsuz: 'Sonsuz mod',
  serbestSonsuzAciklama: 'Attığın her klasörün yerine yenisi gelir. Oyun hiç bitmez.',
  serbestCarpisma: 'Birbirine çarpsınlar',
  serbestCarpismaAciklama: 'Simgeler kenarlardan olduğu gibi birbirlerinden de seker. (Çok kalabalıkta kendiliğinden kapanır.)',
  serbestHiz: 'Yüzme hızı',
  hizDurgun: 'Durgun',
  hizSakin: 'Sakin',
  hizHareketli: 'Hareketli',
  basla: 'Başla',
  kapat: 'Kapat',

  /* ---- Görev çubuğu ---- */
  gcMenu: 'Menü',
  gcKalan: 'Kalan',
  gcToplam: 'Toplam atılan',
  gcTumZamanlar: 'Tüm zamanlar: {sayi}',
  gcSesAc: 'Sesi aç',
  gcSesKapat: 'Sesi kapat',
  gcDuraklat: 'Duraklat (Esc)',

  /* ---- Çöp kutusu ---- */
  copBosalt: 'Boşalt',
  copBosaltUzun: 'Çöpü Boşalt',
  copBosaltKisayol: 'E',
  copBosaltiliyor: 'Boşaltılıyor…',

  /* ---- Duraklatma ---- */
  duraklatBaslik: 'Duraklatıldı',
  duraklatAlt: 'Masaüstü seni bekliyor, acele yok.',
  devam: 'Devam et',
  yenidenBasla: 'Baştan başla',
  anaMenu: 'Ana menü',

  /* ---- Bitiş şovu ---- */
  bitisBaslik: 'MASAÜSTÜ TERTEMİZ!',
  bitisTekVurus: 'Tek vuruşta temizlik!',
  bitisSure: 'Süre',
  bitisEnBuyukKombo: 'En büyük kombo',
  bitisKutuSayisi: 'Çizilen kutu',
  bitisKlasor: 'Atılan klasör',
  bitisRekor: 'En iyi süre',
  bitisYeniRekor: 'YENİ REKOR!',
  tekrar: 'Tekrar',

  /* ---- Sonsuz mod dönüm noktaları ---- */
  donumBaslik: '{sayi} klasör!',
  donumAltlar: [
    'Masaüstü sana minnettar.',
    'Çöp kutusu bile şaşırdı.',
    'Durdurulamıyorsun!',
    'Bu bir rekor olabilir.',
    'Klasörler senden korkuyor.',
    'Efsane yolunda!',
  ],

  /* ---- Kombo yazıları (küçük, orta, büyük, dev) ---- */
  komboSozleri: [
    ['Güzel!', 'Hop!', 'Tamam!', 'Şık!'],
    ['Harika!', 'Süper!', 'Vay!', 'Temiz iş!'],
    ['Muhteşem!', 'İnanılmaz!', 'Süpürdün!', 'Bomba!'],
    ['EFSANE!', 'DEVASA!', 'KAOS KRALI!', 'AMAN TANRIM!'],
  ],
  komboEtiket: 'KOMBO',

  /* ---- Ayarlar ---- */
  menuAyarlar: 'Ayarlar',
  ayarlarBaslik: 'Ayarlar',
  ayarSesBolum: 'Ses',
  ayarTumSes: 'Sesler açık',
  ayarEfektSes: 'Efekt sesleri',
  ayarMuzik: 'Müzik',
  ayarMuzikSes: 'Müzik düzeyi',
  ayarGorselBolum: 'Görüntü',
  ayarSarsinti: 'Ekran sarsıntısı',
  ayarSarsintiAciklama: 'Büyük kombolarda ekran hafifçe sallanır.',
  ayarAzHareket: 'Azaltılmış hareket ve parlama',
  ayarAzHareketAciklama: 'Daha az parçacık, sarsıntı ve parıltı. Gözü yoranlar için.',
  ayarDene: 'Dene',
  geri: 'Geri',

  /* ---- Kayıt ---- */
  kayitBozuk: 'Kayıt dosyan okunamadı, o yüzden temiz bir sayfa açtık. Eski kayıt silinmedi, yedek olarak saklanıyor.',
  kayitYok: 'Tarayıcın kayıt yapmaya izin vermiyor. Oyun yine oynanır ama ilerleme saklanmaz.',
  tamam: 'Tamam',
};

/* =====================================================================
   DOSYA İSİM HAVUZU
   Masaüstünde yüzen simgelerin isimleri. Dosyanın sonundaki uzantı
   (.docx, .mp4 ...) simgenin resmini belirler. Uzantısı olmayanlar klasördür.
   İstediğin kadar isim ekleyebilirsin.
   ===================================================================== */
Oyun.METIN.dosyaAdlari = [
  // --- Klasörler ---
  'yeni klasör', 'yeni klasör (2)', 'yeni klasör (37)', 'Yeni Klasör (128)', 'yeni yeni klasör',
  'eski şeyler', 'eski şeyler (2)', 'ÖNEMLİ DEĞİL', 'karışık', 'sonra bakarım', 'bakmayı unutma',
  'masaüstü yedek', 'masaüstü yedek (3)', 'fotolar 2019', 'belgeler(1)', 'oyunlar', 'silme!!',
  'geçen yıl', 'proje_final', 'proje_final_v2', 'çöp', 'rastgele', 'kopya - kopya',
  'dosyalar', 'asdasd', 'klasör', 'boş klasör', 'ödevler eski', 'tatil', 'mimler',
  'duvar kağıtları', 'indirilenler eski', 'ne bu', 'toplanacak', 'sil bunu',
  // --- Belgeler ---
  'ödev_son_son_GERÇEKSON.docx', 'ödev_son.docx', 'ödev_son (1).docx', 'rapor_SON.docx',
  'şiir taslağı.docx', 'dilekçe.docx', 'özgeçmiş_yeni.docx', 'kompozisyon_taslak.docx',
  'proje ödevi (kopya).docx', 'deneme yazısı.docx',
  // --- Yazı dosyaları ---
  'adsız.txt', 'adsız (2).txt', 'adsız (14).txt', 'notlar.txt', 'yapılacaklar.txt',
  'yapılacaklar_eski.txt', 'alışveriş listesi.txt', 'oku_beni.txt', 'deneme.txt',
  'asdfgh.txt', 'fikirler.txt', 'şaka listesi.txt',
  // --- Resimler ---
  'ekran görüntüsü (52).png', 'ekran görüntüsü (53).png', 'IMG_20190412.jpg', 'kedi.jpg',
  'kedi (2).jpg', 'komik.png', 'profil_foto_final.jpg', 'manzara.jpg', 'bulanık_foto.jpg',
  'selfie_kötü.jpg', 'çizim.png', 'duvar kağıdı.png', 'köpek_uyuyor.jpg',
  // --- Videolar ---
  'kedi_videosu_99.mp4', 'video (3).mp4', 'doğum günü.mp4', 'izlenmedi.mp4',
  'komik video.mp4', 'ekran kaydı.mp4', 'kaykay_düşüş.mp4',
  // --- Müzik ---
  'şarkı.mp3', 'zil sesi.mp3', 'yeni şarkı (1).mp3', 'kayıt_001.mp3', 'ders kaydı.mp3',
  'kuş sesleri.mp3',
  // --- Programlar ---
  'indir (4).exe', 'kurulum.exe', 'kurulum (2).exe', 'güncelleme.exe',
  'program_final.exe', 'tıkla_bana.exe',
  // --- Sıkıştırılmış ---
  'arşiv.zip', 'yedek.zip', 'dosyalar (2).zip', 'yeni sıkıştırılmış.zip', 'indir.zip',
  // --- Sunum ---
  'sunum_eski.pptx', 'grup_sunumu_v3.pptx', 'sunum (kopya).pptx',
  // --- Tablo ---
  'bütçe.xlsx', 'not ortalaması.xlsx', 'liste.xlsx', 'harçlık hesabı.xlsx',
];
