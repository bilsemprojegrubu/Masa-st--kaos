/* ============================================================
   AYARLAR PENCERESİNİN ÇATISI
   Ayarların kendisi arayuz.js ve kullaniciekrani.js'tedir (değer okur, yazar).
   Burada pencerenin çevresi var: ayar arama kutusu, kırıntı ve "›" satırları,
   Güncelleme ve Hakkında sayfaları, depolama çubuğu.
   Hiçbir şey internete bağlanmaz; "Denetle" yalnızca bekler ve cevap verir.
   ============================================================ */
(function (O) {
  'use strict';
  const Y = O.Y, AP = O.AyarPenceresi = {};
  const $ = (id) => document.getElementById(id);
  const T = () => O.METIN.gezgin.ayar;
  const A = () => O.AYARLAR.gezgin;
  const el = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  const SATIR = '.anahtar-satir, .kaydirici-satir, .ay-satir, .gorunum-kutu, .ad-bolum, .ay-guncel, .ay-ozellik';
  let denetim = null, duraklatildi = false, bulunan = [], secili = -1;

  function git(ad) { O.Arayuz.ayarSayfa(ad); const kap = document.querySelector('#ekran-ayarlar .ayar-sayfa.secili button, #ekran-ayarlar .ayar-sayfa.secili input'); if (kap) kap.focus({ preventScroll: true }); }

  /* ---------- Arama: bütün satırların adı ve açıklaması ekrandan okunur ---------- */
  AP.ara = function (yazi) {
    const duz = O.Gezgin.duz, q = duz(yazi);
    if (!q) return [];
    const sonuc = [];
    document.querySelectorAll('#ekran-ayarlar .ayar-sayfa').forEach((s) => {
      const sayfa = s.dataset.sayfa, dugme = document.querySelector('#ekran-ayarlar .ayar-yan [data-sayfa="' + sayfa + '"]');
      const sayfaAd = sayfa === 'hesap' ? O.METIN.ayarHesap : dugme.textContent.trim();
      if (duz(sayfaAd).indexOf(q) >= 0) sonuc.push({ ad: sayfaAd, sayfa, sayfaAd: '', satir: null, puan: 0, ikon: dugme.querySelector('svg') });
      if (sayfa === 'sistem') return;   // oradaki satırlar yalnızca öteki sayfalara götürür
      s.querySelectorAll(SATIR).forEach((r) => {
        if (r.hidden) return;   // bu cihazda işe yaramayan satır (ör. bilgisayarda Titreşim)
        const ad = r.querySelector('b, label, legend, h3'); if (!ad) return;
        const yer = duz(ad.textContent).indexOf(q);
        if (yer < 0 && duz(r.textContent).indexOf(q) < 0) return;
        sonuc.push({ ad: ad.textContent.trim(), sayfa, sayfaAd, satir: r, puan: yer === 0 ? 1 : yer > 0 ? 2 : 3, ikon: r.querySelector('svg') || dugme.querySelector('svg') });
      });
    });
    return sonuc.sort((a, b) => a.puan - b.puan).slice(0, 7);
  };
  function listeKapat() { const k = $('ayarBulunan'), g = $('ayarAra'); k.hidden = true; k.textContent = ''; bulunan = []; secili = -1; g.setAttribute('aria-expanded', 'false'); g.removeAttribute('aria-activedescendant'); }
  function sec(i) {
    const l = [...$('ayarBulunan').querySelectorAll('[role="option"]')]; if (!l.length) return;
    secili = (i + l.length) % l.length;
    l.forEach((e, k) => { e.setAttribute('aria-selected', String(k === secili)); });
    l[secili].scrollIntoView({ block: 'nearest' }); $('ayarAra').setAttribute('aria-activedescendant', l[secili].id);
  }
  function ac(b) {
    $('ayarAra').value = ''; listeKapat();
    O.Arayuz.ayarSayfa(b.sayfa);
    if (!b.satir) return;
    b.satir.scrollIntoView({ block: 'center' });
    const odak = b.satir.matches('button') ? b.satir : b.satir.querySelector('input, button, summary');
    if (odak && odak.type !== 'text') odak.focus({ preventScroll: true });
    b.satir.classList.remove('ay-vurgu'); void b.satir.offsetWidth; b.satir.classList.add('ay-vurgu');
    setTimeout(() => b.satir.classList.remove('ay-vurgu'), A().vurguSure * 1000);
  }
  function listele() {
    const g = $('ayarAra'), k = $('ayarBulunan');
    bulunan = AP.ara(g.value); k.textContent = ''; secili = -1;
    if (!g.value.trim()) { listeKapat(); return; }
    k.hidden = false; g.setAttribute('aria-expanded', 'true');
    if (!bulunan.length) { const y = el('p', '', T().yok); y.setAttribute('role', 'status'); k.appendChild(y); return; }
    bulunan.forEach((b, i) => {
      const d = el('div', 'ay-bulgu'); d.id = 'ayarBulgu' + i; d.setAttribute('role', 'option');
      if (b.ikon) d.appendChild(b.ikon.cloneNode(true));
      const y = el('span', 'anahtar-yazi'); y.appendChild(el('b', '', b.ad)); if (b.sayfaAd) y.appendChild(el('small', '', b.sayfaAd));
      d.appendChild(y); d.addEventListener('pointerdown', (e) => e.preventDefault()); d.addEventListener('click', () => ac(b)); k.appendChild(d);
    });
    sec(0);
  }

  /* ---------- Güncelleme ---------- */
  function sonYaz(yazi) { document.querySelectorAll('.ay-son-denetim').forEach((e) => { e.textContent = yazi; }); }
  AP.denetle = function () {
    if (denetim) return;
    const kutu = document.querySelector('.ay-guncel'), tus = $('ayarGunTus');
    $('ayarGunDurum').textContent = T().gunBak; kutu.classList.add('bakiyor'); tus.disabled = true;
    denetim = setTimeout(() => {
      denetim = null; kutu.classList.remove('bakiyor'); tus.disabled = false;
      $('ayarGunDurum').textContent = Y.sec(T().gunYanit.filter((x) => x !== AP._son)); AP._son = $('ayarGunDurum').textContent;
      sonYaz(Y.doldur(T().gunSon, { saat: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) }));
    }, A().denetimSure * 1000);
  };
  function durdurYaz() { $('ayarGunDurYazi').textContent = duraklatildi ? T().durKapali : T().durAcik; $('ayarGunDur').textContent = duraklatildi ? T().durDevam : T().durTus; }

  /* ---------- Hakkında ve depolama: gerçek değerler, yalnızca ekranda gösterilir ---------- */
  function ozellik(dl, l) { dl.textContent = ''; l.forEach((x) => { dl.appendChild(el('dt', '', x[0])); dl.appendChild(el('dd', '', x[1])); }); }
  AP.tazele = function () {
    const t = T(), n = navigator.hardwareConcurrency, d = window.devicePixelRatio || 1, v = O.Kayit.veri;
    ozellik($('ayarAygit'), [
      [t.ozAd, t.aygit], [t.ozEkran, Y.doldur(t.ozEkranDeger, { en: Math.round(screen.width * d), boy: Math.round(screen.height * d) })],
      [t.ozIslemci, n ? Y.doldur(t.ozIslemciDeger, { n }) : t.ozIslemciYok], [t.ozBellek, t.ozBellekDeger], [t.ozDokunma, navigator.maxTouchPoints > 0 ? t.ozDokunmaVar : t.ozDokunmaYok]]);
    ozellik($('ayarOyun'), [
      [t.ozOyun, O.METIN.oyunAdi], [t.ozYapan, t.ozYapanDeger], [t.ozKayit, String(O.Kayit.SURUM)],
      [t.ozAtilan, O.Kayit.toplamCop().toLocaleString('tr-TR')]]);
    const kb = JSON.stringify(v).length / 1024, top = A().depoToplam;
    $('ayarDepoYazi').textContent = Y.doldur(t.depoYazi, { boyut: kb.toLocaleString('tr-TR', { maximumFractionDigits: 1 }), toplam: top });
    $('ayarDepoDolu').style.width = Math.max(0.6, Math.min(100, kb / (top * 10.24))) + '%';
    $('ayarGizlilik').hidden = O.Arayuz._ayarlarDonus !== 'menu';   // oyun duraklatılmışken başka pencereye geçilmez
  };

  AP.hazirla = function () {
    const ekran = $('ekran-ayarlar'), g = $('ayarAra');
    if (!ekran || !g || AP._hazir) return;
    AP._hazir = true;
    if (O.KullaniciEkrani) O.KullaniciEkrani.ayarlarHazirla();   // hesap sayfası (ad kutusu) açılış ekranını beklemesin
    const t = T();
    g.placeholder = t.ara; g.setAttribute('aria-label', t.ara);
    g.addEventListener('input', listele); g.addEventListener('focus', listele); g.addEventListener('blur', () => setTimeout(listeKapat, 120));
    g.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sec(secili + (e.key === 'ArrowDown' ? 1 : -1)); }
      else if (e.key === 'Enter') { e.preventDefault(); if (bulunan[secili]) ac(bulunan[secili]); }
      else if (e.key === 'Escape') { if (!g.value) return; e.preventDefault(); g.value = ''; listeKapat(); }   // boşken Esc pencereyi kapatır
      e.stopPropagation();
    });
    ekran.querySelectorAll('[data-git]').forEach((b) => b.addEventListener('click', () => git(b.dataset.git)));
    $('ayarSesSina').addEventListener('click', () => {
      if (O.Kayit.veri.ayarlar.sesKapali) { const s = $('ayarSesSina').parentElement.querySelector('small'); s.textContent = t.sinaKapali; setTimeout(() => { s.textContent = t.sinaAlt; }, 4000); return; }
      if (O.Ses) { O.Ses.baslat(); O.Ses.kasa(0, 0); }
    });
    $('ayarGunDurum').textContent = t.gunIyi; sonYaz(t.gunHic); durdurYaz();
    $('ayarGunTus').addEventListener('click', AP.denetle);
    $('ayarGunDur').addEventListener('click', () => { duraklatildi = !duraklatildi; durdurYaz(); });
    t.gecmisListe.forEach((x) => $('ayarGunGecmis').appendChild(el('li', '', x)));
    $('ayarGizlilik').addEventListener('click', () => O.Arayuz.ekranGoster('gizlilik'));
    new MutationObserver(() => { if (ekran.classList.contains('acik')) AP.tazele(); else { g.value = ''; listeKapat(); } }).observe(ekran, { attributes: true, attributeFilter: ['class'] });
  };
})(window.Oyun);
