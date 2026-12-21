/* =====================================================================
   Masaüstü Kaosu – KULLANICI ADI
   Sansür (Bölüm 10.3), Türkçe ekler, komik takma ad önerisi, adla hitap.
   Ad SADECE oyuncunun tarayıcısında saklanır; internete gönderilmez
   (kendi isteğiyle paylaştığı kart/link hariç).
   ===================================================================== */
(function () {
  'use strict';
  const O = window.Oyun;
  const A = O.AYARLAR, MT = O.METIN, Y = O.Y;
  const Kul = O.Kullanici = {};

  /* ---------- Karakter sayma (emoji tek karakter sayılır) ---------- */
  const harfler = (s) => Array.from(String(s));
  Kul.uzunluk = (s) => harfler(s).length;

  /* ---------- Sadeleştirme (atlatmaya karşı) ---------- */
  const TR = { 'ı': 'i', 'ş': 's', 'ğ': 'g', 'ü': 'u', 'ö': 'o', 'ç': 'c', 'â': 'a', 'î': 'i', 'û': 'u' };
  const SEMBOL = { '4': 'a', '3': 'e', '1': 'i', '0': 'o', '5': 's', '$': 's', '7': 't', '@': 'a', '!': 'i', '|': 'i', '8': 'b', '€': 'e', '£': 'l' };
  function kucuk(s) {
    // Türkçe İ/ı kuralları: İ→i, I→ı
    return String(s).replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
  }
  function tekle(s) { return s.replace(/(.)\1+/g, '$1'); }
  /* Bir sözcüğü karşılaştırma biçimine çevir: küçük harf, TR harfleri, semboller→harf, ayırıcıları at, tekrarları teke indir */
  /* Kiril/Yunan "benzer harf" haritası: Latin harfe benzeyen harfler Latin sayılır (аmk, ѕiktir gibi atlatmalara karşı) */
  const BENZER = {
    'а': 'a', 'в': 'b', 'е': 'e', 'ё': 'e', 'к': 'k', 'м': 'm', 'н': 'h', 'о': 'o', 'р': 'p', 'с': 'c', 'т': 't', 'у': 'y', 'х': 'x',
    'і': 'i', 'ї': 'i', 'ј': 'j', 'ѕ': 's', 'ү': 'y', 'ԁ': 'd', 'ԛ': 'q', 'ԝ': 'w', 'һ': 'h', 'ӏ': 'i',
    'α': 'a', 'β': 'b', 'ε': 'e', 'η': 'n', 'ι': 'i', 'κ': 'k', 'μ': 'm', 'ν': 'v', 'ο': 'o', 'ρ': 'p', 'τ': 't', 'υ': 'u', 'χ': 'x', 'ω': 'w',
  };
  /* Görünmez / yön belirten karakterler (adda yeri yok). \p{Cf} de bunların hepsini kapsar; liste açıklık için duruyor. */
  const GORUNMEZ = /[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff\u2800\u3164\uffa0\u180e\u115f\u1160\u034f\p{Cf}]/gu;
  /* Ad için ortak temizlik: NFKC (tam genişlik, matematiksel harfler → düz), görünmezleri at, zalgo'yu kes */
  function normalle(s) {
    let r = String(s);
    try { r = r.normalize('NFKC'); } catch (e) { /* eski tarayıcı */ }
    return r.replace(GORUNMEZ, '').replace(/(\p{M}{2})\p{M}+/gu, '$1');   // en çok 2 birleştirici işaret üst üste
  }
  function sade(s) {
    let r = '';
    let k = kucuk(normalle(s));
    try { k = k.normalize('NFD').replace(/\p{M}/gu, ''); } catch (e) { /* */ }   // aksanlar/birleştiriciler atılır: é→e
    for (const ch of harfler(k)) {
      const c = TR[ch] || BENZER[ch] || SEMBOL[ch] || ch;
      if (/[a-z]/.test(c)) r += c;       // harf kalır; boşluk, nokta, tire, alt çizgi, emoji, diğer işaretler atılır
    }
    return tekle(r);
  }
  Kul.sade = sade;

  /* Yasaklı sözcük tabloları (bir kez hazırlanır) */
  let kisa = null, uzun = null;
  function hazirla() {
    if (kisa) return;
    const L = O.YASAKLI || { kisa: [], uzun: [] };
    kisa = new Set(); uzun = [];
    L.kisa.forEach((w) => { const x = sade(w); if (x.length >= 2) kisa.add(x); });
    // 5 harf ve uzunu kelime içinde de aranır; 4 harf ve kısası (puşt, ibne, www …) masum adlara takılmasın diye sadece tek başına kelime olarak engellenir
    L.uzun.forEach((w) => { const x = sade(w); if (x.length >= 5) uzun.push(x); else if (x.length >= 2) kisa.add(x); });
    // kısa listede uzun yazılmış olanlar da altına eklenir (uzunlar kelime içinde de aranır)
    kisa.forEach((x) => { if (x.length >= 5) uzun.push(x); });
  }

  /* ---------- Kişisel bilgi / bağlantı ---------- */
  function kisiselBilgi(ad) {
    const s = String(ad);
    if (/[^\s@]+@[^\s@]+/.test(s) || /@\w/.test(s)) return true;                         // e-posta / etiket
    if (/\d[\d\s.\-()]{5,}\d/.test(s) && (s.replace(/\D/g, '').length > 6)) return true;     // 6 haneden uzun sayı dizisi
    if ((s.match(/\d/g) || []).length > 6) return true;
    if (/(https?:|www\.|\.(com|net|org|tr|io|co|me|info|xyz|ly|gg)\b)/i.test(s)) return true; // web adresi
    return false;
  }

  /* ---------- Sansür kontrolü ---------- */
  /* Dönen: { ok: true, ad } ya da { ok: false, neden: 'bos' | 'uzun' | 'uygunsuz' | 'bozuk' }
     'uygunsuz' için hangi sözcüğün sorun olduğu ASLA söylenmez. */
  Kul.kontrol = function (ham) {
    hazirla();
    const hamMetin = String(ham === undefined || ham === null ? '' : ham);
    if (hamMetin.indexOf('\ufffd') >= 0) return { ok: false, neden: 'bozuk' };   // bozuk % kodlu bağlantıdan gelen "�"
    const ad = normalle(hamMetin).replace(/[\u0000-\u001f\u007f-\u009f]/g, '').replace(/\s+/g, ' ').trim();
    if (!ad || !/[^\p{M}\s]/u.test(ad)) return { ok: false, neden: 'bos' };   // boş ya da yalnızca görünmezden/işaretten oluşuyor
    if (Kul.uzunluk(ad) > A.kullanici.enFazla) return { ok: false, neden: 'uzun' };
    if (/[<>]/.test(ad)) return { ok: false, neden: 'uygunsuz' };
    if (kisiselBilgi(ad)) return { ok: false, neden: 'uygunsuz' };
    // 1) bitişik sadeleştirilmiş biçimde uzun yasaklılar aranır
    const bitisik = sade(ad);
    for (const w of uzun) if (bitisik.indexOf(w) >= 0) return { ok: false, neden: 'uygunsuz' };
    // 2) kısa yasaklılar sadece tek başına sözcük olarak (ya da adın tamamı olarak) engellenir
    if (kisa.has(bitisik)) return { ok: false, neden: 'uygunsuz' };
    const kelimeler = kucuk(ad).split(/[\s.\-_,;:*+/\\]+/).filter(Boolean);
    for (const k of kelimeler) if (kisa.has(sade(k))) return { ok: false, neden: 'uygunsuz' };
    // 3) tek tek harflerden oluşan "a m k" gibi ayrık yazım: harfler boşlukla ayrılmışsa birleştirip bak
    if (kelimeler.length >= 2 && kelimeler.every((k) => Kul.uzunluk(k) <= 2)) { if (kisa.has(sade(kelimeler.join('')))) return { ok: false, neden: 'uygunsuz' }; }
    return { ok: true, ad };
  };

  /* ---------- Komik takma ad önerisi ---------- */
  Kul.oner = function (hariç) {
    const havuz = MT.takmaAdlar.filter((a) => a !== hariç);
    return Y.sec(havuz);
  };

  /* ---------- Kayıt erişimi ---------- */
  const veri = () => (O.Kayit && O.Kayit.veri ? O.Kayit.veri.oyuncu : null);
  Kul.ad = () => { const v = veri(); return v && v.ad ? v.ad : ''; };
  Kul.var = () => !!Kul.ad();
  Kul.soruldu = () => { const v = veri(); return !!(v && v.soruldu); };
  Kul.kartta = () => { const v = veri(); return !v || v.kartta !== false; };
  Kul.kartAdi = () => (Kul.kartta() ? Kul.ad() : '');
  /* Adı kaydet. Önce sansür; geçmezse kaydedilmez. */
  Kul.kaydet = function (ham) {
    const r = Kul.kontrol(ham);
    if (!r.ok) return r;
    const v = veri(); v.ad = r.ad; v.soruldu = true;
    O.Kayit.hemenKaydet();
    return r;
  };
  /* "Adım yok" seçildi (boş bırakıldı ve öneri de istenmedi): bir daha sorma */
  Kul.adsiz = function () { const v = veri(); v.ad = ''; v.soruldu = true; O.Kayit.hemenKaydet(); };
  Kul.kartAyarla = (acik) => { const v = veri(); v.kartta = !!acik; O.Kayit.hemenKaydet(); };
  /* Dışarıdan gelen (içe aktarılan kayıt, bağlantı) adı güvenli hâle getir: uymuyorsa boş döner */
  Kul.temizle = function (ham) { const r = Kul.kontrol(ham); return r.ok ? r.ad : ''; };

  /* ---------- Türkçe ekler ---------- */
  const KALIN = 'aıou', INCE = 'eiöü', DUZ = 'aeıi', SERT = 'çfhkpsşt';
  const ONLU = 'aeıioöuü';
  /* Adın sonu bir harf mi? (emoji, sayı, işaret ile bitiyorsa ek getirilmez) */
  function sonHarf(ad) {
    const h = harfler(kucuk(ad)); if (!h.length) return '';
    return h[h.length - 1];
  }
  function sonUnlu(ad) {
    const s = kucuk(ad).replace(/[^a-zçğıöşüâîû]/g, '');
    for (let i = s.length - 1; i >= 0; i--) if (ONLU.indexOf(s[i]) >= 0) return s[i];
    return '';
  }
  /* tip: 'e' (-e/-a: Ali'ye), 'i' (-i: Ali'yi), 'in' (-in: Ali'nin), 'de' (-de), 'den' (-den), 'le' (-le: Ali'yle) */
  Kul.ekYap = function (ad, tip) {
    const son = sonHarf(ad);
    if (!/[a-zçğıöşüâîû]/.test(son)) return null;       // emoji / sayı / işaretle bitiyor: eksiz kalıp kullanılmalı
    const u = sonUnlu(ad);
    if (!u) return null;                                 // hiç ünlü yok (örn. "Brt"): eksiz
    const ince = INCE.indexOf(u) >= 0;
    const duz = DUZ.indexOf(u) >= 0;
    const unluSon = ONLU.indexOf(son) >= 0;
    const a = ince ? 'e' : 'a';
    const dort = ince ? (duz ? 'i' : 'ü') : (duz ? 'ı' : 'u');   // 4'lü uyum (ı i u ü)
    const yum = unluSon ? 'y' : '';
    const n = unluSon ? 'n' : '';
    const sert = SERT.indexOf(son) >= 0;
    switch (tip) {
      case 'e': return "'" + yum + a;
      case 'i': return "'" + yum + dort;
      case 'in': return "'" + n + dort + 'n';
      case 'de': return "'" + (sert ? 't' : 'd') + a;
      case 'den': return "'" + (sert ? 't' : 'd') + a + 'n';
      case 'le': return "'" + yum + (ince ? 'le' : 'la');
      default: return null;
    }
  };
  /* Adı ekle birleştir: "Ali'ye". Ek getirilemiyorsa null döner. */
  Kul.ekli = (ad, tip) => { const e = Kul.ekYap(ad, tip); return e === null ? null : ad + e; };

  /* ---------- Adla hitap ---------- */
  /* Şablonda {ad} yazılabilir; ad yoksa "dostum" gibi nötr bir söz kullanılır. {ad_e}, {ad_in} gibi ekli biçimler de desteklenir
     (ek getirilemezse "{ad} adlı oyuncu" kalıbı yerine eksiz kalıp için sablonEksiz kullanılır). */
  Kul.hitap = function (sablon, sablonEksiz) {
    const ad = Kul.ad();
    if (!ad) return Y.doldur(sablon.replace(/\{ad(_\w+)?\}/g, 'sen'), {});
    let kullanilacak = sablon;
    // ekli biçim istenmiş ve ad ek almıyorsa eksiz şablona geç
    if (/\{ad_\w+\}/.test(sablon)) {
      const ok = (sablon.match(/\{ad_(\w+)\}/g) || []).every((m) => Kul.ekYap(ad, m.slice(4, -1)) !== null);
      if (!ok) kullanilacak = sablonEksiz || sablon.replace(/\{ad_\w+\}/g, '{ad}');
    }
    return kullanilacak.replace(/\{ad_(\w+)\}/g, (m, t) => Kul.ekli(ad, t) || ad).replace(/\{ad\}/g, () => ad);
  };
  /* Bazen (her cümlede değil) ad kullanmak için: olasılık p */
  Kul.bazen = (p) => Kul.var() && Math.random() < (p === undefined ? A.kullanici.adlaHitapOlasilik : p);

  /* ---------- Karşılama ---------- */
  Kul.karsilamaMesaji = function () {
    if (!Kul.var()) return '';
    return Kul.hitap(Y.sec(MT.kullanici.tekrarKarsilama));
  };
})();
