/* Masaüstü Kaosu – VİDEO SAHNELERİ 1 (araçların anlatımı: js/video/motor.js) */
(function () {
  'use strict';
  const V = window.Oyun.Video;

  V.film('kedi_videosu_99', {
    sn: 13, kapak: 5, ortam: 'oda',
    ses: [[1, 'hisirti'], [2.6, 'hisirti'], [4.2, 'hisirti'], [5.8, 'hisirti'], [8.6, 'konus', 'ben', 0.9], [10.4, 'miyav']],
    ciz(v, t) {
      const cek = v.kare([[1, 0], [1.6, 34], [2.6, 34], [3.2, 70], [4.2, 70], [4.8, 108], [5.8, 108], [6.4, 146]]), kx = 440 - cek;
      v.kamera(320 + v.ara(7, 9) * 30, 180 + v.ara(7, 9) * 60, 1 + v.ara(7, 9) * 0.55, () => {
        v.oda({ duvar: '#e6dcc8', pencere: 60 });
        v.koltuk(600, 292, 170, '#7a8f6a');
        const gerg = v.dalga(6, 2) * (cek > 0 && cek < 146 ? 1 : 0.2);
        v.golge(kx, 306, 78);
        v.kutu(kx - 66, 236, 132, 22, '#8f6b43');
        v.kedi(kx + 4, 292, { hal: 'uyu', b: 1.15, yon: -1 });
        v.kutu(kx - 70, 262 + gerg * 0.2, 140, 44, '#c99a62', 2); v.kutu(kx - 8, 262, 16, 44, '#dcb887'); v.kutu(kx - 58, 272, 34, 16, '#f3ece0', 2); v.cizgi([kx - 52, 277, kx - 32, 277], '#999', 1.5); v.cizgi([kx - 52, 282, kx - 40, 282], '#999', 1.5);
        v.sekil([kx - 70, 262, kx - 98, 250, kx - 92, 244, kx - 64, 258], '#d8ad78'); v.sekil([kx + 70, 262, kx + 98, 252, kx + 92, 246, kx + 64, 258], '#d8ad78');
        v.kisi('baba', kx - 138, 306, { yon: 1, comel: 1, egil: 0.35, sag: [48, -36], sol: [46, -42], yuz: t > 8.4 ? 'gul' : 'ciddi', bas: 0.1 });
        for (let i = 0; i < 3; i++) { const p = (t * 0.45 + i / 3) % 1; v.yazi('z', kx - 14 - p * 16 + i * 3, 226 - p * 40, 12 + p * 9, 'rgba(70,80,110,' + (1 - p) + ')'); }
      });
      v.soz(8.5, 10.3, 'Uyanmadı.'); v.karart(1 - v.ara(0, 0.5));
    },
  });

  V.film('doğum günü', {
    sn: 15, kapak: 6, ortam: 'kalabalik',
    ses: [[1.4, 'pop'], [2.5, 'nota', 67, 0.4], [3, 'nota', 67, 0.3], [3.4, 'nota', 69, 0.6], [4.1, 'nota', 67, 0.6], [4.8, 'nota', 72, 0.6], [5.5, 'nota', 71, 0.9], [2.8, 'konus', 'baba', 3], [3.5, 'konus', 'abla', 2.6], [7.3, 'ruzgar'], [8.2, 'gul', 'abla'], [9.6, 'konus', 'anne', 0.9], [13, 'gul', 'defne']],
    ciz(v, t) {
      const kar = v.ara(1.3, 1.7), ufle = v.ara(7.4, 8), yanik = 1 - ufle, git = v.ara(9.8, 11.6);
      v.oda({ duvar: '#e3cfc0', pencere: 470, gece: true, perde: '#b5647a' });
      for (let i = 0; i < 5; i++) v.balon(40 + i * 50, 66 + (i % 2) * 22 + v.dalga(1.2, 4, i), 0.85, ['#e2574c', '#4a9fd0', '#f2b632', '#5fae5b', '#b06ac0'][i], 40 + i * 50, 130);
      v.kisi('baba', 200, 318, { yon: 0, yuz: t > 7.8 ? 'kahkaha' : 'gul', konus: t > 2.6 && t < 6.6, sag: [34, -10 + v.dalga(5, 7)], sol: [-34, -10 + v.dalga(5, 7)] });
      v.kisi('abla', 440, 318, { yon: 0, yuz: t > 7.8 ? 'kahkaha' : 'gul', konus: t > 3.4 && t < 7, sag: [22, 6 + v.dalga(6, 8, 1)], sol: [-22, 6 + v.dalga(6, 8, 1)] });
      if (t < 11.6) v.kisi('anne', 510 + git * 200, 322, { yon: t > 9.7 ? 1 : -1, yuru: t > 9.8 ? t * 9 : undefined, konus: t > 3 && t < 7.2 || t > 9.4 && t < 10.4, yuz: 'gul' });
      v.kisi('defne', 320, 330, { yon: 0, b: 1.05, yuz: t < 6.6 ? 'gul' : t < 8 ? 'sas' : 'kahkaha', egil: 0, sag: [30, -14], sol: [-30, -14] });
      v.kutu(130, 296, 380, 14, '#f7f1e8', 4); v.kutu(140, 308, 360, 70, '#e9dccb');
      v.pasta(320, 298, 1.15, 6, yanik);
      if (kar > 0) { v.kutu(-80, -80, 820, 520, 'rgba(12,14,40,' + 0.62 * kar * (1 - v.ara(12.2, 12.6)) + ')'); if (yanik > 0) { v.isik(320, 220, 250, '255,180,90', 0.5 * yanik * kar); } }
      if (ufle > 0) for (let i = 0; i < 6; i++) { const p = v.sinir((t - 7.7) / 2.4, 0, 1); v.egri([279 + i * 16.5, 222 - p * 10, 274 + i * 16.5 + v.dalga(4, 5, i), 200 - p * 34, 282 + i * 16.5, 176 - p * 50], 'rgba(220,220,230,' + 0.55 * (1 - p) + ')', 3); }
      v.soz(8.3, 9.5, 'Daha şarkı bitmedi ki!'); v.soz(9.5, 11.2, 'Kibrit neredeydi…');
    },
  });

  V.film('kaykay_düşüş', {
    sn: 12, kapak: 2.6, ortam: 'bahce',
    ses: [[0.8, 'vinn'], [2, 'vinn'], [4, 'carp'], [4.4, 'hisirti'], [6.2, 'gul', 'berke'], [8.6, 'konus', 'berke', 0.8], [10.4, 'konus', 'ben', 0.4]],
    ciz(v, t) {
      const x = v.kare([[0.6, 120], [1.6, 150], [3, 330], [4, 452]]), y = x < 170 ? 190 : x < 300 ? 190 + v.yum((x - 170) / 130) * 106 : 296, dus = v.ara(3.7, 4.2), ks = v.kare([[4, 452], [6.4, 760]]);
      v.kamera(v.karis(300, 400, v.ara(2, 5)), 190, 1.08, () => {
        v.bahce(); v.kutu(-60, 296, 520, 80, '#b9bcc0'); v.kutu(-60, 296, 520, 4, '#d5d8da');
        v.egri([60, 192, 170, 192, 196, 196, 232, 262, 270, 294, 306, 297, 60, 297], '#8c96a3', 0, true); v.kutu(56, 188, 122, 7, '#6b7480', 2); v.cizgi([76, 188, 76, 150, 150, 150], '#c9503f', 4);
        v.agac(640, 300, 1.2, '#5a9d4a');
        const kay = (kx, ky, a) => v.grup(kx, ky, { aci: a }, () => { v.kutu(-28, -11, 56, 5, '#d8483a', 3); v.daire(-17, -4, 4.4, '#f2f2f2'); v.daire(17, -4, 4.4, '#f2f2f2'); });
        const aci = x > 170 && x < 300 ? 0.62 * Math.sin((x - 170) / 130 * Math.PI) : 0;
        kay(dus > 0 ? ks : x, dus > 0 ? 294 : y, dus > 0 ? 0 : aci);
        if (dus < 1) v.kisi('berke', x + dus * 60, y - 9 + dus * 8 - Math.sin(dus * Math.PI) * 34, { don: aci * 0.5 - dus * 0.5, egil: 0.24, ayS: [15, 0], ayA: [-15, 0], sag: [46, 12 + v.dalga(9, 10)], sol: [-44, 8 - v.dalga(9, 10)], yuz: t > 3.3 ? 'sas' : 'gul', kafaUstu: kask });
        else if (t < 7.4) v.kisi('berke', 520, 306, { yerde: 1, yon: -1, sag: [10, -38], sol: [-24, -40], yuz: t < 5.6 ? 'sas' : 'kahkaha', kafaUstu: kask });
        else v.kisi('berke', 520, 306, { yon: 0, yuz: 'gul', konus: t > 8.6 && t < 9.6, sag: [30, 34], kafaUstu: kask });
        if (t > 4 && t < 5) for (let i = 0; i < 9; i++) v.daire(520 + (v.rs(i) - 0.5) * 130 * (t - 3.7), 300 - v.rs(i + 5) * 46 * Math.sin((t - 4) * 3), 2.6, '#5c9a45');
      });
      function kask(c) { v.elips(0, -9, 28, 21, '#2f6fae'); c.fillStyle = '#2f6fae'; v.kutu(-28, -10, 56, 5, '#1f4f80', 2); }
      v.soz(8.5, 10.3, 'Çektin mi?'); v.soz(10.4, 12, 'Çektim çektim.');
    },
  });

  V.film('balık tutma', {
    sn: 15, kapak: 7.4, ortam: 'su',
    ses: [[0.8, 'konus', 'dede', 1.2], [2.6, 'ruzgar'], [3.3, 'su'], [8.4, 'gicir'], [9, 'gicir'], [10, 'su'], [10.4, 'bagir', 'ben'], [11.4, 'konus', 'dede', 0.6], [13.6, 'su']],
    ciz(v, t) {
      v.gok('#79b9e2', '#e6f3f4', 170); v.bulut(120 + t * 2, 58, 1); v.bulut(420 + t, 40, 0.7); v.tepe(178, 52, '#7fae86', 3); v.tepe(182, 26, '#5f9468', 7); v.deniz(178, '#6fb3c4', '#2f7488');
      for (let i = 0; i < 5; i++) v.kutu(30 + i * 84, 268, 13, 90, '#6d4f38'); v.kutu(-60, 256, 480, 18, '#a67c54', 2); for (let i = 0; i < 12; i++) v.cizgi([-40 + i * 40, 257, -40 + i * 40, 273], '#7d5b3d', 1.6);
      const uyu = v.ara(4.4, 5.6), cek = t > 9.6, bx = 540, geri = v.ara(8.2, 9), by = 236 + v.dalga(2, 2) + geri * 12 + (t > 8.2 && t < 9.8 ? v.dalga(20, 3) : 0);
      if (uyu < 0.5) v.kisi('dede', 140, 256, { yon: 1, konus: t > 0.8 && t < 2.2, sag: [48, 20 + v.dalga(3, 10)], yuz: 'gul' });
      else { v.kisi('dede', 130, 258, { yon: 1, yerde: 1, don: -0.32, yuz: t > 11.2 ? 'sas' : 'uyu', sag: [22, -34], sol: [-28, -30], ayS: [62, -10], ayA: [54, -10] }); v.kutu(238, 232, 13, 24, '#4c5a3a', 3); v.kutu(256, 232, 13, 24, '#4c5a3a', 3); v.kutu(236, 250, 20, 6, '#3c4a2c', 2); v.kutu(254, 250, 20, 6, '#3c4a2c', 2); }
      let u = [0, 0];
      const j = v.kisi('ben', 330, 256, { yon: 1, sag: [44, cek ? 8 : -8], sol: [30, cek ? -2 : -18], egil: cek ? -0.12 : 0.05, yuz: t > 8.3 && t < 11 ? 'sas' : 'gul' });
      u = [j.sagEl[0] + 96, j.sagEl[1] - (cek ? 86 : 66) + geri * (cek ? 0 : 22)];
      v.egri([j.solEl[0], j.solEl[1] + 6, j.sagEl[0], j.sagEl[1], u[0] - 24, u[1] + 12 - geri * 10, u[0], u[1]], '#5a4632', 4);
      if (!cek) { if (t > 3.2) { v.cizgi([u[0], u[1], bx, by], 'rgba(255,255,255,0.8)', 1.2); v.daire(bx, by, 6, '#e2483a'); v.daire(bx, by - 2, 4, '#fff'); for (let i = 0; i < 2; i++) { const p = (t * 0.6 + i / 2) % 1; v.c.strokeStyle = 'rgba(255,255,255,' + 0.5 * (1 - p) + ')'; v.c.lineWidth = 1.5; v.c.beginPath(); v.c.ellipse(bx, 244, 8 + p * 26, 3 + p * 8, 0, 0, 7); v.c.stroke(); } } else v.egri([u[0], u[1], u[0] + 40 + v.ara(2.5, 3.2) * 60, u[1] - 20, u[0] + 20 + v.ara(2.5, 3.2) * 100, 180 + v.ara(2.5, 3.2) * 60], 'rgba(255,255,255,0.8)', 1.2); }
      else { const at = v.ara(13.2, 13.8), fx = v.karis(u[0], 570, at), fy = v.karis(u[1] + 74, 262, at) - Math.sin(at * 3.14) * 40; if (at < 1) { if (at === 0) v.cizgi([u[0], u[1], fx, fy - 14], 'rgba(255,255,255,0.8)', 1.2); v.balik(fx, fy, { b: 0.62, renk: '#9fb3bd', aci: -1.3 + v.dalga(18, 0.35) }); } }
      if (t > 13.7) v.duman(570, 250, 0.4, 13.7, '220,240,250');
      v.soz(11.3, 12.9, 'Büyüsün de gelsin.');
    },
  });

  V.film('kar topu savaşı', {
    sn: 13, kapak: 3.6, salla: 1.6, ortam: 'kalabalik',
    ses: [[1.2, 'pop'], [2.1, 'gul', 'ela'], [2.9, 'pop'], [4.3, 'pop'], [5.2, 'bagir', 'kerem'], [6.2, 'pop'], [7.3, 'pop'], [8, 'gul', 'berke'], [10.8, 'bagir', 'ben'], [11.4, 'carp']],
    ciz(v, t) {
      v.gok('#a9c6dc', '#eef4f8', 220); v.kutu(140, 70, 360, 170, '#d9a06a'); v.kutu(130, 60, 380, 14, '#f5f8fb', 4); for (let i = 0; i < 10; i++) { v.kutu(164 + (i % 5) * 66, 92 + (i > 4 ? 62 : 0), 40, 38, '#5f7f95', 2); v.kutu(164 + (i % 5) * 66, 128 + (i > 4 ? 62 : 0), 40, 4, '#fff'); }
      v.cam(60, 262, 1.5, '#3b6f58'); v.cam(596, 258, 1.3, '#3b6f58'); v.kutu(-60, 236, 760, 190, '#eef3f9'); v.elips(300, 380, 420, 80, '#e2eaf3');
      const siper = (x, y, w) => { v.elips(x, y, w, 26, '#dbe5f0'); v.elips(x, y - 7, w * 0.94, 22, '#fbfdff'); };
      const at = (a, sure, x1, y1, x2, y2) => { const p = (t - a) / sure; if (p < 0 || p > 1.5) return; if (p < 1) v.daire(v.karis(x1, x2, p), v.karis(y1, y2, p) - Math.sin(p * 3.14) * 60, 8, '#fff'); else for (let i = 0; i < 9; i++) v.daire(x2 + (v.rs(i) - 0.5) * 90 * (p - 0.9) * 2, y2 + (v.rs(i + 9) - 0.6) * 70 * (p - 0.9) * 2, 4 * (1.5 - p) * 2, '#fff'); };
      const mont = { berke: { ust: '#d8583a' }, ela: { ust: '#7b4fa0' }, kerem: { ust: '#2f7f9a' }, abla: { ust: '#e0a52e' } };
      const bere = (r) => (c) => { v.elips(0, -11, 28, 19, r); v.kutu(-28, -13, 56, 9, v.koyu(r, 0.15), 4); v.daire(0, -31, 7, '#fff'); };
      const firlat = (a) => { const p = v.sinir((t - a + 0.5) / 0.5, 0, 1); return t > a - 0.5 && t < a + 0.4 ? [v.karis(-26, 50, v.yum(p)), v.karis(30, 14, p) + Math.sin(p * 3) * 24] : [18, -20]; };
      const son = v.ara(9.2, 10.6);
      v.kisi('ela', 130 + v.dalga(1, 6), 318, { yon: 1, sag: firlat(1.2) && (t < 3 ? firlat(1.2) : firlat(6.2)), kiy: mont.ela, yuz: 'kahkaha', kafaUstu: bere('#e2574c') });
      v.kisi('berke', 210, 328 - v.ara(4, 4.3) * 4, { yon: 1, sag: firlat(4.3), kiy: mont.berke, yuz: t > 3.4 && t < 4.4 ? 'sas' : 'gul', kafaUstu: bere('#3c6fb0') }); siper(170, 336, 110);
      v.kisi('kerem', 500, 318 + (t > 5 && t < 6 ? 10 : 0), { yon: -1, sag: t < 5 ? firlat(2.9) : firlat(7.3), kiy: mont.kerem, yuz: t > 5 && t < 6 ? 'sas' : 'gul', kafaUstu: bere('#5fae5b') });
      if (son < 1) v.kisi('abla', 440 - son * 60, 330 + son * 20, { yon: t > 9.2 ? 0 : -1, b: 1 + son * 0.3, sag: t > 9.6 ? [20, 56] : firlat(7.9), kiy: mont.abla, yuz: 'kahkaha', kafaUstu: bere('#c04a7a') }); else v.kisi('abla', 380, 350, { yon: 0, b: 1.3, sag: [-10, 20], kiy: mont.abla, yuz: 'kahkaha', kafaUstu: bere('#c04a7a') });
      siper(520, 338, 90);
      at(1.2, 0.8, 175, 210, 500, 250); at(2.9, 0.8, 455, 215, 212, 226); at(4.3, 0.8, 255, 215, 500, 216); at(6.2, 0.9, 175, 210, 440, 235); at(7.3, 0.8, 455, 215, 130, 220); at(7.9, 0.8, 400, 215, 220, 240);
      v.kar(50, 36);
      if (t > 10.6) { const p = v.sinir((t - 10.6) / 0.8, 0, 1); if (p < 1) { v.daire(v.karis(400, 320, p), v.karis(200, 180, p), 9 + Math.pow(p, 3) * 330, '#f7fafd'); v.daire(v.karis(396, 300, p), v.karis(196, 160, p), 5 + Math.pow(p, 3) * 250, '#fff'); } else { v.kutu(-60, -60, 760, 480, '#f4f8fc'); for (let i = 0; i < 14; i++) v.elips(v.rs(i) * 640, v.rs(i + 20) * 360 + (t - 11.4) * 14, 60 + v.rs(i + 40) * 60, 40 + v.rs(i + 60) * 40, i % 2 ? '#e6edf5' : '#fff'); } }
      v.soz(9.3, 10.6, 'Çekme, oyna!');
    },
  });

  V.film('uçurtma', {
    sn: 15, kapak: 11.5, ortam: 'ruzgar',
    ses: [[1.7, 'carp'], [3.7, 'carp'], [5.7, 'carp'], [6.4, 'konus', 'baba', 0.8], [8, 'ruzgar'], [9.4, 'gul', 'defne'], [12, 'ruzgar'], [12.4, 'konus', 'defne', 0.8]],
    ciz(v, t) {
      const den = t < 6 ? (t % 2) / 2 : 1, yuk = v.ara(7, 10);
      let ux, uy, a;
      if (t < 6) { const p = den < 0.55 ? den / 0.55 : 1 - (den - 0.55) / 0.3; const h = Math.max(0, p); ux = 420 + h * 40; uy = 300 - v.yum(Math.min(1, h)) * 90; a = den < 0.55 ? 0.2 : 2.6; if (den > 0.85) { uy = 300; a = 2.9; } }
      else { ux = v.karis(420, 520, yuk) + v.dalga(1.4, 16) * yuk; uy = v.karis(298, 84, yuk) + v.dalga(2.1, 10) * yuk; a = 0.35 + v.dalga(1.9, 0.15); }
      v.gok('#6db7ea', '#e4f3fb', 240); v.bulut((60 + t * 14) % 760 - 60, 70, 1.1); v.bulut((380 + t * 10) % 760 - 60, 120, 0.8); v.tepe(250, 60, '#9ccb86', 2); v.cimen(250, '#93c86a', '#62a04a');
      const j = v.kisi('baba', 170, 322, { yon: 1, sag: [48, -30], sol: [30, -44], yuz: t > 7 ? 'gul' : 'ciddi', bas: -0.12 * yuk, konus: t > 6.4 && t < 7.4, egil: 0.08 });
      const d = v.kisi('defne', 246, 326, { yon: 1, sag: [40, 16 + yuk * 18], sol: [32, 8 + yuk * 16], yuz: t > 9 ? 'kahkaha' : t < 6 && den > 0.55 ? 'uzgun' : 'gul', egil: 0.12 * yuk, bas: -0.2 * yuk, kiy: { ust: '#d8483a' }, konus: t > 12.4 && t < 13.4 });
      v.egri([j.sagEl[0], j.sagEl[1], j.sagEl[0] + 10, j.sagEl[1] + 3, d.omuz[0] - 12, d.omuz[1] + 16], '#b83a2e', 8);
      v.egri([d.sagEl[0], d.sagEl[1], (d.sagEl[0] + ux) / 2, (d.sagEl[1] + uy) / 2 + 26, ux, uy], 'rgba(255,255,255,0.85)', 1.3);
      const kuy = []; for (let i = 0; i < 9; i++) kuy.push(ux - Math.sin(a) * (30 + i * 9) - i * 3 * yuk + Math.sin(t * 5 + i) * 4, uy + Math.cos(a) * (30 + i * 9)); if (t >= 6 || den < 0.85) { v.egri(kuy, '#e0a52e', 2); for (let i = 2; i < 9; i += 2) v.sekil([kuy[i * 2] - 7, kuy[i * 2 + 1] - 3, kuy[i * 2] + 7, kuy[i * 2 + 1] + 3, kuy[i * 2] + 7, kuy[i * 2 + 1] - 3, kuy[i * 2] - 7, kuy[i * 2 + 1] + 3], ['#4a9fd0', '#e2574c'][(i / 2) % 2]); }
      v.grup(ux, uy, { aci: a }, () => { v.sekil([0, -38, 25, -4, 0, 32], '#e2574c'); v.sekil([0, -38, -25, -4, 0, 32], '#f2b632'); v.sekil([0, -4, 25, -4, 0, 32], '#4a9fd0'); v.sekil([0, -4, -25, -4, 0, 32], '#5fae5b'); v.cizgi([0, -38, 0, 32], '#6b4a32', 2); v.cizgi([-25, -4, 25, -4], '#6b4a32', 2); });
      v.soz(6.3, 7.6, 'Bu sefer olacak.'); v.soz(12.3, 14, 'Beni bırakma ama!');
    },
  });
}());
