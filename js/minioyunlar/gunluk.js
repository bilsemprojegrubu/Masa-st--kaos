/* =====================================================================
   Mini oyun: GÜNLÜĞÜ SAKLA (günlük.txt)
   Küçük kardeş günlüğünü okumaya geliyor! Günlüğü masadan alıp 6 saklanma
   yerinden birine sürükleyip bırak. Kardeş kapıdan girince YALNIZCA bir
   yere bakıyor; günlük orada olmamalı.
     Tur 1: kardeşin bakacağı yer baştan belli.
     Tur 2: bakış iki yer arasında kayıyor (ikisinden de uzak dur!).
     Tur 3: kardeş son saniyede fikrini değiştiriyor.
   Günlük bırakılınca yeni yerine "taşınma" gecikmesi vardır: çok geç
   bırakırsan hâlâ eski yerinde sayılır. Tutarken kontrol zamanı gelirse de
   günlük eski yerinde sayılır. Klavye: ok tuşları ile yer seç, Enter ile bırak.
   Üç tur da atlatılırsa günlük kurtulur.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;

  /* ---------- Ayarlar (bu oyunun bütün sayıları burada) ---------- */
  const AY = {
    sure: 30,              // genel süre (saniye); turlar kendi süresini zaten kısıtlar
    gelSure: 0.8,          // kardeşin kapıdan girişi: bu sürede henüz bakmıyor (saniye)
    tasimaGecikme: 0.4,    // günlük yeni yere bırakılınca "taşınma" gecikmesi (saniye)
    bakSure: 1.1,          // kontrol anında sonucu gösterme süresi (saniye)
    araSure: 1.3,          // turlar arası bekleme (saniye)
    yerSayisi: 6,          // saklanma yeri sayısı
    turlar: [
      { tip: 'sabit', ipucuSure: 4.5 },                         // yer baştan belli; 4.5 sn zamanın var
      { tip: 'kayan', ipucuSure: 3.8, kayma: 0.5 },             // bakış her 0.5 sn'de iki yer arasında kayar
      { tip: 'son', ipucuSure: 3.6, sonSure: 1.4, tuzak: 0.6 }, // son 1.4 sn'de yön değişir; %60 ihtimalle günlüğün durduğu yere
    ],
  };
  const TUR = AY.turlar.length;
  O.AYARLAR.mini.sureler.gunluk = AY.sure;
  O.AYARLAR.mini.gunluk = AY;

  /* ---------- Metinler ---------- */
  O.METIN.mini.oyunlar.gunluk = {
    baslik: 'Günlüğü Sakla',
    ipucu: 'Günlüğü sürükle, kardeşin baktığı yerden UZAĞA bırak. (Klavye: ok tuşları + Enter)',
    tehdit: 'Kardeşin geliyor',
    giris: '{ad}kardeşin günlüğünü okumaya geliyor! Günlüğü, baktığı yerden uzağa sakla.',
    gel: 'Kardeş kapıdan giriyor…',
    bakiyor: 'Kardeş {yer} doğru bakıyor…',
    kararsiz: 'Kardeş kararsız: {a} mı, {b} mı?',
    son: 'Dur! Kardeş son anda {yer} baktı!',
    tehlike: 'Orası tehlikeli!',
    tasiniyor: 'Taşınıyor…',
    tur: 'Tur {tur}/{toplam}',
    masa: 'Masa',
    guvende: 'Kardeş {yer} baktı, günlük güvende!',
    yakalandi: 'Günlük {yer} saklıydı, kardeş buldu!',
    masada: 'Günlük masada duruyordu, kardeş hemen gördü!',
    ara: 'Kardeş çıktı. Günlük masaya döndü, yeni tur geliyor…',
    not: 'Günlüğü gerçekten kardeşten saklamak zor; en iyisi güzel şeyler yazmak 😉',
    soz: '{ADUZUN}! Bu günlük de ne?! Hmm, ilginç…',
    sozAdsiz: 'Bu günlük de ne?! Hmm, ilginç…',
    basariSoz: 'Kardeşin hiçbir şey bulamadı. Günlük sapasağlam!',
    yerler: {
      yatak:    { ad: 'Yatak altı',    yon: 'yatağın altına' },
      dolap:    { ad: 'Dolap',         yon: 'dolaba' },
      canta:    { ad: 'Sırt çantası',  yon: 'sırt çantasına' },
      kitaplik: { ad: 'Kitaplık',      yon: 'kitaplığa' },
      yastik:   { ad: 'Yastık',        yon: 'yastığa' },
      sepet:    { ad: 'Çamaşır sepeti', yon: 'çamaşır sepetine' },
    },
    // yer adı (yalın) küçük harfle cümle içinde kullanılır
    yalin: { yatak: 'yatak altı', dolap: 'dolap', canta: 'sırt çantası', kitaplik: 'kitaplık', yastik: 'yastık', sepet: 'çamaşır sepeti' },
    // "{yer} saklıydı" için tamlama
    icinde: { yatak: 'yatağın altında', dolap: 'dolapta', canta: 'sırt çantasında', kitaplik: 'kitaplıkta', yastik: 'yastıkta', sepet: 'çamaşır sepetinde' },
  };

  /* ---------- Çizimler (satır içi SVG) ---------- */
  const YER_SIRA = ['yatak', 'dolap', 'canta', 'kitaplik', 'yastik', 'sepet'];
  const RESIM = {
    yatak:
      '<rect x="4" y="8" width="7" height="38" rx="3" fill="#8a5a35"/><rect x="11" y="24" width="64" height="13" rx="5" fill="#8fb8ff"/>' +
      '<path d="M26 22h46a4 4 0 0 1 4 4v14H26z" fill="#ff7aa8"/><path d="M26 31h50v3H26z" fill="#ff9fc0"/>' +
      '<rect x="11" y="37" width="64" height="3" fill="#8a5a35"/><rect x="11" y="40" width="6" height="9" rx="2" fill="#8a5a35"/><rect x="69" y="40" width="6" height="9" rx="2" fill="#8a5a35"/>' +
      '<rect x="19" y="40" width="48" height="8" rx="3" fill="#150f3a"/><circle cx="38" cy="44" r="1.8" fill="#ffd166"/><circle cx="45" cy="44" r="1.8" fill="#ffd166"/>',
    dolap:
      '<rect x="18" y="3" width="44" height="42" rx="4" fill="#9c6636"/><rect x="21" y="6" width="18" height="36" rx="2" fill="#c98f55"/><rect x="41" y="6" width="18" height="36" rx="2" fill="#c98f55"/>' +
      '<circle cx="35" cy="26" r="2.2" fill="#ffd166"/><circle cx="45" cy="26" r="2.2" fill="#ffd166"/><rect x="22" y="45" width="6" height="5" rx="1.5" fill="#6b4222"/><rect x="52" y="45" width="6" height="5" rx="1.5" fill="#6b4222"/>',
    canta:
      '<path d="M32 16c0-12 16-12 16 0" fill="none" stroke="#b02a4c" stroke-width="4" stroke-linecap="round"/><rect x="18" y="14" width="44" height="35" rx="13" fill="#ef476f"/>' +
      '<rect x="26" y="30" width="28" height="15" rx="6" fill="#ff8aa6"/><path d="M28 24h24" stroke="#b02a4c" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 5"/><rect x="37" y="34" width="6" height="5" rx="1.5" fill="#ffd166"/>',
    kitaplik:
      '<rect x="12" y="3" width="56" height="47" rx="4" fill="#8a5a35"/><rect x="15" y="6" width="50" height="41" rx="2" fill="#3f2616"/><rect x="15" y="25" width="50" height="3" fill="#8a5a35"/>' +
      '<rect x="18" y="10" width="6" height="15" fill="#4cc9f0"/><rect x="25" y="12" width="6" height="13" fill="#ffd166"/><rect x="32" y="9" width="7" height="16" fill="#ef476f"/><rect x="41" y="13" width="6" height="12" fill="#06d6a0"/><rect x="48" y="10" width="7" height="15" fill="#c77dff"/>' +
      '<rect x="18" y="31" width="8" height="16" fill="#ff9f43"/><rect x="28" y="34" width="6" height="13" fill="#4361ee"/><rect x="36" y="31" width="7" height="16" fill="#ffd166"/><rect x="46" y="33" width="6" height="14" fill="#ef476f"/>',
    yastik:
      '<path d="M10 14c14-6 46-6 60 0 4 10 4 18 0 28-14 6-46 6-60 0-4-10-4-18 0-28z" fill="#fff2c9" stroke="#e0c27a" stroke-width="2"/>' +
      '<path d="M18 20c8 3 36 3 44 0M18 36c8-3 36-3 44 0" fill="none" stroke="#e8d49a" stroke-width="2" stroke-linecap="round"/><circle cx="40" cy="28" r="3" fill="#ffc83d"/>',
    sepet:
      '<rect x="26" y="9" width="11" height="16" rx="5" fill="#4cc9f0" transform="rotate(-12 31 17)"/><rect x="42" y="7" width="11" height="17" rx="5" fill="#ffd166" transform="rotate(10 47 16)"/><circle cx="38" cy="16" r="6" fill="#ff7aa8"/>' +
      '<path d="M16 22h48l-6 27H22z" fill="#c98f55"/><path d="M19 32h42M21 41h38M30 24l2 24M40 24v24M50 24l-2 24" stroke="#a0673a" stroke-width="2" fill="none"/><rect x="13" y="19" width="54" height="6" rx="3" fill="#a0673a"/>',
  };
  const DEFTER_SVG =
    '<svg viewBox="0 0 40 48" aria-hidden="true"><rect x="4" y="2" width="32" height="44" rx="5" fill="#7b2cbf"/><rect x="4" y="2" width="8" height="44" rx="4" fill="#5a1f91"/>' +
    '<rect x="34" y="6" width="4" height="36" rx="1.5" fill="#fff8e1"/><path d="M24 11l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#ffd166"/>' +
    '<rect x="20" y="30" width="12" height="10" rx="2.5" fill="#ffc83d"/><circle cx="26" cy="34.5" r="1.6" fill="#7a4a00"/></svg>';
  const GOZ_SVG =
    '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="14" fill="#ef476f" stroke="#fff" stroke-width="2"/>' +
    '<ellipse cx="15" cy="15" rx="9" ry="6" fill="#fff"/><circle cx="15" cy="15" r="3.6" fill="#2b1a12"/><circle cx="16.2" cy="13.8" r="1.1" fill="#fff"/></svg>';

  /* ---------- Stil (bu dosyaya özel) ---------- */
  if (!document.getElementById('gunluk-stil')) {
    const st = document.createElement('style');
    st.id = 'gunluk-stil';
    st.textContent = [
      '.gunluk-kap { display: flex; flex-direction: column; gap: 8px; user-select: none; -webkit-user-select: none; }',
      '.gunluk-sahne { position: relative; display: flex; flex-direction: column; gap: 8px; touch-action: none; }',
      '.gunluk-ust { display: flex; align-items: center; gap: 12px; min-height: 62px; }',
      '.gunluk-kapi { position: relative; flex: none; width: 70px; height: 62px; border-radius: 8px 8px 0 0; background: #3b2a66; box-shadow: inset 0 0 0 3px #6a55b8; overflow: hidden; }',
      '.gunluk-kardes { position: absolute; left: 50%; bottom: -4px; width: 46px; translate: 130% 0; opacity: 0; transition: translate 0.5s var(--yumusak), opacity 0.3s; }',
      '.gunluk-kardes svg { display: block; width: 100%; height: auto; }',
      '.gunluk-kardes .agiz, .gunluk-kardes .kas { animation: none; }',
      '.gunluk-kap.gelen .gunluk-kardes { translate: -50% 0; opacity: 1; }',
      '.gunluk-durum { flex: 1; text-align: center; font-size: 17px; font-weight: 900; line-height: 1.25; padding: 6px 10px; border-radius: 12px; background: rgba(255,255,255,0.08); min-height: 44px; display: flex; align-items: center; justify-content: center; }',
      '.gunluk-durum.uyari { background: rgba(255,107,129,0.28); color: #ffd0d7; animation: gunluk-pop 0.35s var(--zipla); }',
      '.gunluk-durum.iyi { background: rgba(6,214,160,0.25); color: #aef5de; }',
      '.gunluk-durum.kotu { background: rgba(255,107,129,0.35); color: #ffe0e5; }',
      '.gunluk-turlar { flex: none; display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 12px; font-weight: 900; color: var(--yazi-soluk); }',
      '.gunluk-noktalar { display: flex; gap: 6px; }',
      '.gunluk-noktalar i { width: 14px; height: 14px; border-radius: 50%; background: rgba(255,255,255,0.15); box-shadow: inset 0 0 0 2px rgba(255,255,255,0.22); }',
      '.gunluk-noktalar i.simdi { background: var(--vurgu); box-shadow: 0 0 10px var(--vurgu); }',
      '.gunluk-noktalar i.bitti { background: #06d6a0; box-shadow: 0 0 10px #06d6a0; }',
      '.gunluk-izgara { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }',
      '.gunluk-yer { position: relative; height: 84px; border-radius: 14px; background: rgba(255,255,255,0.07); box-shadow: inset 0 0 0 2px rgba(255,255,255,0.14); display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding-bottom: 5px; transition: background 0.15s, box-shadow 0.15s, transform 0.15s; }',
      '.gunluk-yer svg.gunluk-resim { width: 74px; height: 50px; flex: none; margin-bottom: 2px; }',
      '.gunluk-yer b { font-size: 13px; font-weight: 900; color: var(--yazi); line-height: 1.1; }',
      '.gunluk-yer.parla { background: rgba(6,214,160,0.22); box-shadow: inset 0 0 0 3px #06d6a0, 0 0 16px rgba(6,214,160,0.7); transform: translateY(-2px); }',
      '.gunluk-yer.parla.tehlike { background: rgba(255,107,129,0.22); box-shadow: inset 0 0 0 3px #ff6b81, 0 0 16px rgba(255,107,129,0.7); }',
      '.gunluk-yer.sec { box-shadow: inset 0 0 0 3px var(--vurgu), 0 0 12px rgba(255,200,87,0.6); }',
      '.gunluk-yer.aday { box-shadow: inset 0 0 0 2px #ff6b81; background: rgba(255,107,129,0.1); }',
      '.gunluk-yer.bakilan { box-shadow: inset 0 0 0 3px #ff6b81, 0 0 14px rgba(255,107,129,0.8); background: rgba(255,107,129,0.2); animation: gunluk-nabiz 0.5s ease-in-out infinite alternate; }',
      '.gunluk-yer.guvende { background: rgba(6,214,160,0.2); box-shadow: inset 0 0 0 3px #06d6a0; animation: none; }',
      '.gunluk-yer.yakalandi { background: rgba(255,107,129,0.4); box-shadow: inset 0 0 0 3px #ff6b81, 0 0 18px #ff6b81; animation: gunluk-sars 0.4s ease-out; }',
      '.gunluk-yer.sars { animation: gunluk-sars 0.4s ease-out; }',
      '.gunluk-slot { position: absolute; right: 8px; bottom: 22px; width: 30px; height: 36px; display: grid; place-items: center; pointer-events: none; }',
      '.gunluk-goz { position: absolute; left: 0; top: 0; width: 30px; height: 30px; z-index: 3; pointer-events: none; opacity: 0; transition: left 0.28s var(--yumusak), top 0.28s var(--yumusak), opacity 0.2s; translate: -50% -50%; filter: drop-shadow(0 3px 5px rgba(0,0,0,0.45)); }',
      '.gunluk-goz svg { width: 100%; height: 100%; display: block; }',
      '.gunluk-goz.acik { opacity: 1; }',
      '.gunluk-goz.ani { animation: gunluk-pop 0.4s var(--zipla); }',
      '.gunluk-masa { position: relative; height: 62px; border-radius: 12px; background: linear-gradient(#a0673a, #7d4f2a); box-shadow: inset 0 0 0 2px #c98f55, 0 4px 0 #5a3a1d; display: flex; align-items: center; justify-content: center; transition: box-shadow 0.15s; }',
      '.gunluk-masa.parla { box-shadow: inset 0 0 0 3px #06d6a0, 0 4px 0 #5a3a1d, 0 0 14px rgba(6,214,160,0.6); }',
      '.gunluk-masa > b { position: absolute; left: 14px; top: 8px; font-size: 12px; font-weight: 900; color: #f3d4aa; letter-spacing: 1px; text-transform: uppercase; }',
      '.gunluk-masa-slot { display: grid; place-items: center; width: 48px; height: 52px; }',
      '.gunluk-defter { position: relative; width: 40px; height: 48px; cursor: grab; touch-action: none; filter: drop-shadow(0 3px 4px rgba(0,0,0,0.45)); animation: gunluk-pop 0.3s var(--zipla); }',
      '.gunluk-defter svg { display: block; width: 100%; height: 100%; }',
      '.gunluk-defter.yerde { width: 28px; height: 34px; cursor: grab; }',
      '.gunluk-defter.tutuldu { position: absolute; z-index: 6; translate: -50% -50%; cursor: grabbing; pointer-events: none; width: 44px; height: 53px; animation: gunluk-salla 0.22s ease-in-out infinite alternate; filter: drop-shadow(0 10px 8px rgba(0,0,0,0.45)); }',
      '.gunluk-defter.tasiniyor { opacity: 0.6; }',
      '.gunluk-defter.tasiniyor::after { content: attr(data-yazi); position: absolute; left: 50%; bottom: 100%; translate: -50% 0; white-space: nowrap; font-size: 10px; font-weight: 900; color: #fff; background: rgba(0,0,0,0.55); padding: 1px 6px; border-radius: 8px; }',
      '.gunluk-slot .gunluk-defter { pointer-events: auto; }',
      '.gunluk-defter.sars { animation: gunluk-sars 0.4s ease-out; }',
      '@keyframes gunluk-salla { from { rotate: -9deg; } to { rotate: 9deg; } }',
      '@keyframes gunluk-pop { 0% { scale: 0.7; } 60% { scale: 1.12; } 100% { scale: 1; } }',
      '@keyframes gunluk-nabiz { from { transform: scale(1); } to { transform: scale(1.03); } }',
      '@keyframes gunluk-sars { 0%, 100% { translate: 0 0; } 20% { translate: -6px 0; } 40% { translate: 6px 0; } 60% { translate: -4px 0; } 80% { translate: 3px 0; } }',
      '@media (max-width: 560px) { .gunluk-yer { height: 74px; } .gunluk-yer svg.gunluk-resim { width: 60px; height: 40px; } .gunluk-yer b { font-size: 11px; } .gunluk-durum { font-size: 14px; } .gunluk-slot { bottom: 18px; right: 4px; } }',
    ].join('\n');
    document.head.appendChild(st);
  }

  O.MiniOyun.kaydet({
    id: 'gunluk',
    dosya: 'günlük.txt',
    karakter: 'kardes',
    tehditSes: 'ayak',
    sonNot: (m) => m.not,
    giris: (m) => m.giris,
    kur(api) {
      const MT = api.metin;
      const rnd = (n) => Math.floor(Math.random() * n);
      const digerYer = (haric) => {
        const aday = YER_SIRA.filter((y) => haric.indexOf(y) < 0);
        return aday[rnd(aday.length)];
      };

      /* ---------- Sahne ---------- */
      const kap = document.createElement('div');
      kap.className = 'gunluk-kap';
      kap.innerHTML =
        '<div class="gunluk-sahne">' +
          '<div class="gunluk-ust">' +
            '<div class="gunluk-kapi"><div class="gunluk-kardes">' + (O.MiniOyun.KARAKTER.kardes || '') + '</div></div>' +
            '<div class="gunluk-durum" role="status"></div>' +
            '<div class="gunluk-turlar"><span class="gunluk-tur-yazi"></span><span class="gunluk-noktalar">' + YER_SIRA.slice(0, TUR).map(() => '<i></i>').join('') + '</span></div>' +
          '</div>' +
          '<div class="gunluk-izgara">' +
            YER_SIRA.map((id) =>
              '<div class="gunluk-yer" data-yer="' + id + '"><div class="gunluk-slot"></div>' +
              '<svg class="gunluk-resim" viewBox="0 0 80 52" aria-hidden="true">' + RESIM[id] + '</svg><b>' + MT.yerler[id].ad + '</b></div>'
            ).join('') +
            '<div class="gunluk-goz">' + GOZ_SVG + '</div>' +
          '</div>' +
          '<div class="gunluk-masa"><b>' + MT.masa + '</b><div class="gunluk-masa-slot"></div></div>' +
        '</div>';
      api.kap.appendChild(kap);
      const $ = (s) => kap.querySelector(s);
      const sahne = $('.gunluk-sahne');
      const izgara = $('.gunluk-izgara');
      const goz = $('.gunluk-goz');
      const durumEl = $('.gunluk-durum');
      const masaEl = $('.gunluk-masa');
      const masaSlot = $('.gunluk-masa-slot');
      const noktalar = Array.from(kap.querySelectorAll('.gunluk-noktalar i'));
      const yerEl = {};
      kap.querySelectorAll('.gunluk-yer').forEach((e) => { yerEl[e.getAttribute('data-yer')] = e; });

      const defter = document.createElement('div');
      defter.className = 'gunluk-defter';
      defter.setAttribute('aria-label', 'Günlük');
      defter.innerHTML = DEFTER_SVG;
      masaSlot.appendChild(defter);

      /* ---------- Durum ---------- */
      let tur = 0;               // 0, 1, 2
      let faz = 'bekle';         // bekle | gel | ipucu | bak | ara | son
      let t = 0;                 // turun başından beri geçen süre
      let sonT = 0;              // bak / ara evresi sayacı
      let konum = 'masa';        // günlüğün (mantıksal) yeri
      let onceki = 'masa';       // taşınma bitene kadar sayılan eski yer
      let tasimaKalan = 0;       // taşınma gecikmesinden kalan süre
      let tutuyor = false;       // günlük elde mi
      let klavye = -1;           // klavye imleci (yer sırası)
      let hedef = null;          // kardeşin gerçekten bakacağı yer
      let adaylar = [];          // tur 2: iki aday
      let ilkYer = null;         // tur 3: aldatıcı ilk yer
      let degisti = false;       // tur 3: yön değişti mi
      let bakilan = null;        // şu an gösterilen bakış yeri
      let yakalandi = false;
      let bitti = false;

      function yaziYaz(m, sinif) {
        durumEl.textContent = m;
        durumEl.className = 'gunluk-durum' + (sinif ? ' ' + sinif : '');
      }
      function bitisSure() { return AY.gelSure + AY.turlar[tur].ipucuSure; }
      /* Şu an kardeşin baktığı ya da bakmakta olabileceği yerler (uyarı için) */
      function tehlikeli(id) {
        if (faz !== 'ipucu' && faz !== 'gel') return false;
        if (faz === 'gel') return false;
        const c = AY.turlar[tur];
        if (c.tip === 'kayan') return adaylar.indexOf(id) >= 0;
        return id === bakilan;
      }
      function noktaYaz() {
        noktalar.forEach((n, i) => {
          n.classList.toggle('bitti', i < tur || (i === tur && faz === 'ara'));
          n.classList.toggle('simdi', i === tur && faz !== 'ara' && faz !== 'bekle');
        });
        $('.gunluk-tur-yazi').textContent = Y.doldur(MT.tur, { tur: tur + 1, toplam: TUR });
      }

      /* Günlüğü bir yere yerleştir (DOM) */
      function koy(id) {
        const kapDiv = id === 'masa' ? masaSlot : yerEl[id].querySelector('.gunluk-slot');
        kapDiv.appendChild(defter);
        defter.classList.remove('tutuldu', 'sars');
        defter.classList.toggle('yerde', id !== 'masa');
        void defter.offsetWidth;
      }
      function slotRenk() {
        defter.classList.toggle('tasiniyor', tasimaKalan > 0);
        if (tasimaKalan > 0) defter.setAttribute('data-yazi', MT.tasiniyor);
      }

      function gozKoy(id) {
        if (!id) { goz.classList.remove('acik'); return; }
        const e = yerEl[id];
        goz.style.left = (e.offsetLeft + e.offsetWidth - 10) + 'px';
        goz.style.top = (e.offsetTop + 10) + 'px';
        goz.classList.add('acik');
      }
      function bakisiGoster(id) {
        if (id === bakilan) return;
        bakilan = id;
        gozKoy(id);
        YER_SIRA.forEach((y) => yerEl[y].classList.toggle('bakilan', y === id));
      }
      function adayIsaretle() {
        YER_SIRA.forEach((y) => yerEl[y].classList.toggle('aday', adaylar.indexOf(y) >= 0));
      }

      /* ---------- Tur başlat ---------- */
      function turBasla() {
        const c = AY.turlar[tur];
        faz = 'gel'; t = 0; sonT = 0;
        konum = 'masa'; onceki = 'masa'; tasimaKalan = 0; tutuyor = false;
        hedef = null; adaylar = []; ilkYer = null; degisti = false; bakilan = null; yakalandi = false;
        YER_SIRA.forEach((y) => yerEl[y].classList.remove('bakilan', 'aday', 'guvende', 'yakalandi', 'parla', 'tehlike', 'sars'));
        masaEl.classList.remove('parla');
        gozKoy(null);
        koy('masa'); slotRenk();
        if (c.tip === 'sabit') {
          hedef = YER_SIRA[rnd(YER_SIRA.length)];
        } else if (c.tip === 'kayan') {
          const a = YER_SIRA[rnd(YER_SIRA.length)];
          adaylar = [a, digerYer([a])];
          const n = Math.ceil(c.ipucuSure / c.kayma);
          hedef = adaylar[(n - 1) % 2];   // bakış en son hangi yerde duruyorsa o
        } else {
          ilkYer = YER_SIRA[rnd(YER_SIRA.length)];
        }
        kap.classList.remove('gelen'); void kap.offsetWidth; kap.classList.add('gelen');
        yaziYaz(MT.gel);
        noktaYaz();
        if (O.Ses && O.Ses.sifreGoster) O.Ses.sifreGoster();
      }

      /* Evreye uygun ipucu yazısı */
      function temelYazi() {
        const tip = AY.turlar[tur].tip;
        if (tip === 'sabit') yaziYaz(Y.doldur(MT.bakiyor, { yer: MT.yerler[hedef].yon }));
        else if (tip === 'kayan') yaziYaz(Y.doldur(MT.kararsiz, { a: MT.yalin[adaylar[0]], b: MT.yalin[adaylar[1]] }));
        else if (degisti) yaziYaz(Y.doldur(MT.son, { yer: MT.yerler[hedef].yon }), 'uyari');
        else yaziYaz(Y.doldur(MT.bakiyor, { yer: MT.yerler[ilkYer].yon }));
      }

      /* Evre: ipucu süresince bakışı güncelle */
      function bakisGuncelle() {
        const c = AY.turlar[tur];
        const g = t - AY.gelSure;                       // bakış başladıktan beri
        if (c.tip === 'sabit') {
          bakisiGoster(hedef);
        } else if (c.tip === 'kayan') {
          const i = Math.min(Math.floor(g / c.kayma), Math.ceil(c.ipucuSure / c.kayma) - 1);
          adayIsaretle();
          bakisiGoster(adaylar[i % 2]);
        } else if (!degisti && g >= c.ipucuSure - c.sonSure) {
          // son anda yön değiştir: çoğu zaman günlüğün o an durduğu yere!
          degisti = true;
          if (konum !== 'masa' && konum !== ilkYer && Math.random() < c.tuzak) hedef = konum;
          else hedef = digerYer([ilkYer]);
          bakisiGoster(hedef);
          goz.classList.remove('ani'); void goz.offsetWidth; goz.classList.add('ani');
          yaziYaz(Y.doldur(MT.son, { yer: MT.yerler[hedef].yon }), 'uyari');
          if (O.Ses && O.Ses.hataBip) O.Ses.hataBip();
        } else if (!degisti) {
          bakisiGoster(ilkYer);
        }
      }

      /* ---------- Kontrol anı ---------- */
      function kontrol() {
        faz = 'bak'; sonT = 0;
        // elde tutuluyorsa günlük eski yerine döner; taşınma bitmediyse eski yerinde sayılır
        if (tutuyor) { tutuyor = false; koy(konum); }
        let gercek = konum;
        if (tasimaKalan > 0) { gercek = onceki; tasimaKalan = 0; koy(gercek); konum = gercek; }
        slotRenk();
        masaEl.classList.remove('parla');
        YER_SIRA.forEach((y) => yerEl[y].classList.remove('parla', 'tehlike', 'sec', 'aday'));
        bakisiGoster(hedef);
        yakalandi = gercek === 'masa' || gercek === hedef;
        if (yakalandi) {
          if (gercek === 'masa') yaziYaz(MT.masada, 'kotu');
          else yaziYaz(Y.doldur(MT.yakalandi, { yer: MT.icinde[hedef] }), 'kotu');
          yerEl[hedef].classList.add('yakalandi');
          defter.classList.add('sars');
          if (O.Ses && O.Ses.yanlis) O.Ses.yanlis();
          api.sallan();
        } else {
          yaziYaz(Y.doldur(MT.guvende, { yer: MT.yerler[hedef].yon }), 'iyi');
          yerEl[gercek].classList.add('guvende');
          if (O.Ses && O.Ses.dogru) O.Ses.dogru(tur + 1);
          const r = yerEl[gercek].getBoundingClientRect(), kr = api.kap.getBoundingClientRect();
          api.parilti(r.left - kr.left + r.width / 2, r.top - kr.top + r.height / 2, '#06d6a0');
        }
        api.tehdit((tur + 1) / TUR);
        noktaYaz();
      }

      /* ---------- Günlüğü bırak (fare, dokunma ve klavye için ortak) ---------- */
      function birak(id) {
        if (id && id !== konum) {
          onceki = konum;
          konum = id;
          tasimaKalan = AY.tasimaGecikme;
          koy(id);
          defter.classList.add('tasiniyor');
          defter.setAttribute('data-yazi', MT.tasiniyor);
          if (O.Ses && O.Ses.parcaBirak) O.Ses.parcaBirak();
          if (id !== 'masa' && tehlikeli(id)) {
            yaziYaz(MT.tehlike, 'uyari');
            yerEl[id].classList.remove('sars'); void yerEl[id].offsetWidth; yerEl[id].classList.add('sars');
            defter.classList.add('sars');
            if (O.Ses && O.Ses.hataBip) O.Ses.hataBip();
          }
        } else {
          koy(konum);
          slotRenk();
        }
      }

      function yerBul(x, y) {
        const pay = 6;
        for (const id of YER_SIRA) {
          const r = yerEl[id].getBoundingClientRect();
          if (x >= r.left - pay && x <= r.right + pay && y >= r.top - pay && y <= r.bottom + pay) return id;
        }
        const m = masaEl.getBoundingClientRect();
        if (x >= m.left && x <= m.right && y >= m.top - pay && y <= m.bottom + pay) return 'masa';
        return null;
      }
      function parlamaTemizle() {
        YER_SIRA.forEach((y) => yerEl[y].classList.remove('parla', 'tehlike'));
        masaEl.classList.remove('parla');
      }
      function parlamaYaz(id) {
        parlamaTemizle();
        if (!id) return;
        if (id === 'masa') masaEl.classList.add('parla');
        else { yerEl[id].classList.add('parla'); yerEl[id].classList.toggle('tehlike', tehlikeli(id)); }
      }

      function elIzin() { return api.oynaniyor() && !bitti && (faz === 'gel' || faz === 'ipucu'); }

      let tutId = null; // sürüklemeyi başlatan parmak; ikinci parmak karışmasın
      function tut(e) {
        if (!elIzin() || tutuyor || e.button > 0) return;
        e.preventDefault();
        try { sahne.setPointerCapture(e.pointerId); } catch (er) { /* */ }
        if (tasimaKalan > 0) { konum = onceki; tasimaKalan = 0; }   // taşınırken alınırsa eski yerinde kalır
        tutuyor = true; tutId = e.pointerId;
        if (faz === 'ipucu') temelYazi();
        sahne.appendChild(defter);
        defter.classList.remove('yerde', 'tasiniyor', 'sars');
        defter.classList.add('tutuldu');
        tasi(e);
        if (O.Ses && O.Ses.parcaAl) O.Ses.parcaAl();
      }
      function tasi(e) {
        const r = sahne.getBoundingClientRect();
        defter.style.left = (e.clientX - r.left) + 'px';
        defter.style.top = (e.clientY - r.top) + 'px';
      }
      function hareket(e) {
        if (!tutuyor || e.pointerId !== tutId) return;
        tasi(e);
        parlamaYaz(yerBul(e.clientX, e.clientY));
      }
      function bitir(e) {
        if (!tutuyor || e.pointerId !== tutId) return;
        tutuyor = false;
        parlamaTemizle();
        defter.classList.remove('tutuldu');
        defter.style.left = ''; defter.style.top = '';
        if (faz !== 'gel' && faz !== 'ipucu') { koy(konum); return; }
        const id = yerBul(e.clientX, e.clientY);
        if (id === null && O.Ses && O.Ses.parcaBirak) O.Ses.parcaBirak();
        birak(id);
      }
      defter.addEventListener('pointerdown', tut);
      sahne.addEventListener('pointermove', hareket);
      sahne.addEventListener('pointerup', bitir);
      sahne.addEventListener('pointercancel', bitir);

      /* ---------- Klavye imleci ---------- */
      function klavyeYaz() {
        YER_SIRA.forEach((y, i) => yerEl[y].classList.toggle('sec', i === klavye));
      }

      return {
        basla() { turBasla(); },
        guncelle(dt) {
          if (bitti) return;
          if (faz === 'gel' || faz === 'ipucu') {
            t += dt;
            if (tasimaKalan > 0) {
              tasimaKalan -= dt;
              if (tasimaKalan <= 0) {
                tasimaKalan = 0;
                defter.classList.remove('tasiniyor');
                if (O.Ses && O.Ses.parcaOturdu) O.Ses.parcaOturdu(tur);
              }
            }
            if (faz === 'gel' && t >= AY.gelSure) {
              faz = 'ipucu';
              temelYazi();
              noktaYaz();
            }
            if (faz === 'ipucu') {
              bakisGuncelle();
              if (t >= bitisSure()) kontrol();
            }
            if (faz === 'gel' || faz === 'ipucu') api.tehdit((tur + Math.min(1, t / bitisSure())) / TUR);
          } else if (faz === 'bak') {
            sonT += dt;
            if (sonT >= AY.bakSure) {
              if (yakalandi) { bitti = true; api.bitir(false); }
              else if (tur >= TUR - 1) {
                bitti = true;
                if (O.Ses && O.Ses.onarildi) O.Ses.onarildi();
                api.bitir(true);
              } else { faz = 'ara'; sonT = 0; kap.classList.remove('gelen'); yaziYaz(MT.ara); noktaYaz(); }
            }
          } else if (faz === 'ara') {
            sonT += dt;
            if (sonT >= AY.araSure) { tur++; turBasla(); }
          }
        },
        tus(e) {
          if (!elIzin()) return;
          const k = e.key;
          const sat = 3;
          if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') {
            e.preventDefault();
            if (klavye < 0) klavye = 0;
            else if (k === 'ArrowLeft') klavye = (klavye + AY.yerSayisi - 1) % AY.yerSayisi;
            else if (k === 'ArrowRight') klavye = (klavye + 1) % AY.yerSayisi;
            else if (k === 'ArrowUp') klavye = (klavye + AY.yerSayisi - sat) % AY.yerSayisi;
            else klavye = (klavye + sat) % AY.yerSayisi;
            klavyeYaz();
            if (O.Ses && O.Ses.harf) O.Ses.harf();
          } else if ((k === 'Enter' || k === ' ') && klavye >= 0) {
            e.preventDefault();
            if (tutuyor) return;
            if (faz === 'ipucu') temelYazi();
            birak(YER_SIRA[klavye]);
          } else if (k === 'm' || k === 'M' || k === 'Backspace') {
            e.preventDefault();
            if (!tutuyor) birak('masa');
          }
        },
        sureDursun: () => faz === 'bak' || faz === 'ara',
        sureBitti: () => false,
        temizle() { tutuyor = false; },
        // test ve galeri için
        durum: () => ({ tur, faz, konum, hedef, bakilan, adaylar: adaylar.slice(), tasimaKalan, yakalandi }),
        birak,
      };
    },
  });
})();
