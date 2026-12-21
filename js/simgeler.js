/* =====================================================================
   Masaüstü Kaosu – SİMGE ÇİZİMİ
   Her simge kodla çizilir (hazır resim yok). Türler hem RENK hem ŞEKİL
   hem de küçük bir İŞARETLE ayırt edilir (renk körleri için):
     klasör  → sekmeli klasör şekli
     belge   → köşesi kıvrık sayfa + mavi şerit + satırlar
     metin   → köşesi kıvrık sayfa + sadece satırlar
     resim   → çerçeve + dağ + güneş
     video   → film şeridi + oynat üçgeni
     müzik   → yuvarlak + nota
     program → pencere + dişli
     arşiv   → kutu + fermuar
     sunum   → sayfa + turuncu şerit + çubuk grafik
     tablo   → sayfa + yeşil şerit + ızgara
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
  function golge(c, u) {
    c.fillStyle = T.golge;
    c.beginPath();
    c.ellipse(24 * u, 45.5 * u, 16 * u, 2.6 * u, 0, 0, Math.PI * 2);
    c.fill();
  }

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

  /* ---------- Türlere göre çizim (48x48 birimlik alan) ---------- */
  const CIZ = {
    klasor(c, u) {
      golge(c, u);
      // arka kapak + sekme
      c.fillStyle = T.klasorArka;
      yd(c, 4 * u, 8 * u, 17 * u, 9 * u, 2.5 * u); c.fill();
      yd(c, 4 * u, 12 * u, 40 * u, 30 * u, 3 * u); c.fill();
      // içerideki kâğıt
      c.fillStyle = T.klasorKagit;
      yd(c, 8 * u, 14.5 * u, 32 * u, 14 * u, 1.5 * u); c.fill();
      c.fillStyle = 'rgba(160,140,110,0.35)';
      c.fillRect(11 * u, 17.5 * u, 20 * u, 1.4 * u);
      // ön kapak
      const g = c.createLinearGradient(0, 18 * u, 0, 42 * u);
      g.addColorStop(0, T.klasorOn);
      g.addColorStop(1, T.klasorOnAlt);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(5.5 * u, 19 * u);
      c.lineTo(42.5 * u, 19 * u);
      c.quadraticCurveTo(44.5 * u, 19 * u, 44.2 * u, 21 * u);
      c.lineTo(42.6 * u, 40 * u);
      c.quadraticCurveTo(42.4 * u, 42 * u, 40.4 * u, 42 * u);
      c.lineTo(7.6 * u, 42 * u);
      c.quadraticCurveTo(5.6 * u, 42 * u, 5.4 * u, 40 * u);
      c.lineTo(3.8 * u, 21 * u);
      c.quadraticCurveTo(3.5 * u, 19 * u, 5.5 * u, 19 * u);
      c.closePath();
      c.fill();
      // parlaklık çizgisi
      c.fillStyle = 'rgba(255,255,255,0.45)';
      c.fillRect(6 * u, 20.3 * u, 36 * u, 1.3 * u);
    },
    belge(c, u) {
      golge(c, u); sayfa(c, u);
      c.fillStyle = T.belge;
      yd(c, 13 * u, 16 * u, 22 * u, 6 * u, 1.5 * u); c.fill();
      satirlar(c, u, 25.5, 4, T.cizgi, [1, 0.85, 1, 0.6]);
    },
    metin(c, u) {
      golge(c, u); sayfa(c, u);
      satirlar(c, u, 16, 6, T.cizgi, [0.75, 1, 0.9, 1, 0.55, 0.8]);
    },
    sunum(c, u) {
      golge(c, u); sayfa(c, u);
      c.fillStyle = T.sunum;
      yd(c, 13 * u, 16 * u, 22 * u, 5 * u, 1.5 * u); c.fill();
      // çubuk grafik
      const h = [7, 12, 9];
      for (let i = 0; i < 3; i++) {
        c.fillStyle = i === 1 ? T.sunum : '#ffb380';
        yd(c, (15 + i * 6.5) * u, (39 - h[i]) * u, 4.6 * u, h[i] * u, 1 * u); c.fill();
      }
    },
    tablo(c, u) {
      golge(c, u); sayfa(c, u);
      c.fillStyle = T.tablo;
      yd(c, 13 * u, 16 * u, 22 * u, 5 * u, 1.5 * u); c.fill();
      c.strokeStyle = T.tablo;
      c.lineWidth = 1.3 * u;
      c.strokeRect(13 * u, 24 * u, 22 * u, 15 * u);
      c.beginPath();
      c.moveTo(13 * u, 29 * u); c.lineTo(35 * u, 29 * u);
      c.moveTo(13 * u, 34 * u); c.lineTo(35 * u, 34 * u);
      c.moveTo(20.3 * u, 24 * u); c.lineTo(20.3 * u, 39 * u);
      c.moveTo(27.6 * u, 24 * u); c.lineTo(27.6 * u, 39 * u);
      c.stroke();
    },
    resim(c, u) {
      golge(c, u);
      c.fillStyle = '#ffffff';
      yd(c, 4 * u, 8 * u, 40 * u, 34 * u, 3.5 * u); c.fill();
      c.save();
      yd(c, 7 * u, 11 * u, 34 * u, 28 * u, 2 * u); c.clip();
      const g = c.createLinearGradient(0, 11 * u, 0, 39 * u);
      g.addColorStop(0, T.resimGok); g.addColorStop(1, '#c9efff');
      c.fillStyle = g; c.fillRect(7 * u, 11 * u, 34 * u, 28 * u);
      c.fillStyle = T.resimGunes;
      c.beginPath(); c.arc(32 * u, 18 * u, 4 * u, 0, Math.PI * 2); c.fill();
      c.fillStyle = T.resimDagKoyu;
      c.beginPath(); c.moveTo(18 * u, 39 * u); c.lineTo(30 * u, 22 * u); c.lineTo(44 * u, 39 * u); c.closePath(); c.fill();
      c.fillStyle = T.resimDag;
      c.beginPath(); c.moveTo(3 * u, 39 * u); c.lineTo(16 * u, 24 * u); c.lineTo(29 * u, 39 * u); c.closePath(); c.fill();
      c.restore();
      c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 1 * u;
      yd(c, 4 * u, 8 * u, 40 * u, 34 * u, 3.5 * u); c.stroke();
    },
    video(c, u) {
      golge(c, u);
      const g = c.createLinearGradient(0, 8 * u, 0, 42 * u);
      g.addColorStop(0, T.video); g.addColorStop(1, T.videoKoyu);
      c.fillStyle = g;
      yd(c, 4 * u, 9 * u, 40 * u, 32 * u, 5 * u); c.fill();
      // film delikleri
      c.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 6; i++) {
        yd(c, (8 + i * 6) * u, 11 * u, 3 * u, 2.6 * u, 0.8 * u); c.fill();
        yd(c, (8 + i * 6) * u, 37 * u, 3 * u, 2.6 * u, 0.8 * u); c.fill();
      }
      // oynat
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(20 * u, 18.5 * u); c.lineTo(31 * u, 25 * u); c.lineTo(20 * u, 31.5 * u);
      c.closePath(); c.fill();
    },
    muzik(c, u) {
      golge(c, u);
      const g = c.createRadialGradient(20 * u, 18 * u, 2 * u, 24 * u, 25 * u, 19 * u);
      g.addColorStop(0, '#ff9cc6'); g.addColorStop(1, T.muzikKoyu);
      c.fillStyle = g;
      c.beginPath(); c.arc(24 * u, 25 * u, 18 * u, 0, Math.PI * 2); c.fill();
      // çift nota
      c.fillStyle = '#ffffff';
      c.beginPath(); c.ellipse(18.5 * u, 32 * u, 4.2 * u, 3.3 * u, -0.35, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(30.5 * u, 29 * u, 4.2 * u, 3.3 * u, -0.35, 0, Math.PI * 2); c.fill();
      c.fillRect(21.6 * u, 15 * u, 2.2 * u, 17 * u);
      c.fillRect(33.6 * u, 12 * u, 2.2 * u, 17 * u);
      c.beginPath();
      c.moveTo(21.6 * u, 15 * u); c.lineTo(35.8 * u, 12 * u); c.lineTo(35.8 * u, 16 * u); c.lineTo(21.6 * u, 19 * u);
      c.closePath(); c.fill();
    },
    program(c, u) {
      golge(c, u);
      c.fillStyle = T.program;
      yd(c, 4 * u, 8 * u, 40 * u, 34 * u, 4 * u); c.fill();
      c.fillStyle = T.programBaslik;
      c.save(); yd(c, 4 * u, 8 * u, 40 * u, 34 * u, 4 * u); c.clip();
      c.fillRect(4 * u, 8 * u, 40 * u, 8 * u); c.restore();
      c.fillStyle = '#ffffff';
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((9 + i * 4.5) * u, 12 * u, 1.3 * u, 0, Math.PI * 2); c.fill(); }
      // dişli
      const cx = 24 * u, cy = 29 * u;
      c.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const r = (i % 2 === 0 ? 9.5 : 7) * u;
        c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      c.closePath(); c.fill();
      c.fillStyle = T.program;
      c.beginPath(); c.arc(cx, cy, 3.2 * u, 0, Math.PI * 2); c.fill();
    },
    arsiv(c, u) {
      golge(c, u);
      const g = c.createLinearGradient(0, 9 * u, 0, 42 * u);
      g.addColorStop(0, T.arsiv); g.addColorStop(1, T.arsivKoyu);
      c.fillStyle = g;
      yd(c, 7 * u, 9 * u, 34 * u, 33 * u, 3 * u); c.fill();
      // kapak çizgisi
      c.fillStyle = 'rgba(0,0,0,0.18)';
      c.fillRect(7 * u, 16 * u, 34 * u, 1.4 * u);
      // fermuar
      c.fillStyle = T.arsivFermuar;
      for (let i = 0; i < 7; i++) {
        c.fillRect((i % 2 === 0 ? 21.5 : 24) * u, (10 + i * 3.6) * u, 2.5 * u, 2.2 * u);
      }
      yd(c, 20.5 * u, 34 * u, 7 * u, 6 * u, 1.5 * u); c.fill();
      c.fillStyle = T.arsivKoyu;
      c.fillRect(23 * u, 36 * u, 2 * u, 2.5 * u);
    },
  };

  /* Virüs: dikenli, yeşil, sevimli ama haylaz bir yaratık (Kaos Modu) */
  CIZ.virus = function (c, u) {
    golge(c, u);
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
      if (satirlar.length < maksSatir - 1 && nokta > 0 && nokta < bit && bit < kalan.length && kalan.length - nokta <= 6) {
        bit = nokta;   // kesim uzantının içine düşüyor: uzantıyı bölme, noktadan önce kır (ör. "ders kaydı" / ".mp3")
      } else if (kirilma > 0 && kirilma <= bit * 0.45 && satirlar.length < maksSatir - 1 && c.measureText(kalan.slice(kirilma + 1)).width <= gen) {
        bit = kirilma + 1;   // ayraç erken ama kalan parça tek satıra sığıyor: kelimeyi ortadan bölmektense ayraçtan kır ("aile_" / "fotoğrafları.jpg")
      } else if (kirilma > bit * 0.45 && satirlar.length < maksSatir - 1) bit = kirilma + 1;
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

  function olculer() {
    const o = SG.olcek;
    const ik = A.simge.ikon * o;
    const cw = A.simge.hucreGen * o;
    const sy = A.simge.etiketSatirYuk * o * Math.max(1, SG.yaziCarpan || 1);   // büyük yazıda satır aralığı da büyür (alt çıkıntılar kesilmesin)
    const ust = 3 * o;
    const ch = ust + ik + 3 * o + sy * A.simge.etiketSatir + 3 * o;
    return { ik, cw, ch, sy, ust };
  }
  SG.olculer = olculer;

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
    yd(c, 1, 1, vw - 2, vh - 2, 9 * SG.olcek);
    const g = c.createLinearGradient(0, 0, 0, vh);
    g.addColorStop(0, 'rgba(140, 210, 255, 0.42)');
    g.addColorStop(1, 'rgba(110, 190, 255, 0.18)');
    c.fillStyle = g; c.fill();
    c.lineWidth = 1.5; c.strokeStyle = A.tema.vurguKenar; c.stroke();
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
    if (SG.paket) c.filter = SG.paket;
    SG.ikonCiz(c, tip, ik);
    c.filter = 'none';
    if (tur) isaretCiz(c, tur, ik);
    c.restore();
    // yazı
    const punto = A.simge.etiketPunto * SG.olcek * (SG.yaziCarpan || 1);
    c.font = '700 ' + punto + 'px ' + A.tema.yaziTipi;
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
