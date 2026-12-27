/* Masaüstü Kaosu – açık / karanlık görünüm.
   Sayfanın en başında çalışır ki karanlık modda ekran bir an beyaz parlamasın.
   Seçim kayıtta durur (ayarlar.gorunum): 'sistem' cihazın ayarına uyar, 'acik' ve 'karanlik' ona bakmaz.
   Renklerin kendisi css/karanlik.css içindedir; burada yalnız <html> etiketine "karanlik" sınıfı takılır. */
(function () {
  'use strict';
  const O = window.Oyun = window.Oyun || {};
  const kok = document.documentElement;
  const cihaz = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const G = O.Gorunum = { SECENEKLER: ['acik', 'karanlik', 'sistem'], tercih: 'sistem', karanlik: false, degisince: null };

  G.uygula = function (tercih) {
    G.tercih = G.SECENEKLER.indexOf(tercih) >= 0 ? tercih : 'sistem';
    const yeni = G.tercih === 'karanlik' || (G.tercih === 'sistem' && !!cihaz && cihaz.matches);
    const degisti = yeni !== G.karanlik;
    G.karanlik = yeni;
    kok.classList.toggle('karanlik', yeni);
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', yeni ? '#0b2a4a' : '#0f62ac');   // telefonda tarayıcının üst çubuğu
    const r = document.querySelector('meta[name="color-scheme"]');
    if (r) r.setAttribute('content', yeni ? 'dark' : 'light');         // kaydırma çubukları
    if (degisti && G.degisince) G.degisince();                         // duvar kâğıdı yeniden çizilir
  };

  if (cihaz) {
    const d = () => G.uygula(G.tercih);
    if (cihaz.addEventListener) cihaz.addEventListener('change', d); else if (cihaz.addListener) cihaz.addListener(d);
  }

  let ilk = 'sistem';
  try { ilk = JSON.parse(localStorage.getItem('masaustuKaosu.kayit')).ayarlar.gorunum; } catch (e) { /* kayıt yok ya da kapalı: sistem */ }
  G.uygula(ilk);
})();
