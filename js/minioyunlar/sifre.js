/* =====================================================================
   Mini oyun: ŞİFREYİ HATIRLA (şifreler.txt)
   Bir şifre kısa süre görünür, sonra gizlenir; oyuncu aklında tutup
   yazar ve Enter'a basar. 3 tur: şifre her turda uzar (4 → 6 → 8).
   Yanlışta aynı uzunlukta yeni bir şifre gelir. 3 tur bitince kilit açılır.
   Sonunda küçük bir hatırlatma: şifreleri .txt dosyasında saklama!
   Karışan karakterler (0/O, 1/I/l) şifrelerde hiç kullanılmaz.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;
  const HARFLER = 'ABCDEFGHJKMNPRSTUVYZ23456789';

  function sifreUret(n) {
    let s = '';
    for (let i = 0; i < n; i++) {
      let h;
      do { h = HARFLER[Math.floor(Math.random() * HARFLER.length)]; } while (s.indexOf(h) >= 0);   // aynı karakter iki kez gelmesin
      s += h;
    }
    return s;
  }
  const buyuk = (s) => s.toLocaleUpperCase('tr-TR').replace(/İ/g, 'I');

  O.MiniOyun.kaydet({
    id: 'sifre',
    dosya: 'şifreler.txt',
    karakter: 'kilit',
    tehditSes: null,
    sonNot: (m) => m.not,
    kur(api) {
      const AY = api.ayar, MT = api.metin;
      const turSay = AY.uzunluklar.length;
      let tur = 0, sifre = '', durum = 'bekle', t = 0, gosterSure = 0, bitti = false;

      const kap = document.createElement('div');
      kap.className = 'sifre-kap';
      kap.innerHTML =
        '<div class="sifre-kilit">' +
          '<svg viewBox="0 0 80 96"><path class="sifre-halka" d="M20 44V30a20 20 0 0 1 40 0v14" fill="none" stroke="#c9c3ef" stroke-width="9" stroke-linecap="round"/>' +
          '<rect x="8" y="42" width="64" height="50" rx="12" fill="#ffc83d"/><rect x="8" y="42" width="64" height="9" rx="5" fill="#ffe08a"/>' +
          '<circle cx="40" cy="64" r="7" fill="#7a4a00"/><rect x="37" y="66" width="6" height="14" rx="3" fill="#7a4a00"/></svg>' +
          '<div class="sifre-isiklar">' + AY.uzunluklar.map(() => '<i></i>').join('') + '</div>' +
        '</div>' +
        '<div class="sifre-orta">' +
          '<div class="sifre-tur"></div>' +
          '<div class="sifre-durum"></div>' +
          '<div class="sifre-kutular"></div>' +
          '<i class="sifre-sayac"><u></u></i>' +
          '<div class="sifre-yaz">' +
            '<input class="sifre-girdi" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Şifre">' +
            '<button type="button" class="tus sifre-gonder"></button>' +
          '</div>' +
          '<div class="sifre-geri"></div>' +
        '</div>';
      api.kap.appendChild(kap);
      const $ = (s) => kap.querySelector(s);
      const kutular = $('.sifre-kutular');
      const girdi = $('.sifre-girdi');
      $('.sifre-gonder').textContent = MT.gonder;

      function kutulariKur(n) {
        kutular.innerHTML = '';
        for (let i = 0; i < n; i++) {
          const k = document.createElement('span');
          k.className = 'sifre-kutu';
          k.style.setProperty('--g', (i * 0.06).toFixed(2) + 's');
          k.innerHTML = '<b class="on"></b><b class="arka">?</b>';
          kutular.appendChild(k);
        }
      }

      const dokunmatik = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      let yazildi = false;   // oyuncu bir kez yazdıysa "kutulara dokun" ipucu bir daha çıkmaz
      function geriYaz(m, ipucu) {
        const g = $('.sifre-geri');
        g.textContent = m;
        g.classList.toggle('ipucu', !!ipucu);
      }

      function turBasla() {
        const n = AY.uzunluklar[tur];
        sifre = sifreUret(n);
        kutulariKur(n);
        Array.from(kutular.children).forEach((k, i) => { k.querySelector('.on').textContent = sifre[i]; });
        $('.sifre-tur').textContent = Y.doldur(MT.tur, { tur: tur + 1, toplam: turSay });
        $('.sifre-durum').textContent = MT.bak;
        geriYaz('');
        kap.classList.remove('yaz', 'yanlis', 'dogru');
        kap.classList.add('bak');
        girdi.value = '';
        girdi.maxLength = n;
        girdi.blur();
        gosterSure = AY.gosterTaban + n * AY.gosterHarfBasi;
        const c = $('.sifre-sayac u');
        c.style.transition = 'none'; c.style.transform = 'scaleX(1)';
        void c.offsetWidth;
        c.style.transition = 'transform ' + gosterSure + 's linear';
        c.style.transform = 'scaleX(0)';
        durum = 'bak'; t = 0;
        if (O.Ses) O.Ses.sifreGoster();
      }

      function gizle() {
        durum = 'yaz';
        kap.classList.remove('bak');
        kap.classList.add('yaz');
        $('.sifre-durum').textContent = MT.yaz;
        // dokunmatikte klavye kendiliğinden açılmayabilir (iOS): kutulara dokunmayı hatırlat
        if (dokunmatik && !yazildi) geriYaz(MT.dokun, true);
        if (O.Ses) O.Ses.sifreGizle();
        guncelleKutular();
        setTimeout(() => { if (durum === 'yaz') girdi.focus(); }, 30);
      }

      function guncelleKutular() {
        const v = buyuk(girdi.value);
        Array.from(kutular.children).forEach((k, i) => {
          const b = k.querySelector('.arka');
          b.textContent = v[i] || '';
          k.classList.toggle('dolu', !!v[i]);
          k.classList.toggle('imlec', i === v.length);
        });
      }

      girdi.addEventListener('input', () => {
        if (!yazildi) { yazildi = true; if ($('.sifre-geri').classList.contains('ipucu')) geriYaz(''); }
        girdi.value = buyuk(girdi.value).replace(/[^A-Z0-9ÇĞÖŞÜ]/g, '');
        if (O.Ses) O.Ses.harf();
        guncelleKutular();
      });

      function gonder() {
        if (durum !== 'yaz' || !api.oynaniyor()) return;
        const v = buyuk(girdi.value);
        if (v.length < sifre.length) {
          kutular.classList.remove('dur'); void kutular.offsetWidth; kutular.classList.add('dur');
          girdi.focus();
          return;
        }
        girdi.blur();
        durum = 'geri'; t = 0;
        if (v === sifre) {
          kap.classList.add('dogru');
          $('.sifre-durum').textContent = MT.dogru;
          $$('.sifre-isiklar i')[tur].classList.add('yandi');
          O.MiniOyun.titre('iyi'); if (O.Ses) O.Ses.dogru(tur + 1);
          const r = kutular.getBoundingClientRect(), kr = api.kap.getBoundingClientRect();
          api.parilti(r.left - kr.left + r.width / 2, r.top - kr.top + r.height / 2, '#06d6a0');
          tur++;
          if (tur >= turSay) {
            bitti = true;
            kap.classList.add('acildi');
            O.MiniOyun.titre('iyi'); if (O.Ses) O.Ses.onarildi();
            setTimeout(() => api.bitir(true), 750);
          }
        } else {
          kap.classList.add('yanlis');
          geriYaz(Y.doldur(MT.yanlis, { sifre }));
          O.MiniOyun.titre('kotu'); if (O.Ses) O.Ses.yanlis();
          api.sallan();
        }
      }
      const $$ = (s) => kap.querySelectorAll(s);
      $('.sifre-gonder').addEventListener('click', gonder);
      kutular.addEventListener('click', () => { if (durum === 'yaz') girdi.focus(); });
      kutular.addEventListener('pointerdown', () => { if (durum === 'yaz') girdi.focus(); });   // dokunuşun kendisi odak versin (iOS klavyesi için)

      return {
        basla() { turBasla(); },
        guncelle(dt) {
          t += dt;
          if (durum === 'bak' && t >= gosterSure) gizle();
          else if (durum === 'geri' && !bitti && t >= (kap.classList.contains('yanlis') ? 1.8 : 0.8)) turBasla();
        },
        tus(e) {
          if (e.key === 'Enter') { e.preventDefault(); gonder(); return; }
          // yazma anında odak kaybolduysa geri getir
          if (durum === 'yaz' && document.activeElement !== girdi && e.key.length === 1) girdi.focus();
        },
        sureDursun: () => durum === 'geri',
        sureBitti: () => bitti,
        temizle() { girdi.blur(); },
        // test ve galeri için
        sifre: () => sifre,
        durum: () => durum,
        tur: () => tur,
      };
    },
  });
})();
