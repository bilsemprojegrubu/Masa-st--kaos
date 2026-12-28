/* =====================================================================
   Masaüstü Kaosu – SERBEST MOD
   Rahatlatıcı, baskısız mod. Kaos Modu'ndan tamamen bağımsız:
   çöp sınırsız, kaybetmek yok; kutu istenirse 'Orta' (süre rekorları ayrı tutulur).
   - 1–1000 klasör
   - Sonsuz mod: masaüstü tamamen temizlenince yeni klasörler süzülerek gelir,
     dönüm noktalarında (100, 500, 1.000…) kutlama
   - Sonsuz kapalıyken: "Kalan" sayacı, sonda BİTİŞ ŞOVU
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const Y = O.Y;
  const MT = O.METIN;

  const SB = O.Serbest = {
    aktif: false,
    ayar: null,
    toplam: 0,          // bu oyunda atılan
    kutuSayisi: 0,      // çizilen (simge atılan) kutu sayısı
    enBuyukKombo: 0,
    sure: 0,
    basladi: false,
    bitti: false,
    gelisKuyrugu: 0,
    gelisBirikim: 0,
    gelisStil: 'kenar',
    donumNo: 0,
    sov: null,
    sayac: null,
  };

  /* ---------- Ayar paneli ---------- */
  /* Hız seçeneği: görünüm + ekran okuyucu için aria-checked birlikte güncellenir */
  function sec(ad, deger) {
    document.querySelectorAll('[data-' + ad + '].secenek').forEach((x) => {
      const secili = x.getAttribute('data-' + ad) === deger;
      x.classList.toggle('secili', secili);
      x.setAttribute('aria-checked', secili ? 'true' : 'false');
    });
  }
  const hizSec = (hiz) => sec('hiz', hiz);
  const kutuSec = (boy) => sec('kutu', boy === 'orta' ? 'orta' : 'sinirsiz');
  const secilen = (ad, yoksa) => { const x = document.querySelector('[data-' + ad + '].secenek.secili'); return x ? x.getAttribute('data-' + ad) : yoksa; };
  SB.panelHazirla = function () {
    const U = O.Arayuz;
    const kay = U.$('serbestKaydirici');
    const kutu = U.$('serbestSayi');
    const sonsuz = U.$('serbestSonsuz');
    const sa = O.Kayit.veri.serbest.sonAyar;

    const sayiAyarla = (v, kaynak) => {
      v = (typeof v === 'string' && v.trim() === '') ? NaN : Math.round(Number(v));
      if (!isFinite(v) || v < A.serbest.enAz) v = A.serbest.varsayilanSayi;   // boş / 0 / eksi / harf: varsayılana dön
      v = Y.sinirla(v, A.serbest.enAz, A.serbest.enCok);
      if (kaynak !== 'kay') kay.value = String(v);
      if (kaynak !== 'kutu') kutu.value = String(v);
      kay.style.setProperty('--oran', ((v - A.serbest.enAz) / (A.serbest.enCok - A.serbest.enAz) * 100) + '%');
      return v;
    };
    kay.min = String(A.serbest.enAz); kay.max = String(A.serbest.enCok);
    kutu.min = String(A.serbest.enAz); kutu.max = String(A.serbest.enCok);
    kay.addEventListener('input', () => {
      const v = sayiAyarla(kay.value, 'kay');
      if (O.Ses) O.Ses.kaydirici(v / A.serbest.enCok);
    });
    kutu.addEventListener('input', () => {
      if (kutu.value === '') return;
      sayiAyarla(kutu.value, 'kutu');
    });
    kutu.addEventListener('change', () => sayiAyarla(kutu.value));
    kutu.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); SB.panelBasla(); } });

    // hız seçenekleri
    document.querySelectorAll('#serbestHiz .secenek').forEach((b) => {
      b.addEventListener('click', () => {
        hizSec(b.getAttribute('data-hiz'));
        O.Arayuz.pop(b);
      });
    });
    document.querySelectorAll('#serbestKutu .secenek').forEach((b) => {
      b.addEventListener('click', () => { kutuSec(b.getAttribute('data-kutu')); O.Arayuz.pop(b); });
    });
    sonsuz.addEventListener('change', () => { if (O.Ses) O.Ses.kaydirici(sonsuz.checked ? 0.8 : 0.3); });
    const carp = U.$('serbestCarpisma');
    carp.addEventListener('change', () => { if (O.Ses) O.Ses.kaydirici(carp.checked ? 0.8 : 0.3); });
    carp.checked = sa.carpisma !== false;

    U.$('serbestBasla').addEventListener('click', () => SB.panelBasla());
    U.$('serbestKapat').addEventListener('click', () => O.Cekirdek.menuyeDon());

    SB._sayiAyarla = sayiAyarla;
    sayiAyarla(sa.sayi);
    sonsuz.checked = !!sa.sonsuz;
    kutuSec(sa.kutu);
    hizSec(sa.hiz);
  };

  SB.panelAc = function () {
    const sa = O.Kayit.veri.serbest.sonAyar;
    SB._sayiAyarla(sa.sayi);
    O.Arayuz.$('serbestSonsuz').checked = !!sa.sonsuz;
    O.Arayuz.$('serbestCarpisma').checked = sa.carpisma !== false;
    hizSec(sa.hiz);
    kutuSec(sa.kutu);
    O.Arayuz.ekranGoster('serbest');
  };

  SB.panelBasla = function () {
    const U = O.Arayuz;
    const sayi = SB._sayiAyarla(U.$('serbestSayi').value);
    const ayar = {
      sayi,
      sonsuz: U.$('serbestSonsuz').checked,
      carpisma: U.$('serbestCarpisma').checked,
      hiz: secilen('hiz', 'sakin'),
      kutu: secilen('kutu', 'sinirsiz'),
    };
    O.Kayit.veri.serbest.sonAyar = ayar;
    O.Kayit.kaydet();
    U.ekranGizle('serbest', { sessiz: true });
    SB.baslat(ayar);
  };

  /* ---------- Oyun ---------- */
  const orta = () => !!SB.ayar && SB.ayar.kutu === 'orta';
  /* Kutunun en uzun kenarı (piksel, 0 = sınırsız). Ekran dönünce de doğru kalsın diye her karede hesaplanır. */
  const kutuBoyu = () => (orta() ? Math.min(O.Masaustu.W, O.Masaustu.H) * A.serbest.ortaKutu : 0);
  const rekorAnahtari = () => String(SB.ayar.sayi) + (orta() ? 'o' : '');
  const sonsuzAnahtari = () => (orta() ? 'sonsuzRekorOrta' : 'sonsuzRekor');
  SB.baslat = function (ayar) {
    const M = O.Masaustu;
    SB.aktif = true;
    SB.ayar = ayar;
    if (O.MiniOyun) O.MiniOyun.kapat(true);   // 'Baştan başla' mini pencereyi kapatır
    SB.toplam = 0; SB.kutuSayisi = 0; SB.enBuyukKombo = 0; SB.sure = 0;
    SB.basladi = false; SB.bitti = false; SB.sonBirGosterildi = false;
    SB.bekleyen = 0; SB.molaSure = 0;
    SB.gelisKuyrugu = 0; SB.gelisBirikim = 0; SB.gelisHizi = 0;
    SB.donumNo = 0;
    SB.sov = null;
    SB.tumZamanBas = O.Kayit.veri.serbest.tumZamanToplam;

    O.Efekt.temizle();
    M.temizle();
    M.girisKilit = false;
    M.komboCarpan = 1.25;
    M.hizAyarla(A.serbest.hizlar[ayar.hiz] || A.serbest.hizlar.sakin);
    M.carpismaIzinli = ayar.carpisma !== false;
    O.Cop.kur([O.Cop.olustur({ kose: 'sagAlt', kapasite: Infinity, bosaltirkenKabul: true })]);
    M.kutuSinir = kutuBoyu(); M.kutuSinirRenk = null;
    M.modOlay = SB.olay;
    O.Seri.basla('serbest');
    M.doldur(ayar.sayi, { giris: true, dizili: true });

    O.Cekirdek.oyunaGec(SB);
    SB.sayacKur();
    if (O.Ses) O.Ses.pencereAc();
  };

  SB.sayacKur = function () {
    const U = O.Arayuz;
    const etiket = U.$('gcSayacEtiket');
    const deger = U.$('gcSayacDeger');
    const alt = U.$('gcSayacAlt');
    if (SB.ayar.sonsuz) {
      etiket.textContent = MT.gcToplam;
      alt.textContent = Y.doldur(MT.gcTumZamanlar, { sayi: Y.sayi(O.Kayit.veri.serbest.tumZamanToplam) });
      alt.hidden = false;
    } else {
      etiket.textContent = MT.gcKalan;
      alt.hidden = true;
    }
    if (!SB.sayac) SB.sayac = U.yuvarlayici(deger, 0);
    SB.sayac.ayarla(SB.ayar.sonsuz ? 0 : SB.ayar.sayi, true);
  };

  SB.kalan = function () {
    return O.Masaustu.simgeler.length + O.Masaustu.ucanlar.length;
  };

  SB.guncelle = function (dt) {
    if (!SB.aktif) return;
    O.Masaustu.kutuSinir = kutuBoyu();
    if (SB.basladi && !SB.bitti) SB.sure += dt;
    // sonsuz mod: önce masaüstü tamamen temizlenir, kısa bir nefesten sonra yeni parti gelir
    if (SB.ayar.sonsuz && SB.bekleyen > 0 && SB.gelisKuyrugu === 0 && SB.kalan() === 0) {
      if (SB.molaSure === 0) tertemiz();
      SB.molaSure += dt;
      if (SB.molaSure >= A.serbest.temizMola) {
        SB.gelisKuyrugu = SB.bekleyen; SB.bekleyen = 0; SB.molaSure = 0;
        // gelişler bazen kenarlardan, bazen yukarıdan yağarak
        SB.gelisStil = Math.random() < 0.6 ? 'kenar' : 'yagmur';
      }
    }
    // yeni parti birkaç saniyeye yayılarak gelir
    if (SB.ayar.sonsuz && SB.gelisKuyrugu > 0) {
      // hız tüm parti için sabit tutulur (kalan sayıya bağlı olsaydı kuyruğun kuyruğu uzayıp masaüstü uzun süre boş kalırdı)
      SB.gelisHizi = Math.max(SB.gelisHizi || 0, A.serbest.gelisHiziMin, SB.gelisKuyrugu / A.serbest.gelisSuresi);
      const hiz = SB.gelisHizi;
      SB.gelisBirikim += hiz * dt;
      while (SB.gelisBirikim >= 1 && SB.gelisKuyrugu > 0) {
        SB.gelisBirikim -= 1;
        SB.gelisKuyrugu--;
        O.Masaustu.kenardanEkle(SB.gelisStil);
      }
      if (SB.gelisKuyrugu === 0) { SB.gelisBirikim = 0; SB.gelisHizi = 0; }
    }
    const M = O.Masaustu;
    O.Seri.guncelle(dt, M.ucanlar.length > 0 || M.zincirler.length > 0 || M.simgeler.length <= 2 || O.Cop.kutular.some((b) => b.bosaltiliyor));
    if (SB.sov) sovGuncelle(dt);
  };

  /* Masaüstünden gelen olaylar */
  SB.olay = function (ad, a, b) {
    if (!SB.aktif) return;
    if (ad === 'bosCopBosaltildi' && O.Basarim) O.Basarim.olay('bosKutu');
    if (ad === 'kutuBasladi') {
      SB.basladi = true;
    } else if (ad === 'kutuBirakildi') {
      SB.basladi = true;
      SB.kutuSayisi++;
      if (O.Basarim) O.Basarim.olay('kutu', { yakalanan: a });
      if (SB.ayar.sonsuz) {
        SB.bekleyen += a;   // hemen gelmez: masaüstü boşalınca gelir
      }
    } else if (ad === 'simgeIndi') {
      SB.toplam++;
      O.Kayit.veri.serbest.tumZamanToplam++;
      if (SB.ayar.sonsuz) {
        SB.sayac.ayarla(SB.toplam);
        donumKontrol();
      } else {
        SB.sayac.ayarla(SB.kalan());
        sonBirTane();
      }
    } else if (ad === 'zincirBitti') {
      if (O.Basarim) O.Basarim.olay('zincir', { inen: a.inen });
      if (a.inen > SB.enBuyukKombo) SB.enBuyukKombo = a.inen;
      // son atışta seri kutlaması yok: hemen ardından bitiş şovu geliyor
      if (a.inen > 0 && !SB.bitti && (SB.ayar.sonsuz || SB.kalan() > 0)) O.Seri.ekle(a.inen, b >= 0);
      if (a.inen > O.Kayit.veri.serbest.enBuyukKombo) O.Kayit.veri.serbest.enBuyukKombo = a.inen;
      O.Kayit.kaydet();
      if (SB.ayar.sonsuz) {
        O.Arayuz.$('gcSayacAlt').textContent = Y.doldur(MT.gcTumZamanlar, { sayi: Y.sayi(O.Kayit.veri.serbest.tumZamanToplam) });
      } else if (!SB.bitti && SB.kalan() === 0) {
        SB.bitisSovu();
      }
    }
  };

  /* Peggle'daki "son vuruş" gerilimi: masaüstünde tek simge kalınca küçük bir vurgu */
  function sonBirTane() {
    if (SB.bitti || SB.ayar.sayi < 10 || SB.sonBirGosterildi || SB.kalan() !== 1) return;
    if (O.Masaustu.simgeler.length !== 1) return;   // sonuncu zaten havadaysa söylemenin anlamı yok
    SB.sonBirGosterildi = true;
    const M = O.Masaustu, E = O.Efekt;
    E.yazi(Y.sec(MT.sonBirTane), M.W / 2, M.H * 0.34, { boyut: 30 * Math.min(1.25, M.olcek), renk: '#ffd166', sure: 1.3, vy: -18, egim: 0 });
    E.halka(M.W / 2, M.H * 0.34, { r1: 120, sure: 0.5, renk: '#ffd166', kalinlik: 3 });
    if (O.Ses && O.Ses.kademeAtla) O.Ses.kademeAtla(1, 0);
  }

  /* Sonsuz modda masaüstü boşalınca, yeni parti gelmeden önceki kısa kutlama */
  function tertemiz() {
    if (SB.ayar.sayi < 10) return;
    const M = O.Masaustu, E = O.Efekt;
    E.yazi(MT.sonsuzTemiz, M.W / 2, M.H * 0.4, { boyut: 34 * Math.min(1.25, M.olcek), renk: '#ffd166', sure: 1.4, vy: -18, egim: 0 });
    if (O.Ses && O.Ses.kademeAtla) O.Ses.kademeAtla(1, 0);
  }

  function donumKontrol() {
    const liste = A.serbest.donumNoktalari;
    while (SB.donumNo < liste.length && SB.toplam >= liste[SB.donumNo]) {
      const n = liste[SB.donumNo];
      SB.donumNo++;
      donumKutla(n, SB.donumNo);
    }
  }

  /* Dönüm noktası kutlaması: kısa ama gösterişli, oyunu durdurmaz */
  function donumKutla(n, sira) {
    const M = O.Masaustu, E = O.Efekt;
    O.Arayuz.afis(Y.doldur(MT.donumBaslik, { sayi: Y.sayi(n) }), Y.sec(MT.donumAltlar), { sinif: 'afis-donum' });
    const adet = Math.min(6, 2 + sira);
    for (let i = 0; i < adet; i++) {
      E.fisek(Y.rast(M.W * 0.15, M.W * 0.85), Y.rast(M.H * 0.12, M.H * 0.4), { gecikme: i * 0.22 });
    }
    E.sars(0.15);
    if (O.Ses) O.Ses.donumNoktasi();
  }

  /* ---------- BİTİŞ ŞOVU ---------- */
  SB.bitisSovu = function () {
    SB.bitti = true;
    O.Seri.bitir();
    O.Masaustu.girisKilit = true;
    O.Masaustu.kutu.aktif = false;
    O.Cop.tusGizle();   // bitiş ekranında Boşalt tuşu ve sağ tık menüsü kalmasın
    const sm = document.getElementById('sagMenu'); if (sm) sm.classList.remove('acik');
    const sayi = SB.ayar.sayi;
    const kayit = O.Kayit.veri.serbest;
    const anahtar = rekorAnahtari();
    const eski = kayit.rekorlar[anahtar];
    const yeniRekor = !(eski > 0) || SB.sure < eski;
    if (yeniRekor) kayit.rekorlar[anahtar] = Math.round(SB.sure * 1000) / 1000;
    O.Kayit.kaydet();
    SB.sov = {
      t: 0, adim: 0,
      tekVurus: SB.kutuSayisi === 1 && sayi >= 2,
      yeniRekor, eskiRekor: eski,
    };
    if (O.Basarim) O.Basarim.olay('serbestBitti', { sayi, sonsuz: !!SB.ayar.sonsuz });
    O.Efekt.don(120);
    // beklemek istemeyen dokunur: gösteri sürer, özet hemen açılır. Parmak kalkınca açılır ve o dokunuş
    // (ya da çift dokunuşun ikincisi) altta beliren tuşa basmış sayılmaz.
    const s = SB.sov, TUR = ['pointerdown', 'pointerup', 'keydown', 'click'];
    let basildi = false, yut = 0;
    const birak = () => TUR.forEach((t) => document.removeEventListener(t, atla, true));
    const atla = (e) => {
      if (e.type === 'click') { if (performance.now() < yut) { e.preventDefault(); e.stopPropagation(); } else if (yut) birak(); return; }
      if (yut) return;
      if (SB.sov !== s || s.ekran) { birak(); return; }
      if (s.t < A.serbest.sovAtla || O.Arayuz.acikEkran) return;
      if (e.type === 'pointerdown') { basildi = true; return; }
      if (e.type === 'pointerup' ? !basildi : e.key !== 'Enter' && e.key !== ' ') return;
      s.atla = true;
      if (e.type === 'pointerup') yut = performance.now() + A.serbest.sovKoruma * 1000; else birak();
    };
    TUR.forEach((t) => document.addEventListener(t, atla, true));
    if (O.Ses) O.Ses.muzikKis(6.5, 0.0); // önce bir an sessizlik, sonra kutlama öne çıksın
  };

  function sovGuncelle(dt) {
    const s = SB.sov;
    const M = O.Masaustu, E = O.Efekt, C = O.Cop;
    s.t += dt;
    const cop = C.kutular[0];
    const ag = C.agiz(cop);
    // 0.0–0.55 sn: bir an sessizlik (sadece çöp kutusu derin bir nefes alır)
    if (s.adim === 0) {
      s.adim = 1;
      cop.mutlu = 0;
    }
    if (s.adim === 1 && s.t > 0.55) {
      s.adim = 2;
      // masaüstü "tertemiz" parıltıyla aydınlanır
      E.parilt(1.2);
      if (O.Ses) O.Ses.parilti();
      for (let i = 0; i < 40; i++) {
        E.ekle(E.TIP.YILDIZ, Y.rast(0, M.W), Y.rast(0, M.H), Y.rast(-10, 10), Y.rast(-30, -5), Y.rast(0.6, 1.4), Y.rast(4, 9), '#ffffff', 0, 0.5);
      }
    }
    // çöp kutusu şişer…
    if (s.adim >= 2 && s.adim < 4 && s.t > 0.9) {
      cop.olX.d = Y.lerp(cop.olX.d, 1.32, Math.min(1, dt * 6));
      cop.olY.d = Y.lerp(cop.olY.d, 1.38, Math.min(1, dt * 6));
      cop.egim.d = Math.sin(s.t * 40) * 0.08;
      if (s.adim === 2) s.adim = 3;
    }
    // …ve konfeti gibi patlar
    if (s.adim < 4 && (s.atla || (s.adim === 3 && s.t > 1.55))) {
      s.adim = 4;
      cop.olX.h = -9; cop.olY.h = -12; cop.mutlu = 2.5; cop.sayi = 0;
      E.konfeti(ag.x, ag.y, 260, { yayilma: 2.2, hizMin: 400, hizMax: 1000 });
      E.patlat(ag.x, ag.y, 140, { tip: E.TIP.KIVILCIM, hizMin: 200, hizMax: 700, omurMin: 0.6, omurMax: 1.3 });
      E.halka(ag.x, ag.y, { r1: 320, sure: 0.7, renk: '#ffffff', kalinlik: 6 });
      E.halka(ag.x, ag.y, { r1: 200, sure: 0.55, renk: '#ffd166', kalinlik: 4 });
      E.sars(0.7);
      E.don(70);
      if (O.Ses) { O.Ses.patlama(E.pan(ag.x)); O.Ses.zaferMelodisi(); }
      // havai fişekler
      for (let i = 0; i < 4; i++) E.fisek(Y.rast(M.W * 0.12, M.W * 0.88), Y.rast(M.H * 0.1, M.H * 0.38), { gecikme: 0.15 + i * 0.28 });
    }
    // patlama görülsün, pencere sonra gelsin
    if (s.adim === 4 && !s.ekran && (s.atla || s.t > A.serbest.sovEkran)) { s.ekran = true; bitisEkraniGoster(s); }
    // gökyüzünden yavaşça konfeti yağmaya devam etsin
    if (s.adim === 4 && s.t < 6 && !E.azaltilmis()) {
      s.yagmur = (s.yagmur || 0) + dt;
      while (s.yagmur > 0.03) {
        s.yagmur -= 0.03;
        E.ekle(E.TIP.KONFETI, Y.rast(0, M.W), -10, Y.rast(-30, 30), Y.rast(40, 120), Y.rast(3, 5), Y.rast(5, 8), Y.sec(E.palet), 60, 0.4);
      }
    }
  }

  /* Sonsuz ayarda biten bir an yok: oyuncu menüye dönerken eli özetlenir. Özet açıldıysa true (menüye özetten dönülür). */
  SB.ozetGoster = function () {
    if (!SB.aktif || SB.bitti || !SB.ayar.sonsuz || SB.toplam < A.serbest.ozetEnAz) return false;
    SB.bitti = true;
    O.Seri.bitir();
    if (O.MiniOyun) O.MiniOyun.kapat(true);
    O.Masaustu.girisKilit = true;
    const k = O.Kayit.veri.serbest, ra = sonsuzAnahtari(), yeniRekor = SB.toplam > (k[ra] || 0), ilk = !k[ra];
    if (yeniRekor) { k[ra] = SB.toplam; O.Kayit.kaydet(); }
    if (O.Basarim) { O.Basarim.oturum.klasor = 0; O.Basarim.oturum.kazanilan = 0; }   // aynı sayılar menüde bir de afişle söylenmesin
    bitisEkraniGoster({ sonsuz: true, tekVurus: false, yeniRekor: yeniRekor && !ilk });
    return true;
  };

  function bitisEkraniGoster(s) {
    const U = O.Arayuz;
    const el = U.$('ekran-bitis');
    // başlık harf harf zıplasın
    const baslik = U.$('bitisBaslik');
    baslik.textContent = '';
    // kelimeler bölünmesin: her kelime kendi kutusunda, satır yalnız kelime arasında kırılır
    let sira = 0;
    (s.sonsuz ? MT.ozetBaslik : MT.bitisBaslik).split(' ').forEach((kelime, k) => {
      if (k > 0) baslik.appendChild(document.createTextNode(' '));
      const kk = document.createElement('span');
      kk.className = 'kelime';
      Array.from(kelime).forEach((h) => {
        const sp = document.createElement('span');
        sp.className = 'harf';
        sp.style.animationDelay = (sira++ * 0.045) + 's';
        sp.textContent = h;
        kk.appendChild(sp);
      });
      baslik.appendChild(kk);
      sira++;
    });
    let adEl = U.$('bitisAd');
    if (!adEl) { adEl = document.createElement('p'); adEl.id = 'bitisAd'; adEl.className = 'bitis-ad'; baslik.parentNode.insertBefore(adEl, baslik.nextSibling); }
    adEl.textContent = O.Kullanici && O.Kullanici.var() ? O.Kullanici.hitap(Y.sec(MT.kullanici.bitisSozleri)) : ''; // özel an: adla hitap
    U.$('bitisTekVurus').hidden = !s.tekVurus;
    // istatistikler
    const rekorAd = s.sonsuz ? MT.ozetRekor : MT.bitisRekor, sk = O.Kayit.veri.serbest;
    const satirlar = [
      [MT.bitisSure, Y.sure(SB.sure)],
      [MT.bitisKlasor, Y.sayi(SB.toplam)],
      [MT.bitisEnBuyukKombo, 'x' + Y.sayi(SB.enBuyukKombo)],
      [MT.bitisKutuSayisi, Y.sayi(SB.kutuSayisi)],
      [orta() ? Y.doldur(MT.ortaKutuyla, { ad: rekorAd }) : rekorAd, s.sonsuz ? Y.sayi(sk[sonsuzAnahtari()]) : Y.sure(sk.rekorlar[rekorAnahtari()])],
    ];
    const tablo = U.$('bitisIstatistik');
    tablo.textContent = '';
    satirlar.forEach(([ad, deger], i) => {
      const sat = document.createElement('div');
      sat.className = 'ist-satir';
      sat.style.animationDelay = (0.35 + i * 0.16) + 's';
      const a = document.createElement('span'); a.className = 'ist-ad'; a.textContent = ad;
      const d = document.createElement('span'); d.className = 'ist-deger'; d.textContent = deger;
      sat.appendChild(a); sat.appendChild(d);
      if (i === 4 && s.yeniRekor) {
        const r = document.createElement('span'); r.className = 'rekor-rozet'; r.textContent = MT.bitisYeniRekor;
        sat.appendChild(r);
      }
      tablo.appendChild(sat);
    });
    // istatistik satırları belirdikçe tıkırtı
    satirlar.forEach((_, i) => setTimeout(() => { if (SB.bitti && O.Ses) O.Ses.sayacTik(i); }, (0.35 + i * 0.16) * 1000 + 120));
    if (s.yeniRekor) setTimeout(() => { if (SB.bitti && O.Ses) O.Ses.yeniRekor(); if (SB.bitti && O.Basarim) O.Basarim.rekor(true); }, (0.35 + 4 * 0.16) * 1000 + 300);
    const tus = el.querySelector('.bitis-tuslar');
    const eskiP = tus.querySelector('.paylas-tus'); if (eskiP) eskiP.remove();
    if (O.Paylas && !s.sonsuz) tus.appendChild(O.Paylas.tusYap({ tip: 'r', sayi: SB.ayar.sayi, deger: Math.round(SB.sure * 10) / 10, rekorDegil: !s.yeniRekor, orta: orta() }, s.yeniRekor));
    U.ekranGoster('bitis', { sessiz: true, odaksiz: true });
    setTimeout(() => { const t = U.$('bitisTekrar'); if (t && SB.bitti) try { t.focus({ preventScroll: true }); } catch (e) { /* */ } }, 750);
    el.classList.toggle('tek-vurus', s.tekVurus);
  }

  /* ---------- Efekt galerisi için ---------- */
  SB.sovDemo = function (sayi) {
    SB.aktif = true;
    SB.ayar = { sayi: sayi || 50, sonsuz: false, hiz: 'sakin' };
    SB.toplam = SB.ayar.sayi; SB.kutuSayisi = 1; SB.enBuyukKombo = SB.ayar.sayi; SB.sure = 4.2;
    SB.bitti = false;
    SB.bitisSovu();
  };
  SB.sovKapat = function () {
    SB.aktif = false; SB.sov = null; SB.bitti = false;
    O.Masaustu.girisKilit = false;
    O.Arayuz.ekranGizle('bitis', { sessiz: true });
  };
  SB.donumDemo = function (n) { donumKutla(n || 1000, 3); };

  SB.tekrar = function () {
    O.Arayuz.ekranGizle('bitis', { sessiz: true });
    SB.baslat(SB.ayar);
  };

  SB.cizSimgeUstu = function (c) { if (SB.aktif) O.Seri.ciz(c); };

  SB.durdur = function () {
    SB.aktif = false;
    O.Seri.bitir();
    SB.sov = null;
    SB.bitti = false;
    if (O.MiniOyun) O.MiniOyun.kapat(true);   // duraklatıp menüye dönünce mini pencere kalmasın
    O.Masaustu.modOlay = null; O.Masaustu.kutuSinir = 0;
    O.Kayit.kaydet();
  };
})();
