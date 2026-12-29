/* =====================================================================
   Masaüstü Kaosu – GELİŞİM SİSTEMİ (mantık kısmı, ekran yok)
   Yükseltmeler, fiyatlar, satın alma, Sınırsız Kutu ve Son Sınav koşulları.
   Ekran kısmı js/magaza.js'te. Bütün sayılar ayarlar.js → gelisim bölümünde.
   Bu dosya araclar/denge.html tarafından da kullanılır (oyun açık olmadan).
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const GA = A.gelisim;
  const KA = A.kaos;

  const G = O.Gelisim = {
    olaylar: [], // satın alma olayını dinleyenler (ekran animasyonu için)
  };

  // Kayıt yoksa (araclar/denge.html gibi oyun dışı sayfalarda) boş bir kayıt gibi davran
  const bosKayit = { yukseltmeler: {}, sinirsiz: false, gelisimPuani: 0 };
  const veri = () => (O.Kayit && O.Kayit.veri ? O.Kayit.veri.kaos : bosKayit);

  /* ---------- Yükseltme bilgileri ---------- */
  G.tanim = (id) => GA.yukseltmeler[id];
  G.seviye = (id) => {
    const s = Math.floor(Number(veri().yukseltmeler[id]) || 0);
    const t = G.tanim(id);
    return Math.max(0, t ? Math.min(s, t.fiyat.length) : s);   // bozuk kayıtta bile geçerli kademede kalsın
  };
  G.enYuksek = (id) => G.tanim(id).fiyat.length;
  G.tamam = (id) => G.seviye(id) >= G.enYuksek(id);
  G.sonrakiFiyat = (id) => (G.tamam(id) ? null : G.tanim(id).fiyat[G.seviye(id)]);
  /* Bozuk kayıtta (1e21, NaN, eksi) gelişim puanı makul sınırda tutulur */
  G.puan = () => {
    const k = veri(), tavan = GA.gelisimPuaniTavan || 999999999;
    if (!(k.gelisimPuani >= 0)) k.gelisimPuani = 0;
    else if (k.gelisimPuani > tavan) k.gelisimPuani = tavan;
    return k.gelisimPuani;
  };

  /* Bu yükseltmenin n. basamağındaki "değer" alanı (kutu için cm, kapasite için adet ...) */
  const DEGER_ALANI = { kutu: 'cm', kapasite: 'deger', bosaltma: 'sure', hiz: 'ucus', copSayisi: 'adet', yuva: 'adet' };
  G.deger = (id, seviye) => {
    if (seviye <= 0) return G.baslangicDegeri(id);
    return G.tanim(id)[DEGER_ALANI[id]][seviye - 1];
  };
  G.baslangicDegeri = (id) => ({ kutu: KA.kutuKademeleriCm[0], kapasite: KA.copKapasite, bosaltma: KA.bosaltmaSuresi, hiz: 1, copSayisi: 1, yuva: KA.gucYuvasi })[id];

  /* ---------- Oyuna etkisi ---------- */
  G.sinirsiz = () => !!veri().sinirsiz;
  /* Hızlı Başlangıç (kalıcı): kutu en az o boyutta başlar; Son Sınav gerçek seviyeyi kullanır */
  const hizliCm = () => (O.Dogus && O.Kayit && O.Kayit.veri ? O.Dogus.hizliBaslaCm() : 0);
  G.kutuCm = () => (G.sinirsiz() ? 0 : Math.max(G.deger('kutu', G.seviye('kutu')), hizliCm()));
  G.copSayisi = () => G.deger('copSayisi', G.seviye('copSayisi'));
  G.kapasite = () => G.deger('kapasite', G.seviye('kapasite'));
  G.bosaltmaSuresi = () => G.deger('bosaltma', G.seviye('bosaltma'));
  G.yuvaSayisi = () => G.deger('yuva', G.seviye('yuva'));
  G.ucusCarpani = () => G.deger('hiz', G.seviye('hiz'));                       // < 1: daha kısa uçuş
  G.secimYavas = () => { const s = G.seviye('hiz'); return s <= 0 ? 1 : GA.yukseltmeler.hiz.yavas[s - 1]; }; // kutu çizerken yakındaki simgelerin hız çarpanı
  G.onemliEk = () => Math.floor(G.seviye('kutu') * GA.onemliKutuArtis + (G.sinirsiz() ? 2 : 0)); // dalga başına ek önemli dosya

  /* Kutu kademesi (kutuKademeleriCm listesindeki sıra). Büyük Kutu gücü +1 verir ama Sınırsız'a geçirmez. */
  G.kutuKademe = (buyukKutu) => {
    if (G.sinirsiz()) return GA.sinirsizBasamak;
    let taban = G.seviye('kutu');
    const h = hizliCm();
    if (h > 0) for (let i = 0; i < KA.kutuKademeleriCm.length; i++) if (KA.kutuKademeleriCm[i] >= h) { taban = Math.max(taban, i); break; }
    return Math.min(G.enYuksek('kutu'), taban + (buyukKutu ? KA.buyukKutuKademe : 0));
  };

  /* ---------- Satın alma ---------- */
  G.alinabilir = (id) => {
    if (G.tamam(id)) return { ok: false, neden: 'tamam' };
    if (G.puan() < G.sonrakiFiyat(id)) return { ok: false, neden: 'puan', eksik: G.sonrakiFiyat(id) - G.puan() };
    return { ok: true };
  };

  /* Tek kullanımlık güç: Bölümler penceresinde Oyna'ya basınca ödenir, stok tutulmaz */
  G.ozelFiyat = (bolum) => { const o = O.AYARLAR.kaos.ozel; return Math.round((o.taban + o.artis * bolum) / 5) * 5; };
  G.ozelAl = (bolum) => {
    const fiyat = G.ozelFiyat(bolum);
    if (G.puan() < fiyat) return false;
    veri().gelisimPuani -= fiyat;
    O.Kayit.hemenKaydet();
    return true;
  };

  G.satinAl = (id) => {
    const d = G.alinabilir(id);
    if (!d.ok) return d;
    const fiyat = G.sonrakiFiyat(id);
    const k = veri();
    k.gelisimPuani -= fiyat;
    k.yukseltmeler[id] = G.seviye(id) + 1;
    O.Kayit.hemenKaydet();
    const bilgi = { ok: true, id, fiyat, seviye: k.yukseltmeler[id] };
    G.olaylar.forEach((f) => f('satinAlindi', bilgi));
    return bilgi;
  };

  /* ---------- Sınırsız Kutu ve Son Sınav ---------- */
  // Son Sınav: kutu 20×20 basamağına gelince açılır; geçilince "gecildi" olur.
  G.sinavDurumu = () => {
    if (veri().sinavGecildi) return 'gecildi';
    return G.tamam('kutu') ? 'acik' : 'kilitli';
  };
  G.sinirsizIlerleme = () => {
    const oran = Math.min(1, G.puan() / GA.sinirsizFiyat);
    return { puanOrani: oran, puanYuzde: Math.floor(oran * 100), sinav: G.sinavDurumu(), kutuTamam: G.tamam('kutu') };
  };
  G.sinirsizAlinabilir = () => {
    if (G.sinirsiz()) return { ok: false, neden: 'alindi' };
    const i = G.sinirsizIlerleme();
    if (!i.kutuTamam) return { ok: false, neden: 'kutu' };
    if (i.sinav !== 'gecildi') return { ok: false, neden: 'sinav' };
    if (G.puan() < GA.sinirsizFiyat) return { ok: false, neden: 'puan', eksik: GA.sinirsizFiyat - G.puan() };
    return { ok: true };
  };
  G.sinirsizAl = () => {
    const d = G.sinirsizAlinabilir();
    if (!d.ok) return d;
    const k = veri();
    k.gelisimPuani -= GA.sinirsizFiyat;
    k.sinirsiz = true;
    O.Kayit.hemenKaydet();
    const bilgi = { ok: true, id: 'sinirsiz', fiyat: GA.sinirsizFiyat };
    G.olaylar.forEach((f) => f('sinirsizAlindi', bilgi));
    return bilgi;
  };

  /* ===================================================================
     DENGE HESABI: farklı oyuncu tiplerinin Sınırsız Kutu'ya kaç saatte ulaşacağı
     (araclar/denge.html bu fonksiyonu çağırır). Hesap kabaca bir bölümün
     ortalama kazancını tahmin eder; gerçek oyun bundan sapar, ama oranlar doğrudur.
     =================================================================== */
  G.OYUNCULAR = {
    yeni:  { ad: 'Yeni başlayan', kullanma: 0.55, kombo: 4,  miniBasari: 0.55, onemliHata: 0.30, kayip: 0.25, sinav: 0.15 },
    orta:  { ad: 'Ortalama',      kullanma: 0.75, kombo: 7,  miniBasari: 0.75, onemliHata: 0.18, kayip: 0.12, sinav: 0.4 },
    iyi:   { ad: 'İyi oyuncu',    kullanma: 0.9,  kombo: 12, miniBasari: 0.9,  onemliHata: 0.08, kayip: 0.05, sinav: 0.75 },
    uzman: { ad: 'Uzman',         kullanma: 0.97, kombo: 20, miniBasari: 0.97, onemliHata: 0.03, kayip: 0.02, sinav: 0.95 },
  };

  /* bolum: kaçıncı bölüm, kutuCm: seçim kutusunun kenarı (cm, 0 = sınırsız), oy: oyuncu tipi → { gp, sure } */
  G.bolumTahmin = (bolum, kutuCm, oy, ekOnemli) => {
    const p = O.Kaos.parametre(bolum);
    const gelen = O.Kaos.toplamGelis(p);
    const simge = p.baslangic + gelen;
    const ekranOrt = Math.min(KA.dolulukSiniri * 0.5, p.baslangic * 0.7 + 25);
    const alan = 1366 * 768;
    const kutuOran = kutuCm > 0 ? Math.min(0.6, Math.pow(kutuCm * KA.cmPiksel, 2) / alan) : 0.6;
    const kombo = Math.max(1, Math.min(oy.kombo, 1 + ekranOrt * kutuOran * 1.6));
    const atilan = simge * oy.kullanma;
    const puan = atilan * KA.puanCop * (1 + KA.komboArtis * (kombo - 1)) * 1.05;
    const onemli = (p.onemli + (ekOnemli || 0)) * p.dalgaSayisi;
    const hata = onemli * oy.onemliHata;
    const kurtarilan = hata * oy.miniBasari, kaybedilen = hata - kurtarilan;
    const korunan = onemli - hata;
    const enBuyuk = Math.min(oy.kombo, Math.round(kombo * 2));
    const gp = KA.gpBolumTaban + KA.gpBolumArtis * bolum + Math.floor(puan / KA.gpPuanBolen) + enBuyuk * KA.gpKombo +
      korunan * KA.gpKorunan + Math.round((1 - 0.3) * KA.gpTemizMaks) + kurtarilan * A.mini.gpBasari - kaybedilen * KA.gpKaybedilen;
    const sure = p.dalgaSayisi * KA.dalgaSure + (p.dalgaSayisi - 1) * KA.dalgaArasi + 8 + hata * 30 + 25;
    const tesselli = Math.max(5, Math.round((Math.floor(puan / KA.gpPuanBolen) + enBuyuk * KA.gpKombo) * KA.gpKayipOran));
    return { gp: Math.max(0, Math.round(gp)), sure, tesselli, kayipSure: sure * 0.6 };
  };

  /* Bir oyuncu tipinin Sınırsız Kutu'ya ulaşma süresini (saat) ve ara noktaları hesapla */
  G.simule = (oy, secenek) => {
    secenek = secenek || {};
    const fiyatlar = secenek.fiyatlar || GA.yukseltmeler;
    const sinirsizFiyat = secenek.sinirsizFiyat || GA.sinirsizFiyat;
    const sev = {}; GA.sira.forEach((id) => { sev[id] = 0; });
    let gp = 0, bolum = 1, t = 0, sinavGecti = false, sinavSayi = 0, kayipSayac = 0;
    const olay = [];
    const kayit = (ad) => olay.push({ ad, saat: t / 3600, bolum });
    let guvenlik = 0;
    while (guvenlik++ < 200000) {
      const cm = sev.kutu > 0 ? fiyatlar.kutu.cm[sev.kutu - 1] : KA.kutuKademeleriCm[0];
      const r = G.bolumTahmin(bolum, cm, oy, Math.floor(sev.kutu * GA.onemliKutuArtis));
      // bölüm kaybedilir mi? (küçük kutuyla ileri bölüm daha zor: kutu küçüldükçe kayıp olasılığı artar)
      const zorluk = Math.max(0, bolum / 40 - cm / 20);
      const kayipOlas = Math.min(0.9, oy.kayip + zorluk * (1 - oy.kullanma + 0.2));
      // olasılığı deterministik "birikimle" uygula (rastgelelik yok, sonuç hep aynı çıksın)
      kayipSayac += kayipOlas;
      if (kayipSayac >= 1) { kayipSayac -= 1; gp += r.tesselli; t += r.kayipSure; }
      else { gp += r.gp; t += r.sure; bolum++; }
      // satın alma: alınabilen en ucuz sonraki basamağı al
      for (;;) {
        let en = null, enFiyat = Infinity;
        for (const id of GA.sira) {
          const f = fiyatlar[id].fiyat[sev[id]];
          if (f !== undefined && f < enFiyat) { enFiyat = f; en = id; }
        }
        if (!en || enFiyat > gp) break;
        gp -= enFiyat; sev[en]++;
        if (en === 'kutu' && sev.kutu === fiyatlar.kutu.fiyat.length) kayit('Kutu 20×20 (Son Sınav açıldı)');
      }
      // Son Sınav (20×20 alındıktan sonra, her denemede oyuncunun şansı kadar)
      if (sev.kutu === fiyatlar.kutu.fiyat.length && !sinavGecti) {
        sinavSayi++; t += 170;
        if (sinavSayi * oy.sinav >= 1 - 1e-9 || oy.sinav >= 1) { sinavGecti = true; kayit('Son Sınav geçildi'); }
      }
      if (sinavGecti && gp >= sinirsizFiyat) { kayit('Sınırsız Kutu'); break; }
      if (t > 3600 * 2000) break;
    }
    const tum = GA.sira.every((id) => sev[id] >= fiyatlar[id].fiyat.length);
    return { saat: t / 3600, bolum, olaylar: olay, tum };
  };
})();
