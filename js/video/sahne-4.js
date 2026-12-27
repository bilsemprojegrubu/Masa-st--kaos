/* Masaüstü Kaosu – VİDEO SAHNELERİ 4 (araçların anlatımı: js/video/motor.js) */
(function () {
  'use strict';
  const V = window.Oyun.Video;

  /* ---------- YARDIMCILAR ---------- */
  /* v.kisi gibi; ayrıca o.sagH / o.solH elin sahnedeki [x, y] hedefidir. Dönen yerler kamera içinde de doğrudur. */
  function kisi(v, kim, x, y, o) {
    o = Object.assign({}, o); const k = Object.assign({}, v.KIM[kim], o.kiy), s = k.boy * (o.b || 1), yon = o.yon === undefined ? 1 : o.yon, m = yon || 1;
    const kal = o.yerde ? 13 : o.comel ? 40 : o.otur ? (o.otur === true ? 46 : o.otur) : o.yuru !== undefined ? 85 + Math.abs(Math.cos(o.yuru)) * (o.kos ? 6 : 4) : 88;
    const e = (o.egil || 0) + (o.kos && o.yuru !== undefined ? 0.16 : 0), se = Math.sin(e), ce = Math.cos(e);
    const cevir = (h, yan) => { const a = yan * (yon ? 2 : 21); return [(h[0] - x) / (m * s) - (a * ce + 51 * se), (y - h[1]) / s - (kal + 51 * ce - a * se)]; };
    if (o.sagH) o.sag = cevir(o.sagH, 1); if (o.solH) o.sol = cevir(o.solH, -1);
    const eski = v._taban; v._taban = v.c.getTransform().inverse(); const j = v.kisi(kim, x, y, o); v._taban = eski; j.s = s; return j;
  }
  const parmak = (v, kim, p, b) => v.daire(p[0], p[1], 7 * v.KIM[kim].boy * (b || 1), v.KIM[kim].ten);   // nesnenin önünde kalan el
  const kes = (v, x, y, w, h, r, f) => { v.c.save(); v.c.beginPath(); v.c.roundRect(x, y, w, h, r); v.c.clip(); f(); v.c.restore(); };
  const nokta = (a, b, p) => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];

  V.film('kardeş kavgası', {
    sn: 14, kapak: 7.6, ortam: 'oda',
    ses: [[0.8, 'konus', 'abla', 0.7], [1.9, 'konus', 'ben', 0.8], [3.2, 'bagir', 'abla'], [6.1, 'pop'], [6.7, 'nota', 76, 0.3], [7.1, 'nota', 79, 0.3], [9, 'gul', 'defne'], [10.2, 'konus', 'ben', 0.7]],
    ciz(v, t) {
      const acik = v.ara(6, 6.3), fark = v.ara(8.8, 9.6), cek = v.dalga(3.6, 10) * (1 - fark);
      v.oda({ duvar: '#dfe3d8', pencere: 66, perde: '#c98a5a' }); v.koltuk(225, 290, 250, '#7d8fb0');
      v.golge(540, 300, 95); v.kutu(452, 240, 176, 60, '#8a6a4c', 4); v.kutu(460, 248, 78, 44, '#79593d', 3); v.kutu(542, 248, 78, 44, '#79593d', 3);
      v.kutu(464, 140, 152, 100, '#26282e', 6); v.daire(474, 233, 3, acik ? '#6fd06a' : '#a04038');
      kes(v, 472, 147, 136, 80, 3, () => {
        v.kutu(472, 147, 136, 80, '#3a3e46'); if (!acik) { v.sekil([472, 147, 520, 147, 484, 227, 472, 227], 'rgba(255,255,255,0.06)'); return; }
        v.c.globalAlpha *= acik; v.kutu(472, 147, 136, 80, '#8fd3ee'); v.bulut(500 + (t * 9) % 90, 164, 0.4); v.elips(530, 236, 90, 30, '#7fc25e');
        const z = Math.abs(Math.sin(t * 4.2)); v.elips(540, 212, 14, 3, 'rgba(0,0,0,0.15)'); v.elips(540, 200 - z * 14, 15, 12, '#f7cf3c'); v.daire(550, 185 - z * 16, 9, '#f7cf3c'); v.sekil([557, 183 - z * 16, 570, 187 - z * 16, 557, 191 - z * 16], '#ef8a32'); v.daire(552, 182 - z * 16, 1.8, '#222'); v.sekil([534, 198 - z * 14, 520, 190 - z * 24, 526, 206 - z * 14], '#e0b426');
      });
      if (acik) v.isik(540, 200, 170, '160,215,240', 0.22 * acik);
      const kx = 240 + cek, ky = 211 + v.dalga(5, 2) * (1 - fark) + fark * 6, ken = t > 9.2;
      const a = kisi(v, 'abla', 178 + cek * 0.8, 308, { yon: 1, egil: -0.08 - cek * 0.012 * (1 - fark), ayS: [22, 0], ayA: [-20, 0], sagH: [kx - 18, ky], solH: [kx - 24, ky + 3], yuz: ken ? 'sas' : 'ciddi', konus: v.icinde(0.8, 1.6) || v.icinde(3.2, 4.2) || v.icinde(5, 5.8) });
      const b = kisi(v, 'ben', 302 + cek * 0.8, 312, { yon: ken ? 1 : -1, egil: ken ? 0 : -0.08 + cek * 0.012, ayS: [20, 0], ayA: [-20, 0], [ken ? 'solH' : 'sagH']: [kx + 18, ky], solH: [kx + (ken ? 18 : 24), ky + 3], yuz: ken ? 'sas' : 'ciddi', konus: v.icinde(1.9, 2.8) || v.icinde(4.2, 5) || v.icinde(10.2, 11) });
      v.grup(kx, ky, { aci: cek * 0.012 }, () => { v.kutu(-27, -7, 54, 13, '#2c2d33', 4); v.daire(-19, -1, 2.6, '#d2483c'); for (let i = 0; i < 6; i++) v.daire(-9 + i * 6, -1, 1.7, '#b9bcc4'); });
      parmak(v, 'abla', a.sagEl); parmak(v, 'ben', ken ? b.solEl : b.sagEl);
      if (t > 3.6) {                                                    // Defne gelir, düğmeye basar, oturur
        const dx = v.kare([[3.6, 680], [5.4, 446]]), otur = t > 7;
        if (otur) kisi(v, 'defne', 424, 330, { yon: 1, yerde: 1, yuz: t > 9 && t < 10.2 ? 'kahkaha' : 'gul', sag: [26, -34], sol: [20, -34], bas: -0.12 });
        else kisi(v, 'defne', dx + v.ara(6.4, 7) * -12, 322, { yon: t < 5.4 ? -1 : 1, yuru: t < 5.4 ? t * 9 : undefined, sagH: t > 5.5 && t < 6.5 ? nokta([462, 262], [475, 234], v.ara(5.5, 6) - v.ara(6.2, 6.5)) : undefined, yuz: 'gul' });
      }
      v.soz(0.7, 1.8, 'Ben aldım önce.'); v.soz(1.9, 3.1, 'Hayır, bendeydi!'); v.soz(10.1, 12, 'Onu kim açtı?'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  /* Deve: ar / on arka ve ön bacakların kalkma oranı (0 çökmüş, 1 ayakta); ustu(): sırtındaki, deveyle birlikte eğilir */
  function deve(v, x, y, ar, on, ustu) {
    const hA = 20 + ar * 62, hO = 20 + on * 62, a = Math.atan2(hA - hO, 92), R = '#c99a5e', K = v.koyu(R, 0.18);
    const bacak = (bx, h, yon, r) => { const L = 43, ac = Math.sqrt(Math.max(0, L * L - h * h / 4)); v.cizgi([x + bx, y - h, x + bx + yon * ac, y - h / 2 - 2, x + bx, y - 5], r, 11); v.elips(x + bx + 3, y - 3, 10, 5, v.koyu(R, 0.35)); };
    v.golge(x + 10, y, 105); bacak(-38, hA, 1, K); bacak(40, hO, 1, K);
    const don = (px, py) => [x + px * Math.cos(a) - py * Math.sin(a), y - (hA + hO) / 2 + px * Math.sin(a) + py * Math.cos(a)];
    bacak(-50, hA, 1, R); bacak(50, hO, 1, R);
    v.grup(x, y - (hA + hO) / 2, { aci: a }, () => {
      v.egri([-60, -20, -74, -8, -72, 14 + v.dalga(3, 4)], K, 5); v.elips(-72, 16 + v.dalga(3, 4), 4, 7, '#6d4c2c');
      v.egri([44, -16, 76, 4, 84, -26, 92, -66], R, 20); v.elips(0, -14, 66, 27, R); v.elips(-4, -36, 34, 27, R);
      v.elips(106, -72, 21, 11.5, R, 0.12); v.elips(120, -67, 11, 8, v.koyu(R, -0.25)); v.sekil([88, -78, 82, -94, 96, -82], K); v.daire(104, -76, 2.6, '#2a2020'); v.cizgi([100, -81, 109, -80], '#6d4c2c', 2); v.cizgi([116, -63, 127, -64], '#7a5632', 1.6);
      v.egri([-38, -36, -30, -60, 0, -66, 24, -58, 32, -34, 26, 0, -32, 0], '#b8433c', 0, true); v.cizgi([-32, -5, 26, -5], '#f0c04a', 4); v.cizgi([-36, -30, 31, -30], '#f0c04a', 3); for (let i = 0; i < 8; i++) v.cizgi([-30 + i * 8, 0, -30 + i * 8, 7], '#f0c04a', 2);
      v.cizgi([28, -62, 28, -74], '#6b4a30', 6);
      if (ustu) ustu();
    });
    return don;
  }

  V.film('çöl yolculuğu', {
    sn: 15, kapak: 3.7, ortam: 'ruzgar',
    ses: [[2, 'gicir'], [2.6, 'bagir', 'ben'], [3.6, 'konus', 'komsu', 1], [5.6, 'gicir'], [7.4, 'gul', 'ben'], [9, 'ruzgar'], [11.8, 'ruzgar']],
    ciz(v, t) {
      if (t < 9) {
        const ar = v.ara(1.8, 3), on = v.ara(5.2, 6.4), y = v.kare([[1.8, 0], [2.8, 1], [4.4, 0.95], [5.2, -0.12], [6, -0.3], [6.8, 0]]), kay = v.kare([[1.8, 0], [2.9, 26], [4.6, 25], [5.4, 0]]), rx = v.kare([[3.2, 500], [7.6, 500], [9, 520]]);
        v.gok('#6fb6e6', '#f7e6c4', 210); v.isik(110, 60, 120, '255,240,180', 0.8); v.daire(110, 60, 22, '#fff3c0');
        v.tepe(226, 60, '#e8c48a', 2); v.tepe(246, 44, '#dfb272', 5); v.kutu(-60, 246, 760, 200, '#e6bd80'); for (let i = 0; i < 9; i++) v.egri([i * 80 - 40, 268 + v.rs(i) * 70, i * 80, 263 + v.rs(i) * 70, i * 80 + 60, 269 + v.rs(i) * 70], 'rgba(160,110,50,0.25)', 2);
        const don = deve(v, 270, 306, ar, on, () => {
          kisi(v, 'ben', -8 + kay, -32, { yon: 1, otur: 46, egil: y, ayS: [22, -10], ayA: [19, -10], sagH: kay > 8 ? [82, -56] : [28, -74], solH: kay > 8 ? [90, -62] : [28, -72], yuz: v.icinde(2, 5.4) ? 'kork' : t > 6.6 ? 'kahkaha' : 'gul', konus: v.icinde(2.6, 3.2), kafaUstu: sapka });
        });
        const ag = don(116, -64), r = kisi(v, 'komsu', rx, 312, { yon: -1, sagH: [rx - 42, 218], sol: t > 3.4 && t < 5.4 ? [v.karis(20, -20, (Math.sin(t * 6) + 1) / 2), 24] : undefined, yuz: t > 6.6 ? 'gul' : 'normal', konus: v.icinde(3.5, 4.9), kiy: { ust: '#efe7d4', alt: '#cdbd9c', etek: 1, biyik: 1, sac: '#3a2a20' }, kafaUstu: ortu });
        v.egri([ag[0], ag[1], (ag[0] + r.sagEl[0]) / 2, Math.max(ag[1], r.sagEl[1]) + 16, r.sagEl[0], r.sagEl[1]], '#7a3b30', 2.4); parmak(v, 'komsu', r.sagEl);
        if (t > 1.8 && t < 4.2) v.duman(222, 304, 0.6, 1.9, '236,206,150'); v.duman(322, 304, 0.6, 5.3, '236,206,150');
      } else {                                                          // devenin sırtından: kulaklar ve tepeler
        const g = t - 9, sal = v.dalga(2.6, 9), z = 1 + g * 0.03;
        v.kamera(320 - sal * 0.7, 180 + v.dalga(5.2, 3), 1.04, () => {
          v.gok('#62aee4', '#f9e4bd', 200); v.isik(470, 70, 130, '255,240,180', 0.8); v.daire(470, 70, 22, '#fff3c0');
          v.grup(320, 200, { b: z }, () => {
            v.sekil([-460, 40, -330, -26, -230, -40, -130, -8, -40, 20, 40, 40], '#e9c88f'); v.sekil([-230, -40, -130, -8, -40, 20, -160, 40], '#d3a463');
            v.sekil([-60, 40, 60, -8, 150, -52, 210, -40, 330, 0, 460, 40], '#e6bf83'); v.sekil([150, -52, 210, -40, 330, 0, 460, 40, 200, 40], '#cf9d5b');
            v.kutu(-460, 14, 920, 300, '#e3b978'); for (let i = 0; i < 12; i++) { const p = (i / 12 + g * 0.05) % 1, q = 18 + p * p * 190; v.egri([(v.rs(i) - 0.5) * 760 - 60 * p, q, (v.rs(i) - 0.5) * 760, q - 6 * p - 2, (v.rs(i) - 0.5) * 760 + 90 * p + 20, q + 2], 'rgba(150,100,45,0.3)', 1 + p * 3); }
            for (let i = 0; i < 3; i++) v.kisi('komsu', -120 + g * 3 + i * 900, 52, { yon: 1, b: 0.36, yuru: t * 5, kiy: { ust: '#efe7d4', alt: '#cdbd9c', etek: 1 }, kafaUstu: ortu });
          });
        });
        const R = '#c99a5e', kx = 320 + sal * 1.6, ky = 214 + v.dalga(5.2, 4, 1), kul = (q) => (v.icinde(10.6, 11.4) || v.icinde(12.8, 13.5)) && q > 0 || v.icinde(11.8, 12.4) && q < 0 ? Math.sin(t * 22) * 0.22 : 0;
        v.egri([222, 420, 268, 330, kx - 26, ky + 40, kx - 20, ky, kx + 20, ky, kx + 26, ky + 40, 372, 330, 418, 420], v.koyu(R, 0.1), 0, true); v.sekil([262, 380, kx - 14, ky + 20, kx + 14, ky + 20, 378, 380], R);
        for (const q of [-1, 1]) v.grup(kx + q * 26, ky - 22, { aci: q * 0.45 + kul(q) }, () => { v.elips(0, -17, 9.5, 21, v.koyu(R, 0.08)); v.elips(0, -15, 5, 14, '#8a6038'); });
        v.elips(kx, ky, 36, 33, R); for (let i = 0; i < 9; i++) v.egri([kx - 16 + i * 4, ky - 24, kx - 18 + i * 4.4, ky - 34, kx - 21 + i * 5.2, ky - 41 - v.rs(i) * 6], '#8d6236', 3.4); v.egri([kx - 33, ky + 10, kx, ky + 24, kx + 33, ky + 10], '#b8433c', 4);
        v.egri([kx - 32, ky + 12, 262, 300, 292, 342], '#7a3b30', 4); v.egri([kx + 32, ky + 12, 378, 300, 350, 342], '#7a3b30', 4);
        v.cizgi([214, 384, 290, 344], '#3f8f6b', 26); v.cizgi([426, 384, 352, 344], '#3f8f6b', 26); v.daire(296, 341, 13, '#ecbd98'); v.daire(346, 341, 13, '#ecbd98');
      }
      function sapka(c) { v.elips(0, -12, 26, 17, '#e9dfc2'); v.elips(3, -10, 38, 6, '#d8caa2'); }
      function ortu(c) { v.egri([-24, 34, -31, 4, -26, -22, 0, -32, 22, -20, 14, -14, -8, -10, -14, 6, -8, 34], '#f3efe4', 0, true); v.cizgi([-25, -15, 20, -17], '#8a4a3a', 4); }
      v.soz(3.5, 5.2, 'Geriye yaslan, geriye!'); v.karart(1 - v.ara(0, 0.4)); v.karart(1 - Math.abs(t - 9) / 0.25);
    },
  });

  V.film('paten kayma', {
    sn: 15, kapak: 5, ortam: 'kalabalik',
    ses: [[0.8, 'hisirti'], [2.2, 'hisirti'], [4.4, 'hisirti'], [5.4, 'konus', 'ben', 0.5], [8.4, 'gicir'], [9.4, 'hisirti'], [10.6, 'hisirti'], [12.2, 'bagir', 'ben'], [13, 'gul', 'ben']],
    ciz(v, t) {
      const git = v.kare([[8.6, 0], [9.6, 30], [12, 232]]), x = 208 + git, titre = (t < 8 ? 1 : 0.5) * (1 - v.ara(12, 12.6)), sl = Math.sin(t * 5.2) * 18 * titre, birak = t > 8.5;
      v.gok('#23365c', '#7f96b8', 170); for (let i = 0; i < 9; i++) v.kutu(-40 + i * 80, 60 + v.rs(i) * 40, 62, 130, '#2c3f62', 2); for (let i = 0; i < 40; i++) if (v.rs(i) > 0.45) v.kutu(-32 + (i % 20) * 34, 110 + (i > 19 ? 26 : 0), 9, 11, '#f3cf82');
      v.cam(40, 206, 1.2, '#35604f'); v.cam(600, 204, 1.4, '#35604f'); v.egri([-40, 30, 160, 62, 320, 34, 480, 62, 690, 28], '#1c2840', 2); for (let i = 0; i < 17; i++) { const lx = -20 + i * 42; v.daire(lx, 48 - Math.cos((lx - 160) / 320 * 6.28) * -8 + 4, 4.4, ['#f4c542', '#e2574c', '#6fc3e0', '#7fcf7a'][i % 4]); }
      v.kutu(-60, 186, 760, 44, '#e9eef4'); v.kutu(-60, 186, 760, 7, '#c0473f'); v.kutu(-60, 222, 760, 8, '#4a78a8');
      v.c.fillStyle = v.gecis(228, 360, '#cfe3f0', '#eef6fb'); v.c.fillRect(-60, 229, 760, 200); for (let i = 0; i < 16; i++) { const q = 238 + v.rs(i) * 116, w = v.rs(i + 9) * 600; v.egri([w - 40, q, w, q + 5, w + 60 + v.rs(i + 3) * 60, q - 2], 'rgba(120,160,190,0.35)', 1.4); }
      for (const [k, h, yy, ust] of [['ela', 60, 246, '#7b4fa0'], ['berke', 52, 238, '#e0a52e']]) { const p = (t * h + v.rs(yy) * 700) % 860 - 100; pat(k, p, yy, { b: 0.62, egil: 0.12, ayS: [Math.sin(t * 3) * 16, 0], ayA: [-Math.sin(t * 3) * 16, Math.max(0, Math.sin(t * 3)) * 9], sag: [24, -34], sol: [-20, -36], kiy: { ust } }); }
      for (let i = 0; i < 5; i++) v.kutu(-24 + i * 72, 250, 7, 68, '#7d8894'); v.kutu(-60, 246, 334, 8, '#a9b4bf', 4); v.kutu(-60, 247, 334, 2.5, '#dfe6ec', 2);   // demir
      const j = pat('ben', x, 326 + (birak ? 0 : Math.abs(sl) * 0.2), birak
        ? { yon: 1, egil: 0.16 + v.dalga(5, 0.1) * titre, ayS: [14 + sl * 0.3, 0], ayA: [-12 - sl * 0.3, 0], sag: t > 12.4 ? [14, 50] : [44, 6 + v.dalga(7, 16) * titre], sol: t > 12.4 ? [-14, 50] : [-42, 4 - v.dalga(7, 16) * titre], yuz: t > 12 ? 'kahkaha' : t < 9.6 ? 'kork' : 'sas', konus: v.icinde(12.2, 12.8), kiy: { ust: '#3f8f6b' }, bere: '#e2574c' }
        : { yon: 1, egil: 0.34 + v.dalga(5.2, 0.06), ayS: [14 + sl, Math.max(0, sl) * 0.3], ayA: [-20 - sl * 0.8, 0], sagH: [250, 247], solH: [236, 247], yuz: v.icinde(4, 7) ? 'sas' : 'kork', bas: v.icinde(4, 7) ? 0.12 : 0, bakX: v.icinde(4, 7) ? v.karis(2.5, -2.5, v.ara(4, 6)) : 0, kiy: { ust: '#3f8f6b' }, bere: '#e2574c' });
      if (!birak) { parmak(v, 'ben', j.sagEl); parmak(v, 'ben', j.solEl); }
      if (v.icinde(3, 8)) { const p = 700 - v.ara(3, 8) * 0 - (t - 3) * 165, d = Math.sin(t * 3.4); pat('defne', p, 344 + d * 3, { yon: 1, b: 1.05, egil: 0.1, ayS: [8 + d * 9, 0], ayA: [-8 - d * 9, Math.max(0, d) * 6], sag: [-14, -46], sol: [-16, -46], yuz: 'gul', kiy: { ust: '#f07f9a', alt: '#5a4a80', sacT: 'kisa', sac: '#2a2020' }, bere: '#f4d04a' }); }
      if (t > 12) { v.cizgi([208, 340, x - 22, 340], 'rgba(90,130,165,0.6)', 2); v.cizgi([200, 346, x - 30, 346], 'rgba(90,130,165,0.6)', 2); }
      v.kar(26, 26);
      function pat(kim, px, py, o) {                                     // paten ve bereli kişi
        const s = v.KIM[kim].boy * (o.b || 1), m = o.yon || 1, k = (o.kiy && o.kiy.ust) || '#4a7ab5';
        o.kafaUstu = () => { const r = o.bere || k; v.elips(0, -11, 28, 19, r); v.kutu(-28, -13, 56, 9, v.koyu(r, 0.15), 4); v.daire(0, -31, 7, '#fff'); };
        const q = kisi(v, kim, px, py - 7 * s, o); for (const a of [o.ayA, o.ayS]) { const ax = px + m * (a[0] + 5) * s, ay = py - 7 * s - a[1] * s; v.cizgi([ax - 14 * s, ay + 7 * s, ax + 15 * s, ay + 7 * s], '#8c98a6', 3 * s); v.kutu(ax - 9 * s, ay - 9 * s, 17 * s, 12 * s, '#f2f4f7', 4 * s); v.cizgi([ax - 7 * s, ay + 3 * s, ax - 7 * s, ay + 7 * s, ax + 7 * s, ay + 7 * s, ax + 7 * s, ay + 3 * s], '#8c98a6', 2 * s); }
        return q;
      }
      v.soz(5.3, 7, 'O nasıl geri geri gidiyor?'); v.soz(12.2, 14.4, 'Bıraktım! Üç metre gittim!'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  V.film('balıkçı teknesi', {
    sn: 16, kapak: 8.6, salla: 1.4, ortam: 'deniz',
    ses: [[0.8, 'konus', 'komsu', 0.6], [2, 'gicir'], [3.8, 'gicir'], [6.2, 'su'], [6.6, 'carp'], [7.6, 'marti'], [9, 'marti'], [12.3, 'su'], [13, 'konus', 'ben', 0.6]],
    ciz(v, t) {
      v.gok('#f0b88a', '#fbe8cf', 170); v.isik(500, 150, 150, '255,225,160', 0.9); v.daire(500, 150, 20, '#fff0c4'); v.bulut(140 + t * 2, 66, 0.9, 'rgba(255,240,225,0.8)'); v.tepe(172, 26, '#a48f9a', 3); v.deniz(168, '#e0a98c', '#35708a');
      const sal = v.dalga(1.5, 0.014), dok = v.ara(5.8, 6.8), kal = v.ara(5, 5.9);
      const n = Math.floor(v.sinir((t - 6.6) * 3.2, 2, 13)); for (let i = 0; i < n; i++) { const g = t * (0.5 + v.rs(i) * 0.4) + i, yak = i < 2 ? 1 : v.ara(6.6 + i * 0.25, 8 + i * 0.25); v.marti(v.karis(740, 430 + v.rs(i + 4) * 170 + Math.cos(g) * 34, yak), 52 + v.rs(i + 20) * 120 + Math.sin(g * 1.3) * 16, 0.7 + v.rs(i + 8) * 0.6, i); }
      v.c.save(); v.c.translate(300, 340); v.c.rotate(sal); v.c.translate(-300, -340);
      v.sekil([-80, 300, 480, 300, 470, 420, -80, 420], '#3f6f94'); v.kutu(-80, 306, 560, 8, '#f2ead8'); v.kutu(-80, 290, 566, 18, '#b08457'); for (let i = 0; i < 14; i++) v.cizgi([-60 + i * 40, 291, -64 + i * 40, 307], '#8b643e', 1.5);
      v.kutu(-80, 90, 146, 200, '#f4efe4', 5); v.kutu(-90, 80, 170, 14, '#c0473f', 4); v.kutu(-10, 116, 56, 50, '#7fa9c0', 4); v.sekil([-4, 160, 12, 120, 22, 120, 6, 160], 'rgba(255,255,255,0.35)'); v.daire(18, 214, 20, '#e2574c'); v.daire(18, 214, 11, '#f4efe4');
      v.kutu(462, 236, 12, 58, '#8b643e', 2);
      const tulum = (r) => ({ ust: r, alt: '#e0a02e' }), as = t < 5.6 ? Math.sin(t * 3.4) : 0, bx = 404 - dok * 24, by = 250 + dok * 26 - Math.sin(kal * 3.14) * 40;
      const git = v.ara(9, 10.6), at = v.sinir((t - 11.2) / 1.1, 0, 1), el = [];
      const ag = (p) => { const r = '#4f7f72'; for (let q = -2; q <= 2; q++) v.egri(p.map((d, i) => i % 2 ? d + q * 5 * (i > 1 && i < p.length - 1 ? 1.5 : 0.4) : d), r, 1.6); for (let i = 0; i + 3 < p.length; i += 2) for (let k = 0; k < 4; k++) { const f = k / 4, X = v.karis(p[i], p[i + 2], f), Y = v.karis(p[i + 1], p[i + 3], f); v.cizgi([X - 4, Y - 11, X + 4, Y + 11], r, 1.4); } };
      const cek = (kim, x, o) => { const h = [x + 40 * v.KIM[kim].boy + as * 9, 218 + as * 5]; const j = kisi(v, kim, x, 292, Object.assign({ yon: 1, egil: -0.1 - as * 0.13, ayS: [22, 0], ayA: [-18, 0], sagH: h, solH: [h[0] - 14, h[1] + 4] }, o)); el.push(j); return j; };
      const birak = t > 6, sap = () => { v.elips(0, -14, 27, 15, '#33506e'); v.kutu(-27, -15, 54, 7, '#28415a', 3); };
      const amca = birak ? { sag: t < 7.4 ? [44, -8 - dok * 14] : [30, -40 + v.dalga(4, 6)], solH: undefined, sol: t < 7.4 ? [36, -14 - dok * 14] : [22, -42 + v.dalga(4, 6, 2)], egil: t < 7.4 ? 0.1 : 0.42 } : {};
      cek('komsu', 236, Object.assign({ kiy: tulum('#7d5a4a'), yuz: t > 6.4 ? 'gul' : 'ciddi', kafaUstu: sap }, birak ? Object.assign({}, amca, { sagH: undefined }) : 0));
      cek('baba', 320, Object.assign({ kiy: Object.assign(tulum('#3f5f7a'), { sac: '#4b3a2c' }), yuz: t > 6.4 ? 'gul' : 'ciddi', konus: v.icinde(0.8, 1.5) }, birak ? Object.assign({}, amca, { sagH: undefined }) : 0));
      const bxk = 158 + git * 268;                                      // ben: önce ağın ucunda, sonra küpeştede
      const b = !birak ? cek('ben', bxk, { kiy: tulum('#3f8f6b'), yuz: 'ciddi' }) : kisi(v, 'ben', bxk, 296, { yon: 1, yuru: v.icinde(9, 10.6) ? t * 8 : undefined, egil: t > 12 ? 0.3 : 0, sag: v.icinde(10.6, 11.3) ? [26 + v.dalga(9, 14), 48] : t > 12.6 ? [34, 12] : undefined, yuz: t > 11.2 ? 'sas' : 'kahkaha', konus: v.icinde(13, 13.8), kiy: tulum('#3f8f6b') });
      if (!birak) { ag([462, 236, 440, 226, el[1].sagEl[0], el[1].sagEl[1], el[0].sagEl[0], el[0].sagEl[1], b.sagEl[0], b.sagEl[1], b.solEl[0] - 16, b.solEl[1] + 34]); v.egri([464, 236, 482, 260, 492, 330], '#4f7f72', 9); for (let i = 0; i < 4; i++) v.daire(480 + i * 5, 256 + ((i * 22 + t * -26) % 80 + 80) % 80, 5, '#ef8a32'); }
      if (kal > 0 && dok < 1) { v.elips(bx, by, 40, 30, 'rgba(79,127,114,0.5)'); for (let i = 0; i < 8; i++) v.balik(bx - 24 + v.rs(i) * 48, by - 14 + v.rs(i + 4) * 32, { b: 0.55, renk: '#a9bcc6', yon: i % 2 ? 1 : -1, aci: v.rs(i) }); for (let i = -3; i <= 3; i++) { v.cizgi([bx + i * 12, by - 26, bx + i * 6, by + 28], '#4f7f72', 1.4); v.cizgi([bx - 36, by + i * 8, bx + 36, by + i * 8], '#4f7f72', 1.4); } }
      if (dok > 0) for (let i = 0; i < 20; i++) { const p = v.sinir((t - 6.1 - i * 0.05) / 0.6, 0, 1), hx = 300 + v.rs(i + 2) * 136, ziv = Math.max(0, Math.sin(t * 9 + i * 2)) * 7 * (1 - v.ara(10, 13) * 0.7); if (p > 0) v.balik(v.karis(bx, hx, p), v.karis(236, 284 - (i % 4) * 5, p * p) - ziv, { b: 0.6, renk: i % 3 ? '#a9bcc6' : '#8fb0a8', yon: i % 2 ? 1 : -1, aci: v.rs(i) * 0.5 - 0.2 }); }
      const eld = (p, a) => v.grup(p[0], p[1], { aci: a || 0 }, () => { v.kutu(-11, -14, 22, 24, '#e8792f', 8); v.elips(-12, -2, 5, 8, '#e8792f', 0.5); v.kutu(-9, 8, 18, 8, '#c55f1f', 3); });
      if (t < 11.2) eld(b.sagEl, -0.4); eld(b.solEl, 0.4); v.c.restore();
      if (t >= 11.2 && at < 1) eld([v.karis(452, 552, at), v.karis(150, 288, at * at) - Math.sin(at * 3.14) * 46], at * 7);
      if (at >= 1) { for (let i = 0; i < 9; i++) { const g = t - 12.3; if (g < 0.9) v.daire(552 + (v.rs(i) - 0.5) * 90 * g, 290 - Math.sin(Math.min(1, g / 0.9) * 3.14) * (14 + v.rs(i + 5) * 34), 3.4, 'rgba(235,247,250,0.9)'); } if (t > 12.7) { v.c.save(); v.c.beginPath(); v.c.rect(500, 200, 140, 92); v.c.clip(); eld([552, 288 + v.dalga(2, 3)], 3.4); v.c.restore(); v.cizgi([530, 292, 576, 292], 'rgba(255,255,255,0.6)', 2); } }
      v.soz(0.7, 1.9, 'Hadi, hep beraber!'); v.soz(12.9, 15, 'Eldivenim gitti.'); v.karart(1 - v.ara(0, 0.5));
    },
  });

  V.film('tırmanma duvarı', {
    sn: 15, kapak: 7.8, ortam: 'kalabalik',
    ses: [[1.2, 'adim'], [2.6, 'adim'], [4, 'adim'], [6.6, 'ruzgar'], [7.4, 'konus', 'hoca', 1.1], [10.6, 'adim'], [12, 'adim'], [14.2, 'can'], [14.5, 'can']],
    ciz(v, t) {
      const Y = v.kare([[0.6, 262], [6, 30], [9.8, 30], [13.8, -196]]), D = 262 - Y, dur = v.icinde(6.3, 9.6), bx = 300;
      const m = (u) => { const k = Math.floor(u); return k + v.yum(v.sinir((u - k - 0.5) / 0.5, 0, 1)); }, zil = v.ara(13.8, 14.2);
      const cy = v.karis(v.karis(Math.min(176, Y - 80), 98, v.ara(6.2, 7) * (1 - v.ara(9.2, 10))), -230, v.ara(12.6, 13.8)), z = 1.05 - 0.31 * v.ara(6.2, 7) * (1 - v.ara(9.2, 10));
      v.kamera(330, cy, z, () => {
        v.kutu(-240, -560, 1140, 860, '#cfd8dc'); for (let i = 0; i < 9; i++) v.kutu(-240, -540 + i * 100, 1140, 3, '#bcc8ce'); for (let i = 0; i < 4; i++) { v.kutu(560, -480 + i * 190, 150, 90, '#a9d0e2', 4); v.kutu(632, -480 + i * 190, 5, 90, '#eef3f5'); }
        v.kutu(-240, 300, 1140, 200, '#c69a63'); v.cizgi([-240, 330, 900, 330], '#e9d9bd', 4); v.kutu(150, 296, 300, 14, '#3f6f9a', 5);
        v.sekil([160, 298, 160, -350, 452, -350, 452, 298], '#b9a88e'); v.sekil([452, 298, 452, -350, 474, -340, 474, 298], '#93846c'); v.sekil([160, 40, 270, -60, 452, 20, 452, 130, 300, 90, 160, 170], '#ab9a80'); v.sekil([160, -200, 330, -300, 452, -260, 452, -170, 280, -130], '#c6b69d'); v.kutu(150, -362, 330, 14, '#6b5f4c', 3);
        const tas = (x, y, i) => { v.elips(x, y + 2, 10, 7, 'rgba(0,0,0,0.18)'); v.elips(x, y, 10, 7, ['#e2574c', '#f2b632', '#4a9fd0', '#5fae5b', '#b06ac0'][i % 5], v.rs(i) * 0.8 - 0.4); };
        for (let i = 0; i < 46; i++) { const x = 176 + v.rs(i) * 262; if (Math.abs(x - bx) > 44) tas(x, 280 - i * 13.4, i * 3 + 1); }
        for (let i = 0; i < 9; i++) { tas(bx + 28, 116 - i * 60, i); tas(bx - 28, 146 - i * 60, i); tas(bx + 14, 252 - i * 60, i); tas(bx - 14, 222 - i * 60, i); }
        // zil
        v.cizgi([bx + 44, -348, bx + 44, -334], '#444', 3); v.grup(bx + 44, -335, { aci: t > 14.1 ? Math.sin(t * 16) * 0.35 : 0 }, () => { v.daire(0, 24, 4.5, '#7a5a1c'); v.sekil([-6, 0, 6, 0, 12, 18, 17, 23, -17, 23, -12, 18], '#e3b23a'); v.cizgi([-5, 5, -8, 17], '#f7dc8c', 2.4); });
        if (t > 14.1) for (let i = 0; i < 3; i++) { const p = ((t - 14.1) * 1.6 + i / 3) % 1; v.c.strokeStyle = 'rgba(227,170,40,' + (1 - p) * 0.8 + ')'; v.c.lineWidth = 3; v.c.beginPath(); v.c.arc(bx + 44, -320, 22 + p * 32, 0, 7); v.c.stroke(); }
        const s = 0.76, elS = [bx + 28, 116 - 60 * m(D / 60)], elA = [bx - 28, 146 - 60 * m(D / 60 + 0.5)];
        if (zil) { const e = nokta(elS, [bx + 42, -314 + (t > 14.1 ? 2 : 0)], zil); elS[0] = e[0]; elS[1] = e[1]; }
        const ip = [bx + 8, -346]; v.cizgi([bx, Y - 66, ip[0] - 5, ip[1]], '#d2483c', 3);
        kisi(v, 'ben', bx, Y, { yon: 0, sagH: elS, solH: elA, ayS: [18, (Y - 252 + 60 * m(D / 60 + 0.5)) / s], ayA: [-18, (Y - 222 + 60 * m(D / 60)) / s], yuz: t > 13.8 ? 'kahkaha' : t > 7.9 ? 'normal' : 'kork', bakY: 1.6, bakX: 1.4, bas: dur ? 0.2 : 0, kiy: { ust: '#3f8f6b' },
          kafaUstu: () => { if (!dur && t < 14.1) v.daire(0, -1, 26.5, '#3a2a20'); v.elips(0, -11, 28.5, 20, '#ef8a32'); v.kutu(-28, -10, 56, 5, '#c96a1c', 2); },
          on: () => { v.cizgi([-17, -86, 17, -86], '#2d3340', 6); v.cizgi([-10, -84, -14, -66], '#2d3340', 4); v.cizgi([10, -84, 14, -66], '#2d3340', 4); if (!dur && t < 14.1) v.daire(0, -84, 4, '#c9ced6'); } });
        const cekis = dur ? 0 : v.dalga(5, 1), h = kisi(v, 'hoca', 520, 308, { yon: -1, bas: -0.38, sagH: [482, 196 + cekis * 10], solH: [486, 222 - cekis * 8], yuz: dur && t > 7.2 ? 'gul' : 'normal', konus: v.icinde(7.3, 8.8), egil: dur ? -0.12 : -0.04, ayS: [16, 0], ayA: [-14, 0] });
        v.cizgi([ip[0] + 5, ip[1], h.sagEl[0], h.sagEl[1], h.solEl[0], h.solEl[1], 508, 218], '#d2483c', 3); v.egri([508, 218, 500, 280, 470, 304, 540, 312, 500, 316], '#d2483c', 3); parmak(v, 'hoca', h.sagEl); parmak(v, 'hoca', h.solEl);
        v.daire(ip[0], ip[1], 8, '#555c66'); v.daire(ip[0], ip[1], 3, '#c9ced6');
      });
      v.soz(7.3, 9.3, 'İp gergin, tutuyorum. Devam et.'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  /* Kişinin kolunu bir nesnenin ÖNÜNDEN yeniden çizer (sarılma, kucakta tutma) */
  function kolOn(v, kim, j, el, renk, dx, dy) {
    const s = j.s, o = j.omuz; v.egri([o[0], o[1] + 6 * s, (o[0] + el[0]) / 2 + (dx || 0), (o[1] + el[1]) / 2 + (dy === undefined ? 14 * s : dy), el[0], el[1]], renk || v.KIM[kim].ust, 14 * s); v.daire(el[0], el[1], 7.5 * s, v.KIM[kim].ten);
  }
  /* Oyuncak ayı: x,y oturduğu yer; agiz 0..1, pil 1 dolu 0 bitik */
  function ayi(v, x, y, b, o) {
    const R = '#b07a48', K = v.koyu(R, 0.15), A = '#e8c79a'; o = o || {};
    v.grup(x, y, { b, aci: o.aci }, () => {
      const el = (o.el || 0) * 16; v.elips(-13, -4, 9, 7, K); v.elips(13, -4, 9, 7, K); v.elips(-13, -4, 5, 4, A); v.elips(13, -4, 5, 4, A);
      v.elips(0, -18, 15, 17, R); v.elips(0, -16, 9, 11, A); v.elips(-16, -24 - el, 5, 9, K, 0.8 - el * 0.04); v.elips(16, -24 - el, 5, 9, K, -0.8 + el * 0.04);
      v.daire(-12, -55, 6.5, K); v.daire(12, -55, 6.5, K); v.daire(-12, -55, 3.4, A); v.daire(12, -55, 3.4, A); v.daire(0, -43, 16, R); v.elips(0, -38, 8.5, 6.5, A);
      if (o.pil === 0) { v.cizgi([-9, -45, -4, -44], '#2a2020', 2); v.cizgi([4, -44, 9, -45], '#2a2020', 2); } else { v.daire(-6.5, -46, 2.3, '#2a2020'); v.daire(6.5, -46, 2.3, '#2a2020'); }
      v.elips(0, -41, 2.8, 2, '#2a2020'); v.elips(0, -35, 3.2, 1 + (o.agiz || 0) * 3, '#7a3038'); v.sekil([-9, -30, 0, -27, -9, -23], '#d2483c'); v.sekil([9, -30, 0, -27, 9, -23], '#d2483c'); v.daire(0, -27, 2.4, '#a8322a');
    });
  }

  V.film('yeni oyuncak', {
    sn: 15, kapak: 5, ortam: 'oda',
    ses: [[1.2, 'hisirti'], [2.3, 'pop'], [2.9, 'nota', 79, 0.2], [3.2, 'nota', 76, 0.3], [4.4, 'gul', 'defne'], [5.4, 'gicir'], [8, 'konus', 'baba', 0.9], [9.4, 'cik'], [12.2, 'konus', 'baba', 0.9], [13.6, 'nota', 60, 0.5]],
    ciz(v, t) {
      v.oda({ duvar: '#e8d6c0', pencere: 90, perde: '#5f9a8a' });
      const cekm = v.kare([[4.8, 0], [5.4, 14], [7.2, 14], [7.6, 0]]), gel = v.ara(10.6, 12), pil = t < 9.4 ? 1 : 0, bx = v.karis(446, 330, gel);
      v.golge(550, 292, 84); v.kutu(478, 206, 144, 84, '#9a7350', 4); v.kutu(472, 200, 156, 9, '#7d5b3d', 3); v.kutu(486, 252, 128, 32, '#86623f', 3); v.daire(550, 268, 3, '#e0c48a');
      v.kutu(560, 150, 40, 50, '#e6eef0', 3); v.kutu(565, 155, 30, 40, '#8fb8c8'); v.elips(580, 188, 12, 8, '#6f9a6a'); v.elips(500, 199, 10, 3, '#6b8f6a'); v.cizgi([500, 198, 496, 178], '#4b8a45', 2); v.elips(494, 176, 8, 5, '#5fae5b'); v.elips(504, 180, 8, 5, '#4d9150'); v.kutu(490, 184, 20, 16, '#c9704a', 3);
      if (t < 7.4) v.kutu(526, 193, 32, 7, '#2c2d33', 2);
      if (t < 10.6) {
        const el = t < 4.4 ? null : t < 7.2 ? [492 + v.dalga(9, 7) * v.ara(5, 5.4), 218 + cekm * 0.4] : t < 7.8 ? nokta([492, 218], [500, 193], v.ara(7.2, 7.5)) : [486, 188];
        if (cekm > 0) { v.kutu(486, 214, 128, 6, '#4a3524'); v.kutu(498 + v.dalga(9, 5), 210, 12, 7, '#d9d2c4', 2); }
        const j = kisi(v, 'baba', bx, 298, { yon: 1, egil: t > 4.4 && t < 7.2 ? 0.2 : 0.02, sagH: el || undefined, solH: t > 7.6 ? [478, 194] : t > 5 && t < 7.2 ? [488 + v.dalga(7, 6, 2), 224] : undefined, bas: t > 7.8 ? 0.2 : t > 4.4 ? 0.15 : 0, yuz: t < 4.4 ? 'gul' : 'ciddi', konus: v.icinde(8, 8.9), bakY: 1.4 });
        v.kutu(486, 214 + cekm, 128, 32, '#86623f', 3); v.daire(550, 230 + cekm, 3, '#e0c48a');
        if (t > 7.5) { v.grup(j.solEl[0] + 4, j.solEl[1] - 3, { aci: -0.5 }, () => { v.kutu(-9, -24, 17, 46, '#2c2d33', 4); if (t > 8.8) { v.kutu(-6, -4, 11, 22, '#14151a', 2); } for (let i = 0; i < 4; i++) v.daire(0, -19 + i * 4, 1.4, '#b9bcc4'); }); if (t > 9.2) { v.kutu(j.sagEl[0] + 1, j.sagEl[1] - 17, 6, 16, '#e0a52e', 2); v.kutu(j.sagEl[0] + 9, j.sagEl[1] - 15, 6, 16, '#e0a52e', 2); } parmak(v, 'baba', j.sagEl); parmak(v, 'baba', j.solEl); }
      } else {
        v.kutu(486, 214, 128, 32, '#86623f', 3); v.daire(550, 230, 3, '#e0c48a'); v.kutu(526, 196, 32, 5, '#2c2d33', 2);
        const j = kisi(v, 'baba', bx, v.karis(298, 316, gel), { yon: -1, yuru: gel < 1 ? t * 7 : undefined, egil: 0.42 * v.ara(12, 12.6), sag: [50, -14], sol: gel < 1 ? undefined : [26, -46], yuz: 'gul', konus: v.icinde(12.2, 13.1), bas: 0.1 });
        for (const q of [0, 1]) { v.kutu(j.sagEl[0] - 9 + q * 8, j.sagEl[1] - 17 + q, 6, 16, '#e0a52e', 2); v.kutu(j.sagEl[0] - 8 + q * 8, j.sagEl[1] - 20 + q, 4, 4, '#cfd3d8', 1); } parmak(v, 'baba', j.sagEl);
      }
      v.elips(215, 334, 190, 24, '#c96f5a'); v.elips(215, 334, 166, 19, '#e0a184');
      const cik = v.ara(2.2, 2.8), al = v.ara(3.5, 4.3), kap = v.ara(1.4, 2.2), kac = v.ara(12.6, 13.1), hop = Math.sin(v.ara(2.2, 3.2) * 3.14) * 14, don = t > 12.8;
      const dk = 176, dy = 334, yon = don ? -1 : 1, sar = t > 4.1, ax = sar ? dk + yon * 23 : v.karis(268, dk + 24, al), ay = sar ? dy - 12 : v.karis(330 - cik * 38 - hop, dy - 12, al);
      const konus = v.icinde(2.7, 3.6) || v.icinde(4.6, 8.4) ? Math.abs(Math.sin(t * 10)) : v.icinde(8.4, 9.4) ? Math.abs(Math.sin(t * 3)) * 0.6 : 0;
      const j = kisi(v, 'defne', dk, dy, { yon, b: 1.2, yerde: 1, sagH: t < 2.2 ? [214 + kap * 6, 292 - kap * 18] : sar ? [ax, ay - 14] : [v.karis(218, ax - 10, al), 284], solH: t < 2.2 ? [216, 288] : undefined, sol: t < 2.2 ? undefined : [22, -30], yuz: t < 2.2 ? 'gul' : t < 3.4 ? 'sas' : kac ? 'ciddi' : 'kahkaha', bas: sar ? 0.14 + (kac ? v.dalga(9, 0.12) : v.dalga(3, 0.05)) : 0, egil: sar ? 0.1 : 0.12 * al });
      if (!sar) { v.kutu(236, 330 - 6, 68, 10, '#3f7f9a', 2); ayi(v, ax, ay, 1, { agiz: konus, el: cik }); }
      const pk = () => { v.kutu(238, 296, 64, 42, '#4a9fd0', 2); v.kutu(265, 296, 10, 42, '#f2b632'); if (kap < 1) v.grup(270 + kap * 78, 292 - Math.sin(kap * 3.14) * 40 + kap * 40, { aci: kap * 2.6 }, () => { v.kutu(-36, -6, 72, 12, '#3f8fc0', 2); v.elips(-8, -12, 9, 6, '#f2b632', 0.5); v.elips(8, -12, 9, 6, '#f2b632', -0.5); }); else v.kutu(326, 330, 72, 12, '#3f8fc0', 2); };
      pk(); if (al > 0 && !sar) ayi(v, ax, ay, 1, { agiz: konus, el: 1 - al });
      if (sar) { ayi(v, ax, ay, 1, { agiz: konus, pil, aci: yon * -0.08 }); kolOn(v, 'defne', j, [ax + yon * 10, ay - 17], v.KIM.defne.ust, 0, 10); }
      if (konus > 0.1 && t < 8.4) for (const q of [-1, 1]) v.egri([ax + q * 24, ay - 50, ax + q * 30, ay - 42, ax + q * 24, ay - 34], 'rgba(90,70,60,' + 0.7 * konus + ')', 2);
      v.soz(2.6, 4.2, 'Merhaba! Ben Fındık!'); v.soz(7.9, 9.8, 'Kumandanınki olur buna.'); v.soz(12.1, 14.2, 'İki dakika verir misin kızım?'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  V.film('arı kovanı', {
    sn: 14, kapak: 6.6, salla: 1.5, ortam: 'bahce',
    ses: [[1.4, 'gicir'], [2, 'konus', 'dede', 0.9], [4, 'hisirti'], [6.4, 'konus', 'abla', 1], [9.6, 'vinn'], [10.4, 'bagir', 'abla'], [12, 'gul', 'dede']],
    ciz(v, t) {
      const yak = v.ara(4.6, 6) - v.ara(10, 10.9), kapak = v.ara(1.2, 2.2), cer = v.ara(3.2, 4.4), kac = v.ara(10, 10.9);
      const ari = (x, y, b) => { v.elips(x - b, y - 2.4 * b, 2.6 * b, 1.7 * b, 'rgba(255,255,255,0.75)', Math.sin(t * 40 + x) * 0.5); v.elips(x, y, 2.9 * b, 2 * b, '#e9ae2a'); v.cizgi([x - 0.2 * b, y - 1.7 * b, x - 0.2 * b, y + 1.7 * b], '#33261a', 1.1 * b); };
      const tul = { ust: '#f4f3ec', alt: '#ebe9df', ayakkabi: '#4a4a44' }, pece = () => { v.kutu(-29, -16, 58, 50, 'rgba(60,70,70,0.32)', 12); v.elips(0, -16, 40, 8, '#e3d3a4'); v.elips(0, -22, 24, 13, '#eadcb2'); v.cizgi([-22, 33, 22, 33], '#f4f3ec', 6); };
      v.kamera(v.karis(320, 336, yak) - kac * 16, v.karis(180, 214, yak), 1 + yak * 0.75 - kac * 0, () => {
        v.bahce(); for (let i = 0; i < 26; i++) v.cicek(v.rs(i) * 660 - 10, 268 + v.rs(i + 40) * 70, 0.5 + v.rs(i + 7) * 0.4, ['#e0506e', '#f4f4ee', '#9a6fd0'][i % 3]);
        const kov = (x, y, b, r) => v.grup(x, y, { b }, () => { v.golge(0, 0, 50); v.kutu(-34, -10, 7, 12, '#6b4a32'); v.kutu(27, -10, 7, 12, '#6b4a32'); v.kutu(-40, -76, 80, 68, r, 2); v.kutu(-40, -43, 80, 3, v.koyu(r, 0.18)); v.kutu(-16, -20, 32, 5, '#3a2c22', 2); });
        kov(190, 262, 0.5, '#e9c46a'); v.kutu(166, 218, 48, 6, '#d9dcd8', 1); kov(480, 264, 0.5, '#7fb0c8'); v.kutu(456, 220, 48, 6, '#d9dcd8', 1);
        v.grup(330, 296, { b: 0.62 }, () => {
          const fy = v.karis(-70, -142 + v.dalga(1.5, 3), cer);
          const a = kisi(v, 'dede', -84, 4, { yon: 1, sagH: cer > 0 ? [-32, fy + 6] : t < 2.2 ? nokta([-34, -84], [-66, -116], kapak) : [-34, -84], solH: cer > 0 ? [-30, fy + 6] : undefined, yuz: 'gul', konus: v.icinde(2, 3) || v.icinde(12, 13), kiy: Object.assign({ kasket: 0 }, tul), kafaUstu: pece, egil: 0.08 });
          kisi(v, 'ben', 92, 6, { yon: -1, egil: 0.06 + 0.26 * v.ara(4.8, 5.8), sag: [20, -36], sol: [14, -38], yuz: t < 4 ? 'normal' : t < 7.5 ? 'sas' : 'gul', kiy: tul, kafaUstu: pece });
          v.kutu(-34, -80, 68, 8, '#4a3524'); for (let i = 0; i < 6; i++) v.kutu(-30 + i * 11, -82, 5, 6, '#c99a5e');
          if (cer > 0) { v.kutu(-38, fy, 76, 7, '#b98a50', 2); v.kutu(-32, fy + 5, 64, 50, '#a8773e', 2); v.kutu(-27, fy + 9, 54, 41, '#e2a530'); for (let i = 0; i < 66; i++) ari(-25 + v.rs(i) * 50 + Math.sin(t * 4 + i) * 1.6, fy + 11 + v.rs(i + 70) * 37 + Math.cos(t * 3 + i) * 1.4, 1.25); }
          kov(0, 0, 1, '#dfe6e0'); if (cer > 0) { v.daire(a.sagEl[0], a.sagEl[1], 7.5, '#f0e6c8'); }
          const kx = v.karis(0, -50, kapak); if (t < 2.4) v.grup(kx, -80 - Math.sin(kapak * 3.14) * 26, { aci: -kapak * 0.5 }, () => v.kutu(-44, -7, 88, 11, '#c9cec9', 2)); else v.grup(-38, -34, { aci: -1.2 }, () => v.kutu(-44, -6, 88, 11, '#c9cec9', 2));
          for (let i = 0; i < 26; i++) { const g = t * (1 + v.rs(i)) + i * 2; if (i < 5 || t > 1.8 + i * 0.05) ari(Math.sin(g) * (50 + v.rs(i + 3) * 90), -100 + Math.cos(g * 1.3) * (26 + v.rs(i + 9) * 60), 1.5); }
        });
      });
      // ablanın arkasında durduğu çit ve dal (kameraya yakın)
      const cy = 322 + yak * 44 - kac * 26; for (let i = 0; i < 6; i++) v.sekil([20 + i * 122, cy + 90, 20 + i * 122, cy - 26, 34 + i * 122, cy - 40, 48 + i * 122, cy - 26, 48 + i * 122, cy + 90], '#a5855f'); v.kutu(-60, cy - 6, 760, 15, '#8d6f4c'); v.kutu(-60, cy - 6, 760, 4, '#b7966e');
      for (let i = 0; i < 9; i++) { const d = kac * 40 - yak * 30; v.elips(-14 + (i % 3) * 32 + d + v.dalga(1.4, 3, i), 6 + Math.floor(i / 3) * 24 + d * 0.4, 26, 12, i % 2 ? '#4d8a45' : '#3f7a3d', 0.5 + v.rs(i) * 0.7); }
      if (v.icinde(8.8, 12)) { const p = v.sinir((t - 8.8) / 1.3, 0, 1), q = v.ara(11, 12); ari(v.karis(400, 330, p) + v.dalga(6, 26) + q * 420, v.karis(190, 170, p) + v.dalga(9, 16) - q * 120, 1.4 + p * p * 11); }
      v.soz(6.3, 8.4, 'Buradan da gayet iyi görünüyor.'); v.soz(10.3, 12, 'Geliyor, geliyor!'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  /* İnce belli çay bardağı: x,y tabağın altı */
  function cay(v, x, y, b, dolu, tabak) { v.grup(x, y, { b: b || 1 }, () => { if (tabak !== false) v.elips(0, -1, 13, 3.4, '#f2f2ee'); v.egri([-7, -25, -7, -20, -4.6, -13, -6.6, -4, -5, -2, 5, -2, 6.6, -4, 4.6, -13, 7, -20, 7, -25], 'rgba(235,245,248,0.75)', 0, true); const h = 3 + 17 * dolu; v.c.save(); v.c.beginPath(); v.c.rect(-9, -3 - h, 18, h); v.c.clip(); v.egri([-6, -25, -6, -20, -3.8, -13, -5.6, -4, -4, -3, 4, -3, 5.6, -4, 3.8, -13, 6, -20, 6, -25], '#b2491f', 0, true); v.c.restore(); }); }

  V.film('kitap okuma', {
    sn: 15, kapak: 7, ortam: 'oda',
    ses: [[1.2, 'hisirti'], [3.2, 'miyav'], [4.4, 'adim'], [5.6, 'hisirti'], [7, 'konus', 'anne', 0.9], [9.6, 'can'], [13.4, 'miyav']],
    ciz(v, t) {
      const z = v.ara(5.8, 7.4);
      v.kamera(320 + z * 10, 180 + z * 26, 1 + z * 0.22, () => {
        v.oda({ duvar: '#dcd6e4', pencere: 40, perde: '#d9a441' });
        v.kutu(556, 90, 6, 200, '#6b5a48'); v.kutu(534, 286, 50, 7, '#5a4a3a', 3); v.isik(559, 110, 170, '255,220,150', 0.4); v.sekil([536, 112, 546, 66, 572, 66, 582, 112], '#f0d79a');
        v.kutu(270, 40, 92, 62, '#8a6a4c', 3); v.kutu(277, 47, 78, 48, '#a9cfdd'); v.dag(310, 95, 60, 34, '#6f8f9a', 1); v.elips(316, 100, 46, 10, '#7fa86a');
        v.koltuk(310, 300, 300, '#a8625a'); v.kutu(420, 212, 44, 34, '#e3b65a', 9);
        const kitY = v.kare([[5.2, 240], [5.7, 256]]), atla = v.ara(4.1, 4.8), otur = t > 5.6, bar = v.kare([[8.4, 0], [9, 1], [9.4, 1]]), yud = v.kare([[9.2, 0], [9.8, 1], [10.6, 1], [11.2, 0], [12.4, 0], [12.9, 1], [13.6, 1], [14.2, 0]]), dolu = v.kare([[9.8, 1], [10.6, 0.7], [12.9, 0.7], [13.6, 0.4]]);
        const sag = t < 5.2 ? [360, 246] : t < 8.4 ? nokta([360, 246], [372, 262], v.ara(5.2, 5.8)) : bar < 1 ? nokta([372, 262], [402, 244], v.ara(8.4, 8.9)) : nokta(nokta([402, 244], [372, 226], v.ara(9, 9.3)), [343, 206], yud);
        const sol = v.icinde(0.8, 2) ? nokta([300, 246], [345, 232], Math.sin(v.ara(0.8, 2) * 3.14)) : t < 5.2 ? [300, 246] : nokta([300, 246], [278, 262], v.ara(5.2, 5.8));
        const j = kisi(v, 'anne', 330, 322, { yon: 0, otur: 46, sagH: sag, solH: sol, bas: t > 5.4 && t < 8 ? 0.1 : yud * -0.05, yuz: t < 4.4 ? 'normal' : t < 6.4 ? 'sas' : yud > 0.6 ? 'uyu' : t > 11 ? 'gul' : 'normal', konus: v.icinde(7, 7.9), bakX: t > 4.2 && t < 5.4 ? -2 : t < 4.2 ? v.dalga(2.2, 1.2) : 0, bakY: t < 4.2 || t > 5.4 && t < 9 ? 2 : 0 });
        v.kitap(330, kitY, 1.35, '#3f6f8a'); if (v.icinde(0.9, 1.9)) { const p = v.ara(0.9, 1.9), q = Math.cos(p * 3.14); v.sekil([330, kitY - 4, 330 + q * 31, kitY - 11 - Math.sin(p * 3.14) * 18, 330 + q * 31, kitY + 10 - Math.sin(p * 3.14) * 14, 330, kitY + 18], '#fffaf0'); }
        for (const q of [-1, 1]) for (let i = 0; i < 4; i++) v.cizgi([330 + q * 7, kitY - 2 + i * 5 - 1, 330 + q * 26, kitY - 6 + i * 5 - 1], 'rgba(90,80,70,0.45)', 1);
        if (t < 5.2) { parmak(v, 'anne', j.sagEl); if (t < 0.8 || t > 2) parmak(v, 'anne', j.solEl); }
        if (t > 1.6 && t < 4.1) v.kedi(v.karis(-60, 206, v.sinir((t - 1.6) / 2.3, 0, 1)), 334, { hal: t < 3.9 ? 'yuru' : 'otur', yuru: t * 9, miyav: v.icinde(3.2, 3.6) });
        else if (t >= 4.1 && !otur) v.kedi(v.karis(206, 268, atla) + v.ara(4.9, 5.5) * 58, v.karis(334, 262, atla) - Math.sin(atla * 3.14) * 40, { hal: 'yuru', yuru: t * 8 });
        else if (otur) v.kedi(330, 268, t < 10.6 ? { hal: 'otur', b: 0.95, bakY: 0.6, bakX: v.dalga(0.9, 1), basY: v.kare([[10, 0], [10.6, 8]]) } : { hal: t > 11.4 ? 'uyu' : 'yat', b: 1 });
        v.kutu(404, 266, 56, 8, '#7a5638', 3); v.kutu(410, 272, 6, 58, '#6a4930'); v.kutu(448, 272, 6, 58, '#6a4930');
        v.elips(418, 265, 13, 3.4, '#f2f2ee');
        if (bar < 1 || t < 8.9) { cay(v, 418, 266, 1, 1, false); v.egri([416, 236, 413 + v.dalga(2, 3), 226, 419, 216], 'rgba(255,255,255,0.5)', 2); if (t > 8.6) parmak(v, 'anne', j.sagEl); }
        else { v.grup(j.sagEl[0] - 3 - yud * 5, j.sagEl[1] + 6, { aci: -yud * 0.5 }, () => cay(v, 0, 0, 0.95, dolu, false)); parmak(v, 'anne', j.sagEl); }
      });
      v.soz(6.9, 8.8, 'Tam da heyecanlı yerinde.'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  V.film('gece yürüyüşü', {
    sn: 16, kapak: 13, ortam: 'gece',
    ses: [[0.6, 'adim'], [1.2, 'adim'], [1.8, 'adim'], [3.2, 'konus', 'hoca', 0.9], [4.4, 'pop'], [9.2, 'konus', 'ela', 0.4], [11.4, 'ruzgar'], [12, 'bagir', 'kerem'], [13.6, 'gul', 'hoca']],
    ciz(v, t) {
      const kapa = [4.9, 4.5, 4.7, 4.3], ac = [12.3, 12, 12.15, 12.6], geri = v.ara(12, 12.7), K = v.ara(5, 5.4), S = K * (1 - v.ara(7, 9.6)), D = 0.34 + 0.66 * K - 0.22 * v.ara(8, 10.4) - 0.6 * geri, yil = v.ara(6.8, 10.4) * (1 - geri * 0.55) + (1 - K) * 0.16, gel = (1 - v.ara(0, 2.6)) * -190, yur = t < 2.7;
      v.gok('#070c22', '#1c2748', 210); if (S > 0) v.kutu(-60, -60, 760, 500, 'rgba(3,4,8,' + S + ')');
      if (yil > 0) { v.c.save(); v.c.globalAlpha = yil; v.grup(320, 90, { aci: -0.32 }, () => { for (let i = 0; i < 5; i++) v.elips(-300 + i * 150, Math.sin(i * 2) * 8, 150, 26, 'rgba(120,130,190,0.09)'); });
        for (let i = 0; i < 230; i++) { const sira = v.sinir(yil * 1.6 - v.rs(i + 31) * 0.6, 0, 1), sac = i % 3 === 0, x = v.rs(i) * 680 - 20, y = sac ? 90 - (x - 320) * 0.33 + (v.rs(i + 200) - 0.5) * 70 : v.rs(i + 200) * 200; v.daire(x, y, (0.6 + v.rs(i + 400) * 1.3) * (i % 17 ? 1 : 1.7), 'rgba(255,253,235,' + sira * (0.65 + 0.3 * Math.sin(t * 1.4 + i)) + ')'); } v.c.restore(); }
      const agac = (x, b, r) => { for (let i = 0; i < 4; i++) v.sekil([x - (46 - i * 9) * b, 250 - (10 + i * 34) * b, x, 250 - (78 + i * 34) * b, x + (46 - i * 9) * b, 250 - (10 + i * 34) * b], r); };
      for (let i = 0; i < 12; i++) agac(-30 + i * 62, 0.62 + v.rs(i) * 0.3, '#0a1120'); agac(10, 1.35, '#060b14'); agac(628, 1.3, '#060b14'); v.kutu(-60, 236, 760, 200, '#1d2a26'); v.sekil([-60, 306, 700, 296, 700, 340, -60, 346], '#3a3a34'); for (let i = 0; i < 20; i++) v.cizgi([v.rs(i) * 660, 262 + v.rs(i + 5) * 26, v.rs(i) * 660 + 3, 252 + v.rs(i + 5) * 26], '#2d4238', 2);
      const korku = v.ara(11.9, 12.3) * (1 - v.ara(14, 14.8)), bak = v.ara(8.6, 9.6) * (1 - v.ara(11.6, 11.9)), el = [];
      const yx = v.karis(700, -80, v.sinir((t - 11) / 1.7, 0, 1)), yy = 128 + Math.sin(t * 5) * 14, fx = 330 + Math.sin(t * 2.4) * 180, fy = 90 + Math.sin(t * 3.1) * 30;
      [['berke', 116], ['kerem', 218], ['ela', 322], ['hoca', 470]].forEach(([kim, x0], i) => {
        const hoca = kim === 'hoca', x = x0 + gel, yon = hoca && t > 2.8 ? -1 : 1, acik = t < kapa[i] || t > ac[i], s = v.KIM[kim].boy, yuk = t > ac[i] ? 40 : -6;
        const j = kisi(v, kim, x, 322 + (i % 2) * 6, { yon, yuru: yur ? t * 7 + i : undefined, egil: korku * (hoca ? 0 : 0.3), sag: t > ac[i] ? [30, 34 - korku * 14] : [38, yuk], sol: korku > 0.3 && !hoca ? [18, 58] : hoca && v.icinde(3, 4.6) ? [30, 20 + v.dalga(6, 8)] : undefined, bas: -0.32 * bak - (t > 12.6 ? 0.15 : 0), yuz: hoca ? (t > 12.4 ? 'kahkaha' : 'normal') : t > 11.7 && t < 14 ? 'kork' : t > 14 ? 'kahkaha' : bak > 0.4 ? 'sas' : 'normal', konus: hoca && v.icinde(3.2, 4.1) || kim === 'ela' && v.icinde(9.2, 9.7) || kim === 'kerem' && v.icinde(12, 12.8), kiy: { ust: ['#d8583a', '#2f7f9a', '#b34a6a', '#7b3f45'][i] } });
        const a = t > ac[i] ? Math.atan2(fy - j.sagEl[1], fx + (i - 1.5) * 50 - j.sagEl[0]) : yon > 0 ? 0.34 : Math.PI - 0.34; el.push([j.sagEl, a, acik]);
        v.grup(j.sagEl[0], j.sagEl[1], { aci: a }, () => { v.kutu(-9, -4, 20, 8, '#c8a23a', 2); v.kutu(9, -6, 7, 12, '#e0be5a', 2); }); parmak(v, kim, j.sagEl);
      });
      v.c.fillStyle = (() => { const g = v.c.createLinearGradient(0, 118, 0, 176), q = v.sinir(D, 0, 1); g.addColorStop(0, 'rgba(3,4,9,' + (K > 0 ? S : 0) + ')'); g.addColorStop(1, 'rgba(3,4,9,' + q + ')'); return g; })(); v.c.fillRect(-60, 118, 760, 320); if (S > 0) v.kutu(-60, -60, 760, 178, 'rgba(3,4,8,' + S * 0.9 + ')');
      for (const [p, a, acik] of el) if (acik) { v.grup(p[0], p[1], { aci: a }, (c) => { const L = t > 12 ? 300 : 190, g = c.createLinearGradient(14, 0, L, 0); g.addColorStop(0, 'rgba(255,240,190,0.55)'); g.addColorStop(1, 'rgba(255,240,190,0)'); v.sekil([14, -5, L, -L * 0.2, L, L * 0.2, 14, 5], g); }); v.isik(p[0], p[1], 60, '255,235,180', 0.35); }
      if (v.icinde(11, 14.6)) { const tk = t > 12.7, X = tk ? fx : yx, Y = tk ? fy : yy, k = Math.sin(t * 17) * 12, r = tk ? '#5a4a68' : '#4a4262'; v.sekil([X, Y - 2, X - 14, Y - 10 - k, X - 34, Y - 4 - k * 1.3, X - 26, Y + 4 - k * 0.6, X - 16, Y + 3, X - 6, Y + 8, X + 6, Y + 8, X + 16, Y + 3, X + 26, Y + 4 - k * 0.6, X + 34, Y - 4 - k * 1.3, X + 14, Y - 10 - k], r); v.elips(X, Y + 1, 6, 9, v.koyu(r, 0.2)); v.sekil([X - 5, Y - 5, X - 5, Y - 14, X, Y - 7, X + 5, Y - 14, X + 5, Y - 5], v.koyu(r, 0.2)); }
      v.soz(3.1, 4.6, 'Şimdi fenerleri kapatın.'); v.soz(11.9, 13.4, 'Aç aç aç!'); v.karart(1 - v.ara(0, 0.5));
    },
  });

  V.film('uçak yolculuğu', {
    sn: 16, kapak: 10.4, salla: 0.7, ortam: 'motor',
    ses: [[1, 'ruzgar'], [4.4, 'konus', 'defne', 0.4], [7.9, 'bagir', 'defne'], [8.2, 'konus', 'defne', 0.6], [10.4, 'konus', 'defne', 0.8], [12.9, 'konus', 'defne', 0.6], [14.4, 'gul', 'abla']],
    ciz(v, t) {
      v.c.fillStyle = v.gecis(0, 360, '#eceef0', '#c9ced4'); v.c.fillRect(-60, -60, 760, 480); v.cizgi([-60, 20, 700, 12], '#b9bfc6', 3); v.cizgi([600, -40, 612, 400], '#b9bfc6', 3);
      v.kutu(186, 26, 396, 250, '#d3d8dd', 92); v.kutu(194, 32, 380, 238, '#f7f8f9', 88);
      const kara = v.karis(1, 0, v.sinir((t - 5.6) / 3, 0, 1)), ortu = v.kare([[3, 1], [4.4, 0.12], [15, 0.1]]);
      kes(v, 210, 46, 348, 210, 76, () => {
        v.gok('#2f7fcf', '#bfe3f7', 130); v.kutu(180, 128, 420, 160, '#2f86b4'); for (let i = 0; i < 22; i++) { const y = 134 + v.rs(i) * 120, x = 580 - ((v.rs(i + 7) * 400 + t * (14 + (y - 130) * 0.2)) % 400); v.cizgi([x, y, x + 10, y], 'rgba(255,255,255,0.35)', 1.4); } if (t < 8.4) v.sekil([500 - t * 16, 196, 526 - t * 16, 196, 521 - t * 16, 201, 505 - t * 16, 201], '#fff');
        const kx = 210 + kara * 400; if (t > 5.4) { v.egri([kx + 10, 128, kx + 30, 150, kx - 4, 176, kx + 24, 210, kx - 20, 270, 1100, 270, 1100, 128], '#efdcae', 0, true); v.egri([kx + 22, 128, kx + 42, 150, kx + 8, 176, kx + 36, 210, kx - 6, 270, 1100, 270, 1100, 128], '#8fbf72', 0, true);
          kes(v, Math.max(200, kx + 30), 128, 500, 150, 0, () => { for (let i = 0; i < 7; i++) v.elips(700 - t * 16 + i * 70 - 200, 150 + v.rs(i) * 90, 46, 14, i % 2 ? '#7fb163' : '#b9cf7a'); v.cizgi([200, 214, 600, 190], '#d9d3c2', 4); });
          for (let i = 0; i < 26; i++) { const sr = i % 4, y = 146 + sr * 28, x = 590 - ((t - 5.6) * (18 + sr * 5) - Math.floor(i / 4) * 66 - v.rs(i) * 24 - 30); if (x > kx + 34 && x < 620) ev(x, y, 0.55 + sr * 0.17); } }
        for (let i = 0; i < 34; i++) { const s = i % 5, y = 140 + s * 27, x = 640 - ((v.rs(i) * 520 + t * (16 + s * 9)) % 520), acik = i % 9 === 0 ? 1 : ortu; if (acik > 0.13) v.grup(x, y, { op: acik }, () => v.bulut(0, 0, 0.9 + s * 0.22, s % 2 ? '#ffffff' : '#eef4fa')); }
        if (ortu > 0.2) v.kutu(180, 236, 420, 60, 'rgba(250,252,255,' + ortu + ')');
        const kn = v.dalga(1.6, 2); v.sekil([600, 176, 600, 236, 330, 168 + kn, 322, 160 + kn], '#c3cad2'); v.sekil([600, 176, 600, 190, 330, 163 + kn, 322, 160 + kn], '#e6eaee'); v.sekil([322, 160 + kn, 334, 168 + kn, 322, 132 + kn, 314, 130 + kn], '#d2483c'); v.cizgi([420, 184, 600, 226], '#9aa3ad', 1.6); v.elips(500, 214, 34, 13, '#aab3bd', 0.16); v.elips(470, 209, 7, 11, '#59626c', 0.16);
        v.sekil([250, 40, 300, 40, 240, 262, 190, 262], 'rgba(255,255,255,0.12)');
      });
      function ev(x, y, b) { v.kutu(x - 10 * b, y - 10 * b, 20 * b, 12 * b, '#f6efe2'); v.sekil([x - 13 * b, y - 9 * b, x, y - 20 * b, x + 13 * b, y - 9 * b], '#cf4a35'); v.kutu(x - 2.6 * b, y - 5 * b, 5 * b, 7 * b, '#7a5638'); v.daire(x + 15 * b, y - 2 * b, 5 * b, '#4f8f4c'); }
      v.kutu(-60, 236, 190, 200, '#4d6d92', 18); v.kutu(-60, 110, 122, 260, '#5b7ca3', 24); v.kutu(-60, 110, 122, 40, '#e9ecef', 18);
      const goster = v.ara(7.6, 8), el = t < 7.6 ? [204, 210] : nokta([204, 210], [v.kare([[8, 212], [10, 206], [10.4, 214], [12.4, 208], [12.8, 212]]) + v.dalga(9, 1.5), v.kare([[8, 170], [10, 170], [10.4, 206], [12.4, 200], [12.9, 180]])], goster);
      const j = kisi(v, 'defne', 164, 340 + (t > 7.8 ? -Math.abs(Math.sin(t * 6)) * 4 * (1 - v.ara(9, 9.6)) : 0), { yon: 1, b: 1.62, sagH: el, solH: [196, 224], yuz: v.icinde(4.2, 5.6) ? 'sas' : t > 7.7 ? 'kahkaha' : 'gul', konus: v.icinde(4.4, 4.9) || v.icinde(8, 8.8) || v.icinde(10.4, 11.3) || v.icinde(12.9, 13.6), bas: 0.06, egil: 0.05 });
      if (goster > 0.5) v.cizgi([j.sagEl[0], j.sagEl[1], j.sagEl[0] + 12, j.sagEl[1] - 3], v.KIM.defne.ten, 5);
      v.kutu(60, 292, 240, 120, '#5b7ca3', 20); v.kutu(60, 292, 240, 16, '#7394ba', 8);
      v.soz(7.9, 9.7, 'Bizim ev! Bizim evi buldum!'); v.soz(10.3, 12.3, 'Yok yok, bizimki bu.'); v.soz(12.8, 15, 'Bu da bizim ev.'); v.karart(1 - v.ara(0, 0.4));
    },
  });
}());
