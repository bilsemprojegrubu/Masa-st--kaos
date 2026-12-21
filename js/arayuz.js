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
  U.metinleriYerlestir = function (kok) {
    (kok || document).querySelectorAll('[data-metin]').forEach((el) => {
      const k = el.getAttribute('data-metin');
      // "magaza.sinirsiz.rozet" gibi iç içe anahtarlar da çalışır
      const v = k.indexOf('.') < 0 ? M[k] : k.split('.').reduce((o, a) => (o ? o[a] : undefined), M);
      if (typeof v === 'string') el.textContent = v;
    });
    (kok || document).querySelectorAll('[data-baslik]').forEach((el) => {
      const k = el.getAttribute('data-baslik');
      if (typeof M[k] === 'string') { el.title = M[k]; el.setAttribute('aria-label', M[k]); }
    });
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
      if (el.id !== 'ekran-' + ad) { el.classList.remove('acik'); el.setAttribute('aria-hidden', 'true'); }
    });
    U.acikEkran = ad;
    if (!ad) return;
    const el = U.$('ekran-' + ad);
    if (!el) return;
    // Klavyeyle açıldıysa, pencere kapanınca odak açan düğmeye geri dönsün
    const an = document.activeElement;
    if (!U._acan && an && an !== document.body && !el.contains(an) && an.matches && an.matches(':focus-visible')) U._acan = an;
    el.classList.add('acik');
    el.setAttribute('aria-hidden', 'false');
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
      if (el.classList.contains('pencereli') && !(o && o.sessiz) && O.Ses) O.Ses.pencereKapat();
    }
    if (U.acikEkran === ad) {
      U.acikEkran = null;
      const an = U._acan; U._acan = null;
      if (an && document.contains(an) && an.offsetParent !== null) setTimeout(() => { try { an.focus({ preventScroll: true }); } catch (e) { /* */ } }, 30);
    }
  };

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
  U.afislerTemizle = function () {
    const kap = U.$('afisler');
    if (kap) kap.textContent = '';
  };

  /* Ekranın üstünde kayarak gelen afiş (oyunu durdurmaz) */
  U.afis = function (baslik, alt, o) {
    o = o || {};
    const kap = U.$('afisler');
    if (!kap) return;
    const el = document.createElement('div');
    el.className = 'afis ' + (o.sinif || '');
    const b = document.createElement('div'); b.className = 'afis-baslik'; b.textContent = baslik;
    el.appendChild(b);
    if (alt) { const a = document.createElement('div'); a.className = 'afis-alt'; a.textContent = alt; el.appendChild(a); }
    kap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('gel'));
    setTimeout(() => { el.classList.remove('gel'); el.classList.add('git'); }, o.sure || 2600);
    setTimeout(() => el.remove(), (o.sure || 2600) + 700);
  };

  /* Büyük yazı: menü yazıları CSS ile, simge etiketleri çizimle büyür */
  U.buyukYaziUygula = function () {
    const ac = O.Kayit.veri.ayarlar.buyukYazi === true;
    document.body.classList.toggle('buyuk-yazi', ac);
    // Sarsıntı kapalıysa ya da hareket azaltıldıysa pencere/ekran sallanmaları da durur (CSS tarafı)
    const ay = O.Kayit.veri.ayarlar;
    document.body.classList.toggle('sarsinti-yok', ay.sarsinti === false || ay.azaltilmisHareket === true);
    if (O.Simgeler && O.Simgeler.yaziCarpan !== undefined) {
      const yeni = ac ? 1.3 : 1;
      if (O.Simgeler.yaziCarpan !== yeni) {
        O.Simgeler.yaziCarpan = yeni;
        O.Simgeler.onbellek.clear(); O.Simgeler.surum++;
      }
    }
  };

  /* ---------- Ayarlar ekranı ---------- */
  U.ayarlarHazirla = function () {
    const a = () => O.Kayit.veri.ayarlar;
    const tumSes = U.$('ayarTumSes'), efekt = U.$('ayarEfektSes'), muzik = U.$('ayarMuzik'), muzikSes = U.$('ayarMuzikSes');
    const rahat = U.$('ayarRahatMod'), bUyuk = U.$('ayarBuyukYazi'), tt = U.$('ayarTiklaTikla'), ct = U.$('ayarCiftTik');
    const sars = U.$('ayarSarsinti'), az = U.$('ayarAzHareket'), tam = U.$('ayarTamEkran'), mola = U.$('ayarMola');
    const yaz = () => {
      const v = a();
      tumSes.checked = !v.sesKapali;
      efekt.value = String(Math.round(v.efektSes * 100));
      muzik.checked = v.muzikAcik !== false;
      muzikSes.value = String(Math.round(v.muzikSes * 100));
      sars.checked = !!v.sarsinti;
      az.checked = !!v.azaltilmisHareket;
      tam.checked = v.tamEkran !== false;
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
    az.addEventListener('change', () => { a().azaltilmisHareket = az.checked; uygula(); });
    bUyuk.addEventListener('change', () => { a().buyukYazi = bUyuk.checked; uygula(); });
    rahat.addEventListener('change', () => { a().rahatMod = rahat.checked; uygula(); });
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
  };

  U.ayarlarAc = function () {
    U._ayarlarDonus = U.acikEkran && U.acikEkran !== 'ayarlar' ? U.acikEkran : 'menu';
    U.ayarlarYaz();
    U.ekranGoster('ayarlar', { odaksiz: true });
    // Odak en alttaki "Geri"ye değil ilk denetime (Tüm sesler) gitsin; yazı kutusuna değil, ki telefonda klavye açılmasın
    setTimeout(() => { const ilk = document.querySelector('#ekran-ayarlar input:not([type="text"]):not([type="hidden"])'); try { if (ilk) ilk.focus({ preventScroll: true }); } catch (e) { /* */ } }, 60);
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
