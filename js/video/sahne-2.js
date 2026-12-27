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
        v.kamera(v.karis(320, 116, zm), v.karis(180, 230, zm), 1 + zm * 0.9, () => {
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
      v.kamera(v.karis(320, 430, zm), v.karis(180, 236, zm), v.kare([[11.6, 1], [12.5, 2.4], [13, 2.4], [13.6, 1.5]]), () => {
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

  /* İki #rrggbb rengin karışımı (yine #rrggbb döner; kisi renkleri böyle ister) */
  const renkAra = (a, b, p) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - p) + parseInt(b.slice(i, i + 2), 16) * p).toString(16).padStart(2, '0')).join('');
  /* Su birikintisine basınca sıçrayan damlalar ve halkalar */
  function sicrat(v, x, y, bas, b) {
    const g = v.t - bas; if (g < 0 || g > 1.2) return;
    for (let i = 0; i < 3; i++) { const p = g * 1.3 - i * 0.2; if (p > 0 && p < 1) { v.c.strokeStyle = 'rgba(225,238,248,' + (1 - p) * 0.8 + ')'; v.c.lineWidth = 2; v.c.beginPath(); v.c.ellipse(x, y, 46 * b * p, 9 * b * p, 0, 0, 7); v.c.stroke(); } }
    for (let i = 0; i < (b > 1.5 ? 54 : 26); i++) { const vx = (v.rs(i) - 0.5) * 230 * b, vy = (90 + v.rs(i + 30) * 150) * Math.sqrt(b), Y = y - vy * g + 260 * g * g; if (Y < y + 4) v.elips(x + vx * g, Y, 2.2 + v.rs(i + 60) * 2.6, 3.4 + v.rs(i + 60) * 3, i % 3 ? '#b9d6e8' : '#e6f2f9'); }
  }
  /* Şemsiye: (x,y) sapı tutan el, a: yatıklık */
  const semsiye = (v, x, y, a) => v.grup(x, y, { aci: a }, () => { v.cizgi([0, -84, 0, 12, 4, 17, 9, 13], '#4a3a33', 3.5); v.c.fillStyle = '#d8483a'; v.c.beginPath(); v.c.moveTo(-64, -58); v.c.quadraticCurveTo(-52, -106, 0, -108); v.c.quadraticCurveTo(52, -106, 64, -58); for (let i = 0; i < 4; i++) v.c.quadraticCurveTo(48 - i * 32, -70, 32 - i * 32, -58); v.c.fill(); for (const q of [-32, 0, 32]) v.egri([0, -107, q * 0.8, -92, q, -60], '#b83a2e', 1.8); v.cizgi([0, -107, 0, -114], '#4a3a33', 3); });

  V.film('yağmurda zıplama', {
    sn: 14.5, kapak: 9.75, ortam: 'yagmur',
    ses: [[1.95, 'su'], [3.75, 'su'], [5.65, 'su'], [6.6, 'konus', 'abla', 0.7], [9.35, 'su'], [9.6, 'bagir', 'abla'], [10.6, 'gul', 'defne'], [12.85, 'su'], [13.2, 'gul', 'abla']],
    ciz(v, t) {
      const Z = [[1.3, 1.95, 46], [3.1, 3.75, 46], [5, 5.65, 50], [8.4, 9.35, 88], [12.2, 12.85, 48]], GOL = [[250, 1], [400, 0.95], [545, 1.05], [750, 1.9]];
      const x = v.kare([[0.2, 120], [1, 190], [1.3, 190], [1.95, 250], [2.5, 250], [2.9, 335], [3.1, 335], [3.75, 400], [4.2, 400], [4.7, 480], [5, 480], [5.65, 545], [6.4, 545], [7.6, 648], [8.4, 648], [9.35, 752]]);
      const ax = v.kare([[0.4, 30], [1.7, 128], [2.6, 128], [3.6, 278], [4.4, 278], [5.6, 424], [6.6, 424], [8, 566], [8.4, 566], [9.1, 640], [11.2, 640], [11.9, 656]]);
      let h = 0, com = 0; for (const z of Z) { if (t > z[0] && t < z[1]) h = Math.sin((t - z[0]) / (z[1] - z[0]) * PI) * z[2]; com = Math.max(com, v.ara(z[0] - 0.3, z[0] - 0.05) * (t < z[0] + 0.05 ? 1 : 0), t >= z[1] ? 1 - v.ara(z[1], z[1] + 0.35) : 0); }
      const ab = t > 12.2 && t < 12.85 ? Math.sin((t - 12.2) / 0.65 * PI) * 34 : 0, abc = Math.max(t > 11.95 && t < 12.2 ? v.ara(11.95, 12.18) : 0, t >= 12.85 ? 1 - v.ara(12.85, 13.2) : 0), isl = v.ara(1.5, 7), isA = v.ara(3, 9.8);
      v.gok('#8b9cab', '#c3ced6', 230); for (let i = 0; i < 6; i++) v.bulut((i * 140 + t * 5) % 800 - 80, 26 + (i % 2) * 24, 1.7, 'rgba(116,130,144,0.55)');
      v.kamera(v.kare([[0.8, 215], [2.6, 260], [4, 370], [5.8, 440], [7, 480], [9.4, 690], [11, 692]]), v.kare([[9, 205], [10.4, 208]]), v.kare([[7.6, 1.25], [9.6, 1.25], [10.6, 1.34]]), () => {
        for (let i = 0; i < 9; i++) {   // sokak: evler, dükkânlar, direkler
          const X = -160 + i * 140, H = 150 + v.rs(i) * 50, r = ['#b98f7c', '#c9b48f', '#8fa39a', '#a9899a', '#9fb0bd'][i % 5]; v.kutu(X, 268 - H, 138, H, r); v.kutu(X, 268 - H, 138, 7, v.koyu(r, 0.2));
          for (let k = 0; k < 3; k++) { v.kutu(X + 16 + k * 40, 268 - H + 22, 26, 34, '#e8e4da', 2); v.kutu(X + 19 + k * 40, 268 - H + 25, 20, 28, (i + k) % 3 ? '#5f7383' : '#f0cf86'); }
          if (i % 2) { v.kutu(X + 14, 206, 74, 46, '#e8e4da', 2); v.kutu(X + 18, 210, 66, 38, '#f0d79c'); for (let k = 0; k < 6; k++) v.kutu(X + 10 + k * 14, 196, 14, 14, k % 2 ? '#f3efe6' : '#3f8f86', 2); v.kutu(X + 98, 208, 28, 60, '#6b4f3c', 2); } else { v.kutu(X + 52, 206, 34, 62, '#5d6b57', 3); v.daire(X + 79, 238, 2, '#d9c37a'); }
        }
        v.kutu(-200, 266, 1500, 72, '#a9adb0'); v.kutu(-200, 266, 1500, 3, '#8d9194'); for (let i = 0; i < 26; i++) v.cizgi([-180 + i * 56, 268, -196 + i * 56, 338], 'rgba(70,76,82,0.28)', 1.4); v.kutu(-200, 338, 1500, 9, '#d0d2d2'); v.kutu(-200, 347, 1500, 90, '#5e656d');
        for (const X of [60, 470, 900]) { v.cizgi([X, 276, X, 128, X + 26, 120], '#4c545c', 5); v.elips(X + 30, 123, 11, 5, '#e9e2c4'); }
        for (const g of GOL) { v.elips(g[0], 323, 47 * g[1], 10 * Math.sqrt(g[1]), '#7f93a3'); v.elips(g[0] - 5, 321, 35 * g[1], 6 * Math.sqrt(g[1]), '#a5bac8'); for (let k = 0; k < 3; k++) { const p = (t * 1.3 + v.rs(k + g[0])) % 1; v.c.strokeStyle = 'rgba(235,244,250,' + (1 - p) * 0.8 + ')'; v.c.lineWidth = 1.2; v.c.beginPath(); v.c.ellipse(g[0] + (v.rs(k + g[0] * 2) - 0.5) * 56 * g[1], 322, 9 * p, 2.4 * p, 0, 0, 7); v.c.stroke(); } }
        // abla: şemsiyeyi hep Defne'nin az önce olduğu yere tutar
        const ay = v.icinde(0.4, 1.7) || v.icinde(2.6, 3.6) || v.icinde(4.4, 5.6) || v.icinde(6.6, 8) || v.icinde(8.4, 9.1) || v.icinde(11.2, 11.9), sA = 0.9, dA = abc * 20;
        const a = kisiCiz(v, 'abla', ax, 320 - ab + dA * sA, { yon: 1, yuru: ay ? t * 9 : undefined, ayS: ay ? undefined : [9, dA + ab * 0.25], ayA: ay ? undefined : [-9, dA], sag: [38, 2], sol: v.icinde(9.35, 10.4) ? [20, 34] : v.icinde(6.5, 7.6) ? [40, 18] : undefined, yuz: v.icinde(9.3, 10.6) ? 'sas' : t > 10.6 ? 'kahkaha' : 'normal', konus: v.icinde(6.6, 7.6), kiy: { ust: renkAra('#3aa0a0', '#23686c', isA), alt: renkAra('#33405c', '#222b42', isA), sac: renkAra('#6a3f26', '#452818', isA) } });
        semsiye(v, a.sagEl[0], a.sagEl[1], v.kare([[0, 0.3], [9.4, 0.3], [10.2, -0.12], [11.2, -0.22]])); v.daire(a.sagEl[0], a.sagEl[1], 6.6, '#f0c3a0');
        // Defne: sarı çizme, sarı yağmurluk yok, her birikintiye bir zıplayış
        const yr = v.icinde(0.2, 1) || v.icinde(2.5, 2.9) || v.icinde(4.2, 4.7) || v.icinde(6.4, 7.6), f = t * 12, s = 0.6 * 1.18, on = t > 10.3, d = com * 22, hv = h > 2;
        const S = yr ? [Math.sin(f) * 25, Math.max(0, Math.cos(f)) * 13] : hv ? [16, 16] : [on ? 12 : 10, d], A = yr ? [Math.sin(f + PI) * 25, Math.max(0, Math.cos(f + PI)) * 13] : hv ? [-6, 26] : [on ? -12 : -9, d];
        const cizme = (c) => { for (const q of [A, S]) { v.kutu(q[0] - 8, -q[1] - 28, 16, 25, '#f5c62c', 4); v.kutu(q[0] - 9, -q[1] - 29, 18, 5, '#fbe07a', 2); v.elips(q[0] + (on ? 0 : 5), -q[1] - 4, on ? 10 : 13, 6.5, '#f5c62c'); v.kutu(q[0] - (on ? 9 : 7), -q[1] - 1, on ? 18 : 24, 3, '#c9971a', 1); } };
        v.golge(x, 324, 24 - h * 0.12);
        const e = kisiCiz(v, 'defne', x, 324 - h + (hv ? 0 : d * s), { yon: on ? 0 : 1, b: 1.18, yuru: yr ? f : undefined, ayS: S, ayA: A, egil: on ? 0 : com * 0.3, yuz: h > 4 || t > 9.4 ? 'kahkaha' : 'gul', konus: v.icinde(10.9, 11.8), sag: hv ? [50, 34] : com > 0.3 ? [16, -44] : on && t < 11.6 ? [50, 24 + v.dalga(8, 8)] : undefined, sol: hv ? [on ? -50 : -46, 34] : com > 0.3 ? [-16, -44] : on && t < 11.6 ? [-50, 24 + v.dalga(8, 8, 1)] : undefined, on: cizme, kiy: { ust: renkAra('#e2574c', '#a5392f', isl), alt: renkAra('#4d6fa8', '#34507e', isl), sac: renkAra('#5b3a24', '#3b2416', isl), ayakkabi: '#f5c62c' } });
        for (const q of [[e, isl], [a, isA]]) if (q[1] > 0.4) for (let i = 0; i < 6; i++) { const p = (t * 1.3 + i / 6) % 1; v.elips(q[0].bas[0] + (v.rs(i + 3) - 0.5) * 46, q[0].bas[1] + 14 + p * p * 74, 1.6, 3, 'rgba(214,232,244,' + (1 - p) + ')'); }   // üstlerinden damlayan su
        Z.forEach((z, i) => sicrat(v, [250, 400, 545, 752, 676][i], 323, z[1] - 0.02, i > 2 ? 1.9 : 1));
        if (t > 9.4 && t < 10.2) for (let i = 0; i < 14; i++) { const p = (t - 9.4) / 0.8; v.elips(v.karis(740, 622 + v.rs(i) * 44, p), v.karis(300, 190 + v.rs(i + 9) * 90, Math.min(1, p * 1.3)) - Math.sin(p * PI) * 26, 4 * (1 - p * 0.5), 5 * (1 - p * 0.5), '#cfe3f0'); }
      });
      v.yagmur(80); v.soz(6.5, 8, 'Şemsiyenin altına gir!'); v.soz(10.8, 12.1, 'Sen de zıpla!');
    },
  });

  const cilek = (v, x, y, b) => v.grup(x, y, { b: b || 1 }, () => { v.sekil([-6, -6, 6, -6, 4.5, 1, 0, 6, -4.5, 1], '#d8322f'); v.daire(-3, -5, 3.4, '#d8322f'); v.daire(3, -5, 3.4, '#d8322f'); v.sekil([-6, -8, 0, -6, 6, -8, 2, -10, 0, -13, -2, -10], '#4f9a45'); for (const q of [[-2, -3], [2, -3], [0, 1]]) v.daire(q[0], q[1], 0.7, '#f7d98a'); });
  /* Ayaklı tabakta üç katlı pasta. kat: konan kat sayısı, don: tabağın dönüşü, kay: üst katların kayması, dizi: konmuş çileklerin açıları */
  function katliPasta(v, x, y, kat, don, kay, dizi) {
    v.kutu(x - 6, y - 12, 12, 10, '#d5dde2'); v.elips(x, y - 1, 24, 4.5, '#c5ced4'); v.elips(x, y - 12, 58, 9, '#eef2f4'); v.elips(x, y - 13.5, 52, 7, '#dfe6ea');
    let X = x, Y = y - 14; const R = 44;
    for (let i = 0; i < kat; i++) {
      const k = kay * [0, 0.42, 1][i]; X = x + Math.cos(don) * k; const D = Math.sin(don) * k * 0.2, yy = Y + D;
      v.elips(X, yy, R, 9, '#d99f5e'); v.kutu(X - R, yy - 13, R * 2, 13, '#e8b878'); v.elips(X, yy - 13, R, 9, '#fff8ec');
      for (let q = 0; q < 14; q++) { const a = q / 14 * PI * 2 + don + i; if (Math.sin(a) > -0.05) { v.elips(X + Math.cos(a) * R * 0.97, yy - 10 + Math.sin(a) * 9, 5, 4 + v.rs(q + i * 20) * 5, '#fff8ec'); if (q % 4 === 0) v.elips(X + Math.cos(a) * R * 0.97, yy - 4 + Math.sin(a) * 9, 3.6 * Math.max(0.2, Math.sin(a)), 3.4, '#d8322f'); } }
      Y -= 17; if (i === kat - 1) Y = yy - 13;
    }
    dizi.map((a) => a === null ? [X, Y, 0] : [X + Math.cos(a + don) * 30, Y + Math.sin(a + don) * 6, Math.sin(a + don)]).sort((p, q) => p[2] - q[2]).forEach((q) => cilek(v, q[0], q[1] - 4, 1.05));
    return [X, Y];
  }

  V.film('pasta yapımı', {
    sn: 16, kapak: 9.2, ortam: 'oda',
    ses: [[0.4, 'hisirti'], [1.2, 'hisirti'], [2, 'hisirti'], [3.3, 'pop'], [5.4, 'pop'], [7, 'pop'], [10.4, 'gicir'], [10.9, 'konus', 'ben', 0.6], [12, 'gicir'], [13.3, 'konus', 'anne', 0.9], [15.2, 'gul', 'ben']],
    ciz(v, t) {
      const T0 = 4.7, AR = 0.74, n = v.sinir(Math.floor((t - T0 - 0.42) / AR) + 1, 0, 7), iB = v.sinir(Math.floor((t - T0) / AR), 0, 6), pB = (t - T0) / AR - iB;
      let don = 0; for (let i = 0; i < 6; i++) don += PI / 3 * v.ara(T0 + i * AR + 0.46, T0 + (i + 1) * AR + 0.05);
      const kay = v.kare([[10.2, 0], [10.6, 8], [10.8, 8], [11.4, 23]]), cev = v.ara(12, 13.1), PX = 350, TZ = 232; don -= cev * PI / 2;
      const cirp = t < 4.2, w = t * 15;
      v.kamera(v.kare([[0, 226], [1, 226], [2.4, 292], [4.2, 340], [9.6, 350], [10.6, 312]]), v.kare([[0, 186], [4.2, 182], [9.6, 182], [10.6, 184]]), v.kare([[0, 1.75], [2.2, 1.7], [4.4, 1.85], [9.4, 1.85], [10.6, 1.32], [13.2, 1.32], [15.6, 1.45]]), () => {
        v.oda({ duvar: '#dfeae4', zemin: '#cfc3b2', pencere: 500, perde: '#f2c14e' });
        for (let r = 0; r < 5; r++) for (let q = -3; q < 22; q++) if (q < 16 || r > 3) v.kutu(q * 30 + 1, 86 + r * 28, 28, 26, (q + r) % 4 ? '#f1f4ef' : '#cfe3dc', 2);   // fayans duvar
        v.kutu(40, 6, 330, 66, '#f3f0ea', 4); for (let i = 0; i < 4; i++) { v.kutu(46 + i * 81, 12, 76, 54, '#e4dfd5', 3); v.kutu(78 + i * 81, 56, 14, 4, '#a8a297', 2); }
        v.cizgi([60, 104, 170, 104], '#8f979d', 3); for (let i = 0; i < 4; i++) { v.cizgi([74 + i * 26, 104, 74 + i * 26, 132], '#8f979d', 2.5); v.elips(74 + i * 26, 138, i % 2 ? 6 : 8, 9, i % 2 ? '#b98a5e' : '#aab2b8'); }
        v.kutu(-60, 236, 760, 54, '#f3f0ea'); for (let i = 0; i < 9; i++) { v.kutu(-36 + i * 82, 246, 74, 40, '#e4dfd5', 3); v.kutu(-8 + i * 82, 251, 16, 4, '#a8a297', 2); } v.kutu(-60, 224, 760, 13, '#a57a52', 2); v.kutu(-60, 224, 760, 4, '#c0946a');
        v.kutu(560, 188, 26, 38, '#e8eef2', 5); v.kutu(560, 200, 26, 14, '#5a9fc8'); v.kutu(262, 212, 20, 15, '#f4e2ba', 2); v.kutu(262, 217, 20, 5, '#d98f6b');
        // pasta: annem son katı koyar, çilekleri dizer, kayan tarafı duvara çevirir
        const gel = v.ara(1.1, 2.1), LX = PX + (1 - gel) * 116, inis = v.ara(2.2, 3.3), kat = t < 3.3 ? 2 : 3, al = [0, 1, 2, 3, 4, 5].slice(0, Math.min(6, n)).map((i) => -PI / 3 * i); if (n > 6) al.push(null);
        const u = katliPasta(v, PX, TZ, kat, don, kay, al), sY = v.karis(146, TZ - 48, inis);
        if (t < 3.3) { v.elips(LX, sY, 44, 9, '#d99f5e'); v.kutu(LX - 44, sY - 13, 88, 13, '#e8b878'); v.elips(LX, sY - 13, 44, 9, '#fff8ec'); }
        // çilek kâsesi
        for (let i = 0; i < 7 - Math.min(6, n) * 0.8; i++) cilek(v, 424 + (i % 4) * 9, 214 - (i > 3 ? 7 : 0), 0.9); v.sekil([414, 212, 462, 212, 454, 231, 422, 231], '#5a9fc8'); v.kutu(412, 209, 52, 5, '#7fb8d8', 2);
        const ax = v.kare([[1.1, 568], [2.1, 452], [3.4, 452], [4.4, 446], [9.8, 446], [10.4, 470], [11.6, 470], [12, 446], [13.2, 446], [13.8, 474]]), A = { yon: -1, yuru: v.icinde(1.1, 2.1) ? t * 8 : undefined, egil: v.kare([[1.4, 0.05], [3.2, 0.22], [9.8, 0.2], [10.4, 0], [11.7, 0], [12, 0.24], [13.2, 0.24], [13.7, 0]]), yuz: v.icinde(10.3, 12) ? 'sas' : t > 13 ? 'gul' : t > 4.6 && t < 9.6 ? 'normal' : 'gul', konus: v.icinde(13.3, 14.4), bakX: 0, kiy: { onluk: '#f4ede0' } };
        const kase = [432, 206], yer = iB > 5 ? [u[0] + 12, u[1] - 14] : [PX + 32, u[1] - 8], el = pB < 0.55 ? iki(v, kase, yer, v.yum(v.sinir(pB / 0.5, 0, 1))) : iki(v, yer, kase, v.yum(v.sinir((pB - 0.6) / 0.35, 0, 1))), yay = Math.sin(v.sinir(pB / 0.5, 0, 1) * PI) * 16;
        let sg = null, sl = null; if (t < 3.4) { sg = [LX + 38, sY - 1]; sl = [LX + 44, sY - 8]; } else if (t > T0 && t < T0 + AR * 7) { sg = [el[0], el[1] - (pB < 0.5 ? yay : 0)]; sl = [PX + 50, TZ - 10]; } else if (v.icinde(12, 13.15)) { sg = [v.karis(PX + 50, PX + 34, cev), TZ - 9]; sl = [PX + 54, TZ - 14]; }
        const m = tut(v, 'anne', ax, 322, Object.assign({}, A, sg ? {} : { sag: v.icinde(10.4, 11.8) ? [12, 24] : t > 13.4 ? [10, -34] : [20, -36], sol: t > 13.4 ? [8, -36] : undefined }), sg, sl);
        if (t > T0 && t < T0 + AR * 7 && pB < 0.57 && pB > 0.03) cilek(v, m.sagEl[0] - 3, m.sagEl[1] + 6, 1.05);
        // ben: tabure üstünde kremayı çırpar
        const tek = v.ara(14.3, 15), bx = v.kare([[13.9, 150], [14.4, 162]]);
        v.golge(152, 324, 34); v.cizgi([132, 304, 126, 322], '#8a5f3c', 5); v.cizgi([172, 304, 178, 322], '#8a5f3c', 5); v.kutu(122, 297, 60, 8, '#b07c4e', 3);
        const kc = v.icinde(14.1, 14.85) ? iki(v, [194, 200], [204, 222], v.ara(14.1, 14.5)) : null, agz = t >= 14.85, ce = [200 + Math.cos(w) * 7, 188 + Math.sin(w) * 3];
        const b = tut(v, 'ben', bx, 298, { yon: 1, egil: cirp ? 0.1 + Math.sin(w) * 0.015 : v.kare([[14, 0], [14.5, 0.3], [14.9, 0.3], [15.2, 0]]), yuz: v.icinde(10.6, 13.2) ? 'sas' : agz ? 'kahkaha' : t < 4.2 ? 'ciddi' : 'gul', konus: v.icinde(10.8, 11.6), sag: agz ? [26, 14] : v.icinde(10.8, 12) ? [52, 6] : [24, 4 + v.dalga(3, 3)], sol: [30, -22], kiy: { onluk: '#cfe0ee' } }, cirp ? ce : kc, cirp ? [181, 205] : null);
        if (cirp) for (const q of [-3, 0, 3]) v.egri([b.sagEl[0], b.sagEl[1], b.sagEl[0] + q * 2.2, 206, 203 + Math.cos(w) * 12 + q, 215], '#aab2b8', 1.8);
        else if (t < 10.6) { v.cizgi([b.sagEl[0] - 2, b.sagEl[1] + 10, b.sagEl[0], b.sagEl[1] - 6], '#8f979d', 3); for (const q of [-5, 0, 5]) v.egri([b.sagEl[0], b.sagEl[1] - 6, b.sagEl[0] + q * 1.6, b.sagEl[1] - 18, b.sagEl[0], b.sagEl[1] - 28], '#aab2b8', 1.6); v.elips(b.sagEl[0], b.sagEl[1] - 24, 6, 5, '#fff8ec'); }
        if (cirp) { for (let i = 0; i < 6; i++) v.elips(188 + i * 7 + Math.cos(w - i) * 2, 208 - Math.sin(i * 0.63) * (3 + v.ara(0, 4) * 9), 8, 6, '#fffaf0'); for (let i = 0; i < 5; i++) { const p = (t * 1.4 + i / 5) % 1; v.daire(204 + (v.rs(i) - 0.5) * 80 * p, 204 - Math.sin(p * PI) * (18 + v.rs(i + 5) * 16) + p * p * 20, 2, '#fffaf0'); } } else { if (t >= 10.6) v.cizgi([198, 210, 176, 182], '#8f979d', 3.5); for (let i = 0; i < 5; i++) v.elips(190 + i * 7, 209, 8, 4, '#fffaf0'); }
        v.sekil([174, 208, 236, 208, 226, 231, 184, 231], '#e58a6a'); v.kutu(172, 205, 66, 5, '#f0a587', 2); if (t > 1.8) { v.daire(b.bas[0] + 15, b.bas[1] - 9, 3.6, '#fffaf0'); v.daire(b.bas[0] + 11, b.bas[1] - 7, 2.4, '#fffaf0'); }
        // arkadan kopan çilek tezgâhta yuvarlanır, onu ben yerim
        if (t > 13.6) { const p = v.ara(13.6, 14.4), X = v.karis(300, 246, p); if (!agz && t < 14.5) v.grup(X, 220, { aci: -p * 9 }, () => cilek(v, 0, 2, 1.05)); else if (t < 15.1) cilek(v, b.sagEl[0] + 2, b.sagEl[1] - 6, 1.05); }
      });
      v.soz(10.8, 12, 'Anne, kayıyor bu.'); v.soz(13.2, 14.7, 'Kayan tarafı duvara baksın.');
    },
  });

  /* Önü açık çadır (içi görünür): ic() açıklığın içine çizilir */
  function acikCadir(v, x, y, b, renk, icRenk, ic) {
    v.golge(x, y, 130 * b); for (const q of [-1, 1]) v.cizgi([x + q * 96 * b, y - 44 * b, x + q * 146 * b, y + 4], '#c9c4b4', 1.4);
    v.grup(x, y, { b: b }, () => { v.sekil([-128, 0, -8, -208, 8, -208, 128, 0], renk); v.sekil([8, -208, 128, 0, 82, 0, 0, -190], v.koyu(renk, 0.16)); v.sekil([-80, 0, 0, -188, 80, 0], icRenk); if (ic) { v.c.save(); v.c.beginPath(); v.c.moveTo(-80, 0); v.c.lineTo(0, -188); v.c.lineTo(80, 0); v.c.lineTo(80, 60); v.c.lineTo(-80, 60); v.c.clip(); ic(); v.c.restore(); } v.sekil([-80, 0, 0, -188, -62, -28, -58, 0], v.koyu(renk, -0.2)); v.sekil([80, 0, 0, -188, 62, -28, 58, 0], v.koyu(renk, 0.05)); v.cizgi([0, -208, 0, -188], v.koyu(renk, 0.3), 4); });
  }
  const tulum = (v, x, y, b, r) => { v.kutu(x - 50 * b, y - 34 * b, 100 * b, 84 * b, r, 30 * b); v.kutu(x - 50 * b, y - 34 * b, 100 * b, 17 * b, v.koyu(r, -0.35), 9 * b); for (let i = 0; i < 2; i++) v.egri([x - 46 * b, y + (2 + i * 20) * b, x, y + (9 + i * 20) * b, x + 46 * b, y + (2 + i * 20) * b], v.koyu(r, 0.16), 2.5); };
  const fener = (v, x, y, b) => v.grup(x, y, { b: b }, () => { v.c.strokeStyle = '#4c545c'; v.c.lineWidth = 2.5; v.c.beginPath(); v.c.arc(0, -30, 9, PI, 0); v.c.stroke(); v.kutu(-11, -31, 22, 7, '#4c545c', 3); v.kutu(-9, -24, 18, 20, '#ffe6a3', 3); v.kutu(-12, -5, 24, 7, '#4c545c', 3); });

  V.film('kamp gecesi', {
    sn: 16, kapak: 6.3, ortam: 'gece',
    ses: [[1.2, 'pop'], [3.4, 'hisirti'], [4, 'konus', 'kerem', 0.8], [6.2, 'hisirti'], [7.2, 'hisirti'], [9.4, 'hisirti'], [10.6, 'hisirti'], [12.6, 'konus', 'komsu', 0.9], [14.6, 'gul', 'kerem']],
    ciz(v, t) {
      if (t < 8.5) {   // çadırın içi
        const sus = v.ara(3.4, 3.8), sl = v.dalga(1.5, 7) * (1 - sus * 0.8);
        v.kamera(v.kare([[4.2, 320], [6, 356]]), v.kare([[0, 198], [3.8, 194], [6, 188]]), v.kare([[0, 1], [3.8, 1.06], [6, 1.32], [8.4, 1.42]]), () => {
          v.kutu(-80, -80, 800, 520, '#a85f26'); v.sekil([320, -30, -120, 300, -120, 440, 760, 440, 760, 300], '#c9752f'); v.sekil([320, 6, 96, 262, 544, 262], '#de9145');
          v.cizgi([320, -60, 320, 6, 96, 262, -60, 330], '#8a4c1f', 3); v.cizgi([320, 6, 544, 262, 700, 330], '#8a4c1f', 3); v.cizgi([320, 6, 320, 262], '#b8702f', 4); for (let i = 0; i < 12; i++) v.cizgi([317, 60 + i * 17, 323, 60 + i * 17], '#8a4c1f', 1.2);
          v.sekil([96, 262, 544, 262, 720, 400, -80, 400], '#5d6f63'); for (let i = 0; i < 5; i++) v.cizgi([150 + i * 85, 262, 70 + i * 125, 390], 'rgba(30,40,34,0.25)', 2);
          // yan çadırdaki ışık ve kıpırdayan gölge, bezden sızıyor
          const sz = v.ara(5.6, 6.6); if (sz > 0) { v.isik(566, 176, 96, '255,226,150', 0.5 * sz); v.elips(560 + v.dalga(7, 4), 196, 22, 30, 'rgba(96,48,16,' + 0.4 * sz + ')'); v.daire(560 + v.dalga(7, 3), 158, 16, 'rgba(96,48,16,' + 0.4 * sz + ')'); }
          const lx = 320 + sl, ly = 92; v.cizgi([320, 6, lx, ly - 38], '#6b4a32', 2); v.isik(lx, ly - 12, 300, '255,214,130', 0.55); fener(v, lx, ly, 1.1);
          // Kerem solda, Berke sağda, öndeki tulum benim
          const kn = v.icinde(3.9, 5.2), sg = t < 3.4 ? [16, -40] : kn ? [34, 52] : [17, 34];
          v.golge(196, 318, 80); kisiCiz(v, 'kerem', 196, 312, { yon: 0, b: 1.42, yerde: 1, yuz: t < 3.4 ? 'gul' : 'kork', konus: kn, bakX: t > 3.4 ? 2.6 : 0, bas: v.ara(3.4, 3.8) * 0.12, sag: iki(v, [16, -40], sg, sus), sol: [-16, -42] }); tulum(v, 196, 316, 1.2, '#3f6fa8');
          const yer = [352, 292], agiz = [424, 214], c = v.sinir(t, 0, 3.4) % 1.7 / 1.7, eli = t > 3.4 ? [398, 226] : iki(v, yer, agiz, v.yum(v.sinir(c < 0.5 ? (c - 0.12) / 0.3 : (1 - c) / 0.35, 0, 1)));
          v.golge(446, 318, 80); const b = tut(v, 'berke', 446, 312, { yon: 0, b: 1.4, yerde: 1, yuz: t < 3.5 ? 'gul' : t < 7.6 ? 'kork' : 'ciddi', bakX: t > 3.6 && t < 4.6 ? -2.6 : t >= 4.6 ? 2.6 : 0, bas: t > 4.6 ? 0.1 : -0.04, sag: [16, -42] }, null, eli); if (t > 3.4 || c > 0.12 && c < 0.6) v.elips(b.solEl[0] - 3, b.solEl[1] - 7, 5, 4, '#c98f55', 0.5); tulum(v, 446, 316, 1.2, '#4f8a5a');
          v.sekil([318, 286, 368, 284, 374, 330, 314, 331], '#c9a876'); v.sekil([318, 286, 326, 280, 334, 287, 344, 280, 354, 286, 368, 284, 366, 294, 320, 296], '#dcc094'); for (let i = 0; i < 6; i++) v.elips(326 + i * 7, 288 - (i % 2) * 3, 5, 4, ['#b57a3e', '#d9a566', '#8f5f34'][i % 3], i); v.elips(388, 334, 5, 3.6, '#b57a3e', 0.4); v.elips(302, 338, 4, 3, '#d9a566');
          v.sekil([214, 420, 246, 352, 264, 340, 376, 340, 394, 352, 426, 420], '#b8483f'); v.kutu(244, 334, 152, 16, '#e3a49a', 8); v.elips(320, 341, 60, 4, '#7d2c26');
          v.isik(lx, ly - 10, 130, '255,230,160', 0.35);
        });
        const g = v.c.createRadialGradient(320, 150, 120, 320, 170, 400); g.addColorStop(0, 'rgba(30,12,10,0)'); g.addColorStop(1, 'rgba(24,10,16,0.62)'); v.c.fillStyle = g; v.c.fillRect(-60, -60, 760, 480);
      } else {   // dışarısı
        const isk = v.ara(10.3, 10.8), kx = v.kare([[8.6, 168], [9.6, 208], [12.9, 208], [14.1, 352]]), kal = v.ara(12.7, 13), al = v.ara(14.1, 14.6);
        v.kamera(v.kare([[8.5, 250], [10.2, 290], [11.4, 352], [14, 362]]), v.kare([[8.5, 190], [11.4, 204]]), v.kare([[8.5, 1.12], [10.2, 1.12], [11.4, 1.24]]), () => {
          v.gece(236, '#24402f'); v.daire(330, 46, 17, '#f3ecc9'); v.daire(337, 42, 15, '#121b3e'); v.tepe(238, 40, '#16263a', 3); for (const q of [[20, 252, 1.2], [300, 244, 1], [350, 250, 1.3], [640, 256, 1.4], [-40, 250, 1.4]]) v.cam(q[0], q[1], q[2], '#1c3a34');
          for (let i = 0; i < 34; i++) v.cizgi([v.rs(i) * 740 - 50, 262 + v.rs(i + 9) * 90, v.rs(i) * 740 - 47, 256 + v.rs(i + 9) * 90], 'rgba(120,170,120,0.3)', 1.6);
          v.isik(120, 230, 190, '255,180,90', 0.28); acikCadir(v, 120, 304, 0.86, '#c9752f', '#7a3f1a', () => v.isik(0, -80, 110, '255,214,130', 0.75));
          v.isik(506, 220, 160, '255,214,130', 0.1 + isk * 0.25);
          acikCadir(v, 506, 306, 1, '#3f7f8a', '#1d3a42', () => {
            v.c.save(); v.c.beginPath(); v.c.rect(-90, -200, 180, 200); v.c.clip(); v.isik(-34, -20, 90, '255,214,130', 0.5); if (isk) v.elips(0, -70, 80, 110, 'rgba(255,244,200,' + 0.28 * isk + ')'); v.c.restore();
            const cek = t < 10.9 ? Math.abs(v.dalga(5, 1)) : 0, ver = v.ara(12.4, 13), px = -6 - ver * 40, py = -46 - ver * 6;
            kisiCiz(v, 'komsu', 0, 0, { yon: 0, yerde: 1, yuz: t < 10.4 ? 'ciddi' : t < 12.3 ? 'sas' : 'gul', konus: v.icinde(12.5, 13.6), bakX: t > 10.4 ? -2.6 : 0, bakY: t < 10.4 ? 2 : 0, bas: t < 10.4 ? 0.05 : -0.08, sol: [-2 - ver * 42, -16 + ver * 8], sag: ver > 0 ? [v.karis(-8, 14, ver), v.karis(-14, -36, ver)] : [-8 + cek * 9, -14 + cek * 4] });
            v.grup(px, py - 6, { aci: -0.1 - ver * 0.25 }, () => { v.kutu(-13, -17, 28, 36, '#d8483a', 3); v.kutu(-13, -6, 28, 13, '#f7e3b0'); v.daire(1, 0, 5.5, '#c98f55'); for (let i = 0; i < 7; i++) v.cizgi([-13 + i * 4.6, -17, -11 + i * 4.6, -22 - cek * 3 * (i % 2)], '#e8e4da', 2.4); if (t > 10.9) { v.daire(-3, -20, 7, '#d9a566'); v.daire(7, -21, 6.5, '#c98f55'); } });
            fener(v, -48, -2, 0.7);
            for (let i = 0; i < 5; i++) if (t > 11) v.daire(8 + v.rs(i) * 22, -2 + v.rs(i + 4) * 6, 1.4, '#d9a566');
          });
          // Berke ve Kerem çadırdan başını uzatır; Kerem el feneri tutar
          kisiCiz(v, 'berke', v.kare([[8.6, 118], [9.7, 152]]), 316, { yon: 1, comel: 1, egil: 0.25, yuz: t < 10.8 ? 'kork' : t < 12.4 ? 'sas' : 'kahkaha', sag: [26, -30], sol: [20, -40] });
          const yr = v.icinde(12.9, 14.1), k = tut(v, 'kerem', kx, 324, { yon: 1, comel: kal < 0.5, yuru: yr ? t * 8 : undefined, egil: kal < 0.5 ? 0.2 : 0.05, yuz: t < 10.8 ? 'kork' : t < 12.3 ? 'sas' : 'gul', sol: [34, -8] }, al > 0 ? iki(v, [390, 262], [t > 14.9 ? 384 : 452, t > 14.9 ? 246 : 244], al) : null);
          const f = k.solEl; v.kutu(f[0] - 5, f[1] - 4, 18, 8, '#e0a52e', 2); v.kutu(f[0] + 11, f[1] - 6, 6, 12, '#4c545c', 2);
          if (isk > 0 && t < 13.2) { const o = isk * (1 - v.ara(12.7, 13.2)), g = v.c.createLinearGradient(f[0], 0, 520, 0); g.addColorStop(0, 'rgba(255,244,200,' + 0.5 * o + ')'); g.addColorStop(1, 'rgba(255,244,200,0)'); v.sekil([f[0] + 17, f[1] - 4, 500, 150, 500, 300, f[0] + 17, f[1] + 4], g); }
          if (t > 14.5) { v.daire(k.sagEl[0] + 5, k.sagEl[1] - 6, 6, '#d9a566'); }
        });
      }
      v.karart(v.ara(8, 8.45) * (1 - v.ara(8.55, 9)));
      v.soz(3.9, 5.5, 'Dışarıda bir ses var.'); v.soz(12.4, 14.2, 'Uyandırdım mı? Alın birer tane.');
    },
  });

  /* Yavru köpek. o.yuru evre, o.bas baş eğimi, o.by başın alçalması, o.yat yatar. Ağzının yerini döndürür. */
  function yavru(v, x, y, o) {
    const r = '#c98f55', k = '#a5703c', a = '#f1ddc0', b = o.b || 1, yon = o.yon || 1, by = o.by || 0, hx = 25 + by * 0.12, hy = (o.yat ? -20 : -42) + by, aci = o.bas || 0, g = '#2a2226';
    v.golge(x, y + 1, 34 * b);
    v.grup(x, y, { bx: yon * b, by: b }, () => {
      v.egri([-22, o.yat ? -12 : -28, -34, o.yat ? -14 : -36, -36 + v.dalga(13, o.yat ? 1 : 6), o.yat ? -22 : -52], r, 6.5);
      if (o.yat) { v.elips(0, -12, 28, 13, r); v.elips(14, -4, 14, 5, k); v.elips(-18, -4, 11, 5, k); }
      else {
        const f = o.yuru, c = by > 12 ? 5 : 0; for (const [bx, p, rr] of [[-17, 0, k], [11, PI, k], [-13, PI, r], [15, 0, r]]) { const s = f === undefined ? 0 : Math.sin(f + p) * 8, h = f === undefined ? 0 : Math.max(0, Math.cos(f + p)) * 5; v.cizgi([bx, -18 + c, bx + s, -3 - h], rr, 8); v.elips(bx + s + 2, -2.5 - h, 5.5, 3, a); }
        v.grup(0, -25 + c * 0.6, { aci: by > 12 ? 0.2 : 0 }, () => { v.elips(0, 0, 25, 13, r); v.elips(3, 6, 17, 6, a); }); v.elips(16, -33 + by * 0.5, 10, 12, r);
      }
      v.grup(hx, hy, { aci: aci }, () => {
        v.elips(0, 0, 17, 16, r); v.elips(12, 6, 11, 8, a); v.elips(21, 2, 4, 3.4, g); v.elips(-11, 3 + (o.kulak || 0), 7, 13, k, 0.35);
        if (o.uyu) v.cizgi([3, -2, 6, 0, 10, -2], g, 2); else { v.daire(6, -3, 3.3, g); v.daire(7, -4.2, 1.1, '#fff'); } if (o.dil) v.elips(14, 15, 3.4, 5.5, '#e0727c');
        if (o.agiz) v.elips(14, 13, 6, 3.4, '#7a3038');
      });
      v.kutu(9, o.yat ? -17 : -34 + by * 0.6, 5, 11, '#3f78b5', 2);
    });
    const X = 17 * Math.cos(aci) - 13 * Math.sin(aci), Y = 17 * Math.sin(aci) + 13 * Math.cos(aci); return [x + yon * b * (hx + X), y + b * (hy + Y)];
  }
  const kemik = (v, x, y, aci, b) => v.grup(x, y, { aci: aci, b: b || 1 }, () => { for (const q of [-1, 1]) for (const d of [-1, 1]) v.daire(q * 40, d * 7, 9, '#efe6d2'); v.kutu(-40, -6.5, 80, 13, '#f7f0e0', 5); v.cizgi([-30, 4, 28, 4], '#ddd0b4', 2); });

  V.film('köpek yavrusu', {
    sn: 15, kapak: 5.9, salla: 1.3, ortam: 'bahce',
    ses: [[2.1, 'pop'], [4.2, 'pop'], [4.6, 'hav'], [7.1, 'pop'], [7.6, 'gul', 'berke'], [9.1, 'pop'], [9.6, 'konus', 'berke', 0.7], [11.1, 'pop'], [13.2, 'gul', 'berke']],
    ciz(v, t) {
      // her tur: [başla, bırak, kemik nereden, nereye, geri geri mi]
      const TUR = [[0.8, 2, 120, 188], [2.8, 4.1, 188, 262], [5, 7, 262, 372, 1], [7.9, 9, 372, 436], [9.8, 11, 436, 520]], YER = 318, B = 1.12;
      let kx = 120, ky = YER - 9, ka = 0, tasi = null, i = TUR.findIndex((q) => t < q[1]); if (i < 0) i = 5; const q = TUR[Math.min(i, 4)], son = i === 5, p = v.ara(q[0] + 0.3, q[1]);
      if (!son && t > q[0]) tasi = q; kx = son ? 520 : v.karis(q[2], q[3], p);
      const iner = son ? 0 : v.ara(q[0] - 0.25, q[0] + 0.1) * (1 - v.ara(q[0] + 0.2, q[0] + 0.45)), once = i > 0 ? TUR[i - 1] : null, dustu = once ? t - once[1] : 9;
      const cek = tasi && q[4], alinmis = tasi && t > q[0] + 0.2, sal = alinmis ? v.dalga(9, 0.16) : 0;
      // yavrunun yeri: ağzı kemiğin tutulduğu noktaya gelsin
      const tx = (u) => u[4] ? u[2] + 40 + 47 * B : u[2] - 45 * B, bx = (u) => u[4] ? u[3] + 40 + 47 * B : u[3] - 45 * B;
      let dx = son ? v.kare([[11, bx(TUR[4])], [11.6, bx(TUR[4])], [12.3, 500]]) : t < q[0] ? (once ? v.karis(bx(once), tx(q), v.ara(once[1] + 0.35, q[0] - 0.15)) : v.kare([[0, 20], [0.6, tx(q)]])) : v.karis(tx(q), bx(q), p);
      const yur = son ? v.icinde(11.6, 12.3) : t < q[0] ? (once ? t > once[1] + 0.35 && t < q[0] - 0.15 : t < 0.6) : p > 0 && p < 1, yat = t > 12.3, yon = cek || (once && once[4] && t < q[0] - 0.4) || (i === 2 && t > 4.75) ? -1 : 1;
      v.kamera(v.kare([[0.8, 225], [2, 240], [4.1, 290], [7, 385], [9, 405], [11, 440]]), 222, v.kare([[0, 1.4], [11, 1.4], [13, 1.55]]), () => {
        v.bahce(); for (let k = 0; k < 24; k++) v.kutu(-60 + k * 32, 206, 22, 46, '#c9a47a', 3); v.kutu(-60, 216, 760, 6, '#b08a5e'); v.kutu(-60, 236, 760, 6, '#b08a5e'); for (let k = 0; k < 9; k++) v.cicek(24 + k * 47 + v.rs(k) * 16, 262, 0.85, ['#e0506e', '#f2b632', '#b06ac0'][k % 3]);
        // bahçenin öbür ucu: kulübe, minder, su kabı
        v.golge(572, 300, 66); v.kutu(524, 226, 96, 74, '#b8703f', 2); for (let k = 0; k < 4; k++) v.cizgi([524, 242 + k * 16, 620, 242 + k * 16], '#a05f34', 1.4); v.sekil([510, 230, 572, 186, 634, 230], '#8f3f34'); v.c.fillStyle = '#3f2a1e'; v.c.beginPath(); v.c.roundRect(550, 250, 44, 50, [22, 22, 0, 0]); v.c.fill(); v.elips(518, 323, 76, 14, '#a8463c'); v.elips(518, 319, 72, 12, '#cf6a52'); v.elips(518, 318, 56, 8, '#f0d9b4'); for (let k = -2; k < 3; k++) v.cizgi([518 + k * 20, 312 + Math.abs(k), 518 + k * 22, 324 - Math.abs(k)], '#dfb98a', 2); v.sekil([452 - 36, 288, 452 - 4, 288, 452 - 8, 300, 452 - 32, 300], '#d8483a'); v.elips(432, 288, 16, 3.6, '#8ec8e4');
        // Berke çimde oturmuş izliyor
        kisiCiz(v, 'berke', 316, 284, { yon: 0, yerde: 1, b: 1.06, yuz: v.icinde(7.1, 8.4) || t > 12.6 ? 'kahkaha' : v.icinde(2, 2.8) || v.icinde(4.1, 4.9) || v.icinde(11, 11.5) ? 'sas' : 'gul', bakX: v.sinir((dx - 316) / 60, -2.4, 2.4), bas: v.sinir((dx - 316) / 1200, -0.14, 0.14), konus: v.icinde(9.6, 10.6), sag: v.icinde(11.6, 13.4) ? [-13 + Math.abs(v.dalga(10, 11)), -12] : v.icinde(9.4, 10.8) ? [40, 20] : [15, -38], sol: v.icinde(11.6, 13.4) ? [13 - Math.abs(v.dalga(10, 11)), -12] : [-15, -38] });
        const bi = v.ara(q[0] - 0.25, q[0]), kal = alinmis ? v.ara(q[0] + 0.2, q[0] + 0.45) : 0;
        const sasi = !son && !tasi && once && dustu < 0.55, bas = son ? (yat ? 0.1 : 0.2) : tasi || iner > 0 ? (cek ? 0.05 : 0.12) * kal + bi * (1 - kal) * 0.35 : sasi ? 0.35 : -0.05;
        const by = yat ? 0 : tasi || iner > 0 ? v.karis(bi * 21, cek ? 15 : 9, kal) : sasi ? 8 : 0, zip = i === 2 && v.icinde(4.5, 5) ? Math.abs(Math.sin((t - 4.5) * 12)) * 5 : 0;
        const ciz = () => yavru(v, dx, (yat ? 316 : YER) - zip, { b: B, yon: yon, yat: yat, uyu: t > 13, yuru: yur ? t * (cek ? 9 : 14) * (cek ? -1 : 1) : undefined, bas: bas + sal * 0.5, by: by, dil: !tasi && !yat && !zip, agiz: zip > 1, kulak: yur ? v.dalga(14, 2) : 0 });
        // kemik: ağızdayken ağza bağlı, düşünce yere bir kez seker
        const golgeK = () => v.elips(kx, YER + 2, 44, 5, 'rgba(20,20,40,0.16)');
        if (yat) { golgeK(); kemik(v, kx, YER - 7, 0, 1); ciz(); }
        else if (kal > 0) { golgeK(); const m = ciz(); if (cek) { const uc = [m[0] - 4, m[1]], a = Math.asin(v.sinir((YER - 14 - uc[1]) / 80, -0.9, 0.9)) * kal; kemik(v, uc[0] - Math.cos(a) * 38, uc[1] + Math.sin(a) * 38, -a, 1); } else kemik(v, v.karis(kx, m[0], 1), v.karis(YER - 9, m[1], kal), sal * 1.6 * kal, 1); yavruAgiz(v, m, yon); }
        else { golgeK(); const d = once && !son || son ? Math.max(0, son ? t - 11 : dustu) : 9, sek = d < 0.18 ? 13 * (1 - Math.pow(d / 0.18, 2)) : d < 0.4 ? Math.sin((d - 0.18) / 0.22 * PI) * 7 : 0; ciz(); kemik(v, kx, YER - 9 - sek, sek * 0.012, 1); }
        if (t > 13) for (let k = 0; k < 3; k++) { const z = ((t - 13) * 0.5 + k / 3) % 1; if (t - 13 > k * 0.6) v.yazi('z', 540 + z * 16, 280 - z * 34, 9 + z * 7, 'rgba(60,70,100,' + (1 - z) + ')'); }
      });
      v.soz(4.3, 5.4, 'Yine düştü.'); v.soz(9.5, 11, 'Az kaldı Karamel!');
    },
  });
  /* Kemiği kavrayan üst dudak: kemik ağzın içinde görünsün */
  function yavruAgiz(v, m, yon) { v.elips(m[0] - yon * 2, m[1] - 6, 11, 6, '#f1ddc0'); v.elips(m[0] + yon * 6, m[1] - 11, 4.4, 3.6, '#2a2226'); }

  V.film('ev ödevi kaydı', {
    sn: 16, kapak: 8.7, salla: 0, ortam: 'oda',
    ses: [[0.7, 'konus', 'ben', 1.4], [3, 'konus', 'ben', 1], [5.4, 'gicir'], [6.4, 'konus', 'ben', 0.5], [8.6, 'hisirti'], [11.5, 'gicir'], [12.3, 'hisirti'], [15, 'konus', 'ben', 0.8]],
    ciz(v, t) {
      const kes = t > 4.6, ac = v.ara(5.4, 6) * (1 - v.ara(11.3, 11.8)), ax = v.kare([[5.9, 66], [7.9, 418], [9.6, 418], [11.2, 66]]), git = v.icinde(5.9, 7.9), don = v.icinde(9.6, 11.2), koy = v.ara(8.2, 8.8), dus = v.ara(12.2, 13);
      v.kamera(320, 186, v.kare([[0, 1.2], [4.6, 1.24], [4.61, 1.05], [11.8, 1.05], [13, 1.14]]), () => {
        v.oda({ duvar: '#d5dfe8', zemin: '#b98f66', pencere: false });
        // raf, resim, yatak
        v.kutu(196, 78, 96, 8, '#a8764a', 2); for (let i = 0; i < 9; i++) v.kutu(200 + i * 9.4, 78 - 30 - v.rs(i) * 8, 8, 30 + v.rs(i) * 8, ['#d8583a', '#3c6fb0', '#e0a52e', '#5fae5b', '#8a5aa8'][i % 5], 1);
        v.kutu(480, 60, 92, 64, '#fbfbf8', 2); v.sekil([484, 120, 508, 88, 526, 106, 542, 82, 568, 120], '#7fb09a'); v.daire(556, 76, 7, '#f2c14e');
        v.kutu(622, 176, 12, 110, '#8a5f3c', 3); v.kutu(446, 214, 12, 72, '#8a5f3c', 3); v.kutu(450, 226, 180, 44, '#f3f0ea', 8); v.kutu(450, 236, 130, 40, '#5a86b8', 6); for (let i = 0; i < 4; i++) v.kutu(464 + i * 30, 236, 9, 40, '#7ba3cf'); v.kutu(576, 212, 48, 24, '#fff', 9);
        // kapı: açıklıktan koridor görünür, kanat içeri döner
        v.kutu(18, 84, 92, 180, '#f4efe6', 3); v.kutu(26, 92, 76, 172, ac > 0.02 ? '#e9c98f' : '#c9ad88', 1); if (ac > 0.02) { v.kutu(26, 250, 76, 14, '#a5794f'); v.kutu(54, 120, 26, 34, '#c9a86c', 2); }
        const kw = 76 * (1 - ac * 0.78); v.sekil([26, 92, 26 + kw, 92 - ac * 5, 26 + kw, 264 + ac * 9, 26, 264], '#b98f64'); v.sekil([32, 104, 26 + kw - 6, 103, 26 + kw - 6, 172, 32, 172], '#c9a57c'); v.sekil([32, 184, 26 + kw - 6, 184, 26 + kw - 6, 250, 32, 250], '#c9a57c'); v.daire(26 + kw - 7, 180, 3.6, '#e8d9a0');
        // anne: parmak ucunda girer, çamaşırı yatağa bırakır, çıkar
        const yigin = (X, Y) => { ['#e2a0a8', '#8fb6d9', '#f2e2b0', '#9fc7a0', '#fff'].forEach((r, i) => { v.kutu(X - 30 + (i % 2) * 3, Y - 9 - i * 8, 58 - (i % 3) * 4, 9, r, 4); v.cizgi([X - 26, Y - 4 - i * 8, X + 20, Y - 4 - i * 8], 'rgba(60,60,90,0.14)', 1.2); }); };
        if (koy >= 1) yigin(500, 238);
        if (v.icinde(5.9, 11.35)) {
          const f = (t - 5.9) * 6.4, y = 292 - (git || don ? Math.abs(Math.sin(f)) * 3 : 0), yx = v.karis(ax + 40, 500, koy), yy = v.karis(206, 238, koy) - Math.sin(koy * PI) * 6;
          v.golge(ax, 293, 26); const ustte = koy < 1; if (ustte && koy > 0) yigin(yx, yy);
          tut(v, 'anne', ax, y, { yon: don ? -1 : 1, yuru: git || don ? f : undefined, egil: git || don ? 0.1 : koy > 0 && koy < 1 ? 0.35 : 0, yuz: v.icinde(8.8, 9.6) ? 'gul' : 'normal', bakX: git || v.icinde(8.8, 9.6) ? -1 : 0, sag: don ? [18, 2] : v.icinde(8.95, 9.6) ? [17, 24] : [20, -30], sol: don ? [-12, -40] : undefined }, ustte ? [Math.min(yx - 6, ax + 58), yy - 2] : null, ustte ? [Math.min(yx - 14, ax + 50), yy - 14] : null);
          if (ustte && koy === 0) yigin(yx, yy);
        }
        // ben: masada, kameraya bakıyor; gözü notlara kayıyor
        const not = v.icinde(1.9, 2.8) || v.icinde(3.7, 4.4) || v.icinde(4.9, 5.4) || t > 12.1 && t < 13.5, kayar = v.icinde(6.2, 11), egl = v.ara(13, 13.5) * (1 - v.ara(14.1, 14.7)), nx = 268, ny = 284;
        v.golge(300, 342, 60); v.kutu(264, 196, 72, 70, '#6d7f92', 10); v.cizgi([272, 262, 266, 344], '#4c545c', 5); v.cizgi([328, 262, 334, 344], '#4c545c', 5); v.kutu(262, 272, 76, 9, '#5b6c7e', 4);
        const yer = [228, 330], kag = t < 12.2 || t > 14.75 ? [nx, ny - 8] : null, bx = 300 - egl * 26;
        const b = tut(v, 'ben', bx, 344 + egl * 28, { yon: 0, b: 1.34, otur: 72 - egl * 60, egil: -egl * 0.25, yuz: kayar ? (t < 9 ? 'sas' : 'normal') : t > 14.6 ? 'gul' : t > 12.1 && t < 13.2 ? 'sas' : 'normal', bas: not ? -0.1 : 0, bakX: kayar ? v.sinir((ax - 300) / 50, -2.6, 2.6) : not ? -1.6 : 0, bakY: not ? 3 : kayar ? 0.5 : 0, konus: !not && (v.icinde(0.6, 4.4) || v.icinde(6.3, 6.9) || t > 15), sag: not || kayar ? [26, -30] : [40 + v.dalga(3.4, 7), 2 + v.dalga(4.6, 12)] }, null, kag || iki(v, [nx, ny - 8], [yer[0] + 14, yer[1] - 12], egl));
        // not kâğıdı: masanın altında dizinde, sonunda kayıp yere düşer
        const kd = t < 12.2 ? 0 : t < 14.1 ? dus : 1 - v.ara(14.1, 14.7), kX = v.karis(nx - 4, yer[0], kd) + Math.sin(kd * PI * 2) * 12, kY = v.karis(ny, yer[1], kd);
        v.grup(kX, kY, { aci: v.karis(-0.12, 0.2, kd) + Math.sin(kd * PI * 2) * 0.4, by: v.karis(1, 0.45, kd) }, () => { v.kutu(-19, -14, 36, 30, '#fffdf5', 1); for (let i = 0; i < 4; i++) v.cizgi([-14, -8 + i * 6, 11 - (i % 2) * 7, -8 + i * 6], '#7d8ea8', 1.4); v.cizgi([-14, 4, 4, 4], '#d8583a', 1.4); }); v.daire(b.solEl[0], b.solEl[1], 6.6, '#ecbd98');
        // masa
        v.kutu(168, 254, 10, 96, '#8a5f3c'); v.kutu(424, 254, 10, 96, '#8a5f3c'); v.kutu(156, 246, 290, 14, '#b98352', 3); v.kutu(156, 246, 290, 4, '#d09a68', 2);
        v.grup(382, 246, {}, () => { v.kutu(-34, -10, 64, 10, '#b8483f', 2); v.kutu(-31, -8, 61, 6, '#fbf6e8'); v.kutu(-28, -20, 58, 10, '#3f8f86', 2); v.kutu(-25, -18, 55, 6, '#fbf6e8'); }); v.kutu(186, 224, 18, 22, '#e0a52e', 3); for (let i = 0; i < 3; i++) v.cizgi([190 + i * 5, 226, 187 + i * 7, 206], ['#d8583a', '#3c6fb0', '#5fae5b'][i], 2.6);
      });
      // kayıt sayacı: üçüncü dakikaya atlar
      const sn = Math.floor(kes ? 172 + (t - 4.6) * 1.0 : 4 + t); v.kutu(18, 16, 88, 26, 'rgba(0,0,0,0.5)', 6); v.daire(32, 29, 5, '#e2473c'); v.yazi(Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0'), 70, 29.5, 15, '#fff');
      v.karart(v.ara(4.2, 4.58) * (1 - v.ara(4.62, 5)));
      v.soz(0.7, 3, 'Kitapta bir çocukla dedesi yola çıkıyor.'); v.soz(6.3, 8, 'Sonra, şey…'); v.soz(14.8, 16, 'Nerede kalmıştım?');
    },
  });
}());
