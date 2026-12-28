/* Masaüstü Kaosu – dosya penceresi: simgeye çift tıklayınca dosya adına uygun içerik açılır.
   Her şey textContent ile yazılır (innerHTML yok). Pencere açıkken oyun durur.
   Burada: ortak parçalar (menü, sekme, araç çubuğu), Not Defteri ve öteki dosya uygulamaları.
   Klasörler ve arşivler js/gezgin.js'tedir. */
(function (O) {
  'use strict';
  // Bu dosyanın yerine göre: araclar/ ve testler/ altındaki sayfalardan da bulunsun
  const FOTO_YOLU = document.currentScript ? new URL('../gorseller/foto/', document.currentScript.src).href : 'gorseller/foto/';
  const P = O.DosyaPenceresi = {};
  const T = () => O.METIN.dosya;
  let govde = null, baslikEl = null, geriTus = null;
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

  /* ---------- Resim ve video kapağı ----------
     foto: gorseller/foto/<ad>.webp (kaynaklar: gorseller/KAYNAKLAR.md)   cizim: js/cizimler.js   hal: kötü çekilmiş fotoğraf */
  const HAL = {
    karanlik(c, W, H) { c.fillStyle = 'rgba(4,5,9,0.9)'; c.fillRect(0, 0, W, H); },
    parmak(c, W, H) {   // merceğin köşesini kapatan parmak
      const x = W * 0.96, y = H * 0.94, r = Math.min(W, H) * 0.72, g = c.createRadialGradient(x, y, r * 0.35, x, y, r);
      g.addColorStop(0, '#8f4a3c'); g.addColorStop(0.55, 'rgba(176,98,80,0.96)'); g.addColorStop(1, 'rgba(190,120,100,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    },
  };
  /* Fotoğraf gezme listesi: her resim bir kez ("kedi (2).jpg", "kedi - Kopya.jpg" tekrar gelmez) */
  const ayniFoto = (ad) => { const i = D().icerik(ad, 'resim'); return i.foto || i.cizim || ad; };
  let fotoListe = null;
  function fotolar() {
    if (fotoListe) return fotoListe;
    const gorulen = new Set();
    fotoListe = D().tumAdlar().filter((a) => { if (!/\.(jpe?g|png)$/i.test(a)) return false; const f = ayniFoto(a); if (gorulen.has(f)) return false; gorulen.add(f); return true; });
    return fotoListe;
  }
  P.fotolar = fotolar;
  function resimCiz(cv, o, olmadi, yuklendi) {
    const c = cv.getContext('2d');
    if (o.cizim && O.Cizimler && O.Cizimler.ciz(o.cizim, c, cv.width, cv.height, 0)) return;
    if (!o.foto) { if (olmadi) olmadi(); return; }
    const im = new Image();
    im.onload = () => {
      cv.width = im.naturalWidth; cv.height = im.naturalHeight;
      const W = cv.width, H = cv.height;
      if (o.hal === 'yamuk') { c.translate(W / 2, H / 2); c.rotate(-0.3); c.scale(1.45, 1.45); c.translate(-W / 2, -H / 2); }
      c.drawImage(im, 0, 0);
      if (HAL[o.hal]) HAL[o.hal](c, W, H);
      if (yuklendi) yuklendi();
    };
    im.onerror = () => { if (olmadi) olmadi(); };
    im.src = FOTO_YOLU + o.foto + '.webp';
  }
  const D = () => O.Dosya;

  /* Dosyanın masaüstündeki kendi simgesi (küçük canvas) */
  function simgeKoy(kap, ad, boyut, tip) {
    const cv = document.createElement('canvas'); cv.width = cv.height = boyut * 2; cv.style.width = cv.style.height = boyut + 'px'; cv.setAttribute('aria-hidden', 'true');
    try { const x = cv.getContext('2d'); x.scale(2, 2); O.Simgeler.ikonCiz(x, tip || O.Simgeler.tipBul(ad), boyut); } catch (e) { /* çizilemezse boş kalsın */ }
    kap.textContent = ''; kap.appendChild(cv);
    return kap;
  }

  /* =====================================================================
     ORTAK PARÇALAR (gezgin.js de bunları kullanır)
     ===================================================================== */
  const G2 = () => O.METIN.gezgin, UY = () => O.METIN.gezgin.uyg, NM = () => O.METIN.gezgin.not, A = () => O.AYARLAR.gezgin;
  let tusIsle = null;        // açık içeriğin klavye kısayolları
  let sekmeCubugu = null;    // başlıktaki sekmeler
  const ikonKoy = (kap, ad) => { if (O.Ikon && ad) kap.appendChild(O.Ikon.yap(ad)); return kap; };
  /* İkonlu düğme. yazi verilmezse ad yalnızca ipucu ve ekran okuyucu içindir. */
  function dugme(sinif, ikon, ad, tikla, yazi) {
    const b = el('button', sinif); b.type = 'button';
    ikonKoy(b, ikon);
    if (yazi) b.appendChild(el('span', null, ad)); else b.setAttribute('aria-label', ad);
    b.title = ad;
    if (tikla) b.addEventListener('click', tikla);
    return b;
  }

  /* Açılır menü. maddeler: [{ ad, ikon, kisa, isaretli, kapali, f }] ya da ayırıcı için null. yer: düğme ya da {x, y} */
  let menuEl = null, menuDonus = null;
  function menuKapat(odakla) {
    if (!menuEl) return;
    const d = menuDonus; menuEl.remove(); menuEl = menuDonus = null;
    if (d && d.setAttribute) { d.setAttribute('aria-expanded', 'false'); if (odakla) d.focus({ preventScroll: true }); }
  }
  function menuAc(yer, maddeler, klavye) {
    const ayni = menuEl && menuDonus === yer;
    menuKapat();
    if (ayni) return null;
    const m = el('div', 'dx-menu'); m.setAttribute('role', 'menu'); m.tabIndex = -1;
    const isaretVar = maddeler.some((x) => x && x.isaretli != null);
    maddeler.forEach((x) => {
      if (!x) { m.appendChild(el('hr')); return; }
      const b = el('button', 'dx-madde'); b.type = 'button'; b.disabled = !!x.kapali; b.tabIndex = -1;
      b.setAttribute('role', x.isaretli == null ? 'menuitem' : 'menuitemcheckbox');
      if (x.isaretli != null) b.setAttribute('aria-checked', String(!!x.isaretli));
      if (isaretVar) { const i = el('i', 'dx-onay'); if (x.isaretli) ikonKoy(i, 'g-onay'); b.appendChild(i); }
      if (x.ikon) ikonKoy(b, x.ikon);
      b.appendChild(el('span', null, x.ad));
      if (x.kisa) b.appendChild(el('kbd', null, x.kisa));
      b.addEventListener('click', () => { menuKapat(true); x.f(); });
      m.appendChild(b);
    });
    const ev = document.getElementById('ekran-dosya') || document.body;
    ev.appendChild(m);
    menuEl = m; menuDonus = yer;
    // ölç, ekrana sığdır; büyük yazı (zoom) açıksa ölçü oranla düzeltilir
    const dug = yer.getBoundingClientRect ? yer.getBoundingClientRect() : { left: yer.x, right: yer.x, top: yer.y, bottom: yer.y };
    m.style.left = '0px'; m.style.top = '0px';
    let k = m.getBoundingClientRect(); const oran = m.offsetWidth ? k.width / m.offsetWidth : 1;
    const gx = Math.max(6, Math.min(dug.left, window.innerWidth - k.width - 6));
    let gy = dug.bottom + 4; if (gy + k.height > window.innerHeight - 6) gy = Math.max(6, dug.top - k.height - 4);
    m.style.left = (gx - k.left) / oran + 'px'; m.style.top = (gy - k.top) / oran + 'px';
    if (yer.setAttribute) yer.setAttribute('aria-expanded', 'true');
    m.addEventListener('keydown', (e) => {
      const l = [...m.querySelectorAll('.dx-madde:not(:disabled)')], i = l.indexOf(document.activeElement), t = e.key;
      let h = null;
      if (t === 'ArrowDown') h = l[(i + 1) % l.length]; else if (t === 'ArrowUp') h = l[(i - 1 + l.length) % l.length];
      else if (t === 'Home') h = l[0]; else if (t === 'End') h = l[l.length - 1];
      else if (t === 'Escape' || t === 'Tab') menuKapat(true);
      else if (t === 'Enter' || t === ' ') { e.stopPropagation(); return; }
      else if ((t === 'ArrowRight' || t === 'ArrowLeft') && yer.closest) {   // menü çubuğunda yandaki menüye geç
        const c = yer.closest('[role="menubar"]'); if (c) { const s = [...c.querySelectorAll('button')], y = s[(s.indexOf(yer) + (t === 'ArrowRight' ? 1 : s.length - 1)) % s.length]; menuKapat(); y.focus(); y.click(); }
      }
      if (h) h.focus();
      e.preventDefault(); e.stopPropagation();
    });
    (klavye ? m.querySelector('.dx-madde:not(:disabled)') || m : m).focus({ preventScroll: true });
    return m;
  }
  function menuDugmesi(b, liste) {
    b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', (e) => menuAc(b, liste(), e.detail === 0));
    b.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); if (!menuEl) menuAc(b, liste(), true); } });
    return b;
  }

  /* Pencerenin altında kısa yanıt */
  let soyleZm = 0;
  function soyle(yazi) {
    const ev = govde.closest('.pencere-icerik') || govde.parentElement;
    let k = ev.querySelector('.dx-bilgi');
    if (!k) { k = el('div', 'dx-bilgi'); k.setAttribute('role', 'status'); ev.appendChild(k); }
    k.textContent = ''; ikonKoy(k, 'g-bilgi'); k.appendChild(el('span', null, yazi));
    k.classList.remove('acik'); void k.offsetWidth; k.classList.add('acik');
    clearTimeout(soyleZm); soyleZm = setTimeout(() => k.classList.remove('acik'), A().bilgiSure);
  }
  function soyleSil() { clearTimeout(soyleZm); const k = govde && govde.parentElement.querySelector('.dx-bilgi'); if (k) k.remove(); }

  /* Başlık çubuğuna sekmeler. liste: [{ ad, ikon | dosya, tip, nokta }], is: { sec(i), kapat(i), yeni() } */
  function sekmeKoy(liste, etkin, is) {
    const bas = baslikEl.parentElement;
    if (sekmeCubugu) sekmeCubugu.remove();
    const s = sekmeCubugu = el('div', 'dx-sekmeler'), ic = el('div', 'dx-sekme-ic');
    ic.setAttribute('role', 'tablist'); ic.setAttribute('aria-label', G2().sekmeler);
    liste.forEach((x, i) => {
      const k = el('div', 'dx-sekme' + (i === etkin ? ' etkin' : '')), t = el('button', 'dx-sekme-ad'), im = el('i', 'dx-sekme-ikon');
      t.type = 'button'; t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', String(i === etkin)); t.tabIndex = i === etkin ? 0 : -1; t.title = x.ad;
      if (x.ikon) ikonKoy(im, x.ikon); else simgeKoy(im, x.dosya || x.ad, 16, x.tip);
      t.append(im, el('span', null, x.ad));
      t.addEventListener('click', () => { if (i !== etkin) is.sec(i); });
      t.addEventListener('keydown', (e) => {
        const y = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (e.key === 'Delete') { e.stopPropagation(); is.kapat(i); } else if (y && liste.length > 1) { e.stopPropagation(); is.sec((i + y + liste.length) % liste.length); const n = sekmeCubugu.querySelector('.etkin .dx-sekme-ad'); if (n) n.focus(); }
      });
      const c = dugme('dx-sekme-x' + (x.nokta ? ' nokta' : ''), 'carpi', G2().sekmeKapat, () => is.kapat(i));
      k.append(t, c); ic.appendChild(k);
      k.addEventListener('auxclick', (e) => { if (e.button === 1) is.kapat(i); });   // orta tuş sekmeyi kapatır
    });
    s.append(ic, dugme('dx-sekme-yeni', 'g-arti', G2().yeniSekme, () => { if (liste.length >= A().sekmeEnCok) soyle(G2().sekmeCok); else is.yeni(); }));
    bas.insertBefore(s, baslikEl); bas.classList.add('sekmeli');
    const e = ic.querySelector('.etkin'); if (e && e.offsetLeft + e.offsetWidth > ic.clientWidth) ic.scrollLeft = e.offsetLeft;
  }
  function sekmeKaldir() {
    if (sekmeCubugu) { sekmeCubugu.remove(); sekmeCubugu = null; }
    if (baslikEl) baslikEl.parentElement.classList.remove('sekmeli');
  }
  /* Video sahneleri: oyunun açılışını yavaşlatmasın diye ilk video açılınca yüklenir */
  const VIDEO_SAHNE = 8;
  const VIDEO_YOL = ((document.currentScript && document.currentScript.src) || 'js/dosyapenceresi.js').replace(/dosyapenceresi\.js.*$/, 'video/');   // galeri ve test sayfaları başka klasörde
  let videoSozu = null;
  function videoYukle() {
    const betik = (ad) => new Promise((ok) => {
      const s = document.createElement('script'); s.src = VIDEO_YOL + ad + '.js';
      s.onload = () => ok(true); s.onerror = () => { videoSozu = null; ok(false); };   // internet koptuysa sonraki açılışta yeniden dener
      document.head.appendChild(s);
    });
    if (!videoSozu) videoSozu = (O.Video ? Promise.resolve(true) : betik('motor')).then((oldu) => (oldu ? Promise.all(Array.from({ length: VIDEO_SAHNE }, (_, i) => betik('sahne-' + (i + 1)))) : false));
    return videoSozu;
  }
  P.videoYukle = videoYukle;

  const yakinAdim = (simdi, yon) => { const l = A().yakin; return yon > 0 ? l.find((x) => x > simdi) || l[l.length - 1] : [...l].reverse().find((x) => x < simdi) || l[0]; };
  function aracCubugu() { const a = el('div', 'dx-arac'); a.setAttribute('role', 'toolbar'); a.setAttribute('aria-label', UY().araclar); return a; }
  const ayrac = () => el('i', 'dx-ayrac');
  function durumCubugu(...p) { const d = el('div', 'dx-durum'); p.forEach((x) => d.appendChild(typeof x === 'string' ? el('span', null, x) : x)); return d; }
  const sureYaz = (sn) => Math.floor(sn / 60) + ':' + String(Math.floor(sn % 60)).padStart(2, '0');
  const sureOku = (s) => { const p = String(s).split(':'); return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0) || 1; };
  function yerCubugu(ad) { const r = el('input', 'dx-yer'); r.type = 'range'; r.min = 0; r.max = 1000; r.value = 0; r.setAttribute('aria-label', ad); return r; }
  const yerYaz = (r, oran) => { r.value = Math.round(oran * 1000); r.style.setProperty('--oran', oran * 100 + '%'); };

  /* =====================================================================
     NOT DEFTERİ: gerçek yazı alanı. Yazılanlar sayfa açık kaldıkça hatırlanır.
     ===================================================================== */
  let notSekme = [], notEtkin = 0;
  let bekleyen = [];                       // pencere kapanınca kaydedilmemiş yeni yazılar burada bekler
  const taslak = Object.create(null);                       // { dosya adı: yazı } — kaydetmesen de bu oturumda durur
  const notAyar = { yakin: 100, kaydir: true, durum: true };
  let pano = '';                           // tarayıcı panoya izin vermezse kendi panomuz
  const notMetni = (o) => ((o.baslik && o.baslik !== o.ad ? [o.baslik, ''] : []).concat(o.satirlar || [])).join('\n');
  function notCiz(g) {
    const N = NM(), s = notSekme[notEtkin];
    sekmeKoy(notSekme.map((x) => ({ ad: x.ad, ikon: 'sayfa', nokta: x.metin !== x.kayitli })), notEtkin, {
      sec: (i) => { notEtkin = i; ciz(P._simdiki); },
      kapat: (i) => { const x = notSekme[i]; if (kayitsiz(x) && !x.sordu) { x.sordu = true; soyle(N.kapatSor); return; } notSekme.splice(i, 1); if (!notSekme.length) { if (gezginVar()) P.geri(); else P.kapat(); return; } if (notEtkin >= i && notEtkin > 0) notEtkin--; ciz(P._simdiki); },
      yeni: notYeni,
    });
    const cubuk = el('div', 'nd-menuler'), alan = el('textarea', 'dosya-notdefteri nd-alan'), durum = el('div', 'nd-durum');
    cubuk.setAttribute('role', 'menubar'); cubuk.setAttribute('aria-label', N.menuler);
    alan.setAttribute('aria-label', N.yazi); alan.spellcheck = false; alan.value = s.metin; alan.setAttribute('autocapitalize', 'off'); alan.setAttribute('autocomplete', 'off');
    // durum çubuğu
    const dYer = el('span'), dHarf = el('span'), dYuzde = el('span');
    durum.append(dYer, dHarf, el('span', 'nd-bosluk'), dYuzde, el('span', 'nd-genis', N.satirSonu), el('span', 'nd-genis', N.kod));
    const yaz = () => {
      const once = alan.value.slice(0, alan.selectionStart), st = once.split('\n'), sec = alan.selectionEnd - alan.selectionStart;
      dYer.textContent = O.Y.doldur(N.yer, { st: st.length, stn: st[st.length - 1].length + 1 });
      dHarf.textContent = O.Y.doldur(sec ? N.secili : N.harf, { s: sec, n: alan.value.length });
    };
    const noktala = () => { const x = sekmeCubugu && sekmeCubugu.querySelector('.etkin .dx-sekme-x'); if (x) x.classList.toggle('nokta', s.metin !== s.kayitli); };
    const bicim = () => {
      alan.style.fontSize = A().notBoy * notAyar.yakin / 100 + 'px';
      alan.classList.toggle('kaymaz', !notAyar.kaydir); alan.wrap = notAyar.kaydir ? 'soft' : 'off';
      durum.hidden = !notAyar.durum; dYuzde.textContent = O.Y.doldur(N.yuzde, { n: notAyar.yakin });
    };
    alan.addEventListener('input', () => { s.metin = alan.value; s.sordu = false; if (s.kaynak) taslak[s.kaynak] = s.metin; noktala(); yaz(); });
    ['keyup', 'click', 'select', 'focus'].forEach((x) => alan.addEventListener(x, yaz));
    const secimDinle = () => { if (document.activeElement === alan) yaz(); };
    document.addEventListener('selectionchange', secimDinle); temizlik.push(() => document.removeEventListener('selectionchange', secimDinle));
    // yazıya ekle (geri al çalışsın diye önce tarayıcının kendi komutu)
    const ekle = (y) => { alan.focus(); let oldu = false; try { oldu = document.execCommand(y ? 'insertText' : 'delete', false, y); } catch (e) { /* */ } if (!oldu) { alan.setRangeText(y, alan.selectionStart, alan.selectionEnd, 'end'); alan.dispatchEvent(new Event('input')); } yaz(); };
    const kopyala = (kes) => {
      const y = alan.value.slice(alan.selectionStart, alan.selectionEnd); if (!y) return;
      pano = y; alan.focus(); try { document.execCommand('copy'); } catch (e) { /* kendi panomuz yeter */ }
      if (kes) ekle('');
    };
    const yakinlas = (n) => { notAyar.yakin = n; bicim(); };
    const kaydet = () => {
      const yeniMi = !s.kaynak; if (yeniMi && O.Kalici.veri.masa.length >= O.AYARLAR.kalici.masaEnCok) { soyle(N.kaydedilmedi); return; }
      const k = s.kaynak || O.Kalici.kimlik();
      if (!O.Kalici.notYaz(k, s.metin)) { soyle(N.kaydedilmedi); return; }
      s.kayitli = s.metin; s.kaynak = k; taslak[k] = s.metin; noktala();
      if (!yeniMi) { O.SagTik.sahiplen(s.ad); soyle(N.kaydedildi); return; }
      s.ad = O.SagTik.masayaKoy({ ad: N.adsiz + '.txt', kaynak: k, tip: 'metin', bos: true, zaman: Date.now() });      // yeni sekme masaüstünde dosya olur
      ciz(P._simdiki); soyle(O.Y.doldur(N.masayaKaydedildi, { ad: s.ad }));
    };
    // bul satırı
    const bul = el('div', 'nd-bul'), kutu = el('input', 'nd-bul-yazi'), say = el('small'); bul.hidden = true;
    kutu.type = 'text'; kutu.maxLength = 40; kutu.placeholder = N.bulYer; kutu.setAttribute('aria-label', N.bulYer); say.setAttribute('role', 'status');
    const ara = (yon, bastan) => {
      const q = kutu.value.toLocaleLowerCase('tr'), m = alan.value.toLocaleLowerCase('tr'); if (!q) { say.textContent = ''; return; }
      const l = []; for (let i = m.indexOf(q); i >= 0; i = m.indexOf(q, i + q.length)) l.push(i);
      if (!l.length) { say.textContent = N.bulYok; return; }
      let i = bastan ? 0 : yon > 0 ? l.findIndex((x) => x > alan.selectionStart) : l.filter((x) => x < alan.selectionStart).length - 1;
      if (i < 0) i = yon > 0 ? 0 : l.length - 1;
      say.textContent = (i + 1) + ' / ' + l.length;
      // seçimin göründüğünden emin olmak için odak bir an yazıya gider, sonra kutuya döner
      alan.focus({ preventScroll: true }); alan.setSelectionRange(l[i], l[i] + q.length); yaz();
      const satir = alan.value.slice(0, l[i]).split('\n').length; alan.scrollTop = Math.max(0, (satir - 3) * parseFloat(alan.style.fontSize) * 1.6);
      kutu.focus({ preventScroll: true });
    };
    const bulAc = () => { bul.hidden = false; kutu.focus(); kutu.select(); };
    const bulKapat = () => { bul.hidden = true; alan.focus(); };
    kutu.addEventListener('input', () => ara(1, true));
    kutu.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ara(e.shiftKey ? -1 : 1); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); bulKapat(); } });
    bul.append(kutu, say, dugme('dx-tus', 'yukari', N.onceki, () => ara(-1)), dugme('dx-tus dx-asagi', 'yukari', N.sonraki, () => ara(1)), dugme('dx-tus', 'carpi', N.bulKapat, bulKapat));

    const secVar = () => alan.selectionEnd > alan.selectionStart;
    const men = (ad, f) => { const b = el('button', 'nd-menu-tus', ad); b.type = 'button'; b.setAttribute('role', 'menuitem'); cubuk.appendChild(menuDugmesi(b, f)); };
    men(N.dosya, () => [{ ad: N.yeniSekme, f: notYeni }, { ad: N.kaydet, kisa: 'Ctrl+S', f: kaydet }, null, { ad: N.yazdir, f: () => soyle(N.yazici) }, null, { ad: N.kapat, kisa: 'Esc', f: () => P.kapat() }]);
    men(N.duzen, () => { const v = secVar(); return [{ ad: N.geriAl, kisa: 'Ctrl+Z', f: () => { alan.focus(); try { document.execCommand('undo'); } catch (e) { /* */ } } }, null,
      { ad: N.kes, kisa: 'Ctrl+X', kapali: !v, f: () => kopyala(true) }, { ad: N.kopyala, kisa: 'Ctrl+C', kapali: !v, f: () => kopyala(false) }, { ad: N.yapistir, kisa: 'Ctrl+V', f: () => { if (pano) ekle(pano); else soyle(N.panoYok); } }, null,
      { ad: N.bul, kisa: 'Ctrl+F', f: bulAc }, { ad: N.hepsi, kisa: 'Ctrl+A', f: () => { alan.focus(); alan.select(); yaz(); } }, { ad: N.saat, kisa: 'F5', f: saatEkle }]; });
    men(N.gorunum, () => [{ ad: N.yakin, kisa: 'Ctrl +', f: () => yakinlas(yakinAdim(notAyar.yakin, 1)) }, { ad: N.uzak, kisa: 'Ctrl -', f: () => yakinlas(yakinAdim(notAyar.yakin, -1)) }, { ad: N.varsayilan, kisa: 'Ctrl 0', f: () => yakinlas(100) }, null,
      { ad: N.kaydir, isaretli: notAyar.kaydir, f: () => { notAyar.kaydir = !notAyar.kaydir; bicim(); } }, { ad: N.durum, isaretli: notAyar.durum, f: () => { notAyar.durum = !notAyar.durum; bicim(); } }]);
    function saatEkle() { const d = new Date(), i = (n) => String(n).padStart(2, '0'); ekle(i(d.getHours()) + ':' + i(d.getMinutes()) + ' ' + i(d.getDate()) + '.' + i(d.getMonth() + 1) + '.' + d.getFullYear()); }
    cubuk.addEventListener('keydown', (e) => { const y = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!y || menuEl) return; const l = [...cubuk.children], i = l.indexOf(document.activeElement); l[(i + y + l.length) % l.length].focus(); e.stopPropagation(); });
    alan.addEventListener('wheel', (e) => { if (e.ctrlKey) { e.preventDefault(); yakinlas(yakinAdim(notAyar.yakin, e.deltaY < 0 ? 1 : -1)); } }, { passive: false });
    tusIsle = (e) => {
      if (e.key === 'F5') { saatEkle(); return true; }
      if (!e.ctrlKey && !e.metaKey) return false;
      const t = e.key.toLowerCase();
      if (t === 's') kaydet(); else if (t === 'f') bulAc(); else if (t === '+' || t === '=') yakinlas(yakinAdim(notAyar.yakin, 1)); else if (t === '-') yakinlas(yakinAdim(notAyar.yakin, -1)); else if (t === '0') yakinlas(100); else return false;
      return true;
    };
    g.append(cubuk, bul, alan, durum);
    bicim(); alan.setSelectionRange(0, 0); yaz();
    return alan;
  }
  function notYeni() {
    notSekme.push({ ad: NM().adsiz, kaynak: null, metin: '', kayitli: '' }); notEtkin = notSekme.length - 1;
    ciz(P._simdiki); const a = govde.querySelector('.nd-alan'); if (a) a.focus();
  }

  /* ---------- Öteki dosya türleri ---------- */
  const CIZ = P.CIZ = {
    belge(o, g) {   // yazı uygulaması: biçim çubuğu, kâğıt, durum çubuğu
      const U2 = UY(), arac = aracCubugu(), zemin = el('div', 'dx-zemin'), sayfa = el('div', 'dosya-sayfa');
      sayfa.appendChild(el('h2', null, o.baslik));
      o.cumleler.forEach((c) => sayfa.appendChild(el('p', null, c)));
      let boy = 100;
      // seçili paragraf varsa ona, yoksa bütün paragraflara
      const hedef = () => {
        const s = window.getSelection(), l = [...sayfa.children]; if (!s.rangeCount || s.isCollapsed) return l.slice(1);
        const h = l.filter((x) => s.containsNode(x, true)); return h.length ? h : l.slice(1);
      };
      const bicim = (ikon, ad, sinif, f) => {
        const b = dugme('dx-tus', ikon, ad, () => { if (f) { f(); return; } const h = hedef(), ac = !h.every((x) => x.classList.contains(sinif)); h.forEach((x) => x.classList.toggle(sinif, ac)); b.setAttribute('aria-pressed', String(ac)); });
        if (!f) b.setAttribute('aria-pressed', 'false');
        b.addEventListener('mousedown', (e) => e.preventDefault());   // yazıdaki seçim kaybolmasın
        arac.appendChild(b);
      };
      const yuzde = el('span');
      const boyla = (y) => { boy = Math.max(70, Math.min(200, yakinAdim(boy, y))); sayfa.style.fontSize = boy + '%'; yuzde.textContent = '%' + boy; };
      bicim('g-kalin', U2.kalin, 'bk'); bicim('g-italik', U2.italik, 'bi'); bicim('g-alti', U2.alti, 'ba'); arac.appendChild(ayrac());
      const yasla = (orta) => () => hedef().forEach((x) => x.classList.toggle('bo', orta));
      bicim('g-sola', U2.sola, '', yasla(false)); bicim('g-orta', U2.orta, '', yasla(true)); arac.appendChild(ayrac());
      bicim('g-kucult', U2.kucult, '', () => boyla(-1)); bicim('g-buyut', U2.buyut, '', () => boyla(1));
      yuzde.textContent = '%100';
      const sozcuk = [o.baslik].concat(o.cumleler).join(' ').split(/\s+/).filter(Boolean).length;
      zemin.appendChild(sayfa);
      g.append(arac, zemin, durumCubugu(U2.sayfa, O.Y.doldur(U2.sozcuk, { n: sozcuk }), U2.dil, el('span', 'dx-esnek'), yuzde));
    },
    yazi(o, g) {
      const k = o.kimlik || o.kaynak || o.ad;
      notSekme = bekleyen.filter((x) => notSekme.indexOf(x) < 0).concat(notSekme); bekleyen = [];
      let i = notSekme.findIndex((x) => x.kaynak === k);
      if (!o._eklendi || i < 0) {   // açılan dosya bir sekme olur; zaten açıksa ona geçilir
        if (i < 0) {
          const n = O.Kalici.not(k), m = n === null ? notMetni(o) : n; notSekme.push({ ad: o.ad, kaynak: k, metin: k in taslak ? taslak[k] : m, kayitli: m });
          if (notSekme.length > A().sekmeEnCok) { const e = notSekme.findIndex((x, n) => n < notSekme.length - 1 && !kayitsiz(x)); if (e >= 0) notSekme.splice(e, 1); }
          i = notSekme.length - 1;
        }
        notEtkin = i; o._eklendi = true;
      }
      notCiz(g);
    },
    resim(o, g) {
      const U2 = UY(), arac = aracCubugu(), zemin = el('div', 'dx-zemin dx-resim');
      const cv = el('canvas', 'dosya-tuval'); cv.width = 640; cv.height = 400;
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', o.ad);
      resimCiz(cv, o, () => { cv.hidden = true; zemin.appendChild(el('p', 'dosya-ipucu', T().acilmadi)); }, () => boyutYaz());
      let yakin = 100, aci = 0, ayna = 1;
      const yuzde = el('span');
      const uygula = () => { cv.style.transform = 'scale(' + ayna * yakin / 100 + ',' + yakin / 100 + ') rotate(' + aci * ayna + 'deg)'; yuzde.textContent = '%' + yakin; zemin.classList.toggle('yakin', yakin > 100); };
      const yak = (y) => { yakin = yakinAdim(yakin, y); uygula(); };
      const sigdir = () => { yakin = 100; aci = 0; ayna = 1; uygula(); };
      const dondur = () => { aci += 90; if (aci % 180 && yakin === 100) yakin = 80; uygula(); };   // yan dönünce taşmasın
      const gec = (y) => {   // klasördeki öteki fotoğraflar arasında gez
        const l = fotolar(), i = l.findIndex((a) => ayniFoto(a) === ayniFoto(o.kaynak || o.ad));
        if (l.length < 2) return;
        P._ac(l[i < 0 ? o.tohum % l.length : (i + y + l.length) % l.length], 'resim');
        const b = govde.querySelector(y < 0 ? '.dx-onceki' : '.dx-sonraki'); if (b) b.focus({ preventScroll: true });
      };
      arac.append(dugme('dx-tus dx-onceki', 'g-onceki', U2.oncekiFoto, () => gec(-1)), dugme('dx-tus dx-sonraki', 'g-sonraki', U2.sonrakiFoto, () => gec(1)), ayrac(),
        dugme('dx-tus', 'g-yakin', U2.yakin, () => yak(1)), dugme('dx-tus', 'g-uzak', U2.uzak, () => yak(-1)), ayrac(),
        dugme('dx-tus', 'g-dondur', U2.dondur, dondur), dugme('dx-tus', 'g-ayna', U2.ayna, () => { ayna = -ayna; uygula(); }), ayrac(), dugme('dx-tus yazili', 'g-sigdir', U2.sigdir, sigdir, true));
      zemin.appendChild(cv); uygula();
      const kb = 180 + o.tohum % 2600;
      const boyutYazi = el('span'), boyutYaz = () => { boyutYazi.textContent = O.Y.doldur(U2.resimBoyut, { w: cv.width, h: cv.height }); };
      boyutYaz();
      g.append(arac, zemin, durumCubugu(boyutYazi, kb.toLocaleString('tr-TR') + ' KB', el('span', 'dx-esnek'), yuzde));
      tusIsle = (e) => { if (e.key === 'ArrowRight') gec(1); else if (e.key === 'ArrowLeft') gec(-1); else if (e.key === '+' || e.key === '=') yak(1); else if (e.key === '-') yak(-1); else if (e.key === '0') sigdir(); else if (e.key.toLowerCase() === 'r' && !e.ctrlKey) dondur(); else return false; return true; };
    },
    sunum(o, g) {   // solda küçük slaytlar, ortada açık slayt
      const U2 = UY(), sl = [{ baslik: o.baslik, madde: T().sunumKapak }].concat(o.slaytlar);
      let i = 0;
      const orta = el('div', 'dx-sunum'), seri = el('div', 'dx-slaytlar'), sag = el('div', 'dx-zemin'), kutu = el('div', 'dosya-slayt'), b = el('h2'), m = el('p'), say = el('span');
      seri.setAttribute('role', 'group'); seri.setAttribute('aria-label', U2.slaytlar);
      const kucuk = sl.map((x, n) => {
        const k = el('button', 'dx-kucuk'); k.type = 'button'; k.setAttribute('aria-label', O.Y.doldur(U2.slayt, { n: n + 1, t: sl.length }) + ': ' + x.baslik);
        const r = el('span', 'dx-kucuk-resim'); r.append(el('b', null, x.baslik), el('small', null, x.madde)); k.append(el('i', null, String(n + 1)), r);
        k.addEventListener('click', () => git(n)); seri.appendChild(k); return k;
      });
      kutu.append(b, m); sag.appendChild(kutu);
      const geri = dugme('dx-tus yazili', 'geri', T().onceki, () => git(i - 1), true), ileri = dugme('dx-tus yazili ters', 'ileri', T().sonraki, () => git(i + 1), true);
      function git(n) {
        if (n < 0 || n >= sl.length) return; i = n;
        b.textContent = sl[i].baslik; m.textContent = sl[i].madde; kutu.classList.toggle('kapak', i === 0);
        say.textContent = O.Y.doldur(U2.slayt, { n: i + 1, t: sl.length });
        geri.disabled = i === 0; ileri.disabled = i === sl.length - 1;
        kucuk.forEach((k, n2) => { k.classList.toggle('secili', n2 === i); if (n2 === i) k.setAttribute('aria-current', 'true'); else k.removeAttribute('aria-current'); });
        const s = kucuk[i]; if (seri.scrollHeight > seri.clientHeight) seri.scrollTop = s.offsetTop - seri.clientHeight / 2 + s.offsetHeight / 2; if (seri.scrollWidth > seri.clientWidth) seri.scrollLeft = s.offsetLeft - seri.clientWidth / 2 + s.offsetWidth / 2;
      }
      tusIsle = (e) => { const y = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!y) return false; git(i + y); return true; };
      const alt = durumCubugu(say, el('span', 'dx-esnek')); alt.append(geri, ileri); alt.classList.add('tuslu');
      orta.append(seri, sag); g.append(orta, alt); git(0);
    },
    tablo(o, g) {   // hesap tablosu: hücre adı + içerik satırı, harfli sütunlar, seçilebilen hücreler, alt toplam
      const U2 = UY(), W = o.kolonlar.length, veri = [o.kolonlar].concat(o.satirlar), sayi = (h) => typeof h === 'number';
      const yaz = (h) => (sayi(h) ? String(h).replace('.', ',') : String(h));   // ondalık ayracı virgül (Türkçe)
      const harf = (n) => String.fromCharCode(65 + n), bosSatir = Math.max(3, 12 - veri.length), bosSutun = Math.max(1, 6 - W);
      const ust = el('div', 'dx-formul'), hucre = el('output', 'dx-hucre'), fx = el('i', null, 'fx'), icerik = el('output', 'dx-icerik');
      hucre.setAttribute('aria-label', U2.hucre); icerik.setAttribute('aria-label', U2.formul); ust.append(hucre, fx, icerik);
      const sar = el('div', 'dosya-tablo-sar'), t = el('table', 'dosya-tablo'), hr = el('tr'); hr.appendChild(el('th', 'dosya-satno', ''));
      for (let x = 0; x < W + bosSutun; x++) hr.appendChild(el('th', null, harf(x)));
      const thead = el('thead'), tb = el('tbody'); thead.appendChild(hr);
      const kutular = [];
      for (let y = 0; y < veri.length + bosSatir; y++) {
        const tr = el('tr', y === 0 ? 'ilk' : null); tr.appendChild(el('th', 'dosya-satno', String(y + 1)));
        for (let x = 0; x < W + bosSutun; x++) { const v = veri[y] ? veri[y][x] : undefined, td = el('td', sayi(v) ? 'sayi' : null, v == null ? '' : yaz(v)); td.dataset.y = y; td.dataset.x = x; td.tabIndex = -1; tr.appendChild(td); (kutular[y] = kutular[y] || []).push(td); }
        tb.appendChild(tr);
      }
      t.append(thead, tb); sar.appendChild(t);
      const ozet = el('span', null, U2.secHucre); let sy = 0, sx = 0;
      const sec = (y, x, odak) => {
        if (!kutular[y] || !kutular[y][x]) return;
        const eski = kutular[sy][sx]; eski.classList.remove('secili'); eski.tabIndex = -1; sy = y; sx = x;
        t.querySelectorAll('th.secili').forEach((h) => h.classList.remove('secili'));
        const td = kutular[y][x]; td.classList.add('secili'); td.tabIndex = 0; hr.children[x + 1].classList.add('secili'); tb.children[y].firstChild.classList.add('secili');
        hucre.textContent = harf(x) + (y + 1); icerik.textContent = td.textContent;
        const l = o.satirlar.map((s) => s[x]).filter(sayi), top = l.reduce((a, n) => a + n, 0), bic = (n) => n.toLocaleString('tr-TR', { maximumFractionDigits: 2 });
        ozet.textContent = l.length ? O.Y.doldur(U2.ozetSayi, { o: bic(top / l.length), n: l.length, t: bic(top) }) : U2.ozetYok;
        if (odak) td.focus();
      };
      tb.addEventListener('click', (e) => { const td = e.target.closest('td'); if (td) sec(+td.dataset.y, +td.dataset.x, true); });
      tusIsle = (e) => { const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], Enter: [1, 0] }[e.key]; if (!d || (e.key === 'Enter' && !tb.contains(document.activeElement))) return false; sec(sy + d[0], sx + d[1], true); return true; };
      // Tablo pencereden genişse "yana kaydır" ipucu göster (kaydırınca ya da genişlik yetince kaybolur)
      const ipucu = el('div', 'dosya-tablo-ipucu', '↔ ' + T().tabloKaydir);
      const ipucuGuncelle = () => {
        const dolu = kutular[0][W - 1], tasiyor = dolu.offsetLeft + dolu.offsetWidth > sar.clientWidth + 12;   // boş sütunlar taşsa da olur
        ipucu.hidden = !tasiyor || sar.scrollLeft > 8;
      };
      sar.addEventListener('scroll', ipucuGuncelle, { passive: true });
      window.addEventListener('resize', ipucuGuncelle); window.addEventListener('orientationchange', ipucuGuncelle);
      let gozlem = null;
      if (typeof ResizeObserver === 'function') { gozlem = new ResizeObserver(ipucuGuncelle); gozlem.observe(sar); }
      const zm = setTimeout(ipucuGuncelle, 60);
      temizlik.push(() => { clearTimeout(zm); window.removeEventListener('resize', ipucuGuncelle); window.removeEventListener('orientationchange', ipucuGuncelle); if (gozlem) gozlem.disconnect(); });
      const alt = el('div', 'dx-sayfalar'), s1 = el('span', 'secili', U2.sayfaAd); alt.append(s1, dugme('dx-tus', 'g-arti', U2.yeniSayfa, () => soyle(U2.sayfaSaka)), el('b', null, o.baslik));
      g.append(ust, sar, ipucu, alt, durumCubugu(ozet)); sec(0, 0);
      ozet.textContent = U2.secHucre;
    },
    muzik(o, g) {
      const U2 = UY(), k = el('div', 'dosya-muzik'), ust = el('div', 'dx-calar'), sol = el('div', 'dx-kapak');
      sol.append(el('div', 'dosya-plak'), el('div', 'dosya-sarki', o.sarki), el('div', 'dosya-sanatci', o.sanatci), el('div', 'dosya-album', o.album));
      const soz = el('div', 'dosya-sozler'); soz.appendChild(el('h3', null, U2.sozler));
      const satirlar = o.sozler.map((s) => soz.appendChild(el('div', 'dosya-soz', s)));
      ust.append(sol, soz);
      // Ezgi, çubuk, süre etiketi ve söz satırı tek bir saatten ilerler (ezgi: sarki.js)
      const sarki = O.Sarki.kur(o), SON = sarki.sure, ADIM_MS = 60, ONDEN = 0.16;
      let son = 0, planli = 0, kis = 0;
      const alt = el('div', 'dx-oynatici'), yer = yerCubugu(U2.konum), gecenYazi = el('span', 'dosya-sure', '0:00'), kalan = el('span', 'dosya-sure', sureYaz(SON));
      let gecen = 0, aktif = -2, calan = false, tekrar = false;
      const guncelle = () => {
        const oran = Math.min(1, gecen / SON);
        let yeni = -1; if (oran < 1 && gecen > 0) sarki.baslar.forEach((b, j) => { if (gecen >= b) yeni = j; });
        if (yeni !== aktif) {
          aktif = yeni; satirlar.forEach((s2, j) => s2.classList.toggle('aktif', j === aktif));
          if (calan && aktif >= 0) { const u = ust.getBoundingClientRect(), r = satirlar[aktif].getBoundingClientRect(); if (r.bottom > u.bottom - 24 || r.top < u.top) ust.scrollTop += r.top - u.top - u.height * 0.55; }   // söylenen satır hep görünsün
        }
        yerYaz(yer, oran); gecenYazi.textContent = sureYaz(SON * oran);
      };
      const tus = dugme('dx-cal', 'g-cal', U2.cal, () => (calan ? durdur() : cal()));
      const tusYaz = () => { tus.textContent = ''; ikonKoy(tus, calan ? 'g-dur' : 'g-cal'); tus.title = calan ? U2.dur : U2.cal; tus.setAttribute('aria-label', tus.title); k.classList.toggle('calan', calan); };
      function durdur() { calan = false; clearInterval(zamanlayici); if (O.Ses && O.Ses.muzikKis) O.Ses.muzikKis(0.1, 0.05, true); tusYaz(); }
      function cal() {
        if (gecen >= SON) gecen = 0;   // şarkı bitmişti: baştan
        calan = true; tusYaz(); clearInterval(zamanlayici); guncelle();
        son = performance.now(); planli = gecen; kis = 0;
        zamanlayici = setInterval(() => {
          const an = performance.now(), dt = Math.min(0.5, (an - son) / 1000); son = an;
          gecen += dt; kis -= dt;
          if (kis <= 0 && O.Ses && O.Ses.muzikKis) { kis = 1.5; O.Ses.muzikKis(2.5, 0.02); }   // oyunun müziği susar, şarkı duyulur
          if (gecen >= SON && tekrar) { gecen = 0; planli = 0; }
          O.Sarki.cal(sarki, planli, gecen + ONDEN, gecen); planli = Math.max(planli, gecen + ONDEN);
          guncelle(); if (gecen >= SON) durdur();
        }, ADIM_MS);
      }
      yer.addEventListener('input', () => { gecen = planli = yer.value / 1000 * SON; guncelle(); });
      const tk = dugme('dx-tus', 'g-tekrar', U2.tekrar, () => { tekrar = !tekrar; tk.setAttribute('aria-pressed', String(tekrar)); }); tk.setAttribute('aria-pressed', 'false');
      const satir = el('div', 'dx-yer-satir'), tuslar = el('div', 'dx-tuslar'); satir.append(gecenYazi, yer, kalan);
      tuslar.append(dugme('dx-tus', 'g-basa', U2.basa, () => { gecen = planli = 0; guncelle(); }), tus, tk);
      alt.append(satir, tuslar); k.append(ust, alt); g.appendChild(k);
      tusIsle = (e) => { if (e.key !== ' ' || e.target.tagName === 'BUTTON') return false; tus.click(); return true; };
    },
    /* Video: js/video/ içindeki çizgi filmler. Kareler oynadıkça çizilir; dosyalar ilk video açılınca yüklenir. */
    video(o, g) {
      const U2 = UY(), kap = el('div', 'dosya-video'), cv = el('canvas', 'dosya-tuval'), c = cv.getContext('2d');
      const kat = (window.devicePixelRatio || 1) > 1.4 ? 2 : 1.5; cv.width = 640 * kat; cv.height = 360 * kat;
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', o.baslik + '. ' + o.ozet);
      const cer = el('div', 'dx-perde'); cer.appendChild(cv);
      const oynat = dugme('dosya-oynat', 'g-cal', U2.cal, () => cal());
      const cubuk = el('div', 'dx-video-cubuk'), yer = yerCubugu(U2.videoKonum), sure = el('span', 'dosya-sure');
      const kucukTus = dugme('dx-tus', 'g-cal', U2.cal, () => (calan ? durdur() : cal()));
      const sade = !!(O.Efekt && O.Efekt.azaltilmis());
      let film = null, SON = sureOku(o.sure), gecen = 0, calan = false, basladi = false, kare = 0, onceki = 0, bitti = false, kis = 0;
      const guncelle = () => { yerYaz(yer, Math.min(1, gecen / SON)); sure.textContent = sureYaz(gecen) + ' / ' + sureYaz(SON); };
      const goster = () => { if (film) O.Video.ciz(o.film, c, basladi ? gecen : film.kapak, sade); guncelle(); };
      const tusYaz = () => { kucukTus.textContent = ''; ikonKoy(kucukTus, calan ? 'g-dur' : 'g-cal'); kucukTus.title = calan ? U2.dur : U2.cal; kucukTus.setAttribute('aria-label', kucukTus.title); kap.classList.toggle('oynuyor', calan); oynat.hidden = calan || !film; };
      function durdur() { calan = false; cancelAnimationFrame(kare); tusYaz(); }
      function cal() {
        if (!film || calan) return;
        if (!basladi || gecen >= SON) gecen = 0;
        basladi = calan = true; onceki = 0; tusYaz(); kare = requestAnimationFrame(adim);
      }
      function adim(an) {
        if (!calan) return;
        const dt = onceki ? Math.min(0.1, (an - onceki) / 1000) : 0; onceki = an;
        const ilk = gecen; gecen = Math.min(SON, gecen + dt);
        if (dt) O.Video.sesler(o.film, ilk, gecen);
        if ((kis -= dt) <= 0 && O.Ses && O.Ses.muzikKis) { kis = 1.5; O.Ses.muzikKis(2.5, 0.05); }   // oyunun müziği filmin sesini bastırmasın
        goster();
        if (gecen >= SON) durdur(); else kare = requestAnimationFrame(adim);
      }
      yer.addEventListener('input', () => { basladi = true; gecen = yer.value / 1000 * SON; goster(); });
      cv.addEventListener('click', () => (calan ? durdur() : cal()));
      temizlik.push(() => { bitti = true; durdur(); });
      cubuk.append(kucukTus, yer, sure); kap.append(cer, oynat, cubuk); g.appendChild(kap); tusYaz(); guncelle();
      const bilgi = el('div', 'dosya-video-bilgi'); bilgi.append(el('b', null, o.baslik), el('p', null, o.ozet)); g.appendChild(bilgi);
      tusIsle = (e) => { if (e.key !== ' ' || e.target.tagName === 'BUTTON') return false; kucukTus.click(); return true; };
      videoYukle().then(() => {
        if (bitti) return;
        film = O.Video && O.Video.al(o.film);
        if (!film) { const y = el('p', 'dosya-ipucu', T().acilmadi); y.setAttribute('role', 'status'); bilgi.appendChild(y); return; }
        SON = film.sn; tusYaz(); goster();
        if (!sade) cal();           // çift tıklayınca kendi başlar; hareket azaltılmışsa oynat tuşunu bekler
      });
    },
    klasor(o, g) { O.Gezgin.ciz(o, g); },
    arsiv(o, g) { O.Gezgin.ciz(o, g); },
    program(o, g) {   // ileti kutusu: solda işaret, sağda yazı, altta gri şeritte "Tamam"
      const k = el('div', 'dosya-program'), y = el('div');
      if (O.Ikon) k.appendChild(O.Ikon.yap('hata'));
      y.append(el('div', 'dosya-prog-baslik', o.baslik), el('div', 'dosya-prog-mesaj', o.mesaj));
      k.appendChild(y);
      const dip = el('div', 'dosya-prog-dip'), tamam = el('button', 'tus tus-birincil', T().tamam);
      tamam.addEventListener('click', () => (gezginVar() ? P.geri() : P.kapat()));
      dip.appendChild(tamam); g.append(k, dip);
    },
    yok(o, g) { g.appendChild(el('p', 'dosya-ipucu dx-yok', T().acilmadi)); },
  };

  const GC_IKON = { bilgisayar: 'goruntu', copkutusu: 'k-cop', klasor: 'klasor', arsiv: 'klasor', resim: 'k-resim', muzik: 'k-muzik', video: 'k-video' };
  const gezgindeMi = (o) => !!o && (o.tur === 'klasor' || o.tur === 'arsiv');
  const gezginVar = () => !gezgindeMi(P._simdiki) && !!O.Gezgin && O.Gezgin.acik();   // bu dosya gezginden mi açıldı
  function ciz(o) {
    clearInterval(zamanlayici); temizle(); menuKapat(); soyleSil(); tusIsle = null;
    govde.textContent = '';
    govde.scrollTop = 0;
    const pen = govde.closest('.pencere');
    if (pen) pen.setAttribute('data-tur', o.tur);      // görünüş türe göre değişir (masaustu.css, gezgin.css)
    sekmeKaldir();
    baslikEl.textContent = o.ad;
    (CIZ[o.tur] || CIZ.yok)(o, govde);
    const simge = document.getElementById('dosyaSimge');
    if (simge) simgeKoy(simge, o.ad, 16, o.tip === 'giris' ? 'klasor' : o.tip);
    const gc = document.querySelector('#gorevCubugu [data-uyg="dosya"] use');   // görev çubuğundaki düğme de ne açıksa onu göstersin
    if (gc) gc.setAttribute('href', '#ik-' + (GC_IKON[o.tip] || GC_IKON[o.tur] || 'sayfa'));
    geriTus.hidden = !gezginVar();   // klasörde geri düğmesi gezinme satırındadır
  }

  Object.assign(P, { el, simgeKoy, ikonKoy, dugme, menuAc, menuKapat, menuDugmesi, soyle, sekmeKoy, ayrac });
  P.temizlikEkle = (f) => temizlik.push(f);
  P.tuslar = (f) => { tusIsle = f; };
  /* İçeriği çiz (gezgin konum değiştirince de bunu çağırır) */
  P.goster = function (o) { P._simdiki = o; ciz(o); };

  /* Klasörün içindeki bir dosyayı aç (geri tuşuyla dönülür) */
  P.icinde = function (ad) { P._ac(ad, O.Simgeler.tipBul(ad)); };
  /* Gezginin sol bölmesinden: "Bu bilgisayar"ın altındaki bildik klasör ya da çöp kutusu */
  P.yandan = function (ad, tip) { O.Gezgin.git(O.Gezgin.konum(ad, tip)); };
  P._ac = function (ad, tip, oge) {
    if (tip === 'copkutusubos') tip = 'copkutusu';
    if (tip === 'klasor' || tip === 'arsiv' || tip === 'copkutusu' || tip === 'bilgisayar') { O.Gezgin.git(oge ? O.Gezgin.konum(ad, tip, null, oge.kaynak, oge.bos) : O.Gezgin.konum(ad, tip)); return; }
    P.dosyaAc(oge || { ad, kaynak: ad, tip });
  };
  /* Bir öğeyi kendi uygulamasında aç. kaynak: içeriğin geldiği asıl ad (dosya yeniden adlandırılmış olabilir) */
  P.dosyaAc = function (oge) {
    const o = oge.bos ? { tur: 'yazi', ad: oge.ad, satirlar: [] } : D().icerik(oge.kaynak || oge.ad, oge.tip);
    o.ad = oge.ad; o.kaynak = oge.kaynak || oge.ad; o.tip = oge.tip; o.kimlik = oge.kimlik;
    if (gezgindeMi(o)) { O.Gezgin.git(O.Gezgin.konum(oge.ad, o.tur === 'arsiv' ? 'arsiv' : 'klasor')); return; }
    P.goster(o);
  };
  const kayitsiz = (s) => !s.kaynak && s.metin !== s.kayitli;       // hiç kaydedilmemiş yeni yazı
  function sifirla() {
    notSekme.forEach((s) => { if (kayitsiz(s) && bekleyen.indexOf(s) < 0) bekleyen.push(s); });   // Not Defteri yeniden açılınca yerinde olsun
    notSekme = []; notEtkin = 0; if (O.Gezgin) O.Gezgin.sifirla(); P._simdiki = null;
  }
  /* Simge durumuna küçültürken: açık dosya, sekmeler ve gezinme geçmişi geri açılınca aynen gelsin (pencere.js) */
  P.sakla = () => ({ simdiki: P._simdiki, notSekme, notEtkin, gezgin: O.Gezgin.sakla() });

  /* Oyunu durdurup pencereyi aç */
  P.ac = function (ad, tip, oge, durum) {
    const K = O.Cekirdek, U = O.Arayuz;
    if (!govde) P.hazirla();
    if (U.acikEkran === 'dosya') return;
    sifirla();
    durdurduk = K.durum !== 'menu' && !K.duraklatildi;   // menüdeki masaüstünde durdurulacak oyun yok
    if (durdurduk) {
      K.duraklatildi = true;
      document.body.classList.add('duraklatildi');
      O.Masaustu.kutu.aktif = false; O.Masaustu.basili = null;
      if (O.Cop.tusGizle) O.Cop.tusGizle();
    }
    if (durum && durum.simdiki) { notSekme = durum.notSekme; notEtkin = durum.notEtkin; O.Gezgin.sakla(durum.gezgin); P.goster(durum.simdiki); } else P._ac(ad, tip, oge);
    U.ekranGoster('dosya', { odaksiz: true });
    // odak içeride başlar: dosya listesi ya da yazı alanı (telefonda klavye fırlamasın diye yazı alanı hariç)
    setTimeout(() => {
      if (U.acikEkran !== 'dosya') return;
      const dokunmatik = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      const h = govde.querySelector('.gez-liste [tabindex="0"]') || govde.querySelector('.gez-liste' + (dokunmatik ? '' : ', .nd-alan')) || document.getElementById('dosyaKapat');
      h.focus({ preventScroll: true });
    }, 60);
    if (O.Basarim && O.Basarim.olay) O.Basarim.olay('dosyaAcildi', { tur: P._simdiki.tur });
  };

  P.kapat = function () {
    const K = O.Cekirdek, U = O.Arayuz;
    if (U.acikEkran !== 'dosya') return;
    clearInterval(zamanlayici); temizle(); menuKapat(); soyleSil(); tusIsle = null;
    U.ekranGizle('dosya');
    sifirla();
    if (durdurduk) { durdurduk = false; K.devam(); }
  };
  /* Çarpı ve Esc: klasörden açılan dosya kapanınca klasör geri gelir. Oyunun ortasında pencere tümüyle kapanır, oyuna dönülür. */
  P.carpi = function () { if (O.Cekirdek.durum === 'menu' && gezginVar()) P.geri(); else P.kapat(); };
  /* Dosyadan gezgine, gezginde bir önceki klasöre dön */
  P.geri = function () {
    if (gezginVar()) { P.goster(O.Gezgin.simdiki()); return; }
    if (O.Gezgin && gezgindeMi(P._simdiki)) O.Gezgin.geri();
  };

  P.hazirla = function () {
    govde = document.getElementById('dosyaGovde');
    baslikEl = document.getElementById('dosyaBaslikYazi');
    geriTus = document.getElementById('dosyaGeri');
    geriTus.setAttribute('aria-label', T().geri); geriTus.title = T().geri;
    geriTus.textContent = ''; if (O.Ikon) geriTus.appendChild(O.Ikon.yap('geri')); else geriTus.textContent = '←';
    const kapat = document.getElementById('dosyaKapat');
    kapat.setAttribute('aria-label', T().kapat); kapat.title = T().kapat;
    kapat.addEventListener('click', P.carpi);
    geriTus.addEventListener('click', P.geri);
    const ekran = document.getElementById('ekran-dosya');
    // dışarı basınca önce açık menü, sonra pencere kapanır
    document.addEventListener('pointerdown', (e) => {
      if (!menuEl || menuEl.contains(e.target) || (menuDonus && menuDonus.contains && menuDonus.contains(e.target))) return;
      menuKapat(); if (e.target.id === 'ekran-dosya') e.stopPropagation();
    }, true);
    window.addEventListener('resize', () => menuKapat());
    ekran.addEventListener('pointerdown', (e) => { if (e.target.id === 'ekran-dosya') P.kapat(); });
    document.addEventListener('keydown', (e) => {
      if (!tusIsle || !ekran.classList.contains('acik') || (document.activeElement !== document.body && !ekran.contains(document.activeElement))) return;
      if (e.target.matches && e.target.matches('input:not([type="range"])') && !(e.ctrlKey && e.key.toLowerCase() === 's')) return;   // arama ve ad kutuları kendi işine baksın
      if (tusIsle(e)) { e.preventDefault(); e.stopPropagation(); }
    });
  };

  /* Galeri / test için: oyunu durdurmadan doğrudan çiz */
  P.onizle = function (ad, tip) {
    if (!govde) P.hazirla();
    sifirla(); durdurduk = false; P._ac(ad, tip);
    if (O.Arayuz && O.Arayuz.acikEkran !== 'dosya') O.Arayuz.ekranGoster('dosya');   // pencere de görünsün
  };
})(window.Oyun);
