/* =====================================================================
   MASAÜSTÜ KAOSU – ŞARKILAR
   ---------------------------------------------------------------------
   Müzik dosyalarının sesi burada, kodla üretilir (ses dosyası yok).
   Şarkının adı bir tohumdur: aynı şarkı her açılışta aynı ezgiyi çalar.
     - Söz satırı  → bir ölçü: her heceye bir nota, altında bas ve akor
     - [ses]       → o sesin kendisi (kuş, yağmur, tren, zil…)
     - Konuşma     → mırıltı (kim konuşuyorsa onun perdesinde)
     - "do re mi"  → gerçekten do re mi
   O.Sarki.kur({ sarki, sozler, album }) → { sure, baslar, notalar }
   ===================================================================== */
window.Oyun = window.Oyun || {};
(function () {
  'use strict';
  const O = window.Oyun, R = O.Sarki = {};
  const h = () => O.Ses.ham;

  function karma(s) { let a = 2166136261; for (let i = 0; i < s.length; i++) { a ^= s.charCodeAt(i); a = Math.imul(a, 16777619); } return a >>> 0; }
  function uretici(a) {
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  /* ---------- KAYITLARDAKİ SESLER ---------- [sözcük, ses adı]; ilk uyan çalınır */
  let ileri = 0;   // çalma birkaç kare önden planlanır ki ritim sallanmasın
  const kur2 = (o) => Object.assign({ oncelik: true }, o, { gecikme: (o.gecikme || 0) + ileri });
  const g = (o) => h().gurultu(kur2(o)), t = (o) => h().ton(kur2(o)), nt = (m, o) => h().nota(m, kur2(o));
  const SESLER = {
    sus() {},
    kus() { for (let i = 0; i < 4; i++) t({ frek: 2700 + (i % 2) * 500, frek2: 2200, sure: 0.09, atak: 0.008, ses: 0.1, gecikme: i * 0.17 + (i > 1 ? 0.3 : 0) }); },
    yagmur() { g({ sure: 2, atak: 0.3, ses: 0.1, filtre: { tip: 'highpass', frek: 1800 } }); for (let i = 0; i < 9; i++) t({ frek: 1500 + (i * 397) % 900, frek2: 900, sure: 0.03, atak: 0.002, ses: 0.03, gecikme: i * 0.21 }); },
    gok() { g({ sure: 1.7, atak: 0.12, ses: 0.34, filtre: { tip: 'lowpass', frek: 190, frek2: 70 } }); },
    ruzgar() { g({ sure: 1.9, atak: 0.7, ses: 0.18, filtre: { tip: 'bandpass', frek: 420, frek2: 800, Q: 1 } }); },
    dalga() { g({ sure: 1.9, atak: 0.8, ses: 0.18, filtre: { tip: 'lowpass', frek: 900, frek2: 350 } }); },
    kopek() { for (const a of [0, 0.3, 0.9]) t({ frek: 340, frek2: 150, sure: 0.12, atak: 0.005, ses: 0.15, gecikme: a, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 1300 } }); },
    miyav() { t({ frek: 640, frek2: 420, kayma: 0.45, sure: 0.5, atak: 0.07, ses: 0.12, tip: 'sawtooth', filtre: { tip: 'bandpass', frek: 1200, Q: 1.4 } }); },
    tavuk() { for (let i = 0; i < 6; i++) t({ frek: i === 5 ? 720 : 430, frek2: i === 5 ? 480 : 340, sure: i === 5 ? 0.3 : 0.07, atak: 0.005, ses: 0.09, gecikme: i * 0.2, tip: 'sawtooth', filtre: { tip: 'bandpass', frek: 1100, Q: 1.2 } }); },
    horoz() { [[520, 0.16, 0], [660, 0.16, 0.22], [820, 0.3, 0.44], [700, 0.7, 0.8]].forEach((x) => t({ frek: x[0], frek2: x[0] * 0.9, sure: x[1], atak: 0.02, ses: 0.1, gecikme: x[2], tip: 'sawtooth', filtre: { tip: 'bandpass', frek: 1500, Q: 1 } })); },
    marti() { for (let i = 0; i < 4; i++) t({ frek: 1250, frek2: 860, sure: 0.2, atak: 0.02, ses: 0.06, gecikme: i * 0.3, tip: 'triangle' }); },
    bocek() { for (let i = 0; i < 12; i++) t({ frek: 4100, sure: 0.035, atak: 0.004, ses: 0.03, gecikme: i * 0.07 + Math.floor(i / 4) * 0.35 }); },
    agackakan() { for (let i = 0; i < 9; i++) g({ sure: 0.025, atak: 0.001, ses: 0.2, gecikme: i * 0.055, filtre: { tip: 'bandpass', frek: 1100, Q: 3 } }); },
    adim() { for (let i = 0; i < 5; i++) g({ sure: 0.07, atak: 0.002, ses: 0.2, gecikme: i * 0.36, filtre: { tip: 'lowpass', frek: 520 } }); },
    kosma() { for (let i = 0; i < 10; i++) g({ sure: 0.05, atak: 0.002, ses: 0.2, gecikme: i * 0.16, filtre: { tip: 'lowpass', frek: 750 } }); },
    kapi() { t({ frek: 420, frek2: 250, kayma: 0.7, sure: 0.8, atak: 0.1, ses: 0.07, tip: 'sawtooth', filtre: { tip: 'bandpass', frek: 1500, Q: 3 } }); g({ sure: 0.12, atak: 0.002, ses: 0.22, gecikme: 0.95, filtre: { tip: 'lowpass', frek: 500 } }); },
    vur() { for (const a of [0, 0.35, 0.7]) { t({ frek: 170, frek2: 90, sure: 0.12, atak: 0.002, ses: 0.18, gecikme: a }); g({ sure: 0.05, atak: 0.001, ses: 0.1, gecikme: a, filtre: { tip: 'bandpass', frek: 900, Q: 1 } }); } },
    zil() { for (let i = 0; i < 18; i++) t({ frek: i % 2 ? 1650 : 1980, sure: 0.06, atak: 0.002, ses: 0.06, gecikme: i * 0.07, tip: 'square', filtre: { tip: 'lowpass', frek: 3500 } }); },
    alarm() { for (let i = 0; i < 8; i++) t({ frek: 1050, sure: 0.09, atak: 0.003, ses: 0.07, gecikme: Math.floor(i / 4) * 0.8 + (i % 4) * 0.13, tip: 'square', filtre: { tip: 'lowpass', frek: 3000 } }); },
    bildirim() { nt(84, { ses: 0.12, sure: 0.35 }); nt(91, { ses: 0.12, sure: 0.5, gecikme: 0.14 }); },
    gul() { for (let i = 0; i < 9; i++) t({ frek: (i > 4 ? 390 : 310) * (1.1 - (i % 5) * 0.05), frek2: 250, sure: 0.09, atak: 0.01, ses: 0.08, gecikme: i * 0.13, tip: 'triangle' }); },
    alkis() { for (let i = 0; i < 34; i++) g({ sure: 0.035, atak: 0.001, ses: 0.07, gecikme: i * 0.05 + (i * 7 % 5) * 0.008, filtre: { tip: 'bandpass', frek: 1200 + (i * 131) % 700, Q: 0.8 } }); },
    motor() { t({ frek: 80, frek2: 165, kayma: 1.6, sure: 1.9, atak: 0.3, ses: 0.12, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 460 } }); g({ sure: 1.9, atak: 0.6, ses: 0.08, filtre: { tip: 'lowpass', frek: 700 } }); },
    tren() { for (let i = 0; i < 4; i++) for (const a of [0, 0.13]) g({ sure: 0.07, atak: 0.002, ses: 0.2, gecikme: i * 0.48 + a, filtre: { tip: 'lowpass', frek: 700 } }); },
    ugultu() { t({ frek: 100, sure: 1.9, atak: 0.3, ses: 0.06, tip: 'sawtooth', filtre: { tip: 'lowpass', frek: 240 } }); },
    davul() { for (const a of [0, 0.5, 0.75, 1, 1.5]) t({ frek: 150, frek2: 52, sure: 0.2, atak: 0.002, ses: 0.28, gecikme: a }); },
    ufle() { g({ sure: 0.7, atak: 0.15, ses: 0.16, filtre: { tip: 'bandpass', frek: 1100, Q: 0.7 } }); },
    tik() { for (const a of [0, 0.4, 0.8]) g({ sure: 0.02, atak: 0.001, ses: 0.22, gecikme: a, filtre: { tip: 'highpass', frek: 2500 } }); },
    takirti() { for (let i = 0; i < 7; i++) g({ sure: 0.05, atak: 0.001, ses: 0.18, gecikme: i * 0.13 + (i % 3) * 0.03, filtre: { tip: 'bandpass', frek: 700 + (i * 211) % 600, Q: 1.2 } }); },
    ezgi(tini, hiz) { [72, 76, 79, 76, 74, 77, 81, 79].forEach((m, i) => cal(tini, m, 0.32, 0.1, i * 0.23 * (hiz || 1))); },
    flut() { SESLER.ezgi('flut'); }, gitar() { SESLER.ezgi('tel', 1.1); }, kutu() { SESLER.ezgi('kutu'); }, trompet() { SESLER.ezgi('boru'); },
    bando() { SESLER.davul(); SESLER.ezgi('boru'); }, kopuk() { SESLER.dalga(); SESLER.takirti(); },
  };
  const ESLE = [
    ['sessiz|susuyor|ertelendi|duruyor]|uzun bir ara|iki saat|kesiliyor', 'sus'], ['kuş', 'kus'], ['gök', 'gok'], ['yağmur|akan su|su sesi', 'yagmur'], ['balkon kapısı|kapı|pencere|gıcırt', 'kapi'],
    ['rüzg', 'ruzgar'], ['çakıl', 'kopuk'], ['dalga', 'dalga'], ['martı', 'marti'], ['hav', 'kopek'], ['miyav', 'miyav'], ['gıdak|kanat', 'tavuk'], ['horoz', 'horoz'], ['cırcır', 'bocek'], ['ağaçkakan', 'agackakan'],
    ['hızlı ayak|koş', 'kosma'], ['ayak', 'adim'], ['kurma|anahtar', 'tik'], ['ziller', 'bando'], ['zil', 'zil'], ['alarm', 'alarm'], ['bildirim', 'bildirim'], ['gül', 'gul'], ['alkış', 'alkis'], ['tren', 'tren'], ['motor|motosiklet', 'motor'],
    ['buzdolabı', 'ugultu'], ['bando', 'bando'], ['trompet', 'trompet'], ['flüt', 'flut'], ['davul', 'davul'], ['gitar|şarkı', 'gitar'], ['ezgi', 'kutu'], ['üfle', 'ufle'], ['top|vurma', 'vur'], ['', 'takirti'],
  ].map((x) => [new RegExp(x[0], 'i'), x[1]]);
  R.sesAdi = (satir) => ESLE.find((x) => x[0].test(satir))[1];

  /* ---------- ÇALGILAR ---------- */
  function cal(tini, m, sure, ses, gecikme) {
    const f = O.Y.notaFrek(m), o = { frek: f, sure, ses, gecikme, yanki: 0.3 };
    if (tini === 'flut') { t(Object.assign(o, { tip: 'sine', atak: 0.05, ses: ses * 1.1 })); t({ frek: f * 2, tip: 'sine', atak: 0.05, sure: sure * 0.8, ses: ses * 0.16, gecikme }); }
    else if (tini === 'tel') t(Object.assign(o, { tip: 'sawtooth', atak: 0.003, sure: sure * 1.4, filtre: { tip: 'lowpass', frek: Math.min(5200, f * 6), frek2: f * 1.5, Q: 0.7 } }));
    else if (tini === 'boru') t(Object.assign(o, { tip: 'sawtooth', atak: 0.03, ses: ses * 0.8, filtre: { tip: 'lowpass', frek: f * 2, frek2: f * 4, Q: 0.8 } }));
    else if (tini === 'org') { t(Object.assign(o, { tip: 'triangle', atak: 0.012 })); t({ frek: f * 1.004, tip: 'triangle', atak: 0.02, sure, ses: ses * 0.5, gecikme }); }
    else nt(m, { sure: sure * (tini === 'kutu' ? 2 : 1.5), ses, gecikme });
  }

  /* ---------- SATIR TÜRLERİ ---------- */
  const DOREMI = { do: 0, re: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11 };
  const NAKARAT = /^nakarat/i, SOLFEJ = /^(do|re|mi|fa|sol|la|si)( (do|re|mi|fa|sol|la|si))*$/i;
  const hece = (s) => (s.match(/[aeıioöuüâîû]/gi) || []).length;
  const konusmaMi = (s) => /^- |^[^\s:]+( [^\s:]+)?: ?\S/.test(s) || /[.…!?]$/.test(s);
  function tur(s, kayitMi) { return /^\[/.test(s) ? 'ses' : NAKARAT.test(s) ? 'ara' : SOLFEJ.test(s) && kayitMi ? 'solfej' : kayitMi ? 'konus' : 'soyle'; }

  const DIZI = [[0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10], [0, 2, 3, 5, 7, 9, 10], [0, 2, 4, 5, 7, 9, 10]];
  const AKOR = [[0, 4, 5, 3], [0, 3, 4, 0], [0, 5, 3, 4], [0, 3, 0, 4]];   // dizinin kaçıncı basamağı
  const TINI = ['org', 'tel', 'flut', 'piyano'];

  /* Bir ezgi kalıbı: 8 basamaklı yürüyüş. Güçlü vuruşlar akor sesine çekilir. */
  function kalip(rs, bas) {
    const k = []; let d = bas;
    for (let i = 0; i < 8; i++) { k.push(d); const r = rs(); d += r < 0.15 ? 0 : r < 0.5 ? 1 : r < 0.85 ? -1 : r < 0.93 ? 2 : -2; if (d > bas + 4) d -= 2; if (d < bas - 3) d += 2; }
    return k;
  }

  R.kur = function (o) {
    const rs = uretici(karma(o.sarki)), soz = o.sozler, ad = (o.sarki + ' ' + (o.album || '') + ' ' + (o.ad || '')).toLocaleLowerCase('tr-TR');
    const kayitMi = soz.filter((s) => /^\[/.test(s) || konusmaMi(s)).length > soz.length * 0.4;
    const yavas = /ninni|uyu|gece|akşam|yıldız|kutu|ders listesi|yağmur/.test(ad), hizli = !yavas && /hareketli|dans|spor|saha|iptal|zıp|tur|lunapark/.test(ad);
    const olcu = yavas ? 2.8 : hizli ? 2 : 2.4, sekiz = olcu / 8;
    const dizi = DIZI[yavas ? [0, 1, 2][Math.floor(rs() * 3)] : Math.floor(rs() * 4)], kok = 60 + Math.floor(rs() * 8) - 3;
    const akor = AKOR[Math.floor(rs() * 4)], tini = /kutu/.test(ad) ? 'kutu' : /marş|bando/.test(ad) ? 'boru' : /gitar|kamp/.test(ad) ? 'tel' : TINI[Math.floor(rs() * TINI.length)];
    const ses = (b, ust) => kok + (ust || 0) + 12 * Math.floor(b / 7) + dizi[((b % 7) + 7) % 7];
    const kita = [kalip(rs, 2), kalip(rs, 4)], nakarat = [kalip(rs, 6), kalip(rs, 5)];
    const notalar = [], baslar = [];
    let an = 0, n = 0, icerde = false;
    const ekle = (a, f) => notalar.push([a, f]);

    function altyapi(i, dolu) {   // bas, akor, vurmalı
      const d = akor[i % 4], b0 = an;
      for (const v of [0, 4]) ekle(b0 + v * sekiz, () => t({ frek: O.Y.notaFrek(ses(d + (v ? 4 : 0), -24)), tip: 'triangle', atak: 0.008, sure: sekiz * 3, ses: 0.15 }));
      if (yavas) [0, 2, 4, 2, 7, 4, 2, 4].forEach((a, j) => ekle(b0 + j * sekiz, () => cal('piyano', ses(d + a, -12), sekiz * 1.6, 0.045, 0)));
      else for (const v of hizli ? [1, 3, 5, 7] : [2, 6]) ekle(b0 + v * sekiz, () => [0, 2, 4].forEach((a) => cal('org', ses(d + a, -12), sekiz * 0.9, 0.035, 0)));
      if (yavas || !dolu) return;
      for (const v of [0, 4]) ekle(b0 + v * sekiz, () => t({ frek: 130, frek2: 48, sure: 0.13, atak: 0.002, ses: 0.2 }));
      for (const v of [2, 6]) ekle(b0 + v * sekiz, () => g({ sure: 0.09, atak: 0.001, ses: 0.1, filtre: { tip: 'bandpass', frek: 1900, Q: 0.6 } }));
      if (hizli) for (let v = 0; v < 8; v++) ekle(b0 + v * sekiz, () => g({ sure: 0.025, atak: 0.001, ses: 0.045, filtre: { tip: 'highpass', frek: 6500 } }));
    }

    if (!kayitMi) { altyapi(0, false); [4, 2, 4, 7].forEach((b, i) => ekle(an + (i * 2) * sekiz, () => cal(tini, ses(b), sekiz * 1.8, 0.08, 0))); an += olcu; }
    soz.forEach((s) => {
      baslar.push(an);
      const tr = tur(s, kayitMi);
      if (tr === 'ses') { const adi = R.sesAdi(s); ekle(an, () => SESLER[adi]()); an += 2.1; return; }
      if (tr === 'konus') {
        const kim = (/^([^:]+):/.exec(s) || [0, o.sanatci || ''])[1], f = 170 + karma(kim) % 190, robot = /robot/.test(ad), m = Math.max(2, Math.min(16, hece(s.replace(/^[^:]+: ?/, ''))));
        for (let i = 0; i < m; i++) {
          const y = robot ? 1 : 0.88 + rs() * 0.3, bitis = i === m - 1 ? (/\?$/.test(s) ? 1.35 : 0.8) : 1;
          ekle(an + i * 0.13, () => t({ frek: f * y, frek2: f * y * bitis, sure: 0.12, atak: 0.015, ses: 0.15, tip: robot ? 'square' : 'triangle', filtre: { tip: 'lowpass', frek: 1500 } }));
        }
        an += Math.max(1.5, m * 0.13 + 0.7); return;
      }
      if (tr === 'solfej') { const m = s.toLowerCase().split(' '); m.forEach((x, i) => ekle(an + i * 0.42, () => cal('piyano', 60 + DOREMI[x], 0.5, 0.15, 0))); an += m.length * 0.42 + 0.6; return; }
      if (tr === 'ara') { icerde = true; n = 0; altyapi(3, true); [0, 2, 4, 6].forEach((v, i) => ekle(an + v * sekiz, () => cal(tini, ses(4 + i), sekiz * 1.5, 0.07, 0))); an += olcu; return; }
      // söz satırı: heceler ölçüye yayılır, son hece uzar; dörtlüğün 2. satırı askıda, 4. satırı evinde biter
      const k = (icerde ? nakarat : kita)[n % 2], m = Math.max(2, Math.min(14, hece(s))), adim = m > 8 ? sekiz * 7.5 / m : sekiz, b0 = an, son = n % 4 === 3 ? 7 * Math.round(k[7] / 7) : n % 2 ? 4 : null;
      altyapi(n, n > 1 || icerde);
      for (let i = 0; i < m; i++) {
        let b = k[i % 8]; const d = akor[n % 4];
        if (adim === sekiz && i % 4 === 0 && ![0, 2, 4].includes((((b - d) % 7) + 7) % 7)) b -= 1;
        if (i === m - 1 && son !== null) b = son;
        const uz = i === m - 1 ? Math.min(olcu - i * adim, sekiz * 3) : adim * 0.95;
        ekle(b0 + i * adim, () => cal(tini, ses(b), uz, 0.12, 0));
      }
      an += olcu; n++;
    });
    if (!kayitMi) { ekle(an, () => [0, 2, 4, 7].forEach((b, i) => cal(tini, ses(b), 1.4, 0.08, i * 0.06))); an += 1.6; }
    notalar.sort((a, b) => a[0] - b[0]);
    return { sure: an, baslar, notalar, kayitMi };
  };
  /* a..b saniyeleri arasına düşen notaları çal; simdi: şarkının o anki yeri */
  R.cal = function (s, a, b, simdi) {
    if (!O.Ses || !O.Ses.ham) return;
    for (const n of s.notalar) if (n[0] >= a && n[0] < b) { ileri = Math.max(0, n[0] - simdi); n[1](); }
    ileri = 0;
  };
  R.SESLER = SESLER;
})();
