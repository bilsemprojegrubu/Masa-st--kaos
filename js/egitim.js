/* =====================================================================
   Masaüstü Kaosu – EĞİTİM TURLARI
   Oyuna ilk kez giren oyuncuya, ad penceresinden sonra bir kez açılır.
   4 kısa tur: kutu çiz, çöpü boşalt, önemli dosyayı koru, virüsü patlat.
   Her tur yaparak geçilir; kaybetmek, süre, puan, başarım yok. "Atla" hep görünür.
   Bitince doğrudan Kaos Modu başlar. Tekrar: Nasıl oynanır → Eğitimi tekrar oyna.
   Sayılar: ayarlar.js → egitim.  Yazılar: metinler.js → egitim.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y, A = O.AYARLAR, EA = A.egitim, MT = O.METIN.egitim;

  const EG = O.Egitim = { aktif: false, durum: 'yok', simgeCarpani: EA.simgeBoyut };   // durum: 'oyna' | 'ara' | 'son'
  const TURLAR = EG.TURLAR = ['kutu', 'bosalt', 'onemli', 'virus'];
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
    bas.append(ad, adim, atla);
    const metin = el('p', 'egitim-metin'); metin.setAttribute('role', 'status'); metin.setAttribute('aria-live', 'polite');
    kap.append(bas, metin);
    document.body.appendChild(kap);
    atla.addEventListener('click', EG.atla);
    panel = { kap, adim, metin };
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
    EG.aktif = true; EG.yazi = '';
    document.body.classList.add('mod-egitim');
    panelKur();
    O.Cekirdek.oyunaGec(EG);
    const o = O.Kayit.veri.oyuncu;
    if (!(o.egitim > 0)) { o.egitim = 1; O.Kayit.hemenKaydet(); }   // açıldığı an yazılır: yarıda kapatana bir daha çıkmaz
    turKur(0);
  };

  EG.durdur = function () {
    const M = O.Masaustu;
    EG.aktif = false; EG.durum = 'yok'; zamanlar = [];
    M.kutuSinir = 0; M.komboKademeleri = null; M.tekTikHemen = false; M.modOlay = null;
    document.body.classList.remove('mod-egitim');
  };

  EG.atla = function () { if (EG.aktif) O.Cekirdek.menuyeDon(); };

  function turKur(no) {
    const M = O.Masaustu;
    const tur = TURLAR[no];
    Object.assign(EG, { no, tur, durum: 'oyna', bosaldi: false, patlayan: 0, bosta: EA.elGecikme - 0.7, elT: 0 });
    M.simgeler.length = 0; M.kutu.aktif = false; M.basili = null;
    const kap = tur === 'bosalt' ? EA.doluKapasite : 30;
    const b = O.Cop.olustur({ kose: 'sagAlt', kapasite: kap, gorselKapasite: kap, bosaltirkenKabul: false, bosaltmaSuresi: EA.bosaltmaSure });
    if (tur === 'bosalt') b.sayi = EA.doluBaslangic;
    O.Cop.kur([b]);
    O.Cop.tusGizle();
    sinirla();
    panel.adim.textContent = Y.doldur(MT.adim, { n: no + 1, toplam: TURLAR.length });
    yaz(tur);
    // yerleşim: hepsi ekranın ortasında, yazının altında kalan alanda
    const { ik, cw, ch } = O.Simgeler.olculer(), m = EG.merkez();
    const koy = (dx, dy, t, i) => {
      const s = M.yeniSimge({ tur: t }), sn = M.sinirlar();
      s.x = Y.sinirla(m.x + dx * ik, sn.minX, sn.maxX); s.y = Y.sinirla(m.y + dy * ik, sn.minY, sn.maxY);
      s.gelis = 0; s.gelisGecikme = 0.15 + i * 0.05;
      M.simgeler.push(s);
    };
    if (tur === 'virus') [[-1.7, 0.2], [0, -0.7], [1.7, 0.4]].forEach((p, i) => koy(p[0], p[1], 'virus', i));
    else if (tur === 'onemli') {
      let i = 0;
      for (const yan of [-1, 1]) for (const dy of [-1.3, 0, 1.3]) koy(yan * 2, dy, 'cop', i++);
      koy(0, -0.8, 'onemli', i++); koy(0, 0.8, 'onemli', i);
    } else {
      const n = tur === 'bosalt' ? EA.bosaltSimge : M.H < 420 ? 8 : EA.kutuSimge,   // yatay telefonda iki sıra sığar
         sut = tur === 'kutu' ? 4 : 3, sat = Math.ceil(n / sut);
      const ara = Math.min(Math.max(1.5, (cw + 4) / ik), M.W * 0.9 / (sut * ik));   // dosya adları üst üste binmesin, dar ekrandan taşmasın
      for (let i = 0; i < n; i++) koy(((i % sut) - (sut - 1) / 2) * ara, (Math.floor(i / sut) - (sat - 1) / 2) * (M.H < 420 ? 1.6 : Math.max(1.75, ch / ik)), 'cop', i);
    }
  }
  EG.turKur = turKur;
  EG.merkez = function () {
    const M = O.Masaustu, ust = panel ? panel.kap.getBoundingClientRect().bottom : 90;
    return { x: M.W / 2, y: (ust + M.H) / 2 };
  };
  function sinirla() { O.Masaustu.kutuSinir = EA.kutuBoy * O.Masaustu.olcek; }

  EG.guncelle = function (dt) {
    if (!EG.aktif) return;
    const M = O.Masaustu;
    sinirla();
    for (let i = zamanlar.length - 1; i >= 0; i--) if ((zamanlar[i].t -= dt) <= 0) { const z = zamanlar.splice(i, 1)[0]; z.f(); if (!EG.aktif) return; }
    if (EG.durum !== 'oyna') return;
    EG.bosta = M.kutu.aktif ? 0 : EG.bosta + dt;
    EG.elT = EG.bosta > EA.elGecikme ? EG.elT + dt : 0;
    const havada = M.ucanlar.length || M.zincirler.length;
    const cop = M.simgeler.some((s) => s.tur === 'cop');
    const bitti = EG.tur === 'virus' ? EG.patlayan >= EA.virus : !cop && !havada && !zamanlar.length && (EG.tur !== 'bosalt' || EG.bosaldi);
    if (bitti) turBitti();
  };

  function turBitti() {
    const E = O.Efekt, m = EG.merkez();
    EG.durum = 'ara';
    O.Masaustu.kutu.aktif = false;
    E.konfeti(m.x, m.y + 40, 40);
    E.halka(m.x, m.y, { r1: 170 * O.Masaustu.olcek, sure: 0.5, renk: '#1f7a4d', kalinlik: 5 });
    EG.yazi = ''; panel.metin.textContent = MT.tamam[EG.tur];   // yazı panelde: ortadaki kombo yazısıyla çakışmasın
    if (O.Ses) O.Ses.dosyaDondu();
    zamanla(EA.ara, () => { if (EG.no + 1 < TURLAR.length) turKur(EG.no + 1); else son(); });
  }
  function son() {
    EG.durum = 'son';
    const o = O.Kayit.veri.oyuncu;
    o.egitim = 2; O.Kayit.hemenKaydet();
    O.Masaustu.simgeler.length = 0;
    panel.metin.textContent = MT.son;
    if (O.Ses) O.Ses.kademeAtla(2, 0);
    zamanla(EA.sonSure, () => {
      const ilk = EG.ilk;
      EG.durdur();
      if (ilk) O.Kaos.baslat(); else O.Cekirdek.menuyeDon();
    });
  }

  /* Masaüstünden gelen olaylar (Kaos istatistiğine, puanına, başarıma dokunmaz) */
  EG.olay = function (ad, a, b, c) {
    if (!EG.aktif) return;
    const M = O.Masaustu, E = O.Efekt;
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
    if (i < 0 || EG.durum !== 'oyna') return;
    M.simgeler.splice(i, 1);
    EG.patlayan++; EG.bosta = 0;
    E.patlat(s.x, s.y, 34, { tip: E.TIP.KIVILCIM, hizMin: 120, hizMax: 360, omurMin: 0.35, omurMax: 0.8, boyutMin: 2.5, boyutMax: 5, renkler: [A.tema.virus, '#d8ff9c', '#ffffff'] });
    E.halka(s.x, s.y, { r1: 70 * M.olcek, sure: 0.35, renk: A.tema.virus, kalinlik: 4 });
    E.sars(0.12);
    if (O.Ses) O.Ses.virusPatla(E.pan(s.x));
  }

  /* Hayalet imleç: ne yapılacağını oynatarak gösterir, oyuncu kutu çizmeye başlayınca kaybolur */
  EG.cizEkran = function (c) {
    if (!EG.aktif || EG.durum !== 'oyna' || EG.elT <= 0) return;
    const M = O.Masaustu, az = O.Efekt.azaltilmis(), ik = O.Simgeler.olculer().ik;
    const u = az ? 0.75 : (EG.elT % EA.elSure) / EA.elSure;
    let x, y, bas = false;
    if (EG.yazi === 'bosaltDolu') {
      const b = O.Cop.kutular[0];
      x = b.x - b.w * 0.2; y = b.y - b.h * 0.5 - (az ? 0 : Math.abs(Math.sin(EG.elT * 4)) * 12);
    } else if (EG.tur === 'virus') {
      const s = M.simgeler.find((q) => q.tur === 'virus' && !q.yol);
      if (!s) return;
      x = s.x; y = s.y; bas = az || (u > 0.45 && u < 0.53) || (u > 0.6 && u < 0.68);
      if (bas) { c.save(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, ik * 0.62, 0, 6.3); c.stroke(); c.restore(); }
    } else {
      // kalan çöplerden bir kutuya sığanların çevresi
      const h = M.simgeler.filter((q) => q.tur === 'cop' && !q.yol);
      if (!h.length) return;
      const L = M.kutuSinir, x0 = Math.max(4, Math.min(...h.map((q) => q.x)) - ik * 0.62), yakin = h.filter((q) => q.x < x0 + L - ik * 0.6);
      const y0 = Math.min(...yakin.map((q) => q.y)) - ik * 0.62;
      const sag = EG.tur === 'onemli' ? x0 + ik * 1.3 : Math.max(...yakin.map((q) => q.x)) + ik * 0.62;
      const e = Y.e.disKare(Y.sinirla((u - 0.12) / 0.6, 0, 1));
      x = x0 + Math.min(L, sag - x0) * e; y = y0 + Math.min(L, Math.max(...yakin.map((q) => q.y)) + ik * 0.62 - y0) * e;
      c.save(); c.strokeStyle = '#cfe6fb'; c.fillStyle = 'rgba(40, 130, 220, 0.26)'; c.lineWidth = 2; c.setLineDash([7, 5]);
      c.fillRect(x0, y0, x - x0, y - y0); c.strokeRect(x0, y0, x - x0, y - y0); c.restore();
    }
    c.save(); c.translate(x, y); if (bas) c.scale(0.86, 0.86);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 27); c.lineTo(6.5, 21); c.lineTo(11, 31); c.lineTo(15.5, 29); c.lineTo(11, 19.5); c.lineTo(19, 19); c.closePath();
    c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#000000'; c.stroke(); c.restore();
  };
})();
