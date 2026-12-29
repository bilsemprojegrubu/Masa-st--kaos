/* =====================================================================
   Masaüstü Kaosu – BAŞLAT MENÜSÜ, GÖREV ÇUBUĞU, MENÜDEKİ MASAÜSTÜ
   Ana menü bir Başlat menüsüdür (#ekran-menu). Bu dosyada:
     - Başlat'ı açma/kapama, arama, güç menüsü
     - görev çubuğundaki uygulamaların durumu (açık, çalışıyor) ve tıklanması
     - Başlat kapalıyken masaüstü: simge seçme, çift tıkla dosya açma, sağ tık
   Yazılar metinler.js'de; sayılar ayarlar.js → dizili.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR, Y = O.Y, T = O.METIN;
  const B = O.Baslat = {};
  let U, K, M;
  let uygulamalar = null;      // görev çubuğundaki uygulama düğmeleri; galeri sayfasında yoktur
  let sayac = 0;               // menüde sıradaki simgenin kopmasına kalan süre
  let bas = null;              // masaüstüne basılı: { id, x, y, s, kutu, kapandi }
  let sonTik = null;           // çift tık için: { s, t }
  const $ = (id) => document.getElementById(id);
  const ses = () => O.Ses || { arayuzTik() {}, yetmez() {}, secim() {}, kacis() {}, slaytKay() {}, pencereAc() {} };

  // Hangi ekran görev çubuğunda hangi uygulamaya ait
  const EKRAN = { serbest: 'serbest', magaza: 'magaza', kalici: 'magaza', zincir: 'magaza', basarimlar: 'basarimlar', paylas: 'basarimlar', ayarlar: 'ayarlar', kayit: 'ayarlar',
    nasil: 'nasil', gizlilik: 'gizlilik', dosya: 'dosya', bolumler: 'kaos', bolumsonu: 'kaos', bolumkaybi: 'kaos', firtinason: 'firtina', bitis: 'serbest' };
  const MENU = { kaos: 'menuKaos', firtina: 'menuFirtina', serbest: 'menuSerbest', magaza: 'menuMagaza', basarimlar: 'menuBasarim', ayarlar: 'menuAyarlar', nasil: 'menuNasil', gizlilik: 'menuGizlilik' };
  const SORU = ['bilgi', 'zincir', 'meydan', 'karsilama', 'gelsifre', 'izin'];   // cevap bekleyen pencereler: görev çubuğu bunları kapatamaz

  B.EKRAN = EKRAN; B.SORU = SORU;            // kabuk.js: masaüstünü göster

  const modUyg = () => (K.durum !== 'oyun' ? '' : K.mod === O.Firtina ? 'firtina' : K.mod === O.Serbest ? 'serbest' : 'kaos');

  /* ---------- Başlat: aç / kapat ---------- */
  B.acik = () => U.acikEkran === 'menu';
  B.ac = function (ara) {
    if (K.durum !== 'menu') return;
    if (!B.acik()) { sonTik = null; secimiBirak(); if (O.Kabuk) O.Kabuk.oneriYaz(); U.ekranGoster('menu', { odaksiz: true }); ses().slaytKay(); }
    if (ara) try { $('basAra').focus({ preventScroll: true }); } catch (e) { /* */ }
  };
  B.kapa = function () {
    if (!B.acik()) return;
    aramaSil(); B.gucKapat();
    U.ekranGizle('menu', { sessiz: true });
  };

  /* ---------- Görev çubuğu ---------- */
  B.guncelle = function () {
    if (!uygulamalar) return;
    const mod = modUyg(), kucuk = O.Pencere ? Object.keys(O.Pencere.kucuk).map((e) => EKRAN[e]) : [];
    const on = EKRAN[U.acikEkran] || (U.acikEkran && U.acikEkran !== 'duraklat' && U.acikEkran !== 'kart' ? '' : mod);
    uygulamalar.forEach((b) => {
      const ad = b.dataset.uyg, acik = ad === on, calisir = acik || ad === mod || kucuk.indexOf(ad) >= 0;
      b.classList.toggle('acik', acik); b.classList.toggle('calisiyor', calisir);
      if (b._gizli) b.hidden = !calisir;
    });
    $('gcMenu').classList.toggle('acik', B.acik());
    $('gcMenu').setAttribute('aria-expanded', String(B.acik()));
    // köşedeki şakalar oyun sırasında tıklanmasın, Tab ile de gezilmesin
    const menude = K.durum === 'menu';
    document.querySelectorAll('#gorevCubugu [data-saka], #gorevCubugu [data-panel]').forEach((b) => { if (b.id !== 'gcSes') b.tabIndex = menude ? 0 : -1; });
    K.sesTusuGuncelle();
    if (menude) { $('gcSes').title = T.hizli.baslik; $('gcSes').setAttribute('aria-label', T.hizli.baslik); $('gcSes').setAttribute('aria-haspopup', 'dialog'); }
    else { $('gcSes').removeAttribute('aria-haspopup'); $('gcSes').removeAttribute('aria-expanded'); }
  };

  B.uygulama = function (ad) {
    const acik = U.acikEkran;
    if (K.durum === 'oyun') {
      if (K.duraklatildi && acik === 'duraklat') { if (ad === 'ayarlar') U.ayarlarAc(); else if (ad === modUyg()) K.devam(); return; }
      if (acik === 'ayarlar') { if (ad === 'ayarlar') U.ayarlarKapat(); return; }
      if (acik) return;                                    // bölüm sonu, mağaza, kart seçimi: karışma
      K.duraklat();
      if (ad === 'ayarlar' && K.duraklatildi) U.ayarlarAc();
      return;
    }
    if (SORU.indexOf(acik) >= 0) { silkele(document.querySelector('#ekran-' + acik + ' .pencere')); ses().yetmez(); return; }
    if (acik && EKRAN[acik] === ad) { O.Pencere.kucult(acik); return; }
    O.Pencere.yerAc();
    if (O.Pencere.geriAc(ad)) return;                      // küçültülmüş dosya penceresi
    if (MENU[ad]) $(MENU[ad]).click();
  };

  function silkele(el) {
    if (!el || O.Efekt.azaltilmis()) return;
    el.classList.remove('silkelen'); void el.offsetWidth; el.classList.add('silkelen');
  }

  /* Hava durumu, gizli simgeler, klavye dili: menüde tıklayınca küçük bir bildirim */
  function saka(ad) {
    if (K.durum !== 'menu' || !T.gcNot[ad]) return;
    U.afislerTemizle();
    U.afis(T.gcNot[ad][0], T.gcNot[ad][1], { sure: 3400, ikon: ad === 'hava' ? 'hava' : 'bilgi' });
  }

  /* ---------- Arama ---------- */
  const duz = (m) => m.toLocaleLowerCase('tr').replace(/[ıİ]/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/[üû]/g, 'u').replace(/â/g, 'a').trim();
  const ayarSayfasi = (ad) => () => { $('menuAyarlar').click(); U.ayarSayfa(ad); };
  /* Masaüstündeki yerler: Başlat'a sabitlenir, "Tüm uygulamalar"da ve aramada da çıkar (kabuk.js) */
  B.yerler = () => T.masaSabit.slice(0, 3).sort((a, b) => (a[1] === 'copkutusu') - (b[1] === 'copkutusu')).map((s) => [null, s[0], 'dosya', '', () => { B.kapa(); O.DosyaPenceresi.ac(s[0], s[1]); }, s[1]]);
  B.ayarSayfasi = ayarSayfasi;
  // [ikon, görünen ad, tür, arama sözcükleri, ne yapar, dosya türü (ikon yoksa)]
  const LISTE = () => [
    ['kaos', T.menuKaos, 'mod', 'oyna basla bolum dalga oyun', () => $('menuKaos').click()],
    ['firtina', T.menuFirtina, 'mod', 'oyna hizli pil rekor oyun', () => $('menuFirtina').click()],
    ['klasor', T.menuSerbest, 'mod', 'oyna temizle sakin oyun', () => $('menuSerbest').click()],
    ['magaza', T.menuMagaza, 'uygulama', 'gelisim yukseltme puan market satin al', () => $('menuMagaza').click()],
    ['basarim', T.menuBasarim, 'uygulama', 'kupa rozet odul', () => $('menuBasarim').click()],
    ['nasil', T.menuNasil, 'uygulama', 'yardim kural egitim ogren', () => $('menuNasil').click()],
    ['ayar', T.menuAyarlar, 'uygulama', 'secenek kontrol', () => $('menuAyarlar').click()],
    ['kisi', T.ayarHesap, 'ayar', 'ad isim kullanici', ayarSayfasi('hesap')],
    ['sesayar', T.ayarSesBolum, 'ayar', 'muzik kapat efekt', ayarSayfasi('ses')],
    ['goruntu', T.ayarGorselBolum, 'ayar', 'tam ekran sarsinti titresim hareket mola goruntu', ayarSayfasi('goruntu')],
    ['erisim', T.ayarErisimBolum, 'ayar', 'buyuk yazi rahat mod cift tik', ayarSayfasi('erisim')],
    ['kayit', T.kayitBolum, 'ayar', 'sifirla yedek disa ice aktar kaydet', ayarSayfasi('kayit')],
    ['gizlilik', T.menuGizlilik, 'uygulama', 'veri guvenlik', () => $('menuGizlilik').click()],
  ].concat(B.yerler());

  function ara(yazi) {
    const q = duz(yazi), kap = $('basSonuc');
    $('basGovde').hidden = !!q; kap.hidden = !q;
    kap.textContent = '';
    if (!q) return;
    const puanla = (ad, ek) => { const a = duz(ad); return a.startsWith(q) ? 3 : a.split(/[\s_.()-]+/).some((k) => k.startsWith(q)) ? 2 : (ek || '').split(' ').some((k) => k.startsWith(q)) ? 1 : a.indexOf(q) >= 0 ? 0.5 : 0; };
    const bulunan = LISTE().map((o) => ({ o, p: puanla(o[1], o[3]) })).filter((x) => x.p > 0);
    const yer = B.yerler().map((o) => o[1]);
    M.simgeler.forEach((s) => { const p = yer.indexOf(s.ad) < 0 && puanla(s.ad); if (p) bulunan.push({ o: [null, s.ad, 'dosya', '', () => { B.kapa(); O.DosyaPenceresi.ac(s.ad, s.tip, s._oge); }, s.tip], p: p * 0.3 }); });   // uygulama ve ayarlar dosyalardan önce gelir
    bulunan.sort((a, b) => b.p - a.p);
    if (!bulunan.length) {
      const d = document.createElement('div'); d.className = 'bas-yok';
      const b = document.createElement('b'), k = document.createElement('small');
      b.textContent = Y.doldur(T.basYok[0], { ara: yazi.trim() }); k.textContent = T.basYok[1];
      d.append(b, k); kap.appendChild(d);
      return;
    }
    bulunan.slice(0, 6).forEach((x, i) => {
      if (i === 0) baslikEkle(T.basEnIyi); else if (i === 1) baslikEkle(T.basDiger);
      satirEkle(x.o, i ? '' : ' en-iyi', T.basTur[x.o[2]]);
    });
  }
  function baslikEkle(m) { const h = document.createElement('h2'); h.className = 'bas-baslik'; h.textContent = m; $('basSonuc').appendChild(h); }
  /* Masaüstündeki dosyanın kendi simgesi */
  B.dosyaIkon = function (tip) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; cv.setAttribute('aria-hidden', 'true');
    const c = cv.getContext('2d'); c.scale(2, 2); O.Simgeler.ikonCiz(c, tip, 32);
    return cv;
  };
  function satirEkle(o, sinif, alt) {
    const b = document.createElement('button');
    b.className = 'bas-satir' + sinif;
    if (o[0]) b.appendChild(O.Ikon.yap(o[0]));
    else b.appendChild(B.dosyaIkon(o[5]));
    const y = document.createElement('span'), ad = document.createElement('b');
    y.className = 'bas-yazi'; ad.textContent = o[1]; y.appendChild(ad);
    if (alt) { const tur = document.createElement('small'); tur.textContent = alt; y.appendChild(tur); }
    b.appendChild(y);
    b.addEventListener('click', () => { aramaSil(); o[4](); });
    $('basSonuc').appendChild(b);
  }

  /* "Tüm uygulamalar": her şey harf sırasıyla */
  function tumunuAc() {
    const kap = $('basSonuc'), ust = document.createElement('div'), geri = document.createElement('button'), yazi = document.createElement('span');
    kap.textContent = ''; kap.scrollTop = 0; $('basGovde').hidden = true; kap.hidden = false;
    baslikEkle(T.basTumu);
    geri.className = 'bas-hap geri'; yazi.textContent = T.basGeri; geri.append(O.Ikon.yap('ileri'), yazi);
    geri.addEventListener('click', () => { ara(''); $('basTumu').focus({ preventScroll: true }); });
    ust.className = 'bas-ust'; ust.append(kap.lastChild, geri); kap.appendChild(ust);
    let harf = '';
    LISTE().sort((a, b) => a[1].localeCompare(b[1], 'tr')).forEach((o) => {
      const h = o[1].charAt(0).toLocaleUpperCase('tr');
      if (h !== harf) { harf = h; const e = document.createElement('div'); e.className = 'bas-harf'; e.textContent = h; kap.appendChild(e); }
      satirEkle(o, ' ince');
    });
    geri.focus({ preventScroll: true });
  }
  function aramaSil() { const g = $('basAra'); g.value = ''; if ($('basGovde').hidden) ara(''); }

  function aramaTus(e) {
    const l = [...document.querySelectorAll('#basSonuc .bas-satir')];
    if (e.target.id === 'basAra' && e.key === 'Enter') { if (l[0]) { e.preventDefault(); l[0].click(); } return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const hepsi = l.length ? l : [...document.querySelectorAll('#basGovde button')];
    const i = hepsi.indexOf(document.activeElement);
    e.preventDefault();
    if (e.key === 'ArrowUp' && i <= 0) $('basAra').focus(); else hepsi[Y.sinirla(i + (e.key === 'ArrowDown' ? 1 : -1), 0, hepsi.length - 1)].focus();
  }

  /* ---------- Güç menüsü: uyku, kapat, yeniden başlat ---------- */
  B.gucKapat = function () { const m = $('basGucMenu'); const a = m.classList.contains('acik'); m.classList.remove('acik'); return a; };

  /* Bütün ekranı örten kara perde; herhangi bir tuş ya da dokunuş kaldırır */
  function perde(sinif, bitince) {
    const p = document.createElement('div'); p.className = 'perde ' + sinif;
    let bitti = false;
    const kapat = () => {
      if (bitti) return; bitti = true;
      window.removeEventListener('keydown', tus, true);
      p.classList.add('git'); setTimeout(() => p.remove(), 320);
      if (bitince) bitince();
    };
    const tus = (e) => { e.preventDefault(); e.stopPropagation(); kapat(); };
    document.body.appendChild(p);
    setTimeout(() => { if (bitti) return; p.addEventListener('pointerdown', kapat); window.addEventListener('keydown', tus, true); }, 350);   // açan tık hemen kapatmasın
    return { p, kapat };
  }
  const satir = (kap, sinif, metin) => { const e = document.createElement('div'); e.className = sinif; if (metin) e.textContent = metin; kap.appendChild(e); return e; };

  const GUC = B.guc = {            // efekt galerisi de buradan oynatır
    kilit() { if (O.Kabuk) O.Kabuk.kilitle(); },
    uyku() {
      const x = perde('uyku', () => GUC.kilit()), d = new Date();
      satir(x.p, 'perde-saat', String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'));
      satir(x.p, 'perde-alt', T.uykuAlt);
    },
    kapat() {   // bu program kapanmıyor
      silkele($('basPanel'));
      U.afislerTemizle();
      U.afis(T.kapanmaz[0], T.kapanmaz[1], { sure: 3000, ikon: 'hata' });
      ses().yetmez();
    },
    yeniden() {
      const G = T.guncelleme;
      let zaman = 0;
      const x = perde('guncelle', () => { clearTimeout(zaman); U.afislerTemizle(); U.afis(G.bitti[0], G.bitti[1], { sure: 3400, ikon: 'tamam' }); });
      satir(x.p, 'perde-halka');
      const y = satir(x.p, 'perde-yazi'); satir(x.p, 'perde-alt', G.alt);
      const adim = [1, 3, 8, 8, 21, 34, 34, 35, 71, 99, 99, 99, 100];
      let i = 0;
      const ilerle = () => { if (i >= adim.length) { x.kapat(); return; } y.textContent = Y.doldur(G.yazi, { n: adim[i++] }); zaman = setTimeout(ilerle, 340); };
      ilerle();
    },
  };

  /* ---------- Menüdeki masaüstü ---------- */
  /* Menüye dönünce: simgeler ızgarada durur, bir süre sonra birkaçı kopar (sistem simgeleri ve oyuncunun kendi simgeleri kopmaz) */
  const SISTEM = /^(bilgisayar|copkutusu|copkutusubos)$/;
  B.masaKur = function () { sayac = A.dizili.menuBekle; bas = null; sonTik = null; O.DosyaPenceresi.copBos = false; if (O.SagTik) O.SagTik.sifirla(); };
  B.adim = function (dt) {
    if (O.Panel) O.Panel.adim(dt);
    if (O.SagTik) O.SagTik.adim(dt);
    bosaSuzul(dt);
    sayac -= dt;
    if (sayac > 0 || (O.SagTik && O.SagTik.beklesin())) return;
    sayac = Y.rast(A.dizili.menuAralik[0], A.dizili.menuAralik[1]);
    const l = M.simgeler.filter((s) => s.dizili && s.dizili.uyan === Infinity && s.gelisGecikme <= 0 && !s.secili && !SISTEM.test(s.tip) && !s._oge);
    const yuzen = M.simgeler.filter((s) => !s.dizili).length;
    if (l.length && yuzen < (M.W < 700 ? A.dizili.menuEnCokDar : A.dizili.menuEnCok)) Y.sec(l).dizili.uyan = A.dizili.titreme;
  };

  /* Yüzen simge dizili olanların üstünde kalmasın: ızgaranın boş tarafına (sağa) doğru itilir */
  function bosaSuzul(dt) {
    const uzak = 74 * O.Simgeler.olcek;
    M.simgeler.forEach((s) => {
      if (s.dizili || s.yol || s._ucuyor) return;
      if (M.simgeler.some((d) => d.dizili && Math.abs(d.x - s.x) < uzak && Math.abs(d.y - s.y) < uzak)) s.vx += A.dizili.menuItme * dt;
    });
  }

  function secimiBirak() { M.simgeler.forEach((s) => { s.secili = false; }); }

  B.masaBas = function (e, kapandi) {
    const p = K.konum(e);
    if (e.button !== 0 || e.clientY > M.H) return;
    const s = M.uzerindeBul(p.x, p.y);
    secimiBirak();
    bas = { id: e.pointerId, x: p.x, y: p.y, s, kutu: false, kapandi: !!kapandi || !!(O.SagTik && O.SagTik.kapandi(e)) };
    try { K.tuval.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    if (s) { s.secili = true; s.ol.h += 3; ses().secim(0, O.Efekt.pan(p.x)); }
  };
  B.masaSurukle = function (e) {
    if (!bas || e.pointerId !== bas.id) return;
    const p = K.konum(e);
    if (!bas.kutu) {
      if (Math.hypot(p.x - bas.x, p.y - bas.y) <= (e.pointerType === 'touch' ? A.secim.dokunmaEsigi : A.secim.tiklamaEsigi)) return;
      if (bas.s && O.SagTik && O.SagTik.tut(bas.s, bas.x, bas.y)) bas.tasi = true;   // basış simgenin üstündeydi: simge taşınır
      if (bas.tasi) { bas.kutu = true; O.SagTik.surukle(p.x, p.y); return; }
      if (bas.s) bas.s.secili = false;
      bas.kutu = true;
      M.kutuBaslat(bas.x, bas.y);
    }
    if (bas.tasi) O.SagTik.surukle(p.x, p.y); else M.surukle(p.x, p.y);
  };
  B.masaBirak = function (e) {
    if (!bas || e.pointerId !== bas.id) return;
    const b = bas; bas = null;
    if (b.tasi) { O.SagTik.birak(); return; }
    if (b.kutu) {
      // kutudakiler ürker: ortadan dışarı doğru dağılır
      const k = M.kutu, cx = (k.x0 + k.x1) / 2, cy = (k.y0 + k.y1) / 2;
      k.aktif = false; k.solma = 0.18;
      const l = M.simgeler.filter((s) => s.secili);
      l.forEach((s) => { s.secili = false; M.kopar(s, cx, cy); });
      if (l.length) ses().kacis(O.Efekt.pan(cx));
      return;
    }
    if (b.s) {
      const t = performance.now() / 1000;
      if (sonTik && sonTik.s === b.s && t - sonTik.t < A.dosya.cifTikSure * 1.3) { sonTik = null; secimiBirak(); O.DosyaPenceresi.ac(b.s.ad, b.s.tip, b.s._oge); return; }
      sonTik = { s: b.s, t };
      return;
    }
    if (!b.kapandi) B.ac();      // boş masaüstüne tek tık: Başlat geri gelsin (oyuncu menüyü kaybetmesin)
  };
  B.masaIptal = function () {
    if (!bas) return;
    bas = null; if (O.SagTik) O.SagTik.birak(true);
    M.kutu.aktif = false; secimiBirak();
  };

  /* Sağ tık menüleri, Yeni/Yapıştır/Sil gibi işler: sagtik.js. Düzenlemeden sonra simgeler bir süre kopmasın */
  B.bekle = function (sn) { sayac = Math.max(sayac, sn); };

  /* ---------- Kurulum (cekirdek.js açılışta bir kez çağırır) ---------- */
  B.hazirla = function () {
    U = O.Arayuz; K = O.Cekirdek; M = O.Masaustu;
    if (!$('basPanel') || uygulamalar) return;
    uygulamalar = [...document.querySelectorAll('#gorevCubugu .gc-app[data-uyg]')];
    uygulamalar.forEach((b) => { b._gizli = b.hidden; b.addEventListener('click', () => B.uygulama(b.dataset.uyg)); });
    const h = Y.sec(T.havalar);
    $('gcHavaDerece').textContent = h[0]; $('gcHavaDurum').textContent = h[1];
    $('gcHava').title = h[0] + ', ' + h[1];
    document.querySelectorAll('#gorevCubugu [data-saka]').forEach((b) => b.addEventListener('click', () => saka(b.dataset.saka)));

    $('gcMenu').addEventListener('click', (e) => {
      if (K.durum === 'oyun') { if (K.duraklatildi && U.acikEkran === 'duraklat') K.devam(); else K.duraklat(); }
      else if (B.acik()) B.kapa();
      else if (SORU.indexOf(U.acikEkran) < 0) { if (U.acikEkran === 'dosya') O.Pencere.yerAc(); B.ac(e.detail === 0); }   // klavyeyle açıldıysa doğrudan aramaya
    });
    $('gcAra').addEventListener('click', () => { if (K.durum === 'oyun') K.duraklat(); else if (SORU.indexOf(U.acikEkran) < 0) { if (U.acikEkran === 'dosya') O.Pencere.yerAc(); B.ac(true); } });

    const g = $('basAra');
    g.placeholder = T.basAraYer; g.setAttribute('aria-label', T.basAraYer);
    g.addEventListener('input', () => ara(g.value));
    $('basPanel').addEventListener('keydown', aramaTus);
    // Başlat açıkken yazmaya başlayınca harfler aramaya gider
    window.addEventListener('keydown', (e) => {
      if (e.key.length !== 1 || e.key === ' ' || e.ctrlKey || e.metaKey || e.altKey || K.durum !== 'menu' || !B.acik() || O.Panel.acik() || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (g.offsetParent !== null) g.focus({ preventScroll: true });
    }, true);
    $('basHesap').addEventListener('click', () => ayarSayfasi('hesap')());
    $('basTumu').addEventListener('click', tumunuAc);

    $('menuKapat').addEventListener('click', () => $('basGucMenu').classList.toggle('acik'));
    document.querySelectorAll('#basGucMenu [data-guc]').forEach((b) => b.addEventListener('click', () => { B.gucKapat(); GUC[b.dataset.guc](); }));
    window.addEventListener('pointerdown', (e) => { if (!e.target.closest('#basGucMenu, #menuKapat')) B.gucKapat(); });

    // Başlat'ın dışına basınca kapanır; aynı basışla masaüstünde kutu da çizilebilir
    $('ekran-menu').addEventListener('pointerdown', (e) => { if (e.target.id !== 'ekran-menu' || e.button !== 0) return; B.kapa(); B.masaBas(e, true); });

    if (O.SagTik) O.SagTik.hazirla();
    if (O.Panel) O.Panel.hazirla();
    B.guncelle();
  };
})();
