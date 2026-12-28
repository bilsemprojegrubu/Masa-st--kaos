/* =====================================================================
   Mini oyun: KAYDI BİRLEŞTİR (oyun_kaydı.sav)
   Kardeşinin oyun kaydının resmi 9 parçaya bölünmüş. Parçaları
   sürükleyip tahtadaki doğru yerine bırak; doğru yere yaklaşınca
   "tık" diye oturur. Tahtada resmin çok soluk bir gölgesi ipucu verir.
   Bu sırada kardeşin kapıyı çalıyor; çaldıkça daha sabırsızlanıyor.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;
  const R = 360;   // resmin kaynak boyu

  /* Özgün bir "oyun ekranı" resmi çiz: gökyüzü, tepeler, kale, kahraman, altınlar */
  function resimCiz(boyut) {
    const c = document.createElement('canvas');
    c.width = c.height = boyut;
    const x = c.getContext('2d');
    x.scale(boyut / R, boyut / R);
    // gökyüzü
    const g = x.createLinearGradient(0, 0, 0, R);
    g.addColorStop(0, '#5ec8ff'); g.addColorStop(0.6, '#bfeaff'); g.addColorStop(1, '#fff3c4');
    x.fillStyle = g; x.fillRect(0, 0, R, R);
    // güneş
    x.fillStyle = '#ffd166';
    x.beginPath(); x.arc(70, 78, 30, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#ffd166'; x.lineWidth = 5; x.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; x.beginPath(); x.moveTo(70 + Math.cos(a) * 40, 78 + Math.sin(a) * 40); x.lineTo(70 + Math.cos(a) * 52, 78 + Math.sin(a) * 52); x.stroke(); }
    // bulutlar
    x.fillStyle = '#fff';
    [[200, 60, 1], [300, 110, 0.8], [150, 140, 0.7]].forEach(([bx, by, s]) => {
      x.beginPath(); x.arc(bx, by, 18 * s, 0, 7); x.arc(bx + 22 * s, by - 8 * s, 22 * s, 0, 7); x.arc(bx + 46 * s, by, 17 * s, 0, 7); x.fill();
    });
    // tepeler
    x.fillStyle = '#6fd08c';
    x.beginPath(); x.moveTo(0, 270); x.quadraticCurveTo(90, 190, 190, 260); x.quadraticCurveTo(270, 200, 360, 240); x.lineTo(360, 360); x.lineTo(0, 360); x.fill();
    x.fillStyle = '#3fae6a';
    x.beginPath(); x.moveTo(0, 310); x.quadraticCurveTo(120, 260, 230, 305); x.quadraticCurveTo(300, 285, 360, 300); x.lineTo(360, 360); x.lineTo(0, 360); x.fill();
    // kale (sağ tepede)
    x.fillStyle = '#a7a3c9';
    x.fillRect(250, 160, 80, 70);
    x.fillRect(240, 130, 24, 100); x.fillRect(316, 130, 24, 100);
    x.fillStyle = '#8a85b3';
    for (let i = 0; i < 3; i++) { x.fillRect(240 + i * 9, 122, 6, 10); x.fillRect(316 + i * 9, 122, 6, 10); }
    x.fillStyle = '#5b4b8a';
    x.beginPath(); x.moveTo(278, 230); x.lineTo(278, 200); x.arc(290, 200, 12, Math.PI, 0); x.lineTo(302, 230); x.fill();
    x.strokeStyle = '#5b4b8a'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(328, 130); x.lineTo(328, 96); x.stroke();
    x.fillStyle = '#ef476f';
    x.beginPath(); x.moveTo(328, 96); x.lineTo(350, 104); x.lineTo(328, 112); x.fill();
    // yol
    x.fillStyle = '#f2d49b';
    x.beginPath(); x.moveTo(110, 360); x.quadraticCurveTo(170, 290, 290, 232); x.lineTo(300, 236); x.quadraticCurveTo(200, 300, 160, 360); x.fill();
    // altınlar
    for (let i = 0; i < 5; i++) {
      const ax = 120 + i * 30, ay = 200 - Math.sin(i / 4 * Math.PI) * 26;
      x.fillStyle = '#ffb703'; x.beginPath(); x.arc(ax, ay, 9, 0, 7); x.fill();
      x.fillStyle = '#ffe08a'; x.beginPath(); x.arc(ax - 2, ay - 2, 4, 0, 7); x.fill();
    }
    // kahraman (yuvarlak, pelerinli, sevimli)
    x.fillStyle = '#ef476f';
    x.beginPath(); x.moveTo(86, 262); x.lineTo(60, 300); x.lineTo(104, 296); x.fill();
    x.fillStyle = '#ff9f1c';
    x.beginPath(); x.arc(92, 270, 22, 0, 7); x.fill();
    x.fillStyle = '#fff';
    x.beginPath(); x.arc(85, 266, 6, 0, 7); x.arc(100, 266, 6, 0, 7); x.fill();
    x.fillStyle = '#241d5c';
    x.beginPath(); x.arc(87, 267, 3, 0, 7); x.arc(102, 267, 3, 0, 7); x.fill();
    x.strokeStyle = '#241d5c'; x.lineWidth = 2.5;
    x.beginPath(); x.arc(93, 276, 6, 0.2, Math.PI - 0.2); x.stroke();
    x.fillStyle = '#7b2cbf';
    x.fillRect(78, 290, 9, 10); x.fillRect(98, 290, 9, 10);
    // arayüz: kalpler, seviye, kayıt çubuğu
    x.fillStyle = 'rgba(20,14,60,0.55)';
    Y.yuvarlakDik(x, 10, 10, 104, 30, 10); x.fill();
    Y.yuvarlakDik(x, 236, 10, 114, 30, 10); x.fill();
    for (let i = 0; i < 3; i++) {
      const hx = 30 + i * 30, hy = 26;
      x.fillStyle = i < 2 ? '#ff4d6d' : 'rgba(255,255,255,0.35)';
      x.beginPath(); x.moveTo(hx, hy + 8); x.bezierCurveTo(hx - 14, hy - 2, hx - 6, hy - 12, hx, hy - 4); x.bezierCurveTo(hx + 6, hy - 12, hx + 14, hy - 2, hx, hy + 8); x.fill();
    }
    x.fillStyle = '#fff'; x.font = '900 16px ' + O.AYARLAR.tema.yaziTipi; x.textBaseline = 'middle'; x.textAlign = 'center';
    x.fillText('BÖLÜM 7', 293, 26);
    x.fillStyle = 'rgba(20,14,60,0.55)';
    Y.yuvarlakDik(x, 196, 318, 150, 30, 10); x.fill();
    x.fillStyle = '#06d6a0';
    Y.yuvarlakDik(x, 204, 326, 134 * 0.87, 14, 7); x.fill();
    x.fillStyle = '#fff'; x.font = '900 11px ' + O.AYARLAR.tema.yaziTipi;
    x.fillText('KAYIT %87', 271, 333);
    return c;
  }

  O.MiniOyun.kaydet({
    id: 'kayit',
    dosya: 'oyun_kaydı.sav',
    karakter: 'kardes',
    tehditSes: 'kapi',
    kur(api) {
      const AY = api.ayar;
      const N = AY.izgara;
      const kap = document.createElement('div');
      kap.className = 'kayit-kap';
      api.kap.appendChild(kap);
      /* İçeriğin gerçek iç genişliği/yüksekliği (dolgu çıkarılır; kap pencerenin kenarını aşmasın) */
      function dolgu(yon) {
        const cs = getComputedStyle(api.kap);
        return yon === 'x' ? (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0) : (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      }
      /* Tahta + tepsinin sığabileceği yükseklik: pencerenin gerçek üst sınırından çerçeve payı düşülür */
      function bosYuk() {
        const pen = document.getElementById('miniPencere');
        const mh = pen ? parseFloat(getComputedStyle(pen).maxHeight) : NaN;
        if (!pen || !(mh > 0)) return window.innerHeight - 52 - 6 - 40 - 32 - 12;
        const cerceve = pen.offsetHeight - api.kap.clientHeight;
        return mh - cerceve - dolgu('y') - 2;
      }
      const W = (api.kap.clientWidth - dolgu('x')) || 640;
      const AH = bosYuk();
      // parça boyu (px): genişliğe ve (yatay telefonda) ekran yüksekliğine göre; tahta pencereye sığsın
      let P = Math.round(Math.min(Y.sinirla(Math.floor(W / 7.2), 58, 92), Math.max(44, Math.floor((AH - 24) / N))));
      // Dar (dikey) ekran: tepsi tahtanın yanına sığmıyorsa tahtanın ALTINA, birkaç satıra yayılır
      const yanyana = W - (P * N + 40) - 8 >= 2 * P + 10;
      const ADET = N * N;
      let tepsiSut = ADET, tepsiSatir = 1;
      if (!yanyana) {
        let eniyi = -1;
        for (let c = N; c <= ADET; c++) {
          const r = Math.ceil(ADET / c);
          const pc = Math.min((W - 8) / c - 6, (W - 24) / N, (AH - 36 - r * 6) / (N + r));
          if (pc > eniyi) { eniyi = pc; tepsiSut = c; tepsiSatir = r; }
        }
        P = Math.round(Y.sinirla(Math.floor(eniyi), 34, 92));
      }
      const TAHTA = P * N;
      const BX = yanyana ? 12 : Math.max(4, Math.round((W - TAHTA) / 2));   // tahtanın sol/üst konumu
      const BY = 12;
      const YUK = yanyana ? TAHTA + 24 : BY + TAHTA + 16 + tepsiSatir * (P + 6) + 4;
      kap.style.height = YUK + 'px';
      // Ekran dönerse / pencere boyu değişirse tahta oranını koruyarak küçülür ya da eski boyuna döner
      const TASARIM_GEN = W;
      let olcek = 1;
      function olcekle() {
        const aw = (api.kap.clientWidth - dolgu('x')) || TASARIM_GEN;
        const ah = bosYuk();
        olcek = Math.max(0.4, Math.min(1, aw / TASARIM_GEN, ah / YUK));
        kap.style.width = TASARIM_GEN + 'px';
        kap.style.transformOrigin = 'top left';
        kap.style.transform = olcek < 1 ? 'scale(' + olcek.toFixed(4) + ')' : '';
        kap.style.marginBottom = olcek < 1 ? (-(YUK * (1 - olcek))).toFixed(1) + 'px' : '';
      }
      window.addEventListener('resize', olcekle);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const resim = resimCiz(Math.round(TAHTA * dpr));

      // tahta: soluk gölge resim + ızgara
      const tahta = document.createElement('div');
      tahta.className = 'kayit-tahta';
      tahta.style.width = tahta.style.height = TAHTA + 'px';
      tahta.style.left = BX + 'px'; tahta.style.top = BY + 'px';
      const golge = resimCiz(Math.round(TAHTA * dpr));
      golge.className = 'kayit-golge';
      tahta.appendChild(golge);
      for (let i = 0; i < N * N; i++) {
        const h = document.createElement('i');
        h.style.left = (i % N) * P + 'px'; h.style.top = Math.floor(i / N) * P + 'px';
        h.style.width = h.style.height = P + 'px';
        tahta.appendChild(h);
      }
      const yerler = tahta.querySelectorAll('i');
      kap.appendChild(tahta);
      const tepsiSol = TAHTA + 40;
      const tepsiGen = Math.max(P * 2, W - tepsiSol - 8);

      // parçalar
      const parcalar = [];
      const sira = Array.from({ length: N * N }, (_, i) => i);
      for (let i = sira.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sira[i], sira[j]] = [sira[j], sira[i]]; }
      const sut = yanyana ? Math.max(1, Math.floor(tepsiGen / (P + 10))) : tepsiSut;
      sira.forEach((dogruYer, k) => {
        const c = document.createElement('canvas');
        const pp = Math.round(P * dpr);
        c.width = c.height = pp;
        c.getContext('2d').drawImage(resim, (dogruYer % N) * pp, Math.floor(dogruYer / N) * pp, pp, pp, 0, 0, pp, pp);
        c.className = 'kayit-parca';
        c.style.width = c.style.height = P + 'px';
        const satir = Math.floor(k / sut), sutun = k % sut;
        let sx, sy;
        if (yanyana) {
          sx = tepsiSol + sutun * ((tepsiGen - P) / Math.max(1, sut - 1) || 0) + Y.rast(-6, 6);
          sy = 8 + satir * ((YUK - P - 16) / Math.max(1, Math.ceil(N * N / sut) - 1)) + Y.rast(-4, 4);
        } else {
          // tahtanın altında düzenli satırlar (üst üste binmesin); hafif eğim zaten var
          sx = 4 + sutun * ((W - 8 - P) / Math.max(1, sut - 1));
          sy = BY + TAHTA + 16 + satir * (P + 6);
        }
        const parca = { c, dogruYer, x: sx, y: sy, aci: Y.rast(-9, 9), yerinde: false };
        konumla(parca);
        c.style.setProperty('--gecikme', (k * 0.04).toFixed(2) + 's');
        kap.appendChild(c);
        parcalar.push(parca);
        c.addEventListener('pointerdown', (e) => tut(e, parca));
      });

      function konumla(p) {
        p.c.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) rotate(' + p.aci.toFixed(1) + 'deg)';
      }

      /* Ekrandaki gerçek ölçek: kendi küçültmemiz (olcek) × büyük yazı büyütmesi (zoom) birlikte */
      function gercekOlcek(kr) { return (kr || kap.getBoundingClientRect()).width / (kap.offsetWidth || 1) || 1; }
      let surukle = null, ust = 10, yerlesen = 0, bitti = false;
      function tut(e, p) {
        if (surukle) return; // ikinci parmak ikinci parçayı tutamaz
        if (!api.oynaniyor() || p.yerinde || e.button !== 0) return;
        e.preventDefault();
        try { p.c.setPointerCapture(e.pointerId); } catch (er) { /* */ }
        const kr = kap.getBoundingClientRect(), g = gercekOlcek(kr);
        surukle = { pid: e.pointerId, p, dx: (e.clientX - kr.left) / g - p.x, dy: (e.clientY - kr.top) / g - p.y };
        p.aci = 0;
        p.c.classList.add('tutuldu');
        p.c.style.zIndex = ++ust;
        konumla(p);
        if (O.Ses) O.Ses.parcaAl();
      }
      function hareket(e) {
        if (!surukle || e.pointerId !== surukle.pid) return;
        const kr = kap.getBoundingClientRect(), g = gercekOlcek(kr);
        const p = surukle.p;
        p.x = Y.sinirla((e.clientX - kr.left) / g - surukle.dx, -P * 0.3, kr.width / g - P * 0.7);
        p.y = Y.sinirla((e.clientY - kr.top) / g - surukle.dy, -P * 0.3, YUK - P * 0.7);   // en çok 0,3·P dışarı taşar; geri alınabilir
        konumla(p);
        yakinMi(p);
      }
      /* Parça bırakılınca oturacak kadar yaklaştıysa yeri yumuşakça aydınlanır. Sesi parça başına bir kez. */
      function yakinMi(p) {
        const hx = BX + (p.dogruYer % N) * P, hy = BY + Math.floor(p.dogruYer / N) * P;
        const y = Math.hypot(p.x - hx, p.y - hy) <= AY.yapisma;
        if (y === !!p.yakin) return;
        p.yakin = y;
        p.c.classList.toggle('yakin', y);
        yerler[p.dogruYer].classList.toggle('yakin', y);
        if (y && !p.yakinSes) { p.yakinSes = true; if (O.Ses) O.Ses.kartUzeri(); }
      }
      function yakinSil(p) { p.yakin = p.yakinSes = false; p.c.classList.remove('yakin'); yerler[p.dogruYer].classList.remove('yakin'); }
      function birak(e) {
        if (!surukle || (e && e.pointerId !== surukle.pid)) return;
        const p = surukle.p;
        surukle = null;
        p.c.classList.remove('tutuldu');
        yakinSil(p);
        const hx = BX + (p.dogruYer % N) * P, hy = BY + Math.floor(p.dogruYer / N) * P;
        if (Math.hypot(p.x - hx, p.y - hy) <= AY.yapisma && api.oynaniyor()) yerlestir(p, hx, hy);
        else { p.aci = Y.rast(-5, 5); konumla(p); if (O.Ses) O.Ses.parcaBirak(); }
      }
      function yerlestir(p, hx, hy) {
        p.x = hx; p.y = hy; p.aci = 0; p.yerinde = true;
        konumla(p);
        p.c.classList.add('yerinde');
        p.c.style.zIndex = 1;
        yerlesen++;
        O.MiniOyun.titre('iyi'); if (O.Ses) O.Ses.parcaOturdu(yerlesen);
        const kr = api.kap.getBoundingClientRect(), r = kap.getBoundingClientRect();
        const z = (kr.width / (api.kap.offsetWidth || 1)) || 1;   // büyük yazı büyütmesi
        api.parilti((r.left - kr.left) / z + (hx + P / 2) * olcek, (r.top - kr.top) / z + (hy + P / 2) * olcek, '#ffd166');
        if (yerlesen === N * N && !bitti) {
          bitti = true;
          tahta.classList.add('tamam');
          kap.classList.add('tamam');
          setTimeout(() => api.bitir(true), 650);
        }
      }
      kap.addEventListener('pointermove', hareket);
      kap.addEventListener('pointerup', birak);
      kap.addEventListener('pointercancel', birak);

      return {
        basla() { kap.classList.add('basladi'); olcekle(); },
        temizle() { window.removeEventListener('resize', olcekle); },
        sureBitti: () => yerlesen === N * N,
        // test ve galeri için
        parcalar: () => parcalar,
        yerlesen: () => yerlesen,
        hepsiniYerlestir(adet) {
          let k = 0;
          for (const p of parcalar) {
            if (p.yerinde) continue;
            if (adet !== undefined && k >= adet) break;
            k++;
            yerlestir(p, BX + (p.dogruYer % N) * P, BY + Math.floor(p.dogruYer / N) * P);
          }
        },
        hedef: (p) => ({ x: BX + (p.dogruYer % N) * P, y: BY + Math.floor(p.dogruYer / N) * P, P }),
      };
    },
  });
})();
