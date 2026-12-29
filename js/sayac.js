/* =====================================================================
   Masaüstü Kaosu – ÇEVRİMİÇİ SAYAÇ  ("bu başarımı alan kaçıncı kişisin?")
   Oyunun İNTERNET İSTEYEN TEK YERİ. Ayar boşsa ya da internet/servis yoksa
   hiçbir şey olmaz: oyun sessizce kendi başına çalışmaya devam eder.

   Servise gönderilenler (hepsi bu kadar):
     • oyuncu_kaydet(kimlik)          → rastgele, isimsiz bir kimlik (izin verilince bir kez)
     • basarim_al(kimlik, basarim_id) → hangi başarım
   İsim, e-posta, kullanıcı adı, rekor, puan, ilerleme GÖNDERİLMEZ.
   Geliştirici modunda hiçbir şey gönderilmez.
   Servis kütüphanesi yüklenmez: düz fetch ile konuşulur (yüklenemeyecek bir şey yok).
   Kurulum: README, "Çevrimiçi sayaç"; veritabanı: supabase/kurulum.sql
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;
  const S = O.Sayac = {
    bekleyenCagri: {},     // id -> [fonksiyon]  (sıra gelince haber verilecekler)
    yolda: {},             // id -> true (şu an istekte olanlar)
    deneme: 0,
    zamanlayici: null,
    kayitYolda: false,
    sonHata: '',
    silYolda: false,
    silZaman: null,
    silDeneme: 0,
    silindi: false,        // bu oturumda sunucudaki kayıt silindi (Ayarlar > Gizlilik'te yazar)
  };

  const ayar = () => S._ayar || O.AYARLAR.sayac || {};
  const getir = () => S._fetch || (typeof window.fetch === 'function' ? window.fetch.bind(window) : null);
  const veri = () => O.Kayit && O.Kayit.veri;
  const kayit = () => veri() && veri().basarim;
  const cevrimici = () => { const k = kayit(); if (!k) return null; return k.cevrimici || (k.cevrimici = { kimlik: '', kayitli: false, izin: '', izinT: 0 }); };

  /* Gerçek oyuncu mu? Yayındaki site dışında (dosyadan açma, test sayfası) ve otomatik tarayıcılarda sayılmaz. */
  S.yerUygun = (a, konum, otomatik) => !a.yalnizSite || (konum === a.yalnizSite && !otomatik);
  /* Sayaç bu oturumda çalışabilir mi? (açık + ayar dolu + doğru site + geliştirici modu kapalı) */
  S.ayarli = () => { const a = ayar(); return !!(a.acik !== false && a.url && a.anahtar && getir() && S.yerUygun(a, location.hostname, !!navigator.webdriver)); };
  /* Oyuncunun izni: '' sorulmadı, 'evet', 'hayir'. Evet denmeden numara üretilmez, hiçbir istek çıkmaz (js/izin.js) */
  S.izin = () => S._izin || (cevrimici() || {}).izin || '';
  S.izinVer = function (evet) {
    const c = cevrimici();
    if (!c) return;
    O.Kayit.izinEsitle();   // öteki sekmede alınmış numara varsa ikincisi üretilmesin
    if (evet) S.silindi = false;
    else S.birak();         // izin geri alınınca sunucudaki kayıt da silinir
    c.izin = evet ? 'evet' : 'hayir';
    c.izinT = Math.max(Date.now(), (c.izinT || 0) + 1);   // iki sekmede farklıysa en son seçilen geçerli
    clearTimeout(S.zamanlayici); S.zamanlayici = null; S.deneme = 0;
    O.Kayit._sonIyiZaman = 0;   // yedek kopyada eski izin kalmasın
    O.Kayit.hemenKaydet();
    if (evet) S.hepsiniGonder();
  };
  S.acik = () => S.ayarli() && S.izin() === 'evet' && !(O.Gelistirici && O.Gelistirici.aktif);

  /* ---------- Rastgele isimsiz kimlik ---------- */
  function uuid() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) { /* */ }
    const b = new Uint8Array(16);
    try { crypto.getRandomValues(b); } catch (e) { for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256); }
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  S.kimlik = function () {
    const c = cevrimici(); if (!c) return '';
    if (UUID_RE.test(c.kimlik || '')) return c.kimlik;
    O.Kayit.izinEsitle();   // öteki sekme az önce numara almış ya da izin geri alınmış olabilir
    if (S.izin() === 'hayir') return '';
    if (!UUID_RE.test(c.kimlik || '')) { c.kimlik = uuid(); c.kayitli = false; O.Kayit.hemenKaydet(); }
    return c.kimlik;
  };

  /* ---------- Sunucudaki kaydı silme ----------
     Silinecek numaralar ayrı bir anahtarda bekler: ilerleme sıfırlansa ya da internet olmasa da kaybolmaz,
     sunucu "sildim" diyene kadar açılışta ve internet gelince yeniden denenir. */
  S.SIL_ANAHTAR = 'masaustuKaosu.sayacSil';
  let bellekte = [];   // yalnız depoya yazılamayanlar
  S.silinecekler = function () {
    let l = null;
    try { l = JSON.parse(Y.Depo.oku(S.SIL_ANAHTAR)); } catch (e) { /* */ }
    return (Array.isArray(l) ? l : []).concat(bellekte).filter((k, i, h) => UUID_RE.test(k) && h.indexOf(k) === i);
  };
  function silYaz(l) {
    bellekte = [];
    if (!l.length) { Y.Depo.sil(S.SIL_ANAHTAR); return; }
    const yaz = () => Y.Depo.yaz(S.SIL_ANAHTAR, JSON.stringify(l));
    if (yaz()) return;
    Y.Depo.sil(O.Kayit.SON_IYI_ANAHTAR);   // depo dolu: yedek kopya yer açsın (sonra kendiliğinden yenilenir)
    if (!yaz()) bellekte = l;
  }
  S.siraYaz = function () { if (bellekte.length) silYaz(S.silinecekler()); };
  /* Bir numarayı silinecekler sırasına koy ve göndermeyi dene */
  S.sileEkle = function (no) {
    // geliştirici kaydındaki numara normal kayıttan kopyadır; silinirse oyuncunun gerçek kaydı gider
    if (!UUID_RE.test(no || '') || (O.Gelistirici && O.Gelistirici.aktif)) return;
    const l = S.silinecekler();
    if (l.indexOf(no) < 0) silYaz(l.concat(no));
    S.silindi = false; S.silDeneme = 0;
    S.silGonder();
  };
  /* Bu tarayıcının numarasını bırak ve sunucudan silinmesini iste */
  S.birak = function () {
    O.Kayit.izinEsitle();
    const c = cevrimici(), no = c && c.kimlik;
    if (!no) return;
    c.kimlik = ''; c.kayitli = false;
    S.sileEkle(no);
  };
  /* Cevabı gelmeyen kayıt isteği (numara -> zaman). Sunucu onu geç işlerse silmeden sonra kayıt yeniden oluşur;
     böyle bir numara bir süre sonra bir kez daha silinir. */
  const supheli = {};
  /* Sayaç kapatılmış olsa da (acik: false) bekleyen silme gönderilir */
  const silebilir = () => { const a = ayar(); return !!(a.url && a.anahtar && getir() && S.yerUygun(a, location.hostname, !!navigator.webdriver) && !(O.Gelistirici && O.Gelistirici.aktif)); };
  S.silGonder = function () {
    if (S.silYolda || !silebilir() || !S.silinecekler().length) return Promise.resolve(false);
    S.silYolda = true;
    clearTimeout(S.silZaman); S.silZaman = null;
    // önce yoldaki istekler bitsin; yoksa silmeden sonra varan bir istek kaydı yeniden oluşturabilir
    return Promise.all(ucan.slice()).then(() => Promise.all(S.silinecekler().map((k) =>
      cagir('oyuncu_sil', { p_kimlik: k }).then((j) => {
        if (j !== true) throw new Error('silinemedi');
        const s = supheli[k]; delete supheli[k];
        if (s && Date.now() - s < 60000) return false;   // sırada kalsın, sonra bir kez daha
        silYaz(S.silinecekler().filter((x) => x !== k));
        return true;
      }).catch((e) => { S.sonHata = String(e && e.message || e); return false; })))).then((r) => {
      S.silYolda = false; S.siraYaz();
      const tamam = r.every(Boolean);
      if (tamam && !S.silinecekler().length) S.silindi = true;
      else if (tamam) return S.silGonder();   // beklerken yeni bir numara eklendi
      else if (S.silDeneme++ < (ayar().enCokDeneme || 0)) S.silZaman = setTimeout(S.silGonder, (ayar().tekrarSaniye || 90) * 1000);
      if (O.Izin) O.Izin.tazele();
      return tamam;
    });
  };
  /* Sunucu bu numarayı tanımıyor: kayıt başka yerden silinmiş. Numara bırakılır, izin yeniden sorulur */
  function numaraGecersiz(no) {
    const c = cevrimici();
    if (!c || c.kimlik !== no) return;
    c.kimlik = ''; c.kayitli = false; c.izin = ''; c.izinT = Math.max(Date.now(), (c.izinT || 0) + 1);
    O.Kayit.hemenKaydet();
  }
  /* Başka sekmede silindiyse bu sekme de eski numarayla göndermesin */
  window.addEventListener('storage', (e) => {
    if (e.key !== S.SIL_ANAHTAR || !e.newValue) return;
    O.Kayit.izinEsitle();
    const c = cevrimici();
    if (c && c.kimlik && S.silinecekler().indexOf(c.kimlik) >= 0) { c.kimlik = ''; c.kayitli = false; }
  });

  /* ---------- Servise tek istek ---------- */
  const ucan = [];   // yoldaki istekler (bitince çıkar, hata vermez)
  function cagir(islem, govde) {
    const is = istek(islem, govde), iz = is.then(() => {}, () => {}).then(() => { ucan.splice(ucan.indexOf(iz), 1); });
    ucan.push(iz);
    return is;
  }
  function istek(islem, govde) {
    const a = ayar(), f = getir();
    return new Promise((coz, red) => {
      if (!f) return red(new Error('fetch yok'));
      let bitti = false;
      const ac = typeof AbortController === 'function' ? new AbortController() : null;
      const zt = setTimeout(() => { if (bitti) return; bitti = true; if (ac) { try { ac.abort(); } catch (e) { /* */ } } red(new Error('zaman aşımı')); }, (a.zamanAsimi || 7) * 1000);
      let p;
      try {
        p = f(String(a.url).replace(/\/+$/, '') + '/rest/v1/rpc/' + islem, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: a.anahtar },
          body: JSON.stringify(govde),
          signal: ac ? ac.signal : undefined,
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
        });
      } catch (e) { clearTimeout(zt); return red(e); }
      Promise.resolve(p).then((r) => {
        if (r && r.ok) return r.json();
        return Promise.resolve(r && r.json ? r.json() : null).catch(() => null).then((j) => { throw new Error((j && j.message) || 'servis ' + (r && r.status)); });
      }).then((j) => { if (bitti) return; bitti = true; clearTimeout(zt); coz(j); }, (e) => { if (bitti) return; bitti = true; clearTimeout(zt); red(e); });
    });
  }

  /* Sunucudan gelen cevap güvenli mi? (sayı değilse kabul edilmez) */
  const tamSayi = (x) => typeof x === 'number' && isFinite(x) && x >= 1 && x <= 1e12 && Math.floor(x) === x;
  S.cevapGecerli = (j) => !!(j && tamSayi(j.sira) && tamSayi(j.toplam) && j.sira <= j.toplam);

  /* ---------- Oyuncuyu bir kez say ---------- */
  S.oyuncuKaydet = function () {
    const c = cevrimici();
    if (!S.acik() || !c || c.kayitli || S.kayitYolda) return Promise.resolve(!!(c && c.kayitli));
    const no = S.kimlik();
    if (!no || !S.acik() || c.kayitli) return Promise.resolve(!!(no && c.kayitli));   // öteki sekmeden öğrenildi
    S.kayitYolda = true;
    return cagir('oyuncu_kaydet', { p_kimlik: no }).then(() => {
      S.kayitYolda = false; delete supheli[no];
      const s = cevrimici();
      if (!s || s.kimlik !== no) { S.sileEkle(no); return false; }   // beklerken numara bırakıldı: silme önce varmış olabilir
      s.kayitli = true; try { O.Kayit.kaydet(); } catch (e) { /* */ }
      return true;
    }, (e) => {
      S.kayitYolda = false; supheli[no] = Date.now();
      const s = cevrimici();
      if (!s || s.kimlik !== no) S.sileEkle(no);
      S.sonHata = String(e && e.message || e); return false;
    });
  };

  /* ---------- Gönderilmesi gereken başarımlar ---------- */
  // Sırası henüz bilinmeyen, geliştirici modunda kazanılmamış başarımlar.
  S.bekleyenler = function () {
    const k = kayit(); if (!k) return [];
    return Object.keys(k.kazanilan).filter((id) => {
      const z = k.kazanilan[id];
      return z && !z.sira && !z.gelistirici && O.BASARIMLAR.some((b) => b.id === id);
    });
  };
  S.siraBekleniyor = (id) => { const k = kayit(); const z = k && k.kazanilan[id]; return !!(z && !z.sira && !z.gelistirici); };

  function haberVer(id, durum) {
    const l = S.bekleyenCagri[id]; if (!l) return;
    delete S.bekleyenCagri[id];
    l.forEach((f) => { try { f(durum); } catch (e) { /* */ } });
  }

  /* Tek başarımın sırasını sor. Başarılıysa kayda yazar ve bekleyenlere haber verir. */
  S.gonder = function (id) {
    if (!S.acik() || S.yolda[id] || !S.siraBekleniyor(id)) return Promise.resolve(false);
    S.yolda[id] = true;
    let no = '';
    return S.oyuncuKaydet().then((tamam) => {
      if (!tamam) throw new Error('oyuncu kaydı olmadı');
      if (!S.acik()) throw new Error('izin geri alındı');   // beklerken vazgeçtiyse gönderme
      no = S.kimlik();
      return cagir('basarim_al', { p_kimlik: no, p_basarim: id });
    }).then((j) => {
      delete S.yolda[id];
      if (!S.cevapGecerli(j)) throw new Error('cevap geçersiz');
      O.Basarim.siraYaz(id, j.sira, j.toplam);
      haberVer(id, { sira: j.sira, toplam: j.toplam });
      return true;
    }).catch((e) => {
      delete S.yolda[id];
      S.sonHata = String(e && e.message || e);
      if (e && e.message === 'bilinmeyen_oyuncu') numaraGecersiz(no);
      haberVer(id, null);
      S.yenidenDeneyi();
      return false;
    });
  };

  /* Sıra gelince (ya da gelemeyince) haber ver: f({sira,toplam}) ya da f(null) */
  S.siraGelince = function (id, f) { (S.bekleyenCagri[id] = S.bekleyenCagri[id] || []).push(f); };

  /* Bekleyen tüm başarımları gönder (açılışta, internet gelince, aralıklarla) */
  S.hepsiniGonder = function () {
    if (!S.acik()) return Promise.resolve();
    const ids = S.bekleyenler();
    if (!ids.length && cevrimici() && cevrimici().kayitli) return Promise.resolve();
    return S.oyuncuKaydet().then(() => Promise.all(ids.map((id) => S.gonder(id))));
  };

  S.yenidenDeneyi = function () {
    if (S.zamanlayici || !S.acik()) return;
    if (!S.bekleyenler().length) return;
    S.zamanlayici = setTimeout(() => {
      S.zamanlayici = null;
      if (S.deneme++ >= (ayar().enCokDeneme || 40)) return;
      S.hepsiniGonder();
    }, (ayar().tekrarSaniye || 90) * 1000);
  };

  /* Yeni kazanılan başarım için çağrılır (basarimlar.js) */
  S.bildir = function (id) {
    if (!S.acik()) return;
    S.gonder(id);
  };

  /* ---------- Gösterim ---------- */
  /* Yüzde: 5000 / 1000000 → "0,5"  (az oyuncu varsa boş) */
  S.yuzde = function (sira, toplam) {
    if (!toplam || toplam < (ayar().yuzdeEnAzOyuncu || 50)) return '';
    const y = (sira / toplam) * 100;
    let m = y >= 10 ? Math.round(y) + '' : y >= 1 ? (Math.round(y * 10) / 10) + '' : (Math.round(y * 100) / 100) + '';
    if (m === '0') m = '0,01';
    return m.replace('.', ',');
  };

  /* Sıraya göre kutlama sınıfı: 'ilk' | 'oncu' | 'cerceve' | '' */
  S.sinif = function (sira) {
    const a = ayar();
    if (sira === 1) return 'ilk';
    if (sira <= (a.oncuEsigi || 10)) return 'oncu';
    if (sira <= (a.cerceveEsigi || 100)) return 'cerceve';
    return '';
  };

  /* ---------- Başlat ---------- */
  S.hazirla = function () {
    if (silebilir()) {
      setTimeout(S.silGonder, 1500);
      window.addEventListener('online', () => { S.silDeneme = 0; S.silGonder(); });
    }
    if (!S.ayarli()) return;
    const baslat = () => { S.hepsiniGonder(); };
    setTimeout(baslat, 1500);
    try { window.addEventListener('online', () => { S.deneme = 0; S.hepsiniGonder(); }); } catch (e) { /* */ }
  };

  /* ---------- Sınama (test/galeri): sahte servis ----------
     S.sahte({ sira, toplam, gecikme, hata }) → gerçek internete HİÇ çıkmadan sayaç davranışını gösterir.
     Dönen fonksiyon eski haline getirir. */
  S.sahte = function (o) {
    const e = { ayar: S._ayar, fetch: S._fetch, izin: S._izin };
    o = o || {};
    S._izin = 'izin' in o ? null : 'evet';   // izin verilmeden denemek için: { izin: false }
    S._ayar = { url: 'https://ornek.invalid', anahtar: 'ornek', zamanAsimi: 3, tekrarSaniye: 90, enCokDeneme: 0, oncuEsigi: 10, cerceveEsigi: 100, yuzdeEnAzOyuncu: 50 };
    S._fetch = (url) => new Promise((coz, red) => setTimeout(() => {
      if (o.hata) return red(new Error('ağ yok'));
      const json = /oyuncu_sil/.test(url) ? true : /oyuncu_kaydet/.test(url) ? (o.toplam || 1) : { sira: o.sira || 1, toplam: o.toplam || 1 };
      coz({ ok: true, status: 200, json: () => Promise.resolve(json) });
    }, o.gecikme === undefined ? 600 : o.gecikme));
    return function () { S._ayar = e.ayar; S._fetch = e.fetch; S._izin = e.izin; };
  };
})();
