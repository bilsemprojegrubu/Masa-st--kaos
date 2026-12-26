/* Dert testleri: elektrik. Her dosya window.DERT_TESTLERI'ne bir işlev ekler; testler.html hepsini çalıştırır. */
(window.DERT_TESTLERI = window.DERT_TESTLERI || []).push(({ ekle, esit, O }) => {
  const D = O.Dertler, M = O.Masaustu, KS = O.Kaos;
  const dene = (is) => () => {
    const eski = M.simgeler.slice(), ver = KS.gucVer, pu = KS.puanEkle, fare = Object.assign({}, M.fare), say = { puan: 0, guc: 0 };
    KS.gucVer = () => { say.guc++; }; KS.puanEkle = (n) => { say.puan += n; };
    try { M.simgeler.length = 0; is(say); }
    finally { D.bitir('iptal'); KS.gucVer = ver; KS.puanEkle = pu; Object.assign(M.fare, fare); M.simgeler.length = 0; eski.forEach((s) => M.simgeler.push(s)); }
  };
  const ilerle = (sn) => { for (let i = 0; i < 60 * sn && D.aktif; i++) D.guncelle(1 / 60, 'dalga', 2, 0, false); };
  const ciz = (d) => { const t = document.createElement('canvas'); t.width = M.W; t.height = M.H; const c = t.getContext('2d'); d.tanim.cizUst(d, c, M.W, M.H); return (x, y) => c.getImageData(Math.round(x), Math.round(y), 1, 1).data[3]; };

  ekle('Dert elektrik: hedef kadar çöp düşünce ışıklar gelir; önemli dosya sayılmaz', dene((say) => {
    const d = D.basla('elektrik'), v = d.veri, tuval = v.tuval;
    if (M.simgeler.length < v.hedef) throw new Error('aranacak çöp az: ' + M.simgeler.length);
    ilerle(3);
    D.olay('simgeIndi', { tur: 'onemli' });
    esit(v.n, 0);
    for (let i = 0; i < v.hedef; i++) D.olay('simgeIndi', { tur: 'normal' });
    ilerle(1);
    esit(D.aktif, null); esit(D.ozet.basari, true); esit(say.guc, 1); esit(say.puan > 0, true);
    esit(tuval.width, 0); esit(v.gozler.length, 0);
    esit(document.body.classList.contains('dert-var'), false);
  }));

  ekle('Dert elektrik: hiçbir şey yapılmazsa süre dolunca elektrik kendiliğinden gelir', dene((say) => {
    const d = D.basla('elektrik');
    ilerle(d.sure - 1); esit(D.aktif === d, true);
    ilerle(2);
    esit(D.aktif, null); esit(D.ozet.basari, false); esit(say.guc, 0); esit(say.puan, 0);
  }));

  ekle('Dert elektrik: fener dokunulan yeri aydınlatır, gerisi karanlık kalır', dene(() => {
    const d = D.basla('elektrik'), x = M.W * 0.2, y = M.H * 0.4;
    ilerle(2);
    esit(!!d.tanim.dokun(d, x, y), false);   // seçim kutusunu engellemez
    ilerle(1.5);
    const a = ciz(d);
    if (a(x, y) > 90) throw new Error('fenerin altı karanlık: ' + a(x, y));
    if (a(M.W * 0.85, M.H * 0.15) < 180) throw new Error('uzak köşe karanlık değil: ' + a(M.W * 0.85, M.H * 0.15));
  }));
});
