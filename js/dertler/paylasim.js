/* Masaüstü Kaosu – Dert: Ekranın paylaşılıyor.
   Görüntülü derste ekranın açık kalmış. Öğretmen notlarına bakarken sırada neye bakacağını söylüyor:
   o türdeki dosyalar (işaretli olanlar) o başını kaldırmadan atılmalı. Üç tur; başka dosya atmak ceza değildir, yalnızca sayılmaz. */
(function () {
  'use strict';
  const O = window.Oyun, Y = O.Y, DR = O.Dertler;

  /* ---------- Hangi dosya sayılır? ---------- */
  const COP = { cop: 1, normal: 1, bolunen: 1, kacan: 1 };              // önemli dosya, virüs ve güçlü simgeler hiç karışmaz
  const turu = (d) => d.veri.turlar[d.veri.tur];
  const araniyor = (d, s) => !!(s && turu(d) && s.tip === turu(d) && COP[s.tur]);
  const kolay = (d, s) => araniyor(d, s) && s.tur !== 'kacan';          // kaçan çöp de işaretlenir ve sayılır ama "yeterince dosya var mı" hesabına girmez

  /* ---------- Pencerenin yeri: çöp kutusundan ve şeritten uzak köşe ---------- */
  function yerlestir(d) {
    const v = d.veri, M = O.Masaustu, K = d.ayar;
    const dar = M.W < K.darEn || M.H < K.darBoy;
    const kutular = (O.Cop && O.Cop.kutular) || [];
    const dolu = {}; let copEn = 0;
    kutular.forEach((b) => { dolu[(b.x > M.W / 2 ? 'sag' : 'sol') + (b.y - b.h / 2 > M.H / 2 ? 'Alt' : 'Ust')] = 1; copEn = Math.max(copEn, b.w * 1.15 + K.kenar * 2); });
    const kose = (dar ? ['solAlt', 'sagAlt', 'solUst', 'sagUst'] : ['sagUst', 'solUst', 'solAlt', 'sagAlt']).find((k) => !dolu[k]) || 'solUst';
    const yazi = kose + (dar ? ' dar' : '') + M.W + 'x' + M.H;
    if (yazi === v.yer) return;
    v.yer = yazi; v.dar = dar; v.kose = kose;
    v.el.className = 'dert-pay ' + kose + (dar ? ' dar' : '');
    v.el.style.width = dar ? Math.round(Math.min(K.darGenislik, M.W - Math.max(copEn, 24))) + 'px' : '';
    const g = v.yuz.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    v.yuzEn = v.yuz.clientWidth || g.width || 80; v.yuzBoy = v.yuz.clientHeight || g.height || 64;
    v.yuz.width = Math.round(v.yuzEn * dpr); v.yuz.height = Math.round(v.yuzBoy * dpr); v.dpr = dpr;
    turResmi(d);
    alanOlc(v);
  }
  function alanOlc(v) {   // sahnedeki yeri (açılış canlandırması bittikten sonra da doğru olsun diye offset ile)
    const e = v.el; v.alan = { x0: e.offsetLeft, y0: e.offsetTop, x1: e.offsetLeft + e.offsetWidth, y1: e.offsetTop + e.offsetHeight };
  }

  /* ---------- Pencerenin içi ---------- */
  function yap(etiket, sinif, ust, yazi) {
    const e = document.createElement(etiket); e.className = sinif;
    if (yazi !== undefined) e.textContent = yazi;
    if (ust) ust.appendChild(e);
    return e;
  }
  function pencereKur(d) {
    const v = d.veri, kat = DR.katman();
    yap('div', 'dert-pay-cerceve', kat);
    const el = v.el = yap('div', 'dert-pay', kat);
    const bar = yap('div', 'dert-pay-bar', el);
    yap('i', 'dert-pay-nokta', bar); yap('span', '', bar, d.metin.bar);
    const g = yap('div', 'dert-pay-govde', el);
    const kare = yap('div', 'dert-pay-kare', g);
    v.yuz = yap('canvas', 'dert-pay-yuz', kare);
    yap('span', 'dert-pay-ad', kare, d.metin.kisi);
    const alt = yap('div', 'dert-pay-alt', g);
    v.resim = yap('canvas', 'dert-pay-resim', alt);
    const y = yap('div', 'dert-pay-yazi', alt);
    v.soz = yap('small', 'dert-pay-soz', y);
    v.istek = yap('b', 'dert-pay-istek', y);
    v.say = yap('div', 'dert-pay-say', y);
  }
  function turResmi(d) {   // istenen türün simgesi: yazıyı okumadan da anlaşılsın
    const v = d.veri, tip = turu(d) || v.turlar[v.turlar.length - 1], b = v.resim.clientWidth || 40, c = v.resim.getContext('2d');
    v.resim.width = v.resim.height = Math.round(b * v.dpr);
    c.scale(v.dpr, v.dpr);
    O.Simgeler.ikonCiz(c, tip, b);
  }
  function sayacYaz(d) {
    const v = d.veri;
    v.say.textContent = '';
    for (let i = 0; i < v.hedef; i++) yap('i', i < v.atilan ? 'tamam' : '', v.say);
  }
  function hopla(d, el) {
    if (O.Efekt.azaltilmis() || !el || !el.animate) return;
    el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 240, easing: 'ease-out' });
  }

  /* ---------- Turlar ---------- */
  function turBasla(d) {
    const v = d.veri, tip = turu(d);
    v.ara = 0; v.atilan = 0; v.denetle = 0; v.konus = 1.1;
    v.soz.textContent = d.metin.soz[tip];
    v.istek.textContent = d.metin.istek[tip];
    v.el.classList.remove('oldu');
    turResmi(d); sayacYaz(d); hopla(d, v.resim);
    demet(d, d.ayar.demet);
    if (O.Ses) O.Ses.payIstek(O.Efekt.pan((v.alan.x0 + v.alan.x1) / 2));
  }
  function turBitti(d) {
    const v = d.veri, E = O.Efekt;
    v.tur++; v.onay = 1;
    O.Masaustu.simgeler.forEach(birak);
    const son = v.tur >= v.turlar.length;
    v.ara = son ? d.ayar.sonAra : d.ayar.ara;
    v.soz.textContent = d.metin.temizSoz;
    v.istek.textContent = d.metin.temiz[(v.tur - 1) % d.metin.temiz.length];
    v.el.classList.add('oldu');
    const x = (v.alan.x0 + v.alan.x1) / 2, y = v.kose.indexOf('Alt') > 0 ? v.alan.y0 : v.alan.y1;
    E.patlat(x, y, 16, { tip: E.TIP.YILDIZ, hizMin: 60, hizMax: 220 });
    E.titre(25);
    if (O.Ses) O.Ses.payOnay(v.tur);
  }

  /* İstenen türden yan yana birkaç dosya gelsin: hem dosya eksik kalmaz hem de bir kutuya birkaçı sığar */
  function demet(d, n) {
    const M = O.Masaustu, v = d.veri, tip = turu(d), sn = M.sinirlar(), a = v.alan, ara = d.ayar.demetAra * M.olcek;
    const cop = O.Cop && O.Cop.kutular[0], ag = cop ? O.Cop.agiz(cop) : null, pay = 60 * M.olcek;
    if (M.simgeler.length > O.AYARLAR.kaos.dolulukSiniri * d.ayar.dolulukTavani) { donustur(d, n); return; }
    let iyi = null, enAz = Infinity;
    for (let i = 0; i < 12; i++) {
      const x = Y.rast(sn.minX + ara, Math.max(sn.minX + ara + 1, sn.maxX - ara)), y = Y.rast(sn.minY + 90, Math.max(sn.minY + 91, sn.maxY - ara));
      let puan = 0;
      M.simgeler.forEach((s) => { if (Math.hypot(s.x - x, s.y - y) < 120 * M.olcek) puan += araniyor(d, s) ? 3 : s.tur === 'onemli' ? 6 : 1; });
      if (x > a.x0 - pay && x < a.x1 + pay && y > a.y0 - pay && y < a.y1 + pay) puan += 40;
      if (ag && Math.hypot(ag.x - x, ag.y - y) < 150 * M.olcek) puan += 40;
      if (puan < enAz) { enAz = puan; iyi = { x, y }; }
    }
    for (let i = 0; i < n; i++) {
      const aci = (i / n) * Math.PI * 2 - Math.PI / 2, r = n > 1 ? ara * 0.6 : 0;
      const s = M.kenardanEkle('yagmur', { ad: adSec(d, tip), hx: iyi.x + Math.cos(aci) * r, hy: iyi.y + Math.sin(aci) * r, sure: 0.7 + i * 0.08 });
      s.sabit = s.payDemet = true;                                     // grup dağılmasın: tur bitene kadar yerinde bekler
    }
  }
  function birak(s) { if (s.payDemet) { s.sabit = false; delete s.payDemet; } }
  /* Çöpe uçan dosya geri sekerse havada asılı kalmasın */
  function ucanlariBirak() { O.Masaustu.ucanlar.forEach((f) => birak(f.s)); }
  function adSec(d, tip) {
    const v = d.veri, l = d.metin.dosyalar[tip];
    v.ad = (v.ad || 0) + 1;
    return l[(v.ad + v.kay) % l.length];
  }
  /* Masaüstü çok doluysa yenisi gelmez, duran çöplerden birkaçı o türe döner */
  function donustur(d, n) {
    const tip = turu(d), E = O.Efekt;
    O.Masaustu.simgeler.filter((s) => (s.tur === 'cop' || s.tur === 'normal') && s.tip !== tip && s.icerde && !s.secili && !s.yol && !(s.gelisGecikme > 0) && !s.sabit).slice(0, n).forEach((s) => {
      s.ad = adSec(d, tip); s.tip = tip; s.sp = null; s.ol.h += 5;
      E.patlat(s.x, s.y, 5, { tip: E.TIP.TOZ, hizMin: 20, hizMax: 80 });
    });
  }

  /* ---------- Simgeler: işaretliler ağırlaşır, pencerenin arkasında kalan dışarı süzülür ---------- */
  function simgeler(d, sd) {
    const M = O.Masaustu, a = d.veri.alan, v = d.veri, pay = 22 * M.olcek, enCok = M.hedefHiz * d.ayar.yavas;
    const sol = v.kose.indexOf('sol') === 0, alt = v.kose.indexOf('Alt') > 0, itme = d.ayar.itme * M.olcek;
    ucanlariBirak();
    if (v.enM !== M.W || v.boyM !== M.H) { if (v.enM) M.simgeler.forEach(birak); v.enM = M.W; v.boyM = M.H; }   // ekran değişti: duranlar motorun sınırlarına uysun
    // üstteki görev şeridinin altında kalan dosya görünmüyor: aşağı süzülsün
    v.seritT = (v.seritT || 0) - sd;
    if (v.seritT <= 0) { const el = document.getElementById('dertSerit'), gorunur = el && !el.hidden; v.seritT = 0.5; v.seritEn = gorunur ? el.offsetWidth / 2 : 0; v.seritAlt = gorunur ? el.offsetTop + el.offsetHeight : -Infinity; }
    for (const s of M.simgeler) {
      if (s.yol || (s.sabit && !s.payDemet) || s.secili || s.gelisGecikme > 0) continue;
      if (s.x > a.x0 - pay && s.x < a.x1 + pay && s.y > a.y0 - pay && s.y < a.y1 + pay) {
        birak(s);
        if (s.dizili) M.kopar(s);
        const yan = sol ? a.x1 + pay - s.x : s.x - a.x0 + pay, dik = alt ? s.y - a.y0 + pay : a.y1 + pay - s.y;
        if (yan < dik) s.vx = sol ? itme : -itme; else s.vy = alt ? -itme : itme;
      } else if (!s.dizili && s.y < v.seritAlt + pay && Math.abs(s.x - M.W / 2) < v.seritEn + pay) {
        birak(s); s.vy = Math.max(s.vy, itme);
      } else if (!s.dizili && kolay(d, s)) {
        const h = Math.hypot(s.vx, s.vy);
        if (h > enCok) { const k = Math.max(enCok / h, 1 - sd * 6); s.vx *= k; s.vy *= k; }
      }
    }
  }

  /* ---------- Öğretmen (kendi çizimimiz) ----------
     bak: 1 notlarına bakıyor … 0 ekrana bakıyor; onay: 1 başparmak yukarıda; kas: 1 tek kaş havada */
  const TEN = '#f0c39e', TEN_K = '#d99f78', SAC = '#5a4334', KAZAK = '#2f7f79', KAZAK_K = '#25655f', KOYU = '#33302e';
  function elips(c, x, y, rx, ry, renk) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = renk; c.fill(); }
  function kutu(c, x, y, w, h, r, renk) { Y.yuvarlakDik(c, x, y, w, h, r); c.fillStyle = renk; c.fill(); }

  function oda(c) {
    c.fillStyle = '#e9dfcd'; c.fillRect(-60, -40, 320, 220);
    kutu(c, 8, 14, 52, 38, 2, '#a97c50'); kutu(c, 11, 17, 46, 32, 1, '#3f6b57');       // yazı tahtası
    c.strokeStyle = '#dfe9e2'; c.lineWidth = 1.6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(17, 26); c.lineTo(34, 26); c.moveTo(17, 33); c.lineTo(45, 33); c.moveTo(17, 40); c.lineTo(28, 40); c.stroke();
    c.fillStyle = '#a97c50'; c.fillRect(146, 50, 60, 4); c.fillRect(146, 90, 60, 4);      // raf
    [[150, 24, 7, '#b5523f'], [158, 28, 6, '#d9a441'], [165, 22, 8, '#4a7396'], [174, 30, 6, '#6d8f5a'], [152, 66, 8, '#6d8f5a'], [161, 70, 6, '#b5523f'], [168, 64, 7, '#4a7396'], [176, 69, 8, '#d9a441']]
      .forEach(([x, y, w, r]) => { c.fillStyle = r; c.fillRect(x, y, w, (y < 50 ? 50 : 90) - y); });
  }

  function ogretmen(d) {
    const v = d.veri, c = v.yuz.getContext('2d'), W = v.yuzEn, H = v.yuzBoy, t = d.t, sakin = O.Efekt.azaltilmis();
    // küçük pencerede yalnızca yüz ve omuz görünsün diye yakınlaş
    const ol = v.dar ? H / 92 : Math.max(W / 200, H / 130), mx = 100, my = v.dar ? 66 : 66;
    c.setTransform(v.dpr * ol, 0, 0, v.dpr * ol, v.dpr * (W / 2 - mx * ol), v.dpr * (H / 2 - my * ol));
    oda(c);
    const bak = v.bak, kas = v.kas, onay = v.onayY;
    const nefes = sakin ? 0 : Math.sin(t * 1.8) * 0.8, salla = sakin ? 0 : Math.sin(t * 13) * 3.2 * onay;

    // gövde, yaka
    c.beginPath(); c.moveTo(44, 150); c.quadraticCurveTo(46, 108 + nefes, 82, 101 + nefes); c.lineTo(118, 101 + nefes); c.quadraticCurveTo(154, 108 + nefes, 156, 150); c.closePath();
    c.fillStyle = KAZAK; c.fill();
    kutu(c, 90, 84, 20, 24, 7, TEN_K);
    c.beginPath(); c.moveTo(84, 100 + nefes); c.lineTo(100, 121 + nefes); c.lineTo(116, 100 + nefes); c.lineTo(110, 97 + nefes); c.lineTo(100, 108 + nefes); c.lineTo(90, 97 + nefes); c.closePath();
    c.fillStyle = '#f7f4ee'; c.fill();

    // baş: notlara bakarken öne ve yana eğik
    c.save();
    c.translate(100 - 5 * bak, 60 + 5 * bak + nefes + salla); c.rotate(-0.13 * bak + 0.1 * kas);
    elips(c, 0, -31, 11, 10, SAC);                                     // topuz
    elips(c, 0, -5, 28.5, 30, SAC);
    elips(c, -25, 5, 4.5, 6, TEN_K); elips(c, 25, 5, 4.5, 6, TEN_K);    // kulaklar
    elips(c, 0, 4, 24, 27, TEN);
    c.beginPath(); c.moveTo(-25, -1); c.quadraticCurveTo(-23, -28, 2, -27); c.quadraticCurveTo(24, -27, 25, -1); c.quadraticCurveTo(21, -17, 7, -20); c.quadraticCurveTo(-15, -18, -25, -1);
    c.fillStyle = SAC; c.fill();                                       // perçem
    const fx = -5 * bak, fy = 5 * bak;                                 // yüzün baktığı yön
    c.globalAlpha = 0.35; elips(c, fx - 14, fy + 14, 5, 3, '#e07f63'); elips(c, fx + 14, fy + 14, 5, 3, '#e07f63'); c.globalAlpha = 1;
    const kirp = !sakin && t % 3.4 < 0.13;
    for (const yon of [-1, 1]) {
      const gx = fx + yon * 10.5, gy = fy + 4;
      elips(c, gx, gy, 8.6, 8.6, '#ffffff');
      const kapak = kirp ? 1 : onay > 0.5 ? 0 : 0.5 * bak;
      if (onay > 0.5 && !kirp) {                                       // memnun: kapalı, gülen göz
        elips(c, gx, gy, 8.6, 8.6, TEN);
        c.strokeStyle = KOYU; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.arc(gx, gy + 2, 4.4, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
      } else {
        elips(c, gx - 2 * bak, gy + 3.2 * bak, 3.4, 3.8, KOYU); elips(c, gx - 2 * bak + 1.1, gy + 3.2 * bak - 1.4, 1.1, 1.1, '#fff');
        if (kapak > 0) { c.save(); c.beginPath(); c.arc(gx, gy, 8.6, 0, Math.PI * 2); c.clip(); c.fillStyle = TEN_K; c.fillRect(gx - 9, gy - 9, 18, 18 * kapak); c.restore(); }
      }
      c.strokeStyle = KOYU; c.lineWidth = 1.9; c.beginPath(); c.arc(gx, gy, 8.9, 0, Math.PI * 2); c.stroke();   // gözlük
      // kaş: süre bitince biri havaya kalkar, öteki çatılır
      const ky = gy - 12 - (yon > 0 ? 3.5 * kas : -2.5 * kas) - onay * 2;
      c.strokeStyle = '#3d2c20'; c.lineWidth = 3; c.beginPath(); c.moveTo(gx - 6.5, ky + (yon > 0 ? 1.5 : 0)); c.quadraticCurveTo(gx, ky - 3.5 - (yon > 0 ? 4 * kas : -3.5 * kas), gx + 6.5, ky + (yon > 0 ? 1.5 : 0)); c.stroke();
    }
    c.strokeStyle = KOYU; c.lineWidth = 1.9; c.beginPath(); c.moveTo(fx - 1.8, fy + 3); c.lineTo(fx + 1.8, fy + 3); c.stroke();
    c.strokeStyle = TEN_K; c.lineWidth = 2; c.beginPath(); c.moveTo(fx, fy + 9); c.quadraticCurveTo(fx + 3, fy + 13, fx - 1, fy + 13.5); c.stroke();
    // ağız: konuşurken açılıp kapanır, memnunken güler, şüphelenince yana kayar
    const ay = fy + 20;
    if (onay > 0.4) {
      c.beginPath(); c.moveTo(fx - 8, ay - 2); c.quadraticCurveTo(fx, ay + 9, fx + 8, ay - 2); c.closePath(); c.fillStyle = '#9c3b34'; c.fill();
    } else if (v.konus > 0 && kas < 0.3) {
      elips(c, fx, ay, 4.5, sakin ? 2.4 : 1.4 + 2 * Math.abs(Math.sin(t * 9)), '#9c3b34');
    } else {
      c.strokeStyle = '#9c3b34'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(fx - 6, ay + kas * 2); c.quadraticCurveTo(fx, ay + 2.5 * (1 - kas), fx + 6, ay - kas * 2.5); c.stroke();
    }
    c.restore();

    // notlar: bakarken yukarıda, ekrana dönünce iner
    c.save(); c.translate(70, 116 + (1 - bak) * 34); c.rotate(-0.2);
    kutu(c, -23, -15, 46, 44, 2, '#ffffff'); c.strokeStyle = '#a9b4bf'; c.lineWidth = 1.8;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-17, -7 + i * 7); c.lineTo(i === 2 ? 4 : 15, -7 + i * 7); c.stroke(); }
    c.strokeStyle = '#c9ced4'; c.lineWidth = 1; Y.yuvarlakDik(c, -23, -15, 46, 44, 2); c.stroke();
    elips(c, 22, 8, 7, 6, TEN); c.restore();

    // başparmak
    if (onay > 0.02) {
      c.save(); c.translate(v.dar ? 134 : 146, 92 + (1 - onay) * 70); c.rotate(0.08);
      kutu(c, -9, 14, 20, 40, 5, KAZAK_K);
      kutu(c, -6, -19, 10, 24, 5, TEN);
      kutu(c, -11, -3, 24, 20, 7, TEN);
      c.strokeStyle = TEN_K; c.lineWidth = 1.6; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(4, -3 + i * 5); c.lineTo(12, -3 + i * 5); } c.stroke();
      c.restore();
    }
  }

  /* ---------- İşaret: beyaz-koyu çift çerçeve + zıplayan ok (renge bağlı değil) ---------- */
  function ok(c, x, y, b, yon) {
    c.save(); c.translate(x, y); c.rotate(yon);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-b, -b); c.lineTo(-b * 0.42, -b); c.lineTo(-b * 0.42, -b * 1.9); c.lineTo(b * 0.42, -b * 1.9); c.lineTo(b * 0.42, -b); c.lineTo(b, -b); c.closePath();
    c.lineJoin = 'round'; c.strokeStyle = '#1b1b1b'; c.lineWidth = Math.max(3, b * 0.42); c.stroke();
    c.fillStyle = '#ffd84a'; c.fill(); c.restore();
  }

  DR.ekle('paylasim', {
    gelis: 0.3,   // dersin ortasında az dosya gelir: aranacak yeterince şey var
    basla(d) {
      const K = d.ayar, rahat = DR.rahat(), v = d.veri;
      const turlar = K.turlar.slice();
      if (DR.sayac.paylasim > 1) turlar.sort(() => Math.random() - 0.5);   // ilk karşılaşmada hep aynı sıra, sonra karışık
      if (rahat) d.sure = K.sureRahat;
      Object.assign(v, { turlar, tur: 0, atilan: 0, hedef: rahat ? K.hedefRahat : K.hedef, ara: K.ilkAra, bak: 1, kas: 0, onay: 0, onayY: 0, konus: 0, denetle: 0, degilT: 0, dondu: false, olc: 0, kay: Y.rastTam(0, 9), yer: '' });
      pencereKur(d); yerlestir(d);
      v.soz.textContent = d.metin.soz[turlar[0]]; v.istek.textContent = d.metin.istek[turlar[0]];
      sayacYaz(d); ogretmen(d);
    },
    guncelle(d, sd) {
      const v = d.veri, K = d.ayar, kalan = d.sure - d.t, yum = (hiz) => 1 - Math.exp(-sd * hiz);
      v.olc -= sd; if (v.olc <= 0) { v.olc = 0.25; yerlestir(d); alanOlc(v); }
      v.degilT -= sd; v.konus -= sd;
      const bitti = v.tur >= v.turlar.length;
      if (v.ara > 0) {
        v.ara -= sd;
        if (v.ara <= 0) { if (bitti) { DR.bitir('basari'); return; } v.onay = 0; turBasla(d); }
      } else {
        // dosya hiç eksik kalmasın (başka yolla atılan, taşan, geri seken olabilir)
        v.denetle -= sd;
        if (v.denetle <= 0) {
          v.denetle = 0.5;
          const gorunur = O.Masaustu.simgeler.filter((s) => kolay(d, s)).length, gerek = v.hedef - v.atilan + K.yedek;
          if (gorunur < gerek) demet(d, Math.min(K.demet, gerek - gorunur));
        }
      }
      // süre azaldıkça baş yavaş yavaş kalkar; son anda ekrana döner
      if (!v.dondu && !bitti && kalan < K.sonBakis) {
        v.dondu = true; v.soz.textContent = d.metin.yakaladiSoz; v.istek.textContent = d.metin.yakaladi;
        v.el.classList.add('dondu');
        if (O.Ses) O.Ses.payKas();
      }
      if (bitti && v.dondu) { v.dondu = false; v.el.classList.remove('dondu'); }
      const bakH = v.dondu || v.onay ? 0 : Y.sinirla(0.55 + (kalan - K.sonBakis) / 12, 0.55, 1);
      v.bak += (bakH - v.bak) * yum(9);
      v.kas += ((v.dondu ? 1 : 0) - v.kas) * yum(9);
      v.onayY += ((v.onay ? 1 : 0) - v.onayY) * yum(11);
      simgeler(d, sd);
      ogretmen(d);
    },
    olay(d, ad, a, b, c) {
      const v = d.veri, E = O.Efekt, M = O.Masaustu;
      if (ad === 'simgeIndi' && v.ara <= 0 && araniyor(d, a)) {
        v.atilan++;
        sayacYaz(d); hopla(d, v.say.children[v.atilan - 1]); hopla(d, v.resim);
        if (O.Ses) O.Ses.paySay(v.atilan / v.hedef, E.pan((v.alan.x0 + v.alan.x1) / 2));
        if (v.atilan >= v.hedef) turBitti(d);
      } else if (ad === 'kutuBirakildi' && c && c.length && v.ara <= 0 && v.degilT <= 0 && !c.some((s) => araniyor(d, s))) {
        v.degilT = d.ayar.degilAra;                                    // ceza yok, yalnızca arada bir hatırlatma
        E.yazi(d.metin.degil, c[0].x, c[0].y - 20 * M.olcek, { boyut: 20 * M.olcek, renk: '#ffffff', sure: 1.1, vy: -24 });
        hopla(d, v.resim);
      }
    },
    cizAlt(d, c) {
      const v = d.veri, M = O.Masaustu;
      if (v.ara > 0) return;
      const ik = O.Simgeler.olculer().ik, sakin = O.Efekt.azaltilmis(), b = Math.max(7, ik * 0.2), y0 = ik * 0.64;
      for (const s of M.simgeler) {
        if (!araniyor(d, s) || s.secili || s.gelisGecikme > 0) continue;
        c.strokeStyle = 'rgba(20,20,20,0.8)'; c.lineWidth = 6; Y.yuvarlakDik(c, s.x - y0, s.y - y0, y0 * 2, y0 * 2, 7); c.stroke();
        c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke();
        const zip = sakin ? 0 : Math.abs(Math.sin(d.t * 4 + s.faz)) * ik * 0.16;
        if (s.y - y0 - b * 2.3 - ik * 0.16 > 0) ok(c, s.x, s.y - y0 - 4 - zip, b, 0);
        else if (s.x > M.W / 2) ok(c, s.x - y0 - 4 - zip, s.y, b, -Math.PI / 2);   // ekranın tepesinde ok yandan gösterir
        else ok(c, s.x + y0 + 4 + zip, s.y, b, Math.PI / 2);
      }
    },
    serit(d) {
      const v = d.veri, i = v.ara > 0 && v.tur > 0 ? v.tur - 1 : v.tur;
      return Y.doldur(d.metin.sayac, { dosya: d.metin.tur[v.turlar[i]], n: Math.min(v.atilan, v.hedef), hedef: v.hedef });
    },
    sureBitti: (d) => (d.veri.tur >= d.veri.turlar.length ? 'basari' : 'sure'),
    temizle(d) {
      O.Masaustu.simgeler.forEach(birak); ucanlariBirak();
      if (d.veri.el) d.veri.el.remove();
      const c = document.querySelector('#dertKatman .dert-pay-cerceve'); if (c) c.remove();
    },
  });
})();
