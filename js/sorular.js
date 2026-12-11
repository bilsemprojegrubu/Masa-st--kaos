/* =====================================================================
   Masaüstü Kaosu – SORU MOTORU
   • Matematik soruları her seferinde yeniden ÜRETİLİR (8. sınıf / LGS
     konuları). Yanlış şıklar öğrencilerin sık yaptığı hatalardan gelir.
   • Diğer dersler data/sorular.js içindeki elle yazılmış sorulardan gelir.
   • O.Sorular.sec(n) → n tane soru: { ders, soru, secenekler[4], dogru, aciklama }
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;

  const S = O.Sorular = {};

  S.DERSLER = {
    matematik: { ad: 'Matematik', renk: '#4361ee' },
    fen: { ad: 'Fen Bilimleri', renk: '#2a9d8f' },
    turkce: { ad: 'Türkçe', renk: '#e76f51' },
    inkilap: { ad: 'İnkılap Tarihi', renk: '#c1121f' },
    ingilizce: { ad: 'İngilizce', renk: '#7b2cbf' },
  };

  /* ---------- Yardımcılar ---------- */
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sec = (l) => l[Math.floor(Math.random() * l.length)];
  const UST = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const ust = (n) => String(n).split('').map((k) => UST[k] || k).join('');
  const eksi = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));  // gerçek eksi işareti
  const ebob = (a, b) => (b ? ebob(b, a % b) : a);
  const kesir = (p, q) => { const g = ebob(p, q); return (p / g) + '/' + (q / g); };
  const kok = (b) => '√' + b;
  const ondalik = (s) => s.replace('.', ',');

  /* Bir doğru + yanlış adaylarından 4 farklı şık yap (tekrarları atar, eksikse yedeklerden doldurur) */
  function siklar(dogru, yanlislar, yedekler) {
    const l = [String(dogru)];
    for (const y of yanlislar.concat(yedekler || [])) {
      const s = String(y);
      if (l.length >= 4) break;
      if (l.indexOf(s) < 0) l.push(s);
    }
    return l;
  }

  /* ---------- Matematik üreteçleri ---------- */
  const URETECLER = [
    // Negatif tabanın kuvveti: (−2)⁴ ile −2⁴ karışıklığı
    function () {
      const b = r(2, 3), e = r(2, 4);
      const v = Math.pow(-b, e);
      return {
        s: '(−' + b + ')' + ust(e) + ' ifadesinin değeri kaçtır?',
        c: siklar(eksi(v), [eksi(-v), eksi(b * e), eksi(-b * e)], [eksi(v + b), eksi(-(v + b)), eksi(v * 2)]),
        a: '(−' + b + ')' + ust(e) + ' = ' + Array(e).fill('(−' + b + ')').join('·') + ' = ' + eksi(v) + '. ' + (e % 2 ? 'Tek kuvvet: işaret eksi kalır.' : 'Çift kuvvet: sonuç pozitif olur.'),
      };
    },
    // Aynı tabanlı üslü çarpma: üsler toplanır
    function () {
      const b = r(2, 5), m = r(2, 5), n = r(2, 6);
      return {
        s: b + ust(m) + ' · ' + b + ust(n) + ' ifadesi hangisine eşittir?',
        c: siklar(b + ust(m + n), [b + ust(m * n), (b * b) + ust(m + n), (b * b) + ust(m * n)], [b + ust(m + n + 1), b + ust(m + n - 1), (b * b) + ust(m + n + 1)]),
        a: 'Tabanlar aynıysa üsler toplanır: ' + b + ust(m) + ' · ' + b + ust(n) + ' = ' + b + ust(m + n) + '.',
      };
    },
    // Tam kare sayının karekökü
    function () {
      const k = r(6, 15), x = k * k;
      return {
        s: kok(x) + ' kaçtır?',
        c: siklar(k, [k % 2 ? 2 * k : x / 2, k + 1, k - 1], [k + 2, k - 2]),
        a: k + ' · ' + k + ' = ' + x + ' olduğu için ' + kok(x) + ' = ' + k + '.',
      };
    },
    // Karekökün hangi iki tam sayı arasında olduğu
    function () {
      const k = r(4, 11), x = k * k + r(1, 2 * k);
      return {
        s: kok(x) + ' hangi iki ardışık tam sayı arasındadır?',
        c: siklar(k + ' ile ' + (k + 1), [(k - 1) + ' ile ' + k, (k + 1) + ' ile ' + (k + 2), Math.floor(x / 2) + ' ile ' + (Math.floor(x / 2) + 1)]),
        a: k + '² = ' + (k * k) + ' ve ' + (k + 1) + '² = ' + ((k + 1) * (k + 1)) + '. ' + x + ' bu ikisinin arasında.',
      };
    },
    // a√b biçiminde yazma
    function () {
      const b = sec([2, 3, 5, 6, 7]);
      let a = r(2, 5);
      if (a === b) a = a === 5 ? 4 : a + 1;
      const x = a * a * b;
      return {
        s: kok(x) + ' ifadesi hangisine eşittir?',
        c: siklar(a + kok(b), [(a * a) + kok(b), b + kok(a), (a + 1) + kok(b)]),
        a: kok(x) + ' = √(' + (a * a) + '·' + b + ') = ' + a + kok(b) + ' (' + (a * a) + ' kökün dışına ' + a + ' olarak çıkar).',
      };
    },
    // EBOB
    function () {
      const g = r(2, 9);
      let p = r(2, 7), q = r(2, 7);
      while (q === p || ebob(p, q) !== 1) q = r(2, 7);
      const A = g * p, B = g * q, ekok = g * p * q;
      return {
        s: A + ' ve ' + B + ' sayılarının EBOB\'u kaçtır?',
        c: siklar(g, [ekok, Math.min(A, B), g * 2], [1, g + 1]),
        a: 'İkisini de tam bölen en büyük sayı ' + g + ' (' + A + ' = ' + g + '·' + p + ', ' + B + ' = ' + g + '·' + q + ').',
      };
    },
    // EKOK
    function () {
      const g = r(2, 6);
      let p = r(2, 5), q = r(2, 5);
      while (q === p || ebob(p, q) !== 1) q = r(2, 5);
      const A = g * p, B = g * q, ekok = g * p * q;
      return {
        s: A + ' ve ' + B + ' sayılarının EKOK\'u kaçtır?',
        c: siklar(ekok, [g, A * B, ekok * 2], [ekok + g]),
        a: 'İkisinin de katı olan en küçük sayı ' + ekok + '.',
      };
    },
    // Olasılık
    function () {
      const k = r(2, 7);
      let m = r(2, 7);
      if (m === k) m = k === 7 ? 6 : k + 1;
      const t = k + m;
      return {
        s: 'Bir torbada ' + k + ' kırmızı ve ' + m + ' mavi top var. Rastgele çekilen topun kırmızı olma olasılığı kaçtır?',
        c: siklar(kesir(k, t), [kesir(k, m), kesir(m, t), kesir(1, t)], [kesir(1, k + 1)]),
        a: 'Olasılık = istenen / tüm durumlar = ' + k + '/' + t + (kesir(k, t) !== k + '/' + t ? ' = ' + kesir(k, t) : '') + '.',
      };
    },
    // Birinci dereceden denklem
    function () {
      const x = r(2, 12), a = r(2, 7), b = r(2, 15), c = a * x + b;
      const isaretHatasi = (c + b) % a === 0 ? (c + b) / a : x + 2;
      return {
        s: a + 'x + ' + b + ' = ' + c + ' ise x kaçtır?',
        c: siklar(x, [isaretHatasi, c - b, x + 1], [x - 1, x + 3]),
        a: a + 'x = ' + c + ' − ' + b + ' = ' + (c - b) + ', x = ' + (c - b) + ' ÷ ' + a + ' = ' + x + '.',
      };
    },
    // Özdeşlik (x + a)²
    function () {
      const a = r(2, 9);
      return {
        s: '(x + ' + a + ')² ifadesinin açılımı hangisidir?',
        c: siklar('x² + ' + (2 * a) + 'x + ' + (a * a), ['x² + ' + (a * a), 'x² + ' + a + 'x + ' + (a * a), 'x² + ' + (2 * a) + 'x + ' + (2 * a)]),
        a: '(x + a)² = x² + 2ax + a²  →  x² + ' + (2 * a) + 'x + ' + (a * a) + '.',
      };
    },
    // Pisagor
    function () {
      const [p, q, h] = sec([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
      return {
        s: 'Dik kenarları ' + p + ' cm ve ' + q + ' cm olan dik üçgenin hipotenüsü kaç cm\'dir?',
        c: siklar(h, [p + q, h + 1, h - 1], [h + 2, h - 2]),
        a: p + '² + ' + q + '² = ' + (p * p) + ' + ' + (q * q) + ' = ' + (h * h) + ', ' + kok(h * h) + ' = ' + h + '.',
      };
    },
    // Eşitsizlik
    function () {
      const a = r(2, 5), k = r(2, 9), b = r(1, 9), c = a * k - b;
      return {
        s: a + 'x − ' + b + ' > ' + eksi(c) + ' eşitsizliğini sağlayan en küçük tam sayı kaçtır?',
        c: siklar(k + 1, [k, k - 1, k + 2], [k + 3]),
        a: a + 'x > ' + (c + b) + ' → x > ' + k + '. Bunu sağlayan en küçük tam sayı ' + (k + 1) + '.',
      };
    },
    // Bilimsel gösterim (küçük sayı)
    function () {
      const d1 = r(1, 9), d2 = r(1, 9), n = r(3, 6);
      const sayi = '0,' + '0'.repeat(n - 1) + d1 + d2;
      const m = d1 + ',' + d2;
      return {
        s: sayi + ' sayısının bilimsel gösterimi hangisidir?',
        c: siklar(m + ' × 10' + ust(-n), [String(d1) + d2 + ' × 10' + ust(-(n + 1)), m + ' × 10' + ust(n), m + ' × 10' + ust(-(n - 1))]),
        a: 'Virgül ' + n + ' basamak sağa kayar: ' + m + ' × 10' + ust(-n) + '. (1 ≤ katsayı < 10 olmalı.)',
      };
    },
  ];
  S.URETECLER = URETECLER;

  function karistir(l) {
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }

  /* Ham soruyu oyun biçimine çevir: şıkları karıştır, doğrunun yerini tut */
  function bicimle(ders, h, kimlik) {
    const sira = karistir([0, 1, 2, 3]);
    return {
      kimlik,
      ders,
      soru: h.s,
      secenekler: sira.map((i) => h.c[i]),
      dogru: sira.indexOf(0),
      cevap: h.c[0],
      aciklama: h.a || '',
    };
  }

  S.matematikUret = function (i) {
    const n = i === undefined ? Math.floor(Math.random() * URETECLER.length) : i;
    return bicimle('matematik', URETECLER[n](), 'mat' + n);
  };

  /* Son sorulanlar tekrar gelmesin */
  const son = [];
  const SON_SINIR = 24;

  /* n soru seç: her biri farklı dersten olmaya çalışır */
  S.sec = function (n) {
    const havuz = O.SORULAR || [];
    const dersler = karistir(Object.keys(S.DERSLER));
    const cikti = [];
    for (let k = 0; k < n; k++) {
      const ders = dersler[k % dersler.length];
      let q = null;
      if (ders !== 'matematik') {
        const adaylar = [];
        havuz.forEach((h, i) => { if (h.d === ders && son.indexOf('el' + i) < 0) adaylar.push(i); });
        if (!adaylar.length) havuz.forEach((h, i) => { if (h.d === ders) adaylar.push(i); });
        if (adaylar.length) { const i = sec(adaylar); q = bicimle(ders, havuz[i], 'el' + i); }
      }
      if (!q) {
        let i, d = 0;
        do { i = Math.floor(Math.random() * URETECLER.length); d++; } while (son.indexOf('mat' + i) >= 0 && d < 20);
        q = S.matematikUret(i);
      }
      son.push(q.kimlik);
      if (son.length > SON_SINIR) son.shift();
      cikti.push(q);
    }
    return cikti;
  };

  /* Test için: bir sorunun kurallara uyup uymadığına bak */
  S.gecerliMi = function (q) {
    if (!q || !q.soru || !Array.isArray(q.secenekler) || q.secenekler.length !== 4) return false;
    if (new Set(q.secenekler.map(String)).size !== 4) return false;
    if (q.dogru < 0 || q.dogru > 3) return false;
    return String(q.secenekler[q.dogru]) === String(q.cevap);
  };
})();
