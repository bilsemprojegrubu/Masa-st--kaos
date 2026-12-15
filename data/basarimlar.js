/* =====================================================================
   Masaüstü Kaosu – BAŞARIM LİSTESİ
   Her başarım: id, ad, aciklama, nadirlik, gizli, ikon, hedef (varsa).
   Koşulların kontrolü js/basarimlar.js'tedir; burada sadece yazılar var.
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
  { id: 'ilkTemizlik', ad: 'İlk Temizlik', aciklama: 'Serbest Mod\'da bir masaüstünü baştan sona temizle.', nadirlik: 'siradan', ikon: '🧹' },
  { id: 'kombo10', ad: 'Küçük Zincir', aciklama: 'Tek seferde 10 simgeyi art arda çöpe düşür.', nadirlik: 'siradan', ikon: '🔗', hedef: 10 },
  { id: 'komboUstasi', ad: 'Kombo Ustası', aciklama: 'Tek zincirde 50 simge indir.', nadirlik: 'nadir', ikon: '⚡', hedef: 50 },
  { id: 'mukemmelYuz', ad: 'Mükemmel Yüz', aciklama: 'Tek kutuyla en az 100 simge yakala.', nadirlik: 'nadir', ikon: '💯' },
  { id: 'tekVurusBin', ad: 'Tek Vuruşta Bin', aciklama: 'Tek zincirde 1000 simge indir.', nadirlik: 'destansi', ikon: '🌋', hedef: 1000 },
  { id: 'minimalist', ad: 'Minimalist', aciklama: 'Serbest Mod\'u tek klasörle başlayıp bitir.', nadirlik: 'nadir', gizli: true, ikon: '📁' },
  { id: 'toplam10k', ad: 'On Bin Klasör', aciklama: 'Toplam 10.000 simgeyi çöpe at.', nadirlik: 'nadir', ikon: '🗑️', hedef: 10000 },
  { id: 'toplam100k', ad: 'Yüz Bin Klasör', aciklama: 'Toplam 100.000 simgeyi çöpe at.', nadirlik: 'destansi', ikon: '🏔️', hedef: 100000 },
  { id: 'toplam1m', ad: 'Bir Milyon Klasör', aciklama: 'Toplam 1.000.000 simgeyi çöpe at.', nadirlik: 'efsanevi', ikon: '🌌', hedef: 1000000 },

  /* ---- Kaos Modu ---- */
  { id: 'ilkBolum', ad: 'İlk Bölüm', aciklama: 'Kaos Modu\'nda ilk bölümü bitir.', nadirlik: 'siradan', ikon: '🚩' },
  { id: 'ilkKurtarma', ad: 'Dosya Kurtarıcı', aciklama: 'Çöpe giden önemli bir dosyayı mini oyunla kurtar.', nadirlik: 'siradan', ikon: '🛟' },
  { id: 'ilkAlisveris', ad: 'İlk Alışveriş', aciklama: 'Gelişim Mağazası\'ndan ilk yükseltmeyi al.', nadirlik: 'siradan', ikon: '🛒' },
  { id: 'bolum10', ad: 'Onuncu Bölüm', aciklama: '10. bölümü geç.', nadirlik: 'nadir', ikon: '🔟' },
  { id: 'bolum25', ad: 'Kaos Kahramanı', aciklama: '25. bölümü geç.', nadirlik: 'destansi', ikon: '🦸' },
  { id: 'kilpayi', ad: 'Kılpayı', aciklama: 'Bir bölümü masaüstü neredeyse taşacakken (%92 ve üstü dolulukta) bitir.', nadirlik: 'destansi', ikon: '😅' },
  { id: 'temizEller', ad: 'Temiz Eller', aciklama: '10 bölümü üst üste hiç önemli dosya atmadan bitir.', nadirlik: 'destansi', ikon: '🧼', hedef: 10 },
  { id: 'herSeyiDenedim', ad: 'Her Şeyi Denedim', aciklama: 'Bütün kurtarma mini oyunlarını (Günlük hariç) en az bir kez kazan.', nadirlik: 'nadir', ikon: '🎮' },
  { id: 'ustaRessam', ad: 'Usta Ressam', aciklama: 'Fotoğraf kurtarma mini oyununu 20 saniyeden kısa sürede bitir.', nadirlik: 'destansi', ikon: '🎨' },
  { id: 'odevCanavari', ad: 'Ödev Canavarı', aciklama: 'Ödev mini oyunundaki 3 soruyu da 20 saniyede doğru çöz.', nadirlik: 'destansi', ikon: '📚' },
  { id: 'sonSinav', ad: 'Son Sınav', aciklama: 'Son Sınav\'ı geç.', nadirlik: 'efsanevi', ikon: '🎓' },
  { id: 'sinirsiz', ad: 'SINIRSIZ', aciklama: 'Sınırsız Kutu\'yu satın al.', nadirlik: 'efsanevi', ikon: '♾️' },
  { id: 'ilkYenidenBaslat', ad: 'Yeniden Doğuş', aciklama: 'İlk kez Yeniden Başlat\'ı tamamla.', nadirlik: 'efsanevi', ikon: '🔄' },
  { id: 'seriYenidenBaslatici', ad: 'Seri Yeniden Başlatıcı', aciklama: '10 kez Yeniden Doğ.', nadirlik: 'efsanevi', ikon: '🌀', hedef: 10 },

  /* ---- Gizli ve komik ---- */
  { id: 'anneGeliyor', ad: 'Anne Geliyor!', aciklama: 'Fotoğraf mini oyununda 5 kez annene yakalan.', nadirlik: 'siradan', gizli: true, ikon: '👩', hedef: 5 },
  { id: 'odevDusmani', ad: 'Ödev Düşmanı', aciklama: 'Aynı bölümde ödev.docx\'i 3 kez çöpe at.', nadirlik: 'siradan', gizli: true, ikon: '📝', hedef: 3 },
  { id: 'virusSeven', ad: 'Virüs Sever', aciklama: 'Virüsleri patlatmak yerine 10 kez çöpe düşür.', nadirlik: 'siradan', gizli: true, ikon: '🦠', hedef: 10 },
  { id: 'virusAvcisi', ad: 'Virüs Avcısı', aciklama: 'Toplam 100 virüsü patlat.', nadirlik: 'nadir', ikon: '🎯', hedef: 100 },
  { id: 'bosKutu', ad: 'Boş Kutu', aciklama: 'İçinde hiçbir şey yokken çöpü boşalt.', nadirlik: 'siradan', gizli: true, ikon: '🫙' },
  { id: 'kararli', ad: 'Kararlı', aciklama: 'Yeniden Başlat onay zincirini sonuna kadar tamamla.', nadirlik: 'nadir', ikon: '✅' },
  { id: 'sonAndaVazgectim', ad: 'Son Anda Vazgeçtim', aciklama: 'Onay zincirinin son adımında "Hayır" de.', nadirlik: 'nadir', gizli: true, ikon: '🤔' },
  { id: 'biktimAmaYaptim', ad: 'Bıktım Ama Yaptım', aciklama: 'Onay zincirini 10 kez tamamla.', nadirlik: 'nadir', gizli: true, ikon: '😮‍💨', hedef: 10 },
];
