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
    ZAMAN_ANAHTAR: 'masaustuKaosu.kayit.zaman',     // son yazan sekmenin "zaman|kimlik" damgası (çoklu sekme koruması)
    ONCEKI_ANAHTAR: 'masaustuKaosu.kayit.oncekiYedek', // içe aktarma üstüne yazmadan önce eski kaydın kopyası
    KOD_ONEK: 'MK2',
    KOD_ENFAZLA: 3000000,  // içe aktarılan kodun en çok uzunluğu (karakter); çoğu kod 20-60 bin, masaüstü ve notlar çoksa daha uzun
    SEKME_ENFAZLA: { dugum: 200000, anahtar: 5000, dizi: 10000, derinlik: 12 }, // kodun içindeki toplam öğe / anahtar / dizi uzunluğu / iç içelik sınırı
    SAYI_ENFAZLA: 1e9,     // hiçbir sayaç bundan büyük olamaz (elle şişirilmiş kodlara karşı)
    veri: null,
    bozukBulundu: false,
    _zamanlayici: null,

    varsayilan() {
      const azaltilmis = (function () {
        try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
      })();
      return {
        kayitSurumu: K.SURUM,
        oyuncu: { ad: '', soruldu: false, kartta: true, egitim: 0 }, // ad SADECE bu tarayıcıda durur; kartta: paylaşma kartında görünsün mü
        ayarlar: {
          sesKapali: false,
          efektSes: O.AYARLAR.ses.efektSes,
          muzikSes: O.AYARLAR.ses.muzikSes,
          muzikAcik: true,
          sarsinti: !azaltilmis,
          titresim: !azaltilmis, // telefonda titreşim
          azaltilmisHareket: azaltilmis,
          tamEkran: true,        // ilk tıklamada tam ekrana geç
          molaHatirlat: true,    // uzun aralıksız oynamada nazik mola hatırlatması
          gorunum: 'sistem',     // 'acik' | 'karanlik' | 'sistem' (cihazın ayarına uyar)
          parlaklik: 100,        // hızlı ayarlardaki ekran parlaklığı (55–100; js/kabuk.js)
          buyukYazi: false,     // erişilebilirlik: yazılar daha büyük
          rahatMod: false,      // erişilebilirlik: mini oyunlarda süre uzun, tehdit sesleri (ayak, kapı, saat tiki) kapalı
          ciftTikAc: true,      // simgeye çift tıklayınca dosya açılsın (açıkken tek tık çok kısa bekler)
          tiklaTikla: false,    // erişilebilirlik: basılı tutmadan, iki tıkla kutu çiz
        },
        serbest: {
          sonAyar: { sayi: O.AYARLAR.serbest.varsayilanSayi, sonsuz: false, hiz: 'sakin', carpisma: true, kutu: 'sinirsiz' },
          rekorlar: {},          // klasör sayısına göre en hızlı temizleme (saniye); orta kutuyla olanlar '250o' gibi ayrı durur
          tumZamanToplam: 0,     // Serbest Mod'da bugüne kadar atılan klasör
          enBuyukKombo: 0,
          sonsuzRekor: 0,        // Sonsuz ayarda tek elde atılan en çok klasör
          sonsuzRekorOrta: 0,    // aynısı, orta kutuyla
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
          tikler: {},            // bölüm numarası → 2 ya da 3 tik (1 tik, bölümü geçmek demek; ayrıca yazılmaz); doğuşta kalır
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
        // Çöp Fırtınası: rekorlar, rütbe yıldızları ve görevler (js/firtina.js)
        firtina: { rekor: 0, enUzun: 0, enSeviye: 0, oyun: 0, toplam: 0, yildiz: 0, gorevler: [], kademe: {} },
        // başarımlar: kazanilan[id] = {t: zaman, sira, toplam, gelistirici}; sayac: seri/ipucu sayaçları;
        // cevrimici: sayaç servisi için rastgele isimsiz kimlik (isim/e-posta DEĞİL) ve 'oyuncu sayıldı mı'; izin: '' / 'evet' / 'hayir'
        basarim: { kazanilan: {}, sayac: { temizSeri: 0, anneYakalan: 0, virusCopte: 0, zincirTamam: 0, ipucu: {} }, cevrimici: { kimlik: '', kayitli: false, izin: '', izinT: 0 } },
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

    /* Titreşim eskiden "Ekran sarsıntısı"na bağlıydı. Sarsıntıyı ya da hareketi kapatmış birinin telefonu
       güncellemeden sonra birden titremeye başlamasın. */
    titresimEkle(v) {
      const a = v && v.ayarlar;
      if (a && typeof a === 'object' && a.titresim === undefined && (a.sarsinti === false || a.azaltilmisHareket === true)) a.titresim = false;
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
          else if (b[k] > (k === 'izinT' ? 1e14 : K.SAYI_ENFAZLA)) b[k] = k === 'izinT' ? 0 : K.SAYI_ENFAZLA;   // izinT sayaç değil, saat (milisaniye)
        } else if (t && typeof t === 'object' && !Array.isArray(t) && b[k] && typeof b[k] === 'object') {
          K.sayilariDuzelt(b[k], t);
        }
      }
      const kz = b.kaos;
      if (kz) {
        kz.bolum = Math.max(1, Math.floor(kz.bolum));
        kz.enYuksekBolum = Math.max(kz.bolum, Math.floor(kz.enYuksekBolum));
        for (const n of Object.keys(kz.tikler || {})) if (!/^\d{1,4}$/.test(n) || (kz.tikler[n] !== 2 && kz.tikler[n] !== 3)) delete kz.tikler[n];
        const y = kz.yukseltmeler;
        if (y) for (const id of Object.keys(y)) { y[id] = Math.max(0, Math.min(20, Math.floor(Number(y[id]) || 0))); }
        const dg = kz.dogus;
        if (dg && dg.kalici && typeof dg.kalici === 'object') for (const id of Object.keys(dg.kalici)) { dg.kalici[id] = Math.max(0, Math.min(20, Math.floor(Number(dg.kalici[id]) || 0))); }
      }
      const sb = b.serbest;
      if (sb && sb.rekorlar && typeof sb.rekorlar === 'object') for (const id of Object.keys(sb.rekorlar)) { const v = Number(sb.rekorlar[id]); if (!Number.isFinite(v) || v < 0) delete sb.rekorlar[id]; else sb.rekorlar[id] = v; }
      const fr = b.firtina;
      if (fr) {
        for (const id of ['oyun', 'toplam', 'yildiz', 'enSeviye', 'rekor']) fr[id] = Math.floor(fr[id]);
        if (!Array.isArray(fr.gorevler)) fr.gorevler = [];
        fr.gorevler = fr.gorevler.slice(0, 3).filter((g) => g && typeof g === 'object' && typeof g.tip === 'string').map((g) => ({ tip: g.tip.slice(0, 20), kademe: Math.max(0, Math.min(500, Math.floor(Number(g.kademe) || 0))), ilerleme: Math.max(0, Math.min(K.SAYI_ENFAZLA, Number(g.ilerleme) || 0)) }));
        if (!fr.kademe || typeof fr.kademe !== 'object' || Array.isArray(fr.kademe)) fr.kademe = {};
        for (const id of Object.keys(fr.kademe)) fr.kademe[id] = Math.max(0, Math.min(500, Math.floor(Number(fr.kademe[id]) || 0)));
      }
      const ay = b.ayarlar;
      if (ay && ['acik', 'karanlik', 'sistem'].indexOf(ay.gorunum) < 0) ay.gorunum = 'sistem';
      if (ay) for (const id of Object.keys(ay)) { if (/ses$|müzik|muzik/i.test(id) && typeof ay[id] === 'number') ay[id] = Math.max(0, Math.min(1, ay[id])); }
    },

    /* Kodun içindeki öğe sayısını, anahtar/dizi uzunluğunu ve iç içeliği sınırla (dev kodlar tarayıcıyı dondurmasın) */
    sinirKontrol(v) {
      const S = K.SEKME_ENFAZLA;
      let dugum = 0;
      const gez = (x, d) => {
        if (++dugum > S.dugum || d > S.derinlik) return false;
        if (Array.isArray(x)) { if (x.length > S.dizi) return false; for (const e of x) if (e && typeof e === 'object' && !gez(e, d + 1)) return false; }
        else if (x && typeof x === 'object') { const ks = Object.keys(x); if (ks.length > S.anahtar) return false; for (const k of ks) { const e = x[k]; if (e && typeof e === 'object' && !gez(e, d + 1)) return false; } }
        return true;
      };
      return gez(v, 0);
    },

    /* Metinden kayıt oku: { v } ya da { neden: 'bozuk' | 'yeni' | 'buyuk' } */
    cozNeden(metin) {
      if (!metin) return { neden: 'bozuk' };
      try {
        const v = JSON.parse(metin);
        if (!v || typeof v !== 'object' || Array.isArray(v) || typeof v.kayitSurumu !== 'number') return { neden: 'bozuk' };
        if (!Number.isInteger(v.kayitSurumu) || v.kayitSurumu < 1) return { neden: 'bozuk' };   // 0, eksi, kesirli sürüm olmaz
        if (v.kayitSurumu > K.SURUM) return { neden: 'yeni' };                                    // oyundan yeni bir sürümün kaydı: yanlış okuyup bozmayalım
        if (!K.sinirKontrol(v)) return { neden: 'buyuk' };
        const b = K.birlestir(K.varsayilan(), K.titresimEkle(K.donustur(v)));
        K.sayilariDuzelt(b, K.varsayilan());
        K.adiTemizle(b);
        return { v: b };
      } catch (e) {
        return { neden: 'bozuk' };
      }
    },
    /* Metinden kayıt oku. Hata olursa null döner, asla çökmez. */
    coz(metin) { const r = K.cozNeden(metin); return r.v || null; },

    yukle() {
      const ham = Y.Depo.oku(K.ANAHTAR);
      K._bilinenZaman = K.depoZamani();
      if (ham === null) {
        K.veri = K.varsayilan();
        return K.veri;
      }
      const v = K.coz(ham);
      if (v) {
        K.veri = v; K._esKaos = JSON.stringify(v.kaos);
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

    /* ---------- Çoklu sekme ----------
       Her sekmenin bir kimliği var. Kayıt yazılınca "zaman|kimlik" damgası da yazılır. Bir sekme yazmadan önce damgaya bakar:
       başka bir sekme bizden sonra yazmışsa, onun kaydı ezilmesin diye ilerlemeler birleştirilir (hangisi ileriyse o kalır). */
    _sekmeKimlik: Math.random().toString(36).slice(2, 10),
    _bilinenZaman: { zaman: 0, kimlik: '' },
    depoZamani() {
      const d = Y.Depo.oku(K.ZAMAN_ANAHTAR) || '';
      const p = d.split('|');
      return { zaman: Number(p[0]) || 0, kimlik: p[1] || '' };
    },
    /* İlerleme karşılaştırma: büyük olan daha ileridir (doğuş sayısı > yıldız > gelişim > satın alınanlar > bölüm > atılan çöp) */
    _kaosPuani(k) {
      const dg = (k && k.dogus) || {}, ist = (k && k.istatistik) || {};
      const topla = (o) => Object.values(o || {}).reduce((t, x) => t + (Number(x) || 0), 0);
      const alinan = topla(k && k.yukseltmeler) + topla(dg.kalici) + topla(dg.sahip) + (k && k.sinirsiz ? 1 : 0);
      return [dg.sayi || 0, dg.toplamYildiz || 0, (k && k.toplamGelisim) || 0, alinan, (k && k.enYuksekBolum) || 0, ist.atilanCop || 0];
    },
    _daha(a, b) { for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) return a[i] > b[i]; } return false; },
    _yerineKoy(hedef, kaynak) { for (const k of Object.keys(hedef)) delete hedef[k]; Object.assign(hedef, JSON.parse(JSON.stringify(kaynak))); },
    /* Sayaç izni ve numarası: en son nerede seçildiyse o geçerli, bırakılan numara öteki sekmeden geri dönmez.
       Aynı izinle iki sekme ayrı numara ürettiyse ikisi de küçük olanı seçer. Açıkta kalan numara silinmek üzere sıraya girer. */
    izinBirlestir(cb, co) {
      if (!cb || !co) return;
      const S = O.Sayac, a = cb.kimlik || '', b = co.kimlik || '', fark = (co.izinT || 0) - (cb.izinT || 0);
      const guc = (x) => ['', 'evet', 'hayir'].indexOf(x.izin || '');   // saatler aynıysa "hayır" ağır basar
      if (fark > 0 || (!fark && guc(co) > guc(cb))) Object.assign(cb, co);
      else if (!fark && guc(co) === guc(cb)) {
        if (a === b) cb.kayitli = !!(cb.kayitli || co.kayitli);
        else if (b && (!a || b < a) && !(S && S.silinecekler().includes(b))) { cb.kimlik = b; cb.kayitli = !!co.kayitli; }
      }
      if (S) for (const no of [a, b]) if (no && no !== cb.kimlik) S.sileEkle(no);
    },
    /* Başka sekme bizden sonra yazdıysa izni ve numarayı ondan öğren (kaydın geri kalanına dokunmaz) */
    izinEsitle() {
      const d = K.depoZamani(), c = K.veri && K.veri.basarim && K.veri.basarim.cevrimici;
      if (!c || !d.kimlik || d.kimlik === K._sekmeKimlik || d.zaman <= K._bilinenZaman.zaman) return;
      const onlar = K.coz(Y.Depo.oku(K.ANAHTAR)), once = JSON.stringify(c);
      if (!onlar) return;
      K.izinBirlestir(c, onlar.basarim.cevrimici);
      if (O.Izin && JSON.stringify(c) !== once) O.Izin.tazele();
    },
    /* bizim: bu sekmenin verisi (yerinde değişir), onlar: diğer sekmenin yazdığı kayıt */
    sekmeBirlestir(bizim, onlar) {
      if (!bizim || !onlar) return;
      // bu sekmede Kaos'ta hiçbir şey değişmediyse öteki sekmeninki (ör. yeni alınan yükseltme) olduğu gibi alınır
      const tikler = Object.assign({}, (bizim.kaos || {}).tikler), onlarTik = (onlar.kaos || {}).tikler || {};
      for (const n of Object.keys(onlarTik)) if (onlarTik[n] > (tikler[n] || 0)) tikler[n] = onlarTik[n];
      const dokunulmadi = K._esKaos && bizim === K.veri && JSON.stringify(bizim.kaos) === K._esKaos;
      if (onlar.kaos && bizim.kaos && dokunulmadi) K._yerineKoy(bizim.kaos, onlar.kaos);
      else if (onlar.kaos && bizim.kaos && K._daha(K._kaosPuani(onlar.kaos), K._kaosPuani(bizim.kaos))) K._yerineKoy(bizim.kaos, onlar.kaos);
      if (bizim.kaos) bizim.kaos.tikler = tikler;   // tikler hangi sekmede alındıysa kalır
      const sb = bizim.serbest, so = onlar.serbest;
      if (sb && so) {
        if ((so.tumZamanToplam || 0) > (sb.tumZamanToplam || 0)) sb.tumZamanToplam = so.tumZamanToplam;
        if ((so.enBuyukKombo || 0) > (sb.enBuyukKombo || 0)) sb.enBuyukKombo = so.enBuyukKombo;
        if ((so.sonsuzRekor || 0) > (sb.sonsuzRekor || 0)) sb.sonsuzRekor = so.sonsuzRekor;
        if ((so.sonsuzRekorOrta || 0) > (sb.sonsuzRekorOrta || 0)) sb.sonsuzRekorOrta = so.sonsuzRekorOrta;
        if (so.rekorlar && sb.rekorlar) for (const id of Object.keys(so.rekorlar)) { if (!(id in sb.rekorlar) || so.rekorlar[id] < sb.rekorlar[id]) sb.rekorlar[id] = so.rekorlar[id]; } // rekor = en kısa süre
      }
      const fb = bizim.firtina, fo = onlar.firtina;
      if (fb && fo) {
        if ((fo.yildiz || 0) > (fb.yildiz || 0)) { fb.gorevler = fo.gorevler; fb.kademe = fo.kademe; }
        for (const id of ['rekor', 'enUzun', 'enSeviye', 'oyun', 'toplam', 'yildiz']) if ((fo[id] || 0) > (fb[id] || 0)) fb[id] = fo[id];
      }
      const bb = bizim.basarim, bo = onlar.basarim;
      if (bb && bo) {
        bb.kazanilan = bb.kazanilan || {};
        for (const id of Object.keys(bo.kazanilan || {})) if (!(id in bb.kazanilan)) bb.kazanilan[id] = bo.kazanilan[id];
        K.izinBirlestir(bb.cevrimici, bo.cevrimici);
      }
      if (bizim.oyuncu && onlar.oyuncu && onlar.oyuncu.egitim > (bizim.oyuncu.egitim || 0)) bizim.oyuncu.egitim = onlar.oyuncu.egitim;   // eğitim: 0 görmedi, 1 açıldı, 2 bitirdi
      if (bizim.oyuncu && onlar.oyuncu && !bizim.oyuncu.soruldu && onlar.oyuncu.soruldu) { bizim.oyuncu.ad = onlar.oyuncu.ad; bizim.oyuncu.soruldu = true; }   // adı o sekmede girmişse tekrar sorma
    },

    /* Kaydı biraz bekleyip yaz (art arda çok yazmayı önler) */
    kaydet() {
      if (K._zamanlayici) return;
      K._zamanlayici = setTimeout(() => { K._zamanlayici = null; K.hemenKaydet(); }, 400);
    },

    /* zorla: true ise başka sekmeyle birleştirme yapılmaz (içe aktarma / sıfırlama bilerek üstüne yazar) */
    hemenKaydet(zorla) {
      if (!K.veri) return false;
      if (K._zamanlayici) { clearTimeout(K._zamanlayici); K._zamanlayici = null; }
      try {
        if (!zorla) {
          const d = K.depoZamani();
          if (d.kimlik && d.kimlik !== K._sekmeKimlik && d.zaman > K._bilinenZaman.zaman) {
            // başka sekme bizden sonra yazmış: onun ilerlemesini koru
            const onlar = K.coz(Y.Depo.oku(K.ANAHTAR));
            if (onlar) K.sekmeBirlestir(K.veri, onlar);
          }
        }
        const metin = JSON.stringify(K.veri);
        const ok = Y.Depo.yaz(K.ANAHTAR, metin);
        if (ok) {
          const z = Math.max(Date.now(), (K._bilinenZaman.zaman || 0) + 1);
          K._bilinenZaman = { zaman: z, kimlik: K._sekmeKimlik };
          K._esKaos = JSON.stringify(K.veri.kaos);
          Y.Depo.yaz(K.ZAMAN_ANAHTAR, z + '|' + K._sekmeKimlik);
        } else K.yazilamadi();
        if (O.Sayac) O.Sayac.siraYaz();   // depo doluyken yazılamayan silme sırası varsa yeniden dene
        // en az yarım dakikada bir "son sağlam kopya" da tazelenir (kayıt bozulursa buradan dönülür)
        const simdi = Date.now();
        if (ok && !K._normalAnahtar && simdi - (K._sonIyiZaman || 0) > 30000) { K._sonIyiZaman = simdi; Y.Depo.yaz(K.SON_IYI_ANAHTAR, metin); }
        return ok;
      } catch (e) { K.yazilamadi(); return false; }
    },
    /* Depo dolu/kapalı: oyun sırasında BİR kez, oyunu kesmeden haber ver (tekrar tekrar değil) */
    yazilamadi() {
      if (K._doluBildirildi || !Y.Depo.calisiyor) return;   // depo hiç çalışmıyorsa açılışta zaten haber verildi
      K._doluBildirildi = true;
      try { if (O.Arayuz && O.Arayuz.afis && O.METIN) O.Arayuz.afis(O.METIN.kayitDepoDolu, '', { sure: 6000 }); } catch (e) { /* */ }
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
      const v = JSON.parse(JSON.stringify(K.veri));
      if (v.basarim) delete v.basarim.cevrimici;   // sayaç numarası koda konmaz: numarayı bilen kaydı sildirebilir
      // masaüstü (klasörler, notlar, çöp kutusu) ayrı bir kayıtta durur; yedeğe o da konur
      K.masaSigmadi = false;
      if (O.Kalici) {
        const kod = K.metniKodla(JSON.stringify(Object.assign({}, v, { masa: JSON.parse(O.Kalici.metin()) })));
        if (kod.length <= K.KOD_ENFAZLA) return kod;
        K.masaSigmadi = true;
      }
      return K.metniKodla(JSON.stringify(v));
    },
    /* Koddan kayıt oku: { ok:true, veri, masa (masaüstü yazısı ya da null: eski kodlarda yok) } ya da { ok:false, neden:'bos'|'bicim'|'eksik'|'buyuk'|'yeni'|'bozuk' } */
    koddanOku(kod) {
      kod = String(kod || '');
      if (kod.length > K.KOD_ENFAZLA * 2) return { ok: false, neden: 'buyuk' };   // boşlukları temizlemeden önce de kaba sınır
      kod = kod.replace(/\s+/g, '');
      if (!kod) return { ok: false, neden: 'bos' };
      if (kod.length > K.KOD_ENFAZLA) return { ok: false, neden: 'buyuk' };
      const p = kod.split('-');
      if (p[0] !== K.KOD_ONEK) return { ok: false, neden: 'bicim' };
      if (p.length < 3) return { ok: false, neden: 'eksik' };
      const sag = p.pop(), b = p.slice(1).join('-');
      if (!/^[0-9a-f]{8}$/.test(sag)) return { ok: false, neden: 'eksik' };       // sağlama kısmı yok: kod ortadan kesilmiş
      if (K.sagla(b) !== sag) return { ok: false, neden: 'bozuk' };
      try {
        let json = decodeURIComponent(escape(atob(b.replace(/-/g, '+').replace(/_/g, '/')))), masa = null;
        const h = JSON.parse(json);
        if (h && typeof h === 'object' && 'masa' in h) {      // masaüstü kısmını kalici.js kendi kurallarıyla denetler
          if (h.masa && typeof h.masa === 'object') masa = JSON.stringify(h.masa);
          delete h.masa; json = JSON.stringify(h);
        }
        const r = K.cozNeden(json);
        return r.v ? { ok: true, veri: r.v, masa } : { ok: false, neden: r.neden };
      } catch (e) { return { ok: false, neden: 'bozuk' }; }
    },
    /* Kayıttaki ad (içe aktarılan kod, elle değiştirilmiş kayıt) sansürden geçmiyorsa temizlenir */
    adiTemizle(v) {
      if (!v || !v.oyuncu) return;
      if (!v.oyuncu.ad) { v.oyuncu.ad = ''; return; }
      const temiz = O.Kullanici ? O.Kullanici.temizle(v.oyuncu.ad) : String(v.oyuncu.ad).slice(0, 16);
      if (temiz !== v.oyuncu.ad) { v.oyuncu.ad = temiz; v.oyuncu.soruldu = false; K.adTemizlendi = true; }
    },
    /* Kodu yükler. Üstüne yazmadan önce mevcut kayıt yedeğe alınır; yazılamazsa eski ilerleme olduğu gibi kalır (neden: 'yazilamadi') */
    koduYukle(kod) {
      const r = K.koddanOku(kod);
      if (!r.ok) return r;
      const eskiVeri = K.veri, eskiHam = Y.Depo.oku(K.ANAHTAR);
      if (eskiHam) Y.Depo.yaz(K.ONCEKI_ANAHTAR, eskiHam);
      const yeniC = r.veri.basarim && r.veri.basarim.cevrimici, eskiC = eskiVeri.basarim && eskiVeri.basarim.cevrimici || {};
      if (yeniC) Object.assign(yeniC, { kimlik: '', kayitli: false, izin: '', izinT: 0 }, eskiC);   // sayaç izni ve numarası kodla taşınmaz, bu tarayıcınınki kalır
      K.veri = r.veri;
      if (!K.hemenKaydet(true)) {
        K.veri = eskiVeri;
        return { ok: false, neden: 'yazilamadi' };
      }
      r.masaOlmadi = r.masa !== null && !!O.Kalici && !O.Kalici.yerineKoy(r.masa);   // masaüstü sığmadıysa eskisi kalır
      return r;
    },
    /* Son sağlam kopyadan geri yükle (kayıt bozulduysa) */
    sonIyiVar() { return !!Y.Depo.oku(K.SON_IYI_ANAHTAR); },
    sonIyiyiYukle() {
      const v = K.coz(Y.Depo.oku(K.SON_IYI_ANAHTAR));
      if (!v) return false;
      K.veri = v; K.bozukBulundu = false; K.hemenKaydet(true);
      return true;
    },
    /* Bugüne kadar çöpe atılan her şey: üç mod birden (Başarımlar, Ayarlar ve Görev Yöneticisi aynı sayıyı gösterir) */
    toplamCop(v) {
      v = v || K.veri;
      const f = v.firtina || {}, i = (v.kaos && v.kaos.istatistik) || {};
      return ((v.serbest || {}).tumZamanToplam || 0) + (i.atilanCop || 0) + (f.toplam || 0);
    },
    sifirla() {
      if (O.Sayac) O.Sayac.birak();   // sayaca gitmiş kayıt da silinsin
      const eskiT = K.veri.basarim.cevrimici.izinT || 0;
      K.veri = K.varsayilan();
      K.veri.basarim.cevrimici.izinT = Math.max(Date.now(), eskiT + 1);   // açık kalmış başka bir sekme eski izni geri yazmasın
      Y.Depo.sil(K.ONCEKI_ANAHTAR); Y.Depo.sil(K.YEDEK_ANAHTAR); Y.Depo.sil(K.SON_IYI_ANAHTAR);   // "her şey silinecek" sözü: eski kopyalar da gider
      K._sonIyiZaman = 0;
      if (O.Kalici) O.Kalici.sil();
      K.hemenKaydet(true);
    },
  };

  /* Başka sekme kaydedince bu sekme de güncellensin: eski puan ve eski yükseltmeler ekranda kalmasın */
  window.addEventListener('storage', (e) => {
    if (e.key !== K.ZAMAN_ANAHTAR || !e.newValue || !K.veri) return;
    K.izinEsitle();   // izin öteki sekmede geri alındıysa burada da hemen dursun
    if (K._zamanlayici) return;
    const d = K.depoZamani();
    if (!d.kimlik || d.kimlik === K._sekmeKimlik || JSON.stringify(K.veri.kaos) !== K._esKaos) return;
    const onlar = K.coz(Y.Depo.oku(K.ANAHTAR));
    if (!onlar) return;
    K.sekmeBirlestir(K.veri, onlar);
    K._bilinenZaman = d; K._esKaos = JSON.stringify(K.veri.kaos);
    if (O.Cekirdek && O.Cekirdek.durum === 'menu' && O.Cekirdek.menuYaz) O.Cekirdek.menuYaz();
  });

  /* Sekme kapanırken / gizlenirken bekleyen kayıt (400 ms gecikmeli) hemen yazılsın: ayarı değiştirip hemen yenileyince kaybolmasın */
  const beklemedekiniYaz = () => { if (K._zamanlayici) K.hemenKaydet(); };
  window.addEventListener('pagehide', beklemedekiniYaz);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') beklemedekiniYaz(); });
})();
