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
  siteAdresi: 'https://bilsemprojegrubu.github.io/Masa-st--kaos/',

  /* ---------------- RENKLER (tema) ---------------- */
  tema: {
    // Bilgisayarda Segoe UI varsa o, yoksa oyunla gelen açık kaynak Selawik (yazi-tipi/ klasörü) kullanılır
    yaziTipi: '"Segoe UI Variable Text", "Segoe UI", "Selawik", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif',
    // Masaüstü duvar kâğıdı ("Kâğıt Yaprakları": üst üste binen mavi kâğıtlar; kendi çizimimiz)
    arkaplan: {
      gok: ['#2f7cc4', '#3f8fd4', '#1c5c9f'],                      // zemin (sol üstten sağ alta)
      isik: 'rgba(170, 215, 248, 0.62)', isikSon: 'rgba(170, 215, 248, 0)',   // ortadaki aydınlık
      // kâğıtlar arkadan öne: [ışık alan üst renk, gölgede kalan alt renk]
      yaprak: [['#d9edfb', '#79b5e5'], ['#b4d9f6', '#5b9fd9'], ['#8fc4ef', '#458dcc'], ['#6baee6', '#337cbd'], ['#4b98da', '#256bad'], ['#3382c8', '#195b9b'], ['#216db3', '#104b86'], ['#15599a', '#0b3c70'], ['#0c457f', '#072d57']],
      karanlikPerde: 'rgba(3, 12, 30, 0.62)',   // karanlık modda kâğıtların üstüne serilen koyuluk
      gunduz: true,          // kâğıt yaprakları çizilir (false: yıldızlı tepeler, mağaza temaları)
    },
    // Seçim kutusu
    secimDolgu: 'rgba(40, 130, 220, 0.26)',
    secimKenar: 'rgba(130, 195, 250, 0.98)',
    // Seçili simgenin arkasındaki vurgu
    vurguDolgu: 'rgba(170, 215, 250, 0.46)',
    vurguKenar: 'rgba(225, 243, 255, 0.95)',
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
      klasorArka: '#f0b429', klasorArkaAlt: '#d9930d', klasorOn: '#ffe08a', klasorOnAlt: '#ffc533', klasorDip: '#eaa61a',
      sayfa: '#ffffff', sayfaKenar: '#c3cde0', sayfaKivrim: '#dfe6f2', cizgi: '#a3b0c8',
      belge: '#2f7fe8', belgeKoyu: '#174ea6', belgeAcik: '#9cc3f7', sunum: '#f06a3a', sunumKoyu: '#b93a14', sunumAcik: '#f7bda6',
      tablo: '#21a366', tabloKoyu: '#0f6b3c', tabloAcik: '#9fdcbc', not: '#3aa0e8',
      resimGok: '#7fd3ff', resimDag: '#38b26a', resimDagKoyu: '#25804a', resimGunes: '#ffd34d',
      video: '#8b5cf6', videoKoyu: '#6a3fd6',
      muzik: '#ff5fa2', muzikKoyu: '#e0337f',
      program: '#5a6b8c', programBaslik: '#1f6fd6', programBaslikAcik: '#4aa3f5',
    },
    // Parçacık (konfeti, kıvılcım) renkleri
    parcacik: ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#ffffff', '#c77dff', '#ff9f1c'],
    // Kaos Modu özel simgeleri (renk + şekil + işaret)
    onemli: '#ffc83d', onemliKoyu: '#c98a00',          // önemli dosya: altın çerçeve + yıldız
    virus: '#8ce03a', virusKoyu: '#3f8f1c', virusMor: '#7b2cbf', // virüs: dikenli yeşil yaratık + uyarı üçgeni
    uyari: '#ff3b3b',
    kacan: '#4cc9f0',                                  // kaçan çöp: mavi spor ayakkabı
    bolunen: '#ff8a3d',                                // bölünen çöp: turuncu "×2" + çatlak
    doluluk: ['#2ec4b6', '#ffd166', '#ff9f1c', '#ff3b5c'], // doluluk çubuğu: rahat → kritik
    // Kombo yazısı renkleri (küçük, orta, büyük, dev)
    kombo: ['#ffffff', '#7df9ff', '#ffd166', '#ff5fa2'],
  },

  /* ---------------- EKRAN ---------------- */
  ekran: {
    tabanGen: 1600,        // simge boyutları bu genişlikteki ekrana göre ayarlandı
    tabanYuk: 900,
    olcekMin: 0.82,        // küçük ekranda simgeler en fazla bu kadar küçülür
    olcekMinTelefon: 0.62, // telefon gibi dar ekranda (genişlik < 700 px) daha da küçülebilir, yoksa ekran dolup taşar
    olcekMax: 1.75,        // büyük (4K) ekranda simgeler en fazla bu kadar büyür
    gorevCubuguYuk: 48,    // alttaki görev çubuğunun yüksekliği (piksel)
    gorevCubuguBuyuk: 8,   // Büyük yazı ayarında çubuk bu kadar yükselir (piksel)
  },

  /* ---------------- SİMGELER ---------------- */
  simge: {
    ikon: 46,              // simge resminin boyutu (piksel)
    hucreGen: 88,          // simge + yazısının kapladığı genişlik
    etiketPunto: 12,       // simge yazısının büyüklüğü
    etiketEnAz: 9.5,       // simge küçülse de yazısı bundan küçük olmaz (telefonda okunsun); sığmayan ad "…" ile kısalır
    etiketEnAzBuyuk: 12,   // aynı sınır, Büyük yazı ayarı açıkken
    etiketSatirYuk: 14.5,  // yazı satır yüksekliği
    etiketSatir: 2,        // yazı en fazla kaç satır
    secimBuyume: 1.14,     // seçilince simge ne kadar büyür
    onbellekMB: 100,       // simge görüntü önbelleğinin en çok kaç megabayt tuval belleği tutacağı (dolunca en eskiler atılır)
    onbellekDprTavan: 2,   // simge görüntüleri en çok kaç kat keskin üretilir (telefonda bellek tasarrufu; çizimde ekrana göre ölçeklenir)
    gelisSure: 0.5,        // oyun başında simgelerin "pıt" diye belirme süresi
    gelisYayilma: 0.9,     // simgelerin belirmesi kaç saniyeye yayılır
    salinimGenlik: 1.6,    // boşta dururken aşağı-yukarı süzülme miktarı (piksel)
  },

  /* ---------------- DİZİLİ MASAÜSTÜ ----------------
     Simgeler oyuna bildik masaüstü gibi ızgaraya dizili başlar, sonra tek tek yerinden kopup yüzer. */
  dizili: {
    aralikX: 4, aralikY: 12,     // komşu simgeler arasındaki boşluk (piksel)
    kenar: 8,                    // ekranın sol ve üst kenarından uzaklık (piksel)
    titreme: 0.55,               // kopmadan önce kaç saniye titrer
    kopmaHizi: 3.2,              // koparken normal yüzme hızının kaç katıyla fırlar (hemen yavaşlar)
    menuBekle: 7,                // ana menüde ilk simge kaç saniye sonra kopar
    menuAralik: [2.5, 5],        // ana menüde sonraki kopmalar arasındaki süre (saniye, en az – en çok)
    menuEnCok: 5, menuEnCokDar: 3, // ana menüde aynı anda en çok kaç simge yüzer (geniş ekran / telefon)
    menuItme: 150,               // yüzen simge dizili simgelerin üstünden boş yere bu ivmeyle itilir (piksel/sn²)
    oyunUyan: [0.9, 1.9],        // Kaos ve Serbest Mod başında simgeler kaçıncı saniyede kopar (en az – en çok)
  },

  /* ---------------- SAĞ TIK MENÜLERİ ----------------
     Yalnızca menüdeki masaüstünü etkiler; yalnız oyuncunun kendi açtığı klasör ve belgeler kaydedilir (js/kalici.js). */
  sagTik: {
    uzunBas: 480,                // telefonda menünün açılması için basılı tutma (ms)
    uzunKayma: 10,               // basılı tutarken parmak en çok bu kadar oynayabilir (piksel)
    altAc: 160, altKapat: 260,   // alt menü: üstüne gelince açılma, ayrılınca kapanma gecikmesi (ms)
    dar: 560,                    // ekran bundan darsa alt menü yana değil, aynı menünün içine açılır (piksel)
    boy: { buyuk: 1.45, orta: 1, kucuk: 0.72 },   // simge büyüklüğü (orta = normal)
    duzenBekle: 9,               // düzenleme işinden sonra simgeler kaç saniye yerinde durur
    toplaBekle: 1.4,             // "Simgeleri hizala" açıkken dağılan simge kaç saniyede geri toplanır
    tasimaSure: 0.42,            // simgelerin yeni yerine kayma süresi (sn)
    ucusSure: 0.5,               // silinen simgenin çöpe uçma süresi (sn)
    adEnCok: 40,                 // yeniden adlandırırken en fazla harf
    enCokSimge: 80,              // masaüstünde en çok kaç simge olabilir (yeni / yapıştır)
    gorevAra: 0.5,               // Görev Yöneticisi grafiği kaç saniyede bir yenilenir
    gorevNokta: 48,              // grafikte kaç nokta görünür
  },

  /* ---------------- OYUNCUNUN MASAÜSTÜ (sayfa kapanınca da durur) ---------------- */
  kalici: {
    masaEnCok: 40,               // masaüstünde kalan en çok simge (oyuncunun ekledikleri)
    klasorEnCok: 150,            // içi değiştirilmiş en çok klasör
    ogeEnCok: 120,               // bir klasörde en çok öğe
    copEnCok: 60,                // çöpte duran en çok öğe (dolunca en eskisi silinir)
    notEnCok: 60, notHarf: 20000,   // kaydedilen yazı sayısı ve her birinin en çok harfi
    harfEnCok: 1500000,          // bütün kaydın en çok harfi (tarayıcının sınırına dayanmasın)
    yazmaAra: 400,               // art arda değişiklikler kaç ms'de bir yazılır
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
    dokunmaEsigi: 12,      // parmak fareden çok kayar: dokunmada bu kadarı hâlâ "tek tık" (piksel)
    dokunmaEsigiVirus: 16, // virüse dokunurken biraz daha hoşgörü
    minKutu: 3,            // bundan küçük kutu seçim yapmaz
    acilisSure: 0.11,      // kutunun yumuşakça açılma süresi
    kopusDonma: [0, 0, 14, 20, 26, 34],  // kutuyu bırakınca vuruş hissi için çok kısa donma (ms): 0, 1, 2, 3, 4, 5+ simge
    ruzgarYaricap: 170,    // atılan simgelerin rüzgârı bu uzaklıktaki simgeleri sallar (piksel)
    ruzgarGuc: 85,         // rüzgârın itme hızı (önemli dosyalar itilmez, yalnızca sallanır)
    titresimSec: 6,        // telefonda kutuya her yeni simge girdiğinde minik titreşim (ms)
    titresimAt: [10, 30],  // kutuyu bırakınca titreşim: tek simge, 10 ve üstü simge (ms)
    titresimInis: [[3, 18], [6, 28]],  // atılanların hepsi çöpe girince titreşim: [en az kaç çöp, ms]
    titresimAra: 45,       // iki seçim titreşimi arasında en az bekleme (ms)
    iskaSure: 0.3,         // boş kutu bırakılınca kutunun başını sallayıp sönme süresi
  },

  /* ---------------- ÇÖPE UÇUŞ ---------------- */
  ucus: {
    hazirlikSure: 0.05,        // uçmadan önce geri çekilme süresi (kısa: dokununca hemen yola çıkmalı)
    hazirlikMesafe: 13,        // geri çekilme mesafesi (piksel)
    sureMin: 0.345,            // en kısa uçuş süresi
    sureMaks: 0.685,           // en uzun uçuş süresi
    sureMesafe: 0.00038,       // her piksel mesafe için eklenen süre
    hizlanma: 0.5,             // çöpe yaklaşırken hızlanma: 0 = hep aynı hız, 1 = duruştan fırlar
    agizdaBekle: 0.034,        // çöpün ağzında bir an görünür, sonra yutulur (saniye; yavaş telefonda da en az bir kare çizilsin)
    zincirAralikMaks: 0.034,   // art arda uçan simgeler arasındaki en uzun bekleme
    zincirToplamMaks: 2.3,     // 1000 simge atılsa bile akış en fazla bu kadar sürer
    yayYukseklik: 0.34,        // uçuş yayının yüksekliği (mesafeye oranı)
    donusMin: 0.12,            // uçarken en az kaç tur salınır (çöpe hep dik girer)
    donusMaks: 0.35,           // en fazla kaç tur salınır
    sonOlcek: 0.42,            // çöpe girerken ne kadar küçülür
    izUzunluk: 7,              // arkasında bıraktığı izin uzunluğu (kare)
  },

  /* ---------------- KOMBO ---------------- */
  kombo: {
    kademeler: [5, 15, 50, 150],   // küçük / orta / büyük / dev kombo için gereken simge sayısı
    donmaMs: [0, 0, 40, 75],       // kombo anında oyunun kısa donması (milisaniye)
    sarsinti: [0.12, 0.22, 0.4, 0.65], // kombo anında ekran sarsıntısı (0–1)
    parcacik: [24, 50, 110, 220],  // kombo patlamasındaki parçacık sayısı
    ortaDonmaMs: [0, 25, 35, 50],  // zincir SÜRERKEN yeni kademeye çıkınca kısa donma (ms): ödül hemen hissedilsin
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
    ortaKutu: 0.55,            // 'Kutu boyu: Orta' seçilince kutunun en uzun kenarı (masaüstünün kısa kenarının oranı)
    copGorselKapasite: 90,     // çöp kutusu bu kadar simgede "taşıyor" görünür (Serbest'te sınır yok)
    sovEkran: 3.0,             // bitiş gösterisinde özet penceresinin açıldığı an (saniye)
    sovAtla: 0.4,              // bu andan sonra ekrana dokunan özeti hemen açar
    sovKoruma: 0.35,           // o dokunuşun peşinden gelen basışlar bu kadar saniye alttaki tuşa geçmez
    bosaltmaSuresi: 1.5,       // çöpü boşaltma animasyonu süresi
    gelisHiziMin: 40,          // sonsuz modda saniyede en az kaç yeni klasör gelir (parti başına hız sabit kalır: kuyruk uzayıp masaüstü boş kalmasın)
    gelisSuresi: 3,            // yeni partinin gelme süresi
    ozetEnAz: 20,              // sonsuz modda en az bu kadar klasör atıldıysa menüye dönerken el özeti çıkar
    temizMola: 1.2,            // sonsuz modda masaüstü boşalınca yeni parti gelmeden önceki bekleme (saniye)
    donumNoktalari: [100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1000000], // sonsuz modda kutlanan toplamlar
    menuSimgeSayisi: 36,       // ana menünün arkasında yüzen simge sayısı
  },

  /* ---- Eğitim turları (js/egitim.js) ---- */
  egitim: {
    simgeBoyut: 1.24,      // simge büyüklüğü (Kaos 1. bölümle aynı)
    hiz: 4,                // simgelerin yüzme hızı: neredeyse durur
    kutuBoy: 380,          // kutunun en büyük kenarı (piksel, ekran ölçeğiyle çarpılır)
    kutuSimge: 12,         // kutu turu: çöp sayısı
    bosaltSimge: 6,        // boşaltma turu: çöp sayısı
    doluKapasite: 7, doluBaslangic: 4,   // boşaltma turu: çöp kutusu 7'lik ve içinde 4 çöp var, taşması kesin
    bosaltmaSure: 0.9,     // çöpün boşalma süresi (sn)
    virus: 3,              // virüs turu: patlatılacak virüs
    komboSimge: 16,        // kombo turu: tek kutuya sığacak çöp
    bolunSure: [3.5, 6],   // bölünen çöp turu: iki dosyanın bölünmesine kalan süre (sn)
    gucSimge: 16,          // güç turlarındaki çöp sayısı
    kucukKutu: 150,        // "Büyük kutu" ve "Hepsini seç" turlarında kutu önce bu kadar küçüktür
    hizliHiz: 95,          // "Yavaşlat" turunda dosyalar hızlı yüzer
    mini: 'sistem',        // kurtarma turunda açılan mini oyun (en kısası)
    dolulukSinir: 30, dolulukBas: 12, dolulukYagan: 14, dolulukAra: 0.45,   // doluluk turu: çubuk 30'luk, 12 dosyayla başlar, 14 tane daha yağar
    dertSimge: 24,         // dert denemesinde masaüstündeki dosya
    ara: 1.2,              // iki tur arası (sn)
    harfSure: 0.02,        // tur sonu yazısının her harfi için eklenen süre (sn): uzun cümle okunabilsin
    sonSure: 2.2,          // son yazının ekranda kalma süresi (sn)
    elGecikme: 3.5,        // oyuncu bu kadar sn bir şey yapmazsa hayalet imleç gösterir
    elSure: 2.2,           // hayalet imlecin bir turu (sn)
  },

  /* ---------------- ÇÖP FIRTINASI (hızlı mod) ----------------
     1–5 dakikalık kısa eller. Pil sürekli azalır, atılan her çöp pili doldurur. Pil biterse el biter.
     Aynı türden simgeleri tek kutuda toplamak Bomba / Şimşek üretir; onlar zincirleme patlar. */
  firtina: {
    simgeBoyut: 1.12,          // simge büyüklüğü çarpanı (kolay tutulsun)
    kutu: 170,                 // başlangıç seçim kutusu kenarı (piksel, ekran ölçeğiyle)
    kutuArtis: 34,             // "Büyük Kutu" kartı başına eklenen piksel
    // Simge akışı
    baslangic: 26,             // el başında masaüstündeki simge
    hedefSimge: [28, 1.6, 52], // masaüstünde tutulmaya çalışılan simge: [ilk seviyede, seviye başına artış, en çok]
    gelis: 2.6,                // en az saniyede gelen simge
    gelisEksik: 0.55,          // eksik her simge için saniyede eklenen geliş
    aile: [2, 4],              // simgeler aynı türden bu kadarlık gruplar hâlinde gelir (tür eşleştirme mümkün olsun)
    turler: ['klasor', 'belge', 'muzik', 'tablo', 'video'], // sırayla açılan türler
    turSayisi: [3, 3, 3, 4, 4, 4, 4, 5], // seviyeye göre kaç tür gelir (son değer sürer)
    adHavuzu: 24,              // bir elde tür başına kullanılan farklı dosya adı (çizim belleği için)
    onemliOran: [0.05, 0.008, 0.13],   // gelen grubun yanında önemli dosya olasılığı: [ilk, seviye başına, en çok]
    onemliEnCok: 7,            // aynı anda en fazla önemli dosya
    onemliBaslar: 2,           // önemli dosyalar bu seviyeden itibaren gelir
    hiz: [15, 1.7, 44],        // yüzme hızı (piksel/sn): [ilk, seviye başına, en çok]
    // Pil
    tuketim: 2.9,              // başlangıçta saniyede azalan pil (yüzde)
    tuketimArtis: 0.06,        // geçen her saniye tüketime eklenen
    tuketimHizlanma: 0.00016,  // geçen sürenin karesiyle eklenen (uzun eller de bir yerde biter)
    sarj: 1.35,                // bir çöpün doldurduğu pil (yüzde)
    sarjKombo: 0.05,           // kutudaki her ek çöp için şarj çarpanı artışı
    dolu: 70,                  // pil bunun üstündeyken şarj yavaşlar (gerçek pil gibi; erkenden 100'e yapışmasın)
    doluSarj: 0.5,             // o bölgede şarjın geçen payı
    kartSarj: 8,               // kart seçince dolan pil (yalnızca pil 'dolu' sınırının altındaysa)
    onemliCeza: 14,            // önemli dosya atınca giden pil
    kritik: 25,                // pil bunun altındayken uyarı
    // Puan
    puanCop: 10, komboArtis: 0.12, takimCarpan: 2,
    komboKademeler: [7, 13, 22, 35],
    seriSure: 3.2,             // bu süre içinde yeni kutu atılmazsa seri söner (saniye)
    seriAdim: 4,               // çarpan bu kadar kutuda bir artar
    seriEnCok: 5,              // en yüksek seri çarpanı
    kilPayi: 15,               // önemli dosyanın bu kadar piksel yanından geçen kutu: "Kıl payı!"
    kilPayiPuan: 50,
    // Özel simgeler
    takimEnAz: 3,              // aynı türden bu kadar simge: "Takım!" bonusu
    bombaIcin: 4,              // aynı türden bu kadar: Bomba doğar
    simsekIcin: 6,             // aynı türden bu kadar: Şimşek doğar
    karisikBomba: 11,          // karışık bu kadar simge de Bomba doğurur
    bombaYaricap: 138,         // patlama yarıçapı (piksel, ekran ölçeğiyle)
    hediyeBomba: 0.045,        // 2. seviyeden sonra gelen grupla birlikte bedava bomba gelme olasılığı
    patlamaAra: 0.17,          // zincirdeki iki patlama arası (saniye)
    // Kart ekranı oyunu sık sık kesmesin
    kartAra: 8,                // iki kart ekranı arasında en az bu kadar saniye oynanır; biriken seviyeler tek ekranda seçilir
    kartYumusak: 0.3,          // karttan sonra zaman bu kadar saniyede yavaştan normale döner
    // Sarsıntı ve donma yalnızca büyük anlarda
    sarsintiEnAz: 10,          // tek kutuda en az bu kadar çöp varsa ekran sarsılır
    sakinKademe: 2,            // ortak kombo kademelerinden bundan küçükleri bu modda sarsmaz ve dondurmaz (0-3)
    bombaDonma: 60,            // patlamada görüntü en çok bu kadar donar (milisaniye)
    yaziEnCok: 3,              // ekranda aynı anda en fazla uçan yazı
    // Çılgınlık anı
    cilginDolum: [55, 18],     // dolması için gereken çöp: [ilk, her çılgınlıktan sonra eklenen]
    cilginSure: 6,             // saniye: kutu sınırsız, pil azalmaz, puan iki kat
    cilginGelis: 24, cilginEnCok: 105, // bu sürede saniyede gelen simge ve en çok simge
    // Seviye
    seviyeIcin: [16, 14],      // seviye atlamak için çöp: [ilk, her seviyede eklenen]
    copBuyume: 0.045, copBuyumeEnCok: 1.7, // çöp kutusu her seviyede bu kadar büyür
    madalya: [25000, 150000, 500000, 1500000], // bronz, gümüş, altın, elmas
    rahatTuketim: 0.6,         // Rahat mod açıkken pil bu oranda azalır
  },

  /* ---------------- KAOS MODU ---------------- */
  /* ---- Dosya açma (simgeye çift tıkla) ---- */
  dosya: {
    cifTikSure: 0.34,          // iki tık arası en fazla süre (saniye)
    tekTikBekle: 0.2,          // tek tık: ikinci tıkı bu kadar bekle; simge bu sırada geri çekilip gerilir (saniye)
    ikinciTikEk: 0.3,          // ikinci kez basıldıysa bırakması için tanınan ek süre (saniye)
  },
  gezgin: {                    // dosya gezgini, Not Defteri ve öteki dosya pencereleri
    sekmeEnCok: 5,             // aynı anda açık sekme
    bilgiSure: 3600,           // alttaki kısa yanıt ne kadar durur (ms)
    uzunBas: 450,              // telefonda satırı seçmek için basılı tutma (ms)
    adEnCok: 40,               // yeniden adlandırırken en fazla harf
    sonOge: 8,                 // Giriş sayfasında en çok kaç "son öğe"
    tarihGun: 700,             // uydurma değiştirme tarihleri en çok bu kadar gün geriye gider
    notBoy: 15,                // Not Defteri'nde %100 yazı boyu (px)
    yakin: [50, 70, 80, 90, 100, 110, 125, 150, 175, 200, 250, 300],   // yakınlık basamakları (%)
    depoToplam: 5,             // tarayıcının kayda ayırdığı yer (MB, yaklaşık)
    vurguSure: 1.6,            // aramada bulunan ayar satırı kaç saniye belirgin kalır
    boyut: {                   // dosya boyutu aralıkları (KB); adına göre bu arada bir sayı çıkar
      metin: [1, 14], belge: [18, 940], tablo: [12, 620], sunum: [900, 18400], resim: [140, 6800], muzik: [2400, 9600],
      video: [18000, 980000], arsiv: [300, 64000], program: [420, 210000],
    },
  },

  /* ---------------- SERİ (üç modda ortak) ----------------
     Ara vermeden atılan çöpler toplanır, basamaklarda kutlanır. Yalnızca histir; puan ve zorluğa etkisi yoktur. */
  seri: {
    sure: 3.2,                 // yeni atış gelmezse seri bu kadar saniyede söner (Fırtına'da firtina.seriSure geçerlidir)
    goster: 4,                 // sayaç bu kadar çöpten sonra görünür
    titresim: 30,              // telefonda seri basamağının titreşimi (ms)
    unutma: 8,                 // seri söndükten sonra bu kadar saniye içinde atılırsa ses merdiveni baştan başlamaz
    merdivenDusus: 3,          // seri sönünce ses merdiveni kaç basamak iner
    basamak: {                 // kutlama basamakları (toplam çöp)
      kaos: [10, 25, 50, 100, 200, 350, 500],
      firtina: [50, 150, 300, 500, 800, 1200, 1800, 2500],   // burada çöp çok daha hızlı akar
      serbest: [25, 75, 150, 300, 500, 1000, 2000, 5000],
    },
  },

  kaos: {
    dolulukSiniri: 250,        // masaüstünün en geniş hali: Rahat mod, Son Sınav ve geç bölümler
    sinirIlk: 48,              // ilk bölümlerde masaüstü bu kadar simgede taşar...
    sinirTaban: 37,            // ... sonra sınır bölümle büyür: taban + artış × bölüm (en çok dolulukSiniri)
    sinirArtis: 6,
    sinirKayipEk: 0.2,         // aynı bölüm her kaybedildiğinde sınır bu oranda genişler
    ferahOran: 0.4,            // tehlikeden sonra doluluk bunun altına inince "Oh be!" anı
    ferahSure: 1.1,            // ferahlama ışığının süresi (saniye)
    sonDalgaKalan: 2,          // son dalganın nefes payında ekranda en çok bu kadar çöp kaldıysa bölüm beklemeden biter (Son Sınav hariç)
    toplamaSure: 1.0,          // bölüm bitince masaüstünde kalan çöplerin kutuya süpürülme süresi
    toplamaAralik: 0.09,       // süpürülen iki çöp arasındaki en uzun bekleme (az çöp kaldıysa)
    toplamaUcus: 0.42,         // süpürülen bir çöpün kutuya uçuş süresi
    ozetSatir: 0.26,           // bölüm özetinde satırlar arası süre
    azKaldiSn: 12,             // son dalgada en çok bu kadar saniye kala kaybedene "az kalmıştı" denir
    kritikOran: 0.55,          // doluluk bu orana gelince kenarlarda kırmızı nabız + kalp atışı
    copKapasite: 20,           // çöp kutusu kapasitesi (dolunca simgeler geri seker)
    bosaltmaSuresi: 3.0,       // çöpü boşaltma süresi (bu sırada çöp simge almaz)
    // Seçim kutusu boyut sınırı. Kademeler santimetre; 1 cm ≈ 38 piksel (96 DPI), ekran ölçeğiyle büyür/küçülür.
    // 0. kademe başlangıç (2,7×2,7 cm: komşu iki üç simge rahat sığar). Kademeler Gelişim Mağazası'nda (Aşama 6) alınacak.
    kutuKademeleriCm: [2.7, 3.3, 4, 6, 8, 10, 13, 16, 20, 0], // son kademe 0 = SINIRSIZ (Sınırsız Kutu satın alınınca)
    cmPiksel: 38,

    // ---- Puan ----
    puanCop: 10,               // bir çöp simgesi için taban puan
    puanKacan: 20,             // kaçan çöp (yakalaması zor)
    puanBolunen: 15,           // bölünen çöp
    puanVirusPatlat: 40,       // virüsü çift tıklayıp patlatmak
    komboArtis: 0.15,          // tek kutuda n çöp: puan = taban × n × (1 + komboArtis × (n−1))
    komboKademeler: [3, 6, 12, 25], // Kaos'ta küçük/orta/büyük/dev kombo (kutu küçük olduğu için Serbest'ten düşük)

    // ---- Bölüm sonu gelişim puanı (Bölüm 5.1) ----
    gpBolumTaban: 50,          // her bitirilen bölüm için sabit
    gpBolumArtis: 25,          // + bölüm numarası × bu
    gpPuanBolen: 10,           // oyun puanının bu kadarda biri gelişim puanına eklenir
    gpKombo: 5,                // en büyük kombo × bu
    gpKorunan: 10,             // bölüm sonunda masaüstünde duran (korunan) her önemli dosya
    gpTemizMaks: 60,           // doluluk %0 olsaydı verilecek temizlik bonusu (doluluk arttıkça azalır)
    gpKalanGuc: 15,           // bölüm bitince yuvada kullanılmadan kalan her güç
    gpKaybedilen: 20,          // çöpe giden her önemli dosya için düşülen
    gpKayipOran: 0.4,          // bölüm kaybedilince, puanın bu oranı kadar teselli puanı

    // ---- Bölümler ----
    // Her değer [1. bölümde, her bölümde artış, en çok/en az] biçimindedir.
    dalgaSayisi: 3,            // her bölümde kaç dalga
    ilkBolumDalga: [2, 2],     // ... 1. ve 2. bölüm kısa: ilk dert çabuk gelsin
    dalgaSure: 30,             // bir dalganın süresi (saniye)
    dalgaArasi: 4,             // dalgalar arasındaki nefes molası (yeni simge gelmez)
    baslangicSimge: [14, 3, 60],      // bölüm başında masaüstündeki simge sayısı (gerisi dalgalarla gelir)
    gelisHizi: [0.45, 0.18, 2.6],     // dalgada saniyede gelen yeni simge (ilk dalga)
    ilkBolumSimge: [18, 21, 23],      // 1., 2. ve 3. bölüm en az bu kadar simgeyle başlar (açılış boş durmasın)
    ilkBolumHiz: [0.5, 0.7],          // ... ve ilk dalgada saniyede en az bu kadar yeni simge gelir
    tertemizAra: 22,                  // "Tertemiz!" kutlaması en sık bu kadar saniyede bir
    tertemizMola: 8,                  // molada son çöp de atılırsa bu kadar saniye geçmişse yine kutlanır
    takimEnAz: 3,                     // kutudakilerin hepsi aynı türse ve en az bu kadarsa ...
    takimCarpan: 2,                   // ... puan bu kat
    takimTurleri: ['klasor', 'belge', 'metin', 'resim', 'video', 'muzik', 'program', 'arsiv', 'sunum', 'tablo'],
    takimKume: 0.6,                   // gelen kümenin tek türden olma olasılığı
    /* Bölüm hedefleri: sıra 10 bölümde bir döner, "tip" bölümlerinin dosya türü her seferinde değişir.
       Oranlar: bölümde gelen simgelerin kaçta kaçı hedef olur (2 tik için yarısı yeter) */
    hedef: {
      sira: ['tip', 'takim', 'tip', 'kombo', 'kacan', 'tip', 'kombo', 'virus', 'tip', 'takim'],
      tipSirasi: ['resim', 'muzik', 'video', 'belge', 'klasor', 'sunum', 'program', 'tablo', 'arsiv', 'metin'],
      tip: 0.21,                      // istenen türden dosya sayısı
      takim: [3.5, 0.3, 8],           // aynı türden kutu sayısı: 1. bölümde, her bölümde artış, sınır
      kombo: [6, 0.4, 16],            // tek kutudaki dosya: 1. bölümde, her bölümde artış, sınır
      kacan: 0.7, virus: 0.4,         // gelen kaçanların ve virüslerin ne kadarı
      kumeOrani: 0.35,                // hedefin türünden küme gelme olasılığı (yoksa hedef tutmaz)
      tikPuan: 40,                    // ilk kez alınan 2. ve 3. tikin her birine Gelişim Puanı
      tekrarOran: 0.25,               // geçilmiş bölümü yeniden oynayınca puanın bu kadarı kalır
      pencereEnAz: 20, pencereEnCok: 200,   // Bölümler penceresinde en az / en çok kaç klasör durur
    },
    // Bölümler penceresinden alınan tek kullanımlık güçler (bölüm başına bir tane)
    ozel: {
      turler: ['temizle', 'rahatsiz', 'guvenli'],
      acilis: 5,                      // bu bölüm geçilince satışa çıkar
      taban: 60, artis: 12,           // fiyat = taban + artış x bölüm (bir bölümün kazancının dörtte biri kadar)
      silOran: 0.5,                   // Disk Temizleme çöplerin ne kadarını siler
    },
    gucDoluPuan: 25,                  // güç yuvaları doluyken kazanılan güç bu kadar puana döner
    bosEkranEsik: 2,                  // masaüstünde bu kadar ya da daha az simge varken Seri'nin süresi durur (atacak bir şey yok)
    azEkranEsik: 4,                   // masaüstünde bu kadar ya da daha az simge kalırsa ...
    bosEkranHiz: 4,                   // ... yeni simgeler bu kat hızlı gelir (boş ekranda bekleme olmasın)
    dalgaCarpan: [1, 1.5, 2],         // 1., 2. ve 3. dalgada gelisHizi'nın çarpanı: her dalga öncekinden kalabalık
    davetGecikme: 1.4,                // molada çöp yarıdan doluysa Boşalt tuşu bu kadar sn sonra çıkar
    dalgaCarpanGec: [1, 1.25, 1.45],  // ... 10. bölümden 18. bölüme doğru buna iner (geç bölümler zaten kalabalık)
    dalgaCarpanGecis: [10, 18],
    dalgaCarpanRahat: [1, 1.2, 1.4],  // ... Rahat modda daha yumuşak
    // Dalganın nefesi: [dalganın hangi oranına kadar, geliş hızı çarpanı]. Sakin başlar, kabarır, sonunda nefes verir.
    dalgaAkis: [[0.2, 0.55], [0.47, 1], [0.8, 1.7], [1, 0.35]],
    gucDalgaSimge: 10,                // dalga sonu gücü sonraki dalgada verilir: masaüstünde bu kadar simge birikince ...
    gucDalgaEnGec: 11,                // ... ya da dalganın bu saniyesinde (hangisi önce gelirse)
    yuzmeHizi: [9, 2.4, 46],          // simgelerin yüzme hızı (piksel/saniye) – yavaş başlar
    simgeBoyut: [1.24, -0.04, 0.8],   // simge büyüklüğü çarpanı – 1. bölümde büyük, sonra küçülür
    kacanOran: [0.07, 0.02, 0.2],     // yeni simgenin kaçan çöp olma olasılığı (kacanBaslar'dan itibaren)
    bolunenOran: [0.06, 0.02, 0.18],  // bölünen çöp olasılığı
    virusOran: [0.035, 0.015, 0.12],  // virüs olasılığı
    onemliDalga: [1, 0.34, 5],        // her dalgada gelen önemli dosya sayısı (aşağı yuvarlanır)
    kacanBaslar: 2,            // kaçan çöpler bu bölümden itibaren gelir
    bolunenBaslar: 3,          // bölünen çöpler
    virusBaslar: 4,            // virüsler
    ogreticiOnemliDalga: 2,    // 1. bölümde önemli dosya ilk kez bu dalgada gelir
    gelisGrup: [2, 5],                // simgeler bu kadarlık kümeler hâlinde düşer (1. bölümde en çok 2)
    grupYayilma: [0.5, 0.42],         // kümenin yayılması: seçim kutusunun kenarının bu katı (x, y)

    // ---- Özel simgeler ----
    kacanMenzil: 125,          // imleç bu kadar yaklaşınca kaçan çöp kaçar (piksel, ekran ölçeğiyle)
    kacanIvme: 900,            // kaçış ivmesi
    kacanEnHiz: 175,           // kaçarken en fazla hız
    bolunmeSure: [13, 20],     // bölünen çöp bu kadar saniye atılmazsa ikiye bölünür
    bolunmeUyari: 3,           // bölünmeden önceki son saniyelerde titrer
    virusBozulma: 4.5,         // virüs çöpe girerse çöp kutusu bu kadar saniye bozuk kalır
    ciftTikSure: 0.45,         // virüsü patlatmak için iki tık arası en fazla süre
    onemliYavasSure: 0.9,      // önemli dosya atılınca her şey bu kadar saniye yavaşlar
    onemliYavasOlcek: 0.3,     // yavaşlama oranı

    // ---- Güçler ----
    gucYuvasi: 1,              // aynı anda taşınabilen güç sayısı (Mağaza'da artacak)
    gucDalgaSans: 0.65,        // dalga bitince güç kazanma olasılığı
    gucKomboKademe: 2,         // bu kademede (büyük) ya da üstünde kombo yapınca güç kazanılır
    gucAgirlik: { hepsiniSec: 1, yavaslat: 3, buyukKutu: 3 }, // hangi güç ne sıklıkla gelir (Ctrl+A nadir)
    yavaslatSure: 5,           // Boşluk: zaman kaç saniye yavaşlar
    yavaslatOlcek: 0.35,       // yavaşlarken simgelerin hızı (1 = normal)
    buyukKutuSure: 15,         // Büyük Kutu kaç saniye sürer
    buyukKutuKademe: 1,        // kutu kaç kademe büyük sayılır

    // ---- Bölüm kaybı ----
    tasmaSimge: 70,            // kaybedince ekrana "taşan" simge sayısı (gösteri için)

    // ---- Bölüm dertleri (js/dertler.js) ----
    dert: {
      baslar: 2,               // ilk dert bu bölümde
      kolayBolum: 4,           // bu bölüme kadar dertler Rahat moddaki kolay sayılarıyla gelir (oyuncunun kutusu daha küçük)
      sira: ['kardes', 'kopyala', 'elektrik', 'paylasim', 'pencereler', 'patron'], // 2, 3, 4, 5, 6, 7. bölüm; sonrası karışık, her 5 bölümde bir patron
      dalga: 2,                // dert kaçıncı dalgada gelir (patron hep son dalgada)
      an: 5,                   // dalga başladıktan kaç saniye sonra
      tanitim: 2.4,            // üstteki şerit bu kadar saniye büyük durup ne yapacağını anlatır; dert ve süresi ondan sonra başlar
      puan: 150,               // derdi atlatınca verilen puan (dertte ayrıca yazmıyorsa)
      kardes: {
        sure: 27,              // kardeş en çok kaç saniye kalır (Rahat mod: sureRahat)
        sureRahat: 28,
        hedef: 6,              // kaç kez kovalanınca pes eder (Rahat mod: hedefRahat)
        hedefRahat: 3,
        enCokKayip: 2,         // en çok kaç dosyayı çöpe atar, sonra dosyayla yalnızca oynar
        enCokKayipRahat: 1,
        enCokGetir: 5,         // masaüstünde önemli dosya yoksa en çok kaç tane gelir
        ilkBekleme: 0.7,       // uyarıdan kaç saniye sonra ilk kez görünür
        gelSure: 1.9,          // kenardan dosyaya varması (saniye)
        gelSureRahat: 2.4,
        tasiSure: 3,           // dosyayı çöpe taşıması (saniye)
        tasiSureRahat: 9,
        hizlanma: 0.82,        // her kovalayışta gelme ve taşıma süresi bununla çarpılır
        kacSure: 0.9,          // kaçıp ekrandan çıkması (saniye)
        nefes: 0.8,            // ekran dışında kaç saniye bekler
        nefesRahat: 1.3,
        sevinme: 1.1,          // dosyayı atınca kaç saniye zıplar
        pesDurma: 1.1,         // pes edince önce kaç saniye bayrak sallar
        pesYurume: 0.9,        // sonra kaç saniyede çıkar
        anneOnce: 1.7,         // süre bitmeden kaç saniye önce annesi çağırır
        yaricap: 52,           // imlece ne kadar yakın tık sayılır (fare, piksel)
        yaricapDokunma: 66,    // aynısı parmak için
        sallanma: 26,          // giderken ne kadar yalpalar (piksel)
        birakmaHizi: 260,      // bırakılan dosya çöpten uzağa bu hızla seker
        sozSure: 1.7,          // konuşma balonu kaç saniye durur
      },
      kopyala: {
        sure: 20,              // yağmur + toparlama süresi
        hedef: 36,             // bu kadar kopya atılırsa dert atlatılır (Rahat mod: hedefRahat)
        hedefRahat: 20,
        toplam: 48,            // en çok kaç kopya yağar
        yigin: 8,              // bir seferde üst üste konan kopya sayısı
        aralik: 1.5,           // iki yığın arası (saniye)
        kayma: 13,             // yığında her kopya bu kadar piksel sağa ve aşağı kayar (ekran ölçeğiyle)
        dolulukTavani: 0.6,    // masaüstü bu kadar doluysa yeni kopya yağmaz
      },
      elektrik: {
        sure: 22,              // elektrik kaç saniye kesik kalır
        hedef: 14,             // karanlıkta bu kadar çöp atılırsa elektrikler gelir (Rahat mod: hedefRahat)
        hedefRahat: 7,
        bolluk: 2.2,           // masaüstünde en az hedefin bu kadar katı çöp olsun (eksiği kenardan gelir)
        karanlik: 0.94,        // karanlığın koyuluğu (0–1)
        karanlikRahat: 0.84,
        isik: 165,             // fener yarıçapı (ekran ölçeğiyle, piksel)
        isikEnAz: 92,          // küçük ekranda en az bu kadar piksel (parmak ışığı kapatmasın)
        rahatIsik: 1.3,        // Rahat modda fener bu kadar kat geniş
        kutuBuyume: 0.3,       // kutu çizerken ışık en çok bu oranda büyür
        takip: 13,             // fenerin imleci izleme hızı (küçük = daha gecikmeli)
        fenerAn: 1.35,         // fener kesintiden kaç saniye sonra yanar
        acilma: 0.45,          // elektrik gelince aydınlanma süresi (saniye)
        goz: 6,                // karanlıkta aynı anda en çok kaç çöpün gözü parlar
        isikAcik: 0.1,         // fenerin sarı tonu: açık görünüm
        isikKoyu: 0.2,         // karanlık görünüm (koyu duvar kâğıdında fark belli olsun)
        katman: 0.4,           // karanlık katmanın çözünürlük oranı (küçük = telefonda daha hızlı)
      },
      paylasim: {
        sure: 30,              // ekran paylaşımı kaç saniye sürer (Rahat mod: sureRahat)
        sureRahat: 34,
        turlar: ['video', 'muzik', 'resim'],   // öğretmenin sırayla bakacağı dosya türleri
        hedef: 4,              // her turda o türden kaç dosya atılmalı (Rahat mod: hedefRahat)
        hedefRahat: 3,
        yedek: 3,              // ekranda hep gerekenden bu kadar fazla işaretli dosya bulunur
        demet: 3,              // yeni dosyalar kaçarlı gruplar halinde gelir
        demetAra: 50,          // gruptaki dosyaların arası (piksel, ekran ölçeğiyle)
        yavas: 0.4,            // işaretli dosyalar normal hızın bu kadarıyla yüzer
        ilkAra: 0.7,           // ilk istekten önceki bekleme (saniye)
        ara: 1,                // iki tur arası: öğretmenin başparmağı
        sonAra: 0.9,           // son turdan sonra derdin bitişine kadar
        sonBakis: 1.6,         // süre bitmeden bu kadar önce öğretmen ekrana döner
        degilAra: 6,           // "Bu değil!" en sık kaç saniyede bir yazar
        itme: 130,             // pencerenin arkasında kalan simge bu hızla dışarı süzülür
        dolulukTavani: 0.7,    // masaüstü bu kadar doluysa yeni dosya gelmez, duranlar o türe döner
        kenar: 12,             // pencerenin ekran kenarına uzaklığı
        darEn: 760, darBoy: 520,   // ekran bundan küçükse pencere kısa ve yatay olur
        darGenislik: 268,      // küçük pencerenin en büyük genişliği
      },
      pencereler: {
        sure: 24,              // pencereler kaç saniye boyunca açılmaya devam eder
        sureRahat: 26,         // Rahat modda
        veda: 1.5,             // süre dolunca el sallayıp gitmeleri (saniye, sürenin üstüne eklenir)
        hedef: 10,             // bu kadar pencere kapatılırsa dert atlatılır
        hedefRahat: 7,
        enCok: 6,              // aynı anda en çok açık pencere
        enCokTelefon: 4,       // küçük ekranda (genişlik < 700 px ya da yatay tutulan telefon)
        enCokRahat: 3,
        ilkDalga: 3,           // baştaki fışkırma: bu kadar pencere hızlı hızlı gelir
        ilkAralik: 0.22,
        aralik: 0.85,          // sonraki pencereler kaç saniyede bir açılır
        aralikRahat: 1.3,
        sira: ['duz', 'duz', 'kacak', 'duz', 'bolunen', 'duz', 'yukleniyor', 'duz', 'soran'], // türler bu sırayla döner
        siraRahat: ['duz', 'duz', 'duz', 'bolunen'],
        kacakBekle: 0.35,      // kaçak pencere açılır açılmaz zıplamasın (saniye)
        kacakSoluk: 0.45,      // zıpladıktan bu kadar sonra "yoruldum" der
        kacakAz: 110, kacakCok: 230, // zıplama uzaklığı (piksel)
        yuklemeBekle: 6,       // %99'daki pencere bu kadar bekletilirse vazgeçip kendi kapanır (sayılmaz)
        puanKapat: 5,          // her kapatılan pencere; art arda kapatınca katlanır
        seriSure: 1.3,         // iki kapatma arası bundan kısaysa seri sürer
        seriTavan: 3,          // puan en çok bu kadar katlanır
        zincirAra: 0.11,       // başarıda kalan pencereler bu arayla patlar
        kenar: 8,              // pencerelerin ekran kenarına uzaklığı (piksel)
        ust: 80,               // üstteki görev şeridinin altı (piksel)
        copPayi: 14,           // çöp kutusunun çevresinde boş bırakılan pay (piksel)
        haberSure: 3.6,        // baştaki haber dururken onun altına pencere açılmaz
        aday: 40,              // yer ararken denenen nokta sayısı
        galeriSol: 400,        // efekt galerisinin sol paneli (piksel)
      },
      patron: {
        sure: 30,              // dev virüs kaç saniye kalır (başı dönükken süre akmaz sayılır, yarıda kesilmez)
        sureRahat: 36,         // Rahat modda
        puan: 400,
        can: 14,               // kaç vuruşta patlar (ilk gelişinde)
        canArtis: 2,           // her yeni gelişinde + bu kadar
        canEnCok: 34,          // ... ama en çok bu
        canRahat: 0.6,         // Rahat modda canın bu kadarı
        turPay: 0.65,          // bir baş dönmesinde canının en çok bu kadarı gider, sonra toparlanır (Rahat modda sınır yok)
        cember: [14, 10, 8],   // çevresine topladığı çöp sayısı (1., 2., 3. ve sonraki toparlanışında)
        cemberRahat: [10, 7, 6],
        sersemEsik: 3,         // çevresinde bu kadar çöp kalınca başı döner
        sersem: 5,             // başı kaç saniye döner (vurma zamanı)
        sersemRahat: 6,
        kucukKutu: 2.4,        // seçim kutusu en çok bu kadar simge boyuysa ...
        kucukKutuPay: 0.55,    // ... çemberdeki çöp sayısı bu katsayıyla azalır,
        buyukKutu: 6,          // ... kutu bu boya gelince azalma biter
        yaricap: 1.75,         // gövde yarıçapı (simge boyunun katı)
        enDar: 0.17,           // ... ve en çok ekran eninin bu oranı (telefon)
        icHalka: 1.15,         // iç halkanın gövdeden uzaklığı (simge boyu)
        disHalka: 2.45,        // dış halkanın gövdeden uzaklığı
        donus: 0.3,            // halkaların dönüş hızı (radyan/saniye)
        kutuYavas: 0.45,       // kutu çizilirken dönüş bu kata iner
        ustBosluk: 74,         // üst şerit için ayrılan yer (piksel)
        gelisSure: 0.8,        // yukarıdan inişi
        toplaSure: 0.8,        // çöplerin halkaya yerleşmesi
        ornekSure: 4.8,        // ilk atışa kadar gösterilen örnek kutu en çok bu kadar sürer
        dokunPay: 1.5,         // vuruş alanı (gövde yarıçapının katı)
        dokunEnAz: 64,         // ... en az bu kadar piksel (parmak)
        sisme: 0.9,            // patlamadan önceki şişme
        zafer: 1.1,            // patlamadan sonra dert bitene kadar
        zincir: 20,            // patlayınca çöpe giden en çok simge
        kacis: 1.7,            // süre bitmeden bu kadar önce kaçmaya başlar
        korkma: 0.5,           // ... önce bu kadar korkup durur
      },
    },

    // ---- Yedek disk: hata yapmadan açılan ödüllü mini oyun ----
    yedek: {
      ilkBolum: 3,             // ilk kez bu bölümde (kesin), sonraki bölümlerde şansa bağlı
      sans: 0.5,               // sonraki bölümlerde çıkma şansı
      dalga: 1,                // bu dalga bitince sorulur (dert 2. dalgada olduğu için çakışmaz)
      gecikme: 2.4,            // "Dalga tamam" yazısından kaç saniye sonra
      soruSure: 8,             // cevap verilmezse kendiliğinden geçer (saniye); cevap vermemenin cezası yok
      puan: 150,               // kurtarınca kazanılan puan (yanında bir de güç gelir)
      ceza: 100,               // kurtaramayınca giden puan (puan 0'ın altına düşmez)
      cezaCop: 12,             // kurtaramayınca masaüstüne yağan çöp (Rahat modda ceza ve çöp yarıya iner)
    },
  },

  /* ---------------- GELİŞİM MAĞAZASI (Aşama 6) ---------------- */
  gelisim: {
    // Her yükseltme basamak basamak alınır. fiyat[i] = (i+1). basamağın gelişim puanı (GP) bedeli.
    // Bölüm sonunda kazanılan GP: 50 + 25×bölüm + puan/10 + kombo×5 + korunan×10 + temizlik (en çok 60).
    // 1. bölümü bitiren oyuncu yaklaşık 150–250 GP kazanır; bu yüzden ilk basamakların hepsi
    // "bir bölümün kazancı" kadardır. Her bölümden sonra bir şey alınabilir.
    yukseltmeler: {
      kutu:      { fiyat: [50, 140, 350, 800, 1800, 4000, 9000, 20000], cm: [3.3, 4, 6, 8, 10, 13, 16, 20] }, // seçim kutusu (cm)
      kapasite:  { fiyat: [80, 220, 600, 1500, 3500, 8000, 18000], deger: [25, 30, 40, 50, 65, 80, 100] }, // çöp kutusu kapasitesi
      bosaltma:  { fiyat: [90, 250, 700, 1800, 4500, 11000], sure: [2.6, 2.2, 1.8, 1.4, 1.0, 0.7] },       // boşaltma süresi (sn)
      hiz:       { fiyat: [100, 300, 800, 2200, 6000], ucus: [0.9, 0.8, 0.7, 0.62, 0.55], yavas: [0.85, 0.7, 0.55, 0.42, 0.3] }, // uçuş süresi çarpanı, kutu çizerken yakındaki simgelerin hız çarpanı
      copSayisi: { fiyat: [400, 2500, 12000], adet: [2, 3, 4] },                                        // çöp kutusu sayısı (her biri kendi köşesinde)
      yuva:      { fiyat: [600, 5000], adet: [2, 3] },                                                  // aynı anda taşınan güç sayısı
    },
    sira: ['kutu', 'kapasite', 'bosaltma', 'hiz', 'copSayisi', 'yuva'], // mağazada kartların sırası
    koseler: ['sagAlt', 'solAlt', 'sagUst', 'solUst'],  // çöp kutularının köşeleri (sırayla)
    onemliKutuArtis: 0.25,     // kutu basamağı başına, dalga başına gelen önemli dosya artışı (aşağı yuvarlanır)
    sinirsizBasamak: 9,        // kutu kademesi listesinde "Sınırsız" kademesinin sırası (kutuKademeleriCm uzunluğu)
    gelisimPuaniTavan: 999999999, // bozuk/oynanmış kayıtta GP bu sayıyı geçemez (menü taşmasın)
    sinirsizFiyat: 900000,     // Sınırsız Kutu: GP bedeli (denge hesabı: araclar/denge.html)
    // Son Sınav: 20×20 basamağı alınınca açılır. Çok kalabalık, çok hızlı; önemli dosya atılırsa kaybedilir.
    sinav: {
      parametre: { baslangic: 110, gelisHizi: 2.6, hiz: 46, boyut: 0.8, kacan: 0.2, bolunen: 0.18, virus: 0.12, onemli: 7, dalgaSayisi: 3, dalgaSure: 32, dalgaCarpan: [1, 1.03, 1.06] },
    },
    // BALANS NOTU (araclar/denge.html aynı hesabı yapar ve bu sayıları kendisi üretir):
    //  • Bir bölüm ≈ 100 sn oynanır; mini oyunlar ve ekranlarla ≈ 2,5–3,5 dk sürer.
    //  • Bir bölümün ortalama kazancı ≈ 150 + 40×bölüm GP (1. bölümde ≈ 200, 20. bölümde ≈ 1000, 40. bölümde ≈ 1500).
    //  • Bütün küçük yükseltmelerin toplamı ≈ 116 bin GP. Sınırsız Kutu bunun yaklaşık 7-8 katı (900 bin GP).
    //  • Sınırsız Kutu'ya ulaşma süresi (tahmin): yeni başlayan ≈ 100 saat, ortalama ≈ 60 saat,
    //    iyi oyuncu ≈ 30 saat, uzman ≈ 16 saat. Son Sınav 20×20 kutu alınınca açılır (ortalama oyuncuda ≈ 5. saat).
  },

  /* ---------------- YENİDEN DOĞUŞ (Aşama 7) ---------------- */
  kullanici: {
    enFazla: 16,                // kullanıcı adı en çok bu kadar karakter (emoji tek karakter sayılır)
    adlaHitapOlasilik: 0.4,     // özel anlarda ad kullanma olasılığı (her cümlede değil)
    karsilamaSure: 3200,        // "Tekrar hoş geldin" yazısı ekranda kalma süresi (ms)
  },
  dogus: {
    yildizTaban: 3,            // her doğuşta sabit Doğuş Yıldızı
    yildizBolumBasi: 5,        // Sınırsız Kutu'dan sonra doğmadan önce oynanan her bu kadar bölüm için +1 yıldız
    kaosPlusCarpan: 2,         // Kaos+ açıkken kazanılan yıldız çarpanı
    // Her tırmanışın (doğuşlar arası) puan kazanç çarpanı: 0. tırmanış 1×, 1. doğuştan sonra 1,5× ...
    // En fazla son değer kullanılır. Kalıcı Mağaza'nın Altın Puan'ı (+%100) bunun üstüne biner,
    // yani en iyi hâlinde tırmanış ilk tırmanışın yaklaşık dörtte biri sürer (uzman için yaklaşık 4 saat):
    // "birkaç saatin altına asla inmez". Son Sınav her tırmanışta yeniden geçilmelidir.
    tirmanisCarpani: [1, 1.5, 1.8, 2, 2],
    // Onay zinciri
    zincirMin: 10, zincirMax: 20,   // kaç kez onaylamak gerekir (rastgele)
    evetKacma: 0.45,           // "Evet" tuşunun bir tıklamada kaçma/küçülme/ışınlanma olasılığı (zincirin ortasında en yüksek)
    evetEnAzTikSure: 2.5,      // "Evet" kaçsa da en geç bu kadar saniye içinde tıklanabilir olur
    // Unvanlar: doğuş sayısı bu eşiğe ulaşınca yeni unvan
    unvanEsikleri: [0, 1, 3, 5, 8],
    // Doğuş animasyonu süreleri (sn)
    anim: { titre: 1.1, cekim: 1.4, karar: 0.6, yeniden: 2.8, acilis: 1.2, yildiz: 2.0 },
    // Kalıcı Mağaza (Doğuş Yıldızı ile). fiyat[i] = (i+1). kademenin yıldız bedeli. Tavanlar bilerek düşüktür:
    // avantajlar oyuncuya yardım eder ama oyunu onun yerine oynamaz; önemli dosya gerilimi hep kalır.
    kalici: {
      altinPuan:   { fiyat: [2, 3, 5, 8], artis: 0.25 },                 // bölüm sonu puanı her kademede +%25 (en çok +%100)
      hizliBasla:  { fiyat: [2, 4, 6, 10], cm: [3.3, 4, 6, 8] },           // yeni turda kutu bu boyutta başlar (en çok 8×8 cm)
      geriYukle:   { fiyat: [3, 6], hak: [1, 2] },                       // bölüm başına geri yükleme hakkı (en çok 2)
      uyariIsigi:  { fiyat: [3] },                                       // kutu önemli dosyayı içine alınca kenar kırmızı yanar
      otoBosalt:   { fiyat: [4, 8], sure: [1, 0.5] },                    // 1: kendiliğinden boşalır; 2: iki kat hızlı
      supurge:     { fiyat: [4, 8, 14], aralik: [26, 19, 13], adet: [3, 5, 8] }, // ara sıra gelen süpürge: aralık (sn), topladığı çöp
      miniSure:    { fiyat: [2, 4, 7], ek: [5, 10, 15] },                // mini oyunlarda ek süre (sn)
      gucleBasla:  { fiyat: [3, 8], adet: [1, 2] },                      // her bölüme bu kadar rastgele güçle başla
      komboUstali: { fiyat: [3, 5, 9], artis: [0.03, 0.06, 0.1] },       // kombo çarpanı artışına eklenen
    },
    kaliciSira: ['altinPuan', 'hizliBasla', 'geriYukle', 'uyariIsigi', 'otoBosalt', 'supurge', 'miniSure', 'gucleBasla', 'komboUstali'],
    // Yeni içerikler doğuş sayısına bağlıdır
    icerik: { geceTemasi: 1, bomba: 1, miknatis: 2, gunluk: 3, kaosPlus: 5 },
    bombaYaricap: 95,          // Bomba Klasör: seçilince çevresindeki simgeleri de toplar (piksel, ekran ölçeğiyle)
    bombaOran: 0.05,           // yeni çöpün Bomba Klasör olma olasılığı
    miknatisYaricap: 190,      // Mıknatıs Dosya: yakındaki simgeleri çeker
    miknatisKuvvet: 120,       // çekim ivmesi
    miknatisOran: 0.04,
    // Kaos+ zorluğu: daha zor (simge sayısı, hız, önemli dosya)
    kaosPlus: { baslangic: 1.25, gelisHizi: 1.3, hiz: 1.2, onemliEk: 1 },
    // Süpürge Yardımcısı
    supurgeHiz: 330,           // süpürge hızı (piksel/sn)
    supurgeBeklemeSure: 0.5,   // bir çöpü süpürürken bekleme (sn)
    // Geri Yükle: kutu hakkı olan oyuncuya sorulur
    geriYukleSoruSure: 6,      // seçim penceresi kendiliğinden "mini oyun"a döner (sn)
    // Görünüş ödülleri: yıldız bedelleri (tavan yok, sadece güzellik). Yeni görünüşler eklemek için bu listeye ekle.
    gorunum: {
      cop:   { altin: 3, roket: 5, karadelik: 8, canavar: 8 },
      tema:  { gece: 0, okyanus: 4, orman: 4 },          // gece: 1. doğuşta ücretsiz
      kutu:  { gokkusagi: 3, ates: 4, yildizToz: 4 },
      simge: { neon: 4, pastel: 3, retro: 4 },
      efekt: { kalp: 3, yildiz: 3, konfeti: 3 },
    },
  },

  /* ---------------- GELİŞTİRİCİ MODU (Aşama 6) ---------------- */
  gelistirici: {
    // Şifrenin KENDİSİ hiçbir yere yazılmaz; sadece "onek + şifre" metninin SHA-256 özeti burada durur.
    // Yeni şifre için araclar/sifre-ozeti.html sayfasını aç, çıkan özeti aşağıya yapıştır.
    sifreOzeti: '50556d2b14df7fa11e262a598b3d62f36eb2e5d1a8e01598a022621fd397c869',
    onek: 'masaustu-kaosu-gelistirici:',
    beklemeArtis: 2,           // her yanlış denemede bekleme (sn): 1. yanlış 2 sn, 2. yanlış 4 sn ...
    enCokYanlis: 5,            // bu kadar yanlıştan sonra bu oturumda kilitlenir
    kayitAnahtari: 'masaustuKaosu.gelistirici', // geliştirici modunun ayrı kaydı (normal kayda dokunmaz)
  },

  /* ---------------- ÇEVRİMİÇİ SAYAÇ (Aşama 11) ---------------- */
  // "Bu başarımı alan kaçıncı kişisin?" için ücretsiz Supabase servisi. Kurulum: README, "Çevrimiçi sayaç".
  // Aşağıdaki iki yer BOŞSA sayaç kapalıdır ve oyun her şeyiyle internetsiz çalışır.
  // Buraya yazılacak "anahtar", Supabase'in HERKESE AÇIK (anon / publishable) anahtarıdır. Gizli değildir.
  // ASLA "service_role" / "secret" anahtarını buraya yazma!
  sayac: {
    acik: false,               // false = sayaç kapalı, yeni bir şey gönderilmez (deneme dönemi); yalnızca daha önce istenmiş bir silme bekliyorsa o gider. Oyun duyurulunca supabase/kurulum.sql dosyasını bir kez daha çalıştırıp true yap; gizlilik.html ve metinler.js'teki "şu an kapalı" cümlelerini de kaldır
    url: 'https://gitnyrzsuigtxvteufen.supabase.co',                   // Supabase'deki Project URL (değişirse index.html'deki connect-src de değişmeli)
    anahtar: 'sb_publishable_8iF7y1gJWAsnF8iq7YbxmQ_FOSNrZlL', // herkese açık (publishable) anahtar
    yalnizSite: 'bilsemprojegrubu.github.io', // sayaç yalnızca bu sitede çalışır; dosyaya çift tıklayınca, testlerde ve otomatik denemelerde kimse sayılmaz ('' = her yerde)
    zamanAsimi: 7,             // bir istek bu kadar saniyede cevap vermezse vazgeçilir
    tekrarSaniye: 90,          // internet yoksa/servis hata verirse bekleyen başarımlar bu aralıkla yeniden denenir
    enCokDeneme: 40,           // bir oturumda en çok bu kadar yeniden denenir
    oncuEsigi: 10,             // ilk 10 kişiye "Öncü"
    cerceveEsigi: 100,         // ilk 100 kişiye özel çerçeve
    yuzdeEnAzOyuncu: 50,       // oyuncu sayısı bundan azsa yüzde gösterilmez
  },

  /* ---------------- MİNİ OYUNLAR (önemli dosya çöpe gidince) ---------------- */
  sorular: {
    // Ödev sorularının zorluğu bölümle artar. [bu bölümden itibaren, [kolay, orta, zor] ağırlıkları]
    zorluk: [
      [1, [0.85, 0.15, 0]],
      [4, [0.5, 0.42, 0.08]],
      [8, [0.25, 0.5, 0.25]],
      [13, [0.12, 0.43, 0.45]],
    ],
  },
  mini: {
    acilisGecikme: 0.9,        // önemli dosya çöpe girdikten kaç saniye sonra pencere açılsın
    dolulukHizi: 0.5,          // mini oyun sırasında masaüstü bu oranda (yarı hızda) dolar
    puanBasari: 100,           // kurtarınca kazanılan bonus puan
    puanCeza: 150,             // kurtaramayınca kaybedilen puan
    gpBasari: 15,              // kurtarılan her dosya için bölüm sonunda ek gelişim puanı
    rahatSureCarpan: 2,        // Rahat mod açıkken her mini oyunun süresi bu kat uzar (ayak/kapı/saat sesleri de kapanır)
    sonSaniyeler: 5,           // son kaç saniyede saat tıklasın
    kilPayi: 4,                // bu kadar saniye ya da daha az kala kurtarınca "son anda" yazar
    damgaAni: 0.42,            // KURTARILDI damgası kaç saniye sonra dosyanın üstüne insin
    titresim: { iyi: 14, kotu: [25, 40, 25], tak: 35, tik: 8 },   // dokunarak oynarken titreşim (milisaniye)
    basariSure: 2.2,           // KURTARILDI sahnesi kaç saniye kalsın (tıklayınca geçer)
    sonucSure: 3.1,            // yakalandın sahnesi kaç saniye kalsın: teselli yazısı okunabilsin (tıklayınca geçer)
    gecEnAz: 0.5,              // sahne en erken bu kadar saniye sonra tıklayınca geçilir (damgaAni'nden büyük olmalı)
    otomatikBasla: 1.8,        // ilk kez değilse giriş ekranı kaç saniye sonra kendiliğinden başlasın
    sureler: {                 // her mini oyunun süresi (saniye, 30–45 arası)
      foto: 35, odev: 45, ritim: 32, kayit: 40, sifre: 40, sunum: 40, sistem: 30,
    },
    foto: {
      hedef: 0.72,             // kazanmak için gereken benzerlik (0–1)
      yakinlik: 14,            // çizginin bu kadar piksel yakınından geçmek "üstünden geçmek" sayılır
      isabetPayi: 22,          // bundan uzaktaki mürekkep "çizgi dışı" sayılır
      isabetEsik: 0.8,         // mürekkebin bu oranı çizgiye yakınsa ceza yok; altındaysa benzerlik (isabet/eşik)^1,5 kadar düşer (karalamayı engeller)
      ornekAralik: 6,          // çizgiler kaç pikselde bir örneklensin
      seyir: 1100,             // tamamlanan resim bu kadar milisaniye görünür, sonra sonuç sahnesi gelir
    },
    odev: { soruSayisi: 3, gereken: 2, aciklamaSure: 7 }   /* açıklamayı rahat okumak için 7 sn; tıklayınca hemen geçilir */,
    ritim: {
      bpm: 112,                // şarkının hızı
      dusmeSure: 1.5,          // nota yukarıdan çizgiye kaç saniyede iner
      mukemmel: 0.07,          // ± saniye: "Harika!"
      iyi: 0.15,               // ± saniye: "İyi"
      kacirmaBozulma: 0.11,    // kaçan her nota şarkıyı bu kadar bozar (1 = tamamen bozuk)
      vurusOnarma: 0.025,      // tutturulan her nota bozulmayı bu kadar azaltır
      tuslar: ['d', 'f', 'j', 'k'],
    },
    kayit: { izgara: 3, yapisma: 34 }, // 3×3 yapboz; parça doğru yerin bu kadar pikseline bırakılınca yerine oturur
    sifre: { uzunluklar: [4, 6, 8], gosterTaban: 1.6, gosterHarfBasi: 0.35 },
    sistem: { gereken: 12, tusSure: [2.0, 1.1], yanlisGeri: 1, tuslar: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'] },
    gunluk: {
      sure: 0,               // genel süre (saniye): aşağıda, turların gerçek süresinden hesaplanır (çubuk gerçeği göstersin)
      sureTampon: 2,         // süre çubuğu son turdan bu kadar saniye uzun sürer (tur bitmeden süre bitmesin)
      gelSure: 0.8,          // kardeşin kapıdan girişi: bu sürede henüz bakmıyor (saniye)
      tasimaGecikme: 0.4,    // günlük yeni yere bırakılınca "taşınma" gecikmesi (saniye)
      bakSure: 1.1,          // kontrol anında sonucu gösterme süresi (saniye)
      araSure: 1.3,          // turlar arası bekleme (saniye)
      yerSayisi: 6,          // saklanma yeri sayısı
      turlar: [
        { tip: 'sabit', ipucuSure: 4.5 },                         // yer baştan belli; 4.5 sn zamanın var
        { tip: 'kayan', ipucuSure: 3.8, kayma: 0.5 },             // bakış her 0.5 sn’de iki yer arasında kayar
        { tip: 'son', ipucuSure: 3.6, sonSure: 1.4, tuzak: 0.6 }, // son 1.4 sn’de yön değişir; %60 ihtimalle günlüğün durduğu yere
      ],
    },
  },

  /* ---------------- EFEKTLER ---------------- */
  efekt: {
    parcacikMaks: 2600,        // aynı anda ekrandaki en fazla parçacık (performans için)
    sarsintiMaks: 15,          // en güçlü ekran sarsıntısı (piksel)
    sarsintiSonme: 1.7,        // sarsıntının sönme hızı
    yaziMaks: 24,              // aynı anda en fazla uçan yazı
  },

  /* ---------------- BAŞARIMLAR ---------------- */
  basarim: {
    kartSure: { siradan: 2.6, nadir: 4.2, destansi: 5.4, efsanevi: 6.6 }, // kutlamanın ekranda kalma süresi (sn)
    konfeti: { siradan: 0, nadir: 60, destansi: 120, efsanevi: 220 },     // nadirliğe göre konfeti miktarı
    oturumOzetMinKlasor: 100,  // menüye dönünce "bugün N klasör attın" özeti için en az atılan klasör
    ipucuKalan: 0.01,          // hedefe bu orandan az kaldıysa "şuna az kaldı" ipucu (sayaçlı başarımlarda)
    ipucuKalanKombo: 5,        // kombo başarımlarında: hedefe en fazla bu kadar kaldıysa ipucu
    molaDakika: 30,            // aralıksız bu kadar dakika oynanınca nazik mola hatırlatması
    molaSifirlaDakika: 3,      // oyundan bu kadar dakika uzak durulursa mola sayacı sıfırlanır
    molaTekrarDakika: 45,      // hatırlatmadan sonra yeniden hatırlatma aralığı
    anneSayisi: 5,             // "Anne Geliyor!" için gereken yakalanma
    odevDusmaniSayisi: 3,      // "Ödev Düşmanı" için aynı bölümde ödev atma sayısı
    virusSeverSayisi: 10,      // "Virüs Sever" için çöpe düşen virüs sayısı
    virusAvcisiSayisi: 100,    // "Virüs Avcısı" için patlatılan virüs sayısı
    temizSeriSayisi: 10,       // "Temiz Eller" için üst üste temiz bölüm
    kilpayiDoluluk: 0.92,      // "Kılpayı": bölüm bitişinde doluluk en az bu kadar
    ressamSure: 20,            // "Usta Ressam": fotoğraf mini oyununu en fazla bu kadar saniyede bitir
    odevCanavariSure: 20,      // "Ödev Canavarı": 3 soruyu en fazla bu kadar saniyede çöz
    zincir10Sayisi: 10,        // "Bıktım Ama Yaptım": zincir tamamlama sayısı
    firtinaSeviye: 10,         // "Fırtına Şefi": tek elde ulaşılacak seviye (madalya puanları firtina.madalya'dadır)
    firtinaZincir: 6,          // "Domino": tek zincirdeki patlama sayısı
    seriDogusSayisi: 10,       // "On Canlı": doğuş sayısı
  },

  /* ---------------- PENCERE HAREKETLERİ (js/pencere.js, js/yerlesim.js) ---------------- */
  yerlesim: {
    acilisMs: 260, acilisBoyu: 0.88,     // pencere bu boydan büyüyerek açılır (1 = tam boy)
    kapanisMs: 170, kapanisBoyu: 0.9,    // kapanırken bu boya kadar küçülüp soluklaşır
    inisMs: 260, cikisMs: 320,           // görev çubuğuna inme / oradan çıkma süresi
    inisBoyu: 0.12,                      // görev çubuğu düğmesine varınca kalan boy
    gecisMs: 240,                        // büyütme, eski boy ve yaslama geçişi
    kenarPay: 14,                        // sürüklerken fare ekran kenarına bu kadar yaklaşınca yaslama alanı görünür (piksel)
    kosePay: 0.24,                       // kenarın üst ve alt bu kadarlık parçası köşe sayılır (çeyrek)
    cekmePay: 6,                         // yaslı pencere fare bu kadar oynayınca yerinden çıkar (piksel)
    tutmaPay: 110,                       // sürüklerken pencerenin en az bu kadarı ekranda kalır (piksel)
    enAzGen: 340, enAzYuk: 240,          // elle boyutlandırmada en küçük boy (piksel)
    tutamak: 8, tutamakIc: 3,            // kenardan tutma payı: pencerenin dışında / içinde (piksel)
    darGen: 720,                         // pencere bundan darsa içerik tek sütuna iner (piksel)
    duzenBekleMs: 450,                   // büyüt düğmesinin üstünde bu kadar bekleyince düzen kutucuğu çıkar
    onizleBekleMs: 400,                  // görev çubuğu düğmesinin üstünde bu kadar bekleyince önizleme çıkar
    kutucukKapanMs: 260,                 // fare ayrılınca kutucuklar bu kadar sonra kapanır
    genisEkran: 700, genisYuk: 520,      // yaslama, boyutlandırma ve kutucuklar yalnızca bundan büyük fareli ekranda
  },

  /* ---------------- KABUK: kilit ekranı, Başlat, görev çubuğu (js/kabuk.js) ---------------- */
  kabuk: {
    kilitMs: 420,              // kilit ekranının yukarı kayma süresi
    kilitTikYut: 400,          // kilidi açan dokunuşun ardından gelen tık bu süre içinde yutulur (ms)
    kilitCekme: 70,            // parmak bu kadar yukarı kayınca kilit açılır (piksel)
    girisMs: 1300,             // oturum açma ekranı kendiliğinden bu kadar sonra geçilir (tıklayınca hemen)
    parlakEnAz: 55,            // parlaklık en az bu olur (yüzde): ekran hiçbir zaman okunmaz hâle gelmez
    parlakKarartma: 0.5,       // parlaklık en azdayken ekranın üstüne binen siyahlık (0–1)
    mikaBekleMs: 70,           // duvar kâğıdı değişince yüzey renkleri bu kadar sonra yeniden alınır
    oneriSayisi: 4,            // Başlat'taki "Önerilen" satırı sayısı
  },

  /* ---------------- SES ---------------- */
  ses: {
    anaSes: 0.85,              // genel ses düzeyi (0–1)
    efektSes: 0.9,             // efekt sesleri varsayılan düzeyi
    muzikSes: 0.4,             // müzik varsayılan düzeyi
    ayniAndaMaks: 30,          // aynı anda en fazla kaç ses çalar (kakofoni olmasın)
    notaAraligiMs: 42,         // kombo merdiveninde iki nota arası süre: aynı anda inenler sıraya girer
    notaGecikmeMs: 110,        // sıradaki nota en çok bu kadar bekler, daha geç kalacaksa çalmaz
    gerilimTempo: 1.08,        // Kaos Modu'nun son dalgasında müziğin hızı (1 = normal)
    tikAraligiMs: 32,          // seçilme tıkı en sık kaç ms'de bir çalar
    duvarAraligiMs: 110,       // duvara çarpma sesi en sık kaç ms'de bir
    // Kombo merdiveni: Do majör pentatonik (Do Re Mi Sol La) – MIDI nota numaraları
    komboMerdiveni: [67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96],
    merdivenDongu: 5,          // merdivenin tepesine varınca son kaç notada dolaşılır
    // Uzun seride atışlar sırayla bu basamaklardan başlar (hep aynı notadan başlayıp takılmasın)
    merdivenCumle: [9, 10, 9, 8, 10, 11, 10, 8],
    // Her sesin kendi düzeyi (ses: 1 = normal) ve perdesi (perde: 0 = normal, +12 = bir oktav tiz).
    // Efekt galerisinde (araclar/efekt-galerisi.html) beğendiğin ayarı "Ayarları kopyala" ile alıp buraya yapıştır.
    // Örnek: efektAyar: { copGiris: { ses: 1.2, perde: 2 }, firlat: { ses: 0.8, perde: 0 } },
    efektAyar: {},
  },
};
