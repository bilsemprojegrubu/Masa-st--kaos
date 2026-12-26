/* Dert testleri: kardes. Çöp kutusu testlerde yok; atma (kopus/firlat) taklitle denenir. */
(window.DERT_TESTLERI = window.DERT_TESTLERI || []).push(({ ekle, esit, O }) => {
  const sahne = (is) => {
    const D = O.Dertler, M = O.Masaustu, KS = O.Kaos;
    const sakla = { s: M.simgeler.slice(), gucVer: KS.gucVer, puanEkle: KS.puanEkle, kopus: M.kopus, firlat: M.firlat, Cop: O.Cop, dokunma: M.dokunma };
    const say = { guc: 0, puan: 0, atilan: [] };
    KS.gucVer = () => { say.guc++; }; KS.puanEkle = (n) => { say.puan += n; };
    M.kopus = () => {}; M.dokunma = false;
    M.firlat = (l) => { l.forEach((s) => { say.atilan.push({ sabit: s.sabit, tur: s.tur }); const i = M.simgeler.indexOf(s); if (i >= 0) M.simgeler.splice(i, 1); }); };
    const cop = { x: M.W - 60, y: M.H, h: 80 };
    O.Cop = { kutular: [cop], hedefSec: () => cop, agiz: () => ({ x: cop.x, y: cop.y - 70 }) };
    // bir kare: gelen dosyayı yerine oturt (testte masaüstü döngüsü çalışmıyor)
    const kare = () => {
      M.simgeler.forEach((s) => { if (s.yol) { s.x = s.yol.x1; s.y = s.yol.y1; s.yol = null; s.icerde = true; } });
      D.guncelle(1 / 60, 'dalga', 2, 0, false);
    };
    try { M.simgeler.length = 0; is(D, M, kare, say); } finally {
      D.bitir('iptal');
      KS.gucVer = sakla.gucVer; KS.puanEkle = sakla.puanEkle; M.kopus = sakla.kopus; M.firlat = sakla.firlat; M.dokunma = sakla.dokunma;
      if (sakla.Cop === undefined) delete O.Cop; else O.Cop = sakla.Cop;
      M.simgeler.length = 0; sakla.s.forEach((s) => M.simgeler.push(s));
    }
  };

  ekle('Dert kardes: dosyayı tutunca imlecine dokunulursa bırakır, yeterince kovalanınca pes eder', () => sahne((D, M, kare, say) => {
    const d = D.basla('kardes'), v = d.veri;
    let bosTik = null;
    for (let i = 0; i < 60 * 30 && D.aktif; i++) {
      kare();
      if (D.aktif && v.durum === 'tasi') {
        const s = v.dosya;
        esit(s.sabit, true); esit(s.tur, 'onemli');
        if (bosTik === null) bosTik = D.dokun(v.gx + 400, v.gy + 400);   // uzağa tık seçim kutusuna kalmalı
        esit(D.dokun(v.gx, v.gy), true);
        esit(s.sabit, false); esit(M.simgeler.indexOf(s) >= 0, true);
        esit(D.dokun(v.gx, v.gy), false);   // kaçarken ikinci kez sayılmaz
      }
    }
    esit(bosTik, false); esit(v.kovalanan, v.hedef); esit(D.aktif, null); esit(D.ozet.basari, true); esit(say.guc, 1); esit(say.atilan.length, 0);
  }));

  ekle('Dert kardes: hiçbir şey yapılmazsa sınırlı sayıda dosya gider ve dert hafif biter', () => sahne((D, M, kare, say) => {
    const d = D.basla('kardes');
    for (let i = 0; i < 60 * 40 && D.aktif; i++) kare();
    esit(D.aktif, null); esit(D.ozet.basari, false); esit(say.guc, 0);
    esit(say.atilan.length >= 1 && say.atilan.length <= d.ayar.enCokKayip, true);
    esit(say.atilan.every((s) => s.sabit === false && s.tur === 'onemli'), true);
    esit(M.simgeler.some((s) => s.sabit), false);
  }));

  ekle('Dert kardes: tuttuğu dosya elinden alınırsa takılmaz, iptalde iz kalmaz', () => sahne((D, M, kare) => {
    const d = D.basla('kardes'), v = d.veri, bekle = () => { for (let i = 0; i < 60 * 12 && v.durum !== 'tasi'; i++) kare(); esit(v.durum, 'tasi'); };
    bekle();
    const ilk = v.dosya;
    M.simgeler.splice(M.simgeler.indexOf(ilk), 1);   // oyuncu attı
    kare(); esit(ilk.sabit, false);
    bekle(); esit(v.dosya !== ilk, true);
    D.bitir('iptal');
    esit(D.aktif, null); esit(M.simgeler.some((s) => s.sabit), false); esit(document.body.classList.contains('dert-var'), false);
  }));
});
