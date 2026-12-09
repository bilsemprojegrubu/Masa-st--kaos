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

  SG.ikonCiz = function (c, tip, boyut) {
    const u = boyut / 48;
    (CIZ[tip] || CIZ.metin)(c, u);
  };

  /* Yazıyı en fazla 2 satıra böl, sığmazsa "…" koy */
  function satirlaraBol(c, metin, gen, maksSatir) {
    const satirlar = [];
    let kalan = metin;
    while (kalan.length && satirlar.length < maksSatir) {
      if (c.measureText(kalan).width <= gen) { satirlar.push(kalan); kalan = ''; break; }
      // sığan en uzun parça
      let bit = kalan.length;
      while (bit > 1 && c.measureText(kalan.slice(0, bit)).width > gen) bit--;
      // mümkünse boşluk/alt çizgiden böl
      const parca = kalan.slice(0, bit);
      const kirilma = Math.max(parca.lastIndexOf(' '), parca.lastIndexOf('_'), parca.lastIndexOf('-'));
      if (kirilma > bit * 0.45 && satirlar.length < maksSatir - 1) bit = kirilma + 1;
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

  /* Ölçek / ekran keskinliği değişince önbelleği temizle */
  SG.ayarla = function (olcek, dpr) {
    if (olcek === SG.olcek && dpr === SG.dpr && SG.vurgu) return;
    SG.olcek = olcek; SG.dpr = dpr;
    SG.onbellek.clear();
    SG.surum++;
    SG.vurgu = vurguUret();
  };

  function olculer() {
    const o = SG.olcek;
    const ik = A.simge.ikon * o;
    const cw = A.simge.hucreGen * o;
    const sy = A.simge.etiketSatirYuk * o;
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
  SG.alSecili = function (tip, ad) {
    const anahtar = 'S|' + tip + '|' + ad;
    let s = SG.onbellek.get(anahtar);
    if (s) return s;
    const sp = SG.al(tip, ad);
    const k = A.simge.secimBuyume;
    const d = SG.dpr;
    const t = document.createElement('canvas');
    t.width = Math.ceil(sp.cw * k * d) + 2; t.height = Math.ceil(sp.ch * k * d) + 2;
    const c = t.getContext('2d');
    c.scale(d * k, d * k);
    c.drawImage(SG.vurgu.c, SG.vurgu.ox, 0, SG.vurgu.cw, SG.vurgu.ch);
    c.drawImage(sp.c, 0, 0, sp.cw, sp.ch);
    s = { c: t, ox: (sp.cw / 2) * k, oy: (sp.ikY + sp.ik / 2) * k };
    if (SG.onbellek.size > 600) SG.onbellek.delete(SG.onbellek.keys().next().value);
    SG.onbellek.set(anahtar, s);
    return s;
  };

  /* Simge + yazı görüntüsü (önbellekli) */
  SG.al = function (tip, ad) {
    const anahtar = tip + '|' + ad;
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
    SG.ikonCiz(c, tip, ik);
    c.restore();
    // yazı
    const punto = A.simge.etiketPunto * SG.olcek;
    c.font = '700 ' + punto + 'px ' + A.tema.yaziTipi;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const satirlar = satirlaraBol(c, ad, cw - 6 * SG.olcek, A.simge.etiketSatir);
    const y0 = ust + ik + 3 * SG.olcek + sy / 2;
    c.shadowColor = A.tema.etiketGolge;
    c.shadowBlur = 3 * SG.olcek;
    c.shadowOffsetY = 1;
    c.fillStyle = A.tema.etiketYazi;
    satirlar.forEach((s2, i) => {
      c.fillText(s2, cw / 2, y0 + i * sy);
      c.fillText(s2, cw / 2, y0 + i * sy); // ikinci geçiş gölgeyi koyulaştırır (okunaklılık)
    });
    s = { c: t, cw, ch, ik, ikX: (cw - ik) / 2, ikY: ust, satir: satirlar.length };
    // Önbellek çok büyümesin
    if (SG.onbellek.size > 600) SG.onbellek.delete(SG.onbellek.keys().next().value);
    SG.onbellek.set(anahtar, s);
    return s;
  };
})();
