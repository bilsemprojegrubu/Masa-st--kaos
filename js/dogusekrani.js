/* =====================================================================
   Masaüstü Kaosu – YENİDEN DOĞUŞ ekranları
   Mağazadaki "Yeniden Doğuş" kartı, Kalıcı Mağaza, onay zinciri, doğuş animasyonu.
   Mantık js/dogus.js'te; sayılar ayarlar.js → dogus; metinler metinler.js → dogusUI.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR, DA = A.dogus, MT = O.METIN, Y = O.Y, D = O.Dogus;

  const DE = O.DogusEkrani = { donus: 'menu', sekme: 'avantaj' };
  const U = () => O.Arayuz;
  const T = () => MT.dogusUI;
  const el = (etiket, sinif, metin) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (metin !== undefined) e.textContent = metin; return e; };
  const azHareket = () => !!(O.Kayit.veri && O.Kayit.veri.ayarlar && O.Kayit.veri.ayarlar.azaltilmisHareket);
  const YILDIZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.5l-6 3.4 1.3-6.7-5-4.7 6.8-.8z" fill="#ffd84a" stroke="#e0952a" stroke-width="1.5" stroke-linejoin="round"/></svg>';

  /* ---------------------------------------------------------------
     1) Gelişim Mağazası'ndaki kart
     --------------------------------------------------------------- */
  DE.kartYenile = function (kok) {
    if (!kok) return;
    const t = T();
    kok.innerHTML = '';
    const acik = D.acik() || D.sayi() > 0;
    kok.classList.toggle('m-dogus-acik', acik);
    kok.classList.toggle('m-dogus', !acik);
    const ust = el('div', 'm-kart-ust');
    const ikon = el('div', 'm-ikon'); ikon.innerHTML = acik ? YILDIZ : '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    const yazi = el('div', 'm-yazi');
    yazi.appendChild(el('b', 'm-ad', acik ? t.kartAd : '???'));
    yazi.appendChild(el('small', 'm-acik', acik ? t.kartAcik : MT.magaza.dogus.acik));
    ust.appendChild(ikon); ust.appendChild(yazi);
    kok.appendChild(ust);
    if (!acik) { kok.appendChild(el('p', 'm-dogus-not', t.kilitliNot)); return; }
    kok.appendChild(el('p', 'm-dogus-bilgi', Y.doldur(t.kartYildiz, { yildiz: D.yildiz() }) + (D.acik() ? '   ·   ' + Y.doldur(t.kartKazan, { yildiz: D.kazanilacakYildiz() }) : '')));
    const sat = el('div', 'm-dogus-tuslar');
    const k = el('button', 'tus tus-kucuk', t.kartKalici);
    const b = el('button', 'tus tus-kucuk tus-dogus', t.kartBaslat);
    k.addEventListener('click', () => DE.kaliciAc('magaza'));
    b.addEventListener('click', () => DE.zincirAc());
    sat.appendChild(k); if (D.acik()) sat.appendChild(b);
    kok.appendChild(sat);
    if (D.kaosPlusAcik()) {
      const kp = el('label', 'm-kaosplus');
      const cb = el('input'); cb.type = 'checkbox'; cb.checked = !!O.Kayit.veri.kaos.dogus.kaosPlus;
      cb.addEventListener('change', () => { O.Kayit.veri.kaos.dogus.kaosPlus = cb.checked; O.Kayit.hemenKaydet(); DE.kartYenile(kok); });
      kp.appendChild(cb);
      kp.appendChild(el('b', '', ' ' + t.kaosPlus + ' '));
      kp.appendChild(el('small', '', t.kaosPlusAcik));
      kok.appendChild(kp);
    }
  };

  /* ---------------------------------------------------------------
     2) Kalıcı Mağaza
     --------------------------------------------------------------- */
  let kalici = null;

  function kaliciKur() {
    if (kalici) return kalici;
    const t = T();
    const ek = el('section', 'ekran pencereli magaza-ekran kalici-ekran');
    ek.id = 'ekran-kalici';
    ek.setAttribute('aria-hidden', 'true');
    const pen = el('div', 'pencere magaza-pencere');
    pen.setAttribute('role', 'dialog'); pen.setAttribute('aria-modal', 'true');
    const bas = el('div', 'pencere-baslik');
    bas.appendChild(O.Ikon.yap('magaza', 'pb-ikon')); bas.appendChild(el('span', '', t.kaliciBaslik));
    pen.appendChild(bas);
    const ust = el('div', 'magaza-ust');
    const bak = el('div', 'magaza-bakiye kalici-bakiye');
    const ik = el('span', 'kalici-yildiz'); ik.innerHTML = YILDIZ;
    bak.appendChild(ik);
    bak.appendChild(el('span', 'magaza-bakiye-yazi', t.kaliciBakiye));
    const sayi = el('b', '', '0'); sayi.id = 'kaliciBakiye';
    bak.appendChild(sayi);
    ust.appendChild(bak);
    const unv = el('p', 'magaza-cizgi'); ust.appendChild(unv);
    pen.appendChild(ust);
    const sek = el('div', 'kalici-sekmeler');
    const sAv = el('button', 'tus tus-kucuk', t.kaliciSekmeler.avantaj);
    const sGor = el('button', 'tus tus-kucuk', t.kaliciSekmeler.gorunum);
    sAv.addEventListener('click', () => { DE.sekme = 'avantaj'; kaliciCiz(); });
    sGor.addEventListener('click', () => { DE.sekme = 'gorunum'; kaliciCiz(); });
    sek.appendChild(sAv); sek.appendChild(sGor);
    pen.appendChild(sek);
    const kartlar = el('div', 'magaza-kartlar kalici-kartlar');
    pen.appendChild(kartlar);
    pen.appendChild(el('p', 'magaza-not', t.kaliciNot));
    const alt = el('div', 'magaza-alt');
    const geri = el('button', 'tus tus-birincil', t.kaliciGeri); geri.setAttribute('data-odak', '');
    geri.id = 'kaliciGeri';
    geri.addEventListener('click', () => DE.kaliciKapat());
    const bs = el('button', 'tus tus-dogus', t.kartBaslat);
    bs.addEventListener('click', () => DE.zincirAc());
    alt.appendChild(geri); alt.appendChild(bs);
    pen.appendChild(alt);
    ek.appendChild(pen);
    document.body.appendChild(ek);
    kalici = { ek, kartlar, sayi, unv, sAv, sGor, sayac: null };
    return kalici;
  }

  function degerYazi(id) {
    const d = DA.kalici[id];
    const s = D.kaliciSeviye(id), n = D.kaliciEnYuksek(id);
    const i = Math.min(s, n - 1) + (s < n ? 0 : 0);
    const bak = s < n ? s : n - 1;            // bir sonraki (alınabilir) kademenin değeri
    let v;
    switch (id) {
      case 'altinPuan': v = Math.round(d.artis * (bak + 1) * 100); break;
      case 'hizliBasla': v = String(d.cm[bak]).replace('.', ','); break;
      case 'geriYukle': v = d.hak[bak]; break;
      case 'otoBosalt': v = String(d.sure[bak]).replace('.', ','); break;
      case 'supurge': v = d.aralik[bak]; break;
      case 'miniSure': v = d.ek[bak]; break;
      case 'gucleBasla': v = d.adet[bak]; break;
      case 'komboUstali': v = Math.round(d.artis[bak] * 100); break;
      default: v = '';
    }
    return Y.doldur(T().kalici[id].acik, { deger: v });
  }

  function kaliciCiz() {
    const k = kaliciKur(), t = T();
    k.sayi.textContent = D.yildiz();
    k.unv.textContent = Y.doldur(t.unvanSatiri, { unvan: D.unvan(), sayi: D.sayi() });
    k.sAv.classList.toggle('vurgulu', DE.sekme === 'avantaj');
    k.sGor.classList.toggle('vurgulu', DE.sekme === 'gorunum');
    k.kartlar.innerHTML = '';
    if (DE.sekme === 'avantaj') {
      DA.kaliciSira.forEach((id) => k.kartlar.appendChild(avantajKarti(id)));
    } else {
      D.GORUNUM_KATEGORILERI.forEach((kat) => k.kartlar.appendChild(gorunumKarti(kat)));
    }
    k.kartlar.querySelectorAll('.m-kart').forEach((c, n) => { c.style.animationDelay = (0.03 + n * 0.04) + 's'; c.classList.add('gel'); });
  }

  function avantajKarti(id) {
    const t = T(), tm = t.kalici[id];
    const kart = el('div', 'm-kart');
    const ust = el('div', 'm-kart-ust');
    const ikon = el('div', 'm-ikon'); ikon.innerHTML = YILDIZ;
    const yazi = el('div', 'm-yazi');
    yazi.appendChild(el('b', 'm-ad', tm.ad));
    yazi.appendChild(el('small', 'm-acik', degerYazi(id)));
    ust.appendChild(ikon); ust.appendChild(yazi);
    kart.appendChild(ust);
    const s = D.kaliciSeviye(id), n = D.kaliciEnYuksek(id);
    const nok = el('div', 'm-nokta-sira');
    for (let i = 0; i < n; i++) nok.appendChild(el('i', i < s ? 'dolu' : ''));
    kart.appendChild(nok);
    const alt = el('div', 'm-kart-alt');
    alt.appendChild(el('span', 'm-seviye', Y.doldur(t.kaliciSeviye, { s, n })));
    const dugme = el('button', 'tus tus-kucuk m-al');
    if (D.kaliciTamam(id)) { dugme.textContent = t.kaliciTamam; dugme.disabled = true; }
    else {
      const f = D.kaliciFiyat(id), ok = D.kaliciAlinabilir(id).ok;
      dugme.innerHTML = t.kaliciSat + ' · ' + f + ' ' + YILDIZ;
      dugme.classList.toggle('yetmez', !ok);
      dugme.addEventListener('click', () => {
        const r = D.kaliciAl(id);
        if (!r.ok) { if (O.Ses) O.Ses.yetmez(); U().bilgi(Y.doldur(t.kaliciYetmez, { eksik: r.eksik }), MT.tamam); return; }
        if (O.Ses) O.Ses.kasa(r.seviye);
        k_efekt(dugme);
        kaliciCiz();
      });
    }
    alt.appendChild(dugme);
    kart.appendChild(alt);
    return kart;
  }

  function k_efekt(hedef) {
    if (azHareket()) return;
    const kb = kalici.sayi.getBoundingClientRect(), hb = hedef.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const p = el('span', 'kalici-uc'); p.innerHTML = YILDIZ;
      p.style.left = (kb.left + kb.width / 2) + 'px'; p.style.top = (kb.top + kb.height / 2) + 'px';
      p.style.setProperty('--dx', (hb.left - kb.left + Y.rast(-12, 12)) + 'px');
      p.style.setProperty('--dy', (hb.top - kb.top + Y.rast(-8, 8)) + 'px');
      p.style.animationDelay = (i * 0.05) + 's';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 900);
    }
  }

  function gorunumKarti(kat) {
    const t = T();
    const kart = el('div', 'm-kart kalici-gorunum');
    kart.appendChild(el('b', 'm-ad', t.gorunumKategori[kat]));
    const sira = el('div', 'kalici-secenekler');
    const varsayilan = el('button', 'tus tus-kucuk', t.varsayilan);
    varsayilan.classList.toggle('vurgulu', !D.secili(kat));
    varsayilan.addEventListener('click', () => { D.sec(kat, ''); kaliciCiz(); });
    sira.appendChild(varsayilan);
    Object.keys(DA.gorunum[kat]).forEach((id) => {
      if (!D.gorunumAcikMi(kat, id)) return;
      const b = el('button', 'tus tus-kucuk');
      const ad = t.gorunum[kat][id];
      if (D.sahipMi(kat, id)) {
        b.textContent = ad + (D.secili(kat) === id ? ' ✓' : '');
        b.classList.toggle('vurgulu', D.secili(kat) === id);
        b.addEventListener('click', () => { D.sec(kat, D.secili(kat) === id ? '' : id); if (O.Ses) O.Ses.kartUzeri(); kaliciCiz(); });
      } else {
        const f = D.gorunumFiyat(kat, id);
        b.innerHTML = ad + ' · ' + f + ' ' + YILDIZ;
        b.classList.toggle('yetmez', D.yildiz() < f);
        b.addEventListener('click', () => {
          const r = D.gorunumAl(kat, id);
          if (!r.ok) { if (O.Ses) O.Ses.yetmez(); U().bilgi(Y.doldur(t.kaliciYetmez, { eksik: r.eksik }), MT.tamam); return; }
          if (O.Ses) O.Ses.kasa(2);
          k_efekt(b); kaliciCiz();
        });
      }
      sira.appendChild(b);
    });
    kart.appendChild(sira);
    return kart;
  }

  DE.kaliciAc = function (donus) {
    DE.donus = donus || 'menu';
    kaliciKur();
    if (O.Magaza && O.Magaza.acik) O.Arayuz.ekranGizle('magaza', { sessiz: true });
    kaliciCiz();
    U().ekranGoster('kalici');
  };
  DE.kaliciKapat = function () {
    U().ekranGizle('kalici', { sessiz: true });
    if (DE.donus === 'magaza' && O.Magaza) { O.Magaza.ac(O.Magaza.donus || 'menu'); }
    else { O.Cekirdek.menuyeDon(); }
    if (O.Cekirdek.menuYaz) O.Cekirdek.menuYaz();
  };

  /* ---------------------------------------------------------------
     3) Onay zinciri
     --------------------------------------------------------------- */
  let zincir = null;
  function zincirKur() {
    if (zincir) return zincir;
    const ek = el('section', 'ekran pencereli zincir-ekran');
    ek.id = 'ekran-zincir';
    ek.setAttribute('aria-hidden', 'true');
    const pen = el('div', 'pencere zincir-pencere');
    pen.setAttribute('role', 'alertdialog'); pen.setAttribute('aria-modal', 'true');
    const bas = el('div', 'pencere-baslik'); bas.appendChild(O.Ikon.yap('bilgi', 'pb-ikon'));
    const baslik = el('span', ''); bas.appendChild(baslik);
    pen.appendChild(bas);
    const govde = el('div', 'zincir-govde');
    const metin = el('p', 'zincir-metin');
    govde.appendChild(metin);
    pen.appendChild(govde);
    const alan = el('div', 'zincir-alan');
    const evet = el('button', 'tus zincir-evet');
    const hayir = el('button', 'tus tus-birincil zincir-hayir'); hayir.setAttribute('data-odak', '');   // varsayılan odak güvenli seçenekte: yanlışlıkla Enter ilerletmesin
    alan.appendChild(evet); alan.appendChild(hayir);
    pen.appendChild(alan);
    ek.appendChild(pen);
    document.body.appendChild(ek);
    zincir = { ek, pen, baslik, metin, evet, hayir, alan, goruldu: 0, kacis: 0, zaman: 0 };
    evet.addEventListener('click', zincirEvet);
    hayir.addEventListener('click', zincirHayir);
    /* "Evet" kaçar: fare yaklaşınca kayar, küçülür ya da ışınlanır. Birkaç saniye sonra durur. */
    const kac = () => {
      const z = D.zincir; if (!z || !zincir.kacabilir) return;
      if (performance.now() - zincir.goruldu > DA.evetEnAzTikSure * 1000) return;
      if (zincir.kacis >= 3) return;
      zincir.kacis++;
      const tur = Math.floor(Math.random() * 3);
      const r = zincir.alan.getBoundingClientRect();
      if (tur === 0) { evet.style.transform = 'translate(' + Y.rast(-80, 80).toFixed(0) + 'px,' + Y.rast(-34, 34).toFixed(0) + 'px)'; }
      else if (tur === 1) { evet.style.transform = 'scale(0.6) translate(' + Y.rast(-60, 60).toFixed(0) + 'px,0)'; }
      else { evet.style.transform = 'translate(' + (r.width * Y.rast(-0.3, 0.3)).toFixed(0) + 'px,' + Y.rast(-48, 48).toFixed(0) + 'px) rotate(' + Y.rast(-12, 12).toFixed(0) + 'deg)'; }
      if (O.Ses) O.Ses.dogusKac();
    };
    // Esc: vazgeç (genel Esc işleyicisinden önce yakalanır)
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !ek.classList.contains('acik')) return;
      e.preventDefault(); e.stopPropagation();
      zincirHayir();
    }, true);
    evet.addEventListener('mouseenter', kac);
    evet.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') kac(); });
    return zincir;
  }

  function zincirGoster() {
    const z = D.zincir, zz = zincirKur(), t = T();
    const adim = z.adim, n = z.adet;
    const oran = adim / Math.max(1, n - 1);
    zz.goruldu = performance.now(); zz.kacis = 0; zz.kacabilir = adim > 0 && Math.random() < DA.evetKacma && !azHareket();
    zz.evet.style.transform = '';
    zz.pen.classList.remove('zincir-yeni'); void zz.pen.offsetWidth; zz.pen.classList.add('zincir-yeni');
    zz.pen.style.setProperty('--gerilim', oran.toFixed(2));
    zz.pen.classList.toggle('zincir-son', adim >= n - 1);
    zz.evet.style.fontSize = '';
    // Hayır giderek büyür ve parlar
    zz.hayir.style.transform = 'scale(' + (1 + oran * 0.35).toFixed(2) + ')';
    zz.hayir.classList.add('zincir-parla');
    if (adim === 0) {
      zz.baslik.textContent = t.ciddiBaslik;
      zz.metin.textContent = Y.doldur(t.ciddiMetin, { gp: Y.sayi(O.Kayit.veri.kaos.gelisimPuani), bolum: O.Kayit.veri.kaos.bolum, yildiz: D.kazanilacakYildiz() });
      zz.evet.textContent = t.evet; zz.hayir.textContent = t.hayir;
    } else if (adim >= n - 1) {
      zz.baslik.textContent = t.ciddiBaslik;
      zz.metin.textContent = D.sonMesaj();
      zz.evet.textContent = t.devamEt; zz.hayir.textContent = D.hayirYazi();
    } else {
      const m = D.mesajSec(adim);
      zz.baslik.textContent = t.ciddiBaslik;
      zz.metin.textContent = m.metin;
      zz.evet.textContent = D.evetYazi(); zz.hayir.textContent = D.hayirYazi();
    }
    if (O.Ses) O.Ses.dogusTik(oran);
    if (!azHareket() && adim > 0) O.Efekt.sars(0.8 + oran * 3);
  }

  function zincirEvet() {
    const z = D.zincir; if (!z) return;
    z.adim++;
    if (z.adim >= z.adet) { zincirBitti(); return; }
    zincirGoster();
  }
  function zincirHayir() {
    const t = T();
    if (zincir.iptal) { zincir.iptal = false; zincir.evet.style.display = ''; zincirKapat(); return; }
    if (D.zincir && D.zincir.adim >= D.zincir.adet - 1 && O.Basarim) O.Basarim.olay('zincirSonHayir');
    D.zincir = null;
    if (O.Ses) O.Ses.dogusIptal();
    zincir.metin.textContent = D.iptalMesaj();
    zincir.baslik.textContent = t.iptalBaslik;
    zincir.evet.style.display = 'none';
    zincir.hayir.textContent = t.zincirKapat; zincir.hayir.style.transform = '';
    zincir.hayir.classList.remove('zincir-parla');
    zincir.iptal = true;
  }
  function zincirKapat() { U().ekranGizle('zincir', { sessiz: true }); if (DE.onceki) U().ekranGoster(DE.onceki, { sessiz: true }); }

  DE.zincirAc = function () {
    if (!D.acik()) return;
    zincirKur();
    DE.onceki = U().acikEkran === 'zincir' ? DE.onceki : U().acikEkran;
    D.zincirBaslat();
    zincir.iptal = false; zincir.evet.style.display = '';
    U().ekranGoster('zincir');
    zincirGoster();
  };

  function zincirBitti() {
    D.zincir = null;
    U().ekranGizle('zincir', { sessiz: true });
    const sonuc = D.dogus();
    if (!sonuc.ok) return;
    if (O.Basarim) { O.Basarim.olay('zincirTamam'); O.Basarim.olay('dogus', { sayi: D.sayi() }); }
    DE.animasyon(sonuc, () => { if (O.Paylas) setTimeout(() => O.Paylas.teklif({ tip: 'd', deger: D.sayi() }), 1500); });
  };

  /* ---------------------------------------------------------------
     4) Doğuş animasyonu
     titre → çekim → ekran çizgiye inip kapanır → açılış yazıları → ekran ortadan açılır → yıldızlar
     --------------------------------------------------------------- */
  /* Siyah perdenin ortasındaki açıklık: 0 = tam kapalı, 1 = tam açık */
  function aralik(kar, acik) {
    if (acik >= 1) { kar.style.opacity = '0'; return; }
    const u = (50 - acik * 50).toFixed(2), a = (50 + acik * 50).toFixed(2);
    kar.style.opacity = '1';
    kar.style.background = acik <= 0 ? '#0a0a0a' : 'linear-gradient(#0a0a0a ' + u + '%, transparent ' + u + '%, transparent ' + a + '%, #0a0a0a ' + a + '%)';
  }

  DE.animasyon = function (sonuc, bitince) {
    const an = DA.anim, az = azHareket();
    const k = az ? 0.45 : 1;
    const kap = el('div', 'dogus-anim');
    const tuval = el('canvas', 'dogus-tuval');
    const kar = el('div', 'dogus-kar');
    const yeni = el('div', 'dogus-yeni');
    yeni.appendChild(el('h2', '', T().yeniden));
    const alt = el('div', 'dogus-alt');   // açılış satırları alt alta birikir
    yeni.appendChild(alt);
    const bar = el('div', 'dogus-bar'); const dolgu = el('i'); bar.appendChild(dolgu); yeni.appendChild(bar);
    const isik = el('div', 'dogus-isik');
    kap.appendChild(tuval); kap.appendChild(kar); kap.appendChild(yeni); kap.appendChild(isik);
    document.body.appendChild(kap);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = window.innerWidth, H = window.innerHeight;
    tuval.width = W * dpr; tuval.height = H * dpr;
    const c = tuval.getContext('2d');
    // masaüstündeki simgelerin anlık görüntüsü
    const M = O.Masaustu, SG = O.Simgeler;
    const olcekX = W / (M.W || W), olcekY = H / (M.H || H);
    const parcalar = (M.simgeler || []).slice(0, 160).map((s) => {
      let sp = null; try { sp = SG.al(s.tip, s.ad, s.tur); } catch (e) { /* */ }
      return sp ? { sp, x: s.x * olcekX, y: s.y * olcekY, a0: 0, r0: 0, ofs: Math.random() * 0.4 } : null;
    }).filter(Boolean);
    const cx = W / 2, cy = H / 2;
    parcalar.forEach((p) => { p.r0 = Math.hypot(p.x - cx, p.y - cy); p.a0 = Math.atan2(p.y - cy, p.x - cx); });

    const baslangic = performance.now();
    const t1 = an.titre * k, t2 = t1 + an.cekim * k, t3 = t2 + an.karar * k, t4 = t3 + an.yeniden * k, t5 = t4 + an.acilis * k;
    let yildizVerildi = false, kaliciAcildi = false, sesler = {};
    if (O.Ses) O.Ses.dogusCekim(an.titre * k + an.cekim * k);
    document.body.classList.add('dogus-titre');
    if (az) document.body.classList.remove('dogus-titre');
    O.Efekt.sars(az ? 0 : 6);

    function kare() {
      const t = (performance.now() - baslangic) / 1000;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, tuval.width, tuval.height);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (t < t3) {
        // simgeler ortaya çekilir
        const p = t < t1 ? 0 : Math.min(1, (t - t1) / (t2 - t1));
        parcalar.forEach((s) => {
          const q = Math.max(0, Math.min(1, (p - s.ofs * 0.5) / (1 - s.ofs * 0.5)));
          const e = q * q * (3 - 2 * q);
          const r = s.r0 * (1 - e), a = s.a0 + e * 2.2;
          const x = cx + Math.cos(a) * r + (t < t1 ? Math.sin(t * 60 + s.ofs * 20) * 2.2 : 0);
          const y = cy + Math.sin(a) * r + (t < t1 ? Math.cos(t * 52 + s.ofs * 9) * 1.6 : 0);
          const sc = 1 - e * 0.9;
          if (sc <= 0.02) return;
          c.setTransform(dpr * sc, 0, 0, dpr * sc, x * dpr, y * dpr);
          c.globalAlpha = 1 - e * 0.4;
          c.drawImage(s.sp.c, -s.sp.cw / 2, -(s.sp.ikY + s.sp.ik / 2), s.sp.cw, s.sp.ch);
        });
        c.globalAlpha = 1;
        // eski ekran kapanır: görüntü ortadaki çizgiye iner, çizgi noktaya dönüp söner
        if (t >= t2) {
          const q = (t - t2) / (t3 - t2);
          const en = q < 0.45 ? W : W * Math.pow(1 - (q - 0.45) / 0.55, 2);
          c.setTransform(dpr, 0, 0, dpr, 0, 0);
          c.fillStyle = '#e9efe9'; c.globalAlpha = Math.min(1, q * 5);
          c.fillRect(cx - en / 2, cy - 1.5, en, 3);
          c.globalAlpha = 1;
        }
      }
      // siyah alan üstten ve alttan kapanır
      if (t < t3) aralik(kar, t < t2 ? 1 : Math.max(0, 1 - (t - t2) / (t3 - t2) / 0.4));
      else if (t < t4) aralik(kar, 0);
      if (t >= t3 && t < t4) {
        yeni.classList.add('goster');
        const f = Math.min(1, (t - t3) / (t4 - t3));
        dolgu.style.width = (f * 100).toFixed(0) + '%';
        const satirlar = T().yenidenAlt;
        const kac = Math.min(satirlar.length, Math.floor(f * satirlar.length) + 1);
        while (alt.children.length < kac) { alt.appendChild(el('p', '', satirlar[alt.children.length])); if (O.Ses) O.Ses.dogusTik(0); }
        if (!sesler.kar) { sesler.kar = 1; document.body.classList.remove('dogus-titre'); }
      }
      if (t >= t4 && !kaliciAcildi) {
        kaliciAcildi = true;
        yeni.classList.remove('goster');
        // arkada Kalıcı Mağaza hazır olsun (menü + yıldız sayacı)
        O.Cekirdek.menuyeDon(true);
        O.Arayuz.ekranGizle('menu', { sessiz: true });
        kaliciKur(); DE.donus = 'menu'; kaliciCiz();
        O.Arayuz.ekranGoster('kalici', { sessiz: true, odaksiz: true });
        kalici.sayi.textContent = String(D.yildiz() - sonuc.yildiz);
        if (O.Ses) O.Ses.dogusAcilis();
        if (!az) { O.Efekt.parilt(1.2); }
      }
      if (t >= t4 && t < t5) {
        // ekran açılır: ortadaki çizgiden yukarı ve aşağı doğru
        const f = (t - t4) / (t5 - t4), e = f * f * (3 - 2 * f);
        aralik(kar, e);
        isik.style.opacity = f < 0.5 ? String(1 - f * 2) : '0';
      }
      if (t >= t5 && !yildizVerildi) {
        yildizVerildi = true;
        aralik(kar, 1); isik.style.opacity = '0';
        yildizlariUcur(sonuc, () => {
          kap.remove();
          if (bitince) bitince();
          yeniIcerikGoster(sonuc);
        });
      }
      if (t < t5 + 0.1) requestAnimationFrame(kare);
    }
    requestAnimationFrame(kare);
  };

  /* Kazanılan yıldızlar ekranın ortasından bakiyeye uçar */
  function yildizlariUcur(sonuc, bitti) {
    const t = T(), an = DA.anim;
    U().afis(t.acilisBaslik, Y.doldur(t.acilisAlt, { yildiz: sonuc.yildiz }), { sinif: 'afis-tamam', sure: 2000 });
    const hedef = kalici.sayi.getBoundingClientRect();
    const adet = Math.min(24, Math.max(3, sonuc.yildiz));
    let varan = 0, eklenen = D.yildiz() - sonuc.yildiz;
    const say = Math.max(1, Math.ceil(sonuc.yildiz / adet));
    for (let i = 0; i < adet; i++) {
      const p = el('span', 'dogus-yildiz'); p.innerHTML = YILDIZ;
      p.style.left = (window.innerWidth / 2 + Y.rast(-40, 40)) + 'px';
      p.style.top = (window.innerHeight / 2 + Y.rast(-30, 30)) + 'px';
      p.style.setProperty('--dx', (hedef.left + hedef.width / 2 - window.innerWidth / 2) + 'px');
      p.style.setProperty('--dy', (hedef.top + hedef.height / 2 - window.innerHeight / 2) + 'px');
      const gec = 0.25 + i * (an.yildiz * 0.55 / adet);
      p.style.animationDelay = gec + 's';
      p.style.animationDuration = (azHareket() ? 0.5 : 0.9) + 's';
      document.body.appendChild(p);
      setTimeout(() => {
        p.remove();
        varan++;
        eklenen = Math.min(D.yildiz(), eklenen + say);
        kalici.sayi.textContent = String(varan >= adet ? D.yildiz() : eklenen);
        if (O.Ses) O.Ses.dogusYildiz(varan);
        if (varan >= adet) setTimeout(bitti, 400);
      }, (gec + (azHareket() ? 0.5 : 0.9)) * 1000);
    }
  }

  function yeniIcerikGoster(sonuc) {
    if (!sonuc.yeni || !sonuc.yeni.length) return;
    const t = T();
    const yazi = sonuc.yeni.map((a) => t.yeniIcerik[a]).filter(Boolean).join('\n');
    if (yazi) U().bilgi(yazi, MT.tamam);
  }
})();
