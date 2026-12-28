/* =====================================================================
   Masaüstü Kaosu – GELİŞİM MAĞAZASI (ekran kısmı)
   Kartlar, önizlemeler, satın alma animasyonu, Sınırsız Kutu kutlaması.
   Mantık js/gelisim.js'te; yazılar metinler.js → magaza bölümünde.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const Y = O.Y;
  const MT = O.METIN;
  const GA = A.gelisim;
  const G = O.Gelisim;

  const MG = O.Magaza = {
    donus: 'menu',      // 'menu' | 'bolumsonu' | 'bolumkaybi'
    kartlar: {},        // id -> { kok, ... }
    sayac: null,
    acik: false,
  };

  /* Kart simgeleri (kendi çizdiğimiz, işletim sistemi çizimlerine benzemeyen küçük SVG'ler) */
  const IKON = {
    kutu: '<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 8V3h5M21 8V3h-5M3 16v5h5M21 16v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    kapasite: '<svg viewBox="0 0 24 24"><path d="M6 7h12l-1 13H7zM4.5 7h15M9.5 7V4.5h5V7" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/><path d="M9.5 12v5M14.5 12v5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    bosaltma: '<svg viewBox="0 0 24 24"><path d="M6 7h12l-1 13H7zM4.5 7h15M9.5 7V4.5h5V7" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 11v5m0 0l-2-2m2 2l2-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    hiz: '<svg viewBox="0 0 24 24"><path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/></svg>',
    copSayisi: '<svg viewBox="0 0 24 24"><path d="M3.5 9h8l-.8 10H4.300zM2.500 9h10M5.800 9V7h3.400v2M13.500 11h7l-.7 8h-5.600zM12.800 11h8.400M15.600 11V9.300h2.800V11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    yuva: '<svg viewBox="0 0 24 24"><rect x="3" y="9" width="7" height="7" rx="1.6" fill="none" stroke="currentColor" stroke-width="2"/><rect x="14" y="9" width="7" height="7" rx="1.6" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2.4"/><path d="M6.500 5.500v1.500M17.500 5.500v1.500" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    kilit: '<svg viewBox="0 0 24 24"><rect x="5" y="10.500" width="14" height="10" rx="2.200" fill="currentColor"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500" fill="none" stroke="currentColor" stroke-width="2.200"/></svg>',
    sinirsiz: '<svg viewBox="0 0 24 24"><path d="M7.500 8.500c-2.200 0-3.500 1.600-3.500 3.500s1.300 3.500 3.500 3.500c3.500 0 5-7 9-7 2.200 0 3.500 1.600 3.500 3.500s-1.300 3.500-3.500 3.500c-4 0-5.500-7-9-7z" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 .5)"/></svg>',
  };
  MG.IKON = IKON;

  const el = (tag, sinif, metin) => {
    const e = document.createElement(tag);
    if (sinif) e.className = sinif;
    if (metin !== undefined) e.textContent = metin;
    return e;
  };
  const gp = (n) => Y.sayi(n);

  /* ---------- Değer yazıları ---------- */
  function degerYazi(id, seviye) {
    const d = G.deger(id, seviye);
    const t = MT.magaza.yukseltmeler[id].deger;
    if (id === 'hiz') return Y.doldur(t, { x: Math.round((1 / d - 1) * 100) });
    return Y.doldur(t, { x: String(d).replace('.', ',') });
  }

  /* ---------- Önizlemeler ---------- */
  // Küçük bir "ekran" çizimi: içine kutu (kare) ya da köşelere çöp kutuları konur
  function miniEkran() {
    const e = el('div', 'm-ekran');
    return e;
  }
  const EKRAN_W = 1366;

  function onizleKutu(sev, enAz) {
    const e = miniEkran();
    const w = 108;
    const boy = (cm) => (cm <= 0 ? w : Math.min(w, (cm * A.kaos.cmPiksel) / EKRAN_W * w));
    const simdi = G.deger('kutu', sev);
    const sonra = G.tamam('kutu') ? 0 : G.deger('kutu', sev + 1);
    if (G.sinirsiz()) { e.classList.add('sinirsiz'); return e; }
    if (!G.tamam('kutu')) {
      const b = el('i', 'm-kare sonra'); b.style.width = b.style.height = boy(sonra) + 'px'; e.appendChild(b);
    }
    const a = el('i', 'm-kare simdi'); a.style.width = a.style.height = boy(simdi) + 'px'; e.appendChild(a);
    return e;
  }

  function onizleCop(sev) {
    const e = miniEkran();
    const adet = G.copSayisi();
    const sonraki = G.tamam('copSayisi') ? adet : GA.yukseltmeler.copSayisi.adet[sev];
    GA.koseler.forEach((k, i) => {
      if (i >= Math.max(adet, sonraki)) return;
      const c = el('i', 'm-cop ' + k + (i < adet ? ' var' : ' yeni'));
      e.appendChild(c);
    });
    return e;
  }

  function onizleCubuk(id, sev) {
    const t = G.tanim(id);
    const e = el('div', 'm-cubuk-kap');
    const enBuyuk = id === 'bosaltma' ? G.baslangicDegeri('bosaltma') : t.deger ? t.deger[t.deger.length - 1] : 1;
    const oran = (s) => {
      const d = G.deger(id, s);
      if (id === 'bosaltma') return 1 - (d - t.sure[t.sure.length - 1]) / (G.baslangicDegeri('bosaltma') - t.sure[t.sure.length - 1]) * 0.85;
      if (id === 'kapasite') return d / enBuyuk;
      if (id === 'hiz') return (1 / d - 1) / (1 / t.ucus[t.ucus.length - 1] - 1 + 0.001) * 0.85 + 0.12;
      return 0.5;
    };
    const sonraki = G.tamam(id) ? sev : sev + 1;
    const a = el('i', 'm-cubuk sonra'); a.style.width = Math.round(Y.sinirla(oran(sonraki), 0.05, 1) * 100) + '%'; e.appendChild(a);
    const b = el('i', 'm-cubuk simdi'); b.style.width = Math.round(Y.sinirla(oran(sev), 0.05, 1) * 100) + '%'; e.appendChild(b);
    return e;
  }

  function onizleYuva(sev) {
    const e = el('div', 'm-yuvalar');
    const adet = G.yuvaSayisi();
    const toplam = G.tamam('yuva') ? adet : G.deger('yuva', sev + 1);
    for (let i = 0; i < toplam; i++) e.appendChild(el('i', 'm-yuva' + (i < adet ? ' var' : ' yeni')));
    return e;
  }

  function onizle(id) {
    const s = G.seviye(id);
    if (id === 'kutu') return onizleKutu(s);
    if (id === 'copSayisi') return onizleCop(s);
    if (id === 'yuva') return onizleYuva(s);
    return onizleCubuk(id, s);
  }

  /* ---------- Kartlar ---------- */
  function kartKur(id) {
    const T = MT.magaza.yukseltmeler[id];
    const kok = el('div', 'm-kart');
    kok.dataset.id = id;
    const ust = el('div', 'm-kart-ust');
    const ikon = el('div', 'm-ikon'); ikon.innerHTML = IKON[id];
    const yazi = el('div', 'm-yazi');
    yazi.appendChild(el('b', 'm-ad', T.ad));
    yazi.appendChild(el('small', 'm-acik', T.acik));
    ust.appendChild(ikon); ust.appendChild(yazi);
    const orta = el('div', 'm-orta');
    const onizleKap = el('div', 'm-onizle');
    const degerler = el('div', 'm-degerler');
    orta.appendChild(onizleKap); orta.appendChild(degerler);
    const pipler = el('div', 'm-pipler');
    const tus = el('button', 'tus m-al');
    tus.addEventListener('click', () => MG.al(id));
    kok.addEventListener('pointerenter', () => { if (O.Ses && !G.tamam(id)) O.Ses.kartUzeri(); });
    kok.appendChild(ust); kok.appendChild(orta); kok.appendChild(pipler); kok.appendChild(tus);
    MG.kartlar[id] = { kok, ikon, onizleKap, degerler, pipler, tus };
    return kok;
  }

  function kartYenile(id) {
    const k = MG.kartlar[id];
    const sev = G.seviye(id), en = G.enYuksek(id);
    const tamam = G.tamam(id);
    k.kok.classList.toggle('tamam', tamam);
    k.onizleKap.textContent = '';
    k.onizleKap.appendChild(onizle(id));
    // şimdi → sonraki
    k.degerler.textContent = '';
    const a = el('div', 'm-deger simdi');
    a.appendChild(el('small', null, MT.magaza.simdi)); a.appendChild(el('b', null, degerYazi(id, sev)));
    k.degerler.appendChild(a);
    if (!tamam) {
      k.degerler.appendChild(el('span', 'm-ok', '→'));
      const b = el('div', 'm-deger sonra');
      b.appendChild(el('small', null, MT.magaza.sonra)); b.appendChild(el('b', null, degerYazi(id, sev + 1)));
      k.degerler.appendChild(b);
    } else {
      k.degerler.appendChild(el('span', 'm-en-ust', MT.magaza.sonDeger));
    }
    // basamak noktaları
    k.pipler.textContent = '';
    for (let i = 0; i < en; i++) k.pipler.appendChild(el('i', 'm-pip' + (i < sev ? ' dolu' : '')));
    // tuş
    const d = G.alinabilir(id);
    k.tus.classList.toggle('yetmez', !d.ok && d.neden === 'puan');
    k.tus.classList.toggle('hazir', d.ok);
    k.tus.disabled = tamam;
    k.tus.textContent = '';
    if (tamam) k.tus.appendChild(el('span', null, MT.magaza.tamam));
    else {
      k.tus.appendChild(el('span', 'm-tus-yazi', d.ok ? MT.magaza.sat : Y.doldur(MT.magaza.yetmez, { eksik: gp(d.eksik) })));
      k.tus.appendChild(el('b', 'm-fiyat', gp(G.sonrakiFiyat(id)) + ' ' + MT.magaza.gp));
    }
    k.kok.classList.toggle('alinabilir', d.ok);
  }

  /* Sınırsız Kutu kartı (genişliği tam) ve Yeniden Doğuş kartı */
  function sinirsizKur() {
    const T = MT.magaza.sinirsiz;
    const kok = el('div', 'm-kart m-sinirsiz');
    const ust = el('div', 'm-kart-ust');
    const ikon = el('div', 'm-ikon'); ikon.innerHTML = IKON.sinirsiz;
    const yazi = el('div', 'm-yazi');
    yazi.appendChild(el('b', 'm-ad', T.ad));
    yazi.appendChild(el('small', 'm-acik', T.acik));
    ust.appendChild(ikon); ust.appendChild(yazi);
    const sart = el('ul', 'm-sartlar');
    const cubuk = el('div', 'm-ilerleme'); const dolgu = el('i'); cubuk.appendChild(dolgu);
    const yan = el('div', 'm-sinirsiz-yan');
    const tus = el('button', 'tus m-al m-sinirsiz-al');
    tus.addEventListener('click', () => MG.sinirsizAl());
    const sinav = el('button', 'tus m-sinav');
    sinav.addEventListener('click', () => MG.sinavaGir());
    yan.appendChild(tus); yan.appendChild(sinav);
    kok.appendChild(ust); kok.appendChild(cubuk); kok.appendChild(sart); kok.appendChild(yan);
    MG.sinirsiz = { kok, sart, dolgu, tus, sinav };
    return kok;
  }

  function sinirsizYenile() {
    const s = MG.sinirsiz, T = MT.magaza.sinirsiz;
    const i = G.sinirsizIlerleme();
    const alindi = G.sinirsiz();
    s.kok.classList.toggle('alindi', alindi);
    s.dolgu.style.width = (alindi ? 100 : Math.max(1, i.puanYuzde)) + '%';
    s.sart.textContent = '';
    const madde = (tamam, yazi) => { const l = el('li', tamam ? 'tamam' : '', yazi); s.sart.appendChild(l); };
    if (alindi) {
      madde(true, T.alindi);
    } else {
      madde(i.kutuTamam, i.kutuTamam ? '20×20 cm ✓' : T.kosulKutu);
      madde(i.sinav === 'gecildi', i.sinav === 'gecildi' ? T.kosulSinavTamam + ' ✓' : T.kosulSinav);
      const eksik = Math.max(0, GA.sinirsizFiyat - G.puan());
      madde(eksik === 0, eksik === 0 ? gp(GA.sinirsizFiyat) + ' ' + MT.magaza.gp + ' ✓' : Y.doldur(T.kosulPuan, { eksik: gp(eksik) }));
    }
    const d = G.sinirsizAlinabilir();
    s.tus.hidden = alindi;
    s.tus.disabled = !d.ok;
    s.tus.classList.toggle('hazir', d.ok);
    s.tus.textContent = '';
    s.tus.appendChild(el('span', 'm-tus-yazi', T.al));
    s.tus.appendChild(el('b', 'm-fiyat', gp(GA.sinirsizFiyat) + ' ' + MT.magaza.gp));
    const durum = G.sinavDurumu();
    s.sinav.hidden = alindi || durum === 'kilitli';
    s.sinav.textContent = durum === 'gecildi' ? T.sinavTusGecildi : T.sinavTus;
    s.sinav.classList.toggle('vurgulu', durum === 'acik');
  }

  function dogusKur() {
    const T = MT.magaza.dogus;
    const kok = el('div', 'm-kart m-dogus');
    const ust = el('div', 'm-kart-ust');
    const ikon = el('div', 'm-ikon'); ikon.innerHTML = IKON.kilit;
    const yazi = el('div', 'm-yazi');
    yazi.appendChild(el('b', 'm-ad', T.ad));
    yazi.appendChild(el('small', 'm-acik', T.acik));
    ust.appendChild(ikon); ust.appendChild(yazi);
    kok.appendChild(ust);
    kok.appendChild(el('p', 'm-dogus-not', T.kilitli));
    MG.dogus = { kok };
    return kok;
  }

  /* ---------- Başlık çizgisi ve ekran ---------- */
  function cizgiYaz() {
    const T = MT.magaza.sinirsiz;
    const i = G.sinirsizIlerleme();
    const e = O.Arayuz.$('magazaCizgi');
    if (G.sinirsiz()) { e.textContent = T.alindi; e.classList.add('alindi'); return; }
    e.classList.remove('alindi');
    e.textContent = Y.doldur(T.cizgi, { puan: i.puanYuzde, sinav: T.sinavDurum[i.sinav] });
  }

  function kartlariCiz() {
    const kap = O.Arayuz.$('magazaKartlar');
    if (!kap.firstChild) {
      MG.kartlar = {};
      GA.sira.forEach((id) => kap.appendChild(kartKur(id)));
      kap.appendChild(sinirsizKur());
      kap.appendChild(dogusKur());
    }
    GA.sira.forEach(kartYenile);
    sinirsizYenile();
    if (O.DogusEkrani && MG.dogus) O.DogusEkrani.kartYenile(MG.dogus.kok);
    cizgiYaz();
  }

  function altTuslar() {
    const U = O.Arayuz, K = O.Kayit.veri.kaos;
    const b = U.$('magazaBirincil'), i = U.$('magazaIkincil');
    if (MG.donus === 'bolumsonu') {
      b.textContent = Y.doldur(MT.magazaSonraki, { bolum: K.bolum });
      i.textContent = MT.anaMenu; i.hidden = false;
    } else if (MG.donus === 'bolumkaybi') {
      b.textContent = MT.magazaTekrar;
      i.textContent = MT.anaMenu; i.hidden = false;
    } else {
      b.textContent = MT.magazaGeri;
      i.hidden = true;
    }
  }

  function bakiyeYaz(anlik) {
    MG.sayac.ayarla(G.puan(), anlik);
  }

  MG.ac = function (donus) {
    const U = O.Arayuz;
    MG.donus = donus || 'menu';
    MG.acik = true;
    U.afislerTemizle();   // oyundan kalan bildirim mağazanın tuşunu örtmesin
    if (!MG.sayac) { MG.sayac = U.yuvarlayici(U.$('magazaBakiye'), G.puan()); }
    bakiyeYaz(true);
    kartlariCiz();
    altTuslar();
    // en ucuz alınabilir şeyi göster
    const alinabilir = GA.sira.filter((id) => G.alinabilir(id).ok).length + (G.sinirsizAlinabilir().ok ? 1 : 0);
    const sinavVar = !G.sinirsiz() && G.sinavDurumu() === 'acik';
    U.$('magazaNot').textContent = alinabilir > 0 ? MT.magazaYeniAl : G.sinirsiz() ? '' : sinavVar ? MT.magazaSinav : MT.magazaYok;
    U.$('magazaNot').classList.toggle('var', alinabilir > 0);
    U.ekranGoster('magaza');
    document.querySelectorAll('.m-kart').forEach((k, n) => { k.style.animationDelay = (0.04 + n * 0.05) + 's'; k.classList.remove('gel'); void k.offsetWidth; k.classList.add('gel'); });
  };

  MG.kapat = function () {
    MG.acik = false;
    O.Arayuz.ekranGizle('magaza', { sessiz: true });
  };

  /* ---------- Satın alma ---------- */
  function paraUcur(kaynak, hedef, adet) {
    // altın paralar bakiyeden karta uçar (saf CSS animasyonu, ekran dışına taşmaz)
    const kb = kaynak.getBoundingClientRect(), hb = hedef.getBoundingClientRect();
    for (let i = 0; i < adet; i++) {
      const p = el('i', 'm-para');
      const x0 = kb.left + kb.width / 2, y0 = kb.top + kb.height / 2;
      const x1 = hb.left + hb.width * (0.25 + Math.random() * 0.5), y1 = hb.top + hb.height * (0.2 + Math.random() * 0.4);
      p.style.setProperty('--x0', x0 + 'px'); p.style.setProperty('--y0', y0 + 'px');
      p.style.setProperty('--dx', (x1 - x0) + 'px'); p.style.setProperty('--dy', (y1 - y0) + 'px');
      p.style.animationDelay = (i * 0.035) + 's';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1100 + i * 40);
    }
  }

  MG.al = function (id) {
    const U = O.Arayuz, k = MG.kartlar[id];
    if (MG._kilit) return;   // satın alma sonrası kartlar yeniden çizilene kadar çift tık ikinci seviye almasın
    const d = G.alinabilir(id);
    if (!d.ok) {
      if (d.neden === 'puan') {
        if (O.Ses) O.Ses.yetmez();
        k.tus.classList.remove('titre'); void k.tus.offsetWidth; k.tus.classList.add('titre');
      }
      return;
    }
    const eskiCm = G.kutuCm();
    const r = G.satinAl(id);
    if (!r.ok) return;
    MG._kilit = true;
    bakiyeYaz(false);
    if (O.Ses) O.Ses.kasa(r.seviye);
    O.Efekt.titre([12, 40, 20]);
    paraUcur(U.$('magazaBakiye'), k.kok, Math.min(14, 4 + Math.round(Math.sqrt(r.fiyat) / 6)));
    const kb = k.kok.getBoundingClientRect();
    if (O.Efekt && O.Efekt.konfeti) O.Efekt.konfeti(kb.left + kb.width / 2, kb.top + 30, 40);
    // sıradaki bölümün başlığında söylenir (Hızlı Başlangıç kutusu zaten daha büyükse söylenmez)
    if (id === 'kutu' && G.kutuCm() > eskiCm) MG.yeniKutu = degerYazi(id, r.seviye);
    const eskiKare = id === 'kutu' && k.kok.querySelector('.m-kare.simdi'), eskiBoy = eskiKare ? eskiKare.offsetWidth : 0;
    k.kok.classList.remove('satin-alindi'); void k.kok.offsetWidth; k.kok.classList.add('satin-alindi');
    const sev = r.seviye;
    setTimeout(() => {
      MG._kilit = false;
      kartlariCiz();
      const yeni = MG.kartlar[id];
      yeni.kok.classList.add('satin-alindi', 'bitti-gecis');
      U.pop(yeni.ikon, 'pop-buyuk');
      U.pop(yeni.degerler.querySelector('.simdi b'), 'pop-buyuk');
      const dolu = yeni.pipler.children[sev - 1];
      if (dolu) dolu.classList.add('yeni');
      // yeni kutu resimde eski boyundan yeni boyuna büyür
      const kare = eskiBoy && yeni.kok.querySelector('.m-kare.simdi');
      if (kare && kare.animate && !O.Efekt.azaltilmis()) kare.animate([{ width: eskiBoy + 'px', height: eskiBoy + 'px' }, { width: kare.style.width, height: kare.style.height }], { duration: 520, easing: 'cubic-bezier(0.3, 1.5, 0.5, 1)' });
    }, 260);
    // alındığı kartın üstünde görünür; ekran okuyucu da duysun
    U.$('magazaDuyuru').textContent = Y.doldur(MT.magaza.alindiDuyuru, { ad: MT.magaza.yukseltmeler[id].ad, deger: degerYazi(id, sev) });
    const alinabilir = GA.sira.filter((x) => G.alinabilir(x).ok).length;
    U.$('magazaNot').textContent = alinabilir > 0 ? MT.magazaYeniAl : '';
    U.$('magazaNot').classList.toggle('var', alinabilir > 0);
    if (O.Cekirdek && O.Cekirdek.menuYaz) O.Cekirdek.menuYaz();
  };

  /* Sınırsız Kutu: oyunun en büyük kutlaması */
  MG.sinirsizAl = function () {
    const U = O.Arayuz, M = O.Masaustu, E = O.Efekt;
    if (G.sinirsiz() || MG._sinirsizKilit) return;   // zaten alındı (çift tık): sessizce bırak
    const d = G.sinirsizAlinabilir();
    if (!d.ok) { if (O.Ses) O.Ses.yetmez(); return; }
    const r = G.sinirsizAl();
    if (!r.ok) return;
    bakiyeYaz(false);
    MG.sinirsizKutla();
    setTimeout(() => { kartlariCiz(); U.$('magazaNot').textContent = ''; }, 400);
    if (O.Cekirdek && O.Cekirdek.menuYaz) O.Cekirdek.menuYaz();
  };

  MG.sinirsizKutla = function () {
    const U = O.Arayuz, M = O.Masaustu, E = O.Efekt, T = MT.magaza.sinirsiz;
    if (O.Ses) O.Ses.sinirsizKutlama();
    document.body.classList.add('sinirsiz-kutlama');
    setTimeout(() => document.body.classList.remove('sinirsiz-kutlama'), 4200);
    U.afis(T.kutlamaBaslik, T.kutlamaAlt, { sinif: 'afis-sinirsiz', sure: 4200 });
    E.parilt(1.6);
    E.sars(0.6);
    for (let i = 0; i < 14; i++) E.fisek(Y.rast(M.W * 0.1, M.W * 0.9), Y.rast(M.H * 0.1, M.H * 0.5), { gecikme: 0.2 + i * 0.28 });
    for (let i = 0; i < 5; i++) setTimeout(() => E.konfeti(Y.rast(M.W * 0.2, M.W * 0.8), M.H * 0.9, 110), 300 + i * 500);
    const kok = MG.sinirsiz && MG.sinirsiz.kok;
    if (kok) {
      kok.classList.remove('kutlanan'); void kok.offsetWidth; kok.classList.add('kutlanan');
      const b = kok.getBoundingClientRect();
      paraUcur(U.$('magazaBakiye'), kok, 22);
      for (let i = 0; i < 4; i++) setTimeout(() => E.konfeti(b.left + b.width * Math.random(), b.top, 60), 200 + i * 350);
    }
  };

  MG.sinavaGir = function () {
    if (O.Kaos && O.Kaos.sinavBaslat) { MG.kapat(); O.Kaos.sinavBaslat(); }
  };

  /* ---------- Tuşlar ---------- */
  MG.tuslariBagla = function () {
    const U = O.Arayuz, KS = O.Kaos;
    U.$('magazaBirincil').addEventListener('click', () => {
      const donus = MG.donus;
      MG.kapat();
      if (donus === 'bolumsonu') KS.baslat(O.Kayit.veri.kaos.bolum);
      else if (donus === 'bolumkaybi') { if (KS.sinavmi) KS.sinavBaslat(); else KS.baslat(KS.bolum); }
      else { U.ekranGoster('menu', { sessiz: true, odaksiz: true }); }
    });
    U.$('magazaIkincil').addEventListener('click', () => { MG.kapat(); O.Cekirdek.menuyeDon(); });
    U.$('menuMagaza').addEventListener('click', () => { U.ekranGizle('menu', { sessiz: true }); MG.ac('menu'); });
    U.$('bsMagaza').addEventListener('click', () => {
      O.Kaos.ozetNo++;   // özetin kalan sayıları ve sesleri mağazaya taşmasın
      U.ekranGizle('bolumsonu', { sessiz: true }); MG.ac('bolumsonu');
    });
    U.$('bkMagaza').addEventListener('click', () => { U.ekranGizle('bolumkaybi', { sessiz: true }); MG.ac('bolumkaybi'); });
  };

  /* Menüdeki işaret: alınabilecek bir şey varsa "!" yanar */
  MG.alinacakVar = () => GA.sira.some((id) => G.alinabilir(id).ok) || G.sinirsizAlinabilir().ok;
  MG.menuIsareti = function () {
    const i = document.getElementById('menuMagazaIsaret');
    if (!i) return;
    i.hidden = !MG.alinacakVar();
  };
})();
