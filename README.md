# Masaüstü Kaosu

Masaüstünde yüzen klasörleri **seçim kutusuyla** yakala, **çöpe fırlat.**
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

Oyun bir bilgisayar masaüstü gibi açılır; ana menü **Başlat menüsüdür**. İçinde üç mod var: **Kaos Modu** (oyunun asıl modu, en üstteki büyük kutu), **Çöp Fırtınası** (hızlı, 1–8 dakikalık eller) ve **Serbest Mod** (rahatlamak için).

### Masaüstü (ana menü)

- **Başlat** görev çubuğunun ortasındadır. Kapatınca masaüstü kalır; boş yere tıklayınca ya da **Esc** ile geri gelir. Yazmaya başlayınca uygulamalarda, ayarlarda ve masaüstündeki dosyalarda arar.
- **Simgeler** ızgarada dizili durur, bir süre sonra teker teker kopup yüzmeye başlar. Çift tıklayınca açılırlar, sağ tık menüsündeki **Simgeleri hizala** hepsini yerine koyar.
- **Simge taşıma:** menüdeki masaüstünde simgeyi tutup sürükle. Klasörün üstüne bırakırsan içine girer, Geri Dönüşüm Kutusu'na bırakırsan silinir, boş yere bırakırsan oraya oturur. Oyun sırasında sürüklemek her zamanki gibi seçim kutusu çizer.
- **Pencereler:** başka bir uygulama açınca öncekisi kapanmaz, görev çubuğunda bekler. Klasörden açtığın dosyayı kapatınca klasöre dönersin.
- **Bu bilgisayar** ve **Geri Dönüşüm Kutusu** dosya gezginini açar.
- **Pencereler** başlığından tutulup taşınır; sağ üstte küçült, ekranı kapla ve kapat düğmeleri vardır.
- **Saatin yanı:** hoparlör, ağ ve pil simgesi **hızlı ayarları** (ses, müzik, büyük yazı, az hareket, tam ekran, uçak modu), saat ise **takvimi ve bildirimleri** açar.
- **Güç düğmesi:** Uyku, Kapat (kapanmıyor) ve Yeniden başlat.

Kod `js/baslat.js`, `js/paneller.js`, `js/pencere.js`; görünüş `css/masaustu.css`.

### Eğitim turları (ilk giriş)

Oyuna ilk kez giren oyuncuya oyunun tamamını gösteren 19 adım açılır. İlk 13'ü oynanır: kutu, tek tık, kombo, çöp boşaltma, önemli dosya, mini oyunla kurtarma, virüs, kaçan ve bölünen çöp, üç güç, doluluk. Son 6'sı kısa anlatım kartıdır: bölüm ve dalga, bölüm dertleri (altısı da oradan denenebilir), yedek disk, mağaza, diğer modlar, görev çubuğu. Kaybedilmez, puan ve başarım vermez. **Bu turu geç** tek adımı, **Hepsini atla** eğitimin tamamını geçer. Bitince Kaos Modu başlar. Bir daha kendiliğinden açılmaz; tekrar oynamak için **Nasıl oynanır → Eğitimi tekrar oyna**. Kod `js/egitim.js`, sayılar `ayarlar.js` → `egitim`, yazılar `metinler.js` → `egitim`.

### Çöp Fırtınası (hızlı mod)

Pil sürekli azalır, attığın her çöp pili doldurur (gerçek pil gibi %70'ten sonra daha yavaş dolar). Pil biterse el biter; **Boşluk** ile anında yeniden başlarsın.

- **Takım:** Kutudaki simgelerin hepsi aynı türdense puan katlanır. 4 simge **bomba**, 6 simge **şimşek** doğurur.
- **Zincir:** Bomba çevresini, şimşek aynı türün hepsini ve bütün bombaları patlatır. Patlayanlar yenilerini tetikler.
- **Seri:** Ara vermeden kutu attıkça puan çarpanı artar. Önemli dosya seriyi bozar ve pil götürür; tam yanından geçersen "Kıl payı!" ödülü alırsın.
- **Çılgınlık anı:** Çubuk dolunca 6 saniye kutu sınırsız olur, pil azalmaz, puan iki kat.
- **Kartlar:** Her seviyede üç yükseltmeden birini seçersin (büyük kutu, robot, kalkan, mıknatıs...). Her el başka gelişir.
- **Görevler ve rütbe:** Üç görev hep açıktır, süre sınırı yoktur. Görev bitirdikçe rütben artar, yeni kartlar açılır. Günlük ödül yoktur.

Kod `js/firtina.js`, sayılar `ayarlar.js` → `firtina`, yazılar `metinler.js` → `firtina`.
Başlat'taki **Nasıl oynanır** uygulaması kuralları kısaca gösterir.

### Kaos Modu
- Masaüstü **dalga dalga** yeni simgelerle dolar. Her bölüm **3 dalga**dır (ilk iki bölüm 2, `ilkBolumDalga`); son dalgayı atlatınca bölüm biter. Son dalganın son 6 saniyesinde yeni çöp gelmez; masaüstünü temizlersen bölüm süreyi beklemeden biter, kalanlar tek süpürmede kutuya uçar. Her dalga öncekinden kalabalıktır; dalga sakin başlar, ortasında yoğunlaşır, sonunda kısa bir nefes verir.
- Alttaki **Doluluk** çubuğu masaüstündeki simge sayısını gösterir. Çubuk dolunca masaüstü taşar
  ve bölüm kaybedilir (dert değil, "Tekrar dene"!). Sınır 1. bölümde 48 simgedir, bölüm ilerledikçe 250'ye kadar büyür; Rahat modda ve Son Sınav'da hep 250'dir.
  Aynı bölümü kaybedersen her seferinde beşte bir daha geniş başlar. %55'i geçince kalp atışı duyulur, ekran kenarları kırmızı atar.
- Kutunun bir **sınırı** var: başta 2,7×2,7 cm. Sınıra gelince kutunun dayandığı kenar parlar.
  Kutu, Gelişim Mağazası'ndan büyütülür.
- **Bölüm hedefi ve tikler:** her bölümün bir hedefi vardır (30 müzik at, 4 kez aynı türü topla, 7'li kombo, kaçanları yakala, virüs patlat). İstenen tür o bölümde daha sık gelir. Bölümü geçmek 1, hedefin yarısı 2, tamamı 3 tik; hedef tutmasa da bölüm geçilir. Eski bölüm yeniden oynanınca puanın dörtte biri gelir. Kod `js/bolumler.js`, sayılar `ayarlar.js` → `kaos.hedef`.
- **Bölümler penceresi:** Kaos Modu'na basınca açılır (ilk oyunda açılmaz, doğrudan başlar). Her bölüm bir klasördür, altında tikleri görünür. Eski bölümler yeniden oynanabilir ama gelişim puanının %25'ini verir. Üçgen işaretli klasörde Dev Virüs vardır.
- **Tek kullanımlık güçler:** 5. bölümden sonra Bölümler penceresinde satılır, ücreti (60 + 12 x bölüm gelişim puanı) Oyna'ya basınca düşer. Bölüm başına bir tane alınır. Disk Temizleme (T) çöplerin yarısını siler; silinenler puana ve hedefe sayılmaz. Rahatsız Etme o bölümün derdini kaldırır. Güvenli Mod masaüstü taşınca bir kez boşaltır, bölüm sürer. Sayılar `js/ayarlar.js` → `kaos.ozel`.
- **Bölüm dertleri:** 2. bölümden itibaren her bölümde ayrı bir dert gelir: 2 Kardeşin bilgisayarda, 3 Kopyala-yapıştır,
  4 Elektrik kesintisi, 5 Ekran paylaşımı, 6 Açılır pencereler, 7 Dev Virüs. İlk üçü kolay sayılarla gelir (`kolayBolum`). Sonra karışık gelir, aynısı üst üste çıkmaz,
  sonra her beş bölümde bir Dev Virüs'tür (12, 17, 22…). Dert önce büyük bir şeritle kendini anlatır, sonra başlar. Yetişemeyen bölümü kaybetmez, yalnızca ödülü kaçırır. Kod `js/dertler.js` + `js/dertler/`,
  sayılar `ayarlar.js` → `kaos.dert`, yazılar `metinler.js` → `dert`.
- **Yedek disk:** 3. bölümden itibaren dalga arasında bazen bir mini oyun önerilir. Kazanan güç ve puan alır,
  kaybeden puan kaybeder ve masaüstüne çöp dökülür (Rahat modda yarısı).
- **Aynı tür:** kutudakilerin hepsi aynı türse (en az 3) puan iki katı olur. Açılışta aynı türler yan yana dizilir, sonra gelen kümelerin çoğu da tek türdendir (`takimKume`).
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
- **Seri (üç modda da var):** ara vermeden attığın çöpler çöp kutusunun yanında sayılır, basamaklarda kutlanır (Kaos'ta 10, 25, 50, 100…). Aynı atışta kombo yazısı da çıktıysa ikinci bir yazı gelmez, yalnız sayaç zıplar.
  Yaklaşık 3 saniye atış yapmazsan ya da önemli dosya atarsan sıfırlanır. Puan vermez, yalnızca ritim hissidir. Çöp Fırtınası'nda
  puan çarpanının süresini izler. Kod `js/seri.js`, sayılar `ayarlar.js` → `seri`.
- **Molada boşalt:** dalga arasında çöp yarıdan doluysa Boşalt tuşu kendiliğinden çıkar.
- **Dalga tamam / Tertemiz:** dalga bitince kaç çöp attığın yazar; masaüstünde hiç çöp kalmazsa kısa bir "Tertemiz!" anı gelir (puan vermez, en sık 22 saniyede bir).
- **Tek söz:** bir atışta tek yazı çıkar. Çöpün üstündeki sayaç (x5) zincir bitince kazanılan puana döner. Yuvalar doluyken kazanılan güç 25 puan olur.
- **Oh be! / Bölüm sonu:** masaüstü taşmak üzereyken toparlarsan kenarlar yeşile döner; bölüm bitince kalan çöpler sırayla patlar (ikisi de puan vermez).
- **1. bölüm öğreticidir:** iri simge, ekranda kısa ipuçları; açılış boş durmasın diye 18 simgeyle başlar.
- Bölüm sonunda puanlar tek tek sayılır ve **gelişim puanı** kazanırsın. Bu puanlar birikir;
  sonraki aşamada Gelişim Mağazası'nda harcanacak.

### Kurtarma mini oyunları
Önemli bir dosyayı çöpe atınca o dosyanın kendi mini oyunu açılır (çoğu 30–45 saniye; Günlüğü Sakla 17 saniye).
Bu sırada masaüstü yarım hızla dolmaya devam eder (ilk kez açılan mini oyunun tanıtımında ise dolmaz). Kazanırsan dosya çöpten masaüstüne geri uçar
ve **+100 puan** alırsın; kaybedersen biri seni "yakalar" (komik bir sahne) ve **−150 puan**.

| Dosya | Mini oyun | Nasıl oynanır |
|---|---|---|
| aile_fotoğrafları.jpg | Fotoğrafı Kurtar | Soluk çizgilerin üstünden geçerek fotoğrafı yeniden çiz |
| ödev.docx | Ödevi Yeniden Yap | 3 soru (8. sınıf, karışık dersler), en az 2 doğru. Yanlışta öğretici açıklama çıkar |
| çalma_listem.mp3 | Ritmi Tut | Notalar inerken **D F J K** tuşlarına bas; kaçırırsan şarkı bozulur |
| oyun_kaydı.sav | Kaydı Birleştir | 3×3 yapbozun parçalarını sürükleyip yerine koy |
| şifreler.txt | Şifreyi Hatırla | Kısa süre görünen şifreyi aklında tut ve yaz (4, 6, 8 harf) |
| sunum_yarın.pptx | Slaytları Diz | Hikâyenin 5 slaytını doğru sıraya koy (sürükle ya da 1–5 tuşları) |
| sistem_dosyası.dll | Bilgisayarı Kurtar | Ekranda çıkan tuşa süresi dolmadan bas, 12 kez |
| günlük.txt (3. doğuştan sonra gelir) | Günlüğü Sakla | Günlüğü sürükle, kardeşin baktığı yerden uzağa bırak; son turda bakışını aniden değiştirebilir (ok tuşları + Enter de olur) |

### Ödev soruları (soru havuzu)
- **Matematik:** 93 şablondan her seferinde yeni sayılarla **üretilir** (üslü ve kareköklü ifadeler,
  çarpanlar ve katlar, olasılık, cebirsel ifadeler ve özdeşlikler, doğrusal denklemler, eşitsizlikler,
  üçgenler, dönüşüm geometrisi, benzerlik, geometrik cisimler). Yanlış şıklar öğrencilerin sık yaptığı
  hatalardan gelir (ör. (−2)⁴ ile −2⁴'ü karıştırmak, √a + √b'yi √(a+b) sanmak).
- **Fen, Türkçe, İnkılap, İngilizce:** `data/sorular.js` içinde **466 elle yazılmış soru**. Her soru yazıldıktan
  sonra ayrıca bağımsız olarak tek tek kontrol edildi.
- Zorluk Kaos bölümleriyle artar (1. bölümde çoğu kolay, 13. bölümden sonra yaklaşık yarısı zor).
  Oranlar `js/ayarlar.js` → `sorular.zorluk`.
- Aynı oyun oturumunda aynı soru tekrar gelmez.
- **Bütün soruları görmek için:** `araclar/soru-gozatici.html`. Derse, zorluğa, konuya göre süz, ara,
  “Cevapları göster”i kapatıp kendini dene. Sorunlu bir soru olursa kırmızı görünür.
- **Soru eklemek:** `data/sorular.js` dosyasında bir satırı kopyala, değiştir. Doğru cevap her zaman
  şıkların **ilki** olmalı (oyun karıştırır). Sonra soru gözatıcısına ve testlere bak.

### Gelişim Mağazası, Sınırsız Kutu ve Son Sınav
Bölüm sonunda kazandığın **gelişim puanı (GP)** ile Mağaza'dan şunları alabilirsin (ana menüde de **Gelişim Mağazası** tuşu var):

| Yükseltme | Ne yapar |
|---|---|
| Seçim kutusu | 2,7×2,7 cm → 3,3, 4, 6, 8, 10, 13, 16, 20 cm. İlk basamak çok ucuz (50 GP). Kutu büyüdükçe bölümlerde daha çok önemli dosya gelir. |
| Çöp kutusu kapasitesi | 20 → 25, 30, 40, 50, 65, 80, 100 |
| Boşaltma hızı | 3 sn → 2,6 … 0,7 sn |
| Seçim hızı | Simgeler çöpe daha hızlı uçar; kutu çizerken yakındaki simgeler yavaşlar |
| Ekstra çöp kutusu | 1 → 2, 3, 4 (her biri kendi köşesinde; simgeler en yakın boş kutuya uçar). **E** tuşu, fareye en yakın dolu kutuyu boşaltır |
| Güç yuvası | 1 → 2 → 3 |

Fiyatların hepsi `js/ayarlar.js` → `gelisim` bölümündedir.

**Sınırsız Kutu** üç şart ister: kutu 20×20 cm olacak, **Son Sınav** geçilecek ve 900.000 GP birikecek. Mağaza her zaman "Sınırsız Kutu: Puan %34 · Son Sınav: kilitli/açık/geçildi" çizgisini gösterir. Alınca oyunun en büyük kutlaması başlar ve ana menüde kalıcı altın **Sınırsız** rozeti çıkar.

**Son Sınav:** 20×20 kutu alınınca açılır. Çok kalabalık, çok hızlı, bütün simge türleri ve çok sayıda önemli dosya var; geri yükleme yok. Tek bir önemli dosya çöpe giderse sınav biter (puan kaybı yok, istediğin kadar tekrar denersin). Hiç önemli dosya atmadan bitirirsen geçersin.

**Denge:** `araclar/denge.html` sayfası oyuncu tiplerinin Sınırsız Kutu'ya kaç saatte ulaşacağını hesaplar (iyi oyuncu ≈ 30 saat, ortalama ≈ 60 saat). Fiyatları değiştirip sonucu orada görebilirsin.

### İlerlemeni yedekleme
**Ayarlar → İlerleme** bölümünde:
- **İlerlemeyi dışa aktar:** ilerlemen bir koda çevrilir. Kopyalayabilir ya da dosya olarak indirebilirsin.
- **İlerlemeyi içe aktar:** kodu yapıştır (ya da dosyadan seç). Kodun sonunda küçük bir sağlama (checksum) vardır; elle değiştirilmiş ya da bozulmuş kodlar reddedilir. Bu bir kasa değildir, sadece yanlışlıkla bozulan kodları yakalar.
- **İlerlemeyi sıfırla:** oyunun kendi onay penceresiyle sorar, geri alınamaz.

Kayıt dosyası bozulursa oyun çökmez: temiz bir sayfayla açılır ve **son sağlam kopyadan geri yüklemeyi** önerir.

### Geliştirici modu (sadece oyunu yapanlar için)
Oyun adresinin sonuna `?gelistirici=1` ekle (örneğin `index.html?gelistirici=1`). Şifre penceresi açılır. Doğru şifreyle gizli panel açılır: puan ekle, bölüm atla / bölüme git, Son Sınav'ı aç ya da geçildi say, Sınırsız Kutu'yu ver, mini oyunu doğrudan aç, geliştirici kaydını sıfırla. Ayrıca Doğuş yıldızı ekle, doğuş sayısını ayarla, tek bir başarımı ya da hepsini ver. Bu düğmelerle verilen başarımlar geliştirici işaretlidir ve çevrimiçi sayaca gitmez.

- Yanlış şifrede bekleme her denemede 2 sn artar; 5 yanlıştan sonra o oturumda kilitlenir.
- Doğru şifre sadece o tarayıcı oturumunda hatırlanır.
- Geliştirici modunun ilerlemesi **normal kayıttan ayrıdır**; normal kayda dokunulmaz. Çevrimiçi sayaca (Aşama 11) hiçbir şey gönderilmez.
- **Şifrenin kendisi hiçbir yerde yazılı değildir.** `js/ayarlar.js` içinde sadece şifrenin SHA-256 özeti durur.

**Şifreyi değiştirmek için (adım adım):**
1. `araclar/sifre-ozeti.html` dosyasını aç.
2. Yeni şifreni yaz ve **Özeti hesapla**'ya bas, sonra **Özeti kopyala**'ya bas.
3. `js/ayarlar.js` dosyasında `sifreOzeti:` yazan satırı bul, tırnak içindeki eski özeti sil, yenisini yapıştır, kaydet.
4. Oyunu `?gelistirici=1` ile aç ve yeni şifreyi dene.

> **Uyarı:** Bu şifre meraklıları uzak tutar ama gerçek bir kasa değildir. Oyunun kodu herkese açıktır; kısa ya da tahmin edilebilir şifreler denenerek bulunabilir. Uzun, tahmin edilmesi zor bir şifre seç ve ona gerçekten önemli bir şey bağlama.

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
- **Kutu boyu:** Sınırsız / Orta. Orta seçilirse kutu ekranın kısa kenarının yarısı kadar büyür; rekorlar ayrı tutulur.
- **Simgeler birbirine çarpsın:** açıkken simgeler birbirinden seker.
- **Sonsuz mod:** Masaüstünü tamamen temizleyince yeni klasörler gelir; oyun hiç bitmez.
  100, 500, 1.000, 5.000… klasörde kutlama olur. Çıkmak için **Esc**.
- Sonsuz mod kapalıyken bütün klasörleri atınca **bitiş şovu** başlar ve süren kaydedilir.

### Ayarlar
Başlat'taki ya da görev çubuğundaki **Ayarlar** ile (oyunda Esc → Ayarlar) açılır. Solda beş sayfa var: Hesap, Ses, Görüntü, Erişilebilirlik, Kayıt.
- **Sesler açık/kapalı**, **efekt sesleri** düzeyi, **müzik** açık/kapalı ve **müzik düzeyi**.
- **Ekran sarsıntısı:** büyük kombolarda ekran hafifçe sallanır; istemezsen kapat.
- **Titreşim:** attığında ve attıkların çöpe girince telefon hafifçe titrer (yalnızca titreşebilen telefonlarda görünür).
- **Azaltılmış hareket ve parlama:** daha az parçacık, sarsıntı ve parıltı. Bilgisayarında
  "azaltılmış hareket" açıksa bu seçenek kendiliğinden açık gelir.
- **Büyük yazı:** menülerdeki ve simgelerin altındaki yazılar büyür.
- **Tıkla-tıkla kutu:** fareyi basılı tutmak zor gelenler için. Bir kez tıkla (köşe), sonra karşı köşeye tıkla.
  Esc ya da sağ tık iptal eder. Normal sürükleme yine çalışır.
- **Mola hatırlatması** ve **Tam ekran** (F tuşu) de bu ekrandan açılıp kapanır.
Ayarların hatırlanır; oyunu kapatıp açınca aynen kalır.

## 3. Efekt galerisi (oyunun "hissini" ayarlamak için)

`araclar/efekt-galerisi.html` dosyasına çift tıkla.
- Soldaki listede oyundaki **her animasyon ve ses** var. **Kaos Modu** bölümünde virüs, önemli dosya,
  kaçan ve bölünen çöp, güçler, dalga afişi, kritik doluluk, bölüm sonu ve bölüm kaybı da var. Mavi tuşa basınca o efekt tek başına oynar.
  Sağdaki masaüstünde normal oyundaki gibi kutu çizip çöpe de atabilirsin.
- Her efektin altındaki **kaydırıcılarla** süreyi, büyüklüğü, sarsıntıyı… değiştirip hemen tekrar dene.
- **Ses ayarı** kısmını açınca her sesin **düzeyini** ve **perdesini** (incelik/kalınlık) ayrı ayrı ayarlayabilirsin.
- Değiştirdiğin kaydırıcının adı renklenir. Beğendiğin hâle gelince **Ayarları kopyala**'ya bas.
  Çıkan yazı sana `js/ayarlar.js` içinde hangi sayıyı neyle değiştireceğini satır satır söyler.
  Ses ayarları için hazır bir `efektAyar: {...},` satırı verir; `ayarlar.js`'deki `efektAyar: {},`
  satırının yerine yapıştırman yeterli.
- **Sıfırla** her şeyi ilk hâline döndürür. Galeride yaptığın değişiklikler oyuna kendiliğinden geçmez;
  sayfayı yenileyince kaybolur. Kalıcı olsun istersen yukarıdaki gibi `ayarlar.js`'ye yaz.
- **Halka** (`E.halka`) ve **Müzik** kartındaki başlat/durdur/kıs düğmeleri de galeride ayrı denenebilir.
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
| `js/video/motor.js`, `js/video/sahne-1…8.js` | Video dosyalarının içindeki kısa çizgi filmler. Video açılınca yüklenir. Yeni video eklerken `data/dosyalar/muzik_video.js` içindeki `ad` ile aynı adda bir `film(...)` yazılır, `sure` de filmin `sn` değeridir |
| `js/sarki.js` | Müzik dosyalarının ezgisi ve sesleri. Ses dosyası yok: ezgi, şarkının adından ve sözlerinden hesaplanır. |
| `js/geri.js` | Telefonun geri tuşu: oyunu duraklatır, pencereyi kapatır |
| `js/cekirdek.js` | Oyun döngüsü, fare/klavye, ekranlar |
| `js/masaustu.js` | Yüzen simgeler, seçim kutusu, çöpe uçuş |
| `js/cop.js` | Çöp kutusu |
| `js/firtina.js`, `css/firtina.css` | Çöp Fırtınası: pil, takım, bomba/şimşek, kartlar, görevler, rütbe |
| `js/seri.js` | Seri sayacı ve basamak kutlaması (üç modda ortak) |
| `js/serbest.js` | Serbest Mod ve bitiş şovu |
| `js/kaos.js` | Kaos Modu: dalgalar, doluluk, özel simgeler, güçler, öğretici, bölüm sonu |
| `js/minioyunlar/temel.js` | Mini oyun penceresi, süre, karakterler, sonuç sahnesi |
| `js/minioyunlar/*.js` | Sekiz mini oyun (foto, odev, ritim, kayit, sifre, sunum, sistem, gunluk) |
| `js/sorular.js` | Soru motoru: 47 matematik şablonu, zorluk, tekrar etmeme, soru seçimi |
| `js/sorular-ek.js` | 46 ek matematik şablonu: hata bulma, günlük hayat, tersten sorular |
| `data/sorular.js` | 466 elle yazılmış soru (Fen, Türkçe, İnkılap, İngilizce) |
| `js/simgeler.js` | Simgelerin kodla çizilmesi |
| `js/arkaplan.js` | Masaüstü duvar kâğıdı: üst üste duran mavi kâğıtlar (kendi çizimimiz) |
| `js/ikonlar.js` | Arayüzdeki bütün simgeler (kendi çizimlerimiz, SVG) |
| `js/baslat.js` | Başlat menüsü, arama, güç menüsü, görev çubuğu, menüdeki masaüstü |
| `js/paneller.js` | Hızlı ayarlar, takvim ve bildirimler |
| `js/pencere.js` | Pencereleri taşıma, küçültme, büyütme, kapatma |
| `js/sagtik.js` | Sağ tık menüleri: yeni klasör, kopyala, yapıştır, yeniden adlandır, sil, sırala |
| `js/kalici.js` | Oyuncunun kendi açtığı klasör ve belgeleri tarayıcıda saklar (hiçbir yere gönderilmez) |
| `js/gezgin.js` | Klasör ve arşiv pencereleri: arama, sıralama, görünüm, geri/ileri |
| `js/ayarpenceresi.js` | Ayarlar penceresinin sayfaları |
| `js/cizimler.js` | Resim dosyalarının çizimleri: Paint, defter sayfası, ekran görüntüsü (kodla çizilir) |
| `gorseller/foto/` | Resim dosyalarının fotoğrafları. Kaynakları ve lisansı `gorseller/KAYNAKLAR.md` içinde |
| `css/tema.css` | Oyunun renkleri ve ortak parçaları |
| `css/masaustu.css` | Başlat, görev çubuğu, pencere çerçevesi, Ayarlar, dosya gezgini |
| `css/karanlik.css` | Açık ve karanlık modun renk değerleri (en son yüklenir) |
| `js/gorunum.js` | Renk modu: açık, karanlık ya da cihazın ayarı (sistem) |
| `yazi-tipi/` | Selawik yazı tipi. Açık lisanslıdır (SIL OFL 1.1), lisansı klasörün içinde |
| `js/ses.js` | Bütün sesler (kodla üretilir, hazır ses dosyası yok) |
| `js/efektler.js` | Parçacıklar, sarsıntı, havai fişek |
| `js/arayuz.js` | Pencereler, sayaçlar, afişler |
| `js/kayit.js` | İlerlemenin tarayıcıya kaydedilmesi, dışa/içe aktarma, yedek |
| `js/gelisim.js` | Yükseltmeler, fiyatlar, satın alma, Sınırsız Kutu ve Son Sınav koşulları, denge hesabı |
| `js/magaza.js` + `css/magaza.css` | Gelişim Mağazası ekranı ve satın alma animasyonları |
| `js/kayitekrani.js` | İlerleme dışa/içe aktar ve sıfırla pencereleri |
| `js/gelistirici.js` | Geliştirici modu: şifre penceresi ve gizli panel |
| `js/izin.js` | Sayaç için "izin ver / izin verme" sorusu ve Ayarlar > Gizlilik sayfasındaki anahtar |
| `js/sayac.js` | Çevrimiçi sayaç (başarım sırası). Oyunun internete çıkan tek yeri; ayar boşsa hiçbir şey yapmaz |
| `supabase/kurulum.sql` | Sayaç için veritabanı kurulumu (Supabase'e yapıştırılır) |
| `js/yardimci.js` | Küçük yardımcı fonksiyonlar |
| `testler/testler.html` | Otomatik testler |
| `araclar/efekt-galerisi.html` | Efekt galerisi: her ses ve animasyonu tek tek dene ve ayarla |
| `araclar/galeri.js` | Efekt galerisinin listesi ve kaydırıcıları |
| `araclar/soru-gozatici.html` | Bütün soruları okuma, süzme ve kendini deneme sayfası |
| `araclar/denge.html` | Oyuncu tiplerine göre Sınırsız Kutu süresi ve fiyat hesabı |
| `araclar/sifre-ozeti.html` | Geliştirici şifresinin özetini hesaplar |

## 7. Gizlilik (kısaca)

Oyun adını, puanını ya da başka bir kişisel bilgini göndermez. İlerlemen sadece **senin tarayıcında** saklanır.
Reklam, takip ya da gerçek parayla satın alma yoktur.
Çevrimiçi sayaç şu an kapalıdır; açılınca yalnızca izin veren oyuncunun **rastgele** numarası ve "hangi başarım" bilgisi gider (ayrıntı: Aşama 11).

## Aşama 7 – Yeniden Doğuş

- **Açılış:** Sadece Sınırsız Kutu alındıktan sonra. Gelişim Mağazası'ndaki "???" kartı "Yeniden Doğuş" kartına dönüşür.
- **Sıfırlanan:** Yükseltmeler, gelişim puanı, bölüm, Sınırsız Kutu. **Kalan:** Doğuş Yıldızı, Kalıcı Mağaza, görünüm ödülleri, unvan.
- **Yıldız:** 3 + Sınırsız'dan sonra oynanan her 5 bölüm için +1 (Kaos+ açıksa ×2). Sayılar `js/ayarlar.js` → `dogus`.
- **Onay zinciri:** 10–20 adım. Mesaj havuzu `js/dogusmesajlari.js` (130 orta mesaj, görülenler tekrar gelmez). Yer tutucular: `{ad} {saat} {atilan} {dogus} {yildiz} {bolum}`.
- **Kalıcı Mağaza (tavanlı):** Altın Puan, Hızlı Başlangıç, Geri Yükle, Uyarı Işığı, Otomatik Boşaltma, Süpürge Yardımcısı, Ek Mini Oyun Süresi, Güçle Başla, Kombo Ustalığı.
- **Yeni içerik:** 1. doğuş gece teması + Bomba Klasör, 2. Mıknatıs Dosya, 3. günlük.txt ("Günlüğü Sakla"), 5. Kaos+.
- **Görünüm ödülleri (tavansız):** çöp kutusu renkleri, masaüstü temaları, seçim kutusu izleri, simge paketleri, atılma efektleri.
- **Dosyalar:** `js/dogus.js` (mantık), `js/dogusekrani.js` (ekranlar ve animasyon), `css/dogus.css`.
- Geliştirici panelindeki "Yeniden Doğuş'a git" düğmesi Sınırsız Kutu'yu verip Mağaza'yı açar.

## Aşama 8 – Kullanıcı adı

- **İlk açılış:** "Sana nasıl seslenelim?" En fazla 16 karakter (emoji tek sayılır). Boş bırakılırsa komik takma ad önerilir. "Şimdilik ad vermeyeyim" de seçilebilir. Ad Ayarlar'dan her zaman değiştirilebilir.
- **Gizlilik:** Ad sadece oyuncunun tarayıcısında saklanır, hiçbir yere gönderilmez. "Adım kartta görünsün" seçeneği (varsayılan açık) sadece oyuncunun kendi paylaştığı kart/link için geçerli olacak (Aşama 10).
- **Sansür (`js/kullanici.js`, `data/yasakli-kelimeler.js`):** küçük harf (Türkçe İ/ı), Türkçe harf eşleme, sayı/sembol→harf, ayırıcıları atma, tekrar eden harfleri teke indirme. 5 harf ve uzunu kelime içinde de aranır; 4 harf ve kısası sadece tek başına kelime olarak engellenir (Kemal ve Malik geçer, "mal" engellenir). E-posta, telefon (6 haneden uzun sayı) ve web adresleri engellenir. Reddedilince hangi sözcüğün sorun olduğu söylenmez.
- **Aynı kontrol:** ad girerken, değiştirirken ve kayıt içe aktarırken. (Meydan okuma linkinden gelen ad için Aşama 10'da kullanılacak: `O.Kullanici.temizle`.)
- **Türkçe ekler:** `O.Kullanici.ekli('Ali', 'e')` → `Ali'ye`. Ek tipleri: `e`, `i`, `in`, `de`, `den`, `le`. Emoji, sayı ya da ünlüsüz adlarda `null` döner; `hitap(sablon, sablonEksiz)` bu durumda eksiz şablona geçer.
- **Adla hitap (her cümlede değil):** karşılama, Serbest Mod bitiş şovu, yeni rekor, bölüm tamam (bazen), Doğuş zinciri, unvan satırı.
- **Testler:** 360+ masum ad geçiyor, 110+ atlatılmış yasaklı söz ve kişisel bilgi engelleniyor (`data/test-isimler.js`).

## Aşama 9 – Başarımlar
- **36 başarım, 4 nadirlik:** sıradan (daire), nadir (elmas), destansı (altıgen), efsanevi (yıldız). 7 tanesi gizli: kazanılana kadar "???" görünür. Veriler `data/basarimlar.js`, mantık `js/basarimlar.js`.
- **Kutlama kartı:** üstten kayar, nadirlik arttıkça konfeti ve fanfar büyür. Üst üste kazanılanlar sıraya girer; mini oyun, bölüm sonu ve bitiş şovu açıkken kart bekler.
- **Başarımlar ekranı:** menüdeki "Başarımlar" tuşu; ilerleme çubuğu, kazanılanlar renkli, kilitliler soluk. Esc ile menüye dönülür.
- **Çöp Fırtınası başarımları:** ilk bomba, 10. seviye, 6'lı zincir, altın ve elmas madalya. El sürerken kart çıkmaz; adları el sonu ekranında yazar, kart menüde gösterilir.
- **Yaklaşma ipucu:** hedefe çok yaklaşınca küçük bir ipucu (her başarım için bir kez, gizlilere yok).
- **YENİ REKOR** afişi, **oturum özeti** (100+ klasör attıysan) ve **mola hatırlatması** (45 dakikada bir, Ayarlar'dan kapatılır). Hepsi nazik; suçlama yok.
- **Kayıt sürümü 4:** eski kayıtlar otomatik yükseltilir. Geliştirici modunda kazanılan başarımlar `gelistirici` işaretiyle saklanır ve çevrimiçi sayaca gönderilmez (Aşama 11).
- **Sıra bilgisi** ("DÜNYADA İLK", "Öncü") çevrimiçi sayaçla gelir (Aşama 11). Sayaç kurulmamışsa kartlarda görünmez.
- Sayılar `js/ayarlar.js` içindeki `basarim` bölümünde.

## Aşama 10 – Paylaşma
- **Paylaşma kartı:** Rekor, bölüm, Yeniden Doğuş ve başarım anlarında "Paylaş" tuşu çıkar. Tuş 1200×630 bir kart çizer. Oyuncu kartı indirebilir, bağlantıyı kopyalayabilir ya da (telefonda) sistemin paylaşma menüsünü açabilir.
- **Meydan okuma bağlantısı:** Bağlantıya rekor/sıra bilgisi eklenir. Açan arkadaş "Sen de dene!" ekranını görür. Oyuna ilk kez giriyorsa önce eğitim gelir; eğitim bitince ya da atlanınca kabul ettiği meydan okuma açılır. Bağlantıdaki ad da sansürden geçer; geçmezse "Arkadaşın" yazılır.
- **Gizlilik:** Oyun kendiliğinden hiçbir şey paylaşmaz. Her şey oyuncunun tıklamasıyla olur. Ad kartta yalnızca "Adım kartta görünsün" seçeneği açıksa yer alır.
- **Önizleme görseli (`gorseller/onizleme.png`):** Bağlantı WhatsApp, Discord gibi yerlere yapıştırılınca görünen resimdir. Boyutu **1200×630** olmalıdır. Değiştirmek için aynı adla yeni bir resim koy. Adres, `index.html` içindeki `og:image` satırında yazar; site adresini değiştirirsen o satırı da güncelle (tam adres `https://` ile başlamalı).
- **Denemek:** `araclar/efekt-galerisi.html` içindeki "Paylaşma" bölümü.

## Aşama 11 – Çevrimiçi sayaç ("bu başarımı alan kaçıncı kişisin?")

**Durum: kurulu ama şimdilik kapalı** (arkadaşlarla deneme dönemi sayılmasın diye). Açmak için `js/ayarlar.js` içinde `sayac.acik` değerini `true` yap, `gizlilik.html` ve `js/metinler.js` içindeki "şu an kapalı" cümlelerini kaldır. Açmadan önce `supabase/kurulum.sql` dosyasını SQL Editor'da bir kez daha çalıştır; silme işlemi (`oyuncu_sil`) sonradan eklendi, eski kayıtlar bozulmaz. `gizlilik.html` içindeki şartları da tamamla: sorumlu bir yetişkinin adı ve iletişim yolu, KVKK yurt dışına aktarım hazırlığı (standart sözleşme), silme isteğini yerine getirme yolu; metni hukuktan anlayan birine okut. Açılınca, deneme döneminde kazanılmış başarımlar da gönderilir; istenmiyorsa önce bunu ayarla.

Sayaç yalnızca yayındaki sitede çalışır (`yalnizSite` ayarı). Dosyaya çift tıklayınca, test sayfasında ve otomatik denemelerde kimse sayılmaz.
Kapalıyken oyun aynen çalışır, sadece kartlarda sıra görünmez. Aşağıdaki kurulum adımları baştan kurmak isteyenler için duruyor.

Başarım kartında şunlar çıkar: "Bu başarımı alan **7.** kişisin! (Oran: %1,7)", ilk 10 için **Öncü**, ilk kişi için **DÜNYADA İLK**.

### Ne gönderilir, ne gönderilmez?
- Yalnızca oyuncu **izin verirse** gönderilir: **rastgele bir numara** (izin verince tarayıcında üretilir) ve **hangi başarımı kazandığın** (örneğin `ilkTemizlik`).
- Gönderilmeyen: adın, e-postan, kullanıcı adın, rekorların, puanların, ilerlemen. **Hiçbiri.**
- **Silme kendiliğinden olur:** oyuncu Ayarlar > Gizlilik'ten izni kapatınca ya da ilerlemesini sıfırlayınca sunucudaki kaydı da silinir. İnternet yoksa istek bekler, bağlanınca gider. Tarayıcı verisini temizleyen birinin numarası kaybolur, o kayıt bulunamaz.
- **Geliştirici modu** açıkken hiçbir şey gönderilmez. O modda kazanılan başarımlar sonradan da gönderilmez.
- Sayaç **kapalıyken** (`acik: false`) yeni bir şey gönderilmez; yalnızca daha önce istenmiş bir silme bekliyorsa o gider. Adres ve anahtar boşsa oyun internete hiç istek yapmaz.
- İnternet yoksa oyun yine çalışır, başarım yine kutlanır; kartta "Sıran internet gelince hesaplanacak." yazar. İnternet gelince sıra kendiliğinden hesaplanır.
- Bulut servisi (Supabase) kendi teknik kayıtlarını (örneğin isteğin geldiği saat) tutabilir. Bu, hizmetin kendi çalışması içindir; oyun bunlara bakmaz.

### Kurulum (adım adım, yaklaşık 10 dakika, ücretsiz)

**Adım 1 – Hesap aç.** `supabase.com` adresine git, **Start your project** (Projeni başlat) tuşuna bas. GitHub hesabınla ya da e-postayla üye ol.

**Adım 2 – Yeni proje oluştur.** Açılan sayfada **New project** (Yeni proje) tuşuna bas.
- *Name* (Ad): `masaustu-kaosu` yaz.
- *Database Password* (Veritabanı şifresi): **Generate a password** (Şifre üret) tuşuna bas ve bir yere not et. Oyunun içine yazılmayacak.
- *Region* (Bölge): sana yakın bir yer seç (örneğin Frankfurt).
- *Plan*: **Free** (Ücretsiz) kalsın.
- **Create new project** tuşuna bas. Proje 1–2 dakikada hazır olur.

**Adım 3 – Veritabanını kur.** Sol menüde **SQL Editor** (SQL Düzenleyici) yazısına tıkla, sonra **New query** (Yeni sorgu) de.
- Bu projedeki `supabase/kurulum.sql` dosyasını aç, **içindekilerin hepsini** kopyala ve boş kutuya yapıştır.
- Sağ alttaki **Run** (Çalıştır) tuşuna bas. Altta **Success** (Başarılı) yazmalı. Hata çıkarsa ekran görüntüsünü bana ya da öğretmenine göster.
- Bu dosya tabloları ve üç küçük işlemi (`oyuncu_kaydet`, `basarim_al`, `oyuncu_sil`) kurar. Tablolara dışarıdan doğrudan erişim **kapalıdır**; oyun yalnızca bu üç işlemi çağırabilir.

**Adım 4 – Adresi ve anahtarı bul.** Sol menünün en altındaki **Project Settings** (Proje ayarları, dişli simgesi) → **API** (ya da **API Keys**) sayfasına git.
- **Project URL** (Proje adresi) yazan satırı kopyala. Şuna benzer: `https://abcdefgh.supabase.co`
- **Herkese açık anahtarı** kopyala: **anon public** (eski adı) ya da **Publishable key** (yeni adı, `sb_publishable_...` ile başlar).

> ⚠️ **ÇOK ÖNEMLİ:** Aynı sayfada **service_role** ya da **secret** diye ikinci bir anahtar da vardır. **Onu ASLA kopyalama, oyuna yazma, GitHub'a koyma.** Onunla veritabanının her şeyi yapılabilir. Oyuna yalnızca **anon / publishable** anahtar girer (o herkese açık olacak şekilde tasarlanmıştır ve zararsızdır).

**Adım 5 – Oyuna yaz.** `js/ayarlar.js` dosyasını aç, `sayac:` bölümünü bul:

```js
sayac: {
  url: 'https://abcdefgh.supabase.co',   // Adım 4'teki Project URL
  anahtar: 'sb_publishable_...',         // Adım 4'teki anon/publishable anahtar
  ...
}
```

Sonra `index.html` dosyasında `connect-src 'self';` yazan yeri bul ve kendi adresini ekle: `connect-src 'self' https://abcdefgh.supabase.co;`
Oyunu başka bir adreste yayınlıyorsan `yalnizSite` değerini de o sitenin adıyla değiştir.
Bunları yapmazsan tarayıcı sayaca bağlanmayı engeller (güvenlik için böyle: oyun izin vermediğin hiçbir adrese bağlanamaz).

Dosyayı kaydet. Siteyi GitHub'a yüklediysen yeni sürümü gönder (push); 1–2 dakika sonra siteyi **Ctrl + Shift + R** ile yenile.

**Adım 6 – Dene.** Oyunda bir başarım kazan (örneğin Serbest Mod'da bir masaüstünü temizle). Kartta önce "Sıran hesaplanıyor…", sonra sıran çıkmalı. Supabase'te **Table Editor** → `basarim_kayitlari` tablosunda yeni satırı görürsün. Orada isim, e-posta gibi bir şey **olmamalı**; sadece numara, başarım adı, sıra ve saat vardır.

### Sonradan bilmen gerekenler
- **Yeni başarım eklersen:** `data/basarimlar.js`'e ekledikten sonra yeni `id`'yi `supabase/kurulum.sql` içindeki başarım listesine de ekle ve SQL dosyasını **yeniden çalıştır** (zararsızdır, eskileri bozmaz). Yoksa sunucu yeni başarımı tanımaz.
- **Ücretsiz proje uyuyabilir:** Supabase ücretsiz projeleri bir hafta hiç kullanılmazsa duraklatabilir. Oyun bu durumda sorunsuz devam eder (sadece sıra "internet gelince hesaplanacak" der). Supabase sayfasından **Restore project** (Projeyi geri getir) diyerek açabilirsin.
- **Hile:** Sunucu tarafı basit önlemler alır (bilinmeyen başarım kabul etmez, aynı kişiye ikinci sıra vermez, kısa sürede çok fazla yeni oyuncuyu reddeder). Ama oyun tarayıcıda çalıştığı için bu sayaç **%100 hile korumalı değildir**; eğlence amaçlı bir sayıdır, yarışma sonucu gibi kullanma.
- **Sınamak (internetsiz):** `araclar/efekt-galerisi.html` → "Çevrimiçi sayaç (sahte sunucu)" kartı gerçek internete çıkmadan akışı gösterir.
- **Ayarlar** (`js/ayarlar.js`, `sayac`): `oncuEsigi` (Öncü kaç kişiye kadar, varsayılan 10), `cerceveEsigi` (özel çerçeve kaç kişiye kadar, 100), `yuzdeEnAzOyuncu` (yüzde en az kaç oyuncu olunca gösterilir, 50), `zamanAsimi`, `tekrarSaniye`, `enCokDeneme`.


## Aşama 12 – Cila, erişilebilirlik ve yayına hazırlık

### Yeni olanlar
- **Gizlilik sayfası:** ana menüde **Gizlilik** tuşu. Metin `js/metinler.js` içinde `gizlilikMaddeler` listesindedir; sayaç ya da başka bir şey değişirse oradaki cümleleri güncelle.
- **Erişilebilirlik:** Ayarlar > *Erişilebilirlik* altında **Büyük yazı** ve **Tıkla-tıkla kutu**. Simgeler renge bağlı değil: önemli dosya altın çerçeveli ve yıldızlı, virüs uyarı üçgenli, kaçan simge ayakkabılı. Yani renk körü olanlar da şekilden ayırt eder. Sarsıntı ve azaltılmış hareket önceden vardı.
- **Testler:** `testler/testler.html` içinde "Erişilebilirlik ve gizlilik" grubu.

### Soru eklemek
`data/sorular.js` dosyasına ders (`d`), zorluk, konu, soru, şıklar ve doğru cevap eklenir; mevcut bir soruyu kopyalayıp değiştirmek en kolayıdır.
Eklediğin sorular `araclar/soru-gozatici.html` sayfasında görünür; hatalı biçim varsa orada kırmızı çerçeveyle işaretlenir. Sonra `testler/testler.html`'i aç, hepsi yeşil olmalı.

### Yasaklı kelime eklemek (kullanıcı adı sansürü)
`data/yasakli-kelimeler.js` dosyasındaki listeye küçük harfle ekle. Çok kısa sözcükler yalnızca tek başına engellenir (Kemal gibi masum adlar yanlışlıkla engellenmesin diye). Ekledikten sonra testlerdeki "Kullanıcı adı" grubunun geçtiğine bak.

### Denge ayarı (zorluk, hız, fiyatlar)
Bütün sayılar `js/ayarlar.js` içindedir, her satırın yanında açıklama var. `araclar/denge.html` sayfası oyuncu tiplerinin Sınırsız Kutu'ya kaç saatte ulaşacağını hesaplar; fiyatları değiştirip sonucu orada görebilirsin. Bir sayıyı değiştirince oyunu ve **Efekt galerisini** yenileyip hissine bak.

### GitHub Pages'te yayınlamak (adım adım)
1. GitHub'da bir depo aç (örneğin `masaustu-kaosu`) ve bu klasörün içindekileri yükle.
2. Depoda **Settings > Pages** sayfasına git.
3. **Source** olarak **Deploy from a branch**, **Branch** olarak **main** ve klasör olarak **/ (root)** seç, **Save** de.
4. 1–5 dakika sonra sayfanın üstünde adresin çıkar: `https://KULLANICI.github.io/DEPO/`
5. Yeni bir sürüm yüklediğinde site 1–2 dakikada kendiliğinden güncellenir. Eski hâli görürsen Ctrl+Shift+R ile yenile.
6. Adresi değiştirirsen `index.html` içindeki `og:image` ve `og:url` satırlarını da yeni adrese göre güncelle (link önizleme resmi `gorseller/onizleme.png`, 1200×630).

### Yayından önce
- **Ad ve telif:** "Masaüstü Kaosu" adının başka bir oyun ya da ürünle karışıp karışmadığını internette ve marka sorgulama sitelerinde sen kontrol et. Oyundaki bütün çizimler ve sesler kodla üretilmiştir; dışarıdan resim, ses ya da yazı tipi kullanılmamıştır.
- **Gizlilik sayfasını bir öğretmen ya da ailenle birlikte oku.** Oyunu geniş kitleye yaymadan önce metnin doğru ve anlaşılır olduğundan emin olun.
- **Çevrimiçi sayaç:** kurulu, şimdilik kapalı (Aşama 11, `sayac.acik`). Arada bir Supabase sayfasına bak; ücretsiz proje uzun süre kullanılmazsa uyuyabilir.
- **Sesleri** farklı cihazlarda dinle: çok yüksek ya da rahatsız edici gelen bir ses varsa `js/ses.js` içinde düzeyini düşür.

## Dosya içerikleri (simgeye çift tıkla)

Masaüstündeki bir simgeye **çift tıklayınca** adına uygun içerik açılır (belge, resim, sunum, tablo, müzik, video, klasör...). Ayarlardaki "Çift tıkla aç" kapatılırsa tek tık hemen çöpe gönderir.

- Konular `data/dosyalar/*.js` içindedir. Her konu `window.Oyun.DOSYA_KONULARI.push({...})` ile eklenir. Tür başına şema `js/dosya.js` başındaki yorumda ve mevcut dosyalarda görülür.
- Her konu 5 ada çıkar (`ad`, `ad (2)`, `ad - Kopya`, `ad_son`, `ad_eski`) ve hepsi karışık bir torbadan çekilir; **torba bitmeden aynı ad gelmez**.
- **Özel adlar:** önemli dosyalar (`aile_fotoğrafları.jpg`, `ödev.docx`…), `günlük.txt` ve virüs adları `window.Oyun.DOSYA_OZEL` içinde (`data/dosyalar/klasor_arsiv_program.js`) kendi içeriğini taşır. Havuzda olmayan başka bir ad (klasör/arşiv içindekiler gibi) açılırsa rastgele konu seçilmez; `DOSYA_SABLON` şablonlarından adına dayanan kısa, kuru bir mini içerik çıkar.
- Resim konusunda `foto` (`gorseller/foto/` içindeki dosya adı) ya da `cizim` (`js/cizimler.js` içindeki ad) yazar. Resmin altına şaka yazısı konmaz. Yeni fotoğraf eklersen kaynağını ve lisansını `gorseller/KAYNAKLAR.md`'ye yaz; tanınan yüz ve marka kullanma.
- Tablolarda sayı hücreleri ondalıkta virgülle gösterilir (`82,3`).
- Yeni konu eklemek için ilgili dosyanın sonuna bir kayıt ekle, `index.html`'i değiştirmen gerekmez. Konular zararsız, kişisel veri / bağlantı / telefon / telifli söz içermeyen metinler olmalı.
