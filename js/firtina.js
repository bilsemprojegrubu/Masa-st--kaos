/* =====================================================================
   Masaüstü Kaosu – ÇÖP FIRTINASI (hızlı mod)
   Kısa, hızlı, "bir el daha" dedirten mod. Fikirler kendini kanıtlamış oyunlardan:
     • Flappy Bird        → tek hareketle oynanır, kaybedince anında yeni el
     • Candy Crush        → aynı türü topla, özel simge doğsun, zincirleme patlasın
     • Vampire Survivors  → seviye atla, 3 karttan birini seç, her el başka
     • Peggle / Katamari  → "Çılgınlık" anı, büyüyen çöp kutusu
   Kural: pil sürekli azalır, atılan her çöp pili doldurur. Pil bitince el biter.
   Sayılar: ayarlar.js → firtina.  Yazılar: metinler.js → firtina.
   Günlük ödül, bekleme süresi, para yok; mola hatırlatıcısı bu modda da çalışır.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;
  const FA = O.AYARLAR.firtina;
  const MT = O.METIN.firtina;

  const FR = O.Firtina = {
    aktif: false,
    durum: 'yok',       // 'oyun' | 'kart' | 'son'
    simgeCarpani: FA.simgeBoyut,
    get bitti() { return FR.durum === 'kart' || FR.durum === 'son'; }, // bu anlarda duraklatma/sağ tık yok (oyun zaten duruyor)
  };

  /* ---------- Kartlar: en çok kademe ve açıldığı rütbe ---------- */
  const KARTLAR = FR.KARTLAR = {
    kutu: { max: 6, rutbe: 0, agirlik: 1.5 }, sarj: { max: 4, rutbe: 0 }, tasarruf: { max: 4, rutbe: 0 }, bombaci: { max: 3, rutbe: 0 },
    takim: { max: 3, rutbe: 0 }, cilgin: { max: 3, rutbe: 0 },
    robot: { max: 3, rutbe: 1 }, kalkan: { max: 2, rutbe: 2 }, miknatis: { max: 2, rutbe: 3 }, yagmur: { max: 3, rutbe: 4 },
    fan: { max: 3, rutbe: 5 }, seri: { max: 3, rutbe: 6 }, ikiz: { max: 1, rutbe: 7 }, yedek: { max: 1, rutbe: 8 },
  };

  /* Kartların küçük çizimleri (32x32, düz renk) */
  const cz = (d, r, k) => '<path d="' + d + '" fill="' + r + '" stroke="#1d1c1a" stroke-width="' + (k || 1.4) + '" stroke-linejoin="round"/>';
  const hat = (d, r, k) => '<path d="' + d + '" fill="none" stroke="' + (r || '#1d1c1a') + '" stroke-width="' + (k || 2) + '"/>';
  const daire = (x, y, r, f) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" stroke="#1d1c1a" stroke-width="1.4"/>';
  const PIL = (d) => cz('M3 10h23v12H3zM26 13h3v6h-3z', '#fff') + '<path d="M5 12h' + d + 'v8H5z" fill="#37a863"/>';
  const BOMBA = (x, y, r) => daire(x, y, r, '#3a3a3a') + hat('M' + (x + r * 0.6) + ' ' + (y - r * 0.8) + 'l3-4 3 1', '#8a4700') + daire(x + r * 0.6 + 6.5, y - r * 0.8 - 3, 1.8, '#f0bf2c');
  const KART_CIZIM = {
    kutu: '<path d="M4 6h24v20H4z" fill="#cfe0f2" stroke="#0f62ac" stroke-width="1.6" stroke-dasharray="3 2"/>' + cz('M9 11h7v6H9z', '#ffcf4d') + hat('M20 18l5 5m0-4v4h-4', '#0f62ac'),
    sarj: cz('M10 8h12v9a6 6 0 0 1-12 0z', '#5b6b80') + hat('M13 8V3m6 5V3M16 23v7', '#1d1c1a', 2.4),
    tasarruf: PIL(16), dolum: PIL(19) + cz('M16 7l-6 10h5l-2 8 8-11h-5l3-7z', '#f0bf2c'),
    yedek: PIL(5) + cz('M20 3h4v4h4v4h-4v4h-4v-4h-4V7h4z', '#d9402a'),
    bombaci: BOMBA(14, 19, 9), yagmur: BOMBA(8, 11, 4.5) + BOMBA(21, 14, 4.5) + BOMBA(12, 25, 4.5), ikiz: BOMBA(9, 20, 6) + BOMBA(21, 20, 6),
    cilgin: daire(16, 17, 11, '#fff') + hat('M16 10v7l5 3') + hat('M13 3h6M16 3v3', '#1d1c1a', 2.4) + '<path d="M16 17V6a11 11 0 0 1 9.500 5.500z" fill="#e2a100"/>',
    takim: cz('M4 6h9v7H4zM19 6h9v7h-9zM11.500 18h9v7h-9z', '#ffcf4d') + hat('M13 9.500h6M8.500 13l5 5M23.500 13l-5 5', '#0f62ac', 1.6),
    robot: cz('M7 10h18v14H7z', '#b9c3cf') + daire(12.5, 16, 2, '#fff') + daire(19.5, 16, 2, '#fff') + hat('M12 21h8M16 10V5M10 24v4m12-4v4') + daire(16, 4.5, 1.6, '#d9402a'),
    kalkan: cz('M16 3l11 4v8c0 7-5 11-11 14C10 26 5 22 5 15V7z', '#2d6fae') + hat('M11 15l4 4 7-8', '#fff', 2.6),
    miknatis: cz('M6 5h7v12a3 3 0 0 0 6 0V5h7v12a10 10 0 0 1-20 0z', '#d9402a') + cz('M6 5h7v5H6zM19 5h7v5h-7z', '#fff'),
    fan: daire(16, 16, 12.5, '#e4e0d5') + cz('M16 16C10 12 12 6 16 5c3 3 2 7 0 11zM16 16c6-4 11 0 11 4-4 2-8 0-11-4zM16 16c1 7-5 9-9 7 0-5 4-7 9-7z', '#5b8fbf') + daire(16, 16, 2, '#1d1c1a'),
    seri: cz('M4 22h6v6H4zM13 15h6v13h-6zM22 7h6v21h-6z', '#d9402a') + hat('M4 15l8-7 4 2 7-7', '#1d1c1a', 1.8),
  };

  /* ---------- Görevler: 3 tane açık durur, biten yenilenir ve biraz zorlaşır ----------
     birikir: ilerleme eller arasında toplanır; değilse tek elde ulaşılmalı */
  const GOREV = FR.GOREV = {
    topla:   { bas: 80, artis: 1.45, birikir: true },
    tekKutu: { bas: 6, ekle: 2, ust: 40 },
    takim:   { bas: 5, artis: 1.35, birikir: true },
    patlat:  { bas: 3, artis: 1.4, birikir: true },
    sure:    { bas: 60, ekle: 20, ust: 600 },
    puan:    { bas: 20000, artis: 1.5 },
    cilgin:  { bas: 1, ekle: 1, birikir: true },
    zincir:  { bas: 2, ekle: 1, ust: 12 },
    temiz:   { bas: 45, ekle: 15, ust: 400 },
    seviye:  { bas: 4, ekle: 1, ust: 30 },
    kilPayi: { bas: 2, artis: 1.4, birikir: true },
  };
  FR.gorevHedef = function (tip, kademe) {
    const g = GOREV[tip];
    let h = g.artis ? g.bas * Math.pow(g.artis, kademe) : g.bas + g.ekle * kademe;
    if (g.ust) h = Math.min(g.ust, h);
    h = Math.min(1e8, h);
    const yuvar = h >= 1000 ? 100 : h >= 100 ? 10 : 1;
    return Math.round(h / yuvar) * yuvar;
  };
  function kayit() { return O.Kayit.veri.firtina; }
  function gorevleriTamamla() {
    const k = kayit();
    k.gorevler = k.gorevler.filter((g) => g && GOREV[g.tip] && !g.bitti && g.ilerleme < FR.gorevHedef(g.tip, g.kademe));
    while (k.gorevler.length < 3) {
      // ilk görevler öğretici: topla, takım, patlat
      const ilk = k.yildiz === 0 ? ['topla', 'takim', 'patlat'].filter((t) => !k.gorevler.some((g) => g.tip === t) && !k.kademe[t]) : [];
      const aday = ilk.length ? [ilk[0]] : Object.keys(GOREV).filter((t) => !k.gorevler.some((g) => g.tip === t) && t !== FR._sonGorev);
      const tip = Y.sec(aday);
      k.gorevler.push({ tip, kademe: k.kademe[tip] || 0, ilerleme: 0 });
    }
  }

  /* ---------- Rütbe: her rütbe biraz daha çok görev ister ---------- */
  FR.rutbe = function (yildiz) {
    let r = 0, gerek = 2, kalan = Math.max(0, Math.floor(yildiz || 0));
    while (kalan >= gerek && r < 999) { kalan -= gerek; r++; gerek = Math.min(6, 2 + Math.floor(r / 2)); }
    return { no: r, kalan: gerek - kalan, gerek };
  };
  FR.rutbeAd = function (no) {
    const l = MT.rutbeler;
    return no < l.length ? l[no] : l[l.length - 1] + ' ' + (no - l.length + 2);
  };

  /* ---------- Hesaplar (testler bunları kullanır) ---------- */
  FR.puanHesapla = function (n, takim, seri, cilgin) {
    return Math.round(FA.puanCop * n * (1 + FA.komboArtis * (n - 1)) * (takim || 1) * (seri || 1) * (cilgin ? 2 : 1));
  };
  /* Pilin yeni hali: 'dolu' sınırına kadar tam, üstünde yavaş dolar. */
  FR.pilEkle = function (pil, miktar) {
    const alt = Math.min(miktar, Math.max(0, FA.dolu - pil));
    return Math.min(100, pil + alt + (miktar - alt) * FA.doluSarj);
  };
  FR.sarjHesapla = function (n, kademe) {
    return FA.sarj * n * (1 + FA.sarjKombo * Math.min(20, n - 1)) * (1 + 0.15 * (kademe || 0));
  };
  FR.tuketimHesapla = function (t, kademe, rahat) {
    return (FA.tuketim + FA.tuketimArtis * t + FA.tuketimHizlanma * t * t) * Math.pow(0.91, kademe || 0) * (rahat ? FA.rahatTuketim : 1);
  };
  FR.madalya = function (puan) { let m = -1; FA.madalya.forEach((e, i) => { if (puan >= e) m = i; }); return m; };
  const kart = (id) => (FR.kartlar && FR.kartlar[id]) || 0;
  const cizgi = (d, n) => Math.min(d[2], d[0] + d[1] * (n - 1));
  FR.kartAdaylari = function () {
    const r = FR.rutbe(kayit().yildiz).no;
    return Object.keys(KARTLAR).filter((id) => KARTLAR[id].rutbe <= r && kart(id) < KARTLAR[id].max);
  };

  /* ---------- Dosya adları: her elde tür başına küçük bir havuz ---------- */
  let turTorbasi = null, adlar = {};
  function adHavuzuKur() {
    if (!turTorbasi) {
      turTorbasi = {};
      FA.turler.forEach((t) => { turTorbasi[t] = []; });
      O.Dosya.tumAdlar().forEach((ad) => { const t = O.Simgeler.tipBul(ad); if (turTorbasi[t]) turTorbasi[t].push(ad); });
    }
    adlar = {};
    FA.turler.forEach((t) => {
      const h = turTorbasi[t]; adlar[t] = [];
      for (let i = 0; i < FA.adHavuzu && h.length; i++) adlar[t].push(h[Math.floor(Math.random() * h.length)]);
    });
  }
  function turSayisi() { return FA.turSayisi[Math.min(FA.turSayisi.length - 1, FR.seviye - 1)]; }
  function turSec() { return FA.turler[Math.floor(Math.random() * turSayisi())]; }

  /* ---------- EL BAŞLAT ---------- */
  FR.baslat = function () {
    const M = O.Masaustu, U = O.Arayuz, E = O.Efekt, S = O.Ses;
    if (FR._sonSayac) { clearTimeout(FR._sonSayac); FR._sonSayac = null; }
    if (O.MiniOyun) O.MiniOyun.kapat(true);
    if (FR.aktif && FR.durum !== 'son' && FR.basladi) kaydetEl();   // "Baştan başla": yarım elin rekoru ve görevleri kaybolmasın
    const kk = kayit();
    // tek elde yapılacak görevler her elde sıfırdan başlar
    kk.gorevler.forEach((g) => { if (g && GOREV[g.tip] && !GOREV[g.tip].birikir) g.ilerleme = 0; });
    gorevleriTamamla();
    adHavuzuKur();
    Object.assign(FR, {
      aktif: true, durum: 'oyun', t: 0, basladi: false,
      pil: 100, puan: 0, seviye: 1, xp: 0, kartlar: {}, kartBekliyor: 0,
      seriN: 0, seriT: 0, cilginBar: 0, cilginSayi: 0, cilginT: 0,
      atilan: 0, enKutu: 0, enZincir: 0, temizT: 0, kalkan: 0, yedekVar: false,
      patlamalar: [], bekleyen: [], gelisB: 0, robotT: 0, yagmurT: 9, uyariT: 0, riskli: false,
      rekorGecildi: false, bitenGorev: [], kurtarmaT: 0,
      zincirNo: 0, zincirT: 0, kartGecikme: 0, kartSecenek: null, kartSonT: -99, yumusakT: 0, _sn: -1,
      yeniBasarim: [], eskiRekor: kk.rekor, kayitRef: kk,      // elin başındaki rekor; kayıt sıfırlanırsa bu el yeni kayda yazılmaz
      acilanKart: FR.acilanKart || [],         // yarıda bırakılan elde açılan kartlar sonraki el sonunda duyurulsun
      ipucuNo: kayit().oyun < 3 ? 0 : -1, ipucuT: 0,
    });
    U.ekranGizle('firtinason', { sessiz: true }); U.ekranGizle('kart', { sessiz: true });
    U.afislerTemizle();
    E.temizle(); M.temizle();
    M.girisKilit = false; M.komboCarpan = 1; M.zamanOlcek = 1;
    M.komboKademeleri = FA.komboKademeler;
    M.carpismaIzinli = true; M.ucusCarpani = 0.84;
    M.sakinKademe = FA.sakinKademe; E.yaziSinir = FA.yaziEnCok;
    M.bombaBekler = true; M.tekTikHemen = true; M.kacisAcik = false; M.kutuSinirRenk = null;
    O.Cekirdek.yavasT = 0;
    const kutu = O.Cop.olustur({ kose: 'sagAlt', kapasite: Infinity, bosaltirkenKabul: true });
    O.Cop.kur([kutu]);
    M.modOlay = FR.olay;
    O.Seri.basla('firtina');
    document.body.classList.add('mod-firtina');
    O.Cekirdek.oyunaGec(FR);
    kurallariUygula();
    // başlangıç simgeleri: aynı türden küçük aileler
    let n = 0;
    while (n < FA.baslangic) n += aileEkle({ yerinde: true, gecikme: 0.1 + n * 0.018 });
    hudKur(); hudYaz(true);
    if (S) { S.tempo = 1.25; S.davul = 1; if (S.dalgaBasla) S.dalgaBasla(false); }
    U.afis(MT.basla[0], MT.basla[1], { sinif: 'afis-firtina', sure: 1100 });
    if (FR.ipucuNo >= 0) ipucuGoster(0);
  };

  function kurallariUygula() {
    const M = O.Masaustu;
    M.kutuSinir = FR.cilginT > 0 ? 0 : (FA.kutu + FA.kutuArtis * kart('kutu')) * Math.max(0.78, M.olcek / FA.simgeBoyut);
    M.hizAyarla(cizgi(FA.hiz, FR.seviye) * Math.pow(0.85, kart('fan')));
    const b = O.Cop.kutular[0];
    if (b) { b.buyume = Math.min(FA.copBuyumeEnCok, 1 + FA.copBuyume * (FR.seviye - 1)); O.Cop.yerlesim(); }
    if (O.Ses) { O.Ses.tempo = Math.min(1.8, 1.25 + 0.04 * (FR.seviye - 1)) + (FR.cilginT > 0 ? 0.2 : 0); O.Ses.davul = FR.seviye >= 3 || FR.cilginT > 0 ? 2 : 1; }
  }
  FR.kurallariUygula = kurallariUygula;

  /* Oyundan çıkarken her şeyi eski hâline getir */
  FR.durdur = function () {
    const M = O.Masaustu;
    if (FR.aktif && FR.durum !== 'son' && FR.basladi) kaydetEl();   // yarıda bırakılan elde de rekor ve görevler sayılsın
    if (FR._sonSayac) { clearTimeout(FR._sonSayac); FR._sonSayac = null; }
    FR.aktif = false; FR.durum = 'yok'; O.Seri.bitir();
    M.sakinKademe = 0; O.Efekt.yaziSinir = 0;
    M.kutuSinir = 0; M.komboKademeleri = null; M.zamanOlcek = 1; M.bombaBekler = false; M.tekTikHemen = false; M.girisKilit = false;
    if (O.Ses) { O.Ses.tempo = 1; O.Ses.davul = 0; }
    document.body.classList.remove('mod-firtina', 'firtina-cilgin', 'firtina-kritik');
    O.Arayuz.ekranGizle('firtinason', { sessiz: true }); O.Arayuz.ekranGizle('kart', { sessiz: true });
    ipucuGoster(-1);
  };

  /* ---------- Simge akışı ---------- */
  function rastNokta() {
    const M = O.Masaustu, sn = M.sinirlar();
    const ust = Math.min(sn.maxY, sn.minY + 58);          // üstteki göstergenin altına
    const cop = O.Cop.kutular[0];
    let x, y, d = 0;
    do { x = Y.rast(sn.minX, sn.maxX); y = Y.rast(ust, sn.maxY); }
    while (cop && ++d < 6 && Math.abs(x - cop.x) < cop.w * 1.3 && y > cop.y - cop.h * 1.8);
    return { x, y };
  }
  function aileEkle(o) {
    o = o || {};
    const M = O.Masaustu, tip = o.tip || turSec();
    const adet = Y.rastTam(FA.aile[0], FA.aile[1]);
    const p = rastNokta(), ara = O.Simgeler.olculer().ik * 1.15, a0 = Math.random() * 6.28;
    const stil = Math.random() < 0.5 ? 'yagmur' : 'kenar';
    for (let i = 0; i < adet; i++) {
      const hx = p.x + (i ? Math.cos(a0 + i * 2.1) * ara : 0), hy = p.y + (i ? Math.sin(a0 + i * 2.1) * ara : 0);
      const ad = adlar[tip].length ? Y.sec(adlar[tip]) : undefined;
      if (o.yerinde) {
        const sn = M.sinirlar(), s = M.yeniSimge({ ad });
        s.x = Y.sinirla(hx, sn.minX, sn.maxX); s.y = Y.sinirla(hy, sn.minY, sn.maxY);
        s.gelis = 0; s.gelisGecikme = (o.gecikme || 0) + i * 0.03;
        M.simgeler.push(s);
      } else M.kenardanEkle(stil, { ad, hx, hy, sure: Y.rast(0.55, 0.9) });
    }
    return adet;
  }
  function onemliVar() { let n = 0; for (const s of O.Masaustu.simgeler) if (s.tur === 'onemli') n++; return n; }

  /* Bomba ya da şimşek doğur */
  function ozelDogur(tur, x, y, tip) {
    const M = O.Masaustu, E = O.Efekt, sn = M.sinirlar();
    const s = M.yeniSimge({ tur });
    s.x = Y.sinirla(x, sn.minX, sn.maxX); s.y = Y.sinirla(y, sn.minY, sn.maxY);
    s.gelis = 0; s.hedefTip = tip || null; s.ol.h = 7;
    M.simgeler.push(s);
    E.halka(s.x, s.y, { r1: 80 * M.olcek, sure: 0.45, renk: tur === 'simsek' ? '#b79bff' : '#ffb347', kalinlik: 5 });
    E.patlat(s.x, s.y, 14, { tip: E.TIP.YILDIZ, hizMin: 60, hizMax: 190, omurMin: 0.4, omurMax: 0.8, boyutMin: 4, boyutMax: 8, renkler: ['#fff3b0', '#ffffff'], yercekim: 60 });
    E.yazi(tur === 'simsek' ? MT.simsekDogdu : MT.bombaDogdu, s.x, s.y - 42 * M.olcek, { boyut: 21, renk: tur === 'simsek' ? '#cdb8ff' : '#ffd166', sure: 0.9, vy: -30 });
    if (O.Ses) O.Ses.ozelDogdu(E.pan(s.x));
    return s;
  }
  FR.ozelDogur = ozelDogur;

  /* ---------- Masaüstünden gelen olaylar ---------- */
  FR.olay = function (ad, a, b, c) {
    if (!FR.aktif) return;
    if (ad === 'kutuBirakildi') kutuAtildi(b, c);
    else if (ad === 'simgeIndi') indi(a, b);
    // oyuncunun attıkları ve patlattıkları seriye sayılır, robotunkiler sayılmaz
    else if (ad === 'zincirBitti') { if (a.inenCop > 0 && !a.robot && FR.seriN > 0 && FR.durum === 'oyun') O.Seri.ekle(a.inenCop, b >= 0); }
    else if (ad === 'kutuBasladi') { FR.basladi = true; }
  };

  let _kaynak = null;  // firlat() bizden mi çağrıldı: 'patlama' | 'robot'
  function gonder(liste, kaynak) {
    if (!liste.length) return;
    liste.forEach((s) => { s.secili = true; });
    _kaynak = kaynak;
    try { O.Masaustu.firlat(liste); } finally { _kaynak = null; }
  }

  function kutuAtildi(zincir, liste) {
    const M = O.Masaustu, E = O.Efekt, S = O.Ses;
    if (FR.durum !== 'oyun') return;
    FR.basladi = true;
    const cop = [], ozel = []; let onemli = 0;
    for (const s of liste) {
      if (s.tur === 'onemli') onemli++;
      else if (s.tur === 'bomba' || s.tur === 'simsek') ozel.push(s);
      else cop.push(s);
    }
    const n = cop.length;
    zincir.sarj = n ? FR.sarjHesapla(n, kart('sarj')) / n : 0;
    // özel simgeler: kaynağı ne olursa olsun patlama sırasına girer
    ozel.forEach((s, i) => FR.patlamalar.push({ x: s.x, y: s.y, tur: s.tur, tip: s.hedefTip, t: 0.1 + i * FA.patlamaAra }));
    if (_kaynak === 'robot') { zincir.robot = true; puanEkle(FR.puanHesapla(n, 1, 1, FR.cilginT > 0)); return; }
    if (_kaynak === 'patlama') return;   // puanı patlama kendisi verir

    // --- oyuncunun kutusu ---
    if (ozel.length) FR.zincirNo = 0;
    if (n > FR.enKutu) { FR.enKutu = n; gorev('tekKutu', n); }
    if (onemli) onemliHata(onemli, zincir);
    else kilPayiBak(zincir);
    if (!n && !ozel.length) return;
    if (!onemli) { FR.seriN++; FR.seriT = FA.seriSure + kart('seri') * 0.6; }
    const carpan = seriCarpan();
    // hepsi aynı tür mü?
    const tip = n ? cop[0].tip : null;
    const takim = n >= FA.takimEnAz && cop.every((s) => s.tip === tip);
    const p = FR.puanHesapla(Math.max(n, 1), takim ? FA.takimCarpan + kart('takim') : 1, carpan, FR.cilginT > 0);
    puanEkle(p);
    const boy = (22 + Math.min(20, n * 1.6)) * Math.min(1.2, Math.max(0.85, M.olcek));
    const ty = Math.max(96, zincir.y - 12);
    E.yazi('+' + Y.sayi(p), Y.sinirla(zincir.x, 90, M.W - 90), ty, {
      boyut: boy, renk: takim ? '#8dffb8' : FR.cilginT > 0 ? '#ffd166' : '#ffffff', sure: 0.85, vy: -55, egim: Y.rast(-0.05, 0.05),
      alt: takim ? Y.sec(MT.takim) + ' x' + (FA.takimCarpan + kart('takim')) : null, altRenk: '#8dffb8',
    });
    if (takim) {
      gorev('takim', 1);
      if (S) S.takim(n, E.pan(zincir.x));
      E.halka(zincir.x, zincir.y, { r1: (60 + n * 10) * M.olcek, sure: 0.45, renk: '#8dffb8', kalinlik: 5 });
      E.patlat(zincir.x, zincir.y, 10 + n * 2, { tip: E.TIP.YILDIZ, hizMin: 80, hizMax: 260, omurMin: 0.4, omurMax: 0.8, boyutMin: 4, boyutMax: 8, renkler: ['#8dffb8', '#ffffff'], yercekim: 80 });
    }
    if (n >= FA.sarsintiEnAz) { E.sars(Math.min(0.3, 0.05 + n * 0.012)); E.don(Math.min(45, 12 + n * 2)); }
    const dogan = takim && n >= FA.simsekIcin ? 'simsek' : (takim && n >= FA.bombaIcin) || (FR.cilginT <= 0 && n >= FA.karisikBomba) ? 'bomba' : null;
    if (dogan) {
      const kac = takim && kart('ikiz') ? 2 : 1;
      for (let i = 0; i < kac; i++) FR.bekleyen.push({ t: 0.22 + i * 0.16, f: () => ozelDogur(dogan, zincir.x + (i ? Y.rast(-90, 90) : 0), zincir.y + (i ? Y.rast(-60, 60) : 0), tip) });
      ipucuIlerle(1);
    }
    if (ozel.length) ipucuIlerle(2);
    ipucuIlerle(0);
  }

  function seriCarpan() { return Math.min(FA.seriEnCok + kart('seri'), 1 + Math.floor(FR.seriN / FA.seriAdim)); }

  function onemliHata(n, zincir) {
    const E = O.Efekt, M = O.Masaustu, S = O.Ses;
    if (FR.cilginT > 0) return;           // çılgınlıkta hata yok
    if (FR.kalkan > 0) {
      FR.kalkan--;
      E.yazi(MT.kalkan, zincir.x, zincir.y - 40, { boyut: 24, renk: '#7df9ff', sure: 1.1 });
      E.halka(zincir.x, zincir.y, { r1: 110, sure: 0.5, renk: '#7df9ff', kalinlik: 6 });
      if (S) S.gucKazan();
      return;
    }
    FR.pil -= FA.onemliCeza * Math.min(2, n);
    FR.seriN = 0; FR.seriT = 0; FR.temizT = 0;
    E.yazi(MT.onemli, Y.sinirla(zincir.x, 150, M.W - 150), Math.max(120, zincir.y - 40), { boyut: 25, renk: '#ff8fa3', sure: 1.2, alt: '-%' + FA.onemliCeza * Math.min(2, n), altRenk: '#ffd6de' });
    E.sars(0.4); E.don(60);
    if (S) S.yanlis();
    ipucuIlerle(3);
  }

  /* Kutu, önemli bir dosyanın hemen yanından geçtiyse: Flappy Bird'ün boru arası heyecanı */
  function kilPayiBak(zincir) {
    const M = O.Masaustu, k = M.kutu, E = O.Efekt;
    if (FR.cilginT > 0 || zincir.toplam < 2) return;
    const x0 = Math.min(k.x0, k.x1), x1 = Math.max(k.x0, k.x1), y0 = Math.min(k.y0, k.y1), y1 = Math.max(k.y0, k.y1);
    const yari = O.Simgeler.olculer().ik * 0.5, P = FA.kilPayi * M.olcek;
    for (const s of M.simgeler) {
      if (s.tur !== 'onemli' || s.yol) continue;
      const dx = Math.max(x0 - (s.x + yari), (s.x - yari) - x1, 0), dy = Math.max(y0 - (s.y + yari), (s.y - yari) - y1, 0);
      const d = Math.hypot(dx, dy);
      if (d > 0 && d <= P) {
        puanEkle(FA.kilPayiPuan * seriCarpan()); gorev('kilPayi', 1);
        E.yazi(Y.doldur(MT.kilPayi, { puan: FA.kilPayiPuan * seriCarpan() }), Y.sinirla(s.x, 120, M.W - 120), Math.max(120, s.y - 34), { boyut: 19, renk: '#ffe14d', sure: 1, vy: -26 });
        if (O.Ses) O.Ses.dogru(3);
        return;
      }
    }
  }

  /* ---------- Patlamalar ---------- */
  function patlamaGuncelle(dt) {
    for (let i = FR.patlamalar.length - 1; i >= 0; i--) {
      const p = FR.patlamalar[i];
      p.t -= dt;
      if (p.t > 0) continue;
      FR.patlamalar.splice(i, 1);
      patla(p);
    }
  }
  function patla(p) {
    const M = O.Masaustu, E = O.Efekt, S = O.Ses;
    const z = FR.zincirNo = (FR.zincirNo || 0) + 1;
    FR.zincirT = 1.2;
    const R = FA.bombaYaricap * M.olcek * (1 + 0.25 * kart('bombaci'));
    const uygun = (s) => s.tur !== 'onemli' && s.gelisGecikme <= 0;   // patlama önemli dosyayı korur
    let liste;
    if (p.tur === 'simsek') {
      const sayim = {};
      M.simgeler.forEach((s) => { if (s.tur === 'cop' && uygun(s)) sayim[s.tip] = (sayim[s.tip] || 0) + 1; });
      let tip = p.tip && sayim[p.tip] ? p.tip : null;
      if (!tip) for (const t of Object.keys(sayim)) if (!tip || sayim[t] > sayim[tip]) tip = t;
      // aynı türün hepsi + ekrandaki bütün bombalar ve şimşekler: büyük zincirin anahtarı
      liste = M.simgeler.filter((s) => uygun(s) && (s.tur !== 'cop' || s.tip === tip));
      liste.slice(0, 40).forEach((s) => E.simsek(p.x, p.y, s.x, s.y));
      if (S) S.simsek(E.pan(p.x));
    } else {
      liste = M.simgeler.filter((s) => uygun(s) && Math.hypot(s.x - p.x, s.y - p.y) <= R);
      if (S) S.bombaPatla(z - 1, E.pan(p.x));
      E.halka(p.x, p.y, { r1: R, sure: 0.4, renk: '#ffb347', kalinlik: 9 });
      E.halka(p.x, p.y, { r1: R * 0.7, sure: 0.3, renk: '#ffffff', kalinlik: 5 });
      E.patlat(p.x, p.y, 34, { tip: E.TIP.KIVILCIM, hizMin: 140, hizMax: 460, omurMin: 0.35, omurMax: 0.8, boyutMin: 2.5, boyutMax: 5.5, renkler: ['#ff7a2f', '#ffd166', '#ffffff', '#ff4d6d'], yercekim: 160 });
      E.patlat(p.x, p.y, 12, { tip: E.TIP.TOZ, hizMin: 30, hizMax: 140, omurMin: 0.4, omurMax: 0.8, boyutMin: 5, boyutMax: 11, renkler: ['#e9e4ff', '#c9bfe8'], yercekim: -30 });
      // çevrede kalanlar sarsılıp savrulsun
      M.simgeler.forEach((s) => { const d = Math.hypot(s.x - p.x, s.y - p.y); if (d > R && d < R * 2.1) { const k = 150 * (1 - (d - R) / (R * 1.1)); s.vx += (s.x - p.x) / d * k; s.vy += (s.y - p.y) / d * k; s.ezX.h += 2; } });
    }
    E.sars(Math.min(0.55, 0.24 + z * 0.06)); E.don(Math.min(FA.bombaDonma, 30 + z * 8));
    const n = liste.length;
    if (n) puanEkle(FR.puanHesapla(n, 1, z + seriCarpan() - 1, FR.cilginT > 0));
    gorev('patlat', 1);
    O.Basarim.olay('firtinaPatlama', { zincir: z });
    if (z >= 2) {
      if (z > FR.enZincir) { FR.enZincir = z; }
      gorev('zincir', z);
      E.yazi(Y.doldur(MT.zincir, { n: z }), Y.sinirla(p.x, 130, M.W - 130), Math.max(110, p.y - 30), { boyut: Math.min(46, 24 + z * 4), renk: O.AYARLAR.tema.kombo[Math.min(3, z - 1)], sure: 1, vy: -40, egim: Y.rast(-0.08, 0.08) });
    }
    gonder(liste, 'patlama');
  }
  FR.patla = patla;

  /* Simge çöpe düştü: pil, seviye ve çılgınlık çubukları dolar */
  function indi(s, zincir) {
    if (s.tur === 'onemli' || FR.durum === 'son') return;
    FR.atilan++; gorev('topla', 1);
    const once = FR.pil;
    FR.pil = FR.pilEkle(FR.pil, zincir.sarj || FA.sarj);
    if (once < 7 && FR.pil >= 7 && FR.kurtarmaT <= 0 && FR.basladi) {
      FR.kurtarmaT = 12;
      const M = O.Masaustu;
      O.Efekt.yazi(MT.sonAnda, M.W / 2, M.H * 0.3, { boyut: 38, renk: '#8dffb8', sure: 1.2, vy: -20 });
      if (O.Ses) O.Ses.puanAkor();
    }
    if (FR.cilginT <= 0) {
      FR.cilginBar++;
      if (FR.cilginBar >= cilginGerek()) cilginBasla();
    }
    FR.xp++;
    while (FR.xp >= FR.xpGerek()) { FR.xp -= FR.xpGerek(); seviyeAtla(); }
    hudPop = true;
  }
  let hudPop = false;
  FR.xpGerek = () => FA.seviyeIcin[0] + FA.seviyeIcin[1] * (FR.seviye - 1);
  const cilginGerek = () => FA.cilginDolum[0] + FA.cilginDolum[1] * FR.cilginSayi;

  /* ---------- Çılgınlık anı ---------- */
  function cilginBasla() {
    const M = O.Masaustu, E = O.Efekt;
    FR.cilginSayi++; FR.cilginBar = 0;
    FR.cilginOnce = { puan: FR.puan, atilan: FR.atilan };   // bitince toplananı göstermek için
    FR.cilginSure = FR.cilginT = FA.cilginSure + 1.5 * kart('cilgin');
    gorev('cilgin', 1);
    document.body.classList.add('firtina-cilgin');
    kurallariUygula();
    O.Arayuz.afis(MT.cilginBasla[0], MT.cilginBasla[1], { sinif: 'afis-cilgin', sure: 1500 });
    if (O.Ses) O.Ses.cilginlik();
    E.parilt(1); E.sars(0.4); E.don(90);
    for (let i = 0; i < 4; i++) E.fisek(Y.rast(M.W * 0.12, M.W * 0.88), Y.rast(M.H * 0.15, M.H * 0.4), { gecikme: i * 0.16 });
  }
  FR.cilginBasla = cilginBasla;
  function cilginBitir() {
    FR.cilginT = 0;
    document.body.classList.remove('firtina-cilgin');
    kurallariUygula();
    if (O.Ses) O.Ses.puanAkor();
    const o = FR.cilginOnce, n = o ? FR.atilan - o.atilan : 0;
    if (n > 0) { FR.cilginOzet(FR.puan - o.puan, n); FR.kartGecikme = -1.1; }   // seviye kartı ganimet yazısını örtmesin, biraz beklesin
  }
  /* Çılgınlıkta toplananlar tek büyük yazıda: fırtına bitti, işte ganimet (ek puan vermez) */
  FR.cilginOzet = function (puan, n) {
    const M = O.Masaustu, E = O.Efekt, x = M.W / 2, y = M.H * 0.36, k = Math.min(1, M.W / 700);
    E.yazi('+' + Y.sayi(puan), x, y, { boyut: 38 + 20 * k, renk: '#ffd166', sure: 1.7, vy: -14, alt: Y.doldur(MT.cilginBitti, { n: Y.sayi(n) }), altRenk: '#ffffff' });
    E.halka(x, y, { r1: 170 + 120 * k, sure: 0.6, renk: '#ffd166', kalinlik: 7 });
    E.patlat(x, y, 30, { tip: E.TIP.YILDIZ, hizMin: 120, hizMax: 380, omurMin: 0.5, omurMax: 1, boyutMin: 5, boyutMax: 10, renkler: ['#ffd166', '#ffffff'], yercekim: 120 });
  };

  /* ---------- Seviye ve kartlar ---------- */
  function seviyeAtla() {
    FR.seviye++; FR.kartBekliyor++;
    if (kart('kalkan')) FR.kalkan = kart('kalkan');
    gorev('seviye', FR.seviye);
    O.Basarim.olay('firtinaSeviye', { seviye: FR.seviye });
    const M = O.Masaustu, E = O.Efekt, b = O.Cop.kutular[0];
    kurallariUygula();
    if (b) {
      b.mutlu = 1.4; b.zipla.h -= 260 * M.olcek; b.olX.h += 4; b.olY.h += 5;
      const a = O.Cop.agiz(b);
      E.konfeti(a.x, a.y, 46, { yayilma: 1.3 });
      E.halka(a.x, a.y, { r1: 130 * M.olcek, sure: 0.55, renk: '#c9b8ff', kalinlik: 6 });
      if (b.sayi > 25) O.Cop.bosalt(b);
    }
    if (O.Ses) O.Ses.seviyeAtla();
  }
  FR.kartCek = function (kac) {
    const aday = FR.kartAdaylari(), secilen = [];
    if (kayit().oyun === 0 && FR.seviye <= 2 && aday.indexOf('kutu') >= 0) { secilen.push('kutu'); aday.splice(aday.indexOf('kutu'), 1); }
    while (secilen.length < kac && aday.length) {
      let t = 0; aday.forEach((id) => { t += KARTLAR[id].agirlik || 1; });
      let r = Math.random() * t, i = 0;
      while (i < aday.length - 1 && (r -= KARTLAR[aday[i]].agirlik || 1) > 0) i++;
      secilen.push(aday.splice(i, 1)[0]);
    }
    if (secilen.length < kac) secilen.push('dolum');
    return secilen;
  };
  function kartAc() {
    const M = O.Masaustu, U = O.Arayuz;
    FR.kartBekliyor--;
    FR.durum = 'kart';
    M.girisKilit = true; M.zamanOlcek = 0; M.basili = null;
    FR.kartSecenek = FR.kartCek(3);
    FR.kartZaman = performance.now();
    const kap = U.$('kartListe');
    kap.textContent = '';
    U.$('kartBaslik').textContent = Y.doldur(MT.seviyeAtla, { n: FR.seviye - FR.kartBekliyor });
    FR.kartSecenek.forEach((id, i) => {
      const [ad, acik] = MT.kart[id], k = kart(id), max = KARTLAR[id] ? KARTLAR[id].max : 0;
      const b = el('button', 'f-kart'); b.style.setProperty('--sira', i);
      const sm = el('span', 'f-kart-simge'); sm.setAttribute('aria-hidden', 'true'); sm.innerHTML = '<svg viewBox="0 0 32 32">' + KART_CIZIM[id] + '</svg>'; b.appendChild(sm);
      const yz = el('span', 'f-kart-yazi');
      yz.appendChild(el('b', '', ad)); yz.appendChild(el('small', '', acik)); b.appendChild(yz);
      if (max) {
        const nk = el('span', 'f-kart-nokta'); nk.setAttribute('aria-label', Y.doldur(MT.kartKademe, { a: k, b: max }));
        for (let j = 0; j < max; j++) nk.appendChild(el('i', j < k ? 'dolu' : j === k ? 'yeni' : ''));
        b.appendChild(nk);
      }
      b.appendChild(el('kbd', '', String(i + 1)));
      b.addEventListener('click', () => FR.kartSec(i));
      b.addEventListener('pointerenter', () => { if (O.Ses) O.Ses.kartUzeri(); });
      kap.appendChild(b);
    });
    U.ekranGoster('kart', { sessiz: true, odaksiz: true });
    kap.firstChild.focus({ preventScroll: true });   // klavye: Tab kartlarda gezer, Enter seçer
  }
  FR.kartSec = function (i) {
    if (FR.durum !== 'kart' || !FR.kartSecenek || !FR.kartSecenek[i]) return false;
    if (performance.now() - FR.kartZaman < 260) return false;   // kutu çizerken yanlışlıkla seçilmesin
    const id = FR.kartSecenek[i], M = O.Masaustu, E = O.Efekt;
    if (id === 'dolum') FR.pil = 100;
    else FR.kartlar[id] = kart(id) + 1;
    if (id === 'kalkan') FR.kalkan = kart('kalkan');
    if (id === 'yedek') FR.yedekVar = true;
    FR.durum = 'oyun'; FR.kartSecenek = null;
    if (FR.pil < FA.dolu) FR.pil = Math.min(100, FR.pil + FA.kartSarj);
    kurallariUygula();
    if (FR.kartBekliyor > 0) {   // birikmiş seviye varsa ekran kapanıp açılmaz, sıradaki kartlar aynı ekranda gelir
      if (O.Ses) O.Ses.kartSec();
      hudYaz(true); kartAc();
      return true;
    }
    FR.kartSonT = FR.t; FR.yumusakT = FA.kartYumusak;
    M.girisKilit = false; M.zamanOlcek = 0.1;   // zaman yumuşakça normale döner (guncelle)
    O.Arayuz.ekranGizle('kart', { sessiz: true });
    if (O.Ses) O.Ses.kartSec();
    E.yazi(MT.kart[id][0], M.W / 2, M.H * 0.34, { boyut: 28, renk: '#ffffff', sure: 1, vy: -24 });
    hudYaz(true);
    return true;
  };

  function puanEkle(p) {
    FR.puan += p;
    if (!FR.rekorGecildi && FR.eskiRekor > 0 && FR.puan > FR.eskiRekor) {
      FR.rekorGecildi = true;
      // oyun sürüyor: tek kısa söz ve ses yeter, asıl kutlama el sonunda
      O.Efekt.yazi(MT.yeniRekor, O.Masaustu.W / 2, O.Masaustu.H * 0.24, { boyut: 26, renk: '#ffe08a', sure: 1.3, vy: -20 });
      if (O.Ses) O.Ses.yeniRekor();
    }
    gorev('puan', FR.puan);
  }

  /* ---------- Görev ilerlemesi ---------- */
  function gorev(tip, deger) {
    const k = kayit();
    for (let i = 0; i < k.gorevler.length; i++) {
      const g = k.gorevler[i];
      if (g.tip !== tip || g.bitti) continue;
      g.ilerleme = GOREV[tip].birikir ? g.ilerleme + deger : Math.max(g.ilerleme, deger);
      if (g.ilerleme >= FR.gorevHedef(tip, g.kademe)) {
        g.bitti = true;
        FR.bitenGorev.push({ tip, kademe: g.kademe });
        k.kademe[tip] = g.kademe + 1;
        const r0 = FR.rutbe(k.yildiz).no;
        k.yildiz++;
        const r1 = FR.rutbe(k.yildiz).no;
        O.Arayuz.afis(MT.gorevTamam, gorevYaz(tip, g.kademe), { sinif: 'afis-gorev', sure: 1900 });
        if (O.Ses) O.Ses.basarimIpucu();
        if (r1 > r0) Object.keys(KARTLAR).forEach((id) => { if (KARTLAR[id].rutbe === r1) FR.acilanKart.push(id); });
        FR.rutbeAtladi = r1 > r0 ? r1 : FR.rutbeAtladi;
      }
    }
  }
  function gorevYaz(tip, kademe) { return Y.doldur(MT.gorev[tip], { n: Y.sayi(FR.gorevHedef(tip, kademe)) }); }
  FR.gorevYaz = gorevYaz;

  /* ---------- Her adım ---------- */
  FR.guncelle = function (dt) {
    if (!FR.aktif) return;
    const M = O.Masaustu, E = O.Efekt;
    if (FR.durum !== 'oyun') { hudYaz(); return; }
    if (FR.yumusakT > 0) {   // karttan dönüş: simgeler de pil de aynı yavaşlıktan başlar
      FR.yumusakT = Math.max(0, FR.yumusakT - dt);
      M.zamanOlcek = 1 - 0.9 * FR.yumusakT / FA.kartYumusak;
      dt *= M.zamanOlcek;
    }
    // zamanlanmış işler ve patlamalar
    for (let i = FR.bekleyen.length - 1; i >= 0; i--) { const b = FR.bekleyen[i]; b.t -= dt; if (b.t <= 0) { FR.bekleyen.splice(i, 1); b.f(); } }
    patlamaGuncelle(dt);
    if (FR.zincirT > 0) { FR.zincirT -= dt; if (FR.zincirT <= 0) FR.zincirNo = 0; }
    if (FR.kurtarmaT > 0) FR.kurtarmaT -= dt;
    // seviye kartı: oyuncu kutu çizmiyorken ve ortalık durulunca
    if (FR.kartBekliyor > 0 && !M.kutu.aktif && !FR.patlamalar.length && FR.cilginT <= 0 && FR.t - FR.kartSonT >= FA.kartAra && (FR.kartGecikme = (FR.kartGecikme || 0) + dt) > 0.35) { FR.kartGecikme = 0; kartAc(); return; }

    const n = M.simgeler.length;
    // çılgınlık
    if (FR.cilginT > 0) {
      FR.cilginT -= dt;
      const zayif = O.Cekirdek.fps < 42;     // cihaz zorlanıyorsa daha az simge yağsın, oyun akıcı kalsın
      FR.gelisB += dt * (n < FA.cilginEnCok * (zayif ? 0.65 : 1) ? FA.cilginGelis : 0);
      if (FR.cilginT <= 0) cilginBitir();
    } else {
      const hedef = cizgi(FA.hedefSimge, FR.seviye) * Math.min(1, Math.max(0.55, M.W * M.H / 700000));
      FR.gelisB += dt * (n < hedef * 1.35 ? FA.gelis + Math.max(0, hedef - n) * FA.gelisEksik : 0);
    }
    while (FR.gelisB >= 3) {
      FR.gelisB -= aileEkle();
      if (FR.seviye >= 2 && FR.cilginT <= 0 && Math.random() < FA.hediyeBomba) { const h = rastNokta(); FR.ozelDogur('bomba', h.x, h.y); }
      if (FR.cilginT <= 0 && FR.seviye >= FA.onemliBaslar && Math.random() < cizgi(FA.onemliOran, FR.seviye) * 3 && onemliVar() < Math.min(FA.onemliEnCok, 1 + FR.seviye)) {
        const p = rastNokta();
        M.kenardanEkle('yagmur', { tur: 'onemli', hx: p.x, hy: p.y, sure: 0.8 });
      }
    }
    if (kart('yagmur')) { FR.yagmurT -= dt; if (FR.yagmurT <= 0) { FR.yagmurT = 13 - 3 * kart('yagmur') + Y.rast(-1.5, 1.5); const p = rastNokta(); ozelDogur('bomba', p.x, p.y); } }
    if (kart('robot')) {
      FR.robotT += dt;
      if (FR.robotT > 2.6) {
        FR.robotT = 0;
        const l = M.simgeler.filter((s) => s.tur === 'cop' && s.icerde && !s.secili && s.gelisGecikme <= 0);
        const sec = []; for (let i = 0; i < kart('robot') + 1 && l.length; i++) sec.push(l.splice(Math.floor(Math.random() * l.length), 1)[0]);
        sec.forEach((s) => E.halka(s.x, s.y, { r1: 34 * M.olcek, sure: 0.3, renk: '#7df9ff', kalinlik: 3 }));
        gonder(sec, 'robot');
      }
    }
    // mıknatıs: kutunun yakınındaki çöpler kutuya süzülür
    if (kart('miknatis') && M.kutu.aktif) {
      const k = M.kutu, cx = (k.x0 + k.x1) / 2, cy = (k.y0 + k.y1) / 2, R = (110 + 50 * kart('miknatis')) * M.olcek + Math.abs(k.x1 - k.x0) / 2;
      for (const s of M.simgeler) {
        if (s.tur !== 'cop' || s.secili) continue;
        const dx = cx - s.x, dy = cy - s.y, d = Math.hypot(dx, dy);
        if (d < R && d > 8) { s.x += dx / d * 95 * M.olcek * dt; s.y += dy / d * 95 * M.olcek * dt; }
      }
    }
    if (!FR.basladi) { hudYaz(); return; }       // ilk kutuya kadar pil beklesin
    FR.t += dt; FR.temizT += dt;
    const sn = Math.floor(FR.t);
    if (sn !== FR._sn) { FR._sn = sn; gorev('sure', sn); gorev('temiz', Math.floor(FR.temizT)); }
    if (FR.seriT > 0 && FR.cilginT <= 0) { FR.seriT -= dt; if (FR.seriT <= 0) FR.seriN = 0; }
    O.Seri.izle(dt, FR.seriN > 0 ? FR.seriT / (FA.seriSure + kart('seri') * 0.6) : 0);
    if (FR.cilginT <= 0) FR.pil -= dt * FR.tuketimHesapla(FR.t, kart('tasarruf'), O.Kayit.veri.ayarlar.rahatMod);
    // düşük pil uyarısı
    const kritik = FR.pil < FA.kritik;
    if (kritik !== FR.riskli) { FR.riskli = kritik; document.body.classList.toggle('firtina-kritik', kritik); }
    if (kritik) { FR.uyariT -= dt; if (FR.uyariT <= 0) { FR.uyariT = 0.55 + FR.pil / 40; if (O.Ses) O.Ses.pilAz(); } }
    if (FR.pil <= 0) {
      if (M.ucanlar.length || FR.patlamalar.length) FR.pil = 0.01;   // havadaki çöpler son anda kurtarabilir
      else if (FR.yedekVar) {
        FR.yedekVar = false; FR.pil = 50;
        E.yazi(MT.ilkYardim, M.W / 2, M.H * 0.32, { boyut: 32, renk: '#8dffb8', sure: 1.4 }); E.parilt(0.9);
        if (O.Ses) O.Ses.onarildi();
      } else { bitir(); return; }
    }
    if (FR.ipucuNo >= 0) { FR.ipucuT += dt; }
    hudYaz();
  };

  /* ---------- EL BİTTİ ---------- */
  function enleriYaz(k) {
    k.rekor = Math.max(k.rekor, FR.puan); k.enUzun = Math.max(k.enUzun, Math.floor(FR.t)); k.enSeviye = Math.max(k.enSeviye, FR.seviye);
  }
  /* Sekme kapanır ya da arka plana atılırsa: o ana kadarki rekor ve görevler diske yazılsın */
  function acilKaydet() {
    if (!FR.aktif || !FR.basladi || FR.durum === 'son' || kayit() !== FR.kayitRef) return;
    enleriYaz(kayit());
    O.Kayit.hemenKaydet();
  }
  function kaydetEl() {
    const k = kayit();
    if (!k.gorevler.length) gorevleriTamamla();
    const s = { eskiRekor: FR.eskiRekor, yeni: FR.puan > FR.eskiRekor && FR.puan > 0 };
    if (k === FR.kayitRef) { k.oyun++; k.toplam += FR.atilan; enleriYaz(k); }
    else s.yeni = false;                     // el sürerken kayıt sıfırlandı ya da başka kayıt yüklendi
    // biten görevlerin yerine yenisi gelsin; tek elde yapılacakların ilerlemesi sıfırlansın
    s.gorevler = k.gorevler.map((g) => ({ tip: g.tip, kademe: g.kademe, ilerleme: g.ilerleme, bitti: !!g.bitti }));
    const biten = k.gorevler.filter((g) => g.bitti);
    if (biten.length) FR._sonGorev = biten[biten.length - 1].tip;
    k.gorevler = k.gorevler.filter((g) => !g.bitti);
    k.gorevler.forEach((g) => { if (!GOREV[g.tip].birikir) g.ilerleme = 0; });
    gorevleriTamamla();
    O.Kayit.kaydet();
    if (k === FR.kayitRef) O.Basarim.olay('firtinaBitti', { madalya: FR.madalya(FR.puan) });
    return s;
  }

  function bitir() {
    const M = O.Masaustu, E = O.Efekt;
    FR.durum = 'son'; FR.pil = 0; O.Seri.bitir();
    M.girisKilit = true; M.kutu.aktif = false; M.basili = null; M.zamanOlcek = 0.12;
    M.simgeler.forEach((s) => { s.secili = false; });
    document.body.classList.remove('firtina-kritik', 'firtina-cilgin');
    O.Arayuz.afislerTemizle(); ipucuGoster(-1);
    if (O.Ses) { O.Ses.pilBitti(); O.Ses.tempo = 1; O.Ses.davul = 0; }
    E.sars(0.45);
    const sonuc = kaydetEl();
    hudYaz(true);
    FR._sonSayac = setTimeout(() => { FR._sonSayac = null; if (FR.durum === 'son') sonGoster(sonuc); }, 650);
  }
  FR.bitir = bitir;

  const sonTuslar = () => document.querySelector('#ekran-firtinason .bitis-tuslar');
  function sonGoster(s) {
    const U = O.Arayuz, E = O.Efekt, M = O.Masaustu, k = kayit();
    const m = FR.madalya(FR.puan);
    U.$('fsSoz').textContent = Y.sec(MT.bittiSozler);
    const md = U.$('fsMadalya'); md.className = 'fs-madalya m' + m; md.textContent = m < 0 ? '·' : ['3.', '2.', '1.', 'E'][m];
    md.title = m < 0 ? MT.madalyaYok : MT.madalya[m]; md.setAttribute('aria-label', md.title);
    if (!FR.sonSayac) FR.sonSayac = U.yuvarlayici(U.$('fsPuan'), 0);
    FR.sonSayac.ayarla(0, true); FR.sonSayac.ayarla(FR.puan);
    // tek cümle: bir sonraki el için en yakın hedef
    let mesaj;
    if (s.yeni) mesaj = s.eskiRekor > 0 ? Y.doldur(MT.rekorBu, { eski: Y.sayi(s.eskiRekor) }) : MT.ilkRekor;
    else {
      const rk = s.eskiRekor - FR.puan + 1, sonraki = FA.madalya[m + 1], mk = sonraki ? sonraki - FR.puan : Infinity;
      mesaj = mk < rk ? Y.doldur(MT.madalyaKaldi, { ad: MT.madalya[m + 1], sayi: Y.sayi(mk) }) : FR.puan > s.eskiRekor * 0.6 ? Y.doldur(MT.rekoraKaldi, { sayi: Y.sayi(rk) }) : Y.doldur(MT.rekor, { sayi: Y.sayi(s.eskiRekor) });
    }
    const mj = U.$('fsMesaj'); mj.textContent = mesaj; mj.classList.toggle('rekor', !!s.yeni);
    const sr = U.$('fsSatirlar'); sr.textContent = '';
    const dk = Math.floor(FR.t / 60), sn = Math.floor(FR.t % 60);
    [['sure', dk + ':' + String(sn).padStart(2, '0')], ['seviye', FR.seviye], ['cop', Y.sayi(FR.atilan)], ['kutu', FR.enKutu], ['zincir', 'x' + FR.enZincir]].forEach(([a, d]) => {
      const e = el('span', 'fs-satir'); e.appendChild(el('small', '', MT.satir[a])); e.appendChild(el('b', '', String(d))); sr.appendChild(e);
    });
    const gl = U.$('fsGorevler'); gl.textContent = '';
    s.gorevler.forEach((g) => {
      const h = FR.gorevHedef(g.tip, g.kademe), e = el('div', 'fs-gorev' + (g.bitti ? ' bitti' : ''));
      e.appendChild(el('span', 'fs-g-yildiz', g.bitti ? '✓' : '•'));
      const yz = el('span', 'fs-g-yazi'); yz.appendChild(el('span', '', gorevYaz(g.tip, g.kademe)));
      const cb = el('span', 'fs-g-cubuk'), ic = el('i'); ic.style.transform = 'scaleX(' + Math.min(1, g.ilerleme / h).toFixed(3) + ')'; cb.appendChild(ic); yz.appendChild(cb);
      e.appendChild(yz); e.appendChild(el('small', '', g.bitti ? '' : Y.sayi(Math.floor(g.ilerleme)) + ' / ' + Y.sayi(h)));
      gl.appendChild(e);
    });
    const r = FR.rutbe(k.yildiz);
    U.$('fsRutbe').textContent = Y.doldur(MT.rutbeYaz, { ad: FR.rutbeAd(r.no), n: r.kalan });
    const ac = U.$('fsAcilan'); ac.hidden = !FR.rutbeAtladi; ac.textContent = '';
    if (FR.rutbeAtladi) {
      ac.textContent = Y.doldur(MT.rutbeAtla, { ad: FR.rutbeAd(FR.rutbeAtladi) }) + FR.acilanKart.map((id) => ' · ' + Y.doldur(MT.kartAcildi, { ad: MT.kart[id][0] })).join('');
      FR.rutbeAtladi = 0; FR.acilanKart = [];
      if (O.Ses) O.Ses.kilitAcildi();
    }
    // bu elde kazanılan başarımlar (kutlama kartı menüye dönünce çıkar)
    const bs = U.$('fsBasarim'), adlar = FR.yeniBasarim.map((id) => O.BASARIMLAR.find((b) => b.id === id).ad);
    bs.hidden = !adlar.length; bs.textContent = adlar.length ? Y.doldur(MT.basarimYaz, { ad: adlar.join(', ') }) : '';
    // paylaşma: sıfır puanlık elin övünecek yanı yok
    const tl = sonTuslar(), ep = tl.querySelector('.paylas-tus'); if (ep) ep.remove();
    if (O.Paylas && FR.puan > 0) tl.appendChild(O.Paylas.tusYap({ tip: 'f', deger: FR.puan, rekorDegil: !s.yeni }, false));
    FR.sonZaman = performance.now();
    U.ekranGoster('firtinason', { sessiz: true });
    const ic = document.querySelector('.fs-icerik'); if (ic) ic.scrollTop = 0;
    if (s.yeni) {
      E.konfeti(M.W / 2, M.H * 0.5, 140, { yayilma: 3.4 });
      if (O.Ses) O.Ses.yeniRekor();
    } else if (O.Ses) O.Ses.puanKalem(3);
  }

  /* ---------- Gösterge (üst şerit) ve ekranlar ---------- */
  function el(t, c, m) { const e = document.createElement(t); if (c) e.className = c; if (m !== undefined) e.textContent = m; return e; }

  FR.hazirla = function () {
    if (document.getElementById('firtinaHud')) return;
    const hud = el('div', 'f-hud'); hud.id = 'firtinaHud'; hud.setAttribute('aria-hidden', 'true');
    hud.innerHTML = '<div class="f-pil"><svg viewBox="0 0 24 24"><path d="M13.5 2.5L5 13.5h6l-1.5 8L19 10h-6.2z" fill="currentColor"/></svg><span class="f-pil-kap"><i id="fPil"></i><b id="fPilYazi"></b></span></div>' +
      '<div class="f-orta"><b id="fPuan">0</b><small id="fRekor"></small></div>' +
      '<div class="f-sag"><span class="f-seri" id="fSeri"><b id="fCarpan"></b><i><u id="fSeriT"></u></i></span>' +
      '<span class="f-cubuklar"><span class="f-ust"><small id="fSeviye"></small></span><span class="f-cb xp"><i id="fXp"></i></span><span class="f-ust"><small id="fCilginAd"></small></span><span class="f-cb cilgin"><i id="fCilgin"></i></span></span></div>';
    document.body.appendChild(hud);
    const ip = el('div', 'f-ipucu'); ip.id = 'firtinaIpucu'; ip.setAttribute('role', 'status'); document.body.appendChild(ip);

    const kr = el('section', 'ekran pencereli kart-ekran'); kr.id = 'ekran-kart'; kr.setAttribute('aria-hidden', 'true');
    const kk = el('div', 'kart-kutu'); kk.setAttribute('role', 'dialog'); kk.setAttribute('aria-modal', 'true'); kk.setAttribute('aria-labelledby', 'kartBaslik');
    const kb = el('h2', 'kart-baslik'); kb.id = 'kartBaslik'; kk.appendChild(kb);
    kk.appendChild(el('p', 'kart-alt', MT.kartSec));
    const kl = el('div', 'kart-liste'); kl.id = 'kartListe'; kk.appendChild(kl);
    kk.appendChild(el('p', 'kart-tus', MT.kartTus));
    kr.appendChild(kk); document.body.appendChild(kr);

    const sn = el('section', 'ekran pencereli'); sn.id = 'ekran-firtinason'; sn.setAttribute('aria-hidden', 'true');
    sn.innerHTML = '<div class="pencere fs-pencere" role="dialog" aria-modal="true" aria-labelledby="fsBaslik"><div class="pencere-baslik"><svg class="pb-ikon" aria-hidden="true"><use href="#ik-firtina"/></svg><span id="fsBaslik"></span></div>' +
      '<div class="pencere-icerik fs-icerik"><p id="fsSoz" class="pencere-alt"></p><div class="fs-ust"><span id="fsMadalya" role="img"></span><b id="fsPuan" class="fs-puan">0</b></div><p id="fsMesaj" class="fs-mesaj"></p>' +
      '<div id="fsSatirlar" class="fs-satirlar"></div><div id="fsGorevler" class="fs-gorevler"></div><p id="fsRutbe" class="fs-rutbe"></p><p id="fsAcilan" class="fs-acilan" hidden></p><p id="fsBasarim" class="fs-basarim" hidden></p>' +
      '<div class="bitis-tuslar"><button id="fsTekrar" class="tus tus-firtina" data-odak><span></span> <kbd></kbd></button><button id="fsMenu" class="tus"></button></div></div></div>';
    document.body.appendChild(sn);
    const $ = O.Arayuz.$;
    $('fsBaslik').textContent = MT.bitti;
    $('fsTekrar').querySelector('span').textContent = MT.tekrar; $('fsTekrar').querySelector('kbd').textContent = MT.tekrarTus;
    $('fsMenu').textContent = MT.menu;
    $('fCilginAd').textContent = MT.cilgin;
    const hazir = () => performance.now() - (FR.sonZaman || 0) > 350;   // hızlı tıklarken yanlışlıkla basılmasın
    $('fsTekrar').addEventListener('click', () => { if (hazir()) FR.baslat(); });
    $('fsMenu').addEventListener('click', () => { if (hazir()) O.Cekirdek.menuyeDon(); });
    FR.yeniBasarim = [];
    O.Basarim.olaylar.push((id) => { if (FR.aktif) FR.yeniBasarim.push(id); });
    window.addEventListener('pagehide', acilKaydet);
    document.addEventListener('visibilitychange', () => { if (document.hidden) acilKaydet(); });
    const mt = $('menuFirtina'); if (mt) mt.addEventListener('click', () => FR.baslat());
    window.addEventListener('keydown', (e) => {
      if (!FR.aktif || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (FR.durum === 'kart' && ['1', '2', '3'].indexOf(e.key) >= 0) { e.preventDefault(); FR.kartSec(Number(e.key) - 1); }
      else if (FR.durum === 'kart' && (e.key === 'Tab' || e.key.indexOf('Arrow') === 0)) {
        // odak kartların dışına (arkadaki görev çubuğuna) kaçmasın
        const l = [...document.querySelectorAll('#kartListe .f-kart')], geri = e.shiftKey || e.key === 'ArrowLeft' || e.key === 'ArrowUp';
        e.preventDefault();
        l[(l.indexOf(document.activeElement) + (geri ? l.length - 1 : 1) + l.length) % l.length].focus();
      }
      else if (FR.durum === 'son' && O.Arayuz.acikEkran === 'firtinason' && (e.key === ' ' || e.key === 'r' || e.key === 'R')) {
        if (document.activeElement && document.activeElement.id === 'fsMenu' && e.key === ' ') return;   // Menü düğmesi seçiliyken Boşluk menüye götürsün
        e.preventDefault(); FR.baslat();
      }
    });
  };

  FR.menuYaz = function () {
    const e = document.getElementById('menuFirtinaAlt'), k = O.Kayit.veri && O.Kayit.veri.firtina;
    if (!e || !k) return;
    e.textContent = k.rekor > 0 ? Y.doldur(O.METIN.menuFirtinaRekor, { rekor: Y.sayi(k.rekor), rutbe: FR.rutbeAd(FR.rutbe(k.yildiz).no) }) : O.METIN.menuFirtinaAciklama;
  };

  let H = null;
  function hudKur() {
    const $ = O.Arayuz.$;
    if (!H) H = { pil: $('fPil'), pilY: $('fPilYazi'), rekor: $('fRekor'), seri: $('fSeri'), carpan: $('fCarpan'), seriT: $('fSeriT'), sev: $('fSeviye'), xp: $('fXp'), cil: $('fCilgin'), puan: O.Arayuz.yuvarlayici($('fPuan'), 0) };
    H.puan.ayarla(0, true); H.puan.hiz = 14; H._p = 0; H._c = 0; H._s = 0; H._pil = -1;
    const k = kayit();
    H.rekor.textContent = k.rekor > 0 ? Y.doldur(MT.rekor, { sayi: Y.sayi(k.rekor) }) : '';
  }
  const olcekX = (e, v) => { e.style.transform = 'scaleX(' + Y.sinirla(v, 0, 1).toFixed(3) + ')'; };
  function hudYaz(zorla) {
    if (!H) return;
    if (FR.puan !== H._p) { H._p = FR.puan; H.puan.ayarla(FR.puan); }
    olcekX(H.pil, FR.pil / 100);
    const p = Math.max(0, Math.ceil(FR.pil));
    if (p !== H._pil || zorla) { H._pil = p; H.pilY.textContent = '%' + p; H.pil.style.background = FR.cilginT > 0 ? '' : p < FA.kritik ? '#ff3b5c' : p < 50 ? '#ffb02e' : '#2fd37a'; }
    if (hudPop) { hudPop = false; O.Arayuz.pop(H.pilY); }
    const c = seriCarpan();
    if (c !== H._c || zorla) { if (c > H._c && c > 1) O.Arayuz.pop(H.carpan, 'pop-buyuk'); H._c = c; H.carpan.textContent = 'x' + c; H.seri.classList.toggle('var', c > 1); H.seri.style.setProperty('--isi', Math.min(1, (c - 1) / 4)); }
    olcekX(H.seriT, FR.seriT / (FA.seriSure + kart('seri') * 0.6));
    if (FR.seviye !== H._s || zorla) { H._s = FR.seviye; H.sev.textContent = Y.doldur(MT.seviye, { n: FR.seviye }); }
    olcekX(H.xp, FR.xp / FR.xpGerek());
    olcekX(H.cil, FR.cilginT > 0 ? FR.cilginT / FR.cilginSure : FR.cilginBar / cilginGerek());
  }

  /* İlk ellerde kısa ipuçları: oyuncu yapınca sıradaki gelir */
  function ipucuGoster(no) {
    const e = O.Arayuz.$('firtinaIpucu');
    if (!e) return;
    const v = no >= 0 && no < MT.ipucu.length;
    e.classList.toggle('acik', v);
    if (v) e.textContent = MT.ipucu[no];
  }
  function ipucuIlerle(yapilan) {
    if (FR.ipucuNo < 0 || yapilan !== FR.ipucuNo) return;
    FR.ipucuNo++; FR.ipucuT = 0;
    const no = FR.ipucuNo;
    ipucuGoster(-1);
    if (no >= MT.ipucu.length) { FR.ipucuNo = -1; return; }
    FR.bekleyen.push({ t: 1.2, f: () => { if (FR.ipucuNo === no) ipucuGoster(no); } });
    if (no === 3) FR.bekleyen.push({ t: 9, f: () => { if (FR.ipucuNo === 3) { FR.ipucuNo = -1; ipucuGoster(-1); } } });
  }

  /* ---------- Çizim ---------- */
  FR.cizSimgeUstu = function (c) {
    if (!FR.aktif) return;
    O.Seri.ciz(c);
    const M = O.Masaustu, az = O.Efekt.azaltilmis(), ik = O.Simgeler.olculer().ik;
    c.save();
    for (const s of M.simgeler) {
      if ((s.tur !== 'bomba' && s.tur !== 'simsek') || s.gelisGecikme > 0) continue;
      // yavaş nabız: "beni at!"
      const k = az ? 0.6 : 0.5 + 0.5 * Math.sin(M.zaman * 5 + s.faz);
      c.globalAlpha = 0.45 + 0.4 * k; c.lineWidth = 3; c.strokeStyle = s.tur === 'bomba' ? '#ffb347' : '#cdb8ff';
      c.beginPath(); c.arc(s.x, s.y, ik * (0.72 + 0.07 * k), 0, Math.PI * 2); c.stroke();
      if (s.secili && s.tur === 'bomba') { // seçiliyken patlama alanını göster
        c.globalAlpha = 0.16; c.fillStyle = '#ffb347';
        c.beginPath(); c.arc(s.x, s.y, FA.bombaYaricap * M.olcek * (1 + 0.25 * kart('bombaci')), 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  };
  // Dört kenara içe doğru sönen renk şeridi. Ekranın ortası hiç boyanmaz: zayıf cihazlarda tam ekran boyama yavaş
  function kenar(c, W, Hh, ic, dis) {
    const k = Math.min(110, Math.min(W, Hh) * 0.16);
    const serit = (x0, y0, x1, y1, x, y, w, h) => {
      const g = c.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, dis); g.addColorStop(1, ic); c.fillStyle = g; c.fillRect(x, y, w, h);
    };
    serit(0, 0, k, 0, 0, 0, k, Hh); serit(W, 0, W - k, 0, W - k, 0, k, Hh);
    serit(0, 0, 0, k, 0, 0, W, k); serit(0, Hh, 0, Hh - k, 0, Hh - k, W, k);
  }
  FR.cizEkran = function (c, W) {
    const M = O.Masaustu, az = O.Efekt.azaltilmis();
    if (FR.durum === 'son') { c.save(); c.globalAlpha = 0.45; c.fillStyle = '#05030f'; c.fillRect(0, 0, W, M.H + 60); c.restore(); return; }
    if (FR.cilginT > 0) {
      // gökkuşağı kenar: renk yavaşça döner (yanıp sönmez)
      const h = (M.zaman * 60) % 360, a = Math.min(1, FR.cilginT) * (az ? 0.25 : 0.42);
      kenar(c, W, M.H, 'hsla(' + h + ',100%,60%,0)', 'hsla(' + h + ',100%,60%,' + a + ')');
    } else if (FR.riskli) {
      const n = az ? 0.6 : 0.5 + 0.5 * Math.sin(FR.t * 6);
      kenar(c, W, M.H, 'rgba(255,40,60,0)', 'rgba(255,40,60,' + (0.16 + 0.24 * n * (1 - FR.pil / FA.kritik)).toFixed(3) + ')');
    }
  };
})();
