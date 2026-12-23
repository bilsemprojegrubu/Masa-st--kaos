/* =====================================================================
   Masaüstü Kaosu – KULLANICI ADI ekranları
   İlk açılış karşılaması, Ayarlar'daki ad alanı, "Tekrar hoş geldin" yazısı.
   Mantık ve sansür: js/kullanici.js. Metinler: metinler.js → kullanici.
   Ad ekrana HER ZAMAN textContent ile yazılır (innerHTML ile asla).
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR, MT = O.METIN, Y = O.Y, Kul = O.Kullanici;
  const KE = O.KullaniciEkrani = {};
  const T = () => MT.kullanici;
  const el = (etiket, sinif, metin) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (metin !== undefined) e.textContent = metin; return e; };

  /* Yazı kutusu: en fazla N karakter (emoji tek sayılır), sayaç ile */
  function adKutusu(baslangic) {
    const kap = el('div', 'ad-kutu');
    const inp = el('input', 'ad-giris');
    inp.type = 'text'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('aria-label', T().yerTutucu);
    inp.placeholder = T().yerTutucu; inp.value = baslangic || '';
    const say = el('span', 'ad-sayac');
    const guncelle = () => {
      const h = Array.from(inp.value);
      if (h.length > A.kullanici.enFazla) inp.value = h.slice(0, A.kullanici.enFazla).join('');
      say.textContent = Array.from(inp.value).length + '/' + A.kullanici.enFazla;
    };
    inp.addEventListener('input', guncelle); guncelle();
    kap.appendChild(inp); kap.appendChild(say);
    return { kap, inp, guncelle };
  }

  /* ---------- İlk açılış karşılaması ---------- */
  let kars = null;
  function karsilamaKur() {
    if (kars) return kars;
    const ek = el('section', 'ekran pencereli karsilama-ekran'); ek.id = 'ekran-karsilama'; ek.setAttribute('aria-hidden', 'true');
    const pen = el('div', 'pencere karsilama-pencere'); pen.setAttribute('role', 'dialog'); pen.setAttribute('aria-modal', 'true');
    const bas = el('div', 'pencere-baslik'); bas.appendChild(el('span', 'pb-nokta')); bas.appendChild(el('span', '', T().karsilamaBaslik));
    pen.appendChild(bas);
    const g = el('div', 'karsilama-govde');
    g.appendChild(el('h2', 'karsilama-soru', T().karsilamaSoru));
    const kutu = adKutusu('');
    g.appendChild(kutu.kap);
    const not = el('p', 'karsilama-not', T().karsilamaNot);
    g.appendChild(not);
    const mesaj = el('p', 'karsilama-mesaj'); mesaj.setAttribute('role', 'status'); g.appendChild(mesaj);
    const oneri = el('div', 'karsilama-oneri'); oneri.hidden = true;
    const oneriYazi = el('b', 'karsilama-oneri-ad');
    const kabul = el('button', 'tus tus-kucuk', T().onerKabul);
    const baska = el('button', 'tus tus-kucuk', T().onerBaska);
    oneri.appendChild(oneriYazi); oneri.appendChild(kabul); oneri.appendChild(baska);
    g.appendChild(oneri);
    pen.appendChild(g);
    const alt = el('div', 'karsilama-alt');
    const basla = el('button', 'tus tus-birincil', T().baslaTus); basla.setAttribute('data-odak', '');
    const oner = el('button', 'tus', T().onerTus);
    const adsiz = el('button', 'tus tus-kucuk tus-soluk', T().adsizTus);
    alt.appendChild(basla); alt.appendChild(oner); alt.appendChild(adsiz);
    pen.appendChild(alt);
    ek.appendChild(pen);
    document.body.appendChild(ek);
    kars = { ek, kutu, mesaj, oneri, oneriYazi, kabul, baska, basla, oner, adsiz, onerilen: '' };

    const oneriGoster = () => { kars.onerilen = Kul.oner(kars.onerilen); kars.oneriYazi.textContent = kars.onerilen; kars.oneri.hidden = false; };
    const bitir = () => {
      O.Arayuz.ekranGizle('karsilama', { sessiz: true });
      if (O.Cekirdek.menuYaz) O.Cekirdek.menuYaz();
      if (O.Egitim && !(O.Paylas && O.Paylas.bekleyen) && O.Egitim.ilkGiris()) return;   // ilk giriş: eğitim turları
      // Karşılama menünün üstünde açıldığı için kapanınca menüyü geri getir (galeride menü yok)
      if (O.Arayuz.$('ekran-menu') && !O.Arayuz.acikEkran) O.Arayuz.ekranGoster('menu', { sessiz: true, odaksiz: true });
      if (O.Paylas) O.Paylas.bekleyenGoster(); // meydan okuma bağlantısıyla geldiyse karşılamadan sonra göster
    };
    const dene = (ham) => {
      const r = Kul.kaydet(ham);
      if (r.ok) { if (O.Ses) O.Ses.kasa(1); bitir(); return; }
      if (O.Ses) O.Ses.yetmez();
      kars.mesaj.textContent = r.neden === 'uzun' ? Y.doldur(T().uzun, { sayi: A.kullanici.enFazla }) : r.neden === 'bos' ? T().bos : T().uygunsuz;
      if (r.neden !== 'uzun') oneriGoster();   // hangi sözcüğün sorun olduğu söylenmez; yanında öneri
    };
    basla.addEventListener('click', () => {
      const ham = kars.kutu.inp.value.trim();
      if (!ham) { kars.mesaj.textContent = T().onerSoru; oneriGoster(); return; }   // boş: komik öneri
      dene(ham);
    });
    kars.kutu.inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); basla.click(); } if (e.key !== 'Escape') e.stopPropagation(); });  // Esc yutulmaz: Ayarlar/pencere Esc ile kapanabilsin
    oner.addEventListener('click', () => { kars.mesaj.textContent = ''; oneriGoster(); });
    baska.addEventListener('click', oneriGoster);
    kabul.addEventListener('click', () => dene(kars.onerilen));
    adsiz.addEventListener('click', () => { Kul.adsiz(); bitir(); });
    return kars;
  }
  KE.karsilamaAc = function () {
    const k = karsilamaKur();
    k.kutu.inp.value = ''; k.kutu.guncelle(); k.mesaj.textContent = ''; k.oneri.hidden = true;
    O.Arayuz.ekranGoster('karsilama', { odaksiz: true });
    setTimeout(() => { try { k.kutu.inp.focus(); } catch (e) { /* */ } }, 120);
  };

  /* ---------- Tekrar hoş geldin ---------- */
  KE.hosgeldin = function () {
    const m = Kul.karsilamaMesaji(); if (!m) return;
    const t = el('div', 'karsilama-toast'); t.textContent = m; t.setAttribute('role', 'status');
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('git'), A.kullanici.karsilamaSure);
    setTimeout(() => t.remove(), A.kullanici.karsilamaSure + 600);
  };

  /* ---------- Ayarlar'daki ad alanı ---------- */
  KE.ayarlarHazirla = function () {
    const icerik = document.querySelector('#ekran-ayarlar .pencere-icerik');
    if (!icerik || document.getElementById('ayarAdBolum')) return;
    const bol = el('div', 'ad-bolum'); bol.id = 'ayarAdBolum';
    bol.appendChild(el('div', 'alan-baslik', T().ayarBaslik));
    const kutu = adKutusu(Kul.ad());
    const kaydet = el('button', 'tus tus-kucuk', T().ayarKaydet);
    const sat = el('div', 'ad-satir'); sat.appendChild(kutu.kap); sat.appendChild(kaydet);
    bol.appendChild(sat);
    const mesaj = el('p', 'karsilama-mesaj'); mesaj.setAttribute('role', 'status'); bol.appendChild(mesaj);
    const lab = el('label', 'anahtar-satir');
    const cb = el('input'); cb.type = 'checkbox'; cb.id = 'ayarAdKartta';
    const an = el('span', 'anahtar'); an.setAttribute('aria-hidden', 'true');
    const yz = el('span', 'anahtar-yazi'); yz.appendChild(el('b', '', T().ayarKartta)); yz.appendChild(el('small', '', T().ayarKartNot));
    lab.appendChild(cb); lab.appendChild(an); lab.appendChild(yz);
    bol.appendChild(lab);
    icerik.insertBefore(bol, icerik.firstChild);
    const yenile = () => { kutu.inp.value = Kul.ad(); kutu.guncelle(); cb.checked = Kul.kartta(); mesaj.textContent = ''; };
    kaydet.addEventListener('click', () => {
      const ham = kutu.inp.value.trim();
      if (!ham) { Kul.adsiz(); mesaj.textContent = T().adKaldirildi; if (O.Cekirdek.menuYaz) O.Cekirdek.menuYaz(); return; }
      const r = Kul.kaydet(ham);
      mesaj.textContent = r.ok ? T().ayarKaydedildi : (r.neden === 'uzun' ? Y.doldur(T().uzun, { sayi: A.kullanici.enFazla }) : T().uygunsuz);
      if (r.ok) { if (O.Ses) O.Ses.kasa(0); if (O.Cekirdek.menuYaz) O.Cekirdek.menuYaz(); }
      else if (O.Ses) O.Ses.yetmez();
    });
    kutu.inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); kaydet.click(); } if (e.key !== 'Escape') e.stopPropagation(); });
    cb.addEventListener('change', () => Kul.kartAyarla(cb.checked));
    // ekran her açıldığında güncel adı göster
    new MutationObserver(() => { if (document.getElementById('ekran-ayarlar').classList.contains('acik')) yenile(); })
      .observe(document.getElementById('ekran-ayarlar'), { attributes: true, attributeFilter: ['class'] });
    yenile();
  };

  /* ---------- Açılış akışı ---------- */
  KE.baslat = function () {
    KE.ayarlarHazirla();
    if (!Kul.soruldu()) KE.karsilamaAc();
    else if (O.Egitim && !(O.Paylas && O.Paylas.bekleyen) && O.Egitim.ilkGiris()) return;
    else {
      if (Kul.var()) setTimeout(KE.hosgeldin, 600);
      if (O.Paylas) setTimeout(O.Paylas.bekleyenGoster, 300);
    }
  };
})();
