/* =====================================================================
   Masaüstü Kaosu – EFEKTLER
   Parçacıklar (toz, kıvılcım, konfeti, kâğıt, yıldız), uçan yazılar,
   halkalar, havai fişekler, ekran sarsıntısı, kısa donma (hit-stop),
   temizlik parıltısı.
   Parçacıklar yeniden kullanılır (sürekli yeni nesne üretilmez).
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const Y = O.Y;

  const N = A.efekt.parcacikMaks;
  const TIP = { TOZ: 0, KIVILCIM: 1, KONFETI: 2, KAGIT: 3, YILDIZ: 4 };

  const E = O.Efekt = {
    TIP,
    n: 0,
    x: new Float32Array(N), y: new Float32Array(N),
    vx: new Float32Array(N), vy: new Float32Array(N),
    omur: new Float32Array(N), omurMaks: new Float32Array(N),
    boyut: new Float32Array(N), donus: new Float32Array(N), dhiz: new Float32Array(N),
    yercekim: new Float32Array(N), surtunme: new Float32Array(N), faz: new Float32Array(N),
    tip: new Uint8Array(N), renk: new Uint8Array(N),
    palet: A.tema.parcacik.slice(),
    yazilar: [],
    halkalar: [],
    fisekler: [],
    sarsinti: 0,
    sx: 0, sy: 0,
    donma: 0,
    parilti: null,
    zaman: 0,
    _parlakSprite: {},
  };

  function ayar() { return O.Kayit && O.Kayit.veri ? O.Kayit.veri.ayarlar : { sarsinti: true, azaltilmisHareket: false }; }
  E.azaltilmis = () => ayar().azaltilmisHareket;

  /* Renk -> palet sırası */
  function renkNo(renk) {
    if (typeof renk === 'number') return renk;
    let i = E.palet.indexOf(renk);
    if (i < 0) { E.palet.push(renk); i = E.palet.length - 1; }
    return i;
  }

  /* Tek parçacık ekle */
  E.ekle = function (tip, x, y, vx, vy, omur, boyut, renk, yercekim, surtunme) {
    if (E.n >= N) return -1;
    const i = E.n++;
    E.tip[i] = tip; E.x[i] = x; E.y[i] = y; E.vx[i] = vx; E.vy[i] = vy;
    E.omur[i] = omur; E.omurMaks[i] = omur; E.boyut[i] = boyut;
    E.renk[i] = renkNo(renk);
    E.yercekim[i] = yercekim || 0; E.surtunme[i] = surtunme || 0;
    E.donus[i] = Math.random() * Math.PI * 2;
    E.dhiz[i] = Y.rast(-10, 10);
    E.faz[i] = Math.random() * Math.PI * 2;
    return i;
  };

  /* Patlama: bir noktadan her yöne parçacık saç */
  E.patlat = function (x, y, adet, o) {
    o = o || {};
    if (E.azaltilmis()) adet = Math.ceil(adet * 0.45);
    const tip = o.tip !== undefined ? o.tip : TIP.KIVILCIM;
    const hMin = o.hizMin || 60, hMax = o.hizMax || 260;
    const renkler = o.renkler || E.palet;
    const aci0 = o.aci !== undefined ? o.aci : 0;
    const yayilma = o.yayilma !== undefined ? o.yayilma : Math.PI * 2;
    for (let k = 0; k < adet; k++) {
      const a = aci0 + (Math.random() - 0.5) * yayilma;
      const h = Y.rast(hMin, hMax);
      E.ekle(tip, x + Y.rast(-2, 2), y + Y.rast(-2, 2), Math.cos(a) * h, Math.sin(a) * h,
        Y.rast(o.omurMin || 0.35, o.omurMax || 0.8), Y.rast(o.boyutMin || 2, o.boyutMax || 4.5),
        Y.sec(renkler), o.yercekim !== undefined ? o.yercekim : 260, o.surtunme !== undefined ? o.surtunme : 2.2);
    }
  };

  /* Konfeti yağmuru: yukarı doğru fışkırır, sallanarak düşer */
  E.konfeti = function (x, y, adet, o) {
    o = o || {};
    E.patlat(x, y, adet, Object.assign({
      tip: TIP.KONFETI, aci: -Math.PI / 2, yayilma: o.yayilma || 1.6, hizMin: 260, hizMax: 760,
      omurMin: 1.6, omurMax: 3.2, boyutMin: 5, boyutMax: 9, yercekim: 520, surtunme: 1.9,
    }, o));
  };

  /* Yeni yazı, ekrandaki yazıların üstüne binmesin: en yakın boş yüksekliği bulur.
     Yer yoksa yerinde kalır, altındaki eski yazılar hemen solar. */
  function bosYer(metin, x, y, boyut, alt, yukari) {
    const W = window.innerWidth, H = window.innerHeight;
    const kutu = (m, bx, by, b, a) => {
      const yari = Math.min(W / 2, Math.max(m.length * b, a ? a.length * b * 0.45 : 0) * 0.31 + 8), ox = Y.sinirla(bx, yari, W - yari);
      return { x0: ox - yari, x1: ox + yari, y0: by - b * 0.6, y1: by + b * (a ? 1.08 : 0.6) };
    };
    const ben = kutu(metin, x, y, boyut, alt);
    const komsu = E.yazilar.filter((o) => o.t < o.sure * 0.7).map((o) => ({ o, k: kutu(o.metin, o.x, o.y, o.boyut, o.alt) })).filter((q) => q.k.x0 < ben.x1 && q.k.x1 > ben.x0);
    // çöpün üstündeki sayaç da dolu yer sayılır (o solmaz, yazı ondan kaçar)
    const sayac = O.Masaustu && O.Masaustu.sayacYeri && O.Masaustu.sayacYeri();
    if (sayac && sayac.x0 < ben.x1 && sayac.x1 > ben.x0) komsu.push({ o: null, k: sayac });
    const carpan = (k) => komsu.filter((q) => q.k.y0 < ben.y1 + k && q.k.y1 > ben.y0 + k);
    if (!carpan(0).length) return y;
    const aday = [];
    komsu.forEach((q) => { aday.push(q.k.y0 - ben.y1 - 3, q.k.y1 - ben.y0 + 3); });
    const uygun = aday.filter((k) => Math.abs(k) < 150 && (!yukari || k < 0) && y + k > 100 && y + k < H - 90 && !carpan(k).length).sort((a, b) => Math.abs(a) - Math.abs(b));
    if (uygun.length) return y + uygun[0];
    carpan(0).forEach((q) => { if (q.o) q.o.t = Math.max(q.o.t, q.o.sure * 0.8); });
    return y;
  }

  /* Uçan yazı */
  E.yaziSinir = 0;   // 0: sınır yok. Çöp Fırtınası kendi sınırını koyar
  E.yazi = function (metin, x, y, o) {
    o = o || {};
    if (E.yazilar.length >= A.efekt.yaziMaks) E.yazilar.shift();
    if (E.yaziSinir) {   // mod daha az yazı istiyorsa en eskisi pat diye silinmez, sönmeye başlar
      const canli = E.yazilar.filter((q) => q.t < q.sure * 0.75);
      for (let i = 0; i <= canli.length - E.yaziSinir; i++) canli[i].t = canli[i].sure * 0.75;
    }
    y = bosYer(String(metin), x, y, o.boyut || 26, o.alt, o.yukari);
    E.yazilar.push({
      metin, x, y, t: 0, sure: o.sure || 1.1, boyut: o.boyut || 26, renk: o.renk || '#fff',
      kenar: o.kenar || 'rgba(20,10,50,0.85)', vy: o.vy !== undefined ? o.vy : -40,
      ol: { d: 0.2, h: 0 }, hedefOl: 1, egim: o.egim || 0, alt: o.alt || null, altRenk: o.altRenk || '#fff',
    });
  };

  /* Şimşek: iki nokta arasında kısa süre görünen zikzak ışık (Çöp Fırtınası). Yumuşakça söner, yanıp sönmez. */
  E.simsekler = [];
  E.simsek = function (x0, y0, x1, y1, o) {
    o = o || {};
    if (E.simsekler.length > 60) return;
    const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 34));
    const p = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n, sap = i === 0 || i === n ? 0 : 13;
      p.push(Y.lerp(x0, x1, k) + Y.rast(-sap, sap), Y.lerp(y0, y1, k) + Y.rast(-sap, sap));
    }
    E.simsekler.push({ p, t: 0, sure: o.sure || 0.38, renk: o.renk || '#9be7ff' });
  };

  /* Genişleyen halka */
  E.halka = function (x, y, o) {
    o = o || {};
    E.halkalar.push({ x, y, t: 0, sure: o.sure || 0.45, r0: o.r0 || 6, r1: o.r1 || 70, renk: o.renk || 'rgba(255,255,255,0.9)', kalinlik: o.kalinlik || 4 });
  };

  /* Havai fişek: aşağıdan fırlar, tepede patlar */
  E.fisek = function (x, hedefY, o) {
    o = o || {};
    const H = O.Cekirdek ? O.Cekirdek.H : window.innerHeight;
    const renk = o.renk || Y.sec(['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#c77dff', '#ff9f1c']);
    E.fisekler.push({ x, y: H + 10, vx: Y.rast(-30, 30), vy: -Math.sqrt(2 * 900 * (H + 10 - hedefY)), renk, iz: 0, gecikme: o.gecikme || 0, kalkti: false });
  };

  function fisekPatlat(f) {
    const adet = E.azaltilmis() ? 40 : 90;
    for (let k = 0; k < adet; k++) {
      const a = (k / adet) * Math.PI * 2 + Math.random() * 0.1;
      const h = Y.rast(160, 330);
      E.ekle(TIP.KIVILCIM, f.x, f.y, Math.cos(a) * h, Math.sin(a) * h, Y.rast(0.9, 1.5), Y.rast(2, 3.6), f.renk, 140, 1.6);
    }
    for (let k = 0; k < 14; k++) {
      const a = Math.random() * Math.PI * 2, h = Y.rast(40, 140);
      E.ekle(TIP.YILDIZ, f.x, f.y, Math.cos(a) * h, Math.sin(a) * h, Y.rast(0.8, 1.4), Y.rast(5, 9), '#ffffff', 60, 1.2);
    }
    E.halka(f.x, f.y, { r1: 120, sure: 0.5, renk: f.renk, kalinlik: 3 });
    if (O.Ses) O.Ses.fisekPatlama(panHesapla(f.x));
  }

  function panHesapla(x) { const W = O.Cekirdek ? O.Cekirdek.W : window.innerWidth; return (x / W) * 2 - 1; }
  E.pan = panHesapla;

  /* Ekran sarsıntısı (0–1). Ayarlardan kapatılabilir. */
  E.sars = function (miktar) {
    const a = ayar();
    if (!a.sarsinti) return;
    if (a.azaltilmisHareket) miktar *= 0.35;
    E.sarsinti = Math.min(1, E.sarsinti + miktar);
  };

  /* Telefonda kısa titreşim (Ayarlar → Titreşim). Yeni titreşim çalmakta olanı keser: bu yüzden sayılır,
     çöpe varış titreşimi araya giren önemli bir titreşimi ezmesin (bak: Masaustu zincirBitti). */
  E.titreSay = 0;
  E.titreVar = function () { return !!navigator.vibrate; };
  E.titre = function (ms) {
    if (ayar().titresim === false || !E.titreVar()) return;
    E.titreSay++;
    try { navigator.vibrate(ms); } catch (e) { /* desteklenmiyor */ }
  };

  /* Seçim sırasındaki minik titreşim: çok simge birden seçilirse motor uğuldamasın diye seyreltilir */
  E.tikTitre = function () {
    const t = performance.now();
    if (t - (E._tikT || 0) < A.secim.titresimAra) return;
    E._tikT = t; E.titre(A.secim.titresimSec);
  };

  /* Kısa donma (hit-stop) */
  E.don = function (ms) {
    if (E.azaltilmis()) ms *= 0.5;
    E.donma = Math.max(E.donma, ms / 1000);
  };

  /* Temizlik parıltısı: ekranı çapraz geçen yumuşak ışık bandı (yanıp sönme yok) */
  E.parilt = function (sure) {
    E.parilti = { t: 0, sure: sure || 1.1 };
  };

  /* ---------- Güncelleme ---------- */
  E.guncelle = function (dt) {
    E.zaman += dt;
    // parçacıklar
    let i = 0;
    while (i < E.n) {
      E.omur[i] -= dt;
      if (E.omur[i] <= 0) {
        // son elemanı bu yere taşı
        const s = --E.n;
        if (i !== s) {
          E.tip[i] = E.tip[s]; E.x[i] = E.x[s]; E.y[i] = E.y[s]; E.vx[i] = E.vx[s]; E.vy[i] = E.vy[s];
          E.omur[i] = E.omur[s]; E.omurMaks[i] = E.omurMaks[s]; E.boyut[i] = E.boyut[s];
          E.renk[i] = E.renk[s]; E.yercekim[i] = E.yercekim[s]; E.surtunme[i] = E.surtunme[s];
          E.donus[i] = E.donus[s]; E.dhiz[i] = E.dhiz[s]; E.faz[i] = E.faz[s];
        }
        continue;
      }
      const sur = Math.max(0, 1 - E.surtunme[i] * dt);
      E.vx[i] *= sur; E.vy[i] = E.vy[i] * sur + E.yercekim[i] * dt;
      if (E.tip[i] === TIP.KONFETI || E.tip[i] === TIP.KAGIT) {
        // sallanarak düşme
        E.faz[i] += dt * 7;
        E.vx[i] += Math.sin(E.faz[i]) * 90 * dt;
        if (E.vy[i] > 170) E.vy[i] = 170 + (E.vy[i] - 170) * 0.9;
      }
      E.x[i] += E.vx[i] * dt; E.y[i] += E.vy[i] * dt;
      E.donus[i] += E.dhiz[i] * dt;
      i++;
    }
    // yazılar
    for (let k = E.yazilar.length - 1; k >= 0; k--) {
      const y = E.yazilar[k];
      y.t += dt;
      Y.yay(y.ol, y.hedefOl, 520, 18, dt);
      y.y += y.vy * dt * Math.max(0, 1 - y.t / y.sure);
      if (y.t >= y.sure) E.yazilar.splice(k, 1);
    }
    // halkalar
    for (let k = E.halkalar.length - 1; k >= 0; k--) {
      const h = E.halkalar[k];
      h.t += dt;
      if (h.t >= h.sure) E.halkalar.splice(k, 1);
    }
    for (let k = E.simsekler.length - 1; k >= 0; k--) {
      E.simsekler[k].t += dt;
      if (E.simsekler[k].t >= E.simsekler[k].sure) E.simsekler.splice(k, 1);
    }
    // havai fişekler
    for (let k = E.fisekler.length - 1; k >= 0; k--) {
      const f = E.fisekler[k];
      if (f.gecikme > 0) { f.gecikme -= dt; continue; }
      if (!f.kalkti) { f.kalkti = true; if (O.Ses) O.Ses.fisekKalkis(panHesapla(f.x)); }
      f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
      f.iz += dt;
      if (f.iz > 0.016) {
        f.iz = 0;
        E.ekle(TIP.KIVILCIM, f.x, f.y, Y.rast(-15, 15), Y.rast(10, 40), 0.35, 2.2, f.renk, 50, 2);
      }
      if (f.vy >= -40) { fisekPatlat(f); E.fisekler.splice(k, 1); }
    }
    // parıltı
    if (E.parilti) { E.parilti.t += dt; if (E.parilti.t >= E.parilti.sure) E.parilti = null; }
  };

  /* Sarsıntı gerçek zamanla söner (donma sırasında da) */
  E.sarsintiGuncelle = function (dt) {
    E.sarsinti = Math.max(0, E.sarsinti - A.efekt.sarsintiSonme * dt);
    const s = E.sarsinti * E.sarsinti * A.efekt.sarsintiMaks;
    const t = performance.now() / 1000;
    // yumuşak, rastgele görünen salınım (titrek değil)
    E.sx = s * (Math.sin(t * 47.3) * 0.6 + Math.sin(t * 91.7 + 1.3) * 0.4);
    E.sy = s * (Math.sin(t * 53.1 + 2.1) * 0.6 + Math.sin(t * 83.9 + 0.4) * 0.4);
  };

  /* ---------- Çizim ---------- */
  function parlakSprite(renk) {
    let s = E._parlakSprite[renk];
    if (s) return s;
    s = document.createElement('canvas');
    s.width = s.height = 32;
    const c = s.getContext('2d');
    const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.25, renk);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
    E._parlakSprite[renk] = s;
    return s;
  }

  function yildizYol(c, r) {
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const rr = k % 2 === 0 ? r : r * 0.28;
      c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    c.closePath();
  }

  function simsekCiz(c) {
    if (!E.simsekler.length) return;
    c.save();
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const s of E.simsekler) {
      const a = 1 - s.t / s.sure;
      c.beginPath();
      for (let i = 0; i < s.p.length; i += 2) c.lineTo(s.p[i], s.p[i + 1]);
      c.globalAlpha = a * 0.45; c.strokeStyle = s.renk; c.lineWidth = 9; c.stroke();
      c.globalAlpha = a; c.strokeStyle = '#ffffff'; c.lineWidth = 2.6; c.stroke();
    }
    c.restore();
  }

  E.ciz = function (c, dpr) {
    simsekCiz(c);
    // Parçacıklar
    c.save();
    // toz ve konfeti (normal karışım)
    for (let i = 0; i < E.n; i++) {
      const tip = E.tip[i];
      const yasam = E.omur[i] / E.omurMaks[i];
      if (tip === TIP.TOZ) {
        c.globalAlpha = yasam * 0.55;
        const r = E.boyut[i] * (1.6 - yasam * 0.6);
        c.fillStyle = E.palet[E.renk[i]];
        c.beginPath(); c.arc(E.x[i], E.y[i], r, 0, Math.PI * 2); c.fill();
      } else if (tip === TIP.KONFETI || tip === TIP.KAGIT) {
        c.globalAlpha = Math.min(1, yasam * 3);
        const b = E.boyut[i];
        const ex = Math.cos(E.faz[i] * 1.3); // 3B dönme görünümü
        const co = Math.cos(E.donus[i]), si = Math.sin(E.donus[i]);
        c.setTransform(co * ex * dpr, si * ex * dpr, -si * dpr, co * dpr, E.x[i] * dpr + E.sxDpr, E.y[i] * dpr + E.syDpr);
        c.fillStyle = tip === TIP.KAGIT ? (ex > 0 ? '#ffffff' : '#dfe6f2') : E.palet[E.renk[i]];
        if (tip === TIP.KAGIT) c.fillRect(-b * 0.5, -b * 0.65, b, b * 1.3);
        else c.fillRect(-b * 0.5, -b * 0.25, b, b * 0.5);
        c.setTransform(dpr, 0, 0, dpr, E.sxDpr, E.syDpr);
      }
    }
    // kıvılcım ve yıldız (ışıklı karışım)
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < E.n; i++) {
      const tip = E.tip[i];
      if (tip !== TIP.KIVILCIM && tip !== TIP.YILDIZ) continue;
      const yasam = E.omur[i] / E.omurMaks[i];
      if (tip === TIP.KIVILCIM) {
        c.globalAlpha = Math.min(1, yasam * 1.6);
        const r = E.boyut[i] * (0.6 + yasam * 0.8) * 2.2;
        c.drawImage(parlakSprite(E.palet[E.renk[i]]), E.x[i] - r, E.y[i] - r, r * 2, r * 2);
      } else {
        const parla = 0.55 + 0.45 * Math.sin(E.zaman * 18 + E.faz[i]);
        c.globalAlpha = Math.min(1, yasam * 1.5) * parla;
        const r = E.boyut[i] * (0.5 + yasam * 0.5);
        c.setTransform(dpr, 0, 0, dpr, E.x[i] * dpr + E.sxDpr, E.y[i] * dpr + E.syDpr);
        c.rotate(E.donus[i] * 0.3);
        c.fillStyle = E.palet[E.renk[i]];
        yildizYol(c, r);
        c.fill();
        c.setTransform(dpr, 0, 0, dpr, E.sxDpr, E.syDpr);
      }
    }
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;

    // Halkalar
    for (const h of E.halkalar) {
      const t = h.t / h.sure;
      const r = Y.lerp(h.r0, h.r1, Y.e.disKub(t));
      c.globalAlpha = (1 - t) * 0.9;
      c.strokeStyle = h.renk;
      c.lineWidth = h.kalinlik * (1 - t * 0.7);
      c.beginPath(); c.arc(h.x, h.y, r, 0, Math.PI * 2); c.stroke();
    }
    c.globalAlpha = 1;

    // Fişek başları
    c.globalCompositeOperation = 'lighter';
    for (const f of E.fisekler) {
      if (f.gecikme > 0) continue;
      c.drawImage(parlakSprite(f.renk), f.x - 9, f.y - 9, 18, 18);
    }
    c.globalCompositeOperation = 'source-over';

    // Uçan yazılar
    for (const y of E.yazilar) {
      const t = y.t / y.sure;
      const alfa = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
      if (alfa <= 0) continue;
      c.globalAlpha = alfa;
      c.font = '900 ' + y.boyut + 'px ' + A.tema.yaziTipi;
      if (y.gen === undefined) {   // yazının genişliği bir kez ölçülür: ekrandan taşmasın diye kaydırılır, sığmazsa küçülür
        y.gen = c.measureText(y.metin).width;
        if (y.alt) { c.font = '800 ' + y.boyut * 0.45 + 'px ' + A.tema.yaziTipi; y.gen = Math.max(y.gen, c.measureText(y.alt).width); c.font = '900 ' + y.boyut + 'px ' + A.tema.yaziTipi; }
        y.gen += y.boyut * 0.4;
      }
      const ekranW = c.canvas.width / dpr, kucult = Math.min(1, (ekranW - 16) / y.gen), yari = y.gen * kucult / 2 + 8;
      const yx = Y.sinirla(y.x, yari, Math.max(yari, ekranW - yari)), yol = y.ol.d * kucult;
      c.setTransform(dpr * yol, 0, 0, dpr * yol, yx * dpr + E.sxDpr, y.y * dpr + E.syDpr);
      if (y.egim) c.rotate(y.egim);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = Math.max(4, y.boyut * 0.2);
      c.strokeStyle = y.kenar;
      c.strokeText(y.metin, 0, 0);
      c.fillStyle = y.renk;
      c.fillText(y.metin, 0, 0);
      if (y.alt) {
        const ab = y.boyut * 0.45;
        c.font = '800 ' + ab + 'px ' + A.tema.yaziTipi;
        c.lineWidth = Math.max(3, ab * 0.22);
        c.strokeText(y.alt, 0, y.boyut * 0.78);
        c.fillStyle = y.altRenk;
        c.fillText(y.alt, 0, y.boyut * 0.78);
      }
      c.setTransform(dpr, 0, 0, dpr, E.sxDpr, E.syDpr);
    }
    c.globalAlpha = 1;
    c.restore();
  };

  /* Ekranın tamamına yayılan efektler (sarsıntıdan bağımsız) */
  E.ustCiz = function (c, W, H) {
    if (E.parilti) {
      const t = E.parilti.t / E.parilti.sure;
      const k = Y.e.icDisSin(t);
      const bant = Math.max(W, H) * 0.55;
      const x = Y.lerp(-bant * 1.5, W + bant * 1.5, k);
      c.save();
      c.globalCompositeOperation = 'lighter';
      const alfa = (E.azaltilmis() ? 0.18 : 0.32) * Math.sin(Math.PI * t);
      const g = c.createLinearGradient(x - bant, 0, x + bant, H * 0.6);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.45, 'rgba(255,250,220,' + (alfa * 0.6) + ')');
      g.addColorStop(0.5, 'rgba(255,255,255,' + alfa + ')');
      g.addColorStop(0.55, 'rgba(220,245,255,' + (alfa * 0.6) + ')');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      c.restore();
    }
  };

  E.temizle = function () {
    E.n = 0; E.yazilar.length = 0; E.halkalar.length = 0; E.fisekler.length = 0; E.simsekler.length = 0;
    E.parilti = null; E.sarsinti = 0; E.donma = 0;
  };

  E.sxDpr = 0; E.syDpr = 0;
})();
