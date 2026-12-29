/* =====================================================================
   Masaüstü Kaosu – MİNİ OYUNLARIN ORTAK YAPISI
   Önemli bir dosya çöpe gidince ortada bir pencere açılır ve o dosyaya
   özel mini oyun başlar. Bütün mini oyunlar buradaki yapıyı kullanır:
     O.MiniOyun.kaydet({ id, dosya, karakter, tehditSes, kur(api) })
   kur(api) bir nesne döndürür: { basla(), guncelle(dt), ciz(), tus(e), sureBitti(), sureDursun(), temizle() }
   Yeni mini oyun eklemek: js/minioyunlar/ içine yeni bir dosya yaz,
   kaydet(...) çağır, index.html'e <script> satırını ekle.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const Y = O.Y;
  const MT = O.METIN.mini;

  const MO = O.MiniOyun = {
    oyunlar: {},       // id → tanım
    dosyalar: {},      // dosya adı → id
    aktif: null,       // açık olan mini oyun
  };

  /* ---------- Karakterler (özgün, sevimli; kimse gerçekten kızgın değil) ---------- */
  const KARAKTER = {
    anne: '<svg viewBox="0 0 120 150" class="kr kr-anne"><ellipse cx="60" cy="146" rx="38" ry="4" fill="rgba(0,0,0,.25)"/>' +
      '<rect x="52" y="90" width="16" height="20" rx="4" fill="#e8b08c"/>' +
      '<path d="M22 150c2-30 16-46 38-46s36 16 38 46z" fill="#ff7aa8"/><path d="M40 150c2-18 9-28 20-28s18 10 20 28z" fill="#fff4f8"/>' +
      '<circle cx="60" cy="22" r="15" fill="#5a3422"/>' +
      '<circle cx="60" cy="62" r="34" fill="#5a3422"/><circle cx="60" cy="66" r="29" fill="#f6c9a8"/>' +
      '<path d="M31 58c6-16 20-22 29-22s23 6 29 22c-9-7-18-9-29-9s-20 2-29 9z" fill="#5a3422"/>' +
      '<path class="kas" d="M41 56l11 4M79 56l-11 4" stroke="#3b2216" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="48" cy="66" r="4.5" fill="#2b1a12"/><circle cx="72" cy="66" r="4.5" fill="#2b1a12"/><circle cx="49.5" cy="64.5" r="1.4" fill="#fff"/><circle cx="73.5" cy="64.5" r="1.4" fill="#fff"/>' +
      '<ellipse class="agiz" cx="60" cy="83" rx="7" ry="8" fill="#7a1f2b"/><ellipse cx="60" cy="87" rx="4" ry="3" fill="#ff8a8a"/>' +
      '<circle cx="40" cy="76" r="4" fill="#ff9aa2" opacity=".6"/><circle cx="80" cy="76" r="4" fill="#ff9aa2" opacity=".6"/>' +
      '<circle cx="30" cy="72" r="3" fill="#ffd166"/><circle cx="90" cy="72" r="3" fill="#ffd166"/></svg>',
    kardes: '<svg viewBox="0 0 120 150" class="kr kr-kardes"><ellipse cx="60" cy="146" rx="32" ry="4" fill="rgba(0,0,0,.25)"/>' +
      '<path d="M28 150c2-24 14-38 32-38s30 14 32 38z" fill="#4cc9f0"/><path d="M50 122h20v10H50z" fill="#ffd166"/>' +
      '<circle cx="60" cy="74" r="31" fill="#f2b98f"/>' +
      '<path d="M29 66c0-20 14-32 31-32s31 12 31 32c-8-5-18-8-31-8s-23 3-31 8z" fill="#ef476f"/><path d="M84 60l20 2c3 1 3 6-1 7l-20-1z" fill="#d43a5d"/>' +
      '<path class="kas" d="M42 68l10 3M78 68l-10 3" stroke="#5a3422" stroke-width="3.2" stroke-linecap="round"/>' +
      '<circle cx="48" cy="77" r="4" fill="#2b1a12"/><circle cx="72" cy="77" r="4" fill="#2b1a12"/><circle cx="49.3" cy="75.6" r="1.3" fill="#fff"/><circle cx="73.3" cy="75.6" r="1.3" fill="#fff"/>' +
      '<g fill="#c9814f"><circle cx="40" cy="86" r="1.6"/><circle cx="44" cy="89" r="1.6"/><circle cx="80" cy="86" r="1.6"/><circle cx="76" cy="89" r="1.6"/></g>' +
      '<path class="agiz" d="M50 92q10 10 20 0q-10 4-20 0z" fill="#7a1f2b"/></svg>',
    ogretmen: '<svg viewBox="0 0 120 150" class="kr kr-ogretmen"><ellipse cx="60" cy="146" rx="38" ry="4" fill="rgba(0,0,0,.25)"/>' +
      '<path d="M22 150c2-30 16-46 38-46s36 16 38 46z" fill="#2ec4b6"/><path d="M52 104l8 14 8-14z" fill="#fff"/>' +
      '<circle cx="60" cy="64" r="32" fill="#e8b48c"/>' +
      '<path d="M28 60c2-20 16-30 32-30s30 10 32 30c-6-8-14-14-32-14s-26 6-32 14z" fill="#8a8f9c"/>' +
      '<g fill="none" stroke="#3a2a6e" stroke-width="3"><circle cx="47" cy="66" r="9"/><circle cx="73" cy="66" r="9"/><path d="M56 66h8"/></g>' +
      '<circle cx="47" cy="66" r="3.5" fill="#2b1a12"/><circle cx="73" cy="66" r="3.5" fill="#2b1a12"/>' +
      '<path class="kas" d="M38 53l14 2M82 53l-14 2" stroke="#5c606b" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="agiz" d="M50 86q10-6 20 0" fill="none" stroke="#7a1f2b" stroke-width="3.5" stroke-linecap="round"/></svg>',
    hoparlor: '<svg viewBox="0 0 120 150" class="kr kr-hoparlor"><ellipse cx="60" cy="146" rx="34" ry="4" fill="rgba(0,0,0,.25)"/>' +
      '<rect x="24" y="24" width="72" height="118" rx="14" fill="#3a3280"/><rect x="28" y="28" width="64" height="110" rx="11" fill="#4b41a8"/>' +
      '<circle cx="60" cy="58" r="17" fill="#241d5c"/><circle cx="60" cy="58" r="8" fill="#8f7dff"/>' +
      '<circle cx="60" cy="108" r="24" fill="#241d5c"/><circle cx="60" cy="108" r="11" fill="#8f7dff"/>' +
      '<g class="spiral" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M44 52a5 5 0 1 1 5 6 3 3 0 1 1-2-4"/><path d="M76 52a5 5 0 1 0-5 6 3 3 0 1 0 2-4"/></g>' +
      '<path class="agiz" d="M48 80q4-5 8 0t8 0 8 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
      '<g fill="#ffd166"><path d="M100 30v16a4 4 0 1 1-3-4V30z"/><path d="M14 56v14a4 4 0 1 1-3-4V56z"/></g></svg>',
    kilit: '<svg viewBox="0 0 120 150" class="kr kr-kilit"><ellipse cx="60" cy="146" rx="36" ry="4" fill="rgba(0,0,0,.25)"/>' +
      '<path d="M36 70V50a24 24 0 0 1 48 0v20" fill="none" stroke="#b9b2e6" stroke-width="11" stroke-linecap="round"/>' +
      '<rect x="20" y="66" width="80" height="76" rx="14" fill="#ffc83d"/><rect x="20" y="66" width="80" height="12" rx="6" fill="#ffe08a"/>' +
      '<circle cx="45" cy="94" r="5" fill="#2b1a12"/><circle cx="75" cy="94" r="5" fill="#2b1a12"/><circle cx="46.5" cy="92.5" r="1.6" fill="#fff"/><circle cx="76.5" cy="92.5" r="1.6" fill="#fff"/>' +
      '<path class="kas" d="M37 82l12 4M83 82l-12 4" stroke="#7a4a00" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="agiz" d="M54 112a6 6 0 1 1 12 0l-3 14h-6z" fill="#7a4a00"/>' +
      '<path d="M100 60c4 6 5 9 5 11a5 5 0 0 1-10 0c0-2 1-5 5-11z" fill="#8fd3ff"/></svg>',
    bilgisayar: '<svg viewBox="0 0 120 150" class="kr kr-bilgisayar"><ellipse cx="60" cy="146" rx="36" ry="4" fill="rgba(0,0,0,.25)"/>' +
      '<rect x="50" y="112" width="20" height="22" fill="#5f58a6"/><rect x="32" y="132" width="56" height="10" rx="5" fill="#4b41a8"/>' +
      '<rect x="10" y="36" width="100" height="80" rx="12" fill="#4b41a8"/><rect x="17" y="43" width="86" height="64" rx="7" fill="#ff9f43"/>' +
      '<path d="M38 70h14M68 70h14" stroke="#4a2100" stroke-width="4" stroke-linecap="round"/>' +
      '<path class="agiz" d="M52 88q8 6 16 0" fill="none" stroke="#4a2100" stroke-width="3.5" stroke-linecap="round"/>' +
      '<g class="zzz" fill="#fff" font-family="sans-serif" font-weight="900"><text x="90" y="30" font-size="14">Z</text><text x="100" y="18" font-size="10">z</text><text x="108" y="9" font-size="8">z</text></g></svg>',
  };
  MO.KARAKTER = KARAKTER;

  /* ---------- Yardımcılar ---------- */
  const $ = (id) => document.getElementById(id);

  /* Oyuncunun adı (Aşama 8'de alınacak; yoksa boş) */
  MO.ad = function () {
    return (O.Kullanici && O.Kullanici.ad && O.Kullanici.ad()) || '';
  };
  /* "Ali" → "ALİİİ": son sesli harf uzatılır */
  MO.adUzat = function (ad) {
    const b = ad.toLocaleUpperCase('tr-TR');
    const sesli = 'AEIİOÖUÜ';
    for (let i = b.length - 1; i >= 0; i--) {
      if (sesli.indexOf(b[i]) >= 0) return b.slice(0, i + 1) + b[i] + b[i] + b.slice(i + 1);
    }
    return b + '!';
  };
  /* Karakter sözü: ad varsa adla seslenir */
  MO.soz = function (m) {
    const ad = MO.ad();
    return ad ? Y.doldur(m.soz, { ADUZUN: MO.adUzat(ad) }) : m.sozAdsiz;
  };
  /* "{ad}ödevini…" → "Ali, ödevini…" ya da "Ödevini…" */
  MO.hitap = function (sablon) {
    const ad = MO.ad();
    const m = Y.doldur(sablon, { ad: ad ? ad + ', ' : '' });
    return m.charAt(0).toLocaleUpperCase('tr-TR') + m.slice(1);
  };

  MO.kaydet = function (tanim) {
    MO.oyunlar[tanim.id] = tanim;
    MO.dosyalar[tanim.dosya] = tanim.id;
  };
  MO.kimlikler = function () { return Object.keys(MO.oyunlar); };
  MO.dosyadan = function (ad) { return MO.dosyalar[ad] || null; };

  /* Kayıtta mini oyun bilgileri */
  function kayitMini() {
    const k = O.Kayit.veri.kaos;
    if (!k.mini) k.mini = { oynanan: {}, kazanilan: {}, gorulen: {} };
    return k.mini;
  }

  /* Pencereyi açan öğe (klavye/ekran okuyucu kullanıcısı kapanınca oraya döner); gövde ya da mini pencere sayılmaz */
  function acanOge() {
    const an = document.activeElement;
    const pen = $('mini');
    return an && an !== document.body && an !== document.documentElement && pen && !pen.contains(an) ? an : null;
  }
  function odakGeriVer(a) {
    const an = a.acan;
    a.acan = null;
    const pen = $('mini');
    if (!pen || !pen.contains(document.activeElement)) return;   // odak zaten başka yerde
    if (an && document.contains(an) && !an.disabled) {
      try { an.focus({ preventScroll: true }); } catch (e) { /* */ }
    } else {
      try { document.activeElement.blur(); } catch (e) { /* */ }   // gizlenen pencerede odak asılı kalmasın
    }
  }

  /* Titreşim: 'iyi' doğru hamle, 'kotu' yanlış, 'tak' damga. Yalnızca dokunarak oynarken; ayarı E.titre denetler */
  MO.titre = function (tur) {
    if (O.Masaustu && O.Masaustu.dokunma && O.Efekt) O.Efekt.titre(A.mini.titresim[tur]);
  };
  /* Dokunmatikte klavyeden söz etmeyen ipucu */
  const ipucuSec = (m) => (m.ipucuDokun && window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? m.ipucuDokun : m.ipucu);

  /* ---------- Başlat ---------- */
  MO.baslat = function (id, o) {
    o = o || {};
    if (MO.aktif) MO.kapat(true);
    const t = MO.oyunlar[id];
    if (!t) return false;
    const m = MT.oyunlar[id];
    const rahat = !!(O.Kayit.veri && O.Kayit.veri.ayarlar && O.Kayit.veri.ayarlar.rahatMod === true);
    const sure = ((A.mini.sureler[id] || 35) + (O.Dogus && O.Kayit.veri && id !== 'ritim' && !(O.Kaos && O.Kaos.galeri) ? O.Dogus.miniEk() : 0)) * (rahat && id !== 'ritim' ? A.mini.rahatSureCarpan : 1);   // ritim: şarkı süreye göre yazıldığı için uzatılmaz (uzarsa zorlaşır)
    const km = kayitMini();
    const ilk = !km.gorulen[id];
    const a = MO.aktif = {
      id, t, m, sure, rahat, kalan: sure, durum: 'giris', girisT: 0, ilk,
      tehdit: 0, tehditElle: false, sesT: 0.8, sonSaniye: Math.ceil(sure),
      sonuc: null, sonucT: 0, bitince: o.bitince, odulsuz: !!o.odulsuz, odul: !!o.odul, deneme: !!o.deneme, dosyaAdi: o.dosyaAdi || t.dosya, oyun: null,
      acan: acanOge(), bitinceYapildi: false,
    };
    // pencereyi hazırla
    const pen = $('mini');
    pen.className = 'mini-katman mini-' + id;
    $('miniBaslik').textContent = m.baslik;
    $('miniDosya').textContent = a.dosyaAdi;
    ikonKoy(a.dosyaAdi);
    $('miniTehditEtiket').textContent = m.tehdit;
    $('miniTehditKafa').innerHTML = KARAKTER[t.karakter] || '';
    $('miniIcerik').textContent = '';
    $('miniAlt').textContent = ipucuSec(m);
    sonucGizle();
    cubuklariYaz();
    // giriş ekranı: ilk kez ise "Başla" tuşu beklenir, sonra kendiliğinden başlar
    $('miniGirisBaslik').textContent = m.baslik;
    $('miniGirisIpucu').textContent = t.giris ? MO.hitap(t.giris(m)) : ipucuSec(m);
    $('miniGirisTus').textContent = MT.basla;
    $('miniHazir').textContent = MT.hazirOl;
    $('miniGiris').classList.add('acik');
    $('miniGiris').classList.toggle('ilk', ilk);
    // oyunu kur (içerik giriş ekranının arkasında hazır dursun)
    a.oyun = t.kur(apiYap(a)) || {};
    pen.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      pen.classList.add('acik');
      if (MO.aktif === a) document.body.classList.add('mini-acik');   // bildirimler küçülür, pencerenin başlığını örtmez
      // Odak mini pencereye (ilk düğmeye) taşınır; kapanınca açan öğeye döner
      if (MO.aktif === a) { try { $('miniGirisTus').focus({ preventScroll: true }); } catch (e) { /* */ } }
    });
    if (O.Ses) O.Ses.miniAc();
    if (!a.deneme) { km.oynanan[id] = (km.oynanan[id] || 0) + 1; O.Kayit.kaydet(); }   // eğitimdeki deneme sayılmaz
    return true;
  };

  function ikonKoy(ad, kapId) {
    const kap = $(kapId || 'miniIkon'), k = kapId ? 3 : 1;   // kurtulan dosya büyük çizilir
    kap.textContent = '';
    const SG = O.Simgeler;
    const c = document.createElement('canvas');
    c.width = 80 * k; c.height = 80 * k;
    const x = c.getContext('2d');
    x.scale(2 * k, 2 * k);
    x.translate(3, 3);
    try { SG.ikonCiz(x, SG.tipBul(ad), 34); if (SG.isaretCiz) SG.isaretCiz(x, 'onemli', 34); } catch (e) { /* */ }
    kap.appendChild(c);
  }

  /* Mini oyunun kullandığı araçlar */
  function apiYap(a) {
    return {
      kap: $('miniIcerik'),
      metin: a.m,
      ayar: A.mini[a.id] || {},
      sure: a.sure,
      ilk: a.ilk,
      kalan: () => a.kalan,
      oynaniyor: () => MO.aktif === a && a.durum === 'oyun',
      bitir: (basarili) => bitir(a, basarili),
      tehdit: (oran) => { a.tehdit = Y.sinirla(oran, 0, 1); a.tehditElle = true; },
      altYazi: (m) => { $('miniAlt').textContent = m; },
      sallan: () => { const p = $('miniPencere'); p.classList.remove('sallan'); void p.offsetWidth; p.classList.add('sallan'); },
      parilti: (x, y, renk) => parilti(x, y, renk),
    };
  }

  /* Pencere içinde küçük parıltı (DOM) */
  function parilti(x, y, renk) {
    if (O.Efekt.azaltilmis()) return;
    const kap = $('miniIcerik');
    for (let i = 0; i < 6; i++) {
      const p = document.createElement('i');
      p.className = 'mini-parilti';
      const a = (i / 6) * Math.PI * 2 + Math.random() * 0.5;
      const d = 18 + Math.random() * 22;
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.setProperty('--dx', Math.cos(a) * d + 'px');
      p.style.setProperty('--dy', Math.sin(a) * d + 'px');
      if (renk) p.style.background = renk;
      kap.appendChild(p);
      setTimeout(() => p.remove(), 650);
    }
  }

  MO.basla = function () {
    const a = MO.aktif;
    if (!a || a.durum !== 'giris') return;
    a.durum = 'oyun';
    $('miniGiris').classList.remove('acik');
    // giriş tuşu gizleniyor: odak pencerenin kendisine geçsin (klavye pencerenin içinde kalsın)
    const pn = $('miniPencere'), an = document.activeElement;
    if (pn && (an === $('miniGirisTus') || an === document.body)) { try { pn.focus({ preventScroll: true }); } catch (e) { /* */ } }
    if (!a.deneme) kayitMini().gorulen[a.id] = true;
    O.Kayit.kaydet();
    if (a.oyun.basla) a.oyun.basla();
    if (O.Ses) O.Ses.miniBasla();
  };

  /* ---------- Güncelle (oyun döngüsünden; duraklatınca çağrılmaz) ---------- */
  MO.guncelle = function (dt) {
    const a = MO.aktif;
    if (!a) return;
    if (a.durum === 'giris') {
      a.girisT += dt;
      if (!a.ilk && a.girisT >= A.mini.otomatikBasla) MO.basla();
      return;
    }
    if (a.durum === 'sonuc') {
      a.sonucT += dt;
      if (a.sonucT >= (a.sonuc ? A.mini.basariSure : A.mini.sonucSure)) MO.kapat(false);
      return;
    }
    // Oyun "açıklama okunuyor" gibi bir anda süreyi durdurabilir (sureDursun)
    const dur = a.oyun.sureDursun && a.oyun.sureDursun();
    $('miniSure').classList.toggle('durdu', !!dur);
    if (!dur) {
      a.kalan -= dt;
      if (!a.tehditElle) a.tehdit = Y.sinirla(1 - a.kalan / a.sure, 0, 1);
      tehditSesi(a, dt);
      const sn = Math.ceil(a.kalan);
      if (sn !== a.sonSaniye) {
        a.sonSaniye = sn;
        if (sn <= A.mini.sonSaniyeler && sn > 0 && !a.rahat) { if (O.Ses) O.Ses.saatTik(sn <= 2); MO.titre('tik'); }
      }
    }
    if (a.oyun.guncelle) a.oyun.guncelle(dt);
    if (MO.aktif !== a || a.durum !== 'oyun') { cubuklariYaz(); return; }
    if (a.kalan <= 0) {
      a.kalan = 0;
      bitir(a, a.oyun.sureBitti ? !!a.oyun.sureBitti() : false);
    }
    cubuklariYaz();
  };

  /* Karakter yaklaştıkça sesi sıklaşır ve güçlenir */
  function tehditSesi(a, dt) {
    if (!O.Ses || !a.t.tehditSes || a.rahat) return;   // Rahat mod: tehdit sesi yok
    a.sesT -= dt;
    if (a.sesT > 0) return;
    const k = a.tehdit;
    if (a.t.tehditSes === 'ayak') { a.sesT = 0.75 - k * 0.45; a.adim = !a.adim; O.Ses.ayakSesi(k, a.adim); }
    else if (a.t.tehditSes === 'kapi') { a.sesT = 3.2 - k * 1.9; O.Ses.kapiVur(k); const p = $('miniPencere'); p.classList.remove('titre'); void p.offsetWidth; p.classList.add('titre'); }
    else a.sesT = 999;
  }

  function cubuklariYaz() {
    const a = MO.aktif;
    if (!a) return;
    const oran = Y.sinirla(a.kalan / a.sure, 0, 1);
    $('miniSureCubuk').style.transform = 'scaleX(' + oran.toFixed(4) + ')';
    const sn = Math.max(0, Math.ceil(a.kalan));
    if (a._sn !== sn) { $('miniSureYazi').textContent = sn; a._sn = sn; }
    $('miniSure').classList.toggle('az', a.durum === 'oyun' && a.kalan <= A.mini.sonSaniyeler);
    // son saniyeler: pencerenin kenarı kızarır (Rahat modda yok)
    $('miniPencere').classList.toggle('son-saniye', a.durum === 'oyun' && !a.rahat && a.kalan <= A.mini.sonSaniyeler);
    $('miniTehditCubuk').style.transform = 'scaleX(' + a.tehdit.toFixed(4) + ')';
    $('miniTehditKafa').style.left = (a.tehdit * 100).toFixed(2) + '%';
    $('miniTehdit').classList.toggle('yakin', a.tehdit > 0.75);
  }

  /* Mini oyunun kendi tuvalini çizmesi (her karede) */
  MO.ciz = function () {
    const a = MO.aktif;
    if (a && a.oyun.ciz) a.oyun.ciz();
  };

  /* Klavye: mini oyun açıkken tuşlar masaüstüne gitmez (Esc hariç: oyunu duraklatır) */
  window.addEventListener('keydown', (e) => {
    const a = MO.aktif;
    if (!a || e.key === 'Escape') return;
    if (O.Cekirdek.duraklatildi) return;
    e.stopPropagation();
    const yazi = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
    if (a.durum === 'giris') {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); MO.basla(); }
      return;
    }
    if (a.durum === 'sonuc') {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (a.sonucT > A.mini.gecEnAz) MO.kapat(false); }
      return;
    }
    if (!yazi && (e.key === ' ' || (e.ctrlKey && (e.key === 'a' || e.key === 'A')))) e.preventDefault();
    if (a.oyun.tus) a.oyun.tus(e);
  }, true);

  /* ---------- Bitiş: başarı ya da "yakalandın" sahnesi ---------- */
  function bitir(a, basarili) {
    if (MO.aktif !== a || a.durum === 'sonuc') return;
    a.durum = 'sonuc';
    a.sonuc = !!basarili;
    a.sonucT = 0;
    if (a.oyun.bitti) a.oyun.bitti(basarili);
    const km = kayitMini();
    if (basarili && !a.deneme) km.kazanilan[a.id] = (km.kazanilan[a.id] || 0) + 1;
    O.Kayit.kaydet();
    if (O.Basarim && !a.deneme) {
      let r = {};
      try { r = (a.oyun.rapor && a.oyun.rapor()) || {}; } catch (e) { /* */ }
      O.Basarim.olay('miniBitti', Object.assign({ id: a.id, basarili: !!basarili }, r));
    }
    $('miniPencere').classList.remove('son-saniye');
    // süre bitmeden, son birkaç saniyede kurtardıysa bunu söyle (ritim ve günlük zaten hep sonda biter)
    const kilPayi = basarili && a.kalan > 0 && a.kalan <= A.mini.kilPayi && a.id !== 'ritim' && a.id !== 'gunluk';
    const s = $('miniSonuc');
    s.className = 'mini-sonuc acik ' + (basarili ? 'basari' : 'basarisiz');
    $('miniSonucKarakter').innerHTML = basarili ? '' : (KARAKTER[a.t.karakter] || '');
    $('miniSonucBalon').textContent = basarili ? Y.torba(a.m.basariSoz) : MO.soz(a.m);
    if (basarili) ikonKoy(a.dosyaAdi, 'miniSonucDosya'); else $('miniSonucDosya').textContent = '';
    $('miniDamga').textContent = MT.kurtarildi;
    $('miniSonucAlt').textContent = !basarili ? MT.teselli : kilPayi ? Y.doldur(MT.kilPayi, { n: Math.ceil(a.kalan) }) : MT.kurtarildiAlt;
    $('miniSonucAlt').classList.toggle('kil-payi', !!kilPayi);
    $('miniSonucPuan').textContent = a.deneme ? O.METIN.egitim.denemeSonuc : a.odul ? (basarili ? Y.doldur(O.METIN.yedek.kazandi, { puan: A.kaos.yedek.puan }) : Y.doldur(O.METIN.yedek.kaybetti, { puan: O.Kaos.yedekCeza().puan })) : basarili ? a.odulsuz ? MT.bonusYok : Y.doldur(MT.bonus, { puan: A.mini.puanBasari }) : Y.doldur(MT.ceza, { puan: A.mini.puanCeza });
    $('miniSonucNot').textContent = a.t.sonNot ? a.t.sonNot(a.m) : '';
    $('miniSonucNot').hidden = !a.t.sonNot;
    $('miniSonucGec').textContent = MT.tiklaGec;
    if (basarili) {
      if (O.Ses) O.Ses.miniBasari();
      // dosya zıplayıp gelir, damga üstüne "tak" diye iner: konfeti ve titreşim tam o anda
      setTimeout(() => {
        if (MO.aktif !== a) return;
        konfeti(); MO.titre('tak');
        if (O.Ses) O.Ses.damga();
        const p = $('miniPencere'); p.classList.remove('titre'); void p.offsetWidth; p.classList.add('titre');
      }, A.mini.damgaAni * 1000);
    } else {
      $('miniPencere').classList.add('sallan'); MO.titre('kotu');
      if (O.Ses) { O.Ses.miniBasarisiz(); setTimeout(() => { if (MO.aktif === a) O.Ses.bagir(a.t.karakter); }, 380); }
    }
  }
  MO.bitir = (basarili) => { if (MO.aktif) bitir(MO.aktif, basarili); };

  function sonucGizle() {
    const s = $('miniSonuc');
    s.className = 'mini-sonuc';
    s.querySelectorAll('.mini-konfeti').forEach((k) => k.remove());
    $('miniPencere').classList.remove('sallan', 'titre', 'son-saniye');
  }

  function konfeti() {
    if (O.Efekt.azaltilmis()) return;
    const s = $('miniSonuc');
    const renk = ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#c77dff', '#ff9f1c'];
    for (let i = 0; i < 46; i++) {
      const k = document.createElement('i');
      k.className = 'mini-konfeti';
      k.style.left = (Math.random() * 100) + '%';
      k.style.background = renk[i % renk.length];
      k.style.animationDelay = (Math.random() * 0.35) + 's';
      k.style.animationDuration = (1.1 + Math.random() * 0.9) + 's';
      k.style.setProperty('--x', (Math.random() * 120 - 60) + 'px');
      k.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      s.appendChild(k);
    }
  }

  /* ---------- Kapat ---------- */
  /* Sonuç geri çağrısı (puan, dosyanın geri uçması) en çok bir kez çalışır; hata olursa kapatma bozulmaz */
  function bitinceCagir(a) {
    if (a.bitinceYapildi || !a.bitince) return;
    a.bitinceYapildi = true;
    try { a.bitince(a.sonuc === true); } catch (e) { if (window.console) console.error(e); }
  }

  MO.kapat = function (zorla) {
    const a = MO.aktif;
    if (!a) return;
    MO.aktif = null;
    if (a.oyun && a.oyun.temizle) { try { a.oyun.temizle(); } catch (e) { /* */ } }
    const pen = $('mini');
    pen.classList.remove('acik');
    document.body.classList.remove('mini-acik');
    pen.setAttribute('aria-hidden', 'true');
    $('miniGiris').classList.remove('acik');
    setTimeout(() => { if (!MO.aktif) { $('miniIcerik').textContent = ''; sonucGizle(); } }, 350);
    odakGeriVer(a);
    if (!zorla) {
      if (O.Ses) O.Ses.pencereKapat();
      bitinceCagir(a);
    } else if (a.durum === 'sonuc' && O.Kaos && O.Kaos.durum === 'kaybedildi') {
      // Sonuç ekranı açıkken bölüm kaybedildi: kazanılan/kaybedilen puan ve dosya yok sayılmasın.
      // (Baştan başla / menüye dön gibi zorla kapatmalarda oyun zaten sıfırlanır; orada çağrılmaz.)
      bitinceCagir(a);
    }
  };

  /* ---------- Tuşlar ---------- */
  MO.tuslariBagla = function () {
    if (!$('miniGirisTus')) return; // pencere olmayan sayfalar (ör. test sayfası)
    // Erişilebilirlik: sonuç duyurulsun, süre sayısı zamanlayıcı olarak tanınsın, pencere odak alabilsin
    const so = $('miniSonuc');
    so.setAttribute('role', 'status'); so.setAttribute('aria-live', 'polite'); so.setAttribute('aria-atomic', 'true');
    const sy = $('miniSureYazi');
    sy.setAttribute('role', 'timer'); sy.setAttribute('aria-live', 'off'); sy.setAttribute('aria-label', MT.sure);
    $('miniPencere').setAttribute('tabindex', '-1');
    $('miniGirisTus').addEventListener('click', () => MO.basla());
    $('miniSonuc').addEventListener('click', () => { const a = MO.aktif; if (a && a.durum === 'sonuc' && a.sonucT > A.mini.gecEnAz) MO.kapat(false); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', MO.tuslariBagla);
  else MO.tuslariBagla();

  /* ---------- Mini oyunların ortak tuval yardımcısı ---------- */
  /* Belirtilen mantıksal boyutta (gen×yuk) keskin bir tuval oluşturur; fare konumunu da mantıksal birime çevirir */
  MO.tuval = function (kap, gen, yuk, sinif) {
    const c = document.createElement('canvas');
    c.className = 'mini-tuval ' + (sinif || '');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(gen * dpr); c.height = Math.round(yuk * dpr);
    c.style.aspectRatio = gen + ' / ' + yuk;
    kap.appendChild(c);
    const x = c.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    return {
      c, x, gen, yuk, dpr,
      konum(e) {
        const r = c.getBoundingClientRect();
        return { x: (e.clientX - r.left) / r.width * gen, y: (e.clientY - r.top) / r.height * yuk };
      },
    };
  };
})();
