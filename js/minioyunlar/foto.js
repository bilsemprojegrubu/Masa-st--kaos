/* =====================================================================
   Mini oyun: FOTOĞRAFI KURTAR (aile_fotoğrafları.jpg)
   Fotoğrafın soluk taslağı görünür; oyuncu fareyle çizgilerin üstünden
   geçerek yeniden çizer. Benzerlik "çizgiye uzaklık"la adilce ölçülür:
     kapsama = taslak çizgisinin ne kadarının üstünden geçildi
     isabet  = çizilen mürekkebin ne kadarı çizgiye yakın
     benzerlik = kapsama × min(1, isabet / isabetEsik)^1,5
     (karalama yetmez: mürekkebin çoğu çizgiye yakın olmalı)
   Köşede "Annen geliyor" çubuğu dolar, ayak sesleri yaklaşır.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;
  const GEN = 600, YUK = 360;

  /* ---- Fotoğraf: çizgilerden oluşan bir aile resmi ---- */
  function daire(cx, cy, r, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return p;
  }
  function kalp(cx, cy, s) {
    const p = [];
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      p.push([cx + x * s, cy - y * s]);
    }
    return p;
  }
  // [renk, nokta listesi, dolgu?]
  function fotograf() {
    return [
      ['#7cc576', [[30, 318], [570, 318]]],                                         // çimen
      ['#ffb703', daire(520, 72, 30, 28), '#ffd166'],                               // güneş
      ['#ef476f', kalp(360, 108, 1.5), '#ff8fab'],                                  // kalp
      ['#4361ee', daire(200, 168, 26, 26), '#f6c9a8'],                              // baba
      ['#4361ee', [[200, 194], [200, 262]]],
      ['#4361ee', [[160, 222], [240, 222]]],
      ['#4361ee', [[178, 316], [200, 262], [222, 316]]],
      ['#d63384', daire(310, 174, 24, 24), '#f6c9a8'],                              // anne
      ['#d63384', [[310, 198], [276, 284], [344, 284], [310, 198]], '#ffc2d9'],
      ['#d63384', [[282, 228], [338, 228]]],
      ['#d63384', [[298, 284], [296, 316]]],
      ['#d63384', [[322, 284], [324, 316]]],
      ['#f77f00', daire(412, 228, 18, 20), '#f6c9a8'],                              // çocuk
      ['#f77f00', [[412, 246], [412, 284]]],
      ['#f77f00', [[390, 262], [434, 262]]],
      ['#f77f00', [[398, 316], [412, 284], [426, 316]]],
    ];
  }

  /* Çizgileri eşit aralıklı noktalara böl */
  function ornekle(cizgiler, aralik) {
    const noktalar = [];
    cizgiler.forEach(([renk, p], ci) => {
      for (let i = 0; i < p.length - 1; i++) {
        const [x0, y0] = p[i], [x1, y1] = p[i + 1];
        const d = Math.hypot(x1 - x0, y1 - y0);
        const n = Math.max(1, Math.round(d / aralik));
        for (let k = 0; k < n; k++) noktalar.push({ x: x0 + (x1 - x0) * k / n, y: y0 + (y1 - y0) * k / n, renk, ci, kaplandi: false });
      }
      noktalar.push({ x: p[p.length - 1][0], y: p[p.length - 1][1], renk, ci, kaplandi: false, son: true });
    });
    return noktalar;
  }

  O.MiniOyun.kaydet({
    id: 'foto',
    dosya: 'aile_fotoğrafları.jpg',
    karakter: 'anne',
    tehditSes: 'ayak',
    kur(api) {
      const AY = api.ayar, MT = api.metin;
      const kap = document.createElement('div');
      kap.className = 'foto-kap';
      api.kap.appendChild(kap);
      const t = O.MiniOyun.tuval(kap, GEN, YUK, 'foto-tuval');
      const cizgiler = fotograf();
      const hedef = ornekle(cizgiler, AY.ornekAralik);
      const mur = [];             // mürekkep çizgileri: [[x,y],...]
      let simdiki = null;
      let murekkep = 0, isabetli = 0, kaplanan = 0, t0 = 0, t1 = 0;
      let benzerlik = 0, gosterilen = 0;
      let basladi = false, bitti = false, basariT = 0, sonParilti = 0;
      const yak2 = AY.yakinlik * AY.yakinlik, isa2 = AY.isabetPayi * AY.isabetPayi;

      function hesapla() {
        const kapsama = kaplanan / hedef.length;
        const isabet = murekkep ? isabetli / murekkep : 1;
        benzerlik = kapsama * Math.pow(Math.min(1, isabet / AY.isabetEsik), 1.5);   // çizgiyi izlemeyen karalama kazandırmaz
      }

      function noktaEkle(x, y) {
        murekkep++;
        let enYakin = Infinity, yeni = 0, ilkYeni = null;
        for (const h of hedef) {
          const dx = h.x - x, dy = h.y - y;
          const d2 = dx * dx + dy * dy;
          if (d2 < enYakin) enYakin = d2;
          if (!h.kaplandi && d2 <= yak2) { h.kaplandi = true; kaplanan++; yeni++; if (!ilkYeni) ilkYeni = h; }
        }
        if (enYakin <= isa2) isabetli++;
        if (yeni && ilkYeni) {
          const simdi = performance.now();
          if (simdi - sonParilti > 140) {
            sonParilti = simdi;
            const r = t.c.getBoundingClientRect(), kr = api.kap.getBoundingClientRect();
            api.parilti(r.left - kr.left + ilkYeni.x / GEN * r.width, r.top - kr.top + ilkYeni.y / YUK * r.height, ilkYeni.renk);
          }
        }
        hesapla();
        if (benzerlik >= AY.hedef && !bitti && api.oynaniyor()) {
          bitti = true; t1 = performance.now();
          setTimeout(() => api.bitir(true), AY.seyir);   // renkler dolsun, bitmiş resim görünsün
        }
      }

      let sonNokta = null, sonZaman = 0;
      let fotoId = null; // çizen parmak; ikinci parmak çizgiyi bozmasın
      function hareket(e) {
        if (!simdiki || e.pointerId !== fotoId || !api.oynaniyor()) return;
        const p = t.konum(e);
        // aradaki boşlukları doldur ki hızlı çizgi de sayılsın
        const d = Math.hypot(p.x - sonNokta.x, p.y - sonNokta.y);
        const n = Math.max(1, Math.floor(d / 3));
        for (let i = 1; i <= n; i++) {
          const x = sonNokta.x + (p.x - sonNokta.x) * i / n, y = sonNokta.y + (p.y - sonNokta.y) * i / n;
          simdiki.push([x, y]);
          noktaEkle(x, y);
        }
        const simdi = performance.now();
        if (O.Ses) O.Ses.firca(d / Math.max(1, simdi - sonZaman) * 1000);
        sonZaman = simdi;
        sonNokta = p;
      }
      t.c.addEventListener('pointerdown', (e) => {
        if (simdiki || !api.oynaniyor() || e.button !== 0) return;
        e.preventDefault();
        fotoId = e.pointerId;
        try { t.c.setPointerCapture(e.pointerId); } catch (er) { /* */ }
        const p = t.konum(e);
        simdiki = [[p.x, p.y]];
        mur.push(simdiki);
        sonNokta = p; sonZaman = performance.now();
        noktaEkle(p.x, p.y);
      });
      t.c.addEventListener('pointermove', hareket);
      const birak = (e) => { if (e && e.pointerId !== fotoId) return; simdiki = null; };
      t.c.addEventListener('pointerup', birak);
      t.c.addEventListener('pointercancel', birak);

      function ciz() {
        const x = t.x;
        gosterilen += (benzerlik - gosterilen) * 0.2;
        x.clearRect(0, 0, GEN, YUK);
        // fotoğraf kâğıdı
        const g = x.createLinearGradient(0, 0, 0, YUK);
        g.addColorStop(0, bitti ? '#cfeaff' : '#fbf5e9');
        g.addColorStop(1, bitti ? '#e9f8e4' : '#f3eadb');
        x.fillStyle = g;
        x.fillRect(0, 0, GEN, YUK);
        if (bitti) basariT = Math.min(1, basariT + 0.03);
        // başarıda dolgular yavaşça belirir
        if (basariT > 0) {
          x.save();
          x.globalAlpha = basariT;
          for (const [, p, dolgu] of cizgiler) {
            if (!dolgu) continue;
            x.fillStyle = dolgu;
            x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill();
          }
          x.restore();
        }
        // soluk taslak
        x.save();
        x.lineCap = 'round'; x.lineJoin = 'round';
        x.setLineDash([2, 7]);
        x.strokeStyle = 'rgba(110, 90, 70, 0.42)';
        x.lineWidth = 3;
        for (const [, p] of cizgiler) { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); }
        x.restore();
        // geri gelen (kaplanan) çizgiler renkli
        x.save();
        x.lineCap = 'round'; x.lineWidth = 4.5;
        for (let i = 0; i < hedef.length - 1; i++) {
          const a = hedef[i], b = hedef[i + 1];
          if (a.son || a.ci !== b.ci) continue;
          if (!(bitti || (a.kaplandi && b.kaplandi))) continue;
          x.strokeStyle = a.renk;
          x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
        }
        x.restore();
        // oyuncunun kalemi
        if (!bitti || basariT < 1) {
          x.save();
          x.globalAlpha = 0.55 * (1 - basariT);
          x.strokeStyle = '#3a2a6e'; x.lineWidth = 2.6; x.lineCap = 'round'; x.lineJoin = 'round';
          for (const s of mur) { if (s.length < 2) continue; x.beginPath(); s.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); }
          x.restore();
        }
        // fotoğraf çerçevesi
        x.strokeStyle = 'rgba(80, 60, 40, 0.25)'; x.lineWidth = 2;
        x.strokeRect(8, 8, GEN - 16, YUK - 16);
        // benzerlik göstergesi
        const kc = Math.max(1, Math.min(1.8, GEN * 0.92 / (x.canvas.clientWidth || GEN)));   // küçük ekranda yazı 12 pikselin altına inmesin
        x.save(); x.scale(kc, kc);
        const bx = 18, by = 18, bw = 190, bh = 12;
        x.fillStyle = 'rgba(35, 38, 43, 0.85)';
        Y.yuvarlakDik(x, bx - 8, by - 6, bw + 16, 44, 10); x.fill();
        x.fillStyle = 'rgba(255,255,255,0.18)';
        Y.yuvarlakDik(x, bx, by + 18, bw, bh, 6); x.fill();
        x.fillStyle = gosterilen >= AY.hedef ? '#06d6a0' : '#ffd166';
        Y.yuvarlakDik(x, bx, by + 18, Math.max(bh, bw * Math.min(1, gosterilen)), bh, 6); x.fill();
        x.fillStyle = '#fff';
        x.fillRect(bx + bw * AY.hedef - 1, by + 14, 2, bh + 8);
        x.font = '800 13px ' + O.AYARLAR.tema.yaziTipi;
        x.textBaseline = 'top';
        x.fillText(MT.benzerlik + ' %' + Math.round(gosterilen * 100), bx, by - 1);
        x.textAlign = 'right';
        x.fillStyle = 'rgba(255,255,255,0.75)';
        x.fillText(Y.doldur(MT.hedef, { hedef: Math.round(AY.hedef * 100) }), bx + bw, by - 1);
        x.textAlign = 'left'; x.restore();
        // başlamadan önce elle gösterim: fırça ipucu
        if (!basladi) {
          const z = performance.now() / 1000;
          const k = (z * 0.6) % 1;
          const px = 30 + k * 540, py = 318;
          x.fillStyle = 'rgba(35, 38, 43, 0.85)';
          x.beginPath(); x.arc(px, py, 6, 0, Math.PI * 2); x.fill();
        }
      }

      return {
        basla() { basladi = true; t0 = performance.now(); },
        ciz,
        sureDursun: () => bitti,
        sureBitti: () => benzerlik >= AY.hedef,
        // başarım için: çizginin isabeti ve çizilen nokta sayısı
        rapor: () => ({ isabet: murekkep ? isabetli / murekkep : 1, murekkep, sure: t0 ? ((t1 || performance.now()) - t0) / 1000 : 999 }),
        benzerlik: () => benzerlik,
        // galeri / test için: çizgilerin üstünden otomatik geç
        otomatikCiz(oran) {
          for (const h of hedef) if (Math.random() < oran) noktaEkle(h.x + Y.rast(-3, 3), h.y + Y.rast(-3, 3));
        },
      };
    },
  });
})();
