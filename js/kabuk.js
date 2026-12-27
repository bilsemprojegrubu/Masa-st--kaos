/* =====================================================================
   Masaüstü Kaosu – KABUK
   Oyunun "işletim sistemi" görünen parçaları:
     - Kilit ekranı ve oturum açma (her açılışta; tek hareketle geçilir)
     - Mika yüzey: Başlat, görev çubuğu ve paneller rengini duvar kâğıdından alır
     - Başlat'taki "Sabitlenenler" ve oyuncunun kaydından çıkan "Önerilen"
     - Görev çubuğu: zıplayan simgeler, gizli simgeler kutusu, "masaüstünü göster" şeridi
     - Ekran parlaklığı
   Hiçbiri oynanışa dokunmaz. Başlat'ı açıp kapatan baslat.js, panelleri açan paneller.js'tir.
   ===================================================================== */
window.Oyun = window.Oyun || {};
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR.kabuk, T = O.METIN, TK = T.kabuk, Y = O.Y;
  const KB = O.Kabuk = {};
  const $ = (id) => document.getElementById(id);
  const el = (e, s, m) => { const x = document.createElement(e); if (s) x.className = s; if (m != null) x.textContent = m; return x; };
  const sakin = () => !!(O.Efekt && O.Efekt.azaltilmis());

  /* Şu anki uygulama: oyun içi bildirimin tepesindeki küçük ikon ve ad */
  KB.uygulama = function () {
    const K = O.Cekirdek;
    if (!K || K.durum !== 'oyun') return { ikon: 'kaos', ad: T.oyunAdi };
    if (O.Firtina && K.mod === O.Firtina) return { ikon: 'firtina', ad: T.menuFirtina };
    if (O.Serbest && K.mod === O.Serbest) return { ikon: 'klasor', ad: T.menuSerbest };
    return { ikon: 'kaos', ad: T.menuKaos };
  };

  /* ---------- Mika: duvar kâğıdının bulanık küçük resmi yüzeylerin altına serilir ----------
     backdrop-filter kullanmaz: resim bir kez hazırlanır, telefonda ve oyunda da bedavadır. Resim yoksa yüzey opaktır. */
  let mikaZaman = 0;
  KB.mikaYap = function () {
    const t = O.Arkaplan && O.Arkaplan.tuval;
    if (!t || !t.width) return false;
    const k = el('canvas'), b = el('canvas');
    k.width = 16; k.height = 9; b.width = 96; b.height = 54;
    try {
      const kc = k.getContext('2d'), bc = b.getContext('2d');
      kc.imageSmoothingQuality = bc.imageSmoothingQuality = 'high';
      kc.drawImage(t, 0, 0, 16, 9);
      bc.drawImage(k, 0, 0, 96, 54);
      document.documentElement.style.setProperty('--kb-mika', 'url("' + b.toDataURL('image/png') + '")');
      return true;
    } catch (e) { return false; }
  };
  function mikaBekle() { clearTimeout(mikaZaman); mikaZaman = setTimeout(() => { KB.mikaYap(); kilitDuvar(); }, A.mikaBekleMs); }

  /* ---------- Parlaklık: ekranın üstünde tıklamayı geçiren siyah bir cam ---------- */
  KB.parlaklik = function (deger) {
    const ay = O.Kayit.veri.ayarlar;
    if (deger !== undefined) ay.parlaklik = Y.sinirla(Math.round(deger) || 100, A.parlakEnAz, 100);
    const p = Y.sinirla(ay.parlaklik || 100, A.parlakEnAz, 100);
    let c = $('parlakCam');
    if (p >= 100) { if (c) c.remove(); return p; }
    if (!c) { c = el('div'); c.id = 'parlakCam'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); }
    c.style.opacity = ((100 - p) / (100 - A.parlakEnAz) * A.parlakKarartma).toFixed(3);
    return p;
  };

  /* ---------- Önerilen: oyuncunun kaydından kısa satırlar ---------- */
  const doldur = (ikon, metin, ne, d) => ({ ikon, baslik: Y.doldur(metin[0], d || {}), alt: metin[1], ne });
  /* Sayılabilen başarımların şimdiki değeri; sayılamayanlar için -1 */
  function ilerleme(id, v) {
    const kaos = v.kaos, i = kaos.istatistik || {}, s = (v.basarim && v.basarim.sayac) || {};
    const kombo = Math.max(v.serbest.enBuyukKombo || 0, i.enBuyukKombo || 0), toplam = O.Kayit.toplamCop(v);
    const tablo = { kombo10: kombo, komboUstasi: kombo, tekVurusBin: kombo, toplam10k: toplam, toplam100k: toplam, toplam1m: toplam,
      virusAvcisi: i.patlatilanVirus || 0, temizEller: s.temizSeri || 0, firtinaSeviye: (v.firtina || {}).enSeviye || 0 };
    return id in tablo ? tablo[id] : -1;
  }
  /* Sıradaki başarım: hedefine oranla en çok yaklaşılan; hiçbiri başlamadıysa listenin ilki */
  KB.siradakiBasarim = function (v) {
    const alinan = (v.basarim && v.basarim.kazanilan) || {};
    let en = null, ilk = null;
    (O.BASARIMLAR || []).forEach((b) => {
      if (b.gizli || alinan[b.id]) return;
      if (!ilk) ilk = b;
      const n = b.hedef ? ilerleme(b.id, v) : -1;
      if (n > 0 && n < b.hedef && (!en || n / b.hedef > en.oran)) en = { b, n, oran: n / b.hedef };
    });
    return en || (ilk ? { b: ilk, n: -1, oran: 0 } : null);
  };
  KB.oneriler = function (v) {
    v = v || O.Kayit.veri;
    const k = v.kaos, i = k.istatistik || {}, f = v.firtina || {}, s = (v.basarim && v.basarim.sayac) || {}, R = TK.oneri, l = [];
    l.push(k.bolum > 1 ? doldur('kaos', R.bolum, 'kaos', { n: k.bolum }) : doldur('kaos', R.ilkBolum, 'kaos'));
    const sb = KB.siradakiBasarim(v);
    if (sb) l.push(sb.n >= 0 ? doldur('basarim', R.basarim, 'basarimlar', { ad: sb.b.ad, n: Y.sayi(sb.n), hedef: Y.sayi(sb.b.hedef) }) : doldur('basarim', R.basarimTek, 'basarimlar', { ad: sb.b.ad }));
    if (k.rekorPuan > 0) l.push(doldur('tamam', R.puan, 'kaos', { n: Y.sayi(k.rekorPuan) }));
    l.push(f.rekor > 0 ? doldur('firtina', R.firtina, 'firtina', { n: Y.sayi(f.rekor) }) : doldur('firtina', R.firtinaYok, 'firtina'));
    if (s.temizSeri > 1) l.push(doldur('gizlilik', R.seri, 'kaos', { n: s.temizSeri }));
    if (k.gelisimPuani > 0) l.push(doldur('magaza', R.magaza, 'magaza', { n: Y.sayi(k.gelisimPuani) }));
    const kombo = Math.max(v.serbest.enBuyukKombo || 0, i.enBuyukKombo || 0);
    if (kombo > 1) l.push(doldur('cop', R.kombo, 'basarimlar', { n: Y.sayi(kombo) }));
    if (v.serbest.sonAyar) l.push(doldur('klasor', R.serbest, 'serbest', { n: Y.sayi(v.serbest.sonAyar.sayi) }));
    l.push(doldur('nasil', R.nasil, 'nasil'));
    return l.slice(0, A.oneriSayisi);
  };
  KB.oneriYaz = function () {
    const kap = $('basOneri');
    if (!kap || !O.Kayit.veri) return;
    kap.textContent = '';
    KB.oneriler().forEach((o) => {
      const b = el('button', 'bas-satir'), y = el('span', 'bas-yazi');
      y.append(el('b', '', o.baslik), el('small', '', o.alt));
      b.append(O.Ikon.yap(o.ikon), y);
      b.addEventListener('click', () => O.Baslat.uygulama(o.ne));
      kap.appendChild(b);
    });
  };

  /* Masaüstündeki üç yer ve iki ayar sayfası da Başlat'a sabitlenir (dosya simgeleri masaüstündekiyle aynı) */
  function dosyalariSabitle() {
    const kap = $('basIzgara');
    if (!kap || !O.DosyaPenceresi) return;
    O.Baslat.yerler().concat([['kisi', T.ayarHesap, 0, 0, O.Baslat.ayarSayfasi('hesap')], ['kayit', T.kayitBolum, 0, 0, O.Baslat.ayarSayfasi('kayit')]]).forEach((o) => {
      const b = el('button', 'bas-uyg');
      b.append(o[0] ? O.Ikon.yap(o[0]) : O.Baslat.dosyaIkon(o[5]), el('span', '', o[1]));
      b.addEventListener('click', o[4]);
      kap.appendChild(b);
    });
  }

  /* ---------- Gizli simgeler (^) ---------- */
  function gizliKur() {
    const kap = $('gizliPanel');
    if (!kap) return;
    TK.gizli.forEach((g) => {
      const b = el('button', 'gz-tus');
      b.title = g[1]; b.append(O.Ikon.yap(g[0]), el('span', '', g[1]));
      b.addEventListener('click', () => { O.Panel.kapat(); O.Arayuz.afis(g[1], g[2], { sure: 3400, ikon: g[0] }); });
      kap.appendChild(b);
    });
  }

  /* ---------- Masaüstünü göster: açık olanı indirir, bir daha basınca geri getirir ---------- */
  let inen = null;
  KB.masaustuGoster = function () {
    const K = O.Cekirdek, U = O.Arayuz, B = O.Baslat;
    if (K.durum !== 'menu') return;
    O.Panel.kapat(); B.gucKapat();
    const acik = U.acikEkran;
    if (acik === 'menu') { inen = 'menu'; B.kapa(); return; }
    if (acik && B.SORU.indexOf(acik) >= 0) { B.uygulama('kaos'); return; }   // cevap bekleyen pencere yerinde sallanır
    if (acik) { inen = acik; O.Pencere.kucult(acik); return; }
    if (inen && inen !== 'menu' && O.Pencere.kucuk[inen]) B.uygulama(B.EKRAN[inen]); else B.ac();
    inen = null;
  };

  /* Basılan görev çubuğu simgesi küçülüp zıplar */
  function ziplat(b) {
    if (sakin()) return;
    b.classList.remove('kb-zipla'); void b.offsetWidth; b.classList.add('kb-zipla');
  }

  /* =====================================================================
     KİLİT EKRANI
     Kilit (saat) → yukarı kayar → oturum açma → kendiliğinden ya da tıklayınca masaüstü.
     Adı sorulmamış oyuncuda oturum açma yerine doğrudan ad sorusu (kullaniciekrani.js) görünür.
     ===================================================================== */
  let kl = null;       // { el, on, durum: 'kilit' | 'giris' | 'gidiyor', bitince, zaman, saat, odak }
  KB.kilitli = () => !!kl && kl.durum !== 'gidiyor';

  function kilitDuvar() {
    if (!kl) return;
    const t = O.Arkaplan && O.Arkaplan.tuval;
    if (!t || !t.width) return;
    const cz = (c, g, y) => { c.width = g; c.height = y; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(t, 0, 0, g, y); };
    cz(kl.duvar, t.width, t.height); cz(kl.bulanik, 64, 36);
  }
  function kilitSaat() {
    if (!kl) return;
    const d = new Date();
    kl.saatYazi.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    try { kl.tarih.textContent = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' }).format(d); } catch (e) { kl.tarih.textContent = d.toLocaleDateString(); }
  }
  const kart = (ikon, baslik, alt) => { const k = el('div', 'kl-kart'), y = el('span', 'bas-yazi'); y.append(el('b', '', baslik), el('small', '', alt)); k.append(O.Ikon.yap(ikon), y); return k; };

  /* zorla: efekt galerisi menü olmadan da gösterebilsin */
  KB.kilitle = function (bitince, zorla) {
    if (kl || (!zorla && (!$('ekran-menu') || O.Cekirdek.durum !== 'menu'))) return false;
    const kap = el('div', 'kilit'), on = el('div', 'kl-on'), giris = el('div', 'kl-giris');
    kap.id = 'kilit'; kap.tabIndex = -1;
    kap.setAttribute('role', 'dialog'); kap.setAttribute('aria-modal', 'true'); kap.setAttribute('aria-label', TK.kilit.baslik);
    const saatKap = el('div', 'kl-saat');
    kl = { el: kap, on, giris, durum: 'kilit', bitince, zaman: 0, odak: document.activeElement,
      duvar: el('canvas', 'kl-duvar'), bulanik: el('canvas', 'kl-bulanik'), saatYazi: el('b'), tarih: el('span') };
    kl.duvar.setAttribute('aria-hidden', 'true'); kl.bulanik.setAttribute('aria-hidden', 'true');
    saatKap.append(kl.saatYazi, kl.tarih);

    const bilgi = el('div', 'kl-bilgi'), derece = $('gcHavaDerece'), l = KB.oneriler();
    bilgi.append(kart('hava', derece && derece.textContent || T.havalar[0][0], TK.kilit.hava), kart(l[0].ikon, l[0].baslik, l[0].alt));
    if (l[1]) bilgi.append(kart(l[1].ikon, l[1].baslik, l[1].alt));
    const foto = el('div', 'kl-foto'); foto.append(el('b', '', T.oyunAdi), el('span', '', T.altBaslik));
    const kose = el('div', 'kl-kose'); kose.setAttribute('aria-hidden', 'true'); kose.append(O.Ikon.yap('wifi'), O.Ikon.yap('pil'));
    on.append(kl.duvar, foto, saatKap, bilgi, el('p', 'kl-ipucu', TK.kilit.ipucu), kose);

    // Oturum açma: ad yalnızca textContent ile
    const resim = el('div', 'kl-resim'); resim.append(O.Ikon.yap('kisi'));
    kl.durumYazi = el('span', 'kl-durum'); kl.durumYazi.setAttribute('aria-live', 'polite');
    kl.tus = el('button', 'kl-tus', TK.kilit.gir);
    kl.tus.addEventListener('click', () => gir());
    giris.append(resim, el('b', 'kl-ad', O.Kullanici.ad() || T.basMisafir), kl.durumYazi, kl.tus);
    giris.hidden = true;
    kap.append(kl.bulanik, giris, on);
    document.body.appendChild(kap);
    document.body.classList.add('kilitli');
    kilitDuvar(); kilitSaat();
    kl.saat = setInterval(kilitSaat, 1000);

    // Tıklama ya da yukarı kaydırma
    let bas = null;
    on.addEventListener('pointerdown', (e) => { if (kl && kl.durum === 'kilit') { bas = { id: e.pointerId, y: e.clientY, d: 0 }; try { on.setPointerCapture(e.pointerId); } catch (er) { /* */ } on.classList.add('cekiliyor'); } });
    on.addEventListener('pointermove', (e) => { if (!bas || e.pointerId !== bas.id) return; bas.d = Math.min(0, e.clientY - bas.y); if (!sakin()) on.style.transform = 'translateY(' + bas.d + 'px)'; });
    const birak = (e) => { if (!bas || e.pointerId !== bas.id) return; const d = bas.d; bas = null; on.classList.remove('cekiliyor'); if (e.type === 'pointercancel' ? d < -A.kilitCekme : (d < -A.kilitCekme || d > -10)) { yut(); ac(); } else on.style.transform = ''; };
    on.addEventListener('pointerup', birak); on.addEventListener('pointercancel', birak);
    on.addEventListener('wheel', () => ac(), { passive: true });
    kap.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); });
    try { kap.focus({ preventScroll: true }); } catch (e) { /* */ }
    return true;
  };

  /* Kilidi açan dokunuşun ardından gelen "tık" alttaki düğmeye (ör. adsız devam) düşmesin: yalnızca o ilk tık yutulur */
  function yut() {
    const f = (e) => { if (!e.detail) return; e.preventDefault(); e.stopPropagation(); birak(); };   // detail 0: klavye ya da kod
    const birak = () => { clearTimeout(z); window.removeEventListener('click', f, true); };
    const z = setTimeout(birak, A.kilitTikYut);
    window.addEventListener('click', f, true);
  }

  /* Saat yukarı kayar; altında oturum açma ya da ilk oyuncunun ad sorusu */
  function ac() {
    if (!kl || kl.durum !== 'kilit') return;
    const ilk = !O.Kullanici.soruldu();
    if (O.Ses) O.Ses.slaytKay();
    kl.on.style.transitionDuration = sakin() ? '0s' : A.kilitMs + 'ms';
    kl.on.style.transform = ''; kl.el.classList.add('acildi');
    if (ilk) { bitir(true); return; }
    kl.durum = 'giris';
    kl.giris.hidden = false;
    kl.durumYazi.textContent = Y.sec(TK.kilit.taniyor);
    try { kl.tus.focus({ preventScroll: true }); } catch (e) { /* */ }
    kl.zaman = setTimeout(gir, A.girisMs);
  }
  function gir() {
    if (!kl || kl.durum !== 'giris') return;
    clearTimeout(kl.zaman);
    kl.durumYazi.textContent = Y.sec(TK.kilit.tanindi);
    bitir();
  }
  function bitir(ilk) {
    const k = kl; if (!k) return;
    clearTimeout(k.zaman); clearInterval(k.saat);
    k.durum = 'gidiyor'; k.el.classList.add(ilk ? 'ilk' : 'gidiyor');
    document.body.classList.remove('kilitli');
    setTimeout(() => k.el.remove(), sakin() ? 0 : A.kilitMs + 40);
    kl = null;
    if (k.odak && k.odak !== document.body && document.contains(k.odak)) try { k.odak.focus({ preventScroll: true }); } catch (e) { /* */ }
    if (k.bitince) k.bitince();
  }
  /* Başka bir ekran açılınca kilit sessizce kalkar (oyun kilidin arkasında başlayıp kalmasın) */
  KB.kilitKaldir = function () {
    const k = kl; if (!k) return;
    clearTimeout(k.zaman); clearInterval(k.saat); kl = null;
    k.el.remove(); document.body.classList.remove('kilitli');
  };
  function kilitTus(e) {
    if (!kl || e.ctrlKey || e.metaKey || e.altKey || /^F\d/.test(e.key) || e.key === 'Shift') return;
    e.stopPropagation();                         // arkadaki menü ve kısayollar duymasın
    if (kl.durum === 'kilit') { e.preventDefault(); if (!e.repeat) ac(); return; }
    if (e.repeat || e.key === 'Tab') { e.preventDefault(); kl.tus.focus(); return; }
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); gir(); }
  }

  /* ---------- Kurulum (paneller.js açılışta bir kez çağırır) ---------- */
  let kuruldu = false;
  KB.hazirla = function () {
    if (kuruldu || !$('ekran-menu')) return;
    kuruldu = true;
    const U = O.Arayuz, K = O.Cekirdek, KE = O.KullaniciEkrani, AP = O.Arkaplan;
    const ciz = AP.ciz; AP.ciz = function () { const s = ciz.apply(this, arguments); mikaBekle(); return s; };
    KB.mikaYap();
    KB.parlaklik();
    dosyalariSabitle(); gizliKur(); KB.oneriYaz();
    const menuYaz = K.menuYaz; K.menuYaz = function () { const s = menuYaz.apply(this, arguments); KB.oneriYaz(); return s; };
    const goster = U.ekranGoster; U.ekranGoster = function (ad) { if (kl && ad !== 'bilgi') KB.kilitKaldir(); return goster.apply(this, arguments); };
    const gizle = U.ekranGizle; U.ekranGizle = function (ad) { if (kl && ad === 'karsilama') KB.kilitKaldir(); return gizle.apply(this, arguments); };
    // Açılış: önce kilit ekranı, sonra ad sorusu / eğitim / hoş geldin
    if (KE) { const bas = KE.baslat; KE.baslat = function () { if (!KB.kilitle(() => bas.call(KE))) bas.call(KE); }; }

    document.querySelectorAll('#gorevCubugu .gc-app').forEach((b) => {
      b.addEventListener('click', () => ziplat(b));
      b.addEventListener('animationend', () => b.classList.remove('kb-zipla'));
    });
    const m = $('gcMasaustu'); if (m) m.addEventListener('click', KB.masaustuGoster);
    window.addEventListener('keydown', kilitTus, true);
  };
})();
