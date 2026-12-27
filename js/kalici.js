/* ============================================================
   KALICI — oyuncunun masaüstünde yaptıkları sayfa kapanınca da dursun
   Yeni klasörler, metin belgeleri, adı değişen dosyalar, klasörlerin içi,
   Not Defteri'nde kaydedilen yazılar ve çöpe atılanlar burada tutulur.
   Yalnızca bu tarayıcıda (yerel depolama) durur, hiçbir yere gönderilmez.
   Oyunun kaydından (kayit.js) ayrıdır: biri bozulursa öteki etkilenmez.
   ============================================================ */
window.Oyun = window.Oyun || {};
(function (O) {
  'use strict';
  const Y = O.Y, A = () => O.AYARLAR.kalici;
  const KL = O.Kalici = { ANAHTAR: 'masaustuKaosu.masa' };
  // Test ve galeri sayfaları oyuncunun gerçek masaüstüne dokunmasın
  KL.yalnizBellek = /\/(testler|araclar)\//.test(location.pathname);
  const sozluk = () => Object.create(null);      // "constructor" gibi adlar şaşırtmasın
  const bosVeri = () => ({ sayac: 0, masa: [], klasor: sozluk(), cop: [], not: sozluk() });
  KL.veri = bosVeri();

  /* Yeni şeylere hiç tekrar etmeyen bir kimlik: adı değişse de içi karışmaz */
  KL.kimlik = () => 'yeni#' + (++KL.veri.sayac);

  /* --- Okurken hiçbir şeye güvenme: depodaki yazı elle değiştirilmiş olabilir --- */
  const yaziMi = (x, n) => typeof x === 'string' && x.length > 0 && x.length <= n;
  function oge(x) {
    if (!x || typeof x !== 'object' || !yaziMi(x.ad, 200) || !yaziMi(x.kaynak, 200)) return null;
    const ad = O.SagTik.adTemizle(x.ad), turler = O.METIN.gezgin.turler;
    if (!ad || !yaziMi(x.tip, 20) || !Object.prototype.hasOwnProperty.call(turler, x.tip) || /^(bilgisayar|copkutusu|copkutusubos)$/.test(x.tip)) return null;
    const o = { ad, kaynak: x.kaynak, tip: x.tip };
    if (x.bos) o.bos = true;
    if (isFinite(x.zaman) && x.zaman > 0) o.zaman = +x.zaman;
    if (yaziMi(x.kimlik, 60)) o.kimlik = x.kimlik;
    if (yaziMi(x.eskiYer, 400)) o.eskiYer = x.eskiYer;
    if (yaziMi(x.eskiAd, 200)) o.eskiAd = x.eskiAd;
    return o;
  }
  const liste = (l, n) => (Array.isArray(l) ? l.slice(0, n).map(oge).filter(Boolean) : []);
  KL.coz = function (metin) {
    const v = bosVeri(); let h = null;
    try { h = JSON.parse(metin); } catch (e) { return v; }
    if (!h || typeof h !== 'object') return v;
    v.sayac = Math.min(1e9, Math.max(0, Math.floor(+h.sayac) || 0));
    v.masa = liste(h.masa, A().masaEnCok); v.cop = liste(h.cop, A().copEnCok);
    const gez = (kaynak, enCok, f) => { if (kaynak && typeof kaynak === 'object') Object.keys(kaynak).slice(0, enCok).forEach(f); };
    gez(h.klasor, A().klasorEnCok, (k) => { if (k.length <= 400) v.klasor[k] = liste(h.klasor[k], A().ogeEnCok); });
    gez(h.not, A().notEnCok, (k) => { if (k.length <= 200 && typeof h.not[k] === 'string') v.not[k] = h.not[k].slice(0, A().notHarf); });
    // sayaç geride kalmışsa eski kimlikler yeniden dağıtılmasın
    (String(metin).match(/yeni#\d{1,9}/g) || []).forEach((x) => { v.sayac = Math.max(v.sayac, +x.slice(5)); });
    return v;
  };
  const sade = (x) => ({ ad: x.ad, kaynak: x.kaynak, tip: x.tip, bos: x.bos ? 1 : undefined, zaman: x.zaman, kimlik: x.kimlik, eskiYer: x.eskiYer, eskiAd: x.eskiAd });
  KL.metin = function () {
    const v = KL.veri, k = {};
    Object.keys(v.klasor).forEach((a) => { k[a] = v.klasor[a].map(sade); });
    return JSON.stringify({ sayac: v.sayac, masa: v.masa.map(sade), klasor: k, cop: v.cop.map(sade), not: v.not });
  };

  /* --- Yazma: art arda değişikliklerde bir kez --- */
  let zaman = 0;
  function yaz() {
    clearTimeout(zaman); zaman = 0;
    if (KL.yalnizBellek) return true;
    const m = KL.metin(), ok = m.length <= A().harfEnCok && Y.Depo.yaz(KL.ANAHTAR, m);
    if (!ok && O.Kayit && O.Kayit.yazilamadi) O.Kayit.yazilamadi();   // hafıza doluysa oyuncu bilsin (bir kez söylenir)
    return ok;
  }
  KL.hemen = yaz;
  KL.degisti = function () { if (!zaman) zaman = setTimeout(yaz, A().yazmaAra); };
  KL.kalirMi = () => KL.yalnizBellek || !!Y.Depo.calisiyor;
  const kapaniyor = () => { if (zaman) yaz(); };
  window.addEventListener('pagehide', kapaniyor);
  document.addEventListener('visibilitychange', () => { if (document.hidden) kapaniyor(); });

  KL.yukle = function () { const h = KL.yalnizBellek ? null : Y.Depo.oku(KL.ANAHTAR); KL.veri = h ? KL.coz(h) : bosVeri(); };
  /* Ekrandaki masaüstü ve açık klasörler yeni veriye göre yeniden kurulur */
  const tazele = () => { if (O.Gezgin) O.Gezgin.yenidenOku(); if (O.Cekirdek && O.Cekirdek.durum === 'menu' && O.Cekirdek.masaKur) O.Cekirdek.masaKur(); };
  /* Yedekten gelen masaüstü şimdikinin yerine geçer; yazılamazsa eskisi kalır */
  KL.yerineKoy = function (metin) {
    const eski = KL.veri;
    KL.veri = KL.coz(metin);
    const ok = yaz();
    if (!ok) KL.veri = eski;
    tazele();
    return ok;
  };
  /* Oyun iki sekmede açıksa: öteki sekmede yapılan değişiklik burada da görünür (yoksa bu sekme onu ezer) */
  window.addEventListener('storage', (e) => {
    if (e.key !== KL.ANAHTAR || KL.yalnizBellek || zaman) return;
    KL.yukle(); tazele();
  });
  /* "Her şeyi sıfırla" bunu da siler */
  KL.sil = function () {
    clearTimeout(zaman); zaman = 0; KL.veri = bosVeri();
    if (!KL.yalnizBellek) Y.Depo.sil(KL.ANAHTAR);
    tazele();
  };

  /* --- Not Defteri --- */
  KL.not = (k) => (k in KL.veri.not ? KL.veri.not[k] : null);
  KL.notYaz = function (k, yazi) {
    const n = KL.veri.not;
    if (!(k in n) && Object.keys(n).length >= A().notEnCok) return false;
    if (yazi.length > A().notHarf) return false;
    n[k] = yazi; return KL.kalirMi() && yaz();
  };
  KL.notCogalt = function (eski, yeni) { const n = KL.not(eski); if (n !== null) KL.veri.not[yeni] = n; };
})(window.Oyun);
