/* =====================================================================
   Masaüstü Kaosu – ÇEVRİMİÇİ SAYAÇ İZNİ
   Başarım sayacına (sayac.js) oyuncu "izin ver" demeden hiçbir şey gitmez.
   - Soru, sayaç açıksa ve daha önce cevaplanmadıysa menüde bir kez çıkar.
   - İki tuş aynı boyda ve aynı renktedir, hiçbiri önceden seçili değildir.
   - Esc, çarpı ve geri tuşu "izin verme" sayılır.
   - Seçim sonradan Ayarlar > Gizlilik sayfasından iki yöne de değişir.
   Yazılar: metinler.js > izin
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const T = O.METIN.izin;
  const I = O.Izin = {};
  const $ = (id) => document.getElementById(id);
  let bekle = null;

  function yap(etiket, sinif, yazi) {
    const e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (yazi) e.textContent = yazi;
    return e;
  }
  /* Neyin, neden, nereye gittiği: soru penceresinde ve ayar sayfasında aynı liste */
  I.liste = function () {
    const ul = yap('ul', 'gizlilik-liste izin-liste');
    T.maddeler.forEach((m) => { const li = yap('li'); li.appendChild(yap('b', '', m[0])); li.appendChild(yap('p', '', m[1])); ul.appendChild(li); });
    return ul;
  };
  function baglanti() {
    const p = yap('p', 'pencere-alt izin-bag'), a = yap('a', '', T.metin);
    a.href = 'gizlilik.html'; a.target = '_blank'; a.rel = 'noopener';
    p.appendChild(a);
    return p;
  }

  function kur() {
    if ($('ekran-izin')) return;
    const ek = yap('section', 'ekran pencereli'); ek.id = 'ekran-izin'; ek.setAttribute('aria-hidden', 'true');
    const pen = yap('div', 'pencere'); pen.tabIndex = -1;
    pen.setAttribute('role', 'dialog'); pen.setAttribute('aria-modal', 'true'); pen.setAttribute('aria-labelledby', 'izinBaslik');
    const bas = yap('div', 'pencere-baslik'), by = yap('span', '', T.baslik); by.id = 'izinBaslik';
    bas.appendChild(O.Ikon.yap('gizlilik', 'pb-ikon')); bas.appendChild(by);
    const ic = yap('div', 'pencere-icerik');
    ic.appendChild(yap('p', 'pencere-alt', T.giris));
    ic.appendChild(I.liste());
    ic.appendChild(yap('p', 'pencere-alt', T.alt));
    ic.appendChild(baglanti());
    const tuslar = yap('div', 'bitis-tuslar');
    [['izinHayir', T.hayir, false], ['izinEvet', T.evet, true]].forEach((x) => {
      const b = yap('button', 'tus', x[1]); b.type = 'button'; b.id = x[0];
      b.addEventListener('click', () => I.cevap(x[2]));
      tuslar.appendChild(b);
    });
    ic.appendChild(tuslar);
    pen.appendChild(bas); pen.appendChild(ic); ek.appendChild(pen);
    document.body.appendChild(ek);
  }

  I.sor = function () {
    kur();
    O.Arayuz.ekranGoster('izin', { odaksiz: true });
    setTimeout(() => { try { document.querySelector('#ekran-izin .pencere').focus({ preventScroll: true }); } catch (e) { /* */ } }, 60);   // tuşlardan biri öne çıkmasın
  };
  I.cevap = function (evet) {
    O.Arayuz.ekranGizle('izin');
    if (O.Cekirdek.galeri) return;
    O.Sayac.izinVer(evet);
    I.tazele();
    O.Arayuz.ekranGoster('menu', { sessiz: true, odaksiz: true });
  };
  I.gerekli = () => !!O.Sayac && O.Sayac.ayarli() && O.Sayac.izin() === '';
  function menuBak() {
    clearTimeout(bekle);
    if (!I.gerekli()) return;
    bekle = setTimeout(() => {
      if (document.body.classList.contains('kilitli')) { menuBak(); return; }   // kilit ekranı açılınca sorulur
      if (I.gerekli() && O.Arayuz.acikEkran === 'menu' && O.Cekirdek.durum === 'menu' && !O.Panel.acik()) I.sor();
    }, 700);
  }

  /* ---------- Ayarlar > Gizlilik ---------- */
  I.tazele = function () {
    const k = $('ayarSayacIzin');
    if (!k || !O.Sayac) return;
    const evet = O.Sayac.izin() === 'evet';
    k.checked = evet;
    // Numara varsa gösterilir (kayıt hakkında bilgi istemek için). Burada yeni numara üretilmez.
    const no = O.Kayit.veri.basarim.cevrimici.kimlik, bekliyor = O.Sayac.silinecekler().length > 0;
    const y = [evet ? T.durumEvet : T.durumHayir];
    if (bekliyor) y.push(evet ? T.eskiSiliniyor : T.siliniyor);
    else if (O.Sayac.silindi && !no) y.push(T.silindi);
    if (!O.Sayac.ayarli()) y.push(evet ? T.durumKapali : T.kapali);
    if (no) y.push(T.numara + ' ' + no);
    $('ayarSayacDurum').textContent = y.join(' ');
  };

  I.hazirla = function () {
    const k = $('ayarSayacIzin');
    if (k) {
      $('ayarIzinListe').appendChild(I.liste());
      $('ayarIzinListe').appendChild(baglanti());
      k.addEventListener('change', () => { O.Sayac.izinVer(k.checked); I.tazele(); });
      I.tazele();
    }
    const asil = O.Arayuz.ekranGoster;
    O.Arayuz.ekranGoster = function (ad, o) { asil.call(this, ad, o); if (ad === 'menu') menuBak(); else if (ad === 'ayarlar') I.tazele(); };
  };
})();
