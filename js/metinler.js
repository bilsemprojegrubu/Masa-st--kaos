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

  menuKaos: 'Kaos Modu',
  menuKaosAciklama: 'Masaüstü doluyor! Temizle ama önemli dosyalara dikkat.',
  menuKaosBolum: 'Bölüm {bolum} · {puan} gelişim puanı',
  menuNasil: 'Nasıl oynanır?',

  /* ---- Kaos Modu: görev çubuğu ---- */
  gcBolum: 'Bölüm {bolum}',
  gcDalga: 'Dalga {dalga}/{toplam}',
  gcMola: 'Mola',
  gcDoluluk: 'Doluluk',
  gcPuan: 'Puan',
  gcGucBos: 'Boş güç yuvası',

  /* ---- Kaos Modu: dalgalar ve bölüm ---- */
  dalgaBaslik: 'Dalga {dalga}!',
  dalgaAltlar: ['Çöpler geliyor!', 'Hazır ol!', 'Masaüstü kabarıyor!', 'İşte geliyorlar!'],
  sonDalgaAlt: 'Son dalga, dayan!',
  bolumBaslik: 'Bölüm {bolum}',
  bolumAlt: '{dalga} dalga · doluluk 250\'ye ulaşmasın!',
  bolumTamam: 'BÖLÜM TAMAM!',
  yeniTur: {
    kacan: ['Yeni: Kaçan çöp!', 'İmleç yaklaşınca kaçar. Köşeye sıkıştır!'],
    bolunen: ['Yeni: Bölünen çöp!', 'Uzun süre atılmazsa ikiye bölünür. Önce onu at!'],
    virus: ['Yeni: Virüs!', 'Çöpe ATMA, çöp bozulur. Üstüne çift tıkla, patlasın!'],
  },
  onemliGitti: '{ad} çöpe gitti!',
  virusPatladi: 'Virüs yok edildi!',
  virusCopte: 'Çöp kutusu bozuldu!',
  virusCiftTikla: 'Çift tıkla!',
  copDolu: 'Çöp dolu! Boşalt!',
  kutuSinirYazi: 'Kutu sınırı',

  /* ---- Güçler ---- */
  guc: {
    hepsiniSec: { ad: 'Hepsini Seç', tus: 'Ctrl+A', aciklama: 'Masaüstündeki bütün çöpleri seçip atar (önemli dosyalar ve virüsler hariç).' },
    yavaslat: { ad: 'Yavaşlat', tus: 'Boşluk', aciklama: 'Birkaç saniye her şey ağır çekimde yüzer.' },
    buyukKutu: { ad: 'Büyük Kutu', tus: 'B', aciklama: 'Bir süre seçim kutun bir kademe büyür.' },
  },
  gucKazandin: 'Güç: {ad}!',
  gucKazandinAlt: 'Kullanmak için: {tus}',
  gucYuvaDolu: 'Güç yuvası dolu',

  /* ---- Öğretici (1. bölüm) ---- */
  ipucu: {
    kutuCiz: 'Boş bir yere bas ve sürükle: kutu çiz! Kutudaki çöpler çöp kutusuna uçar.',
    aferin: 'Harika! Kutun küçük ama işini görür. Ne kadar çok çöp yakalarsan o kadar çok puan!',
    doluluk: 'Alttaki DOLULUK çubuğuna göz kulak ol. 250\'ye ulaşırsa masaüstü taşar!',
    copDoluyor: 'Çöp doluyor! Boşaltmak için: çöpün üstüne gel → "Boşalt", ya da sağ tık, ya da E tuşu.',
    onemli: 'Dikkat! ⭐ Altın çerçeveli dosyalar ÖNEMLİ. Onları kutunun içine alma!',
    guc: 'Bir güç kazandın! Alttaki yuvada duruyor. Tuşuna basınca kullanılır.',
    sonDalga: 'Son dalga! Masaüstünü taşırmadan dayan.',
  },

  /* ---- Bölüm sonu ---- */
  bsBaslik: 'Bölüm {bolum} tamam!',
  bsKalemBolum: 'Bölüm bonusu',
  bsKalemPuan: 'Oyun puanı ({puan})',
  bsKalemKombo: 'En büyük kombo (x{kombo})',
  bsKalemKorunan: 'Korunan önemli dosya ({sayi})',
  bsKalemTemiz: 'Temiz masaüstü (%{oran} boş)',
  bsKalemKaybedilen: 'Kurtarılamayan dosya ({sayi})',
  bsKalemKurtarilan: 'Kurtarılan dosya ({sayi})',
  bsToplam: 'Gelişim puanı',
  bsBirikim: 'Toplam birikim: {puan}',
  bsSonraki: 'Sonraki bölüm',
  bsMagazaNotu: 'Kazandığın puanlarla Gelişim Mağazası’ndan kutunu büyütebilir, çöp kutularını geliştirebilirsin.',
  bsMagaza: 'Gelişim Mağazası',
  bkMagaza: 'Mağaza',
  bsYeniRekor: 'YENİ REKOR!',

  /* ---- Bölüm kaybı ---- */
  bkBaslik: 'Masaüstü taştı!',
  bkAltlar: ['Olsun, bir daha dene!', 'Çöpler bu sefer kazandı… şimdilik.', 'Az kalmıştı! Bir tur daha?', 'Masaüstü biraz fazla coştu.'],
  bkPuan: 'Oyun puanı',
  bkAtilan: 'Atılan çöp',
  bkDalga: 'Ulaşılan dalga',
  bkTeselli: 'Teselli puanı',
  tekrarDene: 'Tekrar dene',

  /* ---- Nasıl oynanır ---- */
  nasilBaslik: 'Nasıl oynanır?',
  nasilTamam: 'Anladım!',
  bsPuanBaslik: 'Bu bölümde kazandıkların',
  nasil: [
    ['Kutu çiz', 'Boş bir yere bas, sürükle, bırak. Kutunun içindeki her şey çöpe uçar. Tek tık da tek simge atar.'],
    ['Çöpü boşalt', 'Çöp dolunca simgeler geri seker. Boşaltmanın üç yolu var: çöpün üstüne gelince çıkan "Boşalt" tuşu, sağ tık menüsü ya da E tuşu.'],
    ['Önemli dosyalar', '⭐ Altın çerçeveli dosyaları atma! Masaüstünde koruyarak bölümü bitirirsen ek puan alırsın.'],
    ['Virüs', 'Yeşil dikenli virüsü çöpe atarsan çöp kutusu birkaç saniye bozulur. Doğrusu: üstüne çift tıkla, patlasın.'],
    ['Kaçan ve bölünen çöp', 'Kaçan çöp imleçten kaçar, köşeye sıkıştır. Bölünen çöp uzun süre atılmazsa ikiye bölünür.'],
    ['Güçler', 'Ctrl+A: bütün çöpleri seç. Boşluk: zamanı yavaşlat. B: kutuyu büyüt. Dalga sonlarında ve büyük kombolarda kazanılır.'],
    ['Doluluk', 'Masaüstünde {sinir} simge olursa bölüm kaybedilir. Son dalgayı atlatırsan bölüm biter.'],
  ],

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
  sinirsiz: 'Sınırsız',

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
  menuBasarim: 'Başarımlar',
  ayarMola: 'Mola hatırlatması',
  ayarMolaAciklama: 'Uzun süre aralıksız oynarsan nazikçe mola önerir. Kapatılabilir.',
  ayarTamEkran: 'Tam ekran',
  ayarTamEkranAciklama: 'Oyun ilk tıklamada tam ekrana geçer. İstediğin an F tuşuyla aç/kapat. (Tarayıcılar kendiliğinden tam ekrana izin vermez, bir tıklama gerekir.)',
  ayarDene: 'Dene',
  geri: 'Geri',

  /* ---- Kayıt ---- */
  kayitBozuk: 'Kayıt dosyan okunamadı, o yüzden temiz bir sayfa açtık. Eski kayıt silinmedi, yedek olarak saklanıyor.',
  kayitYok: 'Tarayıcın kayıt yapmaya izin vermiyor. Oyun yine oynanır ama ilerleme saklanmaz.',
  tamam: 'Tamam',

  /* ---- Kullanıcı adı ---- */
  takmaAdlar: ['Klasör Avcısı', 'Çöp Kutusu Kralı', 'Simge Süpürücü', 'Masaüstü Ustası', 'Kaos Kaşifi', 'Dosya Dedektifi', 'Tıkır Tıkır', 'Çöp Ustası', 'Sepet Şampiyonu', 'Kutu Çizen', 'Düzen Meraklısı', 'Kaos Çocuğu', 'Pembe Fare', 'Hızlı Parmak', 'Klasör Kurdu', 'Piksel Pilot', 'Süper Temizlikçi', 'Dosya Dalgıcı', 'Masaüstü Cini', 'Simge Şövalyesi', 'Kısayol Kahraman', 'Sürükle Bırak', 'Çift Tık Çılgını', 'Ekran Kaşifi', 'Pencere Peri', 'Çöpçü Pamuk', 'Neşeli Klasör', 'Minik Mühendis'],
  basarim: {
    baslik: 'Başarımlar',
    kapat: 'Kapat',
    ilerleme: '{n} / {m} başarım',
    kazanildi: 'Başarım kazandın!',
    gizliAd: '???',
    gizliAciklama: 'Gizli başarım. Oynarken keşfet!',
    nadirlik: { siradan: 'Sıradan', nadir: 'Nadir', destansi: 'Destansı', efsanevi: 'Efsanevi' },
    ipucu: '{ad} için {kalan} kaldı!',
    rekor: 'YENİ REKOR, {ad}!',
    ozet: 'Bugün {klasor} klasör attın, {ad}.',
    ozetKazandi: 'Bugün {klasor} klasör attın, {basarim} başarım kazandın, {ad}.',
    mola: '{ad}, bir süredir oynuyorsun. Gözlerini dinlendirmek ister misin? 😊',
    molaTamam: 'Tamam',
    siraSatiri: '{toplam} oyuncu arasından bu başarımı alan {sira}. kişisin!',
    siraIlk: 'DÜNYADA İLK!',
    siraOncu: 'Öncü!',
  },
  kullanici: {
    karsilamaBaslik: 'Merhaba!',
    karsilamaSoru: 'Sana nasıl seslenelim?',
    karsilamaNot: 'Takma ad da olur 😊 Soyadını yazmana gerek yok.',
    yerTutucu: 'Adın ya da takma adın',
    baslaTus: 'Başla',
    onerTus: 'Bana bir ad öner',
    adsizTus: 'Şimdilik ad vermeyeyim',
    onerKabul: 'Bunu kullan',
    onerBaska: 'Başka öner',
    onerSoru: 'Boş bırakma, sana bir önerimiz var:',
    uygunsuz: 'Bu adı kullanamıyoruz, başka bir ad dener misin? 😊',
    uzun: 'Biraz uzun oldu, en fazla {sayi} karakter olsun.',
    bos: 'Bir ad yazar mısın? İstersen biz öneririz.',
    tekrarKarsilama: ['Tekrar hoş geldin, {ad}!', 'Hoş geldin {ad}, masaüstü hazır!', '{ad}, seni görmek güzel!', 'Selam {ad}! Bugün kaç klasör uçuracağız?', 'Kaldığımız yerden devam, {ad}!', 'Çöp kutusu seni bekliyordu, {ad}!', 'Hoş geldin {ad}, kutular ısınmış durumda!', '{ad}, hazırsan başlayalım!'],
    ayarBaslik: 'Adın',
    ayarKaydet: 'Kaydet',
    ayarKaydedildi: 'Adın kaydedildi.',
    ayarKartta: 'Adım kartta görünsün',
    ayarKartNot: 'Sadece sen bir kart ya da bağlantı paylaşırsan görünür. Ad internete kendiliğinden gönderilmez.',
    ayarYok: 'Henüz bir ad yok',
    unvanAdli: '{ad} · {unvan} · ⟳ {sayi}',
    bitisSozleri: ['Harika iş, {ad}!', '{ad}, bu masaüstü artık tertemiz!', 'Süpersin {ad}!', 'Çöp kutusu sana teşekkür ediyor, {ad}!'],
    rekorSozleri: ['Yeni rekor, {ad}!', '{ad}, kendini aştın!'],
    bolumSozleri: ['{ad}, böyle devam!', 'Çok iyi gidiyorsun {ad}!', 'Aferin {ad}!'],
    gizliKayit: 'İçe aktarılan kayıttaki ad uygun olmadığı için kullanılmadı.',
  },
  /* ---- Yeniden Doğuş ---- */
  dogusUI: {
    kartAd: 'Yeniden Başlat',
    kartAcik: 'Her şeyi sıfırla, Doğuş Yıldızı kazan.',
    kartKazan: 'Kazanacağın yıldız: {yildiz} ★',
    kartYildiz: 'Yıldızın: {yildiz} ★',
    kartKalici: 'Kalıcı Mağaza',
    kartBaslat: 'Yeniden Başlat',
    kilitliNot: 'Sınırsız Kutu’nun ötesinde bir şey seni bekliyor.',
    kaliciBaslik: 'Kalıcı Mağaza',
    kaliciBakiye: 'Doğuş Yıldızın',
    kaliciGeri: 'Geri',
    kaliciSekmeler: { avantaj: 'Avantajlar', gorunum: 'Görünüm' },
    kaliciSat: 'Al',
    kaliciSecili: 'Seçili ✓',
    kaliciSec: 'Kullan',
    kaliciKapat: 'Kullanma',
    kaliciTamam: 'Hepsi alındı',
    kaliciYetmez: '{eksik} ★ daha lazım',
    kaliciSeviye: 'Seviye {s}/{n}',
    kaliciAlindi: '{ad} alındı!',
    kaliciNot: 'Doğuşta sıfırlanmaz. Avantajların bir tavanı var, görünüm ödüllerinin yok.',
    unvanSatiri: '{unvan} · ⟳ {sayi}',
    ciddiBaslik: 'Yeniden Başlat?',
    ciddiMetin: 'Şunları kaybedeceksin: gelişim puanın ({gp}), bütün yükseltmelerin ve ilerlediğin {bolum}. bölüm. Sınırsız Kutu’yu yeniden kazanman gerekecek.\n\nŞunları kazanacaksın: {yildiz} Doğuş Yıldızı. Yıldızlar ve Kalıcı Mağaza’daki her şey sende kalır.',
    evet: 'Evet',
    hayir: 'Hayır',
    devamEt: 'Devam et',
    zincirKapat: 'Kapat',
    iptalBaslik: 'Vazgeçtin',
    yeniden: 'Masaüstü yeniden başlatılıyor…',
    yenidenAlt: ['Simgeler paketleniyor…', 'Çöp kutusu cilalanıyor…', 'Eski dosyalar yeni yerini buluyor…', 'Kaos yeniden demleniyor…'],
    acilisBaslik: 'Yeni bir başlangıç!',
    acilisAlt: '+{yildiz} Doğuş Yıldızı',
    yeniIcerik: {
      geceTemasi: 'Yeni: Gece teması ve Bomba Klasör!',
      bomba: 'Yeni: Bomba Klasör',
      miknatis: 'Yeni: Mıknatıs Dosya',
      gunluk: 'Yeni: günlük.txt ve “Günlüğü Sakla” mini oyunu',
      kaosPlus: 'Yeni: Kaos+ modu (2 kat yıldız)',
    },
    kaosPlus: 'Kaos+',
    kaosPlusAcik: 'Daha hızlı, daha kalabalık. Yıldızlar iki kat.',
    kalici: {
      altinPuan: { ad: 'Altın Puan', acik: 'Bölüm sonu gelişim puanı +%{deger}.' },
      hizliBasla: { ad: 'Hızlı Başlangıç', acik: 'Seçim kutusu en az {deger}×{deger} cm başlar.' },
      geriYukle: { ad: 'Geri Yükle', acik: 'Bölüm başına {deger} kez, yanlış atılan önemli dosyayı geri alırsın.' },
      uyariIsigi: { ad: 'Uyarı Işığı', acik: 'Kutun önemli bir dosyayı içine alırsa kenar kırmızı yanar.' },
      otoBosalt: { ad: 'Otomatik Boşaltma', acik: 'Dolan çöp kutusu kendini {deger} sn’de boşaltır.' },
      supurge: { ad: 'Süpürge Yardımcısı', acik: '{deger} saniyede bir minik süpürge bir çöpü süpürür. Önemli dosyalara dokunmaz.' },
      miniSure: { ad: 'Ek Mini Oyun Süresi', acik: 'Mini oyunlarda +{deger} saniye.' },
      gucleBasla: { ad: 'Güçle Başla', acik: 'Her bölüme {deger} güçle başlarsın.' },
      komboUstali: { ad: 'Kombo Ustalığı', acik: 'Komboda +%{deger} daha çok puan.' },
    },
    gorunumKategori: { cop: 'Çöp kutusu', tema: 'Masaüstü teması', kutu: 'Seçim kutusu', simge: 'Simge paketi', efekt: 'Atılma efekti' },
    gorunum: {
      cop: { altin: 'Altın', roket: 'Roket', karadelik: 'Kara delik', canavar: 'Canavar' },
      tema: { gece: 'Gece', okyanus: 'Okyanus', orman: 'Orman' },
      kutu: { gokkusagi: 'Gökkuşağı', ates: 'Ateş', yildizToz: 'Yıldız tozu' },
      simge: { neon: 'Neon', pastel: 'Pastel', retro: 'Retro' },
      efekt: { kalp: 'Kalpler', yildiz: 'Yıldızlar', konfeti: 'Konfeti' },
    },
    varsayilan: 'Varsayılan',
    yeniIpucu: 'Yeni içerik açıldı!',
    geriYukleBaslik: 'Geri yükle?',
    geriYukleSoru: 'Önemli dosyan çöpe gitti. Geri yüklemek ister misin? ({hak} hakkın kaldı)',
    geriYukleEvet: 'Geri yükle',
    geriYukleHayir: 'Gerek yok',
    supurgeYazi: 'Süpürge Yardımcısı',
  },

  /* ---- Gelişim Mağazası ---- */
  menuMagaza: 'Gelişim Mağazası',
  magazaBaslik: 'Gelişim Mağazası',
  magazaBakiye: 'Gelişim puanın',
  magazaSonraki: 'Sonraki bölüm: {bolum}',
  magazaTekrar: 'Tekrar dene',
  magazaGeri: 'Geri',
  magazaYeniAl: 'Alabileceğin bir şey var!',
  magazaYok: 'Şimdilik alınacak bir şey yok. Bir bölüm daha oyna!',
  bsKalemDogus: 'Doğuş bonusu (×{carpan})',
  unvanlar: ['Çaylak Temizlikçi', 'Masaüstü Bekçisi', 'Çöp Kutusu Ustası', 'Kaos Avcısı', 'Masaüstü Efsanesi'],
  magaza: {
    gp: 'GP',
    sat: 'Satın al',
    tamam: 'Hepsi alındı',
    yetmez: '{eksik} GP eksik',
    simdi: 'Şimdi',
    sonra: 'Sonraki',
    sonDeger: 'En üst basamak',
    basamak: '{n}. basamak',
    yukseltmeler: {
      kutu: { ad: 'Seçim kutusu', acik: 'Daha büyük kutuyla bir seferde daha çok simge yakalarsın.', deger: '{x}×{x} cm' },
      kapasite: { ad: 'Çöp kutusu kapasitesi', acik: 'Çöp kutusu daha geç dolar, daha az boşaltırsın.', deger: '{x} simge' },
      bosaltma: { ad: 'Boşaltma hızı', acik: 'Çöp kutusu daha çabuk boşalır.', deger: '{x} sn' },
      hiz: { ad: 'Seçim hızı', acik: 'Simgeler çöpe daha hızlı uçar. Kutu çizerken yakındaki simgeler yavaşlar.', deger: '%{x} hızlı uçuş' },
      copSayisi: { ad: 'Ekstra çöp kutusu', acik: 'Her yeni çöp kutusu kendi köşesine gelir. Simgeler en yakın boş kutuya uçar.', deger: '{x} çöp kutusu' },
      yuva: { ad: 'Güç yuvası', acik: 'Aynı anda daha çok güç taşırsın.', deger: '{x} yuva' },
    },
    // kartın altında basamak sonrası kazanılan değişim ("Şimdi → Sonraki")
    sinirsiz: {
      ad: 'Sınırsız Kutu',
      acik: 'Kutunun sınırı kalkar. İstediğin kadar büyük kutu çizersin. Oyunun en büyük ödülü.',
      cizgi: 'Sınırsız Kutu: Puan %{puan} · Son Sınav: {sinav}',
      sinavDurum: { kilitli: 'kilitli', acik: 'açık', gecildi: 'geçildi' },
      al: 'Sınırsız Kutu’yu al',
      alindi: 'Sınırsız Kutu sende!',
      kosulKutu: 'Önce kutuyu 20×20 cm yap.',
      kosulSinav: 'Son Sınav’ı geç.',
      kosulPuan: '{eksik} GP daha biriktir.',
      sinavTus: 'Son Sınav’a gir',
      sinavTusGecildi: 'Son Sınav’ı tekrar dene',
      kutlamaBaslik: 'SINIRSIZ KUTU!',
      kutlamaAlt: 'Artık sınır yok. Masaüstü senin!',
      rozet: 'Sınırsız',
    },
    dogus: {
      ad: '???',
      acik: 'Burada bir kapı var gibi. Ama şimdilik kilitli…',
      kilitli: 'Sınırsız Kutu’nun ötesinde bir şey seni bekliyor.',
    },
    alindiAfis: '{ad} alındı!',
    alindiAlt: '{deger}',
  },
  sinav: {
    ad: 'Son Sınav',
    baslik: 'SON SINAV',
    alt: 'Hiçbir önemli dosyayı çöpe atma!',
    kural: 'Çok kalabalık, çok hızlı ve çok sayıda önemli dosya. Geri yükleme yok. Tek bir önemli dosya çöpe giderse sınav biter.',
    gecildiBaslik: 'SON SINAV GEÇİLDİ!',
    gecildiAlt: 'Sınırsız Kutu için bir şart daha tamam.',
    kaybiBaslik: 'Sınav bitti',
    kaybiAlt: ['Bir önemli dosya çöpe gitti. Olsun, bir daha dene!', 'Çok az kalmıştı. Hazır olunca tekrar gir.', 'Kimse ilk seferde geçemez. Bir daha?'],
    gecildiTus: 'Mağazaya dön',
    sonucSatir: 'Dalga',
  },

  /* ---- Kayıt yönetimi (Ayarlar) ---- */
  kayitBolum: 'İlerleme',
  kayitDisa: 'İlerlemeyi dışa aktar',
  kayitDisaAciklama: 'İlerlemeni bir koda çevirir. Başka bir bilgisayara taşımak ya da yedeklemek için.',
  kayitIce: 'İlerlemeyi içe aktar',
  kayitSifirla: 'İlerlemeyi sıfırla',
  kayitKopyala: 'Kodu kopyala',
  kayitIndir: 'Dosya olarak indir',
  kayitKopyalandi: 'Kod kopyalandı!',
  kayitKopyalanamadi: 'Kopyalanamadı. Kodu elle seçip kopyala.',
  kayitIceBaslik: 'İlerlemeyi içe aktar',
  kayitIceAciklama: 'Daha önce aldığın kodu aşağıya yapıştır. Şu anki ilerlemenin yerine geçer.',
  kayitIceYapistir: 'Kodu buraya yapıştır…',
  kayitIceTus: 'İçe aktar',
  kayitIceDosya: 'Dosya seç',
  kayitIceBasarili: 'İlerleme yüklendi!',
  kayitIceBos: 'Önce bir kod yapıştır.',
  kayitIceBozuk: 'Bu kod geçersiz ya da değiştirilmiş. Tam olarak kopyaladığından emin ol.',
  kayitIceEski: 'Bu kod bu oyunun kodu gibi görünmüyor.',
  kayitDisaBaslik: 'İlerleme kodun',
  kayitSifirlaBaslik: 'İlerlemeyi sıfırla',
  kayitSifirlaSoru: 'Bütün ilerlemen silinecek: bölümler, gelişim puanların, yükseltmelerin ve rekorların. Bu geri alınamaz.',
  kayitSifirlaEmin: 'Evet, sil',
  kayitSifirlandi: 'İlerleme sıfırlandı.',
  kayitVazgec: 'Vazgeç',
  kayitYedekVar: 'Kayıt dosyan bozulmuş. Eski kayıt yedek olarak saklanıyor. İstersen yedeği geri yükleyebilirsin.',
  kayitYedegiYukle: 'Yedeği geri yükle',
  kayitYedekYok: 'Yüklenecek bir yedek yok.',
  kayitYedekYuklendi: 'Yedek geri yüklendi!',
  kayitYedekBozuk: 'Yedek de okunamadı. Temiz bir sayfayla devam ediyoruz.',
  kayitKapat: 'Kapat',

  /* ---- Geliştirici modu ---- */
  gelistirici: {
    sifreBaslik: 'Geliştirici girişi',
    sifreAciklama: 'Bu bölüm oyunu yapanlar içindir. Şifreyi yaz.',
    sifreYer: 'Şifre',
    giris: 'Gir',
    yanlis: 'Yanlış şifre. {sn} saniye bekle.',
    bekle: '{sn} sn bekle…',
    kilit: 'Çok fazla yanlış deneme. Bu oturumda kilitlendi. Sayfayı kapatıp açınca tekrar deneyebilirsin.',
    panelBaslik: 'Geliştirici paneli',
    uyari: 'Geliştirici modu: ilerleme normal kayıttan ayrıdır, çevrimiçi sayaca hiçbir şey gönderilmez.',
    puanEkle: 'Gelişim puanı ekle',
    bolumAtla: 'Bölümü atla',
    bolumGit: 'Bölüme git',
    sinavAc: 'Son Sınav’ı aç',
    sinavGec: 'Son Sınav’ı geçildi say',
    sinirsizGit: 'Sınırsız Kutu’yu ver',
    dogusGit: 'Yeniden Doğuş’a git',
    dogusYok: 'Yeniden Doğuş sonraki aşamada yapılacak.',
    basarimTetikle: 'Başarım tetikle',
    basarimYok: 'Başarımlar sonraki aşamada yapılacak.',
    miniAc: 'Mini oyunu doğrudan aç',
    kayitTemizle: 'Geliştirici kaydını sıfırla',
    kapat: 'Kapat',
    cik: 'Geliştirici modundan çık',
    yapildi: 'Yapıldı.',
  },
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

/* =====================================================================
   KAOS MODU ÖZEL DOSYALARI
   Önemli dosyalar (atılmamalı) ve virüsler. Her önemli dosyanın kendi
   mini oyunu olacak (Aşama 4).
   ===================================================================== */
Oyun.METIN.onemliDosyalar = [
  'aile_fotoğrafları.jpg', 'ödev.docx', 'çalma_listem.mp3', 'oyun_kaydı.sav',
  'şifreler.txt', 'sunum_yarın.pptx', 'sistem_dosyası.dll',
];
Oyun.METIN.virusAdlari = [
  'kesin_virüs_değil.exe', 'tıkla_kazan.exe', 'süper_hızlandırıcı.exe', 'açma_beni.exe',
  'bedava_oyun.exe', 'şüpheli_dosya.exe', 'kazandınız!!.exe', 'bilgisayar_temizle.exe',
];

/* =====================================================================
   MİNİ OYUNLAR
   Önemli bir dosya çöpe gidince açılan kurtarma oyunları.
   {ADUZUN}: oyuncunun adı büyük harfle ve uzatılarak ("ALİİİ").
   Ad yoksa "Adsız" sürümü kullanılır. Karakterler sevimli; kimse gerçekten kızmıyor.
   ===================================================================== */
Oyun.METIN.mini = {
  basla: 'Başla!',
  hazirOl: 'Hazır ol…',
  sure: 'Süre',
  kurtarildi: 'KURTARILDI!',
  kurtarildiAlt: 'Dosya masaüstüne geri döndü.',
  bonus: '+{puan} puan',
  ceza: '−{puan} puan',
  teselli: 'Olsun, bir daha dene!',
  tiklaGec: 'Devam etmek için tıkla',
  dosyaGitti: '{dosya} çöpe gitti!',
  kurtarYazi: 'Kurtar!',
  dolulukKaybi: 'Masaüstü taştı! Mini oyun kapandı.',

  oyunlar: {
    foto: {
      baslik: 'Fotoğrafı Kurtar',
      ipucu: 'Fareye basılı tut ve soluk çizgilerin üstünden geçerek fotoğrafı yeniden çiz.',
      tehdit: 'Annen geliyor',
      benzerlik: 'Benzerlik',
      hedef: 'Hedef: %{hedef}',
      soz: '{ADUZUN}! Bu fotoğraf neden böyle?!',
      sozAdsiz: 'Bu fotoğrafa ne oldu böyle?!',
      basariSoz: 'Aaa, ne güzel fotoğraf!',
    },
    odev: {
      baslik: 'Ödevi Yeniden Yap',
      ipucu: '3 soruyu cevapla. En az 2 doğru yeterli!',
      tehdit: 'Annen kontrol edecek',
      giris: '{ad}ödevini hemen yeniden yapalım!',
      soruNo: 'Soru {no}/{toplam}',
      dogru: 'Doğru!',
      yanlis: 'Olsun, bir dahakine! Doğrusu: {cevap}',
      soz: '{ADUZUN}! Ödevin nerede?!',
      sozAdsiz: 'Ödevin nerede bakalım?!',
      basariSoz: 'Aferin, ödev tamam!',
    },
    ritim: {
      baslik: 'Ritmi Tut',
      ipucu: 'Notalar çizgiye gelince D F J K tuşlarına bas (ya da kulvara tıkla).',
      tehdit: 'Şarkı bozuluyor',
      mukemmel: 'Harika!',
      iyi: 'İyi',
      kacti: 'Kaçtı',
      soz: 'Şarkıya ne oldu? Kulaklarım!',
      sozAdsiz: 'Şarkıya ne oldu? Kulaklarım!',
      basariSoz: 'Çalma listen kurtuldu!',
    },
    kayit: {
      baslik: 'Kaydı Birleştir',
      ipucu: 'Parçaları sürükleyip doğru yerine bırak.',
      tehdit: 'Kardeşin kapıda',
      kapi: 'Tak tak! Oyunumu açacağım!',
      soz: '{ADUZUN}! Benim oyun kaydım nerede?!',
      sozAdsiz: 'Benim oyun kaydım nerede?!',
      basariSoz: 'Kardeşin hiçbir şey anlamadı. Kayıt sapasağlam!',
    },
    sifre: {
      baslik: 'Şifreyi Hatırla',
      ipucu: 'Şifreye iyi bak, kaybolunca yaz ve Enter\'a bas.',
      tehdit: 'Kilit kapanıyor',
      bak: 'Şifreye iyi bak!',
      yaz: 'Şimdi yaz:',
      tur: 'Tur {tur}/{toplam}',
      dogru: 'Doğru!',
      yanlis: 'Olmadı, doğrusu: {sifre}',
      gonder: 'Tamam',
      not: 'Gerçek hayatta şifreleri .txt dosyasında saklama 😉',
      soz: 'Şifre neydi? Kilit kapalı kaldı!',
      sozAdsiz: 'Şifre neydi? Kilit kapalı kaldı!',
      basariSoz: 'Hafızan kasa gibi!',
    },
    sunum: {
      baslik: 'Slaytları Diz',
      ipucu: 'Slaytları sürükleyip doğru sıraya koy (birini diğerinin üstüne bırakınca yer değiştirirler).',
      tehdit: 'Sunuma kalan süre',
      dogruYerde: '{sayi}/{toplam} doğru yerde',
      konu: 'Konu: {ad}',
      slaytNo: 'Slayt {no}',
      soz: 'Sunum karmakarışık! Sırayı bir daha düşünelim.',
      sozAdsiz: 'Sunum karmakarışık! Sırayı bir daha düşünelim.',
      basariSoz: 'Sunum hazır. Yarın harika geçecek!',
    },
    sistem: {
      baslik: 'Bilgisayarı Kurtar',
      ipucu: 'Ekranda çıkan tuşa hemen bas! (Tuşa tıklayabilirsin de.)',
      tehdit: 'Sistem sendeliyor',
      ekranBaslik: 'Hay aksi! Bilgisayar sendeledi.',
      ekranAlt: 'Çıkan tuşlara basarak onar.',
      onarim: 'Onarım',
      onarildi: 'Onarım tamam, her şey yerli yerinde.',
      soz: 'Ben biraz uyuyacağım… Zzz…',
      sozAdsiz: 'Ben biraz uyuyacağım… Zzz…',
      basariSoz: 'Bilgisayar turp gibi!',
    },
  },

  /* Slaytları Diz hikâyeleri: her biri doğru sırada 5 slayt */
  hikayeler: [
    { ad: 'Kek Tarifi', slaytlar: ['Malzemeleri tezgâha diz', 'Yumurta ile şekeri çırp', 'Unu ekleyip karıştır', 'Fırında 35 dakika pişir', 'Soğuyunca dilimle, ikram et'] },
    { ad: 'Bir Bitkinin Yaşamı', slaytlar: ['Tohum toprağa ekilir', 'Tohum su alıp çatlar', 'Filiz topraktan çıkar', 'Bitki büyür, çiçek açar', 'Çiçekten meyve oluşur'] },
    { ad: 'Suyun Yolculuğu', slaytlar: ['Güneş denizleri ısıtır', 'Su buharlaşıp yükselir', 'Buhar soğuyup bulut olur', 'Buluttan yağmur yağar', 'Su derelerle denize döner'] },
    { ad: 'Okul Gezisi', slaytlar: ['Gezi için izin kâğıdı imzalandı', 'Sabah okulda toplandık', 'Otobüsle müzeye gittik', 'Müzede rehberi dinledik', 'Akşam okula geri döndük'] },
  ],
};
