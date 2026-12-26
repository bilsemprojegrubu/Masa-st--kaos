/* Dert testleri: paylasim. Her dosya window.DERT_TESTLERI'ne bir işlev ekler; testler.html hepsini çalıştırır. */
(window.DERT_TESTLERI = window.DERT_TESTLERI || []).push(({ ekle, esit, O }) => {
  const dene = (is) => {
    const D = O.Dertler, M = O.Masaustu, KS = O.Kaos, eski = M.simgeler.slice(), ver = KS.gucVer, pu = KS.puanEkle;
    KS.gucVer = () => {}; KS.puanEkle = () => {};
    try { M.simgeler.length = 0; is(D, M, (sn) => { for (let i = 0; i < 60 * sn && D.aktif; i++) D.guncelle(1 / 60, 'dalga', 2, 0, false); }); }
    finally { D.bitir('iptal'); KS.gucVer = ver; KS.puanEkle = pu; M.simgeler.length = 0; eski.forEach((s) => M.simgeler.push(s)); }
  };
  const temizMi = (M) => {
    esit(document.querySelectorAll('.dert-pay, .dert-pay-cerceve').length, 0);
    esit(M.simgeler.some((s) => s.sabit || s.payDemet), false);
    esit(document.body.classList.contains('dert-var'), false);
  };

  ekle('Dert paylasim: her tur için yeterince dosya gelir, yalnızca istenen tür sayılır, üç tur bitince atlatılır', () => dene((D, M, gec) => {
    const d = D.basla('paylasim'), v = d.veri;
    v.turlar.slice().forEach((tip, no) => {
      gec(1.8);
      esit(v.tur, no);
      const uygun = M.simgeler.filter((s) => s.tip === tip);
      if (uygun.length < v.hedef) throw new Error(tip + ' az geldi: ' + uygun.length);
      const once = v.atilan;
      D.olay('simgeIndi', M.yeniSimge({ ad: 'deneme.exe' })); D.olay('simgeIndi', M.yeniSimge({ tur: 'onemli', tip }));
      esit(v.atilan, once);
      uygun.slice(0, v.hedef).forEach((s) => { M.simgeler.splice(M.simgeler.indexOf(s), 1); D.olay('simgeIndi', s); });
    });
    gec(2);
    esit(D.aktif, null); esit(D.ozet.basari, true); temizMi(M);
  }));

  ekle('Dert paylasim: hiçbir şey yapılmazsa öğretmen ekrana döner, dert yumuşak biter ve iz kalmaz', () => dene((D, M, gec) => {
    const d = D.basla('paylasim');
    gec(d.sure - 0.8);
    esit(d.veri.dondu, true);
    gec(2);
    esit(D.aktif, null); esit(D.ozet.basari, false); temizMi(M);
  }));

  ekle('Dert paylasim: yarıda kesilince pencere ve simge işaretleri temizlenir', () => dene((D, M, gec) => {
    D.basla('paylasim'); gec(3);
    esit(M.simgeler.some((s) => s.payDemet), true);
    esit(document.querySelectorAll('.dert-pay').length, 1);
    const ucan = M.simgeler.splice(M.simgeler.findIndex((s) => s.payDemet), 1)[0];   // tam o sırada çöpe uçan dosya da serbest kalmalı
    M.ucanlar.push({ s: ucan });
    try { D.bitir('iptal'); } finally { M.ucanlar.pop(); }
    esit(!!(ucan.sabit || ucan.payDemet), false); temizMi(M);
  }));
});
