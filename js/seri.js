/* SERİ: ara vermeden atılan çöpler toplanır, çöp kutusunun yanında sayılır, basamaklarda kutlanır.
   Üç modda da ortaktır (Kaos, Fırtına, Serbest). Yalnızca his: sayaç, tizleşen merdiven, kutlama. Puan vermez. */
(function () {
  'use strict';
  const O = window.Oyun, A = O.AYARLAR, Y = O.Y;
  const SR = O.Seri = { n: 0, atis: 0, t: 0, pop: 0, kalan: 0, basamak: A.seri.basamak.kaos };

  /* Oyun başlarken: hangi modun basamakları kullanılacak */
  SR.basla = function (mod) { SR.bitir(); SR.basamak = A.seri.basamak[mod]; };
  SR.bitir = function () { SR.n = SR.atis = SR.t = SR.pop = SR.kalan = 0; if (O.Ses) O.Ses.merdivenBas = 0; };

  /* Bir atış çöpe indi. komboY: aynı anda kombo yazısı çıktıysa onun yüksekliği, yoksa null */
  SR.ekle = function (adet, komboY) {
    const once = SR.n;
    SR.n += adet; SR.atis++; SR.t = A.seri.sure; SR.kalan = 1; SR.pop = 1;
    if (O.Ses) O.Ses.merdivenBas = SR.atis;
    let yeni = -1;
    SR.basamak.forEach((b, i) => { if (once < b && SR.n >= b) yeni = i; });
    // tek atışla geçilen basamak kutlanmaz: onu zaten kombo kutluyor, seri en az iki atıştır
    if (yeni >= 0 && SR.atis > 1) SR.kutla(yeni, komboY);
  };

  /* Süre akar. bekle: oyuncunun elinde olmayan bekleme (mola, havadaki çöp...) sırasında süre durur */
  SR.guncelle = function (dt, bekle) {
    SR.pop = Math.max(0, SR.pop - dt * 5);
    if (!SR.n || bekle) return;
    SR.t -= dt; SR.kalan = Y.sinirla(SR.t / A.seri.sure, 0, 1);
    if (SR.t <= 0) SR.bitir();
  };
  /* Fırtına'nın kendi seri süresi var (puan çarpanı): sayaç onu izler */
  SR.izle = function (dt, kalan) {
    SR.pop = Math.max(0, SR.pop - dt * 5);
    if (kalan > 0) SR.kalan = Math.min(1, kalan); else if (SR.n) SR.bitir();
  };
  SR.titre = function () { O.Efekt.titre(A.seri.titresim[0]); };

  SR.kutla = function (i, komboY) {
    const M = O.Masaustu, E = O.Efekt, MT = O.METIN, cop = O.Cop.kutular[0];
    if (!cop) return;
    const a = O.Cop.agiz(cop), k = Math.min(3, i), renk = A.tema.kombo[k];
    // aynı anda kombo yazısı da çıktıysa ekranın öbür yarısına yaz: üst üste binmesinler
    const y = M.H * (typeof komboY === 'number' && komboY < M.H * 0.5 ? 0.66 : 0.28);
    E.yazi(MT.seri + ' ' + Y.sayi(SR.n || SR.basamak[i]), M.W / 2, y, { boyut: (30 + k * 7) * Math.min(1.25, M.olcek), renk, sure: 1.1, vy: -26, alt: MT.seriSozleri[Math.min(i, MT.seriSozleri.length - 1)] });
    E.halka(a.x, a.y, { r1: 90 + k * 30, sure: 0.5, renk, kalinlik: 4 });
    E.konfeti(a.x, a.y, 18 + k * 16, { yayilma: 1.1 });
    E.sars(0.1 + k * 0.05);
    E.titre(A.seri.titresim[1]);
    cop.mutlu = Math.max(cop.mutlu, 0.7 + k * 0.3); cop.zipla.h -= (90 + k * 40) * M.olcek; cop.olY.h += 1.5 + k * 0.5;
    if (O.Ses) O.Ses.kombo(Math.min(2, i), E.pan(a.x));
  };

  /* Çöp kutusunun yanındaki sayaç ve azalan süre çizgisi */
  SR.ciz = function (c) {
    const M = O.Masaustu, cop = O.Cop.kutular[0], etiket = O.METIN.seri;
    if (!cop || SR.n < A.seri.goster) return;
    let i = -1; SR.basamak.forEach((b, j) => { if (SR.n >= b) i = j; });
    const o = Math.min(1.25, M.olcek), sayi = Y.sayi(SR.n), kalan = SR.kalan;
    const x = cop.x + (cop.x > M.W / 2 ? -1 : 1) * (cop.w * 0.62 + 44 * o), y = cop.y - cop.h * 0.42, g = 58 * o;
    c.save();
    c.translate(x, y); c.globalAlpha = Math.min(1, 0.35 + kalan * 1.6);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(12,32,64,0.85)'; c.fillStyle = '#ffffff';
    c.font = '700 ' + 14 * o + 'px ' + A.tema.yaziTipi; c.lineWidth = 3.5;
    c.strokeText(etiket, 0, -25 * o); c.fillText(etiket, 0, -25 * o);
    c.save();
    // dört ve daha çok basamaklı sayı çöp kutusuna taşmasın
    const s = (1 + (O.Efekt.azaltilmis() ? 0 : SR.pop * 0.28)) * (sayi.length > 3 ? 0.8 : 1); c.scale(s, s);
    c.font = '800 ' + (28 + Math.max(0, Math.min(3, i)) * 3) * o + 'px ' + A.tema.yaziTipi; c.lineWidth = 5;
    c.fillStyle = i >= 0 ? A.tema.kombo[Math.min(3, i)] : '#ffffff';
    c.strokeText(sayi, 0, 0); c.fillText(sayi, 0, 0);
    c.restore();
    c.fillStyle = 'rgba(12,32,64,0.55)'; Y.yuvarlakDik(c, -g / 2, 21 * o, g, 5 * o, 2.5 * o); c.fill();
    if (kalan > 0.04) { c.fillStyle = '#ffffff'; Y.yuvarlakDik(c, -g / 2, 21 * o, g * kalan, 5 * o, Math.min(2.5 * o, g * kalan / 2)); c.fill(); }
    c.restore();
  };
})();
