/* Masaüstü Kaosu – VİDEO SAHNELERİ 5 (araçların anlatımı: js/video/motor.js) */
(function () {
  'use strict';
  const V = window.Oyun.Video, PI = Math.PI;

  /* ---------- ORTAK YARDIMCILAR ---------- */
  /* Yaklaşan kamera; içindeki kişilerin el yerleri de aynı uzayda döner */
  const yakin = (v, mx, my, z, f) => v.kamera(mx, my, z, () => { const e = v._taban; v._taban = v.c.getTransform().inverse(); f(); v._taban = e; });
  /* Kişinin eli (hx,hy) noktasına değsin: o.sag / o.sol değeri (yan: 1 sağ, -1 sol) */
  const uzan = (v, kim, x, y, o, hx, hy, yan) => {
    const s = ((o.kiy && o.kiy.boy) || v.KIM[kim].boy) * (o.b || 1), yon = o.yon === undefined ? 1 : o.yon, m = yon || 1, e = o.egil || 0, q = yan || 1, px = q * (yon === 0 ? 21 : 2);
    const k = o.yerde ? 13 : o.comel ? 40 : o.otur ? (o.otur === true ? 46 : o.otur) : 88;
    return [(hx - x) / (m * s) - (px * Math.cos(e) + 51 * Math.sin(e)), -(hy - y) / s - k - 51 * Math.cos(e) + px * Math.sin(e)];
  };
  const karisik = (a, b, p) => { const n = parseInt(a.slice(1), 16), m = parseInt(b.slice(1), 16), f = (k) => Math.round(((n >> k) & 255) + (((m >> k) & 255) - ((n >> k) & 255)) * p); return 'rgb(' + f(16) + ',' + f(8) + ',' + f(0) + ')'; };
  /* Suya düşünce sıçrayan damlalar */
  const sicrat = (v, x, y, basla, b, n) => {
    const g = v.t - basla; if (g < 0 || g > 1.8) return;
    const h = Math.sin(Math.min(1, g / 1.1) * PI);
    for (let i = 0; i < 5; i++) { const q = (i - 2) * 15 * b; v.egri([x + q - 9 * b, y, x + q * 1.25 - 3 * b, y - h * (34 - Math.abs(i - 2) * 9) * b, x + q * 1.6, y - h * (46 - Math.abs(i - 2) * 11) * b, x + q * 1.2 + 4 * b, y - h * 20 * b, x + q + 9 * b, y], 'rgba(235,248,253,0.85)', 0, true); }
    for (let i = 0; i < 12; i++) v.daire(x + (i - 5.5) * 7 * b * (0.8 + g * 0.4), y - v.rs(i + 80) * 6 * b, (5 + v.rs(i + 40) * 5) * b * Math.max(0, 1 - g / 1.6), 'rgba(240,250,255,0.8)');
    for (let i = 0; i < 9 * b; i++) { const q = (i / (9 * b) - 0.5) * 2; v.daire(x + q * 40 * b, y - h * (46 - Math.abs(q) * 22) * b * (0.75 + v.rs(i + 90) * 0.5), (2 + v.rs(i + 44) * 3.4) * Math.sqrt(b), 'rgba(238,249,254,0.85)'); }
    for (let i = 0; i < (n || 18); i++) { const px = x + (v.rs(i) - 0.5) * 190 * b * g, py = y - (90 + v.rs(i + 30) * 130) * Math.pow(b, 0.75) * g + 170 * g * g; if (py < y) v.daire(px, py, (1.6 + v.rs(i + 60) * 2.6) * Math.sqrt(b), 'rgba(240,250,255,0.9)'); }
    v.elips(x, y + 2, (30 + g * 40) * b, (5 + g * 4) * b, 'rgba(240,250,255,' + 0.6 * Math.max(0, 1 - g / 1.8) + ')');
  };

  /* ================= DALIŞ ================= */
  V.film('dalış', {
    sn: 13.5, kapak: 7.45, salla: 1.3, ortam: 'deniz',
    ses: [[2.2, 'hisirti'], [3.35, 'su'], [5.2, 'adim'], [5.6, 'adim'], [6, 'adim'], [6.5, 'bagir', 'ben'], [7.9, 'su'], [8.1, 'su'], [8.8, 'konus', 'baba', 1], [10.4, 'gul', 'ben']],
    ciz(v, t) {
      const sars = v.icinde(8, 9.4) ? Math.sin(t * 15) * (9.4 - t) * 7 : 0;
      const zipla = (kim, H, p, x1, y1, x2, y2, tepe, a, o) => { const cx = v.karis(x1, x2, p), cy = v.karis(y1, y2, p) - Math.sin(p * PI) * tepe; v.kisi(kim, cx - H * Math.sin(a), cy + H * Math.cos(a), Object.assign({ don: a }, o)); };
      yakin(v, 320 + sars, 180 + sars * 0.6, 1.03 + Math.abs(sars) * 0.004, () => {
        v.gok('#55aeea', '#e2f4fb', 170); v.bulut(110 + t * 2, 54, 1); v.bulut(500 + t, 36, 0.8); v.tepe(174, 46, '#7fb08a', 3); v.deniz(170, '#55b4d2', '#1b7299');
        for (let i = 0; i < 4; i++) v.kutu(8 + i * 98, 240, 14, 80, '#6d4f38');
        v.kutu(-60, 232, 402, 15, '#b08558', 2); for (let i = 0; i < 11; i++) v.cizgi([-50 + i * 38, 233, -50 + i * 38, 246], '#80603f', 1.6);
        const may = { ust: '#d8406a', alt: '#d8406a', ayakkabi: '#f0c3a0' }, sort = { ust: '#ecbd98', alt: '#e8792f', ayakkabi: '#ecbd98' };
        const kol = v.ara(0.9, 1.7), ege = v.kare([[1.7, 0], [2.1, 0.55], [2.4, 0.2]]), d = v.sinir((t - 2.35) / 1, 0, 1), kb = v.sinir((t - 7) / 0.9, 0, 1);
        const kaldir = [v.karis(4, 12, kol), v.karis(-57, 60, kol)];
        if (d === 0) v.kisi('abla', 306, 232, { yon: 1, egil: ege, sag: kaldir, sol: kaldir, kiy: may, yuz: 'gul' });
        else if (d < 1) zipla('abla', 82, d, 318, 150, 492, 330, 78, v.karis(0.3, 2.75, Math.pow(d, 0.85)), { sag: [8, 61], sol: [4, 61], ayS: [3, 0], ayA: [-2, 0], kiy: may });
        if (t > 5 && kb === 0) v.kisi('ben', v.karis(-60, 322, (t - 5) / 2), 232, { yuru: t * 12, kos: true, kiy: sort, yuz: 'kahkaha' });
        else if (kb > 0 && kb < 1) zipla('ben', 60, kb, 326, 168, 440, 320, 92, v.karis(0, 0.5, kb), { comel: 1, ayS: [22, 14], ayA: [14, 10], sag: [30, -52], sol: [32, -46], egil: 0.3, kiy: sort, yuz: 'kahkaha' });
        if (t > 4.7) v.kisi('abla', 560, 414 + v.dalga(2, 2.5) + (1 - v.ara(4.7, 5.2)) * 70, { yon: -1, kiy: may, yuz: t > 7.7 && t < 9.4 ? 'sas' : t > 9.4 ? 'kahkaha' : 'gul', sag: v.icinde(5.4, 6.8) ? [20, 52 + v.dalga(8, 5)] : t > 7.6 && t < 8.8 ? [22, 24] : [34, -6 + v.dalga(3, 4)] });
        if (t > 9.3) v.kisi('ben', 420, 392 + v.dalga(2.2, 2.5, 1) + (1 - v.ara(9.3, 9.9)) * 70, { yon: 0, kiy: sort, yuz: 'kahkaha', konus: t > 10.6 && t < 11.6, sag: [30, 46 + v.dalga(7, 6)], sol: [-34, 4] });
        // öndeki su, suya giren her şeyi örter
        v.c.fillStyle = v.gecis(170, 360, '#55b4d2', '#1b7299'); v.c.fillRect(-80, 282, 800, 160); for (let i = 0; i < 12; i++) { const q = 290 + v.rs(i + 5) * 66, x = (v.rs(i + 70) * 760 + t * 12) % 760 - 60; v.cizgi([x, q, x + 20, q - 2.5, x + 42, q], 'rgba(255,255,255,0.4)', 2); }
        if (t > 4.8) v.elips(560, 285, 40, 4, 'rgba(255,255,255,0.4)'); if (t > 9.5) v.elips(420, 285, 38, 4, 'rgba(255,255,255,0.4)');
        sicrat(v, 480, 284, 3.3, 0.75, 14); sicrat(v, 440, 284, 7.85, 2.6, 60);
      });
      const su = (t - 8.05) / 0.75; if (su > 0 && su < 1) for (let i = 0; i < 9; i++) v.elips(60 + v.rs(i + 2) * 520, 60 + v.rs(i + 12) * 250 + su * 60, (40 + v.rs(i) * 70) * su, (30 + v.rs(i + 7) * 60) * su, 'rgba(205,234,246,' + 0.5 * (1 - su) + ')', v.rs(i) * 3);
      // babamın telefonuna gelen damlalar, sonra havluyla silinir
      const sil = v.ara(11.7, 12.9) * 900 - 160;
      if (t > 8.15) for (let i = 0; i < 24; i++) { const x = v.rs(i + 3) * 640, y = v.rs(i + 33) * 330 + Math.max(0, t - 8.6) * (4 + v.rs(i + 9) * 9), r = (7 + v.rs(i + 21) * 17) * Math.min(1, (t - 8.15) * 5 - v.rs(i) * 0.8); if (r > 0 && (t < 11.7 || x > sil)) { v.elips(x, y, r, r * 1.14, 'rgba(190,226,242,0.62)'); v.elips(x - r * 0.3, y - r * 0.4, r * 0.3, r * 0.22, 'rgba(255,255,255,0.9)', -0.5); v.elips(x + r * 0.15, y + r * 0.5, r * 0.5, r * 0.26, 'rgba(60,130,165,0.35)'); } }
      if (t > 11.7 && t < 12.9) { v.egri([sil - 260, -60, sil - 20, -60, sil + 30, 90, sil - 6, 210, sil + 34, 330, sil, 420, sil - 260, 420], '#f3e3c4', 0, true); for (let i = 0; i < 4; i++) v.egri([sil - 210 + i * 52, -60, sil - 190 + i * 52, 120, sil - 215 + i * 52, 250, sil - 200 + i * 52, 420], '#d9694f', 12); }
      v.soz(8.7, 10.2, 'Telefon! Telefon ıslandı!'); v.soz(10.5, 11.8, 'Baba, çektin mi?');
    },
  });

  /* ================= SİRK ================= */
  const palyaco = (on) => (c) => { const V2 = V._v, d = on ? 0 : 7; for (const q of [-1, 1]) V2.daire(d + q * 13, 7, 4.5, 'rgba(226,70,60,0.75)'); V2.daire(d + (on ? 0 : 5), 4, 6, '#e23b32'); V2.elips(0, -23, 17, 4, '#2f6fae'); V2.kutu(-11, -42, 22, 19, '#2f6fae', 3); V2.kutu(-11, -29, 22, 5, '#f2b632'); };
  /* Önde oturan seyirciler (arkadan) */
  const seyirci = (v, x, y, sac, ust, i) => { const s = Math.sin(v.t * 1.7 + i * 2) * 1.5; v.egri([x - 34, y + 70, x - 32, y + 26, x, y + 14, x + 32, y + 26, x + 34, y + 70], ust, 0, true); v.daire(x + s, y, 21, sac); v.daire(x - 20 + s, y + 4, 4, '#e6b590'); v.daire(x + 20 + s, y + 4, 4, '#e6b590'); };
  V.film('sirk gösterisi', {
    sn: 16, kapak: 8.2, ortam: 'kalabalik',
    ses: [[0.8, 'islik'], [2.7, 'konus', 'komsu', 0.6], [3.4, 'gul', 'ela'], [6.4, 'alkis', 0.8], [7.4, 'pop'], [8, 'pop'], [9.5, 'islik'], [10.9, 'alkis', 1.5], [13.4, 'gul', 'defne'], [14, 'konus', 'baba', 0.8]],
    ciz(v, t) {
      V._v = v; const renk = ['#3f8fd0', '#e2483a', '#f2b632'];
      if (t < 12.8) {
        v.gok('#4d5fa8', '#f4c39a', 230); for (let i = 0; i < 7; i++) { const x = -40 + i * 108, h = 70 + v.rs(i + 2) * 50; v.kutu(x, 236 - h, 92, h, ['#8d7f96', '#7a7390', '#9a8791'][i % 3]); for (let k = 0; k < 6; k++) v.kutu(x + 12 + (k % 3) * 25, 246 - h + (k > 2 ? 28 : 0), 12, 15, v.rs(i * 7 + k) > 0.45 ? '#ffe09a' : '#5f5a78'); }
        for (let i = 0; i < 10; i++) { v.sekil([320, 26, 100 + i * 44, 110, 144 + i * 44, 110], i % 2 ? '#f6ead6' : '#d2443c'); v.kutu(100 + i * 44, 110, 44.6, 128, i % 2 ? '#efe0c8' : '#bf3a34'); v.sekil([100 + i * 44, 108, 144 + i * 44, 108, 122 + i * 44, 126], i % 2 ? '#d2443c' : '#f6ead6'); }
        v.sekil([320, 26, 320, 4, 346, 11, 320, 18], '#f2b632'); v.kutu(-60, 236, 760, 190, '#b9a48e'); v.elips(300, 300, 270, 46, '#c9503f'); v.elips(300, 296, 258, 40, '#e6cf9f');
        const git = v.ara(4.3, 5.7), bx = v.karis(540, 372, git), sahnede = t > 5.7, verdi = v.ara(6, 6.6), oyna = t > 6.9 && t < 9.4;
        const yer = (i) => 88 - 44 * Math.abs(Math.sin(PI * (t * 0.85 + i / 3))), alcak = (i) => 1 - Math.abs(Math.sin(PI * (t * 0.85 + i / 3)));
        const bagla = v.ara(6.6, 7.1), yakala = v.ara(10.3, 10.7);
        // sıra ve babam
        v.kutu(500, 268, 84, 9, '#8a5f3c', 3); v.kutu(508, 276, 8, 38, '#6d4a2e'); v.kutu(568, 276, 8, 38, '#6d4a2e');
        const px = v.kare([[0.4, 150], [1.8, 240], [5.8, 250], [6.4, 268], [6.9, 268], [7.6, 170]]), pyur = v.icinde(0.4, 1.8) || v.icinde(5.8, 6.3) || v.icinde(6.95, 7.5);
        const po = { yon: t > 6.9 && t < 7.6 ? -1 : 1, yuru: pyur ? t * 8 : undefined, kiy: { sac: '#e0622c', sacT: 'kivircik', ust: '#f2c53a', alt: '#4a8f5a', ayakkabi: '#c9362e' }, yuz: t > 2.6 ? 'kahkaha' : 'gul', kafaUstu: palyaco(false) };
        po.sag = t < 2.5 ? [40, v.kare([[1.8, -20], [2.5, 6]])] : t < 4 ? [58, -8 + v.dalga(9, 3)] : t < 5.8 ? [40, -4 + v.dalga(6, 10)] : t < 6.8 ? [58, 8] : t > 10.7 ? [30 + Math.abs(v.dalga(9, 14)), 4] : t > 7.6 ? [30, 48 + v.dalga(5, 10)] : [20, -30];
        po.sol = verdi < 1 ? [v.karis(-26, 56, v.ara(5.8, 6.4)), v.karis(-8, 4, verdi)] : t > 10.7 ? [30, 0] : [10, -40];
        const pj = v.kisi('komsu', px, 312, po), bo = { yon: 0 };
        let bj;
        if (git === 0) bj = v.kisi('baba', 540, 314, { yon: -1, otur: 44, yuz: t > 2.8 ? 'sas' : 'gul', sag: t > 3.2 && t < 4.2 ? [12, -18 + v.dalga(9, 3)] : [24, -44], sol: [26, -44] });
        else if (!sahnede) bj = v.kisi('baba', bx, 316, { yon: -1, yuru: t * 8, yuz: 'gul' });
        else {
          bo.yuz = t > 9.4 && t < 10.7 ? 'sas' : t > 10.7 ? 'gul' : oyna ? 'kahkaha' : 'gul'; const hop = v.icinde(9.5, 10.4) ? Math.abs(Math.sin((t - 9.5) * PI / 0.45)) * 14 : 0;
          bo.sol = t < 6.9 ? [-34, 10] : oyna ? [-24, 30 + alcak(0) * 32] : t < 10.4 ? [-26, 56] : [-10, 6]; bo.sag = oyna ? [24, 30 + alcak(2) * 32] : t < 6.9 ? [14, -40] : t < 10.4 ? [8, 60] : [v.karis(8, 16, yakala), v.karis(60, 16, yakala)];
          v.golge(bx, 316, 34); bj = v.kisi('baba', bx, 316 - hop, bo);
        }
        const el = [v.karis(pj.solEl[0], bj.solEl[0], verdi), v.karis(pj.solEl[1], bj.solEl[1], verdi)];
        for (const i of [0, 2, 1]) {
          let x = el[0] + (i - 1) * 25 + v.dalga(1.6, 3, i), y = el[1] - (i === 1 ? 96 : 78), ip = el;
          if (bagla > 0) { const k = [9.4, 99, 9.9][i], g = Math.max(0, t - k); x = v.karis(x, bx + (i - 1) * 47, bagla) + (i - 1) * g * 60 + v.dalga(3, 4 * Math.min(1, g), i); y = v.karis(y, yer(i) - (i === 1 ? 12 : 0), bagla) - g * g * 110 - g * 14; ip = null; }
          if (i === 1 && t > 9.4) { x = v.karis(x, bx + 6, v.ara(9.4, 10)); y = v.karis(yer(1) - 12, 52, v.ara(9.4, 10)); if (yakala > 0) { x = v.karis(x, bj.sagEl[0] + 6, yakala) + v.dalga(1.6, 2); ip = bj.sagEl; y = v.karis(y, bj.sagEl[1] - 92, yakala); } }
          v.balon(x, y, 0.85, renk[i], ip ? ip[0] : x + v.dalga(3, 4, i), ip ? ip[1] : y + 58);
        }
        if (verdi < 1) v.daire(pj.solEl[0], pj.solEl[1], 7, '#eabf9d');
        ['#3a2a20', '#dcdcd8', '#7a4a25', '#241a1a', '#5b3a24', '#33251d'].forEach((r, i) => seyirci(v, 36 + i * 114, 338 + (i % 2) * 6, r, ['#4a7ab5', '#b5647a', '#5f9a4a', '#8a5aa8', '#e0703a', '#3aa0a0'][i], i));
        v.soz(2.7, 4.2, 'Evet, siz! Bıyıklı bey!'); v.soz(6.7, 8.6, 'Üçü de havada kalacak.'); v.karart(v.ara(12.4, 12.8));
      } else {
        v.oda({ duvar: '#e4d3bd', pencere: 60, gece: true, perde: '#6d8fa8' }); v.koltuk(400, 300, 230, '#7a8f6a');
        const j = v.kisi('baba', 400, 312, { yon: 0, otur: 48, yuz: 'gul', konus: t > 14 && t < 14.9, sag: [16, -8], sol: [-14, -44], bas: v.dalga(1.5, 0.05) });
        const hop = Math.max(0, Math.sin(t * 5)) * 16; v.golge(270, 322, 24); v.kisi('defne', 270, 322 - hop, { yon: 1, sag: [26, 56], sol: [18, 58], yuz: 'kahkaha', bas: -0.3 });
        v.balon(j.sagEl[0] - 30 + v.dalga(1.4, 7), 58 + v.dalga(2, 2), 1, renk[1], j.sagEl[0], j.sagEl[1]); v.daire(j.sagEl[0], j.sagEl[1], 7.5, '#e8b790');
        v.soz(13.9, 15.6, 'Bunu kaçırmadım işte.'); v.karart(1 - v.ara(12.8, 13.2));
      }
    },
  });

  /* ================= LABORATUVAR ================= */
  const bardak = (v, x, y, renk, dol, ust, p) => { // p: üstten inen ikinci renk
    const h = 52, w = 21, s = h * dol, c = v.c; c.save(); c.beginPath(); c.roundRect(x - w, y - h, w * 2, h, 4); c.clip();
    v.kutu(x - w, y - s, w * 2, s, renk); if (p > 0) { v.kutu(x - w, y - s, w * 2, s * Math.min(1, p * 1.15), ust); for (let i = 0; i < 5; i++) v.elips(x + Math.sin(v.t * 3 + i * 2) * 12, y - s + s * Math.min(1, p * 1.15), 9, 9 * (1 - p) + 1, ust); }
    v.elips(x, y - s, w, 3.5, 'rgba(255,255,255,0.35)'); c.restore();
    v.cizgi([x - w, y - h - 4, x - w, y - 2, x + w, y - 2, x + w, y - h - 4], 'rgba(255,255,255,0.85)', 2.6); v.kutu(x - w + 5, y - h + 4, 4, h - 14, 'rgba(255,255,255,0.35)', 2);
  };
  V.film('laboratuvar', {
    sn: 14, kapak: 10.4, ortam: 'oda',
    ses: [[0.8, 'konus', 'berke', 0.8], [2.6, 'su'], [3.4, 'su'], [4.7, 'pop'], [6.3, 'hisirti'], [7, 'su'], [8.2, 'pop'], [9.8, 'gul', 'ela'], [10.8, 'konus', 'ela', 0.9]],
    ciz(v, t) {
      const mor = '#6b3f96', pembe = '#ec5a9c', yesil = '#28a89c', z = v.kare([[1.4, 1], [2.3, 1.75], [8.8, 1.75], [9.7, 1.08]]), mx = v.kare([[1.4, 320], [2.3, 232], [4.9, 232], [5.7, 292], [8.8, 292], [9.7, 330]]), my = v.kare([[1.4, 180], [2.3, 222], [8.8, 222], [9.7, 190]]);
      const p1 = v.ara(2.7, 4.3), p2 = v.ara(6.5, 7.9), kop = v.kare([[6.6, 0], [7.8, 1], [10.5, 0.45]]), leke1 = t > 5.1, leke2 = t > 8.55;
      yakin(v, mx, my, z, () => {
        v.oda({ duvar: '#d5e4e2', zemin: '#a9a79a', pencere: 480, perde: '#6fa59a' });
        v.kutu(20, 128, 170, 8, '#8c6a4a'); for (let i = 0; i < 5; i++) { v.kutu(30 + i * 32, 96, 22, 32, ['#d9b04a', '#7fb0c9', '#b86a5a', '#8fb56a', '#a58ac0'][i], 4); v.kutu(33 + i * 32, 90, 16, 7, '#6a5a4a', 2); }
        const sik = v.icinde(2.4, 4.2) ? Math.abs(v.dalga(5, 1)) : 0;
        const bo = { yon: 0, kiy: { onluk: '#f7f6f1' }, yuz: t < 4.8 ? 'gul' : t < 5.3 ? 'sas' : t < 7.4 ? 'gul' : t < 9 ? 'sas' : t < 10.8 ? 'sas' : 'gul', bakY: t > 9 && t < 11 ? 2 : 1, bas: t > 9 && t < 11 ? 0.12 : 0, konus: t > 0.8 && t < 1.7 };
        const lim = t < 5.1 ? [v.kare([[0.6, 216], [1.6, 222], [2.3, 207]]), v.kare([[0.6, 236], [1, 176], [1.6, 176], [2.3, 192]])] : [v.kare([[5.1, 207], [5.6, 241]]), v.kare([[5.1, 192], [5.6, 252]])];
        const kas = [v.kare([[5.2, 288], [6, 304], [8.6, 304], [9.2, 286]]), v.kare([[5.2, 254], [6, 190], [8.6, 190], [9.2, 252]])], dok = v.ara(6.1, 6.5) * (1 - v.ara(7.2, 7.5));
        bo.sol = t > 9.4 ? uzan(v, 'berke', 252, 322, bo, 238, 246, -1) : uzan(v, 'berke', 252, 322, bo, lim[0], lim[1], -1); bo.sag = t > 9.4 ? uzan(v, 'berke', 252, 322, bo, 276, 238, 1) : uzan(v, 'berke', 252, 322, bo, kas[0] - 14, kas[1], 1);
        bo.on = (c) => { const L = (x, y, r, renk) => { v.elips(x, y, r, r * 0.85, renk); v.daire(x + r * 1.3, y + r * 0.7, r * 0.3, renk); v.daire(x - r, y - r * 0.9, r * 0.25, renk); v.cizgi([x, y, x + 1, y + r * 1.7], renk, r * 0.45); }; if (leke1) { L(-9, -112, 7, pembe); L(5, -92, 4, pembe); } if (leke2) { L(10, -114, 6, yesil); L(-4, -84, 5, yesil); } };
        const bj = v.kisi('berke', 252, 322, bo);
        const yaz = t > 4.4 && t < 6 || t > 7.6 && t < 10.6 || t > 11.6, ej = v.kisi('ela', 440, 322, { yon: 0, kiy: { onluk: '#f7f6f1' }, sol: [-4, -30], sag: [yaz ? -8 + v.dalga(9, 5) : -2, -20 + (yaz ? v.dalga(13, 2) : 8)], yuz: t > 9.6 ? 'gul' : 'normal', bakY: yaz ? 2 : 0, bakX: yaz ? 0 : -2, konus: t > 10.7 && t < 11.7, bas: yaz ? 0.06 : -0.05 });
        const dx = ej.solEl[0] + 10, dy = ej.solEl[1]; v.grup(dx, dy, { aci: -0.12 }, () => { v.kutu(-26, -16, 52, 34, '#c9583f', 3); v.kutu(-23, -14, 46, 30, '#fffdf4', 2); for (let i = 0; i < 4; i++) v.cizgi([-18, -8 + i * 7, -18 + 34 * v.sinir(t / 3 - i * 0.8, 0.05, 1), -8 + i * 7], ['#8a6ab0', pembe, yesil, '#777'][i], 2); });
        v.cizgi([ej.sagEl[0] - 7, ej.sagEl[1] + 10, ej.sagEl[0] + 6, ej.sagEl[1] - 13], '#e8b03a', 4); v.daire(ej.sagEl[0], ej.sagEl[1], 5.6, '#dba57e'); v.daire(ej.solEl[0] - 14, ej.solEl[1] + 3, 5, '#dba57e');
        // masa ve üstündekiler
        v.kutu(-80, 268, 800, 13, '#c9a274'); v.kutu(-80, 281, 800, 140, '#9b7650'); for (let i = 0; i < 6; i++) v.kutu(-50 + i * 130, 292, 116, 90, '#8b6844', 4);
        v.kutu(96, 206, 52, 62, 'rgba(220,235,240,0.7)', 7); v.kutu(100, 228, 44, 38, mor, 5); v.egri([148, 218, 166, 222, 164, 246, 148, 250], 'rgba(220,235,240,0.9)', 5);
        v.elips(350, 262, 20, 6, '#eef0ee'); v.elips(350, 258, 14, 6, '#ffffff'); v.elips(172, 262, 9, 6, '#f3d83c');
        bardak(v, 207, 268, mor, 0.72, pembe, p1); bardak(v, 304, 268, mor, 0.72, yesil, p2); bardak(v, 390, 268, mor, 0.72);
        if (kop > 0) { for (let i = 0; i < 16; i++) v.daire(304 + (v.rs(i) - 0.5) * 36, 230 - v.rs(i + 9) * 17 * kop + v.dalga(3, 1.2, i), (3.5 + v.rs(i + 4) * 4) * Math.min(1, kop * 1.4), i % 3 ? '#c9efe8' : '#a5ded6'); if (kop > 0.5) v.egri([325, 220, 329, 232, 328, 238 + 26 * v.ara(7.4, 8.6)], '#a5ded6', 6); }
        if (t < 9.4) { v.grup(bj.solEl[0] - 2, bj.solEl[1] + 7, { by: 1 - sik * 0.25 }, () => { v.elips(0, 0, 13, 9, '#f3d83c'); v.elips(0, 5, 10, 3.4, '#fbf0a4'); }); v.daire(bj.solEl[0] + 3, bj.solEl[1] - 1, 5.6, '#e6b18a'); }
        if (v.icinde(2.6, 4.3)) for (let i = 0; i < 3; i++) { const p = (t * 1.9 + i / 3) % 1; v.elips(206 + i, 208 + p * 22, 2.2, 3.4, '#f0dc5a'); }
        if (t < 9.4) { v.grup(bj.sagEl[0], bj.sagEl[1], { aci: 0.1 + dok * 0.7 }, () => { v.cizgi([-6, 0, 16, 0], '#b8bcc2', 4); v.elips(21, 0, 8, 4.5, '#cfd3d8'); if (t > 5.4 && t < 7) v.elips(21, -3, 6.5, 4 * (1 - v.ara(6.3, 7)), '#fff'); }); v.daire(bj.sagEl[0], bj.sagEl[1], 5.6, '#e6b18a'); }
        if (v.icinde(6.3, 7.2)) for (let i = 0; i < 12; i++) { const p = (t * 1.7 + v.rs(i)) % 1; v.daire(304 + (v.rs(i + 7) - 0.5) * 14, 204 + p * 26, 1.7, '#fff'); }
        const fir = (a, x1, renk) => { const p = (t - a) / 0.42; if (p > 0 && p < 1) for (let i = 0; i < 7; i++) v.daire(v.karis(x1, 246 + v.rs(i) * 18, p), v.karis(222, 232 + v.rs(i + 5) * 18, p) - Math.sin(p * PI) * (18 + v.rs(i + 2) * 14), 3, renk); };
        fir(4.7, 212, pembe); fir(8.15, 298, yesil);
      });
      v.soz(0.7, 2, 'Şimdi limon sıkıyorum.'); v.soz(6, 7.4, 'Bu da karbonat.'); v.soz(10.6, 12.6, 'Önlüğü de yazıyorum.');
    },
  });

  /* ================= KAMP ATEŞİ ================= */
  V.film('kamp ateşi', {
    sn: 15.5, kapak: 2.6, ortam: 'ates',
    ses: [[0.4, 'nota', 55, 0.5], [0.9, 'nota', 59, 0.5], [1.4, 'nota', 62, 0.6], [2, 'nota', 60, 0.5], [2.5, 'nota', 64, 0.5], [3.4, 'konus', 'berke', 0.8], [4.6, 'nota', 55, 0.6], [5.3, 'nota', 59, 0.6], [6, 'nota', 62, 0.8], [8, 'nota', 60, 0.8], [9.4, 'nota', 64, 1], [11, 'nota', 67, 1.4]],
    ciz(v, t) {
      const my = v.kare([[4.6, 188], [6.2, 254], [7.6, 254], [11, -250]]), z = v.kare([[4.6, 1.04], [6.2, 2], [7.6, 2], [9.6, 1.04]]);
      yakin(v, v.kare([[4.6, 320], [6.2, 322]]), my, z, () => {
        const c = v.c; c.fillStyle = v.gecis(-460, 244, '#060a20', '#26345f'); c.fillRect(-120, -520, 880, 800);
        for (let i = 0; i < 16; i++) v.isik(60 + i * 36, 0 - i * 27 + Math.sin(i * 1.7) * 18, 100, i % 3 ? '150,160,225' : '205,170,215', 0.13);
        for (let i = 0; i < 480; i++) { const s = v.rs(i) * 700 - 30, y = 210 - Math.pow(v.rs(i + 400), 0.8) * 690, bant = i % 3 === 0, x = bant ? 60 + (0 - y) / 27 * 36 + (v.rs(i + 20) - 0.5) * 90 : s, p = 0.5 + 0.4 * Math.sin(t * (1 + v.rs(i + 9)) + i); v.daire(x, y, 0.6 + Math.pow(v.rs(i + 700), 3) * 2.6, 'rgba(255,253,236,' + (0.35 + p * 0.6) + ')'); }
        const ky = (t - 12) / 0.9; if (ky > 0 && ky < 1) for (let i = 0; i < 10; i++) v.cizgi([470 - ky * 230 + i * 7, -340 + ky * 90 - i * 2.8, 477 - ky * 230 + i * 7, -343 + ky * 90 - i * 2.8], 'rgba(255,255,240,' + (1 - i / 10) * Math.sin(ky * PI) + ')', 3 - i * 0.24);
        for (let i = 0; i < 15; i++) v.cam(-30 + i * 50 + v.rs(i) * 20, 262, 1 + v.rs(i + 5) * 0.75, '#1a3038');
        c.fillStyle = v.gecis(230, 360, '#2b3b33', '#1c2822'); c.fillRect(-120, 230, 880, 214); v.cadir(560, 276, 0.95, '#a8623a');
        v.golge(150, 312, 120); v.kutu(42, 288, 206, 24, '#5f4431', 12); v.elips(246, 300, 9, 12, '#a98560'); v.kutu(400, 288, 190, 24, '#5f4431', 12); v.elips(402, 300, 9, 12, '#a98560');
        const sal = (f) => v.dalga(2.6, 0.1, f);
        const bil = v.icinde(0.4, 2.6);
        v.kisi('abla', 92, 312, { yon: 1, otur: 30, bas: sal(1), yuz: 'gul', konus: v.icinde(0.4, 1.4) || v.icinde(2.2, 3), sag: v.icinde(3, 4.6) ? [20, -34] : [30 + Math.abs(v.dalga(5.2, 12)), -14], sol: [34, -18] });
        v.kisi('kerem', 196, 312, { yon: 1, otur: 32, egil: 0.08, bas: sal(0) + 0.05, yuz: 'gul', konus: true, sol: [50, -8 + v.dalga(2, 2)], sag: [17, -32 + v.dalga(10.4, 6)], on: (c2, j) => gitar(v, j) });
        v.kisi('ela', 442, 312, { yon: -1, otur: 32, bas: sal(2), yuz: 'gul', konus: true, sag: [28 + Math.abs(v.dalga(5.2, 12)), -12], sol: [34, -16] });
        v.kisi('berke', 524, 312, { yon: -1, otur: 32, bas: bil ? sal(3) : -0.06, yuz: bil ? 'gul' : t < 4.8 ? 'sas' : 'gul', konus: bil || v.icinde(3.3, 4.2), sag: v.icinde(2.8, 4.8) ? [18, 24] : [24, -40], sol: [26, -42] });
        c.fillStyle = v.gecis(70, 190, 'rgba(10,16,48,0)', 'rgba(10,16,48,0.24)'); c.fillRect(-120, 70, 880, 380);
        for (let i = 0; i < 9; i++) v.elips(321 + Math.cos(i * 0.7) * 48, 318 + Math.sin(i * 0.7) * 11, 11, 7, i % 2 ? '#5e5f66' : '#73747a');
        v.ates(321, 318, 1.15); v.isik(321, 270, 330, '255,140,50', 0.2 + v.dalga(7, 0.02));
      });
      v.soz(3.3, 4.9, 'Buranın sözü nasıldı?'); v.soz(11, 13.4, 'Şu yıldızlara bak.');
    },
  });
  function gitar(v, j) { v.cizgi([22, -58, 66, -88], '#5b3a24', 6); v.cizgi([62, -86, 74, -93], '#3a2417', 9); v.elips(4, -46, 17, 15, '#c98a45', -0.55); v.elips(19, -57, 13, 11.5, '#c98a45', -0.55); v.elips(13, -52, 5, 5, '#4a2d1b'); v.cizgi([2, -45, 64, -87], '#f1e6cf', 1.1); v.cizgi([-9, -66, j.sag[0], j.sag[1]], '#efc6a4', 9); v.daire(j.sag[0], j.sag[1], 7, '#efc6a4'); v.daire(j.sol[0], j.sol[1], 6.5, '#efc6a4'); }

  /* ================= UÇAN DAİRE ================= */
  const dron = (v, x, y, b, gorun) => {
    const yan = 0.55 + 0.45 * Math.sin(v.t * 6); v.isik(x, y, 95 * b, '190,225,255', 0.6 - gorun * 0.25);
    if (gorun > 0) v.grup(x, y, { b: b, op: gorun }, () => { v.cizgi([-34, -8, 34, -8], '#4a505c', 5); v.cizgi([-34, -8, -34, -15], '#4a505c', 4); v.cizgi([34, -8, 34, -15], '#4a505c', 4); for (const q of [-1, 1]) v.elips(q * 34, -16, 20 * Math.abs(Math.sin(v.t * 21 + q)) + 3, 2.4, 'rgba(210,220,235,0.7)'); v.kutu(-17, -15, 34, 16, '#eceff3', 7); v.cizgi([-14, 1, -19, 13], '#4a505c', 3); v.cizgi([14, 1, 19, 13], '#4a505c', 3); });
    v.elips(x, y, 9 * b, 6 * b, '#f4fbff'); v.daire(x - 24 * b, y - 6 * b, 3.4 * b, 'rgba(255,90,80,' + yan + ')'); v.daire(x + 24 * b, y - 6 * b, 3.4 * b, 'rgba(90,255,140,' + yan + ')');
  };
  const blok = (v, x, y, w, h, renk, n) => { v.kutu(x, y - h, w, h, renk); for (let r = 0; r * 26 + 24 < h; r++) for (let k = 0; k * 24 + 20 < w; k++) v.kutu(x + 10 + k * 24, y - h + 12 + r * 26, 11, 14, v.rs(n + r * 9 + k) > 0.66 ? '#ffd98a' : '#1a2140'); };
  V.film('uçan daire', {
    sn: 15, kapak: 3.2, salla: 1.5, ortam: 'gece',
    ses: [[0.8, 'konus', 'abla', 0.6], [3.1, 'ruzgar'], [4.4, 'konus', 'abla', 0.7], [6, 'ruzgar'], [8.4, 'vinn'], [10, 'vinn'], [11.6, 'pop'], [12.4, 'konus', 'abla', 0.9], [13.6, 'gul', 'abla']],
    ciz(v, t) {
      if (t < 9.2) {
        const lx = v.kare([[2.9, 420], [4, 540], [5.6, 540], [6.6, 400]]) + v.dalga(1.6, 2), ly = v.kare([[2.9, 92], [4, 84], [5.6, 84], [6.6, 96], [7.8, 96], [9.2, 300]]) + v.dalga(2.3, 2), z = v.kare([[1.4, 1.02], [2, 1.35], [4.6, 1.35], [5.2, 2.1], [6.8, 2.1], [7.2, 2.9], [7.9, 2.9], [8.8, 1.3]]), o = v.sinir((z - 1) / 1.4, 0, 1);
        const mx = v.sinir(v.karis(320, lx, o), 320 / z, 640 - 320 / z), myy = v.sinir(v.karis(180, ly, o), 180 / z, 360 - 180 / z);
        yakin(v, mx, myy, z, () => {
          v.gece(300, '#141b30'); v.daire(90, 60, 15, '#f3ecc9'); v.daire(97, 56, 13, '#141d42');
          blok(v, 250, 330, 110, 130, '#2a3154', 3); blok(v, 372, 330, 90, 178, '#323a62', 40); blok(v, 476, 330, 120, 118, '#2a3154', 80); blok(v, 604, 330, 90, 160, '#323a62', 120); blok(v, -40, 330, 100, 150, '#2f375c', 160); blok(v, 70, 330, 130, 104, '#262d4e', 200);
          dron(v, lx, ly, 0.62 + (z > 2 ? 0.1 : 0), 0);
          v.kutu(-60, 316, 760, 100, '#4a4f66'); v.kutu(-60, 312, 760, 7, '#686e88'); for (let i = 0; i < 20; i++) v.kutu(-50 + i * 38, 222, 4, 92, '#7a809a'); v.kutu(-60, 216, 760, 9, '#8d93ad', 3);
          v.kutu(576, 276, 44, 38, '#a5603f', 4); for (let i = 0; i < 5; i++) v.egri([598, 280, 588 + i * 6, 258, 574 + i * 12, 246 + v.dalga(1.4, 2, i)], '#3f6b4e', 5);
          const kork = t > 3, ab = { yon: 1, bas: -0.22, yuz: kork ? 'sas' : 'normal', konus: v.icinde(0.8, 1.9) || v.icinde(4.4, 5.4), kiy: { ust: '#4a5f8a' }, bakX: kork ? 1.5 : 1 };
          ab.sag = v.ara(3, 3.4) > 0 && t < 6 ? [50, v.karis(-20, 26, v.ara(3, 3.4))] : uzan(v, 'abla', 150, 330, ab, 190, 214); ab.sol = [12, v.karis(-40, 8, v.ara(0.5, 0.8))];
          v.kisi('abla', 150, 330, ab); 
        });
        v.c.fillStyle = 'rgba(10,16,48,0.14)'; v.c.fillRect(-60, -60, 760, 480);
        v.soz(0.7, 2.2, 'Bak, hiç kıpırdamıyor.'); v.soz(4.3, 6, 'Kıpırdadı. Sessiz ol, duyar.');
      } else {
        const in_ = v.ara(9.2, 11.6), dy = v.karis(20, 305, in_) + v.dalga(3, 3 * (1 - in_)), z = v.kare([[9.2, 1.5], [11.4, 1.2]]);
        yakin(v, v.kare([[9.2, 390], [11.4, 330]]), v.kare([[9.2, 150], [11.2, 206]]), z, () => {
          v.gece(280, null); v.kutu(-80, -80, 820, 380, '#39415f'); for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const yan = v.rs(r * 6 + k + 2) > 0.6; v.kutu(16 + k * 112, -20 + r * 74, 56, 46, '#5a6282', 3); v.kutu(20 + k * 112, -16 + r * 74, 48, 38, yan ? '#ffd68a' : '#1d2443'); v.kutu(42 + k * 112, -16 + r * 74, 4, 38, '#5a6282'); }
          v.kutu(270, 196, 100, 104, '#59402f', 3); v.kutu(278, 204, 40, 96, '#7a5a42'); v.kutu(322, 204, 40, 96, '#7a5a42'); v.kutu(250, 184, 140, 12, '#6a7290', 2); v.kutu(-80, 298, 820, 140, '#4f5468'); v.kutu(-80, 298, 820, 5, '#6d7288');
          v.kutu(128, 130, 7, 176, '#2c3146'); v.kutu(118, 122, 40, 10, '#2c3146', 4); v.isik(146, 142, 210, '255,214,140', 0.6); v.elips(148, 133, 14, 4, '#fff0c4'); v.elips(170, 316, 120, 14, 'rgba(255,220,150,0.2)');
          const el = v.ara(12, 12.5); v.kisi('komsu', 236, 318, { yon: el > 0 ? 0 : 1, kiy: { boy: 0.84, kafa: 1.16, sacT: 'kahkul', ust: '#d86a3c' }, bas: el > 0 ? -0.05 : v.karis(-0.25, 0.12, in_), yuz: el > 0 ? 'kahkaha' : 'gul', sol: el > 0 ? [8, -22] : [34, -18], sag: el > 0 ? [v.karis(6, 30, el), v.karis(-20, 50, el) + v.dalga(9, 6)] : [36, -22], on: (c, j) => { const kx = el > 0 ? j.sol[0] + 4 : (j.sag[0] + j.sol[0]) / 2 + 2, ky = el > 0 ? j.sol[1] : j.sag[1] - 2; v.cizgi([kx + 7, ky - 6, kx + 12, ky - 24], '#1d1f29', 2.4); v.kutu(kx - 15, ky - 8, 30, 15, '#2b2f3d', 5); v.daire(kx - 7, ky - 1, 3, '#8f97ad'); v.daire(kx + 7, ky - 1, 3, '#8f97ad'); v.daire(j.sol[0] - (el > 0 ? 7 : 5), j.sol[1] + 3, 6, '#eabf9d'); if (!el) v.daire(j.sag[0] + 6, j.sag[1] + 3, 6, '#eabf9d'); } });
          v.golge(400, 320, 34 * in_); dron(v, 400, dy, 1.05, v.ara(9.9, 11));
        });
        v.soz(12.3, 14.4, 'Komşunun oğluymuş ya.'); v.karart(1 - v.ara(9.2, 9.5));
      }
    },
  });

  /* ================= HAMSTER ================= */
  const CORAP = ['#2f8f9a', '#f4efe2', '#e2694c'];
  const corap = (v, b, o) => { // ağzı sağda, burnu solda yukarı kıvrık çizgili çorap
    const n = o.nefes || 0; v.egri([-30, -34, -34, -14, -22, -6 - n, 4, -10 - n, 30, -10], CORAP[0], 21 + n * 2); v.daire(-30, -36, 10.5, CORAP[2]);
    for (let i = 0; i < 4; i++) v.cizgi([-10 + i * 10, -19 - n * 1.6, -9 + i * 10, 0], CORAP[1], 4); v.elips(-29, -8, 8, 8, CORAP[2]); v.kutu(27, -22 - n, 12, 24 + n, CORAP[1], 4); for (let i = 0; i < 4; i++) v.cizgi([29 + i * 2.8, -20 - n, 29 + i * 2.8, 0], '#d8d0bd', 0.8);
  };
  V.film('hamster', {
    sn: 13.5, kapak: 8.4, ortam: 'oda',
    ses: [[0.9, 'konus', 'defne', 0.7], [3.3, 'hisirti'], [5.6, 'konus', 'defne', 0.6], [8.3, 'cik'], [9, 'hisirti'], [10.6, 'konus', 'ben', 0.7]],
    ciz(v, t) {
      const z = v.kare([[1.8, 1.05], [3.4, 2.15], [7.4, 2.15], [8.4, 3.7], [11, 3.7], [12.6, 3]]), mx = v.kare([[1.8, 320], [3.4, 350], [7.4, 350], [8.4, 376]]), my = v.kare([[1.8, 184], [3.4, 172], [7.4, 172], [8.4, 184]]);
      const kay = v.kare([[8.6, 0], [9, -3], [9.3, -1], [9.7, -5]]), ic = v.kare([[8.9, 0], [9.7, 3.5], [11, 3.5], [12.2, 0]]), kok = v.icinde(8.1, 8.9) || v.icinde(3.6, 4.2) || v.icinde(12.2, 13) ? v.dalga(17, 0.9) : 0, nefes = (Math.sin(t * 1.9) + 1) * 0.9;
      yakin(v, mx, my, z, () => {
        v.oda({ duvar: '#dfd6ea', pencere: 520, perde: '#e0a05a' }); v.kutu(40, 60, 74, 58, '#fff', 3); v.kutu(45, 65, 64, 48, '#bfe0c8'); v.daire(77, 92, 13, '#e8b04a');
        v.kutu(276, 210, 240, 104, '#b98652', 4); v.kutu(268, 206, 256, 9, '#cf9c66', 3); for (let i = 0; i < 2; i++) { v.kutu(286 + i * 114, 224, 106, 76, '#a87745', 4); v.daire(i ? 412 : 380, 262, 4.5, '#f0dcb8'); }
        // kafes: arka, talaş, tekerlek, su, yem kabı
        v.kutu(292, 86, 208, 118, 'rgba(255,255,255,0.35)', 8); for (let i = 0; i < 17; i++) v.cizgi([300 + i * 12, 88, 300 + i * 12, 196], 'rgba(150,155,170,0.5)', 1);
        v.c.strokeStyle = '#e2694c'; v.c.lineWidth = 4; v.c.beginPath(); v.c.arc(452, 148, 34, 0, 7); v.c.stroke(); for (let i = 0; i < 6; i++) v.cizgi([452, 148, 452 + Math.cos(i * 1.047) * 33, 148 + Math.sin(i * 1.047) * 33], 'rgba(226,105,76,0.7)', 1.8); v.cizgi([452, 148, 440, 196], '#8a8f9c', 3); v.cizgi([452, 148, 464, 196], '#8a8f9c', 3);
        v.kutu(396, 98, 15, 40, 'rgba(120,180,220,0.75)', 5); v.kutu(394, 92, 19, 9, '#3f7fae', 2); v.cizgi([403, 138, 400, 152], '#a8adb8', 3);
        for (let i = 0; i < 70; i++) { const x = 298 + v.rs(i) * 196, y = 192 + v.rs(i + 90) * 9; v.cizgi([x, y, x + 6, y + (v.rs(i + 30) - 0.5) * 5], ['#ecd3a0', '#dcbc83', '#f5e3bd'][i % 3], 2.6); } v.kutu(294, 197, 204, 7, '#e4c893');
        // çorap ve içindeki burun
        v.grup(338 + kay, 201, { b: 0.95 }, () => {
          v.elips(38, -9, 7, 10, '#3a2e34'); v.elips(40 - ic, -8, 8.5, 8.5, '#d9a467'); v.elips(44.5 - ic, -6.5 + kok * 0.3, 5.4, 4.8, '#f6e4c8'); corap(v, 1, { nefes: nefes });
          v.c.save(); v.c.beginPath(); v.c.rect(39, -30, 30, 34); v.c.clip(); v.elips(40 - ic, -8, 8.5, 8.5, '#d9a467'); v.elips(44.5 - ic, -6.5 + kok * 0.3, 5.4, 4.8, '#f6e4c8'); v.c.restore();
          v.elips(49.5 - ic, -8 + kok * 0.5, 2, 1.6, '#e07f8a'); v.cizgi([49 - ic, -6.4, 48.4 - ic, -4.4], '#b98a72', 0.7); for (const q of [-1, 0, 1]) { v.cizgi([46 - ic, -6 + q, 56 - ic, -9 + q * 3.4 + kok], 'rgba(120,90,70,0.65)', 0.5); }
          for (let i = 0; i < 14; i++) { const x = -36 + v.rs(i + 5) * 84; v.cizgi([x, 1, x + 6, -2 + v.rs(i) * 4], '#ecd3a0', 2.4); }
        });
        if (t > 9.8) for (let i = 0; i < 3; i++) { const p = (t * 0.4 + i / 3) % 1; v.yazi('z', 392 + p * 14, 184 - p * 26, 5 + p * 6, 'rgba(80,80,120,' + 0.9 * (1 - p) + ')'); }
        const yaklas = v.ara(4.4, 5.2), dx = v.karis(212, 244, v.ara(0.2, 1)), d0 = { yon: 1, yuru: v.icinde(0.15, 1) ? t * 9 : undefined, yuz: t < 1 ? 'gul' : t < 4.5 ? 'sas' : 'kahkaha', konus: v.icinde(0.9, 1.8) || v.icinde(5.6, 6.4), bakX: 1.4, egil: 0.06 };
        d0.sag = t < 1 ? undefined : uzan(v, 'defne', dx, 326, d0, v.karis(281, 278, yaklas), v.karis(214, 170, yaklas) + (t > 5.2 ? v.dalga(5, 1.5) : 0), 1);
        v.c.save(); if (z > 3) v.c.globalAlpha = 1; const j = v.kisi('defne', dx, 326, d0);
        if (yaklas > 0.02) { const h = j.sagEl; v.grup(h[0] + 1, h[1] + 4, { aci: Math.PI / 2 + v.dalga(3, 0.08), b: 0.62 }, () => v.grup(-30, 12, { bx: -1 }, () => v.grup(0, 0, {}, () => { }))); esCorap(v, h[0], h[1]); v.daire(h[0], h[1], 4.6, '#f0c3a0'); } v.c.restore();
        // ön teller
        for (let i = 0; i < 9; i++) v.cizgi([294 + i * 25.5, 84, 294 + i * 25.5, 203], 'rgba(200,205,216,0.75)', 1.3); v.kutu(288, 78, 216, 9, '#3f7fae', 4); v.kutu(288, 199, 216, 9, '#3f7fae', 3);
      });
      v.soz(0.9, 2.7, 'Çorabın burada!'); v.soz(5.5, 7.2, 'Eşi de bende.'); v.soz(10.5, 12.4, 'Kalsın, uyandırma.');
    },
  });
  function esCorap(v, x, y) { const s = v.dalga(3, 1.4); v.egri([x, y - 2, x + s, y + 16, x + s, y + 30, x + 10 + s, y + 35], CORAP[0], 11); for (let i = 0; i < 3; i++) v.cizgi([x - 4.5 + s * 0.6, y + 9 + i * 7, x + 5.5 + s * 0.6, y + 9 + i * 7], CORAP[1], 2.6); v.daire(x + 12 + s, y + 35, 5.6, CORAP[2]); v.kutu(x - 6.5, y - 5, 13, 8, CORAP[1], 2); }

  /* ================= DONDURMA ================= */
  V.film('dondurma', {
    sn: 13.5, kapak: 3.6, ortam: 'deniz',
    ses: [[0.6, 'konus', 'defne', 2.2], [3.3, 'konus', 'defne', 0.3], [4.4, 'hisirti'], [5.4, 'hisirti'], [6.4, 'hisirti'], [8.6, 'konus', 'ben', 0.4], [10.1, 'konus', 'defne', 0.7], [12.2, 'gul', 'defne']],
    ciz(v, t) {
      const z = v.kare([[0, 1.55], [3, 2.05], [7.4, 2.05], [8.6, 2.5], [11, 2.5], [12.4, 1.9]]), my = v.kare([[0, 238], [3, 254], [7.4, 254], [8.6, 246]]);
      yakin(v, v.kare([[0, 340], [3, 330]]), my, z, () => {
        v.sahil(); v.isik(470, 176, 90, '255,245,190', 0.7); v.daire(470, 168, 15, '#fff3b8');
        v.cizgi([222, 316, 210, 190], '#f3ede0', 5); for (let i = 0; i < 6; i++) v.egri([210, 178, 160 + i * 17, 186, 152 + i * 19.5, 212, 171 + i * 19.5, 212, 176 + i * 14, 186, 210, 178], i % 2 ? '#fdf6ea' : '#e2694c', 0, true);
        v.elips(430, 316, 26, 7, '#e4c98f'); v.sekil([408, 316, 414, 290, 446, 290, 452, 316], '#e9cd92'); for (let i = 0; i < 3; i++) v.kutu(414 + i * 12, 283, 8, 9, '#e9cd92'); v.cizgi([430, 284, 430, 268], '#8a6a48', 1.6); v.sekil([430, 268, 442, 272, 430, 276], '#4a9fd0');
        const mrt = v.kare([[4, 540], [6, 440]]); v.grup(mrt, 338, { bx: -1 }, () => { const f = v.icinde(4, 6) ? t * 14 : 0; v.cizgi([-2, -8, -2 + Math.sin(f) * 4, 1], '#e8a33a', 1.6); v.cizgi([3, -8, 3 - Math.sin(f) * 4, 1], '#e8a33a', 1.6); v.elips(0, -14, 15, 8, '#f7f7f5'); v.elips(-5, -15, 12, 5, '#a9b3bf', -0.1); v.daire(11, -24, 6.4, '#f7f7f5'); v.cizgi([8, -17, 11, -23], '#f7f7f5', 7); v.sekil([16, -26, 25, -23, 16, -21], '#e8a33a'); v.daire(13, -25, 1.3, '#222'); });
        const ye = v.kare([[3.9, 0], [7.2, 1]]), yiyor = v.icinde(4, 7.2), dona = v.ara(7.4, 7.9) * (1 - v.ara(11, 11.6)), b = yiyor ? Math.abs(Math.sin(t * 7.5)) : 0, gecti = t > 11.2;
        v.golge(322, 346, 26);
        v.kisi('defne', 320, 346, {
          yon: 1, kiy: { ust: '#ef7f9a', alt: '#4aa3b8' }, yuz: t < 3.2 ? 'gul' : t < 4 ? 'sas' : yiyor ? 'ciddi' : dona > 0.3 ? 'uyu' : gecti ? 'kahkaha' : 'kork', konus: v.icinde(0.5, 3) || yiyor || v.icinde(10, 10.8), bakX: t > 3.1 && t < 4 ? 2 : 0, bakY: t > 3.1 && t < 4 ? 2.5 : 0, egil: 0.03 + b * 0.09 + dona * 0.1, bas: v.icinde(0.5, 3) ? v.dalga(4, 0.07) : dona * 0.12 + b * 0.1,
          sol: [v.karis(44, 34, b), -8 + b * 8 - dona * 6], sag: dona > 0 ? [v.karis(8, 27, dona), v.karis(-40, 52, dona)] : t < 3 ? [30 + v.dalga(4, 12), 2 + v.dalga(6, 16)] : yiyor ? [16, -30] : [10, -50],
          on: (c, j) => {
            const x = j.sol[0], y = j.sol[1], m = 1 - ye * 0.8, erk = v.ara(1, 3.4), don2 = '#f59ab5', krem = '#fbeecb', ak = v.ara(1.6, 3.6);
            v.sekil([x - 9, y - 12, x + 9, y - 12, x, y + 17], '#d99a52'); v.cizgi([x - 5, y - 10, x + 3, y + 7], '#b87a38', 1); v.cizgi([x + 5, y - 10, x - 3, y + 7], '#b87a38', 1);
            v.elips(x + erk, y - 17 * (0.55 + m * 0.45), 13 * (0.6 + m * 0.4), 11 * (0.4 + m * 0.6), don2); if (m > 0.42) v.elips(x + erk * 2, y - 33 * m - 1, 11 * m, 10.5 * m, krem);
            for (let i = 0; i < 4; i++) v.egri([x - 9 + i * 6, y - 14, x - 9 + i * 6, y - 8 + erk * (3 + v.rs(i) * 9), x - 9 + i * 6, y - 7 + erk * (4 + v.rs(i) * 9)], i % 2 ? krem : don2, 4);
            v.daire(x, y, 7, '#f0c3a0'); for (const q of [-1, 1]) v.cizgi([x - 5, y + q * 3, x + 6, y + q * 3], '#e0ae8a', 1);
            if (ak > 0) { const ex = x - 20, ey = y + 21; v.egri([x - 3, y - 4, x - 4, y + 6, v.karis(x - 4, ex + 3, ak), v.karis(y + 6, ey - 2, ak)], don2, 3.6); v.egri([x + 2, y + 3, x - 4, y + 10, v.karis(x - 2, ex + 9, ak), v.karis(y + 8, ey - 4, ak)], krem, 2.6); if (ak > 0.9) for (let i = 0; i < 2; i++) { const p = (t * 0.8 + i / 2) % 1; if (t < 11 || p > 0.5) v.elips(ex + 2, ey + p * p * 88, 2.4, 3.4, don2); } }
            if (dona > 0.5) for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.52, r = 50 + v.dalga(3, 3, i), sx = 12 + Math.cos(a) * r, sy = -186 + Math.sin(a) * r; for (let k = 0; k < 3; k++) v.cizgi([sx - Math.cos(k * 1.05) * 6, sy - Math.sin(k * 1.05) * 6, sx + Math.cos(k * 1.05) * 6, sy + Math.sin(k * 1.05) * 6], 'rgba(255,255,255,0.95)', 2); }
          },
        });
      });
      v.soz(0.6, 3, 'Sonra kocaman bir dalga geldi…'); v.soz(8.5, 9.8, 'Defne?'); v.soz(9.9, 11.4, 'Dur, beynim dondu.');
    },
  });

  /* ================= YENİ VİDEO 3 (salıncak) ================= */
  V.film('yeni video 3', {
    sn: 15, kapak: 3.4, ortam: 'bahce',
    ses: [[1.1, 'gicir'], [2, 'bagir', 'defne'], [3.3, 'gicir'], [4.3, 'gul', 'defne'], [5.5, 'gicir'], [6.2, 'konus', 'baba', 0.5], [7.7, 'gicir'], [8.8, 'konus', 'defne', 0.7], [10.8, 'konus', 'baba', 1.6]],
    ciz(v, t) {
      const T = 2.2, A = v.kare([[1, 0.4], [2.1, 0.66], [3.2, 0.68], [4.3, 0.76], [5.4, 0.68], [6.5, 0.6], [7.6, 0.5], [9, 0.42], [14, 0.14]]), th = -A * Math.cos(2 * PI * (t - 1) / T), px = 410, py = 62, L = 168;
      v.bahce(); v.kutu(-60, 296, 760, 5, 'rgba(80,60,30,0.08)'); v.elips(410, 312, 130, 16, '#d3bd8c');
      v.kutu(26, 262, 130, 8, '#a8764a', 3); v.kutu(26, 226, 130, 9, '#a8764a', 3); v.kutu(26, 240, 130, 9, '#a8764a', 3); for (const q of [36, 138]) { v.kutu(q, 222, 7, 88, '#5a626e', 2); }
      v.cizgi([318, 312, 372, 58], '#c9503f', 9); v.cizgi([502, 312, 448, 58], '#c9503f', 9);
      const tek = v.sinir(-th / 0.8, 0, 1);
      v.grup(px, py, { aci: -th }, () => {
        v.cizgi([-5, 0, -4, L], '#8d949f', 2.6); v.kutu(-19, L - 2, 38, 6, '#3f6f9f', 2);
        const uz = t > 11 ? (Math.sin(t * 2 * PI / T) + 1) / 2 : v.sinir(0.5 + th, 0, 1);
        v.kisi('defne', -3, L + 23, { yon: 1, otur: 46, egil: -0.12 + th * 0.2, bas: 0.05, yuz: t < 8.6 ? 'kahkaha' : t < 11 ? 'uzgun' : 'gul', konus: v.icinde(1.9, 3) || v.icinde(8.8, 9.7), sag: [16, 6], sol: [16, 6], ayS: [v.karis(30, 50, uz), v.karis(-4, 34, uz)], ayA: [v.karis(24, 45, uz), v.karis(-4, 32, uz)] });
        v.cizgi([8, 0, 7, L], '#a9b0ba', 2.6); v.daire(8, L - 78 + 9, 4.4, '#f0c3a0');
      });
      v.cizgi([318, 312, 390, 58, 502, 312].slice(0, 0), '#000', 1); v.kutu(362, 52, 96, 11, '#c9503f', 5); v.daire(402, 63, 4, '#7a828e'); v.daire(418, 63, 4, '#7a828e');
      // babam: her itiş biraz daha ağır
      const git = v.ara(8.8, 11), it = (a, g) => { const p = t - a; return p < -0.55 || p > 0.75 ? 0 : p < 0 ? v.yum((p + 0.55) / 0.55) * 0.55 : p < 0.3 ? 0.55 + 0.45 * v.yum(p / 0.3) * g : (0.55 + 0.45 * g) * (1 - v.yum((p - 0.3) / 0.45)); };
      const g = Math.max(it(1, 1), it(3.2, 1), it(5.4, 0.7), it(7.6, 0.3)), bx = v.kare([[1.2, 292], [2.4, 244], [3.4, 242], [4.6, 232], [5.6, 236], [6.8, 252], [8.8, 268], [11, 92]]);
      if (git < 1) { const yurur = v.icinde(1.3, 2.3) || v.icinde(5.8, 6.7), yor = v.icinde(6, 7), dur = v.icinde(8.1, 8.8); v.golge(bx, 312, 32); v.kisi('baba', bx, 312, { yon: git > 0 ? -1 : 1, yuru: git > 0 ? t * 5.5 : yurur ? t * 6 : undefined, egil: git > 0 ? 0.16 : 0.08 + g * 0.16 + (t > 5.8 ? 0.12 : 0), yuz: t < 4.6 ? 'gul' : t < 6 ? 'ciddi' : 'uzgun', konus: v.icinde(6.2, 6.8), sag: g > 0 ? [10 + g * 44, -20 - g * 12] : yor ? [24, 40 + v.dalga(8, 3)] : dur ? [16, -48] : [14, -34], sol: g > 0 ? [8 + g * 44, -24 - g * 12] : git > 0 ? [-10, -34] : [14, -44], on: (c, j) => { if (t > 5.8 && t < 9.4) for (let i = 0; i < 2; i++) { const p = (t * 0.7 + i / 2) % 1; v.elips(20 - i * 34, -186 + p * 26, 2.4, 4, 'rgba(120,190,230,' + (1 - p) + ')'); } } }); }
      else { const s = Math.sin(t * 2 * PI / T); v.kisi('baba', 90, 312, { yon: 1, otur: 46, egil: -0.08, yuz: 'gul', konus: v.icinde(11, 13), sag: [40 + s * 14, -8 + s * 12], sol: [16, -42], ayS: [48 + s * 14, 16 + s * 14], ayA: [34, 0] }); }
      v.soz(1.9, 3.5, 'Daha yükseğe!'); v.soz(8.8, 10.2, 'Baba, niye durduk?'); v.soz(10.9, 13.6, 'Ayağını uzat, sonra çek. Bak, böyle.');
    },
  });

  /* ================= BULMACA ================= */
  const PW = 252, PH = 168, HX = 7, HY = 3, K = 21;           // yapboz ölçüsü, eksik parçanın sırası, parça boyu
  const parcaYolu = (c, x, y) => { const r = 4.4, h = K / 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + h - r, y); c.arc(x + h, y - 2, r, PI * 0.85, PI * 2.15); c.lineTo(x + K, y); c.lineTo(x + K, y + h - r); c.arc(x + K - 2, y + h, r, -PI * 0.65, PI * 0.65, true); c.lineTo(x + K, y + K); c.lineTo(x + h + r, y + K); c.arc(x + h, y + K + 2, r, -PI * 0.15, PI * 1.15); c.lineTo(x, y + K); c.lineTo(x, y + h + r); c.arc(x + 2, y + h, r, PI * 0.65, -PI * 0.65, true); c.closePath(); };
  const resim = (v) => { // göl kıyısında deniz feneri
    v.kutu(0, 0, PW, PH, v.gecis(0, 90, '#f3a05e', '#fbdca0')); v.daire(70, 62, 17, '#fff0b8'); v.sekil([0, 92, 40, 58, 84, 86, 126, 50, 178, 92], '#8a6f96'); v.kutu(0, 90, PW, 78, v.gecis(90, 168, '#4f9fb8', '#27637f')); for (let i = 0; i < 14; i++) v.cizgi([v.rs(i) * 230, 98 + i * 5, v.rs(i) * 230 + 18, 98 + i * 5], '#a9d8dd', 1.5);
    v.sekil([PW, 88, 176, 96, 118, 130, 150, PH, PW, PH], '#5f9a56'); v.sekil([PW, 118, 196, 128, 168, PH, PW, PH], '#477f47'); v.sekil([186, 112, 192, 40, 210, 40, 216, 112], '#fbf4e8'); v.sekil([188, 94, 189.6, 76, 212.6, 76, 214, 94], '#d8483a'); v.sekil([190, 60, 191, 48, 211, 48, 212, 60], '#d8483a'); v.kutu(191, 27, 20, 13, '#ffe08a'); v.sekil([187, 27, 201, 14, 215, 27], '#3f4a63');
    v.sekil([40, 128, 88, 128, 78, 140, 50, 140], '#7a4a30'); v.sekil([64, 126, 64, 92, 90, 122], '#fffaf0'); for (let i = 0; i < 9; i++) v.daire(160 + v.rs(i) * 88, 134 + v.rs(i + 9) * 30, 2.6, ['#f2b632', '#e2574c', '#fff'][i % 3]);
  };
  const yapboz = (v, dolu) => {
    const c = v.c, cz = 'rgba(40,30,30,0.32)'; resim(v); c.strokeStyle = cz; c.lineWidth = 0.9;
    for (let i = 0; i < 12; i++) for (let k = 0; k < 8; k++) { const x = i * K, y = k * K; c.beginPath(); if (k) { c.moveTo(x, y); c.lineTo(x + 6, y); c.arc(x + 10.5, y - 2, 4.4, PI * 0.85, PI * 2.15); c.lineTo(x + K, y); } if (i) { c.moveTo(x, y); c.lineTo(x, y + 6.5); c.arc(x + 2 * (i === HX || i === HX + 1 ? (i === HX ? 1 : -1) : 1), y + 10.5, 4.4, i === HX + 1 ? -PI * 0.65 : -PI * 0.65, i === HX + 1 ? PI * 0.65 : PI * 0.65, true); c.lineTo(x, y + K); } c.stroke(); }
    if (!dolu) { parcaYolu(c, HX * K, HY * K); c.fillStyle = '#6f4a2c'; c.fill(); c.strokeStyle = 'rgba(30,15,5,0.6)'; c.lineWidth = 1.4; c.stroke(); }
  };
  V.film('bulmaca', {
    sn: 15, kapak: 5.9, ortam: 'oda',
    ses: [[0.9, 'konus', 'abla', 0.6], [4.6, 'hisirti'], [6.3, 'pop'], [7.2, 'alkis', 2], [7.8, 'gul', 'defne'], [10.4, 'konus', 'anne', 1.3], [12.8, 'konus', 'dede', 0.8]],
    ciz(v, t) {
      if (v.icinde(2.8, 7.1)) {                                // masaya tepeden bakış
        const z = v.kare([[2.8, 2.5], [4.4, 3.4], [6.4, 3.4], [7.1, 2.6]]), hx = (HX + 0.5) * K, hy = (HY + 0.5) * K;
        yakin(v, v.karis(126, hx, v.ara(2.8, 4)), v.karis(84, hy + 4, v.ara(2.8, 4)), z, () => {
          v.kutu(-120, -120, 520, 420, '#b9834f'); for (let i = 0; i < 9; i++) v.cizgi([-120, -70 + i * 44, 400, -66 + i * 44], 'rgba(80,45,15,0.25)', 1.4);
          v.kutu(-2, -1, PW + 5, PH + 5, 'rgba(50,25,10,0.35)', 2); yapboz(v, t > 6.35);
          const x = v.kare([[3.2, 90], [4.4, 7], [5, -3], [5.5, 4], [6.2, 0]]), y = v.kare([[3.2, 86], [4.4, 5], [5, 4], [5.5, -9], [6.2, 0]]), a = v.kare([[4.4, 1.5], [5, 1.35], [5.9, 0]]), cek = v.ara(6.6, 7.1), bas = v.icinde(6.25, 6.55) ? 1 : 0;
          if (t < 6.35) v.grup(hx + x, hy + y, { aci: a, b: 1.06 }, (c) => { v.elips(3, 5, 13, 12, 'rgba(40,20,5,0.3)'); parcaYolu(c, -K / 2, -K / 2); c.save(); c.clip(); c.translate(-hx, -hy); resim(v); c.restore(); c.strokeStyle = 'rgba(40,30,30,0.6)'; c.lineWidth = 1; c.stroke(); });
          else v.c.strokeStyle = 'rgba(255,250,210,' + (1 - v.ara(6.35, 7)) + ')', v.c.lineWidth = 2, parcaYolu(v.c, HX * K, HY * K), v.c.stroke();
          const ex = hx + x + cek * 40 + 6, ey = hy + y + cek * 44 + 7 - bas * 2; const ten = '#e8bd9a', cz = '#cf9f7c';
          v.cizgi([ex + 62, ey + 86, ex + 30, ey + 42], '#7d8a62', 30); v.cizgi([ex + 34, ey + 48, ex + 28, ey + 39], '#6b7753', 31); v.cizgi([ex + 26, ey + 36, ex + 18, ey + 25], ten, 21);
          v.cizgi([ex + 26, ey + 20, ex + 14, ey + 8], cz, 9.4); v.cizgi([ex + 25, ey + 20, ex + 13, ey + 8], ten, 8.4); v.cizgi([ex + 20, ey + 17, ex + 11, ey + 5, ex + 3, ey - 1], ten, 7.6); v.cizgi([ex + 12, ey + 25, ex + 1, ey + 18, ex - 5, ey + 9], ten, 7.6); v.elips(ex + 2, ey - 2, 2.6, 2, '#f7ddc8', 0.6); v.elips(ex - 6, ey + 7.5, 2, 2.6, '#f7ddc8', 0.3);
        });
      } else {
        const son = t > 7.1, alk = v.icinde(7.1, 9.8), el = (f) => [-14 + Math.abs(v.dalga(11, 13, f)), -18], es = (f) => [14 - Math.abs(v.dalga(11, 13, f)), -18], an = v.ara(9.4, 11), gel = t > 9.7;
        yakin(v, v.kare([[0, 310], [2.6, 330], [7.1, 320], [10, 336]]), v.kare([[0, 184], [2.6, 210], [7.1, 184]]), v.kare([[0, 1.04], [2.6, 1.35], [7.1, 1.04]]), () => {
          v.oda({ duvar: '#e6d6b8', pencere: 66, perde: '#7a9a8a' }); v.kutu(430, 60, 96, 66, '#8a5f3c', 3); v.kutu(436, 66, 84, 54, '#cfe3d6'); v.daire(478, 92, 14, '#8fb56a');
          const sari = t > 12.4 ? v.ara(12.4, 13.1) : 0, dy = { yon: 0, yuz: son ? gel ? (t > 12.4 ? 'ciddi' : 'sas') : 'gul' : 'ciddi', bakX: gel ? 2.4 : 0, bakY: son ? 0 : 2.4, konus: v.icinde(12.7, 13.6), bas: son ? 0 : 0.08 };
          dy.sag = alk ? el(0) : !son ? [-2, v.kare([[1.4, -30], [2.2, 6]])] : [v.karis(10, 34, sari), v.karis(-44, -34, sari)]; dy.sol = alk ? es(0) : [v.karis(-10, -34, sari), v.karis(-44, -34, sari)];
          if (!son) dy.on = (c, j) => v.grup(j.sag[0] - 3, j.sag[1] - 9, { b: 0.7, aci: 0.5 }, (c2) => { parcaYolu(c2, -10, -10); c2.fillStyle = '#f0a868'; c2.fill(); c2.strokeStyle = '#7a4a30'; c2.lineWidth = 1.4; c2.stroke(); });
          v.kisi('abla', 408, 318, { yon: son ? 0 : -1, yuz: son && !gel ? 'kahkaha' : gel ? 'sas' : 'gul', bakX: gel ? 2.4 : 0, konus: v.icinde(0.8, 1.8), sag: alk ? el(2) : [12, -46], sol: alk ? es(2) : [son ? -10 : 14, -46] });
          v.kisi('dede', 300, 318, dy);
          const hop = alk ? Math.abs(v.dalga(6, 12)) : 0; v.kisi('defne', 178, 322 - hop, { yon: gel ? 1 : son ? 0 : 1, b: 1.12, yuz: gel ? 'sas' : son ? 'kahkaha' : 'gul', bakX: gel ? 1.5 : 0, sag: alk ? el(1) : [son ? 14 : 22, -26], sol: alk ? es(1) : [son ? 10 : 22, -30] });
          // masa ve yapboz (eğik görünüş)
          v.kutu(158, 262, 12, 74, '#6f4a2c'); v.kutu(462, 262, 12, 74, '#6f4a2c'); v.golge(316, 336, 190); v.sekil([164, 238, 468, 238, 508, 268, 124, 268], '#b9834f'); v.kutu(124, 268, 384, 9, '#94653a', 2);
          v.c.save(); v.c.transform(0.92, 0, -0.1, 0.135, 208, 241.5); yapboz(v, son); v.c.restore();
          if (sari > 0) for (const q of [-1, 1]) { const y = 236 + sari * 12; v.cizgi([300 + q * 34, 226, 300 + q * (70 - sari * 6), y], '#7d8a62', 13); v.daire(300 + q * (74 - sari * 14), y + 2, 7, '#e8bd9a'); }
          if (gel) { const x = v.karis(700, 566, an), j = v.kisi('anne', x, 330, { yon: -1, yuru: an < 1 ? t * 8 : undefined, yuz: 'gul', konus: v.icinde(10.9, 12.3), sag: [30, -28], sol: [34, -30] }); const px2 = j.sagEl[0] - 6, py2 = j.sagEl[1] - 4; for (let i = 0; i < 4; i++) { v.elips(px2, py2 - i * 5, 27, 5.5, '#c9d3da'); v.elips(px2, py2 - 1.5 - i * 5, 27, 5, '#fbfbf8'); } v.daire(j.sagEl[0] + 4, j.sagEl[1] + 1, 6.6, '#f0c3a0'); }
        });
      }
      v.soz(0.8, 2.4, 'Son parça, dede.'); v.soz(10.9, 12.6, 'Artık masada yemek yiyebiliriz.'); v.soz(12.7, 14.6, 'Bir gün daha dursun.');
    },
  });

  /* ================= ŞELALE GEZİSİ ================= */
  V.film('şelale gezisi', {
    sn: 14.5, kapak: 11.6, ortam: 'su',
    ses: [[0.2, 'su'], [1, 'konus', 'baba', 0.7], [2.2, 'su'], [3.9, 'konus', 'abla', 0.6], [5.2, 'su'], [6.6, 'konus', 'anne', 0.5], [8.4, 'su'], [10, 'gul', 'abla'], [11.4, 'su']],
    ciz(v, t) {
      const z = v.kare([[7.4, 1.03], [9.2, 2.1], [10.6, 2.1], [12.2, 1.22]]), gk = v.ara(6.4, 8.6);
      yakin(v, v.kare([[7.4, 320], [9.2, 452], [10.6, 452], [12.2, 372]]), v.kare([[7.4, 182], [9.2, 214], [10.6, 214], [12.2, 206]]), z, () => {
        v.gok('#7fc0e6', '#e4f3f2', 150); v.tepe(96, 50, '#7fae86', 4); for (let i = 0; i < 12; i++) v.cam(-30 + i * 62, 108 + v.rs(i) * 18, 0.8 + v.rs(i + 4) * 0.4, '#3f7a58');
        v.egri([-80, 96, 60, 84, 200, 98, 330, 72, 396, 66, 396, 250, -80, 270], '#5f6a5c', 0, true); v.egri([516, 66, 560, 60, 640, 78, 720, 70, 720, 270, 516, 250], '#566053', 0, true); v.kutu(390, 64, 134, 190, '#48534c');
        for (let i = 0; i < 26; i++) { const x = i % 2 ? -40 + v.rs(i) * 420 : 520 + v.rs(i) * 160, y = 104 + v.rs(i + 30) * 126; v.egri([x, y, x + 16, y - 5, x + 34, y + 3], 'rgba(30,45,38,0.35)', 3); v.elips(x + 10, y - 8, 15, 6, 'rgba(110,160,90,0.55)'); }
        // düşen su
        v.kutu(396, 62, 120, 194, v.gecis(62, 256, '#cfeaf2', '#f4fbfd')); for (let i = 0; i < 46; i++) { const x = 400 + v.rs(i) * 112, y = 60 + (v.rs(i + 50) * 200 + t * (210 + v.rs(i + 9) * 90)) % 200, u = 22 + v.rs(i + 20) * 34; v.cizgi([x, y, x + v.rs(i + 3) * 2, Math.min(256, y + u)], i % 3 ? 'rgba(255,255,255,0.85)' : 'rgba(120,185,205,0.5)', 2 + v.rs(i + 70) * 3); }
        v.egri([390, 70, 420, 58, 456, 62, 492, 57, 524, 70, 516, 76, 396, 76], '#e9f7fa', 0, true); v.egri([404, 128, 428, 116, 446, 132, 432, 144, 410, 142], '#48534c', 0, true); v.egri([410, 118, 430, 112, 448, 122], '#eef9fb', 6);
        v.kutu(-80, 250, 820, 190, v.gecis(250, 340, '#7cc3cf', '#2f7f8f')); for (let i = 0; i < 16; i++) { const q = 258 + v.rs(i) * 60, x = 456 + (v.rs(i + 9) - 0.5) * 2 * ((t * 24 + v.rs(i + 2) * 240) % 260); v.cizgi([x - 16, q, x, q - 2, x + 16, q], 'rgba(255,255,255,0.5)', 2); }
        for (let i = 0; i < 20; i++) { const p = (t * 0.5 + v.rs(i)) % 1; v.daire(396 + v.rs(i + 7) * 122 + (v.rs(i + 17) - 0.5) * 50 * p, 252 - p * 40, 12 + p * 18, 'rgba(255,255,255,' + 0.34 * (1 - p) + ')'); }
        for (let i = 0; i < 6; i++) { const c = v.c; c.strokeStyle = 'rgba(' + ['235,80,80', '245,150,60', '248,220,90', '100,200,110', '80,150,235', '150,100,215'][i] + ',' + 0.62 * gk + ')'; c.lineWidth = 4.4; c.beginPath(); c.arc(472, 254, 62 - i * 4.1, PI * 1.02, PI * 1.9); c.stroke(); } v.isik(420, 244, 70, '255,255,255', 0.5); v.isik(528, 236, 40, '255,255,255', 0.35);
        for (const [x, y, r] of [[362, 262, 24], [548, 264, 30], [590, 272, 22]]) { v.elips(x, y, r, r * 0.55, '#4f5a55'); v.elips(x - 4, y - 5, r * 0.6, r * 0.24, '#7d9468'); }
        // seyir yeri
        v.kutu(-80, 306, 440, 120, '#8d6a48'); v.sekil([360, 306, 392, 426, 300, 426, 340, 306], '#6d4f35'); for (let i = 0; i < 12; i++) v.cizgi([-70 + i * 38, 308, -86 + i * 40, 420], '#74553a', 1.6);
        for (let i = 0; i < 7; i++) v.kutu(-30 + i * 62, 236, 7, 72, '#6d4f35'); v.kutu(-60, 234, 410, 8, '#86643f', 3); v.kutu(-60, 268, 410, 6, '#86643f', 3);
        const gor = v.ara(8.6, 9), isa = v.ara(6.2, 6.8), abY = t < 5.9 || t > 13 ? -1 : 1;
        v.kisi('baba', 74, 330, { yon: 1, yuz: gor ? 'gul' : v.icinde(3, 5) ? 'sas' : 'gul', konus: v.icinde(0.9, 2.2) || v.icinde(4.9, 6), sag: v.icinde(0.7, 2.4) ? [44, 0 + v.dalga(5, 12)] : v.icinde(4.7, 6.1) ? [26, 22 + v.dalga(6, 6)] : [14, -46], sol: v.icinde(4.7, 6.1) ? [22, 20 + v.dalga(6, 6)] : [6, -52], kiy: { ust: '#d9a03a' } });
        v.kisi('abla', 184, 332, { yon: abY, yuz: gor ? 'kahkaha' : t < 5.9 ? 'sas' : 'normal', konus: v.icinde(3.8, 4.7), egil: abY < 0 && t < 5.9 ? 0.14 * v.ara(1.8, 2.3) : 0.04, sag: v.icinde(1.9, 5.8) ? [v.karis(10, 6, v.ara(1.9, 2.4)), v.karis(-40, 42, v.ara(1.9, 2.4))] : gor ? [30, 20] : [12, -44], kiy: { ust: '#c9506a' } });
        v.kisi('anne', 290, 332, { yon: 1, yuz: t > 6 ? 'gul' : 'normal', konus: v.icinde(6.5, 7.4), sag: [v.karis(20, 60, isa), v.karis(-42, -2 + v.dalga(4, 2), isa)], sol: [18, -40], egil: 0.05 * isa, kiy: { ust: '#4f8fa8' } });
      });
      v.c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 9; i++) v.daire(v.rs(i + 2) * 640, v.rs(i + 14) * 300, 3 + v.rs(i) * 4, 'rgba(255,255,255,' + 0.35 * v.ara(1 + i, 1.4 + i) + ')');
      v.soz(2.2, 3.7, 'Efendim?'); v.soz(3.8, 5.4, 'Duymuyorum ki!'); v.soz(9.4, 11.4, 'Haa, gökkuşağı!');
    },
  });
}());
