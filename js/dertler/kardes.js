/* Masaüstü Kaosu – Dert: Kardeşin bilgisayarda!
   Turuncu, etiketli ikinci bir imleç önemli dosyaları tutup çöpe sürükler. İmlece dokununca dosyayı bırakıp kaçar,
   biraz sonra daha hızlı döner. Yeterince kovalanınca pes eder. Hiç kovalanmazsa en çok enCokKayip dosya atar, sonra oyalanır. */
(function () {
  'use strict';
  const O = window.Oyun, Y = O.Y, DR = O.Dertler;
  const RENK = '#ee5a14', KOYU = '#c2410c';   // imlecin ve etiketin rengi (oyuncunun imleci beyaz)
  const TUTX = 0.34, TUTY = 0.24;             // imleç dosyanın sağ altından tutar (dosya görünsün; imleç boyunun katı)

  /* durumlar: gel (dosyaya gidiyor) → tasi (çöpe sürüklüyor) → at (attı, seviniyor) → gel…
     dokununca: kac (kaçıyor) → nefes (ekran dışında) → gel…   sonunda: pes ya da anne (çağrıldı) */

  const rahat = (K, ad) => (DR.rahat() && K[ad + 'Rahat'] !== undefined ? K[ad + 'Rahat'] : K[ad]);
  const boy = () => Y.sinirla(54 * O.Masaustu.olcek, 42, 62);                    // imlecin boyu (piksel)
  const azHareket = () => !!O.Efekt.azaltilmis();
  const kovulur = (v) => v.durum === 'gel' || v.durum === 'tasi' || v.durum === 'at';

  function copAgzi() {
    const M = O.Masaustu, cop = O.Cop && O.Cop.kutular && O.Cop.kutular.length ? O.Cop.hedefSec(O.Dertler.aktif ? O.Dertler.aktif.veri.x : 0, M.H) : null;
    return cop ? O.Cop.agiz(cop) : { x: M.W / 2, y: M.H };
  }

  /* Aynı söz üst üste gelmesin: listeyi sırayla dolaş */
  function soyle(d, liste, sure) {
    const v = d.veri, sozler = d.metin[liste];
    if (v.sira[liste] === undefined) v.sira[liste] = Y.rastTam(0, sozler.length - 1);
    v.soz = { yazi: sozler[v.sira[liste]++ % sozler.length], t: 0, sure: sure || d.ayar.sozSure };
  }

  /* ---------- Dosya seçme, tutma, bırakma ---------- */
  function tutulur(s) {
    const M = O.Masaustu;
    return s.tur === 'onemli' && !s.secili && s !== (M.bekleyen && M.bekleyen.s) && s !== (M.basili && M.basili.s) && M.simgeler.indexOf(s) >= 0;
  }
  function dosyaSec(d) {
    const M = O.Masaustu, v = d.veri, ag = copAgzi();
    let iyi = null, enIyi = -Infinity;
    for (const s of M.simgeler) {
      if (!tutulur(s) || s.gelisGecikme > 0) continue;
      const p = Math.hypot(s.x - ag.x, s.y - ag.y) - (s === v.sonDosya ? M.W : 0) + Y.rast(0, 60);   // çöpe uzak olanı seç: yetişmeye vakit kalsın
      if (p > enIyi) { enIyi = p; iyi = s; }
    }
    if (iyi && (iyi !== v.sonDosya || v.getirilen >= d.ayar.enCokGetir)) return iyi;
    if (v.getirilen >= d.ayar.enCokGetir) return iyi;
    // başka önemli dosya yok: çöpten uzak bir yere bir tane gelsin
    v.getirilen++;
    const sn = M.sinirlar();
    let yer = null, enUzak = -1;
    for (let i = 0; i < 6; i++) {
      const x = Y.rast(sn.minX, sn.maxX), y = Y.rast(Math.min(sn.maxY, sn.minY + 110), Y.lerp(sn.minY, sn.maxY, 0.65));
      const u = Math.hypot(x - ag.x, y - ag.y);
      if (u > enUzak) { enUzak = u; yer = { x, y }; }
    }
    const s = M.kenardanEkle('yagmur', { tur: 'onemli', hx: yer.x, hy: yer.y, sure: 0.9 });
    s.yeniOnemli = 3;
    return s;
  }
  function birak(d, itme) {
    const v = d.veri, s = v.dosya, M = O.Masaustu;
    v.dosya = null;
    if (!s) return;
    if (v.tuttu) s.sabit = false;
    if (v.tuttu && itme && M.simgeler.indexOf(s) >= 0) {
      const ag = copAgzi(), u = Math.hypot(s.x - ag.x, s.y - ag.y) || 1;   // çöpten uzağa seksin
      s.vx = (s.x - ag.x) / u * itme; s.vy = (s.y - ag.y) / u * itme;
      s.ol.h += 5; s.ezY.h -= 2.5;
    }
    v.tuttu = false;
  }
  function tut(d) {
    const v = d.veri, s = v.dosya, E = O.Efekt;
    if (s.dizili) O.Masaustu.kopar(s);
    s.sabit = true; s.vx = s.vy = 0; s.ol.h += 5; s.ezY.h += 3; s.yeniOnemli = 0;
    const L = O.Masaustu.simgeler, i = L.indexOf(s);   // tutulan dosya en üstte çizilsin
    if (i >= 0) { L.splice(i, 1); L.push(s); }
    v.tuttu = true; v.sonDosya = s;
    v.durum = 'tasi'; v.t = 0;
    v.kalan = v.toplam = rahat(d.ayar, 'tasiSure') * Math.pow(d.ayar.hizlanma, v.kovalanan);
    soyle(d, v.kayip >= rahat(d.ayar, 'enCokKayip') ? 'oyun' : 'tutma', d.ayar.sozSure);
    E.halka(s.x, s.y, { r1: 70 * O.Masaustu.olcek, sure: 0.35, renk: RENK, kalinlik: 4 });
    if (O.Ses) O.Ses.kardesTuttu(E.pan(s.x));
  }
  function at(d) {
    const v = d.veri, s = v.dosya, M = O.Masaustu;
    birak(d);
    v.kayip++;
    v.durum = 'at'; v.t = 0; v.kalan = d.ayar.sevinme;
    soyle(d, 'atti');
    if (O.Cop) { M.kopus([s]); M.firlat([s]); }
  }

  /* ---------- Hareket ---------- */
  /* Kalan sürede hedefe varacak kadar ilerle (hedef ve ekran boyu değişse de şaşmaz) */
  function yuru(v, hx, hy, sd) {
    const k = v.kalan > sd ? sd / v.kalan : 1;
    v.x += (hx - v.x) * k; v.y += (hy - v.y) * k;
    v.kalan = Math.max(0, v.kalan - sd);
  }
  function kenardanGir(d, x, y) {
    const M = O.Masaustu, v = d.veri, b = boy();
    // dosyaya yakın olmayan yan kenardan girsin ki geldiği görülsün
    v.x = x > M.W / 2 ? -b : M.W + b;
    v.y = Y.sinirla(y + Y.rast(-0.25, 0.25) * M.H, M.H * 0.35, M.H * 0.75);
  }
  function geliyor(d) {
    const v = d.veri, K = d.ayar;
    v.dosya = dosyaSec(d);
    if (!v.dosya) { v.durum = 'nefes'; v.t = 0; v.kalan = 0.5; return; }
    if (v.durum !== 'at') {
      const s = v.dosya;
      kenardanGir(d, s.yol ? s.yol.x1 : s.x, s.yol ? s.yol.y1 : s.y);
      soyle(d, v.kovalanan ? 'donus' : 'giris');
      if (O.Ses) O.Ses.kardesGeldi(O.Efekt.pan(v.x), v.kovalanan);
    }
    v.durum = 'gel'; v.t = 0;
    v.kalan = rahat(K, 'gelSure') * Math.pow(K.hizlanma, v.kovalanan);
  }
  function kacir(d, liste, sonrasi) {
    const v = d.veri, M = O.Masaustu, b = boy();
    v.x = v.gx; v.y = v.gy;
    birak(d, d.ayar.birakmaHizi);
    v.durum = sonrasi || 'kac'; v.t = 0; v.kalan = d.ayar.kacSure;
    v.hx = v.x < M.W / 2 ? -b * 3 : M.W + b * 3;
    v.hy = Y.sinirla(v.y - 60 * M.olcek, 40, M.H - 40);
    soyle(d, liste, d.ayar.sozSure);
  }

  /* Çocuk eli: düz gitmez, sallanır (hareketi azaltma açıksa neredeyse düz) */
  function salla(d) {
    const v = d.veri, M = O.Masaustu, son = v.durum === 'gel' || v.durum === 'tasi' ? Math.min(1, v.kalan / 0.6) * Math.min(1, v.t / 0.4) : 0;
    const g = d.ayar.sallanma * M.olcek * son * (azHareket() ? 0.2 : 1) * (v.durum === 'tasi' ? 1 : 0.6);
    v.gx = v.x + (Math.sin(v.saat * 3.1) + 0.5 * Math.sin(v.saat * 5.3 + 1)) * g;
    v.gy = v.y + (Math.cos(v.saat * 2.6) + 0.4 * Math.sin(v.saat * 6.1)) * g * 0.8;
  }
  function dosyayiTasi(d) {
    const v = d.veri, M = O.Masaustu, s = v.dosya, sn = M.sinirlar(), b = boy();
    s.x = Y.sinirla(v.gx - b * TUTX, sn.minX, Math.max(sn.minX, sn.maxX));
    s.y = Y.sinirla(v.gy - b * TUTY, sn.minY, Math.max(sn.minY, sn.maxY));
  }

  const adim = {
    gel(d, sd) {
      const v = d.veri, s = v.dosya;
      if (!s || !tutulur(s)) {   // oyuncu bu dosyayı seçti ya da attı: başkasına yönel
        v.dosya = dosyaSec(d); v.kalan = Math.max(v.kalan, 0.6);
        if (!v.dosya) kacir(d, 'kapildi');
        return;
      }
      const b = boy();
      yuru(v, (s.yol ? s.yol.x1 : s.x) + b * TUTX, (s.yol ? s.yol.y1 : s.y) + b * TUTY, sd);
      if (v.kalan <= 0 && !s.yol && s.icerde) tut(d);
    },
    tasi(d, sd) {
      const v = d.veri, M = O.Masaustu, sn = M.sinirlar();
      if (M.simgeler.indexOf(v.dosya) < 0) { birak(d); v.durum = 'at'; v.t = 0; v.kalan = d.ayar.sevinme; soyle(d, 'kapildi'); return; }   // oyuncu elinden aldı
      if (v.kayip >= rahat(d.ayar, 'enCokKayip')) {   // yeterince attı: artık dosyayla araba sürüyor
        v.kalan = 0.7;
        const r = Math.min(M.W, M.H) * 0.24;
        yuru(v, M.W / 2 + Math.cos(v.saat * 1.5) * r, M.H * 0.48 + Math.sin(v.saat * 1.5) * r * 0.7, sd);
        v.kalan = 0.7;
        return;
      }
      const ag = copAgzi(), yan = v.x < ag.x ? -1 : 1;
      yuru(v, Y.sinirla(ag.x + yan * 70 * M.olcek, sn.minX, sn.maxX), Math.min(sn.maxY, ag.y - 60 * M.olcek), sd);
      if (v.kalan <= 0) { salla(d); dosyayiTasi(d); at(d); }
    },
    at(d, sd) { const v = d.veri; v.kalan -= sd; if (v.kalan <= 0) geliyor(d); },
    kac(d, sd) {
      const v = d.veri;
      yuru(v, v.hx, v.hy, sd);
      if (v.kalan <= 0) { v.durum = 'nefes'; v.t = 0; v.kalan = rahat(d.ayar, 'nefes'); }
    },
    nefes(d, sd) { const v = d.veri; v.kalan -= sd; if (v.kalan <= 0) geliyor(d); },
    pes(d, sd) {   // durur, söyler, sonra yürüyüp gider
      const v = d.veri;
      if (v.t > d.ayar.pesDurma) yuru(v, v.hx, v.hy, sd);
      if (v.kalan <= 0) DR.bitir('basari');
    },
    anne(d, sd) { const v = d.veri; if (v.t > 0.35) yuru(v, v.hx, v.hy, sd); },
  };

  DR.ekle('kardes', {
    basla(d) {
      d.sure = rahat(d.ayar, 'sure');
      Object.assign(d.veri, {
        durum: 'nefes', t: 0, kalan: d.ayar.ilkBekleme, saat: Y.rast(0, 6), x: -200, y: 200, gx: -200, gy: 200, hx: 0, hy: 0,
        dosya: null, tuttu: false, sonDosya: null, getirilen: 0, kovalanan: 0, kayip: 0, hedef: rahat(d.ayar, 'hedef'), soz: null, sira: {}, iskaT: 0,
      });
    },
    guncelle(d, sd) {
      const v = d.veri;
      v.t += sd; v.saat += sd; v.iskaT -= sd;
      if (v.soz && (v.soz.t += sd) > v.soz.sure) v.soz = null;
      if (kovulur(v) && d.sure - d.t < d.ayar.anneOnce) { kacir(d, 'anne', 'anne'); v.kalan = d.ayar.anneOnce - 0.45; }
      adim[v.durum](d, sd);
      if (DR.aktif !== d) return;
      salla(d);
      if (v.durum === 'tasi' && v.tuttu) dosyayiTasi(d);
    },
    dokun(d, x, y) {
      const v = d.veri, M = O.Masaustu, E = O.Efekt, K = d.ayar, b = boy();
      if (!kovulur(v) || v.gx < -b || v.gx > M.W + b) return false;
      const r = (M.dokunma ? K.yaricapDokunma : K.yaricap) * (DR.rahat() ? 1.25 : 1) * Math.max(1, M.olcek);
      const u = Math.min(Math.hypot(x - v.gx - b * 0.3, y - v.gy - b * 0.4), v.tuttu ? Math.hypot(x - v.dosya.x, y - v.dosya.y) : Infinity);
      if (u > r) {
        if (u < r * 2 && v.iskaT <= 0) { v.iskaT = 2; soyle(d, 'iska', 1); if (O.Ses) O.Ses.kardesIska(E.pan(v.gx)); }   // kıl payı kaçtı
        return false;
      }
      v.kovalanan++;
      const son = v.kovalanan >= v.hedef, cx = v.gx + b * 0.3, cy = v.gy + b * 0.4;
      kacir(d, son ? 'pes' : 'kacis', son ? 'pes' : 'kac');
      if (son) { v.kalan = K.pesYurume; v.soz.sure = K.pesDurma + K.pesYurume; }
      E.halka(cx, cy, { r1: 95 * M.olcek, sure: 0.4, renk: RENK, kalinlik: 6 });
      E.patlat(cx, cy, 14, { tip: E.TIP.YILDIZ, hizMin: 90, hizMax: 260, omurMin: 0.35, omurMax: 0.7, boyutMin: 4, boyutMax: 8, renkler: ['#ffc83d', '#ffffff', RENK], yercekim: 260 });
      E.patlat(cx, cy, 8, { tip: E.TIP.TOZ, hizMin: 30, hizMax: 110, omurMin: 0.3, omurMax: 0.5, boyutMin: 4, boyutMax: 8, renkler: ['#ffffff', '#ffe3d3'], yercekim: 0 });
      E.yazi(v.kovalanan + '/' + v.hedef, Y.sinirla(cx, 40, M.W - 40), Y.sinirla(cy + 70 * M.olcek, 120, M.H - 40), { boyut: 34, renk: '#ffffff', sure: 0.9, vy: 30 });
      M.ruzgar(cx, cy, 150 * M.olcek, 0.7, v.sonDosya ? [v.sonDosya] : []);
      E.sars(0.14); E.titre([25]);
      if (O.Ses) (son ? O.Ses.kardesPes : O.Ses.kardesKacti)(E.pan(cx), v.kovalanan);
      return true;
    },
    cizAlt(d, c) { if (d.veri.durum === 'tasi' && d.veri.tuttu && d.veri.kayip < rahat(d.ayar, 'enCokKayip')) yolCiz(d, c); },
    cizUst(d, c, W, H) {
      const v = d.veri;
      if (v.durum === 'nefes') return;
      if (kovulur(v)) halkaCiz(d, c);
      imlecCiz(d, c, W);
      if (v.soz) balonCiz(d, c, W, H);
    },
    sureBitti: (d) => (d.veri.kovalanan >= d.veri.hedef ? 'basari' : 'sure'),
    serit: (d) => Y.doldur(d.metin.gorev, { n: d.veri.kovalanan, hedef: d.veri.hedef }),
    temizle(d) { birak(d, 0); d.veri.soz = null; },
  });

  /* ---------- Çizim ---------- */
  const yaziTipi = (kalin, p) => kalin + ' ' + p + 'px ' + O.AYARLAR.tema.yaziTipi;
  const punto = (n) => (document.body.classList.contains('buyuk-yazi') ? Math.round(n * 1.3) : n);

  /* Nereye gidiyor? Dosyadan çöpe kesik çizgi */
  function yolCiz(d, c) {
    const v = d.veri, M = O.Masaustu, ag = copAgzi(), s = v.dosya;
    if (!s) return;
    c.save();
    c.lineCap = 'round';
    c.setLineDash([2, 13]);
    c.lineDashOffset = azHareket() ? 0 : -v.saat * 30;
    c.beginPath(); c.moveTo(s.x, s.y);
    c.quadraticCurveTo((s.x + ag.x) / 2, Math.min(s.y, ag.y) - 40 * M.olcek, ag.x, ag.y);
    c.lineWidth = 8; c.strokeStyle = 'rgba(20, 24, 32, 0.35)'; c.stroke();
    c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.stroke();
    c.restore();
  }
  /* "Buraya dokun" halkası */
  function halkaCiz(d, c) {
    const v = d.veri, b = boy(), k = azHareket() ? 0.5 : (v.saat * 1.3) % 1;
    c.save();
    c.beginPath(); c.arc(v.gx + b * 0.3, v.gy + b * 0.4, b * (0.75 + 0.45 * k), 0, Math.PI * 2);
    c.globalAlpha = azHareket() ? 0.9 : 1 - k;
    c.lineWidth = 6; c.strokeStyle = 'rgba(20, 24, 32, 0.3)'; c.stroke();
    c.lineWidth = 3.5; c.strokeStyle = '#ffffff'; c.stroke();
    c.restore();
  }
  function imlecCiz(d, c, W) {
    const v = d.veri, b = boy(), kosuyor = (v.durum === 'kac' || v.durum === 'anne' || (v.durum === 'pes' && v.t > d.ayar.pesDurma)), yon = v.hx < v.x ? -1 : 1;
    const ziplama = azHareket() ? 0 : kosuyor ? -Math.abs(Math.sin(v.t * 15)) * b * 0.4 : v.durum === 'at' ? -Math.abs(Math.sin(v.t * 9)) * b * 0.35 : 0;
    const titreme = v.durum === 'pes' && !kosuyor && !azHareket() ? Math.sin(v.t * 40) * 3 * Math.max(0, 1 - v.t * 2) : 0;
    c.save();
    c.translate(v.gx + titreme, v.gy + ziplama);
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (kosuyor && !azHareket()) {   // koşarken arkada hız çizgileri
      c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.globalAlpha = 0.85;
      for (let i = 0; i < 3; i++) { const x = -yon * b * (0.55 + 0.12 * i) + b * 0.3, y = b * (0.12 + i * 0.3); c.beginPath(); c.moveTo(x, y); c.lineTo(x - yon * b * (0.7 - 0.12 * i), y); c.stroke(); }
      c.globalAlpha = 1;
    }
    c.save();
    c.rotate(kosuyor ? yon * 0.3 : azHareket() ? 0 : Math.sin(v.saat * 5) * 0.1);
    if (v.durum === 'tasi') c.scale(0.94, 0.94);
    // tombul ok
    c.beginPath(); c.moveTo(0, 0); c.lineTo(b * 0.27, b * 0.92); c.lineTo(b * 0.44, b * 0.55); c.lineTo(b * 0.82, b * 0.4); c.closePath();
    c.save(); c.translate(2, 4); c.lineWidth = b * 0.2; c.strokeStyle = c.fillStyle = 'rgba(0, 0, 0, 0.28)'; c.stroke(); c.fill(); c.restore();
    c.lineWidth = b * 0.22; c.strokeStyle = '#ffffff'; c.stroke();
    c.lineWidth = b * 0.08; c.strokeStyle = RENK; c.stroke();
    c.fillStyle = RENK; c.fill();
    c.restore();
    if (v.durum === 'pes') bayrak(c, b, v);
    // ad etiketi
    const p = punto(14);
    c.font = yaziTipi('600', p);
    const g = c.measureText(d.metin.etiket).width + 18, h = p + 11;
    let ex = b * 0.62; if (v.gx + ex + g > W - 4 && v.gx < W) ex = Math.max(W - 4 - g - v.gx, -g - 4);
    const ey = b * 0.86;
    Y.yuvarlakDik(c, ex, ey, g, h, 6);
    c.fillStyle = KOYU; c.fill(); c.lineWidth = 2; c.strokeStyle = '#ffffff'; c.stroke();
    c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(d.metin.etiket, ex + 9, ey + h / 2 + 0.5);
    c.restore();
  }
  /* Pes ederken küçük beyaz bayrak */
  function bayrak(c, b, v) {
    const k = azHareket() ? 0 : Math.sin(v.t * 9) * 0.22;
    c.save(); c.translate(-b * 0.12, b * 0.5); c.rotate(-0.35 + k);
    c.lineWidth = 6; c.strokeStyle = '#4a3527'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -b * 1.05); c.stroke();
    c.lineWidth = 3; c.strokeStyle = '#c99b6b'; c.stroke();
    c.beginPath(); c.moveTo(0, -b * 1.02); c.quadraticCurveTo(-b * 0.35, -b * 1.16, -b * 0.7, -b * 0.98); c.lineTo(-b * 0.7, -b * 0.55); c.quadraticCurveTo(-b * 0.35, -b * 0.72, 0, -b * 0.58); c.closePath();
    c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#5c6470'; c.stroke();
    c.restore();
  }
  /* Konuşma balonu: ekranın içinde ve üst şeridin altında kalır */
  function balonCiz(d, c, W, H) {
    const v = d.veri, b = boy(), S = v.soz, p = punto(17), koyu = document.documentElement.classList.contains('karanlik');
    c.save();
    c.font = yaziTipi('600', p);
    const enCok = Math.min(W - 24, punto(230)) - 28;
    if (S.en !== enCok || S.p !== p) {   // satırlara böl (bir kez)
      S.en = enCok; S.p = p; S.satir = [''];
      S.yazi.split(' ').forEach((k) => { const i = S.satir.length - 1, dene = S.satir[i] ? S.satir[i] + ' ' + k : k; if (S.satir[i] && c.measureText(dene).width > enCok) S.satir.push(k); else S.satir[i] = dene; });
      S.g = Math.max(...S.satir.map((x) => c.measureText(x).width)) + 28;
    }
    const sy = Math.round(p * 1.3), g = S.g, h = S.satir.length * sy + 16, ust = 88;
    const ux = Y.sinirla(v.gx + b * 0.3, 22, W - 22);
    let y = v.gy - b * 0.75 - h, alt = false;
    if (y < ust) { y = Math.max(ust, v.gy + b * 1.65); alt = true; }
    y = Math.min(y, H - h - 6);
    const x = Y.sinirla(ux - g * 0.35, 8, Math.max(8, W - g - 8));
    const buyu = azHareket() ? 1 : Y.sinirla(S.t / 0.12, 0.3, 1);
    const ty = alt ? y : y + h, t = Y.sinirla(ux, x + 18, x + g - 18);
    c.translate(t, ty); c.scale(buyu, buyu); c.translate(-t, -ty);
    c.globalAlpha = Y.sinirla((S.sure - S.t) / 0.2, 0, 1);
    const zemin = koyu ? '#2b2b2b' : '#ffffff';
    const yol = () => { Y.yuvarlakDik(c, x, y, g, h, 8); };
    c.save(); c.shadowColor = 'rgba(0, 0, 0, 0.35)'; c.shadowBlur = 10; c.shadowOffsetY = 3; yol(); c.fillStyle = zemin; c.fill(); c.restore();
    yol(); c.lineWidth = 1.5; c.strokeStyle = koyu ? '#6a6a6a' : '#8b919b'; c.stroke();
    const yn = alt ? -1 : 1;
    c.beginPath(); c.moveTo(t - 9, ty - yn); c.lineTo(t, ty + yn * 11); c.lineTo(t + 9, ty - yn);
    c.fillStyle = zemin; c.fill(); c.stroke();
    c.fillStyle = koyu ? '#f3f3f3' : '#1b1b1b'; c.textAlign = 'center'; c.textBaseline = 'middle';
    S.satir.forEach((s, i) => c.fillText(s, x + g / 2, y + 8 + sy * (i + 0.5) + 0.5));
    c.restore();
  }
})();
