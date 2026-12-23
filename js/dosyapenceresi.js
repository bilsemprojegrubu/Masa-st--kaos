/* Masaüstü Kaosu – dosya penceresi: simgeye çift tıklayınca dosya adına uygun içerik açılır.
   Her şey textContent ile yazılır (innerHTML yok). Pencere açıkken oyun durur. */
(function (O) {
  'use strict';
  const P = O.DosyaPenceresi = {};
  const T = () => O.METIN.dosya;
  let govde = null, baslikEl = null, geriTus = null;
  let yigin = [];            // klasör içinde gezinme: önceki içerikler
  let zamanlayici = 0;
  let temizlik = [];         // pencere içeriği değişince/kapanınca çalışacak temizleyiciler (ör. resize dinleyicisi)
  function temizle() { const t = temizlik; temizlik = []; t.forEach((f) => { try { f(); } catch (e) { /* yoksay */ } }); }
  let durdurduk = false;     // pencere oyunu biz durdurduk mu

  function el(etiket, sinif, yazi) {
    const e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (yazi != null) e.textContent = yazi;
    return e;
  }

  /* ---------- Sahne çizimi (resim ve video kapağı) ---------- */
  const ARKA = {
    gokyuzu: ['#6ec6ff', '#e4f6ff'], deniz: ['#7fd4ff', '#1b7fc4'], orman: ['#b8e8a0', '#2f7d3a'], oda: ['#ffe2b8', '#d99a5b'],
    gece: ['#0b1040', '#3a2a7a'], kar: ['#cfe6ff', '#f4fbff'], cimen: ['#8fd8ff', '#6fcf5a'], sehir: ['#ff9a8a', '#3b2f6b'],
    col: ['#ffd98a', '#f0b25a'], gunbatimi: ['#ff7a59', '#ffd36a'], uzay: ['#05030f', '#2a1459'], mutfak: ['#fff1d6', '#f2b8a0'],
    okul: ['#5ea77a', '#d8c096'], plaj: ['#8fdcff', '#f6dfa4'], dag: ['#a9d8ff', '#e8eef5'], bahce: ['#a6e3ff', '#7fcf6e'],
  };
  function sahne(cv, arka, emojiler, tohum, altyazi) {
    const c = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const r = D().rnd(tohum);
    const renk = ARKA[arka] || ARKA.gokyuzu;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, renk[0]); g.addColorStop(1, renk[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const daire = (x, y, rr, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, rr, 0, 6.2832); c.fill(); };
    const bulut = (x, y, s) => { c.fillStyle = 'rgba(255,255,255,0.85)'; [[0, 0, 22], [24, -8, 26], [50, 0, 20], [24, 8, 22]].forEach((p) => { c.beginPath(); c.arc(x + p[0] * s, y + p[1] * s, p[2] * s, 0, 6.2832); c.fill(); }); };
    const yildizlar = (n) => { for (let i = 0; i < n; i++) daire(r() * W, r() * H * 0.7, 0.8 + r() * 1.6, 'rgba(255,255,255,' + (0.5 + r() * 0.5) + ')'); };
    switch (arka) {
      case 'gokyuzu': daire(W * 0.82, H * 0.2, 34, '#fff2a8'); bulut(W * 0.2, H * 0.22, 1); bulut(W * 0.55, H * 0.35, 0.8); break;
      case 'deniz': daire(W * 0.8, H * 0.18, 28, '#fff2a8'); c.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 9; i++) c.fillRect(r() * W, H * (0.55 + r() * 0.4), 40 + r() * 50, 3); break;
      case 'orman': c.fillStyle = '#1f5a2b'; for (let i = 0; i < 9; i++) { const x = (i + 0.5) * W / 9; c.beginPath(); c.moveTo(x, H * 0.35 + r() * 30); c.lineTo(x - 34, H * 0.85); c.lineTo(x + 34, H * 0.85); c.fill(); } break;
      case 'oda': c.fillStyle = '#b97a45'; c.fillRect(0, H * 0.72, W, H * 0.28); c.fillStyle = '#9fd6ff'; c.fillRect(W * 0.68, H * 0.12, 90, 72); c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(W * 0.68, H * 0.12, 90, 72); break;
      case 'gece': daire(W * 0.8, H * 0.2, 28, '#fff8d0'); yildizlar(40); break;
      case 'kar': c.fillStyle = '#ffffff'; c.fillRect(0, H * 0.78, W, H * 0.22); for (let i = 0; i < 40; i++) daire(r() * W, r() * H, 1.5 + r() * 2, 'rgba(255,255,255,0.95)'); break;
      case 'cimen': c.fillStyle = '#58b848'; c.beginPath(); c.ellipse(W * 0.3, H * 1.05, W * 0.7, H * 0.4, 0, 0, 6.2832); c.fill(); bulut(W * 0.6, H * 0.2, 0.9); break;
      case 'sehir': for (let i = 0; i < 12; i++) { const bw = 30 + r() * 30, bh = 60 + r() * 110; c.fillStyle = 'rgba(20,12,50,0.85)'; c.fillRect(i * W / 12, H - bh, bw, bh); c.fillStyle = '#ffe58a'; for (let j = 0; j < 6; j++) c.fillRect(i * W / 12 + 6 + (j % 2) * 14, H - bh + 10 + Math.floor(j / 2) * 22, 6, 8); } break;
      case 'col': daire(W * 0.75, H * 0.2, 36, '#fff6b8'); c.fillStyle = '#e4a24a'; c.beginPath(); c.ellipse(W * 0.35, H * 1.0, W * 0.6, H * 0.3, 0, 0, 6.2832); c.fill(); break;
      case 'gunbatimi': daire(W * 0.5, H * 0.62, 52, '#fff0a0'); c.fillStyle = 'rgba(90,40,90,0.85)'; c.fillRect(0, H * 0.7, W, H * 0.3); break;
      case 'uzay': yildizlar(70); daire(W * 0.78, H * 0.3, 40, '#7a5ad6'); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(W * 0.78, H * 0.3, 62, 14, -0.3, 0, 6.2832); c.stroke(); break;
      case 'mutfak': c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 2; for (let x = 0; x < W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } break;
      case 'okul': c.fillStyle = '#2f6e49'; c.fillRect(W * 0.1, H * 0.1, W * 0.8, H * 0.5); c.strokeStyle = '#8a5a2b'; c.lineWidth = 6; c.strokeRect(W * 0.1, H * 0.1, W * 0.8, H * 0.5); break;
      case 'plaj': daire(W * 0.82, H * 0.15, 28, '#fff2a8'); c.fillStyle = '#4aa8e0'; c.fillRect(0, H * 0.42, W, H * 0.18); break;
      case 'dag': c.fillStyle = '#7d8fa6'; [[0.2, 0.3], [0.5, 0.18], [0.8, 0.34]].forEach((p) => { c.beginPath(); c.moveTo(W * p[0], H * p[1]); c.lineTo(W * p[0] - 120, H * 0.85); c.lineTo(W * p[0] + 120, H * 0.85); c.fill(); }); c.fillStyle = '#5ea85a'; c.fillRect(0, H * 0.82, W, H * 0.18); break;
      case 'bahce': c.fillStyle = '#5eb752'; c.fillRect(0, H * 0.7, W, H * 0.3); for (let i = 0; i < 14; i++) daire(r() * W, H * (0.72 + r() * 0.25), 4 + r() * 3, ['#ff6b8a', '#ffd23f', '#fff', '#c77dff'][i % 4]); break;
      default: break;
    }
    // emojiler
    const adet = emojiler.length;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < adet; i++) {
      const boy = 56 + r() * 44;
      const x = W * (0.14 + 0.72 * ((i + 0.3 + r() * 0.4) / adet));
      const y = H * (0.34 + r() * 0.34);
      c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 0.5);
      c.font = boy + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 8; c.shadowOffsetY = 4;
      c.fillText(emojiler[i], 0, 0);
      c.restore();
    }
    if (altyazi) {
      c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, H - 36, W, 36);
      c.fillStyle = '#fff'; c.font = '600 16px system-ui, sans-serif'; c.textAlign = 'center';
      c.fillText(altyazi, W / 2, H - 18, W - 24);
    }
  }
  const D = () => O.Dosya;

  /* ---------- İçerik türleri ---------- */
  /* Dosyanın masaüstündeki kendi simgesi (küçük canvas) */
  function simgeKoy(kap, ad, boyut) {
    const cv = document.createElement('canvas'); cv.width = cv.height = boyut * 2; cv.style.width = cv.style.height = boyut + 'px'; cv.setAttribute('aria-hidden', 'true');
    try { const x = cv.getContext('2d'); x.scale(2, 2); O.Simgeler.ikonCiz(x, O.Simgeler.tipBul(ad), boyut); } catch (e) { /* çizilemezse boş kalsın */ }
    kap.textContent = ''; kap.appendChild(cv);
    return kap;
  }

  const CIZ = {
    belge(o, g) {
      const sayfa = el('div', 'dosya-sayfa');
      sayfa.appendChild(el('h2', null, o.baslik));
      o.cumleler.forEach((c) => sayfa.appendChild(el('p', null, c)));
      g.appendChild(sayfa);
    },
    yazi(o, g) {
      const n = el('div', 'dosya-notdefteri');
      if (o.baslik) n.appendChild(el('div', 'dosya-nd-baslik', o.baslik));
      o.satirlar.forEach((s) => n.appendChild(el('div', 'dosya-nd-satir', s)));
      g.appendChild(n);
    },
    resim(o, g) {
      const cv = el('canvas', 'dosya-tuval'); cv.width = 640; cv.height = 400;
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', o.yazi);
      g.appendChild(cv);
      sahne(cv, o.arka, o.emoji, o.tohum, o.yazi);
    },
    sunum(o, g) {
      const sl = [{ baslik: o.baslik, madde: T().sunumKapak }].concat(o.slaytlar);
      let i = 0;
      const kutu = el('div', 'dosya-slayt');
      const b = el('h2'), m = el('p'), say = el('div', 'dosya-slayt-say');
      kutu.append(b, m);
      const nav = el('div', 'dosya-nav');
      const geri = el('button', 'tus tus-kucuk', T().onceki), ileri = el('button', 'tus tus-kucuk tus-birincil', T().sonraki);
      const goster = () => {
        b.textContent = sl[i].baslik; m.textContent = sl[i].madde;
        say.textContent = (i + 1) + ' / ' + sl.length;
        geri.disabled = i === 0; ileri.disabled = i === sl.length - 1;
      };
      geri.addEventListener('click', () => { if (i > 0) { i--; goster(); } });
      ileri.addEventListener('click', () => { if (i < sl.length - 1) { i++; goster(); } });
      nav.append(geri, say, ileri);
      g.append(kutu, nav); goster();
    },
    tablo(o, g) {
      g.appendChild(el('div', 'dosya-tablo-baslik', o.baslik));
      const sar = el('div', 'dosya-tablo-sar');
      const t = el('table', 'dosya-tablo');
      const th = el('tr'); th.appendChild(el('th', 'dosya-satno', ''));
      o.kolonlar.forEach((k) => th.appendChild(el('th', null, k)));
      t.appendChild(th);
      // ondalık ayracı virgül (Türkçe): sayı hücrelerinde nokta yerine virgül
      o.satirlar.forEach((s, i) => { const tr = el('tr'); tr.appendChild(el('td', 'dosya-satno', String(i + 1))); s.forEach((h) => tr.appendChild(el('td', null, typeof h === 'number' ? String(h).replace('.', ',') : String(h)))); t.appendChild(tr); });
      sar.appendChild(t); g.appendChild(sar);
      // Tablo pencereden genişse "yana kaydır" ipucu göster (kaydırınca ya da genişlik yetince kaybolur)
      const ipucu = el('div', 'dosya-tablo-ipucu', '↔ ' + T().tabloKaydir);
      g.appendChild(ipucu);
      const ipucuGuncelle = () => {
        const tasiyor = sar.scrollWidth > sar.clientWidth + 12;
        ipucu.hidden = !tasiyor || sar.scrollLeft > 8;
        sar.classList.toggle('tasiyor', tasiyor && sar.scrollLeft + sar.clientWidth < sar.scrollWidth - 8);
      };
      sar.addEventListener('scroll', ipucuGuncelle, { passive: true });
      // pencere/ekran boyutu ya da yön değişince yeniden hesapla; içerik değişince/pencere kapanınca dinleyiciler kalkar
      window.addEventListener('resize', ipucuGuncelle);
      window.addEventListener('orientationchange', ipucuGuncelle);
      let gozlem = null;
      if (typeof ResizeObserver === 'function') { gozlem = new ResizeObserver(ipucuGuncelle); gozlem.observe(sar); }
      const zm = setTimeout(ipucuGuncelle, 60);
      temizlik.push(() => {
        clearTimeout(zm);
        window.removeEventListener('resize', ipucuGuncelle);
        window.removeEventListener('orientationchange', ipucuGuncelle);
        if (gozlem) gozlem.disconnect();
      });
    },
    muzik(o, g) {
      const k = el('div', 'dosya-muzik');
      k.appendChild(el('div', 'dosya-plak'));
      k.appendChild(el('div', 'dosya-sarki', o.sarki));
      k.appendChild(el('div', 'dosya-sanatci', o.sanatci + ' · ' + o.album));
      const cubuk = el('div', 'dosya-cubuk'), dolu = el('span'); cubuk.appendChild(dolu);
      k.appendChild(cubuk);
      const sure = el('div', 'dosya-sure', '0:00 / ' + o.sure); k.appendChild(sure);
      const soz = el('div', 'dosya-sozler');
      const satirlar = o.sozler.map((s) => soz.appendChild(el('div', 'dosya-soz', s)));
      k.appendChild(soz);
      const tus = el('button', 'tus tus-birincil', T().cal);
      // Çubuk, süre etiketi ve söz satırı tek bir saatten ilerler: şarkının tamamı sözlerin süresine sığdırılır
      const parca = String(o.sure).split(':');
      const toplam = (parseInt(parca[0], 10) || 0) * 60 + (parseInt(parca[1], 10) || 0) || 1;
      const SATIR_SN = 1.5, ADIM_MS = 250;
      const gosterSure = (sn) => Math.floor(sn / 60) + ':' + String(Math.floor(sn % 60)).padStart(2, '0');
      let gecen = 0, calan = false;
      const guncelle = () => {
        const oran = Math.min(1, gecen / (satirlar.length * SATIR_SN));
        const aktif = oran >= 1 ? -1 : Math.floor(oran * satirlar.length);
        satirlar.forEach((s2, j) => s2.classList.toggle('aktif', j === aktif));
        dolu.style.width = Math.round(oran * 100) + '%';
        sure.textContent = gosterSure(toplam * oran) + ' / ' + o.sure;
      };
      const durdur = () => {
        calan = false; k.classList.remove('calan'); tus.textContent = T().cal; clearInterval(zamanlayici);
      };
      tus.addEventListener('click', () => {
        if (calan) { durdur(); return; }
        if (gecen >= satirlar.length * SATIR_SN) gecen = 0;   // şarkı bitmişti: baştan
        calan = true; k.classList.add('calan'); tus.textContent = T().dur;
        clearInterval(zamanlayici);
        guncelle();
        zamanlayici = setInterval(() => {
          gecen += ADIM_MS / 1000;
          guncelle();
          if (gecen >= satirlar.length * SATIR_SN) durdur();   // son satırdan sonra çubuk %100'de, süre doldu, düğme "Çal"a döner
        }, ADIM_MS);
      });
      k.appendChild(tus); g.appendChild(k);
    },
    video(o, g) {
      const kap = el('div', 'dosya-video');
      const cv = el('canvas', 'dosya-tuval'); cv.width = 640; cv.height = 360;
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', o.baslik);
      kap.appendChild(cv);
      const oynat = el('button', 'dosya-oynat', '▶'); oynat.setAttribute('aria-label', T().cal);
      kap.appendChild(oynat);
      g.appendChild(kap);
      sahne(cv, o.arka, o.emoji, o.tohum, null);
      const bilgi = el('div', 'dosya-video-bilgi');
      bilgi.appendChild(el('b', null, o.baslik + ' · ' + o.sure));
      bilgi.appendChild(el('p', null, o.ozet));
      const not = el('p', 'dosya-ipucu', ''); bilgi.appendChild(not);
      oynat.addEventListener('click', () => { not.textContent = T().videoSaka; oynat.style.display = 'none'; });
      g.appendChild(bilgi);
    },
    klasor(o, g) {
      g.appendChild(el('div', 'dosya-klasor-not', o.icindekiler.length + ' ' + T().oge));
      const liste = el('div', 'dosya-liste');
      o.icindekiler.forEach((ad) => {
        const b = el('button', 'dosya-oge');
        b.append(simgeKoy(el('span', 'dosya-oge-simge'), ad, 26), el('span', 'dosya-oge-ad', ad));
        b.addEventListener('click', () => P.icinde(ad));
        liste.appendChild(b);
      });
      g.appendChild(liste);
    },
    arsiv(o, g) {
      g.appendChild(el('div', 'dosya-klasor-not', o.not));
      const liste = el('div', 'dosya-liste');
      o.icindekiler.forEach((ad) => {
        const b = el('div', 'dosya-oge');
        b.append(simgeKoy(el('span', 'dosya-oge-simge'), ad, 26), el('span', 'dosya-oge-ad', ad));
        liste.appendChild(b);
      });
      g.appendChild(liste);
    },
    program(o, g) {
      const k = el('div', 'dosya-program');
      k.appendChild(el('div', 'dosya-prog-baslik', o.baslik));
      k.appendChild(el('div', 'dosya-prog-mesaj', o.mesaj));
      const tamam = el('button', 'tus tus-birincil', T().tamam);
      tamam.addEventListener('click', () => P.kapat());
      k.appendChild(tamam); g.appendChild(k);
    },
    yok(o, g) { g.appendChild(el('p', 'dosya-ipucu', T().acilmadi)); },
  };

  function ciz(o) {
    clearInterval(zamanlayici); temizle();
    govde.textContent = '';
    govde.scrollTop = 0;
    (CIZ[o.tur] || CIZ.yok)(o, govde);
    baslikEl.textContent = o.ad;
    geriTus.hidden = yigin.length === 0;
  }

  /* Klasörün içindeki bir dosyayı aç (geri tuşuyla dönülür) */
  P.icinde = function (ad) {
    const mevcut = P._simdiki;
    if (mevcut) yigin.push(mevcut);
    P._ac(ad, O.Simgeler.tipBul(ad));
  };
  P._ac = function (ad, tip) {
    const o = D().icerik(ad, tip);
    P._simdiki = o;
    ciz(o);
  };

  /* Oyunu durdurup pencereyi aç */
  P.ac = function (ad, tip) {
    const K = O.Cekirdek, U = O.Arayuz;
    if (!govde) P.hazirla();
    if (U.acikEkran === 'dosya') return;
    yigin = [];
    durdurduk = !K.duraklatildi;
    if (durdurduk) {
      K.duraklatildi = true;
      document.body.classList.add('duraklatildi');
      O.Masaustu.kutu.aktif = false; O.Masaustu.basili = null;
      if (O.Cop.tusGizle) O.Cop.tusGizle();
    }
    P._ac(ad, tip);
    U.ekranGoster('dosya');
    if (O.Basarim && O.Basarim.olay) O.Basarim.olay('dosyaAcildi', { tur: P._simdiki.tur });
  };

  P.kapat = function () {
    const K = O.Cekirdek, U = O.Arayuz;
    if (U.acikEkran !== 'dosya') return;
    clearInterval(zamanlayici); temizle();
    U.ekranGizle('dosya');
    P._simdiki = null; yigin = [];
    if (durdurduk) { durdurduk = false; K.devam(); }
  };
  P.geri = function () {
    if (!yigin.length) return;
    const o = yigin.pop();
    P._simdiki = o; ciz(o);
  };

  P.hazirla = function () {
    govde = document.getElementById('dosyaGovde');
    baslikEl = document.getElementById('dosyaBaslikYazi');
    geriTus = document.getElementById('dosyaGeri');
    geriTus.textContent = '←'; geriTus.setAttribute('aria-label', T().geri);
    const kapat = document.getElementById('dosyaKapat');
    kapat.setAttribute('aria-label', T().kapat);
    kapat.addEventListener('click', P.kapat);
    geriTus.addEventListener('click', P.geri);
    document.getElementById('ekran-dosya').addEventListener('pointerdown', (e) => { if (e.target.id === 'ekran-dosya') P.kapat(); });
  };

  /* Galeri / test için: oyunu durdurmadan doğrudan çiz */
  P.onizle = function (ad, tip, hedef) {
    if (!govde) P.hazirla();
    yigin = []; P._ac(ad, tip);
  };
})(window.Oyun);
