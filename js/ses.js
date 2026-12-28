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
    sonrakiNota: 0,         // kombo merdiveninde sıradaki notanın çalacağı an (ms)
    kisik: false,
    _carpan: 1,        // o an çalan sesin düzey çarpanı (efekt galerisi ayarı)
    _perde: 0,         // o an çalan sesin perde kayması (yarım ses)
  };

  /* ---------- Kurulum (ilk tıklamada çağrılır, tarayıcı kuralı) ---------- */
  S.baslat = function () {
    if (S.ctx && S.ctx.state === 'closed') { S.ctx = null; kismalar = []; } // kapanmış ses sistemi yeniden kurulur (saati de baştan başlar)
    if (S.ctx) {
      if ((S.ctx.state === 'suspended' || S.ctx.state === 'interrupted') && !document.hidden) S.ctx.resume().catch(() => {});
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
      S.muzikGir = c.createGain();     // müzik notaları buraya girer
      S.muzikKisma = c.createGain();   // kutlamalarda müziği geri çeker
      S.muzikGir.connect(S.muzikKisma); S.muzikKisma.connect(S.muzik);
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
      S.muzikKontrol();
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
    S.muzik.gain.setTargetAtTime(a ? (a.muzikAcik === false ? 0 : a.muzikSes) : A.ses.muzikSes, t, 0.05);
    S.muzikKontrol();
  };

  /* Sekme arka plana geçince sesi kıs */
  S.kis = function (kis) {
    S.kisik = kis;
    if (!S.ctx) return;
    if (!kis && S.ctx.state !== 'running') S.ctx.resume().catch(() => {});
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
    if (S.kisik) return false;
    const ay = O.Kayit && O.Kayit.veri ? O.Kayit.veri.ayarlar : null;
    if (ay && ay.sesKapali) return false; // ses kapalıyken boşuna ses düğümü üretme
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
    if (o.muzik ? !(S.ctx && S.ctx.state === 'running') : !hazir(o.oncelik)) return;
    const c = S.ctx;
    const pk = o.muzik ? 1 : Math.pow(2, S._perde / 12);
    const sk = o.muzik ? 1 : S._carpan;
    if (sk <= 0.001) return;
    const t0 = c.currentTime + (o.gecikme || 0);
    const atak = o.atak !== undefined ? o.atak : 0.005;
    const sure = o.sure || 0.1;
    const osc = c.createOscillator();
    osc.type = o.tip || 'sine';
    osc.frequency.setValueAtTime(o.frek * pk, t0);
    if (o.frek2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.frek2 * pk), t0 + (o.kayma || sure));
    if (o.detune) osc.detune.setValueAtTime(o.detune, t0);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime((o.ses || 0.2) * sk, t0 + atak);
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
    cikis.connect(o.muzik ? S.muzikGir : (o.bus || S.efekt));
    if (o.yanki) {
      const yg = c.createGain(); yg.gain.value = o.yanki;
      cikis.connect(yg); yg.connect(S.yankiGir);
    }
    osc.start(t0);
    osc.stop(t0 + atak + sure + 0.05);
    if (!o.muzik) S.aktif++;
    osc.onended = () => { if (!o.muzik) S.aktif--; try { cikis.disconnect(); } catch (e) { /* */ } };
  }

  /* Hışırtı: o = {sure, atak, ses, pan, gecikme, filtre:{tip, frek, frek2, Q}, yanki, oncelik} */
  function gurultu(o) {
    if (!hazir(o.oncelik)) return;
    const c = S.ctx;
    const pk = Math.pow(2, S._perde / 12);
    const sk = S._carpan;
    if (sk <= 0.001) return;
    const t0 = c.currentTime + (o.gecikme || 0);
    const atak = o.atak !== undefined ? o.atak : 0.005;
    const sure = o.sure || 0.1;
    const kaynak = c.createBufferSource();
    kaynak.buffer = S.gurultuTampon;
    kaynak.loop = true; // kısa tampon bitince sesin erken sessizleşmesini önler
    const f = c.createBiquadFilter();
    const fo = o.filtre || { tip: 'lowpass', frek: 2000 };
    f.type = fo.tip || 'lowpass';
    f.frequency.setValueAtTime(Math.min(20000, fo.frek * pk), t0);
    if (fo.frek2) f.frequency.exponentialRampToValueAtTime(Math.min(20000, fo.frek2 * pk), t0 + atak + sure);
    f.Q.value = fo.Q || 0.8;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime((o.ses || 0.1) * sk, t0 + atak);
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

  /* Video filmleri (js/video/) kendi seslerini bu üreticilerle kurar */
  S.ham = { ton, gurultu, nota };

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

  /* Önemli dosya seçim kutusuna girdi: alçalan yumuşak ses, "bunu bırakma" der. Çaldıysa true döner. */
  S.onemliGirdi = function (pan) {
    if (!kisitla('onemliGirdi', 400)) return false;
    ton({ frek: 440, frek2: 330, kayma: 0.08, tip: 'triangle', sure: 0.12, atak: 0.008, ses: 0.07, pan, oncelik: true });
    return true;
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

  /* Kutu bırakıldığı an: elde hissedilen kısa "tak" (simge çoğaldıkça toklaşır) */
  S.kopus = function (adet, pan) {
    const g = Math.min(1, 0.35 + adet * 0.09);
    ton({ frek: 190 - Math.min(70, adet * 7), frek2: 62, kayma: 0.06, sure: 0.09, atak: 0.001, ses: 0.16 * g, pan, oncelik: true });
    ton({ frek: 620 - Math.min(160, adet * 16), frek2: 330, kayma: 0.05, sure: 0.07, atak: 0.001, ses: 0.1 * g, tip: 'triangle', pan, oncelik: true }); // telefon hoparlöründen de duyulan gövde
    gurultu({ sure: 0.03, atak: 0.001, ses: 0.13 * g, filtre: { tip: 'bandpass', frek: 2300, frek2: 1200, Q: 0.8 }, pan, oncelik: true });
  };

  /* Masaüstü taşmaktan döndü: derin bir nefes gibi inen hava + sıcak akor */
  S.ferah = function () {
    gurultu({ sure: 0.7, atak: 0.12, ses: 0.07, filtre: { tip: 'lowpass', frek: 2400, frek2: 380 }, oncelik: true });
    dolgu([55, 60, 64, 67], { gecikme: 0.12, sure: 1.1, ses: 0.06 });
    nota(79, { gecikme: 0.2, ses: 0.07, sure: 0.6, oncelik: true });
  };

  /* Kaos'ta bir dalga atlatıldı: kısa, rahatlatan üç nota */
  S.dalgaBitti = function () {
    [67, 72, 76].forEach((m, i) => nota(m, { gecikme: i * 0.09, ses: 0.1, sure: 0.45, oncelik: true }));
    dolgu([48, 55, 60], { gecikme: 0.18, sure: 0.9, ses: 0.05 });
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
      // seri sürüyorsa merdiven baştan başlamaz: her atış bir öncekinden bir basamak yukarıdan çalar
      z = S.zincirler[zincirNo] = { adim: S.merdivenBasamak(S.merdivenBas || 0), son: simdi };
      // eski zincirleri temizle
      for (const k in S.zincirler) if (simdi - S.zincirler[k].son > 6000) delete S.zincirler[k];
    }
    z.son = simdi;
    // aynı anda inenlerin notaları sıraya girer: hepsi tek tek duyulur
    const bekle = Math.max(0, S.sonrakiNota - simdi);
    if (bekle <= A.ses.notaGecikmeMs) {
      S.sonrakiNota = simdi + bekle + A.ses.notaAraligiMs;
      S.sonMerdivenNotasi = merdivenNotasi(z.adim++);
      nota(S.sonMerdivenNotasi, { gecikme: bekle / 1000, ses: 0.13, sure: 0.28, pan, detune: sapma(8), oncelik: true });
    }
    if (kisitla('puf', 46)) {
      gurultu({ sure: 0.075, atak: 0.004, ses: 0.085, filtre: { tip: 'lowpass', frek: 1100 + sapma(200), frek2: 260 }, pan });
    }
    if (kisitla('copBas', 70)) {
      ton({ frek: 150 + sapma(10), frek2: 55, kayma: 0.09, sure: 0.1, atak: 0.003, ses: 0.11, pan });
      // telefon hoparlörü 150 Hz'i zor çalar: aynı vuruşun orta sesi
      ton({ frek: 520, frek2: 260, kayma: 0.07, sure: 0.09, atak: 0.003, ses: 0.08, tip: 'triangle', pan });
    }
  };
  /* Merdivenin i. basamağının notası. Tepeyi geçince son basamaklarda inip çıkar, baştan atlamaz */
  function merdivenNotasi(i) {
    const mer = A.ses.komboMerdiveni, L = mer.length, D = A.ses.merdivenDongu - 1;
    if (i < L) return mer[i];
    const k = (i - (L - 1)) % (2 * D);
    return mer[L - 1 - (k <= D ? k : 2 * D - k)];
  }
  /* Serideki n. atışın başlayacağı basamak: önce birer birer çıkar, sonra bir ezgi gibi gezinir */
  S.merdivenBasamak = function (n) {
    const tavan = A.ses.komboMerdiveni.length - A.ses.merdivenDongu, c = A.ses.merdivenCumle;
    return n <= tavan ? n : c[(n - tavan - 1) % c.length];
  };
  /* Sıradaki notaların bitmesine kaç saniye var: kutlama sesi onların üstüne binmesin */
  function notaKuyrugu() { return Math.max(0, S.sonrakiNota - performance.now()) / 1000; }
  /* Üç dört çöplük atışın son notasına küçük bir vurgu (daha büyüğünü kombo sesi kutlar) */
  S.zincirSonu = function (pan) {
    if (!S.sonMerdivenNotasi) return;
    nota(S.sonMerdivenNotasi + 12, { gecikme: Math.max(0, notaKuyrugu() - A.ses.notaAraligiMs / 1000), ses: 0.06, sure: 0.4, pan, oncelik: true, yanki: 0.3 });
  };
  /* Seri basamağı: kombo fanfarına benzemeyen, sakin iki notalı çan. Basamak büyüdükçe tizleşir */
  S.seriBasamak = function (i, pan, gecikme) {
    const kokler = [67, 69, 72, 74, 76, 79, 81], kok = kokler[Math.min(i, kokler.length - 1)];
    const g = (gecikme || 0) + notaKuyrugu();
    nota(kok, { gecikme: g, ses: 0.1, sure: 0.5, pan: pan * 0.5, oncelik: true, yanki: 0.3 });
    nota(kok + 7, { gecikme: g + 0.12, ses: 0.1, sure: 0.5, pan: pan * 0.5, oncelik: true, yanki: 0.3 });
    if (i >= kokler.length - 2) { S.muzikKis(1.2, 0.3); dolgu([60, 64, 67], { gecikme: g + 0.12, sure: 1.1, ses: 0.06 }); }
  };

  /* Çöp görünümüne özel yutma sesi: roket "fışş", kara delik "vuuum", canavar "şapır", altın "tıng" */
  S.copOzel = function (tur, pan) {
    if (!kisitla('copOzel', 75)) return;
    if (tur === 'roket') {
      gurultu({ sure: 0.22, atak: 0.02, ses: 0.08, filtre: { tip: 'highpass', frek: 900, frek2: 3600 }, pan });
      ton({ frek: 190, frek2: 80, kayma: 0.2, sure: 0.2, atak: 0.01, ses: 0.06, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 700 }, pan });
    } else if (tur === 'karadelik') {
      ton({ frek: 560, frek2: 45, kayma: 0.32, sure: 0.34, atak: 0.01, ses: 0.1, tip: 'sine', yanki: 0.3, pan });
      ton({ frek: 280, frek2: 30, kayma: 0.34, sure: 0.36, atak: 0.02, ses: 0.07, tip: 'triangle', pan });
    } else if (tur === 'canavar') {
      gurultu({ sure: 0.045, atak: 0.004, ses: 0.13, filtre: { tip: 'bandpass', frek: 1300, Q: 3 }, pan });
      ton({ frek: 170, frek2: 90, kayma: 0.07, sure: 0.08, atak: 0.004, ses: 0.09, tip: 'square', filtre: { tip: 'lowpass', frek: 600 }, pan });
      gurultu({ sure: 0.05, atak: 0.004, ses: 0.12, gecikme: 0.08, filtre: { tip: 'bandpass', frek: 800, Q: 3 }, pan });
      ton({ frek: 220, frek2: 120, kayma: 0.07, sure: 0.08, atak: 0.004, ses: 0.08, tip: 'square', gecikme: 0.08, filtre: { tip: 'lowpass', frek: 600 }, pan });
    } else if (tur === 'altin') {
      ton({ frek: 1568, sure: 0.4, atak: 0.003, ses: 0.07, yanki: 0.4, pan });
      ton({ frek: 2349, sure: 0.3, atak: 0.003, ses: 0.04, gecikme: 0.05, yanki: 0.4, pan });
    }
  };

  /* Zincir sürerken kademe atlama: kısa, parlak iki notalı "ding-ding" */
  S.kademeAtla = function (kademe, pan) {
    if (!kisitla('kademeAtla', 120)) return;
    const taban = 79 + kademe * 2;
    nota(taban, { ses: 0.1, sure: 0.22, pan: pan * 0.5, oncelik: true });
    nota(taban + 7, { gecikme: 0.07, ses: 0.1, sure: 0.3, pan: pan * 0.5, oncelik: true, yanki: 0.3 });
    nota(taban + 12, { gecikme: 0.14, ses: 0.07, sure: 0.35, pan: pan * 0.5, oncelik: true, yanki: 0.4 });
  };

  /* Kombo fanfarı: kademe 0 (küçük) … 3 (dev) */
  S.kombo = function (kademe, pan) {
    const diziler = [
      [72, 76, 79],
      [72, 76, 79, 84],
      [72, 76, 79, 84, 88],
      [72, 76, 79, 84, 88, 91, 96],
    ];
    const dizi = diziler[Y.sinirla(kademe, 0, 3)], g = notaKuyrugu();
    if (kademe >= 2) S.muzikKis(1.0 + kademe * 0.5, kademe >= 3 ? 0.1 : 0.3);
    const adim = [0.06, 0.055, 0.048, 0.042][kademe];
    dizi.forEach((m, i) => nota(m, { gecikme: g + i * adim, ses: 0.11 + kademe * 0.015, sure: 0.35 + kademe * 0.08, pan: pan * 0.5, oncelik: true }));
    const sonu = g + dizi.length * adim;
    if (kademe >= 1) {
      ton({ frek: Y.notaFrek(48), gecikme: g, tip: 'sine', sure: 0.5, atak: 0.01, ses: 0.18, oncelik: true });
      nota(dizi[dizi.length - 1] + 12, { gecikme: sonu, ses: 0.07, sure: 0.5, oncelik: true });
    }
    if (kademe >= 2) {
      dolgu([60, 64, 67, 72], { gecikme: sonu * 0.6, sure: 0.9 + kademe * 0.2, ses: 0.06 + kademe * 0.01 });
      gurultu({ sure: 0.5, atak: 0.02, ses: 0.05, gecikme: sonu * 0.5, filtre: { tip: 'highpass', frek: 6000 }, yanki: 0.6, oncelik: true });
    }
    if (kademe >= 3) {
      ton({ frek: 95, frek2: 36, gecikme: g, kayma: 0.6, sure: 0.7, atak: 0.005, ses: 0.32, oncelik: true });
      gurultu({ sure: 0.6, gecikme: g, atak: 0.005, ses: 0.16, filtre: { tip: 'lowpass', frek: 900, frek2: 120 }, oncelik: true });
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
    S.muzikKis(2.2, 0.2);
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

  /* ================= KAOS MODU SESLERİ ================= */

  /* Çöp dolu, simge geri sekti: yaylı "boing" + hafif uyarı */
  S.geriSekme = function (pan) {
    if (!kisitla('geriSekme', 90)) return;
    const f = 300 + sapma(30);
    ton({ frek: f, frek2: f * 2.3, kayma: 0.07, sure: 0.22, atak: 0.003, ses: 0.11, pan, tip: 'sine' });
    ton({ frek: f * 2.3, frek2: f * 1.5, kayma: 0.16, sure: 0.16, atak: 0.003, ses: 0.05, pan, tip: 'triangle', gecikme: 0.07 });
    if (kisitla('geriUyari', 600)) {
      ton({ frek: Y.notaFrek(70), sure: 0.1, atak: 0.004, ses: 0.05, gecikme: 0.12, tip: 'square', filtre: { tip: 'lowpass', frek: 1600 } });
      ton({ frek: Y.notaFrek(66), sure: 0.14, atak: 0.004, ses: 0.05, gecikme: 0.22, tip: 'square', filtre: { tip: 'lowpass', frek: 1600 } });
    }
  };

  /* Virüs çöpe girdi: elektrik cızırtısı + alçak vızıltı + bozuk "düt" */
  S.virusCopte = function (pan) {
    for (let i = 0; i < 9; i++) {
      gurultu({ sure: 0.025 + Math.random() * 0.03, atak: 0.001, ses: 0.12, gecikme: i * 0.045 + Math.random() * 0.02, filtre: { tip: 'bandpass', frek: Y.rast(2500, 7000), Q: 4 }, pan: pan + Y.rast(-0.2, 0.2), oncelik: true });
    }
    ton({ frek: 95, sure: 0.5, atak: 0.01, ses: 0.09, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 700, frek2: 200 }, pan, oncelik: true });
    ton({ frek: 620, frek2: 150, kayma: 0.35, sure: 0.38, atak: 0.005, ses: 0.07, tip: 'square', filtre: { tip: 'lowpass', frek: 2200 }, pan, oncelik: true, gecikme: 0.05 });
  };

  /* Bozuk çöp kutusunun ara sıra cızırdaması */
  S.cizirti = function (pan) {
    for (let i = 0; i < 3; i++) {
      gurultu({ sure: 0.015 + Math.random() * 0.02, atak: 0.001, ses: 0.05, gecikme: i * 0.03 + Math.random() * 0.02, filtre: { tip: 'bandpass', frek: Y.rast(3000, 6500), Q: 5 }, pan });
    }
  };

  /* Çöp kutusu kendine geldi: "yeniden açılış" çanı */
  S.copOnarildi = function (pan) {
    [72, 79, 84].forEach((m, i) => nota(m, { gecikme: i * 0.08, ses: 0.08, sure: 0.3, pan, oncelik: true }));
  };

  /* Virüse tek tık: "bzzt" (tek tıkla atılmaz, çift tıkla!) */
  S.virusTik = function (pan) {
    if (!kisitla('virusTik', 80)) return;
    ton({ frek: 180, sure: 0.09, atak: 0.003, ses: 0.07, tip: 'square', filtre: { tip: 'lowpass', frek: 1400 }, pan });
    gurultu({ sure: 0.05, atak: 0.002, ses: 0.05, filtre: { tip: 'bandpass', frek: 4200, Q: 3 }, pan });
  };

  /* ---- Bölüm dertleri ---- */
  /* Dert geldi: iki kısa kalın uyarı + yükselen gerilim */
  S.dertBasla = function () {
    nota(50, { ses: 0.16, sure: 0.16, oncelik: true }); nota(50, { gecikme: 0.2, ses: 0.16, sure: 0.16, oncelik: true });
    nota(56, { gecikme: 0.4, ses: 0.18, sure: 0.4, oncelik: true });
    ton({ frek: 300, frek2: 560, kayma: 0.7, sure: 0.8, atak: 0.05, ses: 0.05, tip: 'triangle', oncelik: true });
    ton({ frek: 90, frek2: 260, kayma: 0.7, sure: 0.8, atak: 0.05, ses: 0.07, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 900 }, oncelik: true });
  };
  /* Dert atlatıldı: rahatlatan çıkış */
  S.dertBitti = function () { [67, 71, 74, 79].forEach((m, i) => nota(m, { gecikme: i * 0.08, ses: 0.15, sure: i === 3 ? 0.6 : 0.2, oncelik: true })); };
  /* Yetişilemedi: boş ver der gibi iki nota */
  S.dertKacti = function () { nota(62, { ses: 0.12, sure: 0.2 }); nota(57, { gecikme: 0.18, ses: 0.12, sure: 0.4 }); };
  /* Yedek diskte dosya bulundu: disk tıkırtısı + merak notası */
  S.yedekBulundu = function () { for (let i = 0; i < 3; i++) ton({ frek: 180 + i * 40, sure: 0.05, atak: 0.002, ses: 0.09, tip: 'square', filtre: { tip: 'lowpass', frek: 1400 }, gecikme: i * 0.07 }); nota(72, { gecikme: 0.28, ses: 0.12, sure: 0.18 }); nota(79, { gecikme: 0.4, ses: 0.12, sure: 0.35 }); };
  /* dert sesi: kardes */
  /* Kardeş geldi: masum ıslık (her dönüşte biraz daha tiz) */
  S.kardesGeldi = function (pan, n) { [76, 73, 78].forEach((m, i) => { const f = Y.notaFrek(m + (n || 0)); ton({ frek: f * 0.97, frek2: f, kayma: 0.05, sure: 0.12, atak: 0.02, ses: 0.07, pan, gecikme: i * 0.13, oncelik: true }); }); };
  /* Dosyayı kaptı: "hop" */
  S.kardesTuttu = function (pan) { ton({ frek: 300, frek2: 640, kayma: 0.08, sure: 0.12, atak: 0.003, ses: 0.12, tip: 'triangle', pan, oncelik: true }); gurultu({ sure: 0.04, atak: 0.001, ses: 0.05, filtre: { tip: 'bandpass', frek: 1600, Q: 1 }, pan }); };
  /* Yakalandı: ciyaklama, kıkırdama, tıpır tıpır kaçış */
  S.kardesKacti = function (pan, n) {
    const k = 1 + (n || 0) * 0.05;
    ton({ frek: 950 * k, frek2: 1750 * k, kayma: 0.12, sure: 0.2, atak: 0.005, ses: 0.1, tip: 'triangle', pan, oncelik: true });
    for (let i = 0; i < 4; i++) ton({ frek: (1380 - i * 70) * k, frek2: (1120 - i * 70) * k, kayma: 0.06, sure: 0.075, atak: 0.005, ses: 0.075, tip: 'triangle', pan, gecikme: 0.24 + i * 0.105, oncelik: true });
    for (let i = 0; i < 6; i++) gurultu({ sure: 0.03, atak: 0.001, ses: 0.05, filtre: { tip: 'bandpass', frek: i % 2 ? 900 : 700, Q: 2 }, pan, gecikme: 0.2 + i * 0.09 });
  };
  /* Kıl payı kaçtı: kısa "hi-hi" */
  S.kardesIska = function (pan) { for (let i = 0; i < 2; i++) ton({ frek: 1300, frek2: 1080, kayma: 0.05, sure: 0.07, atak: 0.004, ses: 0.06, tip: 'triangle', pan, gecikme: i * 0.1 }); };
  /* Pes etti: ciyaklama ve inen "of of of" */
  S.kardesPes = function (pan) {
    ton({ frek: 1100, frek2: 1800, kayma: 0.1, sure: 0.16, atak: 0.005, ses: 0.09, tip: 'triangle', pan, oncelik: true });
    [520, 440, 330].forEach((f, i) => ton({ frek: f * 1.12, frek2: f, kayma: 0.16, sure: i === 2 ? 0.4 : 0.18, atak: 0.02, ses: 0.1, tip: 'triangle', pan, gecikme: 0.3 + i * 0.22, oncelik: true }));
  };
  /* dert sesi: kopyala */
  S.yapistir = function (pan) { ton({ frek: 620, frek2: 880, kayma: 0.05, sure: 0.07, atak: 0.002, ses: 0.08, tip: 'triangle', pan }); };
  /* dert sesi: elektrik */
  /* Kesinti: şalter "tak" + sönen uğultu */
  S.elektrikKesildi = function () {
    gurultu({ sure: 0.05, atak: 0.001, ses: 0.2, filtre: { tip: 'bandpass', frek: 1500, Q: 1.5 }, oncelik: true });
    ton({ frek: 210, frek2: 26, kayma: 1.1, sure: 1.2, atak: 0.01, ses: 0.16, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 1100, frek2: 90 }, oncelik: true });
    ton({ frek: 900, frek2: 60, kayma: 0.9, sure: 0.9, atak: 0.01, ses: 0.04, oncelik: true });
  };
  /* Fener düğmesi: çift tık */
  S.fenerAc = function () { [2600, 3400].forEach((frek, i) => gurultu({ sure: 0.025, atak: 0.001, ses: 0.16, filtre: { tip: 'bandpass', frek, Q: 3 }, gecikme: i * 0.07, oncelik: true })); };
  /* Işığa yakalanan göz: minik şaşkın "hi?" */
  S.gozYakalandi = function (pan) { if (kisitla('goz', 260)) ton({ frek: 760 + sapma(80), frek2: 1240, kayma: 0.07, sure: 0.08, atak: 0.004, ses: 0.05, tip: 'triangle', pan }); };
  /* Elektrik geldi: şalter + yükselip oturan şebeke uğultusu */
  S.elektrikGeldi = function () {
    gurultu({ sure: 0.06, atak: 0.001, ses: 0.22, filtre: { tip: 'bandpass', frek: 1100, Q: 1.5 }, oncelik: true });
    ton({ frek: 40, frek2: 200, kayma: 0.5, sure: 0.9, atak: 0.03, ses: 0.15, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 260, frek2: 1200 }, oncelik: true });
    ton({ frek: 100, sure: 1.1, atak: 0.25, ses: 0.1, tip: 'triangle', oncelik: true }); ton({ frek: 200, sure: 0.9, atak: 0.3, ses: 0.05, oncelik: true });
  };
  /* dert sesi: paylasim */
  /* Öğretmen bir şey isteyince: iki notalık çağrı + anlaşılmayan "vah vah vah" konuşma */
  S.payIstek = function (pan) {
    nota(76, { ses: 0.1, sure: 0.18, pan }); nota(72, { gecikme: 0.13, ses: 0.1, sure: 0.28, pan });
    [250, 300, 235, 285, 220].forEach((f, i) => ton({ frek: f, frek2: f * 1.18, kayma: 0.07, sure: 0.12, atak: 0.02, ses: 0.06, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 750 }, pan, gecikme: 0.4 + i * 0.14 }));
  };
  /* İstenen dosya sayıldı: oran büyüdükçe tizleşen tık */
  S.paySay = function (oran, pan) { nota(74 + Math.round(oran * 9), { ses: 0.12, sure: 0.16, pan, oncelik: true }); };
  /* Tur bitti: memnun "hı-hı" + yükselen üçlü */
  S.payOnay = function (tur) { [67, 71, 74].forEach((m, i) => nota(m + tur * 2, { gecikme: i * 0.08, ses: 0.13, sure: 0.3, oncelik: true })); [230, 290].forEach((f, i) => ton({ frek: f, frek2: f * 1.1, kayma: 0.1, sure: 0.14, atak: 0.02, ses: 0.06, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 650 }, gecikme: 0.36 + i * 0.17 })); };
  /* Öğretmen ekrana döndü, kaşı kalktı: soru soran "hımmm?" */
  S.payKas = function () { ton({ frek: 190, frek2: 330, kayma: 0.5, sure: 0.6, atak: 0.05, ses: 0.1, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 600 }, oncelik: true }); };
  /* dert sesi: pencereler */
  /* Pencere açıldı: kısa, tok "dıt"; hep aynı perdede olmasın diye sırayla değişir */
  S.pencereAcildi = function (sira, pan) {
    const f = [330, 392, 349, 440][sira % 4];
    ton({ frek: f, sure: 0.07, atak: 0.002, ses: 0.1, tip: 'triangle', pan });
    ton({ frek: f * 1.5, sure: 0.1, atak: 0.002, ses: 0.07, tip: 'triangle', gecikme: 0.06, pan });
  };
  /* Pencere patladı: "pat" + nota; art arda kapatınca nota yükselir */
  S.pencereKapandi = function (seri, pan) {
    const m = 67 + [0, 2, 4, 7, 9, 12, 14, 16, 19][Math.min(8, seri || 0)];
    gurultu({ sure: 0.07, atak: 0.001, ses: 0.2, filtre: { tip: 'bandpass', frek: 1700, frek2: 500, Q: 0.9 }, pan, oncelik: true });
    ton({ frek: 300, frek2: 90, kayma: 0.07, sure: 0.09, atak: 0.001, ses: 0.18, pan, oncelik: true });
    nota(m, { gecikme: 0.02, ses: 0.14, sure: 0.22, pan, oncelik: true });
  };
  /* Kaçak pencere zıpladı: yukarı kayan "vıyt" */
  S.pencereKacti = function (pan) {
    ton({ frek: 260, frek2: 900, kayma: 0.14, sure: 0.16, atak: 0.004, ses: 0.14, tip: 'triangle', pan, oncelik: true });
    gurultu({ sure: 0.14, atak: 0.02, ses: 0.07, filtre: { tip: 'bandpass', frek: 900, frek2: 2600, Q: 1 }, pan });
  };
  /* İkiye bölündü: iki kısa "plop" */
  S.pencereBolundu = function (pan) { [0, 1].forEach((i) => ton({ frek: 420 + i * 140, frek2: 760 + i * 200, kayma: 0.05, sure: 0.08, atak: 0.002, ses: 0.13, gecikme: 0.1 + i * 0.08, pan, oncelik: true })); };
  /* "Emin misin?": soru gibi yükselen iki nota */
  S.pencereSordu = function (kac, pan) { nota(62 + kac * 2, { ses: 0.1, sure: 0.12, pan }); nota(69 + kac * 2, { gecikme: 0.1, ses: 0.11, sure: 0.2, pan }); };
  /* El sallayıp küçülen pencere: alçalan yumuşak ses */
  S.pencereGitti = function (sira, pan) { ton({ frek: 620 - Math.min(6, sira) * 50, frek2: 240, kayma: 0.16, sure: 0.18, atak: 0.004, ses: 0.1, tip: 'triangle', pan }); };
  /* dert sesi: patron */
  /* Dev virüs indi: kalın "gulop" + yere oturma */
  S.patronGeldi = function (pan) {
    ton({ frek: 420, frek2: 90, kayma: 0.6, sure: 0.62, atak: 0.03, ses: 0.16, tip: 'triangle', pan, oncelik: true });
    ton({ frek: 95, frek2: 48, kayma: 0.22, sure: 0.36, atak: 0.004, ses: 0.3, gecikme: 0.62, pan, oncelik: true });
    gurultu({ sure: 0.16, atak: 0.003, ses: 0.12, gecikme: 0.62, filtre: { tip: 'lowpass', frek: 900, frek2: 200 }, pan, oncelik: true });
  };
  /* Çöpleri çevresine çekiyor: yükselen emme sesi + küçük tıklar */
  S.patronTopla = function (pan) {
    gurultu({ sure: 0.6, atak: 0.2, ses: 0.08, filtre: { tip: 'bandpass', frek: 400, frek2: 1900, Q: 1.6 }, pan, oncelik: true });
    for (let i = 0; i < 5; i++) ton({ frek: 300 + i * 70, frek2: 420 + i * 90, kayma: 0.05, sure: 0.07, atak: 0.002, ses: 0.07, gecikme: 0.25 + i * 0.12, pan, oncelik: true });
  };
  /* Kalkana vuruldu: tencere kapağı gibi "tınn" */
  S.patronKalkan = function (pan) {
    [1, 2.4, 3.9].forEach((k, i) => ton({ frek: 640 * k + sapma(8), tip: i ? 'sine' : 'triangle', sure: 0.5 - i * 0.12, atak: 0.001, ses: 0.1 / (i + 1), pan, oncelik: true }));
  };
  /* Kalkanı besleyen çöp gitti: cam çıtlaması, kalkan inceldikçe tizleşir */
  S.patronKopar = function (pan, oran) {
    const f = 700 + oran * 900;
    ton({ frek: f, frek2: f * 1.5, kayma: 0.05, sure: 0.12, atak: 0.002, ses: 0.1, tip: 'triangle', pan, oncelik: true });
    gurultu({ sure: 0.07, atak: 0.001, ses: 0.09, filtre: { tip: 'highpass', frek: 3000 }, pan, oncelik: true });
  };
  /* Kalkan düştü, başı döndü: cam şangırtısı + inen, titrek ıslık */
  S.patronSersem = function (pan) {
    gurultu({ sure: 0.3, atak: 0.001, ses: 0.14, filtre: { tip: 'highpass', frek: 2600 }, pan, oncelik: true });
    for (let i = 0; i < 4; i++) nota(88 - i * 3, { gecikme: 0.03 + i * 0.05, ses: 0.06, sure: 0.18, pan, oncelik: true });
    for (let i = 0; i < 6; i++) { const f = 900 - i * 95; ton({ frek: f, frek2: f * (i % 2 ? 1.18 : 0.8), kayma: 0.1, sure: 0.11, atak: 0.01, ses: 0.07, gecikme: 0.28 + i * 0.1, pan, oncelik: true }); }
  };
  /* Vuruş: tok lastik "pat"; canı azaldıkça tizleşir */
  S.patronVur = function (pan, oran) {
    const f = 170 + oran * 190 + sapma(10);
    ton({ frek: f * 1.7, frek2: f * 0.7, kayma: 0.08, sure: 0.11, atak: 0.001, ses: 0.26, tip: 'triangle', pan, oncelik: true });
    gurultu({ sure: 0.05, atak: 0.001, ses: 0.16, filtre: { tip: 'lowpass', frek: 1700, frek2: 500 }, pan, oncelik: true });
    ton({ frek: 620 + oran * 700, frek2: 900 + oran * 900, kayma: 0.06, sure: 0.07, atak: 0.002, ses: 0.05, gecikme: 0.03, pan, oncelik: true });
  };
  /* Şişme: balon gıcırtısı, yükselir */
  S.patronSis = function (pan, sure) {
    ton({ frek: 130, frek2: 620, kayma: sure, sure, atak: 0.05, ses: 0.13, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 700, frek2: 2200 }, pan, oncelik: true });
    for (let i = 0; i < 6; i++) ton({ frek: 500 + i * 130, frek2: 640 + i * 150, kayma: 0.05, sure: 0.06, atak: 0.004, ses: 0.05, gecikme: i * sure / 6.5, pan, oncelik: true });
  };
  /* Büyük patlama: "GÜM" + ıslak saçılma + damlalar */
  S.patronPatla = function (pan) {
    ton({ frek: 190, frek2: 32, kayma: 0.4, sure: 0.6, atak: 0.002, ses: 0.33, pan, oncelik: true });
    ton({ frek: 560, frek2: 150, kayma: 0.3, sure: 0.4, atak: 0.002, ses: 0.24, tip: 'triangle', pan, oncelik: true });
    gurultu({ sure: 0.5, atak: 0.002, ses: 0.32, filtre: { tip: 'lowpass', frek: 3600, frek2: 200 }, yanki: 0.35, pan, oncelik: true });
    for (let i = 0; i < 9; i++) { const f = Y.rast(500, 1500); ton({ frek: f, frek2: f * 1.8, kayma: 0.04, sure: 0.06, atak: 0.002, ses: 0.05, gecikme: 0.16 + i * 0.055, pan: Y.rast(-0.6, 0.6), oncelik: true }); }
  };
  /* Kaçış: "hıı!" + hızlanan ayak sesleri + uzaklaşan ıslık */
  S.patronKac = function (pan) {
    ton({ frek: 420, frek2: 880, kayma: 0.14, sure: 0.18, atak: 0.01, ses: 0.12, tip: 'triangle', pan, oncelik: true });
    for (let i = 0; i < 9; i++) ton({ frek: i % 2 ? 240 : 190, frek2: 110, kayma: 0.04, sure: 0.05, atak: 0.002, ses: 0.13 - i * 0.01, gecikme: 0.5 + i * 0.09, pan, oncelik: true });
    ton({ frek: 1200, frek2: 380, kayma: 0.7, sure: 0.75, atak: 0.05, ses: 0.05, gecikme: 0.6, pan, oncelik: true });
  };

  /* Virüs patladı: ıslak "pat" + vızıltının sönmesi + minik parıltı */
  S.virusPatla = function (pan) {
    gurultu({ sure: 0.18, atak: 0.002, ses: 0.22, filtre: { tip: 'lowpass', frek: 2400, frek2: 300 }, pan, oncelik: true });
    ton({ frek: 240, frek2: 60, kayma: 0.14, sure: 0.16, atak: 0.002, ses: 0.17, pan, oncelik: true });
    ton({ frek: 520, frek2: 260, kayma: 0.12, sure: 0.16, atak: 0.002, ses: 0.16, tip: 'triangle', pan, oncelik: true });
    ton({ frek: 900, frek2: 2400, kayma: 0.06, sure: 0.07, atak: 0.002, ses: 0.05, pan, tip: 'triangle', oncelik: true });
    ton({ frek: 140, frek2: 40, kayma: 0.4, sure: 0.4, atak: 0.01, ses: 0.05, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 600 }, pan, oncelik: true, gecikme: 0.04 });
    [88, 91, 96].forEach((m, i) => nota(m, { gecikme: 0.08 + i * 0.05, ses: 0.05, sure: 0.25, pan, oncelik: true }));
  };

  /* Kaçan çöp kaçmaya başladı: komik "vıııp" */
  S.kacis = function (pan) {
    if (!kisitla('kacis', 160)) return;
    const f = 900 + sapma(120);
    ton({ frek: f, frek2: f * 2.2, kayma: 0.09, sure: 0.11, atak: 0.003, ses: 0.06, pan, tip: 'sine' });
    ton({ frek: f * 1.5, frek2: f * 2.6, kayma: 0.06, sure: 0.07, atak: 0.003, ses: 0.035, pan, tip: 'triangle', gecikme: 0.09 });
  };

  /* Bölünmek üzere: hafif tik-tak */
  S.bolunmeTik = function (pan) {
    if (!kisitla('bolunmeTik', 120)) return;
    ton({ frek: 1300 + sapma(50), sure: 0.025, atak: 0.001, ses: 0.035, pan, tip: 'triangle' });
  };

  /* Bölünme: "pıt-pıt" iki pop */
  S.bolunme = function (pan) {
    for (let i = 0; i < 2; i++) {
      const f = 420 + i * 130 + sapma(30);
      ton({ frek: f, frek2: f * 1.9, kayma: 0.05, sure: 0.08, atak: 0.002, ses: 0.1, pan: pan + (i ? 0.15 : -0.15), gecikme: i * 0.09, oncelik: true });
      gurultu({ sure: 0.04, atak: 0.002, ses: 0.06, filtre: { tip: 'lowpass', frek: 1800 }, pan, gecikme: i * 0.09, oncelik: true });
    }
  };

  /* Önemli dosya çöpe gitti: komik panik ("ı-ıh!" iki inen nota + titrek "aaa") */
  S.onemliAtildi = function (pan) {
    S.muzikKis(1.6, 0.15);
    nota(76, { ses: 0.12, sure: 0.2, pan, oncelik: true, can: false });
    nota(71, { ses: 0.12, sure: 0.4, pan, gecikme: 0.18, oncelik: true, can: false });
    const t = { frek: 520, frek2: 260, kayma: 0.55, sure: 0.6, atak: 0.03, ses: 0.07, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 1800, frek2: 700 }, pan, oncelik: true, gecikme: 0.45 };
    ton(t); ton(Object.assign({}, t, { detune: 25, ses: 0.05 }));
    gurultu({ sure: 0.12, atak: 0.002, ses: 0.08, filtre: { tip: 'bandpass', frek: 900, Q: 2 }, pan, oncelik: true });
  };

  /* Dalga başlangıcı: kısa davul */
  S.dalgaBasla = function (son) {
    const vur = (t, f, ses) => { ton({ frek: f * 3, frek2: f * 1.8, kayma: 0.09, sure: 0.11, atak: 0.002, ses: ses * 0.5, tip: 'triangle', gecikme: t, oncelik: true }); ton({ frek: f, frek2: f * 0.45, kayma: 0.12, sure: 0.16, atak: 0.002, ses, gecikme: t, oncelik: true }); gurultu({ sure: 0.05, atak: 0.001, ses: ses * 0.35, gecikme: t, filtre: { tip: 'lowpass', frek: 2200 }, oncelik: true }); };
    vur(0, 170, 0.22); vur(0.11, 150, 0.18); vur(0.22, 130, 0.2);
    // trampet
    gurultu({ sure: 0.14, atak: 0.002, ses: 0.16, gecikme: 0.36, filtre: { tip: 'bandpass', frek: 2600, Q: 0.8 }, yanki: 0.3, oncelik: true });
    ton({ frek: 90, frek2: 45, kayma: 0.2, sure: 0.3, atak: 0.002, ses: 0.26, gecikme: 0.36, oncelik: true });
    if (son) { nota(79, { gecikme: 0.4, ses: 0.08, sure: 0.4, oncelik: true }); nota(84, { gecikme: 0.47, ses: 0.08, sure: 0.5, oncelik: true }); }
  };

  /* Doluluk kritik: kalp atışı (dolu-dolu), doluluk arttıkça biraz güçlenir */
  S.kalpAtisi = function (siddet) {
    const g = 0.12 + Y.sinirla(siddet, 0, 1) * 0.14;
    // telefon hoparlörü 62 Hz çalamaz: aynı vuruşun boğuk üst sesi
    const ust = (t, k) => ton({ frek: 420, frek2: 300, kayma: 0.1, sure: 0.12, atak: 0.004, ses: g * k, tip: 'square', filtre: { tip: 'lowpass', frek: 750, Q: 0.6 }, gecikme: t, oncelik: true });
    ust(0, 0.36); ust(0.2, 0.28);
    ton({ frek: 62, frek2: 42, kayma: 0.12, sure: 0.16, atak: 0.006, ses: g, oncelik: true });
    ton({ frek: 58, frek2: 40, kayma: 0.12, sure: 0.18, atak: 0.006, ses: g * 0.8, gecikme: 0.2, oncelik: true });
  };

  /* Bölüm başlangıcı: küçük yükselen fanfar */
  S.bolumBasla = function () {
    [67, 72, 76, 79].forEach((m, i) => nota(m, { gecikme: i * 0.09, ses: 0.1, sure: 0.35, oncelik: true }));
    dolgu([60, 64, 67], { gecikme: 0.3, sure: 0.8, ses: 0.05 });
  };

  /* Puan sayımı: her kalemde tıngırtı (kalem ilerledikçe tizleşir) */
  S.puanKalem = function (i) {
    const mer = [72, 74, 76, 79, 81, 84, 86];
    nota(mer[Y.sinirla(i, 0, mer.length - 1)], { ses: 0.1, sure: 0.3, oncelik: true });
    ton({ frek: 2600 + i * 120, sure: 0.05, atak: 0.001, ses: 0.03, oncelik: true });
  };
  /* Puan sayımı bitti: büyük akor */
  S.puanAkor = function () {
    S.muzikKis(2.4, 0.2);
    [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => nota(m, { gecikme: i * 0.03, ses: 0.09, sure: 0.9, oncelik: true }));
    dolgu([48, 55, 60, 64, 67, 72], { sure: 1.8, ses: 0.1, parlaklik: 2600 });
    ton({ frek: Y.notaFrek(36), sure: 1.4, atak: 0.01, ses: 0.22, oncelik: true });
  };

  /* Bölüm kaybı: komik "düşüş" (vah-vah-vah-vaaah) */
  S.bolumKaybi = function () {
    S.muzikKis(4, 0.0);
    const notalar = [[67, 0, 0.32], [66, 0.38, 0.32], [65, 0.76, 0.32], [64, 1.14, 1.1]];
    notalar.forEach(([m, t, sure]) => {
      const f = Y.notaFrek(m - 12);
      const o = { frek: f, frek2: f * 0.97, kayma: sure, sure, atak: 0.04, ses: 0.1, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 1400, frek2: 500, Q: 3 }, gecikme: t, oncelik: true };
      ton(o); ton(Object.assign({}, o, { detune: 18, ses: 0.06 }));
    });
    // son notada "vıyyy" titremesi
    for (let i = 0; i < 6; i++) ton({ frek: Y.notaFrek(52) * (i % 2 ? 0.985 : 1.015), sure: 0.12, atak: 0.02, ses: 0.04, tip: 'triangle', gecikme: 1.2 + i * 0.13, oncelik: true });
  };

  /* Masaüstü taşıyor: alçak gürleme */
  S.tasma = function () {
    gurultu({ sure: 1.6, atak: 0.2, ses: 0.16, filtre: { tip: 'lowpass', frek: 400, frek2: 120 }, oncelik: true });
    ton({ frek: 70, frek2: 40, kayma: 1.4, sure: 1.4, atak: 0.1, ses: 0.18, oncelik: true });
  };

  /* Güç kazanıldı: parlak "dıng" */
  S.gucKazan = function () {
    nota(84, { ses: 0.13, sure: 0.5, oncelik: true });
    nota(91, { ses: 0.1, sure: 0.7, gecikme: 0.07, oncelik: true });
    for (let i = 0; i < 6; i++) ton({ frek: Y.notaFrek(Y.sec([96, 100, 103])), sure: 0.1, atak: 0.002, ses: 0.025, gecikme: 0.1 + i * 0.05, pan: Y.rast(-0.6, 0.6), yanki: 0.6, oncelik: true });
  };
  /* Güç yuvaya girdi: yumuşak "tık" */
  S.gucYuva = function () {
    ton({ frek: 1400, frek2: 1900, kayma: 0.03, sure: 0.06, atak: 0.002, ses: 0.06, oncelik: true });
  };

  /* Güç kullanımı */
  S.gucKullan = function (tur) {
    if (tur === 'hepsiniSec') {
      // her şeyi süpüren yükselen "şşşııııp"
      gurultu({ sure: 0.55, atak: 0.25, ses: 0.2, filtre: { tip: 'bandpass', frek: 500, frek2: 5000, Q: 1.2 }, oncelik: true });
      for (let i = 0; i < 10; i++) ton({ frek: 900 + i * 160, sure: 0.04, atak: 0.002, ses: 0.035, gecikme: i * 0.035, pan: -0.8 + i * 0.16, oncelik: true });
      nota(84, { gecikme: 0.4, ses: 0.1, sure: 0.5, oncelik: true });
    } else if (tur === 'yavaslat') {
      // kaset yavaşlaması
      ton({ frek: 700, frek2: 140, kayma: 0.7, sure: 0.75, atak: 0.02, ses: 0.08, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 1600, frek2: 400 }, oncelik: true, yanki: 0.5 });
      ton({ frek: Y.notaFrek(60), frek2: Y.notaFrek(48), kayma: 0.7, sure: 0.8, atak: 0.02, ses: 0.08, oncelik: true, yanki: 0.6 });
      gurultu({ sure: 0.6, atak: 0.05, ses: 0.05, filtre: { tip: 'lowpass', frek: 900, frek2: 200 }, oncelik: true });
    } else if (tur === 'buyukKutu') {
      // genişleyen "vuuum" + akor
      ton({ frek: 120, frek2: 480, kayma: 0.45, sure: 0.5, atak: 0.03, ses: 0.14, tip: 'triangle', oncelik: true });
      [60, 67, 72, 79].forEach((m, i) => nota(m, { gecikme: 0.12 + i * 0.06, ses: 0.08, sure: 0.5, oncelik: true }));
      gurultu({ sure: 0.45, atak: 0.1, ses: 0.08, filtre: { tip: 'bandpass', frek: 300, frek2: 2400, Q: 1 }, oncelik: true });
    }
  };
  /* Yavaşlatma bitti: kaset hızlanması */
  S.yavaslatBitti = function () {
    ton({ frek: 160, frek2: 700, kayma: 0.4, sure: 0.42, atak: 0.02, ses: 0.07, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 600, frek2: 1800 }, oncelik: true });
  };
  /* Büyük Kutu bitti: büzülme */
  S.buyukKutuBitti = function () {
    ton({ frek: 480, frek2: 160, kayma: 0.3, sure: 0.32, atak: 0.01, ses: 0.08, tip: 'triangle', oncelik: true });
  };

  /* Öğretici ipucu: yumuşak iki nota */
  S.ipucu = function () {
    nota(79, { ses: 0.06, sure: 0.3, yanki: 0.5 });
    nota(84, { ses: 0.06, sure: 0.45, gecikme: 0.1, yanki: 0.5 });
  };
  /* Yeni simge türü tanıtımı: meraklı "ta-da?" */
  S.yeniTur = function () {
    nota(72, { ses: 0.09, sure: 0.2, oncelik: true });
    nota(79, { ses: 0.09, sure: 0.3, gecikme: 0.12, oncelik: true });
    nota(78, { ses: 0.08, sure: 0.5, gecikme: 0.3, oncelik: true });
  };
  /* Puan kazanıldı ("+120" uçan yazı ile) */
  S.puan = function (buyuk) {
    if (!kisitla('puan', 60)) return;
    ton({ frek: buyuk ? 2100 : 1700, frek2: buyuk ? 2800 : 2200, kayma: 0.05, sure: 0.06, atak: 0.002, ses: 0.035 });
  };

  /* ================= MİNİ OYUN SESLERİ ================= */

  /* Mini oyun penceresi açıldı: "dıt-dıt" + küçük merak notası */
  S.miniAc = function () {
    S.muzikKis(1.2, 0.35);
    nota(76, { ses: 0.09, sure: 0.12, yanki: 0.25, oncelik: true });
    nota(83, { ses: 0.09, sure: 0.18, gecikme: 0.08, yanki: 0.25, oncelik: true });
    nota(88, { ses: 0.06, sure: 0.3, gecikme: 0.17, yanki: 0.4, oncelik: true });
  };
  /* Mini oyun "Başla!" */
  S.miniBasla = function () {
    nota(72, { ses: 0.08, sure: 0.1, oncelik: true });
    nota(79, { ses: 0.1, sure: 0.25, gecikme: 0.09, oncelik: true });
    ton({ frek: 260, frek2: 900, kayma: 0.12, sure: 0.14, atak: 0.01, ses: 0.05, tip: 'triangle', oncelik: true });
  };
  /* Süre azalıyor: saat tıkı (son saniyelerde) */
  S.saatTik = function (son) {
    ton({ frek: son ? 1900 : 1500, sure: 0.035, atak: 0.001, ses: son ? 0.07 : 0.045, tip: 'square', filtre: { tip: 'bandpass', frek: 2200, Q: 3 }, oncelik: true });
  };
  /* Ayak sesi (anne geliyor): yakınlık 0–1 arttıkça güçlenir */
  S.ayakSesi = function (yakinlik, sol) {
    const g = 0.04 + Y.sinirla(yakinlik, 0, 1) * 0.16;
    const pan = sol ? -0.3 : 0.3;
    ton({ frek: 110 + sapma(8), frek2: 60, kayma: 0.07, sure: 0.09, atak: 0.003, ses: g, pan, oncelik: true });
    ton({ frek: 430 + sapma(25), frek2: 240, kayma: 0.05, sure: 0.06, atak: 0.002, ses: g * 0.5, tip: 'triangle', pan, oncelik: true }); // telefonda duyulan topuk
    gurultu({ sure: 0.05, atak: 0.002, ses: g * 0.45, filtre: { tip: 'lowpass', frek: 700 }, pan, oncelik: true });
  };
  /* Kapı vurma (kardeş): tok-tok-tok, sabırsızlık arttıkça hızlı */
  S.kapiVur = function (siddet) {
    const n = 2 + Math.round(Y.sinirla(siddet, 0, 1) * 2);
    const ara = 0.16 - Y.sinirla(siddet, 0, 1) * 0.06;
    for (let i = 0; i < n; i++) {
      ton({ frek: 180 + sapma(10), frek2: 110, kayma: 0.05, sure: 0.07, atak: 0.002, ses: 0.12 + siddet * 0.1, tip: 'triangle', gecikme: i * ara, filtre: { tip: 'lowpass', frek: 900 }, oncelik: true });
      gurultu({ sure: 0.03, atak: 0.001, ses: 0.07, gecikme: i * ara, filtre: { tip: 'bandpass', frek: 600, Q: 1.5 }, oncelik: true });
    }
  };
  /* Fırça / kalem: çizerken hafif hışırtı */
  S.firca = function (hiz) {
    if (!kisitla('firca', 55)) return;
    gurultu({ sure: 0.06, atak: 0.01, ses: 0.02 + Math.min(0.04, hiz * 0.00004), filtre: { tip: 'bandpass', frek: 2600 + sapma(500), Q: 2.5 } });
  };
  /* Doğru (cevap, tuş, parça): parlak "dıng" – seri arttıkça tizleşir */
  S.dogru = function (seri) {
    const m = 76 + Math.min(12, (seri || 0) * 2);
    nota(m, { ses: 0.1, sure: 0.22, oncelik: true });
    nota(m + 7, { ses: 0.08, sure: 0.3, gecikme: 0.06, oncelik: true });
  };
  /* Yanlış: yumuşak, komik "bıöö" (azarlamayan) */
  S.yanlis = function () {
    const o = { frek: 300, frek2: 220, kayma: 0.25, sure: 0.28, atak: 0.01, ses: 0.09, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 900, Q: 4 }, oncelik: true };
    ton(o); ton(Object.assign({}, o, { detune: 30, ses: 0.05 }));
  };
  /* Ritim notası (kulvara göre perde) */
  S.ritimNota = function (kulvar, mukemmel) {
    const gam = [72, 76, 79, 84];
    nota(gam[kulvar % 4], { ses: mukemmel ? 0.12 : 0.09, sure: 0.25, oncelik: true, pan: -0.45 + kulvar * 0.3 });
    if (mukemmel) ton({ frek: 3200, sure: 0.04, atak: 0.001, ses: 0.03, oncelik: true });
  };
  /* Ritim kaçtı: şarkı "bozulur" (kayan kakofonik nota) */
  S.ritimKacir = function (kulvar) {
    const f = Y.notaFrek([72, 76, 79, 84][kulvar % 4]);
    ton({ frek: f, frek2: f * 0.7, kayma: 0.2, sure: 0.22, atak: 0.005, ses: 0.07, tip: 'square', filtre: { tip: 'lowpass', frek: 1400 }, detune: 40, oncelik: true });
  };
  /* Ritmi Tut arka plan vuruşu (davul) */
  S.ritimVurus = function (guclu) {
    ton({ frek: guclu ? 120 : 90, frek2: 45, kayma: 0.1, sure: 0.12, atak: 0.002, ses: guclu ? 0.16 : 0.09, oncelik: true });
    if (!guclu) gurultu({ sure: 0.03, atak: 0.001, ses: 0.035, filtre: { tip: 'highpass', frek: 6000 }, oncelik: true });
  };
  /* Parça tutuldu / bırakıldı / yerine oturdu */
  S.parcaAl = function () { ton({ frek: 600, frek2: 900, kayma: 0.05, sure: 0.06, atak: 0.002, ses: 0.05, tip: 'triangle', oncelik: true }); };
  S.parcaBirak = function () { ton({ frek: 500, frek2: 330, kayma: 0.06, sure: 0.07, atak: 0.002, ses: 0.05, tip: 'triangle', oncelik: true }); };
  S.parcaOturdu = function (i) {
    ton({ frek: 1100, frek2: 700, kayma: 0.03, sure: 0.05, atak: 0.001, ses: 0.08, tip: 'square', filtre: { tip: 'lowpass', frek: 2500 }, oncelik: true });
    nota(72 + ((i || 0) % 8) * 2, { ses: 0.08, sure: 0.25, gecikme: 0.03, oncelik: true });
  };
  /* Slayt kaydı: yumuşak "fşş" */
  S.slaytKay = function () {
    gurultu({ sure: 0.12, atak: 0.02, ses: 0.05, filtre: { tip: 'bandpass', frek: 1200, frek2: 2400, Q: 1 }, oncelik: true });
  };
  /* Klavye harfi */
  S.harf = function () {
    if (!kisitla('harf', 25)) return;
    ton({ frek: 1800 + sapma(250), sure: 0.02, atak: 0.001, ses: 0.035, tip: 'square', filtre: { tip: 'bandpass', frek: 3000, Q: 2 } });
    gurultu({ sure: 0.015, atak: 0.001, ses: 0.03, filtre: { tip: 'highpass', frek: 3000 } });
  };
  /* Şifre gösteriliyor: büyülü pırıltı */
  S.sifreGoster = function () {
    for (let i = 0; i < 5; i++) nota(84 + i * 2, { ses: 0.04, sure: 0.2, gecikme: i * 0.05, yanki: 0.6, oncelik: true });
  };
  /* Şifre gizlendi: "puf" */
  S.sifreGizle = function () {
    gurultu({ sure: 0.2, atak: 0.01, ses: 0.06, filtre: { tip: 'lowpass', frek: 1800, frek2: 300 }, oncelik: true });
  };
  /* Bilgisayar arızası: bozuk "bip-bip" (yumuşak, korkutucu değil) */
  S.hataBip = function () {
    ton({ frek: 440, sure: 0.09, atak: 0.003, ses: 0.06, tip: 'square', filtre: { tip: 'lowpass', frek: 1600 }, oncelik: true });
    ton({ frek: 330, sure: 0.12, atak: 0.003, ses: 0.06, tip: 'square', filtre: { tip: 'lowpass', frek: 1600 }, gecikme: 0.12, oncelik: true });
  };
  /* Bilgisayar onarıldı: açılış akoru */
  S.onarildi = function () {
    [60, 67, 72, 76].forEach((m, i) => nota(m, { gecikme: i * 0.07, ses: 0.08, sure: 0.6, oncelik: true }));
  };
  /* Mini oyun başarı: zafer cıngılı */
  S.miniBasari = function () {
    S.muzikKis(2.4, 0.15);
    [[72, 0], [76, 0.1], [79, 0.2], [84, 0.32]].forEach(([m, t]) => nota(m, { gecikme: t, ses: 0.11, sure: 0.35, oncelik: true }));
    nota(88, { gecikme: 0.5, ses: 0.1, sure: 0.9, oncelik: true });
    dolgu([60, 64, 67, 72], { gecikme: 0.45, sure: 1.2, ses: 0.08, parlaklik: 2400 });
    for (let i = 0; i < 8; i++) ton({ frek: Y.notaFrek(Y.sec([96, 100, 103, 108])), sure: 0.08, atak: 0.002, ses: 0.025, gecikme: 0.55 + i * 0.06, pan: Y.rast(-0.7, 0.7), yanki: 0.6, oncelik: true });
  };
  /* KURTARILDI damgası: masaya vurulan lastik mühür */
  S.damga = function () {
    ton({ frek: 210, frek2: 70, kayma: 0.07, sure: 0.12, atak: 0.001, ses: 0.24, oncelik: true });
    ton({ frek: 520, frek2: 260, kayma: 0.05, sure: 0.07, atak: 0.001, ses: 0.12, tip: 'triangle', oncelik: true });
    gurultu({ sure: 0.05, atak: 0.001, ses: 0.14, filtre: { tip: 'bandpass', frek: 1500, Q: 0.7 }, yanki: 0.2, oncelik: true });
  };
  /* Mini oyun başarısız: komik "ah-ah" (iki inen, sallanan nota) */
  S.miniBasarisiz = function () {
    S.muzikKis(2.6, 0.1);
    [[64, 0, 0.25], [60, 0.3, 0.55]].forEach(([m, t, sure]) => {
      const f = Y.notaFrek(m - 12);
      const o = { frek: f * 1.03, frek2: f * 0.94, kayma: sure, sure, atak: 0.03, ses: 0.1, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 1300, frek2: 600, Q: 4 }, gecikme: t, oncelik: true };
      ton(o); ton(Object.assign({}, o, { detune: 20, ses: 0.06 }));
    });
    ton({ frek: 1400, frek2: 300, kayma: 0.35, sure: 0.38, atak: 0.01, ses: 0.035, tip: 'triangle', gecikme: 0.9, oncelik: true });
  };
  /* Komik bağırma ("ALİİİ!"): ses değil, karikatür gibi yükselip inen titrek düdük */
  S.bagir = function (kim) {
    const taban = kim === 'kardes' ? 640 : kim === 'ogretmen' ? 380 : 520;
    const t = { frek: taban, frek2: taban * 1.6, kayma: 0.18, sure: 0.5, atak: 0.02, ses: 0.07, tip: 'sawtooth', filtre: { tip: 'bandpass', frek: taban * 2, Q: 2.5 }, oncelik: true };
    ton(t); ton(Object.assign({}, t, { detune: 35, ses: 0.05 }));
    for (let i = 0; i < 5; i++) ton({ frek: taban * 1.6 * (i % 2 ? 0.96 : 1.04), sure: 0.08, atak: 0.01, ses: 0.04, tip: 'triangle', gecikme: 0.22 + i * 0.07, oncelik: true });
  };
  /* Dosya kurtarıldı ve masaüstüne geri uçtu */
  S.dosyaDondu = function () {
    ton({ frek: 300, frek2: 1200, kayma: 0.3, sure: 0.32, atak: 0.01, ses: 0.07, tip: 'triangle', oncelik: true, yanki: 0.4 });
    nota(91, { gecikme: 0.3, ses: 0.07, sure: 0.4, oncelik: true });
  };

  /* ================= YENİDEN DOĞUŞ SESLERİ ================= */

  /* Onay zinciri tıkı: adım ilerledikçe gerilim artar (yükselen ton + alçak vuruş). adim 0..1 arası oran */
  S.dogusTik = function (oran) {
    const o = Y.sinirla(oran || 0, 0, 1);
    ton({ frek: 330 + o * 420 + sapma(15), frek2: 260 + o * 300, kayma: 0.07, sure: 0.1, atak: 0.003, ses: 0.09, tip: 'triangle', oncelik: true });
    if (o > 0.4) ton({ frek: 70 + o * 30, sure: 0.16, atak: 0.003, ses: 0.1 * o, oncelik: true });
    if (o > 0.7) nota(60 + Math.round(o * 12), { gecikme: 0.06, ses: 0.05, sure: 0.3, oncelik: true, yanki: 0.4 });
  };
  /* "Evet" tuşu kaçarken: komik "vip!" */
  S.dogusKac = function () {
    if (!kisitla('dogusKac', 90)) return;
    ton({ frek: 500, frek2: 1300, kayma: 0.08, sure: 0.1, atak: 0.003, ses: 0.07, tip: 'square', filtre: { tip: 'lowpass', frek: 2200 }, oncelik: true });
  };
  /* "Hayır" ya da iptal: ferah, sevimli iki nota */
  S.dogusIptal = function () {
    nota(72, { ses: 0.1, sure: 0.35, oncelik: true, yanki: 0.4 });
    nota(79, { gecikme: 0.12, ses: 0.1, sure: 0.6, oncelik: true, yanki: 0.5 });
  };
  /* Doğuş: yükselen gerilim, çekim, sessizlik */
  S.dogusCekim = function (sure) {
    sure = sure || 1.4;
    S.muzikKis(sure + 3, 0.0);
    ton({ frek: 60, frek2: 220, kayma: sure, sure, atak: 0.2, ses: 0.18, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 500, frek2: 2400 }, oncelik: true });
    gurultu({ sure, atak: sure * 0.8, ses: 0.1, filtre: { tip: 'bandpass', frek: 400, frek2: 3000, Q: 1.2 }, oncelik: true });
    for (let i = 0; i < 12; i++) ton({ frek: 400 + i * 80, frek2: 120, kayma: 0.25, sure: 0.2, atak: 0.003, ses: 0.03, gecikme: i * sure / 12, pan: Y.rast(-0.8, 0.8), oncelik: true });
  };
  /* Açılış: parlak "ding" ve yükselen akor */
  S.dogusAcilis = function () {
    [60, 67, 72, 76, 79, 84].forEach((m, i) => nota(m, { gecikme: i * 0.11, ses: 0.1, sure: 0.9, oncelik: true, yanki: 0.6 }));
    dolgu([48, 55, 60, 64, 67], { sure: 2.4, ses: 0.1, parlaklik: 3000 });
    gurultu({ sure: 0.5, atak: 0.02, ses: 0.05, filtre: { tip: 'highpass', frek: 5000 }, oncelik: true });
  };
  /* Yıldız toplama: kısa "çın" (sırayla yükselir) */
  S.dogusYildiz = function (i) {
    nota(88 + Math.min(8, i || 0), { ses: 0.1, sure: 0.5, pan: Y.rast(-0.5, 0.5), oncelik: true, yanki: 0.5 });
  };
  /* Süpürge yardımcısı: hışırtı + minik "tıp tıp" */
  S.supurge = function (pan) {
    if (!kisitla('supurge', 120)) return;
    gurultu({ sure: 0.14, atak: 0.02, ses: 0.05, pan, filtre: { tip: 'bandpass', frek: 1800, Q: 0.8 }, oncelik: true });
    ton({ frek: 700, frek2: 900, kayma: 0.05, sure: 0.06, atak: 0.003, ses: 0.04, pan, tip: 'triangle', gecikme: 0.12, oncelik: true });
  };
  /* Bomba klasör: patlama; Mıknatıs: çekici "vıııp" */
  S.bomba = function (pan) {
    gurultu({ sure: 0.35, atak: 0.002, ses: 0.18, pan, filtre: { tip: 'lowpass', frek: 3000, frek2: 200, Q: 0.7 }, oncelik: true });
    ton({ frek: 120, frek2: 40, kayma: 0.25, sure: 0.35, atak: 0.002, ses: 0.22, pan, oncelik: true });
  };
  S.miknatis = function (pan) {
    ton({ frek: 200, frek2: 900, kayma: 0.35, sure: 0.4, atak: 0.01, ses: 0.09, pan, tip: 'sine', yanki: 0.3, oncelik: true });
  };

  /* ================= GELİŞİM MAĞAZASI SESLERİ ================= */

  /* Satın alma: "kasa" sesi. Mekanik tık, sonra iki parlak zil ("ka-çing!"). basamak yükseldikçe zil de tizleşir. */
  S.kasa = function (basamak, pan) {
    const b = Math.min(7, basamak || 0);
    gurultu({ sure: 0.05, atak: 0.001, ses: 0.1, pan, filtre: { tip: 'highpass', frek: 2500 }, oncelik: true });
    ton({ frek: 220, frek2: 110, kayma: 0.07, sure: 0.09, atak: 0.002, ses: 0.16, tip: 'triangle', pan, oncelik: true });
    nota(84 + b, { gecikme: 0.08, ses: 0.13, sure: 0.5, pan, oncelik: true, yanki: 0.5 });
    nota(91 + b, { gecikme: 0.19, ses: 0.12, sure: 0.9, pan, oncelik: true, yanki: 0.6 });
    for (let i = 0; i < 5; i++) {
      ton({ frek: Y.notaFrek(Y.sec([100, 103, 105, 108])), sure: 0.1, atak: 0.002, ses: 0.025, gecikme: 0.2 + i * 0.045, pan: Y.rast(-0.7, 0.7), yanki: 0.6, oncelik: true });
    }
  };

  /* Puan yetmiyor: yumuşak "dıt" (kızdırmayan, kısa) */
  S.yetmez = function () {
    if (!kisitla('yetmez', 120)) return;
    ton({ frek: 300, frek2: 220, kayma: 0.1, sure: 0.12, atak: 0.004, ses: 0.08, tip: 'triangle', oncelik: true });
    ton({ frek: 230, frek2: 170, kayma: 0.1, sure: 0.12, atak: 0.004, ses: 0.06, tip: 'triangle', gecikme: 0.09, oncelik: true });
  };

  /* Kart üzerine gelince: hafif zil */
  S.kartUzeri = function () {
    if (!kisitla('kartUzeri', 70)) return;
    ton({ frek: 1500 + sapma(60), frek2: 1750, kayma: 0.04, sure: 0.05, atak: 0.003, ses: 0.02, oncelik: true });
  };

  /* Sınırsız Kutu: oyunun en büyük kutlaması (yükselen akorlar, davul, havai fişek patlamaları) */
  S.sinirsizKutlama = function () {
    S.muzikKis(9, 0.0);
    const gam = [60, 64, 67, 72, 76, 79, 84, 88, 91, 96];
    gam.forEach((m, i) => nota(m, { gecikme: i * 0.09, ses: 0.11, sure: 0.6, oncelik: true, yanki: 0.5 }));
    ton({ frek: Y.notaFrek(36), sure: 2.6, atak: 0.02, ses: 0.26, gecikme: 0.9, oncelik: true });
    ton({ frek: Y.notaFrek(43), sure: 2.4, atak: 0.02, ses: 0.18, gecikme: 0.9, oncelik: true });
    dolgu([48, 55, 60, 64, 67, 72, 76], { gecikme: 0.9, sure: 3.4, ses: 0.13, parlaklik: 3200 });
    [[79, 1.3], [84, 1.55], [88, 1.8], [91, 2.05], [96, 2.4]].forEach(([m, t]) => nota(m, { gecikme: t, ses: 0.13, sure: 1.2, oncelik: true, yanki: 0.6 }));
    for (let i = 0; i < 10; i++) {
      const t = 1.0 + i * 0.32;
      gurultu({ sure: 0.18, atak: 0.002, ses: 0.07, gecikme: t, pan: Y.rast(-0.8, 0.8), filtre: { tip: 'lowpass', frek: 2600, frek2: 300, Q: 0.7 }, oncelik: true });
      ton({ frek: Y.notaFrek(Y.sec([96, 100, 103, 108, 112])), sure: 0.3, atak: 0.002, ses: 0.04, gecikme: t + 0.03, pan: Y.rast(-0.9, 0.9), yanki: 0.8, oncelik: true });
    }
  };

  /* Son Sınav başlıyor: alçak, gergin üç vuruş */
  S.sinavBasla = function () {
    S.muzikKis(3, 0.05);
    [0, 0.35, 0.7].forEach((t, i) => {
      ton({ frek: Y.notaFrek(43 - i), frek2: Y.notaFrek(36 - i), kayma: 0.3, sure: 0.4, atak: 0.01, ses: 0.22, tip: 'sawtooth', gecikme: t, filtre: { tip: 'lowpass', frek: 700, Q: 2 }, oncelik: true });
      gurultu({ sure: 0.12, atak: 0.002, ses: 0.08, gecikme: t, filtre: { tip: 'lowpass', frek: 900 }, oncelik: true });
    });
    nota(79, { gecikme: 1.05, ses: 0.1, sure: 0.8, oncelik: true });
  };

  /* Son Sınav geçildi: zafer melodisinin daha parlak hâli */
  S.sinavGecti = function () {
    S.zaferMelodisi();
    [84, 88, 91, 96].forEach((m, i) => nota(m, { gecikme: 1.1 + i * 0.12, ses: 0.1, sure: 1.0, oncelik: true }));
  };

  /* Kilit açıldı: kısa "klik" ve yukarı iki nota */
  S.kilitAcildi = function () {
    gurultu({ sure: 0.04, atak: 0.001, ses: 0.1, filtre: { tip: 'highpass', frek: 3000 }, oncelik: true });
    nota(79, { gecikme: 0.05, ses: 0.1, sure: 0.35, oncelik: true });
    nota(86, { gecikme: 0.16, ses: 0.1, sure: 0.6, oncelik: true });
  };

  /* ================= BAŞARIM SESLERİ ================= */
  /* Nadirlikle büyüyen fanfar: sıradan kısa "tın", efsanevi uzun görkemli akor */
  S.basarim = function (nad) {
    const dizi = {
      siradan: [[84, 0], [88, 0.08]],
      nadir: [[79, 0], [83, 0.08], [86, 0.16], [91, 0.26]],
      destansi: [[72, 0], [76, 0.09], [79, 0.18], [84, 0.28], [88, 0.4], [91, 0.52]],
      efsanevi: [[67, 0], [72, 0.1], [76, 0.2], [79, 0.3], [84, 0.42], [88, 0.54], [91, 0.66], [96, 0.8]],
    }[nad] || [[84, 0]];
    dizi.forEach(([m, g]) => nota(m, { gecikme: g, ses: 0.11, sure: nad === 'siradan' ? 0.25 : 0.5, oncelik: true }));
    if (nad === 'destansi' || nad === 'efsanevi') {
      [60, 64, 67].forEach((m) => nota(m, { gecikme: 0.55, ses: 0.07, sure: 1.2, oncelik: true }));
      gurultu({ sure: 0.5, filtre: { tip: 'highpass', frek: 6000 }, ses: 0.03, gecikme: 0.6, oncelik: true });
    }
  };
  /* "Şu başarıma az kaldı" ipucu: yumuşak iki nota */
  S.basarimIpucu = function () {
    nota(81, { ses: 0.07, sure: 0.18 });
    nota(86, { gecikme: 0.1, ses: 0.07, sure: 0.3 });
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
  /* ================= ARKA PLAN MÜZİĞİ =================
     Kodla üretilen, sakin, Do majör bir müzik. Akorlar: Do – La minör – Fa – Sol.
     Yumuşak bir dolgu, alçak bas ve ara sıra çalan müzik kutusu notaları. */
  const MZ = { calisiyor: false, zamanlayici: null, sonraki: 0, adim: 0 };
  const AKORLAR = [
    { kok: 36, notalar: [48, 55, 60, 64], tepe: [72, 76, 79, 84, 88] },   // Do
    { kok: 33, notalar: [45, 52, 57, 60], tepe: [69, 72, 76, 81, 84] },   // La minör
    { kok: 29, notalar: [41, 48, 53, 57], tepe: [69, 72, 77, 81, 84] },   // Fa
    { kok: 31, notalar: [43, 50, 55, 59], tepe: [67, 71, 74, 79, 83] },   // Sol
  ];
  const TEMPO = 72;                 // vuruş/dakika
  const SEKIZLIK = 60 / TEMPO / 2;  // bir sekizlik notanın süresi
  const OLCU = 8;                   // bir ölçüde 8 sekizlik
  const AKOR_OLCU = 2;              // her akor 2 ölçü sürer

  function muzikIstenir() {
    const a = O.Kayit && O.Kayit.veri ? O.Kayit.veri.ayarlar : null;
    return !!(a && a.muzikAcik !== false && a.muzikSes > 0.001 && !a.sesKapali);
  }

  S.muzikKontrol = function () {
    if (!S.ctx) return;
    if (muzikIstenir()) S.muzikBaslat(); else S.muzikDurdur();
  };

  S.muzikBaslat = function () {
    if (!S.ctx || MZ.calisiyor) return;
    MZ.calisiyor = true;
    MZ.sonraki = S.ctx.currentTime + 0.3;
    MZ.adim = 0;
    MZ.zamanlayici = setInterval(muzikPlanla, 90);
  };

  S.muzikDurdur = function () {
    MZ.calisiyor = false;
    if (MZ.zamanlayici) clearInterval(MZ.zamanlayici);
    MZ.zamanlayici = null;
  };

  function muzikPlanla() {
    if (!S.ctx || S.ctx.state !== 'running') return;
    const simdi = S.ctx.currentTime;
    if (document.hidden || MZ.sonraki < simdi - 1) { MZ.sonraki = simdi + 0.2; return; }
    while (MZ.sonraki < simdi + 0.4) {
      // son dalga gerilimi akorun başında girer ve çıkar: ezgi ortasından bölünmez
      if (gerilimHedef !== gerilim && MZ.adim % (OLCU * AKOR_OLCU) === 0) gerilimUygula();
      muzikAdim(MZ.adim, MZ.sonraki - simdi);
      MZ.adim++;
      MZ.sonraki += SEKIZLIK / Math.max(0.5, S.tempo || 1);
    }
  }

  /* Kaos Modu'nun son dalgası: müzik biraz hızlanır ve parlar. hemen: moddan çıkarken akorun başı beklenmez. */
  let gerilim = false, gerilimHedef = false;
  function gerilimUygula() { gerilim = gerilimHedef; S.tempo = gerilim ? A.ses.gerilimTempo : 1; }
  S.muzikGerilim = function (acik, hemen) {
    gerilimHedef = !!acik;
    if ((hemen || !MZ.calisiyor) && gerilim !== gerilimHedef) gerilimUygula();
  };

  function muzikAdim(adim, gec) {
    const olcuIci = adim % OLCU;
    const olcuNo = Math.floor(adim / OLCU);
    const akor = AKORLAR[Math.floor(olcuNo / AKOR_OLCU) % AKORLAR.length];
    const akorBasi = olcuIci === 0 && olcuNo % AKOR_OLCU === 0;
    if (akorBasi) {
      // yumuşak dolgu (pad)
      const sure = SEKIZLIK * OLCU * AKOR_OLCU;
      for (const m of akor.notalar) {
        for (const sap of [-6, 6]) {
          ton({ muzik: true, frek: Y.notaFrek(m), tip: 'triangle', sure: sure * 0.9, atak: 1.4, ses: 0.028, gecikme: gec, detune: sap,
            filtre: { tip: 'lowpass', frek: gerilim ? 1500 : 950, Q: 0.4 } });
        }
      }
    }
    // bas: ölçünün 1. ve 5. sekizliği
    if (olcuIci === 0 || olcuIci === 5) {
      ton({ muzik: true, frek: Y.notaFrek(akor.kok + 12), tip: 'sine', sure: SEKIZLIK * 3, atak: 0.03, ses: olcuIci === 0 ? 0.16 : 0.1, gecikme: gec });
      if (gerilim) ton({ muzik: true, frek: Y.notaFrek(akor.kok + 24), tip: 'triangle', sure: SEKIZLIK * 2, atak: 0.02, ses: 0.03, gecikme: gec });
    }
    // müzik kutusu: seyrek, akor notalarından
    // seri sürerken seyrekleşir: atışların yükselen notalarına karışmasın
    const olasilik = (olcuIci % 2 === 0 ? 0.42 : 0.16) * (S.merdivenBas > 0 ? 0.5 : 1);
    if (Math.random() < olasilik) {
      const m = Y.sec(akor.tepe);
      const f = Y.notaFrek(m);
      ton({ muzik: true, frek: f, tip: 'sine', sure: 0.9, atak: 0.006, ses: 0.05, gecikme: gec });
      ton({ muzik: true, frek: f * 2, tip: 'sine', sure: 0.25, atak: 0.003, ses: 0.012, gecikme: gec });
    }
    // Çöp Fırtınası: seviye yükseldikçe davul ve yürüyen bas katılır (heyecan müzikten de duyulsun)
    if (S.davul >= 1) {
      if (olcuIci % 4 === 0) ton({ muzik: true, frek: 125, frek2: 44, kayma: 0.09, tip: 'sine', sure: 0.16, atak: 0.002, ses: 0.24, gecikme: gec });
      if (olcuIci % 2 === 1) ton({ muzik: true, frek: 8200, tip: 'square', sure: 0.025, atak: 0.001, ses: 0.007, gecikme: gec });
      const bas = [0, 0, 12, 0, 7, 0, 12, 7][olcuIci];
      ton({ muzik: true, frek: Y.notaFrek(akor.kok + 12 + bas), tip: 'triangle', sure: 0.16, atak: 0.004, ses: 0.1, gecikme: gec });
    }
    if (S.davul >= 2) {
      if (olcuIci === 2 || olcuIci === 6) { ton({ muzik: true, frek: 210, frek2: 130, kayma: 0.06, tip: 'triangle', sure: 0.1, atak: 0.001, ses: 0.11, gecikme: gec }); ton({ muzik: true, frek: 3300, tip: 'square', sure: 0.05, atak: 0.001, ses: 0.012, gecikme: gec }); }
      ton({ muzik: true, frek: Y.notaFrek(akor.tepe[[0, 1, 2, 3, 4, 3, 2, 1][olcuIci]]), tip: 'square', sure: 0.09, atak: 0.003, ses: 0.013, gecikme: gec });
    }
    // çok hafif "şıkırtı" ritmi
    if (olcuIci === 2 || olcuIci === 6) {
      ton({ muzik: true, frek: 7000 + Math.random() * 1500, tip: 'triangle', sure: 0.03, atak: 0.002, ses: 0.006, gecikme: gec });
    }
  }

  /* Büyük kutlamalarda müzik kısa süre geri çekilir, kutlama sesi öne çıkar */
  let kismalar = [];
  /* Üst üste kısmalar: her biri kendi süresi kadar sürer, o an süren en kısık olanı duyulur.
     birak: kısmayı isteyen iş bitti (müzik dosyası durdu), eskilerini beklemeden aç. */
  S.muzikKis = function (sure, seviye, birak) {
    if (!S.ctx || !S.muzikKisma) return;
    const t = S.ctx.currentTime;
    const g = S.muzikKisma.gain;
    if (birak) kismalar = [];
    kismalar = kismalar.filter((k) => k.son > t);
    kismalar.push({ son: t + (sure || 2), seviye: seviye === undefined ? 0.15 : seviye });
    g.cancelScheduledValues(t);
    S.kismaPlani(kismalar).forEach((a, i) => g.setTargetAtTime(a.seviye, i ? a.an : t, i ? 0.6 : 0.06));
  };
  /* Kısmalardan basamaklar: önce en kısık seviye, sonra her bitişte kalanların en kısığı, en sonda 1 */
  S.kismaPlani = function (liste) {
    const sirali = liste.slice().sort((a, b) => a.son - b.son), enKisik = (i) => sirali.slice(i).reduce((m, k) => Math.min(m, k.seviye), 1);
    const plan = [{ an: 0, seviye: enKisik(0) }];
    sirali.forEach((k, i) => { const s = enKisik(i + 1); if (s !== plan[plan.length - 1].seviye) plan.push({ an: k.son, seviye: s }); });
    return plan;
  };

  /* Kapak sesleri */
  S.kapakAc = function (pan) {
    if (!kisitla('kapak', 120)) return;
    ton({ frek: 520, frek2: 760, kayma: 0.05, sure: 0.05, atak: 0.003, ses: 0.035, tip: 'triangle', pan });
  };
  S.kapakKapan = function (pan) {
    if (!kisitla('kapak', 120)) return;
    ton({ frek: 300, frek2: 170, kayma: 0.05, sure: 0.06, atak: 0.002, ses: 0.07, tip: 'triangle', pan });
    gurultu({ sure: 0.025, atak: 0.001, ses: 0.035, filtre: { tip: 'bandpass', frek: 1500, Q: 2 }, pan });
  };

  /* ---------- Çöp Fırtınası ---------- */
  S.tempo = 1; S.davul = 0;
  /* Aynı türden simgeler tek kutuda: neşeli üçlü */
  S.takim = function (n, pan) {
    const t = 72 + Math.min(12, n);
    [0, 4, 7, 12].forEach((a, i) => nota(t + a, { gecikme: i * 0.045, ses: 0.1, sure: 0.3, pan: (pan || 0) * 0.5, oncelik: true }));
  };
  /* Bomba/şimşek kazandın: yükselen parıltı */
  S.ozelDogdu = function (pan) {
    ton({ frek: 300, frek2: 1200, kayma: 0.2, sure: 0.24, atak: 0.01, ses: 0.09, tip: 'triangle', pan, yanki: 0.4, oncelik: true });
    nota(91, { gecikme: 0.18, ses: 0.08, sure: 0.4, pan: (pan || 0) * 0.5, oncelik: true });
  };
  /* Bomba patladı: tok gümleme; zincirde her patlama biraz tizleşir */
  S.bombaPatla = function (zincir, pan) {
    const k = Math.pow(1.12, Math.min(8, zincir || 0));
    ton({ frek: 150 * k, frek2: 38, kayma: 0.28, sure: 0.4, atak: 0.002, ses: 0.27, tip: 'sine', pan, oncelik: true });
    ton({ frek: 520 * k, frek2: 170, kayma: 0.2, sure: 0.3, atak: 0.002, ses: 0.25, tip: 'triangle', pan, oncelik: true });   // telefonda duyulan gövde
    gurultu({ sure: 0.28, atak: 0.002, ses: 0.2, filtre: { tip: 'lowpass', frek: 1700 * k, frek2: 160 }, pan, yanki: 0.25, oncelik: true });
    nota(67 + Math.min(17, (zincir || 0) * 2), { gecikme: 0.03, ses: 0.09, sure: 0.3, pan: (pan || 0) * 0.5, oncelik: true });
  };
  S.simsek = function (pan) {
    gurultu({ sure: 0.22, atak: 0.001, ses: 0.16, filtre: { tip: 'bandpass', frek: 5200, frek2: 900, Q: 1.4 }, pan, yanki: 0.4, oncelik: true });
    [96, 91, 88, 84].forEach((m, i) => nota(m, { gecikme: i * 0.03, ses: 0.06, sure: 0.2, oncelik: true }));
  };
  S.cilginlik = function () {
    S.muzikKis(0.5, 0.2);
    [60, 64, 67, 72, 76, 79, 84, 88].forEach((m, i) => nota(m, { gecikme: i * 0.045, ses: 0.12, sure: 0.35, oncelik: true }));
    dolgu([60, 67, 72, 76], { gecikme: 0.3, sure: 1.1, ses: 0.09 });
    ton({ frek: 90, frek2: 40, kayma: 0.5, sure: 0.6, atak: 0.004, ses: 0.3, gecikme: 0.32, oncelik: true });
  };
  S.seviyeAtla = function () {
    [67, 72, 76, 79].forEach((m, i) => nota(m, { gecikme: i * 0.07, ses: 0.12, sure: 0.4, oncelik: true }));
    dolgu([60, 64, 67], { gecikme: 0.22, sure: 0.7, ses: 0.06 });
  };
  S.kartSec = function () { nota(79, { ses: 0.11, sure: 0.2, oncelik: true }); nota(86, { gecikme: 0.07, ses: 0.11, sure: 0.4, oncelik: true }); };
  S.pilAz = function () { ton({ frek: 620, sure: 0.09, atak: 0.004, ses: 0.07, tip: 'square', filtre: { tip: 'lowpass', frek: 1400 } }); ton({ frek: 470, sure: 0.11, atak: 0.004, ses: 0.07, tip: 'square', gecikme: 0.11, filtre: { tip: 'lowpass', frek: 1200 } }); };
  S.pilBitti = function () {
    S.muzikKis(1.2, 0.0);
    ton({ frek: 520, frek2: 60, kayma: 0.6, sure: 0.68, atak: 0.004, ses: 0.2, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 1500, frek2: 200 }, oncelik: true });
    ton({ frek: 70, sure: 0.2, atak: 0.003, ses: 0.24, gecikme: 0.6, oncelik: true });
  };

  /* ---------- Her sesin kendi düzeyi ve perdesi ----------
     ayarlar.js -> ses.efektAyar içinde, örnek: copGiris: { ses: 1.2, perde: 2 }
     (efekt galerisinden kolayca ayarlanır) */
  const SARMALANMAZ = ['baslat', 'ayarlariUygula', 'kis', 'muzikKontrol', 'muzikBaslat', 'muzikDurdur', 'muzikKis', 'muzikGerilim'];
  Object.keys(S).forEach((ad) => {
    const f = S[ad];
    if (typeof f !== 'function' || SARMALANMAZ.indexOf(ad) >= 0) return;
    S[ad] = function () {
      const a = A.ses.efektAyar && A.ses.efektAyar[ad];
      if (!a) return f.apply(this, arguments);
      const oc = S._carpan, op = S._perde;
      S._carpan = a.ses !== undefined ? a.ses : 1;
      S._perde = a.perde !== undefined ? a.perde : 0;
      try { return f.apply(this, arguments); } finally { S._carpan = oc; S._perde = op; }
    };
  });
})();
