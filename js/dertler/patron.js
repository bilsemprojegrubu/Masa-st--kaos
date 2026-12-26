/* Masaüstü Kaosu – Dert: Dev virüs (10., 15., 20. … bölümlerin patronu).
   1. aşama: virüs çevresine çöp toplar, çöpler kalkanını besler → oyuncu onları kutuyla çöpe atar.
   2. aşama: çöpler azalınca başı döner → oyuncu ona art arda vurur. Canı bitince şişer ve patlar.
   Durumlar: gelis → kalkan ⇄ sersem → sis → patladi; süre biterse: kac */
(function () {
  'use strict';
  const O = window.Oyun, Y = O.Y, DR = O.Dertler, TAM = Math.PI * 2;
  const KOYU = '#1b1035';   // yüz çizgileri (virüs simgesiyle aynı renk)

  /* Ekrana göre ölçüler. Her karede yeniden hesaplanır: pencere boyutu değişince hiçbir şey dışarıda kalmaz */
  function olcu(d) {
    const M = O.Masaustu, K = d.ayar, ik = O.Simgeler.olculer().ik, buyuk = document.body.classList.contains('buyuk-yazi');
    const ust = K.ustBosluk + (buyuk ? 16 : 0), bos = Math.max(160, M.H - ust);
    const r = Math.min(ik * K.yaricap, M.W * K.enDar, bos * 0.17);
    const enX = Math.max(r * 1.4, M.W / 2 - ik * 0.6), enY = Math.max(r * 1.3, bos / 2 - ik * 0.75);
    const x2 = Math.min(r + ik * K.disHalka, enX), y2 = Math.min(r + ik * K.disHalka, enY);
    return {
      ik, r, x2, y2, x1: Math.min(r + ik * K.icHalka, x2 * 0.82), y1: Math.min(r + ik * K.icHalka, y2 * 0.82),
      ox: M.W / 2, oy: ust + bos / 2 - ik * 0.12,
      gx: Math.max(0, Math.min(M.W * 0.12, enX - x2)), gy: Math.max(0, Math.min(M.H * 0.06, enY - y2)),
    };
  }

  const copMu = (s) => s.tur === 'cop' || s.tur === 'normal';
  const S = (ad, ...a) => { if (O.Ses && O.Ses[ad]) O.Ses[ad](...a); };

  /* Çevredeki en yakın çöpleri halkaya al; yetmezse kenardan yenisini getir */
  function topla(d) {
    const M = O.Masaustu, K = d.ayar, v = d.veri;
    let n = (DR.rahat() ? K.cemberRahat : K.cember)[Math.min(v.tur, K.cember.length - 1)];
    // kutusu küçük oyuncuya daha az çöp: kutu birkaç simge almıyorsa iş uzar (kutu büyüdükçe yavaş yavaş tam sayıya çıkar)
    if (M.kutuSinir > 0) {
      const boy = M.kutuSinir / olcu(d).ik;
      n = Math.max(K.sersemEsik + 3, Math.round(n * Y.lerp(K.kucukKutuPay, 1, Y.sinirla((boy - K.kucukKutu) / (K.buyukKutu - K.kucukKutu), 0, 1))));
    }
    const aday = M.simgeler.filter((s) => copMu(s) && !s.yol && !s.sabit && !s.secili && !(s.gelisGecikme > 0) && !(M.bekleyen && M.bekleyen.s === s));
    aday.sort((a, b) => Math.hypot(a.x - v.x, a.y - v.y) - Math.hypot(b.x - v.x, b.y - v.y));
    while (aday.length < n) { const s = M.kenardanEkle('kenar', { tur: 'cop' }); s.yol = null; s.icerde = true; aday.push(s); }
    aday.length = n;
    const ic = Math.round(n * 0.42);
    v.halka = [];
    // simgeler halkada kendilerine en yakın boş yere gitsin: yollar birbirine dolanmaz
    const yer = [];
    for (let i = 0; i < n; i++) yer.push(i < ic ? { h: 0, a: (i / ic) * TAM + 0.3 } : { h: 1, a: ((i - ic) / (n - ic)) * TAM });
    aday.forEach((s) => {
      const a = Math.atan2(s.y - v.y, s.x - v.x);
      let e = 0, en = Infinity;
      yer.forEach((q, i) => { const u = Math.abs(Math.atan2(Math.sin(q.a + v.don * (q.h ? -1 : 1) - a), Math.cos(q.a + v.don * (q.h ? -1 : 1) - a))) + (q.h ? 0 : 0.2); if (u < en) { en = u; e = i; } });
      const q = yer.splice(e, 1)[0];
      if (s.dizili) M.kopar(s);
      s.sabit = true; s.patron = true;
      v.halka.push({ s, h: q.h, a: q.a, k: -v.halka.length * 0.05, x0: s.x, y0: s.y });
    });
    v.kac = n;
  }

  /* Halkadaki simgeyi serbest bırak: işaretleri silinir, istenirse savrulur */
  function sal(q, x, y, hiz) {
    const s = q.s;
    s.sabit = false; s.patron = false;
    if (hiz) { const a = Math.atan2(s.y - y, s.x - x); s.vx = Math.cos(a) * hiz; s.vy = Math.sin(a) * hiz; s.ezY.h -= 2; s.ol.h += 3; }
  }
  function hepsiniSal(v, hiz) { (v.halka || []).forEach((q) => sal(q, v.x, v.y, hiz)); v.halka = []; }

  function durum(d, ad) { d.veri.durum = ad; d.veri.dt = 0; }

  /* Konuşma: dev virüsün kafasının üstünde kısa yazı */
  function de(d, metin, boyut, renk, sure) {
    const v = d.veri, m = O.Masaustu;
    boyut *= Y.sinirla(m.olcek, 0.85, 1.2);
    O.Efekt.yazi(metin, Y.sinirla(v.x, m.W * 0.3, m.W * 0.7), v.y - v.r * 1.62 - cubukYuk(v) - boyut * 0.75 - 6, { boyut, renk: renk || '#ffffff', sure: sure || 1.2, vy: -16 });
  }

  const cubukYuk = (v) => Math.max(11, v.r * 0.17);

  /* Kopan parçalar: yapışkan yeşil damlalar, cam kırıkları, patlayınca düşen kravat. Sönerken saydamlaşmaz, küçülür */
  function sac(v, tur, x, y, adet, o) {
    if (O.Efekt.azaltilmis()) adet = Math.ceil(adet * 0.35);
    const renk = tur === 'cam' ? ['#e9f5ff', '#bfe0fb', '#ffffff'] : [O.AYARLAR.tema.virus, O.AYARLAR.tema.virus, '#c9f58c', O.AYARLAR.tema.virusKoyu];
    for (let i = 0; i < adet && v.parca.length < 220; i++) {
      const a = o.aci === undefined ? Math.random() * TAM : o.aci + Y.rast(-1.1, 1.1), h = v.r * Y.rast(o.h0, o.h1);
      v.parca.push({ tur, x: x + Math.cos(a) * v.r * (o.ic || 0), y: y + Math.sin(a) * v.r * (o.ic || 0), vx: Math.cos(a) * h, vy: Math.sin(a) * h - v.r * (o.yukari || 0), b: v.r * Y.rast(o.b0, o.b1), renk: Y.sec(renk), don: Math.random() * TAM, dv: Y.rast(-9, 9), t: 0, om: Y.rast(o.om * 0.6, o.om) });
    }
  }
  function parcaGuncelle(v, sd) {
    v.parca = v.parca.filter((p) => { p.t += sd; p.vy += v.r * (p.tur === 'kravat' ? 7 : 11) * sd; p.vx *= 1 - 1.2 * sd; p.x += p.vx * sd; p.y += p.vy * sd; p.don += p.dv * sd; return p.t < p.om; });
  }
  function parcaCiz(c, v) {
    for (const p of v.parca) {
      const k = Math.min(1, (1 - p.t / p.om) * 2.6), b = p.b * k;
      if (p.tur === 'kravat') { c.save(); c.translate(p.x, p.y); c.rotate(p.don); kravat(c, v.r / 13.5 * k, null, true); c.restore(); continue; }
      c.fillStyle = p.renk;
      if (p.tur === 'cam') { c.beginPath(); for (let i = 0; i < 3; i++) c.lineTo(p.x + Math.cos(p.don + i * 2.3) * b, p.y + Math.sin(p.don + i * 2.3) * b); c.closePath(); c.fill(); continue; }
      // damla hızına göre uzar
      const hiz = Math.hypot(p.vx, p.vy), u = Math.min(1.6, 1 + hiz / (v.r * 14));
      c.beginPath(); c.ellipse(p.x, p.y, b * u, b / Math.sqrt(u), Math.atan2(p.vy, p.vx), 0, TAM); c.fill();
      if (b > 5) { c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.arc(p.x - b * 0.3, p.y - b * 0.35, b * 0.2, 0, TAM); c.fill(); }
    }
  }

  function sersemlet(d) {
    const v = d.veri, E = O.Efekt, K = d.ayar;
    hepsiniSal(v, 150 * O.Masaustu.olcek);
    durum(d, 'sersem'); v.tur++; v.turVurus = 0; v.bekle = 0;
    v.sersemSure = DR.rahat() ? K.sersemRahat : K.sersem;
    v.ez.h += 5; v.kalkan = 0;
    sac(v, 'cam', v.x, v.y, 26, { ic: 1.25, h0: 1.2, h1: 4.5, b0: 0.07, b1: 0.17, om: 0.9, yukari: 1 });
    E.halka(v.x, v.y, { r0: v.r * 1.2, r1: v.r * 3, sure: 0.45, renk: 'rgba(207,230,255,0.9)', kalinlik: 5 });
    E.sars(0.25); E.titre([20, 40, 20]);
    de(d, d.metin.sersem, 34, '#ffe08a', 1.5);
    S('patronSersem', E.pan(v.x));
  }

  /* Bir vuruş: ezilir, yüzü buruşur, parça kopar */
  function vur(d, x, y) {
    const v = d.veri, E = O.Efekt, K = d.ayar;
    v.can = Math.max(0, v.can - 1); v.vurus++; v.turVurus++; v.aci = 0.22;
    const a = Math.atan2(y - v.y, x - v.x), u = Math.min(v.r * 0.95, Math.hypot(x - v.x, y - v.y));
    const px = v.x + Math.cos(a) * u, py = v.y + Math.sin(a) * u;
    v.ez.h = Y.sinirla(v.ez.h + 5.5, -9, 9); v.eg.h += (x < v.x ? 1 : -1) * 4.5;
    v.ix -= Math.cos(a) * v.r * 0.1; v.iy -= Math.sin(a) * v.r * 0.1;
    sac(v, 'damla', px, py, 7, { aci: a, h0: 2, h1: 6, b0: 0.05, b1: 0.13, om: 0.65, yukari: 1.6 });
    if (v.vurus % 3 === 1) E.yazi(d.metin.vuruslar[Math.floor(v.vurus / 3) % d.metin.vuruslar.length], px + Y.rast(-14, 14), py - 26, { boyut: 24, renk: '#ffffff', sure: 0.6, vy: -70, egim: Y.rast(-0.2, 0.2) });
    E.sars(0.07); E.titre(14); E.don(18);
    S('patronVur', E.pan(v.x), 1 - v.can / v.canTam);
    // çok hızlı vuran da tek baş dönmesinde bitiremesin: erkenden toparlanır, bir tur daha çöp toplar
    if (v.can > 0 && !DR.rahat() && v.turVurus >= v.canTam * K.turPay) v.dt = Math.max(v.dt, v.sersemSure - 0.25);
    if (v.can <= 0) {
      durum(d, 'sis'); v.ez.h = 0;
      E.don(90); E.titre([20, 30, 40]);
      S('patronSis', E.pan(v.x), K.sisme);
    }
  }

  /* Büyük patlama + yakındaki küçük çöpler zincirleme çöpe gider (önemli dosyalara dokunmaz) */
  function patla(d) {
    const v = d.veri, M = O.Masaustu, E = O.Efekt, K = d.ayar, KA = O.AYARLAR.kaos, kr = Math.min(1.3, M.olcek);
    durum(d, 'patladi');
    sac(v, 'damla', v.x, v.y, 75, { ic: 0.6, h0: 2, h1: 10.5, b0: 0.07, b1: 0.3, om: K.zafer, yukari: 2.4 });
    v.parca.push({ tur: 'kravat', x: v.x, y: v.y, vx: v.r * 0.7, vy: -v.r * 6, b: 1, don: 0, dv: 5, t: 0, om: K.zafer });
    E.patlat(v.x, v.y, 30, { tip: E.TIP.TOZ, hizMin: 40, hizMax: 260 * kr, omurMin: 0.5, omurMax: 1.1, boyutMin: 14, boyutMax: 34, renkler: ['#e9ffd0', '#ffffff', '#c9ef9d'], yercekim: -30 });
    E.halka(v.x, v.y, { r0: v.r, r1: Math.max(M.W, M.H) * 0.5, sure: 0.75, renk: 'rgba(216,255,156,0.9)', kalinlik: 9 });
    E.halka(v.x, v.y, { r0: v.r * 0.4, r1: v.r * 4, sure: 0.5, renk: 'rgba(255,255,255,0.9)', kalinlik: 6 });
    E.sars(0.75); E.don(80); E.titre([60, 40, 120]);
    S('patronPatla', E.pan(v.x));
    M.ruzgar(v.x, v.y, Math.max(M.W, M.H) * 0.6, 2.2);
    if (!(O.Cop && O.Cop.kutular && O.Cop.kutular.length)) return;   // testler sayfasında çöp kutusu yok
    const yakin = M.simgeler.filter((s) => copMu(s) && !s.yol && !s.sabit && !(s.gelisGecikme > 0) && !(M.bekleyen && M.bekleyen.s === s))
      .sort((a, b) => Math.hypot(a.x - v.x, a.y - v.y) - Math.hypot(b.x - v.x, b.y - v.y)).slice(0, K.zincir);
    // çöpte yer yoksa sığmayanlar olduğu yerde patlar (geri sekip ödülü bozmasın)
    let yer = -M.ucanlar.length;
    O.Cop.kutular.forEach((b) => { if (!(b.bozukT > 0) && !(b.bosaltiliyor && !b.bosaltirkenKabul)) yer += b.kapasite - b.sayi; });
    const at = yakin.splice(0, Math.max(0, yer));
    yakin.forEach((s) => {
      const i = M.simgeler.indexOf(s); if (i < 0) return;
      M.simgeler.splice(i, 1);
      sac(v, 'damla', s.x, s.y, 5, { h0: 0.8, h1: 3, b0: 0.05, b1: 0.12, om: 0.7, yukari: 1.4 });
      O.Kaos.puanEkle(KA.puanCop);
    });
    if (at.length) { at.forEach((s) => { if (s.dizili) M.kopar(s); s.secili = true; }); M.kopus(at); M.firlat(at); }
  }

  /* Süre bitiyor: korkar, bavulunu kapıp en yakın kenardan kaçar */
  function kac(d) {
    const v = d.veri, M = O.Masaustu;
    hepsiniSal(v, 60 * M.olcek);
    durum(d, 'kac'); v.yon = v.x > M.W / 2 ? 1 : -1; v.kalkan = 0; v.ez.h -= 6;
    de(d, d.metin.kacarken, 26, '#ffffff', 1.3);
    S('patronKac', O.Efekt.pan(v.x));
  }

  DR.ekle('patron', {
    gelis: 0.3,   // dev virüs varken az simge gelir: çöpler zaten çevresinde
    basla(d) {
      const K = d.ayar, v = d.veri, o = olcu(d), rahat = DR.rahat();
      if (rahat) d.sure = K.sureRahat;
      const can = Math.min(K.canEnCok, K.can + K.canArtis * (d.kacinci - 1));
      Object.assign(v, {
        x: o.ox, y: -o.r * 2, r: o.r, ix: 0, iy: 0, t: 0, tur: 0, vurus: 0, turVurus: 0, atilan: 0, don: 0, ez: { d: 0, h: 0 }, eg: { d: 0, h: 0 },
        can: rahat ? Math.round(can * K.canRahat) : can, bar: 1, izBar: 1, kalkan: 0, aci: 0, dil: 0, tin: 0, halka: [], parca: [], kac: 0,
      });
      v.canTam = v.can;
      durum(d, 'gelis');
      // geleceği yer açılsın: dizili simgeler ürküp kaçar
      O.Masaustu.simgeler.forEach((s) => { if (s.dizili && Math.hypot(s.x - o.ox, s.y - o.oy) < Math.max(o.x2, o.y2) + o.ik) O.Masaustu.kopar(s, o.ox, o.oy); });
      S('patronGeldi', 0);
    },

    guncelle(d, sd) {
      const v = d.veri, K = d.ayar, M = O.Masaustu, E = O.Efekt, o = olcu(d), az = E.azaltilmis();
      v.r = o.r; v.o = o; v.t += sd; v.dt += sd;
      Y.yay(v.ez, 0, 260, 13, sd); Y.yay(v.eg, 0, 190, 11, sd);
      v.ix *= Math.max(0, 1 - 7 * sd); v.iy *= Math.max(0, 1 - 7 * sd);
      v.aci = Math.max(0, v.aci - sd); v.dil = Math.max(0, v.dil - sd); v.tin = Math.max(0, v.tin - sd);
      parcaGuncelle(v, sd);
      v.bar = Y.lerp(v.bar, v.can / v.canTam, Math.min(1, 16 * sd)); v.izBar = Math.max(v.bar, v.izBar - sd * 0.35);

      // yavaş gezinme (geliş ve kaçış dışında)
      const hx = o.ox + Math.sin(v.t * 0.42) * o.gx, hy = o.oy + Math.sin(v.t * 0.61 + 0.6) * o.gy;
      if (v.durum === 'gelis') {
        const k = Math.min(1, v.dt / K.gelisSure);
        v.x = hx; v.y = Y.lerp(-o.r * 2, hy, Y.e.disGeri(k, 1.1));
        if (k >= 1) { durum(d, 'kalkan'); v.ez.h += 4; topla(d); S('patronTopla', E.pan(v.x)); }
      } else if (v.durum !== 'kac') {
        v.x = hx + v.ix; v.y = hy + v.iy;
      }

      if (v.durum === 'kalkan') {
        // atılan simgeler halkadan düşer; işaretleri hemen silinir (dolu çöpten geri seken simge donup kalmasın)
        const var_ = new Set(M.simgeler), once = v.halka.length;
        v.halka = v.halka.filter((q) => { if (var_.has(q.s)) return true; sal(q); return false; });
        const giden = once - v.halka.length;
        if (giden) {
          v.atilan += giden; v.ez.h -= 2 + Math.min(4, giden);
          S('patronKopar', E.pan(v.x), 1 - v.halka.length / v.kac);
        }
        v.kalkan = Y.lerp(v.kalkan, v.halka.length / v.kac, Math.min(1, 6 * sd));
        // kutu çizilirken halka yavaşlar: nişan almak kolay olsun
        v.don += sd * K.donus * (DR.rahat() ? 0.6 : 1) * (M.kutu.aktif ? K.kutuYavas : 1) * M.zamanOlcek;
        for (const q of v.halka) {
          if (M.bekleyen && M.bekleyen.s === q.s) continue;
          const a = q.a + v.don * (q.h ? -1 : 1);
          const tx = v.x + Math.cos(a) * (q.h ? o.x2 : o.x1), ty = v.y + Math.sin(a) * (q.h ? o.y2 : o.y1);
          if (q.k < 1) {
            q.k = Math.min(1, q.k + sd / K.toplaSure);
            const k = Y.e.icDisKare(Math.max(0, q.k));
            q.s.x = Y.lerp(q.x0, tx, k); q.s.y = Y.lerp(q.y0, ty, k);
          } else { q.s.x = tx; q.s.y = ty; }
        }
        if (v.halka.length <= K.sersemEsik) sersemlet(d);
      } else if (v.durum === 'sersem') {
        // önemli dosya sorusu gibi bir şey girişi kilitlediyse vurma süresi (en çok birkaç saniye) bekler
        if (M.girisKilit && v.bekle < 5) { v.bekle += sd; v.dt -= sd; }
        if (v.dt >= v.sersemSure) {   // ölmediyse toparlanır, ama daha az çöp toplayabilir
          de(d, d.metin.toparlandi, 26); durum(d, 'kalkan'); v.eg.h += 9; topla(d); S('patronTopla', E.pan(v.x));
        }
      } else if (v.durum === 'sis') {
        if (v.dt >= K.sisme) patla(d);
      } else if (v.durum === 'patladi') {
        if (v.dt >= K.zafer) { DR.bitir('basari'); return; }
      } else if (v.durum === 'kac') {
        const k = Math.max(0, v.dt - K.korkma);
        v.x += v.yon * k * k * (M.W * 0.5 + v.r * 3) * 5.4 * sd; v.y = Y.lerp(v.y, hy, 0.05) - (k > 0 && !az ? Math.abs(Math.sin(v.dt * 16)) * v.r * 0.06 : 0);
        if (k > 0 && !az && Math.random() < sd * 26) E.ekle(E.TIP.TOZ, v.x - v.yon * v.r * 0.6, v.y + v.r, -v.yon * Y.rast(20, 90), Y.rast(-40, 0), Y.rast(0.3, 0.6), Y.rast(6, 13), '#e4edf6', -20, 2);
      }

      // çevresi açık kalsın: halkada olmayan simgeler (özellikle önemliler) yavaşça dışarı süzülür
      if (v.durum === 'kalkan' || v.durum === 'sersem' || v.durum === 'gelis') {
        const ax = o.x2 + o.ik * 0.9, ay = o.y2 + o.ik * 1.05;
        for (const s of M.simgeler) {
          if (s.sabit || s.yol || s.dizili || s.secili || s.gelisGecikme > 0) continue;
          const dx = (s.x - v.x) / ax, dy = (s.y - v.y) / ay, u = Math.hypot(dx, dy);
          if (u >= 1 || u < 0.001) continue;
          const g = (110 + 190 * (1 - u)) * M.olcek * sd / u;
          s.x += dx * g; s.y += dy * g;
        }
      }

      // süre: vurma ve patlama anı yarıda kesilmez; son saniyelerde kaçış başlar
      if (v.durum === 'sersem' || v.durum === 'sis' || v.durum === 'patladi') d.t = Math.min(d.t, d.sure - K.kacis - 0.05);
      else if (v.durum !== 'kac' && d.t >= d.sure - K.kacis) kac(d);
    },

    olay(d, ad) {
      const v = d.veri, k = O.Masaustu.kutu;
      // kalkanlıyken üstüne basıldı: "tınn!" (kutu yine de çizilir)
      if (ad === 'kutuBasladi' && v.durum === 'kalkan' && !(v.tin > 0) && Math.hypot(k.x0 - v.x, k.y0 - v.y) < v.r * 1.15) {
        v.tin = 0.7; v.dil = 0.8; v.eg.h += k.x0 < v.x ? 2 : -2;
        de(d, d.metin.korunuyor[v.tinSira = ((v.tinSira === undefined ? -1 : v.tinSira) + 1) % d.metin.korunuyor.length], 22, '#cfe6ff', 1);
        S('patronKalkan', O.Efekt.pan(v.x));
      }
    },

    dokun(d, x, y) {
      const v = d.veri;
      if (v.durum !== 'sersem' && v.durum !== 'sis') return false;
      if (Math.hypot(x - v.x, y - v.y) > Math.max(d.ayar.dokunEnAz, v.r * d.ayar.dokunPay)) return false;
      if (v.durum === 'sersem') vur(d, x, y);
      return true;   // şişerken de basışlar yutulur: hızla vuran oyuncu yanlışlıkla kutu çizmesin
    },

    serit(d) {
      const v = d.veri, T = d.metin;
      if (v.durum === 'kalkan') return Y.doldur(T.gorev, { n: Math.max(0, v.halka.length - d.ayar.sersemEsik) });
      return { gelis: T.gorevGelis, sersem: T.gorevVur, sis: T.gorevSis, patladi: T.basari, kac: T.gorevKac }[v.durum] || T.gorevGelis;
    },
    ilerleme: (d) => d.veri.can / d.veri.canTam,
    sureBitti: (d) => (d.veri.can <= 0 ? 'basari' : 'sure'),
    temizle(d) {
      hepsiniSal(d.veri, 0);
      // halkadan kalkıp uçmakta olan ya da başka yere geçmiş bir simgede de işaret kalmasın
      O.Masaustu.simgeler.concat(O.Masaustu.ucanlar.map((f) => f.s)).forEach((s) => { if (s && s.patron) { s.sabit = false; s.patron = false; } });
    },

    /* ---------- Çizim ---------- */
    cizAlt(d, c) {
      const v = d.veri, o = v.o;
      if (!o || v.durum === 'patladi') return;
      if (v.durum === 'kalkan') baglar(c, v, o);
      govde(c, d);
      if (v.kalkan > 0.02) kalkanCiz(c, v);
    },
    cizUst(d, c) {
      const v = d.veri, o = v.o;
      if (!o) return;
      if (v.durum !== 'sis' && v.durum !== 'patladi' && v.durum !== 'kac') canCubugu(c, v);
      parcaCiz(c, v);
      if (v.durum === 'kalkan' && !v.atilan && !O.Masaustu.kutu.aktif) ornekKutu(c, d, o);
      if (v.durum === 'sersem') sersemCiz(c, d);
    },
  });

  /* Halkadaki her çöpten kalkana giden kesik çizgi: "bunlar onu koruyor" */
  function baglar(c, v, o) {
    c.lineWidth = Math.max(2, o.ik * 0.055); c.lineCap = 'round';
    c.setLineDash([o.ik * 0.02, o.ik * 0.17]); c.lineDashOffset = O.Efekt.azaltilmis() ? 0 : -v.t * o.ik * 0.5;
    c.strokeStyle = '#d3f6a4';
    for (const q of v.halka) {
      const k = Y.sinirla(q.k, 0, 1); if (k <= 0) continue;
      const dx = q.s.x - v.x, dy = q.s.y - v.y, u = Math.hypot(dx, dy) || 1, i = v.r * 1.32, s = u - o.ik * 0.62;
      if (s <= i) continue;
      c.globalAlpha = 0.85 * k;
      c.beginPath(); c.moveTo(v.x + dx / u * s, v.y + dy / u * s); c.lineTo(v.x + dx / u * i, v.y + dy / u * i); c.stroke();
    }
    c.setLineDash([]);
    // her birinin çevresinde küçük bir baloncuk: hangi çöplerin atılacağı bir bakışta belli olsun
    c.lineWidth = Math.max(2, o.ik * 0.05);
    for (const q of v.halka) {
      const k = Y.sinirla(q.k, 0, 1); if (k <= 0 || q.s.secili) continue;
      c.globalAlpha = k; c.fillStyle = 'rgba(190, 240, 120, 0.2)'; c.strokeStyle = '#c8f58c';
      c.beginPath(); c.arc(q.s.x, q.s.y, o.ik * (0.45 + 0.23 * k), 0, TAM); c.fill(); c.stroke();
    }
    c.globalAlpha = 1;
  }

  /* Kalkan: ince cam baloncuk. Çöp azaldıkça incelir ve çatlar */
  function kalkanCiz(c, v) {
    const R = v.r * 1.3, k = v.kalkan, tit = v.tin > 0 && !O.Efekt.azaltilmis() ? Math.sin(v.tin * 60) * v.r * 0.03 * v.tin : 0;
    c.save(); c.translate(v.x + tit, v.y);
    c.fillStyle = 'rgba(190, 225, 255, ' + (0.08 + 0.17 * k).toFixed(3) + ')';
    c.beginPath(); c.arc(0, 0, R, 0, TAM); c.fill();
    c.strokeStyle = 'rgba(235, 247, 255, ' + (0.45 + 0.45 * k).toFixed(3) + ')'; c.lineWidth = v.r * (0.03 + 0.06 * k); c.stroke();
    // cam parıltısı: iki kısa yay
    c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = v.r * 0.06;
    c.beginPath(); c.arc(0, 0, R * 0.88, -2.7, -2.05); c.stroke();
    c.beginPath(); c.arc(0, 0, R * 0.88, -1.9, -1.78); c.stroke();
    // çatlaklar
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = Math.max(1.4, v.r * 0.028); c.lineJoin = 'round';
    [[0.75, 0.5], [0.58, 3.4], [0.42, 5.3], [0.3, 1.7]].forEach(([esik, a]) => {
      if (k > esik) return;
      c.beginPath();
      [[1, 0], [0.86, 0.1], [0.8, -0.04], [0.66, 0.08]].forEach(([u, s]) => c.lineTo(Math.cos(a + s) * R * u, Math.sin(a + s) * R * u));
      c.moveTo(Math.cos(a + 0.1) * R * 0.86, Math.sin(a + 0.1) * R * 0.86); c.lineTo(Math.cos(a + 0.24) * R * 0.78, Math.sin(a + 0.24) * R * 0.78);
      c.stroke();
    });
    c.restore();
  }

  /* Can çubuğu: kafasının üstünde, simgelerin de üstünde */
  function canCubugu(c, v) {
    const en = v.r * 2.3, yuk = cubukYuk(v), x = v.x - en / 2, y = v.y - v.r * 1.62 - yuk, yd = Y.yuvarlakDik;
    c.fillStyle = 'rgba(20, 24, 34, 0.88)'; yd(c, x - 3, y - 3, en + 6, yuk + 6, 5); c.fill();
    c.fillStyle = '#4a5163'; yd(c, x, y, en, yuk, 3); c.fill();
    c.save(); yd(c, x, y, en, yuk, 3); c.clip();
    c.fillStyle = '#ffffff'; c.fillRect(x, y, en * v.izBar, yuk);
    c.fillStyle = v.bar > 0.35 ? '#e5484d' : '#f2a33a'; c.fillRect(x, y, en * v.bar, yuk);
    c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(x, y, en * v.bar, yuk * 0.36);
    c.restore();
  }

  /* İlk atışa kadar: halkadaki bir çöpün üstünde kendi kendine çizilen örnek seçim kutusu */
  function ornekKutu(c, d, o) {
    const v = d.veri, t = v.dt - d.ayar.toplaSure - 0.6;
    if (t < 0 || t > d.ayar.ornekSure) return;
    const p = (t % 1.6) / 1.6, k = Y.e.icDisKare(Math.min(1, p / 0.55)), L = Math.min(o.ik * 2.6, O.Masaustu.kutuSinir > 0 ? O.Masaustu.kutuSinir : Infinity);
    // kutu gerçekten bir çöpün üstüne çizilsin: her turda dış halkada sağ alta en yakın olan
    const n = Math.floor(t / 1.6);
    if (v.ornekN !== n || !v.halka.includes(v.ornek)) { v.ornekN = n; v.ornek = v.halka.slice().sort((a, b) => (b.s.x + b.s.y) - (a.s.x + a.s.y))[0]; }
    if (!v.ornek) return;
    const x = v.ornek.s.x - L * 0.5, y = v.ornek.s.y - L * 0.5;
    c.globalAlpha = p > 0.8 ? (1 - p) / 0.2 : 1;
    c.fillStyle = 'rgba(0, 120, 215, 0.22)'; c.fillRect(x, y, L * k, L * k);
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.setLineDash([6, 5]); c.strokeRect(x, y, L * k, L * k); c.setLineDash([]);
    imlec(c, x + L * k, y + L * k, o.ik * 0.62);
    c.globalAlpha = 1;
  }

  /* Beyaz ok imleci; dokunmatikte parmak dairesi (örnek hareketler için) */
  function imlec(c, x, y, b) {
    if (O.Masaustu.dokunma || (window.matchMedia && matchMedia('(pointer: coarse)').matches)) {   // telefonda ok yok: parmak izi gibi bir daire
      c.beginPath(); c.arc(x, y, b * 0.42, 0, TAM); c.fillStyle = 'rgba(255, 255, 255, 0.55)'; c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke(); return;
    }
    c.save(); c.translate(x, y); c.scale(b / 18, b / 18);
    c.beginPath(); [[0, 0], [0, 15], [3.6, 11.8], [6.2, 17.4], [8.7, 16.3], [6.2, 10.9], [11, 10.6]].forEach(([a, e]) => c.lineTo(a, e)); c.closePath();
    c.fillStyle = '#ffffff'; c.strokeStyle = '#16181d'; c.lineWidth = 1.5; c.lineJoin = 'round'; c.fill(); c.stroke(); c.restore();
  }

  /* Baş dönmesi: kafada dönen yıldızlar, kalan süreyi gösteren halka, ilk vuruşa kadar vuran imleç */
  function sersemCiz(c, d) {
    const v = d.veri, az = O.Efekt.azaltilmis(), kalan = Y.sinirla(1 - v.dt / v.sersemSure, 0, 1), R = v.r * 1.5;
    c.lineCap = 'round'; c.lineWidth = Math.max(5, v.r * 0.09);
    c.strokeStyle = 'rgba(20, 24, 34, 0.45)'; c.beginPath(); c.arc(v.x, v.y, R, 0, TAM); c.stroke();
    c.strokeStyle = '#ffd166'; c.beginPath(); c.arc(v.x, v.y, R, -Math.PI / 2, -Math.PI / 2 + TAM * kalan); c.stroke();
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * TAM + v.t * (az ? 1 : 3.2), z = Math.sin(a);
      O.Simgeler.yildizYol(c, v.x + Math.cos(a) * v.r * 0.95, v.y - v.r * 0.98 + z * v.r * 0.2, v.r * (0.15 + z * 0.04));
      c.fillStyle = '#ffd166'; c.fill(); c.strokeStyle = '#7a5200'; c.lineWidth = 1.5; c.stroke();
    }
    if (v.turVurus < 2) {
      const p = (v.dt * 2.4) % 1, g = az ? 0 : Math.sin(p * Math.PI) * v.r * 0.42;
      if (p < 0.4) { c.globalAlpha = 1 - p / 0.4; c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.arc(v.x + v.r * 0.35, v.y + v.r * 0.3, v.r * (0.15 + p * 0.9), 0, TAM); c.stroke(); c.globalAlpha = 1; }
      imlec(c, v.x + v.r * 0.35 + g, v.y + v.r * 0.3 + g, v.r * 0.75);
    }
  }

  /* Dev virüsün kendisi: masaüstündeki küçük virüs simgesinin kravatlı, patron hâli */
  function govde(c, d) {
    const v = d.veri, K = d.ayar, T = O.AYARLAR.tema, az = O.Efekt.azaltilmis(), M = O.Masaustu, u = v.r / 13.5;
    const sersem = v.durum === 'sersem', sis = v.durum === 'sis', kacan = v.durum === 'kac', aci = v.aci > 0 || sis, telas = v.durum === 'kalkan' ? 1 - v.kalkan : 0;
    let buyu = 1, tx = 0;
    if (sis) { const k = Math.min(1, v.dt / K.sisme); buyu = 1 + 0.62 * Y.e.icDisKare(k); if (!az) tx = Math.sin(v.dt * 55) * v.r * 0.035 * k; }
    const nefes = az ? 0 : Math.sin(v.t * 2.6) * 0.025, ez = Y.sinirla(v.ez.d, -0.32, 0.32) + nefes;
    c.save();
    c.translate(v.x + tx, v.y);
    c.rotate(Y.sinirla(v.eg.d, -0.5, 0.5) + (sersem && !az ? Math.sin(v.t * 3.4) * 0.12 : 0) + (kacan ? v.yon * 0.14 : 0));
    c.scale(buyu * (1 + ez), buyu * (1 - ez));

    // yerdeki gölge yok (havada yüzüyor); dikenler hafifçe dalgalanır
    c.fillStyle = T.virusKoyu;
    for (let i = 0; i < 11; i++) {
      const s = az ? 0 : Math.sin(v.t * 3 + i * 1.7) * 0.05, a = (i / 11) * TAM + 0.2 + s, uz = (16.6 + (az ? 0 : Math.sin(v.t * 4 + i * 2.3) * 0.5)) * u;
      c.beginPath(); c.moveTo(Math.cos(a - 0.2) * 12 * u, Math.sin(a - 0.2) * 12 * u); c.lineTo(Math.cos(a) * uz, Math.sin(a) * uz); c.lineTo(Math.cos(a + 0.2) * 12 * u, Math.sin(a + 0.2) * 12 * u); c.fill();
      c.beginPath(); c.arc(Math.cos(a) * uz, Math.sin(a) * uz, 2.1 * u, 0, TAM); c.fill();
    }
    const g = c.createRadialGradient(-4 * u, -5 * u, 2 * u, 0, 0, 14 * u);
    g.addColorStop(0, '#d8ff9c'); g.addColorStop(0.55, T.virus); g.addColorStop(1, T.virusKoyu);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 13.5 * u, 0, TAM); c.fill();
    c.fillStyle = T.virusMor; c.globalAlpha = 0.5;
    [[-9.6, 4.5, 1.6], [10, 3.6, 1.3], [5.5, -10.4, 1.3], [-4.4, -11, 0.9]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x * u, y * u, r * u, 0, TAM); c.fill(); });
    c.globalAlpha = 1;
    // sersem ya da korkmuşken yanaklar kızarır, şişerken dolar
    if (sersem || sis) { c.fillStyle = 'rgba(255, 120, 110, 0.45)'; [-9, 9].forEach((x) => { c.beginPath(); c.ellipse(x * u, 3 * u, 2.6 * u, 1.8 * u, 0, 0, TAM); c.fill(); }); }

    kravat(c, u, v, az);
    yuz(c, u, { v, M, sersem, sis, kacan, aci, telas, az });
    yaralar(c, u, v.can / v.canTam);
    if (kacan) bavul(c, u, v.yon);
    c.restore();
  }

  function yuz(c, u, q) {
    const v = q.v, goz = (sx, f) => { c.save(); c.translate(sx * 5 * u, -2.4 * u); f(sx); c.restore(); };
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = KOYU; c.fillStyle = KOYU;
    if (q.aci) {
      // "> <": canı yandı
      [-1, 1].forEach((s) => goz(s, () => { c.lineWidth = 1.7 * u; c.beginPath(); c.moveTo(-s * -2.6 * u, -2.6 * u); c.lineTo(-s * 1.8 * u, 0); c.lineTo(-s * -2.6 * u, 2.6 * u); c.stroke(); }));
    } else {
      const b = q.kacan ? 1.22 : 1 + q.telas * 0.12;
      let bx = 0, by = 0.3;
      if (q.kacan) bx = -v.yon * 1.3;   // arkasına bakar
      else if (!q.sersem) { const h = q.M.fare, a = Math.atan2(h.y - v.y, h.x - v.x), k = Math.min(1, Math.hypot(h.x - v.x, h.y - v.y) / (v.r * 1.5)); bx = Math.cos(a) * 1.4 * k; by = Math.sin(a) * 1.6 * k; }
      [-1, 1].forEach((s) => goz(s, () => {
        c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 0, 3.7 * u * b, 4.3 * u * b, 0, 0, TAM); c.fill();
        if (q.sersem) {   // dönen sarmal
          c.lineWidth = 0.85 * u; c.beginPath();
          for (let i = 0; i <= 26; i++) { const a = i * 0.5 + (q.az ? 0 : v.t * 5) * s, r = i * 0.118 * u; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
          c.stroke();
        } else {
          const pr = (q.kacan ? 1.3 : 2.1 - q.telas * 0.5) * u;
          c.fillStyle = KOYU; c.beginPath(); c.arc(bx * u, by * u, pr, 0, TAM); c.fill();
          c.fillStyle = '#ffffff'; c.beginPath(); c.arc(bx * u - pr * 0.35, by * u - pr * 0.4, pr * 0.3, 0, TAM); c.fill();
        }
      }));
      // kaşlar: kendinden emin → çatık, telaşlı → havada
      const ic = Y.lerp(-6.4, -8.6, q.telas), dis = Y.lerp(-8.6, -7.4, q.telas), y = q.kacan || q.sersem ? -1.4 : 0;
      c.strokeStyle = KOYU; c.lineWidth = 1.7 * u;
      [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(s * 9 * u, (q.kacan || q.sersem ? -7.6 : dis) * u + y * u); c.lineTo(s * 2.6 * u, (q.kacan || q.sersem ? -8.8 : ic) * u + y * u); c.stroke(); });
    }
    // ağız
    c.fillStyle = KOYU; c.strokeStyle = KOYU;
    if (q.sis) {   // yanaklar şişti, ağız kapalı
      c.lineWidth = 1.5 * u; c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo((i - 3) * 1.1 * u, (5 + (i % 2) * 0.9) * u); c.stroke();
    } else if (q.aci) {
      c.beginPath(); c.ellipse(0, 5.4 * u, 2.7 * u, 3 * u, 0, 0, TAM); c.fill();
      c.fillStyle = '#ff8f8f'; c.beginPath(); c.ellipse(0, 6.8 * u, 1.7 * u, 1.2 * u, 0, 0, TAM); c.fill();
    } else if (q.sersem) {   // dalgalı ağız, dil dışarıda
      c.lineWidth = 1.5 * u; c.beginPath(); for (let i = 0; i <= 16; i++) c.lineTo((i - 8) * 0.6 * u, (4.8 + Math.sin(i * 0.9) * 0.7) * u); c.stroke();
      dil(c, u, 2.2, 5.2, 3);
    } else if (q.kacan || q.telas > 0.55) {   // titreyen yamuk ağız
      c.lineWidth = 1.5 * u; c.beginPath(); for (let i = 0; i <= 14; i++) c.lineTo((i - 7) * 0.7 * u, (5.6 + Math.sin(i * 1.3 + (q.az ? 0 : v.t * 14)) * 0.65) * u); c.stroke();
    } else {
      c.beginPath(); c.moveTo(-6 * u, 3.6 * u); c.quadraticCurveTo(0, 10.4 * u, 6 * u, 3.6 * u); c.closePath(); c.fill();
      if (v.dil > 0) dil(c, u, 0, 5.6, 3.6);
      c.fillStyle = '#ffffff'; c.fillRect(-2.8 * u, 3.6 * u, 2.2 * u, 2 * u); c.fillRect(0.6 * u, 3.6 * u, 2.2 * u, 2 * u);
    }
    // ter damlası
    if (q.kacan || q.telas > 0.35) {
      const p = q.az ? 0.3 : (v.t * 0.9) % 1, y = (-7 + p * 7) * u;
      c.globalAlpha = 1 - p * 0.7; c.fillStyle = '#a9dcff'; c.strokeStyle = '#3f86b8'; c.lineWidth = 0.5 * u;
      c.beginPath(); c.moveTo(11 * u, y - 2.6 * u); c.quadraticCurveTo(13.4 * u, y + 0.6 * u, 11 * u, y + 1.4 * u); c.quadraticCurveTo(8.6 * u, y + 0.6 * u, 11 * u, y - 2.6 * u); c.fill(); c.stroke(); c.globalAlpha = 1;
    }
  }

  function dil(c, u, x, y, b) {
    c.fillStyle = '#ff8f8f'; c.strokeStyle = '#a83f4d'; c.lineWidth = 0.5 * u;
    c.beginPath(); c.moveTo((x - 1.6) * u, y * u); c.lineTo((x - 1.6) * u, (y + b - 1.6) * u); c.arc(x * u, (y + b - 1.6) * u, 1.6 * u, Math.PI, 0, true); c.lineTo((x + 1.6) * u, y * u); c.closePath(); c.fill(); c.stroke();
  }

  /* Patron olduğu kravatından belli */
  function kravat(c, u, v, az) {
    c.save(); c.translate(0, 11.4 * u); c.rotate(az ? 0 : Math.sin(v.t * 2.2) * 0.07 - Y.sinirla(v.eg.d, -0.4, 0.4));
    c.fillStyle = '#d13438'; c.strokeStyle = '#7d1417'; c.lineWidth = 0.6 * u; c.lineJoin = 'round';
    c.beginPath(); [[-1.3, 1.8], [-2.5, 7.4], [0, 9.8], [2.5, 7.4], [1.3, 1.8]].forEach(([x, y]) => c.lineTo(x * u, y * u)); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); [[-2, -0.8], [2, -0.8], [1.3, 2], [-1.3, 2]].forEach(([x, y]) => c.lineTo(x * u, y * u)); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  /* Canı azaldıkça yara bandı ve şişlik eklenir */
  function yaralar(c, u, can) {
    const bant = (x, y, a) => {
      c.save(); c.translate(x * u, y * u); c.rotate(a);
      c.fillStyle = '#f0c9a0'; c.strokeStyle = '#a9794d'; c.lineWidth = 0.4 * u; Y.yuvarlakDik(c, -3.4 * u, -1.2 * u, 6.8 * u, 2.4 * u, 1.2 * u); c.fill(); c.stroke();
      c.fillStyle = '#dba775'; c.fillRect(-1.1 * u, -1.2 * u, 2.2 * u, 2.4 * u); c.restore();
    };
    if (can < 0.8) bant(-7.6, -8.4, -0.6);
    if (can < 0.55) { bant(9, 6.4, 0.7); bant(9, 6.4, -0.85); }
    if (can < 0.3) bant(-8.8, 7.6, 0.75);
  }

  function bavul(c, u, yon) {
    c.save(); c.translate(yon * 13 * u, 9 * u); c.rotate(yon * 0.2);
    c.fillStyle = '#8a5a2b'; c.strokeStyle = '#4e2f12'; c.lineWidth = 0.7 * u;
    c.beginPath(); c.arc(0, -3.6 * u, 2 * u, Math.PI, 0); c.stroke();
    Y.yuvarlakDik(c, -5 * u, -3.6 * u, 10 * u, 7.4 * u, 1.2 * u); c.fill(); c.stroke();
    c.fillStyle = '#d9a441'; c.fillRect(-3.2 * u, -3.6 * u, 1.2 * u, 7.4 * u); c.fillRect(2 * u, -3.6 * u, 1.2 * u, 7.4 * u);
    c.restore();
  }
})();
