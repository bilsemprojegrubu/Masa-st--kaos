/* =====================================================================
   Masaüstü Kaosu – PENCERE DAVRANIŞI
   Başlık çubuğundaki düğmeler (simge durumuna küçült, ekranı kapla, kapat)
   ve pencereyi başlığından tutup taşıma. Bir pencere ilk kez açılırken kurulur.
   Çarpı yeni bir kapatma yolu değildir: o ekranın kendi düğmesine ya da Esc'e basar.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const PN = O.Pencere = { kucuk: {} };   // kucuk: görev çubuğuna küçültülmüş ekranlar { ad: true }

  // Uygulama pencereleri küçülür ve büyür; soru, bilgi ve sonuç pencerelerinde yalnızca çarpı vardır
  const UYGULAMA = ['ayarlar', 'magaza', 'kalici', 'basarimlar', 'nasil', 'gizlilik', 'kayit', 'serbest', 'dosya'];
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
    const ad = ek.id.slice(6), T = O.METIN;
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
      const buyut = dugme('buyut', 'buyut', T.buyut, () => buyutKucult(pen, buyut));
      bas.insertBefore(dugme('kucult', 'kucult', T.kucult, () => PN.kucult(ad)), x);
      bas.insertBefore(buyut, x);
      bas.addEventListener('dblclick', (e) => { if (!e.target.closest('button, input')) buyutKucult(pen, buyut); });
    }
    tasinir(bas, pen);
  }

  function buyutKucult(pen, b) {
    const buyuk = pen.classList.toggle('buyuk'), T = O.METIN;
    yerine(pen);
    b.textContent = ''; b.appendChild(O.Ikon.yap(buyuk ? 'eskiboy' : 'buyut'));
    b.title = buyuk ? T.eskiBoy : T.buyut; b.setAttribute('aria-label', b.title);
  }

  /* Taşınan pencereyi ortadaki yerine geri koy */
  function yerine(pen) { pen._dx = pen._dy = 0; pen.style.translate = ''; }

  /* Fareyle başlıktan tut, sürükle. Başlık ekrandan tümüyle çıkamaz. */
  function tasinir(bas, pen) {
    let p = null;
    bas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.pointerType === 'touch' || pen.classList.contains('buyuk') || e.target.closest('button, input')) return;
      const r = pen.getBoundingClientRect();
      p = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: pen._dx || 0, dy: pen._dy || 0, r, k: r.width / pen.offsetWidth || 1 };
      try { bas.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    });
    bas.addEventListener('pointermove', (e) => {
      if (!p || e.pointerId !== p.id) return;
      const pay = 110, alt = window.innerHeight - O.Cekirdek.gcYuk() - 34;
      const dx = O.Y.sinirla(e.clientX - p.x, pay - p.r.right, window.innerWidth - pay - p.r.left);
      const dy = O.Y.sinirla(e.clientY - p.y, -p.r.top, Math.max(0, alt - p.r.top));
      pen._dx = p.dx + dx / p.k; pen._dy = p.dy + dy / p.k;
      pen.style.translate = pen._dx.toFixed(1) + 'px ' + pen._dy.toFixed(1) + 'px';
    });
    const birak = (e) => { if (p && e.pointerId === p.id) p = null; };
    bas.addEventListener('pointerup', birak);
    bas.addEventListener('pointercancel', birak);
    window.addEventListener('resize', () => { p = null; yerine(pen); });
  }

  /* Ekran açılıyor (arayuz.js her ekranda çağırır) */
  PN.acildi = function (ek) {
    if (!O.Ikon || !O.Cekirdek || O.Cekirdek.galeri) return;   // galeride pencereleri galeri kapatır
    kur(ek);
    if (O.Panel) O.Panel.kapat();
    const ad = ek.id.slice(6);
    delete PN.kucuk[ad];
    if (O.Cekirdek.durum === 'menu' && UYGULAMA.indexOf(ad) >= 0) O.Arayuz.afislerTemizle();   // bildirim pencerenin tuşlarını örtmesin; zilin altında duruyor
    // mağaza bölüm arasında açıldıysa küçültülemez: arkada masaüstü değil, bekleyen bölüm var
    ek.classList.toggle('kucultmez', ad === 'magaza' && !!O.Magaza && O.Magaza.donus !== 'menu');
  };

  /* Simge durumuna küçült: pencere kapanır, görev çubuğunda noktası kalır. Oyunun ortasında çarpı ile aynıdır. */
  PN.kucult = function (ad) {
    const U = O.Arayuz;
    if (O.Cekirdek.durum !== 'menu') { const x = document.querySelector('#ekran-' + ad + ' .pb-kapat'); if (x) x.click(); return; }
    if (ad === 'magaza') O.Magaza.kapat();
    else if (ad === 'dosya') O.DosyaPenceresi.kapat();
    else U.ekranGizle(ad);
    PN.kucuk[ad] = true;
    if (O.Baslat) O.Baslat.guncelle();
  };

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
