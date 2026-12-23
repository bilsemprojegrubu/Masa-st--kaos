/* Masaüstü Kaosu – duvar kağıdı. Ana tema gündüz: bulutlar, yeşil tepeler, tepede küçük bir okul.
   Bir kez çizilir, pencere boyutu değişince yeniden çizilir. */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const Y = O.Y;

  const AP = O.Arkaplan = { tuval: null };

  /* Düz, elle çizilmiş gibi bulutlar */
  function bulutlar(c, W, H, rnd) {
    c.fillStyle = 'rgba(255,255,255,0.55)';
    [[0.08, 0.2, 1], [0.36, 0.1, 0.7], [0.6, 0.27, 1.15], [0.9, 0.13, 0.85]].forEach(([x, y, b]) => {
      const u = Math.max(26, Math.min(W, H) * 0.05) * b, X = x * W, Yy = y * H;
      c.beginPath();
      [[-1.7, 0, 0.6], [-0.8, -0.4, 0.9], [0.3, -0.65, 1.1], [1.3, -0.2, 0.8], [2.1, 0.1, 0.5]].forEach(([dx, dy, r]) => {
        const rr = r * u * (0.92 + rnd() * 0.16);
        c.moveTo(X + dx * u + rr, Yy + dy * u); c.arc(X + dx * u, Yy + dy * u, rr, 0, Math.PI * 2);
      });
      c.rect(X - 1.7 * u, Yy, 3.8 * u, 0.6 * u);
      c.fill();
    });
  }
  /* Uzaktaki tepede küçük okul ve iki ağaç */
  function okul(c, W, H, zemin) {
    const x = W * 0.2, u = Math.max(5, Math.min(W, H) * 0.011), y = zemin(x) + u * 1.5;
    c.fillStyle = '#e9dcc0'; c.fillRect(x - 9 * u, y - 8 * u, 18 * u, 8 * u);
    c.fillStyle = '#a5492f'; c.fillRect(x - 9.8 * u, y - 9.4 * u, 19.6 * u, 1.8 * u);
    c.fillStyle = '#4a6f8f';
    for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) if (!(k === 1 && (i === 2 || i === 3))) c.fillRect(x + (-7.8 + i * 2.75) * u, y - (6.4 - k * 3.4) * u, 1.6 * u, 1.9 * u);
    c.fillStyle = '#6b3d24'; c.fillRect(x - 1.4 * u, y - 3.4 * u, 2.8 * u, 3.4 * u);
    [[13, 1], [16.5, 0.75]].forEach(([dx, b]) => {
      const X = x + dx * u, yy = zemin(X) + u;
      c.fillStyle = '#5d4227'; c.fillRect(X - 0.4 * u, yy - 4 * u * b, 0.8 * u, 4 * u * b);
      c.fillStyle = '#2f6a35'; c.beginPath(); c.arc(X, yy - 5.6 * u * b, 2.6 * u * b, 0, Math.PI * 2); c.fill();
    });
  }

  AP.ciz = function (W, H, dpr) {
    const t = AP.tuval || (AP.tuval = document.createElement('canvas'));
    t.width = Math.max(1, Math.round(W * dpr));
    t.height = Math.max(1, Math.round(H * dpr));
    const c = t.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const R = A.tema.arkaplan;
    const rnd = Y.tohumlu(20240611);

    // Gökyüzü
    const g = c.createLinearGradient(0, 0, 0, H);
    R.gok.forEach((renk, i) => g.addColorStop(i / (R.gok.length - 1), renk));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    if (R.gunduz) bulutlar(c, W, H, rnd);
    else {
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
      if (R.gunduz && k === 1) okul(c, W, H, (x) => {
        const u = x / W;
        return taban - Math.sin(u * Math.PI * frek + faz) * genlik - Math.sin(u * Math.PI * frek * 2.3 + faz * 1.7) * genlik * 0.35;
      });
    });

    return t;
  };
})();
