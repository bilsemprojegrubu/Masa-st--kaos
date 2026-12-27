/* Masaüstü Kaosu – VİDEO SAHNELERİ 3 (araçların anlatımı: js/video/motor.js) */
(function () {
  'use strict';
  const V = window.Oyun.Video, PI = Math.PI;

  /* ---------- BU DOSYANIN YARDIMCILARI ---------- */
  /* Eklem yerlerini o anki çizim uzayına çevirir (kamera yaklaşmışken de eşya ele denk gelsin) */
  function yerel(v, j) {
    const M = v._taban.multiply(v.c.getTransform()).inverse();
    for (const a of ['sagEl', 'solEl', 'bas', 'omuz', 'kalca', 'agiz']) { const p = j[a]; j[a] = [p[0] * M.a + p[1] * M.c + M.e, p[0] * M.b + p[1] * M.d + M.f]; }
    return j;
  }
  const kisi = (v, kim, x, y, o) => yerel(v, v.kisi(kim, x, y, o));
  /* Kişiyi çizer; elleri ekrandaki [x, y] noktalarına uzanır (yetişmezse o yöne uzanır) */
  function tut(v, kim, x, y, o, sag, sol) {
    const s = v.KIM[kim].boy * (o.b || 1), on = o.yon === 0, m = on ? 1 : (o.yon || 1), e = (o.egil || 0) + (o.kos ? 0.16 : 0);
    let k = 88; if (o.yuru !== undefined) k = 85 + Math.abs(Math.cos(o.yuru)) * 4 * (o.kos ? 1.5 : 1); if (o.otur) k = o.otur === true ? 46 : o.otur; if (o.comel) k = 40; if (o.yerde) k = 13;
    const el = (p, yan) => { const px = yan * (on ? 21 : 2); return [(p[0] - x) / (m * s) - px * Math.cos(e) - 51 * Math.sin(e), -k - 51 * Math.cos(e) + px * Math.sin(e) - (p[1] - y) / s]; };
    if (sag) o.sag = el(sag, 1); if (sol) o.sol = el(sol, -1);
    return kisi(v, kim, x, y, o);
  }
  /* Sırtı bize dönük kişi: yüzün yerine saç gelir */
  function arkadan(v, kim, x, y, o) {
    o = Object.assign({ yon: 0 }, o); const k = Object.assign({}, v.KIM[kim], o.kiy), ek = o.kafaUstu, s = k.sac;
    o.kafaUstu = (c) => {
      if (k.sacT === 'kel') { v.daire(0, 0, 25.5, k.ten); v.elips(0, 9, 26, 12, s); } else v.daire(0, -1, 26.5, s);
      if (k.sacT === 'uzun') v.kutu(-27, -6, 54, 52, s, 13); if (k.sacT === 'omuz') v.kutu(-28, -6, 56, 34, s, 13);
      if (k.sacT === 'atkuyruk') { v.egri([0, -8, 7 + v.dalga(2, 2), 14, 1, 42], v.koyu(s, 0.18), 14); v.daire(0, -7, 6, '#d8584a'); }
      if (k.sacT === 'ikikuyruk') v.cizgi([0, -26, 0, 20], v.koyu(s, 0.25), 2); if (k.sacT === 'topuz') v.daire(0, -10, 12, v.koyu(s, 0.1));
      if (k.kasket && !ek) { v.elips(0, -9, 28, 18, k.kasket); v.kutu(-27, -6, 54, 6, v.koyu(k.kasket, 0.2), 3); }
      if (ek) ek(c);
    };
    return kisi(v, kim, x, y, o);
  }
  /* Küçük havai fişek: yükselir, açılır, söner */
  function fisek(v, a, x, y, r, renk, yer) {
    const g = v.t - a; if (g < 0 || g > 2.6) return;
    if (g < 0.7) { const p = 1 - Math.pow(1 - g / 0.7, 2), fy = v.karis(yer, y, p); v.cizgi([x, fy + 12, x, fy], 'rgba(255,220,160,0.7)', 1.6); return; }
    const p = Math.min(1, (g - 0.7) / 0.7), ac = 1 - Math.pow(1 - p, 3), so = 1 - v.sinir((g - 1.3) / 1.3, 0, 1);
    v.isik(x, y, r * 2.6, renk, 0.3 * so * p);
    for (let i = 0; i < 16; i++) for (const q of [1, 0.58]) { const u = i * PI / 8 + q, d = r * ac * q, dy = (g - 0.7) * (g - 0.7) * 5; v.cizgi([x + Math.cos(u) * d * 0.72, y + Math.sin(u) * d * 0.72 + dy * 0.6, x + Math.cos(u) * d, y + Math.sin(u) * d + dy], 'rgba(' + renk + ',' + so + ')', 1.5); }
  }
  /* Kanadı istenen açıklıkta kelebek (ac: 0..1) */
  function kelebek(v, x, y, b, ac) { v.grup(x, y, { b: b, aci: 0.25 }, () => { for (const q of [-1, 1]) { v.elips(q * 10 * ac, -6, 10 * ac + 1, 9, '#f08a2c'); v.elips(q * 8 * ac, 6, 7 * ac + 1, 7, '#d96f1f'); v.daire(q * 12 * ac, -8, 2.6 * ac, '#fff2d0'); v.cizgi([0, -9, q * 5, -17], '#3a2f2a', 1.2); } v.elips(0, 0, 2.2, 10, '#3a2f2a'); }); }
  function lale(v, x, y, b, renk) {
    const s = v.dalga(1.4, 2, x); v.grup(x, y, { b: b }, () => { v.egri([-2, 0, -13, -14, -9, -27], '#5fa04e', 6); v.egri([2, 0, 12, -12, 9, -22], '#4f9044', 6); v.cizgi([0, 0, s, -34], '#4b8a45', 3); const k = v.koyu(renk, 0.14); v.sekil([s - 10, -50, s - 9, -38, s, -32, s + 9, -38, s + 10, -50, s + 4, -44, s, -52, s - 4, -44], k); v.elips(s, -40, 7, 9, renk); v.sekil([s - 6, -42, s, -54, s + 6, -42], renk); });
  }
  /* İki rengin karışımı (p: 0..1), #rrggbb döner */
  function renk(a, b, p) { const n = parseInt(a.slice(1), 16), m = parseInt(b.slice(1), 16), f = (k) => Math.round(((n >> k) & 255) + (((m >> k) & 255) - ((n >> k) & 255)) * Math.max(0, Math.min(1, p))); return '#' + ((1 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)).toString(16).slice(1); }
  const mod = (a, n) => ((a % n) + n) % n;

  V.film('havai fişek', {
    sn: 15, kapak: 9.4, salla: 1.5, ortam: 'kalabalik',
    ses: [[0.6, 'fisek'], [2, 'fisek'], [4.3, 'fisek'], [6.9, 'konus', 'ben', 0.7], [8.2, 'fisek'], [10.5, 'fisek'], [11.3, 'bagir', 'komsu'], [12.6, 'alkis', 1.8]],
    ciz(v, t) {
      const pan = v.kare([[5, 0], [6.2, 130], [7.6, 130], [8.4, 20]]);     // çeken yana kaçıyor, amca da aynı yana
      const ax = v.kare([[2.4, 505], [3.7, 330], [5.6, 330], [6.7, 238], [7.9, 238], [8.8, 335]]), kal = v.kare([[10.6, 0], [11.4, 1], [13.8, 1], [14.5, 0]]);
      v.gece(214, null); v.grup(-pan, 0, {}, () => {
        v.tepe(216, 34, '#141c36', 2); v.sekil([600, 230, 600, 190, 690, 170, 860, 200, 860, 230], '#141c36'); for (let i = 0; i < 44; i++) v.daire(-40 + i * 19, 208 - v.rs(i) * 12, 1.3, ['#ffd98a', '#ffeccb', '#f6b26a'][i % 3]);
      });
      v.deniz(214, '#1d2c50', '#0b1222');
      v.grup(-pan, 0, {}, () => {
        v.sekil([296, 212, 366, 212, 356, 222, 306, 222], '#0a0f1e'); v.kutu(322, 202, 16, 10, '#0a0f1e');
        const L = [[0.4, 330, 96, 24, '255,120,100'], [1.8, 300, 120, 18, '255,214,110'], [2.4, 364, 84, 22, '130,200,255'], [4.1, 330, 100, 26, '150,235,150'], [6, 345, 92, 24, '255,150,210'], [8, 330, 112, 26, '255,210,110'], [8.5, 296, 84, 22, '130,200,255'], [8.9, 372, 90, 22, '255,120,100'], [10.3, 340, 118, 28, '255,214,110'], [10.9, 300, 130, 24, '150,235,150'], [11.5, 380, 126, 26, '255,150,210'], [12.1, 336, 108, 30, '130,200,255']];
        for (const f of L) { fisek(v, f[0], f[1], f[2], f[3], f[4], 206); const g = t - f[0] - 0.7; if (g > 0 && g < 1.6) v.elips(f[1], 238, 26, 7, 'rgba(' + f[4] + ',' + 0.22 * (1 - g / 1.6) + ')'); }
      });
      // önümüzdeki kalabalık
      v.grup(-pan * 1.5, 0, {}, () => { const K = [['abla', 40, 428], ['dede', 118, 440], ['ela', 190, 414], ['anne', 262, 442], ['hoca', 520, 440], ['anneanne', 596, 424], ['kerem', 668, 414], ['baba', 742, 446], ['ela', 820, 420]]; K.forEach((k, i) => arkadan(v, k[0], k[1], k[2] + v.dalga(1.3, 2, i), { kiy: { kasket: 0 }, sag: i === 3 || i === 7 ? [6, 44] : undefined, on: i === 3 || i === 7 ? (c, j) => { v.kutu(j.sag[0] - 11, j.sag[1] - 34, 22, 36, '#1a1d26', 4); v.kutu(j.sag[0] - 9, j.sag[1] - 31, 18, 28, '#33507a', 2); } : null })); });
      v.kutu(-60, 214, 760, 220, 'rgba(8,12,30,0.62)');
      const sapka = () => { v.elips(0, 4, 50, 12, '#b88f4e'); v.elips(0, 1, 50, 11, '#e6c37e'); v.kutu(-26, -37, 52, 38, '#edcd8c', 13); v.elips(0, -35, 15, 3.5, '#d3aa62'); for (let i = 0; i < 6; i++) v.cizgi([-25 + i * 0.5, -28 + i * 5, 25 - i * 0.5, -28 + i * 5], '#d3aa62', 1); for (let i = -4; i < 5; i++) v.cizgi([i * 5.4, -31, i * 6, -1], '#d3aa62', 0.8); v.kutu(-28, -10, 56, 10, '#a83c34', 2); v.cizgi([-20, -8, -38, -34], '#e9eef0', 5); v.cizgi([-20, -8, -36, -32], '#9fb0b8', 1.2); };
      arkadan(v, 'komsu', ax, 598 + v.dalga(1.6, 3), { b: 2.1, bas: v.dalga(0.9, 0.05), kiy: { ust: '#c7643f', sac: '#8f8a86' }, sag: kal > 0 ? [v.karis(8, -14, kal), v.karis(-20, 60, kal) + v.dalga(7, 3) * kal] : undefined,
        kafaUstu: () => { if (kal < 0.35) v.grup(0, -14, {}, sapka); }, on: (c, j) => { if (kal >= 0.35) { v.grup(j.sag[0] - 6, j.sag[1] - 4, { aci: v.dalga(6, 0.16) }, sapka); v.elips(j.sag[0] - 2, j.sag[1] + 3, 9, 6, '#eabf9d'); } } });
      v.soz(6.8, 8.3, 'Amca, şapka…'); v.soz(12.4, 14.2, 'Yaşa! Çok güzel!'); v.karart(1 - v.ara(0, 0.5));
    },
  });

  V.film('trenle yolculuk', {
    sn: 16, kapak: 8.4, salla: 1.3, ortam: 'tren',
    ses: [[2.6, 'ruzgar'], [3.4, 'hisirti'], [7, 'ruzgar'], [8.6, 'konus', 'baba', 0.4], [11.6, 'ruzgar'], [12.8, 'konus', 'baba', 0.9]],
    ciz(v, t) {
      const TUN = [[2.6, 5], [7, 9.6], [11.6, 15.2]], c = v.c; let kara = 0;
      for (const q of TUN) kara = Math.max(kara, v.ara(q[0] + 0.1, q[0] + 0.5) * (1 - v.ara(q[1], q[1] + 0.4)));
      const sars = v.dalga(9, 0.8);
      v.kutu(-60, -60, 760, 480, '#cdbf9f'); v.kutu(-60, 262, 760, 160, '#8f6b46'); for (let i = 0; i < 9; i++) v.cizgi([-20 + i * 90, 268, -20 + i * 90, 400], '#7a5938', 2);
      c.save(); c.beginPath(); c.roundRect(76, 28, 488, 216, 16); c.clip();
      v.gok('#74b6e4', '#eaf4f6', 200); for (let i = 0; i < 3; i++) v.bulut(mod(i * 270 - t * 12, 800) - 80, 62 + i * 14, 0.8);
      for (let i = 0; i < 6; i++) v.dag(mod(i * 190 - t * 26, 1140) - 230, 222, 330, 112 + v.rs(i) * 52, i % 2 ? '#7d93b3' : '#8ea2be', true);
      const tepe = (hiz, y, h, renk) => { c.fillStyle = renk; c.beginPath(); c.moveTo(40, 300); for (let x = 40; x <= 600; x += 14) { const u = x + t * hiz; c.lineTo(x, y - h * (0.5 + 0.5 * Math.sin(u * 0.011) * Math.cos(u * 0.0047))); } c.lineTo(600, 300); c.fill(); };
      tepe(60, 214, 34, '#7aa777'); for (let i = 0; i < 7; i++) v.cam(mod(i * 118 - t * 96, 826) - 90, 226 + v.rs(i) * 8, 0.6 + v.rs(i + 5) * 0.3); tepe(150, 240, 16, '#5d8f55'); for (let i = 0; i < 2; i++) { const x = mod(i * 520 - t * 330, 1040) - 100; v.kutu(x, 40, 7, 210, '#5b4a3c'); v.kutu(x - 16, 60, 39, 5, '#5b4a3c'); }
      TUN.forEach((q, n) => {
        if (t < q[0] || t > q[1] + 0.5) return;
        const gir = v.karis(620, 20, v.sinir((t - q[0]) / 0.35, 0, 1)), cik = v.karis(620, 20, v.sinir((t - q[1]) / 0.35, 0, 1));
        v.kutu(gir - 16, 0, cik - gir + 32, 300, '#6f6a63'); v.kutu(gir, 0, cik - gir, 300, '#0c0f18');
        const g = v.ara(q[0] + 0.5, q[0] + 1) * (1 - v.ara(q[1] - 0.25, q[1])); if (g <= 0) return;
        // camdaki yansıma: karşı koltukta babam
        c.save(); c.beginPath(); c.rect(gir, 0, cik - gir, 300); c.clip();
        v.kutu(196, 84, 250, 220, '#5b4652', 22); v.kutu(268, 50, 106, 60, '#6b5563', 16);
        const u = t - q[0], isir = n === 0 ? v.kare([[0.6, 0], [1.1, 1], [1.5, 1], [2, 0]]) : n === 1 ? v.kare([[0.5, 0], [1, 1], [1.5, 1]]) : v.kare([[0.4, 1], [0.8, 0]]), ver = n === 2 ? v.ara(12.5, 13.1) : 0, y0 = 332 + sars;
        const el = v.karis(-22, 13, isir) - ver * 6, j = v.kisi('baba', 320, y0, { b: 1.2, yon: 0, sag: [-12, el], sol: [12, el], bas: n === 1 && u > 1.5 ? 0.08 : 0, yuz: n === 1 && u > 1.4 ? 'sas' : n === 2 ? 'gul' : 'normal', konus: n === 0 && u > 1.5 || n === 2 && t > 12.7 && t < 13.7 });
        const sx = (j.sagEl[0] + j.solEl[0]) / 2, sy = j.sagEl[1], w = 62 - n * 10;
        v.grup(sx, sy, { b: 1 + ver * 0.55 }, () => { v.kutu(-w / 2, -13, w, 10, '#e3b06a', 6); v.kutu(-w / 2 - 2, -4, w + 4, 4, '#7dbb58', 2); v.kutu(-w / 2, -1, w, 4, '#e2574c', 2); v.kutu(-w / 2, 2, w, 9, '#d9a35c', 5); if (n || u > 1.5) { v.daire(w / 2 - 3, -11, 6, v.koyu(v.KIM.baba.ust, 0)); v.daire(w / 2 - 11, -14, 5, v.koyu(v.KIM.baba.ust, 0)); } });
        for (const q2 of [j.sagEl, j.solEl]) v.daire(sx + (q2[0] - sx) * (1 + ver * 0.9), sy + 6, 8.5 + ver * 2, '#e8b790');
        v.kutu(0, 0, 640, 300, 'rgba(12,15,26,' + (1 - g * 0.66) + ')');
        const lx = mod(-t * 640, 900) - 120; v.isik(lx + 40, 66, 70, '255,205,130', 0.32); v.kutu(lx, 62, 80, 6, 'rgba(255,214,150,0.55)', 3);
        c.restore();
      });
      v.sekil([110, 20, 170, 20, 96, 250, 60, 250], 'rgba(255,255,255,0.07)'); c.restore();
      c.strokeStyle = '#e9e4d8'; c.lineWidth = 13; c.beginPath(); c.roundRect(76, 28, 488, 216, 16); c.stroke(); c.strokeStyle = '#a79c84'; c.lineWidth = 2; c.beginPath(); c.roundRect(83, 35, 474, 202, 11); c.stroke();
      for (const q of [20, 588]) { v.kutu(q, -20, 34, 268, '#4f7f8c', 5); for (let i = 0; i < 3; i++) v.cizgi([q + 8 + i * 9, -10, q + 8 + i * 9, 240], '#42707c', 2); }
      // cam önündeki küçük masa: su şişesi, peçete
      v.kutu(214, 264, 212, 13, '#e3d9c3', 5); v.kutu(312, 277, 16, 120, '#a79c84'); v.kutu(238, 222 + sars * 0.6, 22, 42, 'rgba(150,200,225,0.75)', 6); v.kutu(243, 214 + sars * 0.6, 12, 9, '#3a7fb5', 2); v.kutu(238, 238 + sars * 0.6, 22, 11, '#e8f2f6'); v.sekil([352, 264, 366, 256, 400, 260, 408, 264], '#fbfaf5');
      if (kara > 0) { c.fillStyle = 'rgba(6,8,18,' + 0.6 * kara + ')'; c.beginPath(); c.rect(-60, -60, 760, 480); c.roundRect(83, 35, 474, 202, 11); c.fill('evenodd'); }
      v.soz(12.7, 14.6, 'Sen de ister misin?'); v.karart(1 - v.ara(0, 0.5));
    },
  });

  /* Karton roket: x,y tabanın ortası */
  function roket(v, x, y, aci) { v.grup(x, y, { aci: aci || 0 }, () => { v.sekil([-24, -34, -42, 0, -20, -6], '#d8503e'); v.sekil([24, -34, 42, 0, 20, -6], '#d8503e'); v.kutu(-23, -88, 46, 84, '#c9a06a', 5); v.kutu(-23, -88, 14, 84, '#d6b07c', 5); v.sekil([-23, -86, 0, -126, 23, -86], '#d8503e'); v.daire(0, -62, 12, '#f0ede6'); v.daire(0, -62, 8.5, '#6fb4d8'); v.kutu(-23, -34, 46, 7, '#cfd6dc'); v.cizgi([-15, -20, 14, -18], '#a98350', 2); v.kutu(-14, -5, 28, 6, '#8d949c', 2); }); }
  function kask(v, ac) { return (c) => { c.fillStyle = '#c63f36'; c.beginPath(); c.arc(-1, -2, 33, 0, PI * 2); c.ellipse(9, 1, 20, 15, 0, 0, PI * 2); c.fill('evenodd'); v.cizgi([-20, -26, 6, -33], '#ee8f86', 4); if (ac < 1) v.grup(9, 1 - ac * 24, { by: 1 - ac * 0.55 }, () => { v.elips(0, 0, 21, 16, '#27313f'); v.elips(-6, -6, 8, 4, 'rgba(255,255,255,0.35)', -0.4); }); else v.elips(9, -23, 21, 7, '#27313f'); }; }
  V.film('uzay filmi', {
    sn: 16, kapak: 8.6, salla: 1.3, ortam: 'oda',
    ses: [[1.9, 'carp'], [3, 'adim'], [4, 'adim'], [5, 'adim'], [6.7, 'pop'], [9.3, 'vinn'], [10.4, 'vinn'], [12.4, 'konus', 'ben', 0.9], [13.9, 'carp'], [14.6, 'gul', 'berke']],
    ciz(v, t) {
      const kalk = v.kare([[9.3, 0], [9.9, 40], [10.2, 40], [10.8, 90], [11.1, 90], [11.8, 150]]), dus = v.sinir((t - 13.4) / 0.5, 0, 1), RX = 420, in0 = v.kare([[0.3, 190], [0.9, 120], [1.1, 120], [1.9, 0]]);
      const ry = 288 - (dus > 0 ? 150 * (1 - dus * dus) : kalk + in0), egik = dus >= 1 ? 0.22 : (kalk > 0 || in0 > 0 ? v.dalga(4, 0.05) : 0), cy = 180 - v.ara(9.8, 12) * 112 + v.ara(13.4, 14.1) * 42;
      v.kamera(320, cy, 1 - v.ara(13.4, 14.1) * 0.18, () => {
        v.kutu(-80, -240, 800, 520, '#e3d7bf'); v.kutu(-80, 256, 800, 200, '#b98a5e');
        v.kutu(40, -190, 120, 90, '#b99468', 3); v.kutu(48, -182, 104, 74, '#9fc3cf');
        // Kerem dekorun arkasında sandalyede
        const cek = kalk > 0 && t < 12.2 ? v.dalga(6, 9) : 0, birak = t > 13.4, K = { yon: -1, yuz: t > 12.3 ? 'sas' : 'ciddi', bas: 0.2 };
        const kj = tut(v, 'kerem', RX + 44, 58, K, birak ? [RX + 8, -76] : [RX + 2, -44 + cek], birak ? [RX + 80, -84] : [RX + 4, -54 - cek]);
        // fon kartonu ve kâğıt yıldızlar
        v.kutu(26, -20, 588, 282, '#1b2144'); v.kutu(318, -20, 3, 282, '#151a38'); for (let i = 0; i < 26; i++) { const x = 50 + v.rs(i) * 540, y = 0 + v.rs(i + 40) * 190, b = 3 + v.rs(i + 80) * 4; v.sekil([x, y - b, x + b * 0.3, y - b * 0.3, x + b, y, x + b * 0.3, y + b * 0.3, x, y + b, x - b * 0.3, y + b * 0.3, x - b, y, x - b * 0.3, y - b * 0.3], '#f4df8e'); }
        v.daire(140, 76, 34, '#4d93c8'); v.elips(130, 66, 15, 9, '#6fae62', 0.4); v.elips(152, 88, 11, 7, '#6fae62', -0.5); for (const q of [[34, -14, 0.7], [606, -14, -0.7], [34, 246, -0.7], [606, 246, 0.7]]) v.grup(q[0], q[1], { aci: q[2] }, () => v.kutu(-18, -5, 36, 10, 'rgba(235,225,190,0.9)'));
        // halı ve un
        v.sekil([40, 262, 600, 262, 690, 400, -50, 400], '#a8433f'); v.sekil([56, 268, 584, 268, 664, 400, -24, 400], '#d9b36a'); v.elips(320, 326, 312, 56, '#dfe0e2'); v.elips(320, 322, 300, 50, '#f1f1ef'); for (const q of [[120, 312, 26], [330, 340, 34], [520, 326, 24], [250, 296, 16]]) { v.elips(q[0], q[1], q[2], q[2] * 0.26, '#d3d5d9'); v.elips(q[0] + 2, q[1] + 2, q[2] * 0.8, q[2] * 0.17, '#e4e5e6'); }
        // ip, roket
        if (!birak) v.cizgi([kj.sagEl[0], kj.sagEl[1], RX, ry - 124], 'rgba(255,255,255,0.75)', 1.4); else v.egri([RX, ry - 124, RX + 20, ry - 150 + dus * 60, RX + 46, ry - 90 + dus * 80], 'rgba(255,255,255,0.75)', 1.4);
        v.golge(RX, 290, 40 - (288 - ry) * 0.12); roket(v, RX, ry, egik); v.duman(RX, 290, 0.8, 1.9, '244,243,238'); v.duman(RX, 292, 1.1, 13.9, '244,243,238');
        // astronot Berke: ağır ağır zıplayarak
        const bx = v.kare([[2.4, -40], [3.4, 60], [3.5, 60], [4.4, 130], [4.5, 130], [5.4, 200]]), zip = t < 5.4 && t > 2.4 ? Math.abs(Math.sin((t - 2.4) * PI)) * 20 : 0, by = 312 - zip, dik = v.ara(6.2, 6.7), ac = v.ara(14, 14.4);
        if (dik >= 1) { v.cizgi([246, 314, 246, 220], '#c7ccd2', 4); v.egri([246, 222, 262, 218 + v.dalga(3, 2), 282, 224 + v.dalga(3, 3), 282, 246, 262, 242, 246, 246], '#4aa08c', 0, true); v.daire(264, 233, 6, '#f4df8e'); }
        const selam = t > 7.6 && t < 9.2, bak = t > 9.6, bj = kisi(v, 'berke', bx, by, { yon: 1, yuru: t < 5.4 ? t * 3.1 : undefined, egil: dik > 0 && t < 7 ? 0.2 : 0, bas: bak && t < 13.6 ? -0.28 : 0, kiy: { ust: '#e7e9ee', alt: '#d6dae2', ayakkabi: '#8b93a0', ten: '#e6b18a' }, yuz: ac >= 1 ? 'kahkaha' : 'normal', kafaUstu: kask(v, ac), sag: t > 5.5 && t < 7.2 ? [44, v.karis(20, -22, dik)] : selam ? [16, 34] : bak && t < 13.6 ? [40, 34 + v.dalga(4, 5)] : undefined, arka: () => { v.kutu(-40, -146, 26, 52, '#b9bfc9', 6); v.kutu(-36, -138, 12, 8, '#d8503e'); } });
        if (t > 5.5 && dik < 1) { v.cizgi([bj.sagEl[0], bj.sagEl[1] - 26, bj.sagEl[0], bj.sagEl[1] + 60], '#c7ccd2', 4); v.kutu(bj.sagEl[0], bj.sagEl[1] - 26, 34, 22, '#4aa08c', 2); }
        for (const a of [3.4, 4.4, 5.4]) v.duman(v.karis(60, 200, (a - 3.4) / 2), 312, 0.42, a, '244,243,238'); v.duman(246, 312, 0.3, 6.7, '244,243,238');
      });
      v.soz(12.3, 13.9, 'Kerem, elin görünüyor!'); v.karart(1 - v.ara(0, 0.6));
    },
  });

  V.film('sihir gösterisi', {
    sn: 15, kapak: 4.4, salla: 1.1, ortam: 'oda',
    ses: [[2.6, 'can'], [3.4, 'konus', 'defne', 1], [7.3, 'can'], [7.8, 'can'], [9, 'konus', 'defne', 1], [13.4, 'can'], [14.1, 'konus', 'defne', 0.7]],
    ciz(v, t) {
      const u = t < 10.8 ? t : t - 10.8, DX = 320, SY = 256, sx = 350;                 // u: gösterinin kendi saati, sonunda başa döner
      v.kamera(326, 214, 1.5, () => {
        v.oda({ duvar: '#dbc9d6', pencere: 430, perde: '#8f6aa8', y: 258 }); v.kutu(96, 110, 90, 66, '#b99468', 3); v.kutu(103, 117, 76, 52, '#eef0e6'); v.daire(140, 140, 14, '#f2b632'); v.cizgi([112, 164, 170, 160], '#6fae62', 5);
        v.elips(320, 318, 200, 26, '#7b9fae'); v.elips(320, 317, 184, 21, '#94b4c0');
        const para = (x, y, a) => { v.elips(x, y, 7 * Math.max(0.25, Math.abs(Math.cos(a || 0))), 7, '#b98a22'); v.elips(x, y, 5 * Math.max(0.2, Math.abs(Math.cos(a || 0))), 5, '#f0c64a'); };
        const kal = v.kare([[5.4, 0], [6.1, 1], [8.6, 1], [9.2, 0]]), ters = v.kare([[6, 0], [6.8, PI], [8.4, PI], [9, 0]]), al = t > 9.6 && t < 10.8, com = al ? Math.sin((t - 9.6) / 1.2 * PI) : 0;
        const hx = v.karis(sx, 346, kal), hy = v.karis(SY - 15, 196, kal);                                     // şapkanın ortası
        const s2 = v.yum(v.sinir((u - 1.4) / 0.7, 0, 1)), ek = u < 2.7 ? [v.karis(356, 353, s2), v.karis(188, 200, s2)] : null;
        const dgn = u > 3 && u < 5.3, sag = kal > 0 ? [hx + 16, hy - 2] : ek || (dgn ? [338, 226] : null), sol = kal > 0 ? [hx - 20, hy + 2] : dgn ? [300 + v.dalga(6, 8), 232 + v.dalga(12, 5)] : [292, 224];
        const yz = u < 5.4 ? 'gul' : t < 7.3 ? 'gul' : t < 8.6 ? 'sas' : 'gul';
        const j = tut(v, 'defne', DX, 304 + com * 34, { yon: 0, yuz: yz, bakY: t > 7.3 && t < 8.6 || al ? 2 : 0, bas: dgn ? v.dalga(6, 0.06) : 0, konus: u > 3.3 && u < 4.9 || t > 8.9 && t < 10, kiy: { ust: '#3b3f63', alt: '#3b3f63' }, arka: () => v.sekil([-20, -142, 20, -142, 48 + v.dalga(2, 3), -22, -48 + v.dalga(2, 3), -22], '#a8344a'), on: () => { v.sekil([-14, -142, 0, -136, 14, -142, 12, -130, 0, -136, -12, -130], '#e2b23c'); } }, sag, sol);
        v.masa(326, 312, 120, 50, '#9a6a44'); v.kedi(446, 316, { yon: -1, b: 0.9, bakX: -1.5, basX: t > 7.2 && t < 8.6 ? -3 : 0, basY: t > 7.2 && t < 8.6 ? 5 : 0 });
        const sihir = (k) => v.grup(hx, hy, { aci: ters }, () => { if (k) v.elips(0, -14, 19, 5, '#14151d'); else { v.sekil([-18, -14, 18, -14, 15, 15, -15, 15], '#2a2c3a'); v.sekil([-18, -14, 18, -14, 17.4, -7, -17.4, -7], '#b8404f'); v.c.strokeStyle = '#2a2c3a'; v.c.lineWidth = 5; v.c.beginPath(); v.c.ellipse(0, -14, 25, 6, 0, 0, PI); v.c.stroke(); v.c.strokeStyle = '#3a3d50'; v.c.lineWidth = 3; v.c.beginPath(); v.c.ellipse(0, -14, 25, 6, 0, PI, PI * 2); v.c.stroke(); } });
        sihir(1); if (ek) { const d = v.sinir((u - 2.3) / 0.3, 0, 1); if (d === 0) para(j.sagEl[0], j.sagEl[1] - 6, u * 3 * (1 - s2)); else if (d < 1) para(sx, v.karis(j.sagEl[1], SY - 24, d * d)); } sihir(0);
        if (kal > 0) for (const q of [j.sagEl, j.solEl]) v.daire(q[0], q[1], 4.6, '#f0c3a0');
        // değnek ve parıltı
        const w = kal > 0 ? null : j.solEl; if (w && com === 0) { const a = dgn ? 1.1 + v.dalga(6, 0.25) : -0.5, ex = w[0] + Math.sin(a) * 34, ey = w[1] - Math.cos(a) * 34; v.cizgi([w[0], w[1], ex, ey], '#1f202a', 4); v.cizgi([w[0] + (ex - w[0]) * 0.82, w[1] + (ey - w[1]) * 0.82, ex, ey], '#fbf7ea', 4); if (dgn) for (let i = 0; i < 9; i++) { const p = mod(t * 0.9 + i / 9, 1); v.grup(v.karis(ex, sx, p) + (v.rs(i) - 0.5) * 34, v.karis(ey, SY - 34, p) - Math.sin(p * PI) * 20, { aci: t * 2 + i, op: 1 - p * 0.7 }, () => v.sekil([0, -6, 1.6, -1.6, 6, 0, 1.6, 1.6, 0, 6, -1.6, 1.6, -6, 0, -1.6, -1.6], '#fbd75a')); } }
        else v.cizgi([276, 260, 304, 261], '#1f202a', 4);
        // para düşer, masadan seker, yere yuvarlanır
        if (t > 6.9 && t < 10.3) { const a = v.sinir((t - 6.9) / 0.4, 0, 1), b = v.sinir((t - 7.3) / 0.5, 0, 1), k = v.ara(7.8, 8.6); if (b === 0) para(346, v.karis(212, SY - 6, a * a), t * 9); else if (b < 1) para(v.karis(346, 398, b), SY - 6 - Math.sin(b * PI * 0.62) * 30 + b * b * 84, t * 9); else para(v.karis(398, 356, k), 309, k < 1 ? t * 6 : 0); }
      });
      v.soz(3.4, 5, 'Abra kadabra… kaybol!'); v.soz(8.9, 10.7, 'Dur, bir daha yapabilirim!'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  V.film('çiçek bahçesi', {
    sn: 16, kapak: 10, salla: 0.8, ortam: 'bahce',
    ses: [[0.4, 'su'], [2.4, 'konus', 'anneanne', 1], [3.6, 'su'], [5, 'konus', 'anneanne', 0.8], [6.6, 'su'], [9.6, 'konus', 'anneanne', 0.8], [14.5, 'su']],
    ciz(v, t) {
      const x = v.kare([[0.3, 90], [2, 206], [4, 206], [4.9, 300]]), yur = t > 0.3 && t < 2 || t > 4 && t < 4.9, z = v.ara(8, 9.6) * (1 - v.ara(13.2, 14.4));
      const su = t < 8.5 || t > 14.2, isaret = t > 2.2 && t < 3.8 || t > 5 && t < 6.4;
      v.kamera(v.karis(320, 380, z), v.karis(180, 190, z), 1 + z * 0.6, () => {
        v.bahce(); for (let i = 0; i < 12; i++) v.kutu(-40 + i * 64, 206, 9, 44, '#efe7d6', 2); v.kutu(-60, 216, 760, 6, '#efe7d6'); v.kutu(-60, 234, 760, 6, '#efe7d6');
        v.kutu(26, 200, 12, 86, '#8a8f96', 3); v.cizgi([32, 214, 48, 214, 48, 224], '#6c727a', 6); v.elips(400, 312, 290, 26, '#7a5338'); v.elips(400, 309, 284, 21, '#8d6243');
        const R = ['#e2483f', '#f2b632', '#d85a9a', '#f4ede0', '#8e5ab0', '#e2703a'];
        for (let i = 0; i < 9; i++) lale(v, 164 + i * 58, 302, 0.9, R[(i + 2) % 6]);
        // anneanne iki sıranın arasında; hortum yakın elinde
        const o = { yon: 1, yuru: yur ? t * 8 : undefined, egil: isaret ? 0.16 : z > 0.5 ? 0.06 : 0.05, bas: isaret ? 0.16 : z > 0.3 ? 0.12 : 0, bakX: 1, yuz: z > 0.3 && t > 13 ? 'kahkaha' : 'gul', konus: t > 2.3 && t < 3.5 || t > 5 && t < 6 || t > 9.6 && t < 10.8, kiy: { onluk: '#f0e6d2' } };
        const j = tut(v, 'anneanne', x, 298, o, [x + 38, 214], isaret ? [x + 46, 196] : t > 8.4 && t < 14.3 ? [x + 22, 232] : [x + 14, 226]);
        const e = j.sagEl, nx = e[0] + 34, ny = e[1] - 5;
        v.egri([48, 224, 50, 290, 90, 306, x - 60, 308, x - 24, 290, x - 6, 250, e[0] - 14, e[1] + 6, e[0], e[1]], '#3f8f5a', 7); v.cizgi([e[0] - 4, e[1], nx - 12, ny + 1], '#3f8f5a', 7); v.cizgi([nx - 14, ny + 1, nx, ny], '#e0a52e', 8); v.daire(e[0], e[1], 6.6, '#efc7a6');
        if (su) { for (let k = -1; k < 2; k++) { const n = []; for (let i = 0; i <= 8; i++) { const p = i / 8; n.push(nx + p * (58 + k * 9), ny - 12 * p + (72 + k * 3) * p * p); } v.egri(n, 'rgba(190,228,250,0.55)', 2.4); } for (let i = 0; i < 16; i++) { const p = mod(t * 1.7 + i / 16, 1), g = 46 + v.rs(i) * 28; v.daire(nx + p * g, ny - 12 * p + 74 * p * p, 1.8, 'rgba(235,247,255,0.95)'); } }
        else if (t < 10.4 || t > 13) { const p = mod(t * 1.1, 1); v.elips(nx + 2, ny + 4 + p * p * 80, 1.8, 2.8, 'rgba(190,228,250,' + (1 - p * 0.5) + ')'); }
        for (let i = 0; i < 9; i++) lale(v, 136 + i * 58, 322, 1.05, R[i % 6]);
        // kelebek gelir, hortumun ucuna konar, bekler, uçar
        const g = v.sinir((t - 5.8) / 2.6, 0, 1), git = v.sinir((t - 12.8) / 2.2, 0, 1), uc = g < 1 || git > 0, kx = v.karis(v.karis(660, nx - 3, v.yum(g)), 700, git * git), ky = v.karis(v.karis(70, ny - 13, v.yum(g)), 40, git) + (uc ? v.dalga(5, 13) * Math.min(1, (1 - g) * 4 + git * 4) : 0);
        if (g > 0 && git < 1) kelebek(v, kx, ky, 0.9, uc ? 0.35 + 0.65 * Math.abs(v.dalga(10, 1)) : 0.55 + v.dalga(1.8, 0.4));
      });
      v.soz(2.3, 3.8, 'Bunu teyzen getirdi.'); v.soz(5, 6.4, 'Bu da komşudan.'); v.soz(9.5, 11.4, 'Dur, uçsun da öyle.'); v.karart(1 - v.ara(0, 0.5));
    },
  });
  V.film('gün batımı', {
    sn: 16, kapak: 6.6, salla: 0.7, ortam: 'deniz',
    ses: [[1.6, 'marti'], [5.2, 'marti'], [9.4, 'ruzgar'], [12.6, 'marti']],
    ciz(v, t) {
      const c = v.c, p = v.ara(0, 10.5), g = v.ara(8.5, 15.5), H = 186, gy = 104 + v.sinir(t / 11, 0, 1) * 112;
      v.gok(renk(renk('#5f86bd', '#6a5a94', p), '#1c2450', g), renk(renk('#ffd79a', '#ff9a5e', p), '#a25a6c', g), H + 6);
      if (g > 0.2) for (let i = 0; i < 26; i++) v.daire(v.rs(i) * 640, v.rs(i + 60) * 110, 1.1, 'rgba(255,250,230,' + (g - 0.2) * (0.5 + 0.3 * Math.sin(t * 1.5 + i)) + ')');
      v.isik(400, gy, 250, '255,190,110', 0.62 * (1 - g * 0.75)); v.daire(400, gy, 33, renk('#ffe9a8', '#ff8a4c', p));
      for (let i = 0; i < 4; i++) v.bulut(80 + i * 170 + t * 1.6, 58 + (i % 2) * 40, 0.7 + v.rs(i) * 0.5, i % 2 ? 'rgba(255,170,140,' + (0.5 - g * 0.3) + ')' : 'rgba(240,140,140,' + (0.42 - g * 0.25) + ')');
      v.deniz(H, renk(renk('#e2a27c', '#c2716f', p), '#3c3f6c', g), renk(renk('#3f7f9e', '#4a4f7e', p), '#1b2346', g));
      for (let i = 0; i < 15; i++) { const y = H + 4 + i * 5.4, w = (26 - i * 0.7) * (0.6 + 0.4 * Math.sin(t * 2.3 + i * 1.9)); v.cizgi([400 - w + v.dalga(1.7, 5, i), y, 400 + w + v.dalga(1.7, 5, i), y], 'rgba(255,214,140,' + (0.75 - i * 0.025) * (1 - g * 0.85) + ')', 2.6); }
      // kıyı ve kum
      const d = v.dalga(0.9, 8), kum = renk('#d9a878', '#4a4058', g), n = [], n2 = []; for (let x = -60; x <= 700; x += 20) { n.push(x, 268 + d + Math.sin(x * 0.02) * 6); n2.push(x, 274 + Math.sin(x * 0.02) * 6 + 7); }
      v.egri([...n2, 700, 420, -60, 420], renk('#b98a68', '#3d3650', g), 0, true); v.egri([...n, 700, 420, -60, 420].map((q, i) => i % 2 ? q + 12 : q), kum, 0, true); v.egri(n.map((q, i) => i % 2 ? q + 10 : q), 'rgba(255,240,225,' + (0.8 - g * 0.4) + ')', 5);
      // martılar: ikisi geçer, biri direğe konar
      v.marti(mod(-60 + t * 46, 1100), 96 + v.dalga(0.8, 10), 0.8, 0); v.marti(mod(-130 + t * 46, 1100), 116 + v.dalga(0.8, 10, 1), 0.6, 2);
      v.kutu(566, 226, 13, 92, renk('#6b4a3a', '#2a2438', g)); v.kutu(562, 222, 21, 7, renk('#7d5945', '#342c42', g), 2);
      const k = v.ara(5, 7.4), f = v.ara(12.4, 14.6), uc = k < 1 || f > 0; if (t > 5) v.kus(v.karis(v.karis(700, 572, k), 300, f), v.karis(v.karis(90, 218, k), 60, f) - Math.sin(k * PI) * 14, { yon: -1, b: 1.25, renk: renk('#f3eeea', '#8d88a0', g), uc: uc, hiz: 9 });
      // bankta oturan aile, sırtları bize dönük
      const o = (kim, ek) => { const K = v.KIM[kim], kr = {}; for (const a of ['ten', 'sac', 'ust', 'alt', 'kasket']) if (K[a]) kr[a] = renk(K[a], '#2a2140', 0.3 + g * 0.42); return Object.assign({ otur: 46 / K.boy, kiy: kr, egil: v.dalga(1.1, 0.012, K.boy * 40) }, ek); };
      const yas = v.ara(6.8, 8.4), kol = v.ara(9.6, 11), tel = v.ara(3.6, 4.8), Y = 312;
      v.golge(296, Y + 2, 190); v.kutu(150, 268, 8, 46, '#3a2a30'); v.kutu(438, 268, 8, 46, '#3a2a30');
      arkadan(v, 'dede', 412, Y, o('dede', { bas: v.ara(7, 9) * 0.06 }));
      const ab = arkadan(v, 'abla', 354, Y, o('abla', { sag: tel < 1 ? [v.karis(-6, 4, tel), v.karis(16, -40, tel)] : [4, -40] })); if (tel < 0.95) { v.kutu(ab.sagEl[0] - 8, ab.sagEl[1] - 26, 17, 29, '#1c1a26', 3); v.kutu(ab.sagEl[0] - 6, ab.sagEl[1] - 23, 13, 23, '#f0a070', 1); }
      arkadan(v, 'defne', 296, Y, o('defne', { egil: -0.3 * yas, bas: -0.16 * yas }));
      arkadan(v, 'anne', 242, Y, o('anne', { bas: 0.1 * yas, sag: yas > 0 ? [v.karis(6, 34, yas), v.karis(-46, -34, yas)] : undefined }));
      arkadan(v, 'baba', 180, Y, o('baba', { sag: kol > 0 ? [v.karis(8, 52, kol), v.karis(-46, -4, kol)] : undefined, bas: 0.05 * kol }));
      const bk = renk('#8a5a44', '#362a3c', g); for (const q of [238, 254]) v.kutu(134, q, 326, 12, bk, 3); v.kutu(130, 270, 334, 9, renk('#6e4637', '#2c2334', g), 3); for (const q of [148, 296, 440]) v.kutu(q, 234, 7, 44, renk('#5c3a30', '#261e2e', g));
      v.karart(1 - v.ara(0, 0.8)); v.karart(v.ara(15.2, 16) * 0.7);
    },
  });

  /* Sırt çantası (kişinin arkasına) ve müzik işareti */
  const canta = (v, r) => () => { v.kutu(-44, -146, 32, 52, r, 10); v.kutu(-44, -120, 20, 20, v.koyu(r, 0.18), 5); v.kutu(-42, -154, 28, 10, '#d9cbb0', 5); };
  const nota = (v, x, y, b, op) => v.grup(x, y, { b: b, op: op }, () => { v.elips(0, 0, 5, 3.8, '#3b3f55', -0.4); v.elips(13, -3, 5, 3.8, '#3b3f55', -0.4); v.cizgi([4, -1, 4, -20], '#3b3f55', 2); v.cizgi([17, -4, 17, -23], '#3b3f55', 2); v.cizgi([4, -20, 17, -23], '#3b3f55', 4); });
  V.film('yürüyüş', {
    sn: 16, kapak: 13.4, salla: 1.2, ortam: 'ruzgar',
    ses: [[0.5, 'konus', 'baba', 3], [0.9, 'konus', 'defne', 3], [1.3, 'konus', 'abla', 2.6], [5.6, 'hisirti'], [6.7, 'hisirti'], [7.8, 'hisirti'], [8.9, 'hisirti'], [10.8, 'ruzgar'], [13.6, 'konus', 'baba', 0.5]],
    ciz(v, t) {
      const ekip = [['baba', '#c9563c'], ['abla', '#3f6fa8'], ['anne', '#5f8f4a'], ['defne', '#e08aa8']];
      if (t < 5) {                                                          // yolun başı: herkes şarkıda
        const s = t * 62; v.gok('#74bdea', '#e8f5f6', 220); v.dag(470 - s * 0.05, 232, 420, 176, '#8fa4bd', true); v.dag(180 - s * 0.05, 232, 300, 110, '#a3b5c8', true); v.tepe(240, 34, '#9ccb86', 4); v.cimen(238); v.sekil([-60, 288, 700, 288, 700, 334, -60, 334], '#d2b283'); for (let i = 0; i < 14; i++) v.elips(mod(i * 57 - s, 800) - 70, 298 + v.rs(i) * 30, 5, 2.4, '#b99a6c');
        for (let i = 0; i < 6; i++) v.cam(mod(i * 150 - s * 0.7, 900) - 110, 268, 1.1 + v.rs(i) * 0.4);
        const gx = v.kare([[0, -30], [2, 0], [5, 40]]);
        ekip.forEach((k, i) => { const x = 470 - i * 98 + gx, yy = 318 - Math.abs(v.dalga(3.6, 5, i)); v.golge(x, 320, 30); kisi(v, k[0], x, yy + 3, { yon: 1, yuru: t * 7.2 + i * 1.3, yuz: 'gul', konus: true, bas: v.dalga(3.6, 0.09, i), arka: canta(v, k[1]), sag: i === 0 ? [30 + v.dalga(3.6, 8), 34 + v.dalga(7.2, 9)] : undefined }); });
        for (let i = 0; i < 9; i++) { const p = mod(t * 0.42 + v.rs(i), 1); nota(v, 200 + (i % 4) * 98 + gx + p * 26 + v.dalga(3, 5, i), 150 - p * 90 + (i % 4 === 3 ? 34 : 0) + v.rs(i + 9) * 16, 0.8 + v.rs(i + 3) * 0.4, Math.min(p * 5, (1 - p) * 2)); }
        for (let i = 0; i < 6; i++) v.cicek(mod(i * 140 - s, 840) - 80, 356, 1, i % 2 ? '#e0506e' : '#f4efe4');
      } else if (t < 10) {                                                  // yokuş: yalnız nefes
        v.kamera(330, 172, 0.87, () => {
        const s = (t - 5) * 20, yer = (x) => 372 - x * 0.36; v.gok('#86bfe2', '#eef4f2', 240); v.dag(150, 300, 560, 190, '#8c9fb6', true); v.tepe(270, 60, '#8fb07c', 6);
        v.sekil([-60, yer(-60), 700, yer(700), 700, 440, -60, 440], '#a58c69'); v.sekil([-60, yer(-60), 700, yer(700), 700, yer(700) + 9, -60, yer(-60) + 9], '#86a45e'); for (let i = 0; i < 16; i++) { const x = mod(i * 52 - s, 800) - 70, y = yer(x) + 22 + v.rs(i) * 70; v.elips(x, y, 9 + v.rs(i + 4) * 9, 6, '#8d7656', -0.34); }
        for (let i = 0; i < 4; i++) { const x = mod(i * 220 - s, 880) - 90; v.sekil([x - 26, yer(x) + 14, x - 14, yer(x) - 20, x + 10, yer(x) - 26, x + 28, yer(x) + 6], '#9a9a98'); v.sekil([x - 14, yer(x) - 20, x + 10, yer(x) - 26, x + 4, yer(x) - 6], '#b4b4b0'); }
        const L = []; ekip.forEach((k, i) => {
          const dur = i === 0 && t > 7.6 && t < 9, x = 500 - i * 108 + v.kare([[5, -14], [10, 26]]), f = t * 3 + i, nef = v.dalga(5.2, 0.05, i);
          L[i] = kisi(v, k[0], x, yer(x) + 5, { yon: 1, yuru: dur ? undefined : f, egil: 0.36 + nef, bas: 0.12 + nef, yuz: i === 3 ? 'uzgun' : i === 0 ? 'sas' : 'uzgun', arka: canta(v, k[1]), ayS: dur ? [18, 7] : undefined, ayA: dur ? [-14, -5] : undefined, sag: dur || i === 2 ? [16, -44] : undefined });
        });
        L.forEach((j, i) => { for (let q = 0; q < 2; q++) { const p = mod(t * 0.83 + i * 0.3 + q * 0.5, 1); v.daire(j.agiz[0] + 8 + p * 22, j.agiz[1] - p * 9, 3 + p * 8, 'rgba(255,255,255,' + 0.75 * (1 - p) + ')'); } const p = mod(t * 0.9 + i * 0.37, 1); v.elips(j.bas[0] - 6 - p * 14, j.bas[1] - j.r * 0.8 - Math.sin(p * PI) * 12 + p * 20, 2.4, 3.4, 'rgba(110,185,230,' + (1 - p * 0.6) + ')'); });
        });
      } else {                                                              // zirve: bütün vadi
        const u = v.ara(10, 15.4); v.kamera(v.karis(292, 334, u), v.karis(196, 180, u), v.karis(1.3, 1.03, u), () => {
          v.gok('#5fa9e0', '#fbeedd', 190); v.bulut(120 + t * 3, 50, 0.9); v.bulut(520 + t * 2, 74, 0.7); for (const q of [[60, 260, 96, '#9db1ca'], [240, 330, 124, '#8fa5c2'], [450, 300, 104, '#9db1ca'], [620, 340, 136, '#8b9fbd']]) v.dag(q[0], 196, q[1], q[2], q[3], true);
          v.tepe(204, 24, '#8bb096', 1); v.tepe(226, 26, '#7fae7a', 5); v.kutu(-60, 224, 760, 200, '#8fbd72'); v.sekil([-60, 238, 140, 226, 250, 262, 40, 300, -60, 300], '#a9c96f'); v.sekil([420, 232, 700, 226, 700, 280, 500, 272], '#c9cf7a'); v.sekil([260, 250, 400, 240, 440, 280, 300, 290], '#7aa95e');
          v.egri([360, 222, 392, 232, 330, 246, 384, 262, 316, 280, 356, 320], '#7fc0dc', 9); for (let i = 0; i < 10; i++) { const x = 440 + v.rs(i) * 90, y = 238 + v.rs(i + 7) * 20; v.kutu(x, y, 9, 6, '#f6efe2'); v.sekil([x - 1.5, y, x + 4.5, y - 5, x + 10.5, y], '#c9583f'); } for (let i = 0; i < 22; i++) v.elips(20 + v.rs(i + 30) * 270, 232 + v.rs(i + 50) * 40, 6, 5, '#5d9150');
          for (let i = 0; i < 3; i++) { const x = 90 + i * 210 + t * 5; v.elips(x, 250 + i * 4, 60, 9, 'rgba(40,80,60,0.13)'); }
          v.marti(470 + t * 6, 118 + v.dalga(0.7, 6), 0.55, 1);
          v.sekil([-60, 330, 60, 304, 200, 292, 330, 296, 470, 288, 560, 306, 700, 322, 700, 440, -60, 440], '#8b8272'); v.sekil([-60, 330, 60, 304, 200, 292, 330, 296, 470, 288, 560, 306, 700, 322, 700, 330, 540, 316, 460, 300, 330, 308, 200, 304, 60, 316, -60, 344], '#a49a86');
          const w = v.dalga(1.3, 0.02), ne = 1.5 + v.dalga(2.4, 1.5), gel = v.ara(10.2, 11.8);
          arkadan(v, 'baba', 250, 306, { bas: v.kare([[10.5, 0], [11.6, -0.12], [12.8, -0.12], [14.4, 0.12]]), sag: [3 + ne, -43], sol: [-3 - ne, -43]}); v.kutu(284, 262, 34, 44, '#c9563c', 10); v.kutu(290, 282, 22, 18, '#a8432e', 5);
          arkadan(v, 'anne', 394 + (1 - gel) * 130, 312, { egil: w, yuru: gel < 1 ? t * 6 : undefined });
          if (t < 12.2) arkadan(v, 'defne', 330 + (1 - gel) * 150, 316, { yuru: gel < 1 ? t * 8 : undefined }); else arkadan(v, 'defne', 330, 316, { sag: v.icinde(13, 14.6) ? [30, 20 + v.dalga(6, 4)] : undefined });
          kisi(v, 'abla', 486, 322, { yon: -1, yerde: 1, egil: -0.22, sag: [-22, -38], sol: [-28, -36], yuz: t < 12.6 ? 'uyu' : 'gul', bas: t < 12.6 ? -0.2 : 0 });
        });
        v.soz(13.5, 15.2, 'Değdi vallahi.');
      }
      v.karart(Math.max(1 - v.ara(0, 0.4), t < 7.5 ? 1 - Math.abs(t - 5) / 0.3 : 1 - Math.abs(t - 10) / 0.3));
    },
  });

  V.film('kuş gözlemi', {
    sn: 15, kapak: 6.4, salla: 1, ortam: 'bahce',
    ses: [[5, 'hisirti'], [5.5, 'cik'], [6.3, 'cik'], [7.8, 'hisirti'], [8.5, 'konus', 'ben', 1.3], [10.4, 'cik'], [11.2, 'cik'], [13, 'hisirti']],
    ciz(v, t) {
      const z = v.kare([[1.3, 0], [2.4, 0.45], [2.8, 0.45], [4, 1]]), Z = 1 + z * 4.6, tt = z * (1 - 0.35 * v.ara(8.2, 9.2)), tx = (v.dalga(8.3, 1.1) + v.dalga(13.7, 0.7, 1) + v.dalga(3.1, 1.3)) * tt, ty = (v.dalga(9.1, 0.9, 2) + v.dalga(15.1, 0.6) + v.dalga(2.3, 1.2)) * tt, NX = 402, NY = 156;
      v.kamera(v.karis(320, NX, Math.min(1, z * 1.6)) + tx, v.karis(180, NY - 6, Math.min(1, z * 1.6)) + ty, Z, () => {
        v.gok('#7cc0ea', '#e6f4fa', 240); v.bulut(120 + t * 2, 60, 1); v.bulut(560, 90, 0.8); v.kutu(20, 120, 150, 220, '#e3c9a6'); v.kutu(12, 112, 166, 10, '#b87a58'); for (let i = 0; i < 9; i++) v.kutu(36 + (i % 3) * 44, 136 + ((i / 3) | 0) * 50, 26, 30, '#7fa3b5', 2); v.tepe(300, 20, '#8cbb78', 3); v.kutu(-60, 296, 760, 140, '#a9c98a');
        v.sekil([376, 330, 390, 200, 414, 200, 428, 330], '#7a573b'); const b = 1.75; for (const q of [[-52, 176, 46, '#3f7f46'], [54, 172, 46, '#437f48'], [-22, 128, 54, '#4d9150'], [30, 122, 52, '#4a8c4d'], [0, 90, 44, '#5a9f59']]) v.daire(402 + q[0] + v.dalga(1.1, 1, q[0]), q[1], q[2], q[3]);
        // dal, yuva ve çevredeki yapraklar
        v.cizgi([400, 214, 396, 186, 388, 172, 372, 166], '#6b4a31', 6); v.cizgi([392, 178, 408, 168, 430, 166, 448, 158], '#6b4a31', 5); v.cizgi([430, 166, 440, 174], '#6b4a31', 2);
        const yap = (x, y, a, r) => { v.elips(x, y, 5.4, 2.5, r, a); v.cizgi([x - Math.cos(a) * 4.5, y - Math.sin(a) * 4.5, x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5], 'rgba(30,70,30,0.35)', 0.4); }; for (let i = 0; i < 40; i++) { const u = v.rs(i) * 6.28, d = 25 + v.rs(i + 50) * 32; yap(402 + Math.cos(u) * d * 1.25, 154 + Math.sin(u) * d * 0.85, u + v.dalga(1.6, 0.12, i), ['#6fb45f', '#5a9f59', '#82c26c', '#3f7f46'][i % 4]); }
        // serçe: gelir, üç gagayı sırayla besler, gider, yine gelir
        const G = [[4.7, 5.3, 7.7, 8.4], [9.6, 10.2, 12.8, 13.5]], gel = G.find((g) => t >= g[0] && t < g[3]), var2 = gel ? v.ara(gel[0], gel[1]) * (1 - v.ara(gel[2], gel[3])) : 0, git = gel && t > gel[2];
        const hangi = gel ? v.sinir(Math.floor((t - gel[1] - 0.1) / 0.75), 0, 2) : -1, ic = gel ? mod(t - gel[1] - 0.1, 0.75) / 0.75 : 0, kon = var2 >= 1, sok = kon && t < gel[2] - 0.15 ? Math.sin(v.sinir(ic, 0, 1) * PI) : 0;
        v.grup(NX, NY, { b: 0.4 }, () => {
          v.elips(0, 14, 42, 13, '#5b4028');
          for (let i = 0; i < 3; i++) {
            const x = -23 + i * 21, bek = Math.max(v.ara(4.6, 4.9) * (1 - v.ara(7.8, 8.3)), v.ara(9.5, 9.8) * (1 - v.ara(12.9, 13.3))), ac = 0.18 + bek * (hangi === i && sok > 0.6 ? 0.5 : 1), y = 3 - bek * 9 - Math.abs(Math.sin(t * 7 + i * 1.7)) * 4 * bek + v.dalga(2, 1, i);
            v.kutu(x - 6, y, 12, 22, '#a98f78', 5); v.daire(x, y - 4, 10.5, '#b39a82'); v.daire(x - 2, y - 12, 4, '#c9b49d'); v.sekil([x - 8, y - 6 - ac * 5, x - 5, y - 9 - ac * 14, x + 5, y - 9 - ac * 14, x + 8, y - 6 - ac * 5, x, y + 3], '#f2b63a'); v.sekil([x - 5, y - 6 - ac * 5, x, y - 7 - ac * 11, x + 5, y - 6 - ac * 5, x, y], '#d9564c'); v.daire(x - 8, y - 2, 1.7, '#241d1d'); v.daire(x + 8, y - 2, 1.7, '#241d1d');
          }
          v.egri([-46, 8, -40, 34, 0, 42, 40, 34, 46, 8, 20, 17, 0, 19, -20, 17, -46, 8], '#8a6540', 0, true); for (let i = 0; i < 26; i++) { const x = -40 + i * 3.2; v.cizgi([x - 9, 17 + v.rs(i) * 14, x + 9, 15 + v.rs(i + 9) * 15], ['#b08a5c', '#6e4e31', '#c9a673'][i % 3], 1.7); }
          if (gel) { const sx = v.karis(230, 56, var2), sy = v.karis(-150, 14, var2), x = kon ? sx - sok * (3 + (2 - hangi) * 20) : sx; v.grup(x, kon ? sy - sok * 14 : sy, { aci: kon ? -sok * 0.5 : 0 }, () => { v.kus(0, 0, { yon: git ? 1 : -1, b: 1.5, renk: '#8f6a48', uc: !kon, hiz: 20 }); if (!git && (!kon || hangi < 2 || ic < 0.5)) v.cizgi([-33, -19, -37, -13, -33, -9], '#e08a8a', 2.6); }); }
        });
        for (const q of [[356, 188, 0.4], [372, 194, -0.2], [440, 186, 0.6], [452, 142, -0.8], [350, 140, 0.9]]) yap(q[0], q[1], q[2] + v.dalga(1.4, 0.1, q[0]), '#4f9450');
        // balkon demiri ve saksı
        v.kutu(-60, 300, 760, 9, '#4a4f58', 3); for (let i = 0; i < 22; i++) v.kutu(-40 + i * 34, 306, 5, 80, '#4a4f58'); v.sekil([84, 268, 140, 268, 132, 302, 92, 302], '#c0683f'); v.kutu(80, 262, 64, 9, '#a95631', 2); for (let i = 0; i < 5; i++) v.cicek(92 + i * 10, 264, 0.9, '#e0506e');
      });
      if (z > 0) { v.kutu(560, 22, 52, 24, 'rgba(0,0,0,0.45)', 12); v.yazi((1 + z * 9).toFixed(0) + 'x', 586, 34.5, 14, '#fff'); }
      v.soz(8.5, 10.8, 'Bir, iki… üç! Üç tane.'); v.karart(1 - v.ara(0, 0.5));
    },
  });

  V.film('balon patlatma', {
    sn: 14, kapak: 9.1, salla: 1.3, ortam: 'oda',
    ses: [[2.4, 'pop'], [3.1, 'konus', 'dede', 0.4], [3.8, 'gul', 'defne'], [5.6, 'pop'], [6.3, 'konus', 'dede', 0.4], [8.9, 'pop'], [9.6, 'konus', 'dede', 0.6], [10.6, 'gul', 'abla'], [12, 'konus', 'defne', 0.6]],
    ciz(v, t) {
      const c = v.c, PAT = [2.4, 5.6, 8.9];
      v.oda({ duvar: '#e8d8bd', pencere: 90, perde: '#6fa08c' }); for (let i = 0; i < 16; i++) v.sekil([14 + i * 28, 14 + Math.sin(i * 0.42) * 12, 34 + i * 28, 14 + Math.sin((i + 0.7) * 0.42) * 12, 24 + i * 28, 36 + Math.sin(i * 0.42) * 12], ['#e2574c', '#4a9fd0', '#f2b632', '#5fae5b'][i % 4]);
      // yan oda: dedem koltukta gazete okuyor
      c.save(); c.beginPath(); c.rect(474, 78, 130, 186); c.clip(); v.kutu(470, 70, 140, 200, '#bcae92'); v.kutu(470, 240, 140, 40, '#93704d'); v.kutu(486, 100, 34, 40, '#9a7650', 2); v.kutu(490, 104, 26, 32, '#cfdcc8');
      let ur = 0; PAT.forEach((a) => { ur = Math.max(ur, v.ara(a + 0.05, a + 0.2) * (1 - v.ara(a + 1.7, a + 2.2))); }); const kalk = v.ara(10, 10.7), zip = PAT.reduce((m, a) => Math.max(m, t > a && t < a + 0.3 ? Math.sin((t - a) / 0.3 * PI) : 0), 0);
      v.grup(556, 264, { b: 0.86 }, () => v.koltuk(0, 0, 96, '#7a6a8a')); if (kalk < 1) { const j = kisi(v, 'dede', 552, 266 - zip * 7, { yon: -1, b: 0.86, otur: 48 + kalk * 30, sag: [38, 8 - ur * 34], sol: [36, 10 - ur * 34], yuz: ur > 0.3 ? 'sas' : 'normal', konus: PAT.some((a) => t > a + 0.6 && t < a + 1.3), bas: -0.1 * ur }); const gx = j.sagEl[0] - 4, gy = j.sagEl[1]; v.sekil([gx - 6, gy - 28, gx + 12, gy - 32, gx + 12, gy + 14, gx - 6, gy + 18], '#f1efe8'); for (let i = 0; i < 5; i++) v.cizgi([gx - 3, gy - 20 + i * 7, gx + 9, gy - 23 + i * 7], '#a9a69c', 1.4); }
      c.restore();
      if (kalk >= 1) { const g = v.ara(10.7, 11.6); c.save(); c.beginPath(); c.rect(-60, 0, 664, 360); c.clip(); kisi(v, 'dede', 566 - g * 34, 268 + g * 6, { yon: -1, b: 0.96, yuru: g < 1 ? t * 8 : undefined, yuz: 'sas', bas: 0.08, egil: 0.08, sag: g > 0.9 ? [26, -6 + v.dalga(5, 4)] : undefined, konus: v.icinde(11.6, 12) }); c.restore(); }
      v.kutu(464, 68, 11, 196, '#f6f1e6', 2); v.kutu(604, 68, 11, 196, '#f6f1e6', 2); v.kutu(464, 68, 151, 11, '#f6f1e6', 2);
      // yerde bekleyen balonlar
      const B = ['#e2574c', '#4a9fd0', '#f2b632']; [[36, 300, '#5fae5b'], [428, 312, '#b06ac0'], [62, 330, '#f2b632'], [410, 344, '#5fae5b']].forEach((q, i) => v.balon(q[0] + v.dalga(1.2, 2, i), q[1] - 20, 0.95, q[2]));
      [['defne', 116], ['abla', 220], ['ben', 330]].forEach((k, i) => {
        const a = PAT[i], x = k[1], Y = 318, s = v.KIM[k[0]].boy, hop = v.sinir((t - a + 0.75) / 0.55, 0, 1), cok = v.sinir((t - a + 0.2) / 0.2, 0, 1), kal = v.ara(a + 1.7, a + 2.2), son = t > 11.9;
        const o = { yon: 0, yuz: t < a - 1.2 ? 'gul' : t < a ? 'ciddi' : t < a + 0.8 ? 'sas' : 'kahkaha' };
        const gulme = PAT.some((b) => t > b + 0.9 && t < b + 1.8); if (t < a - 0.8 || kal >= 1) { if (gulme) o.yuz = 'kahkaha'; }
        if (t < a) v.golge(x, Y, 26); const balon = () => { const e = cok; v.elips(x, Y - 24 + e * 9, 21 + e * 13, 25 - e * 10, B[i]); v.elips(x - 9 - e * 5, Y - 33 + e * 10, 4, 5, 'rgba(255,255,255,0.45)', 0.4); }, once = t < a - 0.62; if (t < a && !once) balon();   // çocuk ayaktayken balon önünde durur
        if (t < a - 0.75 || kal >= 1 && !son) kisi(v, k[0], x, Y + 6 + (kal < 1 ? 0 : 0), Object.assign(o, { sag: gulme ? [-10, -26] : undefined, sol: gulme ? [10, -26] : undefined }));
        else if (t < a) kisi(v, k[0], x, Y + 6 - Math.sin(hop * PI) * 44, Object.assign(o, { otur: hop > 0.4 ? v.karis(74, 34 / s, v.yum(v.sinir((hop - 0.4) / 0.6, 0, 1))) - cok * 14 : 88, sag: [30, 16], sol: [-30, 16] }));
        else kisi(v, k[0], x, Y + 4, Object.assign(o, { yerde: kal < 0.5 || son ? 1 : undefined, comel: kal >= 0.5 && !son ? 1 : undefined, sag: son ? [-8, -34] : t < a + 0.8 ? [30, -4] : [26, -34], sol: son ? [8, -34] : t < a + 0.8 ? [-30, -4] : [-26, -34], yuz: son ? 'gul' : o.yuz, bakX: son ? 2 : 0 }));
        if (once) balon(); const g = t - a; if (g > 0) for (let n = 0; n < 9; n++) { const u = -0.2 - v.rs(n + i * 9) * 2.7, h = 90 + v.rs(n + 30) * 110, yy = Math.min(Y + 8 + v.rs(n + 60) * 14, Y - 26 + Math.sin(u) * h * g + 210 * g * g), dur = Math.min(g, 0.95); v.grup(x + Math.cos(u) * h * dur * 0.8, yy, { aci: dur * 8 + n }, () => v.elips(0, 0, 7, 3.4, B[i])); }
      });
      v.soz(3, 4.3, 'Ne oldu?'); v.soz(6.2, 7.5, 'Ne oldu?'); v.soz(9.5, 11, 'Ne oldu yine?'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  V.film('karpuz kesimi', {
    sn: 15, kapak: 9.6, salla: 1.1, ortam: 'bahce',
    ses: [[1, 'carp'], [1.5, 'carp'], [4.6, 'carp'], [5.1, 'carp'], [6, 'konus', 'dede', 0.4], [7.5, 'gicir'], [8.3, 'pop'], [8.9, 'alkis', 2.6], [9.2, 'gul', 'defne']],
    ciz(v, t) {
      const z = v.ara(2, 3) * (1 - v.ara(5.8, 6.8)), KX = 330, KY = 258, tik = (a) => Math.max(0, 1 - Math.abs(t - a) / 0.2), vur = Math.max(tik(1), tik(1.5), tik(4.6), tik(5.1)), din = v.ara(2, 2.7) * (1 - v.ara(4, 4.4)), al = t > 8.8 && t < 12.6, acil = v.ara(8.1, 8.6);
      const cirp = (yon, faz) => { const g = Math.abs(Math.sin(t * 9 + faz)) * 15; return yon === 0 ? { sag: [-19 + g, -4], sol: [19 - g, -4] } : { sag: [36, -2 + g * 0.8], sol: [36, -2 - g * 0.8] }; };
      v.kamera(v.karis(320, 318, z), v.karis(180, 204, z), 1 + z * 0.45, () => {
        v.bahce(); v.sekil([300, -60, 760, -60, 760, 24, 330, 6], '#4b7f42'); for (let i = 0; i < 16; i++) { const x = 306 + i * 26, y = 12 + v.rs(i) * 18 + v.dalga(1.3, 2, i); v.elips(x, y, 17, 11, i % 2 ? '#5d9a4e' : '#4b7f42', 0.3); }
        const bekle = t < 8.4 ? { egil: 0.1 + din * 0.1 } : {}, yz = t > 8.4 ? 'kahkaha' : din > 0.2 ? 'normal' : 'gul';
        kisi(v, 'baba', 112, 330, Object.assign({ yon: 1, yuz: yz }, bekle, al ? cirp(1, 0) : {})); kisi(v, 'anne', 494, 330, Object.assign({ yon: -1, yuz: yz }, bekle, al ? cirp(-1, 1) : {})); kisi(v, 'abla', 574, 334, Object.assign({ yon: -1, yuz: yz }, bekle, al ? cirp(-1, 2) : {}));
        const dil = v.ara(12.6, 13.2), D = { yon: 0, yuz: t > 8.4 ? 'kahkaha' : din > 0.3 ? 'sas' : 'gul', egil: -0.06 - din * 0.1, bakX: -2, bas: -din * 0.08 };
        const df = kisi(v, 'defne', 414, 292 - (al ? Math.abs(v.dalga(5, 7)) : 0), Object.assign(D, al ? cirp(0, 0.5) : dil > 0 ? { sag: [-14, v.karis(-20, 8, dil)], sol: [14, v.karis(-20, 8, dil)], yuz: 'gul', konus: t > 13.4 } : {}));
        // dedem: vurur, kulağını dayar, bir daha vurur, keser
        const kes = v.ara(6.4, 6.9) * (1 - v.ara(8.5, 8.9)), in1 = v.ara(7.1, 8.1), o = { yon: 1, egil: 0.14 + din * 0.62 + kes * 0.12, bas: din * 0.5, yuz: t > 8.4 ? 'gul' : din > 0.3 ? 'uyu' : 'ciddi', konus: v.icinde(5.9, 6.5) };
        let bicak = null, j;
        if (al || t > 12.6) j = kisi(v, 'dede', 236, 334, Object.assign(o, al ? cirp(1, 3) : { sag: [30, -30] }));
        else { const sag = kes > 0 ? [KX - 34 + Math.sin(in1 * PI * 5) * 8 * (in1 > 0 && in1 < 1 ? 1 : 0), v.karis(178, 238, in1)] : [KX - 28 + vur * 9, 226 - (t < 0.6 ? 0 : 14) + vur * 12 + din * 14]; j = tut(v, 'dede', 236, 334, o, sag, [KX - 40, 240]); if (kes > 0) bicak = j.sagEl; }
        // masa ve karpuz
        v.kutu(40, 256, 570, 12, '#fbf7ee', 4); v.kutu(48, 266, 554, 130, '#f3ecdd'); for (let i = 0; i < 24; i++) v.kutu(48 + i * 24, 266, 11, 130, 'rgba(210,80,70,0.32)'); v.kutu(48, 280, 554, 8, 'rgba(210,80,70,0.28)'); v.kutu(48, 304, 554, 8, 'rgba(210,80,70,0.28)'); for (const q of [150, 470, 552]) { v.elips(q, 260, 24, 5, '#dfe6ea'); v.elips(q, 258.6, 17, 3, '#c9d3d9'); }
        v.elips(KX, 260, 70, 8, '#c39a63'); v.elips(KX, 257.5, 66, 6.5, '#d9b27a');
        if (acil <= 0) v.grup(KX, KY - 30, { aci: vur * 0.03 }, () => { v.elips(0, 0, 45, 32, '#3c8a48'); for (let i = -3; i < 4; i++) v.egri([i * 4, -31 + Math.abs(i) * 1.5, i * 14 + 3, -14, i * 11 - 2, 6, i * 4, 31 - Math.abs(i) * 1.5], '#25602f', 4.5); v.cizgi([0, -31, 5, -39], '#6b7a3a', 3); v.elips(-15, -14, 11, 6, 'rgba(255,255,255,0.22)', -0.4); });
        else for (const q of [-1, 1]) v.grup(KX + q * (10 + acil * 27), KY - 29, { bx: 0.35 + acil * 0.65, aci: q * acil * 0.06 }, () => { v.elips(q * -6, 0, 33, 32, '#25602f'); v.daire(0, 0, 30, '#3c8a48'); v.daire(0, 0, 27, '#eef3d8'); v.daire(0, 0, 24, '#e0302f'); v.daire(0, 0, 13, '#ee4a42'); for (let i = 0; i < 9; i++) v.elips(Math.cos(i * 0.7) * 17, Math.sin(i * 0.7) * 17, 1.7, 3, '#2a1a1a', i * 0.7 + PI / 2); });
        if (din > 0.5) for (let i = 0; i < 2; i++) { const p = mod(t * 0.8 + i / 2, 1); v.c.strokeStyle = 'rgba(255,255,255,' + 0.7 * (1 - p) + ')'; v.c.lineWidth = 2; v.c.beginPath(); v.c.arc(KX - 22, KY - 46, 8 + p * 20, PI * 1.05, PI * 1.75); v.c.stroke(); }
        if (kes === 0 && t < 8 || kes > 0 && t < 8.9) { if (!bicak) { v.cizgi([214, 256, 232, 256], '#5a4030', 6); v.sekil([232, 253, 280, 254, 274, 259, 232, 259], '#cfd6dc'); } else { v.sekil([bicak[0], bicak[1] - 6, bicak[0] + 68, bicak[1] - 5, bicak[0] + 60, bicak[1] + 5, bicak[0], bicak[1] + 5], '#cfd6dc'); v.cizgi([bicak[0] - 8, bicak[1], bicak[0] + 6, bicak[1]], '#5a4030', 8); v.daire(bicak[0], bicak[1], 7, '#e8bd9a'); } }
        else { v.cizgi([200, 256, 216, 256], '#5a4030', 6); v.sekil([216, 253, 264, 254, 258, 259, 216, 259], '#cfd6dc'); }
        if (dil > 0) { const mx = (df.sagEl[0] + df.solEl[0]) / 2, my = df.sagEl[1] - 3; v.grup(mx, my, {}, () => { v.sekil([-19, -6, 19, -6, 12, 6, 0, 10, -12, 6], '#3c8a48'); v.sekil([-16, -8, 16, -8, 10, 3, 0, 6, -10, 3], '#e0302f'); if (t > 13.5) v.daire(0, -9, 6, '#f0c3a0'); for (const q of [-7, 0, 7]) v.elips(q, -2, 1, 1.8, '#2a1a1a'); }); v.daire(df.sagEl[0], df.sagEl[1], 5, '#f0c3a0'); v.daire(df.solEl[0], df.solEl[1], 5, '#f0c3a0'); }
      });
      v.soz(5.8, 7, 'Tamam, bu olmuş.'); v.karart(1 - v.ara(0, 0.5));
    },
  });
  /* Müsamere: ağaç kılığının yaprakları, elde dal, karton ejderha */
  const yaprakBas = (v) => () => { for (let i = 0; i < 11; i++) { const a = PI * 0.86 + i / 10 * PI * 1.28; v.daire(Math.cos(a) * 33, Math.sin(a) * 33 - 5, 15 + (i % 3) * 2, ['#4d9150', '#5fa659', '#437f48'][i % 3]); } for (const q of [[-14, -34, 13], [6, -40, 15], [20, -30, 12]]) v.daire(q[0], q[1], q[2], '#69b062'); for (const q of [[-30, -16], [27, -26], [-4, -40]]) v.daire(q[0], q[1], 5, '#d8483a'); };
  const dal = (v, p, a) => v.grup(p[0], p[1], { aci: a }, () => { v.cizgi([0, 9, 0, -22], '#6b4a30', 4); for (const q of [[-9, -14, -0.7], [9, -12, 0.7], [-7, -25, -0.4], [8, -24, 0.4], [0, -31, 0]]) v.elips(q[0], q[1], 5, 9, q[0] > 0 ? '#5fa659' : '#4d9150', q[2]); v.daire(0, 1, 5, '#f0c3a0'); });
  const ejder = (v, x, y, ac) => v.grup(x, y, {}, () => { v.sekil([18, -20, 190, -34, 190, 60, 24, 30], '#5f9a4a'); for (let i = 0; i < 5; i++) v.sekil([26 + i * 24, -20 - i, 38 + i * 24, -42 - i, 50 + i * 24, -21 - i], '#e2a83a'); v.grup(8, 14, { aci: -ac * 0.35 }, () => { v.sekil([26, 0, -44, 2, -38, 14, 24, 22], '#4f8640'); for (let i = 0; i < 4; i++) v.sekil([-36 + i * 13, 4, -30 + i * 13, -5, -25 + i * 13, 4], '#f7f2e2'); }); v.sekil([30, -26, -4, -34, -46, -8, -46, 8, 28, 16], '#5f9a4a'); v.sekil([4, -32, 14, -52, 20, -29], '#e2a83a'); v.daire(-4, -18, 6, '#fff'); v.daire(-6, -17, 3, '#26202a'); v.daire(-38, -6, 2.4, '#3a5f30'); for (let i = 0; i < 4; i++) v.sekil([-40 + i * 13, 8, -34 + i * 13, 17, -29 + i * 13, 9], '#f7f2e2'); });
  V.film('okul müsameresi', {
    sn: 16, kapak: 8.9, salla: 1.2, ortam: 'kalabalik',
    ses: [[0.5, 'hisirti'], [3.6, 'konus', 'kerem', 1.6], [5.8, 'konus', 'berke', 1.4], [7, 'bagir', 'hoca'], [9.4, 'konus', 'anne', 1.1], [12.4, 'alkis', 3.2]],
    ciz(v, t) {
      const z = v.ara(1.6, 3.2), per = v.ara(0.3, 1.7);
      v.kamera(320 + v.dalga(0.8, 6) * z, v.karis(180, 208, z), 1 + z * 0.78, () => {
        v.kutu(-60, -60, 760, 480, '#4a3340'); v.gok('#a9d4ea', '#f2ead2', 230); v.tepe(250, 60, '#a5c78c', 3);
        // boyalı fon: şato, bulut
        v.kutu(150, 96, 110, 150, '#cdb6c4'); for (const x of [136, 236]) { v.kutu(x, 76, 38, 170, '#bda3b4'); v.sekil([x - 6, 78, x + 19, 34, x + 44, 78], '#b0566a'); v.kutu(x + 13, 104, 12, 20, '#7a6478', 6); } for (let i = 0; i < 5; i++) v.kutu(172 + i * 13, 88, 8, 12, '#cdb6c4'); v.kutu(186, 190, 38, 60, '#7a6478', 18); v.bulut(430, 84, 1.1, '#fbf8f0'); v.bulut(520, 130, 0.7, '#fbf8f0');
        v.kutu(-60, 246, 760, 70, '#b07c4e'); for (let i = 0; i < 12; i++) v.cizgi([-30 + i * 62, 247, -60 + i * 68, 314], '#95653c', 1.6);
        // öbür oyuncular kadrajın kenarında bir görünüp bir kayboluyor
        const son = t > 12, sel = v.kare([[12.4, 0], [12.9, 0.75], [13.5, 0.75], [14, 0]]), kral = v.sinir((t - 3.4) / 2.2, 0, 1), pel = (r) => () => v.sekil([-8, -146, -22, -140, -46 + v.dalga(6, 4), -18, -10, -20], r);
        const tac = () => v.sekil([-23, -14, -26, -42, -12, -28, 0, -46, 12, -28, 26, -42, 23, -14], '#f0c23c');
        if (kral > 0 && kral < 1) kisi(v, 'kerem', v.karis(90, 560, kral), 276, { yon: 1, yuru: t * 8, konus: true, yuz: 'ciddi', kiy: { ust: '#8a4a9a', alt: '#5b3568' }, arka: pel('#c23b48'), kafaUstu: tac, sag: [34, 24 + v.dalga(7, 8)] });
        const bx = v.kare([[5.3, 60], [6.2, 158], [7, 158], [7.4, 128], [8.2, 40]]); if (t > 5.3 && t < 8.2) { const j = kisi(v, 'berke', bx, 288, { yon: 1, yuru: t < 6.2 || t > 7.1 ? t * 9 : undefined, yuz: t > 6.9 ? 'kork' : 'ciddi', konus: t < 7, kiy: { ust: '#4a7ab5', alt: '#6d6a72' }, arka: pel('#e0a13a'), sag: t < 6.9 ? [44, 12 + v.dalga(9, 8)] : [30, 40] }); v.cizgi([j.sagEl[0], j.sagEl[1], j.sagEl[0] + 38, j.sagEl[1] - 26], '#d9d4c4', 5); v.cizgi([j.sagEl[0] + 4, j.sagEl[1] - 12, j.sagEl[0] + 12, j.sagEl[1] + 2], '#a9803a', 4); }
        const ex = v.kare([[6.3, 570], [7, 456], [8, 462], [8.7, 580]]); if (t > 6.3 && t < 8.7) { ejder(v, ex, 226 + v.dalga(7, 4), v.ara(6.9, 7.2) * (0.6 + v.dalga(12, 0.4))); kisi(v, 'ela', ex + 84, 288, { yon: -1, yuru: t * 7, kiy: { ust: '#5f9a4a', alt: '#4f8640' }, sag: [40, 4], sol: [34, 2] }); }
        if (son) { const g = v.ara(11.8, 12.4); kisi(v, 'berke', v.karis(90, 196, g), 290, { yon: 0, egil: sel * 0.2, bas: 0, yuz: 'gul', kiy: { ust: '#4a7ab5', alt: '#6d6a72' }, yuru: g < 1 ? t * 9 : undefined, sol: [20, -34] }); kisi(v, 'ela', v.karis(560, 452, g), 290, { yon: 0, yuz: 'gul', yuru: g < 1 ? t * 9 : undefined, kiy: { ust: '#5f9a4a', alt: '#4f8640' }, sag: [-20, -34] }); }
        // Defne: ağaç
        const el = v.ara(8.2, 8.6) * (1 - v.ara(10.9, 11.3)), kork = t > 6.8 && t < 8, eg = v.kare([[14, 0], [14.5, 1], [15, 1], [15.5, 0]]), ruz = v.dalga(1.6, 0.05), S = 294;
        v.golge(320, S, 34);
        const j = kisi(v, 'defne', 320, S, { yon: 0, b: 1.16, don: ruz * (1 - el), bas: el * v.dalga(6, 0.06) + eg * 0.18, bakX: el > 0 ? 0 : t < 3.4 ? 0 : t < 5.6 ? v.karis(-2.4, 2.4, kral) : t < 6.8 ? -2.4 : t < 8 ? 2.4 : 0, bakY: eg * 3, yuz: kork ? 'sas' : el > 0.2 || t > 12.2 ? (t > 12.2 && t < 14 ? 'kahkaha' : 'gul') : t > 10.8 && t < 12.2 ? 'ciddi' : 'normal',
          kiy: { ust: '#84603f', alt: '#76543a', etek: 1, ayakkabi: '#5a3f2b' }, kafaUstu: yaprakBas(v), on: () => { v.egri([-9, -118, -5, -100, -10, -82, -6, -62], '#5f432c', 2); v.egri([8, -120, 11, -100, 6, -84, 9, -60], '#5f432c', 2); v.elips(0, -92, 4, 6, '#5f432c'); },
          sag: v.icinde(12.2, 13.9) ? [22, 0] : [v.karis(46, 47, el) - eg * 18 + v.dalga(9, 9) * el, v.karis(22, 34, el) - eg * 40], sol: [-46 + eg * 18, 22 + v.dalga(1.6, 3) - eg * 40] });
        dal(v, j.sagEl, 0.5 - el * 0.4 + v.dalga(9, 0.3) * el); dal(v, j.solEl, -0.5);
        // perde ve önümüzdeki seyirciler
        for (const q of [-1, 1]) { const w = v.karis(390, 92, per), x0 = q < 0 ? -70 : 710 - w; v.kutu(x0, -60, w, 366, '#a5303a'); for (let i = 0; i < 9; i++) v.kutu(x0 + (i + 0.55) * w / 9, -60, w / 22, 366, '#82222c'); v.kutu(x0, 298, w, 8, '#e0ae44'); } v.kutu(-60, -60, 760, 84, '#a5303a'); for (let i = 0; i < 13; i++) v.elips(-20 + i * 56, 24, 30, 15, i % 2 ? '#a5303a' : '#962a34');
        v.kutu(-60, 312, 760, 130, '#2c2230'); ['abla', 'baba', 'ela', 'dede', 'ben', 'anneanne', 'hoca'].forEach((k, i) => { const x = 30 + i * 98, s = 24 + (i % 3) * 2; v.elips(x, 392, 46, 40, '#1d1722'); v.daire(x, 340, s, '#1d1722'); if (k === 'anneanne') v.daire(x, 314, 11, '#1d1722'); if (k === 'abla') v.egri([x, 330, x + 34, 330, x + 32, 366], '#1d1722', 11); });
      });
      v.soz(9.3, 11, 'El sallama kızım, ağaçsın sen.'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  /* Kaplumbağa: boyun 0 (kabuğunda) .. 1 (uzanmış); yuru evre; don yatay çevirme (1 → -1) */
  function kaplum(v, x, y, o) {
    const b = o.b || 1, bo = o.boyun === undefined ? 0.6 : o.boyun, f = o.yuru, kab = o.kabuk || '#7d8a3f', ten = '#a8a45e';
    v.golge(x, y, 42 * b); v.grup(x, y, { bx: (o.yon === undefined ? 1 : o.yon) * b, by: b }, () => {
      const a = (bx, faz, r) => { const s = f === undefined ? 0 : Math.sin(f + faz); v.cizgi([bx, -14, bx + s * 7, -4 - (f === undefined ? 0 : Math.max(0, Math.cos(f + faz)) * 4)], r, 12); };
      a(-22, 0, '#8b8748'); a(22, PI, '#8b8748'); v.sekil([-36, -12, -50, -6, -36, -7], ten);
      const hx = 34 + bo * 24, hy = -18 - bo * 10 + (o.bas || 0), ag = o.agiz || 0; if (bo > 0.05) { v.cizgi([26, -16, hx - 4, hy + 2], ten, 11); v.elips(hx + 3, hy + ag * 3, 9, 4, '#8b8748'); v.elips(hx + 2, hy - 2 - ag * 2, 12, 8.5, ten); if (o.uyku) v.cizgi([hx + 3, hy - 4, hx + 8, hy - 3], '#2b2a1c', 1.8); else v.daire(hx + 6, hy - 5, 2.1, '#2b2a1c'); v.cizgi([hx + 6, hy + 2, hx + 13, hy + 1], '#6f6b36', 1.4); }
      const c = v.c; c.fillStyle = kab; c.beginPath(); c.moveTo(-40, -12); c.bezierCurveTo(-38, -50, -14, -58, 0, -58); c.bezierCurveTo(16, -58, 38, -48, 40, -12); c.fill();
      for (const q of [[-13, -40, 11], [11, -40, 11], [-27, -23, 9], [0, -21, 11], [26, -23, 9]]) { v.elips(q[0], q[1], q[2], q[2] * 0.86, v.koyu(kab, 0.24)); v.elips(q[0], q[1] - 1, q[2] * 0.66, q[2] * 0.55, v.koyu(kab, -0.18)); }
      v.kutu(-42, -16, 84, 7, v.koyu(kab, 0.32), 4); a(-16, PI, ten); a(28, 0, ten);
    });
  }
  const marul = (v, x, y, b, isir) => v.grup(x, y, { b: b }, () => { for (const q of [[-17, -14, -0.7], [17, -14, 0.7], [-10, -24, -0.35], [10, -24, 0.35]]) v.elips(q[0], q[1], 11, 19, '#6fb04a', q[2]); v.elips(0, -18, 14, 20, '#8cc85c'); v.elips(-5, -13, 7, 14, '#b4de84', -0.2); v.elips(7, -11, 6, 12, '#a3d572', 0.3); v.cizgi([0, -2, 0, -26], '#dff0bd', 2); if (isir) { v.daire(-22, -26, 7 * isir, '#8cc265'); } });
  V.film('kaplumbağa yarışı', {
    sn: 16, kapak: 6.2, salla: 1, ortam: 'bahce',
    ses: [[1.6, 'islik'], [2.6, 'konus', 'defne', 0.9], [5.4, 'alkis', 1.2], [8.6, 'konus', 'dede', 0.8], [10, 'hisirti'], [10.9, 'hisirti'], [12, 'adim'], [14.4, 'gul', 'defne']],
    ciz(v, t) {
      const bx = v.kare([[2, 150], [3.4, 205], [3.7, 205], [5.2, 285], [5.5, 285], [7, 366], [8.6, 366], [9.4, 362], [11, 250]]), by = v.kare([[8.5, 303], [9.4, 280]]), don = v.kare([[7.9, 1], [8.4, -1]]), gir = v.ara(9.8, 11.2), yurB = v.icinde(2, 7) || v.icinde(7.7, 11), git = v.ara(11.2, 13), cek = v.ara(10.9, 11.3), kon = v.ara(13, 13.5);
      const mx = v.kare([[12, 320], [14, 240]]), z = v.kare([[1.4, 1], [3, 1.08], [12, 1.08], [14, 1.4]]);
      v.kamera(v.karis(320, mx, v.sinir((z - 1) * 6, 0, 1)), v.karis(180, 214, v.sinir((z - 1) * 4, 0, 1)), z, () => {
        v.bahce(); for (let i = 0; i < 9; i++) { v.cizgi([-30 + i * 82, 250, -30 + i * 82, 196], '#b98a5a', 6); } v.cizgi([-60, 210, 700, 210], '#a87a4c', 4); v.cizgi([-60, 232, 700, 232], '#a87a4c', 4);
        for (let i = 0; i < 7; i++) v.cicek(30 + i * 92, 250 + (i % 2) * 6, 0.8, ['#e0506e', '#f2b632', '#f4efe4'][i % 3]);
        // toprak pist, tebeşir çizgi, ip ve bayraklar
        v.sekil([92, 282, 600, 282, 628, 350, 64, 350], '#cba777'); v.sekil([188, 282, 197, 282, 190, 350, 179, 350], '#fdfaf0'); for (let i = 0; i < 16; i++) v.elips(100 + v.rs(i) * 480, 290 + v.rs(i + 30) * 54, 4, 1.8, '#b08e60');
        // dedem mendille başlatıyor
        const kal = v.ara(0.3, 0.8) * (1 - v.ara(1.5, 1.8)), dj = kisi(v, 'dede', 72, 284, { yon: 1, yuz: t > 7.8 && t < 11 ? 'sas' : 'gul', egil: t > 1.8 ? 0.1 : 0, konus: v.icinde(8.5, 9.6), bakY: 1.5, sag: t < 2.2 ? [v.karis(34, 18, kal), v.karis(-18, 56, kal)] : v.icinde(7.9, 11) ? [48, 6 + v.dalga(6, 4)] : [12, -50], sol: [-6, -46] });
        if (t < 2.2) v.sekil([dj.sagEl[0], dj.sagEl[1] - 3, dj.sagEl[0] + 34, dj.sagEl[1] - 4 + v.dalga(9, 5), dj.sagEl[0] + 32, dj.sagEl[1] + 20 + v.dalga(9, 5, 1), dj.sagEl[0] + 2, dj.sagEl[1] + 5], '#e2574c');
        // Defne marulun başında çağırıyor, sonra marulu götürüyor
        const dx = v.karis(560, 262, git), sev = v.icinde(5.2, 7) ? Math.abs(v.dalga(7, 7)) : 0, cag = v.icinde(2.2, 4.6), dY = v.karis(286, 344, git);
        const defne = () => { const o = { yon: git > 0 || cek > 0 || cag || t < 8 ? -1 : -1, yuru: git > 0 && git < 1 ? t * 9 : undefined, yuz: t > 7.8 && t < 10.9 ? 'sas' : kon >= 1 ? 'kahkaha' : 'gul', konus: cag, comel: cag || kon > 0.5 || (t > 10.9 && t < 11.25) ? 1 : undefined, egil: cag ? 0.15 : kon * 0.2, sag: cek > 0 ? [36, kon > 0.5 ? -14 : -6] : cag ? [36, -10 + v.dalga(8, 9)] : sev ? [16, 44] : t > 7.8 ? [-6, -34] : undefined, sol: cek > 0 ? [30, kon > 0.5 ? -18 : -10] : sev ? [-16, 44] : undefined }; const j = kisi(v, 'defne', dx, dY - sev, o); if (cek > 0) { marul(v, j.sagEl[0] - 8, j.sagEl[1] + 6, 0.8, 0); v.daire(j.sagEl[0], j.sagEl[1], 4.6, '#f0c3a0'); } };
        if (git < 0.3) defne(); if (cek <= 0) { v.elips(518, 318, 22, 6, '#8a6a45'); marul(v, 518, 318, 1, 0); }
        // yarı yolda dönüp ota giren; önünde uzun otlar
        const ot = (g) => { for (let i = 0; i < 34; i++) { const x = 196 + i * 3.1, h = 46 + v.rs(i) * 30, s = v.dalga(1.4, 3, i * 0.3) + v.dalga(13, 7, i) * g; v.egri([x, 290, x + s * 0.4, 290 - h * 0.6, x + s + (v.rs(i + 40) - 0.5) * 22, 290 - h], ['#5d9a45', '#78b254', '#4c8640'][i % 3], 4.4); } };
        const otta = by < 292; if (!otta) ot(0); if (gir < 1) kaplum(v, bx, by, { yon: Math.abs(don) < 0.4 ? (don < 0 ? -0.4 : 0.4) : don, b: v.karis(0.96, 0.88, v.ara(8.6, 10.8)), kabuk: '#8a7440', yuru: yurB ? t * 6 : undefined, boyun: v.kare([[0.8, 0.2], [1.8, 1], [7, 1], [7.4, 0.5], [8.6, 0.9]]), bas: v.dalga(3, 1.5) }); if (otta) ot(v.icinde(9.6, 12) ? Math.sin((t - 9.6) / 2.4 * PI) : 0);
        // hiç kıpırdamayan
        const uz = v.ara(13.7, 14.3); kaplum(v, 130, 346, { b: 1.02, boyun: v.kare([[0.5, 0.5], [3, 0.45], [13.7, 0.45], [14.3, 1.05]]), uyku: mod(t, 4.2) > 3.7 && uz === 0, bas: uz * 2, agiz: uz >= 1 ? Math.abs(v.dalga(6, 1)) : 0 });
        if (git >= 0.3) defne();
      });
      v.soz(2.4, 4.4, 'Hadi, marul burada!'); v.soz(8.5, 10.2, 'Yarış o tarafta değil!'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  function ayicik(v, x, y, b, o) {
    v.grup(x, y, { b: b, aci: o.aci || 0 }, () => {
      const r = '#b98352', a = '#e6c79c', k = o.kol || 0; for (const q of [-1, 1]) { v.elips(q * 13, -5, 9, 7, v.koyu(r, 0.12)); v.elips(q * 16, -5, 4.5, 5, a); v.elips(q * 17, -25 - k * 5, 5, 11, v.koyu(r, 0.08), q * (-0.5 - k)); v.daire(q * 13, -62, 7.5, r); v.daire(q * 13, -62, 4, a); }
      v.elips(0, -20, 16, 19, r); v.elips(0, -17, 10, 12, a); v.daire(0, -49, 17.5, r); v.elips(3, -43, 8.5, 6.5, a); v.elips(4, -46, 3.2, 2.4, '#3a2a22'); for (const q of [-4, 10]) v.daire(q, -52, 2.1, '#26202a'); v.sekil([-12, -35, 0, -31, -12, -27], '#d8483a'); v.sekil([12, -35, 0, -31, 12, -27], '#d8483a');
    });
  }
  V.film('uyku vakti', {
    sn: 16, kapak: 4.6, salla: 0.9, ortam: 'gece',
    ses: [[0.4, 'gicir'], [1.9, 'konus', 'defne', 1.9], [4.6, 'konus', 'defne', 1.6], [7.4, 'konus', 'defne', 0.8], [8.9, 'konus', 'defne', 0.5], [11.3, 'hisirti'], [13.4, 'gicir']],
    ciz(v, t) {
      const uy = v.kare([[9.2, 0], [9.9, 0.55], [10.2, 0.5], [10.5, 0.12], [10.9, 0.12], [11.8, 1]]), uyku = t > 9.5 && t < 10.3 || t > 10.95, esne = v.icinde(6.7, 7.4), z = v.kare([[1, 1.2], [3.4, 1.42], [8, 1.42], [11.5, 1.6]]);
      v.kamera(v.karis(334, 352, v.ara(8, 11.5)), 190, z, () => {
        v.oda({ duvar: '#c9c2dc', zemin: '#9a7a62', pencere: 226, gece: true, perde: '#e09aa6', y: 268 });
        for (let i = 0; i < 9; i++) v.grup(384 + (i % 5) * 32, 40 + (i % 3) * 26, { b: 0.5 }, () => v.sekil([0, -10, 3, -3, 10, 0, 3, 3, 0, 10, -3, 3, -10, 0, -3, -3], '#f2e2a6'));
        // komodin ve gece lambası
        v.kutu(504, 214, 62, 74, '#b98a62', 4); v.kutu(510, 226, 50, 22, '#a4774f', 3); v.daire(535, 237, 3, '#f0dcae'); v.kutu(531, 190, 8, 24, '#e8e0d0'); v.sekil([514, 192, 556, 192, 546, 162, 524, 162], '#f7d98c');
        // yatak: başlık, şilte, yastık
        v.golge(330, 306, 190); v.kutu(476, 146, 14, 160, '#a8744c', 6); v.kutu(166, 224, 12, 82, '#a8744c', 6); v.kutu(172, 252, 310, 40, '#f4efe6', 8); v.kutu(172, 282, 310, 14, '#a8744c', 4); v.grup(456, 212, { aci: -0.2 }, () => { v.kutu(-20, -44, 40, 86, '#fbf7ef', 17); v.cizgi([-6, -30, -8, 26], '#e2dbd0', 2); });
        // ayıcık: dinliyor → uçuyor → kucakta
        const uc = v.kare([[4.4, 0], [5, 1], [6.1, 1], [6.6, 0]]), kuc = v.ara(7.6, 8.4), ax = v.karis(v.karis(318, 354 + v.dalga(3.2, 7), uc), 364, kuc), ay = v.karis(v.karis(232, 200 + v.dalga(6.4, 9), uc), 236, kuc), X = 414, Y = 252;
        const anlat = v.icinde(1.8, 4.3), sagN = kuc > 0 || uc > 0 || t > 4.3 && t < 8 ? [v.karis(X - 34, ax + 13, Math.max(uc, kuc)), v.karis(214, ay - 24, Math.max(uc, kuc))] : anlat ? [X - 48, 190 + v.dalga(3.6, 26)] : [X - 32, 214];
        const solN = esne ? [X - 30, 184] : uc > 0.1 ? [X - 38, 206] : anlat ? [X - 26 + v.dalga(3.6, 10), 178 - v.dalga(3.6, 20)] : t > 8.4 ? [v.karis(X - 26, X - 34, uy), 220 + uy * 6] : [X - 26, 214];
        const nef = uy >= 1 ? v.dalga(1.7, 0.012) : 0, o = { yon: -1, b: 1.55, yerde: 1, egil: v.kare([[0, -0.12], [1.8, 0.02], [4.3, 0.05], [6.4, -0.1], [9, -0.16]]) - uy * 0.24 + nef, bas: (t < 6.4 ? v.dalga(2.6, 0.07) : 0) + v.kare([[9.2, 0], [9.9, 0.4], [10.2, 0.4], [10.5, 0], [10.95, 0], [11.8, -0.12]]), yuz: uyku ? 'uyu' : esne ? 'sas' : t > 7.4 ? (mod(t, 1.1) > 0.7 ? 'uyu' : 'normal') : 'gul', konus: v.icinde(1.9, 3.8) || v.icinde(4.6, 6.2) || v.icinde(7.6, 8.4) || v.icinde(8.9, 9.4), kiy: { ust: '#8fb8e0', alt: '#8fb8e0', sacT: 'ikikuyruk' } };
        const cizA = () => ayicik(v, ax, ay, 0.92, { aci: uc * v.dalga(6.4, 0.25) + kuc * 0.16 + uy * 0.12, kol: uc }), j = tut(v, 'defne', X, Y, o, sagN, solN);
        // yorgan bacakların üstünde
        const yk = 220 + nef * 60; v.egri([196, 300, 184, 240, 220, 240, 300, yk + 8, 350, yk + 6, 414, yk + 2, 436, 236, 432, 300], '#7f9fd0', 0, true); v.egri([432, 300, 438, 238, 416, yk + 1, 396, yk + 4, 402, 262, 398, 300], '#f7f2e8', 0, true); for (const q of [[230, 262], [276, 250], [322, 246], [366, 250], [252, 286], [300, 276], [346, 278]]) v.daire(q[0], q[1], 4.5, '#f2e2a6');
        cizA(); v.daire(j.sagEl[0], j.sagEl[1], 7, '#f0c3a0'); if (uy > 0.5 || uc > 0.1 || kuc > 0.5) v.cizgi([j.sagEl[0], j.sagEl[1], j.sagEl[0] + 14, j.sagEl[1] - 3 + uy * 2], '#8fb8e0', 11), v.daire(j.sagEl[0] - 2, j.sagEl[1], 6.6, '#f0c3a0');
        v.kutu(-60, -60, 760, 480, 'rgba(22,26,66,0.36)'); v.isik(535, 178, 260, '255,206,120', 0.5); v.isik(535, 178, 60, '255,236,180', 0.55);
      });
      // koridor karanlık; kapı aralığından bakıyoruz
      const ka = v.kare([[0.2, 420], [1.6, 104], [13.2, 104], [15.3, 452]]); v.kutu(552, -20, 120, 400, '#15131c'); v.kutu(536, -20, 20, 400, '#4a3f48'); v.kutu(532, -20, 5, 400, '#8a7468');
      v.kutu(ka - 700, -20, 700, 400, '#2b2430'); v.kutu(ka - 9, -20, 9, 400, '#9a806c'); v.kutu(ka - 326, 40, 290, 120, '#241e29', 5); v.kutu(ka - 326, 200, 290, 200, '#241e29', 5); v.daire(ka - 22, 182, 8, '#b99a62'); v.daire(ka - 24, 180, 3, '#ecd6a0');
      v.soz(1.9, 4.1, 'Ejderha ateş yerine baloncuk çıkarmış.'); v.soz(4.6, 6.4, 'Ayıcık da sırtına binip uçmuş.'); v.soz(8, 9.9, 'Sonra ejderha demiş ki…'); v.karart(Math.max(1 - v.ara(0, 0.4), v.ara(15.1, 15.9)));
    },
  });

  /* Un paketi: taraf 0 bütün, -1/1 yırtılmış yarı; un bulutu */
  function unPaket(v, x, y, ger, sal) { v.sekil([x - 27, y, x + 27, y, x + 27 + ger * 5, y - 58, x + 24 + ger * 9, y - 70, x - 24 - ger * 9, y - 70, x - 27 - ger * 5, y - 58], '#e9d6ae'); v.sekil([x - 27 - ger * 5, y - 58, x + 27 + ger * 5, y - 58, x + 24 + ger * 9, y - 70, x - 24 - ger * 9, y - 70], '#cfb684'); v.kutu(x - 19, y - 48, 38, 34, '#d8694a', 5); v.cizgi([x, y - 18, x, y - 43], '#f7e6b8', 2); for (let i = 0; i < 3; i++) for (const q of [-1, 1]) v.elips(x + q * 5, y - 40 + i * 7, 2.6, 5, '#f7e6b8', q * 0.6); if (ger > 0.3) v.cizgi([x, y - 70, x + 2, y - 70 + ger * 9, x - 2, y - 70 + ger * 16], '#8d7348', 1.6); }
  function yariPaket(v, p, q, aci) { v.grup(p[0], p[1], { aci: aci }, () => { v.sekil([-q * 6, -6, q * 20, -8, q * 21, 58, -q * 10, 58, -q * 4, 44, -q * 13, 32, -q * 5, 18, -q * 12, 6], '#e9d6ae'); v.sekil([-q * 6, 14, q * 12, 14, q * 12, 44, -q * 8, 44, -q * 4, 32, -q * 10, 24], '#d8694a'); v.cizgi([-q * 10, 58, -q * 4, 44, -q * 13, 32, -q * 5, 18, -q * 12, 6], '#fffaf0', 3); }); }
  const kurabiye = (v, x, y, b, n) => { v.elips(x, y, 15 * b, 7 * b, '#a8703a'); v.elips(x, y - 2.5 * b, 15 * b, 7 * b, '#dba660'); for (let i = 0; i < 4; i++) v.elips(x + (v.rs(i + n) - 0.5) * 18 * b, y - 2.5 * b + (v.rs(i + n + 9) - 0.5) * 6 * b, 2 * b, 1.4 * b, '#6b4128'); };
  V.film('mutfak kazası', {
    sn: 15.5, kapak: 8.1, salla: 1.1, ortam: 'oda',
    ses: [[1.3, 'hisirti'], [2.6, 'hisirti'], [3.9, 'pop'], [4.1, 'bagir', 'abla'], [8.6, 'konus', 'abla', 1], [10.6, 'hisirti'], [12.2, 'zil'], [13.6, 'gul', 'abla']],
    ciz(v, t) {
      const PAT = 3.9, son = t > 11.7, g = t - PAT, ger = v.kare([[1.2, 0], [1.7, 0.5], [2.1, 0.25], [2.8, 0.7], [3.1, 0.5], [3.85, 1]]), tit = v.icinde(1.4, PAT) ? v.dalga(26, 1.4) * ger : 0, ak = son ? 0.42 : v.sinir(g / 0.8, 0, 1), W = (r, k) => renk(r, '#f7f2e9', ak * k), K = v.KIM.abla;
      const kiy = { ust: W(K.ust, 0.78), alt: W(K.alt, 0.6), sac: W(K.sac, 0.86), ten: W(K.ten, 0.62), onluk: W('#d8694a', 0.7) }, Y = 326;
      // kirpiklere kadar un; göz kırpınca biraz dökülür
      const kirpik = () => { if (ak < 0.3) return; const kap = v.icinde(7.6, 7.85) || v.icinde(8.2, 8.45); for (const q of [-1, 1]) for (let i = -1; i < 2; i++) { const x = q * 8.5 + i * 3.4, y = kap ? 2 : -4; v.cizgi([x, y, x + i * 2 + q, y + (kap ? 5 : -5.5)], '#ffffff', 1.9); } if (!son) for (let i = 0; i < 7; i++) v.elips((v.rs(i + 3) - 0.5) * 44, -20 - v.rs(i) * 8, 7, 4, '#fffdf8'); };
      v.kamera(320, v.kare([[7, 172], [7.8, 146], [9.2, 146], [10, 172]]), v.kare([[1, 1.12], [3.8, 1.3], [4.1, 1.12], [7, 1.12], [7.8, 1.85], [9.2, 1.85], [10, 1.2]]), () => {
        v.mutfak(); v.kutu(60, 140, 44, 36, '#d8694a', 6); v.kutu(56, 134, 52, 8, '#b8543a', 3); v.kutu(220, 148, 16, 28, '#7fa8b8', 4); v.kutu(242, 152, 16, 24, '#e0b04a', 4);
        const oxt = son ? v.kare([[11.7, 0], [12.6, 1]]) : 0, dok = v.kare([[9.9, 0], [10.4, 1], [11.6, 1]]), sars = g > 0 && g < 0.5 ? Math.sin(g * 40) * (0.5 - g) * 8 : 0;
        const j = (() => {
          const o = { yon: 0, b: 1.25, don: tit * 0.006, kiy: kiy, kafaUstu: kirpik };
          if (son) { const al = v.kare([[13, 0], [13.6, 1], [14, 1], [14.4, 2]]), y0 = v.karis(214, 222, oxt); o.yuz = al >= 1.6 ? 'kahkaha' : 'gul'; o.bas = al >= 1 ? v.dalga(5, 0.05) : 0; o.konus = al > 1.9 && mod(t, 0.8) > 0.4; return tut(v, 'abla', 320, Y, o, al < 1 ? [v.karis(398, 366, al), v.karis(y0, 196, al)] : [v.karis(366, 344, Math.min(1, al - 1)), v.karis(196, 158, Math.min(1, al - 1))], [242, y0]); }
          if (t < PAT) { o.yuz = ger > 0.6 ? 'ciddi' : 'normal'; o.bakY = 2; o.bas = tit * 0.02; return tut(v, 'abla', 320, Y, o, [348 + ger * 6 + tit, 194], [292 - ger * 6 + tit, 194]); }
          o.yuz = v.icinde(7.6, 7.85) || v.icinde(8.2, 8.45) ? 'uyu' : t < 6.8 ? 'sas' : t < 9.4 ? 'normal' : 'gul'; o.konus = v.icinde(8.7, 9.6); o.bakX = v.kare([[8.9, 0], [9.1, 2], [10, 2]]); o.bakY = dok > 0 ? 2 : 0; const ac = v.sinir(g / 0.18, 0, 1);
          return tut(v, 'abla', 320 + sars, Y, o, [v.karis(v.karis(354, 390, ac), 396, dok), v.karis(194, 164, ac) - dok * 8], [v.karis(286, 250, ac), v.karis(194, 164, ac)]);
        })();
        // masa: kâse, yumurta, un
        v.kutu(120, 224, 400, 14, '#b98453', 4); v.kutu(138, 238, 364, 160, '#a37245'); v.kutu(156, 250, 328, 160, '#94653b', 4);
        if (!son) {
          v.elips(178, 222, 20, 5, '#e8e4da'); for (const x of [170, 184]) v.elips(x, 214, 7, 9, '#f3dcc0'); if (g > 0) { v.elips(320, 225, 96 * v.sinir(g / 0.5, 0, 1), 7, '#fbf6ec'); v.egri([286, 226, 306, 208, 322, 204, 340, 210, 358, 226], '#fffaf0', 0, true); }
          v.sekil([404, 194, 476, 194, 462, 224, 418, 224], '#5f9fb0'); v.elips(440, 194, 36, 7, '#4b8595'); if (dok > 0.9) v.elips(440, 195, 26 * v.ara(10.5, 11.3), 4.5, '#fffaf0');
          if (t < PAT) { unPaket(v, 320 + tit, 225, ger, 0); for (const p of [j.sagEl, j.solEl]) v.daire(p[0], p[1], 6.6, kiy.ten); }
          else { yariPaket(v, j.sagEl, 1, 0.12 + dok * 1.15 + sars * 0.03); yariPaket(v, j.solEl, -1, -0.14); for (const p of [j.sagEl, j.solEl]) v.daire(p[0], p[1], 6.8, kiy.ten); if (dok > 0.85) { const e = v.dalga(22, 1.6); v.sekil([j.sagEl[0] + 22 + e, j.sagEl[1] + 22, j.sagEl[0] + 30 + e, j.sagEl[1] + 22, 448, 194, 432, 194], '#fffaf0'); } }
        } else {
          const ty = v.karis(214, 222, oxt), al = t > 13.3; v.kutu(236, ty - 4, 168, 9, '#6f747c', 4); v.kutu(230, ty - 6, 180, 5, '#8b9099', 2); for (let i = 0; i < 7; i++) if (!(i === 5 && al)) kurabiye(v, 256 + (i % 4) * 42 + (i > 3 ? 21 : 0), ty - (i > 3 ? 1 : 8) - 2, 1, i); if (al) v.grup(j.sagEl[0] - 3, j.sagEl[1] - 6, { aci: -0.5 }, () => kurabiye(v, 0, 0, 0.95, 5)); for (const p of al ? [j.sagEl] : [j.sagEl, j.solEl]) v.daire(p[0], p[1], 6.6, kiy.ten); v.daire(j.solEl[0], j.solEl[1], 6.6, kiy.ten);
          v.grup(456, 224, {}, () => { yariPaket(v, [0, -58], -1, 0); }); for (let i = 0; i < 3; i++) { const p = mod(t * 0.4 + i / 3, 1); v.egri([280 + i * 40, ty - 16 - p * 40, 286 + i * 40, ty - 28 - p * 40, 278 + i * 40, ty - 42 - p * 40], 'rgba(255,255,255,' + 0.4 * Math.sin(p * PI) + ')', 4); }
        }
        // toz bulutu: açılır, süzülür, dağılır
        if (g > 0 && g < 4) for (let i = 0; i < 26; i++) {
          const a = v.rs(i) * PI * 2, yay = 1 - Math.pow(1 - Math.min(1, g / 1.1), 3), d = (40 + v.rs(i + 50) * 190) * yay, bx = 320 + Math.cos(a) * d * 1.25, by = 170 + Math.sin(a) * d * 0.62 - yay * 14 + g * g * 5, br = (26 + v.rs(i + 80) * 34) * (0.4 + yay * 0.8), kat = 1 - v.sinir((g - 0.5 - v.rs(i + 20) * 0.5) / 0.7, 0, 1);
          v.isik(bx, by, br * 2.1, '243,236,222', 0.62 * v.sinir(g * 5, 0, 1) * (1 - v.sinir((g - 1.3 - v.rs(i + 20) * 0.8) / 1.7, 0, 1))); if (kat > 0) { v.c.save(); v.c.globalAlpha = kat * 0.9; v.daire(bx, by, br * (0.5 + kat * 0.5), ['#f1e9da', '#e8dfcd', '#f7f1e4'][i % 3]); v.c.restore(); }
        }
        if (g > 0 && !son) for (let i = 0; i < 22; i++) { const p = mod(t * 0.16 + v.rs(i), 1), op = v.sinir(g - 1, 0, 1) * (1 - v.ara(9.5, 11.5)); v.daire(150 + v.rs(i + 5) * 340 + Math.sin(t + i) * 6, 70 + p * 156, 1.9, 'rgba(255,252,244,' + op * 0.9 + ')'); }
      });
      v.soz(8.6, 10, 'Çok mu belli oluyor?'); v.soz(12.6, 14.6, 'Pakette kalan un yetti.'); v.karart(Math.max(1 - v.ara(0, 0.4), v.ara(11.4, 11.68) * (1 - v.ara(11.72, 12.1))), '#2a211c');
    },
  });

  V.film('gölge oyunu', {
    sn: 16, kapak: 6.3, salla: 1, ortam: 'gece',
    ses: [[1.9, 'konus', 'defne', 0.5], [2.6, 'gul', 'defne'], [5.4, 'alkis', 1], [8.8, 'konus', 'abla', 0.8], [11, 'konus', 'baba', 1.1], [13, 'gul', 'abla'], [13.4, 'gul', 'defne']],
    ciz(v, t) {
      const CX = 404, CY = 122, R = 96, G = '#33261f', tv = v.kare([[1, 0], [1.6, 1], [4.1, 1], [4.6, 0]]), gu = v.kare([[4.7, 0], [5.2, 1], [7.4, 1], [7.9, 0]]), de = v.kare([[8, 0], [8.6, 1]]), z = v.kare([[0.8, 1], [2, 1.1], [8, 1.1], [9, 1.22], [12.6, 1.22], [14, 1.12]]);
      v.kamera(v.karis(320, 336, v.ara(0.8, 2)), 176, z, () => {
        v.oda({ duvar: '#d8c7a8', zemin: '#8f6a4c', pencere: false, y: 256 }); v.kutu(560, 90, 60, 80, '#8a6a48', 3); v.kutu(566, 96, 48, 68, '#a8c0b8'); v.kutu(20, 150, 84, 106, '#7d5a40', 4); v.kutu(26, 158, 72, 42, '#6d4c36', 3); v.kutu(26, 206, 72, 42, '#6d4c36', 3); v.kutu(84, 176, 5, 8, '#d9b878'); v.kutu(84, 224, 5, 8, '#d9b878'); v.elips(330, 326, 270, 30, '#7a5566'); v.elips(330, 325, 250, 24, '#8d6677');
        const c = v.c, el = [], ele = (x, y) => [x, y];
        const zip = v.kare([[2, 0], [2.3, 1], [2.6, 0], [3, 0], [3.3, 1], [3.6, 0]]), kan = v.dalga(6, 1), hx = 262, hy = 214 + v.dalga(1.6, 2);
        const sag = tv > 0 ? ele(hx + 4, hy - zip * 8) : gu > 0 ? ele(hx + 10, hy - 2 + kan * 5) : de > 0 ? ele(hx + 6 + v.dalga(3, 2), hy) : ele(hx - 10, hy + 40), sol = tv > 0 ? ele(hx - 20, hy + 22) : gu > 0 ? ele(hx - 6, hy - 2 + kan * 5) : de > 0 ? ele(hx - 8, hy + 10) : ele(hx - 24, hy + 44);
        const j = tut(v, 'baba', 188, 322, { yon: 1, yerde: 1, egil: 0.1 + de * 0.05, bakX: 1.5, bakY: -1, konus: v.icinde(11, 12.6), yuz: t > 13 ? 'gul' : v.icinde(9.4, 11.8) ? 'ciddi' : 'gul', bas: t > 11 && t < 12.6 ? v.dalga(6, 0.06) : -0.06 }, sag, sol);
        // elin duruşu: tavşan kulağı parmaklar / açık kanat / karışık yumruk
        const T = '#f0c3a0', p = j.sagEl, q = j.solEl; if (tv > 0.3) { v.cizgi([p[0] + 2, p[1], p[0] + 1 + v.dalga(5, 2), p[1] - 18], T, 4.6); v.cizgi([p[0] + 6, p[1], p[0] + 11, p[1] - 16], T, 4.6); } if (gu > 0.3) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const e = s < 0 ? q : p, a = -0.5 - i * 0.26 - kan * 0.25; v.cizgi([e[0], e[1], e[0] + s * Math.cos(a) * 17, e[1] + Math.sin(a) * 17], T, 4); } if (de > 0.3) { v.cizgi([p[0], p[1], p[0] + 14, p[1] - 9], T, 4.6); v.cizgi([p[0], p[1], p[0] + 13, p[1] + 5], T, 4.6); }
        // seyirciler: duvara bakıp tahmin ediyorlar
        const dS = v.icinde(1.8, 4) || v.icinde(5.3, 7.3), sor = v.icinde(8.8, 11), gl = t > 12.7;
        kisi(v, 'abla', 546, 324, { yon: -1, yerde: 1, egil: gl ? -0.06 : 0.02, bakX: 1, bakY: gl ? 0 : -1.5, bas: sor ? 0.12 + v.dalga(2, 0.1) : gl ? v.dalga(9, 0.05) : -0.1, yuz: gl ? 'kahkaha' : sor ? 'normal' : t > 1.6 ? 'gul' : 'normal', konus: v.icinde(8.8, 9.9), sag: v.icinde(5.4, 6.8) ? [32 + v.dalga(16, 6), 2] : sor ? [30, 4 + v.ara(8.8, 9.2) * 12] : [34, -36], sol: v.icinde(5.4, 6.8) ? [32 - v.dalga(16, 6), 2] : sor ? [38, -10] : [30, -36] });
        const dz = dS ? Math.abs(v.dalga(6, 5)) : 0; kisi(v, 'defne', 454, 332 - dz, { yon: -1, b: 1.1, yerde: 1, bakX: 1, bakY: -1.5, egil: dS ? -0.05 : sor ? 0.14 : 0, bas: sor ? v.dalga(1.8, 0.32) : gl ? v.dalga(9, 0.05) : -0.12, yuz: gl ? 'kahkaha' : dS ? 'kahkaha' : sor ? 'sas' : 'normal', konus: v.icinde(1.9, 2.5), sag: v.icinde(1.8, 4) ? [36, 34 + v.dalga(8, 5)] : v.icinde(5.3, 7.3) ? [26, 14 + kan * 22] : sor ? [12, 12] : [32, -34], sol: v.icinde(5.3, 7.3) ? [-30, 14 + kan * 22] : [28, -34] });
        // karanlık: duvardaki ışık yuvarlağı dışında her yer
        c.save(); c.fillStyle = 'rgba(10,12,34,0.47)'; c.beginPath(); c.rect(-60, -60, 760, 480); c.arc(CX, CY, R, 0, PI * 2, true); c.fill(); c.restore(); v.isik(CX, CY, R * 1.7, '255,214,140', 0.4); c.save(); c.beginPath(); c.arc(CX, CY, R, 0, PI * 2); c.clip(); v.kutu(CX - R, CY - R, R * 2, R * 2, 'rgba(255,232,170,0.62)');
        const kol = (x, y) => v.cizgi([CX - 120, CY + 96, x, y], G, 30);
        if (tv > 0) v.grup(CX - 6, CY + 24 + (1 - tv) * 130 - zip * 16, {}, () => { v.cizgi([-110, 96, -22, 26], G, 34); v.elips(-12, 14, 34, 27, G, 0.3); v.elips(20, -2, 25, 20, G, 0.15); v.elips(41, 3, 8, 6, G); v.grup(8, -14, { aci: -0.22 + v.dalga(5, 0.14) }, () => v.elips(0, -26, 8.5, 32, G)); v.grup(18, -14, { aci: 0.3 + v.dalga(5, 0.1, 1) }, () => v.elips(0, -24, 8, 29, G)); v.daire(26, -6, 3.2, '#efd79a'); v.cizgi([10, 24, 28, 32 + zip * 3], G, 11); });
        if (gu > 0) v.grup(CX + v.karis(-70, 0, gu) + v.dalga(1.5, 12), CY + 14 + (1 - gu) * 130 - kan * 7, {}, () => { v.cizgi([-120, 116, -8, 26], G, 26); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -0.16 - i * 0.27 - kan * 0.34, L = 76 - i * 7; v.cizgi([s * 4, 6, s * Math.cos(a) * L * 0.55, 6 + Math.sin(a) * L * 0.62, s * Math.cos(a) * L, 6 + Math.sin(a + 0.18) * L], G, 15); } v.elips(0, 14, 15, 24, G); v.elips(0, -16, 11, 12, G); v.sekil([-3, -26, 9, -24, 18, -15, 6, -12], G); });
        if (de > 0) { const yr = v.dalga(3, 1), as = v.kare([[11, 0], [11.4, 1]]); v.grup(CX - 4 + v.kare([[11.6, 0], [13.4, 18], [15.6, 40]]), CY + 22 + (1 - de) * 130 + Math.abs(yr) * 3, { aci: yr * 0.03 }, () => { v.cizgi([-120, 86, -34, 24], G, 34); v.elips(-8, 12, 46, 20, G, -0.05); v.elips(-24, 2 - as * 9, 15, 13 + as * 4, G); v.daire(8, 2 - as * 11, 9 + as * 6, G); v.cizgi([30, 8, 44 + as * 3, 2 - as * 16, 45 + as * 2, -10 - as * 20], G, 17 - as * 2); v.elips(50 + as * 4, -13 - as * 23 + yr * 2, 13 + as * 3, 11 - as * 2, G, 0.2); v.cizgi([52, -18 - as * 14, 66 + as * 4, -27 + as * 3 + Math.abs(yr) * 4], G, 7); if (as < 1) v.cizgi([46, -14 - as * 10, 40 + as * 6, -36 + as * 4], G, 7); v.cizgi([-24, 24, -24 + yr * 7, 56], G, 12); v.cizgi([18, 24, 18 - yr * 7, 54], G, 12); v.cizgi([-2, 26, -1 + yr * 3, 44], G, 10); }); }
        c.restore();
        // fener: alçak taburede, ışığı elin üstünden duvara gider
        v.golge(236, 330, 26); v.kutu(214, 292, 46, 8, '#a8764a', 3); v.kutu(219, 300, 6, 28, '#8a5e3a'); v.kutu(249, 300, 6, 28, '#8a5e3a'); c.save(); c.globalAlpha = 0.2; const ge = c.createLinearGradient(246, 276, CX, CY); ge.addColorStop(0, 'rgba(255,230,160,1)'); ge.addColorStop(1, 'rgba(255,230,160,0.15)'); c.fillStyle = ge; c.beginPath(); c.moveTo(240, 272); c.lineTo(CX - 74, CY - 62); c.lineTo(CX + 58, CY + 77); c.lineTo(250, 284); c.fill(); c.restore();
        v.grup(236, 285, { aci: -0.76 }, () => { v.kutu(-20, -6, 28, 12, '#d8483a', 4); v.sekil([6, -6, 16, -10, 16, 10, 6, 6], '#b83a30'); v.elips(16, 0, 3.5, 10, '#fff2c4'); v.kutu(-10, -8, 8, 3, '#f4efe4', 1); }); v.isik(250, 272, 70, '255,222,150', 0.5);
      });
      v.soz(1.9, 3.2, 'Tavşan!'); v.soz(8.8, 10.5, 'Bu ne ki şimdi?'); v.soz(11, 12.9, 'Deve ya, görmüyor musunuz?'); v.karart(1 - v.ara(0, 0.5));
    },
  });

}());
