/* Masaüstü Kaosu – dosya adı havuzu ve dosya içeriği üretici.
   Veri: data/dosyalar/*.js dosyaları Oyun.DOSYA_KONULARI listesine konu ekler.
   Her konu birkaç ekle ("", " (2)", " - Kopya", "_son", "_eski") çoğaltılır: ~1200 konu → binlerce ayrı dosya adı.
   Adlar "karışık torba" ile çekilir: torba bitmeden aynı ad ikinci kez gelmez. */
(function (O) {
  'use strict';
  const D = O.Dosya = {};

  const EKLER = ['', ' (2)', ' - Kopya', '_son', '_eski'];
  const EN_UZUN = 40;     // etiket taşmasın diye en uzun dosya adı
  let havuz = null;       // [{ ad, konu, ek }]
  let harita = null;      // ad → giriş
  let torba = [];

  /* Küçük, hızlı, tohumlu rastgele sayı üretici (aynı ad → hep aynı içerik) */
  function karma(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function rnd(tohum) {
    let a = tohum >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function karistir(dizi, r) {
    const d = dizi.slice();
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = d[i]; d[i] = d[j]; d[j] = t; }
    return d;
  }
  D.karma = karma; D.rnd = rnd; D.karistir = karistir;

  function uzantiBul(k) {
    switch (k.tur) {
      case 'belge': return '.docx';
      case 'yazi': return '.txt';
      case 'resim': return k.uzanti === 'png' ? '.png' : '.jpg';
      case 'sunum': return '.pptx';
      case 'tablo': return '.xlsx';
      case 'muzik': return '.mp3';
      case 'video': return '.mp4';
      case 'arsiv': return '.zip';
      case 'program': return '.exe';
      default: return '';       // klasör
    }
  }

  function kur() {
    if (havuz) return;
    havuz = []; harita = new Map();
    const konular = O.DOSYA_KONULARI || [];
    for (const k of konular) {
      if (!k || !k.ad) continue;
      const uz = uzantiBul(k);
      for (let e = 0; e < EKLER.length; e++) {
        const ad = k.ad + EKLER[e] + uz;
        if (ad.length > EN_UZUN || harita.has(ad)) continue;
        const g = { ad, konu: k, ek: e };
        harita.set(ad, g); havuz.push(g);
      }
    }
  }
  D.kur = kur;

  /* Klasör içindeki resim adları: DOSYA_RESIM_ES tablosundan uygun resmi bulur. Karşılığı yoksa null. */
  let resimEs = null;
  function resimBul(ad) {
    kur();
    if (!resimEs) {
      resimEs = new Map();
      const havuzda = new Map((O.DOSYA_KONULARI || []).filter((k) => k.tur === 'resim').map((k) => [k.ad, k]));
      const es = O.DOSYA_RESIM_ES || {};
      for (const sol of Object.keys(es)) {
        const [kaynak, hal] = sol.split('#');
        const k = havuzda.get(kaynak) || { tur: 'resim', cizim: kaynak };
        for (const a of es[sol].split('|')) resimEs.set(a, hal ? Object.assign({}, k, { hal }) : k);
      }
    }
    if (resimEs.has(ad)) return resimEs.get(ad);
    // tablodaki ya da havuzdaki adın kopyası / eskisi: "manzara (3).jpg" → "manzara.jpg"
    const m = ad.match(/^(.*?)(?: \(\d+\)| - Kopya|_son|_eski)?\.(?:jpe?g|png)$/i);
    if (!m) return null;
    for (const uz of ['.jpg', '.png']) {
      const h = harita.get(m[1] + uz);
      if (h && h.konu.tur === 'resim') return h.konu;
      if (resimEs.has(m[1] + uz)) return resimEs.get(m[1] + uz);
      const oz = (O.DOSYA_OZEL || {})[m[1] + uz];
      if (oz && oz.tur === 'resim') return oz;
    }
    return null;
  }
  D.resimBul = resimBul;
  /* Resmi olmayan resim adını klasörde gösterme */
  const gosterilir = (ad) => !/\.(jpe?g|png)$/i.test(ad) || !!(O.DOSYA_OZEL || {})[ad] || harita.has(ad) || !!resimBul(ad);
  D.boyut = () => { kur(); return havuz.length; };
  D.tumAdlar = () => { kur(); return havuz.map((g) => g.ad); };
  D.konuSayisi = () => (O.DOSYA_KONULARI || []).length;

  /* Yeni dosya adı: torbadan, tekrarsız */
  D.adSec = function () {
    kur();
    if (!havuz.length) {       // veri dosyaları yüklenemediyse eski küçük havuz (yedek)
      const eski = O.METIN.dosyaAdlari;
      return eski[Math.floor(Math.random() * eski.length)];
    }
    if (!torba.length) {
      const idx = new Array(havuz.length);
      for (let i = 0; i < idx.length; i++) idx[i] = i;
      torba = karistir(idx, Math.random);
    }
    return havuz[torba.pop()].ad;
  };
  D.torbayiSifirla = () => { torba = []; };
  /* Belirli türden rastgele bir ad (galeri ve denemeler için) */
  const turHavuzu = {};
  D.rastAd = function (tip) {
    kur();
    const uygun = turHavuzu[tip] || (turHavuzu[tip] = havuz.filter((g) => O.Simgeler.tipBul(g.ad) === tip));
    return uygun.length ? uygun[Math.floor(Math.random() * uygun.length)].ad : D.adSec();
  };

  /* ---------- İçerik ---------- */
  function azalt(dizi, r, enAz, kac) {
    const d = dizi.slice();
    for (let i = 0; i < kac && d.length > enAz; i++) d.splice(Math.floor(r() * d.length), 1);
    return d;
  }

  /* "Resimler", "Müzik" gibi klasörler: havuzdan o türde 9 dosya; oturum boyunca aynı kalır */
  const karisik = {};
  function karisikAdlar(klasor, tip) {
    if (!karisik[klasor]) {
      const s = new Set();
      for (let i = 0; i < 40 && s.size < 9; i++) s.add(D.rastAd(tip));
      karisik[klasor] = [...s];
    }
    return karisik[klasor];
  }
  /* "Masaüstü" klasörü: şu an masaüstünde gerçekten ne varsa o */
  function canliAdlar() {
    const sabit = O.METIN.masaSabit.map((x) => x[0]).slice(0, 2);
    return ((O.Masaustu && O.Masaustu.simgeler) || []).filter((s) => !s.tur && sabit.indexOf(s.ad) < 0).map((s) => s.ad).slice(0, 48);
  }

  /* Bir dosya adının içeriğini üret. Havuzda yoksa (önemli dosya, eski kayıt…) uzantıdan türe bakıp uygun bir konu seçer. */
  D.icerik = function (ad, tip) {
    kur();
    let g = (O.DOSYA_OZEL || {})[ad] ? null : harita.get(ad);   // özel adlar havuzdakinden önce gelir
    const r = rnd(karma(ad));
    if (!g) {
      const turEsle = { belge: 'belge', metin: 'yazi', resim: 'resim', video: 'video', muzik: 'muzik', program: 'program', arsiv: 'arsiv', sunum: 'sunum', tablo: 'tablo', klasor: 'klasor', virus: 'program' };
      const tur = turEsle[tip] || 'yazi';
      // 1) önemli dosya / günlük / virüs adları: ada özel içerik  2) diğerleri: adından türetilen mini içerik (rastgele konu seçilmez)
      const ozel = (O.DOSYA_OZEL || {})[ad];
      const es = tur === 'resim' && !ozel ? resimBul(ad) : null;
      if (ozel || es) g = { konu: ozel || es, ek: 0 };
      else {
        const sab = (O.DOSYA_SABLON || {})[tur];
        if (!sab || !sab.length) return { tur: 'yok', ad };
        const govde = ad.replace(/\.[a-z0-9]{1,5}$/i, '').replace(/[_]+/g, ' ');
        const doldur = (x) => typeof x === 'string' ? x.split('{ad}').join(govde) : Array.isArray(x) ? x.map(doldur) : x && typeof x === 'object' ? Object.keys(x).reduce((a, n) => { a[n] = doldur(x[n]); return a; }, {}) : x;
        g = { konu: Object.assign({ tur }, doldur(sab[Math.floor(r() * sab.length)])), ek: 0 };
      }
    }
    const k = g.konu;
    const o = { tur: k.tur, ad, ek: g.ek, tohum: karma(ad), konu: k };
    switch (k.tur) {
      case 'belge': o.baslik = k.baslik; o.cumleler = azalt(k.cumleler, r, 6, g.ek % 3); break;
      case 'yazi': o.baslik = k.baslik; o.satirlar = azalt(k.satirlar, r, 5, g.ek % 3); break;
      case 'resim': o.foto = k.foto; o.cizim = k.cizim; o.hal = k.hal; break;
      case 'sunum': o.baslik = k.baslik; o.slaytlar = k.slaytlar; break;
      case 'tablo': o.baslik = k.baslik; o.kolonlar = k.kolonlar; o.satirlar = k.satirlar; break;
      case 'muzik': o.sarki = k.sarki; o.sanatci = k.sanatci; o.album = k.album; o.sure = k.sure; o.sozler = k.sozler; break;
      case 'video': o.baslik = k.baslik; o.sure = k.sure; o.ozet = k.ozet; o.film = k.film || k.ad; break;
      case 'klasor':
        o.icindekiler = k.sabit ? k.icindekiler.filter(gosterilir) : karistir(azalt(k.icindekiler.filter(gosterilir), r, 5, g.ek % 2), r);
        o.suruculer = k.suruculer;
        if (k.karisik) o.icindekiler = o.icindekiler.concat(karisikAdlar(ad, k.karisik));
        if (k.canli) { const l = canliAdlar(); if (l.length) o.icindekiler = l; }
        break;
      case 'arsiv': o.icindekiler = azalt(k.icindekiler.filter(gosterilir), r, 4, g.ek % 2); o.not = k.not; break;
      case 'program': o.baslik = k.baslik; o.mesaj = k.mesaj; break;
      default: break;
    }
    return o;
  };
})(window.Oyun);
