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
  /* sığmayan yazı: kenara gelince kalan harfler alta iner */
  function tasir(m, x, y, h, renk, altX, altH) {
    let i = 0;
    while (i < m.length && x < GW - h * 0.72) x = yaz(m[i++], x, y, h, renk);
    if (i < m.length) yaz(m.slice(i), altX, y + h * 1.35, altH || h, renk);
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
    tasir('ROBOT PROTOTİPİ', 340, 12, 28, null, 584, 20);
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
    yaz('BEN', 84, 196, 22, '#3f48cc'); 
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
    yaz('KULAKLARIN', 14, 116, 16, '#ed1c24'); yaz('DEVAMI YUK', 14, 144, 16, '#ed1c24'); yaz('ARDA', 20, 172, 18, '#ed1c24'); cek(E([92, 184, 176, 172, 196, 104, 198, 40]), '#ed1c24', 3); cek(D([184, 58, 198, 38, 209, 58]), '#ed1c24', 3);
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
    yaz('KONUŞANLAR', 36, 40, 25, '#fff3a8', 3.4); tz(D([34, 80, 252, 79]), '#fff3a8', 3);
    yaz('BERKE', 44, 96, 22, null, 3.4); yaz('XXX', 158, 96, 22, '#ff9d9d', 3.4); yaz('KEREM', 44, 136, 22, null, 3.4); yaz('BERKE', 44, 176, 22, null, 3.4); yaz('ELA', 44, 216, 22, null, 3.4); tz(D([36, 230, 98, 224]), null, 4); yaz('BEN', 44, 256, 22, null, 3.4);
    // öğretmenin karikatürü
    tz(T(452, 146, 66, 72)); [[400, 104, 378, 74], [416, 88, 402, 54], [440, 78, 436, 42], [464, 78, 470, 40], [488, 88, 506, 56], [504, 106, 530, 80]].forEach(q => tz(E([q[0], q[1], (q[0] + q[2]) / 2 + 6, (q[1] + q[3]) / 2, q[2], q[3]]), '#ffc48a'));
    tz(T(428, 138, 21, 18), '#a9dcff'); tz(T(478, 138, 21, 18), '#a9dcff'); tz(D([449, 136, 457, 136]), '#a9dcff'); tz(T(432, 140, 3)); tz(T(474, 140, 3));
    tz(D([406, 112, 446, 122])); tz(D([500, 110, 460, 122])); tz(E([452, 148, 444, 170, 458, 170])); tz(E([424, 194, 440, 184, 452, 192, 466, 184, 482, 194]), '#ff9d9d'); tz(E([430, 180, 444, 174, 454, 180, 466, 173, 478, 180]), '#ffc48a', 6);
    tz(D([452, 218, 452, 300])); tz(D([452, 236, 392, 264])); tz(D([452, 236, 528, 206])); tz(D([528, 206, 580, 168]), '#ffc48a', 5); tz(D([452, 298, 422, 344])); tz(D([452, 298, 484, 344])); tz(D([442, 222, 462, 222, 456, 236, 464, 278, 452, 290, 440, 278, 448, 236], true), '#ff9d9d');
    yaz('SUSUN', 540, 104, 17, null, 3); tz(E([522, 164, 536, 136, 528, 104, 566, 84, 612, 92, 618, 126, 566, 140, 522, 164]));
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

  resim('ejderha çizimi', '#fff', function () {
    beyaz();
    kova(E([-10, 346, 200, 338, 420, 350, 660, 340, 660, 420, -10, 420], true), '#b5e61d', '#22b14c');
    // uzakta minik kale
    kova(D([24, 342, 26, 262, 40, 262, 40, 274, 54, 274, 54, 262, 70, 262, 70, 274, 84, 274, 84, 262, 98, 262, 98, 342], true), '#c3c3c3', null, 3); kova(D([50, 342, 50, 314, 72, 314, 72, 342], true), '#b97a57', null, 3); ciz2(62, 262, 62, 226, null, 3); kova(D([62, 226, 92, 234, 62, 244], true), '#ffaec9', null, 3);
    // arkadaki kanat, kuyruk, gövde; boyun kâğıdın kenarına çarpıp kıvrılmış
    kova(D([330, 210, 276, 74, 232, 106, 206, 66, 178, 120, 146, 98, 150, 168, 116, 176, 190, 220, 300, 250], true), '#ff7f27');
    ciz2(276, 74, 318, 212); ciz2(206, 66, 286, 230); ciz2(146, 98, 240, 232);
    kova(E([232, 236, 170, 262, 124, 306, 118, 354, 146, 380, 186, 366, 186, 340, 160, 338, 170, 306, 220, 290, 250, 296], true), '#ed1c24');
    kova(D([180, 332, 206, 352, 184, 382, 212, 372, 226, 350, 206, 326], true), '#ff7f27');
    kova(E([232, 236, 290, 206, 370, 206, 430, 200, 482, 150, 508, 90, 550, 34, 606, 30, 628, 74, 610, 118, 590, 112, 594, 76, 570, 76, 548, 128, 520, 200, 470, 262, 420, 312, 320, 326, 246, 306], true), '#ed1c24');
    kova(E([290, 316, 340, 290, 420, 282, 478, 226, 512, 186, 470, 262, 420, 312, 340, 326], true), '#ffc90e', null, 3);
    [[300, 200], [346, 200], [392, 200], [438, 186], [474, 152], [496, 104], [518, 62], [552, 30]].forEach((q, i) => kova(D([q[0] - 10, q[1] + 6, q[0] - 6 - i, q[1] - 22, q[0] + 13, q[1] + 1 - i], true), '#ff7f27', null, 3));
    [[282, 312], [394, 312]].forEach(q => { kova(D([q[0] - 16, q[1] - 10, q[0] - 18, 362, q[0] + 26, 364, q[0] + 16, q[1] - 6]), '#ed1c24'); for (let i = 0; i < 3; i++) ciz2(q[0] - 10 + i * 13, 364, q[0] - 10 + i * 13, 374, null, 3); });
    // kafa: sığmadığı için geri dönük bakıyor
    kova(E([628, 104, 622, 146, 584, 156, 536, 160, 510, 146, 516, 128, 552, 118, 580, 98, 612, 90], true), '#ed1c24');
    goz(588, 116, 12, -5, 1); nokta(524, 138, 3); cek(E([516, 150, 548, 148, 578, 142])); [[528, 149], [544, 148], [560, 146]].forEach(q => kova(D([q[0], q[1], q[0] + 4, q[1] + 11, q[0] + 9, q[1]], true), '#fff', null, 2));
    ciz2(608, 92, 622, 72, null, 4); ciz2(596, 92, 600, 72, null, 4);
    // mum kadar ateş
    kova(E([506, 150, 484, 158, 466, 146, 482, 140], true), '#fff200', '#ff7f27', 3); 
    cek(E([446, 118, 460, 126, 472, 134]), '#7f7f7f', 2);
    yaz('ATEŞ', 392, 92, 18, '#ff7f27'); 
    yaz('EJDERHA', 330, 24, 32); 
    cop(560, 372, 70, { kol: [-0.32, 0.8, 0.3, 0.8] }); ciz2(538, 318, 526, 286, '#7f7f7f', 3);
    yaz('PÜF', 590, 210, 16, '#7f7f7f');
  });

  resim('tek boynuzlu at', '#fff', function () {
    beyaz();
    // gökkuşağı: renkler yetişmeyince turuncu iki kere
    ['#ed1c24', '#ff7f27', '#fff200', '#22b14c', '#00a2e8', '#a349a4'].forEach((q, i) => cek(E([-20, 250 + i * 15, 120, 96 + i * 16, 320, 44 + i * 16, 520, 98 + i * 16, 670, 250 + i * 15]), q, 14));
    kova(E([-10, 340, 200, 348, 400, 336, 660, 346, 660, 420, -10, 420], true), '#b5e61d', '#22b14c');
    // kuyruk
    ['#ed1c24', '#fff200', '#00a2e8', '#a349a4'].forEach((q, i) => cek(E([178, 214 + i * 6, 130 - i * 3, 220 + i * 6, 118 + i * 8, 262 + i * 6, 88 + i * 10, 306 + i * 4]), q, 8));
    // bacaklar: dördü dört ayrı boy
    [[196, 262, 190, 356], [232, 270, 238, 374], [336, 270, 330, 350], [372, 258, 384, 380]].forEach(q => { kova(D([q[0] - 12, q[1], q[2] - 11, q[3], q[2] + 11, q[3], q[0] + 13, q[1]]), '#fff'); kova(D([q[2] - 13, q[3] - 12, q[2] - 15, q[3] + 2, q[2] + 15, q[3] + 2, q[2] + 12, q[3] - 12], true), '#ffaec9'); });
    kova(E([172, 220, 204, 192, 270, 200, 340, 192, 376, 150, 392, 104, 430, 84, 470, 104, 532, 140, 540, 170, 506, 184, 452, 170, 428, 204, 410, 262, 350, 284, 240, 282, 184, 266], true), '#fff');
    kova(D([402, 92, 396, 58, 424, 84], true), '#fff'); 
    kova(D([436, 88, 520, -4, 462, 104], true), '#ffc90e'); ciz2(450, 72, 464, 84, null, 2); ciz2(468, 54, 478, 66, null, 2); ciz2(486, 34, 492, 46, null, 2);
    ['#ed1c24', '#ff7f27', '#fff200', '#22b14c', '#00a2e8', '#a349a4'].forEach((q, i) => cek(E([408 - i * 6, 88 + i * 17, 378 - i * 6, 90 + i * 17, 366 - i * 4, 112 + i * 17, 340 - i * 4, 108 + i * 18]), q, 9));
    goz(458, 122, 12, 3, 1); [-8, 0, 8].forEach(i => ciz2(458 + i, 110, 460 + i * 1.7, 100, null, 2)); nokta(526, 156, 3); cek(E([494, 172, 512, 172, 528, 164]), '#ed1c24', 3);
    sprey(476, 148, 13, '#ff8fb8', 90);
    kova(E([262, 240, 250, 224, 262, 216, 272, 228, 284, 216, 296, 226, 286, 242, 272, 256], true), '#ffaec9', null, 3);
    yaz('TEK BOYNUZLU AT', 14, 10, 22, '#a349a4');
    cicek(480, 380, 26, '#ed1c24'); cicek(560, 386, 30, '#00a2e8'); cicek(60, 388, 26, '#ff7f27'); cicek(600, 376, 22, '#ffaec9');
  });

  resim('peri masalı', '#fff', function () {
    beyaz();
    kova(E([-10, 322, 180, 312, 380, 326, 660, 314, 660, 420, -10, 420], true), '#b5e61d', '#22b14c');
    // mantar ev
    kova(E([486, 336, 494, 250, 580, 250, 592, 338], true), '#efe4b0'); kova(E([440, 254, 456, 190, 534, 148, 612, 190, 630, 254, 536, 264], true), '#ed1c24');
    [[490, 214, 14], [544, 186, 16], [592, 226, 13], [540, 238, 9]].forEach(q => kova(T(q[0], q[1], q[2]), '#fff', null, 3));
    kova(E([520, 338, 520, 296, 540, 284, 560, 298, 560, 338]), '#b97a57'); nokta(552, 316, 3); kova(D([570, 154, 570, 120, 592, 120, 592, 172]), '#c3c3c3'); sprey(588, 92, 22, '#7f7f7f', 150);
    // peri
    kova(E([284, 170, 220, 96, 158, 104, 168, 162, 214, 186, 180, 220, 206, 250, 250, 232, 284, 190], true), '#c8bfe7', '#a349a4'); kova(E([300, 170, 366, 104, 422, 112, 412, 166, 370, 188, 400, 222, 374, 250, 334, 232, 300, 190], true), '#c8bfe7', '#a349a4');
    ciz2(278, 268, 270, 330); ciz2(304, 268, 314, 328); kova(T(262, 332, 12, 6), '#ffaec9', null, 3); kova(T(322, 330, 12, 6), '#ffaec9', null, 3);
    kova(D([290, 148, 236, 262, 256, 274, 274, 262, 292, 276, 310, 262, 328, 274, 346, 260], true), '#ffaec9');
    ciz2(282, 172, 226, 196); ciz2(300, 172, 358, 128); ciz2(358, 128, 398, 76, '#b97a57'); yildiz(402, 66, 20, '#fff200');
    kova(E([252, 128, 236, 60, 290, 30, 346, 62, 330, 130, 318, 80, 268, 78], true), '#ffc90e');
    kova(T(292, 98, 33), '#ffe2c4'); cek(E([262, 84, 280, 74, 292, 84, 306, 72, 322, 84]), '#ffc90e', 8); nokta(280, 98, 3.4); nokta(304, 98, 3.4); cek(E([276, 110, 292, 120, 308, 109]), '#ed1c24'); sprey(270, 110, 8, '#ff8fb8', 40); sprey(314, 110, 8, '#ff8fb8', 40);
    kova(D([266, 60, 264, 32, 278, 46, 290, 26, 302, 46, 318, 30, 316, 60], true), '#fff200', null, 3);
    ['#a349a4', '#ff7f27', '#00a2e8', '#ed1c24'].forEach(q => sprey(446 + ar(-10, 20), 58 + ar(-22, 30), 40, q, 70));
    // kurbağa prens
    kova(E([76, 344, 70, 306, 98, 290, 130, 304, 128, 344, 102, 352], true), '#22b14c'); goz(86, 288, 11, 2, 2); goz(114, 286, 11, 2, 2); cek(E([80, 314, 100, 324, 122, 312]), null, 3); cek(E([74, 330, 50, 336, 60, 352, 82, 350])); cek(E([128, 330, 152, 338, 142, 352, 120, 350]));
    kova(D([84, 272, 82, 250, 94, 262, 101, 246, 108, 262, 120, 250, 116, 272], true), '#ffc90e', null, 3);
    cek(E([120, 262, 150, 250, 176, 254]), '#7f7f7f', 2); yaz('PRENS', 30, 218, 20, '#22b14c');
    yaz('BİR VARMIŞ', 18, 18, 26); yaz('BİR YOKMU', 18, 56, 26); yaz('Ş', 18, 94, 26);
    cicek(210, 382, 24, '#ed1c24'); cicek(400, 380, 26, '#a349a4');
  });

  resim('şato', '#99d9ea', function () {
    beyaz('#99d9ea'); const h = true;
    gunes(590, 44, 28); 
    kova(E([-10, 316, 200, 304, 440, 312, 660, 300, 660, 420, -10, 420], true), '#22b14c', null, 4, h);
    kova(E([-10, 352, 180, 344, 420, 354, 660, 342, 660, 390, 400, 396, 180, 388, -10, 394], true), '#3f48cc', null, 4, h);
    const kule = (x, y, w, renk, cati) => { kova(D([x, 330, x + ar(-4, 4), y, x + w, y + ar(-6, 6), x + w + 2, 330], true), renk, null, 4, h); kova(D([x - 12, y + 2, x + w / 2 + ar(-6, 6), y - 62, x + w + 13, y], true), cati, null, 4, h); };
    // eğri büğrü kuleler, ortadaki yamuk
    kule(118, 176, 62, '#c3c3c3', '#ed1c24'); kule(446, 140, 56, '#c3c3c3', '#a349a4');
    c.save(); c.translate(312, 330); c.rotate(0.07); c.translate(-312, -330); kule(280, 100, 66, '#ffaec9', '#3f48cc'); kova(E([298, 176, 300, 142, 314, 132, 328, 144, 328, 176], true), '#fff200'); ciz2(314, 34, 314, 8); kova(D([314, 8, 356, 16, 316, 28], true), '#ed1c24'); c.restore();
    const n = [166, 334, 164, 214]; for (let i = 0; i < 6; i++) { const x = 164 + i * 50; n.push(x + 24, 214 + ar(-4, 4), x + 24, 232, x + 50, 232, x + 50, 214); } n.push(464, 334);
    kova(D(n, true), '#c3c3c3', null, 4, h);
    [[186, 262], [400, 256], [420, 306], [212, 304], [180, 300]].forEach(q => { cek(D([q[0], q[1], q[0] + 24, q[1] - 1, q[0] + 24, q[1] + 12, q[0], q[1] + 12], true), '#7f7f7f', 2); });
    kova(E([268, 336, 266, 280, 312, 250, 356, 280, 358, 336], true), '#b97a57'); [288, 312, 336].forEach(x => ciz2(x, 268, x, 336, null, 3)); nokta(330, 304, 4, '#ffc90e');
    kova(D([266, 336, 250, 396, 384, 398, 358, 336], true), '#b97a57'); [350, 364, 380].forEach(y => ciz2(260, y, 370, y, null, 2));
    [[148, 208], [474, 172], [474, 214]].forEach(q => { kova(D([q[0] - 11, q[1] - 13, q[0] + 11, q[1] - 13, q[0] + 11, q[1] + 13, q[0] - 11, q[1] + 13], true), '#fff200', null, 3); ciz2(q[0], q[1] - 13, q[0], q[1] + 13, null, 2); });
    // kral kapıdan büyük
    cop(556, 344, 128, { renk: '#ed1c24', kol: [-0.36, 0.5, 0.34, 0.7] }); kova(D([532, 226, 528, 196, 544, 210, 556, 192, 568, 210, 584, 198, 580, 226], true), '#ffc90e');
    yaz('KRAL', 526, 168, 18); yaz('SIĞMIYO', 520, 366, 18, '#fff');
    kova(D([30, 372, 70, 372, 62, 386, 38, 386], true), '#ff7f27', null, 3); kova(T(78, 362, 9), '#ff7f27', null, 3); nokta(80, 360, 2);
    bulut(70, 60, 0.95, '#fff'); bulut(232, 44, 0.7, '#fff'); 
    yaz('ŞATOM', 12, 112, 25);
  });

  resim('korsan haritası', '#7a5230', function () {
    // eskitilmiş kâğıt (çayla), üstü keçeli kalem; harita aslında ev
    let g = c.createLinearGradient(0, 0, 640, 400); g.addColorStop(0, '#8a5f3b'); g.addColorStop(1, '#6b4527'); kut(0, 0, 640, 400, g); KAL = 4; TIT = 1;
    for (let i = 0; i < 70; i++) { c.strokeStyle = 'rgba(40,20,5,' + ar(0.04, 0.13) + ')'; c.lineWidth = ar(0.5, 2); const y = ar(0, 400); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(200, y + ar(-9, 9), 420, y + ar(-9, 9), 640, y + ar(-6, 6)); c.stroke(); }
    const n = []; for (let i = 0; i <= 26; i++) n.push(26 + i * 22.6, 20 + ar(-5, 5)); for (let i = 1; i <= 15; i++) n.push(614 + ar(-6, 6), 20 + i * 23.6); for (let i = 1; i <= 26; i++) n.push(614 - i * 22.6, 376 + ar(-6, 5)); for (let i = 1; i < 15; i++) n.push(26 + ar(-6, 6), 376 - i * 23.6);
    const k = D(n, true); c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 14; c.shadowOffsetY = 6; yol(k); c.fillStyle = '#ecd6a2'; c.fill(); c.restore();
    c.save(); yol(k); c.clip();
    for (let i = 0; i < 34; i++) { const x = ar(20, 620), y = ar(20, 380), q = ar(30, 110); g = c.createRadialGradient(x, y, 0, x, y, q); const a = ar(0.03, 0.11); g.addColorStop(0, 'rgba(150,92,30,' + a + ')'); g.addColorStop(0.85, 'rgba(150,92,30,' + a * 0.8 + ')'); g.addColorStop(1, 'rgba(150,92,30,0)'); kut(x - q, y - q, q * 2, q * 2, g); }
    c.strokeStyle = 'rgba(110,60,15,.4)'; c.lineWidth = 16; yol(k); c.stroke(); c.lineWidth = 7; yol(k); c.stroke();
    [213, 426].forEach(x => { kut(x, 0, 2, 400, 'rgba(90,50,10,.25)'); kut(x + 2, 0, 5, 400, 'rgba(255,255,240,.25)'); }); kut(0, 198, 640, 2, 'rgba(90,50,10,.25)'); kut(0, 200, 640, 5, 'rgba(255,255,240,.22)');
    c.restore();
    const M = '#4a2a12', K = '#c0281c';
    cek(E([70, 130, 120, 84, 210, 92, 260, 70, 340, 96, 420, 84, 500, 116, 548, 180, 520, 250, 548, 300, 470, 338, 380, 320, 300, 344, 210, 322, 120, 334, 78, 270, 98, 200], true), M, 4);
    // yatak, koltuk, buzdolabı: "adalar"
    cek(D([112, 236, 188, 232, 190, 290, 112, 292], true), M, 3); cek(D([118, 240, 146, 239, 146, 262, 118, 263], true), M, 3); cek(E([112, 272, 150, 264, 190, 270]), M, 3); yaz('YATAK', 110, 300, 15, M, 2.4);
    cek(D([238, 112, 346, 110, 346, 160, 236, 160], true), M, 3); cek(D([252, 128, 334, 126, 334, 159]), M, 3); cek(D([252, 128, 252, 160]), M, 3); yaz('KANEPE ADASI', 232, 172, 12.5, M, 2.2);
    cek(D([400, 118, 444, 116, 446, 188, 400, 190], true), M, 3); ciz2(400, 144, 446, 143, M, 3); ciz2(436, 128, 436, 136, M, 3); ciz2(436, 152, 436, 164, M, 3); yaz('BUZDOLABI', 386, 200, 12.5, M, 2.2);
    [[254, 248], [288, 262], [322, 246], [270, 284], [312, 288]].forEach(q => cek(E([q[0] - 14, q[1], q[0] - 7, q[1] - 7, q[0], q[1], q[0] + 7, q[1] - 7, q[0] + 14, q[1]]), '#2d6b8c', 3)); yaz('HALI DENİZİ', 232, 216, 15, '#2d6b8c', 2.4);
    c.save(); c.setLineDash([11, 11]); cek(E([152, 226, 142, 180, 180, 128, 214, 150, 222, 204, 226, 250, 236, 306, 300, 312, 356, 270, 366, 220, 368, 150, 386, 108, 440, 104, 474, 140, 486, 210, 478, 262]), K, 5); c.restore();
    ciz2(456, 270, 502, 312, K, 8); ciz2(500, 268, 458, 314, K, 8);
    yaz('HAZİNE', 440, 344, 20, K); 
    // kuru kafa ve ters yönlü pusula
    kova(E([556, 60, 582, 50, 606, 62, 604, 88, 594, 96, 592, 108, 570, 108, 568, 96, 556, 86], true), '#fff', M, 3); nokta(572, 76, 5, M); nokta(592, 76, 5, M); ciz2(578, 100, 578, 108, M, 2); ciz2(585, 100, 585, 108, M, 2); ciz2(552, 106, 612, 128, M, 5); ciz2(610, 106, 554, 128, M, 5);
    cek(T(66, 330, 17), M, 3); ciz2(66, 345, 66, 314, K, 3); cek(D([60, 322, 66, 313, 72, 322]), K, 3); yaz('G', 61, 294, 12, M, 2); yaz('K', 61, 352, 12, M, 2);
    yaz('KORSAN HARİTASI', 196, 34, 24, M, 3.2);
  });

  resim('hazine sandığı', '#fff', function () {
    beyaz();
    kova(E([-10, 300, 150, 288, 380, 302, 660, 286, 660, 420, -10, 420], true), '#efe4b0', '#b97a57'); for (let i = 0; i < 9; i++) sprey(ar(10, 630), ar(320, 390), 26, '#c9a35c', 40);
    cek(E([-6, 286, 60, 276, 120, 288, 180, 274, 240, 286]), '#00a2e8'); cek(E([420, 284, 480, 272, 540, 286, 600, 272, 650, 282]), '#00a2e8');
    // palmiye
    kova(E([66, 340, 74, 260, 58, 180, 74, 176, 94, 260, 92, 342], true), '#b97a57'); [[-60, 6], [-44, -40], [6, -56], [56, -34], [62, 12]].forEach(q => kova(E([66, 178, 66 + q[0] * 0.5 + 4, 168 + q[1] * 0.75, 66 + q[0], 186 + q[1], 66 + q[0] * 0.6, 184 + q[1] * 0.4], true), '#22b14c')); nokta(62, 186, 8, '#880015'); nokta(78, 188, 8, '#880015');
    // sandık: kapak açık, hazine taşıyor
    kova(E([190, 206, 184, 130, 214, 88, 420, 78, 456, 118, 456, 200], true), '#880015'); kova(E([206, 200, 206, 138, 228, 108, 414, 100, 436, 132, 438, 198], true), '#b97a57', null, 3);
    kova(E([186, 226, 212, 186, 250, 178, 290, 148, 340, 158, 380, 144, 420, 182, 456, 196, 466, 228], true), '#ffc90e');
    for (let i = 0; i < 22; i++) { const x = ar(212, 440), y = 218 - ar(0, 1) * (56 - Math.abs(x - 325) * 0.34); kova(T(x, y, 11, 9), i % 3 ? '#fff200' : '#ffc90e', '#b97a57', 2.5); }
    kova(D([268, 178, 282, 160, 306, 160, 320, 178, 294, 206], true), '#00a2e8'); cek(D([268, 178, 320, 178]), null, 2); cek(D([282, 160, 294, 178, 306, 160]), null, 2);
    kova(D([384, 176, 398, 158, 416, 172, 410, 194, 388, 194], true), '#ed1c24', null, 3); kova(D([222, 190, 220, 156, 238, 174, 250, 150, 262, 172, 280, 156, 276, 190], true), '#fff200'); nokta(250, 182, 4, '#ed1c24');
    // tek çorap
    kova(E([334, 176, 336, 116, 364, 116, 364, 150, 398, 154, 396, 172, 356, 180], true), '#ffaec9'); ciz2(336, 128, 364, 128, '#a349a4', 5); ciz2(336, 140, 364, 140, '#a349a4', 5);
    kova(D([176, 220, 476, 214, 466, 340, 186, 346], true), '#b97a57'); [252, 292].forEach(y => ciz2(182, y + 4, 470, y, '#880015', 3));
    kova(D([208, 219, 234, 218, 236, 344, 212, 345], true), '#7f7f7f'); kova(D([414, 216, 440, 215, 434, 341, 410, 342], true), '#7f7f7f');
    kova(D([300, 212, 352, 210, 352, 262, 326, 276, 300, 264], true), '#ffc90e'); nokta(326, 232, 7); ciz2(326, 234, 326, 252, null, 6);
    [[508, 350], [534, 366], [150, 368], [490, 374], [258, 370]].forEach(q => kova(T(q[0], q[1], 12, 9), '#fff200', '#b97a57', 3));
    [[160, 110, 160, 82], [186, 78, 172, 56], [476, 92, 492, 68], [482, 128, 510, 118], [320, 62, 320, 40]].forEach(q => ciz2(q[0], q[1], q[2], q[3], '#ffc90e'));
    yaz('ZENGİNİM', 350, 14, 30, '#ff7f27'); yaz('ÇORAP', 524, 158, 20, '#a349a4'); cek(E([518, 170, 470, 176, 406, 164]), '#a349a4', 3);
  });

  resim('süper kahraman', '#fff', function () {
    beyaz();
    // şehir: kahramanla aynı boyda
    [[-6, 214, 78, '#c3c3c3'], [74, 260, 60, '#7092be'], [136, 188, 54, '#c3c3c3'], [444, 236, 66, '#7092be'], [512, 170, 60, '#c3c3c3'], [574, 250, 74, '#7092be']].forEach(q => { kova(D([q[0], 372, q[0] + ar(-3, 3), q[1], q[0] + q[2], q[1] + ar(-5, 5), q[0] + q[2], 372], true), q[3]); for (let y = q[1] + 18; y < 350; y += 28) for (let x = q[0] + 12; x < q[0] + q[2] - 12; x += 22) kova(D([x, y, x + 10, y, x + 10, y + 12, x, y + 12], true), r() < 0.7 ? '#fff200' : '#fff', null, 2); });
    kova(D([-6, 372, 650, 368, 650, 410, -6, 410], true), '#7f7f7f'); for (let i = 0; i < 8; i++) ciz2(20 + i * 84, 388, 58 + i * 84, 388, '#fff', 5);
    // pelerin
    kova(E([286, 154, 246, 220, 196, 290, 190, 344, 236, 330, 270, 350, 310, 328, 352, 348, 386, 326, 430, 340, 420, 280, 372, 214, 344, 154], true), '#ed1c24');
    // bacaklar, gövde
    kova(D([284, 264, 268, 366, 300, 368, 316, 288, 330, 366, 364, 364, 346, 262], true), '#3f48cc'); kova(E([266, 334, 262, 374, 246, 380, 304, 380, 302, 336], true), '#ed1c24'); kova(E([328, 336, 328, 380, 384, 380, 366, 370, 362, 334], true), '#ed1c24');
    kova(D([270, 156, 360, 152, 346, 258, 284, 260], true), '#3f48cc'); kova(D([280, 246, 350, 243, 350, 262, 318, 290, 282, 264], true), '#ed1c24'); kova(D([280, 240, 350, 236, 351, 248, 281, 252], true), '#fff200', null, 3);
    kova(D([292, 172, 338, 170, 340, 192, 316, 222, 292, 194], true), '#fff200'); yaz('A', 304, 180, 24, '#ed1c24', 4);
    // sağ kol normal, sol kol kaslı ve dev
    kova(E([354, 156, 392, 172, 396, 210, 366, 226, 356, 214, 374, 204, 372, 188, 350, 182], true), '#3f48cc'); kova(T(358, 222, 12), '#ffe2c4');
    kova(E([278, 158, 236, 172, 190, 160, 176, 110, 186, 66, 222, 66, 222, 108, 246, 112, 276, 132], true), '#3f48cc'); kova(E([176, 72, 168, 36, 186, 16, 216, 14, 234, 34, 230, 70], true), '#ffe2c4'); [186, 200, 214].forEach(x => ciz2(x, 18, x, 38, null, 3));
    kova(T(314, 108, 40, 44), '#ffe2c4'); kova(E([274, 96, 280, 62, 316, 52, 350, 66, 356, 98, 338, 80, 318, 88, 296, 78], true), '#141414'); cek(E([326, 60, 344, 44, 334, 34, 324, 46]));
    kova(E([274, 104, 300, 94, 314, 104, 330, 94, 356, 102, 344, 120, 316, 114, 286, 122], true), '#ed1c24', null, 3); goz(298, 107, 7); goz(332, 106, 7); cek(E([296, 130, 316, 140, 336, 128]), null, 3);
    yaz('SÜPER ARDA', 372, 22, 32, '#ed1c24'); yaz('(KASLI)', 60, 40, 20, '#3f48cc'); 
    bulut(560, 110, 0.8);
  });

  resim('ninja eğitimi', '#3f48cc', function () {
    beyaz('#2f3699'); const h = true;
    kova(T(82, 72, 38), '#fff200', null, 4, h); [[190, 40, 9], [300, 56, 8], [420, 30, 9], [36, 170, 8]].forEach(q => yildiz(q[0], q[1], q[2], '#fff200', h));
    kova(E([-10, 330, 200, 322, 420, 334, 660, 324, 660, 420, -10, 420], true), '#22b14c', null, 4, h);
    // hedef ve hepsi ıskalamış yıldızlar
    kova(D([538, 226, 552, 226, 556, 350, 536, 350], true), '#b97a57', null, 4, h);
    kova(T(546, 170, 62), '#ed1c24', null, 4, h); kova(T(546, 170, 42), '#fff'); kova(T(546, 170, 22), '#ed1c24'); nokta(546, 170, 4);
    const sr = (x, y, q) => { const n = [], b = r(); for (let i = 0; i < 8; i++) { const a = b + i * PI / 4, d = i % 2 ? q * 0.35 : q; n.push(x + Math.cos(a) * d, y + Math.sin(a) * d); } kova(D(n, true), '#c3c3c3', null, 3, h); nokta(x, y, 2.5); };
    sr(466, 92, 15); sr(616, 84, 15); sr(452, 250, 15); sr(612, 264, 15); sr(500, 300, 14); sr(584, 360, 14); sr(388, 132, 17);
    [[330, 150, 362, 142], [336, 164, 364, 156]].forEach(q => ciz2(q[0], q[1], q[2], q[3], '#fff', 3));
    // ninja: uçan tekme
    const N = '#141414';
    kova(E([188, 226, 168, 268, 132, 300, 122, 326, 146, 334, 164, 314, 206, 280, 222, 246], true), N, null, 4, h);
    kova(E([222, 232, 286, 236, 344, 214, 362, 196, 374, 212, 356, 238, 296, 268, 226, 268], true), N, null, 4, h);
    kova(D([176, 162, 232, 156, 238, 250, 180, 252], true), N, null, 4, h);
    kova(E([178, 170, 140, 178, 108, 156, 98, 168, 130, 202, 180, 198], true), N, null, 4, h); kova(E([226, 164, 266, 160, 300, 130, 312, 140, 282, 184, 230, 194], true), N, null, 4, h);
    kova(T(206, 122, 42, 40), N, null, 4, h); kova(E([174, 116, 206, 108, 242, 114, 238, 134, 206, 136, 176, 134], true), '#ffe2c4'); nokta(196, 122, 5); nokta(226, 121, 5); ciz2(184, 110, 202, 115); ciz2(238, 108, 220, 114);
    cek(E([166, 114, 130, 104, 112, 118, 84, 112]), '#ed1c24', 7); cek(E([166, 118, 134, 126, 118, 144]), '#ed1c24', 7); cek(E([180, 232, 206, 238, 238, 230]), '#ed1c24', 9); ciz2(208, 238, 214, 268, '#ed1c24', 7);
    yaz('ISKA: 6', 454, 18, 26, '#fff'); yaz('HİYAA', 254, 96, 26, '#fff200');
    tasir('NİNJA EĞİTİMİ 3. HAFTA', 176, 346, 27, '#fff', 604, 17);
  });

  resim('büyücü şapkası', '#fff', function () {
    beyaz();
    kova(E([40, 330, 200, 306, 430, 304, 604, 328, 590, 380, 320, 396, 60, 384], true), '#b97a57'); cek(E([80, 350, 240, 336, 420, 350, 570, 344]), '#880015', 2); cek(E([110, 372, 300, 362, 520, 372]), '#880015', 2);
    // şapka: ucu yorulup yana devrilmiş
    kova(E([176, 300, 214, 220, 238, 130, 288, 62, 356, 40, 424, 62, 462, 112, 446, 128, 410, 104, 372, 112, 384, 180, 412, 240, 446, 300, 310, 322], true), '#a349a4');
    cek(E([262, 118, 300, 130, 340, 116])); cek(E([256, 152, 290, 166]));
    kova(E([188, 268, 310, 294, 432, 266, 446, 300, 310, 328, 176, 302], true), '#ffc90e'); kova(D([292, 280, 330, 279, 332, 318, 292, 320], true), '#fff'); 
    kova(E([110, 310, 180, 298, 310, 326, 440, 296, 520, 306, 500, 340, 310, 362, 130, 344], true), '#a349a4');
    [[250, 222, 17], [336, 232, 20], [300, 180, 13], [330, 78, 13], [376, 210, 10], [232, 252, 8]].forEach(q => yildiz(q[0], q[1], q[2], '#fff200'));
    kova(E([286, 224, 304, 230, 306, 250, 288, 260, 298, 244], true), '#fff200', null, 3); 
    nokta(462, 126, 6, '#fff200'); ciz2(456, 116, 466, 140, '#7f7f7f', 2); kova(T(468, 150, 11), '#ffc90e', null, 3);
    // asa ve büyü
    ciz2(540, 356, 588, 226, SIYAH, 13); ciz2(540, 356, 546, 340, '#fff', 8); ciz2(583, 240, 588, 226, '#fff', 8);
    [['#ed1c24', 0, 0], ['#00a2e8', 24, -20], ['#ffc90e', -30, -26], ['#22b14c', 0, -54], ['#a349a4', -26, -72]].forEach(q => sprey(584 + q[1], 200 + q[2], 34, q[0], 130)); yildiz(590, 190, 13, '#fff200'); yildiz(548, 140, 10, '#fff200'); yildiz(600, 116, 9, '#fff200');
    // şapkanın altından çıkan kuyruk
    cek(E([134, 344, 96, 352, 76, 326, 92, 298, 72, 280]), '#7f7f7f', 9); goz(214, 338, 7); goz(236, 341, 7);
    yaz('ABRAKADAB', 14, 24, 25, '#a349a4'); yaz('RA', 14, 62, 25, '#a349a4'); yaz('OLMADI', 30, 122, 20, '#7f7f7f');
  });

  resim('robot arkadaşım', '#fff', function () {
    beyaz();
    kova(D([-6, 344, 646, 340, 646, 410, -6, 410], true), '#ffc90e'); for (let i = 0; i < 8; i++) ciz2(i * 90, 344, i * 90 - 24, 402, '#ff7f27', 2);
    // yumurta gövdeli, tekerlekli robot
    [[270, 338], [322, 346], [374, 338]].forEach(q => { kova(T(q[0], q[1], 21), '#7f7f7f'); kova(T(q[0], q[1], 8), '#fff', null, 3); });
    kova(E([252, 236, 280, 192, 324, 184, 370, 194, 396, 240, 388, 300, 350, 330, 296, 330, 258, 298], true), '#00a2e8');
    kova(E([324, 288, 286, 258, 292, 226, 312, 226, 324, 240, 338, 224, 358, 228, 360, 258], true), '#ed1c24');
    cek(E([256, 246, 220, 262, 196, 250])); cek(E([256, 258, 222, 276, 196, 262])); cek(E([394, 240, 436, 214, 454, 168])); cek(E([396, 254, 446, 226, 466, 174])); kova(D([444, 172, 438, 140, 452, 150, 460, 132, 468, 150, 482, 142, 474, 174], true), '#fff200');
    kova(D([306, 172, 342, 172, 340, 190, 308, 190], true), '#c3c3c3');
    kova(D([224, 58, 424, 50, 428, 168, 230, 174], true), '#fff200'); kova(E([246, 76, 330, 68, 406, 72, 410, 150, 330, 156, 248, 156], true), '#141414');
    ciz2(292, 92, 292, 116, '#b5e61d', 10); ciz2(362, 90, 362, 114, '#b5e61d', 10); cek(E([284, 128, 326, 146, 372, 126]), '#b5e61d', 6);
    cek(E([300, 54, 290, 30, 304, 18, 292, 4]), null, 3); cek(E([352, 52, 362, 28, 348, 18, 360, 4]), null, 3);
    kova(D([208, 96, 226, 94, 228, 136, 210, 138], true), '#c3c3c3'); kova(D([426, 90, 444, 88, 446, 130, 428, 132], true), '#c3c3c3');
    cop(142, 370, 174, { renk: '#22b14c', sac: '#141414', kol: [-0.32, 0.74, 0.3, 0.66] });
    // priz: kablosu yetişmiyor
    cek(E([390, 312, 440, 330, 466, 286, 500, 306, 520, 262]), null, 4); kova(D([510, 262, 532, 262, 532, 244, 510, 244], true), '#7f7f7f'); ciz2(515, 244, 515, 232); ciz2(527, 244, 527, 232); kova(T(560, 180, 26), '#fff'); nokta(551, 180, 4); nokta(569, 180, 4);
    yaz('YETİŞMİYO', 500, 118, 16, '#7f7f7f'); 
    [[214, 214, 9], [186, 190, 7]].forEach(q => { cek(E([q[0], q[1] + q[2], q[0] - q[2], q[1], q[0] - q[2] * 0.4, q[1] - q[2] * 0.7, q[0], q[1] - 2, q[0] + q[2] * 0.4, q[1] - q[2] * 0.7, q[0] + q[2], q[1], q[0], q[1] + q[2]]), '#ed1c24', 3); });
    yaz('EN İYİ', 18, 24, 26, '#3f48cc'); yaz('ARKADA', 18, 62, 26, '#3f48cc'); yaz('ŞIM', 18, 102, 26, '#3f48cc'); 
  });

  resim('robot köpek', '#fff', function () {
    beyaz();
    kova(E([-10, 336, 220, 330, 440, 340, 660, 330, 660, 420, -10, 420], true), '#b5e61d', '#22b14c');
    // kulübe
    kova(D([22, 340, 22, 220, 140, 218, 142, 340], true), '#b97a57'); kova(D([4, 224, 80, 152, 162, 220], true), '#ed1c24'); kova(E([54, 340, 54, 284, 82, 264, 110, 286, 110, 340], true), '#141414'); yaz('ŞARJ', 50, 226, 18, '#fff200');
    cek(E([110, 326, 160, 360, 206, 344, 226, 300]), '#ed1c24', 4);
    // yay kuyruk
    cek(D([236, 214, 214, 208, 232, 196, 206, 188, 226, 176, 200, 168, 218, 154, 194, 146])); nokta(192, 142, 9, '#ed1c24');
    // gövde ve bacaklar
    [[254, 300], [294, 304], [404, 304], [446, 298]].forEach((q, i) => { kova(D([q[0] - 9, q[1] - 14, q[0] - 8, 340, q[0] + 9, 340, q[0] + 9, q[1] - 14], true), '#7f7f7f'); kova(T(q[0], q[1] + 12, 9), '#fff', null, 3); kova(D([q[0] - 14, 340, q[0] - 14, 358 + i % 2 * 5, q[0] + 22, 358 + i % 2 * 5, q[0] + 18, 340], true), '#c3c3c3'); });
    kova(D([230, 202, 468, 194, 470, 296, 234, 302], true), '#99d9ea');
    [[244, 216], [454, 208], [246, 288], [456, 282]].forEach(q => { kova(T(q[0], q[1], 6), '#fff', null, 2.5); ciz2(q[0] - 3, q[1] + 3, q[0] + 3, q[1] - 3, null, 2); });
    kova(D([286, 220, 366, 218, 368, 276, 288, 278], true), '#fff'); for (let i = 0; i < 3; i++) kut(294 + i * 15, 228, 11, 42, i ? '#fff' : '#ed1c24'); ciz2(312, 228, 312, 270, '#c3c3c3', 2); ciz2(327, 228, 327, 270, '#c3c3c3', 2); ciz2(343, 228, 343, 270, '#c3c3c3', 2); kova(D([368, 236, 376, 236, 376, 260, 368, 260], true), '#7f7f7f', null, 3);
    ciz2(386, 224, 432, 222, null, 3); ciz2(386, 236, 432, 234, null, 3); ciz2(386, 248, 432, 246, null, 3);
    // kafa
    kova(D([450, 196, 478, 180, 490, 208, 466, 220], true), '#7f7f7f');
    kova(D([454, 86, 552, 80, 556, 112, 620, 116, 622, 166, 556, 172, 552, 186, 458, 190], true), '#99d9ea');
    kova(D([456, 90, 424, 100, 420, 160, 446, 166, 460, 130], true), '#7f7f7f'); ciz2(520, 82, 526, 50); nokta(527, 44, 8, '#ed1c24');
    kova(T(506, 122, 20), '#fff200'); kova(T(506, 122, 8), '#141414'); kova(D([606, 108, 632, 108, 632, 130, 606, 130], true), '#141414');
    cek(D([560, 146, 572, 154, 582, 145, 594, 154, 606, 145, 620, 150]), null, 3); kova(E([570, 170, 596, 168, 598, 196, 584, 206, 572, 194], true), '#ed1c24');
    kova(D([452, 184, 480, 200, 494, 186, 494, 202, 474, 216, 446, 200], true), '#ed1c24', null, 3); kova(T(484, 214, 9), '#ffc90e', null, 3);
    // kemik: kablolu
    kova(E([530, 344, 520, 332, 534, 326, 546, 338, 586, 336, 594, 322, 608, 330, 602, 342, 610, 354, 594, 360, 584, 348, 546, 352, 536, 364, 522, 356], true), '#fff');
    yaz('HAV.', 300, 64, 34); yaz('HAV.', 330, 112, 26); yaz('KARABAŞ 2.0', 18, 24, 26, '#3f48cc'); 
  });

  resim('uzay gemisi çizimi', '#f8f8f2', function () {
    // matematik defterinin arka sayfası: kareli kâğıt, mavi tükenmez
    kut(0, 0, 640, 400, '#fafaf4'); KAL = 3; TIT = 0.75;
    c.strokeStyle = 'rgba(90,150,200,.35)'; c.lineWidth = 1; for (let i = 0; i <= 640; i += 16) { c.beginPath(); c.moveTo(i + 0.5, 0); c.lineTo(i + 0.5, 400); c.stroke(); c.beginPath(); c.moveTo(0, i + 0.5); c.lineTo(640, i + 0.5); c.stroke(); }
    kut(47, 0, 1.5, 400, 'rgba(220,60,60,.6)'); for (let i = 0; i < 6; i++) { daire(20, 34 + i * 66, 9, '#6d6a66'); daire(21, 36 + i * 66, 7.5, '#4b4845'); }
    const M = '#23389b', K = '#c8242c', tara = (x, y, w, h, b) => { c.save(); c.globalAlpha = 0.6; karala(x, y, w, h, b || M, 1.6, 5); c.restore(); };
    // gövde yandan
    cek(E([124, 214, 170, 172, 270, 150, 400, 152, 500, 178, 560, 212, 500, 240, 400, 258, 270, 262, 170, 248, 124, 214], true), M);
    cek(E([400, 153, 424, 118, 470, 128, 506, 180]), M); ciz2(438, 124, 446, 160, M); ciz2(446, 160, 500, 178, M, 2); cop(464, 172, 40, { renk: M });
    cek(D([176, 170, 120, 96, 196, 92, 262, 152]), M); tara(140, 104, 56, 40); cek(D([176, 250, 116, 330, 200, 334, 268, 262]), M); tara(134, 286, 60, 42);
    [[186], [208], [230]].forEach((q, i) => { cek(D([124 - i % 2 * 5, q[0], 92, q[0] - 6, 92, q[0] + 18, 124 - i % 2 * 5, q[0] + 14], true), M); cek(E([90, q[0] - 2, 66, q[0] + 5, 90, q[0] + 13]), K); ciz2(84, q[0] + 5, 56, q[0] + 5, K, 2); });
    [[290, 200], [334, 198], [378, 200]].forEach(q => { cek(T(q[0], q[1], 14), M); cek(T(q[0], q[1], 9), M, 1.6); }); cek(D([206, 184, 246, 182, 246, 250, 206, 246]), M); nokta(238, 218, 2.5, M);
    cek(D([330, 260, 340, 296, 430, 298, 430, 286, 352, 282, 350, 258]), M); cek(D([436, 280, 462, 292, 436, 304]), K); ciz2(468, 292, 520, 294, K); ciz2(530, 294, 580, 296, K); ciz2(590, 296, 612, 297, K);
    ciz2(330, 150, 322, 100, M); cek(E([296, 90, 322, 108, 350, 86]), M); ciz2(322, 104, 324, 78, M);
    // yanlış çizip karaladığı yer
    karala(536, 60, 60, 34, M, 2.4, 5); karala(540, 66, 52, 30, M, 2.4, 7);
    const ok = (x1, y1, x2, y2) => { ciz2(x1, y1, x2, y2, K, 2); const a = Math.atan2(y2 - y1, x2 - x1); ciz2(x2, y2, x2 - Math.cos(a - 0.5) * 9, y2 - Math.sin(a - 0.5) * 9, K, 2); ciz2(x2, y2, x2 - Math.cos(a + 0.5) * 9, y2 - Math.sin(a + 0.5) * 9, K, 2); };
    yaz('LAZER', 480, 312, 17, K); yaz('TUVALET', 214, 352, 17, K); ok(262, 344, 230, 240); yaz('ANNEM ARARSA', 350, 60, 15, K); yaz('ÇEKMİYOR', 350, 82, 15, K); ok(346, 80, 330, 96);
    yaz('BEN', 540, 134, 17, K); ok(534, 144, 484, 152); yaz('CİPS DEPOSU', 380, 346, 17, K); ok(420, 340, 340, 214);
    yaz('GEMİM', 64, 18, 28, M, 3.4); yaz('125+48=163', 470, 18, 15, '#777', 1.8); yaz('173', 566, 40, 15, K, 2);
    let g = c.createLinearGradient(0, 0, 70, 0); g.addColorStop(0, 'rgba(0,0,0,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); kut(0, 0, 70, 400, g);
  });

  resim('gezegenim', '#141432', function () {
    beyaz('#1b1a3c'); const h = true;
    for (let i = 0; i < 60; i++) nokta(ar(0, 640), ar(0, 400), ar(1, 2.2), '#fff');
    [[56, 170, 12], [560, 70, 16], [600, 250, 11], [110, 330, 13], [500, 356, 10]].forEach(q => yildiz(q[0], q[1], q[2], '#fff200', h));
    // halkanın arkası, gezegen, halkanın önü
    TIT = 0.8; const on = E([150, 214, 110, 260, 176, 296, 320, 300, 466, 270, 530, 220, 492, 190]);
    kova(T(320, 226, 128), '#b5e61d', null, 4, h);
    kova(E([214, 170, 250, 150, 280, 176, 268, 210, 226, 216], true), '#00a2e8', '#00a2e8', 3); kova(E([340, 300, 372, 280, 410, 292, 386, 324, 346, 330], true), '#00a2e8', '#00a2e8', 3);
    cek(on, '#fff', 27); cek(on, SIYAH, 23); cek(on, '#ff7f27', 15); cek(on, '#fff200', 4); TIT = 1;
    // ev, ağaç, kurbağa, bayrak, kale direği: hepsi yüzeye dik durmaya çalışıyor
    const dik = (a, f) => { c.save(); c.translate(320 + Math.cos(a) * 124, 226 + Math.sin(a) * 124); c.rotate(a + PI / 2); f(); c.restore(); };
    dik(-2.35, () => { kova(D([-28, 0, -26, -40, 26, -40, 28, 0], true), '#ffaec9', null, 4, h); kova(D([-36, -38, 0, -72, 36, -40], true), '#ed1c24', null, 4, h); kova(D([-8, 0, -8, -22, 8, -22, 8, 0], true), '#b97a57', null, 3); });
    dik(-1.62, () => { cek(T(0, 0, 1), SIYAH); kova(E([-34, -2, -36, -34, -18, -54, 18, -54, 36, -34, 34, -2, 0, 4], true), '#22b14c', null, 4, h); goz(-16, -56, 12, 1, 2); goz(16, -57, 12, -2, 2); cek(E([-20, -28, 0, -18, 22, -30])); kova(D([-20, -70, -24, -92, -8, -80, 0, -96, 9, -80, 24, -90, 20, -68], true), '#ffc90e', null, 3, h); });
    dik(-0.95, () => { ciz2(0, 0, 0, -78, '#fff', 9); ciz2(0, 0, 0, -78, SIYAH, 4); kova(D([0, -80, 62, -72, 60, -36, 0, -42], true), '#ed1c24', null, 4, h); yaz('BEN', 8, -68, 17, '#fff', 3); });
    dik(-0.35, () => { kova(D([-7, 0, -5, -30, 6, -30, 8, 0], true), '#b97a57', null, 4, h); kova(E([-28, -30, -30, -54, 0, -76, 30, -54, 26, -28, 0, -24], true), '#22b14c', null, 4, h); [[-10, -50], [12, -44], [2, -62]].forEach(q => nokta(q[0], q[1], 4, '#ed1c24')); });
    yaz('GEZEGENİM', 18, 22, 30, '#fff'); yaz('NÜFUS 1', 18, 70, 20, '#99d9ea'); yaz('KURBAĞA SAYILMIYO', 18, 366, 18, '#99d9ea');
    kova(T(590, 346, 24), '#c3c3c3', null, 4, h); nokta(582, 340, 5, '#7f7f7f'); nokta(598, 354, 4, '#7f7f7f');
  });

  resim('yarış arabası', '#fff', function () {
    beyaz();
    kova(D([-6, 290, 646, 284, 646, 410, -6, 410], true), '#7f7f7f'); for (let i = 0; i < 6; i++) kova(D([10 + i * 112, 372, 76 + i * 112, 370, 70 + i * 112, 382, 4 + i * 112, 384], true), '#fff', '#fff', 1);
    for (let i = 0; i < 17; i++) kut(i * 40, 278, 20, 14, '#ed1c24'), kut(i * 40 + 20, 278, 20, 14, '#fff'); ciz2(-4, 278, 644, 277, null, 3); ciz2(-4, 292, 644, 291, null, 3);
    // egzoz: sprey
    [[52, 300, 40], [22, 270, 34], [86, 316, 26]].forEach(q => sprey(q[0], q[1], q[2], '#c3c3c3', 260)); sprey(40, 290, 36, '#7f7f7f', 160);
    kova(D([130, 292, 92, 280, 104, 296, 70, 304, 104, 312, 92, 328, 134, 316], true), '#ff7f27', '#ed1c24', 3);
    // gövde
    kova(D([126, 246, 122, 200, 86, 196, 88, 176, 178, 172, 180, 192, 158, 196, 170, 246], true), '#3f48cc');
    kova(E([124, 316, 128, 256, 200, 238, 262, 230, 372, 232, 470, 262, 588, 288, 606, 318, 560, 330, 340, 334, 160, 332], true), '#ed1c24');
    kova(D([540, 316, 622, 314, 624, 336, 536, 338], true), '#3f48cc'); cek(E([140, 300, 300, 296, 460, 298, 590, 304]), '#fff', 7);
    kova(E([256, 234, 276, 210, 372, 208, 392, 238], true), '#99d9ea');
    // pilot: kafası arabadan büyük
    kova(E([268, 226, 256, 160, 290, 112, 346, 108, 382, 148, 380, 210, 366, 228], true), '#fff200'); kova(E([302, 150, 380, 146, 392, 186, 304, 192], true), '#99d9ea'); nokta(338, 170, 5); nokta(364, 168, 5); ciz2(330, 156, 344, 162, null, 3); ciz2(374, 154, 360, 161, null, 3); cek(E([330, 208, 352, 214, 370, 206]), null, 3); ciz2(262, 142, 380, 140, '#ed1c24', 7);
    kova(T(330, 280, 27), '#fff'); yaz('7', 320, 264, 30, null, 5);
    // tekerlekler: hiçbiri yuvarlak değil
    kova(E([172, 330, 178, 290, 216, 282, 252, 304, 250, 352, 210, 372, 176, 356], true), '#141414'); kova(T(212, 328, 17), '#c3c3c3'); ciz2(200, 320, 224, 336, null, 3); ciz2(202, 338, 222, 318, null, 3);
    kova(E([440, 326, 452, 296, 484, 290, 516, 304, 520, 344, 494, 366, 456, 362], true), '#141414'); kova(T(480, 328, 14), '#c3c3c3'); ciz2(470, 320, 490, 336, null, 3); ciz2(470, 338, 490, 320, null, 3);
    [[20, 216, 84, 214], [4, 240, 104, 238], [36, 150, 74, 150], [190, 150, 236, 148], [176, 206, 226, 204]].forEach(q => ciz2(q[0], q[1], q[2], q[3], null, 3));
    // bitiş bayrağı
    ciz2(560, 270, 552, 70, '#b97a57', 6); for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) kut(456 + x * 19, 70 + y * 17 + x * 0.6, 19, 17, (x + y) % 2 ? '#141414' : '#fff'); cek(D([456, 70, 552, 70, 552, 140, 456, 138], true));
    yaz('VIN', 24, 72, 30, '#ed1c24'); yaz('NNN', 98, 62, 38, '#ed1c24'); yaz('NN', 204, 48, 46, '#ed1c24'); yaz('1.', 582, 84, 30, '#ffc90e');
  });

  resim('tarif defteri', '#c9b79a', function () {
    // tezgâh üstünde açık defter
    let g = c.createLinearGradient(0, 0, 640, 400); g.addColorStop(0, '#d9c8ab'); g.addColorStop(1, '#b89f7c'); kut(0, 0, 640, 400, g);
    for (let i = 0; i < 900; i++) { c.fillStyle = r() < 0.5 ? 'rgba(90,60,30,.12)' : 'rgba(255,255,255,.16)'; c.fillRect(ar(0, 640), ar(0, 400), ar(1, 4), ar(1, 3)); }
    KAL = 2; c.save(); c.translate(320, 200); c.rotate(-0.025); c.translate(-320, -200);
    c.save(); c.shadowColor = 'rgba(40,20,0,.55)'; c.shadowBlur = 26; c.shadowOffsetY = 12; kut(36, 24, 568, 354, '#8e3b46'); c.restore(); kut(42, 30, 556, 342, '#e8dfc9');
    [[46, 32, 272, 1], [322, 32, 272, -1]].forEach(q => {
      kut(q[0], q[1], q[2], 336, '#fdf8ea'); c.strokeStyle = 'rgba(100,140,190,.42)'; c.lineWidth = 1; for (let y = 74; y < 366; y += 22) { c.beginPath(); c.moveTo(q[0], y + 0.5); c.lineTo(q[0] + q[2], y + 0.5); c.stroke(); }
      g = q[3] > 0 ? c.createLinearGradient(318, 0, 250, 0) : c.createLinearGradient(322, 0, 390, 0); g.addColorStop(0, 'rgba(80,50,20,.38)'); g.addColorStop(0.3, 'rgba(80,50,20,.12)'); g.addColorStop(1, 'rgba(80,50,20,0)'); kut(q[0], q[1], q[2], 336, g);
    });
    for (let y = 46; y < 366; y += 16) { kut(312, y, 16, 3, '#9a9a9a'); kut(312, y, 16, 1, '#e6e6e6'); }
    // yağ lekesi, çay bardağı izi
    [[250, 300, 30], [276, 268, 14], [228, 336, 10]].forEach(q => { g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2]); g.addColorStop(0, 'rgba(214,170,70,.30)'); g.addColorStop(0.9, 'rgba(204,150,50,.34)'); g.addColorStop(1, 'rgba(204,150,50,0)'); kut(q[0] - q[2], q[1] - q[2], q[2] * 2, q[2] * 2, g); });
    c.strokeStyle = 'rgba(140,70,20,.30)'; c.lineWidth = 5; c.beginPath(); c.arc(548, 86, 34, 0.4, 5.6); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(548, 86, 30, 1, 6); c.stroke();
    const M = '#27418f'; TIT = 0.5;
    yaz('ISLAK KEK', 92, 47, 20, '#b3202c', 2.6); ciz2(90, 72, 246, 71, '#b3202c', 2);
    ['3 YUMURTA', '1 BARDAK ŞEKER', '1 BARDAK SÜT', '1 BARDAK YAĞ', '3 KAŞIK KAKAO', '1 KABARTMA TOZU', '1 VANİLYA', 'UN: ALDIĞI KADAR'].forEach((q, i) => { yaz(q, 74, 82 + i * 22, 12.5, M, 1.8); nokta(62, 90 + i * 22, 2.2, M); });
    cek(E([72, 252, 150, 254, 230, 250]), '#b3202c', 1.8); yaz('NE KADAR ALIYO', 76, 266, 12.5, '#b3202c', 1.8); yaz('SÖYLEMİYO', 76, 288, 12.5, '#b3202c', 1.8);
    ['ŞEKERLE YUMURTAYI', 'ÇIRP. HEPSİNİ KAT.', '180 DERECE 35 DK.', 'SOSU SICAK DÖK.'].forEach((q, i) => yaz(q, 336, 60 + i * 22, 12.5, M, 1.8)); yaz('KAPAĞI AÇMA DEFNE', 336, 148, 12.5, '#b3202c', 1.8);
    // Defne'nin pastel boyayla kek katkısı
    c.save(); c.globalAlpha = 0.85; TIT = 1; const p = (n, q, k) => { const e = E(n); cek(e, q, k || 5); };
    karala(372, 268, 150, 58, '#7a4524', 6, 6); karala(376, 246, 142, 18, '#f07fa8', 6, 6); p([368, 250, 366, 330, 526, 330, 524, 248], '#7a4524'); p([366, 250, 390, 236, 420, 248, 450, 234, 480, 248, 526, 244], '#f07fa8', 7); [[400, '#e2403a'], [446, '#2f9e5b'], [492, '#3b7bd1']].forEach(q => { p([q[0], 238, q[0] + 1, 204], q[1], 6); p([q[0] + 1, 198, q[0] - 3, 190, q[0] + 2, 180], '#f5a623', 5); }); c.restore(); TIT = 0.8; yaz('DEFNE', 498, 342, 15, '#e2403a', 3);
    c.restore();
    // tahta kaşık
    c.save(); c.translate(600, 300); c.rotate(0.5); c.shadowColor = 'rgba(40,20,0,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 7; g = c.createLinearGradient(-10, 0, 12, 0); g.addColorStop(0, '#d9a868'); g.addColorStop(1, '#a4713a'); c.fillStyle = g; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-5, 180); c.lineTo(6, 180); c.lineTo(7, 0); c.closePath(); c.fill(); c.beginPath(); c.ellipse(0, -34, 23, 38, 0, 0, TAU); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = 'rgba(90,45,15,.75)'; c.beginPath(); c.ellipse(1, -36, 16, 29, 0, 0, TAU); c.fill(); c.restore();
  });

  /* ---------- yedek Paint resimleri (oyuncunun uydurduğu .png adları için) ---------- */
  resim('paint1', '#fff', function () { // evimiz
    beyaz();
    gunes(20, 18, 46);
    kova(E([-10, 320, 200, 312, 420, 322, 660, 310, 660, 420, -10, 420], true), '#22b14c', '#22b14c');
    kova(D([196, 334, 198, 184, 400, 178, 404, 336], true), '#ffc90e'); kova(D([340, 112, 340, 70, 368, 70, 370, 132], true), '#880015'); kova(D([170, 190, 296, 84, 430, 180], true), '#ed1c24');
    sprey(362, 46, 16, '#7f7f7f', 110); sprey(384, 24, 20, '#7f7f7f', 110);
    kova(D([278, 336, 278, 262, 326, 260, 328, 336], true), '#b97a57'); nokta(318, 300, 4, '#ffc90e');
    [[214, 206], [346, 204]].forEach(q => { kova(D([q[0], q[1], q[0] + 42, q[1] - 2, q[0] + 43, q[1] + 38, q[0] + 1, q[1] + 40], true), '#99d9ea'); ciz2(q[0] + 21, q[1], q[0] + 21, q[1] + 38, null, 3); ciz2(q[0], q[1] + 19, q[0] + 42, q[1] + 18, null, 3); });
    kova(E([506, 330, 512, 250, 500, 210, 536, 210, 532, 260, 542, 330], true), '#b97a57'); kova(E([444, 200, 440, 140, 486, 92, 540, 80, 592, 118, 604, 180, 560, 218, 486, 222], true), '#22b14c'); [[480, 150], [520, 120], [566, 154], [530, 186], [490, 196]].forEach(q => nokta(q[0], q[1], 8, '#ed1c24'));
    cop(48, 382, 132, { renk: '#3f48cc', sac: '#141414' }); cop(110, 382, 118, { renk: '#a349a4', sac: '#b97a57', uzun: true, etek: '#a349a4' }); cop(162, 386, 60, { renk: '#ff7f27', etek: '#ffaec9', sac: '#b97a57', uzun: true }); cop(434, 388, 86, { renk: '#ed1c24', sac: '#141414' });
    // köpek mi sandalye mi
    kova(D([478, 352, 540, 350, 540, 368, 480, 370], true), '#b97a57'); [484, 498, 522, 536].forEach(x => ciz2(x, 368, x, 388)); kova(T(550, 344, 14, 12), '#b97a57'); nokta(554, 342, 2.4); nokta(564, 346, 3); ciz2(480, 354, 466, 338); yaz('KÖPEK', 566, 368, 14);
    yaz('ANNEM', 78, 236, 14); yaz('BABAM', 14, 220, 14); yaz('BEN', 446, 284, 15, '#ed1c24'); yaz('EVİMİZ', 128, 30, 30, '#3f48cc');
  });

  resim('paint2', '#fff', function () { // kedi
    beyaz();
    kova(E([90, 372, 190, 340, 400, 338, 520, 366, 420, 394, 180, 396], true), '#c8bfe7', '#a349a4');
    cek(E([398, 330, 470, 344, 506, 290, 478, 232, 510, 196]), SIYAH, 24); cek(E([398, 330, 470, 344, 506, 290, 478, 232, 510, 196]), '#ff7f27', 16);
    kova(E([300, 178, 356, 214, 396, 290, 402, 350, 340, 366, 250, 366, 204, 344, 216, 280, 250, 216], true), '#ff7f27'); kova(E([304, 232, 336, 280, 336, 350, 270, 350, 268, 280], true), '#fff');
    kova(E([238, 340, 270, 338, 282, 372, 226, 376], true), '#ff7f27'); kova(E([322, 340, 356, 336, 372, 370, 318, 376], true), '#ff7f27'); [242, 256, 334, 350].forEach(x => ciz2(x, 360, x, 373, null, 3));
    kova(D([204, 110, 200, 34, 258, 74], true), '#ff7f27'); kova(D([342, 72, 402, 28, 400, 112], true), '#ff7f27'); kova(D([214, 86, 212, 54, 238, 74], true), '#ffaec9', null, 2); kova(D([362, 74, 390, 50, 390, 84], true), '#ffaec9', null, 2);
    kova(E([300, 62, 370, 74, 412, 126, 394, 184, 334, 212, 262, 208, 208, 180, 192, 124, 234, 76], true), '#ff7f27');
    [[282, 64, 284, 90], [300, 62, 300, 94], [318, 64, 316, 90], [394, 130, 374, 134], [396, 150, 376, 150], [206, 130, 226, 134], [206, 150, 226, 150], [370, 260, 392, 256], [376, 286, 398, 284], [230, 270, 214, 266]].forEach(q => ciz2(q[0], q[1], q[2], q[3], '#880015', 6));
    kova(E([236, 128, 258, 110, 282, 130, 260, 146], true), '#b5e61d'); kova(E([322, 130, 346, 108, 370, 126, 346, 146], true), '#b5e61d'); ciz2(260, 116, 260, 140, null, 7); ciz2(346, 114, 346, 140, null, 7);
    kova(D([290, 152, 314, 152, 302, 166], true), '#ffaec9', null, 3); cek(E([302, 166, 288, 182, 268, 176])); cek(E([302, 166, 318, 182, 338, 174]));
    [[252, 164, 150, 146], [252, 172, 146, 178], [354, 162, 456, 140], [354, 170, 460, 172]].forEach(q => ciz2(q[0], q[1], q[2], q[3], null, 2));
    yaz('KÖPEK', 28, 34, 28, '#7f7f7f'); ciz2(20, 54, 146, 44, '#ed1c24', 5); yaz('KEDİ', 28, 76, 28, '#ed1c24'); yaz('MIRRR', 470, 74, 24);
    kova(D([530, 340, 612, 338, 600, 372, 542, 374], true), '#00a2e8'); yaz('MAMA', 540, 348, 15, '#fff'); [[546, 334], [560, 328], [574, 332], [590, 330]].forEach(q => nokta(q[0], q[1], 7, '#b97a57'));
  });

  resim('paint3', '#99d9ea', function () { // penguen
    beyaz('#c5ecf5'); const h = true;
    kova(E([-10, 300, 120, 292, 300, 306, 480, 294, 660, 304, 660, 420, -10, 420], true), '#fff', '#00a2e8');
    kova(E([440, 302, 446, 226, 500, 186, 566, 200, 606, 250, 612, 304], true), '#fff', '#00a2e8', 4); kova(E([486, 306, 490, 262, 520, 246, 552, 264, 556, 306], true), '#3f48cc', '#00a2e8'); [[450, 262, 484, 262], [470, 226, 506, 230], [534, 222, 580, 232], [560, 268, 606, 268], [516, 190, 514, 226]].forEach(q => ciz2(q[0], q[1], q[2], q[3], '#00a2e8', 3));
    kova(E([232, 330, 206, 250, 214, 160, 240, 84, 286, 60, 334, 84, 356, 160, 364, 250, 340, 332, 286, 348], true), '#141414', null, 4, h);
    kova(E([286, 118, 330, 180, 336, 270, 314, 326, 260, 326, 234, 270, 242, 180], true), '#fff'); kova(E([286, 124, 262, 88, 240, 110, 254, 146, 286, 150, 318, 146, 332, 108, 310, 86], true), '#fff', '#fff', 1);
    goz(266, 112, 13, 3, 2); goz(308, 110, 15, -3, 2); kova(D([266, 130, 312, 128, 288, 158], true), '#ff7f27'); ciz2(272, 137, 306, 136, null, 2);
    kova(E([214, 184, 178, 230, 156, 274, 176, 280, 212, 246], true), '#141414', null, 4, h); kova(E([356, 180, 402, 160, 428, 118, 442, 132, 422, 184, 364, 222], true), '#141414', null, 4, h);
    kova(E([236, 338, 270, 338, 276, 364, 214, 366], true), '#ff7f27'); kova(E([300, 338, 334, 334, 356, 362, 296, 366], true), '#ff7f27');
    kova(E([226, 160, 286, 178, 346, 158, 352, 180, 286, 200, 222, 182], true), '#ed1c24'); kova(D([318, 186, 344, 182, 356, 262, 328, 266], true), '#ed1c24'); [0, 1, 2].forEach(i => ciz2(334 + i * 9, 264, 336 + i * 9, 278, '#ed1c24', 3)); [250, 286, 320].forEach(x => ciz2(x, 170, x - 2, 192, '#fff', 4));
    kova(E([80, 372, 70, 344, 96, 330, 130, 340, 150, 352, 176, 336, 172, 374, 148, 362, 110, 376], true), '#7092be'); nokta(88, 348, 3); 
    yaz('PENGU', 30, 30, 36, '#3f48cc'); yaz('ÜŞÜMÜYO', 416, 48, 24, '#3f48cc'); yaz('ATKI ANNEMİN', 416, 86, 17, '#ed1c24');
    for (let i = 0; i < 26; i++) nokta(ar(0, 640), ar(0, 290), ar(2, 4), '#fff');
  });

  resim('paint4', '#fff', function () { // maç
    beyaz();
    kova(D([-6, 250, 646, 246, 646, 410, -6, 410], true), '#22b14c', '#22b14c'); [60, 210, 360].forEach(x => kova(D([x, 252, x + 70, 252, x + 30, 396, x - 60, 396], true), '#b5e61d', '#b5e61d', 1)); cek(E([-6, 300, 60, 330, 30, 400]), '#fff');
    // kale ve file
    for (let i = 1; i < 9; i++) ciz2(408 + i * 23, 136, 404 + i * 24, 324, '#c3c3c3', 2); for (let i = 1; i < 8; i++) ciz2(408, 136 + i * 24, 614, 134 + i * 24, '#c3c3c3', 2);
    cek(D([406, 332, 408, 134, 616, 130, 620, 330]), SIYAH, 11); cek(D([406, 332, 408, 134, 616, 130, 620, 330]), '#fff', 5);
    cop(520, 334, 130, { renk: '#ff7f27', sac: '#b97a57', kol: [-0.42, 0.9, 0.44, 0.8], yuz: 'o' }); kova(T(466, 218, 10), '#fff200', null, 3); kova(T(578, 230, 10), '#fff200', null, 3); yaz('BERKE', 484, 346, 18, '#fff');
    // şut çeken: uzamış bacak
    ciz2(172, 210, 170, 284, '#ed1c24', 9); ciz2(170, 284, 148, 368, SIYAH); ciz2(170, 284, 268, 296, SIYAH); kova(E([262, 286, 296, 280, 300, 296, 266, 306], true), '#3f48cc', null, 3); ciz2(172, 224, 122, 250, '#ed1c24'); ciz2(172, 224, 222, 200, '#ed1c24'); kova(T(172, 180, 29), '#ffe2c4'); for (let i = -3; i < 4; i++) ciz2(172 + i * 8, 156, 176 + i * 11, 138, null, 3); nokta(166, 178, 3); nokta(184, 177, 3); cek(E([160, 190, 174, 200, 190, 188]), '#ed1c24', 3); yaz('10', 162, 236, 16, SIYAH, 2.4);
    // top kaleyi aşmış
    cek(E([292, 272, 340, 170, 408, 92, 482, 56]), '#7f7f7f', 2); kova(T(512, 48, 24), '#fff'); kova(D([504, 40, 518, 38, 524, 50, 512, 60, 500, 52], true), '#141414', null, 2); ciz2(504, 40, 498, 30, null, 2); ciz2(518, 38, 524, 28, null, 2); ciz2(524, 50, 535, 54, null, 2); ciz2(512, 60, 510, 70, null, 2);
    yaz('GOOOOOL', 26, 28, 38, '#ed1c24'); yaz('DEĞİLMİŞ', 60, 86, 20, '#7f7f7f'); yaz('BEN', 60, 176, 20, '#ed1c24'); bulut(588, 96, 0.6);
  });

  resim('paint5', '#fff', function () { // otoportre
    beyaz('#c8bfe7');
    kova(E([70, 420, 110, 340, 230, 312, 320, 326, 410, 312, 530, 342, 570, 420], true), '#22b14c'); kova(D([284, 290, 356, 290, 362, 334, 320, 356, 280, 332], true), '#ffe2c4'); karala(120, 366, 400, 12, '#fff200', 5, 14);
    kova(E([176, 180, 146, 166, 138, 206, 164, 232, 184, 220], true), '#ffe2c4'); kova(E([460, 176, 496, 158, 504, 204, 478, 230, 456, 220], true), '#ffe2c4');
    kova(E([320, 58, 416, 78, 466, 160, 452, 246, 390, 304, 318, 316, 242, 300, 186, 240, 176, 156, 230, 80], true), '#ffe2c4');
    kova(D([172, 170, 160, 96, 190, 104, 196, 46, 230, 74, 254, 20, 288, 58, 324, 10, 350, 56, 396, 24, 402, 74, 446, 60, 440, 104, 480, 110, 468, 176, 440, 130, 396, 142, 370, 112, 320, 138, 286, 108, 244, 144, 214, 126], true), '#b97a57');
    kova(T(254, 186, 45, 38), '#fff'); kova(T(386, 184, 41, 42), '#fff'); ciz2(299, 184, 346, 184); nokta(264, 192, 10); nokta(376, 192, 13); cek(E([216, 134, 250, 126, 288, 138]), '#880015', 8); cek(E([352, 136, 390, 120, 424, 132]), '#880015', 8);
    cek(E([322, 190, 306, 230, 334, 234])); cek(E([246, 254, 316, 284, 398, 248]), '#ed1c24', 5); kova(D([302, 276, 318, 279, 317, 296, 302, 294], true), '#fff', null, 3); 
    [[222, 236], [236, 246], [216, 250], [412, 238], [426, 230], [424, 248]].forEach(q => nokta(q[0], q[1], 2.6, '#ff7f27')); sprey(230, 244, 26, '#ff8fb8', 130); sprey(416, 240, 26, '#ff8fb8', 130);
    yaz('BEN', 28, 28, 40, '#ed1c24'); yaz('GÖZLÜK YENİ', 492, 268, 14); cek(E([516, 262, 500, 226, 432, 200]), null, 2); yaz('SAÇ ÖYLE', 508, 56, 16); yaz('DEĞİL', 508, 82, 16);
  });

  resim('paint6', '#fff', function () { // balina ve gemi
    beyaz('#99d9ea'); const h = true;
    gunes(586, 50, 28);
    kova(E([-10, 214, 60, 200, 130, 216, 200, 202, 270, 216, 340, 200, 410, 216, 480, 200, 550, 216, 660, 202, 660, 420, -10, 420], true), '#00a2e8', '#3f48cc', 4, h);
    kova(D([392, 168, 590, 160, 562, 226, 420, 230], true), '#b97a57', null, 4, h); ciz2(488, 164, 484, 40, SIYAH, 6); kova(D([494, 46, 566, 130, 494, 138], true), '#fff', null, 4, h); kova(D([478, 56, 478, 134, 424, 132], true), '#ed1c24', null, 4, h); [430, 470, 510, 546].forEach(x => kova(T(x, 196, 9), '#fff200', null, 3)); cop(446, 166, 56, { kol: [-0.34, 0.85, 0.34, 0.85], yuz: 'o' });
    kova(E([54, 296, 64, 236, 130, 190, 220, 188, 290, 224, 330, 276, 382, 270, 396, 226, 428, 246, 462, 226, 456, 274, 412, 300, 360, 336, 270, 360, 150, 364, 76, 344], true), '#7092be', null, 4, h);
    kova(E([58, 310, 130, 322, 230, 312, 320, 322, 270, 356, 150, 361, 78, 342], true), '#fff', null, 3); [100, 134, 168, 202, 236].forEach(x => cek(E([x, 326, x + 8, 342, x + 22, 356]), '#7f7f7f', 2)); cek(E([58, 306, 110, 306, 142, 284]));
    goz(150, 262, 15, -3, 2); kova(E([208, 304, 250, 300, 262, 344, 226, 352], true), '#7092be'); 
    [[178, 184, 150, 120, 104, 110, 92, 136], [180, 184, 180, 110, 180, 88, 172, 70], [184, 184, 208, 120, 250, 108, 266, 134]].forEach(q => cek(E(q), '#fff', 9)); [[178, 184, 150, 120, 104, 110, 92, 136], [180, 184, 180, 110, 180, 88, 172, 70], [184, 184, 208, 120, 250, 108, 266, 134]].forEach(q => cek(E(q), '#3f48cc', 4));
    [[520, 320], [580, 360], [470, 372]].forEach((q, i) => { kova(E([q[0], q[1], q[0] + 20, q[1] - 14, q[0] + 40, q[1], q[0] + 56, q[1] - 12, q[0] + 54, q[1] + 14, q[0] + 40, q[1] + 2, q[0] + 20, q[1] + 14], true), ['#ff7f27', '#fff200', '#ed1c24'][i], null, 3, h); nokta(q[0] + 12, q[1] - 2, 2.4); });
    yaz('SELAM', 40, 40, 28, '#3f48cc'); yaz('İMDAAT', 300, 44, 24, '#ed1c24'); cek(E([378, 78, 404, 92, 428, 112]), '#ed1c24', 3);
  });

  /* ================= (b) EKRAN GÖRÜNTÜLERİ ================= */
  function kutu(x, y, w, h, q, renk, kenar) {
    c.beginPath(); c.roundRect(x, y, w, h, q);
    if (renk) { c.fillStyle = renk; c.fill(); }
    if (kenar) { c.strokeStyle = kenar; c.lineWidth = 1; c.stroke(); }
  }
  function yz(m, x, y, b, renk, kalin, hiza) { c.font = (kalin || 400) + ' ' + b + 'px ' + F; c.fillStyle = renk || '#1f1f1f'; c.textAlign = hiza || 'left'; c.fillText(m, x, y); c.textAlign = 'left'; }
  function golgeli(f, b, y) { c.save(); c.shadowColor = 'rgba(0,0,0,.38)'; c.shadowBlur = b || 22; c.shadowOffsetY = y === undefined ? 8 : y; f(); c.restore(); }
  function dikey(y1, y2) { const g = c.createLinearGradient(0, y1, 0, y2); for (let i = 2; i < arguments.length; i++) g.addColorStop((i - 2) / (arguments.length - 3), arguments[i]); return g; }
  function isik(x, y, q, renk0, renk1) { const g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, renk0); g.addColorStop(1, renk1); return g; }
  function cz(n, renk, k) { c.strokeStyle = renk; c.lineWidth = k || 1.4; c.beginPath(); for (let i = 0; i < n.length; i += 2) i ? c.lineTo(n[i], n[i + 1]) : c.moveTo(n[0], n[1]); c.stroke(); }
  function pencere(x, y, w, h, baslik, simge) { // kendi arayüzümüzün penceresi
    golgeli(() => kutu(x, y, w, h, 8, '#fff')); kutu(x + 0.5, y + 0.5, w - 1, h - 1, 8, null, 'rgba(0,0,0,.22)');
    c.save(); c.beginPath(); c.roundRect(x + 1, y + 1, w - 2, 29, [7, 7, 0, 0]); c.fillStyle = '#eef2f8'; c.fill(); c.restore();
    if (simge) kutu(x + 10, y + 9, 12, 12, 3, simge);
    yz(baslik, x + (simge ? 28 : 12), y + 19.5, 11, '#333'); const s = x + w;
    cz([s - 78, y + 16, s - 69, y + 16], '#444'); c.strokeStyle = '#444'; c.strokeRect(s - 50, y + 11.5, 8, 8); cz([s - 22, y + 11, s - 13, y + 20], '#444'); cz([s - 13, y + 11, s - 22, y + 20], '#444');
  }
  function kagit() { // masaüstü zemini: gece mavisi dalgalar
    kut(0, 0, 640, 400, dikey(0, 400, '#1c3f7c', '#3c74b8', '#e2a48f'));
    kut(0, 0, 640, 400, isik(470, 250, 260, 'rgba(255,226,180,.75)', 'rgba(255,226,180,0)'));
    [['#35558f', 270, 26, 0.4], ['#27437a', 300, 30, 1.9], ['#182c5a', 338, 22, 3.4]].forEach(q => { c.fillStyle = q[0]; c.beginPath(); c.moveTo(0, 400); for (let x = 0; x <= 640; x += 8) c.lineTo(x, q[1] + Math.sin(x / 95 + q[3]) * q[2] + Math.sin(x / 37 + q[3] * 2) * q[2] * 0.25); c.lineTo(640, 400); c.fill(); });
  }
  function cubuk(saat) { // görev çubuğu
    kut(0, 372, 640, 28, 'rgba(236,242,250,.93)');
    kutu(222, 378, 16, 16, 5, '#3a6fd8'); kutu(226, 382, 8, 8, 2, '#fff');
    ['#f0b429', '#2f9e5b', '#d6503f', '#7a57c9', '#2b9bc4'].forEach((q, i) => { kutu(250 + i * 25, 378, 16, 16, 4, q); kut(255 + i * 25, 382, 6, 2, 'rgba(255,255,255,.8)'); kut(255 + i * 25, 386, 6, 2, 'rgba(255,255,255,.6)'); });
    yz(saat, 630, 384, 8.5, '#222', 400, 'right'); yz('12.03.2025', 630, 395, 8.5, '#222', 400, 'right');
    kutu(556, 382, 15, 8, 2, null, '#333'); kut(558, 384, 6, 4, '#333'); for (let i = 0; i < 3; i++) kut(538 + i * 4, 389 - i * 3, 2.6, 2 + i * 3, '#333');
  }
  function simge(x, y, tur, ad) {
    c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 3; c.shadowOffsetY = 1.5;
    if (tur === 'k') { kutu(x - 13, y + 2, 12, 6, 2, '#d99a1c'); kutu(x - 13, y + 5, 26, 18, 3, '#f7c548'); }
    else { kutu(x - 10, y, 20, 25, 2.5, '#fff'); c.shadowColor = 'transparent'; if (tur === 'r') { kut(x - 7, y + 4, 14, 14, '#8cc7ec'); c.fillStyle = '#3d8b4c'; c.beginPath(); c.moveTo(x - 7, y + 18); c.lineTo(x - 1, y + 10); c.lineTo(x + 3, y + 14); c.lineTo(x + 7, y + 11); c.lineTo(x + 7, y + 18); c.fill(); } else if (tur === 'v') { kut(x - 7, y + 5, 14, 12, '#34364a'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 2, y + 8); c.lineTo(x + 3, y + 11); c.lineTo(x - 2, y + 14); c.fill(); } else { for (let i = 0; i < 4; i++) kut(x - 6, y + 5 + i * 4, i === 3 ? 7 : 12, 1.6, '#9aa7ba'); if (tur === 'b') kutu(x - 13, y + 11, 11, 10, 2, '#2f6fd6'); if (tur === 's') kutu(x - 13, y + 11, 11, 10, 2, '#d9632b'); } }
    c.restore(); c.save(); c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = 3; c.shadowOffsetY = 1;
    const p = ad.split('|'); p.forEach((m, i) => yz(m, x, y + 35 + i * 9, 8, '#fff', 400, 'center')); c.restore();
  }

  resim('ekran görüntüsü (52)', '#182c5a', function () {
    kagit();
    const L = ['k:yeni klasör', 'k:yeni klasör (2)', 'k:okul', 'b:ödev', 'b:ödev son', 'b:ödev son bu', 'b:ödev berkeninki', 'r:ekran|görüntüsü (47)', 'r:ekran|görüntüsü (48)', 'r:ekran|görüntüsü (49)', 'r:ekran|görüntüsü (50)', 'r:ekran|görüntüsü (51)', 'm:şifreler değil', 'v:tavan', 's:sunum fen', 'k:oyunlar', 'r:defne ayağı', 'm:defneee', 'b:Adsız', 'b:Adsız 2', 'k:silinecek', 'r:kedi', 'v:gol (yandan)', 'm:liste', 'b:kitap özeti', 's:sunum son', 'k:silme bunu', 'r:kedi (2)', 'm:ggggggg', 'r:tahta', 'b:dilekçe', 'k:karışık'];
    L.forEach((q, i) => { const p = q.split(':'); simge(34 + Math.floor(i / 7) * 58, 10 + (i % 7) * 51, p[0], p[1]); });
    pencere(330, 74, 282, 206, 'Ekran Görüntüsü Aracı', '#7a57c9');
    kut(344, 116, 254, 92, '#dfe6f0'); c.save(); c.beginPath(); c.rect(348, 120, 246, 84); c.clip(); c.translate(348, 120); c.scale(0.385, 0.21); kagit(); for (let i = 0; i < 28; i++) kutu(20 + Math.floor(i / 7) * 58, 10 + (i % 7) * 51, 24, 30, 3, i % 3 ? '#fff' : '#f7c548'); kutu(330, 74, 282, 206, 8, '#fff'); c.restore();
    yz('ekran görüntüsü (52).png kaydedildi.', 344, 230, 11, '#222'); yz('Masaüstüne.', 344, 246, 11, '#666');
    kutu(446, 252, 74, 20, 4, '#f3f5f8', '#c6ccd6'); yz('Klasörü aç', 483, 265.5, 10, '#222', 400, 'center'); kutu(528, 252, 70, 20, 4, '#2f6fd6'); yz('Bir daha', 563, 265.5, 10, '#fff', 600, 'center');
    cubuk('23:41'); c.fillStyle = '#fff'; c.strokeStyle = '#111'; c.lineWidth = 1; c.beginPath(); [[0, 0], [0, 15], [3.6, 11.6], [6, 17], [8.4, 16], [6, 10.8], [11, 10.6]].forEach((q, i) => i ? c.lineTo(588 + q[0], 264 + q[1]) : c.moveTo(588, 264)); c.closePath(); c.fill(); c.stroke();
  });

  resim('hata mesajı', '#182c5a', function () {
    kagit(); ['k:okul', 'b:ödev', 'b:ödev son', 'k:oyunlar', 'r:kedi', 'm:liste'].forEach((q, i) => { const p = q.split(':'); simge(34, 12 + i * 52, p[0], p[1]); });
    // takılan pencere iz bırakmış
    for (let i = 0; i < 9; i++) pencere(96 + i * 17, 24 + i * 12, 330, 168, 'ödev son bu.docx');
    const x = 96 + 153, y = 24 + 108; pencere(x, y, 330, 172, 'ödev son bu.docx');
    daire(x + 38, y + 70, 19, '#d13b3b'); cz([x + 31, y + 63, x + 45, y + 77], '#fff', 3.4); cz([x + 45, y + 63, x + 31, y + 77], '#fff', 3.4);
    yz('Ödeviniz kaydedilemedi.', x + 72, y + 62, 14, '#1a1a1a', 600); yz('Bilinmeyen bir hata oluştu.', x + 72, y + 84, 11.5, '#444'); yz('Hata kodu: yok', x + 72, y + 102, 10.5, '#888');
    kutu(x + 1, y + 128, 328, 43, [0, 0, 7, 7], '#f3f5f8'); kutu(x + 142, y + 138, 82, 23, 4, '#2f6fd6'); yz('Tamam', x + 183, y + 153.5, 11, '#fff', 600, 'center'); kutu(x + 234, y + 138, 82, 23, 4, '#fff', '#c6ccd6'); yz('Tekrar dene', x + 275, y + 153.5, 11, '#222', 400, 'center');
    cubuk('20:58');
  });

  resim('mavi ekran', '#1d5fae', function () {
    kut(0, 0, 640, 400, dikey(0, 400, '#1f66b8', '#174f93'));
    // kendi "bir sorun oluştu" ekranımız: uyuyan bilgisayar
    c.save(); c.translate(118, 96); kutu(-46, -34, 92, 64, 8, null, '#fff'); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); cz([-14, 46, 14, 46], '#fff', 4); cz([0, 32, 0, 46], '#fff', 4);
    [-18, 18].forEach(x => { c.beginPath(); c.arc(x, -8, 7, 0.2, PI - 0.2); c.lineWidth = 3; c.stroke(); }); c.beginPath(); c.arc(0, 14, 4, 0, TAU); c.stroke(); yz('z', 54, -30, 16, '#fff', 600); yz('z', 66, -44, 22, '#fff', 600); c.restore();
    yz('Bir sorun oluştu.', 72, 194, 30, '#fff', 300);
    yz('Bilgisayarınızın biraz dinlenmesi gerekiyor.', 72, 224, 14.5, '#e4efff'); yz('Sorunu topluyoruz, sonra yeniden başlayacağız.', 72, 244, 14.5, '#e4efff');
    kutu(72, 268, 320, 6, 3, 'rgba(255,255,255,.25)'); kutu(72, 268, 45, 6, 3, '#fff'); yz('%14 toplandı', 404, 275, 12.5, '#fff');
    yz('Kaydedilmeyen dosya:  türkçe performans ödevi.docx', 72, 318, 12, '#cfe2ff'); yz('Son kayıt:  geçen salı', 72, 336, 12, '#cfe2ff'); yz('Durma nedeni: YORULDU', 72, 366, 11, '#a9c8f3');
  });

  resim('telefon şarjı', '#1a1620', function () {
    // karanlık odada, yorganın üstünde telefon
    kut(0, 0, 640, 400, dikey(0, 400, '#2a2434', '#14111c')); for (let i = 0; i < 9; i++) { c.save(); c.translate(ar(0, 640), ar(0, 400)); c.rotate(ar(-0.7, 0.2)); kut(-300, -40, 600, 80, dikey(-40, 40, 'rgba(120,105,160,0)', 'rgba(120,105,160,.16)', 'rgba(0,0,0,.18)', 'rgba(0,0,0,0)')); c.restore(); }
    kut(0, 0, 640, 400, isik(320, 200, 340, 'rgba(120,150,255,.35)', 'rgba(120,150,255,0)'));
    golgeli(() => kutu(192, 14, 256, 470, 34, '#0b0b0f'), 40, 14); kutu(192.5, 14.5, 255, 469, 34, null, '#55555f');
    c.save(); c.beginPath(); c.roundRect(200, 22, 240, 460, 27); c.clip(); kut(200, 22, 240, 460, dikey(22, 400, '#243a70', '#5a4a8c', '#a7638b')); kut(200, 22, 240, 460, isik(400, 330, 180, 'rgba(255,190,150,.5)', 'rgba(255,190,150,0)'));
    yz('17:42', 224, 42, 11, '#fff', 600); daire(320, 38, 6, '#0b0b0f'); yz('%1', 402, 42, 10.5, '#ff7a7a', 700, 'right'); kutu(406, 33, 18, 10, 3, null, '#fff'); kut(408, 35, 1.8, 6, '#ff4a4a'); kut(425, 36, 1.6, 4, '#fff');
    yz('12 Mart Çarşamba', 320, 74, 12, '#eef', 400, 'center'); yz('17:42', 320, 126, 54, '#fff', 300, 'center');
    [['Anne', 'gelirken ekmek al', '3 dk'], ['Anne', '2 tane', '2 dk']].forEach((q, i) => { kutu(210, 144 + i * 44, 220, 39, 11, 'rgba(255,255,255,.24)'); daire(230, 163.5 + i * 44, 11, '#2f9e5b'); yz('A', 230, 167.5 + i * 44, 11, '#fff', 700, 'center'); yz(q[0], 248, 160 + i * 44, 11, '#fff', 700); yz(q[1], 248, 174 + i * 44, 11, '#fff'); yz(q[2], 420, 160 + i * 44, 9, '#dde', 400, 'right'); });
    kut(200, 22, 240, 460, 'rgba(0,0,0,.28)'); golgeli(() => kutu(214, 244, 212, 126, 16, '#f7f7fa'), 20, 6);
    kutu(292, 256, 50, 24, 6, null, '#333'); c.lineWidth = 2.4; c.strokeStyle = '#333'; c.stroke(); kutu(345, 263, 4, 10, 2, '#333'); kutu(296, 260, 3, 16, 1, '#e23b3b');
    yz('Pil: %1', 320, 301, 15, '#111', 700, 'center'); yz('Telefonunuz 1 dakika içinde kapanacak.', 320, 318, 10, '#444', 400, 'center'); kut(214, 332, 212, 1, '#d6d6dc'); kut(320, 332, 1, 38, '#d6d6dc'); yz('Tamam', 267, 355, 12, '#2f6fd6', 400, 'center'); yz('Prize koş', 373, 355, 12, '#2f6fd6', 700, 'center');
    c.restore();
    c.save(); c.globalAlpha = 0.06; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(200, 200); c.lineTo(380, 22); c.lineTo(440, 22); c.lineTo(200, 330); c.fill(); c.restore();
  });

  resim('sohbet ekranı', '#e9e4db', function () {
    kut(0, 0, 640, 400, '#fff'); kut(212, 0, 428, 400, '#ece6dc'); c.save(); c.globalAlpha = 0.05; for (let i = 0; i < 70; i++) { c.strokeStyle = '#5a4630'; c.lineWidth = 1.5; c.beginPath(); c.arc(212 + (i % 10) * 44 + ar(0, 14), 50 + Math.floor(i / 10) * 48 + ar(0, 14), ar(5, 11), ar(0, 3), ar(3.5, 6)); c.stroke(); } c.restore();
    const kisi = { berke: '#c9621f', ela: '#8a3fa8', kerem: '#2676b8' };
    kut(0, 0, 212, 46, '#34506f'); yz('Sohbetler', 14, 29, 15, '#fff', 700); kutu(10, 54, 192, 22, 11, '#eef0f3'); yz('Ara', 24, 69, 10.5, '#888');
    [['7-B Ödev Grubu', 'berke: kitabım okulda kalmış', '', '#d98a2b', '7'], ['Anne', 'yemek hazır kaçtır diyorum', '4', '#2f9e5b', 'A'], ['Berke', 'attın mı', '1', '#c9621f', 'B'], ['Dede', 'Selamun aleyküm oğlum nasılsın', '', '#6d7b8d', 'D'], ['7-B Hocasız', 'kerem: tmm', '347', '#3a6fd8', '7'], ['Ela', 'Rica ederim.', '', '#8a3fa8', 'E']].forEach((q, i) => {
      const y = 82 + i * 52; if (!i) kut(0, y, 212, 52, '#e4eaf2'); daire(30, y + 26, 17, q[3]); yz(q[4], 30, y + 31.5, 15, '#fff', 700, 'center'); yz(q[0], 55, y + 22, 12, '#1b1b1b', 600); c.save(); c.beginPath(); c.rect(55, y, q[2] ? 118 : 146, 52); c.clip(); yz(q[1], 55, y + 38, 10.5, '#777'); c.restore(); if (q[2]) { const w = q[2].length * 6 + 8; kutu(202 - w, y + 27, w, 15, 7.5, '#2f9e5b'); yz(q[2], 202 - w / 2, y + 38, 9.5, '#fff', 700, 'center'); } kut(55, y + 51, 157, 1, '#ececec');
    });
    kut(212, 0, 428, 46, '#34506f'); daire(236, 23, 15, '#d98a2b'); yz('7', 236, 28, 14, '#fff', 700, 'center'); yz('7-B Ödev Grubu', 260, 20, 13, '#fff', 700); yz('Berke, Ela, Kerem, Sen ve 24 kişi', 260, 35, 10, '#c9d6e5'); [0, 1, 2].forEach(i => daire(622, 17 + i * 6, 1.6, '#fff'));
    let y = 56; const msj = (k, m, s) => { c.font = '400 12px ' + F; const w = Math.max(c.measureText(m).width + 48, k ? 70 : 60), h = k ? 36 : 23, x = k ? 226 : 628 - w; c.save(); c.shadowColor = 'rgba(0,0,0,.16)'; c.shadowBlur = 2; c.shadowOffsetY = 1; kutu(x, y, w, h, 7, k ? '#fff' : '#d5f0cd'); c.restore(); if (k) yz(k, x + 9, y + 13, 10, kisi[k], 700); yz(m, x + 9, y + h - 8, 12, '#1b1b1b'); yz(s, x + w - 7, y + h - 6, 8, '#8b8b8b', 400, 'right'); y += h + 5; };
    msj('berke', 'matematik hangi sayfa', '21:14'); msj('ela', '84', '21:14'); msj('berke', 'tarihte mi', '21:15'); msj('ela', 'matematik berke', '21:15'); msj('kerem', 'tmm', '21:16'); msj('', 'neye tmm', '21:16'); msj('berke', 'kitabım okulda kalmış, biri foto atsın', '21:20'); 
    kutu(222, 366, 372, 26, 13, '#fff'); yz('Mesaj yaz', 238, 383, 11.5, '#999'); daire(616, 379, 13, '#2f9e5b'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(611, 373); c.lineTo(623, 379); c.lineTo(611, 385); c.lineTo(613, 379); c.fill();
    yz('Kerem yazıyor…', 226, y + 9, 10.5, '#7a7265');
  });

  /* piksel yazı: aynı harf çizgilerini kare kare basar */
  function piksel(m, x, y, s, renk) {
    c.fillStyle = renk;
    for (const k of m) {
      if (k === ' ') { x += s * 4; continue; }
      (HARF[k] || '').split('|').forEach(par => { const n = par.replace('~', '').split(' ').map(q => [+q[0], q[1] === 'a' ? -1 : q[1] === 'b' ? -2 : +q[1]]); n.forEach((q, i) => { const p = n[Math.max(0, i - 1)], l = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), 1); for (let t = 0; t <= l; t++) c.fillRect(x + Math.round(p[0] + (q[0] - p[0]) * t / l) * s, y + Math.round(p[1] + (q[1] - p[1]) * t / l) * s, s, s); }); });
      x += s * 6;
    }
    return x;
  }
  function sprite(x, y, s, satir, renk) { satir.forEach((m, j) => { for (let i = 0; i < m.length; i++) if (renk[m[i]]) kut(x + i * s, y + j * s, s + 0.3, s + 0.3, renk[m[i]]); }); }

  resim('bilgisayar oyunu', '#5fb2e8', function () {
    const s = 4;
    ['#4f9fe0', '#64aee6', '#7cbeec', '#98cff1', '#b6dff5'].forEach((q, i) => kut(0, i * 60, 640, 62, q));
    for (let k = 0; k < 2; k++) for (let x = 0; x < 160; x++) { const h = Math.round((k ? 26 : 46) + (k ? 9 : 14) * Math.sin(x / (k ? 13 : 19) + k * 2) + (k ? 4 : 6) * Math.sin(x / 7)); kut(x * s, 320 - h * s, s + 0.5, h * s, k ? '#4fa866' : '#7fc7a8'); }
    const bul = (x, y) => { [[4, 0, 8], [2, 1, 13], [0, 2, 18], [0, 3, 18]].forEach(q => kut(x + q[0] * s, y + q[1] * s, q[2] * s, s, q[1] === 3 ? '#dcecf5' : '#fff')); }; bul(70, 70); bul(300, 52); bul(500, 92);
    const kare = (x, y, ust) => { kut(x, y, 32, 32, '#9a5b33'); kut(x, y, 32, 4, ust ? '#6fd14b' : '#b8733f'); if (ust) { kut(x, y + 4, 32, 6, '#4cae33'); for (let i = 0; i < 4; i++) kut(x + i * 8, y + 10, 4, 4, '#4cae33'); } kut(x + 6, y + 18, 8, 4, '#7c4526'); kut(x + 20, y + 25, 6, 4, '#7c4526'); };
    for (let i = 0; i < 20; i++) if (i < 6 || (i > 8 && i < 13) || i > 14) { kare(i * 32, 320, true); kare(i * 32, 352); kare(i * 32, 384); }
    for (let i = 0; i < 4; i++) { [192, 416].forEach((x, k) => { if (k && i > 1) return; for (let j = 0; j < 2; j++) { c.fillStyle = j ? '#aeb6c2' : '#dde3ea'; c.beginPath(); c.moveTo(x + i * 24, 400); c.lineTo(x + i * 24 + 12, 364 + j * 4); c.lineTo(x + i * 24 + (j ? 24 : 12), 400); c.fill(); } }); }
    const tugla = (x, y, n) => { for (let i = 0; i < n; i++) { kut(x + i * 32, y, 32, 24, '#d98b45'); kut(x + i * 32, y, 32, 4, '#f3b06a'); kut(x + i * 32, y + 20, 32, 4, '#9c5a26'); kut(x + i * 32 + 28, y, 4, 24, '#9c5a26'); } }; tugla(96, 224, 3); tugla(288, 180, 3); tugla(480, 224, 2);
    const para = (x, y) => sprite(x, y, 4, ['.aaa.', 'abbba', 'abaca', 'abaca', 'abbba', '.aaa.'], { a: '#d98f00', b: '#ffd83b', c: '#fff3a0' }); [[104, 190], [136, 190], [168, 190], [330, 146], [490, 190]].forEach(q => para(q[0], q[1]));
    // zıplayan kahraman, altında dikenler
    sprite(206, 222, 4, ['..h.hh.h.', '.hhhhhhh.', '.hhsssss.', '..sksks..', '..sssss..', 's.ggwgg.s', '.sgwwwgs.', '..ggwgg..', '..kk.kkk.', '.rr....rr'], { h: '#3a2417', s: '#ffd0a1', k: '#2b3350', g: '#ff9420', w: '#ffe9c4', r: '#f4f4f4' });
    const dus = { m: '#7a3fb0', k: '#1c1026', w: '#fff', o: '#ff9f2e' }; sprite(334, 288, 4, ['..mmmm..', '.mmmmmm.', 'mwkmmwkm', 'mwwmmwwm', 'mmmmmmmm', 'mkwkwkwm', '.mmmmmm.', '.oo..oo.'], dus); sprite(528, 288, 4, ['..mmmm..', '.mmmmmm.', 'mkwmmkwm', 'mwwmmwwm', 'mmmmmmmm', 'mkwkwkwm', '.mmmmmm.', '.oo..oo.'], dus);
    kut(604, 120, 6, 200, '#e9e9ee'); kut(604, 116, 8, 8, '#ffd83b'); for (let i = 0; i < 15; i++) kut(564 + (i % 5) * 8, 124 + Math.floor(i / 5) * 8, 8, 8, i % 2 ? '#fff' : '#22222a');
    // üst bilgi
    kut(0, 0, 640, 36, 'rgba(12,18,40,.72)'); sprite(12, 9, 3, ['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { r: '#ff4b55', w: '#fff' }); piksel('X1', 40, 9, 2.6, '#fff');
    piksel('SON BÖLÜM', 220, 11, 2.6, '#fff'); piksel('SÜRE 009', 470, 11, 2.6, '#ff8a8a'); 
    // mutfaktan gelen ses: köşedeki sesli sohbet bildirimi
    golgeli(() => kutu(448, 46, 182, 42, 8, 'rgba(24,26,36,.94)')); daire(468, 67, 12, '#2f9e5b'); yz('A', 468, 71.5, 12, '#fff', 700, 'center'); yz('Anne', 487, 63, 11, '#fff', 700); yz('yemek soğuyo dedim', 487, 78, 11, '#cfd3de');
  });

  resim('oyun ekranı', '#0b0820', function () {
    kut(0, 0, 640, 400, dikey(0, 400, '#080518', '#1a0d40', '#3a1360')); for (let i = 0; i < 130; i++) kut(ar(0, 640), ar(0, 400), r() < 0.8 ? 1.3 : 2.4, 1.5, 'rgba(255,255,255,' + ar(0.25, 1) + ')');
    kut(0, 0, 640, 400, isik(120, 330, 230, 'rgba(230,60,160,.32)', 'rgba(230,60,160,0)')); kut(0, 0, 640, 400, isik(560, 70, 210, 'rgba(50,160,255,.32)', 'rgba(50,160,255,0)'));
    const D1 = ['.....a.....', '...aaaaa...', '.aaaaaaaaa.', 'aa..aaa..aa', 'aa.aaaaa.aa', 'aaaaaaaaaaa', '.a..a.a..a.', 'a...a.a...a'], D2 = ['a........a', 'aa..aa..aa', 'aaaaaaaaaa', '.aaa..aaa.', '..aa..aa..', '...aaaa...', '....aa....'];
    c.save(); c.shadowBlur = 9; for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { if (r() < 0.36) continue; const k = ['#ff5fa8', '#52e0ff', '#9dff6a'][j]; c.shadowColor = k; sprite(44 + i * 64, 56 + j * 42, 3, j % 2 ? D2 : D1, { a: k }); }
    const gemi = (x, y) => { c.shadowColor = '#6ad4ff'; c.fillStyle = '#e6f6ff'; c.beginPath(); c.moveTo(x, y - 24); c.lineTo(x + 8, y); c.lineTo(x + 24, y + 14); c.lineTo(x + 7, y + 11); c.lineTo(x, y + 16); c.lineTo(x - 7, y + 11); c.lineTo(x - 24, y + 14); c.lineTo(x - 8, y); c.fill(); c.shadowColor = '#ff9b2e'; c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(x - 5, y + 15); c.lineTo(x, y + 31); c.lineTo(x + 5, y + 15); c.fill(); }; gemi(150, 346);
    c.shadowColor = '#fff36b'; [[150, 296], [150, 250], [150, 204]].forEach(q => kut(q[0] - 1.5, q[1], 3, 16, '#fff7a8')); c.shadowColor = '#ff5a5a'; [[372, 210], [512, 260], [84, 240]].forEach(q => kut(q[0], q[1], 3, 14, '#ff8080'));
    for (let i = 0; i < 26; i++) { const a = r() * TAU, d = ar(6, 34); c.shadowColor = '#ffb347'; kut(454 + Math.cos(a) * d, 190 + Math.sin(a) * d, 4, 4, r() < 0.5 ? '#ffd76b' : '#ff7a3c'); } c.restore();
    piksel('SKOR 12480', 20, 16, 2.6, '#fff'); piksel('REKOR 12470', 420, 16, 2.6, '#ffd76b');
    golgeli(() => kutu(186, 146, 268, 176, 12, 'rgba(14,10,38,.94)'), 30, 8); kutu(186.5, 146.5, 267, 175, 12, null, '#ffd76b');
    piksel('YENİ REKOR!', 223, 172, 3, '#ffd76b'); const sr = [['1', 'BEN', '12480'], ['2', 'DEFNE', '12470'], ['3', 'DEFNE', '11900'], ['4', 'BEN', '3150']]; sr.forEach((q, i) => { const k = i ? '#c8c4e8' : '#9dff6a', y = 212 + i * 20; piksel(q[0], 212, y, 1.9, k); piksel(q[1], 240, y, 1.9, k); piksel(q[2], 370, y, 1.9, k); }); piksel('DEVAM: BOŞLUK TUŞU', 226, 302, 1.6, '#8f89c4');
  });

  resim('video kaydı', '#000', function () {
    // yanlışlıkla açık kalmış kamera: tavan, lamba, köşede parmak
    kut(0, 0, 640, 400, '#d9d2c4'); c.save(); c.translate(320, 200); c.rotate(-0.16); c.scale(1.35, 1.35); c.translate(-320, -200);
    kut(-60, -60, 760, 520, dikey(0, 400, '#e8e1d3', '#cfc6b5')); c.fillStyle = '#b9ae9a'; c.beginPath(); c.moveTo(-60, 330); c.lineTo(500, 300); c.lineTo(760, 420); c.lineTo(760, 560); c.lineTo(-60, 560); c.fill(); c.fillStyle = '#c5baa6'; c.beginPath(); c.moveTo(500, 300); c.lineTo(560, -60); c.lineTo(760, -60); c.lineTo(760, 420); c.fill();
    cz([-60, 330, 500, 300, 760, 420], '#f6f1e6', 9); cz([500, 300, 560, -60], 'rgba(120,105,80,.35)', 3); cz([400, 306, 372, 250, 384, 214, 352, 168], 'rgba(90,75,55,.4)', 1.2);
    kut(0, 0, 640, 400, isik(250, 150, 230, 'rgba(255,246,214,.95)', 'rgba(255,246,214,0)')); c.save(); c.shadowColor = 'rgba(60,45,20,.4)'; c.shadowBlur = 20; c.shadowOffsetX = 14; c.shadowOffsetY = 12; daire(250, 150, 54, '#f7efda'); c.restore(); daire(250, 150, 54, isik(238, 138, 58, '#fffef6', '#eadcb4')); daire(250, 150, 8, '#b79a5a'); c.restore();
    // parmak
    c.save(); c.filter = 'blur(9px)'; c.fillStyle = '#e09a80'; c.beginPath(); c.ellipse(610, 372, 150, 104, -0.6, 0, TAU); c.fill(); c.fillStyle = '#f4bda4'; c.beginPath(); c.ellipse(628, 390, 120, 82, -0.6, 0, TAU); c.fill(); c.restore();
    for (let i = 0; i < 5200; i++) { c.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.09)'; c.fillRect(ar(0, 640), ar(0, 400), 1.6, 1.6); }
    kut(0, 0, 640, 400, isik(320, 200, 420, 'rgba(0,0,0,0)', 'rgba(0,0,0,.5)'));
    // kayıt arayüzü
    [[24, 22, 1, 1], [616, 22, -1, 1], [24, 378, 1, -1], [616, 378, -1, -1]].forEach(q => cz([q[0] + 26 * q[2], q[1], q[0], q[1], q[0], q[1] + 26 * q[3]], '#fff', 2.5)); cz([308, 200, 332, 200], 'rgba(255,255,255,.8)', 1.5); cz([320, 188, 320, 212], 'rgba(255,255,255,.8)', 1.5);
    kutu(256, 26, 128, 26, 13, 'rgba(0,0,0,.55)'); daire(274, 39, 6, '#ff3b30'); yz('01:12:04', 328, 44, 14, '#fff', 600, 'center'); kutu(556, 32, 36, 16, 3, null, '#fff'); kut(559, 35, 7, 10, '#ff5d52'); kut(594, 37, 2.5, 6, '#fff'); yz('Depolama azaldı', 48, 45, 12, '#ffd76b', 600);
    c.lineWidth = 4; c.strokeStyle = '#fff'; c.beginPath(); c.arc(320, 356, 20, 0, TAU); c.stroke(); kutu(311, 347, 18, 18, 4, '#ff3b30');
  });

  resim('yapay zekâ çizimi', '#f4f2fa', function () {
    kut(0, 0, 640, 400, '#f6f4fb'); kut(0, 0, 640, 36, '#fff'); kut(0, 36, 640, 1, '#e2ddef'); kutu(12, 9, 18, 18, 6, '#6a4fd0'); cz([17, 21, 21, 13, 25, 21], '#fff', 2); yz('Çizerim', 38, 23, 13, '#2b2340', 700); yz('Bugün 1 hakkınız kaldı', 628, 23, 10.5, '#8a82a3', 400, 'right');
    const bal = (y, m, ben) => { const h = m.length * 15 + 12; c.font = '400 11.5px ' + F; const w = Math.max.apply(null, m.map(q => c.measureText(q).width)) + 22; kutu(ben ? 218 - w : 14, y, w, h, 10, ben ? '#6a4fd0' : '#fff', ben ? null : '#e2ddef'); m.forEach((q, i) => yz(q, (ben ? 218 - w : 14) + 11, y + 17 + i * 15, 11.5, ben ? '#fff' : '#2b2340')); return y + h + 9; };
    let y = 50; y = bal(y, ['kedi çiz'], 1); y = bal(y, ['Tabii! İşte sevimli bir kedi.'], 0); y = bal(y, ['bacakları fazla değil mi'], 1); y = bal(y, ['Haklısınız, özür dilerim.', 'Düzelttim.'], 0); y = bal(y, ['hala 6'], 1); y = bal(y, ['Kediniz çok hızlı koşar.'], 0);
    kutu(14, 362, 204, 26, 13, '#fff', '#cfc7e6'); yz('Ne çizeyim?', 28, 379, 11, '#a59dbd'); daire(204, 375, 9, '#6a4fd0'); cz([200, 377, 204, 372, 208, 377], '#fff', 1.6);
    // çıkan resim: fazla parlak, altı bacaklı kedi
    c.save(); golgeli(() => kutu(236, 50, 390, 314, 12, '#fff'), 16, 5); c.beginPath(); c.roundRect(236, 50, 390, 314, 12); c.clip(); c.translate(236, 50);
    kut(0, 0, 390, 314, dikey(0, 314, '#5a4a9c', '#e07a8c', '#ffc88a', '#7a9a58')); for (let i = 0; i < 24; i++) { const q = ar(8, 30), x = ar(0, 390), yy = ar(0, 200); kut(x - q, yy - q, q * 2, q * 2, isik(x, yy, q, 'rgba(255,240,200,.35)', 'rgba(255,240,200,0)')); }
    kut(0, 0, 390, 314, isik(300, 120, 170, 'rgba(255,240,190,.8)', 'rgba(255,240,190,0)')); kut(0, 236, 390, 78, dikey(236, 314, '#7da253', '#3f6b34')); for (let i = 0; i < 420; i++) { const x = ar(0, 390), yy = ar(238, 314); cz([x, yy, x + ar(-3, 3), yy - ar(5, 13)], r() < 0.5 ? 'rgba(180,210,110,.6)' : 'rgba(40,80,35,.5)', 1); }
    c.fillStyle = 'rgba(20,40,15,.3)'; c.beginPath(); c.ellipse(178, 282, 130, 16, 0, 0, TAU); c.fill();
    const kurk = (x1, y1, x2, y2) => { const g = c.createLinearGradient(x1, y1, x2, y2); g.addColorStop(0, '#ffcf8f'); g.addColorStop(0.5, '#ef9a48'); g.addColorStop(1, '#a9561f'); return g; };
    // kuyruk + altı bacak
    c.lineWidth = 19; c.strokeStyle = kurk(20, 60, 90, 190); c.beginPath(); c.moveTo(92, 176); c.bezierCurveTo(30, 170, 20, 110, 52, 70); c.stroke();
    [92, 124, 156, 188, 220, 250].forEach((x, i) => { const on = i % 2; c.fillStyle = on ? kurk(x - 10, 180, x + 18, 290) : '#a35a26'; c.beginPath(); c.roundRect(x - 10, 176, 21, on ? 110 : 98, 9); c.fill(); c.fillStyle = on ? '#fff1dc' : '#dcb890'; c.beginPath(); c.ellipse(x + 4, on ? 284 : 272, 16, 9, 0, 0, TAU); c.fill(); });
    c.fillStyle = kurk(120, 120, 190, 235); c.beginPath(); c.ellipse(172, 172, 102, 52, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(130,60,15,.5)'; c.lineWidth = 6; [110, 136, 162, 188].forEach(x => { c.beginPath(); c.moveTo(x, 122); c.quadraticCurveTo(x + 9, 142, x + 2, 164); c.stroke(); });
    c.fillStyle = '#fff1dc'; c.beginPath(); c.ellipse(250, 184, 30, 36, 0, 0, TAU); c.fill();
    [[222, 84, 214, 34, 254, 62], [282, 60, 324, 30, 316, 86]].forEach(q => { c.fillStyle = '#dd8638'; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.lineTo(q[4], q[5]); c.fill(); }); daire(268, 110, 56, isik(254, 88, 78, '#ffd9a0', '#dd8638')); c.fillStyle = '#fff6e8'; c.beginPath(); c.ellipse(270, 134, 32, 22, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(130,60,15,.55)'; c.lineWidth = 5; [-16, 0, 16].forEach(x => { c.beginPath(); c.moveTo(268 + x, 58); c.lineTo(268 + x * 0.8, 76); c.stroke(); });
    [[246, 106], [292, 106]].forEach((q, i) => { daire(q[0], q[1], 14, '#241a14'); daire(q[0], q[1], 12.5, isik(q[0], q[1] + 5, 15, '#a8f0a0', '#1d7a58')); c.fillStyle = '#0d0d0d'; c.beginPath(); c.ellipse(q[0], q[1], 5 + i, 9.5, 0, 0, TAU); c.fill(); daire(q[0] - 4, q[1] - 5, 3.6, '#fff'); daire(q[0] + 4, q[1] + 5, 1.7, '#fff'); });
    c.fillStyle = '#e0707c'; c.beginPath(); c.moveTo(263, 126); c.lineTo(277, 126); c.lineTo(270, 134); c.fill(); c.strokeStyle = '#7a3c22'; c.lineWidth = 2; c.beginPath(); c.moveTo(270, 134); c.quadraticCurveTo(262, 146, 252, 139); c.moveTo(270, 134); c.quadraticCurveTo(278, 146, 288, 139); c.stroke(); [[242, 132, 196, 122], [242, 138, 194, 142], [298, 132, 344, 120], [298, 138, 346, 142]].forEach(q => cz(q, 'rgba(255,255,255,.9)', 1.3));
    c.restore(); kutu(246, 336, 96, 20, 10, 'rgba(0,0,0,.5)'); yz('kedi_son_v3', 294, 350, 10.5, '#fff', 400, 'center'); kutu(464, 370, 78, 22, 6, '#fff', '#cfc7e6'); yz('Yeniden çiz', 503, 385, 10.5, '#4a3f6b', 400, 'center'); kutu(548, 370, 78, 22, 6, '#6a4fd0'); yz('İndir', 587, 385, 10.5, '#fff', 600, 'center');
  });

  resim('ekran1', '#fff', function () { // arama sayfası
    kut(0, 0, 640, 400, '#fff'); kut(0, 0, 640, 30, '#dde3ec'); kutu(8, 6, 176, 30, 8, '#fff'); yz('ödev yapmadan ödev', 32, 23, 10.5, '#333'); daire(20, 19, 5, '#2b9bc4'); kutu(192, 8, 130, 22, 6, '#cfd7e3'); yz('kedi videoları (3)', 204, 23, 10.5, '#555'); yz('+', 334, 24, 15, '#555');
    kut(0, 30, 640, 32, '#f7f8fb'); cz([18, 46, 26, 46], '#666', 1.6); cz([21, 42, 17, 46, 21, 50], '#666', 1.6); kutu(56, 36, 540, 20, 10, '#e9edf3'); yz('ara-bul / ödev yapmadan ödev nasıl yapılır', 70, 50, 10.5, '#444');
    yz('arabul', 26, 100, 21, '#2b7fb8', 800); golgeli(() => kutu(120, 78, 400, 150, 15, '#fff'), 12, 3); kutu(120.5, 78.5, 399, 149, 15, null, '#d5dbe4'); const buy = (x, y) => { c.strokeStyle = '#8a93a0'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.stroke(); cz([x + 3, y + 3, x + 6.5, y + 6.5], '#8a93a0', 1.6); };
    buy(138, 94); yz('ödev yapmadan ödev', 154, 98.5, 13, '#111'); kut(156 + c.measureText('ödev yapmadan ödev').width, 87, 1.2, 14, '#111'); kut(132, 109, 376, 1, '#e6e9ee'); ['nasıl yapılır', 'yapmak mümkün mü', 'geçilir mi 7. sınıf', 'yapan site', 'yapmadım öğretmene ne denir'].forEach((q, i) => { const y = 128 + i * 20; buy(138, y - 4); yz('ödev yapmadan ödev', 154, y, 12, '#666'); yz(q, 154 + c.measureText('ödev yapmadan ödev ').width, y, 12, '#111', 700); });
    yz('Yaklaşık 41.200.000 sonuç bulundu', 120, 250, 10, '#777'); [['Ödevi yapmak 20 dakika sürüyor', 'odevrehberi / konu / 7-sinif', 'Bu sayfayı aramak için harcadığınız sürede ilk iki soru biterdi.'], ['Ödev yapmadan ödev yapan var mı? (412 yanıt)', 'soranlar / soru', 'Aynı soruyu ben de sordum, bulan olursa yazsın. Son yanıt: 2016']].forEach((q, i) => { const y = 274 + i * 60; yz(q[1], 120, y, 10, '#4d7a4a'); yz(q[0], 120, y + 17, 14.5, '#1f4fb0'); yz(q[2], 120, y + 33, 11, '#444'); });
  });

  resim('ekran2', '#1d2027', function () { // çevrim içi ders
    kut(0, 0, 640, 400, '#1d2027'); yz('Fen Bilimleri 7-B', 14, 21, 12, '#fff', 600); yz('38:12', 478, 21, 11, '#a5adba', 400, 'right');
    const K = [['Öğretmen', '#3b6e8f'], ['Ela', '#8a3fa8'], ['Berke', '#c9621f'], ['Kerem', '#2676b8'], ['iPed Defne', '#d9558a'], ['Berkenin annesi', '#5b7d3a'], ['misafir 4', '#666f7d'], ['Zeynep', '#a83f55'], ['Sen', '#2f8f7a']]; K[4][0] = 'Tablet (Defne)';
    K.forEach((q, i) => { const x = 12 + (i % 3) * 157, y = 32 + Math.floor(i / 3) * 104; c.save(); c.beginPath(); c.roundRect(x, y, 151, 98, 7); c.clip(); kut(x, y, 151, 98, '#2c313b');
      if (i === 0) { kut(x, y, 151, 98, '#c9d3cf'); kut(x + 12, y + 8, 80, 48, '#2f6650'); yz('ısı = sıcaklık', x + 18, y + 26, 9, '#fff'); cz([x + 18, y + 23, x + 74, y + 23], '#ff8f8f', 1.5); yz('değildir', x + 18, y + 42, 9, '#fff'); daire(x + 112, y + 50, 17, '#e8b894'); c.fillStyle = '#4b352b'; c.beginPath(); c.arc(x + 112, y + 46, 19, PI, TAU); c.fill(); kutu(x + 84, y + 68, 56, 40, 14, '#4d6fa8'); cz([x + 103, y + 51, x + 109, y + 51], '#222', 1.6); cz([x + 115, y + 51, x + 121, y + 51], '#222', 1.6); cz([x + 107, y + 60, x + 117, y + 60], '#8c4a3a', 1.6); }
      else if (i === 4) { kut(x, y, 151, 98, '#e8b48f'); c.save(); c.filter = 'blur(3px)'; daire(x + 60, y + 62, 34, '#d99a76'); daire(x + 48, y + 60, 9, '#4a2a20'); daire(x + 84, y + 60, 9, '#4a2a20'); c.restore(); }
      else { daire(x + 75, y + 44, 23, q[1]); yz(q[0][0].toLocaleUpperCase('tr'), x + 75, y + 52, 23, '#fff', 600, 'center'); }
      kutu(x + 6, y + 78, q[0].length * 6 + 22, 15, 4, 'rgba(0,0,0,.6)'); yz(q[0], x + 21, y + 89, 9.5, '#fff'); kutu(x + 11, y + 81, 4, 6, 2, i ? '#ff6b5e' : '#7be08a'); if (i) cz([x + 9, y + 80, x + 17, y + 90], '#ff6b5e', 1.3); c.restore(); if (i === 0) { c.strokeStyle = '#7be08a'; c.lineWidth = 2; c.beginPath(); c.roundRect(x, y, 151, 98, 7); c.stroke(); } });
    [['#3a404c'], ['#3a404c'], ['#3a404c'], ['#d6453a']].forEach((q, i) => kutu(156 + i * 46, 352, i === 3 ? 58 : 36, 30, 15, q[0])); kutu(171, 359, 6, 11, 3, '#fff'); cz([165, 356, 183, 378], '#ff6b5e', 2); kutu(212, 361, 14, 11, 2, '#fff'); cz([210, 356, 230, 378], '#ff6b5e', 2); yz('•••', 266, 371, 13, '#fff', 700, 'center'); yz('Ayrıl', 323, 371, 11, '#fff', 700, 'center');
    kutu(488, 10, 142, 380, 8, '#fff'); yz('Ders sohbeti', 498, 30, 12, '#222', 700); [['Berke', 'hocam sesiniz gelmiyo'], ['Ela', 'Geliyor.'], ['Berke', 'benimki kısıkmış'], ['Kerem', 'burdayım'], ['Kerem', 'burdayım'], ['Öğretmen', 'Yoklama bitti Kerem.'], ['Tablet (Defne)', 'jjjjjjjhhkk'], ['Berke', 'hocam çıkabilirmiyim']].forEach((q, i) => { yz(q[0], 498, 52 + i * 38, 10, '#3a6fd8', 700); yz(q[1], 498, 66 + i * 38, 10.5, '#222'); }); kutu(496, 360, 126, 22, 11, '#eef0f4'); yz('Mesaj yaz', 508, 375, 10, '#999');
  });

  resim('ekran3', '#4a6f9c', function () { // hava durumu: yarın okul var mı
    kut(0, 0, 640, 400, dikey(0, 400, '#3f6394', '#6f93bd', '#a9c0d6')); for (let i = 0; i < 120; i++) daire(ar(0, 640), ar(0, 400), ar(0.8, 2.6), 'rgba(255,255,255,' + ar(0.2, 0.7) + ')');
    const bulutcuk = (x, y, s, q) => { c.fillStyle = q || '#fff'; c.beginPath(); c.arc(x - 12 * s, y, 9 * s, 0, TAU); c.arc(x, y - 7 * s, 12 * s, 0, TAU); c.arc(x + 13 * s, y, 9 * s, 0, TAU); c.rect(x - 12 * s, y, 25 * s, 9 * s); c.fill(); }, kar = (x, y, s) => { for (let i = 0; i < 3; i++) { const a = i * PI / 3; cz([x - Math.cos(a) * s, y - Math.sin(a) * s, x + Math.cos(a) * s, y + Math.sin(a) * s], '#fff', s / 3); } };
    yz('Ankara', 34, 50, 24, '#fff', 600); yz('Pazar 21:30', 34, 70, 12, '#e3ecf6'); yz('-4°', 30, 150, 74, '#fff', 200); yz('Yoğun kar', 34, 178, 16, '#fff', 600); yz('Hissedilen -9°', 34, 197, 12, '#e3ecf6'); bulutcuk(226, 116, 2.6, '#f3f7fb'); kar(200, 160, 7); kar(228, 172, 7); kar(256, 158, 7);
    kutu(318, 28, 296, 150, 14, 'rgba(20,40,75,.42)'); yz('Aramalarınız', 334, 50, 12, '#fff', 700); [['yarın okullar tatil mi', '21:04'], ['valilik açıklama', '21:11'], ['valilik açıklama son dakika', '21:12'], ['valilik uyuyor mu', '21:26']].forEach((q, i) => { yz(q[0], 334, 76 + i * 23, 12.5, '#fff'); yz(q[1], 600, 76 + i * 23, 11, '#c7d6e8', 400, 'right'); kut(334, 83 + i * 23, 266, 1, 'rgba(255,255,255,.15)'); });
    [['Pzt', '-2°', '-8°', 'k'], ['Sal', '-1°', '-6°', 'k'], ['Çar', '0°', '-5°', 'k'], ['Per', '2°', '-3°', 'b'], ['Cum', '4°', '-1°', 'b'], ['Cmt', '9°', '1°', 'g'], ['Paz', '11°', '2°', 'g']].forEach((q, i) => { const x = 34 + i * 83; kutu(x, 214, 78, 108, 12, i ? 'rgba(20,40,75,.32)' : 'rgba(255,255,255,.28)'); yz(q[0], x + 39, 234, 12.5, '#fff', 700, 'center'); if (q[3] === 'g') daire(x + 39, 260, 13, '#ffd45e'); else { bulutcuk(x + 39, 260, 1.05, '#f3f7fb'); if (q[3] === 'k') { kar(x + 30, 279, 3.6); kar(x + 48, 279, 3.6); } } yz(q[1], x + 28, 308, 13, '#fff', 700, 'center'); yz(q[2], x + 55, 308, 12, '#d3e0ee', 400, 'center'); });
    golgeli(() => kutu(150, 338, 340, 44, 12, '#fff'), 16, 5); daire(174, 360, 12, '#c23b3b'); yz('!', 174, 365, 15, '#fff', 800, 'center'); yz('Valilik duyurusu', 194, 356, 11.5, '#222', 700); yz('Yarın okullar açıktır. Atkınızı unutmayın.', 194, 371, 11.5, '#444');
  });

  /* ================= (c) ÖZENLİ SAHNELER ================= */
  let gurultuTuvali = null;
  function gurultu(guc) { // hafif film greni
    if (!gurultuTuvali) { const t = gurultuTuvali = document.createElement('canvas'); t.width = t.height = 128; const x = t.getContext('2d'), d = x.createImageData(128, 128), q = tohumla(77); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = q() * 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }
    c.save(); c.globalAlpha = guc || 0.06; c.globalCompositeOperation = 'overlay'; c.fillStyle = c.createPattern(gurultuTuvali, 'repeat'); c.fillRect(0, 0, GW, GH); c.restore();
  }
  /* katmanlı değer gürültüsü: (x, y) → 0..1 */
  function dokuYap(tohum, kat) {
    const q = tohumla(tohum), T = new Float32Array(4096); for (let i = 0; i < 4096; i++) T[i] = q();
    const tek = (x, y) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const g = (i, j) => T[((i & 63) + ((j & 63) << 6))]; const p = g(a, b), s = g(a + 1, b), t = g(a, b + 1), z = g(a + 1, b + 1); return p + (s - p) * u + (t - p) * v + (p - s - t + z) * u * v; };
    return (x, y) => { let t = 0, g = 0.5, s = 0; for (let i = 0; i < kat; i++) { t += tek(x, y) * g; s += g; x = x * 2.03 + 17; y = y * 2.03 + 9; g *= 0.5; } return t / s; };
  }
  /* w×h piksel üretip (x, y, gw, gh) alanına yayar; f(u, v, çıktı) */
  function isle(w, h, x, y, gw, gh, f) { const t = document.createElement('canvas'); t.width = w; t.height = h; const k = t.getContext('2d'), d = k.createImageData(w, h), o = [0, 0, 0, 255]; for (let j = 0, n = 0; j < h; j++) for (let i = 0; i < w; i++, n += 4) { o[3] = 255; f((i + 0.5) / w, (j + 0.5) / h, o); d.data[n] = o[0]; d.data[n + 1] = o[1]; d.data[n + 2] = o[2]; d.data[n + 3] = o[3]; } k.putImageData(d, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(t, x, y, gw, gh); }
  function yildizlar(n, ust) { for (let i = 0; i < n; i++) { const p = Math.pow(r(), 6), q = 0.35 + p * 1.5; daire(ar(0, 640), ar(0, ust || 400), q, ['rgba(255,255,255,', 'rgba(200,220,255,', 'rgba(255,228,200,'][Math.floor(r() * 3)] + (0.35 + r() * 0.6) + ')'); } }
  /* ışıklı küre: yüzey(bx, by, bz) → [r,g,b]; ışık yönü L */
  function kure(x, y, q, L, yuzey, hava, taban) {
    const N = Math.max(24, Math.min(230, Math.round(q * 2.2))), b = Math.hypot(L[0], L[1], L[2]); const l = L.map(k => k / b);
    if (hava) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, q * 0.94, x, y, q * 1.16); g.addColorStop(0, hava); g.addColorStop(1, 'rgba(0,0,0,0)'); daire(x, y, q * 1.16, g); c.restore(); }
    isle(N, N, x - q, y - q, q * 2, q * 2, (u, v, o) => { const a = u * 2 - 1, e = v * 2 - 1, d = a * a + e * e; if (d > 1.02) { o[3] = 0; return; } const z = Math.sqrt(Math.max(0, 1 - d)); const s = Math.max(0, a * l[0] + e * l[1] + z * l[2]), k = (taban || 0.03) + Math.pow(s, 0.8) * 1.05, R = yuzey(a, e, z); o[0] = R[0] * k; o[1] = R[1] * k; o[2] = R[2] * k; const ke = (1 - Math.sqrt(d)) * N / 2; o[3] = 255 * Math.max(0, Math.min(1, ke + 0.5)); });
  }
  const kar3 = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  function dunyaYuzey(t) { const n = dokuYap(t, 5), m = dokuYap(t + 5, 5); return (a, e, z) => { const f = 1 / (0.45 + z * 0.55), x = a * f, y = e * f, k = n(x * 1.9 + 5, y * 1.9 + 7); let R = k > 0.53 ? kar3([64, 112, 52], [168, 144, 92], (k - 0.53) * 7) : kar3([10, 34, 92], [32, 104, 160], (k - 0.3) * 4.2); const b = m(x * 2.6 + y * 1.1 + 3, y * 4.6 + 20); return kar3(R, [250, 252, 255], (b - 0.52) * 5.5); }; }

  resim('kar tanesi', '#0f2038', function () {
    kut(0, 0, 640, 400, dikey(0, 400, '#16304f', '#0d1c33')); kut(0, 0, 640, 400, isik(210, 120, 420, 'rgba(120,175,225,.6)', 'rgba(120,175,225,0)')); kut(0, 0, 640, 400, isik(560, 360, 280, 'rgba(70,90,160,.45)', 'rgba(70,90,160,0)'));
    for (let i = 0; i < 34; i++) { const q = ar(5, 34), x = ar(0, 640), y = ar(0, 400), g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, 'rgba(210,232,255,.10)'); g.addColorStop(0.85, 'rgba(210,232,255,.16)'); g.addColorStop(1, 'rgba(210,232,255,0)'); daire(x, y, q, g); }
    const dal = [], ek = []; let d = 34; while (d < 152) { const oran = (d - 20) / 132; dal.push([d, (d < 104 ? 14 + oran * 46 : (158 - d) * 0.86) * ar(0.82, 1.1)]); d += ar(10, 18); } for (let i = 0; i < 3; i++) ek.push(ar(0.35, 0.75));
    const kol = (renk, k, ox) => { c.strokeStyle = renk; c.lineCap = 'round'; c.lineJoin = 'round'; for (let a = 0; a < 6; a++) { c.save(); c.translate(320 + ox, 196 + ox); c.rotate(a * PI / 3 + 0.16); c.beginPath(); c.lineWidth = 6.4 * k; c.moveTo(0, 0); c.lineTo(166, 0); c.stroke();
      dal.forEach(q => { for (const s of [-1, 1]) { const x2 = q[0] + q[1] * 0.5, y2 = s * q[1] * 0.866; c.beginPath(); c.lineWidth = 4 * k; c.moveTo(q[0], 0); c.lineTo(x2, y2); c.stroke(); if (q[1] > 26) ek.forEach(e => { const l = q[1] * (1 - e) * 0.42, px = q[0] + q[1] * 0.5 * e, py = s * q[1] * 0.866 * e; c.beginPath(); c.lineWidth = 2.5 * k; c.moveTo(px, py); c.lineTo(px + l, py); c.moveTo(px, py); c.lineTo(px - l * 0.5, py + s * l * 0.866); c.stroke(); }); } });
      c.beginPath(); c.lineWidth = 3 * k; c.moveTo(166, 0); c.lineTo(158, -8); c.moveTo(166, 0); c.lineTo(158, 8); c.stroke(); c.restore(); } };
    const alti = (q, dolgu, cizgi, k) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + 0.16; c[i ? 'lineTo' : 'moveTo'](320 + Math.cos(a) * q, 196 + Math.sin(a) * q); } c.closePath(); if (dolgu) { c.fillStyle = dolgu; c.fill(); } if (cizgi) { c.strokeStyle = cizgi; c.lineWidth = k; c.stroke(); } };
    c.save(); c.shadowColor = 'rgba(160,215,255,.75)'; c.shadowBlur = 20; kol('rgba(120,175,220,.55)', 1.25, 0); c.restore(); kol('rgba(12,32,62,.55)', 1.1, 2.2); const g = c.createLinearGradient(180, 60, 460, 340); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#b9dcf5'); g.addColorStop(0.7, '#e8f6ff'); g.addColorStop(1, '#7fb2dc'); kol(g, 0.9, 0); kol('rgba(40,84,130,.6)', 0.3, 0.5); kol('rgba(255,255,255,.95)', 0.2, -0.9);
    alti(40, 'rgba(170,212,242,.55)', '#f4fbff', 2.4); alti(29, null, 'rgba(40,84,130,.55)', 1.4); alti(28, 'rgba(230,246,255,.35)', 'rgba(255,255,255,.9)', 1.2); alti(14, 'rgba(255,255,255,.55)', '#fff', 1.4);
    for (let i = 0; i < 26; i++) { const x = ar(170, 470), y = ar(50, 340), q = ar(1, 5); daire(x, y, q, isik(x, y, q, 'rgba(255,255,255,.95)', 'rgba(255,255,255,0)')); } gurultu(0.09);
  }, true);

  resim('uzay istasyonu', '#02040b', function () {
    kut(0, 0, 640, 400, '#02040b'); yildizlar(170);
    kure(250, 760, 520, [-0.55, -0.62, 0.5], (() => { const f = dunyaYuzey(31); return (a, e, z) => f(a * 2.4, e * 2.4 + 2, 1); })(), 'rgba(90,170,255,.85)', 0.02);
    c.save(); c.strokeStyle = 'rgba(150,210,255,.75)'; c.lineWidth = 2.5; c.shadowColor = '#7cc4ff'; c.shadowBlur = 14; c.beginPath(); c.arc(250, 760, 520, 0, TAU); c.stroke(); c.restore();
    c.save(); c.translate(330, 166); c.rotate(-0.2); c.scale(0.93, 0.93);
    const silindir = (x, y, w, h, dik) => { const g = dik ? c.createLinearGradient(x, 0, x + w, 0) : c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fdfdfb'); g.addColorStop(0.3, '#d9dcdf'); g.addColorStop(0.72, '#767e8b'); g.addColorStop(1, '#2a303d'); kutu(x, y, w, h, 4, g); c.strokeStyle = 'rgba(30,36,48,.45)'; c.lineWidth = 0.8; const n = Math.round((dik ? h : w) / 15); for (let i = 1; i < n; i++) dik ? cz([x, y + h * i / n, x + w, y + h * i / n], 'rgba(30,36,48,.4)', 0.8) : cz([x + w * i / n, y, x + w * i / n, y + h], 'rgba(30,36,48,.4)', 0.8); };
    const panel = (x, y, w, h) => { const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#b4682a'); g.addColorStop(0.35, '#6b3a24'); g.addColorStop(0.55, '#e6a65a'); g.addColorStop(0.7, '#6a3a26'); g.addColorStop(1, '#2d1a1c'); kut(x, y, w, h, g); for (let i = 0; i <= 12; i++) cz([x, y + h * i / 12, x + w, y + h * i / 12], 'rgba(20,10,12,.55)', 0.8); for (let i = 1; i < 4; i++) cz([x + w * i / 4, y, x + w * i / 4, y + h], 'rgba(20,10,12,.4)', 0.6); c.strokeStyle = 'rgba(255,220,170,.5)'; c.lineWidth = 0.8; c.strokeRect(x, y, w, h); };
    // ana kiriş
    [-232, -186, 160, 206].forEach(x => { panel(x, -112, 26, 102); panel(x, 10, 26, 102); kut(x + 11.5, -114, 3, 228, '#c9ccd0'); });
    kut(-240, -7, 480, 2.4, '#e6e8ea'); kut(-240, 5, 480, 2.4, '#7d8490'); for (let i = 0; i < 40; i++) cz([-240 + i * 12, i % 2 ? -6 : 6, -228 + i * 12, i % 2 ? 6 : -6], '#aab0b8', 1.2);
    [-118, -84, 62, 96].forEach(x => { const g = c.createLinearGradient(x, 12, x + 22, 70); g.addColorStop(0, '#fff'); g.addColorStop(1, '#9aa3b2'); kut(x, 12, 22, 58, g); for (let i = 1; i < 7; i++) cz([x, 12 + i * 8.3, x + 22, 12 + i * 8.3], 'rgba(60,70,90,.4)', 0.7); });
    silindir(-13, -92, 26, 72, true); silindir(-15, -22, 30, 44, true); silindir(-13, 22, 26, 92, true); silindir(-62, 28, 52, 24); silindir(10, 26, 62, 26); silindir(-52, -66, 42, 22); silindir(12, -70, 32, 20); silindir(-9, 114, 18, 20, true);
    c.fillStyle = '#e9b44a'; [[-13, 60], [-13, -42]].forEach(q => kut(q[0], q[1], 26, 5, c.fillStyle)); [[-44, 40], [-30, 40], [28, 39], [42, 39], [56, 39], [0, 82], [0, 96]].forEach(q => { daire(q[0], q[1], 3.1, '#1c222e'); daire(q[0], q[1], 2.1, '#ffe59a'); });
    // yanaşmış kapsül ve robot kol
    c.fillStyle = '#c4c9d0'; c.beginPath(); c.moveTo(-9, 134); c.lineTo(9, 134); c.lineTo(16, 152); c.lineTo(-16, 152); c.fill(); kut(-14, 152, 28, 10, '#59616e'); panel(-54, 146, 38, 9); panel(16, 146, 38, 9); cz([44, -60, 92, -88, 128, -52, 134, -38], '#f1f2f3', 4); [[92, -88], [128, -52]].forEach(q => daire(q[0], q[1], 4, '#c08a3a')); 
    // yürüyüşteki astronot, elinde anahtar yok
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(72, 40); c.bezierCurveTo(100, 90, 128, 60, 120, 106); c.stroke(); c.restore();
    c.save(); c.translate(461, 233); c.rotate(0.35); c.scale(1.15, 1.15); kutu(-9, -4, 18, 20, 5, '#c9ced6'); kutu(-7, -2, 14, 19, 5, '#f6f7f8'); c.lineCap = 'round'; cz([-6, 2, -15, -5, -18, -13], '#f0f2f4', 5); cz([6, 2, 15, 8, 20, 3], '#d5dae1', 5); cz([-3, 16, -7, 26, -4, 34], '#eceff2', 6); cz([4, 16, 9, 25, 15, 30], '#ccd2da', 6); daire(0, -9, 8.5, '#fff'); c.fillStyle = '#d99a2e'; c.beginPath(); c.ellipse(1.5, -8.5, 6, 5, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-0.5, -10.5, 2, 1.2, -0.4, 0, TAU); c.fill(); c.restore();
    kut(0, 0, 640, 400, isik(20, 10, 300, 'rgba(255,250,235,.5)', 'rgba(255,250,235,0)')); daire(20, 10, 20, isik(20, 10, 20, '#fff', 'rgba(255,255,255,0)')); gurultu(0.06);
  }, true);

  resim('ay yüzeyi', '#000', function () {
    kut(0, 0, 640, 400, '#020204'); yildizlar(90, 210); kure(470, 82, 44, [-0.8, -0.25, 0.42], dunyaYuzey(12), 'rgba(90,150,255,.5)', 0.02);
    const n = dokuYap(5, 6), uz = dokuYap(9, 4);
    c.fillStyle = '#6d6b69'; [[150, 34, 0.012, '#55534f'], [172, 26, 0.017, '#7b7874']].forEach((q, i) => { const g = c.createLinearGradient(0, q[0] - 30, 0, q[0] + 50); g.addColorStop(0, q[3]); g.addColorStop(1, '#4a4846'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 260); for (let x = 0; x <= 640; x += 3) c.lineTo(x, q[0] + q[1] - uz(x * q[2] + i * 30, 3) * q[1] * 2.6 + 20); c.lineTo(640, 260); c.fill(); });
    // zemin: perspektifli yükseklik alanı, soldan alçak güneş
    const kr = []; [[-0.5, 2.0, 0.42], [0.95, 2.75, 0.62], [0.2, 4.6, 0.8], [-2.2, 5.0, 1.0], [2.6, 6.6, 1.3], [-0.9, 8.5, 1.3], [-0.95, 1.38, 0.13], [0.35, 1.5, 0.1], [0.62, 1.85, 0.12]].forEach(q => kr.push(q)); for (let i = 0; i < 26; i++) { const z = ar(1.4, 7); kr.push([ar(-1, 1) * z, z, ar(0.04, 0.16) * Math.sqrt(z)]); }
    const yuk = (x, z) => { let h = n(x * 2.2 + 40, z * 2.2) * 0.13 + n(x * 9, z * 9 + 8) * 0.013; for (let i = 0; i < kr.length; i++) { const q = kr[i], dx = x - q[0], dz = z - q[1], R = q[2] * 1.7; if (dx > R || dx < -R || dz > R || dz < -R) continue; const d = Math.sqrt(dx * dx + dz * dz) / q[2]; if (d < 1) h += q[2] * (d * d * 0.42 - 0.3); else if (d < 1.7) h += q[2] * 0.12 * Math.pow((1.7 - d) / 0.7, 2); } return h; };
    isle(400, 142, 0, 186, 640, 214, (u, v, o) => { const z = 1.18 / (v * 0.98 + 0.09), x = (u - 0.5) * 1.5 * z, e = 0.006 * z, h = yuk(x, z), gx = (yuk(x + e, z) - h) / e, gz = (yuk(x, z + e) - h) / e; let s = (0.46 + gx * 0.8 + gz * 0.22 * 0.6) / Math.sqrt(1 + gx * gx + gz * gz); s = s < 0.07 ? 0.07 : s > 1 ? 1 : s; const uzk = Math.min(1, z / 13), p = (16 + s * 226) * (1 - uzk) + 122 * uzk; o[0] = p; o[1] = p * 0.985; o[2] = p * 0.955; });
    // taşlar ve ayak izleri
    for (let i = 0; i < 46; i++) { const y = 215 + Math.pow(r(), 1.4) * 180, x = ar(0, 640), q = (y - 195) / 34 * ar(0.4, 1.3); c.fillStyle = 'rgba(0,0,0,.6)'; c.beginPath(); c.ellipse(x + q * 1.5, y + q * 0.25, q * 2, q * 0.4, 0, 0, TAU); c.fill(); const g = c.createLinearGradient(x - q, y, x + q, y); g.addColorStop(0, '#e9e6e0'); g.addColorStop(0.45, '#8d8a86'); g.addColorStop(1, '#1b1a1a'); c.fillStyle = g; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, w = q * ar(0.75, 1.1); c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * w, y - q * 0.2 + Math.sin(a) * w * 0.66); } c.fill(); }
    for (let i = 0; i < 9; i++) { const t = i / 8, y = 388 - 150 * Math.pow(t, 0.72), s = (y - 196) / 192, x = 392 + 120 * t + (i % 2 ? 24 : -8) * s; c.save(); c.translate(x, y); c.rotate(0.3); c.scale(s, s * 0.72); kutu(-9, -21, 20, 42, 9, 'rgba(255,250,240,.35)'); kutu(-10, -21, 19, 42, 9, '#2b2a29'); for (let k = 0; k < 6; k++) kut(-7, -15 + k * 6, 14, 2.4, '#8f8c87'); c.restore(); }
    gurultu(0.1);
  }, true);

  resim('güneş sistemi', '#03040c', function () {
    kut(0, 0, 640, 400, '#04050e'); kut(0, 0, 640, 400, isik(420, 90, 330, 'rgba(60,50,120,.4)', 'rgba(60,50,120,0)')); yildizlar(240);
    const X = -34, Y = 214, yer = [[96, 0.05, 6], [140, -0.75, 11], [190, 0.42, 12], [236, -0.3, 8.5], [348, 0.16, 38], [466, -0.24, 28], [566, 0.3, 17], [640, -0.13, 15.5]];
    yer.forEach(q => { c.strokeStyle = 'rgba(160,180,230,.24)'; c.lineWidth = 1; c.beginPath(); c.ellipse(X, Y, q[0], q[0] * 0.62, 0, 0, TAU); c.stroke(); });
    for (let i = 0; i < 330; i++) { const a = ar(-1.3, 1.3), d = ar(276, 298); daire(X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.62, ar(0.3, 1.1), 'rgba(200,185,160,' + ar(0.3, 0.85) + ')'); }
    c.save(); c.globalCompositeOperation = 'lighter'; kut(0, 0, 640, 400, isik(X, Y, 330, 'rgba(255,170,60,.6)', 'rgba(255,100,20,0)')); c.restore(); { const n = dokuYap(3, 5); kure(X, Y, 82, [0, 0, 1], (a, e, z) => kar3([232, 92, 12], [255, 232, 130], n(a * 6 + 9, e * 6 + 4) * 1.9 - 0.42), 'rgba(255,150,40,.95)', 0.42); }
    const n = dokuYap(21, 5), kaya = (k1, k2, f) => (a, e) => kar3(k1, k2, n(a * f + 8, e * f + 3) * 2.2 - 0.6), serit = (R, f, d) => (a, e) => { const t = (e * f + n(a * 3 + 4, e * 9 + 9) * d + 20) % R.length, i = Math.floor(t); return kar3(R[i], R[(i + 1) % R.length], t - i); };
    const Yz = [kaya([92, 84, 78], [190, 176, 160], 4), kaya([204, 150, 74], [250, 226, 168], 2), dunyaYuzey(12), kaya([140, 54, 26], [226, 128, 74], 3), serit([[226, 202, 168], [178, 118, 78], [240, 224, 198], [202, 148, 104], [232, 212, 180]], 4.4, 0.9), serit([[226, 200, 146], [200, 168, 112], [240, 220, 172]], 4, 0.4), serit([[158, 216, 224], [180, 230, 234]], 1.5, 0.3), kaya([38, 72, 190], [92, 140, 240], 2)];
    const ad = ['Merkür', 'Venüs', 'Dünya', 'Mars', 'Jüpiter', 'Satürn', 'Uranüs', 'Neptün'];
    yer.forEach((q, i) => { const x = X + Math.cos(q[1]) * q[0], y = Y + Math.sin(q[1]) * q[0] * 0.62, R = q[2]; const halka = on => { c.save(); c.translate(x, y); c.rotate(-0.36); c.beginPath(); c.rect(-90, on ? 0 : -90, 180, 90); c.clip(); [[1.36, 6, 'rgba(176,150,110,.75)'], [1.66, 7, 'rgba(232,210,164,.9)'], [1.95, 4, 'rgba(196,172,128,.75)'], [2.12, 2, 'rgba(230,212,170,.6)']].forEach(h => { c.strokeStyle = h[2]; c.lineWidth = h[1]; c.beginPath(); c.save(); c.scale(1, 0.3); c.arc(0, 0, R * h[0], 0, TAU); c.restore(); c.stroke(); }); c.restore(); };
      if (i === 5) halka(false); kure(x, y, R, [X - x, Y - y, 0.55 * q[0]], Yz[i], i === 2 ? 'rgba(90,160,255,.5)' : null, 0.05); if (i === 5) halka(true); if (i === 4) { c.save(); c.globalAlpha = 0.75; c.fillStyle = '#b4502e'; c.beginPath(); c.ellipse(x - 8, y + 13, 8, 4.4, 0, 0, TAU); c.fill(); c.restore(); } if (i === 2) kure(x + 19, y - 10, 3.3, [X - x, Y - y, 60], () => [200, 200, 196], null, 0.05);
      yz(ad[i], x, y + R + (i === 5 ? 20 : 15), 10.5, 'rgba(225,232,250,.85)', 500, 'center'); }); gurultu(0.05);
  }, true);

  resim('kara delik', '#000', function () {
    const n = dokuYap(8, 4), Rg = 58, ey = -0.2, cs = Math.cos(ey), sn = Math.sin(ey);
    kut(0, 0, 640, 400, '#020207'); kut(0, 0, 640, 400, isik(110, 330, 300, 'rgba(70,40,120,.35)', 'rgba(70,40,120,0)'));
    // mercek etkisi: yıldızlar deliğin çevresinde yay olur
    for (let i = 0; i < 420; i++) { const x = ar(0, 640), y = ar(0, 400), d = Math.hypot(x - 320, y - 200), a = Math.atan2(y - 200, x - 320); if (d < 92) continue; const y1 = Math.min(0.5, 900 / (d * d)); c.strokeStyle = 'rgba(' + (r() < 0.3 ? '255,220,190,' : '215,228,255,') + ar(0.25, 0.95) + ')'; c.lineWidth = 0.5 + Math.pow(r(), 5) * 1.8; c.lineCap = 'round'; c.beginPath(); c.arc(320, 200, d, a - y1, a + y1 + 0.002); c.stroke(); }
    c.save(); c.globalCompositeOperation = 'lighter'; kut(0, 0, 640, 400, isik(320, 200, 300, 'rgba(255,120,40,.4)', 'rgba(255,70,10,0)'));
    c.globalCompositeOperation = 'source-over'; daire(320, 200, Rg * 1.03, '#000'); c.globalCompositeOperation = 'lighter';
    isle(400, 250, 0, 0, 640, 400, (u, v, o) => {
      const X = u * 640 - 320, Y = v * 400 - 200, x = X * cs - Y * sn, y = X * sn + Y * cs, d = Math.sqrt(x * x + y * y); let I = 0;
      const dop = 1 - x / 420; // bize dönen taraf daha parlak
      const Yd = y / 0.15, R = Math.sqrt(x * x + Yd * Yd); // ince disk
      if (R > 92 && R < 292 && (y > 0 || d > Rg * 1.02)) { const t = (R - 92) / 200, a = Math.atan2(Yd, x); I += Math.pow(1 - t, 1.5) * Math.min(1, t * 14) * (0.35 + 1.25 * n(R * 0.13, a * 1.6 + 10 + R * 0.012)) * 1.35; }
      if (d > Rg) { const kal = y < 0 ? 40 : 17, t = (d - Rg * 1.12) / kal; if (t > 0 && t < 1) { const a = Math.atan2(y, x); I += Math.pow(1 - t, 1.3) * Math.min(1, t * 9) * (0.45 + 1.05 * n(d * 0.2, a * 2.2 + 30)) * (y < 0 ? 0.95 : 0.55); } const f = (d - Rg * 1.045) / 1.7; I += Math.exp(-f * f) * 0.95; I += Math.exp(-(d - Rg) / 22) * 0.13; }
      I *= dop * dop; o[0] = Math.min(255, I * 330); o[1] = Math.min(255, I * I * 150 + I * 72); o[2] = Math.min(255, I * I * I * 95 + I * 14); });
    c.restore(); gurultu(0.08);
  }, true);

  resim('okyanus dibi', '#04263f', function () {
    kut(0, 0, 640, 400, dikey(0, 400, '#2f9fc0', '#0f6590', '#08395d', '#04203a')); kut(0, 0, 640, 400, isik(250, -40, 330, 'rgba(210,255,250,.75)', 'rgba(120,220,230,0)'));
    c.save(); c.globalCompositeOperation = 'lighter'; c.filter = 'blur(5px)'; for (let i = 0; i < 9; i++) { const x = 90 + i * 40 + ar(-14, 14), w = ar(8, 26), k = (x - 250) * 1.25; const g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, 'rgba(190,250,250,' + ar(0.12, 0.28) + ')'); g.addColorStop(1, 'rgba(120,220,240,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, -10); c.lineTo(x + w, -10); c.lineTo(x + w * 3 + k, 340); c.lineTo(x + k - w, 340); c.fill(); } c.restore();
    const n = dokuYap(14, 5); [[262, 90, '#125a7e', 0.011, 0], [300, 90, '#0c4364', 0.014, 40]].forEach(q => { c.fillStyle = q[2]; c.beginPath(); c.moveTo(0, 400); for (let x = 0; x <= 640; x += 4) c.lineTo(x, q[0] + q[1] * (0.5 - n(x * q[3] + q[4], 6)) * 1.9); c.lineTo(640, 400); c.fill(); });
    // kum
    isle(320, 58, 0, 306, 640, 94, (u, v, o) => { const x = u * 640, ust = 0.16 + (n(x * 0.012, 3) - 0.5) * 0.36; if (v < ust) { o[3] = 0; return; } const z = 1 / (v + 0.35), d = Math.sin(x * z * 0.028 + z * 16 + n(x * 0.02, v * 6) * 8), p = 0.42 + v * 0.5 + d * 0.09 + (n(x * 0.5, v * 50) - 0.5) * 0.28, i = Math.exp(-Math.pow((u - 0.52) * 2.5, 2)) * 0.5 + 0.5; o[0] = 150 * p * i; o[1] = 176 * p * i; o[2] = 160 * p * i + 14; o[3] = Math.min(255, (v - ust) * 58 * 170); });
    // yosunlar
    const yosun = (x, y, h, renk) => { const f = ar(0, 6); for (let k = 0; k < 2; k++) { c.beginPath(); for (let t = 0; t <= 1; t += 0.05) { const px = x + Math.sin(t * 5 + f) * 11 * t + 7 * (1 - t) * (k ? 0 : 0), py = y - h * t, w = 6 * Math.sin(PI * Math.min(1, t * 0.85 + 0.15)); t ? c.lineTo(px - w, py) : c.moveTo(px - w, py); } for (let t = 1; t >= 0; t -= 0.05) { const px = x + Math.sin(t * 5 + f) * 11 * t, py = y - h * t, w = k ? -1 : 6 * Math.sin(PI * Math.min(1, t * 0.85 + 0.15)); c.lineTo(px + w, py); } c.fillStyle = k ? 'rgba(255,255,180,.14)' : renk; c.fill(); } }; [[26, 372, 200], [48, 384, 150], [70, 370, 220], [96, 388, 118], [596, 382, 170], [616, 372, 230], [634, 392, 180]].forEach((q, i) => yosun(q[0], q[1], q[2], i % 2 ? '#1c6b4a' : '#12543f'));
    // mercan ve kaya
    const mer = (x, y, l, a, k, renk) => { if (k < 1.6) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; c.lineCap = 'round'; cz([x, y, x2, y2], renk, k); cz([x - k * 0.2, y - 1, x2 - k * 0.2, y2 - 1], 'rgba(255,225,205,.25)', k * 0.28); mer(x2, y2, l * ar(0.7, 0.88), a - ar(0.25, 0.6), k * 0.72, renk); mer(x2, y2, l * ar(0.7, 0.88), a + ar(0.2, 0.6), k * 0.72, renk); }; mer(520, 372, 27, -1.6, 11, '#d0506a'); mer(560, 380, 20, -1.4, 9, '#e08a4a'); mer(142, 380, 19, -1.7, 8, '#a35ac0');
    [[474, 372, 44, 26], [178, 384, 34, 20]].forEach(q => { const g = c.createLinearGradient(q[0], q[1] - q[3], q[0], q[1] + q[3]); g.addColorStop(0, '#6d8f96'); g.addColorStop(1, '#152f3e'); c.fillStyle = g; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, s = ar(0.88, 1.08); c[i ? 'lineTo' : 'moveTo'](q[0] + Math.cos(a) * q[2] * s, q[1] + Math.sin(a) * q[3] * s); } c.fill(); });
    // ahtapot
    c.save(); c.translate(322, 296); c.fillStyle = 'rgba(0,20,35,.4)'; c.beginPath(); c.ellipse(0, 78, 118, 13, 0, 0, TAU); c.fill(); c.lineCap = 'round';
    [[-30, -104, 62, -120, 40, 1], [30, 104, 60, 128, 34, 1], [-22, -80, 82, -96, 60, 0], [22, 78, 84, 98, 64, 0], [-12, -46, 80, -62, 84, 0], [12, 42, 84, 60, 82, 0], [-4, -16, 72, -24, 90, 0], [5, 14, 74, 26, 90, 0]].forEach((q, i) => { let ox = q[0], oy = 22; for (let t = 0; t <= 1; t += 0.03) { const x = q[0] + (q[1] - q[0]) * t + (q[3] - q[1]) * t * t, y = 22 + (q[2] - 10) * Math.sin(t * PI * 0.62) * (q[5] ? 0.75 : 1) - (q[5] ? 34 * t * t : 0) + Math.sin(t * 9 + i) * 4 * t, k = 19 * (1 - t) + 3.5; cz([ox, oy, x, y], q[5] ? '#a83c38' : '#d25a45', k); if (!q[5]) { cz([ox - 1, oy - k * 0.24, x - 1, y - k * 0.24], 'rgba(255,190,150,.28)', k * 0.3); } ox = x; oy = y; } if (!q[5]) for (let t = 0.3; t < 0.95; t += 0.1) { const x = q[0] + (q[1] - q[0]) * t + (q[3] - q[1]) * t * t, y = 22 + (q[2] - 10) * Math.sin(t * PI * 0.62) + Math.sin(t * 9 + i) * 4 * t, k = 19 * (1 - t) + 3.5; daire(x, y + k * 0.28, k * 0.14, '#ffd9c0'); } });
    const g = c.createRadialGradient(-18, -44, 6, 0, -14, 72); g.addColorStop(0, '#ff9c78'); g.addColorStop(0.5, '#de6148'); g.addColorStop(1, '#8f2c34'); c.fillStyle = g; c.beginPath(); c.moveTo(-36, 26); c.bezierCurveTo(-34, 2, -60, -14, -52, -52); c.bezierCurveTo(-42, -92, 42, -92, 52, -52); c.bezierCurveTo(60, -14, 34, 2, 36, 26); c.bezierCurveTo(20, 40, -20, 40, -36, 26); c.fill(); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 38; daire(Math.cos(a) * d, -46 + Math.sin(a) * d * 0.7, ar(0.8, 3), 'rgba(120,30,40,.28)'); }
    [-19, 19].forEach(x => { c.fillStyle = '#c94f41'; c.beginPath(); c.ellipse(x, 1, 13, 14, 0, 0, TAU); c.fill(); daire(x, 1, 9.5, '#fdf6d8'); kutu(x - 6.5 + 1, 0, 13, 5, 2.5, '#17121a'); daire(x - 3, -3, 2, '#fff'); }); c.restore();
    // üç balık
    const balik = (x, y, s, y0, k1, k2) => { c.save(); c.translate(x, y); c.scale(s * y0, s); c.fillStyle = k2; c.beginPath(); c.moveTo(-22, 0); c.lineTo(-44, -16); c.quadraticCurveTo(-36, 0, -44, 16); c.fill(); c.beginPath(); c.moveTo(-10, -12); c.quadraticCurveTo(2, -30, 14, -12); c.fill(); const q = c.createLinearGradient(0, -18, 0, 18); q.addColorStop(0, k1); q.addColorStop(1, k2); c.fillStyle = q; c.beginPath(); c.moveTo(32, 1); c.bezierCurveTo(18, -22, -12, -20, -28, 0); c.bezierCurveTo(-12, 20, 18, 21, 32, 1); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.beginPath(); c.moveTo(8, -15); c.quadraticCurveTo(2, 0, 8, 15); c.stroke(); daire(19, -3, 4, '#fff'); daire(20, -3, 2.1, '#111'); c.restore(); }; balik(150, 150, 1, 1, '#ffd45a', '#e8872c'); balik(208, 188, 0.7, 1, '#ffd45a', '#e8872c'); balik(520, 122, 1.15, -1, '#79c9ff', '#2a62c0');
    // kayıp terlik
    c.save(); c.translate(238, 380); c.rotate(-0.16); c.fillStyle = 'rgba(0,20,35,.4)'; c.beginPath(); c.ellipse(3, 8, 36, 8, 0, 0, TAU); c.fill(); c.fillStyle = '#1f5fa8'; c.beginPath(); c.ellipse(0, 3, 33, 11, 0, 0, TAU); c.fill(); c.fillStyle = '#5aa5e8'; c.beginPath(); c.ellipse(0, -1, 33, 11, 0, 0, TAU); c.fill(); c.strokeStyle = '#f4f4f4'; c.lineWidth = 5; c.beginPath(); c.moveTo(-3, -11); c.quadraticCurveTo(4, -22, 20, -2); c.moveTo(-3, 9); c.quadraticCurveTo(4, -6, 20, -2); c.stroke(); c.restore();
    for (let i = 0; i < 26; i++) { const k = i % 3, x = [392, 100, 560][k] + ar(-12, 12), y = 250 - i * 9.5 + ar(-5, 5), q = ar(1.5, 5.5); daire(x, y, q, 'rgba(200,245,255,.16)'); c.strokeStyle = 'rgba(225,250,255,.65)'; c.lineWidth = 0.9; c.beginPath(); c.arc(x, y, q, 0, TAU); c.stroke(); daire(x - q * 0.35, y - q * 0.35, q * 0.22, '#fff'); }
    for (let i = 0; i < 150; i++) daire(ar(0, 640), ar(0, 400), ar(0.4, 1.3), 'rgba(210,245,250,' + ar(0.1, 0.45) + ')'); kut(0, 0, 640, 400, isik(320, 190, 430, 'rgba(0,15,35,0)', 'rgba(0,15,35,.6)')); gurultu(0.07);
  }, true);

  resim('masaüstü arka planı', '#26406e', function () {
    const n = dokuYap(27, 6), GX = 452;
    kut(0, 0, 640, 262, dikey(0, 262, '#2c4a86', '#7a78b4', '#f0a58e', '#ffdca6')); kut(0, 0, 640, 262, isik(GX, 196, 250, 'rgba(255,240,190,.95)', 'rgba(255,190,120,0)')); 
    isle(200, 70, 0, 0, 640, 200, (u, v, o) => { const k = n(u * 5 + 2, v * 7 + 1) + n(u * 11, v * 24) * 0.25 - 0.66, a = Math.max(0, Math.min(1, k * 5)) * (0.35 + v * 0.5); o[0] = 255; o[1] = 190 + v * 40; o[2] = 185 - v * 20; o[3] = a * 255 * (v > 0.85 ? (1 - v) / 0.15 : 1); }); daire(GX, 198, 14, '#fffbe6');
    // uzaktan yakına sıradağlar
    const sira = (yy, h, f, t, ust, alt) => { const Y = x => yy - h * Math.pow(1 - Math.abs(2 * n(x * f + t, t) - 1), 2.2) - h * 0.16 * n(x * f * 6 + t, 4); const g = c.createLinearGradient(0, yy - h, 0, yy + 24); g.addColorStop(0, ust); g.addColorStop(1, alt); c.fillStyle = g; c.beginPath(); c.moveTo(0, 270); for (let x = 0; x <= 640; x += 2) c.lineTo(x, Y(x)); c.lineTo(640, 270); c.fill(); };
    // karlı doruk: sırt çizgisi gölgeli sol yüzle güneşli sağ yüzü ayırır
    const doruk = (x, y, sol, sag) => {
      const T = 262, h = T - y, kirik = (x1, y1, x2, y2, s) => { const p = []; for (let i = 0; i <= 26; i++) { const t = i / 26, k = i % 26 ? s : 0; p.push([x1 + (x2 - x1) * t + ar(-k, k), y1 + (y2 - y1) * (t + Math.sin(t * PI) * 0.07) + ar(-k, k) * 0.7]); } return p; };
      const A = kirik(x, y, x - sol, T, 3), B = kirik(x, y, x + sag, T, 3), S = kirik(x, y, x + sag * 0.16, T, 6).map((q, i) => [q[0] + Math.sin(i * 0.8 + x) * 7 * Math.min(1, i / 6), q[1]]), dol = (P, Q, g) => { c.fillStyle = g; c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); Q.slice().reverse().forEach(q => c.lineTo(q[0], q[1])); c.fill(); };
      dol(A, B, dikey(y, T, '#8f7fa6', '#b893ac')); dol(A, S, dikey(y, T, '#4a5289', '#8a7ba6'));
      const ince = (P, Q, renk, d0) => { c.save(); c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); Q.slice().reverse().forEach(q => c.lineTo(q[0], q[1])); c.clip(); c.fillStyle = renk; c.beginPath(); c.moveTo(x - sol, y - 6); c.lineTo(x + sag, y - 6); for (let X = x + sag; X > x - sol; X -= 5) c.lineTo(X, y + h * d0 + (Math.round((X - x) / 5) % 2 ? 1 : -1) * ar(3, h * 0.13) + Math.sin(X * 0.16) * h * 0.06); c.fill(); for (let i = 0; i < 26; i++) { const X = ar(x - sol, x + sag), Y = y + h * ar(d0, d0 + 0.32), e = X > x ? 1 : -1; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + e * ar(6, 16), Y + ar(10, 28)); c.lineTo(X + e * ar(1, 5), Y + ar(7, 15)); c.fill(); } c.restore(); };
      ince(S, B, '#ffe9dc', 0.42); ince(A, S, '#98a3d6', 0.36);
      c.strokeStyle = 'rgba(70,60,110,.28)'; c.lineWidth = 1; for (let i = 0; i < 16; i++) { const t = ar(0.12, 0.85), Y = y + h * t, X = x + sag * t * ar(0.25, 0.85); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + ar(4, 14), Y + ar(10, 24)); c.stroke(); }
    };
    sira(236, 92, 0.008, 3, '#9c8fc0', '#eab6a6'); doruk(596, 128, 130, 110); doruk(120, 120, 130, 120); doruk(372, 134, 110, 130); doruk(262, 66, 170, 176); sira(258, 60, 0.016, 21, '#3c4a7c', '#7a6c90');
    // göl: göğün ve dağların aynası
    c.save(); c.beginPath(); c.rect(0, 256, 640, 144); c.clip(); const t = document.createElement('canvas'); t.width = 640; t.height = 256; { const m = c.getTransform(); t.getContext('2d').drawImage(c.canvas, m.e, m.f, 640 * m.a, 256 * m.d, 0, 0, 640, 256); } for (let y = 0; y < 144; y += 2) { const k = Math.sin(y * 0.9) * y * 0.035 + (n(y * 0.4, 2) - 0.5) * y * 0.14; c.drawImage(t, 0, Math.max(0, 253 - y * 1.6), 640, 2, k - 8, 256 + y, 656, 2.4); } kut(0, 256, 640, 144, dikey(256, 400, 'rgba(40,50,100,.1)', 'rgba(16,26,62,.72)')); for (let i = 0; i < 150; i++) { const y = 260 + Math.pow(r(), 1.5) * 130, w = (y - 250) * 0.3; kut(GX + ar(-1, 1) * (12 + (y - 256) * 0.34) - w / 2, y, w, 1.1, 'rgba(255,236,190,' + ar(0.15, 0.7) + ')'); } c.restore(); kut(0, 250, 640, 12, dikey(250, 262, 'rgba(255,225,205,0)', 'rgba(255,225,205,.4)', 'rgba(255,225,205,0)'));
    // yakın kıyı ve çamlar
    const cam = (x, y, h, renk) => { c.fillStyle = renk; c.beginPath(); c.moveTo(x, y - h); const k = 9; for (let i = 1; i <= k; i++) { const w = h * 0.2 * i / k * ar(0.8, 1.15); c.lineTo(x + w, y - h + h * 0.94 * i / k); c.lineTo(x + w * 0.45, y - h + h * 0.94 * i / k - h * 0.02); } c.lineTo(x + h * 0.02, y); c.lineTo(x - h * 0.02, y); for (let i = k; i >= 1; i--) { const w = h * 0.2 * i / k * ar(0.8, 1.15); c.lineTo(x - w * 0.45, y - h + h * 0.94 * i / k - h * 0.02); c.lineTo(x - w, y - h + h * 0.94 * i / k); } c.fill(); };
    for (let i = 0; i < 60; i++) { const x = ar(-10, 230); cam(x, 268 - x * 0.03, ar(13, 30) * (1.15 - x / 420), '#2c3a62'); } for (let i = 0; i < 24; i++) cam(ar(560, 650), 266, ar(12, 24), '#2c3a62');
    c.fillStyle = '#101a33'; c.beginPath(); c.moveTo(0, 400); c.lineTo(0, 330); for (let x = 0; x <= 640; x += 6) c.lineTo(x, 352 + 40 * Math.sin(Math.min(1, x / 400) * PI * 0.55) - (x > 470 ? (x - 470) * 0.24 : 0) + n(x * 0.06, 9) * 8 - 6); c.lineTo(640, 400); c.fill(); [[18, 372, 236], [62, 378, 176], [104, 384, 206], [142, 388, 112], [588, 380, 150], [622, 376, 214], [552, 388, 84]].forEach(q => cam(q[0], q[1], q[2], '#101a33'));
    c.strokeStyle = '#2c3358'; c.lineWidth = 1.5; c.lineCap = 'round'; [[446, 92, 7], [468, 82, 5.5], [428, 80, 5], [488, 98, 4.5]].forEach(q => { c.beginPath(); c.moveTo(q[0] - q[2], q[1] - q[2] * 0.3); c.quadraticCurveTo(q[0] - q[2] * 0.4, q[1] - q[2] * 0.7, q[0], q[1]); c.quadraticCurveTo(q[0] + q[2] * 0.4, q[1] - q[2] * 0.7, q[0] + q[2], q[1] - q[2] * 0.3); c.stroke(); }); gurultu(0.06);
  }, true);

  /* ================= (d) DEFTER SAYFASI FOTOĞRAFLARI =================
     .jpg konularının çizilmiş hâli: deftere kalemle yapılmış resmin telefonla çekilmiş fotoğrafı.
     Figür ayrı bir saydam katmana çizilir (öndeki şekil arkadakini siler), kâğıda çarpılarak basılır. */
  (function () {
  let KT = 'k', KR = '#3a3b42';   // kalem türü (k kurşun, t tükenmez, f keçeli) ve rengi
  const TEN = '#f3b98f', KIR = '#d8383a', MAV = '#3f7fd0', SAR = '#f2bf2c', YES = '#4f9e4a', KAH = '#9a6236', PEM = '#ee86a8', TUR = '#ee8430', MOR = '#8a5bb5', GRI = '#8e939c', SIY = '#34353b', ACK = '#8cc4ea', KRM = '#ecd2a0';
  function tara(p, renk) { // kuru boya ya da keçeli ile içini tarama
    let a = 1e9, b = 1e9, d = -1e9, f = -1e9; p.forEach(q => { a = Math.min(a, q[0]); d = Math.max(d, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); });
    const mx = (a + d) / 2, my = (b + f) / 2, u = Math.hypot(d - a, f - b) / 2 + 4, kc = KT === 'f', ara = kc ? 7 : 3.9, an = -0.85 + ar(-0.2, 0.2);
    c.save(); yol(p); c.clip(); c.fillStyle = c.strokeStyle = renk; c.globalAlpha = kc ? 0.7 : 0.36; c.fillRect(a - 2, b - 2, d - a + 4, f - b + 4);
    c.translate(mx, my); c.rotate(an); c.globalAlpha = kc ? 0.34 : 0.62; c.lineWidth = kc ? 6.4 : 2.9; c.beginPath();
    for (let y = -u, s = 1; y < u; y += ara * ar(0.8, 1.2), s = -s) { if (y === -u) c.moveTo(-u, y); c.quadraticCurveTo(0, y + ar(-3, 3), u * s, y + ar(-1.5, 1.5)); }
    c.stroke(); c.restore();
  }
  function z(p, renk, k) { // çizgi
    k = k || (KT === 'f' ? 4 : 2.3); renk = renk || KR; c.save();
    if (KT === 'k') { c.globalAlpha = 0.85; cek(p, renk, k); c.globalAlpha = 0.4; c.translate(ar(-1, 1), ar(-1, 1)); cek(p, renk, k * 0.8); }
    else if (KT === 't') { c.globalAlpha = 0.93; cek(p, renk, k); if (r() < 0.4) { c.globalAlpha = 0.6; c.translate(ar(-1.2, 1.2), ar(-1, 1)); cek(p, renk, k * 0.7); } }
    else { c.globalAlpha = 0.95; cek(p, renk, k); }
    c.restore();
  }
  function b(p, renk, k, kr) { // kapalı şekil: arkasını siler, boyar, çevresini çizer
    c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; yol(p); c.fill(); c.restore();
    if (renk && renk !== '#fff') tara(p, renk);
    if (k !== 0) z(p, kr, k);
  }
  const P = (n, renk, k, kr) => b(D(n, true), renk, k, kr), Y = (n, renk, k, kr) => b(E(n, true), renk, k, kr);
  const Q = (x, y, a, e, renk, k, kr) => b(T(x, y, a, e), renk, k, kr), R = (x, y, w, h, renk, k, kr) => P([x, y, x + w, y, x + w, y + h, x, y + h], renk, k, kr);
  const L = (n, renk, k) => z(D(n), renk, k), e = (n, renk, k) => z(E(n), renk, k);
  const N = (x, y, q, renk) => { c.fillStyle = renk || KR; yol(T(x, y, q, q)); c.fill(); };
  const W = (m, x, y, h, renk, k) => yaz(m, x, y, h, renk || KR, k || Math.max(1.8, h / 10));
  function Cb(x1, y1, x2, y2, w, renk) { const d = Math.hypot(x2 - x1, y2 - y1) || 1, a = -(y2 - y1) / d * w / 2, g = (x2 - x1) / d * w / 2; P([x1 + a, y1 + g, x2 + a, y2 + g, x2 - a, y2 - g, x1 - a, y1 - g], renk); }
  function don(x, y, a, f, s) { c.save(); c.translate(x, y); c.rotate(a); if (s) c.scale(s, Math.abs(s)); f(); c.restore(); }
  /* göz + ağız; tip: g gülen, o şaşkın, u üzgün, k kapalı göz, d dişli gülen */
  function yuz(x, y, s, tip) {
    const g = s * 0.38;
    if (tip === 'k') { e([x - g - s * 0.16, y, x - g, y + s * 0.09, x - g + s * 0.16, y]); e([x + g - s * 0.16, y, x + g, y + s * 0.09, x + g + s * 0.16, y]); }
    else { N(x - g, y, Math.max(1.9, s * 0.1)); N(x + g, y, Math.max(1.9, s * 0.1)); }
    if (tip === 'o') Q(x, y + s * 0.5, s * 0.15, s * 0.2, KIR);
    else if (tip === 'd') Y([x - s * 0.42, y + s * 0.32, x, y + s * 0.38, x + s * 0.42, y + s * 0.32, x, y + s * 0.78], KIR);
    else { const k = tip === 'u' ? -0.16 : 0.18; e([x - s * 0.36, y + s * 0.45 - k * s * 0.5, x, y + s * 0.45 + k * s, x + s * 0.36, y + s * 0.45 - k * s * 0.5]); }
  }
  /* çocuk figürü, y: ayak hizası. o = {r gövde, p pantolon, s saç, u uzun saç, e etek, k:[solx,soly,sağx,sağy] eller, y yüz tipi, b:[sol ayak,sağ ayak]} */
  function ins(x, y, h, o) {
    o = o || {}; const q = h * 0.16, k = o.k || [-0.24, 0.38, 0.24, 0.38], a = o.b || [-0.1, 0.1], rn = o.r || MAV, hx = x, hy = y - h + q, w = h * 0.08;
    if (o.u) Y([hx - q * 0.8, hy - q * 0.9, hx + q * 0.8, hy - q * 0.9, hx + q * 1.35, hy + q * 1.5, hx, hy + q * 1.3, hx - q * 1.35, hy + q * 1.5], o.s || KAH);
    [0, 1].forEach(i => { const ax = x + a[i] * h, s = i ? 1 : -1; Cb(x + s * h * 0.06, y - h * 0.34, ax, y - h * 0.04, w * 1.1, o.e ? TEN : o.p || MAV); Q(ax + s * h * 0.025, y - h * 0.025, h * 0.055, h * 0.032, SIY); });
    [0, 1].forEach(i => { const s = i ? 1 : -1, ex = x + k[i * 2] * h, ey = y - k[i * 2 + 1] * h; Cb(x + s * h * 0.09, y - h * 0.62, ex, ey, w, rn); Q(ex, ey, h * 0.035, h * 0.035, TEN); });
    if (o.e) P([x - h * 0.09, y - h * 0.69, x + h * 0.09, y - h * 0.69, x + h * 0.21, y - h * 0.26, x - h * 0.21, y - h * 0.26], rn);
    else P([x - h * 0.12, y - h * 0.69, x + h * 0.12, y - h * 0.69, x + h * 0.13, y - h * 0.32, x - h * 0.13, y - h * 0.32], rn);
    Q(hx, hy, q, q, TEN); if (o.y !== '-') yuz(hx, hy, q, o.y);
    if (o.s !== 0) Y([hx - q * 1.04, hy - q * 0.05, hx - q * 0.9, hy - q * 0.85, hx, hy - q * 1.25, hx + q * 0.9, hy - q * 0.85, hx + q * 1.04, hy - q * 0.05, hx + q * 0.45, hy - q * 0.5, hx - q * 0.3, hy - q * 0.42], o.s || KAH);
  }
  function kedi(x, y, s, rk, tip) {
    [-1, 1].forEach(i => { P([x + i * s * 0.95, y - s * 0.1, x + i * s * 0.85, y - s * 1.25, x + i * s * 0.15, y - s * 0.72], rk); P([x + i * s * 0.76, y - s * 0.5, x + i * s * 0.74, y - s * 0.98, x + i * s * 0.42, y - s * 0.72], PEM, 0); });
    Q(x, y, s, s * 0.84, rk);
    [-1, 1].forEach(i => { if (tip === 'k') e([x + i * s * 0.58, y - s * 0.05, x + i * s * 0.4, y + s * 0.06, x + i * s * 0.22, y - s * 0.05]); else { Q(x + i * s * 0.4, y - s * 0.08, s * 0.17, s * 0.2, '#fff'); N(x + i * s * 0.4, y - s * 0.05, s * 0.1); } for (let j = -1; j < 2; j++) L([x + i * s * 0.55, y + s * (0.3 + j * 0.07), x + i * s * 1.35, y + s * (0.26 + j * 0.2)], null, 1.6); });
    P([x - s * 0.11, y + s * 0.18, x + s * 0.11, y + s * 0.18, x, y + s * 0.31], PEM); e([x - s * 0.28, y + s * 0.4, x - s * 0.12, y + s * 0.48, x, y + s * 0.32, x + s * 0.12, y + s * 0.48, x + s * 0.28, y + s * 0.4]);
  }
  function kopek(x, y, s, rk, kl, dil) {
    Q(x, y, s * 0.86, s * 0.92, rk);
    [-1, 1].forEach(i => { Y([x + i * s * 0.55, y - s * 0.82, x + i * s * 1.05, y - s * 0.72, x + i * s * 1.24, y + s * 0.1, x + i * s * 1.02, y + s * 0.5, x + i * s * 0.78, y + s * 0.1], kl); N(x + i * s * 0.32, y - s * 0.2, s * 0.1); });
    if (dil) Y([x - s * 0.13, y + s * 0.6, x + s * 0.17, y + s * 0.6, x + s * 0.15, y + s * 1.02, x - s * 0.08, y + s * 1.0], PEM);
    Q(x, y + s * 0.38, s * 0.48, s * 0.34, '#fff'); Q(x, y + s * 0.2, s * 0.19, s * 0.13, SIY); e([x - s * 0.28, y + s * 0.44, x - s * 0.1, y + s * 0.56, x, y + s * 0.36, x + s * 0.1, y + s * 0.56, x + s * 0.28, y + s * 0.44]);
  }
  const tek = (x, y, q) => { Q(x, y, q, q, SIY); Q(x, y, q * 0.45, q * 0.45, '#fff'); };
  const cim = (a, d, y, renk) => { const n = []; for (let x = a; x < d; x += 9) n.push(x, y + ar(-2, 2), x + 3, y - ar(6, 13), x + 6, y); L(n, renk || YES, 2.4); };
  const dal = (a, d, y, renk, k) => { const n = []; for (let x = a, i = 0; x <= d; x += 13, i++) n.push(x, y + (i % 2 ? -5 : 4)); e(n, renk || MAV, k || 2.6); };
  const gun = (x, y, q) => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12, u = q * ar(1.5, 1.85); L([x + Math.cos(a) * q * 1.22, y + Math.sin(a) * q * 1.22, x + Math.cos(a) * u, y + Math.sin(a) * u], TUR); } Q(x, y, q, q, SAR, null, TUR); };
  const blt = (x, y, s, renk) => Y([x - 40 * s, y + 10 * s, x - 36 * s, y - 8 * s, x - 15 * s, y - 11 * s, x, y - 25 * s, x + 19 * s, y - 11 * s, x + 39 * s, y - 7 * s, x + 40 * s, y + 11 * s, x, y + 13 * s], renk || '#fff');
  const yld = (x, y, q, renk, k) => { const n = [], a0 = ar(-0.25, 0.25) - PI / 2; for (let i = 0; i < 10; i++) { const a = a0 + i * PI / 5, d = i % 2 ? q * 0.44 : q; n.push(x + Math.cos(a) * d, y + Math.sin(a) * d); } P(n, renk || SAR, k); };
  const cck = (x, y, h, renk) => { e([x, y, x + ar(-4, 4), y - h * 0.5, x, y - h], YES, 2.6); Y([x, y - h * 0.35, x + h * 0.16, y - h * 0.5, x + h * 0.24, y - h * 0.42, x + h * 0.1, y - h * 0.33], YES, 1.6); for (let i = 0; i < 6; i++) Q(x + Math.cos(i * 1.047) * h * 0.13, y - h + Math.sin(i * 1.047) * h * 0.13, h * 0.09, h * 0.09, renk, 1.6); Q(x, y - h, h * 0.075, h * 0.075, SAR, 1.6); };
  const agac = (x, y, h, renk) => { P([x - h * 0.07, y, x - h * 0.05, y - h * 0.5, x + h * 0.05, y - h * 0.5, x + h * 0.07, y], KAH); Y([x - h * 0.3, y - h * 0.42, x - h * 0.33, y - h * 0.68, x - h * 0.16, y - h * 0.92, x + h * 0.05, y - h, x + h * 0.25, y - h * 0.85, x + h * 0.33, y - h * 0.62, x + h * 0.24, y - h * 0.42, x, y - h * 0.38], renk || YES); };
  const cam = (x, y, h) => { R(x - h * 0.04, y - h * 0.14, h * 0.08, h * 0.14, KAH); for (let i = 0; i < 3; i++) { const a = y - h * (0.12 + i * 0.25), w = h * (0.28 - i * 0.06); P([x - w, a, x, a - h * 0.4, x + w, a], YES); } };

  /* kâğıt, masa, ışık */
  function masaCiz(m) {
    if (m < 2) { // ahşap
      const t = m ? ['#6b4630', '#7d543a', '#4d3021'] : ['#c49a6a', '#d0a878', '#a67c4e']; kut(0, 0, GW, GH, t[0]); const g = dokuYap(5 + m, 3);
      for (let y = 0; y < GH; y += 3) { c.strokeStyle = g(3, y * 0.09) > 0.5 ? t[1] : t[2]; c.globalAlpha = 0.16 + 0.4 * g(9, y * 0.2); c.lineWidth = 2.4; c.beginPath(); for (let x = 0; x <= GW; x += 40) c.lineTo(x, y + 9 * g(x * 0.006, y * 0.012)); c.stroke(); } c.globalAlpha = 1;
    } else if (m === 2) { kut(0, 0, GW, GH, dikey(0, GH, '#d9dbdc', '#b9bcc0')); } // beyaz masa
    else { const k = m === 3 ? 'rgba(190,52,52,.5)' : 'rgba(52,104,150,.5)'; kut(0, 0, GW, GH, '#efe9dd'); for (let i = -20; i < 700; i += 44) { kut(i, 0, 22, GH, k); kut(0, i, GW, 22, k); } } // kareli örtü
  }
  function kalemKoy(x, y, a, renk) { c.save(); c.translate(x, y); c.rotate(a); c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 9; c.shadowOffsetX = 4; c.shadowOffsetY = 6; kut(0, -6, 210, 12, renk); c.restore();
    kut(0, -6, 210, 4, 'rgba(255,255,255,.35)'); kut(0, 2, 210, 4, 'rgba(0,0,0,.22)'); c.fillStyle = '#e7c496'; c.beginPath(); c.moveTo(0, -6); c.lineTo(-22, 0); c.lineTo(0, 6); c.fill(); c.fillStyle = '#2b2b2e'; c.beginPath(); c.moveTo(-15, -2); c.lineTo(-23, 0); c.lineTo(-15, 2); c.fill(); c.restore(); }
  let taneTuvali = null;
  const MASA = ['#c49a6a', '#6b4630', '#c9ccce', '#dcb9b0', '#b9c6cf'];
  let sira = 0;
  function defter(ad, tur, f, kr) {
    const no = sira++, m = [0, 2, 1, 3, 0, 4, 1][no % 7], kg = [0, 1, 0, 2, 1, 0, 1, 2][no % 8], cilt = [0, 1, 2][no % 3];
    resim(ad, MASA[m], function () {
      const ana = c, ol = Math.max(0.2, Math.min(2.5, c.getTransform().a || 1)), t = document.createElement('canvas'); t.width = Math.ceil(GW * ol); t.height = Math.ceil(GH * ol);
      const eg = (no % 2 ? 1 : -1) * ar(0.03, 0.085), x0 = ar(52, 78), x1 = ar(572, 600), ust = no % 4 < 2, y0 = ust ? ar(14, 26) : -90, y1 = ust ? 500 : ar(376, 388);
      masaCiz(m);
      c.save(); c.translate(320, 200); c.rotate(eg); c.transform(1, 0, ar(-0.03, 0.03), 1, 0, 0); c.translate(-320, -200);
      // alttaki yapraklar ve sayfa
      c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 18 * ol; c.shadowOffsetX = 5 * ol; c.shadowOffsetY = 8 * ol; kut(cilt === 2 ? -200 : x0, y0, x1 - (cilt === 2 ? -200 : x0) + 4, y1 - y0 + 4, '#dcd8cc'); c.restore();
      kut(x0, y0 + 1, x1 - x0 + 2, y1 - y0 + 1, '#e9e5d9'); kut(x0, y0, x1 - x0, y1 - y0, kg === 2 ? '#f7f3e8' : '#fbfaf4');
      c.save(); c.beginPath(); c.rect(cilt === 2 ? -200 : x0, y0, x1 - (cilt === 2 ? -200 : x0), y1 - y0); c.clip();
      if (cilt === 2) kut(-200, y0, 200 + x0, y1 - y0, '#f1eee3');
      const sol = cilt === 2 ? -200 : x0;
      if (kg === 0) { for (let y = y0 + (ust ? 46 : 20); y < y1; y += 21) kut(sol, y, x1 - sol, 1.1, 'rgba(96,138,200,.5)'); kut(x0 + 38, y0, 1.3, y1 - y0, 'rgba(214,80,90,.55)'); }
      if (kg === 1) { for (let y = y0 + 9; y < y1; y += 14.5) kut(sol, y, x1 - sol, 0.9, 'rgba(104,148,196,.42)'); for (let x = x0 + 9; x < x1; x += 14.5) kut(x, y0, 0.9, y1 - y0, 'rgba(104,148,196,.42)'); for (let x = x0 - 9; x > sol; x -= 14.5) kut(x, y0, 0.9, y1 - y0, 'rgba(104,148,196,.42)'); }
      if (cilt === 2) { const g = c.createLinearGradient(x0 - 46, 0, x0 + 60, 0); g.addColorStop(0, 'rgba(60,50,40,0)'); g.addColorStop(0.42, 'rgba(60,50,40,.42)'); g.addColorStop(0.5, 'rgba(60,50,40,.3)'); g.addColorStop(1, 'rgba(60,50,40,0)'); kut(x0 - 46, y0, 106, y1 - y0, g); }
      c.restore();
      // figür
      c = t.getContext('2d'); c.scale(ol, ol); c.lineJoin = c.lineCap = 'round'; KAL = 2.4; TIT = 0.55; KT = tur; KR = kr || (tur === 'k' ? '#3a3b42' : tur === 't' ? '#1f3a9a' : '#1d1d22');
      try {
        f();
        if (tur !== 'f') { // kâğıt dokusu kalemi yer yer tutmaz
          if (!taneTuvali) { taneTuvali = document.createElement('canvas'); taneTuvali.width = taneTuvali.height = 160; const k = taneTuvali.getContext('2d'), d = k.createImageData(160, 160), q = tohumla(31); for (let i = 3; i < d.data.length; i += 4) { const v = q(); d.data[i] = v > 0.62 ? (v - 0.62) * 520 : 0; } k.putImageData(d, 0, 0); }
          c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = tur === 'k' ? 0.8 : 0.35; c.fillStyle = c.createPattern(taneTuvali, 'repeat'); c.fillRect(0, 0, t.width, t.height);
        }
      } finally { c = ana; }
      c.globalCompositeOperation = 'multiply'; c.drawImage(t, 0, 0, GW, GH); c.globalCompositeOperation = 'source-over';
      if (cilt === 1) for (let y = y0 + 10; y < y1 - 4; y += 17) { daire(x0 + 11, y, 3.6, '#6d665c'); c.strokeStyle = '#8f949b'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x0 + 11, y); c.quadraticCurveTo(x0 - 2, y - 9, x0 - 9, y + 1); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x0 + 9, y - 2); c.quadraticCurveTo(x0 - 1, y - 9, x0 - 8, y - 1); c.stroke(); }
      if (no % 3 !== 1) kalemKoy(x1 + 8, ust ? 306 : 96, ust ? 1.2 : -1.1, [SAR, KIR, MAV, YES, SIY][no % 5]);
      c.restore();
      // telefonun ve elin gölgesi, pencere ışığı, köşe kararması
      const kx = no % 3 === 0 ? 0 : 640, ky = no % 5 < 3 ? 400 : 0; c.save(); c.globalCompositeOperation = 'multiply';
      let g = c.createRadialGradient(kx, ky, 40, kx, ky, 330); g.addColorStop(0, 'rgba(70,72,96,.62)'); g.addColorStop(0.55, 'rgba(110,112,135,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); kut(0, 0, GW, GH, g);
      kut(0, 0, GW, GH, ['#fff3de', '#eef3fb', '#fdf6ea', '#f3ead9'][no % 4]);
      g = c.createRadialGradient(320, 200, 210, 320, 200, 430); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(90,80,80,.5)'); kut(0, 0, GW, GH, g); c.restore();
      isik(640 - kx, 400 - ky, 360, 'rgba(255,250,232,.3)', 'rgba(255,250,232,0)'); gurultu(0.13);
    });
  }
  defter('sınıf fotoğrafı', 'k', function () {
    R(150, 48, 340, 105, '#3f7d5c'); W('3-B SINIFI', 205, 78, 30, '#fff', 4);
    [[KIR, SIY], [YES, KAH, 1], [SAR, SIY], [MOR, TUR, 1], [MAV, KAH]].forEach((q, i) => ins(186 + i * 66, 272, 150, { r: q[0], s: q[1], u: q[2], e: q[2] }));
    [[MAV, KAH, 1, 'd'], [TUR, SIY, 0, 'o'], [PEM, SIY, 1, 'g'], [YES, TUR, 0, 'd']].forEach((q, i) => ins(220 + i * 66, 352, 142, { r: q[0], s: q[1], u: q[2], e: q[2], y: q[3], k: i === 1 ? [-0.24, 0.38, 0.34, 0.95] : null }));
  });
  defter('karne günü', 't', function () {
    ins(200, 345, 250, { r: KIR, s: SIY, y: 'd', k: [-0.24, 0.95, 0.38, 0.55] });
    don(405, 190, 0.07, () => { R(-105, -130, 210, 270, '#fff'); W('KARNE', -68, -112, 32, KIR, 3.6); [['MATEMATİK', 5], ['TÜRKÇE', 5], ['MÜZİK', 4], ['BEDEN', 5]].forEach((q, i) => { W(q[0], -92, -52 + i * 36, 15); R(56, -58 + i * 36, 34, 28, '#fff'); W(q[1] + '', 66, -54 + i * 36, 20, KIR, 2.6); }); yld(-60, 112, 15); yld(-15, 112, 15); yld(30, 112, 15); });
    Q(296, 208, 9, 9, TEN);
  });
  defter('dinozor oyuncağım', 'f', function () {
    [225, 285, 345, 392].forEach((x, i) => R(x, 235, 30, 66, i % 2 ? YES : '#3d7f3b'));
    Y([128, 246, 180, 218, 235, 180, 300, 162, 355, 172, 392, 150, 402, 100, 422, 66, 462, 58, 500, 78, 498, 104, 455, 112, 440, 150, 434, 210, 405, 252, 330, 268, 250, 262, 190, 248], YES);
    [[250, 205, 12], [295, 192, 14], [340, 215, 12], [285, 236, 9], [385, 205, 11], [420, 125, 7]].forEach(q => Q(q[0], q[1], q[2], q[2] * 0.8, '#2f6d2f', 0)); Q(456, 78, 7, 8, '#fff'); N(458, 79, 3.4); e([470, 100, 484, 98, 496, 90]);
    R(200, 300, 250, 20, KIR); tek(240, 330, 22); tek(410, 330, 22); e([450, 310, 490, 318, 505, 285, 535, 270], KAH, 3); Q(541, 265, 10, 10, SAR);
  });
  defter('lego kulesi', 'f', function () {
    const br = (x, y, w, rk) => { for (let i = 8; i < w - 12; i += 26) R(x + i, y - 8, 15, 10, rk); R(x, y, w, 33, rk); };
    [[190, 316, 240, YES], [215, 283, 110, KIR], [325, 283, 84, SAR], [225, 250, 84, MAV], [309, 250, 110, TUR], [240, 217, 136, SAR], [262, 184, 84, KIR], [346, 184, 58, MAV], [276, 151, 110, YES], [300, 118, 84, TUR], [312, 85, 58, KIR]].forEach(q => br(q[0], q[1], q[2], q[3]));
    L([341, 78, 341, 40]); P([341, 40, 374, 50, 341, 60], SAR); br(462, 316, 58, MAV); don(150, 325, 0.5, () => br(-28, -16, 58, KIR));
  });
  defter('sirk günü', 'k', function () {
    const n = 6; for (let i = 0; i < n; i++) { const a = 160 + i * 47, d = a + 47; P([a + 6, 185, d + 6, 185, d, 330, a, 330], i % 2 ? '#fff' : KIR); }
    for (let i = 0; i < n; i++) { const a = 145 + i * 53, d = a + 53; P([a, 180, 304, 78, d, 180], i % 2 ? SAR : KIR); Y([a, 178, d, 178, a + 40, 200, a + 13, 200], i % 2 ? KIR : SAR); }
    P([268, 330, 304, 225, 340, 330], SIY); L([304, 80, 304, 44]); P([304, 44, 340, 54, 304, 65], MAV); R(262, 196, 86, 30, '#fff'); W('SİRK', 274, 202, 18, KIR, 2.6);
    // palyaço
    [-1, 1].forEach(i => Q(498 + i * 34, 214, 17, 20, TUR)); Q(498, 220, 35, 37, '#fff'); yuz(498, 212, 34, 'd'); Q(498, 222, 9, 9, KIR); P([478, 188, 498, 138, 520, 188], MAV); Q(498, 136, 8, 8, SAR); P([470, 262, 526, 262, 540, 335, 456, 335], SAR); [280, 305].forEach(y => Q(498, y, 6, 6, KIR)); Y([498, 262, 462, 248, 462, 276], KIR); Y([498, 262, 534, 248, 534, 276], KIR); cim(130, 545, 340);
  });
  defter('voleybol maçı', 't', function () {
    L([115, 340, 540, 340]); Cb(325, 340, 325, 112, 8, GRI); R(268, 120, 114, 66, '#fff'); for (let i = 1; i < 8; i++) L([268 + i * 14.2, 120, 268 + i * 14.2, 186], null, 1.2); for (let i = 1; i < 5; i++) L([268, 120 + i * 13.2, 382, 120 + i * 13.2], null, 1.2); L([268, 120, 382, 120], KIR, 4);
    ins(222, 318, 200, { r: KIR, p: SIY, k: [-0.28, 0.7, 0.24, 1.06], y: 'd', b: [-0.2, 0.08] }); ins(445, 335, 195, { r: MAV, p: SIY, s: SIY, k: [-0.14, 1.1, 0.14, 1.1], y: 'o' }); ins(150, 338, 160, { r: KIR, s: TUR, u: 1, p: SIY });
    Q(300, 72, 26, 26, SAR); e([276, 64, 300, 74, 325, 66]); e([290, 48, 298, 72, 290, 96]); e([312, 50, 306, 72, 314, 94]); L([262, 92, 248, 100]); L([260, 78, 242, 80]); W('3-2', 440, 50, 28, KIR, 3);
  });
  defter('yunus gösterisi', 'k', function () {
    Q(400, 118, 62, 72, KIR); Q(400, 118, 49, 59, '#fff'); L([400, 190, 400, 268], null, 4);
    don(318, 150, 0.12, () => { P([-118, 62, -160, 58, -138, 82, -140, 112, -106, 78], '#5f8fc0'); Y([128, 12, 92, 2, 72, -26, 28, -46, -28, -34, -80, 8, -120, 70, -74, 46, -20, 24, 34, 26, 84, 26], '#6fa3d6'); Y([92, 20, 40, 26, -20, 24, -72, 46, -20, 38, 40, 40], '#fff', 1.8); P([-8, -42, -34, -78, 24, -46], '#5f8fc0'); Y([26, 20, 6, 62, 46, 26], '#5f8fc0'); N(76, -4, 4.4); e([124, 14, 98, 17, 80, 10]); });
    R(110, 270, 430, 80, ACK, 2.3); [272, 296, 322].forEach((y, i) => dal(114, 536, y, i ? '#2f6db4' : null)); [[160, 246], [184, 232], [205, 250], [176, 214]].forEach(q => Y([q[0], q[1] - 9, q[0] + 5, q[1] + 3, q[0] - 5, q[1] + 3], ACK, 1.8)); ins(500, 268, 112, { r: SAR, k: [-0.3, 0.95, 0.25, 0.4] });
  });
  const ari = (x, y, s) => { Q(x - s * 0.15, y - s * 0.7, s * 0.34, s * 0.5, '#fff'); Q(x + s * 0.35, y - s * 0.7, s * 0.3, s * 0.46, '#fff'); Q(x, y, s, s * 0.62, SAR); [-0.35, 0.05, 0.4].forEach(k => L([x + k * s, y - s * 0.52, x + k * s, y + s * 0.52], SIY, s * 0.17)); N(x - s * 0.68, y - s * 0.1, 2.4); L([x - s * 0.8, y - s * 0.4, x - s * 1.1, y - s * 0.85], null, 1.8); };
  defter('arı kovanı', 'k', function () {
    L([170, 330, 460, 330], KAH, 7); [[190, 325], [440, 325]].forEach(q => L([q[0], q[1], q[0], 358], KAH, 7));
    [[312, 296, 128, 34], [312, 246, 120, 33], [312, 196, 103, 32], [312, 148, 76, 30], [312, 106, 44, 25]].forEach(q => Y([q[0] - q[2], q[1], q[0] - q[2] * 0.92, q[1] - q[3] * 0.85, q[0], q[1] - q[3], q[0] + q[2] * 0.92, q[1] - q[3] * 0.85, q[0] + q[2], q[1], q[0] + q[2] * 0.92, q[1] + q[3] * 0.85, q[0], q[1] + q[3], q[0] - q[2] * 0.92, q[1] + q[3] * 0.85], '#e5a92f'));
    Q(312, 272, 30, 32, SIY); ari(150, 118, 24); ari(500, 180, 26); ari(455, 82, 19); ari(168, 232, 18); ari(385, 262, 15); [[182, 130, 200, 150, 222, 140, 232, 160], [470, 196, 452, 216, 440, 206, 428, 222]].forEach(q => { c.save(); c.setLineDash([3, 8]); e(q, null, 2); c.restore(); });
  });
  defter('tavuk ve civciv', 'f', function () {
    L([255, 268, 250, 326, 232, 334]); L([250, 326, 266, 334]); L([300, 268, 302, 326, 286, 334]); L([302, 326, 320, 334]);
    Y([148, 128, 178, 158, 215, 172, 268, 172, 300, 130, 318, 84, 350, 76, 372, 100, 368, 160, 356, 220, 316, 268, 250, 278, 190, 250, 160, 200], '#fff'); Y([205, 200, 262, 190, 298, 208, 270, 244, 225, 236], KRM); e([228, 212, 250, 222, 272, 212]); e([165, 150, 172, 176, 188, 194]);
    Y([318, 84, 312, 56, 328, 66, 336, 46, 348, 64, 364, 54, 358, 84], KIR); P([371, 98, 402, 110, 370, 120], TUR); Y([366, 120, 380, 128, 374, 148, 362, 138], KIR); N(350, 98, 4.6);
    [[418, 304, 1], [478, 312, 0.95], [532, 300, 0.85]].forEach(q => don(q[0], q[1], 0, () => { L([-7, 18, -7, 32]); L([7, 18, 7, 32]); Q(0, 2, 24, 20, SAR); Q(-13, -22, 15, 14, SAR); P([-27, -24, -39, -18, -27, -14], TUR); N(-16, -25, 2.8); e([-2, 0, 8, 8, 16, -2]); }, q[2])); cim(120, 545, 344);
  });
  defter('panda', 'k', function () {
    [[262, 300], [372, 300]].forEach(q => { Q(q[0], q[1], 42, 32, SIY); Q(q[0], q[1] + 4, 16, 13, '#fff'); });
    Q(317, 250, 82, 82, '#fff'); [[262, 300], [372, 300]].forEach(q => { Q(q[0] + (q[0] < 300 ? -14 : 14), q[1] + 12, 36, 34, SIY); Q(q[0] + (q[0] < 300 ? -14 : 14), q[1] + 16, 15, 14, GRI, 1.5); });
    [-1, 1].forEach(i => Q(317 + i * 62, 68, 25, 25, SIY)); Q(317, 124, 84, 73, '#fff'); [-1, 1].forEach(i => { don(317 + i * 34, 122, i * 0.5, () => Q(0, 0, 19, 25, SIY)); Q(317 + i * 31, 120, 7.5, 7.5, '#fff', 0); N(317 + i * 31, 121, 3.8); }); Q(317, 150, 12, 8, SIY); e([297, 164, 308, 172, 317, 160, 326, 172, 337, 164]);
    L([398, 330, 424, 90], '#4d8b38', 9); [[404, 270], [410, 215], [416, 160]].forEach(q => L([q[0] - 6, q[1], q[0] + 8, q[1] + 2])); [[424, 95, 462, 70], [422, 110, 392, 78], [418, 150, 460, 138]].forEach(q => Y([q[0], q[1], (q[0] + q[2]) / 2, q[3] - 4, q[2], q[3], (q[0] + q[2]) / 2 + 4, q[1] + 2], YES));
    Y([370, 196, 398, 205, 428, 232, 418, 250, 388, 244, 360, 226], SIY); Y([262, 200, 232, 226, 226, 262, 246, 268, 270, 240], SIY);
  });
  defter('koala', 'k', function () {
    Cb(420, 370, 405, 30, 46, KAH); [80, 150, 260, 320].forEach(y => e([396, y, 408, y + 6, 420, y - 2])); Cb(400, 90, 520, 52, 16, KAH); [[500, 56, 1], [470, 66, -1], [522, 48, -1]].forEach(q => Y([q[0], q[1], q[0] + 14, q[1] + q[2] * 22, q[0] + 8, q[1] + q[2] * 42, q[0] - 8, q[1] + q[2] * 22], YES));
    Y([250, 210, 310, 200, 372, 222, 385, 290, 350, 335, 280, 335, 240, 290], '#9aa0ab'); Y([268, 240, 310, 232, 330, 270, 310, 318, 275, 310], '#fff', 1.6); [[330, 230], [340, 305]].forEach(q => Y([q[0], q[1] - 16, q[0] + 60, q[1] - 26, q[0] + 108, q[1] - 14, q[0] + 104, q[1] + 8, q[0] + 50, q[1] + 10, q[0], q[1] + 18], '#8b919c')); [[440, 210], [440, 290]].forEach(q => [0, 7, 14].forEach(k => L([q[0] - 4, q[1] + k, q[0] + 6, q[1] + k])));
    [-1, 1].forEach(i => { Q(285 + i * 82, 92, 42, 42, '#9aa0ab'); Q(285 + i * 82, 95, 25, 25, PEM, 1.5); }); Q(285, 142, 84, 74, '#a9afb9'); Q(285, 150, 19, 28, SIY); N(248, 130, 7); N(322, 130, 7); e([262, 188, 285, 197, 308, 188]);
  });
  defter('ayı uykuda', 'k', function () {
    Y([110, 345, 118, 190, 190, 80, 320, 48, 450, 82, 525, 190, 538, 345], '#a5a29c'); Y([165, 345, 172, 220, 235, 140, 325, 120, 415, 142, 478, 220, 488, 345], '#55565e');
    Y([205, 340, 200, 270, 250, 215, 340, 210, 420, 245, 452, 300, 448, 342], KAH); Q(452, 318, 14, 14, KAH);
    [-1, 1].forEach(i => { Q(262 + i * 42, 236, 18, 18, KAH); Q(262 + i * 42, 238, 9, 9, KRM, 1.4); }); Q(262, 282, 60, 50, KAH); Q(262, 300, 28, 21, KRM); Q(262, 291, 10, 7, SIY); yuz(262, 272, 58, 'k'); Q(208, 334, 30, 15, KAH); Q(312, 334, 30, 15, KAH);
    W('Z', 340, 172, 26, '#fff', 4); W('Z', 372, 150, 20, '#fff', 3.4); L([110, 346, 540, 346]); cim(490, 545, 346); W('KIŞ UYKUSU', 420, 44, 15);
  });
  defter('kirpi', 'k', function () {
    const n = []; for (let i = 0; i <= 34; i++) { const a = PI * (1.06 - i / 34 * 1.0), q = i % 2 ? 1.2 : 0.97; n.push(300 + Math.cos(a) * 150 * q, 292 - Math.sin(a) * 158 * q); } n.push(425, 300, 160, 305); P(n, '#8a6a50');
    for (let i = 0; i < 44; i++) { const a = ar(0.12, 3.0), q = ar(0.25, 0.86), x = 300 + Math.cos(a) * 150 * q, y = 290 - Math.sin(a) * 155 * q; L([x - Math.cos(a) * 9 - 3, y + Math.sin(a) * 9, x + Math.cos(a) * 9, y - Math.sin(a) * 11], '#4a372a', 2.2); }
    Y([400, 200, 440, 212, 478, 246, 524, 278, 512, 292, 470, 304, 400, 308, 372, 260], KRM); Q(522, 280, 11, 9, SIY); Q(405, 214, 17, 18, KRM); N(456, 250, 5.5); e([474, 290, 486, 284, 494, 276]); Q(446, 276, 11, 7, PEM, 0); [215, 285, 385, 430].forEach(x => Q(x, 316, 19, 10, KRM));
    Q(268, 104, 27, 25, KIR); L([268, 82, 274, 66], KAH, 3); Y([274, 72, 292, 60, 300, 70, 286, 78], YES); cim(125, 545, 336);
  });
  defter('fare', 't', function () {
    e([170, 285, 120, 290, 105, 250, 135, 225, 118, 190], PEM, 5); Y([165, 300, 172, 225, 225, 178, 300, 180, 350, 215, 400, 268, 392, 292, 340, 308, 220, 312], '#aeb4bf'); [-1, 1].forEach(i => { Q(312 + i * 24, 186 + i * 6, 34, 36, '#aeb4bf'); Q(312 + i * 24, 188 + i * 6, 21, 23, PEM, 1.4); }); Q(401, 278, 9, 8, PEM); N(362, 248, 5.5); e([372, 290, 382, 294, 390, 288]); [-1, 0, 1].forEach(i => L([382, 276 + i * 4, 342, 276 + i * 14], null, 1.5)); [230, 330].forEach(x => Q(x, 314, 22, 9, PEM));
    P([430, 322, 542, 322, 542, 262, 430, 286], SAR); P([430, 286, 542, 262, 500, 244], '#f8da7a'); [[462, 304, 9], [505, 288, 11], [522, 308, 6]].forEach(q => Q(q[0], q[1], q[2], q[2] * 0.9, '#d99a1c')); L([110, 325, 545, 325]); W('PEYNİR!', 408, 180, 24);
  });
  defter('hamster', 'k', function () {
    L([240, 350, 320, 200, 400, 350], GRI, 6); Q(320, 200, 152, 152, GRI); Q(320, 200, 138, 138, '#fff'); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; L([320 + Math.cos(a) * 138, 200 + Math.sin(a) * 138, 320 + Math.cos(a) * 152, 200 + Math.sin(a) * 152]); }
    [-1, 1].forEach(i => { Q(320 + i * 52, 142, 20, 20, '#d99a5b'); Q(320 + i * 52, 144, 11, 11, PEM, 1.4); }); Y([320, 132, 372, 144, 398, 200, 404, 262, 372, 318, 320, 326, 268, 318, 236, 262, 242, 200, 268, 144], '#d99a5b'); Y([320, 190, 352, 212, 372, 262, 356, 308, 320, 316, 284, 308, 268, 262, 288, 212], '#fff', 1.5);
    [-1, 1].forEach(i => { Q(320 + i * 40, 218, 32, 26, '#fff'); Q(320 + i * 50, 222, 12, 8, PEM, 0); N(320 + i * 32, 180, 7.5); Q(320 + i * 34, 328, 20, 9, PEM); Y([320 + i * 60, 252, 320 + i * 20, 262, 320 + i * 18, 276, 320 + i * 58, 276], '#d99a5b'); [-1, 1].forEach(j => L([320 + i * 46, 212 + j * 5, 320 + i * 92, 208 + j * 12], null, 1.5)); });
    P([311, 196, 329, 196, 320, 206], PEM); R(312, 212, 16, 14, '#fff'); L([320, 212, 320, 226]); Y([320, 250, 334, 276, 320, 292, 306, 276], '#5a4a3a'); L([320, 256, 320, 286], '#fff', 2);
  });
  defter('korsan gemisi', 'k', function () {
    Cb(300, 270, 300, 50, 9, KAH); Cb(420, 262, 420, 105, 8, KAH); P([300, 48, 345, 58, 300, 74], SIY); Y([205, 90, 300, 82, 392, 90, 402, 150, 390, 222, 300, 212, 208, 222, 220, 150], '#fff'); Y([392, 118, 425, 114, 482, 120, 490, 165, 480, 215, 425, 208, 400, 214], KRM);
    Q(300, 138, 31, 28, '#fff'); R(285, 158, 30, 17, '#fff'); [-1, 1].forEach(i => { Q(300 + i * 12, 138, 8, 9, SIY); L([300 + i * 7, 160, 300 + i * 7, 174]); }); P([296, 154, 304, 154, 300, 147], SIY); L([252, 176, 348, 204], null, 5); L([348, 176, 252, 204], null, 5);
    P([140, 226, 192, 236, 200, 262, 440, 262, 452, 228, 522, 222, 494, 322, 200, 326, 158, 286], KAH); e([160, 284, 300, 292, 505, 282]); [240, 300, 360, 420].forEach(x => { Q(x, 296, 12, 12, SIY); }); L([140, 226, 92, 196], KAH, 6); L([92, 196, 212, 92], null, 1.5); L([300, 60, 420, 110, 515, 222], null, 1.5);
    Y([110, 326, 135, 312, 162, 326, 190, 312, 220, 326, 250, 312, 280, 326, 310, 312, 340, 326, 370, 312, 400, 326, 430, 312, 460, 326, 490, 312, 520, 326, 545, 314, 545, 358, 110, 358], '#6fa9dc'); dal(120, 540, 342);
  });
  defter('kablo karmaşası', 't', function () {
    [[KIR, 1], [SIY, 2], [YES, 3], [TUR, 4], [MAV, 5]].forEach(q => { const n = [180 + q[1] * 50, 300]; for (let i = 0; i < 15; i++) n.push(ar(170, 480), ar(110, 262)); n.push(q[1] % 2 ? 125 : 525, 60 + q[1] * 28); e(n, q[0], 4.2); });
    don(320, 312, -0.03, () => { R(-150, -26, 300, 54, '#fff'); for (let i = 0; i < 5; i++) { Q(-100 + i * 50, 0, 19, 19, '#e3e5e8'); if (i % 2) { N(-106 + i * 50, 0, 3); N(-94 + i * 50, 0, 3); } else R(-113 + i * 50, -22, 26, 34, [SIY, 0, KIR, 0, YES][i]); } });
    [[122, 88], [528, 116]].forEach((q, i) => don(q[0], q[1], i ? 0.3 : -0.4, () => { R(-17, -14, 34, 28, i ? SIY : GRI); L([-8, -14, -8, -28], null, 3.5); L([8, -14, 8, -28], null, 3.5); })); Q(492, 256, 22, 22, '#fff'); W('?', 484, 240, 30, KIR, 3.4); W('HANGİSİ', 170, 58, 24); W('NEYİN?', 350, 58, 24);
  });
  defter('şapkalı köpek', 'k', function () {
    e([400, 330, 450, 320, 470, 270, 455, 250], KAH, 12); Y([250, 235, 390, 235, 412, 345, 228, 345], '#c98f58'); Y([285, 250, 355, 250, 350, 330, 290, 330], '#fff', 1.5); [265, 375].forEach(x => Q(x, 342, 34, 15, '#c98f58')); kopek(320, 190, 72, '#c98f58', '#7a4a2a', 1); R(262, 246, 116, 16, KIR); Q(320, 266, 12, 12, SAR);
    don(320, 122, -0.08, () => { P([-52, 0, -58, -86, 58, -86, 52, 0], SIY); P([-53, -4, -54, -26, 54, -26, 53, -4], KIR); Y([-92, 2, 0, 8, 92, 2, 88, 14, 0, 20, -88, 14], SIY); }); W('ÇOK ŞIK', 432, 110, 21);
  });
  defter('kedi kutuda', 'k', function () {
    P([190, 196, 130, 160, 150, 232, 200, 236], '#d2a878'); P([450, 196, 512, 164, 492, 234, 440, 236], '#d2a878'); R(196, 188, 248, 40, '#8a6a48'); e([405, 226, 442, 160, 420, 105, 450, 72], TUR, 13); kedi(300, 148, 72, TUR); [[0, -58], [-20, -52], [20, -52]].forEach(q => L([300 + q[0], 148 + q[1], 300 + q[0] * 0.8, 148 + q[1] + 20], '#a5501a', 4));
    R(190, 222, 260, 126, '#d9b083'); R(300, 222, 38, 126, '#eed9b4', 1.5); [252, 356].forEach(x => { Y([x - 20, 208, x, 200, x + 20, 208, x + 18, 238, x, 244, x - 18, 238], TUR); [-6, 6].forEach(k => L([x + k, 230, x + k, 240])); }); W('KARGO', 206, 296, 21); [0, 1].forEach(i => { const x = 380 + i * 30; L([x, 332, x, 290]); L([x - 8, 300, x, 288, x + 8, 300]); });
  });
  defter('kedi ve balık', 'f', function () {
    L([110, 330, 545, 330]); e([190, 318, 140, 322, 112, 290, 130, 250, 116, 222], GRI, 13); Y([165, 330, 150, 270, 180, 200, 250, 200, 278, 270, 268, 330], GRI); kedi(218, 150, 60, GRI); [190, 244].forEach(x => Q(x, 326, 22, 12, '#fff'));
    Y([362, 150, 330, 200, 330, 275, 372, 326, 476, 326, 520, 275, 520, 200, 488, 150], '#fff'); Y([335, 190, 425, 197, 516, 190, 520, 270, 474, 322, 376, 322, 330, 272], ACK, 0); Q(425, 150, 64, 11, '#fff'); e([335, 192, 380, 198, 425, 190, 470, 198, 516, 190], MAV);
    P([462, 240, 500, 212, 494, 244, 500, 276], TUR); Y([370, 244, 395, 216, 440, 216, 470, 243, 440, 270, 395, 270], TUR); Q(392, 238, 8, 8, '#fff'); N(391, 238, 4); e([374, 252, 384, 254, 390, 250]); e([425, 226, 434, 243, 425, 260]); [[362, 210, 6], [354, 192, 4], [368, 226, 4]].forEach(q => Q(q[0], q[1], q[2], q[2], '#fff', 2)); e([492, 320, 500, 290, 490, 270], YES, 5); e([478, 320, 474, 300, 480, 286], YES, 5);
  });
  defter('kedi yavruları', 'k', function () {
    Y([128, 240, 320, 214, 512, 240, 490, 262, 150, 262], '#7d5636'); kedi(212, 172, 56, TUR); kedi(428, 172, 56, '#fff'); kedi(320, 150, 62, '#7f848e', 'k'); 
    P([122, 240, 518, 240, 484, 348, 156, 348], '#c8955c'); for (let i = 0; i < 4; i++) { const y = 262 + i * 22; for (let x = 140 + i * 10; x < 490 - i * 10; x += 34) e([x, y, x + 15, y + (i % 2 ? 8 : -8), x + 30, y], '#7d5636', 2.4); } [[238, 246], [300, 246], [342, 246], [402, 246]].forEach((q, i) => Q(q[0], q[1], 13, 13, i < 1 ? TUR : i < 3 ? '#7f848e' : '#fff')); W('3 TANE!', 262, 42, 24, KIR, 2.8);
  });
  defter('köpek ve kemik', 't', function () {
    e([150, 285, 112, 262, 118, 222, 105, 200], '#c98f58', 11); Y([150, 330, 138, 270, 170, 215, 240, 200, 300, 235, 300, 330], '#d9a56a'); Q(180, 318, 42, 20, '#d9a56a'); [262, 300].forEach(x => { Cb(x, 240, x + 6, 318, 26, '#d9a56a'); Q(x + 14, 324, 23, 11, '#fff'); }); kopek(278, 150, 68, '#d9a56a', '#7a4a2a', 1); R(234, 206, 86, 13, MAV);
    don(440, 290, -0.28, () => { const w = 62; [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(q => Q(q[0] * w, q[1] * 15, 20, 19, KRM)); P([-w, -14, w, -14, w, 14, -w, 14], KRM, 0); L([-w + 14, -14, w - 14, -14]); L([-w + 14, 14, w - 14, 14]); }); L([110, 338, 545, 338]); Y([410, 118, 440, 92, 476, 98, 492, 122, 470, 146, 430, 144], '#fff'); [[386, 148, 7], [368, 158, 4]].forEach(q => Q(q[0], q[1], q[2], q[2], '#fff')); don(450, 120, 0, () => { [-1, 1].forEach(i => { Q(i * 16, -5, 6, 6, KRM, 1.6); Q(i * 16, 5, 6, 6, KRM, 1.6); }); R(-15, -4, 30, 8, KRM, 1.6); });
  });
  defter('domates fidesi', 'k', function () {
    P([215, 262, 425, 262, 400, 352, 240, 352], '#c8693f'); R(204, 244, 232, 24, '#c8693f'); Cb(372, 250, 372, 48, 7, KRM); e([320, 246, 312, 190, 328, 130, 318, 62], YES, 7);
    [[316, 200, -1, 90], [322, 168, 1, 94], [326, 128, -1, 80], [322, 96, 1, 74], [318, 64, -1, 44]].forEach(q => { const s = q[2], w = q[3]; e([q[0], q[1], q[0] + s * w * 0.5, q[1] - 14, q[0] + s * w, q[1] - 6], YES, 3.5); Y([q[0] + s * w * 0.55, q[1] - 14, q[0] + s * w * 0.8, q[1] - 38, q[0] + s * w * 1.15, q[1] - 26, q[0] + s * w * 1.45, q[1] - 8, q[0] + s * w * 1.12, q[1] + 4, q[0] + s * w * 0.8, q[1] + 6], YES); L([q[0] + s * w * 0.6, q[1] - 12, q[0] + s * w * 1.3, q[1] - 10], null, 1.5); });
    [[262, 222, 24], [388, 206, 27], [282, 152, 19], [366, 138, 17, YES]].forEach(q => { Q(q[0], q[1], q[2], q[2] * 0.92, q[3] || KIR); yld(q[0], q[1] - q[2] * 0.78, q[2] * 0.5, '#3d7f3b', 1.6); }); L([345, 180, 378, 176], KAH, 3);
  });
  defter('ayçiçeği tarlası', 'f', function () {
    gun(500, 74, 24); e([100, 215, 220, 190, 340, 212, 450, 188, 560, 205], YES);
    const ay = (x, y, h, q) => { L([x, y, x, y - h], '#3d7f3b', q * 0.18); [-1, 1].forEach(i => Y([x, y - h * 0.3, x + i * q * 0.8, y - h * 0.55, x + i * q * 1.4, y - h * 0.46, x + i * q * 0.8, y - h * 0.28], YES)); for (let i = 0; i < 13; i++) don(x, y - h, i / 13 * TAU, () => Y([q * 0.5, -q * 0.15, q * 0.86, -q * 0.17, q * 1.16, 0, q * 0.86, q * 0.17, q * 0.5, q * 0.15], SAR, q * 0.055)); Q(x, y - h, q * 0.62, q * 0.62, '#7a4a24'); for (let i = 0; i < 12; i++) { const a = i * 2.4, d = q * 0.15 * Math.sqrt(i); N(x + Math.cos(a) * d, y - h + Math.sin(a) * d, 1.7, '#2c1a0c'); } };
    for (let i = 0; i < 8; i++) ay(125 + i * 54, 262, 56, 19); for (let i = 0; i < 5; i++) ay(150 + i * 86, 310, 96, 32); ay(210, 362, 150, 50); ay(400, 362, 162, 54);
  });
  defter('gül bahçesi', 'k', function () {
    for (let i = 0; i < 8; i++) { const x = 115 + i * 56; P([x, 330, x, 226, x + 14, 208, x + 28, 226, x + 28, 330], '#fff'); } R(106, 248, 440, 12, '#fff'); R(106, 296, 440, 12, '#fff');
    const gul = (x, y, h, q, rk) => { e([x, y, x + 5, y - h * 0.5, x, y - h + q], '#3d7f3b', 4); L([x + 3, y - h * 0.4, x + 13, y - h * 0.44]); [-1, 1].forEach(i => Y([x + 3, y - h * 0.32, x + i * 20, y - h * 0.5, x + i * 38, y - h * 0.45, x + i * 22, y - h * 0.32], YES)); Y([x - q, y - h - q * 0.2, x - q * 0.7, y - h - q * 0.9, x, y - h - q * 0.75, x + q * 0.7, y - h - q * 0.95, x + q, y - h - q * 0.2, x + q * 0.7, y - h + q * 0.75, x, y - h + q, x - q * 0.7, y - h + q * 0.75], rk); const n = []; for (let i = 0; i < 15; i++) { const a = i * 0.85, d = q * 0.045 * i; n.push(x + Math.cos(a) * d, y - h - q * 0.1 + Math.sin(a) * d * 0.9); } e(n); e([x - q * 0.9, y - h, x - q * 0.3, y - h + q * 0.7, x + q * 0.2, y - h + q * 0.9]); e([x + q * 0.9, y - h, x + q * 0.4, y - h + q * 0.6, x - q * 0.1, y - h + q * 0.75]); };
    gul(160, 348, 190, 34, KIR); gul(245, 350, 240, 38, PEM); gul(335, 350, 195, 36, SAR); gul(425, 350, 250, 39, KIR); gul(505, 348, 185, 33, PEM); cim(108, 545, 354);
  });
  defter('çimlerde piknik', 'k', function () {
    agac(478, 262, 215); gun(140, 80, 24); cim(108, 420, 236); P([190, 268, 470, 268, 540, 352, 120, 352], '#fff'); for (let i = 0; i < 7; i++) { const u = 190 + i * 40, v = 120 + i * 60; P([u, 268, u + 20, 268, v + 30, 352, v, 352], KIR, 0); } [288, 316].forEach(y => L([190 - (y - 268) * 0.83, y, 470 + (y - 268) * 0.83, y], KIR, 6));
    ins(172, 312, 150, { r: MAV, s: SIY, y: 'd' }); e([262, 262, 270, 196, 330, 196, 340, 262], KAH, 7); P([238, 238, 362, 238, 350, 312, 250, 312], '#c8955c'); [256, 276, 296].forEach(y => { for (let x = 252; x < 345; x += 22) e([x, y, x + 9, y - 5, x + 19, y], '#7d5636', 2); }); P([300, 238, 340, 238, 330, 262], '#fff');
    Y([388, 292, 466, 292, 456, 326, 426, 336, 396, 324], KIR); Y([384, 290, 470, 290, 468, 299, 386, 299], YES); [410, 428, 446].forEach(x => N(x, 312, 2.6)); [[212, 334], [238, 338]].forEach(q => Q(q[0], q[1], 13, 12, YES)); [[300, 334], [322, 338], [344, 335]].forEach((q, i) => i || (P([290, 342, 350, 342, 320, 318], KRM), L([298, 336, 342, 336], KIR, 3)));
  });
  defter('bayram sofrası', 'k', function () {
    W('İYİ BAYRAMLAR', 170, 48, 28, KIR, 3.4); Y([110, 220, 320, 172, 530, 220, 540, 262, 320, 312, 100, 262], '#f4e3e6'); P([102, 262, 320, 312, 538, 262, 530, 330, 320, 356, 112, 330], '#e9a9b4'); L([320, 312, 320, 356]);
    Q(320, 232, 78, 30, '#fff'); Q(320, 230, 64, 23, '#fff'); [[288, 224], [312, 218], [338, 219], [300, 236], [325, 234], [350, 229]].forEach(q => { P([q[0] - 13, q[1], q[0], q[1] - 7, q[0] + 13, q[1], q[0], q[1] + 7], '#d08a35'); N(q[0], q[1], 2.6, YES); });
    [[170, 250], [470, 250]].forEach(q => { Q(q[0], q[1], 40, 15, '#fff'); Q(q[0], q[1], 26, 9, '#fff', 1.6); }); Y([190, 190, 168, 206, 178, 230, 214, 234, 238, 218, 230, 198, 212, 188], '#c9ced6'); L([236, 206, 258, 192], null, 5); e([176, 200, 156, 204, 172, 224], null, 4); Q(208, 186, 8, 6, SIY);
    [[418, 212], [250, 270], [392, 270]].forEach(q => { Y([q[0] - 11, q[1] - 24, q[0] + 11, q[1] - 24, q[0] + 7, q[1] - 12, q[0] + 10, q[1], q[0] - 10, q[1], q[0] - 7, q[1] - 12], '#b5432a'); Q(q[0], q[1] + 2, 17, 5, '#fff'); e([q[0] - 4, q[1] - 32, q[0], q[1] - 40, q[0] - 3, q[1] - 48], null, 1.6); }); [[142, 215, PEM], [160, 212, SAR], [488, 212, YES], [506, 216, KIR]].forEach(q => { Q(q[0], q[1], 7, 6, q[2]); L([q[0] - 12, q[1] - 4, q[0] - 7, q[1], q[0] - 12, q[1] + 4]); });
  });
  defter('bayram ziyareti', 't', function () {
    R(105, 90, 110, 250, '#b98a5c'); R(118, 104, 84, 236, '#fff'); Q(127, 226, 5, 5, SAR); L([105, 341, 545, 341]); ins(180, 340, 215, { r: '#8f77b8', s: '#d8d8dc', e: 1, k: [-0.2, 0.42, 0.34, 0.58], y: 'g' }); [-1, 1].forEach(i => Q(180 + i * 13, 158, 10, 9, '#fff', 1.8)); N(167, 158, 2.5); N(193, 158, 2.5);
    ins(330, 340, 165, { r: KIR, s: SIY, k: [-0.4, 0.6, 0.22, 0.4], y: 'd' }); ins(425, 340, 140, { r: PEM, e: 1, u: 1, s: KAH, k: [-0.24, 0.4, 0.3, 0.6] }); R(446, 236, 52, 38, SAR); L([472, 236, 472, 274], KIR, 4); L([446, 254, 498, 254], KIR, 4); Y([472, 236, 454, 218, 452, 236], KIR); Y([472, 236, 492, 218, 494, 236], KIR);
    Q(258, 226, 12, 9, PEM); L([242, 220, 248, 226, 242, 232]); L([274, 220, 268, 226, 274, 232]); W('BAYRAMINIZ', 262, 60, 24, KIR, 2.8); W('KUTLU OLSUN', 262, 96, 24, KIR, 2.8);
  });
  defter('yılbaşı ağacı', 'k', function () {
    R(302, 300, 36, 46, KAH); [[205, 435, 306, 188], [226, 414, 236, 128], [250, 390, 172, 74]].forEach(q => Y([q[0], q[2], q[0] + 30, q[2] - 22, 320, q[3], q[1] - 30, q[2] - 22, q[1], q[2], 320 + 55, q[2] + 10, 320, q[2] - 2, 320 - 55, q[2] + 10], YES)); [[250, 160, 390, 172], [228, 226, 412, 236], [208, 294, 432, 306]].forEach(q => e([q[0] + 14, q[1] - 6, 320, q[1] + 6, q[2] - 14, q[3] - 24], SAR, 4));
    [[285, 145, KIR], [340, 130, MAV], [270, 205, SAR], [325, 200, KIR], [378, 210, MOR], [245, 280, MAV], [300, 270, KIR], [350, 278, SAR], [398, 285, PEM]].forEach(q => { Q(q[0], q[1], 11, 11, q[2]); L([q[0], q[1] - 11, q[0], q[1] - 16]); }); yld(320, 66, 26);
    [[130, 288, 66, 58, KIR, SAR], [448, 296, 72, 50, MAV, '#fff'], [205, 316, 50, 32, MOR, SAR]].forEach(q => { R(q[0], q[1], q[2], q[3], q[4]); R(q[0] + q[2] / 2 - 5, q[1], 10, q[3], q[5], 1.6); [-1, 1].forEach(i => Y([q[0] + q[2] / 2, q[1], q[0] + q[2] / 2 + i * 22, q[1] - 18, q[0] + q[2] / 2 + i * 24, q[1] - 2], q[5])); }); L([110, 347, 540, 347]);
  });
  defter('yılbaşı hediyesi', 'f', function () {
    R(205, 165, 230, 180, KIR); R(192, 128, 256, 46, KIR); R(298, 128, 44, 217, SAR); Y([320, 128, 268, 62, 222, 68, 226, 112, 270, 126], SAR); Y([320, 128, 372, 62, 418, 68, 414, 112, 370, 126], SAR); e([300, 118, 272, 92, 248, 88]); e([340, 118, 368, 92, 392, 88]); Q(320, 122, 20, 16, SAR);
    P([448, 200, 500, 168, 548, 238, 494, 270], '#fff'); W('BANA', 476, 210, 18, null, 2.6); [[230, 215], [262, 275], [232, 318], [380, 210], [410, 262], [375, 315]].forEach(q => { for (let i = 0; i < 3; i++) { const a = i * PI / 3, d = 12; L([q[0] - Math.cos(a) * d, q[1] - Math.sin(a) * d, q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d], '#fff', 3); } }); [[140, 110], [165, 220], [130, 300], [470, 80]].forEach(q => yld(q[0], q[1], 14));
  });
  defter('kar topu savaşı', 't', function () {
    Y([105, 345, 180, 322, 320, 330, 450, 318, 545, 340, 545, 365, 105, 365], '#fff'); ins(200, 338, 195, { r: KIR, p: SIY, k: [-0.32, 0.86, 0.26, 0.62], y: 'd', b: [-0.16, 0.14] }); Q(136, 160, 17, 17, '#fff'); ins(440, 334, 185, { r: YES, p: SIY, s: TUR, k: [-0.3, 0.72, 0.28, 0.5], y: 'o', b: [-0.05, 0.2] });
    [[200, 163, MAV], [440, 169, SAR]].forEach(q => { Y([q[0] - 34, q[1] + 6, q[0] - 28, q[1] - 24, q[0], q[1] - 34, q[0] + 28, q[1] - 24, q[0] + 34, q[1] + 6, q[0], q[1] - 2], q[2]); Q(q[0], q[1] - 38, 10, 10, '#fff'); R(q[0] - 32, q[1] + 50, 64, 13, q[2]); });
    [[262, 128], [312, 105], [352, 150]].forEach(q => { Q(q[0], q[1], 15, 15, '#fff'); [-7, 0, 7].forEach(k => L([q[0] - 22, q[1] + k, q[0] - 40, q[1] + k + 3], null, 1.7)); }); yld(396, 212, 24, '#fff'); [[300, 335, 20], [330, 332, 18], [314, 308, 17]].forEach(q => Q(q[0], q[1], q[2], q[2] * 0.9, '#fff')); for (let i = 0; i < 26; i++) N(ar(110, 540), ar(45, 300), 2.2, ACK); W('PAT!', 372, 62, 26, KIR, 3);
  });
  defter('şömine', 'k', function () {
    R(180, 120, 280, 226, '#c4583c'); for (let j = 0; j < 9; j++) { L([180, 145 + j * 25, 460, 145 + j * 25], '#f3dcc8', 2.4); for (let i = 0; i < 7; i++) L([200 + i * 42 - (j % 2) * 20, 120 + j * 25, 200 + i * 42 - (j % 2) * 20, 145 + j * 25], '#f3dcc8', 2.4); }
    R(160, 98, 320, 26, KAH); P([238, 346, 238, 230, 262, 196, 320, 182, 378, 196, 402, 230, 402, 346], SIY); Y([262, 330, 254, 282, 280, 248, 290, 270, 316, 208, 340, 262, 356, 240, 384, 290, 376, 330], TUR); Y([288, 330, 284, 296, 302, 278, 318, 250, 336, 284, 350, 300, 346, 330], SAR);
    Cb(256, 336, 384, 320, 16, KAH); Cb(256, 320, 384, 337, 16, KAH); [[258, 322], [384, 320]].forEach(q => Q(q[0], q[1], 8, 9, KRM)); [[205, KIR], [425, YES]].forEach(q => { Y([q[0] - 12, 126, q[0] + 12, 126, q[0] + 12, 168, q[0] + 26, 184, q[0] + 14, 194, q[0] - 10, 184], q[1]); R(q[0] - 15, 120, 30, 12, '#fff'); });
    R(285, 44, 70, 54, KRM); e([292, 88, 308, 66, 322, 84, 336, 60, 350, 88]); Cb(190, 98, 190, 66, 11, '#fff'); Y([190, 64, 184, 54, 190, 42, 196, 54], SAR); R(420, 70, 26, 28, MAV); cck(433, 72, 34, KIR); L([110, 347, 540, 347]);
  });
  defter('fırtına', 'k', function () {
    [[200, 92, 1.7], [330, 78, 2], [460, 96, 1.6]].forEach(q => blt(q[0], q[1], q[2], '#6f7580')); for (let i = 0; i < 46; i++) { const x = ar(130, 545), y = ar(128, 300); L([x, y, x - 14, y + 24], MAV, 2); }
    P([172, 120, 146, 170, 166, 170, 146, 220, 196, 156, 174, 156, 194, 120], SAR); const ag = 420; Y([ag - 12, 345, ag - 2, 280, ag - 30, 215, ag - 12, 210, ag + 14, 275, ag + 18, 345], KAH); Y([ag - 28, 235, ag - 78, 246, ag - 142, 214, ag - 128, 178, ag - 84, 158, ag - 36, 160, ag - 8, 188, ag - 6, 220], YES);
    [[250, 268], [215, 290], [292, 292], [160, 262]].forEach(q => don(q[0], q[1], ar(-1, 1), () => Y([-10, 0, 0, -6, 10, 0, 0, 6], YES))); ins(175, 344, 105, { r: KIR, k: [-0.24, 0.4, 0.3, 0.82], y: 'o', b: [-0.05, 0.2] }); L([206, 258, 238, 224]); don(240, 212, 0.7, () => { P([-34, 6, 0, -26, 34, 6, 17, 0, 0, 8, -17, 0], MOR); });
    [[470, 220], [452, 262]].forEach(q => e([q[0] + 70, q[1], q[0] + 20, q[1] - 6, q[0], q[1] + 4, q[0] + 6, q[1] + 16, q[0] + 16, q[1] + 8])); L([110, 346, 545, 346]);
  });
  defter('şimşek', 'k', function () {
    R(112, 50, 428, 296, '#4a5170'); [[190, 100, 1.9], [420, 98, 2]].forEach(q => blt(q[0], q[1], q[2], '#8f96a6')); blt(305, 88, 2.4, '#a9afbd');
    P([318, 118, 262, 212, 302, 210, 250, 312, 384, 184, 336, 188, 392, 118], SAR, 3); L([196, 128, 176, 170, 194, 172, 170, 222], SAR, 4.5); L([450, 126, 468, 166, 450, 172, 476, 224], SAR, 4.5);
    P([112, 346, 112, 312, 150, 312, 150, 288, 172, 270, 194, 288, 194, 316, 300, 322, 420, 316, 420, 280, 452, 280, 452, 308, 482, 308, 482, 262, 510, 262, 510, 312, 540, 312, 540, 346], SIY); [[164, 294], [178, 294], [430, 290], [490, 274], [490, 290]].forEach(q => R(q[0], q[1], 8, 9, SAR, 1.4)); W('GÜM!', 142, 236, 28, '#fff', 4.6);
  });
  defter('güneş tutulması', 'k', function () {
    R(112, 44, 428, 304, '#3a3f66'); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, u = i % 2 ? 142 : 122; L([325 + Math.cos(a) * 100, 172 + Math.sin(a) * 100, 325 + Math.cos(a) * u, 172 + Math.sin(a) * u], SAR, 4.5); } Q(325, 172, 92, 92, SAR); Q(334, 170, 78, 78, SIY); [[310, 150, 12], [358, 190, 15], [338, 128, 8], [312, 205, 9]].forEach(q => Q(q[0], q[1], q[2], q[2] * 0.85, '#1f2026', 1.6, '#777'));
    [[140, 70], [170, 130], [500, 80], [480, 230], [150, 215], [515, 160]].forEach(q => yld(q[0], q[1], 8)); Y([112, 318, 300, 306, 540, 320, 540, 348, 112, 348], '#2f6d2f'); [[190, KIR, 1], [240, MAV], [440, YES], [488, MOR, 1]].forEach(q => { ins(q[0], 340, 88, { r: q[1], e: q[2], u: q[2], y: 'g', k: [-0.24, 0.4, 0.28, 0.98] }); R(q[0] - 14, 261, 28, 9, SIY); });
  });
  defter('dolunay', 'k', function () {
    R(112, 44, 428, 304, '#363d6b'); Q(330, 160, 96, 96, '#f7e7a6'); [[300, 130, 20], [362, 178, 24], [310, 200, 14], [365, 110, 12], [276, 172, 10]].forEach(q => Q(q[0], q[1], q[2], q[2] * 0.85, '#dcc67e', 1.8)); [[145, 80], [190, 130], [160, 200], [470, 72], [515, 160], [480, 210], [230, 65]].forEach(q => yld(q[0], q[1], 8));
    Y([112, 312, 210, 276, 330, 268, 430, 282, 540, 316, 540, 348, 112, 348], '#23262f'); Y([286, 290, 256, 292, 226, 280, 206, 262, 228, 262, 252, 270, 284, 270], '#15171f'); P([274, 294, 272, 262, 284, 236, 302, 212, 306, 190, 300, 172, 286, 152, 308, 158, 322, 146, 342, 122, 360, 98, 372, 104, 366, 122, 378, 124, 372, 136, 352, 152, 346, 172, 350, 204, 346, 236, 350, 280, 362, 288, 360, 294, 334, 294, 330, 262, 318, 276, 322, 294], '#15171f'); L([318, 154, 326, 148], '#f7e7a6', 3); W('AUUU!', 434, 104, 23, '#fff', 3.6);
  });
  defter('kayan yıldız', 'k', function () {
    R(112, 44, 428, 304, '#39406f'); [[SAR, -20], [TUR, -7], [KIR, 6], [PEM, 19]].forEach(q => e([392, 128 + q[1] * 0.9, 290, 178 + q[1], 200, 246 + q[1] * 1.5], q[0], 8)); don(412, 118, 0.2, () => yld(0, 0, 50, SAR, 3)); yuz(412, 112, 32, 'g');
    [[150, 80], [220, 110], [290, 72], [500, 80], [505, 200], [150, 170], [470, 250], [345, 250]].forEach(q => yld(q[0], q[1], 8)); Y([112, 330, 250, 306, 400, 312, 540, 326, 540, 348, 112, 348], '#2f5a3c'); ins(330, 332, 70, { r: KIR, s: SIY, y: '-', k: [-0.4, 0.9, 0.4, 0.9] }); W('DİLEK TUT!', 132, 282, 20, '#fff', 3.4);
  });
  defter('astronot', 'k', function () {
    Q(166, 100, 38, 38, TUR); Y([112, 112, 130, 92, 204, 88, 222, 98, 200, 112, 134, 116], SAR); [[480, 80], [520, 200], [140, 230], [230, 60], [470, 290], [180, 310]].forEach(q => yld(q[0], q[1], 11)); e([398, 235, 450, 270, 470, 220, 510, 250, 545, 230], GRI, 4);
    R(258, 170, 124, 100, GRI); [[292, 296, 268, 346], [348, 296, 376, 340]].forEach(q => { Cb(q[0], q[1] - 26, q[2], q[3] - 12, 40, '#fff'); Q(q[2], q[3] - 4, 27, 14, GRI); }); [[270, 200, 204, 160], [370, 200, 436, 166]].forEach(q => { Cb(q[0], q[1], q[2], q[3], 32, '#fff'); Q(q[2], q[3], 18, 18, GRI); }); Y([268, 176, 372, 176, 384, 240, 372, 294, 268, 294, 256, 240], '#fff');
    R(286, 218, 68, 42, '#dfe3e8'); [[298, KIR], [320, SAR], [342, YES]].forEach(q => Q(q[0], 230, 6, 6, q[1])); L([294, 249, 346, 249]); Q(320, 114, 72, 68, '#fff'); Q(320, 116, 53, 47, '#a9cdea'); Q(320, 120, 36, 36, TEN); yuz(320, 114, 34, 'd'); e([282, 92, 294, 80, 308, 76], '#fff', 5); L([375, 66, 390, 42]); Q(391, 40, 6, 6, KIR); R(268, 188, 26, 17, KIR, 1.6); Q(281, 196, 4, 5, '#fff', 0);
  });
  defter('teleskop', 't', function () {
    L([330, 232, 262, 348], KAH, 6); L([330, 232, 332, 350], KAH, 6); L([330, 232, 404, 346], KAH, 6); don(322, 208, -0.55, () => { R(-120, -15, 90, 30, GRI); R(-34, -23, 96, 46, MAV); R(60, -32, 90, 64, MAV); R(148, -38, 16, 76, SAR); R(-138, -10, 20, 20, SIY); R(-20, -40, 60, 11, SIY); }, 0.86); Q(330, 226, 12, 12, SAR);
    ins(178, 348, 172, { r: KIR, s: SIY, k: [-0.24, 0.4, 0.3, 0.52], y: 'g' }); Y([524, 46, 500, 60, 494, 90, 512, 116, 544, 118, 524, 100, 516, 74], SAR); [[330, 62], [262, 88], [400, 50], [180, 70], [530, 190], [470, 180], [130, 120]].forEach(q => yld(q[0], q[1], 11)); L([110, 350, 545, 350]);
  });
  defter('meteor yağmuru', 'f', function () {
    [[250, 150, 30], [400, 118, 24], [345, 232, 26], [178, 236, 20], [496, 196, 20], [230, 74, 16]].forEach(q => { const s = q[2]; const x = q[0], y = q[1]; P([x - s * 0.5, y - s * 0.9, x + s * 1.9, y - s * 2.6, x + s * 1.5, y - s * 1.5, x + s * 2.6, y - s * 1.6, x + s * 1.5, y - s * 0.7, x + s * 1.9, y - s * 0.4, x + s * 0.7, y + s * 0.6], TUR); P([x, y - s * 0.8, x + s * 1.3, y - s * 1.5, x + s * 0.7, y + s * 0.2], SAR, 0); Q(x, y, s, s * 0.95, '#8a6a55'); Q(x - s * 0.3, y - s * 0.2, s * 0.26, s * 0.22, '#5e4537', 2); Q(x + s * 0.3, y + s * 0.35, s * 0.2, s * 0.17, '#5e4537', 2); });
    Y([108, 340, 180, 312, 260, 322, 350, 306, 450, 318, 545, 308, 545, 356, 108, 356], YES); don(420, 326, 0, () => { Y([-60, -12, -30, -32, 10, -36, 36, -56, 34, -84, 58, -92, 78, -78, 58, -70, 54, -34, 34, -10], '#7fae4a'); [-20, 20].forEach(x => R(x, -14, 14, 22, '#7fae4a')); N(58, -82, 3); }, 1.2);
  });
  defter('volkan deneyi', 'k', function () {
    R(130, 316, 390, 26, KAH); P([210, 318, 285, 160, 355, 160, 432, 318], '#a0714a'); Y([284, 162, 356, 162, 364, 200, 352, 240, 340, 204, 328, 262, 312, 212, 300, 232, 288, 200], KIR); [[320, 130, 28], [285, 118, 22], [352, 114, 24], [318, 88, 30], [276, 80, 17], [366, 74, 16], [330, 52, 18]].forEach(q => Q(q[0], q[1], q[2], q[2] * 0.86, '#f59a86')); [[235, 90], [410, 92], [398, 140], [246, 140]].forEach(q => Y([q[0], q[1] - 9, q[0] + 6, q[1] + 5, q[0] - 6, q[1] + 5], KIR));
    ins(160, 316, 160, { r: '#fff', s: SIY, k: [0.02, 0.2, 0.34, 0.9], y: 'd' }); [-1, 1].forEach(i => Q(160 + i * 11, 180, 11, 10, ACK)); P([478, 262, 478, 232, 470, 232, 506, 232, 498, 232, 498, 262, 522, 316, 454, 316], '#fff'); P([471, 280, 505, 280, 520, 314, 456, 314], YES, 1.6); W('SİRKE', 432, 194, 18); W('BİLİM ŞENLİĞİ', 392, 48, 14);
  });
  defter('şelale', 'k', function () {
    Y([112, 60, 200, 52, 252, 72, 258, 180, 246, 290, 180, 312, 112, 316], '#8c8f94'); Y([540, 56, 450, 50, 398, 72, 392, 180, 404, 288, 460, 312, 540, 316], '#8c8f94'); [[140, 120, 190, 112, 220, 130], [150, 200, 200, 190, 236, 206], [430, 120, 470, 108, 520, 124], [420, 210, 470, 196, 520, 214]].forEach(q => e(q)); P([250, 72, 400, 72, 398, 290, 250, 290], ACK); for (let i = 0; i < 9; i++) e([262 + i * 16, 74, 258 + i * 16, 150, 264 + i * 16, 220, 260 + i * 16, 284], i % 3 ? MAV : '#fff', 3);
    Y([112, 312, 220, 296, 320, 302, 430, 296, 540, 310, 540, 354, 112, 354], '#6fa9dc'); [[250, 292, 22], [282, 300, 25], [318, 294, 26], [354, 300, 25], [390, 293, 22]].forEach(q => Q(q[0], q[1], q[2], q[2] * 0.7, '#fff')); dal(120, 540, 338); [[150, 62], [195, 58], [480, 56], [520, 60]].forEach(q => cam(q[0], q[1] + 2, 26)); [[132, 312], [505, 310]].forEach(q => cam(q[0], q[1] + 10, 82)); Y([250, 80, 230, 56, 270, 44, 325, 60, 385, 44, 420, 58, 400, 80, 325, 74], ACK);
  });
  defter('nehir kenarı', 'k', function () {
    P([112, 172, 200, 96, 262, 152, 340, 74, 430, 160, 480, 118, 540, 176, 540, 190, 112, 190], '#a9b0ba'); P([318, 96, 340, 74, 364, 98, 350, 94, 340, 104, 330, 94], '#fff'); gun(482, 76, 18); P([112, 188, 540, 188, 540, 352, 112, 352], '#8cc063'); Y([318, 188, 352, 188, 330, 214, 400, 240, 470, 290, 500, 352, 210, 352, 232, 300, 300, 256, 288, 216], '#6fa9dc'); [[300, 336, 420], [320, 300, 420], [320, 262, 390]].forEach(q => dal(q[0], q[2], q[1]));
    ins(182, 322, 128, { r: KIR, s: SIY, k: [0.04, 0.5, 0.3, 0.5], y: 'g' }); L([216, 262, 316, 208], KAH, 4); L([316, 208, 330, 296], null, 1.5); Q(330, 300, 6, 6, KIR); Y([390, 318, 412, 306, 436, 316, 452, 306, 450, 328, 436, 320, 412, 330], TUR); N(404, 316, 2.4); agac(492, 244, 104); [[150, 344], [490, 330], [522, 322]].forEach(q => cck(q[0], q[1], 34, PEM)); Q(232, 340, 18, 10, GRI);
  });
  defter('köprü', 't', function () {
    P([110, 214, 110, 352, 150, 352, 176, 220], '#8cc063'); P([545, 214, 545, 352, 505, 352, 478, 220], '#8cc063'); [218, 432].forEach(x => { R(x - 13, 78, 11, 262, KIR); R(x + 3, 78, 11, 262, KIR); [96, 134, 172].forEach(y => R(x - 13, y, 27, 9, KIR)); }); e([112, 200, 160, 150, 218, 80, 270, 160, 325, 192, 380, 160, 432, 80, 490, 150, 545, 200], KIR, 4); for (let i = 0; i < 17; i++) { const x = 236 + i * 11.2, u = (x - 325) / 107; L([x, 194 - u * u * 104, x, 214], null, 1.5); } [130, 150, 170, 190].forEach((x, i) => { L([x, 184 - i * 25, x, 214], null, 1.5); L([654 - x, 184 - i * 25, 654 - x, 214], null, 1.5); });
    R(110, 214, 435, 18, GRI); [[160, SAR], [285, MAV], [370, YES]].forEach(q => { Y([q[0], 206, q[0] + 4, 194, q[0] + 12, 184, q[0] + 32, 184, q[0] + 42, 194, q[0] + 52, 206], q[1]); [12, 40].forEach(k => Q(q[0] + k, 208, 6, 6, SIY)); }); Y([152, 322, 325, 314, 504, 322, 506, 354, 150, 354], '#6fa9dc'); dal(160, 498, 338); P([285, 310, 365, 310, 350, 328, 300, 328], KAH); P([324, 308, 324, 252, 358, 304], '#fff'); [[250, 56], [350, 66], [470, 58]].forEach(q => e([q[0] - 14, q[1] - 5, q[0] - 7, q[1] - 9, q[0], q[1], q[0] + 7, q[1] - 9, q[0] + 14, q[1] - 5]));
  });
  defter('deniz feneri', 'k', function () {
    P([350, 90, 545, 40, 545, 138, 350, 110], '#f8e58a', 1.6); P([290, 90, 112, 62, 112, 140, 290, 110], '#f8e58a', 1.6); P([282, 126, 358, 126, 382, 304, 258, 304], '#fff'); [[0, 0.2], [0.4, 0.6], [0.8, 1]].forEach(q => { const u = q[0], v = q[1]; P([282 - 24 * u, 126 + 178 * u, 358 + 24 * u, 126 + 178 * u, 358 + 24 * v, 126 + 178 * v, 282 - 24 * v, 126 + 178 * v], KIR); }); R(272, 116, 96, 12, SIY); R(292, 78, 56, 38, SAR); L([320, 78, 320, 116]); P([284, 80, 320, 46, 356, 80], KIR); L([320, 46, 320, 34]); R(308, 266, 26, 38, KAH); Q(320, 180, 9, 11, ACK);
    Y([190, 322, 220, 302, 270, 296, 340, 298, 410, 296, 446, 324, 420, 344, 210, 344], '#8c8f94'); Y([110, 334, 140, 322, 170, 334, 200, 322, 230, 336, 260, 324, 290, 336, 320, 324, 350, 336, 380, 324, 410, 336, 440, 324, 470, 334, 500, 322, 545, 332, 545, 358, 110, 358], '#6fa9dc'); P([455, 310, 525, 310, 512, 328, 468, 328], KAH); P([488, 306, 488, 250, 520, 300], '#fff'); [[180, 200], [220, 172], [440, 200]].forEach(q => e([q[0] - 14, q[1] - 5, q[0] - 7, q[1] - 9, q[0], q[1], q[0] + 7, q[1] - 9, q[0] + 14, q[1] - 5]));
  });
  defter('plaj topu', 'f', function () {
    gun(170, 88, 26); P([110, 214, 545, 214, 545, 262, 110, 262], ACK, 0); L([110, 214, 545, 214], MAV); dal(114, 545, 240); Y([110, 268, 250, 256, 400, 266, 545, 256, 545, 358, 110, 358], KRM); Q(350, 212, 104, 104, '#fff'); const u = 104, rk = [KIR, '#fff', SAR, '#fff', MAV, '#fff'];
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - 0.4, d = a + TAU / 6, m = a + TAU / 12, ox = 332, oy = 186; if (rk[i] !== '#fff') P([ox, oy, 350 + Math.cos(a) * u, 212 + Math.sin(a) * u, 350 + Math.cos(a + 0.35) * u, 212 + Math.sin(a + 0.35) * u, 350 + Math.cos(m) * u, 212 + Math.sin(m) * u, 350 + Math.cos(d - 0.35) * u, 212 + Math.sin(d - 0.35) * u, 350 + Math.cos(d) * u, 212 + Math.sin(d) * u], rk[i]); } Q(332, 186, 15, 14, '#fff');
    yld(175, 318, 24, TUR); Y([480, 330, 490, 306, 512, 300, 532, 308, 540, 330, 510, 336], PEM); [500, 512, 524].forEach(x => L([x, 306, 510, 334], null, 2)); [[240, 330], [270, 344], [440, 340], [140, 286]].forEach(q => N(q[0], q[1], 2.2, KAH));
  });
  defter('güneş kremi', 't', function () {
    gun(170, 100, 32); don(330, 205, -0.06, () => { Y([-62, -100, 62, -100, 70, -40, 66, 80, 44, 118, -44, 118, -66, 80, -70, -40], TUR); R(-34, 116, 68, 32, '#fff'); [-20, -8, 4, 16].forEach(x => L([x, 120, x, 144], null, 1.5)); R(-74, -118, 148, 20, TUR); Q(0, 0, 50, 58, '#fff'); W('GÜNEŞ', -40, -28, 17, KIR, 2.6); W('50+', -28, 2, 30, KIR, 3.6); });
    Y([392, 338, 410, 312, 440, 318, 452, 300, 480, 314, 510, 318, 516, 340, 460, 350], '#fff'); e([430, 330, 455, 322, 480, 332]); [[455, 150], [505, 150]].forEach(q => Q(q[0], q[1], 24, 20, SIY)); L([479, 148, 482, 148], null, 4); L([431, 146, 416, 136]); L([529, 146, 544, 136]); L([110, 352, 545, 352]); yld(175, 312, 26, SAR);
  });
  defter('şnorkel', 'k', function () {
    Y([112, 92, 145, 80, 180, 92, 215, 80, 250, 92, 285, 80, 320, 92, 355, 80, 390, 92, 425, 80, 460, 92, 495, 80, 540, 90, 540, 352, 112, 352], ACK); Y([286, 262, 262, 300, 262, 352, 390, 352, 390, 300, 362, 262], TEN); Q(322, 196, 82, 82, TEN); Y([238, 190, 246, 132, 322, 100, 400, 132, 406, 190, 372, 146, 300, 138, 262, 158], KAH); L([240, 186, 404, 186], SIY, 8);
    Y([256, 164, 322, 156, 388, 164, 392, 208, 344, 222, 322, 206, 300, 222, 252, 208], MAV); Y([268, 173, 322, 167, 376, 173, 379, 200, 344, 208, 322, 194, 300, 208, 265, 200], '#fff', 1.8); N(294, 188, 6); N(350, 188, 6); e([334, 240, 360, 256, 404, 250, 420, 214, 420, 60], KIR, 13); e([420, 90, 420, 60], TUR, 15); Q(324, 240, 15, 9, KIR);
    [[164, 170, TUR, 1], [490, 262, SAR, -1], [170, 290, PEM, 1]].forEach(q => don(q[0], q[1], 0, () => { P([-24, 0, -44, -15, -44, 15], q[2]); Q(0, 0, 28, 17, q[2]); N(15, -4, 3); e([-4, -9, 2, 0, -4, 9]); }, q[3])); [[450, 120, 7], [462, 100, 5], [448, 86, 4], [285, 248, 5]].forEach(q => Q(q[0], q[1], q[2], q[2], '#fff', 2)); e([500, 350, 490, 320, 505, 300, 495, 284], YES, 5); e([525, 350, 518, 330, 526, 312], YES, 5);
  });
  const palm = (x, y, h, eg) => { const X = x + eg, Y0 = y - h; Y([x - h * 0.07, y, x - h * 0.03 + eg * 0.3, y - h * 0.5, X - h * 0.03, Y0, X + h * 0.03, Y0, x + h * 0.04 + eg * 0.3, y - h * 0.5, x + h * 0.07, y], KAH); for (let i = 1; i < 8; i++) { const u = i / 8, m = x + eg * u * (0.55 + u * 0.45); e([m - h * 0.045, y - h * u, m, y - h * u + 4, m + h * 0.045, y - h * u]); } const w = h * 0.42;
    [[-1, 0.55], [1, 0.55], [-1.05, 0.02], [1.05, 0.02], [-0.62, -0.5], [0.62, -0.5]].forEach(q => { const ax = X + q[0] * w, ay = Y0 + q[1] * w, mx = X + q[0] * w * 0.55, my = Y0 + q[1] * w * 0.35 - w * 0.36; Y([X, Y0, mx - q[0] * 8, my, ax, ay, mx - q[0] * 2, my + w * 0.24], YES); e([X, Y0, mx, my + w * 0.1, ax, ay], null, 1.6); }); [[-8, 6], [8, 7], [0, 13]].forEach(q => Q(X + q[0] * h / 200, Y0 + q[1] * h / 200, h * 0.045, h * 0.045, '#7a4a2a')); };
  defter('palmiye', 'k', function () { gun(155, 90, 25); Y([110, 334, 250, 312, 400, 314, 545, 330, 545, 356, 110, 356], KRM); palm(310, 330, 230, 34); e([112, 318, 170, 312, 215, 314], MAV); Q(430, 330, 15, 14, '#7a4a2a'); [425, 432, 429].forEach((x, i) => N(x, 326 + (i === 2 ? 6 : 0), 1.8, '#fff')); Y([470, 336, 480, 322, 498, 320, 510, 336, 490, 344], KIR); [[472, 326, -1], [508, 326, 1]].forEach(q => { Q(q[0] + q[2] * 8, q[1] - 6, 7, 6, KIR); }); N(484, 318, 2.4); N(496, 317, 2.4); });
  defter('ada', 'f', function () {
    P([110, 250, 545, 250, 545, 354, 110, 354], ACK, 0); [272, 300, 330].forEach(y => dal(116, 540, y)); Y([190, 300, 230, 262, 310, 244, 400, 256, 452, 302, 320, 318], KRM); palm(300, 262, 160, -24); gun(492, 86, 23); blt(160, 90, 1); ins(388, 282, 96, { r: KIR, s: KAH, k: [-0.34, 0.95, 0.34, 0.95], y: 'o' }); Y([478, 286, 490, 272, 502, 258, 508, 286], GRI); don(210, 334, -0.3, () => { R(-20, -9, 38, 18, '#a9d8b5'); R(18, -5, 14, 10, '#a9d8b5'); R(32, -5, 7, 10, KAH); }); W('SOS', 330, 270, 17, null, 2.8);
  });
  defter('otobüs durağı', 't', function () {
    L([110, 344, 545, 344]); R(118, 128, 170, 14, MAV); L([128, 142, 128, 344], null, 4); L([278, 142, 278, 344], null, 4); R(134, 150, 138, 120, '#e3f0fa', 1.6); R(140, 292, 90, 10, KAH); L([150, 302, 150, 344], null, 3.5); L([220, 302, 220, 344], null, 3.5); L([305, 344, 305, 92], null, 4); Q(305, 78, 27, 27, MAV); W('D', 296, 64, 28, '#fff', 4.2); W('DURAK', 160, 100, 20, KIR, 2.8);
    ins(180, 343, 118, { r: SAR, s: SIY, y: 'u' }); ins(250, 343, 145, { r: KIR, u: 1, e: 1, k: [-0.24, 0.4, 0.2, 0.42] }); Y([340, 322, 338, 190, 352, 172, 545, 172, 545, 322], KIR); R(350, 192, 54, 116, '#dcecf8'); L([377, 192, 377, 308]); [418, 484].forEach(x => R(x, 192, 56, 52, '#dcecf8')); yuz(446, 212, 26, 'g'); Q(446, 218, 18, 19, TEN); yuz(446, 213, 18); R(410, 148, 104, 27, '#fff', 2.2); W('34 B', 430, 153, 17, KIR, 2.8); tek(440, 326, 20); tek(525, 326, 20);
  });
  defter('metro', 'k', function () {
    Y([112, 350, 112, 170, 170, 70, 320, 44, 470, 70, 540, 170, 540, 350], '#6d7078'); L([240, 300, 150, 350], null, 5); L([410, 300, 500, 350], null, 5); for (let i = 0; i < 4; i++) L([232 - i * 24, 306 + i * 13, 418 + i * 24, 306 + i * 13], KAH, 5);
    Y([212, 300, 206, 160, 226, 98, 325, 84, 424, 98, 444, 160, 438, 300, 325, 308], '#e6e9ed'); Y([228, 210, 230, 140, 325, 126, 420, 140, 422, 210, 325, 216], '#a9cdea'); L([325, 128, 325, 214]); P([208, 228, 442, 228, 440, 262, 210, 262], KIR); W('M', 311, 232, 25, '#fff', 4); R(258, 98, 134, 26, '#fff', 2); W('KADIKÖY', 270, 103, 16, null, 2.4); [235, 415].forEach(x => { Q(x, 278, 13, 11, SAR); }); Q(274, 176, 18, 18, TEN); yuz(274, 172, 18); Y([254, 172, 256, 156, 274, 152, 292, 156, 294, 172], MAV); [[140, 200], [510, 200]].forEach(q => Q(q[0], q[1], 9, 14, SAR));
  });
  const araba = (x, y, w, h, rk) => { Y([x, y, x + 3, y - h * 0.42, x + w * 0.16, y - h * 0.52, x + w * 0.3, y - h, x + w * 0.66, y - h, x + w * 0.82, y - h * 0.52, x + w * 0.97, y - h * 0.42, x + w, y], rk); P([x + w * 0.22, y - h * 0.54, x + w * 0.33, y - h * 0.9, x + w * 0.46, y - h * 0.9, x + w * 0.46, y - h * 0.54], '#dcecf8'); P([x + w * 0.51, y - h * 0.54, x + w * 0.51, y - h * 0.9, x + w * 0.63, y - h * 0.9, x + w * 0.75, y - h * 0.54], '#dcecf8'); Q(x + w * 0.96, y - h * 0.3, w * 0.022, h * 0.08, SAR); [0.22, 0.78].forEach(k => tek(x + w * k, y + 2, h * 0.24)); };
  defter('itfaiye aracı', 'f', function () {
    L([110, 334, 545, 334]); don(300, 160, -0.16, () => { L([-150, -12, 190, -12], GRI, 5); L([-150, 14, 190, 14], GRI, 5); for (let i = 0; i < 14; i++) L([-142 + i * 25, -12, -142 + i * 25, 14], GRI, 4); }); R(130, 190, 270, 118, KIR); P([400, 308, 400, 160, 478, 160, 522, 226, 522, 308], KIR); P([414, 176, 470, 176, 502, 226, 414, 226], '#dcecf8'); R(424, 142, 34, 18, MAV); L([420, 132, 412, 122], MAV); L([441, 130, 441, 118], MAV); L([462, 132, 470, 122], MAV);
    R(130, 250, 392, 15, SAR); R(150, 204, 66, 38, '#e3e5e8'); R(228, 204, 66, 38, '#e3e5e8'); Q(350, 222, 21, 21, '#fff'); Q(350, 222, 9, 9, KIR); W('110', 238, 274, 24, '#fff', 4); tek(200, 312, 27); tek(330, 312, 27); tek(468, 312, 27);
  });
  defter('ambulans oyuncağı', 'k', function () {
    P([150, 300, 150, 130, 390, 130, 390, 300], '#fff'); P([390, 300, 390, 158, 446, 158, 484, 220, 522, 232, 522, 300], '#fff'); P([402, 172, 440, 172, 468, 220, 402, 220], '#a9cdea'); R(150, 252, 372, 16, KIR); P([248, 148, 278, 148, 278, 174, 304, 174, 304, 204, 278, 204, 278, 230, 248, 230, 248, 204, 222, 204, 222, 174, 248, 174], KIR); R(300, 110, 44, 20, MAV); [[296, 104, 284, 94], [322, 102, 322, 88], [348, 104, 360, 94]].forEach(q => L(q, MAV)); W('AMBULANS', 268, 275, 17, KIR, 2.4); W('112', 318, 188, 24, KIR, 3); Q(512, 250, 7, 9, SAR); tek(220, 304, 30); tek(452, 304, 30); L([112, 336, 545, 336]);
    don(172, 152, 0, () => { Q(0, -8, 9, 7, GRI); Q(0, 8, 9, 7, GRI); }); Q(150, 215, 7, 7, GRI); W('PİLLİ', 420, 90, 22);
  });
  defter('polis arabası oyuncak', 't', function () {
    araba(135, 292, 390, 168, '#fff'); P([222, 288, 222, 208, 415, 208, 415, 288], MAV); W('POLİS', 256, 228, 32, '#fff', 5.4); R(296, 108, 34, 17, KIR); R(330, 108, 34, 17, MAV); [[292, 100, 278, 88], [330, 98, 330, 82], [368, 100, 382, 88]].forEach(q => L(q, KIR, 3)); yld(182, 228, 14); L([110, 334, 545, 334]); e([525, 280, 545, 270, 530, 240], null, 2); W('155', 128, 120, 28, KIR, 3.4); L([322, 208, 322, 288], null, 1.6); L([392, 220, 406, 220], '#fff', 4);
  });
  defter('traktör', 'f', function () {
    P([262, 210, 262, 88, 392, 88, 392, 210], '#dcecf8'); R(248, 74, 160, 17, KIR); L([340, 90, 340, 200]); P([240, 200, 400, 200, 400, 182, 504, 188, 512, 278, 240, 278], KIR); R(440, 118, 14, 66, SIY); [[450, 104, 9], [462, 88, 12], [480, 70, 15]].forEach(q => Q(q[0], q[1], q[2], q[2] * 0.85, '#fff', 2.6)); [212, 230, 248].forEach(y => L([446, y, 494, y])); Q(300, 142, 21, 22, TEN); yuz(300, 138, 21, 'g'); Y([270, 128, 300, 122, 330, 128, 318, 122, 314, 106, 286, 106, 282, 122], SAR);
    Q(250, 262, 72, 72, SIY); Q(250, 262, 40, 40, SAR); Q(250, 262, 13, 13, SIY); for (let i = 0; i < 16; i++) { const a = i * TAU / 16; L([250 + Math.cos(a) * 60, 262 + Math.sin(a) * 60, 250 + Math.cos(a + 0.12) * 73, 262 + Math.sin(a + 0.12) * 73], '#fff', 3); } Q(468, 292, 42, 42, SIY); Q(468, 292, 22, 22, SAR); cim(110, 545, 338);
  });
  defter('helikopter', 'k', function () {
    blt(160, 90, 1); blt(490, 284, 1.1); Y([270, 178, 200, 166, 128, 152, 128, 172, 200, 196, 290, 226], TUR); P([128, 176, 108, 118, 134, 116, 158, 160], TUR); Q(122, 146, 27, 27, '#fff', 1.4); L([104, 128, 140, 164], null, 4); L([140, 128, 104, 164], null, 4); Y([262, 200, 290, 142, 370, 128, 442, 152, 478, 208, 462, 250, 390, 268, 300, 262], TUR); Y([386, 134, 440, 152, 474, 208, 390, 212], '#a9cdea'); Q(422, 186, 17, 18, TEN); yuz(422, 182, 17); e([404, 180, 410, 164, 430, 162, 441, 178], SIY, 4);
    R(304, 158, 60, 78, '#a9cdea'); L([334, 158, 334, 236]); R(346, 98, 14, 32, GRI); Y([200, 94, 350, 88, 505, 94, 505, 102, 350, 106, 200, 102], GRI); L([312, 262, 304, 296], null, 4); L([420, 264, 428, 296], null, 4); e([250, 294, 270, 298, 460, 298, 482, 286], null, 5); e([190, 80, 260, 70, 330, 68], null, 1.6); e([390, 66, 450, 70, 510, 82], null, 1.6);
  });
  defter('paraşüt', 'k', function () {
    const a = [160, 224, 288, 352, 416, 480], u = [KIR, SAR, MAV, YES, TUR]; for (let i = 0; i < 6; i++) L([a[i], 178, 320, 268], null, 1.7); for (let i = 0; i < 5; i++) { const k = (i - 2.5) * 0.34, g = (i - 1.5) * 0.34; Y([a[i], 178, 320 + k * 170, 98, 320, 50, 320, 50, 320 + g * 170, 98, a[i + 1], 178, (a[i] + a[i + 1]) / 2, 164], u[i]); } ins(320, 352, 116, { r: PEM, s: SIY, k: [-0.12, 0.86, 0.12, 0.86], y: 'd', b: [-0.16, 0.16] }); blt(160, 270, 1.1); blt(485, 240, 1.1); [[200, 330], [500, 330]].forEach(q => e([q[0] - 14, q[1] - 5, q[0] - 7, q[1] - 9, q[0], q[1], q[0] + 7, q[1] - 9, q[0] + 14, q[1] - 5])); W('YUPPİ!', 376, 286, 22, KIR, 3);
  });
  defter('oyuncak ayı', 'k', function () {
    [-1, 1].forEach(i => { Y([320 + i * 60, 212, 320 + i * 112, 222, 320 + i * 124, 262, 320 + i * 96, 268, 320 + i * 58, 250], '#b98046'); Q(320 + i * 78, 318, 40, 36, '#b98046'); Q(320 + i * 82, 322, 22, 21, KRM); }); Q(320, 268, 76, 72, '#b98046'); Q(320, 276, 44, 46, KRM); e([320, 236, 322, 276, 320, 318], null, 1.6); [250, 268, 286, 304].forEach(y => L([314, y, 327, y], null, 1.6)); [-1, 1].forEach(i => { Q(320 + i * 58, 72, 26, 26, '#b98046'); Q(320 + i * 58, 74, 14, 14, KRM, 1.6); }); Q(320, 126, 80, 70, '#b98046'); Q(320, 150, 35, 27, KRM); Q(320, 136, 13, 9, SIY); N(290, 116, 7); L([342, 108, 356, 124], null, 3); L([356, 108, 342, 124], null, 3); e([304, 158, 320, 166, 336, 158]); L([320, 145, 320, 164]);
    Y([320, 200, 284, 184, 284, 218], KIR); Y([320, 200, 356, 184, 356, 218], KIR); Q(320, 201, 10, 10, KIR); don(270, 276, 0.4, () => { R(-14, -14, 28, 28, YES); [-9, 0, 9].forEach(k => { L([k, -18, k, -11], null, 1.5); L([k, 11, k, 18], null, 1.5); }); });
  });
  const kopekUfak = (x, y) => { [-1, 1].forEach(i => Q(x + i * 20, y - 24, 10, 10, KAH)); Q(x, y, 28, 27, KAH); Q(x, y + 9, 12, 9, KRM, 2); N(x, y + 5, 3.4); N(x - 10, y - 5, 3); N(x + 10, y - 5, 3); };
  defter('oyuncak tren', 'f', function () {
    L([110, 324, 545, 324], KAH, 5); for (let i = 0; i < 15; i++) L([118 + i * 30, 324, 112 + i * 30, 338], KAH, 5); [[120, SAR], [242, YES]].forEach((q, i) => { R(q[0], 230, 104, 62, q[1]); L([q[0] + 104, 282, q[0] + 124, 282], null, 5); tek(q[0] + 26, 302, 18); tek(q[0] + 78, 302, 18); }); [[142, 212, KIR], [172, 206, MAV], [202, 213, TUR]].forEach(q => { Q(q[0], q[1], 18, 18, q[2]); }); R(120, 230, 104, 62, SAR); kopekUfak(294, 202);
    R(366, 160, 66, 130, KIR); R(356, 144, 86, 17, MAV); R(380, 176, 40, 42, '#dcecf8'); R(432, 216, 92, 74, KIR); Q(524, 252, 12, 34, GRI); P([486, 216, 480, 166, 516, 166, 508, 216], SIY); Q(456, 210, 14, 12, SAR); [[504, 144, 13], [484, 118, 17], [454, 92, 21]].forEach(q => Q(q[0], q[1], q[2], q[2] * 0.85, '#fff')); tek(396, 298, 24); tek(456, 304, 18); tek(502, 304, 18); L([396, 298, 502, 304], GRI, 5); R(242, 230, 104, 62, YES);
  });
  defter('oyuncak araba', 'f', function () {
    araba(140, 288, 380, 176, KIR); L([326, 200, 326, 280]); Q(270, 240, 26, 26, '#fff'); W('7', 260, 226, 28, null, 4.4); L([340, 214, 358, 214], null, 4.4); don(176, 176, -0.15, () => { L([0, 44, 0, 8], GRI, 8); Q(-17, -6, 18, 15, SAR); Q(17, -6, 18, 15, SAR); Q(-17, -6, 7, 6, '#fff', 2); Q(17, -6, 7, 6, '#fff', 2); }); L([110, 336, 545, 336]);  W('VIN VIN', 380, 74, 28, MAV, 4);
  });
  defter('bebek evi', 'k', function () {
    P([150, 142, 325, 44, 500, 142], KIR); R(408, 66, 26, 48, TUR); R(170, 142, 310, 204, '#fbd9e2'); R(170, 238, 310, 8, KAH); R(322, 142, 7, 204, KAH); Q(325, 104, 21, 21, '#dcecf8'); L([325, 83, 325, 125]); L([304, 104, 346, 104]);
    R(190, 206, 100, 24, PEM); R(184, 182, 9, 56, KAH); R(286, 200, 9, 38, KAH); Q(208, 200, 13, 11, TEN); Q(210, 211, 18, 7, '#fff', 1.6); R(238, 158, 36, 26, '#dcecf8', 1.8); R(420, 166, 40, 72, MOR); L([440, 166, 440, 238]); ins(372, 237, 80, { r: SAR, e: 1, u: 1, s: TUR }); Q(248, 296, 44, 12, KAH); L([248, 306, 248, 344], KAH, 6); [[226, 286], [262, 286]].forEach(q => { Q(q[0], q[1], 9, 7, ACK, 1.8); }); L([248, 246, 248, 260]); P([232, 270, 240, 256, 256, 256, 264, 270], SAR); R(350, 296, 54, 48, GRI); [[364, 306], [390, 306]].forEach(q => Q(q[0], q[1] - 3, 9, 4, SIY, 1.4)); R(361, 316, 32, 20, '#fff', 1.6); ins(444, 343, 84, { r: MAV, s: SIY });
  });
  defter('salıncak', 'k', function () {
    gun(490, 84, 22); L([190, 342, 230, 74], KIR, 9); L([270, 342, 230, 74], KIR, 9); L([400, 342, 436, 74], KIR, 9); L([476, 342, 436, 74], KIR, 9); L([218, 74, 448, 74], KIR, 10); cim(115, 545, 346); e([210, 282, 330, 326, 440, 270], GRI, 1.6);
    don(316, 78, 0.42, () => { L([-18, 0, -18, 190], null, 2.4); Cb(-6, 172, 52, 160, 17, MAV); Cb(-10, 178, 48, 172, 17, MAV); Q(60, 163, 13, 8, SIY); Q(56, 177, 13, 8, SIY); P([-18, 108, 16, 108, 20, 182, -22, 182], SAR); Q(0, 84, 27, 27, TEN); Y([-28, 82, -48, 68, -56, 44, -30, 58, 0, 52, 24, 70, 28, 84, 6, 68], KAH); yuz(5, 80, 26, 'd'); L([22, 0, 22, 190], null, 2.4); Cb(0, 122, 22, 104, 10, SAR); Q(22, 102, 7, 7, TEN); R(-28, 184, 60, 9, KAH); });
  });
  defter('kaydırak', 'f', function () {
    L([180, 340, 208, 112], MAV, 6); L([244, 340, 244, 112], MAV, 6); for (let i = 0; i < 7; i++) L([184 + i * 3.4, 312 - i * 30, 244, 312 - i * 30], MAV, 5); Y([204, 118, 260, 110, 330, 172, 400, 262, 452, 304, 528, 310, 528, 336, 440, 334, 376, 288, 306, 200, 250, 148, 204, 146], SAR); e([256, 122, 322, 184, 392, 274, 448, 316, 526, 322], TUR, 4); L([208, 112, 208, 72, 262, 72, 262, 112], MAV, 5); L([352, 262, 352, 340], MAV, 6);
    don(372, 214, 0.75, () => { Cb(14, 18, 68, 12, 18, MAV); Q(76, 8, 11, 13, SIY); P([-16, -32, 18, -32, 20, 26, -18, 26], KIR); Cb(-10, -22, -42, -56, 11, KIR); Cb(12, -22, 44, -56, 11, KIR); Q(-45, -59, 7, 7, TEN); Q(47, -59, 7, 7, TEN); Q(0, -58, 25, 25, TEN); yuz(2, -62, 25, 'd'); Y([-26, -60, -18, -84, 4, -90, 24, -78, 26, -60, 4, -74], SIY); }); cim(112, 545, 344); W('VUUU!', 402, 92, 27, KIR, 4);
  });
  defter('pamuk şeker', 'k', function () {
    const pm = '#f79fc0', b = [[214, 150, 40], [412, 150, 40], [236, 104, 40], [392, 104, 40], [272, 70, 34], [354, 70, 34], [314, 58, 32], [250, 196, 38], [376, 196, 38], [314, 208, 40]];
    P([286, 214, 342, 214, 318, 352, 310, 352], '#fff'); [0, 1, 2, 3].forEach(i => { const y = 236 + i * 28, k = (352 - y) * 0.2; P([314 - k, y, 314 + k, y - 10, 314 + k * 0.92, y + 2, 314 - k * 0.92, y + 12], KIR, 1.6); });
    b.forEach(q => Q(q[0], q[1], q[2], q[2] * 0.94, pm)); Q(314, 136, 92, 76, pm, 0);
    [[240, 120, 1], [300, 92, 1], [362, 116, -1], [276, 158, 1], [338, 164, -1], [396, 156, -1], [312, 128, 1]].forEach(q => e([q[0] - 18 * q[2], q[1] + 8, q[0] - 6 * q[2], q[1] - 10, q[0] + 14 * q[2], q[1] - 4, q[0] + 10 * q[2], q[1] + 12, q[0] - 2 * q[2], q[1] + 8], '#d8648e', 3));
    don(314, 306, 0, () => { Cb(18, 14, 96, 50, 34, MAV); Y([-20, -16, 14, -22, 32, -6, 32, 22, 12, 32, -18, 26], TEN); [-6, 6, 17].forEach(y => e([-20, y, -4, y + 2, 8, y], null, 1.8)); });
    W('ÇOK', 462, 84, 22, KIR, 3.2); W('TATLI', 462, 124, 22, KIR, 3.2); [[150, 90], [476, 190], [152, 230], [500, 240]].forEach(q => yld(q[0], q[1], 10, SAR));
  });
  defter('müze gezisi', 'k', function () {
    L([110, 330, 545, 330]); const kf = (x, y, w, h, f) => { R(x, y, w, h, SAR); R(x + 9, y + 9, w - 18, h - 18, '#fff'); f(x + w / 2, y + h / 2); }; kf(125, 60, 104, 118, (x, y) => { Y([x - 26, y + 46, x - 32, y - 4, x, y - 36, x + 32, y - 4, x + 26, y + 46], KAH); Q(x, y, 21, 26, TEN); yuz(x, y - 5, 19); Y([x - 32, y + 48, x - 20, y + 30, x + 20, y + 30, x + 32, y + 48], YES); });
    R(300, 288, 220, 40, GRI); R(352, 293, 116, 30, '#fff', 2); W('T-REX', 366, 299, 19, KIR, 3); const K = (n, k) => e(n, null, k || 5); K([330, 200, 352, 176, 392, 166, 430, 150, 452, 112], 7); K([330, 200, 300, 214, 268, 190], 5); for (let i = 0; i < 6; i++) K([366 + i * 13, 170 - i * 3, 378 + i * 12, 196 - i * 2, 368 + i * 12, 216 - i * 5], 3); K([352, 182, 372, 232, 354, 262, 362, 286, 382, 286], 6); K([362, 182, 400, 226, 392, 262, 402, 286, 424, 286], 6); K([436, 166, 458, 180, 470, 172], 4); Y([436, 96, 452, 66, 492, 66, 522, 84, 520, 98, 478, 102, 512, 112, 504, 124, 462, 122], '#fff'); Q(468, 84, 6, 6, SIY); L([480, 100, 486, 108, 492, 100, 498, 108, 504, 99, 510, 107, 516, 98], null, 1.8);
    ins(180, 330, 128, { r: KIR, s: SIY, y: 'o', k: [-0.24, 0.4, 0.34, 0.72] }); ins(246, 330, 116, { r: MOR, u: 1, e: 1, y: 'o' }); 
  });
  defter('tiyatro', 'k', function () {
    R(120, 296, 412, 46, KAH); for (let i = 1; i < 9; i++) L([120 + i * 46, 296, 120 + i * 46, 342], null, 1.6); P([300, 60, 352, 60, 420, 296, 232, 296], '#f8eab0', 1.4); Y([120, 62, 214, 62, 206, 160, 168, 220, 176, 296, 120, 296], KIR); Y([532, 62, 438, 62, 446, 160, 484, 220, 476, 296, 532, 296], KIR); [142, 164, 186].forEach(x => { e([x, 90, x - 4, 180, x - 10, 290], null, 1.8); e([652 - x, 90, 656 - x, 180, 662 - x, 290], null, 1.8); }); [[182, 214], [470, 214]].forEach(q => R(q[0] - 16, q[1], 32, 10, SAR)); for (let i = 0; i < 6; i++) Y([112 + i * 72, 50, 184 + i * 72, 50, 176 + i * 72, 84, 148 + i * 72, 96, 120 + i * 72, 84], KIR);
    ins(326, 298, 168, { r: MOR, s: SAR, y: 'd', k: [-0.4, 0.8, 0.4, 0.66] }); P([296, 144, 300, 112, 314, 128, 326, 104, 338, 128, 352, 112, 356, 144], SAR); L([394, 184, 430, 130], GRI, 5); L([388, 172, 408, 182], KAH, 5); for (let i = 0; i < 6; i++) { Q(156 + i * 68, 350, 20, 18, [SIY, KAH, TUR][i % 3]); } [[252, 270], [410, 276]].forEach(q => { Y([q[0], q[1], q[0] - 8, q[1] - 8, q[0], q[1] - 13, q[0] + 8, q[1] - 8], KIR); });
  });
  defter('konser', 'f', function () {
    [[180, SAR], [320, PEM], [460, ACK]].forEach(q => { c.save(); c.globalAlpha = 0.6; P([q[0] - 10, 48, q[0] + 10, 48, 320 + (q[0] - 320) * 0.5 + 60, 268, 320 + (q[0] - 320) * 0.5 - 60, 268], q[1], 0); c.restore(); }); L([130, 44, 520, 44], null, 5); [180, 320, 460].forEach(x => R(x - 14, 42, 28, 18, SIY)); R(120, 266, 412, 24, KAH); [[126, 0], [460, 0]].forEach(q => { R(q[0], 158, 64, 108, SIY); Q(q[0] + 32, 230, 23, 23, GRI); Q(q[0] + 32, 184, 13, 13, GRI); });
    ins(270, 268, 156, { r: KIR, p: SIY, s: SIY, k: [-0.3, 0.42, 0.26, 0.44], y: 'd', b: [-0.16, 0.14] }); don(272, 196, -0.4, () => { R(20, -5, 76, 10, KAH); R(94, -8, 18, 16, SIY); Y([-34, -14, -8, -18, 6, -10, 24, -16, 28, 14, 6, 12, -8, 20, -34, 16], SAR); Q(2, 1, 7, 7, SIY); }); ins(392, 268, 150, { r: MOR, e: 1, u: 1, s: TUR, y: 'o', k: [-0.08, 0.64, 0.34, 0.95] }); L([379, 176, 379, 164], null, 6); [[215, 96], [410, 92], [232, 146]].forEach(q => { Q(q[0], q[1], 7, 6, SIY); L([q[0] + 6, q[1], q[0] + 6, q[1] - 26, q[0] + 18, q[1] - 20]); });
    for (let i = 0; i < 7; i++) { const x = 146 + i * 60, y = 346 + (i % 2) * 6; Cb(x - 15, y + 6, x - 26, y - 42, 11, TEN); Cb(x + 15, y + 6, x + 26, y - 42, 11, TEN); Q(x, y - 6, 21, 21, [SIY, KAH, TUR][i % 3]); }
  });
  defter('davul', 'k', function () {
    Y([190, 176, 196, 300, 250, 330, 330, 340, 410, 330, 462, 300, 468, 176], KIR); for (let i = 0; i < 6; i++) { const x = 206 + i * 50, u = (x - 330) / 135, y = 26 * Math.sqrt(1 - Math.min(1, u * u)), v = (x + 25 - 330) / 135, y2 = 26 * Math.sqrt(1 - Math.min(1, v * v)); L([x, 188 + y, x + 25, 292 + y2 * 1.1, x + 50, 188 + (i < 5 ? 26 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 280) / 135, 2))) : 0)], '#fff', 4); } Y([190, 296, 250, 322, 330, 332, 410, 322, 466, 296, 464, 314, 410, 340, 330, 350, 250, 340, 194, 314], SAR); Q(330, 176, 142, 46, SAR); Q(330, 172, 126, 37, '#fff');
    [[190, 70, 296, 160], [486, 64, 372, 158]].forEach(q => { Cb(q[0], q[1], q[2], q[3], 9, KAH); Q(q[2], q[3], 13, 12, KRM); }); [[262, 124], [330, 108], [402, 122]].forEach((q, i) => L([q[0], q[1], q[0] + (i - 1) * 12, q[1] - 20], TUR, 4)); W('GÜM', 122, 104, 23, MAV, 3.4); W('TAK', 480, 120, 23, YES, 3.4);
  });
  defter('dans gösterisi', 't', function () {
    L([112, 336, 545, 336]); [[180, 60], [330, 48], [480, 60]].forEach((q, i) => { P([q[0] - 12, q[1], q[0] + 12, q[1], q[0] + 48, 326, q[0] - 48, 326], ['#f8eab0', '#fbd9e2', '#cfe6f7'][i], 0); R(q[0] - 14, q[1] - 14, 28, 16, SIY); });
    ins(190, 334, 172, { r: PEM, e: 1, u: 1, s: KAH, y: 'd', k: [-0.3, 0.95, 0.36, 0.72], b: [-0.05, 0.24] }); ins(330, 326, 192, { r: MOR, e: 1, u: 1, s: SIY, y: 'g', k: [-0.14, 1.12, 0.14, 1.12], b: [-0.02, 0.05] }); ins(470, 334, 172, { r: MAV, p: SIY, s: TUR, y: 'd', k: [-0.36, 0.72, 0.3, 0.95], b: [-0.24, 0.05] }); Y([256, 280, 290, 262, 330, 254, 370, 262, 404, 280, 370, 292, 330, 286, 290, 292], PEM);
    [[260, 90], [400, 96], [130, 130], [528, 120]].forEach(q => { Q(q[0], q[1], 7, 6, SIY); L([q[0] + 6, q[1], q[0] + 6, q[1] - 25, q[0] + 17, q[1] - 19]); }); [[280, 330], [385, 326]].forEach(q => e([q[0] - 14, q[1], q[0], q[1] + 7, q[0] + 14, q[1]], null, 1.7));
  });
  defter('limonata standı', 'k', function () {
    Cb(160, 340, 160, 80, 9, KAH); Cb(490, 340, 490, 80, 9, KAH); ins(256, 330, 200, { r: YES, s: SIY, y: 'd', k: [-0.34, 0.64, 0.3, 0.56] }); for (let i = 0; i < 8; i++) { const a = 142 + i * 46; P([a + 8, 52, a + 46, 52, a + 46, 98, a, 98], i % 2 ? '#fff' : SAR); Y([a, 96, a + 46, 96, a + 38, 114, a + 8, 114], i % 2 ? '#fff' : SAR); } R(142, 226, 368, 18, KAH); R(152, 244, 348, 100, '#e8c08a'); W('LİMONATA', 200, 262, 34, KIR, 4.6); W('5 TL', 290, 312, 21, null, 2.8);
    e([428, 172, 456, 176, 452, 208, 424, 212], null, 5); P([376, 156, 428, 156, 422, 226, 382, 226], '#fff'); P([378, 176, 426, 176, 422, 226, 382, 226], '#f8e36a', 1.5); [[392, 190], [410, 206]].forEach(q => Q(q[0], q[1], 8, 7, SAR, 1.5)); [[330, 0], [350, 0]].forEach(q => { P([q[0] - 9, 200, q[0] + 9, 200, q[0] + 6, 226, q[0] - 6, 226], '#f8e36a'); L([q[0], 206, q[0] + 8, 186], KIR, 2.6); }); [[180, 218], [200, 220], [190, 206]].forEach(q => Y([q[0] - 13, q[1], q[0] - 6, q[1] - 8, q[0] + 6, q[1] - 8, q[0] + 13, q[1], q[0] + 6, q[1] + 8, q[0] - 6, q[1] + 8], SAR)); L([110, 346, 545, 346]);
  });
  defter('sebze bahçesi', 'k', function () {
    Y([110, 214, 230, 204, 420, 212, 545, 204, 545, 354, 110, 354], '#8a5f3e'); gun(160, 86, 24); [[150], [214], [278]].forEach((q, i) => { [-10, 0, 10].forEach(k => e([q[0], 232, q[0] + k * 0.8, 208, q[0] + k * 1.7, 186], YES, 4)); Y([q[0] - 18, 236, q[0], 229, q[0] + 18, 236, q[0] + 11, 280, q[0] + 1, 326, q[0] - 9, 280], TUR); [252, 270, 290].forEach((y, j) => L([q[0] - 9 + j * 4, y, q[0] + 2 + j * 2, y + 1], '#b5551a', 2)); });
    [[362, 270, 38], [452, 262, 38]].forEach(q => { Y([q[0] - q[2] * 1.4, q[1] + 8, q[0] - q[2], q[1] - 24, q[0], q[1] - 40, q[0] + q[2], q[1] - 24, q[0] + q[2] * 1.4, q[1] + 8, q[0] + q[2] * 0.7, q[1] + 34, q[0] - q[2] * 0.7, q[1] + 34], YES); Q(q[0], q[1], q[2] * 0.72, q[2] * 0.68, '#a8d27a'); e([q[0], q[1] - 22, q[0] - 5, q[1], q[0], q[1] + 22]); e([q[0] - 2, q[1], q[0] - 16, q[1] - 10]); e([q[0] - 2, q[1] + 6, q[0] + 16, q[1] - 6]); });
    L([516, 330, 516, 190], KAH, 4); e([516, 250, 500, 236, 508, 222], YES, 4); [[502, 238], [530, 262], [504, 286]].forEach(q => Q(q[0], q[1], 13, 12, KIR)); [[350, 332], [410, 334], [470, 330]].forEach(q => { e([q[0], q[1] - 10, q[0] - 8, q[1] - 26], YES, 4); e([q[0], q[1] - 10, q[0] + 8, q[1] - 26], YES, 4); Q(q[0], q[1], 13, 11, '#c93a72'); }); Cb(330, 206, 330, 76, 7, KAH); Cb(272, 126, 388, 126, 7, KAH); P([296, 112, 364, 112, 370, 178, 290, 178], MAV); Q(330, 88, 25, 25, KRM); yuz(330, 84, 24); P([296, 72, 364, 72, 342, 66, 338, 40, 322, 40, 318, 66], SAR);
  });
  defter('mısır tarlası', 'k', function () {
    gun(140, 82, 22); const ms = (x, y, h, buyuk) => { L([x, y, x, y - h], '#3d7f3b', h * 0.035); [[-1, 0.12], [1, 0.22], [-1, 0.45], [1, 0.6]].forEach(q => Y([x, y - h * q[1], x + q[0] * h * 0.12, y - h * (q[1] + 0.2), x + q[0] * h * 0.3, y - h * (q[1] + 0.14), x + q[0] * h * 0.13, y - h * (q[1] + 0.13)], YES)); [-1, 0, 1].forEach(k => L([x, y - h, x + k * h * 0.06, y - h * 1.13], '#c49a3a', 2.6)); if (buyuk) don(x + h * 0.075, y - h * 0.48, 0.24, () => { const s = h / 250; Y([-13 * s, 30 * s, -16 * s, -10 * s, 0, -46 * s, 16 * s, -10 * s, 13 * s, 30 * s], SAR); for (let i = -2; i < 3; i++) L([-13 * s, i * 11 * s, 13 * s, i * 11 * s], '#b98718', 1.5); [-5, 5].forEach(k => L([k * s, -26 * s, k * s, 26 * s], '#b98718', 1.5)); Y([-15 * s, -4 * s, -4 * s, 20 * s, 0, 44 * s, -16 * s, 36 * s], YES); Y([15 * s, -4 * s, 4 * s, 20 * s, 0, 44 * s, 16 * s, 36 * s], YES); }); };
    for (let i = 0; i < 9; i++) ms(130 + i * 50, 262, 110); for (let i = 0; i < 5; i++) ms(160 + i * 84, 306, 165, 1); ms(200, 350, 240, 1); ms(330, 352, 256, 1); ms(462, 350, 244, 1); cim(110, 545, 354);
  });
  defter('elma ağacı', 'k', function () {
    Y([284, 344, 304, 280, 300, 220, 350, 220, 348, 280, 370, 344], KAH); Y([176, 206, 148, 160, 170, 110, 224, 84, 270, 50, 340, 46, 400, 62, 446, 96, 482, 130, 484, 182, 444, 216, 380, 228, 330, 220, 260, 232], YES); [[220, 140], [270, 96], [334, 84], [394, 112], [440, 156], [300, 150], [360, 162], [240, 192], [404, 196], [316, 200]].forEach(q => { Q(q[0], q[1], 15, 14, KIR); L([q[0], q[1] - 12, q[0] + 3, q[1] - 21], null, 2.4); }); cim(112, 545, 346);
    e([424, 300, 452, 262, 484, 300], KAH, 5); [[436, 298], [456, 294], [474, 299]].forEach(q => Q(q[0], q[1], 14, 13, KIR)); P([414, 304, 496, 304, 484, 344, 426, 344], '#c8955c'); ins(170, 344, 140, { r: MAV, s: SIY, y: 'g', k: [-0.24, 0.4, 0.22, 0.98] }); Q(202, 200, 13, 12, KIR);
  });
  defter('portakal', 'f', function () {
    Q(258, 206, 112, 106, TUR); [[210, 170], [230, 240], [280, 270], [310, 190], [190, 215], [265, 200], [300, 240], [240, 150]].forEach(q => N(q[0], q[1], 2.4, '#b8560f')); yld(262, 106, 15, YES); L([262, 104, 266, 78], KAH, 7); Y([268, 92, 300, 58, 352, 56, 340, 90, 300, 104], YES); e([270, 92, 306, 78, 346, 60]);
    Q(438, 268, 80, 77, TUR); Q(438, 268, 68, 65, '#fff', 2); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = a + TAU / 8; Y([438 + Math.cos((a + d) / 2) * 11, 268 + Math.sin((a + d) / 2) * 11, 438 + Math.cos(a + 0.1) * 56, 268 + Math.sin(a + 0.1) * 54, 438 + Math.cos((a + d) / 2) * 62, 268 + Math.sin((a + d) / 2) * 59, 438 + Math.cos(d - 0.1) * 56, 268 + Math.sin(d - 0.1) * 54], '#f7a13c', 2); } W('C VİTAMİNİ', 392, 110, 20, null, 2.8);
  });
  defter('çilek', 'k', function () {
    const cl = (x, y, s) => { Y([x, y + 118 * s, x - 62 * s, y + 52 * s, x - 86 * s, y - 20 * s, x - 56 * s, y - 62 * s, x, y - 54 * s, x + 56 * s, y - 62 * s, x + 86 * s, y - 20 * s, x + 62 * s, y + 52 * s], KIR); [[-46, -16], [0, -10], [46, -16], [-26, 22], [24, 22], [-48, 24], [48, 24], [0, 54], [-24, 66], [24, 66], [0, 92]].forEach(q => Y([x + q[0] * s, y + (q[1] - 7) * s, x + (q[0] + 4) * s, y + (q[1] + 3) * s, x + (q[0] - 4) * s, y + (q[1] + 3) * s], SAR, 1.5)); L([x, y - 58 * s, x + 6 * s, y - 100 * s], '#3d7f3b', 7 * s); P([x, y - 78 * s, x + 20 * s, y - 60 * s, x + 66 * s, y - 72 * s, x + 44 * s, y - 42 * s, x + 24 * s, y - 38 * s, x, y - 20 * s, x - 24 * s, y - 38 * s, x - 44 * s, y - 42 * s, x - 66 * s, y - 72 * s, x - 20 * s, y - 60 * s], YES); }; cl(440, 200, 0.82); cl(270, 190, 1.24); cl(400, 318, 0.4); cl(490, 322, 0.36);
  });
  defter('kiraz', 'k', function () {
    e([250, 236, 262, 160, 330, 76], '#3d7f3b', 6); e([400, 254, 386, 160, 330, 76], '#3d7f3b', 6); Cb(300, 66, 360, 80, 13, KAH); Y([344, 78, 390, 44, 460, 50, 490, 78, 440, 106, 384, 104], YES); e([346, 80, 410, 76, 484, 78]); [[392, 60], [430, 62]].forEach(q => e([q[0] - 8, 77, q[0], q[1]])); [[242, 280, 66], [408, 290, 62]].forEach(q => { Y([q[0], q[1] - q[2] * 0.72, q[0] + q[2] * 0.6, q[1] - q[2] * 0.86, q[0] + q[2], q[1] - q[2] * 0.1, q[0] + q[2] * 0.6, q[1] + q[2] * 0.82, q[0], q[1] + q[2] * 0.96, q[0] - q[2] * 0.6, q[1] + q[2] * 0.82, q[0] - q[2], q[1] - q[2] * 0.1, q[0] - q[2] * 0.6, q[1] - q[2] * 0.86], '#cf2436'); e([q[0] - q[2] * 0.62, q[1] + q[2] * 0.12, q[0] - q[2] * 0.56, q[1] - q[2] * 0.3, q[0] - q[2] * 0.32, q[1] - q[2] * 0.52], '#fff', 6); e([q[0] - 14, q[1] - q[2] * 0.66, q[0], q[1] - q[2] * 0.56, q[0] + 14, q[1] - q[2] * 0.68]); });
  });
  defter('üzüm bağı', 'k', function () {
    [150, 325, 500].forEach(x => Cb(x, 346, x, 74, 11, KAH)); L([112, 104, 545, 104], GRI, 3); L([112, 190, 545, 190], GRI, 3); e([112, 100, 180, 88, 250, 106, 325, 90, 400, 106, 470, 88, 545, 102], KAH, 8); const sal = (x, y, s, rk) => { [4, 4, 3, 2, 1].forEach((n, j) => { for (let i = 0; i < n; i++) Q(x + (i - (n - 1) / 2) * 22 * s, y + j * 19 * s, 12.5 * s, 12.5 * s, rk); }); L([x, y - 10 * s, x, y - 30 * s], KAH, 4); }; sal(232, 142, 1.35, MOR); sal(412, 142, 1.35, '#a9cf5a'); sal(500, 236, 0.8, MOR); sal(150, 236, 0.8, '#a9cf5a'); const yap = (x, y, s) => P([x, y - 26 * s, x + 11 * s, y - 12 * s, x + 28 * s, y - 14 * s, x + 20 * s, y + 4 * s, x + 24 * s, y + 20 * s, x + 6 * s, y + 16 * s, x, y + 28 * s, x - 6 * s, y + 16 * s, x - 24 * s, y + 20 * s, x - 20 * s, y + 4 * s, x - 28 * s, y - 14 * s, x - 11 * s, y - 12 * s], YES); [[180, 92, 1], [280, 98, 1.1], [352, 92, 1], [464, 96, 1.1], [522, 104, 0.9], [130, 112, 0.9], [325, 190, 0.8], [460, 204, 0.7]].forEach(q => yap(q[0], q[1], q[2])); cim(112, 545, 348);
  });
  defter('karne hediyesi', 't', function () {
    ins(180, 344, 220, { r: SAR, s: SIY, y: 'd', k: [-0.22, 0.98, 0.26, 0.94] }); don(395, 240, 0, () => { const ww = 58; [[-88, 48], [88, 48]].forEach(q => { Q(q[0], q[1], ww, ww, SIY); Q(q[0], q[1], ww - 9, ww - 9, '#fff', 1.8); for (let i = 0; i < 8; i++) L([q[0], q[1], q[0] + Math.cos(i * PI / 4) * (ww - 10), q[1] + Math.sin(i * PI / 4) * (ww - 10)], GRI, 1.6); }); [[-88, 48, -52, -34], [-52, -34, 54, -34], [54, -34, -4, 48], [-4, 48, -88, 48], [-52, -34, -4, 48], [88, 48, 46, -62]].forEach(q => L(q, KIR, 8)); Q(-4, 48, 13, 13, GRI); L([-52, -34, -58, -54], KIR, 6); Y([-88, -58, -60, -66, -32, -58, -60, -50], SIY); e([46, -62, 66, -78, 84, -66], SIY, 7); Y([54, -34, 18, -58, 22, -26], SAR); Y([54, -34, 88, -54, 90, -20], SAR); Q(54, -34, 9, 9, SAR); });
    don(420, 92, 0.1, () => { R(-62, -36, 130, 62, '#fff'); W('KARNE', -52, -28, 19, KIR, 2.8); W('HEPSİ 5', -50, 2, 17); }); L([112, 347, 545, 347]);
  });
  defter('yatak odam', 'k', function () {
    L([112, 250, 545, 250]); R(300, 60, 110, 90, '#3f4675'); L([355, 60, 355, 150], '#fff', 5); L([300, 105, 410, 105], '#fff', 5); yld(326, 82, 9); Q(384, 82, 11, 11, SAR); Y([286, 54, 312, 54, 306, 110, 288, 162], KIR); Y([424, 54, 398, 54, 404, 110, 422, 162], KIR);
    R(130, 160, 16, 170, KAH); R(376, 222, 14, 108, KAH); R(146, 238, 232, 66, KAH); Y([146, 212, 210, 206, 380, 218, 384, 284, 146, 286], MAV); [[230, 236], [280, 262], [330, 240], [250, 270], [350, 268]].forEach(q => yld(q[0], q[1], 9)); Y([150, 190, 196, 184, 208, 206, 196, 224, 150, 224], '#fff'); [[-1], [1]].forEach(i => Q(216 + i[0] * 13, 172, 7, 7, KAH)); Q(216, 184, 17, 16, KAH); yuz(216, 182, 15); R(430, 250, 76, 84, KAH); L([430, 290, 506, 290]); N(468, 270, 3); N(468, 310, 3); P([452, 210, 486, 210, 496, 178, 442, 178], SAR); L([469, 210, 469, 250], null, 4); R(160, 66, 88, 66, '#fff'); don(204, 98, 0, () => { P([-8, 20, -8, -10, 0, -24, 8, -10, 8, 20], KIR); P([-8, 20, -18, 24, -8, 6], TUR); P([8, 20, 18, 24, 8, 6], TUR); }); Q(300, 338, 72, 12, PEM); Q(420, 344, 15, 14, TUR);
  });
  defter('dolap karmaşası', 'k', function () {
    R(200, 52, 240, 282, '#7d5636'); P([200, 52, 140, 74, 140, 350, 200, 334], KAH); P([440, 52, 500, 74, 500, 350, 440, 334], KAH); N(150, 214, 4); N(490, 214, 4); L([206, 82, 434, 82], GRI, 5); [[228, KIR, -0.2], [268, MAV, 0.1], [306, SAR, 0.35], [352, YES, -0.1], [400, MOR, 0.2]].forEach(q => don(q[0], 82, q[2], () => { e([0, 0, 0, 10, -22, 22]); e([0, 10, 22, 22]); P([-14, 18, 14, 18, 34, 32, 26, 48, 18, 44, 18, 92, -18, 92, -18, 44, -26, 48, -34, 32], q[1]); })); L([200, 206, 440, 206], KAH, 7);
    [[250, 196, 30, PEM], [330, 192, 34, ACK], [395, 197, 28, TUR]].forEach(q => Y([q[0] - q[2], q[1] + 8, q[0] - q[2] * 0.7, q[1] - 14, q[0], q[1] - 20, q[0] + q[2] * 0.8, q[1] - 10, q[0] + q[2], q[1] + 8], q[3])); [[240, 300, 48, YES], [330, 292, 56, KIR], [400, 304, 44, MAV], [285, 320, 58, SAR], [365, 330, 60, MOR], [230, 338, 50, PEM], [310, 346, 46, ACK]].forEach(q => { Y([q[0] - q[2], q[1] + 14, q[0] - q[2] * 0.8, q[1] - 14, q[0] - q[2] * 0.1, q[1] - 26, q[0] + q[2] * 0.7, q[1] - 16, q[0] + q[2], q[1] + 12, q[0], q[1] + 18], q[3]); e([q[0] - q[2] * 0.4, q[1] - 8, q[0], q[1] + 2, q[0] + q[2] * 0.4, q[1] - 6], null, 1.8); });
    don(452, 332, 0.5, () => Y([-9, -30, 9, -30, 10, 2, 30, 10, 26, 22, -8, 18], '#fff')); don(262, 238, -0.5, () => { P([-14, -24, 14, -24, 16, 34, 3, 34, 0, -2, -3, 34, -16, 34], MAV); }); don(376, 246, 0.6, () => Y([-9, -26, 9, -26, 10, 2, 28, 10, 24, 20, -8, 16], TUR));
  });
  defter('ters giyilmiş tişört', 'f', function () {
    Cb(292, 300, 288, 352, 34, MAV); Cb(348, 300, 352, 352, 34, MAV); Cb(236, 210, 200, 286, 21, TEN); Cb(404, 210, 440, 286, 21, TEN); P([280, 146, 360, 146, 424, 186, 402, 236, 376, 220, 378, 318, 262, 318, 264, 220, 238, 236, 216, 186], ACK); [[264, 222, 264, 314], [376, 222, 376, 314], [222, 192, 246, 232], [418, 192, 394, 232]].forEach(q => { c.save(); c.setLineDash([7, 9]); L([q[0] + (q[0] < 320 ? 9 : -9), q[1], q[2] + (q[0] < 320 ? 9 : -9), q[3]], '#fff', 3); c.restore(); });
    R(302, 162, 38, 48, '#fff'); W('8-9', 308, 170, 9, null, 1.8); W('YAŞ', 306, 188, 9, null, 1.8); L([302, 166, 312, 158], null, 2); Q(320, 98, 48, 48, TEN); yuz(320, 94, 46, 'u'); Y([270, 96, 274, 58, 320, 38, 366, 58, 370, 96, 344, 68, 300, 70], SIY); e([400, 116, 430, 150, 356, 180], KIR, 3.6); L([372, 168, 354, 181, 374, 188], KIR, 3.6); W('ETİKET', 398, 84, 22, KIR, 3.4); W('?', 220, 70, 36, null, 4.4); W('?', 190, 112, 24, null, 3.6);
  });
  defter('hapşırma anı', 'k', function () {
    P([170, 352, 178, 290, 218, 262, 290, 262, 330, 290, 338, 352], KIR); don(254, 176, 0.1, () => { Q(0, 0, 80, 82, TEN); Y([-84, 6, -78, -56, -20, -98, 50, -82, 80, -36, 40, -52, -20, -48, -56, -8], KAH); L([8, -24, 24, -14, 8, -6], null, 3.4); L([64, -26, 48, -14, 64, -6], null, 3.4); Q(40, 8, 17, 14, '#f08a78'); Q(36, 46, 20, 23, '#8c2a30'); Q(-6, 24, 13, 9, PEM, 0); });
    for (let i = 0; i < 26; i++) { const a = ar(-0.42, 0.42), d = ar(40, 190); Q(312 + Math.cos(a) * d, 222 + Math.sin(a) * d, ar(2.5, 6), ar(2.5, 5), ACK, 1.6); } [-0.4, -0.13, 0.13, 0.4].forEach(a => L([322 + Math.cos(a) * 30, 222 + Math.sin(a) * 30, 322 + Math.cos(a) * 82, 222 + Math.sin(a) * 82], MAV, 3)); W('HAPŞU!', 368, 84, 40, KIR, 5); cck(500, 350, 74, PEM); cck(456, 350, 54, SAR); Y([330, 300, 372, 292, 384, 330, 344, 342], '#fff'); Q(338, 316, 14, 13, TEN);
  });
  defter('diş fırçalama', 't', function () {
    P([188, 352, 196, 306, 240, 280, 316, 280, 360, 306, 368, 352], MAV); Q(278, 180, 96, 96, TEN); Y([176, 178, 184, 112, 278, 70, 372, 112, 380, 178, 344, 124, 280, 116, 212, 124], SIY); [-1, 1].forEach(i => { Q(278 + i * 98, 186, 13, 19, TEN); Q(278 + i * 36, 164, 13, 15, '#fff'); N(278 + i * 36, 166, 6); }); Y([222, 212, 278, 206, 336, 212, 316, 252, 278, 262, 240, 252], '#fff'); e([224, 226, 278, 236, 334, 226]); [246, 262, 278, 294, 312].forEach(x => L([x, 211, x, 256], null, 1.6));
    don(330, 226, -0.12, () => { Cb(10, 8, 156, 8, 13, KIR); R(-42, -2, 56, 16, KIR); for (let i = 0; i < 7; i++) L([-38 + i * 8, -2, -38 + i * 8, -18], MAV, 4); }); Y([418, 208, 446, 204, 454, 232, 430, 244, 410, 232], TEN); Cb(438, 238, 424, 318, 27, MAV); Cb(424, 322, 350, 330, 29, MAV); [[232, 250, 13], [252, 262, 15], [276, 266, 13], [300, 258, 12], [216, 236, 9], [198, 268, 7], [330, 262, 8], [470, 120, 9], [448, 142, 6]].forEach(q => Q(q[0], q[1], q[2], q[2] * 0.92, '#fff', 1.8)); don(490, 66, 0.2, () => { P([-34, -14, 26, -14, 26, 14, -34, 18], '#fff'); R(26, -7, 13, 14, KIR); W('NANE', -29, -7, 12, YES, 2); }); W('2 DAKİKA', 412, 158, 17);
  });
  })();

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
