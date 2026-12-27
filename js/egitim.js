/* =====================================================================
   Masaüstü Kaosu – EĞİTİM TURLARI
   Oyuna ilk kez giren oyuncuya, ad penceresinden sonra bir kez açılır.
   Önce oynanan turlar (TURLAR): kutudan güçlere, mini oyundan doluluğa kadar her şey yaparak öğrenilir.
   Sonra kısa bilgi kartları (KARTLAR): bölümler, dertler, yedek disk, mağaza, diğer modlar, görev çubuğu.
   Süre, puan, istatistik, başarım yok. "Bu turu geç" yalnızca o adımı, "Hepsini atla" eğitimin tamamını geçer.
   Güçler ve bölünen çöp gerçek kodla çalışır (kaos.js → KS.egitimAc / egitimKare / egitimKapat).
   Bitince doğrudan Kaos Modu başlar. Tekrar: Nasıl oynanır → Eğitimi tekrar oyna.
   Sayılar: ayarlar.js → egitim.  Yazılar: metinler.js → egitim.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y, A = O.AYARLAR, EA = A.egitim, MT = O.METIN.egitim;

  const EG = O.Egitim = { aktif: false, durum: 'yok', simgeCarpani: EA.simgeBoyut };   // durum: 'oyna' | 'ara' | 'son'
  const TURLAR = EG.TURLAR = ['kutu', 'tik', 'kombo', 'bosalt', 'onemli', 'kurtar', 'virus', 'kacan', 'bolunen', 'yavaslat', 'buyukKutu', 'hepsiniSec', 'doluluk'];
  const KARTLAR = EG.KARTLAR = ['bolum', 'dert', 'yedek', 'magaza', 'modlar', 'cubuk'];
  const ADIMLAR = TURLAR.concat(KARTLAR);
  const GUCLER = EG.GUCLER = ['yavaslat', 'buyukKutu', 'hepsiniSec'];
  const kartMi = () => KARTLAR.indexOf(EG.tur) >= 0;
  /* Görev çubuğunda parlatılan yerler (o an ekranda yoksa atlanır) */
  const VURGU = { yavaslat: ['#gckGuclar'], buyukKutu: ['#gckGuclar'], hepsiniSec: ['#gckGuclar'], doluluk: ['#gckDolulukKutu'], bolum: ['#gckIlerlemeKutu'],
    magaza: ['[data-uyg="magaza"]'], modlar: ['[data-uyg="firtina"]', '[data-uyg="serbest"]'], cubuk: ['#gcDuraklat', '#gcSes'] };
  let zamanlar = [], panel = null;
  const zamanla = (sn, f) => zamanlar.push({ t: sn, f });
  const dokunmatik = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  /* Bu kayıtla daha önce hiç oynanmış mı? (eski oyunculara eğitim açılmasın) */
  EG.gerekli = function (v) {
    if (!v || !v.oyuncu || v.oyuncu.egitim > 0) return false;
    const k = v.kaos;
    return !(k.bolum > 1 || k.ogreticiBitti || k.istatistik.atilanCop > 0 || k.dogus.sayi > 0 || v.firtina.oyun > 0
      || v.serbest.tumZamanToplam > 0 || Object.keys(v.basarim.kazanilan).length > 0);
  };
  /* İlk girişse eğitimi açar; açtıysa true döner */
  EG.ilkGiris = function () {
    if (O.Cekirdek.galeri || O.Kayit.bozukBulundu || !EG.gerekli(O.Kayit.veri)) return false;
    EG.baslat(true);
    return true;
  };

  function panelKur() {
    if (panel) return panel;
    const el = (t, s) => { const e = document.createElement(t); e.className = s; return e; };
    const kap = el('div', 'egitim-panel'); kap.id = 'egitimPanel';
    const bas = el('div', 'egitim-bas');
    const ad = el('b', ''); ad.textContent = MT.baslik;
    const adim = el('span', 'egitim-adim');
    const atla = el('button', 'tus tus-kucuk'); atla.id = 'egitimAtla'; atla.textContent = MT.atla;
    const gec = el('button', 'tus tus-kucuk'); gec.id = 'egitimGec';
    bas.append(ad, adim, atla, gec);
    const metin = el('p', 'egitim-metin'); metin.setAttribute('role', 'status'); metin.setAttribute('aria-live', 'polite');
    const dertler = el('div', 'egitim-dertler'); dertler.hidden = true;
    A.kaos.dert.sira.forEach((d) => {
      const b = el('button', 'tus tus-kucuk'); b.textContent = MT.dertAd[d];
      b.addEventListener('click', () => dertDene(d));
      dertler.appendChild(b);
    });
    kap.append(bas, metin, dertler);
    document.body.appendChild(kap);
    atla.addEventListener('click', EG.atla);
    gec.addEventListener('click', EG.gec);
    panel = { kap, adim, metin, gec, dertler };
    return panel;
  }
  function yaz(ad) {
    if (EG.yazi === ad) return;
    EG.yazi = ad;
    panel.metin.textContent = (dokunmatik() && MT.dokunmatik[ad]) || MT.tur[ad];
    if (!O.Efekt.azaltilmis()) { panel.metin.classList.remove('yeni'); void panel.metin.offsetWidth; panel.metin.classList.add('yeni'); }
    if (O.Ses) O.Ses.ipucu();
  }

  EG.baslat = function (ilk) {
    const M = O.Masaustu;
    if (ilk !== undefined) EG.ilk = !!ilk;
    zamanlar = [];
    O.Arayuz.afislerTemizle(); O.Efekt.temizle(); M.temizle();
    M.girisKilit = false; M.komboCarpan = 1; M.zamanOlcek = 1; M.kacisAcik = false; M.carpismaIzinli = true;
    M.komboKademeleri = A.kaos.komboKademeler; M.tekTikHemen = true; M.kutuSinirRenk = null;
    M.hizAyarla(EA.hiz);
    O.Cekirdek.yavasT = 0;
    M.modOlay = EG.olay;
    O.Cop.kur([]);
    O.Kaos.egitimAc();
    EG.aktif = true; EG.yazi = '';
    document.body.classList.add('mod-egitim');
    panelKur().gec.hidden = false;
    O.Cekirdek.oyunaGec(EG);
    const o = O.Kayit.veri.oyuncu;
    if (!(o.egitim > 0)) { o.egitim = 1; O.Kayit.hemenKaydet(); }   // açıldığı an yazılır: yarıda kapatana bir daha çıkmaz
    turKur(0);
  };

  EG.durdur = function () {
    const M = O.Masaustu;
    if (!EG.aktif) return;
    EG.aktif = false; EG.durum = 'yok'; EG.tur = null; zamanlar = [];
    birak();
    O.Kaos.egitimKapat();
    M.kutuSinir = 0; M.komboKademeleri = null; M.tekTikHemen = false; M.modOlay = null; M.girisKilit = false;
    document.body.classList.remove('mod-egitim', 'egitim-hud');
  };
  /* Adım değişirken geride kalan her şey: mini oyun, dert denemesi, kaçış, parlatma */
  function birak() {
    if (O.MiniOyun && O.MiniOyun.aktif) O.MiniOyun.kapat(true);
    if (O.Dertler.aktif) O.Dertler.bitir('iptal');
    EG.denenen = null;
    O.Masaustu.kacisAcik = false; O.Masaustu.girisKilit = false;
    document.querySelectorAll('.egitim-vurgu').forEach((e) => e.classList.remove('egitim-vurgu'));
  }
  /* "Bu turu geç" / kartlarda "Sonraki" */
  EG.gec = function () {
    if (!EG.aktif || EG.durum === 'son') return;
    zamanlar = [];
    if (O.Ses) O.Ses.arayuzTik();
    ilerle();
  };
  function ilerle() { if (EG.no + 1 < ADIMLAR.length) turKur(EG.no + 1); else son(); }

  EG.atla = function () {
    if (!EG.aktif) return;
    const ilk = EG.ilk;
    O.Cekirdek.menuyeDon();
    if (ilk && O.Paylas) O.Paylas.kabulBaslat();
  };

  function turKur(no) {
    const M = O.Masaustu;
    const tur = ADIMLAR[no];
    birak();
    Object.assign(EG, { no, tur, durum: 'oyna', bosaldi: false, patlayan: 0, bosta: EA.elGecikme - 0.7, elT: 0, gucT: -1, yagan: 0, yagT: 0 });
    M.simgeler.length = 0; M.kutu.aktif = false; M.basili = null;
    M.ucanlar.length = 0; M.zincirler.length = 0;   // geçilen turdan havada kalan dosya sonraki tura düşmesin
    O.Kaos.egitimTemizle();
    M.kacisAcik = tur === 'kacan';
    M.hizAyarla(tur === 'yavaslat' ? EA.hizliHiz : tur === 'hepsiniSec' ? EA.hiz * 3 : EA.hiz);
    document.body.classList.toggle('egitim-hud', tur === 'doluluk' || tur === 'bolum');
    if (tur === 'doluluk' || tur === 'bolum') hudYaz(true);
    const kap = tur === 'bosalt' ? EA.doluKapasite : 30;
    const b = O.Cop.olustur({ kose: 'sagAlt', kapasite: kap, gorselKapasite: kap, bosaltirkenKabul: false, bosaltmaSuresi: EA.bosaltmaSure });
    if (tur === 'bosalt') b.sayi = EA.doluBaslangic;
    O.Cop.kur([b]);
    O.Cop.tusGizle();
    sinirla();
    panel.adim.textContent = Y.doldur(MT.adim, { n: no + 1, toplam: ADIMLAR.length });
    const kart = kartMi();
    panel.gec.textContent = kart ? (no + 1 < ADIMLAR.length ? MT.sonraki : MT.basla) : MT.gec;
    panel.gec.classList.toggle('tus-birincil', kart);
    panel.kap.classList.toggle('kart', kart);
    panel.dertler.hidden = tur !== 'dert';
    yaz(tur);
    (VURGU[tur] || []).forEach((q) => document.querySelectorAll(q).forEach((e) => { if (e.offsetParent) e.classList.add('egitim-vurgu'); }));
    if (kart) { EG.durum = 'kart'; return; }
    // yerleşim: hepsi ekranın ortasında, yazının altında kalan alanda
    const { ik, cw, ch } = O.Simgeler.olculer(), m = EG.merkez();
    const koy = (dx, dy, t, i) => {
      const s = M.yeniSimge({ tur: t }), sn = M.sinirlar();
      s.x = Y.sinirla(m.x + dx * ik, sn.minX, sn.maxX); s.y = Y.sinirla(m.y + dy * ik, sn.minY, sn.maxY);
      s.gelis = 0; s.gelisGecikme = 0.15 + i * 0.05;
      M.simgeler.push(s);
    };
    /* n simgeyi sut sütunluk ızgaraya dizer; dosya adları üst üste binmez, dar ekrandan taşmaz */
    const izgara = (n, sut, t) => {
      const sat = Math.ceil(n / sut), yer = (M.H - panel.kap.getBoundingClientRect().bottom) * 0.94 / ik;
      const ara = Math.min(Math.max(1.5, (cw + 4) / ik), M.W * 0.9 / (sut * ik)), dik = Math.min(M.H < 420 ? 1.6 : Math.max(1.75, ch / ik), yer / sat);
      for (let i = 0; i < n; i++) koy(((i % sut) - (sut - 1) / 2) * ara, (Math.floor(i / sut) - (sat - 1) / 2) * dik, t, i);
    };
    const yatay = M.H < 420;   // yatay telefonda iki sıra sığar
    if (GUCLER.indexOf(tur) >= 0) O.Kaos.gucVer(tur);
    if (tur === 'tik') { koy(-1.9, -0.7, 'cop', 0); koy(0.2, 0.9, 'cop', 1); koy(1.9, -0.6, 'cop', 2); }
    else if (tur === 'kombo') izgara(yatay ? 10 : EA.komboSimge, yatay ? 5 : 4, 'cop');
    else if (tur === 'kurtar') { koy(0, 0, 'onemli', 0); M.simgeler[0].ad = O.MiniOyun.oyunlar[EA.mini].dosya; }
    else if (tur === 'kacan') { koy(-1.5, 0.3, 'kacan', 0); koy(1.5, -0.3, 'kacan', 1); }
    else if (tur === 'bolunen') { koy(-1.4, 0, 'bolunen', 0); koy(1.4, 0.2, 'bolunen', 1); M.simgeler.forEach((s, i) => { s.bolunT = EA.bolunSure[i]; }); }
    else if (GUCLER.indexOf(tur) >= 0) izgara(yatay ? 10 : EA.gucSimge, yatay ? 5 : 4, 'cop');
    else if (tur === 'doluluk') { izgara(yatay ? 10 : EA.dolulukBas, yatay ? 5 : 4, 'cop'); hudYaz(true); }
    else if (tur === 'virus') [[-1.7, 0.2], [0, -0.7], [1.7, 0.4]].forEach((p, i) => koy(p[0], p[1], 'virus', i));
    else if (tur === 'onemli') {
      let i = 0;
      for (const yan of [-1, 1]) for (const dy of [-1.3, 0, 1.3]) koy(yan * 2, dy, 'cop', i++);
      koy(0, -0.8, 'onemli', i++); koy(0, 0.8, 'onemli', i);
    } else {
      izgara(tur === 'bosalt' ? EA.bosaltSimge : yatay ? 8 : EA.kutuSimge, tur === 'kutu' ? 4 : 3, 'cop');
    }
  }
  EG.turKur = turKur;
  EG.merkez = function () {
    const M = O.Masaustu, ust = panel ? panel.kap.getBoundingClientRect().bottom : 90;
    return { x: M.W / 2, y: (ust + M.H) / 2 };
  };
  function sinirla() {
    const boy = EG.tur === 'buyukKutu' && !(O.Kaos.buyukT > 0) ? EA.kucukKutu : EG.tur === 'buyukKutu' ? EA.kutuBoy * 1.5 : EG.tur === 'hepsiniSec' ? EA.kucukKutu : EA.kutuBoy;
    O.Masaustu.kutuSinir = boy * O.Masaustu.olcek;
  }

  /* Görev çubuğundaki bölüm, dalga ve doluluk: eğitimde de oyundaki yerinde, küçük bir sınırla */
  function hudYaz(zorla) {
    const U = O.Arayuz, n = EG.tur === 'bolum' ? 0 : O.Masaustu.simgeler.length;
    if (!zorla && EG._dolu === n) return;
    EG._dolu = n;
    const oran = Math.min(1, n / EA.dolulukSinir), renkler = A.tema.doluluk, d = U.$('gckDoluluk');
    U.$('gckBolum').textContent = Y.doldur(O.METIN.gcBolum, { bolum: 1 });
    U.$('gckDalga').textContent = Y.doldur(O.METIN.gcDalga, { dalga: 1, toplam: 3 });
    U.$('gckIlerleme').style.transform = 'scaleX(0.4)';
    d.style.transform = 'scaleX(' + oran.toFixed(3) + ')';
    d.style.background = renkler[oran < 0.5 ? 0 : oran < 0.7 ? 1 : oran < 0.85 ? 2 : 3];
    U.$('gckDolulukSayi').textContent = n + ' / ' + EA.dolulukSinir;
    U.$('gckDolulukKutu').classList.toggle('kritik', oran >= 0.85);
    U.$('gckPuan').textContent = '0';
  }

  /* Bilgi kartında bir derde dokununca o dert gerçekten oynanır */
  function dertDene(ad) {
    if (EG.tur !== 'dert' || EG.denenen) return;
    const M = O.Masaustu, sn = M.sinirlar(), ust = 150 * M.olcek;
    M.simgeler.length = 0;
    for (let i = 0; i < EA.dertSimge; i++) {
      const s = M.yeniSimge({ tur: i % 6 === 5 ? 'onemli' : 'cop' });
      s.x = Y.rast(sn.minX, sn.maxX); s.y = Y.rast(Math.min(sn.minY + ust, sn.maxY), sn.maxY); s.gelis = 0; s.gelisGecikme = i * 0.02;
      M.simgeler.push(s);
    }
    M.kacisAcik = true;
    panel.kap.classList.add('deneme');
    EG.denenen = ad;
    O.Dertler.basla(ad, { galeri: true });
  }
  function dertBitti() {
    EG.denenen = null;
    O.Masaustu.kacisAcik = false; O.Masaustu.simgeler.length = 0;
    O.Kaos.egitimTemizle();
    panel.kap.classList.remove('deneme');
    yaz('dertBitti');
  }

  EG.guncelle = function (dt) {
    if (!EG.aktif) return;
    const M = O.Masaustu;
    sinirla();
    for (let i = zamanlar.length - 1; i >= 0; i--) if ((zamanlar[i].t -= dt) <= 0) { const z = zamanlar.splice(i, 1)[0]; z.f(); if (!EG.aktif) return; }
    O.Kaos.egitimKare(dt);
    if (EG.durum === 'kart') {
      if (EG.denenen) { O.Dertler.guncelle(dt * M.zamanOlcek, 'galeri'); if (!O.Dertler.aktif && !O.Dertler.bekleyen) dertBitti(); }
      return;
    }
    if (EG.durum !== 'oyna' || (O.MiniOyun && O.MiniOyun.aktif)) return;
    if (EG.gucT >= 0) EG.gucT += dt;
    if (EG.tur === 'doluluk') {
      hudYaz();
      EG.yagT += dt;
      if (EG.yagan < EA.dolulukYagan && EG.yagT > EA.dolulukAra) { EG.yagT = 0; EG.yagan++; M.kenardanEkle('yagmur', { tur: 'cop' }); }
    }
    EG.bosta = M.kutu.aktif ? 0 : EG.bosta + dt;
    EG.elT = EG.bosta > EA.elGecikme ? EG.elT + dt : 0;
    const havada = M.ucanlar.length || M.zincirler.length;
    const cop = M.simgeler.some((s) => s.tur === 'cop' || s.tur === 'kacan' || s.tur === 'bolunen');
    let bitti = EG.tur === 'virus' ? EG.patlayan >= EA.virus : EG.tur !== 'kurtar' && !cop && !havada && !zamanlar.length && (EG.tur !== 'bosalt' || EG.bosaldi);
    if (bitti && GUCLER.indexOf(EG.tur) >= 0 && EG.gucT < 0) { turKur(EG.no); yaz('gucHata'); return; }   // gücü denemeden temizledi: bir kez daha
    if (EG.tur === 'doluluk' && EG.yagan < EA.dolulukYagan) bitti = false;
    if (bitti) turBitti();
  };

  function turBitti(ek) {
    const E = O.Efekt, m = EG.merkez();
    EG.durum = 'ara';
    O.Masaustu.kutu.aktif = false;
    E.konfeti(m.x, m.y + 40, 40);
    E.halka(m.x, m.y, { r1: 170 * O.Masaustu.olcek, sure: 0.5, renk: '#1f7a4d', kalinlik: 5 });
    EG.yazi = ''; panel.metin.textContent = MT.tamam[ek || EG.tur];   // yazı panelde: ortadaki kombo yazısıyla çakışmasın
    if (O.Ses) O.Ses.dosyaDondu();
    zamanla(EA.ara + panel.metin.textContent.length * EA.harfSure, ilerle);   // uzun cümle ekranda daha çok kalır
  }
  function son() {
    EG.durum = 'son';
    const o = O.Kayit.veri.oyuncu;
    o.egitim = 2; O.Kayit.hemenKaydet();
    birak();
    O.Masaustu.simgeler.length = 0;
    panel.dertler.hidden = true; panel.gec.hidden = true;
    panel.metin.textContent = MT.son;
    if (O.Ses) O.Ses.kademeAtla(2, 0);
    zamanla(EA.sonSure, () => {
      const ilk = EG.ilk;
      EG.durdur();
      if (ilk && O.Paylas && O.Paylas.kabulBaslat()) return;       // bağlantıyla gelip kabul ettiyse o moda gidilir
      if (ilk) O.Kaos.baslat(); else O.Cekirdek.menuyeDon();
    });
  }

  /* Masaüstünden gelen olaylar (Kaos istatistiğine, puanına, başarıma dokunmaz) */
  EG.olay = function (ad, a, b, c) {
    if (!EG.aktif) return;
    const M = O.Masaustu, E = O.Efekt;
    if (EG.denenen) O.Dertler.olay(ad, a, b, c);
    if (ad === 'kacisBasladi') { if (O.Ses) O.Ses.kacis(E.pan(a.x)); return; }
    if (ad === 'simgeIndi' && a.tur === 'onemli' && EG.tur === 'kurtar') {
      E.sars(0.3);
      if (O.Ses) O.Ses.onemliAtildi(E.pan(c.x));
      yaz('kurtarAtti');
      zamanla(1.1, () => O.MiniOyun.baslat(EA.mini, { dosyaAdi: a.ad, odulsuz: true, deneme: true, bitince: (ok) => { if (EG.aktif && EG.tur === 'kurtar') turBitti(ok ? 'kurtar' : 'kurtarOlmadi'); } }));
      return;
    }
    if (EG.denenen && ad !== 'virusTik' && ad !== 'virusPatlat') return;
    if (ad === 'geriSekti' && EG.tur === 'bosalt' && b.sayi >= b.kapasite && !b.bosaltiliyor) { yaz('bosaltDolu'); EG.bosta = EA.elGecikme; }
    else if (ad === 'copBosaltildi') { EG.bosaldi = true; if (EG.tur === 'bosalt' && EG.durum === 'oyna' && M.simgeler.length) yaz('bosaltKalan'); }
    else if (ad === 'simgeIndi' && a.tur === 'onemli') {
      yaz('onemliHata');
      E.sars(0.3);
      if (O.Ses) O.Ses.onemliAtildi(E.pan(c.x));
      zamanla(0.7, () => geriVer('onemli', a.ad, c));
    } else if (ad === 'simgeIndi' && a.tur === 'virus') { yaz('virusHata'); zamanla(1.2, () => geriVer('virus', a.ad, c)); }
    else if (ad === 'virusTik') { if (O.Ses) O.Ses.virusTik(E.pan(a.x)); }
    else if (ad === 'virusPatlat') virusPatlat(a);
  };
  /* Atılmaması gereken şey çöpten geri fırlar: eğitimde kayıp yok */
  function geriVer(tur, dosya, cop) {
    const M = O.Masaustu, ag = O.Cop.agiz(cop), m = EG.merkez(), ik = O.Simgeler.olculer().ik;
    const s = M.kenardanEkle('yagmur', { tur, ad: dosya, hx: m.x + Y.rast(-1, 1) * ik, hy: m.y + Y.rast(-1, 1) * ik, sure: 0.8 });
    s.x = s.yol.x0 = ag.x; s.y = s.yol.y0 = ag.y;
    if (O.Ses) O.Ses.dosyaDondu();
  }
  function virusPatlat(s) {
    const M = O.Masaustu, E = O.Efekt, i = M.simgeler.indexOf(s);
    if (i < 0 || (EG.durum !== 'oyna' && !EG.denenen)) return;
    M.simgeler.splice(i, 1);
    EG.patlayan++; EG.bosta = 0;
    E.patlat(s.x, s.y, 34, { tip: E.TIP.KIVILCIM, hizMin: 120, hizMax: 360, omurMin: 0.35, omurMax: 0.8, boyutMin: 2.5, boyutMax: 5, renkler: [A.tema.virus, '#d8ff9c', '#ffffff'] });
    E.halka(s.x, s.y, { r1: 70 * M.olcek, sure: 0.35, renk: A.tema.virus, kalinlik: 4 });
    E.sars(0.12);
    if (O.Ses) O.Ses.virusPatla(E.pan(s.x));
  }

  EG.dokun = (x, y) => !!EG.denenen && O.Dertler.dokun(x, y);
  EG.cizSimgeUstu = (c) => O.Kaos.cizSimgeUstu(c);
  /* Güç kullanıldı (kaos.js haber verir) */
  EG.gucKullanildi = function (tur) { if (EG.aktif && EG.tur === tur) { EG.gucT = 0; EG.bosta = 0; yaz(tur + 'Oldu'); } };

  /* Hayalet imleç: ne yapılacağını oynatarak gösterir, oyuncu kutu çizmeye başlayınca kaybolur */
  EG.cizEkran = function (c) {
    if (!EG.aktif) return;
    O.Kaos.cizEkran(c, O.Cekirdek.W, O.Cekirdek.H);
    if (EG.durum !== 'oyna' || EG.elT <= 0 || (O.MiniOyun && O.MiniOyun.aktif)) return;
    const M = O.Masaustu, az = O.Efekt.azaltilmis(), ik = O.Simgeler.olculer().ik;
    const u = az ? 0.75 : (EG.elT % EA.elSure) / EA.elSure;
    let x, y, bas = false;
    if (EG.yazi === 'bosaltDolu') {
      const b = O.Cop.kutular[0];
      x = b.x - b.w * 0.2; y = b.y - b.h * 0.5 - (az ? 0 : Math.abs(Math.sin(EG.elT * 4)) * 12);
    } else if (GUCLER.indexOf(EG.tur) >= 0 && EG.gucT < 0) {
      // güç düğmesi görev çubuğunda: imleç hemen üstünde zıplar
      const e = document.querySelector('#gckGuclar .dolu');
      if (!e) return;
      const q = e.getBoundingClientRect();
      x = q.left + q.width / 2 - 4; y = M.H - 34 - (az ? 0 : Math.abs(Math.sin(EG.elT * 4)) * 12);
    } else if (EG.tur === 'tik' || EG.tur === 'kurtar') {
      const s = M.simgeler.find((q) => !q.yol);
      if (!s) return;
      x = s.x; y = s.y; bas = az || (u > 0.5 && u < 0.6);
    } else if (EG.tur === 'virus') {
      const s = M.simgeler.find((q) => q.tur === 'virus' && !q.yol);
      if (!s) return;
      x = s.x; y = s.y; bas = az || (u > 0.45 && u < 0.53) || (u > 0.6 && u < 0.68);
      if (bas) { c.save(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, ik * 0.62, 0, 6.3); c.stroke(); c.restore(); }
    } else {
      // kalan çöplerden bir kutuya sığanların çevresi
      const h = M.simgeler.filter((q) => (q.tur === 'cop' || q.tur === 'kacan' || q.tur === 'bolunen') && !q.yol);
      if (!h.length) return;
      const L = M.kutuSinir, x0 = Math.max(4, Math.min(...h.map((q) => q.x)) - ik * 0.62), yakin = h.filter((q) => q.x < x0 + L - ik * 0.6);
      const y0 = Math.min(...yakin.map((q) => q.y)) - ik * 0.62;
      const sag = EG.tur === 'onemli' ? x0 + ik * 1.3 : Math.max(...yakin.map((q) => q.x)) + ik * 0.62;
      const e = Y.e.disKare(Y.sinirla((u - 0.12) / 0.6, 0, 1));
      x = x0 + Math.min(L, sag - x0) * e; y = y0 + Math.min(L, Math.max(...yakin.map((q) => q.y)) + ik * 0.62 - y0) * e;
      c.save(); c.strokeStyle = '#cfe6fb'; c.fillStyle = 'rgba(40, 130, 220, 0.26)'; c.lineWidth = 2; c.setLineDash([7, 5]);
      c.fillRect(x0, y0, x - x0, y - y0); c.strokeRect(x0, y0, x - x0, y - y0); c.restore();
    }
    if (dokunmatik()) {   // telefonda ok yok: parmak izi gibi bir daire
      c.save(); c.beginPath(); c.arc(x, y, bas ? 15 : 19, 0, Math.PI * 2); c.fillStyle = 'rgba(255, 255, 255, 0.55)'; c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke(); c.restore(); return;
    }
    c.save(); c.translate(x, y); if (bas) c.scale(0.86, 0.86);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 27); c.lineTo(6.5, 21); c.lineTo(11, 31); c.lineTo(15.5, 29); c.lineTo(11, 19.5); c.lineTo(19, 19); c.closePath();
    c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#000000'; c.stroke(); c.restore();
  };
})();
