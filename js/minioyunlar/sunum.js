/* =====================================================================
   Mini oyun: SLAYTLARI DİZ (sunum_yarın.pptx)
   Yarınki sunumun 5 slaytı karışmış. Bir slaytı sürükleyip başka bir
   slaytın üstüne bırakınca yer değiştirirler. (Tıkla-tıkla da olur:
   önce birine, sonra diğerine tıkla.) Hepsi doğru sıraya girince sunum
   hazır! Hikâyeler js/metinler.js içinde (mini.hikayeler).
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;
  const RENKLER = ['#4361ee', '#e76f51', '#2a9d8f', '#7b2cbf', '#f4a261'];

  O.MiniOyun.kaydet({
    id: 'sunum',
    dosya: 'sunum_yarın.pptx',
    karakter: 'ogretmen',
    tehditSes: null,
    kur(api) {
      const MT = api.metin;
      const hikaye = Y.sec(O.METIN.mini.hikayeler);
      const N = hikaye.slaytlar.length;
      const renk = Y.sec(RENKLER);
      // karışık sıra (hiçbiri baştan doğru yerde olmasın diye birkaç kez dene)
      let sira;
      do {
        sira = Array.from({ length: N }, (_, i) => i);
        for (let i = N - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sira[i], sira[j]] = [sira[j], sira[i]]; }
      } while (sira.some((v, i) => v === i) && Math.random() < 0.9);

      const kap = document.createElement('div');
      kap.className = 'sunum-kap';
      kap.style.setProperty('--r', renk);
      kap.innerHTML =
        '<div class="sunum-ust"><b class="sunum-konu"></b><span class="sunum-sayac"></span></div>' +
        '<div class="sunum-sira"></div>' +
        '<div class="sunum-yuvalar">' + Array.from({ length: N }, (_, i) => '<span>' + Y.doldur(MT.slaytNo, { no: i + 1 }) + '</span>').join('') + '</div>';
      api.kap.appendChild(kap);
      const $ = (s) => kap.querySelector(s);
      $('.sunum-konu').textContent = Y.doldur(MT.konu, { ad: hikaye.ad });
      const siraEl = $('.sunum-sira');

      const kartlar = sira.map((dogru, k) => {
        const el = document.createElement('div');
        el.className = 'sunum-kart';
        el.style.setProperty('--g', (k * 0.06).toFixed(2) + 's');
        el.innerHTML = '<i class="sunum-kart-ust"><b></b><b></b><b></b></i><p></p><i class="sunum-kart-cizgi"></i><i class="sunum-kart-cizgi kisa"></i>';
        el.querySelector('p').textContent = hikaye.slaytlar[dogru];
        siraEl.appendChild(el);
        const kart = { el, dogru };
        el.addEventListener('pointerdown', (e) => tut(e, kart));
        return kart;
      });

      let secili = null, surukle = null, bitti = false, oncekiDogru = -1;

      function dogruSayisi() { return kartlar.filter((k, i) => k.dogru === i).length; }
      function sayacYaz() {
        const n = dogruSayisi();
        $('.sunum-sayac').textContent = Y.doldur(MT.dogruYerde, { sayi: n, toplam: N });
        const s = $('.sunum-sayac');
        if (oncekiDogru >= 0 && n > oncekiDogru) { s.classList.remove('arti'); void s.offsetWidth; s.classList.add('arti'); }
        oncekiDogru = n;
      }

      /* İki kartı yer değiştir (FLIP: eski yerinden yenisine kayarak) */
      function degistir(a, b) {
        if (a === b) return;
        const ia = kartlar.indexOf(a), ib = kartlar.indexOf(b);
        const once = kartlar.map((k) => k.el.getBoundingClientRect());
        kartlar[ia] = b; kartlar[ib] = a;
        kartlar.forEach((k) => siraEl.appendChild(k.el));
        kartlar.forEach((k, i) => {
          const eski = once[[a, b].indexOf(k) >= 0 ? (k === a ? ia : ib) : i];
          const yeni = k.el.getBoundingClientRect();
          const dx = eski.left - yeni.left, dy = eski.top - yeni.top;
          if (!dx && !dy) return;
          k.el.style.transition = 'none';
          k.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
          void k.el.offsetWidth;
          k.el.style.transition = '';
          k.el.style.transform = '';
        });
        if (O.Ses) O.Ses.slaytKay();
        sayacYaz();
        kontrol();
      }

      function kontrol() {
        kartlar.forEach((k, i) => k.el.classList.toggle('yerinde', bitti && k.dogru === i));
        if (dogruSayisi() === N && !bitti && api.oynaniyor()) {
          bitti = true;
          kap.classList.add('tamam');
          kartlar.forEach((k) => k.el.classList.add('yerinde'));
          O.MiniOyun.titre('iyi'); if (O.Ses) O.Ses.onarildi();
          const r = siraEl.getBoundingClientRect(), kr = api.kap.getBoundingClientRect();
          for (let i = 0; i < N; i++) setTimeout(() => api.parilti(r.left - kr.left + r.width * (i + 0.5) / N, r.top - kr.top + r.height / 2, '#ffd166'), i * 90);
          setTimeout(() => api.bitir(true), 900);
        }
      }

      function tut(e, kart) {
        if (surukle) return;
        if (!api.oynaniyor() || bitti || e.button !== 0) return;
        e.preventDefault();
        try { kart.el.setPointerCapture(e.pointerId); } catch (er) { /* */ }
        surukle = { pid: e.pointerId, kart, x0: e.clientX, y0: e.clientY, tasindi: false };
      }
      function hareket(e) {
        if (!surukle || e.pointerId !== surukle.pid) return;
        const dx = e.clientX - surukle.x0, dy = e.clientY - surukle.y0;
        if (!surukle.tasindi && Math.hypot(dx, dy) > 6) {
          surukle.tasindi = true;
          surukle.kart.el.classList.add('tutuldu');
          if (secili) { secili.el.classList.remove('secili'); secili = null; }
          if (O.Ses) O.Ses.parcaAl();
        }
        if (surukle.tasindi) {
          surukle.kart.el.style.transition = 'none';
          surukle.kart.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + Y.sinirla(dx * 0.03, -6, 6) + 'deg)';
          const hedef = altindaki(e.clientX, e.clientY, surukle.kart);
          kartlar.forEach((k) => k.el.classList.toggle('hedef', k === hedef));
        }
      }
      function altindaki(x, y, haric) {
        for (const k of kartlar) {
          if (k === haric) continue;
          const r = k.el.getBoundingClientRect();
          if (x >= r.left && x <= r.right && y >= r.top - 30 && y <= r.bottom + 30) return k;
        }
        return null;
      }
      function birak(e) {
        if (!surukle || e.pointerId !== surukle.pid) return;
        const s = surukle;
        surukle = null;
        kartlar.forEach((k) => k.el.classList.remove('hedef'));
        if (!s.tasindi) {
          // tıkla-tıkla ile değiştirme
          if (!secili) { secili = s.kart; s.kart.el.classList.add('secili'); if (O.Ses) O.Ses.parcaAl(); }
          else if (secili === s.kart) { secili.el.classList.remove('secili'); secili = null; }
          else { const a = secili; a.el.classList.remove('secili'); secili = null; degistir(a, s.kart); }
          return;
        }
        s.kart.el.classList.remove('tutuldu');
        const hedef = altindaki(e.clientX, e.clientY, s.kart);
        if (hedef) {
          // sürüklenen kart bırakıldığı yerden yeni yerine kaysın
          const r0 = s.kart.el.getBoundingClientRect();
          s.kart.el.style.transition = '';
          s.kart.el.style.transform = '';
          degistir(s.kart, hedef);
          const r1 = s.kart.el.getBoundingClientRect();
          s.kart.el.style.transition = 'none';
          s.kart.el.style.transform = 'translate(' + (r0.left - r1.left) + 'px,' + (r0.top - r1.top) + 'px)';
          void s.kart.el.offsetWidth;
          s.kart.el.style.transition = '';
          s.kart.el.style.transform = '';
        } else {
          s.kart.el.style.transition = '';
          s.kart.el.style.transform = '';
          if (O.Ses) O.Ses.parcaBirak();
        }
      }
      kap.addEventListener('pointermove', hareket);
      kap.addEventListener('pointerup', birak);
      kap.addEventListener('pointercancel', birak);

      sayacYaz();

      return {
        basla() { kap.classList.add('basladi'); },
        tus(e) {
          // 1-5 ile seç, ikinci basışta yer değiştir
          const i = ['1', '2', '3', '4', '5'].indexOf(e.key);
          if (i < 0 || i >= N || !api.oynaniyor() || bitti) return;
          e.preventDefault();
          const k = kartlar[i];
          if (!secili) { secili = k; k.el.classList.add('secili'); }
          else if (secili === k) { k.el.classList.remove('secili'); secili = null; }
          else { const a = secili; a.el.classList.remove('secili'); secili = null; degistir(a, k); }
        },
        sureBitti: () => dogruSayisi() === N,
        // test ve galeri için
        kartlar: () => kartlar,
        degistir: (i, j) => degistir(kartlar[i], kartlar[j]),
        coz() {
          for (let i = 0; i < N; i++) { const j = kartlar.findIndex((k) => k.dogru === i); if (j !== i) degistir(kartlar[i], kartlar[j]); }
        },
        dogruSayisi,
      };
    },
  });
})();
