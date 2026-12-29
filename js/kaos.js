/* =====================================================================
   Masaüstü Kaosu – KAOS MODU
   Masaüstü dalga dalga çöple dolar. Oyuncu küçük (ama büyütülebilen)
   seçim kutusuyla temizler, ÖNEMLİ dosyalara dokunmamaya çalışır.
   - Doluluk: masaüstündeki simge sayısı / 250. 250 olunca bölüm kaybedilir.
   - Bölüm = birkaç dalga. Son dalga atlatılınca bölüm biter → puan sayımı.
   - Simge çeşitleri: normal çöp, kaçan, bölünen, virüs, önemli dosya.
   - Güçler: Ctrl+A (hepsini seç), Boşluk (yavaşlat), B (büyük kutu).
   - 1. bölüm öğreticidir: az, büyük, yavaş simge + kısa ipuçları.
   Bütün sayılar ayarlar.js → kaos bölümünde.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const Y = O.Y;
  const MT = O.METIN;
  const KA = A.kaos;

  const KS = O.Kaos = {
    aktif: false,
    bitti: false,          // bölüm sonu / kaybı gösterilirken true (duraklatma kapalı)
    bolum: 1,
    p: null,               // bu bölümün parametreleri
    durum: 'giris',        // 'giris' | 'dalga' | 'mola' | 'bitti' | 'kaybedildi'
    dalga: 0,
    dalgaT: 0, molaT: 0, girisT: 0,
    gelisBirikim: 0, sonrakiGrup: 1,
    onemliZamanlari: [],
    puan: 0, atilan: 0, enBuyukKombo: 0, kaybedilen: 0, patlatilan: 0, kurtarilan: 0,
    miniKuyruk: [],
    guclar: [],
    yavasT: 0, buyukT: 0,
    nabiz: 0, kalpT: 0,
    zamanlayicilar: [],
    simgeCarpani: 1,       // simge büyüklüğü (çekirdek boyutlandırırken kullanır)
    ipucuAktif: null, ipucuKuyruk: [], ipucuGorulen: {},
    tanitim: null,
    sonUyari: {},
    gp: null,
  };

  const GUC_SIMGE = {
    hepsiniSec: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3.4 2.6"/><path d="M7.5 12.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    yavaslat: '<svg viewBox="0 0 24 24"><path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M9 19.5c1-2 2-2.6 3-2.6s2 .6 3 2.6z" fill="currentColor"/></svg>',
    buyukKutu: '<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 8V3h5M21 8V3h-5M3 16v5h5M21 16v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  KS.GUC_SIMGE = GUC_SIMGE;

  /* ---------- Bölüm parametreleri ---------- */
  // [1. bölümde, her bölümde artış, sınır] üçlüsünden n. bölümün değerini hesapla
  function egri(d, n) {
    const v = d[0] + d[1] * (n - 1);
    return d[1] >= 0 ? Math.min(v, d[2]) : Math.max(v, d[2]);
  }
  KS.parametre = function (n) {
    n = Math.max(1, Math.floor(n));
    const tur = (oran, bas) => (n >= bas ? egri(oran, n - bas + 1) : 0);
    return {
      bolum: n,
      dalgaSayisi: KA.ilkBolumDalga[n - 1] || KA.dalgaSayisi,
      dalgaSure: KA.dalgaSure,
      baslangic: Math.max(Math.round(egri(KA.baslangicSimge, n)), KA.ilkBolumSimge[n - 1] || 0),
      gelisHizi: Math.max(egri(KA.gelisHizi, n), KA.ilkBolumHiz[n - 1] || 0),
      dalgaCarpan: KA.dalgaCarpan.map((c, i) => Y.lerp(c, KA.dalgaCarpanGec[i], Y.sinirla((n - KA.dalgaCarpanGecis[0]) / (KA.dalgaCarpanGecis[1] - KA.dalgaCarpanGecis[0]), 0, 1))),
      hiz: egri(KA.yuzmeHizi, n),
      boyut: egri(KA.simgeBoyut, n),
      kacan: tur(KA.kacanOran, KA.kacanBaslar),
      bolunen: tur(KA.bolunenOran, KA.bolunenBaslar),
      virus: tur(KA.virusOran, KA.virusBaslar),
      onemli: Math.floor(egri(KA.onemliDalga, n)) + (O.Gelisim ? O.Gelisim.onemliEk() : 0),
      ogretici: n === 1,
      bomba: O.Dogus && n >= 2 && O.Dogus.icerikAcik('bomba') ? A.dogus.bombaOran : 0,
      miknatis: O.Dogus && n >= 2 && O.Dogus.icerikAcik('miknatis') ? A.dogus.miknatisOran : 0,
    };
  };

  /* Bu bölümde masaüstü kaç simgede taşar? Erken bölümlerde az, bölüm ilerledikçe çok.
     Aynı bölümü kaybeden oyuncuya her seferinde biraz daha yer açılır. */
  KS.sinirHesapla = function (bolum, kayip, genis) {
    if (genis) return KA.dolulukSiniri;
    const n = Math.max(KA.sinirIlk, KA.sinirTaban + KA.sinirArtis * bolum);
    return Math.min(KA.dolulukSiniri, Math.round(n * (1 + KA.sinirKayipEk * (kayip || 0))));
  };
  KS.sinir = KA.dolulukSiniri;
  KS.kayip = { bolum: 0, n: 0 };   // aynı bölümde üst üste kayıp (yalnız bu oturumda)

  /* Yeni simgenin türünü bölümün olasılıklarına göre seç */
  KS.turSec = function (p, r) {
    r = r === undefined ? Math.random() : r;
    if (r < (p.bomba || 0)) return 'bomba';
    r -= (p.bomba || 0);
    if (r < (p.miknatis || 0)) return 'miknatis';
    r -= (p.miknatis || 0);
    if (r < p.virus) return 'virus';
    r -= p.virus;
    if (r < p.kacan) return 'kacan';
    r -= p.kacan;
    if (r < p.bolunen) return 'bolunen';
    return 'cop';
  };

  /* Tek kutudaki çöplerin puanı: taban × (1 + artış × (n − 1)) */
  KS.zincirPuani = function (taban, n) {
    return Math.round(taban * (1 + (KA.komboArtis + (O.Dogus ? O.Dogus.komboEk() : 0)) * Math.max(0, n - 1)));
  };

  /* Bölüm sonu gelişim puanı kalemleri (Bölüm 5.1) */
  KS.gpHesapla = function (v) {
    const k = [];
    k.push({ id: 'bolum', etiket: MT.bsKalemBolum, deger: KA.gpBolumTaban + KA.gpBolumArtis * v.bolum });
    k.push({ id: 'puan', etiket: Y.doldur(MT.bsKalemPuan, { puan: Y.sayi(v.puan) }), deger: Math.floor(v.puan / KA.gpPuanBolen) });
    k.push({ id: 'kombo', etiket: Y.doldur(MT.bsKalemKombo, { kombo: v.enBuyukKombo }), deger: v.enBuyukKombo * KA.gpKombo });
    if (v.korunan > 0) k.push({ id: 'korunan', etiket: Y.doldur(MT.bsKalemKorunan, { sayi: v.korunan }), deger: v.korunan * KA.gpKorunan });
    const bos = Y.sinirla(1 - v.doluluk, 0, 1);
    k.push({ id: 'temiz', etiket: Y.doldur(MT.bsKalemTemiz, { oran: Math.round(bos * 100) }), deger: Math.round(bos * KA.gpTemizMaks) });
    if (v.kurtarilan > 0) k.push({ id: 'kurtarilan', etiket: Y.doldur(MT.bsKalemKurtarilan, { sayi: v.kurtarilan }), deger: v.kurtarilan * O.AYARLAR.mini.gpBasari });
    if (v.kaybedilen > 0) k.push({ id: 'kaybedilen', etiket: Y.doldur(MT.bsKalemKaybedilen, { sayi: v.kaybedilen }), deger: -v.kaybedilen * KA.gpKaybedilen });
    if (v.kalanGuc > 0) k.push({ id: 'guc', etiket: Y.doldur(MT.bsKalemGuc, { sayi: v.kalanGuc }), deger: v.kalanGuc * KA.gpKalanGuc });
    let toplam = Math.max(0, k.reduce((t, x) => t + x.deger, 0));
    if (v.tekrar && toplam > 0) { const d = Math.round(toplam * KA.hedef.tekrarOran) - toplam; k.push({ id: 'tekrar', etiket: MT.hedef.tekrar, deger: d }); toplam += d; }
    if (v.yeniTik > 0) { const d = v.yeniTik * KA.hedef.tikPuan; k.push({ id: 'tik', etiket: Y.doldur(MT.hedef.yeniTik, { sayi: v.yeniTik }), deger: d }); toplam += d; }
    // Doğuş bonusu: Altın Puan + tırmanış çarpanı (kısa tırmanış)
    const D = O.Dogus;
    if (D && D.sayi() > 0 && toplam > 0) {
      const c = D.gpCarpan(), ek = Math.round(toplam * c) - toplam;
      if (ek !== 0) { k.push({ id: 'dogus', etiket: Y.doldur(MT.bsKalemDogus, { carpan: String(Math.round(c * 100) / 100).replace('.', ',') }), deger: ek }); toplam += ek; }
    }
    return { kalemler: k, toplam };
  };
  /* Dalganın t. saniyesinde geliş hızı kaç katına çıkar? (dalga sırası × dalganın kendi içindeki nefesi) */
  KS.gelisCarpan = function (p, dalga, t) {
    const oran = t / p.dalgaSure, a = KA.dalgaAkis;
    return p.dalgaCarpan[Math.min(dalga, p.dalgaCarpan.length) - 1] * (a.find((x) => oran < x[0]) || a[a.length - 1])[1];
  };
  /* Bütün dalgalarda toplam kaç simge gelir (boş ekran hızlanması hariç); denge tahmini de bunu kullanır */
  KS.toplamGelis = function (p) {
    let bas = 0, ort = 0;
    for (const [son, carpan] of KA.dalgaAkis) { ort += (son - bas) * carpan; bas = son; }
    let t = 0;
    for (let d = 0; d < p.dalgaSayisi; d++) t += p.dalgaCarpan[Math.min(d, p.dalgaCarpan.length - 1)];
    return p.gelisHizi * p.dalgaSure * ort * t;
  };
  KS.teselliHesapla = function (v) {
    return Math.max(5, Math.round((Math.floor(v.puan / KA.gpPuanBolen) + v.enBuyukKombo * KA.gpKombo) * KA.gpKayipOran));
  };

  /* Kutu sınırı (piksel): kademe Gelişim Mağazası'ndan, Büyük Kutu gücü +1 kademe */
  KS.kutuKademe = function () { return O.Gelisim.kutuKademe(KS.buyukT > 0); };
  KS.kutuSiniriHesapla = function () {
    if (KS.sinavmi) return KA.kutuKademeleriCm[KA.kutuKademeleriCm.length - 2] * KA.cmPiksel * O.Masaustu.olcek; // Son Sınav: hep 20×20
    return KA.kutuKademeleriCm[KS.kutuKademe()] * KA.cmPiksel * O.Masaustu.olcek; // 0 = sınırsız
  };

  /* Oyun zamanında çalışan küçük zamanlayıcı (duraklatınca o da durur) */
  function zamanla(sn, f) { KS.zamanlayicilar.push({ t: sn, f }); }

  /* Çöp kutularını kur: sayı, kapasite ve boşaltma süresi Gelişim Mağazası'ndan gelir */
  KS.kutulariKur = function () {
    const G = O.Gelisim, liste = [];
    const kap = G.kapasite(), sure = G.bosaltmaSuresi();
    for (let i = 0; i < G.copSayisi(); i++) {
      liste.push(O.Cop.olustur({ kose: A.gelisim.koseler[i], kapasite: kap, gorselKapasite: kap, bosaltirkenKabul: false, bosaltmaSuresi: sure }));
    }
    O.Cop.kur(liste);
    O.Masaustu.ucusCarpani = G.ucusCarpani();
    O.Masaustu.secimYavas = G.secimYavas();
    O.Masaustu.uyariIsigi = !!(O.Dogus && !KS.sinavmi && O.Dogus.uyariIsigi());
  };

  /* ---------- Başlat ---------- */
  const kayitRahat = () => !!O.Kayit.veri.ayarlar.rahatMod;

  KS.baslat = function (bolum, secenek) {
    const M = O.Masaustu, U = O.Arayuz, E = O.Efekt;
    const kayit = O.Kayit.veri.kaos;
    bolum = Math.max(1, Math.floor(bolum || kayit.bolum || 1));
    const sinav = !!(secenek && secenek.sinav);
    KS.sinavmi = sinav;
    // Son Sınav: çok kalabalık, çok hızlı, çok sayıda önemli dosya; önemli dosya atılırsa sınav biter
    const p = KS.p = sinav ? Object.assign(KS.parametre(20), A.gelisim.sinav.parametre, { ogretici: false, sinav: true, bomba: 0, miknatis: 0 }) : KS.parametre(bolum);
    if (!sinav && kayitRahat()) p.dalgaCarpan = KA.dalgaCarpanRahat;
    if (!sinav && O.Dogus && O.Dogus.kaosPlusAktif()) {
      const kp = A.dogus.kaosPlus;
      p.baslangic = Math.round(p.baslangic * kp.baslangic); p.gelisHizi *= kp.gelisHizi; p.hiz *= kp.hiz; p.onemli += kp.onemliEk;
    }
    Object.assign(KS, {
      aktif: true, bitti: false, bolum, durum: 'giris', dalga: 0, dalgaT: 0, molaT: 0, girisT: 0,
      gelisBirikim: 0, bekleyenGuc: false, gucAtisi: false, sinavKaybi: false, sonrakiGrup: 1, onemliZamanlari: [],
      puan: 0, atilan: 0, enBuyukKombo: 0, kaybedilen: 0, patlatilan: 0, kurtarilan: 0, miniKuyruk: [],
      guclar: [], geriYuklenen: 0, geriBekliyor: 0, supurge: null, supurgeT: 0, yavasT: 0, buyukT: 0, nabiz: 0, kalpT: 0, zamanlayicilar: [],
      ozel: (!sinav && secenek && secenek.ozel) || null,   // Bölümler penceresinden alınan tek kullanımlık güç
      dalgaBas: 0, kirli: false, tertemizT: 0, tehlike: false, ferahT: 0, gucT: 0,
      ipucuAktif: null, ipucuKuyruk: [], ipucuGorulen: {}, ipucuAra: 0, ipucuAn: 0, tanitim: null, sonUyari: {}, gp: null,
      ogretici: !sinav && p.ogretici && !kayit.ogreticiBitti,
    });
    // Eğitim turlarını bitiren oyuncuya aynı ipuçları ikinci kez gösterilmez
    if (O.Kayit.veri.oyuncu.egitim === 2) KS.ipucuGorulen = { kutuCiz: true, copDoluyor: true, onemli: true };
    KS.simgeCarpani = p.boyut;
    const kayip = !sinav && KS.kayip.bolum === bolum ? KS.kayip.n : 0;
    KS.sinir = KS.sinirHesapla(bolum, kayip, sinav || kayitRahat());
    if (O.Ses) O.Ses.muzikGerilim(false, true);
    if (O.Basarim) O.Basarim.olay('bolumBasladi');
    O.Cekirdek.yavasT = 0;
    ipucuGizle(true);
    U.afislerTemizle();
    document.querySelectorAll('.guc-ucan, .geri-soru').forEach((el) => el.remove());
    U.ekranGizle('bolumsonu', { sessiz: true });
    U.ekranGizle('bolumkaybi', { sessiz: true });

    if (O.MiniOyun) O.MiniOyun.kapat(true);
    KS.yedekVar = false; yedekKapat = null;
    if (sinav) O.Bolumler.bitir(); else O.Bolumler.basla(bolum, p);
    const dert = O.Dertler.hazirla(bolum, sinav || KS.ozel === 'rahatsiz', p.dalgaSayisi);   // 2. bölümden itibaren her bölümün ayrı bir derdi var
    O.Seri.basla('kaos');
    E.temizle();
    M.temizle();
    M.girisKilit = false;
    M.komboCarpan = 1;
    M.komboKademeleri = KA.komboKademeler;
    M.carpismaIzinli = true;
    M.kacisAcik = true;
    M.zamanOlcek = 1;
    M.kutuSinirRenk = null;
    M.hizAyarla(p.hiz);
    KS.kutulariKur();
    M.modOlay = KS.olay;

    document.body.classList.add('mod-kaos');
    O.Cekirdek.oyunaGec(KS);        // boyutlandırma burada (simge büyüklüğü bölüme göre)
    M.kutuSinir = KS.kutuSiniriHesapla();
    // açılışta aynı türler yan yana dizilir: ilk kutuda bile seçecek bir şey olsun
    let tip = null, kalan = 0;
    M.doldur(p.baslangic, { giris: true, dizili: true, yanYana: true, turSec: () => KS.turSec(p), hazirla: hazirla,
      adSec: (tur) => { if (kalan-- <= 0) { tip = O.Bolumler.kumeTipi() || Y.torba(KA.takimTurleri); kalan = Y.rastTam(2, 4); } return kumeAdi(tur, tip); } });

    gorevCubuguKur();
    // Kalıcı avantaj: Güçle Başla (Son Sınav'da yok)
    if (!sinav && O.Dogus && O.Dogus.gucleBasla() > 0) {
      for (let i = 0; i < Math.min(O.Dogus.gucleBasla(), KS.yuvaSayisi()); i++) zamanla(0.8 + i * 0.5, () => KS.gucVer(gucSec(), { x: M.W * 0.5, y: M.H * 0.5 }));
    }
    // bölüm adı afişi: altında hedef yazar (yeni kutu alındıysa kutunun boyu)
    const yeniKutu = O.Magaza && O.Magaza.yeniKutu;
    if (O.Magaza) O.Magaza.yeniKutu = null;
    const genisledi = kayip > 0 && !yeniKutu && KS.sinir > KS.sinirHesapla(bolum, kayip - 1, kayitRahat());
    U.afis(Y.doldur(MT.bolumBaslik, { bolum }), genisledi ? Y.doldur(MT.bolumSinirArtti, { sinir: KS.sinir }) : yeniKutu ? Y.doldur(MT.bolumYeniKutu, { boy: yeniKutu }) : sinav ? '' : Y.doldur(MT.hedef.afis, { hedef: O.Bolumler.yazi(O.Bolumler.hedefi) }), { sinif: 'afis-bolum', sure: dert ? 2200 : 1400 });
    if (sinav) {
      U.afislerTemizle();
      U.afis(MT.sinav.baslik, MT.sinav.alt, { sinif: 'afis-son afis-dalga', sure: 2600 });
      if (O.Ses) O.Ses.sinavBasla();
    } else if (O.Ses) O.Ses.bolumBasla();
  };

  /* Son Sınav'ı başlat (Mağaza'daki Sınırsız Kutu kartından) */
  KS.sinavBaslat = function () { KS.baslat(20, { sinav: true }); };

  /* Yeni simgeye türüne özel hazırlık */
  function hazirla(s) {
    if (s.tur === 'bolunen') s.bolunT = Y.rast(KA.bolunmeSure[0], KA.bolunmeSure[1]);
  }

  KS.durdur = function () {
    const M = O.Masaustu;
    if (O.MiniOyun) O.MiniOyun.kapat(true);
    O.Dertler.bitir('iptal'); O.Dertler.bekleyen = null;
    O.Bolumler.bitir();
    KS.miniKuyruk = [];
    document.querySelectorAll('.geri-soru').forEach((e) => e.remove());
    O.Masaustu.uyariIsigi = false;
    KS.aktif = false; KS.bitti = false; KS.sinavmi = false;
    M.kutuSinir = 0; M.kacisAcik = false; M.komboKademeleri = null; M.zamanOlcek = 1; M.kutuSinirRenk = null;
    KS.simgeCarpani = 1; O.Seri.bitir();
    if (O.Ses) O.Ses.muzikGerilim(false, true);
    KS.zamanlayicilar.length = 0;
    document.body.classList.remove('mod-kaos');
    O.Arayuz.$('gckGuclar').textContent = ''; document.getElementById('gorevCubugu').classList.remove('cok-yuva');   // boş güç yuvası öteki modlarda durmasın
    ipucuGizle(true);
    document.querySelectorAll('.guc-ucan').forEach((el) => el.remove());
    O.Arayuz.ekranGizle('bolumsonu', { sessiz: true });
    O.Arayuz.ekranGizle('bolumkaybi', { sessiz: true });
  };

  /* ---------- Dalgalar ---------- */
  function dalgaBaslat(n) {
    const p = KS.p, U = O.Arayuz;
    KS.dalga = n; KS.dalgaT = 0; KS.durum = 'dalga'; KS.dalgaBas = KS.atilan;
    KS.gelisBirikim = 0; KS.sonrakiGrup = grupBoyu();
    // önemli dosyaların bu dalgada geleceği anlar
    let adet = p.onemli;
    if (p.ogretici && n < KA.ogreticiOnemliDalga) adet = 0;
    KS.onemliZamanlari = [];
    for (let i = 0; i < adet; i++) KS.onemliZamanlari.push(Y.rast(2.5, p.dalgaSure - 6));
    KS.onemliZamanlari.sort((a, b) => a - b);
    const son = n === p.dalgaSayisi;
    // ilk dalgada kart yok: bölüm kartı zaten yeni çıktı
    if (n > 1) U.afis(Y.doldur(MT.dalgaBaslik, { dalga: n }), son ? MT.sonDalgaAlt : Y.torba(MT.dalgaAltlar), { sinif: 'afis-dalga' + (son ? ' afis-son' : ''), sure: 1800 });
    if (O.Ses) { O.Ses.dalgaBasla(son); O.Ses.muzikGerilim(son && !kayitRahat()); }
    gorevCubuguGuncelle(true);
    if (KS.ogretici) {
      if (n === 1) zamanla(1.2, () => ipucu('kutuCiz'));
      if (n === KA.ogreticiOnemliDalga && adet > 0) zamanla(Math.max(0.5, KS.onemliZamanlari[0] + 1.6 - 0), () => ipucu('onemli'));
      if (son) zamanla(0.8, () => ipucu('sonDalga'));
    }
  }

  /* Kutudakilerin hepsi aynı türden mi (virüs ya da önemli dosya karıştıysa sayılmaz) */
  KS.ayniTurMu = (z) => z.inenCop >= KA.takimEnAz && z.inen === z.inenCop && Object.keys(z.tipler).length === 1;

  /* Aynı türden küme: türe uygun bir ad (virüs, bomba, mıknatıs kendi adını kullanır) */
  const kumeAdi = (tur, tip) => (tip && (tur === 'cop' || tur === 'kacan' || tur === 'bolunen') ? O.Dosya.rastAd(tip) : undefined);

  function grupBoyu() {
    const g = KA.gelisGrup;
    const ust = KS.p.ogretici ? Math.min(2, g[1]) : g[1];
    return Y.rastTam(g[0], ust);
  }

  /* Bir grup yeni simge masaüstüne düşer (yakın yerlere, yukarıdan ya da kenardan) */
  function grupEkle(adet) {
    const M = O.Masaustu;
    const sn = M.sinirlar();
    const cx = Y.rast(sn.minX + 60, sn.maxX - 140), cy = Y.rast(sn.minY + 40, sn.maxY - 40);
    const stil = Math.random() < 0.65 ? 'yagmur' : 'kenar';
    // grup, oyuncunun kutusuna sığacak kadar yakın düşer: iyi nişan alan hepsini tek kutuda toplar
    const kutu = M.kutuSinir > 0 ? M.kutuSinir / M.olcek : Infinity;
    const yx = Y.sinirla(kutu * KA.grupYayilma[0], 45, 110) * M.olcek, yy = Y.sinirla(kutu * KA.grupYayilma[1], 38, 80) * M.olcek;
    const tip = O.Bolumler.kumeTipi() || (Math.random() < KA.takimKume ? Y.torba(KA.takimTurleri) : null);
    for (let i = 0; i < adet; i++) {
      const tur = KS.turSec(KS.p);
      const s = M.kenardanEkle(stil, { tur, ad: kumeAdi(tur, tip), hx: cx + Y.rast(-yx, yx), hy: cy + Y.rast(-yy, yy) });
      hazirla(s);
    }
    if (O.Ses) O.Ses.gelis(O.Efekt.pan(cx));
  }

  function onemliEkle() {
    const M = O.Masaustu;
    const sn = M.sinirlar();
    const s = M.kenardanEkle('yagmur', { tur: 'onemli', hx: Y.rast(sn.minX + 60, sn.maxX - 160), hy: Y.rast(sn.minY + 40, sn.maxY - 60) });
    s.yeniOnemli = 3;   // birkaç saniye parıltılı halka: "bu yeni geldi, dikkat"
    return s;
  }

  /* ---------- Güncelleme ---------- */
  /* Kalıcı avantajlar: Otomatik Boşaltma ve Süpürge Yardımcısı */
  function kaliciGuncelle(dt) {
    const D = O.Dogus; if (!D || KS.sinavmi) return;
    const oto = D.otoBosalt();
    if (oto > 0) {
      for (const b of O.Cop.kutular) {
        if (b.sayi >= b.kapasite && !b.bosaltiliyor) { b._otoT = (b._otoT || 0) + dt; if (b._otoT >= oto) { b._otoT = 0; O.Cop.bosalt(b); } }
        else b._otoT = 0;
      }
    }
    const sup = D.supurge();
    if (sup && (KS.durum === 'dalga' || KS.durum === 'mola') && !(O.MiniOyun && O.MiniOyun.aktif)) supurgeGuncelle(dt, sup);
  }
  function supurgeGuncelle(dt, sup) {
    const M = O.Masaustu, E = O.Efekt, S = KS.supurge;
    if (!S) {
      KS.supurgeT += dt;
      if (KS.supurgeT < sup.aralik) return;
      const aday = M.simgeler.filter((x) => (x.tur === 'cop' || x.tur === 'bolunen') && !x.secili && !x.yol && x.gelisGecikme <= 0 && x.gelis >= 1);
      if (!aday.length) return;
      KS.supurgeT = 0;
      const hedef = Y.sec(aday);
      KS.supurge = { x: hedef.x < M.W / 2 ? -60 : M.W + 60, y: hedef.y, hedef, durum: 'gel', t: 0, yon: hedef.x < M.W / 2 ? 1 : -1 };
      return;
    }
    S.t += dt;
    const h = S.hedef;
    if (M.simgeler.indexOf(h) < 0 || h.secili || h.yol) { S.durum = 'git'; S.t = 0; }
    if (S.durum === 'gel') {
      const dx = h.x - S.x, dy = h.y + 26 * M.olcek - S.y, d = Math.hypot(dx, dy), v = A.dogus.supurgeHiz * M.olcek;
      S.x += dx / (d || 1) * Math.min(d, v * dt); S.y += dy / (d || 1) * Math.min(d, v * dt);
      S.yon = dx >= 0 ? 1 : -1;
      if (d < 8) { S.durum = 'sup'; S.t = 0; if (O.Ses) O.Ses.supurge(E.pan(S.x)); }
    } else if (S.durum === 'sup') {
      if (S.t >= A.dogus.supurgeBeklemeSure) {
        const i = M.simgeler.indexOf(h);
        if (i >= 0) {
          O.Bolumler.say('atildi', M.simgeler[i]); M.simgeler.splice(i, 1); KS.atilan++; O.Kayit.veri.kaos.tirmanisAtilan++;
          O.Kayit.veri.kaos.istatistik.atilanCop++;
          E.patlat(h.x, h.y, 16, { tip: E.TIP.YILDIZ, hizMin: 60, hizMax: 220, omurMin: 0.3, omurMax: 0.7, boyutMin: 3, boyutMax: 6, renkler: ['#ffffff', '#9be7ff', '#ffe08a'] });
          puanEkle(KA.puanCop);
          E.yazi('+' + KA.puanCop, h.x, h.y - 30 * M.olcek, { boyut: 20, renk: '#9be7ff', sure: 0.9, vy: -50 });
        }
        S.durum = 'git'; S.t = 0;
        S.yon = S.x < M.W / 2 ? -1 : 1;
      }
    } else {
      S.x += S.yon * A.dogus.supurgeHiz * 1.3 * M.olcek * dt;
      if (S.t > 3 || S.x < -90 || S.x > M.W + 90) KS.supurge = null;
    }
  }

  KS.guncelle = function (dt) {
    if (!KS.aktif) return;
    const M = O.Masaustu, p = KS.p;
    // zamanlayıcılar
    for (let i = KS.zamanlayicilar.length - 1; i >= 0; i--) {
      const z = KS.zamanlayicilar[i];
      z.t -= dt;
      if (z.t <= 0) { KS.zamanlayicilar.splice(i, 1); z.f(); }
    }
    // mini oyun ya da soru açıkken güç süresi de masaüstüyle aynı oranda yavaşlar: güç boşa akmasın
    const miniAcik = !!(O.MiniOyun && O.MiniOyun.aktif), tanitimAcik = miniAcik && O.MiniOyun.aktif.durum === 'giris' && O.MiniOyun.aktif.ilk;
    gucZamanlari(dt, tanitimAcik ? 0 : miniAcik ? O.AYARLAR.mini.dolulukHizi : 1);
    ozelSimgeler(dt);
    // seri süresi, oyuncunun elinde olmayan beklemelerde akmaz: mola, havadaki çöp, boşalan kutu, boş ekran, mini oyun
    tertemizBak(dt);
    O.Seri.guncelle(dt * M.zamanOlcek, KS.durum !== 'dalga' || M.ucanlar.length > 0 || M.zincirler.length > 0 || M.simgeler.length <= KA.bosEkranEsik ||
      O.Cop.kutular.some((b) => b.bosaltiliyor) || !!(O.MiniOyun && O.MiniOyun.aktif));
    kaliciGuncelle(dt);
    if (!KS.galeri && !KS.sinavmi && (KS.durum === 'dalga' || KS.durum === 'mola')) O.Kayit.veri.kaos.oynananSure += dt;
    if (KS.tanitim) { KS.tanitim.t -= dt; if (KS.tanitim.t <= 0 || M.simgeler.indexOf(KS.tanitim.s) < 0) KS.tanitim = null; }

    // yavaşlatınca yeni simgeler de yavaş gelir; mini oyun açıkken masaüstü yarı hızda dolar
    const miniVar = !!(O.MiniOyun && O.MiniOyun.aktif);
    // ilk kez açılan mini oyunun tanıtımında ("Başla" beklenirken) masaüstü hiç dolmaz
    const tanitimda = miniVar && O.MiniOyun.aktif.durum === 'giris' && O.MiniOyun.aktif.ilk;
    const sd = dt * M.zamanOlcek * (tanitimda ? 0 : miniVar ? O.AYARLAR.mini.dolulukHizi : 1);
    O.Dertler.guncelle(sd, KS.durum, KS.dalga, KS.dalgaT, KS.miniKuyruk.length > 0 || KS.geriBekliyor > 0);
    if (KS.durum === 'giris') {
      KS.girisT += dt;
      if (KS.girisT >= 2.3) { yeniTurTanit(); dalgaBaslat(1); }
    } else if (KS.durum === 'dalga') {
      KS.dalgaT += sd;
      const hiz = p.gelisHizi * KS.gelisCarpan(p, KS.dalga, KS.dalgaT);
      // dalganın son saniyeleri nefes payı: hızlandırma yok, erken temizleyen ekranı toparlanmış görür
      const nefes = KS.dalgaT >= p.dalgaSure * KA.dalgaAkis[KA.dalgaAkis.length - 2][0];
      if (KS.bekleyenGuc && KS.dalgaT > 2 && (M.simgeler.length >= KA.gucDalgaSimge || KS.dalgaT >= KA.gucDalgaEnGec)) { KS.bekleyenGuc = false; KS.gucVer(null, null); }
      // ekran neredeyse boşsa yeni simgeler 4 kat hızlı gelir: oyuncu boş ekranda beklemesin (dalga süresi aynı kalır)
      const kapanis = kapanisMi();   // bölümün son saniyeleri: yeni çöp gelmez, temizleyen bitirir
      const bosCarpan = (!KS.galeri && !nefes && M.simgeler.length <= KA.azEkranEsik) ? KA.bosEkranHiz : 1;
      if (!kapanis) KS.gelisBirikim += hiz * sd * bosCarpan * O.Dertler.gelis();
      while (KS.gelisBirikim >= KS.sonrakiGrup) {
        KS.gelisBirikim -= KS.sonrakiGrup;
        grupEkle(KS.sonrakiGrup);
        KS.sonrakiGrup = grupBoyu();
      }
      while (KS.onemliZamanlari.length && KS.dalgaT >= KS.onemliZamanlari[0]) { KS.onemliZamanlari.shift(); onemliEkle(); }
      // mini oyun açıkken ya da sırada bekleyen varsa dalga bitmez (önce dosya kurtarılsın)
      if (KS.dalgaT >= p.dalgaSure || (kapanis && copSayisi() <= KA.sonDalgaKalan)) {
        // ayrıca: geri yükle sorusu açıksa, havada önemli dosya varsa, son dalgada havada simge/zincir varsa bölüm bitmez
        const sonDalga = KS.dalga >= p.dalgaSayisi;
        const havada = M.ucanlar.some((f) => f.s && f.s.tur === 'onemli') || (sonDalga && (M.ucanlar.length || M.zincirler.length || M.bekleyen || KS.gucAtisi));   // atılmak üzere olanlar da sayılır
        if (miniVar || KS.miniKuyruk.length || KS.geriBekliyor > 0 || havada || KS.sinavKaybi || O.Dertler.aktif) KS.dalgaT = Math.min(KS.dalgaT, p.dalgaSure); else dalgaBitti();
      }
    } else if (KS.durum === 'mola') {
      if (!KS.yedekVar) KS.molaT -= sd;   // yedek disk sorusu ve oyunu sürerken mola bekler
      bosaltmaDaveti();
      if (KS.molaT <= 0) dalgaBaslat(KS.dalga + 1);
    }

    // doluluk
    if (KS.durum === 'dalga' || KS.durum === 'mola') {
      const n = M.simgeler.length;
      // Rahat mod bölüm ortasında açılırsa masaüstü hemen genişler, gösterge de yenilenir
      if (KS.sinir !== KA.dolulukSiniri && kayitRahat()) { KS.sinir = KA.dolulukSiniri; KS._sonDoluluk = -1; }
      const oran = n / KS.sinir;
      if (n >= KS.sinir) { if (KS.ozel === 'guvenli') guvenliMod(); else kaybet(); return; }
      // kritik: kalp atışı ve kenarlarda kırmızı nabız
      if (oran >= KA.kritikOran) {
        KS.tehlike = true;
        const sid = (oran - KA.kritikOran) / (1 - KA.kritikOran);
        KS.kalpT -= dt;
        if (KS.kalpT <= 0) {
          KS.kalpT = 1.05 - sid * 0.35;
          KS.nabiz = 1;
          if (O.Ses) O.Ses.kalpAtisi(sid);
        }
      } else {
        KS.kalpT = 0;
        if (KS.tehlike && oran <= KA.ferahOran) { KS.tehlike = false; ferahla(); }
      }
    }
    KS.ferahT = Math.max(0, (KS.ferahT || 0) - dt);
    KS.gucT = Math.max(0, (KS.gucT || 0) - dt);
    KS.nabiz = Math.max(0, KS.nabiz - dt * 1.6);
    ogreticiKontrol();
    gorevCubuguGuncelle(false);
  };

  function dalgaBitti() {
    const p = KS.p;
    if (KS.dalga >= p.dalgaSayisi) { bolumTamam(); return; }
    KS.durum = 'mola';
    KS.molaT = KA.dalgaArasi;
    dalgaKutla(KS.dalga, KS.atilan - (KS.dalgaBas || 0));
    // dalga sonu ödülü
    if (KS.ogretici && KS.dalga === 1) zamanla(1.9, () => KS.gucVer('buyukKutu', null));   // önce "Dalga tamam" yazısı okunsun
    else if (Math.random() < KA.gucDalgaSans) KS.bekleyenGuc = true;                       // sonraki dalgada, işe yarayacağı an gelir
    yedekBak();
  }

  /* Molada çöp yarıdan doluysa "Boşalt" tuşu kendiliğinden çıkar: yeni simge gelmezken boşaltmanın tam zamanı */
  function bosaltmaDaveti() {
    if (KS.yedekVar || KS.molaT < 0.5 || KS.molaT > KA.dalgaArasi - KA.davetGecikme || O.Cop._tusAcik || O.Masaustu.kutu.aktif) return;
    const b = O.Cop.kutular.filter((k) => !k.bosaltiliyor && k.bozukT <= 0 && isFinite(k.kapasite) && k.sayi >= k.kapasite * 0.5)
      .sort((x, y) => y.sayi / y.kapasite - x.sayi / x.kapasite)[0];
    if (b) O.Cop.tusGoster(b, KS.molaT);
  }

  /* Dalga atlatıldı: oyuncu bir şey başardığını o an görsün */
  function dalgaKutla(dalga, sayi) {
    const M = O.Masaustu, E = O.Efekt, cop = O.Cop.kutular[0];
    E.yazi(Y.doldur(MT.dalgaBitti, { dalga }), M.W / 2, M.H * 0.42, { boyut: 34 * Math.min(1.2, M.olcek), renk: '#8ff0c9', sure: 1.9, vy: -14, egim: 0, alt: sayi > 0 ? Y.doldur(MT.dalgaBittiAlt, { sayi: Y.sayi(sayi) }) : null });
    if (cop) { const a = O.Cop.agiz(cop); cop.mutlu = Math.max(cop.mutlu, 1.4); cop.zipla.h -= 130 * M.olcek; E.konfeti(a.x, a.y, 36, { yayilma: 1.2 }); }
    if (O.Ses) O.Ses.dalgaBitti();
  }

  /* Taşmak üzereyken kurtuldu: kırmızı kenarlar yeşile döner, bir nefes */
  function ferahla() {
    const M = O.Masaustu, kutu = O.Cop.kutular[0];
    KS.ferahT = KA.ferahSure;
    O.Efekt.yazi(MT.ferah, M.W / 2, M.H * 0.3, { boyut: 38 * Math.min(1.2, M.olcek), renk: '#8ff0c9', sure: 1.4, vy: -16, alt: MT.ferahAlt });
    if (kutu) { kutu.mutlu = Math.max(kutu.mutlu, 1.4); kutu.zipla.h -= 130 * M.olcek; }
    if (O.Ses) O.Ses.ferah();
  }

  const copSayisi = () => O.Masaustu.simgeler.reduce((t, s) => t + (s.tur === 'onemli' || s.tur === 'virus' ? 0 : 1), 0);   // önemli dosya ve virüs kalan iş sayılmaz
  /* Son dalganın nefes payı mı? (Son Sınav'da yok: orası sonuna kadar sürer) */
  function kapanisMi() {
    return KS.durum === 'dalga' && !KS.sinavmi && !KS.galeri && KS.dalga >= KS.p.dalgaSayisi &&
      KS.dalgaT >= KS.p.dalgaSure * KA.dalgaAkis[KA.dalgaAkis.length - 2][0];
  }
  /* Bölüm kazanıldı: masaüstünde kalan çöpler çöp kutusuna yakın olandan başlayıp sırayla patlar.
     Yalnızca gösteri: puan ve kayıt bundan önce hesaplanır, önemli dosyalar yerinde kalır. */
  function kalanlariTopla() {
    const M = O.Masaustu, E = O.Efekt, kutu = O.Cop.kutular[0];
    const a = kutu ? O.Cop.agiz(kutu) : { x: M.W, y: M.H };
    const liste = M.simgeler.filter((s) => s.tur !== 'onemli');
    if (!liste.length) return;
    liste.sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y));
    const ara = Math.min(KA.toplamaAralik, KA.toplamaSure / liste.length), no = 'topla' + (++M.zincirNo);
    const parca = liste.length > 80 ? 3 : 7, sakin = E.azaltilmis();
    // kalanlar tek süpürmede kutuya uçar (puan vermez); azaltılmış harekette oldukları yerde silinirler
    if (!sakin) liste.forEach((s, i) => zamanla(0.25 + i * ara, () => {
      if (s.gelisGecikme > 0 || M.simgeler.indexOf(s) < 0) return;
      const kt = O.Cop.kutular.length ? O.Cop.kutular.map((b) => O.Cop.agiz(b)).sort((p, q) => Math.hypot(p.x - s.x, p.y - s.y) - Math.hypot(q.x - s.x, q.y - s.y))[0] : a;
      s.dizili = null; s.sabit = false; s.secili = false;
      s.yol = { x0: s.x, y0: s.y, x1: kt.x, y1: kt.y, o0: s.ol.d, t: 0, sure: KA.toplamaUcus, stil: 'topla' };
    }));
    liste.forEach((s, i) => zamanla(0.25 + i * ara + (sakin ? 0 : KA.toplamaUcus), () => {
      const k = M.simgeler.indexOf(s);
      if (k < 0) return;
      M.simgeler.splice(k, 1);
      if (s.gelisGecikme > 0) return;
      E.patlat(s.x, s.y, parca, { tip: E.TIP.KONFETI, hizMin: 60, hizMax: 210, omurMin: 0.4, omurMax: 0.8, boyutMin: 3, boyutMax: 6, renkler: E.palet, yercekim: 420 });
      if (i % Math.ceil(liste.length / 40) === 0) E.halka(s.x, s.y, { r1: 38 * M.olcek, sure: 0.28, renk: 'rgba(255,255,255,0.75)', kalinlik: 2.5 });
      if (O.Ses) O.Ses.copGiris(no, E.pan(s.x));
    }));
  }

  /* Masaüstünde çöp kalmadı: kısa bir "oh be" anı. Hemen ardından yeniler yağar */
  function tertemizBak(dt) {
    const M = O.Masaustu;
    KS.tertemizT = Math.max(0, (KS.tertemizT || 0) - dt);
    const mola = KS.durum === 'mola';
    if (KS.durum !== 'dalga' && !mola) return;
    const cop = M.ucanlar.length > 0 || M.zincirler.length > 0 || M.simgeler.some((s) => s.tur !== 'onemli');
    if (cop) { KS.kirli = true; return; }
    if (kapanisMi()) return;   // son dalgada bunun yerini bölüm sonu kutlaması alır
    if (!KS.kirli || (O.MiniOyun && O.MiniOyun.aktif)) return;
    KS.kirli = false;   // şimdi kutlanmadıysa sonradan, boş ekranda da kutlanmasın
    if (mola ? KS.tertemizT > KA.tertemizAra - KA.tertemizMola : KS.tertemizT > 0 || KS.dalgaT < 2) return;
    KS.tertemizT = KA.tertemizAra;
    tertemizKutla();
  }
  function tertemizKutla() {
    const M = O.Masaustu, E = O.Efekt, kutu = O.Cop.kutular[0];
    E.parilt(0.9);
    E.yazi(Y.torba(MT.tertemiz), M.W / 2, M.H * 0.4, { boyut: 40 * Math.min(1.2, M.olcek), renk: '#ffffff', sure: 1.3, vy: -18, egim: 0 });
    if (!E.azaltilmis()) for (let i = 0; i < 18; i++) E.ekle(E.TIP.YILDIZ, Y.rast(0, M.W), Y.rast(0, M.H), Y.rast(-10, 10), Y.rast(-30, -5), Y.rast(0.5, 1.1), Y.rast(4, 8), '#ffffff', 0, 0.5);
    if (kutu) { kutu.mutlu = Math.max(kutu.mutlu, 1.4); kutu.zipla.h -= 130 * M.olcek; }
    if (O.Ses) O.Ses.parilti();
  }

  /* Kaçan / bölünen / virüs / önemli: zamana bağlı davranışlar */
  function ozelSimgeler(dt) {
    const M = O.Masaustu, E = O.Efekt;
    const liste = M.simgeler;
    const az = E.azaltilmis();
    // Mıknatıs Dosya: yakındaki simgeleri (önemli dosyalar hariç) kendine çeker
    for (const m of liste) {
      if (m.tur !== 'miknatis' || m.yol || m.secili || m.gelisGecikme > 0) continue;
      const R = A.dogus.miknatisYaricap * M.olcek;
      for (const o of liste) {
        if (o === m || o.tur === 'onemli' || o.yol || o.secili || o.gelisGecikme > 0) continue;
        const dx = m.x - o.x, dy = m.y - o.y, d = Math.hypot(dx, dy);
        if (d < R && d > 20 * M.olcek) { const k = A.dogus.miknatisKuvvet * dt * (1 - d / R); o.vx += dx / d * k; o.vy += dy / d * k; }
      }
      if (!az && Math.random() < dt * 4) E.halka(m.x, m.y, { r1: R * 0.5, sure: 0.7, renk: 'rgba(230,57,70,0.5)', kalinlik: 2 });
    }
    for (let i = liste.length - 1; i >= 0; i--) {
      const s = liste[i];
      if (s.tur === 'bolunen' && !s.secili && !s.yol && s.gelisGecikme <= 0 && KS.durum !== 'bitti') {
        const once = s.bolunT;
        s.bolunT -= dt * M.zamanOlcek;
        const u = KA.bolunmeUyari;
        if (s.bolunT < u) {
          s.titreme = Y.sinirla(1 - s.bolunT / u, 0, 1);
          if (Math.ceil(once) !== Math.ceil(s.bolunT) && O.Ses) O.Ses.bolunmeTik(E.pan(s.x));
        }
        if (s.bolunT <= 0) bol(s);
      } else if (s.tur === 'onemli') {
        if (s.yeniOnemli > 0) s.yeniOnemli -= dt;
        if (!az && Math.random() < dt * 1.1) {
          const { ik } = O.Simgeler.olculer();
          E.ekle(E.TIP.YILDIZ, s.x + Y.rast(-ik * 0.55, ik * 0.55), s.y + Y.rast(-ik * 0.55, ik * 0.2), Y.rast(-6, 6), Y.rast(-30, -12), Y.rast(0.5, 0.9), Y.rast(2.5, 4), '#ffe08a', 0, 1.5);
        }
      } else if (s.tur === 'virus' && !az && Math.random() < dt * 0.7) {
        E.ekle(E.TIP.KIVILCIM, s.x + Y.rast(-14, 14), s.y + Y.rast(-14, 10), Y.rast(-30, 30), Y.rast(-50, -10), 0.3, 2, A.tema.virus, 60, 2);
      } else if (s.tur === 'kacan' && s.kaciyor && !az && Math.random() < dt * 9) {
        // kaçarken arkasında toz
        E.ekle(E.TIP.TOZ, s.x - s.vx * 0.12, s.y + 14 * M.olcek, -s.vx * 0.15 + Y.rast(-10, 10), Y.rast(-14, -2), 0.35, Y.rast(2, 3.5), 'rgba(230,240,255,0.8)', 0, 2);
      }
    }
  }

  /* Bölünen çöp ikiye bölünür */
  function bol(s) {
    const M = O.Masaustu, E = O.Efekt;
    const i = M.simgeler.indexOf(s);
    if (i < 0) return;
    M.simgeler.splice(i, 1);
    const { ik } = O.Simgeler.olculer();
    const sn = M.sinirlar();
    for (const yon of [-1, 1]) {
      const c = M.yeniSimge({ tur: 'cop' });
      c.x = Y.sinirla(s.x + yon * ik * 0.45, sn.minX, sn.maxX); c.y = s.y;
      c.vx = yon * Y.rast(60, 110); c.vy = Y.rast(-60, 30);
      c.ol.d = 0.35; c.ol.h = 7; c.ezX.h = 1.5;
      c.gelis = 1;
      M.simgeler.push(c);
    }
    E.patlat(s.x, s.y, 18, { tip: E.TIP.KIVILCIM, hizMin: 80, hizMax: 260, omurMin: 0.3, omurMax: 0.6, renkler: [A.tema.bolunen, '#ffe0c2', '#ffffff'] });
    E.halka(s.x, s.y, { r1: 46 * M.olcek, sure: 0.35, renk: A.tema.bolunen, kalinlik: 3 });
    if (O.Ses) O.Ses.bolunme(E.pan(s.x));
  }

  /* ---------- Masaüstünden gelen olaylar ---------- */
  KS.olay = function (ad, a, b, c) {
    if (!KS.aktif) return;
    O.Dertler.olay(ad, a, b, c);
    const M = O.Masaustu, E = O.Efekt;
    if (ad === 'bosCopBosaltildi' && O.Basarim) O.Basarim.olay('bosKutu');
    if (ad === 'kutuBirakildi') {
      // listede önemli dosya varsa: her şey bir an yavaşlar ("eyvah!")
      if (c && c.some((s) => s.tur === 'onemli')) { O.Cekirdek.yavasla(KA.onemliYavasSure, KA.onemliYavasOlcek); if (O.Ses) O.Ses.muzikKis(1, 0.2); }
    } else if (ad === 'simgeIndi') {
      const s = a, z = b, cop = c;
      if (s.tur === 'onemli') onemliGitti(s, cop);
      else if (s.tur === 'virus') {
        if (O.Basarim) O.Basarim.olay('virusCopte');
        const ag = O.Cop.agiz(cop);
        E.yazi(MT.virusCopte, ag.x - 40 * M.olcek, ag.y - cop.h * 0.9, { boyut: 22, renk: A.tema.virus, sure: 1.6, vy: -30 });
      } else {
        if (O.Dogus) O.Dogus.atilmaEfekti(O.Cop.agiz(cop).x, O.Cop.agiz(cop).y);
        if (s.tur === 'bomba') { E.halka(s.x, s.y, { r1: 90 * M.olcek, sure: 0.4, renk: '#ff9f1c', kalinlik: 4 }); if (O.Ses) O.Ses.bomba(E.pan(s.x)); }
        else if (s.tur === 'miknatis' && O.Ses) O.Ses.miknatis(E.pan(s.x));
        KS.atilan++; O.Kayit.veri.kaos.tirmanisAtilan++;
        O.Bolumler.say('atildi', s);
        z.puanTaban = (z.puanTaban || 0) + (s.tur === 'kacan' ? KA.puanKacan : s.tur === 'bolunen' ? KA.puanBolunen : KA.puanCop);
        O.Kayit.veri.kaos.istatistik.atilanCop++;
      }
    } else if (ad === 'zincirBitti') {
      const z = a, kademe = b;
      const n = z.inenCop;
      if (n > 0 && O.Basarim) O.Basarim.olay('zincir', { inen: n });
      if (n > 0) O.Seri.ekle(n, kademe >= 0);
      if (n > 0 && z.puanTaban) {
        const takim = KS.ayniTurMu(z);
        if (takim) O.Bolumler.say('takim');
        O.Bolumler.say('kombo', n);
        let kazanc = KS.zincirPuani(z.puanTaban, n) * (takim ? KA.takimCarpan : 1);
        // büyük kombo güç verir; yuvalar doluysa karşılığı aynı puanın içinde gelir, ikinci yazı çıkmaz
        if (kademe >= KA.gucKomboKademe && yuvalarDolu()) kazanc += KA.gucDoluPuan;
        puanEkle(kazanc);
        // çoklu atışta çöpün üstündeki sayaç (x5) puana döner; ayrı yazı yalnız tekli atışta
        const cop = O.Cop.hedefSec(z.x, z.y);
        const ag = O.Cop.agiz(cop);
        if (z.inen >= 2) M.kazancGoster(kazanc, z, takim ? MT.ayniTur : '');
        else E.yazi('+' + Y.sayi(kazanc), ag.x - 26 * M.olcek, ag.y - cop.h * 0.75, { boyut: 19 + Math.min(16, n * 1.2), renk: '#ffe08a', sure: 0.9, vy: -70 });
        if (O.Ses && takim) O.Ses.takim(n, E.pan(z.x));
        else if (O.Ses && n >= 5) O.Ses.puan(true);   // küçük atışta notaların altında zaten duyulmuyor
        if (n > KS.enBuyukKombo) KS.enBuyukKombo = n;
        if (KS.ogretici) ogreticiOlay('ilkAtis');
      }
      if (kademe >= KA.gucKomboKademe && !yuvalarDolu()) KS.gucVer(null, { x: z.x, y: z.y });
    } else if (ad === 'geriSekti') {
      const cop = b;
      if (uyariZamani('dolu', 2.5)) {   // kutu almadıysa nedeni yazar: bozuk, boşalıyor ya da dolu
        const ag = O.Cop.agiz(cop);
        E.yazi(cop.bozukT > 0 ? MT.copBozuk : cop.bosaltiliyor ? MT.copBosaliyor : MT.copDolu, Math.min(ag.x - 50 * M.olcek, M.W - 112), ag.y - cop.h, { boyut: 22, renk: '#ff8fa3', sure: 1.3, vy: -30 });
      }
      if (KS.ogretici) ogreticiOlay('copDolu');
    } else if (ad === 'copBosaltildi') {
      if (KS.ogretici) ogreticiOlay('bosaltildi');
    } else if (ad === 'virusTik') {
      if (O.Ses) O.Ses.virusTik(E.pan(a.x));
      if (uyariZamani('ciftTik', 1.2)) E.yazi(MT.virusCiftTikla, a.x, a.y - 40 * M.olcek, { boyut: 18, renk: '#d8ff9c', sure: 0.9, vy: -30 });
    } else if (ad === 'virusPatlat') {
      virusPatlat(a);
    } else if (ad === 'kacisBasladi') {
      if (O.Ses) O.Ses.kacis(E.pan(a.x));
      if (!E.azaltilmis()) E.ekle(E.TIP.TOZ, a.x + 16 * M.olcek, a.y - 22 * M.olcek, 30, -40, 0.5, 4, '#9fe3ff', 200, 1);
    }
  };

  function uyariZamani(ad, sn) {
    const simdi = performance.now() / 1000;
    if (KS.sonUyari[ad] && simdi - KS.sonUyari[ad] < sn) return false;
    KS.sonUyari[ad] = simdi;
    return true;
  }

  function puanEkle(n) {
    KS.puan = Math.max(0, KS.puan + n);
    if (KS.puanSayac) KS.puanSayac.ayarla(KS.puan);
  }

  KS.puanEkle = puanEkle;
  KS.dokun = (x, y) => O.Dertler.dokun(x, y);

  /* Önemli dosya çöpe gitti: kısa panik anı, ardından o dosyanın mini oyunu açılır */
  let sonOnemliTitre = -9;
  function onemliGitti(s, cop, miniYok) {
    O.Seri.bitir();
    const M = O.Masaustu, E = O.Efekt;
    if (O.Basarim) O.Basarim.olay('onemliAtildi', { dosya: s.ad });
    const ag = O.Cop.agiz(cop);
    E.yazi(Y.doldur(MT.onemliGitti, { ad: s.ad }), Y.sinirla(ag.x - 120 * M.olcek, 160, M.W - 160), ag.y - cop.h * 1.1, {
      boyut: 24, renk: '#ff6b6b', sure: 2, vy: -24, alt: O.METIN.mini.kurtarYazi, altRenk: '#ffe08a',
    });
    E.patlat(ag.x, ag.y, 30, { tip: E.TIP.KIVILCIM, hizMin: 100, hizMax: 320, renkler: ['#ff6b6b', '#ffd166', '#ffffff'] });
    E.halka(ag.x, ag.y, { r1: 110 * M.olcek, sure: 0.55, renk: '#ff5a5a', kalinlik: 5 });
    if (Math.abs(M.zaman - sonOnemliTitre) > 1) { sonOnemliTitre = M.zaman; E.titre([50, 40, 80]); }   // aynı atışta kaç dosya giderse gitsin bir kez
    E.sars(0.6);   // kayıp anı hissedilsin (hareketi azaltma açıksa E.sars zaten kısılır)
    cop.egim.h += 5; cop.zipla.h -= 160 * M.olcek; cop.mutlu = 0;
    if (O.Ses) O.Ses.onemliAtildi(E.pan(ag.x));
    if (miniYok) return;
    if (KS.sinavmi) { KS.sinavKaybi = true; zamanla(0.5, () => kaybet('onemli')); return; } // Son Sınav: geri yükleme yok, sınav biter
    const D = O.Dogus;
    if (D && D.geriYukleHak() > KS.geriYuklenen + KS.geriBekliyor && !KS.galeri) { geriSor(s.ad, s.kurtarildi); return; }
    normalAkis(s.ad, s.kurtarildi);
  }
  KS.onemliGitti = onemliGitti;

  /* Kalıcı avantaj: Geri Yükle. Birkaç saniye içinde karar verilir; yoksa her zamanki mini oyun açılır. */
  /* odulsuz: bu dosya daha önce kurtarılmıştı. Aynı dosyayı atıp kurtararak puan kasılmasın diye ödül bir kez verilir */
  function normalAkis(ad, odulsuz) {
    if (O.MiniOyun && O.MiniOyun.dosyadan(ad)) { KS.miniKuyruk.push({ ad, odulsuz: !!odulsuz }); yedekErtele(); zamanla(O.AYARLAR.mini.acilisGecikme, miniSiradaki); }
    else miniBitti(false, ad); // mini oyunu olmayan bir dosya: doğrudan ceza
  }
  function geriSor(ad, odulsuz) {
    const T = MT.dogusUI, sure = A.dogus.geriYukleSoruSure;
    const kap = document.createElement('div');
    kap.className = 'geri-soru';
    const kalan = O.Dogus.geriYukleHak() - KS.geriYuklenen;
    KS.geriBekliyor++;
    yedekErtele();
    kap.innerHTML = '<b></b><p></p><div class="geri-tuslar"><button class="tus tus-birincil" data-odak></button><button class="tus tus-kucuk"></button></div><i class="geri-bar"></i>';
    kap.querySelector('b').textContent = T.geriYukleBaslik;
    kap.querySelector('p').textContent = Y.doldur(T.geriYukleSoru, { hak: kalan });
    const [evet, hayir] = kap.querySelectorAll('button');
    evet.textContent = T.geriYukleEvet; hayir.textContent = T.geriYukleHayir;
    kap.querySelector('.geri-bar').style.animationDuration = sure + 's';
    document.body.appendChild(kap);
    let bitti = false;
    const karar = (geri) => {
      if (bitti) return; bitti = true; kap.remove(); KS.geriBekliyor = Math.max(0, KS.geriBekliyor - 1);
      if (!KS.aktif || KS.durum === 'bitti' || KS.durum === 'kaybedildi') return;
      if (geri) { KS.geriYuklenen++; if (O.Ses) O.Ses.dogusIptal(); miniBitti(true, ad, true); }
      else normalAkis(ad, odulsuz);
    };
    evet.addEventListener('click', () => karar(true));
    hayir.addEventListener('click', () => karar(false));
    zamanla(sure, () => karar(false));
  }
  KS.geriSor = geriSor;

  /* ---------- Yedek disk: hata yapmadan da mini oyun (kazanınca ödül, kaybedince ceza) ----------
     Dalga arasında "yedek diskte eski bir dosya bulundu" sorusu çıkar. Soru ve oyun sürerken mola bekler. */
  function yedekBak() {
    const T = KA.yedek;
    if (KS.dalga !== T.dalga || KS.bolum < T.ilkBolum || KS.sinavmi || KS.miniKuyruk.length || KS.geriBekliyor > 0) return;
    if (KS.bolum !== T.ilkBolum && Math.random() >= T.sans) return;
    KS.yedekVar = true;
    zamanla(T.gecikme, () => { if (KS.yedekVar) yedekSor(); });
  }
  /* Önemli dosya çöpe gidince yedek disk sorusu kapanır, o iş bitince yeniden sorulur (iki soru üst üste binmesin) */
  let yedekKapat = null;
  function yedekErtele() { if (yedekKapat) yedekKapat(); }
  function yedekSonra() { zamanla(1, () => { if (KS.yedekVar && !yedekKapat) yedekSor(); }); }
  function yedekSor() {
    const T = O.METIN.yedek, MO = O.MiniOyun;
    if (!MO || KS.durum === 'bitti' || KS.durum === 'kaybedildi') { KS.yedekVar = false; return; }
    if (MO.aktif || KS.miniKuyruk.length || KS.geriBekliyor > 0) { if (KS.yedekVar) yedekSonra(); return; }
    const ad = Y.sec(Object.keys(MO.dosyalar));
    const kap = document.createElement('div');
    kap.className = 'geri-soru yedek-soru';
    kap.innerHTML = '<b></b><p></p><div class="geri-tuslar"><button class="tus tus-birincil" data-odak></button><button class="tus tus-kucuk"></button></div><i class="geri-bar"></i>';
    kap.querySelector('b').textContent = T.baslik;
    kap.querySelector('p').textContent = Y.doldur(T.soru, { ad });
    const [evet, hayir] = kap.querySelectorAll('button');
    evet.textContent = T.evet; hayir.textContent = T.hayir;
    kap.querySelector('.geri-bar').style.animationDuration = KA.yedek.soruSure + 's';
    document.body.appendChild(kap);
    if (O.Ses) O.Ses.yedekBulundu();
    let bitti = false;
    yedekKapat = () => { if (bitti) return; bitti = true; yedekKapat = null; kap.remove(); yedekSonra(); };
    const karar = (oyna) => {
      if (bitti) return; bitti = true; yedekKapat = null; kap.remove();
      if ((!KS.aktif && !KS.galeri) || KS.durum === 'bitti' || KS.durum === 'kaybedildi' || !oyna || MO.aktif || KS.miniKuyruk.length) { KS.yedekVar = false; return; }
      const M = O.Masaustu;
      M.girisKilit = true; M.kutu.aktif = false; M.basili = null;
      M.simgeler.forEach((x) => { x.secili = false; });
      O.Cop.tusGizle();
      ipucuBeklet();
      MO.baslat(MO.dosyadan(ad), { dosyaAdi: ad, odul: true, bitince: yedekBitti });
    };
    evet.addEventListener('click', () => karar(true));
    hayir.addEventListener('click', () => karar(false));
    zamanla(KA.yedek.soruSure, () => karar(false));
  }
  function yedekBitti(basarili) {
    const M = O.Masaustu, E = O.Efekt;
    KS.yedekVar = false;
    if (KS.durum === 'dalga' || KS.durum === 'mola' || KS.galeri) M.girisKilit = false;
    if (basarili) {
      puanEkle(KA.yedek.puan);
      E.konfeti(M.W / 2, M.H * 0.6, 60);
      E.yazi('+' + KA.yedek.puan, M.W / 2, M.H * 0.42, { boyut: 30, renk: '#8ff0c9', sure: 1.4, vy: -40 });
      KS.gucVer(null, { x: M.W / 2, y: M.H * 0.55 });
    } else {
      const c = KS.yedekCeza();
      puanEkle(-c.puan);
      E.yazi('−' + c.puan, M.W / 2, M.H * 0.42, { boyut: 30, renk: '#ff8fa3', sure: 1.4, vy: -40 });
      O.Arayuz.pop(O.Arayuz.$('gckPuan'), 'pop-buyuk');
      // Ceza tek başına oyunu bitirmesin: masaüstü en fazla kritik sınırın hemen altına kadar dolar
      const yer = Math.floor(KA.kritikOran * KS.sinir) - 1 - M.simgeler.length;
      for (let i = 0; i < Math.min(c.cop, yer); i++) zamanla(0.25 + i * 0.09, () => { if (KS.durum !== 'bitti' && KS.durum !== 'kaybedildi') M.kenardanEkle('yagmur', { tur: 'cop' }); });
    }
    if (KS.miniKuyruk.length) zamanla(0.7, miniSiradaki);
  }
  /* Kaybedince ne gider? Rahat modda yarısı. */
  KS.yedekCeza = function () {
    const b = O.Kayit.veri.ayarlar.rahatMod ? 0.5 : 1;
    return { puan: Math.round(KA.yedek.ceza * b), cop: Math.round(KA.yedek.cezaCop * b) };
  };
  KS.yedekSor = yedekSor;
  KS.yedekBitti = yedekBitti;

  /* Sıradaki mini oyunu aç */
  function miniSiradaki() {
    const MO = O.MiniOyun;
    if (!MO || MO.aktif || !KS.miniKuyruk.length) return;
    if (!KS.aktif && !KS.galeri) return;
    if (KS.durum === 'bitti' || KS.durum === 'kaybedildi') return;
    const { ad, odulsuz } = KS.miniKuyruk.shift();
    const M = O.Masaustu;
    M.girisKilit = true; M.kutu.aktif = false; M.basili = null;
    M.simgeler.forEach((x) => { x.secili = false; });
    O.Cop.tusGizle();
    ipucuBeklet();
    MO.baslat(MO.dosyadan(ad), { dosyaAdi: ad, odulsuz, bitince: (b) => miniBitti(b, ad, odulsuz, odulsuz) });
  }

  /* Mini oyun bitti: kurtarıldıysa dosya çöpten masaüstüne geri uçar */
  function miniBitti(basarili, ad, puansiz, tekrar) {
    const M = O.Masaustu, E = O.Efekt, AM = O.AYARLAR.mini;
    if (KS.durum === 'dalga' || KS.durum === 'mola' || KS.galeri) M.girisKilit = false;
    const cop = O.Cop.hedefSec(M.W, M.H);
    const ag = cop ? O.Cop.agiz(cop) : { x: M.W / 2, y: M.H / 2 };
    if (basarili) {
      if (!puansiz) { KS.kurtarilan++; puanEkle(AM.puanBasari); }
      // dosya çöpten fırlayıp masaüstünde boş bir yere konar
      const sn = M.sinirlar();
      const s = M.kenardanEkle('kenar', { tur: 'onemli', hx: Y.rast(sn.minX + 80, sn.maxX - 200), hy: Y.rast(sn.minY + 40, sn.maxY - 80), sure: 0.9 });
      s.ad = ad; s.tip = O.Simgeler.tipBul(ad); s.sp = null;
      s.x = ag.x; s.y = ag.y;
      s.yol.x0 = ag.x; s.yol.y0 = ag.y; s.yol.stil = 'yagmur';
      s.yeniOnemli = 3;
      s.kurtarildi = !puansiz || !!tekrar;
      E.konfeti(M.W / 2, M.H * 0.8, 70);
      E.halka(ag.x, ag.y, { r1: 120 * M.olcek, sure: 0.5, renk: '#06d6a0', kalinlik: 5 });
      if (!puansiz) E.yazi('+' + AM.puanBasari, ag.x - 30 * M.olcek, ag.y - (cop ? cop.h : 60), { boyut: 30, renk: '#8ff0c9', sure: 1.2, vy: -60 });
      if (O.Ses) O.Ses.dosyaDondu();
      if (cop) { cop.zipla.h -= 120 * M.olcek; cop.mutlu = 1; }
    } else {
      KS.kaybedilen++;
      O.Kayit.veri.kaos.istatistik.kaybedilenOnemli++;
      puanEkle(-AM.puanCeza);
      E.yazi('−' + AM.puanCeza, ag.x - 30 * M.olcek, ag.y - (cop ? cop.h : 60), { boyut: 28, renk: '#ff8fa3', sure: 1.2, vy: -50 });
      O.Arayuz.pop(O.Arayuz.$('gckPuan'), 'pop-buyuk');
    }
    if (KS.galeri) KS.kaybedilen = 0;
    if (KS.miniKuyruk.length) zamanla(0.7, miniSiradaki);
  }

  function virusPatlat(s) {
    const M = O.Masaustu, E = O.Efekt;
    const i = M.simgeler.indexOf(s);
    if (i < 0) return;
    M.simgeler.splice(i, 1);
    KS.patlatilan++;
    O.Bolumler.say('virus');
    O.Kayit.veri.kaos.istatistik.patlatilanVirus++;
    if (O.Basarim) O.Basarim.olay('virusPatlat');
    E.patlat(s.x, s.y, 34, { tip: E.TIP.KIVILCIM, hizMin: 120, hizMax: 360, omurMin: 0.35, omurMax: 0.8, boyutMin: 2.5, boyutMax: 5, renkler: [A.tema.virus, '#d8ff9c', A.tema.virusMor, '#ffffff'], yercekim: 380 });
    E.patlat(s.x, s.y, 10, { tip: E.TIP.YILDIZ, hizMin: 40, hizMax: 160, omurMin: 0.5, omurMax: 0.9, boyutMin: 4, boyutMax: 7, renkler: ['#ffffff', '#d8ff9c'], yercekim: 40 });
    E.halka(s.x, s.y, { r1: 70 * M.olcek, sure: 0.35, renk: A.tema.virus, kalinlik: 4 });
    E.sars(0.12);
    E.titre(22);
    E.don(26);
    M.ruzgar(s.x, s.y, 200 * M.olcek, 1.3);
    puanEkle(KA.puanVirusPatlat);
    E.yazi('+' + KA.puanVirusPatlat, s.x, s.y - 30 * M.olcek, { boyut: 22, renk: '#d8ff9c', sure: 0.9, vy: -60, alt: MT.virusPatladi, altRenk: '#ffffff' });
    if (O.Ses) O.Ses.virusPatla(E.pan(s.x));
  }

  /* ---------- Güçler ---------- */
  function gucSec() {
    const ag = KA.gucAgirlik;
    const toplam = Object.values(ag).reduce((a, b) => a + b, 0);
    let r = Math.random() * toplam;
    for (const k of Object.keys(ag)) { r -= ag[k]; if (r <= 0) return k; }
    return 'yavaslat';
  }
  KS.yuvaSayisi = function () { return O.Gelisim.yuvaSayisi(); };

  function yuvalarDolu() { return KS.guclar.length >= KS.yuvaSayisi(); }

  /* Güç kazan: simge kaynaktan uçup görev çubuğundaki yuvaya girer */
  KS.gucVer = function (tur, kaynak) {
    if ((!KS.aktif && !KS.galeri) || KS.durum === 'bitti' || KS.durum === 'kaybedildi') return false;
    if (yuvalarDolu()) {
      if (KS.durum !== 'dalga' && KS.durum !== 'mola') return false;
      // yer yoksa güç boşa gitmesin: küçük bir puan olur
      puanEkle(KA.gucDoluPuan);
      if (uyariZamani('yuva', 4)) O.Efekt.yazi(Y.doldur(MT.gucYuvaDolu, { puan: KA.gucDoluPuan }), O.Masaustu.W / 2, O.Masaustu.H - 40, { boyut: 18, renk: '#c9c2ff', sure: 1.1, vy: -24 });
      return false;
    }
    tur = tur || gucSec();
    KS.guclar.push(tur);
    const bilgi = MT.guc[tur];
    /* Eğitimde bildirim yok: anlatım yazısının üstünü kapatıyor */
    const parmak = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;   // telefonda klavye yok, tuş adı yazılmaz
    if (KS.durum !== 'egitim') O.Arayuz.afis(Y.doldur(MT.gucKazandin, { ad: bilgi.ad }), parmak ? MT.gucKazandinDokun : Y.doldur(MT.gucKazandinAlt, { tus: bilgi.tus }), { sinif: 'afis-guc', sure: 2000 });
    if (O.Ses) O.Ses.gucKazan();
    const yuvaNo = KS.guclar.length - 1;
    gucYuvalariCiz(yuvaNo);
    gucUcur(tur, kaynak, yuvaNo);
    if (KS.ogretici) zamanla(1.2, () => ipucu('guc'));
    return true;
  };

  function gucUcur(tur, kaynak, yuvaNo) {
    const hedef = document.querySelector('#gckGuclar .gck-yuva[data-no="' + yuvaNo + '"]');
    if (!hedef) return;
    const r = hedef.getBoundingClientRect();
    const sx = kaynak ? kaynak.x : O.Masaustu.W / 2, sy = kaynak ? kaynak.y : O.Masaustu.H * 0.4;
    const el = document.createElement('div');
    el.className = 'guc-ucan guc-' + tur;
    el.innerHTML = GUC_SIMGE[tur];
    el.style.left = (sx - 24) + 'px'; el.style.top = (sy - 24) + 'px';
    document.body.appendChild(el);
    hedef.classList.add('bekliyor');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.classList.add('uc');
      el.style.transform = 'translate(' + (r.left + r.width / 2 - sx) + 'px,' + (r.top + r.height / 2 - sy) + 'px) scale(0.62)';
    }));
    setTimeout(() => {
      el.remove();
      hedef.classList.remove('bekliyor');
      O.Arayuz.pop(hedef, 'pop-buyuk');
      if (O.Ses) O.Ses.gucYuva();
    }, 720);
  }

  /* Güç kullan (tuş ya da yuvaya tıklama) */
  KS.gucKullan = function (tur) {
    if ((!KS.aktif && !KS.galeri) || !O.Cekirdek.oynaniyor() || KS.durum === 'bitti' || KS.durum === 'kaybedildi' || KS.durum === 'giris') return false;
    if (O.MiniOyun && O.MiniOyun.aktif) return false; // mini oyun açıkken güç kullanılmaz
    const i = KS.guclar.indexOf(tur);
    if (i < 0) return false;
    const M = O.Masaustu, E = O.Efekt;
    if (tur === 'hepsiniSec') {
      const liste = M.simgeler.filter((s) => (s.tur === 'cop' || s.tur === 'kacan' || s.tur === 'bolunen') && s.icerde && !s.yol && s.gelisGecikme <= 0);
      if (!liste.length) return false;
      M.kutu.aktif = false; M.basili = null;
      liste.forEach((s) => { s.secili = true; s.ol.h += 5; });
      M.girisKilit = true;
      E.halka(M.fare.icerde ? M.fare.x : M.W / 2, M.fare.icerde ? M.fare.y : M.H / 2, { r1: Math.max(M.W, M.H) * 0.8, sure: 0.5, renk: 'rgba(160, 230, 255, 0.85)', kalinlik: 6 });
      KS.gucAtisi = true;
      zamanla(0.32, () => {
        KS.gucAtisi = false;
        M.girisKilit = KS.durum === 'bitti' || KS.durum === 'kaybedildi' || !!(O.MiniOyun && O.MiniOyun.aktif);
        const kalan = liste.filter((s) => M.simgeler.indexOf(s) >= 0);
        if (KS.durum === 'bitti' || KS.durum === 'kaybedildi') { kalan.forEach((s) => { s.secili = false; }); return; }   // sayılar yazıldı
        if (kalan.length) { M.kopus(kalan); M.firlat(kalan, true); }   // güç de oyuncunun atışı
      });
    } else if (tur === 'yavaslat') {
      KS.yavasT = KA.yavaslatSure;
      E.halka(M.W / 2, M.H / 2, { r1: Math.max(M.W, M.H) * 0.7, sure: 0.7, renk: 'rgba(120, 190, 255, 0.7)', kalinlik: 8 });
    } else if (tur === 'buyukKutu') {
      KS.buyukT = KA.buyukKutuSure;
      M.kutuSinir = KS.kutuSiniriHesapla();
      M.kutuSinirRenk = A.tema.onemli;
      const ag = O.Cop.agiz(O.Cop.hedefSec(M.fare.x, M.fare.y));
      E.halka(M.fare.icerde ? M.fare.x : ag.x, M.fare.icerde ? M.fare.y : ag.y, { r1: 160 * M.olcek, sure: 0.45, renk: A.tema.onemli, kalinlik: 5 });
    }
    // güç basıldığı an ekranda da hissedilsin: isim, renkli kenar ışığı, bütün simgeler irkilir
    O.Arayuz.afislerTemizle();
    KS.gucT = KS.gucBoy = 0.7; KS.gucRenk = tur === 'yavaslat' ? 'rgba(90, 170, 255,' : tur === 'buyukKutu' ? 'rgba(255, 190, 60,' : 'rgba(150, 235, 255,';
    E.yazi(MT.gucYazi[tur], M.W / 2, M.H * 0.3, { boyut: 42 * Math.min(1.2, M.olcek), renk: tur === 'buyukKutu' ? '#ffd166' : '#bfe4ff', sure: tur === 'yavaslat' ? 1.7 : 1.1, vy: -14 });
    for (const s of M.simgeler) { s.ezY.h -= 1.2; s.ezX.h += 0.9; }
    KS.guclar.splice(i, 1);
    gucYuvalariCiz();
    if (O.Ses) O.Ses.gucKullan(tur);
    if (KS.durum === 'egitim') O.Egitim.gucKullanildi(tur);
    return true;
  };

  /* ---------- Tek kullanımlık güçler ---------- */
  function silindi(s) {
    O.Efekt.patlat(s.x, s.y, 5, { tip: O.Efekt.TIP.TOZ, hizMin: 30, hizMax: 110, omurMin: 0.25, omurMax: 0.5, boyutMin: 2, boyutMax: 5, renkler: ['#ffffff', '#cfe3f5'] });
  }
  /* Disk Temizleme: çöplerin yarısı silinir. Puan, kombo ve hedef işlemez; hedefin dosyaları en sona kalır */
  KS.ozelKullan = function () {
    if (KS.ozel !== 'temizle' || (!KS.aktif && !KS.galeri) || !O.Cekirdek.oynaniyor() || KS.durum === 'bitti' || KS.durum === 'kaybedildi' || KS.durum === 'giris') return false;
    if (O.MiniOyun && O.MiniOyun.aktif) return false;
    const M = O.Masaustu, E = O.Efekt;
    const uygun = (s) => (s.tur === 'cop' || s.tur === 'normal' || s.tur === 'kacan' || s.tur === 'bolunen') && !s.yol && !s.secili && !s.patron && s.gelisGecikme <= 0
      && s !== (M.basili && M.basili.s) && s !== (M.bekleyen && M.bekleyen.s) && M.simgeler.indexOf(s) >= 0;
    const liste = M.simgeler.filter(uygun);
    if (liste.length < 2) { if (O.Ses) O.Ses.yetmez(); return false; }
    const sira = liste.map((s) => ({ s, k: Math.random() + (O.Bolumler.istenen(s) ? 1 : 0) })).sort((a, b) => a.k - b.k);
    const sil = sira.slice(0, Math.round(liste.length * KA.ozel.silOran)).map((o) => o.s).sort((a, b) => a.x - b.x);   // soldan sağa süpürür
    sil.forEach((s, i) => zamanla(i * 0.5 / sil.length, () => {
      if (KS.durum === 'bitti' || KS.durum === 'kaybedildi' || !uygun(s)) return;
      M.simgeler.splice(M.simgeler.indexOf(s), 1);
      silindi(s);
    }));
    KS.ozel = null;
    gucYuvalariCiz();
    E.yazi(MT.ozel.temizle.yazi, M.W / 2, M.H * 0.3, { boyut: 34 * Math.min(1.2, M.olcek), renk: '#ffffff', sure: 1.1, vy: -14 });
    if (O.Ses) O.Ses.gucKullan('hepsiniSec');
    return true;
  };
  /* Güvenli Mod: masaüstü taştığı an bir kez boşalır, önemli dosyalar ve Dev Virüs'ün halkası kalır */
  function guvenliMod() {
    const M = O.Masaustu, E = O.Efekt;
    KS.ozel = null;
    M.basili = null; M.bekleyen = null; M.kutu.aktif = false;
    for (let i = M.simgeler.length - 1, n = 0; i >= 0; i--) {
      const s = M.simgeler[i];
      if (s.tur === 'onemli' || s.patron) { s.secili = false; continue; }
      M.simgeler.splice(i, 1);
      if (n++ < 30 && !(s.gelisGecikme > 0)) silindi(s);
    }
    KS.kirli = false;        // oyuncu temizlemedi, "Tertemiz" kutlaması çıkmasın
    KS.nabiz = 0;
    gucYuvalariCiz();
    E.halka(M.W / 2, M.H / 2, { r1: Math.max(M.W, M.H) * 0.7, sure: 0.6, renk: 'rgba(255, 255, 255, 0.7)', kalinlik: 6 });
    O.Arayuz.afislerTemizle();
    O.Arayuz.afis(MT.ozel.guvenli.ad, MT.ozel.guvenli.yazi, { sure: 2200 });
    if (O.Ses) O.Ses.gucKullan('buyukKutu');
  }

  function gucZamanlari(dt, oran) {
    const M = O.Masaustu, gd = dt * (oran === undefined ? 1 : oran);
    // Yavaşlat: simgeler ağır çekime yumuşakça girer ve çıkar
    const hedef = KS.yavasT > 0 ? KA.yavaslatOlcek : 1;
    M.zamanOlcek += (hedef - M.zamanOlcek) * Math.min(1, dt * 6);
    if (Math.abs(M.zamanOlcek - hedef) < 0.002) M.zamanOlcek = hedef;
    if (KS.yavasT > 0) { KS.yavasT -= gd; if (KS.yavasT <= 0) { KS.yavasT = 0; if (O.Ses) O.Ses.yavaslatBitti(); } }
    if (KS.buyukT > 0) {
      KS.buyukT -= gd;
      if (KS.buyukT <= 0) {
        KS.buyukT = 0;
        M.kutuSinir = KS.galeri && !KS.galeriSinir ? 0 : KS.kutuSiniriHesapla();
        M.kutuSinirRenk = null;
        if (O.Ses) O.Ses.buyukKutuBitti();
      }
    }
  }

  /* ---------- Yeni simge türü tanıtımı ---------- */
  function yeniTurTanit() {
    const kayit = O.Kayit.veri.kaos;
    const turler = [['kacan', KA.kacanBaslar], ['bolunen', KA.bolunenBaslar], ['virus', KA.virusBaslar]];
    for (const [tur, bas] of turler) {
      if (KS.bolum >= bas && !kayit.gorulenTurler[tur]) {
        kayit.gorulenTurler[tur] = true;
        O.Kayit.kaydet();
        KS.tanit(tur);
        return;
      }
    }
  }
  KS.tanit = function (tur) {
    const M = O.Masaustu;
    const m = MT.yeniTur[tur];
    O.Arayuz.afis(m[0], m[1], { sinif: 'afis-yeni', sure: 3000 });
    if (O.Ses) O.Ses.yeniTur();
    const s = M.kenardanEkle('yagmur', { tur, hx: M.W * 0.45, hy: M.H * 0.45, sure: 1.2 });
    hazirla(s);
    if (tur === 'bolunen') s.bolunT = Math.max(s.bolunT, 14);
    KS.tanitim = { s, t: 5 };
  };

  /* ---------- Öğretici (1. bölüm) ---------- */
  function ipucu(ad, sure) {
    if (!KS.ogretici || KS.ipucuGorulen[ad]) return;
    if (KS.durum === 'bitti' || KS.durum === 'kaybedildi') return;
    KS.ipucuGorulen[ad] = true;
    if (KS.ipucuAktif || KS.ipucuKuyruk.length || ipucuEngel()) { KS.ipucuKuyruk.push({ ad, sure }); return; }   // sırası gelince ogreticiKontrol gösterir
    ipucuGoster(ad, sure);
  }
  KS.ipucu = ipucu;

  /* Mini oyun penceresinin üstünü örtmesin: pencere açıkken ve sırada mini oyun varken ipucu bekler */
  const ipucuEngel = () => !!((O.MiniOyun && O.MiniOyun.aktif) || KS.miniKuyruk.length);
  /* Mini oyun açılırken ekrandaki ipucu kalkar; daha okunmamışsa pencere kapanınca baştan gösterilir */
  function ipucuBeklet() {
    const ad = KS.ipucuAktif;
    if (!ad) return;
    const okunmadi = ad === 'copDoluyor' || KS.ipucuAn < 2;
    ipucuGizle(false);
    if (okunmadi && ad !== 'kutuCiz') KS.ipucuKuyruk.unshift({ ad });
  }
  const IPUCU_SURE = { kutuCiz: 0, aferin: 4.5, doluluk: 6, copDoluyor: 0, onemli: 7, guc: 6, sonDalga: 4 };
  function ipucuGoster(ad, sure) {
    const el = O.Arayuz.$('ipucu');
    if (!el) return;
    KS.ipucuAktif = ad; KS.ipucuAn = 0;
    const no = KS.ipucuNo = (KS.ipucuNo || 0) + 1;
    const dokun = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    O.Arayuz.$('ipucuMetin').textContent = (dokun && MT.ipucuDokunmatik[ad]) || MT.ipucu[ad];
    el.classList.remove('git');
    el.classList.add('acik');
    el.setAttribute('data-ipucu', ad);
    document.body.classList.toggle('vurgu-doluluk', ad === 'doluluk');
    document.body.classList.toggle('vurgu-guc', ad === 'guc');
    if (O.Ses) O.Ses.ipucu();
    const sn = sure !== undefined ? sure : IPUCU_SURE[ad];
    if (sn > 0) zamanla(sn, () => { if (KS.ipucuAktif === ad && KS.ipucuNo === no) ipucuBitir(); });
    if (ad === 'onemli') KS.onemliVurgu = 6;
  }
  function ipucuBitir() {
    const el = O.Arayuz.$('ipucu');
    KS.ipucuAktif = null;
    document.body.classList.remove('vurgu-doluluk', 'vurgu-guc');
    if (el) { el.classList.remove('acik'); el.classList.add('git'); }
    KS.ipucuAra = 0.5;
  }
  function ipucuGizle(hepsi) {
    const el = O.Arayuz && O.Arayuz.$('ipucu');
    if (el) el.classList.remove('acik', 'git');
    document.body.classList.remove('vurgu-doluluk', 'vurgu-guc');
    KS.ipucuAktif = null;
    if (hepsi) KS.ipucuKuyruk = [];
  }

  function ogreticiOlay(ad) {
    if (ad === 'ilkAtis') {
      if (KS.ipucuAktif === 'kutuCiz') { ipucuBitir(); zamanla(0.4, () => ipucu('aferin')); }
      else if (KS.ipucuGorulen.kutuCiz) zamanla(0.4, () => ipucu('aferin'));
      if (!KS.ipucuGorulen.doluluk) zamanla(9, () => ipucu('doluluk'));
    } else if (ad === 'copDolu') {
      ipucu('copDoluyor');
    } else if (ad === 'bosaltildi') {
      if (KS.ipucuAktif === 'copDoluyor') ipucuBitir();
      const n = KS.ipucuKuyruk.length;
      KS.ipucuKuyruk = KS.ipucuKuyruk.filter((x) => x.ad !== 'copDoluyor');   // kutu boşaldı: bekleyen ipucu artık yanlış
      if (KS.ipucuKuyruk.length < n) KS.ipucuGorulen.copDoluyor = false;       // kutu yine dolunca gelsin
    }
  }
  function ogreticiKontrol() {
    if (!KS.ogretici) return;
    const b = O.Cop.kutular.reduce((a, x) => (!a || x.sayi > a.sayi ? x : a), null);
    if (b && b.sayi >= Math.ceil(b.kapasite * 0.6) && !KS.ipucuGorulen.copDoluyor) ipucu('copDoluyor');
    if (KS.onemliVurgu > 0) KS.onemliVurgu -= 1 / 120;
    if (KS.ipucuAktif) KS.ipucuAn += 1 / 120;   // ekranda kaç saniyedir duruyor
    if (KS.ipucuAra > 0) KS.ipucuAra -= 1 / 120;
    else if (KS.ipucuKuyruk.length && !KS.ipucuAktif && !ipucuEngel() && KS.durum !== 'bitti' && KS.durum !== 'kaybedildi') { const s = KS.ipucuKuyruk.shift(); ipucuGoster(s.ad, s.sure); }
  }

  /* ---------- Bölüm sonu ---------- */
  function bolumTamam() {
    const M = O.Masaustu, E = O.Efekt, U = O.Arayuz;
    KS.durum = 'bitti'; KS.bitti = true;
    O.Masaustu.bekleyen = null;
    O.Dertler.bitir('iptal');
    document.querySelectorAll('.geri-soru').forEach((el) => el.remove());
    M.girisKilit = true; M.kutu.aktif = false; M.basili = null;
    KS.yavasT = 0; KS.buyukT = 0; M.kutuSinirRenk = null;
    ipucuGizle(true);
    O.Cop.tusGizle();
    if (O.Ses) O.Ses.muzikGerilim(false);   // sınavda da kapanır: aşağıdaki satır erken döner
    if (KS.sinavmi) { sinavGecildi(); return; }
    const korunanlar = M.simgeler.filter((s) => s.tur === 'onemli');
    const doluluk = M.simgeler.length / KS.sinir;
    KS.kayip.n = 0;
    const hs = KS.hedefSonuc = O.Bolumler.sonuc(KS.bolum);
    const tekrar = !!hs && hs.tekrar;   // geçilmiş bir bölüm yeniden oynandı: sıradaki bölüm değişmez
    const gp = KS.gp = KS.gpHesapla({ tekrar, yeniTik: hs ? hs.yeniTik : 0, kalanGuc: KS.guclar.length, bolum: KS.bolum, puan: KS.puan, enBuyukKombo: KS.enBuyukKombo, korunan: korunanlar.length, doluluk, kaybedilen: KS.kaybedilen, kurtarilan: KS.kurtarilan });

    // kayıt
    const k = O.Kayit.veri.kaos;
    const eskiRekor = k.rekorPuan;
    gp.yeniRekor = KS.puan > eskiRekor && eskiRekor > 0;   // geçilecek rekor yokken ilk puana rekor denmez
    if (KS.puan > eskiRekor) k.rekorPuan = KS.puan;
    k.gelisimPuani += gp.toplam;
    k.toplamGelisim += gp.toplam;
    O.Gelisim.puan();   // tavanı uygula
    if (!tekrar) k.bolum = KS.bolum + 1;
    if (O.Gelisim.sinirsiz() && !KS.galeri && !tekrar) k.sinirsizSonrasi++;
    k.enYuksekBolum = Math.max(k.enYuksekBolum, k.bolum);
    if (KS.bolum === 1) k.ogreticiBitti = true;
    k.istatistik.bitirilenBolum++;
    if (KS.enBuyukKombo > k.istatistik.enBuyukKombo) k.istatistik.enBuyukKombo = KS.enBuyukKombo;
    O.Kayit.hemenKaydet();
    if (O.Basarim) O.Basarim.olay('bolumBitti', { bolum: KS.bolum, doluluk });

    // kutlama: afiş, havai fişek, zafer melodisi; korunan dosyalar tek tek parlar
    U.afislerTemizle();
    const kutlaAlt = (O.Kullanici && O.Kullanici.bazen(0.3) ? O.Kullanici.hitap(Y.torba(MT.kullanici.bolumSozleri)) : KS.atilan > 0 ? Y.doldur(copSayisi() > KA.sonDalgaKalan ? MT.bolumTamamAlt : MT.bolumTamamTemiz, { sayi: Y.sayi(KS.atilan) }) : Y.doldur(MT.bsBaslik, { bolum: KS.bolum }));
    E.yazi(MT.bolumTamam, M.W / 2, M.H * 0.38, { boyut: 60 * Math.min(1.2, M.olcek), renk: '#ffe08a', sure: 2.3, vy: -6, alt: kutlaAlt });
    E.don(60);
    E.titre([30, 60, 30, 60, 60]);
    kalanlariTopla();
    E.parilt(1.3);
    for (let i = 0; i < 5; i++) E.fisek(Y.rast(M.W * 0.15, M.W * 0.85), Y.rast(M.H * 0.12, M.H * 0.4), { gecikme: 0.2 + i * 0.2 });
    if (O.Ses) { O.Ses.parilti(); setTimeout(() => (KS.aktif || KS.galeri) && KS.bitti && O.Ses.zaferMelodisi(), 350); }
    korunanlar.forEach((s, i) => zamanla(0.4 + i * 0.16, () => {
      E.halka(s.x, s.y, { r1: 60 * M.olcek, sure: 0.5, renk: A.tema.onemli, kalinlik: 4 });
      E.yazi('+' + KA.gpKorunan, s.x, s.y - 34 * M.olcek, { boyut: 20, renk: A.tema.onemli, sure: 1, vy: -50 });
      s.ol.h += 6;
      if (O.Ses) O.Ses.puanKalem(i);
    }));
    zamanla(1.9 + Math.max(0, korunanlar.length - 4) * 0.16, bolumSonuGoster);
  }

  /* Son Sınav geçildi: büyük kutlama, sonra Mağaza (Sınırsız Kutu kartı) açılır */
  function sinavGecildi() {
    const M = O.Masaustu, E = O.Efekt, U = O.Arayuz;
    const k = O.Kayit.veri.kaos;
    k.sinavGecildi = true; k.sinavDeneme++;
    O.Kayit.hemenKaydet();
    if (O.Basarim) O.Basarim.olay('sinavGecildi');
    U.afislerTemizle();
    kalanlariTopla();
    U.afis(MT.sinav.gecildiBaslik, MT.sinav.gecildiAlt, { sinif: 'afis-tamam', sure: 3000 });
    E.parilt(1.5);
    for (let i = 0; i < 8; i++) E.fisek(Y.rast(M.W * 0.1, M.W * 0.9), Y.rast(M.H * 0.1, M.H * 0.45), { gecikme: 0.2 + i * 0.22 });
    if (O.Ses) O.Ses.sinavGecti();
    zamanla(3.4, () => { if (!KS.aktif && !KS.galeri) return; KS.sinavmi = false; O.Magaza.ac('bolumsonu'); });
  }

  function bolumSonuGoster() {
    if (!KS.aktif && !KS.galeri) return;
    const U = O.Arayuz, gp = KS.gp;
    U.$('bsBaslik').textContent = Y.doldur(MT.bsBaslik, { bolum: KS.bolum });
    const bsTus = U.$('bsMenu') && U.$('bsMenu').parentNode;
    if (bsTus) {
      const eskiP = bsTus.querySelector('.paylas-tus'); if (eskiP) eskiP.remove();
      if (O.Paylas) bsTus.appendChild(O.Paylas.tusYap({ tip: 'k', deger: KS.bolum }, false));
    }
    O.Bolumler.sonucYaz(KS.hedefSonuc);
    const eskiBolum = !!(KS.hedefSonuc && KS.hedefSonuc.tekrar);   // eski bölümden sonra Bölümler penceresine dönülür
    U.$('bsSonraki').textContent = eskiBolum ? MT.bolumler.baslik : MT.bsSonraki;
    const liste = U.$('bsKalemler');
    liste.textContent = '';
    const satirlar = gp.kalemler.filter((k) => k.deger !== 0).map((k) => {   // sıfır kazandıran satır bekletmesin
      const sat = document.createElement('div');
      sat.className = 'bs-kalem' + (k.deger < 0 ? ' eksi' : '');
      const ad = document.createElement('span'); ad.textContent = k.etiket;
      const dg = document.createElement('b'); dg.textContent = '0';
      sat.appendChild(ad); sat.appendChild(dg);
      dg.dataset.son = (k.deger < 0 ? '−' : '+') + Y.sayi(Math.abs(k.deger));   // son sayının eni baştan ayrılır (satır sonradan kırılmasın)
      liste.appendChild(sat);
      return { sat, dg, deger: k.deger };
    });
    const top = U.$('bsToplam');
    top.textContent = '0';
    // birikim ve rekor satırının yeri baştan ayrılır: sonda belirince tuşlar kaymaz
    const re = U.$('bsRekor'), bir = U.$('bsBirikim');
    bir.textContent = Y.doldur(MT.bsBirikim, { puan: Y.sayi(O.Kayit.veri.kaos.gelisimPuani) });
    re.hidden = !gp.yeniRekor;
    if (gp.yeniRekor) re.textContent = O.Kullanici && O.Kullanici.var() ? O.Kullanici.hitap(Y.torba(MT.kullanici.rekorSozleri)) : MT.bsYeniRekor;
    // mavi tuş: alınacak bir şey varsa mağaza, yoksa sonraki bölüm
    const alVar = O.Magaza.alinacakVar() && !U.$('bsMagaza').hidden, asil = U.$(alVar ? 'bsMagaza' : 'bsSonraki');
    U.$('bsMagaza').classList.toggle('tus-birincil', alVar);
    U.$('bsSonraki').classList.toggle('tus-birincil', !alVar);
    U.$('ekran-bolumsonu').classList.remove('toplam-gel');
    U.ekranGoster('bolumsonu', { odaksiz: true });
    // kalemler tek tek gelir, sayılar dönerek artar, her kalemde tıngırtı, sonda büyük akor
    // (Paylaş paneli üstte açılsa da özet bozulmasın: ekrana değil, bu özetin hâlâ geçerli olmasına bakılır)
    const ozetNo = KS.ozetNo = (KS.ozetNo || 0) + 1;
    const gecerli = () => KS.ozetNo === ozetNo && KS.bitti;
    let toplam = 0, tamam = false;
    satirlar.forEach((x, i) => {
      setTimeout(() => {
        if (!gecerli() || tamam) return;
        x.sat.classList.add('gel');
        if (O.Ses) O.Ses.puanKalem(i);
        sayiSay(x.dg, x.deger, 0.3, (v) => (v < 0 ? '−' + Y.sayi(-v) : '+' + Y.sayi(v)));
        toplam += x.deger;
        const t = Math.max(0, toplam);
        setTimeout(() => { if (gecerli() && !tamam) sayiSay(top, t, 0.24, Y.sayi, parseInt(top.dataset.v || '0', 10)); }, 120);
      }, 200 + i * KA.ozetSatir * 1000);
    });
    // beklemek istemeyen karta dokunur: kalan sayılar bir anda dolar
    const ozetiBitir = KS.ozetiBitir = () => {
      if (!gecerli() || tamam) return;
      tamam = true;
      satirlar.forEach((x) => { if (!x.sat.classList.contains('gel')) { x.sat.classList.add('gel'); x.dg.textContent = x.deger < 0 ? '−' + Y.sayi(-x.deger) : '+' + Y.sayi(x.deger); } });
      sayiSay(top, Math.max(0, satirlar.reduce((a, x) => a + x.deger, 0)), 0.25, Y.sayi, parseInt(top.dataset.v || '0', 10));
      U.$('ekran-bolumsonu').classList.add('toplam-gel');
      U.pop(top, 'pop-buyuk');
      if (O.Ses) { O.Ses.puanAkor(); if (gp.yeniRekor) setTimeout(() => O.Ses.yeniRekor(), 500); }
      const E = O.Efekt, M = O.Masaustu;
      E.konfeti(M.W / 2, M.H * 0.85, 90);
      setTimeout(() => { if (U.acikEkran === 'bolumsonu') try { asil.focus({ preventScroll: true }); } catch (e) { /* */ } }, 120);
    };
    setTimeout(ozetiBitir, 200 + satirlar.length * KA.ozetSatir * 1000 + 200);
  }

  /* Bir öğedeki sayıyı dönerek say (her değişimde minik tık) */
  function sayiSay(el, hedef, sure, bicim, bas) {
    bas = bas || 0;
    const t0 = performance.now();
    const no = el._sayNo = (el._sayNo || 0) + 1;   // aynı öğede yeni sayım başlarsa eskisi susar
    let son = null;
    const adim = () => {
      if (el._sayNo !== no) return;
      const k = Math.min(1, (performance.now() - t0) / (sure * 1000));
      const v = Math.round(bas + (hedef - bas) * Y.e.disKub(k));
      if (v !== son) { el.textContent = bicim(v); son = v; if (O.Ses && k < 1) O.Ses.sayacTik(); }
      el.dataset.v = String(v);
      if (k < 1) requestAnimationFrame(adim);
    };
    adim();
  }

  /* ---------- Bölüm kaybı ---------- */
  /* Ne kadar kalmıştı? Gerçek sayıyla söylenir. */
  KS.kayipSozu = function (v) {
    if (v.neden === 'onemli') return MT.sinav.kaybiOnemli;
    const sn = Math.ceil(v.kalan), son = v.dalga >= v.toplam;
    if (v.mola || sn <= 0) return Y.doldur(son ? MT.bkSonAn : MT.bkMolada, { dalga: v.dalga });
    return Y.doldur(!son ? MT.bkDalgada : sn <= KA.azKaldiSn ? MT.bkAzKaldi : MT.bkSonDalgada, { dalga: v.dalga, sn });
  };
  function kaybet(neden) {
    if (KS.durum === 'kaybedildi' || KS.durum === 'bitti') return; // iki önemli dosya aynı anda gitse de bir kez kaybedilir
    const soz = KS.kayipSozu({ neden, dalga: Math.max(1, KS.dalga), toplam: KS.p.dalgaSayisi, kalan: KS.p.dalgaSure - KS.dalgaT, mola: KS.durum === 'mola' });
    const M = O.Masaustu, E = O.Efekt, U = O.Arayuz;
    KS.durum = 'kaybedildi'; KS.bitti = true;
    M.bekleyen = null;
    if (O.Ses) O.Ses.muzikGerilim(false);
    if (!KS.sinavmi) KS.kayip = { bolum: KS.bolum, n: (KS.kayip.bolum === KS.bolum ? KS.kayip.n : 0) + 1 };
    O.Dertler.bitir('iptal');
    KS.miniKuyruk = [];
    if (O.Basarim && !KS.sinavmi) O.Basarim.olay('bolumKaybedildi');
    document.querySelectorAll('.geri-soru').forEach((el) => el.remove());   // açık "geri yükle" sorusu kalmasın
    KS.geriBekliyor = 0;
    if (O.MiniOyun && O.MiniOyun.aktif) {
      O.MiniOyun.kapat(true);
      E.yazi(O.METIN.mini.dolulukKaybi, M.W / 2, M.H * 0.4, { boyut: 26, renk: '#ffb3bf', sure: 2.2, vy: -10 });
    }
    M.girisKilit = true; M.kutu.aktif = false; M.basili = null;
    KS.yavasT = 0; KS.buyukT = 0; M.kutuSinirRenk = null;
    U.afislerTemizle();
    ipucuGizle(true);
    O.Cop.tusGizle();
    const teselli = KS.sinavmi ? 0 : KS.teselliHesapla({ puan: KS.puan, enBuyukKombo: KS.enBuyukKombo });
    const k = O.Kayit.veri.kaos;
    k.gelisimPuani += teselli;
    k.toplamGelisim += teselli;
    O.Gelisim.puan();   // tavanı uygula
    if (KS.sinavmi) k.sinavDeneme++; else k.istatistik.kaybedilenBolum++;
    O.Kayit.hemenKaydet();
    // masaüstü taşar: simgeler yağmur gibi ekranı doldurur
    if (O.Ses) O.Ses.tasma();
    E.sars(0.5);
    KS.nabiz = 1;
    let kalan = KA.tasmaSimge;
    const yag = () => {
      if ((!KS.aktif && !KS.galeri) || KS.durum !== 'kaybedildi' || kalan <= 0) return;
      const n = Math.min(kalan, 7);
      for (let i = 0; i < n; i++) M.kenardanEkle('yagmur', { sure: Y.rast(0.5, 0.8) });
      kalan -= n;
      if (O.Ses) O.Ses.gelis(Y.rast(-0.6, 0.6));
      zamanla(0.07, yag);
    };
    yag();
    zamanla(1.7, () => {
      if (O.Ses) O.Ses.bolumKaybi();
      if (U.$('bkBaslik')) U.$('bkBaslik').textContent = KS.sinavmi ? MT.sinav.kaybiBaslik : MT.bkBaslik;
      U.$('bkAlt').textContent = soz;
      const ist = U.$('bkIstatistik');
      ist.textContent = '';
      const satirlar = [[MT.bkPuan, Y.sayi(KS.puan)], [MT.bkAtilan, Y.sayi(KS.atilan)], [MT.bkDalga, KS.dalga + ' / ' + KS.p.dalgaSayisi]];
      if (!KS.sinavmi) satirlar.push([MT.bkTeselli, '+' + Y.sayi(teselli)]);
      satirlar.forEach(([a, b]) => {
        const sat = document.createElement('div');
        sat.className = 'bitis-satir';
        const x = document.createElement('span'); x.textContent = a;
        const y = document.createElement('b'); y.textContent = b;
        sat.appendChild(x); sat.appendChild(y);
        ist.appendChild(sat);
      });
      if (U.$('bkMenu')) U.$('bkMenu').textContent = KS.sinavmi ? MT.anaMenu : MT.bolumler.baslik;   // bölümde Bölümler penceresine götürür: güç oradan alınır
      U.ekranGoster('bolumkaybi', { sessiz: true });
    });
  }

  /* ---------- Görev çubuğu ---------- */
  function gorevCubuguKur() {
    const U = O.Arayuz;
    const bn = U.$('gckBolum'); bn.textContent = KS.sinavmi ? MT.sinav.ad : Y.doldur(MT.gcBolum, { bolum: KS.bolum });
    bn.dataset.kisa = KS.sinavmi ? MT.sinav.kisa : Y.doldur(MT.gcBolumKisa, { bolum: KS.bolum });   // telefonda yer dar: "B12"
    if (!KS.puanSayac) KS.puanSayac = U.yuvarlayici(U.$('gckPuan'), 0);
    KS.puanSayac.ayarla(0, true);
    gucYuvalariCiz();
    KS._sonDoluluk = -1;
    gorevCubuguGuncelle(true);
  }

  function gucYuvalariCiz(yeniNo) {
    const kap = O.Arayuz.$('gckGuclar');
    if (!kap) return;
    const n = KS.yuvaSayisi();
    kap.textContent = ''; kap.dataset.yuva = n;
    const cubuk = document.getElementById('gorevCubugu');
    const tek = KS.ozel === 'temizle' || KS.ozel === 'guvenli' ? KS.ozel : null;
    if (cubuk) cubuk.classList.toggle('cok-yuva', n + (tek ? 1 : 0) >= 3);   // efekt galerisinde görev çubuğu yok
    for (let i = 0; i < n; i++) {
      const tur = KS.guclar[i];
      const b = document.createElement('button');
      b.className = 'gck-yuva' + (tur ? ' dolu guc-' + tur : '');
      b.setAttribute('data-no', String(i));
      if (tur) {
        const bilgi = MT.guc[tur];
        b.innerHTML = GUC_SIMGE[tur];
        const kbd = document.createElement('kbd'); kbd.textContent = bilgi.tus; b.appendChild(kbd);
        b.title = bilgi.ad + ' (' + bilgi.tus + ') – ' + bilgi.aciklama;
        b.setAttribute('aria-label', b.title);
        b.addEventListener('click', () => KS.gucKullan(tur));
        if (i === yeniNo) b.classList.add('bekliyor');
      } else {
        b.title = MT.gcGucBos; b.setAttribute('aria-label', MT.gcGucBos);
        b.disabled = true;
      }
      kap.appendChild(b);
    }
    if (tek) {
      // Disk Temizleme tuştur; Güvenli Mod kendiliğinden çalışır, burada yalnızca hazır olduğu görünür
      const m = MT.ozel[tek], tus = tek === 'temizle', b = document.createElement(tus ? 'button' : 'span');
      b.className = 'gck-yuva dolu guc-ozel';
      b.appendChild(O.Ikon.yap('ozel-' + tek));
      b.title = m.ad + (tus ? ' (' + m.tus + ')' : '') + ' – ' + m.aciklama;
      b.setAttribute('aria-label', b.title);
      if (tus) {
        const kbd = document.createElement('kbd'); kbd.textContent = m.tus; b.appendChild(kbd);
        b.addEventListener('click', () => KS.ozelKullan());
      } else b.setAttribute('role', 'img');
      kap.appendChild(b);
    }
  }

  function gorevCubuguGuncelle(zorla) {
    const U = O.Arayuz, M = O.Masaustu, p = KS.p;
    if (!p || KS.galeri) return;
    // dalga / mola
    let ilerleme = 0, dalgaYazi;
    if (KS.durum === 'mola') { dalgaYazi = MT.gcMola; ilerleme = 1 - KS.molaT / KA.dalgaArasi; }
    else { dalgaYazi = Y.doldur(MT.gcDalga, { dalga: Math.max(1, KS.dalga), toplam: p.dalgaSayisi }); ilerleme = KS.durum === 'dalga' ? KS.dalgaT / p.dalgaSure : KS.durum === 'giris' ? 0 : 1; }
    if (zorla || KS._dalgaYazi !== dalgaYazi) { U.$('gckDalga').textContent = dalgaYazi; KS._dalgaYazi = dalgaYazi; }
    U.$('gckIlerleme').style.transform = 'scaleX(' + Y.sinirla(ilerleme, 0, 1).toFixed(4) + ')';
    U.$('gckIlerlemeKutu').classList.toggle('mola', KS.durum === 'mola');
    // doluluk
    const n = M.simgeler.length;
    if (zorla || n !== KS._sonDoluluk) {
      const oran = Math.min(1, n / KS.sinir);
      const c = U.$('gckDoluluk');
      c.style.transform = 'scaleX(' + oran.toFixed(4) + ')';
      const renk = A.tema.doluluk[oran < KA.kritikOran * 0.6 ? 0 : oran < KA.kritikOran * 0.85 ? 1 : oran < KA.kritikOran ? 2 : 3];
      c.style.background = renk;
      U.$('gckDolulukSayi').textContent = n + ' / ' + KS.sinir;
      U.$('gckDolulukKutu').classList.toggle('kritik', oran >= KA.kritikOran);
      if (n > KS._sonDoluluk && KS._sonDoluluk >= 0 && oran >= 0.5) U.pop(U.$('gckDolulukSayi'));
      KS._sonDoluluk = n;
    }
    aktifGucYaz(zorla);
  }
  /* Etkin güçlerin kalan süresi (görev çubuğundaki renkli şerit) */
  function aktifGucYaz(zorla) {
    const aktif = O.Arayuz.$('gckAktif');
    const durum = (KS.yavasT > 0 ? 'y' : '') + (KS.buyukT > 0 ? 'b' : '');
    if (zorla || KS._aktifDurum !== durum) {
      aktif.textContent = '';
      if (KS.yavasT > 0) aktif.appendChild(aktifCip('yavaslat'));
      if (KS.buyukT > 0) aktif.appendChild(aktifCip('buyukKutu'));
      KS._aktifDurum = durum;
    }
    aktif.querySelectorAll('.gck-cip').forEach((el) => {
      const t = el.getAttribute('data-tur') === 'yavaslat' ? KS.yavasT / KA.yavaslatSure : KS.buyukT / KA.buyukKutuSure;
      el.querySelector('i').style.transform = 'scaleX(' + Y.sinirla(t, 0, 1).toFixed(3) + ')';
    });
  }
  function aktifCip(tur) {
    const el = document.createElement('div');
    el.className = 'gck-cip guc-' + tur;
    el.setAttribute('data-tur', tur);
    el.innerHTML = GUC_SIMGE[tur] + '<span class="gck-cip-cubuk"><i></i></span>';
    el.title = MT.guc[tur].ad;
    return el;
  }

  /* ---------- Çizim ---------- */
  /* Simgelerin üstüne: kaçanın ter damlası, bölünenin geri sayım halkası, önemli dosya vurgusu */
  /* Süpürge Yardımcısı: yuvarlak, sevimli, gözlü minik karakter */
  function supurgeCiz(c) {
    const S = KS.supurge; if (!S) return;
    const M = O.Masaustu, z = M.zaman, o = M.olcek;
    const sal = Math.sin(z * 14) * (S.durum === 'sup' ? 0.5 : 0.18);
    c.save();
    c.translate(S.x, S.y - 10 * o + Math.sin(z * 9) * 1.5 * o);
    c.scale(o * S.yon, o);
    // gölge
    c.fillStyle = 'rgba(0,0,0,0.22)'; c.beginPath(); c.ellipse(0, 24, 15, 4, 0, 0, 6.3); c.fill();
    // süpürge sapı + fırça
    c.save(); c.rotate(sal); c.strokeStyle = '#b8864b'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(10, -6); c.lineTo(20, 22); c.stroke();
    c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(14, 20); c.lineTo(30, 20); c.lineTo(32, 28); c.lineTo(12, 28); c.closePath(); c.fill();
    c.restore();
    // gövde
    c.fillStyle = '#5fd0ff'; c.strokeStyle = '#2b8fc4'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(0, 6, 14, 17, 0, 0, 6.3); c.fill(); c.stroke();
    // gözler
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-4, 0, 4.2, 0, 6.3); c.arc(5, 0, 4.2, 0, 6.3); c.fill();
    c.fillStyle = '#24214a'; c.beginPath(); c.arc(-3, 0.5, 2, 0, 6.3); c.arc(6, 0.5, 2, 0, 6.3); c.fill();
    // gülümseme + yanak
    c.strokeStyle = '#24214a'; c.lineWidth = 1.6; c.beginPath(); c.arc(1, 7, 4, 0.2, 2.9); c.stroke();
    c.fillStyle = 'rgba(255,120,150,0.5)'; c.beginPath(); c.arc(-9, 6, 2.6, 0, 6.3); c.arc(11, 6, 2.6, 0, 6.3); c.fill();
    c.restore();
  }

  KS.cizSimgeUstu = function (c) {
    if (!KS.aktif && !KS.galeri) return;
    const M = O.Masaustu;
    supurgeCiz(c);
    O.Dertler.cizAlt(c);
    O.Seri.ciz(c);
    const { ik } = O.Simgeler.olculer();
    const z = M.zaman;
    for (const s of M.simgeler) {
      if (s.gelisGecikme > 0 || s.yol) continue;
      if (s.tur === 'bolunen' && s.bolunT < KA.bolunmeUyari * 2) {
        // bölünmeye kalan süre: küçülen turuncu halka
        const k = Y.sinirla(s.bolunT / (KA.bolunmeUyari * 2), 0, 1);
        c.save();
        c.lineCap = 'round';
        c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 4;
        c.beginPath(); c.arc(s.x, s.y, ik * 0.66, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = A.tema.bolunen; c.lineWidth = 3;
        c.beginPath(); c.arc(s.x, s.y, ik * 0.66, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); c.stroke();
        c.restore();
      } else if (s.tur === 'kacan' && s.kaciyor) {
        // ter damlası
        const x = s.x + ik * 0.48, y = s.y - ik * 0.5 + ((z * 40) % 10);
        c.fillStyle = '#9fe3ff';
        c.beginPath(); c.moveTo(x, y - 5); c.quadraticCurveTo(x + 4, y + 2, x, y + 3.5); c.quadraticCurveTo(x - 4, y + 2, x, y - 5); c.fill();
      }
      if (s.tur === 'onemli' && (s.yeniOnemli > 0 || KS.onemliVurgu > 0)) {
        // yeni gelen önemli dosya: nabız gibi atan altın halka
        const k = 0.5 + 0.5 * Math.sin(z * 5);
        c.save();
        c.strokeStyle = A.tema.onemli;
        c.globalAlpha = 0.35 + 0.45 * k;
        c.lineWidth = 3;
        c.beginPath(); c.arc(s.x, s.y, ik * (0.78 + 0.08 * k), 0, Math.PI * 2); c.stroke();
        c.restore();
      }
    }
    if (KS.tanitim) {
      const s = KS.tanitim.s;
      const k = 0.5 + 0.5 * Math.sin(z * 6);
      c.save();
      c.setLineDash([6, 6]); c.lineDashOffset = -z * 30;
      c.strokeStyle = '#ffffff'; c.globalAlpha = Math.min(1, KS.tanitim.t) * (0.5 + 0.4 * k); c.lineWidth = 3;
      c.beginPath(); c.arc(s.x, s.y, ik * (0.95 + 0.1 * k), 0, Math.PI * 2); c.stroke();
      c.restore();
    }
  };

  /* Ekranın tamamına: kritik dolulukta kenarlarda kırmızı nabız, yavaşlatma ve "eyvah" tonu */
  KS.cizEkran = function (c, W, H) {
    if (!KS.aktif && !KS.galeri) return;
    const M = O.Masaustu;
    O.Dertler.cizUst(c, W, M.H);
    const az = O.Efekt.azaltilmis();
    const oran = KS.galeri ? (KS.demoKritik > 0 ? 0.97 : 0) : M.simgeler.length / KS.sinir;
    const kritik = KS.durum === 'kaybedildi' ? 1 : oran >= KA.kritikOran ? (oran - KA.kritikOran) / (1 - KA.kritikOran) : 0;
    if (kritik > 0 || (KS.durum === 'kaybedildi' && KS.nabiz > 0)) {
      const a = (az ? 0.16 : 0.3 + 0.3 * kritik) * (0.4 + 0.6 * Y.e.disKare(KS.nabiz));
      kenarIsigi(c, W, M.H, 'rgba(255, 40, 60,', a);
    }
    if (M.zamanOlcek < 0.999) {
      const k = (1 - M.zamanOlcek) / (1 - KA.yavaslatOlcek);
      c.save(); c.globalAlpha = 0.17 * k; c.fillStyle = '#2f7fd6'; c.fillRect(0, 0, W, M.H); c.restore();
      kenarIsigi(c, W, M.H, 'rgba(150, 205, 255,', 0.5 * k);
    }
    if (KS.buyukT > 0) kenarIsigi(c, W, M.H, 'rgba(255, 190, 60,', 0.15 * Math.min(1, KS.buyukT));
    if (KS.gucT > 0) kenarIsigi(c, W, M.H, KS.gucRenk, (az ? 0.2 : 0.5) * KS.gucT / KS.gucBoy);
    if (KS.ferahT > 0) kenarIsigi(c, W, M.H, 'rgba(70, 220, 160,', (az ? 0.2 : 0.45) * KS.ferahT / KA.ferahSure);
    const K = O.Cekirdek;
    if (K.yavasT > 0) kenarIsigi(c, W, M.H, 'rgba(255, 70, 70,', 0.25 * Math.min(1, K.yavasT / 0.3));
  };

  function kenarIsigi(c, W, H, renk, a) {
    const r = Math.hypot(W, H) / 2;
    const g = c.createRadialGradient(W / 2, H / 2, r * 0.42, W / 2, H / 2, r);
    g.addColorStop(0, renk + '0)');
    g.addColorStop(1, renk + a.toFixed(3) + ')');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }

  /* ---------- Bölüm sonu / kaybı tuşları ---------- */
  KS.tuslariBagla = function () {
    const U = O.Arayuz;
    // Nasıl oynanır
    const liste = U.$('nasilListe');
    if (liste) {
      MT.nasil.forEach(([baslik, metin]) => {
        const b = document.createElement('h3'); b.textContent = baslik;
        const p = document.createElement('p'); const dokun = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        p.textContent = Y.doldur((dokun && MT.nasilDokunmatik[baslik]) || metin);
        liste.appendChild(b); liste.appendChild(p);
      });
    }
    // Gizlilik maddeleri
    const gl = U.$('gizlilikListe');
    if (gl) MT.gizlilikMaddeler.forEach(([baslik, metin]) => {
      const li = document.createElement('li');
      const b = document.createElement('b'); b.textContent = baslik;
      const p = document.createElement('p'); p.textContent = metin;
      li.appendChild(b); li.appendChild(p); gl.appendChild(li);
    });
    U.$('ekran-bolumsonu').addEventListener('pointerdown', (e) => { if (KS.ozetiBitir && !(e.target.closest && e.target.closest('button'))) KS.ozetiBitir(); });
    U.$('bsSonraki').addEventListener('click', () => {
      if (KS.hedefSonuc && KS.hedefSonuc.tekrar) { const n = KS.bolum; O.Cekirdek.menuyeDon(); O.Bolumler.ac(n); return; }
      U.ekranGizle('bolumsonu', { sessiz: true }); KS.baslat(O.Kayit.veri.kaos.bolum);
    });
    U.$('bsMenu').addEventListener('click', () => O.Cekirdek.menuyeDon());
    U.$('bkTekrar').addEventListener('click', () => { U.ekranGizle('bolumkaybi', { sessiz: true }); if (KS.sinavmi) KS.sinavBaslat(); else KS.baslat(KS.bolum); });
    U.$('bkMenu').addEventListener('click', () => {
      const n = KS.sinavmi ? 0 : KS.bolum;
      O.Cekirdek.menuyeDon();
      if (n) O.Bolumler.ac(n);
    });
  };

  /* ---------- Eğitim turları için ----------
     Güçler ve bölünen çöp eğitimde de gerçek kodla çalışır; bölüm, puan ve istatistik çalışmaz.
     Eğitim bitince her şey eski hâline döner. */
  let egitimOnce = null;
  function gucTemizle() {
    KS.guclar = []; KS.yavasT = KS.buyukT = 0; KS.gucT = 0; KS.zamanlayicilar = []; KS._aktifDurum = null;
    O.Masaustu.zamanOlcek = 1; O.Masaustu.kutuSinirRenk = null;
  }
  KS.egitimAc = function () {
    if (!egitimOnce) egitimOnce = { galeri: KS.galeri };
    KS.galeri = true; KS.ogretici = false; KS.durum = 'egitim'; KS.demoKritik = 0;
    KS.egitimTemizle();
  };
  KS.egitimTemizle = function () { gucTemizle(); O.Arayuz.$('gckGuclar').textContent = ''; aktifGucYaz(true); };
  KS.egitimKare = function (dt) {
    for (let i = KS.zamanlayicilar.length - 1; i >= 0; i--) if ((KS.zamanlayicilar[i].t -= dt) <= 0) KS.zamanlayicilar.splice(i, 1)[0].f();
    if (KS.gucT > 0) KS.gucT -= dt;
    gucZamanlari(dt);
    ozelSimgeler(dt);
    aktifGucYaz();
  };
  KS.egitimKapat = function () {
    if (!egitimOnce) return;
    KS.egitimTemizle();
    KS.galeri = egitimOnce.galeri; egitimOnce = null;
    KS.durum = 'yok'; KS._sonDoluluk = -1; KS._dalgaYazi = null;
  };

  /* ---------- Efekt galerisi için ---------- */
  /* Galeride Kaos parçaları tek başına çalışsın diye küçük güncelleme */
  KS.galeriGuncelle = function (dt) {
    for (let i = KS.zamanlayicilar.length - 1; i >= 0; i--) {
      const z = KS.zamanlayicilar[i];
      z.t -= dt;
      if (z.t <= 0) { KS.zamanlayicilar.splice(i, 1); z.f(); }
    }
    gucZamanlari(dt);
    ozelSimgeler(dt);
    O.Dertler.guncelle(dt * O.Masaustu.zamanOlcek, 'galeri');
    if (KS.tanitim) { KS.tanitim.t -= dt; if (KS.tanitim.t <= 0 || O.Masaustu.simgeler.indexOf(KS.tanitim.s) < 0) KS.tanitim = null; }
    if (KS.demoKritik > 0) {
      KS.demoKritik -= dt;
      KS.kalpT -= dt;
      if (KS.kalpT <= 0) { KS.kalpT = 0.75; KS.nabiz = 1; if (O.Ses) O.Ses.kalpAtisi(0.8); }
    }
    KS.nabiz = Math.max(0, KS.nabiz - dt * 1.6);
    gorevCubuguGuncelle(false);
  };
  KS.galeriOlay = function (ad, a, b, c) {
    O.Dertler.olay(ad, a, b, c);
    const E = O.Efekt;
    if (ad === 'simgeIndi' && a.tur === 'onemli') { onemliGitti(a, c); KS.kaybedilen = 0; }
    else if (ad === 'kutuBirakildi' && c && c.some((s) => s.tur === 'onemli')) O.Cekirdek.yavasla(KA.onemliYavasSure, KA.onemliYavasOlcek);
    else if (ad === 'virusPatlat') virusPatlat(a);
    else if (ad === 'virusTik') { if (O.Ses) O.Ses.virusTik(E.pan(a.x)); }
    else if (ad === 'kacisBasladi') { if (O.Ses) O.Ses.kacis(E.pan(a.x)); }
  };

  KS.demo = {
    dalgaBitti: () => dalgaKutla(1, 34),
    tertemiz: tertemizKutla,
    ferah: ferahla,
    topla: kalanlariTopla,
    supurge: () => {
      KS.durum = 'dalga'; KS.supurge = null; KS.supurgeT = 999; let t = 0;
      const id = setInterval(() => { t += 0.016; supurgeGuncelle(0.016, { aralik: 0, adet: 3 }); if (t > 9) { clearInterval(id); KS.supurge = null; } }, 16);
    },
    ekle: (tur) => {
      const M = O.Masaustu, s = M.yeniSimge({ tur, x: M.W * Y.rast(0.35, 0.65), y: M.H * Y.rast(0.3, 0.6) });
      s.gelis = 1; s.vx = s.vy = 0; M.simgeler.push(s);
      if (tur === 'bomba' && O.Ses) O.Ses.bomba(0);
      if (tur === 'miknatis' && O.Ses) O.Ses.miknatis(0);
    },
    geriSor: () => { KS.aktif = true; const g = KS.galeri; KS.galeri = true; geriSor('ödev.docx'); KS.aktif = false; KS.galeri = g; },
    bolumSonu: () => {
      KS.bolum = 4; KS.bitti = true;
      KS.hedefSonuc = { hedef: O.Bolumler.hedef(4), sayac: 5, tik: 2, yeniTik: 1 };
      KS.gp = KS.gpHesapla({ yeniTik: 1, bolum: 4, puan: 1830, enBuyukKombo: 14, korunan: 3, doluluk: 0.22, kaybedilen: 1 });
      KS.gp.yeniRekor = true;
      bolumSonuGoster();
    },
    kaybet: () => {
      KS.p = KS.parametre(3); KS.dalga = 2; KS.puan = 940; KS.atilan = 61; KS.durum = 'dalga'; KS.dalgaT = 13;
      kaybet();
    },
    tamam: () => {
      const M = O.Masaustu, E = O.Efekt;
      E.yazi(MT.bolumTamam, M.W / 2, M.H * 0.38, { boyut: 60 * Math.min(1.2, M.olcek), renk: '#ffe08a', sure: 2.3, vy: -6, alt: Y.doldur(MT.bsBaslik, { bolum: 4 }) });
      kalanlariTopla();
      E.parilt(1.3);
      for (let i = 0; i < 5; i++) E.fisek(Y.rast(M.W * 0.4, M.W * 0.9), Y.rast(M.H * 0.12, M.H * 0.4), { gecikme: 0.2 + i * 0.2 });
      if (O.Ses) { O.Ses.parilti(); setTimeout(() => O.Ses.zaferMelodisi(), 350); }
    },
    dalga: (son) => { O.Arayuz.afis(Y.doldur(MT.dalgaBaslik, { dalga: son ? 3 : 2 }), son ? MT.sonDalgaAlt : Y.torba(MT.dalgaAltlar), { sinif: 'afis-dalga' + (son ? ' afis-son' : ''), sure: 1800 }); if (O.Ses) O.Ses.dalgaBasla(son); },
    onemliGitti: () => { const cop = O.Cop.kutular[0]; onemliGitti({ ad: Y.sec(MT.onemliDosyalar) }, cop, true); },
    virusPatlat: (s) => virusPatlat(s),
    bol: (s) => bol(s),
    ipucu: (ad) => { KS.ogretici = true; KS.ipucuGorulen = {}; KS.ipucuKuyruk = []; if (KS.ipucuAktif) ipucuBitir(); ipucuGoster(ad, 4); },
    gucKazan: (tur) => { KS.guclar = []; KS.gucVer(tur, { x: O.Masaustu.W * 0.65, y: O.Masaustu.H * 0.45 }); },
    gucKullan: (tur) => { if (KS.guclar.indexOf(tur) < 0) { KS.guclar = [tur]; gucYuvalariCiz(); } KS.gucKullan(tur); },
    ozel: (tur) => { KS.ozel = tur; if (tur === 'temizle') KS.ozelKullan(); else guvenliMod(); },
    kalp: () => { KS.demoKritik = 4; KS.kalpT = 0; },
    sayiSay,
  };
})();
