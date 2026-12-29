/* Masaüstü Kaosu – Bölüm dertleri (Kaos Modu).
   2. bölümden itibaren (ayarlar.js kaos.dert.baslar) her bölümün bir dalgasında oyuncuya FARKLI bir şey yaptıran bir dert çıkar.
   Bu dosya yalnızca ortak kısımdır: hangi bölümde hangi dert var, ne zaman başlar, üstteki şerit, ödül, temizlik.
   Dertlerin kendisi js/dertler/ klasöründedir; her biri DR.ekle(ad, tanım) ile kendini kaydeder.

   tanım = {
     basla(d)               dert başladı (d.veri boş bir nesnedir, dert kendi bilgisini oraya yazar)
     guncelle(d, sd)        her karede; sd = geçen süre (mini oyun ve duraklatmada hiç çağrılmaz)
     olay(d, ad, a, b, c)   masaüstü olayları (kutuBirakildi, simgeIndi, virusPatlat …), KS.olay ile aynı bilgiler
     dokun(d, x, y)         ekrana basıldı; true dönerse seçim kutusu başlamaz
     cizAlt(d, c)           simgelerin üstüne çizim
     cizUst(d, c, W, H)     her şeyin üstüne çizim (H = görev çubuğu hariç yükseklik)
     sureBitti(d)           süre dolunca sonuç: 'basari' ya da 'sure' (yazılmazsa 'sure')
     bitir(d, sonuc)        dert bitti: 'basari' | 'sure' | 'iptal'
     temizle(d)             her bitişte çağrılır: DOM, sınıf, simge işareti… geride hiçbir şey kalmaz
     gelis                  dert sürerken yeni simgelerin geliş hızı çarpanı (yazılmazsa 1)
     serit(d)               üst şeritte yazacak metin (yazılmazsa metinlerdeki "gorev")
     ilerleme(d)            0–1 arası; yazılırsa şerit süreyi değil bunu gösterir
   }
   Sayılar: ayarlar.js kaos.dert.<ad>, yazılar: metinler.js dert.<ad>, sesler: ses.js, görünüm: css/dertler.css */
(function () {
  'use strict';
  const O = window.Oyun, Y = O.Y;
  const A = O.AYARLAR.kaos.dert, MT = O.METIN.dert;
  const DR = O.Dertler = { tanimlar: {}, aktif: null, bekleyen: null, ozet: null, sayac: {} };
  const $ = (id) => document.getElementById(id) || kur() || document.getElementById(id);

  /* Şerit ve pencere katmanı ilk kullanımda kurulur (oyunda, galeride ve testlerde aynı) */
  function kur() {
    const kat = document.createElement('div'), s = document.createElement('div');
    kat.id = 'dertKatman';
    s.id = 'dertSerit'; s.hidden = true; s.setAttribute('role', 'status');
    [['b', 'dertAd'], ['span', 'dertGorev'], ['i', 'dertBar']].forEach(([e, id]) => { const x = document.createElement(e); x.id = id; s.appendChild(x); });
    document.body.append(kat, s);
  }

  DR.ekle = function (ad, tanim) { DR.tanimlar[ad] = tanim; };

  /* Rahat mod ve ilk bölümler: dertler daha yumuşak (her dert bu değere bakıp kendi sayısını yumuşatabilir) */
  DR.rahat = () => O.Kayit.veri.ayarlar.rahatMod === true
    || !!(O.Kaos && O.Kaos.aktif && !O.Kaos.sinavmi && O.Kaos.bolum <= A.kolayBolum);
  /* Dertlerin kendi pencereleri buraya eklenir; mini oyun açılınca hepsi birden gizlenir */
  DR.katman = () => $('dertKatman');

  /* ---------- Hangi bölümde hangi dert var? ---------- */
  /* Aynı bölüm hep aynı derdi verir (kaybedip yeniden deneyen hazırlanabilsin).
     Önce sırayla (ayarlardaki sira). Sonrası beşerli gruplar: dördü karışık + sonuncusu patron. Aynı dert üst üste gelmez. */
  function karisik(k) {
    const l = A.sira.filter((x) => x !== 'patron');
    let t = (k + 1) * 7919;
    for (let i = l.length - 1; i > 0; i--) {
      t = (t * 1103515245 + 12345) % 2147483648;
      const j = Math.floor((t / 2147483648) * (i + 1));
      const g = l[i]; l[i] = l[j]; l[j] = g;
    }
    return l;
  }
  DR.plan = function (bolum, sinav) {
    if (sinav || bolum < A.baslar) return null;
    const i = bolum - A.baslar;
    if (i < A.sira.length) return A.sira[i];
    const n = i - A.sira.length, k = Math.floor(n / 5), j = n % 5;
    return j === 4 ? 'patron' : karisik(k)[j];   // aralarda patron olduğu için grup sınırında da tekrar olmaz
  };
  /* Patron kaçıncı kez geliyor? (her gelişinde biraz daha dayanıklı) */
  DR.kacinci = function (bolum) {
    const ad = DR.plan(bolum); let n = 0;
    for (let b = A.baslar; b <= bolum; b++) if (DR.plan(b) === ad) n++;
    return Math.max(1, n);
  };

  /* Bölüm kurulurken: önceki dertten bir şey kalmasın, bu bölümünki sıraya girsin */
  DR.hazirla = function (bolum, sinav, dalgaSayisi) {
    DR.bitir('iptal');
    DR.ozet = null; DR.bekleyen = null;
    const ad = DR.plan(bolum, sinav);
    if (!ad || !DR.tanimlar[ad]) return null;
    DR.bekleyen = { ad, dalga: ad === 'patron' ? dalgaSayisi : Math.min(A.dalga, dalgaSayisi), an: A.an };
    return ad;
  };

  DR.basla = function (ad, secenek) {
    const t = DR.tanimlar[ad];
    if (!t) return null;
    DR.bitir('iptal');
    DR.bekleyen = null;
    const ay = A[ad] || {};
    const d = DR.aktif = { ad, tanim: t, ayar: ay, metin: MT[ad], t: 0, tanit: A.tanitim, basladi: false, sure: ay.sure || 18, veri: {}, kacinci: (secenek && secenek.kacinci) || 1, galeri: !!(secenek && secenek.galeri) };
    DR.sayac[ad] = (DR.sayac[ad] || 0) + 1;
    document.body.classList.add('dert-var');
    document.body.dataset.dert = ad;
    $('dertSerit').hidden = false;
    $('dertAd').textContent = d.metin.baslik;
    if (d.tanit > 0) { tanitimda(true); seritYaz(d); afisPayi(); } else sahneyeCik(d);
    if (O.Ses) O.Ses.dertBasla(ad);
    O.Efekt.sars(0.18);
    O.Efekt.titre([30, 40, 30]);
    return d;
  };
  /* Tanıtım bitti: dert asıl şimdi sahneye çıkar */
  function sahneyeCik(d) {
    const M = O.Masaustu;
    d.basladi = true;
    if (d.tanim.basla) d.tanim.basla(d);
    tanitimda(false);
    seritYaz(d);
  }
  /* Tanıtım sürerken dert henüz sahnede değildir: çizilmez, dokunuşa ve atışa karışmaz */
  const sahnede = () => { const d = DR.aktif; return d && !(d.tanit > 0) ? d : null; };

  /* Şerit önce büyük açılıp derdi anlatır, sonra küçülüp görevi ve kalan süreyi gösterir (ayrı bir kart çıkmaz) */
  function tanitimda(evet) {
    $('dertSerit').classList.toggle('buyuk', evet);
    document.body.classList.toggle('dert-tanit', evet);
  }

  /* Afişler büyük şeridin hemen altından başlasın (şeridin boyu yazıya ve ekrana göre değişir) */
  function afisPayi() {
    const s = $('dertSerit');
    document.body.style.setProperty('--dert-alt', (s.offsetTop + s.offsetHeight) + 'px');
  }

  let sonYazi = '';
  function seritYaz(d) {
    const t = d.tanim, tanit = d.tanit > 0, yazi = tanit ? d.metin.alt : t.serit ? t.serit(d) : d.metin.gorev;
    if (yazi !== sonYazi) { sonYazi = yazi; $('dertGorev').textContent = yazi; }
    const oran = tanit ? 1 : t.ilerleme ? t.ilerleme(d) : 1 - d.t / d.sure;
    $('dertBar').style.transform = 'scaleX(' + Y.sinirla(oran, 0, 1).toFixed(3) + ')';
    $('dertSerit').classList.toggle('az-kaldi', d.sure - d.t < 4);
  }

  const miniAcik = () => !!(O.MiniOyun && O.MiniOyun.aktif);

  /* KS.guncelle çağırır. dalga/dalgaT ile sıradaki derdin zamanı gelmiş mi diye bakar. */
  DR.guncelle = function (sd, durum, dalga, dalgaT, mesgul) {
    const mini = miniAcik();
    document.body.classList.toggle('dert-dursun', mini && !!DR.aktif);
    const d = DR.aktif;
    if (!d) {
      const b = DR.bekleyen;
      if (b && durum === 'dalga' && dalga === b.dalga && dalgaT >= b.an && !mini && !mesgul) DR.basla(b.ad, { kacinci: DR.kacinci(O.Kaos.bolum) });
      return;
    }
    if (mini || mesgul) return;   // mini oyun oynanırken ya da "Geri yükle?" sorusu açıkken dert bekler
    if (d.tanit > 0) {                          // önce okusun: tanıtım bitmeden dert de süresi de ilerlemez
      d.tanit -= sd;
      if (d.tanit <= 0) sahneyeCik(d);
      return;
    }
    d.t += sd;
    if (d.tanim.guncelle) d.tanim.guncelle(d, sd);
    if (DR.aktif !== d) return;                 // dert kendini bitirdi
    if (d.t >= d.sure) { DR.bitir(d.tanim.sureBitti ? d.tanim.sureBitti(d) : 'sure'); return; }
    seritYaz(d);
  };

  /* sonuc: 'basari' (ödül) | 'sure' (yetişemedi, küçük ve komik) | 'iptal' (yalnızca temizlik) */
  DR.bitir = function (sonuc) {
    const d = DR.aktif;
    if (!d) return;
    DR.aktif = null;
    if (d.basladi !== false) {                  // tanıtım sırasında bittiyse toplanacak bir şey yok
      if (d.tanim.bitir) d.tanim.bitir(d, sonuc);
      if (d.tanim.temizle) d.tanim.temizle(d);
    }
    document.body.classList.remove('dert-var', 'dert-dursun');
    tanitimda(false);
    delete document.body.dataset.dert;
    $('dertSerit').hidden = true; sonYazi = '';
    $('dertKatman').textContent = '';
    if (sonuc === 'iptal') return;
    const M = O.Masaustu, E = O.Efekt, KS = O.Kaos, iyi = sonuc === 'basari';
    DR.ozet = { ad: d.ad, basari: iyi };
    const deneme = KS.durum === 'egitim';   // eğitimde yalnızca gösterilir, puan ve güç yok
    const puan = iyi && !deneme ? (d.ayar.puan || A.puan) : 0;
    if (iyi) {
      if (!deneme) KS.puanEkle(puan);
      E.konfeti(M.W / 2, M.H * 0.5, 60);
      E.titre([20, 30, 60]);
      if (!deneme) KS.gucVer(null, { x: M.W / 2, y: M.H * 0.5 });
    }
    E.yazi(iyi ? d.metin.basari : d.metin.kacti, M.W / 2, M.H * 0.36, {
      boyut: 30 * Math.min(1.15, M.olcek), renk: iyi ? '#8ff0c9' : '#ffd9a0', sure: 2.2, vy: -12, egim: 0,
      alt: iyi ? (deneme ? O.METIN.egitim.denemeSonuc : '+' + puan) : d.metin.kactiAlt || '', altRenk: '#ffffff',
    });
    if (O.Ses) { if (iyi) O.Ses.dertBitti(); else O.Ses.dertKacti(); }
  };

  /* ---------- Bağlantılar (KS ve çekirdek çağırır) ---------- */
  DR.olay = function (ad, a, b, c) { const d = sahnede(); if (d && d.tanim.olay) d.tanim.olay(d, ad, a, b, c); };
  DR.dokun = function (x, y) { const d = sahnede(); return !!(d && !miniAcik() && d.tanim.dokun && d.tanim.dokun(d, x, y)); };
  DR.gelis = function () { const d = sahnede(); return d && d.tanim.gelis !== undefined ? d.tanim.gelis : 1; };
  DR.cizAlt = function (c) { const d = sahnede(); if (d && d.tanim.cizAlt) { c.save(); d.tanim.cizAlt(d, c); c.restore(); } };
  DR.cizUst = function (c, W, H) { const d = sahnede(); if (d && !miniAcik() && d.tanim.cizUst) { c.save(); d.tanim.cizUst(d, c, W, H); c.restore(); } };
})();
