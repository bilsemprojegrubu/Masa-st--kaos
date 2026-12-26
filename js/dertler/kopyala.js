/* Masaüstü Kaosu – Dert: Kopyala-yapıştır.
   Ctrl+V takılır: aynı dosyadan üst üste yığınlar gelir. Yığınlar kıpırdamaz, tek kutuyla toplanır (büyük kombo). */
(function () {
  'use strict';
  const O = window.Oyun, Y = O.Y, DR = O.Dertler;

  /* "tatil fotoğrafı.jpg" → "tatil fotoğrafı - Kopya (3).jpg" */
  function kopyaAdi(ad, n) {
    const i = ad.lastIndexOf('.'), ek = Y.doldur(O.METIN.dert.kopyala.ek, { n });
    return i > 0 ? ad.slice(0, i) + ek + ad.slice(i) : ad + ek;
  }

  /* Boş yerlerden birine üst üste kayan bir yığın bırak */
  function yigin(d) {
    const M = O.Masaustu, K = d.ayar, v = d.veri, sn = M.sinirlar();
    const n = Math.min(K.yigin, K.toplam - v.gelen);
    const kay = K.kayma * M.olcek, en = kay * (n - 1);
    // birkaç aday yerden en tenhasını seç; çöp kutusunun önüne koyma
    let iyi = null, enAz = Infinity;
    const cop = O.Cop && O.Cop.kutular[0], ag = cop ? O.Cop.agiz(cop) : null;
    for (let i = 0; i < 8; i++) {
      const x = Y.rast(sn.minX, Math.max(sn.minX + 1, sn.maxX - en)), y = Y.rast(sn.minY + 70, Math.max(sn.minY + 71, sn.maxY - en));
      let puan = 0;
      M.simgeler.forEach((s) => { const u = Math.hypot(s.x - x - en / 2, s.y - y - en / 2); if (u < 130 * M.olcek) puan += s.sabit ? 3 : 1; });
      if (ag && Math.hypot(ag.x - x - en / 2, ag.y - y - en / 2) < 170 * M.olcek) puan += 40;
      if (puan < enAz) { enAz = puan; iyi = { x, y }; }
    }
    for (let i = 0; i < n; i++) {
      const s = M.kenardanEkle('yagmur', { tur: 'normal', hx: iyi.x + kay * i, hy: iyi.y + kay * i, sure: 0.5 + i * 0.05 });
      v.gelen++;
      s.ad = kopyaAdi(v.dosya, v.gelen); s.tip = O.Simgeler.tipBul(v.dosya); s.sp = null;
      s.sabit = true; s.kopya = true;
    }
    if (O.Ses) O.Ses.yapistir(O.Efekt.pan(iyi.x));
  }

  DR.ekle('kopyala', {
    gelis: 0,   // yağmur sürerken başka simge gelmez: masaüstünü kopyalar dolduruyor
    basla(d) {
      const K = d.ayar;
      Object.assign(d.veri, { dosya: Y.sec(d.metin.dosyalar), gelen: 0, atilan: 0, bekle: 0.6, hedef: DR.rahat() ? K.hedefRahat : K.hedef });
    },
    guncelle(d, sd) {
      const v = d.veri, K = d.ayar, M = O.Masaustu;
      if (v.atilan >= v.hedef) { DR.bitir('basari'); return; }
      v.bekle -= sd;
      // ekran dönünce ya da küçülünce yığınlar dışarıda kalmasın
      const b = M.sinirlar();
      for (const s of M.simgeler) if (s.kopya && s.sabit && !s.yol) { s.x = Y.sinirla(s.x, b.minX, b.maxX); s.y = Y.sinirla(s.y, b.minY, b.maxY); }
      if (v.bekle <= 0 && v.gelen < K.toplam) {
        v.bekle = K.aralik;
        if (M.simgeler.length < O.AYARLAR.kaos.dolulukSiniri * K.dolulukTavani) yigin(d);
      }
    },
    olay(d, ad, s) { if (ad === 'simgeIndi' && s && s.kopya) d.veri.atilan++; },
    serit: (d) => Y.doldur(d.metin.gorev, { n: Math.min(d.veri.atilan, d.veri.hedef), hedef: d.veri.hedef }),
    temizle() { O.Masaustu.simgeler.forEach((s) => { if (s.sabit) s.sabit = false; }); },
  });
})();
