/* Masaüstü Kaosu – Dert: Elektrikler kesildi.
   Masaüstü kararır, yalnızca fenerin (imleç / son dokunuş) çevresi görünür. Karanlıkta çöplerin gözleri parlar:
   feneri gezdir, bul, at. Hedef kadar çöp atılınca elektrikler geri gelir. Önemli dosyaların altın yıldızı karanlıkta da seçilir. */
(function () {
  'use strict';
  const O = window.Oyun, Y = O.Y, DR = O.Dertler;
  const coptur = (s) => s.tur !== 'onemli' && s.tur !== 'virus';

  /* Yumuşak kenarlı beyaz leke: karanlıkta delik açmaya yarar (bir kez üretilir, sonra yalnızca kopyalanır) */
  let leke = null, isik = null;
  function lekeler() {
    if (leke) return;
    const yap = (duraklar) => {
      const t = document.createElement('canvas'); t.width = t.height = 256;
      const c = t.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
      duraklar.forEach(([k, renk]) => g.addColorStop(k, renk));
      c.fillStyle = g; c.fillRect(0, 0, 256, 256);
      return t;
    };
    const b = (a) => 'rgba(255,255,255,' + a + ')', s = (a) => 'rgba(255,226,160,' + a + ')';
    leke = yap([[0, b(1)], [0.62, b(1)], [0.72, b(0.9)], [0.82, b(0.55)], [0.92, b(0.14)], [1, b(0)]]);
    isik = yap([[0, s(1)], [0.35, s(0.72)], [0.68, s(0.5)], [0.8, s(0.24)], [0.92, s(0)], [1, s(0)]]);   // sarımsı fener ışığı
  }
  const bas = (c, t, x, y, r, a) => { c.globalAlpha = Y.sinirla(a, 0, 1); c.drawImage(t, x - r, y - r, r * 2, r * 2); };

  /* Kararma: iki kez göz kırpar, sonra söner. Hareket azaltılmışsa düz kararır. [saniye, karanlık 0–1] */
  const KIRPMA = [[0, 0], [0.07, 0.85], [0.22, 0.85], [0.32, 0.2], [0.55, 0.2], [0.65, 0.9], [0.78, 0.9], [0.88, 0.4], [1.05, 0.4], [1.2, 1]];
  function karartma(d) {
    const v = d.veri, K = d.ayar;
    let k = 1;
    if (O.Efekt.azaltilmis() || DR.rahat()) k = Y.sinirla(d.t / 0.9, 0, 1);
    else for (let i = 1; i < KIRPMA.length; i++) if (d.t < KIRPMA[i][0]) {
      const a = KIRPMA[i - 1], b = KIRPMA[i];
      k = Y.lerp(a[1], b[1], (d.t - a[0]) / (b[0] - a[0])); break;
    }
    if (v.donus > 0) k *= 1 - Y.e.disKare(Math.min(1, v.donus / K.acilma));
    return k;
  }

  /* Fenerin yarıçapı: küçük ekranda parmağın çevresini de gösterecek kadar geniş */
  function yaricap(d) {
    const M = O.Masaustu, K = d.ayar;
    return Y.sinirla(K.isik * M.olcek, K.isikEnAz, Math.min(M.W, M.H) * 0.36) * (DR.rahat() ? K.rahatIsik : 1);
  }

  /* Karanlıkta göz açacak çöp seç: rastgele birkaç adaydan en kalabalık yerdekini al ki gidilen yerde iş çıksın */
  function gozAc(d) {
    const v = d.veri, M = O.Masaustu, R = v.r;
    let iyi = null, enCok = -1;
    for (let i = 0; i < 5; i++) {
      const s = Y.sec(M.simgeler);
      if (!s || !coptur(s) || s.yol || s.secili || s.gelisGecikme > 0) continue;
      if (Math.hypot(s.x - v.x, s.y - v.y) < R * 1.1 || v.gozler.some((g) => g.s === s || Math.hypot(g.s.x - s.x, g.s.y - s.y) < R * 0.7)) continue;
      let n = 0;
      for (const o of M.simgeler) if (coptur(o) && Math.abs(o.x - s.x) < R * 0.7 && Math.abs(o.y - s.y) < R * 0.7) n++;
      if (n > enCok) { enCok = n; iyi = s; }
    }
    if (iyi) v.gozler.push({ s: iyi, t: 0, acik: 0, kirp: Y.rast(1.5, 4) });
  }

  function gozler(d, sd) {
    const v = d.veri, K = d.ayar, M = O.Masaustu, var_ = new Set(M.simgeler);
    for (let i = v.gozler.length - 1; i >= 0; i--) {
      const g = v.gozler[i];
      if (!var_.has(g.s)) { v.gozler.splice(i, 1); continue; }
      g.t += sd;
      const yakin = Math.hypot(g.s.x - v.x, g.s.y - v.y) < v.r * 0.95 || g.s.secili;
      if (yakin && g.acik > 0.6 && v.elde && O.Ses) O.Ses.gozYakalandi(O.Efekt.pan(g.s.x));
      g.acik = Y.sinirla(g.acik + (yakin ? -9 : 4) * sd, 0, 1);
      if (yakin && g.acik <= 0) v.gozler.splice(i, 1);   // ışığa yakalandı: gözler kapanır, dosyanın kendisi görünür
      else if (g.t > g.kirp + 0.16) { g.t = 0; g.kirp = Y.rast(1.8, 4.5); }
    }
    v.gozBekle -= sd;
    if (v.gozBekle <= 0 && v.gozler.length < K.goz) { v.gozBekle = 0.22; gozAc(d); }
  }

  function gozCiz(c, g, v, o) {
    const s = g.s, b = 4.6 * o, ara = 6.4 * o;
    const kirp = g.t > g.kirp ? Math.abs(1 - (g.t - g.kirp) / 0.08) : 1;          // kısa göz kırpma
    const boy = Math.max(0.08, Math.min(g.acik, kirp));
    const uz = Math.max(1, Math.hypot(v.x - s.x, v.y - s.y)), px = (v.x - s.x) / uz * b * 0.42, py = (v.y - s.y) / uz * b * 0.42;   // fenere bakar
    for (const yan of [-1, 1]) {
      const x = s.x + yan * ara, y = s.y;
      c.globalAlpha = 0.92 * Math.min(1, g.acik * 2);
      c.fillStyle = '#f3f0dc';
      c.beginPath(); c.ellipse(x, y, b, b * 1.18 * boy, 0, 0, Math.PI * 2); c.fill();
      if (boy > 0.45) { c.fillStyle = '#10131c'; c.beginPath(); c.arc(x + px, y + py * boy, b * 0.5, 0, Math.PI * 2); c.fill(); }
    }
  }

  /* Uçmakta olan çöpler: süre tam o sırada dolarsa onlar da sayılır */
  const havada = () => O.Masaustu.ucanlar.filter((f) => f.s && f.s.tur !== 'onemli').length;

  DR.ekle('elektrik', {
    basla(d) {
      const K = d.ayar, M = O.Masaustu, v = d.veri, r = DR.rahat();
      lekeler();
      Object.assign(v, { n: 0, hedef: r ? K.hedefRahat : K.hedef, x: M.W / 2, y: M.H * 0.55, elde: false, fx: M.fare.x, fy: M.fare.y, hx: 0, hy: 0,
        gozler: [], gozBekle: 0, donus: 0, parla: 0, yanik: 0, ses: 0, r: 0, tuval: document.createElement('canvas') });
      v.r = yaricap(d);
      // karanlıkta aranacak çöp eksik kalmasın
      const eksik = Math.ceil(v.hedef * K.bolluk) - M.simgeler.filter(coptur).length;
      for (let i = 0; i < eksik; i++) M.kenardanEkle('kenar', { sure: Y.rast(0.6, 1.4) });
      if (O.Ses) O.Ses.elektrikKesildi();
    },

    guncelle(d, sd) {
      const v = d.veri, K = d.ayar, M = O.Masaustu, k = M.kutu;
      // ilk fare oynatışına / dokunuşa kadar fener kendi kendine gezer
      if (M.fare.x !== v.fx || M.fare.y !== v.fy) { v.fx = v.hx = M.fare.x; v.fy = v.hy = M.fare.y; v.elde = true; }
      let hx = v.hx, hy = v.hy, r = yaricap(d);
      if (!v.elde) {
        const t = Math.max(0, d.t - K.fenerAn) * 0.75;
        hx = M.W * (0.5 + 0.32 * Math.sin(t)); hy = M.H * (0.55 + 0.24 * Math.sin(t * 2));
      } else if (k.aktif) {
        // kutu çizerken ışık biraz büyür ve kutunun ortasına doğru kayar
        hx = Y.lerp(hx, (k.x0 + k.x1) / 2, 0.4); hy = Y.lerp(hy, (k.y0 + k.y1) / 2, 0.4);
        r *= 1 + K.kutuBuyume * Math.min(1, Math.hypot(k.x1 - k.x0, k.y1 - k.y0) / r);
      }
      const y = 1 - Math.exp(-sd * (v.elde ? K.takip : 6));
      v.x = Y.lerp(v.x, Y.sinirla(hx, 0, M.W), y); v.y = Y.lerp(v.y, Y.sinirla(hy, 0, M.H), y);
      v.r = Y.lerp(v.r, r, 1 - Math.exp(-sd * 9));
      v.parla = Math.max(0, v.parla - sd * 1.6);
      if (d.t >= K.fenerAn) {
        if (!v.ses) { v.ses = 1; if (O.Ses) O.Ses.fenerAc(); }
        v.yanik = Math.min(1, v.yanik + sd * 7);
      }
      if (d.t > K.fenerAn * 0.7) gozler(d, sd);
      // hedef tamam ya da süre doluyor: ışıklar açılır
      if (!v.donus && (v.n >= v.hedef || d.sure - d.t <= K.acilma)) { v.donus = 0.0001; if (O.Ses) O.Ses.elektrikGeldi(); }
      if (v.donus) v.donus += sd;
      if (v.n >= v.hedef && v.donus >= K.acilma) DR.bitir('basari');
    },

    dokun(d, x, y) { const v = d.veri; v.hx = x; v.hy = y; v.elde = true; return false; },   // parmak basılınca (sürüklemeden de) fener oraya gelir

    olay(d, ad, s) {
      if (ad !== 'simgeIndi' || !s || s.tur === 'onemli') return;
      d.veri.n++; d.veri.parla = 1;
    },

    sureBitti(d) {
      const v = d.veri;
      if (v.n + havada() >= v.hedef) return 'basari';
      d.metin = Object.assign({}, d.metin, { kactiAlt: v.n ? Y.doldur(d.metin.kactiAlt, { n: v.n }) : d.metin.kactiHic });
      return 'sure';
    },

    serit: (d) => Y.doldur(d.metin.gorev, { n: Math.min(d.veri.n, d.veri.hedef), hedef: d.veri.hedef }),

    cizUst(d, c, W, H) {
      const v = d.veri, K = d.ayar, M = O.Masaustu, k = karartma(d);
      if (k <= 0.002) return;
      const koyu = !!(O.Gorunum && O.Gorunum.karanlik), derin = DR.rahat() ? K.karanlikRahat : K.karanlik;
      // karanlık katman küçük bir tuvalde hazırlanır, ekrana büyütülerek basılır (kenarlar zaten yumuşak, telefonda ucuz)
      const t = v.tuval, o = K.katman, tw = Math.max(1, Math.ceil(W * o)), th = Math.max(1, Math.ceil(H * o));
      if (t.width !== tw || t.height !== th) { t.width = tw; t.height = th; }
      const g = t.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'copy'; g.globalAlpha = 1;
      g.fillStyle = 'rgba(4,7,14,' + derin + ')'; g.fillRect(0, 0, tw, th);
      g.globalCompositeOperation = 'destination-out';
      g.setTransform(o, 0, 0, o, 0, 0);
      const acil = v.donus > 0 && !O.Efekt.azaltilmis() ? 1 + 2.2 * Y.e.disKare(Math.min(1, v.donus / K.acilma)) : 1;
      const R = v.r / 0.8 * (0.6 + 0.4 * v.yanik) * acil;   // lekenin %80'i dolu görünür
      if (v.yanik > 0) { bas(g, leke, v.x, v.y, R, v.yanik); bas(g, leke, v.x, v.y, R * 1.5, 0.16 * v.yanik); }
      // çöp kutusu hep hafif aydınlık; içine çöp düşünce parlar. Uçan çöpler de karanlıkta seçilir
      if (O.Cop) for (const b of O.Cop.kutular) bas(g, leke, b.x, b.y - b.h * 0.5, b.h * (1 + 0.25 * v.parla), 0.42 + 0.4 * v.parla);
      for (let i = 0; i < M.ucanlar.length && i < 24; i++) bas(g, leke, M.ucanlar[i].x, M.ucanlar[i].y, 40 * M.olcek, 0.6);
      // kutlama yazıları (kombo, puan) karanlıkta da okunur
      for (const z of O.Efekt.yazilar) {
        g.globalAlpha = 0.55 * Math.min(1, (1 - z.t / z.sure) * 3);
        const ge = Math.min(260, String(z.metin).length * z.boyut * 0.42 + z.boyut), yu = z.boyut * 1.5;
        g.drawImage(leke, z.x - ge, z.y - yu, ge * 2, yu * 2);
      }
      const q = M.kutu;
      if (q.aktif) { g.globalAlpha = 0.6; g.fillRect(Math.min(q.x0, q.x1), Math.min(q.y0, q.y1), Math.abs(q.x1 - q.x0), Math.abs(q.y1 - q.y0)); }
      c.globalAlpha = k;
      c.imageSmoothingEnabled = true;
      c.drawImage(t, 0, 0, tw, th, 0, 0, tw / o, th / o);
      // fenerin sarımsı ışığı (karanlık duvar kâğıdında da belli olsun diye orada daha güçlü)
      if (v.yanik > 0) { c.globalCompositeOperation = 'lighter'; bas(c, isik, v.x, v.y, R, (koyu ? K.isikKoyu : K.isikAcik) * v.yanik * k); c.globalCompositeOperation = 'source-over'; }
      if (k < 0.6) return;
      const boy = Math.max(1, M.olcek);
      for (const gz of v.gozler) gozCiz(c, gz, v, boy);
      // önemli dosyalar: karanlıkta küçük altın yıldız
      c.fillStyle = O.AYARLAR.tema.onemli;
      for (const s of M.simgeler) {
        if (s.tur !== 'onemli' || s.gelisGecikme > 0) continue;
        const uz = Math.hypot(s.x - v.x, s.y - v.y) / v.r;
        if (uz < 0.95) continue;
        c.globalAlpha = 0.75 * Math.min(1, (uz - 0.95) * 5);
        O.Simgeler.yildizYol(c, s.x, s.y, 6.5 * boy); c.fill();
      }
    },

    bitir(d, sonuc) { if (sonuc !== 'iptal' && !d.veri.donus && O.Ses) O.Ses.elektrikGeldi(); },
    temizle(d) { const v = d.veri; if (v.tuval) v.tuval.width = v.tuval.height = 0; v.tuval = null; v.gozler = []; },
  });
})();
