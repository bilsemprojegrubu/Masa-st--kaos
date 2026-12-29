/* =====================================================================
   Mini oyun: BİLGİSAYARI KURTAR (sistem_dosyası.dll)
   Bilgisayar sendeledi: özgün, turuncu bir "hata ekranı" açılır.
   Ortada bir tuş belirir; süresi bitmeden o tuşa bas (ya da alttaki
   tuşlardan ona tıkla). Her doğru basış onarımı ilerletir; yanlış tuş
   ya da geç kalmak onarımı biraz geri alır. Tuş süresi giderek kısalır.
   Işık/yanıp sönme: hiçbir şey saniyede 3'ten hızlı yanıp sönmez.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;

  O.MiniOyun.kaydet({
    id: 'sistem',
    dosya: 'sistem_dosyası.dll',
    karakter: 'bilgisayar',
    tehditSes: null,
    kur(api) {
      const AY = api.ayar, MT = api.metin;
      let onarim = 0, hedefTus = '', kalan = 0, tusSuresi = AY.tusSure[0], bitti = false, oynuyor = false;
      let oncekiTus = '';

      const kap = document.createElement('div');
      kap.className = 'sistem-ekran';
      kap.innerHTML =
        '<div class="sistem-tarama"></div>' +
        '<div class="sistem-ust">' +
          '<div class="sistem-yuz"><i class="g1"></i><i class="g2"></i><b></b></div>' +
          '<div><h3 class="sistem-baslik"></h3><p class="sistem-alt"></p></div>' +
        '</div>' +
        '<div class="sistem-orta">' +
          '<div class="sistem-tus"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg><span></span></div>' +
          '<div class="sistem-onarim"><span class="sistem-onarim-yazi"></span><i><u></u></i></div>' +
        '</div>' +
        '<div class="sistem-tuslar">' + AY.tuslar.map((t) => '<button type="button" data-t="' + t + '">' + t + '</button>').join('') + '</div>';
      api.kap.appendChild(kap);
      const $ = (s) => kap.querySelector(s);
      $('.sistem-baslik').textContent = MT.ekranBaslik;
      $('.sistem-alt').textContent = MT.ekranAlt;
      const halka = $('.sistem-tus circle');
      const CEVRE = 2 * Math.PI * 46;
      halka.style.strokeDasharray = CEVRE;

      function onarimYaz() {
        const oran = onarim / AY.gereken;
        $('.sistem-onarim-yazi').textContent = MT.onarim + ' %' + Math.round(oran * 100);
        $('.sistem-onarim u').style.transform = 'scaleX(' + oran.toFixed(3) + ')';
      }

      function yeniTus() {
        let t;
        do { t = Y.sec(AY.tuslar); } while (t === oncekiTus);
        oncekiTus = hedefTus = t;
        tusSuresi = Y.lerp(AY.tusSure[0], AY.tusSure[1], onarim / AY.gereken);
        kalan = tusSuresi;
        const tus = $('.sistem-tus');
        tus.querySelector('span').textContent = t;
        tus.classList.remove('gel'); void tus.offsetWidth; tus.classList.add('gel');
        kap.querySelectorAll('.sistem-tuslar button').forEach((b) => b.classList.toggle('hedef', b.dataset.t === t));
      }

      function bas(t) {
        if (!oynuyor || bitti || !api.oynaniyor()) return;
        const btn = kap.querySelector('.sistem-tuslar button[data-t="' + t + '"]');
        if (btn) { btn.classList.remove('basildi'); void btn.offsetWidth; btn.classList.add('basildi'); }
        if (t === hedefTus) {
          onarim++;
          O.MiniOyun.titre('iyi'); if (O.Ses) O.Ses.dogru(Math.min(8, onarim));
          const r = $('.sistem-tus').getBoundingClientRect(), kr = api.kap.getBoundingClientRect();
          api.parilti(r.left - kr.left + r.width / 2, r.top - kr.top + r.height / 2, '#ffd166');
          onarimYaz();
          if (onarim >= AY.gereken) {
            bitti = true;
            kap.classList.add('onarildi');
            $('.sistem-baslik').textContent = Y.torba(MT.basariSoz);
            $('.sistem-alt').textContent = MT.onarildi;
            $('.sistem-tus span').textContent = '✓';
            kap.querySelectorAll('.sistem-tuslar button').forEach((b) => b.classList.remove('hedef'));
            O.MiniOyun.titre('iyi'); if (O.Ses) O.Ses.onarildi();
            setTimeout(() => api.bitir(true), 800);
            return;
          }
          yeniTus();
        } else {
          hata();
        }
      }

      function hata() {
        onarim = Math.max(0, onarim - AY.yanlisGeri);
        onarimYaz();
        O.MiniOyun.titre('kotu'); if (O.Ses) O.Ses.hataBip();
        kap.classList.remove('sars'); void kap.offsetWidth; kap.classList.add('sars');
        yeniTus();
      }

      // Refleks oyunu: parmak değdiği anda sayılır. Klavye ve ekran okuyucu yalnızca "click" yollar, o da çalışır.
      kap.querySelectorAll('.sistem-tuslar button').forEach((b) => {
        let deydi = false;
        b.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; deydi = true; bas(b.dataset.t); });
        b.addEventListener('click', (e) => {
          b.blur();
          const say = !deydi || e.detail === 0;   // dokunuşun ardından gelen click ikinci kez sayılmasın
          deydi = false;
          if (say) bas(b.dataset.t);
        });
      });
      onarimYaz();
      $('.sistem-tus span').textContent = '?';

      return {
        basla() { oynuyor = true; yeniTus(); },
        guncelle(dt) {
          if (!oynuyor || bitti) return;
          kalan -= dt;
          halka.style.strokeDashoffset = (CEVRE * (1 - Math.max(0, kalan) / tusSuresi)).toFixed(1);
          $('.sistem-tus').classList.toggle('acele', kalan < tusSuresi * 0.35);
          if (kalan <= 0) hata();   // geç kalındı
        },
        tus(e) {
          if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
          const t = e.key.toLocaleUpperCase('tr-TR');
          if (t.length !== 1) return;
          e.preventDefault();
          if (AY.tuslar.indexOf(t) >= 0 || /[A-ZÇĞİÖŞÜ0-9]/.test(t)) bas(t);
        },
        sureBitti: () => onarim >= AY.gereken,
        // test ve galeri için
        hedef: () => hedefTus,
        onarim: () => onarim,
        bas,
      };
    },
  });
})();
