/* Masaüstü Kaosu – VİDEO SAHNELERİ 8 (araçların anlatımı: js/video/motor.js) */
(function () {
  'use strict';
  const V = window.Oyun.Video;

  /* ---------- KÜÇÜK YARDIMCILAR ---------- */
  /* Kişinin elini ekrandaki (X,Y) noktasına götüren [ileri, yukarı] değeri */
  const el = (v, kim, x, y, o, X, Y, sol) => {
    const s = ((o.kiy && o.kiy.boy) || v.KIM[kim].boy) * (o.b || 1), yon = o.yon === undefined ? 1 : o.yon, e = o.egil || 0;
    const kalca = o.otur ? (o.otur === true ? 46 : o.otur) : o.comel ? 40 : o.yerde ? 13 : 88, px = (yon === 0 ? 21 : 2) * (sol ? -1 : 1);
    return [(X - x) * (yon || 1) / s - (px * Math.cos(e) + 51 * Math.sin(e)), (y - Y) / s - (kalca + 51 * Math.cos(e) - px * Math.sin(e))];
  };
  /* kisi + el hedefleri: S sağ elin, L sol elin yeri. Dönen eklem yerleri kamera içinde de doğrudur. */
  const kisi = (v, kim, x, y, o, S, L) => { if (S) o.sag = el(v, kim, x, y, o, S[0], S[1]); if (L) o.sol = el(v, kim, x, y, o, L[0], L[1], true); const j = v.kisi(kim, x, y, o), D = v.c.getTransform().inverse().multiply(v._taban.inverse());
    for (const a of ['sagEl', 'solEl', 'bas', 'agiz', 'omuz', 'kalca']) { const p = j[a]; j[a] = [D.a * p[0] + D.c * p[1] + D.e, D.b * p[0] + D.d * p[1] + D.f]; } return j; };
  const nokta = (v, a, b, p) => [v.karis(a[0], b[0], p), v.karis(a[1], b[1], p)];
  const telefon = (v, x, y, aci) => v.grup(x, y, { aci: aci || 0 }, () => { v.kutu(-7, -13, 14, 26, '#23262e', 3); v.kutu(-5, -10, 10, 19, '#8fc4e0', 1); });

  /* ---------- ÇÖLDE GECE ---------- */
  const deve = (v, x, y, b, r, kalk) => v.grup(x, y, { b: b }, () => {           // yatan deve
    v.elips(0, -2, 60, 6, 'rgba(10,10,20,0.35)'); v.cizgi([-30, -6, 8, -4], r, 11); v.cizgi([22, -6, 48, -4], r, 10); v.elips(0, -22, 46, 21, r); v.elips(-4, -42, 19, 20, r);
    const hx = 72, hy = -50 - kalk * 16; v.egri([36, -22, 62, -14, 60, -36, hx - 6, hy], r, 13); v.elips(hx + 4, hy, 16, 8.5, r, 0.2); v.elips(hx - 8, hy - 8, 3, 6, r); v.cizgi([hx + 2, hy - 2, hx + 7, hy - 1], '#1c1622', 2); v.cizgi([-44, -24, -54, -8], r, 4);
  });
  const battaniye = (v, r, r2, kolAcik) => (c, j) => {                           // yerde oturanın sarındığı battaniye
    v.egri([-12, -72, -36, -44, -42, -2, 0, 2, 50, 0, 46, -30, 22, -48, 13, -70], r, 0, true);
    v.egri([-28, -46, -4, -34, 24, -40, 40, -32], r2, 5); v.egri([-36, -22, 0, -10, 30, -16, 48, -12], r2, 5); v.egri([12, -70, 20, -44, 34, -26, 44, -2], v.koyu(r, 0.22), 2.5);
    if (kolAcik) { v.cizgi([4, -62, v.karis(4, j.sag[0], 0.74), v.karis(-62, j.sag[1], 0.74)], '#c9b48e', 14); v.cizgi([v.karis(4, j.sag[0], 0.74), v.karis(-62, j.sag[1], 0.74), j.sag[0], j.sag[1]], '#c98f66', 9); v.cizgi([j.sag[0], j.sag[1], j.sag[0] + 7, j.sag[1] - 11], '#c98f66', 5); }
  };
  V.film('çölde gece', {
    sn: 15, kapak: 6.6, salla: 0.6, ortam: 'ates',
    ses: [[2.4, 'konus', 'komsu', 1.6], [5.4, 'ruzgar'], [7.4, 'konus', 'defne', 1], [10.6, 'nota', 88, 0.5], [11, 'bagir', 'defne'], [12.6, 'gul', 'baba']],
    ciz(v, t) {
      const uzak = v.ara(1.8, 3.8), goster = v.ara(2, 3), kay = v.sinir((t - 10.4) / 0.9, 0, 1), O = { ayS: [30, 2], ayA: [20, 2], yerde: 1 };
      v.kamera(320, v.karis(226, 206, uzak), v.karis(1.2, 1.04, uzak), () => {
        v.gece(262, '#4c3f4a'); v.daire(66, 62, 15, '#f3ecc9'); v.daire(73, 57, 13, '#141c40');
        // Büyükayı: rehber gösterdikçe çizgiler birleşir
        const Y = [232, 52, 270, 60, 300, 78, 334, 92, 342, 124, 396, 126, 402, 92], n = v.ara(3.2, 6) * 7;
        for (let i = 0; i < 7; i++) { const a = i * 2, b = i === 6 ? 6 : a + 2, p = v.sinir(n - i, 0, 1); if (p > 0) v.cizgi([Y[a], Y[a + 1], v.karis(Y[a], Y[b], p), v.karis(Y[a + 1], Y[b + 1], p)], 'rgba(170,205,255,0.65)', 1.6); v.isik(Y[a], Y[a + 1], 12, '200,220,255', 0.5 * v.sinir(n - i + 0.6, 0, 1)); v.daire(Y[a], Y[a + 1], 2.6, '#fffdf0'); }
        if (kay > 0 && kay < 1) { const kx = 90 + kay * 200, ky = 34 + kay * 74; v.cizgi([kx - 60, ky - 22, kx, ky], 'rgba(255,250,220,' + 0.8 * (1 - kay) + ')', 2.4); v.daire(kx, ky, 3, '#fffbe0'); }
        v.tepe(236, 44, '#2b2947', 2); v.tepe(252, 30, '#3b3350', 5); deve(v, 512, 262, 0.62, '#5e4a50', v.ara(7, 8)); deve(v, 590, 268, 0.72, '#6a5352', 0);
        v.c.fillStyle = v.gecis(262, 360, '#574553', '#8a6547'); v.c.fillRect(-60, 262, 760, 160); for (let i = 0; i < 6; i++) v.egri([-60, 282 + i * 16, 120, 276 + i * 16, 320, 286 + i * 16, 520, 277 + i * 16, 700, 284 + i * 16], 'rgba(40,25,30,0.13)', 2);
        v.elips(320, 326, 210, 22, 'rgba(255,170,80,0.14)');
        const ust = -0.32 * v.ara(3, 3.6);
        v.kisi('abla', 112, 318, Object.assign({ yon: 1, bas: ust, yuz: 'gul', on: battaniye(v, '#8c3f4a', '#d9a55e') }, O));
        v.kisi('baba', 552, 320, Object.assign({ yon: -1, bas: ust * 0.8, yuz: t > 12.4 ? 'kahkaha' : 'gul', on: battaniye(v, '#3f5f78', '#a9c0c4') }, O));
        const poşu = () => { v.c.fillStyle = '#e9dfc8'; v.c.beginPath(); v.c.arc(0, -3, 28, Math.PI * 0.86, Math.PI * 1.93); v.c.fill(); v.egri([-24, -6, -33, 10, -26, 30, -12, 26, -20, 4], '#e9dfc8', 0, true); v.cizgi([-26, -11, 24, -14], '#2c2a33', 5); };
        const isaret = t > 9 && t < 12 ? [-6, -26] : [v.karis(26, 34, goster) + v.dalga(1.6, 5) * goster, v.karis(-22, 46, goster)];
        v.kisi('komsu', 442, 324, Object.assign({ yon: -1, sag: isaret, bas: ust * 0.8, konus: t > 2.4 && t < 4.4, yuz: 'gul', kiy: { ten: '#c98f66', ust: '#c9b48e', biyik: 1, sac: '#2c2420' }, kafaUstu: poşu, on: battaniye(v, '#7a5a3a', '#cfa46a', 1) }, O));
        const kz = t > 10.8 && t < 13.4; const D = battaniye(v, '#4f7a57', '#e0c878');
        v.kisi('defne', 206, 326, Object.assign({ yon: 1, sag: kz ? [30, 40] : [20, -20], bas: ust * 1.1 + v.dalga(16, 0.015) * (t > 7 && t < 9.4 ? 1 : 0), yuz: kz ? 'sas' : 'gul', konus: t > 7.4 && t < 8.6 || t > 11 && t < 11.8, on: (c, j) => { D(c, j); if (kz) { v.cizgi([2, -62, j.sag[0], j.sag[1]], '#f2b632', 13); v.daire(j.sag[0], j.sag[1], 7, '#f0c3a0'); } } }, O));
        v.ates(322, 330, 0.82);
      });
      v.soz(2.4, 4.8, 'Şu yedi yıldız var ya, Büyükayı.'); v.soz(7.3, 9.4, 'Gündüz yanıyorduk, şimdi donuyorum.'); v.soz(10.9, 12.6, 'Kaydı! Kaydı!'); v.karart(1 - v.ara(0, 0.6));
    },
  });

  /* ---------- TİYATRO PROVASI ---------- */
  const perde = (v, x1, x2, renk) => { v.kutu(x1, 0, x2 - x1, 338, renk); for (let x = x1 + 8; x < x2; x += 22) v.kutu(x, 0, 9, 338, v.koyu(renk, 0.16)); v.kutu(x1, 322, x2 - x1, 7, '#d9b25a'); };
  V.film('tiyatro provası', {
    sn: 15, kapak: 6.8, ortam: 'oda',
    ses: [[0.7, 'konus', 'berke', 1.4], [4.3, 'hisirti'], [4.6, 'hisirti'], [5.4, 'hisirti'], [6.2, 'hisirti'], [9.5, 'konus', 'berke', 1.3], [11.8, 'can'], [12.6, 'gul', 'ela']],
    ciz(v, t) {
      const fis = v.ara(4, 4.7) - v.ara(10.9, 11.5), kulak = v.ara(6.6, 7.4) - v.ara(9, 9.5), takil = t > 2.4 && t < 6.6;
      v.kutu(-60, -60, 760, 340, '#33415f'); v.daire(520, 70, 22, '#f1e6b8');                          // karton şato dekoru
      v.sekil([250, 272, 250, 130, 272, 130, 272, 146, 294, 146, 294, 130, 316, 130, 316, 170, 420, 170, 420, 130, 442, 130, 442, 146, 464, 146, 464, 130, 486, 130, 486, 272], '#9aa3b5'); v.elips(368, 250, 26, 44, '#5d667c'); for (let i = 0; i < 12; i++) v.kutu(262 + v.rs(i) * 200, 182 + v.rs(i + 9) * 74, 18, 8, '#868fa3', 2);
      v.c.fillStyle = v.gecis(270, 360, '#b98a5a', '#8f6640'); v.c.fillRect(-60, 270, 760, 160); for (let i = 0; i < 6; i++) v.cizgi([-60, 284 + i * 15, 700, 284 + i * 15], 'rgba(60,30,10,0.2)', 1.6);
      v.isik(350, 330, 190, '255,235,180', 0.35);
      // üç fısıldayan: gövdeleri perdenin arkasında kalır
      const cx = v.karis(60, 128, v.sinir(fis, 0, 1)), fk = t > 4.5 && t < 9;
      kisi(v, 'hoca', cx, 326, { yon: 1, konus: fk, yuz: t > 9.4 ? 'sas' : 'normal', egil: 0.1 }, [cx + 38, 196]);
      v.kisi('ela', cx + 6, 324, { yon: 1, comel: 1, konus: fk, yuz: t > 9.4 ? 'sas' : 'gul', b: 1.05 });
      v.kisi('defne', cx + 6, 330, { yon: 1, yerde: 1, konus: fk, yuz: t > 9.4 ? 'sas' : 'gul', b: 1.1, sag: [20, -30] });
      perde(v, -60, 122, '#a8323a'); perde(v, 562, 700, '#a8323a'); v.kutu(-60, -60, 760, 92, '#8f2831'); for (let i = 0; i < 9; i++) v.elips(-10 + i * 84, 30, 44, 17, '#8f2831');
      if (fk) for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { const p = (t * 0.8 + k / 2 + i * 0.21) % 1; v.yazi('fıs', cx + 50 + p * 62, [156, 214, 262][i] - p * 12, 14 + i, 'rgba(255,255,255,' + 0.9 * Math.sin(p * Math.PI) + ')'); }
      // kral: pelerin çiçekli ev perdesi, halkaları üstünde
      const kr = v.kare([[11.2, 478], [12.6, 430]]), sallan = v.dalga(t > 11.2 && t < 12.8 ? 9 : 1.5, 3);
      v.kisi('kerem', kr, 322, { yon: -1, yuru: t > 11.2 && t < 12.6 ? t * 7 : undefined, sag: t > 11.4 ? [28, -10] : [20, -26], yuz: t > 9.4 && t < 11 ? 'sas' : t > 12.6 ? 'gul' : 'ciddi', kiy: { ust: '#6a4c93' }, bas: t > 2.6 && t < 9 ? 0.12 : 0,
        kafaUstu: () => { v.sekil([-24, -14, -27, -40, -13, -28, 0, -44, 13, -28, 27, -40, 24, -14], '#efc23f'); v.daire(0, -23, 3.4, '#d8483a'); v.kutu(-24, -18, 48, 5, '#d49f2a'); },
        arka: () => { v.egri([10, -146, -18, -148, -40, -90, -66 + sallan, -30, -104 + sallan, -3, -40, 0, 14, -2, 10, -146], '#f3e6c8', 0, true); for (const [a, b] of [[-26, -112], [-34, -70], [-10, -40], [-52, -34], [-76, -10], [-30, -14], [-8, -88]]) { v.daire(a, b, 7, '#e07a86'); v.daire(a, b, 2.6, '#f7d154'); v.elips(a + 9, b + 5, 5, 2.6, '#7fae6a', 0.5); } },
        on: (c) => { v.egri([14, -146, 0, -139, -20, -144], '#f3e6c8', 9); for (let i = 0; i < 4; i++) { c.strokeStyle = '#8b8f98'; c.lineWidth = 2.4; c.beginPath(); c.arc(-22 + i * 11, -152 + Math.sin(i * 1.05) * 3 + v.dalga(9, 1, i), 5, 0, 7); c.stroke(); } } });
      // Berke: kostümün yarısı iğneli
      const by = t < 9.3 && t > 6.6 ? -1 : 0, ko = t > 0.7 && t < 2.3 || t > 9.5 && t < 11;
      const h = by ? [26, 16] : t < 2.4 ? [44, 16 + v.dalga(3, 6)] : takil ? [6 + v.dalga(7, 3), 42] : t > 9.3 && t < 11.2 ? [46, 4 + v.dalga(6, 6)] : [10, -56];
      v.kisi('berke', 300 - kulak * 40, 326, { yon: by, egil: by ? 0.16 : 0, sag: h, sol: t > 9.3 && t < 11.2 ? [-46, 4 + v.dalga(6, 6)] : by ? [12, -50] : [-14, -54], konus: ko, yuz: takil ? 'sas' : by ? 'ciddi' : t > 11.4 ? 'uzgun' : 'normal', bakX: takil ? v.dalga(1.8, 1.6) : 0, bakY: takil ? -1.8 : 0, kiy: { ust: '#e9e4d8' },
        on: () => { const g = by ? 2 : 0; v.egri([g, -148, 20, -146, 23, -100, 23, -58, g, -56, g, -148], '#4f7d58', 0, true); for (let i = 0; i < 6; i++) v.cizgi([g + 1, -144 + i * 15, g + 1, -137 + i * 15], '#fff', 2.2); v.cizgi([g + 10, -80, g + 17, -86], '#c8ccd4', 1.8); v.daire(g + 17, -86, 2.8, '#e2574c'); v.cizgi([g + 9, -110, g + 16, -116], '#c8ccd4', 1.8); v.daire(g + 16, -116, 2.8, '#f2b632'); v.egri([g + 18, -58, g + 22, -48, g + 14, -42, g + 20, -32], '#fff', 1.4); } });
      v.soz(0.6, 2.4, 'Ey yüce kralım! Size şeyi…'); v.soz(9.4, 11.3, 'Üçünüz birden söylemeyin!'); v.soz(12.4, 14.4, 'Baştan alıyoruz.');
    },
  });

  /* ---------- KAYIP KALEM ---------- */
  const kursun = (v, x, y, aci, b) => v.grup(x, y, { aci: aci, b: b || 1 }, () => { v.kutu(-16, -3, 28, 6, '#e2483a'); v.kutu(-20, -3, 5, 6, '#f0a0a8', 1.5); v.sekil([12, -3, 20, 0, 12, 3], '#f0d2a8'); v.sekil([17, -1.2, 20, 0, 17, 1.2], '#333'); });
  V.film('kayıp kalem', {
    sn: 14, kapak: 7.6, ortam: 'kalabalik',
    ses: [[0.6, 'konus', 'ben', 0.9], [1.7, 'hisirti'], [2.3, 'pop'], [4.2, 'hisirti'], [5.2, 'hisirti'], [7, 'adim'], [10, 'konus', 'ben', 0.7], [11.6, 'konus', 'berke', 0.4], [12.4, 'gul', 'berke']],
    ciz(v, t) {
      const yak = v.ara(9, 9.9), canta = t > 3.3 && t < 6.2, alt = t >= 6.2 && t < 9.6;
      v.kamera(v.karis(320, 380, yak), v.karis(180, 222, yak), 1 + yak * 0.5, () => {
        v.sinif(); v.yazi('Ödev: s. 42', 220, 84, 17, 'rgba(255,255,255,0.75)', 'center', 500); v.sandalye(560, 300, -1, '#7d8a90'); v.masa(566, 304, 120, 72, '#b98d5d');
        // Berke: kalem baştan beri elinde
        const bx = v.kare([[2.6, 520], [3.6, 470], [6.2, 470], [6.8, 456]]), ara = v.dalga(2.6, 14);
        let j;
        const berke = () => { if (t < 6.2) j = kisi(v, 'berke', bx, 322, { yon: -1, egil: v.ara(3.4, 4) * 0.42, yuru: t > 2.6 && t < 3.6 ? t * 7 : undefined, bas: 0.1 + v.dalga(2, 0.12), yuz: 'ciddi', bakX: v.dalga(2, 1.4) }, t > 3.6 ? [402 + ara, 226] : [bx - 28, 240]);
          else if (alt) j = kisi(v, 'berke', bx, 324, { yon: -1, comel: 1, egil: 0.55, bas: 0.12 + v.dalga(2.2, 0.1), yuz: 'ciddi', bakX: v.dalga(2, 1.4) }, [410 + ara, 308], [bx - 14, 318]);
          else j = kisi(v, 'berke', bx, 322, { yon: -1, bas: 0.1 * (1 - v.ara(12, 12.6)), yuz: t < 10.8 ? 'normal' : t < 12.2 ? 'sas' : 'gul', konus: t > 11.6 && t < 12.2 }, nokta(v, [418, 262], [424, 214], v.ara(10.8, 11.4)));
          kursun(v, j.sagEl[0] - 5, j.sagEl[1] - 3, t < 6.2 ? 2.4 : alt ? 2.7 : -2.1 - v.ara(10.8, 11.4) * 0.5, 1.15); v.daire(j.sagEl[0], j.sagEl[1], 5.5, '#e6b18a'); };
        // çanta yerde
        v.golge(92, 322, 44); v.kutu(58, 262, 68, 60, '#3d6fa8', 13); v.kutu(66, 288, 52, 28, '#335d8e', 7); v.egri([78, 264, 92, 246, 106, 264], '#284a72', 5); if (t > 3.8) v.elips(92, 264, 30, 7, '#1f3350');
        const O = t < 3.3 ? { yon: 1, yuz: 'ciddi', konus: t > 0.6 && t < 1.6, bas: 0.12 } : canta ? { yon: -1, comel: 1, egil: 0.3, yuz: 'ciddi', bas: 0.25 } : alt ? { yon: 1, comel: 1, egil: 0.62, yuz: 'ciddi', bas: 0.05 + v.dalga(2.4, 0.1), bakX: v.dalga(2.4, 1.5) } : { yon: 1, yuz: t < 12.2 ? 'normal' : 'uzgun', konus: t > 10 && t < 10.8 };
        const x = t < 3.3 ? 196 : canta ? 162 : alt ? 196 : 262, sal = t > 1.5 && t < 3 ? v.dalga(15, 5) : 0, kut = [244, 196 + sal];
        if (t >= 9.6) { kisi(v, 'ben', 206, 322, O, t > 9.8 && t < 12 ? [256, 212] : null); }
        else kisi(v, 'ben', x, 324, O, t < 3.3 ? (t > 0.9 ? kut : [222, 230]) : canta ? [100 + v.dalga(6, 8), 268 + v.dalga(8, 5)] : [258 + v.dalga(2, 14), 310], t < 3.3 ? [230, 222] : canta ? [112 - v.dalga(6, 6), 266] : [214, 318]);
        berke();
        v.masa(320, 330, 190, 90, '#c0935f'); v.kitap(378, 226, 0.7, '#4a8f6b');
        // kalemlik: kaldırıp silkeliyor, içinden silgi ve cetvel düşüyor
        if (t > 0.9 && t < 3.3) v.grup(kut[0] + 8, kut[1] + 2, { aci: 1.2 * v.ara(1, 1.5) }, () => { v.kutu(-24, -9, 50, 18, '#d98f3a', 7); v.cizgi([-18, -5, 20, -5], '#fff', 1.6); }); else v.grup(272, 226, {}, () => { v.kutu(-24, -9, 50, 18, '#d98f3a', 7); v.cizgi([-18, -5, 20, -5], '#fff', 1.6); });
        const d1 = v.sinir((t - 1.8) / 0.4, 0, 1), d2 = v.sinir((t - 2.2) / 0.4, 0, 1); if (d1 > 0) v.kutu(v.karis(252, 300, d1), v.karis(210, 225, d1 * d1), 15, 9, '#fff', 2); if (d2 > 0) v.grup(v.karis(256, 326, d2), v.karis(212, 231, d2 * d2), { aci: (1 - d2) * 1.4 }, () => v.kutu(-20, -3, 40, 5, '#7fc4d9', 1));
        if (t > 4.6) { v.grup(v.karis(100, 34, v.ara(4.6, 5.1)), v.karis(260, 318, v.ara(4.6, 5.1)) - Math.sin(v.ara(4.6, 5.1) * 3.14) * 40, { aci: -0.1 }, () => v.kutu(-20, -5, 40, 8, '#b06ac0', 1)); }
      });
      v.soz(0.5, 2.4, 'Kalemim nerede ya?'); v.soz(9.9, 11.4, 'Berke, elindeki ne?'); v.soz(11.5, 13.4, 'Aa. Bu mu?');
    },
  });

  /* ---------- YENİ VİDEO 11: HAMBURGER ---------- */
  const KAT = [['ekmek', 13], ['kofte', 10], ['peynir', 4], ['marul', 6], ['domates', 7], ['kofte', 10], ['sogan', 6], ['peynir', 4], ['marul', 6], ['domates', 7], ['ust', 22]];
  const kat = (v, ad, x, y) => {                                                 // bir malzeme (alt kenarı y)
    if (ad === 'ekmek') v.kutu(x - 31, y - 13, 62, 13, '#d99a4e', 6);
    else if (ad === 'kofte') { v.kutu(x - 32, y - 10, 64, 10, '#6b412b', 5); v.kutu(x - 26, y - 9, 40, 2, '#855339', 1); }
    else if (ad === 'peynir') { v.kutu(x - 32, y - 4, 64, 4, '#f7c53b', 1); v.sekil([x - 16, y - 1, x + 4, y - 1, x - 6, y + 7], '#f7c53b'); }
    else if (ad === 'marul') v.egri([x - 35, y - 1, x - 27, y - 8, x - 18, y, x - 9, y - 8, x, y, x + 9, y - 8, x + 18, y, x + 27, y - 8, x + 35, y - 1], '#79bb4c', 6);
    else if (ad === 'domates') { v.kutu(x - 29, y - 7, 58, 7, '#dc4335', 3.5); v.kutu(x - 22, y - 5, 44, 2, '#f08a72', 1); }
    else if (ad === 'sogan') { v.kutu(x - 27, y - 6, 54, 6, '#efe3f0', 3); v.kutu(x - 27, y - 4, 54, 1.6, '#b98ac0'); }
    else { v.c.fillStyle = '#d99a4e'; v.c.beginPath(); v.c.ellipse(x, y - 1, 33, 21, 0, Math.PI, 0); v.c.fill(); v.kutu(x - 33, y - 4, 66, 4, '#c98840', 2); for (let i = 0; i < 6; i++) v.elips(x - 20 + i * 8, y - 13 - Math.sin(i * 0.62) * 4, 2, 1.2, '#fbeecb', 0.4); }
  };
  V.film('yeni video 11', {
    sn: 15, kapak: 7.9, ortam: 'oda',
    ses: [[1.2, 'pop'], [2.5, 'pop'], [3.8, 'pop'], [5.1, 'pop'], [7.4, 'konus', 'defne', 0.7], [10.4, 'hisirti'], [11.4, 'su'], [12, 'gul', 'defne']],
    ciz(v, t) {
      const yak = v.ara(8.4, 9.6), kal = v.ara(8.8, 9.9) - v.ara(12.6, 13.4), TX = 350, TY = 262, isir = t > 10.4;
      v.kamera(v.karis(330, 360, yak), v.karis(188, 196, yak), 1.06 + yak * 0.42, () => {
        v.mutfak(); v.kutu(-60, 270, 760, 6, 'rgba(60,40,20,0.12)');
        const bas = 0.7, ad = 0.6, n = Math.floor((t - bas) / ad), pr = v.sinir((t - bas) / ad - n, 0, 1); let ust = TY - 4; const yer = [];
        KAT.forEach((k, i) => { yer.push(ust); ust -= k[1]; });
        const hh = n >= 0 && n < KAT.length, hedY = hh ? yer[n] - 8 : 236, elY = pr < 0.35 ? nokta(v, [TX - 40, Math.min(230, hedY + 10)], [258, 244], v.yum(pr / 0.35)) : nokta(v, [258, 244], [TX - 20, hedY - 6], v.yum(Math.min(1, (pr - 0.35) / 0.5)));
        const bx = v.karis(TX, 352, kal), dy = -kal * 24, yuk = TY - 4 - ust, ort = TY - 4 - yuk * 0.4 + dy;
        const yuzA = t > 11.5 && t < 12.6 ? 'sas' : t > 12.6 ? 'kahkaha' : 'gul';
        const A = { yon: t < 8 ? 0 : 1, yuz: yuzA, egil: t < 8 ? 0 : 0.06 + 0.1 * kal, bas: t < 8 ? v.dalga(1.5, 0.05) : 0, bakY: t < 8 ? 1.4 : 0 };
        const defne = { yon: -1, yuz: t > 11.7 ? 'kahkaha' : t > 6.4 ? 'sas' : 'gul', konus: t > 7.4 && t < 8.3, bas: -0.1 * v.ara(3, 7), b: 1.12 };
        kisi(v, 'defne', 500, 312, defne, t > 11.4 && t < 12.6 ? [450, 226] : [474, 256], [486, 256]);
        const govde = () => kisi(v, 'abla', 292, 346, A, t < 8 ? (hh ? elY : [TX - 46, 226]) : [bx - 6, ort + 26], t < 8 ? [252, 256] : [bx - 16, ort + 34]);
        const masa = () => { v.kutu(110, 258, 440, 15, '#a8764a', 4); v.kutu(130, 273, 12, 120, '#80552f'); v.kutu(520, 273, 12, 120, '#80552f'); v.elips(TX, TY - 1, 50, 6, '#fff'); v.elips(TX, TY - 2, 36, 3.6, '#e4e7ea');
          v.kutu(424, 204, 34, 56, 'rgba(190,225,240,0.55)', 4); v.kutu(427, 222, 28, 35, 'rgba(230,120,60,0.75)', 3);            // bardak
          v.elips(212, 258, 50, 8, '#e9edf0'); for (let i = 0; i < 4; i++) v.elips(182 + i * 15, 252, 10, 7, ['#79bb4c', '#dc4335', '#79bb4c', '#f7c53b'][i]); };
        govde(); masa();
        const burger = () => { KAT.forEach((k, i) => { if (i > n || (i === n && pr < 0.35)) return; if (k[0] === 'domates' && i === 9 && isir) return; let x = bx + (v.rs(i) - 0.5) * 5, y = yer[i] + dy; if (i === n && pr < 0.85) { x = elY[0] + 20; y = elY[1] + 10; } kat(v, k[0], x, y); }); };
        v.c.save(); if (isir) { v.c.beginPath(); v.c.rect(-60, -60, 760, 480); for (let i = 0; i < 3; i++) { v.c.moveTo(bx - 24, ust + 20 + dy + i * 13); v.c.arc(bx - 34, ust + 20 + dy + i * 13, 10 + (i === 1 ? 3 : 0), 0, 7); } v.c.clip('evenodd'); }
        burger(); v.c.restore();
        if (t >= 8) { v.cizgi([bx - 30, ort + 26, bx + 4, ort + 20], '#f0c3a0', 9); v.cizgi([bx - 28, ort + 40, bx + 6, ort + 36], '#e8b893', 9); }
        if (isir) { const k = v.ara(10.4, 11), d = v.sinir((t - 11) / 0.4, 0, 1), x = v.karis(bx, bx + 44, k) + d * 4, y0 = yer[9] - 24; v.grup(Math.min(x, 392), v.karis(y0, TY - 1, d * d), { aci: k * 0.35 * (1 - d) }, () => kat(v, 'domates', 0, 0)); if (t > 11.4) v.duman(392, TY - 4, 0.25, 11.4, '230,110,90'); }
      });
      v.soz(7.3, 8.7, 'Bardağı geçti abla!'); v.soz(11.8, 13.6, 'Domates kaçtı!');
    },
  });

  /* ---------- IŞIK GÖSTERİSİ ---------- */
  const AMPUL = []; for (let j = 0; j < 6; j++) { const w = [52, 92, 118, 126, 112, 70][j]; for (let i = 0; i < 11; i++) { const q = i / 10 * 2 - 1; AMPUL.push([430 + q * w, 62 + j * 31 + (1 - q * q) * 14, j, i]); } }
  V.film('ışık gösterisi', {
    sn: 16, kapak: 12, salla: 0.6, ortam: 'gece',
    ses: [[1.2, 'konus', 'defne', 0.4], [2, 'konus', 'defne', 0.4], [2.8, 'bagir', 'defne'], [3.4, 'pop'], [5, 'konus', 'abla', 0.8], [8.6, 'gicir'], [9.3, 'gicir'], [10, 'nota', 76, 1.2]],
    ciz(v, t) {
      const y1 = v.ara(3.4, 4.1), y2 = v.ara(9.9, 11), sicak = y1 * 0.4 + y2 * 0.6, yk = v.ara(11, 15);
      v.kamera(v.karis(320, 340, yk), v.karis(184, 176, yk), 1.02 + yk * 0.1, () => {
        v.gece(252, '#26412f'); v.tepe(256, 26, '#1b2440', 4); v.kutu(-60, 120, 130, 150, '#3b4058'); v.sekil([-80, 124, 90, 124, 40, 66, -40, 66], '#2b2f45'); v.kutu(8, 156, 40, 44, '#f1c877', 2); v.cizgi([28, 156, 28, 200], '#3b4058', 3); v.isik(28, 178, 90, '255,205,120', 0.25);
        for (let i = 0; i < 40; i++) { const x = v.rs(i) * 660 - 10, q = 266 + v.rs(i + 60) * 100; v.cizgi([x, q, x + 3, q - 7], 'rgba(130,180,130,0.22)', 1.6); }
        v.isik(430, 300, 300, '255,205,120', 0.42 * sicak);
        // ağaç ve lambalar
        const yap = v.koyu('#2f5a3c', 0.25 - sicak * 0.3), yap2 = v.koyu('#2f5a3c', 0.4 - sicak * 0.3); v.golge(430, 306, 90); v.sekil([410, 306, 418, 190, 444, 190, 452, 306], '#4a3527');
        for (const [a, b, r] of [[352, 176, 58], [508, 176, 58], [366, 116, 56], [494, 116, 56], [430, 186, 62]]) v.daire(a, b, r, yap2); for (const [a, b, r] of [[430, 86, 60], [396, 144, 60], [464, 144, 60]]) v.daire(a, b, r, yap);
        for (let j = 0; j < 6; j++) { const n = []; for (let i = 0; i < 11; i++) { const a = AMPUL[j * 11 + i]; n.push(a[0], a[1]); } v.egri(n, 'rgba(15,25,20,0.7)', 1.5); }
        AMPUL.forEach((a, i) => { const g = a[3] < 5 || (a[3] === 5 && a[2] % 2) ? y1 : v.sinir(y2 * 1.7 - v.rs(i) * 0.7, 0, 1), r = [['255,206,110', '#ffd884'], ['255,140,110', '#ff9a80'], ['140,210,255', '#a4dcff'], ['170,235,150', '#b9f0a4']][i % 4]; if (g > 0) v.isik(a[0], a[1], 20, r[0], 0.6 * g * (0.9 + 0.1 * Math.sin(t * 2 + i))); v.daire(a[0], a[1], 3.6, g > 0.4 ? r[1] : '#5b6a6a'); });
        v.isik(430, 150, 230, '255,215,140', 0.2 * sicak);
        // uzatma kablosu, priz
        v.egri([60, 300, 120, 316, 180, 304, 236, 322], '#d8772f', 3); v.kutu(232, 314, 34, 13, '#e9e9e6', 3); v.egri([410, 300, 360, 330, 320, 316, 288, y1 > 0 ? 321 : 318], '#1d2a24', 3);
        const bx = v.kare([[5.8, 312], [7.6, 494], [11.2, 494], [12.6, 560]]), sik = t > 7.8 && t < 10.2, yur = t > 5.8 && t < 7.6 || t > 11.2 && t < 12.6;
        if (t < 5.4) { const e = nokta(v, [292, 300], [276, 320], v.ara(3, 3.4)); kisi(v, 'baba', 318, 328, { yon: -1, comel: 1, egil: 0.34, yuz: t > 4.2 ? 'sas' : 'gul', bas: t > 4 ? -0.35 : 0.1 }, e); v.kutu(e[0] - 14, e[1] - 4, 15, 8, '#f4f4f0', 2); }
        else kisi(v, 'baba', bx, 328, { yon: t < 11.2 ? 1 : -1, yuru: yur ? t * 7 : undefined, yuz: sik ? 'ciddi' : t > 10 ? 'gul' : 'normal', bas: sik ? -0.25 : t > 12.6 ? -0.25 : 0 }, sik ? [534 + v.dalga(7, 3), 158] : null, sik ? [524, 166] : null);
        const say = (a) => t > a && t < a + 0.7, sus = t > 10.2, ka = say(1.2) || say(2) || say(2.8);
        v.kisi('anne', 88, 322, { yon: 1, yuz: sus ? 'gul' : t > 4 && t < 9 ? 'normal' : 'gul', bas: -0.12 - 0.08 * y2, sag: sus ? [10, -8] : undefined, sol: sus ? [16, -14] : undefined });
        v.kisi('abla', 154, 326, { yon: 1, yuz: sus ? 'sas' : t > 4.4 ? 'normal' : 'gul', konus: t > 5 && t < 6, sag: t > 4.8 && t < 6.4 ? [46, 24] : [6, -56], bas: -0.1 - 0.08 * y2 });
        v.kisi('defne', 210, 332, { yon: 1, b: 1.05, yuz: t > 4.2 && t < 9.9 ? 'uzgun' : sus ? 'sas' : 'gul', konus: ka, sag: t < 3.6 ? [20 + (ka ? 8 : 0), 30 + (ka ? 18 : 0)] : sus ? [10, -10] : [4, -56], sol: t < 3.6 && t > 2.8 ? [6, 52] : undefined, bas: -0.12 - 0.12 * y2 });
        if (sicak > 0) v.isik(150, 230, 190, '255,205,130', 0.13 * sicak);
      });
      v.soz(1.1, 1.9, 'Bir…'); v.soz(1.9, 2.7, 'İki…'); v.soz(2.7, 3.7, 'Üç!'); v.soz(4.9, 6.7, 'Yarısı yanmıyo baba.');
    },
  });

  /* ---------- YENİ VİDEO 12: KIZAK ---------- */
  const kardanAdam = (v, x, y, b) => v.grup(x, y, { b: b }, () => {
    v.elips(0, 0, 44, 8, 'rgba(90,110,150,0.25)'); v.cizgi([-20, -72, -52, -92, -60, -106], '#6b4a32', 4); v.cizgi([-52, -92, -64, -92], '#6b4a32', 3); v.cizgi([20, -72, 52, -90, 62, -86], '#6b4a32', 4); v.cizgi([52, -90, 56, -104], '#6b4a32', 3);
    v.daire(0, -28, 32, '#fafcff'); v.daire(0, -72, 25, '#fafcff'); v.daire(0, -110, 20, '#fafcff'); v.elips(10, -26, 18, 26, 'rgba(150,175,210,0.18)'); v.kutu(-22, -98, 44, 9, '#d8483a', 4); v.kutu(8, -94, 9, 30, '#c03a2e', 3);
    v.daire(-8, -114, 2.8, '#22242c'); v.daire(5, -114, 2.8, '#22242c'); v.sekil([-3, -110, -28, -104, -2, -104], '#ef8a2f'); for (let i = 0; i < 3; i++) v.daire(-2, -78 + i * 13, 2.8, '#22242c');
  });
  const bere = (v, r) => () => { v.elips(0, -11, 28, 19, r); v.kutu(-28, -13, 56, 9, v.koyu(r, 0.15), 4); v.daire(0, -31, 7, '#fff'); };
  V.film('yeni video 12', {
    sn: 14, kapak: 4.1, salla: 1.3, ortam: 'ruzgar',
    ses: [[1.6, 'ruzgar'], [3, 'bagir', 'kerem'], [5, 'carp'], [5.1, 'hisirti'], [6.4, 'konus', 'ela', 0.8], [8.2, 'pop'], [9.8, 'pop'], [10.6, 'gul', 'berke'], [11.6, 'konus', 'kerem', 0.6]],
    ciz(v, t) {
      const p = v.sinir((t - 1.3) / 3.7, 0, 1), kx = v.karis(10, 440, p * p * 0.65 + p * 0.35), yer = (x) => 128 + 176 * v.yum(v.sinir((x + 40) / 390, 0, 1)), carp = t >= 5, yak = v.ara(5.6, 7.4);
      v.kamera(v.karis(320, 418, yak), v.karis(180, 214, yak), 1 + yak * 0.34, () => {
        v.gok('#a8c8e2', '#eef5fa', 230); v.dag(130, 240, 380, 150, '#a9bfd6', 1); v.dag(470, 240, 420, 120, '#b9ccdf', 1); for (let i = 0; i < 9; i++) v.cam(250 + i * 52, 252 + v.rs(i) * 12, 0.7 + v.rs(i + 4) * 0.35, '#4d7a68');
        const n = [-60, 128]; for (let x = -40; x <= 700; x += 20) n.push(x, yer(x)); n.push(700, 420, -60, 420); v.sekil(n, '#f4f8fd'); const g = []; for (let x = -60; x <= 700; x += 20) g.push(x, yer(x) + 3); v.cizgi(g, '#fff', 6); v.elips(120, 350, 240, 36, 'rgba(190,208,232,0.35)'); v.elips(560, 356, 200, 20, 'rgba(190,208,232,0.4)');
        if (p > 0) { const z = []; for (let x = -40; x < Math.min(kx, 420); x += 12) z.push(x, yer(x) + 9); if (z.length > 4) v.cizgi(z, 'rgba(150,175,210,0.6)', 2.5); }
        const a = Math.atan2(yer(kx + 12) - yer(kx - 12), 24), K = { ust: '#2f7f9a' };
        const mz = t > 5 && t < 9.8 ? 'sas' : 'kahkaha', kos = v.ara(6, 7.2);
        v.kisi('ela', v.karis(612, 594, kos), 330, { yon: -1, kiy: { ust: '#7b4fa0' }, yuz: t < 4.4 ? 'gul' : mz, konus: t > 6.4 && t < 7.4, sag: t < 4.6 ? [24, 44 + v.dalga(8, 8)] : t < 7 ? [30, 10] : [16, -26], kafaUstu: bere(v, '#e2574c') });
        if (!carp) {
          kardanAdam(v, 482, 312, 1.02);
          v.grup(kx, yer(kx) + 4, { aci: a }, () => { v.kutu(-46, -12, 92, 6, '#b5703a', 3); v.egri([44, -9, 58, -12, 54, -24], '#8a4f28', 4); v.cizgi([-44, -1, 48, -1], '#8a4f28', 3.4); for (const q of [-28, 0, 28]) v.cizgi([q, -8, q, -2], '#8a4f28', 3); v.kisi('kerem', -26, -10, { yon: 1, yerde: 1, kiy: K, egil: -0.1 * p, yuz: t > 3 ? 'sas' : 'gul', konus: t > 3 && t < 4.6, sag: t > 3.2 ? [30, 44 + v.dalga(12, 6)] : [44, -30], sol: t > 3.2 ? [10, 50 - v.dalga(12, 6)] : [40, -32], kafaUstu: bere(v, '#5fae5b') }); });
          if (p > 0.3) for (let i = 0; i < 8; i++) { const q = (t * 2.4 + i / 8) % 1; v.daire(kx - 40 - q * 50, yer(kx - 40 - q * 40) - 4 - Math.sin(q * 3) * 16 * v.rs(i), 4 * (1 - q) + 1, 'rgba(255,255,255,0.95)'); }
        } else {
          const g2 = t - 5, bk = v.sinir((t - 8.2) / 0.5, 0, 1), cik = v.ara(9.6, 10.3), kv = v.karis(424, 300, cik), kar = v.ara(5, 5.3);
          // kızak kayıp öteye gider
          v.grup(v.karis(440, 352, v.ara(5, 6)), 322, { aci: 0.1 + v.ara(5, 6) * 3 }, () => { v.kutu(-46, -6, 92, 6, '#b5703a', 3); v.egri([44, -3, 58, -6, 54, -18], '#8a4f28', 4); v.cizgi([-44, 6, 48, 6], '#8a4f28', 3.4); });
          const by = 286 - bk * 22 - Math.sin(bk * 3.14) * 16;
          if (cik > 0) v.kisi('kerem', 470, kv, { yon: 0, kiy: K, yuz: t > 11.4 ? 'kahkaha' : t > 10.6 ? 'gul' : 'sas', konus: t > 11.6 && t < 12.4, sag: t > 11.2 ? [30, 40 + v.dalga(8, 6)] : [30, -14], sol: t > 11.2 ? [-30, 40 - v.dalga(8, 6)] : [-30, -14], kafaUstu: () => { bere(v, '#5fae5b')(); v.elips(-8, -26, 15, 6, '#fff'); v.elips(14, 14, 6, 3, '#fff'); v.elips(-20, 4, 5, 4, '#fff'); } });
          else if (bk > 0) v.grup(470, by + 14 + v.dalga(7, 1.5) * (t > 8.8 ? 1 : 0), { b: 0.92, aci: v.dalga(5, 0.08) }, bere(v, '#5fae5b'));
          // kar yığını (öndeki)
          v.grup(480, 326, { bx: kar, by: kar }, () => { v.elips(0, 0, 124, 13, 'rgba(150,175,210,0.35)'); v.egri([-122, 0, -84, -22, -48, -46, -10, -44, 24, -54, 66, -34, 98, -20, 120, 0], '#fbfdff', 0, true); v.elips(20, -10, 78, 14, 'rgba(170,192,222,0.28)'); v.cizgi([54, -34, 74, -66, 70, -78], '#6b4a32', 4); v.cizgi([74, -66, 86, -72], '#6b4a32', 3); v.sekil([-52, -26, -78, -20, -53, -18], '#ef8a2f'); v.kutu(-20, -24, 42, 8, '#d8483a', 4); });
          for (let i = 0; i < 16; i++) { const vx = (v.rs(i) - 0.45) * 260, vy = 120 + v.rs(i + 20) * 170, q = g2 * 1.1, X = 470 + vx * q, Y = 270 - vy * q + 190 * q * q; if (Y < 326) v.daire(X, Y, 5 + v.rs(i + 40) * 9, '#fff'); }
          v.duman(478, 290, 2.3, 5, '248,251,255'); if (cik > 0) v.duman(470, 280, 0.8, 9.7, '250,252,255');
        }
        v.kisi('berke', v.karis(364, 344, kos) - 330 * (1 - kos) + 0, 332, { yon: 1, yuru: kos > 0 && kos < 1 ? t * 9 : undefined, kos: 1, kiy: { ust: '#d8583a' }, yuz: mz, sag: t > 7.4 && t < 9.6 ? [40, -12] : undefined, kafaUstu: bere(v, '#3c6fb0') });
      });
      v.kar(34, 30); v.soz(3, 4.7, 'Çekil çekil çekil!'); v.soz(6.3, 7.8, 'Kerem, orda mısın?'); v.soz(11.5, 13.3, 'Bi daha!');
    },
  });

  /* ---------- ROBOT YAPIMI ---------- */
  V.film('robot yapımı', {
    sn: 16, kapak: 5.6, ortam: 'oda',
    ses: [[1, 'hisirti'], [3.2, 'gicir'], [4.6, 'gicir'], [6, 'gicir'], [7.6, 'konus', 'berke', 0.8], [9.4, 'konus', 'defne', 0.9], [12.2, 'pop'], [13, 'konus', 'defne', 0.9]],
    ciz(v, t) {
      const yak = v.ara(8.8, 10), RX = 372, cek = v.kare([[2.8, 0], [3.9, 1], [4.4, 1], [5, 0.15], [5.8, 1], [7, 1], [7.8, 0]]), ac = v.ara(12, 12.8);
      v.kamera(v.karis(330, 372, yak), v.karis(200, 206, yak), v.karis(1.16, 1.5, yak), () => {
        v.oda({ duvar: '#d8e2d4', pencere: 70, perde: '#7fa3b5' }); v.kutu(470, 92, 130, 9, '#a8764a', 2); for (let i = 0; i < 6; i++) v.kutu(480 + i * 15, 92 - 34 - v.rs(i) * 10, 12, 34 + v.rs(i) * 10, ['#c9503f', '#4a7ab5', '#f2b632', '#5f9a4a', '#8a5aa8', '#3aa0a0'][i]);
        v.elips(360, 326, 190, 20, 'rgba(180,90,80,0.35)');
        v.golge(540, 318, 40); v.kutu(508, 284, 62, 36, '#c99a62', 2); v.kutu(534, 284, 9, 36, '#dcb887'); v.grup(500, 318, { aci: -0.2 }, () => { v.kutu(-20, -8, 40, 8, '#b9bec6', 3); });     // artan koli, boru
        // robot: içinde Defne var
        const D = { yon: 0, b: 1.16, yuz: ac > 0.5 ? 'gul' : 'normal', konus: t > 9.4 && t < 10.8 || t > 13 && t < 14.4, sag: [10, -30], sol: [-10, -30] };
        const kolu = (x1, y1, x2, y2) => { v.cizgi([x1, y1, x2, y2], '#b9bec6', 15); const n = 6; for (let i = 1; i < n; i++) { const q = i / n, dx = x2 - x1, dy = y2 - y1, u = Math.hypot(dx, dy) || 1, X = x1 + dx * q, Y = y1 + dy * q; v.cizgi([X - dy / u * 7, Y + dx / u * 7, X + dy / u * 7, Y - dx / u * 7], '#8e949e', 2); } v.daire(x2, y2, 9, '#d98f3a'); v.daire(x2, y2, 4, '#a8672a'); };
        const kc = Math.PI * 0.62 + cek * Math.PI * 0.72, ex = RX - 44 + Math.cos(kc) * 52, ey = 256 + Math.sin(kc) * 52;
        v.kisi('defne', RX, 322, D); kolu(RX + 44, 256, RX + 66, 300);
        v.kutu(RX - 48, 238, 96, 64, '#c99a62', 3); v.kutu(RX - 48, 238, 96, 6, '#dbb078', 3); v.kutu(RX - 5, 244, 10, 58, '#dcb887');
        v.grup(RX + 2, 270, { aci: 0.05 }, () => { v.kutu(-11, -22, 22, 44, '#2d3038', 4); for (let i = 0; i < 9; i++) v.daire(-5.5 + (i % 3) * 5.5, -8 + Math.floor(i / 3) * 8, 2, i === 4 ? '#f2b632' : '#aab0ba'); v.daire(0, -16, 2.6, t % 2 < 1 ? '#e2574c' : '#a43a32'); }); v.kutu(RX - 16, 254, 36, 5, 'rgba(240,235,215,0.85)');
        v.grup(RX - 58 * ac * 0.2, 238 - ac * 62, { aci: -0.3 * ac + v.dalga(12, 0.02) * (t > 9.4 && t < 10.8 ? 1 : 0) }, () => {
          v.kutu(-36, -58, 72, 58, '#d1a56c', 4); v.kutu(-36, -58, 72, 6, '#e0ba85', 3); v.cizgi([0, -58, 0, -74], '#8e949e', 3); v.daire(0, -76, 5, '#e2574c');
          v.kutu(-23, -40, 46, 17, '#33261f', 4); if (ac < 0.2) for (const q of [-1, 1]) { const kirp = (t + 0.4) % 3.1 < 0.14; if (kirp) v.cizgi([q * 10 - 4, -31, q * 10 + 4, -31], '#f0c3a0', 2); else { v.elips(q * 10, -31.5, 5.4, 5.4, '#fff'); v.daire(q * 10 + v.dalga(1.4, 1.8), -31, 2.7, '#26202a'); } }
          v.kutu(-20, -16, 40, 9, '#8e949e', 2); for (let i = 0; i < 5; i++) v.cizgi([-15 + i * 7.5, -16, -15 + i * 7.5, -7], '#5b616c', 1.6);
        });
        if (ac > 0) { v.cizgi([RX - 30, 254, RX - 46, 214, RX - 48, 236 - ac * 62], '#f2b632', 9); v.cizgi([RX + 30, 254, RX + 42, 214, RX + 26, 236 - ac * 62], '#f2b632', 9); v.daire(RX - 48, 236 - ac * 62, 6, '#f0c3a0'); v.daire(RX + 26, 236 - ac * 62, 6, '#f0c3a0'); }
        // ip: robotun eli → duvardaki çivi → Berke'nin eli
        const CX = 292, CY = 122, bh = [250, 196 + cek * 40]; v.daire(CX, CY, 6, '#6b7078'); v.daire(CX, CY, 2.5, '#d5d8de');
        const ipte = t < 8;
        const J = kisi(v, 'berke', 222, 326, { yon: 1, egil: ipte ? cek * 0.16 : 0, konus: t > 7.6 && t < 8.8, yuz: t > 12.2 ? 'kahkaha' : cek > 0.5 ? 'gul' : 'normal' }, ipte ? bh : [254, 270], ipte ? [246, bh[1] + 12] : null);
        kolu(RX - 44, 256, ex, ey); v.cizgi([ex, ey, CX + 4, CY - 4], '#e8e2cf', 2); if (ipte) v.cizgi([CX - 5, CY - 2, J.sagEl[0], J.sagEl[1], J.sagEl[0] - 4, J.sagEl[1] + 40], '#e8e2cf', 2); else v.egri([CX - 5, CY - 2, CX - 10, 170, CX - 7, 226], '#e8e2cf', 2);
        const bnt = t < 2.6; kisi(v, 'abla', bnt ? 460 : v.kare([[2.6, 460], [3.4, 492]]), 326, { yon: -1, yuru: t > 2.6 && t < 3.4 ? t * 7 : undefined, yuz: t > 12.4 ? 'kahkaha' : 'gul', egil: bnt ? 0.2 : 0 }, bnt ? [RX + 50, 262 + v.dalga(5, 9)] : t > 4 && t < 7 ? [472, 214 + v.dalga(11, 4)] : null, bnt ? null : t > 4 && t < 7 ? [470, 222 - v.dalga(11, 4)] : null);
        if (bnt) { v.daire(RX + 54, 258 + v.dalga(5, 9), 9, '#e9dfc4'); v.daire(RX + 54, 258 + v.dalga(5, 9), 4, '#b9a77c'); }
      });
      v.soz(7.5, 9.2, 'Robot, senin adın ne?'); v.soz(9.3, 11.4, 'Defne. Şey… robot.'); v.soz(12.9, 15.2, 'İçerisi çok sıcak ya.');
    },
  });

  /* ---------- YENİ VİDEO 13: SABAH KOŞUSU ---------- */
  const martiDur = (v, x, y, yon) => v.grup(x, y, { bx: yon, by: 1 }, () => { v.cizgi([-2, -8, -2, 0], '#e8a33a', 2); v.cizgi([4, -8, 4, 0], '#e8a33a', 2); v.sekil([-14, -14, -32, -20, -14, -22], '#5c6470'); v.elips(0, -17, 17, 10, '#fbfbfa'); v.elips(-5, -19, 14, 6, '#aab4c0', -0.12); v.daire(14, -30, 8, '#fbfbfa'); v.egri([8, -20, 14, -26, 16, -30], '#fbfbfa', 9); v.sekil([20, -32, 32, -28, 20, -26], '#f0a63a'); v.daire(17, -32, 1.6, '#22242c'); });
  V.film('yeni video 13', {
    sn: 15, kapak: 11, ortam: 'deniz',
    ses: [[0.6, 'adim'], [1.2, 'adim'], [1.8, 'adim'], [2.4, 'adim'], [4.8, 'konus', 'baba', 1], [6.6, 'marti'], [8.4, 'marti'], [11.2, 'hisirti'], [11.8, 'konus', 'ben', 0.6]],
    ciz(v, t) {
      const g = v.ara(0, 12), yol = v.kare([[0, 0], [3.6, 760], [6.2, 1010]]), otur = t > 6.9, BX = 1330 - yol, gy = 168 - g * 66;
      v.gok('#6f7fb8', '#f7b98a', 176); v.c.globalAlpha = g; v.gok('#7fb9e4', '#fbe0b4', 176); v.c.globalAlpha = 1; v.isik(196, gy, 190, '255,214,130', 0.75); v.daire(196, gy, 25, '#fff0c0');
      v.bulut(420 + t * 2, 62, 0.9, 'rgba(255,226,205,0.85)'); v.bulut(90 + t * 1.4, 40, 0.6, 'rgba(255,226,205,0.8)'); v.tepe(182, 26, '#8d87ab', 3); v.deniz(178, '#e6ac88', '#4f7fa6');
      for (let i = 0; i < 9; i++) { const q = 184 + i * 8; v.cizgi([196 - 24 - i * 3 + v.dalga(2, 6, i), q, 196 + 24 + i * 3 + v.dalga(2, 6, i), q], 'rgba(255,238,190,0.5)', 2.4); }
      // kordon: korkuluk, taşlar, lambalar
      v.kutu(-60, 262, 760, 160, '#c9bfae'); v.kutu(-60, 262, 760, 7, '#e3dac9'); for (let i = 0; i < 12; i++) { const x = ((i * 70 - yol) % 840 + 840) % 840 - 80; v.cizgi([x, 270, x - 26, 362], 'rgba(90,75,60,0.18)', 2); v.kutu(x, 222, 5, 42, '#5b6b78'); } v.kutu(-60, 220, 760, 5, '#5b6b78', 2); v.kutu(-60, 240, 760, 3, '#5b6b78');
      for (let i = 0; i < 3; i++) { const x = ((i * 420 + 200 - yol) % 1260 + 1260) % 1260 - 160; v.kutu(x, 84, 6, 180, '#43505c'); v.kutu(x - 10, 74, 26, 14, '#f4e4b8', 5); }
      for (let i = 0; i < 4; i++) { const p = t * 0.5 + i * 1.7; v.marti(430 + Math.sin(p) * 130 - i * 26, 92 + Math.sin(p * 1.4 + i) * 26 + i * 13, 0.75 + i * 0.12, i); }
      // bank
      if (BX < 760) { v.golge(BX, 326, 110); v.kutu(BX - 100, 226, 200, 11, '#a8703f', 3); v.kutu(BX - 100, 243, 200, 11, '#a8703f', 3); if (!otur) v.kutu(BX - 102, 262, 204, 10, '#b87c49', 3); for (const q of [-84, 78]) { v.kutu(BX + q, 224, 7, 102, '#3f4650', 2); } }
      const yurek = v.ara(6.2, 6.9), kosu = t < 3.8, ev = kosu ? t * 10 : 38 + (t - 3.8) * 6, ter = { alt: '#3a4a6a' };
      if (!otur) {
        const dur = t > 6.2; v.kisi('ben', v.karis(372, 372, yurek), 322, { yon: 1, yuru: dur ? undefined : ev + 1, kos: kosu, yuz: kosu ? 'gul' : 'uzgun', egil: kosu ? 0 : 0.14, kiy: ter });
        v.kisi('baba', 250, 326, { yon: 1, yuru: dur ? undefined : ev, kos: kosu, yuz: kosu ? 'gul' : 'uzgun', konus: t > 4.8 && t < 6, egil: kosu ? 0 : 0.3, sag: kosu ? undefined : [14, -52], kiy: { ust: '#d8703a', alt: '#2f3947' } });
        if (!kosu) for (let i = 0; i < 3; i++) { const p = (t * 1.2 + i / 3) % 1; v.elips(302 + p * 14, 134 + p * 34 + i * 4, 2, 3.4, 'rgba(150,205,240,' + (1 - p) + ')'); }
      } else {
        const tel = v.ara(8, 8.8), sh = v.dalga(1.2, 10);
        const B = kisi(v, 'baba', BX - 46, 326, { yon: 0, otur: 60, yuz: t > 11 ? 'gul' : t < 8 ? 'uzgun' : 'gul', bas: 0.05 * v.dalga(1), kiy: { ust: '#d8703a', alt: '#2f3947' } }, t > 11.6 ? [BX + 4, 196] : [BX - 24, 262], [BX - 72, 262]);
        const J = kisi(v, 'ben', BX + 42, 326, { yon: 0, otur: 60, yuz: t > 11.2 ? 'sas' : 'gul', konus: t > 11.8 && t < 12.6, bakX: tel * 1.6, bakY: -tel }, nokta(v, [BX + 60, 262], [BX + 82, 202 - sh * 0.6 + v.ara(11, 11.6) * 24], tel), [BX + 26, 262]); void B;
        if (tel > 0.1) telefon(v, J.sagEl[0] + 3, J.sagEl[1] - 10, 0.12);
      }
      if (otur) { v.kutu(BX - 102, 270, 28, 9, '#b87c49', 3); v.kutu(BX + 74, 270, 28, 9, '#b87c49', 3); v.kutu(BX - 18, 270, 36, 9, '#b87c49', 3); }
      // martı gelip korkuluğa konar
      const kon = v.ara(10, 11.4); if (kon > 0 && kon < 1) v.marti(v.karis(660, 470, kon), v.karis(70, 200, kon), 1.3, 1); else if (kon >= 1) martiDur(v, 470 + v.ara(12.8, 13.6) * -14, 220, -1);
      v.soz(4.7, 6.6, 'Bugünlük bu kadar koşu yeter.'); v.soz(11.7, 13.6, 'Bu bize poz veriyo.');
    },
  });

  /* ---------- YENİ VİDEO 14: SICAK HAVA BALONU ---------- */
  /* Yukarıdan görünen tarlalar: h metre yükseklikten gerçek perspektif. Yatay çizgi hep y = u. */
  const tarlalar = (v, h, u, kay) => {
    const f = 400, S = 60, RENK = ['#9cc765', '#d9c25f', '#7fb356', '#c9d879', '#b98f55', '#8fbf6a', '#e3d07a'], zn = Math.max(3, f * h / 150), zs = Math.max(320, Math.sqrt(f * h * S)), c = v.c;
    c.fillStyle = v.gecis(u, u + 120, '#b9cf98', '#94bd66'); c.fillRect(-60, u, 760, 300);
    for (let k = Math.floor(zs / S); k >= Math.floor(zn / S); k--) {
      const z1 = Math.max(zn, k * S), z2 = (k + 1) * S, y1 = u + f * h / z1, y2 = u + f * h / z2, en = 390 * z2 / f;
      for (let i = Math.floor((kay - en) / S); i <= (kay + en) / S; i++) { const a = i * S - kay, b = a + S - S * 0.05, q = (z) => (a2) => 320 + f * a2 / z, p = q(z1), r = q(z2); v.sekil([p(a), y1, p(b), y1, r(b), y2, r(a), y2], RENK[Math.floor(v.rs(i * 7.3 + k * 13.1) * 7)]); }
    }
    for (let i = 47; i >= 0; i--) {                                             // ağaçlar ve tek tük evler, uzaktan yakına
      const z = 26 + i * i * 0.5 + i * 6, x = 320 + f * ((v.rs(i) - 0.5) * (z * 1.7 + 60) + (v.rs(i + 80) - 0.5) * 380 - kay) / z, y = u + f * h / z, b = f * 6.5 / z / 138; if (z < zn || x < -120 || x > 760) continue;
      if (i % 9 === 4) { const e = f * 5 / z; v.kutu(x - e, y - e, e * 2, e, '#f0e4cf'); v.sekil([x - e * 1.2, y - e, x, y - e * 1.9, x + e * 1.2, y - e], '#c8604a'); }
      else if (b > 0.12) v.agac(x, y, b, '#5b9a4c'); else v.elips(x, y - b * 60, b * 45, b * 62, '#4f8a45');
    }
    c.fillStyle = v.gecis(u, u + 46, 'rgba(235,238,232,0.85)', 'rgba(235,238,232,0)'); c.fillRect(-60, u, 760, 46);
  };
  const ucanBalon = (v, x, y, b, r, r2) => v.grup(x, y, { b: b }, () => { v.egri([-9, 62, -40, 26, -44, -10, -30, -44, 0, -54, 30, -44, 44, -10, 40, 26, 9, 62], r, 0, true); v.egri([-4, 62, -16, 20, -18, -10, -12, -44, 0, -54, 12, -44, 18, -10, 16, 20, 4, 62], r2, 0, true); v.cizgi([-8, 62, -6, 76], '#7a5a3a', 1.4); v.cizgi([8, 62, 6, 76], '#7a5a3a', 1.4); v.kutu(-8, 75, 16, 12, '#8f6538', 2); });
  V.film('yeni video 14', {
    sn: 16, kapak: 10.6, salla: 1.1, ortam: 'ruzgar',
    ses: [[1, 'ruzgar'], [1.6, 'gul', 'defne'], [3.6, 'ruzgar'], [4.6, 'konus', 'ben', 0.8], [8.2, 'bagir', 'abla'], [9, 'ruzgar'], [14.3, 'carp'], [14.9, 'konus', 'ben', 0.4]],
    ciz(v, t) {
      const h = Math.exp(v.kare([[1.2, 0.5], [4.4, 2.4], [8, 4.75], [10.6, 4.75], [14.3, 0.5]])), kay = 260 * v.ara(3, 13), sars = v.sinir((t - 14.3) / 0.5, 0, 1), zip = Math.sin(sars * Math.PI) * -7, U = 118;
      v.gok('#7cb4e2', '#fbe6c4', 125); v.bulut(90 + t * 3, 52, 0.8); v.bulut(560 + t * 2, 84, 0.55); v.dag(150, U + 2, 330, 34, '#a9b7cf'); v.dag(470, U + 2, 380, 26, '#b7c2d4');
      tarlalar(v, h, U, kay);
      ucanBalon(v, 372 - t * 3, 74 - v.ara(2, 9) * 20, 0.62, '#4a9fd0', '#f4ead2'); ucanBalon(v, 118 + t * 2, 92, 0.34, '#f2b632', '#d8583a');
      const asagi = (k, X, Z, o) => { const y = U + 400 * h / Z; if (y < 330) v.kisi(k, 320 + 400 * (X - kay) / Z, y, Object.assign({ b: 0.33 * 11 / Z, yon: 0, yuz: 'gul' }, o)); };
      if (t < 6) { asagi('baba', 0.5, 11, { sag: [16, 50 + v.dalga(7, 8)] }); asagi('defne', 1.9, 10.6, { sag: [18, 48 + v.dalga(9, 8)], sol: [-18, 48 - v.dalga(9, 8)], yuz: 'kahkaha' }); }
      // sepet: arka kenar, halatlar, ocak
      v.grup(0, zip, {}, () => {
        for (const [a, b] of [[34, 196], [606, 444]]) { v.cizgi([a, 214, b, 12], '#c9a878', 5); v.cizgi([a, 214, a + (a < 320 ? 60 : -60), 12], '#b08d5e', 3); }
        const yan = v.sinir(Math.sin(Math.min(t, 15) * 1.25 - 0.4) * 5 - 2.2, 0, 1) * (t < 11.6 ? 1 : 0); if (yan > 0) { v.isik(320, 6, 150, '255,170,70', 0.5 * yan); v.elips(320, -6, 17, 34 * yan, '#f0892e'); v.elips(320, 2, 9, 22 * yan, '#fde08a'); }
        v.kutu(188, 8, 264, 9, '#8d939c', 4); v.kutu(292, 14, 56, 18, '#6b7078', 4); v.kutu(304, 6, 32, 10, '#50555e', 3); v.cizgi([470, 12, 474, 128], '#d8473a', 3);
        v.kutu(-60, 214, 760, 96, '#a87a42'); for (let r = 0; r < 11; r++) for (let i = 0; i < 36; i++) v.egri([-60 + i * 22 + (r % 2) * 11, 228 + r * 8, -49 + i * 22 + (r % 2) * 11, 222 + r * 8, -38 + i * 22 + (r % 2) * 11, 228 + r * 8], r % 2 ? '#d9b274' : '#cda363', 5); v.kutu(-60, 204, 760, 18, '#6d4327', 9); v.kutu(-60, 207, 760, 4, 'rgba(255,255,255,0.16)');
        v.kutu(-60, 308, 760, 120, '#8a5f36'); for (let i = 0; i < 4; i++) v.cizgi([-60, 318 + i * 13, 700, 318 + i * 13], 'rgba(50,25,10,0.22)', 2);
        v.golge(500, 332, 34); v.golge(224, 334, 32);
        kisi(v, 'komsu', 504, 330, { yon: -1, yuz: 'gul', bas: yan * -0.14, kiy: { ust: '#4e6a58', biyik: 1 }, kafaUstu: () => { v.elips(0, -12, 27, 16, '#d8bf8e'); v.elips(14, -10, 20, 4.5, '#b89c68'); } }, yan > 0 ? [474, 134 + yan * 8] : [494, 236]);
        // abla: önce elleri gözünde, sonra bir aralıktan bakar, sonra telefonunu çıkarır
        const kapa = 1 - v.ara(7.4, 8.1), bak = v.ara(6.2, 6.7), tel = v.ara(9.3, 10.2), cep = v.ara(8.7, 9.2), X = 224, Y = 332;
        if (t < 8.6) { const tir = v.dalga(17, 1) * kapa; v.kisi('abla', X, Y, { yon: 0, yuz: kapa > 0.4 ? 'kork' : 'sas', bas: 0.05 * v.dalga(3) + 0.1 * bak * kapa, bakX: 2 * bak, sag: [v.karis(26, v.karis(-11, 2, bak), kapa) + tir, v.karis(-22, v.karis(37, 22, bak), kapa)], sol: [v.karis(-26, 11, kapa) + tir, v.karis(-22, 37, kapa)] }); }
        else { const H = nokta(v, nokta(v, [250, 210], [232, 244], cep), [292 + v.dalga(1.1, 7), 176 + v.dalga(1.6, 4)], tel), j = kisi(v, 'abla', X, Y, { yon: 1, yuz: t > 14.9 ? 'gul' : 'kahkaha', egil: 0.1 * tel, bas: 0.02 }, H, tel > 0.9 ? [H[0] - 6, H[1] + 7] : [252, 206]); if (t > 9.25) { telefon(v, j.sagEl[0] + 4, j.sagEl[1] - 10, 0.1); v.daire(j.sagEl[0], j.sagEl[1] + 1, 6, '#f0c3a0'); } }
      });
      v.soz(4.5, 6.3, 'Abla aç gözünü, düşmüyoruz.'); v.soz(8.1, 9.5, 'Oha, çok güzelmiş!'); v.soz(14.8, 16, 'Abla, indik.');
    },
  });

  /* ---------- YENİ VİDEO 15: PAZAR ---------- */
  /* Kamerayı tutan "ben"in alttan uzanan eli; f: avuçtaki nesne (parmakların altında kalır) */
  const elim = (v, x, y, f, x0) => { v.cizgi([x0 || x + 60, 430, v.karis(x0 || x + 60, x, 0.6), v.karis(430, y, 0.6)], '#3f8f6b', 46); v.cizgi([v.karis(x0 || x + 60, x, 0.6), v.karis(430, y, 0.6), x + 4, y + 14], '#ecbd98', 27); v.elips(x, y + 6, 23, 19, '#ecbd98'); if (f) f(); for (let i = 0; i < 4; i++) v.cizgi([x - 21 + i * 4, y + 10 - i * 5, x - 10 + i * 5, y + 6 - i * 4], i % 2 ? '#e6b48d' : '#ecbd98', 9); v.cizgi([x + 21, y + 12, x + 12, y + 1], '#e6b48d', 11); };
  const domat = (v, x, y, r) => { v.daire(x, y, r, '#dc4335'); v.elips(x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.18, 'rgba(255,255,255,0.5)'); v.sekil([x - r * 0.5, y - r * 0.8, x, y - r * 0.55, x + r * 0.5, y - r * 0.8, x, y - r * 1.15], '#4c8f3f'); };
  const elma = (v, x, y, r) => { v.elips(x - r * 0.32, y, r * 0.75, r, '#c9362f'); v.elips(x + r * 0.32, y, r * 0.75, r, '#c9362f'); v.elips(x - r * 0.4, y - r * 0.35, r * 0.18, r * 0.28, 'rgba(255,255,255,0.5)', 0.4); v.cizgi([x, y - r * 0.8, x + r * 0.2, y - r * 1.35], '#6b4a2f', r * 0.18); v.elips(x + r * 0.55, y - r * 1.2, r * 0.4, r * 0.2, '#5a9a45', -0.4); };
  const maydanoz = (v, x, y, b, aci) => v.grup(x, y, { b: b, aci: aci || 0 }, () => { for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.13; v.cizgi([a * 14, 22, Math.sin(a) * 40, -14 - Math.cos(a * 2) * 12], '#6fae4a', 2.4); } for (let i = 0; i < 17; i++) { const a = (v.rs(i) - 0.5) * 1.5, r = 24 + v.rs(i + 30) * 26; v.daire(Math.sin(a) * r, 6 - Math.cos(a) * r, 7 + v.rs(i + 9) * 3, i % 2 ? '#4a9440' : '#5fab4d'); } v.kutu(-7, 9, 14, 5, '#e6d9b0', 2); });
  const poset = (v, x, y, b, dolu, sal) => v.grup(x, y, { b: b, aci: sal || 0 }, () => { for (let i = 0; i < dolu; i++) domat(v, -14 + (i % 4) * 9.5, 58 - Math.floor(i / 4) * 11, 7.5); v.egri([0, 0, -8, 12, -24, 34, -22, 68, 0, 72, 22, 68, 24, 34, 8, 12, 0, 0], 'rgba(228,238,244,0.34)', 0, true); v.egri([-3, 4, -9, 22, -12, 60], 'rgba(255,255,255,0.75)', 2); v.egri([4, 4, 10, 24, 9, 56], 'rgba(140,160,175,0.35)', 1.6); });
  V.film('yeni video 15', {
    sn: 16, kapak: 8.1, ortam: 'kalabalik',
    ses: [[1.4, 'pop'], [2.6, 'hisirti'], [3.2, 'konus', 'komsu', 1.2], [4.9, 'konus', 'dede', 0.8], [6.2, 'hisirti'], [8, 'konus', 'komsu', 0.5], [11, 'konus', 'ben', 0.9], [13.2, 'konus', 'dede', 0.7]],
    ciz(v, t) {
      if (t < 9.8) {
        // tezgâh sahnesi
        v.gok('#8cc4ea', '#eaf5fa', 200); for (let i = 0; i < 5; i++) { v.kutu(-50 + i * 150, 60 + v.rs(i) * 30, 130, 190, ['#e6d2b2', '#d9b79a', '#cfd6cf', '#e9dcc0', '#d8c0a8'][i]); for (let k = 0; k < 4; k++) v.kutu(-30 + i * 150 + (k % 2) * 56, 110 + (k > 1 ? 58 : 0), 28, 34, '#8ba3b0', 2); }
        v.kutu(-60, 244, 760, 180, '#b9b2a6'); for (let i = 0; i < 9; i++) v.elips(v.rs(i) * 640, 262 + v.rs(i + 20) * 90, 30, 4, 'rgba(80,70,60,0.1)');
        for (let i = 0; i < 2; i++) { const x = (t * 34 + i * 330) % 800 - 80; v.kisi(i ? 'anneanne' : 'ela', i ? 640 - x : x, 262, { b: 0.62, yon: i ? -1 : 1, yuru: t * 6 + i }); }
        v.cizgi([214, 60, 214, 300], '#7a5a40', 6); v.cizgi([612, 60, 612, 300], '#7a5a40', 6);
        const ver = v.ara(7.1, 7.9) - v.ara(8.9, 9.4), kn = t > 3.2 && t < 4.7, al = v.ara(8.5, 9.1);
        const eh = nokta(v, [452, 212], [370, 236], ver), sat = { yon: ver > 0.05 ? 0 : -1, konus: kn || t > 7.9 && t < 8.7, yuz: 'gul', egil: 0, bas: v.dalga(2, 0.04), kiy: { onluk: '#4f7a57', biyik: 1, ust: '#c98a4a' } };
        const J = kisi(v, 'komsu', 428, 306, sat, null, null); void J;
        // kasalar: domates, elma, yeşillik
        v.kutu(196, 238, 440, 110, '#8f6a48'); for (let i = 0; i < 11; i++) v.kutu(198 + i * 40, 244, 36, 100, i % 2 ? '#a57e58' : '#9b744f', 2);
        const kasa = (x, w, f) => { v.sekil([x, 214, x + w, 214, x + w + 5, 246, x - 5, 246], '#c79a62'); f(); v.kutu(x - 6, 236, w + 12, 16, '#d8ad74', 3); };
        kasa(214, 126, () => { for (let i = 0; i < 18; i++) domat(v, 224 + (i % 9) * 13.5 + (i > 8 ? 5 : 0), i > 8 ? 230 : 216, 9); }); kasa(362, 112, () => { for (let i = 0; i < 14; i++) elma(v, 374 + (i % 7) * 15 + (i > 6 ? 4 : 0), i > 6 ? 230 : 217, 8.5); }); kasa(498, 118, () => { for (let i = 0; i < 5; i++) maydanoz(v, 514 + i * 22, 226, 0.62, v.rs(i) * 0.4 - 0.2); });
        for (let i = 0; i < 13; i++) { v.kutu(176 + i * 36, 44, 36, 34, i % 2 ? '#f6f1e4' : '#d8503f'); v.elips(194 + i * 36, 78, 18, 10, i % 2 ? '#f6f1e4' : '#d8503f'); } v.kutu(172, 38, 476, 9, '#a83c30', 3);
        // dede: al, çevir, bak, poşete at ya da geri koy
        const k = Math.floor((t - 0.6) / 2.1), p = (t - 0.6) / 2.1 - k, var1 = t > 0.6 && t < 6.9, R = [238 + k * 26, 214], G = [204, 172], N = k === 1 ? R : [150, 240];
        let e = [196, 240]; if (var1) e = p < 0.22 ? nokta(v, [170, 236], R, v.yum(p / 0.22)) : p < 0.42 ? nokta(v, R, G, v.yum((p - 0.22) / 0.2)) : p < 0.72 ? [G[0] + v.dalga(6, 3), G[1] + v.dalga(9, 2)] : p < 0.92 ? nokta(v, G, N, v.yum((p - 0.72) / 0.2)) : N;
        const j = kisi(v, 'dede', 146, 334, { yon: 1, egil: 0.1, bas: var1 && p > 0.4 && p < 0.72 ? 0.18 : 0, yuz: var1 && k === 1 && p > 0.5 ? 'uzgun' : t > 4.6 ? 'gul' : 'ciddi', konus: t > 4.9 && t < 5.9 }, e, [160, 246]);
        const at = (var1 ? [0, 1, 1, 2][k] : 2) + (var1 && k !== 1 && p > 0.92 ? 1 : 0); poset(v, j.solEl[0], j.solEl[1], 0.9, 3 + at); v.daire(j.solEl[0], j.solEl[1], 7, '#e8bd9a'); if (var1 && p > 0.2 && p < 0.92) { domat(v, j.sagEl[0] + 4, j.sagEl[1] - 9, 9.5); v.daire(j.sagEl[0], j.sagEl[1], 6, '#e8bd9a'); }
        // satıcı tezgâhın üstünden kameraya elma uzatır
        if (ver > 0.02) { v.cizgi([448, 172, v.karis(452, 422, ver), v.karis(204, 206, ver)], '#c98a4a', 15); v.cizgi([v.karis(452, 422, ver), v.karis(204, 206, ver), eh[0], eh[1]], '#eabf9d', 12); if (al < 0.4) elma(v, eh[0] - 5, eh[1] - 13, 9 + ver * 7); v.daire(eh[0], eh[1], 9 + ver * 2, '#eabf9d'); v.cizgi([eh[0] - 9, eh[1] - 3, eh[0] - 15, eh[1] - 10], '#eabf9d', 6); }
        if (t > 7.6) { const g = v.ara(7.6, 8.5), d = v.ara(8.9, 9.6), x = v.karis(350, 366, g), y = v.karis(420, 262, g) + d * 40; elim(v, x, y, al >= 0.4 ? () => elma(v, x, y - 13, 18) : null, 460); }
      } else {
        // dönüş yolu
        const yol = v.kare([[9.8, 0], [11.7, 190], [14, 190], [16, 390]]), yur = t < 11.6 || t > 14.1, iste = v.ara(11, 11.7) - v.ara(12.2, 12.7), uz = v.ara(12.7, 13.4), al = v.ara(13.7, 14.2);
        v.gok('#8cc4ea', '#f3efdf', 210); for (let i = 0; i < 7; i++) { const x = ((i * 170 - yol) % 1190 + 1190) % 1190 - 220, r = ['#e6d2b2', '#d9a98c', '#cfd9d2', '#ecdcb8', '#d8c0a8', '#c9d3dd', '#e4c3a4'][i]; v.kutu(x, 60 + v.rs(i) * 40, 164, 210, r); v.kutu(x - 4, 54 + v.rs(i) * 40, 172, 10, v.koyu(r, 0.2), 2); for (let k = 0; k < 2; k++) { v.kutu(x + 22 + k * 74, 116, 44, 52, '#fbf8f0', 3); v.kutu(x + 26 + k * 74, 120, 36, 44, '#86a7b8'); v.kutu(x + 20 + k * 74, 168, 48, 7, '#a86a48', 2); for (let q = 0; q < 4; q++) v.daire(x + 27 + k * 74 + q * 11, 165, 6, q % 2 ? '#e0506e' : '#5a9a45'); } v.kutu(x + 62, 196, 38, 70, v.koyu(r, 0.42), 3); }
        v.kutu(-60, 262, 760, 160, '#c3bbad'); v.kutu(-60, 262, 760, 8, '#a79f91'); for (let i = 0; i < 12; i++) { const x = ((i * 80 - yol) % 960 + 960) % 960 - 120; v.cizgi([x, 270, x - 34, 364], 'rgba(80,70,60,0.2)', 2); } v.cizgi([-60, 304, 700, 304], 'rgba(80,70,60,0.16)', 2);
        const sal = yur ? v.dalga(6, 0.1) : v.dalga(3, 0.03), DX = 236, durdu = t > 11.6 && t < 14.1;
        const S = uz > 0 && t < 14.1 ? nokta(v, [262, 250], [338, 214], uz - Math.max(0, al - 0.5) * 1.2) : null;
        const j = kisi(v, 'dede', DX, 330, { yon: 1, b: 1.08, yuru: yur ? t * 6 : undefined, egil: 0.05, yuz: t > 11.6 ? 'gul' : 'normal', konus: t > 13.1 && t < 14, bas: durdu ? -0.04 : 0, sol: [-10, -58] }, S);
        poset(v, j.solEl[0], j.solEl[1], 1.12, 12, sal); v.daire(j.solEl[0], j.solEl[1], 8, '#e8bd9a');
        if (S && al < 0.5) { maydanoz(v, j.sagEl[0] + 2, j.sagEl[1] - 12, 0.95, 0.15); v.daire(j.sagEl[0], j.sagEl[1], 8, '#e8bd9a'); } else if (t < 14) { maydanoz(v, j.sagEl[0], j.sagEl[1] - 6, 0.85, 0.5 + sal); v.daire(j.sagEl[0], j.sagEl[1], 8, '#e8bd9a'); }
        // benim elim: önce poşete uzanır, sonra maydanozla döner
        if (iste > 0) elim(v, v.karis(340, 292, iste), v.karis(430, 262, iste), null, 430);
        const g = v.ara(13, 13.8), gt = v.ara(14.2, 15); if (g > 0) { const x = v.karis(v.karis(420, 306, g), 420, gt), y = v.karis(v.karis(430, 226, g), 262, gt) + (yur ? v.dalga(6, 3) : 0); elim(v, x, y, al >= 0.5 ? () => maydanoz(v, x, y - 16, v.karis(0.95, 1.5, gt), 0.1 + v.dalga(3, 0.04)) : null, 500); }
      }
      v.karart(Math.max(0, 1 - Math.abs(t - 9.8) / 0.3));
      v.soz(3.1, 4.8, 'Bizim köy de oraya yakın.'); v.soz(10.9, 12.5, 'Poşeti ben taşıyayım dede.'); v.soz(13.1, 14.8, 'Sen şunu taşı bakalım.');
    },
  });

  /* ---------- YENİ VİDEO 16: AĞACA ÇIKMAK ---------- */
  V.film('yeni video 16', {
    sn: 16, kapak: 9.6, ortam: 'bahce',
    ses: [[0.6, 'hisirti'], [1.4, 'hisirti'], [2.2, 'hisirti'], [3, 'hisirti'], [4.2, 'bagir', 'berke'], [6.6, 'konus', 'berke', 1], [8.7, 'konus', 'ela', 0.9], [13, 'konus', 'kerem', 1]],
    ciz(v, t) {
      // dünya birimi: yer y=400, Berke'nin dalı y=178
      const p = v.kare([[0.3, 0], [3.4, 1]]), by = v.karis(398, 178, p), genis = v.ara(5.6, 6.8), my = v.karis(v.karis(318, 128, v.ara(0.8, 3.6)), 218, genis), z = v.karis(1.12, 0.84, genis);
      v.gok('#7cbdea', '#e2f3f6', 240); const kay = (218 - my) * 0.35; v.bulut(110 + t * 3, 70 + kay, 1); v.bulut(560 + t * 2, 110 + kay, 0.8);
      v.kamera(322, my, z, () => {
        v.c.fillStyle = '#a9d192'; v.c.beginPath(); v.c.moveTo(-200, 460); for (let x = -200; x <= 860; x += 20) v.c.lineTo(x, 318 - 24 * Math.sin(x * 0.008 + 1)); v.c.lineTo(860, 460); v.c.fill(); v.agac(40, 356, 0.9, '#6aa85a'); v.agac(640, 352, 1, '#6aa85a'); v.agac(560, 346, 0.7, '#7ab566');
        v.c.fillStyle = v.gecis(344, 460, '#8cc265', '#5c9a45'); v.c.fillRect(-200, 344, 1100, 260); for (let i = 0; i < 60; i++) { const x = v.rs(i) * 900 - 140, q = 352 + v.rs(i + 60) * 90; v.cizgi([x, q, x + 3, q - 8], 'rgba(40,90,40,0.28)', 1.8); }
        // büyük ağaç
        const G = '#7a5738', S = v.dalga(1.1, 3), yap = (a, b, r, k) => v.daire(a + S, b, r, v.koyu('#4f9550', k)); v.elips(350, 402, 130, 12, 'rgba(20,40,20,0.22)');
        yap(210, 40, 70, 0.2); yap(490, 40, 74, 0.2); yap(350, -10, 100, 0.16); yap(270, 0, 70, 0.1); yap(430, 0, 72, 0.1);
        v.sekil([296, 404, 322, 372, 326, 60, 376, 60, 380, 372, 410, 404], G); v.egri([336, 380, 340, 260, 334, 70], v.koyu(G, 0.15), 4); v.egri([362, 384, 358, 280, 364, 90], v.koyu(G, 0.12), 3);
        v.egri([334, 196, 280, 188, 220, 186, 150, 172], G, 17); v.egri([366, 130, 420, 112, 480, 116, 530, 92], G, 14); v.egri([334, 72, 280, 40, 236, 20], G, 12);
        v.cizgi([328, 268, 296, 258], G, 11); v.cizgi([372, 326, 404, 316], G, 10); for (const [a, b] of [[150, 166], [176, 158], [522, 88], [500, 100]]) { v.elips(a + S * 0.5, b, 20, 11, '#5aa158', 0.4); v.elips(a - 14 + S * 0.5, b + 7, 15, 8, '#4a8f4a', -0.4); }
        yap(300, -50, 60, 0); yap(400, -40, 66, 0);
        // Berke
        const f = t * 9;
        if (t < 3.5) kisi(v, 'berke', v.karis(276, 262, v.ara(3, 3.5)), by + (p > 0 ? 0 : 2), { yon: 1, yuz: 'gul', bas: -0.16, sag: [38, 22 + 20 * Math.sin(f)], sol: [38, 22 - 20 * Math.sin(f)], ayS: p > 0 && p < 1 ? [34, 14 + 13 * Math.sin(f)] : undefined, ayA: p > 0 && p < 1 ? [30, 14 - 13 * Math.sin(f)] : undefined });
        else if (t < 5.8) v.kisi('berke', 262, 178, { yon: 0, yuz: t > 5.3 ? 'normal' : 'kahkaha', konus: t > 4.1 && t < 4.8, sag: [44, 26], sol: [-26, 48 + v.dalga(9, 7)], bakY: t > 5.2 ? 2.4 : 0 });
        else {
          // çömelmiş, gövdeye sarılmış; bir ayağıyla aşağıda basacak yer arar
          const g = v.ara(6.4, 7), kez = t < 8.6 ? 0 : t < 9.8 ? 1 : t < 11.4 ? 2 : t < 13 ? 3 : 4, sag = kez % 2 === 0, bos = [v.kare([[6.4, 10], [7.2, 34], [8.2, -14], [8.8, 16], [9.6, 30], [10.4, -16], [11.4, 14], [12.4, 32], [13.4, -10], [14.4, 26], [16, 6]]) + v.dalga(5, 3), -40 * g + v.dalga(3.4, 6) * g], dal = [2, 0];
          v.kisi('berke', 282, 178, { yon: 1, comel: 1, egil: 0.12, yuz: t > 12.4 ? 'uzgun' : 'kork', bakX: -1, bakY: 2, bas: 0.3 + v.dalga(1.8, 0.08), konus: t > 6.6 && t < 7.7, sag: [42, 26], sol: [40, 4], ayS: sag ? bos : dal, ayA: sag ? dal : [bos[0] - 6, bos[1]] });
        }
        // aşağıdakiler tarif ediyor: biri bir yanı, öteki öbür yanı gösterir
        const e1 = v.dalga(3.2, 1), son = t > 14.2;
        v.kisi('ela', 150, 418, { yon: 1, yuz: t < 3 ? 'normal' : t < 5.6 ? 'gul' : 'ciddi', bas: -0.36 * v.ara(1, 3), konus: t > 8.6 && t < 10.2, sag: t > 4 && t < 5.4 ? [24, 50 + v.dalga(9, 6)] : t > 8.4 ? [44 * Math.sin(1.1 + 0.4 * e1), 34 + 14 * e1] : undefined, sol: son ? [10, 38] : undefined });
        v.kisi('kerem', 520, 420, { yon: -1, yuz: t > 12.8 ? 'gul' : t > 6 ? 'normal' : 'gul', bas: -0.36 * v.ara(1.3, 3.2), konus: t > 12.9 && t < 14.2, sag: t > 9.4 ? [40 + v.dalga(2.7, 8), 30 + v.dalga(3.6, 14)] : undefined });
        for (let i = 0; i < 5; i++) { const q = (t * 0.22 + i * 0.2) % 1, a = v.ara(1, 2); if (a > 0) v.elips(230 + i * 44 + Math.sin(q * 9 + i) * 20, 60 + q * 340, 6, 3.2, 'rgba(95,165,85,' + a * Math.min(1, (1 - q) * 5) + ')', q * 9 + i); }
      });
      v.soz(6.5, 8.4, 'Şimdi hangi ayağımı koyuyorum?'); v.soz(8.6, 10.6, 'Sol. Öbür sol!'); v.soz(12.8, 14.8, 'Yok, ilk dediğin soldu.');
    },
  });

  /* ---------- YENİ VİDEO 17: LİMON KONUŞUYOR ---------- */
  /* Muhabbet kuşu (x,y: tüneğe bastığı yer). o.gaga 0..1 açıklık, o.bas baş eğimi, o.kabar kanat */
  const limon = (v, x, y, b, o) => v.grup(x, y, { bx: b * (o.yon || 1), by: b }, () => {
    v.sekil([-8, 0, -20, 36, -14, 38, 0, 6], '#5f9fc4'); v.sekil([-10, -4, -25, 24, -18, 28, -2, 4], '#d9c23a');
    v.egri([-12, 4, -17, -14, -8, -34, 6, -38, 15, -24, 13, -4, 2, 8, -12, 4], '#f3dc48', 0, true);
    v.grup(-7, -20, { aci: 0.18 - (o.kabar || 0) * 0.5 }, () => { v.egri([-6, -8, 6, -8, 8, 6, -2, 26, -9, 30, -11, 8, -6, -8], '#b9d155', 0, true); for (let i = 0; i < 5; i++) v.egri([-8 + i * 0.4, -2 + i * 5, -2, 1 + i * 5, 5 - i * 1.4, -2 + i * 5], '#5b6a35', 1.6); });
    v.grup(3, -36, { aci: o.bas || 0 }, () => { v.daire(1, -6, 14, '#f8e667'); for (let i = 0; i < 4; i++) v.egri([-12, -12 + i * 4, -8, -10 + i * 4, -5, -13 + i * 4], '#8f9a45', 1.3); const g = (o.gaga || 0) * 4; v.egri([12, -9, 20, -8, 19, 1, 14, 0, 12, -9], '#e59a3c', 0, true); if (g > 0.4) v.sekil([12, -1, 17, 1 + g, 12, 3 + g], '#c9772a'); v.elips(12, -9, 3, 2, '#6d9fd0'); v.daire(7, -9, 2.7, '#1f1c22'); v.daire(7.8, -9.8, 0.9, '#fff'); v.elips(6, 0, 4, 2.6, '#7aa5dc'); v.daire(2, 4, 1.4, '#2f3340'); v.daire(9, 5, 1.4, '#2f3340'); });
    v.cizgi([-4, 5, -4, 9], '#b9868a', 3); v.cizgi([4, 5, 4, 9], '#b9868a', 3);
  });
  const nota = (v, x, y, b, renk) => v.grup(x, y, { b: b, aci: 0.12 }, () => { v.elips(0, 0, 6, 4.4, renk, -0.35); v.cizgi([5, -1, 5, -22], renk, 2.4); v.egri([5, -22, 13, -18, 12, -9], renk, 2.6); });
  V.film('yeni video 17', {
    sn: 15, kapak: 8.6, salla: 0.8, ortam: 'oda',
    ses: [[0.8, 'islik'], [2.2, 'islik'], [4.4, 'konus', 'anne', 0.8], [7.6, 'adim'], [8.1, 'konus', 'anne', 0.9], [10.2, 'islik'], [11.8, 'konus', 'anne', 0.8], [12.9, 'gul', 'defne']],
    ciz(v, t) {
      const ac = v.ara(5.3, 6.6), kon = t > 4.3 && t < 5.5 || t > 11.7 && t < 12.9, isl = t > 0.7 && t < 1.6 || t > 2.1 && t < 3 || t > 10.1 && t < 11, KX = 250;
      v.kamera(v.karis(KX + 6, 320, ac), v.karis(142, 182, ac), v.karis(2.05, 1.06, ac), () => {
        v.oda({ duvar: '#e4dccb', pencere: 40, perde: '#7fa08c' });
        // mutfak kapısı ve annem
        v.kutu(462, 66, 134, 198, '#fbf7ee', 3); v.kutu(472, 76, 114, 188, '#d5e4dc'); v.c.save(); v.c.beginPath(); v.c.rect(472, 76, 114, 190); v.c.clip();
        v.kutu(472, 186, 114, 10, '#8c6a4a'); v.kutu(472, 196, 114, 50, '#f3f0ea'); v.kutu(480, 90, 60, 42, '#f3f0ea', 3); v.kutu(472, 246, 114, 20, '#c6baa8'); v.kutu(484, 170, 30, 16, '#c9503f', 4); v.kutu(480, 168, 38, 4, '#9c3a2e', 2); for (let i = 0; i < 3; i++) { const q = (t * 0.4 + i / 3) % 1; v.daire(499 + v.dalga(2, 4, i), 164 - q * 44, 4 + q * 7, 'rgba(255,255,255,' + 0.5 * (1 - q) + ')'); }
        const gel = v.ara(7, 7.9); if (gel > 0) v.kisi('anne', v.karis(660, 536, gel), 270, { yon: -1, b: 0.88, yuru: gel < 1 ? t * 8 : undefined, yuz: t > 11.9 ? 'sas' : t > 9.6 ? 'ciddi' : 'normal', konus: t > 8 && t < 9.4, sag: gel < 1 ? undefined : [30, 14 + v.dalga(2.4, 5)], bas: t > 11.9 ? 0.1 : v.dalga(1.6, 0.05), kiy: { onluk: '#f2c14e' } });
        v.c.restore();
        v.elips(300, 326, 190, 18, 'rgba(70,120,130,0.28)');
        // Defne yalınayak; terliği halının öbür ucunda
        const bakAnne = t > 9.4 && t < 10.4, gulm = t > 12.7;
        v.kisi('defne', v.kare([[5.6, 90], [6.6, 142]]), 324, { yon: 1, b: 1.12, yuru: t > 5.4 && t < 6.6 ? t * 8 : undefined, yuz: gulm ? 'kahkaha' : t < 7.4 ? 'sas' : 'gul', bas: t > 6.7 && t < 7.5 ? 0.35 : bakAnne ? 0 : -0.1, bakY: t > 6.7 && t < 7.5 ? 2 : 0, sag: t > 9.2 && t < 11.6 ? [48, 26 + v.dalga(6, 3)] : gulm ? [16, 2] : undefined, sol: gulm ? [12, -20] : undefined, kiy: { ayakkabi: '#f0c3a0' } });
        for (const q of [0, 1]) { v.elips(392 + q * 34, 322 - q * 7, 19, 6, '#c04a6a', 0.1); v.elips(397 + q * 34, 317 - q * 7, 10, 6, '#e07a96'); }
        // kafes
        v.golge(KX, 318, 40); v.cizgi([KX, 214, KX, 312], '#8a8f98', 6); v.elips(KX, 314, 32, 6, '#6f747e'); v.kutu(KX - 58, 200, 116, 16, '#4a7a86', 5);
        v.elips(KX, 200, 54, 5, '#d8cfa8'); v.cizgi([KX - 52, 176, KX + 52, 176], '#a87a4c', 5); v.cizgi([KX - 24, 92, KX - 24, 116], '#c9b48e', 1.6); v.daire(KX - 24, 122, 7, '#e2574c'); v.kutu(KX + 34, 182, 18, 16, 'rgba(190,225,240,0.8)', 3);
        const zipla = isl ? Math.abs(v.dalga(8, 3)) : 0;
        limon(v, KX + 4 + v.kare([[3.2, 0], [3.8, 12], [9.4, 12], [9.9, -6]]), 168 - zipla, 1.22, { gaga: kon ? Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3 + 1)) + 0.1 : isl ? 0.5 : 0, bas: kon ? v.dalga(6, 0.14) : isl ? -0.3 : t > 8.4 && t < 10 ? 0.45 : v.dalga(1.7, 0.12), kabar: kon ? 0.35 : 0 });
        for (let i = 0; i < 9; i++) { const q = -1 + i * 0.25; v.egri([KX + q * 54, 200, KX + q * 55, 132, KX + q * 40, 92, KX + q * 4, 66], 'rgba(120,128,140,0.75)', 1.6); } v.c.strokeStyle = 'rgba(120,128,140,0.85)'; v.c.lineWidth = 2; v.c.beginPath(); v.c.ellipse(KX, 126, 54, 5, 0, 0, Math.PI); v.c.stroke(); v.daire(KX, 62, 5, '#8a8f98');
        if (isl) for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; nota(v, KX + 44 + q * 46 + i * 5, 122 - q * 46 + v.dalga(4, 4, i), 0.62, 'rgba(60,70,110,' + Math.sin(q * Math.PI) + ')'); }
      });
      v.soz(4.3, 6.2, 'Terliğini giy!'); v.soz(8, 9.9, 'Kim seslendi bana?'); v.soz(11.7, 13.6, 'Terliğini giy!');
    },
  });

  /* ---------- YENİ VİDEO 18: KÖPRÜNÜN ALTI ---------- */
  V.film('yeni video 18', {
    sn: 15, kapak: 11.6, salla: 1.1, ortam: 'motor',
    ses: [[0.8, 'marti'], [3.6, 'bagir', 'defne'], [4.3, 'bagir', 'berke'], [5, 'bagir', 'abla'], [5.8, 'bagir', 'anne'], [8.9, 'bagir', 'baba'], [11.2, 'su'], [12.9, 'gul', 'defne']],
    ciz(v, t) {
      // köprünün ön kenarı kf, arka kenarı ka: tekne altından geçer, köprü sola akar
      const kf = v.kare([[0, 720], [3, 330], [8.4, -300], [11, -760]]), icte = v.sinir((520 - kf) / 420, 0, 1) * v.sinir((kf + 340) / 220, 0, 1), s = (h, g, f) => v.dalga(h, g, f), cik = v.ara(7.4, 8.7);
      v.gok('#6fb2e4', '#eaf4f4', 210); v.bulut(120 - t * 3, 60, 0.9); v.bulut(470 - t * 4, 90, 0.7);
      for (let i = 0; i < 16; i++) { const x = ((i * 62 - t * 16) % 992 + 992) % 992 - 120, h = 26 + v.rs(i) * 44, r = ['#cfd8d4', '#e3cfb8', '#d8b9a4', '#c8d2de'][i % 4]; v.kutu(x, 206 - h, 54, h, r); v.sekil([x - 3, 206 - h, x + 27, 194 - h, x + 57, 206 - h], '#b5695a'); for (let k = 0; k < 3; k++) v.kutu(x + 8 + k * 15, 214 - h, 7, 9, '#8398a6'); }
      v.kutu(-60, 200, 760, 8, '#7fa877'); v.deniz(206, '#4f9fc0', '#2a6d92');
      for (let i = 0; i < 26; i++) { const q = v.rs(i), y = 214 + q * 130, x = ((v.rs(i + 40) * 900 - t * (30 + q * 90)) % 900 + 900) % 900 - 130; v.egri([x, y, x + 12, y - 2 - q * 3, x + 26 + q * 24, y], 'rgba(255,255,255,0.35)', 1.4 + q); }
      for (let i = 0; i < 3; i++) v.marti(((i * 210 + t * 34) % 760) - 60, 60 + i * 26, 0.6 + i * 0.1, t * 7 + i);
      // köprü: ayaklar, tabliye, alttan görünen karanlık kemer
      if (kf < 700 && kf > -760) {
        const A = kf, B = kf + 420; v.kutu(A - 60, 0, 60, 250, '#a39683'); v.kutu(B, 0, 60, 250, '#a39683');
        v.sekil([A, 60, B, 60, B, 250, A, 250], 'rgba(48,44,52,0.82)'); v.c.save(); v.c.beginPath(); v.c.rect(A, 78, 420, 130); v.c.clip(); v.gok('#9cc9e6', '#eaf4f4', 210); for (let i = 0; i < 6; i++) { const x = A + 70 + i * 54; v.kutu(x, 160 + v.rs(i) * 14, 46, 60, '#d9c8b2'); } v.kutu(A, 200, 420, 10, '#7fa877'); v.c.restore();
        v.egri([A, 60, A + 6, 196, A + 6, 250, A, 250], '#5b5560', 0, true); v.sekil([A, 60, A + 420, 60, A + 420, 250, A + 392, 250, A + 392, 180, A + 350, 122, A + 210, 98, A + 70, 122, A + 28, 180, A + 28, 250, A, 250], '#6c6468');
        for (let i = 0; i < 9; i++) { const q = i / 8, x = A + 28 + q * 364; v.cizgi([x, 60, A + 210 + (x - A - 210) * 0.86, 180 - Math.sin(q * Math.PI) * 82], 'rgba(30,26,32,0.35)', 2); }
        v.sekil([A - 72, -10, B + 72, -10, B + 72, 62, A - 72, 62], '#b9ab95'); v.kutu(A - 72, 56, 564, 8, '#8e816e'); for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) v.kutu(A - 68 + i * 46 + (r % 2) * 12, -4 + r * 15, 38, 11, r % 2 ? '#c6b8a1' : '#ae9f88', 2);
        for (let k = 0; k < 2; k++) for (let i = 0; i < 11; i++) v.kutu((k ? B : A - 60) + (i % 2) * 6 + 3, 68 + i * 16, 48, 11, i % 2 ? '#b3a590' : '#968974', 2);
      }
      // tekne
      v.grup(0, s(1.6, 2.4), { aci: s(1.2, 0.008) }, () => {
        const KIS = [['defne', 78, 1, 3.4, 4.6], ['berke', 184, 1, 4.1, 5.3], ['abla', 290, 1, 4.9, 6.1], ['anne', 396, 1, 5.6, 6.8]];
        v.kutu(-60, 262, 760, 14, '#8a5a38'); v.kutu(-60, 246, 760, 7, '#f4f1ea', 3); for (let i = 0; i < 10; i++) v.kutu(-20 + i * 76, 248, 6, 34, '#f4f1ea', 2);
        v.kutu(-60, 280, 760, 160, '#b98553'); for (let i = 0; i < 6; i++) v.cizgi([-60, 292 + i * 13, 700, 292 + i * 13], 'rgba(70,40,20,0.24)', 2);
        for (const [k, x, y, a, b] of KIS) {
          const bag = t > a && t < b, don = v.ara(10.2 + x * 0.0012, 10.8 + x * 0.0012) > 0.5, gor = t > 0.6 + x * 0.002 && t < 2.7, gul = t > 12.6 && (k === 'defne' || k === 'berke');
          v.golge(x, 326, 26); v.kisi(k, x, 326, { yon: don || gor ? 1 : t > 7 && t < 9 ? y : 0, yuz: gul ? 'kahkaha' : don ? (k === 'anne' ? 'ciddi' : 'sas') : bag ? 'kahkaha' : 'gul', konus: bag, bas: bag ? -0.26 : don ? 0 : s(1.6, 0.05, x), bakY: t > 2.4 && t < 7 && !bag ? -2 : 0, bakX: don ? 2 : 0, sag: bag ? [22, 20] : gul ? [14, 4] : gor && k === 'defne' ? [52, 30 + v.dalga(8, 5)] : undefined, sol: bag ? [-22, 20] : undefined });
        }
        // babam: herkes susunca derin nefes, sonra avazı çıktığı kadar
        const nef = v.ara(7.4, 8.6), bg = t > 8.8 && t < 10.3, uta = v.ara(11, 11.8), X = 540;
        v.golge(X, 330, 32); v.kisi('baba', X, 330, { yon: uta > 0.3 ? 0 : -1, yuz: bg ? 'kahkaha' : t > 10.3 ? (t > 12.6 ? 'gul' : 'sas') : t > 7.4 ? 'ciddi' : 'gul', konus: bg, bas: bg ? -0.34 : -0.16 * nef * (1 - uta) + uta * 0.12, egil: bg ? -0.1 : -0.06 * nef * (1 - uta), bakX: uta > 0.3 ? -2 : 0, sag: bg || t > 8.4 && t < 11 ? [26, 24] : uta > 0 ? [v.karis(26, 16, uta), v.karis(24, 44, uta)] : undefined, sol: bg || t > 8.4 && t < 11 ? [18, 20] : undefined });
        // seslerin dalgaları; köprü altında ikinci kez döner
        const hal = (x, y, a, n) => { for (let i = 0; i < n; i++) { const q = (t - a - i * 0.32) / 1.1; if (q > 0 && q < 1) { v.c.strokeStyle = 'rgba(255,250,225,' + 0.55 * (1 - q) + ')'; v.c.lineWidth = 3; v.c.beginPath(); v.c.arc(x, y, 18 + q * 70, -2.5, -0.64); v.c.stroke(); } } };
        for (const [, x, , a] of KIS) hal(x, 200, a, 4); hal(X - 14, 146, 8.9, 1);
      });
      if (icte > 0.02) { v.c.fillStyle = 'rgba(24,22,44,' + 0.4 * icte * (1 - cik * 0.4) + ')'; v.c.fillRect(-60, -60, 760, 480); }
      v.soz(3.5, 5.6, 'Heeeey! (Heeey, heey...)'); v.soz(8.8, 10.3, 'HEEEEEY!'); v.soz(11.6, 13.6, 'Baba, köprü bitti.');
    },
  });

  /* ---------- YENİ VİDEO 19: SINIF FOTOĞRAFI ---------- */
  V.film('yeni video 19', {
    sn: 16, kapak: 13.4, salla: 0.6, ortam: 'bahce',
    ses: [[1, 'konus', 'komsu', 0.7], [2.4, 'adim'], [4.6, 'konus', 'komsu', 0.6], [5.8, 'adim'], [8.6, 'konus', 'komsu', 0.8], [10.7, 'hav'], [11, 'cik'], [13, 'gul', 'ela']],
    ciz(v, t) {
      const kare = t > 11.05, tt = kare ? 11.05 : t, hap = v.sinir((tt - 10.2) / 0.85, 0, 1), as = v.sinir((tt - 10.85) / 0.12, 0, 1);
      const sahne = () => {
        v.gok('#8cc8ea', '#eaf5f7', 200); v.kutu(-60, 40, 760, 210, '#ecd9b4'); v.kutu(-60, 34, 760, 12, '#c98d5c'); for (let i = 0; i < 6; i++) { v.kutu(-10 + i * 118, 70, 72, 74, '#fbf7ec', 3); v.kutu(-4 + i * 118, 76, 60, 62, '#8fb4c8'); v.cizgi([26 + i * 118, 76, 26 + i * 118, 138], '#fbf7ec', 4); v.kutu(-14 + i * 118, 144, 80, 7, '#c98d5c', 2); }
        v.kutu(-60, 246, 760, 180, '#c4bcae'); v.kutu(-60, 246, 760, 5, '#a59c8d'); for (let i = 0; i < 7; i++) v.cizgi([i * 120 - 40, 251, i * 150 - 130, 380], 'rgba(90,80,70,0.16)', 2);
        // arka sıra: uzunlar sıranın üstünde
        const RENK = ['#4f7fb5', '#c9605a', '#6aa06a', '#d9a441', '#8a6ab0', '#4a9a9a'], SAC = ['kisa', 'uzun', 'kivircik', 'atkuyruk', 'kahkul', 'omuz'], bak = (i) => ({ yon: 0, yuz: as > 0 ? ['sas', 'uyu', 'sas', 'kahkaha', 'uyu', 'sas'][i % 6] : tt > 8.6 ? 'gul' : v.rs(i * 3 + Math.floor(tt / 2)) > 0.5 ? 'normal' : 'gul', bas: as > 0 ? (v.rs(i + 5) - 0.5) * 0.5 : v.dalga(1.4 + v.rs(i), 0.05, i), bakX: as > 0 ? 0 : tt < 8.6 ? 2 * Math.sin(tt * 0.8 + i) : 0 });
        v.kisi('hoca', 74, 304, { yon: tt > 8.6 ? 0 : 1, yuz: as > 0 ? 'sas' : tt > 8.6 ? 'gul' : 'normal', bas: v.dalga(1.2, 0.04) });
        v.golge(326, 294, 200); for (const x of [156, 326, 496]) v.kutu(x - 4, 268, 8, 24, '#5d6470');
        const git = v.ara(1.4, 3.2), hx = v.karis(120, 206, git), SX = [146, 206, 266, 326, 386, 446, 506];
        SX.forEach((x, i) => { if (i === 1 && git < 1) return; const o = bak(i); o.kiy = { ust: RENK[i % 6], sacT: SAC[i % 6], sac: ['#3a2a22', '#6b4329', '#241d1c', '#8a5a34'][i % 4] }; if (i === 4) return; v.kisi(['berke', 'ela', 'ben'][i % 3], x, 262, o); });
        // Kerem: arkaya konur, her seferinde sıranın yanından dolanıp öne gelir
       
        const kx = v.kare([[2.2, 262], [3.0, 386], [3.4, 386], [3.8, 386], [4.8, 560], [5.6, 386], [6.2, 386], [7, 560], [7.7, 386], [8.3, 386], [9.3, 566], [10, 432]]);
        const evre = tt < 2.2 ? 0 : tt < 3 ? 1 : tt < 3.8 ? 2 : tt < 4.8 ? 2.5 : tt < 5.6 ? 3 : tt < 6.2 ? 4 : tt < 7 ? 5 : tt < 7.7 ? 6 : tt < 8.3 ? 7 : tt < 9.3 ? 7.5 : 8, arkada = [2, 2.5, 6, 7].includes(evre), kerem = (y, o) => v.kisi('kerem', kx, y, Object.assign({ yuz: 'gul' }, o));
        if (arkada) { const y = kx > 536 ? v.karis(262, 300, v.sinir((kx - 536) / 24, 0, 1)) : 262, yur = evre === 2.5 || evre === 6; kerem(y, { yon: yur ? (evre === 6 ? -1 : 1) : 0, yuru: yur ? tt * 9 : undefined }); }
        v.kutu(120, 262, 412, 9, '#b98a5a', 3);
        // hoca solda, ilk uzunu arkaya fotoğrafçı yollar
        if (git < 1) { const o = bak(1); o.yon = 1; o.yuru = git > 0 ? tt * 8 : undefined; o.kiy = { ust: RENK[1], sacT: 'uzun', sac: '#6b4329' }; v.kisi('ela', hx + 6 - 6 * git, v.karis(318, 262, v.ara(2.6, 3.2)), o); }
        // ön sıra: kısalar
        const ON = [176, 236, 296, 356, 416, 476], hx2 = 296;
        ON.forEach((x, i) => { if (i === 4) return; const o = bak(i + 2); o.b = 0.84; o.kiy = { ust: RENK[(i + 3) % 6], sacT: SAC[(i + 2) % 6], sac: ['#241d1c', '#8a5a34', '#3a2a22'][i % 3] };
          if (x === hx2) { o.yuz = hap > 0 ? (as > 0 ? 'uyu' : 'kork') : o.yuz; o.bas = as > 0 ? 0.6 : -0.34 * Math.sin(Math.min(hap * 1.18, 1) * Math.PI / 2); o.egil = as * 0.42; o.yon = as > 0 ? 1 : 0; o.konus = as > 0; o.bakX = 0; if (hap > 0) o.sag = [10, 22]; }
          else if (as > 0 && Math.abs(x - hx2) < 70) { o.egil = 0.22; o.yon = x < hx2 ? -1 : 1; o.sag = [28, 30]; }
          v.kisi(i % 2 ? 'defne' : 'ben', x, 322, o); });
        if (as > 0) for (let i = 0; i < 9; i++) { const a = -0.3 + v.rs(i) * 0.8, r = 16 + v.rs(i + 9) * 34; v.daire(326 + Math.cos(a) * r, 236 + Math.sin(a) * r, 1.6 + v.rs(i + 3) * 1.6, 'rgba(225,242,250,0.9)'); }
        if (!arkada && evre > 0 || evre === 0) {
          const yur = [1, 3, 5, 7.5].includes(evre), y = evre === 1 ? v.karis(326, 262, v.ara(2.5, 3)) : 326;
          kerem(evre === 5 ? v.karis(326, 300, v.ara(6.5, 7)) : evre === 3 ? v.karis(300, 326, v.ara(4.8, 5.2)) : evre === 7.5 || evre === 8 ? v.karis(300, 326, v.ara(9.3, 9.7)) : y, { yon: evre === 8 && tt < 10 ? -1 : yur ? (evre === 3 ? -1 : 1) : 0, yuru: yur || evre === 8 && tt < 10 ? tt * 9 : undefined, b: 0.98, yuz: as > 0 ? 'kahkaha' : 'gul', sag: evre === 4 || evre === 8 && tt > 10 ? [22, 44] : undefined });
        }
      };
      if (!kare) {
        sahne();
        // fotoğrafçı ve ayaklı makinesi önde, sırtı bize yakın
        const uz = t < 1.2 ? 0 : t < 3.4 ? 1 : t > 4.4 && t < 6.2 || t > 6.6 && t < 8 ? 1 : 0, eg = v.ara(8.6, 9.2), j = kisi(v, 'komsu', 590, 352, { yon: -1, b: 1.12, konus: t > 0.9 && t < 2 || t > 4.6 && t < 5.4 || t > 8.6 && t < 9.4, yuz: t > 4.4 && t < 8 ? 'ciddi' : 'gul', egil: 0.14 * eg, kiy: { ust: '#5a6b7a', onluk: '#c9a76a', biyik: 1 } }, uz && eg === 0 ? [516 + v.dalga(4, 6), 176 + v.dalga(3, 5)] : eg > 0 ? nokta(v, [560, 230], [540, 214], eg) : [560, 236]); void j;
        for (const q of [-26, 0, 24]) v.cizgi([520, 226, 520 + q, 352], '#33383f', 5); v.kutu(494, 196, 50, 34, '#2b2f36', 6); v.kutu(508, 188, 22, 10, '#3c424b', 3); v.kutu(482, 204, 14, 19, '#454c56', 3); v.daire(538, 202, 3, '#d8473a'); if (eg > 0.8) v.daire(j.sagEl[0], j.sagEl[1], 7, '#eabf9d');
        v.karart(v.sinir((t - 10.98) / 0.07, 0, 1) * 0.5);
      } else {
        // yıllık sayfası: donmuş kare
        const g = v.ara(11.05, 12), z = v.karis(1, 1.06, v.ara(12, 16)); v.kutu(-60, -60, 760, 480, '#8a6244'); for (let i = 0; i < 6; i++) v.cizgi([-60, 30 + i * 66, 700, 34 + i * 66], 'rgba(60,35,20,0.25)', 2);
        v.kamera(320, 180, z, () => v.grup(320, 184, { aci: v.karis(0, -0.03, g), b: v.karis(1.1, 1, g) }, () => {
          v.kutu(-268, -160, 536, 326, 'rgba(40,20,10,0.3)', 6); v.kutu(-274, -168, 536, 326, '#f7f1e2', 5); v.cizgi([-262, -168, -262, 158], 'rgba(120,90,60,0.35)', 3);
          v.c.save(); v.c.beginPath(); v.c.rect(-226, -134, 440, 247.5); v.c.clip(); v.c.translate(-226, -134); v.c.scale(0.6875, 0.6875); sahne(); v.c.restore(); v.c.strokeStyle = '#fff'; v.c.lineWidth = 6; v.c.strokeRect(-226, -134, 440, 247.5);
        }));
        const el1 = v.ara(12.4, 13.2) - v.ara(14.8, 15.6); if (el1 > 0) { const x = v.karis(420, 326, el1) + v.dalga(3, 3), y = v.karis(440, 262, el1); v.cizgi([x + 80, 430, x + 14, y + 22], '#ecbd98', 30); v.cizgi([x + 14, y + 22, x, y], '#ecbd98', 13); v.elips(x + 20, y + 28, 20, 17, '#ecbd98', 0.6); v.cizgi([x + 110, 460, x + 66, 400], '#3f8f6b', 44); }
      }
      v.soz(0.8, 2.6, 'Uzunlar arkaya!'); v.soz(4.5, 6.2, 'Kerem, sen de arkaya.'); v.soz(12.6, 15, 'Yıllığa bu kare girdi.');
    },
  });

  /* ---------- GENEL ŞABLONLAR ---------- */
  /* Yukarıdan görünen parke: kay = yürüyüşle akan yer */
  const parkeUstten = (v, kay) => {
    v.kutu(-120, -120, 880, 600, '#c08a55'); const H = 58; for (let i = -3; i < 9; i++) { const n = i - Math.floor(kay / H), y = i * H + (kay % H); v.kutu(-120, y, 880, H - 2, ['#c99561', '#bd8650', '#d0a06c', '#c48e5a'][((n % 4) + 4) % 4]); for (let k = 0; k < 4; k++) v.kutu(-120 + ((v.rs(n + 90) * 220 + k * 230) % 900), y, 3, H - 2, 'rgba(90,50,25,0.45)'); for (let k = 0; k < 4; k++) { const x = v.rs(n * 3 + k + 200) * 640; v.egri([x, y + 14 + k * 9, x + 40, y + 11 + k * 9, x + 90, y + 15 + k * 9], 'rgba(110,65,30,0.28)', 1.6); } }
  };
  V.film('_yer', {
    sn: 13, kapak: 9.4, salla: 1.4, ortam: 'oda',
    ses: [[0.5, 'adim'], [1.2, 'adim'], [1.9, 'adim'], [2.6, 'adim'], [3.3, 'konus', 'abla', 1], [5, 'hisirti'], [6.4, 'konus', 'defne', 0.6], [8.2, 'gul', 'abla'], [10.4, 'gul', 'defne']],
    ciz(v, t) {
      const kalk = v.ara(4.4, 5.9), yk = v.kare([[0, 0], [3.2, 300], [16, 300]]), yur = 1 - v.ara(2.8, 3.3), f = t * 4.5;
      // telefon kalkarken yer aşağı kayar, oda yukarıdan iner
      if (kalk < 1) v.grup(320, 180 + kalk * 420, { aci: 0.16 * (1 - kalk) + v.dalga(1.6, 0.03) }, () => v.grup(-320, -180, {}, () => {
        parkeUstten(v, yk); v.sekil([-120, -170 + yk * 0.9, 760, -190 + yk * 0.9, 760, -60 + yk * 0.9, -120, -40 + yk * 0.9], '#7f9fb0'); v.cizgi([-120, -52 + yk * 0.9, 760, -72 + yk * 0.9], '#e9e2d0', 5);
        // kendi ayaklarım: çorap, paça; sırayla öne gider, durunca parmaklar kıpırdar
        for (const q of [-1, 1]) { const a = yur * Math.sin(f + (q > 0 ? Math.PI : 0)), x = 320 + q * 50, y = 262 - a * 58, k = v.dalga(5, 2.4, q) * v.icinde(3.3, 4.6); v.elips(x + 5, y + 6, 27, 46, 'rgba(50,25,10,0.25)'); v.egri([x - 20, y + 34, x - 24, y - 18, x - 12 * q, y - 47 + k, x + 20, y - 26, x + 20, y + 34], '#f1ece0', 0, true); v.elips(x - q * 4, y - 30 + k, 18, 14, '#e0604e'); v.cizgi([x - 18, y + 4, x + 17, y + 4], '#5b9ab0', 5); v.sekil([x - 25, y + 26, x + 25, y + 26, x + 33, 430, x - 33, 430], '#4a6390'); v.kutu(x - 26, y + 20, 52, 12, '#3d5278', 4); }
      }));
      if (kalk > 0) v.grup(0, (1 - kalk) * -390, {}, () => v.kamera(320, 190, 1.06 + 0.1 * v.ara(7.4, 11), () => {
        v.oda({ duvar: '#dfe3d3', pencere: 420, perde: '#d08a5e' }); if (kalk < 1) { v.c.fillStyle = v.gecis(424, 590, '#966941', 'rgba(170,118,72,0)'); v.c.fillRect(-60, 416, 760, 178); } v.elips(330, 322, 230, 20, '#7f9fb0'); v.elips(330, 322, 205, 15, '#93b1bf');
        v.kutu(196, 74, 66, 50, '#8a5f3e', 3); v.kutu(202, 80, 54, 38, '#cfe2e6'); v.sekil([202, 118, 222, 94, 236, 108, 246, 98, 256, 118], '#7fae7a');
        v.kutu(576, 214, 8, 90, '#8a6a4c'); v.elips(580, 306, 24, 5, '#6f5138'); v.sekil([552, 214, 608, 214, 596, 172, 564, 172], '#f2cf7a'); v.isik(580, 196, 60, '255,215,130', 0.25);
        const dal = (h, g, p) => v.dalga(h, g, p), sal = v.ara(6.1, 6.7), gel = v.ara(7, 8.6);
        v.koltuk(330, 306, 250, '#5f8f86');
        // dede koltukta, abla kolçağın yanında, Defne öne koşar, baba kapıdan eğilip girer
        v.kisi('dede', 290, 312, { yon: 0, otur: 48, yuz: t > 6.2 ? 'gul' : 'normal', bakY: t < 6.2 ? 1.6 : 0, sag: t > 7.2 ? [30, 34 + dal(6, 7)] : undefined, bas: dal(1.5, 0.05) });
        v.kedi(388, 262, { hal: 'yat', b: 0.62, renk: '#e8a85a' });
        v.kisi('abla', 476, 322, { yon: 0, yuz: t > 8.2 ? 'kahkaha' : 'gul', bas: dal(2, 0.06), sag: [v.karis(10, 27, sal) + dal(8, 5) * sal, v.karis(-52, 50, sal)] });
        const bx = v.kare([[7.4, 20], [9, 96]]), by = 318; v.kisi('baba', bx - 60 * (1 - v.ara(7.4, 9)), by, { yon: 1, yuru: t > 7.4 && t < 9 ? t * 7 : undefined, yuz: 'gul', sag: t > 9 ? [30 + dal(7, 6), 46] : undefined });
        const dx = v.karis(230, 350, gel), dy = v.karis(322, 331, gel); v.golge(dx, dy, 26);
        v.kisi('defne', dx, dy - (t > 9.4 && t < 11.4 ? Math.abs(Math.sin((t - 9.4) * Math.PI * 1.5)) * 12 : 0), { yon: gel > 0 && gel < 1 ? 1 : 0, b: v.karis(1.05, 1.24, gel), yuru: gel > 0 && gel < 1 ? t * 10 : undefined, yuz: 'kahkaha', konus: t > 6.3 && t < 7, sag: gel > 0 && gel < 1 ? undefined : [24 + dal(9, 9), 46], sol: t > 9.4 ? [-24 + dal(9, 9), 46] : undefined });
      }));
      v.soz(3.2, 5, 'Kaldır kaldır, yeri çekiyorsun.'); v.soz(6.3, 7.8, 'Hah, şimdi oldu.');
    },
  });

  V.film('_sallanti', {
    sn: 14, kapak: 9.8, salla: 1.6, ortam: 'bahce',
    ses: [[0.6, 'adim'], [1.3, 'adim'], [2, 'adim'], [2.4, 'hav'], [2.9, 'adim'], [4.2, 'adim'], [8.8, 'konus', 'berke', 0.8], [12.2, 'gul', 'berke']],
    ciz(v, t) {
      // yürürken çekim: y'de adım vuruşu, x'te salınım; durunca diner
      const guc = 1 - v.ara(6.2, 7), ileri = v.kare([[0, 0], [6.6, 520], [14, 520]]), sx = v.dalga(4.3, 9) * guc + v.dalga(2.1, 5) * guc, sy = -Math.abs(Math.sin(t * 4.3)) * 15 * guc + v.dalga(1.7, 2), eg = v.dalga(4.3, 0.035) * guc + v.kare([[2.2, 0], [2.8, 0.09], [3.6, 0]]), HY = 176;
      v.grup(320 + sx, 180 + sy + v.kare([[4.4, 0], [5, -74], [5.6, 0]]), { aci: eg, b: 1.12 }, () => v.grup(-320, -180, {}, () => {
        v.kutu(-160, -160, 960, 700, '#86c0ea'); v.gok('#7cbdea', '#e6f3f4', HY); v.bulut(130 + t * 3, 54, 0.9); v.bulut(500 + t * 2, 84, 0.7); for (let i = 0; i < 14; i++) v.elips(-120 + i * 68, HY - 4, 48, 20 + v.rs(i) * 16, i % 2 ? '#7fb573' : '#8dc07f');
        v.c.fillStyle = v.gecis(HY, 420, '#a6cf7c', '#5f9f49'); v.c.fillRect(-160, HY, 960, 460);
        const yer = (X, z) => [320 + X * 400 / z, HY + 70 * 400 / z];
        v.sekil([312, HY, 328, HY, 560, 520, 80, 520], '#dccba6'); v.sekil([312, HY, 314, HY, 104, 520, 80, 520], '#c5b089'); v.sekil([326, HY, 328, HY, 560, 520, 536, 520], '#c5b089');
        // yoldaki taşlar, ağaçlar, banklar, insanlar: uzaktan yakına
        const L = []; for (let i = 0; i < 26; i++) { const z = ((i * 47 - ileri) % 1222 + 1222) % 1222 + 40; L.push([z, i]); } L.sort((a, b) => b[0] - a[0]);
        for (const [z, i] of L) { const b = Math.min(1, (1262 - z) / 200), q = i % 2 ? 1 : -1; if (z < 62) continue; v.c.globalAlpha = b; const X = q * (62 + v.rs(i) * 80), [x, y] = yer(X, z), s = 400 / z; if (i % 13 === 5) { v.kutu(x - 34 * s, y - 17 * s, 68 * s, 5 * s, '#b0753f', 2); v.kutu(x - 34 * s, y - 34 * s, 68 * s, 11 * s, '#b0753f', 2); for (const e of [-28, 25]) v.kutu(x + e * s, y - 34 * s, 4 * s, 34 * s, '#3f4650'); } else if (i % 4 === 2) for (let k = 0; k < 4; k++) v.cicek(x + (k - 2) * 11 * s, y + (k % 2) * 4 * s, 0.34 * s, ['#e0506e', '#f2c14e', '#fff3e0', '#a06ac0'][(i + k) % 4]); else v.agac(x, y, 0.92 * s, i % 3 ? '#5a9f4c' : '#79b356'); const t2 = yer((v.rs(i + 50) - 0.5) * 42, z); v.elips(t2[0], t2[1], 5 * s, 1.6 * s, 'rgba(120,95,60,0.35)'); v.c.globalAlpha = 1; }
        // köpek yolu keser
        const kp = v.sinir((t - 1.9) / 2.2, 0, 1); if (kp > 0 && kp < 1) { const x = v.karis(-80, 720, kp); v.golge(x, 306, 34); v.kopek(x, 306, { hal: 'kos', yon: 1, b: 0.9, renk: '#c98f56', yuru: t * 12, dil: 1 }); }
        // önde yürüyen Berke: arkasına bakar, durur, döner, kameraya eğilir
        const yr = guc > 0.05, don = t > 6.4, yak = v.ara(7.2, 8.5) - v.ara(12.4, 13.4) * 0.35, by = v.karis(300, 560, yak), b = v.karis(1, 3, yak), bx = v.karis(372, 330, yak);
        if (yak < 0.02) v.golge(bx, 300, 28);
        const bak = t < 1.7 || t > 3.4;
        v.kisi('berke', bx, by, { b: b, yon: don || bak ? 0 : 1, yuru: yr && !don ? t * 7 : t > 7.2 && t < 8.3 || t > 12.4 && t < 13.4 ? t * 7 : undefined, yuz: t > 11.8 ? 'kahkaha' : t > 8.4 && t < 11 ? 'sas' : 'gul', konus: t > 8.7 && t < 9.9, bas: t > 8.4 && t < 11.6 ? 0.22 * Math.sin((t - 8.4) * 1.7) : 0, bakX: t > 8.4 && t < 11.6 ? v.dalga(2.2, 1.6) : 0, sag: t > 11.8 && t < 12.6 ? [20, 30] : undefined });
      }));
      v.soz(8.7, 10.4, 'Çekiyo mu bu?'); v.soz(11.2, 13.2, 'Çekiyormuş.');
    },
  });
}());
