/* =====================================================================
   Masaüstü Kaosu – ÇÖP KUTUSU
   Sevimli, yüzü olan özgün bir çöp kutusu. Simge yuttukça "yutkunur",
   doldukça görünüşü değişir (boş → yarı dolu → taşıyor), gözleri fareyi
   takip eder, ara sıra göz kırpar.
   Boşaltma üç yolla: sağ tık menüsü, üstüne gelince çıkan "Boşalt" tuşu,
   klavyede E tuşu.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const Y = O.Y;
  const T = A.tema.cop;

  const C = O.Cop = {
    kutular: [],
    gelen: false,        // çöpe uçan simge var mı (kapak açılsın)
    secimVar: false,     // kutuda seçili simge var mı (kapak hazırlansın)
    _tusZaman: 0,
    _tusAcik: false,
  };

  /* Yeni çöp kutusu */
  C.olustur = function (o) {
    o = o || {};
    return {
      kose: o.kose || 'sagAlt',
      x: 0, y: 0, w: 80, h: 96,
      sayi: 0,
      kapasite: o.kapasite !== undefined ? o.kapasite : Infinity,
      gorselKapasite: o.gorselKapasite || A.serbest.copGorselKapasite,
      bosaltirkenKabul: o.bosaltirkenKabul !== undefined ? o.bosaltirkenKabul : true,
      bosaltmaSuresi: o.bosaltmaSuresi || A.serbest.bosaltmaSuresi,
      bosaltiliyor: false, bosaltT: 0, bosaltBas: 0,
      olX: { d: 1, h: 0 }, olY: { d: 1, h: 0 },
      kapak: { d: 0, h: 0 }, egim: { d: 0, h: 0 }, zipla: { d: 0, h: 0 },
      rozet: { d: 1, h: 0 },
      gozKirp: Y.rast(A.cop.gozKirpmaAralik[0], A.cop.gozKirpmaAralik[1]), kirpT: 0,
      mutlu: 0, zaman: Math.random() * 10, bosta: Y.rast(4, 8),
      bakX: 0, bakY: 0,
      kagitT: 0,
    };
  };

  /* Serbest Mod için tek çöp kutusu kur */
  C.kur = function (liste) {
    C.kutular = liste;
    C.yerlesim();
  };

  /* Köşelere yerleştir */
  C.yerlesim = function () {
    const M = O.Masaustu;
    const o = M.olcek;
    for (const b of C.kutular) {
      b.w = A.cop.gen * o; b.h = A.cop.yuk * o;
      const k = A.cop.kenarBosluk * o;
      const sag = b.kose.indexOf('sag') === 0;
      const alt = b.kose.indexOf('Alt') > 0;
      b.x = sag ? M.W - k - b.w / 2 : k + b.w / 2;
      b.y = alt ? M.H - k * 0.6 : k + b.h + 18 * o;
    }
  };

  /* Ağız (simgelerin girdiği nokta) */
  C.agiz = function (b) {
    return { x: b.x, y: b.y - b.h * 0.8 * b.olY.d + b.zipla.d - 2 };
  };

  /* En yakın, dolu olmayan çöp kutusu */
  C.hedefSec = function (x, y) {
    let en = null, enD = Infinity;
    for (const b of C.kutular) {
      const dolu = b.sayi >= b.kapasite || (b.bosaltiliyor && !b.bosaltirkenKabul);
      const d = Math.hypot(b.x - x, b.y - y) + (dolu ? 1e6 : 0);
      if (d < enD) { enD = d; en = b; }
    }
    return en || C.kutular[0];
  };

  C.gelenVar = function (v) { C.gelen = v; };

  /* Simge çöpe girdi. Kabul etmezse false döner. */
  C.al = function (b, s) {
    if (b.sayi >= b.kapasite) return false;
    if (b.bosaltiliyor && !b.bosaltirkenKabul) return false;
    b.sayi++;
    // yutkunma: önce ezilir, sonra esneyerek toparlanır
    b.olY.h = Math.max(-4, b.olY.h - 2.4);
    b.olX.h = Math.min(4, b.olX.h + 1.8);
    b.mutlu = Math.min(0.6, b.mutlu + 0.3);
    b.rozet.h += 4;
    b.bosta = Y.rast(5, 9);
    return true;
  };

  /* Çöpü boşalt */
  C.bosalt = function (b) {
    b = b || C.kutular[0];
    if (!b || b.bosaltiliyor) return false;
    if (b.sayi <= 0) {
      // boş kutuyu boşaltmak: minik, komik bir silkelenme
      b.egim.h += 3; b.zipla.h -= 60;
      if (O.Ses) O.Ses.arayuzTik();
      if (O.Masaustu.modOlay) O.Masaustu.modOlay('bosCopBosaltildi', b);
      return false;
    }
    b.bosaltiliyor = true;
    b.bosaltT = 0;
    b.bosaltBas = b.sayi;
    if (O.Ses) O.Ses.copBosalt(b.bosaltmaSuresi, O.Efekt.pan(b.x));
    if (O.Masaustu.modOlay) O.Masaustu.modOlay('copBosaltiliyor', b);
    return true;
  };

  /* ---------- Güncelleme ---------- */
  C.guncelle = function (dt) {
    const M = O.Masaustu;
    for (const b of C.kutular) {
      b.zaman += dt;
      // kapak: seçim yapılırken hazırlanır, simge gelirken açılır
      let kapakHedef = 0;
      if (C.gelen) kapakHedef = A.cop.kapakAcikAci;
      else if (C.secimVar) kapakHedef = A.cop.kapakAcikAci * 0.35;
      if (b.bosaltiliyor) kapakHedef = A.cop.kapakAcikAci * 1.3;
      // kapak sesi: açılırken hafif "tık", kapanırken "tak"
      const acik = kapakHedef < -0.5;
      if (acik !== !!b.kapakAcik) {
        b.kapakAcik = acik;
        if (O.Ses) { if (acik) O.Ses.kapakAc(O.Efekt.pan(b.x)); else b.kapakSesBekle = 0.28; }
      }
      if (b.kapakSesBekle > 0) {
        // kapak gerçekten yerine oturunca "tak"
        b.kapakSesBekle -= dt;
        if (b.kapakSesBekle <= 0 && !b.kapakAcik && O.Ses) { O.Ses.kapakKapan(O.Efekt.pan(b.x)); b.olY.h -= 0.8; }
      }
      Y.yay(b.kapak, kapakHedef, 260, 13, dt);
      Y.yay(b.olX, 1, 380, 11, dt);
      Y.yay(b.olY, 1, 380, 11, dt);
      Y.yay(b.egim, 0, 200, 9, dt);
      Y.yay(b.zipla, 0, 300, 14, dt);
      Y.yay(b.rozet, 1, 500, 14, dt);
      b.mutlu = Math.max(0, b.mutlu - dt);

      // göz kırpma
      b.gozKirp -= dt;
      if (b.gozKirp <= 0) { b.kirpT = 0.14; b.gozKirp = Y.rast(A.cop.gozKirpmaAralik[0], A.cop.gozKirpmaAralik[1]); }
      if (b.kirpT > 0) b.kirpT -= dt;

      // gözler fareye ya da seçim kutusuna bakar
      const hedefX = M.kutu.aktif ? M.kutu.x1 : M.fare.x;
      const hedefY = M.kutu.aktif ? M.kutu.y1 : M.fare.y;
      const dx = hedefX - b.x, dy = hedefY - (b.y - b.h * 0.5);
      const d = Math.hypot(dx, dy) || 1;
      const g = M.fare.icerde || M.kutu.aktif ? 1 : 0;
      b.bakX += ((dx / d) * g - b.bakX) * Math.min(1, dt * 10);
      b.bakY += ((dy / d) * g - b.bakY) * Math.min(1, dt * 10);

      // boşta beklerken ara sıra küçük bir zıplama/sallanma
      if (!b.bosaltiliyor && !C.gelen) {
        b.bosta -= dt;
        if (b.bosta <= 0) {
          b.bosta = Y.rast(5, 10);
          if (!O.Efekt.azaltilmis()) {
            if (Math.random() < 0.5) { b.zipla.h -= 70 * M.olcek; b.olY.h -= 1; }
            else b.egim.h += Y.isaret() * 1.6;
          }
        }
      }

      // boşaltma animasyonu
      if (b.bosaltiliyor) {
        b.bosaltT += dt;
        const p = b.bosaltT / b.bosaltmaSuresi;
        const ag = C.agiz(b);
        if (p < 0.12) {
          // hazırlık: hafif çömel
          b.olY.h -= dt * 18; b.olX.h += dt * 12;
        } else if (p < 0.82) {
          if (b.zipla.d > -10 * M.olcek && p < 0.2) b.zipla.h -= 900 * M.olcek * dt;
          const q = (p - 0.12) / 0.7;
          b.egim.d = Math.sin(b.bosaltT * 26) * 0.13 * (1 - q * 0.6);
          b.sayi = Math.max(0, Math.round(b.bosaltBas * (1 - Y.e.icDisKare(q))));
          // kâğıt yağmuru
          b.kagitT += dt;
          const sik = O.Efekt.azaltilmis() ? 0.05 : 0.018;
          while (b.kagitT > sik) {
            b.kagitT -= sik;
            const E = O.Efekt;
            const yon = b.x > M.W / 2 ? -1 : 1;
            E.ekle(E.TIP.KAGIT, ag.x + Y.rast(-b.w * 0.25, b.w * 0.25), ag.y, Y.rast(-90, 90) + yon * Y.rast(40, 160), Y.rast(-620, -380), Y.rast(1.1, 1.8), Y.rast(6, 10) * M.olcek, '#ffffff', 760, 1.2);
            if (Math.random() < 0.45) E.ekle(E.TIP.KONFETI, ag.x, ag.y, Y.rast(-160, 160), Y.rast(-560, -300), Y.rast(1, 1.6), Y.rast(4, 7), Y.sec(E.palet), 700, 1.5);
          }
        } else if (p < 1) {
          b.sayi = 0;
        } else {
          b.bosaltiliyor = false;
          b.sayi = 0;
          b.olY.h += 3; b.mutlu = 0.8; b.rozet.d = 0;
          const E = O.Efekt;
          E.patlat(ag.x, ag.y - 10, 16, { tip: E.TIP.YILDIZ, hizMin: 40, hizMax: 140, omurMin: 0.5, omurMax: 0.9, boyutMin: 4, boyutMax: 7, renkler: ['#ffffff', '#fff3b0'], yercekim: 30 });
          E.halka(ag.x, ag.y, { r1: 60 * M.olcek, sure: 0.4, renk: 'rgba(255,255,255,0.8)', kalinlik: 2.5 });
          if (O.Masaustu.modOlay) O.Masaustu.modOlay('copBosaltildi', b);
        }
      }
    }
  };

  /* ---------- Fare ile etkileşim ---------- */
  C.uzerinde = function (x, y) {
    for (const b of C.kutular) {
      if (x >= b.x - b.w * 0.62 && x <= b.x + b.w * 0.62 && y >= b.y - b.h * 1.05 && y <= b.y + 4) return b;
    }
    return null;
  };

  /* "Boşalt" tuşunu göster/gizle (fare çöpün üstündeyken) */
  C.fareKontrol = function (x, y, tusUzerinde) {
    const tus = document.getElementById('bosaltTusu');
    if (!tus) return;
    const b = C.uzerinde(x, y);
    const simdi = performance.now() / 1000;
    if (b || tusUzerinde) {
      C._tusZaman = simdi;
      if (!C._tusAcik && b && !O.Masaustu.kutu.aktif && O.Cekirdek.oynaniyor()) {
        C._tusAcik = true;
        C._tusKutu = b;
        C.tusYerlestir();
        tus.classList.add('acik');
      }
    } else if (C._tusAcik && simdi - C._tusZaman > A.cop.bosaltTusuGecikme) {
      C.tusGizle();
    }
  };

  C.tusYerlestir = function () {
    const tus = document.getElementById('bosaltTusu');
    const b = C._tusKutu || C.kutular[0];
    if (!tus || !b) return;
    const w = tus.offsetWidth || 90;
    let left = b.x - w / 2;
    left = Y.sinirla(left, 6, O.Masaustu.W - w - 6);
    tus.style.left = left + 'px';
    tus.style.top = (b.y - b.h * 1.08 - 44 * O.Masaustu.olcek) + 'px';
  };

  C.tusGizle = function () {
    const tus = document.getElementById('bosaltTusu');
    C._tusAcik = false;
    if (tus) tus.classList.remove('acik');
  };

  /* ---------- Çizim ---------- */
  function govdeYol(c, w, gy) {
    const ust = w / 2, alt = w * 0.4;
    c.beginPath();
    c.moveTo(-ust, -gy);
    c.lineTo(ust, -gy);
    c.lineTo(alt, -w * 0.06);
    c.quadraticCurveTo(alt - 1, 0, alt - w * 0.08, 0);
    c.lineTo(-alt + w * 0.08, 0);
    c.quadraticCurveTo(-alt + 1, 0, -alt, -w * 0.06);
    c.closePath();
  }

  function donusum(c, b, dpr, sx, sy) {
    c.setTransform(dpr, 0, 0, dpr, (b.x) * dpr + sx, (b.y + b.zipla.d) * dpr + sy);
    c.rotate(b.egim.d * 0.12 + Math.sin(b.zaman * 1.7) * 0.004);
    c.scale(b.olX.d, b.olY.d);
  }

  /* Arka kısım: açıklık ve taşan çöpler (uçan simgeler bunun önünden geçer) */
  C.cizArka = function (c, dpr, sx, sy) {
    for (const b of C.kutular) {
      const w = b.w, gy = b.h * 0.8;
      donusum(c, b, dpr, sx, sy);
      // gölge
      c.fillStyle = 'rgba(10,5,30,0.35)';
      c.beginPath(); c.ellipse(0, 2, w * 0.5, w * 0.08, 0, 0, Math.PI * 2); c.fill();
      // açıklık
      c.fillStyle = T.ic;
      c.beginPath(); c.ellipse(0, -gy, w * 0.5, w * 0.1, 0, 0, Math.PI * 2); c.fill();
      // içindekiler
      icindekiler(c, b, w, gy);
    }
    c.setTransform(dpr, 0, 0, dpr, sx, sy);
  };

  const KAGIT_YER = (function () {
    const r = Y.tohumlu(77);
    const l = [];
    for (let i = 0; i < 16; i++) l.push({ x: (r() - 0.5) * 0.8, y: r(), r: 0.09 + r() * 0.06, tur: r() < 0.6 ? 0 : 1, renk: Y.sec ? ['#ffc857', '#3d7bf0', '#ff5fa2', '#8b5cf6', '#1fae78'][Math.floor(r() * 5)] : '#fff', a: r() * 6 });
    return l;
  })();

  function icindekiler(c, b, w, gy) {
    if (b.sayi <= 0) return;
    const f = Math.min(1.25, b.sayi / b.gorselKapasite);
    const adet = Math.min(KAGIT_YER.length, Math.ceil(f * 13));
    for (let i = 0; i < adet; i++) {
      const k = KAGIT_YER[i];
      const yukseklik = (f < 0.35 ? -0.02 : f < 1 ? 0.06 : 0.16) * w + k.y * f * w * 0.18;
      const x = k.x * w;
      const y = -gy - yukseklik;
      const r = k.r * w;
      if (k.tur === 0) {
        // buruşuk kâğıt topu
        c.fillStyle = '#f3f6fb';
        c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(120,130,160,0.55)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(x - r * 0.5, y - r * 0.2); c.lineTo(x + r * 0.1, y + r * 0.3); c.lineTo(x + r * 0.5, y - r * 0.1); c.stroke();
      } else {
        // minik dosya
        c.save(); c.translate(x, y); c.rotate(k.a);
        c.fillStyle = k.renk;
        Y.yuvarlakDik(c, -r, -r * 0.8, r * 2, r * 1.6, r * 0.3); c.fill();
        c.restore();
      }
    }
  }

  /* Ön kısım: gövde, ağız kenarı, yüz, kapak, rozet */
  C.cizOn = function (c, dpr, sx, sy) {
    for (const b of C.kutular) {
      const w = b.w, gy = b.h * 0.8;
      donusum(c, b, dpr, sx, sy);
      // gövde
      const g = c.createLinearGradient(-w / 2, 0, w / 2, 0);
      g.addColorStop(0, T.govde);
      g.addColorStop(0.32, T.govdeAcik);
      g.addColorStop(0.55, T.govde);
      g.addColorStop(1, T.govdeKoyu);
      c.fillStyle = g;
      govdeYol(c, w, gy);
      c.fill();
      // dikey oluklar
      c.strokeStyle = 'rgba(0,0,0,0.12)';
      c.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        c.beginPath();
        c.moveTo(i * w * 0.27, -gy + w * 0.12);
        c.lineTo(i * w * 0.21, -w * 0.08);
        c.stroke();
      }
      // ağız kenarı (önden)
      c.fillStyle = T.govdeKoyu;
      c.beginPath(); c.ellipse(0, -gy, w * 0.53, w * 0.1, 0, 0, Math.PI); c.fill();
      c.strokeStyle = T.govdeAcik; c.lineWidth = 2;
      c.beginPath(); c.ellipse(0, -gy, w * 0.53, w * 0.1, 0, 0.15, Math.PI - 0.15); c.stroke();

      // yüz
      yuz(c, b, w, gy);

      // kapak (sol arkadaki menteşe etrafında döner)
      c.save();
      const mx = -w * 0.53, my = -gy - w * 0.04;
      c.translate(mx, my);
      c.rotate(b.kapak.d);
      c.fillStyle = T.kapakKoyu;
      Y.yuvarlakDik(c, 0, -w * 0.11, w * 1.06, w * 0.15, w * 0.07); c.fill();
      c.fillStyle = T.kapak;
      Y.yuvarlakDik(c, 0, -w * 0.13, w * 1.06, w * 0.12, w * 0.06); c.fill();
      // sap
      c.fillStyle = T.kapakKoyu;
      Y.yuvarlakDik(c, w * 0.4, -w * 0.21, w * 0.26, w * 0.1, w * 0.05); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)';
      c.fillRect(w * 0.06, -w * 0.115, w * 0.9, w * 0.025);
      c.restore();

      // rozet (içindeki simge sayısı)
      if (b.sayi > 0) {
        const metin = Y.sayi(b.sayi);
        const fs = 12 * O.Masaustu.olcek;
        c.font = '800 ' + fs + 'px ' + A.tema.yaziTipi;
        const tw = Math.max(fs + 8, c.measureText(metin).width + 12);
        c.save();
        c.translate(w * 0.42, -gy - w * 0.05);
        c.scale(b.rozet.d, b.rozet.d);
        Y.yuvarlakDik(c, -tw / 2, -fs * 0.85, tw, fs * 1.7, fs * 0.85);
        c.fillStyle = b.sayi >= b.kapasite ? '#ff2d55' : T.rozet; c.fill();
        c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#ffffff';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(metin, 0, 0.5);
        c.restore();
      }
    }
    c.setTransform(dpr, 0, 0, dpr, sx, sy);
  };

  function yuz(c, b, w, gy) {
    const gozY = -gy * 0.56, gozX = w * 0.17;
    const rx = w * 0.095, ry = w * 0.12;
    const mutlu = b.mutlu > 0.15 && !b.bosaltiliyor;
    // yanaklar
    c.fillStyle = T.yanak;
    c.beginPath(); c.ellipse(-gozX - w * 0.05, gozY + ry * 1.4, w * 0.07, w * 0.04, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(gozX + w * 0.05, gozY + ry * 1.4, w * 0.07, w * 0.04, 0, 0, Math.PI * 2); c.fill();
    if (mutlu) {
      // mutlu gözler: ^ ^
      c.strokeStyle = T.goz; c.lineWidth = w * 0.035; c.lineCap = 'round';
      for (const sx of [-gozX, gozX]) {
        c.beginPath(); c.arc(sx, gozY + ry * 0.35, rx * 0.85, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
      }
    } else if (b.bosaltiliyor) {
      // > <
      c.strokeStyle = T.goz; c.lineWidth = w * 0.032; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-gozX - rx * 0.6, gozY - ry * 0.5); c.lineTo(-gozX + rx * 0.5, gozY); c.lineTo(-gozX - rx * 0.6, gozY + ry * 0.5); c.stroke();
      c.beginPath(); c.moveTo(gozX + rx * 0.6, gozY - ry * 0.5); c.lineTo(gozX - rx * 0.5, gozY); c.lineTo(gozX + rx * 0.6, gozY + ry * 0.5); c.stroke();
    } else {
      const kirp = b.kirpT > 0 ? 0.12 : 1;
      for (const sx of [-gozX, gozX]) {
        c.fillStyle = '#ffffff';
        c.beginPath(); c.ellipse(sx, gozY, rx, ry * kirp, 0, 0, Math.PI * 2); c.fill();
        if (kirp > 0.5) {
          c.fillStyle = T.goz;
          c.beginPath(); c.arc(sx + b.bakX * rx * 0.42, gozY + b.bakY * ry * 0.4, rx * 0.55, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ffffff';
          c.beginPath(); c.arc(sx + b.bakX * rx * 0.42 - rx * 0.18, gozY + b.bakY * ry * 0.4 - ry * 0.2, rx * 0.18, 0, Math.PI * 2); c.fill();
        }
      }
    }
    // ağız
    c.strokeStyle = T.goz; c.fillStyle = T.goz; c.lineWidth = w * 0.03; c.lineCap = 'round';
    const agY = -gy * 0.3;
    if (b.bosaltiliyor) {
      c.beginPath(); c.ellipse(0, agY, w * 0.05, w * 0.06, 0, 0, Math.PI * 2); c.fill();
    } else if (mutlu) {
      c.beginPath(); c.moveTo(-w * 0.09, agY - w * 0.02); c.quadraticCurveTo(0, agY + w * 0.13, w * 0.09, agY - w * 0.02); c.closePath(); c.fill();
    } else {
      c.beginPath(); c.arc(0, agY - w * 0.03, w * 0.06, Math.PI * 0.2, Math.PI * 0.8); c.stroke();
    }
  }
})();
