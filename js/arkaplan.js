/* Masaüstü Kaosu – duvar kağıdı: "Gün Batımı Tepeleri" (oyunun kendi özgün teması)
   Bir kez çizilir, pencere boyutu değişince yeniden çizilir. */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const Y = O.Y;

  const AP = O.Arkaplan = { tuval: null };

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
    // güneşin üstündeki çizgiler (retro dokunuş)
    c.fillStyle = 'rgba(217,102,143,0.55)';
    for (let i = 0; i < 5; i++) {
      const yy = gy + gr * (0.15 + i * 0.18);
      c.fillRect(gx - gr, yy, gr * 2, 2 + i * 1.6);
    }

    // Yumuşak "bokeh" daireleri
    for (let i = 0; i < 14; i++) {
      const x = rnd() * W, y = rnd() * H * 0.75, r = 30 + rnd() * 110;
      const bg = c.createRadialGradient(x, y, 0, x, y, r);
      bg.addColorStop(0, 'rgba(255,255,255,' + (0.03 + rnd() * 0.05) + ')');
      bg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = bg;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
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
      // tepelerin üst kenarında hafif ışık
      c.strokeStyle = 'rgba(255,190,160,' + (0.18 - k * 0.04) + ')';
      c.lineWidth = 1.5;
      c.stroke();
    });

    // Kenarlarda yumuşak karartma (gözü ortaya çeker)
    const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(10,5,30,0.35)');
    c.fillStyle = v;
    c.fillRect(0, 0, W, H);

    return t;
  };
})();
