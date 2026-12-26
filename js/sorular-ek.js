/* =====================================================================
   Masaüstü Kaosu – EK MATEMATİK KALIPLARI
   js/sorular.js'teki kalıplara eklenir (S.URETECLER). Buradakiler farklı
   düşündürür: tersten sorma, hata bulma, günlük hayat problemi, sıralama,
   tablo okuma. Biçim aynı: { k: konu, z: zorluk, f() → { s, c: [DOĞRU, …], a } }
   "Hangisi olamaz / yanlıştır" gibi sorularda siklar(..., true) kullan:
   yoksa dengeleyici, doğru olabilecek yeni bir şık üretebilir.
   ===================================================================== */

/* ================= Üslü, kareköklü, çarpanlar ================= */
/* Üslü, kareköklü, çarpanlar ve katlar: farklı düşünce isteyen yeni kalıplar */
(function () {
  'use strict';
  const S = window.Oyun.Sorular;
  const { r, sec, ust, ebob, kok, siklar } = S.yardim;
  const ADLAR = ['Ece', 'Can', 'Elif', 'Mert', 'Zeynep', 'Ali', 'Deniz', 'Ayşe'];
  const karis = (l) => {
    const k = l.slice();
    for (let i = k.length - 1; i > 0; i--) { const j = r(0, i); [k[i], k[j]] = [k[j], k[i]]; }
    return k;
  };
  const kuv = (b, e) => b + (e === 1 ? '' : ust(e));   // 5¹ yerine 5

  S.URETECLER.push(
    /* ===== Üslü ifadeler ===== */
    { k: 'Üslü İfadeler', z: 1, f() {
      // Tersine: sonuç belli, kaç kez katlandığı (üs) aranıyor
      const [b, n] = sec([[2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [2, 9], [3, 4], [3, 5], [3, 6], [4, 4], [4, 5], [5, 4]]);
      const p = Math.pow(b, n);
      const [s, birim] = sec([
        [sec(ADLAR) + ' bir oyuna 1 puanla başlıyor. Puanı her bölümde ' + b + ' katına çıkıyor. Kaç bölüm sonra ' + p + ' puanı olur?', 'bölüm'],
        ['Bir gölette 1 nilüfer yaprağı var. Yaprak sayısı her hafta ' + b + ' katına çıkıyor. Kaç hafta sonra ' + p + ' yaprak olur?', 'hafta'],
        ['Mikroskopta 1 hücre var. Hücre sayısı her saat ' + b + ' katına çıkıyor. Kaç saat sonra ' + p + ' hücre olur?', 'saat'],
      ]);
      return {
        s,
        c: siklar(n, [n + 1, n - 1, p / b], [n + 2, n - 2]),
        a: Array(n).fill(b).join(' · ') + ' = ' + b + ust(n) + ' = ' + p + '. Üs ' + n + ' olduğundan ' + n + ' ' + birim + ' geçer.',
      };
    } },
    { k: 'Üslü İfadeler', z: 2, f() {
      // Hangisi eşit değil: aynı sayının farklı yazılışları
      const p = sec([2, 3, 5, 7, 10]), N = sec([6, 8, 9, 10, 12]);
      const d = sec([2, 3, 4, 5, 6].filter((x) => N % x === 0 && x < N)), e = N / d;
      const a1 = r(2, N - 2), j = r(2, 5), a2 = r(2, N - 2);
      const P = (n) => p + ust(n);
      const dogrular = [P(a1) + ' · ' + P(N - a1), P(N + j) + ' ÷ ' + P(j), '(' + P(d) + ')' + ust(e)];
      const yanlis = sec([
        [P(d) + ' · ' + P(e), 'Çarpmada üsler toplanır: ' + P(d) + ' · ' + P(e) + ' = ' + P(d + e) + '.'],
        [P(a2) + ' + ' + P(N - a2), 'Toplamada üsler toplanmaz: ' + P(a2) + ' + ' + P(N - a2) + ', ' + P(N) + ' etmez. Üsler çarpmada toplanır.'],
        ['(' + P(a2) + ')' + ust(N - a2), 'Üssün üssünde üsler çarpılır: (' + P(a2) + ')' + ust(N - a2) + ' = ' + P(a2 * (N - a2)) + '.'],
        [P(2 * N) + ' ÷ ' + P(2), 'Bölmede üsler çıkarılır: ' + P(2 * N) + ' ÷ ' + P(2) + ' = ' + P(2 * N - 2) + '.'],
      ]);
      return {
        s: sec(['Aşağıdakilerden hangisi ' + P(N) + ' sayısına eşit DEĞİLDİR?', sec(ADLAR) + ', ' + P(N) + ' sayısını dört farklı biçimde yazmak istemiş ama birinde yanılmış. Yanlış olan hangisidir?']),
        c: siklar(yanlis[0], dogrular, [], true),
        a: yanlis[1],
      };
    } },
    { k: 'Üslü İfadeler', z: 2, f() {
      // Dosya boyutu: GB → MB çevirip bölme
      const a = r(2, 6), k = r(3, 7), g = Math.pow(2, a), v = 10 + a - k;
      const [yer, dosya] = sec([['Bir telefonda', 'videolardan'], ['Bir tablette', 'oyunlardan'], ['Bir USB bellekte', 'sunumlardan'], ['Okulun bilgisayarında', 'dosyalardan']]);
      return {
        s: yer + ' ' + g + ' GB boş yer var. Her biri 2' + ust(k) + ' MB olan ' + dosya + ' en çok kaç tane sığar? (1 GB = 2¹⁰ MB)',
        c: siklar('2' + ust(v), ['2' + ust(10 - k), '2' + ust(10 + a + k), '2' + ust(10 * a - k)], ['2' + ust(v + 1), '2' + ust(v - 1)]),
        a: g + ' GB = 2' + ust(a) + ' · 2¹⁰ = 2' + ust(a + 10) + ' MB. 2' + ust(a + 10) + ' ÷ 2' + ust(k) + ' = 2' + ust(v) + ' tane.',
      };
    } },
    { k: 'Üslü İfadeler', z: 2, f() {
      // Hata bulma: üç adımlı işlemde ilk yanlış adım
      const b = sec([2, 3, 5, 7]), [m, n] = sec([[2, 3], [3, 2], [2, 4], [4, 2], [3, 3]]), k = r(2, 4), j = r(2, 4);
      const hata = r(0, 3);                                  // 0: hata yok
      const B = (x) => b + ust(x);
      const u1 = hata === 1 ? m + n : m * n;
      const u2 = hata === 2 ? u1 * k : u1 + k;
      const u3 = hata === 3 ? u2 + j : u2 - j;
      const ACIK = [
        'Üç kural da doğru: üssün üssünde çarp, çarpmada topla, bölmede çıkar. Sonuç ' + B(u3) + '.',
        'Üssün üssünde üsler çarpılır: (' + B(m) + ')' + ust(n) + ' = ' + B(m * n) + ' olmalıydı.',
        'Çarpmada üsler toplanır: ' + B(u1) + ' · ' + B(k) + ' = ' + B(u1 + k) + ' olmalıydı.',
        'Bölmede üsler çıkarılır: ' + B(u2) + ' ÷ ' + B(j) + ' = ' + B(u2 - j) + ' olmalıydı.',
      ];
      const ad = (i) => (i ? i + '. adımda' : 'Hata yok');
      return {
        s: sec(ADLAR) + ', (' + B(m) + ')' + ust(n) + ' · ' + B(k) + ' ÷ ' + B(j) + ' işlemini yapıyor.\n1. adım: ' + B(u1) + ' · ' + B(k) + ' ÷ ' + B(j) + '\n2. adım: ' + B(u2) + ' ÷ ' + B(j) + '\n3. adım: ' + B(u3) + '\nİlk hata nerede?',
        c: siklar(ad(hata), [0, 1, 2, 3].filter((i) => i !== hata).map(ad), [], true),
        a: ACIK[hata],
      };
    } },
    { k: 'Üslü İfadeler', z: 3, f() {
      // Sıralama: üsleri eşitleyip tabanları karşılaştır
      const uc = karis(sec([
        [[2, 3], [3, 2], [5, 1]], [[2, 3], [3, 2], [7, 1]], [[2, 4], [3, 2], [5, 1]], [[2, 4], [3, 2], [10, 1]],
        [[2, 5], [3, 3], [5, 2]], [[2, 4], [3, 3], [5, 2]], [[2, 3], [3, 2], [6, 1]], [[2, 3], [3, 2], [10, 1]],
        [[2, 4], [3, 3], [11, 1]], [[2, 5], [3, 3], [6, 2]],
      ]));
      const t = sec([5, 6, 7, 8, 9, 10, 11, 12, 20]);
      const o = uc.map(([b, e], i) => ({ h: 'abc'[i], b, e, v: Math.pow(b, e) }));
      const yaz = (l) => l.map((x) => x.h).join(' < ');
      const sirala = (f) => yaz(o.slice().sort((x, y) => f(x) - f(y)));
      const s = sirala((x) => x.v);
      const digerleri = karis([[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((p) => yaz(p.map((i) => o[i]))).filter((x) => x !== s));
      return {
        s: o.map((x) => x.h + ' = ' + x.b + ust(x.e * t)).join(', ') + sec([' ise bu sayıların küçükten büyüğe sıralanışı hangisidir?', ' veriliyor. Doğru sıralama hangisidir?']),
        c: siklar(s, [sirala((x) => x.b), sirala((x) => x.e)].filter((x) => x !== s), digerleri, true),
        a: 'Üsleri ' + t + ' yap: ' + o.map((x) => x.h + ' = ' + x.v + ust(t)).join(', ') + '. Üsler eşitken tabanı büyük olan büyüktür: ' + s + '.',
      };
    } },

    /* ===== Kareköklü ifadeler ===== */
    { k: 'Kareköklü İfadeler', z: 1, f() {
      // Alanı verilen karenin çevresi
      const k = r(5, 16), x = k * k, ad = sec(ADLAR);
      return {
        s: sec([
          'Kare biçimindeki bir bahçenin alanı ' + x + ' m². Bahçenin çevresine bir sıra tel çekmek için kaç metre tel gerekir?',
          'Alanı ' + x + ' m² olan kare biçimindeki okul bahçesinin çevresinde 1 tur koşan ' + ad + ' kaç metre koşar?',
          ad + ', alanı ' + x + ' cm² olan kare biçimindeki resmin kenarlarına şerit yapıştıracak. Kaç cm şerit gerekir?',
        ]),
        c: siklar(4 * k, [k, 2 * k, x], [4 * k + 4, 4 * k - 4]),
        a: 'Bir kenar ' + kok(x) + ' = ' + k + '. Karenin 4 kenarı var: 4 · ' + k + ' = ' + (4 * k) + '.',
      };
    } },
    { k: 'Kareköklü İfadeler', z: 1, f() {
      // Bir sonraki tam kareye tamamlama
      const k = r(5, 12), d = r(4, Math.min(2 * k - 2, 12)), x = k * k - d;
      return {
        s: sec([
          sec(ADLAR) + ' ' + x + ' eş kare karonun hepsini kullanarak boşluksuz, büyük bir kare döşemek istiyor. En az kaç karo daha gerekir?',
          x + ' sayısına en az kaç eklenirse sonucun karekökü bir doğal sayı olur?',
          'Tam kare olması için ' + x + ' sayısına eklenebilecek en küçük doğal sayı kaçtır?',
        ]),
        c: siklar(d, [x - (k - 1) * (k - 1), k, k - 1], [d + 1, d - 1, d + 2]),
        a: x + ' sayısından büyük ilk tam kare ' + k + '² = ' + (k * k) + '. ' + (k * k) + ' − ' + x + ' = ' + d + '.',
      };
    } },
    { k: 'Kareköklü İfadeler', z: 2, f() {
      // Üç eşitlikten hangileri doğru (I, II, III)
      const b = sec([2, 3, 5, 6, 7]), a = r(3, 6), k = r(3, 9), c = r(2, 5);
      const [p, q] = sec([[9, 16], [4, 9], [16, 25], [36, 64], [4, 25]]);
      const kp = Math.sqrt(p), kq = Math.sqrt(q);
      const [x, y] = sec([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7]]);
      const yanlislar = karis([
        [kok(p) + ' + ' + kok(q) + ' = ' + kok(p + q), kok(p) + ' + ' + kok(q) + ' = ' + kp + ' + ' + kq + ' = ' + (kp + kq) + ' eder.'],
        [a + kok(b) + ' = ' + kok(a * b), a + kok(b) + ' = √(' + (a * a) + '·' + b + ') = ' + kok(a * a * b) + '.'],
        [a + kok(b) + ' − ' + kok(b) + ' = ' + a, a + kok(b) + ' − ' + kok(b) + ' = ' + (a - 1) + kok(b) + '.'],
        [kok(b) + ' + ' + kok(b) + ' = ' + kok(2 * b), 'Kök içleri toplanmaz: ' + kok(b) + ' + ' + kok(b) + ' = 2' + kok(b) + '.'],
        [kok(4 * k * k) + ' = ' + (2 * k * k), (2 * k) + '² = ' + (4 * k * k) + ' olduğundan ' + kok(4 * k * k) + ' = ' + (2 * k) + '.'],
      ]);
      const dogrular = karis([
        kok(x) + ' · ' + kok(y) + ' = ' + kok(x * y),
        c + kok(b) + ' = ' + kok(c * c * b),
        a + kok(x) + ' + ' + c + kok(x) + ' = ' + (a + c) + kok(x),
        '(' + kok(b) + ')² = ' + b,
        kok(x * y) + ' ÷ ' + kok(x) + ' = ' + kok(y),
        kok(k * k) + ' = ' + k,
      ]);
      const dogruMu = sec([[1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]]);
      const uc = dogruMu.map((d, i) => (d ? dogrular[i] : yanlislar[i][0]));
      const ROMA = ['I', 'II', 'III'];
      const ad = (l) => { const h = ROMA.filter((_, i) => l[i]); return h.length === 1 ? 'Yalnız ' + h[0] : h.join(' ve '); };
      const cevap = ad(dogruMu);
      const diger = karis([[1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]].map(ad).filter((x) => x !== cevap));
      const liste = uc.map((x, i) => ROMA[i] + ') ' + x).join(', ');
      return {
        s: sec([liste + ' eşitliklerinden hangileri doğrudur?', sec(ADLAR) + ' tahtaya üç eşitlik yazmış: ' + liste + '. Bunlardan hangileri doğrudur?']),
        c: siklar(cevap, diger, [], true),
        a: dogruMu.map((d, i) => (d ? '' : ROMA[i] + ' yanlış: ' + yanlislar[i][1])).filter(Boolean).join(' '),
      };
    } },
    { k: 'Kareköklü İfadeler', z: 2, f() {
      // Karşılaştırma: hepsini kök içine al
      const havuz = [[2, 5], [2, 6], [3, 3], [2, 7], [4, 2], [6, 1], [2, 10], [2, 11], [3, 5], [4, 3], [7, 1], [5, 2], [2, 13], [3, 6], [3, 7], [8, 1], [6, 2], [5, 3], [4, 5], [9, 1], [3, 10], [4, 6], [7, 2], [3, 11], [10, 1]];
      const bas = r(0, havuz.length - 5);                    // karesine göre sıralı; komşu 5 değerden 4’ü
      const dort = karis(havuz.slice(bas, bas + 5)).slice(0, 4).map(([a, b]) => ({ y: b === 1 ? String(a) : a + kok(b), v: a * a * b }));
      const ad = karis(ADLAR);
      const enCok = Math.random() < 0.5;
      const v = (enCok ? Math.max : Math.min)(...dort.map((x) => x.v));
      const i = dort.findIndex((x) => x.v === v);
      const liste = dort.map((x, n) => ad[n] + ' ' + x.y + ' m').join(', ');
      return {
        s: sec([
          'Kâğıt uçakların uçtuğu uzaklıklar: ' + liste + '. ' + (enCok ? 'En uzağa' : 'En yakına') + ' kimin uçağı gitmiştir?',
          'Dört arkadaşın uçurtma ipi uzunlukları: ' + liste + '. ' + (enCok ? 'En uzun' : 'En kısa') + ' ip kimindir?',
        ]),
        c: siklar(ad[i], [0, 1, 2, 3].filter((n) => n !== i).map((n) => ad[n]), [], true),
        a: 'Hepsini kök içine al: ' + dort.map((x) => kok(x.v)).join(', ') + '. ' + (enCok ? 'En büyüğü ' : 'En küçüğü ') + kok(v) + ' = ' + dort[i].y + '.',
      };
    } },
    { k: 'Kareköklü İfadeler', z: 3, f() {
      // Tersine: çarpım doğal sayı olsun diye eksik çarpan
      const b = sec([5, 6, 7, 10, 11, 13]), a = r(2, 5), N = a * a * b;
      return {
        s: sec([
          kok(N) + ' · √▲ çarpımının sonucu bir doğal sayıdır. ▲ yerine yazılabilecek en küçük pozitif tam sayı kaçtır?',
          N + ' sayısı en küçük hangi pozitif tam sayıyla çarpılırsa sonucun karekökü bir doğal sayı olur?',
        ]),
        c: siklar(b, [a, a * b, N], [b + 1, b - 1, b + 2]),
        a: kok(N) + ' = ' + a + kok(b) + '. Kökten kurtulmak için ' + kok(b) + ' ile çarpılır: ' + a + kok(b) + ' · ' + kok(b) + ' = ' + (a * b) + '.',
      };
    } },

    /* ===== Çarpanlar ve katlar ===== */
    { k: 'Çarpanlar ve Katlar', z: 1, f() {
      // Bölen olmayanı bulma (eşit paylaştırma)
      const N = sec([24, 30, 36, 40, 42, 48, 54, 56, 60, 72, 80, 84, 90, 96]);
      const bolen = [], degil = [];
      for (let i = 2; i <= 20; i++) (N % i ? degil : bolen).push(i);
      const uc = karis(bolen).slice(0, 3);
      const hedef = r(0, 3);                                 // doğru cevabın altında kaç şık olsun
      const aday = degil.filter((x) => uc.filter((y) => y < x).length === hedef);
      const d = sec(aday.length ? aday : degil), ad = sec(ADLAR);
      return {
        s: sec([
          ad + ' ' + N + ' kitabı raflara eşit sayıda dizecek ve hiç kitap artmayacak. Raf sayısı hangisi OLAMAZ?',
          N + ' öğrenci eşit kişili takımlara ayrılacak ve kimse açıkta kalmayacak. Bir takımdaki kişi sayısı hangisi OLAMAZ?',
          ad + ' ' + N + ' kurabiyeyi tabaklara eşit paylaştıracak ve hiç kurabiye artmayacak. Tabak sayısı hangisi OLAMAZ?',
        ]),
        c: siklar(d, uc, [], true),
        a: 'Sayı, ' + N + ' sayısının çarpanı olmalı. ' + N + ' ÷ ' + d + ' işleminde ' + (N % d) + ' kalır; ' + d + ' çarpan değildir.',
      };
    } },
    { k: 'Çarpanlar ve Katlar', z: 1, f() {
      // Asal çarpanlara ayırmada eksik çarpan
      const x = r(1, 3), y = r(1, 2), p = sec([5, 7, 11, 13]);
      const m = Math.pow(2, x) * Math.pow(3, y), N = m * p;
      const es = N + ' = ' + kuv(2, x) + ' · ' + kuv(3, y) + ' · ▲';
      return {
        s: sec([
          sec(ADLAR) + ' bir sayıyı asal çarpanlarına ayırmış ama bir çarpanın üstüne mürekkep damlamış: ' + es + '. ▲ kaçtır?',
          es + ' eşitliğinde sayı asal çarpanlarına ayrılmıştır. ▲ yerine hangi asal sayı gelmelidir?',
        ]),
        c: siklar(p, karis([5, 7, 11, 13, 17].filter((q) => q !== p)), [], true),
        a: kuv(2, x) + ' · ' + kuv(3, y) + ' = ' + m + '. Eksik çarpan ' + N + ' ÷ ' + m + ' = ' + p + '.',
      };
    } },
    { k: 'Çarpanlar ve Katlar', z: 2, f() {
      // Otobüs saatleri: EKOK + saat hesabı
      const [A, B] = sec([[8, 12], [10, 15], [12, 18], [15, 20], [12, 20], [20, 30], [15, 25], [18, 24], [20, 25], [10, 25], [12, 16], [18, 30], [16, 24], [10, 12]]);
      const e = A * B / ebob(A, B), bas = r(14, 28) * 30;    // 07.00 – 14.00
      const saat = (dk) => { const t = bas + dk; return String(Math.floor(t / 60)).padStart(2, '0') + '.' + String(t % 60).padStart(2, '0'); };
      const alt = karis([...new Set([A + B, e - A, e - B, B, ebob(A, B)])].filter((v) => v > 0 && v < e));
      const ustu = karis([...new Set([A * B, e + A, e + B, 2 * e, e + 60])].filter((v) => v > e && v <= 300));
      const h = r(0, Math.min(3, alt.length));
      const [arac, yer] = sec([['otobüs', 'duraktan'], ['vapur', 'iskeleden'], ['tramvay', 'istasyondan']]);
      return {
        s: 'İki ' + arac + ' hattı aynı ' + yer + ' ' + A + ' ve ' + B + ' dakikada bir sefer yapıyor. Birlikte kalktıkları saat ' + saat(0) + '. Bundan sonra ilk kez saat kaçta yine birlikte kalkarlar?',
        c: siklar(saat(e), alt.slice(0, h).concat(ustu.slice(0, 3 - h)).map(saat), alt.slice(h).concat(ustu.slice(3 - h)).map(saat), true),
        a: 'EKOK(' + A + ', ' + B + ') = ' + e + ' dakika. ' + saat(0) + ' üzerine ' + e + ' dakika eklenir: ' + saat(e) + '.',
      };
    } },
    { k: 'Çarpanlar ve Katlar', z: 3, f() {
      // Paketleme: EBOB’u bulup paket sayısını hesaplama
      const g = r(4, 12), [p, q] = sec([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [4, 7], [5, 7], [3, 2], [5, 3], [5, 4]]);
      const A = g * p, B = g * q;
      const [bir, iki, ad, kap, kapta] = sec([['roman', 'öykü', 'kitabını', 'paket', 'pakette'], ['elma', 'portakal', 'fidanını', 'sıra', 'sırada'], ['kırmızı', 'mavi', 'kalemi', 'kutu', 'kutuda']]);
      return {
        s: A + ' ' + bir + ' ve ' + B + ' ' + iki + ' ' + ad + ' birbirine karıştırmadan, her ' + kapta + ' eşit sayıda ve hiç artmadan yerleştireceğiz. En az kaç ' + kap + ' gerekir?',
        c: siklar(p + q, [g, p * q, g * p * q], [p + q + 1, p + q - 1, p + q + 2]),
        a: 'Her ' + kapta + ' en çok EBOB(' + A + ', ' + B + ') = ' + g + ' tane olur. ' + A + ' ÷ ' + g + ' + ' + B + ' ÷ ' + g + ' = ' + p + ' + ' + q + ' = ' + (p + q) + '.',
      };
    } },
    { k: 'Çarpanlar ve Katlar', z: 3, f() {
      // Kalanlı EKOK
      const [A, B] = sec([[4, 6], [6, 8], [6, 9], [8, 12], [10, 15], [9, 12], [6, 10], [12, 18], [8, 10], [5, 6]]);
      const e = A * B / ebob(A, B), k = r(1, Math.min(A - 1, 5));
      const [ne, neler] = sec([['bilye', 'bilyeler'], ['ceviz', 'cevizler'], ['çıkartma', 'çıkartmalar'], ['fındık', 'fındıklar']]);
      return {
        s: 'Bir kutudaki ' + neler + ' ' + A + ' çocuğa da ' + B + ' çocuğa da eşit paylaştırılınca her seferinde ' + k + ' tane artıyor. Her çocuğa en az 1 tane düştüğüne göre kutuda en az kaç ' + ne + ' vardır?',
        c: siklar(e + k, [e, A * B + k, e - k], [A + B + k, e + k + 1]),
        a: 'EKOK(' + A + ', ' + B + ') = ' + e + ' tane olsaydı hiç artmazdı. ' + k + ' tane arttığı için ' + e + ' + ' + k + ' = ' + (e + k) + '.',
      };
    } },
  );
})();

/* ================= Cebir, özdeşlik, denklem, eşitsizlik, olasılık, veri ================= */
(function () {
  'use strict';
  const S = window.Oyun.Sorular;
  const { r, sec, eksi, ebob, kesir, siklar } = S.yardim;

  const KISI = ['Ece', 'Can', 'Elif', 'Mert', 'Zeynep', 'Ali', 'Deniz', 'Ayşe'];
  const NIN = { Ece: 'Ece’nin', Can: 'Can’ın', Elif: 'Elif’in', Mert: 'Mert’in', Zeynep: 'Zeynep’in', Ali: 'Ali’nin', Deniz: 'Deniz’in', Ayşe: 'Ayşe’nin' };
  const kar = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const iki = () => kar(KISI).slice(0, 2);
  const kare = (n) => n + '²';

  /* Şıkları bağlama uygun aralıkta dengeler (eksi sayıda top, 1’den büyük olasılık çıkmasın).
     adaylar: { v: değer, s: yazı } hata şıkları; komsu(j): doğrudan j adım uzaktaki dolgu şıkkı */
  function denge(dogru, adaylar, komsu, enAz, enCok) {
    const gor = new Set([dogru.v.toFixed(6)]);
    const topla = (yon) => {
      const l = [];
      const ekle = (o) => {
        const k = o.v.toFixed(6);
        if (l.length < 3 && o.v >= enAz && o.v <= enCok && (o.v - dogru.v) * yon > 0 && !gor.has(k)) { gor.add(k); l.push(o); }
      };
      kar(adaylar).forEach(ekle);
      for (let j = 1; j <= 8; j++) ekle(komsu(yon * j));
      return l;
    };
    const alt = topla(-1), us = topla(1);
    const n = Math.min(alt.length, Math.max(3 - us.length, r(0, 3)));
    return siklar(dogru.s, alt.slice(0, n).concat(us.slice(0, 3 - n)).map((o) => o.s), [], true);
  }
  /* Tam sayı şıkları; hatalar tam sayı değilse atılır */
  function tam(d, hatalar, o) {
    o = o || {};
    const adim = o.adim || 1, y = (n) => ({ v: n, s: eksi(n) + (o.ek || '') });
    return denge(y(d), hatalar.filter(Number.isInteger).map(y), (j) => y(d + j * adim), o.enAz === undefined ? 1 : o.enAz, o.enCok || 1e6);
  }
  /* Olasılık şıkları: p/n; hatalar [pay, payda] */
  function olasilik(p, n, hatalar) {
    const y = (a, b) => ({ v: a / b, s: kesir(a, b) });
    return denge(y(p, n), hatalar.map((h) => y(h[0], h[1])), (j) => y(p + j, n), 0.001, 0.999);
  }
  const sade = (p, n) => (ebob(p, n) > 1 ? ' = ' + kesir(p, n) : '');

  S.URETECLER.push(
    /* ===== Cebirsel ifadeler ===== */
    { k: 'Cebirsel İfadeler', z: 1, f() {
      // Bir kenarı cebirsel ifade olan dikdörtgenin çevresi (alanla karışır)
      const a = r(2, 9), b = r(3, 9), t = a + b;
      return {
        s: sec([
          'Bir kenarı (x + ' + a + ') cm, diğer kenarı ' + b + ' cm olan dikdörtgenin çevresi kaç cm’dir?',
          'Kenarları (x + ' + a + ') m ve ' + b + ' m olan dikdörtgen bahçenin çevresine bir sıra tel çekilecek. Kaç metre tel gerekir?',
          'Dikdörtgen bir resmin kenarları (x + ' + a + ') cm ve ' + b + ' cm. Resmin çevresini saran çerçeve şeridinin uzunluğu kaç cm’dir?',
        ]),
        c: siklar('2x + ' + 2 * t, ['x + ' + t, b + 'x + ' + a * b, '2x + ' + t], ['2x + ' + (2 * a + b)]),
        a: 'Çevre = 2 · (kenarların toplamı) = 2 · (x + ' + a + ' + ' + b + ') = 2x + ' + 2 * t + '. (Kenarları çarpmak alanı verir.)',
      };
    } },
    { k: 'Cebirsel İfadeler', z: 1, f() {
      // Sözel ifadeyi cebire çevirme: ikisinin toplamı
      const a = r(2, 6), b = r(2, 15), [p, q] = iki(), art = Math.random() < 0.5;
      const i = art ? ' + ' : ' − ', t = art ? ' − ' : ' + ', f = art ? 'fazla' : 'az';
      return {
        s: sec([
          NIN[p] + ' x lirası var. ' + NIN[q] + ' parası, ' + NIN[p] + ' parasının ' + a + ' katından ' + b + ' lira ' + f + '. İkisinin toplam kaç lirası vardır?',
          p + ' x sayfa okudu. ' + q + ' ise ' + NIN[p] + ' okuduğunun ' + a + ' katından ' + b + ' sayfa ' + f + ' okudu. İkisi toplam kaç sayfa okumuştur?',
          NIN[p] + ' x bilyesi var. ' + NIN[q] + ' bilyeleri ise bunun ' + a + ' katından ' + b + ' tane ' + f + '. İkisinin toplam bilye sayısı hangisidir?',
        ]),
        c: siklar((a + 1) + 'x' + i + b, [a + 'x' + i + b, (a + 1) + 'x' + t + b, a + 'x' + t + b]),
        a: q + ': ' + a + 'x' + i + b + ', ' + p + ': x. Toplam: x + ' + a + 'x' + i + b + ' = ' + (a + 1) + 'x' + i + b + '.',
      };
    } },
    { k: 'Cebirsel İfadeler', z: 2, f() {
      // Alan modeli: dikdörtgenden kare kesilince kalan alan
      const a = r(2, 8), b = (a - 2 + r(1, 6)) % 7 + 2, t = a + b, c = a * b;
      return {
        s: sec([
          'Kenarları (x + ' + a + ') cm ve (x + ' + b + ') cm olan dikdörtgen kartondan, bir kenarı x cm olan kare kesilip atılıyor. Kalan alan kaç cm²’dir?',
          'Kenarları (x + ' + a + ') m ve (x + ' + b + ') m olan dikdörtgen bahçenin içine, bir kenarı x m olan kare havuz yapılıyor. Havuz dışında kalan alan kaç m²’dir?',
        ]),
        c: siklar(t + 'x + ' + c, ['x² + ' + t + 'x + ' + c, String(c), t + 'x + ' + t, c + 'x + ' + t]),
        a: '(x + ' + a + ')(x + ' + b + ') = x² + ' + t + 'x + ' + c + '. Karenin alanı x² çıkarılınca ' + t + 'x + ' + c + ' kalır.',
      };
    } },

    /* ===== Özdeşlikler ===== */
    { k: 'Özdeşlikler', z: 1, f() {
      // İki kare farkıyla hızlı hesap: 103 · 97 = 100² − 3²
      const n = sec([20, 30, 40, 50, 60, 70, 80, 90, 100, 200]), d = r(2, 5), u = n + d, v = n - d;
      if (Math.random() < 0.6) {
        return {
          s: sec([
            sec(KISI) + ', ' + u + ' · ' + v + ' çarpımını özdeşlik kullanarak kafadan yapmak istiyor. Hangi işlem doğru sonucu verir?',
            u + ' · ' + v + ' çarpımı, iki kare farkı özdeşliğiyle hangi biçimde yazılır?',
          ]),
          c: siklar(kare(n) + ' − ' + kare(d), [kare(n) + ' + ' + kare(d), '(' + n + ' − ' + d + ')²', kare(u) + ' − ' + kare(v)]),
          a: u + ' = ' + n + ' + ' + d + ' ve ' + v + ' = ' + n + ' − ' + d + '. (a + b)(a − b) = a² − b² → ' + kare(n) + ' − ' + kare(d) + ' = ' + (n * n - d * d) + '.',
        };
      }
      return {
        s: kare(n) + ' − ' + kare(d) + ' işleminin sonucu aşağıdaki çarpımlardan hangisine eşittir?',
        c: siklar(u + ' · ' + v, [v + ' · ' + v, u + ' · ' + u, n + ' · ' + v]),
        a: 'a² − b² = (a + b)(a − b) → (' + n + ' + ' + d + ')(' + n + ' − ' + d + ') = ' + u + ' · ' + v + '.',
      };
    } },
    { k: 'Özdeşlikler', z: 2, f() {
      // Tam kareye tamamlama
      const a = r(3, 14), m = 2 * a, i = sec([' + ', ' − ']), e = 'x²' + i + m + 'x';
      return {
        s: sec([
          e + ' ifadesine hangi sayı eklenirse bir tam kare ifade elde edilir?',
          e + ' + ▲ ifadesinin tam kare olması için ▲ yerine hangi sayı yazılmalıdır?',
          'Alanı (' + e + ' + k) cm² olan bir karenin kenarı (x' + i + a + ') cm’dir. k kaçtır?',
        ]),
        c: tam(a * a, [a, m, 2 * m, m * m, m * a], { adim: a > 5 ? sec([1, 2, a]) : 1 }),
        a: 'x’in katsayısının yarısının karesi eklenir: ' + m + ' ÷ 2 = ' + a + ', ' + a + '² = ' + a * a + '. İfade (x' + i + a + ')² olur.',
      };
    } },
    { k: 'Özdeşlikler', z: 2, f() {
      // a² − b² ve a + b (ya da a − b) verilmiş
      const f = r(3, 9), t = f + 2 * r(1, 7), v = t * f, top = Math.random() < 0.5;
      const ver = top ? t : f, iste = top ? f : t, V = top ? '+' : '−', I = top ? '−' : '+';
      return {
        s: sec([
          'a² − b² = ' + v + ' ve a ' + V + ' b = ' + ver + ' ise a ' + I + ' b kaçtır?',
          'Kareleri farkı ' + v + ' olan iki doğal sayının ' + (top ? 'toplamı ' : 'farkı ') + ver + ' ise ' + (top ? 'farkı' : 'toplamı') + ' kaçtır?',
          'İki karenin alanları farkı ' + v + ' cm², kenar uzunluklarının ' + (top ? 'toplamı ' : 'farkı ') + ver + ' cm’dir. Kenar uzunluklarının ' + (top ? 'farkı' : 'toplamı') + ' kaç cm’dir?',
        ]),
        c: tam(iste, [v - ver, v / 2, ver, iste * 2, (t + f) / 2, (t - f) / 2]),
        a: 'a² − b² = (a + b)(a − b). ' + v + ' = ' + ver + ' · (a ' + I + ' b) olduğundan a ' + I + ' b = ' + v + ' ÷ ' + ver + ' = ' + iste + '.',
      };
    } },
    { k: 'Özdeşlikler', z: 3, f() {
      // Hata bulma: (mx ± n)² = m²x² ± n² sanmak
      const m = r(2, 5), n = r(2, 9), p = sec(KISI), i = sec([' + ', ' − ']), t = i === ' + ' ? ' − ' : ' + ';
      const M = m * m + 'x²', N = n * n, o = 2 * m * n, e = '(' + m + 'x' + i + n + ')²', y = M + i + N;
      return {
        s: sec([
          p + ', ' + e + ' = ' + y + ' yazdı ve hata yaptı. Doğru sonuç hangisidir?',
          'Öğretmen, ' + NIN[p] + ' yazdığı ' + e + ' = ' + y + ' eşitliğinin yanlış olduğunu söyledi. Eşitliğin doğru sağ tarafı hangisidir?',
        ]),
        c: siklar(M + i + o + 'x + ' + N, [M + i + m * n + 'x + ' + N, M + i + o + 'x − ' + N, m + 'x²' + i + o + 'x + ' + N, M + t + o + 'x + ' + N]),
        a: 'Ortadaki terim unutulmuş: 2 · ' + m + 'x · ' + n + ' = ' + o + 'x. Son terim ' + n + '² = ' + N + ' hep artıdır. Sonuç: ' + M + i + o + 'x + ' + N + '.',
      };
    } },

    /* ===== Doğrusal denklemler ===== */
    { k: 'Doğrusal Denklemler', z: 2, f() {
      // Günlük durumu y = mx + n denklemine çevirme
      const tur = r(0, 3);
      if (tur === 0) {
        const n = r(8, 14) * 5, m = r(11, 29);
        return {
          s: 'Bir taksinin açılış ücreti ' + n + ' lira, gidilen her kilometrenin ücreti ' + m + ' liradır. x kilometre için ödenecek y lirayı veren denklem hangisidir?',
          c: siklar('y = ' + m + 'x + ' + n, ['y = ' + n + 'x + ' + m, 'y = ' + (m + n) + 'x', 'y = ' + m + 'x − ' + n]),
          a: 'Açılış ücreti bir kez, kilometre ücreti x kez ödenir: y = ' + m + 'x + ' + n + '.',
        };
      }
      if (tur === 1) {
        const n = r(5, 30), m = r(2, 4);
        return {
          s: 'Şarjı %' + n + ' olan telefon prize takılıyor ve şarjı her dakika ' + m + ' puan artıyor. x dakika sonra şarj yüzdesi y ise hangi denklem doğrudur? (Şarj dolmadan önce)',
          c: siklar('y = ' + m + 'x + ' + n, ['y = ' + n + 'x + ' + m, 'y = ' + (m + n) + 'x', 'y = ' + n + ' − ' + m + 'x']),
          a: 'Başlangıç ' + n + ', her dakika ' + m + ' artış var: x dakikada ' + m + 'x artar. y = ' + m + 'x + ' + n + '.',
        };
      }
      const n = r(10, 40) * 10, m = r(3, 9), p = sec(KISI);
      return {
        s: tur === 2
          ? 'İçinde ' + n + ' litre su bulunan depodan her dakika ' + m + ' litre su boşalıyor. x dakika sonra depoda kalan su y litre ise hangi denklem doğrudur?'
          : p + ', ' + n + ' sayfalık bir kitabın her gün ' + m + ' sayfasını okuyor. x gün sonra okunmamış y sayfa kaldığına göre hangi denklem doğrudur?',
        c: siklar('y = ' + n + ' − ' + m + 'x', ['y = ' + m + 'x − ' + n, 'y = ' + n + ' + ' + m + 'x', 'y = ' + (n - m) + 'x']),
        a: 'x ' + (tur === 2 ? 'dakikada ' : 'günde ') + m + 'x azalır. Kalan = başlangıç − azalan → y = ' + n + ' − ' + m + 'x.',
      };
    } },
    { k: 'Doğrusal Denklemler', z: 3, f() {
      // İki ölçümden başlangıç değerini bulma
      const x1 = r(2, 6), dx = r(2, 5), x2 = x1 + dx, tur = r(0, 2);
      const m = tur === 1 ? r(2, 5) : r(2, 8), n = r(4, 25), y1 = n + m * x1, y2 = n + m * x2;
      return {
        s: [
          'Sabit hızla dolan bir depoda musluk açıldıktan ' + x1 + ' dakika sonra ' + y1 + ' litre, ' + x2 + ' dakika sonra ' + y2 + ' litre su vardır. Musluk açılmadan önce depoda kaç litre su vardı?',
          'Sabit hızla şarj olan bir telefonun şarjı, prize takıldıktan ' + x1 + ' dakika sonra %' + y1 + ', ' + x2 + ' dakika sonra %' + y2 + ' oluyor. Takıldığı anda şarjı yüzde kaçtı?',
          'Her hafta eşit uzayan bir fidanın boyu dikildikten ' + x1 + ' hafta sonra ' + y1 + ' cm, ' + x2 + ' hafta sonra ' + y2 + ' cm’dir. Dikildiğinde boyu kaç cm idi?',
        ][tur],
        c: tam(n, [y1 - m, y1 - (y2 - y1), y2 - y1, y1 - x1, y1 - dx]),
        a: 'Birim artış (' + y2 + ' − ' + y1 + ') ÷ (' + x2 + ' − ' + x1 + ') = ' + m + '. Başlangıç: ' + y1 + ' − ' + x1 + ' · ' + m + ' = ' + n + '.',
      };
    } },
    { k: 'Doğrusal Denklemler', z: 3, f() {
      // İki doğrusal durum ne zaman eşitlenir?
      const x = r(4, 12), [p, q] = iki(), tur = r(0, 2);
      const u = r(2, 6) * 5, d = r(1, 4) * 5, v = u + d, b = r(2, 12) * 10, a = b + d * x;
      return {
        s: [
          NIN[p] + ' ' + a + ', ' + NIN[q] + ' ' + b + ' lirası var. ' + p + ' haftada ' + u + ', ' + q + ' haftada ' + v + ' lira biriktiriyor. Kaç hafta sonra paraları eşit olur?',
          'Bir kursun kaydı ' + a + ' lira, her dersi ' + u + ' lira. Başka bir kursun kaydı ' + b + ' lira, her dersi ' + v + ' lira. Kaç ders alınırsa toplam ücretler eşit olur?',
          'A deposunda ' + a + ', B deposunda ' + b + ' litre su var. Dakikada A deposuna ' + u + ', B deposuna ' + v + ' litre su akıyor. Kaç dakika sonra su miktarları eşit olur?',
        ][tur],
        c: tam(x, [(a - b) / u, (a - b) / v, (a + b) / (u + v), a / v, b / u, d]),
        a: a + ' + ' + u + 'x = ' + b + ' + ' + v + 'x → ' + (a - b) + ' = ' + d + 'x → x = ' + x + '. Başlangıçtaki fark, her adımda ' + d + ' azalır.',
      };
    } },

    /* ===== Eşitsizlikler ===== */
    { k: 'Eşitsizlikler', z: 2, f() {
      // Sözel durumu eşitsizliğe çevirme: "aşmamalı", "en az", "fazla"
      // a − b, c ile bölünür ve kat yeterince büyük: ≤ ile < ve yer değişmiş katsayılar tam sayılarda da farklı sonuç verir
      const c = r(2, 9) * 5, b = c + r(1, 8) * 5, a = b + c * Math.max(r(4, 10), Math.ceil(2 + c / (b - c))), p = sec(KISI), tur = r(0, 2);
      const [i, ters, sinir] = [['≤', '≥', '<'], ['≥', '≤', '>'], ['>', '<', '≥']][tur];
      const sol = c + 'x + ' + b + ' ';
      return {
        s: [
          p + ', tanesi ' + c + ' lira olan x defter ve ' + b + ' liralık bir çanta alacak. Harcaması ' + a + ' lirayı aşmamalı. Bu durumu hangi eşitsizlik gösterir?',
          NIN[p] + ' ' + b + ' lirası var, her hafta ' + c + ' lira biriktiriyor. x hafta sonra en az ' + a + ' lirası olması isteniyor. Hangi eşitsizlik doğrudur?',
          'Bir oyunda ' + p + ' ' + b + ' puanla başlıyor, her turda ' + c + ' puan kazanıyor. x tur sonunda puanının ' + a + ' puandan fazla olması için hangisi sağlanmalıdır?',
        ][tur],
        c: siklar(sol + i + ' ' + a, [sol + ters + ' ' + a, sol + sinir + ' ' + a, b + 'x + ' + c + ' ' + i + ' ' + a]),
        a: ['“Aşmamalı”, eşit olabilir ama büyük olamaz demektir: ≤.', '“En az”, eşit ya da büyük demektir: ≥.', '“Fazla”, eşitliği içermez: >.'][tur] + ' x ile çarpılan ' + c + ', bir kez eklenen ' + b + ': ' + sol + i + ' ' + a + '.',
      };
    } },
    { k: 'Eşitsizlikler', z: 3, f() {
      // Sonucu bağlama göre yuvarlama: en çok / en az kaç?
      const c = r(3, 9) * 5, k = r(4, 11), art = r(1, c / 5 - 1) * 5, b = r(4, 20) * 5, a = b + c * k + art;
      const p = sec(KISI), tur = r(0, 2), x = tur === 2 ? k + 1 : k;
      return {
        s: [
          NIN[p] + ' ' + a + ' lirası var. ' + b + ' liralık bir kitap aldıktan sonra, tanesi ' + c + ' lira olan defterlerden en çok kaç tane alabilir?',
          'En çok ' + a + ' kg taşıyabilen bir yük asansöründe ' + b + ' kg yük var. Asansöre her biri ' + c + ' kg olan kolilerden en çok kaç tane daha konabilir?',
          NIN[p] + ' ' + b + ' lirası var ve her hafta ' + c + ' lira biriktiriyor. ' + a + ' liralık topu alabilmek için en az kaç hafta para biriktirmelidir?',
        ][tur],
        c: tam(x, [tur === 2 ? k : k + 1, Math.floor(a / c), Math.ceil(a / c), Math.floor((a + b) / c)]),
        a: c + 'x + ' + b + (tur === 2 ? ' ≥ ' : ' ≤ ') + a + ' → ' + c + 'x' + (tur === 2 ? ' ≥ ' : ' ≤ ') + (a - b) + '. ' + c + ' · ' + k + ' = ' + c * k + ', ' + c + ' · ' + (k + 1) + ' = ' + c * (k + 1) + ' olduğundan cevap ' + x + '.',
      };
    } },

    /* ===== Olasılık ===== */
    { k: 'Olasılık', z: 1, f() {
      // Numaralı kartlar: istenen sayıları sayma
      const n = sec([10, 12, 15, 16, 18, 20, 24, 25, 30]);
      const o = sec([
        ['3’ün katı', (x) => x % 3 === 0, 3], ['4’ün katı', (x) => x % 4 === 0, 4], ['5’in katı', (x) => x % 5 === 0, 5],
        ['tam kare', (x) => Number.isInteger(Math.sqrt(x)), 2], ['asal sayı', (x) => x > 1 && [2, 3, 5].every((d) => x === d || x % d), 1],
        ['iki basamaklı', (x) => x > 9, 10],
      ]);
      const l = Array.from({ length: n }, (_, i) => i + 1).filter(o[1]), p = l.length;
      return {
        s: sec([
          '1, 2, 3, …, ' + n + ' sayıları ' + n + ' eş karta birer kez yazılıyor. Rastgele çekilen karttaki sayının ' + o[0] + ' olma olasılığı kaçtır?',
          'Bir kutuda 1, 2, 3, …, ' + n + ' diye numaralanmış ' + n + ' eş top var. Rastgele çekilen topun numarasının ' + o[0] + ' olma olasılığı kaçtır?',
        ]),
        c: olasilik(p, n, [[1, n], [o[2], n], [n - p, n], [p, n - p], [p + 1, n], [p - 1, n]]),
        a: (p > 8 ? 'İstenen ' + p + ' sayı var (' + l[0] + ', ' + l[1] + ', …, ' + l[p - 1] + ')' : 'İstenen ' + p + ' sayı var: ' + l.join(', ')) + '. Olasılık ' + p + '/' + n + sade(p, n) + '.',
      };
    } },
    { k: 'Olasılık', z: 2, f() {
      // Tersine: olasılıktan sayıya
      const [p, q] = sec([[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [3, 8], [5, 8], [2, 7], [4, 7]]), t = r(3, 6);
      const [A, B] = kar(['kırmızı', 'mavi', 'sarı', 'yeşil']), n = q * t, k = p * t, o = p + '/' + q;
      if (Math.random() < 0.5) {
        return {
          s: 'İçinde yalnızca ' + A + ' ve ' + B + ' toplar olan torbada ' + n + ' top var. Rastgele çekilen topun ' + A + ' olma olasılığı ' + o + ' ise torbada kaç ' + B + ' top vardır?',
          c: tam(n - k, [k, n - p, n - q, t, n / 2], { enCok: n - 1 }),
          a: A.charAt(0).toLocaleUpperCase('tr') + A.slice(1) + ' top: ' + n + ' · ' + o + ' = ' + k + '. ' + B.charAt(0).toLocaleUpperCase('tr') + B.slice(1) + ' top: ' + n + ' − ' + k + ' = ' + (n - k) + '.',
        };
      }
      return {
        s: 'Bir torbadaki topların ' + k + ' tanesi ' + A + '. Rastgele çekilen topun ' + A + ' olma olasılığı ' + o + ' ise torbada toplam kaç top vardır?',
        c: tam(n, [k * q, k + q, n - k, n + k, p * q], { enAz: k + 1 }),
        a: A.charAt(0).toLocaleUpperCase('tr') + A.slice(1) + ' toplar (' + k + ' tane) bütün torbanın ' + o + ' kesrini oluşturur. ' + k + ' ÷ ' + p + ' = ' + t + ', ' + t + ' · ' + q + ' = ' + n + '.',
      };
    } },
    { k: 'Olasılık', z: 3, f() {
      // Torbaya top ekleyerek istenen olasılığa ulaşma
      const [p, q] = sec([[1, 2], [2, 3], [3, 4], [3, 5]]), f = q - p, t = r(p === 1 ? 6 : 3, p === 1 ? 14 : 7);
      const m = f * t, son = p * t, x = r(3, son - 2), k = son - x;
      const [A, B] = kar(['kırmızı', 'mavi', 'sarı', 'yeşil']), o = p + '/' + q;
      return {
        s: sec([
          'Bir torbada ' + k + ' ' + A + ' ve ' + m + ' ' + B + ' top var. Rastgele çekilen topun ' + A + ' olma olasılığının ' + o + ' olması için torbaya kaç ' + A + ' top eklenmelidir?',
          'Torbada ' + k + ' ' + A + ', ' + m + ' ' + B + ' top var. Torbaya yalnızca ' + A + ' top ekleniyor ve rastgele çekilen topun ' + A + ' olma olasılığı ' + o + ' oluyor. Kaç top eklenmiştir?',
        ]),
        c: tam(x, [son, Math.abs(m - k), p, k + m - q, son + m]),
        a: B.charAt(0).toLocaleUpperCase('tr') + B.slice(1) + ' toplar (' + m + ' tane) sonunda ' + f + '/' + q + ' olmalı; toplam ' + (son + m) + ', ' + A + ' ' + son + ' olur. ' + son + ' − ' + k + ' = ' + x + '.',
      };
    } },

    /* ===== Veri analizi ===== */
    { k: 'Veri Analizi', z: 2, f() {
      // Daire grafiği: sayı ↔ merkez açı
      const n = sec([24, 30, 36, 40, 60, 72, 90, 120, 180]), k = r(Math.ceil(n / 8), Math.floor(n * 0.6)), bir = 360 / n, aci = bir * k;
      const [yer, ne] = sec([['Sevilen spor anketine', 'basketbol'], ['Sevilen spor anketine', 'voleybol'], ['Sevilen meyve anketine', 'çilek'], ['Sevilen renk anketine', 'mavi'], ['Okula ulaşım anketine', 'servis']]);
      if (Math.random() < 0.5) {
        return {
          s: yer + ' ' + n + ' öğrenci katılmış, ' + k + ' öğrenci “' + ne + '” demiştir. Sonuçlar daire grafiğinde gösterilirse “' + ne + '” diliminin merkez açısı kaç derece olur?',
          c: tam(aci, [100 * k / n, 180 * k / n, 360 - aci, k, 360 - k], { ek: '°', adim: bir, enCok: 350 }),
          a: 'Dairenin tamamı 360°. Bir öğrenciye 360 ÷ ' + n + ' = ' + bir + '° düşer; ' + k + ' · ' + bir + '° = ' + aci + '°.',
        };
      }
      return {
        s: yer + ' ' + n + ' öğrenci katılmıştır. Daire grafiğinde “' + ne + '” diliminin merkez açısı ' + aci + '° ise “' + ne + '” diyen kaç öğrenci vardır?',
        c: tam(k, [n - k, aci * n / 100, aci / 10, aci * n / 180, bir], { enCok: n - 1 }),
        a: '360° tüm öğrencileri (' + n + ') gösterir. Bir öğrenciye ' + bir + '° düşer; ' + aci + ' ÷ ' + bir + ' = ' + k + '.',
      };
    } },
    { k: 'Veri Analizi', z: 1, f() {
      // Tablo / sütun grafiği okuma
      const [bas, ad] = sec([
        ['Bir kitaplıktan ödünç alınan kitap sayıları', ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs']],
        ['Bir fırında satılan simit sayıları', ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma']],
        [sec(KISI) + ' tarafından çözülen soru sayıları', ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma']],
      ]);
      const birim = ad[0] === 'Ocak' ? 'ay' : 'gün';
      if (Math.random() < 0.5) {
        // Artışlar birbirinden farklı: en büyük artış tek
        const art = kar([r(16, 22), r(8, 13), r(2, 6), -r(6, 14)]), v = [r(20, 40)];
        art.forEach((d) => v.push(v[v.length - 1] + d));
        const i = art.indexOf(Math.max.apply(null, art)) + 1;
        return {
          s: bas + ': ' + ad.map((g, j) => g + ' ' + v[j]).join(', ') + '. Bir önceki ' + (birim === 'ay' ? 'aya göre artış hangi ayda' : 'güne göre artış hangi günde') + ' en fazladır?',
          c: siklar(ad[i], kar(ad.slice(1).filter((g) => g !== ad[i]))),
          a: 'Ardışık değerlerin farkına bakılır: ' + art.map((d) => (d < 0 ? '−' : '+') + Math.abs(d)).join(', ') + '. En büyük artış ' + ad[i] + ' (' + v[i - 1] + ' → ' + v[i] + ').',
        };
      }
      const v = kar([r(12, 18), r(20, 25), r(26, 31), r(32, 37), r(40, 48)]), mx = Math.max.apply(null, v), mn = Math.min.apply(null, v);
      return {
        s: bas + ': ' + ad.map((g, j) => g + ' ' + v[j]).join(', ') + '. En büyük sayı ile en küçük sayı arasındaki fark kaçtır?',
        c: tam(mx - mn, [Math.abs(v[4] - v[0]), mx - v[0], v[4] - mn, mn, mx], { adim: sec([1, 2]) }),
        a: 'En çok ' + mx + ' (' + ad[v.indexOf(mx)] + '), en az ' + mn + ' (' + ad[v.indexOf(mn)] + '): ' + mx + ' − ' + mn + ' = ' + (mx - mn) + '.',
      };
    } }
  );
})();

/* ================= Üçgen, dönüşüm, benzerlik, cisimler ================= */
(function () {
  'use strict';
  const S = window.Oyun.Sorular;
  const { r, sec, eksi, nokta, siklar } = S.yardim;
  const ADLAR = ['Ece', 'Can', 'Elif', 'Mert', 'Zeynep', 'Ali', 'Deniz', 'Ayşe'];
  const ADIN = ['Ece’nin', 'Can’ın', 'Elif’in', 'Mert’in', 'Zeynep’in', 'Ali’nin', 'Deniz’in', 'Ayşe’nin'];
  const SIFIRSIZ = [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6];
  const yatay = (d) => Math.abs(d) + ' birim ' + (d > 0 ? 'sağa' : 'sola');
  const dikey = (d) => Math.abs(d) + ' birim ' + (d > 0 ? 'yukarı' : 'aşağı');

  S.URETECLER.push(
    /* ===== Üçgenler ===== */
    { k: 'Üçgenler', z: 1, f() {
      // İkizkenar üçgende tepe açısı ↔ taban açısı
      if (Math.random() < 0.5) {
        let T = 2 * r(10, 70);
        if (T === 60) T = 64;
        const d = (180 - T) / 2;
        return {
          s: sec(['İkizkenar bir üçgenin tepe açısı ' + T + '° ise taban açılarından biri kaç derecedir?',
            'Bir üçgenin iki kenarı eş uzunluktadır ve bu iki kenarın arasındaki açı ' + T + '° ölçülmüştür. Diğer açılardan her biri kaç derecedir?']),
          c: siklar(d, [180 - T, T, T / 2], [d + 10, d - 10, d + 5]),
          a: 'Taban açıları eşittir: 180 − ' + T + ' = ' + (180 - T) + ', ' + (180 - T) + ' ÷ 2 = ' + d + '°.',
        };
      }
      let B = r(20, 80);
      if (B === 60) B = 65;
      const d = 180 - 2 * B;
      return {
        s: sec(['İkizkenar bir üçgenin taban açılarından biri ' + B + '° ise tepe açısı kaç derecedir?',
          'Bir çadırın ön yüzü ikizkenar üçgendir. Taban açılarından biri ' + B + '° ise çadırın tepe açısı kaç derecedir?']),
        c: siklar(d, [180 - B, B, 2 * B], [d + 10, d + 5, d + 15]),
        a: 'İki taban açısı da ' + B + '° olur: 180 − ' + B + ' − ' + B + ' = ' + d + '°.',
      };
    } },
    { k: 'Üçgenler', z: 2, f() {
      // Büyük açının karşısında uzun kenar (üçüncü açı önce bulunur)
      const [m1, m2] = sec([[35, 65], [40, 60], [45, 65], [50, 60], [40, 65], [30, 55], [25, 70], [50, 70], [55, 60], [35, 50], [45, 55], [30, 80], [20, 75], [55, 75], [40, 85], [25, 60]]);
      const l = [m1, m2, 180 - m1 - m2];
      const kay = r(0, 2), ters = Math.random() < 0.5;
      const ac = [0, 1, 2].map((i) => l[(kay + (ters ? 3 - i : i)) % 3]);  // A, B, C açıları
      const uzun = Math.random() < 0.5;
      const i = ac.indexOf(uzun ? Math.max(...ac) : Math.min(...ac));
      const kenar = ['[BC]', '[AC]', '[AB]'];
      const soru = 'en ' + (uzun ? 'uzun' : 'kısa') + ' kenarı hangisidir?';
      return {
        s: sec(['ABC üçgeninde A açısı ' + ac[0] + '°, B açısı ' + ac[1] + '° ise üçgenin ' + soru,
          'Köşeleri A, B ve C olan üçgen bir bahçede A köşesindeki açı ' + ac[0] + '°, B köşesindeki açı ' + ac[1] + '° ölçülüyor. Bahçenin ' + soru]),
        c: siklar(kenar[i], kenar.filter((x, j) => j !== i).concat('Üçü de eşittir')),
        a: 'C açısı 180 − ' + ac[0] + ' − ' + ac[1] + ' = ' + ac[2] + '°. En ' + (uzun ? 'büyük' : 'küçük') + ' açı ' + 'ABC'[i] + '; karşısındaki ' + kenar[i] + ' en ' + (uzun ? 'uzun' : 'kısa') + ' kenardır.',
      };
    } },
    { k: 'Üçgenler', z: 2, f() {
      // Üçgen eşitsizliği: kaç tam sayı değeri / en büyük çevre
      const b = r(3, 9), a = b + r(1, 7), t = a + b, f = a - b;
      if (Math.random() < 0.5) {
        const d = t - f - 1;
        return {
          s: sec(['Kenar uzunlukları ' + a + ' cm, ' + b + ' cm ve x cm olan bir üçgende x kaç farklı tam sayı değeri alabilir?',
            sec(ADLAR) + ', ' + a + ' cm ve ' + b + ' cm uzunluğundaki iki çubuğa üçüncü bir çubuk ekleyip üçgen yapacak. Üçüncü çubuğun boyu kaç farklı tam sayı (cm) olabilir?']),
          c: siklar(d, [d + 1, d + 2, t - 1], [t, d - 1, d - 2]),
          a: f + ' < x < ' + t + ' olmalı. x en az ' + (f + 1) + ', en çok ' + (t - 1) + ' olur: ' + (t - 1) + ' − ' + (f + 1) + ' + 1 = ' + d + ' değer.',
        };
      }
      const d = 2 * t - 1;
      return {
        s: 'İki kenarı ' + a + ' cm ve ' + b + ' cm olan bir üçgenin üçüncü kenarı da santimetre cinsinden tam sayıdır. Bu üçgenin çevresi en çok kaç cm olabilir?',
        c: siklar(d, [2 * t, 2 * t + 1, t + f + 1], [2 * t - 2, t + a, t + b]),
        a: 'Üçüncü kenar ' + a + ' + ' + b + ' = ' + t + ' cm’den kısa, yani en çok ' + (t - 1) + ' cm olur. Çevre: ' + t + ' + ' + (t - 1) + ' = ' + d + ' cm.',
      };
    } },
    { k: 'Üçgenler', z: 2, f() {
      // Pisagor günlük hayatta: merdiven, ekran köşegeni, direğe gerilen tel
      const tur = r(0, 2);
      if (tur === 0) {
        const [p, q, h] = sec([[150, 200, 250], [180, 240, 300], [210, 280, 350], [70, 240, 250], [100, 240, 260], [120, 160, 200], [240, 320, 400], [80, 150, 170], [160, 300, 340], [90, 120, 150]]);
        return {
          s: sec(ADLAR) + ', ' + h + ' cm uzunluğundaki merdiveni duvara dayıyor. Merdivenin alt ucu duvardan ' + p + ' cm uzakta ise üst ucu yerden kaç cm yüksektedir?',
          c: siklar(q, [h - p, h, h + p], [q + 10, q - 10, q + 20]),
          a: 'Merdiven hipotenüstür: ' + h + '² − ' + p + '² = ' + (q * q) + ' = ' + q + '². Yükseklik ' + q + ' cm.',
        };
      }
      if (tur === 1) {
        const [p, q, h] = sec([[12, 16, 20], [15, 20, 25], [18, 24, 30], [21, 28, 35], [24, 32, 40], [30, 40, 50], [36, 48, 60], [48, 64, 80], [60, 80, 100], [72, 96, 120], [90, 120, 150]]);
        const alet = h <= 30 ? 'tabletin' : h <= 60 ? 'bilgisayarın' : 'televizyonun';
        return {
          s: 'Bir ' + alet + ' dikdörtgen ekranının eni ' + q + ' cm, boyu ' + p + ' cm’dir. Ekranın köşegeni kaç cm’dir?',
          c: siklar(h, [p + q, q - p, q], [h + 5, h - 2, h + 2]),
          a: 'Köşegen hipotenüstür: ' + p + '² + ' + q + '² = ' + (h * h) + ' = ' + h + '². Köşegen ' + h + ' cm.',
        };
      }
      const [p, q, h] = sec([[6, 8, 10], [8, 6, 10], [5, 12, 13], [8, 15, 17], [15, 8, 17], [9, 12, 15], [12, 9, 15], [12, 16, 20], [16, 12, 20], [7, 24, 25], [10, 24, 26], [15, 20, 25]]);
      return {
        s: q + ' m yüksekliğindeki dik bir direğin tepesinden, direğin dibinden ' + p + ' m uzaktaki bir noktaya gergin bir tel çekiliyor. Telin uzunluğu kaç m’dir?',
        c: siklar(h, [p + q, Math.abs(q - p), Math.max(p, q)], [h + 1, h - 1, h + 2]),
        a: 'Tel hipotenüstür: ' + p + '² + ' + q + '² = ' + (h * h) + ' = ' + h + '². Tel ' + h + ' m.',
      };
    } },
    { k: 'Üçgenler', z: 3, f() {
      // Kestirme yol: dik kenarlar toplamı ile hipotenüs farkı
      let [p, q, h] = sec([[30, 40, 50], [60, 80, 100], [90, 120, 150], [120, 160, 200], [150, 200, 250], [50, 120, 130], [100, 240, 260], [80, 150, 170], [45, 60, 75], [75, 100, 125], [70, 240, 250], [36, 48, 60]]);
      if (Math.random() < 0.5) [p, q] = [q, p];
      const d = p + q - h, ad = sec(ADLAR);
      return {
        s: sec(['Dikdörtgen biçimindeki bir parkın kenarları ' + p + ' m ve ' + q + ' m’dir. ' + ad + ' karşı köşeye kenarlardan değil de köşegen boyunca giderse yolu kaç m kısalır?',
          ad + ' evden çıkıp ' + p + ' m doğuya, sonra ' + q + ' m kuzeye yürüyerek okula varıyor. Evden okula dümdüz gidebilseydi kaç m daha az yürürdü?']),
        c: siklar(d, [h, Math.abs(q - p), h - Math.min(p, q)], [h - Math.max(p, q), d + 10, d - 5, d + 5]),
        a: 'Düz yol: ' + p + '² + ' + q + '² = ' + h + '² → ' + h + ' m. Fark: (' + p + ' + ' + q + ') − ' + h + ' = ' + d + ' m.',
      };
    } },

    /* ===== Dönüşüm geometrisi ===== */
    { k: 'Dönüşüm Geometrisi', z: 1, f() {
      // Verilen iki noktadan dönüşümü tanıma
      const x = sec(SIFIRSIZ), y = sec(SIFIRSIZ);
      if (Math.random() < 0.5) {
        const xE = Math.random() < 0.5;
        const yansi = (e) => e + ' eksenine göre yansıma';
        return {
          s: 'A' + nokta(x, y) + ' noktası hangi dönüşümle B' + (xE ? nokta(x, -y) : nokta(-x, y)) + ' noktasına gelir?',
          c: siklar(yansi(xE ? 'x' : 'y'), [yansi(xE ? 'y' : 'x'), yatay(-x) + ' öteleme', dikey(-y) + ' öteleme']),
          a: xE ? 'x aynı kalmış, y’nin yalnızca işareti değişmiş: x eksenine göre yansıma.' : 'y aynı kalmış, x’in yalnızca işareti değişmiş: y eksenine göre yansıma.',
        };
      }
      const dx = sec([-5, -4, -3, -2, 2, 3, 4, 5]), dy = sec([-5, -4, -3, -2, 2, 3, 4, 5]);
      const yaz = (a, b) => yatay(a) + ', ' + dikey(b);
      return {
        s: 'A' + nokta(x, y) + ' noktası hangi ötelemeyle B' + nokta(x + dx, y + dy) + ' noktasına gelir?',
        c: siklar(yaz(dx, dy), [yaz(-dx, -dy), yaz(dx, -dy), yaz(-dx, dy)]),
        a: 'x: ' + eksi(x) + ' → ' + eksi(x + dx) + ' (' + yatay(dx) + '), y: ' + eksi(y) + ' → ' + eksi(y + dy) + ' (' + dikey(dy) + ').',
      };
    } },
    { k: 'Dönüşüm Geometrisi', z: 2, f() {
      // Geriye doğru öteleme: son nokta verilir, ilk nokta sorulur
      const dx = sec([-1, 1]) * r(1, 6), dy = sec([-1, 1]) * r(1, 6), x = r(-5, 5), y = r(-5, 5);
      const son = nokta(x + dx, y + dy);
      return {
        s: sec(['A noktası ' + yatay(dx) + ' ve ' + dikey(dy) + ' ötelenince B' + son + ' noktası elde ediliyor. A noktasının koordinatları nedir?',
          'Bir bilgisayar oyununda karakter ' + yatay(dx) + ', sonra ' + dikey(dy) + ' gidip ' + son + ' noktasına ulaşıyor. Karakter hangi noktadan başlamıştır?']),
        c: siklar(nokta(x, y), [nokta(x + 2 * dx, y + 2 * dy), nokta(x + 2 * dx, y), nokta(x, y + 2 * dy)]),
        a: 'Geriye gidilir, yönler ters çevrilir: ' + son + ' noktasından ' + yatay(-dx) + ', ' + dikey(-dy) + ' → ' + nokta(x, y) + '.',
      };
    } },
    { k: 'Dönüşüm Geometrisi', z: 3, f() {
      // İki adım: yansıma ve öteleme (sıra önemli)
      const x = sec(SIFIRSIZ), y = sec(SIFIRSIZ), k = sec([-1, 1]) * r(1, 5);
      const xE = Math.random() < 0.5, onceYansima = Math.random() < 0.5;
      const e = (xE ? 'x' : 'y') + ' eksenine göre yansıtılıyor', o = (xE ? dikey(k) : yatay(k)) + ' öteleniyor';
      const n = xE ? (v, i) => nokta(i * x, v) : (v, i) => nokta(v, i * y);   // v: değişen koordinat, i: öbürünün işareti
      const v = xE ? y : x;
      const ara = onceYansima ? -v : v + k, son = onceYansima ? -v + k : -(v + k), tersSira = onceYansima ? -(v + k) : -v + k;
      return {
        s: 'A' + nokta(x, y) + ' noktası önce ' + (onceYansima ? e : o) + ', sonra ' + (onceYansima ? o : e) + '. Son durumda noktanın koordinatları ne olur?',
        c: siklar(n(son, 1), [n(tersSira, 1), n(v + k, -1), n(v + k, 1)], [n(son, -1), n(tersSira, -1), n(v, -1)]),
        a: (onceYansima ? 'Önce yansıma: ' : 'Önce öteleme: ') + n(ara, 1) + '. ' + (onceYansima ? 'Sonra öteleme: ' : 'Sonra yansıma: ') + n(son, 1) + '. Adımların sırası önemlidir.',
      };
    } },

    /* ===== Eşlik ve benzerlik ===== */
    { k: 'Eşlik ve Benzerlik', z: 2, f() {
      // Gölge boyu ile yükseklik bulma
      const [ne, nin] = sec([['ağaç', 'ağacın'], ['direk', 'direğin'], ['bina', 'binanın'], ['kule', 'kulenin']]);
      if (Math.random() < 0.5) {
        const [b, g, t] = sec([[150, 100, 4], [150, 100, 6], [150, 100, 8], [150, 200, 4], [150, 200, 6], [150, 300, 4], [150, 300, 6], [160, 200, 5], [160, 200, 10], [160, 120, 5], [150, 250, 4], [150, 250, 6]]);
        const G = g * t / 100, H = b * t / 100;
        return {
          s: 'Boyu ' + b + ' cm olan ' + sec(ADIN) + ' gölgesi ' + g + ' cm’dir. Aynı anda, aynı yerde gölgesi ' + G + ' m olan ' + ne + ' kaç m yüksekliktedir?',
          c: siklar(H, [G, G + 1, G * 2], [H + 1, H - 1, H + 2]),
          a: 'Üçgenler benzerdir. Gölgeler oranı ' + (G * 100) + ' ÷ ' + g + ' = ' + t + '; yükseklik ' + b + ' · ' + t + ' = ' + (H * 100) + ' cm = ' + H + ' m.',
        };
      }
      const a = r(2, 4), t = r(3, 6);
      let g = r(1, 6);
      if (g === a) g = a + 1;
      return {
        s: 'Yere dik duran ' + a + ' m’lik bir çubuğun gölgesi ' + g + ' m’dir. Aynı anda, aynı yerdeki bir ' + nin + ' gölgesi ' + (g * t) + ' m ise yüksekliği kaç m’dir?',
        c: siklar(a * t, [g * t + a - g, g * t, a + t], [a * t + a, a * t - a, a * t + 1]),
        a: 'Üçgenler benzerdir. Gölge ' + (g * t) + ' ÷ ' + g + ' = ' + t + ' katıysa yükseklik de ' + t + ' katıdır: ' + a + ' · ' + t + ' = ' + (a * t) + ' m.',
      };
    } },
    { k: 'Eşlik ve Benzerlik', z: 3, f() {
      // Plan / kroki: benzer üçgende çevre
      const [a, b, c] = sec([[3, 4, 5], [4, 5, 6], [3, 5, 6], [4, 6, 7], [5, 6, 7], [4, 7, 9], [5, 7, 8], [6, 7, 9], [3, 6, 7], [5, 8, 9]]);
      const P = a + b + c, yer = sec(['park', 'bahçe', 'tarla']);
      if (Math.random() < 0.5) {
        const k = sec([200, 300, 400, 500]), m = k / 100;
        return {
          s: '1/' + k + ' ölçekli bir planda üçgen biçimindeki ' + yer + ', kenarları ' + a + ' cm, ' + b + ' cm ve ' + c + ' cm olarak çizilmiştir. Gerçek çevresi kaç m’dir?',
          c: siklar(P * m, [c * m, (a + b) * m, P * m * 10], [P * (m + 1), P * (m - 1), P * m + m]),
          a: 'Plandaki çevre ' + P + ' cm. Gerçekte ' + P + ' · ' + k + ' = ' + (P * k) + ' cm = ' + (P * m) + ' m.',
        };
      }
      const m = sec([5, 10, 20]);
      return {
        s: 'Üçgen biçimindeki bir ' + yer + ' haritada gösterilecek. Gerçek kenarlar ' + (a * m) + ' m, ' + (b * m) + ' m ve ' + (c * m) + ' m. Benzer çizimde en kısa kenar ' + a + ' cm ise çizimin çevresi kaç cm’dir?',
        c: siklar(P, [b + c, a + b, 3 * a], [P + a, P + 2, P - 2, P + 1]),
        a: 'Çizimde 1 cm, ' + m + ' m’yi gösterir. Gerçek çevre ' + (P * m) + ' m, çizimin çevresi ' + (P * m) + ' ÷ ' + m + ' = ' + P + ' cm.',
      };
    } },

    /* ===== Geometrik cisimler ===== */
    { k: 'Geometrik Cisimler', z: 1, f() {
      // Dik piramit ve dik prizmada yüz / ayrıt / köşe sayısı
      const [ad, n] = sec([['üçgen', 3], ['kare', 4], ['beşgen', 5], ['altıgen', 6], ['sekizgen', 8]]);
      const pir = Math.random() < 0.6;
      const say = pir ? { yüz: n + 1, ayrıt: 2 * n, köşe: n + 1 } : { yüz: n + 2, ayrıt: 3 * n, köşe: 2 * n };
      const ne = sec(['yüz', 'ayrıt', 'köşe']), d = say[ne];
      const cisim = 'tabanı ' + ad + ' olan bir dik ' + (pir ? 'piramit' : 'prizma');
      const s = ne === 'ayrıt' && Math.random() < 0.6
        ? sec(ADLAR) + ', ' + cisim + ' iskeleti yapıyor. Her ayrıt için bir çubuk kullanırsa toplam kaç çubuk gerekir?'
        : 'Tabanı ' + ad + ' olan bir dik ' + (pir ? 'piramidin' : 'prizmanın') + ' toplam kaç ' + { yüz: 'yüzü', ayrıt: 'ayrıtı', köşe: 'köşesi' }[ne] + ' vardır?';
      const a = {
        yüz: pir ? '1 taban ve ' + n + ' üçgen yan yüz vardır: 1 + ' + n + ' = ' + d + '.' : '2 taban ve ' + n + ' yan yüz vardır: 2 + ' + n + ' = ' + d + '.',
        ayrıt: pir ? 'Tabanda ' + n + ' ayrıt, tepeye çıkan ' + n + ' ayrıt vardır: ' + n + ' + ' + n + ' = ' + d + '.' : 'Alt tabanda, üst tabanda ve yanlarda ayrı ayrı ' + n + ' ayrıt vardır: 3 · ' + n + ' = ' + d + '.',
        köşe: pir ? 'Tabanda ' + n + ' köşe, bir de tepe noktası vardır: ' + n + ' + 1 = ' + d + '.' : 'Alt ve üst tabanın her birinde ' + n + ' köşe vardır: 2 · ' + n + ' = ' + d + '.',
      }[ne];
      return { s, c: siklar(d, [n, n + 1, 2 * n, n + 2, 3 * n].filter((x) => x !== d).sort(() => Math.random() - 0.5), [d + 1, d + 2, d - 1]), a };
    } },
    { k: 'Geometrik Cisimler', z: 1, f() {
      // Silindirin yanal yüz açınımı: dikdörtgen (taban çevresi × yükseklik)
      if (Math.random() < 0.5) {
        const R = r(2, 8), h = r(5, 15);
        const y = (a, b) => a + ' cm ve ' + b + ' cm';
        const yan = [y(3 * R, h), y(2 * R, h), y(3 * R * R, h), y(6 * R, 2 * h)].sort(() => Math.random() - 0.5);
        return {
          s: sec(['Taban yarıçapı ' + R + ' cm, yüksekliği ' + h + ' cm olan silindirin yanal yüzü açılınca oluşan dikdörtgenin kenarları hangisidir? (π = 3 alınız.)',
            'Yarıçapı ' + R + ' cm, yüksekliği ' + h + ' cm olan konserve kutusunun yan yüzünü tam kaplayan dikdörtgen etiketin kenarları hangisidir? (π = 3 alınız.)']),
          c: siklar(y(6 * R, h), yan, [y(12 * R, h)]),
          a: 'Bir kenar taban çevresi: 2 · 3 · ' + R + ' = ' + (6 * R) + ' cm. Diğer kenar yükseklik: ' + h + ' cm.',
        };
      }
      const R = r(4, 12), h = r(5, 20);
      return {
        s: 'Bir silindirin yanal yüzünün açınımı dikdörtgendir. Taban çevresine eş olan kenarı ' + (6 * R) + ' cm, diğer kenarı ' + h + ' cm ise taban yarıçapı kaç cm’dir? (π = 3 alınız.)',
        c: siklar(R, [2 * R, 3 * R, h], [R + 1, R - 1, R + 2]),
        a: 'Taban çevresi 2 · 3 · r = ' + (6 * R) + ' cm, yani r = ' + (6 * R) + ' ÷ 6 = ' + R + ' cm.',
      };
    } },
    { k: 'Geometrik Cisimler', z: 2, f() {
      // Hacmi verilen silindirin yüksekliği
      const R = r(2, 6), h = r(4, 15), V = 3 * R * R * h, cap = Math.random() < 0.5;
      const olcu = cap ? 'çapı ' + (2 * R) : 'yarıçapı ' + R;
      return {
        s: sec(['Hacmi ' + V + ' cm³, taban ' + olcu + ' cm olan silindirin yüksekliği kaç cm’dir? (π = 3 alınız.)',
          'Silindir biçimindeki bir ' + sec(['kabın', 'kutunun', 'mumun']) + ' hacmi ' + V + ' cm³, taban ' + olcu + ' cm ise yüksekliği kaç cm’dir? (π = 3 alınız.)']),
        c: siklar(h, [3 * h, R * h, cap && h % 4 === 0 ? h / 4 : 2 * h], [h + 1, h - 1, h + 2]),
        a: (cap ? 'Yarıçap ' + R + ' cm. ' : '') + 'Taban alanı 3 · ' + (R * R) + ' = ' + (3 * R * R) + ' cm². Yükseklik = ' + V + ' ÷ ' + (3 * R * R) + ' = ' + h + ' cm.',
      };
    } },
    { k: 'Geometrik Cisimler', z: 3, f() {
      // Su deposu doldurma: hacim → litre → süre
      const yarim = Math.random() < 0.5, silindir = Math.random() < 0.6;
      let V, tarif, hesap;
      if (silindir) {
        const [R, h] = sec([[1, 1], [1, 2], [1, 3], [1, 4], [2, 1], [2, 2], [2, 3]]);
        V = 3 * R * R * h;
        tarif = 'Yarıçapı ' + R + ' m, yüksekliği ' + h + ' m olan silindir';
        hesap = '3 · ' + (R * R) + ' · ' + h;
      } else {
        const [a, b, h] = sec([[2, 1, 1], [2, 2, 1], [3, 2, 1], [3, 2, 2], [4, 2, 1], [4, 3, 2], [3, 1, 2], [5, 2, 2]]);
        V = a * b * h;
        tarif = 'Ayrıtları ' + a + ' m, ' + b + ' m ve ' + h + ' m olan dikdörtgenler prizması';
        hesap = a + ' · ' + b + ' · ' + h;
      }
      const L = V * 1000 / (yarim ? 2 : 1);
      const akis = sec([50, 60, 80, 100, 120, 150, 200, 250].filter((q) => L % q === 0 && L / q >= 10 && L / q <= 360));
      const d = L / akis;
      return {
        s: tarif + ' biçimindeki su deposu' + (yarim ? 'nun yarısı dolu' : ' boş') + '. Dakikada ' + akis + ' L akan musluk depoyu kaç dakikada doldurur? (' + (silindir ? 'π = 3, ' : '') + '1 m³ = 1000 L)',
        c: siklar(d, [yarim ? 2 * d : d / 2, silindir ? 2 * d : 3 * d, d * 10].filter((x) => x % 1 === 0), [d + 10, d - 5, d + 5, d + 20]),
        a: 'Hacim ' + hesap + ' = ' + V + ' m³ = ' + (V * 1000) + ' L. ' + (yarim ? 'Kalan yarısı ' + L + ' L. ' : '') + 'Süre: ' + L + ' ÷ ' + akis + ' = ' + d + ' dakika.',
      };
    } },
  );
})();
