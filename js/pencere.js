/* =====================================================================
   Masaüstü Kaosu – PENCERE DAVRANIŞI
   Başlık çubuğundaki düğmeler (simge durumuna küçült, ekranı kapla, kapat)
   ve pencereyi başlığından tutup taşıma. Bir pencere ilk kez açılırken kurulur.
   Çarpı yeni bir kapatma yolu değildir: o ekranın kendi düğmesine ya da Esc'e basar.
   Açılma, kapanma ve görev çubuğuna inme hareketi de burada. Taşıma, yaslama ve
   boyutlandırma js/yerlesim.js'tedir.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const PN = O.Pencere = { kucuk: {} };   // kucuk: görev çubuğuna küçültülmüş ekranlar { ad: true }

  // Uygulama pencereleri küçülür ve büyür; soru, bilgi ve sonuç pencerelerinde yalnızca çarpı vardır
  const UYGULAMA = ['ayarlar', 'magaza', 'kalici', 'basarimlar', 'nasil', 'gizlilik', 'kayit', 'serbest', 'dosya', 'bolumler'];
  // Bu ekranlar başka bir uygulamanın parçasıdır: görev çubuğunda onun düğmesine inerler (ötekiler kendi adıyla)
  const DUGMESI = { bolumler: 'kaos', kalici: 'magaza', zincir: 'magaza', kayit: 'ayarlar', paylas: 'basarimlar' };
  PN.uygulamasi = (ad) => DUGMESI[ad] || ad;
  // Esc ile kapanmayan pencerelerde çarpı bu düğmeye basar
  const KAPATAN = { bitis: 'bitisMenu', bolumsonu: 'bsMenu', bolumkaybi: 'bkMenu', firtinason: 'fsMenu', gelpanel: 'gelPanelKapat', gelsifre: 'gelSifreKapat', kalici: 'kaliciGeri' };

  function dugme(ad, ikon, baslik, tikla) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pb-tus pb-' + ad;
    b.title = baslik; b.setAttribute('aria-label', baslik);
    b.appendChild(O.Ikon.yap(ikon));
    b.addEventListener('click', tikla);
    return b;
  }

  function kur(ek) {
    const bas = ek.querySelector('.pencere-baslik'), pen = bas && bas.parentElement;
    if (!bas || bas._kuruldu) return;
    bas._kuruldu = true;
    const ad = ek.id.slice(6), T = O.METIN, YL = O.Yerlesim;
    let x = bas.querySelector('.pb-kapat');
    if (!x) {
      x = dugme('kapat', 'carpi', T.kapat, () => {
        const t = KAPATAN[ad] && document.getElementById(KAPATAN[ad]);
        if (t) t.click(); else window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      });
      bas.appendChild(x);
    }
    if (!ek.querySelector('[data-odak]')) x.setAttribute('data-odak', '');   // ilk odak küçült düğmesine gitmesin
    if (UYGULAMA.indexOf(ad) >= 0) {
      const buyut = dugme('buyut', 'buyut', T.buyut, () => { if (YL) YL.buyut(pen); });
      bas.insertBefore(dugme('kucult', 'kucult', T.kucult, () => PN.kucult(ad)), x);
      bas.insertBefore(buyut, x);
    }
    if (YL) YL.bagla(ek, bas, pen, UYGULAMA.indexOf(ad) >= 0);
  }

  /* Ekran açılıyor (arayuz.js her ekranda çağırır) */
  PN.acildi = function (ek) {
    ek._yeni = !ek.classList.contains('acik');                 // zaten açıksa yeniden açılma hareketi yapılmaz
    ek._asagidan = Object.keys(PN.kucuk).some((e) => PN.uygulamasi(e) === PN.uygulamasi(ek.id.slice(6)));   // görev çubuğunda bekliyordu: oradan çıkacak
    if (!O.Ikon || !O.Cekirdek || O.Cekirdek.galeri) return;   // galeride pencereleri galeri kapatır
    kur(ek);
    if (O.Panel) O.Panel.kapat();
    const ad = ek.id.slice(6);
    PN.unut(PN.uygulamasi(ad));
    if (O.Cekirdek.durum === 'menu' && UYGULAMA.indexOf(ad) >= 0) O.Arayuz.afislerTemizle();   // bildirim pencerenin tuşlarını örtmesin; zilin altında duruyor
    // mağaza bölüm arasında açıldıysa küçültülemez: arkada masaüstü değil, bekleyen bölüm var
    ek.classList.toggle('kucultmez', ad === 'magaza' && !!O.Magaza && O.Magaza.donus !== 'menu');
    if (O.Yerlesim && ek._yeni) O.Yerlesim.acildi(ek);
  };

  /* Bir uygulamanın görev çubuğunda bekleyen pencerelerini unut */
  PN.unut = function (uyg) {
    let vardi = false;
    for (const e of Object.keys(PN.kucuk)) if (PN.uygulamasi(e) === uyg) { delete PN.kucuk[e]; vardi = true; }
    if (uyg === 'dosya') PN._dosya = null;
    return vardi;
  };

  /* Simge durumuna küçült: pencere kapanır, görev çubuğunda noktası kalır. Oyunun ortasında çarpı ile aynıdır. */
  PN.kucult = function (ad) {
    const U = O.Arayuz, ek = document.getElementById('ekran-' + ad);
    if (O.Cekirdek.durum !== 'menu') { const x = document.querySelector('#ekran-' + ad + ' .pb-kapat'); if (x) x.click(); return; }
    let dosya = null;
    if (ad === 'magaza') O.Magaza.kapat();
    else if (ad === 'dosya') { const s = O.DosyaPenceresi._simdiki; dosya = s && { ad: s.ad, tip: s.tip, durum: O.DosyaPenceresi.sakla() }; O.DosyaPenceresi.kapat(); }
    else U.ekranGizle(ad);
    PN.kucuk[ad] = true; PN._dosya = dosya || PN._dosya;
    if (O.Baslat) O.Baslat.guncelle();       // önce düğme yerini alsın, pencere ona doğru insin
    if (ek) hareket(ek, 'in');
  };

  /* Görev çubuğundan geri aç. Dosya penceresinin menüde düğmesi yoktur; en son açık olan dosya yeniden açılır. */
  /* Başka bir şey açılıyor: açık uygulama kapanmaz, görev çubuğuna iner */
  PN.yerAc = function () {
    const ad = O.Arayuz.acikEkran;
    if (ad && O.Cekirdek.durum === 'menu' && UYGULAMA.indexOf(ad) >= 0) PN.kucult(ad);
  };
  PN.geriAc = function (uyg) {
    if (uyg !== 'dosya' || !PN.kucuk.dosya || !PN._dosya) return false;
    const s = PN._dosya;
    O.DosyaPenceresi.ac(s.ad, s.tip, null, s.durum);
    return true;
  };

  /* ---------- Açılma, kapanma ve görev çubuğuna inme hareketi ----------
     Mantık beklemez: 'acik' sınıfı, odak ve ekran durumu hemen değişir. Burada yalnızca
     görüntü oynar; kapanan pencere 'kapaniyor' sınıfıyla kısa süre görünür kalır,
     tıklanamaz ve odak alamaz. Yeni bir açma ya da kapama eskisini her zaman siler. */
  function hareketSil(ek) {
    clearTimeout(ek._hareketT);
    const h = ek._hareket; ek._hareket = null;
    if (h) { h.onfinish = null; h.cancel(); }
    if (ek.classList.contains('kapaniyor')) { ek.classList.remove('kapaniyor'); ek.inert = false; }
  }
  /* Görev çubuğundaki düğmenin ortasına götüren dönüşüm */
  function dugmeyeDogru(ek, pen) {
    const b = document.querySelector('#gorevCubugu .gc-app[data-uyg="' + PN.uygulamasi(ek.id.slice(6)) + '"]');
    const r = pen.getBoundingClientRect(), q = b && b.getBoundingClientRect(), k = parseFloat(getComputedStyle(pen).zoom) || 1;
    if (!r.width) return 'none';
    const x = q && q.width ? q.left + q.width / 2 : window.innerWidth / 2, y = q && q.width ? q.top + q.height / 2 : window.innerHeight;
    return 'translate(' + ((x - r.left - r.width / 2) / k).toFixed(1) + 'px, ' + ((y - r.top - r.height / 2) / k).toFixed(1) + 'px) scale(' + O.AYARLAR.yerlesim.inisBoyu + ')';
  }
  function hareket(ek, tur) {
    const pen = ek.querySelector('.pencere'), HR = O.AYARLAR.yerlesim;
    // yarıda kesilen hareket kaldığı yerden sürsün: pencere zıplamaz
    const c = pen && ek._hareket && getComputedStyle(pen), simdi = c ? { transform: c.transform, opacity: c.opacity } : null;
    hareketSil(ek);
    if (!pen || !pen.animate || !ek.classList.contains('pencereli') || (O.Efekt && O.Efekt.azaltilmis())) return;
    const kapanis = tur !== 'ac' && tur !== 'cik', dur = { transform: 'none', opacity: 1 };
    let kare, sure, egri;
    if (kapanis) { ek.classList.add('kapaniyor'); ek.inert = true; }
    if (tur === 'ac') { kare = [simdi || { transform: 'scale(' + HR.acilisBoyu + ')', opacity: 0 }, { opacity: 1, offset: 0.45 }, dur]; sure = HR.acilisMs; egri = 'cubic-bezier(0.1, 0.9, 0.2, 1)'; }
    else if (tur === 'kapa') { kare = [simdi || dur, { transform: 'scale(' + HR.kapanisBoyu + ')', opacity: 0 }]; sure = HR.kapanisMs; egri = 'cubic-bezier(0.3, 0, 0.8, 0.6)'; }
    else {
      const uzak = { transform: dugmeyeDogru(ek, pen), opacity: 0 };
      if (tur === 'in') { kare = [simdi && +simdi.opacity > 0.5 ? simdi : dur, { opacity: 1, offset: 0.55 }, uzak]; sure = HR.inisMs; egri = 'cubic-bezier(0.5, 0, 0.75, 0.4)'; }
      else { kare = [uzak, { opacity: 1, offset: 0.4 }, dur]; sure = HR.cikisMs; egri = 'cubic-bezier(0.1, 0.8, 0.2, 1)'; }
    }
    const h = ek._hareket = pen.animate(kare, { duration: sure, easing: egri, fill: 'both' });
    h.onfinish = () => { if (ek._hareket === h) hareketSil(ek); };
    ek._hareketT = setTimeout(() => { if (ek._hareket === h) hareketSil(ek); }, sure + 120);   // sekme arkadayken bitiş haberi gelmeyebilir
  }
  /* arayuz.js: ekran görünür oldu / gizlendi */
  PN.goster = (ek) => { if (ek._yeni) hareket(ek, ek._asagidan ? 'cik' : 'ac'); ek._yeni = false; };
  PN.gizle = (ek) => { if (O.Yerlesim) O.Yerlesim.kapandi(ek); hareket(ek, 'kapa'); };

  /* ---------- Tab tuşu açık pencerenin içinde döner, arkadaki düğmelere kaçmaz ---------- */
  const ODAKLANAN = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
  const gorunur = (el) => { const q = el.getBoundingClientRect(); return q.width > 0 && q.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  /* En öndeki pencere: ortasındaki noktada gerçekten kendisi görünen */
  PN.ondeki = function () {
    const l = [...document.querySelectorAll('.ekran.acik:not(#ekran-menu) .pencere, [aria-modal="true"]')].filter(gorunur);
    const onde = l.filter((el) => {
      const q = el.getBoundingClientRect();
      const e = document.elementFromPoint((Math.max(0, q.left) + Math.min(innerWidth, q.right)) / 2, (Math.max(0, q.top) + Math.min(innerHeight, q.bottom)) / 2);
      return e && el.contains(e);
    });
    return onde[onde.length - 1] || l[l.length - 1] || null;
  };
  PN.sekme = function (e) {
    if (e.key !== 'Tab' || e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented) return;
    if (O.Firtina && O.Firtina.durum === 'kart') return;   // kart seçiminin kendi düzeni var
    const pen = PN.ondeki();
    if (!pen) return;
    // radyo grubunda Tab yalnızca seçili olana uğrar; listenin ucunu bulurken bunu hesaba kat
    const l = [...pen.querySelectorAll(ODAKLANAN)].filter((el) => !el.disabled && el.tabIndex >= 0 && gorunur(el) && !(el.type === 'radio' && !el.checked && pen.querySelector('input[type="radio"][name="' + el.name + '"]:checked')));
    const an = document.activeElement;
    if (!l.length) { e.preventDefault(); return; }
    const ilk = l[0], son = l[l.length - 1];
    if (!pen.contains(an) || (e.shiftKey ? an === ilk || an === pen : an === son)) { e.preventDefault(); (e.shiftKey ? son : ilk).focus(); }
  };
  window.addEventListener('keydown', PN.sekme, true);
})();
