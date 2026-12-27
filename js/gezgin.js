/* =====================================================================
   Masaüstü Kaosu – DOSYA GEZGİNİ
   Klasörler, arşivler, "Bu bilgisayar", "Giriş" ve Geri Dönüşüm Kutusu.
   Sekmeler, adres satırı, arama, komut çubuğu, sıralama ve görünüm gerçekten
   çalışır; yeni, kes, yapıştır, sil gibi işler yalnızca bu oturumda tutulur
   (sayfa yenilenince klasörler eski hâline döner). Masaüstündeki simgelere
   buradan dokunulmaz: onları kutu çizerek atmak oyunun kendisidir.
   Çizim parçaları js/dosyapenceresi.js'ten (O.DosyaPenceresi) gelir.
   ===================================================================== */
(function (O) {
  'use strict';
  const P = O.DosyaPenceresi, D = O.Dosya;
  const G = O.Gezgin = {};
  const M = () => O.METIN.gezgin, A = () => O.AYARLAR.gezgin, doldur = (s, v) => O.Y.doldur(s, v);
  const SABIT = () => O.METIN.masaSabit, YAN = () => O.METIN.dosya.yan;
  const BILGISAYAR = () => SABIT()[1][0], COP = () => SABIT()[0][0];
  const el = P.el, ikonlu = P.ikonKoy;

  let sekmeler = [], etkin = 0;        // her sekme: { konum, geri: [], ileri: [] }
  let klasorler = Object.create(null); // görülen klasörlerin içi: { anahtar: [öğe] }; değişenler kalici.js'te de durur
  let copKalan = null, silinen = [];   // Geri Dönüşüm Kutusu: kendi eşyası + oyuncunun sildikleri
  let sonAcilan = [];
  G.pano = null;                       // tek pano: masaüstü (sagtik.js) ile pencere aynı şeyi kesip yapıştırır. { it, kes, nereden, simge }
  const siralama = { anahtar: 'ad', yon: 1 }, gorunumler = {};

  /* ---------- Konum: nerede olduğumuz ---------- */
  const bildikMi = (ad) => YAN().some((y) => y[0] === ad);
  function parca(ad, tip, kaynak) { return { ad, tip, kaynak: kaynak || ad }; }
  function konumYap(yol, bos) {
    const son = yol[yol.length - 1];
    const o = son.tip === 'giris' || bos ? { tur: 'klasor', icindekiler: [] } : D.icerik(son.kaynak, son.tip);
    if (o.tur !== 'klasor' && o.tur !== 'arsiv') { o.tur = 'klasor'; o.icindekiler = []; }
    o.ad = son.ad; o.kaynak = son.kaynak; o.tip = son.tip; o.yol = yol; o.bos = !!bos;
    o.anahtar = yol.map((y) => y.kaynak).join('/');
    return o;
  }
  G.konum = function (ad, tip, ust, kaynak, bos) {
    if (!kaynak || kaynak === ad) { if (ad === BILGISAYAR()) tip = 'bilgisayar'; else if (ad === COP()) tip = 'copkutusu'; }
    if (tip === 'bilgisayar' || tip === 'copkutusu' || tip === 'giris') return konumYap([parca(ad, tip)]);
    const kok = parca(BILGISAYAR(), 'bilgisayar'), kendisi = parca(ad, tip, kaynak);
    if (bildikMi(ad) && !kaynak) return konumYap([kok, kendisi]);
    return konumYap((ust ? ust.yol : [kok, parca(YAN()[0][0], 'klasor')]).concat([kendisi]), bos);
  };
  const giris = () => G.konum(M().giris, 'giris');

  /* ---------- Klasörlerin içi ---------- */
  const ogeYap = (ad) => ({ ad, kaynak: ad, tip: ad === BILGISAYAR() ? 'bilgisayar' : ad === COP() ? 'copkutusu' : O.Simgeler.tipBul(ad) });
  const KL = () => O.Kalici;
  const masaYolu = G.masaYolu = () => G.konum(YAN()[0][0], 'klasor').anahtar;
  /* Bu klasör değişti: sayfa kapanınca da öyle kalsın */
  function degisti(anahtar) { if (klasorler[anahtar]) KL().veri.klasor[anahtar] = klasorler[anahtar]; KL().degisti(); }
  const altinda = (anahtar, yol) => anahtar === yol || anahtar.indexOf(yol + '/') === 0;
  /* Klasörün yeri değişti: içi ve alt klasörleri de onunla gelsin */
  function yoluTasi(eski, yeni) {
    if (eski === yeni) return;
    [klasorler, KL().veri.klasor].forEach((t) => Object.keys(t).forEach((k) => { if (altinda(k, eski)) { t[yeni + k.slice(eski.length)] = t[k]; delete t[k]; } }));
  }
  function klasordenAl(it, yer) { const e = klasorler[yer], i = e ? e.indexOf(it) : -1; if (i >= 0) e.splice(i, 1); return i >= 0; }
  /* Pencerede kesilen öğe masaüstüne yapıştırıldı: eski yerinden çıksın, klasörse içi de gelsin */
  G.masayaTasi = function () {
    const p = G.pano; G.pano = null; if (!klasordenAl(p.it, p.nereden)) return;
    yoluTasi(p.nereden + '/' + p.it.kaynak, masaYolu() + '/' + p.it.kaynak); degisti(p.nereden);
  };
  /* Masaüstündeki simge bir klasörün üstüne bırakıldı: klasörün içine taşınır (klasörse içindekilerle birlikte) */
  G.klasoreKoy = function (hedef, simge, it) {
    const h = hedef._oge || { kaynak: hedef.ad }, o = G.konum(hedef.ad, hedef.tip, null, h.kaynak, h.bos), l = ogeler(o);
    if (l.length >= O.AYARLAR.kalici.ogeEnCok || !O.SagTik.masadanAl(simge)) return false;
    yoluTasi(masaYolu() + '/' + it.kaynak, o.anahtar + '/' + it.kaynak);
    it.ad = O.SagTik.bosAd(it.ad, l.map((x) => x.ad)); l.push(it); degisti(o.anahtar);
    return true;
  };
  G.panoDolu = () => { const p = G.pano; return !!p && (!p.kes || !!p.simge || (klasorler[p.nereden] || []).indexOf(p.it) >= 0); };
  /* Tamamen silinen klasörün içi ve yazının metni de gitsin */
  function yokEt(it) {
    const yol = it.eskiYer && it.eskiYer + '/' + it.kaynak, n = KL().veri.not;
    [klasorler, KL().veri.klasor].forEach((t) => Object.keys(t).forEach((k) => {
      if (!yol || !altinda(k, yol)) return;
      t[k].forEach((x) => { delete n[x.kimlik || x.kaynak]; }); delete t[k];
    }));
    if (it.kimlik || it.bos) delete n[it.kimlik || it.kaynak];
  }
  /* Kopya: kendi kimliği olur, birini değiştirmek ötekini değiştirmez */
  G.cogalt = function (it, eskiUst, yeniUst) {
    const k = { ad: it.ad, kaynak: it.kaynak, tip: it.tip, bos: it.bos, zaman: Date.now() };
    if (it.tip === 'klasor') {
      const eski = eskiUst + '/' + it.kaynak; k.kaynak = KL().kimlik(); k.bos = true;
      const yeni = yeniUst + '/' + k.kaynak, ici = klasorler[eski] || (it.bos ? [] : (D.icerik(it.kaynak, 'klasor').icindekiler || []).map(ogeYap));
      klasorler[yeni] = ici.map((x) => (x.tip === 'klasor' && (x.bos || klasorler[eski + '/' + x.kaynak]) ? G.cogalt(x, eski, yeni) : x.tip === 'klasor' ? Object.assign({}, x, { _el: null }) : G.cogalt(x, eski, yeni)));
      degisti(yeni);
    } else {
      const eski = it.kimlik || it.kaynak, y = KL().kimlik();
      if (it.bos) k.kaynak = y; else k.kimlik = y;
      KL().notCogalt(eski, y);
    }
    return k;
  };
  /* Çöpe at: masaüstünden (sagtik.js) ya da klasörden */
  G.copeAt = function (it, yer, yerAdi, simgesiz) {
    it.eskiYer = yer || masaYolu(); it.eskiAd = yerAdi || YAN()[0][0]; silinen.push(it);
    while (silinen.length > O.AYARLAR.kalici.copEnCok) yokEt(silinen.shift());
    if (!simgesiz) copSimgesi(true); KL().veri.cop = silinen; KL().degisti();
  };
  function ogeler(o) {
    if (o.tip === 'copkutusu') {
      if (P.copBos) { copKalan = null; return silinen; }
      if (!copKalan) copKalan = o.icindekiler.map(ogeYap);
      return copKalan.concat(silinen);
    }
    if (o.konu && o.konu.canli) {      // Masaüstü: o an gerçekten duran simgeler
      const l = (O.Masaustu && O.Masaustu.simgeler) || [];
      return o.icindekiler.map((ad) => { const s = l.find((x) => x.ad === ad && x._oge); return s ? Object.assign({}, s._oge) : ogeYap(ad); });
    }
    return klasorler[o.anahtar] || (klasorler[o.anahtar] = o.icindekiler.map(ogeYap));
  }
  /* Bu klasörde değişiklik yapılabilir mi? Yapılamazsa kısa yanıtını verir */
  function engel(o) {
    if (o.konu && o.konu.canli) return M().masaustuKorumali;
    if (o.tip === 'arsiv') return M().arsivKorumali;
    if (o.tip === 'copkutusu') return M().copKorumali;
    return o.tip === 'klasor' ? null : M().korumali;
  }
  /* Tarih, tür, boyut: addan türetilir, aynı dosyada hep aynı çıkar */
  function bilgisi(it) {
    if (it._bilgi) return it._bilgi;
    const k = D.karma(it.kaynak), r = D.rnd(k), uz = (/\.([a-z0-9]{1,5})$/i.exec(it.ad) || [])[1];
    const aralik = (A().boyut || {})[it.tip];
    const t = it.zaman || Date.now() - (r() * r() * A().tarihGun + 0.05) * 864e5;
    const tur = M().turler[it.tip] || M().turler.diger;
    return (it._bilgi = {
      zaman: t, tarih: tarihYaz(t), tur: doldur(tur, { uz: (uz || '').toLocaleUpperCase('tr') }),
      kb: it.bos && it.tip !== 'klasor' ? 0 : aralik ? Math.round(aralik[0] + r() * r() * (aralik[1] - aralik[0])) : null,
    });
  }
  const iki = (n) => String(n).padStart(2, '0');
  function tarihYaz(t) { const d = new Date(t); return iki(d.getDate()) + '.' + iki(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + iki(d.getHours()) + ':' + iki(d.getMinutes()); }
  const boyutYaz = (kb) => (kb == null ? '' : kb.toLocaleString('tr-TR') + ' KB');
  G.sirala = function (l, anahtar, yon) {
    const deger = { ad: (x) => x.ad, tarih: (x) => bilgisi(x).zaman, tur: (x) => bilgisi(x).tur, boyut: (x) => bilgisi(x).kb || 0 }[anahtar];
    const kars = (a, b) => (typeof a === 'string' ? a.localeCompare(b, 'tr', { numeric: true, sensitivity: 'base' }) : a - b);
    return l.slice().sort((a, b) => ((b.tip === 'klasor') - (a.tip === 'klasor')) || yon * kars(deger(a), deger(b)) || kars(a.ad, b.ad));   // klasörler hep üstte
  };
  // Aramada büyük-küçük harf ve ı/i, ş/s gibi farklar önemsizdir ("sise" yazan "şişe"yi bulur)
  G.duz = (yazi) => String(yazi || '').trim().toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  G.suz = (l, yazi) => { const q = G.duz(yazi); return q ? l.filter((x) => G.duz(x.ad).indexOf(q) >= 0) : l; };

  /* ---------- Gezinme ve sekmeler ---------- */
  G.acik = () => sekmeler.length > 0;
  G.simdiki = () => sekmeler[etkin] && sekmeler[etkin].konum;
  G.sifirla = () => { sekmeler = []; etkin = 0; };
  G.sakla = (d) => { if (d) { sekmeler = d.sekmeler; etkin = d.etkin; } return { sekmeler, etkin }; };
  G.git = function (o) {
    const s = sekmeler[etkin];
    if (!s) { sekmeler = [{ konum: o, geri: [], ileri: [] }]; etkin = 0; }
    else if (s.konum.anahtar !== o.anahtar) { s.geri.push(s.konum); s.ileri = []; s.konum = o; }
    P.goster(sekmeler[etkin].konum); odakla();
  };
  G.geri = function () { const s = sekmeler[etkin]; if (!s || !s.geri.length) return; s.ileri.push(s.konum); s.konum = s.geri.pop(); P.goster(s.konum); odakla(); };
  G.ileri = function () { const s = sekmeler[etkin]; if (!s || !s.ileri.length) return; s.geri.push(s.konum); s.konum = s.ileri.pop(); P.goster(s.konum); odakla(); };
  G.yukari = function () { const y = G.simdiki().yol; if (y.length > 1) G.git(konumYap(y.slice(0, -1))); };
  G.yeniSekme = function (o) {
    if (sekmeler.length >= A().sekmeEnCok) { P.soyle(M().sekmeCok); return; }
    sekmeler.push({ konum: o || giris(), geri: [], ileri: [] }); etkin = sekmeler.length - 1; P.goster(G.simdiki()); odakla();
  };
  function sekmeKapat(i) {
    sekmeler.splice(i, 1);
    if (!sekmeler.length) { P.kapat(); return; }
    if (etkin >= i && etkin > 0) etkin--;
    P.goster(G.simdiki());
  }
  // Pencere zaten açıkken klasör değiştiyse odak dosya listesinde kalsın (ilk açılışta odağı pencere verir)
  function odakla() {
    const U = O.Arayuz; if (!U || U.acikEkran !== 'dosya') return;
    const l = document.querySelector('#dosyaGovde .gez-liste [tabindex="0"]') || document.querySelector('#dosyaGovde .gez-liste'); if (l) l.focus({ preventScroll: true });
  }
  const ikonAdi = (o) => {
    if (o.tip === 'giris') return 'g-giris'; if (o.tip === 'bilgisayar') return 'goruntu'; if (o.tip === 'copkutusu') return 'k-cop';
    const y = o.yol.length === 2 && YAN().find((x) => x[0] === o.kaynak); return y ? y[1] : 'klasor';
  };

  function ac(it, o) {
    if (it.disk) { G.git(G.konum(it.ad, 'klasor', o)); return; }
    if (it.tip === 'klasor' || it.tip === 'bilgisayar' || it.tip === 'copkutusu' || it.tip === 'arsiv') {
      const ust = it.konum || o; G.git(G.konum(it.ad, it.tip, ust.yol && ust.tip !== 'giris' && ust.tip !== 'copkutusu' ? ust : null, it.kaynak !== it.ad || !bildikMi(it.ad) ? it.kaynak : null, it.bos)); return;
    }
    if (o.tip !== 'giris' && o.tip !== 'copkutusu') sonAcilan = [{ it, konum: o }].concat(sonAcilan.filter((x) => x.it !== it && x.it.kaynak !== it.kaynak)).slice(0, A().sonOge);
    P.dosyaAc(it);
  }
  /* Giriş sayfasındaki "Son öğeler": bu oturumda açılanlar, yetmezse bildik klasörlerden birkaçı */
  function sonOgeler() {
    const l = sonAcilan.map((x) => Object.assign({}, x.it, { konum: x.konum }));
    [2, 1, 3].forEach((n) => {
      const k = G.konum(YAN()[n][0], 'klasor');
      ogeler(k).filter((x) => x.tip !== 'klasor' && !l.some((y) => y.kaynak === x.kaynak)).slice(0, 2).forEach((x) => l.push(Object.assign({}, x, { konum: k })));
    });
    return l.slice(0, A().sonOge);
  }

  /* ---------- Pencerenin içi ---------- */
  G.ciz = function (o, g) {
    const m = M(), s = sekmeler[etkin] || { geri: [], ileri: [] };
    if (o.konu && o.konu.canli) { const taze = D.icerik(o.kaynak, o.tip); if (taze.icindekiler) o.icindekiler = taze.icindekiler; }
    let secili = null, aranan = '', hepsi = [];
    P.sekmeKoy((sekmeler.length ? sekmeler : [{ konum: o }]).map((x) => ({ ad: x.konum.ad, ikon: ikonAdi(x.konum) })), etkin, {
      sec: (i) => { etkin = i; P.goster(G.simdiki()); }, kapat: sekmeKapat, yeni: () => G.yeniSekme(),
    });

    // --- gezinme satırı ---
    const gez = el('div', 'gez-gezinme'), yol = el('nav', 'gez-yol'), ara = el('div', 'gez-ara'), kutu = el('input');
    const t1 = P.dugme('dx-tus', 'geri', m.geri, G.geri), t2 = P.dugme('dx-tus', 'ileri', m.ileri, G.ileri), t3 = P.dugme('dx-tus', 'yukari', m.yukari, G.yukari);
    t1.disabled = !s.geri.length; t2.disabled = !s.ileri.length; t3.disabled = o.yol.length < 2; t2.classList.add('gez-ileri');
    const t4 = P.dugme('dx-tus gez-yenile', 'yenile', m.yenile, () => { t4.classList.remove('dondu'); void t4.offsetWidth; t4.classList.add('dondu'); if (o.konu && o.konu.canli) { const z = D.icerik(o.kaynak, o.tip); o.icindekiler = z.icindekiler; } listele(); P.soyle(m.yenilendi); });
    yol.setAttribute('aria-label', m.yol);
    ikonlu(yol, ikonAdi(o));
    o.yol.forEach((y, i) => {
      const son = i === o.yol.length - 1;
      yol.appendChild(ikonlu(el('i', 'gez-ok'), 'g-sag'));
      const b = el('button', null, y.ad); b.type = 'button'; b.title = y.ad; if (son) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', () => { if (son) listele(); else G.git(konumYap(o.yol.slice(0, i + 1))); });
      yol.appendChild(b);
    });
    kutu.type = 'text'; kutu.maxLength = 40; kutu.placeholder = doldur(m.ara, { ad: o.ad }); kutu.setAttribute('aria-label', kutu.placeholder); kutu.autocomplete = 'off'; kutu.spellcheck = false;
    const araSil = P.dugme('dx-tus', 'carpi', m.aramaSil, () => { kutu.value = ''; aranan = ''; listele(); kutu.focus(); }); araSil.hidden = true;
    kutu.addEventListener('input', () => { aranan = kutu.value; listele(); });
    kutu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && kutu.value) { e.preventDefault(); e.stopPropagation(); araSil.click(); }
      else if (e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); if (hepsi.length) sec(hepsi[0], true); }
    });
    ara.append(kutu, araSil); ikonlu(ara, 'ara');
    gez.append(t1, t2, t3, t4, yol, ara);

    // --- komut çubuğu ---
    const arac = el('div', 'gz-arac gez-komut'); arac.setAttribute('role', 'toolbar'); arac.setAttribute('aria-label', m.komutlar);
    const secimlik = [];
    const komut = (ikon, ad, f, yazi, secimIster) => { const b = P.dugme(yazi ? 'yazili' : null, ikon, ad, f, yazi); if (secimIster) secimlik.push(b); arac.appendChild(b); return b; };
    const menulu = (ikon, ad, f) => { const b = P.dugme('yazili', ikon, ad, null, true); ikonlu(b, 'g-asagi'); b.lastChild.setAttribute('class', 'gez-inik'); P.menuDugmesi(b, f); arac.appendChild(b); return b; };
    const secimle = (f, iste) => () => { if (iste !== false && !secili) { P.soyle(m.secYok); return; } const h = engel(o); if (h && iste !== 'okur') { P.soyle(h); return; } f(secili); };
    const isler = {
      yeniKlasor: secimle(() => ekle('klasor'), false), yeniMetin: secimle(() => ekle('metin'), false),
      kes: secimle((it) => { G.pano = { it, kes: true, nereden: o.anahtar }; listele(); P.soyle(doldur(m.kesildi, { ad: it.ad })); }),
      kopyala: secimle((it) => { if (it.disk || it.tip === 'bilgisayar' || it.tip === 'copkutusu') { P.soyle(m.korumali); return; } G.pano = { it, kes: false, nereden: o.anahtar }; listele(); P.soyle(doldur(m.kopyalandi, { ad: it.ad })); }, 'okur'),
      yapistir: secimle(yapistir, false), adlandir: secimle((it) => adlandir(it)), sil: secimle(sil),
    };
    if (o.tip === 'copkutusu') {   // kutuyu gerçekten boşaltır, masaüstündeki simgesi de boşalır
      const b = komut('cop', O.METIN.dosya.copBosalt, () => bosalt(b), true); b.disabled = !ogeler(o).length;
      komut('g-geriyukle', m.geriYukle, () => { if (secili) geriYukle(secili); else P.soyle(m.secYok); }, true, true);
      arac.appendChild(P.ayrac());
    } else if (o.tip === 'arsiv') { komut('g-ayikla', m.ayikla, ayikla, true); arac.appendChild(P.ayrac()); } else {
      menulu('g-yeni', m.yeni, () => [{ ad: m.yeniKlasor, ikon: 'klasor', f: isler.yeniKlasor }, { ad: m.yeniMetin, ikon: 'sayfa', f: isler.yeniMetin }]);
      arac.appendChild(P.ayrac());
      komut('g-kes', m.kes, isler.kes, false, true); komut('g-kopyala', m.kopyala, isler.kopyala, false, true); komut('g-yapistir', m.yapistir, isler.yapistir);
      komut('g-adlandir', m.adlandir, isler.adlandir, false, true); komut('g-sil', m.sil, isler.sil, false, true);
      arac.appendChild(P.ayrac());
    }
    menulu('g-sirala', m.sirala, () => ['ad', 'tarih', 'tur', 'boyut'].map((k) => ({ ad: m.sutun[k], isaretli: siralama.anahtar === k, f: () => { siralama.anahtar = k; listele(); } }))
      .concat([null, { ad: m.artan, isaretli: siralama.yon > 0, f: () => { siralama.yon = 1; listele(); } }, { ad: m.azalan, isaretli: siralama.yon < 0, f: () => { siralama.yon = -1; listele(); } }]));
    const goreAyarla = (g2) => { gorunumler[o.anahtar] = g2; listele(); };
    menulu('g-gorunum', m.gorunum, () => [{ ad: m.ayrinti, ikon: 'g-gorunum', isaretli: gorunum() === 'ayrinti', f: () => goreAyarla('ayrinti') }, { ad: m.buyuk, ikon: 'g-buyuk', isaretli: gorunum() === 'buyuk', f: () => goreAyarla('buyuk') }]);
    // resim ve video klasörleri büyük simgelerle açılır, ötekiler ayrıntılarla
    const gorunum = () => gorunumler[o.anahtar] || (o.tip === 'bilgisayar' || (o.yol.length === 2 && (o.kaynak === YAN()[3][0] || o.kaynak === YAN()[5][0])) ? 'buyuk' : 'ayrinti');

    // --- sol bölme ---
    const orta = el('div', 'gez-orta'), yan = el('nav', 'gez-yan'), sag = el('div', 'gez-sag'); yan.setAttribute('aria-label', m.gezinti);
    const kokAd = o.yol[Math.min(1, o.yol.length - 1)].kaynak;
    const yanTus = (ad, ikon, tip) => {
      const b = P.dugme(null, ikon, ad, () => { const k = G.konum(ad, tip); if (k.anahtar !== o.anahtar) G.git(k); }, true);
      if (o.ad === ad || (o.yol.length > 1 && kokAd === ad)) { b.className = 'secili'; if (o.ad === ad) b.setAttribute('aria-current', 'page'); }
      yan.appendChild(b);
    };
    yanTus(m.giris, 'g-giris', 'giris'); yan.appendChild(el('hr'));
    YAN().forEach((y) => yanTus(y[0], y[1], 'klasor')); yan.appendChild(el('hr'));
    yanTus(BILGISAYAR(), 'goruntu', 'bilgisayar'); yanTus(COP(), 'k-cop', 'copkutusu');
    yan.addEventListener('keydown', (e) => { const y = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!y) return; const l = [...yan.querySelectorAll('button')], h = l[l.indexOf(document.activeElement) + y]; if (h) h.focus(); e.preventDefault(); e.stopPropagation(); });

    // --- sütun başlıkları ve liste ---
    const basliklar = el('div', 'gez-basliklar'), liste = el('div', 'gez-liste');
    ['ad', 'tarih', 'tur', 'boyut'].forEach((k) => {
      const b = el('button', 'gez-s-' + k); b.type = 'button'; b.appendChild(el('span', null, m.sutun[k])); ikonlu(b, 'g-asagi'); b.dataset.k = k;
      b.addEventListener('click', () => { if (siralama.anahtar === k) siralama.yon = -siralama.yon; else { siralama.anahtar = k; siralama.yon = 1; } listele(); });
      basliklar.appendChild(b);
    });
    liste.setAttribute('role', 'listbox'); liste.setAttribute('aria-label', o.ad); liste.tabIndex = 0;
    if (o.not) sag.appendChild(ikonlu(el('p', 'dosya-klasor-not gez-not', o.not), null));
    sag.append(basliklar, liste); orta.append(yan, sag);

    // --- durum çubuğu ---
    const durum = el('div', 'gez-durum'), dSayi = el('span'), dSecim = el('span', 'gez-secim'); durum.setAttribute('role', 'status');
    const kisa1 = P.dugme('dx-tus', 'g-gorunum', m.ayrinti, () => goreAyarla('ayrinti')), kisa2 = P.dugme('dx-tus', 'g-buyuk', m.buyuk, () => goreAyarla('buyuk'));
    durum.append(dSayi, dSecim, el('span', 'dx-esnek'), kisa1, kisa2);

    /* Bir öğe: ayrıntılar satırı, büyük simge, klasör karosu ya da disk */
    let sonDokunma = 'mouse';
    function ogeEl(it, bicim) {
      const e = el('div', 'gez-oge ' + bicim), im = el('span', 'gez-simge'), boy = bicim === 'satir' ? 20 : 48;
      e.setAttribute('role', 'option'); e.setAttribute('aria-selected', 'false'); e.tabIndex = -1; e._oge = it; it._el = e; e.title = it.ad;
      const bildik = (o.tip === 'bilgisayar' || o.tip === 'giris') && YAN().find((y) => y[0] === it.ad);
      if (it.disk) ikonlu(im, 'k-disk'); else if (bildik) ikonlu(im, bildik[1]); else if (it.tip === 'klasor') ikonlu(im, 'klasor'); else P.simgeKoy(im, it.kaynak, boy, it.tip);
      const ad = el('span', 'gez-ad', it.ad.replace(/_/g, '_\u200b')), b = it.disk ? null : bilgisi(it);   // alt çizgiden sonra satır kırılabilsin
      e.append(im, ad);
      if (it.disk) {
        const c = el('i', 'gez-doluluk' + (it.disk.dolu > 0.9 ? ' dolu' : '')), ic = el('i'); ic.style.width = Math.round(it.disk.dolu * 100) + '%'; c.appendChild(ic);
        const y = el('span', 'gez-disk-yazi'); y.append(ad, c, el('small', null, it.disk.yazi)); e.appendChild(y);
      } else if (bicim === 'karo') { const y = el('span', 'gez-disk-yazi'); y.append(ad, el('small', null, o.tip === 'giris' ? BILGISAYAR() : b.tur)); e.appendChild(y); }
      else if (bicim === 'satir') {
        e.append(el('span', 'gez-s-tarih', b.tarih), el('span', 'gez-s-tur', it.konum ? it.konum.ad : b.tur), el('span', 'gez-s-boyut', boyutYaz(b.kb)));
        ad.appendChild(el('small', 'gez-alt', b.tarih + (b.kb == null ? '' : ' · ' + boyutYaz(b.kb))));
      }
      if (G.pano && G.pano.kes && G.pano.it === it) e.classList.add('kesik');
      return e;
    }
    function listele(sessiz) {
      const eskiSec = secili, odakta = liste.contains(document.activeElement);
      liste.textContent = ''; hepsi = []; secili = null;
      const g2 = gorunum(), bolumlu = o.tip === 'bilgisayar' || o.tip === 'giris';
      const koy = (it, bicim) => { hepsi.push(it); liste.appendChild(ogeEl(it, bicim)); };
      const bolum = (ad, l, bicim) => { if (!l.length) return; const b = el('div', 'gez-bolum', ad); b.setAttribute('role', 'presentation'); liste.appendChild(b); l.forEach((x) => koy(x, bicim)); };
      liste.className = 'gez-liste ' + (bolumlu ? 'karolar' : g2) + (o.tip === 'giris' ? ' giris' : '');
      if (o.tip === 'giris') {
        bolum(m.hizli, G.suz(YAN().map((y) => ogeYap(y[0])), aranan), 'karo');
        bolum(m.son, G.suz(sonOgeler(), aranan), 'satir');
      } else if (o.tip === 'bilgisayar') {
        const l = G.suz(ogeler(o), aranan), sirali = g2 === 'ayrinti' ? G.sirala(l, siralama.anahtar, siralama.yon) : l;
        bolum(O.METIN.dosya.klasorler, sirali, g2 === 'ayrinti' ? 'satir' : 'karo');
        bolum(O.METIN.dosya.suruculer, G.suz((o.suruculer || []).map((d) => ({ ad: d.ad, kaynak: d.ad, tip: 'klasor', disk: d })), aranan), 'karo disk');
      } else G.sirala(G.suz(ogeler(o), aranan), siralama.anahtar, siralama.yon).forEach((x) => koy(x, g2 === 'ayrinti' ? 'satir' : 'simge'));
      if (!hepsi.length) liste.appendChild(el('p', 'gez-bos', aranan.trim() ? doldur(m.aramaBos, { yazi: aranan.trim() }) : o.tip === 'copkutusu' ? O.METIN.dosya.copBos : O.METIN.dosya.bosKlasor));
      basliklar.hidden = bolumlu || g2 !== 'ayrinti' || !hepsi.length;
      basliklar.querySelectorAll('button').forEach((b) => { const e = b.dataset.k === siralama.anahtar; b.classList.toggle('etkin', e); b.classList.toggle('artan', e && siralama.yon > 0); });
      kisa1.setAttribute('aria-pressed', String(g2 === 'ayrinti')); kisa2.setAttribute('aria-pressed', String(g2 === 'buyuk')); kisa1.hidden = kisa2.hidden = o.tip === 'giris';
      araSil.hidden = !kutu.value;
      const geriSec = eskiSec && hepsi.find((x) => x === eskiSec);
      if (geriSec) sec(geriSec, odakta); else { if (hepsi.length) { hepsi[0]._el.tabIndex = 0; liste.tabIndex = -1; } else liste.tabIndex = 0; durumYaz(); if (odakta) (hepsi.length ? hepsi[0]._el : liste).focus({ preventScroll: true }); }
      return sessiz;
    }
    function durumYaz() {
      dSayi.textContent = doldur(aranan.trim() ? m.suzuldu : m.durum, { n: hepsi.length });
      dSecim.textContent = secili ? m.secildi + (!secili.disk && bilgisi(secili).kb ? '  ' + boyutYaz(bilgisi(secili).kb) : '') : '';
      secimlik.forEach((b) => b.classList.toggle('sonuk', !secili));
    }
    function sec(it, odak) {
      if (secili && secili._el) { secili._el.classList.remove('secili'); secili._el.setAttribute('aria-selected', 'false'); }
      hepsi.forEach((x) => { x._el.tabIndex = -1; });
      secili = it;
      if (it) { it._el.classList.add('secili'); it._el.setAttribute('aria-selected', 'true'); it._el.tabIndex = 0; if (odak) { it._el.focus({ preventScroll: true }); if (it._el.scrollIntoView) it._el.scrollIntoView({ block: 'nearest' }); } }
      else if (hepsi.length) hepsi[0]._el.tabIndex = 0;
      durumYaz();
    }

    /* --- işler --- */
    const benzersiz = (ad, l) => {
      if (!l.some((x) => x.ad === ad)) return ad;
      const p = /^(.*?)(\.[a-z0-9]{1,5})?$/i.exec(ad); let n = 2; while (l.some((x) => x.ad === p[1] + ' (' + n + ')' + (p[2] || ''))) n++;
      return p[1] + ' (' + n + ')' + (p[2] || '');
    };
    function ekle(tip) {
      const l = ogeler(o), it = { ad: benzersiz(tip === 'klasor' ? m.klasorAd : m.metinAd, l), kaynak: KL().kimlik(), tip, bos: true, zaman: Date.now() };
      if (l.length >= O.AYARLAR.kalici.ogeEnCok) { P.soyle(m.klasorDolu); return; }
      l.push(it); degisti(o.anahtar); kutu.value = aranan = ''; listele(); sec(it, true); adlandir(it);
    }
    function yapistir() {
      if (!G.pano) { P.soyle(m.panoBos); return; }
      const l = ogeler(o), it = G.pano.it;
      if (l.length >= O.AYARLAR.kalici.ogeEnCok) { P.soyle(m.klasorDolu); return; }
      if (G.pano.kes) {
        if (G.pano.nereden === o.anahtar) { G.pano = null; listele(); return; }
        if (it.tip === 'klasor' && altinda(o.anahtar, G.pano.nereden + '/' + it.kaynak)) { P.soyle(m.kendineOlmaz); return; }
        if (G.pano.simge) { if (!O.SagTik.masadanAl(G.pano.simge)) { G.pano = null; P.soyle(m.panoBos); return; } } else if (!klasordenAl(it, G.pano.nereden)) { G.pano = null; P.soyle(m.panoBos); return; }
        yoluTasi(G.pano.nereden + '/' + it.kaynak, o.anahtar + '/' + it.kaynak);
        it.ad = benzersiz(it.ad, l); l.push(it); degisti(G.pano.nereden); degisti(o.anahtar); G.pano = null; listele(); sec(it, true);
      } else {
        const ayni = G.pano.nereden === o.anahtar, p = /^(.*?)(\.[a-z0-9]{1,5})?$/i.exec(it.ad);
        const k = G.cogalt(it, G.pano.nereden, o.anahtar); k.ad = benzersiz(ayni ? p[1] + m.kopyaEki + (p[2] || '') : it.ad, l);
        l.push(k); degisti(o.anahtar); listele(); sec(k, true);
      }
      P.soyle(doldur(m.yapistirildi, { ad: secili ? secili.ad : it.ad }));
    }
    function sil(it) {
      const l = ogeler(o), i = l.indexOf(it), y = hepsi[hepsi.indexOf(it) + 1] || hepsi[hepsi.indexOf(it) - 1]; if (i < 0) return;
      l.splice(i, 1); degisti(o.anahtar); G.copeAt(it, o.anahtar, o.ad); if (G.pano && G.pano.it === it) G.pano = null;
      if (O.Ses && O.Ses.arayuzTik) O.Ses.arayuzTik();
      listele(); if (y) sec(y, true); P.soyle(doldur(m.silindi, { ad: it.ad }));
    }
    function adlandir(it) {
      const ad = it._el && it._el.querySelector('.gez-ad'); if (!ad) return;
      const k = el('input', 'gez-adkutu'); k.type = 'text'; k.maxLength = A().adEnCok; k.value = it.ad; k.setAttribute('aria-label', m.adlandir); k.spellcheck = false;
      ad.textContent = ''; ad.appendChild(k); k.focus();
      const n = it.ad.lastIndexOf('.'); k.setSelectionRange(0, n > 0 ? n : it.ad.length);
      let bitti = false;
      const bitir = (kaydet) => {
        if (bitti) return; bitti = true;
        const y = O.SagTik.adTemizle(k.value); let ileti = null;
        if (kaydet && y !== it.ad) { if (!y) ileti = m.adBos; else if (ogeler(o).some((x) => x !== it && x.ad === y)) ileti = m.adVar; else { it.ad = y; it._bilgi = null; degisti(o.anahtar); ileti = doldur(m.adlandi, { ad: y }); } }
        listele(); if (hepsi.indexOf(it) >= 0) sec(it, true); if (ileti) P.soyle(ileti);
      };
      k.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); bitir(true); } else if (e.key === 'Escape') { e.preventDefault(); bitir(false); } });
      k.addEventListener('blur', () => bitir(true));
      ['click', 'dblclick', 'pointerdown'].forEach((x) => k.addEventListener(x, (e) => e.stopPropagation()));
    }
    function geriYukle(it) {
      if (it.eskiYer === masaYolu() && KL().veri.masa.length >= O.AYARLAR.kalici.masaEnCok) { P.soyle(O.METIN.sagTikMenu.dolu.join('. ')); return; }   // yer yoksa çöpte kalsın, kaybolmasın
      if (copKalan && copKalan.indexOf(it) >= 0) copKalan.splice(copKalan.indexOf(it), 1); else silinen.splice(silinen.indexOf(it), 1);
      const inen = G.konum(YAN()[1][0], 'klasor'), masa = masaYolu(); let adYer = it.eskiAd;
      if (it.eskiYer === masa) O.SagTik.masayaKoy(it);
      else {
        // eski klasörü de çöpteyse İndirilenler'e gelir
        const yetim = !klasorler[it.eskiYer] || silinen.some((x) => x.tip === 'klasor' && altinda(it.eskiYer, x.eskiYer + '/' + x.kaynak));
        const yol = yetim ? inen.anahtar : it.eskiYer, yer = yetim ? ogeler(inen) : klasorler[yol];
        if (yetim) { adYer = inen.ad; if (it.eskiYer) yoluTasi(it.eskiYer + '/' + it.kaynak, yol + '/' + it.kaynak); }
        it.ad = benzersiz(it.ad, yer); yer.push(it); degisti(yol);
      }
      delete it.eskiYer; delete it.eskiAd; KL().veri.cop = silinen; KL().degisti();
      if (!ogeler(o).length) { P.copBos = true; copKalan = null; copSimgesi(false); arac.querySelector('button').disabled = true; }
      listele(); P.soyle(doldur(m.geldi, { ad: it.ad, yer: adYer || inen.ad }));
    }
    function bosalt(b) {
      b.disabled = true; P.copBos = true; silinen.forEach(yokEt); silinen = []; KL().veri.cop = silinen; KL().degisti(); copKalan = null; secili = null;
      const l = [...liste.querySelectorAll('.gez-oge')], bekle = O.Efekt.azaltilmis() ? 0 : Math.min(55, 700 / (l.length || 1));
      l.forEach((x, i) => { x.style.animationDelay = i * bekle + 'ms'; x.classList.add('uctu'); });
      if (O.Ses) O.Ses.copBosalt(0.6, 0);
      setTimeout(() => { if (liste.isConnected) listele(); }, l.length * bekle + 260);
      copSimgesi(false);
    }
    function ayikla() {
      const inen = G.konum(YAN()[1][0], 'klasor'), l = ogeler(inen), ad = benzersiz(o.ad.replace(/\.[a-z0-9]{1,5}$/i, ''), l), it = { ad, kaynak: KL().kimlik(), tip: 'klasor', bos: true, zaman: Date.now() };
      l.push(it);
      const hedef = G.konum(ad, 'klasor', inen, it.kaynak, true); klasorler[hedef.anahtar] = ogeler(o).map((x) => ogeYap(x.kaynak)); degisti(inen.anahtar); degisti(hedef.anahtar);
      G.git(hedef); P.soyle(doldur(m.ayiklandi, { n: klasorler[hedef.anahtar].length, ad }));
    }

    /* --- fare, dokunma, klavye --- */
    const bul = (e) => { const x = e.target.closest('.gez-oge'); return x && x._oge; };
    let basZm = 0, uzunBasti = false;
    liste.addEventListener('pointerdown', (e) => {
      sonDokunma = e.pointerType || 'mouse'; uzunBasti = false; clearTimeout(basZm);
      const it = bul(e); if (sonDokunma === 'mouse' || !it) return;
      basZm = setTimeout(() => { uzunBasti = true; sec(it); }, A().uzunBas);   // dokunmatikte basılı tut: seç
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((x) => liste.addEventListener(x, () => clearTimeout(basZm)));
    P.temizlikEkle(() => clearTimeout(basZm));
    liste.addEventListener('click', (e) => {
      const it = bul(e);
      if (!it) { sec(null); return; }
      if (sonDokunma === 'mouse') sec(it, true); else if (!uzunBasti) ac(it, o);   // telefonda tek dokunuş açar
      uzunBasti = false;
    });
    liste.addEventListener('dblclick', (e) => { const it = bul(e); if (it && sonDokunma === 'mouse') ac(it, o); });
    sag.addEventListener('contextmenu', (e) => {
      e.preventDefault(); e.stopPropagation(); if (sonDokunma !== 'mouse') return;
      const it = bul(e); sec(it || null, !!it);
      const klasorMu = it && (it.tip === 'klasor' || it.tip === 'arsiv' || it.tip === 'bilgisayar');
      P.menuAc({ x: e.clientX, y: e.clientY }, o.tip === 'copkutusu' ? (it ? [{ ad: m.ac, f: () => ac(it, o) }, { ad: m.geriYukle, ikon: 'g-geriyukle', f: () => geriYukle(it) }] : [{ ad: m.yenile, ikon: 'yenile', f: () => t4.click() }])
        : it ? [{ ad: m.ac, kisa: 'Enter', f: () => ac(it, o) }].concat(klasorMu ? [{ ad: m.yeniSekmedeAc, f: () => G.yeniSekme(G.konum(it.ad, it.tip, o.tip === 'giris' ? null : o, it.disk || bildikMi(it.ad) ? null : it.kaynak, it.bos)) }] : [], [null,
          { ad: m.kes, ikon: 'g-kes', kisa: 'Ctrl+X', f: isler.kes }, { ad: m.kopyala, ikon: 'g-kopyala', kisa: 'Ctrl+C', f: isler.kopyala }, null,
          { ad: m.adlandir, ikon: 'g-adlandir', kisa: 'F2', f: isler.adlandir }, { ad: m.sil, ikon: 'g-sil', kisa: 'Del', f: isler.sil }])
          : [{ ad: m.yapistir, ikon: 'g-yapistir', kisa: 'Ctrl+V', f: isler.yapistir }, { ad: m.yenile, ikon: 'yenile', f: () => t4.click() }, null, { ad: m.yeni + ': ' + m.yeniKlasor, ikon: 'klasor', f: isler.yeniKlasor }, { ad: m.yeni + ': ' + m.yeniMetin, ikon: 'sayfa', f: isler.yeniMetin }]);
    });
    P.tuslar((e) => {
      const t = e.key, k = t.toLowerCase(), listede = liste.contains(document.activeElement) || document.activeElement === document.body;
      if (e.altKey) { const f = { ArrowLeft: G.geri, ArrowRight: G.ileri, ArrowUp: G.yukari }[t]; if (f) f(); return !!f; }
      if (e.ctrlKey || e.metaKey) {
        const f = { c: isler.kopyala, x: isler.kes, v: isler.yapistir, t: () => G.yeniSekme(), f: () => kutu.focus(), e: () => kutu.focus() }[k];
        if (!f || (o.tip === 'copkutusu' && 'cxv'.indexOf(k) >= 0)) return false; f(); return true;
      }
      if (t === 'F5') { t4.click(); return true; }
      if (t === 'Backspace') { G.geri(); return true; }
      if (!listede) return false;
      if (t === 'Enter') { if (secili) ac(secili, o); return true; }
      if (t === ' ') { const x = document.activeElement._oge; if (x) sec(x, true); return true; }
      if (t === 'F2' && o.tip !== 'copkutusu') { isler.adlandir(); return true; }
      if (t === 'Delete' && o.tip !== 'copkutusu') { isler.sil(); return true; }
      if (!hepsi.length || ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(t) < 0) return false;
      const i = hepsi.indexOf(secili); let h = null;
      if (i < 0) h = t === 'End' || t === 'ArrowUp' ? hepsi[hepsi.length - 1] : hepsi[0];
      else if (t === 'Home') h = hepsi[0]; else if (t === 'End') h = hepsi[hepsi.length - 1];
      else if (t === 'ArrowLeft') h = hepsi[i - 1]; else if (t === 'ArrowRight') h = hepsi[i + 1];
      else {   // yukarı/aşağı: ekranda gerçekten üstte/altta duran en yakın öğe
        const r = secili._el.getBoundingClientRect(), asagi = t === 'ArrowDown'; let enAz = Infinity;
        hepsi.forEach((x) => { const q = x._el.getBoundingClientRect(), dy = asagi ? q.top - r.top : r.top - q.top; if (dy < 4) return; const p = dy * 20 + Math.abs(q.left - r.left); if (p < enAz) { enAz = p; h = x; } });
      }
      if (h) sec(h, true); return true;
    });

    g.append(gez, arac, orta, durum);
    listele();
  };
  /* Masaüstündeki çöp kutusu simgesi dolu mu, boş mu görünsün */
  function copSimgesi(dolu) {
    if (dolu) { if (P.copBos) { copKalan = []; P.copBos = false; } } else P.copBos = true;
    const s = O.Masaustu && O.Masaustu.simgeler && O.Masaustu.simgeler.find((x) => x.tip === 'copkutusu' || x.tip === 'copkutusubos');
    if (s) s.tip = dolu ? 'copkutusu' : 'copkutusubos';
  }
  /* Testler: bu oturumda yapılan değişiklikleri unut */
  /* Kalıcı kayıt yeniden okundu ya da silindi: buradaki listeler de ona uysun */
  G.yenidenOku = () => { klasorler = Object.assign(Object.create(null), KL().veri.klasor); silinen = KL().veri.cop; copKalan = null; sonAcilan = []; G.pano = null; };
  /* Menüye dönünce çöpün kendi eşyası tazelenir */
  G.copSimgesi = copSimgesi;
  /* Masaüstündeki klasörün ya da arşivin içi (Özellikler penceresi öğeleri sayar) */
  G.icindekiler = (s) => { const it = s._oge || {}; return ogeler(G.konum(s.ad, s.tip, null, it.kaynak, it.bos)); };
  G.copTazele = () => { copKalan = null; };
  G.unut = () => { KL().sil(); sonAcilan = []; G.pano = null; Object.keys(gorunumler).forEach((k) => delete gorunumler[k]); siralama.anahtar = 'ad'; siralama.yon = 1; P.copBos = false; };
})(window.Oyun);
