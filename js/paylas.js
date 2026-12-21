/* Masaüstü Kaosu – Paylaşma (Aşama 10)
   Kart canvas ile çizilir, bağlantı oyuncunun tıklamasıyla paylaşılır. Oyun kendiliğinden hiçbir şey göndermez.
   Bağlantıdaki ad ve sayılar güvenilmez kabul edilir: sansürden geçer, sınırlanır, ekrana textContent ile yazılır. */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;
  const P = O.Paylas = {};
  const MT = () => O.METIN.paylas;
  const TIPLER = ['b', 'r', 'k', 'd', 'n']; // başarım, rekor, kaos bölümü, doğuş, sınırsız
  const AD_SINIR = 16;

  const tam = (v, en, ek) => { const n = Number(v); return Number.isFinite(n) && Math.floor(n) === n && n >= en && n <= ek ? n : null; };
  const ondalik = (v, en, ek) => { const n = Number(v); return Number.isFinite(n) && n >= en && n <= ek ? Math.round(n * 10) / 10 : null; };
  const tanim = (id) => O.BASARIMLAR.find((b) => b.id === id);

  /* ---------- Bağlantı kurma ---------- */
  P.taban = function () {
    try {
      if (location.protocol === 'file:' || location.origin === 'null') return O.AYARLAR.siteAdresi || '';
      return location.origin + location.pathname;
    } catch (e) { return ''; }
  };

  // olay: { tip, id?, sira?, toplam?, deger?, sayi? }
  P.link = function (olay) {
    const q = new URLSearchParams();
    q.set('m', '1'); q.set('t', olay.tip);
    if (olay.id) q.set('i', olay.id);
    if (olay.sira) q.set('s', String(olay.sira));
    if (olay.toplam) q.set('o', String(olay.toplam));
    if (olay.deger !== undefined && olay.deger !== null) q.set('v', String(olay.deger));
    if (olay.sayi) q.set('y', String(olay.sayi));
    const ad = O.Kullanici ? O.Kullanici.kartAdi() : '';
    if (ad) q.set('a', ad);
    const t = P.taban();
    return t ? t + '?' + q.toString() : '';
  };

  // Güvenli çözme: geçersiz ya da kötü niyetli ise null döner, asla hata fırlatmaz.
  P.coz = function (arama) {
    try {
      const q = new URLSearchParams(arama || '');
      if (q.get('m') !== '1') return null;
      const tip = q.get('t');
      if (TIPLER.indexOf(tip) < 0) return null;
      const o = { tip: tip, ad: MT().arkadas };
      const ham = q.get('a');
      if (ham && Array.from(ham).length <= AD_SINIR && O.Kullanici) { const t = O.Kullanici.temizle(ham); if (t) o.ad = t; }
      if (tip === 'b') {
        const id = q.get('i');
        if (!id || !tanim(id)) return null;
        o.id = id;
        const s = tam(q.get('s'), 1, 1e9), top = tam(q.get('o'), 1, 1e9);
        if (s && top && s <= top) { o.sira = s; o.toplam = top; }
      } else if (tip === 'r') {
        const sy = tam(q.get('y'), 1, 500), sure = ondalik(q.get('v'), 0.1, 36000);
        if (!sy || sure === null) return null;
        o.sayi = sy; o.deger = sure;
      } else if (tip === 'k' || tip === 'd') {
        const v = tam(q.get('v'), 1, 100000);
        if (!v) return null;
        o.deger = v;
      }
      return o;
    } catch (e) { return null; }
  };

  /* ---------- Olaydan kart içeriği ---------- */
  /* Rekor süresi okunur yazılır: 12,5 saniye / 3 dakika 5 saniye / 2 saat 10 dakika (nokta yok, virgül var) */
  P.sureMetni = function (sn) {
    sn = Number(sn);
    if (!isFinite(sn) || sn < 0) return '?';
    if (sn < 60) return String(Math.round(sn * 10) / 10).replace('.', ',') + ' saniye';
    const t = Math.round(sn);
    const sa = Math.floor(t / 3600), dk = Math.floor((t % 3600) / 60), s = t % 60;
    if (sa > 0) return sa + ' saat' + (dk ? ' ' + dk + ' dakika' : '');
    return dk + ' dakika' + (s ? ' ' + s + ' saniye' : '');
  };

  P.icerik = function (olay) {
    const M = MT();
    const d = { nad: 'siradan', ikon: '★', baslik: '', alt: '', sira: '', mesaj: '' };
    if (olay.tip === 'b') {
      const t = tanim(olay.id); if (!t) return null;
      d.nad = t.nadirlik; d.ikon = t.ikon || '★'; d.baslik = t.ad; d.alt = t.aciklama;
      if (olay.sira && olay.toplam) d.sira = Y.doldur(M.siraSatiri, { toplam: Y.sayi(olay.toplam), sira: Y.sayi(olay.sira) });
      d.mesajSablon = d.sira ? M.mesajBasarimSira : M.mesajBasarim;
      d.v = { ad: t.ad, sira: olay.sira ? Y.sayi(olay.sira) : '' };
    } else if (olay.tip === 'r') {
      d.nad = 'nadir'; d.ikon = '⏱'; d.baslik = M.rekorBaslik;
      d.alt = Y.doldur(M.rekorAlt, { sayi: olay.sayi, sure: P.sureMetni(olay.deger) });
      d.mesajSablon = M.mesajRekor; d.v = { sayi: olay.sayi, sure: P.sureMetni(olay.deger) };
    } else if (olay.tip === 'k') {
      d.nad = 'nadir'; d.ikon = '📁'; d.baslik = Y.doldur(M.bolumBaslik, { deger: olay.deger }); d.alt = M.bolumAlt;
      d.mesajSablon = M.mesajBolum; d.v = { deger: olay.deger };
    } else if (olay.tip === 'd') {
      d.nad = 'destansi'; d.ikon = '⟳'; d.baslik = Y.doldur(M.dogusBaslik, { deger: olay.deger }); d.alt = M.dogusAlt;
      d.mesajSablon = M.mesajDogus; d.v = { deger: olay.deger };
    } else if (olay.tip === 'n') {
      d.nad = 'destansi'; d.ikon = '∞'; d.baslik = M.sinirsizBaslik; d.alt = M.sinirsizAlt;
      d.mesajSablon = M.mesajSinirsiz; d.v = {};
    } else return null;
    return d;
  };

  P.mesaj = function (olay) {
    const d = P.icerik(olay); if (!d) return '';
    return Y.doldur(d.mesajSablon, Object.assign({}, d.v, { link: P.link(olay) }));
  };

  /* ---------- Kartı canvas ile çiz ---------- */
  function sekil(c, tip, x, y, r) {
    c.beginPath();
    if (tip === 'daire') c.arc(x, y, r, 0, Math.PI * 2);
    else if (tip === 'elmas') { c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); }
    else if (tip === 'altigen') { for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i - Math.PI / 2; c[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), y + r * Math.sin(a)); } c.closePath(); }
    else { for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.5 : r; c[i ? 'lineTo' : 'moveTo'](x + rr * Math.cos(a), y + rr * Math.sin(a)); } c.closePath(); }
  }
  function sar(c, metin, x, y, en, satirH, enFazla) {
    const kel = String(metin).split(' '); let satir = ''; const sat = [];
    kel.forEach((k) => { const dene = satir ? satir + ' ' + k : k; if (c.measureText(dene).width > en && satir) { sat.push(satir); satir = k; } else satir = dene; });
    if (satir) sat.push(satir);
    sat.slice(0, enFazla).forEach((s, i) => c.fillText(s, x, y + i * satirH));
    return Math.min(sat.length, enFazla);
  }

  P.kartCiz = function (olay, canvas) {
    const d = P.icerik(olay); if (!d) return null;
    const cv = canvas || document.createElement('canvas');
    cv.width = 1200; cv.height = 630;
    const c = cv.getContext('2d');
    const n = O.NADIRLIK[d.nad] || O.NADIRLIK.siradan;
    const g = c.createLinearGradient(0, 0, 1200, 630);
    g.addColorStop(0, '#1b1650'); g.addColorStop(1, '#3a2a8c');
    c.fillStyle = g; c.fillRect(0, 0, 1200, 630);
    c.globalAlpha = 0.16; c.fillStyle = n.renk;
    for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(80 + i * 140, 640 + (i % 2) * 20, 60 + (i % 3) * 14, 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
    c.lineWidth = 10; c.strokeStyle = n.renk; c.strokeRect(24, 24, 1152, 582);
    // rozet
    sekil(c, n.sekil, 250, 300, 150); c.fillStyle = '#251c66'; c.fill(); c.lineWidth = 12; c.strokeStyle = n.renk; c.stroke();
    c.font = '130px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    c.fillText(d.ikon, 250, 304);
    // yazılar
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.font = 'bold 30px sans-serif'; c.fillStyle = n.renk;
    c.fillText((O.METIN.basarim.nadirlik[d.nad] || '').toUpperCase(), 470, 170);
    c.font = 'bold 66px sans-serif'; c.fillStyle = '#fff';
    const sat = sar(c, d.baslik, 470, 250, 680, 76, 2);
    c.font = '32px sans-serif'; c.fillStyle = '#d9d4ff';
    let y = 250 + (sat - 1) * 76 + 56;
    y += sar(c, d.alt, 470, y, 680, 42, 2) * 42;
    if (d.sira) { c.font = 'bold 34px sans-serif'; c.fillStyle = '#ffd24a'; c.fillText(d.sira, 470, y + 24, 680); y += 60; }
    const ad = O.Kullanici ? O.Kullanici.kartAdi() : '';
    if (ad) { c.font = 'bold 36px sans-serif'; c.fillStyle = '#fff'; c.fillText('— ' + ad, 470, Math.min(y + 30, 480)); }
    // alt bilgi
    c.font = 'bold 34px sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center';
    c.fillText(MT().oyunAdi, 600, 560);
    c.font = '24px sans-serif'; c.fillStyle = '#b9b3f0';
    // Yalnızca alan adı yazılır (yol yazılmaz); file:// açılışta yerel yol sızmasın diye yayın adresinin alan adı kullanılır
    let adres = ''; try { adres = new URL(P.taban() || O.AYARLAR.siteAdresi || '').host; } catch (e) { adres = ''; }
    if (adres) c.fillText(adres, 600, 595);
    return cv;
  };

  /* ---------- Paylaşma paneli ---------- */
  let sonOlay = null;
  const eleman = (t, c, m) => { const e = document.createElement(t); if (c) e.className = c; if (m !== undefined) e.textContent = m; return e; };
  P.panelKur = function () {
    if (document.getElementById('ekran-paylas')) return;
    const ek = eleman('section', 'ekran pencereli paylas-ekran'); ek.id = 'ekran-paylas'; ek.setAttribute('aria-hidden', 'true');
    const pen = eleman('div', 'pencere paylas-pencere'); pen.setAttribute('role', 'dialog'); pen.setAttribute('aria-modal', 'true');
    const bas = eleman('div', 'pencere-baslik'); bas.appendChild(eleman('span', 'pb-nokta')); bas.appendChild(eleman('span', '', MT().baslik));
    const kp = eleman('button', 'pb-kapat', '✕'); kp.setAttribute('aria-label', MT().kapat); kp.addEventListener('click', P.panelKapat);
    bas.appendChild(kp); pen.appendChild(bas);
    const ic = eleman('div', 'pencere-icerik');
    const cv = eleman('canvas', 'paylas-kart'); cv.id = 'paylasKart'; cv.setAttribute('role', 'img');
    ic.appendChild(cv);
    const adSatir = eleman('label', 'paylas-ad-satir');
    const ck = eleman('input'); ck.type = 'checkbox'; ck.id = 'paylasAdGoster';
    ck.addEventListener('change', () => { O.Kullanici.kartAyarla(ck.checked); P.panelYenile(); });
    adSatir.appendChild(ck); adSatir.appendChild(eleman('span', '', MT().adGoster)); adSatir.id = 'paylasAdSatir';
    ic.appendChild(adSatir);
    const tus = eleman('div', 'paylas-tuslar');
    const wa = eleman('button', 'tus tus-birincil', '💬 ' + MT().whatsapp); wa.id = 'paylasWa';
    wa.addEventListener('click', () => { const m = P.mesaj(sonOlay); if (m) window.open('https://wa.me/?text=' + encodeURIComponent(m), '_blank', 'noopener,noreferrer'); });
    const ind = eleman('button', 'tus', '⬇ ' + MT().indir); ind.id = 'paylasIndir';
    ind.addEventListener('click', P.indir);
    const sis = eleman('button', 'tus', '↗ ' + MT().paylasSistem); sis.id = 'paylasSistem';
    sis.addEventListener('click', P.sistemPaylas);
    if (typeof navigator.share !== 'function') sis.hidden = true;
    const kop = eleman('button', 'tus', '🔗 ' + MT().kopyala); kop.id = 'paylasKopyala';
    kop.addEventListener('click', P.kopyala);
    [wa, ind, sis, kop].forEach((b) => tus.appendChild(b));
    ic.appendChild(tus);
    const dur = eleman('div', 'paylas-durum'); dur.id = 'paylasDurum'; dur.setAttribute('role', 'status'); ic.appendChild(dur);
    pen.appendChild(ic); ek.appendChild(pen); document.body.appendChild(ek);
  };
  P.panelYenile = function () {
    if (!sonOlay) return;
    const cv = document.getElementById('paylasKart');
    P.kartCiz(sonOlay, cv);
    const d = P.icerik(sonOlay);
    cv.setAttribute('aria-label', d.baslik + '. ' + d.alt + (d.sira ? '. ' + d.sira : ''));
    const ck = document.getElementById('paylasAdGoster');
    ck.checked = O.Kullanici.kartta();
    document.getElementById('paylasAdSatir').hidden = !O.Kullanici.ad();
    const ek = document.getElementById('ekran-paylas');
    ek.classList.toggle('buyuk', d.nad !== 'siradan');
    ek.style.setProperty('--nad', (O.NADIRLIK[d.nad] || O.NADIRLIK.siradan).renk);
  };
  let donusEkran = null;
  P.panelAc = function (olay) {
    if (!P.icerik(olay)) return;
    sonOlay = olay; P.panelKur();
    document.querySelectorAll('.basarim-kart, .paylas-teklif').forEach((e) => e.remove()); // kutlama kartı panelin üstünde kalmasın
    document.getElementById('paylasDurum').textContent = '';
    P.panelYenile();
    if (O.Cekirdek.durum === 'oyun' && !O.Cekirdek.duraklatildi && O.Cekirdek.duraklat) O.Cekirdek.duraklat();
    donusEkran = O.Arayuz.acikEkran || null;
    O.Arayuz.ekranGoster('paylas');
  };
  P.panelKapat = function () {
    O.Arayuz.ekranGizle('paylas');
    if (donusEkran) O.Arayuz.ekranGoster(donusEkran, { sessiz: true, odaksiz: true });
    donusEkran = null;
  };
  const durum = (m) => { const e = document.getElementById('paylasDurum'); if (e) e.textContent = m; };

  P.indir = function () {
    const cv = document.getElementById('paylasKart'); if (!cv) return;
    const adi = 'masaustu-kaosu-' + (sonOlay.id || sonOlay.tip) + '.png';
    const bitir = (blob) => {
      if (!blob) return;
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = u; a.download = adi; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 4000);
    };
    try { cv.toBlob(bitir, 'image/png'); } catch (e) { /* canvas dışa aktarılamadı */ }
  };
  P.sistemPaylas = function () {
    const mesaj = P.mesaj(sonOlay), cv = document.getElementById('paylasKart');
    const yalnizMetin = () => navigator.share({ text: mesaj }).catch(() => {});
    try {
      cv.toBlob((blob) => {
        try {
          const f = blob && typeof File === 'function' ? new File([blob], 'masaustu-kaosu.png', { type: 'image/png' }) : null;
          if (f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: mesaj }).catch(() => {});
          else yalnizMetin();
        } catch (e) { yalnizMetin(); }
      }, 'image/png');
    } catch (e) { yalnizMetin(); }
  };
  P.kopyala = function () {
    const link = P.link(sonOlay);
    const yedek = () => {
      try {
        const t = document.createElement('textarea'); t.value = link; t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove();
        durum(ok ? MT().kopyalandi : MT().kopyalanamadi);
      } catch (e) { durum(MT().kopyalanamadi); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(() => durum(MT().kopyalandi), yedek);
    else yedek();
    if (O.Ses && O.Ses.tikla) O.Ses.tikla();
  };

  /* ---------- Paylaş tuşu üretici (giriş noktaları için) ---------- */
  P.tusYap = function (olay, buyuk) {
    const d = P.icerik(olay);
    const b = eleman('button', 'tus paylas-tus' + (buyuk && d && d.nad !== 'siradan' ? ' paylas-buyuk' : ' tus-kucuk'), buyuk && d && d.nad !== 'siradan' ? MT().buyukTus : '↗ ' + MT().tus);
    b.type = 'button';
    b.addEventListener('click', (e) => { e.stopPropagation(); P.panelAc(olay); });
    return b;
  };

  /* Küçük teklif balonu: Sınırsız Kutu, Yeniden Doğuş gibi anlarda; kendiliğinden hiçbir şey paylaşılmaz */
  P.teklif = function (olay) {
    const kap = document.getElementById('basarimKutlama') || document.body;
    const el = eleman('div', 'mola-toast paylas-teklif'); el.setAttribute('role', 'status');
    el.appendChild(eleman('span', '', MT().teklif));
    const t = P.tusYap(olay, false); t.addEventListener('click', () => el.remove());
    const x = eleman('button', 'tus tus-kucuk', '✕'); x.setAttribute('aria-label', MT().kapat); x.addEventListener('click', () => el.remove());
    el.appendChild(t); el.appendChild(x); kap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('gel'));
    setTimeout(() => el.remove(), 14000);
  };

  /* ---------- Meydan okuma ekranı ---------- */
  P.bekleyen = null;
  P.baslangicOku = function () {
    try { P.bekleyen = P.coz(location.search); } catch (e) { P.bekleyen = null; }
    // adres çubuğunu temizle (tekrar yenilemede ekran yine çıkmasın)
    try { if (location.search && /[?&]m=/.test(location.search) && history.replaceState) history.replaceState(null, '', location.pathname); } catch (e) { /* */ }
  };
  P.meydanMetni = function (o) {
    const M = MT();
    if (o.tip === 'b') {
      const t = tanim(o.id);
      return o.sira ? Y.doldur(M.meydanBasarim, { ad: o.ad, basarim: t.ad, sira: Y.sayi(o.sira) }) : Y.doldur(M.meydanBasarimSirasiz, { ad: o.ad, basarim: t.ad });
    }
    if (o.tip === 'r') return Y.doldur(M.meydanRekor, { ad: o.ad, sayi: o.sayi, sure: P.sureMetni(o.deger) });
    if (o.tip === 'k') return Y.doldur(M.meydanBolum, { ad: o.ad, deger: o.deger });
    if (o.tip === 'd') return Y.doldur(M.meydanDogus, { ad: o.ad, deger: o.deger });
    return Y.doldur(M.meydanSinirsiz, { ad: o.ad });
  };
  P.bekleyenGoster = function () {
    const o = P.bekleyen; if (!o) return;
    P.bekleyen = null;
    if (!document.getElementById('ekran-meydan')) {
      const ek = eleman('section', 'ekran pencereli meydan-ekran'); ek.id = 'ekran-meydan'; ek.setAttribute('aria-hidden', 'true');
      const pen = eleman('div', 'pencere'); pen.setAttribute('role', 'dialog'); pen.setAttribute('aria-modal', 'true');
      const bas = eleman('div', 'pencere-baslik'); bas.appendChild(eleman('span', 'pb-nokta')); bas.appendChild(eleman('span', '', MT().meydanBaslik));
      pen.appendChild(bas);
      const ic = eleman('div', 'pencere-icerik');
      const m = eleman('p', 'meydan-metin'); m.id = 'meydanMetin'; ic.appendChild(m);
      const k = eleman('button', 'tus tus-birincil', MT().kabul); k.id = 'meydanKabul';
      k.addEventListener('click', () => O.Arayuz.ekranGoster('menu'));
      ic.appendChild(k); pen.appendChild(ic); ek.appendChild(pen); document.body.appendChild(ek);
    }
    document.getElementById('meydanMetin').textContent = P.meydanMetni(o); // textContent: ad asla HTML sayılmaz
    O.Arayuz.ekranGoster('meydan');
  };

  P.hazirla = function () {
    P.baslangicOku();
    if (O.Gelisim && O.Gelisim.olaylar) O.Gelisim.olaylar.push((ad) => { if (ad === 'sinirsizAlindi') setTimeout(() => P.teklif({ tip: 'n' }), 1800); });
  };
})();
