/* =====================================================================
   Masaüstü Kaosu – ARAYÜZ SİMGELERİ
   Başlat menüsü, görev çubuğu, pencere başlığı ve bildirimlerdeki küçük çizimler.
   Hepsi kendi çizimimizdir; hiçbir markanın logosu ya da simgesi kopyalanmaz.
   HTML'de:  <svg><use href="#ik-ayar"/></svg>     Kodda:  O.Ikon.yap('ayar', 'pb-ikon')
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const NS = 'http://www.w3.org/2000/svg';
  // ad: [çizim alanı (kare, piksel), çizim]
  const CIZIM = {
    baslat: [32, '<rect x="4" y="4" width="11" height="24" rx="2.6" fill="#0f6cbd"/><rect x="17.5" y="4" width="10.5" height="10.5" rx="2.6" fill="#2f8bdc"/><rect x="17.6" y="17.3" width="10.5" height="10.5" rx="2.6" fill="#63aeea" transform="rotate(17 22.8 22.5)"/>'],
    ara: [24, '<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M15 15l5 5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'],
    kaos: [32, '<path d="M10.5 9.5l3.2-4.8 4 1.6 3.8-2.3 2.7 5.5z" fill="#fff" stroke="#a9b8c7" stroke-width=".8" stroke-linejoin="round"/><path d="M6.5 12h19l-1.9 14.6a2.6 2.6 0 0 1-2.6 2.3H11a2.6 2.6 0 0 1-2.6-2.3z" fill="#2ec4b6"/><path d="M20.5 12h5l-1.9 14.6a2.6 2.6 0 0 1-2.6 2.3h-2.4z" fill="#1fa598"/><rect x="5" y="9.6" width="22" height="3.6" rx="1.8" fill="#12786f"/><circle cx="12.6" cy="19" r="2.6" fill="#fff"/><circle cx="19.4" cy="19" r="2.6" fill="#fff"/><circle cx="13.1" cy="19.3" r="1.3" fill="#14213d"/><circle cx="18.9" cy="19.3" r="1.3" fill="#14213d"/><path d="M13.5 24.2q2.5 1.7 5 0" fill="none" stroke="#14213d" stroke-width="1.3" stroke-linecap="round"/>'],
    firtina: [32, '<rect x="3" y="3" width="26" height="26" rx="6" fill="#2b4a7f"/><path d="M3 21c5-4 9 2 14-1s7-5 12-3v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z" fill="#1e3763"/><path d="M18.2 5.5L9 17.7h6l-2 9 10.2-12.6h-6.3z" fill="#ffd23f"/>'],
    klasor: [32, '<path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h6.2c.7 0 1.3.3 1.8.8L15.2 8.5h11.3A2.5 2.5 0 0 1 29 11v3H3z" fill="#dd9a17"/><path d="M3 12.5h26v11.7a2.8 2.8 0 0 1-2.8 2.8H5.8A2.8 2.8 0 0 1 3 24.2z" fill="#ffcf4d"/><path d="M3 12.5h26v1.2H3z" fill="#ffe08a"/><path d="M9 21.5h14V27H9z" fill="#3f8fd4"/><path d="M12 24h8" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>'],
    magaza: [32, '<path d="M11 10V8.5a5 5 0 0 1 10 0V10" fill="none" stroke="#174e86" stroke-width="2.2" stroke-linecap="round"/><path d="M5 10h22l-1.3 15.8a3 3 0 0 1-3 2.7H9.3a3 3 0 0 1-3-2.7z" fill="#1f7ad1"/><path d="M5 10h22l-.3 3.5H5.3z" fill="#3f97e8"/><path d="M16 24.5v-7M12.6 20.2L16 16.8l3.4 3.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'],
    basarim: [32, '<path d="M9 7H4.5c0 5 2 8 6 8.5M23 7h4.5c0 5-2 8-6 8.5" fill="none" stroke="#c98a10" stroke-width="2.2"/><path d="M8.5 4h15v8.5c0 4.7-3.2 7.5-7.5 7.5s-7.5-2.8-7.5-7.5z" fill="#f4b62a"/><path d="M16 4h7.5v8.5c0 4.7-3.2 7.5-7.5 7.5z" fill="#e09d12"/><path d="M14.3 19.5h3.4V24h-3.4z" fill="#c98a10"/><rect x="9.5" y="23.5" width="13" height="4.5" rx="1.5" fill="#5b4a36"/>'],
    ayar: [32, '<path d="M13.3 6.2L13.9 3.2L18.1 3.2L18.7 6.2L21.1 7.1L23.6 5.4L26.6 8.4L24.9 10.9L25.8 13.3L28.8 13.9L28.8 18.1L25.8 18.7L24.9 21.1L26.6 23.6L23.6 26.6L21.1 24.9L18.7 25.8L18.1 28.8L13.9 28.8L13.3 25.8L10.9 24.9L8.4 26.6L5.4 23.6L7.1 21.1L6.2 18.7L3.2 18.1L3.2 13.9L6.2 13.3L7.1 10.9L5.4 8.4L8.4 5.4L10.9 7.1z" fill="#6b7a8c" stroke="#6b7a8c" stroke-width="1.6" stroke-linejoin="round"/><circle cx="16" cy="16" r="7.2" fill="#dfe6ee"/><circle cx="16" cy="16" r="3.8" fill="#1f7ad1"/>'],
    nasil: [32, '<circle cx="16" cy="16" r="13" fill="#1f7ad1"/><path d="M12.3 12.6a3.8 3.8 0 1 1 5.3 3.5c-1.1.5-1.6 1.3-1.6 2.5v.5" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><circle cx="16" cy="23.3" r="1.7" fill="#fff"/>'],
    gizlilik: [32, '<path d="M16 3l11 4v8.5c0 6.5-4.6 11.3-11 13.5C9.6 26.8 5 22 5 15.5V7z" fill="#2f9e67"/><path d="M16 3l11 4v8.5c0 6.5-4.6 11.3-11 13.5z" fill="#1f7d4f"/><path d="M11 15.8l3.6 3.6 6.7-7" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'],
    kayit: [32, '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h16L28 9.5v16a2.5 2.5 0 0 1-2.5 2.5h-19A2.5 2.5 0 0 1 4 25.5z" fill="#1f7ad1"/><rect x="9.5" y="4" width="12" height="8.5" rx="1" fill="#dfe9f3"/><rect x="16.8" y="5.5" width="3" height="5.3" rx=".6" fill="#1f7ad1"/><rect x="8" y="17" width="16" height="11" rx="1.2" fill="#fff"/><path d="M11 21h10M11 24.2h7" stroke="#9fb2c6" stroke-width="1.5" stroke-linecap="round"/>'],
    sesayar: [32, '<path d="M4 12.5A1.5 1.5 0 0 1 5.5 11H10l7-6v22l-7-6H5.5A1.5 1.5 0 0 1 4 19.5z" fill="#6b7a8c"/><path d="M21 11.5a6.5 6.5 0 0 1 0 9M24.5 8a11.5 11.5 0 0 1 0 16" fill="none" stroke="#1f7ad1" stroke-width="2.4" stroke-linecap="round"/>'],
    goruntu: [32, '<rect x="3" y="5" width="26" height="18" rx="2.5" fill="#6b7a8c"/><rect x="5" y="7" width="22" height="14" rx="1" fill="#4b98da"/><path d="M5 21c7-1 11-10 22-11v11z" fill="#9fd0f5"/><path d="M13 23h6v3h-6z" fill="#8a98a8"/><rect x="9.5" y="25.5" width="13" height="2.5" rx="1.2" fill="#6b7a8c"/>'],
    erisim: [32, '<circle cx="16" cy="6.2" r="3.2" fill="#1f7ad1"/><path d="M6.5 11.5l6 1.6v5l-2.7 9M25.5 11.5l-6 1.6v5l2.7 9M12.5 13.3h7" fill="none" stroke="#1f7ad1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.5 12.5h7v7h-7z" fill="#1f7ad1"/>'],
    kisi: [32, '<circle cx="16" cy="16" r="16" fill="#c7d6e6"/><circle cx="16" cy="12.5" r="5.5" fill="#5d7590"/><path d="M5.2 27.8C6.8 22.7 11 20 16 20s9.2 2.7 10.8 7.8A16 16 0 0 1 16 32a16 16 0 0 1-10.8-4.2z" fill="#5d7590"/>'],
    sayfa: [32, '<path d="M7 5.5A2.5 2.5 0 0 1 9.5 3H19l6.5 6.5v17A2.5 2.5 0 0 1 23 29H9.5A2.5 2.5 0 0 1 7 26.5z" fill="#fff" stroke="#8fa3b8"/><path d="M19 3v4.5A2 2 0 0 0 21 9.5h4.5z" fill="#d6e2ee" stroke="#8fa3b8" stroke-linejoin="round"/><path d="M11 14.5h10.5M11 18.5h10.5M11 22.5h6.5" stroke="#3f8fd4" stroke-width="1.7" stroke-linecap="round"/>'],
    duraklat: [32, '<circle cx="16" cy="16" r="13" fill="#1f7ad1"/><rect x="11" y="10" width="3.6" height="12" rx="1.2" fill="#fff"/><rect x="17.4" y="10" width="3.6" height="12" rx="1.2" fill="#fff"/>'],
    bilgi: [32, '<circle cx="16" cy="16" r="13" fill="#1f7ad1"/><circle cx="16" cy="10" r="1.8" fill="#fff"/><path d="M16 14.5V23" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>'],
    hata: [32, '<circle cx="16" cy="16" r="13" fill="#c42b1c"/><path d="M11.5 11.5l9 9M20.5 11.5l-9 9" stroke="#fff" stroke-width="2.7" stroke-linecap="round"/>'],
    tamam: [32, '<circle cx="16" cy="16" r="13" fill="#1f7d4f"/><path d="M10.5 16.4l3.8 3.8 7.4-7.8" fill="none" stroke="#fff" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>'],
    hava: [32, '<circle cx="12" cy="12" r="6.5" fill="#f7b51f"/><path d="M12 2v2M3.5 5.5L5 7M2 13h2" stroke="#f7b51f" stroke-width="2" stroke-linecap="round"/><path d="M11 27a5.5 5.5 0 0 1-.6-11A7.5 7.5 0 0 1 24.8 17.5 4.8 4.8 0 0 1 24.5 27z" fill="#fff" stroke="#a9bccf" stroke-width=".9"/>'],
    wifi: [24, '<path d="M3.5 9.5a12.5 12.5 0 0 1 17 0M6.5 13a8 8 0 0 1 11 0M9.5 16.3a3.8 3.8 0 0 1 5 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/>'],
    pil: [24, '<rect x="2.5" y="7.5" width="17" height="9.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="4.7" y="9.7" width="9" height="5.1" rx="1" fill="currentColor"/><path d="M21.5 10.8v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'],
    zil: [24, '<path d="M12 4a5.8 5.8 0 0 0-5.8 5.8v3.4L4.5 16.5h15l-1.7-3.3V9.8A5.8 5.8 0 0 0 12 4zM9.8 19a2.3 2.3 0 0 0 4.4 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'],
    guc: [24, '<path d="M12 3.5v8M7.3 6.3a7.5 7.5 0 1 0 9.4 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'],
    uyku: [24, '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'],
    yenile: [24, '<path d="M19 12a7 7 0 1 1-2.2-5.1M19 4.5V8h-3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'],
    hizala: [24, '<path d="M5 5h4v4H5zM5 15h4v4H5zM15 5h4v4h-4zM15 15h4v4h-4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'],
    tamekran: [24, '<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'],
    cop: [24, '<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13M10.5 10.5v6M13.5 10.5v6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'],
    geri: [24, '<path d="M19 12H5.5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'],
    ileri: [24, '<path d="M9.500 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'],
    yukari: [24, '<path d="M6 14.500l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'],
    ses: [24, '<path d="M4 9.500h3.500L12.500 5v14l-5-4.500H4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'],
    nota: [24, '<path d="M9 17.500V5.500l10-2v12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="6.600" cy="17.500" r="2.400" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16.600" cy="15.500" r="2.400" fill="none" stroke="currentColor" stroke-width="1.6"/>'],
    ucakince: [24, '<path d="M3.500 11.500L20.500 4l-5 16-4-6.500zM11.500 13.500l9-9.500" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'],
    yazi: [24, '<path d="M3 18.500L8.200 5.500l5.200 13M4.800 14.300h6.800" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.500 11v7.500" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><ellipse cx="17.600" cy="14.900" rx="2.900" ry="3.500" fill="none" stroke="currentColor" stroke-width="1.6"/>'],
    hareket: [24, '<path d="M3.500 9.500h9.500a2.700 2.700 0 1 0-2.700-2.700M3.500 13.500h14a2.700 2.700 0 1 1-2.700 2.700M3.500 17.500h6.500" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'],
    ayarince: [24, '<path d="M10.300 3.500h3.400l.5 2.500 2 .9 2.200-1.400 2.300 2.400-1.300 2.200.8 2 2.500.4v0 2.900l-2.500.5-.8 2 1.300 2.100-2.300 2.400-2.200-1.400-2 .9-.5 2.500h-3.400l-.5-2.500-2-.9-2.200 1.400-2.300-2.400 1.300-2.100-.8-2-2.500-.5v-2.900l2.500-.4.8-2-1.300-2.200 2.300-2.400 2.200 1.400 2-.9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="13" r="3" fill="none" stroke="currentColor" stroke-width="1.5"/>'],
    // kâğıttan uçak (Uçak modu)
    ucak: [48, '<path d="M2 17l44-3-24 17z" fill="#ffffff"/><path d="M46 14L22 31l-2 12z" fill="#c3d3e4"/><path d="M46 14L20 43l-4-15z" fill="#e6eef6"/><path d="M2 17l44-3-24 17zM46 14L20 43l-4-15M22 31l-2 12" fill="none" stroke="#7f93a8" stroke-width=".9" stroke-linejoin="round"/>'],
    // dosya gezginindeki bildik klasörler ve diskler
    'k-masaustu': [32, '<rect x="3" y="6" width="26" height="19" rx="3" fill="#1d6fb8"/><rect x="3" y="6" width="26" height="14" rx="3" fill="#53b1e6"/><rect x="3" y="20.500" width="26" height="4.500" rx="1.500" fill="#174e86"/><rect x="6.500" y="9.500" width="4" height="4" rx="1" fill="#fff"/><rect x="6.500" y="15" width="4" height="2.500" rx="1" fill="#d3ecfa"/>'],
    'k-indir': [32, '<path d="M16 4v14.500M9.500 12.500l6.500 6.500 6.500-6.500" fill="none" stroke="#1c8a56" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 26.500h22" stroke="#1c8a56" stroke-width="3.600" stroke-linecap="round"/>'],
    'k-belge': [32, '<path d="M7 5.500A2.500 2.500 0 0 1 9.500 3H19l6.500 6.500v17A2.500 2.500 0 0 1 23 29H9.500A2.500 2.500 0 0 1 7 26.500z" fill="#6f8aa8"/><path d="M19 3v4.500a2 2 0 0 0 2 2h4.500z" fill="#b9c9da"/><path d="M11 15h10.500M11 19h10.500M11 23h7" stroke="#fff" stroke-width="1.900" stroke-linecap="round"/>'],
    'k-resim': [32, '<rect x="3" y="5" width="26" height="22" rx="3" fill="#3f97e8"/><circle cx="22.500" cy="11.500" r="2.600" fill="#fff"/><path d="M4 26l8.500-11 6 7.500 3.500-4 6 7.500a3 3 0 0 1-2 1H6a3 3 0 0 1-2-1z" fill="#dff0fd"/>'],
    'k-muzik': [32, '<circle cx="16" cy="16" r="13" fill="#e2602c"/><path d="M13 21.500v-10l8-1.800v9.800" fill="none" stroke="#fff" stroke-width="2"/><circle cx="11.300" cy="21.500" r="2.400" fill="#fff"/><circle cx="19.300" cy="19.500" r="2.400" fill="#fff"/>'],
    'k-video': [32, '<rect x="3" y="6" width="26" height="20" rx="3" fill="#7a4bc4"/><path d="M13.500 11.500v9l7.500-4.500z" fill="#fff"/>'],
    'k-cop': [32, '<path d="M9.500 10l3-4 3.800 1.500 3.700-2 2.500 4.500z" fill="#fff" stroke="#a9b8c7" stroke-width=".800" stroke-linejoin="round"/><path d="M6.500 11h19l-2 15.500A2.800 2.800 0 0 1 20.700 29h-9.400a2.800 2.800 0 0 1-2.800-2.500z" fill="#2ec4b6"/><path d="M5.500 9.500h21v2.800h-21z" fill="#17887d"/><path d="M12.500 16l.7 9M16 16v9M19.500 16l-.7 9" stroke="#d6f7f3" stroke-width="1.500" stroke-linecap="round"/>'],
    'k-disk': [48, '<path d="M8 17l5-9h22l5 9z" fill="#d7dee6"/><rect x="4" y="16.500" width="40" height="17" rx="3" fill="#8d9aa8"/><rect x="4" y="16.500" width="40" height="4" rx="2" fill="#b4bfca"/><rect x="9" y="25.500" width="19" height="3" rx="1.500" fill="#5d6a78"/><circle cx="37.500" cy="27" r="2.200" fill="#7ee08a"/>'],
    kucult: [12, '<path d="M1.5 6h9" stroke="currentColor" stroke-width="1"/>'],
    buyut: [12, '<rect x="1.5" y="1.5" width="9" height="9" rx="1.3" fill="none" stroke="currentColor" stroke-width="1"/>'],
    eskiboy: [12, '<rect x="1.5" y="3.3" width="7.2" height="7.2" rx="1.2" fill="none" stroke="currentColor" stroke-width="1"/><path d="M3.8 3.2V2.7A1.2 1.2 0 0 1 5 1.5h4.3a1.2 1.2 0 0 1 1.2 1.2V7a1.2 1.2 0 0 1-1.2 1.2h-.5" fill="none" stroke="currentColor" stroke-width="1"/>'],
    carpi: [12, '<path d="M1.8 1.8l8.4 8.4M10.2 1.8l-8.4 8.4" stroke="currentColor" stroke-width="1" stroke-linecap="round"/>'],
  };

  const kap = document.createElementNS(NS, 'svg');
  kap.setAttribute('width', '0'); kap.setAttribute('height', '0'); kap.setAttribute('aria-hidden', 'true');
  kap.style.position = 'absolute';
  kap.innerHTML = Object.keys(CIZIM).map((ad) => '<symbol id="ik-' + ad + '" viewBox="0 0 ' + CIZIM[ad][0] + ' ' + CIZIM[ad][0] + '">' + CIZIM[ad][1] + '</symbol>').join('');
  document.body.insertBefore(kap, document.body.firstChild);

  O.Ikon = {
    var: (ad) => !!CIZIM[ad],
    yap(ad, sinif) {
      const s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use');
      if (sinif) s.setAttribute('class', sinif);
      s.setAttribute('aria-hidden', 'true');
      u.setAttribute('href', '#ik-' + ad);
      s.appendChild(u);
      return s;
    },
  };
})();
