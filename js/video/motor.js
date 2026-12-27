/* =====================================================================
   Masaüstü Kaosu – VİDEO MOTORU
   .mp4 dosyalarının içi: canvas ile çizilen kısa çizgi filmler.
   Bu dosya ve js/video/sahne-*.js, oyuncu ilk videoyu açınca yüklenir
   (bkz. dosyapenceresi.js → videoYukle), oyunun açılışını yavaşlatmaz.

   Film tanımı (dosya adı uzantısız yazılır):
     Oyun.Video.film('doğum günü', {
       sn: 14,                       // filmin gerçek uzunluğu (sn)
       kapak: 6,                     // kapakta görünen an (sn)
       salla: 1,                     // elde çekim titremesi (0 = sabit)
       ortam: 'oda',                 // sürekli arka ses (ORTAM listesi)
       ses: [[2.5, 'pop'], [4, 'konus', 'defne', 1]],   // [an, ses adı, …]
       ciz(v, t) { … },              // v: araçlar, t: geçen süre (sn)
     });
   ciz yalnız t'ye bakar: aynı t hep aynı kareyi verir, çubukla geri sarılabilir.
   Tasarım boyutu 640x360'tır. Zemin çizgisi genelde y = 290 civarıdır.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun = window.Oyun || {};
  const PI = Math.PI, TAU = PI * 2, GW = 640, GH = 360;
  const FILM = Object.create(null);
  const F = '"Segoe UI", "Noto Sans", system-ui, -apple-system, Roboto, Arial, sans-serif';
  let c = null, T = 0;
  const v = { W: GW, H: GH };

  /* ---------- ZAMAN ARAÇLARI ---------- */
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const yum = (p) => p * p * (3 - 2 * p);                               // yumuşak başla, yumuşak dur
  v.sinir = sinir; v.yum = yum;
  v.ara = (a, b) => yum(sinir((T - a) / (b - a), 0, 1));                // a..b saniyeleri arasında 0→1
  v.icinde = (a, b) => T >= a && T < b;
  v.kare = (d) => {                                                     // anahtar kareler: [[sn, değer], …]
    if (T <= d[0][0]) return d[0][1];
    for (let i = 1; i < d.length; i++) if (T < d[i][0]) return d[i - 1][1] + (d[i][1] - d[i - 1][1]) * yum((T - d[i - 1][0]) / (d[i][0] - d[i - 1][0]));
    return d[d.length - 1][1];
  };
  v.dalga = (hiz, guc, faz) => Math.sin(T * hiz + (faz || 0)) * (guc === undefined ? 1 : guc);
  v.rs = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };   // n için hep aynı 0..1 sayı
  v.karis = (a, b, p) => a + (b - a) * p;

  /* ---------- ÇİZİM ARAÇLARI ---------- */
  v.kutu = (x, y, w, h, renk, r) => { c.fillStyle = renk; c.beginPath(); if (r) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); };
  v.daire = (x, y, r, renk) => { c.fillStyle = renk; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); };
  v.elips = (x, y, a, b, renk, aci) => { c.fillStyle = renk; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), aci || 0, 0, TAU); c.fill(); };
  v.sekil = (n, renk) => { c.fillStyle = renk; c.beginPath(); for (let i = 0; i < n.length; i += 2) c.lineTo(n[i], n[i + 1]); c.closePath(); c.fill(); };
  v.cizgi = (n, renk, kal) => { c.strokeStyle = renk; c.lineWidth = kal || 3; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < n.length; i += 2) c.lineTo(n[i], n[i + 1]); c.stroke(); };
  v.egri = (n, renk, kal, dolgu) => {                                  // noktalardan geçen yumuşak eğri
    c.beginPath(); c.moveTo(n[0], n[1]);
    for (let i = 2; i < n.length - 2; i += 2) c.quadraticCurveTo(n[i], n[i + 1], (n[i] + n[i + 2]) / 2, (n[i + 1] + n[i + 3]) / 2);
    c.lineTo(n[n.length - 2], n[n.length - 1]);
    if (dolgu) { c.fillStyle = renk; c.fill(); } else { c.strokeStyle = renk; c.lineWidth = kal || 3; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
  };
  v.gecis = (y1, y2, r1, r2) => { const g = c.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, r1); g.addColorStop(1, r2); return g; };
  v.isik = (x, y, r, renk, guc) => {                                   // yumuşak ışık (renk: 'r,g,b')
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + renk + ',' + guc + ')'); g.addColorStop(1, 'rgba(' + renk + ',0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  v.golge = (x, y, a) => v.elips(x, y, a, a * 0.2, 'rgba(20,20,40,0.18)');
  v.yazi = (s, x, y, boy, renk, hiza, kalin) => { c.fillStyle = renk || '#fff'; c.font = (kalin || 600) + ' ' + boy + 'px ' + F; c.textAlign = hiza || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  v.grup = (x, y, o, f) => { c.save(); c.translate(x, y); if (o.aci) c.rotate(o.aci); if (o.b) c.scale(o.b, o.b); if (o.bx || o.by) c.scale(o.bx || 1, o.by || 1); if (o.op !== undefined) c.globalAlpha *= sinir(o.op, 0, 1); f(c); c.restore(); };
  v.karart = (p, renk) => { if (p > 0) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = Math.min(1, p); c.fillStyle = renk || '#05060a'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); } };
  /* Kamera: içindeki her şeyi (mx,my) merkezine z kat yaklaştırır */
  v.kamera = (mx, my, z, f) => { c.save(); c.translate(GW / 2, GH / 2); c.scale(z, z); c.translate(-mx, -my); f(); c.restore(); };
  /* Altyazı: kişinin söylediği kısa söz. a..b saniyeleri arasında görünür. */
  let altSira = [];
  v.soz = (a, b, s) => { if (T >= a && T < b) altSira.push(s); };
  function altyaziCiz() {
    const s = altSira[altSira.length - 1]; if (!s) return;
    c.font = '600 19px ' + F; const w = c.measureText(s).width + 26;
    v.kutu(GW / 2 - w / 2, 314, w, 32, 'rgba(0,0,0,0.66)', 7); v.yazi(s, GW / 2, 330.5, 19, '#fff');
  }

  /* ---------- KİŞİLER ----------
     boy: 1 = yetişkin (200 px).  kafa: baş büyüklüğü.  sacT: saç biçimi. */
  const KIM = {
    defne:    { boy: 0.60, kafa: 1.42, ten: '#f0c3a0', sac: '#5b3a24', sacT: 'ikikuyruk', ust: '#f2b632', alt: '#4d6fa8', etek: 0 },
    ben:      { boy: 0.76, kafa: 1.22, ten: '#ecbd98', sac: '#3a2a20', sacT: 'kisa', ust: '#3f8f6b', alt: '#3b4660' },
    berke:    { boy: 0.79, kafa: 1.20, ten: '#e6b18a', sac: '#7a4a25', sacT: 'kivircik', ust: '#e0703a', alt: '#5a6473' },
    kerem:    { boy: 0.75, kafa: 1.22, ten: '#efc6a4', sac: '#1f1c1f', sacT: 'kahkul', ust: '#34507e', alt: '#7a6a55', gozluk: 1 },
    ela:      { boy: 0.77, kafa: 1.20, ten: '#dba57e', sac: '#241a1a', sacT: 'uzun', ust: '#b34a6a', alt: '#40506e' },
    abla:     { boy: 0.90, kafa: 1.08, ten: '#f0c3a0', sac: '#6a3f26', sacT: 'atkuyruk', ust: '#3aa0a0', alt: '#33405c' },
    anne:     { boy: 0.96, kafa: 1.04, ten: '#f0c3a0', sac: '#4a2d1e', sacT: 'omuz', ust: '#8a5aa8', alt: '#4a4a5e' },
    baba:     { boy: 1.03, kafa: 1.02, ten: '#e8b790', sac: '#33251d', sacT: 'kisa', ust: '#4a7ab5', alt: '#54493f', biyik: 1, gobek: 1 },
    dede:     { boy: 0.95, kafa: 1.05, ten: '#e8bd9a', sac: '#e9e9e6', sacT: 'kel', ust: '#7d8a62', alt: '#5b5148', biyik: 1, kasket: '#6b5a48', gobek: 1 },
    anneanne: { boy: 0.86, kafa: 1.10, ten: '#efc7a6', sac: '#dcdcd8', sacT: 'topuz', ust: '#b5647a', alt: '#5d4f66', gozluk: 1, etek: 1 },
    hoca:     { boy: 0.97, kafa: 1.03, ten: '#e2ae88', sac: '#2b2320', sacT: 'kisa', ust: '#7b3f45', alt: '#3d4250', gozluk: 1 },
    komsu:    { boy: 0.98, kafa: 1.04, ten: '#eabf9d', sac: '#8a6a45', sacT: 'kisa', ust: '#5f9a4a', alt: '#4b4b57' },
  };
  v.KIM = KIM;
  /* İki kemikli kol/bacak: a noktasından b hedefine, dirsek d yönüne kırılır */
  function ik(ax, ay, bx, by, l1, l2, d) {
    let dx = bx - ax, dy = by - ay, u = Math.hypot(dx, dy) || 0.001; const m = (l1 + l2) * 0.999;
    if (u > m) { dx *= m / u; dy *= m / u; u = m; } if (u < Math.abs(l1 - l2) + 0.5) u = Math.abs(l1 - l2) + 0.5;
    const a = Math.atan2(dy, dx), k = Math.acos(sinir((l1 * l1 + u * u - l2 * l2) / (2 * l1 * u), -1, 1)) * d;
    return [ax + Math.cos(a + k) * l1, ay + Math.sin(a + k) * l1, ax + dx, ay + dy];
  }
  function koyu(h, p) {                                                 // rengi koyult (p<0: aç)
    const n = parseInt(h.slice(1), 16), f = (x) => Math.round(sinir(p > 0 ? x * (1 - p) : x + (255 - x) * -p, 0, 255));
    return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')';
  }
  v.koyu = koyu;
  function uzuv(p, renk, kal) { v.cizgi(p, renk, kal); }

  /* kisi(kim, x, y, o): x,y ayakların bastığı nokta. Eklem yerlerini döndürür: {sagEl, solEl, bas, omuz, kalca, b}
     o.yon   1 sağa, -1 sola, 0 bize bakar
     o.b     ek ölçek          o.yuru   yürüyüş evresi (örn. t*7)      o.kos  true: koşar
     o.otur  oturak yüksekliği (sandalye 44)   o.yerde  yere oturur   o.comel  çömelir   o.yat  sırtüstü yatar
     o.sag / o.sol  elin hedefi [ileri, yukarı], omuza göre (kol boyu 62). Yukarı artı sayıdır.
     o.egil  gövde eğimi (rad, artı = öne)     o.bas  baş eğimi
     o.yuz   'normal' 'gul' 'kahkaha' 'sas' 'uzgun' 'uyu' 'ciddi' 'kork'      o.konus  true: ağzı oynar
     o.kiy   {ust, alt, sac, sacT, gozluk…} kılık değişikliği      o.kafaUstu(c)  baş uzayında şapka vb. (merkez 0,0 yarıçap 25)
     o.on(c, j) / o.arka(c, j)  kişinin önüne / arkasına, onun uzayında çizim */
  v.kisi = (kim, x, y, o) => {
    o = o || {}; const k = Object.assign({}, KIM[kim] || KIM.komsu, o.kiy), s = k.boy * (o.b || 1), yon = o.yon === undefined ? 1 : o.yon, on = yon === 0, m = on ? 1 : yon;
    const kf = k.kafa, faz = o.yuru || 0, yur = o.yuru !== undefined, kos = o.kos ? 1.5 : 1;
    let kalca = 88, ayS = [on ? 12 : 9, 0], ayA = [on ? -12 : -9, 0], egil = o.egil || 0;
    if (yur) {
      const A = 25 * kos; ayS = [Math.sin(faz) * A, Math.max(0, Math.cos(faz)) * 13 * kos]; ayA = [Math.sin(faz + PI) * A, Math.max(0, Math.cos(faz + PI)) * 13 * kos];
      kalca = 85 + Math.abs(Math.cos(faz)) * 4 * kos; if (o.kos) egil += 0.16;
      if (on) { ayS[0] = 12; ayA[0] = -12; }
    }
    if (o.otur) { kalca = o.otur === true ? 46 : o.otur; ayS = [on ? 14 : 44, 0]; ayA = [on ? -14 : 36, 0]; }
    if (o.comel) { kalca = 40; ayS = [15, 0]; ayA = [-11, 0]; }
    if (o.yerde) { kalca = 13; ayS = [on ? 16 : 62, 4]; ayA = [on ? -16 : 52, 4]; }
    if (o.ayS) ayS = o.ayS; if (o.ayA) ayA = o.ayA;
    const j = { b: s };
    c.save(); c.translate(x, y); if (o.yat) { c.translate(0, -14 * s); c.rotate(-m * PI / 2 * 0.98); } if (o.don) c.rotate(o.don); c.scale(m * s, s);
    const M = c.getTransform(), ters = v._taban;
    const dunya = (px, py) => { const X = M.a * px + M.c * py + M.e, Y = M.b * px + M.d * py + M.f, d = ters; return [(X * d.a + Y * d.c + d.e), (X * d.b + Y * d.d + d.f)]; };
    // eklemler (gövde kalçadan eğilir)
    const se = Math.sin(egil), ce = Math.cos(egil);
    const G = (px, yuk) => [px * ce + yuk * se, -kalca - yuk * ce + px * se];   // gövde uzayı: yuk = kalçadan yukarı
    const omuz = G(0, 56), basM = G(0, 60 + 25 * kf);
    const pant = k.alt, pantA = koyu(k.alt, 0.18), kolR = k.ust, kolA = koyu(k.ust, 0.18), elR = k.ten, ay = k.ayakkabi || '#3a3238';
    const bacak = (ak, renk, yan) => {
      const kx = on ? yan * 9 : yan * 3, hx = kx;
      let p;
      if (on && o.otur) p = [hx + yan * 5, -kalca + 6, ak[0], -ak[1] - 5];
      else if (on && o.yerde) { v.egri([hx, -kalca, yan * 40, -16, yan * 30, -4, -yan * 6, -5], renk, 17); v.elips(-yan * 10, -5, 9, 6, ay); return; }
      else { const d = ik(hx, -kalca, ak[0], -ak[1] - 5, 43, 43, on ? yan * -0.4 : -1); p = [hx, -kalca, d[0], d[1], d[2], d[3]]; }
      uzuv(p, renk, 17); const e = p.length; v.elips(p[e - 2] + (on ? 0 : 5), p[e - 1] + 1, on ? 9 : 12, 6.5, ay);
    };
    const kol = (h, renk, yan) => {
      const o0 = G(on ? yan * 21 : yan * 2, 51); let hx, hy;
      if (h) { hx = o0[0] + h[0]; hy = o0[1] - h[1]; }
      else if (yur) { const f = Math.sin(faz + (yan > 0 ? PI : 0)); hx = o0[0] + (on ? yan * 9 : f * 24 * kos); hy = o0[1] + 52 - Math.abs(f) * 8 * kos; }
      else { hx = o0[0] + (on ? yan * 10 : yan * 4) + Math.sin(T * 1.3 + x) * 0.8; hy = o0[1] + 57; }
      const d = ik(o0[0], o0[1], hx, hy, 31, 31, on ? yan * (hy < o0[1] ? -1 : 1) * -1 : (hy < o0[1] - 20 ? 1 : 1));
      const E2 = [d[0] + (d[2] - d[0]) * 0.72, d[1] + (d[3] - d[1]) * 0.72];
      uzuv([d[0], d[1], d[2], d[3]], elR, 10); uzuv([o0[0], o0[1], d[0], d[1], E2[0], E2[1]], renk, 14); v.daire(d[2], d[3], 7.5, elR);
      return [d[2], d[3]];
    };
    const sagH = o.sag, solH = o.sol; let eSag, eSol;
    if (o.arka) o.arka(c, j);
    sacArka(k, basM, kf, o, on, egil);
    if (!on) eSol = kol(solH, kolA, -1);
    bacak(ayA, on ? pant : pantA, -1); bacak(ayS, pant, 1);
    // gövde
    c.save(); c.translate(0, -kalca); c.rotate(egil); const gw = on ? 25 : 19, gb = k.gobek ? 5 : 0;
    c.fillStyle = kolR; c.beginPath(); c.moveTo(-gw + 5, -60); c.quadraticCurveTo(0, -65, gw - 5, -60); c.quadraticCurveTo(gw + 1, -57, gw, -46);
    c.quadraticCurveTo(gw - 1 + gb * 1.6, -18, gw - 4 + gb, 4); c.quadraticCurveTo(0, 9, -gw + 4 - (on ? gb : 0), 4); c.quadraticCurveTo(-gw + 1 - (on ? gb * 1.6 : 0), -18, -gw, -46); c.quadraticCurveTo(-gw - 1, -57, -gw + 5, -60); c.fill();
    if (k.etek) { c.fillStyle = k.alt; c.beginPath(); const e = o.otur || o.yerde ? 14 : 40; c.moveTo(-gw + 3, -4); c.lineTo(gw - 1, -4); c.lineTo(gw + 9 + (o.otur && !on ? 22 : 0), e); c.lineTo(-gw - 6, e); c.fill(); }
    if (k.onluk) { v.kutu(-gw + 5, -44, gw * 2 - 10, 62, k.onluk, 6); }
    v.kutu(-5, -68, 10, 12, koyu(k.ten, 0.12), 4); c.restore();
    c.save(); c.translate(basM[0], basM[1]); c.rotate(egil * 0.5 + (o.bas || 0)); c.scale(kf, kf); bas(k, o, on, x); if (o.kafaUstu) o.kafaUstu(c); c.restore();
    if (on) eSol = kol(solH, kolR, -1); eSag = kol(sagH, on ? kolR : koyu(k.ust, 0.06), 1);
    j.sag = eSag; j.sol = eSol; if (o.on) o.on(c, j);
    j.sagEl = dunya(eSag[0], eSag[1]); j.solEl = dunya(eSol[0], eSol[1]); j.bas = dunya(basM[0], basM[1]); j.omuz = dunya(omuz[0], omuz[1]); j.kalca = dunya(0, -kalca); j.agiz = dunya(basM[0] + (on ? 0 : 14 * kf), basM[1] + 11 * kf); j.r = 25 * kf * s;
    c.restore(); return j;
  };
  function sacArka(k, b, kf, o, on, egil) {
    c.save(); c.translate(b[0], b[1]); c.rotate(egil * 0.5 + (o.bas || 0)); c.scale(kf, kf); const s = k.sac, sal = Math.sin(T * 3 + b[1]) * 1.2;
    if (k.sacT === 'uzun') { c.fillStyle = s; c.beginPath(); c.roundRect(on ? -28 : -27, -14, on ? 56 : 34, 62, 13); c.fill(); }
    else if (k.sacT === 'omuz') { c.fillStyle = s; c.beginPath(); c.roundRect(on ? -29 : -28, -14, on ? 58 : 38, 42, 13); c.fill(); }
    else if (k.sacT === 'atkuyruk') { v.egri(on ? [6, -20, 34, -14 + sal, 32, 24 + sal] : [-20, -12, -42, -6 + sal, -36, 30 + sal], s, 13); }
    else if (k.sacT === 'ikikuyruk') { for (const y of on ? [-1, 1] : [-1]) { v.egri([y * 22, -8, y * 40, -2 + sal, y * 36, 20 + sal], s, 11); v.daire(y * 25, -7, 5, '#e2574c'); } }
    else if (k.sacT === 'topuz') v.daire(on ? 0 : -15, -28, 11, s);
    c.restore();
  }
  function bas(k, o, on, x) {
    const yuz = o.yuz || 'normal', d = on ? 0 : 7, s = k.sac;
    v.daire(0, 0, 25, k.ten); if (on) { v.daire(-25, 3, 5, k.ten); v.daire(25, 3, 5, k.ten); } else v.daire(-6, 4, 5, koyu(k.ten, 0.1));
    v.elips(d - 11, 9, 5, 3.4, 'rgba(230,110,90,0.25)'); v.elips(d + 11, 9, 5, 3.4, 'rgba(230,110,90,0.25)');
    // saç üstü
    c.fillStyle = s; c.beginPath();
    if (k.sacT === 'kel') { c.arc(0, 0, 26, PI * 0.82, PI * 1.12); c.fill(); if (on) { c.beginPath(); c.arc(0, 0, 26, -PI * 0.12, PI * 0.18); c.fill(); } }
    else if (k.sacT === 'kivircik') { for (let i = 0; i < 9; i++) { const a = PI + i / 8 * PI * (on ? 1 : 0.86); v.daire(Math.cos(a) * 22, Math.sin(a) * 21 - 2, 9.5, s); } }
    else { c.arc(0, -1, 26.5, on ? PI * 0.97 : PI * 0.78, on ? PI * 2.03 : PI * 1.9); if (k.sacT === 'kahkul') { c.quadraticCurveTo(d + 8, -4, d - 4, -9); c.quadraticCurveTo(d - 12, -5, -24, 0); } else if (k.sacT === 'kisa') c.quadraticCurveTo(d, -17, on ? -25 : -13, -4); else c.quadraticCurveTo(d + 6, -20, on ? -4 : -8, -12), c.quadraticCurveTo(-20, -8, -25, 6); c.fill(); }
    if (k.kasket && !o.kafaUstu) { c.fillStyle = k.kasket; c.beginPath(); c.ellipse(-1, -14, 27, 15, 0, PI, TAU); c.fill(); v.elips(on ? 0 : 14, -13, on ? 24 : 21, 4.5, koyu(k.kasket, 0.2)); }
    // gözler
    const kirp = ((T + (x % 7) * 0.6 + 7) % 3.7) < 0.12, g = '#26202a', gy = -1, ga = 8.5, kapali = yuz === 'uyu' || yuz === 'kahkaha' || (kirp && yuz !== 'sas');
    for (const y of [-1, 1]) {
      const gx = d + y * ga;
      if (kapali) { c.strokeStyle = g; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); if (yuz === 'kahkaha') c.arc(gx, gy + 2, 4, PI * 1.1, PI * 1.9); else c.arc(gx, gy - 2, 4, PI * 0.15, PI * 0.85); c.stroke(); }
      else if (yuz === 'sas' || yuz === 'kork') { v.daire(gx, gy, 5.6, '#fff'); v.daire(gx + (o.bakX || 0), gy + (o.bakY || 0), 2.7, g); }
      else v.elips(gx + (o.bakX || 0), gy + (o.bakY || 0), 2.7, 3.4, g);
      const ky = yuz === 'sas' || yuz === 'kork' ? -13 : yuz === 'ciddi' ? -7 : -9, eg = yuz === 'uzgun' || yuz === 'kork' ? -y * 2 : yuz === 'ciddi' ? y * 2 : 0;
      v.cizgi([gx - 4, ky - (y < 0 ? -eg : eg) * 0.7, gx + 4, ky + (y < 0 ? -eg : eg) * 0.7], k.sacT === 'kel' || k.sacT === 'topuz' ? '#b9b9b4' : koyu(s[0] === '#' ? s : '#333333', 0.1), 2.2);
      if (k.gozluk) { c.strokeStyle = '#3b3b45'; c.lineWidth = 1.8; c.beginPath(); c.arc(gx, gy, 7.2, 0, TAU); c.stroke(); }
    }
    v.elips(d + (on ? 0 : 5), 5, 2.6, 2, koyu(k.ten, 0.16));
    // ağız
    const ax = d + (on ? 0 : 2), ay = 12, ko = o.konus ? Math.abs(Math.sin(T * 13) * Math.sin(T * 5.3 + 1)) : 0; c.strokeStyle = '#7a3038'; c.lineWidth = 2.2; c.lineCap = 'round';
    if (k.biyik) v.elips(ax, 9.5, 9.5, 3.4, k.sacT === 'kel' ? '#dededa' : s);
    c.beginPath();
    if (ko > 0.12) v.elips(ax, ay + 2, 4.6, 1.5 + ko * 4.4, '#7a3038');
    else if (yuz === 'kahkaha') { c.fillStyle = '#7a3038'; c.arc(ax, ay - 1, 7.5, 0, PI); c.fill(); v.elips(ax, ay + 4.4, 4, 2, '#d8636b'); }
    else if (yuz === 'sas') v.elips(ax, ay + 2.5, 3.6, 4.6, '#7a3038');
    else if (yuz === 'gul') { c.arc(ax, ay - 4, 7, PI * 0.18, PI * 0.82); c.stroke(); }
    else if (yuz === 'uzgun' || yuz === 'kork') { c.arc(ax, ay + 7, 5.5, PI * 1.2, PI * 1.8); c.stroke(); }
    else if (yuz === 'uyu') v.elips(ax, ay + 2, 2.4, 1.8 + Math.sin(T * 1.8) * 0.8, '#7a3038');
    else { c.moveTo(ax - 4, ay + 1); c.quadraticCurveTo(ax, ay + (yuz === 'ciddi' ? 1 : 3), ax + 4, ay + 1); c.stroke(); }
  }

  /* ---------- HAYVANLAR ---------- */
  /* kedi(x, y, o): o.hal 'otur' 'yuru' 'uyu' 'yat'   o.yon  o.b  o.renk  o.yuru evre   (Pamuk beyazdır) */
  v.kedi = (x, y, o) => {
    o = o || {}; const r = o.renk || '#f4efe8', k = koyu(r, 0.12), g = '#2d2a30', kuy = Math.sin(T * 2.4) * 0.35;
    v.grup(x, y, { bx: (o.yon || 1) * (o.b || 1), by: o.b || 1 }, () => {
      const yuz = (hx, hy, kap) => {
        v.sekil([hx - 14, hy - 5, hx - 13, hy - 22, hx - 3, hy - 13], r); v.sekil([hx + 14, hy - 5, hx + 13, hy - 22, hx + 3, hy - 13], r); v.sekil([hx - 11, hy - 10, hx - 11, hy - 18, hx - 6, hy - 13], '#eab0a6'); v.sekil([hx + 11, hy - 10, hx + 11, hy - 18, hx + 6, hy - 13], '#eab0a6');
        v.elips(hx, hy, 16, 14, r);
        for (const q of [-1, 1]) { if (kap) v.cizgi([hx + q * 6 - 3, hy, hx + q * 6, hy + 1.6, hx + q * 6 + 3, hy], g, 1.8); else { v.elips(hx + q * 6, hy - 1, 3.4, 4, '#9fc25a'); v.elips(hx + q * 6 + (o.bakX || 0), hy - 1 + (o.bakY || 0), 1.5, 3.4, g); } v.cizgi([hx + q * 9, hy + 5, hx + q * 20, hy + 4], '#b9b3ab', 1); v.cizgi([hx + q * 9, hy + 7, hx + q * 19, hy + 9], '#b9b3ab', 1); }
        v.sekil([hx - 2.4, hy + 4, hx + 2.4, hy + 4, hx, hy + 6.6], '#d98080'); if (o.miyav) v.elips(hx, hy + 9, 3, 3.4, '#a24850');
      };
      if (o.hal === 'uyu' || o.hal === 'yat') {
        const n = 1 + Math.sin(T * 2) * 0.03; v.elips(0, -15 * n, 33, 16 * n, r); v.egri([28, -10, 44, -3, 24, -3, 4, -3], k, 8); yuz(-22, -15, o.hal === 'uyu');
      } else if (o.hal === 'yuru') {
        const f = o.yuru || 0; for (const [bx, p, rr] of [[-20, 0, k], [16, PI, k], [-14, PI, r], [22, 0, r]]) v.cizgi([bx, -20, bx + Math.sin(f + p) * 8, -2 - Math.max(0, Math.cos(f + p)) * 5], rr, 7.5);
        v.elips(0, -27, 31, 13, r); v.egri([-28, -30, -46, -38, -44, -58 + kuy * 14], r, 7); yuz(34, -40, false);
      } else {
        v.egri([14, -5, 36, -4, 38, -24 + kuy * 10], k, 7); v.elips(0, -18, 19, 20, r); v.elips(-7, -3, 7, 4.5, r); v.elips(7, -3, 7, 4.5, r); v.cizgi([-5, -20, -6, -4], k, 1.5); v.cizgi([5, -20, 6, -4], k, 1.5); yuz(o.basX || 0, -45 + (o.basY || 0), false);
      }
    });
  };
  /* kopek(x, y, o): o.hal 'otur' 'yuru' 'uyu'   o.yon  o.b  o.renk  o.yuru evre  o.dil */
  v.kopek = (x, y, o) => {
    o = o || {}; const r = o.renk || '#c98f55', k = koyu(r, 0.2), g = '#2a2226', ku = Math.sin(T * 11) * 7;
    v.grup(x, y, { bx: (o.yon || 1) * (o.b || 1), by: o.b || 1 }, () => {
      const yuz = (hx, hy, kap) => {
        v.elips(hx, hy, 17, 16, r); v.elips(hx + 14, hy + 5, 12, 8.5, koyu(r, -0.45)); v.elips(hx + 24, hy + 1, 4, 3.4, g); v.elips(hx - 10, hy + 1, 6.5, 14, k, 0.25);
        if (kap) v.cizgi([hx + 2, hy - 2, hx + 6, hy, hx + 10, hy - 2], g, 2); else v.daire(hx + 6, hy - 3, 2.8, g); if (o.dil) v.elips(hx + 18, hy + 14, 3.6, 6, '#e0727c');
      };
      if (o.hal === 'uyu') { const n = 1 + Math.sin(T * 1.7) * 0.03; v.elips(0, -17 * n, 38, 18 * n, r); v.cizgi([10, -4, 34, -4], k, 9); yuz(32, -14, true); }
      else if (o.hal === 'otur') { v.egri([-22, -8, -38, -12, -40, -26 + ku * 0.6], r, 7); v.elips(-8, -20, 20, 21, r); v.cizgi([8, -26, 11, -3], r, 9); v.cizgi([2, -24, 3, -3], k, 9); yuz(12, -52, false); }
      else { const f = o.yuru || 0; for (const [bx, p, rr] of [[-22, 0, k], [18, PI, k], [-17, PI, r], [23, 0, r]]) v.cizgi([bx, -24, bx + Math.sin(f + p) * 11, -3 - Math.max(0, Math.cos(f + p)) * 7], rr, 8.5); v.elips(0, -33, 34, 15, r); v.egri([-30, -38, -44, -46, -46 + ku * 0.4, -60], r, 7); yuz(37, -50, false); }
    });
  };
  v.kus = (x, y, o) => {                                               // uçan (o.uc) ya da duran küçük kuş
    o = o || {}; const r = o.renk || '#8a6a4a', f = Math.sin(T * (o.hiz || 14) + x) * 11;
    v.grup(x, y, { bx: (o.yon || 1) * (o.b || 1), by: o.b || 1 }, () => { v.sekil([-9, -8, -24, -5, -10, -2], koyu(r, 0.2)); v.elips(0, -8, 12, 8, r); v.daire(10, -14, 6.5, r); v.sekil([15, -16, 23, -13, 15, -11], '#e8a33a'); v.daire(12, -15, 1.5, '#1d1a1d'); if (o.uc) v.sekil([-6, -10, 5, -10, -3, -12 - f - 8], koyu(r, 0.15)); else { v.elips(-2, -8, 8, 5, koyu(r, 0.15)); v.cizgi([-1, -1, -1, 4], '#c98a3a', 1.6); v.cizgi([4, -1, 4, 4], '#c98a3a', 1.6); } });
  };
  v.marti = (x, y, b, faz) => { const f = Math.sin(T * 5 + (faz || 0)) * 7; v.egri([x - 20 * b, y - (2 + f) * b, x - 8 * b, y - (6 + f * 0.5) * b, x, y], '#fff', 3.4 * b); v.egri([x + 20 * b, y - (2 + f) * b, x + 8 * b, y - (6 + f * 0.5) * b, x, y], '#fff', 3.4 * b); };
  v.balik = (x, y, o) => { o = o || {}; const r = o.renk || '#f08a3c', f = Math.sin(T * 8 + x * 0.1) * 5; v.grup(x, y, { bx: (o.yon || 1) * (o.b || 1), by: o.b || 1, aci: o.aci }, () => { v.sekil([-13, 0, -27, -9 + f, -27, 9 + f], koyu(r, 0.12)); v.elips(0, 0, 17, 10, r); v.sekil([-3, -8, 6, -8, -1, -16], koyu(r, 0.12)); v.daire(9, -2, 3, '#fff'); v.daire(10, -2, 1.6, '#1a1a1a'); }); };
  v.kelebek = (x, y, b, renk) => { const f = Math.abs(Math.sin(T * 9)) * 0.8 + 0.2; v.grup(x, y, { b: b }, () => { for (const q of [-1, 1]) { v.elips(q * 9 * f, -5, 9 * f, 8, renk || '#f3c62f'); v.elips(q * 7 * f, 6, 6.5 * f, 6, koyu(renk || '#f3c62f', 0.12)); } v.elips(0, 0, 2, 9, '#3a2f2a'); }); };

  /* ---------- MEKÂNLAR (tam kare arka plan) ---------- */
  v.gok = (ust, alt, y) => { c.fillStyle = v.gecis(0, y || 230, ust || '#6fb4e8', alt || '#d9effa'); c.fillRect(-60, -60, GW + 120, GH + 120); };
  v.bulut = (x, y, b, renk) => { c.fillStyle = renk || 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(x, y, 34 * b, 14 * b, 0, 0, TAU); c.ellipse(x - 16 * b, y - 8 * b, 17 * b, 14 * b, 0, 0, TAU); c.ellipse(x + 10 * b, y - 12 * b, 21 * b, 18 * b, 0, 0, TAU); c.fill(); };
  v.tepe = (y, yuk, renk, tohum) => { c.fillStyle = renk; c.beginPath(); c.moveTo(-60, GH + 60); for (let x = -60; x <= GW + 60; x += 20) c.lineTo(x, y - yuk * (0.5 + 0.5 * Math.sin(x * 0.009 + tohum * 2.1) * Math.cos(x * 0.0037 + tohum))); c.lineTo(GW + 60, GH + 60); c.fill(); };
  v.dag = (x, y, w, h, renk, kar) => { v.sekil([x - w / 2, y, x - w * 0.08, y - h, x + w * 0.06, y - h * 0.93, x + w / 2, y], renk); if (kar) v.sekil([x - w * 0.08, y - h, x + w * 0.06, y - h * 0.93, x + w * 0.16, y - h * 0.7, x + w * 0.06, y - h * 0.76, x - w * 0.03, y - h * 0.66, x - w * 0.1, y - h * 0.76, x - w * 0.18, y - h * 0.74], '#f4f8fc'); };
  v.agac = (x, y, b, renk) => { const r = renk || '#4d9150', s = Math.sin(T * 1.1 + x) * 1.6; v.golge(x, y, 34 * b); v.sekil([x - 8 * b, y, x - 5 * b, y - 62 * b, x + 5 * b, y - 62 * b, x + 8 * b, y], '#7d5a3c'); v.daire(x - 24 * b + s, y - 78 * b, 27 * b, koyu(r, 0.12)); v.daire(x + 24 * b + s, y - 80 * b, 26 * b, koyu(r, 0.08)); v.daire(x + s, y - 104 * b, 34 * b, r); v.daire(x - 9 * b + s, y - 112 * b, 16 * b, koyu(r, -0.14)); };
  v.cam = (x, y, b, renk) => { const r = renk || '#2f6a4d'; v.kutu(x - 5 * b, y - 18 * b, 10 * b, 18 * b, '#6b4a32'); for (let i = 0; i < 3; i++) v.sekil([x - (40 - i * 9) * b, y - (14 + i * 32) * b, x, y - (72 + i * 30) * b, x + (40 - i * 9) * b, y - (14 + i * 32) * b], koyu(r[0] === '#' ? r : '#2f6a4d', 0.1 - i * 0.08)); };
  v.cimen = (y, r1, r2) => { c.fillStyle = v.gecis(y, GH, r1 || '#8cc265', r2 || '#5c9a45'); c.fillRect(-60, y, GW + 120, GH - y + 60); for (let i = 0; i < 46; i++) { const x = v.rs(i) * 700 - 30, q = y + 8 + v.rs(i + 60) * (GH - y); v.cizgi([x, q, x + 3, q - 5 - (q - y) * 0.05], 'rgba(40,90,40,0.25)', 1.6); } };
  v.cicek = (x, y, b, renk) => { const s = Math.sin(T * 1.6 + x) * 1.5; v.cizgi([x, y, x + s, y - 20 * b], '#4b8a45', 2 * b); for (let i = 0; i < 5; i++) v.daire(x + s + Math.cos(i * 1.257) * 5 * b, y - 22 * b + Math.sin(i * 1.257) * 5 * b, 4 * b, renk || '#e0506e'); v.daire(x + s, y - 22 * b, 3.4 * b, '#f7d154'); };
  v.bahce = () => { v.gok(); v.bulut(120 + T * 2, 60, 1); v.bulut(470 + T * 1.4, 88, 0.8); v.tepe(232, 46, '#a4cf8c', 1); v.agac(70, 244, 1.05); v.agac(588, 240, 0.9, '#5a9d4a'); v.cimen(226); };
  v.gece = (y, yer) => { v.gok('#0b1230', '#2a3560', y || 240); for (let i = 0; i < 70; i++) { const p = 0.45 + 0.45 * Math.sin(T * (1 + v.rs(i + 9)) + i); v.daire(v.rs(i) * 660 - 10, v.rs(i + 200) * ((y || 240) - 20), 0.8 + v.rs(i + 400) * 1.1, 'rgba(255,255,240,' + (0.35 + p * 0.5) + ')'); } if (yer !== null) { c.fillStyle = v.gecis(y || 240, GH, yer || '#26334a', '#121a2b'); c.fillRect(-60, y || 240, GW + 120, 260); } };
  v.deniz = (y, r1, r2) => { c.fillStyle = v.gecis(y, GH, r1 || '#4aa3cf', r2 || '#1f6f9e'); c.fillRect(-60, y, GW + 120, GH - y + 60); for (let i = 0; i < 26; i++) { const q = y + 5 + Math.pow(v.rs(i), 1.5) * (GH - y), x = ((v.rs(i + 50) * 760 + T * (6 + v.rs(i + 9) * 10)) % 760) - 60, w = 14 + (q - y) * 0.35; v.cizgi([x, q, x + w * 0.5, q - 2, x + w, q], 'rgba(255,255,255,0.35)', 1.4 + (q - y) * 0.008); } };
  v.sahil = () => { v.gok('#58b0ea', '#dff3fb', 190); v.bulut(500 + T * 1.5, 60, 1.1); v.deniz(170); const d = Math.sin(T * 1.1) * 9; c.fillStyle = '#f2dcae'; c.fillRect(-60, 262, GW + 120, 160); c.fillStyle = '#f2dcae'; c.beginPath(); c.moveTo(-60, 290); for (let x = -60; x <= 700; x += 20) c.lineTo(x, 250 + d + Math.sin(x * 0.02) * 6); c.lineTo(700, 290); c.fill(); v.egri(Array.from({ length: 78 }, (_, i) => i % 2 ? 250 + d + Math.sin((i - 1) * 10 * 0.02 - 1.2) * 6 : i * 10 - 60), 'rgba(255,255,255,0.85)', 6); };
  /* oda(o): o.duvar o.zemin o.pencere (x ya da false) o.gece */
  v.oda = (o) => {
    o = o || {}; const d = o.duvar || '#e9dcc5', z = o.zemin || '#b98a5e', y = o.y || 262; c.fillStyle = v.gecis(0, y, koyu(d, -0.15), d); c.fillRect(-60, -60, GW + 120, y + 60); c.fillStyle = v.gecis(y, GH, z, koyu(z, 0.18)); c.fillRect(-60, y, GW + 120, GH - y + 60);
    for (let i = -3; i < 14; i++) v.cizgi([320 + (i * 60 - 300) * 0.9, y, 320 + (i * 60 - 300) * 1.6, GH + 40], 'rgba(60,30,10,0.12)', 1.6); v.kutu(-60, y - 9, GW + 120, 9, koyu(d, -0.5));
    if (o.pencere !== false) { const x = o.pencere || 440; v.kutu(x - 6, 44, 132, 124, '#fbfbf8', 4); c.fillStyle = o.gece ? v.gecis(50, 160, '#101a3c', '#2b3a68') : v.gecis(50, 160, '#8fc9ee', '#dff1fa'); c.fillRect(x, 50, 120, 112); if (!o.gece) { v.bulut(x + 70, 92, 0.6); } else { v.daire(x + 84, 80, 9, '#f3ecc9'); } v.kutu(x + 57, 50, 6, 112, '#fbfbf8'); v.kutu(x, 102, 120, 5, '#fbfbf8'); v.kutu(x - 34, 36, 26, 150, o.perde || '#d98f6b', 5); v.kutu(x + 128, 36, 26, 150, o.perde || '#d98f6b', 5); }
  };
  v.mutfak = () => { v.oda({ duvar: '#dfeae4', zemin: '#cfc3b2', pencere: 420, perde: '#f2c14e' }); v.kutu(-60, 176, 420, 12, '#8c6a4a', 2); v.kutu(-60, 188, 420, 82, '#f3f0ea'); for (let i = 0; i < 4; i++) { v.kutu(-20 + i * 96, 196, 86, 66, '#e4dfd5', 4); v.kutu(16 + i * 96, 203, 16, 4, '#a8a297', 2); } v.kutu(20, 44, 260, 62, '#f3f0ea', 4); for (let i = 0; i < 3; i++) v.kutu(26 + i * 85, 50, 78, 50, '#e4dfd5', 3); };
  v.sinif = () => { v.oda({ duvar: '#dfe6d2', zemin: '#b7a184', pencere: false }); v.kutu(120, 40, 400, 140, '#8a6a48', 5); v.kutu(130, 50, 380, 120, '#2f5a4a', 2); v.kutu(290, 182, 60, 6, '#f2f2ea', 2); };
  v.kar = (n, hiz) => { for (let i = 0; i < (n || 60); i++) { const h = (hiz || 40) * (0.6 + v.rs(i) * 0.8), y = (v.rs(i + 100) * 400 + T * h) % 400 - 20, x = (v.rs(i + 300) * 700 + Math.sin(T + i) * 14) % 700 - 30; v.daire(x, y, 1.4 + v.rs(i + 500) * 2.2, 'rgba(255,255,255,0.92)'); } };
  v.yagmur = (n) => { for (let i = 0; i < (n || 70); i++) { const y = (v.rs(i) * 420 + T * (520 + v.rs(i + 9) * 160)) % 420 - 30, x = v.rs(i + 99) * 700 - 20; v.cizgi([x, y, x - 3, y + 15], 'rgba(200,220,240,0.55)', 1.6); } };

  /* ---------- EŞYALAR (x,y: yere değdiği orta nokta) ---------- */
  v.masa = (x, y, w, h, renk) => { const r = renk || '#a8764a'; v.golge(x, y, w * 0.55); v.kutu(x - w / 2 + 8, y - h, 9, h, koyu(r, 0.22)); v.kutu(x + w / 2 - 17, y - h, 9, h, koyu(r, 0.22)); v.kutu(x - w / 2, y - h - 6, w, 13, r, 4); };
  v.sandalye = (x, y, yon, renk) => { const r = renk || '#8a5f3c', q = yon || 1; v.cizgi([x - q * 17, y - 100, x - q * 17, y], r, 6); v.cizgi([x + q * 17, y - 44, x + q * 17, y], r, 6); v.kutu(x - 21, y - 49, 42, 9, koyu(r, -0.12), 3); v.cizgi([x - q * 17, y - 96, x - q * 17, y - 62], koyu(r, -0.12), 11); };
  v.koltuk = (x, y, w, renk) => { const r = renk || '#6d8fa8'; v.golge(x, y, w * 0.56); v.kutu(x - w / 2, y - 104, w, 76, koyu(r, 0.08), 16); v.kutu(x - w / 2 + 12, y - 52, w - 24, 36, koyu(r, -0.12), 9); v.kutu(x - w / 2 - 10, y - 74, 28, 66, r, 12); v.kutu(x + w / 2 - 18, y - 74, 28, 66, r, 12); v.kutu(x - w / 2 + 6, y - 9, 8, 9, '#5a4030'); v.kutu(x + w / 2 - 14, y - 9, 8, 9, '#5a4030'); };
  v.top = (x, y, r, renk, aci) => v.grup(x, y, { aci: aci || 0 }, () => { v.daire(0, 0, r, renk || '#f5f5f2'); for (let i = 0; i < 5; i++) v.daire(Math.cos(i * 1.257) * r * 0.72, Math.sin(i * 1.257) * r * 0.72, r * 0.2, '#33363d'); v.daire(0, 0, r * 0.28, '#33363d'); });
  v.balon = (x, y, b, renk, ipX, ipY) => { if (ipX !== undefined) v.egri([x, y + 24 * b, (x + ipX) / 2 + 6, (y + ipY) / 2 + 10, ipX, ipY], 'rgba(90,90,90,0.7)', 1.4); v.elips(x, y, 19 * b, 23 * b, renk || '#e2574c'); v.sekil([x - 4 * b, y + 27 * b, x, y + 21 * b, x + 4 * b, y + 27 * b], koyu(renk || '#e2574c', 0.15)); v.elips(x - 7 * b, y - 9 * b, 4 * b, 6 * b, 'rgba(255,255,255,0.45)', 0.4); };
  v.cadir = (x, y, b, renk) => { const r = renk || '#e08a3c'; v.golge(x, y, 100 * b); v.sekil([x - 100 * b, y, x, y - 118 * b, x + 100 * b, y], r); v.sekil([x, y - 118 * b, x + 100 * b, y, x + 28 * b, y], koyu(r, 0.15)); v.sekil([x - 26 * b, y, x, y - 92 * b, x + 26 * b, y], '#3a2c22'); };
  v.ates = (x, y, b) => { v.isik(x, y - 18 * b, 150 * b, '255,150,60', 0.42 + Math.sin(T * 9) * 0.05); v.cizgi([x - 26 * b, y, x + 24 * b, y - 9 * b], '#5d4030', 9 * b); v.cizgi([x + 26 * b, y, x - 24 * b, y - 9 * b], '#6d4c38', 9 * b); const al = (g, h, r) => { const s = Math.sin(T * 7 + g) * 5 * b; v.egri([x - g * b, y - 5 * b, x - g * b, y - h * 0.5 * b, x + s, y - h * b, x + g * b, y - h * 0.5 * b, x + g * b, y - 5 * b], r, 0, true); }; al(19, 62 + Math.sin(T * 11) * 8, '#ef7a2a'); al(12, 42 + Math.sin(T * 13 + 1) * 7, '#f9b233'); al(6, 24, '#fdeca0'); for (let i = 0; i < 7; i++) { const p = (T * 0.55 + v.rs(i)) % 1; v.daire(x + (v.rs(i + 9) - 0.5) * 50 * b + Math.sin(T * 3 + i) * 6, y - 40 * b - p * 95 * b, 1.7 * (1 - p), 'rgba(255,180,80,' + (1 - p) + ')'); } };
  v.kitap = (x, y, b, renk) => v.grup(x, y, { b: b || 1 }, () => { v.sekil([0, 0, -26, -6, -26, 12, 0, 18], renk || '#b8483f'); v.sekil([0, 0, 26, -6, 26, 12, 0, 18], koyu(renk || '#b8483f', 0.1)); v.sekil([0, -3, -23, -8, -23, 8, 0, 14], '#fbf6e8'); v.sekil([0, -3, 23, -8, 23, 8, 0, 14], '#f1ead8'); });
  v.pasta = (x, y, b, mum, yanik) => { v.elips(x, y, 58 * b, 9 * b, '#e8e8ea'); v.kutu(x - 46 * b, y - 42 * b, 92 * b, 42 * b, '#f6d9c4', 7 * b); v.kutu(x - 46 * b, y - 44 * b, 92 * b, 16 * b, '#fffaf2', 7 * b); for (let i = 0; i < 6; i++) v.elips(x + (-38 + i * 15) * b, y - 28 * b, 6 * b, (6 + v.rs(i) * 5) * b, '#fffaf2'); for (let i = 0; i < (mum || 0); i++) { const mx = x + (i - (mum - 1) / 2) * (72 / Math.max(1, mum - 1 || 1)) * b; v.kutu(mx - 2 * b, y - 63 * b, 4 * b, 20 * b, ['#e2574c', '#4a9fd0', '#f2b632'][i % 3]); if (yanik > 0) { v.isik(mx, y - 69 * b, 26 * b, '255,190,80', 0.45 * yanik); v.elips(mx + Math.sin(T * 9 + i) * b, y - 69 * b, 3 * b * yanik, 6 * b * yanik, '#ffc83d'); } } };
  v.duman = (x, y, b, basla, renk) => { const g = T - basla; if (g < 0 || g > 2.4) return; for (let i = 0; i < 7; i++) v.daire(x + (v.rs(i) - 0.5) * 70 * b * Math.min(1, g * 1.4), y - g * 22 * v.rs(i + 5) * b, (10 + v.rs(i + 9) * 14) * b * Math.min(1, g * 2 + 0.2), 'rgba(' + (renk || '255,255,255') + ',' + Math.max(0, 0.75 - g * 0.32) + ')'); };
  v.konfeti = (basla, x, y) => { const g = T - basla; if (g < 0 || g > 5) return; for (let i = 0; i < 40; i++) { const a = v.rs(i) * TAU, h = 90 + v.rs(i + 50) * 170; v.grup((x || 320) + Math.cos(a) * h * Math.min(1, g * 1.3), (y || 140) + Math.sin(a) * h * 0.5 * Math.min(1, g * 1.3) + g * g * 34, { aci: g * 5 + i }, () => v.kutu(-4, -2, 8, 5, ['#e2574c', '#4a9fd0', '#f2b632', '#5fae5b', '#b06ac0'][i % 5])); } };

  /* ---------- SESLER ---------- (ses.js'in üreticileriyle; oyunun ses ayarına uyar) */
  const PERDE = { defne: 560, ben: 400, berke: 360, kerem: 380, ela: 460, abla: 430, anne: 350, baba: 165, dede: 145, anneanne: 310, hoca: 190, komsu: 180 };
  const sh = () => (O.Ses && O.Ses.ham) || null;
  const SES = {
    konus(kim, sn) { const f = PERDE[kim] || 260, n = Math.max(1, Math.round((sn || 0.8) * 7)); for (let i = 0; i < n; i++) sh().ton({ frek: f * (0.86 + v.rs(i * 3.1 + f) * 0.34), frek2: f * (0.8 + v.rs(i * 5.7 + f) * 0.3), sure: 0.07, atak: 0.012, ses: 0.05, gecikme: i * 0.14, tip: 'triangle', filtre: { tip: 'lowpass', frek: 1500 } }); },
    gul(kim) { const f = (PERDE[kim] || 300) * 1.15; for (let i = 0; i < 6; i++) sh().ton({ frek: f * (1.1 - i * 0.05), frek2: f * 0.8, sure: 0.08, atak: 0.01, ses: 0.055, gecikme: i * 0.13, tip: 'triangle', filtre: { tip: 'lowpass', frek: 1700 } }); },
    bagir(kim) { const f = (PERDE[kim] || 300) * 1.3; sh().ton({ frek: f, frek2: f * 1.4, sure: 0.4, atak: 0.03, ses: 0.09, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 1500 } }); },
    pop() { sh().gurultu({ sure: 0.07, atak: 0.001, ses: 0.28, filtre: { tip: 'bandpass', frek: 1300, Q: 0.6 } }); },
    carp() { sh().ton({ frek: 130, frek2: 55, sure: 0.16, atak: 0.002, ses: 0.24 }); sh().gurultu({ sure: 0.09, atak: 0.001, ses: 0.12, filtre: { tip: 'lowpass', frek: 900 } }); },
    adim() { sh().gurultu({ sure: 0.05, atak: 0.002, ses: 0.07, filtre: { tip: 'lowpass', frek: 600 } }); },
    su() { sh().gurultu({ sure: 0.5, atak: 0.01, ses: 0.2, filtre: { tip: 'bandpass', frek: 1500, frek2: 500, Q: 0.7 } }); },
    hisirti() { sh().gurultu({ sure: 0.3, atak: 0.04, ses: 0.09, filtre: { tip: 'highpass', frek: 2600 } }); },
    ruzgar() { sh().gurultu({ sure: 0.8, atak: 0.3, ses: 0.12, filtre: { tip: 'bandpass', frek: 500, frek2: 900, Q: 1 } }); },
    miyav() { sh().ton({ frek: 620, frek2: 420, kayma: 0.4, sure: 0.4, atak: 0.06, ses: 0.09, tip: 'sawtooth', filtre: { tip: 'bandpass', frek: 1200, Q: 1.4 } }); },
    hav() { for (const g of [0, 0.22]) sh().ton({ frek: 330, frek2: 150, sure: 0.1, atak: 0.005, ses: 0.14, gecikme: g, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 1300 } }); },
    cik() { for (let i = 0; i < 3; i++) sh().ton({ frek: 2900 + v.rs(i + T) * 500, frek2: 2300, sure: 0.06, atak: 0.005, ses: 0.035, gecikme: i * 0.11 }); },
    marti() { for (let i = 0; i < 3; i++) sh().ton({ frek: 1250, frek2: 860, sure: 0.17, atak: 0.02, ses: 0.035, gecikme: i * 0.24, tip: 'triangle' }); },
    zil() { for (let i = 0; i < 8; i++) sh().ton({ frek: i % 2 ? 1650 : 1980, sure: 0.05, atak: 0.002, ses: 0.05, gecikme: i * 0.07, tip: 'square', filtre: { tip: 'lowpass', frek: 3500 } }); },
    can() { sh().nota(84, { ses: 0.1, sure: 0.6 }); },
    alkis(sn) { const n = Math.round((sn || 1.5) * 18); for (let i = 0; i < n; i++) sh().gurultu({ sure: 0.035, atak: 0.001, ses: 0.035 + v.rs(i) * 0.03, gecikme: i / 18 + v.rs(i + 7) * 0.05, filtre: { tip: 'bandpass', frek: 1100 + v.rs(i + 3) * 1200, Q: 0.9 } }); },
    nota(m, sn) { sh().nota(m, { ses: 0.1, sure: sn || 0.4 }); },
    islik() { sh().ton({ frek: 1300, frek2: 1900, sure: 0.3, atak: 0.04, ses: 0.05 }); sh().ton({ frek: 1900, frek2: 1200, sure: 0.35, atak: 0.04, ses: 0.05, gecikme: 0.4 }); },
    vinn() { sh().ton({ frek: 90, frek2: 150, sure: 1, atak: 0.2, ses: 0.07, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 420 } }); },
    gicir() { sh().ton({ frek: 420, frek2: 300, sure: 0.35, atak: 0.08, ses: 0.035, tip: 'sawtooth', filtre: { tip: 'bandpass', frek: 1500, Q: 3 } }); },
    fisek() { sh().ton({ frek: 400, frek2: 1300, sure: 0.5, atak: 0.05, ses: 0.03 }); sh().gurultu({ sure: 0.5, atak: 0.002, ses: 0.16, gecikme: 0.6, filtre: { tip: 'lowpass', frek: 1500, frek2: 250 } }); },
  };
  v.SES = SES;
  /* Ortam sesi: [kaç saniyede bir, ne çalınır] */
  const ORTAM = {
    oda: null,
    deniz: [1.9, () => sh().gurultu({ sure: 1.7, atak: 0.8, ses: 0.07, filtre: { tip: 'lowpass', frek: 700, frek2: 400 } })],
    bahce: [2.3, () => SES.cik()],
    gece: [0.9, () => { for (let i = 0; i < 3; i++) sh().ton({ frek: 4200, sure: 0.03, atak: 0.004, ses: 0.012, gecikme: i * 0.06 }); }],
    ruzgar: [1.7, () => sh().gurultu({ sure: 1.5, atak: 0.7, ses: 0.05, filtre: { tip: 'bandpass', frek: 420, Q: 0.8 } })],
    ates: [0.33, () => sh().gurultu({ sure: 0.03, atak: 0.001, ses: 0.05 + Math.random() * 0.05, gecikme: Math.random() * 0.2, filtre: { tip: 'highpass', frek: 1500 } })],
    kalabalik: [0.42, () => sh().ton({ frek: 170 + Math.random() * 260, frek2: 170 + Math.random() * 220, sure: 0.12, atak: 0.03, ses: 0.016, gecikme: Math.random() * 0.3, tip: 'triangle', filtre: { tip: 'lowpass', frek: 1000 } })],
    yagmur: [0.7, () => sh().gurultu({ sure: 0.9, atak: 0.3, ses: 0.05, filtre: { tip: 'highpass', frek: 1800 } })],
    motor: [0.8, () => sh().ton({ frek: 72, sure: 0.9, atak: 0.2, ses: 0.05, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 260 } })],
    tren: [0.86, () => { for (const g of [0, 0.13]) sh().gurultu({ sure: 0.06, atak: 0.002, ses: 0.08, gecikme: g, filtre: { tip: 'lowpass', frek: 700 } }); }],
    su: [0.8, () => sh().gurultu({ sure: 0.9, atak: 0.3, ses: 0.06, filtre: { tip: 'bandpass', frek: 900, Q: 0.6 } })],
  };

  /* ---------- DIŞARIYA AÇILAN ---------- */
  const V = O.Video = {
    film(ad, o) { FILM[ad] = o; },
    var: (ad) => !!FILM[ad],
    al: (ad) => FILM[ad] || null,
    adlar: () => Object.keys(FILM),
    /* t anındaki kareyi çizer */
    ciz(ad, ctx, t, sade) {
      const f = FILM[ad]; if (!f) return false;
      c = v.c = ctx; T = v.t = sinir(t, 0, f.sn); altSira = [];
      const W = ctx.canvas.width, H = ctx.canvas.height, z = W / GW, g = sade ? 0 : (f.salla === undefined ? 1 : f.salla);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, W, H); ctx.scale(z, z);
      v._taban = ctx.getTransform().inverse();   // eklem yerleri tasarım biriminde dönsün
      const sx = (Math.sin(T * 1.7) * 2.2 + Math.sin(T * 4.3 + 1) * 0.9) * g, sy = (Math.sin(T * 2.1 + 2) * 1.9 + Math.sin(T * 5.1) * 0.7) * g, sa = Math.sin(T * 1.3) * 0.0045 * g;
      ctx.translate(GW / 2 + sx, GH / 2 + sy); ctx.rotate(sa); ctx.scale(1 + 0.022 * g, 1 + 0.022 * g); ctx.translate(-GW / 2, -GH / 2);
      const der = ctx.getTransform(); v._taban = der.inverse();
      try { f.ciz(v, T); } finally { ctx.setTransform(z, 0, 0, z, 0, 0); ctx.globalAlpha = 1; }
      const k = ctx.createRadialGradient(GW / 2, GH / 2, 190, GW / 2, GH / 2, 400); k.addColorStop(0, 'rgba(0,0,0,0)'); k.addColorStop(1, 'rgba(0,0,0,0.26)'); ctx.fillStyle = k; ctx.fillRect(0, 0, GW, GH);
      altyaziCiz(); ctx.restore(); return true;
    },
    /* a..b saniyeleri arasına düşen sesleri çalar */
    sesler(ad, a, b) {
      const f = FILM[ad]; if (!f || !sh()) return;
      for (const s of f.ses || []) if (s[0] >= a && s[0] < b && SES[s[1]]) SES[s[1]](s[2], s[3]);
      const o = ORTAM[f.ortam]; if (o && Math.floor(a / o[0]) !== Math.floor(b / o[0])) o[1]();
    },
    SES_ADLARI: Object.keys(SES), ORTAM_ADLARI: Object.keys(ORTAM),
  };
}());
