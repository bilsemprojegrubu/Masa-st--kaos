/* =====================================================================
   Masaüstü Kaosu – SAĞ TIK MENÜLERİ (O.SagTik)
   Menüdeki masaüstünde, simgelerde ve görev çubuğunda sağ tık (telefonda
   basılı tutma) menüsü; Yeni, Kopyala, Yapıştır, Yeniden adlandır, Sil,
   Sırala, simge büyüklüğü; Özellikler ve Görev Yöneticisi pencereleri.
   Yalnızca menüdeki masaüstünü değiştirir. Eklenen ve adı değişen simgeler
   kalıcıdır (kalici.js); ötekiler menüye her dönüşte baştan dizilir. Oyun içindeki "Çöpü Boşalt" menüsü
   burada değil, cekirdek.js'tedir.
   ===================================================================== */
window.Oyun = window.Oyun || {};
(function () {
  'use strict';
  const O = window.Oyun, Y = O.Y, A = O.AYARLAR.sagTik, T = O.METIN.sagTikMenu, TS = O.METIN.sagTik;
  const ST = O.SagTik = { simgeCarpani: 1, hizali: false };
  let K, M, U, B, SG;                     // hazirla'da bağlanır (test sayfasında bazıları yoktur)
  const $ = (id) => document.getElementById(id);
  const ses = (ad, a, b) => { if (O.Ses && O.Ses[ad]) O.Ses[ad](a, b); };
  const sakin = () => !!(O.Efekt && O.Efekt.azaltilmis());
  function el(e, sinif, yazi) { const x = document.createElement(e); if (sinif) x.className = sinif; if (yazi !== undefined) x.textContent = yazi; return x; }
  function haber(m, ikon) { U.afislerTemizle(); U.afis(m[0], m[1], { sure: 2800, ikon: ikon || 'bilgi' }); }

  /* =============== 1. Adlar, boyutlar, sıralama (saf işlevler; testleri var) =============== */
  const UZ = /^(.+?)(\.[^.\s]{1,5})$/;
  const parcala = (ad) => { const m = UZ.exec(ad); return m ? [m[1], m[2]] : [ad, '']; };
  const kucult = (ad) => ad.toLocaleLowerCase('tr');

  /* "Yeni klasör" varsa "Yeni klasör (2)", o da varsa "(3)"… */
  ST.bosAd = function (ad, mevcut) {
    const var_ = new Set(mevcut.map(kucult));
    if (!var_.has(kucult(ad))) return ad;
    const [g, u] = parcala(ad);
    for (let i = 2; ; i++) { const y = g + ' (' + i + ')' + u; if (!var_.has(kucult(y))) return y; }
  };
  ST.kopyaAdi = function (ad, mevcut) {
    const [g, u] = parcala(ad);
    return ST.bosAd(g + T.kopyaEki + u, mevcut);
  };
  /* Oyuncunun yazdığı ad: yasak ve görünmez karakterler atılır, uzunluğu sınırlanır. Boş kalırsa '' döner */
  ST.adTemizle = function (ad) {
    let y = String(ad).replace(/[\\/:*?"<>|\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim();
    y = y.replace(/(\.[a-z0-9]{2,5})\1$/i, '$1');      // uzantıyı da yazdı: "şiir.txt.txt" olmasın
    y = Array.from(y).slice(0, A.adEnCok).join('').replace(/[. ]+$/, '');
    return y in {} ? '_' + y : y;          // "constructor" gibi adlar içerik tablosunu şaşırtmasın
  };
  const sistemMi = (s) => s.tip === 'bilgisayar' || s.tip === 'copkutusu' || s.tip === 'copkutusubos';
  /* Boyut (KB) addan türetilir: dosya gezgininde aynı dosyada görünen sayıyla aynıdır. Klasörde null */
  ST.boyut = function (s) {
    if (s._oge && s._oge.bos && s.tip !== 'klasor') return ((KL().not(s._oge.kimlik || s._oge.kaynak) || '').length) / 1024;
    const ar = ((O.AYARLAR.gezgin || {}).boyut || {})[s.tip] || (s.tip === 'klasor' || sistemMi(s) ? null : [4, 900]);
    if (!ar || !O.Dosya) return null;
    const r = O.Dosya.rnd(O.Dosya.karma(ogesi(s).kaynak)); r(); r();
    return Math.round(ar[0] + r() * r() * (ar[1] - ar[0]));
  };
  const turu = (s) => T.turler[s.tip] || T.turler.diger;
  ST.sirala = function (liste, olcut, ters) {
    const yon = ters ? -1 : 1, ad = (a, b) => a.ad.localeCompare(b.ad, 'tr', { numeric: true, sensitivity: 'base' });
    const boy = (s) => { const b = ST.boyut(s); return b === null ? -1 : b; };
    const f = { ad: ad, tur: (a, b) => turu(a).localeCompare(turu(b), 'tr') || ad(a, b), boyut: (a, b) => boy(a) - boy(b) || ad(a, b) }[olcut];
    const sis = liste.filter(sistemMi), oteki = liste.filter((s) => !sistemMi(s));
    return sis.concat(oteki.sort((a, b) => yon * f(a, b)));      // çöp kutusu ve bilgisayar hep başta
  };

  /* =============== 2. Menü =============== */
  let panolar = [], menuNokta = { x: 0, y: 0 }, hedef = null, zAc = 0, zKapa = 0, kapanisAni = -1;
  const DAR = () => window.innerWidth < A.dar;
  const altSinir = () => window.innerHeight - K.gcYuk() - 6;
  ST.acikMi = () => panolar.length > 0;

  /* Satır: null = ayraç; { ad, ikon, kisa, f, kapali, isaret: 'radio' | 'checkbox', secili, alt: [satırlar] } */
  function satirYap(x, pano) {
    if (!x) { const h = el('div', 'st-ayrac'); h.setAttribute('role', 'separator'); return h; }
    const b = el('button', 'st-satir'); b.type = 'button'; b.tabIndex = -1; b._x = x;
    b.setAttribute('role', x.isaret ? 'menuitem' + x.isaret : 'menuitem');
    if (x.isaret) b.setAttribute('aria-checked', String(!!x.secili));
    if (x.kapali) b.setAttribute('aria-disabled', 'true');
    const ik = el('span', 'st-ikon');
    if (x.isaret) { if (x.secili) ik.appendChild(O.Ikon.yap(x.isaret === 'radio' ? 'st-nokta' : 'g-onay')); }
    else if (x.ikon) ik.appendChild(O.Ikon.yap(x.ikon));
    b.appendChild(ik);
    if (x.isaret && x.ikon) b.appendChild(O.Ikon.yap(x.ikon, 'st-ikon2'));
    b.appendChild(el('span', 'st-ad', x.ad));
    if (x.kisa) { const k = el('kbd', '', x.kisa); k.setAttribute('aria-hidden', 'true'); b.appendChild(k); }
    if (x.alt) { b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); b.appendChild(O.Ikon.yap('g-sag', 'st-ok')); }
    bagla(b, pano);
    return b;
  }
  const imlec = { x: -1, y: -1 };          // farenin son yeri
  function bagla(b, pano) {
    b.addEventListener('click', (e) => { e.stopPropagation(); calistir(b, pano, e.detail === 0); });
    b.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || (e.clientX === imlec.x && e.clientY === imlec.y)) return;   // fare durdu, menü altına açıldı: seçim kaymasın
      odakla(b);
      clearTimeout(zAc); clearTimeout(zKapa);
      if (DAR()) return;
      const ust = panolar[panolar.indexOf(pano) + 1];
      if (b._x.alt) { if (!ust || ust.sahip !== b) zAc = setTimeout(() => altAc(b, pano, false), A.altAc); }
      else if (ust) zKapa = setTimeout(() => panoKapat(panolar.indexOf(pano) + 1), A.altKapat);
    });
  }
  const odakla = (b) => { if (document.activeElement !== b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); } };

  function panoYap(tanim, sahip) {
    const m = el('div', 'st-menu' + (ST._klasik ? ' st-klasik' : '')), pano = { el: m, sahip };
    m.setAttribute('role', 'menu'); m.tabIndex = -1; m.setAttribute('aria-label', tanim.baslik);
    if (tanim.ust) {
      const s = el('div', 'st-ustsira'); s.setAttribute('role', 'group');
      tanim.ust.forEach((x) => {
        const b = el('button', 'st-ust'); b.type = 'button'; b.tabIndex = -1; b._x = x;
        b.setAttribute('role', 'menuitem'); b.setAttribute('aria-label', x.ad); b.title = x.ad + (x.kisa ? ' (' + x.kisa + ')' : '');
        b.append(O.Ikon.yap(x.ikon), el('small', '', x.kisaAd || x.ad));
        bagla(b, pano); s.appendChild(b);
      });
      m.append(s, satirYap(null));
    }
    tanim.satirlar.forEach((x) => m.appendChild(satirYap(x, pano)));
    m.addEventListener('pointerenter', () => clearTimeout(zKapa));
    m.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); });
    document.body.appendChild(m);
    return pano;
  }
  /* Ekrana yerleştir. left/top, "Büyük yazı"daki zoom ile büyüdüğü için ona bölünür */
  function yerlestir(m, x, y, solX) {
    const z = parseFloat(getComputedStyle(m).zoom) || 1, alt = altSinir();
    m.style.maxHeight = (alt - 6) / z + 'px';
    m.style.left = '0px'; m.style.top = '0px';
    const r = m.getBoundingClientRect(), g = window.innerWidth;
    let l = x, t = y;
    if (l + r.width > g - 6) l = solX === undefined ? g - 6 - r.width : solX - r.width;
    if (solX !== undefined) m.classList.toggle('st-sola', l < x);
    if (t + r.height > alt) t = solX === undefined && y - r.height >= 6 && !DAR() ? y - r.height : alt - r.height;
    m.style.left = Math.max(6, l) / z + 'px'; m.style.top = Math.max(6, t) / z + 'px';
  }
  function menuAc(tanim, x, y, klavye) {
    kapat();
    menuNokta = { x, y };
    const p = panoYap(tanim);
    panolar = [p];
    p.tanim = tanim;
    yerlestir(p.el, x, y);
    ses('arayuzUzeri');
    const ilk = klavye && p.el.querySelector('button');
    if (ilk) odakla(ilk); else p.el.focus({ preventScroll: true });
  }
  function altAc(b, pano, klavye) {
    clearTimeout(zAc); clearTimeout(zKapa);
    const i = panolar.indexOf(pano); if (i < 0) return;
    if (DAR()) {                                         // telefon: aynı menünün içinde açılır
      const acik = b.getAttribute('aria-expanded') === 'true';
      pano.el.querySelectorAll('.st-ic').forEach((g) => { g._sahip.setAttribute('aria-expanded', 'false'); g._sahip.classList.remove('st-acik'); g.remove(); });
      if (!acik) {
        const g = el('div', 'st-ic'); g._sahip = b; g.setAttribute('role', 'group'); g.setAttribute('aria-label', b._x.ad);
        b._x.alt.forEach((x) => g.appendChild(satirYap(x, pano)));
        b.after(g); b.setAttribute('aria-expanded', 'true'); b.classList.add('st-acik');
        if (klavye) odakla(g.querySelector('button'));
      }
      yerlestir(pano.el, menuNokta.x, menuNokta.y);
      if (!acik) b.scrollIntoView({ block: 'nearest' });
      ses('arayuzUzeri');
      return;
    }
    if (panolar[i + 1] && panolar[i + 1].sahip === b) { if (klavye) odakla(panolar[i + 1].el.querySelector('button')); return; }
    panoKapat(i + 1);
    const p = panoYap({ baslik: b._x.ad, satirlar: b._x.alt }, b);
    panolar.push(p);
    b.setAttribute('aria-expanded', 'true'); b.classList.add('st-acik');
    const r = b.getBoundingClientRect();
    yerlestir(p.el, r.right + 2, r.top - 5, r.left - 2);
    ses('arayuzUzeri');
    if (klavye) odakla(p.el.querySelector('button'));
  }
  function panoKapat(i) {
    clearTimeout(zAc); clearTimeout(zKapa);
    while (panolar.length > Math.max(0, i)) {
      const p = panolar.pop();
      if (p.sahip) { p.sahip.setAttribute('aria-expanded', 'false'); p.sahip.classList.remove('st-acik'); }
      p.el.remove();
    }
  }
  function kapat() { panoKapat(0); }
  ST.kapat = kapat;
  function calistir(b, pano, klavye) {
    const x = b._x;
    if (x.kapali) return;
    if (x.alt) { altAc(b, pano, klavye); return; }
    ses('arayuzTik');
    if (!x.kalsin) kapat();
    x.f();
  }

  /* Menü tuşları: true dönerse tuş menüye aittir */
  function menuTus(e) {
    const p = panolar[panolar.length - 1], t = e.key, od = document.activeElement;
    const hepsi = [...p.el.querySelectorAll('button')], i = hepsi.indexOf(od), ust = od && od.classList.contains('st-ust');
    const git = (n) => { const l = hepsi.length; odakla(hepsi[(n + l) % l]); };
    if (t === 'Tab') { kapat(); return; }
    if (t === 'Escape') {
      if (p.sahip) { const s = p.sahip; panoKapat(panolar.length - 1); odakla(s); } else kapat();
    } else if (t === 'ArrowDown') { if (i < 0) git(0); else if (ust) git(hepsi.findIndex((x) => !x.classList.contains('st-ust'))); else git(i + 1); }
    else if (t === 'ArrowUp') { if (i < 0 || ust) git(-1); else if (hepsi[i - 1] && hepsi[i - 1].classList.contains('st-ust')) git(0); else git(i - 1); }
    else if (t === 'Home') git(0);
    else if (t === 'End') git(-1);
    else if (t === 'ArrowRight') { if (ust && hepsi[i + 1] && hepsi[i + 1].classList.contains('st-ust')) git(i + 1); else if (i >= 0 && od._x.alt && od.getAttribute('aria-expanded') !== 'true' || (i >= 0 && od._x.alt && !DAR())) altAc(od, p, true); }
    else if (t === 'ArrowLeft') {
      const ic = od && od.closest('.st-ic');
      if (ust && i > 0) git(i - 1);
      else if (p.sahip) { const s = p.sahip; panoKapat(panolar.length - 1); odakla(s); }
      else if (ic) { const s = ic._sahip; altAc(s, p, false); odakla(s); }
    } else if (t === 'Enter' || t === ' ') { if (i >= 0) calistir(od, p, true); }
    else if (t.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {   // harf: o harfle başlayan satıra atla
      const h = kucult(t), l = hepsi.slice(i + 1).concat(hepsi.slice(0, i + 1)).find((x) => kucult(x._x.ad).startsWith(h));
      if (l) odakla(l);
    }
    e.preventDefault(); e.stopImmediatePropagation();
  }

  /* =============== 3. Simge işleri =============== */
  let sonNokta = { x: 0, y: 0 }, kesik = null, olcut = null, tersi = false, boyAdi = 'orta', solda = false;
  let toplaSayac = 0;
  const hareket = new Map();               // yerine kayan simgeler: { x0, y0, x1, y1, t, bek }
  let ucanlar = [];                        // çöpe uçan simgeler
  const secili = () => M.simgeler.find((s) => s.secili) || null;
  const secimiBirak = () => M.simgeler.forEach((s) => { s.secili = false; });
  const adlar = (haric) => M.simgeler.filter((s) => s !== haric).map((s) => s.ad);
  const copBul = () => M.simgeler.find((s) => s.tip === 'copkutusu' || s.tip === 'copkutusubos');
  const varMi = (s) => M.simgeler.indexOf(s) >= 0;
  const dursun = () => { if (B.bekle) B.bekle(A.duzenBekle); toplaSayac = A.toplaBekle; };

  /* --- Oyuncunun eklediği ya da değiştirdiği simge (s._oge) kalici.js'te durur: sayfa kapanıp açılınca da masaüstündedir --- */
  const KL = () => O.Kalici;
  const ogesi = (s) => s._oge || { ad: s.ad, kaynak: s.ad, tip: s.tip };
  const masadaNo = (it) => KL().veri.masa.findIndex((x) => x === it || (x.kaynak === it.kaynak && x.kimlik === it.kimlik && x.ad === it.ad));
  function benim(s) {
    const it = s._oge || (s._oge = Object.assign(ogesi(s), { zaman: Date.now() })), l = KL().veri.masa, i = masadaNo(it);
    if (i < 0) l.push(it); else l[i] = it;
    KL().degisti(); return it;
  }
  const yerVar = () => KL().veri.masa.length < O.AYARLAR.kalici.masaEnCok;

  /* Simgeleri eski yerlerinden şimdiki yerlerine kaydır */
  const yerler = () => new Map(M.simgeler.map((s) => [s, { x: s.x, y: s.y }]));
  function kaydir(eski) {
    hareket.clear();
    if (sakin()) return;
    M.simgeler.forEach((s, i) => {
      const e = eski.get(s);
      if (!e || !s.dizili || Math.hypot(e.x - s.x, e.y - s.y) < 1) return;
      hareket.set(s, { x0: e.x, y0: e.y, x1: s.x, y1: s.y, t: 0, bek: Math.min(0.2, i * 0.005) });
      s.x = e.x; s.y = e.y;
    });
  }
  function topla() {
    const e = yerler();
    M.simgeler.forEach((s) => { s.titreme = 0; });
    M.diz(M.simgeler, { sirali: true });
    kaydir(e); dursun();
  }
  /* Verilen noktaya en yakın boş ızgara gözü; masaüstü doluysa null */
  function bosGoz(x, y, haric) {
    const g = M.izgara(M.simgeler.length + 1), dolu = new Set();
    M.simgeler.forEach((s) => {
      if (s === haric) return;
      const h = hareket.get(s), sx = h ? h.x1 : s.x, sy = h ? h.y1 : s.y;
      if (s.dizili) dolu.add(Math.round((sx - g.x0) / g.gx) + ',' + Math.round((sy - g.y0) / g.gy));
    });
    let en = null, eu = Infinity;
    for (let i = 0; i < g.sut; i++) for (let j = 0; j < g.sat; j++) {
      if (dolu.has(i + ',' + j)) continue;
      const u = Math.hypot(g.x0 + i * g.gx - x, g.y0 + j * g.gy - y);
      if (u < eu) { eu = u; en = { sut: i, sat: j, x: g.x0 + i * g.gx, y: g.y0 + j * g.gy }; }
    }
    return en;
  }
  function ekle(it) {
    if (M.simgeler.length - ucanlar.length >= A.enCokSimge || !yerVar()) { haber(T.dolu, 'hata'); ses('yetmez'); return null; }
    const s = M.yeniSimge({ ad: it.ad, tip: it.tip }), g = bosGoz(sonNokta.x, sonNokta.y);
    s._oge = it; benim(s);
    if (g) { s.x = g.x; s.y = g.y; s.dizili = { sut: g.sut, sat: g.sat, uyan: Infinity }; } else { s.x = sonNokta.x; s.y = sonNokta.y; }
    s.gelis = sakin() ? 1 : 0;
    M.simgeler.push(s); dursun(); ses('gelis', O.Efekt.pan(s.x));
    return s;
  }
  function yeni(tip) {
    const ad = ST.bosAd(tip === 'klasor' ? T.klasorAd : T.metinAd, adlar());
    const s = ekle({ ad, kaynak: KL().kimlik(), tip, bos: true, zaman: Date.now() });
    if (s) adlandir(s);
  }
  function kes(s) {
    if (sistemMi(s)) { olmaz(s); return; }
    kesik = s; O.Gezgin.pano = { it: Object.assign({}, ogesi(s)), kes: true, nereden: O.Gezgin.masaYolu(), simge: s }; s.secili = false;
  }
  function kopyala(s) {
    if (sistemMi(s)) { olmaz(s); return; }
    kesik = null; O.Gezgin.pano = { it: Object.assign({}, ogesi(s)), kes: false, nereden: O.Gezgin.masaYolu() };
  }
  const panoDolu = () => O.Gezgin.panoDolu() && (!O.Gezgin.pano.simge || varMi(O.Gezgin.pano.simge));
  const panoSil = () => { kesik = null; if (O.Gezgin.pano && O.Gezgin.pano.simge) O.Gezgin.pano = null; };
  /* Masaüstünde kesilen simge bir klasöre yapıştırıldı: masaüstünden kalkar */
  ST.masadanAl = function (s) {
    const M = O.Masaustu;
    const i = M.simgeler.indexOf(s), n = s._oge ? masadaNo(s._oge) : -1; if (i < 0) return false;
    if (n >= 0) KL().veri.masa.splice(n, 1);
    M.simgeler.splice(i, 1); hareket.delete(s); if (M.uzerindeki === s) M.uzerindeki = null; if (kesik === s) kesik = null; KL().degisti(); return true;
  };
  function yapistir() {
    if (!panoDolu()) return;
    secimiBirak();
    const p = O.Gezgin.pano;
    if (p.simge) {
      const s = p.simge, g = bosGoz(sonNokta.x, sonNokta.y, s), x0 = s.x, y0 = s.y;
      panoSil(); if (!g) return;
      s.dizili = { sut: g.sut, sat: g.sat, uyan: Infinity }; s.titreme = 0;
      if (sakin()) { s.x = g.x; s.y = g.y; } else hareket.set(s, { x0, y0, x1: g.x, y1: g.y, t: 0, bek: 0 });
      s.secili = true; dursun(); ses('slaytKay');
      return;
    }
    if (M.simgeler.length - ucanlar.length >= A.enCokSimge || !yerVar()) { haber(T.dolu, 'hata'); ses('yetmez'); return; }
    const varOlan = adlar().some((a) => kucult(a) === kucult(p.it.ad)), ad = varOlan ? ST.kopyaAdi(p.it.ad, adlar()) : p.it.ad;
    let it;
    if (p.kes) { O.Gezgin.masayaTasi(); it = Object.assign({}, p.it, { _el: null }); } else it = O.Gezgin.cogalt(p.it, p.nereden, O.Gezgin.masaYolu());
    it.ad = ad;
    const s = ekle(it);
    if (s) s.secili = true;
  }
  /* Sistem simgesi: yerinde kalır, başını sallar */
  function olmaz(s) {
    haber(s.tip === 'bilgisayar' ? T.sistemBilgisayar : T.sistemDosyasi, 'hata'); ses('yetmez');
    if (!sakin()) { s.ezX.h += 3; s.ol.h += 3; }
  }
  function sil(s) {
    if (sistemMi(s)) { olmaz(s); return; }
    if (s._ucuyor) return;
    if (kesik === s) panoSil();
    s.secili = false; s._ucuyor = true; hareket.delete(s);
    const it = Object.assign({}, ogesi(s)), n = s._oge ? masadaNo(s._oge) : -1;
    if (n >= 0) KL().veri.masa.splice(n, 1);
    O.Gezgin.copeAt(it, null, null, true); s._oge = null;                 // çöp simgesi, dosya varınca dolar
    M.simgeler.splice(M.simgeler.indexOf(s), 1); M.simgeler.push(s);     // en üstte çizilsin
    if (sakin()) { vardi(s); return; }
    s.titreme = 0; s.gelis = 1;
    s.dizili = { sut: 0, sat: 0, uyan: 1e9 };                             // fizik karışmasın; yolu adim çizer
    ucanlar.push({ s, x0: s.x, y0: s.y, t: 0 });
    ses('kacis', O.Efekt.pan(s.x));
  }
  function vardi(s) {
    const i = M.simgeler.indexOf(s), cop = copBul();
    if (i >= 0) M.simgeler.splice(i, 1);
    if (M.uzerindeki === s) M.uzerindeki = null;
    ses('copGiris', 1, cop ? O.Efekt.pan(cop.x) : 0);
    O.Gezgin.copSimgesi(true);
    if (!cop) return;
    cop.spSurum = -1;
    if (!sakin()) { cop.ol.h += 6; cop.ezY.h += 3; }
  }
  /* --- Simgeyi sürükleyip taşıma (yalnızca menüdeki masaüstü; baslat.js çağırır) ---
     Klasörün üstüne bırakılınca içine girer, kutunun üstüne bırakılınca çöpe gider, boşluğa bırakılınca en yakın göze oturur. */
  let tutulan = null;                      // { s, ofx, ofy, x0, y0, dizili, hedef, etiket }
  ST.tut = function (s, x, y) {
    if (!K || ad || tutulan || s._ucuyor || !varMi(s)) return false;
    const h = hareket.get(s); hareket.delete(s);
    tutulan = { s, ofx: s.x - x, ofy: s.y - y, x0: h ? h.x1 : s.x, y0: h ? h.y1 : s.y, dizili: s.dizili, hedef: null, etiket: null };
    s.titreme = 0; s.gelis = 1; s.secili = true;
    s.dizili = { sut: 0, sat: 0, uyan: 1e9 };                             // fizik karışmasın
    M.simgeler.splice(M.simgeler.indexOf(s), 1); M.simgeler.push(s);      // en üstte çizilsin
    return true;
  };
  ST.surukle = function (x, y) {
    if (!tutulan) return;
    const t = tutulan, s = t.s;
    s.x = Y.sinirla(x + t.ofx, 0, M.W); s.y = Y.sinirla(y + t.ofy, 0, M.H);
    const u = M.uzerindeBul(x, y, s), hedef = u && !u._ucuyor && (u.tip === 'klasor' || u === copBul()) ? u : null;
    if (hedef !== t.hedef) {
      if (t.hedef) t.hedef.secili = false;
      t.hedef = hedef;
      if (hedef) { hedef.secili = true; if (!sakin()) hedef.ol.h += 3; ses('secim', 0, O.Efekt.pan(hedef.x)); }
      if (t.etiket) { t.etiket.remove(); t.etiket = null; }
      if (hedef && !sistemMi(s)) {
        t.etiket = el('div', 'st-tasi'); t.etiket.textContent = hedef.tip === 'klasor' ? T.klasoreKoy.replace('{ad}', () => hedef.ad) : T.copeKoy;
        document.body.appendChild(t.etiket);
      }
    }
    if (t.etiket) {
      const g = t.etiket.offsetWidth, ust = y - t.etiket.offsetHeight - 26;
      t.etiket.style.left = Y.sinirla(x - g / 2, 6, Math.max(6, M.W - g - 6)) + 'px'; t.etiket.style.top = (ust < 6 ? y + 34 : ust) + 'px';
    }
  };
  ST.birak = function (iptal) {
    if (!tutulan) return;
    const t = tutulan, s = t.s; tutulan = null;
    if (t.etiket) t.etiket.remove();
    if (t.hedef) t.hedef.secili = false;
    s.secili = false; s.dizili = t.dizili;
    if (!varMi(s)) return;
    const yerine = () => { if (t.dizili && !sakin()) hareket.set(s, { x0: s.x, y0: s.y, x1: t.x0, y1: t.y0, t: 0, bek: 0 }); else { s.x = t.x0; s.y = t.y0; } };
    if (iptal) { yerine(); return; }
    dursun();
    if (t.hedef && varMi(t.hedef)) {
      if (sistemMi(s)) { yerine(); olmaz(s); return; }
      if (t.hedef.tip !== 'klasor') { sil(s); return; }
      if (!t.hedef._oge && !s._oge && !yerVar()) { yerine(); haber(T.dolu, 'hata'); ses('yetmez'); return; }
      if (!O.Gezgin.klasoreKoy(t.hedef, s, Object.assign({}, ogesi(s)))) { yerine(); haber(T.klasorDolu, 'hata'); ses('yetmez'); return; }
      benim(t.hedef);                                                     // içine bir şey konan hazır klasör artık oyuncunundur, kaybolmaz
      if (!sakin()) { t.hedef.ol.h += 5; t.hedef.ezY.h += 2; }
      ses('copGiris', 1, O.Efekt.pan(t.hedef.x));
      return;
    }
    const g = bosGoz(s.x, s.y, s);
    if (!g) { yerine(); return; }
    s.dizili = { sut: g.sut, sat: g.sat, uyan: Infinity }; s.secili = true;
    if (sakin()) { s.x = g.x; s.y = g.y; } else hareket.set(s, { x0: s.x, y0: s.y, x1: g.x, y1: g.y, t: 0, bek: 0 });
    ses('slaytKay');
  };
  function copuBosalt(s) {
    if (s.tip === 'copkutusubos') { haber(T.copBos); return; }
    ac(s);
    const b = document.querySelector('#ekran-dosya .gz-arac button');   // pencerenin kendi "boşalt" düğmesi: ses ve hareket orada
    if (b && !b.disabled) b.click();
  }
  function ac(s) { secimiBirak(); O.DosyaPenceresi.ac(s.ad, s.tip, s._oge); }

  /* --- Yeniden adlandırma: simgenin altında küçük yazı kutusu --- */
  let ad = null;                           // { s, kutu }
  function adlandir(s) {
    if (ad) adBitir(true);
    secimiBirak(); M.uzerindeki = null;
    const k = el('input', 'st-adkutu'); k.type = 'text'; k.value = s.ad; k.maxLength = A.adEnCok; k.spellcheck = false; k.autocomplete = 'off'; k.setAttribute('aria-label', T.adKutusu); k.enterKeyHint = 'done';
    ad = { s, kutu: k, sabit: s.sabit };
    s.titreme = 0; if (s.dizili) s.dizili.uyan = 1e9; else s.sabit = true;
    document.body.appendChild(k); adYerlestir();
    k.addEventListener('blur', () => adBitir(true));
    k.focus({ preventScroll: true }); k.setSelectionRange(0, sistemMi(s) || s.tip === 'klasor' ? s.ad.length : parcala(s.ad)[0].length);
  }
  function adYerlestir() {
    const { ik, cw } = SG.olculer(), s = ad.s, k = ad.kutu;
    const g = Math.max(cw + 8, DAR() ? 168 : 128), y = s.y + ik / 2 + 3 * SG.olcek;
    k.style.width = g + 'px';
    k.style.left = Y.sinirla(s.x - g / 2, 4, window.innerWidth - g - 4) + 'px'; k.style.top = Math.min(y, M.H - k.offsetHeight - 2) + 'px';
  }
  function adBitir(kaydet) {
    if (!ad) return;
    const { s, kutu, sabit } = ad, yeniAd = ST.adTemizle(kutu.value); ad = null;   // blur ikinci kez çağırır
    kutu.remove(); s.spSurum = -1; s.sabit = sabit; if (s.dizili) s.dizili.uyan = Infinity;
    dursun(); if (varMi(s)) s.secili = true;
    if (!kaydet || yeniAd === s.ad) return;
    if (!yeniAd) { haber(T.adYasak, 'hata'); return; }
    const son = ST.bosAd(yeniAd, adlar(s)), eskiTip = s.tip;
    if (!sistemMi(s) && !s._oge && !yerVar()) { haber(T.dolu, 'hata'); return; }
    if (!sistemMi(s) && s.tip !== 'klasor' && UZ.test(son)) s.tip = SG.tipBul(son);
    if (!sistemMi(s)) {
      const it = benim(s); it.ad = son; it.tip = s.tip;
      if (s.tip !== eskiTip && !it.bos) it.kaynak = son;                  // uzantısı değişti: içeriği de yeni türden olur
    }
    s.ad = son;
    if (!sakin()) s.ezY.h += 1.5;
    ses('secim', 0, O.Efekt.pan(s.x));
  }

  /* --- Masaüstü düzeni --- */
  /* "Büyük" telefonda bütün simgeler sığmıyorsa sığdığı kadar büyür */
  function carpanBul(boy) {
    const c = A.boy[boy]; if (c <= 1) return c;
    const D = O.AYARLAR.dizili, taban = SG.olcek / ST.simgeCarpani, { cw, ch } = SG.olculer(), n = M.simgeler.length;
    const w = cw / SG.olcek + D.aralikX, h = ch / SG.olcek + D.aralikY;
    let k = c;
    for (; k > 1.12; k -= 0.02) { const o = taban * k; if (Math.floor((M.W - 2 * D.kenar * o) / (w * o)) * Math.floor((M.H - 2 * D.kenar * o) / (h * o)) >= n) break; }
    return Math.round(k * 100) / 100;
  }
  function boyDegis(boy) {
    const e = yerler(), eski = SG.olcek;
    boyAdi = boy; ST.simgeCarpani = carpanBul(boy);
    K.boyutla();
    M.simgeler.forEach((s) => { if (!sakin() && !s._ucuyor) s.ol.d = eski / SG.olcek; });
    kaydir(e); dursun();
  }
  function siralaIs(o) {
    tersi = olcut === o ? !tersi : false; olcut = o;
    const l = ST.sirala(M.simgeler.filter((s) => !s._ucuyor), o, tersi);
    M.simgeler.splice(0, M.simgeler.length, ...l, ...ucanlar.map((u) => u.s));
    topla(); ses('slaytKay');
  }
  function hizala() { ST.hizali = !ST.hizali; if (ST.hizali) { topla(); ses('slaytKay'); haber(TS.hizalandi, 'tamam'); } else B.bekle(1.5); }
  function yenile() { M.simgeler.forEach((s) => { if (s.gelisGecikme <= 0 && !s._ucuyor) s.gelisGecikme = 0.09; }); }
  function ayar(sayfa, kutuya) {
    if (U.acikEkran === 'dosya') O.DosyaPenceresi.kapat();
    B.kapa(); U.ayarlarAc();
    if (sayfa) U.ayarSayfa(sayfa);
    if (!kutuya) return;
    setTimeout(() => {                    // Ayarlar kendi ilk odağını verdikten sonra: "Görünüm" kutusuna git ve bir an işaretle
      const f = document.querySelector('#ekran-ayarlar ' + kutuya), r = f && (f.querySelector('input:checked') || f.querySelector('input'));
      if (!f || U.acikEkran !== 'ayarlar') return;
      if (r) r.focus({ preventScroll: true });
      f.scrollIntoView({ block: 'nearest' }); f.classList.add('st-isaret'); setTimeout(() => f.classList.remove('st-isaret'), 1600);
    }, 260);
  }

  /* =============== 4. Menülerin içeriği =============== */
  const fazla = (tanim) => ({ ad: ST._klasik ? T.az : T.fazla, ikon: ST._klasik ? '' : 'st-fazla', kisa: 'Shift+F10', f: () => { ST._klasik = !ST._klasik; menuAc(tanim(), menuNokta.x, menuNokta.y); } });
  function masaMenu() {
    const boy = (b) => ({ ad: T[b], ikon: 'st-' + b, isaret: 'radio', secili: boyAdi === b, f: () => boyDegis(b) });
    const sira = (o) => ({ ad: T[o], isaret: 'radio', secili: olcut === o, kisa: olcut === o ? (tersi ? 'Z – A' : 'A – Z') : '', f: () => siralaIs(o) });
    const sB = sira('boyut'); if (sB.kisa) sB.kisa = tersi ? '9 – 1' : '1 – 9';
    return {
      baslik: T.masa, satirlar: [
        { ad: T.gorunum, ikon: 'g-gorunum', alt: [boy('buyuk'), boy('orta'), boy('kucuk'), null, { ad: TS.hizala, ikon: 'st-hizala', isaret: 'checkbox', secili: ST.hizali, f: hizala }] },
        { ad: T.sirala, ikon: 'g-sirala', alt: [sira('ad'), sira('tur'), sB] },
        { ad: TS.yenile, ikon: 'yenile', f: yenile }, null,
        { ad: T.yapistir, ikon: 'g-yapistir', kisa: 'Ctrl+V', kapali: !panoDolu(), f: yapistir },
        { ad: T.yeni, ikon: 'g-yeni', alt: [{ ad: T.klasor, ikon: 'klasor', f: () => yeni('klasor') }, { ad: T.metin, ikon: 'sayfa', f: () => yeni('metin') }] }, null,
        { ad: T.goruntu, ikon: 'st-ekran', f: () => ayar('goruntu') },
        { ad: T.kisisel, ikon: 'st-firca', f: () => ayar('goruntu', '.gorunum-kutu') },
        { ad: K.tamEkranAcik() ? T.tamCik : TS.tamekran, ikon: 'tamekran', kisa: 'F', f: () => K.tamEkranDegistir() }, null,
        fazla(masaMenu),
      ],
    };
  }
  function simgeMenu(s) {
    const cop = s.tip === 'copkutusu' || s.tip === 'copkutusubos';
    return {
      baslik: Y.doldur(T.simge, { ad: s.ad }),
      ust: [
        { ad: T.kes, ikon: 'g-kes', kisa: 'Ctrl+X', f: () => kes(s) }, { ad: T.kopyala, ikon: 'g-kopyala', kisa: 'Ctrl+C', f: () => kopyala(s) },
        { ad: T.adlandir, kisaAd: T.adlandirKisa, ikon: 'g-adlandir', kisa: 'F2', f: () => adlandir(s) }, { ad: T.sil, ikon: 'g-sil', kisa: 'Del', f: () => sil(s) },
      ],
      satirlar: [{ ad: TS.ac, ikon: 'st-ac', kisa: 'Enter', f: () => ac(s) }]
        .concat(cop ? [{ ad: T.bosalt, ikon: 'cop', f: () => copuBosalt(s) }] : [], [
          { ad: T.ozellik, ikon: 'st-ozellik', kisa: 'Alt+Enter', f: () => ozellikler(s) }, null, fazla(() => simgeMenu(s))]),
    };
  }
  function cubukMenu() {
    const yer = (ad, d) => ({ ad, isaret: 'radio', secili: solda === d, f: () => cubukYeri(d) });
    return {
      baslik: T.cubuk, satirlar: [
        { ad: T.gorevYon, ikon: 'st-gorevyon', f: gorevYoneticisi }, null,
        { ad: T.cubukAyar, ikon: 'st-gorevcubugu', alt: [yer(T.ortada, false), yer(T.solda, true), null, { ad: T.tumAyar, ikon: 'ayarince', f: () => ayar() }] },
      ],
    };
  }
  /* Görev çubuğu simgeleri ortada mı solda mı: eski yerinden yeni yerine kayar */
  function cubukYeri(d) {
    if (d === solda) return;
    const m = document.querySelector('#gorevCubugu .gc-merkez'), x0 = m.getBoundingClientRect().left;
    solda = d; document.body.classList.toggle('gc-solda', d);
    if (sakin() || !m.animate) return;
    m.animate([{ transform: 'translateX(' + (x0 - m.getBoundingClientRect().left) + 'px)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(0.1, 0.9, 0.2, 1)' });
  }

  /* =============== 5. Küçük pencereler =============== */
  const pencereler = {};                   // { ozellik, gorev }: { el, adim }
  function pencereAc(ad2, baslik, ikon) {
    pencereKapat(ad2);
    const w = el('section', 'st-pen st-pen-' + ad2), b = el('header', 'st-pen-bas'), x = el('button', 'st-pen-x');
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', baslik); w.tabIndex = -1;
    x.type = 'button'; x.title = T.oz.kapat; x.setAttribute('aria-label', T.oz.kapat); x.appendChild(O.Ikon.yap('carpi'));
    x.addEventListener('click', () => { ses('pencereKapat'); pencereKapat(ad2); });
    b.append(ikon, el('span', 'st-pen-ad', baslik), x);
    const g = el('div', 'st-pen-govde'); w.append(b, g);
    w.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); });
    // başlıktan tutup taşıma
    let tut = null;
    b.addEventListener('pointerdown', (e) => { if (e.button !== 0 || e.target.closest('button')) return; const r = w.getBoundingClientRect(); tut = { dx: e.clientX - r.left, dy: e.clientY - r.top }; b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', (e) => { if (tut) koy(w, e.clientX - tut.dx, e.clientY - tut.dy); });
    ['pointerup', 'pointercancel'].forEach((t) => b.addEventListener(t, () => { tut = null; }));
    document.body.appendChild(w); pencereler[ad2] = { el: w };
    ses('pencereAc');
    return g;
  }
  function koy(w, x, y) {
    const z = parseFloat(getComputedStyle(w).zoom) || 1, r = w.getBoundingClientRect();
    w.style.left = Y.sinirla(x, 4, Math.max(4, window.innerWidth - r.width - 4)) / z + 'px'; w.style.top = Y.sinirla(y, 4, Math.max(4, altSinir() - r.height)) / z + 'px';
  }
  function pencereKapat(ad2) { const p = pencereler[ad2]; if (p) { delete pencereler[ad2]; p.el.remove(); } }
  const pencereHepsi = () => Object.keys(pencereler).forEach(pencereKapat);

  function boyutYaz(s) {
    const n = (b) => b.toLocaleString('tr', { maximumFractionDigits: 1 });
    if (s.tip === 'bilgisayar') return T.oz.bilgisayarBoyut;
    const kb = ST.boyut(s);
    if (kb === null) {
      if (s.tip === 'copkutusubos') return T.oz.bos;
      const l = O.Gezgin.icindekiler(s);
      return l ? (l.length ? Y.doldur(T.oz.oge, { n: l.length }) : T.oz.bos) : T.oz.bilinmez;
    }
    return kb >= 1048576 ? n(kb / 1048576) + ' GB' : kb >= 1024 ? n(kb / 1024) + ' MB' : n(kb) + ' KB';
  }
  function ikonTuval(tip, b) {
    const t = el('canvas', 'st-tuval'), d = Math.min(3, window.devicePixelRatio || 1); t.width = t.height = Math.round(b * d); t.style.width = t.style.height = b + 'px'; t.setAttribute('aria-hidden', 'true');
    const c = t.getContext('2d'); c.scale(d, d); SG.ikonCiz(c, tip, b);
    return t;
  }
  function ozellikler(s) {
    const g = pencereAc('ozellik', Y.doldur(T.oz.baslik, { ad: s.ad }), ikonTuval(s.tip, 18));
    const sekme = el('div', 'st-oz-sekme'); sekme.appendChild(el('span', '', T.oz.genel));
    const kart = el('div', 'st-oz-kart'), ust = el('div', 'st-oz-ust'); ust.append(ikonTuval(s.tip, 52), el('b', '', s.ad));
    const dl = el('dl'), notlar = T.notlar[s.tip] || T.notlar.diger, h = O.Dosya ? O.Dosya.karma(ogesi(s).kaynak) : 0;
    [[T.oz.tur, turu(s)], [T.oz.konum, s.dizili ? T.oz.yer : T.oz.yerDagin], [T.oz.boyut, boyutYaz(s)], [T.oz.not, notlar[Math.abs(h) % notlar.length]]]
      .forEach((x, i) => { const r = el('div', i === 3 ? 'st-oz-not' : ''); r.append(el('dt', '', x[0]), el('dd', '', x[1])); dl.appendChild(r); });
    kart.append(ust, dl);
    const alt = el('div', 'st-pen-alt'), t = el('button', 'st-tamam', T.oz.tamam); t.type = 'button'; t.addEventListener('click', () => { ses('arayuzTik'); pencereKapat('ozellik'); }); alt.appendChild(t);
    g.append(sekme, kart, alt);
    const w = pencereler.ozellik.el;
    if (DAR()) koy(w, (window.innerWidth - w.offsetWidth) / 2, (altSinir() - w.offsetHeight) / 2); else koy(w, menuNokta.x + 14, menuNokta.y - 60);
    t.focus({ preventScroll: true });
  }

  /* Görev Yöneticisi: masaüstünün dağınıklığı (canlı) ve oyuncunun gerçek sayılarından kısa liste */
  const dagin = () => { const l = M.simgeler.filter((s) => !s._ucuyor), y = l.filter((s) => !s.dizili).length; return { y, d: l.length - y, o: l.length ? y / l.length : 0 }; };
  ST.sayilar = function (v) {
    const k = v.kaos || {}, i = k.istatistik || {}, f = v.firtina || {}, s = v.serbest || {}, n = (x) => (x || 0).toLocaleString('tr'), G = T.gy.satir;
    return [['cop', G.cop, n(O.Kayit.toplamCop(v))], ['kaos', G.bolum, n(k.enYuksekBolum || k.bolum)], ['basarim', G.kaos, n(k.rekorPuan)], ['firtina', G.firtina, n(f.rekor)],
      ['st-virus', G.virus, n(i.patlatilanVirus)], ['st-yildiz', G.kombo, n(Math.max(i.enBuyukKombo || 0, s.enBuyukKombo || 0))], ['st-saat', G.sure, O.Dogus && O.Dogus.sureYazi ? O.Dogus.sureYazi(k.oynananSure || 0) : n(Math.round((k.oynananSure || 0) / 60))]];
  };
  function gorevYoneticisi() {
    const N = 'http://www.w3.org/2000/svg', G = T.gy, g = pencereAc('gorev', T.gorevYon, O.Ikon.yap('st-gorevyon'));
    const ust = el('div', 'st-gy-ust'), yz = el('b', 'st-gy-yuzde'), alt = el('small', '');
    const bs = el('div', 'st-gy-bas'); bs.append(el('span', '', G.daginik), yz);
    const grafik = el('div', 'st-gy-grafik'), svg = document.createElementNS(N, 'svg'), alan = document.createElementNS(N, 'path'), cizgi = document.createElementNS(N, 'path');
    svg.setAttribute('viewBox', '0 0 100 40'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true'); alan.setAttribute('class', 'st-gy-alan'); cizgi.setAttribute('class', 'st-gy-cizgi'); svg.append(alan, cizgi); grafik.appendChild(svg);
    ust.append(bs, grafik, alt);
    const dl = el('dl', 'st-gy-liste');
    ST.sayilar(O.Kayit.veri).forEach((x) => { const r = el('div'), dt = el('dt'); if (O.Ikon.var(x[0])) dt.appendChild(O.Ikon.yap(x[0])); dt.appendChild(el('span', '', x[1])); r.append(dt, el('dd', '', x[2])); dl.appendChild(r); });
    const dip = el('div', 'st-pen-alt'), t = el('button', 'st-tamam', G.sonlandir); t.type = 'button'; dip.appendChild(t);
    t.addEventListener('click', () => { topla(); ses('slaytKay'); haber(G.bitti, 'tamam'); });
    g.append(ust, dl, dip);
    const nokta = [], p = pencereler.gorev; let say = 0;
    p.adim = (dt) => {
      say -= dt; if (say > 0) return; say = A.gorevAra;
      const d = dagin(); nokta.push(d.o); if (nokta.length > A.gorevNokta) nokta.shift();
      yz.textContent = '%' + Math.round(d.o * 100); alt.textContent = Y.doldur(G.yuzen, { n: d.y, d: d.d });
      const l = nokta.map((o, i) => (100 - (nokta.length - 1 - i) * 100 / (A.gorevNokta - 1)).toFixed(2) + ' ' + (38.500 - o * 37).toFixed(2)), yol = 'M' + l.join('L');
      cizgi.setAttribute('d', yol); alan.setAttribute('d', yol + 'L100 40L' + l[0].split(' ')[0] + ' 40Z');
      t.disabled = !d.y;
    };
    p.adim(0);
    const w = p.el; koy(w, (window.innerWidth - w.offsetWidth) / 2, Math.max(4, (altSinir() - w.offsetHeight) / 2));
    w.focus({ preventScroll: true });
  }

  /* =============== 6. Açma: sağ tık, basılı tutma, klavye =============== */
  const CUBUKTA = [null, 'menu', 'dosya', 'ayarlar', 'magaza', 'basarimlar', 'nasil', 'gizlilik', 'serbest', 'kalici', 'kayit'];
  let uzun = null, uzunAn = -1e9, sonTur = 'mouse';
  const kilitli = () => !!document.querySelector('.kilit:not([hidden]), .perde');
  function yeri(t) {
    if (!K || K.durum !== 'menu' || !t || !t.closest) return null;
    const e = U.acikEkran || null;
    if (t.closest('#gorevCubugu')) return CUBUKTA.indexOf(e) >= 0 ? 'cubuk' : null;
    return (t === K.tuval || (t.closest('#ekran-menu') && !t.closest('#basPanel'))) && (!e || B.acik()) ? 'masa' : null;
  }
  /* e: contextmenu olayı ya da { clientX, clientY, target, klavye }. Menü açıldıysa true */
  ST.ac = function (e) {
    if (e.type === 'contextmenu' && performance.now() - uzunAn < 800) return true;   // basılı tutma ya da menü tuşu zaten açtı
    uzunIptal();
    const y = yeri(e.target); if (!y) { kapat(); return false; }
    if (ad) adBitir(true);
    ST._klasik = false; hedef = null;
    if (O.Panel) O.Panel.kapat();
    if (y === 'cubuk') { menuAc(cubukMenu(), e.clientX, altSinir() - 400, e.klavye); const m = panolar[0].el; menuNokta.y = altSinir() - m.getBoundingClientRect().height; yerlestir(m, menuNokta.x, menuNokta.y); return true; }
    B.kapa(); B.masaIptal();
    const p = K.konum(e), s = e.simge || M.uzerindeBul(p.x, p.y);
    sonNokta = { x: p.x, y: p.y };
    secimiBirak();
    if (s && !s._ucuyor) { s.secili = true; hedef = s; }
    menuAc(hedef ? simgeMenu(hedef) : masaMenu(), e.clientX, e.clientY, e.klavye);
    return true;
  };
  function uzunIptal() { if (uzun) { clearTimeout(uzun.z); uzun = null; } }
  /* Bu basış yalnızca bir menüyü/yazı kutusunu kapattı mı ya da küçük bir pencere açık mı? (öyleyse Başlat açılmasın; baslat.js sorar) */
  ST.kapandi = (e) => e.timeStamp === kapanisAni || Object.keys(pencereler).length > 0;

  /* Masaüstündeki simgeler arasında ok tuşlarıyla gezinme: o yöndeki en yakın simge */
  function okla(t) {
    const s = secili(), l = M.simgeler.filter((x) => x !== s && !x._ucuyor && x.gelisGecikme <= 0);
    if (!l.length) return;
    let en = null, eu = Infinity;
    if (!s) en = M.simgeler[0];
    else {
      const yx = t === 'ArrowRight' ? 1 : t === 'ArrowLeft' ? -1 : 0, yy = t === 'ArrowDown' ? 1 : t === 'ArrowUp' ? -1 : 0;
      l.forEach((x) => { const dx = x.x - s.x, dy = x.y - s.y, ileri = dx * yx + dy * yy, yan = Math.abs(dx * yy) + Math.abs(dy * yx); if (ileri < 6) return; const u = ileri + yan * 3; if (u < eu) { eu = u; en = x; } });
    }
    if (!en) return;
    secimiBirak(); en.secili = true; ses('secim', 0, O.Efekt.pan(en.x));
  }
  function masaTus(e) {
    const t = e.key, k = t.toLowerCase(), s = secili(), ctrl = e.ctrlKey || e.metaKey;
    let f = null;
    if (t === 'ContextMenu' || (t === 'F10' && e.shiftKey)) {
      f = () => { const x = s ? s.x : M.W * 0.4, y = s ? s.y + 12 : M.H * 0.35; ST.ac({ clientX: x, clientY: y, target: K.tuval, klavye: true, simge: s }); uzunAn = performance.now(); };
    } else if (ctrl) { if (s && k === 'x') f = () => kes(s); else if (s && k === 'c') f = () => kopyala(s); else if (k === 'v' && panoDolu()) f = () => { sonNokta = s ? { x: s.x, y: s.y } : { x: 0, y: 0 }; yapistir(); }; }
    else if (/^Arrow/.test(t)) f = () => okla(t);
    else if (s && t === 'Enter') f = () => { if (e.altKey) { menuNokta = { x: s.x, y: s.y }; ozellikler(s); } else ac(s); };
    else if (s && t === 'F2') f = () => adlandir(s);
    else if (s && t === 'Delete') f = () => sil(s);
    if (!f) return;
    e.preventDefault(); e.stopImmediatePropagation(); f();
  }

  ST.hazirla = function () {
    if (K || !O.Baslat) return;
    K = O.Cekirdek; M = O.Masaustu; U = O.Arayuz; B = O.Baslat; SG = O.Simgeler;
    KL().yukle(); O.Gezgin.yenidenOku();
    window.addEventListener('keydown', (e) => {
      if (ad && e.target === ad.kutu) {
        if (e.key === 'Enter') { e.preventDefault(); adBitir(true); } else if (e.key === 'Escape') { e.preventDefault(); adBitir(false); }
        e.stopImmediatePropagation(); return;
      }
      if (panolar.length) { menuTus(e); return; }
      if (K.durum !== 'menu' || kilitli()) return;
      const od = document.activeElement, pen = Object.keys(pencereler).find((p) => pencereler[p].el.contains(od)) || Object.keys(pencereler).pop();
      if (e.key === 'Escape' && pen && !U.acikEkran) { e.preventDefault(); e.stopImmediatePropagation(); pencereKapat(pen); return; }
      if (!U.acikEkran && !(O.Panel && O.Panel.acik()) && (!od || od === document.body)) masaTus(e);
    }, true);
    window.addEventListener('pointerdown', (e) => {
      sonTur = e.pointerType || 'mouse';
      if (panolar.length && !(e.target.closest && e.target.closest('.st-menu'))) { kapat(); kapanisAni = e.timeStamp; }
      if (ad && e.target !== ad.kutu) { adBitir(true); kapanisAni = e.timeStamp; }
      uzunIptal();
      if (sonTur === 'mouse' || !e.isPrimary || kilitli() || !yeri(e.target)) return;
      const h = e.target;
      uzun = { id: e.pointerId, x: e.clientX, y: e.clientY };
      uzun.z = setTimeout(() => {
        const u = uzun; uzun = null;
        if (ST.ac({ clientX: u.x, clientY: u.y, target: h })) { uzunAn = performance.now(); tikYut(); }
      }, A.uzunBas);
    }, true);
    window.addEventListener('pointermove', (e) => { imlec.x = e.clientX; imlec.y = e.clientY; if (uzun && e.pointerId === uzun.id && Math.hypot(e.clientX - uzun.x, e.clientY - uzun.y) > A.uzunKayma) uzunIptal(); }, true);
    ['pointerup', 'pointercancel'].forEach((t) => window.addEventListener(t, uzunIptal, true));
    window.addEventListener('resize', () => { hareket.clear(); kapat(); Object.keys(pencereler).forEach((p) => { const r = pencereler[p].el.getBoundingClientRect(); koy(pencereler[p].el, r.left, r.top); }); });
    window.addEventListener('blur', kapat);
  };
  /* Basılı tutunca menü açıldı: parmak kalkınca ne alttaki düğmeye ne de parmağın altına gelen menü satırına basılsın */
  function tikYut() {
    const f = (e) => { e.preventDefault(); e.stopPropagation(); };
    window.addEventListener('click', f, true);
    const bitir = () => setTimeout(() => window.removeEventListener('click', f, true), 60);
    window.addEventListener('pointerup', bitir, { once: true, capture: true }); window.addEventListener('pointercancel', bitir, { once: true, capture: true });
  }

  /* =============== 7. Her karede (baslat.js → B.adim) ve temizlik =============== */
  /* Görüntüsü değişen simgeler: kesilen soluk, adı yazılan yazısız çizilir */
  function ozelGoruntu(s, tur) {
    if (s.spSurum === SG.surum && s.sp && s.sp === s._stSp) return;
    const o = SG.al(s.tip, s.ad, s.tur), t = document.createElement('canvas'); t.width = o.c.width; t.height = o.c.height;
    const c = t.getContext('2d');
    if (tur === 'soluk') { c.globalAlpha = 0.45; c.drawImage(o.c, 0, 0); }
    else { const h = Math.round((o.ikY + o.ik) * o.c.height / o.ch); c.drawImage(o.c, 0, 0, o.c.width, h, 0, 0, o.c.width, h); }
    s.sp = s._stSp = Object.assign({}, o, { c: t }); s.spSurum = SG.surum;
  }
  let kesikGorunen = null;
  ST.adim = function (dt) {
    if (!K) return;
    hareket.forEach((h, s) => {
      if (!s.dizili || !varMi(s)) { hareket.delete(s); return; }
      if (h.bek > 0) { h.bek -= dt; s.x = h.x0; s.y = h.y0; return; }
      h.t = Math.min(1, h.t + dt / A.tasimaSure); const k = Y.e.disKub(h.t);
      s.x = h.x0 + (h.x1 - h.x0) * k; s.y = h.y0 + (h.y1 - h.y0) * k;
      if (h.t >= 1) hareket.delete(s);
    });
    if (ucanlar.length) {
      const cop = copBul(), hx = cop ? cop.x : 0, hy = cop ? cop.y : M.H;
      ucanlar = ucanlar.filter((u) => {
        u.t = Math.min(1, u.t + dt / A.ucusSure);
        const k = u.t * u.t * (3 - 2 * u.t), yay = Math.min(150, 40 + Math.hypot(hx - u.x0, hy - u.y0) * 0.22);
        u.s.x = u.x0 + (hx - u.x0) * k; u.s.y = u.y0 + (hy - u.y0) * k - Math.sin(k * Math.PI) * yay;
        u.s.ol.d = 1 + 0.18 * Math.sin(Math.min(1, u.t * 3) * Math.PI) - 0.72 * k; u.s.ol.h = 0;
        if (u.t < 1) return true;
        vardi(u.s); return false;
      });
    }
    // kesilen simge yapıştırılana kadar soluk durur
    if (kesikGorunen && kesikGorunen !== kesik) kesikGorunen.spSurum = -1;
    kesikGorunen = kesik; if (kesik) { if (varMi(kesik)) ozelGoruntu(kesik, 'soluk'); else panoSil(); }
    if (ad) { if (!varMi(ad.s)) adBitir(false); else { ozelGoruntu(ad.s, 'adsiz'); adYerlestir(); } }
    if (ST.hizali && !M.kutu.aktif && !tutulan) {     // hizalı tut: dağılan simge bir süre sonra yerine döner
      if (M.simgeler.every((s) => s.dizili)) toplaSayac = A.toplaBekle; else if ((toplaSayac -= dt) <= 0) topla();
    }
    for (const p in pencereler) { if (U.acikEkran) { pencereHepsi(); break; } if (pencereler[p].adim) pencereler[p].adim(dt); }
  };
  /* Menü ya da ad kutusu açıkken simgeler kopmaz */
  ST.beklesin = () => ST.hizali || panolar.length > 0 || !!ad || !!tutulan;

  /* Oyuna geçerken: açık menü ve pencereler kapanır */
  ST.temizle = function () { if (!K) return; ST.birak(true); kapat(); uzunIptal(); if (ad) { const a = ad; ad = null; a.kutu.remove(); } pencereHepsi(); };
  /* Oyuncunun kayıtlı simgelerini masaüstüne diz: sistem simgelerinden hemen sonra dururlar */
  function kayitlilariKoy() {
    const l = KL().veri.masa; if (!l.length) return;
    const sis = M.simgeler.filter(sistemMi), benimkiler = l.map((it) => {
      const s = M.yeniSimge({ ad: it.ad, tip: it.tip }); s._oge = it;
      if (!sakin()) { s.gelis = 0; s.gelisGecikme = Math.random() * 0.2; }
      return s;
    });
    const alinan = new Set(l.map((x) => kucult(x.ad))), g = M.izgara(4 + l.length), sigan = Math.max(0, g.sut * g.sat - sis.length - benimkiler.length);
    const obur = M.simgeler.filter((s) => !sistemMi(s) && !alinan.has(kucult(s.ad))).slice(0, sigan);
    M.simgeler.length = 0; M.simgeler.push(...sis, ...benimkiler, ...obur);
    M.diz(M.simgeler, { sirali: true });
  }
  /* Çöpten geri gelen ya da Not Defteri'nden kaydedilen dosya masaüstüne konur (oyun sırasında yalnızca kaydedilir, menüde görünür) */
  ST.masayaKoy = function (it) {
    const mevcut = KL().veri.masa.map((x) => x.ad).concat(M && K.durum === 'menu' ? adlar() : []);
    it.ad = ST.bosAd(it.ad, mevcut);
    if (!M || K.durum !== 'menu') { KL().veri.masa.push(it); KL().degisti(); return it.ad; }
    const s = M.yeniSimge({ ad: it.ad, tip: it.tip }), g = bosGoz(M.W / 2, M.H / 2);
    s._oge = it; benim(s); s.x = g ? g.x : M.W / 2; s.y = g ? g.y : M.H / 2;
    if (g) s.dizili = { sut: g.sut, sat: g.sat, uyan: Infinity };
    s.gelis = sakin() ? 1 : 0; M.simgeler.push(s); dursun();
    return it.ad;
  };
  /* Masaüstünde duran hazır dosyaya yazı kaydedildi: artık oyuncunundur, kaybolmaz */
  ST.sahiplen = function (ad_) { const s = M && K.durum === 'menu' && M.simgeler.find((x) => x.ad === ad_ && !sistemMi(x)); if (s && !s._oge && yerVar()) benim(s); };

  /* Menüye dönünce: masaüstü yeniden kuruldu; oyuncunun ekledikleri geri konur, gerisi unutulur */
  ST.sifirla = function () {
    if (!K) return;
    ST.temizle();
    hareket.clear(); ucanlar = []; panoSil(); kesikGorunen = null; olcut = null; tersi = false; boyAdi = 'orta'; ST.hizali = false;
    O.Gezgin.copTazele();
    solda = false; document.body.classList.remove('gc-solda');
    if (ST.simgeCarpani !== 1) { ST.simgeCarpani = 1; K.boyutla(); }
    kayitlilariKoy();
  };
  /* Galeri kartı için: verilen simgeyi çöpe uçur */
  ST._sil = (s) => sil(s);
})();
