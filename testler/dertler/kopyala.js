/* Dert testleri: kopyala. Her dosya window.DERT_TESTLERI'ne bir işlev ekler; testler.html hepsini çalıştırır. */
(window.DERT_TESTLERI = window.DERT_TESTLERI || []).push(({ ekle, esit, O }) => {
  ekle('Dert kopyala: yığınlar gelir, hedef kadar atılınca biter, sabit işareti kalmaz', () => {
    const D = O.Dertler, M = O.Masaustu, KS = O.Kaos, eski = M.simgeler.slice(), ver = KS.gucVer, pu = KS.puanEkle;
    let puan = 0, guc = 0;
    KS.gucVer = () => { guc++; }; KS.puanEkle = (n) => { puan += n; };
    try {
      M.simgeler.length = 0;
      const d = D.basla('kopyala');
      for (let i = 0; i < 60 * 9 && D.aktif; i++) D.guncelle(1 / 60, 'dalga', 2, 0, false);
      const kopya = M.simgeler.filter((s) => s.kopya);
      if (kopya.length < d.veri.hedef) throw new Error('az kopya geldi: ' + kopya.length);
      esit(/Kopya \(\d+\)/.test(kopya[0].ad), true);
      for (let i = 0; i < d.veri.hedef; i++) D.olay('simgeIndi', kopya[i]);
      D.guncelle(1 / 60, 'dalga', 2, 0, false);
      esit(D.aktif, null); esit(D.ozet.basari, true); esit(guc, 1); esit(puan > 0, true);
      esit(M.simgeler.some((s) => s.sabit), false);
      esit(document.body.classList.contains('dert-var'), false);
    } finally { D.bitir('iptal'); KS.gucVer = ver; KS.puanEkle = pu; M.simgeler.length = 0; eski.forEach((s) => M.simgeler.push(s)); }
  });
});
