/* Masaüstü Kaosu – kayıt sistemi
   İlerleme tarayıcının kendi hafızasında (localStorage) saklanır.
   Kaydın bir sürüm numarası var (kayitSurumu). Oyun güncellenip kayıt biçimi
   değişirse eski kayıtlar "donusturuculer" ile yeni biçime çevrilir. */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;

  const K = O.Kayit = {
    SURUM: 4,
    ANAHTAR: 'masaustuKaosu.kayit',
    YEDEK_ANAHTAR: 'masaustuKaosu.kayit.bozukYedek',
    SON_IYI_ANAHTAR: 'masaustuKaosu.kayit.sonIyi', // en son sağlam açılan kaydın kopyası (bozulursa buradan dönülür)
    KOD_ONEK: 'MK2',
    veri: null,
    bozukBulundu: false,
    _zamanlayici: null,

    varsayilan() {
      const azaltilmis = (function () {
        try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
      })();
      return {
        kayitSurumu: K.SURUM,
        oyuncu: { ad: '', soruldu: false, kartta: true }, // ad SADECE bu tarayıcıda durur; kartta: paylaşma kartında görünsün mü
        ayarlar: {
          sesKapali: false,
          efektSes: O.AYARLAR.ses.efektSes,
          muzikSes: O.AYARLAR.ses.muzikSes,
          muzikAcik: true,
          sarsinti: !azaltilmis,
          azaltilmisHareket: azaltilmis,
          tamEkran: true,        // ilk tıklamada tam ekrana geç
          molaHatirlat: true,    // uzun aralıksız oynamada nazik mola hatırlatması
          buyukYazi: false,     // erişilebilirlik: yazılar daha büyük
          rahatMod: false,      // erişilebilirlik: mini oyunlarda süre uzun, tehdit sesleri (ayak, kapı, saat tiki) kapalı
          ciftTikAc: true,      // simgeye çift tıklayınca dosya açılsın (açıkken tek tık çok kısa bekler)
          tiklaTikla: false,    // erişilebilirlik: basılı tutmadan, iki tıkla kutu çiz
        },
        serbest: {
          sonAyar: { sayi: O.AYARLAR.serbest.varsayilanSayi, sonsuz: false, hiz: 'sakin', carpisma: true },
          rekorlar: {},          // klasör sayısına göre en hızlı temizleme (saniye)
          tumZamanToplam: 0,     // Serbest Mod'da bugüne kadar atılan klasör
          enBuyukKombo: 0,
        },
        kaos: {
          bolum: 1,              // oynanacak (açılmış) bölüm
          enYuksekBolum: 1,      // ulaşılan en yüksek bölüm
          gelisimPuani: 0,       // harcanabilir gelişim puanı (Mağaza: Aşama 6)
          toplamGelisim: 0,      // bugüne kadar kazanılan toplam gelişim puanı
          rekorPuan: 0,          // bir bölümde alınan en yüksek oyun puanı
          ogreticiBitti: false,  // 1. bölüm (öğretici) bir kez bitirildi mi
          gorulenTurler: {},     // "Yeni: Virüs!" gibi tanıtımlar bir kez gösterilir
          mini: { oynanan: {}, kazanilan: {}, gorulen: {} }, // mini oyunlar: kaç kez oynandı / kazanıldı, ipucu görüldü mü
          yukseltmeler: { kutu: 0, copSayisi: 0, hiz: 0, kapasite: 0, bosaltma: 0, yuva: 0 },
          sinirsiz: false,       // Sınırsız Kutu satın alındı mı (kalıcı altın rozet)
          sinavGecildi: false,   // Son Sınav geçildi mi
          sinavDeneme: 0,        // Son Sınav kaç kez denendi
          oynananSure: 0,        // bu tırmanışta Kaos'ta geçen süre (sn); doğuşta sıfırlanır
          tirmanisAtilan: 0,     // bu tırmanışta atılan simge sayısı; doğuşta sıfırlanır
          sinirsizSonrasi: 0,    // Sınırsız Kutu'dan sonra bitirilen bölüm sayısı (yıldız hesabı)
          dogus: {
            sayi: 0,             // kaç kez doğdu
            yildiz: 0,           // harcanabilir Doğuş Yıldızı
            toplamYildiz: 0,
            kalici: {},          // Kalıcı Mağaza kademeleri { altinPuan: 2, ... } (doğuşta sıfırlanmaz)
            sahip: {},           // satın alınan görünüşler { 'cop.altin': true, ... }
            secili: { cop: '', tema: '', kutu: '', simge: '', efekt: '' }, // seçili görünüşler ('' = varsayılan)
            gorulenMesaj: [],    // zincirde görülen mesaj numaraları (havuz bitmeden tekrar gelmez)
            tamamlananZincir: 0, // zinciri sonuna kadar tamamlama sayısı
            kaosPlus: false,     // Kaos+ zorluğu açık mı
            enHizliTirmanis: 0,  // en kısa tırmanış süresi (sn), 0 = yok
          },
          istatistik: { atilanCop: 0, enBuyukKombo: 0, patlatilanVirus: 0, kaybedilenOnemli: 0, bitirilenBolum: 0, kaybedilenBolum: 0 },
        },
        // başarımlar: kazanilan[id] = {t: zaman, sira, toplam, gelistirici}; sayac: seri/ipucu sayaçları;
        // cevrimici: sayaç servisi için rastgele isimsiz kimlik (isim/e-posta DEĞİL) ve 'oyuncu sayıldı mı'
        basarim: { kazanilan: {}, sayac: { temizSeri: 0, anneYakalan: 0, virusCopte: 0, zincirTamam: 0, ipucu: {} }, cevrimici: { kimlik: '', kayitli: false } },
      };
    },

    /* Eski sürüm kayıtları yeni biçime çeviren adımlar.
       Örnek: 1 -> 2 geçişi eklenirse: 1: (v) => { v.yeniAlan = 0; v.kayitSurumu = 2; return v; } */
    donusturuculer: {
      // 1 -> 2: Sınırsız Kutu ve Son Sınav alanları eklendi (eksik alanları ayrıca birlestir() doldurur)
      1: (v) => { v.kaos = v.kaos || {}; v.kaos.sinirsiz = false; v.kaos.sinavGecildi = false; v.kaos.sinavDeneme = 0; v.kayitSurumu = 2; return v; },
      // 2 -> 3: Yeniden Doğuş alanları eklendi (eksikleri birlestir() varsayılanlarla doldurur)
      2: (v) => { v.kaos = v.kaos || {}; v.kayitSurumu = 3; return v; },
      // 3 -> 4: Başarımlar ve mola hatırlatıcısı eklendi
      3: (v) => { v.basarim = v.basarim || { kazanilan: {}, sayac: {} }; v.kayitSurumu = 4; return v; },
    },

    donustur(v) {
      let guvenlik = 0;
      while (v.kayitSurumu < K.SURUM && guvenlik++ < 100) {
        const f = K.donusturuculer[v.kayitSurumu];
        if (!f) break;
        v = f(v);
      }
      return v;
    },

    /* Varsayılan değerleri, kayıtta eksik olan yerlere doldur (tür kontrolüyle) */
    birlestir(taban, gelen) {
      if (!gelen || typeof gelen !== 'object' || Array.isArray(gelen)) return taban;
      const sonuc = Array.isArray(taban) ? taban.slice() : Object.assign({}, taban);
      for (const k of Object.keys(gelen)) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue; // kirletme (prototype pollution) koruması
        const t = taban[k], g = gelen[k];
        if (t && typeof t === 'object' && !Array.isArray(t)) {
          // "rekorlar" gibi serbest anahtarlı nesneleri olduğu gibi al
          if (Object.keys(t).length === 0) sonuc[k] = (g && typeof g === 'object' && !Array.isArray(g)) ? g : t;
          else sonuc[k] = K.birlestir(t, g);
        } else if (Array.isArray(t)) {
          if (Array.isArray(g)) sonuc[k] = g;      // dizi alanı yalnızca dizi olabilir (null/{} reddedilir)
        } else if (t === undefined || typeof t === typeof g) {
          sonuc[k] = g;
        }
      }
      return sonuc;
    },

    /* Elle düzenlenmiş ya da bozuk kodlardaki saçma sayıları (sonsuz, NaN, eksi) güvenli değere çevir */
    sayilariDuzelt(b, taban) {
      for (const k of Object.keys(taban)) {
        const t = taban[k];
        if (typeof t === 'number') {
          if (typeof b[k] !== 'number' || !Number.isFinite(b[k])) b[k] = t;
          else if (t >= 0 && b[k] < 0) b[k] = 0;
        } else if (t && typeof t === 'object' && !Array.isArray(t) && b[k] && typeof b[k] === 'object') {
          K.sayilariDuzelt(b[k], t);
        }
      }
      const kz = b.kaos;
      if (kz) {
        kz.bolum = Math.max(1, Math.floor(kz.bolum));
        kz.enYuksekBolum = Math.max(kz.bolum, Math.floor(kz.enYuksekBolum));
        const y = kz.yukseltmeler;
        if (y) for (const id of Object.keys(y)) { y[id] = Math.max(0, Math.min(20, Math.floor(Number(y[id]) || 0))); }
        const dg = kz.dogus;
        if (dg && dg.kalici && typeof dg.kalici === 'object') for (const id of Object.keys(dg.kalici)) { dg.kalici[id] = Math.max(0, Math.min(20, Math.floor(Number(dg.kalici[id]) || 0))); }
      }
      const sb = b.serbest;
      if (sb && sb.rekorlar && typeof sb.rekorlar === 'object') for (const id of Object.keys(sb.rekorlar)) { const v = Number(sb.rekorlar[id]); if (!Number.isFinite(v) || v < 0) delete sb.rekorlar[id]; else sb.rekorlar[id] = v; }
      const ay = b.ayarlar;
      if (ay) for (const id of Object.keys(ay)) { if (/ses$|müzik|muzik/i.test(id) && typeof ay[id] === 'number') ay[id] = Math.max(0, Math.min(1, ay[id])); }
    },

    /* Metinden kayıt oku. Hata olursa null döner, asla çökmez. */
    coz(metin) {
      if (!metin) return null;
      try {
        const v = JSON.parse(metin);
        if (!v || typeof v !== 'object' || typeof v.kayitSurumu !== 'number') return null;
        const b = K.birlestir(K.varsayilan(), K.donustur(v));
        K.sayilariDuzelt(b, K.varsayilan());
        K.adiTemizle(b);
        return b;
      } catch (e) {
        return null;
      }
    },

    yukle() {
      const ham = Y.Depo.oku(K.ANAHTAR);
      if (ham === null) {
        K.veri = K.varsayilan();
        return K.veri;
      }
      const v = K.coz(ham);
      if (v) {
        K.veri = v;
        Y.Depo.yaz(K.SON_IYI_ANAHTAR, ham); // sağlam açıldı: bir kopyasını sakla
      } else {
        // Bozuk kayıt: silmiyoruz, yedek olarak ayırıyoruz
        Y.Depo.yaz(K.YEDEK_ANAHTAR, ham);
        K.bozukBulundu = true;
        K.veri = K.varsayilan();
      }
      return K.veri;
    },

    /* Kaydı biraz bekleyip yaz (art arda çok yazmayı önler) */
    kaydet() {
      if (K._zamanlayici) return;
      K._zamanlayici = setTimeout(() => { K._zamanlayici = null; K.hemenKaydet(); }, 400);
    },

    hemenKaydet() {
      if (!K.veri) return false;
      try {
        const metin = JSON.stringify(K.veri);
        const ok = Y.Depo.yaz(K.ANAHTAR, metin);
        // en az yarım dakikada bir "son sağlam kopya" da tazelenir (kayıt bozulursa buradan dönülür)
        const simdi = Date.now();
        if (ok && !K._normalAnahtar && simdi - (K._sonIyiZaman || 0) > 30000) { K._sonIyiZaman = simdi; Y.Depo.yaz(K.SON_IYI_ANAHTAR, metin); }
        return ok;
      } catch (e) { return false; }
    },

    /* ---------- Dışa / içe aktarma ---------- */
    // Kod biçimi: MK2-<yazı>-<sağlama>. Sağlama (checksum) kodun elle değiştirilip bozulmasını yakalar;
    // bu bir kasa değil, sadece yanlışlıkla bozulan ya da kurcalanan kodları geri çevirir.
    sagla(metin) {
      let h = 0x811c9dc5;
      const m = 'masaustu-kaosu|' + metin;
      for (let i = 0; i < m.length; i++) { h ^= m.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
      return h.toString(16).padStart(8, '0');
    },
    metniKodla(json) {
      const b = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return K.KOD_ONEK + '-' + b + '-' + K.sagla(b);
    },
    kodaCevir() {
      K.hemenKaydet();
      return K.metniKodla(JSON.stringify(K.veri));
    },
    /* Koddan kayıt oku: { ok:true, veri } ya da { ok:false, neden:'bos'|'biçim'|'bozuk' } */
    koddanOku(kod) {
      kod = (kod || '').replace(/\s+/g, '');
      if (!kod) return { ok: false, neden: 'bos' };
      const p = kod.split('-');
      if (p.length < 3 || p[0] !== K.KOD_ONEK) return { ok: false, neden: 'bicim' };
      const sag = p.pop(), b = p.slice(1).join('-');
      if (K.sagla(b) !== sag) return { ok: false, neden: 'bozuk' };
      try {
        const json = decodeURIComponent(escape(atob(b.replace(/-/g, '+').replace(/_/g, '/'))));
        const v = K.coz(json);
        return v ? { ok: true, veri: v } : { ok: false, neden: 'bozuk' };
      } catch (e) { return { ok: false, neden: 'bozuk' }; }
    },
    /* Kayıttaki ad (içe aktarılan kod, elle değiştirilmiş kayıt) sansürden geçmiyorsa temizlenir */
    adiTemizle(v) {
      if (!v || !v.oyuncu) return;
      if (!v.oyuncu.ad) { v.oyuncu.ad = ''; return; }
      const temiz = O.Kullanici ? O.Kullanici.temizle(v.oyuncu.ad) : String(v.oyuncu.ad).slice(0, 16);
      if (temiz !== v.oyuncu.ad) { v.oyuncu.ad = temiz; v.oyuncu.soruldu = false; K.adTemizlendi = true; }
    },
    koduYukle(kod) {
      const r = K.koddanOku(kod);
      if (r.ok) { K.veri = r.veri; K.hemenKaydet(); }
      return r;
    },
    /* Son sağlam kopyadan geri yükle (kayıt bozulduysa) */
    sonIyiVar() { return !!Y.Depo.oku(K.SON_IYI_ANAHTAR); },
    sonIyiyiYukle() {
      const v = K.coz(Y.Depo.oku(K.SON_IYI_ANAHTAR));
      if (!v) return false;
      K.veri = v; K.bozukBulundu = false; K.hemenKaydet();
      return true;
    },
    sifirla() {
      K.veri = K.varsayilan();
      K.hemenKaydet();
    },
  };
})();
