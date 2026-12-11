/* Masaüstü Kaosu – kayıt sistemi
   İlerleme tarayıcının kendi hafızasında (localStorage) saklanır.
   Kaydın bir sürüm numarası var (kayitSurumu). Oyun güncellenip kayıt biçimi
   değişirse eski kayıtlar "donusturuculer" ile yeni biçime çevrilir. */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;

  const K = O.Kayit = {
    SURUM: 1,
    ANAHTAR: 'masaustuKaosu.kayit',
    YEDEK_ANAHTAR: 'masaustuKaosu.kayit.bozukYedek',
    veri: null,
    bozukBulundu: false,
    _zamanlayici: null,

    varsayilan() {
      const azaltilmis = (function () {
        try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
      })();
      return {
        kayitSurumu: K.SURUM,
        ayarlar: {
          sesKapali: false,
          efektSes: O.AYARLAR.ses.efektSes,
          muzikSes: O.AYARLAR.ses.muzikSes,
          muzikAcik: true,
          sarsinti: !azaltilmis,
          azaltilmisHareket: azaltilmis,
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
          istatistik: { atilanCop: 0, enBuyukKombo: 0, patlatilanVirus: 0, kaybedilenOnemli: 0, bitirilenBolum: 0, kaybedilenBolum: 0 },
        },
      };
    },

    /* Eski sürüm kayıtları yeni biçime çeviren adımlar.
       Örnek: 1 -> 2 geçişi eklenirse: 1: (v) => { v.yeniAlan = 0; v.kayitSurumu = 2; return v; } */
    donusturuculer: {},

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
        const t = taban[k], g = gelen[k];
        if (t && typeof t === 'object' && !Array.isArray(t)) {
          // "rekorlar" gibi serbest anahtarlı nesneleri olduğu gibi al
          if (Object.keys(t).length === 0) sonuc[k] = (g && typeof g === 'object' && !Array.isArray(g)) ? g : t;
          else sonuc[k] = K.birlestir(t, g);
        } else if (t === undefined || typeof t === typeof g) {
          sonuc[k] = g;
        }
      }
      return sonuc;
    },

    /* Metinden kayıt oku. Hata olursa null döner, asla çökmez. */
    coz(metin) {
      if (!metin) return null;
      try {
        const v = JSON.parse(metin);
        if (!v || typeof v !== 'object' || typeof v.kayitSurumu !== 'number') return null;
        return K.birlestir(K.varsayilan(), K.donustur(v));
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
        return Y.Depo.yaz(K.ANAHTAR, JSON.stringify(K.veri));
      } catch (e) { return false; }
    },
  };
})();
