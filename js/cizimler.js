/* =====================================================================
   Masaüstü Kaosu – ÇİZİMLER (.png resimlerin içi)
   Her resim yalnız canvas ile çizilir; tasarım boyutu 640x400'dür.
   Üç tür vardır:
     (a) Paint'te fareyle çizilmiş çocuk resimleri: titrek tek kalınlıkta
         çizgi, boya kovasının bıraktığı beyaz boşluklar, sprey, elle yazı
     (b) ekran görüntüleri: ad neyse o ekran
     (c) özenli sahneler: ışık, gölge, gürültü, derinlik
   Kullanım: Oyun.Cizimler.ciz(ad, ctx, W, H, tohum) → çizdiyse true
             Oyun.Cizimler.adlar → çizilebilen adların listesi
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun = window.Oyun || {};
  const GW = 640, GH = 400, PI = Math.PI, TAU = PI * 2;
  const F = '"Segoe UI", "Noto Sans", system-ui, -apple-system, Roboto, Arial, sans-serif';
  const TANIM = {};      // ad → { f: çizen işlev, z: kenar boşluğu rengi, kapla: taşırarak doldur }
  let c = null;          // o an çizilen tuval bağlamı
  let r = Math.random;   // o an kullanılan tohumlu rastgele

  /* ---------- ortak yardımcılar ---------- */
  function tohumla(n) {
    let a = (n >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const ar = (a, b) => a + (b - a) * r();
  function resim(ad, z, f, kapla) { TANIM[ad] = { f: f, z: z, kapla: !!kapla }; }
  function kut(x, y, w, h, renk) { c.fillStyle = renk; c.fillRect(x, y, w, h); }
  function daire(x, y, q, renk) { c.fillStyle = renk; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); }

  /* ---------- (a) PAINT ARAÇLARI ----------
     Noktalar [x,y, x,y, …] diye verilir; D düz kenar, E eğri, T yuvarlak.
     Üçü de fare titremesi eklenmiş nokta dizisi döndürür. */
  const SIYAH = '#141414';
  let KAL = 4;           // o resmin kalem kalınlığı (Paint'te kimse değiştirmez)
  let TIT = 1;           // titreme çarpanı
  function titret(p, kapali) {
    const f1 = ar(0, 9), f2 = ar(0, 9), f3 = ar(0, 9), s = [];
    let yol = 0;
    for (let i = 0; i < p.length; i++) {
      if (i) yol += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      const g = TIT * (kapali ? 1 : Math.min(1, 0.35 + i / 4));
      s.push([p[i][0] + g * (1.5 * Math.sin(yol / 13 + f1) + 0.9 * Math.sin(yol / 5.1 + f2) + ar(-0.35, 0.35)),
              p[i][1] + g * (1.5 * Math.sin(yol / 11 + f3) + 0.9 * Math.sin(yol / 4.7 + f1) + ar(-0.35, 0.35))]);
    }
    s.kapali = kapali;
    return s;
  }
  function D(n, kapali) {
    const p = [], m = n.length / 2, son = kapali ? m : m - 1;
    for (let i = 0; i < son; i++) {
      const j = (i + 1) % m, x = n[i * 2], y = n[i * 2 + 1], dx = n[j * 2] - x, dy = n[j * 2 + 1] - y;
      const k = Math.max(1, Math.round(Math.hypot(dx, dy) / 7));
      for (let t = 0; t < k; t++) p.push([x + dx * t / k, y + dy * t / k]);
    }
    if (!kapali) p.push([n[m * 2 - 2], n[m * 2 - 1]]);
    return titret(p, kapali);
  }
  function E(n, kapali) {
    const p = [], m = n.length / 2, al = i => kapali ? (i + m) % m : Math.max(0, Math.min(m - 1, i));
    for (let i = 0; i < (kapali ? m : m - 1); i++) {
      const a = al(i - 1) * 2, b = al(i) * 2, d = al(i + 1) * 2, e = al(i + 2) * 2;
      const k = Math.max(2, Math.round(Math.hypot(n[d] - n[b], n[d + 1] - n[b + 1]) / 7));
      for (let q = 0; q < k; q++) {
        const t = q / k, t2 = t * t, t3 = t2 * t, v = [];
        for (let w = 0; w < 2; w++) {
          v.push(0.5 * (2 * n[b + w] + (n[d + w] - n[a + w]) * t + (2 * n[a + w] - 5 * n[b + w] + 4 * n[d + w] - n[e + w]) * t2 +
            (3 * n[b + w] - n[a + w] - 3 * n[d + w] + n[e + w]) * t3));
        }
        p.push(v);
      }
    }
    if (!kapali) p.push([n[m * 2 - 2], n[m * 2 - 1]]);
    return titret(p, kapali);
  }
  function T(x, y, rx, ry) {
    const n = [], b = ar(0, TAU);
    ry = ry || rx;
    for (let i = 0; i < 9; i++) {
      const a = b + i / 9 * TAU, k = 1 + ar(-0.045, 0.045);
      n.push(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
    }
    return E(n, true);
  }
  function yol(p) {
    c.beginPath();
    p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]));
    if (p.kapali) c.closePath();
  }
  function cek(p, renk, kalin) {
    c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = renk || SIYAH; c.lineWidth = kalin || KAL;
    yol(p); c.stroke();
  }
  /* Boya kovası: rengi doldurur, çizginin dibinde yer yer beyaz boşluk bırakır, sonra çizgiyi çeker.
     hale: koyu zeminde şeklin dışına da beyaz kenar bırakır (kova oraya da girememiş) */
  function kova(p, dolgu, renk, kalin, hale) {
    const k = kalin || KAL;
    c.lineJoin = c.lineCap = 'round';
    if (hale) { c.strokeStyle = '#fff'; c.lineWidth = k + 5; yol(p); c.stroke(); }
    if (dolgu) {
      c.save(); yol(p); c.fillStyle = dolgu; c.fill(); c.clip();
      if (dolgu !== '#fff') {
        c.strokeStyle = '#fff'; c.lineWidth = k + 3.4;
        c.setLineDash([ar(14, 40), ar(12, 30), ar(5, 16), ar(20, 60)]); c.lineDashOffset = ar(0, 90);
        yol(p); c.stroke(); c.setLineDash([]);
        // köşelerde kovanın giremediği minik boşluklar
        c.fillStyle = '#fff';
        for (let i = 0; i < 3; i++) {
          const q = p[Math.floor(r() * p.length)];
          c.beginPath(); c.ellipse(q[0], q[1], ar(3, 6.5), ar(2.5, 5), ar(0, 3), 0, TAU); c.fill();
        }
      }
      c.restore();
    }
    cek(p, renk, k);
  }
  const ciz2 = (x1, y1, x2, y2, renk, kalin) => cek(D([x1, y1, x2, y2]), renk, kalin);
  const nokta = (x, y, q, renk) => { c.fillStyle = renk || SIYAH; const s = T(x, y, q, q); yol(s); c.fill(); };
  function sprey(x, y, q, renk, n) {
    c.fillStyle = renk;
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = q * Math.sqrt(r()) * (0.35 + 0.65 * r());
      c.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.6, 1.6);
    }
  }
  function spreyYol(p, q, renk, yog) { for (let i = 0; i < p.length; i += 2) sprey(p[i][0], p[i][1], q, renk, yog || 14); }
  function karala(x, y, w, h, renk, kalin, ara) { // kovayı bulamayınca kalemle karalama
    const n = []; let s = 0;
    for (let i = 0; i <= w; i += ara || 8) { n.push(x + i, s % 2 ? y : y + h); s++; }
    cek(D(n), renk, kalin);
  }
  /* Fareyle yazılmış harfler: 4x6 ızgarada çizgiler ("a" = -1, "b" = -2; ~ eğri demek) */
  const HARF = {
    A: '06 20 46|14 34', B: '00 06|00 30 41 32 03|03 33 45 36 06', C: '~41 20 02 04 26 45', D: '00 06|~00 30 43 36 06',
    E: '40 00 06 46|03 33', F: '40 00 06|03 33', G: '~41 20 02 04 26 45 43|43 23', H: '00 06|40 46|03 43', I: '20 26',
    J: '~40 44 26 05', K: '00 06|40 03 46', L: '00 06 46', M: '06 00 23 40 46', N: '06 00 46 40', O: '~20 02 04 26 44 42 20',
    P: '06 00|~00 30 42 33 03', R: '06 00|~00 30 42 33 03|13 46', S: '~41 20 01 23 45 26 05', T: '00 40|20 26',
    U: '~00 04 26 44 40', V: '00 26 40', Y: '00 23 40|23 26', Z: '00 40 06 46', X: '00 46|40 06', W: '00 16 23 36 40', Q: '~20 02 04 26 44 42 20|24 46',
    0: '~20 02 04 26 44 42 20', 1: '11 20 26', 2: '~01 20 41 23 06|06 46', 3: '~00 30 41 23 44 26 05', 4: '30 04 44|30 36',
    5: '40 00 02|~02 32 44 26 05', 6: '~40 12 04 26 44 33 04', 7: '00 40 16', 8: '~20 01 23 45 26 05 23 41 20', 9: '~43 13 01 20 41 44 26',
    '!': '20 24|26 26', '?': '~01 20 41 23 24|26 26', '.': '16 16', ',': '25 17', '-': '13 33', "'": '20 21', '+': '13 33|22 24', ':': '22 22|25 25', '/': '40 06', '=': '02 42|04 44', '%': '40 06|01 01|45 45'
  };
  HARF['Ç'] = HARF.C + '|26 27 17'; HARF['Ş'] = HARF.S + '|26 27 17'; HARF['Ğ'] = HARF.G + '|~1b 2a 3b';
  HARF['İ'] = HARF.I + '|2b 2b'; HARF['Ö'] = HARF.O + '|1b 1b|3b 3b'; HARF['Ü'] = HARF.U + '|1b 1b|3b 3b';
  function yaz(m, x, y, h, renk, kalin) { // y: harfin üstü, h: boy
    const s = TIT; TIT = Math.min(s, h / 34);
    for (const k of m) {
      if (k === ' ') { x += h * 0.45; continue; }
      const dar = 'Iİ1!.,\':'.indexOf(k) >= 0, b = h * ar(0.9, 1.1), e = b * 0.6, yy = y + ar(-0.05, 0.05) * h, eg = ar(-0.05, 0.05);
      (HARF[k] || '').split('|').forEach(par => {
        const n = [];
        par.replace('~', '').split(' ').forEach(q => {
          const py = q[1] === 'a' ? -1 : q[1] === 'b' ? -1.6 : +q[1], px = (+q[0] - (dar ? 1.3 : 0)) / 4 * e;
          n.push(x + px - py * eg * b * 0.3, yy + py / 6 * b);
        });
        if (n.length === 4 && n[0] === n[2]) n[2] += 0.5;
        cek(par[0] === '~' ? E(n) : D(n), renk, kalin || Math.max(2, h / 9));
      });
      x += (dar ? 0.36 : 0.82) * h;
    }
    TIT = s;
    return x;
  }
  function beyaz(renk) { kut(0, 0, GW, GH, renk || '#fff'); KAL = 4; TIT = 1; }
  const goz = (x, y, q, bx, by) => { kova(T(x, y, q), '#fff'); nokta(x + (bx || 0), y + (by || 0), q * 0.38); };
  function yildiz(x, y, q, dolgu, hale) { const n = [], b = ar(-0.3, 0.3); for (let i = 0; i < 10; i++) { const a = b - PI / 2 + i * PI / 5, d = i % 2 ? q * 0.45 : q * ar(0.9, 1.15); n.push(x + Math.cos(a) * d, y + Math.sin(a) * d); } kova(D(n, true), dolgu, null, 3, hale); }
  function cicek(x, y, h, renk) { ciz2(x, y, x + ar(-3, 3), y - h, '#22b14c', 3); for (let i = 0; i < 5; i++) nokta(x + Math.cos(i * 1.257) * 6, y - h + Math.sin(i * 1.257) * 6, 4.5, renk); nokta(x, y - h, 3.5, '#ffc90e'); }
  function gunes(x, y, q) { kova(T(x, y, q), '#fff200', '#ff7f27'); for (let i = 0; i < 11; i++) { const a = i * TAU / 11, u = q * ar(1.45, 1.9); ciz2(x + Math.cos(a) * q * 1.2, y + Math.sin(a) * q * 1.2, x + Math.cos(a) * u, y + Math.sin(a) * u, '#ff7f27'); } }
  function bulut(x, y, s, dolgu) { kova(E([x - 40 * s, y + 10 * s, x - 34 * s, y - 8 * s, x - 14 * s, y - 10 * s, x, y - 24 * s, x + 18 * s, y - 10 * s, x + 38 * s, y - 8 * s, x + 40 * s, y + 10 * s, x, y + 13 * s], true), dolgu || '#99d9ea', '#00a2e8', 3); }
  function cop(x, y, h, o) { // çöp adam: o = {renk, sac, etek, kol:[solx,soly,sağx,sağy], yuz}
    o = o || {}; const q = h * 0.17, k = o.kol || [-0.3, 0.42, 0.3, 0.42], rn = o.renk || SIYAH;
    ciz2(x, y - h + q * 2, x, y - h * 0.32, rn);
    if (o.etek) kova(D([x, y - h * 0.62, x - h * 0.2, y - h * 0.25, x + h * 0.2, y - h * 0.25], true), o.etek);
    ciz2(x, y - h * 0.3, x - h * 0.13, y, rn); ciz2(x, y - h * 0.3, x + h * 0.14, y, rn);
    ciz2(x, y - h * 0.56, x + k[0] * h, y - k[1] * h, rn); ciz2(x, y - h * 0.56, x + k[2] * h, y - k[3] * h, rn);
    kova(T(x, y - h + q, q), '#ffe2c4');
    if (o.sac) for (let i = -3; i <= 3; i++) ciz2(x + i * q * 0.3, y - h + q * 0.25, x + i * q * (o.uzun ? 0.46 : 0.4), y - h + (o.uzun ? q * 1.5 * Math.abs(i) / 3 : -q * 0.35), o.sac, 3);
    nokta(x - q * 0.36, y - h + q * 0.85, 2.3); nokta(x + q * 0.36, y - h + q * 0.85, 2.3);
    if (o.yuz === 'o') nokta(x, y - h + q * 1.45, q * 0.24, '#880015');
    else cek(E([x - q * 0.45, y - h + q * (o.yuz === 'uzgun' ? 1.6 : 1.25), x, y - h + q * (o.yuz === 'uzgun' ? 1.3 : 1.55), x + q * 0.45, y - h + q * (o.yuz === 'uzgun' ? 1.6 : 1.25)]), '#ed1c24', 3);
  }

  /* ================= (a) PAINT RESİMLERİ ================= */

  resim('robot prototipi', '#fff', function () {
    beyaz();
    // tek bacak; ötekini çizmeyi unutmuş, sonradan baston vermiş
    kova(D([262, 268, 288, 268, 290, 340, 264, 338], true), '#c3c3c3');
    kova(D([246, 338, 300, 340, 304, 360, 244, 360], true), '#7f7f7f');
    kova(D([150, 150, 304, 142, 310, 268, 156, 274], true), '#c3c3c3');
    kova(D([180, 58, 274, 52, 278, 128, 184, 132], true), '#99d9ea');
    kova(D([216, 131, 244, 130, 244, 146, 216, 148], true), '#7f7f7f');
    goz(208, 84, 13, 4, 2); goz(250, 80, 17, -5, 4);
    cek(D([200, 112, 208, 118, 216, 110, 224, 118, 232, 110, 240, 117, 250, 109]), '#ed1c24', 3);
    ciz2(228, 54, 222, 24); kova(T(222, 18, 8), '#ed1c24');
    kova(T(196, 192, 20), '#fff'); ciz2(196, 192, 208, 180, '#ed1c24', 3);
    [['#ed1c24', 246], ['#fff200', 266], ['#22b14c', 286]].forEach(q => kova(T(q[1], 178, 7), q[0], null, 3));
    for (let i = 0; i < 4; i++) ciz2(238, 212 + i * 11, 292, 210 + i * 11, null, 3);
    // sol kol bastona dayanmış, sağ kol kıskaç
    cek(E([152, 172, 120, 190, 104, 226])); cek(D([88, 226, 118, 224])); ciz2(104, 226, 102, 360, '#b97a57', 6);
    cek(E([306, 168, 340, 160, 356, 128])); cek(E([342, 100, 336, 122, 356, 130, 376, 118, 368, 98]));
    ciz2(40, 362, 420, 364, null, 3);
    cek(D([188, 282, 190, 356], false), '#c3c3c3', 2);
    // oklar ve adlar
    ciz2(420, 66, 288, 84, '#3f48cc', 3); cek(D([300, 74, 287, 84, 301, 91]), '#3f48cc', 3); yaz('BEYİN', 430, 54, 24, '#3f48cc');
    ciz2(444, 204, 318, 206, '#3f48cc', 3); cek(D([330, 197, 317, 206, 331, 214]), '#3f48cc', 3); yaz('PİL', 456, 194, 24, '#3f48cc');
    ciz2(430, 294, 208, 318, '#ed1c24', 3); cek(D([222, 306, 206, 318, 223, 326]), '#ed1c24', 3); yaz('BACAK', 440, 272, 24, '#ed1c24'); yaz('UNUTTUM', 440, 304, 24, '#ed1c24');
    yaz('ROBOT PROTOT', 334, 8, 26); yaz('İPİ', 590, 40, 20);
  });

  resim('roket çizimi', '#26306e', function () {
    beyaz('#26306e');
    const h = true;
    kova(T(548, 78, 46), '#fff200', null, 4, h); nokta(532, 68, 4); nokta(560, 66, 4); cek(E([526, 88, 546, 100, 568, 86]), null, 3); cek(T(566, 100, 7), '#ffc90e', 3); cek(T(520, 52, 6), '#ffc90e', 3);
    [[60, 60, 15], [150, 34, 10], [420, 40, 12], [470, 190, 16], [92, 210, 11], [598, 214, 12], [400, 330, 11], [570, 320, 17]].forEach(q => yildiz(q[0], q[1], q[2], '#fff200', h));
    // alev
    kova(D([182, 316, 150, 330, 156, 352, 118, 352, 132, 384, 170, 372, 180, 392, 200, 364, 226, 372, 224, 346], true), '#ff7f27', '#ed1c24', 4, h);
    kova(D([188, 326, 166, 340, 174, 356, 196, 350, 210, 344], true), '#fff200', null, 1);
    // kanatlar, gövde, burun
    kova(D([196, 226, 130, 262, 122, 320, 178, 304], true), '#ed1c24', null, 4, h);
    kova(D([282, 270, 294, 344, 242, 372, 222, 330], true), '#ed1c24', null, 4, h);
    kova(E([176, 306, 190, 240, 234, 160, 296, 106, 338, 142, 312, 214, 262, 292, 224, 342], true), '#c3c3c3', null, 4, h);
    kova(E([290, 108, 330, 74, 372, 62, 362, 104, 340, 146, 318, 122], true), '#ed1c24', null, 4, h);
    kova(T(272, 184, 27), '#99d9ea'); kova(T(272, 188, 15), '#ffe2c4', null, 3); nokta(267, 184, 2.4); nokta(278, 184, 2.4); cek(E([264, 192, 272, 198, 280, 191]), '#ed1c24', 3);
    kova(T(226, 254, 13), '#99d9ea');
    c.save(); c.translate(196, 304); c.rotate(-0.95); yaz('TR 1', 0, -14, 20, '#ed1c24'); c.restore();
    yaz('ROKE', 470, 236, 34, '#fff'); yaz('T', 606, 262, 26, '#fff');
    ciz2(60, 300, 100, 262, '#fff', 3); ciz2(48, 262, 84, 230, '#fff', 3); ciz2(96, 344, 116, 326, '#fff', 3);
  });

  resim('uzaylı dostum', '#fff', function () {
    beyaz();
    kova(E([-10, 330, 160, 312, 330, 326, 500, 310, 660, 326, 660, 420, -10, 420], true), '#b5e61d', '#22b14c');
    // park etmiş uçan daire, el frenini çekmemiş
    c.save(); c.translate(508, 238); c.rotate(0.14);
    ciz2(-46, 20, -62, 74); ciz2(0, 26, 2, 78); ciz2(48, 18, 66, 62);
    kova(E([-46, -10, -34, -52, 0, -64, 36, -50, 46, -10], true), '#99d9ea');
    kova(T(0, 4, 96, 25), '#a349a4'); [-60, -20, 22, 62].forEach((x, i) => kova(T(x, 5, 8), i % 2 ? '#fff200' : '#ed1c24', null, 3));
    c.restore(); yaz('P', 596, 176, 30, '#3f48cc'); cek(D([586, 166, 624, 166, 626, 218, 586, 216], true), '#3f48cc'); ciz2(606, 218, 606, 330, '#7f7f7f');
    // uzaylı
    cek(E([238, 254, 192, 262, 164, 246]), '#22b14c', 11); cek(E([288, 252, 330, 226, 346, 184]), '#22b14c', 11);
    [[334, 168], [348, 162], [362, 172]].forEach(q => ciz2(346, 186, q[0], q[1], '#22b14c', 7));
    ciz2(252, 312, 246, 356, '#22b14c', 11); ciz2(276, 312, 288, 354, '#22b14c', 11); ciz2(246, 358, 222, 360, '#22b14c', 10); ciz2(288, 356, 312, 358, '#22b14c', 10);
    kova(E([232, 232, 296, 230, 306, 290, 280, 320, 244, 320, 226, 284], true), '#22b14c');
    cek(E([222, 78, 206, 40, 180, 34])); nokta(178, 34, 9, '#ed1c24'); cek(E([304, 74, 318, 36, 346, 32])); nokta(348, 32, 9, '#ed1c24');
    kova(E([264, 58, 336, 72, 372, 128, 338, 190, 266, 238, 190, 194, 152, 132, 194, 74], true), '#22b14c');
    goz(206, 124, 23, 4, 5); goz(262, 104, 29, 0, 8); goz(322, 128, 20, -6, 3);
    cek(E([212, 178, 262, 200, 318, 172])); kova(D([244, 194, 258, 197, 252, 212], true), '#fff', null, 3);
    // ben
    cop(118, 360, 128, { renk: '#3f48cc', sac: '#b97a57', kol: [-0.34, 0.66, 0.33, 0.84] });
    yaz('BEN', 84, 196, 22, '#3f48cc'); yaz('O', 386, 216, 26, '#22b14c'); ciz2(382, 236, 358, 250, '#22b14c', 3);
    yaz('ARKADAŞIM ZORK', 384, 22, 24); yaz('İ', 616, 58, 24);
    cicek(60, 372, 24, '#ed1c24'); cicek(388, 386, 26, '#a349a4'); cicek(446, 380, 20, '#ffaec9');
  });

  resim('çizgi film çizimim', '#fff', function () {
    beyaz();
    kut(0, 316, 640, 84, '#b5e61d'); cek(E([-6, 316, 160, 322, 330, 312, 500, 320, 650, 314]), '#22b14c');
    bulut(84, 66, 1.1); 
    // kulaklar kâğıttan taşmış, uçları ayrıca kenara çizilmiş
    kova(E([244, 124, 214, 50, 208, -30, 250, -30, 274, 40, 278, 116], true), '#c3c3c3'); kova(E([252, 104, 234, 50, 232, -20, 246, -20, 260, 50, 266, 104], true), '#ffaec9', null, 2);
    kova(E([300, 114, 318, 40, 338, -30, 380, -24, 364, 50, 336, 122], true), '#c3c3c3'); kova(E([312, 106, 330, 50, 350, -20, 362, -18, 350, 50, 326, 108], true), '#ffaec9', null, 2);
    // gövde
    kova(E([252, 246, 334, 244, 352, 306, 330, 352, 256, 352, 234, 304], true), '#c3c3c3'); kova(T(292, 306, 33, 38), '#fff');
    kova(E([262, 342, 270, 364, 216, 376, 208, 356, 236, 346], true), '#c3c3c3'); kova(E([322, 342, 352, 346, 390, 352, 384, 374, 322, 368], true), '#c3c3c3');
    cek(E([242, 268, 200, 276, 180, 250]), '#7f7f7f', 11); kova(T(176, 240, 19), '#fff'); ciz2(170, 224, 168, 238, null, 3); ciz2(180, 223, 180, 238, null, 3);
    cek(E([344, 266, 376, 252, 388, 220]), '#7f7f7f', 11); kova(T(392, 208, 19), '#fff'); cek(E([384, 196, 390, 210]), null, 3); ciz2(396, 190, 396, 206, null, 3);
    kova(E([292, 104, 356, 120, 382, 176, 350, 232, 292, 250, 230, 234, 204, 180, 232, 120], true), '#c3c3c3');
    goz(268, 160, 25, 8, 6); goz(322, 156, 30, -10, 8);
    kova(E([282, 192, 310, 190, 296, 206], true), '#ffaec9');
    cek(E([296, 206, 280, 224, 256, 214])); cek(E([296, 206, 314, 222, 338, 210]));
    kova(D([282, 219, 296, 220, 296, 246, 283, 245], true), '#fff', null, 3); kova(D([297, 220, 311, 218, 312, 240, 298, 244], true), '#fff', null, 3);
    [[242, 196, 178, 186], [242, 206, 176, 212], [348, 192, 412, 176], [348, 202, 414, 200]].forEach(q => ciz2(q[0], q[1], q[2], q[3], null, 2));
    // havuç
    kova(E([446, 288, 474, 280, 488, 300, 470, 344, 458, 374, 444, 330], true), '#ff7f27'); ciz2(466, 280, 456, 254, '#22b14c'); ciz2(468, 280, 474, 250, '#22b14c'); ciz2(470, 282, 494, 258, '#22b14c'); ciz2(450, 312, 466, 312, null, 2); ciz2(464, 334, 474, 332, null, 2);
    // konuşma balonu
    kova(E([440, 92, 500, 66, 596, 70, 624, 112, 590, 152, 486, 152, 440, 174, 452, 140], true), '#fff');
    yaz('NABER', 472, 90, 30); 
    yaz('KULAKLARIN', 20, 116, 18, '#ed1c24'); yaz('DEVAMI YUK', 20, 144, 18, '#ed1c24'); yaz('ARDA', 20, 172, 18, '#ed1c24'); ciz2(98, 176, 192, 56, '#ed1c24', 3); cek(D([172, 62, 193, 54, 192, 78]), '#ed1c24', 3);
    yaz('SON', 556, 352, 24);
  });

  /* tahta: tebeşir dokusu için kesik kesik, tozlu çizgi */
  function tebesir(p, renk, kalin) {
    c.fillStyle = renk;
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], n = Math.ceil(Math.hypot(dx, dy) * 2.2);
      for (let k = 0; k < n; k++) {
        const t = r(); c.globalAlpha = ar(0.35, 0.95);
        c.fillRect(p[i - 1][0] + dx * t + ar(-0.5, 0.5) * kalin, p[i - 1][1] + dy * t + ar(-0.5, 0.5) * kalin, ar(0.8, 2), ar(0.8, 2));
      }
    }
    c.globalAlpha = 1;
  }
  resim('tahta çizimi', '#2f5a46', function () {
    beyaz('#8a5a33'); TIT = 0.8;
    let g = c.createLinearGradient(0, 0, 640, 400); g.addColorStop(0, '#2f6650'); g.addColorStop(0.5, '#2a5c48'); g.addColorStop(1, '#234d3d');
    kut(14, 14, 612, 344, g);
    // silinmiş yazıların tozu
    for (let i = 0; i < 26; i++) { c.save(); c.translate(ar(40, 600), ar(40, 330)); c.rotate(ar(-0.5, 0.2)); c.globalAlpha = ar(0.02, 0.055); kut(-90, -14, 180, 28, '#e9f4ec'); c.restore(); }
    c.save(); c.globalAlpha = 0.16; tebesir(D([330, 300, 420, 300]), '#fff', 3); c.restore();
    const eski = cek; const tz = (p, renk, k) => tebesir(p, renk || '#f4f4ea', (k || 4) * 0.9);
    cek = tz;
    yaz('KONUŞANLAR', 36, 40, 25, '#fff3a8', 3.4); tz(D([34, 76, 252, 74]), '#fff3a8', 3);
    yaz('BERKE', 44, 96, 22, null, 3.4); yaz('XXX', 158, 96, 22, '#ff9d9d', 3.4); yaz('KEREM', 44, 136, 22, null, 3.4); yaz('BERKE', 44, 176, 22, null, 3.4); yaz('TAHTAYI', 44, 216, 22, null, 3.4); yaz('YAZAN', 44, 252, 22, null, 3.4);
    // öğretmenin karikatürü
    tz(T(452, 146, 66, 72)); [[400, 104, 378, 74], [416, 88, 402, 54], [440, 78, 436, 42], [464, 78, 470, 40], [488, 88, 506, 56], [504, 106, 530, 80]].forEach(q => tz(E([q[0], q[1], (q[0] + q[2]) / 2 + 6, (q[1] + q[3]) / 2, q[2], q[3]]), '#ffc48a'));
    tz(T(428, 138, 21, 18), '#a9dcff'); tz(T(478, 138, 21, 18), '#a9dcff'); tz(D([449, 136, 457, 136]), '#a9dcff'); tz(T(432, 140, 3)); tz(T(474, 140, 3));
    tz(D([406, 112, 446, 122])); tz(D([500, 110, 460, 122])); tz(E([452, 148, 444, 170, 458, 170])); tz(E([424, 194, 440, 184, 452, 192, 466, 184, 482, 194]), '#ff9d9d'); tz(E([430, 180, 444, 174, 454, 180, 466, 173, 478, 180]), '#ffc48a', 6);
    tz(D([452, 218, 452, 300])); tz(D([452, 236, 392, 264])); tz(D([452, 236, 528, 206])); tz(D([528, 206, 580, 168]), '#ffc48a', 5); tz(D([452, 298, 422, 344])); tz(D([452, 298, 484, 344])); tz(D([442, 222, 462, 222, 456, 236, 464, 278, 452, 290, 440, 278, 448, 236], true), '#ff9d9d');
    yaz('SUSUN', 536, 100, 17, null, 3); tz(E([520, 168, 532, 140, 524, 112, 560, 82, 610, 92, 614, 130, 560, 142, 520, 168]));
    cek = eski;
    // çerçeve, tebeşirlik
    g = c.createLinearGradient(0, 356, 0, 400); g.addColorStop(0, '#a9713f'); g.addColorStop(1, '#6d4424');
    kut(0, 358, 640, 42, g); kut(0, 356, 640, 4, 'rgba(0,0,0,.35)'); kut(14, 14, 612, 5, 'rgba(0,0,0,.28)'); kut(14, 14, 5, 344, 'rgba(0,0,0,.2)');
    kut(80, 364, 44, 8, '#f6f4ea'); kut(136, 366, 26, 7, '#ffb1b1'); kut(174, 364, 34, 8, '#ffe98f'); kut(80, 372, 128, 3, 'rgba(0,0,0,.25)');
    kut(470, 344, 86, 14, '#c9a06a'); kut(470, 357, 86, 14, '#4a4a4e'); kut(470, 371, 86, 4, 'rgba(0,0,0,.3)');
  });

  resim('yılan oyuncağım', '#fff', function () {
    beyaz();
    ciz2(0, 340, 640, 344, '#7f7f7f', 3);
    // yılan: tek uzun eğri, sonra renkli halkalar
    const g = [30, 318, 70, 270, 120, 262, 160, 300, 206, 326, 254, 294, 268, 226, 300, 172, 352, 168, 384, 214];
    TIT = 0.6; const p = E(g);
    cek(p, SIYAH, 50); cek(p, '#fff', 43); cek(p, '#22b14c', 38);
    for (let i = 8; i < p.length - 6; i += 8) { const a = Math.atan2(p[i + 1][1] - p[i - 1][1], p[i + 1][0] - p[i - 1][0]) + PI / 2, x = Math.cos(a) * 19, y = Math.sin(a) * 19; ciz2(p[i][0] - x, p[i][1] - y, p[i][0] + x, p[i][1] + y, i % 16 ? '#fff200' : '#ed1c24', 9); }
    TIT = 1;
    kova(E([350, 210, 372, 178, 424, 184, 456, 222, 440, 258, 390, 262, 356, 244], true), '#22b14c');
    goz(388, 206, 14, 4, 2); goz(420, 204, 17, 5, 3); cek(E([392, 240, 420, 246, 446, 232]));
    ciz2(452, 240, 484, 254, '#ed1c24'); ciz2(484, 254, 500, 248, '#ed1c24'); ciz2(484, 254, 494, 266, '#ed1c24');
    // kurma kolu ve tekerlekler: oyuncak olduğu belli
    ciz2(120, 240, 120, 206, '#7f7f7f', 6); kova(T(106, 194, 14, 10), '#c3c3c3'); kova(T(136, 194, 14, 10), '#c3c3c3');
    [[62, 326], [192, 344], [252, 326]].forEach(q => { kova(T(q[0], q[1], 14), '#7f7f7f'); nokta(q[0], q[1], 3); });
    ciz2(26, 296, 6, 288, '#22b14c', 8); 
    // annem sandalyenin üstünde
    ciz2(540, 262, 540, 342, '#b97a57', 6); ciz2(604, 262, 606, 342, '#b97a57', 6); ciz2(530, 262, 612, 262, '#b97a57', 7); ciz2(606, 262, 610, 190, '#b97a57', 6); ciz2(556, 262, 556, 330, '#b97a57', 5);
    cop(570, 258, 150, { sac: '#880015', uzun: true, etek: '#ffaec9', kol: [-0.3, 0.86, 0.3, 0.88], yuz: 'o' });
    yaz('AAAAAAA', 440, 48, 30, '#ed1c24'); yaz('ANNEM', 560, 356, 20);
    yaz('PLASTİK', 32, 62, 30); yaz('AMA SÖYLEMEDİM', 32, 108, 22, '#7f7f7f');
  });

  resim('dinozor çizimi', '#fff', function () {
    beyaz();
    kova(E([-10, 338, 140, 330, 330, 340, 500, 328, 660, 338, 660, 420, -10, 420], true), '#b5e61d', '#22b14c');
    // yanardağ
    kova(D([14, 334, 66, 226, 104, 228, 160, 334], true), '#b97a57'); kova(D([64, 228, 74, 256, 82, 240, 92, 268, 106, 228], true), '#ed1c24'); spreyYol(E([84, 214, 74, 176, 100, 140, 88, 100]), 20, '#7f7f7f', 40);
    // gövde + boyun (yukarıdan kâğıt bitmiş)
    kova(E([300, -30, 300, 60, 294, 130, 268, 176, 222, 214, 196, 262, 140, 300, 110, 326, 176, 326, 220, 318, 300, 326, 372, 312, 402, 262, 392, 200, 366, 150, 356, 60, 360, -30], true), '#22b14c');
    [[222, 316, 218, 366, 252, 366, 254, 318], [276, 322, 274, 372, 308, 372, 306, 320], [320, 318, 324, 362, 356, 362, 352, 312], [364, 306, 372, 352, 400, 350, 392, 288]].forEach(q => kova(D(q), '#22b14c'));
    [[250, 256], [300, 230], [340, 270], [290, 290], [330, 190], [326, 90], [336, 30], [376, 236]].forEach(q => nokta(q[0], q[1], ar(6, 11), '#b5e61d'));
    [[290, 20], [288, 66], [284, 112], [262, 154], [220, 186], [184, 230], [150, 268]].forEach((q, i) => kova(D([q[0] + 8, q[1] - 14, q[0] - 18, q[1] - 6 + i, q[0] + 6 - i, q[1] + 16], true), '#ff7f27', null, 3));
    // kafa yan tarafa, kutu içine
    cek(D([432, 74, 622, 70, 624, 226, 434, 228], true), '#ed1c24');
    kova(E([500, 232, 502, 180, 474, 162, 470, 124, 506, 104, 560, 116, 598, 146, 596, 172, 552, 178, 540, 232]), '#22b14c');
    goz(514, 130, 14, 4, 0); nokta(584, 144, 3); cek(E([544, 162, 570, 160, 592, 154]));
    [[548, 162], [562, 161], [576, 158]].forEach(q => kova(D([q[0], q[1], q[0] + 5, q[1] + 11, q[0] + 10, q[1] - 1], true), '#fff', null, 2));
    kut(430, 228, 200, 9, '#fff'); cek(D([434, 228, 624, 226]), '#ed1c24');
    cek(E([428, 110, 402, 74, 376, 14]), '#ed1c24'); cek(D([370, 32, 375, 12, 392, 24]), '#ed1c24');
    yaz('KAFASI BU', 446, 40, 22, '#ed1c24'); yaz('SIĞMADI', 458, 250, 22, '#ed1c24');
    yaz('DİNAZOR', 22, 26, 30); cicek(470, 372, 26, '#a349a4'); cicek(560, 384, 24, '#ed1c24'); cicek(60, 384, 22, '#ffaec9');
  });

  /* ---------- dışa açılan işlev ---------- */
  function ciz(ad, ctx, W, H, tohum) {
    const t = Object.prototype.hasOwnProperty.call(TANIM, ad) ? TANIM[ad] : null;
    if (!t || !ctx || !(W > 0) || !(H > 0)) return false;
    let n = 7; for (let i = 0; i < ad.length; i++) n = (n * 31 + ad.charCodeAt(i)) >>> 0;
    r = tohumla(n + (typeof tohum === 'number' ? Math.floor(tohum) * 7919 : 0));
    c = ctx;
    ctx.save();
    try {
      ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
      ctx.fillStyle = t.z; ctx.fillRect(0, 0, W, H);
      // sahneler tuvali taşırarak kaplar, ekranlar ve resimler tam sığar
      const o = (t.kapla ? Math.max : Math.min)(W / GW, H / GH);
      ctx.translate((W - GW * o) / 2, (H - GH * o) / 2); ctx.scale(o, o);
      ctx.beginPath(); ctx.rect(0, 0, GW, GH); ctx.clip();
      ctx.lineJoin = ctx.lineCap = 'round'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      t.f();
    } finally { ctx.restore(); c = null; }
    return true;
  }
  O.Cizimler = { ciz: ciz, adlar: Object.keys(TANIM) };
})();
