/* =====================================================================
   Masaüstü Kaosu – SİMGE ÇİZİMİ
   Her simge kodla çizilir (hazır resim yok). Türler hem RENK hem ŞEKİL
   hem de küçük bir İŞARETLE ayırt edilir (renk körleri için):
     klasör  → sekmeli klasör şekli
     belge   → köşesi kıvrık sayfa + mavi karo (satırlar)
     metin   → halkalı not defteri
     resim   → fotoğraf: dağ + güneş
     video   → film karesi + oynat düğmesi
     müzik   → sayfa + pembe daire içinde nota
     program → başlık çubuklu pencere + dişli
     arşiv   → sarı klasör + fermuar
     sunum   → sayfa + turuncu karo (pasta grafik)
     tablo   → sayfa + yeşil karo (ızgara)
   Simge + yazısı bir kez küçük bir tuvale çizilir ve önbellekte tutulur
   (her karede yeniden yazı yazmak çok yavaş olurdu).
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const Y = O.Y;
  const T = A.tema.simge;
  const yd = Y.yuvarlakDik;

  const SG = O.Simgeler = {
    yaziCarpan: 1,   // Büyük yazı ayarı açıkken 1.3
    onbellek: new Map(),
    olcek: 1, dpr: 1, surum: 0,
    vurgu: null,
  };

  const UZANTI = {
    docx: 'belge', doc: 'belge', odt: 'belge',
    txt: 'metin', md: 'metin', log: 'metin',
    jpg: 'resim', jpeg: 'resim', png: 'resim', gif: 'resim', bmp: 'resim',
    mp4: 'video', avi: 'video', mov: 'video', mkv: 'video',
    mp3: 'muzik', wav: 'muzik', ogg: 'muzik',
    exe: 'program', msi: 'program',
    zip: 'arsiv', rar: 'arsiv', '7z': 'arsiv',
    pptx: 'sunum', ppt: 'sunum',
    xlsx: 'tablo', xls: 'tablo', csv: 'tablo',
    pdf: 'belge', wps: 'belge', sav: 'arsiv', dll: 'program', scr: 'program',
  };

  /* Dosya adından simge türünü bul */
  SG.tipBul = function (ad) {
    const m = /\.([a-z0-9]{1,5})$/i.exec(ad);
    if (!m) return 'klasor';
    return UZANTI[m[1].toLowerCase()] || 'metin';
  };

  /* ---------- Ortak parçalar ---------- */
  // Köşesi kıvrık sayfa
  function sayfa(c, u) {
    c.beginPath();
    c.moveTo(10 * u, 4 * u);
    c.lineTo(30 * u, 4 * u);
    c.lineTo(39 * u, 13 * u);
    c.lineTo(39 * u, 42 * u);
    c.quadraticCurveTo(39 * u, 44 * u, 37 * u, 44 * u);
    c.lineTo(11 * u, 44 * u);
    c.quadraticCurveTo(9 * u, 44 * u, 9 * u, 42 * u);
    c.lineTo(9 * u, 6 * u);
    c.quadraticCurveTo(9 * u, 4 * u, 10 * u, 4 * u);
    c.closePath();
    c.fillStyle = T.sayfa;
    c.fill();
    c.lineWidth = 1 * u;
    c.strokeStyle = T.sayfaKenar;
    c.stroke();
    // kıvrık köşe
    c.beginPath();
    c.moveTo(30 * u, 4 * u);
    c.lineTo(30 * u, 11.5 * u);
    c.quadraticCurveTo(30 * u, 13 * u, 31.5 * u, 13 * u);
    c.lineTo(39 * u, 13 * u);
    c.closePath();
    c.fillStyle = T.sayfaKivrim;
    c.fill();
    c.stroke();
  }

  function satirlar(c, u, y0, adet, renk, uzunluklar) {
    c.fillStyle = renk;
    for (let i = 0; i < adet; i++) {
      const w = (uzunluklar ? uzunluklar[i % uzunluklar.length] : 1) * 22;
      yd(c, 13 * u, (y0 + i * 4.2) * u, w * u, 2 * u, 1 * u);
      c.fill();
    }
  }

  /* ---------- Türlere göre çizim (48x48 birimlik alan) ----------
     Görünüm bilerek "bildik bilgisayar masaüstü" tarzındadır (sarı klasör, köşesi kıvrık
     beyaz sayfa, sol altta renkli uygulama karosu). Çizimlerin hepsi bize aittir;
     hiçbir markanın logosu ya da harfi kullanılmaz. */

  // Uygulama karosu: sayfanın solunda renkli, gölgeli kare (içi türe göre doldurulur)
  function karo(c, u, renk, koyu) {
    c.fillStyle = 'rgba(0,0,0,0.22)';
    yd(c, 3.2 * u, 20.2 * u, 21 * u, 21 * u, 2.6 * u); c.fill();
    const g = c.createLinearGradient(2 * u, 19 * u, 23 * u, 40 * u);
    g.addColorStop(0, renk); g.addColorStop(1, koyu);
    c.fillStyle = g;
    yd(c, 2 * u, 19 * u, 21 * u, 21 * u, 2.6 * u); c.fill();
  }
  // Sayfanın sağında görünen satırlar
  function sagSatir(c, u, renk) {
    c.fillStyle = renk;
    for (const [x, y, w] of [[14, 11, 13], [14, 15.2, 21], [26.5, 21.5, 9], [26.5, 25.7, 9], [26.5, 29.9, 9], [26.5, 34.1, 6]]) { yd(c, x * u, y * u, w * u, 1.9 * u, 0.9 * u); c.fill(); }
  }

  const CIZ = {
    // Menüdeki masaüstünün iki sabit simgesi: çöp kutusu ve bilgisayar
    copkutusu(c, u, bos) {
      // ağzından taşan buruşuk kâğıtlar
      if (!bos) [[17, 12, 7, '#f7fafc'], [27, 10, 7.5, '#ffffff'], [34, 13.5, 5.5, '#e6edf4']].forEach(([x, y, r, renk]) => {
        c.fillStyle = renk; c.strokeStyle = '#b9c6d4'; c.lineWidth = 0.9 * u;
        c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + x, rr = r * (i % 2 ? 0.86 : 1.06); c.lineTo((x + Math.cos(a) * rr) * u, (y + Math.sin(a) * rr) * u); } c.closePath(); c.fill(); c.stroke();
      });
      const g = c.createLinearGradient(9 * u, 0, 39 * u, 0);
      g.addColorStop(0, A.tema.cop.govdeAcik); g.addColorStop(0.45, A.tema.cop.govde); g.addColorStop(1, A.tema.cop.govdeKoyu);
      c.fillStyle = g;
      c.beginPath(); c.moveTo(8.5 * u, 17 * u); c.lineTo(39.5 * u, 17 * u); c.lineTo(36.2 * u, 42 * u); c.quadraticCurveTo(35.8 * u, 45 * u, 32.8 * u, 45 * u); c.lineTo(15.2 * u, 45 * u); c.quadraticCurveTo(12.2 * u, 45 * u, 11.8 * u, 42 * u); c.closePath(); c.fill();
      c.fillStyle = A.tema.cop.kapakKoyu; yd(c, 7 * u, 14.6 * u, 34 * u, 4.4 * u, 2.2 * u); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 1.8 * u; c.lineCap = 'round';
      [[17.6, 18.8], [24, 24], [30.4, 29.2]].forEach(([a, b]) => { c.beginPath(); c.moveTo(a * u, 23.5 * u); c.lineTo(b * u, 40 * u); c.stroke(); });
    },
    copkutusubos(c, u) { CIZ.copkutusu(c, u, true); },   // içi boşaltılmış
    bilgisayar(c, u) {
      c.fillStyle = '#8fa0b3'; c.fillRect(20 * u, 34 * u, 8 * u, 7 * u);
      c.fillStyle = '#aebccb'; yd(c, 13 * u, 40 * u, 22 * u, 3.6 * u, 1.8 * u); c.fill();
      c.fillStyle = '#e9eef4'; yd(c, 3 * u, 6 * u, 42 * u, 29 * u, 2.8 * u); c.fill();
      c.lineWidth = 0.9 * u; c.strokeStyle = '#8fa0b3'; c.stroke();
      const g = c.createLinearGradient(5 * u, 8 * u, 43 * u, 33 * u);
      g.addColorStop(0, '#5fb2f0'); g.addColorStop(1, '#1b63ae');
      c.fillStyle = g; c.fillRect(5.6 * u, 8.6 * u, 36.8 * u, 23.8 * u);
      c.fillStyle = 'rgba(255,255,255,0.32)';
      c.beginPath(); c.moveTo(5.6 * u, 32.4 * u); c.bezierCurveTo(16 * u, 30 * u, 24 * u, 14 * u, 42.4 * u, 12 * u); c.lineTo(42.4 * u, 32.4 * u); c.closePath(); c.fill();
    },
    klasor(c, u) {
      // arka kapak + eğimli sekme
      let g = c.createLinearGradient(0, 7 * u, 0, 26 * u);
      g.addColorStop(0, T.klasorArka); g.addColorStop(1, T.klasorArkaAlt);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(3 * u, 10 * u);
      c.quadraticCurveTo(3 * u, 7 * u, 6 * u, 7 * u);
      c.lineTo(16.5 * u, 7 * u);
      c.quadraticCurveTo(18 * u, 7 * u, 19.2 * u, 8.2 * u);
      c.lineTo(22 * u, 11 * u);
      c.lineTo(42 * u, 11 * u);
      c.quadraticCurveTo(45 * u, 11 * u, 45 * u, 14 * u);
      c.lineTo(45 * u, 36 * u); c.lineTo(3 * u, 36 * u);
      c.closePath(); c.fill();
      // ön kapak: düz, parlak sarı, üst kenarı açık
      g = c.createLinearGradient(6 * u, 15 * u, 40 * u, 42 * u);
      g.addColorStop(0, T.klasorOn); g.addColorStop(1, T.klasorOnAlt);
      c.fillStyle = g;
      yd(c, 3 * u, 15 * u, 42 * u, 27 * u, 3 * u); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.6)';
      yd(c, 4.6 * u, 15.7 * u, 38.8 * u, 1.3 * u, 0.6 * u); c.fill();
      c.fillStyle = T.klasorDip;
      yd(c, 3 * u, 39.6 * u, 42 * u, 2.4 * u, 1.2 * u); c.fill();
    },
    belge(c, u) {
      sayfa(c, u); sagSatir(c, u, T.belgeAcik);
      karo(c, u, T.belge, T.belgeKoyu);
      c.fillStyle = '#ffffff';   // paragraf işareti: dört satır
      [[6, 24.2, 13], [6, 28, 13], [6, 31.8, 13], [6, 35.6, 8]].forEach(([x, y, w]) => { yd(c, x * u, (y - 1) * u, w * u, 2.1 * u, 1 * u); c.fill(); });
    },
    metin(c, u) {
      // not defteri: üstte mavi cilt ve halkalar
      c.fillStyle = '#ffffff';
      yd(c, 8 * u, 7 * u, 32 * u, 37 * u, 2.6 * u); c.fill();
      c.lineWidth = 1 * u; c.strokeStyle = T.sayfaKenar; c.stroke();
      c.fillStyle = T.not;
      c.save(); yd(c, 8 * u, 7 * u, 32 * u, 37 * u, 2.6 * u); c.clip(); c.fillRect(8 * u, 7 * u, 32 * u, 7.5 * u); c.restore();
      c.fillStyle = '#e8eef8';
      for (let i = 0; i < 6; i++) { yd(c, (11 + i * 4.8) * u, 3.6 * u, 2.2 * u, 7 * u, 1.1 * u); c.fill(); }
      c.strokeStyle = 'rgba(60,80,120,0.35)'; c.lineWidth = 0.6 * u;
      for (let i = 0; i < 6; i++) { yd(c, (11 + i * 4.8) * u, 3.6 * u, 2.2 * u, 7 * u, 1.1 * u); c.stroke(); }
      satirlar(c, u, 19, 5, T.cizgi, [0.9, 1, 0.75, 1, 0.5]);
    },
    sunum(c, u) {
      sayfa(c, u); sagSatir(c, u, T.sunumAcik);
      karo(c, u, T.sunum, T.sunumKoyu);
      // pasta grafik
      c.fillStyle = '#ffffff';
      c.beginPath(); c.moveTo(12 * u, 30 * u); c.arc(12 * u, 30 * u, 6.6 * u, 0, Math.PI * 1.5); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(13.6 * u, 28.4 * u); c.arc(13.6 * u, 28.4 * u, 6 * u, -Math.PI / 2, 0); c.closePath(); c.fill();
    },
    tablo(c, u) {
      sayfa(c, u);
      // sağda hücreler
      c.fillStyle = T.tabloAcik;
      for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) { if (y > 1 && x === 0) continue; c.globalAlpha = (x + y) % 2 ? 1 : 0.6; c.fillRect((14 + x * 7.4) * u, (15.5 + y * 5) * u, 6.6 * u, 4.2 * u); }
      c.globalAlpha = 1;
      karo(c, u, T.tablo, T.tabloKoyu);
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.7 * u;
      c.strokeRect(6 * u, 23.5 * u, 13 * u, 12 * u);
      c.beginPath(); c.moveTo(6 * u, 29.5 * u); c.lineTo(19 * u, 29.5 * u); c.moveTo(12.5 * u, 23.5 * u); c.lineTo(12.5 * u, 35.5 * u); c.stroke();
    },
    resim(c, u) {
      // fotoğraf: mavi gökyüzü, güneş, iki dağ; ince beyaz kenar
      c.fillStyle = '#ffffff';
      yd(c, 3 * u, 7 * u, 42 * u, 35 * u, 3 * u); c.fill();
      c.strokeStyle = 'rgba(40,60,100,0.25)'; c.lineWidth = 0.8 * u; c.stroke();
      c.save();
      yd(c, 5 * u, 9 * u, 38 * u, 31 * u, 2 * u); c.clip();
      const g = c.createLinearGradient(0, 9 * u, 0, 40 * u);
      g.addColorStop(0, T.resimGok); g.addColorStop(1, '#d5f1ff');
      c.fillStyle = g; c.fillRect(5 * u, 9 * u, 38 * u, 31 * u);
      c.fillStyle = T.resimGunes;
      c.beginPath(); c.arc(33.5 * u, 17 * u, 4.2 * u, 0, Math.PI * 2); c.fill();
      c.fillStyle = T.resimDagKoyu;
      c.beginPath(); c.moveTo(18 * u, 41 * u); c.lineTo(32 * u, 22 * u); c.lineTo(48 * u, 41 * u); c.closePath(); c.fill();
      c.fillStyle = T.resimDag;
      c.beginPath(); c.moveTo(1 * u, 41 * u); c.lineTo(17 * u, 19.5 * u); c.lineTo(33 * u, 41 * u); c.closePath(); c.fill();
      c.restore();
    },
    video(c, u) {
      // film karesi + ortada oynat düğmesi
      const g = c.createLinearGradient(0, 8 * u, 0, 42 * u);
      g.addColorStop(0, T.video); g.addColorStop(1, T.videoKoyu);
      c.fillStyle = g;
      yd(c, 3 * u, 8 * u, 42 * u, 33 * u, 3 * u); c.fill();
      c.fillStyle = 'rgba(20,10,50,0.55)'; c.fillRect(3 * u, 11 * u, 6 * u, 27 * u); c.fillRect(39 * u, 11 * u, 6 * u, 27 * u);
      c.fillStyle = '#ffffff';
      for (let i = 0; i < 4; i++) { yd(c, 4.6 * u, (13 + i * 6.3) * u, 2.8 * u, 3.6 * u, 0.7 * u); c.fill(); yd(c, 40.6 * u, (13 + i * 6.3) * u, 2.8 * u, 3.6 * u, 0.7 * u); c.fill(); }
      c.beginPath(); c.arc(24 * u, 24.5 * u, 9.2 * u, 0, Math.PI * 2); c.fill();
      c.fillStyle = T.videoKoyu;
      c.beginPath(); c.moveTo(21 * u, 19.3 * u); c.lineTo(29.5 * u, 24.5 * u); c.lineTo(21 * u, 29.7 * u); c.closePath(); c.fill();
    },
    muzik(c, u) {
      sayfa(c, u);
      // sayfanın üstünde pembe daire içinde nota
      const g = c.createLinearGradient(10 * u, 14 * u, 36 * u, 42 * u);
      g.addColorStop(0, T.muzik); g.addColorStop(1, T.muzikKoyu);
      c.fillStyle = g;
      c.beginPath(); c.arc(24 * u, 27 * u, 13 * u, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.ellipse(19.8 * u, 32.6 * u, 3.5 * u, 2.7 * u, -0.35, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(29 * u, 30.4 * u, 3.5 * u, 2.7 * u, -0.35, 0, Math.PI * 2); c.fill();
      c.fillRect(21.4 * u, 20 * u, 1.9 * u, 12.6 * u); c.fillRect(30.6 * u, 17.8 * u, 1.9 * u, 12.6 * u);
      c.beginPath(); c.moveTo(21.4 * u, 20 * u); c.lineTo(32.5 * u, 17.4 * u); c.lineTo(32.5 * u, 21 * u); c.lineTo(21.4 * u, 23.6 * u); c.closePath(); c.fill();
    },
    program(c, u) {
      // uygulama penceresi: beyaz gövde, mavi başlık çubuğu, sağda üç düğme
      c.fillStyle = '#ffffff';
      yd(c, 3 * u, 7 * u, 42 * u, 34 * u, 3 * u); c.fill();
      c.save(); yd(c, 3 * u, 7 * u, 42 * u, 34 * u, 3 * u); c.clip();
      const g = c.createLinearGradient(3 * u, 0, 45 * u, 0);
      g.addColorStop(0, T.programBaslik); g.addColorStop(1, T.programBaslikAcik);
      c.fillStyle = g; c.fillRect(3 * u, 7 * u, 42 * u, 9 * u); c.restore();
      c.strokeStyle = 'rgba(30,50,90,0.35)'; c.lineWidth = 0.9 * u; yd(c, 3 * u, 7 * u, 42 * u, 34 * u, 3 * u); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.3 * u;
      c.beginPath(); c.moveTo(27.5 * u, 12.6 * u); c.lineTo(31 * u, 12.6 * u); c.moveTo(38.5 * u, 9.8 * u); c.lineTo(41.8 * u, 13.1 * u); c.moveTo(41.8 * u, 9.8 * u); c.lineTo(38.5 * u, 13.1 * u); c.stroke();
      c.strokeRect(33.2 * u, 9.9 * u, 3 * u, 3 * u);
      const cx = 24 * u, cy = 28.5 * u;
      c.fillStyle = T.program;
      c.beginPath();
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = (i % 2 === 0 ? 9.2 : 6.9) * u; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      c.closePath(); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(cx, cy, 3.1 * u, 0, Math.PI * 2); c.fill();
    },
    arsiv(c, u) {
      // sıkıştırılmış klasör: sarı klasör + ortada fermuar
      CIZ.klasor(c, u);
      c.fillStyle = 'rgba(120,70,10,0.25)'; c.fillRect(29 * u, 15 * u, 8 * u, 27 * u);
      c.fillStyle = '#6b7488';
      for (let i = 0; i < 7; i++) c.fillRect((i % 2 === 0 ? 30.2 : 33) * u, (15.6 + i * 2.6) * u, 2.8 * u, 1.8 * u);
      c.fillStyle = '#eef1f7'; yd(c, 30 * u, 33 * u, 6 * u, 7.4 * u, 1.6 * u); c.fill();
      c.lineWidth = 0.9 * u; c.strokeStyle = '#6b7488'; c.stroke();
      c.fillStyle = '#6b7488'; yd(c, 32 * u, 36.4 * u, 2 * u, 2.6 * u, 0.6 * u); c.fill();
    },
  };

  /* Virüs: dikenli, yeşil, sevimli ama haylaz bir yaratık (Kaos Modu) */
  CIZ.virus = function (c, u) {
    const K = A.tema;
    const cx = 24 * u, cy = 25 * u;
    // dikenler (yuvarlak uçlu)
    c.fillStyle = K.virusKoyu;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.2;
      const x1 = cx + Math.cos(a) * 17 * u, y1 = cy + Math.sin(a) * 17 * u;
      c.beginPath();
      c.moveTo(cx + Math.cos(a - 0.22) * 12 * u, cy + Math.sin(a - 0.22) * 12 * u);
      c.lineTo(x1, y1);
      c.lineTo(cx + Math.cos(a + 0.22) * 12 * u, cy + Math.sin(a + 0.22) * 12 * u);
      c.fill();
      c.beginPath(); c.arc(x1, y1, 2.3 * u, 0, Math.PI * 2); c.fill();
    }
    // gövde
    const g = c.createRadialGradient(cx - 4 * u, cy - 5 * u, 2 * u, cx, cy, 14 * u);
    g.addColorStop(0, '#d8ff9c'); g.addColorStop(0.55, K.virus); g.addColorStop(1, K.virusKoyu);
    c.fillStyle = g;
    c.beginPath(); c.arc(cx, cy, 13.5 * u, 0, Math.PI * 2); c.fill();
    // mor benekler
    c.fillStyle = K.virusMor;
    c.globalAlpha = 0.55;
    [[-8, 6, 2.2], [9, 7, 1.7], [7, -9, 1.5], [-9, -6, 1.3]].forEach(([x, y, r]) => { c.beginPath(); c.arc(cx + x * u, cy + y * u, r * u, 0, Math.PI * 2); c.fill(); });
    c.globalAlpha = 1;
    // gözler: haylaz bakış
    for (const sx of [-5, 5]) {
      c.fillStyle = '#ffffff';
      c.beginPath(); c.ellipse(cx + sx * u, cy - 2 * u, 3.6 * u, 4.2 * u, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1b1035';
      c.beginPath(); c.arc(cx + sx * u + 0.8 * u, cy - 1.4 * u, 2 * u, 0, Math.PI * 2); c.fill();
    }
    // kaşlar (içe çatık)
    c.strokeStyle = '#1b1035'; c.lineWidth = 1.8 * u; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx - 9 * u, cy - 8.5 * u); c.lineTo(cx - 2.5 * u, cy - 6.2 * u); c.stroke();
    c.beginPath(); c.moveTo(cx + 9 * u, cy - 8.5 * u); c.lineTo(cx + 2.5 * u, cy - 6.2 * u); c.stroke();
    // sırıtış + iki diş
    c.fillStyle = '#1b1035';
    c.beginPath(); c.moveTo(cx - 6 * u, cy + 4.5 * u); c.quadraticCurveTo(cx, cy + 11 * u, cx + 6 * u, cy + 4.5 * u); c.closePath(); c.fill();
    c.fillStyle = '#ffffff';
    c.fillRect(cx - 2.8 * u, cy + 4.6 * u, 2.2 * u, 2.2 * u);
    c.fillRect(cx + 0.6 * u, cy + 4.6 * u, 2.2 * u, 2.2 * u);
  };

  SG.ikonCiz = function (c, tip, boyut) {
    const u = boyut / 48;
    (CIZ[tip] || CIZ.metin)(c, u);
  };

  /* ---------- Kaos Modu işaretleri (renk körleri için şekil + işaret) ---------- */
  function yildiz(c, x, y, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? r : r * 0.45;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
  }
  SG.yildizYol = yildiz;

  function isaretCiz(c, tur, boyut) {
    const u = boyut / 48;
    const K = A.tema;
    if (tur === 'onemli') {
      // altın çerçeve
      c.save();
      c.shadowColor = 'rgba(255, 200, 61, 0.85)'; c.shadowBlur = 7 * u;
      c.strokeStyle = K.onemli; c.lineWidth = 2.8 * u;
      yd(c, 1.5 * u, 1.5 * u, 45 * u, 45 * u, 7 * u); c.stroke();
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 0.9 * u;
      yd(c, 3.2 * u, 3.2 * u, 41.6 * u, 41.6 * u, 5.5 * u); c.stroke();
      // yıldız işareti (sağ üst)
      yildiz(c, 41 * u, 7 * u, 8 * u);
      c.fillStyle = K.onemli; c.fill();
      c.lineWidth = 1.6 * u; c.strokeStyle = K.onemliKoyu; c.stroke();
      yildiz(c, 39.6 * u, 5.6 * u, 3 * u);
      c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill();
    } else if (tur === 'virus') {
      // kırmızı uyarı üçgeni (sağ alt)
      const x = 40 * u, y = 39 * u, r = 8 * u;
      c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.95, y + r * 0.7); c.lineTo(x - r * 0.95, y + r * 0.7); c.closePath();
      c.fillStyle = K.uyari; c.fill();
      c.lineJoin = 'round'; c.lineWidth = 1.6 * u; c.strokeStyle = '#ffffff'; c.stroke();
      c.fillStyle = '#ffffff';
      c.fillRect(x - 0.9 * u, y - r * 0.45, 1.8 * u, r * 0.6);
      c.fillRect(x - 0.9 * u, y + r * 0.3, 1.8 * u, 1.8 * u);
    } else if (tur === 'kacan') {
      // mavi spor ayakkabı (sol alt) + hız çizgileri
      c.save(); c.translate(3 * u, 34 * u);
      c.fillStyle = K.kacan;
      c.beginPath();
      c.moveTo(1 * u, 2 * u); c.lineTo(5 * u, 1 * u); c.lineTo(8 * u, 4 * u); c.quadraticCurveTo(14 * u, 5 * u, 15 * u, 8.5 * u);
      c.lineTo(15 * u, 10 * u); c.lineTo(0, 10 * u); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.fillRect(0, 8.6 * u, 15 * u, 1.8 * u);
      c.strokeStyle = '#1b3a6b'; c.lineWidth = 1 * u; c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 0.9 * u;
      c.beginPath(); c.moveTo(5 * u, 4 * u); c.lineTo(7.5 * u, 3 * u); c.moveTo(6 * u, 6 * u); c.lineTo(9 * u, 5 * u); c.stroke();
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.6 * u; c.lineCap = 'round';
      // sol kenarda üç hız çizgisi (hep koşuyormuş gibi)
      [[16, 5], [22, 7], [28, 4.5]].forEach(([y, l]) => { c.beginPath(); c.moveTo(0.5 * u, y * u); c.lineTo((0.5 + l) * u, y * u); c.stroke(); });
    } else if (tur === 'bolunen') {
      // çatlak
      c.strokeStyle = 'rgba(30, 14, 50, 0.75)'; c.lineWidth = 1.7 * u; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(25 * u, 6 * u); c.lineTo(22 * u, 14 * u); c.lineTo(27 * u, 20 * u); c.lineTo(21 * u, 28 * u); c.lineTo(26 * u, 35 * u); c.lineTo(23 * u, 43 * u); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 0.8 * u;
      c.beginPath(); c.moveTo(26 * u, 6.5 * u); c.lineTo(23 * u, 14 * u); c.lineTo(28 * u, 20 * u); c.lineTo(22 * u, 28 * u); c.stroke();
      // "×2" rozeti (sağ üst, kesikli çerçeveli yuvarlak)
      const x = 40 * u, y = 8 * u, r = 7.6 * u;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = K.bolunen; c.fill();
      c.setLineDash([2.2 * u, 1.6 * u]); c.lineWidth = 1.4 * u; c.strokeStyle = '#ffffff'; c.stroke(); c.setLineDash([]);
      c.fillStyle = '#ffffff';
      c.font = '900 ' + (8.6 * u) + 'px ' + A.tema.yaziTipi;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('×2', x, y + 0.6 * u);
    } else if (tur === 'bomba') {
      // Bomba Klasör: siyah bomba, turuncu fitil ve kıvılcım (sağ alt)
      const x = 38 * u, y = 38 * u;
      c.beginPath(); c.arc(x, y + 1.5 * u, 8.2 * u, 0, Math.PI * 2); c.fillStyle = '#2a2740'; c.fill();
      c.lineWidth = 1.5 * u; c.strokeStyle = '#ffffff'; c.stroke();
      c.beginPath(); c.arc(x - 2.6 * u, y - 1 * u, 2 * u, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill();
      c.strokeStyle = '#d9a35b'; c.lineWidth = 1.8 * u; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + 3 * u, y - 5.8 * u); c.quadraticCurveTo(x + 6 * u, y - 10 * u, x + 8 * u, y - 9 * u); c.stroke();
      yildiz(c, x + 8.4 * u, y - 9.4 * u, 3.6 * u); c.fillStyle = '#ff9f1c'; c.fill();
      yildiz(c, x + 8.4 * u, y - 9.4 * u, 1.6 * u); c.fillStyle = '#fff3b0'; c.fill();
    } else if (tur === 'simsek') {
      // Şimşek: sarı yıldırım (sağ alt), koyu kenarlı
      const x = 37 * u, y = 36 * u;
      c.beginPath(); c.arc(x, y, 9.5 * u, 0, Math.PI * 2); c.fillStyle = '#4b2fd0'; c.fill();
      c.lineWidth = 1.6 * u; c.strokeStyle = '#ffffff'; c.stroke();
      c.beginPath();
      [[1.5, -7], [-4.5, 1], [-0.5, 1], [-1.8, 7], [4.6, -1.6], [0.6, -1.6]].forEach(([dx, dy]) => c.lineTo(x + dx * u, y + dy * u));
      c.closePath(); c.fillStyle = '#ffe14d'; c.fill();
    } else if (tur === 'miknatis') {
      // Mıknatıs Dosya: kırmızı-beyaz at nalı mıknatıs (sağ alt)
      const x = 38 * u, y = 38 * u, r = 7.5 * u;
      c.lineCap = 'butt'; c.lineWidth = 5 * u;
      c.strokeStyle = '#e63946';
      c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.lineTo(x + r, y + 5 * u); c.moveTo(x - r, y); c.lineTo(x - r, y + 5 * u); c.stroke();
      c.strokeStyle = '#f1f1f8'; c.lineWidth = 5.2 * u;
      c.beginPath(); c.moveTo(x - r, y + 5 * u); c.lineTo(x - r, y + 8.4 * u); c.moveTo(x + r, y + 5 * u); c.lineTo(x + r, y + 8.4 * u); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.1 * u; c.lineCap = 'round';
      [[-1.2, -2.6], [1.2, -2.6]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(x + dx * 10 * u / 2 + (dx < 0 ? -9 : 9) * u, y - 14 * u); c.lineTo(x + dx * 10 * u / 2 + (dx < 0 ? -9 : 9) * u + dx * 2 * u, y - 11 * u); c.stroke(); });
    }
  }
  SG.isaretCiz = isaretCiz;

  /* Yazıyı en fazla 2 satıra böl, sığmazsa "…" koy */
  function satirlaraBol(c, metin, gen, maksSatir) {
    const satirlar = [];
    let kalan = String(metin || '');
    while (kalan.length && satirlar.length < maksSatir) {
      if (c.measureText(kalan).width <= gen) { satirlar.push(kalan); kalan = ''; break; }
      // sığan en uzun parça
      let bit = kalan.length;
      while (bit > 1 && c.measureText(kalan.slice(0, bit)).width > gen) bit--;
      // mümkünse boşluk/alt çizgiden böl
      const parca = kalan.slice(0, bit);
      const kirilma = Math.max(parca.lastIndexOf(' '), parca.lastIndexOf('_'), parca.lastIndexOf('-'));
      const nokta = kalan.lastIndexOf('.');
      if (satirlar.length < maksSatir - 1) {
        // bildik masaüstlerindeki gibi: kelime ortasından bölme, son ayraçtan kır ("süper" / "kahraman (2).png")
        if (kirilma > 0) bit = kirilma + 1;
        else if (nokta > 0 && nokta < bit && kalan.length - nokta <= 6) bit = nokta;   // ayraç yok, kesim uzantının içinde: noktadan önce kır
      }
      satirlar.push(kalan.slice(0, bit).trim());
      kalan = kalan.slice(bit).trimStart();
    }
    if (kalan.length && satirlar.length) {
      let son = satirlar[satirlar.length - 1];
      while (son.length > 1 && c.measureText(son + '…').width > gen) son = son.slice(0, -1);
      satirlar[satirlar.length - 1] = son + '…';
    }
    return satirlar;
  }

  /* Önbellek bütçesi: adet değil tuval belleği (bayt) sınırlanır. Sınır aşılınca en eski görüntüler atılır
     (1920×1080 @2× ekranda adet sınırı yüzlerce MB tutuyordu). Sınır ayarlar.js → simge.onbellekMB */
  SG.bayt = 0;
  function onbellegeKoy(anahtar, s) {
    if (!SG.onbellek.size) SG.bayt = 0;            // dışarıdan clear() çağrıldıysa sayaç da sıfırlansın
    const eski = SG.onbellek.get(anahtar);
    if (eski) SG.bayt -= eski.bayt || 0;
    s.bayt = s.c.width * s.c.height * 4;
    SG.bayt += s.bayt;
    SG.onbellek.delete(anahtar);
    SG.onbellek.set(anahtar, s);                   // en yeni sona
    const tavan = A.simge.onbellekMB * 1024 * 1024;
    for (const k of SG.onbellek.keys()) {
      if (SG.bayt <= tavan || SG.onbellek.size <= 1) break;
      const e = SG.onbellek.get(k);
      SG.bayt -= e.bayt || 0;
      SG.onbellek.delete(k);
    }
  }
  SG.onbellegeKoy = onbellegeKoy;

  /* Ölçek / ekran keskinliği değişince önbelleği temizle */
  SG.ayarla = function (olcek, dpr) {
    const d = Math.min(A.simge.onbellekDprTavan, dpr);   // simge görüntüleri en çok bu kadar keskin üretilir (bellek tasarrufu); ekrana ölçeklenerek çizilir
    if (olcek === SG.olcek && d === SG.dpr && SG.vurgu) return;
    SG.olcek = olcek; SG.dpr = d;
    SG.onbellek.clear(); SG.bayt = 0;
    SG.surum++;
    SG.vurgu = vurguUret();
  };

  /* Yazı büyüklüğü simgeyle küçülür ama okunmayacak kadar değil */
  function etiketPunto() {
    const yc = SG.yaziCarpan || 1;
    return Math.max(A.simge.etiketPunto * SG.olcek * yc, yc > 1 ? A.simge.etiketEnAzBuyuk : A.simge.etiketEnAz);
  }
  function olculer() {
    const o = SG.olcek;
    const ik = A.simge.ikon * o;
    const cw = A.simge.hucreGen * o;
    const sy = Math.max(A.simge.etiketSatirYuk * o * Math.max(1, SG.yaziCarpan || 1), etiketPunto() * A.simge.etiketSatirYuk / A.simge.etiketPunto);   // büyük yazıda satır aralığı da büyür (alt çıkıntılar kesilmesin)
    const ust = 3 * o;
    const ch = ust + ik + 3 * o + sy * A.simge.etiketSatir + 3 * o;
    return { ik, cw, ch, sy, ust };
  }
  SG.olculer = olculer;

  /* Bazı tarayıcılarda (Safari) tuvalin süzgeci yok: simge paketinin renklerini nokta nokta biz hesaplarız.
     Sonuç önbelleğe girdiği için her simge türünde bir kez çalışır. */
  SG.renkMatris = function (paket) {
    let m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];   // 3 satır: kırmızı, yeşil, mavi, eklenen
    const R = 0.213, Gr = 0.715, B = 0.072;
    paket.replace(/([a-z-]+)\(([-\d.]+)(?:deg)?\)/g, (_, ad, d) => {
      const s = +d; let n;
      if (ad === 'saturate') n = [R + (1 - R) * s, Gr - Gr * s, B - B * s, 0, R - R * s, Gr + (1 - Gr) * s, B - B * s, 0, R - R * s, Gr - Gr * s, B + (1 - B) * s, 0];
      else if (ad === 'brightness') n = [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0];
      else if (ad === 'contrast') { const k = 127.5 * (1 - s); n = [s, 0, 0, k, 0, s, 0, k, 0, 0, s, k]; }
      else if (ad === 'sepia') { const k = 1 - s; n = [0.393 + 0.607 * k, 0.769 - 0.769 * k, 0.189 - 0.189 * k, 0, 0.349 - 0.349 * k, 0.686 + 0.314 * k, 0.168 - 0.168 * k, 0, 0.272 - 0.272 * k, 0.534 - 0.534 * k, 0.131 + 0.869 * k, 0]; }
      else if (ad === 'hue-rotate') {
        const a = s * Math.PI / 180, c = Math.cos(a), i = Math.sin(a);
        n = [R + c * (1 - R) - i * R, Gr - c * Gr - i * Gr, B - c * B + i * (1 - B), 0, R - c * R + i * 0.143, Gr + c * (1 - Gr) + i * 0.14, B - c * B - i * 0.283, 0, R - c * R - i * (1 - R), Gr - c * Gr + i * Gr, B + c * (1 - B) + i * B, 0];
      } else return '';
      const y = [];
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) y.push(n[r * 4] * m[k] + n[r * 4 + 1] * m[4 + k] + n[r * 4 + 2] * m[8 + k] + (k === 3 ? n[r * 4 + 3] : 0));
      m = y; return '';
    });
    return m;
  };
  SG.renkDonustur = function (tuval, c, paket) {
    let v; try { v = c.getImageData(0, 0, tuval.width, tuval.height); } catch (e) { return; }
    const p = v.data, m = SG.renkMatris(paket);
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const r = p[i], g = p[i + 1], b = p[i + 2];
      p[i] = r * m[0] + g * m[1] + b * m[2] + m[3]; p[i + 1] = r * m[4] + g * m[5] + b * m[6] + m[7]; p[i + 2] = r * m[8] + g * m[9] + b * m[10] + m[11];
    }
    c.putImageData(v, 0, 0);
  };

  /* Seçili simgenin arkasındaki vurgu kutusu */
  function vurguUret() {
    const { ik, cw, ch } = olculer();
    const d = SG.dpr;
    // sadece simgenin çevresi + yazının üst kısmı (komşu vurgular üst üste binip kutu kutu görünmesin)
    const vw = Math.min(cw, ik * 1.55), vh = ch - 2;
    const ox = Math.round(((cw - vw) / 2) * d) / d;
    const t = document.createElement('canvas');
    t.width = Math.ceil(vw * d) + 2; t.height = Math.ceil(vh * d) + 2;
    const c = t.getContext('2d');
    c.scale(d, d);
    yd(c, 1, 1, vw - 2, vh - 2, 3 * SG.olcek);   // bildik masaüstü seçimi: hafif köşeli mavi çerçeve
    c.fillStyle = A.tema.vurguDolgu; c.fill();
    c.lineWidth = 1; c.strokeStyle = A.tema.vurguKenar; c.stroke();
    return { c: t, cw: t.width / d, ch: t.height / d, ox };
  }

  /* Seçili hâl: vurgu + biraz büyütülmüş simge, tek görüntüde (hızlı çizim için) */
  SG.alSecili = function (tip, ad, tur, yedekli) {
    const anahtar = 'S|' + (tur || '') + '|' + tip + '|' + ad;
    let s = SG.onbellek.get(anahtar);
    if (s) return s;
    // bütçe doluyken yeni seçili görüntü üretme (her karede baştan çizilip eskileri atar); çağıran yavaş (ölçekli) çizime düşsün
    if (yedekli && SG.bayt > A.simge.onbellekMB * 1048576 * 0.85) return null;
    const sp = SG.al(tip, ad, tur);
    const k = A.simge.secimBuyume;
    const d = SG.dpr;
    const t = document.createElement('canvas');
    t.width = Math.ceil(sp.cw * k * d) + 2; t.height = Math.ceil(sp.ch * k * d) + 2;
    const c = t.getContext('2d');
    c.scale(d * k, d * k);
    c.drawImage(SG.vurgu.c, SG.vurgu.ox, 0, SG.vurgu.cw, SG.vurgu.ch);
    c.drawImage(sp.c, 0, 0, sp.cw, sp.ch);
    s = { c: t, ox: (sp.cw / 2) * k, oy: (sp.ikY + sp.ik / 2) * k };
    onbellegeKoy(anahtar, s);
    return s;
  };

  /* Simge + yazı görüntüsü (önbellekli) */
  SG.al = function (tip, ad, tur) {
    if (tur === 'cop') tur = '';
    const anahtar = (SG.paket || '') + '#' + (tur || '') + '|' + tip + '|' + ad;
    let s = SG.onbellek.get(anahtar);
    if (s) return s;
    const { ik, cw, ch, sy, ust } = olculer();
    const d = SG.dpr;
    const t = document.createElement('canvas');
    t.width = Math.ceil(cw * d); t.height = Math.ceil(ch * d);
    const c = t.getContext('2d');
    c.scale(d, d);
    // simge
    c.save();
    c.translate((cw - ik) / 2, ust);
    const suzgec = 'filter' in c;
    if (SG.paket && suzgec) c.filter = SG.paket;
    SG.ikonCiz(c, tip, ik);
    if (suzgec) c.filter = 'none'; else if (SG.paket) SG.renkDonustur(t, c, SG.paket);
    if (tur) isaretCiz(c, tur, ik);
    c.restore();
    // yazı
    const punto = etiketPunto();
    c.font = '400 ' + punto + 'px ' + A.tema.yaziTipi;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const satirlar = satirlaraBol(c, ad, cw - 6 * SG.olcek, A.simge.etiketSatir);
    const y0 = ust + ik + 3 * SG.olcek + sy / 2;
    c.shadowColor = A.tema.etiketGolge;
    c.shadowBlur = 3 * SG.olcek;
    c.shadowOffsetY = 1;
    c.fillStyle = tur === 'onemli' ? '#ffe7a3' : A.tema.etiketYazi;
    satirlar.forEach((s2, i) => {
      c.fillText(s2, cw / 2, y0 + i * sy);
      c.fillText(s2, cw / 2, y0 + i * sy); // ikinci geçiş gölgeyi koyulaştırır (okunaklılık)
    });
    s = { c: t, cw, ch, ik, ikX: (cw - ik) / 2, ikY: ust, satir: satirlar.length };
    // Önbellek çok büyümesin
    onbellegeKoy(anahtar, s);
    return s;
  };
})();
