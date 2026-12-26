/* Dert testleri: pencereler. Pencerelere gerçek tuş olaylarıyla basılır, süre elle ilerletilir. */
(window.DERT_TESTLERI = window.DERT_TESTLERI || []).push(({ ekle, esit, O }) => {
  const D = O.Dertler, KS = O.Kaos, M = O.Masaustu;
  const ilerlet = (sn) => { for (let i = 0; i < 60 * sn && D.aktif; i++) D.guncelle(1 / 60, 'dalga', 2, 0, false); };
  const bas = (el) => el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0 }));
  const pencereSayisi = () => D.katman().querySelectorAll('.dert-pencere').length;
  function sahte(f) {
    const ver = KS.gucVer, pu = KS.puanEkle, cop = O.Cop, s = { puan: 0, guc: 0 };
    KS.gucVer = () => { s.guc++; }; KS.puanEkle = (n) => { s.puan += n; };
    try { f(s); } finally { D.bitir('iptal'); KS.gucVer = ver; KS.puanEkle = pu; O.Cop = cop; }
  }

  ekle('Dert pencereler: çarpıya basınca kapanır, hedef dolunca kalanlar da patlar ve ödül gelir', () => sahte((s) => {
    const d = D.basla('pencereler');
    let bolundu = false;
    for (let i = 0; i < 80 && D.aktif && d.veri.asama === 'oyun'; i++) {
      ilerlet(0.25);
      const p = d.veri.acik[0];
      if (!p) continue;
      const once = d.veri.kapanan, kacacak = p.tur === 'kacak' && !p.kacti;
      bas(p.carpi);
      esit(d.veri.kapanan, once + (kacacak ? 0 : 1));   // kaçak pencere ilk basışta yalnızca zıplar
      if (p.tur === 'bolunen') bolundu = d.veri.acik.filter((x) => x.tur === 'kucuk').length === 2;
    }
    esit(bolundu, true); esit(d.veri.asama, 'zincir');
    ilerlet(3);
    esit(D.aktif, null); esit(D.ozet.basari, true); esit(s.guc, 1); esit(s.puan > d.ayar.puanKapat * d.veri.hedef, true); esit(pencereSayisi(), 0);
  }));

  ekle('Dert pencereler: hiç dokunulmazsa sınırı aşmaz, çöp kutusunu örtmez, el sallayıp gider', () => sahte((s) => {
    const kutu = { x: M.W - 71, y: M.H - 10, w: 82, h: 96 };
    O.Cop = { kutular: [kutu] };
    const bicim = document.createElement('style');   // test sayfası dertler.css'i yüklemez: ölçü burada verilir
    bicim.textContent = '.dert-pencere{position:absolute;width:300px;height:150px}';
    document.head.appendChild(bicim);
    const d = D.basla('pencereler');
    let enCok = 0, ortulu = 0, disari = 0;
    for (let i = 0; i < 400 && D.aktif; i++) {
      ilerlet(0.1);
      enCok = Math.max(enCok, d.veri.acik.length);
      d.veri.acik.forEach((p) => {
        if (p.x + p.w > kutu.x - kutu.w / 2 && p.x < kutu.x + kutu.w / 2 && p.y + p.h > kutu.y - kutu.h && p.y < kutu.y) ortulu++;
        if (p.x < 0 || p.x + p.w > M.W) disari++;
      });
    }
    bicim.remove();
    esit(enCok >= 3 && enCok <= d.ayar.enCok, true); esit(ortulu, 0); esit(disari, 0);
    esit(D.aktif, null); esit(D.ozet.basari, false); esit(s.puan, 0); esit(s.guc, 0); esit(pencereSayisi(), 0);
  }));

  ekle('Dert pencereler: ortada iptal edilince geride pencere ve sınıf kalmaz', () => sahte(() => {
    D.basla('pencereler');
    ilerlet(2);
    esit(pencereSayisi() > 0, true);
    D.bitir('iptal');
    esit(pencereSayisi(), 0); esit(document.body.classList.contains('dert-var'), false);
  }));
});
