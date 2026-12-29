/* =====================================================================
   Masaüstü Kaosu – ÇEKİRDEK
   Oyun döngüsü (sabit zaman adımı: yavaş bilgisayarda da oyun hızı
   aynı kalır), tuval (canvas) kurulumu, fare/klavye, ekranlar,
   duraklatma (Esc, sekme değişince otomatik).
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const Y = O.Y;

  const K = O.Cekirdek = {
    tuval: null, c: null,
    W: 0, H: 0, dpr: 1,
    durum: 'menu',        // 'menu' | 'oyun'
    duraklatildi: false,
    mod: null,
    birikim: 0,
    sonZaman: 0,
    fps: 60,
    yavasT: 0,            // genel ağır çekim (ör. önemli dosya fırlatılınca "eyvah!" anı)
    yavasOlcek: 1,
  };

  K.oynaniyor = () => K.durum === 'oyun' && !K.duraklatildi;

  /* ---------- Kurulum ---------- */
  K.baslat = function () {
    O.Kayit.yukle();
    K.tuval = document.getElementById('sahne');
    K.c = K.tuval.getContext('2d', { alpha: false });
    document.documentElement.style.setProperty('--yazi-tipi', A.tema.yaziTipi);

    O.Arayuz.metinleriYerlestir();
    O.Arayuz.tusSesleri();
    K.saatGuncelle();
    setInterval(K.saatGuncelle, 5000);
    document.body.classList.toggle('az-hareket', !!O.Kayit.veri.ayarlar.azaltilmisHareket);
    O.Arayuz.buyukYaziUygula();
    if (O.Gorunum) O.Gorunum.degisince = () => { if (K.tuval) K.boyutla(); };   // duvar kâğıdı görünüme göre çizilir
    K.boyutla();
    window.addEventListener('resize', K.boyutla);
    // yazı tipi dosyası sonradan yüklenirse simge adları yeni yazıyla yeniden çizilsin
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { O.Simgeler.onbellek.clear(); O.Simgeler.surum++; K._duraklatKare = 0; });

    O.Baslat.hazirla();
    K.girisBagla();
    K.tuslariBagla();
    K.tamEkranIlkTik();
    O.Serbest.panelHazirla();
    O.Kaos.tuslariBagla();
    O.Firtina.hazirla();
    O.Magaza.tuslariBagla();
    O.KayitEkrani.bagla();
    O.Gelistirici.bagla();
    O.Arayuz.ayarlarHazirla();
    O.Basarim.hazirla();
    if (O.Paylas) O.Paylas.hazirla();
    if (O.Geri) O.Geri.hazirla();
    if (O.Sayac) O.Sayac.hazirla();
    if (O.Izin) O.Izin.hazirla();
    K.sesTusuGuncelle();

    K.menuyeDon(true);
    O.KullaniciEkrani.baslat();

    if (O.Kayit.bozukBulundu) setTimeout(() => O.KayitEkrani.bozukOneri(), 500);
    else if (!O.Y.Depo.calisiyor) setTimeout(() => O.Arayuz.bilgi(O.METIN.kayitYok), 500);

    K.sonZaman = performance.now();
    requestAnimationFrame(K.dongu);
  };

  K.saatGuncelle = function () {
    const el = document.getElementById('gcSaat');
    if (!el) return;
    const d = new Date();
    const iki = (n) => String(n).padStart(2, '0');
    el.textContent = iki(d.getHours()) + ':' + iki(d.getMinutes()) + '\n' + iki(d.getDate()) + '.' + iki(d.getMonth() + 1) + '.' + d.getFullYear();
  };

  /* Görev çubuğunun yüksekliği (büyük yazıda biraz artar) */
  K.gcYuk = () => A.ekran.gorevCubuguYuk + (document.body.classList.contains('buyuk-yazi') ? A.ekran.gorevCubuguBuyuk : 0);

  /* Pencere boyutu değişince her şeyi yeniden ölçekle */
  K.boyutla = function () {
    const W = Math.max(320, window.innerWidth), H = Math.max(240, window.innerHeight);
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    K.W = W; K.H = H; K.dpr = dpr;
    K._duraklatKare = 0; // boyut değişince tuval silinir: duraklatılmış olsa da yeniden çizilsin
    K.tuval.width = Math.round(W * dpr);
    K.tuval.height = Math.round(H * dpr);
    K.tuval.style.width = W + 'px';
    K.tuval.style.height = H + 'px';
    const E = A.ekran;
    const olcek = Y.sinirla(Math.min(W / E.tabanGen, H / E.tabanYuk), W < 700 ? E.olcekMinTelefon : E.olcekMin, E.olcekMax);
    // Kaos Modu'nda simge büyüklüğü bölüme göre değişir (1. bölümde iri, sonra küçülür)
    const carpan = (K.durum === 'oyun' ? K.mod && K.mod.simgeCarpani : O.SagTik && O.SagTik.simgeCarpani) || 1;   // menüde: Görünüm › Büyük / Orta / Küçük simgeler
    O.Simgeler.ayarla(Math.round(olcek * carpan * 100) / 100, dpr);
    O.Masaustu.boyutla(W, H - K.gcYuk(), O.Simgeler.olcek);
    if (K.durum === 'oyun' && K.mod === O.Kaos && O.Kaos.aktif && O.Masaustu.kutuSinir > 0 && !O.Kaos.galeri) O.Masaustu.kutuSinir = O.Kaos.kutuSiniriHesapla();
    if (K.durum === 'oyun' && K.mod === O.Firtina && O.Firtina.aktif) O.Firtina.kurallariUygula();   // ekran dönünce kutu sınırı ve hız yeni boya uysun
    O.Cop.yerlesim();
    if (O.Dogus) O.Dogus.gorunumUygula();
    O.Arkaplan.ciz(W, H, dpr);
    document.documentElement.style.setProperty('--gc-yuk', K.gcYuk() + 'px');
    if (O.Cop._tusAcik) O.Cop.tusYerlestir();
  };

  /* ---------- Ekran geçişleri ---------- */
  K.menuyeDon = function (ilk) {
    if (K.girisTemizle) K.girisTemizle();
    if (K.mod && K.mod.durdur) K.mod.durdur();
    K.mod = null;
    K.durum = 'menu';
    K.duraklatildi = false;
    document.body.classList.remove('oyunda', 'duraklatildi');
    O.Cop.tusGizle();
    O.Arayuz.afislerTemizle();
    K.boyutla();
    K.masaKur();
    K.yavasT = 0;
    K.menuYaz();
    if (!ilk && O.Basarim) O.Basarim.oturumOzeti();
    O.Arayuz.ekranGoster('menu', { sessiz: !!ilk, odaksiz: true });
  };

  /* Menünün arkasında düzenli bir masaüstü: simgeler ızgarada durur, zamanla kopup yüzmeye başlar (baslat.js) */
  K.masaKur = function () {
    const M = O.Masaustu;
    O.Efekt.temizle();
    M.temizle();
    M.modOlay = null;
    M.komboCarpan = 1;
    M.kutuSinir = 0;
    M.girisKilit = true;
    M.hizAyarla(A.serbest.hizlar.sakin);
    M.carpismaIzinli = true;
    O.Cop.kur([]);
    O.METIN.masaSabit.forEach((x) => M.simgeler.push(M.yeniSimge({ ad: x[0], tip: x[1] })));
    M.doldur(A.serbest.menuSimgeSayisi, { giris: true });
    M.diz(M.simgeler, { sirali: true });
    O.Baslat.masaKur();
  };

  /* Menüdeki Kaos Modu tuşunun altında: hangi bölümdesin, kaç gelişim puanın var */
  K.menuYaz = function () {
    if (O.Firtina) O.Firtina.menuYaz();
    const el = document.getElementById('menuKaosAlt');
    if (!el) return;
    const k = O.Kayit.veri.kaos;
    if (O.Gelisim) O.Gelisim.puan();   // bozuk kayıtta gelişim puanı tavanlanır
    el.textContent = k.bolum > 1 || k.gelisimPuani > 0
      ? Y.doldur(O.METIN.menuKaosBolum, { bolum: k.bolum, puan: Y.sayi(k.gelisimPuani) })
      : O.METIN.menuKaosAciklama;
    const rozet = document.getElementById('menuSinirsizRozet');
    if (rozet) rozet.hidden = !k.sinirsiz;
    const kad = O.Kullanici.ad();
    ['basAd', 'ayarKisiAd'].forEach((id) => { const e = document.getElementById(id); if (e) e.textContent = kad || O.METIN.basMisafir; });
    const unv = document.getElementById('menuUnvan');
    if (unv && O.Dogus) { const d = O.Dogus.sayi(); unv.hidden = !(kad || d > 0); unv.textContent = d > 0 ? Y.doldur(O.METIN.basUnvanDogus, { unvan: O.Dogus.unvan(), sayi: Y.sayi(d) }) : O.Dogus.unvan(); }
    if (O.Magaza && O.Magaza.menuIsareti) O.Magaza.menuIsareti();
  };

  /* Genel ağır çekim: sure saniye boyunca her şey olcek hızında akar */
  K.yavasla = function (sure, olcek) {
    if (O.Kayit.veri && O.Kayit.veri.ayarlar.azaltilmisHareket) sure *= 0.6;
    K.yavasT = Math.max(K.yavasT, sure);
    K.yavasOlcek = olcek;
  };

  /* Mod değişirken: gizli kalan düğmede odak kalmasın, sağ tık menüsü ve tıkla-tıkla beklemesi sıfırlansın
     (yoksa oyunda Enter gizli "Başla" düğmesine basıp oyunu baştan başlatır) */
  K.girisTemizle = function () {
    try { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); } catch (e) { /* */ }
    const sm = document.getElementById('sagMenu'); if (sm) sm.classList.remove('acik');
    if (O.Panel) O.Panel.temizle();
    if (O.SagTik) O.SagTik.temizle();
    if (K.tiklaTiklaIptal) K.tiklaTiklaIptal();
  };

  K.oyunaGec = function (mod) {
    K.girisTemizle();
    K.mod = mod;
    K.durum = 'oyun';
    K.rahatKullanildi = !!O.Kayit.veri.ayarlar.rahatMod;   // bu elde Rahat mod açıldı mı: açıldıysa el bitene kadar başarım yok
    K.duraklatildi = false;
    document.body.classList.add('oyunda');
    document.body.classList.remove('duraklatildi');
    O.Arayuz.ekranGoster(null);
    K.boyutla();
    // simgeler yeni alana göre yerleşsin
  };

  K.duraklat = function () {
    if (K.galeri || K.durum !== 'oyun' || K.duraklatildi) return;
    if (K.mod && K.mod.bitti) return;
    K.duraklatildi = true;
    document.body.classList.add('duraklatildi');
    K.girisTemizle();
    O.Masaustu.birak && O.Masaustu.kutu.aktif && (O.Masaustu.kutu.aktif = false);
    O.Masaustu.basili = null;
    O.Masaustu.bekleyen = null;   // tek tıkta bekleyen simge iptal
    O.Masaustu.simgeler.forEach((x) => { x.secili = false; });   // kutu çizerken duraklayınca seçim asılı kalmasın
    O.Cop.tusGizle();
    O.Arayuz.ekranGoster('duraklat', { sessiz: true });
    if (O.Ses) O.Ses.duraklat();
  };

  K.devam = function () {
    if (!K.duraklatildi) return;
    K.duraklatildi = false;
    document.body.classList.remove('duraklatildi');
    O.Arayuz.ekranGizle('duraklat', { sessiz: true });
    K.sonZaman = performance.now();
    if (O.Ses) O.Ses.devam();
  };

  K.sesTusuGuncelle = function () {
    const tus = document.getElementById('gcSes');
    const kapali = O.Kayit.veri.ayarlar.sesKapali;
    tus.classList.toggle('kapali', kapali);
    const m = kapali ? O.METIN.gcSesAc : O.METIN.gcSesKapat;
    tus.title = m; tus.setAttribute('aria-label', m);
  };

  /* ---------- Fare ---------- */
  K.konum = konum;
  function konum(e) {
    const r = K.tuval.getBoundingClientRect();
    const M = O.Masaustu;
    // fare pencere dışına çıksa da kutu ekran kenarında kalsın
    return {
      x: Y.sinirla(e.clientX - r.left, 0, M.W),
      y: Y.sinirla(e.clientY - r.top, 0, M.H),
    };
  }

  K.girisBagla = function () {
    const t = K.tuval;
    const M = O.Masaustu;
    let basiliId = null;
    // Tıkla-tıkla kutu (erişilebilirlik): ilk tık köşeyi koyar, ikinci tık karşı köşeyi
    let ikiTik = false, tik0 = null;
    const tiklaTiklaAcik = () => O.Kayit.veri.ayarlar.tiklaTikla === true;
    K.tiklaTiklaIptal = function () {
      if (!ikiTik) return false;
      ikiTik = false; tik0 = null;
      if (M.kutu && M.kutu.aktif) { M.kutu.aktif = false; M.kutu.solma = 0.18; }
      return true;
    };
    K.tiklaTiklaBekliyor = () => ikiTik;

    let copDokun = null;
    t.addEventListener('pointerdown', (e) => {
      if (O.Ses) O.Ses.baslat();
      if (ikiTik && (e.button === 2 || !K.oynaniyor())) { K.tiklaTiklaIptal(); return; }
      if (K.durum === 'menu' && O.Baslat && !O.Arayuz.acikEkran) { O.Baslat.masaBas(e); return; }   // menüdeki masaüstü
      if (e.button !== 0 || !K.oynaniyor()) return;
      e.preventDefault();
      const p = konum(e);
      if (ikiTik) {
        // ikinci tık: karşı köşe; bırakma normal yoldan yapılır
        ikiTik = false; tik0 = null;
        try { t.setPointerCapture(e.pointerId); } catch (er) { /* */ }
        basiliId = e.pointerId;
        M.surukle(p.x, p.y);
        return;
      }
      if (e.clientY > M.H) return; // görev çubuğu bölgesi
      if (K.mod && K.mod.dokun && !M.girisKilit && K.mod.dokun(p.x, p.y)) return;   // Kaos'un dertleri (kardeşin imleci, dev virüs…)
      try { t.setPointerCapture(e.pointerId); } catch (er) { /* */ }
      basiliId = e.pointerId;
      O.Cop.tusGizle();
      document.getElementById('sagMenu').classList.remove('acik');
      copDokun = O.Cop.uzerinde(p.x, p.y);   // dolu çöpe tıklandı mı? (Boşalt tuşu çıkar, seçim kutusu açık kalmaz)
      if (copDokun && !(copDokun.sayi > 0)) copDokun = null;
      M.basla(p.x, p.y);
      tik0 = { x: p.x, y: p.y };
    });

    // son dokunuş parmakla mı? (seçim sayacı parmağın altında kalmasın, titreşim yalnızca telefonda)
    window.addEventListener('pointerdown', (e) => { O.Masaustu.dokunma = e.pointerType === 'touch'; }, true);

    const hareket = (e) => {
      const p = konum(e);
      M.fare.x = p.x; M.fare.y = p.y;
      M.fare.icerde = e.clientX >= 0 && e.clientY >= 0 && e.clientX <= K.W && e.clientY <= M.H;
      if (basiliId !== null && e.pointerId === basiliId) {
        M.surukle(p.x, p.y);
      } else if (ikiTik && M.kutu && M.kutu.aktif) {
        M.surukle(p.x, p.y);
      } else if (K.oynaniyor()) {
        O.Cop.fareKontrol(p.x, p.y, false);
      } else if (K.durum === 'menu' && O.Baslat) O.Baslat.masaSurukle(e);
    };
    t.addEventListener('pointermove', hareket);

    const birak = (e) => {
      if (basiliId === null || (e && e.pointerId !== basiliId)) return;
      basiliId = null;
      if (e) {
        const p = konum(e);
        // tıkla-tıkla: kutu başladı ama fare kıpırdamadıysa kutuyu açık bırak, ikinci tığı bekle
        if (!copDokun && tiklaTiklaAcik() && tik0 && e.type === 'pointerup' && M.kutu && M.kutu.aktif && !M.basili
            && Math.hypot(p.x - tik0.x, p.y - tik0.y) < 8) {
          ikiTik = true; M.surukle(p.x, p.y);
          return;
        }
        const kucuk = tik0 && Math.hypot(p.x - tik0.x, p.y - tik0.y) < 10;
        tik0 = null;
        M.surukle(p.x, p.y);
        M.birak();
        if (copDokun && kucuk && e.type === 'pointerup') O.Cop.tusGoster(copDokun);
        copDokun = null;
        return;
      }
      copDokun = null;
      M.birak();
    };
    t.addEventListener('contextmenu', (e) => { if (ikiTik) { e.preventDefault(); K.tiklaTiklaIptal(); } });
    t.addEventListener('pointerup', birak);
    t.addEventListener('pointerup', (e) => { if (K.durum === 'menu' && O.Baslat) O.Baslat.masaBirak(e); });
    t.addEventListener('pointercancel', () => { if (O.Baslat) O.Baslat.masaIptal(); });
    t.addEventListener('pointercancel', birak);
    t.addEventListener('lostpointercapture', (e) => { if (basiliId !== null && e.pointerId === basiliId) birak(e); });
    t.addEventListener('pointerleave', () => { if (basiliId === null) M.fare.icerde = false; });

    // Boşalt tuşu
    const tus = document.getElementById('bosaltTusu');
    tus.addEventListener('pointerenter', () => O.Cop.fareKontrol(-1, -1, true));
    tus.addEventListener('pointermove', () => O.Cop.fareKontrol(-1, -1, true));
    tus.addEventListener('pointerleave', () => { O.Cop._tusZaman = performance.now() / 1000; });
    tus.addEventListener('click', () => { O.Cop.bosalt(O.Cop._tusKutu); O.Cop.tusGizle(); });

    // Sağ tık: tarayıcının menüsü değil, oyunun kendi menüsü
    const sagMenu = document.getElementById('sagMenu');
    const sagAc = (e) => {
      sagMenu.classList.add('acik');
      // menü görev çubuğunun üstünde ve ekran içinde kalsın (gerçek ölçüsüne göre)
      const mw = sagMenu.offsetWidth || 190, mh = sagMenu.offsetHeight || 54, alt = window.innerHeight - K.gcYuk() - 8;
      sagMenu.style.left = Math.max(4, Math.min(e.clientX, window.innerWidth - mw - 6)) + 'px';
      sagMenu.style.top = Math.max(4, Math.min(e.clientY, alt - mh)) + 'px';
      if (O.Ses) O.Ses.arayuzUzeri();
    };
    window.addEventListener('contextmenu', (e) => {
      if (e.target.closest && e.target.closest('input, textarea')) return;
      e.preventDefault();
      sagMenu.classList.remove('acik');
      if (K.durum === 'menu') { if (O.SagTik) O.SagTik.ac(e); return; }   // menüdeki masaüstü ve görev çubuğu: sagtik.js; oyunda yalnızca "Boşalt"
      if (!K.oynaniyor() || (K.mod && K.mod.bitti)) return;   // bitiş ekranında menü açılmaz
      const p = konum(e), b = O.Cop.uzerinde(p.x, p.y);
      if (!b) return;
      sagMenu._kutu = b;
      sagAc(e);
      O.Cop.tusGizle();
    });
    document.getElementById('sagMenuBosalt').addEventListener('click', () => {
      sagMenu.classList.remove('acik');
      O.Cop.bosalt(sagMenu._kutu);
    });
    window.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('#sagMenu')) sagMenu.classList.remove('acik');
    });

    // Sekme değişince / pencere odağı kaybolunca: otomatik duraklat, sesi kıs
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { K.duraklat(); if (O.Ses) O.Ses.kis(true); }
      else { if (O.Ses) O.Ses.kis(false); K.sonZaman = performance.now(); }
    });
    window.addEventListener('blur', () => { if (basiliId !== null) { basiliId = null; M.birak(); } if (O.Baslat) O.Baslat.masaIptal(); K.duraklat(); });
  };

  /* ---------- Tam ekran ----------
     Tarayıcılar sayfa açılır açılmaz tam ekrana geçmeye izin vermez; bir tıklama ya da tuş gerekir.
     Bu yüzden ilk tıklamada (ayar açıksa) tam ekrana geçeriz. F tuşu her an aç/kapat yapar. */
  K.tamEkranAcik = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  K.tamEkranAyarla = function (ac) {
    try {
      const kok = document.documentElement;
      if (ac && !K.tamEkranAcik()) {
        const f = kok.requestFullscreen || kok.webkitRequestFullscreen;
        if (f) { const s = f.call(kok); if (s && s.catch) s.catch(() => {}); }
      } else if (!ac && K.tamEkranAcik()) {
        const f = document.exitFullscreen || document.webkitExitFullscreen;
        if (f) { const s = f.call(document); if (s && s.catch) s.catch(() => {}); }
      }
    } catch (e) { /* tarayıcı izin vermedi: oyun yine oynanır */ }
  };
  K.tamEkranDegistir = function () { K.tamEkranAyarla(!K.tamEkranAcik()); };
  K.tamEkranIlkTik = function () {
    let yapildi = false;
    const dene = () => {
      if (yapildi) return;
      yapildi = true;
      window.removeEventListener('pointerdown', dene, true);
      window.removeEventListener('keydown', dene, true);
      const a = O.Kayit.veri && O.Kayit.veri.ayarlar;
      if (a && a.tamEkran !== false) K.tamEkranAyarla(true);
    };
    window.addEventListener('pointerdown', dene, true);
    window.addEventListener('keydown', dene, true);
  };

  /* ---------- Klavye ve tuşlar ---------- */
  K.tuslariBagla = function () {
    // Fareyle/dokunmayla basılan görev çubuğu düğmesinde odak kalmasın (sonra Enter sesi/duraklatmayı yanlışlıkla değiştirmesin)
    const gc = document.getElementById('gorevCubugu');
    if (gc) gc.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button'); if (b && e.detail > 0) b.blur(); });
    const U = O.Arayuz;
    // Fareyle ya da dokunarak oynanırken klavye çerçevesi görünmez; tuşla gezilince geri gelir (masaustu.css → body.fare)
    window.addEventListener('pointerdown', () => document.body.classList.add('fare'), true);
    window.addEventListener('keydown', (e) => { if (/^(Tab|Enter|Escape|Arrow)/.test(e.key)) document.body.classList.remove('fare'); }, true);
    // ses kilidi klavyeyle de açılır (Enter / Boşluk / Tab)
    window.addEventListener('keydown', (e) => { if (O.Ses && (e.key === 'Enter' || e.key === ' ' || e.key === 'Tab')) O.Ses.baslat(); }, true);
    window.addEventListener('keydown', (e) => {
      const yaziAlani = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
      if (e.key === 'Escape') {
        e.preventDefault();
        if (document.getElementById('sagMenu').classList.contains('acik')) { document.getElementById('sagMenu').classList.remove('acik'); return; }
        if (O.Panel.kapat(true)) return;
        if (U.acikEkran === 'bilgi') { const bt = U.$('bilgiTamam'); if (bt) bt.click(); return; }
        if (U.acikEkran === 'firtinason') { K.menuyeDon(); return; }
        if (U.acikEkran === 'ayarlar') { U.ayarlarKapat(); return; }
        if (U.acikEkran === 'dosya') { O.DosyaPenceresi.carpi(); return; }
        if (U.acikEkran === 'kalici') { O.DogusEkrani.kaliciKapat(); return; }
        if (K.tiklaTiklaIptal && K.tiklaTiklaIptal()) return;
        if (U.acikEkran === 'nasil' || U.acikEkran === 'gizlilik') { U.ekranGoster('menu'); return; }
        if (U.acikEkran === 'izin') { O.Izin.cevap(false); return; }
        if (U.acikEkran === 'basarimlar' || U.acikEkran === 'bolumler') { U.ekranGoster('menu'); return; }
        if (U.acikEkran === 'paylas') { O.Paylas.panelKapat(); return; }
        if (U.acikEkran === 'meydan') { if (!(O.Egitim && O.Egitim.ilkGiris())) U.ekranGoster('menu'); return; }
        if (U.acikEkran === 'kayit') { O.KayitEkrani.kapat(); return; }
        if (U.acikEkran === 'magaza') { const mt = U.$('magazaIkincil'); if (mt) mt.click(); else { O.Magaza.kapat(); K.menuyeDon(); } return; }
        if (K.durum === 'oyun') { if (K.duraklatildi) K.devam(); else K.duraklat(); }
        else if (U.acikEkran === 'serbest') K.menuyeDon();
        else if (U.acikEkran === 'menu') { if (!O.Baslat.gucKapat()) O.Baslat.kapa(); }
        else if (!U.acikEkran) O.Baslat.ac(true);
        return;
      }
      if (yaziAlani || (document.activeElement && document.activeElement.id === 'basAra')) return;
      if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) { K.tamEkranDegistir(); return; }
      if (K.durum === 'oyun') {
        // tarayıcının normal işlevlerini engelle (boşluk sayfayı kaydırmasın, Ctrl+A her şeyi seçmesin)
        if (e.key === ' ' || ((e.ctrlKey || e.metaKey) && (e.key === 'a' || e.key === 'A'))) e.preventDefault();
        if (!K.duraklatildi && (e.key === 'e' || e.key === 'E') && !e.ctrlKey && !e.metaKey && !e.repeat) {
          O.Cop.bosalt(O.Cop.tusKutuSec());
        }
        // Kaos Modu güçleri
        if (!K.duraklatildi && (K.mod === O.Kaos || K.mod === O.Egitim) && !e.repeat) {
          if ((e.ctrlKey || e.metaKey) && (e.key === 'a' || e.key === 'A')) O.Kaos.gucKullan('hepsiniSec');
          else if (e.key === ' ' && !e.ctrlKey) O.Kaos.gucKullan('yavaslat');
          else if ((e.key === 'b' || e.key === 'B') && !e.ctrlKey && !e.metaKey) O.Kaos.gucKullan('buyukKutu');
          else if ((e.key === 't' || e.key === 'T') && !e.ctrlKey && !e.metaKey) O.Kaos.ozelKullan();
        }
      }
    });

    U.$('menuSerbest').addEventListener('click', () => O.Serbest.panelAc());
    U.$('menuKaos').addEventListener('click', () => O.Bolumler.menuden());
    U.$('menuNasil').addEventListener('click', () => U.ekranGoster('nasil'));
    U.$('menuGizlilik').addEventListener('click', () => U.ekranGoster('gizlilik'));
    U.$('gizlilikKapat').addEventListener('click', () => U.ekranGoster('menu'));
    U.$('nasilEgitim').addEventListener('click', () => O.Egitim.baslat(false));
    U.$('nasilKapat').addEventListener('click', () => U.ekranGoster('menu'));
    U.$('menuAyarlar').addEventListener('click', () => U.ayarlarAc());
    U.$('duraklatAyarlar').addEventListener('click', () => U.ayarlarAc());
    U.$('gcDuraklat').addEventListener('click', () => K.duraklat());
    U.$('gcSes').addEventListener('click', () => {
      if (K.durum === 'menu') return;      // menüde hızlı ayarlar açılır (paneller.js)
      const a = O.Kayit.veri.ayarlar;
      a.sesKapali = !a.sesKapali;
      O.Kayit.kaydet();
      if (O.Ses) { O.Ses.baslat(); O.Ses.ayarlariUygula(); }
      K.sesTusuGuncelle();
      if (U.ayarlarYaz) U.ayarlarYaz();
      U.pop(U.$('gcSes'));
    });
    U.$('duraklatDevam').addEventListener('click', () => K.devam());
    U.$('duraklatBastan').addEventListener('click', () => {
      O.Arayuz.ekranGizle('duraklat', { sessiz: true });
      if (K.mod === O.Serbest) O.Serbest.baslat(O.Serbest.ayar);
      else if (K.mod === O.Firtina) O.Firtina.baslat();
      else if (K.mod === O.Egitim) O.Egitim.baslat();
      else if (K.mod === O.Kaos) {
        K.duraklatildi = false; document.body.classList.remove('duraklatildi');
        if (O.Kaos.sinavmi) O.Kaos.sinavBaslat(); else O.Kaos.baslat(O.Kaos.bolum);
      }
    });
    U.$('duraklatMenu').addEventListener('click', () => {
      if (K.mod !== O.Serbest || !O.Serbest.ozetGoster()) { K.menuyeDon(); return; }
      K.duraklatildi = false; document.body.classList.remove('duraklatildi');   // sonsuz el: önce özet, menüye oradan
      O.Arayuz.ekranGizle('duraklat', { sessiz: true });
      if (O.Ses) O.Ses.devam();
    });
    U.$('bitisTekrar').addEventListener('click', () => O.Serbest.tekrar());
    U.$('bitisMenu').addEventListener('click', () => K.menuyeDon());
  };

  /* ---------- Oyun döngüsü ---------- */
  K.dongu = function (simdi) {
    requestAnimationFrame(K.dongu);
    let gercekDt = (simdi - K.sonZaman) / 1000;
    K.sonZaman = simdi;
    if (!(gercekDt > 0)) gercekDt = 0;
    if (gercekDt > 0.1) gercekDt = 0.1;
    K.fps = K.fps * 0.95 + (gercekDt > 0 ? 1 / gercekDt : 60) * 0.05;

    const E = O.Efekt;
    const calis = K.durum === 'menu' || !K.duraklatildi;
    if (calis) {
      if (E.donma > 0) {
        E.donma -= gercekDt; // kısa donma: oyun bir an durur
      } else {
        let akis = gercekDt;
        if (K.yavasT > 0) { K.yavasT -= gercekDt; akis *= K.yavasOlcek; }
        K.birikim += akis;
        const adim = A.fizik.adim;
        let sayac = 0;
        while (K.birikim >= adim && sayac < A.fizik.maksAdimSayisi) {
          K.adim(adim);
          K.birikim -= adim;
          sayac++;
        }
        if (sayac >= A.fizik.maksAdimSayisi) K.birikim = 0;
      }
      O.Masaustu.secimGuncelle();
      O.Cop.secimVar = O.Masaustu.kutu.aktif && O.Masaustu.kutu.sayi > 0;
      E.sarsintiGuncelle(gercekDt);
    }
    O.Arayuz.guncelle(gercekDt);
    // Duraklatılmışken hiçbir şey değişmez: birkaç kare çizip (duraklat ekranı otursun) gereksiz yeniden çizimi atla
    if (calis) K._duraklatKare = 0;
    else if ((K._duraklatKare = (K._duraklatKare || 0) + 1) > 4) return;
    K.ciz(calis ? gercekDt : 0);
  };

  K.adim = function (dt) {
    if (K.durum === 'menu' && O.Baslat) O.Baslat.adim(dt);
    O.Masaustu.guncelle(dt);
    O.Cop.guncelle(dt);
    O.Efekt.guncelle(dt);
    if (K.mod && K.mod.guncelle) K.mod.guncelle(dt);
    if (O.MiniOyun && O.MiniOyun.aktif) O.MiniOyun.guncelle(dt);
  };

  K.ciz = function (gercekDt) {
    const c = K.c, dpr = K.dpr, E = O.Efekt;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(O.Arkaplan.tuval, 0, 0);
    const sx = E.sx * dpr, sy = E.sy * dpr;
    E.sxDpr = sx; E.syDpr = sy;
    c.setTransform(dpr, 0, 0, dpr, sx, sy);
    const M = O.Masaustu;
    const masa = K.durum === 'menu' && !O.Arayuz.acikEkran;   // menüde Başlat kapalı: simgelerin üzerine gelinebilir
    if (gercekDt > 0 && (K.oynaniyor() || masa) && !M.kutu.aktif && !M.basili) M.uzerindeki = M.fare.icerde ? M.uzerindeBul(M.fare.x, M.fare.y) : null;
    else if (M.kutu.aktif || K.durum === 'menu') M.uzerindeki = null;
    M.ciz(c, dpr, sx, sy);
    if (K.mod && K.mod.cizSimgeUstu) K.mod.cizSimgeUstu(c, dpr, sx, sy);
    O.Cop.cizArka(c, dpr, sx, sy);
    M.ucanCiz(c, dpr, sx, sy);
    O.Cop.cizOn(c, dpr, sx, sy);
    M.gostergeCiz(c);
    E.ciz(c, dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    M.kutuCiz(c, dpr, gercekDt);
    if (K.mod && K.mod.cizEkran) K.mod.cizEkran(c, K.W, K.H);
    if (O.MiniOyun && O.MiniOyun.aktif) O.MiniOyun.ciz();
    E.ustCiz(c, K.W, K.H);
  };

  /* ---------- Efekt galerisi için başlatma ----------
     araclar/efekt-galerisi.html aynı oyun motorunu kullanır; kayıt yapılmaz. */
  K.galeriBaslat = function (mod) {
    K.galeri = true;
    O.Kayit.yukle();
    O.Kayit.kaydet = () => false;
    O.Kayit.hemenKaydet = () => false;
    K.tuval = document.getElementById('sahne');
    K.c = K.tuval.getContext('2d', { alpha: false });
    O.Arayuz.metinleriYerlestir();
    O.Arayuz.tusSesleri();
    if (O.Baslat) O.Baslat.hazirla();
    K.mod = mod;
    K.durum = 'oyun';
    document.body.classList.add('oyunda');
    K.boyutla();
    window.addEventListener('resize', K.boyutla);
    K.girisBagla();
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if ((e.key === 'e' || e.key === 'E') && !e.repeat) O.Cop.bosalt(O.Cop.tusKutuSec());
      if (e.key === ' ') e.preventDefault();
    });
    K.sonZaman = performance.now();
    requestAnimationFrame(K.dongu);
  };

  /* Sayfa yüklenince başla (galeri sayfası kendisi başlatır) */
  if (!window.OYUN_GALERI) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', K.baslat);
    else K.baslat();
  }
})();
