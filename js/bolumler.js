/* Masaüstü Kaosu – Bölüm hedefleri ve tikler (Kaos Modu).
   Her bölümün tek bir hedefi var ("30 resim at" gibi). Bölümü geçmek 1 tik, hedefin yarısı 2., tamamı 3. tik.
   Hedef zorunlu değildir, tutmayan bölümü yine geçer. Aynı bölümün hedefi hep aynıdır.
   Sıra ve oranlar: ayarlar.js kaos.hedef, yazılar: metinler.js hedef, görünüm: css/bolumler.css */
(function () {
  'use strict';
  const O = window.Oyun, Y = O.Y;
  const KA = O.AYARLAR.kaos, A = KA.hedef, MT = O.METIN.hedef;
  const BL = O.Bolumler = { hedefi: null, sayac: 0 };

  /* n. bölümün hedefi: { tur, tip, sayi, yari }. p verilmezse o bölümün sayıları kendisi hesaplanır. */
  BL.hedef = function (n, p) {
    if (!p) { p = O.Kaos.parametre(n); if (O.Dertler.rahat()) p.dalgaCarpan = KA.dalgaCarpanRahat; }
    const sira = (n - 1) % A.sira.length, tur = A.sira[sira];
    const gelen = p.baslangic + O.Kaos.toplamGelis(p);
    let sayi, tip = null;
    if (tur === 'tip') {
      const turda = A.sira.filter((t) => t === 'tip').length;
      const kacinci = Math.floor((n - 1) / A.sira.length) * turda + A.sira.slice(0, sira).filter((t) => t === 'tip').length;
      tip = A.tipSirasi[kacinci % A.tipSirasi.length];
      sayi = gelen * A.tip;
    } else if (Array.isArray(A[tur])) sayi = Math.min(A[tur][0] + A[tur][1] * (n - 1), A[tur][2]);   // takim ya da kombo
    else sayi = gelen * p[tur] * A[tur];   // kacan ya da virus
    sayi = sayi > 20 ? Math.round(sayi / 5) * 5 : Math.max(2, Math.round(sayi));
    return { tur, tip, sayi, yari: Math.ceil(sayi / 2) };
  };
  BL.yazi = (h) => Y.doldur(MT[h.tur], { sayi: h.sayi, tip: h.tip ? MT.tipler[h.tip] : '' });
  BL.tikSayisi = (h, sayac) => 1 + (sayac >= h.yari ? 1 : 0) + (sayac >= h.sayi ? 1 : 0);
  /* Bir bölümde şimdiye kadar alınan tik (0–3) */
  BL.tik = function (n) {
    const k = O.Kayit.veri.kaos;
    return Math.max(k.tikler[n] || 0, n < k.enYuksekBolum ? 1 : 0);
  };

  /* ---------- Bölüm sürerken ---------- */
  let kutu = null, sonHal = 0;
  function kur() {
    kutu = document.createElement('div');
    kutu.id = 'hedefKutu'; kutu.hidden = true;
    kutu.innerHTML = '<span id="hedefIkon"></span><span id="hedefAd"></span><b id="hedefSayi"></b><i id="hedefYol"><i></i></i>';
    document.body.appendChild(kutu);
  }
  function yaz() {
    const h = BL.hedefi, U = O.Arayuz;
    U.$('hedefSayi').textContent = Math.min(BL.sayac, h.sayi) + '/' + h.sayi;
    U.$('hedefYol').firstChild.style.transform = 'scaleX(' + Math.min(1, BL.sayac / h.sayi) + ')';
  }
  BL.basla = function (n, p) {
    if (!kutu) kur();
    const h = BL.hedefi = BL.hedef(n, p), U = O.Arayuz, ikon = U.$('hedefIkon');
    BL.sayac = 0; sonHal = 1;
    ikon.textContent = '';
    if (h.tip) ikon.appendChild(O.Baslat.dosyaIkon(h.tip));
    U.$('hedefAd').textContent = h.tip ? MT.tipler[h.tip] : MT.kisa[h.tur];
    kutu.classList.remove('oldu', 'zipla');
    yaz();
    kutu.hidden = false;
    document.body.classList.add('hedefli');
  };
  BL.bitir = function () {
    BL.hedefi = null;
    if (kutu) kutu.hidden = true;
    document.body.classList.remove('hedefli');
  };
  /* Kaos'ta olan her şey buraya haber verilir; hedefle ilgisi yoksa sayılmaz */
  BL.say = function (ne, deger) {
    const h = BL.hedefi;
    if (!h || O.Kaos.bitti) return;
    let yeni = BL.sayac;
    if (h.tur === 'tip') { if (ne === 'atildi' && deger.tip === h.tip) yeni++; }
    else if (h.tur === 'kacan') { if (ne === 'atildi' && deger.tur === 'kacan') yeni++; }
    else if (h.tur === 'kombo') { if (ne === 'kombo') yeni = Math.max(yeni, deger); }
    else if (ne === h.tur) yeni++;   // takim, virus
    if (yeni === BL.sayac) return;
    BL.sayac = yeni;
    yaz();
    const hal = BL.tikSayisi(h, yeni);
    if (hal > sonHal) { sonHal = hal; BL.kutla(hal === 3); }
  };
  /* Bu dosya hedefe sayılacak mı? (Disk Temizleme bunları en sona bırakır) */
  BL.istenen = function (s) {
    const h = BL.hedefi;
    return !!h && BL.sayac < h.sayi && ((!!h.tip && s.tip === h.tip) || (h.tur === 'kacan' && s.tur === 'kacan'));
  };
  BL.kutla = function (tamam) {
    kutu.classList.toggle('oldu', tamam);
    kutu.classList.remove('zipla'); void kutu.offsetWidth; kutu.classList.add('zipla');
    if (O.Ses) { if (tamam) O.Ses.ozelDogdu(0); else O.Ses.parilti(); }
  };
  /* Yeni küme hedefin türünden olsun mu? Hedef dolunca kümeler normale döner. */
  BL.kumeTipi = function () {
    const h = BL.hedefi;
    return h && h.tip && BL.sayac < h.sayi && Math.random() < A.kumeOrani ? h.tip : null;
  };

  /* ---------- Bölüm sonu ---------- */
  /* Tikleri kaydeder; sonuç özetinde ve puan hesabında kullanılır. Bölüm numarası ilerletilmeden önce çağrılır. */
  BL.sonuc = function (n) {
    const h = BL.hedefi;
    if (!h) return null;
    const k = O.Kayit.veri.kaos, tik = BL.tikSayisi(h, BL.sayac), eski = Math.max(1, BL.tik(n));
    if (tik > eski) k.tikler[n] = tik;
    return { hedef: h, sayac: BL.sayac, tik, yeniTik: Math.max(0, tik - eski), tekrar: n < k.bolum };
  };
  BL.sonucYaz = function (s) {
    const U = O.Arayuz, yer = U.$('bsHedef');
    yer.hidden = !s;
    if (!s) return;
    U.$('bsHedefAd').textContent = BL.yazi(s.hedef);
    U.$('bsHedefSayi').textContent = Math.min(s.sayac, s.hedef.sayi) + '/' + s.hedef.sayi;
    const t = U.$('bsTikler');
    t.textContent = '';
    for (let i = 0; i < 3; i++) { const e = document.createElement('i'); if (i < s.tik) e.className = 'var'; t.appendChild(e); }
    t.setAttribute('aria-label', Y.doldur(MT.tikOku, { tik: s.tik }));
  };

  /* ---------- Bölümler penceresi ---------- */
  /* Her bölüm bir klasör. Tek dokunuş seçer, çift dokunuş ya da Oyna başlatır. */
  const MP = O.METIN.bolumler, EK = 'ekran-bolumler';
  const el = (t, c, m) => { const e = document.createElement(t); if (c) e.className = c; if (m !== undefined) e.textContent = m; return e; };
  const OZ = O.AYARLAR.kaos.ozel, MO = O.METIN.ozel;
  let secili = 1, P = null, ozel = null;

  BL.kilitli = (n) => n > O.Kayit.veri.kaos.bolum;
  function tikler(n) {
    const t = el('span', 'tikler');
    for (let i = 0; i < 3; i++) t.appendChild(el('i', i < BL.tik(n) ? 'var' : ''));
    return t;
  }
  function ikon(n) {
    const cv = O.Baslat.dosyaIkon('klasor');
    if (O.Dertler.plan(n) === 'patron') O.Simgeler.isaretCiz(cv.getContext('2d'), 'virus', 32);   // Dev Virüs'ün bölümü
    return cv;
  }
  function sec(n) {
    const kilit = BL.kilitli(n), dert = O.Dertler.plan(n), onceki = P.izgara.querySelector('.secili');
    if (onceki) { onceki.classList.remove('secili'); onceki.setAttribute('aria-pressed', 'false'); onceki.tabIndex = -1; }
    secili = n;
    const b = P.izgara.querySelector('[data-bolum="' + n + '"]');
    b.classList.add('secili'); b.setAttribute('aria-pressed', 'true'); b.tabIndex = 0;
    P.ad.textContent = Y.doldur(O.METIN.bolumBaslik, { bolum: n });
    P.hedef.textContent = Y.doldur(MT.afis, { hedef: BL.yazi(BL.hedef(n)) });
    P.dert.textContent = dert ? O.METIN.dert[dert].baslik : '';
    P.not.textContent = kilit ? Y.doldur(MP.kilitli, { n: n - 1 }) : n < O.Kayit.veri.kaos.bolum ? Y.doldur(MP.eski, { oran: Math.round(A.tekrarOran * 100) }) : '';
    P.oyna.disabled = kilit;
    gucleriYaz();
    return b;
  }
  /* Tek kullanımlık güçler: bir bölüme bir tane, ücreti Oyna'ya basınca düşer */
  function gucleriYaz() {
    const k = O.Kayit.veri.kaos;
    P.gucler.hidden = Math.max(k.bolum, k.enYuksekBolum) <= OZ.acilis;
    if (P.gucler.hidden) { ozel = null; return; }
    const fiyat = O.Gelisim.ozelFiyat(secili), puan = O.Gelisim.puan(), dert = O.Dertler.plan(secili), yeter = puan >= fiyat;
    const olur = (t) => yeter && !BL.kilitli(secili) && (t !== 'rahatsiz' || !!dert);
    if (ozel && !olur(ozel)) ozel = null;
    for (const t of OZ.turler) {
      const b = P.guc[t];
      b.disabled = !olur(t);
      b.classList.toggle('secili', t === ozel); b.setAttribute('aria-pressed', String(t === ozel));
    }
    const s = { fiyat: Y.sayi(fiyat), puan: Y.sayi(puan) };
    P.gucYazi.textContent = ozel ? Y.doldur(MP.gucDuser, { fiyat: s.fiyat, aciklama: Y.doldur(MO[ozel].aciklama, { dert: dert ? O.METIN.dert[dert].baslik : '' }) })
      : Y.doldur(yeter ? MP.gucFiyat : MP.gucYetmez, s);
  }
  function oyna(n) {
    if (BL.kilitli(n)) { if (O.Ses) O.Ses.yetmez(); return; }
    if (n !== secili) sec(n);
    const guc = ozel && O.Gelisim.ozelAl(n) ? ozel : null;
    ozel = null;
    O.Arayuz.ekranGizle('bolumler', { sessiz: true });
    O.Kaos.baslat(n, { ozel: guc });
  }
  function doldurIzgara() {
    const k = O.Kayit.veri.kaos, son = Math.max(A.pencereEnAz, Math.ceil((k.bolum + 3) / 5) * 5);
    P.izgara.textContent = '';
    for (let n = Math.max(1, son - A.pencereEnCok + 1); n <= son; n++) {
      const kilit = BL.kilitli(n), ad = Y.doldur(O.METIN.bolumBaslik, { bolum: n });
      const b = el('button', 'bl-klasor' + (kilit ? ' kilitli' : ''));
      b.type = 'button'; b.dataset.bolum = n; b.tabIndex = -1; b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', ad + ', ' + (kilit ? MP.kilit : Y.doldur(MT.tikOku, { tik: BL.tik(n) })));
      const r = el('span', 'bl-ikon'); r.appendChild(ikon(n));
      if (kilit) r.appendChild(O.Ikon.yap('kilit', 'bl-kilit'));
      b.append(r, el('span', '', ad));
      if (!kilit) b.appendChild(tikler(n));
      P.izgara.appendChild(b);
    }
  }
  function kurPencere() {
    if (P) return;
    P = {};
    const ek = el('section', 'ekran pencereli'); ek.id = EK; ek.setAttribute('aria-hidden', 'true');
    const pen = el('div', 'pencere bolumler-pencere'); pen.setAttribute('role', 'dialog'); pen.setAttribute('aria-modal', 'true'); pen.setAttribute('aria-label', MP.baslik);
    const bas = el('div', 'pencere-baslik'); bas.append(O.Ikon.yap('klasor', 'pb-ikon'), el('span', '', MP.baslik));
    const ic = el('div', 'pencere-icerik'), alt = el('div', 'bl-alt'), yazi = el('div', 'bl-yazi');
    P.izgara = el('div', 'bl-izgara'); P.izgara.setAttribute('role', 'group'); P.izgara.setAttribute('aria-label', MP.baslik);
    P.ad = el('b'); P.hedef = el('span'); P.dert = el('span', 'bl-dert'); P.not = el('span', 'bl-not');
    P.oyna = el('button', 'tus tus-birincil', MP.oyna); P.oyna.type = 'button'; P.oyna.setAttribute('data-odak', '');
    yazi.setAttribute('aria-live', 'polite'); yazi.append(P.ad, P.hedef, P.dert, P.not);
    P.gucler = el('div', 'bl-gucler'); P.gucler.setAttribute('role', 'group'); P.gucler.setAttribute('aria-label', MP.gucBaslik);
    P.guc = {};
    for (const t of OZ.turler) {
      const b = P.guc[t] = el('button', 'bl-guc'); b.type = 'button';
      b.append(O.Ikon.yap('ozel-' + t), el('span', '', MO[t].ad));
      b.addEventListener('click', () => { ozel = ozel === t ? null : t; gucleriYaz(); if (O.Ses) O.Ses.arayuzTik(); });
      P.gucler.appendChild(b);
    }
    P.gucYazi = el('p', 'bl-gucyazi'); P.gucYazi.setAttribute('aria-live', 'polite'); P.gucler.appendChild(P.gucYazi);
    alt.append(yazi, P.oyna); ic.append(P.izgara, P.gucler, alt); pen.append(bas, ic); ek.appendChild(pen); document.body.appendChild(ek);

    const bul = (e) => { const b = e.target.closest('.bl-klasor'); return b ? +b.dataset.bolum : 0; };
    P.izgara.addEventListener('click', (e) => {
      const n = bul(e); if (!n) return;
      if (e.detail === 0 && n === secili) oyna(n);      // klavyeyle Enter
      else { sec(n); if (O.Ses) O.Ses.arayuzTik(); }
    });
    P.izgara.addEventListener('dblclick', (e) => { const n = bul(e); if (n) oyna(n); });
    P.izgara.addEventListener('keydown', (e) => {
      const hepsi = [...P.izgara.children], i = hepsi.findIndex((b) => +b.dataset.bolum === secili);
      const sutun = hepsi.filter((b) => b.offsetTop === hepsi[0].offsetTop).length;
      const y = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + sutun, ArrowUp: i - sutun, Home: 0, End: hepsi.length - 1 }[e.key];
      if (y === undefined) return;
      e.preventDefault();
      if (hepsi[y]) sec(+hepsi[y].dataset.bolum).focus();
    });
    P.oyna.addEventListener('click', () => oyna(secili));
  }
  /* n verilirse o bölüm, yoksa sıradaki bölüm seçili açılır */
  BL.ac = function (n) {
    kurPencere();
    ozel = null;
    doldurIzgara();
    O.Arayuz.ekranGoster('bolumler');
    const b = sec(n || O.Kayit.veri.kaos.bolum);
    P.izgara.scrollTop = b.offsetTop - (P.izgara.clientHeight - b.offsetHeight) / 2;
  };
  /* Menüdeki Kaos Modu: ilk kez oynayan doğrudan 1. bölüme girer, ötekiler bölüm seçer */
  BL.menuden = function () {
    const k = O.Kayit.veri.kaos;
    if (Math.max(k.bolum, k.enYuksekBolum) > 1) BL.ac(); else O.Kaos.baslat();
  };
})();
