/* Masaüstü Kaosu – küçük yardımcı fonksiyonlar (rastgele sayı, yumuşak geçiş, sayı biçimi, güvenli kayıt) */
(function () {
  'use strict';
  const O = window.Oyun = window.Oyun || {};
  const Y = O.Y = {};

  Y.rast = (a, b) => a + Math.random() * (b - a);
  Y.rastTam = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  Y.sec = (dizi) => dizi[(Math.random() * dizi.length) | 0];
  /* Torbadan çeker: bütün sözler bir kez çıkmadan hiçbiri tekrar etmez, torba yenilenince de aynı söz üst üste gelmez. */
  const torbalar = new WeakMap();
  Y.torba = (dizi) => {
    if (!Array.isArray(dizi)) return dizi;
    let t = torbalar.get(dizi);
    if (!t) torbalar.set(dizi, t = { kalan: [], son: null });
    if (!t.kalan.length) {
      t.kalan = dizi.slice();
      if (dizi.length > 1) t.kalan = t.kalan.filter((s) => s !== t.son);
    }
    t.son = t.kalan.splice((Math.random() * t.kalan.length) | 0, 1)[0];
    return t.son;
  };
  Y.sinirla = (v, a, b) => (v < a ? a : v > b ? b : v);
  Y.lerp = (a, b, t) => a + (b - a) * t;
  Y.isaret = () => (Math.random() < 0.5 ? -1 : 1);

  /* Yumuşak geçişler (easing): hiçbir hareket düz hızla başlayıp bitmesin */
  Y.e = {
    dogrusal: (t) => t,
    icKare: (t) => t * t,
    disKare: (t) => t * (2 - t),
    icDisKare: (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
    icKub: (t) => t * t * t,
    disKub: (t) => { t -= 1; return t * t * t + 1; },
    icDisKub: (t) => (t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1),
    disDort: (t) => { t -= 1; return 1 - t * t * t * t; },
    icDisSin: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    yumusakAdim: (t) => t * t * (3 - 2 * t),
    disGeri: (t, s) => { s = s === undefined ? 1.70158 : s; t -= 1; return t * t * ((s + 1) * t + s) + 1; },
    disElastik: (t) => {
      if (t <= 0) return 0; if (t >= 1) return 1;
      return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1;
    },
    disSicra: (t) => {
      const n = 7.5625, d = 2.75;
      if (t < 1 / d) return n * t * t;
      if (t < 2 / d) { t -= 1.5 / d; return n * t * t + 0.75; }
      if (t < 2.5 / d) { t -= 2.25 / d; return n * t * t + 0.9375; }
      t -= 2.625 / d; return n * t * t + 0.984375;
    },
  };

  /* Yay (spring): değer hedefe yaylanarak gider. o = {d: değer, h: hız} */
  Y.yay = (o, hedef, sertlik, sonum, dt) => {
    const kuvvet = (hedef - o.d) * sertlik - o.h * sonum;
    o.h += kuvvet * dt;
    o.d += o.h * dt;
  };

  /* Türkçe sayı biçimi: 1234567 -> "1.234.567" */
  Y.sayi = (n) => {
    n = Math.round(n);
    const eksi = n < 0; n = Math.abs(n);
    const s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return eksi ? '-' + s : s;
  };

  /* Süre biçimi: saniye -> "12,4 sn" ya da "2:05,3" */
  Y.sure = (sn) => {
    if (!isFinite(sn)) return '—';
    if (sn < 60) return sn.toFixed(1).replace('.', ',') + ' sn';
    const dk = Math.floor(sn / 60);
    const kalan = sn - dk * 60;
    const k = kalan.toFixed(1).replace('.', ',');
    return dk + ':' + (kalan < 10 ? '0' : '') + k;
  };

  /* Metin şablonu: "{sayi} klasör" + {sayi: 5} -> "5 klasör" */
  Y.doldur = (sablon, veri) => String(sablon).replace(/\{(\w+)\}/g, (m, k) => (veri && k in veri ? veri[k] : m));

  /* MIDI nota numarasını frekansa çevir */
  Y.notaFrek = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* Güvenli tarayıcı kaydı: localStorage hata verirse oyun çökmez */
  Y.Depo = {
    calisiyor: (function () {
      try {
        const k = '__mk_deneme__';
        window.localStorage.setItem(k, '1');
        window.localStorage.removeItem(k);
        return true;
      } catch (e) { return false; }
    })(),
    oku(anahtar) {
      try { return window.localStorage.getItem(anahtar); } catch (e) { return null; }
    },
    yaz(anahtar, deger) {
      try { window.localStorage.setItem(anahtar, deger); return true; } catch (e) { return false; }
    },
    sil(anahtar) {
      try { window.localStorage.removeItem(anahtar); } catch (e) { /* sessizce geç */ }
    },
  };

  /* Yuvarlak köşeli dikdörtgen yolu */
  Y.yuvarlakDik = (c, x, y, w, h, r) => {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  };

  /* Basit, tekrarlanabilir rastgele sayı üretici (aynı tohum = aynı sonuç) */
  Y.tohumlu = (tohum) => {
    let s = tohum >>> 0 || 1;
    return () => {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  };

  /* Yazıyı HTML olarak değil düz metin olarak koy (güvenlik) */
  Y.metinKoy = (el, metin) => { if (el) el.textContent = metin; };
})();
