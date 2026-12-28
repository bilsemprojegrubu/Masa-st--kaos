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

  /* Görünüş: '' (klasik) | altin | roket | karadelik | canavar. Galeri C.deneme ile geçici seçebilir. */
  C.deneme = '';
  C.skin = function () {
    if (C.deneme) return C.deneme;
    try { return O.Dogus && O.Kayit && O.Kayit.veri ? (O.Dogus.secili('cop') || '') : ''; } catch (e) { return ''; }
  };
  C.denemeSec = function (id) {
    C.deneme = id || '';
    if (O.Dogus && O.Dogus.gorunumUygula) O.Dogus.gorunumUygula();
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
      bozukT: 0, bozukSure: 0, kivilcimT: 0, // virüs girince bozulur, simge kabul etmez
      doluT: 0,                              // dolu kaldığı süre (endişeli yüz)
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
      const by = b.buyume || 1;   // Çöp Fırtınası: her seviyede biraz büyür
      b.w = A.cop.gen * o * by; b.h = A.cop.yuk * o * by;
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
      const dolu = b.sayi >= b.kapasite || (b.bosaltiliyor && !b.bosaltirkenKabul) || b.bozukT > 0;
      const d = Math.hypot(b.x - x, b.y - y) + (dolu ? 1e6 : 0);
      if (d < enD) { enD = d; en = b; }
    }
    return en || C.kutular[0];
  };

  /* E tuşu hangi kutuyu boşaltsın? Dolu olanlardan fareye en yakın olanı (fare ekranda değilse en dolu olanı).
     Hepsi boşsa fareye en yakın olan: boş kutu silkelenir. */
  C.tusKutuSec = function () {
    const M = O.Masaustu;
    if (C.kutular.length < 2) return C.kutular[0];
    const dolu = C.kutular.filter((b) => b.sayi > 0 && !b.bosaltiliyor);
    const havuz = dolu.length ? dolu : C.kutular;
    if (M.fare && M.fare.icerde) {
      let en = null, enD = Infinity;
      for (const b of havuz) { const d = Math.hypot(b.x - M.fare.x, b.y - M.fare.y); if (d < enD) { enD = d; en = b; } }
      return en;
    }
    return havuz.reduce((a, b) => (!a || b.sayi > a.sayi ? b : a), null);
  };

  C.gelenVar = function (v) { C.gelen = v; };

  /* Simge çöpe girdi. Kabul etmezse false döner. */
  C.al = function (b, s) {
    if (b.bozukT > 0) return false;
    if (b.sayi >= b.kapasite) return false;
    if (b.bosaltiliyor && !b.bosaltirkenKabul) return false;
    b.sayi++;
    if (s && s.tur === 'virus') C.boz(b, A.kaos.virusBozulma);
    // yutkunma: önce ezilir, sonra esneyerek toparlanır
    b.olY.h = Math.max(-4, b.olY.h - 3);
    b.olX.h = Math.min(4, b.olX.h + 2.2);
    b.mutlu = Math.min(0.6, b.mutlu + 0.3);
    b.rozet.h += 4;
    b.bosta = Y.rast(5, 9);
    b.yutT = 1;
    const sk = C.skin();
    if (sk) skinYut(b, sk);
    return true;
  };

  /* Görünüşe özel yutma efekti + sesi (kutu başına çok sık değil) */
  function skinYut(b, sk) {
    const E = O.Efekt, a = C.agiz(b), o = O.Masaustu.olcek, pan = E.pan(b.x);
    if (O.Ses && O.Ses.copOzel) O.Ses.copOzel(sk, pan);
    b.yutSay = (b.yutSay || 0) + 1;
    if (sk === 'roket') {
      E.patlat(b.x, b.y + 2, 6, { tip: E.TIP.KIVILCIM, hizMin: 60, hizMax: 200, yayilma: 0.9, aci: Math.PI / 2, omurMin: 0.2, omurMax: 0.45, boyutMin: 2, boyutMax: 4, renkler: ['#ffb347', '#ffe27a', '#ff6b3d'], yercekim: 80 });
      b.zipla.h -= 40 * o;
    } else if (sk === 'karadelik') {
      E.halka(a.x, a.y, { r1: 50 * o, sure: 0.4, renk: '#a35cff', kalinlik: 3 });
      E.patlat(a.x, a.y, 5, { tip: E.TIP.KIVILCIM, hizMin: 30, hizMax: 90, omurMin: 0.3, omurMax: 0.5, boyutMin: 1.5, boyutMax: 3, renkler: ['#c9a8ff', '#ffffff', '#7a4cff'], yercekim: -40 });
    } else if (sk === 'canavar') {
      E.patlat(a.x, a.y, 4, { tip: E.TIP.KIVILCIM, hizMin: 40, hizMax: 120, yayilma: Math.PI, aci: -Math.PI / 2, omurMin: 0.25, omurMax: 0.45, boyutMin: 2, boyutMax: 4, renkler: ['#c4f58a', '#7ac943', '#ffffff'], yercekim: 200 });
      if (b.yutSay % 5 === 0) E.yazi('ŞAPIR!', a.x, a.y - 30 * o, { boyut: 20 * o, renk: '#c4f58a', sure: 0.7, vy: -30, egim: Y.rast(-0.08, 0.08) });
      b.zipla.h -= 70 * o;
    } else if (sk === 'altin') {
      E.patlat(a.x, a.y, 4, { tip: E.TIP.YILDIZ, hizMin: 40, hizMax: 130, omurMin: 0.4, omurMax: 0.8, boyutMin: 4, boyutMax: 7, renkler: ['#ffe27a', '#ffffff', '#f2b705'], yercekim: 40 });
    }
  }

  /* Virüs girdi: çöp kutusu birkaç saniye bozulur (titrer, cızırdar, simge kabul etmez) */
  C.boz = function (b, sure) {
    b.bozukT = sure; b.bozukSure = sure; b.kivilcimT = 0;
    b.egim.h += Y.isaret() * 6; b.zipla.h -= 120 * O.Masaustu.olcek;
    b.olX.h += 3; b.olY.h -= 3;
    if (O.Ses) O.Ses.virusCopte(O.Efekt.pan(b.x));
    const E = O.Efekt, ag = C.agiz(b);
    E.patlat(ag.x, ag.y, 26, { tip: E.TIP.KIVILCIM, hizMin: 120, hizMax: 380, omurMin: 0.3, omurMax: 0.7, renkler: [A.tema.virus, '#d8ff9c', '#ffffff', A.tema.virusMor], yercekim: 300 });
    E.halka(ag.x, ag.y, { r1: 90 * O.Masaustu.olcek, sure: 0.4, renk: A.tema.virus, kalinlik: 4 });
    E.sars(0.3);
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
      // almayacak kutu (dolu ya da bozuk) kapağını açmaz: simge kapağa çarpıp seker
      // (bölüm sonu süpürmesinde her kutu alır)
      if (C.gelen !== 'topla' && (b.bozukT > 0 || b.sayi >= b.kapasite)) kapakHedef = 0;
      else if (C.gelen) kapakHedef = A.cop.kapakAcikAci;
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
      if (b.yutT > 0) b.yutT = Math.max(0, b.yutT - dt * 2.6);
      b.doluT = b.sayi >= b.kapasite ? b.doluT + dt : 0;

      // bozuk (virüs): ara sıra cızırtı + kıvılcım, sonunda "yeniden açılış" sesi
      if (b.bozukT > 0) {
        b.bozukT -= dt;
        b.kivilcimT -= dt;
        if (b.kivilcimT <= 0) {
          b.kivilcimT = Y.rast(0.22, 0.5);
          if (O.Ses) O.Ses.cizirti(O.Efekt.pan(b.x));
          b.egim.h += Y.isaret() * Y.rast(1.5, 3.5);
          const E = O.Efekt, ag = C.agiz(b);
          if (!E.azaltilmis()) E.patlat(ag.x + Y.rast(-b.w * 0.4, b.w * 0.4), ag.y + Y.rast(0, b.h * 0.5), 5, { tip: E.TIP.KIVILCIM, hizMin: 60, hizMax: 200, omurMin: 0.15, omurMax: 0.35, renkler: [A.tema.virus, '#ffffff'], yercekim: 200 });
        }
        if (b.bozukT <= 0) {
          b.bozukT = 0;
          b.olY.h += 3; b.mutlu = 0.9;
          if (O.Ses) O.Ses.copOnarildi(O.Efekt.pan(b.x));
          const E = O.Efekt, ag = C.agiz(b);
          E.patlat(ag.x, ag.y - 10, 12, { tip: E.TIP.YILDIZ, hizMin: 40, hizMax: 140, omurMin: 0.5, omurMax: 0.9, boyutMin: 4, boyutMax: 7, renkler: ['#ffffff', '#c6ffda'], yercekim: 30 });
          if (O.Masaustu.modOlay) O.Masaustu.modOlay('copOnarildi', b);
        }
      }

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
      if (!b.bosaltiliyor && !C.gelen && b.bozukT <= 0) {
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
          E.halka(ag.x, ag.y, { r1: 95 * M.olcek, sure: 0.45, renk: 'rgba(255,255,255,0.85)', kalinlik: 4 });
          b.zipla.h -= 190 * M.olcek;
          E.don(22);
          if (M.ruzgar) M.ruzgar(ag.x, ag.y, 260 * M.olcek, 1.4);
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
      clearTimeout(C._tusZamanlayici);   // fare tuşun ya da çöpün üstündeyken süre dolunca kapanmasın
      C._tusZaman = simdi;
      if (!C._tusAcik && b && !O.Masaustu.kutu.aktif && O.Cekirdek.oynaniyor() && !(O.Cekirdek.mod && O.Cekirdek.mod.bitti)) {
        C._tusAcik = true;
        C._tusKutu = b;
        C.tusYerlestir();
        tus.classList.add('acik');
      }
    } else if (C._tusAcik && simdi - C._tusZaman > A.cop.bosaltTusuGecikme) {
      C.tusGizle();
    }
  };

  /* Dokunmatikte fare üstüne gelme olmadığı için: çöpe dokununca "Boşalt" tuşu çıkar, 3 sn sonra kapanır.
     Dalga molasında da kendiliğinden çıkar (sure ile). */
  C.tusGoster = function (b, sure) {
    sure = sure || 3;
    const tus = document.getElementById('bosaltTusu');
    if (!tus || !b || !(b.sayi > 0) || b.bosaltiliyor) return;
    C._tusAcik = true;
    C._tusKutu = b;
    C._tusZaman = performance.now() / 1000 + sure - A.cop.bosaltTusuGecikme;   // bu süre dolmadan fare oynadı diye kapanmaz
    C.tusYerlestir();
    tus.classList.add('acik');
    clearTimeout(C._tusZamanlayici);
    C._tusZamanlayici = setTimeout(() => { if (C._tusAcik) C.tusGizle(); }, sure * 1000);
  };

  C.tusYerlestir = function () {
    const tus = document.getElementById('bosaltTusu');
    const b = C._tusKutu || C.kutular[0];
    if (!tus || !b) return;
    const w = tus.offsetWidth || 90;
    let left = b.x - w / 2;
    left = Y.sinirla(left, 6, O.Masaustu.W - w - 6);
    tus.style.left = left + 'px';
    // tuş çöpün üstüne konur (yüksekliği kadar pay bırakılır); yer yoksa çöpün altına
    const th = tus.offsetHeight || 32, ol = O.Masaustu.olcek;
    let top = b.y - b.h * 1.08 - th - 10 * ol;
    if (top < 6) top = b.y + 14 * ol;
    top = Y.sinirla(top, 6, Math.max(6, O.Masaustu.H - th - 6));
    tus.style.top = top + 'px';
  };

  C.tusGizle = function () {
    const tus = document.getElementById('bosaltTusu');
    C._tusAcik = false;
    clearTimeout(C._tusZamanlayici);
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
    let jx = 0;
    if (b.bozukT > 0 && !O.Efekt.azaltilmis()) jx = Math.sin(b.zaman * 61) * 2.2 + Math.sin(b.zaman * 23) * 1.2;
    c.setTransform(dpr, 0, 0, dpr, (b.x + jx) * dpr + sx, (b.y + b.zipla.d) * dpr + sy);
    c.rotate(b.egim.d * 0.12 + Math.sin(b.zaman * 1.7) * 0.004);
    c.scale(b.olX.d, b.olY.d);
  }

  /* Arka kısım: açıklık ve taşan çöpler (uçan simgeler bunun önünden geçer) */
  C.cizArka = function (c, dpr, sx, sy) {
    for (const b of C.kutular) {
      const w = b.w, gy = b.h * 0.8;
      donusum(c, b, dpr, sx, sy);
      const sk = C.skin();
      // gölge
      c.fillStyle = 'rgba(10,5,30,0.35)';
      c.beginPath(); c.ellipse(0, 2, w * 0.5, w * 0.08, 0, 0, Math.PI * 2); c.fill();
      if (sk) skinArka(c, b, w, gy, sk);
      // açıklık
      c.fillStyle = T.ic;
      c.beginPath(); c.ellipse(0, -gy, w * 0.5, w * 0.1, 0, 0, Math.PI * 2); c.fill();
      if (sk) skinAcik(c, b, w, gy, sk);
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

  /* ---------- Görünüşe özel çizimler ---------- */
  function ucgen(c, x1, y1, x2, y2, x3, y3) {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
  }

  /* Gövdenin arkasında kalanlar: kanat, alev, boynuz, disk (arka yarı) */
  function skinArka(c, b, w, gy, sk) {
    const az = O.Efekt.azaltilmis();
    if (sk === 'roket') {
      // alev: yutunca kısa süre uzar (yumuşak dalgalanma, yanıp sönme yok)
      const uz = w * (0.26 + (az ? 0 : 0.03 * Math.sin(b.zaman * 9)) + b.yutT * 0.3);
      c.fillStyle = '#ff7a2e';
      c.beginPath(); c.moveTo(-w * 0.17, -2); c.quadraticCurveTo(0, uz * 1.6, w * 0.17, -2); c.closePath(); c.fill();
      c.fillStyle = '#ffe27a';
      c.beginPath(); c.moveTo(-w * 0.09, -2); c.quadraticCurveTo(0, uz * 1.05, w * 0.09, -2); c.closePath(); c.fill();
      // kanatlar
      c.fillStyle = '#2f6fed';
      ucgen(c, -w * 0.38, -gy * 0.62, -w * 0.72, w * 0.06, -w * 0.36, -w * 0.02); c.fill();
      ucgen(c, w * 0.38, -gy * 0.62, w * 0.72, w * 0.06, w * 0.36, -w * 0.02); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)';
      ucgen(c, -w * 0.38, -gy * 0.62, -w * 0.5, -gy * 0.3, -w * 0.38, -gy * 0.34); c.fill();
    } else if (sk === 'canavar') {
      // boynuzlar
      c.fillStyle = '#f4efe2';
      ucgen(c, -w * 0.4, -gy - w * 0.02, -w * 0.3, -gy - w * 0.3, -w * 0.18, -gy - w * 0.03); c.fill();
      ucgen(c, w * 0.4, -gy - w * 0.02, w * 0.3, -gy - w * 0.3, w * 0.18, -gy - w * 0.03); c.fill();
    } else if (sk === 'karadelik') {
      // olay ufku diski: arka yarı (üstte, kutunun arkasında)
      disk(c, b, w, gy, true);
    }
  }

  /* Açıklığın içi: canavarın dili, karadeliğin dönen çekirdeği */
  function skinAcik(c, b, w, gy, sk) {
    const az = O.Efekt.azaltilmis();
    if (sk === 'canavar') {
      const sal = az ? 0 : Math.sin(b.zaman * 3) * w * 0.015;
      c.fillStyle = '#ff6b9a';
      c.beginPath(); c.ellipse(sal, -gy + w * 0.01 + b.yutT * w * 0.02, w * 0.24, w * 0.05 + b.yutT * w * 0.02, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(160,30,80,0.5)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(sal - w * 0.15, -gy + w * 0.01); c.lineTo(sal + w * 0.15, -gy + w * 0.01); c.stroke();
    } else if (sk === 'karadelik') {
      const g = c.createRadialGradient(0, -gy, 1, 0, -gy, w * 0.5);
      g.addColorStop(0, '#000'); g.addColorStop(0.6, '#05020f'); g.addColorStop(1, 'rgba(60,20,120,0.7)');
      c.fillStyle = g;
      c.beginPath(); c.ellipse(0, -gy, w * 0.5, w * 0.1, 0, 0, Math.PI * 2); c.fill();
    }
  }

  /* Karadeliğin dönen diski: arka yarı gövdenin arkasında, ön yarı önünde */
  function disk(c, b, w, gy, arka) {
    const az = O.Efekt.azaltilmis();
    const dk = az ? 0 : b.zaman * w * 0.55;
    c.save();
    c.translate(0, -gy);
    c.rotate(-0.12);
    c.lineCap = 'round';
    const gr = c.createLinearGradient(-w * 0.75, 0, w * 0.75, 0);
    gr.addColorStop(0, '#a35cff'); gr.addColorStop(0.5, '#ffb066'); gr.addColorStop(1, '#a35cff');
    c.strokeStyle = gr;
    c.globalAlpha = 0.75 + Math.min(0.25, b.yutT * 0.3);
    c.lineWidth = w * (0.07 + b.yutT * 0.03);
    c.setLineDash([w * 0.22, w * 0.07]); c.lineDashOffset = -dk;
    c.beginPath(); c.ellipse(0, 0, w * 0.72, w * 0.19, 0, arka ? Math.PI : 0, arka ? Math.PI * 2 : Math.PI); c.stroke();
    c.lineWidth = w * 0.03; c.globalAlpha = 0.6;
    c.setLineDash([w * 0.1, w * 0.12]); c.lineDashOffset = dk * 1.4;
    c.beginPath(); c.ellipse(0, 0, w * 0.6, w * 0.15, 0, arka ? Math.PI : 0, arka ? Math.PI * 2 : Math.PI); c.stroke();
    c.restore();
  }

  /* Gövdenin önünde: desenler, pencere, diş, parıltı, disk (ön yarı) */
  function skinOn(c, b, w, gy, sk) {
    const az = O.Efekt.azaltilmis();
    c.save();
    govdeYol(c, w, gy); c.clip();
    if (sk === 'altin') {
      // yavaşça kayan parlak şerit
      const px = ((b.zaman * 0.32) % 2.2 - 0.7) * w;
      const g = c.createLinearGradient(px - w * 0.2, 0, px + w * 0.2, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.save(); c.transform(1, 0, -0.35, 1, 0, 0); c.fillRect(px - w * 0.3, -gy, w * 0.6, gy); c.restore();
      c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-w * 0.44, -gy + w * 0.14); c.lineTo(-w * 0.35, -w * 0.1); c.stroke();
    } else if (sk === 'roket') {
      // pencere ve şerit
      c.fillStyle = 'rgba(255,255,255,0.9)';
      c.fillRect(-w, -gy * 0.2, w * 2, gy * 0.09);
      c.fillStyle = '#5ad0ff';
      c.beginPath(); c.arc(0, -gy * 0.62, w * 0.16, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#f4f4fb'; c.lineWidth = w * 0.045; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.7)';
      c.beginPath(); c.arc(-w * 0.05, -gy * 0.66, w * 0.045, 0, Math.PI * 2); c.fill();
    } else if (sk === 'karadelik') {
      // yıldız tozu ve dönen çizgiler
      c.strokeStyle = 'rgba(163,92,255,0.45)'; c.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const r = w * (0.18 + i * 0.14), d = az ? 0 : b.zaman * (0.4 - i * 0.1);
        c.beginPath(); c.arc(0, -gy * 0.5, r, d, d + 2.2); c.stroke();
      }
      c.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 6; i++) {
        const k = KAGIT_YER[i];
        c.beginPath(); c.arc(k.x * w * 0.9, -gy * (0.15 + k.y * 0.6), 1.2 + (i % 2), 0, Math.PI * 2); c.fill();
      }
    } else if (sk === 'canavar') {
      // benekler
      c.fillStyle = 'rgba(40,90,10,0.28)';
      c.beginPath(); c.arc(-w * 0.3, -gy * 0.3, w * 0.07, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(w * 0.28, -gy * 0.82, w * 0.055, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(w * 0.33, -gy * 0.28, w * 0.04, 0, Math.PI * 2); c.fill();
    }
    c.restore();

    if (sk === 'canavar') {
      // dişler: ağız kenarından sarkar; yutunca uzar (çene kapanır gibi)
      const boy = w * (0.075 + b.yutT * 0.07);
      c.fillStyle = '#fffdf2';
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1;
      const n = 7;
      for (let i = 0; i < n; i++) {
        const a = 0.28 + (Math.PI - 0.56) * (i / (n - 1));
        const x = Math.cos(a) * w * 0.5, y = -gy + Math.sin(a) * w * 0.095;
        const gen = w * 0.055;
        ucgen(c, x - gen, y, x + gen, y, x, y + boy * (i % 2 ? 0.8 : 1)); c.fill(); c.stroke();
      }
    } else if (sk === 'karadelik') {
      disk(c, b, w, gy, false);
    } else if (sk === 'altin') {
      // yavaş yanıp sönen küçük yıldız parıltıları (saniyede 1'den az)
      for (let i = 0; i < 3; i++) {
        const k = Math.pow(Math.max(0, Math.sin(b.zaman * 1.1 + i * 2.1)), 6);
        if (k < 0.05) continue;
        const x = [-w * 0.3, w * 0.25, w * 0.05][i], y = [-gy * 0.75, -gy * 0.4, -gy * 0.9][i];
        const r = w * 0.08 * (az ? 0.6 : k);
        c.fillStyle = '#fffbe0';
        c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.25, y - r * 0.25); c.lineTo(x + r, y); c.lineTo(x + r * 0.25, y + r * 0.25);
        c.lineTo(x, y + r); c.lineTo(x - r * 0.25, y + r * 0.25); c.lineTo(x - r, y); c.lineTo(x - r * 0.25, y - r * 0.25); c.closePath(); c.fill();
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
      const sk = C.skin();
      if (sk) skinOn(c, b, w, gy, sk);

      // bozuk: yeşil-mor parazit şeritleri (yavaş kayar, yanıp sönmez)
      if (b.bozukT > 0) {
        c.save();
        govdeYol(c, w, gy); c.clip();
        const g2 = Math.min(1, b.bozukT / 0.5);
        c.globalAlpha = 0.55 * g2;
        c.fillStyle = A.tema.virusMor; c.fillRect(-w, -gy, w * 2, gy);
        c.globalAlpha = 0.5 * g2;
        for (let i = 0; i < 6; i++) {
          const yy = -gy + ((i * gy / 6 + b.zaman * 26) % gy);
          c.fillStyle = i % 2 ? A.tema.virus : 'rgba(255,255,255,0.7)';
          c.fillRect(-w / 2 + Math.sin(b.zaman * 5 + i) * w * 0.08, yy, w, 2.2);
        }
        c.restore();
      }

      // yüz
      yuz(c, b, w, gy);

      // kapak (duvar tarafındaki menteşe etrafında döner: çöpün geldiği yana doğru açılır, uçan dosyayı kapatmaz)
      c.save();
      const mx = -w * 0.53, my = -gy - w * 0.04;
      if (String(b.kose).indexOf('sag') === 0) c.scale(-1, 1);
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

      // boşaltma halkası (uzun boşaltmalarda ne kadar kaldığı görünsün)
      if (b.bosaltiliyor && b.bosaltmaSuresi >= 2) {
        const p = Math.min(1, b.bosaltT / b.bosaltmaSuresi);
        c.save();
        c.translate(0, -gy - w * 0.62);
        c.lineCap = 'round';
        c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = w * 0.09;
        c.beginPath(); c.arc(0, 0, w * 0.2, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = '#ffffff'; c.lineWidth = w * 0.06;
        c.beginPath(); c.arc(0, 0, w * 0.2, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); c.stroke();
        c.restore();
      }
      // dolu: üstünde sallanan "!" balonu
      if (isFinite(b.kapasite) && b.sayi >= b.kapasite && !b.bosaltiliyor) {
        const t = Math.min(1, b.doluT * 4);
        c.save();
        c.translate(w * 0.05, -gy - w * 0.58 + Math.sin(b.zaman * 4) * 3);
        c.scale(Y.e.disGeri(t, 2), Y.e.disGeri(t, 2));
        c.fillStyle = '#ff3b5c';
        c.beginPath(); c.arc(0, 0, w * 0.16, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.moveTo(-w * 0.05, w * 0.12); c.lineTo(0, w * 0.24); c.lineTo(w * 0.06, w * 0.12); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, w * 0.16, 0, Math.PI * 2); c.stroke();
        c.fillStyle = '#fff';
        c.font = '900 ' + (w * 0.24) + 'px ' + A.tema.yaziTipi;
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('!', 0, 1);
        c.restore();
      }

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
    const mutlu = b.mutlu > 0.15 && !b.bosaltiliyor && b.bozukT <= 0;
    const bozuk = b.bozukT > 0;
    const endiseli = !bozuk && !b.bosaltiliyor && !mutlu && isFinite(b.kapasite) && b.sayi >= b.kapasite;
    // yanaklar
    c.fillStyle = T.yanak;
    c.beginPath(); c.ellipse(-gozX - w * 0.05, gozY + ry * 1.4, w * 0.07, w * 0.04, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(gozX + w * 0.05, gozY + ry * 1.4, w * 0.07, w * 0.04, 0, 0, Math.PI * 2); c.fill();
    if (bozuk) {
      // bozuk: x x gözler
      c.strokeStyle = T.goz; c.lineWidth = w * 0.035; c.lineCap = 'round';
      for (const sx of [-gozX, gozX]) {
        const r = rx * 0.75;
        c.beginPath(); c.moveTo(sx - r, gozY - r); c.lineTo(sx + r, gozY + r); c.moveTo(sx + r, gozY - r); c.lineTo(sx - r, gozY + r); c.stroke();
      }
    } else if (endiseli) {
      // endişeli: kocaman gözler, küçük göz bebekleri, kalkık kaşlar
      for (const sx of [-gozX, gozX]) {
        c.fillStyle = '#ffffff';
        c.beginPath(); c.ellipse(sx, gozY, rx * 1.1, ry * 1.12, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = T.goz;
        c.beginPath(); c.arc(sx + b.bakX * rx * 0.4, gozY + b.bakY * ry * 0.35, rx * 0.32, 0, Math.PI * 2); c.fill();
      }
      c.strokeStyle = T.goz; c.lineWidth = w * 0.025; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-gozX - rx, gozY - ry * 1.55); c.lineTo(-gozX + rx * 0.6, gozY - ry * 1.9); c.stroke();
      c.beginPath(); c.moveTo(gozX + rx, gozY - ry * 1.55); c.lineTo(gozX - rx * 0.6, gozY - ry * 1.9); c.stroke();
      // ter damlası
      c.fillStyle = '#9fe3ff';
      const td = gozX + rx * 1.6, ty = gozY - ry * 0.6 + (b.zaman * 14) % (ry * 1.6);
      c.beginPath(); c.moveTo(td, ty - w * 0.05); c.quadraticCurveTo(td + w * 0.04, ty + w * 0.02, td, ty + w * 0.03); c.quadraticCurveTo(td - w * 0.04, ty + w * 0.02, td, ty - w * 0.05); c.fill();
    } else if (mutlu) {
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
    if (b.bosaltiliyor || endiseli) {
      c.beginPath(); c.ellipse(0, agY, w * 0.05, w * 0.06, 0, 0, Math.PI * 2); c.fill();
    } else if (bozuk) {
      // dalgalı ağız
      c.beginPath();
      for (let i = 0; i <= 6; i++) c.lineTo(-w * 0.1 + i * w * 0.033, agY + (i % 2 ? w * 0.025 : -w * 0.01));
      c.stroke();
    } else if (mutlu) {
      c.beginPath(); c.moveTo(-w * 0.09, agY - w * 0.02); c.quadraticCurveTo(0, agY + w * 0.13, w * 0.09, agY - w * 0.02); c.closePath(); c.fill();
    } else {
      c.beginPath(); c.arc(0, agY - w * 0.03, w * 0.06, Math.PI * 0.2, Math.PI * 0.8); c.stroke();
    }
  }
})();
