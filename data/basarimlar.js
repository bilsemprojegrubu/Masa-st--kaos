/* =====================================================================
   Masaüstü Kaosu – BAŞARIM LİSTESİ
   Her başarım: id, ad, aciklama, nadirlik, gizli, ikon, hedef (varsa).
   Koşulların kontrolü js/basarimlar.js’tedir; burada sadece yazılar var.
   Nadirlik: siradan < nadir < destansi < efsanevi (gizli olanlar "???" görünür).
   KURAL: Hiçbir başarım her gün girmeyi ya da aralıksız uzun oynamayı ödüllendirmez.
   ===================================================================== */
window.Oyun = window.Oyun || {};

Oyun.NADIRLIK = {
  siradan: { ad: 'Sıradan', renk: '#9aa5b8', sekil: 'daire', sira: 0 },
  nadir: { ad: 'Nadir', renk: '#4aa8ff', sekil: 'elmas', sira: 1 },
  destansi: { ad: 'Destansı', renk: '#b36bff', sekil: 'altigen', sira: 2 },
  efsanevi: { ad: 'Efsanevi', renk: '#ffc857', sekil: 'yildiz', sira: 3 },
};

Oyun.BASARIMLAR = [
  /* ---- Serbest Mod ---- */
  { id: 'ilkTemizlik', ad: 'İlk Temizlik', aciklama: 'Serbest Mod’da bir masaüstünü baştan sona temizle.', nadirlik: 'siradan', ikon: '1' },
  { id: 'kombo10', ad: 'Küçük Zincir', aciklama: 'Tek seferde 10 simgeyi art arda çöpe düşür.', nadirlik: 'siradan', ikon: '10', hedef: 10 },
  { id: 'komboUstasi', ad: 'Kombo Ustası', aciklama: 'Tek zincirde 50 simge indir.', nadirlik: 'nadir', ikon: '50', hedef: 50 },
  { id: 'mukemmelYuz', ad: 'Mükemmel Yüz', aciklama: 'Tek kutuyla en az 100 simge yakala.', nadirlik: 'nadir', ikon: '100' },
  { id: 'tekVurusBin', ad: 'Tek Vuruşta Bin', aciklama: 'Tek zincirde 1000 simge indir.', nadirlik: 'destansi', ikon: '1000', hedef: 1000 },
  { id: 'minimalist', ad: 'Minimalist', aciklama: 'Serbest Mod’u tek klasörle başlayıp bitir.', nadirlik: 'nadir', gizli: true, ikon: '1' },
  { id: 'toplam10k', ad: 'On Bin Klasör', aciklama: 'Toplam 10.000 simgeyi çöpe at.', nadirlik: 'nadir', ikon: '10B', hedef: 10000 },
  { id: 'toplam100k', ad: 'Yüz Bin Klasör', aciklama: 'Toplam 100.000 simgeyi çöpe at.', nadirlik: 'destansi', ikon: '100B', hedef: 100000 },
  { id: 'toplam1m', ad: 'Bir Milyon Klasör', aciklama: 'Toplam 1.000.000 simgeyi çöpe at.', nadirlik: 'efsanevi', ikon: '1M', hedef: 1000000 },

  /* ---- Kaos Modu ---- */
  { id: 'ilkBolum', ad: 'İlk Bölüm', aciklama: 'Kaos Modu’nda ilk bölümü bitir.', nadirlik: 'siradan', ikon: 'B1' },
  { id: 'ilkKurtarma', ad: 'Dosya Kurtarıcı', aciklama: 'Çöpe giden önemli bir dosyayı mini oyunla kurtar.', nadirlik: 'siradan', ikon: 'SOS' },
  { id: 'ilkAlisveris', ad: 'İlk Alışveriş', aciklama: 'Gelişim Mağazası’ndan ilk yükseltmeyi al.', nadirlik: 'siradan', ikon: 'GP' },
  { id: 'bolum10', ad: 'Onuncu Bölüm', aciklama: '10. bölümü geç.', nadirlik: 'nadir', ikon: 'B10' },
  { id: 'bolum25', ad: 'Kaos Kahramanı', aciklama: '25. bölümü geç.', nadirlik: 'destansi', ikon: 'B25' },
  { id: 'kilpayi', ad: 'Kılpayı', aciklama: 'Bir bölümü masaüstü neredeyse taşacakken (%92 ve üstü dolulukta) bitir.', nadirlik: 'destansi', ikon: '%92' },
  { id: 'temizEller', ad: 'Temiz Eller', aciklama: '10 bölümü üst üste hiç önemli dosya atmadan bitir.', nadirlik: 'destansi', ikon: '10', hedef: 10 },
  { id: 'herSeyiDenedim', ad: 'Her Şeyi Denedim', aciklama: 'Bütün kurtarma mini oyunlarını (Günlük hariç) en az bir kez kazan.', nadirlik: 'nadir', ikon: '7/7' },
  { id: 'ustaRessam', ad: 'Usta Ressam', aciklama: 'Fotoğraf kurtarma mini oyununu 20 saniyeden kısa sürede bitir.', nadirlik: 'destansi', ikon: '20s' },
  { id: 'odevCanavari', ad: 'Ödev Canavarı', aciklama: 'Ödev mini oyunundaki 3 soruyu da 20 saniyede doğru çöz.', nadirlik: 'destansi', ikon: '3/3' },
  { id: 'sonSinav', ad: 'Son Sınav', aciklama: 'Son Sınav’ı geç.', nadirlik: 'efsanevi', ikon: 'A+' },
  { id: 'sinirsiz', ad: 'SINIRSIZ', aciklama: 'Sınırsız Kutu’yu satın al.', nadirlik: 'efsanevi', ikon: '∞' },
  { id: 'ilkYenidenBaslat', ad: 'Yeniden Doğuş', aciklama: 'İlk kez yeniden doğ.', nadirlik: 'efsanevi', ikon: 'R' },
  { id: 'seriYenidenBaslatici', ad: 'On Canlı', aciklama: '10 kez yeniden doğ.', nadirlik: 'efsanevi', ikon: '10R', hedef: 10 },

  /* ---- Çöp Fırtınası ---- */
  { id: 'firtinaBomba', ad: 'Fitili Ateşle', aciklama: 'Çöp Fırtınası’nda ilk bombanı patlat.', nadirlik: 'siradan', ikon: 'BUM' },
  { id: 'firtinaSeviye', ad: 'Fırtına Şefi', aciklama: 'Çöp Fırtınası’nda tek elde 10. seviyeye çık.', nadirlik: 'nadir', ikon: 'S10', hedef: 10 },
  { id: 'firtinaZincir', ad: 'Domino', aciklama: 'Çöp Fırtınası’nda tek zincirde 6 patlama yap.', nadirlik: 'nadir', ikon: 'x6' },
  { id: 'firtinaAltin', ad: 'Altın Madalya', aciklama: 'Çöp Fırtınası’nda bir eli 500.000 puanla bitir.', nadirlik: 'destansi', ikon: '1.' },
  { id: 'firtinaElmas', ad: 'Elmas Madalya', aciklama: 'Çöp Fırtınası’nda bir eli 1.500.000 puanla bitir.', nadirlik: 'efsanevi', ikon: 'E' },

  /* ---- Gizli ve komik ---- */
  { id: 'anneGeliyor', ad: 'Anne Geliyor!', aciklama: 'Fotoğraf mini oyununda 5 kez annene yakalan.', nadirlik: 'siradan', gizli: true, ikon: '5', hedef: 5 },
  { id: 'odevDusmani', ad: 'Ödev Düşmanı', aciklama: 'Aynı bölümde ödev.docx’i 3 kez çöpe at.', nadirlik: 'siradan', gizli: true, ikon: 'F', hedef: 3 },
  { id: 'virusSeven', ad: 'Virüs Sever', aciklama: 'Virüsleri patlatmak yerine 10 kez çöpe düşür.', nadirlik: 'siradan', gizli: true, ikon: 'V', hedef: 10 },
  { id: 'virusAvcisi', ad: 'Virüs Avcısı', aciklama: 'Toplam 100 virüsü patlat.', nadirlik: 'nadir', ikon: '100', hedef: 100 },
  { id: 'bosKutu', ad: 'Boş Kutu', aciklama: 'İçinde hiçbir şey yokken çöpü boşalt.', nadirlik: 'siradan', gizli: true, ikon: '0' },
  { id: 'kararli', ad: 'Kararlı', aciklama: 'Yeniden Doğuş’un bütün “emin misin?” sorularını geç.', nadirlik: 'nadir', ikon: 'E' },
  { id: 'sonAndaVazgectim', ad: 'Son Anda Vazgeçtim', aciklama: 'Onay zincirinin son adımında "Hayır" de.', nadirlik: 'nadir', gizli: true, ikon: 'H' },
  { id: 'biktimAmaYaptim', ad: 'Bıktım Ama Yaptım', aciklama: 'Onay zincirini 10 kez tamamla.', nadirlik: 'nadir', gizli: true, ikon: '10E', hedef: 10 },
];
