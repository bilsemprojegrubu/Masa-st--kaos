/* =====================================================================
   Masaüstü Kaosu – KAYIT PENCERESİ
   İlerlemeyi dışa aktar / içe aktar / sıfırla. Hepsi oyunun kendi penceresinde
   (tarayıcının alert ve confirm kutuları kullanılmaz). Yazılar: metinler.js
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const MT = O.METIN;
  const KE = O.KayitEkrani = {};
  let U, K;
  const $ = (id) => document.getElementById(id);

  function durum(metin, tur) {
    const d = $('kayitDurum');
    d.textContent = metin || '';
    d.className = 'kayit-durum' + (tur ? ' ' + tur : '');
  }
  function tus(metin, sinif, tikla) {
    const b = document.createElement('button');
    b.className = 'tus ' + (sinif || '');
    b.textContent = metin;
    b.addEventListener('click', tikla);
    $('kayitTuslar').appendChild(b);
    return b;
  }
  function ac(baslik, aciklama, koduGoster) {
    $('kayitBaslikYazi').textContent = baslik;
    $('kayitAciklama').textContent = aciklama || '';
    $('kayitAciklama').hidden = !aciklama;
    $('kayitKod').hidden = !koduGoster;
    $('kayitTuslar').textContent = '';
    durum('');
    U.ekranGizle('ayarlar', { sessiz: true });
    U.ekranGoster('kayit');
  }
  function kapat() {
    U.ekranGizle('kayit', { sessiz: true });
    U.ekranGoster('ayarlar', { sessiz: true });
  }

  KE.kapat = kapat;

  /* Kayıt değişince ekranları tazele */
  function tazele() {
    if (O.Magaza) O.Magaza.yeniKutu = null;   // eski kaydın kutusu yeni kayıtta duyurulmasın
    document.body.classList.toggle('az-hareket', !!K.veri.ayarlar.azaltilmisHareket);
    U.buyukYaziUygula();   // büyük yazı + sarsıntı-yok sınıfları (içe aktarılan/sıfırlanan ayara göre) yenilenir
    if (O.Ses) { O.Ses.ayarlariUygula(); }
    if (U.ayarlarYaz) U.ayarlarYaz();
    if (O.Cekirdek.menuYaz) O.Cekirdek.menuYaz();
  }

  KE.disaAktar = function () {
    ac(MT.kayitDisaBaslik, MT.kayitDisaAciklama, true);
    const kod = K.kodaCevir();
    const kt = $('kayitKod');
    kt.value = kod; kt.readOnly = true;
    if (K.masaSigmadi) durum(MT.kayitMasaSigmadi, 'kotu');
    kt.focus(); kt.select();
    tus(MT.kayitKopyala, 'tus-birincil', () => {
      const bitti = (ok) => durum(ok ? MT.kayitKopyalandi : MT.kayitKopyalanamadi, ok ? 'iyi' : 'kotu');
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(kod).then(() => bitti(true), () => { kt.select(); bitti(document.execCommand('copy')); });
        else { kt.select(); bitti(document.execCommand('copy')); }
      } catch (e) { bitti(false); }
    });
    tus(MT.kayitIndir, '', () => {
      try {
        const blob = new Blob([kod], { type: 'text/plain' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'masaustu-kaosu-ilerleme.txt';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      } catch (e) { durum(MT.kayitKopyalanamadi, 'kotu'); }
    });
    tus(MT.kayitKapat, '', kapat);
  };

  const NEDEN = { bos: 'kayitIceBos', bicim: 'kayitIceEski', eksik: 'kayitIceEksik', buyuk: 'kayitIceBuyuk', yeni: 'kayitIceYeni', bozuk: 'kayitIceBozuk', yazilamadi: 'kayitIceYazilamadi' };
  const DOSYA_ENFAZLA = 3100000; // bayt; kod sınırından biraz geniş (20 MB'lık dosya tarayıcıyı dondurmasın)

  KE.iceAktar = function () {
    ac(MT.kayitIceBaslik, MT.kayitIceAciklama, true);
    const kt = $('kayitKod');
    kt.value = ''; kt.readOnly = false; kt.placeholder = MT.kayitIceYapistir;
    kt.focus();
    const yukle = () => {
      const r = K.koduYukle(kt.value);
      if (r.ok) {
        tazele();
        durum(MT.kayitIceBasarili + (r.masaOlmadi ? ' ' + MT.kayitIceMasaOlmadi : r.masa === null ? ' ' + MT.kayitIceMasaYok : '') + (K.adTemizlendi ? ' ' + MT.kullanici.gizliKayit : ''), 'iyi');
        if (K.adTemizlendi) { K.adTemizlendi = false; if (O.Cekirdek.menuYaz) O.Cekirdek.menuYaz(); }
        if (O.Ses) O.Ses.puanAkor();
        $('kayitTuslar').textContent = '';
        tus(MT.kayitKapat, 'tus-birincil', kapat);
      } else durum(MT[NEDEN[r.neden]] || MT.kayitIceBozuk, 'kotu');
    };
    tus(MT.kayitIceTus, 'tus-birincil', yukle);
    tus(MT.kayitIceDosya, '', () => $('kayitDosya').click());
    tus(MT.kayitVazgec, '', kapat);
  };

  KE.sifirla = function () {
    ac(MT.kayitSifirlaBaslik, MT.kayitSifirlaSoru, false);
    tus(MT.kayitVazgec, 'tus-birincil', kapat).focus();
    tus(MT.kayitSifirlaEmin, 'tus-tehlike', () => {
      K.sifirla();
      tazele();
      durum(MT.kayitSifirlandi, 'iyi');
      $('kayitTuslar').textContent = '';
      tus(MT.kayitKapat, 'tus-birincil', kapat);
    });
  };

  /* Kayıt bozulmuşsa açılışta önerilir: son sağlam kopyadan geri yükle */
  KE.bozukOneri = function () {
    const U = O.Arayuz;
    if (!K.sonIyiVar()) { U.bilgi(MT.kayitBozuk); return; }
    U.bilgi(MT.kayitYedekVar, MT.kayitYedegiYukle, () => {
      if (K.sonIyiyiYukle()) { tazele(); U.bilgi(MT.kayitYedekYuklendi); }
      else U.bilgi(MT.kayitYedekBozuk);
    });
  };

  KE.bagla = function () {
    U = O.Arayuz; K = O.Kayit;
    $('kayitDisaTus').addEventListener('click', KE.disaAktar);
    $('kayitIceTus').addEventListener('click', KE.iceAktar);
    $('kayitSifirlaTus').addEventListener('click', KE.sifirla);
    $('kayitDosya').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      if (f.size > DOSYA_ENFAZLA) { durum(MT.kayitIceBuyuk, 'kotu'); e.target.value = ''; return; }
      const r = new FileReader();
      r.onload = () => { $('kayitKod').value = String(r.result || ''); durum(''); };
      r.readAsText(f);
      e.target.value = '';
    });
  };
})();
