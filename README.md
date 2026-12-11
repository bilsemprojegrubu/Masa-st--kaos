# Masaüstü Kaosu

Masaüstünde yüzen klasörleri **seçim kutusuyla** yakala, **çöpe fırlat!**
Tarayıcıda çalışan, kurulum gerektirmeyen bir oyun.

> Bu dosya, oyun geliştikçe aşama aşama büyüyecek.

---

**İnternetten oyna:** https://bilsemprojegrubu.github.io/Masa-st--kaos/

## 1. Oyunu çalıştırmak

1. `masaustu-kaosu` klasörünü aç.
2. **`index.html`** dosyasına **çift tıkla**.
3. Oyun tarayıcında açılır. İnternet gerekmez.

Öneri: Chrome, Edge ya da Firefox'un güncel sürümünü kullan.

## 2. Nasıl oynanır

Ana menüde iki mod var: **Kaos Modu** (asıl oyun) ve **Serbest Mod** (rahatlamak için).
Menüdeki **Nasıl oynanır?** tuşu kuralları kısaca gösterir.

### Kaos Modu
- Masaüstü **dalga dalga** yeni simgelerle dolar. Her bölüm **3 dalga**dır; son dalgayı atlatınca bölüm biter.
- Alttaki **Doluluk** çubuğu masaüstündeki simge sayısını gösterir. **250**'ye ulaşırsa masaüstü taşar
  ve bölüm kaybedilir (dert değil, "Tekrar dene"!). %80'i geçince kalp atışı duyulur, ekran kenarları kırmızı atar.
- Kutunun bir **sınırı** var: başta 2×2 cm. Sınıra gelince kenar kırmızı yanar.
  (Kutuyu büyütmek için Gelişim Mağazası sonraki aşamada gelecek.)
- Çöp kutusu **20** simge alır. Dolunca simgeler geri seker: boşalt!
- **Simge çeşitleri:**
  - ⭐ **Önemli dosya** (altın çerçeveli): atma! Masaüstünde koruyarak bitirirsen ek puan.
    Fırlattığın anda her şey bir an ağır çekime girer. Yine de atarsan bir **kurtarma mini oyunu** açılır (aşağıda).
  - 👟 **Kaçan çöp** (2. bölümden): fare yaklaşınca kaçar. Köşeye sıkıştır.
  - ✂️ **Bölünen çöp** (3. bölümden): uzun süre atılmazsa titrer ve ikiye bölünür.
  - 🦠 **Virüs** (4. bölümden): **çift tıkla**, patlasın. Çöpe atarsan çöp kutusu birkaç saniye bozulur.
- **Güçler** (dalga sonlarında ve büyük kombolarda kazanılır, alttaki yuvada durur):
  - **Ctrl+A**: masaüstündeki bütün çöpleri seçip fırlatır (önemli dosyalara ve virüslere dokunmaz).
  - **Boşluk**: zamanı 5 saniye yavaşlatır.
  - **B**: kutuyu 15 saniye bir kademe büyütür.
  - Yuvadaki güce fareyle tıklayarak da kullanabilirsin.
- **1. bölüm öğreticidir:** az ve iri simge, ekranda kısa ipuçları.
- Bölüm sonunda puanlar tek tek sayılır ve **gelişim puanı** kazanırsın. Bu puanlar birikir;
  sonraki aşamada Gelişim Mağazası'nda harcanacak.

### Kurtarma mini oyunları
Önemli bir dosyayı çöpe atınca o dosyanın kendi mini oyunu açılır (30–45 saniye).
Bu sırada masaüstü yarım hızla dolmaya devam eder. Kazanırsan dosya çöpten masaüstüne geri uçar
ve **+100 puan** alırsın; kaybedersen biri seni "yakalar" (komik bir sahne) ve **−100 puan**.

| Dosya | Mini oyun | Nasıl oynanır |
|---|---|---|
| aile_fotoğrafları.jpg | Fotoğrafı Kurtar | Soluk çizgilerin üstünden geçerek fotoğrafı yeniden çiz |
| ödev.docx | Ödevi Yeniden Yap | 3 soru (8. sınıf, karışık dersler), en az 2 doğru. Yanlışta öğretici açıklama çıkar |
| çalma_listem.mp3 | Ritmi Tut | Notalar inerken **D F J K** tuşlarına bas; kaçırırsan şarkı bozulur |
| oyun_kaydı.sav | Kaydı Birleştir | 3×3 yapbozun parçalarını sürükleyip yerine koy |
| şifreler.txt | Şifreyi Hatırla | Kısa süre görünen şifreyi aklında tut ve yaz (4, 6, 8 harf) |
| sunum_yarın.pptx | Slaytları Diz | Hikâyenin 5 slaytını doğru sıraya koy (sürükle ya da 1–5 tuşları) |
| sistem_dosyası.dll | Bilgisayarı Kurtar | Ekranda çıkan tuşa süresi dolmadan bas, 12 kez |

### Ödev soruları (soru havuzu)
- **Matematik:** 47 şablondan her seferinde yeni sayılarla **üretilir** (üslü ve kareköklü ifadeler,
  çarpanlar ve katlar, olasılık, cebirsel ifadeler ve özdeşlikler, doğrusal denklemler, eşitsizlikler,
  üçgenler, dönüşüm geometrisi, benzerlik, geometrik cisimler). Yanlış şıklar öğrencilerin sık yaptığı
  hatalardan gelir (ör. (−2)⁴ ile −2⁴'ü karıştırmak, √a + √b'yi √(a+b) sanmak).
- **Fen, Türkçe, İnkılap, İngilizce:** `data/sorular.js` içinde **453 elle yazılmış soru**. Her soru yazıldıktan
  sonra ayrıca bağımsız olarak tek tek kontrol edildi.
- Zorluk Kaos bölümleriyle artar (1. bölümde çoğu kolay, 13. bölümden sonra yaklaşık yarısı zor).
  Oranlar `js/ayarlar.js` → `sorular.zorluk`.
- Aynı oyun oturumunda aynı soru tekrar gelmez.
- **Bütün soruları görmek için:** `araclar/soru-gozatici.html`. Derse, zorluğa, konuya göre süz, ara,
  “Cevapları göster”i kapatıp kendini dene. Sorunlu bir soru olursa kırmızı görünür.
- **Soru eklemek:** `data/sorular.js` dosyasında bir satırı kopyala, değiştir. Doğru cevap her zaman
  şıkların **ilki** olmalı (oyun karıştırır). Sonra soru gözatıcısına ve testlere bak.

### Ortak kontroller
- Masaüstünde **boş bir yere bas**, fareyi **sürükle**: bir seçim kutusu çıkar.
- Kutunun içine giren simgeler seçilir. **Fareyi bırakınca** hepsi uçarak çöp kutusuna gider.
- Tek bir simgeye tıklarsan sadece o simge çöpe gider.
- Ne kadar çok simgeyi tek kutuda yakalarsan kombo o kadar büyük olur.
- **Çöpü boşaltmanın üç yolu var:**
  - çöp kutusuna **sağ tıkla** → "Çöpü Boşalt",
  - fareyi **çöp kutusunun üstüne getir** → çıkan **"Boşalt"** tuşuna bas,
  - klavyede **E** tuşuna bas.
- **Esc**: oyunu duraklatır. Sekmeyi değiştirince oyun kendiliğinden durur.

### Serbest Mod
Süre ya da kaybetme yok. Klasörleri istediğin kadar at.

### Serbest Mod ayarları
- **Klasör sayısı:** 1 ile 1000 arası.
- **Yüzme hızı:** Durgun / Sakin / Hareketli.
- **Simgeler birbirine çarpsın:** açıkken simgeler birbirinden seker.
- **Sonsuz mod:** Attığın her klasörün yerine yenisi gelir; oyun hiç bitmez.
  100, 500, 1.000, 5.000… klasörde kutlama olur. Çıkmak için **Esc**.
- Sonsuz mod kapalıyken bütün klasörleri atınca **bitiş şovu** başlar ve süren kaydedilir.

### Ayarlar
Ana menüdeki **Ayarlar** tuşuyla (ya da oyunda Esc → Ayarlar) açılır:
- **Sesler açık/kapalı**, **efekt sesleri** düzeyi, **müzik** açık/kapalı ve **müzik düzeyi**.
- **Ekran sarsıntısı:** büyük kombolarda ekran hafifçe sallanır; istemezsen kapat.
- **Azaltılmış hareket ve parlama:** daha az parçacık, sarsıntı ve parıltı. Bilgisayarında
  "azaltılmış hareket" açıksa bu seçenek kendiliğinden açık gelir.
Ayarların hatırlanır; oyunu kapatıp açınca aynen kalır.

## 3. Efekt galerisi (oyunun "hissini" ayarlamak için)

`araclar/efekt-galerisi.html` dosyasına çift tıkla.
- Soldaki listede oyundaki **her animasyon ve ses** var. **Kaos Modu** bölümünde virüs, önemli dosya,
  kaçan ve bölünen çöp, güçler, dalga afişi, kritik doluluk, bölüm sonu ve bölüm kaybı da var. **▶** tuşuna basınca o efekt tek başına oynar.
  Sağdaki masaüstünde normal oyundaki gibi kutu çizip çöpe de atabilirsin.
- Her efektin altındaki **kaydırıcılarla** süreyi, büyüklüğü, sarsıntıyı… değiştirip hemen tekrar dene.
- **🔊 Ses ayarı** kısmını açınca her sesin **düzeyini** ve **perdesini** (incelik/kalınlık) ayrı ayrı ayarlayabilirsin.
- Değiştirdiğin kaydırıcının adı renklenir. Beğendiğin hâle gelince **Ayarları kopyala**'ya bas.
  Çıkan yazı sana `js/ayarlar.js` içinde hangi sayıyı neyle değiştireceğini satır satır söyler.
  Ses ayarları için hazır bir `efektAyar: {...},` satırı verir; `ayarlar.js`'deki `efektAyar: {},`
  satırının yerine yapıştırman yeterli.
- **Sıfırla** her şeyi ilk hâline döndürür. Galeride yaptığın değişiklikler oyuna kendiliğinden geçmez;
  sayfayı yenileyince kaybolur. Kalıcı olsun istersen yukarıdaki gibi `ayarlar.js`'ye yaz.
- Sol üstteki **☰** tuşu paneli gizler, böylece efektleri tam ekranda izleyebilirsin.

## 4. Testler

`testler/testler.html` dosyasına çift tıkla. Bütün testler kendiliğinden çalışır;
hepsi yeşilse her şey yolunda.

## 5. Yazıları ve ayarları değiştirmek

- **Oyundaki bütün yazılar:** `js/metinler.js`
  Tırnak içindeki yazıyı değiştir, dosyayı kaydet, oyunu yenile (F5).
  `{sayi}` gibi süslü parantezli yerleri silme; oyun onları doldurur.
- **Masaüstündeki dosya isimleri:** yine `js/metinler.js` içinde, `dosyaAdlari` listesi.
  Yeni bir isim eklemek için listeye `'yeni isim.txt',` gibi bir satır ekle.
  Sondaki uzantı (`.txt`, `.mp4`, `.jpg`…) simgenin resmini belirler; uzantısız isimler klasör olur.
- **Bütün sayı ayarları (hızlar, süreler, renkler):** `js/ayarlar.js`
  Her satırın yanında ne işe yaradığı yazıyor.

## 6. Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Oyunun ana sayfası |
| `css/stil.css` | Görünüm (renkler, pencereler, tuşlar) |
| `js/ayarlar.js` | Bütün sayı ayarları ve tema renkleri |
| `js/metinler.js` | Bütün yazılar ve dosya isimleri |
| `js/cekirdek.js` | Oyun döngüsü, fare/klavye, ekranlar |
| `js/masaustu.js` | Yüzen simgeler, seçim kutusu, çöpe uçuş |
| `js/cop.js` | Çöp kutusu |
| `js/serbest.js` | Serbest Mod ve bitiş şovu |
| `js/kaos.js` | Kaos Modu: dalgalar, doluluk, özel simgeler, güçler, öğretici, bölüm sonu |
| `js/minioyunlar/temel.js` | Mini oyun penceresi, süre, karakterler, sonuç sahnesi |
| `js/minioyunlar/*.js` | Yedi mini oyun (foto, odev, ritim, kayit, sifre, sunum, sistem) |
| `js/sorular.js` | Soru motoru: 47 matematik şablonu, zorluk, tekrar etmeme, soru seçimi |
| `data/sorular.js` | 453 elle yazılmış soru (Fen, Türkçe, İnkılap, İngilizce) |
| `js/simgeler.js` | Simgelerin kodla çizilmesi |
| `js/arkaplan.js` | Masaüstü duvar kağıdı |
| `js/ses.js` | Bütün sesler (kodla üretilir, hazır ses dosyası yok) |
| `js/efektler.js` | Parçacıklar, sarsıntı, havai fişek |
| `js/arayuz.js` | Pencereler, sayaçlar, afişler |
| `js/kayit.js` | İlerlemenin tarayıcıya kaydedilmesi |
| `js/yardimci.js` | Küçük yardımcı fonksiyonlar |
| `testler/testler.html` | Otomatik testler |
| `araclar/efekt-galerisi.html` | Efekt galerisi: her ses ve animasyonu tek tek dene ve ayarla |
| `araclar/galeri.js` | Efekt galerisinin listesi ve kaydırıcıları |
| `araclar/soru-gozatici.html` | Bütün soruları okuma, süzme ve kendini deneme sayfası |

## 7. Gizlilik (kısaca)

Oyun hiçbir kişisel bilgi toplamaz. İlerlemen sadece **senin tarayıcında** saklanır.
Reklam, takip ya da gerçek parayla satın alma yoktur.
