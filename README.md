# Masaüstü Kaosu

Masaüstünde yüzen klasörleri **seçim kutusuyla** yakala, **çöpe fırlat!**
Tarayıcıda çalışan, kurulum gerektirmeyen bir oyun.

> Bu dosya, oyun geliştikçe aşama aşama büyüyecek.

---

**İnternetten oyna:** https://bilsemprojegrubu.github.io/masaustu-kaosu/

## 1. Oyunu çalıştırmak

1. `masaustu-kaosu` klasörünü aç.
2. **`index.html`** dosyasına **çift tıkla**.
3. Oyun tarayıcında açılır. İnternet gerekmez.

Öneri: Chrome, Edge ya da Firefox'un güncel sürümünü kullan.

## 2. Nasıl oynanır (şimdilik: Serbest Mod)

- Masaüstünde **boş bir yere bas**, fareyi **sürükle**: bir seçim kutusu çıkar.
- Kutunun içine giren simgeler seçilir. **Fareyi bırakınca** hepsi uçarak çöp kutusuna gider.
- Tek bir simgeye tıklarsan sadece o simge çöpe gider.
- Ne kadar çok simgeyi tek kutuda yakalarsan kombo o kadar büyük olur.
- **Çöpü boşaltmanın üç yolu var:**
  - çöp kutusuna **sağ tıkla** → "Çöpü Boşalt",
  - fareyi **çöp kutusunun üstüne getir** → çıkan **"Boşalt"** tuşuna bas,
  - klavyede **E** tuşuna bas.
- **Esc**: oyunu duraklatır. Sekmeyi değiştirince oyun kendiliğinden durur.

### Serbest Mod ayarları
- **Klasör sayısı:** 1 ile 1000 arası.
- **Yüzme hızı:** Durgun / Sakin / Hareketli.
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
- Soldaki listede oyundaki **her animasyon ve ses** var. **▶** tuşuna basınca o efekt tek başına oynar.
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

## 7. Gizlilik (kısaca)

Oyun hiçbir kişisel bilgi toplamaz. İlerlemen sadece **senin tarayıcında** saklanır.
Reklam, takip ya da gerçek parayla satın alma yoktur.
