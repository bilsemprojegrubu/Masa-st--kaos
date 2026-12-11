/* =====================================================================
   Mini oyun: RİTMİ TUT (çalma_listem.mp3)
   4 kulvardan notalar iner. Nota çizgiye gelince kulvarın tuşuna
   (D F J K) bas ya da kulvara tıkla. Kaçan her nota şarkıyı "bozar";
   bozulma çubuğu dolarsa şarkı tamamen bozulur. Süre bitene kadar
   şarkıyı ayakta tutarsan çalma listen kurtulur.
   Notaların zamanı bir şarkı ölçüsüne (BPM) göre üretilir; vuruşlar
   davul sesiyle duyulur, böylece ritim kulaktan da yakalanır.
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y;
  const GEN = 600, YUK = 340;
  const CIZGI = 286;                 // vuruş çizgisinin y'si
  const RENK = ['#ff5fa2', '#ffd166', '#4cc9f0', '#06d6a0'];
  const KW = GEN / 4;

  /* Şarkıyı (nota listesini) üret */
  function sarkiYap(AY, sure) {
    const vurus = 60 / AY.bpm;
    const notalar = [];
    let kulvar = 1, son = [-9, -9, -9, -9];
    const ekle = (t, k) => {
      if (t > sure - 0.8 || t - son[k] < 0.26) return;
      son[k] = t;
      notalar.push({ t, k, durum: 0 });   // durum: 0 bekliyor, 1 vuruldu, 2 kaçtı
    };
    const bas = AY.dusmeSure + 0.4;
    for (let i = 0; bas + i * vurus < sure - 0.8; i++) {
      const t = bas + i * vurus;
      const ilerleme = t / sure;
      // ilk ölçüler sakin (her 2 vuruşta bir), sonra sıklaşır
      if (ilerleme < 0.18 && i % 2) continue;
      // kulvar "melodi" gibi komşu kulvarlara yürür
      kulvar = Y.sinirla(kulvar + Y.sec([-1, 1, 1, -1, 2, -2, 0]), 0, 3);
      ekle(t, kulvar);
      // ortalarda ara vuruş, sonlarda bazen akor (iki nota birden)
      if (ilerleme > 0.35 && i % 4 === 3) ekle(t + vurus / 2, (kulvar + 2) % 4);
      if (ilerleme > 0.6 && i % 8 === 0) ekle(t, (kulvar + 2) % 4);
    }
    notalar.sort((a, b) => a.t - b.t);
    return notalar;
  }

  O.MiniOyun.kaydet({
    id: 'ritim',
    dosya: 'çalma_listem.mp3',
    karakter: 'hoparlor',
    tehditSes: null,
    kur(api) {
      const AY = api.ayar, MT = api.metin;
      const kap = document.createElement('div');
      kap.className = 'ritim-kap';
      api.kap.appendChild(kap);
      const tv = O.MiniOyun.tuval(kap, GEN, YUK, 'ritim-tuval');
      const notalar = sarkiYap(AY, api.sure);
      const vurus = 60 / AY.bpm;
      let zaman = 0, oynuyor = false, bitti = false;
      let bozulma = 0, gosterilenBozulma = 0;
      let seri = 0, enIyiSeri = 0, vurulan = 0, kacan = 0;
      let sonVurus = -1;
      const basili = [0, 0, 0, 0];          // kulvar parlaması (0–1)
      const yazilar = [];                    // uçan "Harika!" yazıları
      const halkalar = [];
      const tuslar = AY.tuslar.map((k) => k.toLocaleLowerCase('tr-TR'));

      function boz(miktar) {
        bozulma = Y.sinirla(bozulma + miktar, 0, 1);
        api.tehdit(bozulma);
        if (bozulma >= 1 && !bitti && api.oynaniyor()) {
          bitti = true;
          api.bitir(false);
        }
      }

      function yazi(k, metin, renk) {
        yazilar.push({ x: k * KW + KW / 2, y: CIZGI - 34, metin, renk, t: 0 });
      }

      function vur(k) {
        if (!oynuyor || bitti || !api.oynaniyor()) return;
        basili[k] = 1;
        // bu kulvardaki en yakın bekleyen nota
        let en = null, fark = Infinity;
        for (const n of notalar) {
          if (n.k !== k || n.durum) continue;
          const d = Math.abs(n.t - zaman);
          if (d < fark) { fark = d; en = n; }
          if (n.t - zaman > AY.iyi) break;
        }
        if (en && fark <= AY.iyi) {
          const muk = fark <= AY.mukemmel;
          en.durum = 1;
          vurulan++; seri++; enIyiSeri = Math.max(enIyiSeri, seri);
          if (O.Ses) O.Ses.ritimNota(k, muk);
          boz(-AY.vurusOnarma * (muk ? 1.6 : 1));
          yazi(k, muk ? MT.mukemmel : MT.iyi, muk ? '#fff3b0' : '#c9f6ff');
          halkalar.push({ x: k * KW + KW / 2, y: CIZGI, t: 0, renk: RENK[k], buyuk: muk });
          if (muk) {
            const r = tv.c.getBoundingClientRect(), kr = api.kap.getBoundingClientRect();
            api.parilti(r.left - kr.left + (k * KW + KW / 2) / GEN * r.width, r.top - kr.top + CIZGI / YUK * r.height, RENK[k]);
          }
        } else {
          // boşa basış: çok hafif bozulma, ceza yok sayılır kadar küçük
          if (O.Ses) O.Ses.ritimKacir(k);
          boz(AY.kacirmaBozulma * 0.25);
          seri = 0;
        }
      }

      tv.c.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const p = tv.konum(e);
        vur(Y.sinirla(Math.floor(p.x / KW), 0, 3));
      });

      function guncelle(dt) {
        if (!oynuyor) return;
        zaman += dt;
        // davul: her vuruşta (ölçü başı güçlü)
        const v = Math.floor((zaman - AY.dusmeSure - 0.4) / vurus);
        if (v !== sonVurus && v >= -4) {
          sonVurus = v;
          if (O.Ses && !bitti) O.Ses.ritimVurus(((v % 4) + 4) % 4 === 0);
        }
        // kaçan notalar
        for (const n of notalar) {
          if (n.t - zaman > 0) break;
          if (!n.durum && zaman - n.t > AY.iyi) {
            n.durum = 2;
            kacan++; seri = 0;
            if (O.Ses) O.Ses.ritimKacir(n.k);
            yazi(n.k, MT.kacti, '#b9b2e6');
            boz(AY.kacirmaBozulma);
            if (bozulma > 0.5) api.sallan();
          }
        }
        for (let i = 0; i < 4; i++) basili[i] = Math.max(0, basili[i] - dt * 5);
        for (const y of yazilar) y.t += dt;
        while (yazilar.length && yazilar[0].t > 0.7) yazilar.shift();
        for (const h of halkalar) h.t += dt;
        while (halkalar.length && halkalar[0].t > 0.45) halkalar.shift();
      }

      function ciz() {
        const x = tv.x;
        const az = O.Efekt.azaltilmis();
        gosterilenBozulma += (bozulma - gosterilenBozulma) * 0.15;
        const b = gosterilenBozulma;
        const nabiz = oynuyor ? Math.pow(1 - (((zaman - AY.dusmeSure - 0.4) / vurus) % 1 + 1) % 1, 3) : 0;
        x.save();
        x.clearRect(0, 0, GEN, YUK);
        // sahne
        const g = x.createLinearGradient(0, 0, 0, YUK);
        g.addColorStop(0, '#120c3a');
        g.addColorStop(1, '#2a1660');
        x.fillStyle = g;
        x.fillRect(0, 0, GEN, YUK);
        // arka plan ekolayzer çubukları (vuruşla zıplar)
        x.globalAlpha = 0.18;
        for (let i = 0; i < 24; i++) {
          const h = 30 + (Math.sin(i * 1.7 + zaman * 3) * 0.5 + 0.5) * 60 * (0.5 + nabiz * 0.8);
          x.fillStyle = RENK[i % 4];
          x.fillRect(i * 25 + 4, CIZGI - h, 17, h);
        }
        x.globalAlpha = 1;
        // bozulma: görüntü dalgalanır (azaltılmış harekette dalga yok)
        const dalga = az ? 0 : b * 7;
        // kulvarlar
        for (let k = 0; k < 4; k++) {
          const kx = k * KW;
          x.fillStyle = k % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.06)';
          x.fillRect(kx + 2, 0, KW - 4, YUK);
          if (basili[k] > 0) {
            const gg = x.createLinearGradient(0, CIZGI, 0, 0);
            gg.addColorStop(0, RENK[k]);
            gg.addColorStop(1, 'rgba(0,0,0,0)');
            x.globalAlpha = basili[k] * 0.45;
            x.fillStyle = gg;
            x.fillRect(kx + 2, 0, KW - 4, CIZGI);
            x.globalAlpha = 1;
          }
        }
        // vuruş çizgisi
        x.fillStyle = 'rgba(255,255,255,' + (0.35 + nabiz * 0.4) + ')';
        x.fillRect(0, CIZGI - 2, GEN, 4);
        // notalar
        for (const n of notalar) {
          const kalan = n.t - zaman;
          if (kalan > AY.dusmeSure + 0.1) break;
          if (n.durum === 1) continue;
          const y = CIZGI - (kalan / AY.dusmeSure) * (CIZGI + 20);
          if (y > YUK + 30) continue;
          const sap = dalga ? Math.sin(y * 0.05 + zaman * 9) * dalga : 0;
          const cx = n.k * KW + KW / 2 + sap;
          x.globalAlpha = n.durum === 2 ? 0.3 : 1;
          x.fillStyle = n.durum === 2 ? '#6c6690' : RENK[n.k];
          x.shadowColor = RENK[n.k];
          x.shadowBlur = n.durum === 2 || az ? 0 : 12;
          Y.yuvarlakDik(x, cx - 46, y - 13, 92, 26, 13);
          x.fill();
          x.shadowBlur = 0;
          x.fillStyle = 'rgba(255,255,255,0.55)';
          Y.yuvarlakDik(x, cx - 40, y - 10, 80, 8, 4);
          x.fill();
          // küçük nota işareti
          x.fillStyle = 'rgba(30,20,70,0.75)';
          x.beginPath(); x.ellipse(cx - 4, y + 4, 5, 4, -0.4, 0, Math.PI * 2); x.fill();
          x.fillRect(cx, y - 8, 2, 12);
          x.globalAlpha = 1;
        }
        // halkalar
        for (const h of halkalar) {
          const k = h.t / 0.45;
          x.strokeStyle = h.renk;
          x.globalAlpha = 1 - k;
          x.lineWidth = h.buyuk ? 5 : 3;
          x.beginPath(); x.ellipse(h.x, h.y, 30 + k * (h.buyuk ? 70 : 45), 10 + k * 22, 0, 0, Math.PI * 2); x.stroke();
          x.globalAlpha = 1;
        }
        // tuş kapakları
        x.font = '900 18px ' + O.AYARLAR.tema.yaziTipi;
        x.textAlign = 'center'; x.textBaseline = 'middle';
        for (let k = 0; k < 4; k++) {
          const cx = k * KW + KW / 2, bas = basili[k];
          x.fillStyle = bas > 0.3 ? RENK[k] : 'rgba(255,255,255,0.1)';
          Y.yuvarlakDik(x, cx - 22, CIZGI + 14 + bas * 3, 44, 34, 9);
          x.fill();
          x.strokeStyle = RENK[k]; x.lineWidth = 2;
          x.stroke();
          x.fillStyle = bas > 0.3 ? '#1a1240' : '#fff';
          x.fillText(AY.tuslar[k].toLocaleUpperCase('tr-TR'), cx, CIZGI + 31 + bas * 3);
        }
        // uçan yazılar
        x.font = '900 17px ' + O.AYARLAR.tema.yaziTipi;
        for (const y of yazilar) {
          x.globalAlpha = 1 - y.t / 0.7;
          x.fillStyle = y.renk;
          x.fillText(y.metin, y.x, y.y - y.t * 40);
        }
        x.globalAlpha = 1;
        // seri sayacı
        if (seri >= 4) {
          x.font = '900 22px ' + O.AYARLAR.tema.yaziTipi;
          x.fillStyle = '#fff';
          x.globalAlpha = 0.85;
          x.fillText('×' + seri, GEN / 2, 34 + nabiz * 3);
          x.globalAlpha = 1;
        }
        // bozulma: kenarlarda renk kayması ve parazit
        if (b > 0.05) {
          x.globalAlpha = b * 0.5;
          x.fillStyle = '#ff2d6f';
          x.fillRect(0, 0, 4 + b * 10, YUK);
          x.fillStyle = '#2de2ff';
          x.fillRect(GEN - 4 - b * 10, 0, 4 + b * 10, YUK);
          if (!az) {
            x.globalAlpha = b * 0.25;
            x.fillStyle = '#fff';
            for (let i = 0; i < Math.round(b * 14); i++) x.fillRect(Math.random() * GEN, Math.random() * YUK, 20 + Math.random() * 60, 2);
          }
          x.globalAlpha = 1;
        }
        x.restore();
      }

      return {
        basla() { oynuyor = true; },
        guncelle,
        ciz,
        tus(e) {
          if (e.repeat) return;
          const i = tuslar.indexOf(e.key.toLocaleLowerCase('tr-TR'));
          if (i >= 0) { e.preventDefault(); vur(i); }
        },
        sureBitti: () => bozulma < 1,
        // test ve galeri için
        notalar: () => notalar,
        zaman: () => zaman,
        vur,
        bozulma: () => bozulma,
        istatistik: () => ({ vurulan, kacan, enIyiSeri, toplam: notalar.length }),
        otomatikCal(oran) {
          // çizgiye gelen notaları "oran" olasılıkla vurur
          for (const n of notalar) if (!n.durum && Math.abs(n.t - zaman) < 0.03 && Math.random() < oran) vur(n.k);
        },
      };
    },
  });
})();
