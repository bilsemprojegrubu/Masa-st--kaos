/* Masaüstü Kaosu – Dert: Pencereler fışkırıyor!
   Saçma pencereler dosyaların önünü kapatır. Çarpıya (ya da penceredeki tuşa) basılınca patlayarak kapanırlar.
   Türler: duz (tek basış), kacak (bir kez zıplar, sonra yorulur), bolunen (kapanınca iki küçük pencere çıkar),
   yukleniyor (%99'da takılı; tuşu hızlandırır, beklersen vazgeçip kendi gider), soran ("Emin misin?"; çarpı hemen kapatır).
   Pencereler DOM'dur (#dertKatman). Bütün zamanlar oyun saatiyle ilerler: duraklatınca onlar da durur. */
(function () {
  'use strict';
  const O = window.Oyun, Y = O.Y, DR = O.Dertler;
  const SVG = 'http://www.w3.org/2000/svg';

  const yap = (etiket, sinif, yazi) => { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi) e.textContent = yazi; return e; };
  /* Mini oyun, duraklatma ya da menü sırasında pencerelere basılamaz (galeride ve testlerde hep basılır) */
  const basilir = (d) => DR.aktif === d && (d.galeri || !O.Kaos.aktif || !O.Cekirdek || !O.Cekirdek.oynaniyor || O.Cekirdek.oynaniyor());

  /* ---------- Yer bulma ---------- */
  const kesisim = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

  /* Pencerenin hiç giremeyeceği yerler: çöp kutuları; ilk saniyelerde bir de üstteki haber */
  function yasaklar(d) {
    const l = [], K = d.ayar, M = O.Masaustu;
    if (O.Cop) O.Cop.kutular.forEach((c) => l.push({ x: c.x - c.w / 2 - K.copPayi, y: c.y - c.h - K.copPayi, w: c.w + K.copPayi * 2, h: c.h + K.copPayi * 2 }));
    if (d.t < K.haberSure) l.push({ x: M.W / 2 - 210, y: 0, w: 420, h: K.ust + (document.body.classList.contains('buyuk-yazi') ? 98 : 82) });
    return l;
  }
  function alan(d, p) {
    const K = d.ayar, M = O.Masaustu, sol = K.kenar + (d.galeri && M.W > 900 ? K.galeriSol : 0);
    return { x0: sol, x1: Math.max(sol, M.W - p.w - K.kenar), y0: K.ust, y1: Math.max(K.ust, M.H - p.h - K.kenar) };
  }
  /* Rastgele adaylardan en iyisi: yasak yerlere değmeyen, öbür pencerelerin çarpısını örtmeyen, en boş yer.
     yakin = {x,y,az,cok} verilirse o noktanın çevresinde kalır (kaçan ve bölünen pencereler gözden kaybolmasın). */
  function yerBul(d, p, yakin) {
    const a = alan(d, p), yasak = yasaklar(d);
    let iyi = null, enAz = Infinity;
    for (let i = 0; i < d.ayar.aday; i++) {
      const y = { x: Y.rast(a.x0, a.x1), y: Y.rast(a.y0, a.y1), w: p.w, h: p.h };
      if (yakin && i < d.ayar.aday * 0.7) {
        const aci = Y.rast(0, Math.PI * 2), r = Y.rast(yakin.az, yakin.cok);
        y.x = Y.sinirla(yakin.x + Math.cos(aci) * r, a.x0, a.x1); y.y = Y.sinirla(yakin.y + Math.sin(aci) * r, a.y0, a.y1);
      }
      let puan = 0;
      yasak.forEach((k) => { if (kesisim(y, k)) puan += 1e7 + kesisim(y, k) * 10; });
      d.veri.acik.forEach((o) => {
        if (o === p) return;
        puan += kesisim(y, o);
        if (kesisim(y, { x: o.x + o.w - 56, y: o.y, w: 56, h: 48 })) puan += 40000;   // altındakinin çarpısı görünsün
        if (kesisim({ x: y.x + y.w - 56, y: y.y, w: 56, h: 48 }, o)) puan += 6000;
      });
      if (yakin) { const u = Math.hypot(y.x - yakin.x, y.y - yakin.y); puan += u < yakin.az ? 30000 : Math.max(0, u - yakin.cok) * 60; }
      if (puan < enAz) { enAz = puan; iyi = y; }
    }
    return iyi;
  }
  function koy(p, yer) { p.x = Math.round(yer.x); p.y = Math.round(yer.y); p.el.style.left = p.x + 'px'; p.el.style.top = p.y + 'px'; }
  function olc(p) { p.w = p.el.offsetWidth; p.h = p.el.offsetHeight; }
  function oneAl(d, p) { p.el.style.zIndex = ++d.veri.sira; }

  /* Ekran döndü, pencere küçüldü ya da yazı büyüdü: hiçbiri dışarıda ya da çöp kutusunun üstünde kalmasın */
  function ekranDegisti(d) {
    const M = O.Masaustu, v = d.veri, anahtar = M.W + 'x' + M.H + document.body.classList.contains('buyuk-yazi');
    if (v.ekran === anahtar) return;
    const ilk = !v.ekran;
    v.ekran = anahtar;
    if (ilk) return;
    v.acik.forEach((p) => {
      olc(p);
      const a = alan(d, p), y = { x: Y.sinirla(p.x, a.x0, a.x1), y: Y.sinirla(p.y, a.y0, a.y1), w: p.w, h: p.h };
      koy(p, yasaklar(d).some((k) => kesisim(y, k)) ? yerBul(d, p) : y);
    });
  }

  /* ---------- Pencere kurma ---------- */
  /* Sarı uyarı üçgeni ortak simgelerde yok, burada çizilir */
  const UYARI = [['path', { d: 'M14.3 5.2a2 2 0 0 1 3.4 0l11 19.3a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3z', fill: '#f2b01e' }],
    ['path', { d: 'M16 12v7.5', stroke: '#3a2a00', 'stroke-width': 2.8, 'stroke-linecap': 'round' }], ['circle', { cx: 16, cy: 23.6, r: 1.7, fill: '#3a2a00' }]];
  function simge(ad) {
    if (ad !== 'uyari') return O.Ikon.yap(ad);
    const s = document.createElementNS(SVG, 'svg');
    s.setAttribute('viewBox', '0 0 32 32'); s.setAttribute('aria-hidden', 'true');
    UYARI.forEach(([e, oz]) => { const x = document.createElementNS(SVG, e); Object.keys(oz).forEach((k) => x.setAttribute(k, oz[k])); s.appendChild(x); });
    return s;
  }
  /* Basınca hemen çalışan gerçek <button>: fareyle/parmakla basış anında, klavyeyle Enter/Boşluk'ta. Odağı oyundan çalmaz. */
  function tus(d, sinif, islev) {
    const b = yap('button', sinif);
    b.type = 'button'; b.setAttribute('data-sessiz', '');
    b.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); e.stopPropagation(); if (basilir(d)) islev(); });
    b.addEventListener('mousedown', (e) => e.preventDefault());
    b.addEventListener('click', (e) => { if (e.detail === 0 && basilir(d)) islev(); });
    return b;
  }

  function sec(d, tur) {
    const m = d.metin, v = d.veri;
    if (tur !== 'duz') return m.ozel[tur];
    if (!v.torba.length) v.torba = m.pencereler.slice().sort(() => Math.random() - 0.5);
    return v.torba.pop();
  }

  function ac(d, tur, secenek) {
    const v = d.veri, m = d.metin, bilgi = (secenek && secenek.bilgi) || sec(d, tur);
    const p = { tur, bilgi, t: 0, asama: 0, kacti: false, ucuyor: 0, el: yap('div', 'dert-pencere dp-' + tur), govde: yap('div', 'dp-govde') };
    p.el.setAttribute('role', 'group'); p.el.setAttribute('aria-label', bilgi.baslik);
    const bar = yap('div', 'dp-baslik'), ic = yap('div', 'dp-ic'), yaziKutu = yap('div', 'dp-yazi');
    p.ad = yap('span', 'dp-ad', bilgi.baslik);
    p.carpi = tus(d, 'dp-kapat', () => bas(d, p, 'carpi'));
    p.carpi.setAttribute('aria-label', m.kapat); p.carpi.appendChild(simge('carpi'));
    bar.append(p.ad, p.carpi);
    p.metin = yap('p', '', bilgi.metin);
    yaziKutu.appendChild(p.metin);
    if (tur === 'yukleniyor') {
      p.cubuk = yap('div', 'dp-cubuk'); p.dolu = yap('i'); p.cubuk.appendChild(p.dolu);
      yaziKutu.appendChild(p.cubuk);
    }
    const ik = yap('div', 'dp-ikon'); ik.appendChild(simge(bilgi.ikon || 'bilgi'));
    ic.append(ik, yaziKutu);
    p.govde.append(bar, ic);
    if (tur !== 'kucuk') {
      const alt = yap('div', 'dp-alt');
      p.tus = tus(d, 'dp-tus', () => bas(d, p, 'tus'));
      p.tus.textContent = bilgi.tus; alt.appendChild(p.tus); p.govde.appendChild(alt);
    }
    p.el.appendChild(p.govde);
    // pencerenin boş yerine basılınca öne gelir ve çarpısını gösterir; altındaki masaüstüne geçmez
    p.el.addEventListener('pointerdown', (e) => {
      if (e.button || !basilir(d)) return;
      e.preventDefault();
      if (tur === 'kacak' && !p.kacti) { kac(d, p); return; }
      oneAl(d, p); oynat(p, 'dp-goster');
    });
    // fareyle: yaklaşınca zıplar (parmakta bu olay basışla birlikte gelir, onu üstteki dinleyici halleder)
    if (tur === 'kacak') p.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && basilir(d) && !p.kacti && p.t > d.ayar.kacakBekle) kac(d, p); });
    DR.katman().appendChild(p.el);
    olc(p); oneAl(d, p);
    v.acik.push(p);
    koy(p, secenek && secenek.yakin ? yerBul(d, p, secenek.yakin) : yerBul(d, p));
    if (O.Ses) O.Ses.pencereAcildi(v.acilan, O.Efekt.pan(p.x + p.w / 2));
    v.acilan++;
    return p;
  }

  /* Kısa hareketi baştan oynat (aynı sınıf üst üste gelirse de) */
  function oynat(p, sinif) { p.govde.classList.remove('dp-goster', 'dp-sor', 'dp-kaydi'); void p.govde.offsetWidth; p.govde.classList.add(sinif); }

  /* ---------- Basınca ne olur? ---------- */
  function bas(d, p, nereye) {
    const m = p.bilgi;
    if (p.gidiyor) return;
    if (p.tur === 'kacak' && !p.kacti) { kac(d, p); return; }
    if (p.tur === 'soran' && nereye === 'tus' && p.asama < m.sorular.length) {
      const s = m.sorular[p.asama++];
      p.metin.textContent = s.metin; p.tus.textContent = s.tus;
      oneAl(d, p); oynat(p, 'dp-sor');
      if (O.Ses) O.Ses.pencereSordu(p.asama, O.Efekt.pan(p.x + p.w / 2));
      return;
    }
    if (p.tur === 'yukleniyor' && nereye === 'tus') { p.metin.textContent = m.bitti; p.el.classList.add('dp-bitti'); }
    kapat(d, p);
  }

  /* Kaçak pencere: bir kez yana zıplar, sonra yorulur ve durur */
  function kac(d, p) {
    const K = d.ayar;
    p.kacti = true; p.ucuyor = K.kacakSoluk;
    p.metin.textContent = p.bilgi.hop;
    p.el.classList.add('dp-kosuyor');
    oneAl(d, p);
    koy(p, yerBul(d, p, { x: p.x, y: p.y, az: K.kacakAz, cok: K.kacakCok }));
    oynat(p, 'dp-kaydi');
    if (O.Ses) O.Ses.pencereKacti(O.Efekt.pan(p.x + p.w / 2));
    O.Efekt.titre(12);
  }

  /* Kapanış: pencere patlar, parçaları uçar; art arda kapatınca sesler tizleşir */
  function kapat(d, p) {
    const v = d.veri, K = d.ayar, KS = O.Kaos;
    v.kapanan++;
    v.seri = d.t - v.sonKapama < K.seriSure ? v.seri + 1 : 0;
    v.sonKapama = d.t;
    const x = p.x + p.w / 2, y = p.y + p.h / 2;
    patlat(d, p, v.seri);
    const puan = K.puanKapat * Math.min(K.seriTavan, v.seri + 1);
    if (!d.galeri && KS && KS.puanEkle) KS.puanEkle(puan);
    O.Efekt.yazi('+' + puan, x, y, { boyut: 20 + Math.min(4, v.seri) * 2, renk: '#ffffff', sure: 0.7, vy: -46, egim: 0 });
    O.Efekt.titre(16);
    if (p.tur === 'bolunen' && v.kapanan < v.hedef) {
      p.bilgi.parcalar.forEach((b, i) => ac(d, 'kucuk', { bilgi: b, yakin: { x: p.x + (i ? p.w * 0.55 : -p.w * 0.15), y: p.y + 14, az: 0, cok: 60 } }));
      if (O.Ses) O.Ses.pencereBolundu(O.Efekt.pan(x));
    }
  }
  function patlat(d, p, sira) {
    const E = O.Efekt, x = p.x + p.w / 2, y = p.y + p.h / 2, r = Math.min(p.w, p.h);
    ayir(d, p, 'dp-patla', 0.26);
    E.patlat(x, y, 16, { tip: E.TIP.KAGIT, hizMin: 120, hizMax: 420, renkler: ['#ffffff', '#e8eef5', '#cfe3f7'], omurMin: 0.4, omurMax: 0.9, boyutMin: 5, boyutMax: 11, yercekim: 620 });
    E.patlat(x, y, 10, { tip: E.TIP.KIVILCIM, hizMin: 220, hizMax: 520, renkler: ['#0067c0', '#5bb4ff', '#ffd166'], omurMin: 0.25, omurMax: 0.5, boyutMin: 2, boyutMax: 4 });
    E.halka(x, y, { r0: r * 0.3, r1: r * 0.95, sure: 0.3, renk: 'rgba(255,255,255,0.75)', kalinlik: 4 });
    if (O.Ses) O.Ses.pencereKapandi(sira, E.pan(x));
  }
  /* Açık listesinden çıkar; kapanış hareketi bitince DOM'dan da gider (süre oyun saatiyle) */
  function ayir(d, p, sinif, sure) {
    const v = d.veri, i = v.acik.indexOf(p);
    if (i >= 0) v.acik.splice(i, 1);
    p.gidiyor = true; p.el.classList.add('dp-gidiyor');
    p.govde.classList.remove('dp-goster', 'dp-sor', 'dp-kaydi', 'dp-salla'); p.govde.classList.add(sinif);
    v.giden.push({ el: p.el, t: sure });
  }

  /* ---------- Akış ---------- */
  function sonraki(d) {
    const l = DR.rahat() ? d.ayar.siraRahat : d.ayar.sira;
    return l[d.veri.siradaki++ % l.length];
  }
  function pencereler(d, sd) {
    const v = d.veri, K = d.ayar;
    v.acik.slice().forEach((p) => {
      p.t += sd;
      if (p.ucuyor > 0) {
        p.ucuyor -= sd;
        if (p.ucuyor <= 0) { p.metin.textContent = p.bilgi.yorgun; p.el.classList.remove('dp-kosuyor'); p.el.classList.add('dp-yorgun'); }
      }
      // %99'da bekleyen pencere sonunda vazgeçer: kendi kapanır ama sayılmaz
      if (p.tur === 'yukleniyor' && v.asama === 'oyun') {
        if (!p.vazgecti && p.t > K.yuklemeBekle) { p.vazgecti = true; p.metin.textContent = p.bilgi.vazgec; p.tus.disabled = true; }
        if (p.t > K.yuklemeBekle + 1.1) { ayir(d, p, 'dp-kucul', 0.32); if (O.Ses) O.Ses.pencereGitti(0, O.Efekt.pan(p.x + p.w / 2)); }
      }
    });
    for (let i = v.giden.length - 1; i >= 0; i--) if ((v.giden[i].t -= sd) <= 0) { v.giden[i].el.remove(); v.giden.splice(i, 1); }
  }

  DR.ekle('pencereler', {
    gelis: 0.45,   // pencereler dururken masaüstü daha yavaş dolar: ikisi birden bunaltmasın
    basla(d) {
      const K = d.ayar, r = DR.rahat();
      d.sure = (r ? K.sureRahat : K.sure) + K.veda;
      Object.assign(d.veri, { acik: [], giden: [], torba: [], asama: 'oyun', acilan: 0, kapanan: 0, siradaki: 0, sira: 0, seri: 0, sonKapama: -9, zincirNo: 0,
        bekle: 0.35, hedef: r ? K.hedefRahat : K.hedef, ekran: '' });
      DR.katman().textContent = '';
    },
    guncelle(d, sd) {
      const v = d.veri, K = d.ayar, r = DR.rahat();
      ekranDegisti(d);
      pencereler(d, sd);
      v.bekle -= sd;

      // hedef tutturuldu: geri kalanlar zincir gibi art arda patlar
      if (v.kapanan >= v.hedef && v.asama !== 'zincir') { v.asama = 'zincir'; v.zincirNo = 0; v.bekle = 0.22; }
      if (v.asama === 'zincir') {
        if (v.bekle > 0) return;
        if (v.acik.length) { patlat(d, v.acik[0], v.zincirNo++); v.bekle = v.acik.length ? K.zincirAra : 0.34; } else DR.bitir('basari');
        return;
      }

      // süre doldu: el sallayıp sırayla görev çubuğuna doğru küçülürler
      if (v.asama === 'oyun' && d.t >= d.sure - K.veda) {
        v.asama = 'veda'; v.bekle = K.veda * 0.5;
        v.acik.forEach((p) => {
          p.metin.textContent = Y.sec(d.metin.veda); p.el.classList.add('dp-veda');
          p.govde.classList.remove('dp-goster', 'dp-sor', 'dp-kaydi'); p.govde.classList.add('dp-salla');
        });
        if (O.Ses && v.acik.length) O.Ses.pencereSordu(1, 0);
      }
      if (v.asama === 'veda') {
        if (v.bekle <= 0 && v.acik.length) {
          const p = v.acik[0];
          ayir(d, p, 'dp-kucul', 0.32);
          if (O.Ses) O.Ses.pencereGitti(v.zincirNo++, O.Efekt.pan(p.x + p.w / 2));
          v.bekle = K.veda * 0.5 / (K.enCok + 2);
        }
        return;
      }

      // yeni pencere
      const dar = O.Masaustu.W < 700 || O.Masaustu.H < 520, enCok = r ? K.enCokRahat : dar ? K.enCokTelefon : K.enCok;
      if (!v.acik.length) v.bekle = Math.min(v.bekle, 0.15);   // ekran boş kalmasın
      if (v.bekle <= 0 && v.acik.length < enCok) {
        ac(d, sonraki(d));
        v.bekle = v.acilan < K.ilkDalga ? K.ilkAralik : r ? K.aralikRahat : K.aralik;
      }
    },
    sureBitti: (d) => (d.veri.kapanan >= d.veri.hedef ? 'basari' : 'sure'),
    bitir(d, sonuc) { if (sonuc === 'basari') d.veri.acik.slice().forEach((p, i) => patlat(d, p, i)); },
    serit: (d) => (d.veri.asama === 'veda' ? d.metin.vedaSerit : Y.doldur(d.metin.gorevSayili, { n: Math.min(d.veri.kapanan, d.veri.hedef), hedef: d.veri.hedef })),
    ilerleme: (d) => 1 - d.t / (d.sure - d.ayar.veda),
    temizle(d) { d.veri.acik = []; d.veri.giden = []; const k = DR.katman(); if (k) k.textContent = ''; },
  });
})();
