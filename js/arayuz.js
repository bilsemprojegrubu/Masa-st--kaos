/* =====================================================================
   Masaüstü Kaosu – ARAYÜZ (ekranlar, pencereler, sayaçlar, afişler)
   Bütün yazılar metinler.js'den gelir ve ekrana DÜZ METİN olarak
   yazılır (kod olarak çalışmaz).
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;
  const M = O.METIN;

  const U = O.Arayuz = {
    acikEkran: null,
    yuvarlayicilar: [],
  };

  U.$ = (id) => document.getElementById(id);

  /* data-metin="anahtar" olan her öğeye metinler.js'deki yazıyı koy */
  const coz = (k) => k.split('.').reduce((o, a) => (o ? o[a] : undefined), M);   // "magaza.sinirsiz.rozet" gibi iç içe anahtarlar da çalışır
  U.metinleriYerlestir = function (kok) {
    (kok || document).querySelectorAll('[data-metin]').forEach((el) => {
      const v = coz(el.getAttribute('data-metin'));
      if (typeof v === 'string') el.textContent = v;
    });
    (kok || document).querySelectorAll('[data-baslik]').forEach((el) => {
      const k = el.getAttribute('data-baslik');
      const v = coz(k);
      if (typeof v === 'string') { el.title = v; el.setAttribute('aria-label', v); }
    });
    // görünmeyen ad: yalnızca ekran okuyucu için
    (kok || document).querySelectorAll('[data-etiket]').forEach((el) => { const v = coz(el.getAttribute('data-etiket')); if (typeof v === 'string') el.setAttribute('aria-label', v); });
    // açma-kapama anahtarlarının yanındaki "Açık / Kapalı" yazısı (CSS bu özniteliklerden okur)
    (kok || document).querySelectorAll('.anahtar').forEach((el) => { el.setAttribute('data-acik', M.acik); el.setAttribute('data-kapali', M.kapali); });
  };

  /* Tuşlara üzerine gelme / tıklama sesleri */
  U.tusSesleri = function () {
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest && e.target.closest('button, .tus, .secenek');
      if (t && !t.disabled && t !== U._sonUzeri) { U._sonUzeri = t; O.Ses && O.Ses.arayuzUzeri(); }
    });
    document.addEventListener('pointerout', (e) => {
      const t = e.target.closest && e.target.closest('button, .tus, .secenek');
      if (t && t === U._sonUzeri && !t.contains(e.relatedTarget)) U._sonUzeri = null;
    });
    document.addEventListener('pointerdown', (e) => {
      if (O.Ses) O.Ses.baslat();
      const t = e.target.closest && e.target.closest('button, .tus, .secenek');
      if (t && !t.disabled && !t.hasAttribute('data-sessiz')) O.Ses && O.Ses.arayuzTik();
    }, true);
  };

  /* Ekran göster (diğerlerini kapat) */
  U.ekranGoster = function (ad, o) {
    o = o || {};
    document.querySelectorAll('.ekran.acik').forEach((el) => {
      if (el.id !== 'ekran-' + ad) { el.classList.remove('acik'); el.setAttribute('aria-hidden', 'true'); if (O.Pencere) O.Pencere.gizle(el); }
    });
    U.acikEkran = ad;
    if (!ad) { pencereSinifi(); if (O.Baslat) O.Baslat.guncelle(); return; }
    const el = U.$('ekran-' + ad);
    if (!el) return;
    // Klavyeyle açıldıysa, pencere kapanınca odak açan düğmeye geri dönsün
    const an = document.activeElement;
    if (!U._acan && an && an !== document.body && !el.contains(an) && an.matches && an.matches(':focus-visible')) U._acan = an;
    if (O.Pencere) O.Pencere.acildi(el);      // başlık çubuğu düğmeleri
    el.classList.add('acik');
    el.setAttribute('aria-hidden', 'false');
    pencereSinifi();
    if (O.Baslat) O.Baslat.guncelle();        // görev çubuğunda açık uygulama
    if (O.Pencere) O.Pencere.goster(el);      // açılma hareketi (yalnızca görüntü)
    if (el.classList.contains('pencereli') && !o.sessiz && O.Ses) O.Ses.pencereAc();
    // ilk tuşa odaklan (klavyeyle de kullanılabilsin)
    const ilk = el.querySelector('[data-odak]') || el.querySelector('button');
    if (ilk && !o.odaksiz) setTimeout(() => { try { ilk.focus({ preventScroll: true }); } catch (e) { /* */ } }, 60);
  };

  U.ekranGizle = function (ad, o) {
    const el = U.$('ekran-' + ad);
    if (el && el.classList.contains('acik')) {
      el.classList.remove('acik');
      el.setAttribute('aria-hidden', 'true');
      if (O.Pencere) O.Pencere.gizle(el);
      if (el.classList.contains('pencereli') && !(o && o.sessiz) && O.Ses) O.Ses.pencereKapat();
    }
    if (U.acikEkran === ad) {
      U.acikEkran = null;
      const an = U._acan; U._acan = null;
      if (an && document.contains(an) && an.offsetParent !== null) setTimeout(() => { try { an.focus({ preventScroll: true }); } catch (e) { /* */ } }, 30);
    }
    pencereSinifi();
    if (O.Baslat) O.Baslat.guncelle();
  };

  /* Pencere açıkken bildirimler sağ kenara çekilir, pencerenin başlığını örtmez (css: body.pencerede) */
  function pencereSinifi() { document.body.classList.toggle('pencerede', !!document.querySelector('.ekran.pencereli.acik, .bitis-ekran.acik')); }

  /* Sayı yuvarlayıcı: değer değişince sayılar dönerek artar, büyük artışta "pop" */
  U.yuvarlayici = function (el, baslangic) {
    const r = { el, deger: baslangic || 0, hedef: baslangic || 0, gosterilen: null, bicim: Y.sayi, hiz: 12, sesli: false };
    r.ayarla = function (h, anlik) {
      const fark = h - r.hedef;
      r.hedef = h;
      if (anlik) r.deger = h;
      if (!anlik && Math.abs(fark) >= 1) U.pop(r.el, Math.abs(fark) >= 10 ? 'pop-buyuk' : 'pop');
    };
    U.yuvarlayicilar.push(r);
    r.yaz = () => { const m = r.bicim(r.deger); if (m !== r.gosterilen) { r.el.textContent = m; r.gosterilen = m; } };
    r.yaz();
    return r;
  };

  U.guncelle = function (dt) {
    for (const r of U.yuvarlayicilar) {
      if (r.deger === r.hedef) { r.yaz(); continue; }
      const fark = r.hedef - r.deger;
      const adim = fark * Math.min(1, dt * r.hiz);
      r.deger += Math.abs(adim) < 0.5 ? Math.sign(fark) * Math.min(Math.abs(fark), Math.max(0.5, Math.abs(fark) * dt * 30)) : adim;
      if (Math.abs(r.hedef - r.deger) < 0.5) r.deger = r.hedef;
      const once = r.gosterilen;
      r.yaz();
      if (r.sesli && once !== r.gosterilen && O.Ses) O.Ses.sayacTik();
    }
  };

  /* Bir öğeyi kısa süre büyütüp küçült */
  U.pop = function (el, sinif) {
    if (!el) return;
    sinif = sinif || 'pop';
    el.classList.remove('pop', 'pop-buyuk');
    void el.offsetWidth; // animasyonu yeniden başlat
    el.classList.add(sinif);
  };

  /* Bütün afişleri kaldır (menüye dönerken / bölüm yeniden başlarken) */
  const AFIS_ENAZ = 1200;             // sırada başka kart varken bir kartın en az görüneceği süre (ms)
  const afisSira = [];                // oyunda bekleyen kartlar
  let afisAcik = null, afisZaman = 0;
  U.afislerTemizle = function () {
    const kap = U.$('afisler');
    afisSira.length = 0; clearTimeout(afisZaman); afisAcik = null;
    if (kap) kap.textContent = '';
  };

  /* Bildirim kartı: oyunda üstte ortada, menüde sağ altta kayarak gelir (oyunu durdurmaz). o.ikon: ikonlar.js'deki ad */
  const AFIS_IKON = { donum: 'klasor', sinirsiz: 'basarim', alindi: 'magaza', tamam: 'tamam', yeni: 'bilgi', guc: 'tamam', son: 'hata', dalga: 'kaos', bolum: 'kaos', gorev: 'tamam', rekor: 'basarim', cilgin: 'firtina', firtina: 'firtina', 'dunyada-ilk': 'basarim', 'basarim-ipucu': 'basarim' };
  U.afis = function (baslik, alt, o) {
    o = o || {};
    const kap = U.$('afisler');
    if (!kap) return;
    // Oyunda aynı anda tek kart durur: yenisi sıraya girer, eldeki kart okunacak kadar kalıp yerini ona bırakır
    const oyunda = !!(O.Cekirdek && O.Cekirdek.durum === 'oyun');
    if (oyunda && afisAcik && afisAcik.el.isConnected) {
      afisSira.push({ baslik, alt, o, an: Date.now() });
      if (afisSira.length > 3) afisSira.shift();
      afisKapat(Math.max(0, AFIS_ENAZ - (Date.now() - afisAcik.an)));
      return;
    }
    const el = document.createElement('div');
    el.className = 'afis ' + (o.sinif || '');
    const tur = Object.keys(AFIS_IKON).find((k) => (' ' + (o.sinif || '') + ' ').indexOf(' afis-' + k + ' ') >= 0);
    const ikon = O.Ikon && O.Ikon.var(o.ikon || AFIS_IKON[tur]) ? o.ikon || AFIS_IKON[tur] : 'bilgi';
    if (O.Ikon && O.Panel && O.Cekirdek && O.Cekirdek.durum === 'menu') {   // menüde: üstünde uygulama adı ve çarpı olan bildirim; panele de düşer
      const ust = document.createElement('div'), ad = document.createElement('span'), x = document.createElement('button');
      ust.className = 'afis-ust'; ad.textContent = M.oyunAdi;
      x.className = 'afis-kapat'; x.title = M.kapat; x.setAttribute('aria-label', M.kapat); x.appendChild(O.Ikon.yap('carpi'));
      x.addEventListener('click', () => { el.classList.remove('gel'); el.classList.add('git'); setTimeout(() => el.remove(), 250); });
      ust.append(O.Ikon.yap('kaos'), ad, x); el.appendChild(ust);
      O.Panel.bildirim({ ikon, baslik, alt: alt || '' });
    } else if (O.Ikon && O.Kabuk && O.Cekirdek && O.Cekirdek.durum === 'oyun') {   // oyunda: yalnızca küçük uygulama adı (kabuk.css yerleştirir)
      const ust = document.createElement('div'), uyg = O.Kabuk.uygulama(), ad = document.createElement('span');
      ust.className = 'afis-ust'; ad.textContent = uyg.ad;
      ust.append(O.Ikon.yap(uyg.ikon), ad); el.appendChild(ust);
    }
    if (O.Ikon) el.appendChild(O.Ikon.yap(ikon, 'afis-ikon'));
    const y = document.createElement('div'); y.className = 'afis-yazi'; el.appendChild(y);
    const b = document.createElement('div'); b.className = 'afis-baslik'; b.textContent = baslik;
    y.appendChild(b);
    if (alt) { const a = document.createElement('div'); a.className = 'afis-alt'; a.textContent = alt; y.appendChild(a); }
    kap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('gel'));
    if (oyunda) { afisAcik = { el, an: Date.now() }; afisKapat(o.sure || 2600); return; }
    setTimeout(() => { el.classList.remove('gel'); el.classList.add('git'); }, o.sure || 2600);
    setTimeout(() => el.remove(), (o.sure || 2600) + 700);
  };

  /* Açık kartı "ms" sonra kapatır, sırada bekleyen varsa onu gösterir (çok beklemiş haber bayattır, gösterilmez) */
  function afisKapat(ms) {
    const a = afisAcik;
    clearTimeout(afisZaman);
    afisZaman = setTimeout(() => {
      a.el.classList.remove('gel'); a.el.classList.add('git');
      afisZaman = setTimeout(() => {
        a.el.remove(); afisAcik = null;
        let s = afisSira.shift();
        while (s && Date.now() - s.an > 6000) s = afisSira.shift();
        if (s) U.afis(s.baslik, s.alt, s.o);
      }, 260);
    }, ms);
  }

  /* Büyük yazı: menü yazıları CSS ile, simge etiketleri çizimle büyür */
  U.buyukYaziUygula = function () {
    const ac = O.Kayit.veri.ayarlar.buyukYazi === true;
    if (O.Gorunum) O.Gorunum.uygula(O.Kayit.veri.ayarlar.gorunum);   // açık / karanlık / sistem
    document.body.classList.toggle('buyuk-yazi', ac);
    // Sarsıntı kapalıysa ya da hareket azaltıldıysa pencere/ekran sallanmaları da durur (CSS tarafı)
    const ay = O.Kayit.veri.ayarlar;
    document.body.classList.toggle('sarsinti-yok', ay.sarsinti === false || ay.azaltilmisHareket === true);
    if (O.Simgeler && O.Simgeler.yaziCarpan !== undefined) {
      const yeni = ac ? 1.3 : 1;
      if (O.Simgeler.yaziCarpan !== yeni) {
        O.Simgeler.yaziCarpan = yeni;
        O.Simgeler.onbellek.clear(); O.Simgeler.surum++;
        if (O.Cekirdek && O.Cekirdek.tuval) O.Cekirdek.boyutla();   // görev çubuğu yükseldi: masaüstü alanı değişti
      }
    }
  };

  /* ---------- Ayarlar ekranı ---------- */
  U.ayarlarHazirla = function () {
    const a = () => O.Kayit.veri.ayarlar;
    const tumSes = U.$('ayarTumSes'), efekt = U.$('ayarEfektSes'), muzik = U.$('ayarMuzik'), muzikSes = U.$('ayarMuzikSes');
    const rahat = U.$('ayarRahatMod'), bUyuk = U.$('ayarBuyukYazi'), tt = U.$('ayarTiklaTikla'), ct = U.$('ayarCiftTik');
    const sars = U.$('ayarSarsinti'), titre = U.$('ayarTitresim'), az = U.$('ayarAzHareket'), tam = U.$('ayarTamEkran'), mola = U.$('ayarMola');
    const yaz = () => {
      const v = a();
      tumSes.checked = !v.sesKapali;
      efekt.value = String(Math.round(v.efektSes * 100));
      muzik.checked = v.muzikAcik !== false;
      muzikSes.value = String(Math.round(v.muzikSes * 100));
      sars.checked = !!v.sarsinti;
      titre.checked = v.titresim !== false;
      az.checked = !!v.azaltilmisHareket;
      tam.checked = v.tamEkran !== false;
      document.querySelectorAll('input[name="gorunum"]').forEach((r) => { r.checked = r.value === (v.gorunum || 'sistem'); });
      mola.checked = v.molaHatirlat !== false;
      bUyuk.checked = v.buyukYazi === true;
      rahat.checked = v.rahatMod === true;
      tt.checked = v.tiklaTikla === true;
      ct.checked = v.ciftTikAc !== false;
      [efekt, muzikSes].forEach((k) => {
        k.style.setProperty('--oran', k.value + '%');
        U.$(k.id + 'Deger').textContent = k.value;
      });
      efekt.parentElement.classList.toggle('soluk', v.sesKapali);
      muzikSes.parentElement.classList.toggle('soluk', v.sesKapali || v.muzikAcik === false);
      O.Cekirdek.sesTusuGuncelle && O.Cekirdek.sesTusuGuncelle();
    };
    const uygula = () => {
      O.Kayit.kaydet();
      if (O.Ses) { O.Ses.baslat(); O.Ses.ayarlariUygula(); }
      document.body.classList.toggle('az-hareket', !!a().azaltilmisHareket);
      U.buyukYaziUygula();
      yaz();
    };
    tumSes.addEventListener('change', () => { a().sesKapali = !tumSes.checked; uygula(); });
    efekt.addEventListener('input', () => { a().efektSes = Number(efekt.value) / 100; uygula(); if (O.Ses) O.Ses.secim(Number(efekt.value) / 3, 0); });
    muzik.addEventListener('change', () => { a().muzikAcik = muzik.checked; uygula(); });
    muzikSes.addEventListener('input', () => { a().muzikSes = Number(muzikSes.value) / 100; uygula(); });
    sars.addEventListener('change', () => {
      a().sarsinti = sars.checked; uygula();
      if (sars.checked) { O.Efekt.sars(0.45); }
    });
    // yalnızca titreşebilen dokunmatik cihazda görünür: başka yerde boş bir düğme olurdu
    titre.closest('label').hidden = !(O.Efekt.titreVar() && window.matchMedia('(pointer: coarse)').matches);
    titre.addEventListener('change', () => { a().titresim = titre.checked; uygula(); O.Efekt.titre(20); });
    az.addEventListener('change', () => { a().azaltilmisHareket = az.checked; uygula(); });
    document.querySelectorAll('input[name="gorunum"]').forEach((r) => r.addEventListener('change', () => { if (r.checked) { a().gorunum = r.value; uygula(); } }));
    bUyuk.addEventListener('change', () => { a().buyukYazi = bUyuk.checked; uygula(); });
    rahat.addEventListener('change', () => { a().rahatMod = rahat.checked; if (rahat.checked) O.Cekirdek.rahatKullanildi = true; uygula(); });
    tt.addEventListener('change', () => { a().tiklaTikla = tt.checked; uygula(); if (!tt.checked && O.Cekirdek.tiklaTiklaIptal) O.Cekirdek.tiklaTiklaIptal(); });
    ct.addEventListener('change', () => { a().ciftTikAc = ct.checked; uygula(); });
    mola.addEventListener('change', () => { a().molaHatirlat = mola.checked; uygula(); });
    tam.addEventListener('change', () => {
      a().tamEkran = tam.checked; uygula();
      if (O.Cekirdek.tamEkranAyarla) O.Cekirdek.tamEkranAyarla(tam.checked); // bu tıklama izin verir
    });
    const kapat = () => {
      U.ekranGizle('ayarlar');
      const geri = U._ayarlarDonus || 'menu';
      U.ekranGoster(geri, { sessiz: true, odaksiz: geri === 'menu' });
    };
    U.$('ayarlarGeri').addEventListener('click', kapat);
    U.$('ayarlarKapat').addEventListener('click', kapat);
    U.ayarlarKapat = kapat;
    U.ayarlarYaz = yaz;
    document.querySelectorAll('#ekran-ayarlar .ayar-yan [data-sayfa]').forEach((b) => b.addEventListener('click', () => U.ayarSayfa(b.dataset.sayfa)));
    U.ayarSayfa('goruntu');
    if (O.AyarPenceresi) O.AyarPenceresi.hazirla();
  };

  /* Ayarlar'ın bir bölümünü göster. Geniş ekranda solda liste, sağda tek bölüm; telefonda bölümler alt alta durur. */
  U.ayarSayfa = function (ad) {
    const dis = document.querySelector('#ekran-ayarlar .ayar-kap'), yan = document.querySelector('#ekran-ayarlar .ayar-yan');
    const kaydir = U.acikEkran === 'ayarlar' && dis && yan && getComputedStyle(yan.querySelector('[data-sayfa="ses"]')).display === 'none';   // telefonda bölümün tepesine kaydır
    document.querySelectorAll('#ekran-ayarlar [data-sayfa]').forEach((e) => {
      const s = e.dataset.sayfa === ad;
      e.classList.toggle('secili', s);
      if (e.tagName === 'BUTTON') { if (s) e.setAttribute('aria-current', 'page'); else e.removeAttribute('aria-current'); }
      else if (s && kaydir) dis.scrollTop += e.getBoundingClientRect().top - dis.getBoundingClientRect().top - 6;
    });
    const kap = document.querySelector('#ekran-ayarlar .ayar-sayfalar');
    if (kap) { kap.classList.toggle('hesap', ad === 'hesap'); kap.scrollTop = 0; }
  };

  U.ayarlarAc = function () {
    U._ayarlarDonus = U.acikEkran && U.acikEkran !== 'ayarlar' ? U.acikEkran : 'menu';
    U.ayarlarYaz();
    U.ekranGoster('ayarlar', { odaksiz: true });
    document.querySelectorAll('#ekran-ayarlar .ayar-kap, #ekran-ayarlar .ayar-sayfalar').forEach((e) => { e.scrollTop = 0; });
    // Odak en alttaki "Geri"ye değil soldaki seçili bölüme (telefonda ilk denetime) gitsin; yazı kutusuna değil, ki telefonda klavye açılmasın
    setTimeout(() => {
      const yan = document.querySelector('#ekran-ayarlar .ayar-yan [data-sayfa].secili');
      const ilk = yan && yan.offsetParent !== null ? yan : [...document.querySelectorAll('#ekran-ayarlar input:not([type="text"]):not([type="hidden"]), #ekran-ayarlar .ayar-sayfa button')].find((e) => e.offsetParent !== null && (e.type !== 'radio' || e.checked));
      try { if (ilk) ilk.focus({ preventScroll: true }); } catch (e) { /* */ }
    }, 60);
  };

  /* Küçük bilgi penceresi (oyunun kendi penceresi; tarayıcının alert'i değil) */
  U.bilgi = function (metin, tusMetni, sonra) {
    const el = U.$('ekran-bilgi');
    if (!el) return;
    U.$('bilgiMetin').textContent = metin;
    const tus = U.$('bilgiTamam');
    tus.textContent = tusMetni || M.tamam;
    const onceki = U.acikEkran;
    tus.onclick = () => {
      U.ekranGizle('bilgi');
      if (onceki && onceki !== 'bilgi') U.ekranGoster(onceki, { sessiz: true });
      if (sonra) sonra();
    };
    U.ekranGoster('bilgi');
  };

  /* Betikler yüklenince index.html'deki "Yükleniyor…" göstergesini kaldır */
  const yukleniyorKaldir = () => { const y = document.getElementById('yukleniyor'); if (y) y.remove(); };
  if (document.readyState === 'complete') setTimeout(yukleniyorKaldir, 0);
  else window.addEventListener('load', () => setTimeout(yukleniyorKaldir, 0));
})();
