/* =====================================================================
   Masaüstü Kaosu – GELİŞTİRİCİ MODU
   Adresin sonuna ?gelistirici=1 eklenince şifre sorulur. Şifre doğruysa gizli
   panel açılır: puan ekle, bölüm atla, Son Sınav'ı aç, Sınırsız Kutu'yu ver...
   ÖNEMLİ:
   • Şifrenin kendisi hiçbir yerde yazılı değildir. ayarlar.js'te sadece
     "onek + şifre" metninin SHA-256 özeti durur (gelistirici.sifreOzeti).
   • Bu şifre meraklıları uzak tutar ama gerçek bir kasa DEĞİLDİR: kod herkese açık.
   • Geliştirici modunun kaydı normal kayıttan AYRIDIR (normal kayda dokunulmaz).
   • Geliştirici modunda çevrimiçi sayaca hiçbir şey gönderilmez
     (O.Gelistirici.aktif true iken sayaç kodu çalışmaz; Aşama 11'de kullanılacak).
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const GA = A.gelistirici;
  const MT = O.METIN.gelistirici;
  const Y = O.Y;
  const $ = (id) => document.getElementById(id);

  const GEL = O.Gelistirici = { aktif: false, yanlis: 0, kilitli: false, bekleT: 0 };

  /* ---------- SHA-256 ---------- */
  // Küçük, bağımsız SHA-256 (file:// açılışında crypto.subtle olmayabilir; o zaman bu kullanılır)
  function sha256Saf(metin) {
    const bayt = new TextEncoder().encode(metin);
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const uz = bayt.length;
    const toplam = ((uz + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(toplam);
    m.set(bayt); m[uz] = 0x80;
    const dv = new DataView(m.buffer);
    dv.setUint32(toplam - 8, Math.floor((uz * 8) / 4294967296)); dv.setUint32(toplam - 4, (uz * 8) >>> 0);
    const w = new Uint32Array(64);
    const sag = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < toplam; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = sag(w[i - 15], 7) ^ sag(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = sag(w[i - 2], 17) ^ sag(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = sag(e, 6) ^ sag(e, 11) ^ sag(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        const S0 = sag(a, 2) ^ sag(a, 13) ^ sag(a, 22);
        const mj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + mj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return H.map((x) => x.toString(16).padStart(8, '0')).join('');
  }
  /* Önce crypto.subtle, yoksa ya da hata verirse saf JS. Söz (Promise) döndürür. */
  GEL.ozet = function (metin) {
    try {
      if (window.crypto && window.crypto.subtle && window.isSecureContext !== false) {
        return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(metin))
          .then((b) => Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join(''))
          .catch(() => sha256Saf(metin));
      }
    } catch (e) { /* aşağıdaki yedek çalışır */ }
    return Promise.resolve(sha256Saf(metin));
  };
  GEL.sha256Saf = sha256Saf;
  GEL.sifreOzeti = (sifre) => GEL.ozet(GA.onek + sifre);

  /* ---------- Oturum belleği (sadece bu sekme) ---------- */
  const oturum = {
    oku(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    yaz(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* */ } },
  };
  const ANAHTAR_TAMAM = 'masaustuKaosu.gelistiriciTamam', ANAHTAR_KILIT = 'masaustuKaosu.gelistiriciKilit';

  /* ---------- Şifre penceresi ---------- */
  function durumYaz(id, metin, tur) { const d = $(id); d.textContent = metin || ''; d.className = 'kayit-durum' + (tur ? ' ' + tur : ''); }

  GEL.sifreAc = function () {
    const U = O.Arayuz;
    $('gelSifreBaslik').textContent = MT.sifreBaslik;
    $('gelSifreAciklama').textContent = MT.sifreAciklama;
    $('gelSifre').placeholder = MT.sifreYer;
    $('gelSifreGir').textContent = MT.giris;
    $('gelSifreKapat').textContent = MT.kapat;
    $('gelSifre').value = '';
    durumYaz('gelSifreDurum', GEL.kilitli ? MT.kilit : '');
    $('gelSifreGir').disabled = GEL.kilitli || GEL.bekleT > 0;
    GEL._sifreOnceki = U.acikEkran && U.acikEkran !== 'gelsifre' ? U.acikEkran : null;   // Kapat'ta geri dönmek için
    U.ekranGoster('gelsifre');
    setTimeout(() => $('gelSifre').focus(), 60);
  };

  /* Şifre penceresini kapat: altta açık olan ekran (menü; ilk açılışta karşılama) geri gelir */
  GEL.sifreKapat = function () {
    const U = O.Arayuz;
    U.ekranGizle('gelsifre', { sessiz: true });
    const once = GEL._sifreOnceki || (O.Cekirdek && O.Cekirdek.durum === 'menu' ? 'menu' : null);
    GEL._sifreOnceki = null;
    if (U.acikEkran || !once) return;
    if (once === 'karsilama' && O.KullaniciEkrani) O.KullaniciEkrani.karsilamaAc();
    else U.ekranGoster(once, { sessiz: true, odaksiz: once === 'menu' });
  };

  GEL.denemeYap = function () {
    if (GEL.kilitli || GEL.bekleT > 0) return;
    const girilen = $('gelSifre').value;
    $('gelSifreGir').disabled = true;
    GEL.sifreOzeti(girilen).then((oz) => {
      $('gelSifre').value = '';
      if (oz === GA.sifreOzeti) {
        oturum.yaz(ANAHTAR_TAMAM, '1');
        O.Arayuz.ekranGizle('gelsifre', { sessiz: true });
        GEL.etkinlestir(true);
        return;
      }
      GEL.yanlis++;
      if (O.Ses) O.Ses.yetmez();
      if (GEL.yanlis >= GA.enCokYanlis) {
        GEL.kilitli = true; oturum.yaz(ANAHTAR_KILIT, '1');
        durumYaz('gelSifreDurum', MT.kilit, 'kotu');
        return;
      }
      GEL.bekleT = GEL.yanlis * GA.beklemeArtis;
      const bekle = () => {
        if (GEL.kilitli) return;
        if (GEL.bekleT > 0) {
          durumYaz('gelSifreDurum', MT.yanlis.replace('{sn}', GEL.bekleT), 'kotu');
          GEL.bekleT--;
          setTimeout(bekle, 1000);
        } else { durumYaz('gelSifreDurum', ''); $('gelSifreGir').disabled = false; $('gelSifre').focus(); }
      };
      bekle();
    });
  };

  /* ---------- Ayrı kayıt ---------- */
  function ayriKayitaGec() {
    const K = O.Kayit;
    if (K._normalAnahtar) return;
    K._normalAnahtar = K.ANAHTAR;
    K.ANAHTAR = GA.kayitAnahtari;
    const ham = Y.Depo.oku(K.ANAHTAR);
    const v = ham ? K.coz(ham) : null;
    // ilk açılışta normal kaydın bir kopyasıyla başla (normal kayda dokunmadan)
    K.veri = v || JSON.parse(JSON.stringify(K.veri));
    K.hemenKaydet();
    if (O.Cekirdek.menuYaz) O.Cekirdek.menuYaz();
  }

  /* ---------- Panel ---------- */
  GEL.etkinlestir = function (panelAc) {
    GEL.aktif = true;
    document.body.classList.add('gelistirici-modu');
    ayriKayitaGec();
    const r = $('gelRozet');
    r.hidden = false; r.textContent = 'DEV';
    r.onclick = GEL.panelAc;
    if (panelAc) GEL.panelAc();
  };

  const KAOS = () => O.Kayit.veri.kaos;
  function bildir(m) { durumYaz('gelPanelDurum', m || MT.yapildi, 'iyi'); }
  function yenile() { if (O.Cekirdek.menuYaz) O.Cekirdek.menuYaz(); if (O.Magaza && O.Magaza.acik) O.Magaza.ac(O.Magaza.donus); }

  function tusEkle(kap, metin, f, sinif) {
    const b = document.createElement('button');
    b.className = 'tus ' + (sinif || ''); b.textContent = metin;
    b.addEventListener('click', () => { f(); O.Kayit.hemenKaydet(); });
    return b;
  }
  function satir(kap, ...parcalar) {
    const s = document.createElement('div'); s.className = 'gel-satir';
    parcalar.forEach((p) => s.appendChild(p));
    kap.appendChild(s);
  }
  function girdi(deger) { const i = document.createElement('input'); i.type = 'number'; i.value = deger; i.min = 0; return i; }

  GEL.panelKur = function () {
    const kap = $('gelPanelIcerik');
    kap.textContent = '';
    // puan ekle
    let g = girdi(10000);
    satir(kap, tusEkle(kap, MT.puanEkle, () => { const k = KAOS(); const n = Math.max(0, Math.floor(Number(g.value) || 0)); k.gelisimPuani += n; k.toplamGelisim += n; bildir(); yenile(); }), g);
    // bölüm atla / bölüme git
    satir(kap, tusEkle(kap, MT.bolumAtla, () => { const k = KAOS(); k.bolum++; k.enYuksekBolum = Math.max(k.enYuksekBolum, k.bolum); bildir(); yenile(); }));
    g = girdi(10);
    satir(kap, tusEkle(kap, MT.bolumGit, () => { const k = KAOS(); k.bolum = Math.max(1, Math.floor(Number(g.value) || 1)); k.enYuksekBolum = Math.max(k.enYuksekBolum, k.bolum); bildir(); yenile(); }), g);
    // Son Sınav / Sınırsız
    satir(kap, tusEkle(kap, MT.sinavAc, () => { const k = KAOS(); k.yukseltmeler.kutu = O.Gelisim.enYuksek('kutu'); k.sinavGecildi = false; bildir(); yenile(); }));
    satir(kap, tusEkle(kap, MT.sinavGec, () => { const k = KAOS(); k.yukseltmeler.kutu = O.Gelisim.enYuksek('kutu'); k.sinavGecildi = true; bildir(); yenile(); }));
    satir(kap, tusEkle(kap, MT.sinirsizGit, () => { const k = KAOS(); k.yukseltmeler.kutu = O.Gelisim.enYuksek('kutu'); k.sinavGecildi = true; k.sinirsiz = true; bildir(); yenile(); }));
    // sonraki aşamalar
    satir(kap, tusEkle(kap, MT.dogusGit, () => { const k = O.Kayit.veri.kaos; k.sinirsiz = true; k.sinavGecildi = true; O.Cekirdek.menuYaz(); O.Arayuz.ekranGizle('gelpanel', { sessiz: true }); O.Magaza.ac('menu'); }));
    // Yeniden Doğuş: yıldız ve doğuş sayısı ver (Kalıcı Mağaza'yı denemek için)
    g = girdi(20);
    satir(kap, tusEkle(kap, MT.yildizEkle, () => { const d = KAOS().dogus; const n = Math.max(0, Math.floor(Number(g.value) || 0)); d.yildiz += n; d.toplamYildiz += n; bildir(); yenile(); }), g);
    g = girdi(3);
    satir(kap, tusEkle(kap, MT.dogusSayisi, () => { KAOS().dogus.sayi = Math.max(0, Math.floor(Number(g.value) || 0)); bildir(); yenile(); }), g);
    // Başarım: seçileni ver ya da hepsini ver
    const bs = document.createElement('select');
    (O.BASARIMLAR || []).forEach((b) => { const o = document.createElement('option'); o.value = b.id; o.textContent = b.ad + ' (' + b.nadirlik + ')'; bs.appendChild(o); });
    satir(kap, tusEkle(kap, MT.basarimTetikle, () => { O.Basarim.ver(bs.value); bildir(); }), bs);
    satir(kap, tusEkle(kap, MT.basarimHepsi, () => { (O.BASARIMLAR || []).forEach((b) => O.Basarim.ver(b.id)); bildir(); }));
    // mini oyun
    const sec = document.createElement('select');
    Object.keys(O.MiniOyun.oyunlar).forEach((id) => { const o = document.createElement('option'); o.value = id; o.textContent = O.METIN.mini.oyunlar[id] ? O.METIN.mini.oyunlar[id].baslik : id; sec.appendChild(o); });
    satir(kap, tusEkle(kap, MT.miniAc, () => { GEL.panelKapat(); O.MiniOyun.baslat(sec.value, { bitince: () => {} }); }), sec);
    // bölüm dertleri (yalnızca Kaos Modu oynanırken)
    const dsec = document.createElement('select');
    O.AYARLAR.kaos.dert.sira.forEach((ad) => { const o = document.createElement('option'); o.value = ad; o.textContent = O.METIN.dert[ad].baslik; dsec.appendChild(o); });
    satir(kap, tusEkle(kap, O.METIN.dert.baslat, () => { GEL.panelKapat(); if (O.Kaos.aktif) { O.Cekirdek.devam(); O.Dertler.basla(dsec.value); } }), dsec);
    // kayıt
    satir(kap, tusEkle(kap, MT.kayitTemizle, () => { O.Kayit.sifirla(); bildir(); yenile(); }, 'tus-tehlike'));
  };

  GEL.panelAc = function () {
    const U = O.Arayuz;
    $('gelPanelBaslik').textContent = MT.panelBaslik;
    $('gelPanelUyari').textContent = MT.uyari;
    $('gelPanelKapat').textContent = MT.kapat;
    $('gelPanelCik').textContent = MT.cik;
    durumYaz('gelPanelDurum', '');
    GEL.panelKur();
    GEL._onceki = U.acikEkran && U.acikEkran !== 'gelpanel' ? U.acikEkran : null;
    if (O.Cekirdek && O.Cekirdek.durum === 'oyun' && O.Cekirdek.duraklat && !GEL._onceki) O.Cekirdek.duraklat();   // panel açıkken oyun arkada akmasın
    U.ekranGoster('gelpanel');
  };
  GEL.panelKapat = function () {
    const U = O.Arayuz;
    U.ekranGizle('gelpanel', { sessiz: true });
    if (GEL._onceki && GEL._onceki !== 'gelsifre') U.ekranGoster(GEL._onceki, { sessiz: true, odaksiz: GEL._onceki === 'menu' });
  };

  /* ---------- Başlatma ---------- */
  GEL.bagla = function () {
    $('gelSifreGir').addEventListener('click', GEL.denemeYap);
    $('gelSifre').addEventListener('keydown', (e) => { if (e.key === 'Enter') GEL.denemeYap(); if (e.key !== 'Escape') e.stopPropagation(); });
    $('gelSifreKapat').addEventListener('click', GEL.sifreKapat);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && O.Arayuz.acikEkran === 'gelsifre') { e.preventDefault(); GEL.sifreKapat(); } });
    $('gelPanelKapat').addEventListener('click', GEL.panelKapat);
    $('gelPanelCik').addEventListener('click', () => { try { oturum.yaz(ANAHTAR_TAMAM, ''); } catch (e) { /* */ } location.href = location.pathname; });
    GEL.kilitli = oturum.oku(ANAHTAR_KILIT) === '1';
    let istek = false;
    try { istek = new URLSearchParams(location.search).get('gelistirici') === '1'; } catch (e) { /* */ }
    if (!istek) return;
    if (oturum.oku(ANAHTAR_TAMAM) === '1') GEL.etkinlestir(false); // bu oturumda şifre bir kez girildi
    else setTimeout(GEL.sifreAc, 400);
  };
})();
