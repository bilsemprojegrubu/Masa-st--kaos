/* =====================================================================
   Masaüstü Kaosu – EFEKT GALERİSİ
   Oyundaki her animasyonu ve sesi tek başına oynatmak, kaydırıcılarla
   ayarlamak ve beğenilen ayarları ayarlar.js'ye taşımak için.
   Yeni bir efekt eklenince bu listeye de eklenir.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun, A = O.AYARLAR, Y = O.Y;
  const M = O.Masaustu, E = O.Efekt;
  const S = () => O.Ses;
  // Galeri gerçek oyun kaydına ASLA dokunmaz: kaydı ayrı bir (sahte) anahtara yazar
  O.Kayit.ANAHTAR = 'masaustuKaosu.galeriSahte';

  /* ---------- Galeri "modu": masaüstünde hep birkaç simge olsun ---------- */
  const G = O.Galeri = {
    hedef: 60,
    birikim: 0,
    guncelle(dt) {
      const eksik = G.hedef - (M.simgeler.length + M.ucanlar.length);
      if (eksik > 0 && !G.bekle) {
        G.birikim += dt * Math.max(25, eksik / 2);
        while (G.birikim >= 1 && M.simgeler.length + M.ucanlar.length < G.hedef) { G.birikim -= 1; M.kenardanEkle(Math.random() < 0.5 ? 'kenar' : 'yagmur'); }
      } else G.birikim = 0;
      if (O.Serbest.sov) O.Serbest.guncelle(dt);
      KS.galeriGuncelle(dt);
      O.Panel.adim(dt);           // kâğıt uçak
      O.SagTik.adim(dt);          // çöpe uçan simge
    },
    olay(ad, a, b, c) { KS.galeriOlay(ad, a, b, c); }, // galeride sayaç yok; Kaos parçaları çalışsın
    dokun: (x, y) => !!(O.Dertler && O.Dertler.dokun(x, y)),   // dev virüse vurma, kardeşin imlecini kovma
    cizSimgeUstu: (c, d, x, y) => KS.cizSimgeUstu(c, d, x, y),
    cizEkran: (c, W, H) => KS.cizEkran(c, W, H),
  };
  const KS = O.Kaos;

  /* Mini oyun yardımcıları (galeride puan/kayıt yok, sadece görüntü ve ses) */
  const MO = O.MiniOyun;
  function miniAc(id) { MO.baslat(id, { bitince: () => {} }); }
  function miniBaslamis(id, sonra) {
    if (!MO.aktif || MO.aktif.id !== id || MO.aktif.durum === 'sonuc') miniAc(id);
    const dene = () => { if (!MO.aktif || MO.aktif.id !== id) return; if (MO.aktif.durum === 'giris') MO.basla(); if (MO.aktif.durum === 'oyun') sonra(MO.aktif.oyun); };
    setTimeout(dene, 450);
  }
  function miniDemo(id, f) { miniBaslamis(id, f); }

  /* Çöp Fırtınası patlamaları (kayıt ve puan yok) */
  function firtinaPatlat(tur, adet) {
    const FR = O.Firtina, m = merkez();
    FR.puan = 0; FR.zincirNo = 0; FR.kartlar = {}; FR.cilginT = 0;
    for (let i = 0; i < adet; i++) setTimeout(() => FR.patla({ x: m.x + (i ? Y.rast(-260, 260) : 0), y: m.y + (i ? Y.rast(-150, 150) : 0), tur }), i * A.firtina.patlamaAra * 1000);
  }

  /* Mağaza gösterimi: sahte (kalıcı olmayan) puanla aç */
  function magazaAc(puan, seviye) {
    if (!O.Kayit.veri) O.Kayit.veri = O.Kayit.varsayilan();
    const k = O.Kayit.veri.kaos;
    k.gelisimPuani = puan;
    for (const id of O.AYARLAR.gelisim.sira) k.yukseltmeler[id] = Math.min(seviye, O.Gelisim.enYuksek(id));
    O.Magaza.ac('menu');
  }
  function dogusHazir(yildiz) {
    if (!O.Kayit.veri) O.Kayit.veri = O.Kayit.varsayilan();
    const k = O.Kayit.veri.kaos; k.sinirsiz = true; k.sinavGecildi = true; k.sinirsizSonrasi = 12; k.oynananSure = 7300; k.tirmanisAtilan = 4321; k.bolum = 14;
    if (yildiz) k.dogus.yildiz = yildiz;
  }
  /* Başarım kartlarını sahte kayıtla göster */
  function basarimHazir() {
    if (!O.Kayit.veri) O.Kayit.veri = O.Kayit.varsayilan();
    if (!O.Basarim.ekranHazir) { O.Basarim.ekranKur(); O.Basarim.ekranHazir = true; }
  }
  function basarimGoster(id, sira, toplam) {
    basarimHazir();
    if (sira) O.Basarim.siraYaz(id, sira, toplam);
    O.Basarim.kutla(id);
  }
  /* Sahte sunucuyla sayaç denemesi: gerçek internete çıkmaz */
  function sayacDene(id, o) {
    basarimHazir();
    O.Kayit.veri.basarim.kazanilan[id] = { t: Date.now(), sira: null, toplam: null, gelistirici: false };
    O.Sayac.yolda = {}; O.Sayac.kayitYolda = false;
    if (O.Kayit.veri.basarim.cevrimici) O.Kayit.veri.basarim.cevrimici.kayitli = false;
    const geri = O.Sayac.sahte(o);
    O.Basarim.kutla(id);
    O.Sayac.gonder(id).then(() => {
      setTimeout(() => { geri(); clearTimeout(O.Sayac.zamanlayici); O.Sayac.zamanlayici = null; }, 300);
    });
  }
  /* Ödevi belli bir bölümün zorluğuyla aç */
  function odevZorluk(bolum) {
    const eski = O.Kaos.bolum;
    O.Kaos.bolum = bolum;
    if (MO.aktif) MO.kapat(true);
    miniAc('odev');
    O.Kaos.bolum = eski;
  }
  const odevNo = () => Math.min(2, document.querySelectorAll('.odev-puanlar i.d, .odev-puanlar i.y').length);
  function miniSonuc(id, basarili) { miniBaslamis(id, () => setTimeout(() => MO.bitir(basarili), 300)); }
  KS.galeri = true;
  KS.durum = 'dalga';
  O.Masaustu.kacisAcik = true;

  /* ---------- Başlat ---------- */
  O.Cekirdek.galeriBaslat(G);
  M.modOlay = G.olay;
  M.komboCarpan = 1.25;
  M.hizAyarla(A.serbest.hizlar.sakin);
  O.Cop.kur([O.Cop.olustur({ kose: 'sagAlt', kapasite: Infinity, bosaltirkenKabul: true })]);
  M.doldur(G.hedef, { giris: true });

  document.getElementById('bitisTekrar').addEventListener('click', () => { O.Serbest.sovKapat(); setTimeout(() => O.Serbest.sovDemo(), 200); });
  document.getElementById('bitisMenu').addEventListener('click', () => O.Serbest.sovKapat());
  document.getElementById('bsSonraki').addEventListener('click', () => { O.Arayuz.ekranGizle('bolumsonu'); KS.bitti = false; });
  document.getElementById('bkTekrar').addEventListener('click', () => {
    O.Arayuz.ekranGizle('bolumkaybi');
    KS.durum = 'dalga'; KS.bitti = false; M.girisKilit = false;
    M.simgeler.splice(G.hedef);
  });

  /* ---------- Yardımcılar ---------- */
  /* oyun alanının ortası (panel açıksa panelin sağında kalan bölüm) */
  const solBosluk = () => (document.body.classList.contains('panel-gizli') ? 0 : 400);
  const merkez = () => ({ x: solBosluk() + (M.W - solBosluk()) / 2, y: M.H * 0.45 });
  function copuDoldur(n) { const b = O.Cop.kutular[0]; if (b.sayi < n) b.sayi = n; }
  function simgeHazirla(n) {
    if (M.simgeler.length < n) M.doldur(n - M.simgeler.length, { giris: false });
  }
  function firlat(n) {
    G.bekle = true;
    simgeHazirla(n);
    const liste = M.simgeler.slice().sort(() => Math.random() - 0.5).slice(0, n);
    liste.forEach((s) => { s.secili = true; s.gelisGecikme = 0; s.gelis = 1; });
    M.firlat(liste);
    setTimeout(() => { G.bekle = false; }, 2500);
  }
  /* Otomatik kutu çizimi: kutu yavaşça açılır, simgeler seçilir, bırakılır */
  function kutuDemo() {
    simgeHazirla(40);
    const x0 = Math.max(430, M.W * 0.38), y0 = M.H * 0.22;
    const x1 = M.W * 0.78, y1 = M.H * 0.7;
    M.kutuBaslat(x0, y0);
    const sure = 900, bas = performance.now();
    const adim = () => {
      const t = Math.min(1, (performance.now() - bas) / sure);
      const e = Y.e.icDisSin(t);
      M.fare.x = Y.lerp(x0, x1, e); M.fare.y = Y.lerp(y0, y1, e); M.fare.icerde = true;
      M.surukle(M.fare.x, M.fare.y);
      if (t < 1) requestAnimationFrame(adim);
      else setTimeout(() => M.birak(), 250);
    };
    requestAnimationFrame(adim);
  }
  function merdivenDemo(adet) {
    const b = O.Cop.kutular[0];
    const no = 'galeri' + Date.now();
    const a = O.Cop.agiz(b);
    for (let i = 0; i < adet; i++) {
      setTimeout(() => {
        S().copGiris(no, E.pan(a.x));
        O.Cop.al(b, null);
        E.patlat(a.x, a.y, 5, { tip: E.TIP.TOZ, hizMin: 30, hizMax: 110, yayilma: Math.PI, aci: -Math.PI / 2, omurMin: 0.25, omurMax: 0.5, renkler: ['#ffffff'], yercekim: 120 });
      }, i * Math.max(A.ses.notaAraligiMs, 70));
    }
  }

  /* Kaos simgesi ekle: ekranın ortasına yağar */
  function turEkle(tur, o) {
    const m = merkez();
    const s = M.kenardanEkle('yagmur', { tur, hx: m.x + Y.rast(-120, 120), hy: m.y + Y.rast(-60, 60), sure: 0.9 });
    if (tur === 'bolunen') s.bolunT = (o && o.bolunT) || 5;
    return s;
  }
  function turFirlat(tur) {
    const s = M.simgeler.find((x) => x.tur === tur && x.icerde && !x.yol) || null;
    if (!s) { turEkle(tur); setTimeout(() => turFirlat(tur), 1100); return; }
    s.secili = true; s.gelisGecikme = 0;
    M.modOlay('kutuBirakildi', 1, 0, [s]);
    M.firlat([s]);
  }
  function sinirAyarla(acik) {
    KS.galeriSinir = acik;
    M.kutuSinir = acik ? KS.kutuSiniriHesapla() : 0;
    bilgi(acik ? 'Kutu sınırı açık: masaüstünde büyük bir kutu çizmeyi dene.' : 'Kutu sınırı kapalı.');
  }
  function geriSekmeDemo() {
    const b = O.Cop.kutular[0];
    const eski = b.kapasite;
    b.kapasite = 5; b.sayi = 5;
    firlat(4);
    setTimeout(() => { b.kapasite = eski; }, 2600);
  }

  /* ---------- Efekt listesi ----------
     tuslar: [etiket, fonksiyon]
     kay: [etiket, ayar yolu, en az, en çok, adım]
     ses: oyundaki ses fonksiyonlarının adları (her biri için düzey + perde kaydırıcısı) */
  const LISTE = [
    { bolum: 'Seçim kutusu ve çöpe uçuş' },
    {
      ad: 'Kutu çiz ve at', aciklama: 'Kutu açılır, simgeler zıplayarak seçilir, bırakınca hazırlık hareketiyle çöpe uçarlar.',
      tuslar: [['Oynat', kutuDemo]],
      kay: [['Kutu açılma süresi', 'secim.acilisSure', 0.02, 0.4, 0.01], ['Hazırlık süresi', 'ucus.hazirlikSure', 0, 0.2, 0.005], ['Hazırlık mesafesi', 'ucus.hazirlikMesafe', 0, 40, 1],
        ['Uçuş yayı', 'ucus.yayYukseklik', 0, 0.9, 0.01], ['En kısa uçuş', 'ucus.sureMin', 0.15, 1.2, 0.01], ['En uzun uçuş', 'ucus.sureMaks', 0.3, 1.8, 0.01],
        ['Salınma (en çok tur)', 'ucus.donusMaks', 0, 2, 0.05], ['Çöpe hızlanma', 'ucus.hizlanma', 0, 1, 0.05], ['Çöpte küçülme', 'ucus.sonOlcek', 0.05, 1, 0.01]],
      ses: ['kutuBasla', 'secim', 'secimBirak', 'firlat', 'bosKutu'],
    },
    {
      ad: 'Bırakma vuruşu', aciklama: 'Kutu bırakılınca tok bir ses, çok kısa donma, toz ve çevredeki simgeleri sallayan rüzgâr. Boş kutu ise başını sallayıp söner. Telefonda seçerken ve bırakırken kısa titreşim de var.',
      tuslar: [2, 5, 15].map((n) => [n + ' simge', () => { const l = M.simgeler.filter((s) => !s.yol).slice(0, n); M.kopus(l); M.firlat(l); }]).concat([['Iska', () => {
        const m = merkez(), eski = M.simgeler; M.simgeler = [];
        M.kutuBaslat(m.x - 70, m.y - 50); M.kutu.sx0 = m.x - 70; M.kutu.sy0 = m.y - 50; M.kutu.sx1 = m.x + 70; M.kutu.sy1 = m.y + 50; M.surukle(m.x + 70, m.y + 50); M.birak(); M.simgeler = eski;
      }]]),
      kay: [['Rüzgâr yarıçapı', 'secim.ruzgarYaricap', 0, 400, 5], ['Rüzgâr gücü', 'secim.ruzgarGuc', 0, 300, 5], ['Iska süresi', 'secim.iskaSure', 0.1, 0.8, 0.02]],
      ses: ['kopus', 'bosKutu'],
    },
    {
      ad: 'Dalga tamam ve Tertemiz (Kaos)', aciklama: 'Dalga atlatılınca yazı, üç nota ve konfeti. Masaüstünde çöp kalmayınca ekranı geçen ışık ve "Tertemiz!".',
      tuslar: [['Dalga tamam', () => KS.demo.dalgaBitti()], ['Tertemiz', () => KS.demo.tertemiz()]],
      ses: ['dalgaBitti', 'parilti'],
    },
    {
      ad: 'Oh be! ve kalanları toplama (Kaos)', aciklama: 'Taşmaktan kurtulunca kenarlar yeşile döner. Bölüm bitince kalan çöpler tek süpürmede kutuya uçar (puan vermez).',
      tuslar: [['Oh be!', () => KS.demo.ferah()], ['Kalanları topla', () => KS.demo.topla()]],
      kay: [['Toplama süresi', 'kaos.toplamaSure', 0.4, 4, 0.1], ['İki çöp arası', 'kaos.toplamaAralik', 0.02, 0.3, 0.01], ['Uçuş süresi', 'kaos.toplamaUcus', 0.15, 1, 0.01], ['Ferahlama süresi', 'kaos.ferahSure', 0.3, 3, 0.1]],
      ses: ['ferah'],
    },
    {
      ad: 'Zincirleme uçuş', aciklama: 'Çok simge birden atılınca art arda "şırıl şırıl" akarlar.',
      tuslar: [['×1', () => firlat(1)], ['×10', () => firlat(10)], ['×50', () => firlat(50)], ['×200', () => firlat(200)], ['×1000', () => firlat(1000)]],
      kay: [['İki simge arası', 'ucus.zincirAralikMaks', 0.005, 0.12, 0.001], ['Akış en çok', 'ucus.zincirToplamMaks', 0.5, 5, 0.1]],
      ses: ['firlat'],
    },
    {
      ad: 'Çöpe giriş (kombo merdiveni)', aciklama: 'Oyunun imza sesi: art arda giren her simgede nota bir basamak yükselir.',
      tuslar: [['8 nota', () => merdivenDemo(8)], ['20 nota', () => merdivenDemo(20)]],
      kay: [['Notalar arası (ms)', 'ses.notaAraligiMs', 10, 120, 1]],
      ses: ['copGiris'],
    },

    { bolum: 'Kombo' },
    ...[0, 1, 2, 3].map((k) => ({
      ad: ['Küçük', 'Orta', 'Büyük', 'Dev'][k] + ' kombo', aciklama: 'Kombo için gereken simge: ' + A.kombo.kademeler[k],
      tuslar: [['Oynat', () => { const m = merkez(); M.komboKutla(A.kombo.kademeler[k], m.x, m.y); }]],
      kay: [['Gereken simge', 'kombo.kademeler.' + k, 2, 400, 1], ['Sarsıntı', 'kombo.sarsinti.' + k, 0, 1, 0.01], ['Kısa donma (ms)', 'kombo.donmaMs.' + k, 0, 150, 1], ['Parçacık', 'kombo.parcacik.' + k, 0, 400, 1]],
      ses: ['kombo'],
    })),
    {
      ad: 'Zincir sürerken kademe atlama', aciklama: 'Zincir bitmeden, yeni kombo kademesine çıkınca anında halka, kısa donma ve "ding-ding" sesi gelir.',
      tuslar: [1, 2, 3].map((k) => ['Kademe ' + (k + 1), () => { const m = merkez(); M.kademeAtla(k, m); }]),
      kay: [['Kısa donma (ms) – orta', 'kombo.ortaDonmaMs.1', 0, 100, 1], ['Kısa donma (ms) – büyük', 'kombo.ortaDonmaMs.2', 0, 100, 1]],
      ses: ['kademeAtla'],
    },

    {
      ad: 'Aynı tür (Kaos)', aciklama: 'Kutudakilerin hepsi aynı türse kazanılan puan yeşil ve iki katı yazılır, "tık-tık-DİNG" sesi çalar.',
      tuslar: [['Oynat', () => { const z = { inen: 6 }; M.gosterge = { zincir: z, ol: { d: 1, h: 0 }, t: 0, bitti: true, solma: 0 }; M.kazancGoster(116, z, O.METIN.ayniTur); O.Ses.takim(6, 0); }]],
      kay: [['Puan katı', 'kaos.takimCarpan', 1, 5, 0.5], ['En az dosya', 'kaos.takimEnAz', 2, 10, 1], ['Kümenin tek tür olma olasılığı', 'kaos.takimKume', 0, 1, 0.05]],
      ses: ['takim'],
    },
    {
      ad: 'Seri basamağı (üç mod)', aciklama: 'Ara vermeden atılan çöpler toplanır. Basamaklarda yazı, halka, konfeti, telefonda kısa titreşim, zıplayan çöp kutusu ve iki notalı çan gelir. Aynı atışta kombo da varsa yazı çıkmaz, yalnız sayaç zıplar.',
      tuslar: [['10', () => O.Seri.kutla(0)], ['50', () => O.Seri.kutla(2)], ['200', () => O.Seri.kutla(4)], ['500', () => O.Seri.kutla(6)], ['200 (kombolu)', () => O.Seri.kutla(4, true)]],
      kay: [['Sönme süresi (sn)', 'seri.sure', 1, 8, 0.1]],
      ses: ['seriBasamak'],
    },

    { bolum: 'Çöp Fırtınası' },
    {
      ad: 'Bomba patlaması', aciklama: 'Çevredeki çöpler savrulup kutuya uçar. Zincirde her patlama biraz daha tiz ve güçlüdür.',
      tuslar: [['Tek', () => firtinaPatlat('bomba', 1)], ['x3 zincir', () => firtinaPatlat('bomba', 3)], ['x6 zincir', () => firtinaPatlat('bomba', 6)]],
      kay: [['Yarıçap', 'firtina.bombaYaricap', 60, 260, 1], ['Patlama arası (sn)', 'firtina.patlamaAra', 0.05, 0.5, 0.01]],
      ses: ['bombaPatla'],
    },
    { ad: 'Çılgınlık ganimeti', aciklama: 'Çılgınlık bitince toplanan çöp ve puan tek büyük yazıda çıkar.', tuslar: [['Oynat', () => { O.Firtina.cilginOzet(5305, 64); S().puanAkor(); }]], ses: ['puanAkor'] },
    { ad: 'Şimşek', aciklama: 'Ekranda aynı türden bütün simgelere ışık çakar, hepsi çöpe uçar.', tuslar: [['Oynat', () => firtinaPatlat('simsek', 1)]], ses: ['simsek'] },
    { ad: 'Özel simge doğuşu', aciklama: 'Aynı türden 4 simge: bomba. 6 simge: şimşek.', tuslar: [['Bomba', () => { const m = merkez(); O.Firtina.ozelDogur('bomba', m.x, m.y); }], ['Şimşek', () => { const m = merkez(); O.Firtina.ozelDogur('simsek', m.x, m.y); }]], ses: ['ozelDogdu'] },
    { ad: 'Fırtına sesleri', aciklama: 'Takım bonusu, Çılgınlık anı, seviye atlama, kart seçme, pil uyarısı, pil bitti.', tuslar: [['Takım', () => S().takim(5, 0)], ['Çılgınlık', () => S().cilginlik()], ['Seviye', () => S().seviyeAtla()], ['Kart', () => S().kartSec()], ['Pil az', () => S().pilAz()], ['Pil bitti', () => S().pilBitti()]], ses: ['takim', 'cilginlik', 'seviyeAtla', 'kartSec', 'pilAz', 'pilBitti'] },
    { ad: 'Hızlanan müzik', aciklama: 'Seviye yükseldikçe müziğe davul katılır ve tempo artar.', tuslar: [['Sakin', () => { S().tempo = 1; S().davul = 0; }], ['Seviye 1', () => { S().tempo = 1.25; S().davul = 1; }], ['Seviye 10', () => { S().tempo = 1.6; S().davul = 2; }]] },

    { bolum: 'Çöp kutusu' },
    {
      ad: 'Çöpü boşalt', aciklama: 'Kutu sallanır, kâğıtlar yağmur gibi fışkırır, sonunda temiz bir çın.',
      tuslar: [['Oynat', () => { copuDoldur(60); const b = O.Cop.kutular[0]; b.bosaltmaSuresi = A.serbest.bosaltmaSuresi; O.Cop.bosalt(b); }]],
      kay: [['Süre', 'serbest.bosaltmaSuresi', 0.5, 4, 0.1]],
      ses: ['copBosalt'],
    },
    {
      ad: 'Çöp görünümleri', aciklama: 'Yeniden Doğuş Mağazası\'ndaki görünümler: altın (parıltı), roket (kanat ve alev), kara delik (simgeler spiral çizerek çekilir), canavar (diş, dil, şapır). Bir görünüş seç, sonra "Yut" ya da "Çöpe at" ile dene.',
      tuslar: [['Klasik', () => O.Cop.denemeSec('')], ['Altın', () => O.Cop.denemeSec('altin')], ['Roket', () => O.Cop.denemeSec('roket')], ['Kara delik', () => O.Cop.denemeSec('karadelik')], ['Canavar', () => O.Cop.denemeSec('canavar')],
        ['Yut', () => { O.Cop.al(O.Cop.kutular[0], null); }], ['Çöpe at', () => turFirlat('cop')]],
      ses: ['copOzel'],
    },
    {
      ad: 'Yutkunma ve kapak', aciklama: 'Çöp her simgede yutkunur; kapak simge gelirken açılır, sonra kapanır.',
      tuslar: [['Yutkun', () => { const b = O.Cop.kutular[0]; O.Cop.al(b, null); }], ['Kapak', () => { O.Cop.gelenVar(true); setTimeout(() => O.Cop.gelenVar(false), 600); }],
        ['Zıpla', () => { const b = O.Cop.kutular[0]; b.zipla.h -= 90 * M.olcek; b.mutlu = 1; }]],
      ses: ['kapakAc', 'kapakKapan'],
    },
    {
      ad: 'Boş çöpü boşaltmak', aciklama: 'Boş kutu boşaltılmaya çalışılınca küçük bir silkelenme.',
      tuslar: [['Oynat', () => { O.Cop.kutular[0].sayi = 0; O.Cop.bosalt(O.Cop.kutular[0]); }]],
      ses: ['arayuzTik'],
    },

    { bolum: 'Kutlamalar' },
    {
      ad: 'Bitiş şovu', aciklama: 'Sessizlik → parıltı → çöp şişip konfeti gibi patlar → zafer melodisi → istatistikler.',
      tuslar: [['Oynat', () => { O.Serbest.sovKapat(); O.Serbest.sovDemo(); }]],
      kay: [['Özetin açılışı', 'serbest.sovEkran', 1.6, 6, 0.1]],
      ses: ['parilti', 'patlama', 'zaferMelodisi', 'yeniRekor'],
    },
    {
      ad: 'Dönüm noktası', aciklama: 'Sonsuz modda 100, 500, 1.000… klasörde çıkan kutlama.',
      tuslar: [['1.000', () => O.Serbest.donumDemo(1000)], ['50.000', () => O.Serbest.donumDemo(50000)]],
      ses: ['donumNoktasi'],
    },
    {
      ad: 'Havai fişek', aciklama: 'Aşağıdan fırlar, tepede patlar.',
      tuslar: [['1', () => E.fisek(merkez().x, M.H * 0.25)], ['5', () => { for (let i = 0; i < 5; i++) E.fisek(Y.rast(solBosluk() + 60, M.W - 50), Y.rast(M.H * 0.1, M.H * 0.4), { gecikme: i * 0.25 }); }]],
      ses: ['fisekKalkis', 'fisekPatlama'],
    },
    {
      ad: 'Temizlik parıltısı', aciklama: 'Ekranı çapraz geçen yumuşak ışık (yanıp sönme yok).',
      tuslar: [['Oynat', () => { E.parilt(1.2); S().parilti(); }]],
      ses: ['parilti'],
    },
    {
      ad: 'Yeni rekor', aciklama: 'Kişisel rekor kırılınca kısa bir zafer.',
      tuslar: [['Oynat', () => { const m = merkez(); E.yazi(O.METIN.bitisYeniRekor, m.x, m.y, { boyut: 46, renk: '#ffd166', sure: 1.4 }); E.patlat(m.x, m.y, 80, { renkler: ['#ffd166', '#ffffff', '#ff9f1c'] }); S().yeniRekor(); }]],
      ses: ['yeniRekor'],
    },
    {
      ad: 'Halka', aciklama: 'Tek başına genişleyen halka (E.halka). Patlamalarda, havai fişekte ve vurgularda kullanılır; hızlı hareketi azaltma ayarı açıkken de kısa tutulur.',
      tuslar: [['Küçük', () => { const m = merkez(); E.halka(m.x, m.y, { r1: 70 }); }], ['Büyük', () => { const m = merkez(); E.halka(m.x, m.y, { r0: 10, r1: 220, sure: 0.8, renk: 'rgba(255, 209, 102, 0.9)', kalinlik: 6 }); }],
        ['İç içe', () => { const m = merkez(); [0, 1, 2].forEach((i) => setTimeout(() => E.halka(m.x, m.y, { r1: 90 + i * 50, sure: 0.5 + i * 0.15, kalinlik: 4 - i }), i * 160)); }]],
    },

    { bolum: 'Kaos Modu' },
    {
      ad: 'Kutu sınırı', aciklama: 'Kaos Modu\'nda kutu sınırsız büyümez. Sınıra gelince kutunun dayandığı kenar parlar (telefonda minik bir titreşimle).',
      tuslar: [['Sınırı aç', () => sinirAyarla(true)], ['Kapat', () => sinirAyarla(false)], ['Oynat', () => { if (!KS.galeriSinir) sinirAyarla(true); kutuDemo(); }]],
      kay: [['1 cm kaç piksel', 'kaos.cmPiksel', 20, 80, 1], ['İlk kademe (cm)', 'kaos.kutuKademeleriCm.0', 1, 10, 0.1]],
    },
    {
      ad: 'Bölüm ve dalga afişi', aciklama: 'Bölüm başında ve her dalgada üstten kayan afiş. Son dalga kırmızı ve titrek.',
      tuslar: [['Bölüm', () => { O.Arayuz.afis(Y.doldur(O.METIN.bolumBaslik, { bolum: 4 }), Y.doldur(O.METIN.hedef.afis, { hedef: O.Bolumler.yazi(O.Bolumler.hedef(4)) }), { sinif: 'afis-bolum', sure: 2200 }); S().bolumBasla(); }],
        ['Dalga', () => KS.demo.dalga(false)], ['Son dalga', () => KS.demo.dalga(true)]],
      ses: ['bolumBasla', 'dalgaBasla'],
    },
    {
      ad: 'Kritik doluluk', aciklama: 'Masaüstü yarıyı geçince (%55) kalp atışı duyulur, ekran kenarları kırmızı atar (yanıp sönmez, yavaşça nabız gibi).',
      tuslar: [['4 saniye', () => KS.demo.kalp()]],
      ses: ['kalpAtisi'],
    },
    {
      ad: 'Son dalga müziği', aciklama: 'Kaos Modu\'nun son dalgasında müzik biraz hızlanır ve parlar. Yeni akorun başında girer.',
      tuslar: [['Aç', () => { O.Ses.muzikBaslat(); O.Ses.muzikGerilim(true); }], ['Kapat', () => O.Ses.muzikGerilim(false)]],
    },
    {
      ad: 'Önemli dosya kutuda', aciklama: 'Seçim kutusuna önemli dosya girince tık yerine alçalan yumuşak bir ses çıkar.',
      tuslar: [['Çal', () => O.Ses.onemliGirdi(0)]],
      ses: ['onemliGirdi'],
    },
    {
      ad: 'Virüs', aciklama: 'Çift tıklayınca patlar. Çöpe atılırsa çöp kutusu birkaç saniye bozulur, cızırdar, sonra kendini onarır.',
      tuslar: [['Virüs ekle', () => turEkle('virus')], ['Patlat', () => { const s = M.simgeler.find((x) => x.tur === 'virus'); if (s) KS.demo.virusPatlat(s); else bilgi('Önce virüs ekle.'); }], ['Çöpe at', () => turFirlat('virus')]],
      kay: [['Bozulma süresi', 'kaos.virusBozulma', 1, 10, 0.5], ['Çift tık aralığı', 'kaos.ciftTikSure', 0.2, 0.8, 0.01]],
      ses: ['virusTik', 'virusPatla', 'virusCopte', 'cizirti', 'copOnarildi'],
    },
    {
      ad: 'Önemli dosya', aciklama: 'Altın çerçeveli, yıldızlı. Fırlatınca her şey bir an ağır çekime girer ("eyvah!"), çöpe girerse kötü haber sesi.',
      tuslar: [['Ekle', () => turEkle('onemli')], ['Fırlat', () => turFirlat('onemli')], ['Sadece ses/yazı', () => KS.demo.onemliGitti()]],
      kay: [['Ağır çekim süresi', 'kaos.onemliYavasSure', 0, 2, 0.05], ['Ağır çekim hızı', 'kaos.onemliYavasOlcek', 0.05, 1, 0.05]],
      ses: ['onemliAtildi'],
    },
    {
      ad: 'Kaçan çöp', aciklama: 'Spor ayakkabılı. Fare yaklaşınca kaçar, arkasında toz bırakır, ter döker. Ekle ve fareyi üstüne götür.',
      tuslar: [['Ekle', () => turEkle('kacan')], ['×5', () => { for (let i = 0; i < 5; i++) turEkle('kacan'); }]],
      kay: [['Fark etme mesafesi', 'kaos.kacanMenzil', 40, 300, 5], ['Kaçış ivmesi', 'kaos.kacanIvme', 100, 2000, 50], ['En yüksek hız', 'kaos.kacanEnHiz', 50, 400, 5]],
      ses: ['kacis'],
    },
    {
      ad: 'Bölünen çöp', aciklama: 'Çatlak ve "×2" rozetli. Süresi bitmeye yakın titrer, tıklar, sonra ikiye bölünür.',
      tuslar: [['Ekle (5 sn)', () => turEkle('bolunen', { bolunT: 5 })], ['Hemen böl', () => { const s = M.simgeler.find((x) => x.tur === 'bolunen'); if (s) KS.demo.bol(s); else bilgi('Önce bölünen çöp ekle.'); }]],
      kay: [['Uyarı süresi', 'kaos.bolunmeUyari', 0.5, 6, 0.5]],
      ses: ['bolunmeTik', 'bolunme'],
    },
    {
      ad: 'Güç kazan', aciklama: 'Güç simgesi ekrandan aşağıdaki yuvaya uçar ve yerine "tık" diye oturur.',
      tuslar: [['Hepsini seç', () => KS.demo.gucKazan('hepsiniSec')], ['Yavaşlat', () => KS.demo.gucKazan('yavaslat')], ['Büyük kutu', () => KS.demo.gucKazan('buyukKutu')]],
      ses: ['gucKazan', 'gucYuva'],
    },
    {
      ad: 'Güç kullan', aciklama: 'Ctrl+A bütün çöpleri seçip fırlatır. Boşluk zamanı yavaşlatır (mavi ton). B kutuyu bir kademe büyütür (altın sınır).',
      tuslar: [['Ctrl+A', () => KS.demo.gucKullan('hepsiniSec')], ['Yavaşlat', () => KS.demo.gucKullan('yavaslat')], ['Büyük kutu', () => { if (!KS.galeriSinir) sinirAyarla(true); KS.demo.gucKullan('buyukKutu'); }]],
      kay: [['Yavaşlatma süresi', 'kaos.yavaslatSure', 1, 12, 0.5], ['Yavaşlatma hızı', 'kaos.yavaslatOlcek', 0.1, 0.9, 0.05], ['Büyük kutu süresi', 'kaos.buyukKutuSure', 3, 30, 1]],
      ses: ['gucKullan', 'yavaslatBitti', 'buyukKutuBitti'],
    },
    {
      ad: 'Tek kullanımlık güçler', aciklama: 'Disk Temizleme çöplerin yarısını siler. Güvenli Mod masaüstü taşınca bir kez boşaltır.',
      tuslar: [['Disk Temizleme', () => KS.demo.ozel('temizle')], ['Güvenli Mod', () => KS.demo.ozel('guvenli')]],
      kay: [['Silinen oran', 'kaos.ozel.silOran', 0.1, 1, 0.1]],
    },
    {
      ad: 'Puan ve dolu çöp', aciklama: 'Atılan çöpler puan yazar. Çöp doluysa simgeler geri seker ("boing").',
      tuslar: [['+Puan', () => { const b = O.Cop.kutular[0]; const a = O.Cop.agiz(b); E.yazi('+120', a.x - 26, a.y - b.h * 0.75, { boyut: 30, renk: '#ffe08a', sure: 0.9, vy: -70 }); S().puan(true); }],
        ['Geri sekme', geriSekmeDemo]],
      ses: ['puan', 'geriSekme'],
    },
    {
      ad: 'Yeni simge türü', aciklama: 'Yeni bir tür ilk kez gelince kısa tanıtım afişi ve etrafında dönen halka.',
      tuslar: [['Kaçan', () => KS.tanit('kacan')], ['Bölünen', () => KS.tanit('bolunen')], ['Virüs', () => KS.tanit('virus')]],
      ses: ['yeniTur'],
    },
    {
      ad: 'Öğretici ipucu', aciklama: '1. bölümde aşağıdan çıkan kısa ipucu balonları.',
      tuslar: [['Kutu çiz', () => KS.demo.ipucu('kutuCiz')], ['Önemli', () => KS.demo.ipucu('onemli')], ['Güç', () => KS.demo.ipucu('guc')]],
      ses: ['ipucu'],
    },
    {
      ad: 'Bölüm hedefi', aciklama: 'Üstteki sayaç. Yarıda 2. tik, dolunca yeşil çizgi ve 3. tik.',
      tuslar: [['Başlat', () => O.Bolumler.basla(1, KS.parametre(1))], ['Yarısı', () => O.Bolumler.hedefi && O.Bolumler.kutla(false)], ['Tamamı', () => O.Bolumler.hedefi && O.Bolumler.kutla(true)], ['Kapat', () => O.Bolumler.bitir()]],
      ses: ['parilti', 'ozelDogdu'],
    },
    {
      ad: 'Bölüm tamam', aciklama: 'Afiş, parıltı, havai fişek ve zafer melodisi; ardından puanlar tek tek sayılır.',
      tuslar: [['Kutlama', () => KS.demo.tamam()], ['Puan sayımı', () => KS.demo.bolumSonu()]],
      ses: ['puanKalem', 'puanAkor', 'zaferMelodisi', 'yeniRekor'],
    },
    {
      ad: 'Bölüm kaybı', aciklama: 'Masaüstü taşar: simgeler yağmur gibi ekranı doldurur, komik "vah vah" sesi, hafif bir teselli.',
      tuslar: [['Oynat', () => KS.demo.kaybet()]],
      ses: ['tasma', 'bolumKaybi'],
    },

    { bolum: 'Başarımlar' },
    {
      ad: 'Başarım kutlaması', aciklama: 'Dört nadirlikte dört farklı kart: sıradan (daire), nadir (elmas), destansı (altıgen), efsanevi (yıldız). Nadirlik arttıkça konfeti ve fanfar büyür.',
      tuslar: [['Sıradan', () => basarimGoster('ilkTemizlik')], ['Nadir', () => basarimGoster('kombo10')], ['Destansı', () => basarimGoster('sonSinav')], ['Efsanevi', () => basarimGoster('seriYenidenBaslatici')]],
      ses: ['basarim', 'basarimIpucu'],
    },
    {
      ad: 'Başarımlar ekranı', aciklama: 'Kazanılanlar renkli, kilitliler soluk, gizliler "???". Üstte "N / M" ilerlemesi. Galeride birkaçı sahte kazanılmış olarak gelir.',
      tuslar: [['Aç', () => { basarimHazir(); ['ilkTemizlik', 'kombo10', 'ilkBolum', 'bosKutu'].forEach((i) => { O.Kayit.veri.basarim.kazanilan[i] = { t: Date.now(), sira: null, toplam: null, gelistirici: false }; }); O.Basarim.ekranAc(); }]],
    },
    {
      ad: 'Dünyada ilk / Öncü / İlk 100 (hazır sıra)', aciklama: 'Sıra bilgisi çevrimiçi sayaçla gelir. Burada hazır örnek sayılarla üç özel kutlama gösterilir: 1. kişi (altın çerçeve, konfeti, efsanevi fanfar), ilk 10 (öncü), ilk 100.',
      tuslar: [['DÜNYADA İLK', () => basarimGoster('ilkTemizlik', 1, 1)], ['Öncü (sıra 7)', () => basarimGoster('kombo10', 7, 412)], ['İlk 100 (sıra 64)', () => basarimGoster('bosKutu', 64, 5400)], ['Sıradan (5000/1 milyon)', () => basarimGoster('ilkBolum', 5000, 1000000)]],
      ses: ['basarim', 'yeniRekor'],
    },
    {
      ad: 'Çevrimiçi sayaç (sahte sunucu)', aciklama: 'Gerçek internete HİÇ çıkmaz: sahte bir sunucu taklit edilir. Kart önce "Sıran hesaplanıyor…" der, ~2 sn sonra sıra canlı olarak gelir. "Servis yok" düğmesi internet kesikken "Sıran internet gelince hesaplanacak." yazısını gösterir.',
      tuslar: [
        ['Sıra gelsin (7.)', () => sayacDene('kombo10', { sira: 7, toplam: 412, gecikme: 1000 })],
        ['DÜNYADA İLK (canlı)', () => sayacDene('ilkTemizlik', { sira: 1, toplam: 1, gecikme: 1000 })],
        ['İzin sorusu', () => O.Izin.sor()],
        ['Servis yok', () => sayacDene('bosKutu', { hata: true, gecikme: 1200 })],
      ],
      ses: ['basarim', 'yeniRekor'],
    },
    {
      ad: 'Yaklaşma ipucu', aciklama: 'Bir başarıma çok yaklaşınca küçük bir ipucu çıkar. Her başarım için yalnızca bir kez.',
      tuslar: [['Göster', () => { basarimHazir(); O.Basarim.ipucuGoster({ ipucu: 'komboUstasi', fark: 2 }); }]],
      ses: ['basarimIpucu'],
    },
    {
      ad: 'YENİ REKOR', aciklama: 'Rekor kırılınca üstten afiş ve konfeti (ad varsa adla).',
      tuslar: [['Adsız', () => { basarimHazir(); O.Kayit.veri.oyuncu.ad = ''; O.Basarim.rekor(false); }], ['Adlı', () => { basarimHazir(); O.Kayit.veri.oyuncu.ad = 'Ali'; O.Basarim.rekor(false); }]],
    },
    {
      ad: 'Oturum özeti', aciklama: 'Menüye dönünce, en az 100 klasör attıysan kısa bir özet.',
      tuslar: [['Göster', () => { basarimHazir(); O.Basarim.oturum.klasor = 250; O.Basarim.oturum.kazanilan = 2; O.Basarim.oturumOzeti(); }]],
    },
    {
      ad: 'Mola hatırlatması', aciklama: 'Uzun süre oynayınca nazik bir hatırlatma ("Su içmeye ne dersin?"). Ayarlardan kapatılabilir.',
      tuslar: [['Göster', () => { basarimHazir(); O.Basarim.molaGoster(); }]],
    },

    { bolum: 'Paylaşma' },
    {
      ad: 'Paylaşma paneli', aciklama: 'Kartı canvas ile çizer. WhatsApp, Resmi indir, Paylaş (destekleyen tarayıcıda) ve Bağlantıyı kopyala tuşları. Nadir ve üstü başarımlarda panel büyük ve renkli çerçeveli.',
      tuslar: [['Sıradan', () => { basarimHazir(); O.Paylas.panelAc({ tip: 'b', id: 'ilkTemizlik', sira: 1200, toplam: 90000 }); }], ['Nadir', () => { basarimHazir(); O.Paylas.panelAc({ tip: 'b', id: 'kombo10', sira: 37, toplam: 412 }); }], ['Efsanevi', () => { basarimHazir(); O.Paylas.panelAc({ tip: 'b', id: 'seriYenidenBaslatici' }); }]],
    },
    {
      ad: 'Rekor, bölüm, doğuş kartları', aciklama: 'Aynı panel; Serbest Mod rekoru, Kaos bölümü, Yeniden Doğuş ve Sınırsız Kutu için.',
      tuslar: [['Rekor', () => { basarimHazir(); O.Paylas.panelAc({ tip: 'r', sayi: 20, deger: 12.5 }); }], ['Fırtına', () => { basarimHazir(); O.Paylas.panelAc({ tip: 'f', deger: 184500 }); }], ['Bölüm', () => { basarimHazir(); O.Paylas.panelAc({ tip: 'k', deger: 7 }); }], ['Doğuş', () => { basarimHazir(); O.Paylas.panelAc({ tip: 'd', deger: 3 }); }], ['Sınırsız', () => { basarimHazir(); O.Paylas.panelAc({ tip: 'n' }); }]],
    },
    {
      ad: 'Paylaşma teklifi', aciklama: 'Sınırsız Kutu ve Yeniden Doğuş anında çıkan küçük "Paylaş" balonu. Kendiliğinden hiçbir şey paylaşılmaz.',
      tuslar: [['Göster', () => { basarimHazir(); O.Paylas.teklif({ tip: 'n' }); }]],
    },
    {
      ad: 'Meydan okuma ekranı', aciklama: 'Arkadaşın bağlantısıyla gelince görünen ekran. Dört örnek: sıralı, adı sansürlenen, bozuk bağlantı (hiçbir şey çıkmaz) ve rekor.',
      tuslar: [['Sıralı', () => { O.Paylas.bekleyen = O.Paylas.coz('?m=1&t=b&i=kombo10&s=5000&o=1000000&a=Ali'); O.Paylas.bekleyenGoster(); }], ['Sansürlü ad', () => { O.Paylas.bekleyen = O.Paylas.coz('?m=1&t=d&v=4&a=aptal'); O.Paylas.bekleyenGoster(); }], ['Rekor', () => { O.Paylas.bekleyen = O.Paylas.coz('?m=1&t=r&y=20&v=12.5&a=Zeynep'); O.Paylas.bekleyenGoster(); }], ['Bozuk bağlantı', () => { O.Paylas.bekleyen = O.Paylas.coz('?m=1&t=b&i=yok'); O.Paylas.bekleyenGoster(); }]],
    },
    { bolum: 'Kullanıcı adı' },
    {
      ad: 'İlk açılış karşılaması', aciklama: '"Sana nasıl seslenelim?" Boş bırakınca komik takma ad önerir; uygunsuz adı reddeder (hangi sözcük olduğunu söylemez). Galeride gerçek ad kaydedilmez.',
      tuslar: [['Aç', () => { if (!O.Kayit.veri) O.Kayit.veri = O.Kayit.varsayilan(); O.KullaniciEkrani.karsilamaAc(); }]],
      ses: ['kasa', 'yetmez'],
    },
    {
      ad: 'Tekrar hoş geldin', aciklama: 'Ad varsa menüde kısa, olumlu bir karşılama yazısı çıkar (suçlu hissettiren mesaj yok).',
      tuslar: [['Göster', () => { if (!O.Kayit.veri) O.Kayit.veri = O.Kayit.varsayilan(); O.Kayit.veri.oyuncu.ad = 'Ali'; O.KullaniciEkrani.hosgeldin(); }]],
    },

    { bolum: 'Dosya penceresi (çift tık)' },
    {
      ad: 'Dosya içerikleri', aciklama: 'Simgeye çift tıklayınca adına uygun içerik açılır. Her tür için bir örnek: ad tuşa göre rastgele seçilir, tekrar basınca başka bir konu gelir.',
      tuslar: [['Belge', () => O.DosyaPenceresi.onizle(O.Dosya.rastAd('belge'), 'belge')], ['Not', () => O.DosyaPenceresi.onizle(O.Dosya.rastAd('metin'), 'metin')], ['Resim', () => O.DosyaPenceresi.onizle(O.Dosya.rastAd('resim'), 'resim')], ['Sunum', () => O.DosyaPenceresi.onizle(O.Dosya.rastAd('sunum'), 'sunum')], ['Tablo', () => O.DosyaPenceresi.onizle(O.Dosya.rastAd('tablo'), 'tablo')], ['Müzik', () => O.DosyaPenceresi.onizle(O.Dosya.rastAd('muzik'), 'muzik')], ['Video', () => O.DosyaPenceresi.onizle(O.Dosya.rastAd('video'), 'video')], ['Klasör', () => O.DosyaPenceresi.onizle(O.Dosya.rastAd('klasor'), 'klasor')], ['Arşiv', () => O.DosyaPenceresi.onizle(O.Dosya.rastAd('arsiv'), 'arsiv')], ['Program', () => O.DosyaPenceresi.onizle(O.Dosya.rastAd('program'), 'program')]],
    },
    {
      ad: 'Videolar', aciklama: 'Her video dosyasının adına ve konusuna uyan, kodla çizilmiş kısa bir filmi var; sesleri de kodla üretilir. Karışık düğmesi her basışta başka bir film açar. Hareketi azaltınca kendi başlamaz, kamera da sallanmaz.',
      tuslar: [['Karışık', () => { const k = O.DOSYA_KONULARI.filter((x) => x.tur === 'video'); O.DosyaPenceresi.onizle(k[Math.floor(Math.random() * k.length)].ad + '.mp4', 'video'); }], ['Kedi', () => O.DosyaPenceresi.onizle('kedi_videosu_99.mp4', 'video')], ['Robot', () => O.DosyaPenceresi.onizle('robot yapımı.mp4', 'video')]],
    },
    {
      ad: 'Dosya Gezgini ve Not Defteri', aciklama: 'Gezgin: dosyaya tek tık seçer, çift tık açar; çöp kutusunu boşaltınca dosyalar sırayla küçülüp gider, Yenile düğmesi döner, menüler hafifçe açılır. Hareketi azaltınca hepsi durur.',
      tuslar: [['Gezgin', () => O.DosyaPenceresi.onizle('Belgeler', 'klasor')], ['Geri Dönüşüm Kutusu', () => O.DosyaPenceresi.onizle('Geri Dönüşüm Kutusu', 'copkutusu')], ['Not Defteri', () => O.DosyaPenceresi.onizle('günlük.txt', 'metin')]],
    },
    {
      ad: 'İsim havuzu', aciklama: 'Binlerce farklı dosya adı karışık torbadan çekilir; torba bitmeden aynı ad gelmez. Düğme 1000 ad çeker ve kaç tanesinin farklı olduğunu yazar.',
      tuslar: [['1000 ad çek', () => { O.Dosya.torbayiSifirla(); const s = new Set(); for (let i = 0; i < 1000; i++) s.add(O.Dosya.adSec()); alert('1000 adın ' + s.size + ' tanesi farklı. Havuz: ' + O.Dosya.boyut()); }]],
    },

    { bolum: 'Yeniden Doğuş' },
    {
      ad: 'Kalıcı Mağaza', aciklama: 'Doğuş Yıldızıyla alınan avantajlar ve görünüm ödülleri. Sekmelerle değiş, bir şey satın al.',
      tuslar: [['Aç (20 ★)', () => { dogusHazir(20); O.DogusEkrani.sekme = 'avantaj'; O.DogusEkrani.kaliciAc('menu'); }], ['Görünüm sekmesi', () => { dogusHazir(60); O.DogusEkrani.sekme = 'gorunum'; O.DogusEkrani.kaliciAc('menu'); }]],
      ses: ['kasa', 'yetmez'],
    },
    {
      ad: 'Onay zinciri', aciklama: 'Yeniden Başlat: ciddi ilk pencere, sonra giderek saçmalaşan 10–20 mesaj. "Evet" bazen kaçar ama birkaç saniyede yakalanır. "Hayır" büyür ve parlar.',
      tuslar: [['Başlat', () => { dogusHazir(0); O.DogusEkrani.zincirAc(); }]],
      ses: ['dogusTik', 'dogusKac', 'dogusIptal'],
    },
    {
      ad: 'Doğuş animasyonu', aciklama: 'Masaüstü titrer, simgeler ortaya çekilir, ekran kararır, "yeniden başlatılıyor", parlayarak açılış, yıldızlar uçar.',
      tuslar: [['Oynat (7 ★)', () => { dogusHazir(0); O.Kayit.veri.kaos.dogus.sayi = 1; O.Kayit.veri.kaos.dogus.yildiz = 7; O.DogusEkrani.animasyon({ ok: true, yildiz: 7, sayi: 1, yeni: ['geceTemasi'] }); }]],
      ses: ['dogusCekim', 'dogusAcilis', 'dogusYildiz'],
    },
    {
      ad: 'Süpürge Yardımcısı', aciklama: 'Minik, sevimli bir süpürge karakteri kenardan gelir, bir çöpü süpürüp çıkar. Önemli dosyalara dokunmaz.',
      tuslar: [['Oynat', () => KS.demo.supurge()]],
      ses: ['supurge'],
    },
    {
      ad: 'Bomba Klasör ve Mıknatıs', aciklama: 'Bomba Klasör seçilince çevresindekileri toplar; Mıknatıs yakındaki simgeleri çeker.',
      tuslar: [['Bomba ekle', () => KS.demo.ekle('bomba')], ['Mıknatıs ekle', () => KS.demo.ekle('miknatis')]],
      ses: ['bomba', 'miknatis'],
    },
    {
      ad: 'Geri Yükle', aciklama: 'Önemli dosya çöpe gidince birkaç saniyelik "geri yükle?" sorusu çıkar.',
      tuslar: [['Sor', () => { dogusHazir(0); O.Kayit.veri.kaos.dogus.kalici.geriYukle = 2; KS.demo.geriSor(); }]],
    },

    { bolum: 'Gelişim Mağazası' },
    {
      ad: 'Mağaza ekranı', aciklama: 'Gelişim Mağazası: yükseltme kartları, önizlemeler, Sınırsız Kutu ilerleme çizgisi ve kilitli "???" kartı.',
      tuslar: [['Aç (420 GP)', () => magazaAc(420, 0)], ['Zengin (50.000 GP)', () => magazaAc(50000, 3)], ['Kapat', () => O.Magaza.kapat()]],
      ses: ['kartUzeri', 'yetmez'],
    },
    {
      ad: 'Satın alma', aciklama: 'Altın paralar karta uçar, kart parlar, konfeti patlar, "kasa" sesi çalar. Basamak yükseldikçe zil tizleşir.',
      tuslar: [['Kutuyu satın al', () => { magazaAc(5000, 0); setTimeout(() => O.Magaza.al('kutu'), 700); }], ['Yetmeyince (sallanır)', () => { magazaAc(10, 0); setTimeout(() => O.Magaza.al('kutu'), 700); }]],
      ses: ['kasa', 'yetmez'],
    },
    {
      ad: 'Sınırsız Kutu', aciklama: 'Oyunun en büyük kutlaması: altın afiş, havai fişekler, konfeti, yükselen akorlar.',
      tuslar: [['Kutlamayı oynat', () => { magazaAc(900000, 0); O.Magaza.sinirsizKutla(); }]],
      ses: ['sinirsizKutlama'],
    },
    {
      ad: 'Son Sınav', aciklama: 'Başlangıç afişi ve gergin üç vuruş; geçilince zafer melodisi; yeni "kilit açıldı" sesi.',
      tuslar: [['Başlangıç', () => { O.Arayuz.afis(O.METIN.sinav.baslik, O.METIN.sinav.alt, { sinif: 'afis-son afis-dalga', sure: 2600 }); S().sinavBasla(); }], ['Geçildi', () => { O.Arayuz.afis(O.METIN.sinav.gecildiBaslik, O.METIN.sinav.gecildiAlt, { sinif: 'afis-tamam', sure: 3000 }); S().sinavGecti(); }]],
      ses: ['sinavBasla', 'sinavGecti', 'kilitAcildi'],
    },

    { bolum: 'Mini oyunlar (önemli dosyayı kurtar)' },
    { ad: 'Kurtarma damgası', aciklama: 'Kurtulan dosya zıplayıp gelir, KURTARILDI damgası üstüne iner. Son saniyelerde pencerenin kenarı kızarır.', tuslar: [['Oynat', () => miniSonuc('sistem', true)], ['Son saniye', () => miniBaslamis('sistem', () => { MO.aktif.kalan = 4.9; })]], ses: ['damga'] },
    {
      ad: 'Mini oyun penceresi', aciklama: 'Önemli dosya çöpe gidince ortada açılan pencere: süre çubuğu, yaklaşan karakter, giriş kartı, "KURTARILDI!" damgası ya da komik "yakalandın" sahnesi.',
      tuslar: [['Açılış', () => S().miniAc()], ['Başla', () => S().miniBasla()], ['Saat tik', () => S().saatTik(false)], ['Son saniye', () => S().saatTik(true)], ['Başarı', () => S().miniBasari()], ['Başarısız', () => S().miniBasarisiz()]],
      kay: [['Masaüstü dolma hızı', 'mini.dolulukHizi', 0, 1, 0.05], ['Kurtarıldı sahnesi', 'mini.basariSure', 1, 6, 0.1], ['Yakalandın sahnesi', 'mini.sonucSure', 1, 6, 0.1]],
      ses: ['miniAc', 'miniBasla', 'saatTik', 'miniBasari', 'miniBasarisiz', 'bagir', 'dosyaDondu'],
    },
    {
      ad: 'Fotoğrafı Kurtar', aciklama: 'aile_fotoğrafları.jpg: soluk çizgilerin üstünden geçerek fotoğrafı yeniden çiz. Annen yaklaşırken ayak sesleri sıklaşır.',
      tuslar: [['Aç', () => miniAc('foto')], ['Otomatik çiz %50', () => miniDemo('foto', (o) => o.otomatikCiz(0.5))], ['Başarı', () => miniSonuc('foto', true)], ['Yakalandın', () => miniSonuc('foto', false)]],
      kay: [['Kazanma eşiği', 'mini.foto.hedef', 0.3, 1, 0.01], ['Süre (sn)', 'mini.sureler.foto', 15, 60, 1]],
      ses: ['firca', 'ayakSesi', 'bagir'],
    },
    {
      ad: 'Ödevi Yeniden Yap', aciklama: 'ödev.docx: 3 soru (8. sınıf, 5 ders karışık), en az 2 doğru. Yanlışta öğretici açıklama çıkar, okunurken süre durur. Sorular bölüm ilerledikçe zorlaşır: “Kolay sorular” 1. bölüm, “Zor sorular” 16. bölüm gibi açar.',
      tuslar: [['Aç', () => miniAc('odev')], ['Kolay sorular', () => odevZorluk(1)], ['Zor sorular', () => odevZorluk(16)], ['📚 Bütün sorular', () => window.open('soru-gozatici.html', '_blank')], ['Doğru cevapla', () => miniDemo('odev', (o) => { const no = odevNo(); o.cevapla(o.sorular()[no].dogru); })],
        ['Yanlış cevapla', () => miniDemo('odev', (o) => { const no = odevNo(); o.cevapla((o.sorular()[no].dogru + 1) % 4); })],
        ['Doğru sesi', () => S().dogru(1 + Math.floor(Math.random() * 4))], ['Yanlış sesi', () => S().yanlis()]],
      kay: [['Açıklama süresi', 'mini.odev.aciklamaSure', 1, 6, 0.1], ['Süre (sn)', 'mini.sureler.odev', 20, 90, 1]],
      ses: ['dogru', 'yanlis', 'slaytKay'],
    },
    {
      ad: 'Ritmi Tut', aciklama: 'çalma_listem.mp3: notalar inerken D F J K. Kaçan notalar şarkıyı bozar: görüntü dalgalanır, kenarlarda renk kayar.',
      tuslar: [['Aç', () => miniAc('ritim')], ['Nota (4 kulvar)', () => [0, 1, 2, 3].forEach((k) => setTimeout(() => S().ritimNota(k, k === 3), k * 160))], ['Kaçırma', () => S().ritimKacir(1)], ['Davul', () => { S().ritimVurus(true); setTimeout(() => S().ritimVurus(false), 270); }]],
      kay: [['Hız (BPM)', 'mini.ritim.bpm', 70, 160, 1], ['Düşme süresi', 'mini.ritim.dusmeSure', 0.8, 3, 0.05], ['Kaçırma bozulması', 'mini.ritim.kacirmaBozulma', 0.02, 0.3, 0.01]],
      ses: ['ritimNota', 'ritimKacir', 'ritimVurus'],
    },
    {
      ad: 'Kaydı Birleştir', aciklama: 'oyun_kaydı.sav: 9 parçalık yapboz. Doğru yere yaklaşınca parça "tık" diye oturur. Kardeşin kapıyı çaldıkça pencere titrer.',
      tuslar: [['Aç', () => miniAc('kayit')], ['3 parça yerleştir', () => miniDemo('kayit', (o) => o.hepsiniYerlestir(3))], ['Kapı', () => S().kapiVur(0.8)], ['Oturdu', () => S().parcaOturdu(Math.floor(Math.random() * 8))]],
      kay: [['Yapışma mesafesi', 'mini.kayit.yapisma', 10, 80, 1]],
      ses: ['parcaAl', 'parcaBirak', 'parcaOturdu', 'kapiVur'],
    },
    {
      ad: 'Şifreyi Hatırla', aciklama: 'şifreler.txt: şifre kısa süre görünür, kartlar dönüp gizlenir, sen yazarsın. 3 tur, her turda uzar. Sonunda güvenlik hatırlatması.',
      tuslar: [['Aç', () => miniAc('sifre')], ['Göster', () => S().sifreGoster()], ['Gizle', () => S().sifreGizle()], ['Harf', () => S().harf()]],
      kay: [['Gösterme taban süresi', 'mini.sifre.gosterTaban', 0.5, 4, 0.1], ['Harf başına süre', 'mini.sifre.gosterHarfBasi', 0.1, 1, 0.05]],
      ses: ['sifreGoster', 'sifreGizle', 'harf'],
    },
    {
      ad: 'Slaytları Diz', aciklama: 'sunum_yarın.pptx: 5 slaytı doğru sıraya koy. Sürükle-bırak, tıkla-tıkla ya da 1–5 tuşları. Kartlar yer değiştirirken kayar.',
      tuslar: [['Aç', () => miniAc('sunum')], ['Rastgele değiştir', () => miniDemo('sunum', (o) => o.degistir(Math.floor(Math.random() * 5), Math.floor(Math.random() * 5)))], ['Çöz', () => miniDemo('sunum', (o) => o.coz())]],
      ses: ['slaytKay', 'onarildi'],
    },
    {
      ad: 'Bilgisayarı Kurtar', aciklama: 'sistem_dosyası.dll: özgün turuncu "Hay aksi!" ekranı. Çıkan tuşa halka bitmeden bas. Hiçbir şey saniyede 3\'ten hızlı yanıp sönmez.',
      tuslar: [['Aç', () => miniAc('sistem')], ['Doğru tuş', () => miniDemo('sistem', (o) => o.bas(o.hedef()))], ['Hata bip', () => S().hataBip()], ['Onarıldı', () => S().onarildi()]],
      kay: [['Gereken basış', 'mini.sistem.gereken', 4, 30, 1], ['İlk tuş süresi', 'mini.sistem.tusSure.0', 0.6, 4, 0.1], ['Son tuş süresi', 'mini.sistem.tusSure.1', 0.4, 3, 0.1]],
      ses: ['hataBip', 'onarildi'],
    },

    {
      ad: 'Günlüğü Sakla', aciklama: 'günlük.txt (3. doğuştan sonra): kardeş içeri girmeden günlüğü saklayacağın yere taşı. Kardeşin baktığı yer kırmızı çerçeveyle belli.',
      tuslar: [['Aç', () => miniAc('gunluk')]],
    },

    { bolum: 'Ekran efektleri' },
    {
      ad: 'Ekran sarsıntısı', aciklama: 'Büyüklüğü olayın büyüklüğüne bağlı. Ayarlardan kapatılabilir.',
      tuslar: [['Hafif', () => E.sars(0.2)], ['Orta', () => E.sars(0.45)], ['Güçlü', () => E.sars(0.9)]],
      kay: [['En güçlü (piksel)', 'efekt.sarsintiMaks', 0, 40, 1], ['Sönme hızı', 'efekt.sarsintiSonme', 0.5, 5, 0.1]],
    },
    {
      ad: 'Kısa donma (hit-stop)', aciklama: 'Büyük anlarda oyun bir an durur; vuruş hissini güçlendirir.',
      tuslar: [['40 ms', () => E.don(40)], ['80 ms', () => E.don(80)], ['200 ms', () => E.don(200)]],
    },
    {
      ad: 'Parçacıklar', aciklama: 'Toz, kıvılcım, konfeti, kâğıt, yıldız. Hepsinde yerçekimi, sürtünme ve solma var.',
      tuslar: [
        ['Toz', () => { const m = merkez(); E.patlat(m.x, m.y, 30, { tip: E.TIP.TOZ, renkler: ['#ffffff', '#e6ecff'], hizMax: 150, yercekim: 80 }); }],
        ['Kıvılcım', () => { const m = merkez(); E.patlat(m.x, m.y, 80); }],
        ['Konfeti', () => { const m = merkez(); E.konfeti(m.x, m.y + 150, 120); }],
        ['Kâğıt', () => { const m = merkez(); for (let i = 0; i < 30; i++) E.ekle(E.TIP.KAGIT, m.x, m.y, Y.rast(-200, 200), Y.rast(-600, -300), 1.6, Y.rast(6, 10), '#fff', 760, 1.2); }],
        ['Yıldız', () => { const m = merkez(); E.patlat(m.x, m.y, 24, { tip: E.TIP.YILDIZ, renkler: ['#ffffff', '#fff3b0'], boyutMin: 5, boyutMax: 9, yercekim: 30 }); }],
      ],
    },

    { bolum: 'Simgeler' },
    {
      ad: 'Simgeler belirsin', aciklama: 'Oyun başında simgeler "pıt pıt" belirir.',
      tuslar: [['30 simge', () => { M.doldur(30, { giris: true }); }]],
      kay: [['Belirme süresi', 'simge.gelisSure', 0.1, 1.5, 0.01], ['Yayılma', 'simge.gelisYayilma', 0, 3, 0.05]],
      ses: ['gelis'],
    },
    {
      ad: 'Duvara ve birbirine çarpma', aciklama: 'Simgeler kenara ya da birbirine çarpınca hafifçe ezilip seker.',
      tuslar: [['Hızlandır', () => { M.simgeler.forEach((s) => { s.vx *= 8; s.vy *= 8; }); }]],
      kay: [['Ezilme miktarı', 'fizik.duvarEzilme', 0, 0.5, 0.01], ['Normale dönüş', 'fizik.hizToparlanma', 0.2, 5, 0.1], ['Simge sayısı', 'galeri.hedef', 0, 400, 1]],
      ses: ['duvar', 'carpisma'],
    },

    { bolum: 'Masaüstü ve Başlat' },
    {
      ad: 'Dizili simgeler kopuyor', aciklama: 'Oyun, simgeler ızgarada dizili başlar. Sonra teker teker titrer, yerinden kopar ve yüzmeye başlar.',
      tuslar: [['Diz ve bekle', () => { M.simgeler.length = 0; M.doldur(40, { giris: true, dizili: true }); }],
        ['Hepsini kopar', () => { const m = merkez(); M.simgeler.forEach((s) => { if (s.dizili) M.kopar(s, m.x, m.y); }); S().kacis(0); }]],
      kay: [['Titreme süresi', 'dizili.titreme', 0.1, 2, 0.05], ['Kopma hızı', 'dizili.kopmaHizi', 0.5, 8, 0.1]],
      ses: ['kacis'],
    },
    {
      ad: 'Kâğıt uçak', aciklama: 'Hızlı ayarlarda "Uçak modu". Kâğıt uçak ekranı geçer, yanından geçtiği dizili simgeleri koparır.',
      tuslar: [['Uçur', () => { if (!M.simgeler.some((s) => s.dizili)) { M.simgeler.length = 0; M.doldur(40, { dizili: true, giris: false }); } O.Panel.ucakUcur(); }]],
      ses: ['slaytKay'],
    },
    {
      ad: 'Uyku ve güncelleme ekranı', aciklama: 'Başlat menüsündeki güç düğmesinden. Herhangi bir tuş ya da dokunuş kapatır.',
      tuslar: [['Uyku', () => O.Baslat.guc.uyku()], ['Yeniden başlat', () => O.Baslat.guc.yeniden()]],
    },
    {
      ad: 'Simge siliniyor', aciklama: 'Menüdeki masaüstünde sağ tık › Sil. Simge bir yay çizip Geri Dönüşüm Kutusu’na uçar, kutu dolar.',
      tuslar: [['Bir simge sil', () => {
        if (!M.simgeler.some((s) => s.dizili)) { M.simgeler.length = 0; M.doldur(40, { dizili: true, giris: false }); }
        O.SagTik.hazirla(); const l = M.simgeler.filter((s) => !s._ucuyor && !/copkutusu|bilgisayar/.test(s.tip)); if (l.length) O.SagTik._sil(O.Y.sec(l));
      }]],
      kay: [['Uçuş süresi', 'sagTik.ucusSure', 0.2, 2, 0.05]],
    },
    {
      ad: 'Simge sürükleme', aciklama: 'Menüdeki masaüstünde simgeyi tutup sürükle. Klasörün ya da kutunun üstüne gelince hedef parlar, ne olacağı yazar. Burada bir simge kendi kendine klasöre gider, sonra yerine döner.',
      tuslar: [['Klasöre sürükle', () => {
        if (!M.simgeler.some((s) => s.dizili)) { M.simgeler.length = 0; M.doldur(40, { dizili: true, giris: false }); }
        O.SagTik.hazirla(); const k = M.simgeler.find((s) => s.tip === 'klasor' && s.dizili), l = M.simgeler.filter((s) => s.dizili && !s._ucuyor && s.tip !== 'klasor' && !/copkutusu|bilgisayar/.test(s.tip));
        if (!k || !l.length) return;
        const s = O.Y.sec(l), x0 = s.x, y0 = s.y; if (!O.SagTik.tut(s, x0, y0)) return;
        let n = 0; const z = setInterval(() => { n++; const o = Math.min(1, n / 40); O.SagTik.surukle(x0 + (k.x - x0) * o, y0 + (k.y - y0) * o); if (n > 90) { clearInterval(z); O.SagTik.birak(true); } }, 16);
      }]],
    },

    { bolum: 'Arayüz' },
    {
      ad: 'Bildirim', aciklama: 'Oyundaki bütün bildirimler aynı kartla gelir; yalnızca simgesi değişir.',
      tuslar: [['Bilgi', () => O.Arayuz.afis('Bilgi', 'Bir şey oldu.', { sure: 3000, ikon: 'bilgi' })], ['Tamam', () => O.Arayuz.afis('Tamam', 'Bitti.', { sure: 3000, ikon: 'tamam' })],
        ['Uyarı', () => O.Arayuz.afis('Uyarı', 'Çöp kutusu doldu.', { sure: 3000, ikon: 'hata' })]],
    },
    {
      ad: 'Tuş sesleri', aciklama: 'Tuşların üstüne gelince ve tıklayınca yumuşak sesler.',
      tuslar: [['Üzerine gel', () => S().arayuzUzeri()], ['Tıkla', () => S().arayuzTik()], ['Kaydırıcı', () => S().kaydirici(Math.random())], ['Sayı tık', () => S().sayacTik(3)]],
      ses: ['arayuzUzeri', 'arayuzTik', 'kaydirici', 'sayacTik'],
    },
    {
      ad: 'Pencere aç / kapa', aciklama: 'Pencereler zıplayarak açılır: "dıt-dıt".',
      tuslar: [['Aç', () => S().pencereAc()], ['Kapa', () => S().pencereKapat()], ['Duraklat', () => S().duraklat()], ['Devam', () => S().devam()]],
      ses: ['pencereAc', 'pencereKapat', 'duraklat', 'devam'],
    },
    {
      ad: 'Kilit ekranı', aciklama: 'Oyun her açılışta buradan başlar. Tıkla ya da yukarı kaydır: saat yukarı kayar, oturum kendiliğinden açılır.',
      tuslar: [['Kilitle', () => { O.Kayit.veri.oyuncu.soruldu = true; O.Kabuk.kilitle(null, true); }], ['Kaldır', () => O.Kabuk.kilitKaldir()]],
      kay: [['Kayma süresi (ms)', 'kabuk.kilitMs', 100, 1200, 20], ['Oturum ekranı (ms)', 'kabuk.girisMs', 200, 4000, 100]],
    },
    {
      ad: 'Görev çubuğu simgesi', aciklama: 'Basınca küçülür, bırakınca zıplar. Az harekette durur.',
      tuslar: [['Uygulama', () => zipSimge('')], ['Başlat', () => zipSimge(' gc-baslat')]],
    },
    {
      ad: 'Ekran parlaklığı', aciklama: 'Hızlı ayarlardaki kaydırıcı. En altta bile ekran okunur kalır.',
      tuslar: [['En düşük', () => O.Kabuk.parlaklik(O.AYARLAR.kabuk.parlakEnAz)], ['Tam', () => O.Kabuk.parlaklik(100)]],
      kay: [['En koyu cam', 'kabuk.parlakKarartma', 0, 0.7, 0.05]],
    },
    {
      ad: 'Pencere hareketleri', aciklama: 'Hafif büyüyerek açılır, küçülüp soluklaşarak kapanır. Yaslama ve büyütme yumuşak geçer (geniş ekranda, fareyle).',
      tuslar: [['Aç', () => ornekPencere(true)], ['Kapa', () => ornekPencere(false)],
        ['Büyüt / eski boy', () => { const p = ornekPencere(true); O.Yerlesim.buyut(p); }], ['Sağa yasla', () => { const p = ornekPencere(true); O.Yerlesim.yasla(p, 'sag'); }], ['Köşeye yasla', () => { const p = ornekPencere(true); O.Yerlesim.yasla(p, 'sagalt'); }]],
    },

    { bolum: 'Müzik' },
    {
      ad: 'Arka plan müziği', aciklama: 'Kodla üretilen sakin müzik. Büyük kutlamalarda kendiliğinden kısılır.',
      tuslar: [['Aç/Kapa', () => { const a = O.Kayit.veri.ayarlar; a.muzikAcik = !(a.muzikAcik !== false); S().ayarlariUygula(); bilgi('Müzik ' + (a.muzikAcik ? 'açık' : 'kapalı')); }],
        ['Kısma dene', () => { S().muzikKis(2, 0.1); bilgi('Müzik 2 saniye geri çekildi'); }],
        ['Müziği başlat', () => { S().muzikBaslat(); bilgi('Müzik başlatıldı (ses açıksa duyulur)'); }],
        ['Müziği durdur', () => { S().muzikDurdur(); bilgi('Müzik durduruldu'); }],
        ['Sekme arka planda (kıs)', () => { S().kis(true); bilgi('Ses kısıldı (sekme arka plana geçince böyle olur); 2 sn sonra açılır'); setTimeout(() => S().kis(false), 2000); }]],
      kay: [['Müzik düzeyi', 'kayit.muzikSes', 0, 1, 0.01], ['Efekt düzeyi', 'kayit.efektSes', 0, 1, 0.01]],
    },
    {
      ad: 'Bölüm dertleri', aciklama: 'Kaos Modu 5. bölümden itibaren her bölümde ayrı bir dert çıkarır (şerit, uyarı ve derdin kendisi). Yeni dert başlatınca eskisi iptal olur.',
      tuslar: O.AYARLAR.kaos.dert.sira.map((ad) => [O.METIN.dert[ad].baslik, () => O.Dertler.basla(ad, { galeri: true })])
        .concat([['Dert atlatıldı', () => O.Dertler.bitir('basari')], ['Yetişilemedi', () => O.Dertler.bitir('sure')], ['Dert iptal', () => O.Dertler.bitir('iptal')]]),
      kay: [['Büyük şerit süresi', 'kaos.dert.tanitim', 0, 5, 0.1]],
      ses: [['Dert geldi', () => S().dertBasla()], ['Dert atlatıldı', () => S().dertBitti()], ['Yetişilemedi', () => S().dertKacti()], ['Kardeş geldi', () => S().kardesGeldi(0, 0)], ['Kardeş dosya kaptı', () => S().kardesTuttu(0)], ['Kardeş kaçtı', () => S().kardesKacti(0, 1)], ['Kardeşi ıskaladın', () => S().kardesIska(0)], ['Kardeş pes etti', () => S().kardesPes(0)], ['Kopya yığını', () => S().yapistir(0)], ['Elektrik kesildi', () => S().elektrikKesildi()], ['El feneri', () => S().fenerAc()], ['Göz yakalandı', () => S().gozYakalandi(0)], ['Elektrik geldi', () => S().elektrikGeldi()], ['Öğretmen istedi', () => S().payIstek(0)], ['Doğru dosya', () => S().paySay(0.5, 0)], ['Öğretmen onayladı', () => S().payOnay(1)], ['Kaş kalktı', () => S().payKas()], ['Pencere açıldı', () => S().pencereAcildi(0, 0)], ['Pencere kapandı', () => S().pencereKapandi(2, 0)], ['Pencere kaçtı', () => S().pencereKacti(0)], ['Pencere bölündü', () => S().pencereBolundu(0)], ['Emin misin?', () => S().pencereSordu(1, 0)], ['Pencereler gitti', () => S().pencereGitti(0, 0)], ['Dev Virüs geldi', () => S().patronGeldi(0)], ['Çöp topluyor', () => S().patronTopla(0)], ['Kalkana çarptı', () => S().patronKalkan(0)], ['Çöp koptu', () => S().patronKopar(0, 0.5)], ['Başı döndü', () => S().patronSersem(0)], ['Vuruldu', () => S().patronVur(0, 0.5)], ['Şişiyor', () => S().patronSis(0, 1)], ['Patladı', () => S().patronPatla(0)], ['Kaçtı', () => S().patronKac(0)]],
    },
    {
      ad: 'Yedek disk sorusu', aciklama: '3. bölümden itibaren dalga arasında çıkan mini oyun teklifi. Kurtarınca puan ve güç gelir, kurtaramayınca puan gider ve çöp yağar.',
      tuslar: [['Sor', () => O.Kaos.yedekSor()], ['Kurtarıldı', () => O.Kaos.yedekBitti(true)], ['Kurtarılamadı', () => O.Kaos.yedekBitti(false)]], ses: [['Dosya bulundu', () => S().yedekBulundu()]],
    },
  ];

  /* ---------- Ayar yolları ---------- */
  function kok(yol) {
    if (yol.indexOf('galeri.') === 0) return { nesne: G, yol: yol.slice(7) };
    if (yol.indexOf('kayit.') === 0) return { nesne: O.Kayit.veri.ayarlar, yol: yol.slice(6) };
    return { nesne: A, yol };
  }
  function oku(yol) { const k = kok(yol); return k.yol.split('.').reduce((o, p) => (o ? o[p] : undefined), k.nesne); }
  function yaz(yol, v) {
    const k = kok(yol); const p = k.yol.split('.');
    let o = k.nesne; for (let i = 0; i < p.length - 1; i++) o = o[p[i]];
    o[p[p.length - 1]] = v;
    if (yol.indexOf('kayit.') === 0 && O.Ses) O.Ses.ayarlariUygula();
  }
  const ILK = JSON.parse(JSON.stringify(A));

  /* ---------- Paneli kur ---------- */
  const liste = document.getElementById('gListe');
  const kaydiricilar = [];

  function kaydiriciEkle(kap, etiket, yol, min, max, adim, yazici) {
    const sat = document.createElement('label'); sat.className = 'g-kay';
    const ad = document.createElement('span'); ad.textContent = etiket;
    const inp = document.createElement('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = adim;
    const dg = document.createElement('span'); dg.className = 'deger';
    sat.appendChild(ad); sat.appendChild(inp); sat.appendChild(dg);
    kap.appendChild(sat);
    const ilk = yazici ? yazici.oku() : oku(yol);
    const guncelle = () => {
      const v = yazici ? yazici.oku() : oku(yol);
      inp.value = String(v);
      dg.textContent = Math.abs(v) >= 10 || adim >= 1 ? String(Math.round(v * 100) / 100) : Number(v).toFixed(adim < 0.01 ? 3 : 2);
      sat.classList.toggle('degisti', v !== ilk);
    };
    inp.addEventListener('input', () => {
      const v = Number(inp.value);
      if (yazici) yazici.yaz(v); else yaz(yol, v);
      guncelle();
    });
    guncelle();
    kaydiricilar.push(guncelle);
  }

  function sesAyar(ad) {
    A.ses.efektAyar = A.ses.efektAyar || {};
    return {
      oku: (k) => { const a = A.ses.efektAyar[ad]; return a && a[k] !== undefined ? a[k] : (k === 'ses' ? 1 : 0); },
      yaz: (k, v) => { const a = A.ses.efektAyar[ad] || (A.ses.efektAyar[ad] = { ses: 1, perde: 0 }); a[k] = v; },
    };
  }

  for (const oge of LISTE) {
    if (oge.bolum) {
      const b = document.createElement('div'); b.className = 'g-bolum'; b.textContent = oge.bolum; liste.appendChild(b);
      continue;
    }
    const kart = document.createElement('div'); kart.className = 'g-kart';
    const ust = document.createElement('div'); ust.className = 'g-kart-ust';
    const ad = document.createElement('div'); ad.className = 'g-kart-ad'; ad.textContent = oge.ad;
    const tuslar = document.createElement('div'); tuslar.className = 'g-kart-tuslar';
    (oge.tuslar || []).forEach(([et, f]) => {
      const t = document.createElement('button'); t.className = 'g-tus oynat'; t.textContent = et; t.setAttribute('data-sessiz', '');
      t.addEventListener('click', () => { if (O.Ses) O.Ses.baslat(); f(); });
      tuslar.appendChild(t);
    });
    ust.appendChild(ad); ust.appendChild(tuslar); kart.appendChild(ust);
    if (oge.aciklama) { const p = document.createElement('div'); p.className = 'g-aciklama'; p.textContent = oge.aciklama; kart.appendChild(p); }
    (oge.kay || []).forEach(([et, yol, mn, mx, ad2]) => kaydiriciEkle(kart, et, yol, mn, mx, ad2));
    if (oge.ses && oge.ses.length) {
      const d = document.createElement('details'); d.className = 'g-ses';
      const sm = document.createElement('summary'); sm.textContent = 'Ses ayarı (' + oge.ses.length + ' ses)';
      d.appendChild(sm);
      oge.ses.forEach((sad) => {
        const baslik = document.createElement('div'); baslik.className = 'g-ses-ad'; baslik.textContent = sad;
        d.appendChild(baslik);
        const sa = sesAyar(sad);
        kaydiriciEkle(d, 'Düzey (×)', null, 0, 2, 0.05, { oku: () => sa.oku('ses'), yaz: (v) => sa.yaz('ses', v) });
        kaydiriciEkle(d, 'Perde (yarım ses)', null, -12, 12, 1, { oku: () => sa.oku('perde'), yaz: (v) => sa.yaz('perde', v) });
      });
      kart.appendChild(d);
    }
    liste.appendChild(kart);
  }

  /* ---------- Üst tuşlar ---------- */
  /* Görev çubuğu simgesi kartının örneği: ekranın altında kısa süre durur */
  function zipSimge(ek) {
    const b = document.createElement('button'); b.className = 'gc-app acik calisiyor' + ek; b.style.cssText = 'position:fixed;left:50%;bottom:70px;z-index:80;width:46px;height:46px;border:0';
    b.appendChild(O.Ikon.yap('kaos')); document.body.appendChild(b); void b.offsetWidth; b.classList.add('kb-zipla'); setTimeout(() => b.remove(), 1300);
  }
  /* Pencere hareketleri kartının örnek penceresi: fareyi yutmaz, galeri tuşları çalışmaya devam eder */
  let ornekEk = null;
  function ornekPencere(ac) {
    if (!ornekEk) {
      ornekEk = document.createElement('div'); ornekEk.className = 'ekran pencereli'; ornekEk.id = 'ekran-ornek'; ornekEk.style.cssText = 'pointer-events:none;z-index:30;left:0 !important';
      ornekEk.innerHTML = '<div class="pencere"><div class="pencere-baslik"><span>Örnek pencere</span></div><div class="pencere-govde" style="padding:24px;min-height:260px">Bu pencerenin tek işi açılıp kapanmak.</div></div>';
      document.body.appendChild(ornekEk);
    }
    const acikti = ornekEk.classList.contains('acik');
    if (ac !== acikti) {
      ornekEk.classList.toggle('acik', ac);
      if (ac) { ornekEk._yeni = true; O.Pencere.goster(ornekEk); } else O.Pencere.gizle(ornekEk);
    }
    return ornekEk.firstChild;
  }
  function bilgi(m) { const b = document.getElementById('gBilgi'); b.textContent = m; clearTimeout(bilgi._z); bilgi._z = setTimeout(() => { b.textContent = ''; }, 4000); }

  function degisiklikler(simdi, ilk, yol, cikti) {
    for (const k of Object.keys(simdi)) {
      if (k === 'efektAyar') continue;
      const a = simdi[k], b = ilk ? ilk[k] : undefined;
      if (Array.isArray(a)) { if (JSON.stringify(a) !== JSON.stringify(b)) cikti.push({ yol: yol + k, deger: '[' + a.join(', ') + ']', eski: b ? '[' + b.join(', ') + ']' : '-' }); }
      else if (a && typeof a === 'object') degisiklikler(a, b, yol + k + '.', cikti);
      else if (a !== b) cikti.push({ yol: yol + k, deger: JSON.stringify(a), eski: JSON.stringify(b) });
    }
  }

  document.getElementById('kopyalaTus').addEventListener('click', () => {
    const d = [];
    degisiklikler(A, ILK, '', d);
    const ses = {};
    for (const [ad, v] of Object.entries(A.ses.efektAyar || {})) {
      if (Math.abs(v.ses - 1) > 0.001 || v.perde !== 0) ses[ad] = { ses: Math.round(v.ses * 100) / 100, perde: v.perde };
    }
    let m = '// ===== Efekt galerisinden kopyalanan ayarlar =====\n';
    if (!d.length && !Object.keys(ses).length) m += '// Hiçbir ayar değişmedi.\n';
    if (d.length) {
      m += '// js/ayarlar.js dosyasını aç. Aşağıdaki her satır için o bölümü bul ve sayıyı değiştir:\n';
      for (const x of d) {
        const p = x.yol.split('.');
        m += '//   ' + p.slice(0, -1).join(' → ') + ' bölümünde  ' + p[p.length - 1] + ': ' + x.deger + ',   (eskisi: ' + x.eski + ')\n';
      }
    }
    if (Object.keys(ses).length) {
      m += '//\n// "efektAyar: {}," satırını (ya da var olan efektAyar satırını) tamamen bununla değiştir:\n';
      m += '    efektAyar: { ' + Object.entries(ses).map(([k, v]) => k + ': { ses: ' + v.ses + ', perde: ' + v.perde + ' }').join(', ') + ' },\n';
    }
    const kutu = document.getElementById('kopyaKutu');
    kutu.value = m; kutu.style.display = 'block';
    const yedek = () => { kutu.focus(); kutu.select(); try { document.execCommand('copy'); bilgi('Kopyalandı ✔ (aşağıda da görebilirsin)'); } catch (e) { bilgi('Aşağıdaki yazıyı seçip kopyala.'); } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(m).then(() => bilgi('Kopyalandı ✔ (aşağıda da görebilirsin)'), yedek);
    else yedek();
  });

  document.getElementById('sifirlaTus').addEventListener('click', () => {
    (function geriAl(hedef, kaynak) {
      for (const k of Object.keys(kaynak)) {
        if (Array.isArray(kaynak[k])) hedef[k] = kaynak[k].slice();
        else if (kaynak[k] && typeof kaynak[k] === 'object') { if (!hedef[k]) hedef[k] = {}; geriAl(hedef[k], kaynak[k]); }
        else hedef[k] = kaynak[k];
      }
    })(A, ILK);
    A.ses.efektAyar = JSON.parse(JSON.stringify(ILK.ses.efektAyar || {}));
    kaydiricilar.forEach((f) => f());
    bilgi('Bütün ayarlar ilk hâline döndü.');
  });

  const sesTus = document.getElementById('sesTus');
  sesTus.addEventListener('click', () => {
    const a = O.Kayit.veri.ayarlar; a.sesKapali = !a.sesKapali;
    if (O.Ses) { O.Ses.baslat(); O.Ses.ayarlariUygula(); }
    sesTus.textContent = a.sesKapali ? 'Ses kapalı' : 'Ses açık';
  });
  document.getElementById('gizleTus').addEventListener('click', () => {
    const gizli = document.getElementById('galeri').classList.toggle('gizli');
    document.body.classList.toggle('panel-gizli', gizli);
  });

  window.GALERI_LISTE = LISTE;
})();
