/* Masaüstü Kaosu - telefonun geri tuşu
   Oyun ya da bir pencere açıkken geri tuşu siteden atmaz: oyunu duraklatır, pencereyi kapatır (Esc ile aynı iş).
   Masaüstünde ya da Başlat'tayken geri tuşu her zamanki gibi siteden çıkar.
   Nasıl: bir şey açılınca tarayıcı geçmişine tek bir kayıt konur, geri tuşu önce o kaydı harcar. */
(function () {
  'use strict';
  const O = window.Oyun = window.Oyun || {};
  const G = O.Geri = {};
  let kayitVar = false;   // geçmişte bizim kaydımız duruyor mu

  /* Geri tuşunun kapatabileceği bir şey açık mı? (ilk karşılama ekranında yok: orada geri tuşu siteden çıkar) */
  G.acikVar = function () {
    const e = O.Arayuz.acikEkran;
    if (e === 'karsilama') return false;
    return O.Cekirdek.durum === 'oyun' || (!!e && e !== 'menu') || !!O.Panel.acik();
  };
  const bak = () => {
    if (kayitVar || !G.acikVar()) return;
    try { history.pushState({ kaosGeri: true }, '', location.href); kayitVar = true; } catch (e) { /* geçmiş kapalıysa geri tuşu eskisi gibi çalışır */ }
  };
  const iz = () => [O.Arayuz.acikEkran, O.Cekirdek.durum, O.Cekirdek.duraklatildi, document.querySelectorAll('.acik').length].join();

  /* Esc ne yapıyorsa onu yap; Esc'in işi olmayan ekranlarda (bitiş ekranları) menüye dön */
  G.yap = function () {
    const once = iz(), fare = document.body.classList.contains('fare');
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    document.body.classList.toggle('fare', fare);   // geri tuşu klavye sayılmasın, odak çerçeveleri çıkmasın
    if (iz() === once && O.Arayuz.acikEkran) O.Cekirdek.menuyeDon();
  };

  G.hazirla = function () {
    if (!window.history || !history.pushState) return;
    kayitVar = !!(history.state && history.state.kaosGeri);   // sayfa yenilendiyse kayıt hâlâ orada
    window.addEventListener('popstate', (e) => {
      if (e.state && e.state.kaosGeri) { kayitVar = true; return; }   // ileri tuşu
      if (!kayitVar) return;
      kayitVar = false;
      if (G.acikVar()) { G.yap(); bak(); } else history.back();        // açık bir şey kalmamış: çıkışa izin ver
    });
    new MutationObserver(bak).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('click', () => setTimeout(bak, 0));
    bak();
  };
})();
