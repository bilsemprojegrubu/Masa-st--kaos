/* =====================================================================
   Mini oyun: ÖDEVİ YENİDEN YAP (ödev.docx)
   Çizgili defter sayfasında 3 soru (8. sınıf / LGS düzeyi). En az 2 doğru
   yeterli. Yanlış cevapta kısa bir öğretici açıklama çıkar; açıklama
   okunurken süre durur (kimse okurken acele etmesin).
   Tuşlar: 1-4 ya da A-D; şıklara tıklamak da olur.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;
  const HARF = ['A', 'B', 'C', 'D'];

  O.MiniOyun.kaydet({
    id: 'odev',
    dosya: 'ödev.docx',
    karakter: 'anne',
    tehditSes: 'ayak',
    giris: (m) => m.giris,
    kur(api) {
      const AY = api.ayar, MT = api.metin;
      const sorular = O.Sorular.sec(AY.soruSayisi, { bolum: (O.Kaos && O.Kaos.bolum) || 1 });
      let no = 0, dogruSay = 0, yanlisSay = 0, seri = 0;
      let aktifSn = 0;      // yalnızca soru çözülürken geçen süre (giriş, açıklama okuma ve duraklatma sayılmaz)
      let durum = 'bekle';   // bekle → soru → cevaplandi → aciklama → bitti
      let aciklamaT = 0, gecT = 0;

      /* ---- Defter sayfası ---- */
      const kap = document.createElement('div');
      kap.className = 'odev-kap';
      kap.innerHTML =
        '<div class="odev-ust">' +
          '<span class="odev-no"></span><span class="odev-ders"></span><span class="odev-konu"></span>' +
          '<span class="odev-puanlar">' + sorular.map(() => '<i></i>').join('') + '</span>' +
        '</div>' +
        '<div class="odev-kagit">' +
          '<div class="odev-sayfa">' +
            '<p class="odev-soru"></p>' +
            '<div class="odev-siklar">' + HARF.map((h, i) => '<button type="button" class="odev-sik" data-i="' + i + '"><b>' + h + '</b><span></span></button>').join('') + '</div>' +
            '<svg class="odev-tik" viewBox="0 0 100 80"><path d="M8 44 L36 70 L92 8"/></svg>' +
            '<svg class="odev-carpi" viewBox="0 0 80 80"><path d="M12 12 L68 68"/><path class="iki" d="M68 12 L12 68"/></svg>' +
          '</div>' +
        '</div>' +
        '<span class="mini-duyuru" role="status" aria-live="polite" aria-atomic="true"></span>' +
        '<div class="odev-aciklama"><div class="odev-aciklama-kart">' +
          '<b class="odev-aciklama-baslik"></b><span class="odev-aciklama-metin"></span>' +
          '<i class="odev-aciklama-cubuk"><u></u></i>' +
        '</div></div>';
      api.kap.appendChild(kap);
      const $ = (s) => kap.querySelector(s);
      const $$ = (s) => kap.querySelectorAll(s);
      const siklar = Array.from($$('.odev-sik'));
      const sayfa = $('.odev-sayfa');

      function soruGoster(ilk) {
        const q = sorular[no];
        const ders = O.Sorular.DERSLER[q.ders];
        $('.odev-no').textContent = Y.doldur(MT.soruNo, { no: no + 1, toplam: sorular.length });
        const d = $('.odev-ders');
        d.textContent = ders.ad;
        d.style.setProperty('--r', ders.renk);
        $('.odev-konu').textContent = q.konu || '';
        $('.odev-soru').textContent = q.soru;
        $('.odev-sayfa').classList.toggle('uzun', q.soru.length > 125);   // uzun soruda dördüncü şık da ekranda kalsın
        siklar.forEach((b, i) => {
          b.className = 'odev-sik';
          b.disabled = false;
          b.querySelector('span').textContent = q.secenekler[i];
        });
        kap.classList.remove('tik', 'carpi');
        $$('.odev-puanlar i').forEach((p, i) => p.classList.toggle('simdi', i === no));
        if (!ilk) {
          // sayfa çevrilir gibi yeni soru gelir
          sayfa.classList.remove('cevir');
          void sayfa.offsetWidth;
          sayfa.classList.add('cevir');
          if (O.Ses) O.Ses.slaytKay();
        }
      }

      function cevapla(i) {
        if (durum !== 'soru' || !api.oynaniyor()) return;
        const q = sorular[no];
        const dogru = i === q.dogru;
        durum = 'cevaplandi';
        gecT = 0;
        siklar.forEach((b) => { b.disabled = true; });
        const nokta = $$('.odev-puanlar i')[no];
        const b = siklar[i];
        const kr = api.kap.getBoundingClientRect(), br = b.getBoundingClientRect();
        if (dogru) {
          dogruSay++; seri++;
          b.classList.add('dogru');
          kap.classList.add('tik');
          nokta.classList.add('d');
          O.MiniOyun.titre('iyi'); if (O.Ses) O.Ses.dogru(seri);
          api.parilti(br.left - kr.left + 24, br.top - kr.top + br.height / 2, '#06d6a0');
          api.parilti(br.right - kr.left - 30, br.top - kr.top + br.height / 2, '#ffd166');
          api.altYazi(MT.dogru);
          $('.mini-duyuru').textContent = MT.dogru;
        } else {
          yanlisSay++; seri = 0;
          b.classList.add('yanlis');
          siklar[q.dogru].classList.add('dogru', 'goster');
          kap.classList.add('carpi');
          nokta.classList.add('y');
          O.MiniOyun.titre('kotu'); if (O.Ses) O.Ses.yanlis();
          api.sallan();
          // kısa öğretici açıklama (okunurken süre durur)
          $('.odev-aciklama-baslik').textContent = Y.doldur(MT.yanlis, { cevap: q.cevap });
          $('.odev-aciklama-metin').textContent = q.aciklama;
          $('.odev-aciklama-metin').hidden = !q.aciklama;
          $('.mini-duyuru').textContent = $('.odev-aciklama-baslik').textContent + (q.aciklama ? ' ' + q.aciklama : '');   // ekran okuyucu için
          const c = $('.odev-aciklama-cubuk u');
          c.style.transition = 'none'; c.style.transform = 'scaleX(1)';
          void c.offsetWidth;
          c.style.transition = 'transform ' + AY.aciklamaSure + 's linear';
          c.style.transform = 'scaleX(0)';
          api.altYazi(O.METIN.mini.tiklaGec);
        }
      }

      function ilerle() {
        $('.odev-aciklama').classList.remove('acik');
        const kalanSoru = sorular.length - no - 1;
        if (dogruSay >= AY.gereken && kalanSoru === 0) { durum = 'bitti'; api.bitir(true); return; }
        if (dogruSay + kalanSoru < AY.gereken) { durum = 'bitti'; api.bitir(false); return; }
        if (kalanSoru === 0) { durum = 'bitti'; api.bitir(dogruSay >= AY.gereken); return; }
        no++;
        durum = 'soru';
        soruGoster(false);
        api.altYazi(MT.ipucu);
      }

      siklar.forEach((b, i) => b.addEventListener('click', () => cevapla(i)));
      $('.odev-aciklama').addEventListener('click', () => { if (durum === 'aciklama' && aciklamaT > 0.4) ilerle(); });

      soruGoster(true);

      return {
        basla() { durum = 'soru'; },
        guncelle(dt) {
          if (durum === 'soru') aktifSn += dt;
          if (durum === 'cevaplandi') {
            gecT += dt;
            const q = sorular[no];
            const dogruydu = siklar[q.dogru].classList.contains('dogru') && !siklar[q.dogru].classList.contains('goster');
            if (dogruydu && gecT >= 0.95) ilerle();
            else if (!dogruydu && gecT >= 0.55) {
              durum = 'aciklama'; aciklamaT = 0;
              $('.odev-aciklama').classList.add('acik');
            }
          } else if (durum === 'aciklama') {
            aciklamaT += dt;
            if (aciklamaT >= AY.aciklamaSure) ilerle();
          }
        },
        tus(e) {
          const k = e.key.toLocaleUpperCase('tr-TR');
          if (durum === 'aciklama' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (aciklamaT > 0.4) ilerle(); return; }
          let i = ['1', '2', '3', '4'].indexOf(k);
          if (i < 0) i = HARF.indexOf(k);
          if (i >= 0) { e.preventDefault(); cevapla(i); }
        },
        // Yanlış cevabın açıklaması okunurken süre işlemez
        sureDursun: () => durum === 'aciklama' || durum === 'cevaplandi',
        sureBitti: () => dogruSay >= AY.gereken,
        // test ve galeri için
        sorular: () => sorular,
        cevapla,
        durum: () => durum,
        // başarım için: doğru sayısı ve geçen süre (sn)
        rapor: () => ({ dogru: dogruSay, sure: aktifSn }),
      };
    },
  });
})();
