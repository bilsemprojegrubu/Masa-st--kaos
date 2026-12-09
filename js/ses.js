/* =====================================================================
   Masaüstü Kaosu – SES
   Bütün sesler hazır dosya kullanmadan, Web Audio API ile KODLA üretilir.
   Tüm sesler aynı müzikal tonda (Do majör) ve aynı "ses ailesinden":
   yumuşak sinüs/üçgen dalgalar + filtrelenmiş hışırtı.
   Sesler ortak bir sınırlayıcıdan geçer; 1000 klasör aynı anda çöpe girse
   bile ses patlamaz.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const Y = O.Y;

  const S = O.Ses = {
    ctx: null,
    ana: null, efekt: null, muzik: null, yankiGir: null,
    gurultuTampon: null,
    aktif: 0,
    son: {},           // kısıtlama için: ses adı -> son çalma zamanı (ms)
    zincirler: {},     // kombo merdiveni: zincir no -> kaçıncı nota
    sonNota: 0,
    kisik: false,
  };

  /* ---------- Kurulum (ilk tıklamada çağrılır, tarayıcı kuralı) ---------- */
  S.baslat = function () {
    if (S.ctx) {
      if (S.ctx.state === 'suspended' && !document.hidden) S.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      const c = S.ctx = new AC();
      // Ses sınırlayıcı (kompresör) + yumuşak kırpıcı: hiçbir zaman cızırdamasın
      const kmp = c.createDynamicsCompressor();
      kmp.threshold.value = -14; kmp.knee.value = 8; kmp.ratio.value = 12;
      kmp.attack.value = 0.002; kmp.release.value = 0.2;
      const kirp = c.createWaveShaper();
      const egri = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) { const x = (i / 1023) * 2 - 1; egri[i] = Math.tanh(x * 1.4) / Math.tanh(1.4); }
      kirp.curve = egri;

      S.ana = c.createGain();
      S.efekt = c.createGain();
      S.muzik = c.createGain();
      S.efekt.connect(S.ana);
      S.muzik.connect(S.ana);
      S.ana.connect(kmp); kmp.connect(kirp); kirp.connect(c.destination);

      // Hışırtı (beyaz gürültü) tamponu
      const uz = c.sampleRate * 2;
      S.gurultuTampon = c.createBuffer(1, uz, c.sampleRate);
      const d = S.gurultuTampon.getChannelData(0);
      for (let i = 0; i < uz; i++) d[i] = Math.random() * 2 - 1;

      // Küçük bir oda yankısı: sesleri "parlatır"
      const yanki = c.createConvolver();
      yanki.buffer = yankiUret(c, 1.5);
      S.yankiGir = c.createGain();
      S.yankiGir.gain.value = 0.32;
      S.yankiGir.connect(yanki); yanki.connect(S.efekt);

      S.ayarlariUygula();
    } catch (e) {
      S.ctx = null;
    }
  };

  function yankiUret(c, sure) {
    const uz = Math.floor(c.sampleRate * sure);
    const b = c.createBuffer(2, uz, c.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = b.getChannelData(k);
      for (let i = 0; i < uz; i++) {
        const t = i / uz;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3.2) * (i < 80 ? i / 80 : 1);
      }
    }
    return b;
  }

  S.ayarlariUygula = function () {
    if (!S.ctx) return;
    const a = O.Kayit && O.Kayit.veri ? O.Kayit.veri.ayarlar : null;
    const kapali = a ? a.sesKapali : false;
    const t = S.ctx.currentTime;
    S.ana.gain.cancelScheduledValues(t);
    S.ana.gain.setTargetAtTime(kapali || S.kisik ? 0 : A.ses.anaSes, t, 0.05);
    S.efekt.gain.setTargetAtTime(a ? a.efektSes : A.ses.efektSes, t, 0.05);
    S.muzik.gain.setTargetAtTime(a ? a.muzikSes : A.ses.muzikSes, t, 0.05);
  };

  /* Sekme arka plana geçince sesi kıs */
  S.kis = function (kis) {
    S.kisik = kis;
    if (!S.ctx) return;
    if (!kis && S.ctx.state === 'suspended') S.ctx.resume().catch(() => {});
    S.ayarlariUygula();
  };

  /* Aynı sesi çok sık çalmayı önler */
  function kisitla(ad, ms) {
    const simdi = performance.now();
    if (S.son[ad] && simdi - S.son[ad] < ms) return false;
    S.son[ad] = simdi;
    return true;
  }

  function hazir(oncelik) {
    if (!S.ctx || S.ctx.state !== 'running') return false;
    if (!oncelik && S.aktif >= A.ses.ayniAndaMaks) return false;
    return true;
  }

  function panAyarla(dugum, pan) {
    if (!pan || !S.ctx.createStereoPanner) return dugum;
    const p = S.ctx.createStereoPanner();
    p.pan.value = Y.sinirla(pan, -1, 1);
    dugum.connect(p);
    return p;
  }

  /* Temel ton: o = {frek, frek2, kayma, tip, sure, atak, ses, pan, gecikme, yanki, filtre, detune, oncelik, bus} */
  function ton(o) {
    if (!hazir(o.oncelik)) return;
    const c = S.ctx;
    const t0 = c.currentTime + (o.gecikme || 0);
    const atak = o.atak !== undefined ? o.atak : 0.005;
    const sure = o.sure || 0.1;
    const osc = c.createOscillator();
    osc.type = o.tip || 'sine';
    osc.frequency.setValueAtTime(o.frek, t0);
    if (o.frek2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.frek2), t0 + (o.kayma || sure));
    if (o.detune) osc.detune.setValueAtTime(o.detune, t0);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(o.ses || 0.2, t0 + atak);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + atak + sure);
    let son = osc;
    if (o.filtre) {
      const f = c.createBiquadFilter();
      f.type = o.filtre.tip || 'lowpass';
      f.frequency.setValueAtTime(o.filtre.frek, t0);
      if (o.filtre.frek2) f.frequency.exponentialRampToValueAtTime(o.filtre.frek2, t0 + atak + sure);
      f.Q.value = o.filtre.Q || 0.8;
      osc.connect(f); son = f;
    }
    son.connect(g);
    const cikis = panAyarla(g, o.pan);
    cikis.connect(o.bus || S.efekt);
    if (o.yanki) {
      const yg = c.createGain(); yg.gain.value = o.yanki;
      cikis.connect(yg); yg.connect(S.yankiGir);
    }
    osc.start(t0);
    osc.stop(t0 + atak + sure + 0.05);
    S.aktif++;
    osc.onended = () => { S.aktif--; try { cikis.disconnect(); } catch (e) { /* */ } };
  }

  /* Hışırtı: o = {sure, atak, ses, pan, gecikme, filtre:{tip, frek, frek2, Q}, yanki, oncelik} */
  function gurultu(o) {
    if (!hazir(o.oncelik)) return;
    const c = S.ctx;
    const t0 = c.currentTime + (o.gecikme || 0);
    const atak = o.atak !== undefined ? o.atak : 0.005;
    const sure = o.sure || 0.1;
    const kaynak = c.createBufferSource();
    kaynak.buffer = S.gurultuTampon;
    const f = c.createBiquadFilter();
    const fo = o.filtre || { tip: 'lowpass', frek: 2000 };
    f.type = fo.tip || 'lowpass';
    f.frequency.setValueAtTime(fo.frek, t0);
    if (fo.frek2) f.frequency.exponentialRampToValueAtTime(fo.frek2, t0 + atak + sure);
    f.Q.value = fo.Q || 0.8;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(o.ses || 0.1, t0 + atak);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + atak + sure);
    kaynak.connect(f); f.connect(g);
    const cikis = panAyarla(g, o.pan);
    cikis.connect(S.efekt);
    if (o.yanki) {
      const yg = c.createGain(); yg.gain.value = o.yanki;
      cikis.connect(yg); yg.connect(S.yankiGir);
    }
    kaynak.start(t0, Math.random() * 1.5);
    kaynak.stop(t0 + atak + sure + 0.05);
    S.aktif++;
    kaynak.onended = () => { S.aktif--; try { cikis.disconnect(); } catch (e) { /* */ } };
  }

  /* Müzikal nota (katmanlı, çan gibi) */
  function nota(m, o) {
    o = o || {};
    const f = Y.notaFrek(m);
    const ses = o.ses || 0.12;
    const sure = o.sure || 0.3;
    ton({ frek: f, tip: 'sine', sure, atak: o.atak || 0.004, ses, pan: o.pan, gecikme: o.gecikme, yanki: o.yanki !== undefined ? o.yanki : 0.35, oncelik: o.oncelik, detune: o.detune });
    ton({ frek: f * 2, tip: 'triangle', sure: sure * 0.4, atak: 0.003, ses: ses * 0.28, pan: o.pan, gecikme: o.gecikme, oncelik: o.oncelik, detune: o.detune });
    if (o.can !== false) ton({ frek: f * 2.76, tip: 'sine', sure: sure * 0.22, atak: 0.002, ses: ses * 0.16, pan: o.pan, gecikme: o.gecikme, oncelik: o.oncelik });
  }

  /* Yumuşak akor dolgusu (kutlamalarda) */
  function dolgu(notalar, o) {
    o = o || {};
    for (const m of notalar) {
      ton({ frek: Y.notaFrek(m), tip: 'sawtooth', sure: o.sure || 0.9, atak: o.atak || 0.06, ses: (o.ses || 0.05) / notalar.length * 2,
        gecikme: o.gecikme, filtre: { tip: 'lowpass', frek: o.parlaklik || 1800, frek2: 500, Q: 0.6 }, yanki: 0.5, oncelik: true, detune: Y.rast(-8, 8) });
    }
  }

  const sapma = (c) => Y.rast(-c, c); // küçük perde oynaması (ses yorgunluğuna karşı)

  /* ================= OYUN SESLERİ ================= */

  /* Kutu çizmeye başlama: çok hafif "fıs" */
  S.kutuBasla = function () {
    gurultu({ sure: 0.13, atak: 0.025, ses: 0.07, filtre: { tip: 'bandpass', frek: 1600, frek2: 3800, Q: 1.3 } });
    ton({ frek: 880 + sapma(40), frek2: 1320, kayma: 0.07, sure: 0.07, atak: 0.01, ses: 0.025 });
  };

  /* Simge kutuya girdi: yumuşak tık (kutudaki simge sayısıyla hafifçe tizleşir) */
  S.secim = function (kacinci, pan) {
    if (!kisitla('secim', A.ses.tikAraligiMs)) return;
    const f = 1350 + Math.min(kacinci, 60) * 14 + sapma(90);
    ton({ frek: f, frek2: f * 1.25, kayma: 0.025, sure: 0.045, atak: 0.002, ses: 0.055, pan });
    gurultu({ sure: 0.012, atak: 0.001, ses: 0.035, filtre: { tip: 'highpass', frek: 5500 }, pan });
  };

  /* Simge kutudan çıktı: daha pes, sönük tık */
  S.secimBirak = function (pan) {
    if (!kisitla('secimBirak', 45)) return;
    ton({ frek: 820 + sapma(40), frek2: 620, kayma: 0.04, sure: 0.05, atak: 0.003, ses: 0.035, pan });
  };

  /* Bırakma -> çöpe fırlatma: "vuuş" (atılan sayıya göre güçlenir) */
  S.firlat = function (adet, pan) {
    const g = Math.min(1, 0.4 + Math.log10(adet + 1) * 0.28);
    gurultu({ sure: 0.3, atak: 0.07, ses: 0.17 * g, filtre: { tip: 'bandpass', frek: 380, frek2: 2600, Q: 0.9 }, pan, oncelik: true });
    ton({ frek: 520 + sapma(30), frek2: 190, kayma: 0.25, sure: 0.25, atak: 0.03, ses: 0.045 * g, pan, oncelik: true });
    if (adet > 25) {
      gurultu({ sure: 0.45, atak: 0.12, ses: 0.12 * g, gecikme: 0.12, filtre: { tip: 'bandpass', frek: 260, frek2: 1800, Q: 0.7 }, pan: -pan * 0.5, oncelik: true });
    }
  };

  /* Boş kutu bırakıldı: yumuşak, sönük "pof" */
  S.bosKutu = function () {
    gurultu({ sure: 0.09, atak: 0.01, ses: 0.05, filtre: { tip: 'lowpass', frek: 900, frek2: 300 } });
    ton({ frek: 420, frek2: 300, kayma: 0.08, sure: 0.08, atak: 0.005, ses: 0.025, tip: 'triangle' });
  };

  /* Çöpe giriş: KOMBO MERDİVENİ (oyunun imza sesi) + "puf" + hafif bas */
  S.copGiris = function (zincirNo, pan) {
    const simdi = performance.now();
    let z = S.zincirler[zincirNo];
    if (!z) {
      z = S.zincirler[zincirNo] = { adim: 0, son: simdi };
      // eski zincirleri temizle
      for (const k in S.zincirler) if (simdi - S.zincirler[k].son > 6000) delete S.zincirler[k];
    }
    z.son = simdi;
    if (simdi - S.sonNota >= A.ses.notaAraligiMs) {
      S.sonNota = simdi;
      const mer = A.ses.komboMerdiveni;
      const L = mer.length, D = A.ses.merdivenDongu;
      const i = z.adim++;
      const m = i < L ? mer[i] : mer[L - D + ((i - L) % D)];
      nota(m, { ses: 0.13, sure: 0.28, pan, detune: sapma(8), oncelik: true });
    }
    if (kisitla('puf', 46)) {
      gurultu({ sure: 0.075, atak: 0.004, ses: 0.085, filtre: { tip: 'lowpass', frek: 1100 + sapma(200), frek2: 260 }, pan });
    }
    if (kisitla('copBas', 70)) {
      ton({ frek: 150 + sapma(10), frek2: 55, kayma: 0.09, sure: 0.1, atak: 0.003, ses: 0.13, pan });
    }
  };

  /* Kombo fanfarı: kademe 0 (küçük) … 3 (dev) */
  S.kombo = function (kademe, pan) {
    const diziler = [
      [72, 76, 79],
      [72, 76, 79, 84],
      [72, 76, 79, 84, 88],
      [72, 76, 79, 84, 88, 91, 96],
    ];
    const dizi = diziler[Y.sinirla(kademe, 0, 3)];
    const adim = [0.06, 0.055, 0.048, 0.042][kademe];
    dizi.forEach((m, i) => nota(m, { gecikme: i * adim, ses: 0.11 + kademe * 0.015, sure: 0.35 + kademe * 0.08, pan: pan * 0.5, oncelik: true }));
    const sonu = dizi.length * adim;
    if (kademe >= 1) {
      ton({ frek: Y.notaFrek(48), tip: 'sine', sure: 0.5, atak: 0.01, ses: 0.18, oncelik: true });
      nota(dizi[dizi.length - 1] + 12, { gecikme: sonu, ses: 0.07, sure: 0.5, oncelik: true });
    }
    if (kademe >= 2) {
      dolgu([60, 64, 67, 72], { gecikme: sonu * 0.6, sure: 0.9 + kademe * 0.2, ses: 0.06 + kademe * 0.01 });
      gurultu({ sure: 0.5, atak: 0.02, ses: 0.05, gecikme: sonu * 0.5, filtre: { tip: 'highpass', frek: 6000 }, yanki: 0.6, oncelik: true });
    }
    if (kademe >= 3) {
      ton({ frek: 95, frek2: 36, kayma: 0.6, sure: 0.7, atak: 0.005, ses: 0.32, oncelik: true });
      gurultu({ sure: 0.6, atak: 0.005, ses: 0.16, filtre: { tip: 'lowpass', frek: 900, frek2: 120 }, oncelik: true });
      for (let i = 0; i < 10; i++) {
        ton({ frek: Y.rast(2200, 4200), sure: 0.12, atak: 0.002, ses: 0.025, gecikme: sonu + i * 0.045, pan: Y.rast(-0.8, 0.8), oncelik: true, yanki: 0.6 });
      }
    }
  };

  /* Çöp kutusu boşaltma: kapak "tak" + tatmin edici "şırrrak" + kâğıt hışırtısı + sonda "çın" */
  S.copBosalt = function (sure, pan) {
    sure = sure || 1.5;
    ton({ frek: 320, frek2: 150, kayma: 0.06, sure: 0.07, atak: 0.002, ses: 0.12, pan, oncelik: true });
    gurultu({ sure: 0.05, atak: 0.001, ses: 0.08, filtre: { tip: 'bandpass', frek: 1300, Q: 2 }, pan, oncelik: true });
    gurultu({ sure: sure * 0.45, atak: 0.05, ses: 0.18, gecikme: 0.12, filtre: { tip: 'bandpass', frek: 3400, frek2: 520, Q: 1.6 }, pan, oncelik: true });
    const hisirti = 14;
    for (let i = 0; i < hisirti; i++) {
      gurultu({ sure: 0.018 + Math.random() * 0.02, atak: 0.001, ses: 0.05 + Math.random() * 0.04, gecikme: 0.15 + (i / hisirti) * sure * 0.6 + Math.random() * 0.03,
        filtre: { tip: 'bandpass', frek: Y.rast(1800, 5200), Q: 3 }, pan: pan + Y.rast(-0.2, 0.2), oncelik: true });
    }
    // aşağı inen sevimli "vuuup"
    ton({ frek: 700, frek2: 180, kayma: sure * 0.5, sure: sure * 0.5, atak: 0.04, ses: 0.04, gecikme: 0.15, tip: 'triangle', pan, oncelik: true });
    // bitişte temiz bir çan
    nota(84, { gecikme: sure * 0.92, ses: 0.1, sure: 0.6, pan, oncelik: true });
    nota(91, { gecikme: sure * 0.92 + 0.07, ses: 0.07, sure: 0.7, pan, oncelik: true });
  };

  /* Duvara çarpma: çok hafif "tok" */
  S.duvar = function (pan) {
    if (!kisitla('duvar', A.ses.duvarAraligiMs)) return;
    ton({ frek: 230 + sapma(50), frek2: 160, kayma: 0.04, sure: 0.045, atak: 0.002, ses: 0.022, pan, tip: 'triangle' });
  };

  /* Simgeler birbirine çarptı: minik "tık" */
  S.carpisma = function (pan) {
    if (!kisitla('carpisma', 90)) return;
    ton({ frek: 420 + sapma(80), frek2: 300, kayma: 0.03, sure: 0.035, atak: 0.002, ses: 0.018, pan, tip: 'triangle' });
  };

  /* Yeni simge belirdi: "pıt" */
  S.gelis = function (pan) {
    if (!kisitla('gelis', 38)) return;
    const f = 560 + sapma(120);
    ton({ frek: f, frek2: f * 1.6, kayma: 0.05, sure: 0.06, atak: 0.004, ses: 0.035, pan });
  };

  /* Dönüm noktası (sonsuz mod): yükselen akor */
  S.donumNoktasi = function () {
    [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => nota(m, { gecikme: i * 0.05, ses: 0.1, sure: 0.5, oncelik: true }));
    dolgu([60, 64, 67, 72], { gecikme: 0.3, sure: 1.4, ses: 0.07 });
    ton({ frek: Y.notaFrek(36), sure: 0.8, atak: 0.01, ses: 0.2, oncelik: true });
  };

  /* Havai fişek kalkışı ve patlaması */
  S.fisekKalkis = function (pan) {
    if (!kisitla('fisekKalkis', 60)) return;
    ton({ frek: 500, frek2: 1900, kayma: 0.5, sure: 0.5, atak: 0.05, ses: 0.025, pan, tip: 'sine', oncelik: true });
    gurultu({ sure: 0.45, atak: 0.05, ses: 0.03, filtre: { tip: 'highpass', frek: 3000 }, pan, oncelik: true });
  };
  S.fisekPatlama = function (pan) {
    if (!kisitla('fisekPatlama', 50)) return;
    gurultu({ sure: 0.5, atak: 0.003, ses: 0.16, filtre: { tip: 'lowpass', frek: 1400, frek2: 140 }, pan, yanki: 0.5, oncelik: true });
    ton({ frek: 110, frek2: 40, kayma: 0.3, sure: 0.35, atak: 0.003, ses: 0.16, pan, oncelik: true });
    for (let i = 0; i < 7; i++) {
      gurultu({ sure: 0.012, atak: 0.001, ses: 0.05, gecikme: 0.12 + Math.random() * 0.45, filtre: { tip: 'highpass', frek: 4500 }, pan: pan + Y.rast(-0.3, 0.3), oncelik: true });
    }
  };

  /* Bitiş şovu: parıltı (temizlik ışıltısı) */
  S.parilti = function () {
    for (let i = 0; i < 16; i++) {
      ton({ frek: Y.notaFrek(Y.sec([84, 86, 88, 91, 93, 96, 98, 100])), sure: 0.22, atak: 0.003, ses: 0.035,
        gecikme: i * 0.045 + Math.random() * 0.02, pan: -0.9 + (i / 16) * 1.8, yanki: 0.7, oncelik: true });
    }
    gurultu({ sure: 0.9, atak: 0.3, ses: 0.04, filtre: { tip: 'highpass', frek: 7000 }, yanki: 0.6, oncelik: true });
  };

  /* Çöp kutusu konfeti gibi patlıyor */
  S.patlama = function (pan) {
    gurultu({ sure: 0.45, atak: 0.002, ses: 0.26, filtre: { tip: 'lowpass', frek: 1600, frek2: 180 }, pan, yanki: 0.4, oncelik: true });
    ton({ frek: 130, frek2: 38, kayma: 0.35, sure: 0.4, atak: 0.002, ses: 0.3, pan, oncelik: true });
    gurultu({ sure: 0.7, atak: 0.01, ses: 0.07, gecikme: 0.05, filtre: { tip: 'highpass', frek: 5000 }, yanki: 0.6, oncelik: true });
  };

  /* Zafer melodisi (kodla üretilmiş, yükselen) */
  S.zaferMelodisi = function () {
    const m = [
      [67, 0.0, 0.18], [72, 0.13, 0.18], [76, 0.26, 0.18], [79, 0.39, 0.4],
      [76, 0.66, 0.16], [79, 0.79, 0.16], [84, 0.92, 1.1],
    ];
    m.forEach(([n, t, s]) => nota(n, { gecikme: t, ses: 0.14, sure: s + 0.25, oncelik: true, yanki: 0.45 }));
    dolgu([48, 55, 60, 64], { gecikme: 0.0, sure: 0.75, ses: 0.07 });
    dolgu([53, 57, 60, 65], { gecikme: 0.62, sure: 0.4, ses: 0.06 });
    dolgu([48, 55, 60, 64, 67, 72], { gecikme: 0.92, sure: 2.0, ses: 0.09, parlaklik: 2400 });
    ton({ frek: Y.notaFrek(36), sure: 1.8, atak: 0.02, ses: 0.22, gecikme: 0.92, oncelik: true });
    for (let i = 0; i < 12; i++) {
      ton({ frek: Y.notaFrek(Y.sec([96, 100, 103, 108])), sure: 0.15, atak: 0.002, ses: 0.025, gecikme: 1.0 + i * 0.08, pan: Y.rast(-0.9, 0.9), yanki: 0.8, oncelik: true });
    }
  };

  /* Yeni rekor: kısa parlak zafer */
  S.yeniRekor = function () {
    [79, 84, 88, 91].forEach((m, i) => nota(m, { gecikme: i * 0.07, ses: 0.12, sure: 0.35, oncelik: true }));
    nota(96, { gecikme: 0.3, ses: 0.1, sure: 0.9, oncelik: true });
  };

  /* Sayı sayma tıkırtısı (puan sayımında) */
  S.sayacTik = function (i) {
    if (!kisitla('sayacTik', 42)) return;
    ton({ frek: 1800 + (i || 0) * 30 + sapma(60), sure: 0.025, atak: 0.001, ses: 0.035 });
  };

  /* ================= ARAYÜZ SESLERİ ================= */
  S.arayuzUzeri = function () {
    if (!kisitla('arayuzUzeri', 50)) return;
    ton({ frek: 1250 + sapma(40), frek2: 1500, kayma: 0.03, sure: 0.035, atak: 0.003, ses: 0.022 });
  };
  S.arayuzTik = function () {
    if (!kisitla('arayuzTik', 40)) return;
    ton({ frek: 760, frek2: 560, kayma: 0.05, sure: 0.06, atak: 0.002, ses: 0.07, tip: 'triangle' });
    gurultu({ sure: 0.012, atak: 0.001, ses: 0.04, filtre: { tip: 'highpass', frek: 4000 } });
  };
  /* Pencere açılış "dıt-dıt" */
  S.pencereAc = function () {
    nota(76, { ses: 0.07, sure: 0.12, yanki: 0.2 });
    nota(83, { ses: 0.07, sure: 0.16, gecikme: 0.075, yanki: 0.2 });
  };
  S.pencereKapat = function () {
    nota(83, { ses: 0.05, sure: 0.1, yanki: 0.15 });
    nota(76, { ses: 0.05, sure: 0.14, gecikme: 0.06, yanki: 0.15 });
  };
  /* Duraklatma: yumuşak aşağı süzülme */
  S.duraklat = function () {
    ton({ frek: 660, frek2: 330, kayma: 0.18, sure: 0.2, atak: 0.01, ses: 0.05, tip: 'triangle', oncelik: true });
  };
  S.devam = function () {
    ton({ frek: 330, frek2: 660, kayma: 0.16, sure: 0.18, atak: 0.01, ses: 0.05, tip: 'triangle', oncelik: true });
  };
  /* Kaydırıcı / seçenek değişimi */
  S.kaydirici = function (oran) {
    if (!kisitla('kaydirici', 35)) return;
    ton({ frek: 500 + oran * 900, sure: 0.03, atak: 0.002, ses: 0.035 });
  };
})();
