/* =====================================================================
   Masaüstü Kaosu – GÖREV ÇUBUĞU PANELLERİ
   Köşedeki simgelere basınca açılan küçük pencereler (gizli simgeler kutusunun içi kabuk.js'te):
     - Hızlı ayarlar (ağ, ses, pil): Ayarlar'daki gerçek düğmeleri açıp kapatır
     - Takvim ve bildirimler (saat, zil): bu oturumda çıkan bildirimler ve ay takvimi
   Yalnızca menüde açılır. Oyun sırasında ses düğmesi doğrudan sesi kapatır (cekirdek.js).
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const T = O.METIN, Y = O.Y;
  const PL = O.Panel = {};
  const $ = (id) => document.getElementById(id);
  let acan = null;                 // paneli açan düğme: kapanınca odak ona döner
  let ay = null;                   // takvimde gösterilen ayın ilk günü
  const bildirimler = [];          // { ikon, baslik, alt, saat } – en yenisi başta, yalnızca bu oturum
  const ENCOK = 4;

  // Karo → Ayarlar'daki kutucuk. Aynı kutucuğa basıldığı için kayıt ve ses tek yerden yönetilir.
  const AYAR = { ses: 'ayarTumSes', muzik: 'ayarMuzik', yazi: 'ayarBuyukYazi', hareket: 'ayarAzHareket', sarsinti: 'ayarSarsinti' };

  /* ---------- Aç / kapat ---------- */
  PL.acik = () => document.querySelector('.uc-panel.acik');
  PL.kapat = function (odak) {
    const p = PL.acik();
    if (!p) return false;
    p.classList.remove('acik'); p.setAttribute('aria-hidden', 'true');
    if (acan) { acan.setAttribute('aria-expanded', 'false'); if (odak) try { acan.focus({ preventScroll: true }); } catch (e) { /* */ } }
    acan = null;
    return true;
  };
  PL.ac = function (ad, dugme, klavye) {
    const p = $(ad + 'Panel'), ayni = PL.acik() === p;
    PL.kapat();
    if (ayni || !p || O.Cekirdek.durum !== 'menu') return;
    if (O.Baslat) O.Baslat.kapa();
    if (ad === 'hizli') hizliYaz(); else if (ad === 'takvim') { ay = null; takvimYaz(); bildirimYaz(); $('gcZil').classList.remove('yeni'); }
    O.Arayuz.afislerTemizle();
    acan = dugme || null;
    if (acan) acan.setAttribute('aria-expanded', 'true');
    p.classList.add('acik'); p.setAttribute('aria-hidden', 'false');
    if (O.Ses) O.Ses.slaytKay();
    if (klavye) { const b = p.querySelector('button, input'); if (b) setTimeout(() => b.focus({ preventScroll: true }), 40); }
  };

  /* ---------- Hızlı ayarlar ---------- */
  function hizliYaz() {
    O.Arayuz.ayarlarYaz();          // kutucuklar kayıttaki değerleri göstersin
    Object.keys(AYAR).forEach((k) => karo(k, $(AYAR[k]).checked));
    karo('tamekran', !!document.fullscreenElement);
    karo('ucak', !!ucak);
    karo('karanlik', karanlikMi());
    // Ses kapalıyken kaydırıcı 0'da durur ama devre dışı olmaz: çekince ses de açılır
    const acik = $('ayarTumSes').checked, muzik = acik && $('ayarMuzik').checked;
    kaydirici('hizliEfekt', acik ? $('ayarEfektSes').value : 0); kaydirici('hizliMuzik', muzik ? $('ayarMuzikSes').value : 0);
    sus('ses', !acik, T.kabuk.hizli.sus); sus('muzik', !muzik, T.kabuk.hizli.susMuzik); sus('parlak', false, T.kabuk.hizli.tamParlak);
    kaydirici('hizliParlak', O.Kabuk.parlaklik());
  }
  const karanlikMi = () => document.documentElement.classList.contains('karanlik');
  function kaydirici(id, deger) { const x = $(id), en = +x.min || 0; x.value = deger; x.style.setProperty('--oran', ((x.value - en) / (x.max - en) * 100).toFixed(1) + '%'); }
  function sus(ad, kapali, metin) {
    const b = document.querySelector('#hizliPanel [data-sus="' + ad + '"]');
    b.classList.toggle('kapali', kapali); b.title = metin; b.setAttribute('aria-label', metin);
    if (ad !== 'parlak') b.setAttribute('aria-pressed', String(!kapali));
  }
  function susBas(ad) {
    if (ad === 'parlak') { O.Kabuk.parlaklik(100); O.Kayit.kaydet(); hizliYaz(); return; }
    if (ad === 'muzik' && !$('ayarTumSes').checked) { sesiAc(true); hizliYaz(); return; }
    karoBas(ad);
  }
  /* Kaydırıcı çekilince kapalı olan ses (ve müzik) açılır */
  function sesiAc(muzik) { ['ayarTumSes'].concat(muzik ? ['ayarMuzik'] : []).forEach((id) => { if (!$(id).checked) $(id).click(); }); }
  function karo(ad, acik) {
    const b = document.querySelector('#hizliPanel [data-hizli="' + ad + '"]');
    b.classList.toggle('acik', acik); b.setAttribute('aria-pressed', String(acik));
  }
  function karoBas(ad) {
    if (ad === 'ucak') { ucakUcur(); return; }
    if (ad === 'tamekran') { O.Cekirdek.tamEkranDegistir(); setTimeout(hizliYaz, 250); return; }
    if (ad === 'kilit') { PL.kapat(); O.Kabuk.kilitle(); return; }
    if (ad === 'karanlik') gorunumSec(karanlikMi() ? 'acik' : 'karanlik'); else $(AYAR[ad]).click();
    hizliYaz();
  }

  const gorunumSec = (ad) => { const r = document.querySelector('input[name="gorunum"][value="' + ad + '"]'); if (r) r.click(); };

  /* Uçak modu: kâğıttan bir uçak masaüstünü baştan başa geçer, yakınındaki simgeleri yerinden koparır */
  let ucak = null;
  const UCUS_SN = 2.7;
  PL.ucakUcur = ucakUcur;          // efekt galerisi de buradan oynatır
  function ucakUcur() {
    PL.kapat();
    if (ucak) return;
    if (O.Efekt.azaltilmis()) { O.Arayuz.afis(T.ucak[0], T.ucak[1], { sure: 3000, ikon: 'ucak' }); return; }
    const el = document.createElement('div'); el.className = 'kagit-ucak'; el.setAttribute('aria-hidden', 'true');
    el.appendChild(O.Ikon.yap('ucak'));
    document.body.appendChild(el);
    ucak = { el, t: 0 };
    if (O.Ses) O.Ses.slaytKay();
  }
  const ucakYeri = (t) => { const M = O.Masaustu, k = t / UCUS_SN; return { x: -70 + (M.W + 140) * k, y: M.H * (0.74 - 0.56 * k) + Math.sin(k * 9) * M.H * 0.07 }; };
  function ucakBitir() { if (ucak) { ucak.el.remove(); ucak = null; } }
  PL.adim = function (dt) {
    if (!ucak) return;
    ucak.t += dt;
    const a = ucakYeri(ucak.t), b = ucakYeri(ucak.t + 0.02);
    ucak.el.style.transform = 'translate(' + a.x.toFixed(1) + 'px,' + a.y.toFixed(1) + 'px) rotate(' + (Math.atan2(b.y - a.y, b.x - a.x) * 57.3).toFixed(1) + 'deg)';
    O.Masaustu.simgeler.forEach((s) => { if (s.dizili && s.gelisGecikme <= 0 && Math.hypot(s.x - a.x, s.y - a.y) < 74) O.Masaustu.kopar(s, a.x - 30, a.y + 24); });
    if (ucak.t >= UCUS_SN) { ucakBitir(); O.Arayuz.afis(T.ucak[0], T.ucak[1], { sure: 3000, ikon: 'ucak' }); }
  };
  PL.temizle = function () { ucakBitir(); PL.kapat(); };      // oyuna geçerken

  /* ---------- Bildirimler ---------- */
  /* arayuz.js: menüdeyken çıkan her bildirim buraya da düşer */
  PL.bildirim = function (b) {
    const d = new Date();
    b.saat = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    const i = bildirimler.findIndex((x) => x.baslik === b.baslik && x.alt === b.alt);
    if (i >= 0) bildirimler.splice(i, 1);
    bildirimler.unshift(b); bildirimler.length = Math.min(bildirimler.length, ENCOK);
    const z = $('gcZil'); if (z) z.classList.add('yeni');
    if (z && $('takvimPanel').classList.contains('acik')) bildirimYaz();
  };
  const el = (e, s, m) => { const x = document.createElement(e); if (s) x.className = s; if (m != null) x.textContent = m; return x; };
  function bildirimYaz() {
    const kap = $('tkListe'); kap.textContent = '';
    $('tkTemizle').hidden = !bildirimler.length;
    if (!bildirimler.length) { kap.appendChild(el('p', 'tk-bos', T.takvim.bos)); return; }
    bildirimler.forEach((b) => {
      const k = el('div', 'tk-kart'), y = el('div', 'tk-yazi');
      y.append(el('b', null, b.baslik)); if (b.alt) y.append(el('span', null, b.alt));
      k.append(O.Ikon.yap(b.ikon), y, el('small', null, b.saat));
      kap.appendChild(k);
    });
  }

  /* ---------- Takvim ---------- */
  const bicim = (d, o) => { try { return new Intl.DateTimeFormat('tr-TR', o).format(d); } catch (e) { return ''; } };
  function takvimYaz() {
    const bugun = new Date();
    if (!ay) ay = new Date(bugun.getFullYear(), bugun.getMonth(), 1);
    $('tkGun').textContent = bicim(bugun, { day: 'numeric', month: 'long' }) + ' ' + bicim(bugun, { weekday: 'long' });
    $('tkAy').textContent = bicim(ay, { month: 'long', year: 'numeric' });
    const kap = $('tkGunler'); kap.textContent = '';
    T.takvim.gunler.forEach((g) => kap.appendChild(el('i', 'tk-ad', g)));
    const g = new Date(ay); g.setDate(1 - ((ay.getDay() + 6) % 7));       // hafta pazartesi başlar
    for (let i = 0; i < 42; i++) {
      const s = el('span', g.getMonth() === ay.getMonth() ? '' : 'disari', String(g.getDate()));
      if (g.toDateString() === bugun.toDateString()) { s.className = 'bugun'; s.setAttribute('aria-current', 'date'); }
      kap.appendChild(s); g.setDate(g.getDate() + 1);
    }
  }
  const ayDegistir = (n) => { ay = new Date(ay.getFullYear(), ay.getMonth() + n, 1); takvimYaz(); };

  /* ---------- Kurulum (baslat.js açılışta bir kez çağırır) ---------- */
  PL.hazirla = function () {
    if (!$('hizliPanel')) return;
    if (O.Kabuk) O.Kabuk.hazirla();
    document.querySelectorAll('#gorevCubugu [data-panel]').forEach((b) => {
      b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', (e) => { if (O.Cekirdek.durum === 'menu') PL.ac(b.dataset.panel, b, e.detail === 0); });
    });
    document.querySelectorAll('#hizliPanel [data-hizli]').forEach((b) => b.addEventListener('click', () => karoBas(b.dataset.hizli)));
    [['hizliEfekt', 'ayarEfektSes'], ['hizliMuzik', 'ayarMuzikSes']].forEach(([h, a]) => $(h).addEventListener('input', () => {
      const x = $(a), d = $(h).value;
      if (d > 0) sesiAc(h === 'hizliMuzik');
      x.value = d; x.dispatchEvent(new Event('input')); hizliYaz();
    }));
    $('hizliParlak').min = O.AYARLAR.kabuk.parlakEnAz;
    $('hizliParlak').addEventListener('input', () => { O.Kabuk.parlaklik(+$('hizliParlak').value); kaydirici('hizliParlak', $('hizliParlak').value); });
    $('hizliParlak').addEventListener('change', () => O.Kayit.kaydet());
    document.querySelectorAll('#hizliPanel [data-sus]').forEach((b) => b.addEventListener('click', () => susBas(b.dataset.sus)));
    $('hizliPil').addEventListener('click', () => { PL.kapat(); O.Arayuz.afis(T.gcNot.pil[0], T.gcNot.pil[1], { sure: 3400, ikon: 'bilgi' }); });
    $('hizliAyar').addEventListener('click', () => { PL.kapat(); $('menuAyarlar').click(); });
    $('tkOnceki').addEventListener('click', () => ayDegistir(-1));
    $('tkSonraki').addEventListener('click', () => ayDegistir(1));
    $('tkTemizle').addEventListener('click', () => { bildirimler.length = 0; bildirimYaz(); });
    window.addEventListener('pointerdown', (e) => { if (!e.target.closest('.uc-panel, [data-panel]')) PL.kapat(); }, true);
    document.addEventListener('fullscreenchange', () => { if ($('hizliPanel').classList.contains('acik')) hizliYaz(); });
  };
})();
