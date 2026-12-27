/* Masaüstü Kaosu – VİDEO SAHNELERİ 2 (araçların anlatımı: js/video/motor.js) */
(function () {
  'use strict';
  const V = window.Oyun.Video, PI = Math.PI;

  /* v.kamera / v.grup içindeyken de eklem yerleri o anki çizim uzayında dönsün */
  function kisiCiz(v, kim, x, y, o) { const e = v._taban; v._taban = v.c.getTransform().inverse(); const j = v.kisi(kim, x, y, o); v._taban = e; return j; }
  /* kisi'yi, elleri ekrandaki verilen noktalara değecek biçimde çizer (sagN/solN: [x, y] ya da boş) */
  function tut(v, kim, x, y, o, sagN, solN) {
    const s = v.KIM[kim].boy * (o.b || 1), on = o.yon === 0, m = on ? 1 : (o.yon || 1), f = o.yuru, ks = o.kos ? 1.5 : 1;
    let h = 88, e = o.egil || 0;
    if (f !== undefined) { h = 85 + Math.abs(Math.cos(f)) * 4 * ks; if (o.kos) e += 0.16; }
    if (o.otur) h = o.otur === true ? 46 : o.otur; if (o.comel) h = 40; if (o.yerde) h = 13;
    const el = (n, yan) => { const p = on ? yan * 21 : yan * 2; return [(n[0] - x) / (m * s) - (p * Math.cos(e) + 51 * Math.sin(e)), -h - 51 * Math.cos(e) + p * Math.sin(e) - (n[1] - y) / s]; };
    const q = Object.assign({}, o); if (sagN) q.sag = el(sagN, 1); if (solN) q.sol = el(solN, -1);
    return kisiCiz(v, kim, x, y, q);
  }
  const iki = (v, a, b, p) => [v.karis(a[0], b[0], p), v.karis(a[1], b[1], p)];

  V.film('izlenmedi', {
    sn: 13, kapak: 9.8, salla: 1.6,
    ses: [[1.4, 'gicir'], [3.3, 'gicir'], [4.3, 'konus', 'ben', 0.6], [6, 'hisirti'], [8.3, 'pop'], [9.4, 'konus', 'ben', 0.6], [11.2, 'konus', 'abla', 0.7]],
    ciz(v, t) {
      const karan = 1 - v.ara(8.3, 8.7), sy = v.dalga(2.1, 5), bx = 494 + v.dalga(1.4, 15), by = 128 + sy;
      const gic = (v.icinde(1.4, 2.4) ? Math.sin((t - 1.4) * PI) : v.icinde(3.3, 4.2) ? Math.sin((t - 3.3) / 0.9 * PI) : 0) * v.dalga(10, 0.045);
      v.kamera(v.kare([[2, 320], [3.2, 285], [4.8, 285], [6, 455], [8.3, 455], [9.2, 320]]), v.kare([[2, 180], [3.2, 205], [4.8, 205], [6, 160], [8.3, 160], [9.2, 180]]), v.kare([[2, 1], [3.2, 1.3], [4.8, 1.3], [6, 1.45], [7.4, 1.7], [8.3, 1.7], [9.2, 1]]), () => {
        v.oda({ duvar: '#cfd9d6', zemin: '#a98560', pencere: 430, gece: true, perde: '#7c93b8' });
        v.kutu(14, 70, 92, 188, '#f4efe6', 3); v.kutu(22, 78, 76, 180, '#c9ad88', 2); v.daire(90, 172, 4, '#8a6a45'); v.kutu(131, 156, 14, 20, '#fbfbf8', 3); v.kutu(135, 161, 6, 10, '#d8d8d2', 2);
        for (let i = 0; i < 9; i++) v.kutu(434 + i * 13, 194, 11, 56, '#eeeeea', 4); v.kutu(430, 200, 122, 5, '#dcdcd6'); v.kutu(430, 238, 122, 5, '#dcdcd6'); v.cizgi([556, 240, 566, 240, 566, 256], '#d2d2cc', 4);
        v.elips(330, 318, 150, 22, '#8fa7a0'); v.elips(330, 318, 128, 17, '#a5bab3');
        v.egri([bx, by + 26, 470, 210 + sy, 380, 262, 285, 206], 'rgba(120,120,130,0.8)', 1.5);
        v.golge(268, 312, 30); v.grup(285, 312, { aci: gic }, () => v.sandalye(-17, 0, -1));
        v.balon(bx, by, 1.15, '#f3f1ec'); v.egri([bx - 5, by + 32, bx, by + 27, bx + 5, by + 33], '#e2574c', 2.5);
        const gir = v.ara(6.6, 7.9), ax = v.karis(-50, 92, gir);
        if (t > 6.6) tut(v, 'abla', ax, 320, { yon: 1, yuru: gir < 1 ? t * 8 : undefined, yuz: t > 10.8 ? 'gul' : 'normal', konus: v.icinde(11.2, 12.2), kiy: { ust: '#8ea6cf', alt: '#6f86b3' } }, gir > 0.98 && t < 9.4 ? [138, 166] : null);
        if (karan > 0) {   // telefon ışığı: ortası açık, çevresi karanlık
          const ix = v.kare([[1, 150], [2.4, 265], [4.8, 268], [6, 492], [8, 492]]) + v.dalga(2.3, 6), iy = v.kare([[1, 260], [2.4, 236], [4.8, 240], [6, 136], [8, 136]]) + v.dalga(3.1, 4);
          const g = v.c.createRadialGradient(ix, iy, 12, ix, iy, 105); g.addColorStop(0, 'rgba(10,14,34,' + 0.28 * karan + ')'); g.addColorStop(1, 'rgba(8,10,26,' + 0.86 * karan + ')'); v.c.fillStyle = g; v.c.fillRect(-80, -80, 820, 540);
        }
      });
      v.soz(4.2, 5.6, 'Kim var orada?'); v.soz(9.3, 10.9, 'Balonmuş ya.'); v.soz(11.1, 12.8, 'Hadi yat artık.');
    },
  });

  /* Önden görünen sandalye. a: sola yatma açısı, takili: sol ön ayağın yerine oturma oranı */
  function onSandalye(v, x, y, a, takili, ic) {
    v.grup(x + 25, y, { aci: a }, () => { v.kutu(-52, -112, 7, 66, '#8a5f3c', 2); v.kutu(-4, -112, 7, 66, '#8a5f3c', 2); v.kutu(-52, -110, 55, 26, '#c08a58', 5); v.kutu(-4, -44, 7, 44, '#8a5f3c', 2); });
    if (takili > 0) { const X = -50, Y = -44, ux = x + 25 + X * Math.cos(a) - Y * Math.sin(a), uy = y + X * Math.sin(a) + Y * Math.cos(a), h = Math.min(44, y - uy); v.cizgi([ux, uy, ux - Math.sqrt(Math.max(0, 44 * 44 - h * h)), y - 2], '#8a5f3c', 7); }
    v.grup(x + 25, y, { aci: a }, () => { v.kutu(-56, -52, 62, 10, '#c08a58', 4); if (ic) ic(); });
  }

  V.film('komik video', {
    sn: 15, kapak: 9.6, ortam: 'oda',
    ses: [[0.9, 'hisirti'], [2.4, 'gicir'], [3.4, 'gicir'], [4.7, 'konus', 'baba', 0.6], [7.8, 'gicir'], [8.8, 'gul', 'abla'], [9.8, 'gicir'], [11.1, 'carp'], [11.6, 'gul', 'abla'], [13, 'konus', 'abla', 0.9]],
    ciz(v, t) {
      const gul = v.ara(8.4, 10.5), a = -v.ara(7.6, 10.8) * 0.36 - v.ara(10.8, 11.1) * 0.75;
      v.kamera(320 + v.dalga(12, 7) * gul, 190 + v.dalga(9.3, 6, 1) * gul + v.ara(12.6, 14.6) * 40, 1.12 + gul * 0.06, () => {
        v.grup(320, 190, { aci: v.dalga(7.1, 0.035) * gul - v.ara(12.6, 14.6) * 0.12 }, () => { v.c.translate(-320, -190);
          v.oda({ duvar: '#dce3d0', pencere: 450, perde: '#c98a6a' }); v.kutu(70, 60, 74, 56, '#8a6a48', 2); v.kutu(76, 66, 62, 44, '#a9cbd8'); v.sekil([76, 110, 100, 82, 118, 98, 126, 90, 138, 110], '#6d9a72');
          v.koltuk(560, 292, 170, '#a8746a'); v.kutu(20, 226, 100, 70, '#c99a62', 2); v.kutu(62, 226, 14, 70, '#dcb887'); v.sekil([20, 226, 0, 212, 40, 214, 60, 226], '#d8ad78');
          // kılavuz: bakılmadan arkaya atılıyor
          const k = v.ara(0.7, 1.4), kx = v.karis(262, 424, k), ky = v.karis(244, 318, k) - Math.sin(k * PI) * 60;
          const kilavuz = () => v.grup(kx, ky, { aci: k * 6.4, by: 1 - k * 0.45 }, () => { v.kutu(-19, -13, 38, 26, '#fbfaf4', 1); v.cizgi([0, -13, 0, 13], '#c9c6bc', 1.4); v.kutu(-15, -8, 11, 10, '#b9c4cf'); for (let i = 0; i < 3; i++) v.cizgi([4, -7 + i * 5, 15, -7 + i * 5], '#9a9a9a', 1.3); });
          for (const q of [[392, 306], [404, 312], [386, 316]]) { v.cizgi([q[0], q[1], q[0] + 8, q[1] - 2], '#7c828a', 3); v.daire(q[0], q[1], 3, '#9aa1a9'); }
          v.golge(320, 306, 40);
          const tak = v.ara(1.8, 2.5), vid = v.icinde(2.5, 4.6), kalk = v.ara(5, 5.5), otur = v.ara(6.6, 7.2);
          if (t < 5) {
            onSandalye(v, 320, 304, 0, 0);
            const ax = v.karis(268, 298, tak), ay = v.karis(268, 304, tak);
            v.cizgi([ax, ay - 42, ax, ay - 2], '#8a5f3c', 7);
            const ty = vid ? 272 + v.dalga(9, 4) : 276, j = tut(v, 'baba', 216, 312, { yon: 1, comel: 1, egil: 0.3, yuz: t > 4.6 ? 'gul' : 'ciddi', bas: v.icinde(0.5, 1.5) ? -0.15 : 0.1, konus: v.icinde(4.6, 5) }, t < 1.4 ? (t < 0.75 ? [250, 246] : [262, 226]) : [ax - 5, v.karis(ay - 20, ty, vid ? 1 : 0)], t < 1.4 ? [262, 262] : [ax - 3, ay - 34]);
            if (vid) { v.cizgi([j.sagEl[0], j.sagEl[1], 296, 262], '#a9afb6', 3); v.grup(j.sagEl[0], j.sagEl[1], { aci: v.dalga(9, 0.6) - 0.6 }, () => v.kutu(-9, -4, 16, 8, '#e2a52e', 3)); }
            kilavuz();
          } else if (t < 6.6) {
            onSandalye(v, 320, 304, 0, 1); kilavuz();
            const yr = v.ara(5.5, 6.4), dik = v.ara(5, 5.5);
            tut(v, 'baba', v.karis(222, 320, yr), 312, { yon: yr > 0.93 ? 0 : 1, yuru: yr > 0 && yr < 0.93 ? t * 8 : undefined, egil: (1 - dik) * 0.3, otur: dik < 1 ? v.karis(44, 88, dik) : undefined, ayS: dik < 1 ? [12, 0] : undefined, ayA: dik < 1 ? [-10, 0] : undefined, yuz: 'gul', konus: t < 5.6 });
          } else if (t < 11.1) {
            kilavuz();
            onSandalye(v, 320, 304, a, 1, () => tut(v, 'baba', -25, 8, { yon: 0, otur: v.karis(88, 56, otur), sag: v.karis(0, 1, otur) > 0.9 ? [14, -46] : undefined, sol: otur > 0.9 ? [-14, -46] : undefined, bas: -a * 0.9, yuz: t < 7.7 ? 'gul' : t < 9.4 ? 'ciddi' : 'sas', bakX: t > 7.7 ? -2 : 0 }));
          } else {
            kilavuz(); v.grup(372, 300, { aci: -PI / 2 + 0.06 }, () => onSandalye(v, 0, 0, 0, 0)); v.cizgi([306, 318, 346, 312], '#8a5f3c', 7);
            tut(v, 'baba', 236, 318, { yon: 0, yerde: 1, yuz: t < 12.4 ? 'sas' : 'gul', sag: [16, -46], sol: v.ara(12.6, 13.1) > 0.5 ? [-6 + v.dalga(6, 4), 44] : [-16, -46], bas: v.kare([[11.1, -0.3], [11.8, 0]]) });
          }
          v.duman(270, 310, 1, 11.1, '225,215,200');
        });
      });
      v.soz(4.6, 6, 'Oldu bu.'); v.soz(12.9, 14.7, 'Kılavuza baksaydın baba!');
    },
  });

  /* Ekran kaydındaki oyunun kahramanı: atkılı küçük robot */
  function robot(v, x, y, faz, hava, aci) {
    v.grup(x, y, { aci: aci || 0 }, () => {
      const f = hava ? 0.9 : Math.sin(faz); v.cizgi([-6, -10, -6 - f * 8, -2], '#3a4a78', 6); v.cizgi([6, -10, 6 + f * 8, -2], '#3a4a78', 6);
      v.egri([-8, -18, -24, -20 + v.dalga(9, 3), -36, -16 + v.dalga(9, 6, 1)], '#e2574c', 6); v.kutu(-15, -40, 30, 31, '#5ec0e8', 8); v.kutu(-15, -21, 30, 6, '#e2574c', 3); v.kutu(-5, -36, 19, 12, '#12213c', 4); v.daire(1, -30, 2.4, '#fff'); v.daire(9, -30, 2.4, '#fff'); v.cizgi([0, -40, 0, -47], '#3a4a78', 2.5); v.daire(0, -49, 3.4, '#ffd34d');
    });
  }
  const yildiz = (v, x, y, r, renk, aci) => { const n = []; for (let i = 0; i < 10; i++) { const a = (aci || 0) - PI / 2 + i * PI / 5, q = i % 2 ? r * 0.46 : r; n.push(x + Math.cos(a) * q, y + Math.sin(a) * q); } v.sekil(n, renk); };

  V.film('ekran kaydı', {
    sn: 15, kapak: 12.4, salla: 0,
    ses: [[0.9, 'pop'], [2, 'carp'], [4.6, 'pop'], [5.2, 'konus', 'anne', 0.9], [7.4, 'pop'], [8.7, 'konus', 'anne', 1.1], [11, 'nota', 72, 0.3], [11.3, 'nota', 76, 0.3], [11.6, 'nota', 79, 0.7], [13.1, 'konus', 'ben', 0.7]],
    ciz(v, t) {
      const YER = [[-300, 330, 270], [430, 640, 270], [700, 800, 220], [860, 960, 180], [1030, 1200, 230], [1270, 1900, 270]];
      const ATLA = [[305, 450, 66, 270, 270], [505, 605, 62, 270, 270], [622, 730, 66, 270, 220], [778, 885, 62, 220, 180], [940, 1055, 46, 180, 230], [1180, 1295, 40, 230, 270]];
      const yuk = (x) => { for (const a of ATLA) if (x > a[0] && x < a[1]) { const p = (x - a[0]) / (a[1] - a[0]); return [v.karis(a[3], a[4], p) - Math.sin(p * PI) * a[2], 1]; } for (const y of YER) if (x >= y[0] && x <= y[1]) return [y[2], 0]; return [270, 1]; };
      const ilk = t < 3.1; let px, py, hv, ac = 0;
      if (ilk) { px = 740 + Math.min(t, 1.75) * 158; [py, hv] = yuk(px); const d = Math.max(0, t - 1.45); if (d > 0) { px = 969 + d * 60; py = 158 + d * d * 420; hv = 1; ac = d * 4; } }
      else { px = 40 + Math.max(0, Math.min(t, 11) - 4) * 188; [py, hv] = yuk(px); if (t > 11) { py = 270 - Math.abs(Math.sin((t - 11) * 4)) * 26 * (t < 14 ? 1 : 0); hv = t < 14; } }
      const ka = Math.min(px, 1230) - 210;
      v.gok('#1c1540', '#5a3f7c', 260); for (let i = 0; i < 40; i++) v.daire(v.rs(i) * 640, v.rs(i + 60) * 190, 0.8 + v.rs(i + 9), 'rgba(255,255,255,0.6)'); v.daire(520, 74, 30, '#f3e6c0'); v.daire(510, 68, 6, '#e2d2a4');
      for (let i = 0; i < 9; i++) { const x = ((i * 130 - ka * 0.3) % 1170 + 1170) % 1170 - 200, h = 70 + v.rs(i) * 70; v.kutu(x, 260 - h, 60, h + 60, '#3a2c62'); for (let q = 0; q < 3; q++) v.kutu(x + q * 23, 250 - h, 14, 14, '#3a2c62'); v.kutu(x + 24, 285 - h, 12, 18, '#e8b95a', 5); }
      const lav = 316 + v.dalga(2, 2); v.kutu(0, lav, 640, 60, '#e8562c'); for (let i = 0; i < 14; i++) v.elips(((i * 50 - ka) % 700 + 700) % 700 - 30, lav + 1, 27, 6 + v.dalga(3, 2, i), '#f98a3a');
      v.grup(-ka, 0, {}, () => {
        for (const y of YER) { const w = y[1] - y[0]; v.kutu(y[0], y[2], w, w < 200 ? 26 : 120, '#6b4a8c', 6); v.kutu(y[0], y[2], w, 9, '#69c26a', 4); for (let i = 0; i < w / 40 - 1; i++) v.kutu(y[0] + 14 + i * 40, y[2] + 15, 16, 6, '#7d5aa0', 3); }
        for (let i = 0; i < 3; i++) v.sekil([538 + i * 14, 270, 545 + i * 14, 250, 552 + i * 14, 270], '#c9d0dc');
        for (const q of [[378, 176], [560, 176], [750, 180], [910, 140], [1110, 190], [1150, 190]]) if (ilk ? q[0] > px : q[0] > px) { v.elips(q[0], q[1], 9 * Math.abs(Math.cos(t * 3)) + 1.5, 9, '#ffd34d'); }
        for (const x of [380, 1000, 1235]) { const p = (t * 0.55 + x * 0.01) % 1; if (Math.abs(px - x) > 70) v.daire(x, 330 - Math.sin(p * PI) * 110, 8, '#ffb347'); }
        v.kutu(1440, 120, 130, 150, '#4b3878'); for (let q = 0; q < 4; q++) v.kutu(1440 + q * 36, 104, 22, 20, '#4b3878'); v.kutu(1478, 196, 54, 74, '#21173d', 26);
        const al = v.ara(11, 11.5); v.isik(1392, 214 - al * 60, 60, '255,220,100', 0.5); yildiz(v, 1392, 214 + v.dalga(3, 4) - al * 74, 24 + al * 10, '#ffd34d', v.dalga(2, 0.2));
        if (py < 400) robot(v, px, py, px * 0.11, hv, ac);
      });
      v.konfeti(11.2, 320, 130);
      if (t > 11.8) { const p = v.ara(11.8, 12.2); v.grup(320, 98, { b: 0.6 + p * 0.4, op: p }, () => { v.kutu(-120, -44, 240, 88, '#2a2050', 14); v.kutu(-114, -38, 228, 76, '#f6ecd2', 11); for (let i = 0; i < 3; i++) { const q = v.ara(12.1 + i * 0.3, 12.4 + i * 0.3); yildiz(v, -64 + i * 64, 2, 27, '#d8caa4'); yildiz(v, -64 + i * 64, 2, 27 * q, '#f2a91e'); } }); }
      v.kutu(14, 12, 124, 28, 'rgba(10,8,30,0.6)', 8); v.yazi(ilk ? 'Deneme 3' : 'Deneme 4', 76, 26.5, 15, '#fff');
      // açık kalmış mikrofon
      const ses = v.icinde(5.2, 6.5) || v.icinde(8.7, 10.2) || v.icinde(13.1, 14) ? 1 : 0; v.kutu(530, 12, 96, 34, 'rgba(10,8,30,0.6)', 8); v.kutu(544, 17, 9, 15, ses ? '#7ee08a' : '#cfd3dc', 5); v.cizgi([540, 27, 543, 34, 548.5, 36, 554, 34, 557, 27], ses ? '#7ee08a' : '#cfd3dc', 2); v.cizgi([548.5, 36, 548.5, 41], '#cfd3dc', 2);
      for (let i = 0; i < 6; i++) { const h = 3 + ses * Math.abs(Math.sin(t * 9 + i * 1.7)) * 19; v.kutu(567 + i * 9, 29 - h / 2, 5, h, ses ? '#7ee08a' : '#8a90a0', 2); }
      v.karart(v.kare([[2.3, 0], [2.7, 1], [3.3, 1], [3.7, 0]]));
      v.soz(5.1, 6.8, 'Yemek hazır!'); v.soz(8.6, 10.4, 'Yemek soğuyor, hadi!'); v.soz(13, 14.8, 'Geldim anne!');
    },
  });

  /* Müzedeki dev iskelet. on: yalnız öndeki bacaklar */
  function iskelet(v, on) {
    const r = '#eadfc4', g = '#cdbf9d';
    const bacak = (x, renk, u) => { const q = u || 0; v.cizgi([x, 128, x - 20, 200 + q * 0.4, x + 4, 256 + q * 0.7, x - 4, 288 + q], renk, 13); v.daire(x - 20, 200 + q * 0.4, 10, renk); v.daire(x + 4, 256 + q * 0.7, 8, renk); v.cizgi([x - 10, 290 + q, x + 26, 290 + q], renk, 9); };
    if (on) { for (const x of [236, 440]) { v.kutu(x - 34, 328, 84, 12, '#8a6f55', 3); bacak(x, r, 36); } return; }
    bacak(276, g); bacak(476, g);
    for (let i = 0; i < 9; i++) { const x = 262 + i * 21, h = 44 + Math.sin(i / 8 * PI) * 26; v.egri([x, 104, x + 13, 104 + h * 0.6, x - 5, 104 + h], g, 5); }
    const n = [-10, 222, 60, 212, 130, 160, 200, 116, 300, 98, 400, 100, 470, 104, 520, 78, 556, 50]; v.egri(n, r, 11);
    for (let i = 0; i < 26; i++) { const p = i / 25 * 8, k = Math.min(7, Math.floor(p)), u = p - k, x = v.karis(n[k * 2], n[k * 2 + 2], u), y = v.karis(n[k * 2 + 1], n[k * 2 + 3], u) + (k > 0 ? 0 : -2); v.cizgi([x, y - 9, x - 3, y - 17], r, 5); }
    v.elips(250, 116, 28, 18, r); v.elips(452, 112, 22, 20, r);
    v.sekil([544, 30, 584, 22, 634, 46, 636, 62, 590, 66, 550, 64], r); v.sekil([556, 72, 628, 72, 622, 82, 562, 84], r); v.daire(580, 42, 7, '#4b4438'); v.daire(618, 50, 3, '#4b4438'); for (let i = 0; i < 6; i++) v.sekil([584 + i * 8, 64, 590 + i * 8, 64, 587 + i * 8, 73], '#fbf6e6');
  }
  function mont(v, x, y, b) { v.grup(x, y, { b: b || 1 }, () => { v.sekil([-14, 0, 14, 0, 19, 42, -19, 42], '#e0862c'); v.cizgi([-13, 4, -21, 32], '#c97220', 9); v.cizgi([13, 4, 21, 32], '#c97220', 9); v.cizgi([0, 3, 0, 41], '#8a4a16', 2); v.elips(0, 1, 11, 5, '#c97220'); }); }

  V.film('okul gezisi videosu', {
    sn: 16, kapak: 7.6, ortam: 'kalabalik',
    ses: [[0.3, 'nota', 67, 0.4], [1, 'nota', 69, 0.4], [1.7, 'nota', 72, 0.4], [2.4, 'nota', 69, 0.5], [3.1, 'nota', 67, 0.5], [5.6, 'adim'], [7, 'adim'], [10.2, 'konus', 'kerem', 0.8], [12.2, 'konus', 'hoca', 0.6]],
    ciz(v, t) {
      const M = { ust: '#e0862c' }, ARK = { ust: '#5f8f3f', sacT: 'kivircik', sac: '#2c1d16' };
      if (t < 5) {   // otobüs, arka sıra
        const z = v.dalga(8, 1.4);
        v.kutu(-60, -60, 760, 480, '#d9dcd6'); v.kutu(-60, -60, 760, 72, '#c3c8c4');
        v.c.save(); v.c.beginPath(); v.c.roundRect(120, 34, 400, 130, 14); v.c.clip(); v.gok('#83c3ec', '#e2f2f8', 110); v.tepe(116, 30, '#8fbf83', 2); v.kutu(100, 112, 440, 60, '#86b565'); v.sekil([300, 112, 340, 112, 520, 170, 120, 170], '#6d7278');
        for (let i = 0; i < 4; i++) { const p = 1 - (t * 0.8 + i / 4) % 1; v.kutu(320 - 5 * p, 112 + p * p * 56, 10 * p, 14 * p * p, '#f4f4ee'); const q = 1 - (t * 0.45 + i / 4) % 1; for (const y of [-1, 1]) v.agac(320 + y * (30 + q * 230), 114 + q * 40, 0.15 + q * 0.6); } v.c.restore();
        for (const x of [-46, 548]) { v.kutu(x, 30, 138, 130, '#eef6fa', 12); for (let i = 0; i < 3; i++) v.elips(((i * 90 + t * 160 * (x < 0 ? -1 : 1)) % 270 + 270) % 270 / 270 * 90 + x + 24, 140, 20, 34, '#9cc68a'); v.kutu(x, 146, 138, 18, '#d9dcd6'); }
        v.kutu(-60, 24, 760, 5, '#e0a030'); v.kutu(-60, 300, 760, 120, '#6b7076');
        v.kutu(40, 156 + z, 560, 120, '#3f5f96', 18); for (let i = 1; i < 4; i++) v.cizgi([40 + i * 140, 166 + z, 40 + i * 140, 262 + z], '#33507f', 3); v.kutu(34, 254 + z, 572, 30, '#4d70ad', 10); v.kutu(48, 284, 544, 34, '#50555c');
        const L = [['ela', 112], ['berke', 250], ['kerem', 390, M], ['ben', 528, ARK]];
        L.forEach((k, i) => { const s = v.dalga(4.4, 1), al = Math.abs(Math.sin(t * 4.4 + (i % 2))) * 14; tut(v, k[0], k[1] + s * 5, 330 + z, { yon: 0, otur: 66, b: 1.18, don: s * 0.035, bas: s * 0.12, yuz: i % 2 ? 'kahkaha' : 'gul', konus: Math.sin(t * 2.2 + i * 1.9) > -0.5, kiy: k[2], sag: i === 1 ? [22, 44 + al] : [-14 + al * 0.6, 2], sol: i === 1 ? [-22, 44 + al] : [14 - al * 0.6, 2] }); });
        for (let i = 0; i < 6; i++) { const p = (t * 0.35 + i / 6) % 1, x = 90 + i * 92 + Math.sin(t * 2 + i) * 8, y = 176 - p * 120; v.grup(x, y, { op: Math.sin(p * PI) }, () => { v.elips(-4, 8, 6, 4.5, '#fff', -0.3); v.cizgi([1, 7, 1, -12, 10, -8], '#fff', 2.6); }); }
      } else {
        const ar = t > 10, zm = v.ara(13.3, 15);
        v.kamera(v.karis(320, 90, zm), v.karis(180, 230, zm), 1 + zm * 0.9, () => {
          v.oda({ duvar: '#c9c2d2', zemin: '#a9a4a0', pencere: false, y: 258 });
          for (const x of [70, 300, 530]) { v.kutu(x - 34, 34, 68, 120, '#b3aabf', 34); v.kutu(x - 34, 100, 68, 100, '#b3aabf'); }
          v.kutu(150, 286, 400, 16, '#8a6f55', 3); iskelet(v, false);
          if (!ar) {
            const kx = v.kare([[5, -50], [7, 62], [7.8, 62], [10, 262]]), yr = (t < 7 || t > 7.8) ? t * 7.5 : undefined, asti = v.ara(7.1, 7.6);
            tut(v, 'hoca', 250 + (t - 5) * 92, 314, { yon: 1, yuru: t * 7, sol: [30, 52], bas: -0.2, yuz: 'gul' });
            tut(v, 'ela', 150 + (t - 5) * 90, 312, { yon: 1, yuru: t * 7.7, bas: -0.35, yuz: 'sas', arka: canta('#7b4fa0') });
            tut(v, 'berke', 60 + (t - 5) * 88, 315, { yon: 1, yuru: t * 7.4 + 1, bas: -0.3, yuz: 'sas', arka: canta('#3c6fb0'), sag: v.icinde(7.6, 9.4) ? [38, 40] : undefined });
            if (asti >= 1) mont(v, 74, 205);
            const j = tut(v, 'kerem', kx, 313, { yon: 1, yuru: yr, bas: asti > 0 && t < 7.9 ? -0.1 : -0.3, yuz: 'gul', arka: canta('#4b5a45') }, asti < 1 ? iki(v, [kx + 28, 252], [74, 212], asti) : null);
            if (asti < 1) mont(v, j.sagEl[0], j.sagEl[1] - 5, 0.95);
            iskelet(v, true);
          } else {
            mont(v, 74, 205); const hx = v.kare([[10, 470], [11.6, 560], [12, 560], [13.6, 470]]), yr = v.icinde(10.2, 11.5) || v.icinde(12.2, 13.5);
            tut(v, 'hoca', hx, 312, { yon: t < 12 ? 1 : -1, yuru: yr ? t * 7 : undefined, sag: [26, 16], bas: 0.12, yuz: 'ciddi', konus: v.icinde(12.2, 13.2) });
            iskelet(v, true);
            const by = v.kare([[10, 200], [12.6, 312]]); tut(v, 'berke', by, 344, { yon: 1, comel: 1, egil: 0.75, bas: 0.3 + v.dalga(3, 0.2), sag: [26, -40 + v.dalga(5, 6)], sol: [14, -44], yuz: 'ciddi' });
            tut(v, 'kerem', 160, 338, { yon: 0, bas: v.dalga(2.4, 0.16), yuz: 'uzgun', konus: v.icinde(10.2, 11.2), sag: v.icinde(10, 11.8) ? [12, 38] : [18, -34 + v.dalga(4, 6)], sol: v.icinde(10, 11.8) ? [-12, 38] : [-18, -34 - v.dalga(4, 6)], bakX: v.dalga(2.4, 2.4) });
            const j = tut(v, 'ela', 392, 346, { yon: 0, egil: 0, bas: 0.12, yuz: 'ciddi', sag: [-6, -26], sol: [4 + v.dalga(6, 5), -20 + v.dalga(6, 7)], bakY: 2 }); v.grup(392, 0, {}, () => { v.kutu(-20, j.sagEl[1] - 2, 40, 44, '#7b4fa0', 9); v.kutu(-14, j.sagEl[1] + 18, 28, 18, '#93679f', 5); v.elips(0, j.sagEl[1], 19, 4, '#4a2f63'); });
          }
        });
        v.karart(Math.max(1 - v.ara(5, 5.4), v.kare([[9.7, 0], [10, 0.9], [10.3, 0]])));
      }
      if (t < 5) v.karart(v.ara(4.7, 5));
      v.soz(10.3, 12, 'Hocam, montum yok!'); v.soz(12.2, 13.5, 'En son nerede çıkardın?');
    },
  });
  /* Sırt çantası (kisi'nin arka seçeneğine verilir) */
  function canta(renk) { return (c) => { c.fillStyle = renk; c.beginPath(); c.roundRect(-37, -146, 26, 50, 9); c.fill(); }; }

  /* Bir yol boyunca L uzunluğuna kadar akan köpük */
  function kopuk(v, yol, L, kal) {
    let u = 0; const n = [yol[0], yol[1]];
    for (let i = 2; i < yol.length && u < L; i += 2) { const a = yol[i - 2], b = yol[i - 1], d = Math.hypot(yol[i] - a, yol[i + 1] - b), p = Math.min(1, (L - u) / d); n.push(a + (yol[i] - a) * p, b + (yol[i + 1] - b) * p); u += d; }
    if (n.length < 4 || L <= 0) return; v.cizgi(n, '#d8402f', kal);
    let g = 0, q = 0; for (let i = 2; i < n.length; i += 2) { const d = Math.hypot(n[i] - n[i - 2], n[i + 1] - n[i - 1]); for (; g < d; g += 7, q++) { const p = g / d; v.daire(v.karis(n[i - 2], n[i], p) + (v.rs(q) - 0.5) * kal * 0.8, v.karis(n[i - 1], n[i + 1], p) + (v.rs(q + 40) - 0.6) * kal * 0.8 + Math.sin(v.t * 3 + q) * 0.8, 3 + v.rs(q + 80) * kal * 0.28, q % 3 ? '#e8604c' : '#f2917f'); } g -= d; }
  }

  V.film('deney kaydı', {
    sn: 14, kapak: 8.6, ortam: 'kalabalik',
    ses: [[1, 'hisirti'], [2, 'hisirti'], [4.2, 'konus', 'ela', 0.6], [4.8, 'su'], [5.6, 'su'], [6.2, 'fisek'], [8.6, 'su'], [9.2, 'bagir', 'ela'], [12, 'konus', 'berke', 0.7]],
    ciz(v, t) {
      v.kamera(320, 196, v.kare([[0, 1.32], [5.4, 1.32], [7.5, 1.08]]), () => {
        v.sinif(); v.sekil([170, 150, 215, 84, 262, 150], '#4d8472'); v.cizgi([206, 96, 216, 76, 226, 92], '#e9a08f', 3); v.cizgi([330, 80, 440, 80], '#cfe0d6', 2.5); v.cizgi([330, 98, 410, 98], '#cfe0d6', 2.5); v.cizgi([330, 116, 430, 116], '#cfe0d6', 2.5);
        const patla = v.ara(6, 6.8), ak = Math.max(0, t - 6.2) * 74, kac = v.ara(9.1, 10), dok = v.ara(4.4, 5), bitti = v.ara(6, 6.5);
        // Ela: önce kaşıkla karbonat, sonra defterleri kaldırır
        const ex = v.karis(262, 178, v.ara(6.6, 7.8)), kasik = v.kare([[0.5, 0], [1.2, 1], [1.8, 0], [2.4, 1], [3, 0]]), eg = v.icinde(6.6, 7.8);
        const eli = kac > 0 ? [[206, v.karis(243, 172, kac)], [150, v.karis(243, 172, kac)]] : t < 3.2 ? [iki(v, [292, 232], [303, 176], kasik), [238, 236]] : t < 6.4 ? [[282, 238], [238, 238]] : [null, null];
        const e = tut(v, 'ela', ex, 318, { yon: 0, yuru: eg ? t * 9 : undefined, yuz: t < 4.4 ? 'gul' : t < 6 ? 'ciddi' : t < 12 ? 'sas' : 'uzgun', bakX: t > 3 && t < 9 ? 2 : 0, konus: v.icinde(4.2, 5) || v.icinde(9.2, 10) }, eli[0], eli[1]);
        const bx = v.karis(384, 432, v.ara(6.2, 7)), bh = t < 3.2 ? [410, 236] : t < 6 ? iki(v, [366, 226], [346, 172], v.ara(3.4, 4.3)) : [v.karis(346, 414, bitti), v.karis(172, 230, bitti)];
        const b = tut(v, 'berke', bx, 318, { yon: 0, yuz: t < 6 ? 'gul' : t < 9 ? 'sas' : 'kahkaha', konus: v.icinde(12, 13), bakX: t > 6 && t < 11 ? -2 : 0, sag: t > 9 ? [16, 34] : [10, -34] }, null, bh);
        v.kutu(96, 246, 448, 14, '#c9a06c', 4); v.kutu(116, 260, 11, 110, '#8a96a0'); v.kutu(513, 260, 11, 110, '#8a96a0'); v.kutu(104, 260, 432, 20, '#a8804f');
        // karton yanardağ
        v.elips(322, 247, 80, 6, 'rgba(60,40,20,0.25)'); v.sekil([252, 246, 304, 182, 340, 182, 392, 246], '#9a7348'); v.sekil([304, 182, 318, 200, 326, 190, 340, 182], '#7a5836'); v.cizgi([290, 206, 276, 232], '#84603a', 4); v.cizgi([352, 208, 366, 236], '#84603a', 4); v.cizgi([326, 206, 322, 238], '#84603a', 4); v.elips(322, 182, 18, 5, '#4a3322'); for (const x of [268, 376]) v.sekil([x - 9, 246, x, 226, x + 9, 246], '#4f8a4a');
        // kaşık ve toz
        if (t < 3.2) { const s = e.sagEl; v.cizgi([s[0], s[1], s[0] + 16, s[1] - 3], '#b9bfc6', 3); v.elips(s[0] + 19, s[1] - 3, 7, 4, '#d3d8de'); if (kasik < 0.6 || t < 0.9) v.elips(s[0] + 19, s[1] - 6, 5, 3, '#fff'); for (const a of [1.2, 2.4]) { const p = (t - a) / 0.4; if (p > 0 && p < 1) for (let i = 0; i < 6; i++) v.daire(320 + (v.rs(i) - 0.5) * 12, 174 + p * 10 * v.rs(i + 4) * 2, 2, 'rgba(255,255,255,' + (1 - p * 0.6) + ')'); } v.kutu(222, 226, 26, 20, '#e8eef2', 4); v.kutu(222, 232, 26, 8, '#5a9fc8'); }
        // sirke şişesi
        const s = b.solEl; v.grup(s[0], s[1], { aci: -v.ara(3.6, 4.4) * 2.05 * (1 - bitti) }, () => { v.kutu(-10, -16, 20, 36, 'rgba(236,222,170,0.95)', 5); v.kutu(-10, 0 - (t > 4.4 ? -8 : 0), 20, t > 5.6 ? 6 : 14, '#d9b95a', 4); v.kutu(-4.5, -28, 9, 13, 'rgba(236,222,170,0.95)', 2); });
        if (dok > 0 && t < 6.1) v.egri([s[0] - 24, s[1] - 13, s[0] - 27, s[1] - 6, 322, 184], '#e3c96f', 6);
        // köpük
        const top = Math.sin(v.sinir((t - 6) / 7, 0, 1) * PI) * 26 * patla; if (patla > 0) { kopuk(v, [322, 180, 296, 194, 256, 244, 110, 246, 98, 252, 98, 350], ak, 15); kopuk(v, [322, 180, 346, 194, 390, 244, 532, 246, 544, 254, 544, 350], ak * 1.1, 15); kopuk(v, [322, 182, 324, 236, 330, 252, 330, 356], ak * 0.6, 17); for (let i = 0; i < 16; i++) v.daire(322 + (v.rs(i) - 0.5) * 38, 182 - v.rs(i + 20) * top - v.dalga(5, 2, i), 5 + v.rs(i + 7) * 6, i % 3 ? '#e8604c' : '#f2917f'); }
        if (patla > 0 && t < 8.6) for (let i = 0; i < 9; i++) { const p = (t * 1.1 + i / 9) % 1; v.daire(322 + (v.rs(i) - 0.5) * 90 * p, 172 - Math.sin(p * PI) * (20 + v.rs(i + 3) * 28), 3.4 * (1 - p * 0.5), '#e8604c'); }
        // defterler
        const dy = kac > 0 ? (e.sagEl[1] + e.solEl[1]) / 2 : 240; for (let i = 0; i < 3; i++) v.kutu((kac > 0 ? (e.sagEl[0] + e.solEl[0]) / 2 : 178) - 27, dy + 2 - i * 7, 54, 7, ['#3c6fb0', '#e0a52e', '#5fae5b'][i], 2); if (kac > 0) { v.daire(e.sagEl[0], e.sagEl[1], 5.6, '#dba57e'); v.daire(e.solEl[0], e.solEl[1], 5.6, '#dba57e'); }
      });
      v.soz(4.1, 5.6, 'Ölçseydin Berke!'); v.soz(9.2, 10.8, 'Defterler!'); v.soz(11.9, 13.7, 'Çok mu koyduk?');
    },
  });

  const sandvic = (v, x, y) => { v.golge(x, y + 2, 20); v.elips(x, y, 22, 5, '#fff'); v.sekil([x - 16, y - 2, x + 16, y - 2, x + 12, y - 8, x - 12, y - 8], '#e3b678'); v.kutu(x - 17, y - 10, 34, 3, '#6fae4a', 2); v.kutu(x - 15, y - 13, 30, 3, '#d8483a', 1); v.kutu(x - 16, y - 21, 32, 9, '#e9c08a', 4); };
  const karinca = (v, x, y, f) => { for (const q of [-2, 0, 2]) v.cizgi([x + q, y, x + q + Math.sin(f + q) * 1.2, y + 2.6], '#1f1713', 0.6); v.daire(x - 2.6, y - 1, 1.9, '#2b1e18'); v.daire(x, y - 1.2, 1.3, '#2b1e18'); v.daire(x + 2.5, y - 1.4, 1.6, '#2b1e18'); };
  const sepet = (v, x, y) => { v.egri([x - 20, y - 24, x - 16, y - 52, x + 16, y - 52, x + 20, y - 24], '#9a6a38', 4); v.sekil([x - 26, y - 26, x + 26, y - 26, x + 21, y, x - 21, y], '#c08a4e'); for (let i = 0; i < 3; i++) v.cizgi([x - 23, y - 20 + i * 7, x + 23, y - 20 + i * 7], '#a06f38', 1.6); v.kutu(x - 28, y - 29, 56, 6, '#a8743c', 3); };

  V.film('piknik', {
    sn: 16.5, kapak: 6.6, ortam: 'bahce',
    ses: [[0.8, 'hisirti'], [1.7, 'hisirti'], [4.5, 'konus', 'dede', 0.9], [6, 'hisirti'], [6.8, 'hisirti'], [9.9, 'pop'], [10.9, 'pop'], [14.2, 'bagir', 'ben'], [15.2, 'gul', 'dede']],
    ciz(v, t) {
      const cek = v.ara(5.7, 7.4), ox = 250 + cek * 160, gx = v.kare([[2.6, 256], [4.6, 412]]), zm = v.ara(11.6, 12.5);
      v.kamera(v.karis(320, 430, zm), v.karis(180, 236, zm), v.kare([[11.6, 1], [12.5, 2.4], [13.4, 2.4], [14.1, 1.55]]), () => {
        v.gok(); v.bulut(200 + t * 2, 50, 0.9); v.bulut(500 + t * 2, 84, 0.7); v.tepe(196, 60, '#9fcb8a', 2); v.kutu(-60, 192, 760, 46, '#7cc0d8'); for (let i = 0; i < 12; i++) { const x = (v.rs(i) * 740 + t * 6) % 740 - 40; v.cizgi([x, 198 + (i % 5) * 8, x + 26, 198 + (i % 5) * 8], 'rgba(255,255,255,0.45)', 1.6); }
        v.cimen(234, '#93c86a', '#62a04a'); for (let i = 0; i < 12; i++) { const x = 380 + i * 17 + v.rs(i) * 8; v.cizgi([x, 240, x + v.dalga(1.3, 3, i), 206 - v.rs(i + 5) * 14], '#5d8f42', 2.4); if (i % 3 === 0) v.elips(x + v.dalga(1.3, 3, i), 204, 2.6, 7, '#8a5f3c'); }
        v.elips(gx, 304, 152, 34, 'rgba(25,70,35,0.32)'); v.sekil([88, 268, 108, 268, gx + 20, 306, gx - 40, 312], 'rgba(25,70,35,0.25)'); v.agac(98, 270, 1.75);
        // örtü
        const ser = v.ara(0.4, 2), X = ox, tutu = v.icinde(5.6, 7.45) ? Math.min(v.ara(5.6, 5.8), 1 - v.ara(7.25, 7.45)) : 0, ucY = 296 - tutu * 42, dl = (1 - ser) * 26, kc = (a, b) => { const uz = v.karis(0.22, 1, ser); return [v.karis(X - 118 + (b ? -14 : 12), X + 118 + (b ? 14 : -12), a * uz), (b ? 324 : 286) - Math.sin(a * PI) * dl * (1 + v.dalga(6, 0.5)) - (a > 0.8 ? tutu * 42 * (a - 0.8) / 0.2 : 0)]; };
        for (let i = 0; i < 8; i++) for (let q = 0; q < 3; q++) { const f = (a, b) => { const u = kc(a, 0), w = kc(a, 1); return iki(v, u, w, b); }, a = i / 8, n = (i + 1) / 8, p = [f(a, q / 3), f(n, q / 3), f(n, (q + 1) / 3), f(a, (q + 1) / 3)]; v.sekil([].concat(...p), (i + q) % 2 ? '#fbf4ea' : '#d8564a'); }
        const ayak = (t >= 4.9 && t < 7.7), oturur = t > 2.9 && !ayak, yr = v.icinde(5.7, 7.4) ? t * 7 : undefined;
        // anne serer, oturur, kalkar
        if (t < 2.9) { const u = kc(0, 0), w = kc(0, 1); tut(v, 'anne', 104, 320, { yon: 1, egil: v.karis(0.25, 0.75, ser), yuz: 'gul', kiy: { alt: '#5b6a8a' } }, t < 2.4 ? [w[0], w[1] - 4] : null, t < 2.4 ? u : null); sepet(v, 60, 330); }
        const dedeX = X + 176;
        if (oturur) {
          v.golge(X - 74, 316, 34); tut(v, 'dede', X + 6, 298, { yon: 0, yerde: 1, yuz: t > 14.6 ? 'kahkaha' : 'gul', bakY: t > 9 && t < 13 ? 0 : 0, konus: t < 4.9 && t > 4.4, sag: t > 4.2 && t < 4.9 ? [34, 34] : [14, -40], sol: [-14, -40] });
          sepet(v, X - 40, 298); tut(v, 'anne', X - 84, 318, { yon: 1, yerde: 1, yuz: 'gul', kiy: { alt: '#5b6a8a' }, sag: t > 14 ? [20, 4] : [30, -30], sol: [-26, -46] });
        } else if (ayak) {
          tut(v, 'dede', dedeX, 318, { yon: -1, yuru: yr === undefined ? undefined : -yr, egil: yr ? 0.12 : 0.2, yuz: 'ciddi', konus: t < 5.8 }, tutu > 0 ? [X + 128, ucY - 6] : null, tutu > 0 ? [X + 108, ucY - 24] : null);
          const a = tut(v, 'anne', X - 160, 316, { yon: 1, yuru: yr, yuz: 'normal', kiy: { alt: '#5b6a8a' }, sag: [16, -52] }); sepet(v, a.sagEl[0], a.sagEl[1] + 50);
        } else if (t < 2.9) tut(v, 'dede', v.karis(560, 400, v.ara(0.6, 2.4)), 318, { yon: -1, yuru: v.icinde(0.6, 2.4) ? t * 7 : undefined, yuz: 'gul', sag: v.icinde(0.6, 2.4) ? undefined : [30, 0] });
        // ben: otur, kalk, sandviçi bırak, top oyna, dön
        const topta = v.ara(8.8, 9.7), don = v.ara(13.2, 14);
        if (t < 2.9) tut(v, 'ben', v.karis(650, 480, v.ara(1, 2.6)), 322, { yon: -1, yuru: t < 2.6 ? t * 9 : undefined, yuz: 'gul' });
        else if (oturur && t < 8.5) { const j = tut(v, 'ben', X + 86, 318, { yon: -1, yerde: 1, yuz: 'gul', egil: v.icinde(8, 8.5) ? 0.3 : 0 }, t > 7.7 ? iki(v, [X + 58, 268], [X + 40, 302], v.ara(8, 8.4)) : null); if (t > 7.7) sandvic(v, j.sagEl[0] - 8, j.sagEl[1] + 4); }
        else if (ayak) tut(v, 'ben', X - 214, 322, { yon: 1, yuru: yr, yuz: 'normal' });
        else if (t < 13.2) { const bx = v.karis(X + 86, 586, topta); tut(v, 'ben', bx, v.karis(318, 262, topta), { yon: topta < 1 ? 1 : -1, b: 1 - topta * 0.12, yuru: topta < 1 ? t * 11 : undefined, kos: 1, ayS: topta >= 1 ? [10 + Math.max(0, v.dalga(6, 26)), Math.max(0, v.dalga(6, 18))] : undefined, yuz: 'gul' }); const p = Math.abs(Math.sin(t * 3)); v.top(v.karis(540, 552, p), 254 - p * 36 * topta, 9, null, t * 4); }
        else tut(v, 'ben', v.karis(586, 512, don), v.karis(262, 314, don), { yon: -1, yuru: don < 1 ? t * 11 : undefined, kos: don < 1, comel: don >= 1, egil: don >= 1 ? 0.35 : 0, yuz: don < 1 ? 'gul' : t < 15.2 ? 'sas' : 'uzgun', konus: v.icinde(14.2, 15), sag: don >= 1 ? [30, 14] : undefined, sol: don >= 1 ? [24, 20] : undefined });
        if (t > 8.4) {
          if (t > 8.5) sandvic(v, 440, 306);
          for (let i = 0; i < 42; i++) { const s = (t - 8.8) * 95 - i * 11; if (s < 0) continue; const Y = [[232, 352], [300, 336], [360, 318], [420, 309]]; let k = 0, r = s; while (k < 3) { const d = Math.hypot(Y[k + 1][0] - Y[k][0], Y[k + 1][1] - Y[k][1]); if (r < d) break; r -= d; k++; }
            if (k < 3) { const d = Math.hypot(Y[k + 1][0] - Y[k][0], Y[k + 1][1] - Y[k][1]); karinca(v, v.karis(Y[k][0], Y[k + 1][0], r / d), v.karis(Y[k][1], Y[k + 1][1], r / d) + v.dalga(9, 0.8, i), t * 20 + i); }
            else { const a = r * 0.028 + v.rs(i) * 6; karinca(v, 440 + Math.sin(a) * 14, 305 - (i % 4) * 6 + Math.cos(a * 1.7) * 1.5, t * 20 + i); } }
        }
      });
      v.soz(4.4, 5.9, 'Kalkın, gölge kaçtı.'); v.soz(14.1, 15.8, 'Sandviçim!');
    },
  });

  /* Kanatlı şişe roket: (x,y) ağzının yere bakan ucu */
  function roket(v, x, y, aci, su, b) {
    v.grup(x, y, { aci: aci, b: b || 1 }, () => { v.sekil([-11, -26, -25, -4, -23, -30], '#e2574c'); v.sekil([11, -26, 25, -4, 23, -30], '#e2574c'); v.kutu(-4, -9, 8, 10, '#cfe6ef', 2); v.kutu(-13, -72, 26, 64, 'rgba(196,228,240,0.92)', 10); if (su > 0) v.kutu(-12, -10 - 24 * su, 24, 24 * su, '#4aa3cf', 7); v.sekil([-13, -64, 0, -92, 13, -64], '#f2b632'); v.kutu(-13, -52, 26, 7, '#e2574c'); v.kutu(-9, -62, 4, 40, 'rgba(255,255,255,0.6)', 2); });
  }

  V.film('roket denemesi', {
    sn: 14, kapak: 7.32, ortam: 'bahce',
    ses: [[0.8, 'su'], [4.3, 'gicir'], [5, 'gicir'], [5.7, 'gicir'], [6.4, 'gicir'], [7, 'fisek'], [7.25, 'su'], [7.7, 'bagir', 'berke'], [10.4, 'konus', 'kerem', 0.7], [12.2, 'konus', 'berke', 0.6]],
    ciz(v, t) {
      const U = 7, kalk = t > U, h = kalk ? Math.pow(t - U, 1.5) * 330 : 0, yuk = v.kare([[7.15, 0], [8, 250], [9, 270], [9.9, 0]]), isl = v.ara(7.05, 7.5);
      v.gok('#5aa9e6', '#d9effa', 260 + yuk * 0.4); v.bulut(150 + t * 3, 70 + yuk * 0.25, 1.1); v.bulut(470 + t * 2, 40 + yuk * 0.4, 1); v.bulut(300 + t * 2, -90 + yuk * 0.6, 1.3); v.bulut(90, -120 + yuk * 0.7, 0.8);
      v.grup(0, yuk, {}, () => {
        v.tepe(232, 46, '#a4cf8c', 1); v.agac(60, 250, 1.15); v.agac(594, 246, 1, '#5a9d4a'); v.cimen(228);
        v.elips(330, 314, 130, 14, 'rgba(60,110,190,' + 0.22 * isl + ')');
        // fırlatma tahtası ve pompa
        v.kutu(306, 300, 60, 9, '#8a6a48', 2); v.kutu(328, 286, 16, 15, '#6b7480', 3); v.egri([236, 308, 268, 322, 300, 316, 330, 296], '#30343c', 4);
        const po = t < 4 ? 0 : t < 6.9 ? (1 - Math.cos((t - 4) / 0.725 * 2 * PI)) / 2 : 0, py = 256 - 20 * po;
        v.kutu(218, 304, 40, 6, '#4a505a', 2); v.kutu(233, 262, 10, 44, '#d8483a', 3); v.cizgi([238, 264, 238, py], '#c9ced6', 4); v.cizgi([224, py, 252, py], '#30343c', 6);
        // Kerem: su doldurur, roketi yerleştirir, uzaklaşıp kulağını kapatır
        const koy = v.ara(2.6, 3.5), git = v.ara(3.8, 5), kx = v.karis(404, 520, git), dol = v.ara(0.5, 2.1), bos = t < 2.4;
        const sise = bos ? [372, 268] : iki(v, [372, 268], [336, 288], koy);
        const ker = tut(v, 'kerem', kx, 316, { yon: t > 3.8 && t < 5 ? 1 : -1, yuru: git > 0 && git < 1 ? t * 9 : undefined, egil: bos ? 0.08 : t < 3.8 ? v.karis(0.08, 0.5, koy) : 0, yuz: t < 6.8 ? 'gul' : t < 9.8 ? 'sas' : 'normal', bas: v.icinde(7.2, 9.6) ? -0.45 : t > 9.8 ? v.dalga(2.2, 0.16) - 0.12 : 0, konus: v.icinde(10.4, 11.4), sag: t > 5.2 && t < 7.1 ? [12, 20] : t > 10 && t < 11.8 ? [28, 38] : undefined, sol: t > 5.2 && t < 7.1 ? [2, 22] : undefined }, t < 2.3 ? [394, 210] : t < 3.8 ? [sise[0] + 10, sise[1] - 40] : null, t < 3.8 ? [sise[0] + 12, sise[1] - 20] : null);
        if (t < 3.7) roket(v, sise[0], bos ? sise[1] - 64 : sise[1] - (1 - koy) * 64, bos ? PI : PI * (1 - v.ara(2.4, 3)), bos ? 0 : v.ara(2.7, 3), 0.8);
        if (bos) { v.grup(372, 204, {}, () => v.kutu(-9, 58 - 26 * dol, 18, 26 * dol, 'rgba(74,163,207,0.8)', 4)); if (t < 2.3) { v.grup(ker.sagEl[0], ker.sagEl[1], { aci: -0.9 * v.ara(0.2, 0.6) * (1 - v.ara(2, 2.3)) }, () => { v.kutu(-11, -20, 20, 26, '#7fb5d8', 4); v.cizgi([10, -14, 16, -10, 16, 0, 9, 3], '#5c93b8', 3); }); if (v.icinde(0.5, 2.1)) v.egri([377, 198, 373, 200, 372, 207], '#8fd0ee', 4); } }
        if (t >= 3.7 && !kalk) roket(v, 336 + (t > 6 ? v.dalga(18, 0.7) : 0), 288, 0, 1, 0.8);
        // Berke: pompalar, ıslanır
        const kork = t > 7.08; const b = tut(v, 'berke', 196, 318, { yon: 1, egil: t < 7 ? (t > 3.6 ? 0.34 - po * 0.12 : 0.05) : v.kare([[7, 0.2], [7.3, -0.12], [9.8, 0]]), yuz: t < 7.05 ? 'gul' : t < 9.8 ? 'kork' : t < 12 ? 'normal' : 'kahkaha', konus: v.icinde(12.2, 13), bas: t > 9.8 && t < 12 ? -0.2 : 0, bakX: 0, sag: kork ? (t < 8.2 ? [26, 24] : [18, -44]) : t < 3.6 ? [14, -48] : undefined, sol: kork ? (t < 8.2 ? [22, 34] : [-14, -46]) : undefined, kiy: isl > 0.5 ? { ust: '#a94f26', alt: '#434c5a', sac: '#4b2c15' } : null }, t > 3.6 && t < 7.05 ? [246, py - 2] : null, t > 3.6 && t < 7.05 ? [231, py - 2] : null);
        if (isl > 0.5) for (let i = 0; i < 9; i++) { const p = (t * 0.9 + v.rs(i)) % 1; v.elips(172 + i * 6, v.karis(b.bas[1] + 14, 316, p * p), 1.8, 3.4, '#8fd0ee'); }
        if (kalk) {   // su boşalması
          const g = t - U; for (let i = 0; i < 90; i++) { const dg = v.rs(i) * 0.75, q = g - dg; if (q < 0 || q > 0.9) continue; const a = v.karis(-1.25, 0.35, Math.pow(v.rs(i + 200), 0.8)), hz = 150 + v.rs(i + 90) * 170, x = 336 + Math.sin(a) * hz * q * (a < 0 ? 1.15 : 0.7), y = Math.min(312, 280 - Math.max(0, h * 0.35 * (dg < 0.2 ? 1 : 0.6)) * 0.4 - Math.cos(a) * hz * 0.5 * q + 420 * q * q); v.elips(x, y, 4 + v.rs(i + 40) * 5, 4 + v.rs(i + 41) * 4, i % 3 ? 'rgba(130,200,235,0.85)' : 'rgba(230,246,252,0.9)'); }
          if (g < 0.5) v.sekil([330, 288 - h, 342, 288 - h, 372, 300, 290, 300], 'rgba(200,232,246,' + (0.8 - g * 1.6) + ')');
          for (let i = 0; i < 12; i++) { const q = v.sinir((g - 0.25 - v.rs(i) * 0.25) / 0.5, 0, 1); if (q > 0 && q < 1) v.daire(200 + (v.rs(i + 3) - 0.5) * 110 * q, 200 + v.rs(i + 6) * 60 - Math.sin(q * PI) * 40, 4.5 * (1 - q * 0.6), '#d5f0fa'); }
        }
      });
      if (kalk && t < 9.2) { const g = t - U, ry = 288 - h + yuk, b = 0.8 * (1 - v.sinir((g - 0.35) / 1.5, 0, 0.93)), yy = ry < 60 || g > 0.4 ? v.kare([[7.4, 205], [8, 150], [9.1, 62]]) : ry, x = 336 + v.sinir(g - 0.4, 0, 3) * 46; if (g < 2) { for (let i = 1; i < 7; i++) v.daire(x - i * 4 * b, yy + i * 15 * b, 5 * b, 'rgba(230,246,252,' + (0.8 - i * 0.12) + ')'); roket(v, x, yy, 0.22, 0, Math.max(0.05, b)); } }
      v.soz(10.3, 12, 'Nereye gitti?'); v.soz(12.1, 13.8, 'Suyu burada kaldı.');
    },
  });

  /* Küçük bisiklet; pedal: çevirme açısı. Defne'nin oturacağı yer (x-12, y) */
  function bisiklet(v, x, y, ped, tek) {
    for (const q of [-30, 30]) { v.c.strokeStyle = '#2f343c'; v.c.lineWidth = 4.5; v.c.beginPath(); v.c.arc(x + q, y - 19, 17, 0, 7); v.c.stroke(); for (let i = 0; i < 4; i++) { const a = tek + i * PI / 4; v.cizgi([x + q - Math.cos(a) * 15, y - 19 - Math.sin(a) * 15, x + q + Math.cos(a) * 15, y - 19 + Math.sin(a) * 15], 'rgba(200,205,212,0.9)', 1); } v.daire(x + q, y - 19, 3, '#9aa1a9'); }
    v.cizgi([x - 30, y - 19, x - 13, y - 40, x + 21, y - 42, x - 3, y - 19, x - 30, y - 19], '#e2574c', 4.5); v.cizgi([x - 3, y - 19, x - 14, y - 46], '#e2574c', 4.5); v.cizgi([x + 30, y - 19, x + 20, y - 56], '#e2574c', 4.5); v.cizgi([x + 20, y - 56, x + 13, y - 58], '#2f343c', 5); v.elips(x - 14, y - 47, 11, 4, '#2f343c');
    v.cizgi([x - 3 - Math.cos(ped) * 8, y - 19 - Math.sin(ped) * 8, x - 3 + Math.cos(ped) * 8, y - 19 + Math.sin(ped) * 8], '#6b7480', 3.5); v.kutu(x + 26, y - 53, 16, 12, '#c98f55', 3);
  }
  const kaskCiz = (v, r) => () => { v.elips(0, -9, 28, 21, r); v.kutu(-28, -10, 56, 5, v.koyu(r, 0.2), 2); v.elips(-4, -20, 9, 4, v.koyu(r, -0.3)); };

  V.film('yeni video', {
    sn: 15, kapak: 6.6, salla: 1.4, ortam: 'bahce',
    ses: [[1.2, 'konus', 'baba', 0.4], [2.6, 'hav'], [4.4, 'vinn'], [5.3, 'konus', 'baba', 1.2], [7.6, 'hav'], [8.8, 'bagir', 'defne'], [10.4, 'gul', 'defne'], [12, 'can'], [13, 'alkis', 1.6]],
    ciz(v, t) {
      const yol = v.kare([[1.6, 0], [3.4, 170], [11, 1330], [12.6, 1420]]), sal = v.icinde(8, 10) ? 1 : v.icinde(4.4, 5.6) ? 0.6 : 0.15;   // kaydırma
      v.gok(); v.bulut(((120 - yol * 0.06) % 760 + 760) % 760 - 60, 56, 1); v.bulut(((500 - yol * 0.06) % 760 + 760) % 760 - 60, 88, 0.8); v.tepe(228, 46, '#a4cf8c', 1); v.cimen(224);
      const kay = (n, ara, h, f) => { for (let i = 0; i < n; i++) f((((i * ara - yol * h) % (n * ara)) + n * ara) % (n * ara) - 100, i); };
      kay(4, 250, 0.7, (x, i) => v.agac(x, 246, 1 + v.rs(i) * 0.3, i % 2 ? '#5a9d4a' : null));
      v.kutu(-60, 232, 760, 5, '#f4efe4'); v.kutu(-60, 250, 760, 5, '#f4efe4'); kay(20, 44, 1, (x) => { v.kutu(x, 222, 11, 44, '#fbf7ee', 3); }); kay(9, 110, 1, (x, i) => v.cicek(x, 276, 0.9, ['#e0506e', '#f2b632', '#b06ac0'][i % 3]));
      v.kutu(-60, 284, 760, 60, '#d9c7a2'); v.kutu(-60, 284, 760, 4, '#c5b189'); kay(14, 62, 1, (x, i) => v.elips(x, 296 + v.rs(i) * 38, 5, 2, '#c0ab82'));
      for (const q of [0, 26]) { v.cizgi([70 + q - yol, 280, 78 + q - yol, 262, 92 + q - yol, 270], '#9aa1a9', 3); v.daire(92 + q - yol, 272, 8, '#2f343c'); v.daire(92 + q - yol, 272, 3.5, '#d8dce0'); }   // sökülmüş yardımcı tekerler
      const dx = v.kare([[1.6, 300], [4, 330], [11.2, 330], [13.6, 790]]), y = 322, ped = yol * 0.045 + (dx - 330) * 0.05, a = v.dalga(6, 0.05) * sal;
      // Karamel gibi değil: komşunun köpeği
      const kx = v.kare([[2, -80], [4, 190], [6, 440], [9, 452], [11.4, 440], [14, 900]]); v.kopek(kx, 292, { yon: 1, b: 0.72, renk: '#8c6a4c', yuru: t * 13, dil: 1 });
      // baba: önce tutar, bırakır, el sallayarak geride kalır; sonda alkışla yetişir
      const bir = v.ara(4.5, 5), bx = v.kare([[1.6, 238], [4, 268], [4.6, 262], [8.2, 40], [9.4, -90], [11.6, -90], [13.4, 210]]), kos = v.icinde(1.7, 8.8) || v.icinde(11.4, 13.4);
      const baba = () => tut(v, 'baba', bx, 326, { yon: 1, yuru: kos ? t * (t > 5.4 && t < 9 ? 7 : 10) : undefined, kos: kos && t < 5.4 || t > 11, egil: v.karis(0.32, 0, bir), yuz: t > 5 ? 'kahkaha' : 'gul', konus: v.icinde(1.2, 1.7) || v.icinde(5.2, 7.2), sag: bir > 0.3 ? (t > 13 ? [22 + v.dalga(16, 8), 10] : [26 + v.dalga(7, 10), 50]) : undefined, sol: bir > 0.3 ? (t > 13 ? [30 - v.dalga(16, 8), 10] : [-26 + v.dalga(7, 10, 2), 48]) : undefined }, bir <= 0.3 ? [dx - 25, y - 48] : null, t < 1.6 ? [dx + 12, y - 60] : null);
      baba();
      v.grup(dx, y, { aci: a }, () => { v.golge(0, 2, 46); bisiklet(v, 0, 0, ped, yol * 0.05 + dx * 0.05); const ay = (f) => [(9 + Math.cos(f) * 8) / 0.6, (14 - Math.sin(f) * 8) / 0.6]; const arka = v.icinde(8.2, 9.3); tut(v, 'defne', -12, 0, { yon: 1, otur: 84, egil: 0.16, ayS: ay(ped), ayA: ay(ped + PI), bas: arka ? -0.3 : 0.02, yuz: t < 4 ? 'ciddi' : t < 8.2 ? 'gul' : t < 9.8 ? 'sas' : 'kahkaha', bakX: arka ? -2.6 : 0, konus: v.icinde(8.7, 9.7), kafaUstu: kaskCiz(v, '#5a8fd0') }, [17, -59], [15, -58]); });
      v.soz(5.2, 7.4, 'Tutuyorum kızım, tutuyorum!'); v.soz(8.6, 10.2, 'Baba, sesin uzaktan geliyor!');
    },
  });

  /* Kumdan kale; e: erime (0..1) */
  function kale(v, x, y, e) {
    const K = '#dfbd80', A = '#cba568', B = '#ecd09a', kul = (dx, w, h) => {
      const hh = h * (1 - e * 0.72), ww = w * (1 + e * 0.5); v.sekil([x + dx - ww / 2 - 3, y, x + dx - w / 2 + e * 6, y - hh, x + dx + w / 2 - e * 6, y - hh, x + dx + ww / 2 + 3, y], K); v.sekil([x + dx + ww * 0.12, y, x + dx + w * 0.12, y - hh, x + dx + w / 2 - e * 6, y - hh, x + dx + ww / 2 + 3, y], A);
      if (e < 0.4) { for (let i = 0; i < 3; i++) v.kutu(x + dx - w / 2 + i * w * 0.38, y - hh - 7 * (1 - e * 2), w * 0.24, 8, B, 1); v.kutu(x + dx - 3, y - hh * 0.68, 6, 11, '#a5834c', 3); } else v.elips(x + dx, y - hh, w * 0.42, 7, K);
    };
    const wh = 40 * (1 - e * 0.75); v.kutu(x - 100, y - wh, 200, wh + 3, K, 4); if (e < 0.4) for (let i = 0; i < 9; i++) v.kutu(x - 92 + i * 21, y - wh - 6, 11, 8, B, 1); kul(-44, 34, 84); kul(44, 34, 84); kul(-104, 40, 66); kul(104, 40, 66); kul(0, 54, 58);
    if (e < 0.95) { v.kutu(x - 45, y - 84 * (1 - e * 0.72) - 34, 2.4, 34, '#8a6a48'); v.sekil([x - 43, y - 84 * (1 - e * 0.72) - 34, x - 22 + v.dalga(4, 2), y - 84 * (1 - e * 0.72) - 27, x - 43, y - 84 * (1 - e * 0.72) - 19], '#d8483a'); }
    v.grup(x, y - 1 + e * 5, { aci: e * 0.8 }, () => { v.c.fillStyle = '#f3dfe0'; v.c.beginPath(); v.c.moveTo(-6, 0); v.c.quadraticCurveTo(-26, -20, 0, -31); v.c.quadraticCurveTo(26, -20, 6, 0); v.c.fill(); for (const q of [-12, -6, 0, 6, 12]) v.cizgi([q * 0.3, -2, q, -26 + Math.abs(q) * 0.7], '#d2a9ae', 1.5); });
  }

  V.film('kum kalesi', {
    sn: 15, kapak: 9.5, ortam: 'deniz',
    ses: [[1.2, 'konus', 'ben', 0.9], [4, 'marti'], [7.6, 'adim'], [8.1, 'adim'], [8.7, 'bagir', 'defne'], [9.8, 'su'], [10.4, 'su'], [12.8, 'konus', 'defne', 0.8]],
    ciz(v, t) {
      const z = v.kare([[5.2, 2.05], [6.8, 1]]), mx = v.kare([[0.6, 168], [5, 390], [6.8, 320]]), er = v.ara(9.9, 11.4);
      const on = v.kare([[6.8, 548], [7.8, 520], [8.8, 566], [10.3, 44], [10.9, 36], [12.8, 560], [14.6, 530]]) + v.dalga(1.2, 6);   // dalganın ucu
      v.kamera(mx, v.karis(180, 262, v.sinir(z - 1, 0, 1)), z, () => {
        v.gok('#58b0ea', '#dff3fb', 170); v.bulut(120 + t * 2, 54, 1); v.bulut(440 + t * 1.5, 80, 0.8); v.deniz(158, '#4aa3cf', '#3c93c0'); v.marti(420 - t * 12, 70, 0.9, 1); v.marti(470 - t * 12, 88, 0.7, 2);
        v.kutu(-60, 214, 760, 220, '#f2dcae'); v.egri([-60, 214, 100, 210 + v.dalga(1.1, 2), 300, 216, 480, 211 - v.dalga(1.1, 2), 700, 214], '#fff', 5); for (let i = 0; i < 50; i++) v.daire(v.rs(i) * 700 - 30, 228 + v.rs(i + 70) * 130, 1.3, 'rgba(160,120,60,0.35)');
        v.sekil([92, 214, 96, 130, 100, 214], '#fff'); v.sekil([30, 146, 96, 104, 164, 146], '#e2574c'); v.sekil([74, 146, 96, 104, 118, 146], '#fff'); v.kutu(40, 220, 90, 12, '#5a9fc8', 3);
        const isl = v.kare([[9, 0], [10.3, 1]]); if (isl > 0) v.sekil([60 + (1 - isl) * 500, 250, 700, 238, 700, 400, 20 + (1 - isl) * 500, 400], 'rgba(170,130,75,0.4)');
        // hendek, kale, köprü
        const ka = 1 - er * 0.7; v.elips(280, 304, 168, 27 * ka, '#c49e61'); v.elips(280, 305, 160, 21 * ka, '#7cc0d8'); v.cizgi([170, 312, 200, 316], 'rgba(255,255,255,0.6)', 2); v.cizgi([356, 315, 392, 310], 'rgba(255,255,255,0.6)', 2); v.elips(280, 296, 140, 16, '#dfbd80');
        kale(v, 280, 300, er);
        v.grup(280, 316, { aci: er * 0.5 }, () => { for (let i = 0; i < 6; i++) v.kutu(-13 + er * i * 5, -17 + i * 6, 26, 4.6, i % 2 ? '#a87a4c' : '#94683c', 2); });
        v.sekil([64, 300, 92, 300, 88, 330, 68, 330], '#5fae5b'); v.egri([64, 300, 66, 284, 90, 284, 92, 300], '#eef2f0', 2); v.cizgi([112, 338, 142, 326], '#e2574c', 5); v.elips(149, 323, 10, 6, '#e2574c', -0.4);
        // Defne: koşar, kalenin önüne oturur
        const g = v.ara(7.2, 8.3), kuru = t < 10, dx = v.karis(610, 474, g), M = { ust: kuru ? '#e0506e' : '#a8384f', alt: '#e0506e', sac: kuru ? '#5b3a24' : '#3a2415' };
        if (t < 8.3) { if (t > 5.4) tut(v, 'defne', dx, 332, { yon: t < 7.2 ? 1 : -1, yuru: g > 0 ? t * 12 : undefined, kos: g > 0, yuz: t < 7 ? 'gul' : 'kork', kiy: M }); }
        else if (t < 12.4) tut(v, 'defne', 456, 330, { yon: 1, yerde: 1, yuz: t < 9.8 ? 'ciddi' : t < 11.4 ? 'kork' : 'uzgun', konus: v.icinde(8.6, 9.6), sag: t < 10.6 ? [50, 14 + v.dalga(5, 4)] : [30, -34], sol: t < 10.6 ? [44, 24 - v.dalga(5, 4)] : [-22, -36], kiy: M });
        else tut(v, 'defne', 456, 330, { yon: 0, yerde: 1, yuz: 'gul', konus: v.icinde(12.8, 13.8), sag: [16, 6 + v.dalga(4, 6)], sol: [-16, -34], kiy: M });
        if (!kuru) for (let i = 0; i < 6; i++) { const p = (t * 0.8 + v.rs(i)) % 1; v.elips(436 + i * 8, 262 + p * 60, 1.7, 3, '#bfe4f2'); }
        // dalga
        const n = [on + 90, 236]; for (let i = 0; i <= 8; i++) n.push(on + 90 - i * 11 + v.dalga(3, 5, i) - Math.sin(i / 8 * PI) * 16, 236 + i * 21); v.sekil(n.concat([720, 420, 720, 232]), 'rgba(74,163,207,0.72)'); v.egri(n, '#fff', 9); v.egri(n.map((q, i) => i % 2 ? q + 4 : q + 26), 'rgba(255,255,255,0.45)', 4);
        if (v.icinde(9.2, 11)) { const p = t - 9.2; for (let i = 0; i < 26; i++) { const q = (p * 1.3 + v.rs(i)) % 1, x = i < 13 ? 470 : Math.max(on + 30, 170) + v.rs(i) * 60; v.daire(x + (v.rs(i + 5) - 0.6) * 90 * q, 312 - Math.sin(q * PI) * (30 + v.rs(i + 9) * 60), 4.5 * (1 - q * 0.6), 'rgba(240,250,255,0.9)'); } }
      });
      v.soz(1.1, 3.2, 'Burası hendek, bu da köprü.'); v.soz(8.5, 10, 'Dur, gelme!'); v.soz(12.7, 14.6, 'Bir daha yapalım.');
    },
  });

  /* Zürafa başı (sola bakar). ag: ağız açıklığı, dil: dil noktaları */
  function zurafaBas(v, x, y, aci, ag) {
    v.grup(x, y, { aci: aci }, () => { const r = '#e9b860', k = '#b57a34'; v.cizgi([10, -22, 6, -46], r, 6); v.daire(6, -48, 5.5, '#5d4026'); v.cizgi([22, -20, 22, -44], r, 6); v.daire(22, -46, 5.5, '#5d4026'); v.sekil([28, -16, 58, -30, 52, -12, 32, -4], r); v.sekil([34, -14, 52, -24, 48, -14], '#d99a88');
      v.sekil([-40, 12, -8, 14, 6, 22 + ag * 7, -36, 24 + ag * 13], '#d9a24e'); v.elips(-34, 18 + ag * 10, 13, 7, '#d3b083'); v.sekil([-44, 2, 0, -24, 28, -22, 34, 6, 14, 20, -40, 18], r); v.elips(-38, 9, 17, 12, '#e8cfa5'); v.elips(-48, 5, 2.6, 2, '#6b4a2c'); v.daire(20, 6, 14, r); v.elips(20, 8, 8, 6, k); v.elips(0, -20, 6, 3, k);
      v.elips(2, -7, 6, 7, '#fff'); v.elips(0, -6, 4.2, 5.2, '#2b2018'); v.daire(-1.5, -8, 1.4, '#fff'); v.cizgi([-5, -14, 2, -16, 9, -13], '#5d4026', 3); });
  }
  const dal = (v, x, y, aci, p) => v.grup(x, y, { aci: aci }, () => { v.cizgi([-8, 0, 88, -6], '#7a5836', 4); for (let i = 0; i < 9; i++) if (i < 9 * p) { const u = 18 + i * 9; v.elips(u, (i % 2 ? 9 : -15) + v.dalga(2, 1, i), 12, 6, i % 3 ? '#5fae4b' : '#7cc45e', i % 2 ? 0.7 : -0.7); } });
  /* Oturan maymun (sağa bakar); e1, e2: ellerin yeri (kendi uzayında) */
  function maymun(v, x, y, yon, renk, e1, e2, yuz) {
    v.grup(x, y, { bx: yon, by: 1 }, () => { const k = v.koyu(renk, 0.18), t = '#e6bd94'; v.egri([-20, -8, -52, -4, -60, -34 + v.dalga(2, 4), -44, -44, -40, -30], renk, 6); v.cizgi([4, -62, (e2[0] + 14) / 2, e2[1] + 16, e2[0], e2[1]], k, 9); v.elips(0, -38, 25, 36, renk); v.elips(13, -34, 12, 24, t); v.elips(4, -12, 22, 13, renk); v.cizgi([10, -10, 32, -24, 38, -4], renk, 11); v.elips(43, -3, 10, 5, t);
      v.grup(8, -86 + (yuz === 'uyu' ? v.dalga(1.6, 1) : 0), { aci: yuz === 'uyu' ? 0.12 : 0.05 }, () => { v.daire(-20, 0, 9, renk); v.daire(-20, 0, 5, t); v.daire(0, 0, 23, renk); v.elips(8, -3, 14, 12, t); v.elips(10, 9, 15, 10, t); if (yuz === 'uyu') { v.cizgi([1, -4, 5, -2, 8, -4], '#2b2018', 2); v.cizgi([12, -4, 16, -2, 19, -4], '#2b2018', 2); } else { v.daire(5, -4, 2.8, '#2b2018'); v.daire(15, -4, 2.8, '#2b2018'); } v.daire(11, 4, 1.2, '#6b4a2c'); v.daire(15, 4, 1.2, '#6b4a2c'); v.egri([4, 10, 11, 15, 19, 10], '#7a4030', 2); });
      v.cizgi([4, -62, (e1[0] + 6) / 2 + 4, e1[1] + 20, e1[0], e1[1]], renk, 10); v.daire(e1[0], e1[1], 6, t); });
  }

  V.film('hayvanat bahçesi', {
    sn: 16, kapak: 5.4, ortam: 'bahce',
    ses: [[0.6, 'konus', 'komsu', 0.6], [2, 'hisirti'], [5.9, 'hisirti'], [6.6, 'konus', 'ben', 0.5], [7.4, 'hisirti'], [10.4, 'cik'], [12.8, 'cik'], [13.4, 'konus', 'ben', 0.7]],
    ciz(v, t) {
      if (t < 9) {
        v.kamera(v.kare([[2, 320], [4, 330]]), v.kare([[2, 180], [4, 172]]), v.kare([[2, 1], [4, 1.12]]), () => {
          v.gok(); v.bulut(120 + t * 2, 50, 1); v.tepe(220, 50, '#a4cf8c', 3); v.agac(300, 236, 1, '#5a9d4a'); v.agac(620, 240, 1.2); v.cimen(222, '#b9c878', '#8aa650');
          // zürafa
          const hx = v.kare([[1.6, 450], [3.8, 352], [5.7, 352], [6.7, 436], [9, 430]]), hy = v.kare([[1.6, 66], [3.8, 134], [5.7, 134], [6.7, 74], [9, 70]]) + v.dalga(1.7, 3), ci = t > 6.7 ? v.dalga(8, 1) : 0, r = '#e9b860', k = '#b57a34';
          for (const q of [[486, 1], [586, 1], [504, 0], [604, 0]]) v.cizgi([q[0], 220, q[0] + (q[1] ? 4 : -2), 330], q[1] ? '#cf9c48' : r, 15);
          v.elips(546, 212, 74, 42, r); v.egri([616, 196, 640, 220, 634, 262], r, 6); v.elips(634, 268, 6, 12, '#5d4026');
          const bx = 500, by = 196, ux = hx + 24, uy = hy + 12, nor = [uy - by, bx - ux], nu = Math.hypot(nor[0], nor[1]), nx = nor[0] / nu, ny = nor[1] / nu; v.sekil([bx - 26, by + 20, ux + nx * 13, uy + ny * 13, ux - nx * 13, uy - ny * 13, bx + 36, by - 14], r);
          for (let i = 0; i < 5; i++) { const p = 0.14 + i * 0.17; v.elips(v.karis(bx, ux, p) + (i % 2 ? 6 : -5), v.karis(by, uy, p), 10 - i, 8 - i * 0.6, k, i); } for (let i = 0; i < 8; i++) v.elips(500 + (i % 4) * 32, 196 + Math.floor(i / 4) * 28 + (i % 2) * 6, 13, 10, k, i);
          for (let i = 0; i < 10; i++) { const p = i / 9; v.cizgi([v.karis(bx + 34, ux - nx * 13, p), v.karis(by - 16, uy - ny * 13, p), v.karis(bx + 34, ux - nx * 13, p) + 6, v.karis(by - 16, uy - ny * 13, p) - 5], '#8a5a2c', 4); }
          const dg = v.ara(4.1, 5.3) * (1 - v.ara(6, 6.6)), al = v.ara(5.7, 6.7), acik = Math.max(v.ara(3.9, 4.3) * (1 - v.ara(6.1, 6.5)), Math.max(0, ci) * 0.6);
          // çit
          for (let i = 0; i < 9; i++) v.kutu(-30 + i * 88, 232, 13, 100, '#8a6a48', 3); v.kutu(-60, 246, 760, 11, '#a8804f', 3); v.kutu(-60, 290, 760, 11, '#a8804f', 3);
          // dalı veren görevli, sonra uzatan kol
          const ver = v.ara(1.5, 2), gk = v.ara(2.2, 3.4), S = '#3f8f6b', kx = v.kare([[0.6, 60], [1.4, 214], [2, 214], [3.6, 236], [6.2, 238], [7, 214], [8.6, 160]]), ky = v.kare([[0.6, 400], [1.4, 236], [2, 236], [3.6, 168], [6.2, 166], [7, 200], [8.6, 330]]);
          if (gk < 1) { const g = tut(v, 'komsu', 96 - gk * 190, 336, { yon: gk > 0 ? -1 : 1, yuru: gk > 0 ? t * 8 : undefined, yuz: 'gul', konus: v.icinde(0.6, 1.4), kiy: { ust: '#6d8a4a', kasket: '#55703a' }, bas: 0.05 }, t < 1.95 ? [158, 226] : null); if (ver < 1) dal(v, g.sagEl[0] + 4, g.sagEl[1], -0.12, 1); }
          zurafaBas(v, hx, hy, v.kare([[1.6, 0.05], [3.8, -0.12], [5.7, -0.12], [6.7, 0.12]]) + ci * 0.02, acik);
          if (ver >= 1) { const ddx = v.karis(kx - 6, hx - 118, al), ddy = v.karis(ky, hy + 26, al), yen = v.ara(6.6, 8.2); if (yen < 1) { if (al > 0.5) { v.c.save(); v.c.beginPath(); v.c.rect(-80, -80, hx - 36 + 80, 560); v.c.clip(); } dal(v, ddx + yen * 90, ddy, v.karis(-0.32, -0.02, al), 1); if (al > 0.5) v.c.restore(); } }
          if (dg > 0) { const ex = v.karis(hx - 38, 296, dg), ey = v.karis(hy + 18, 142, dg); v.egri([hx - 22, hy + 21, v.karis(hx - 38, 318, dg), hy + 28 + dg * 6, ex, ey + 12 * dg, ex - 6 * dg, ey - 10 * dg, ex + 14 * dg, ey - 14 * dg, ex + 12 * dg, ey + 2 * dg], '#6a4668', 7); }
          v.cizgi([kx - 130, ky + 210, kx - 14, ky + 14], S, 38); v.cizgi([kx - 22, ky + 26, kx - 12, ky + 10], v.koyu(S, 0.12), 38); v.cizgi([kx - 8, ky + 8, kx, ky], '#ecbd98', 19); const bosEl = v.ara(5.9, 6.3); for (let i = 0; i < 4; i++) v.cizgi([kx, ky - 4 + i * 3, kx + 12 + bosEl * 8, ky - 12 + i * (5 + bosEl * 3)], '#ecbd98', 7);
        });
        v.karart(v.ara(8.6, 9));
      } else {
        v.kamera(320 + v.dalga(0.5, 6), 190, v.kare([[9.4, 1.05], [12, 1.3]]), () => {
          v.gok('#a9d3e2', '#dcebd8', 220); v.kutu(-60, -60, 760, 330, '#8fb08a'); for (let i = 0; i < 9; i++) v.elips(i * 86 - 20, 120 + v.rs(i) * 60, 70, 60, ['#7fa37a', '#76996f'][i % 2]); v.cimen(256, '#b7a878', '#968457');
          v.sekil([70, 300, 86, -60, 128, -60, 138, 300], '#7d5a3c'); v.cizgi([110, 90, 330, 66, 700, 84], '#7d5a3c', 17); v.cizgi([96, 60, 96, 260], '#6b4a30', 3);
          // arkada sallanan
          const sa = v.dalga(2.1, 0.45); v.cizgi([520, 78, 520, 82], '#8a5f3c', 5); v.grup(520, 74, { aci: sa, b: 0.82 }, () => { v.cizgi([0, 0, 2, 34, 0, 58], '#8a5a34', 9); v.elips(-4, 84, 18, 28, '#8a5a34'); v.cizgi([-4, 104, 14, 126, 6, 142], '#8a5a34', 9); v.cizgi([-10, 104, -18, 130, -8, 144], '#744a2a', 9); v.egri([-14, 104, -40, 112, -46, 90, -34, 82], '#8a5a34', 5); v.daire(16, 60, 8, '#8a5a34'); v.daire(0, 56, 18, '#8a5a34'); v.elips(3, 58, 12, 12, '#e6bd94'); v.daire(-1, 54, 2.2, '#2b2018'); v.daire(8, 54, 2.2, '#2b2018'); v.egri([-2, 62, 3, 66, 9, 62], '#7a4030', 2); });
          // kütükte iki maymun: önce biri, sonra öbürü ayıklar
          v.golge(330, 306, 190); v.kutu(170, 268, 320, 36, '#8a6440', 16); v.elips(484, 286, 11, 18, '#c99f6c'); v.cizgi([200, 280, 300, 280], '#70502f', 2); v.cizgi([330, 292, 430, 292], '#70502f', 2);
          const d = v.kare([[12.4, 1], [13, -1]]), yon = d >= 0 ? Math.max(0.12, d) : Math.min(-0.12, d), ayk = (f) => { const p = (t * 0.9 + f) % 1; return p < 0.6 ? [64 + v.dalga(9, 4, f * 9), -52 + v.dalga(7, 6, f * 5)] : p < 0.8 ? iki(v, [64, -52], [30, -76], v.yum((p - 0.6) / 0.2)) : iki(v, [30, -76], [64, -52], v.yum((p - 0.8) / 0.2)); };
          const bekle = [24, -26], b2 = [30, -22], sol = d > 0;
          if (sol) { maymun(v, 368, 272, yon, '#a06c3e', bekle, b2, 'uyu'); maymun(v, 268, 272, yon, '#8a5a34', ayk(0), ayk(0.5), 'normal'); }
          else { maymun(v, 268, 272, yon, '#8a5a34', bekle, b2, 'uyu'); maymun(v, 368, 272, yon, '#a06c3e', ayk(0), ayk(0.5), 'normal'); }
          for (let i = 0; i < 9; i++) v.cizgi([-20 + i * 86, -60, -20 + i * 86, 420], 'rgba(70,80,84,0.55)', 4); v.cizgi([-60, 40, 700, 40], 'rgba(70,80,84,0.55)', 5);
        });
        v.karart(1 - v.ara(9, 9.4));
      }
      v.soz(6.5, 8.2, 'Hepsini aldı!'); v.soz(13.3, 15.4, 'Şimdi sıra öbüründe.');
    },
  });
}());
