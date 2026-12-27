/* =====================================================================
   Masaüstü Kaosu – PENCERE HAREKETLERİ VE YERLEŞTİRME
   Pencereyi başlığından taşıma, ekran kenarına yaslama (yarım, çeyrek, tam),
   kenarından tutup boyutlandırma, büyüt düğmesindeki düzen kutucuğu ve görev
   çubuğundaki önizleme kutucuğu. Hepsi yalnızca fareli geniş ekranda çalışır;
   telefonda pencereler ortada durur. Sayılar: ayarlar.js → yerlesim.

   Bir uygulama penceresinin dört hâli vardır:
     doğal   : ortada, içeriği kadar; taşındıysa pen._dx / _dy
     elle    : pen._kutu = { x, y, w, h } (ekran pikseli, elle boyutlandırıldı)
     yaslı   : pen._yas = bölge adı; ekran boyu değişince kendiliğinden uyar
     büyük   : 'buyuk' sınıfı (masaustu.css)
   Yaslı ya da büyük pencere eski boyuna inince önceki doğal / elle hâline döner.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun = window.Oyun || {};
  const YL = O.Yerlesim = {};
  const HR = O.AYARLAR.yerlesim, S = (v, a, b) => O.Y.sinirla(v, a, Math.max(a, b));
  const T = () => O.METIN.yerlesim;

  /* Bölgeler: ekranın hangi parçası [sol, üst, genişlik, yükseklik] */
  const B = YL.BOLGE = {
    sol: [0, 0, 1 / 2, 1], sag: [1 / 2, 0, 1 / 2, 1],
    solust: [0, 0, 1 / 2, 1 / 2], sagust: [1 / 2, 0, 1 / 2, 1 / 2], solalt: [0, 1 / 2, 1 / 2, 1 / 2], sagalt: [1 / 2, 1 / 2, 1 / 2, 1 / 2],
    solgenis: [0, 0, 2 / 3, 1], sagdar: [2 / 3, 0, 1 / 3, 1], soldar: [0, 0, 1 / 3, 1], saggenis: [1 / 3, 0, 2 / 3, 1],
  };
  /* Büyüt düğmesinde çıkan düzenler */
  const DUZEN = [['sol', 'sag'], ['solgenis', 'sagdar'], ['soldar', 'saggenis'], ['solust', 'sagust', 'solalt', 'sagalt']];

  /* ---------- Hesaplar (ekrana dokunmaz; testler bunları dener) ---------- */
  YL.bolgeBul = function (x, y, W, H) {
    const p = HR.kenarPay, sol = x <= p, sag = x >= W - p;
    if (sol || sag) return (sol ? 'sol' : 'sag') + (y < H * HR.kosePay ? 'ust' : y > H * (1 - HR.kosePay) ? 'alt' : '');
    return y <= p ? 'tam' : '';
  };
  YL.bolgeKutusu = function (ad, W, H) {
    const b = B[ad] || [0, 0, 1, 1], x = Math.round(b[0] * W), y = Math.round(b[1] * H);
    return { x, y, w: Math.round((b[0] + b[2]) * W) - x, h: Math.round((b[1] + b[3]) * H) - y };
  };
  /* Elle ayarlanan kutuyu ekrana sığdır: ekran küçülünce dışarıda kalmaz */
  YL.sigdir = function (k, W, H) {
    const w = Math.min(k.w, W), h = Math.min(k.h, H);
    return { x: S(k.x, 0, W - w), y: S(k.y, 0, H - h), w, h };
  };
  /* Kenardan çekince yeni kutu. yon: k (üst), g (alt), d (sağ), b (sol) harflerinden oluşur */
  YL.cek = function (k, yon, dx, dy, W, H) {
    const enW = Math.min(HR.enAzGen, W), enH = Math.min(HR.enAzYuk, H), r = { x: k.x, y: k.y, w: k.w, h: k.h };
    if (yon.indexOf('d') >= 0) r.w = S(k.w + dx, enW, W - k.x);
    if (yon.indexOf('g') >= 0) r.h = S(k.h + dy, enH, H - k.y);
    if (yon.indexOf('b') >= 0) { r.x = S(k.x + dx, 0, k.x + k.w - enW); r.w = k.x + k.w - r.x; }
    if (yon.indexOf('k') >= 0) { r.y = S(k.y + dy, 0, k.y + k.h - enH); r.h = k.y + k.h - r.y; }
    return r;
  };

  /* ---------- Ekran ---------- */
  const fareli = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : { matches: false };
  YL.genis = () => fareli.matches && window.innerWidth > HR.genisEkran && window.innerHeight > HR.genisYuk;
  const alan = () => ({ W: window.innerWidth, H: window.innerHeight - O.Cekirdek.gcYuk() });
  const olcek = (el) => parseFloat(getComputedStyle(el).zoom) || 1;   // "Büyük yazı" pencereyi büyütür: pikseller buna bölünür
  const penceresi = (ek) => ek.querySelector('.pencere');

  /* Pencerenin hâlini ekrana yaz. ham: sürüklerken kutu ekrana sığdırılmaz, fareyi izler */
  function uygula(pen, ham) {
    const buyuk = pen.classList.contains('buyuk'), { W, H } = alan(), k = olcek(pen);
    const kutu = buyuk || !YL.genis() ? null : pen._yas ? YL.bolgeKutusu(pen._yas, W, H) : pen._kutu ? (ham ? pen._kutu : YL.sigdir(pen._kutu, W, H)) : null;
    pen.classList.toggle('yr-yerli', !!kutu);
    pen.classList.toggle('yr-yasli', !!kutu && !!pen._yas);
    if (kutu) {
      pen.style.setProperty('--yr-w', (kutu.w / k).toFixed(2) + 'px');
      pen.style.setProperty('--yr-h', (kutu.h / k).toFixed(2) + 'px');
      pen.style.translate = (kutu.x / k).toFixed(2) + 'px ' + (kutu.y / k).toFixed(2) + 'px';
      pen._son = kutu;
    } else pen.style.translate = !buyuk && (pen._dx || pen._dy) ? pen._dx.toFixed(1) + 'px ' + pen._dy.toFixed(1) + 'px' : '';
    pen.classList.toggle('yr-dar', !!kutu && kutu.w / k < HR.darGen);
    const b = pen.querySelector('.pb-buyut');
    if (b && b._buyuk !== buyuk) {
      const m = O.METIN;
      b._buyuk = buyuk; b.textContent = ''; b.appendChild(O.Ikon.yap(buyuk ? 'eskiboy' : 'buyut'));
      b.setAttribute('aria-label', buyuk ? m.eskiBoy : m.buyut);
      if (b.title) b.title = b.getAttribute('aria-label');
    }
  }

  /* Pencere yeni yerindedir; görüntüsü eski yerinden (a) oraya akar */
  function akit(pen, a) {
    if (!pen.animate || !a.width || O.Efekt.azaltilmis()) return;
    const b = pen.getBoundingClientRect(), k = olcek(pen);
    const x = (a.left + a.width / 2 - b.left - b.width / 2) / k, y = (a.top + a.height / 2 - b.top - b.height / 2) / k;
    const h = pen._gecis = pen.animate([{ transform: 'translate(' + x + 'px, ' + y + 'px) scale(' + a.width / b.width + ', ' + a.height / b.height + ')' }, { transform: 'none' }],
      { duration: HR.gecisMs, easing: 'cubic-bezier(0.1, 0.9, 0.2, 1)' });
    h.onfinish = () => { if (pen._gecis === h) pen._gecis = null; };
  }
  const gecisSil = (pen) => { if (pen._gecis) { pen._gecis.cancel(); pen._gecis = null; } };
  function gecis(pen, degistir) {
    const a = pen.getBoundingClientRect();
    gecisSil(pen); degistir(); uygula(pen); akit(pen, a);
  }

  YL.buyut = function (pen) {
    duzenKapat();
    gecis(pen, () => { pen._yas = null; pen.classList.toggle('buyuk'); });
  };
  YL.yasla = function (pen, bolge) {
    if (bolge !== 'tam' && !YL.genis()) return;
    gecis(pen, () => { pen._yas = bolge === 'tam' ? null : bolge; pen.classList.toggle('buyuk', bolge === 'tam'); });
  };

  /* ---------- Başlıktan taşıma ve kenara yaslama ---------- */
  let tut = null;        // sürüklenen pencere
  function tasima(ek, bas, pen, uygulama) {
    bas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.pointerType === 'touch' || ek._yon || e.target.closest('button, input')) return;
      if (pen.classList.contains('buyuk') && !YL.genis()) return;
      const r = pen.getBoundingClientRect();
      tut = { ek, pen, id: e.pointerId, x: e.clientX, y: e.clientY, r, k: olcek(pen), dx: pen._dx || 0, dy: pen._dy || 0, bolge: '' };
      if (uygulama && YL.genis()) tut.yaslar = true;
      try { bas.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    });
    bas.addEventListener('pointermove', (e) => {
      if (!tut || tut.pen !== pen || e.pointerId !== tut.id) return;
      const p = tut;
      if (!p.oynadi) {
        const yerinde = pen.classList.contains('buyuk') || pen._yas;
        if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < (yerinde ? HR.cekmePay : 2)) return;
        p.oynadi = true; duzenKapat();
        pen.classList.add('yr-tutuluyor');
        if (yerinde) yerindenCikar(p); else gecisSil(pen);
        if (pen._kutu) pen._kutu = { x: p.r.left, y: p.r.top, w: p.r.width, h: p.r.height };
        p.ilk = pen._kutu ? { x: p.r.left, y: p.r.top } : { dx: p.dx, dy: p.dy };
      }
      const alt = alan().H - 34;
      const dx = S(e.clientX - p.x, HR.tutmaPay - p.r.right, window.innerWidth - HR.tutmaPay - p.r.left), dy = S(e.clientY - p.y, -p.r.top, Math.max(0, alt - p.r.top));
      if (pen._kutu) { pen._kutu.x = p.r.left + dx; pen._kutu.y = p.r.top + dy; }
      else { pen._dx = p.dx + dx / p.k; pen._dy = p.dy + dy / p.k; }
      uygula(pen, true);
      if (p.yaslar) onizle(p, YL.bolgeBul(e.clientX, e.clientY, window.innerWidth, alan().H));
    });
    const birak = (e) => {
      if (!tut || tut.pen !== pen || e.pointerId !== tut.id) return;
      const p = tut, bolge = e.type === 'pointerup' ? p.bolge : '';
      tasimaBitir();
      // yaslanan pencere eski boyuna inince ekranın kenarında değil, tutulduğu yerde açılsın
      if (bolge) { YL.yasla(pen, bolge); if (pen._kutu) Object.assign(pen._kutu, p.ilk); else { pen._dx = p.ilk.dx; pen._dy = p.ilk.dy; } }
    };
    bas.addEventListener('pointerup', birak);
    bas.addEventListener('pointercancel', birak);
    if (uygulama) bas.addEventListener('dblclick', (e) => { if (YL.genis() && !e.target.closest('button, input')) YL.buyut(pen); });
  }
  function tasimaBitir() {
    if (!tut) return;
    onizle(tut, ''); tut.pen.classList.remove('yr-tutuluyor'); tut = null;
  }
  /* Büyük ya da yaslı pencere başlıktan çekilince eski boyuna iner; fare başlığın aynı oranındaki yerinde kalır */
  function yerindenCikar(p) {
    const pen = p.pen, eski = p.r, oran = (p.x - eski.left) / eski.width, pay = Math.min(p.y - eski.top, 30);
    gecisSil(pen);
    pen.classList.remove('buyuk'); pen._yas = null; pen._dx = pen._dy = 0; uygula(pen);
    const r = pen.getBoundingClientRect(), sol = p.x - r.width * oran, ust = p.y - pay;
    p.dx = (sol - r.left) / p.k; p.dy = (ust - r.top) / p.k;
    p.r = { left: sol, top: ust, right: sol + r.width, bottom: ust + r.height, width: r.width, height: r.height };
    if (pen._kutu) pen._kutu = { x: sol, y: ust, w: r.width, h: r.height }; else { pen._dx = p.dx; pen._dy = p.dy; }
    uygula(pen, true); akit(pen, eski);
  }

  /* Bırakınca pencerenin gideceği yer: yarı saydam alan */
  function onizle(p, bolge) {
    if (p.bolge === bolge) return;
    p.bolge = bolge;
    let el = p.ek.querySelector('.yr-alan');
    if (!bolge) { if (el) el.classList.remove('var'); return; }
    if (!el) { el = document.createElement('div'); el.className = 'yr-alan'; el.setAttribute('aria-hidden', 'true'); p.ek.insertBefore(el, p.ek.firstChild); }
    const { W, H } = alan(), b = YL.bolgeKutusu(bolge, W, H), yaz = (x, y, w, h) => { el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.width = w + 'px'; el.style.height = h + 'px'; };
    if (!el.classList.contains('var')) {       // alan pencerenin altından büyüyerek gelsin
      const r = p.pen.getBoundingClientRect(), sol = Math.max(8, r.left), ust = Math.max(8, r.top);
      el.style.transition = 'none'; yaz(sol, ust, Math.min(r.right, W - 8) - sol, Math.min(r.bottom, H - 8) - ust); void el.offsetWidth; el.style.transition = '';
      el.classList.add('var');
    }
    yaz(b.x + 8, b.y + 8, b.w - 16, b.h - 16);
  }

  /* ---------- Kenar ve köşeden boyutlandırma ---------- */
  function kenarBul(pen, e) {
    if (e.pointerType === 'touch' || !YL.genis() || pen.classList.contains('buyuk')) return '';
    const r = pen.getBoundingClientRect(), x = e.clientX, y = e.clientY, d = HR.tutamak, i = HR.tutamakIc, kose = 16;
    if (x < r.left - d || x > r.right + d || y < r.top - d || y > r.bottom + d) return '';
    const sol = x < r.left + i, sag = x > r.right - i, ust = y < r.top + i, alt = y > r.bottom - i;
    if (!sol && !sag && !ust && !alt) return '';
    const icinde = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    if (icinde && e.target.closest('button, input, a, select, textarea')) return '';     // kapat düğmesinin kenarı da düğmedir
    const dik = ust || ((sol || sag) && y < r.top + kose) ? 'k' : alt || ((sol || sag) && y > r.bottom - kose) ? 'g' : '';
    const yan = sol || ((ust || alt) && x < r.left + kose) ? 'b' : sag || ((ust || alt) && x > r.right - kose) ? 'd' : '';
    return dik + yan;
  }
  function boyutlama(ek, pen) {
    let p = null;
    const imlec = (yon) => { if (ek._yon === yon) return; ek._yon = yon; if (yon) ek.setAttribute('data-cek', yon); else ek.removeAttribute('data-cek'); };
    ek.addEventListener('pointermove', (e) => {
      if (tut) return;
      if (!p) { if (!e.buttons) imlec(kenarBul(pen, e)); return; }
      if (e.pointerId !== p.id) return;
      const { W, H } = alan();
      pen._kutu = YL.cek(p.r, p.yon, e.clientX - p.x, e.clientY - p.y, W, H);
      uygula(pen, true);
    });
    ek.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const yon = kenarBul(pen, e);
      if (!yon) {
        // yerleştirilmiş pencerenin yanındaki boşluğa basmak onu kapatmasın (dosya penceresi ortadayken dışına basınca kapanır)
        if (e.target === ek && pen.classList.contains('yr-yerli')) e.stopImmediatePropagation();
        return;
      }
      e.preventDefault(); e.stopImmediatePropagation();
      gecisSil(pen);
      const q = pen.getBoundingClientRect(), r = { x: q.left, y: q.top, w: q.width, h: q.height };
      pen._yas = null; pen._kutu = r; pen._dx = pen._dy = 0;
      p = { id: e.pointerId, yon, x: e.clientX, y: e.clientY, r };
      imlec(yon); uygula(pen, true); duzenKapat();
      pen.classList.add('yr-tutuluyor');
      try { ek.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    }, true);
    ek._cekBirak = () => { p = null; imlec(''); pen.classList.remove('yr-tutuluyor'); };
    const birak = (e) => { if (p && e.pointerId === p.id) ek._cekBirak(); };
    ek.addEventListener('pointerup', birak);
    ek.addEventListener('pointercancel', birak);
    ek.addEventListener('pointerleave', () => { if (!p) imlec(''); });
  }

  /* ---------- Büyüt düğmesindeki düzen kutucuğu ---------- */
  let duzen = null, duzenT = 0, duzenTus = null;
  function duzenKapat(odak) {
    clearTimeout(duzenT);
    if (!duzen) return;
    const t = duzenTus; duzen.remove(); duzen = null; duzenTus = null;
    if (t) { t.setAttribute('aria-expanded', 'false'); if (odak) t.focus({ preventScroll: true }); }
  }
  function duzenAc(ek, pen, tus, klavye) {
    clearTimeout(duzenT);
    if (duzen || tut || !YL.genis() || !ek.classList.contains('acik')) return;
    const k = duzen = document.createElement('div'); duzenTus = tus;
    k.className = 'yr-duzen'; k.setAttribute('role', 'group'); k.setAttribute('aria-label', T().duzenler);
    for (const d of DUZEN) {
      const g = document.createElement('div'); g.className = 'yr-kucuk-ekran';
      for (const ad of d) {
        const b = document.createElement('button'), q = B[ad];
        b.type = 'button'; b.setAttribute('aria-label', T().bolge[ad]);
        b.style.left = q[0] * 100 + '%'; b.style.top = q[1] * 100 + '%'; b.style.width = q[2] * 100 + '%'; b.style.height = q[3] * 100 + '%';
        if (pen._yas === ad) { b.className = 'secili'; b.setAttribute('aria-pressed', 'true'); }
        b.addEventListener('click', (e) => { duzenKapat(e.detail === 0); YL.yasla(pen, ad); });
        g.appendChild(b);
      }
      k.appendChild(g);
    }
    k.addEventListener('keydown', (e) => {
      const l = [...k.querySelectorAll('button')], i = l.indexOf(document.activeElement);
      const ad = /^Arrow(Right|Down)$/.test(e.key) ? 1 : /^Arrow(Left|Up)$/.test(e.key) ? -1 : 0;
      if (ad) l[(i + ad + l.length) % l.length].focus();
      else if (e.key === 'Escape') duzenKapat(true);
      else return;
      e.preventDefault(); e.stopPropagation();
    });
    k.addEventListener('focusout', (e) => { if (duzen === k && e.relatedTarget && !k.contains(e.relatedTarget)) duzenKapat(); });
    k.addEventListener('pointerenter', () => clearTimeout(duzenT));
    k.addEventListener('pointerleave', () => { duzenT = setTimeout(duzenKapat, HR.kutucukKapanMs); });
    ek.appendChild(k);
    tus.setAttribute('aria-expanded', 'true');
    const r = tus.getBoundingClientRect(), W = window.innerWidth;
    k.style.left = S(r.left + r.width / 2 - k.offsetWidth / 2, 8, W - k.offsetWidth - 8) + 'px';
    k.style.top = (r.bottom + 6 + k.offsetHeight > alan().H ? Math.max(8, r.top - 6 - k.offsetHeight) : r.bottom + 6) + 'px';
    if (klavye) k.querySelector('button').focus();
  }
  function duzenBagla(ek, pen) {
    const b = pen.querySelector('.pb-buyut');
    if (!b) return;
    b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
    b.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      if (YL.genis()) b.removeAttribute('title'); else b.title = b.getAttribute('aria-label');   // tarayıcının yazısı kutucuğun üstüne binmesin
      clearTimeout(duzenT); duzenT = setTimeout(() => duzenAc(ek, pen, b), HR.duzenBekleMs);
    });
    b.addEventListener('pointerleave', () => { clearTimeout(duzenT); duzenT = setTimeout(duzenKapat, HR.kutucukKapanMs); });
    b.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); duzenAc(ek, pen, b, true); } });
  }

  /* ---------- pencere.js buradan çağırır ---------- */
  const bagli = [];
  YL.bagla = function (ek, bas, pen, uygulama) {
    bagli.push(pen);
    if (uygulama) { boyutlama(ek, pen); duzenBagla(ek, pen); }
    tasima(ek, bas, pen, uygulama);
  };
  /* Pencere açılıyor: dosya penceresi her türde başka boydadır, tür değiştiyse doğal boyuna dönsün */
  YL.acildi = function (ek) {
    const pen = penceresi(ek);
    if (!pen) return;
    const tur = pen.getAttribute('data-tur');
    if (pen._tur !== undefined && pen._tur !== tur) { pen._kutu = pen._yas = null; pen._dx = pen._dy = 0; pen.classList.remove('buyuk'); }
    pen._tur = tur;
    uygula(pen);
  };
  YL.kapandi = function (ek) {
    if (tut && tut.ek === ek) tasimaBitir();
    if (duzenTus && ek.contains(duzenTus)) duzenKapat();
    if (ek._cekBirak) ek._cekBirak();
    kartKapat();
  };
  window.addEventListener('resize', () => {
    if (!bagli.length) return;
    tasimaBitir(); duzenKapat(); kartKapat();
    bagli.forEach((pen) => { pen._dx = pen._dy = 0; uygula(pen); });
  });

  /* ---------- Görev çubuğunda önizleme kutucuğu ---------- */
  let kart = null, kartT = 0, kartTus = null;
  function kartKapat() { clearTimeout(kartT); if (kart) { kart.remove(); kart = null; kartTus = null; } }
  const sonraKapat = () => { clearTimeout(kartT); kartT = setTimeout(kartKapat, HR.kutucukKapanMs); };

  /* Uygulamanın görünen ekranı: açık olan, yoksa küçültülmüş olan */
  function ekrani(uyg) {
    const P = O.Pencere, a = O.Arayuz.acikEkran;
    if (a && P.uygulamasi(a) === uyg) return a;
    return Object.keys(P.kucuk).find((e) => P.uygulamasi(e) === uyg) || '';
  }
  function parca(etiket, sinif, ust) { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (ust) ust.appendChild(e); return e; }

  /* Pencerenin sade, temsili çizimi; oyun duraklatılmışsa masaüstünün gerçek görüntüsü */
  function resim(uyg, ek) {
    const kap = parca('span', 'yr-resim');
    if (!ek) {
      const c = parca('canvas', '', kap), t = O.Cekirdek.tuval; c.width = 440; c.height = 248;
      const o = Math.max(c.width / t.width, c.height / t.height), x = c.getContext('2d');
      if (t.width) x.drawImage(t, (c.width - t.width * o) / 2, (c.height - t.height * o) / 2, t.width * o, t.height * o);
      return kap;
    }
    const pen = penceresi(ek), r = pen._son && pen.classList.contains('yr-yerli') ? pen._son : { w: pen.offsetWidth || 760, h: pen.offsetHeight || 520 };
    const o = Math.min(200 / r.w, 112 / r.h), m = parca('span', 'yr-mini', kap);
    m.style.width = Math.max(70, r.w * o) + 'px'; m.style.height = Math.max(50, r.h * o) + 'px';
    parca('i', 'yr-mbas', m);
    const g = parca('span', 'yr-mic', m), tur = uyg === 'dosya' ? pen.getAttribute('data-tur') : '';
    const yan = uyg === 'ayarlar' || tur === 'klasor' || tur === 'arsiv', izgara = uyg === 'magaza' || uyg === 'basarimlar' || tur === 'klasor' || tur === 'arsiv';
    if (yan) { const y = parca('span', 'yr-myan', g); for (let i = 0; i < 6; i++) parca('i', i === 1 ? 'dolu' : '', y); }
    const s = parca('span', izgara ? 'yr-mizgara' : tur === 'resim' ? 'yr-mresim' : uyg === 'nasil' || uyg === 'gizlilik' || uyg === 'dosya' ? 'yr-myazi' : 'yr-msatir', g);
    if (tur !== 'resim') for (let i = 0; i < 9; i++) parca('i', '', s);
    return kap;
  }

  function kartAc(tus) {
    clearTimeout(kartT);
    if (kartTus === tus && kart) return;
    kartKapat();
    const K = O.Cekirdek;
    if (!YL.genis() || !tus.classList.contains('calisiyor') || (K.durum === 'oyun' && !K.duraklatildi)) return;   // oyun sürerken karışma
    const uyg = tus.dataset.uyg, ad = ekrani(uyg), ek = ad ? document.getElementById('ekran-' + ad) : null;
    if (!ek && K.durum !== 'oyun') return;
    const yazi = ek && ek.querySelector('.pencere-baslik > span:not(.pb-ikon):not(.magaza-rozet)');
    const isim = (yazi && yazi.textContent.trim()) || tus.getAttribute('aria-label') || '';
    kart = parca('div', 'yr-kart', document.body); kartTus = tus;
    kart.setAttribute('role', 'group'); kart.setAttribute('aria-label', O.Y.doldur(T().onizleme, { ad: isim }));
    const ust = parca('div', 'yr-kart-ust', kart), ik = tus.querySelector('svg');
    if (ik) ust.appendChild(ik.cloneNode(true));
    parca('span', '', ust).textContent = isim;
    const x = parca('button', 'yr-kart-kapat', ust); x.type = 'button'; x.tabIndex = -1;
    x.setAttribute('aria-label', O.Y.doldur(T().kapat, { ad: isim })); x.appendChild(O.Ikon.yap('carpi'));
    x.addEventListener('click', () => { kartKapat(); uygulamaKapat(uyg, ad); });
    x.hidden = !ad && O.Arayuz.acikEkran !== 'duraklat';     // oyunun üstünde başka pencere varken oyun kapatılamaz
    const res = parca('button', 'yr-kart-resim', kart); res.type = 'button'; res.tabIndex = -1; res.setAttribute('aria-label', isim);
    res.appendChild(resim(uyg, ek));
    // resme basmak pencereyi öne getirir: küçültülmüşse geri açar, zaten öndeyse dokunmaz
    res.addEventListener('click', () => { const acik = O.Arayuz.acikEkran; kartKapat(); if (!acik || acik !== ad) tus.click(); });
    kart.addEventListener('pointerenter', () => clearTimeout(kartT));
    kart.addEventListener('pointerleave', sonraKapat);
    const r = tus.getBoundingClientRect();
    kart.style.left = S(r.left + r.width / 2 - kart.offsetWidth / 2, 8, window.innerWidth - kart.offsetWidth - 8) + 'px';
  }
  /* Önizlemedeki çarpı: açık pencerenin kendi çarpısına basar; küçültülmüşse yalnızca unutur; oyunda ana menüye döner */
  function uygulamaKapat(uyg, ad) {
    const a = O.Arayuz.acikEkran;
    if (ad && a === ad) { const x = document.querySelector('#ekran-' + ad + ' .pb-kapat'); if (x) x.click(); return; }
    if (O.Pencere.unut(uyg)) { O.Baslat.guncelle(); return; }
    if (a === 'duraklat') O.Arayuz.$('duraklatMenu').click();
  }
  function cubukBagla() {
    const c = document.getElementById('gorevCubugu');
    if (!c) return;
    c.querySelectorAll('.gc-app[data-uyg]').forEach((b) => {
      b.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        const var_ = YL.genis() && b.classList.contains('calisiyor');
        if (var_ && b.title) { b._baslik = b.title; b.removeAttribute('title'); } else if (!var_ && !b.title && b._baslik) b.title = b._baslik;
        clearTimeout(kartT);
        if (kart) kartAc(b); else kartT = setTimeout(() => kartAc(b), HR.onizleBekleMs);
      });
      b.addEventListener('pointerleave', () => { if (kart) sonraKapat(); else clearTimeout(kartT); });
      b.addEventListener('click', kartKapat);
    });
    window.addEventListener('pointerdown', (e) => { if (kart && !kart.contains(e.target)) kartKapat(); }, true);
    window.addEventListener('keydown', () => { if (kart) kartKapat(); }, true);
  }
  cubukBagla();
})();
