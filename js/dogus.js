/* =====================================================================
   Masaüstü Kaosu – YENİDEN DOĞUŞ ("Yeniden Başlat") – mantık kısmı
   Doğuş Yıldızı, Kalıcı Mağaza, unvanlar, görünüş ödülleri, onay zinciri mesajları.
   Ekranlar js/dogusekrani.js'te. Bütün sayılar ayarlar.js → dogus bölümünde.
   Bu dosya araclar/denge.html tarafından da kullanılır (oyun açık olmadan).
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const DA = A.dogus;
  const Y = O.Y;

  const D = O.Dogus = { zincir: null };

  const bosKayit = { sinirsiz: false, oynananSure: 0, tirmanisAtilan: 0, sinirsizSonrasi: 0, bolum: 1, gelisimPuani: 0, yukseltmeler: {}, dogus: { sayi: 0, yildiz: 0, toplamYildiz: 0, kalici: {}, sahip: {}, secili: {}, gorulenMesaj: [], kaosPlus: false } };
  const kaos = () => (O.Kayit && O.Kayit.veri ? O.Kayit.veri.kaos : bosKayit);
  const veri = () => kaos().dogus;

  /* ---------- Temel bilgiler ---------- */
  D.sayi = () => veri().sayi;
  D.yildiz = () => veri().yildiz;
  D.acik = () => !!kaos().sinirsiz;                  // Yeniden Başlat sadece Sınırsız Kutu'dan sonra
  D.icerikAcik = (ad) => D.sayi() >= DA.icerik[ad];
  D.kaosPlusAcik = () => D.icerikAcik('kaosPlus');
  D.kaosPlusAktif = () => D.kaosPlusAcik() && !!veri().kaosPlus;

  /* Unvan: doğuş sayısına göre */
  D.unvanNo = () => {
    let n = 0;
    DA.unvanEsikleri.forEach((e, i) => { if (D.sayi() >= e) n = i; });
    return n;
  };
  D.unvan = () => O.METIN.unvanlar[D.unvanNo()];

  /* Doğmadan önce kazanılacak yıldız: sabit + Sınırsız'dan sonraki her 5 bölüm için 1 (Kaos+ açıksa iki kat) */
  D.kazanilacakYildiz = () => {
    const temel = DA.yildizTaban + Math.floor(kaos().sinirsizSonrasi / DA.yildizBolumBasi);
    return temel * (D.kaosPlusAktif() ? DA.kaosPlusCarpan : 1);
  };

  /* ---------- Kalıcı Mağaza ---------- */
  D.kaliciSeviye = (id) => Math.max(0, Math.min(DA.kalici[id] ? DA.kalici[id].fiyat.length : 0, Math.floor(Number(veri().kalici[id]) || 0)));
  D.kaliciEnYuksek = (id) => DA.kalici[id].fiyat.length;
  D.kaliciTamam = (id) => D.kaliciSeviye(id) >= D.kaliciEnYuksek(id);
  D.kaliciFiyat = (id) => (D.kaliciTamam(id) ? null : DA.kalici[id].fiyat[D.kaliciSeviye(id)]);
  D.kaliciAlinabilir = (id) => {
    if (D.kaliciTamam(id)) return { ok: false, neden: 'tamam' };
    if (D.yildiz() < D.kaliciFiyat(id)) return { ok: false, neden: 'yildiz', eksik: D.kaliciFiyat(id) - D.yildiz() };
    return { ok: true };
  };
  D.kaliciAl = (id) => {
    const d = D.kaliciAlinabilir(id);
    if (!d.ok) return d;
    const fiyat = D.kaliciFiyat(id);
    veri().yildiz -= fiyat;
    veri().kalici[id] = D.kaliciSeviye(id) + 1;
    O.Kayit.hemenKaydet();
    return { ok: true, id, fiyat, seviye: veri().kalici[id] };
  };

  /* Kalıcı avantajların oyuna etkisi */
  const kd = (id) => DA.kalici[id];
  const sev = (id) => D.kaliciSeviye(id);
  D.altinPuanCarpani = () => 1 + sev('altinPuan') * kd('altinPuan').artis;
  D.hizliBaslaSeviye = () => sev('hizliBasla');                         // 0..4: kutu bu basamak boyunda başlar
  D.hizliBaslaCm = () => (sev('hizliBasla') > 0 ? kd('hizliBasla').cm[sev('hizliBasla') - 1] : 0);
  D.geriYukleHak = () => (sev('geriYukle') > 0 ? kd('geriYukle').hak[sev('geriYukle') - 1] : 0);
  D.uyariIsigi = () => sev('uyariIsigi') > 0;
  D.otoBosalt = () => (sev('otoBosalt') > 0 ? kd('otoBosalt').sure[sev('otoBosalt') - 1] : 0); // 0 = yok, değilse boşaltma süresi (sn)
  D.supurge = () => (sev('supurge') > 0 ? { aralik: kd('supurge').aralik[sev('supurge') - 1], adet: kd('supurge').adet[sev('supurge') - 1] } : null);
  D.miniEk = () => (sev('miniSure') > 0 ? kd('miniSure').ek[sev('miniSure') - 1] : 0);
  D.gucleBasla = () => (sev('gucleBasla') > 0 ? kd('gucleBasla').adet[sev('gucleBasla') - 1] : 0);
  D.komboEk = () => (sev('komboUstali') > 0 ? kd('komboUstali').artis[sev('komboUstali') - 1] : 0);

  /* Tırmanış çarpanı (her doğuşta tırmanış kısalır) ve toplam puan çarpanı */
  D.tirmanisCarpani = (sayi) => {
    const t = DA.tirmanisCarpani;
    sayi = sayi === undefined ? D.sayi() : sayi;
    return t[Math.min(sayi, t.length - 1)];
  };
  D.gpCarpan = () => D.tirmanisCarpani() * D.altinPuanCarpani();

  /* ---------- Görünüş ödülleri ---------- */
  D.GORUNUM_KATEGORILERI = ['cop', 'tema', 'kutu', 'simge', 'efekt'];
  D.gorunumFiyat = (kat, id) => DA.gorunum[kat][id];
  D.sahipMi = (kat, id) => !id || !!veri().sahip[kat + '.' + id] || DA.gorunum[kat][id] === 0 && D.gorunumAcikMi(kat, id);
  D.gorunumAcikMi = (kat, id) => !(kat === 'tema' && id === 'gece') || D.icerikAcik('geceTemasi');
  D.secili = (kat) => veri().secili[kat] || '';
  D.sec = (kat, id) => {
    if (id && !D.sahipMi(kat, id)) return false;
    veri().secili[kat] = id || '';
    O.Kayit.hemenKaydet();
    return true;
  };
  D.gorunumAl = (kat, id) => {
    if (D.sahipMi(kat, id)) return { ok: false, neden: 'var' };
    const f = D.gorunumFiyat(kat, id);
    if (D.yildiz() < f) return { ok: false, neden: 'yildiz', eksik: f - D.yildiz() };
    veri().yildiz -= f;
    veri().sahip[kat + '.' + id] = true;
    veri().secili[kat] = id; // alınca hemen kullan
    O.Kayit.hemenKaydet();
    return { ok: true, kat, id, fiyat: f };
  };

  /* Görünümleri oyuna uygula: çöp kutusu renkleri, masaüstü teması, simge paketi (kutu ve efekt çizilirken okunur) */
  const COP = {
    altin: { govde: '#f2b705', govdeKoyu: '#b98400', govdeAcik: '#ffe27a', kapak: '#ffd34d', kapakKoyu: '#a87500', ic: '#5a3d00' },
    roket: { govde: '#e84a4a', govdeKoyu: '#a82c33', govdeAcik: '#ff9b9b', kapak: '#f4f4fb', kapakKoyu: '#aab2c8', ic: '#4a1218' },
    karadelik: { govde: '#2b1b4f', govdeKoyu: '#150a30', govdeAcik: '#7a4cff', kapak: '#3a2670', kapakKoyu: '#0e0620', ic: '#05020f' },
    canavar: { govde: '#7ac943', govdeKoyu: '#4a8f1f', govdeAcik: '#c4f58a', kapak: '#9b5de5', kapakKoyu: '#5f2fa8', ic: '#2d1a4a' },
  };
  const TEMA = {
    gece: { gunduz: false, gok: ['#05071a', '#0b1033', '#16204f', '#243a7a', '#3d5fa3'], tepeler: ['#1a2350', '#121a3d', '#0b1230', '#060a22'], yildiz: 'rgba(255,255,255,0.95)', gunes: '#d9e6ff' },
    okyanus: { gunduz: false, gok: ['#0b3d6b', '#126fa8', '#2aa3c9', '#7fd6d6', '#d4f5e9'], tepeler: ['#145a85', '#0f4a70', '#0a3a5a', '#052840'], yildiz: 'rgba(255,255,255,0.7)', gunes: '#fff4b0' },
    orman: { gunduz: false, gok: ['#10351f', '#1f5a34', '#4a8f4f', '#a8d27a', '#f4e8a0'], tepeler: ['#1c4d2c', '#143a22', '#0e2c19', '#082010'], yildiz: 'rgba(255,255,255,0.6)', gunes: '#fff0a0' },
  };
  const PAKET = { neon: 'saturate(1.9) contrast(1.15) brightness(1.1)', pastel: 'saturate(0.6) brightness(1.25)', retro: 'sepia(0.7) saturate(1.3) hue-rotate(-12deg)' };
  let orijinal = null;
  D.gorunumUygula = () => {
    if (!orijinal) orijinal = { cop: Object.assign({}, A.tema.cop), ark: JSON.parse(JSON.stringify(A.tema.arkaplan)) };
    const kayitli = !!(O.Kayit && O.Kayit.veri);
    const sec = (k) => (kayitli ? D.secili(k) : '');
    Object.assign(A.tema.cop, orijinal.cop, COP[(O.Cop && O.Cop.deneme) || sec('cop')] || {}); // cop.js bu nesneyi başta saklıyor: yerinde değiştir
    A.tema.arkaplan = Object.assign(JSON.parse(JSON.stringify(orijinal.ark)), TEMA[sec('tema')] || {});
    const f = PAKET[sec('simge')] || '';
    if (O.Simgeler && O.Simgeler.paket !== f) { O.Simgeler.paket = f; O.Simgeler.onbellek.clear(); O.Simgeler.surum++; }
  };
  const _sec = D.sec, _al = D.gorunumAl;
  D.sec = (kat, id) => { const r = _sec(kat, id); if (r) { D.gorunumUygula(); if (O.Cekirdek && O.Cekirdek.boyutla) O.Cekirdek.boyutla(); } return r; };
  D.gorunumAl = (kat, id) => { const r = _al(kat, id); if (r.ok) { D.gorunumUygula(); if (O.Cekirdek && O.Cekirdek.boyutla) O.Cekirdek.boyutla(); } return r; };

  /* Seçim kutusu kenar rengi / izi (masaustu.js kutuCiz okur) */
  D.kutuRenk = (z) => {
    const k = D.secili('kutu');
    if (k === 'gokkusagi') return 'hsl(' + ((z * 120) % 360).toFixed(0) + ',95%,65%)';
    if (k === 'ates') return Math.sin(z * 12) > 0 ? '#ffb347' : '#ff5a1f';
    if (k === 'yildizToz') return '#fff3b0';
    return null;
  };
  /* Atılma efekti: simge çöpe girince ek parçacık (kalp / yıldız / konfeti) */
  D.atilmaEfekti = (x, y) => {
    const k = D.secili('efekt'); if (!k) return;
    const E = O.Efekt; if (E.azaltilmis()) return;
    if (k === 'kalp') { for (let i = 0; i < 2; i++) E.yazi('❤', x + Y.rast(-18, 18), y - 10, { boyut: 18, renk: '#ff6b9a', sure: 0.9, vy: -60 }); }
    else if (k === 'yildiz') E.patlat(x, y, 8, { tip: E.TIP.YILDIZ, hizMin: 60, hizMax: 200, omurMin: 0.4, omurMax: 0.8, boyutMin: 3, boyutMax: 6, renkler: ['#ffd84a', '#fff3b0', '#ffffff'] });
    else if (k === 'konfeti') E.konfeti(x, y, 10);
  };

  /* ---------- Yeniden Doğuş ---------- */
  D.tirmanisSuresi = () => kaos().oynananSure;
  D.dogustaKazanilan = () => D.kazanilacakYildiz();

  /* Doğ: ilerleme sıfırlanır, yıldız verilir. Geri döndürür: { yildiz, sayi, yeni: [yeni içerik adları] } */
  D.dogus = () => {
    if (!D.acik()) return { ok: false, neden: 'kilitli' };
    const k = kaos(), v = veri();
    const yildiz = D.kazanilacakYildiz();
    const onceki = D.sayi();
    if (k.oynananSure > 0 && (!v.enHizliTirmanis || k.oynananSure < v.enHizliTirmanis)) v.enHizliTirmanis = k.oynananSure;
    v.sayi++; v.yildiz += yildiz; v.toplamYildiz += yildiz; v.tamamlananZincir++;
    // sıfırlananlar
    k.gelisimPuani = 0; k.bolum = 1;
    k.yukseltmeler = { kutu: 0, copSayisi: 0, hiz: 0, kapasite: 0, bosaltma: 0, yuva: 0 };
    k.sinirsiz = false; k.sinavGecildi = false; k.sinavDeneme = 0;
    k.oynananSure = 0; k.tirmanisAtilan = 0; k.sinirsizSonrasi = 0;
    // yeni içerikler
    const yeni = [];
    Object.keys(DA.icerik).forEach((ad) => { if (onceki < DA.icerik[ad] && v.sayi >= DA.icerik[ad]) yeni.push(ad); });
    if (yeni.indexOf('geceTemasi') >= 0) { v.sahip['tema.gece'] = true; v.secili.tema = 'gece'; }
    v.gorulenMesaj = [];
    D.zincir = null;
    O.Kayit.hemenKaydet();
    D.gorunumUygula();
    return { ok: true, yildiz, sayi: v.sayi, yeni };
  };

  /* ---------- Onay zinciri ---------- */
  const havuz = () => O.METIN.dogusZinciri;
  D.sureYazi = (sn) => {
    if (sn >= 3600) return (Math.round(sn / 360) / 10).toString().replace('.', ',') + ' saat';
    return Math.max(1, Math.round(sn / 60)) + ' dakika';
  };

  /* Yer tutucuları oyuncunun bilgileriyle doldur */
  D.doldur = (metin) => {
    const k = kaos();
    const ad = (O.Kayit.veri && O.Kayit.veri.oyuncu && O.Kayit.veri.oyuncu.ad) || 'dostum';
    const sonuc = metin
      .replace(/\{ad\}/g, () => ad)
      .replace(/\{saat\}/g, D.sureYazi(k.oynananSure))
      .replace(/\{atilan\}/g, Y.sayi(k.tirmanisAtilan))
      .replace(/\{dogus\}/g, String(D.sayi() + 1))
      .replace(/\{yildiz\}/g, String(D.kazanilacakYildiz()))
      .replace(/\{bolum\}/g, String(k.bolum));
    return sonuc.charAt(0).toLocaleUpperCase('tr-TR') + sonuc.slice(1); // "dostum, ..." cümle başında büyük harf olsun
  };

  /* Zinciri başlat: 10–20 arası rastgele adım */
  D.zincirBaslat = () => {
    const adet = DA.zincirMin + Math.floor(Math.random() * (DA.zincirMax - DA.zincirMin + 1));
    D.zincir = { adet, adim: 0, evetKacisi: 0 };
    return D.zincir;
  };

  /* Sıradaki mesajın indeksini seç: görülmeyenlerden, rastgele. Sakin (baştaki) mesajlar sırayla gelir. */
  D.mesajSec = (adim) => {
    const h = havuz().orta, v = veri();
    const SAKIN = 5; // ilk birkaç adımda havuzun başındaki sakin mesajlar sırayla çıkar
    let no;
    if (adim < SAKIN && v.gorulenMesaj.indexOf(adim) < 0) no = adim;
    else {
      let aday = [];
      for (let i = SAKIN; i < h.length; i++) if (v.gorulenMesaj.indexOf(i) < 0) aday.push(i);
      if (!aday.length) { v.gorulenMesaj = v.gorulenMesaj.filter((i) => i < SAKIN); for (let i = SAKIN; i < h.length; i++) aday.push(i); } // havuz bitti: yeniden başla
      no = aday[Math.floor(Math.random() * aday.length)];
    }
    v.gorulenMesaj.push(no);
    return { no, metin: D.doldur(h[no]) };
  };
  D.sonMesaj = () => D.doldur(Y.sec(havuz().son));
  D.iptalMesaj = () => D.doldur(Y.sec(havuz().iptal));
  D.evetYazi = () => Y.sec(havuz().evet);
  D.hayirYazi = () => Y.sec(havuz().hayir);
})();
