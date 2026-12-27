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
          const g2 = t - 5, bk = v.sinir((t - 8.2) / 0.5, 0, 1), cik = v.ara(9.6, 10.3), kv = v.karis(424, 330, cik), kar = v.ara(5, 5.3);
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
      if (BX < 760) { v.golge(BX, 326, 110); v.kutu(BX - 100, 226, 200, 11, '#a8703f', 3); v.kutu(BX - 100, 243, 200, 11, '#a8703f', 3); for (const q of [-84, 78]) { v.kutu(BX + q, 224, 7, 102, '#3f4650', 2); } }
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
      v.kutu(BX - 104, 266, 0, 0, '#a8703f'); if (BX < 760 && !otur) v.kutu(BX - 102, 262, 204, 10, '#b87c49', 3); else if (otur) { v.kutu(BX - 102, 270, 28, 9, '#b87c49', 3); v.kutu(BX + 74, 270, 28, 9, '#b87c49', 3); v.kutu(BX - 18, 270, 36, 9, '#b87c49', 3); }
      // martı gelip korkuluğa konar
      const kon = v.ara(10, 11.4); if (kon > 0 && kon < 1) v.marti(v.karis(660, 470, kon), v.karis(70, 200, kon), 1.3, 1); else if (kon >= 1) martiDur(v, 470 + v.ara(12.8, 13.6) * -14, 220, -1);
      v.soz(4.7, 6.6, 'Bugünlük bu kadar koşu yeter.'); v.soz(11.7, 13.6, 'Bu bize poz veriyo.');
    },
  });

}());
