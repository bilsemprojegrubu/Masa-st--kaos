/* =====================================================================
   Masaüstü Kaosu – BAŞARIMLAR
   Olayları dinler, koşulları kontrol eder, kutlar ve Başarımlar ekranını çizer.
   Tanımlar data/basarimlar.js, sayılar ayarlar.js → basarim, metinler metinler.js → basarim.
   Kural: hiçbir başarım her gün girmeyi ya da aralıksız uzun oynamayı ödüllendirmez.
   Geliştirici modunda kazanılan başarımlar çevrimiçi sayaca ASLA gönderilmez (Aşama 11).
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const Y = O.Y, A = O.AYARLAR.basarim, MT = () => O.METIN.basarim;
  const B = O.Basarim = { kuyruk: [], oturum: { klasor: 0, kazanilan: 0 }, olaylar: [] };

  const veri = () => O.Kayit.veri;
  const kayit = () => veri().basarim;
  const tanim = (id) => O.BASARIMLAR.find((b) => b.id === id);

  B.kazanildi = (id) => !!kayit().kazanilan[id];
  B.sayi = () => Object.keys(kayit().kazanilan).filter(tanim).length;
  B.toplam = () => O.BASARIMLAR.length;
  /* Adlı ya da adsız hitap: ad yoksa ", {ad}" / "{ad}, " kısmı atılır */
  function hit(m) {
    if (O.Kullanici.var()) return O.Kullanici.hitap(m);
    return m.replace(/,? ?\{ad\}[,!]?/, (x) => (x.slice(-1) === '!' ? '!' : '')).replace(/^\s+/, '').replace(/^bir/, 'Bir');
  }
  const sayac = (ad) => kayit().sayac[ad] || 0;
  const sayacYaz = (ad, d) => { kayit().sayac[ad] = d; };

  /* Başarımı ver (bir kez). Galeri/test sırasında ödül gerçek kayda zaten sahte anahtarla yazılır. */
  B.ver = function (id) {
    const t = tanim(id);
    if (!t || B.kazanildi(id)) return false;
    if (O.Kayit.veri.ayarlar.rahatMod === true) return false;   // Rahat mod açıkken başarım kazanılmaz (kolaylaştırılmış oyun sayılmaz)
    if (O.Cekirdek && O.Cekirdek.durum === 'oyun' && O.Cekirdek.rahatKullanildi) return false;   // oyun ortasında kapatmak da kurtarmaz
    kayit().kazanilan[id] = { t: Date.now(), sira: null, toplam: null, gelistirici: !!(O.Gelistirici && O.Gelistirici.aktif) };
    B.oturum.kazanilan++;
    O.Kayit.kaydet();
    if (O.Sayac) O.Sayac.bildir(id); // çevrimiçi sıra (ayar boşsa/geliştirici modundaysa hiçbir şey olmaz)
    B.kuyruk.push(id);
    B.olaylar.forEach((f) => { try { f(id); } catch (e) { /* */ } });
    B.kuyrukIsle();
    return true;
  };

  /* Sıra bilgisi (çevrimiçi sayaç Aşama 11'de bunu çağırır) */
  B.siraYaz = function (id, sira, toplam) {
    const k = kayit().kazanilan[id]; if (!k) return;
    k.sira = sira; k.toplam = toplam; O.Kayit.kaydet();
  };

  /* ---------- Koşullar ---------- */
  const toplamCop = () => O.Kayit.toplamCop();
  function toplamKontrol() {
    const t = toplamCop();
    if (t >= 10000) B.ver('toplam10k');
    if (t >= 100000) B.ver('toplam100k');
    if (t >= 1000000) B.ver('toplam1m');
    B.ipucu('toplam10k', t, 10000); B.ipucu('toplam100k', t, 100000); B.ipucu('toplam1m', t, 1000000);
  }

  B.bolum = { onemli: false, odev: 0 };

  B.olay = function (ad, v) {
    v = v || {};
    const k = veri().kaos, s = kayit().sayac;
    switch (ad) {
      case 'bosKutu': B.ver('bosKutu'); break;
      case 'kutu':
        if (v.yakalanan >= 100) B.ver('mukemmelYuz');
        break;
      case 'zincir':
        B.oturum.klasor += v.inen || 0;
        if (v.inen >= 10) B.ver('kombo10');
        if (v.inen >= 50) B.ver('komboUstasi');
        if (v.inen >= 1000) B.ver('tekVurusBin');
        B.ipucu('komboUstasi', v.inen, 50, A.ipucuKalanKombo);
        toplamKontrol();
        break;
      case 'serbestBitti':
        B.ver('ilkTemizlik');
        if (v.sayi === 1 && !v.sonsuz) B.ver('minimalist');
        toplamKontrol();
        break;
      case 'bolumKaybedildi': sayacYaz('temizSeri', 0); break;   // bölüm kaybedilince "Temiz Eller" serisi sıfırlanır
      case 'bolumBasladi': B.bolum = { onemli: false, odev: 0 }; break;
      case 'onemliAtildi':
        B.bolum.onemli = true; sayacYaz('temizSeri', 0);
        if (v.dosya === 'ödev.docx' && ++B.bolum.odev >= A.odevDusmaniSayisi) B.ver('odevDusmani');
        break;
      case 'virusCopte':
        sayacYaz('virusCopte', sayac('virusCopte') + 1);
        if (sayac('virusCopte') >= A.virusSeverSayisi) B.ver('virusSeven');
        break;
      case 'virusPatlat':
        if (k.istatistik.patlatilanVirus >= A.virusAvcisiSayisi) B.ver('virusAvcisi');
        B.ipucu('virusAvcisi', k.istatistik.patlatilanVirus, A.virusAvcisiSayisi);
        break;
      case 'bolumBitti':
        B.ver('ilkBolum');
        if (v.bolum >= 10) B.ver('bolum10');
        if (v.bolum >= 25) B.ver('bolum25');
        if (v.doluluk !== undefined && v.doluluk >= A.kilpayiDoluluk) B.ver('kilpayi');
        if (!B.bolum.onemli) {
          sayacYaz('temizSeri', sayac('temizSeri') + 1);
          if (sayac('temizSeri') >= A.temizSeriSayisi) B.ver('temizEller');
        } else sayacYaz('temizSeri', 0);
        toplamKontrol();
        break;
      case 'miniBitti': {
        if (v.basarili) {
          B.ver('ilkKurtarma');
          if (v.id === 'foto' && v.sure !== undefined && v.sure <= A.ressamSure) B.ver('ustaRessam');
          if (v.id === 'odev' && v.dogru >= 3 && v.sure !== undefined && v.sure <= A.odevCanavariSure) B.ver('odevCanavari');
          if (O.MiniOyun && O.MiniOyun.kimlikler) {
            const hepsi = O.MiniOyun.kimlikler().filter((id) => id !== 'gunluk'); // günlük.txt geç açılır, şart değil
            if (hepsi.length && hepsi.every((id) => (k.mini.kazanilan[id] || 0) > 0)) B.ver('herSeyiDenedim');
          }
        } else if (v.id === 'foto') {
          sayacYaz('anneYakalan', sayac('anneYakalan') + 1);
          if (sayac('anneYakalan') >= A.anneSayisi) B.ver('anneGeliyor');
        }
        break;
      }
      case 'firtinaPatlama':
        B.ver('firtinaBomba');
        if (v.zincir >= A.firtinaZincir) B.ver('firtinaZincir');
        break;
      case 'firtinaSeviye': if (v.seviye >= A.firtinaSeviye) B.ver('firtinaSeviye'); break;
      case 'firtinaBitti':
        if (v.madalya >= 2) B.ver('firtinaAltin');
        if (v.madalya >= 3) B.ver('firtinaElmas');
        toplamKontrol();
        break;
      case 'sinavGecildi': B.ver('sonSinav'); break;
      case 'sinirsizAlindi': B.ver('sinirsiz'); break;
      case 'satinAlindi': B.ver('ilkAlisveris'); break;
      case 'dogus':
        B.ver('ilkYenidenBaslat');
        if (v.sayi >= A.seriDogusSayisi) B.ver('seriYenidenBaslatici');
        break;
      case 'zincirTamam':
        B.ver('kararli');
        sayacYaz('zincirTamam', sayac('zincirTamam') + 1);
        // zincir sayısı doğuş sayısıyla aynı olduğundan, "On Canlı" ile aynı anda çıkmasın: o kazanıldıktan sonraki tamamlamada verilir
        if (sayac('zincirTamam') >= A.zincir10Sayisi && B.kazanildi('seriYenidenBaslatici')) B.ver('biktimAmaYaptim');
        break;
      case 'zincirSonHayir': B.ver('sonAndaVazgectim'); break;
    }
  };

  /* ---------- Yaklaşma ipucu: her başarım için yalnızca bir kez ---------- */
  B.ipucu = function (id, simdi, hedef, kalan) {
    if (B.kazanildi(id)) return;
    const t = tanim(id); if (!t || t.gizli) return;
    const ip = kayit().sayac.ipucu || (kayit().sayac.ipucu = {});
    if (ip[id]) return;
    const fark = hedef - simdi;
    const esik = kalan !== undefined ? kalan : Math.max(1, Math.round(hedef * A.ipucuKalan));
    if (fark <= 0 || fark > esik) return;
    ip[id] = true; O.Kayit.kaydet();
    B.kuyruk.push({ ipucu: id, fark });
    B.kuyrukIsle();
  };

  /* ---------- Kutlama kuyruğu ---------- */
  function bekle() {
    if (O.MiniOyun && O.MiniOyun.aktif) return true;
    if (O.Firtina && O.Firtina.aktif) return true;   // Fırtına'da kart pili örter: adı el sonu ekranında yazar, kart menüde çıkar
    if (O.Kaos && O.Kaos.bitti) return true;         // bölüm özeti, mağaza ve kayıp ekranı: kart sıradaki bölümde çıkar
    if (O.Serbest && O.Serbest.bitti) return true;   // bitiş gösterisi bölünmesin
    const e = O.Arayuz && O.Arayuz.acikEkran;
    return !!(e && ['magaza', 'bolumsonu', 'bolumkaybi', 'bitis', 'zincir', 'kalici', 'karsilama', 'paylas', 'meydan'].indexOf(e) >= 0);
  }
  let zamanlayici = null, gosteriliyor = false;
  B.kuyrukIsle = function () {
    if (zamanlayici || !B.kuyruk.length) return;
    zamanlayici = setInterval(() => {
      if (gosteriliyor || bekle()) return;
      const x = B.kuyruk.shift();
      if (!x) { clearInterval(zamanlayici); zamanlayici = null; return; }
      if (typeof x === 'string') B.kutla(x); else B.ipucuGoster(x);
    }, 400);
  };

  B.ipucuGoster = function (x) {
    const t = tanim(x.ipucu); if (!t) return;
    O.Arayuz.afis(Y.doldur(MT().ipucu, { ad: t.ad, kalan: Y.sayi(x.fark) }), '', { sinif: 'afis-basarim-ipucu', sure: 2600 });
    if (O.Ses && O.Ses.basarimIpucu) O.Ses.basarimIpucu();
  };

  B.rozetSvg = function (nad, ikon, soluk) {
    const n = O.NADIRLIK[nad];
    const NS = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('class', 'rozet-svg'); s.setAttribute('aria-hidden', 'true');
    const yol = { daire: 'M24 4a20 20 0 1 1 0 40 20 20 0 0 1 0-40z', elmas: 'M24 3L43 24 24 45 5 24z', altigen: 'M24 3l18 10.5v21L24 45 6 34.5v-21z', yildiz: 'M24 3l6.2 13.4 14.6 1.7-10.8 10 2.9 14.5L24 35.4 11.1 42.6 14 28.1 3.2 18.1l14.6-1.7z' }[n.sekil];
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', yol);
    p.setAttribute('fill', soluk ? '#cfcabd' : n.renk); p.setAttribute('stroke', soluk ? '#b5b1a7' : 'rgba(0,0,0,0.28)'); p.setAttribute('stroke-width', '1.6'); p.setAttribute('stroke-linejoin', 'round');
    s.appendChild(p);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('x', '24'); t.setAttribute('y', '30'); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-weight', '700'); t.setAttribute('fill', '#1d1c1a');
    const damga = ikon || '★';   // damga: en çok 4 karakter
    t.setAttribute('font-size', String([0, 19, 16, 12, 10][Math.min(4, damga.length)]));
    t.textContent = damga; s.appendChild(t);
    return s;
  };

  /* Sıra satırı: sıra bilinmiyorsa boş döner (bekleme/internetsiz durumunu B.siraDurumu söyler) */
  B.siraMetni = function (id) {
    const k = kayit().kazanilan[id];
    if (!k || !k.sira) return '';
    const kal = k.sira === 1 ? MT().siraIlk : k.sira <= 10 ? MT().siraOncu : '';
    const yuz = O.Sayac ? O.Sayac.yuzde(k.sira, k.toplam) : '';
    return (kal ? kal + ' ' : '') + (Y.doldur(MT().siraSatiri, { toplam: Y.sayi(k.toplam || 0), sira: Y.sayi(k.sira) })) + (yuz ? Y.doldur(MT().siraYuzde, { yuzde: yuz }) : '');
  };
  /* Sıra yoksa neden yok? 'bekliyor' (servis var, sıra gelecek) ya da '' (sayaç kapalı ya da izin yok) */
  B.siraDurumu = function (id) {
    const k = kayit().kazanilan[id];
    if (!k || k.sira || k.gelistirici) return '';
    return O.Sayac && O.Sayac.ayarli() && O.Sayac.izin() === 'evet' ? 'bekliyor' : '';
  };

  /* Sıraya göre çerçeve sınıfı: ilk / öncü / ilk 100 */
  B.siraSinifi = function (el, sira) {
    ['sira-ilk', 'sira-oncu', 'sira-cerceve'].forEach((c) => el.classList.remove(c));
    const s = O.Sayac ? O.Sayac.sinif(sira) : '';
    if (s) el.classList.add('sira-' + s);
  };
  /* Sıra GELİNCE ek kutlama: 1. kişi en abartılısı, ilk 10 öncü, ilk 100 sade. kartGitti: kart kapandıysa afişle haber ver */
  B.siraKutla = function (id, sira, kartGitti) {
    const s = O.Sayac ? O.Sayac.sinif(sira) : '';
    if (!s) return;
    const w = window.innerWidth, h = window.innerHeight;
    const az = O.Efekt && O.Efekt.azaltilmis();
    if (s === 'ilk') {
      O.Arayuz.afis(MT().dunyadaIlk, hit(MT().dunyadaIlkAlt), { sinif: 'afis-rekor afis-dunyada-ilk', sure: 4200 });
      if (O.Ses && O.Ses.basarim) O.Ses.basarim('efsanevi');
      if (O.Efekt && !az) { O.Efekt.konfeti(w / 2, h * 0.3, 320); O.Efekt.fisek(w * 0.25, h * 0.3); O.Efekt.fisek(w * 0.75, h * 0.3); O.Efekt.halka(w / 2, h * 0.3, {}); }
    } else if (s === 'oncu') {
      O.Arayuz.afis(MT().oncuAfis, '', { sinif: 'afis-rekor', sure: 3000 });
      if (O.Ses && O.Ses.yeniRekor) O.Ses.yeniRekor();
      if (O.Efekt && !az) O.Efekt.konfeti(w / 2, h * 0.3, 160);
    } else if (kartGitti) {
      O.Arayuz.afis(MT().siraCerceve, '', { sinif: 'afis-ozet', sure: 2400 });
    }
  };

  B.kutla = function (id) {
    const t = tanim(id); if (!t) return;
    const n = O.NADIRLIK[t.nadirlik];
    const kap = document.getElementById('basarimKutlama') || (() => { const d = document.createElement('div'); d.id = 'basarimKutlama'; d.setAttribute('aria-live', 'polite'); document.body.appendChild(d); return d; })();
    const el = document.createElement('div'); el.className = 'basarim-kart nad-' + t.nadirlik;
    el.style.setProperty('--nad', n.renk);
    el.appendChild(B.rozetSvg(t.nadirlik, t.ikon));
    const g = document.createElement('div'); g.className = 'bk-govde';
    const ust = document.createElement('div'); ust.className = 'bk-ust'; ust.textContent = MT().kazanildi + ' · ' + MT().nadirlik[t.nadirlik];
    const ad = document.createElement('b'); ad.className = 'bk-ad'; ad.textContent = t.ad;
    const ac = document.createElement('div'); ac.className = 'bk-ac'; ac.textContent = t.aciklama;
    g.appendChild(ust); g.appendChild(ad); g.appendChild(ac);
    const sira = B.siraMetni(id);
    const durum = sira ? '' : B.siraDurumu(id);
    let sr = null;
    if (sira || durum) { sr = document.createElement('div'); sr.className = 'bk-sira'; sr.textContent = sira || (O.Sayac && O.Sayac.acik() ? MT().siraHesaplaniyor : MT().siraBekliyor); g.appendChild(sr); }
    if (sira) B.siraSinifi(el, kayit().kazanilan[id].sira);
    if (O.Paylas) { const kz = kayit().kazanilan[id] || {}; g.appendChild(O.Paylas.tusYap({ tip: 'b', id: id, sira: kz.sira, toplam: kz.toplam }, t.nadirlik !== 'siradan')); }
    el.appendChild(g); kap.appendChild(el);
    if (durum && O.Sayac && O.Sayac.acik()) {
      O.Sayac.siraGelince(id, (d) => {
        if (!d) { if (sr && sr.isConnected) sr.textContent = MT().siraBekliyor; return; }
        if (sr && sr.isConnected) { sr.textContent = B.siraMetni(id); sr.classList.remove('pop'); void sr.offsetWidth; sr.classList.add('pop'); B.siraSinifi(el, d.sira); }
        B.siraKutla(id, d.sira, !(sr && sr.isConnected));
      });
    }
    gosteriliyor = true;
    const sure = (A.kartSure[t.nadirlik] || 3) * 1000;
    requestAnimationFrame(() => el.classList.add('gel'));
    if (O.Ses && O.Ses.basarim) O.Ses.basarim(t.nadirlik);
    const adet = A.konfeti[t.nadirlik] || 0;
    if (adet && O.Efekt && !O.Efekt.azaltilmis()) {
      const w = window.innerWidth;
      O.Efekt.konfeti(w / 2, 90, adet);
      if (t.nadirlik === 'efsanevi') O.Efekt.fisek(w * 0.3, 160), O.Efekt.fisek(w * 0.7, 160);
    }
    setTimeout(() => { el.classList.remove('gel'); el.classList.add('git'); }, sure);
    setTimeout(() => { el.remove(); gosteriliyor = false; }, sure + 600);
  };

  /* ---------- Yeni rekor patlaması ---------- */
  B.rekor = function (sessiz) {
    const w = window.innerWidth, h = window.innerHeight;
    O.Arayuz.afis(hit(MT().rekor), '', { sinif: 'afis-rekor', sure: 2400 });
    if (O.Efekt && !O.Efekt.azaltilmis()) { O.Efekt.konfeti(w / 2, h * 0.3, 90); O.Efekt.halka(w / 2, h * 0.3, {}); }
    if (!sessiz && O.Ses) O.Ses.yeniRekor();
  };

  /* ---------- Oturum özeti (menüye dönünce) ---------- */
  B.oturumOzeti = function () {
    const o = B.oturum;
    if (o.klasor >= A.oturumOzetMinKlasor) {
      const kaz = o.kazanilan;
      const m = Y.doldur(kaz > 0 ? MT().ozetKazandi : MT().ozet, { klasor: Y.sayi(o.klasor), basarim: kaz });
      setTimeout(() => O.Arayuz.afis(hit(m), '', { sinif: 'afis-ozet', sure: 3600 }), 700);
    }
    o.klasor = 0; o.kazanilan = 0;
  };

  /* ---------- Mola hatırlatıcısı: aralıksız uzun oynamayı ödüllendirmek yerine nazikçe uyarır ---------- */
  const mola = { sn: 0, ara: 0, son: 0 };
  B.molaKur = function () {
    setInterval(() => {
      if (!veri().ayarlar.molaHatirlat) return;
      if (O.Cekirdek.oynaniyor && O.Cekirdek.oynaniyor()) { mola.sn += 5; mola.ara = 0; }
      else { mola.ara += 5; if (mola.ara >= A.molaSifirlaDakika * 60) { mola.sn = 0; mola.son = 0; } }
      if (mola.sn - mola.son >= (mola.son ? A.molaTekrarDakika : A.molaDakika) * 60) { mola.son = mola.sn; B.molaGoster(); }
    }, 5000);
  };
  /* Soru kartı ya da mini oyun açıkken araya girmez: işi, ekran boşalınca yapar */
  B.sakinken = function (is, uygun) {
    const mesgul = () => (O.MiniOyun && O.MiniOyun.aktif) || document.querySelector('.geri-soru') || (uygun && !uygun());
    if (!mesgul()) { is(); return; }
    const z = setInterval(() => { if (!mesgul()) { clearInterval(z); is(); } }, 700);
  };
  B.molaGoster = () => B.sakinken(molaCiz);
  function molaCiz() {
    const kap = document.getElementById('basarimKutlama') || document.body;
    const el = document.createElement('div'); el.className = 'mola-toast';
    el.setAttribute('role', 'status');
    const y = document.createElement('span'); y.textContent = hit(MT().mola);
    const t = document.createElement('button'); t.className = 'tus tus-kucuk'; t.textContent = MT().molaTamam;
    t.addEventListener('click', () => el.remove());
    el.appendChild(y); el.appendChild(t); kap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('gel'));
    setTimeout(() => el.remove(), 20000);
  }

  /* ---------- Başarımlar ekranı ---------- */
  B.ekranKur = function () {
    if (document.getElementById('ekran-basarimlar')) return;
    const el = (t, c, m) => { const e = document.createElement(t); if (c) e.className = c; if (m !== undefined) e.textContent = m; return e; };
    const ek = el('section', 'ekran pencereli basarim-ekran'); ek.id = 'ekran-basarimlar'; ek.setAttribute('aria-hidden', 'true');
    const pen = el('div', 'pencere basarim-pencere'); pen.setAttribute('role', 'dialog'); pen.setAttribute('aria-modal', 'true');
    const bas = el('div', 'pencere-baslik'); bas.appendChild(O.Ikon.yap('basarim', 'pb-ikon')); bas.appendChild(el('span', '', MT().baslik));
    pen.appendChild(bas);   // düğmeleri pencere.js ekler
    const ic = el('div', 'pencere-icerik basarim-icerik');
    const ilerle = el('div', 'basarim-ilerleme'); const yaz = el('b', 'bi-yazi'); const cubuk = el('div', 'bi-cubuk'); const dolu = el('i'); cubuk.appendChild(dolu);
    ilerle.appendChild(yaz); ilerle.appendChild(cubuk); ic.appendChild(ilerle);
    const liste = el('div', 'basarim-liste'); liste.id = 'basarimListe'; ic.appendChild(liste);
    pen.appendChild(ic); ek.appendChild(pen); document.body.appendChild(ek);
    B._yenile = function () {
      liste.textContent = '';
      const n = B.sayi();
      yaz.textContent = Y.doldur(MT().ilerleme, { n: n, m: B.toplam() });
      dolu.style.width = (100 * n / B.toplam()) + '%';
      const sirali = O.BASARIMLAR.slice().sort((a, b) => (B.kazanildi(b.id) - B.kazanildi(a.id)) || (O.NADIRLIK[a.nadirlik].sira - O.NADIRLIK[b.nadirlik].sira));
      sirali.forEach((t) => {
        const kz = kayit().kazanilan[t.id];
        const gizli = t.gizli && !kz;
        const satir = el('div', 'basarim-satir' + (kz ? ' kazanildi nad-' + t.nadirlik : ' kilitli'));
        satir.style.setProperty('--nad', O.NADIRLIK[t.nadirlik].renk);
        satir.appendChild(B.rozetSvg(t.nadirlik, gizli ? '?' : t.ikon, !kz));
        const g = el('div', 'bs-govde');
        g.appendChild(el('b', 'bs-ad', gizli ? MT().gizliAd : t.ad));
        g.appendChild(el('div', 'bs-ac', gizli ? MT().gizliAciklama : t.aciklama));
        const alt = [t.nadirlik !== 'siradan' && MT().nadirlik[t.nadirlik], kz && new Date(kz.t).toLocaleDateString('tr-TR')].filter(Boolean).join(' · ');   // "Sıradan" yazılmaz
        if (alt) g.appendChild(el('div', 'bs-alt', alt));
        const sira = kz ? B.siraMetni(t.id) : ''; if (sira) g.appendChild(el('div', 'bs-sira', sira));
        else if (kz && B.siraDurumu(t.id)) g.appendChild(el('div', 'bs-sira bs-bekliyor', MT().siraBekliyor));
        const il = !kz && !gizli && B.ilerleme(t);
        if (il) {
          const kutu = el('div', 'bs-ilerleme'), cizgi = el('div', 'bi-cubuk'), d = el('i');
          d.style.width = Math.max(2, 100 * il.n / il.m) + '%'; cizgi.setAttribute('aria-hidden', 'true'); cizgi.appendChild(d);
          kutu.append(cizgi, el('span', '', il.n.toLocaleString('tr-TR') + ' / ' + il.m.toLocaleString('tr-TR'))); g.appendChild(kutu);
        }
        if (kz && O.Paylas) g.appendChild(O.Paylas.tusYap({ tip: 'b', id: t.id, sira: kz.sira, toplam: kz.toplam }, false));
        satir.appendChild(g); liste.appendChild(satir);
      });
    };
  };
  /* Kilitli başarımda "ne kadar kaldı": yalnız kayıtta sayısı tutulanlar. Hiç başlanmamışsa çubuk çıkmaz. */
  const enKombo = () => Math.max(O.Kayit.veri.kaos.istatistik.enBuyukKombo || 0, O.Kayit.veri.serbest.enBuyukKombo || 0);
  const ILERLEME = {
    toplam10k: () => O.Kayit.toplamCop(), toplam100k: () => O.Kayit.toplamCop(), toplam1m: () => O.Kayit.toplamCop(),
    kombo10: enKombo, komboUstasi: enKombo, tekVurusBin: enKombo,
    temizEller: () => sayac('temizSeri'), virusAvcisi: () => O.Kayit.veri.kaos.istatistik.patlatilanVirus,
    firtinaSeviye: () => (O.Kayit.veri.firtina || {}).enSeviye,
    seriYenidenBaslatici: () => (O.Kayit.veri.kaos.dogus || {}).sayi,
  };
  B.ilerleme = function (t) {
    const n = ILERLEME[t.id] && t.hedef ? Math.floor(ILERLEME[t.id]() || 0) : 0;
    return n > 0 && n < t.hedef ? { n: n, m: t.hedef } : null;   // hedef aşılmış ama rozet yoksa (Rahat mod) çubuk yanıltır
  };
  B.ekranAc = function () { B.ekranKur(); B._yenile(); O.Arayuz.ekranGoster('basarimlar'); };

  B.hazirla = function () {
    B.ekranKur();
    const tus = document.getElementById('menuBasarim');
    if (tus) tus.addEventListener('click', B.ekranAc);
    if (O.Gelisim && O.Gelisim.olaylar) O.Gelisim.olaylar.push((ad) => B.olay(ad));
    B.molaKur();
  };
})();
