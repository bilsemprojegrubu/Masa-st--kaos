# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proje

"Masaüstü Kaosu": tarayıcıda oynanan bir oyun (Bilsem Proje Grubu, TÜBİTAK/Teknofest çalışmaları; öğrenciler kodlamaya yeni). Yüzen masaüstü simgeleri seçim kutusuyla çöpe atılır. Kaos Modu (bölümler/dalgalar) ve Serbest Mod var. Oyuncular çocuk ve genç; kullanıcıyla Türkçe, jargonsuz konuş. Oyun özellikleri ve kuralları `README.md` içinde anlatılır.

## Çalıştırma ve test

Derleme, lint, paket yöneticisi yok. Oyun `index.html` dosyasına çift tıklayınca (`file://`) çalışmalıdır.

- Oyun: `index.html` (yayın: https://bilsemprojegrubu.github.io/Masa-st--kaos/, `?gelistirici=1` ile geliştirici paneli).
- Testler: `testler/testler.html` dosyasını aç; açılışta hepsi çalışır, `#ozet` yeşil/kırmızı özet verir, ayrıntı `#sonuclar` içindedir. Tek test çalıştırma düzeneği yok; testler `test(ad, f)` ile bu sayfada tanımlıdır, istenen testi bu dosyada izole et.
- Araçlar: `araclar/efekt-galerisi.html` (+ `galeri.js`), `soru-gozatici.html`, `denge.html` (ekonomi hesabı), `sifre-ozeti.html`.
- Sözdizimi kontrolü: `node --check js/<dosya>.js`.
- Tarayıcı denemesi için Playwright/Chromium kurulu (`require('playwright')`); `file://.../index.html` aç.

## Mimari

- **Modül yok, `fetch` yok.** Her şey düz `<script>` ile `window.Oyun` (`O`) altına eklenir. Yükleme sırası `index.html` içindedir ve önemlidir: `ayarlar`, `metinler`, `yardimci`, `kayit`, veri dosyaları, çekirdek dışı modüller, mini oyunlar; **`cekirdek.js` en son yüklenir ve oyunu başlatır**. Yeni dosya eklerken `index.html` (ve gerekirse `testler/testler.html`) içine doğru sıraya yaz.
- Veri dosyaları (`data/*.js`, `data/dosyalar/*.js`) JSON değil, `.js`'dir (`file://` kısıtı).
- Ortak kısayollar: `O.AYARLAR` (`js/ayarlar.js`, tüm sayılar yorumlu), `O.Y` yardımcılar, `O.Efekt`, `O.Ses` (sesler Web Audio ile kodla üretilir, dosya yok), `O.Masaustu` (M: simgeler, seçim kutusu, çizim), `O.Cop` (C), `O.Cekirdek` (K: ana döngü, durum, giriş), `O.Kayit` (localStorage, try/catch içinde), `O.Arayuz` (U: ekranlar `ekranGoster/ekranGizle`), `O.Gelistirici`, `O.Kullanici`.
- **Metinler** `js/metinler.js` içinde, **sayılar** `js/ayarlar.js` içinde; koda gömme.
- **Bölüm hedefleri:** `js/bolumler.js` (`hedef(n)`, `say`, `tik(n)`, `sonuc`). Hedef bölüm numarasından hesaplanır, kaydedilmez; kayıtta yalnızca `kaos.tikler` (2 ya da 3) durur. Ekranda adı **tik**tir, yıldız denmez (yıldız mağazanın parası).
- **Bölümler penceresi:** aynı dosyada `ac(n)`, `menuden()`. Ekran JS ile kurulur (`ekran-bolumler`). Bölüm arası "Sonraki bölüm" pencereyi açmaz; eski bölümden sonra pencereye dönülür.
- **Tek kullanımlık güçler:** seçim ve fiyat satırı `js/bolumler.js` (`gucleriYaz`), ödeme `O.Gelisim.ozelAl`, etki `js/kaos.js` (`KS.ozel`, `ozelKullan`, `guvenliMod`). Stok ve kayıt alanı yoktur. `KS.guclar` içine konmaz (kalan güç puanı verirdi).
- **Bölüm dertleri:** `js/dertler.js` ortak motordur (`DR.ekle`, `DR.basla`, `DR.guncelle`, `DR.bitir`, `DR.plan`), her dert `js/dertler/` altında ayrı dosyadır ve `cekirdek.js`'ten önce yüklenir. Mini oyun ya da "Geri yükle?" sorusu açıkken dert bekler. `temizle()` her çıkışta (menü, yeniden başlat, kaybetme) iz bırakmamalıdır. Yeni dert eklenince `kaos.dert.sira`, eğitim kartı, galeri ve testler de güncellenir.
- **Akış:** `cekirdek.js` durumu (`K.durum`, `K.mod`) ve işaretçi girişini (`K.girisBagla`) yönetir; `K.oyunaGec(mod)` modu başlatır. `kaos.js` / `serbest.js` / `firtina.js` (Çöp Fırtınası: hızlı mod) modların kendi mantığı. **Kaos Modu oyunun asıl modudur:** Başlat'ta en üstte ve en büyük kutu odur, diğer iki mod altında küçük durur. `egitim.js` ilk girişteki eğitimdir: `TURLAR` oynanan 13 tur, `KARTLAR` 6 anlatım kartı; oyuna yeni bir özellik eklenince buraya da eklenir (kendi modu; Kaos istatistiğine, puana, başarıma dokunmaz); bir kez açıldığı `kayit.oyuncu.egitim` ile tutulur (0 görmedi, 1 açıldı, 2 bitirdi). Giriş kilidi `M.girisKilit` (`M.basla` başında kontrol edilir): `oyunaGec` bunu **sıfırlamaz**, her mod kendi başlangıcında kilidi açmalıdır; menüye dönüş kilitler.
- Ekran ölçeği `K.boyutla` + `A.ekran` (taban 1600×900). Ekranlar `.ekran` / `.acik` sınıflarıyla açılır. Stil sırası: … `mobil.css`, `tema.css` (renkler, ortak parçalar), **en son `masaustu.css`** (kabuk).
- **Kabuk = bilgisayar masaüstü.** `#ekran-menu` ana menü değil, bir **Başlat menüsüdür** ve kapanabilir (`U.acikEkran === null` iken masaüstü oynanabilir). `baslat.js` (O.Baslat: Başlat, arama, güç, görev çubuğu, menüdeki masaüstü tıklamaları), `paneller.js` (O.Panel: hızlı ayarlar, takvim/bildirim), `pencere.js` (O.Pencere: başlıktaki − ▢ ✕ ve taşıma; her pencereye ilk açılışta kendisi ekler), `ikonlar.js` (O.Ikon: `O.Ikon.yap('ad')` ya da `<use href="#ik-ad">`). Yeni ekran eklerken: `.pencere-baslik` koy, `baslat.js` → `EKRAN` tablosuna yaz, Esc ile kapanıyor mu bak. `ikonlar.js` her sayfada yüklü olmalı; diğer üçü testlerde yoktur, onları çağırmadan önce varlığını kontrol et (`if (O.Panel)`).
- **Dizili simgeler:** `M.diz` ızgaraya koyar, `M.kopar` yerinden koparıp yüzdürür (`ayarlar.js` → `dizili`).
- **Menüdeki masaüstü:** `sagtik.js` (O.SagTik) sağ tık menüleri, `kalici.js` (O.Kalici) oyuncunun açtığı klasör ve belgeler (yalnız localStorage, adlar `textContent` ile), `gezgin.js` (O.Gezgin) klasör pencereleri, `ayarpenceresi.js` Ayarlar. Basınca hiçbir şey yapmayan düğme bırakma. Kaos oynanırken sağ tık "Boşalt"tır. Menüde aynı anda kopan simge sayısı `dizili.menuEnCok` / `menuEnCokDar` ile sınırlıdır.
- **Resim dosyaları:** `foto` (webp, `gorseller/foto/`) ya da `cizim` (`js/cizimler.js`). Emoji ve altyazı şakası yok; `hal` kötü çekilmiş fotoğraf içindir. Dosya metinleri gerçek bir öğrencinin dosyası gibi yazılır, zorlama şaka yok.
- **Açık / Karanlık / Sistem:** `js/gorunum.js` `<html>`'e `karanlik` sınıfını takar, `css/karanlik.css` renkleri verir. `tema.css` ve `masaustu.css` içinde açık zemin/yazı/çizgi rengini doğrudan yazma; `--z-…` (zemin), `--y-…` (yazı), `--c-…` (çizgi) değişkenini kullan ve iki değerini de `karanlik.css`'e ekle. Kâğıt gibi duran dosya sayfaları karanlıkta da açık kalır. Başka tema ekleme.
- **Görünüş dili Windows 11'i andırır ama kopyalamaz:** 48px görev çubuğu, ortalı Başlat, 8px köşe, ince kenar, mavi vurgu (`--lacivert`), `#f3f3f3` zemin. Windows logosu (dörtlü pencere), Microsoft'un duvar kâğıdı ve simgeleri kullanılmaz; duvar kâğıdı (`arkaplan.js`: mavi kâğıtlar) ve bütün ikonlar bizim çizimimiz. Yazı tipi: bilgisayarda Segoe UI kuruluysa o görünür (dosyası oyuna **konmaz**), yoksa oyunla gelen açık lisanslı Selawik (`yazi-tipi/`; dosyalarını değiştirme, lisansı yanında dursun). Mor-pembe geçiş, parlama, bulanık cam, solda renkli şeritli kart ve arayüzde emoji kullanma. Başarım damgası en çok 4 karakterdir. Slogan değil, sade cümle yaz.
- `Büyük yazı` CSS `zoom` ile yapılır; `zoom` içinde `vw/vh` de büyür, genişlik/yükseklik sınırlarını zoom oranına böl.
- Mini oyunlar (`js/minioyunlar/*`) önemli dosya kurtarma içindir, `temel.js` ortak çatıdır.
- Soru havuzu: `data/sorular.js`'te **doğru cevap her zaman İLK seçenektir** (oyun karıştırır). Yeni soru sonrası soru gözatıcıyı ve testleri kontrol et. Matematik soruları şablonla üretilir.
- `@keyframes` adları bütün `css/` dosyalarında benzersiz olmalı (aynı ad son yüklenenle ezilir, kart görünmez kalabilir).
- Yeni her efekt `araclar/galeri.js` içine kart olarak da eklenmeli; ses/animasyon cilası her özellikte yapılır.
- Erişilebilirlik: yanıp sönme saniyede 3'ten az, ekran sarsıntısı ve hareketi azaltma ayarı (`O.Efekt.azaltilmis()`) korunmalı.

## Eklemeden önce bak (kesin)

Bu sayfa elle, tek tek düşünülmüş görünmeli; hazır şablon ya da otomatik üretilmiş gibi durmamalı. Bir ekran, yazı ya da efekt eklemeden önce sırayla sor:

1. **Gerekli mi?** Oyuncu bunu görmese ne kaybeder? Cevap yoksa ekleme. Aynı bilgi başka yerde varsa ikinci kez yazma.
2. **Başlık yetiyor mu?** Her satıra açıklama, her ayara alt yazı koyma. Alt yazı ancak oyuncunun bilmediği bir şeyi söylüyorsa durur; espri ya da slogan alt yazısı yok.
3. **Düz mü yazılmış?** Kısa cümle, günlük söz. Gereksiz ünlem, BÜYÜK HARF, "seni bekliyor", "maceraya hazır mısın" gibi reklam dili yok. Karakterlerin kendi konuşması (kardeş, öğretmen, virüs) bunun dışında.
4. **Şablon mu?** Aynı boy kart ızgarası, kutu içinde kutu, her satırda aynı simge, sırayla belirerek gelen kartlar yok. Liste ise düz satır, yazı ise düz yazı.
5. **Emoji ve süs** simge ya da resim yerine geçmez.

Büyük bir ekleme bitince ekranı 360 px ve 1280 px'te aç, bu listeyle bir daha oku ve fazlasını sil.

## Gizlilik, güvenlik, içerik kuralları (kesin)

- Geliştirici modu şifresi **hiçbir yere yazılmaz**; `js/ayarlar.js` → `gelistirici.sifreOzeti` sadece SHA-256 özetidir (`"masaustu-kaosu-gelistirici:" + şifre`; üretmek için `araclar/sifre-ozeti.html`). Geliştirici modunda hiçbir şey çevrimiçi sayaca gitmez; geliştirici başarımları işaretlidir.
- Kullanıcı adı yalnızca oyuncunun tarayıcısında kalır; sayaca gitmez. Sadece oyuncunun kendi tıkıyla paylaştığı kart/bağlantıda çıkar. Dışarıdan gelen ad `O.Kullanici.temizle` filtresinden geçer, olmazsa "Arkadaşın"; adlar ekrana **hep `textContent`** ile yazılır.
- Oyun kendiliğinden hiçbir şey göndermez/paylaşmaz. Tek istisna Aşama 11 başarım sayacı (oyuncu izin vermeden çalışmaz, metinlerde "anonim" deme) (`ayarlar.js` `sayac`, kurulu ama deneme döneminde kapalı: `acik: false`; açılınca yalnızca `yalnizSite` adresinde ve gerçek oyuncuda çalışır, testler/otomatik tarayıcı sayılmaz). Sayaç yalnızca başarım, sıra, kayıt saati, toplam oyuncu ve rastgele kimlik tutar; izin kapatılınca ya da ilerleme sıfırlanınca sunucudaki kayıt kendiliğinden silinir (`S.birak`, `oyuncu_sil`). Anahtar olarak **yalnızca herkese açık (anon/publishable) Supabase anahtarı** yazılır; `service_role`/secret asla.
- Reklam, gerçek para, takip/analitik yok; günlük ödül yok; kaybetmek hafif ve komik.
- İçerik çocuklara uygun: yetişkin, alkol/uyuşturucu/sigara, şiddet, korku, siyaset, din, dış görünüş/ırk/engel şakaları, gerçek kişi/e-posta/bağlantı/telefon, gerçek marka ve şarkı sözü yok (marka yalnızca dosya `ad` alanında olabilir). Dosya konuları kuru/ironik tonda yazılmıştır.

## Git ve yayın

- Ana dal `main`; yayın `git push origin main` (GitHub Pages 1–2 dk içinde günceller).
- Commit: `git -c user.name="Bilsem Proje Grubu" -c user.email="noreply@example.com" commit`; mesajda model adı geçmez. `data/_taslak/` ve `ekran-goruntuleri/` .gitignore'dadır.
- Kullanıcının isteği: her aşama/özellik sonunda ekran görüntüsü (SendUserFile) + kısa, sade Türkçe özet (ne yapıldı, nasıl denenir); değişiklikten sonra GitHub'a it.

## Yapılacaklar (ayrı iş olarak kayıtlı)

- **Klavyeyle oynama:** Ok tuşları + Enter ile simge seçme/atma; Fotoğraf ve Kayıt mini oyunları için klavye alternatifi (Günlük'te zaten ok tuşları + Enter var). Büyük iş, ayrı turda yapılacak.
- Ritim mini oyunu Rahat modda uzamıyor (şarkı süreye göre yazılı).
