/* Dert testleri: patron (dev virüs) */
(window.DERT_TESTLERI = window.DERT_TESTLERI || []).push(({ ekle, esit, O }) => {
  const D = O.Dertler, M = O.Masaustu, KS = O.Kaos;
  /* Masaüstünü boşaltıp derdi çalıştırır, sonra her şeyi eski hâline getirir */
  function ortam(is) {
    const eski = M.simgeler.slice(), ver = KS.gucVer, pu = KS.puanEkle, h = { guc: 0, puan: 0 };
    KS.gucVer = () => { h.guc++; }; KS.puanEkle = (n) => { h.puan += n; };
    h.adim = (n) => { for (let i = 0; i < n && D.aktif; i++) D.guncelle(1 / 60, 'dalga', 2, 0, false); };
    // halkadaki çöplerin n tanesini oyuncu atmış gibi masaüstünden al
    h.at = (n) => { const g = D.aktif.veri.halka.slice(0, n).map((q) => q.s); g.forEach((s) => M.simgeler.splice(M.simgeler.indexOf(s), 1)); return g; };
    try { M.simgeler.length = 0; is(h); } finally {
      D.bitir('iptal'); KS.gucVer = ver; KS.puanEkle = pu;
      M.simgeler.length = 0; eski.forEach((s) => M.simgeler.push(s));
    }
  }

  ekle('Dert dev virüs: çöpleri atılınca başı döner, vurulunca patlar, ödül verir', () => ortam((h) => {
    const d = D.basla('patron'), v = d.veri;
    h.adim(120);
    esit(v.durum, 'kalkan'); esit(v.halka.length >= d.ayar.sersemEsik + 3, true); esit(v.halka.every((q) => q.s.sabit), true);
    esit(d.tanim.dokun(d, v.x, v.y), false);   // kalkanlıyken vurulmaz: üstünden kutu çizilebilir
    let tur = 0;
    while (D.aktif && v.can > 0 && tur++ < 6) {
      const atilan = h.at(v.halka.length - d.ayar.sersemEsik); h.adim(1);
      esit(v.durum, 'sersem'); esit(atilan.every((s) => !s.sabit), true); esit(M.simgeler.some((s) => s.sabit), false);
      for (let i = 0; i < 40 && v.durum === 'sersem'; i++) { esit(d.tanim.dokun(d, v.x, v.y), true); h.adim(12); }
      if (v.can > 0) h.adim(250);   // başı dönmesi bitsin, çöpleri yeniden toplasın
    }
    esit(tur, 2);   // ortalama oyuncu iki baş dönmesinde bitirir
    h.adim(300);
    esit(D.aktif, null); esit(D.ozet.basari, true); esit(h.guc, 1); esit(h.puan >= d.ayar.puan, true);
    esit(M.simgeler.some((s) => s.sabit || s.patron), false);
  }));

  ekle('Dert dev virüs: hiçbir şey yapılmazsa çöpleri bırakıp kaçar', () => ortam((h) => {
    const d = D.basla('patron');
    h.adim(Math.ceil((d.sure + 1) * 60));
    esit(D.aktif, null); esit(D.ozet.basari, false); esit(h.guc, 0);
    esit(M.simgeler.some((s) => s.sabit || s.patron), false); esit(M.simgeler.length <= d.ayar.cember[0], true);
  }));

  ekle('Dert dev virüs: yarıda kesilince iz bırakmaz, önemli dosyayı yakalamaz', () => ortam((h) => {
    const onemli = M.kenardanEkle('kenar', { tur: 'onemli' }); onemli.yol = null; onemli.icerde = true; onemli.x = M.W / 2; onemli.y = M.H / 2;
    const d = D.basla('patron');
    h.adim(100);
    esit(d.veri.halka.length > 0, true); esit(d.veri.halka.some((q) => q.s === onemli), false);
    D.bitir('iptal');
    esit(D.aktif, null); esit(M.simgeler.some((s) => s.sabit || s.patron), false); esit(M.zamanOlcek, 1);
  }));
});
