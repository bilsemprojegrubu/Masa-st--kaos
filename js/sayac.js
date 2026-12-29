/* =====================================================================
   Masaüstü Kaosu – ÇEVRİMİÇİ SAYAÇ  ("bu başarımı alan kaçıncı kişisin?")
   Oyunun İNTERNET İSTEYEN TEK YERİ. Ayar boşsa ya da internet/servis yoksa
   hiçbir şey olmaz: oyun sessizce kendi başına çalışmaya devam eder.

   Servise gönderilenler (hepsi bu kadar):
     • oyuncu_kaydet(kimlik)          → rastgele, isimsiz bir kimlik (ilk açılışta bir kez)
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
    c.izin = evet ? 'evet' : 'hayir';
    c.izinT = Date.now();   // iki sekmede farklıysa en son seçilen geçerli
    clearTimeout(S.zamanlayici); S.zamanlayici = null; S.deneme = 0;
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
    if (!UUID_RE.test(c.kimlik || '')) { c.kimlik = uuid(); c.kayitli = false; try { O.Kayit.kaydet(); } catch (e) { /* */ } }
    return c.kimlik;
  };

  /* ---------- Servise tek istek ---------- */
  function cagir(islem, govde) {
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
        if (!r || !r.ok) throw new Error('servis ' + (r && r.status));
        return r.json();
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
    S.kayitYolda = true;
    return cagir('oyuncu_kaydet', { p_kimlik: S.kimlik() }).then(() => {
      c.kayitli = true; try { O.Kayit.kaydet(); } catch (e) { /* */ }
      S.kayitYolda = false; return true;
    }, (e) => { S.kayitYolda = false; S.sonHata = String(e && e.message || e); return false; });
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
    return S.oyuncuKaydet().then((tamam) => {
      if (!tamam) throw new Error('oyuncu kaydı olmadı');
      if (!S.acik()) throw new Error('izin geri alındı');   // beklerken vazgeçtiyse gönderme
      return cagir('basarim_al', { p_kimlik: S.kimlik(), p_basarim: id });
    }).then((j) => {
      delete S.yolda[id];
      if (!S.cevapGecerli(j)) throw new Error('cevap geçersiz');
      O.Basarim.siraYaz(id, j.sira, j.toplam);
      haberVer(id, { sira: j.sira, toplam: j.toplam });
      return true;
    }).catch((e) => {
      delete S.yolda[id];
      S.sonHata = String(e && e.message || e);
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
      const json = /oyuncu_kaydet/.test(url) ? (o.toplam || 1) : { sira: o.sira || 1, toplam: o.toplam || 1 };
      coz({ ok: true, status: 200, json: () => Promise.resolve(json) });
    }, o.gecikme === undefined ? 600 : o.gecikme));
    return function () { S._ayar = e.ayar; S._fetch = e.fetch; S._izin = e.izin; };
  };
})();
