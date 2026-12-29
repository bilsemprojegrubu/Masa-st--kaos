/* =====================================================================
   Masaüstü Kaosu – MASAÜSTÜ
   Yüzen simgeler, kenardan sekme, birbirine çarpma, seçim kutusu,
   çöpe uçuş (hazırlık hareketi, eğri yol, dönme, iz, zincirleme akış),
   kombo sayımı.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR;
  const Y = O.Y;
  const SG = O.Simgeler;

  const M = O.Masaustu = {
    simgeler: [],
    ucanlar: [],
    _ucanHavuz: [],
    W: 800, H: 600,         // oyun alanı (görev çubuğu hariç)
    olcek: 1,
    hedefHiz: 20,           // yüzme hızı (piksel/sn)
    carpismaAcik: true,
    carpismaIzinli: true,   // oyuncu ayarı: simgeler birbirine çarpsın mı
    carpismaR: 0,
    zaman: 0,
    kutu: { aktif: false, x0: 0, y0: 0, x1: 0, y1: 0, t: 0, solma: 0, sayi: 0, sx0: 0, sy0: 0, sx1: 0, sy1: 0, parT: 0 },
    basili: null,
    girisKilit: false,
    bekleyen: null,         // tek tıkta çöpe gitmeden bekleyen simge { s, t, kalan }
    fare: { x: -1000, y: -1000, icerde: false },
    uzerindeki: null,
    zincirNo: 0,
    zincirler: [],
    gosterge: null,         // çöpün üstündeki "x37" sayacı
    idSayac: 0,
    komboCarpan: 1,         // Serbest Mod'da kutlamalar biraz daha abartılı
    komboKademeleri: null,  // null: ayarlar.js'deki kombo kademeleri; Kaos kendi kademelerini verir
    ucusCarpani: 1,         // Seçim hızı yükseltmesi: uçuş süresi çarpanı (< 1 = daha hızlı)
    secimYavas: 1,          // Seçim hızı yükseltmesi: kutu çizerken kutunun yakınındaki simgelerin hız çarpanı
    kutuSinir: 0,           // seçim kutusunun en büyük kenarı (piksel); 0 = sınırsız (Serbest)
    sakinKademe: 0,         // kombo kademesi bundan küçükse sarsıntı ve donma yok (Çöp Fırtınası: sık atışta ekran sürekli titremesin)
    zamanOlcek: 1,          // simgelerin zaman akışı (Yavaşlat gücü: < 1). Uçuşlar etkilenmez.
    bombaBekler: false,     // Çöp Fırtınası: bomba komşuları seçmez, atılınca patlar
    tekTikHemen: false,     // Çöp Fırtınası: tek tık beklemeden atar (çift tıkla dosya açma kapalı)
    kacisAcik: false,       // kaçan çöpler imleçten kaçsın mı (Kaos)
    _izGecici: [],
  };

  /* ---------- Yardımcılar ---------- */
  function adSec() {
    // binlerce ayrı ad: karışık torbadan, aynı ad ikinci kez gelmez (js/dosya.js)
    return O.Dosya.adSec();
  }

  function spriteAl(s) {
    if (!s.sp || s.spSurum !== SG.surum) { s.sp = SG.al(s.tip, s.ad, s.tur); s.spSurum = SG.surum; }
    return s.sp;
  }

  function sinirlar() {
    const { ik, cw, sy } = SG.olculer();
    const yari = Math.max(ik * 0.5, cw * 0.5 - 4 * SG.olcek);   // yazı (etiket) de ekran kenarında kesilmesin
    const etiket = sy * A.simge.etiketSatir + 6 * SG.olcek;
    return { minX: yari + 2, maxX: M.W - yari - 2, minY: yari + 4, maxY: M.H - yari - etiket };
  }
  M.sinirlar = sinirlar;

  /* Önemli dosya adı: masaüstünde zaten olmayan birini seç (aynı dosyadan iki tane görünmesin) */
  function onemliAdSec() {
    const tum = O.METIN.onemliDosyalar.concat(O.Dogus && O.Kayit.veri && O.Dogus.icerikAcik('gunluk') ? ['günlük.txt'] : []); // 3. doğuştan sonra günlük.txt de gelir
    const mevcut = new Set(M.simgeler.filter((x) => x.tur === 'onemli').map((x) => x.ad));
    const bos = tum.filter((a) => !mevcut.has(a));
    return Y.sec(bos.length ? bos : tum);
  }
  M.yeniSimge = function (o) {
    o = o || {};
    const tur = o.tur || 'cop';
    const ad = o.ad || (tur === 'onemli' ? onemliAdSec() : tur === 'virus' ? Y.sec(O.METIN.virusAdlari) : tur === 'bomba' ? 'bomba klasör' : tur === 'miknatis' ? 'mıknatıs' : tur === 'simsek' ? 'şimşek' : adSec());
    const aci = Math.random() * Math.PI * 2;
    const hizCarpan = Y.rast(0.7, 1.3);
    const s = {
      id: ++M.idSayac, ad, tip: o.tip || (tur === 'virus' ? 'virus' : tur === 'bomba' || tur === 'miknatis' || tur === 'simsek' ? 'klasor' : SG.tipBul(ad)),
      x: o.x || 0, y: o.y || 0,
      vx: Math.cos(aci) * M.hedefHiz * hizCarpan, vy: Math.sin(aci) * M.hedefHiz * hizCarpan,
      hizCarpan,
      sp: null, spSurum: -1,
      ol: { d: 1, h: 0 }, ezX: { d: 0, h: 0 }, ezY: { d: 0, h: 0 },
      faz: Math.random() * Math.PI * 2,
      secili: false,
      gelis: 1, gelisGecikme: 0,
      icerde: true,
      yol: null,
      dizili: null,         // ızgarada duruyorsa { sira | sut, sat, uyan }; yüzüyorsa null
      tur,                  // 'cop' | 'onemli' | 'virus' | 'kacan' | 'bolunen'
      kaciyor: false, kacisT: 0,   // kaçan çöp: şu an kaçıyor mu
      bolunT: 0,                   // bölünen çöp: bölünmeye kalan süre (Kaos ayarlar)
      titreme: 0,                  // 0–1: titreme (bölünmek üzere, virüs vb.)
      sonTik: -10,                 // virüs: son tıklama zamanı (çift tık için)
    };
    return s;
  };

  /* Masaüstünü temizle */
  M.temizle = function () {
    M.simgeler.length = 0;
    M.bekleyen = null;
    for (const f of M.ucanlar) M._ucanHavuz.push(f);
    M.ucanlar.length = 0;
    M.zincirler.length = 0;
    M.gosterge = M.kazanc = null;
    M.kutu.aktif = false; M.kutu.solma = 0;
    M.basili = null;
    M.uzerindeki = null;
    M.ucusCarpani = 1; M.secimYavas = 1; // yükseltmeler Kaos başlarken yeniden verilir
  };

  /* n simgeyi rastgele yerlere "pıt pıt" belirterek yerleştir */
  M.doldur = function (n, o) {
    o = o || {};
    const sn = sinirlar();
    const cop = O.Cop && O.Cop.kutular[0];
    const yayilma = A.simge.gelisYayilma * Math.min(1, 0.35 + n / 160);
    for (let i = 0; i < n; i++) {
      const tur = o.turSec ? o.turSec(i) : undefined;
      const s = M.yeniSimge({ tur, ad: o.adSec ? o.adSec(tur) : undefined });
      if (o.hazirla) o.hazirla(s);
      let deneme = 0;
      do {
        s.x = Y.rast(sn.minX, sn.maxX);
        s.y = Y.rast(sn.minY, sn.maxY);
        deneme++;
      } while (cop && deneme < 6 && Math.abs(s.x - cop.x) < cop.w * 1.3 && Math.abs(s.y - (cop.y - cop.h / 2)) < cop.h * 1.2);
      if (o.giris !== false) {
        s.gelis = 0;
        s.gelisGecikme = (i / Math.max(1, n)) * yayilma + Math.random() * 0.08;
      }
      M.simgeler.push(s);
    }
    if (o.dizili) M.diz(n ? M.simgeler.slice(-n) : [], { uyan: A.dizili.oyunUyan, yanYana: o.yanYana });
  };

  /* ---------- Dizili masaüstü (ızgara) ----------
     Bildik masaüstü gibi: sütun sütun, sol üstten aşağı. n verilirse hepsi sığsın diye aralık daralır. */
  function izgaraOlcu(n) {
    const D = A.dizili, o = SG.olcek, { ik, cw, ch, ust } = SG.olculer();
    const kx = D.kenar * o, ky = D.kenar * o;
    const gen = M.W - kx * 2, yuk = M.H - ky * 2;
    let gx = cw + D.aralikX * o, gy = ch + D.aralikY * o;
    let sut = Math.max(1, Math.floor(gen / gx)), sat = Math.max(1, Math.floor(yuk / gy));
    if (n > sut * sat) {                       // çok kalabalık: aralıkları eşit oranda daralt, hizayı bozma
      const k = Math.sqrt(gen * yuk / (n * gx * gy));
      sut = Math.max(1, Math.ceil(gen / (gx * k))); sat = Math.max(1, Math.ceil(n / sut));
      gx = (gen - cw) / Math.max(1, sut - 1); gy = (yuk - ch) / Math.max(1, sat - 1);
    }
    return { gx, gy, sut, sat, x0: kx + cw / 2, y0: ky + ust + ik / 2 };
  }
  M.izgara = izgaraOlcu;                       // sagtik.js boş göz ararken aynı ölçüyü kullanır
  function hucreyeKoy(s, g) {
    const h = s.dizili, sut = h.sira !== undefined ? Math.floor(h.sira / g.sat) : Math.min(h.sut, g.sut - 1), sat = h.sira !== undefined ? h.sira % g.sat : Math.min(h.sat, g.sat - 1);
    s.x = g.x0 + sut * g.gx; s.y = g.y0 + sat * g.gy;
  }

  /* Simgeleri ızgaraya koy ve ne zaman kopacaklarını belirle.
     o.sirali: sol üstten sıra sıra (menü); yoksa rastgele gözlere (oyun başı).  o.uyan: [en az, en çok] saniye */
  M.diz = function (liste, o) {
    const g = izgaraOlcu(liste.length), cop = O.Cop && O.Cop.kutular;
    let gozler = null;
    if (!o.sirali) {
      gozler = [];
      for (let i = 0; i < g.sut; i++) for (let j = 0; j < g.sat; j++) {
        const x = g.x0 + i * g.gx, y = g.y0 + j * g.gy;
        if (!(cop || []).some((b) => Math.abs(x - b.x) < b.w * 1.1 && Math.abs(y - (b.y - b.h / 2)) < b.h * 1.05)) gozler.push([i, j]);
      }
      for (let i = gozler.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const a = gozler[i]; gozler[i] = gozler[j]; gozler[j] = a; }
      if (o.yanYana) gozler = gozler.slice(0, liste.length).sort((a, b) => a[0] - b[0] || a[1] - b[1]);   // arka arkaya gelenler komşu göze
    }
    liste.forEach((s, k) => {
      if (gozler && !gozler[k]) return;        // göz kalmadıysa rastgele yerinde yüzerek başlar
      s.dizili = o.sirali ? { sira: k } : { sut: gozler[k][0], sat: gozler[k][1] };
      s.dizili.uyan = o.uyan ? Y.rast(o.uyan[0], o.uyan[1]) : Infinity;   // belirme gecikmesinden sonra saymaya başlar
      hucreyeKoy(s, g);
    });
  };

  /* Dizili simge yerinden kopar: hoplar, (kx, ky) verilirse oradan uzağa fırlar, sonra yüzmeye başlar.
     Zaten yüzen simge de aynı şekilde ürküp uzaklaşır. */
  M.kopar = function (s, kx, ky) {
    s.dizili = null; s.titreme = 0;
    const h = M.hedefHiz * s.hizCarpan * A.dizili.kopmaHizi;
    const a = kx === undefined ? Math.random() * Math.PI * 2 : Math.atan2(s.y - ky, s.x - kx) + Y.rast(-0.5, 0.5);
    s.vx = Math.cos(a) * h; s.vy = Math.sin(a) * h;
    s.ol.h += 5; s.ezY.h -= 2;
  };

  /* Sonsuz mod: yeni simge kenarlardan süzülerek ya da yukarıdan yağarak gelir.
     Her yeni simge masaüstünde rastgele bir hedefe gider (bir yere yığılmasınlar). */
  M.kenardanEkle = function (stil, o) {
    o = o || {};
    const sn = sinirlar();
    const s = M.yeniSimge({ tur: o.tur, ad: o.ad });
    const { ik } = SG.olculer();
    const hx = o.hx !== undefined ? Y.sinirla(o.hx, sn.minX, sn.maxX) : Y.rast(sn.minX, sn.maxX);
    const hy = o.hy !== undefined ? Y.sinirla(o.hy, sn.minY, sn.maxY) : Y.rast(sn.minY, sn.maxY);
    let x0, y0;
    if (stil === 'yagmur') {
      x0 = hx + Y.rast(-40, 40); y0 = -ik * 1.2 - Y.rast(0, 60);
    } else {
      const kenar = Y.rastTam(0, 2); // 0 sol, 1 sağ, 2 üst (alt kısımda görev çubuğu var)
      if (kenar === 0) { x0 = -ik; y0 = hy + Y.rast(-80, 80); }
      else if (kenar === 1) { x0 = M.W + ik; y0 = hy + Y.rast(-80, 80); }
      else { x0 = hx + Y.rast(-80, 80); y0 = -ik; }
    }
    s.x = x0; s.y = y0;
    s.icerde = false;
    s.yol = { x0, y0, x1: hx, y1: hy, t: 0, sure: (o.sure || Y.rast(1.0, 1.7)) * (stil === 'yagmur' ? 0.85 : 1), stil };
    // yolun sonunda, geldiği yönde yüzmeye devam etsin
    const d = Math.hypot(hx - x0, hy - y0) || 1;
    const h = M.hedefHiz * s.hizCarpan;
    s.vx = ((hx - x0) / d) * h; s.vy = ((hy - y0) / d) * h;
    M.simgeler.push(s);
    return s;
  };

  /* Pencere boyutu değişti */
  M.boyutla = function (W, H, olcek) {
    const oranX = M.W > 0 ? W / M.W : 1, oranY = M.H > 0 ? H / M.H : 1;   // telefon yan çevrilince simgeler kenara yığılmasın, ekrana aynı oranda yayılsın
    M.W = W; M.H = H; M.olcek = olcek;
    const sn = sinirlar();
    const g = M.simgeler.some((s) => s.dizili) ? izgaraOlcu(M.simgeler.length) : null;
    for (const s of M.simgeler) {
      if (s.dizili) { hucreyeKoy(s, g); continue; }
      if (!s.icerde) continue;
      s.x = Y.sinirla(s.x * oranX, sn.minX, Math.max(sn.minX, sn.maxX));
      s.y = Y.sinirla(s.y * oranY, sn.minY, Math.max(sn.minY, sn.maxY));
    }
  };

  /* Hız ayarı değişince simgeleri yeni hıza yumuşakça getir */
  M.hizAyarla = function (hiz) { M.hedefHiz = hiz; };

  /* ---------- Çarpışma ızgarası ---------- */
  const izgara = { bas: new Int32Array(1), sira: new Int32Array(1), no: new Int32Array(1) };

  function carpismalar(r) {
    const liste = M.simgeler;
    const n = liste.length;
    const cs = r * 2;
    const gx = Math.ceil(M.W / cs) + 1, gy = Math.ceil(M.H / cs) + 1;
    const hucre = gx * gy;
    if (izgara.bas.length < hucre + 1) izgara.bas = new Int32Array(hucre + 1);
    if (izgara.sira.length < n) { izgara.sira = new Int32Array(n * 2); izgara.no = new Int32Array(n * 2); }
    const bas = izgara.bas, sira = izgara.sira, no = izgara.no;
    bas.fill(0, 0, hucre + 1);
    for (let i = 0; i < n; i++) {
      const s = liste[i];
      if (!s.icerde || s.dizili || s.sabit || s.gelisGecikme > 0) { no[i] = -1; continue; }
      const cx = Y.sinirla((s.x / cs) | 0, 0, gx - 1), cy = Y.sinirla((s.y / cs) | 0, 0, gy - 1);
      const c = cy * gx + cx;
      no[i] = c; bas[c + 1]++;
    }
    for (let c = 0; c < hucre; c++) bas[c + 1] += bas[c];
    const yaz = izgara._yaz && izgara._yaz.length >= hucre ? izgara._yaz : (izgara._yaz = new Int32Array(hucre * 2));
    for (let c = 0; c < hucre; c++) yaz[c] = bas[c];
    for (let i = 0; i < n; i++) if (no[i] >= 0) sira[yaz[no[i]]++] = i;

    const d2Max = cs * cs;
    let carpismaSayisi = 0, sesX = 0;
    for (let i = 0; i < n; i++) {
      const c = no[i];
      if (c < 0) continue;
      const a = liste[i];
      const cx = c % gx, cy = (c / gx) | 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = cy + dy; if (yy < 0 || yy >= gy) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const xx = cx + dx; if (xx < 0 || xx >= gx) continue;
          const hc = yy * gx + xx;
          for (let k = bas[hc]; k < bas[hc + 1]; k++) {
            const j = sira[k];
            if (j <= i) continue;
            const b = liste[j];
            let ddx = b.x - a.x, ddy = b.y - a.y;
            const d2 = ddx * ddx + ddy * ddy;
            if (d2 >= d2Max || d2 < 0.0001) continue;
            const d = Math.sqrt(d2);
            const nx = ddx / d, ny = ddy / d;
            const ort = (cs - d) * 0.5;
            a.x -= nx * ort; a.y -= ny * ort;
            b.x += nx * ort; b.y += ny * ort;
            const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rv < 0) {
              a.vx += nx * rv; a.vy += ny * rv;
              b.vx -= nx * rv; b.vy -= ny * rv;
              const darbe = Math.min(0.12, -rv * 0.004);
              a.ezX.h += nx * nx * darbe * 30; a.ezY.h += ny * ny * darbe * 30;
              b.ezX.h += nx * nx * darbe * 30; b.ezY.h += ny * ny * darbe * 30;
              carpismaSayisi++; sesX = a.x;
            }
          }
        }
      }
    }
    if (carpismaSayisi > 0 && n < 120 && O.Ses) O.Ses.carpisma(O.Efekt.pan(sesX) * 0.6);
  }

  /* ---------- Güncelleme (sabit adım) ---------- */
  M.guncelle = function (dtGercek) {
    if (M.bekleyen) {
      const b = M.bekleyen, s = b.s, cop = O.Cop.kutular[0];
      // beklerken ölü durmasın: simge çöpün ters yönüne çekilip sapan gibi gerilir
      if (cop && !s.dizili && !s.yol) {
        const a = O.Cop.agiz(cop), m = Math.hypot(a.x - s.x, a.y - s.y) || 1, g = A.ucus.hazirlikMesafe * M.olcek * dtGercek / A.dosya.tekTikBekle;
        s.x -= (a.x - s.x) / m * g; s.y -= (a.y - s.y) / m * g;
      }
      b.kalan -= dtGercek;
      if (b.kalan <= 0) M.bekleyenAt();
    }
    const dt = dtGercek * M.zamanOlcek; // simgeler (Yavaşlat gücünde ağır çekim); uçuşlar normal hızda
    M.zaman += dt;
    const sn = sinirlar();
    const F = A.fizik;
    const liste = M.simgeler;
    let duvarSes = 0, duvarX = 0, gelisSes = 0, gelisX = 0;
    // kaçan çöplerin kaçtığı nokta: kutu çizilirken kutunun köşesi, değilse imleç
    const kacisVar = M.kacisAcik && (M.kutu.aktif || M.fare.icerde);
    const kx = M.kutu.aktif ? M.kutu.x1 : M.fare.x, ky = M.kutu.aktif ? M.kutu.y1 : M.fare.y;
    const yavasKutu = M.kutu.aktif && M.secimYavas < 1;
    const ykm = 70 * M.olcek; // yakınlık payı
    const yx0 = Math.min(M.kutu.x0, M.kutu.x1) - ykm, yx1 = Math.max(M.kutu.x0, M.kutu.x1) + ykm;
    const yy0 = Math.min(M.kutu.y0, M.kutu.y1) - ykm, yy1 = Math.max(M.kutu.y0, M.kutu.y1) + ykm;
    for (let i = 0; i < liste.length; i++) {
      const s = liste[i];
      if (s.tur === 'kacan' && s.icerde && !s.yol && s.gelisGecikme <= 0) kacis(s, dt, kacisVar, kx, ky);
      if (s.gelisGecikme > 0) {
        s.gelisGecikme -= dt;
        if (s.gelisGecikme <= 0) { gelisSes++; gelisX = s.x; }
        continue;
      }
      if (s.gelis < 1) s.gelis = Math.min(1, s.gelis + dt / A.simge.gelisSure);
      if (s.dizili) {
        // ızgarada kıpırdamadan durur; sırası gelince (ya da ürkünce) titrer ve kopar
        const d = s.dizili;
        d.uyan -= dt;
        if (s.kaciyor && d.uyan > 0) d.uyan = 0;
        if (d.uyan < A.dizili.titreme) s.titreme = Y.sinirla(1 - d.uyan / A.dizili.titreme, 0, 1) * 0.8;
        if (d.uyan <= 0 && !s.secili) M.kopar(s);
        Y.yay(s.ol, s.secili ? A.simge.secimBuyume : 1, F.yaySertlik, F.yaySonum, dt);
        if (s.ezX.d !== 0 || s.ezX.h !== 0) Y.yay(s.ezX, 0, F.ezilmeSertlik, F.ezilmeSonum, dt);
        if (s.ezY.d !== 0 || s.ezY.h !== 0) Y.yay(s.ezY, 0, F.ezilmeSertlik, F.ezilmeSonum, dt);
        continue;
      }
      if (s.yol) {
        // sonsuz mod gelişi: hedefe süzülme / yağma
        const y = s.yol;
        y.t += dt;
        const k = Math.min(1, y.t / y.sure);
        if (y.stil === 'topla') {
          // bölüm sonu süpürmesi: hızlanarak kutunun ağzına girer, küçülür (kaos.js varınca siler)
          const h = k * k;
          s.x = Y.lerp(y.x0, y.x1, h); s.y = Y.lerp(y.y0, y.y1, h) - Math.sin(Math.PI * h) * 46 * M.olcek;
          s.ol.d = Y.lerp(y.o0, A.ucus.sonOlcek, Math.pow(h, 1.5)); s.ol.h = 0;
          continue;
        }
        const e = y.stil === 'yagmur' ? Y.e.disSicra(k) : Y.e.disKub(k);
        const ex = y.stil === 'yagmur' ? Y.e.disKub(k) : e;
        s.x = Y.lerp(y.x0, y.x1, ex);
        s.y = Y.lerp(y.y0, y.y1, e);
        if (k >= 1) {
          s.yol = null; s.icerde = true;
          if (y.stil === 'yagmur') { s.ezY.h += 3; }
        }
        Y.yay(s.ol, s.secili ? A.simge.secimBuyume : 1, F.yaySertlik, F.yaySonum, dt);
        if (s.ezY.d !== 0 || s.ezY.h !== 0) Y.yay(s.ezY, 0, F.ezilmeSertlik, F.ezilmeSonum, dt);
        continue;
      }

      // sabit: olduğu yerde durur, çarpışmaz (kopyala-yapıştır yığını, kardeşin tuttuğu dosya…)
      if (s.sabit) {
        Y.yay(s.ol, s.secili ? A.simge.secimBuyume : 1, F.yaySertlik, F.yaySonum, dt);
        if (s.ezY.d !== 0 || s.ezY.h !== 0) Y.yay(s.ezY, 0, F.ezilmeSertlik, F.ezilmeSonum, dt);
        continue;
      }

      // normal yüzme hızına yumuşakça dön
      const v = Math.hypot(s.vx, s.vy);
      const hedef = M.hedefHiz * s.hizCarpan;
      if (s.icerde) {
        if (v > 0.001) {
          const k = 1 + (hedef / v - 1) * Math.min(1, F.hizToparlanma * dt);
          s.vx *= k; s.vy *= k;
        } else {
          const a = Math.random() * Math.PI * 2; s.vx = Math.cos(a) * hedef; s.vy = Math.sin(a) * hedef;
        }
      }
      // Seçim hızı yükseltmesi: kutu çizilirken kutunun içindeki ve yakınındaki simgeler yavaşlar
      let kd = 1;
      if (yavasKutu && s.x > yx0 && s.x < yx1 && s.y > yy0 && s.y < yy1) kd = M.secimYavas;
      s.x += s.vx * dt * kd; s.y += s.vy * dt * kd;

      if (s.icerde) {
        if (s.x < sn.minX) { s.x = sn.minX; s.vx = Math.abs(s.vx); s.ezX.h += F.duvarEzilme * Math.min(1, v / 40) * 18; duvarSes++; duvarX = s.x; }
        else if (s.x > sn.maxX) { s.x = sn.maxX; s.vx = -Math.abs(s.vx); s.ezX.h += F.duvarEzilme * Math.min(1, v / 40) * 18; duvarSes++; duvarX = s.x; }
        if (s.y < sn.minY) { s.y = sn.minY; s.vy = Math.abs(s.vy); s.ezY.h += F.duvarEzilme * Math.min(1, v / 40) * 18; duvarSes++; duvarX = s.x; }
        else if (s.y > sn.maxY) { s.y = sn.maxY; s.vy = -Math.abs(s.vy); s.ezY.h += F.duvarEzilme * Math.min(1, v / 40) * 18; duvarSes++; duvarX = s.x; }
      } else if (s.x >= sn.minX && s.x <= sn.maxX && s.y >= sn.minY && s.y <= sn.maxY) {
        s.icerde = true;
      }

      // yaylar: seçilince büyüme, çarpınca ezilme
      Y.yay(s.ol, s.secili ? A.simge.secimBuyume : 1, F.yaySertlik, F.yaySonum, dt);
      if (s.ezX.d !== 0 || s.ezX.h !== 0) { Y.yay(s.ezX, 0, F.ezilmeSertlik, F.ezilmeSonum, dt); if (Math.abs(s.ezX.d) < 0.0005 && Math.abs(s.ezX.h) < 0.005) { s.ezX.d = 0; s.ezX.h = 0; } }
      if (s.ezY.d !== 0 || s.ezY.h !== 0) { Y.yay(s.ezY, 0, F.ezilmeSertlik, F.ezilmeSonum, dt); if (Math.abs(s.ezY.d) < 0.0005 && Math.abs(s.ezY.h) < 0.005) { s.ezY.d = 0; s.ezY.h = 0; } }
    }

    // çok simge varken çarpışma kapanır (akıcılık için)
    const { ik } = SG.olculer();
    // simge çoğaldıkça çarpışma çemberi küçülür; çok kalabalıkta çarpışma kapanır
    const alan = Math.max(1, M.W * M.H);
    let r = ik * F.carpismaYaricap;
    const n = liste.length;
    if (n > 0 && n * 4 * r * r > F.carpismaDolulukSiniri * alan) r = Math.sqrt(F.carpismaDolulukSiniri * alan / n) / 2;
    M.carpismaR = r;
    M.carpismaAcik = M.carpismaIzinli && n > 1 && n <= F.carpismaMaksSimge && r >= ik * F.carpismaMinYaricap;
    if (M.carpismaAcik) carpismalar(r);

    if (O.Ses) {
      if (duvarSes > 0 && liste.length < 150) O.Ses.duvar(O.Efekt.pan(duvarX) * 0.6);
      if (gelisSes > 0) O.Ses.gelis(O.Efekt.pan(gelisX) * 0.6);
    }

    ucanlariGuncelle(dtGercek);
    if (M.gosterge) {
      Y.yay(M.gosterge.ol, 1, 600, 16, dtGercek);
      M.gosterge.t += dtGercek;
      if (M.gosterge.bitti) { M.gosterge.solma += dtGercek; if (M.gosterge.solma > 0.5) M.gosterge = null; }
    }
    if (M.kazanc) {
      Y.yay(M.kazanc.ol, 1, 600, 16, dtGercek);
      M.kazanc.t += dtGercek;
      if (M.kazanc.t > KAZANC_SURE) M.kazanc = null;
    }
  };

  /* Kaçan çöp: imleç (ya da çizilen kutunun köşesi) yaklaşınca komik bir telaşla kaçar.
     Kutuya yakalanınca (seçilince) çırpınır ama kaçamaz. */
  function kacis(s, dt, kacisVar, kx, ky) {
    const KA = A.kaos;
    if (s.secili) {
      s.vx *= Math.max(0, 1 - 7 * dt); s.vy *= Math.max(0, 1 - 7 * dt);
      s.kaciyor = false;
      return;
    }
    const R = KA.kacanMenzil * M.olcek;
    const dx = s.x - kx, dy = s.y - ky;
    const d = Math.hypot(dx, dy);
    if (kacisVar && d < R && d > 0.001) {
      const k = 1 - d / R;
      s.vx += (dx / d) * KA.kacanIvme * (0.35 + k) * dt;
      s.vy += (dy / d) * KA.kacanIvme * (0.35 + k) * dt;
      const v = Math.hypot(s.vx, s.vy), en = KA.kacanEnHiz * M.olcek;
      if (v > en) { s.vx *= en / v; s.vy *= en / v; }
      if (!s.kaciyor) {
        s.kaciyor = true;
        s.ol.h += 3; s.ezY.h -= 2;
        if (M.modOlay) M.modOlay('kacisBasladi', s);
      }
      s.kacisT = 0.5;
    } else if (s.kacisT > 0) {
      s.kacisT -= dt;
      if (s.kacisT <= 0) s.kaciyor = false;
    }
  }

  /* ---------- Seçim kutusu ---------- */
  M.uzerindeBul = function (x, y, haric) {
    const { ik } = SG.olculer();
    const etiket = A.simge.etiketSatirYuk * SG.olcek * A.simge.etiketSatir;
    for (let i = M.simgeler.length - 1; i >= 0; i--) {
      const s = M.simgeler[i];
      if (s.gelisGecikme > 0 || s === haric) continue;
      const sp = spriteAl(s);
      const yari = sp.cw * 0.4;
      if (x >= s.x - yari && x <= s.x + yari && y >= s.y - ik / 2 - 3 && y <= s.y + ik / 2 + etiket * 0.75) return s;
    }
    return null;
  };

  /* Tek tıkta bekleyen simgeyi çöpe gönder (ikinci tık gelmedi ya da başka bir şey yapıldı) */
  M.bekleyenAt = function () {
    const b = M.bekleyen;
    M.bekleyen = null;
    if (b && M.simgeler.indexOf(b.s) >= 0) {
      b.s.secili = true; M.kopus([b.s]);
      // süre dolana kadar beklediyse hazırlığını yapmış sayılır: hemen uçar
      M.firlat([b.s], true, performance.now() / 1000 - b.t >= A.ucus.hazirlikSure);
    }
  };

  M.basla = function (x, y) {
    if (M.girisKilit) return;
    const s = M.uzerindeBul(x, y);
    if (M.bekleyen && (!s || s !== M.bekleyen.s)) M.bekleyenAt();
    else if (M.bekleyen) M.bekleyen.kalan = Math.max(M.bekleyen.kalan, A.dosya.ikinciTikEk);   // ikinci tık başladı: bırakmasını bekle
    if (s) {
      M.basili = { s, x, y };
      s.secili = true; s.ol.h += 5;
      if (O.Ses) O.Ses.secim(0, O.Efekt.pan(x));
      return;
    }
    M.kutuBaslat(x, y);
  };

  M.kutuBaslat = function (x, y) {
    const k = M.kutu;
    k.aktif = true; k.x0 = x; k.y0 = y; k.x1 = x; k.y1 = y; k.t = 0; k.solma = 0; k.sayi = 0; k.parT = 0;
    k.sinirX = false; k.sinirY = false; k.sinirTik = false;
    if (O.Ses) O.Ses.kutuBasla();
    if (M.modOlay) M.modOlay('kutuBasladi');
  };

  M.surukle = function (x, y) {
    M.fare.x = x; M.fare.y = y;
    if (M.basili) {
      const esik = !M.dokunma ? A.secim.tiklamaEsigi : M.basili.s.tur === 'virus' ? A.secim.dokunmaEsigiVirus : A.secim.dokunmaEsigi;
      if (Math.hypot(x - M.basili.x, y - M.basili.y) > esik) {
        M.basili.s.secili = false;
        const bx = M.basili.x, by = M.basili.y;
        M.basili = null;
        M.kutuBaslat(bx, by);
      } else return;
    }
    if (M.kutu.aktif) {
      const k = M.kutu;
      // Kaos Modu: kutu sınırı. Sınırdan büyük çizilmeye çalışılırsa kutu o yönde büyümeyi bırakır ve
      // dayandığı kenar parlar. Bu bir hata değil: ceza gibi duran kırmızı ve ses yok.
      if (M.kutuSinir > 0) {
        const L = M.kutuSinir;
        const cx = Y.sinirla(x, k.x0 - L, k.x0 + L), cy = Y.sinirla(y, k.y0 - L, k.y0 + L);
        const sx = cx !== x, sy = cy !== y;
        if ((sx || sy) && !k.sinirTik) { k.sinirTik = true; if (M.dokunma) O.Efekt.tikTitre(); }
        if (sx && !k.sinirX) k.sinirXt = k.t;
        if (sy && !k.sinirY) k.sinirYt = k.t;
        k.sinirX = sx; k.sinirY = sy;
        x = cx; y = cy;
      }
      const once = Math.hypot(x - k.x1, y - k.y1);
      k.x1 = x; k.y1 = y;
      // imleçte parıltı
      if (once > 1.5 && !O.Efekt.azaltilmis()) {
        k.parT += 1;
        if (k.parT % 2 === 0) O.Efekt.ekle(O.Efekt.TIP.YILDIZ, x + Y.rast(-3, 3), y + Y.rast(-3, 3), Y.rast(-25, 25), Y.rast(-40, 5), Y.rast(0.3, 0.55), Y.rast(2.5, 4.5), '#dff6ff', 30, 2);
      }
    }
  };

  M.birak = function () {
    if (M.basili) {
      const s = M.basili.s;
      M.basili = null;
      if (M.simgeler.indexOf(s) < 0) return;
      if (s.tur === 'virus') {
        // virüs tek tıkla çöpe gitmez: çift tıklanınca patlar
        s.secili = false;
        const simdi = performance.now() / 1000;
        if (simdi - s.sonTik <= A.kaos.ciftTikSure) {
          s.sonTik = -10;
          if (M.modOlay) M.modOlay('virusPatlat', s);
        } else {
          s.sonTik = simdi;
          s.ol.h += 3; s.ezX.h += 0.6;
          if (M.modOlay) M.modOlay('virusTik', s);
        }
        return;
      }
      // Çift tıkla dosya aç: açıksa tek tık çöpe gitmeden önce çok kısa bekler
      const D = A.dosya, kayitli = O.Kayit.veri && O.Kayit.veri.ayarlar;
      const acilabilir = !M.tekTikHemen && (s.tur === 'cop' || s.tur === 'onemli' || s.tur === 'kacan' || s.tur === 'bolunen') && kayitli && kayitli.ciftTikAc !== false;
      if (acilabilir) {
        const simdi = performance.now() / 1000;
        if (M.bekleyen && M.bekleyen.s === s && simdi - M.bekleyen.t <= D.cifTikSure) {
          M.bekleyen = null;
          s.secili = false; s.ol.h += 3; s.ezX.h += 0.6;
          if (O.DosyaPenceresi) O.DosyaPenceresi.ac(s.ad, s.tip, s._oge);
          return;
        }
        M.bekleyenAt();            // başka simge bekliyorsa onu hemen gönder
        s.secili = true;
        M.bekleyen = { s, t: simdi, kalan: D.tekTikBekle };
        s.ol.h += 4;
        O.Efekt.halka(s.x, s.y, { r0: 14 * M.olcek, r1: 44 * M.olcek, sure: 0.24, renk: 'rgba(255,255,255,0.8)', kalinlik: 2.5 });
        return;
      }
      s.secili = true; M.kopus([s]); M.firlat([s], true);
      return;
    }
    if (!M.kutu.aktif) return;
    const k = M.kutu;
    k.aktif = false;
    k.solma = k.solmaSure = 0.18; k.vurus = 0; k.iska = false;
    const secili = [];
    for (const s of M.simgeler) if (s.secili) secili.push(s);
    if (secili.length) { k.vurus = Math.min(1, 0.35 + secili.length * 0.09); M.kopus(secili); M.firlat(secili, true); }
    else {
      // ıska: kutu "yok" der gibi başını sallar, içinden biraz toz çıkar
      if (Math.abs(k.x1 - k.x0) + Math.abs(k.y1 - k.y0) > 24) {
        k.iska = true; k.solma = k.solmaSure = A.secim.iskaSure;
        O.Efekt.patlat((k.x0 + k.x1) / 2, (k.y0 + k.y1) / 2, 6, { tip: O.Efekt.TIP.TOZ, hizMin: 15, hizMax: 55, omurMin: 0.25, omurMax: 0.5, boyutMin: 3, boyutMax: 6, renkler: ['#dfe9f5', '#b9cadd'], yercekim: -20 });
      }
      if (O.Ses) O.Ses.bosKutu(); if (M.modOlay) M.modOlay('bosKutu'); }
  };

  /* Seçimi her karede güncelle (simgeler kutunun içine süzülebilir) */
  M.secimGuncelle = function () {
    const k = M.kutu;
    if (!k.aktif) return;
    const x0 = Math.min(k.x0, k.x1), x1 = Math.max(k.x0, k.x1);
    const y0 = Math.min(k.y0, k.y1), y1 = Math.max(k.y0, k.y1);
    const buyuk = (x1 - x0) >= A.secim.minKutu || (y1 - y0) >= A.secim.minKutu;
    const { ik } = SG.olculer();
    const yari = ik * 0.5;
    let sayi = 0, yeniSecilen = 0, onemliVar = false, tikYeri = null, onemliYeri = null;
    const liste = M.simgeler;
    const ic = M._icFlag || (M._icFlag = []);
    ic.length = liste.length;
    let bombaVar = false;
    for (let i = 0; i < liste.length; i++) {
      const s = liste[i];
      ic[i] = s.gelisGecikme <= 0 && buyuk && s.x + yari >= x0 && s.x - yari <= x1 && s.y + yari >= y0 && s.y - yari <= y1;
      if (ic[i] && s.tur === 'bomba') bombaVar = true;
    }
    // Bomba Klasör: seçilince çevresindekileri de toplar (yanındaki önemli dosyayı da sürükler)
    if (bombaVar && !M.bombaBekler) {   // Fırtına'da bomba seçerken değil, atılınca patlar
      const R = A.dogus.bombaYaricap * M.olcek;
      for (let i = 0; i < liste.length; i++) {
        if (!(ic[i] && liste[i].tur === 'bomba')) continue;
        for (let j = 0; j < liste.length; j++) {
          if (!ic[j] && liste[j].gelisGecikme <= 0 && !liste[j].yol && Math.hypot(liste[j].x - liste[i].x, liste[j].y - liste[i].y) <= R) ic[j] = true;
        }
      }
    }
    for (let i = 0; i < liste.length; i++) {
      const s = liste[i];
      if (s.gelisGecikme > 0) continue;
      const icinde = ic[i];
      if (icinde) {
        sayi++;
        if (s.tur === 'onemli') onemliVar = true;
        if (!s.secili) {
          s.secili = true; s.ol.h += 4.5;
          yeniSecilen++;
          if (!tikYeri) tikYeri = [sayi, s.x];
          if (s.tur === 'onemli') onemliYeri = s;
          if (yeniSecilen <= 6 && !O.Efekt.azaltilmis()) O.Efekt.ekle(O.Efekt.TIP.YILDIZ, s.x + Y.rast(-yari * 0.8, yari * 0.8), s.y - yari * 0.8, 0, -30, 0.4, 4, '#ffffff', 0, 2);
        }
      } else if (s.secili) {
        s.secili = false; s.ol.h -= 2;
        if (O.Ses) O.Ses.secimBirak(O.Efekt.pan(s.x));
      }
    }
    // önemli dosya kutuya girdiyse tık yerine pes bir "dikkat" sesi
    if (O.Ses && tikYeri && !(onemliYeri && O.Ses.onemliGirdi(O.Efekt.pan(onemliYeri.x)))) O.Ses.secim(tikYeri[0], O.Efekt.pan(tikYeri[1]));
    if (sayi > k.sayi && k.sayi >= 0) { k.sayiPop = 1; if (M.dokunma) O.Efekt.tikTitre(); }
    k.sayi = sayi;
    k.onemliIcinde = onemliVar;
  };

  /* ---------- Çöpe uçuş ---------- */
  function ucanAl() {
    const f = M._ucanHavuz.pop() || { iz: new Float32Array(A.ucus.izUzunluk * 2) };
    return f;
  }

  /* Bırakma anının vuruşu: tok ses, çok kısa donma, simgelerin yerinde toz, çevredekileri sallayan rüzgâr.
     Yalnızca oyuncunun kendi atışında çağrılır (robot, patlama ve güçler kendi efektini yapar). */
  M.kopus = function (liste) {
    const n = liste.length, E = O.Efekt;
    if (!n) return;
    let x = 0, y = 0;
    for (const s of liste) { x += s.x; y += s.y; }
    x /= n; y /= n;
    if (O.Ses) O.Ses.kopus(n, E.pan(x));
    const D = A.secim.kopusDonma, ms = D[Math.min(n, D.length - 1)];
    if (ms && komboKademe(n) >= M.sakinKademe - 1) E.don(ms);
    if (M.dokunma) E.titre(Math.round(Y.lerp(A.secim.titresimAt[0], A.secim.titresimAt[1], Math.min(1, (n - 1) / 9))));
    for (let i = 0; i < Math.min(n, 14); i++) {
      const s = liste[Math.floor(i * n / Math.min(n, 14))];
      E.patlat(s.x, s.y, 3, { tip: E.TIP.TOZ, hizMin: 25, hizMax: 90, omurMin: 0.2, omurMax: 0.42, boyutMin: 2.5, boyutMax: 5, renkler: ['#ffffff', '#cfe6ff'], yercekim: 0 });
    }
    M.ruzgar(x, y, (A.secim.ruzgarYaricap + Math.min(120, n * 8)) * M.olcek, 1, liste);
  };

  /* Rüzgâr: yakındaki simgeler itilip sallanır, sonra kendi hızına döner */
  M.ruzgar = function (x, y, R, guc, haric) {
    if (M.simgeler.length > 500) return;
    const giden = new Set(haric || []);
    for (const s of M.simgeler) {
      if (giden.has(s) || s.yol || s.gelisGecikme > 0) continue;
      const dx = s.x - x, dy = s.y - y, d = Math.hypot(dx, dy);
      if (d >= R || d < 0.01) continue;
      const g = 1 - d / R;
      s.ezX.h += (dx / d) * g * 2.2; s.ezY.h -= g * 1.4;
      if (s.dizili || s.tur === 'onemli') continue;
      s.vx += dx / d * A.secim.ruzgarGuc * g * guc; s.vy += dy / d * A.secim.ruzgarGuc * g * guc;
    }
  };

  /* el: oyuncunun kendi atışı mı (varış titreşimi için), hazir: hazırlık hareketi atlansın mı */
  M.firlat = function (liste, el, hazir) {
    if (!liste.length) return;
    const U = A.ucus;
    const zincir = { el: !!el, titre: O.Efekt.titreSay, no: ++M.zincirNo, toplam: liste.length, inen: 0, inenCop: 0, tipler: {}, geri: 0, x: 0, y: 0 };
    let ox = 0, oy = 0;
    for (const s of liste) { ox += s.x; oy += s.y; }
    zincir.x = ox / liste.length; zincir.y = oy / liste.length;
    // masaüstünden çıkar
    const secSet = new Set(liste);
    let w = 0;
    for (let i = 0; i < M.simgeler.length; i++) { const s = M.simgeler[i]; if (!secSet.has(s)) M.simgeler[w++] = s; }
    M.simgeler.length = w;
    // her simgeye hedef çöp kutusu seç, yakından uzağa sırala
    const hedefler = liste.map((s) => {
      const cop = O.Cop.hedefSec(s.x, s.y);
      const a = O.Cop.agiz(cop);
      return { s, cop, d: Math.hypot(a.x - s.x, a.y - s.y) };
    });
    hedefler.sort((a, b) => a.d - b.d);
    const aralik = Math.min(U.zincirAralikMaks, U.zincirToplamMaks / liste.length);
    hedefler.forEach((h, i) => {
      const f = ucanAl();
      const s = h.s;
      const a = O.Cop.agiz(h.cop);
      f.s = s; f.cop = h.cop; f.zincir = zincir;
      f.t = 0; f.gecikme = i * aralik;
      f.x0 = s.x; f.y0 = s.y; f.x = s.x; f.y = s.y;
      const dx = a.x - s.x, dy = a.y - s.y, d = Math.max(1, h.d);
      f.dx = dx / d; f.dy = dy / d;
      const geri = hazir ? 0 : U.hazirlikMesafe;
      f.px = s.x - f.dx * geri; f.py = s.y - f.dy * geri;
      f.o0 = hazir ? s.ol.d : 1.2;   // uçuşa başlarkenki boyu
      if (hazir) f.t = U.hazirlikSure;
      // yay: tepesi yolun ortasında, sonu dik iniş. Kontrol noktası hep ağzın üstünde kalır.
      const yuk = d * U.yayYukseklik * Y.rast(0.7, 1.15);
      const orta = (f.py + a.y) / 2;
      f.cx = (f.px + a.x) / 2 + Y.rast(-0.06, 0.06) * d;
      f.cy = Math.min((orta + Math.min(f.py, a.y) - yuk) / 2, a.y - A.simge.ikon * M.olcek);
      f.sure = Y.sinirla(U.sureMin + d * U.sureMesafe, U.sureMin, U.sureMaks) * Y.rast(0.92, 1.08) * (M.ucusCarpani || 1);
      f.donus = Y.isaret() * Y.rast(U.donusMin, U.donusMaks) * Math.PI * 2;
      f.olcek = s.ol.d; f.aci = 0; f.uzama = 1; f.yon = 0;
      f.izN = 0; f.izI = 0; f.v = 0; f.etiket = 1;
      f.faz = 0; // 0 bekliyor, 1 hazırlık, 2 uçuyor
      M.ucanlar.push(f);
    });
    O.Cop.gelenVar(true);
    if (O.Ses) O.Ses.firlat(liste.length, O.Efekt.pan(zincir.x));
    M.zincirler.push(zincir);
    M.gosterge = { zincir, ol: { d: 0.5, h: 0 }, t: 0, bitti: false, solma: 0 };
    if (M.modOlay) M.modOlay('kutuBirakildi', liste.length, zincir, liste);
  };

  function ucanlariGuncelle(dt) {
    const U = A.ucus;
    const L = U.izUzunluk;
    for (let i = M.ucanlar.length - 1; i >= 0; i--) {
      const f = M.ucanlar[i];
      f.t += dt;
      if (f.t < f.gecikme) { f.faz = 0; continue; }
      const u = f.t - f.gecikme;
      if (u < U.hazirlikSure) {
        // hazırlık: kısa bir an geri çekil, hafif şiş
        f.faz = 1;
        const k = Y.e.disKare(u / U.hazirlikSure);
        f.x = Y.lerp(f.x0, f.px, k); f.y = Y.lerp(f.y0, f.py, k);
        f.olcek = Y.lerp(f.s.ol.d, 1.2, k);
        continue;
      }
      f.faz = 2;
      const a = O.Cop.agiz(f.cop);
      const v = Math.min(1, (u - U.hazirlikSure) / f.sure);
      f.v = v;
      if (v >= 1 && u >= U.hazirlikSure + f.sure + U.agizdaBekle) {
        M.ucanlar[i] = M.ucanlar[M.ucanlar.length - 1];
        M.ucanlar.pop();
        indi(f);
        M._ucanHavuz.push(f);
        continue;
      }
      const e = v * (1 - U.hizlanma + U.hizlanma * v);
      const ie = 1 - e;
      const nx = ie * ie * f.px + 2 * ie * e * f.cx + e * e * a.x;
      const ny = ie * ie * f.py + 2 * ie * e * f.cy + e * e * a.y;
      // kara delik görünümü: simge spiral çizerek çekilir (varışta sapma sıfırlanır)
      let ox = 0, oy = 0;
      if (O.Cop.skin() === 'karadelik' && !O.Efekt.azaltilmis()) {
        const r = 52 * M.olcek * Math.sin(Math.PI * Math.min(1, v * 1.02)) * (1 - v * 0.5);
        const th = v * Math.PI * 5 + (f.donus || 0);
        ox = Math.cos(th) * r; oy = Math.sin(th) * r * 0.75;
      }
      const hx = nx + ox - f.x, hy = ny + oy - f.y;
      f.x = nx + ox; f.y = ny + oy;
      if (v < 1 && hx * hx + hy * hy > 0.01) f.yon = Math.atan2(hy, hx);
      f.aci = f.donus * Math.sin(Math.PI * e);   // salınıp yine dikleşir
      f.olcek = Y.lerp(f.o0, U.sonOlcek, Math.pow(e, 1.5));
      // çöpe girerken uzayıp incelme
      const son = Y.sinirla((v - 0.62) / 0.38, 0, 1);
      f.uzama = 1 + 0.55 * Y.e.icKare(son);
      f.etiket = Math.max(0, 1 - v * 4);
      // iz
      f.iz[f.izI * 2] = f.x; f.iz[f.izI * 2 + 1] = f.y;
      f.izI = (f.izI + 1) % L; if (f.izN < L) f.izN++;
    }
    if (M.ucanlar.length === 0) O.Cop.gelenVar(M.simgeler.some((s) => s.yol && s.yol.stil === 'topla') && 'topla');   // bölüm sonu süpürmesinde kapak açık kalsın
  }

  /* Simge çöp kutusuna vardı */
  function indi(f) {
    const z = f.zincir;
    const cop = f.cop;
    const a = O.Cop.agiz(cop);
    const kabul = O.Cop.al(cop, f.s);
    if (!kabul) {
      // çöp dolu ya da bozuk: simge sekip masaüstüne geri düşer
      z.geri++;
      const s = f.s;
      s.secili = false; s.x = a.x; s.y = a.y - 10; s.icerde = false;
      s.vx = Y.rast(-160, 160) - (cop.x > M.W / 2 ? 120 : -120); s.vy = Y.rast(-320, -220);
      s.ol.d = 0.6; s.ol.h = 6;
      M.simgeler.push(s);
      if (O.Ses) O.Ses.geriSekme(O.Efekt.pan(a.x));
      if (M.modOlay) M.modOlay('geriSekti', s, cop);
    } else {
      z.inen++;
      if (f.s.tur !== 'onemli' && f.s.tur !== 'virus') { z.inenCop++; z.tipler[f.s.tip] = (z.tipler[f.s.tip] || 0) + 1; }
      const kademe = komboKademe(z.inenCop);
      if (kademe > (z.kademeGor === undefined ? -1 : z.kademeGor)) { z.kademeGor = kademe; M.kademeAtla(kademe, a); }
      const pan = O.Efekt.pan(a.x);
      if (O.Ses) O.Ses.copGiris(z.no, pan);
      // parçacık: kombo büyüdükçe daha çok ve daha renkli
      const E = O.Efekt;
      E.patlat(a.x, a.y, 3 + Math.min(4, kademe + 1), { tip: E.TIP.TOZ, hizMin: 30, hizMax: 110, yayilma: Math.PI, aci: -Math.PI / 2, omurMin: 0.25, omurMax: 0.5, boyutMin: 2, boyutMax: 4, renkler: ['#ffffff', '#e6ecff'], yercekim: 120 });
      if (kademe >= 0) E.patlat(a.x, a.y - 4, 2 + kademe * 2, { tip: E.TIP.KIVILCIM, hizMin: 80, hizMax: 220 + kademe * 60, yayilma: Math.PI * 0.9, aci: -Math.PI / 2, omurMin: 0.3, omurMax: 0.6, boyutMin: 1.8, boyutMax: 3.2, renkler: kademe >= 2 ? E.palet : ['#ffffff', '#bff4ff', '#ffe9a8'] });
      if (M.gosterge && M.gosterge.zincir === z) M.gosterge.ol.h += 3.5;
      if (M.modOlay) M.modOlay('simgeIndi', f.s, z, cop);
    }
    if (z.inen + z.geri >= z.toplam) zincirBitti(z);
  }

  function komboKademe(n) {
    const k = M.komboKademeleri || A.kombo.kademeler;
    let r = -1;
    for (let i = 0; i < k.length; i++) if (n >= k[i]) r = i;
    return r;
  }
  M.komboKademe = komboKademe;

  /* Zincir sürerken yeni kombo kademesine çıkılınca anında küçük ödül: halka ve "ding-ding".
     Yazı yok: sözü zincir bitince tek kombo yazısı söyler. */
  M.kademeAtla = function (kademe, a) {
    if (kademe < 1) return;   // ilk kademede sadece merdiven sesi yeter
    const E = O.Efekt;
    E.halka(a.x, a.y, { r1: 60 + kademe * 22, sure: 0.35, renk: A.tema.kombo[kademe], kalinlik: 3 });
    const ms = (A.kombo.ortaDonmaMs || [])[kademe];
    if (ms && kademe >= M.sakinKademe) E.don(ms);
    if (O.Ses && O.Ses.kademeAtla) O.Ses.kademeAtla(kademe, E.pan(a.x));
  };

  function komboYeri(z) {
    const cop = O.Cop.kutular[0];
    if (!cop) return { x: z.x, y: z.y };
    const a = O.Cop.agiz(cop), o = Math.min(1.25, M.olcek);
    // yatay tutulan telefonda çöpün üstü bildirimlere değer: yazı çöpün soluna, ekranın ortasına
    if (M.H < 420) return { x: a.x - 230, y: M.H * 0.56 };
    return { x: a.x, y: a.y - cop.h * 0.62 - (62 + Math.max(0, komboKademe(z.inenCop)) * 14) * o };
  }

  /* Atılanların en az dörtte üçü aynı türdense o tür (kombo sözü ona göre seçilir) */
  function agirTip(z) {
    for (const t in z.tipler) if (z.tipler[t] >= z.inenCop * 0.75) return t;
    return null;
  }

  function zincirBitti(z) {
    const i = M.zincirler.indexOf(z);
    if (i >= 0) M.zincirler.splice(i, 1);
    if (M.gosterge && M.gosterge.zincir === z) M.gosterge.bitti = true;
    // kombo yazısı çöpün üstünde, sayacın hemen yukarısında çıkar: göz zaten orada
    const yer = komboYeri(z);
    const kademe = M.komboKutla(z.inenCop, yer.x, yer.y, agirTip(z));
    if (kademe < 0 && z.inenCop >= 3 && O.Ses && O.Ses.zincirSonu) O.Ses.zincirSonu(O.Efekt.pan(yer.x));
    if (M.modOlay) M.modOlay('zincirBitti', z, kademe);
    // hepsi çöpte: çok çöp attıysan elinde bir "tok" vuruş (bu arada başka titreşim olduysa ona karışma)
    if (z.el && M.dokunma && O.Efekt.titreSay === z.titre) {
      let ms = 0;
      for (const [n, k] of A.secim.titresimInis) if (z.inenCop >= n) ms = k;
      if (ms) O.Efekt.titre(ms);
    }
  }

  /* Kombo kutlaması: büyük yazı, parçacık, halka, sarsıntı, kısa donma, fanfar.
     Kombo büyüdükçe her şey büyür. (Efekt galerisi de bunu kullanır.) */
  M.komboKutla = function (n, x, y, tip) {
    const kademe = komboKademe(n);
    if (kademe < 0) return kademe;
    const E = O.Efekt;
    const K = A.kombo;
    const cop = O.Cop.kutular[0];
    const a = cop ? O.Cop.agiz(cop) : { x: M.W - 60, y: M.H - 80 };
    const soz = Y.torba((kademe >= 1 && O.METIN.komboTurSozleri[tip]) || O.METIN.komboSozleri[kademe]);
    const boyut = (30 + kademe * 11) * Math.min(1.25, M.olcek) * (M.komboCarpan > 1 ? 1.08 : 1);
    const komboYazi = 'x' + Y.sayi(n) + ' ' + O.METIN.komboEtiket;
    // yazının yarı genişliği kadar içeride dur: büyük sayılarda da ekran kenarından taşmasın
    const yari = Math.min(M.W / 2 - 4, Math.max(140, komboYazi.length * boyut * 0.58 / 2 + 10, (soz || '').length * boyut * 0.3 / 2 + 10));
    const tx = Y.sinirla(x, yari, M.W - yari), ty = Y.sinirla(y, 90, M.H - 60);
    E.yazi(komboYazi, tx, ty, {
      boyut, renk: A.tema.kombo[kademe], sure: 1.1 + kademe * 0.25, vy: -36, egim: Y.rast(-0.06, 0.06), alt: soz, yukari: true,
    });
    const adet = Math.round(K.parcacik[kademe] * M.komboCarpan);
    E.patlat(tx, ty, adet, { tip: E.TIP.KIVILCIM, hizMin: 120, hizMax: 380 + kademe * 90, omurMin: 0.5, omurMax: 1.1, boyutMin: 2, boyutMax: 4.5, yercekim: 200 });
    if (kademe >= 1) E.patlat(tx, ty, 8 + kademe * 6, { tip: E.TIP.YILDIZ, hizMin: 60, hizMax: 220, omurMin: 0.6, omurMax: 1.1, boyutMin: 5, boyutMax: 9, renkler: ['#ffffff', A.tema.kombo[kademe]], yercekim: 60 });
    E.halka(tx, ty, { r1: 90 + kademe * 50, sure: 0.5 + kademe * 0.08, renk: A.tema.kombo[kademe], kalinlik: 3 + kademe });
    if (kademe >= 2) E.konfeti(a.x, a.y, Math.round((40 + kademe * 30) * M.komboCarpan), { yayilma: 1.2 });
    if (kademe >= 3) E.halka(tx, ty, { r1: 260, sure: 0.8, renk: '#ffffff', kalinlik: 6 });
    if (kademe >= M.sakinKademe) {
      E.sars(K.sarsinti[kademe] * (M.komboCarpan > 1 ? 1.1 : 1));
      if (K.donmaMs[kademe]) E.don(K.donmaMs[kademe]);
    }
    // çöp kutusu da sevinsin
    if (cop) {
      cop.mutlu = Math.max(cop.mutlu, 0.5 + kademe * 0.35);
      if (kademe >= 1) { cop.zipla.h -= (90 + kademe * 60) * M.olcek; cop.olY.h += 1.5 + kademe; }
    }
    if (O.Ses) O.Ses.kombo(kademe, O.Efekt.pan(tx));
    return kademe;
  };

  /* ---------- Çizim ---------- */
  M.ciz = function (c, dpr, sx, sy) {
    const salinim = O.Efekt.azaltilmis() ? 0 : A.simge.salinimGenlik;
    const vurgu = SG.vurgu;
    const z = M.zaman;
    // fare üzerindeki simge (hafif vurgu)
    const uz = M.uzerindeki;
    for (let i = 0; i < M.simgeler.length; i++) {
      const s = M.simgeler[i];
      if (s.gelisGecikme > 0) continue;
      const sp = spriteAl(s);
      const g = s.gelis < 1 ? Math.max(0, Y.e.disGeri(s.gelis, 2.4)) : 1;
      const sc = s.ol.d * g;
      const sxk = sc * (1 - s.ezX.d + s.ezY.d), syk = sc * (1 + s.ezX.d - s.ezY.d);
      const bob = s.dizili ? 0 : Math.sin(z * 1.3 + s.faz) * salinim;
      const ox = sp.cw / 2, oy = sp.ikY + sp.ik / 2;
      let px = s.x, py = s.y + bob;
      // titreme: bölünmek üzere olan çöp, haylaz virüs, telaşla kaçan çöp
      const tit = s.titreme + (s.tur === 'virus' ? 0.25 : 0) + (s.kaciyor ? 0.35 : 0);
      if (tit > 0 && salinim > 0) {
        px += Math.sin(z * 47 + s.faz * 7) * tit * 2.2 * M.olcek;
        py += Math.cos(z * 39 + s.faz * 5) * tit * 1.4 * M.olcek;
      }
      if (s.gelis >= 1 && Math.abs(sxk - 1) < 0.002 && Math.abs(syk - 1) < 0.002 && !s.secili) {
        // hızlı yol: ölçeksiz, tam piksele hizalı çizim (yavaş bilgisayarlarda çok daha hızlı)
        c.setTransform(1, 0, 0, 1, 0, 0);
        const dx = Math.round((px - ox) * dpr + sx), dy = Math.round((py - oy) * dpr + sy);
        // sprite en çok onbellekDprTavan kat keskin üretilir; ekran daha keskinse (3×) boyutu ekrana göre ölçekle ki yavaş/hızlı yol aynı boyutta çıksın
        const kk = dpr / SG.dpr;
        if (s === uz) { c.globalAlpha = 0.45; c.drawImage(vurgu.c, dx + Math.round(vurgu.ox * dpr), dy, Math.round(vurgu.c.width * kk), Math.round(vurgu.c.height * kk)); c.globalAlpha = 1; }
        if (kk === 1) c.drawImage(sp.c, dx, dy); else c.drawImage(sp.c, dx, dy, Math.round(sp.c.width * kk), Math.round(sp.c.height * kk));
        continue;
      }
      const kS = A.simge.secimBuyume;
      if (s.secili && s.gelis >= 1 && Math.abs(sxk - kS) < 0.004 && Math.abs(syk - kS) < 0.004) {
        // hızlı yol (seçili hâl): hazır büyütülmüş görüntü
        const ss = SG.alSecili(s.tip, s.ad, s.tur, true);
        if (ss) {   // önbellek bütçesi doluysa null gelir: aşağıdaki ölçekli çizim aynı görüntüyü verir
          c.setTransform(1, 0, 0, 1, 0, 0);
          const kk = dpr / SG.dpr;
          c.drawImage(ss.c, Math.round((px - ss.ox) * dpr + sx), Math.round((py - ss.oy) * dpr + sy), Math.round(ss.c.width * kk), Math.round(ss.c.height * kk));
          continue;
        }
      }
      if (s.gelis < 1) c.globalAlpha = Math.min(1, s.gelis * 3);
      c.setTransform(dpr * sxk, 0, 0, dpr * syk, px * dpr + sx, py * dpr + sy);
      if (s.secili) c.drawImage(vurgu.c, -ox + vurgu.ox, -oy, vurgu.cw, vurgu.ch);
      else if (s === uz) { c.globalAlpha = 0.45; c.drawImage(vurgu.c, -ox + vurgu.ox, -oy, vurgu.cw, vurgu.ch); c.globalAlpha = 1; }
      c.drawImage(sp.c, -ox, -oy, sp.cw, sp.ch);
      if (s.gelis < 1) c.globalAlpha = 1;
    }
    c.setTransform(dpr, 0, 0, dpr, sx, sy);
  };

  /* Uçan simgeler: önce izler (toplu çizim), sonra simgeler */
  M.ucanCiz = function (c, dpr, sx, sy) {
    const L = A.ucus.izUzunluk;
    const { ik } = SG.olculer();
    if (!O.Efekt.azaltilmis()) {
      c.lineCap = 'round';
      for (let seg = 1; seg < L; seg++) {
        c.beginPath();
        let var_ = false;
        let izSayi = 0;
        for (const f of M.ucanlar) {
          if (f.faz !== 2 || f.izN <= seg) continue;
          if (++izSayi > 220) break;
          const i1 = (f.izI - seg + L * 2) % L, i0 = (f.izI - seg - 1 + L * 2) % L;
          if (seg + 1 > f.izN) continue;
          c.moveTo(f.iz[i1 * 2], f.iz[i1 * 2 + 1]);
          c.lineTo(f.iz[i0 * 2], f.iz[i0 * 2 + 1]);
          var_ = true;
        }
        if (!var_) continue;
        const k = 1 - seg / L;
        c.strokeStyle = 'rgba(220, 240, 255,' + (0.45 * k) + ')';
        c.lineWidth = ik * 0.28 * k + 1;
        c.stroke();
      }
    }
    for (const f of M.ucanlar) {
      const sp = spriteAl(f.s);
      if (f.faz === 0) {
        // sırasını bekliyor: seçili hâlde, hafif titreyerek
        const tit = Math.sin(M.zaman * 50 + f.s.faz) * 0.8;
        const ss = SG.alSecili(f.s.tip, f.s.ad, f.s.tur, true);
        if (ss) {
          c.setTransform(1, 0, 0, 1, 0, 0);
          const kk = dpr / SG.dpr;
          c.drawImage(ss.c, Math.round((f.x0 + tit - ss.ox) * dpr + sx), Math.round((f.y0 - ss.oy) * dpr + sy), Math.round(ss.c.width * kk), Math.round(ss.c.height * kk));
        } else {   // bütçe dolu: normal görüntüyü büyütülmüş çiz (vurgu + simge)
          const kS = A.simge.secimBuyume, vg = SG.vurgu;
          c.setTransform(dpr * kS, 0, 0, dpr * kS, (f.x0 + tit) * dpr + sx, f.y0 * dpr + sy);
          c.drawImage(vg.c, -sp.cw / 2 + vg.ox, -(sp.ikY + sp.ik / 2), vg.cw, vg.ch);
          c.drawImage(sp.c, -sp.cw / 2, -(sp.ikY + sp.ik / 2), sp.cw, sp.ch);
        }
        continue;
      }
      const o = f.olcek;
      c.setTransform(dpr, 0, 0, dpr, f.x * dpr + sx, f.y * dpr + sy);
      if (f.uzama > 1.01) {
        c.rotate(f.yon);
        c.scale(f.uzama, 1 / f.uzama);
        c.rotate(f.aci - f.yon);
      } else {
        c.rotate(f.aci);
      }
      c.scale(o, o);
      const d = SG.dpr;
      if (f.s.tur === 'onemli') {
        // önemli dosya çöpe uçuyor: kırmızı parlar ("eyvah!")
        const nb = 0.55 + 0.45 * Math.sin(M.zaman * 9);
        const g = c.createRadialGradient(0, 0, sp.ik * 0.2, 0, 0, sp.ik * 0.95);
        g.addColorStop(0, 'rgba(255, 70, 70,' + (0.75 * nb) + ')');
        g.addColorStop(1, 'rgba(255, 40, 40, 0)');
        c.fillStyle = g;
        c.fillRect(-sp.ik, -sp.ik, sp.ik * 2, sp.ik * 2);
      }
      c.drawImage(sp.c, sp.ikX * d, sp.ikY * d, sp.ik * d, sp.ik * d, -sp.ik / 2, -sp.ik / 2, sp.ik, sp.ik);
      if (f.etiket > 0 && f.faz === 1 || f.etiket > 0.02) {
        c.globalAlpha = f.faz === 1 ? 1 : f.etiket;
        const ey = sp.ikY + sp.ik;
        c.drawImage(sp.c, 0, ey * d, sp.cw * d, (sp.ch - ey) * d, -sp.cw / 2, sp.ik / 2, sp.cw, sp.ch - ey);
        c.globalAlpha = 1;
      }
    }
    c.setTransform(dpr, 0, 0, dpr, sx, sy);
  };

  /* Seçim kutusu */
  M.kutuCiz = function (c, dpr, gercekDt) {
    const k = M.kutu;
    if (!k.aktif && k.solma <= 0) return;
    const T = A.tema;
    let x0, y0, x1, y1, alfa = 1;
    if (k.aktif) {
      k.t += gercekDt;
      const a = Y.e.disGeri(Math.min(1, k.t / A.secim.acilisSure), 1.6);
      x0 = k.x0; y0 = k.y0;
      x1 = Y.lerp(k.x0, k.x1, a); y1 = Y.lerp(k.y0, k.y1, a);
      k.sx0 = x0; k.sy0 = y0; k.sx1 = x1; k.sy1 = y1;
    } else {
      k.solma -= gercekDt;
      const t = 1 - Math.max(0, k.solma) / (k.solmaSure || 0.18);
      const salla = k.iska && !O.Efekt.azaltilmis() ? Math.sin(t * Math.PI * 5) * 7 * (1 - t) : 0;
      const cx = (k.sx0 + k.sx1) / 2 + salla, cy = (k.sy0 + k.sy1) / 2;
      const s = 1 - Y.e.icKare(t) * (k.vurus > 0 ? 0.45 : 0.12);   // dolu kutu içine doğru çöker
      x0 = cx + (k.sx0 - cx + salla) * s; x1 = cx + (k.sx1 - cx + salla) * s;
      y0 = cy + (k.sy0 - cy) * s; y1 = cy + (k.sy1 - cy) * s;
      alfa = 1 - t;
    }
    const rx = Math.min(x0, x1), ry = Math.min(y0, y1);
    const rw = Math.abs(x1 - x0), rh = Math.abs(y1 - y0);
    if (k.aktif && M.kutuSinir > 0) sinirCiz(c, k);
    if (rw < 1 && rh < 1) return;
    c.save();
    c.globalAlpha = alfa;
    c.fillStyle = T.secimDolgu;
    c.fillRect(rx, ry, rw, rh);
    if (!k.aktif && k.vurus > 0) { c.fillStyle = 'rgba(255,255,255,' + (0.42 * k.vurus).toFixed(2) + ')'; c.fillRect(rx, ry, rw, rh); }   // bırakma parlaması
    // kutudaki simge sayısı kombo kademesine ulaştıkça kutu renklenir ve parlar:
    // oyuncu bırakmadan "bu büyük kombo olacak" diye hisseder
    const kk = k.aktif ? komboKademe(k.sayi) : -1;
    if (kk >= 0) {
      const nabiz = kk >= 2 && !O.Efekt.azaltilmis() ? 0.5 + 0.5 * Math.sin(M.zaman * 9) : 1;
      c.save();
      c.globalAlpha = alfa * (0.35 + 0.15 * kk) * (0.7 + 0.3 * nabiz);
      c.strokeStyle = A.tema.kombo[kk];
      c.lineWidth = 4 + kk * 3;
      c.strokeRect(rx - 2, ry - 2, rw + 4, rh + 4);
      c.restore();
    }
    const ozelRenk = O.Dogus && O.Kayit.veri ? O.Dogus.kutuRenk(M.zaman) : null;
    c.strokeStyle = kk >= 1 ? A.tema.kombo[kk] : (ozelRenk || T.secimKenar);
    c.lineWidth = 1 + Math.max(0, kk) * 0.75;
    c.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);
    // Yıldız tozu / ateş izi (Doğuş ödülü): kutu köşelerinden minik parçacıklar
    if (ozelRenk && k.aktif && !O.Efekt.azaltilmis() && Math.random() < 0.5) {
      const kind = O.Dogus.secili('kutu');
      const px = Math.random() < 0.5 ? rx + Math.random() * rw : (Math.random() < 0.5 ? rx : rx + rw), py = Math.random() < 0.5 ? ry + Math.random() * rh : (Math.random() < 0.5 ? ry : ry + rh);
      if (kind === 'ates') O.Efekt.ekle(O.Efekt.TIP.KIVILCIM, px, py, Y.rast(-20, 20), Y.rast(-70, -20), 0.5, 3, Math.random() < 0.5 ? '#ff7a2f' : '#ffd166', -20, 2);
      else if (kind === 'yildizToz') O.Efekt.ekle(O.Efekt.TIP.YILDIZ, px, py, Y.rast(-15, 15), Y.rast(-25, 10), 0.6, 4, '#fff3b0', 0, 2);
    }
    // büyük kombo yaklaşınca kenarda akan parıltı (sade kutuda yok)
    if (kk >= 1 && !O.Efekt.azaltilmis()) {
      c.setLineDash([10, 22]);
      c.lineDashOffset = -M.zaman * 60;
      c.strokeStyle = 'rgba(255,255,255,0.85)';
      c.lineWidth = 1.5;
      c.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);
      c.setLineDash([]);
    }
    // Uyarı Işığı (kalıcı avantaj): kutu önemli bir dosyayı içine alınca kenar kırmızı yanar (engellemez)
    if (M.uyariIsigi && k.aktif && k.onemliIcinde) {
      const nb = O.Efekt.azaltilmis() ? 1 : 0.65 + 0.35 * Math.sin(M.zaman * 6);
      c.save(); c.globalAlpha = alfa * nb; c.strokeStyle = '#ff2d55'; c.lineWidth = 5;
      c.shadowColor = 'rgba(255, 45, 85, 0.9)'; c.shadowBlur = 14;
      c.strokeRect(rx - 1, ry - 1, rw + 2, rh + 2); c.restore();
    }
    // seçili sayısı rozeti (imlecin yanında)
    if (k.aktif && k.sayi > 0) {
      k.sayiPop = Math.max(0, (k.sayiPop || 0) - gercekDt * 6);
      const metin = Y.sayi(k.sayi);
      const fs = (M.dokunma ? 20 : 13 * Math.min(1.3, M.olcek)) * (1 + (k.sayiPop || 0) * 0.25);
      c.font = '800 ' + fs + 'px ' + T.yaziTipi;
      const tw = c.measureText(metin).width + 14;
      let bx = k.x1 + 14, by = k.y1 + 16;
      if (bx + tw > M.W - 4) bx = k.x1 - tw - 10;
      if (by + 22 > M.H - 4) by = k.y1 - 30;
      if (M.dokunma) {
        // parmak rozeti kapatmasın: kutunun üstünde ortada, yer yoksa parmağın karşı kenarında durur
        const bh = fs + 9, yukari = k.y1 < k.y0;
        bx = Y.sinirla((k.x0 + k.x1) / 2 - tw / 2, 4, M.W - tw - 4);
        by = Math.min(k.y0, k.y1) - bh - (yukari ? 44 : 10);
        if (by < 4) by = yukari ? k.y0 + 10 : 4;
      }
      Y.yuvarlakDik(c, bx, by, tw, fs + 9, (fs + 9) / 2);
      c.fillStyle = 'rgba(20, 40, 90, 0.85)';
      c.fill();
      c.strokeStyle = 'rgba(180,225,255,0.9)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = '#ffffff';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(metin, bx + tw / 2, by + (fs + 9) / 2 + 0.5);
    }
    c.restore();
  };

  /* Kaos Modu: çizerken kutunun ulaşabileceği en büyük alan soluk bir çerçeveyle görünür */
  function sinirCiz(c, k) {
    const L = M.kutuSinir;
    const yx = k.x1 >= k.x0 ? 1 : -1, yy = k.y1 >= k.y0 ? 1 : -1;
    const ax = yx > 0 ? k.x0 : k.x0 - L, ay = yy > 0 ? k.y0 : k.y0 - L;
    c.save();
    const acilis = Math.min(1, k.t / 0.18);
    c.globalAlpha = 0.55 * acilis;
    c.setLineDash([5, 6]);
    c.lineDashOffset = M.zaman * 12;
    c.strokeStyle = M.kutuSinirRenk || 'rgba(255, 255, 255, 0.55)';
    c.lineWidth = 1.3;
    c.strokeRect(ax + 0.5, ay + 0.5, L - 1, L - 1);
    c.setLineDash([]);
    // yalnız dayanılan kenar düz ve parlak olur: "buradan öteye gitmiyor"
    c.lineWidth = 2.2;
    const y0 = Math.min(k.y0, k.y1), y1 = Math.max(k.y0, k.y1), x0 = Math.min(k.x0, k.x1), x1 = Math.max(k.x0, k.x1);
    if (k.sinirX) { c.globalAlpha = acilis * Math.min(1, (k.t - k.sinirXt) / 0.1); c.beginPath(); c.moveTo(k.x1, y0); c.lineTo(k.x1, y1); c.stroke(); }
    if (k.sinirY) { c.globalAlpha = acilis * Math.min(1, (k.t - k.sinirYt) / 0.1); c.beginPath(); c.moveTo(x0, k.y1); c.lineTo(x1, k.y1); c.stroke(); }
    c.globalAlpha = 0.06 * acilis;
    c.fillStyle = M.kutuSinirRenk || '#ffffff';
    c.fillRect(ax, ay, L, L);
    c.restore();
  }

  /* Zincir bitince sayacın yerinde kazanılan puan görünür. Sıradaki atış onu silmez:
     yeni sayaç, puan okunana kadar bekler. */
  const KAZANC_SURE = 0.9, KAZANC_OKUMA = 0.55;
  M.kazancGoster = function (puan, zincir, soz) {
    if (M.gosterge && M.gosterge.zincir === zincir) M.gosterge = null;
    M.kazanc = { puan, soz, adet: zincir.inen, t: 0, ol: { d: 0.8, h: 6 } };
  };
  /* Sayacın kapladığı yer (uçan yazılar üstüne binmesin); boşsa null */
  M.sayacYeri = function () {
    const cop = O.Cop && O.Cop.kutular && O.Cop.kutular[0];
    if (!cop || !(M.kazanc || (M.gosterge && M.gosterge.zincir.inen >= 2))) return null;
    const a = O.Cop.agiz(cop), y = a.y - cop.h * 0.62, o = Math.min(1.3, M.olcek);
    return { x0: a.x - 52 * o, x1: a.x + 52 * o, y0: y - 20 * o, y1: y + 16 * o };
  };

  /* Çöpün üstünde yükselen kombo sayacı: x2, x3… */
  M.gostergeCiz = function (c) {
    let g = M.gosterge;
    const p = M.kazanc, sirada = !!g && g.zincir.inen >= 2;
    if (p && (!sirada || p.t < KAZANC_OKUMA)) g = null;
    else if (!sirada) return;
    const cop = O.Cop.kutular[0];
    if (!cop) return;
    const a = O.Cop.agiz(cop);
    const alfa = !g ? Math.min(1, (1 - p.t / KAZANC_SURE) * 2.5) : g.bitti ? Math.max(0, 1 - g.solma / 0.5) : 1;
    const kademe = komboKademe(g ? g.zincir.inen : p.adet), ol = (g || p).ol.d;
    const boyut = (20 + Math.max(0, kademe) * 4) * Math.min(1.3, M.olcek);
    c.save();
    c.globalAlpha = alfa;
    // sayaç çöpün ve ekran kenarının dışına taşmasın
    const m = !g ? (p.soz ? p.soz + ' ' : '') + '+' + Y.sayi(p.puan) : 'x' + Y.sayi(g.zincir.inen);
    c.font = '900 ' + boyut + 'px ' + A.tema.yaziTipi;
    const yari = Math.max(70 * M.olcek, !g && p.soz ? c.measureText(m).width / 2 + 8 : 0);
    const sayacX = Y.sinirla(a.x, yari, M.W - yari);
    c.translate(sayacX, a.y - cop.h * 0.62 - (!g ? p.t * 12 : g.bitti ? g.solma * 30 : 0));
    c.scale(ol, ol);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 5;
    c.strokeStyle = 'rgba(20,10,50,0.85)';
    c.strokeText(m, 0, 0);
    c.fillStyle = !g ? (p.soz ? '#8dffb8' : '#ffe08a') : kademe >= 0 ? A.tema.kombo[kademe] : '#ffffff';
    c.fillText(m, 0, 0);
    c.restore();
  };
})();
