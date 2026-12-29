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
})();
