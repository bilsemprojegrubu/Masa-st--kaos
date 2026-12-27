/* Masaüstü Kaosu – VİDEO SAHNELERİ 7 (araçların anlatımı: js/video/motor.js) */
(function () {
  'use strict';
  const V = window.Oyun.Video, PI = Math.PI;

  /* ---------- BU DOSYANIN YARDIMCILARI ---------- */
  /* v.kisi gibi, ek olarak: o.sagD / o.solD elin gideceği sahne noktası [x, y].
     Dönen eklem yerleri kamera ya da grup içindeyken de aynı uzaydadır. */
  function kisi(v, kim, x, y, o) {
    o = Object.assign({}, o); const s = v.KIM[kim].boy * (o.b || 1), yon = o.yon === undefined ? 1 : o.yon, m = yon === 0 ? 1 : yon, e = o.egil || 0;
    const kal = o.otur ? (o.otur === true ? 46 : o.otur) : o.comel ? 40 : o.yerde ? 13 : o.yuru !== undefined ? 87 : 88;
    const git = (d, yan) => { const px = yon === 0 ? yan * 21 : yan * 2; return [(d[0] - x) / (m * s) - (px * Math.cos(e) + 51 * Math.sin(e)), -((d[1] - y) / s - (-kal - 51 * Math.cos(e) + px * Math.sin(e)))]; };
    if (o.sagD) o.sag = git(o.sagD, 1); if (o.solD) o.sol = git(o.solD, -1);
    const eski = v._taban; v._taban = v.c.getTransform().inverse(); const j = v.kisi(kim, x, y, o); v._taban = eski; return j;
  }
  const renkAra = (a, b, p) => 'rgb(' + a.map((q, i) => Math.round(q + (b[i] - q) * p)).join(',') + ')';
  function hilal(v, x, y, r, renk, aci) {
    v.grup(x, y, { aci: aci || 0, by: 0.7 }, (c) => { c.fillStyle = renk; c.beginPath(); c.arc(0, 0, r, 0.75, PI * 2 - 0.75); c.quadraticCurveTo(-r * 1.45, 0, r * Math.cos(0.75), r * Math.sin(0.75)); c.fill(); });
  }
  function corap(v, x, y, b, renk, serit, aci) {
    v.grup(x, y, { b: b, aci: aci || 0 }, () => { v.cizgi([-14, -12, 2, -5, 13, -12], v.koyu(renk, 0.15), 12); v.cizgi([-15, -13, 1, -6, 12, -13], renk, 10); v.cizgi([-15, -18, -18, -9], serit, 4); v.cizgi([-8, -15, -11, -6], serit, 3); });
  }
  function seker(v, x, y, r, isirik) {                                // pamuk şeker yumağı; ısırık sayısı kadar yeri eksik
    v.c.save(); if (isirik) { v.c.beginPath(); v.c.rect(x - 90, y - 90, 180, 180); for (let i = 0; i < isirik; i++) { const a = PI + [0.75, 1.45, 0.05][i]; v.c.moveTo(x + Math.cos(a) * r + 11, y + Math.sin(a) * r); v.c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 11, 0, 7); } v.c.clip('evenodd'); }
    for (let i = 0; i < 9; i++) v.daire(x + Math.cos(i * 0.7) * r * 0.55, y + Math.sin(i * 0.7) * r * 0.55, r * 0.52, i % 2 ? '#f7a8c8' : '#f9b9d3');
    v.daire(x, y, r * 0.7, '#fbc6dc'); for (let i = 0; i < 3; i++) v.egri([x - r * 0.6, y - r * 0.4 + i * r * 0.4, x, y - r * 0.6 + i * r * 0.4, x + r * 0.6, y - r * 0.3 + i * r * 0.4], 'rgba(255,255,255,0.5)', 2);
    v.c.restore();
  }
  /* Duvardaki gölge: Defne'nin iki kuyruklu karaltısı (a1, a2 kol açıları) */
  function golgeDefne(v, x, y, b, renk, a1, a2, egik) {
    v.grup(x, y, { b: b, aci: egik || 0 }, () => {
      v.cizgi([-12, -88, -14, -2], renk, 19); v.cizgi([12, -88, 14, -2], renk, 19); v.kutu(-26, -150, 52, 72, renk, 14); v.daire(0, -186, 37, renk);
      for (const q of [-1, 1]) v.egri([q * 32, -196, q * 58, -192, q * 52, -160], renk, 17);
      v.cizgi([22, -140, 22 + Math.cos(a1) * 60, -140 - Math.sin(a1) * 60], renk, 15); v.cizgi([-22, -140, -22 - Math.cos(a2) * 60, -140 - Math.sin(a2) * 60], renk, 15);
    });
  }

  /* ---------- FİLMLER ---------- */
  V.film('spor müsabakası', {
    sn: 13.5, kapak: 3.6, salla: 1.8, ortam: 'kalabalik',
    ses: [[1, 'adim'], [2, 'adim'], [3.1, 'bagir', 'ela'], [4.6, 'bagir', 'berke'], [5.7, 'hisirti'], [7.4, 'alkis', 2], [7.6, 'bagir', 'ela'], [10.2, 'konus', 'ben', 0.9], [11.6, 'gul', 'kerem']],
    ciz(v, t) {
      const cek = v.kare([[5.6, 0], [6.4, 1], [9, 1], [9.9, 0]]), bitti = t > 8, kw = 200 + 210 * Math.min(t, 7.2), s = bitti ? 1470 : kw - 230, cit = 1650;
      const sinif = ['berke', 'ela', 'abla', 'ben', 'kerem', 'ela', 'berke'], ustler = ['#e0703a', '#7b4fa0', '#3aa0a0', '#5fae5b', '#d8b13a', '#b34a6a', '#4a7ab5'], saclar = ['#7a4a25', '#241a1a', '#6a3f26', '#3a2a20', '#8a5a30', '#4a2d1e', '#2b2320'];
      v.gok('#6db7ea', '#e4f3fb', 230);
      v.kamera(320, 180, 1 + cek * 0.34, () => v.grup(320, 180, { aci: cek * -0.2 + cek * v.dalga(7, 0.05) }, (c) => {
        c.translate(-320 - cek * 760, -180 + v.dalga(9, 7) * cek);
        v.gok('#6db7ea', '#e4f3fb', 230); v.bulut(150, 50, 1); v.bulut(470, 74, 0.8); v.tepe(214, 40, '#9ccb86', 2);
        for (let i = 0; i < 9; i++) v.agac(((i * 130 - s * 0.35) % 1170 + 1170) % 1170 - 120, 222, 0.9, i % 2 ? '#5a9d4a' : '#4d9150');
        v.cimen(218);
        for (let i = Math.floor((s - 60) / 74); i * 74 < s + 700; i++) { const n = ((i % 7) + 7) % 7, zip = Math.abs(Math.sin(t * 5.5 + i * 1.7)) * 7; v.golge(i * 74 - s, 258, 24); kisi(v, sinif[n], i * 74 - s, 257 - zip, { yon: 0, b: 0.92, sag: [20 + v.dalga(7, 8, i), 46], sol: i % 3 ? [-20 + v.dalga(7, 8, i + 2), 46] : [-14, 12], yuz: i % 2 ? 'kahkaha' : 'gul', konus: i % 2 === 0, kiy: { ust: ustler[n], sac: saclar[n], gozluk: 0 } }); }
        v.cizgi([-60, 226, 700, 226], '#f2f2ea', 3); for (let i = Math.floor(s / 148) - 1; i * 148 < s + 700; i++) v.cizgi([i * 148 + 37 - s, 224, i * 148 + 37 - s, 262], '#d8d8d0', 5);
        v.kutu(-60, 262, 760, 160, '#c26a4b'); for (const y of [264, 296, 330]) v.kutu(-60, y, 760, 3, '#f0ddd2'); for (let i = 0; i < 9; i++) v.kutu(((i * 90 - s) % 810 + 810) % 810 - 80, 312, 30, 2, 'rgba(120,50,30,0.35)');
        const cx = cit - s; for (let i = 0; i < 12; i++) for (let k = 0; k < 2; k++) v.kutu(cx + k * 10 - i * 2, 264 + i * 8, 10, 8, (i + k) % 2 ? '#222' : '#fff');
        v.kutu(cx + 4, 130, 7, 134, '#e8e8e8'); v.kutu(cx - 30, 116, 74, 28, '#d8483a', 4); v.yazi('BİTİŞ', cx + 7, 131, 17, '#fff');
        const gomlek = (r) => ({ ust: r, alt: '#2f3a52' });
        if (!bitti) {
          const ara = v.kare([[0, 120], [3.5, 84], [6, 40]]); v.golge(kw + ara - s, 300, 34); kisi(v, 'berke', kw + ara - s, 298, { b: 1.05, yuru: t * 11, kos: 1, yuz: t > 4 ? 'sas' : 'ciddi', kiy: { ust: '#3c6fb0', sacT: 'kahkul', sac: '#2b1d14', alt: '#e8e8e8' } });
          v.golge(kw - s, 332, 36); kisi(v, 'kerem', kw - s, 330, { b: 1.12, yuru: t * 12.5, kos: 1, yuz: t > 3.5 ? 'ciddi' : 'normal', kiy: gomlek('#f2b632') });
        } else {
          v.golge(340, 330, 40); kisi(v, 'hoca', 500, 312, { yon: -1, sag: [34, -6 + v.dalga(12, 5)], sol: [36, 2 - v.dalga(12, 5)], yuz: 'gul' });
          kisi(v, 'berke', 210, 322 - Math.abs(v.dalga(6, 12)), { yon: 1, sag: [24, 48], sol: [-10, 50], yuz: 'kahkaha' });
          kisi(v, 'kerem', 340, 330, { yon: 0, b: 1.12, yuz: 'kahkaha', sag: t > 11.2 ? [-6, -18 + v.ara(11.2, 11.8) * 40] : [30, 44], sol: [-26, 40 - v.ara(11, 11.6) * 80], kiy: gomlek('#f2b632'), on: (c2, j) => { const e = t > 11.2 ? j.sag : [0, -96]; v.cizgi([-13, -142, e[0], e[1]], '#d8483a', 4); v.cizgi([13, -142, e[0], e[1]], '#d8483a', 4); v.daire(e[0], e[1] + 7, 11, '#e9b52f'); v.daire(e[0], e[1] + 7, 7, '#f7d873'); } });
        }
        v.grup(760, 0, {}, () => { v.kutu(-60, -60, 780, 480, '#a9d8f2'); v.bulut(240, 40, 1.4); v.tepe(270, 40, '#8fc279', 4); v.cimen(290); v.agac(40, 330, 2.1, '#4d9150'); v.agac(560, 330, 2.3, '#4d9150'); v.agac(300, 345, 2.5, '#5fa552'); for (let i = 0; i < 8; i++) { const p = (t * 0.3 + v.rs(i)) % 1; v.elips(140 + v.rs(i + 4) * 380 + v.dalga(3, 14, i), 110 + p * 220, 6, 3, '#7fbf5a', t * 2 + i); } v.kus(230 + (t - 6.4) * 60, 90 - (t - 6.4) * 12, { uc: 1, b: 1.3 }); });
      }));
      // yanımdaki Ela: önce zıplıyor, sonra koluma asılıyor
      const gel = v.ara(1.6, 2.4); if (gel > 0 && cek < 1 && t < 8) kisi(v, 'ela', 86 - cek * 190, 480 + (1 - gel) * 240 - Math.abs(v.dalga(6, 14)) * (1 - cek), { yon: 0, b: 1.55, yuz: 'kahkaha', konus: true, sag: [30 + v.ara(5, 5.6) * 30, 40 - v.ara(5, 5.6) * 70], sol: [-20, 46] });
      if (t > 5.4 && t < 9.6) { const g = v.ara(5.4, 5.8) * (1 - v.ara(9, 9.6)), y = 372 - g * 84 + v.dalga(10, 7); v.cizgi([-40, 400, 90 + g * 30, y + 26], '#b34a6a', 46); v.cizgi([110 + g * 30, y + 20, 160 + g * 40, y + 6], '#dba57e', 32); v.daire(174 + g * 40, y, 22, '#dba57e'); v.cizgi([640, 440, 230 + g * 40, y + 4], '#3f8f6b', 44); for (let i = 0; i < 4; i++) v.cizgi([176 + g * 40 + i * 13, y - 22, 184 + g * 40 + i * 13, y + 12], '#dba57e', 12); }
      v.soz(2.6, 5.2, 'Kerem! Kerem!'); v.soz(6.5, 8.2, 'Kolumu bırak, çekemiyorum!'); v.soz(10, 11.5, 'Kazandın mı? Göremedim ki.');
    },
  });

  V.film('yeni video 7', {
    sn: 15.5, kapak: 7, salla: 0.6, ortam: 'gece',
    ses: [[1.2, 'hisirti'], [3.1, 'bagir', 'defne'], [6.9, 'gul', 'defne'], [9, 'pop'], [9.6, 'konus', 'defne', 1.2], [11.4, 'pop'], [13, 'gul', 'defne']],
    ciz(v, t) {
      const mum = v.ara(1.3, 2.2), lamba = v.ara(9, 9.3) * (1 - v.ara(11.4, 11.7)), gol = mum * (1 - lamba), oyun = t > 11.7;
      v.oda({ duvar: '#cdb592', zemin: '#8d6a4a', pencere: 60, gece: true, perde: '#8a6f9a' });
      v.kutu(226, 166, 14, 20, '#f2efe6', 3); v.kutu(230, 170 + (lamba > 0.5 ? 0 : 6), 6, 7, '#bdb6a6', 1);
      v.cizgi([330, -20, 330, 26], '#5a4a40', 3); v.sekil([306, 46, 318, 24, 342, 24, 354, 46], '#d98f6b'); v.daire(330, 47, 8, lamba > 0.3 ? '#fff3c4' : '#8f8878');
      // kol açıları: Defne ne yaparsa gölge de onu yapar
      const a1 = oyun ? 0.3 + v.dalga(4.4, 0.5) : v.kare([[4.6, -1.2], [5.6, 0.6], [6.6, 0.6], [7.2, -0.1], [7.8, 0.7]]), a2 = oyun ? 0.3 - v.dalga(4.4, 0.5) : v.kare([[6.2, -1.2], [6.9, 0.6], [7.4, -0.1], [8, 0.7]]);
      const zip = oyun && t < 14 ? Math.abs(v.dalga(4.4, 9)) : 0, egik = oyun ? v.dalga(2.2, 0.1) : 0, nef = 1 + v.dalga(5, 0.012);
      if (gol > 0.02) golgeDefne(v, 450 + v.dalga(3.3, 2), 282 - zip * 1.6, (0.5 + mum * 0.58) * nef, renkAra([205, 181, 146], [52, 40, 48], gol), a1, a2, egik);
      const an = v.ara(9.9, 11), don = v.ara(11.9, 12.8); kisi(v, 'anne', 70 + an * 112 - don * 100, 300, { yon: t > 11.9 ? -1 : 1, yuru: t > 9.9 && t < 11 || t > 11.9 && t < 12.8 ? t * 8 : undefined, sagD: t < 2.4 ? [128, 236] : t > 10.9 && t < 11.8 ? [231, 178] : null, yuz: t > 3 && t < 4.6 ? 'sas' : 'gul' });
      v.masa(140, 330, 100, 62, '#8a5f3c'); v.elips(140, 262, 16, 4, '#d8d2c4'); v.kutu(135, 236, 10, 26, '#f4ecd8', 2);
      const kork = t > 2.7 && t < 4.7, geri = v.kare([[2.8, 0], [3.3, -22], [5, -22], [7.4, 0]]);
      kisi(v, 'defne', 292 + geri, 322 - zip, { b: 1.1, yon: t < 5 ? (t < 2.5 ? 0 : 1) : 0, don: egik, yuz: kork ? 'kork' : t < 2.5 ? 'normal' : t < 6.6 ? 'sas' : 'kahkaha', konus: t > 3 && t < 3.8 || t > 7 && t < 8.4 || t > 9.5 && t < 11, sag: t < 4.6 && kork ? [16, 10] : t > 9.3 && t < 11.4 ? [34, 44] : [Math.cos(a1) * 56, Math.sin(a1) * 56], sol: kork ? [12, 12] : t > 9.3 && t < 11.4 ? [-14, -46] : [-Math.cos(a2) * 56, Math.sin(a2) * 56] });
      v.kutu(-80, -80, 820, 520, 'rgba(9,10,32,' + (0.8 - mum * 0.4) * (1 - lamba) + ')');
      if (t > 0.7 && t < 1.9) { v.isik(134, 232, 60, '255,190,90', 0.6); v.elips(134, 230, 3, 6, '#ffd257'); }
      if (mum > 0) { v.isik(140, 228, 330, '255,176,84', 0.42 * mum * (1 - lamba * 0.8)); v.isik(450, 170, 220, '255,176,84', 0.1 * gol); v.elips(140 + v.dalga(6, 1), 228, 4 * mum, 9 * mum, '#ffc23d'); v.elips(140, 231, 2 * mum, 4 * mum, '#fff2b8'); }
      if (lamba > 0) v.isik(330, 50, 300, '255,240,190', 0.3 * lamba);
      v.soz(3, 4.4, 'Orada biri var!'); v.soz(6.9, 8.5, 'Aa, benmişim.'); v.soz(9.5, 11.2, 'Işığı kapatın, oynuyoruz!');
    },
  });

  V.film('pamuk şeker', {
    sn: 14.5, kapak: 3.2, ortam: 'kalabalik',
    ses: [[0.6, 'nota', 72, 0.3], [1.1, 'nota', 76, 0.3], [1.6, 'nota', 79, 0.5], [5.8, 'ruzgar'], [6.6, 'ruzgar'], [7.9, 'konus', 'abla', 0.6], [11.4, 'konus', 'defne', 0.9], [13, 'gul', 'abla']],
    ciz(v, t) {
      v.gece(238, '#4a4460'); const ox = 470, oy = 134, R = 104;
      v.isik(ox, oy, 190, '255,190,120', 0.28); v.cizgi([ox - 58, 246, ox, oy, ox + 58, 246], '#7c86a8', 8);
      v.c.strokeStyle = '#c9d2ea'; v.c.lineWidth = 4; v.c.beginPath(); v.c.arc(ox, oy, R, 0, 7); v.c.stroke(); v.c.lineWidth = 2; v.c.beginPath(); v.c.arc(ox, oy, R * 0.6, 0, 7); v.c.stroke();
      for (let i = 0; i < 10; i++) { const a = t * 0.35 + i * PI / 5, x = ox + Math.cos(a) * R, y = oy + Math.sin(a) * R; v.cizgi([ox, oy, x, y], '#aab4d2', 2); v.daire(ox + Math.cos(a + 0.3) * R, oy + Math.sin(a + 0.3) * R, 3, '#ffe39a'); v.cizgi([x, y, x, y + 8], '#aab4d2', 2); v.kutu(x - 12, y + 8, 24, 17, ['#e2574c', '#f2b632', '#4a9fd0', '#5fae5b', '#b06ac0'][i % 5], 6); v.kutu(x - 8, y + 11, 16, 7, '#fff0c4', 2); } v.daire(ox, oy, 9, '#f2b632');
      for (let k = 0; k < 2; k++) { const x = 6 + k * 130; v.kutu(x, 176, 108, 74, k ? '#5a7a9a' : '#a5566a'); v.kutu(x + 12, 190, 84, 32, '#ffe0a0', 3); for (let i = 0; i < 6; i++) { v.kutu(x - 6 + i * 20, 156, 20, 22, i % 2 ? '#fff4e4' : '#e2574c'); v.daire(x + 4 + i * 20, 178, 10, i % 2 ? '#fff4e4' : '#e2574c'); } v.isik(x + 54, 205, 90, '255,210,130', 0.3); }
      v.cizgi([300, 48, 300, 252], '#6a7294', 5); v.egri([-20, 40, 120, 96, 300, 52], '#58618a', 2); for (let i = 0; i < 9; i++) v.daire(4 + i * 32, 52 + Math.sin(i / 8 * PI) * 22, 4.4, ['#ffd257', '#ff9c8a', '#9ad7ff'][i % 3]);
      const esinti = v.ara(5.7, 6.4) * (1 - v.ara(8, 8.8)), ye = v.ara(1.5, 1.9) - v.ara(2.2, 2.6) + v.ara(3.1, 3.5) - v.ara(3.8, 4.2) + v.ara(4.6, 5) - v.ara(5.2, 5.6), isirik = (t > 2) + (t > 3.6) + (t > 5.1), boy = 34 - v.ara(6.1, 7.4) * 12, sap = 42 - v.ara(6.1, 7.4) * 11, abX = 404 + 150 * (1 - v.ara(0, 1.6));
      const comel = v.ara(9.6, 10.3), gel = v.ara(10, 11), kop = v.ara(11.3, 12.2), dx = 230 + gel * 98, ind = v.ara(10.5, 11.2);
      v.golge(abX, 330, 40); v.golge(dx, 334, 30);
      const ab = kisi(v, 'abla', abX, 330, { yon: -1, yuru: t < 1.6 ? -abX * 0.11 : undefined, comel: comel > 0.5, ayS: comel < 0.5 ? undefined : [15, 0], egil: comel < 0.5 ? comel * 0.6 : 0.1, bas: esinti * -0.12 + (t > 7.8 && t < 9.4 ? v.dalga(5, 0.08) : 0), yuz: t < 6.2 ? 'gul' : t < 7.6 ? 'sas' : t < 12.4 ? 'uzgun' : 'kahkaha', konus: t > 7.8 && t < 9, sag: t > 7.4 && t < 9.4 ? [16, 40 + v.dalga(6, 4)] : [8, -50], sol: esinti > 0.3 && t < 7.4 ? [26, 24] : [-4, -54] });
      const elX = dx + 53 - ye * 12 - ind * 30 + (t < 1.4 ? v.dalga(7, 4) : 0), elY = 262 - ye * 5 + ind * 60, sx = elX + 1, sy = elY - sap, yap = [[-27, -5], [-8, -25], [8, -24], [16, -8], [2, -12]];
      // rüzgârda kopan parçalar ablanın saçına yapışır, sonra Defne birini geri alır
      const agz = [dx + 12, 226];
      let al = null;
      const parca = (on) => { for (let i = 0; i < (on ? 1 : 5); i++) { const p = v.ara(6 + i * 0.13, 7 + i * 0.13); if (p <= 0) continue; let x = v.karis(sx + 16, ab.bas[0] + yap[i][0], p), y = v.karis(sy - 6, ab.bas[1] + yap[i][1], p) - Math.sin(p * PI) * 26; if (i === 0) { const q = v.ara(11.8, 12.6); al = [x, y]; if (t > 12.7 || t > 11.3 && !on) continue; x = v.karis(x, agz[0] + 10, q); y = v.karis(y, agz[1], q); al = [x, y]; } v.daire(x - 4, y + 2, 7, '#f7a8c8'); v.daire(x + 4, y - 1, 7.5, '#f9b9d3'); v.daire(x, y - 4, 5, '#fcd3e4'); } };
      parca();
      const d = kisi(v, 'defne', dx, 334, { b: 1.1, yon: 1, yuru: t > 10 && t < 11 ? t * 9 : undefined, bas: ye * 0.22, bakX: ye < 0.3 && t > 2.6 && t < 5.6 ? 1.4 : 0, yuz: t > 6 && t < 7.8 ? 'sas' : ye > 0.5 || t > 12.6 ? 'kahkaha' : 'gul', konus: t > 2.3 && t < 3 || t > 3.9 && t < 4.5 || t > 5.2 && t < 5.7 || t > 11.2 && t < 12 || t > 12.7 && t < 13.8, solD: [elX, elY], sagD: kop > 0 && t < 13 && al ? al : null, egil: 0 });
      v.cizgi([d.solEl[0], d.solEl[1] + 14, d.solEl[0] + 1, d.solEl[1] - 18], '#f4ead6', 4); seker(v, d.solEl[0] + 1, d.solEl[1] - sap, boy, isirik); v.daire(d.solEl[0], d.solEl[1], 5.4, '#f0c3a0'); if (t > 11.3 && t < 12.7) { parca(true); v.daire(d.sagEl[0], d.sagEl[1], 5.4, '#f0c3a0'); }
      if (esinti > 0) for (let i = 0; i < 9; i++) { const p = (t * 0.9 + v.rs(i)) % 1, x = -80 + p * 780, y = 90 + v.rs(i + 7) * 200; v.egri([x, y, x + 40, y - 8, x + 74, y, x + 96, y - 5], 'rgba(255,255,255,' + 0.4 * esinti + ')', 2.4); }
      v.soz(7.8, 9.3, 'Saçım!'); v.soz(11.2, 12.7, 'Dur, onu da yerim.');
    },
  });

  /* Tutulma gözlüğü: baş uzayında karton gözlük */
  const tutGoz = (v) => { v.kutu(-24, -8, 24, 5, '#d8703a', 2); v.kutu(-8, -10, 34, 17, '#e88a3c', 4); v.kutu(-4, -7, 12, 11, '#17151a', 2); v.kutu(11, -7, 12, 11, '#17151a', 2); };
  V.film('güneş tutulması', {
    sn: 15, kapak: 7.2, ortam: 'bahce',
    ses: [[1.4, 'konus', 'hoca', 0.8], [3.4, 'hisirti'], [6, 'konus', 'ela', 1], [7.6, 'gul', 'berke'], [10.6, 'konus', 'ela', 1], [12.6, 'ruzgar']],
    ciz(v, t) {
      if (t < 5.2) {
        v.gok('#4f86b8', '#c4d6dc', 230); v.isik(560, 40, 190, '255,240,200', 0.75); v.daire(560, 40, 17, '#fff8dc'); v.bulut(130, 60, 0.9, 'rgba(240,244,248,0.7)');
        v.kutu(-20, 96, 250, 138, '#d9a06a'); v.kutu(-20, 88, 256, 12, '#a86a4a'); for (let i = 0; i < 8; i++) v.kutu(4 + (i % 4) * 56, 112 + (i > 3 ? 56 : 0), 34, 34, '#5f7f95', 2);
        v.agac(610, 250, 1.3); v.cimen(232, '#84b562', '#558f42');
        for (let i = 0; i < 11; i++) kisi(v, ['ela', 'berke', 'kerem', 'ben', 'abla'][i % 5], 24 + i * 58, 262 + (i % 2) * 6, { b: 0.72, bas: -0.28, yuz: 'gul', sag: i % 3 === 1 ? [26, 40] : undefined, kiy: { gozluk: 0, ust: ['#4a7ab5', '#c86a5a', '#d8b13a', '#5fae5b', '#8a5aa8', '#3aa0a0'][i % 6] }, kafaUstu: i % 3 === 1 ? () => tutGoz(v) : undefined });
        const ver = v.ara(3, 3.6), tak = v.ara(3.8, 4.4), kacak = v.ara(0.7, 1.2) * (1 - v.ara(2.2, 2.7)), kapat = v.ara(1.1, 1.5) * (1 - v.ara(2.5, 3));
        v.golge(170, 322, 32); v.golge(290, 324, 32); v.golge(400, 316, 34); v.golge(520, 322, 30);
        kisi(v, 'hoca', 400, 314, { yon: -1, egil: kapat * 0.14, sagD: kapat > 0.05 ? [v.karis(372, 326, kapat), v.karis(250, 197, kapat)] : null, konus: t > 1.4 && t < 2.6, yuz: t > 1 && t < 2.8 ? 'ciddi' : 'gul' });
        kisi(v, 'berke', 290, 324, { yon: 1, b: 1.03, bas: -0.3 * kacak - 0.3 * tak, yuz: kapat > 0.4 ? 'sas' : 'gul', solD: ver > 0 && tak < 1 ? [v.karis(236, 300, tak), v.karis(236, 200, tak)] : null, kafaUstu: tak > 0.9 ? () => tutGoz(v) : undefined });
        if (kapat > 0.5) { v.elips(v.karis(372, 322, kapat), v.karis(250, 196, kapat), 10, 12, '#e2ae88'); v.cizgi([334, 199, 350, 208], '#e2ae88', 9); }
        kisi(v, 'ela', 170, 322, { yon: 1, b: 1.03, bas: -0.3 * (1 - v.ara(2.6, 3)), yuz: 'gul', sagD: ver > 0 && t < 4 ? [v.karis(196, 226, ver), v.karis(208, 236, ver)] : t < 2.8 ? [198, 200] : null, kafaUstu: t < 3 ? () => tutGoz(v) : undefined });
        if (t >= 3 && tak <= 0.9) v.grup(v.karis(v.karis(196, 230, ver), 296, tak), v.karis(v.karis(202, 232, ver), 196, tak), { b: 1 }, () => tutGoz(v));
        kisi(v, 'kerem', 520, 322, { yon: 1, b: 1.05, bas: -0.12, sag: [10, -50], yuz: 'gul' });
        v.kutu(-80, -80, 820, 520, 'rgba(30,34,70,0.16)');
      } else if (t < 9.2) {                                            // gözlüğün içinden
        v.kutu(-80, -80, 820, 520, '#0d0a0a'); const z = 1 + v.ara(5.2, 7) * 0.25, gx = 320 + v.dalga(1.1, 7), gy = 170 + v.dalga(1.4, 5);
        v.grup(gx, gy, { b: z }, (c) => { v.isik(0, 0, 150, '255,140,40', 0.45); v.daire(0, 0, 78, '#f39a2e'); v.daire(-4, -3, 68, '#f8ae45'); for (let i = 0; i < 9; i++) v.elips(-56 + v.rs(i) * 70, -44 + v.rs(i + 9) * 92, 4 + v.rs(i + 3) * 3, 3.5, '#c96f1c'); const ay = v.kare([[5.2, 74], [9.2, 58]]); for (let i = 0; i < 6; i++) { const a = PI * 0.72 + i * 0.2 + 0.05; v.daire(ay + Math.cos(a) * 62, -28 - Math.sin(a - PI) * -62 + 2, 13, '#0d0a0a'); } v.daire(ay, -28, 68, '#0d0a0a'); });
        const g = v.ara(5.2, 5.8); v.c.fillStyle = '#e07f36'; v.c.beginPath(); v.c.rect(-80, -80, 820, 520); v.c.roundRect(320 - 270 * g - 20, 180 - 140 * g - 10, 540 * g + 40, 280 * g + 20, 40); v.c.fill('evenodd'); v.c.strokeStyle = '#b8602a'; v.c.lineWidth = 6; v.c.beginPath(); v.c.roundRect(30, 30, 580, 300, 40); v.c.stroke();
      } else {
        v.gok('#5d93bd', '#cfe0e0', 200); v.tepe(190, 40, '#8dbb7a', 2); v.cimen(186, '#86b565', '#5b9447'); v.elips(330, 300, 320, 74, 'rgba(24,60,40,0.42)');
        for (let i = 0; i < 84; i++) { const a = v.rs(i) * 6.28, r = Math.sqrt(v.rs(i + 100)), x = 330 + Math.cos(a) * r * 300, y = 302 + Math.sin(a) * r * 60; hilal(v, x + v.dalga(1.5, 4, i % 5), y + v.dalga(1.1, 1.5, i % 4), 8.5 + (y - 240) * 0.06, 'rgba(255,240,176,' + (0.62 + v.dalga(1.6, 0.25, i)) + ')', -0.5); }
        v.sekil([296, 268, 308, -40, 366, -40, 384, 268, 340, 276], '#75543a'); v.cizgi([324, 20, 322, 240], '#64462f', 3); for (let i = 0; i < 15; i++) v.daire(-30 + i * 50 + v.dalga(1.2, 3, i), -6 + v.rs(i) * 32, 44, i % 2 ? '#4d9150' : '#417f46');
        const e1 = v.ara(9.6, 10.4), al = v.ara(11.3, 11.8), kag = v.ara(11.9, 12.6), hx = v.kare([[9.6, 566], [11.3, 338], [12.6, 338], [13.4, 384]]), kx = t < 11.3 ? hx - 62 : v.karis(276, 264, kag) + kag * v.dalga(1.9, 7), ky = v.karis(236, 288, kag);
        kisi(v, 'hoca', hx, 296, { yon: -1, yuru: t > 9.6 && t < 11.3 || t > 12.6 && t < 13.4 ? -hx * 0.11 : undefined, sagD: kag < 0.1 ? [kx + 30, ky + 2] : null, sag: kag < 0.1 ? undefined : [10, -46], bas: 0.12, yuz: 'gul' });
        const kagit = () => v.grup(kx, ky, { aci: -0.12 }, () => { v.sekil([-34, -14, 32, -14, 42, 16, -36, 16], '#fbfaf4'); for (let i = 0; i < 6; i++) if (kag > 0.6) hilal(v, -20 + (i % 3) * 21 + v.dalga(1.5, 3, i), -5 + Math.floor(i / 3) * 13, 6.5, '#f0c04a', -0.5); }); if (t < 11.3) kagit();
        kisi(v, 'berke', 480, 322, { yon: -1, comel: 1, egil: 0.3, bas: 0.2, yuz: 'gul', sagD: [430 - v.dalga(2, 8) * 1, 304], konus: t > 13 && t < 14 });
        kisi(v, 'ela', 190, 326, { yon: 1, comel: t > 9.7, egil: 0.25 - al * 0.15, bas: 0.2 - al * 0.3 + kag * 0.25, yuz: t < 11 ? 'sas' : 'kahkaha', konus: t > 10.5 && t < 11.6, sagD: al > 0 ? [v.karis(246, kx - 32, al), v.karis(292, ky + 2, al)] : [v.karis(220, 246, e1), 292], solD: kag > 0 ? [kx - 36, ky + 6] : null });
        if (t >= 11.3) kagit();
      }
      v.soz(1.3, 2.9, 'Gözlüksüz yok, sırayla.'); v.soz(6, 8.6, 'Isırılmış kurabiye gibi.'); v.soz(10.5, 12.5, 'Yere bak, hilal dolu!');
    },
  });

  V.film('çorap bulma', {
    sn: 14, kapak: 11.6, ortam: 'oda',
    ses: [[0.8, 'konus', 'ben', 0.8], [3.2, 'gicir'], [4.2, 'gicir'], [5.3, 'hisirti'], [8.2, 'hisirti'], [10, 'miyav'], [11.4, 'konus', 'ben', 0.9]],
    ciz(v, t) {
      const kx = v.kare([[3, 440], [3.9, 372], [4.2, 372], [5.2, 284]]), yak = v.ara(8, 10);
      v.kamera(320 + yak * 80, 180 + yak * 50, 1 + yak * 0.35, () => {
        v.oda({ duvar: '#dfe3d3', pencere: 60, perde: '#7a9ab5' }); v.kutu(300, 60, 78, 58, '#a8764a', 3); v.kutu(306, 66, 66, 46, '#cfe4ee'); v.tepe && v.sekil([306, 112, 330, 84, 346, 100, 358, 90, 372, 112], '#7fae86');
        // koltuğun arkasında bekleyenler
        v.elips(450, 280, 84, 9, 'rgba(120,110,100,0.35)'); for (let i = 0; i < 11; i++) v.elips(378 + v.rs(i) * 150, 274 + v.rs(i + 20) * 14, 7 + v.rs(i + 5) * 6, 4, 'rgba(150,145,138,0.65)');
        corap(v, 418, 286, 1.2, '#d8483a', '#fff', 0.2); corap(v, 534, 286, 1.2, '#4a7ab5', '#f2d04a', -0.3); corap(v, 474, 296, 1.25, '#5fae5b', '#fff', 0.1);
        if (t >= 1.8) { const q = v.sinir((t - 1.8) / 0.45, 0, 1); corap(v, 274 - q * 10, v.karis(236, 330, q * q), 1, '#5fae5b', '#fff', -1.2 + q * 1.3); } v.kutu(kx - 90, 272, 180, 17, '#4a3328'); v.koltuk(kx, 290, 190, '#b5806a'); if (t > 3 && t < 5.4) for (let i = 0; i < 6; i++) { const p = (t * 1.3 + i / 6) % 1; v.daire(kx + 100 + p * 40, 280 - p * 34 * v.rs(i), 5 + p * 9, 'rgba(170,163,152,' + 0.5 * (1 - p) + ')'); }
        const bx = v.kare([[1.8, 236], [2.6, 304], [3, 304], [3.9, 236], [4.2, 236], [5.2, 148], [5.8, 148], [7.5, 418]]), cek = t > 2.6 && t < 5.5, yer = t > 7.7, uz = v.ara(8.1, 8.9), kac = v.ara(9.7, 10.1) * (1 - v.ara(12, 12.4)), as = v.ara(12, 12.4), cekis = t > 12.4 ? Math.max(0, v.dalga(6.5)) : 0, ucx = 448 - cekis * 9;
        const yuru = t > 1.8 && t < 2.6 || t > 5.8 && t < 7.5 ? t * 8 : t > 3 && t < 3.9 || t > 4.2 && t < 5.2 ? -t * 6 : undefined, by = 318;
        kisi(v, 'ben', bx, by, { b: 1.04, yon: t < 1.7 ? 0 : 1, comel: yer, yuru: yuru, egil: cek ? -0.12 : yer ? 0.42 - kac * 0.25 - cekis * 0.12 : 0, bas: yer ? 0.1 - kac * 0.2 : 0, yuz: t < 5 ? (cek ? 'ciddi' : 'normal') : t < 9.6 ? 'gul' : t < 11 ? 'sas' : 'uzgun', konus: t > 0.7 && t < 1.7 || t > 11.3 && t < 12.4, bakX: t > 12.4 ? -1 : 0,
          sagD: cek ? [kx - 104, 226] : as > 0 ? [v.karis(440, ucx, as), v.karis(264, 297, as)] : yer ? [v.karis(446, 466 - kac * 26, uz), v.karis(260, 288 - kac * 24, uz)] : t < 1.7 ? [bx + 34, 214] : null, solD: cek ? [kx - 102, 244] : null, kiy: { ayakkabi: '#e8b43a' } });
        if (t < 1.8) corap(v, bx + 38, 236, 1, '#5fae5b', '#fff', -1.2);
        const ky = v.kare([[8.4, 690], [9.7, 486]]); if (t > 8.4) { if (t < 9.7) v.kedi(ky, 306, { hal: 'yuru', yon: -1, yuru: t * 11 }); else { v.kedi(482, 304, { hal: 'otur', b: 1.12, yon: -1, basY: v.ara(9.7, 10) * 3, miyav: t > 10 && t < 10.5, bakX: t > 11.4 ? (v.dalga(1.8) > 0 ? -1.4 : 1) : 0 }); v.cizgi([464, 303, ucx, 298], '#5fae5b', 9); v.cizgi([ucx + 5, 303, ucx + 7, 295], '#fff', 3); if (as > 0.8) v.daire(ucx - 2, 297, 6, '#f0c3a0'); } }
      });
      v.soz(0.7, 2.2, 'Bunun teki nerede?'); v.soz(11.3, 13, 'Pamuk, kalkar mısın?');
    },
  });

  const misir = (v, x, y, b) => { v.daire(x - 4 * b, y + 1, 4.4 * b, '#f3e2b4'); v.daire(x + 4 * b, y + 1, 4.6 * b, '#fbf1d2'); v.daire(x, y - 4 * b, 5 * b, '#fffaf0'); v.daire(x, y + 1, 2 * b, '#d9a43c'); };
  V.film('mısır patlatma', {
    sn: 15, kapak: 8.4, ortam: 'oda',
    ses: [[0.7, 'konus', 'anne', 1.2], [4.6, 'pop'], [5.3, 'pop'], [7, 'pop'], [7.5, 'pop'], [8, 'pop'], [8.6, 'pop'], [10.4, 'hisirti'], [13, 'konus', 'ben', 0.7]],
    ciz(v, t) {
      v.mutfak(); v.kutu(112, 170, 118, 8, '#3a3c44', 2); v.kutu(118, 190, 106, 72, '#d5d8dc', 4); v.kutu(128, 208, 86, 44, '#4a4e58', 4); for (let i = 0; i < 4; i++) v.daire(134 + i * 25, 199, 4, '#4a4e58');
      const ac = v.ara(6.2, 6.8) * (1 - v.ara(9.3, 9.6)), tit = t > 4.4 && t < 9.6 ? v.dalga(18, 1.3) : 0, px = 170;
      if (t < 9.8) for (let i = 0; i < 5; i++) v.elips(px - 20 + i * 10, 169, 3, 5 + v.dalga(9, 1.4, i), '#5aa6e8');
      const kap = () => { v.cizgi([px - 38, 148, px + 38, 148], '#8a2f2a', 7); v.kutu(px - 31 + tit * 0.4, 138, 62, 30, '#c9463c', 6); v.kutu(px - 31 + tit * 0.4, 138, 62, 6, '#a8372f', 3); }; kap();
      const kx = px + tit, ky = 137 - ac * 9 - Math.abs(tit) * 0.6; v.grup(kx - 30, ky, { aci: -ac * 0.3 }, () => { v.elips(30, 0, 34, 7, '#dfe4ea'); v.elips(30, -2, 26, 5, '#f2f5f8'); v.kutu(25, -13, 10, 8, '#33363d', 3); });
      const uc = (i, on) => {                                         // fışkıran taneler: hepsi yere iner
        const a = 6.7 + v.rs(i) * 2.5, p = (t - a) / (0.75 + v.rs(i + 60) * 0.35), hx = 20 + v.rs(i + 20) * 560, hy = 286 + v.rs(i + 40) * 52; if (p < 0 || (hy > 318) !== on) return; const q = Math.min(1, p);
        misir(v, v.karis(px + 24, hx, q), v.karis(130, hy, q * q) - Math.sin(q * PI) * 74, 1.15);
      };
      const an = v.kare([[2.6, 0], [4.2, 1], [11.6, 1], [12.8, 0.32]]);
      for (let i = 0; i < 60; i++) uc(i, false);
      if (an < 0.99) kisi(v, 'anne', 380 + an * 330, 300, { yon: t > 2.6 && t < 5 ? 1 : -1, yuru: t > 2.6 && t < 4.2 || t > 11.6 && t < 12.8 ? t * 8 : undefined, sag: t < 2.5 ? [40, 16 + v.dalga(7, 6)] : t > 12.8 ? [6, -26] : undefined, sol: t > 12.8 ? [12, -30] : undefined, konus: t > 0.7 && t < 2.3, yuz: t < 5 ? 'gul' : 'ciddi', bas: t > 12.8 ? 0.12 : 0 });
      const yer = t > 10.2, bak = t > 5 && t < 6, bx = v.kare([[9.6, 214], [10.2, 272]]);
      // yerden toplama: her turda bir tane kâseye gider
      const tur = Math.floor((t - 10.4) / 0.9), f = t > 10.4 ? ((t - 10.4) % 0.9) / 0.9 : 0, hed = [318 + (tur * 7) % 22, 311], el = yer ? (f < 0.5 ? [v.karis(352, hed[0], v.yum(f * 2)), v.karis(290, hed[1], v.yum(f * 2))] : [v.karis(hed[0], 352, v.yum(f * 2 - 1)), v.karis(hed[1], 290, v.yum(f * 2 - 1))]) : null;
      const tane = (c) => { if (t > 7.6) { misir({ daire: v.daire }, -6, -27, 1.1); misir({ daire: v.daire }, 9, -26, 1); } };
      if (yer) { v.elips(362, 318, 30, 6, 'rgba(20,20,40,0.18)'); v.elips(362, 298, 30, 8, '#3f7fb0'); for (let i = 0; i < 4 + Math.min(4, tur); i++) misir(v, 344 + i * 5, 297 - (i % 3) * 3, 1); v.egri([332, 298, 340, 322, 362, 322, 384, 322, 392, 298], '#5a9fd0', 0, true); }
      kisi(v, 'ben', bx, yer ? 324 : 296, { b: 1.15, yon: yer ? 1 : bak ? 0 : -1, comel: yer, egil: yer ? 0.6 : t > 5.8 && t < 9.6 ? 0.1 : 0, sagD: yer ? el : t > 6 && t < 9.7 ? [kx - 30 + 30 * Math.cos(ac * 0.3) + 2, ky - 8 - ac * 10] : null, solD: yer ? [bx + 40, 306] : null, sag: t > 2.6 && t < 6 ? [6, -54] : undefined, bas: t > 7 && t < 9.4 ? -0.15 : yer ? 0.1 : 0, bakX: bak ? v.dalga(6, 1.6) : 0, yuz: t < 5 ? 'normal' : t < 6.7 ? 'gul' : t < 10 ? 'sas' : 'uzgun', konus: t > 13 && t < 14, kafaUstu: tane });
      if (yer && f > 0.5) misir(v, el[0] + 3, el[1] + 4, 1);
      for (let i = 0; i < 60; i++) uc(i, true);
      v.soz(0.6, 2.5, 'Kapağı sakın açma.'); v.soz(5.2, 6.6, 'Azıcık bakacağım…'); v.soz(12.9, 15, 'Azıcık açtım.');
    },
  });

  V.film('yeni video 8', {
    sn: 15.5, kapak: 12.4, ortam: 'bahce',
    ses: [[0.6, 'gicir'], [1.6, 'carp'], [2.2, 'carp'], [2.8, 'carp'], [3.4, 'carp'], [4.6, 'konus', 'baba', 0.7], [7, 'adim'], [8, 'adim'], [11.4, 'konus', 'defne', 1]],
    ciz(v, t) {
      const z = v.ara(10.4, 12);
      v.kamera(320 + z * 40, 180 - z * 4, 1 + z * 0.12, () => {
        v.gok(); v.bulut(90 + t * 2, 56, 0.9); v.tepe(232, 44, '#a4cf8c', 1); v.agac(50, 246, 0.9); v.cimen(232);
        v.golge(446, 312, 130); v.sekil([408, 314, 424, 180, 420, 60, 470, 60, 466, 180, 486, 314], '#7d5a3c'); v.cizgi([436, 210, 434, 300], '#684a30', 3);
        for (const [x, y, r, k] of [[340, 60, 56, 1], [556, 66, 60, 1], [390, 20, 60, 0], [500, 14, 66, 0], [446, -8, 60, 2], [584, 110, 40, 0]]) v.daire(x + v.dalga(1.1, 2, x), y, r, ['#4d9150', '#458548', '#62a85a'][k]);
        // evin içi, Defne içerideyken duvarın arkasında kalır
        const defX = v.kare([[5.2, -40], [6.5, 262]]), p = v.kare([[6.7, 0], [7.3, 0.25], [7.5, 0.25], [8.1, 0.55], [8.3, 0.55], [9, 1]]), ic = v.kare([[9.1, 334], [9.8, 393], [10, 393], [10.8, 474]]), yuk = t < 6.7 ? 316 : v.karis(314, 190, p), dx = t < 6.7 ? defX : t < 9.1 ? v.karis(262, 334, p) : ic, el = t > 6.7 && t < 9;
        const def = () => kisi(v, 'defne', dx, yuk, { b: 0.85, yon: t > 10.9 ? 0 : 1, yuru: t < 6.5 || t > 9.1 && t < 9.8 || t > 10 && t < 10.8 ? t * 10 : el ? t * 5 : undefined, egil: el ? 0.14 : 0, sagD: el ? [Math.min(348, dx + 32 + v.dalga(5, 3)), Math.max(146, yuk - 74 - v.dalga(5, 8))] : t > 11 ? [492 + v.dalga(9, 6), 88] : null, solD: el ? [Math.min(344, dx + 28 - v.dalga(5, 3)), Math.max(152, yuk - 60 + v.dalga(5, 8))] : null, yuz: t > 10.9 ? 'kahkaha' : 'gul', konus: t > 11.4 && t < 12.8 });
        v.kutu(364, 60, 160, 132, '#4a3426'); if (t > 9.85) def();
        const w = v.c; w.fillStyle = '#c89a62'; w.beginPath(); w.rect(360, 56, 166, 136); w.rect(372, 78, 42, 114); w.rect(438, 72, 74, 60); w.fill('evenodd');
        for (let i = 0; i < 6; i++) for (const [a, b] of i > 0 && i < 4 ? [[361, 371], [415, 437], [513, 525]] : i === 0 ? [[361, 525]] : [[361, 371], [415, 525]]) v.cizgi([a, 70 + i * 22, b, 70 + i * 22], '#a87c48', 1.6);
        v.kutu(434, 130, 82, 6, '#8a6238', 2); v.kutu(434, 68, 82, 5, '#8a6238', 2); v.kutu(434, 68, 5, 66, '#8a6238'); v.kutu(511, 68, 5, 66, '#8a6238'); v.sekil([344, 62, 442, 8, 542, 62], '#b5533f'); v.sekil([344, 62, 442, 8, 442, 18, 362, 62], '#cf6a52');
        v.kutu(316, 190, 226, 12, '#9a6e42', 2); v.cizgi([530, 200, 478, 250], '#8a6238', 8); v.cizgi([352, 200, 414, 252], '#8a6238', 8);
        const sal = (1 - v.ara(3.6, 4.2)) * v.dalga(8, 0.025) + (el ? v.dalga(6, 0.004) : 0);
        v.grup(262, 318, { aci: sal }, () => { v.cizgi([-12, 0, 86, -176], '#8a6238', 6); v.cizgi([14, 0, 112, -176], '#8a6238', 6); for (let i = 1; i < 8; i++) { const h = i * 22; if (i === 4) continue; v.cizgi([-12 + h * 0.557, -h, 14 + h * 0.557, -h], i === 4 ? '#e8c48c' : '#a87c48', i === 4 ? 8 : 5); } });
        const tk = v.ara(0.1, 1.1), tx = v.karis(278, 312, tk), ty = v.karis(292, 230, tk); v.grup(262, 318, { aci: sal * tk }, () => v.cizgi([tx - 275, ty - 318, tx - 249, ty - 318], '#e8c48c', 8));
        const vur = t > 1.3 && t < 3.7 ? Math.pow(Math.abs(Math.sin((t - 1.6) * PI / 0.6)), 0.7) : t < 1.3 ? 0.6 : 1, git = v.ara(4.8, 5.8), bx = 238 - git * 106, cek = t < 4.4;
        const b = kisi(v, 'baba', bx, 324, { yon: cek || git >= 1 ? 1 : -1, yuru: git > 0 && git < 1 ? t * 8 : undefined, egil: cek ? 0.3 : 0, solD: cek ? [v.karis(tx - 14, 282, v.ara(1.1, 1.3)), v.karis(ty, 262, v.ara(1.1, 1.3))] : null, sagD: cek ? [290 - vur * 18, 216 - vur * 26] : t > 11.6 ? [bx + 34 + v.dalga(9, 6), 128] : null, bas: t > 6.6 ? -0.2 : 0, yuz: cek ? 'ciddi' : 'gul', konus: t > 4.4 && t < 5 });
        if (t < 11.4) v.grup(b.sagEl[0], b.sagEl[1], { aci: cek ? 0.5 - vur * 0.9 : 2.6, bx: git > 0 && git < 1 ? -1 : 1, by: 1 }, () => { v.cizgi([-6, 8, 8, -22], '#b98a52', 5); v.grup(9, -24, { aci: 0.42 }, () => v.kutu(-8, -6, 24, 11, '#5b616b', 2)); v.daire(0, 0, 6.5, '#e8b790'); });
        if (t <= 9.85) def();
      });
      v.soz(4.3, 5.8, 'Bu son tahtaydı.'); v.soz(11.3, 13.2, 'Buradan küçücüksünüz!');
    },
  });

  V.film('kelebek', {
    sn: 15, kapak: 11.6, ortam: 'bahce',
    ses: [[0.8, 'adim'], [2, 'ruzgar'], [2.6, 'gul', 'defne'], [4.4, 'ruzgar'], [6.8, 'hisirti'], [12, 'konus', 'defne', 0.7]],
    ciz(v, t) {
      const z = v.ara(9.4, 12), otur = t > 6.7;
      v.kamera(320 + z * 52, 180 + z * 66, 1 + z * 0.75, () => {
        v.bahce(); for (let i = 0; i < 16; i++) v.cicek(20 + i * 42 + v.rs(i) * 20, 256 + v.rs(i + 9) * 34, 0.9 + v.rs(i + 3) * 0.4, ['#e0506e', '#ffffff', '#b06ac0', '#f08a3c'][i % 4]);
        const yol = [[0, 60], [2.2, 330], [2.7, 350], [4.4, 520], [4.9, 520], [6.3, 330]], dx = v.kare(yol), yon = t > 4.8 && t < 6.6 ? -1 : 1, kosu = t < 6.3 && !(t > 2.3 && t < 2.7) && !(t > 4.4 && t < 4.9);
        const sav = v.ara(1.7, 2.1) - v.ara(2.4, 2.8) + v.ara(4, 4.4) - v.ara(4.7, 5.1), aci = otur ? v.kare([[6.7, 0.2], [7.4, 0.95]]) : 0.15 + sav * 1.15, y0 = 326;
        const d = kisi(v, 'defne', dx, y0, { b: 1.15, yon: yon, yerde: otur, ayS: otur ? [46, 5] : undefined, ayA: otur ? [34, 4] : undefined, yuru: kosu ? t * 12 : undefined, kos: kosu, egil: otur ? 0.04 + (t < 9.4 ? v.dalga(5, 0.03) : 0) : sav * 0.2, sag: otur ? [26, -20] : [26 + sav * 26, 30 - sav * 18], sol: otur ? [-20, -44] : undefined, bas: otur && t < 9.6 ? -0.05 : 0.05, bakX: t > 9.8 ? 1.2 : 0, yuz: t < 6.4 ? (sav > 0.6 ? 'sas' : 'gul') : t < 9.6 ? 'uzgun' : t < 11.4 ? 'sas' : 'gul', konus: t > 6.9 && t < 9 && v.dalga(4) > 0 || t > 12 && t < 13.2 });
        // ağ: sap eldeki noktadan geçer
        const ag = (ek) => v.grup(d.sagEl[0], d.sagEl[1], { aci: aci * yon, bx: yon, by: 1 }, () => { v.cizgi([0, 20, 0, -92], '#b98a52', 4.5); const s = otur ? 0 : v.dalga(9, 5); v.egri([-20, -108, -30 - s, -78, -8 - s * 2, -58, 8 - s, -66, 20, -108], 'rgba(255,255,255,0.45)', 0, true); for (let i = 0; i < 4; i++) v.cizgi([-15 + i * 10, -106, -13 + i * 6 - s, -70], 'rgba(255,255,255,0.7)', 1); v.c.strokeStyle = '#d8483a'; v.c.lineWidth = 3.4; v.c.beginPath(); v.c.ellipse(0, -108, 21, 9, 0, 0, 7); v.c.stroke(); });
        ag(); v.daire(d.sagEl[0], d.sagEl[1], 5.6, '#f0c3a0');
        const kon = [d.sagEl[0] + Math.sin(aci) * 60, d.sagEl[1] - Math.cos(aci) * 60 - 8], q = v.ara(8, 10), sx = v.kare([[0, 190], [2, 440], [2.6, 470], [4.2, 600], [5, 440], [6.2, 170], [8, 520]]) + v.dalga(2.6, 14) * (1 - q), sy = 150 + v.dalga(3.7, 22) * (1 - q) + sav * -30;
        v.kelebek(v.karis(sx, kon[0], q), v.karis(sy, kon[1], q) - Math.sin(q * PI) * 26, 1.15 - q * 0.15, '#f6cf2c');
      });
      v.soz(6.9, 8.6, 'Pes ettim.'); v.soz(11.9, 13.8, 'Gel, gel… yavaş ama.');
    },
  });

  /* Leğen, kızak, tepsi: üstündekinin oturduğu nokta 0,0 */
  const legen = (v, r) => { v.sekil([-34, -12, 34, -12, 26, 4, -26, 4], r); v.kutu(-37, -15, 74, 5, v.koyu(r, 0.18), 3); };
  const kizak = (v) => { v.egri([-34, 4, 26, 4, 40, 2, 44, -12], '#7a5636', 4); v.kutu(-34, -9, 68, 5, '#c8553f', 2); for (const x of [-22, 16]) v.cizgi([x, -6, x, 4], '#7a5636', 4); };
  const bere = (v, r) => () => { v.elips(0, -12, 28, 19, r); v.kutu(-28, -13, 56, 9, v.koyu(r, 0.15), 4); v.daire(0, -32, 7, '#fff'); };
  V.film('kar tatili', {
    sn: 15, kapak: 9.4, ortam: 'ruzgar',
    ses: [[1, 'konus', 'komsu', 1], [2.6, 'bagir', 'ben'], [2.8, 'bagir', 'defne'], [3.6, 'carp'], [5.6, 'ruzgar'], [7.4, 'gul', 'defne'], [9.6, 'ruzgar'], [11.6, 'bagir', 'baba'], [12.4, 'carp']],
    ciz(v, t) {
      if (t < 5) {
        v.oda({ duvar: '#d6e0e6', pencere: 440, perde: '#c86a5a' }); v.kutu(440, 50, 120, 112, '#b9cfe0'); v.sekil([440, 162, 440, 138, 480, 126, 520, 140, 560, 130, 560, 162], '#f6fafd'); for (let i = 0; i < 16; i++) v.daire(442 + v.rs(i) * 116, 52 + (v.rs(i + 9) * 108 + t * 30) % 108, 2, '#fff'); v.kutu(497, 50, 6, 112, '#fbfbf8'); v.kutu(440, 102, 120, 5, '#fbfbf8');
        v.kutu(30, 236, 180, 56, '#8a6248', 4); v.kutu(44, 246, 72, 36, '#a3775a', 3); v.kutu(124, 246, 72, 36, '#a3775a', 3); v.kutu(100, 226, 40, 10, '#2b2d34'); v.kutu(40, 118, 160, 110, '#2b2d34', 6); v.kutu(47, 125, 146, 96, '#3c6f9e', 3);
        v.grup(84, 160, {}, () => { for (let i = 0; i < 3; i++) v.cizgi([-Math.cos(i * 1.047) * 19, -Math.sin(i * 1.047) * 19, Math.cos(i * 1.047) * 19, Math.sin(i * 1.047) * 19], '#fff', 4); }); v.daire(148, 156, 13, '#eabf9d'); v.kutu(132, 170, 32, 24, '#7b3f45', 8); v.elips(148, 163, 4, 1 + Math.abs(v.dalga(11, 2.4)), '#7a3038'); v.kutu(47, 196, 146, 25, '#d8483a'); v.yazi('OKULLAR TATİL', 120, 209, 15, '#fff');
        const hop = t > 2.4 ? 1 : 0, z = (f) => hop * Math.abs(Math.sin((t - 2.4) * 6 + f)) * 26, kol = hop ? [22, 48] : undefined, kol2 = hop ? [-22, 48] : undefined, son = v.ara(4.1, 5);
        v.golge(300 + son * 260, 322, 32); v.golge(400 + son * 240, 326, 28);
        kisi(v, 'ben', 300 + son * 260, 320 - z(0), { b: 1.05, yon: hop ? (son > 0 ? 1 : 0) : -1, yuru: son > 0 ? t * 12 : undefined, kos: son > 0, sag: son > 0 ? undefined : kol, sol: son > 0 ? undefined : kol2, yuz: t < 1.8 ? 'uyu' : t < 2.4 ? 'sas' : 'kahkaha', konus: hop && t < 4, kiy: { ust: '#8fb0d6', alt: '#8fb0d6' } });
        kisi(v, 'defne', 400 + son * 240, 324 - z(1.4), { b: 1.1, yon: hop ? (son > 0 ? 1 : 0) : -1, yuru: son > 0 ? t * 13 : undefined, kos: son > 0, sag: son > 0 ? undefined : kol, sol: son > 0 ? undefined : kol2, yuz: t < 2.4 ? 'normal' : 'kahkaha', konus: hop && t < 4, kiy: { ust: '#f3a9b8', alt: '#f3a9b8' } });
        v.karart(v.ara(4.5, 5), '#8fa9bf');
      } else {
        const yam = (x) => 150 + x * 0.27, eg = Math.atan(0.27);
        v.gok('#9fc2dc', '#eef4f8', 230); for (const [x, y, r] of [[330, 214, '#d9a06a'], [440, 236, '#b8c98a'], [556, 256, '#d8b0a0']]) { v.kutu(x, y - 104, 84, 120, r); v.sekil([x - 10, y - 102, x + 42, y - 142, x + 94, y - 102], '#f7fafd'); v.kutu(x + 14, y - 84, 20, 22, '#5f7f95', 2); v.kutu(x + 50, y - 84, 20, 22, '#ffe6a6', 2); }
        v.sekil([-60, 126, 700, 306, 700, 420, -60, 420], '#dfe8f1'); for (const x of [150, 640]) v.cam(x, yam(x) - 14, x === 150 ? 1.1 : 0.8, '#3b6f58');
        // yukarı tırmananlar
        const cik = (kim, a, yuk, r, bk) => { const x = 700 - (t - a) * 62; if (x < -40 || x > 700) return; kisi(v, kim, x, yam(x) - 16, { b: 0.78, yon: -1, yuru: t * 6, egil: 0.2, sol: [-30, -22], kiy: { ust: r }, kafaUstu: bere(v, bk), arka: (c, j) => v.grup(-34, -62, { aci: 0.9 }, () => legen(v, bk)) }); };
        cik('ela', 1.4, 0, '#7b4fa0', '#e2574c'); cik('kerem', 4.2, 0, '#2f7f9a', '#5fae5b'); cik('abla', 7.6, 0, '#e0a52e', '#4a9fd0');
        v.sekil([-60, 138, 700, 343, 700, 420, -60, 420], '#fafcfe'); v.sekil([-60, 250, 700, 392, 700, 420, -60, 420], '#eaf1f7');
        const kay = (kim, a, sure, arac, r, bk, ek) => {
          const p = (t - a) / sure; if (p < 0 || p > 1) return; const x = -70 + (p * 0.6 + p * p * 0.4) * 800, y = yam(x) + 22 + Math.abs(v.dalga(9, 2.5, a)); v.golge(x, y + 5, 40);
          for (let i = 0; i < 8; i++) { const g = (t * 3 + i / 8) % 1; v.daire(x - 34 - g * 50, y - g * 26 * v.rs(i + 2) - 3, 5 * (1 - g) + 1, 'rgba(255,255,255,0.95)'); }
          v.grup(x, y, { aci: eg }, () => { const don = ek && ek.don ? (Math.floor(t * 2.6) % 2 ? -1 : 1) : 1; if (arac === 'kizak') kizak(v); kisi(v, kim, -8 * don, arac === 'kizak' ? -6 : 2, { yon: don, yerde: 1, ayS: [40, 8], ayA: [32, 8], egil: -0.12, sag: [22, 40 + v.dalga(9, 6)], sol: [-20, 42 - v.dalga(9, 6)], yuz: ek && ek.yuz || 'kahkaha', kiy: { ust: r }, b: ek && ek.b || 1, kafaUstu: bere(v, bk) }); if (arac !== 'kizak') legen(v, arac); });
        };
        kay('berke', 4.6, 3, 'kizak', '#d8583a', '#3c6fb0'); kay('defne', 6.6, 3.6, '#e2483a', '#f2b632', '#c04a7a', { don: 1, b: 1.1 }); kay('ben', 8.6, 3, '#3c7fc0', '#3f8f6b', '#e0a52e');
        if (t < 12.4) kay('baba', 10.4, 3, '#5fae5b', '#4a7ab5', '#e2574c', { yuz: 'sas' }); else {
          const x = 398, y = yam(398) + 34; v.grup(398 + (t - 12.4) * 130, yam(398 + (t - 12.4) * 130) + 24, { aci: eg }, () => legen(v, '#5fae5b')); kisi(v, 'baba', x, y, { yerde: 1, yuz: t < 13 ? 'sas' : 'kahkaha', sag: [24, -30], sol: [-24, -34], kafaUstu: bere(v, '#e2574c') }); v.duman(x, y - 4, 1, 12.4); }
        v.kar(56, 34); v.karart(1 - v.ara(5, 5.5), '#8fa9bf');
      }
      v.soz(2.5, 4.4, 'Tatiiil!'); v.soz(7.6, 9.6, 'Leğen kızaktan hızlı!'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  V.film('zekâ oyunu', {
    sn: 15, kapak: 9.4, ortam: 'kalabalik',
    ses: [[0.9, 'hisirti'], [1.3, 'pop'], [2.4, 'hisirti'], [3.6, 'konus', 'ela', 3], [3.8, 'konus', 'berke', 3], [4, 'konus', 'abla', 3], [9.6, 'can'], [9.8, 'alkis', 1.6], [12.2, 'konus', 'kerem', 0.3]],
    ciz(v, t) {
      v.sinif(); v.yazi('TURNUVA', 320, 78, 24, '#eaf3e6'); for (let i = 0; i < 3; i++) { v.cizgi([200 + i * 100, 104, 260 + i * 100, 104], 'rgba(240,250,240,0.7)', 2); for (let k = 0; k < [3, 2 + (t > 9.8 ? 1 : 0), 2][i]; k++) v.cizgi([212 + i * 100 + k * 12, 116, 212 + i * 100 + k * 12, 136], '#f7e3a0', 3); }
      const tart = t > 3.4 && t < 8.6, sev = t > 9.7 && t < 12, zip = (f) => sev ? Math.abs(Math.sin(t * 6 + f)) * 12 : 0, uz = v.ara(7, 7.9), al = v.ara(8, 8.5);
      kisi(v, 'hoca', 574, 326, { b: 1.06, yon: -1, sagD: uz > 0.4 ? [v.karis(538, 532, al), v.karis(214, 176, al)] : null, sol: t > 9.6 && t < 12 ? [36, 26] : undefined, yuz: t > 9.4 ? 'gul' : 'normal', bas: t > 8.4 && t < 9.4 ? 0.12 : 0, konus: t > 9.4 && t < 10 });
      const el = v.kare([[0, 0], [0.8, 1], [1.4, 0]]), kart = v.ara(2, 2.5), kal = v.ara(2.6, 3.1);
      const ortak = (f) => ({ yuz: sev ? 'kahkaha' : t > 8 && t < 9.7 ? 'sas' : 'gul' });
      kisi(v, 'ela', 128, 352 - zip(0), Object.assign(ortak(), { b: 1.15, yon: tart || t < 2 ? 1 : 0, konus: tart, sagD: sev ? [160, 176] : t < 1.6 ? [170 + el * 14, 262 - el * 16] : tart ? [176 + v.dalga(7, 8), 226 + v.dalga(5, 12)] : null, solD: sev ? [100, 176] : null }));
      kisi(v, 'berke', 232, 352 - zip(1), Object.assign(ortak(), { b: 1.12, yon: 0, konus: tart, sagD: sev ? [268, 176] : t > 1.8 && t < 9 ? [v.karis(286, 272, kal), v.karis(272, 232, kal)] : null, solD: sev ? [196, 176] : tart ? [198 + v.dalga(6, 7, 1), 214 + v.dalga(7, 10, 2)] : null }));
      kisi(v, 'abla', 340 + v.ara(12.7, 13.2) * 26, 352 - zip(2), Object.assign(ortak(), { b: 1, yon: tart ? -1 : t > 12.7 ? 1 : 0, konus: tart, sagD: t > 12.7 ? [v.karis(376, 424, v.ara(12.7, 13.2)), v.karis(214, 232, v.ara(12.7, 13.2)) - Math.abs(v.dalga(5.5, 7))] : sev ? [376, 170] : tart ? [296 + v.dalga(6, 6, 2), 220 + v.dalga(6, 12)] : null, solD: sev ? [304, 170] : null, kiy: { ust: '#5f9a4a', sac: '#8a5a30' } }));
      if (kart > 0 && !sev && t < 9) v.grup(v.karis(292, 278, kal), v.karis(270, 220, kal), { aci: 0.1 }, () => { v.kutu(-15, -21, 30, 40, '#3c7fc0', 4); v.kutu(-12, -18, 24, 34, '#fff', 3); v.yazi('?', 0, -1, 22, '#3c7fc0'); });
      const yaz = t > 4 && t < 6.9, kagX = v.karis(v.karis(452, 528, uz), 530, al), kagY = v.karis(v.karis(286, 214, uz), 176, al);
      // masa: Kerem'in eli üstünde kalsın diye Kerem masadan önce, kolu sonra görünür
      kisi(v, 'kerem', 446, 352, { b: 1.15, yon: t > 7 && t < 9 ? 1 : 0, bas: yaz ? 0.06 : t > 12.1 && t < 12.8 ? Math.sin((t - 12.1) * 4.5) * 0.1 : 0, bakY: yaz ? 1.6 : 0, yuz: 'normal', bakX: t > 13.2 ? -1.4 : 0, konus: t > 12.2 && t < 12.6, sagD: uz > 0 && al < 0.6 ? [kagX - 12, kagY + 12] : yaz ? [470 + v.dalga(9, 6), 270 + v.dalga(13, 2)] : null, solD: yaz ? [430, 272] : null });
      v.sekil([84, 264, 536, 264, 580, 316, 40, 316], '#c89a62'); v.kutu(40, 316, 540, 60, '#a87c48');
      if (yaz) { v.daire(470 + v.dalga(9, 6), 270 + v.dalga(13, 2), 8, '#efc6a4'); v.daire(430, 272, 8, '#efc6a4'); v.cizgi([468 + v.dalga(9, 6), 284, 480 + v.dalga(9, 6), 256], '#e0a52e', 4); }
      const kagit = (x, y, a) => v.grup(x, y, { aci: a }, () => { v.sekil([-22, -14, 20, -14, 24, 14, -24, 14], '#fdfcf5'); const n = v.sinir((t - 4) / 2.6, 0, 1); for (let i = 0; i < 3; i++) if (n * 3 > i) v.cizgi([-14, -7 + i * 7, -14 + 28 * Math.min(1, n * 3 - i), -7 + i * 7], '#3b4660', 2); if (t > 9.4) v.cizgi([2, 0, 9, 8, 22, -12], '#3a9a4a', 5); });
      if (t > 2.8 && t < 4 || yaz || uz === 0 && t > 4) kagit(452, 286, 0); else if (t >= 4) kagit(kagX, kagY, -0.1 * uz);
      if (yaz) { v.daire(470 + v.dalga(9, 6), 272 + v.dalga(13, 2), 7, '#efc6a4'); v.cizgi([464 + v.dalga(9, 6), 284, 478 + v.dalga(9, 6), 258], '#e0a52e', 4); }
      if (uz > 0 && al < 0.6) v.daire(kagX - 16, kagY + 10, 6.5, '#efc6a4'); if (al > 0.3) v.daire(kagX + 20, kagY + 8, 7, '#e2ae88');
      for (let i = 0; i < 4; i++) v.kutu(318 - i, 292 - i * 3, 30, 14, i % 2 ? '#2f6594' : '#3c7fc0', 2);
      const zp = v.ara(0.9, 1.9), zx = v.karis(182, 250, zp), zy = v.karis(246, 296, zp) - Math.abs(Math.sin(zp * 9)) * 26 * (1 - zp); v.grup(zx, zy, { aci: zp * 9.42 }, () => { v.kutu(-11, -11, 22, 22, '#fff', 4); for (const [a, b] of [[-5, -5], [5, 5], [0, 0], [5, -5], [-5, 5]]) v.daire(a, b, 2, '#d8483a'); });
      const kum = v.sinir((t - 3) / 7, 0, 1); v.kutu(118, 262, 32, 5, '#8a5a34', 2); v.kutu(118, 304, 32, 5, '#8a5a34', 2); v.sekil([122, 267, 146, 267, 136, 285, 146, 304, 122, 304, 132, 285], 'rgba(225,240,248,0.85)'); v.sekil([124 + kum * 7, 269 + kum * 14, 144 - kum * 7, 269 + kum * 14, 134, 284], '#e8b04a'); v.sekil([124, 303, 144, 303, 134 + kum * 6, 302 - kum * 12, 134 - kum * 6, 302 - kum * 12], '#e8b04a'); if (kum > 0 && kum < 1) v.cizgi([134, 284, 134, 300], '#e8b04a', 1.6);
      if (tart) for (const [x, r, f] of [[132, '#b34a6a', 0], [236, '#e0703a', 1.3], [346, '#5f9a4a', 2.6]]) { const n = 0.8 + v.dalga(5, 0.2, f); v.grup(x + 34, 142 - v.dalga(3, 4, f), { b: n }, () => { v.kutu(-24, -14, 48, 26, '#fff', 11); v.sekil([-14, 10, -18, 20, -4, 11], '#fff'); v.egri([-14, 0, -8, -6, -2, 0, 4, 6, 10, 0, 15, -3], r, 3); }); }
      v.soz(2.6, 3.9, 'Bir dakikamız var!'); v.soz(9.5, 11.2, 'Doğru!'); v.soz(12.1, 13.8, 'Tamam.');
    },
  });

  /* Kek kalıbı: kab 0 = hamur, kab 1 = pişmiş (yine de dümdüz) */
  const kalip = (v, x, y, pis) => { v.sekil([x - 36, y - 13, x + 36, y - 13, x + 30, y + 6, x - 30, y + 6], '#8d939c'); v.elips(x, y - 13, 36, 5.5, '#a9afb8'); v.elips(x, y - 12.5, 32, 4, pis ? '#b9793a' : '#f3dc9c'); if (pis) for (let i = 0; i < 5; i++) v.elips(x - 20 + i * 10, y - 12.5 + (i % 2), 3, 1, '#8f5a28'); };
  const kabartma = (v, x, y) => { v.sekil([x - 13, y, x - 14, y - 34, x + 14, y - 34, x + 13, y], '#f6f1e2'); v.kutu(x - 14, y - 38, 28, 6, '#d8483a', 1); v.kutu(x - 13, y - 22, 26, 13, '#d8483a'); v.yazi('KABARTMA', x, y - 18, 3.7, '#fff', 'center', 700); v.yazi('TOZU', x, y - 12.6, 4.6, '#fff', 'center', 700); v.elips(x, y - 28, 5, 3, '#e9b52f'); };
  V.film('yeni video 9', {
    sn: 16, kapak: 11.2, ortam: 'oda',
    ses: [[1, 'pop'], [2, 'pop'], [2.8, 'hisirti'], [3.6, 'hisirti'], [5.6, 'gicir'], [10, 'can'], [11.4, 'konus', 'defne', 0.8], [13.2, 'konus', 'abla', 0.7]],
    ciz(v, t) {
      const z = v.ara(12.2, 13.6);
      v.kamera(320 - z * 150, 180 - z * 18, 1 + z * 1.05, () => {
        v.mutfak(); const kal2 = v.ara(13.9, 14.6); if (kal2 <= 0) kabartma(v, 112, 177); if (t > 4.7) { v.cizgi([134, 288, 130, 306], '#8a5f3c', 5); v.cizgi([164, 288, 168, 306], '#8a5f3c', 5); v.kutu(126, 283, 46, 7, '#b98a5e', 3); } v.kutu(20, 150, 34, 27, '#e8d3b0', 5); v.kutu(18, 146, 38, 7, '#c9a26a', 3);
        // fırın, içinde ışık
        const acik = v.ara(5.1, 5.5) * (1 - v.ara(6.1, 6.5)) + v.ara(10, 10.4) * (1 - v.ara(11.6, 12)), pisiyor = t > 6.2 && t < 10.2;
        v.kutu(226, 186, 116, 82, '#d5d8dc', 4); v.kutu(238, 202, 92, 54, '#2f2a2c', 4); if (pisiyor || acik > 0) { v.kutu(238, 202, 92, 54, '#7a4a28', 4); v.isik(284, 230, 60, '255,180,80', 0.6); } if (t > 5.9 && t < 10.3) kalip(v, 284, 240, t > 8.6); v.cizgi([240, 246, 328, 246], '#9a8a7a', 2); for (let i = 0; i < 4; i++) v.daire(250 + i * 22, 194, 3.4, '#5a5e68');
        if (acik < 0.5) { v.kutu(238, 202, 92, 54, 'rgba(190,210,225,0.16)', 4); v.kutu(244, 204, 80, 4, '#6a6f7a', 2); } else v.sekil([238, 258, 330, 258, 340, 258 + acik * 22, 228, 258 + acik * 22], '#aab0b8');
        // duvar saati beklerken hızlı döner
        const sa = v.kare([[6.4, 0], [9.8, 12.6]]); v.daire(332, 76, 24, '#8a5f3c'); v.daire(332, 76, 20, '#fdfbf2'); v.cizgi([332, 76, 332 + Math.sin(sa) * 15, 76 - Math.cos(sa) * 15], '#33363d', 2.4); v.cizgi([332, 76, 332 + Math.sin(sa / 12 + 1) * 9, 76 - Math.cos(sa / 12 + 1) * 9], '#33363d', 3);
        if (t < 4.7) {                                                 // yumurta ve çırpma
          const vur = t % 1.2, n = Math.floor(t / 1.2), kir = t < 2.4, ac = kir ? v.sinir((vur - 0.6) / 0.25, 0, 1) : 0, ey = kir ? 250 - ac * 22 + (vur > 0.35 && vur < 0.6 ? Math.sin((vur - 0.35) * 25) * 9 : 0) : 0, kaz = 316;
          kisi(v, 'abla', 410, 336, { yon: 0, b: 1.05, bas: -0.06, yuz: 'gul', sagD: kir ? null : [452, 262], solD: kir ? [358, 272] : [336 + v.dalga(12, 13), 254 + v.dalga(12, 4, 1.5)] });
          kisi(v, 'defne', 262, 336, { yon: 0, b: 1.32, yuz: t > 2.6 ? 'kahkaha' : 'gul', bas: 0.08, sagD: kir ? [kaz + 2 + ac * 4, ey] : [292, 274], solD: kir ? [kaz - 16 - ac * 8, ey] : [236, 262] });
          v.masa(330, 420, 400, 134, '#b98a5e'); v.elips(330, 288, 190, 5, 'rgba(255,255,255,0.12)');
          if (kir) { if (ac < 0.1) v.elips(kaz - 6, ey - 2, 8, 10, '#f6e6d0', 1.4); else { v.sekil([kaz - 24 - ac * 4, ey - 4, kaz - 13 - ac * 4, ey - 6, kaz - 12 - ac * 4, ey + 8, kaz - 20 - ac * 4, ey + 6], '#f6e6d0'); v.sekil([kaz + 2 + ac * 4, ey - 6, kaz + 12 + ac * 4, ey - 4, kaz + 9 + ac * 4, ey + 6, kaz + 1 + ac * 4, ey + 8], '#f6e6d0'); if (vur < 1.05) v.daire(kaz - 4, v.karis(ey, 272, (vur - 0.7) / 0.35), 5.5, '#f5b52e'); } }
          if (!kir) { v.cizgi([336 + v.dalga(12, 13), 246, 326 + v.dalga(12, 9), 280], '#aab0b8', 4); for (let i = 0; i < 4; i++) { const p = (t * 1.6 + i / 4) % 1; v.daire(320 + (v.rs(i) - 0.5) * 100 * p, 262 - Math.sin(p * PI) * 26, 2.4, '#f3dc9c'); } }
          v.sekil([270, 254, 370, 254, 348, 288, 292, 288], '#6aa5c8'); v.elips(320, 254, 50, 7, '#8fc0dc'); v.elips(320, 255, 44, 5, kir && n === 0 && vur < 0.9 ? '#f7f2e6' : '#f3dc9c');
          for (let i = 0; i < 3 - Math.min(2, Math.floor((t + 0.8) / 1.2)); i++) v.elips(180 + i * 18, 278, 8, 10, '#f6e6d0'); v.kutu(430, 252, 40, 34, '#f4f0e6', 4); v.kutu(434, 262, 32, 13, '#4a7ab5', 2); v.yazi('UN', 450, 269, 10, '#fff');
        } else if (t < 6.4) {
          const gi = v.ara(4.7, 5.3), ko = v.ara(5.4, 5.9), ax = v.karis(460, 372, gi);
          kisi(v, 'defne', 168, 318, { yon: 1, b: 1.1, yuz: 'gul', sag: [20, 30], sol: [16, 34] });
          const a = kisi(v, 'abla', ax, 318, { yon: -1, yuru: gi < 1 ? t * 9 : undefined, egil: ko * 0.5, sagD: [ax - 44 - ko * 12, 222 + ko * 14], solD: [ax - 42 - ko * 12, 226 + ko * 14], yuz: 'gul' }); if (t < 5.9) { kalip(v, v.karis(a.sagEl[0] - 24, 284, ko), v.karis(a.sagEl[1], 240, ko)); v.daire(a.sagEl[0], a.sagEl[1], 7, '#d8483a'); }
        } else if (t < 9.9) {                                          // kapının önünde bekleme
          const uy = v.ara(7.6, 8.2);
          kisi(v, 'defne', 176, 320, { yerde: 1, yon: 1, b: 1.15, egil: 0.12 + uy * 0.1, bas: 0.05 + v.dalga(1.4, 0.05), sag: [26, -8 - uy * 10], sol: [22, -10 - uy * 10], yuz: t < 7.6 ? 'gul' : 'normal' });
          kisi(v, 'abla', 396, 320, { yerde: 1, yon: -1, egil: 0.06, bas: uy * 0.18 + v.dalga(1.6, 0.04), sag: [26, -26], sol: [-22, -40], yuz: uy > 0.5 ? 'uyu' : 'gul' });
        } else {
          const cik = v.ara(10.3, 11), sas = t > 10.9; const a = kisi(v, 'abla', 372, 318, { yon: -1, egil: (1 - cik) * 0.5 + 0.05, sagD: [v.karis(316, 322, cik), v.karis(236, 212, cik)], solD: [v.karis(318, 326, cik), v.karis(240, 216, cik)], yuz: !sas ? 'gul' : t < 12.6 ? 'sas' : 'uzgun', bas: sas ? 0.12 : 0 });
          kalip(v, a.sagEl[0] - 28, a.sagEl[1], true); v.daire(a.sagEl[0], a.sagEl[1], 7.5, '#d8483a'); if (t < 12.4) for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; v.egri([274 + i * 14, 190 - p * 24, 270 + i * 14 + v.dalga(3, 4, i), 180 - p * 24, 276 + i * 14, 168 - p * 26], 'rgba(255,255,255,' + 0.6 * (1 - p) + ')', 3); }
          const don = t > 12, uz = v.ara(12.2, 12.9), yr = v.ara(13.1, 13.8), px = v.karis(112, 104, kal2), py = v.karis(177, 226, kal2); const de = kisi(v, 'defne', 176 - yr * 26, 318 - v.ara(13.1, 13.6) * 34, { yon: don ? -1 : 1, b: 1.1, yuru: yr > 0 && yr < 1 ? yr * 6 : undefined, bas: kal2 * 0.12, yuz: t > 14.8 ? 'uzgun' : sas ? 'sas' : 'gul', konus: t > 11.3 && t < 12.2, sagD: don ? [v.karis(v.karis(158, 126, uz), px + 8, yr), v.karis(v.karis(250, 196, uz), py - 14, yr)] : null, sag: don ? undefined : [22, 10] });
          if (kal2 > 0) { kabartma(v, de.sagEl[0] - 8, de.sagEl[1] + 14); v.daire(de.sagEl[0] + 4, de.sagEl[1], 5.6, '#f0c3a0'); }
        }
      });
      v.karart(Math.max(1 - v.ara(4.7, 4.95), v.ara(4.5, 4.7)) * (t > 4.4 && t < 5 ? 1 : 0)); v.karart(Math.max(1 - v.ara(9.9, 10.1), v.ara(9.7, 9.9)) * (t > 9.6 && t < 10.2 ? 1 : 0));
      v.soz(11.2, 12.4, 'Bu niye dümdüz?'); v.soz(13.2, 15.2, 'Bunu koymamışız.');
    },
  });

  V.film('plaj voleybolu', {
    sn: 15.5, kapak: 7.6, ortam: 'deniz',
    ses: [[0.6, 'pop'], [1.5, 'pop'], [2.3, 'pop'], [3.1, 'carp'], [3.9, 'hisirti'], [6.4, 'pop'], [7.2, 'pop'], [8, 'pop'], [8.9, 'carp'], [9.8, 'hisirti'], [11.6, 'pop'], [13, 'su']],
    ciz(v, t) {
      v.sahil(); v.marti(120 + t * 9, 70, 0.8, 1); v.marti(190 + t * 9, 92, 0.6, 2);
      const semsiye = (x, y, b, r) => { v.golge(x, y, 30 * b); v.cizgi([x, y, x, y - 176 * b], '#f2efe6', 5 * b); const q = v.c; for (let i = 0; i < 6; i++) { q.fillStyle = i % 2 ? '#fff6e6' : r; q.beginPath(); q.moveTo(x, y - 200 * b); q.quadraticCurveTo(x + (i - 3) * 22 * b, y - 192 * b, x + (i - 3) * 22 * b, y - 156 * b); q.lineTo(x + (i - 2) * 22 * b, y - 156 * b); q.quadraticCurveTo(x + (i - 2) * 22 * b, y - 192 * b, x, y - 200 * b); q.fill(); } };
      // çizgi: enişte her sayıdan sonra ayağıyla içeri çeker
      const s1 = v.ara(3.8, 5), s2 = v.ara(9.7, 10.9), lx = 556 - s1 * 54 - s2 * 54, ciz = (x, op) => { v.cizgi([x - 26, 268, x + 20, 344], 'rgba(150,110,60,' + op + ')', 6); };
      if (s1 > 0) ciz(556, 0.16); if (s2 > 0) ciz(502, 0.16); ciz(lx, 0.75); v.cizgi([92, 268, 40, 344], 'rgba(150,110,60,0.75)', 6);
      // topun yolu: [sn, x, y, yay yüksekliği]
      const yol = [[0, 142, 226, 0], [0.6, 142, 200, 8], [1.5, 420, 178, 60], [2.3, 236, 184, 60], [3.1, 536, 320, 90], [3.6, 520, 322, 12], [4.6, 444, 262, 40], [5.4, 444, 262, 0], [6, 262, 236, 60], [6.4, 262, 196, 10], [7.2, 516, 172, 60], [8, 148, 186, 80], [8.9, 478, 318, 100], [9.4, 462, 322, 10], [10.2, 440, 262, 26], [10.4, 440, 262, 0], [11.1, 146, 228, 70], [11.6, 146, 188, 12], [13, 456, 214, 130]];
      let bx = 456, by = 214, r = 5, a = 0; if (t < 13) { let i = 0; while (i < yol.length - 2 && t >= yol[i + 1][0]) i++; const A = yol[i], B = yol[i + 1], p = (t - A[0]) / (B[0] - A[0]); bx = v.karis(A[1], B[1], p); by = v.karis(A[2], B[2], p) - Math.sin(p * PI) * B[3]; r = i === yol.length - 2 ? 13 - p * 7.5 : 13; a = t * 5; } else { bx = 456 + (t - 13) * 14; by = 214 - (t - 13) * 4 + v.dalga(3, 1.6); r = 5.5 - (t - 13) * 0.6; }
      const voley = () => v.grup(bx, by, { aci: t < 13 ? a : 0 }, (c) => { v.daire(0, 0, r, '#f7f3e4'); c.strokeStyle = '#3c7fc0'; c.lineWidth = r * 0.17; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * r * 1.1, 0, r * 0.95, q < 0 ? -0.95 : PI - 0.95, q < 0 ? 0.95 : PI + 0.95); c.stroke(); } v.cizgi([0, -r * 0.9, 0, r * 0.9], '#e8b43a', r * 0.17); });
      if (t >= 12.6) { voley(); if (t > 13) { v.duman(456, 214, 0.32, 13, '235,246,252'); v.cizgi([bx - 9, by + 5, bx + 9, by + 5], 'rgba(255,255,255,0.7)', 1.6); } }
      semsiye(300, 262, 0.82, '#e2574c');
      const vur = (l) => l.reduce((m, h) => Math.max(m, 1 - Math.abs(t - h) / 0.45), 0), bak = t > 11.9, kol = (x, y, g, top) => g > 0 ? [v.karis(x, top ? bx : x + 20, 1), v.karis(y - 40, top ? by + 12 : y - 150, v.yum(g))] : null;
      const oyn = (kim, x, y, yon, vs, o) => { const g = vur(vs), zip = g > 0.3 ? (g - 0.3) * 30 : 0, sek = bak || o && (o.yuru !== undefined || o.ayS) ? 0 : v.dalga(1.7, 11, x); x += sek; v.golge(x, y, 32); return kisi(v, kim, x, y - zip, Object.assign({ yon: yon, yuru: bak || g > 0.3 ? undefined : sek * 0.16 * yon, sagD: g > 0 ? [bx - yon * 6, by + 14] : null, solD: g > 0 ? [bx - yon * 14, by + 16] : null, sag: g > 0 ? undefined : [30, -26 + v.dalga(4, 4, x)], sol: g > 0 ? undefined : [24, -32 + v.dalga(4, 4, x)], egil: g > 0 ? 0 : 0.1, bas: bak ? 0 : -0.12, yuz: bak ? 'sas' : 'gul' }, o || {})); };
      const tut = (a1, b1) => t > a1 && t < b1;
      oyn('ela', 414, 302, -1, [1.5], Object.assign({ kiy: { ust: '#4a9fd0', alt: '#e8e2d0' } }, tut(4.4, 5.6) || tut(10, 10.6) ? { sagD: [bx - 6, by + 10], solD: [bx - 2, by + 14] } : {}, t > 12.6 ? { yon: 1, sol: [-16, -44], sag: [34, 6], yuz: t > 14 ? 'kahkaha' : 'sas' } : {}));
      oyn('abla', 116, 304, 1, [0.5, 8, 11.6], Object.assign({ kiy: { ust: '#e2574c', alt: '#33405c' } }, t < 0.4 || tut(11, 11.4) ? { sagD: [bx - 4, by + 12], solD: [bx - 6, by + 12] } : {}, t > 12.8 ? { sag: [14, 34], sol: [10, 34], yuz: 'uzgun', bas: v.dalga(3, 0.09) } : {}));
      // file iki şemsiyenin arasında
      v.sekil([300, 162, 344, 170, 344, 236, 300, 212], 'rgba(255,255,255,0.28)'); for (let i = 0; i < 6; i++) v.cizgi([300, 162 + i * 10, 344, 170 + i * 13.2], 'rgba(255,255,255,0.9)', i ? 1.3 : 4); for (let i = 1; i < 6; i++) v.cizgi([300 + i * 7.4, 163 + i * 1.3, 300 + i * 7.4, 212 + i * 4], 'rgba(255,255,255,0.9)', 1.3);
      const surt = tut(3.7, 5.1) || tut(9.6, 11), en = v.kare([[3.1, 540], [3.7, 600], [5, 546], [5.6, 520], [8.9, 520], [9.6, 546], [10.9, 492], [11.4, 520]]);
      oyn('berke', 236, 330, 1, [2.3, 6.4], Object.assign({ kiy: { ust: '#e2574c', alt: '#5a6473' }, konus: tut(5.1, 6) }, tut(5.9, 6.05) ? { sagD: [bx, by + 12] } : {}, surt ? { yuz: 'ciddi', sag: [50, 6], sol: [4, -50] } : {}));
      oyn('komsu', en, 330, -1, [7.2], Object.assign({ kiy: { ust: '#4a9fd0', alt: '#d8a24a', ayakkabi: '#eabf9d', gobek: 1, kasket: '#f0e6cc' } }, surt ? { ayS: [36 + v.dalga(9, 6), 0], ayA: [-8, 0], sag: [20, -48], sol: [-16, -48], yuz: 'gul', bakX: -1.5, egil: -0.05 } : {}, t > 12.6 ? t > 14 ? { yon: -1, sag: [34, 4 + v.dalga(3, 5)], sol: [-26, 2 + v.dalga(3, 5)], yuz: 'gul' } : { yon: 1, sag: [-2, 30], sol: [12, 32], yuz: 'sas' } : {}, !surt && (tut(3.3, 3.7) || tut(5, 5.6) || tut(9.2, 9.6)) ? { yuru: t * 8 } : {}));
      semsiye(344, 338, 0.96, '#3c7fc0'); if (t < 12.6) voley();
      if (surt) for (let i = 0; i < 5; i++) { const p = (t * 2 + i / 5) % 1; v.daire(lx + 14 - p * 22, 332 - Math.sin(p * PI) * 13 * v.rs(i), 2.6, '#d9b877'); }
      v.soz(4.9, 6.4, 'Enişte, çizgi oradaydı!'); v.soz(13.3, 15.2, 'Top gitti.');
    },
  });

  /* Teleskopta Satürn; net 0..1 */
  const saturn = (v, x, y, b, net) => v.grup(x, y, { b: b, aci: -0.32, op: net }, (c) => {
    const halka = (a1, a2) => { for (const [r, k, w] of [[52, '#cdb184', 7], [42, '#ecd6a6', 9], [33, '#b39a70', 3]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, r, r * 0.3, 0, a1, a2); c.stroke(); } };
    halka(PI, PI * 2); v.daire(0, 0, 25, '#e8c37c'); v.elips(0, -8, 23, 3.5, '#d9ad62'); v.elips(0, 3, 25, 3, '#f3d79a'); v.elips(0, 13, 20, 3, '#d3a558'); halka(0, PI);
  });
  V.film('uzay istasyonu', {
    sn: 15, kapak: 8.8, salla: 1.4, ortam: 'gece',
    ses: [[0.7, 'konus', 'hoca', 0.9], [3, 'hisirti'], [6.8, 'gicir'], [7.6, 'bagir', 'ela'], [7.9, 'bagir', 'berke'], [8.2, 'bagir', 'ben'], [9, 'alkis', 1.4], [12, 'gul', 'ela']],
    ciz(v, t) {
      const kub = () => {                                              // gözlemevinin içi
        v.gok('#1a2140', '#2c3560', 262); v.c.save(); v.c.beginPath(); v.c.moveTo(70, -60); v.c.lineTo(250, -60); v.c.quadraticCurveTo(206, 80, 190, 170); v.c.lineTo(96, 170); v.c.quadraticCurveTo(92, 60, 70, -60); v.c.clip(); v.gece(240, null); v.c.restore();
        for (const [x1, x2] of [[70, 96], [250, 190]]) v.egri([x1, -60, (x1 + x2) / 2 + (x1 < 100 ? 6 : -14), 60, x2, 172], '#6a77a8', 7); v.cizgi([92, 171, 194, 171], '#6a77a8', 7); for (let i = 0; i < 4; i++) v.egri([300 + i * 100, -60, 290 + i * 104, 100, 270 + i * 110, 262], 'rgba(120,135,190,0.25)', 3);
        v.kutu(-60, 262, 760, 160, '#3a3a52'); v.kutu(-60, 256, 760, 8, '#4f5478'); v.isik(520, 120, 260, '255,150,110', 0.16);
        v.golge(236, 322, 80); v.sekil([222, 322, 232, 214, 252, 214, 264, 322], '#5a6284'); v.kutu(196, 312, 92, 12, '#454c6c', 3); v.daire(242, 212, 17, '#7a84ac');
        v.grup(242, 206, { aci: 0.62 }, () => { v.kutu(-150, -27, 186, 54, '#e9ecf4', 6); v.kutu(-158, -31, 18, 62, '#9aa4c4', 4); v.kutu(-20, -28, 12, 56, '#c0503f'); v.kutu(34, -18, 26, 36, '#9aa4c4', 3); v.kutu(58, -9, 20, 18, '#33384e', 3); v.kutu(76, -12, 8, 24, '#20232f', 3); });
      };
      const g1 = t < 3.5, son = t > 11.2;
      if (g1 || son) {
        const z = g1 ? Math.pow(v.ara(1.6, 3.5), 2) : Math.pow(1 - v.ara(11.2, 12), 2), sv = son && t > 11.5, zi = (f) => sv ? Math.abs(Math.sin(t * 6 + f)) * 13 : 0;
        v.kamera(320 - z * 11, 180 + z * 73, 1 + z * 10, () => {
          kub();
          kisi(v, 'hoca', 386, 318, { yon: -1, sag: g1 ? [44, 18 + v.dalga(3, 5)] : [30, 0 + v.dalga(9, 5)], sol: g1 ? undefined : [28, 6 - v.dalga(9, 5)], konus: g1 && t > 0.6 && t < 2, yuz: 'gul' });
          const c = [['ela', 450], ['kerem', 502], ['berke', 554], ['abla', 606]]; c.forEach(([k, x], i) => kisi(v, k, x, 326 - (i % 2) * 8 - zi(i), { yon: -1, b: k === 'abla' ? 0.88 : 1.02, sag: sv ? [16, 50] : i === 1 ? [30, 6] : undefined, sol: sv ? [-14, 50] : undefined, yuz: sv ? 'kahkaha' : 'gul', konus: sv && i % 2 === 0 }));
          v.kutu(-80, -80, 820, 520, 'rgba(14,18,50,0.2)');
        });
        if (g1) v.karart(v.ara(3, 3.5)); else v.karart(1 - v.ara(11.2, 11.7));
      } else {
        // merceğin içi
        const net = v.kare([[6.6, 0], [7.4, 1], [9.6, 1], [10.3, 0]]), tit = 1 - net * 0.86, ex = 320 + (v.dalga(9, 9) + v.dalga(13, 6, 1) + v.dalga(2, 14)) * tit, ey = 176 + (v.dalga(11, 7, 2) + v.dalga(3, 12)) * tit, kayX = v.kare([[3.5, 130], [4.3, 0], [10.4, 0], [11.2, -190]]);
        v.kutu(-80, -80, 820, 520, '#04050a'); v.c.save(); v.c.beginPath(); v.c.arc(320 + kayX, 180, 158, 0, 7); v.c.clip(); v.kutu(-80, -80, 820, 520, '#0c1024');
        for (let i = 0; i < 26; i++) v.daire(ex + (v.rs(i) - 0.5) * 330, ey + (v.rs(i + 40) - 0.5) * 320, 0.8 + v.rs(i + 9) * 1.2 + (1 - net) * 1.2, 'rgba(220,228,255,' + (0.3 + net * 0.4) + ')');
        v.isik(ex, ey, 46 + net * 50, '255,214,120', 0.9 - net * 0.6); if (net < 1) { v.isik(ex, ey, 22, '255,240,190', 0.95 * (1 - net)); v.elips(ex, ey, 12, 9, 'rgba(255,222,140,' + 0.8 * (1 - net) + ')', -0.3); } if (net > 0) saturn(v, ex, ey, 0.5 + net * 1.1, net);
        v.c.restore(); const h = v.c.createRadialGradient(320 + kayX, 180, 120, 320 + kayX, 180, 160); h.addColorStop(0, 'rgba(4,5,10,0)'); h.addColorStop(1, 'rgba(4,5,10,1)'); v.c.fillStyle = h; v.c.fillRect(150 + kayX, 10, 340, 340); v.karart(1 - v.ara(3.5, 3.9)); v.karart(v.ara(10.8, 11.2));
      }
      v.soz(0.7, 2.2, 'Sıra sende, dokunma ama.'); v.soz(4.6, 6.4, 'Dur, titriyor.'); v.soz(7.6, 9.4, 'Halkası var!');
    },
  });

  V.film('kedi ve köpek', {
    sn: 14.5, kapak: 9, salla: 0.6, ortam: 'oda',
    ses: [[1.6, 'hav'], [2.3, 'miyav'], [5.4, 'adim'], [6.3, 'adim'], [7.4, 'gicir'], [10, 'konus', 'ben', 0.5], [11, 'adim']],
    ciz(v, t) {
      const ilk = t < 4, z = v.ara(4.6, 7.2) - v.ara(10.4, 13.6) * 0.4;
      const minder = () => { v.golge(326, 312, 128); v.elips(326, 300, 124, 21, '#8a3f4a'); v.elips(326, 293, 120, 19, '#b5566a'); v.elips(326, 291, 96, 12, '#c4697c'); };
      v.kamera(320 + z * 6, 180 + z * 78, 1 + z * 0.85, () => {
        v.oda({ duvar: ilk ? '#e2dcc6' : '#dccdae', pencere: 250, perde: '#6d8fa8' }); v.koltuk(80, 268, 170, '#7a8f6a'); v.kutu(520, 196, 90, 72, '#8a6248', 4); v.kutu(528, 206, 74, 24, '#a3775a', 3); v.kutu(528, 236, 74, 24, '#a3775a', 3); v.sekil([546, 164, 556, 136, 578, 136, 588, 164], '#f2d08a'); v.cizgi([567, 164, 567, 196], '#6b4a32', 5); if (!ilk) v.isik(567, 160, 190, '255,214,140', 0.4);
        minder();
        if (ilk) {                                                     // iki hafta boyunca: biri yaklaşır, öbürü kaçar
          const kopX = v.kare([[0.6, 566], [1.5, 470], [2.3, 470], [3.2, 560]]), kedX = v.kare([[1.6, 150], [2, 104]]), yk = t > 0.6 && t < 1.5 || t > 2.3 && t < 3.2;
          v.kopek(kopX, 322, { hal: yk ? 'yuru' : 'otur', yon: t > 2.3 ? 1 : -1, yuru: t * 10, b: 1.15, dil: t < 1.6 }); const kb = 1.1 + (t > 1.8 && t < 3 ? 0.12 : 0); v.kedi(kedX, 318, { hal: 'otur', b: kb, bakX: 1.4, miyav: t > 2.2 && t < 2.8 });
          if (t > 1.8 && t < 3) for (let i = 0; i < 5; i++) v.cizgi([kedX - 26 + i * 13, 318 - 82, kedX - 30 + i * 15, 318 - 92], '#8d857a', 2.4);
        } else {
          const goz = v.ara(7.5, 7.7) * (1 - v.ara(12.2, 12.7)) * (1 - v.ara(9, 9.12) + v.ara(9.2, 9.35)), kx = 286, ky = 300, KB = 1.15;
          v.kopek(350, 297, { hal: 'uyu', b: 1.3 }); if (goz > 0) v.grup(350, 297, { b: 1.3 }, () => { v.daire(38, -16, 5, '#c98f55'); v.elips(38, -17, 4, 4 * goz, '#fff'); v.elips(38.4 - 0.8, -16.6, 2.6, 2.8 * goz, '#2a2226'); });
          v.kedi(kx, ky, { hal: 'uyu', b: KB }); if (goz > 0) v.grup(kx, ky, { b: KB }, () => { v.elips(-16, -15, 4.6, 4, '#f4efe8'); v.elips(-16, -16, 3.8, 4.4 * goz, '#9fc25a'); v.elips(-16, -15.6, 1.5, 3.6 * goz, '#2d2a30'); });
          if (goz < 0.3) for (let i = 0; i < 4; i++) { const p = (t * 0.4 + i / 4) % 1, s = i % 2; v.yazi('z', (s ? 404 : 254) + p * (s ? 18 : -18), (s ? 256 : 262) - p * 42, 11 + p * 9, 'rgba(80,70,90,' + (1 - p) * (1 - goz) + ')'); }
        }
      });
      // benim ayağım: parmak ucunda gelir, basınca parke gıcırdar
      if (!ilk) { const ad = v.kare([[4.9, 0], [5.5, 1], [6.2, 1], [7.3, 2], [10.6, 2], [11.6, 0]]), bas = v.ara(7.2, 7.4) * (1 - v.ara(7.8, 8)), y = 420 - ad * 44, x = 440; if (ad > 0) { v.elips(x + 4, y + 2, 38, 12, 'rgba(20,20,40,0.2)'); v.cizgi([x + 26, y + 130, x + 10, y + 40], '#3b4660', 50); v.egri([x + 14, y + 52, x + 6, y + 20, x, y - 8], '#e8e4da', 40); v.elips(x - 1, y - 14, 23, 17, '#d8483a'); if (bas > 0) for (let i = 0; i < 3; i++) { const e = (i - 1) * 0.7; v.cizgi([x + Math.sin(e) * 36, y - 14 - Math.cos(e) * 28, x + Math.sin(e) * 52, y - 14 - Math.cos(e) * 42], 'rgba(90,50,20,' + bas * 0.8 + ')', 4); } } }
      v.karart(Math.max(v.ara(3.6, 4) * (t < 4 ? 1 : 0), t >= 4 ? 1 - v.ara(4, 4.5) : 0));
      v.soz(0.5, 2.6, 'İki haftadır böyleler.'); v.soz(9.8, 11.6, 'Tamam, gidiyorum.');
    },
  });

  /* Kurbağa: ucus 0 oturur, 1 bacakları açık; sis 0..1 gerdan */
  const kurbaga = (v, x, y, b, ucus, sis, kap) => v.grup(x, y, { b: b }, () => {
    const r = '#6fae3f', k = '#558f2f'; for (const q of [-1, 1]) { if (ucus > 0.1) v.cizgi([q * 10, -8, q * 22, 2, q * 18, 14 * ucus], k, 5); else { v.elips(q * 14, -7, 8, 7, k); v.elips(q * 15, -1, 8, 2.6, k); } v.cizgi([q * 7, -7, q * 9, -1 - ucus * 2], r, 4); }
    v.elips(0, -11, 15, 11, r); v.elips(0, -8, 11, 7 + sis * 2, '#dfe9a8'); if (sis > 0) v.elips(0, -9, 9 + sis * 5, 6 + sis * 4, '#eef3c4');
    for (const q of [-1, 1]) { v.daire(q * 8, -21, 5.6, r); if (kap) v.cizgi([q * 8 - 4, -21, q * 8 + 4, -21], '#33451e', 1.8); else { v.daire(q * 8, -21.5, 4, '#f6e9a0'); v.elips(q * 8, -21.5, 2.8, 1.8, '#1d2414'); } } v.cizgi([-8, -14, -3, -12.4, 3, -12.4, 8, -14], '#3f6a24', 1.7);
  });
  V.film('yeni video 10', {
    sn: 15, kapak: 8.6, ortam: 'bahce',
    ses: [[0.7, 'konus', 'kerem', 0.7], [3.4, 'pop'], [3.6, 'bagir', 'kerem'], [4.1, 'su'], [6.6, 'su'], [7.2, 'konus', 'berke', 0.7], [8.4, 'su'], [11.4, 'konus', 'ela', 0.8], [13, 'gicir']],
    ciz(v, t) {
      const z1 = 1 - v.ara(2.6, 3.4), z2 = v.ara(10.8, 12.8), mz = 1 + z1 * 0.75 + z2 * 0.8;
      v.kamera(320 - z1 * 18 + z2 * 138, 180 + z1 * 26 + z2 * 66, mz, () => {
        v.bahce(); v.elips(300, 318, 270, 38, '#6e4e34'); v.elips(290, 314, 250, 30, '#7f5b3d'); for (let i = 0; i < 8; i++) v.elips(110 + i * 54, 306 + v.rs(i) * 24, 24, 4.5, '#9a7350'); v.elips(210, 326, 46, 7, '#8fb0c0'); v.elips(204, 325, 26, 3, '#b9d2dc');
        const ara = t > 5.2, x0 = 302, bul = (a) => 0.5 + 0.5 * Math.sin(t * 2.6 + a), sic = (x, y, f) => { const p = (t * 0.9 + f) % 1; if (ara && p < 0.5) for (let i = 0; i < 5; i++) v.daire(x + (v.rs(i + f * 9) - 0.5) * 60 * p * 2, y - Math.sin(p * 2 * PI) * 18 * v.rs(i + 3), 3, '#6e4e34'); };
        const camur = { };
        // Kerem'in çantası
        v.golge(548, 302, 38); v.kutu(518, 246, 60, 56, '#c8483c', 13); v.kutu(526, 270, 44, 28, '#a8382e', 8); v.cizgi([532, 278, 564, 278], '#e9c46a', 2.4); v.egri([538, 248, 548, 232, 560, 248], '#7a2820', 5); v.cizgi([520, 262, 508, 282, 516, 298], '#7a2820', 6);
        const cx = v.kare([[4.6, 128], [5.2, 150]]);
        kisi(v, 'berke', cx, 322, { b: 1.08, yon: 1, comel: ara, egil: ara ? 0.5 : 0, bas: ara ? 0.16 : 0, sagD: ara ? [204 + bul(0) * 14, 314 - bul(1.5) * 5] : null, solD: ara ? [186 - bul(2) * 10, 312] : null, sag: ara ? undefined : t > 3.4 ? [30, 30] : [8, -52], yuz: t < 3.4 ? 'gul' : t < 5.2 ? 'sas' : 'ciddi', konus: t > 7.1 && t < 8.2, kiy: ara ? { ten: '#e6b18a' } : camur });
        kisi(v, 'ela', 452, 316, { b: 1.08, yon: -1, comel: ara, egil: ara ? 0.5 : 0, bas: ara ? 0.16 : 0, sagD: ara ? [400 - bul(3) * 12, 310 - bul(1) * 5] : null, solD: ara ? [414 + bul(1) * 6, 308] : null, sag: ara ? undefined : t > 3.4 ? [20, 34] : [6, -52], yuz: t < 3.4 ? 'gul' : t < 5.2 ? 'sas' : 'ciddi', konus: t > 11.3 && t < 12.4 });
        const uz = v.ara(0.2, 1.2), hy = 246 - uz * 18; kisi(v, 'kerem', x0, 320, { b: 1.12, yon: 0, comel: ara, egil: 0, bas: ara ? v.dalga(2, 0.12) : 0, bakY: t < 3.4 || ara ? 1.6 : 0, sagD: ara ? [x0 + 28 + bul(4) * 12, 306] : t < 3.7 ? [x0 + 9, hy] : [x0 + 26, 216], solD: ara ? [x0 - 26 - bul(5) * 12, 308] : t < 3.7 ? [x0 - 9, hy] : [x0 - 26, 216], yuz: t < 3.4 ? 'gul' : t < 5.2 ? 'sas' : 'uzgun', konus: t > 0.6 && t < 1.8 });
        if (ara) { for (const [x, y] of [[204 + bul(0) * 14, 316], [186 - bul(2) * 10, 314], [400 - bul(3) * 12, 312], [x0 + 28 + bul(4) * 12, 308], [x0 - 26 - bul(5) * 12, 310]]) v.elips(x, y, 11, 5.5, '#6e4e34'); sic(204, 314, 0.1); sic(396, 310, 0.45); sic(x0, 312, 0.75); }
        // kurbağanın yolu: avuç → çamur → çamur → çantanın üstü
        const yol = [[3.4, x0, hy - 4], [4, 368, 330], [4.25, 368, 330], [4.75, 470, 326], [4.95, 470, 326], [5.5, 548, 247]]; let fx = x0, fy = hy - 4, uc = 0; if (t > 3.4) { fx = 548; fy = 247; for (let i = 0; i < 5; i++) if (t >= yol[i][0] && t < yol[i + 1][0]) { const p = (t - yol[i][0]) / (yol[i + 1][0] - yol[i][0]), h = i % 2 ? 0 : 1; fx = v.karis(yol[i][1], yol[i + 1][1], p); uc = h * Math.sin(p * PI); fy = v.karis(yol[i][2], yol[i + 1][2], p) - uc * 58; } }
        const sis = t > 5.6 || t < 3.2 ? Math.max(0, Math.sin(t * 3.4)) : 0; kurbaga(v, fx, fy, 0.95, uc, sis, t > 13.8 && t < 14); if (t < 3.4) for (const q of [-1, 1]) v.elips(x0 + q * 10, hy + 1, 9, 5, '#efc6a4', q * -0.3);
        for (const a of [4, 4.75]) if (t > a && t < a + 0.4) for (let i = 0; i < 7; i++) v.daire((a === 4 ? 368 : 470) + (v.rs(i) - 0.5) * 120 * (t - a) * 2, 326 - Math.sin((t - a) * 7.8) * 24 * v.rs(i + 4), 3, '#6e4e34');
      });
      v.soz(0.6, 2.4, 'Bakın ne buldum!'); v.soz(7, 8.8, 'Nereye gitti bu?'); v.soz(11.2, 13, 'Az önce buradaydı.');
    },
  });
}());
