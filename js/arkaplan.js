/* Masaüstü Kaosu – duvar kâğıdı. Ana tema: üst üste binen mavi kâğıt yaprakları (kendi çizimimiz).
   Mağaza temaları (gunduz: false) yıldızlı tepeler olarak çizilir.
   Bir kez çizilir, pencere boyutu değişince yeniden çizilir. */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const Y = O.Y;

  const AP = O.Arkaplan = { tuval: null, dpr: 1 };

  /* Kâğıt yaprakları: üst üste binen, kenarı ışık alan kâğıt katmanları sağa doğru açılır.
     Sol taraf bilerek sakin ve orta koyulukta: simgelerin beyaz yazıları orada okunur. */
  function kagitlar(c, W, H, R) {
    const U = Math.max(W, H);
    const isik = c.createRadialGradient(W * 0.62, H * 0.3, 0, W * 0.62, H * 0.3, U * 0.55);
    isik.addColorStop(0, R.isik); isik.addColorStop(1, R.isikSon);
    c.fillStyle = isik; c.fillRect(0, 0, W, H);
    const n = R.yaprak.length;
    R.yaprak.forEach(([ustRenk, altRenk], k) => {
      const t = k / (n - 1);
      const ax = W * (0.10 + 0.02 * t), ay = H * 1.06, bx = W * 1.04, by = H * (-0.10 + Math.pow(t, 1.12));
      const yol = () => { c.moveTo(ax, ay); c.bezierCurveTo(W * (0.34 + 0.14 * t), H * (0.98 + 0.04 * t), W * (0.46 + 0.22 * t), by + H * (0.10 - 0.02 * t), bx, by); };
      const g = c.createLinearGradient(W * (0.42 + 0.1 * t), H * (0.25 + 0.4 * t), W * (0.8 + 0.1 * t), H * (0.75 + 0.4 * t));
      g.addColorStop(0, ustRenk); g.addColorStop(1, altRenk);
      c.save();
      c.shadowColor = 'rgba(4, 28, 66, 0.42)'; c.shadowBlur = U * 0.026 * AP.dpr; c.shadowOffsetX = -U * 0.003; c.shadowOffsetY = -U * 0.003;
      c.fillStyle = g; c.beginPath(); yol(); c.lineTo(bx, H * 1.1); c.lineTo(ax, H * 1.1); c.closePath(); c.fill();
      c.restore();
      c.strokeStyle = 'rgba(255, 255, 255, ' + (0.5 - 0.3 * t) + ')'; c.lineWidth = Math.max(1, U * 0.0009);
      c.beginPath(); yol(); c.stroke();
    });
  }

  /* Ana duvar kâğıdını verilen tuvale çizer (paylaşma kartı kullanır). Mağaza teması açıkken de hep ana tema çizilir. */
  const ASIL = JSON.parse(JSON.stringify(A.tema.arkaplan));
  AP.anaCiz = function (c, W, H) {
    const g = c.createLinearGradient(0, 0, W * 0.9, H);
    ASIL.gok.forEach((renk, i) => g.addColorStop(i / (ASIL.gok.length - 1), renk));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const eski = AP.dpr; AP.dpr = 1; kagitlar(c, W, H, ASIL); AP.dpr = eski;
  };

  AP.ciz = function (W, H, dpr) {
    const t = AP.tuval || (AP.tuval = document.createElement('canvas'));
    t.width = Math.max(1, Math.round(W * dpr));
    t.height = Math.max(1, Math.round(H * dpr));
    const c = t.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const R = A.tema.arkaplan;
    const rnd = Y.tohumlu(20240611);

    AP.dpr = dpr;

    // Zemin
    const g = R.gunduz ? c.createLinearGradient(0, 0, W * 0.9, H) : c.createLinearGradient(0, 0, 0, H);
    R.gok.forEach((renk, i) => g.addColorStop(i / (R.gok.length - 1), renk));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    if (R.gunduz) {
      kagitlar(c, W, H, R);
      if (O.Gorunum && O.Gorunum.karanlik) { c.fillStyle = R.karanlikPerde; c.fillRect(0, 0, W, H); }   // karanlık mod: aynı kâğıtlar, gece ışığında
      return t;
    }
    {
    // Yıldızlar (üst kısımda)
    c.fillStyle = R.yildiz;
    const yildizSayi = Math.round((W * H) / 9000);
    for (let i = 0; i < yildizSayi; i++) {
      const x = rnd() * W, y = Math.pow(rnd(), 1.8) * H * 0.5;
      const r = rnd() < 0.08 ? 1.6 : 0.5 + rnd() * 0.8;
      c.globalAlpha = 0.25 + rnd() * 0.6 * (1 - y / (H * 0.5));
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;

    // Güneş (büyük, yumuşak parıltılı)
    const gx = W * 0.68, gy = H * 0.66, gr = Math.min(W, H) * 0.14;
    const hale = c.createRadialGradient(gx, gy, gr * 0.6, gx, gy, gr * 3.2);
    hale.addColorStop(0, 'rgba(255,210,140,0.55)');
    hale.addColorStop(1, 'rgba(255,160,120,0)');
    c.fillStyle = hale;
    c.fillRect(0, 0, W, H);
    const gg = c.createLinearGradient(0, gy - gr, 0, gy + gr);
    gg.addColorStop(0, '#fff1b8');
    gg.addColorStop(1, R.gunes);
    c.fillStyle = gg;
    c.beginPath(); c.arc(gx, gy, gr, 0, Math.PI * 2); c.fill();
    }

    // Tepeler (uzaktan yakına, katman katman)
    R.tepeler.forEach((renk, k) => {
      const taban = H * (0.62 + k * 0.1);
      const genlik = H * (0.08 - k * 0.012);
      const frek = 1.4 + k * 0.7;
      const faz = rnd() * 10;
      c.fillStyle = renk;
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= W + 20; x += 20) {
        const u = x / W;
        const y = taban - Math.sin(u * Math.PI * frek + faz) * genlik - Math.sin(u * Math.PI * frek * 2.3 + faz * 1.7) * genlik * 0.35;
        c.lineTo(x, y);
      }
      c.lineTo(W, H);
      c.closePath();
      c.fill();
    });

    return t;
  };
})();
