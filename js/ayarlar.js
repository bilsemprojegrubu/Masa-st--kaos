/* =====================================================================
   MASAÜSTÜ KAOSU – AYARLAR
   ---------------------------------------------------------------------
   Oyundaki BÜTÜN denge sayıları (hızlar, süreler, boyutlar, renkler...)
   bu dosyada durur. Bir sayıyı değiştirip sayfayı yenilemen yeterli.
   Her satırın yanında ne işe yaradığı yazıyor.
   Süreler saniye cinsindendir (aksi yazmıyorsa).
   ===================================================================== */
window.Oyun = window.Oyun || {};

Oyun.AYARLAR = {
  /* Oyunun yayınlandığı internet adresi (paylaşma bağlantıları bunu kullanır).
     GitHub Pages'e yükleyince kendi adresinle değiştir. */
  siteAdresi: 'https://bilsemprojegrubu.github.io/masaustu-kaosu/',

  /* Geliştirici modu şifresinin özeti (SHA-256). Şifrenin kendisi hiçbir yerde yazmaz.
     Değiştirmek için araclar/sifre-ozeti.html sayfasını kullan. */
  gelistiriciSifreOzeti: '50556d2b14df7fa11e262a598b3d62f36eb2e5d1a8e01598a022621fd397c869',

  /* ---------------- RENKLER (tema) ---------------- */
  tema: {
    yaziTipi: '"Nunito", "Segoe UI", "Trebuchet MS", system-ui, -apple-system, Roboto, Arial, sans-serif',
    // Masaüstü duvar kağıdı ("Gün Batımı Tepeleri")
    arkaplan: {
      gok: ['#1b1f5e', '#3a2f8a', '#7a3f9d', '#d9668f', '#ffa477'], // yukarıdan aşağı gökyüzü renkleri
      tepeler: ['#5a2f7f', '#40246a', '#2a1a52', '#1a1240'],          // uzaktan yakına tepe renkleri
      yildiz: 'rgba(255,255,255,0.8)',
      gunes: '#ffd27a',
    },
    // Seçim kutusu
    secimDolgu: 'rgba(120, 200, 255, 0.16)',
    secimKenar: 'rgba(175, 228, 255, 0.95)',
    secimParilti: 'rgba(255, 255, 255, 0.9)',
    // Seçili simgenin arkasındaki vurgu
    vurguDolgu: 'rgba(110, 190, 255, 0.30)',
    vurguKenar: 'rgba(195, 232, 255, 0.90)',
    // Simge yazıları
    etiketYazi: '#ffffff',
    etiketGolge: 'rgba(12, 8, 40, 0.9)',
    // Çöp kutusu
    cop: {
      govde: '#2ec4b6', govdeKoyu: '#178f84', govdeAcik: '#6ff0e2',
      kapak: '#3ad8c9', kapakKoyu: '#14857a',
      ic: '#0f4f49', goz: '#14213d', yanak: 'rgba(255,120,150,0.55)',
      rozet: '#ff4d6d',
    },
    // Simge renkleri (her türün hem rengi hem şekli farklı)
    simge: {
      klasorArka: '#e0952a', klasorOn: '#ffc857', klasorOnAlt: '#f5a937', klasorKagit: '#fff7e6',
      sayfa: '#ffffff', sayfaKenar: '#c3cde0', sayfaKivrim: '#dfe6f2', cizgi: '#a3b0c8',
      belge: '#3d7bf0', sunum: '#ff7a33', tablo: '#1fae78',
      resimGok: '#7fd3ff', resimDag: '#38b26a', resimDagKoyu: '#25804a', resimGunes: '#ffd34d',
      video: '#8b5cf6', videoKoyu: '#6a3fd6',
      muzik: '#ff5fa2', muzikKoyu: '#e0337f',
      program: '#2f3b66', programBaslik: '#5b7cff',
      arsiv: '#b9824a', arsivKoyu: '#8c5a2b', arsivFermuar: '#ffd87a',
      golge: 'rgba(10, 6, 30, 0.35)',
    },
    // Parçacık (konfeti, kıvılcım) renkleri
    parcacik: ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#ffffff', '#c77dff', '#ff9f1c'],
    // Kombo yazısı renkleri (küçük, orta, büyük, dev)
    kombo: ['#ffffff', '#7df9ff', '#ffd166', '#ff5fa2'],
  },

  /* ---------------- EKRAN ---------------- */
  ekran: {
    tabanGen: 1600,        // simge boyutları bu genişlikteki ekrana göre ayarlandı
    tabanYuk: 900,
    olcekMin: 0.82,        // küçük ekranda simgeler en fazla bu kadar küçülür
    olcekMax: 1.75,        // büyük (4K) ekranda simgeler en fazla bu kadar büyür
    gorevCubuguYuk: 52,    // alttaki görev çubuğunun yüksekliği (piksel)
  },

  /* ---------------- SİMGELER ---------------- */
  simge: {
    ikon: 46,              // simge resminin boyutu (piksel)
    hucreGen: 88,          // simge + yazısının kapladığı genişlik
    etiketPunto: 12,       // simge yazısının büyüklüğü
    etiketSatirYuk: 14.5,  // yazı satır yüksekliği
    etiketSatir: 2,        // yazı en fazla kaç satır
    secimBuyume: 1.14,     // seçilince simge ne kadar büyür
    gelisSure: 0.5,        // oyun başında simgelerin "pıt" diye belirme süresi
    gelisYayilma: 0.9,     // simgelerin belirmesi kaç saniyeye yayılır
    salinimGenlik: 1.6,    // boşta dururken aşağı-yukarı süzülme miktarı (piksel)
  },

  /* ---------------- FİZİK ---------------- */
  fizik: {
    adim: 1 / 120,               // oyun her saniye 120 kez hesaplanır (yavaş bilgisayarda da aynı hız)
    maksAdimSayisi: 10,          // bir karede en fazla kaç hesap adımı (takılmada donmayı önler)
    carpismaYaricap: 0.66,       // çarpışma çemberinin, simge boyutuna oranı (az simge varken)
    carpismaDolulukSiniri: 0.42, // çarpışma çemberleri ekranın bu oranından fazlasını kaplamasın:
                                 // simge çoğaldıkça çember küçülür (biraz iç içe girerler ama yine sekerler)
    carpismaMinYaricap: 0.3,     // çember bundan daha küçülmek zorunda kalırsa çarpışma kapanır (çok kalabalık)
    carpismaMaksSimge: 650,      // bundan fazla simgede birbirine çarpma kapalı (1000'de sekme karmaşa olur)
    hizToparlanma: 1.4,          // çarpışmadan sonra simgenin normal hızına dönme çabukluğu
    yaySertlik: 430,             // seçilme/büyüme yaylanmasının sertliği
    yaySonum: 15,                // yaylanmanın ne çabuk durulduğu
    ezilmeSertlik: 360,          // duvara çarpınca ezilme yayı
    ezilmeSonum: 11,
    duvarEzilme: 0.17,           // duvara çarpınca ne kadar ezilir
  },

  /* ---------------- SEÇİM KUTUSU ---------------- */
  secim: {
    tiklamaEsigi: 6,       // fare bu kadar pikselden az kayarsa "tek tık" sayılır
    minKutu: 3,            // bundan küçük kutu seçim yapmaz
    acilisSure: 0.11,      // kutunun yumuşakça açılma süresi
    imlecParilti: 0.028,   // kutu çizerken imleçten ne sıklıkla parıltı çıkar (saniye)
  },

  /* ---------------- ÇÖPE UÇUŞ ---------------- */
  ucus: {
    hazirlikSure: 0.075,       // uçmadan önce geri çekilme süresi (60–80 ms)
    hazirlikMesafe: 13,        // geri çekilme mesafesi (piksel)
    sureMin: 0.38,             // en kısa uçuş süresi
    sureMaks: 0.78,            // en uzun uçuş süresi
    sureMesafe: 0.00042,       // her piksel mesafe için eklenen süre
    zincirAralikMaks: 0.034,   // art arda uçan simgeler arasındaki en uzun bekleme
    zincirToplamMaks: 2.3,     // 1000 simge atılsa bile akış en fazla bu kadar sürer
    yayYukseklik: 0.34,        // uçuş yayının yüksekliği (mesafeye oranı)
    donusMin: 0.5,             // uçarken en az kaç tur döner
    donusMaks: 1.6,            // en fazla kaç tur döner
    sonOlcek: 0.26,            // çöpe girerken ne kadar küçülür
    izUzunluk: 7,              // arkasında bıraktığı izin uzunluğu (kare)
  },

  /* ---------------- KOMBO ---------------- */
  kombo: {
    kademeler: [5, 15, 50, 150],   // küçük / orta / büyük / dev kombo için gereken simge sayısı
    donmaMs: [0, 0, 40, 75],       // kombo anında oyunun kısa donması (milisaniye)
    sarsinti: [0.12, 0.22, 0.4, 0.65], // kombo anında ekran sarsıntısı (0–1)
    parcacik: [24, 50, 110, 220],  // kombo patlamasındaki parçacık sayısı
  },

  /* ---------------- ÇÖP KUTUSU ---------------- */
  cop: {
    gen: 82,                   // çöp kutusu genişliği
    yuk: 96,                   // çöp kutusu yüksekliği
    kenarBosluk: 30,           // ekran kenarına uzaklığı
    kapakAcikAci: -0.95,       // kapak açılınca ne kadar döner (radyan)
    gozKirpmaAralik: [2.2, 5.5], // göz kırpma arası (saniye)
    bosaltTusuGecikme: 0.45,   // fare ayrılınca "Boşalt" tuşunun kaybolma gecikmesi
  },

  /* ---------------- SERBEST MOD ---------------- */
  serbest: {
    varsayilanSayi: 250,       // ayar panelindeki başlangıç klasör sayısı
    enAz: 1,
    enCok: 1000,
    hizlar: { durgun: 5, sakin: 20, hareketli: 58 }, // yüzme hızları (piksel/saniye)
    copGorselKapasite: 90,     // çöp kutusu bu kadar simgede "taşıyor" görünür (Serbest'te sınır yok)
    bosaltmaSuresi: 1.5,       // çöpü boşaltma animasyonu süresi
    gelisHiziMin: 25,          // sonsuz modda saniyede en az kaç yeni klasör gelir
    gelisSuresi: 3,            // atılan klasörlerin yerine yenilerinin gelme süresi
    donumNoktalari: [100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1000000], // sonsuz modda kutlanan toplamlar
    menuSimgeSayisi: 36,       // ana menünün arkasında yüzen simge sayısı
  },

  /* ---------------- EFEKTLER ---------------- */
  efekt: {
    parcacikMaks: 2600,        // aynı anda ekrandaki en fazla parçacık (performans için)
    sarsintiMaks: 15,          // en güçlü ekran sarsıntısı (piksel)
    sarsintiSonme: 1.7,        // sarsıntının sönme hızı
    yaziMaks: 24,              // aynı anda en fazla uçan yazı
  },

  /* ---------------- SES ---------------- */
  ses: {
    anaSes: 0.85,              // genel ses düzeyi (0–1)
    efektSes: 0.9,             // efekt sesleri varsayılan düzeyi
    muzikSes: 0.4,             // müzik varsayılan düzeyi
    ayniAndaMaks: 30,          // aynı anda en fazla kaç ses çalar (kakofoni olmasın)
    notaAraligiMs: 30,         // kombo merdiveninde iki nota arası en az süre
    tikAraligiMs: 32,          // seçilme tıkı en sık kaç ms'de bir çalar
    duvarAraligiMs: 110,       // duvara çarpma sesi en sık kaç ms'de bir
    // Kombo merdiveni: Do majör pentatonik (Do Re Mi Sol La) – MIDI nota numaraları
    komboMerdiveni: [67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96],
    merdivenDongu: 5,          // merdivenin tepesine varınca son kaç notada dolaşılır
    // Her sesin kendi düzeyi (ses: 1 = normal) ve perdesi (perde: 0 = normal, +12 = bir oktav tiz).
    // Efekt galerisinde (araclar/efekt-galerisi.html) beğendiğin ayarı "Ayarları kopyala" ile alıp buraya yapıştır.
    // Örnek: efektAyar: { copGiris: { ses: 1.2, perde: 2 }, firlat: { ses: 0.8, perde: 0 } },
    efektAyar: {},
  },
};
