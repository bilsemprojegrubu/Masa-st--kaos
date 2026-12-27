/* Masaüstü Kaosu – VİDEO SAHNELERİ 6 (araçların anlatımı: js/video/motor.js) */
(function () {
  'use strict';
  const V = window.Oyun.Video, PI = Math.PI;

  /* ---------- BU DOSYANIN YARDIMCILARI ---------- */
  /* kisi gibi; ek olarak sagD / solD: elin tasarım uzayındaki gerçek hedefi [x, y].
     Dönen j.kolCiz(1 | -1) o kolu (tutulan nesnenin üstüne) yeniden çizer. */
  function tut(v, kim, x, y, o) {
    const k = Object.assign({}, v.KIM[kim], o.kiy), s = k.boy * (o.b || 1), yon = o.yon === undefined ? 1 : o.yon, on = yon === 0, m = on ? 1 : yon;
    let kal = 88, eg = o.egil || 0;
    if (o.yuru !== undefined) { kal = 85 + Math.abs(Math.cos(o.yuru)) * (o.kos ? 6 : 4); if (o.kos) eg += 0.16; }
    if (o.otur) kal = o.otur === true ? 46 : o.otur; if (o.comel) kal = 40; if (o.yerde) kal = 13;
    const omz = (yan) => { const px = yan * (on ? 21 : 2); return [px * Math.cos(eg) + 51 * Math.sin(eg), -kal - 51 * Math.cos(eg) + px * Math.sin(eg)]; };
    const yerel = (d, yan) => { const a = omz(yan); return [(d[0] - x) / (m * s) - a[0], a[1] - (d[1] - y) / s]; };
    if (o.sagD) o.sag = yerel(o.sagD, 1); if (o.solD) o.sol = yerel(o.solD, -1);
    const tb = v._taban; v._taban = v.c.getTransform().inverse(); const j = v.kisi(kim, x, y, o); v._taban = tb;   // eklemler kamera içindeyken de doğru dönsün
    j.kolCiz = (yan) => {
      const h = yan > 0 ? o.sag : o.sol; if (!h) return;
      const a = omz(yan); let dx = h[0], dy = -h[1], u = Math.hypot(dx, dy) || 0.001; if (u > 61.9) { dx *= 61.9 / u; dy *= 61.9 / u; u = 61.9; }
      const q = Math.atan2(dy, dx) + Math.acos(v.sinir(u / 62, -1, 1)) * (on ? yan * (dy < 0 ? 1 : -1) : 1), ex = a[0] + Math.cos(q) * 31, ey = a[1] + Math.sin(q) * 31, bx = a[0] + dx, by = a[1] + dy;
      v.grup(x, y, { bx: m * s, by: s }, () => { v.cizgi([ex, ey, bx, by], k.ten, 10); v.cizgi([a[0], a[1], ex, ey, ex + (bx - ex) * 0.72, ey + (by - ey) * 0.72], on ? k.ust : v.koyu(k.ust, yan > 0 ? 0.06 : 0.18), 14); v.daire(bx, by, 7.5, k.ten); });
    };
    return j;
  }
  const kirp = (v, x, y, w, h, f) => { v.c.save(); v.c.beginPath(); v.c.rect(x, y, w, h); v.c.clip(); f(); v.c.restore(); };
  /* Kapı: ac 0 kapalı, 1 açık; ic: aralıktan görünen renk */
  const kapi = (v, x, y, w, h, ac, ic) => { v.kutu(x - 8, y - 8, w + 16, h + 8, '#f4efe4', 3); v.kutu(x, y, w, h, ic || '#f0dca8'); const u = x + w * ac * 0.8; v.sekil([u, y + ac * 10, x + w, y, x + w, y + h, u, y + h - ac * 8], '#a9794f'); if (ac < 0.6) v.daire(u + 9, y + h * 0.52, 4, '#e8d9a8'); };
  /* Tabanı (x,y) olan bardak; dol 0..1 */
  const bardak = (v, x, y, b, dol, renk) => { v.sekil([x - 11 * b, y - 34 * b, x + 11 * b, y - 34 * b, x + 9 * b, y, x - 9 * b, y], 'rgba(225,240,248,0.75)'); if (dol > 0.02) v.sekil([x - (9 + dol) * b, y - 31 * dol * b, x + (9 + dol) * b, y - 31 * dol * b, x + 8 * b, y - 2 * b, x - 8 * b, y - 2 * b], renk || '#fffdf8'); v.cizgi([x - 11 * b, y - 34 * b, x - 9 * b, y, x + 9 * b, y, x + 11 * b, y - 34 * b], 'rgba(150,180,195,0.8)', 1.6); };
  const alkis = (t, i) => { const a = Math.abs(Math.sin(t * 9 + (i || 0))) * 11; return { sag: [-17 + a, -15], sol: [17 - a, -15] }; };
  const yunus = (v, x, y, b, aci) => v.grup(x, y, { b: b, aci: aci }, (c) => {
    v.sekil([-48, 2, -70, -12, -64, 2, -72, 15], '#4d6b82'); c.fillStyle = '#5f8098'; c.beginPath(); c.moveTo(56, 3); c.quadraticCurveTo(44, -3, 38, -7); c.quadraticCurveTo(16, -22, -10, -17); c.quadraticCurveTo(-34, -12, -54, 1); c.quadraticCurveTo(-20, 14, 14, 13); c.quadraticCurveTo(36, 11, 40, 6); c.fill();
    c.fillStyle = '#dbe7ee'; c.beginPath(); c.moveTo(42, 6); c.quadraticCurveTo(10, 4, -30, 7); c.quadraticCurveTo(0, 15, 16, 13); c.quadraticCurveTo(34, 11, 42, 6); c.fill();
    v.sekil([-14, -16, -18, -31, 6, -18], '#4d6b82'); v.sekil([12, 8, 0, 23, 20, 11], '#4d6b82'); v.daire(32, -3, 2.2, '#1c2630');
  });

  V.film('yeni video 4', {
    sn: 15.5, kapak: 4.4, ortam: 'oda',
    ses: [[1, 'hisirti'], [2.8, 'gicir'], [3.5, 'bagir', 'defne'], [3.6, 'bagir', 'anne'], [3.7, 'pop'], [5.6, 'konus', 'baba', 0.8], [10.2, 'gicir'], [11.1, 'konus', 'anne', 0.6], [12.4, 'gul', 'abla']],
    ciz(v, t) {
      const ilk = t < 8, ac = ilk ? v.ara(2.7, 3.3) : v.ara(10.1, 10.8), isikli = ilk ? v.ara(3.4, 3.6) * (1 - v.ara(7.2, 7.6)) : v.ara(11, 11.4);
      const kalk = ilk ? v.kare([[3.35, 0], [3.7, 1.12], [3.95, 1]]) : v.kare([[11, 0], [12, 0.62]]), gir = v.ara(5.6, 7.2);
      v.oda({ duvar: '#e4d2bd', pencere: 60, gece: true, perde: '#8a6aa0' });
      v.egri([230, 40, 330, 78, 430, 44], '#8a7a6a', 2); for (let i = 0; i < 7; i++) { const x = 246 + i * 27, y = 47 + Math.sin((i + 0.6) / 7 * PI) * 15; v.sekil([x, y, x + 18, y, x + 9, y + 20], ['#e2574c', '#4a9fd0', '#f2b632', '#5fae5b'][i % 4]); }
      kapi(v, 486, 84, 92, 188, ac, '#f3dfae');
      const grup = [['anne', 105, 44], ['dede', 190, 46], ['defne', 268, 10], ['anneanne', 340, 30]];
      const kol = (i) => kalk > 0.7 && ilk ? { sag: [22, 44 + v.dalga(8, 6, i)], sol: [-22, 44 + v.dalga(8, 6, i)] } : !ilk && kalk > 0.2 ? { sag: [16, 20 + v.dalga(3, 3, i)], sol: [-16, 20 + v.dalga(3, 3, i)] } : {};
      v.balon(64, 150 + v.dalga(1.2, 4), 0.9, '#e2574c', 62, 236); v.balon(452, 140 + v.dalga(1.1, 4, 2), 0.9, '#4a9fd0', 424, 250);
      // koltuğun arkasındakiler: yalnız koltuğun üst çizgisinden yukarısı görünür
      kirp(v, -80, -80, 800, 316, () => {
        if (!ilk) v.kisi('baba', 404, 308 + (1 - kalk) * 62, Object.assign({ yon: 0, yuz: kalk > 0.2 ? 'gul' : 'ciddi', bakX: 1.4 }, kol(4)));
        grup.forEach((g, i) => v.kisi(g[0], g[1], 304 + (1 - kalk) * g[2] * 1.45 + (kalk < 0.05 ? v.dalga(2.2, 2, i * 2) : 0), Object.assign({ yon: 0, b: g[0] === 'defne' ? 1.12 : 1, yuz: ilk ? (t > 3.4 ? (t > 4.5 ? 'sas' : 'kahkaha') : 'gul') : 'gul', konus: ilk ? t > 3.4 && t < 4.5 : t > 11 && t < 12, bakX: 1.6 }, kol(i))));
      });
      v.koltuk(236, 326, 384, '#6d8fa8');
      if (ilk && t > 2.8) { const bx = v.kare([[5.8, 536], [7.2, 470]]), j = v.kisi('baba', bx, 292 + gir * 10, { yon: t < 6 ? 0 : -1, yuru: t > 6 && t < 7.2 ? t * 8 : undefined, yuz: t < 3.4 ? 'normal' : t < 5.5 ? 'sas' : 'gul', konus: t > 5.6 && t < 6.6, sag: t > 3.4 && t < 5.4 ? [16, 40] : t > 6 ? undefined : [10, -56], sol: t > 3.4 && t < 5.4 ? [-14, -50] : undefined }); v.sekil([j.solEl[0] - 13, j.solEl[1] + 4, j.solEl[0] + 13, j.solEl[1] + 4, j.solEl[0] + 15, j.solEl[1] + 38, j.solEl[0] - 15, j.solEl[1] + 38], '#e9e4d6'); v.daire(j.solEl[0] - 5, j.solEl[1] + 5, 6, '#e2574c'); }
      if (!ilk && t > 10.3) { const yr = v.ara(12.8, 14), q = yr > 0 && yr < 1; v.kisi('abla', 534 - yr * 62, 294 + yr * 18, { yon: t < 12.8 ? 0 : -1, yuru: q ? t * 8 : undefined, yuz: t < 11.4 ? 'normal' : t < 12.1 ? 'sas' : 'kahkaha', sag: t > 11.4 && t < 12.8 ? [-14, 2] : yr >= 1 ? [50, 12 + v.dalga(5, 6)] : undefined, sol: t > 11.4 && t < 12.8 ? [12, -4] : yr >= 1 ? [42, 0] : undefined }); }
      if (ilk) v.konfeti(3.6, 260, 120);
      const kar = 0.62 * (1 - isikli); v.kutu(-80, -80, 820, 540, 'rgba(10,12,38,' + kar + ')');
      if (ac > 0 && isikli < 1) { v.c.save(); v.c.globalAlpha = (1 - isikli) * ac; v.sekil([486, 84, 486 + 74 * ac, 90, 486 + 74 * ac, 264, 420, 360, 250, 360, 486, 272], 'rgba(255,220,140,0.35)'); v.c.restore(); }
      v.soz(0.7, 2.6, 'Şşt, geliyor!'); v.soz(3.5, 5, 'SÜRPRİZ!'); v.soz(11, 12.4, 'Sürpriz…'); v.karart(Math.max(1 - v.ara(0, 0.5), t < 8 ? v.ara(7.6, 7.95) : 1 - v.ara(8, 8.5)));
    },
  });

  /* Kerem 3,3 saniyelik turu üç kez çalar; her turda üçüncü akordan önce durur */
  const TUR = 3.3, vurus = [];
  for (let i = 0; i < 3; i++) for (const [a, m] of [[0.1, 57], [0.6, 57], [1.1, 62], [2.9, 64]]) vurus.push([0.5 + i * TUR + a, m]);
  V.film('gitar çalma', {
    sn: 14.5, kapak: 2.9, salla: 0.6, ortam: 'oda',
    ses: vurus.map((q) => [q[0], 'nota', q[1], 0.8]).concat([[12.2, 'konus', 'kerem', 0.5]]),
    ciz(v, t) {
      const g = (t - 0.5) % TUR, cal = t > 0.5 && t < 0.5 + TUR * 3, yer = cal ? v.sinir(Math.min((g - 1.5) / 0.35, (2.85 - g) / 0.25), 0, 1) : 0, son = v.ara(10.8, 11.6);
      let vur = 9; for (const q of vurus) if (t >= q[0]) vur = t - q[0];
      const tel = Math.exp(-vur * 4), akor = !cal ? 0 : g < 1.05 ? 0 : g < 2.7 ? 1 : 2;
      v.kamera(v.karis(320, 332, v.yum(yer)), v.karis(214, 216, yer), 1.42 + v.yum(yer) * 0.16, () => {
        v.oda({ duvar: '#cfdbe4', zemin: '#a98662', pencere: 452, perde: '#5f87ad' });
        v.kutu(120, 70, 78, 100, '#f3ead6', 3); v.daire(159, 112, 24, '#e2a03c'); v.kutu(134, 146, 50, 8, '#8a6a4a', 2);
        v.kutu(130, 240, 380, 40, '#7b5a40', 6); v.kutu(134, 222, 372, 40, '#5f8f86', 9); v.kutu(134, 222, 372, 14, '#76a89e', 7); v.elips(176, 220, 38, 14, '#f3efe6');
        const nx = [358, 364, 370][akor] - son * 4, el = 264 + (vur < 0.25 ? v.sinir(vur / 0.2, 0, 1) * 18 : 18 * (1 - v.sinir((vur - 0.25) / 0.3, 0, 1)));
        const sr = v.yum(yer), j = tut(v, 'kerem', 320, 318, { yon: 0, b: 1.35, otur: 50, bas: yer * 0.16 + (cal ? v.dalga(3, 0.03) : 0) - son * 0.2, yuz: yer > 0.3 ? 'ciddi' : son > 0.5 ? 'normal' : 'gul', bakX: yer > 0.3 ? 2.6 : son > 0.4 ? -3 : cal ? 1.5 : 0, bakY: yer > 0.3 ? 2 : son > 0.4 ? 1 : 0.5, konus: t > 12.1 && t < 12.9, sagD: [nx + yer * v.dalga(9, 2), 228], solD: [v.karis(286, 352, sr), v.karis(el - 14, 236 + v.dalga(11, 3) * yer, sr)] });
        v.grup(284, 256, { aci: -0.36 }, () => {
          v.kutu(20, -6, 104, 12, '#6b452c', 2); v.kutu(122, -10, 26, 20, '#4f3220', 4); for (let i = 0; i < 6; i++) v.cizgi([48 + i * 12, -6, 48 + i * 12, 6], '#d9c9a0', 1.2);
          v.daire(-20, 0, 31, '#c98544'); v.daire(20, 0, 24, '#c98544'); v.daire(-20, 0, 27, '#dc9c58'); v.daire(20, 0, 20, '#dc9c58'); v.kutu(-20, -19, 40, 38, '#dc9c58'); v.daire(8, 0, 10, '#4a2f20'); v.kutu(-34, -9, 6, 18, '#4f3220', 2);
          for (let i = 0; i < 4; i++) { const y = -4.5 + i * 3, s = Math.sin(t * 70 + i) * tel * 2; v.egri([-31, y, 30, y + s, 122, y], '#f4efe2', 0.9); }
        });
        j.kolCiz(1); j.kolCiz(-1);
        for (let i = 0; i < 4; i++) { const e = j.sagEl; v.cizgi([e[0] - 5 + i * 4, e[1] - 4, e[0] - 5 + i * 4 + (i - 1.5) * yer * 2, e[1] + 5], '#d9a883', 2.6); }
        for (const q of vurus) { const p = (t - q[0]) / 1.6; if (p > 0 && p < 1) v.grup(250 - p * 34 + v.rs(q[0]) * 30, 236 - p * 92, { op: 1 - p, b: 0.8 }, () => { v.elips(0, 0, 6, 4.5, '#34507e', -0.3); v.cizgi([5, -1, 5, -21, 13, -16], '#34507e', 2.2); }); }
      });
      v.soz(12, 13.8, 'Nasıldı?'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  const sutBiyik = (dx) => (c) => { c.fillStyle = '#fffefa'; c.beginPath(); c.ellipse(dx - 5, 8.6, 7, 4, 0.18, 0, 7); c.ellipse(dx + 5, 8.6, 7, 4, -0.18, 0, 7); c.fill(); };
  V.film('süt bardağı', {
    sn: 14, kapak: 8.2, ortam: 'oda',
    ses: [[0.8, 'su'], [1.9, 'su'], [3.2, 'pop'], [6.6, 'konus', 'defne', 0.9], [8, 'gul', 'dede'], [9.9, 'konus', 'anne', 0.6], [11, 'bagir', 'defne'], [12.6, 'gul', 'defne']],
    ciz(v, t) {
      if (t < 4.4) {                                                     // mutfak: son yudumlar
        v.kamera(320, 200, 1.12, () => {
          v.mutfak(); const ic = v.ara(0.2, 0.8) * (1 - v.ara(2.6, 3.1)), a = -0.9 - v.ara(0.8, 2.4) * 1.05, dol = 0.62 - v.ara(0.9, 2.5) * 0.6, yan = t < 3.1;
          const mx = 352, my = 211, gx = mx + (Math.cos(a) * 11 - Math.sin(a) * 20) * 1.1, gy = my + (Math.sin(a) * 11 + Math.cos(a) * 20) * 1.1;
          const j = tut(v, 'defne', 320, 364, { yon: yan ? 1 : 0, b: 1.5, yuz: t < 0.7 ? 'gul' : yan ? 'uyu' : 'gul', bas: yan ? -0.06 - ic * 0.12 : v.dalga(3, 0.05), sagD: ic > 0.9 ? [gx, gy] : yan ? [v.karis(384, gx, ic), v.karis(266, gy, ic)] : [386, 270], sol: yan ? [36, -40] : [-22, -44], kafaUstu: yan ? (t > 1.5 ? sutBiyik(9) : undefined) : sutBiyik(0) });
          v.kutu(120, 282, 400, 14, '#c99a68', 4); v.kutu(132, 294, 376, 90, '#b07f50'); v.elips(230, 282, 34, 6, '#f4f1ea'); v.daire(222, 275, 9, '#c98a4a'); v.daire(238, 276, 8, '#d49a5a');
          if (ic > 0.9) v.grup(mx, my, { aci: a, b: 1.1 }, () => { v.sekil([0, 0, 22, 0, 20, 34, 2, 34], 'rgba(225,240,248,0.8)'); if (dol > 0.03) v.sekil([0, 1, 22, 1, 21, 34 * dol, 1, 34 * dol], '#fffdf8'); v.cizgi([0, 0, 2, 34, 20, 34, 22, 0], 'rgba(140,170,190,0.9)', 1.6); });
          else { const e = j.sagEl; bardak(v, e[0], yan ? Math.min(284, e[1] + 19) : 284, 1.1, t < 1 ? 0.62 : 0.03); }
          j.kolCiz(1);
        });
      } else {                                                           // koridordaki ayna
        const dd = v.ara(7, 8), an = v.ara(9.3, 10.2), kac = v.ara(10.4, 11), dn = v.kare([[4.4, 440], [5.8, 330], [10.4, 330], [11.2, 296]]);
        const uz = v.ara(8.8, 10);
        v.kamera(v.karis(282, 330, uz), v.karis(206, 200, uz), v.karis(1.38, 1.1, uz), () => {
        v.oda({ duvar: '#d9d3e4', zemin: '#a98662', pencere: false });
        const yan = (t - 5.8 > 0 && t < 10.4) ? v.dalga(2.4, 0.1) : 0;
        v.kutu(86, 58, 164, 206, '#8f6b43', 14); v.kutu(97, 69, 142, 184, '#cfe2ea', 8);
        kirp(v, 97, 69, 142, 184, () => { v.kutu(97, 69, 142, 184, '#c9dbe2'); v.kutu(97, 236, 142, 30, '#9fa9a4'); if (dn < 460) v.kisi('defne', 168 + (dn - 330) * 0.6, 318, { yon: 0, b: 1.42, yuz: t > 11 ? 'kahkaha' : t > 6 ? 'gul' : 'sas', bas: -yan, konus: t > 6.5 && t < 7.6, kafaUstu: sutBiyik(0), sag: t > 6 && t < 9 ? [-8, 20] : undefined }); if (dd > 0.3) v.kisi('dede', 262 - dd * 40, 330, { yon: 0, b: 0.95, yuz: 'kahkaha' }); v.sekil([112, 253, 172, 69, 192, 69, 132, 253], 'rgba(255,255,255,0.22)'); });
        v.kutu(150, 262, 100, 8, '#7a5a3a', 3);
        v.kisi('dede', 560 - dd * 148, 322, { yon: t > 11.8 ? 0 : -1, yuru: dd > 0 && dd < 1 ? t * 7 : undefined, yuz: t > 7.8 ? 'kahkaha' : 'gul', sag: t > 7.9 && t < 9.4 ? [22, 24] : undefined });
        if (an > 0) { const j = v.kisi('anne', 700 - an * 176, 324, { yon: -1, yuru: an < 1 ? t * 8 : undefined, yuz: t > 11 ? 'gul' : 'normal', konus: t > 9.9 && t < 10.6, sag: an > 0.6 ? [t > 11.4 ? 22 : 56, t > 11.4 ? -30 : -16] : undefined, egil: an * 0.16 }); if (an > 0.4) v.sekil([j.sagEl[0] - 12, j.sagEl[1] - 6, j.sagEl[0] + 7, j.sagEl[1] - 4, j.sagEl[0] + 5, j.sagEl[1] + 18, j.sagEl[0] - 14, j.sagEl[1] + 14], '#f7c9d2'); }
        const koru = t > 10.5 && t < 12.2;
        v.kisi('defne', dn, 330, { yon: t < 10.4 ? -1 : 0, b: 1.12, yuru: t < 5.8 && t > 4.6 ? t * 9 : undefined, yuz: koru ? 'kork' : t > 11 ? 'kahkaha' : 'gul', bas: koru ? v.dalga(9, 0.14) : yan, konus: t > 6.5 && t < 7.6, sag: koru ? [16, 8] : t > 6 && t < 9 ? [16, 20] : t > 12.2 ? [6, -20] : undefined, sol: koru ? [-6, 14] : undefined, kafaUstu: sutBiyik(t < 10.4 ? 9 : 0) });
        });
      }
      v.soz(6.4, 8.2, 'Aynı dedem olmuşum!'); v.soz(10.6, 12.2, 'Silmeyin, kalsın!'); v.karart(Math.max(1 - v.ara(0, 0.4), t < 4.4 ? v.ara(4.2, 4.4) : 1 - v.ara(4.4, 4.7)));
    },
  });

  V.film('yunuslar', {
    sn: 14, kapak: 5.2, salla: 1.7, ortam: 'deniz',
    ses: [[0.8, 'bagir', 'berke'], [1.3, 'adim'], [1.7, 'adim'], [2.1, 'adim'], [4.2, 'su'], [6.6, 'bagir', 'ela'], [9, 'su'], [9.4, 'alkis', 1.6], [12.2, 'konus', 'ben', 0.8]],
    ciz(v, t) {
      if (t < 3.4) {                                                     // güverte: herkes sağa koşuyor
        v.gok('#69b4e6', '#dcf0f8', 150); v.bulut(140 - t * 5, 54, 1); v.tepe(150, 34, '#86a99a', 4); v.deniz(148);
        v.kamera(320 + v.ara(1.4, 3.2) * 46, 180, 1.12, () => {
          v.kutu(-80, 262, 860, 160, '#b98f62'); for (let i = 0; i < 7; i++) v.cizgi([-80, 270 + i * i * 2.6, 780, 270 + i * i * 2.6], '#99714a', 1.6);
          for (let i = 0; i < 20; i++) v.kutu(-70 + i * 44, 196, 5, 68, '#eef2f4'); v.kutu(-80, 190, 860, 8, '#fbfcfc', 3); v.kutu(-80, 226, 860, 5, '#eef2f4');
          v.daire(90, 228, 21, '#e2574c'); v.daire(90, 228, 11, '#a8cddd'); v.kutu(-80, -40, 860, 58, '#f4f6f6'); v.kutu(-80, 16, 860, 7, '#3c6f9c');
          v.kutu(120, 268, 150, 12, '#3c6f9c', 3); v.kutu(130, 280, 8, 26, '#2c547a'); v.kutu(252, 280, 8, 26, '#2c547a');
          [['komsu', -60, 560, 0.2, 292], ['anneanne', 200, 470, 0.7, 296], ['berke', -160, 420, 0, 304], ['dede', 60, 380, 0.9, 312], ['ela', -240, 520, 0.4, 320], ['defne', -130, 330, 0.6, 328]].forEach((q, i) => { const p = v.ara(q[3] + 0.2, q[3] + 2.1), x = v.karis(q[1], q[2], p), k = p > 0 && p < 1; v.kisi(q[0], x, q[4], { yon: 1, yuru: k ? t * 13 + i : undefined, kos: k && q[0] !== 'dede' && q[0] !== 'anneanne', yuz: p > 0.1 ? 'sas' : 'normal', sag: p >= 1 ? [50, 6 + v.dalga(6, 4, i)] : undefined, konus: i === 2 }); });
        });
      } else {
        const yer = v.kare([[6.7, 0], [7.2, 1], [11.1, 1], [11.8, 0]]);
        v.grup(0, -yer * 380, {}, () => {                                // küpeşteden deniz
          v.gok('#69b4e6', '#dcf0f8', 120); v.bulut(470 - t * 5, 44, 0.9); v.tepe(126, 30, '#86a99a', 4); v.deniz(122, '#4d9fc4', '#1d6288');
          const geri = v.ara(11.2, 13.4);
          if (t < 10) for (let i = 0; i < 3; i++) {
            const p = (t * 0.62 + i * 0.29) % 1, su = 178 + i * 34, x = 150 + i * 120 + t * 14 - 50 + p * 90, son = i === 1 && t > 6.3, y = son ? su - v.ara(6.3, 7.1) * 90 : su + 30 - Math.sin(p * PI) * 46;
            kirp(v, -80, -80, 800, su + 82, () => yunus(v, son ? 330 : x, y, 0.92 + i * 0.12, son ? -0.95 : -Math.cos(p * PI) * 0.6));
            for (let k = 0; k < 5; k++) v.elips((son ? 330 : x) - 44 + k * 22, su + 3 + v.dalga(5, 2, k + i), 15, 4, 'rgba(255,255,255,0.7)');
          } else for (let k = 0; k < 4; k++) { v.c.strokeStyle = 'rgba(255,255,255,' + (0.6 - k * 0.12) * (1 - geri * 0.5) + ')'; v.c.lineWidth = 3; v.c.beginPath(); v.c.ellipse(330, 214, 30 + k * 34 + geri * 40, 7 + k * 8 + geri * 8, 0, 0, 7); v.c.stroke(); }
          for (let i = 0; i < 12; i++) v.kutu(-40 + i * 62, 300, 7, 90, '#dfe6ea'); v.kutu(-80, 288, 820, 15, '#fbfcfc', 5);
          for (const [x, r, f] of [[70, '#e0703a', 0], [560, '#b34a6a', 2]]) { const u = t < 6.5 ? 0 : 1, ex = x + (x < 300 ? 62 : -62), ey = 246 - v.dalga(5, 6, f) * u; v.cizgi([x, 372, x + (x < 300 ? 22 : -22), 296, ex, ey], r, 24); v.daire(ex, ey, 12, '#e6b18a'); v.cizgi([ex, ey, ex + (x < 300 ? 22 : -22), ey - 10], '#e6b18a', 7); }
        });
        if (yer > 0) v.grup(0, (1 - yer) * 380, {}, () => {              // telefon yere bakıyor
          v.kutu(-80, -20, 820, 480, '#b98f62'); for (let i = -3; i < 13; i++) v.cizgi([i * 62, -20, i * 62 - (i - 5) * 6, 420], '#93693f', 2.4); for (let i = 0; i < 16; i++) v.daire(i * 62 % 620 + 12, 40 + (i % 3) * 120, 2, '#7a5533');
          v.kutu(-80, -20, 820, 30, '#eef2f4'); v.kutu(-80, 8, 820, 5, '#a9b6bd');
          for (const [x, r] of [[60, '#7a4a35'], [116, '#7a4a35'], [500, '#d8d4cc'], [552, '#d8d4cc']]) { const zip = t > 8.2 && t < 9.6 ? Math.abs(v.dalga(9, 9, x)) : 0; v.elips(x, 66, 19, 7, 'rgba(30,20,10,0.25)'); v.kutu(x - 15, 28 - zip, 30, 40, r, 13); v.kutu(x - 13, 4 - zip, 26, 30, x < 300 ? '#5a6473' : '#40506e', 5); }
          const s = v.ara(7.7, 9.3); if (s > 0 && s < 1) v.c.save(), v.c.globalAlpha = 0.34, v.grup(-90 + s * 820, 200 - Math.sin(s * PI) * 60, { aci: -0.6 + s * 1.2, b: 2.3 }, () => { v.elips(0, 0, 50, 15, '#2a1c10'); v.sekil([-44, 0, -72, -14, -64, 2, -74, 15], '#2a1c10'); v.sekil([-14, -12, -20, -30, 8, -13], '#2a1c10'); v.elips(48, 3, 14, 5, '#2a1c10'); }), v.c.restore();
          for (const x of [262, 372]) { v.elips(x, 316, 34, 12, 'rgba(30,20,10,0.25)'); v.kutu(x - 27, 238, 54, 84, '#3f8f6b', 25); v.kutu(x - 27, 300, 54, 90, '#3b4660', 12); v.elips(x, 256, 17, 11, '#f0efe8'); for (let k = 0; k < 3; k++) v.cizgi([x - 11, 270 + k * 9, x + 11, 270 + k * 9], '#f7f6f0', 3); }
          if (t > 9.1) for (let i = 0; i < 26; i++) { const p = v.ara(9.1 + v.rs(i) * 0.4, 9.5 + v.rs(i) * 0.5); if (p > 0) v.elips(30 + v.rs(i + 9) * 580, 60 + v.rs(i + 30) * 280, 11 * p * (0.5 + v.rs(i + 60)), 6 * p * (0.5 + v.rs(i + 60)), 'rgba(90,130,160,0.55)'); }
        });
      }
      v.soz(0.6, 2.4, 'Yunus var, koşun!'); v.soz(8.3, 10.2, 'Tamamen çıktı, gördünüz mü!'); v.soz(12, 13.8, 'Ben çektim mi şimdi?');
    },
  });

  /* Hava işaretleri (kâğıttan kesilmiş) */
  const havaIsareti = (v, tur, x, y, b) => v.grup(x, y, { b: b }, () => {
    const s = v.dalga(2.4, 0.06);
    if (tur === 0) v.grup(0, 0, { aci: s * 2 }, () => { for (let i = 0; i < 8; i++) { const a = i * PI / 4; v.cizgi([Math.cos(a) * 19, Math.sin(a) * 19, Math.cos(a) * 27, Math.sin(a) * 27], '#f2a93b', 5); } v.daire(0, 0, 16, '#f9c93c'); v.daire(-5, -2, 2, '#6b4a20'); v.daire(5, -2, 2, '#6b4a20'); v.egri([-6, 4, 0, 9, 6, 4], '#6b4a20', 2); });
    else { v.bulut(3, 2, 0.8, tur === 1 ? '#8295aa' : '#c3d2e0'); for (let i = 0; i < 4; i++) { if (tur === 1) v.cizgi([-15 + i * 11, 18, -18 + i * 11, 28], '#3f86c4', 4); else { const q = -15 + i * 11, w = 20 + (i % 2) * 8; v.cizgi([q - 4, w, q + 4, w], '#5fa3cf', 2); v.cizgi([q - 2, w - 4, q + 2, w + 4], '#5fa3cf', 2); v.cizgi([q + 2, w - 4, q - 2, w + 4], '#5fa3cf', 2); } } }
  });
  V.film('hava durumu', {
    sn: 15, kapak: 9.6, salla: 0.7, ortam: 'oda',
    ses: [[0.8, 'konus', 'defne', 1], [2.6, 'pop'], [3.6, 'konus', 'defne', 0.9], [5.6, 'pop'], [7, 'konus', 'defne', 0.9], [8.9, 'pop'], [11.6, 'hisirti'], [12.2, 'konus', 'defne', 1.4]],
    ciz(v, t) {
      v.oda({ duvar: '#dcd6ec', zemin: '#b48a62', pencere: false, y: 292 });
      v.kutu(112, 34, 448, 212, '#cfe6c4', 3); v.egri([112, 176, 200, 150, 300, 196, 420, 160, 560, 190, 560, 246, 112, 246], '#b7d9a8', 0, true); v.egri([330, 34, 356, 90, 322, 140, 372, 200, 360, 246], '#7fb8dc', 9); v.egri([150, 226, 260, 206, 400, 226, 540, 206], '#e8d6a2', 7);
      for (const [x, y] of [[112, 34], [560, 34], [112, 246], [560, 246]]) v.grup(x, y, { aci: x === y ? 0 : (x > 300) === (y > 100) ? -0.7 : 0.7 }, () => v.kutu(-14, -5, 28, 10, 'rgba(240,225,150,0.9)'));
      const ev = (x, y, r, cati) => { v.kutu(x - 18, y - 24, 36, 26, r); v.sekil([x - 24, y - 23, x, y - 44, x + 24, y - 23], cati); v.kutu(x - 5, y - 12, 10, 14, '#7a5a3a'); };
      ev(172, 214, '#f2d7b0', '#d8584a'); v.kutu(278, 176, 66, 36, '#f0c27a'); v.kutu(272, 170, 78, 8, '#b5653a'); for (let i = 0; i < 4; i++) v.kutu(284 + i * 15, 184, 9, 11, '#6d93ad'); v.cizgi([311, 170, 311, 146], '#7a7a80', 2); v.sekil([311, 146, 327, 151, 311, 157], '#e2574c'); ev(500, 212, '#e9d3e2', '#8a5aa8');
      const yerler = [[182, 122, 2.6, 0], [312, 108, 5.6, 1], [494, 122, 8.9, 2]];
      const x = v.kare([[0, 250], [1.2, 250], [2.2, 132], [3.6, 132], [5.1, 262], [6.8, 262], [8.4, 444], [10, 444], [11.2, 330]]), yuru = (t > 1.2 && t < 2.2) || (t > 3.6 && t < 5.1) || (t > 6.8 && t < 8.4) || (t > 10 && t < 11.2), son = t > 11.2, sola = (t > 1.2 && t < 2.2) || (t > 10 && t < 11.2);
      for (const q of yerler) if (t >= q[2]) havaIsareti(v, q[3], q[0], q[1], 1.05 + Math.max(0, 0.25 - (t - q[2])) * 0.8);
      const kac = t < 2.6 ? 0 : t < 5.6 ? 1 : t < 8.9 ? 2 : 3, h = yerler[Math.min(kac, 2)], fark = t - h[2], uzan = !son && kac < 3 && fark > -0.6 ? v.yum(v.sinir((fark + 0.6) / 0.5, 0, 1)) : 0, onceki = kac > 0 ? yerler[kac - 1] : null, goster = onceki && t < onceki[2] + 0.9;
      const ac = v.ara(11.5, 11.9), o = { yon: son || t < 1.2 ? 0 : sola ? -1 : 1, b: 1.55, yuru: yuru ? t * 8 : undefined, yuz: son ? 'gul' : uzan > 0.5 ? 'ciddi' : 'gul', konus: (t > 0.7 && t < 1.8) || (t > 3.5 && t < 4.6) || (t > 6.9 && t < 8) || (t > 12.1 && t < 13.6), bas: son ? v.dalga(2, 0.05) : 0, kiy: { ust: '#3c6fb0' } };
      // sıradaki işaret elinde; yerine uzanınca haritaya yapışır
      if (son) { o.sagD = [x + 44, 196]; o.sol = [-24, -44]; } else if (uzan > 0 || goster) { const q = goster ? onceki : h, k = goster ? 1 : uzan; o.sagD = [v.karis(x + 40, q[0] - 6, k), v.karis(250, q[1] + 22, k)]; } else if (!yuru) o.sag = [30, -26]; else o.sag = [26, -30];
      const j = tut(v, 'defne', x, 346, o), e = j.sagEl;
      if (!son && kac < 3 && !goster) havaIsareti(v, h[3], e[0] + (sola ? -4 : 6) , e[1] - 16, 0.95), v.daire(e[0], e[1], 7, '#f0c3a0');
      if (son) { v.cizgi([e[0], e[1] + 16, e[0], e[1] - 74], '#6b4a32', 4); v.egri([e[0], e[1] + 16, e[0] + 2, e[1] + 25, e[0] + 9, e[1] + 23, e[0] + 9, e[1] + 17], '#6b4a32', 4); const g = 14 + ac * 74, ty = e[1] - 78; v.c.fillStyle = '#e2574c'; v.c.beginPath(); v.c.ellipse(e[0], ty + 24, g, 20 + ac * 30, 0, PI, 0); for (let i = 0; i < 4; i++) v.c.ellipse(e[0] + g - g / 4 - i * g / 2, ty + 24, g / 4, 6 * ac, 0, 0, PI, true); v.c.fill(); v.c.fillStyle = '#f7d154'; v.c.beginPath(); v.c.ellipse(e[0], ty + 24, g / 2, 20 + ac * 30, 0, PI, 0); v.c.fill(); v.cizgi([e[0], ty - 26 * ac + 4, e[0], ty - 34 * ac], '#6b4a32', 3); v.daire(e[0], e[1], 8, '#f0c3a0'); }
      v.soz(3.4, 5.4, 'Bizim ev güneşli, okulda yağmur var.'); v.soz(6.9, 9.4, 'Anneanneme de kar yağıyor.'); v.soz(12, 14.4, 'Şemsiyenizi unutmayın!'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  const RAKET = (v, e, yon, renk, aci) => v.grup(e[0], e[1], { bx: yon, aci: 0 }, () => v.grup(0, 0, { aci: aci || 0 }, () => { v.kutu(-3, -10, 6, 18, '#c99a62', 2); v.elips(0, -22, 12, 15, v.koyu(renk, 0.25)); v.elips(1, -22, 11, 14, renk); }));
  V.film('masa tenisi', {
    sn: 15.5, kapak: 7.95, ortam: 'oda',
    ses: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => [1 + i * 0.62, 'pop']).concat([[8.15, 'miyav'], [8.6, 'carp'], [9.2, 'bagir', 'ben'], [12, 'hisirti'], [13.4, 'konus', 'baba', 0.9]]),
    ciz(v, t) {
      const KAP = 1 + 11.5 * 0.62;                                       // kedinin topu kaptığı an
      if (t < 10.6) {
        v.oda({ duvar: '#e6dcc4', zemin: '#a87f59', pencere: 262, perde: '#7a9f7d' });
        v.kutu(40, 70, 70, 54, '#8a6a4a', 3); v.kutu(46, 76, 58, 42, '#a9cfe0', 2); v.sekil([46, 118, 70, 92, 84, 106, 92, 98, 104, 118], '#6b9a62');
        const n = Math.floor((t - 1) / 0.62), p = ((t - 1) / 0.62) % 1, sagdan = n % 2 !== 0, oyun = t >= 1 && t < KAP;
        const vur = (tek) => { let m = 0; for (let i = tek; i < 12; i += 2) { const d = t - (1 + i * 0.62); if (d > -0.22 && d < 0.3) m = Math.max(m, 1 - Math.abs(d) / 0.3); } return v.yum(m); };
        let tx = 184, ty = 196;
        if (oyun) { tx = sagdan ? 462 - p * 278 : 184 + p * 278; ty = p < 0.68 ? 196 + 34 * (p / 0.68) - Math.sin(p / 0.68 * PI) * 38 : 230 - 34 * ((p - 0.68) / 0.32) - Math.sin((p - 0.68) / 0.32 * PI) * 6; }
        const sas = t > 8.2, va = vur(0), vb = vur(1);
        const b1 = tut(v, 'ben', 122, 322, { yon: 1, b: 1.1, egil: 0.1, yuz: sas ? 'sas' : 'gul', sagD: t < 1 ? [178, 212] : sas ? [160, 236] : [168 + va * 8, 214 - va * 6 + v.dalga(4, 3)], solD: t < 0.85 ? [184, 206] : undefined, konus: t > 9.1 && t < 9.8 });
        const b2 = tut(v, 'baba', 526, 322, { yon: -1, egil: 0.14, yuz: sas ? 'sas' : 'gul', sagD: sas ? [486, 232] : [480 - vb * 9, 214 - vb * 6 + v.dalga(4, 3, 1)] });
        RAKET(v, b1.sagEl, 1, '#d8483a', 0.15 + va * 0.25); RAKET(v, b2.sagEl, -1, '#3a6fb0', 0.15 + vb * 0.25);
        const zip = v.ara(7.55, KAP), masada = t >= KAP;
        v.golge(320, 320, 150); for (const x of [214, 420]) v.kutu(x, 232, 8, 72, '#7a5333'); v.kutu(212, 288, 214, 6, '#7a5333');
        if (t < 7.55) v.kedi(320, 318, { hal: 'otur', b: 0.98, basX: v.sinir((tx - 320) / 13, -10, 10), basY: -2, bakX: v.sinir((tx - 320) / 60, -2, 2), bakY: -1.5 });
        v.kutu(194, 238, 9, 82, '#8f6440'); v.kutu(438, 238, 9, 82, '#8f6440'); v.sekil([182, 240, 204, 217, 436, 217, 458, 240], '#b98253'); v.kutu(182, 240, 276, 9, '#966742', 2);
        const dev = v.ara(8.45, 8.8);                                    // kitap file
        for (let i = 0; i < 4; i++) v.grup(326 - i * 5 + dev * (12 + i * 9), 221 + i * 6, { aci: dev * 1.42 }, () => { const r = ['#b8483f', '#3f7fae', '#e0a52e', '#5b9a62'][i]; v.sekil([-9, 0, -2, -27, 2, -27, 9, 0], r); v.sekil([2, -27, 9, 0, 5, 0], v.koyu(r, 0.25)); });
        if (t < KAP) v.daire(tx, t < 1 ? 196 : ty, 5.5, '#fffdf4');
        if (t >= 7.55) {                                                  // sıçra, kap, masaya in, kaç
          const x = t < KAP ? v.karis(316, 288, zip) : v.kare([[KAP, 288], [8.55, 330], [9.1, 344], [9.7, 440], [10.5, 720]]), y = t < KAP ? 318 - zip * 106 - Math.sin(zip * PI) * 16 : v.kare([[KAP, 212], [8.55, 234], [9.1, 234], [9.4, 220], [9.75, 326], [10.5, 326]]);
          v.kedi(x, y, { hal: 'yuru', b: 0.98, yuru: masada && t < 9.7 ? 0.6 : t * 16 }); if (masada) v.daire(x + 38, y - 31, 5.5, '#fffdf4');
        }
      } else {                                                           // top koltuğun altında
        v.kamera(320, 206, 1.22, () => {
          v.oda({ duvar: '#e6dcc4', zemin: '#a87f59', pencere: false }); v.kutu(250, 70, 140, 74, '#8a6a4a', 3); v.kutu(258, 78, 124, 58, '#f0e6cf', 2); v.daire(320, 108, 18, '#d98a5a');
          const it = v.kare([[12.1, 0], [12.5, 1], [12.9, 0], [13.2, 1], [13.8, 0.7]]), bx = v.kare([[10.7, 90], [11.5, 296], [12.35, 296], [12.7, 330], [13.1, 330], [13.5, 352]]), al = bx > 190;
          v.kutu(196, 262, 262, 34, '#4f3524', 4); if (al) v.daire(bx, 289, 6, '#efe9d6');
          for (const x of [186, 452]) v.kutu(x, 270, 11, 30, '#5a4030'); v.koltuk(326, 282, 280, '#b5745a');
          v.kedi(380, 184, { hal: 'yat', b: 0.95, bakY: 1.5 });
          if (t < 11.7) { v.kisi('ben', 20 + v.ara(10.8, 11.6) * 92, 308, { yon: 1, yuru: t * 9, yuz: 'sas' }); v.kisi('baba', 640 - v.ara(10.8, 11.6) * 96, 310, { yon: -1, yuru: t * 9, yuz: 'sas' }); if (!al) v.daire(bx, 294, 6, '#fffdf4'); }
          else { const j = tut(v, 'ben', 112, 310, { yon: 1, comel: 1, egil: 0.85, sagD: [160 + it * 16, 292], solD: [146 + it * 12, 296], yuz: 'ciddi' }); v.cizgi([j.solEl[0] - 16, 297, j.sagEl[0] + 92, 291], '#d9b25a', 5); j.kolCiz(1);
            tut(v, 'baba', 544, 312, { yon: -1, comel: 1, egil: 0.95, bas: 0.2, sagD: [486, 306], solD: [512, 310], yuz: 'normal', konus: t > 13.3 && t < 14.5 }); }
        });
      }
      v.soz(9, 10.4, 'Pamuk, top!'); v.soz(13.3, 15.2, 'Görüyorum ama uzanamıyorum.'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  const dinleti = []; [[0.6, [60, 64, 67, 72, 71, 67, 64]], [6.9, [64, 67, 72, 76, 72]]].forEach((q) => q[1].forEach((m, i) => dinleti.push([q[0] + i * 0.48, 'nota', m, 0.6])));
  V.film('piyano', {
    sn: 15.5, kapak: 12.6, salla: 0.7, ortam: null,
    ses: dinleti.concat([[5.1, 'ruzgar'], [10.2, 'alkis', 1], [11, 'alkis', 4], [12, 'islik'], [13, 'bagir', 'baba']]),
    ciz(v, t) {
      const dur = t > 4.1 && t < 6.7, yak = v.ara(3.9, 4.8) * (1 - v.ara(6.6, 7.4));
      if (t < 10.7) v.kamera(v.karis(320, 262, yak), v.karis(180, 168, yak), 1 + yak * 0.7, () => {
        v.kutu(-60, -60, 760, 340, '#6d2733'); for (let i = 0; i < 22; i++) v.kutu(-50 + i * 34, -60, 14, 322, i % 2 ? '#7f303d' : '#5c1f2a'); v.kutu(-60, -60, 760, 84, '#8a3442'); for (let i = 0; i < 12; i++) v.elips(-20 + i * 62, 24, 32, 15, '#8a3442');
        v.kutu(-60, 246, 760, 40, '#b5835a'); v.kutu(-60, 282, 760, 120, '#7d5638'); v.sekil([300, -60, 380, -60, 560, 272, 130, 272], 'rgba(255,240,200,0.13)'); v.elips(330, 268, 210, 13, 'rgba(255,235,190,0.22)');
        v.sekil([322, 172, 506, 172, 486, 76, 350, 108], '#1d1b22'); v.sekil([332, 168, 498, 168, 480, 84, 356, 113], '#4a3a34'); v.cizgi([452, 170, 462, 104], '#8a7a5a', 3);
        const kalk = t > 9.3, cal = !kalk && !dur && t > 0.5, nf = v.ara(4.8, 5.6) * (1 - v.ara(5.9, 6.5)), al = v.ara(4.1, 4.5) * (1 - v.ara(6.3, 6.7));
        v.kutu(196, 214, 46, 9, '#33303a', 3); v.cizgi([204, 222, 200, 266], '#33303a', 5); v.cizgi([234, 222, 238, 266], '#33303a', 5);
        if (kalk) v.kisi('ela', v.kare([[9.3, 218], [9.9, 166]]), 268, { yon: -1, b: 1.25, yuru: t < 9.9 ? t * 8 : undefined, egil: v.ara(10, 10.3) * 0.75, sag: t > 9.9 ? [12, -50] : undefined, yuz: 'gul' });
        const p1 = Math.sin(t * 6.5) * 9, p2 = Math.abs(Math.sin(t * 13)) * 4;
        const pz = kalk ? null : tut(v, 'ela', 218, 266, { yon: 1, b: 1.25, otur: 50, egil: 0.06 + (cal ? v.dalga(1.6, 0.07) : 0) - nf * 0.13, bas: cal ? v.dalga(1.6, 0.08) : -nf * 0.2, yuz: dur ? (t < 4.7 ? 'sas' : t < 6 ? 'uyu' : 'gul') : t < 2.4 ? 'ciddi' : 'gul', sagD: [v.karis(278 + p1, 258, al), v.karis(186 - p2, 214, al)], solD: [v.karis(272 - p1 * 0.6, 250, al), v.karis(185 - (4 - p2), 216, al)] });
        v.kutu(262, 192, 60, 8, '#f5f2ea', 2); for (let i = 0; i < 8; i++) v.kutu(265 + i * 6, 192, 2.4, 5, '#22202a'); v.sekil([262, 200, 300, 200, 300, 172, 500, 172, 516, 186, 510, 212, 262, 212], '#26232c'); v.kutu(300, 172, 204, 6, '#3d3945', 3);
        for (const x of [280, 372, 484]) { v.sekil([x - 6, 212, x + 6, 212, x + 3, 262, x - 3, 262], '#26232c'); v.daire(x, 264, 4, '#8a7a5a'); } v.cizgi([330, 212, 334, 256, 322, 260], '#5a5038', 3);
        if (pz && dur && nf > 0) for (let i = 0; i < 3; i++) { const q = (t * 0.8 + i / 3) % 1; v.egri([268 + q * 26, 142 + i * 7, 278 + q * 26, 138 + i * 7, 290 + q * 28, 142 + i * 7], 'rgba(255,255,255,' + 0.5 * nf * (1 - q) + ')', 2); }
        if (!dur) for (const q of dinleti) { const p = (t - q[0]) / 1.7; if (p > 0 && p < 1) v.grup(360 + v.rs(q[0]) * 90 + p * 26, 120 - p * 74, { op: 1 - p }, () => { v.elips(0, 0, 6, 4.5, '#f2dca0', -0.3); v.cizgi([5, -1, 5, -21, 13, -16], '#f2dca0', 2.2); }); }
        for (let i = 0; i < 9; i++) { const x = 6 + i * 80, y = 346 + (i % 2) * 8 + v.dalga(1.1, 1.5, i); v.elips(x, y + 46, 40, 34, '#1f1a26'); v.daire(x, y, 23, '#2a2331'); if (i % 3 === 0) v.daire(x, y - 25, 9, '#2a2331'); }
      }); else {                                                         // salon: en çok arka sıra alkışlıyor
        v.kamera(320, v.karis(190, 160, v.ara(11.6, 13)), 1 + v.ara(11.6, 13) * 0.2, () => {
          v.kutu(-60, -60, 760, 480, '#8d7a86'); for (let i = 0; i < 7; i++) v.kutu(-40 + i * 110, -60, 70, 300, '#9a8793', 4); v.kutu(-60, 236, 760, 200, '#5d4a52'); v.isik(320, 40, 330, '255,235,190', 0.35);
          [['dede', 96], ['anne', 206], ['baba', 322], ['abla', 432], ['defne', 536]].forEach((q, i) => { const zp = Math.abs(v.dalga(6, q[0] === 'defne' || q[0] === 'baba' ? 9 : 4, i)); if (q[0] === 'defne') v.kutu(504, 236 , 66, 40, '#a8404c', 6); const kol = q[0] === 'baba' && t > 12 ? { sag: [18, 42 + v.dalga(9, 8)], sol: [-18, 42 + v.dalga(9, 8, 1)] } : alkis(t * 1.1, i); v.kisi(q[0], q[1], (q[0] === 'defne' ? 244 : 286) - zp, Object.assign({ yon: 0, b: q[0] === 'defne' ? 1.15 : 1, yuz: 'kahkaha', konus: q[0] === 'baba' && t > 12.8 && t < 14 }, kol)); });
          [['hoca', 40, 0], ['kerem', 152, '#7d8a62'], ['komsu', 264, 0], ['berke', 378, 0], ['komsu', 492, '#7a5aa0'], ['anneanne', 604, '#4d7f8c']].forEach((q, i) => { v.kutu(q[1] - 42, 288, 84, 120, '#a8404c', 14); const a = Math.abs(Math.sin(t * 4 + i)) * 8; v.kisi(q[0], q[1], q[0] === 'kerem' || q[0] === 'berke' ? 372 : 398, { yon: 0, otur: 46, yuz: 'gul', kiy: q[2] ? { ust: q[2] } : {}, sag: [-15 + a, -13], sol: [15 - a, -13] }); });
        });
      }
      v.soz(13, 14.8, 'Bravo Ela!'); v.karart(Math.max(1 - v.ara(0, 0.5), t < 10.7 ? v.ara(10.55, 10.7) * 0.8 : 0.8 - v.ara(10.7, 10.95) * 0.8));
    },
  });

  /* Geyik: (x,y) ayak hizası; bak: bize dönük baş; kos: sıçrama evresi */
  const geyik = (v, x, y, b, o) => v.grup(x, y, { b: b, aci: o.kos ? Math.sin(o.kos) * 0.12 : 0 }, () => {
    const r = '#b07a48', k = '#8f5f37', f = o.kos;
    for (const [bx, q, rr] of [[-22, 0, k], [20, PI, k], [-28, 0.6, r], [26, PI + 0.6, r]]) { const s = f ? Math.sin(f + q) * 22 : 0; v.cizgi([bx, -52, bx + s * 0.5, -28, bx + s, -2 - (f ? 6 : 0)], rr, 6); v.cizgi([bx + s, -3 - (f ? 6 : 0), bx + s, -1 - (f ? 6 : 0)], '#3a2a20', 6.5); }
    v.elips(0, -62, 38, 18, r); v.elips(4, -52, 28, 8, '#cfa377'); v.elips(-38, -68, 6, 9, '#f3e8d8', 0.4); for (let i = 0; i < 6; i++) v.daire(-22 + i * 8, -70 + (i % 2) * 6, 2, '#d9b48c');
    v.sekil([18, -72, 38, -58, 54, -100, 38, -108], r); v.sekil([30, -56, 38, -58, 52, -92, 45, -90], '#cfa377');
    const hx = 46, hy = -110 + (o.basY || 0), kl = o.kulak || 0;
    if (o.bak) {
      for (const q of [-1, 1]) { v.egri([hx + q * 6, hy - 12, hx + q * 12, hy - 28, hx + q * 24, hy - 34, hx + q * 23, hy - 50], '#7a5a3c', 3.6); v.cizgi([hx + q * 15, hy - 30, hx + q * 13, hy - 44], '#7a5a3c', 3.2); v.elips(hx + q * 19, hy - 8 - (q > 0 ? kl * 3 : 0), 11, 5.5, r, q * (-0.35 - (q > 0 ? kl * 0.4 : 0))); v.elips(hx + q * 19, hy - 8 - (q > 0 ? kl * 3 : 0), 7, 3, '#e0b9a0', q * (-0.35 - (q > 0 ? kl * 0.4 : 0))); }
      v.elips(hx, hy, 12, 14, r); v.elips(hx, hy + 11, 7.5, 9, '#cfa377'); v.elips(hx, hy + 16, 4, 3, '#2a2020'); for (const q of [-1, 1]) if (o.kirp) v.cizgi([hx + q * 8 - 2.5, hy - 1, hx + q * 8 + 2.5, hy - 1], '#2a2020', 1.8); else { v.elips(hx + q * 8, hy - 1, o.sas ? 3.8 : 3, o.sas ? 4.4 : 3.6, '#2a2020'); v.daire(hx + q * 8 + 1, hy - 2.4, 1, '#fff'); }
    } else { for (const q of [0, 7]) { v.egri([hx - 4 + q, hy - 9, hx - 12 + q, hy - 24, hx - 8 + q, hy - 32, hx - 4 + q, hy - 44], '#7a5a3c', 3.4); v.cizgi([hx - 11 + q, hy - 26, hx - 22 + q, hy - 36], '#7a5a3c', 3); } v.elips(hx - 12, hy - 8, 11, 5, r, 0.4); v.elips(hx + 2, hy, 14, 11, r); v.elips(hx + 15, hy + 5, 11, 6.5, '#cfa377', 0.2); v.daire(hx + 25, hy + 4, 2.8, '#2a2020'); v.daire(hx + 6, hy - 3, 2.6, '#2a2020'); }
  });
  V.film('yaban hayatı', {
    sn: 14.5, kapak: 3.4, salla: 0.8, ortam: 'bahce',
    ses: [[0.3, 'vinn'], [2.4, 'konus', 'defne', 0.6], [8.9, 'hisirti'], [9.5, 'pop'], [9.7, 'hisirti'], [10.2, 'adim'], [10.5, 'adim'], [12, 'konus', 'defne', 0.6]],
    ciz(v, t) {
      const yol = v.kare([[0, 620], [2.2, 0]]), yak = v.ara(4, 5) * (1 - v.ara(7.2, 8.2)), kac = v.ara(9.9, 11.5), ac = v.ara(9.35, 9.55);
      v.kamera(v.karis(320, 452, yak), v.karis(180, 136, yak), 1 + yak * 1.1, () => {
        v.gok('#9fcbdc', '#e2efdf', 200); v.tepe(180, 60, '#8fb58d', 3);
        for (let i = 0; i < 16; i++) v.cam(((i * 71 + yol * 0.55 + 90) % 1130) - 90, 196 + (i % 3) * 5, 1.25 + v.rs(i) * 0.4, ['#3f7458', '#4a8262', '#356a52'][i % 3]);
        v.cimen(190, '#8cb866', '#5d8f45'); for (let i = 0; i < 6; i++) v.cam(((i * 190 + yol + 40) % 1140) - 100, 214, 1.9, '#2c5f47');
        const gx = 420 + yol;
        if (t < 9.9) geyik(v, gx, 232, 0.95, { bak: t > 1.8, basY: v.kare([[8.8, 0], [9.5, 0], [9.6, -7]]), kulak: Math.max(0, v.dalga(2.6, 1.6) - 0.6), kirp: (t % 2.3) < 0.13 && t < 9, sas: t > 9.45 });
        else if (kac < 1) geyik(v, 420 + kac * 390, 228 - Math.abs(Math.sin(kac * PI * 3)) * 40, 0.95 - kac * 0.2, { kos: kac * PI * 6 + 0.01 });
        for (let i = 0; i < 9; i++) v.cizgi([330 + i * 26 + yol, 238, 334 + i * 26 + yol + v.dalga(1.5, 2, i), 216 - v.rs(i) * 8], '#4f8a3e', 3);
        // arabanın içi: ortası boş çerçeve
        const c = v.c; c.fillStyle = '#59636d'; c.beginPath(); c.rect(-80, -80, 800, 540); c.roundRect(34, 34, 566, 204, 26); c.fill('evenodd'); c.strokeStyle = '#2d343b'; c.lineWidth = 7; c.beginPath(); c.roundRect(34, 34, 566, 204, 26); c.stroke(); v.kutu(136, 30, 16, 212, '#2d343b');
        v.kutu(-80, 246, 800, 9, '#6d7882'); v.kutu(420, 280, 110, 15, '#3c454d', 7); v.kutu(520, 262, 34, 10, '#aab3ba', 5); v.sekil([26, 34, 220, 34, 90, 238, 34, 238], 'rgba(255,255,255,0.07)');
        v.kutu(136, 190, 52, 220, '#3b434b', 16); v.kutu(142, 140, 40, 42, '#3b434b', 12); v.kutu(-40, 300, 190, 120, '#3b434b', 14);
        const d = tut(v, 'defne', 70, 392, { yon: 1, b: 1.5, yuz: t < 1.8 ? 'normal' : t < 9.6 ? 'sas' : t < 11.2 ? 'sas' : 'uzgun', konus: (t > 2.3 && t < 3) || (t > 12 && t < 12.8), sagD: t > 1.8 && t < 11.5 ? [120, 222] : undefined, solD: t > 1.8 && t < 11.5 ? [108, 232] : undefined });
        const uz = v.ara(12.9, 13.6), ko = v.ara(8.2, 9), px = 292, py = v.karis(300, 262, ko);
        const b = tut(v, 'baba', 216, 402, { yon: 1, b: 1.42, otur: 46, yuz: t < 1.8 ? 'normal' : t < 9.5 ? 'gul' : t < 12.8 ? 'sas' : 'gul', bas: t > 12.2 ? 0.05 : -0.03, sagD: ko > 0 ? [px + 9 + ac * 6, py - 8] : [312, 300], solD: ko > 0 ? [px - 14 - ac * 4, py - 4] : [300, 306] });
        c.strokeStyle = '#23282d'; c.lineWidth = 9; c.beginPath(); c.ellipse(352, 306, 15, 48, 0.25, 0, 7); c.stroke(); v.cizgi([354, 306, 400, 330], '#23282d', 11);
        if (ko > 0) { v.grup(px, py, { b: 1.15 }, () => { v.sekil([-19 - ac * 3, -20, 19 + ac * 3, -20, 17, 26, -17, 26], '#e0742e'); v.elips(0, 6, 11, 9, '#f7d154'); v.kutu(-17, 21, 34, 5, '#b8551c'); if (ac > 0) { v.elips(0, -20, 21, 5, '#7a3a14'); for (let i = 0; i < 4; i++) v.elips(-11 + i * 7, -21 - (i % 2) * 3, 5, 3.4, '#f6cf6a', i); } else v.kutu(-20, -24, 40, 5, '#b8551c'); }); b.kolCiz(1); }
        if (t > 9.45 && t < 10.5) for (let i = 0; i < 7; i++) { const g = t - 9.45; v.elips(px + (v.rs(i) - 0.5) * 130 * g, py - 26 - (70 + v.rs(i + 4) * 60) * g + 190 * g * g, 6, 4, '#f6cf6a', g * 5 + i); }
      });
      v.soz(2.3, 3.9, 'Geyik!'); v.soz(11.9, 13.6, 'Baba ya…'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  /* Bağcıklı ayakkabı: (x,y) bileğin girdiği ağız, burun +x yönünde */
  const ayakkabi = (v, x, y, b, aci) => v.grup(x, y, { b: b, aci: aci || 0 }, (c) => { c.fillStyle = '#6b3f26'; c.beginPath(); c.moveTo(-14, -4); c.quadraticCurveTo(-17, 10, -13, 19); c.lineTo(48, 19); c.quadraticCurveTo(50, 5, 32, 3); c.quadraticCurveTo(20, 1, 13, -8); c.closePath(); c.fill(); v.kutu(-15, 17, 65, 6, '#33211a', 3); v.elips(0, -5, 14, 4, '#33211a', -0.12); for (let i = 0; i < 3; i++) v.cizgi([14 + i * 6, -3 + i * 3, 20 + i * 6, -7 + i * 4], '#f0e2c4', 2); });
  V.film('yeni video 5', {
    sn: 13.5, kapak: 6.6, ortam: 'oda',
    ses: [[1.6, 'hisirti'], [2.4, 'miyav'], [3.4, 'gicir'], [4.6, 'adim'], [6, 'gicir'], [7.4, 'adim'], [9.2, 'carp'], [10.6, 'konus', 'baba', 1]],
    ciz(v, t) {
      const cx = v.kare([[2.6, 452], [3.5, 418], [4, 420], [5.2, 356], [5.7, 358], [7, 296], [7.5, 298], [9.2, 216]]), gir = v.ara(1.4, 2), yur = (t > 2.6 && t < 3.5) || (t > 4 && t < 5.2) || (t > 5.7 && t < 7) || (t > 7.5 && t < 9.2), eg = v.ara(10, 10.9);
      v.kamera(v.karis(330, 268, v.ara(3, 9)), v.karis(196, 206, v.ara(3, 9)), 1.12 + v.ara(3, 9) * 0.22, () => {
        v.oda({ duvar: '#d8e0d2', zemin: '#b48a62', pencere: false });
        kapi(v, 74, 70, 96, 198, 0.9, '#bfe0ee'); v.kutu(74, 232, 40, 36, '#9cc48a');
        v.kutu(250, 92, 120, 8, '#8a6a4a', 2); for (let i = 0; i < 3; i++) v.daire(270 + i * 40, 106, 4, '#5a4636'); v.sekil([262, 108, 278, 108, 288, 178, 252, 178], '#b5647a'); v.sekil([304, 108, 316, 108, 322, 160, 298, 160], '#5f87ad');
        v.kutu(420, 226, 150, 44, '#9a7350', 4); v.kutu(420, 216, 150, 12, '#b58a62', 4); v.kutu(490, 232, 3, 34, '#7a5a3c'); v.elips(330, 300, 150, 16, '#c96f5a'); v.elips(330, 300, 132, 12, '#d98a72');
        const vur = Math.max(0, v.dalga(7, 4)) * (t % 3 < 1.6 ? 1 : 0), kaldir = 16 + v.dalga(2, 2);
        const j = tut(v, 'baba', 150, 304, { yon: 1, yuz: t < 2.4 ? 'normal' : t > 9.2 && t < 10 ? 'sas' : t > 10 ? 'gul' : 'ciddi', bas: 0.14 + eg * 0.1, egil: eg * 0.72, ayS: eg > 0 ? [18, 0] : [14, kaldir], ayA: [-8, 0], sagD: eg > 0.2 ? [v.karis(190, cx + 50, eg), v.karis(210, 262, eg)] : undefined, sag: eg > 0.2 ? undefined : [-2 + 14, -34], solD: eg > 0.2 ? undefined : [112, 176], konus: t > 10.5 && t < 11.8 });
        const s = 1.03, fy = eg > 0 ? 0 : kaldir; v.elips(150 + (eg > 0 ? 23 : 19) * s, 304 - (fy + 5) * s, 13, 7.5, '#f1efe6'); v.kutu(150 + (eg > 0 ? 9 : 5) * s, 304 - (fy + 18) * s, 13, 12, '#f1efe6', 3);
        ayakkabi(v, 141, 290 - vur * 0.4, 0.62, -vur * 0.02);
        if (t < 1.4) { v.kedi(452, 306, { hal: 'yuru', b: 1.15, yuru: t < 0.8 ? t * 9 : 0.4, bakX: 1 }); ayakkabi(v, 520, 284, 0.95, 0); }
        else { const bas = yur ? Math.sin(t * 11) * 3 : (t > 2 && t < 9.4 ? Math.sin(t * 16) * 2 : 0), ax = cx + 34 * 1.15 + 9; v.kedi(cx, 306, { hal: 'yuru', b: 1.15, yuru: yur ? -t * 11 : 0.4 }); ayakkabi(v, v.karis(520, ax - 9, gir), v.karis(284, 256 + bas, gir), 0.95 + gir * 0.37, gir * (0.22 + bas * 0.03)); }
        if (t > 9.15 && t < 9.8) for (let i = 0; i < 3; i++) v.cizgi([186 + i * 5, 246 - i * 9, 196 + i * 8, 238 - i * 11], '#f2c14e', 3);
        if (eg > 0.6) j.kolCiz(1);
      });
      v.soz(10.4, 12.8, 'Pamuk, işe geç kalıyorum.'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  V.film('fotoğraf çekimi', {
    sn: 16, kapak: 8, salla: 0, ortam: 'bahce',
    ses: [[0.9, 'can'], [1.7, 'adim'], [2, 'adim'], [2.3, 'adim'], [2.6, 'adim'], [6.6, 'cik'], [11.4, 'konus', 'dede', 0.6], [13, 'adim'], [13.4, 'adim'], [14.6, 'konus', 'baba', 0.7]],
    ciz(v, t) {
      const gec = t < 5 ? t : t < 10.8 ? 5 + Math.pow((t - 5) / 5.8, 1.6) * 101 : 106 + (t - 10.8), hiz = gec * 2.4;
      v.gok(); v.bulut((120 + hiz * 3) % 760 - 60, 60, 1); v.bulut((470 + hiz * 2.2) % 760 - 60, 92, 0.8); v.tepe(232, 46, '#a4cf8c', 1); v.agac(56, 250, 1.15); v.agac(592, 246, 1, '#5a9d4a'); v.cimen(230); v.cicek(20, 330, 1.1, '#e0506e'); v.cicek(618, 336, 1.1, '#b06ac0');
      const don = t > 3.2 && t < 11.2, uyan = t > 12.1, tit = don ? v.dalga(21, 0.5) * v.ara(6, 9) : 0;
      const yuz = (i) => uyan ? (i === 2 ? 'gul' : 'sas') : 'gul', kipir = (i) => t < 3 ? v.dalga(2.4, 0.06, i) : 0;
      [['dede', 118, 316], ['anneanne', 204, 318], ['anne', 288, 312], ['abla', 446, 314], ['ben', 528, 320]].forEach((q, i) => {
        const de = q[0] === 'dede' && t > 11.1;
        v.golge(q[1], q[2] + 3, 30); v.kisi(q[0], q[1] + tit, q[2], { yon: de && t < 13 ? 1 : 0, yuz: de ? 'normal' : yuz(i), bas: kipir(i), konus: de && t > 11.4 && t < 12.3, bakX: uyan ? 2 : t > 6.4 && t < 10 && i < 2 ? -1 : 0, bakY: 0, sag: q[0] === 'anne' ? [14, -40] : q[0] === 'abla' && t < 11 ? [18, 14] : undefined });
      });
      v.golge(332, 339, 24); v.kisi('defne', 332, 336, { yon: 0, b: 1.05, yuz: uyan ? 'kahkaha' : 'gul', sag: [16, -36], sol: [-16, -36], bas: kipir(9) + (don ? v.dalga(1.2, 0.02) : 0) });
      if (t > 6.2) { const g = v.ara(6.2, 7.2), u = v.ara(10.6, 11.4); if (u < 1) v.kelebek(v.karis(20, 118, g) - u * 140, v.karis(90, 142, g) + v.dalga(6, 8) * (g < 1 || u > 0 ? 1 : 0) - u * 90, 0.8, '#f3a62f'); }
      // baba: telefona basar, koşar, sonra bakmaya gelir
      const git = v.ara(1.3, 3), don2 = v.ara(12.9, 14.3), q = git - don2, b = v.karis(2.5, 1, q), bx = v.karis(330, 378, q), by = v.karis(632, 312, Math.pow(q, 0.8)), kosu = (git > 0 && git < 1) || (don2 > 0 && don2 < 1);
      if (q > 0.98) v.golge(bx, by + 3, 32);
      const ku = v.ara(7.6, 8.4), kc = v.ara(10.9, 11.7);
      v.kisi('baba', bx + tit, by, { yon: kosu ? (git < 1 ? 1 : 0) : 0, b: b, yuru: kosu ? t * 13 : undefined, kos: kosu && git < 1, yuz: t < 1.3 ? 'ciddi' : uyan ? (t > 14.2 ? 'sas' : 'normal') : 'gul', bakY: t < 1.3 || t > 14.2 ? 2 : 0, sag: t < 1.2 ? [-8, 2 + v.ara(0.6, 0.9) * 10] : t > 14.2 ? [-10, 10] : don ? [34, -30] : undefined, konus: t > 14.5 && t < 15.4 });
      if (ku > 0 && kc < 1) v.kus(v.karis(660, 380, ku) - kc * 420, v.karis(60, 97, ku) - kc * 90, { yon: -1, uc: ku < 1 || kc > 0, b: 0.95, renk: '#5f87ad' });
      // telefonun ekranı: kayıtta olduğu belli
      const dk = Math.floor(gec / 60), sn = Math.floor(gec % 60); v.kutu(20, 18, 92, 28, 'rgba(0,0,0,0.5)', 14); v.daire(37, 32, 6, t % 1.2 < 0.8 ? '#e8463c' : '#8a3a34'); v.yazi(dk + ':' + (sn < 10 ? '0' : '') + sn, 76, 33, 17, '#fff');
      v.soz(11.3, 12.9, 'Çekti mi?'); v.soz(14.4, 16, 'Video çekiyormuş…');
    },
  });

  /* Yakın çekimde kadraj dışından uzanan kol; (x,y) parmak ucu */
  const yakinKol = (v, kx, ky, x, y, renk, ten, b) => {
    const u = Math.hypot(x - kx, y - ky) || 1, dx = (x - kx) / u, dy = (y - ky) / u, n = (g) => [x - dx * g * b, y - dy * g * b], m = n(74), e = n(26);
    v.cizgi([m[0], m[1], e[0], e[1]], ten, 25 * b); v.cizgi([kx, ky, m[0], m[1]], renk, 42 * b); v.daire(e[0], e[1], 17 * b, ten);
    for (const q of [-9, 0, 9]) v.cizgi([e[0] - dy * q * b, e[1] + dx * q * b, x - dy * q * 0.55 * b, y + dx * q * 0.55 * b], q ? ten : v.koyu('#d9a883', 0), 9.5 * b);
  };

  /* ---------- çay saati ---------- */
  const simitYay = (v, x, y, r, kal, a1, a2, by) => v.grup(x, y, { bx: 1, by: by || 1 }, (c) => {
    c.lineCap = 'round'; const p = Math.min(kal / 2 / r, (a2 - a1) / 2.2), tam = a2 - a1 > 6.2, b = a1 + (tam ? 0 : p), s = a2 - (tam ? 0 : p);
    for (const [q, w] of [['#a8652a', kal], ['#c98a42', kal * 0.66]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, b, s); c.stroke(); }
    const n = Math.round((a2 - a1) * r * kal / 60); for (let i = 0; i < n; i++) { const a = b + (s - b) * v.rs(i + a1 * 7), g = r + (v.rs(i + 40) - 0.5) * kal * 0.72; v.elips(Math.cos(a) * g, Math.sin(a) * g, kal * 0.075, kal * 0.045, '#f6e6bd', a * 3); }
  });
  const inceBelli = (v, x, y, b, dol) => v.grup(x, y, { b: b }, (c) => {
    v.elips(0, 0, 17, 4.5, '#f7f5f0'); v.elips(0, -1, 11, 2.6, '#d9d5cc');
    const yol = () => { c.beginPath(); c.moveTo(-9, -31); c.quadraticCurveTo(-4, -20, -8, -11); c.quadraticCurveTo(-9, -4, -5, -2); c.lineTo(5, -2); c.quadraticCurveTo(9, -4, 8, -11); c.quadraticCurveTo(4, -20, 9, -31); c.closePath(); };
    yol(); c.fillStyle = 'rgba(235,245,248,0.7)'; c.fill(); if (dol > 0) { c.save(); yol(); c.clip(); v.kutu(-12, -2 - 25 * dol, 24, 40, '#b5421f'); c.restore(); } yol(); c.strokeStyle = 'rgba(150,170,180,0.9)'; c.lineWidth = 1.2; c.stroke();
  });
  const caydanlik = (v, x, y, aci) => v.grup(x, y, { aci: aci }, () => {           // (0,0) kulpun tutulan yeri, ağız solda
    v.cizgi([-16, -10, 2, -10, 4, 12, -14, 14], '#3a3238', 6); v.sekil([-52, 2, -74, -12, -70, -16, -48, -10], '#c9ced3'); v.elips(-34, 4, 23, 19, '#dfe3e6'); v.elips(-40, -2, 8, 9, 'rgba(255,255,255,0.6)'); v.elips(-34, -13, 14, 4, '#b9bfc4'); v.daire(-34, -19, 4, '#3a3238');
  });
  const PARCA = [[-1.2, 0.95], [0.95, 1.98], [1.98, 3.01], [3.01, 4.04], [4.04, 5.083]];      // ilki büyük parça
  V.film('çay saati', {
    sn: 15, kapak: 7.4, salla: 0.7, ortam: 'bahce',
    ses: [[2.1, 'pop'], [2.6, 'pop'], [3.1, 'pop'], [3.6, 'pop'], [6.2, 'hisirti'], [8.6, 'su'], [9.7, 'bagir', 'komsu'], [10.4, 'su'], [12.7, 'konus', 'defne', 1.1]],
    ciz(v, t) {
      if (t >= 1.7 && t < 4.7) {                                          // masaya bakan yakın çekim: simit beşe bölünür
        v.kutu(-60, -60, 760, 480, '#e9e2d2'); for (let i = 0; i < 13; i++) v.kutu(-60 + i * 62, -60, 26, 480, 'rgba(190,80,70,0.2)'); for (let i = 0; i < 9; i++) v.kutu(-60, -50 + i * 62, 760, 26, 'rgba(190,80,70,0.2)');
        v.elips(324, 200, 176, 140, 'rgba(60,40,30,0.16)'); v.elips(320, 190, 172, 138, '#fbfaf6'); v.elips(320, 190, 138, 108, '#eef0ee'); inceBelli(v, 566, 150, 2.6, 0); inceBelli(v, 76, 300, 2.6, 0);
        const kes = [[2.1, 0.95], [2.6, 1.98], [3.1, 3.01], [3.6, 4.04], [3.6, 5.083]], ac = (i) => v.ara(kes[i][0], kes[i][0] + 0.22);
        PARCA.forEach((q, i) => { const e = (ac((i + 4) % 5) + ac(i)) * 7, o = (q[0] + q[1]) / 2; simitYay(v, 320 + Math.cos(o) * e, 190 + Math.sin(o) * e * 0.8, 82, 34, t < 2.1 ? q[0] - 0.16 : q[0], t < 2.1 ? q[1] + 0.16 : q[1], 0.82); });
        for (let i = 0; i < 26; i++) if (t > 2.1 + v.rs(i) * 1.6) v.daire(320 + (v.rs(i + 9) - 0.5) * 240, 196 + (v.rs(i + 30) - 0.5) * 150, 1.8, '#d9b66a');
        const a = v.kare([[1.9, 0.95], [2.3, 0.95], [2.55, 1.98], [2.75, 1.98], [3, 3.01], [3.25, 3.01], [3.5, 4.04], [4, 4.04]]), ac2 = 0.42 + 0.14 * Math.max(0, ...kes.map((k) => 1 - Math.abs(t - k[0] - 0.12) / 0.14)), cik = v.ara(3.95, 4.5) * 190, g = (q) => [320 + Math.cos(q) * 86, 190 + Math.sin(q) * 70 - cik];
        const e1 = g(a - ac2), e2 = g(a + ac2), sag = e1[0] > e2[0]; yakinKol(v, 120, -90 - cik, sag ? e2[0] : e1[0], sag ? e2[1] : e1[1], '#7d8a62', '#e8bd9a', 1.15); yakinKol(v, 520, -90 - cik, sag ? e1[0] : e2[0], sag ? e1[1] : e2[1], '#7d8a62', '#e8bd9a', 1.15);
        return;
      }
      const yk = t < 1.7 ? 0 : 1 - v.ara(7.9, 8.8), bol = t > 4;
      v.kamera(v.karis(320, 246, yk), v.karis(180, 206, yk), 1.04 + yk * 0.46, () => {
        v.gok('#8cc4ea', '#f3ead6', 210); v.bulut(210 + t * 2, 40, 0.8);
        [[-40, 60, 120, '#e8c9a4'], [84, 34, 130, '#d9a58c'], [220, 74, 110, '#ece0c8'], [336, 26, 120, '#b9c9b4'], [462, 62, 126, '#e6b98e'], [594, 40, 120, '#d7cfe0']].forEach((q, k) => { v.kutu(q[0], q[1], q[2], 150, q[3]); v.kutu(q[0] - 4, q[1] - 6, q[2] + 8, 8, v.koyu(q[3], 0.2)); for (let i = 0; i < 6; i++) { v.kutu(q[0] + 14 + (i % 3) * 34, q[1] + 16 + (i >> 1 > 0 && i > 2 ? 46 : 0), 20, 28, '#7f9fb4', 2); if ((i + k) % 4 === 0) v.kutu(q[0] + 12 + (i % 3) * 34, q[1] + 38 + (i > 2 ? 46 : 0), 24, 7, '#6b9a5a', 2); } });
        v.kutu(-60, 196, 760, 20, '#cfc8bc'); v.kutu(-60, 214, 760, 120, '#8f9096');
        if (t > 8.6) { const x = 700 - (t - 8.6) * 118; v.kisi('komsu', x, 210, { yon: -1, b: 0.62, yuru: t * 7, konus: t > 9.6 && t < 11.4, sag: [6, 52], sol: [22, 34], kiy: { onluk: '#f4f1ea', ust: '#5b86b0' }, kafaUstu: () => { v.elips(0, -27, 46, 8, '#8a5f3c'); for (let i = 0; i < 9; i++) simitYay(v, -30 + (i % 5) * 15 + (i > 4 ? 7 : 0), -36 - (i > 4 ? 10 : 0), 8, 6, 0, 6.28, 0.7); } }); }
        v.kutu(-60, 184, 760, 8, '#4b5560', 3); for (let i = 0; i < 27; i++) v.kutu(-50 + i * 27, 190, 3.5, 110, '#4b5560'); for (const x of [40, 604]) { v.kutu(x - 30, 176, 60, 24, '#b5653a', 4); for (let i = 0; i < 5; i++) v.cicek(x - 22 + i * 11, 178, 0.75, i % 2 ? '#e0506e' : '#f08a9e'); }
        v.kutu(-60, 292, 760, 130, '#c2ad92');
        // sırayla: dede, Defne, anne; anneanne ayakta çay koyuyor
        const bak = t > 9.6 ? v.sinir((700 - (t - 8.6) * 118 - 320) / 90, -3, 3) : 0, ver = v.ara(5.7, 6.5), al = v.ara(6.5, 6.9), sus = v.ara(7, 7.3) * (1 - v.ara(8, 8.5)), don = v.kare([[4.9, 0], [5.2, 3], [5.5, 3], [5.8, -2.4], [6.1, 0]]);
        v.sandalye(180, 338, 1, '#7a5a3c');
        const kx = v.karis(228, 262, ver), ky = v.karis(262, 262, ver);
        const dd = tut(v, 'dede', 176, 338, { yon: 0, b: 1.3, otur: 46, yuz: t > 9.7 ? 'normal' : 'gul', bakX: bol ? don + bak : 0.8, bas: v.dalga(1.3, 0.03) + (sus > 0 ? 0.08 : 0), solD: [150, 262], sagD: sus > 0 ? [v.karis(228, 190, sus), v.karis(260, 198, sus)] : !bol ? [v.karis(206, 220, v.ara(0.9, 1.4)), 262] : t < 6.9 ? [kx, ky] : [214, 262] });
        const yer = v.ara(8.5, 12.4), px = v.karis(kx, 308, al), py = v.karis(ky + 2, 232, al) - (t > 8.4 && t < 12.4 ? Math.max(0, v.dalga(3, 9)) : 0), tutar = t > 6.4;
        const df = tut(v, 'defne', 308, 338, { yon: 0, b: 1.36, otur: 92, yuz: !bol ? 'gul' : t < 6.2 ? 'normal' : t < 7 ? 'sas' : t < 8.6 ? 'kahkaha' : 'gul', konus: t > 12.6 && t < 13.9, bakX: t > 5.6 && t < 7.4 ? -2 : bak, bakY: !bol ? 1.5 : 0, bas: t > 7 && t < 8.6 ? v.dalga(8, 0.05) : 0, solD: tutar ? [px - 13, py + 3] : [282, 258], sagD: al > 0.2 ? [px + 15, py + 3] : [334, 258] });
        tut(v, 'anne', 410, 338, { yon: !bol || t > 8.8 ? 0 : 1, b: 1.2, otur: 46, yuz: 'gul', bakX: bol ? bak || 1.5 : -1, bakY: bol ? 0 : 1, sagD: [434, 262], solD: [388, 262] });
        const dk = v.kare([[8.2, 0], [8.6, 1], [9.6, 1], [9.9, 0], [10.3, 0], [10.5, 1], [11.6, 1], [11.9, 0]]), cx = v.kare([[7.9, 556], [8.5, 510], [9.7, 510], [10.3, 548], [11.7, 548], [12.3, 560]]), cy = v.kare([[7.9, 252], [8.5, 216], [11.7, 216], [12.3, 252]]);
        tut(v, 'anneanne', 572, 342, { yon: 0, b: 1.2, yuz: 'gul', bakX: bak || -2, bakY: dk > 0.5 ? 2 : 0, bas: -0.06, solD: [cx, cy] });
        // masa
        v.kutu(104, 290, 470, 120, '#d98f6b'); for (let i = 0; i < 12; i++) v.kutu(116 + i * 40, 290, 16, 120, 'rgba(255,245,230,0.35)'); v.sekil([124, 254, 554, 254, 578, 294, 100, 294], '#f3e6cf'); v.kutu(100, 291, 478, 7, '#e2cfae', 2);
        v.elips(224, 276, 42, 11, '#fbfaf6'); v.elips(224, 275, 32, 7.5, '#e4e6e4');
        if (!bol) simitYay(v, 224, 270 - v.ara(1.3, 1.7) * 14, 24, 11, 0, 6.28, 0.45); else for (let i = 1; i < (t > 8.8 ? 3 : 5); i++) simitYay(v, 224 + Math.cos(i * 1.6) * 5, 273 + Math.sin(i * 1.6) * 2, 20, 9, PARCA[i][0], PARCA[i][1], 0.4);
        if (t > 8.8) { simitYay(v, 360, 279, 18, 9, 4, 5.03, 0.5); simitYay(v, 158, 281, 18, 9, 4, 5.03, 0.5); }
        inceBelli(v, 134, 284, 1.05, bol ? 0.8 : 0); inceBelli(v, 330, 286, 1.05, bol ? 0.8 : 0); inceBelli(v, 388, 284, 1.05, bol ? 0.8 : 0); inceBelli(v, 440, 286, 1.05, v.ara(8.6, 9.6) * 0.8); inceBelli(v, 478, 286, 1.05, v.ara(10.5, 11.6) * 0.8);
        if (bol) { dd.kolCiz(1); simitYay(v, px, py + 14, 19, 11, -PI / 2 - 1.08 + yer * 0.3, -PI / 2 + 1.08 - yer * 0.7, 0.9); if (t < 6.9) dd.kolCiz(1); if (tutar) { df.kolCiz(-1); if (al > 0.2) df.kolCiz(1); } }
        if (dk > 0.6) v.cizgi([cx - 70, cy + 14, cx - 69, 262], '#b5421f', 2.6); caydanlik(v, cx, cy, -dk * 0.54); v.daire(cx, cy, 8, '#efc7a6');
        if (t > 8.8) for (let i = 0; i < 4; i++) { const x = [134, 330, 440, 478][i], p = (t * 0.5 + i * 0.3) % 1; if (i < 2 || t > [0, 0, 9.6, 11.6][i]) v.egri([x, 250 - p * 20, x + 4, 243 - p * 20, x - 3, 236 - p * 22, x + 2, 229 - p * 22], 'rgba(255,255,255,' + 0.55 * (1 - p) + ')', 2.4); }
      });
      v.soz(7, 8, 'Şşt…'); v.soz(9.6, 11.6, 'Simiiitçi! Taze simit!'); v.soz(12.5, 14.6, 'Dede, bir tane daha alalım mı?'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  /* ---------- kumbara ---------- */
  const kumbara = (v, x, y, b, aci) => v.grup(x, y, { b: b, aci: aci || 0 }, () => {
    const r = '#ea8ca4', k = '#cf6f88'; for (const q of [-15, 13]) v.kutu(q - 4, 14, 10, 13, k, 3); v.egri([-28, -2, -38, -8, -35, 2, -41, 0], k, 3); v.elips(0, 0, 31, 22, r); v.elips(-4, -9, 17, 7, 'rgba(255,255,255,0.25)', -0.1);
    v.sekil([10, -17, 15, -31, 23, -14], k); v.elips(31, 1, 6, 8, '#f3aebf'); v.daire(31, -2, 1.5, '#8a4258'); v.daire(31, 4, 1.5, '#8a4258'); v.daire(19, -5, 2.4, '#33222a'); v.kutu(-9, -22, 14, 3.4, '#7a3a4e', 1.5);
  });
  const para = (v, x, y, r, i, bas) => { const g = ['#d9b45a', '#c9ced3', '#d08d55'][i % 3]; v.elips(x, y + r * 0.13, r, r * bas, v.koyu(g, 0.35)); v.elips(x, y, r, r * bas, g); v.elips(x, y, r * 0.74, r * 0.74 * bas, v.koyu(g, 0.12)); v.elips(x, y, r * 0.66, r * 0.66 * bas, v.koyu(g, -0.18)); };
  const dugme = (v, x, y, r, renk, bas) => { const h = bas || 1; v.elips(x, y + r * 0.14, r, r * h, v.koyu(renk, 0.35)); v.elips(x, y, r, r * h, renk); v.elips(x, y, r * 0.68, r * 0.68 * h, v.koyu(renk, 0.14)); for (const q of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) v.elips(x + q[0] * r * 0.24, y + q[1] * r * 0.24 * h, r * 0.12, r * 0.12 * h, '#3a2a30'); };
  V.film('yeni video 6', {
    sn: 15, kapak: 7.6, salla: 0.6, ortam: 'oda',
    ses: [[0.6, 'cik'], [1.1, 'cik'], [1.6, 'cik'], [2.9, 'can'], [3.4, 'hisirti'], [3.9, 'can'], [4.5, 'hisirti'], [6.6, 'hisirti'], [9.9, 'konus', 'defne', 1.2], [13.4, 'pop']],
    ciz(v, t) {
      const HALI = () => { v.elips(320, 316, 236, 40, '#a8443f'); v.elips(320, 316, 220, 34, '#c9675a'); v.elips(320, 316, 176, 25, '#e0b27a'); v.elips(320, 316, 164, 22, '#b9544c'); };
      if (t >= 5.7 && t < 9) {                                            // halıya yukarıdan bakış: paraları eşeliyoruz
        v.kamera(320, 180, 1 + v.ara(5.7, 9) * 0.1, () => {
          v.kutu(-60, -60, 760, 480, '#b9544c'); for (let i = 0; i < 12; i++) for (let k = 0; k < 7; k++) v.grup(-20 + i * 62 + (k % 2) * 31, 10 + k * 58, { aci: PI / 4 }, () => { v.kutu(-13, -13, 26, 26, '#cf7a5e', 2); v.kutu(-6, -6, 12, 12, '#e0b27a', 1); });
          const ac = v.ara(6.3, 7.5);
          v.grup(322, 196, { aci: -0.24 }, () => { v.kutu(-33, -45, 70, 98, 'rgba(60,20,20,0.3)', 7); v.kutu(-36, -49, 70, 98, '#fbf8ef', 7); for (const q of [[0, 0, 1], [-25, -36, 0.36], [24, 36, 0.36]]) v.grup(q[0] - 1, q[1], { b: q[2] }, () => { v.daire(-9, -5, 11, '#d0423c'); v.daire(9, -5, 11, '#d0423c'); v.sekil([-19, 0, 19, 0, 0, 24], '#d0423c'); }); });
          dugme(v, 232, 150, 21, '#3f86c4'); dugme(v, 418, 214, 21, '#3f86c4');
          for (let i = 0; i < 74; i++) { const a = v.rs(i) * 6.28, m = 20 + Math.sqrt(v.rs(i + 80)) * 150, it = ac * (0.4 + 0.6 * v.rs(i + 160)) * Math.max(0, 215 - m) * 1.05; para(v, 320 + Math.cos(a) * (m + it) * 1.25, 186 + Math.sin(a) * (m + it) * 0.8, 17 + v.rs(i + 240) * 7, i, 0.96); }
          const s = v.dalga(9, 9) * (t > 6.2 && t < 7.6 ? 1 : 0), git = v.ara(7.9, 8.6);
          yakinKol(v, -60, 420, v.karis(v.karis(290, 170, ac), 214, git) + s, v.karis(v.karis(214, 236, ac), 164, git) + s * 0.6, '#3f8f6b', '#ecbd98', 1.25);
          yakinKol(v, 700, 420, v.karis(v.karis(360, 480, ac), 434, git) - s, v.karis(v.karis(200, 220, ac), 226, git) + s * 0.6, '#f2b632', '#f0c3a0', 1);
        });
        v.karart(0); return;
      }
      const ilk = t < 5.7, sal = ilk ? v.ara(0.3, 0.6) * (1 - v.ara(1.9, 2.2)) : 0, dev = ilk ? v.ara(2.1, 2.8) : 0, dok = t > 2.8 && t < 5 ? 1 : 0, yk = v.ara(9.1, 10.4) * (1 - v.ara(12, 12.9));
      v.kamera(v.karis(320, 392, yk), v.karis(246, 246, yk), 1.36 + yk * 0.5, () => {
        v.oda({ duvar: '#d7dfe8', zemin: '#b08a60', pencere: 430, perde: '#c98a5a' }); v.kutu(96, 150, 120, 118, '#9a7350', 4); for (let i = 0; i < 3; i++) v.kutu(102, 158 + i * 36, 108, 30, '#b58a62', 3); for (let i = 0; i < 6; i++) v.kutu(108 + i * 13, 118 + (i % 2) * 5, 11, 32 - (i % 2) * 5, ['#b8483f', '#3f7fae', '#e0a52e', '#5b9a62', '#8a5aa8', '#d98a5a'][i], 1);
        HALI();
        const kx = v.karis(252, 292, dev) + sal * v.dalga(17, 7) + dok * v.dalga(15, 3), ky = v.karis(258, 236, dev) + sal * v.dalga(17, 5, 1) + dok * v.dalga(19, 3), ka = dev * PI + sal * v.dalga(17, 0.12), koy = ilk ? 0 : 1;
        const ver = v.ara(11.9, 12.6), at = v.ara(12.7, 13.3), son = t > 13.4;
        const ben = tut(v, 'ben', 214, 322, { yon: 0, b: 1.25, yerde: 1, yuz: ilk ? (t < 2.8 ? 'gul' : 'kahkaha') : t < 11 ? 'sas' : 'kahkaha', bakX: ilk ? 1.5 : 2.4, bakY: ilk ? 1 : 0, bas: ilk ? sal * v.dalga(17, 0.03) : 0.05, solD: ilk ? [kx - 26, ky + 6] : [196, 304], sagD: ilk ? [kx + (dev < 0.5 ? 24 : 6), ky + (dev < 0.5 ? 8 : -20 + 38 * (1 - dev))] : [v.karis(272, 268, ver), 268] });
        // paralar: kumbaranın yarığından düşer, yığılır
        const P = []; for (let i = 0; i < 46; i++) { const d = v.rs(i) + v.rs(i + 50) - 1, y0 = 314 + (v.rs(i + 100) - 0.5) * 20, yuk = Math.max(0, 1 - Math.abs(d) * 1.3) * v.rs(i + 150) * 20; P.push([2.9 + i / 46 * 2, 300 + d * 74, y0 - yuk, i, y0]); }
        P.sort((a, b) => a[4] - b[4]); for (const q of P) { const p = ilk ? (t - q[0]) / 0.32 : 1; if (p < 0) continue; const m = Math.min(1, p); para(v, v.karis(292, q[1], m), v.karis(258, q[2], m * m), 7.5, q[3], m < 1 ? 0.8 : 0.42); }
        if (!ilk || t > 5.2) { v.grup(338, 316, { aci: -0.3 }, () => v.kutu(-9, -6, 19, 11, '#fbf8ef', 2)); v.daire(338, 316, 2.6, '#d0423c'); }
        const yuvar = ilk ? v.ara(3.6, 4.8) : 0; if (yuvar > 0) v.elips(v.karis(330, 384, yuvar), 322, yuvar < 1 ? 3 + Math.abs(v.dalga(9, 5)) : 8, 8, '#d9b45a');
        const gx = 372, gy = 296; if (!ilk) kumbara(v, 348 - 6, 288, 1, 0);
        const ag = [342, 268], el = at > 0 ? [v.karis(284, ag[0], at), v.karis(266, 256, at)] : [v.karis(396, 284, ver), v.karis(278, 266, ver)];
        const df = tut(v, 'defne', 420, 322, { yon: 0, b: 1.4, yerde: 1, yuz: ilk ? (t < 2.9 ? 'gul' : t < 3.6 ? 'sas' : 'kahkaha') : t < 9.8 ? 'normal' : t < 12 ? 'kahkaha' : 'gul', bakX: ilk || t > 12 ? -2 : t < 9.8 ? -2.4 : 0, konus: t > 9.9 && t < 11.5, bas: t > 9.8 && t < 12 ? v.dalga(5, 0.06) : 0, solD: ilk ? (t > 4.3 ? [388, 312] : t > 2.9 ? [386, 246 - Math.abs(v.dalga(8, 10))] : [394, 306]) : t < 11.8 ? [408, 282] : [Math.max(366, el[0]), el[1]], sagD: ilk ? (t > 2.9 && t < 4.3 ? [454, 246 - Math.abs(v.dalga(8, 10))] : [446, 306]) : t < 12 ? [444, 280] : [446, 306],
          on: () => { v.cizgi([0, -72, 0, -10], '#d1951c', 2); for (let i = 0; i < 4; i++) { const y = -64 + i * 15; if (i < 2) v.daire(5, y, 4, '#3f86c4'); else { v.cizgi([5, y, 8, y + 5, 6, y + 9], '#fbf3dc', 1.6); v.daire(5, y, 1.6, '#fbf3dc'); } } } });
        if (ilk) { kumbara(v, kx, ky, 1, ka); ben.kolCiz(1); ben.kolCiz(-1); }
        else {
          const e = ben.sagEl, d = df.solEl; v.elips(e[0] + 4, e[1] - 1, 12, 5, '#ecbd98'); dugme(v, e[0] - 1, e[1] - 6, 6, '#3f86c4', 0.7); if (t < 11.9) dugme(v, e[0] + 10, e[1] - 6, 6, '#3f86c4', 0.7);
          else if (at < 1) { const q = v.ara(12, 12.6); dugme(v, v.karis(e[0], d[0] - 7, q), v.karis(e[1] - 6, d[1] - 4, q) - Math.sin(q * PI) * 34, 6, '#3f86c4', 0.8); } else if (!son) { const p = v.sinir((t - 13.3) / 0.1, 0, 1); dugme(v, v.karis(d[0] - 7, 340, p), v.karis(d[1] - 4, 264, p), 6 - p * 3, '#3f86c4', 0.8); }
          if (son && t < 14.1) for (let i = 0; i < 3; i++) v.cizgi([332 + i * 9, 256, 329 + i * 12, 247], '#f2c14e', 2);
        }
      });
      v.soz(9.8, 11.8, 'Düğmeleri ben attım, birikiyordu!'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  /* ---------- satranç ---------- */
  const tas = (v, tur, x, y, b, koyuMu) => v.grup(x, y, { b: b }, (c) => {        // (0,0) tabanın ortası; vezir 58 birim boyunda
    const r = koyuMu ? '#5a3a2a' : '#f3e4c4', k = koyuMu ? '#3b251b' : '#c2a878', p = koyuMu ? '#7d5742' : '#fffaf0';
    v.elips(2, 1, 17, 6, 'rgba(30,20,10,0.25)'); v.elips(0, -2, 14, 5.5, k); v.elips(0, -5, 13, 4.6, r);
    const gov = (h, u) => { v.sekil([-9, -6, -u, -h, u, -h, 9, -6], r); v.sekil([-6, -7, -u * 0.6, -h, -u * 0.1, -h, -2, -7], p); v.elips(0, -h, u + 3, 2.8, k); };
    if (tur === 'p') { gov(20, 4); v.daire(0, -27, 7.5, r); v.daire(-2.5, -29, 2.4, p); }
    else if (tur === 'k') { gov(28, 7.5); v.kutu(-10.5, -41, 21, 13, r, 1); for (const q of [-10.5, -3, 4.5]) v.kutu(q, -46, 6, 7, r); v.kutu(-10.5, -32, 21, 3, k); }
    else if (tur === 'f') { gov(30, 5); v.elips(0, -40, 7.5, 11, r); v.daire(0, -52, 2.8, r); v.cizgi([2, -46, 5, -39], k, 2); }
    else if (tur === 'a') { v.sekil([-10, -7, -7, -26, -9, -42, -2, -47, 1, -52, 5, -46, 15, -35, 13, -28, 4, -30, 10, -7], r); v.cizgi([-8, -40, -6, -26, -8, -12], k, 2.4); v.daire(4, -40, 1.8, k); }
    else { gov(40, 6); v.sekil([-8, -41, -13, -56, -6, -49, 0, -59, 6, -49, 13, -56, 8, -41], r); v.kutu(-8, -44, 16, 3.4, tur === 'v' ? '#c9483c' : k); if (tur === 'v') for (const q of [[-13, -57], [0, -60], [13, -57]]) v.daire(q[0], q[1], 2.6, '#e0b13c'); else v.cizgi([0, -60, 0, -70, -4, -66, 4, -66], k, 2.6); }
  });
  /* Dizilim: [tür, sütun, sıra, koyu mu]; oynayan taşlar filmde ayrıca verilir */
  const DIZI = [['k', 0, 0, 1], ['s', 0, 3, 1], ['v', 0, 5, 1], ['p', 1, 3, 1], ['p', 1, 5, 1], ['s', 7, 3, 0], ['k', 7, 0, 0], ['f', 6, 3, 0], ['p', 6, 1, 0], ['p', 6, 5, 0], ['p', 6, 7, 0], ['k', 7, 6, 0]];
  V.film('dede ile satranç', {
    sn: 15.5, kapak: 6.1, salla: 0.6, ortam: 'oda',
    ses: [[1.3, 'pop'], [3.9, 'pop'], [5.6, 'konus', 'dede', 0.9], [7.9, 'pop'], [8.6, 'pop'], [9.1, 'pop'], [9.7, 'pop'], [10.5, 'carp'], [12.4, 'konus', 'ben', 0.8], [13.8, 'gul', 'dede']],
    ciz(v, t) {
      if ((t >= 2.6 && t < 5) || (t >= 7.2 && t < 11.4)) {                // tahta yakından; dede soldan, ben sağdan
        const bir = t < 5, hx = (i) => 88 + 58 * (i + 0.5), hy = (j) => 26 + 41 * (j + 0.5) + 9;
        v.kamera(v.karis(330, 312, bir ? v.ara(2.6, 5) : v.ara(9.4, 11)), v.karis(190, 200, bir ? v.ara(2.6, 5) : v.ara(9.4, 11)), 1.06 + (bir ? v.ara(2.6, 4.2) : v.ara(9.4, 11)) * 0.16, () => {
          v.kutu(-80, -80, 800, 520, '#9c6b44'); for (let i = 0; i < 9; i++) v.egri([-80, i * 48 - 20, 200, i * 48 - 8, 460, i * 48 - 24, 720, i * 48 - 12], 'rgba(80,45,20,0.16)', 3);
          v.kutu(74, 18, 500, 360, 'rgba(40,20,10,0.25)', 6); v.kutu(70, 10, 500, 358, '#6b432b', 6); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) v.kutu(88 + i * 58, 26 + j * 41, 58, 41, (i + j) % 2 ? '#a9754c' : '#efd9b0');
          // oynayan taşlar
          const T1 = [], ko = (d) => [v.kare(d.map((q) => [q[0], hx(q[1])])), v.kare(d.map((q) => [q[0], hy(q[2])]))], kalk = (a, b) => Math.sin(v.ara(a, b) * PI) * 26;
          let D = [-90, 150], B = [730, 210]; const el = (d) => [v.kare(d.map((q) => [q[0], q[1]])), v.kare(d.map((q) => [q[0], q[2]]))];
          if (bir) {
            const at = ko([[3.3, 3, 3], [3.95, 5, 4]]), h = kalk(3.3, 3.95), gt = v.ara(4.3, 5), vz = [hx(5) + v.ara(3.8, 4) * 34, hy(4) + v.ara(3.8, 4) * 14];
            T1.push(['a', at[0], at[1], 1, h]); T1.push(['v', vz[0] - gt * 420, vz[1] - gt * 60, 0, Math.min(1, gt * 4) * 26]); T1.push(['p', hx(5), hy(2), 0, 0], ['p', hx(1), hy(1), 1, 0], ['f', hx(1), hy(7), 1, 0]);
            D = t < 3.3 ? el([[2.7, -90, 150], [3.25, hx(3), hy(3) - 46]]) : t < 4 ? [at[0], at[1] - 46 - h] : el([[4, hx(5), hy(4) - 46], [4.25, vz[0], vz[1] - 52], [4.3, vz[0], vz[1] - 52]]); if (t > 4.3) D = [vz[0] - gt * 420, vz[1] - gt * 60 - 52 - Math.min(1, gt * 4) * 26];
          } else {
            const koy = v.ara(7.3, 7.9), g2 = v.ara(10.75, 11.35), vz = ko([[9.3, 5, 5], [9.7, 3, 5]]), it = v.ara(10.4, 10.55), pb = ko([[8.3, 5, 2], [8.6, 4, 2]]), pd = ko([[8.85, 1, 1], [9.1, 2, 1]]), fl = ko([[10.1, 1, 7], [10.5, 3, 5]]), h3 = kalk(9.3, 9.7), h4 = kalk(10.1, 10.5);
            const X = vz[0] + (1 - koy) * 330 + it * 36 - g2 * 420, Y = vz[1] - (1 - koy) * 50 + it * 14 - g2 * 50, hv = (1 - koy) * 20 + h3 + Math.min(1, g2 * 4) * 24;
            T1.push(['a', hx(3), hy(3), 1, 0], ['p', pb[0], pb[1], 0, kalk(8.3, 8.6) * 0.5], ['p', pd[0], pd[1], 1, kalk(8.85, 9.1) * 0.5], ['f', fl[0], fl[1], 1, h4], ['v', X, Y, 0, hv]);
            B = t < 7.95 ? [X, Y - hv - 52] : el([[7.95, hx(5), hy(5) - 52], [8.25, hx(5), hy(2) - 28], [8.6, hx(4), hy(2) - 34], [8.85, 560, 190], [9.25, hx(5), hy(5) - 52]]); if (t > 9.3) B = t < 9.72 ? [vz[0], vz[1] - h3 - 52] : el([[9.72, hx(3), hy(5) - 52], [10.2, 640, 260], [10.6, 560, 250], [11, 760, 260]]);
            D = t < 10.1 ? el([[8.3, -90, 80], [8.82, hx(1), hy(1) - 30], [9.1, hx(2), hy(1) - 30], [9.5, -30, 200], [10.05, hx(1), hy(7) - 46]]) : t < 10.52 ? [fl[0], fl[1] - h4 - 46] : g2 > 0 ? [X, Y - hv - 52] : el([[10.52, hx(3), hy(5) - 46], [10.75, hx(3) + 36, hy(5) + 14 - 52]]);
          }
          for (const q of DIZI) T1.push([q[0], hx(q[1]), hy(q[2]), q[3], 0]);
          T1.sort((a, b) => a[2] - b[2]); for (const q of T1) tas(v, q[0], q[1], q[2] - q[4], 1.06, q[3]);
          yakinKol(v, D[0] - 520, D[1] + 80, D[0], D[1], '#7d8a62', '#e8bd9a', 1.05); if (!bir) yakinKol(v, B[0] + 500, B[1] + 140, B[0], B[1], '#3f8f6b', '#ecbd98', 0.95);
        });
        return;
      }
      const s1 = t < 2.6, s2 = t >= 5 && t < 7.2, s3 = t >= 11.4;
      v.kamera(320, 214, 1.22 + (s3 ? v.ara(11.4, 15) * 0.1 : 0), () => {
        v.oda({ duvar: '#d9cfb8', zemin: '#a87f59', pencere: 262, perde: '#8a9a6a' }); v.kutu(446, 90, 74, 92, '#8a6a4a', 3); v.kutu(452, 96, 62, 80, '#e9dfc8'); v.sekil([452, 160, 476, 128, 492, 146, 514, 124, 514, 176, 452, 176], '#7a9a72'); v.daire(498, 112, 7, '#e0a03c');
        v.elips(320, 326, 230, 22, '#8a5a4a'); v.elips(320, 326, 212, 17, '#a87462');
        v.sandalye(178, 330, 1, '#7a5338'); v.sandalye(464, 330, -1, '#7a5338');
        const koy = v.ara(0.4, 1.3), ver = v.ara(5.4, 6.2), yerine = v.ara(12, 12.8), tut2 = s1 && t < 1.35;
        const ben = tut(v, 'ben', 458, 330, { yon: -1, b: 1.35, otur: 50, egil: s1 ? 0.5 * Math.sin(v.ara(0.2, 2.3) * PI) + 0.08 : s2 ? 0.06 + ver * 0.22 : 0.1, bas: s3 ? 0.16 : 0, yuz: s1 ? (t < 1.4 ? 'ciddi' : 'gul') : s2 ? (t < 5.9 ? 'sas' : 'gul') : t < 12.2 ? 'sas' : 'uzgun', konus: t > 12.3 && t < 13.2, bakY: 1, sagD: s1 ? [v.kare([[0.3, 412], [1.3, 342], [1.5, 342], [2.2, 424]]), v.kare([[0.3, 226], [0.8, 206], [1.3, 214], [1.5, 214], [2.2, 238]])] : s2 ? [v.karis(424, 372, v.ara(6, 6.7)), v.karis(238, 196, v.ara(6, 6.7))] : [v.karis(424, 424, v.ara(11.6, 12)), v.karis(238, 176, v.ara(11.6, 12))], solD: s3 ? [v.karis(426, 420, v.ara(11.6, 12)), v.karis(240, 190, v.ara(11.6, 12))] : [420, 240] });
        const dd = tut(v, 'dede', 186, 330, { yon: 1, b: 1.24, otur: 46, egil: s1 ? 0.1 : s2 ? 0.08 + ver * 0.24 : 0.08, bas: s3 && t > 13.6 ? v.dalga(9, 0.06) : 0, yuz: s1 ? 'ciddi' : s3 && t > 13.4 ? 'kahkaha' : 'gul', konus: t > 5.6 && t < 6.6, bakY: s1 ? 1.5 : 0, sagD: s1 ? [218, 196 + v.dalga(2.4, 2)] : s2 ? [v.karis(236, 296, ver), v.karis(186, 186, ver)] : [v.kare([[11.4, 262], [12, 262], [12.8, 238]]), v.kare([[11.4, 176], [12, 178], [12.8, 205]])], solD: [222, 238] });
        v.kutu(236, 250, 9, 80, '#5f3d28'); v.kutu(396, 250, 9, 80, '#5f3d28'); v.sekil([228, 212, 412, 212, 426, 246, 214, 246], '#8f5f3e'); v.kutu(214, 245, 212, 9, '#6f452b', 2);
        const kx = (i, j) => 324 + (i - 3.5) * (15.6 + j * 0.45), ky = (j) => 216.5 + (j + 0.5) * 3.3; v.sekil([260, 214, 388, 214, 402, 244, 246, 244], '#4f3220');
        for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const w = 7.8, a = 215.8 + j * 3.3; v.sekil([kx(i, j - 0.5) - w, a, kx(i, j - 0.5) + w, a, kx(i, j + 0.5) + w, a + 3.4, kx(i, j + 0.5) - w, a + 3.4], (i + j) % 2 ? '#a9754c' : '#efd9b0'); }
        inceBelli(v, 232, 232, 0.8, 0.7);
        const L = DIZI.concat(s1 || s2 ? [['a', s2 ? 5 : 3, s2 ? 4 : 3, 1], ['p', 5, 2, 0], ['p', 1, 1, 1], ['f', 1, 7, 1]] : [['a', 3, 3, 1], ['p', 4, 2, 0], ['p', 2, 1, 1], ['f', 3, 5, 1]]); if (s1 && !tut2) L.push(['v', 5, 4, 0]);
        L.sort((a, b) => a[2] - b[2]); for (const q of L) tas(v, q[0], kx(q[1], q[2]), ky(q[2]), 0.42, q[3]);
        if (tut2) tas(v, 'v', ben.sagEl[0] - 9, ben.sagEl[1] + 15, 0.42, 0);
        if (s2) tas(v, 'v', dd.sagEl[0] + 6, dd.sagEl[1] + 8, 0.5, 0); if (s3) tas(v, 'v', dd.sagEl[0] + (yerine < 1 ? 6 : 4), yerine < 1 ? dd.sagEl[1] + 8 : 229, 0.5, 0);
        dd.kolCiz(1); if (!s3) ben.kolCiz(1);
      });
      v.soz(5.5, 7.1, 'İstersen geri al.'); v.soz(12.2, 13.8, 'Bir daha geri alsam?'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  /* ---------- akvaryum ---------- */
  const yosun = (v, x, y, h, renk, f) => { const n = []; for (let i = 0; i <= 6; i++) n.push(x + Math.sin(v.t * 1.3 + i * 0.7 + f) * i * 1.7, y - h * i / 6); v.egri(n, renk, 7); for (let i = 1; i < 6; i++) v.elips(n[i * 2] + (i % 2 ? 8 : -8), n[i * 2 + 1], 9, 3.4, renk, i % 2 ? -0.5 : 0.5); };
  V.film('akvaryum', {
    sn: 15, kapak: 3.9, salla: 0.5, ortam: 'su',
    ses: [[1.7, 'hisirti'], [2.2, 'hisirti'], [3.1, 'su'], [3.8, 'pop'], [4.3, 'pop'], [7, 'su'], [10.6, 'pop'], [12.6, 'konus', 'defne', 0.8]],
    ciz(v, t) {
      const kir = [v.kare([[4.9, 352], [6, 372], [7.1, 346], [8.2, 378], [9.3, 398], [10.5, 407]]), v.kare([[4.9, 92], [10.5, 246]].concat([]))].map((q, i) => i ? 92 + 154 * v.sinir((t - 4.9) / 5.6, 0, 1) : q);
      const yk = v.ara(4.9, 6) * (1 - v.ara(11.2, 12.2)), ye = t > 10.55;
      v.kamera(v.karis(320, v.karis(kir[0], 420, v.ara(9.4, 10.6)), yk), v.karis(180, v.sinir(kir[1] + 14, 128, 226), yk), 1 + yk * 1.15, () => {
        v.oda({ duvar: '#c9b8a4', zemin: '#94704f', pencere: false, y: 330 }); v.kutu(20, 26, 66, 50, '#8a6a4a', 3); v.kutu(26, 32, 54, 38, '#e6dcc4'); v.daire(53, 51, 11, '#c9675a');
        v.kutu(120, 306, 500, 90, '#6b4a34', 4); for (const x of [136, 300, 464]) v.kutu(x, 318, 140, 70, '#7d5a40', 3);
        // suyun içi
        v.c.fillStyle = v.gecis(56, 306, '#8fd4e4', '#2b7f9f'); v.c.fillRect(132, 62, 476, 246); for (let i = 0; i < 4; i++) v.sekil([190 + i * 110 + v.dalga(0.5, 10, i), 74, 220 + i * 110 + v.dalga(0.5, 10, i), 74, 180 + i * 110, 296, 120 + i * 110, 296], 'rgba(255,255,255,0.07)');
        kirp(v, 132, 40, 476, 268, () => {
          for (const [x, h, r, f] of [[160, 130, '#3f8f5b', 0], [184, 92, '#57a86a', 1], [560, 150, '#3f8f5b', 2], [584, 104, '#57a86a', 3], [300, 60, '#4a9a8a', 4]]) yosun(v, x, 292, h, r, f);
          v.egri([120, 300, 190, 278, 300, 288, 420, 280, 520, 290, 620, 276, 620, 320, 120, 320], '#e6cf9c', 0, true); for (let i = 0; i < 70; i++) v.elips(134 + v.rs(i) * 472, 292 + v.rs(i + 90) * 14, 3.6, 2.4, ['#c9ab74', '#f3e4bd', '#b58f66', '#8fa8b0'][i % 4]);
          v.kutu(222, 238, 44, 52, '#a89a8c', 2); v.kutu(212, 226, 18, 64, '#8f8276', 2); v.kutu(258, 226, 18, 64, '#8f8276', 2); for (const x of [212, 258]) for (let i = 0; i < 3; i++) v.kutu(x + i * 6.6, 219, 4.6, 8, '#8f8276'); v.kutu(236, 262, 16, 28, '#4b4540', 8);
          for (let i = 0; i < 9; i++) { const p = (t * 0.32 + i / 9) % 1; v.c.strokeStyle = 'rgba(255,255,255,0.7)'; v.c.lineWidth = 1.3; v.c.beginPath(); v.c.arc(500 + v.dalga(3, 4, i), 290 - p * 216, 2 + p * 3, 0, 7); v.c.stroke(); }
          // yem: yüzeyde yüzer, balıklar bitirir
          for (let i = 0; i < 22; i++) { const d = 1.75 + (i / 22) * 0.8, y = v.kare([[d, 46], [d + 0.35, 78]]), ytm = 3.5 + v.rs(i) * 2.2; if (t > d && t < ytm) v.elips(200 + v.rs(i + 5) * 330 * v.ara(d, d + 1.2) + (1 - v.ara(d, d + 1.2)) * 130, y + v.dalga(3, 1, i), 4, 2.6, i % 2 ? '#c9583c' : '#e0a03c', i); }
          // beş balık: önce gezer, yem düşünce yüzeye çıkar
          [['#4a7fd0', 1.05, 210, 0], ['#f3cf3c', 0.9, 285, 1.7], ['#9a6ac8', 1, 360, 3.1], ['#59b47a', 0.86, 440, 4.4], ['#e8708a', 0.95, 520, 5.5]].forEach((q, i) => {
            const p = v.ara(2.1 + i * 0.13, 3.2 + i * 0.12), ge = v.ara(11 + i * 0.2, 13.5), u = p * (1 - ge), hz = 0.55 + i * 0.07, a = t * hz + q[3], gx = 370 + Math.sin(a) * (120 + i * 18), gy = 140 + i * 24 + v.dalga(0.9, 8, i), g0 = v.sinir(Math.cos(a) * 5, -1, 1), yon = i % 2 ? -1 : 1;
            let x = v.karis(gx, q[2] + v.dalga(2.1, 24, i * 2), u), y = v.karis(gy, 92 + Math.abs(v.dalga(4.5, 9, i)), u), bx = v.karis(g0, yon, u), ac = -0.5 * u * yon + (p > 0 && p < 1 ? -0.4 * yon * Math.sin(p * PI) : 0);
            if (i === 2) { const d = v.kare([[6.3, 0], [7.1, 1], [7.4, 1], [8.3, 0]]); x = v.karis(x, kir[0] - 30, d); y = v.karis(y, 134, d); ac = v.karis(ac, 0.12, d); }   // biri kırıntıya dalar, kaçırır
            if (Math.abs(bx) < 0.18) bx = bx < 0 ? -0.18 : 0.18; v.grup(x, y, { bx: bx, by: 1 }, () => v.balik(0, 0, { b: q[1] * 1.25, renk: q[0], aci: ac * Math.sign(yon) }));
          });
          // turuncu olan dipte bekler
          const at = v.ara(10.1, 10.55), ox = 446 + v.dalga(1.1, 4) - at * 13, oy = 254 + v.dalga(1.7, 3) - at * 2, ag = v.kare([[9.9, 0], [10.35, 1], [10.6, 0]]) + (ye && t < 12 ? Math.abs(v.dalga(9, 0.35)) : 0);
          v.grup(ox, oy, { bx: -1.5, by: 1.5, aci: 0.12 * v.ara(6, 8) * (1 - v.ara(10.6, 11.2)) }, () => { v.balik(0, 0, { renk: '#f0802c' }); v.elips(-3, 0, 3, 9.4, 'rgba(255,245,230,0.85)'); v.elips(-1, 4, 7, 3.4, '#c9601c', 0.5 + v.dalga(4, 0.3)); v.daire(9, -2, 4, '#fff'); v.daire(10 + v.ara(4.8, 5.4) * 0.6 * (1 - at), -2 - v.ara(2.4, 3) * 1.4 * (1 - v.ara(9, 10)), 2.1, '#1a1a1a'); if (ag > 0.08) v.elips(16, 2, 2 + ag, 0.8 + ag * 3.6, '#8a3414'); else if (ye) v.egri([10, 4, 13, 6.5, 16, 3], '#8a3414', 1.4); else v.cizgi([13, 3.5, 16, 3], '#8a3414', 1.4); });
          if (t > 4.7 && !ye) { v.isik(kir[0], kir[1], 13, '255,250,220', 0.5); v.elips(kir[0], kir[1], 2.6, 1.8, '#c9482c', t * 2.2); }
          if (ye) for (let i = 0; i < 3; i++) { const p = (t - 10.8 - i * 0.35) / 2.6; if (p > 0 && p < 1) { v.c.strokeStyle = 'rgba(255,255,255,' + (1 - p) + ')'; v.c.lineWidth = 1.6; v.c.beginPath(); v.c.arc(410 + v.dalga(4, 3, i), 246 - p * 120, 3 + i, 0, 7); v.c.stroke(); } }
          v.egri([120, 75, 200, 73 + v.dalga(2, 2), 300, 76, 400, 73 - v.dalga(2, 2), 500, 76, 620, 74], 'rgba(255,255,255,0.75)', 3);
        });
        v.sekil([150, 66, 196, 66, 150, 210], 'rgba(255,255,255,0.13)'); v.c.strokeStyle = '#46525a'; v.c.lineWidth = 7; v.c.strokeRect(130, 58, 480, 250); v.kutu(122, 300, 496, 12, '#35404a', 3); v.kutu(122, 50, 200, 9, '#35404a', 3); v.kutu(420, 50, 198, 9, '#35404a', 3);
        // yem atan el
        const in1 = v.ara(0.7, 1.5) * (1 - v.ara(2.9, 3.6)); if (in1 > 0) { const tx = 356 + (t > 1.6 && t < 2.7 ? v.dalga(16, 5) : 0), ty = 36 - (1 - in1) * 130; yakinKol(v, tx + 120, ty - 150, tx, ty, '#3f8f6b', '#ecbd98', 0.95); }
        // Defne camın önünde
        tut(v, 'defne', 70, 396, { yon: 1, b: 1.75, yuz: t < 2 ? 'gul' : t < 4.4 ? 'sas' : t < 12.4 ? 'normal' : 'kahkaha', konus: t > 12.5 && t < 13.6, egil: 0.08, bas: v.kare([[1.8, 0.04], [2.8, -0.16], [4.6, -0.1], [11, 0.1], [13, 0.02]]), bakX: 1, solD: [122, 268], sagD: t > 12.4 ? [130, 232] : [116, 300] });
      });
      v.soz(12.5, 14.6, 'Hiç yorulmadan yedi!'); v.karart(1 - v.ara(0, 0.4));
    },
  });

  /* ---------- tatil videosu ---------- */
  const kizarik = (v, p, on) => () => { if (p <= 0) return; const x = on ? 0 : 12; v.isik(x, 5, 14, '225,80,60', 0.38 * p); v.c.save(); v.c.globalAlpha *= p; v.elips(x, 5, 4.9, 4.1, '#d8453a'); v.elips(x - 1.2, 3.8, 1.5, 0.9, '#ec8a7c'); v.c.restore(); };
  const kulah = (v, e, renk, b, topsuz) => v.grup(e[0], e[1], { b: b || 1 }, () => { v.sekil([-8, -8, 8, -8, 0, 16], '#d9a054'); v.cizgi([-5, -6, 2, 8], '#b57f38', 1.2); v.cizgi([5, -6, -2, 8], '#b57f38', 1.2); if (!topsuz) { v.daire(0, -14, 10, renk); v.daire(-3, -17, 3, v.koyu(renk, -0.5)); } });
  const bisikletli = (v, kim, x, y, b, kb, renk, faz, o) => {                     // yer çizgisi y; kişi seleye oturur, ayaklar pedalda
    const s = v.KIM[kim].boy * kb, sx = x - 15 * b, h = 58 * b, ped = (q) => [x - 2 * b + Math.cos(faz + q) * 9 * b, y - 24 * b + Math.sin(faz + q) * 9 * b];
    for (const q of [-37, 37]) { v.c.strokeStyle = '#2f3338'; v.c.lineWidth = 4.5 * b; v.c.beginPath(); v.c.arc(x + q * b, y - 25 * b, 23 * b, 0, 7); v.c.stroke(); for (let i = 0; i < 4; i++) { const a = faz * 1.4 + i * PI / 4; v.cizgi([x + q * b - Math.cos(a) * 21 * b, y - 25 * b - Math.sin(a) * 21 * b, x + q * b + Math.cos(a) * 21 * b, y - 25 * b + Math.sin(a) * 21 * b], 'rgba(120,125,130,0.7)', 1); } }
    v.cizgi([x - 37 * b, y - 25 * b, x - 2 * b, y - 24 * b, x + 26 * b, y - 58 * b, x - 13 * b, y - 54 * b, x - 37 * b, y - 25 * b], renk, 4.5 * b); v.cizgi([x - 2 * b, y - 24 * b, x - 15 * b, y - 60 * b], renk, 4.5 * b); v.cizgi([x + 37 * b, y - 25 * b, x + 24 * b, y - 70 * b, x + 32 * b, y - 76 * b], '#8a9097', 4 * b); v.elips(x - 16 * b, y - 60 * b, 12 * b, 4 * b, '#33302e');
    const a1 = ped(0), a2 = ped(PI), g = [x + 32 * b, y - 77 * b]; for (const q of [a1, a2]) v.cizgi([x - 2 * b, y - 24 * b, q[0], q[1]], '#555b61', 3 * b);
    return tut(v, kim, sx, y, Object.assign({ yon: 1, b: kb, otur: h / s, egil: 0.3, ayS: [(a1[0] - sx) / s, (y - a1[1]) / s], ayA: [(a2[0] - sx) / s, (y - a2[1]) / s], sagD: g, solD: g }, o));
  };
  const GUN = [0, 2, 4.1, 6.1, 8.9, 10.8, 12.6, 15.8];
  V.film('tatil videosu', {
    sn: 15.8, kapak: 13.9, ortam: 'deniz',
    ses: [[0.3, 'su'], [0.9, 'gul', 'defne'], [1.4, 'su'], [3, 'pop'], [4.3, 'zil'], [6.6, 'marti'], [9.6, 'gul', 'defne'], [11, 'zil'], [13.9, 'konus', 'anne', 0.8]],
    ciz(v, t) {
      let n = 0; while (n < 6 && t >= GUN[n + 1]) n++; const g = t - GUN[n], C = v.c;
      const kordon = (aks, kay) => { v.gok(aks ? '#7f8fc8' : '#5fb4ea', aks ? '#f7c9a0' : '#dff3fb', 190); if (aks) v.daire(470, 142, 22, '#fbe3a4'); else v.daire(560, 50, 24, '#fbe08a'); v.bulut(180 - kay * 0.05, 56, 0.9, aks ? 'rgba(255,225,205,0.85)' : undefined); v.tepe(172, 34, aks ? '#7d7fa8' : '#8fbca4', 3); v.deniz(168, aks ? '#6d86b8' : undefined, aks ? '#3f5488' : undefined); v.kutu(-60, 232, 760, 190, aks ? '#cbb0a4' : '#e2d3b8'); v.kutu(-60, 226, 760, 9, aks ? '#b0958c' : '#c9b898'); for (let i = 0; i < 8; i++) v.cizgi([((i * 100 - kay) % 800 + 800) % 800 - 80, 234, ((i * 100 - kay) % 800 + 800) % 800 - 130, 400], 'rgba(120,90,60,0.18)', 2); };
      if (n === 0) {                                                      // deniz: baba ile Defne su atışıyor
        v.gok('#58b0ea', '#dff3fb', 190); v.daire(540, 54, 26, '#fbe08a'); v.bulut(150, 60, 1); v.tepe(160, 26, '#8fbca4', 2); v.deniz(152);
        const sb = Math.max(0, v.dalga(7, 1)), sd = Math.max(0, v.dalga(7, 1, 3));
        kirp(v, -80, -80, 800, 338, () => { v.kisi('baba', 232, 356 + v.dalga(3, 3), { yon: 1, b: 1.2, yuz: 'kahkaha', kiy: { ust: '#3a8fb0' }, sag: [40 + sb * 14, -20 + sb * 44], sol: [30, -34], egil: 0.1 }); v.kisi('defne', 424, 330 + v.dalga(4, 5), { yon: -1, b: 1.5, yuz: 'kahkaha', kiy: { ust: '#e2574c' }, sag: [40 + sd * 14, -20 + sd * 46], sol: [34, -20], bas: v.dalga(6, 0.06) }); });
        for (const x of [232, 424]) for (let i = 0; i < 4; i++) v.elips(x - 40 + i * 27, 258 + v.dalga(5, 2, i), 20, 5, 'rgba(255,255,255,0.6)');
        for (let i = 0; i < 36; i++) { const s = i % 2, p = (t * 1.115 + v.rs(i) * 0.4 + s * 0.48) % 1, x0 = s ? 372 : 296, m = (s ? -1 : 1) * (40 + v.rs(i + 9) * 110); v.daire(x0 + m * p, 246 - (90 + v.rs(i + 20) * 110) * p * (1 - p) * 2.4, 2 + v.rs(i + 40) * 3, 'rgba(235,248,255,' + (1 - p * 0.6) + ')'); }
      } else if (n === 1) {                                                // dondurma: Defne'ninki düşer
        kordon(0, 0); v.kutu(470, 130, 130, 150, '#f3f0e6', 5); for (let i = 0; i < 6; i++) v.kutu(462 + i * 25, 112, 25, 26, i % 2 ? '#fbfaf5' : '#e86a7a', 4); v.kutu(484, 160, 102, 50, '#bfe0e8', 3); for (let i = 0; i < 4; i++) v.daire(500 + i * 23, 206, 10, ['#f7b9c4', '#fbf0c8', '#9a6a4a', '#b8dca0'][i]); v.kutu(470, 210, 130, 74, '#f3f0e6');
        const d = v.sinir((g - 0.75) / 0.35, 0, 1), y = v.ara(4.1 - 0.75, 4.1 - 0.25);
        const b = v.kisi('baba', 226, 322, { yon: 1, b: 1.12, yuz: g > 1 ? 'sas' : 'gul', kiy: { ust: '#e8a33a' }, sag: [v.karis(26, 46, y), v.karis(-4, -18, y)], bas: v.dalga(5, 0.04), bakY: g > 1 ? 1.5 : 0 }); kulah(v, b.sagEl, '#fbf0c8', 1.1);
        const f = v.kisi('defne', 344, 328, { yon: -1, b: 1.3, yuz: g < 0.8 ? 'gul' : g < 1.4 ? 'sas' : 'uzgun', kiy: { ust: '#5fae8b' }, sag: [32, -8], egil: 0.05 + d * 0.1, bakY: g > 0.8 ? 2 : 0 }); kulah(v, f.sagEl, '#f7a9ba', 1.05, d > 0);
        if (d > 0) { const q = f.sagEl; if (d < 1) v.daire(q[0] - d * 8, q[1] - 15 + d * d * (336 - q[1] + 8), 10.5, '#f7a9ba'); else { v.elips(q[0] - 8, 335, 20, 5, '#f7a9ba'); v.elips(q[0] - 9, 330, 10, 7, '#f7a9ba'); } }
      } else if (n === 2 || n === 5) {                                     // bisiklet: ikinci seferde burun kırmızı
        const k = g * 150, a = n === 5; kordon(a, k); for (let i = 0; i < 4; i++) { const x = ((i * 230 - k) % 920 + 920) % 920 - 130; v.cizgi([x, 238, x + 6, 180, x + 2, 120], '#8a6a4a', 9); for (let q = 0; q < 6; q++) v.egri([x + 2, 120, x + 2 + Math.cos(q * 1.05) * 30, 106 + Math.sin(q * 1.05) * 12, x + 2 + Math.cos(q * 1.05) * 52, 122 + Math.sin(q * 1.05) * 20], a ? '#44705a' : '#4d9a58', 6); }
        const yy = v.dalga(11, 1.2); v.golge(250, 330, 80); v.golge(440, 334, 55);
        bisikletli(v, 'baba', 250, 326 + yy, 1.25, 1.12, a ? '#5b8a5a' : '#c9483c', g * 7, { yuz: a ? 'ciddi' : 'gul', kiy: { ust: a ? '#7a6ab0' : '#4a9fd0' }, bas: -0.12, kafaUstu: () => { if (a) { v.elips(-1, -17, 34, 6, '#e8d6a2'); v.elips(-1, -21, 21, 13, '#e8d6a2'); v.kutu(-21, -21, 41, 5, '#c9675a'); kizarik(v, 1)(); } } });
        bisikletli(v, 'defne', 440 + v.dalga(1.6, 14), 330 - yy, 0.92, 1.28, '#e8b23a', g * 9, { yuz: 'kahkaha', kiy: { ust: a ? '#f08a9e' : '#f2b632' }, bas: -0.1 });
      } else if (n === 3) {                                                // yine deniz: baba güneşte uyuyakalır
        const p = v.ara(6.4, 8.5), gx = 120 + p * 340; v.kamera(v.karis(320, 262, v.ara(6.6, 8)), v.karis(180, 236, v.ara(6.6, 8)), 1 + v.ara(6.6, 8) * 0.8, () => {
          v.sahil(); v.isik(gx, 60 - Math.sin(p * PI) * 20, 130, '255,240,170', 0.8); v.daire(gx, 60 - Math.sin(p * PI) * 20, 27, '#fbd95a');
          v.sekil([170, 312, 452, 312, 478, 338, 146, 338], '#3f8fb0'); for (let i = 0; i < 6; i++) v.sekil([190 + i * 48, 312, 206 + i * 48, 312, 206 + i * 53 - 8, 338, 188 + i * 53 - 8, 338], '#f5efe0');
          v.kisi('baba', 424, 334, { yat: 1, yon: 1, yuz: 'uyu', kiy: { ust: '#f5a05a', alt: '#3a5f8a', ayakkabi: '#e8b790' }, sag: [18, -34], sol: [4, -50], kafaUstu: kizarik(v, p) });
          for (let i = 0; i < 3; i++) { const q = (t * 0.7 + i / 3) % 1; v.yazi('z', 268 - q * 14, 270 - q * 44, 12 + q * 8, 'rgba(60,70,110,' + (1 - q) + ')'); if (p > 0.5) v.egri([242 + i * 8, 288 - q * 12, 245 + i * 8, 283 - q * 14, 240 + i * 8, 278 - q * 16, 244 + i * 8, 273 - q * 18], 'rgba(224,70,50,' + (1 - q) * (p - 0.5) * 2 + ')', 1.8); }
          v.kisi('defne', 526, 332, { yon: -1, b: 1.15, comel: 1, egil: 0.4, yuz: 'gul', kiy: { ust: '#e2574c' }, sag: [36, -40 + v.dalga(8, 5)], sol: [34, -34] }); v.sekil([468, 340, 478, 318, 496, 318, 504, 340], '#d9bb7e'); v.cizgi([487, 318, 487, 306], '#8a6a4a', 2); v.sekil([487, 306, 498, 310, 487, 314], '#e2574c');
        });
      } else if (n === 4) {                                                // beşinci gün: dondurmayı burnuna tutar
        kordon(0, 40); v.kamera(300, 200, 1.3, () => { const y = v.ara(9.3, 9.8), tit = g > 0.95 && g < 1.3 ? v.dalga(30, 1) : 0;
          v.kutu(140, 268, 330, 12, '#9a7350', 3); v.kutu(156, 280, 10, 46, '#5f6a72'); v.kutu(442, 280, 10, 46, '#5f6a72'); v.kutu(140, 214, 330, 14, '#a88058', 3); v.kutu(140, 236, 330, 14, '#a88058', 3);
          const b = tut(v, 'baba', 246 + tit, 326, { yon: 0, otur: 54, b: 1.1, yuz: g < 1 ? 'normal' : 'gul', kiy: { ust: '#5fa06a' }, bas: 0.04, sagD: [v.karis(290, 252, y), v.karis(246, 190, y)], kafaUstu: kizarik(v, 1, 1) }); b.kolCiz(1); kulah(v, b.sagEl, '#fbf0c8', 1.05); v.daire(b.sagEl[0] + 1, b.sagEl[1] + 2, 7, '#e8b790');
          const f = tut(v, 'defne', 372, 326, { yon: 0, otur: 78, b: 1.2, yuz: g < 0.7 ? 'normal' : 'kahkaha', kiy: { ust: '#f2b632' }, bakX: -2.4, sagD: [392, 236], solD: [350, 262], bas: g > 0.7 ? v.dalga(9, 0.05) : 0 }); kulah(v, f.sagEl, '#b8dca0', 0.95); });
      } else {                                                             // son gün: şemsiye altında, burnuna krem
        const y = v.ara(13.3, 13.9) * (1 - v.ara(14.6, 15.1)); v.kamera(v.karis(320, 286, v.ara(12.9, 14.4)), v.karis(180, 208, v.ara(12.9, 14.4)), 1 + v.ara(12.9, 14.4) * 0.55, () => {
          v.sahil(); v.daire(440, 46, 24, '#fbd95a'); v.cizgi([224, 334, 236, 60], '#d9d2c2', 6); C.fillStyle = '#e2574c'; C.beginPath(); C.ellipse(238, 124, 168, 78, 0.04, PI, 0); C.fill(); for (const q of [-0.62, 0.62]) { C.fillStyle = '#fbf3e2'; C.beginPath(); C.moveTo(238, 46); C.quadraticCurveTo(238 + q * 150, 64, 238 + q * 168, 124 + q * 6); C.lineTo(238 + q * 60, 124 + q * 3); C.quadraticCurveTo(238 + q * 66, 72, 238, 46); C.fill(); }
          v.elips(280, 336, 170, 16, 'rgba(90,60,30,0.22)'); v.sekil([190, 318, 350, 318, 366, 344, 174, 344], '#f2c14e');
          tut(v, 'baba', 272, 336, { yon: 0, b: 1.25, yerde: 1, yuz: t < 13.6 ? 'normal' : t < 14.7 ? 'uyu' : 'gul', kiy: { ust: '#f5efe0' }, bakX: t < 13.6 ? 2 : 0, sagD: [306, 318], solD: [238, 318], kafaUstu: () => { v.elips(0, -15, 38, 7, '#e8d6a2'); v.elips(0, -20, 23, 14, '#e8d6a2'); v.kutu(-23, -20, 46, 5, '#3f8fb0'); kizarik(v, 1, 1)(); if (t > 13.9) { v.elips(1, 2.5, 4.6, 2.4, '#fffdf6', 0.2); v.elips(-3, 6, 2, 1.4, '#fffdf6'); } } });
          const a = tut(v, 'anne', 372, 338, { yon: -1, b: 1.1, comel: 1, egil: 0.2 + y * 0.25, yuz: 'gul', kiy: { ust: '#3aa0a0' }, konus: t > 13.9 && t < 14.7, sagD: [v.karis(330, 281, y), v.karis(262, 219, y)], solD: [332, 280] }); v.kutu(a.solEl[0] - 7, a.solEl[1] - 26, 13, 26, '#f7f4ea', 3); v.kutu(a.solEl[0] - 5, a.solEl[1] - 31, 9, 6, '#e8a33a', 2); a.kolCiz(-1); a.kolCiz(1);
          v.kisi('defne', 498, 336, { yon: -1, b: 1.2, yuz: 'kahkaha', kiy: { ust: '#e2574c' }, sag: [14, 14], bas: v.dalga(7, 0.05) });
        });
      }
      v.kutu(18, 16, 82, 28, 'rgba(0,0,0,0.5)', 14); v.yazi((n + 1) + '. gün', 59, 30.5, 16, '#fff');
      v.soz(9.2, 10.7, 'Baba, burnun yanmış!'); v.soz(13.2, 15.4, 'Kremi üç gün önce sürecektik.'); v.karart(Math.max(1 - v.ara(0, 0.4), v.ara(15.3, 15.8) * 0.8, n > 0 ? 0.55 * (1 - v.sinir(g / 0.18, 0, 1)) : 0));
    },
  });
}());
