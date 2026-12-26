/* =====================================================================
   Masaüstü Kaosu – SORU MOTORU
   • Matematik soruları her seferinde yeniden ÜRETİLİR (8. sınıf / LGS
     konuları). Sayılar her seferinde değişir; doğru cevabı ve yanlış
     şıkları kod hesaplar. Yanlış şıklar öğrencilerin SIK YAPTIĞI
     HATALARDAN gelir (işaret hatası, üs kuralını karıştırma…).
   • Diğer dersler data/sorular.js içindeki elle yazılmış sorulardan gelir.
   • Zorluk bölümlerle artar (ayarlar.js → sorular.zorluk).
   • Aynı oturumda aynı soru tekrar gelmez.
   • O.Sorular.sec(n, { bolum }) → n soru:
       { kimlik, ders, konu, zorluk, soru, secenekler[4], dogru, cevap, aciklama }
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;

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
  // Listeden rastgele iki farklı öğe (doğru cevabın sırası tahmin edilemesin diye yanlış üsler her seferinde değişir)
  const uzak2 = (l) => { const k = l.slice(); const a = k.splice(Math.floor(Math.random() * k.length), 1)[0]; return [a, k[Math.floor(Math.random() * k.length)]]; };
  const UST = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const ust = (n) => String(n).split('').map((k) => UST[k] || k).join('');
  const eksi = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));  // gerçek eksi işareti
  const ebob = (a, b) => (b ? ebob(b, a % b) : Math.abs(a));
  /* Sadeleştirilmiş kesir; payda 1 ise tam sayı. İşaret başa gelir. */
  const kesir = (p, q) => {
    if (q < 0) { p = -p; q = -q; }
    const g = ebob(Math.abs(p), q) || 1;
    p /= g; q /= g;
    return q === 1 ? eksi(p) : (p < 0 ? '−' : '') + Math.abs(p) + '/' + q;
  };
  const kok = (b) => '√' + b;
  const katsayi = (a, harf) => (a === 1 ? harf : a + harf);  // 1x → x
  const nokta = (x, y) => '(' + eksi(x) + ', ' + eksi(y) + ')';
  /* "x + 3" / "x − 3" */
  const arti = (n) => (n < 0 ? ' − ' + Math.abs(n) : ' + ' + n);

  /* ---- Şık dengeleme: doğru cevap hep "en küçük / ortadaki" olmasın ----
     Şıklar sayı, üslü sayı (3⁷) ya da kesirse, doğru cevabın büyüklük sırası
     (en küçük … en büyük) her soruda rastgele olur. Yoksa oyuncu şıkların
     boyuna bakıp cevabı tahmin eder. Sayı olmayan şıklara (x² + 3x gibi) dokunulmaz. */
  const UST_SAYI = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  function sikTur(s) {
    s = String(s).replace(/−/g, '-');
    let m = s.match(/^(\d+)([⁰¹²³⁴-⁹⁻]+)$/);
    if (m) {
      const us = Number([...m[2]].map((c) => (c === '⁻' ? '-' : UST_SAYI[c])).join(''));
      return { tur: 'us', taban: Number(m[1]), us, deger: Math.pow(Number(m[1]), us) };
    }
    m = s.match(/^(-?\d+)\/(\d+)$/);
    if (m) return { tur: 'kesir', pay: Number(m[1]), payda: Number(m[2]), deger: Number(m[1]) / Number(m[2]) };
    m = s.match(/^-?\d+$/);
    if (m) return { tur: 'tam', deger: Number(s) };
    return null;
  }
  /* Doğru cevabın yakınında, belirtilen yönde (-1 küçük / +1 büyük) yeni şık adayları */
  function sikAdaylari(d, yon) {
    const l = [];
    for (let j = 1; j <= 6; j++) {
      if (d.tur === 'us') { const u = d.us + yon * j; if (u >= 1 || u <= -1) l.push(d.taban + ust(u)); }
      else if (d.tur === 'tam') {
        const adim = Math.max(1, Math.round(Math.abs(d.deger) * 0.1)) * j;
        l.push(eksi(d.deger + yon * adim));
        if (Math.abs(d.deger) > 20) l.push(eksi(d.deger + yon * j));
      } else { l.push(kesir(d.pay + yon * j, d.payda)); }
    }
    return l;
  }
  function dengele(l) {
    const ds = l.map(sikTur);
    if (ds.some((d) => d === null)) return l;
    const dogru = ds[0];
    const gorulen = new Set([dogru.deger.toFixed(9)]);
    const alt = [], ust2 = [];          // doğrudan küçük / büyük yanlışlar
    for (let i = 1; i < l.length; i++) {
      const anahtar = ds[i].deger.toFixed(9);
      if (gorulen.has(anahtar)) continue;   // değeri aynı olan şık atılır
      gorulen.add(anahtar);
      (ds[i].deger < dogru.deger ? alt : ust2).push({ s: l[i], v: ds[i].deger });
    }
    const hedefAlt = Math.floor(Math.random() * 4);          // doğrunun altında kaç şık olsun
    const dogruyaYakin = (a, b) => Math.abs(a.v - dogru.deger) - Math.abs(b.v - dogru.deger);
    alt.sort(dogruyaYakin); ust2.sort(dogruyaYakin);
    const doldur = (liste, yon, adet) => {
      while (liste.length > adet) liste.pop();               // en uzaktakileri at
      for (const c of sikAdaylari(dogru, yon)) {
        if (liste.length >= adet) break;
        const dc = sikTur(c);
        if (!dc || gorulen.has(dc.deger.toFixed(9)) || (yon < 0) !== (dc.deger < dogru.deger)) continue;
        gorulen.add(dc.deger.toFixed(9));
        liste.push({ s: c, v: dc.deger });
      }
    };
    doldur(alt, -1, hedefAlt);
    doldur(ust2, 1, 3 - hedefAlt);
    const sonuc = [l[0]].concat(alt.map((x) => x.s), ust2.map((x) => x.s));
    return sonuc.length === 4 ? sonuc : l;                   // olmadıysa eskisi kalsın
  }

  /* Bir doğru + yanlış adaylarından 4 farklı şık yap (tekrarları atar, eksikse yedeklerden doldurur) */
  function siklar(dogru, yanlislar, yedekler, dengesiz) {
    const l = [String(dogru)];
    for (const y of yanlislar.concat(yedekler || [])) {
      const s = String(y);
      if (l.length >= 4) break;
      if (l.indexOf(s) < 0) l.push(s);
    }
    return dengesiz ? l : dengele(l);   // dengesiz: şıklar birbirinden bağımsız doğru/yanlış değilse ("hangisi olabilir/olamaz")
  }

  /* ---------- Matematik üreteçleri ----------
     Her şablon: { k: konu, z: zorluk (1 kolay, 2 orta, 3 zor), f: üret }
     f() → { s: soru, c: [DOĞRU, yanlış, yanlış, yanlış], a: açıklama } */
  const URETECLER = [
    /* ===== Üslü ifadeler ===== */
    { k: 'Üslü İfadeler', z: 1, f() {
      // Negatif tabanın kuvveti: (−2)⁴ ile −2⁴ karışıklığı
      const b = r(2, 3), e = r(2, 4);
      const v = Math.pow(-b, e);
      return {
        s: '(−' + b + ')' + ust(e) + ' ifadesinin değeri kaçtır?',
        c: siklar(eksi(v), [eksi(-v), eksi(b * e), eksi(-b * e)], [eksi(v + b), eksi(-(v + b)), eksi(v * 2)]),
        a: '(−' + b + ')' + ust(e) + ' = ' + Array(e).fill('(−' + b + ')').join('·') + ' = ' + eksi(v) + '. ' + (e % 2 ? 'Tek kuvvet: işaret eksi kalır.' : 'Çift kuvvet: sonuç pozitif olur.'),
      };
    } },
    { k: 'Üslü İfadeler', z: 1, f() {
      // Aynı tabanlı çarpma: üsler toplanır
      const b = r(2, 5), m = r(2, 5), n = r(2, 6);
      return {
        s: b + ust(m) + ' · ' + b + ust(n) + ' ifadesi hangisine eşittir?',
        c: siklar(b + ust(m + n), [b + ust(m * n), (b * b) + ust(m + n), (b * b) + ust(m * n)], [b + ust(m + n + 1), b + ust(m + n - 1), (b * b) + ust(m + n + 1)]),
        a: 'Tabanlar aynıysa çarpmada üsler toplanır: ' + b + ust(m) + ' · ' + b + ust(n) + ' = ' + b + ust(m + n) + '.',
      };
    } },
    { k: 'Üslü İfadeler', z: 1, f() {
      // Aynı tabanlı bölme: üsler çıkarılır
      const b = r(2, 7), n = r(2, 4), m = n + r(2, 5);
      return {
        s: b + ust(m) + ' ÷ ' + b + ust(n) + ' ifadesi hangisine eşittir?',
        c: siklar(b + ust(m - n), [b + ust(m + n), b + ust(m * n), '1' + ust(m - n)], [b + ust(m - n + 1), b + ust(m - n - 1)]),
        a: 'Tabanlar aynıysa bölmede üsler çıkarılır: ' + m + ' − ' + n + ' = ' + (m - n) + '.',
      };
    } },
    { k: 'Üslü İfadeler', z: 2, f() {
      // Üssün üssü: üsler çarpılır
      const b = r(2, 5), m = r(2, 4), n = r(2, 4);
      return {
        s: '(' + b + ust(m) + ')' + ust(n) + ' ifadesi hangisine eşittir?',
        c: siklar(b + ust(m * n), [b + ust(m + n), (b * n) + ust(m), b + ust(Math.pow(m, n))], [b + ust(m * n + 1), b + ust(m * n - 1)]),
        a: 'Üssün üssü alınırken üsler çarpılır: (' + b + ust(m) + ')' + ust(n) + ' = ' + b + ust(m * n) + '.',
      };
    } },
    { k: 'Üslü İfadeler', z: 2, f() {
      // Negatif üs: 2⁻³ = 1/8
      const [b, n] = sec([[2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [4, 2], [5, 2], [10, 2], [10, 3]]);
      const p = Math.pow(b, n);
      return {
        s: b + ust(-n) + ' ifadesinin değeri kaçtır?',
        c: siklar('1/' + p, [eksi(-p), eksi(-b * n), '1/' + (b * n)], ['−1/' + p, String(p)]),
        a: 'Negatif üs, sayının çarpmaya göre tersini alır: ' + b + ust(-n) + ' = 1/' + b + ust(n) + ' = 1/' + p + '.',
      };
    } },
    { k: 'Üslü İfadeler', z: 3, f() {
      // Aynı üslü ifadelerin toplamı: 3ⁿ + 3ⁿ + 3ⁿ = 3ⁿ⁺¹
      const b = sec([2, 3, 4, 5]), n = r(3, 9);
      const terimler = Array(b).fill(b + ust(n)).join(' + ');
      return {
        s: terimler + ' toplamı hangisine eşittir?',
        c: siklar(b + ust(n + 1), [b + ust(b * n), (b * b) + ust(n), b + ust(n + b)], [b + ust(n + 2), (b * b) + ust(b * n)]),
        a: b + ' tane ' + b + ust(n) + ' toplamı ' + b + ' · ' + b + ust(n) + ' = ' + b + ust(n + 1) + ' eder.',
      };
    } },
    { k: 'Üslü İfadeler', z: 1, f() {
      // 10’un kuvvetleriyle çarpma
      const d1 = r(1, 9), d2 = r(1, 9), n = r(2, 3);
      const deger = (d1 * 10 + d2) * Math.pow(10, n - 1);
      return {
        s: d1 + ',' + d2 + ' × 10' + ust(n) + ' kaçtır?',
        c: siklar(deger, [deger / 10, deger * 10, deger * 100]),
        a: '10' + ust(n) + ' ile çarpınca virgül ' + n + ' basamak sağa kayar: ' + deger + '.',
      };
    } },
    { k: 'Üslü İfadeler', z: 2, f() {
      // Bilimsel gösterim (küçük sayı)
      const d1 = r(1, 9), d2 = r(1, 9), n = r(3, 6);
      const sayi = '0,' + '0'.repeat(n - 1) + d1 + d2;
      const m = d1 + ',' + d2;
      return {
        s: sayi + ' sayısının bilimsel gösterimi hangisidir? (a × 10ⁿ biçiminde, 1 ≤ a < 10)',
        c: siklar(m + ' × 10' + ust(-n), [String(d1) + d2 + ' × 10' + ust(-(n + 1)), m + ' × 10' + ust(n)].concat(uzak2([-(n - 1), -(n + 1), -(n - 2), -(n + 2)]).map((e) => m + ' × 10' + ust(e)))),
        a: 'Virgül ' + n + ' basamak sağa kayar: ' + m + ' × 10' + ust(-n) + '. (Katsayı 1 ile 10 arasında olmalı.)',
      };
    } },
    { k: 'Üslü İfadeler', z: 1, f() {
      // Bilimsel gösterim (büyük sayı)
      const d1 = r(1, 9), d2 = r(1, 9), n = r(3, 7);
      const sayi = String(d1) + d2 + '0'.repeat(n - 1);
      const m = d1 + ',' + d2;
      return {
        s: sayi + ' sayısının bilimsel gösterimi hangisidir? (a × 10ⁿ biçiminde, 1 ≤ a < 10)',
        c: siklar(m + ' × 10' + ust(n), [String(d1) + d2 + ' × 10' + ust(n)].concat(uzak2([n - 1, n + 1, n - 2, n + 2]).map((e) => m + ' × 10' + ust(e)))),
        a: 'Virgülü ilk rakamdan sonraya koyarız; virgül ' + n + ' basamak sola kayar: ' + m + ' × 10' + ust(n) + '.',
      };
    } },

    /* ===== Kareköklü ifadeler ===== */
    { k: 'Kareköklü İfadeler', z: 1, f() {
      const k = r(6, 15), x = k * k;
      return {
        s: kok(x) + ' kaçtır?',
        c: siklar(k, [x % 2 ? 2 * k : x / 2, k + 1, k - 1], [k + 2, k - 2]),
        a: k + ' · ' + k + ' = ' + x + ' olduğu için ' + kok(x) + ' = ' + k + '.',
      };
    } },
    { k: 'Kareköklü İfadeler', z: 2, f() {
      const k = r(4, 11), x = k * k + r(1, 2 * k);
      return {
        s: kok(x) + ' hangi iki ardışık tam sayı arasındadır?',
        c: siklar(k + ' ile ' + (k + 1), [(k - 1) + ' ile ' + k, (k + 1) + ' ile ' + (k + 2), Math.floor(x / 2) + ' ile ' + (Math.floor(x / 2) + 1)]),
        a: k + '² = ' + (k * k) + ' ve ' + (k + 1) + '² = ' + ((k + 1) * (k + 1)) + '. ' + x + ' bu ikisinin arasında.',
      };
    } },
    { k: 'Kareköklü İfadeler', z: 2, f() {
      // a√b biçiminde yazma
      const b = sec([2, 3, 5, 6, 7]);
      let a = r(2, 5);
      if (a === b) a = a === 5 ? 4 : a + 1;
      const x = a * a * b;
      return {
        s: kok(x) + ' ifadesi hangisine eşittir?',
        c: siklar(a + kok(b), [(a * a) + kok(b), b + kok(a), (a + 1) + kok(b)]),
        a: kok(x) + ' = √(' + (a * a) + '·' + b + ') = ' + a + kok(b) + ' (' + (a * a) + ' kökün dışına ' + a + ' olarak çıkar).',
      };
    } },
    { k: 'Kareköklü İfadeler', z: 2, f() {
      // √b · √(b·k²) = b·k
      const b = sec([2, 3, 5]), k = r(2, 4);
      const ikinci = b * k * k;
      return {
        s: kok(b) + ' · ' + kok(ikinci) + ' işleminin sonucu kaçtır?',
        c: siklar(b * k, [b * k * k, 2 * b * k, kok(b + ikinci)], [b * k + 1]),
        a: kok(b) + ' · ' + kok(ikinci) + ' = √(' + b + '·' + ikinci + ') = ' + kok(b * ikinci) + ' = ' + (b * k) + '.',
      };
    } },
    { k: 'Kareköklü İfadeler', z: 2, f() {
      // a√b + c√b = (a+c)√b
      const b = sec([2, 3, 5, 6, 7]), a = r(2, 6), c = r(2, 6);
      return {
        s: a + kok(b) + ' + ' + c + kok(b) + ' işleminin sonucu hangisidir?',
        c: siklar((a + c) + kok(b), [(a + c) + kok(2 * b), (a * c) + kok(b), (a * c) + kok(2 * b)], [(a + c + 1) + kok(b), (a + c - 1) + kok(b), (2 * (a + c)) + kok(b)]),
        a: 'Kök içleri aynıysa katsayılar toplanır, kök içi aynı kalır: ' + (a + c) + kok(b) + '.',
      };
    } },
    { k: 'Kareköklü İfadeler', z: 3, f() {
      // √(p²b) + √(q²b): önce sadeleştir, sonra topla
      const b = sec([2, 3, 5]);
      const p = r(2, 3), q = r(p + 1, 5);
      const A = p * p * b, B = q * q * b;
      return {
        s: kok(A) + ' + ' + kok(B) + ' işleminin sonucu hangisidir?',
        c: siklar((p + q) + kok(b), [kok(A + B), (p * q) + kok(b), (p + q) + kok(2 * b)], [(p + q + 1) + kok(b)]),
        a: kok(A) + ' = ' + p + kok(b) + ', ' + kok(B) + ' = ' + q + kok(b) + '; toplam ' + (p + q) + kok(b) + '. (√a + √b, √(a+b) değildir!)',
      };
    } },
    { k: 'Kareköklü İfadeler', z: 1, f() {
      // İrrasyonel sayıyı bulma
      const ir = sec([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 19, 20, 21, 22, 23]);
      const tk = sec([4, 9, 16, 25, 36, 49, 64, 81, 100]);
      return {
        s: sec(['Aşağıdakilerden hangisi irrasyonel bir sayıdır?', 'Hangisi rasyonel sayı DEĞİLDİR, yani irrasyoneldir?', 'Aşağıdaki sayılardan hangisi iki tam sayının oranı olarak yazılamaz?']),
        c: siklar(kok(ir), [kok(tk), sec(['3/4', '2/5', '5/8']), sec(['0,25', '1,5', '−2'])]),
        a: ir + ' tam kare olmadığı için ' + kok(ir) + ' iki tam sayının oranı olarak yazılamaz, irrasyoneldir.',
      };
    } },

    /* ===== Çarpanlar ve katlar ===== */
    { k: 'Çarpanlar ve Katlar', z: 1, f() {
      const g = r(2, 9);
      let p = r(2, 7), q = r(2, 7);
      while (q === p || ebob(p, q) !== 1) q = r(2, 7);
      const A = g * p, B = g * q, ekok = g * p * q;
      return {
        s: A + ' ve ' + B + ' sayılarının EBOB’u kaçtır?',
        c: siklar(g, [ekok, Math.min(A, B), g * 2], [1, g + 1]),
        a: 'İkisini de tam bölen en büyük sayı ' + g + ' (' + A + ' = ' + g + '·' + p + ', ' + B + ' = ' + g + '·' + q + ').',
      };
    } },
    { k: 'Çarpanlar ve Katlar', z: 2, f() {
      const g = r(2, 6);
      let p = r(2, 5), q = r(2, 5);
      while (q === p || ebob(p, q) !== 1) q = r(2, 5);
      const A = g * p, B = g * q, ekok = g * p * q;
      return {
        s: A + ' ve ' + B + ' sayılarının EKOK’u kaçtır?',
        c: siklar(ekok, [g, A * B, ekok * 2], [ekok + g]),
        a: 'İkisinin de katı olan en küçük sayı ' + ekok + '.',
      };
    } },
    { k: 'Çarpanlar ve Katlar', z: 2, f() {
      // Asal çarpanlara ayırma
      const a = r(1, 4), b = r(1, 3);
      let x = a, y = b;
      if (x === y) x = x + 1;
      const n = Math.pow(2, x) * Math.pow(3, y);
      const yaz = (p, q) => '2' + (p > 1 ? ust(p) : '') + ' · 3' + (q > 1 ? ust(q) : '');
      return {
        s: n + ' sayısının asal çarpanlarına ayrılmış hâli hangisidir?',
        c: siklar(yaz(x, y), [yaz(y, x), (x > 1 ? Math.pow(2, x) : 4) + ' · 3' + (y > 1 ? ust(y) : ''), y > 1 ? '2' + (x > 1 ? ust(x) : '') + ' · ' + Math.pow(3, y) : yaz(x + 1, y)], [yaz(x + 1, y), yaz(x, y + 1)]),
        a: n + ' = ' + Math.pow(2, x) + ' · ' + Math.pow(3, y) + ' = ' + yaz(x, y) + '. Çarpanların hepsi asal olmalı (4, 9 asal değil).',
      };
    } },
    { k: 'Çarpanlar ve Katlar', z: 3, f() {
      // EKOK problemi
      const [A, B] = sec([[4, 6], [6, 8], [6, 9], [8, 12], [10, 15], [9, 12], [6, 10], [12, 18]]);
      const e = A * B / ebob(A, B);
      const ad = sec([['Ece', 'Can'], ['Elif', 'Mert'], ['Zeynep', 'Ali'], ['Deniz', 'Ayşe']]);
      return {
        s: ad[0] + ' ' + A + ' günde bir, ' + ad[1] + ' ' + B + ' günde bir kütüphaneye gidiyor. Bugün birlikte gittiler. En az kaç gün sonra yine birlikte giderler?',
        c: siklar(e, [A * B, ebob(A, B), A + B], [e * 2]),
        a: 'İkisinin de katı olan en küçük sayı aranır: EKOK(' + A + ', ' + B + ') = ' + e + '.',
      };
    } },
    { k: 'Çarpanlar ve Katlar', z: 2, f() {
      // Aralarında asal
      const asal = sec([[8, 15], [9, 14], [4, 25], [10, 21], [12, 35], [16, 27], [14, 15], [9, 20], [15, 28], [21, 22], [25, 36], [18, 35], [22, 27], [26, 33], [32, 45]]);
      const degil = [[6, 9], [10, 15], [12, 18], [8, 14], [15, 21], [14, 21], [6, 20], [9, 12], [10, 25], [14, 28], [18, 27], [20, 30], [16, 24], [21, 35]].sort(() => Math.random() - 0.5).slice(0, 3);
      const y = (p) => p[0] + ' ve ' + p[1];
      return {
        s: sec(['Aşağıdaki sayı ikililerinden hangisi aralarında asaldır?', 'Hangi iki sayının ortak böleni yalnızca 1’dir?', 'Hangi sayı ikilisinin EBOB’u 1’dir?']),
        c: siklar(y(asal), degil.map(y)),
        a: 'Ortak böleni yalnızca 1 olan sayılar aralarında asaldır: EBOB(' + asal[0] + ', ' + asal[1] + ') = 1.',
      };
    } },

    /* ===== Basit olayların olasılığı ===== */
    { k: 'Olasılık', z: 1, f() {
      const k = r(2, 7);
      let m = r(2, 7);
      if (m === k) m = k === 7 ? 6 : k + 1;
      const t = k + m;
      return {
        s: 'Bir torbada ' + k + ' kırmızı ve ' + m + ' mavi top var. Rastgele çekilen topun kırmızı olma olasılığı kaçtır?',
        c: siklar(kesir(k, t), [kesir(k, m), kesir(m, t), kesir(1, t)], [kesir(1, k + 1)]),
        a: 'Olasılık = istenen durum / tüm durumlar = ' + k + '/' + t + (kesir(k, t) !== k + '/' + t ? ' = ' + kesir(k, t) : '') + '.',
      };
    } },
    { k: 'Olasılık', z: 1, f() {
      // Zar
      const k = r(2, 4);
      const ist = 6 - k;
      const ek = k === 2 ? '’den' : '’ten';  // 2’den, 3’ten, 4’ten
      return {
        s: 'Bir zar atılıyor. Üst yüze ' + k + ek + ' büyük bir sayı gelme olasılığı kaçtır?',
        c: siklar(kesir(ist, 6), [kesir(k, 6), kesir(ist + 1, 6), kesir(1, 6)], [kesir(ist - 1, 6)]),
        a: k + ek + ' büyük ' + ist + ' sayı var (' + Array.from({ length: ist }, (_, i) => k + 1 + i).join(', ') + '); olasılık ' + ist + '/6' + (kesir(ist, 6) !== ist + '/6' ? ' = ' + kesir(ist, 6) : '') + '.',
      };
    } },
    { k: 'Olasılık', z: 2, f() {
      // Olasılık değeri 0 ile 1 arasında olur
      const olamaz = sec(['5/4', '1,2', '−1/3', '7/6', '−0,5', '3/2', '1,5', '−2/5', '9/8', '−0,2', '2']);
      const olur = sec([['0', '1', '3/7'], ['0', '1', '0,4'], ['1', '2/9', '5/8'], ['0', '0,75', '1/3'], ['1/2', '0,9', '1'], ['0', '0,05', '6/7']]);
      return {
        s: sec(['Aşağıdakilerden hangisi bir olayın olma olasılığı OLAMAZ?', 'Hangisi hiçbir olayın olasılığı olarak yazılamaz?', 'Aşağıdaki değerlerden hangisi olasılık değeri OLAMAZ?']),
        c: siklar(olamaz, olur, [], true),
        a: 'Olasılık her zaman 0 ile 1 arasındadır (0 ve 1 dâhil). ' + olamaz + ' bu aralıkta değil.',
      };
    } },

    /* ===== Cebirsel ifadeler ve özdeşlikler ===== */
    { k: 'Cebirsel İfadeler', z: 1, f() {
      // Dağılma: a(x − b)
      const a = r(2, 7), b = r(2, 9);
      return {
        s: a + '(x − ' + b + ') ifadesi hangisine eşittir?',
        c: siklar(a + 'x − ' + (a * b), [a + 'x − ' + b, a + 'x + ' + (a * b), 'x − ' + (a * b)]),
        a: 'Parantezin önündeki sayı içerideki HER terimle çarpılır: ' + a + '·x − ' + a + '·' + b + ' = ' + a + 'x − ' + (a * b) + '.',
      };
    } },
    { k: 'Cebirsel İfadeler', z: 1, f() {
      // Ortak çarpan parantezine alma
      const k = r(2, 9);
      let m = r(2, 9);
      if (m === k) m = m === 9 ? 8 : m + 1;
      return {
        s: (k) + 'x + ' + (k * m) + ' ifadesinin çarpanlarına ayrılmış hâli hangisidir?',
        c: siklar(k + '(x + ' + m + ')', [k + '(x + ' + (k * m) + ')', m + '(x + ' + k + ')', (k * m) + '(x + 1)']),
        a: 'İki terimde de ' + k + ' çarpanı var: ' + k + 'x + ' + (k * m) + ' = ' + k + '(x + ' + m + ').',
      };
    } },
    { k: 'Cebirsel İfadeler', z: 2, f() {
      // Değer bulma (negatif sayının karesi)
      const a = r(2, 4), b = r(1, 9), x = sec([-3, -2, 2, 3]);
      const v = a * x * x - b;
      return {
        s: 'x = ' + eksi(x) + ' için ' + a + 'x² − ' + b + ' ifadesinin değeri kaçtır?',
        c: siklar(eksi(v), [eksi((a * x) * (a * x) - b), eksi(a * 2 * x - b), eksi(a * x * x + b)], [eksi(-a * x * x - b), eksi(v + 2), eksi(v - 2)]),
        a: 'Önce üs: (' + eksi(x) + ')² = ' + (x * x) + '. Sonra ' + a + '·' + (x * x) + ' − ' + b + ' = ' + eksi(v) + '.',
      };
    } },
    { k: 'Özdeşlikler', z: 2, f() {
      const a = r(2, 9);
      return {
        s: '(x + ' + a + ')² ifadesinin açılımı hangisidir?',
        c: siklar('x² + ' + (2 * a) + 'x + ' + (a * a), ['x² + ' + (a * a), 'x² + ' + a + 'x + ' + (a * a), 'x² + ' + (2 * a) + 'x + ' + (2 * a)], ['x² + ' + (a * a) + 'x + ' + (2 * a), 'x² + ' + a + 'x + ' + (2 * a), 'x² + ' + (2 * a) + 'x + ' + a]),
        a: '(a + b)² = a² + 2ab + b² → x² + ' + (2 * a) + 'x + ' + (a * a) + '.',
      };
    } },
    { k: 'Özdeşlikler', z: 2, f() {
      const a = r(2, 9);
      return {
        s: '(x − ' + a + ')² ifadesinin açılımı hangisidir?',
        c: siklar('x² − ' + (2 * a) + 'x + ' + (a * a), ['x² − ' + (a * a), 'x² − ' + (2 * a) + 'x − ' + (a * a), 'x² + ' + (2 * a) + 'x + ' + (a * a)]),
        a: '(a − b)² = a² − 2ab + b²; son terim her zaman artıdır: x² − ' + (2 * a) + 'x + ' + (a * a) + '.',
      };
    } },
    { k: 'Özdeşlikler', z: 3, f() {
      // İki kare farkı
      const a = r(2, 9);
      return {
        s: 'x² − ' + (a * a) + ' ifadesinin çarpanlarına ayrılmış hâli hangisidir?',
        c: siklar('(x − ' + a + ')(x + ' + a + ')', ['(x − ' + a + ')²', '(x + ' + a + ')²', '(x − ' + (a * a) + ')(x + 1)']),
        a: 'İki kare farkı: a² − b² = (a − b)(a + b). ' + (a * a) + ' = ' + a + '² olduğu için (x − ' + a + ')(x + ' + a + ').',
      };
    } },

    /* ===== Doğrusal denklemler ===== */
    { k: 'Doğrusal Denklemler', z: 1, f() {
      const x = r(2, 12), a = r(2, 7), b = r(2, 15), c = a * x + b;
      const isaretHatasi = (c + b) % a === 0 ? (c + b) / a : x + 2;
      return {
        s: a + 'x + ' + b + ' = ' + c + ' ise x kaçtır?',
        c: siklar(x, [isaretHatasi, c - b, x + 1], [x - 1, x + 3]),
        a: a + 'x = ' + c + ' − ' + b + ' = ' + (c - b) + ', x = ' + (c - b) + ' ÷ ' + a + ' = ' + x + '.',
      };
    } },
    { k: 'Doğrusal Denklemler', z: 2, f() {
      // Parantezli denklem
      const a = r(2, 5), b = r(1, 6), x = r(b + 1, b + 9), c = a * (x - b);
      return {
        s: a + '(x − ' + b + ') = ' + c + ' ise x kaçtır?',
        c: siklar(x, [x - 2 * b, (c + b) % a === 0 ? (c + b) / a : x + 1, c / a], [x + 2, x - 1]),
        a: 'İki tarafı ' + a + (a === 2 ? '’ye' : '’e') + ' böl: x − ' + b + ' = ' + (c / a) + ', x = ' + x + '.',
      };
    } },
    { k: 'Doğrusal Denklemler', z: 1, f() {
      // Doğru üzerinde nokta
      const m = r(2, 5), n = r(1, 9), x = r(2, 6);
      return {
        s: 'y = ' + m + 'x + ' + n + ' doğrusu üzerindeki bir noktanın apsisi ' + x + ' ise ordinatı kaçtır?',
        c: siklar(m * x + n, [m * (x + n), m * x, (m + n) * x], [m + x + n, m * x + n + 1, m * x + n - 1, m * x + n + 2, 2 * (m * x + n)]),
        a: 'x yerine ' + x + ' yazılır: y = ' + m + '·' + x + ' + ' + n + ' = ' + (m * x + n) + '.',
      };
    } },
    { k: 'Doğrusal Denklemler', z: 2, f() {
      // Eğim
      const m = sec([-3, -2, -1, 1, 2, 3]), x1 = r(-3, 3), y1 = r(-3, 4), dx = r(1, 3);
      const x2 = x1 + dx, y2 = y1 + m * dx;
      return {
        s: 'A' + nokta(x1, y1) + ' ve B' + nokta(x2, y2) + ' noktalarından geçen doğrunun eğimi kaçtır?',
        c: siklar(eksi(m), [eksi(-m), kesir(1, m), kesir(-1, m)], [eksi(m * 2), eksi(m + (m > 0 ? 1 : -1)), eksi(m * 3), '0']),
        a: 'Eğim = dikey değişim / yatay değişim = (' + eksi(y2) + ' − ' + (y1 < 0 ? '(' + eksi(y1) + ')' : y1) + ') / (' + eksi(x2) + ' − ' + (x1 < 0 ? '(' + eksi(x1) + ')' : x1) + ') = ' + eksi(m * dx) + '/' + dx + ' = ' + eksi(m) + '.',
      };
    } },
    { k: 'Doğrusal Denklemler', z: 2, f() {
      // y eksenini kestiği nokta
      const m = r(2, 6), n = sec([-7, -5, -4, -3, -2, 3, 4, 5, 6, 8]);
      return {
        s: 'y = ' + m + 'x' + arti(n) + ' doğrusu y eksenini hangi noktada keser?',
        c: siklar(nokta(0, n), [nokta(n, 0), nokta(0, m), nokta(m, n)], [nokta(0, -n), nokta(m, 0)]),
        a: 'y eksenindeki noktalarda x = 0’dır: y = ' + m + '·0' + arti(n) + ' = ' + eksi(n) + '. Nokta ' + nokta(0, n) + '.',
      };
    } },

    /* ===== Eşitsizlikler ===== */
    { k: 'Eşitsizlikler', z: 2, f() {
      const a = r(2, 5), k = r(2, 9), b = r(1, 9), c = a * k - b;
      return {
        s: a + 'x − ' + b + ' > ' + eksi(c) + ' eşitsizliğini sağlayan en küçük tam sayı kaçtır?',
        c: siklar(k + 1, [k, k - 1, k + 2], [k + 3]),
        a: a + 'x > ' + (c + b) + ' → x > ' + k + '. Bunu sağlayan en küçük tam sayı ' + (k + 1) + '.',
      };
    } },
    { k: 'Eşitsizlikler', z: 3, f() {
      // Negatif sayıyla bölünce yön değişir
      const a = r(2, 5), k = sec([-5, -4, -3, -2, 2, 3, 4, 5]), b = r(1, 9);
      const c = b - a * k;   // −a·x + b < c  →  x > k
      return {
        s: '−' + a + 'x + ' + b + ' < ' + eksi(c) + ' eşitsizliğinin çözümü hangisidir?',
        c: siklar('x > ' + eksi(k), ['x < ' + eksi(k), 'x > ' + eksi(-k), 'x < ' + eksi(-k)]),
        a: '−' + a + 'x < ' + eksi(c - b) + '. Negatif sayıya (−' + a + ') bölünce eşitsizlik yön değiştirir: x > ' + eksi(k) + '.',
      };
    } },

    /* ===== Üçgenler ===== */
    { k: 'Üçgenler', z: 1, f() {
      const A = r(3, 14) * 5, B = r(3, 14) * 5;
      const C = 180 - A - B;
      if (C <= 10) return URETECLER_ACI();
      return {
        s: 'Bir üçgenin iki iç açısı ' + A + '° ve ' + B + '° ise üçüncü açısı kaç derecedir?',
        c: siklar(C + '°', [(360 - A - B) + '°', (A + B) + '°', (C + 10) + '°'], [(C - 10) + '°']),
        a: 'Üçgenin iç açıları toplamı 180°: 180 − ' + A + ' − ' + B + ' = ' + C + '°.',
      };
    } },
    { k: 'Üçgenler', z: 2, f() {
      // Üçgen eşitsizliği
      const a = r(4, 12), b = r(3, a - 1);
      const alt = a - b, ust_ = a + b;
      const dogru = r(alt + 1, ust_ - 1);
      return {
        s: 'Kenar uzunlukları ' + a + ' cm, ' + b + ' cm ve x cm olan bir üçgende x aşağıdakilerden hangisi olabilir?',
        c: siklar(dogru, [ust_, alt, ust_ + 2], [alt - 1 > 0 ? alt - 1 : ust_ + 3], true),
        a: 'Bir kenar, diğer ikisinin farkından büyük, toplamından küçük olmalı: ' + alt + ' < x < ' + ust_ + '.',
      };
    } },
    { k: 'Üçgenler', z: 2, f() {
      // Pisagor: hipotenüs
      const [p, q, h] = sec([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]]);
      return {
        s: 'Dik kenarları ' + p + ' cm ve ' + q + ' cm olan dik üçgenin hipotenüsü kaç cm’dir?',
        c: siklar(h, [p + q, h + 1, h - 1], [h + 2, h - 2]),
        a: p + '² + ' + q + '² = ' + (p * p) + ' + ' + (q * q) + ' = ' + (h * h) + ', ' + kok(h * h) + ' = ' + h + '.',
      };
    } },
    { k: 'Üçgenler', z: 3, f() {
      // Pisagor: dik kenar
      const [p, q, h] = sec([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
      return {
        s: 'Hipotenüsü ' + h + ' cm, bir dik kenarı ' + p + ' cm olan dik üçgenin diğer dik kenarı kaç cm’dir?',
        c: siklar(q, [h - p, h + p, q + 1], [q - 1, q + 2]),
        a: h + '² − ' + p + '² = ' + (h * h) + ' − ' + (p * p) + ' = ' + (q * q) + ', ' + kok(q * q) + ' = ' + q + '.',
      };
    } },

    /* ===== Dönüşüm geometrisi ===== */
    { k: 'Dönüşüm Geometrisi', z: 1, f() {
      // Öteleme
      const x = r(-4, 4), y = r(-4, 4), sag = r(1, 5), asagi = r(1, 5);
      return {
        s: 'A' + nokta(x, y) + ' noktası ' + sag + ' birim sağa ve ' + asagi + ' birim aşağı ötelenirse yeni noktanın koordinatları ne olur?',
        c: siklar(nokta(x + sag, y - asagi), [nokta(x - sag, y + asagi), nokta(x + asagi, y - sag), nokta(x + sag, y + asagi)], [nokta(x - sag, y - asagi)]),
        a: 'Sağa öteleme x’i artırır, aşağı öteleme y’yi azaltır: ' + nokta(x + sag, y - asagi) + '.',
      };
    } },
    { k: 'Dönüşüm Geometrisi', z: 2, f() {
      // Eksene göre yansıma
      let x = sec([-5, -4, -3, -2, 2, 3, 4, 5]), y = sec([-5, -4, -3, -2, 2, 3, 4, 5]);
      if (Math.abs(x) === Math.abs(y)) y = y > 0 ? (y === 5 ? 1 : y + 1) : (y === -5 ? -1 : y - 1);
      const xEkseni = Math.random() < 0.5;
      const dogru = xEkseni ? nokta(x, -y) : nokta(-x, y);
      return {
        s: 'A' + nokta(x, y) + ' noktasının ' + (xEkseni ? 'x' : 'y') + ' eksenine göre yansımasının koordinatları nedir?',
        c: siklar(dogru, [xEkseni ? nokta(-x, y) : nokta(x, -y), nokta(-x, -y), nokta(y, x)]),
        a: (xEkseni ? 'x eksenine göre yansımada x aynı kalır, y’nin işareti değişir' : 'y eksenine göre yansımada y aynı kalır, x’in işareti değişir') + ': ' + dogru + '.',
      };
    } },

    /* ===== Eşlik ve benzerlik ===== */
    { k: 'Eşlik ve Benzerlik', z: 2, f() {
      const a = r(2, 6), b = r(3, 9), t = r(2, 4);
      if (a === b) return URETECLER_BENZER(a, b + 1, t);
      return URETECLER_BENZER(a, b, t);
    } },

    /* ===== Geometrik cisimler ===== */
    { k: 'Geometrik Cisimler', z: 1, f() {
      const a = r(2, 9), b = r(2, 9), c = r(2, 9);
      const v = a * b * c;
      return {
        s: 'Ayrıtları ' + a + ' cm, ' + b + ' cm ve ' + c + ' cm olan dikdörtgenler prizmasının hacmi kaç cm³’tür?',
        c: siklar(v, [a + b + c, 2 * (a * b + b * c + a * c), a * b + c], [v + a]),
        a: 'Hacim = taban alanı × yükseklik = ' + a + ' · ' + b + ' · ' + c + ' = ' + v + ' cm³.',
      };
    } },
    { k: 'Geometrik Cisimler', z: 2, f() {
      const rr = r(2, 6), h = r(2, 10);
      const v = 3 * rr * rr * h;
      return {
        s: 'Yarıçapı ' + rr + ' cm, yüksekliği ' + h + ' cm olan silindirin hacmi kaç cm³’tür? (π = 3 alınız.)',
        c: siklar(v, [2 * 3 * rr * h, 3 * rr * h, rr * rr * h], [3 * 2 * rr * 2 * rr * h]),
        a: 'Silindirin hacmi = π · r² · h = 3 · ' + (rr * rr) + ' · ' + h + ' = ' + v + ' cm³.',
      };
    } },
    { k: 'Geometrik Cisimler', z: 3, f() {
      const rr = r(2, 5), h = r(3, 10);
      const alan = 2 * 3 * rr * rr + 2 * 3 * rr * h;
      return {
        s: 'Yarıçapı ' + rr + ' cm, yüksekliği ' + h + ' cm olan silindirin yüzey alanı kaç cm²’dir? (π = 3 alınız.)',
        c: siklar(alan, [2 * 3 * rr * h, 3 * rr * rr * h, 3 * rr * rr + 2 * 3 * rr * h], [alan + 6]),
        a: 'Yüzey alanı = 2 taban + yanal yüz = 2·3·' + (rr * rr) + ' + 2·3·' + rr + '·' + h + ' = ' + alan + ' cm².',
      };
    } },
  ];

  /* Açı toplamı büyük çıkarsa güvenli bir yedek soru */
  function URETECLER_ACI() {
    const A = r(4, 9) * 10, B = r(3, 6) * 10, C = 180 - A - B;
    return {
      s: 'Bir üçgenin iki iç açısı ' + A + '° ve ' + B + '° ise üçüncü açısı kaç derecedir?',
      c: siklar(C + '°', [(360 - A - B) + '°', (A + B) + '°', (C + 10) + '°'], [(C - 10) + '°']),
      a: 'Üçgenin iç açıları toplamı 180°: 180 − ' + A + ' − ' + B + ' = ' + C + '°.',
    };
  }
  function URETECLER_BENZER(a, b, t) {
    const A2 = a * t, B2 = b * t;
    return {
      s: 'Benzer iki üçgenden küçüğünün kenarları ' + a + ' cm ve ' + b + ' cm. Büyüğünde ' + a + ' cm’lik kenara karşılık gelen kenar ' + A2 + ' cm ise diğeri kaç cm’dir?',
      c: siklar(B2, [b + (A2 - a), B2 + t, b * (t + 1)], [B2 - 1, B2 + 1]),
      a: 'Benzerlik oranı ' + A2 + '/' + a + ' = ' + t + '. Bütün kenarlar ' + t + ' katına çıkar: ' + b + ' · ' + t + ' = ' + B2 + ' cm.',
    };
  }
  S.URETECLER = URETECLER;
  /* js/sorular-ek.js aynı araçlarla yeni kalıplar ekler */
  S.yardim = { r, sec, uzak2, ust, eksi, ebob, kesir, kok, katsayi, nokta, arti, siklar };

  function karistir(l) {
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }

  /* Ham soruyu oyun biçimine çevir: şıkları karıştır, doğrunun yerini tut */
  function bicimle(ders, h, kimlik, konu, zorluk) {
    const sira = karistir([0, 1, 2, 3]);
    return {
      kimlik,
      ders,
      konu: konu || h.k || '',
      zorluk: zorluk || h.z || 1,
      soru: h.s,
      secenekler: sira.map((i) => h.c[i]),
      dogru: sira.indexOf(0),
      cevap: h.c[0],
      aciklama: h.a || '',
    };
  }

  S.matematikUret = function (i) {
    const n = i === undefined ? Math.floor(Math.random() * URETECLER.length) : i;
    const u = URETECLER[n];
    return bicimle('matematik', u.f(), 'mat' + n, u.k, u.z);
  };

  /* ---------- Zorluk ---------- */
  /* Bu bölüm için bir zorluk seç (ayarlardaki ağırlıklara göre) */
  S.zorlukSec = function (bolum) {
    const tablo = O.AYARLAR.sorular.zorluk;
    let agirlik = tablo[0][1];
    for (const [bas, w] of tablo) if (bolum >= bas) agirlik = w;
    let t = Math.random() * (agirlik[0] + agirlik[1] + agirlik[2]);
    for (let z = 0; z < 3; z++) { t -= agirlik[z]; if (t < 0) return z + 1; }
    return 3;
  };

  /* ---------- Tekrar etmesin ----------
     kullanilan: bu oturumda sorulan elle yazılmış sorular (sayfa yenilenene kadar).
     Bir dersin bütün soruları bitince o dersinkiler sıfırlanır. */
  const kullanilan = new Set();
  const sonMat = [];          // son kullanılan matematik şablonları
  const SON_MAT = 8;
  const matMetin = new Set(); // bu oturumda çıkan matematik soru metinleri

  function elSec(ders, z) {
    const havuz = O.SORULAR || [];
    const uygun = (zz) => { const l = []; havuz.forEach((h, i) => { if (h.d === ders && (!zz || h.z === zz) && !kullanilan.has(i)) l.push(i); }); return l; };
    let l = uygun(z);
    // istenen zorlukta kalmadıysa yakın zorluğa, o da yoksa herhangisine geç
    if (!l.length) l = uygun(z === 3 ? 2 : z === 1 ? 2 : 1);
    if (!l.length) l = uygun(0);
    if (!l.length) {
      havuz.forEach((h, i) => { if (h.d === ders) kullanilan.delete(i); });
      l = uygun(z);
      if (!l.length) l = uygun(0);
    }
    if (!l.length) return null;
    const i = sec(l);
    kullanilan.add(i);
    return bicimle(ders, havuz[i], 'el' + i, havuz[i].k, havuz[i].z);
  }

  function matSec(z) {
    let adaylar = [];
    URETECLER.forEach((u, i) => { if (u.z === z && sonMat.indexOf(i) < 0) adaylar.push(i); });
    if (!adaylar.length) URETECLER.forEach((u, i) => { if (sonMat.indexOf(i) < 0) adaylar.push(i); });
    let q = null;
    for (let d = 0; d < 12; d++) {
      q = S.matematikUret(sec(adaylar));
      if (!matMetin.has(q.soru)) break;
    }
    matMetin.add(q.soru);
    sonMat.push(+q.kimlik.slice(3));
    if (sonMat.length > SON_MAT) sonMat.shift();
    return q;
  }

  /* Yeni oturum gibi baştan başla (testler için) */
  S.oturumuSifirla = function () { kullanilan.clear(); sonMat.length = 0; matMetin.clear(); };

  /* n soru seç: her biri farklı dersten; zorluk bölüme göre */
  S.sec = function (n, secenek) {
    const bolum = (secenek && secenek.bolum) || 1;
    const dersler = karistir(Object.keys(S.DERSLER));
    const cikti = [];
    for (let k = 0; k < n; k++) {
      const ders = dersler[k % dersler.length];
      const z = S.zorlukSec(bolum);
      let q = ders !== 'matematik' ? elSec(ders, z) : null;
      if (!q) q = matSec(z);
      cikti.push(q);
    }
    return cikti;
  };

  /* ---------- Kontrol (testler ve soru gözatıcı için) ---------- */
  /* Şıkkı sayıya çevir: "−3", "3/4", "0,25", "12°" → sayı; çevrilemezse null */
  S.sayiyaCevir = function (s) {
    const t = String(s).replace(/−/g, '-').replace(/°$/, '').replace(',', '.').trim();
    if (/^-?\d+(\.\d+)?$/.test(t)) return parseFloat(t);
    const m = t.match(/^(-?\d+)\/(\d+)$/);
    if (m) return parseInt(m[1], 10) / parseInt(m[2], 10);
    return null;
  };

  /* Bir sorunun kurallara uyup uymadığına bak; sorun varsa açıklamasını döndür, yoksa '' */
  S.sorun = function (q) {
    if (!q || !q.soru || !Array.isArray(q.secenekler) || q.secenekler.length !== 4) return 'eksik alan';
    if (q.secenekler.some((x) => x === undefined || x === null || String(x).trim() === '')) return 'şık eksik';
    if (new Set(q.secenekler.map(String)).size !== 4) return 'aynı şık iki kez';
    if (q.dogru < 0 || q.dogru > 3) return 'doğru şık yok';
    if (String(q.secenekler[q.dogru]) !== String(q.cevap)) return 'doğru şık yanlış yerde';
    if (q.secenekler.some((s) => String(s).indexOf('NaN') >= 0 || String(s).indexOf('undefined') >= 0 || String(s).indexOf('Infinity') >= 0)) return 'bozuk sayı';
    // şıkların hepsi sayıysa değerleri de farklı olmalı (2/4 ile 1/2 aynı şeydir)
    const sayilar = q.secenekler.map(S.sayiyaCevir);
    if (sayilar.every((x) => x !== null)) {
      if (new Set(sayilar.map((x) => x.toFixed(6))).size !== 4) return 'iki şıkkın değeri aynı';
      if (sayilar.some((x) => Math.abs(x) > 1000000)) return 'sayı çok büyük';
    }
    if (q.soru.length > 200) return 'soru çok uzun';
    return '';
  };
  S.gecerliMi = (q) => S.sorun(q) === '';
})();
