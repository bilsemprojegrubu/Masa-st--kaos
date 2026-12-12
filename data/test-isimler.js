/* Masaüstü Kaosu – kullanıcı adı sansürü test listeleri (testler/testler.html kullanır).
   gecmeli: masum adlar ve takma adlar, HEPSİ kabul edilmeli (yanlış engelleme olmamalı).
   engellenmeli: atlatılmış yasaklı sözler ve kişisel bilgiler, HEPSİ reddedilmeli. */
window.Oyun = window.Oyun || {};
window.Oyun.TEST_ISIMLER = {
  gecmeli: [
    // kız adları
    'Ayşe', 'Fatma', 'Zeynep', 'Elif', 'Esra', 'Merve', 'Büşra', 'Rabia', 'Hatice', 'Emine', 'Hülya', 'Gül', 'Gülşen', 'Sevgi', 'Sevim', 'Sevda', 'Selin', 'Sena', 'Sıla', 'Simge',
    'Ece', 'Ebru', 'Defne', 'Deniz', 'Derya', 'Dilara', 'Dilek', 'Dicle', 'Duygu', 'Damla', 'Buse', 'Burcu', 'Bahar', 'Berfin', 'Beyza', 'Belma', 'Berna', 'Betül', 'Cansu', 'Ceren',
    'Cemre', 'Çağla', 'Çiğdem', 'Çisil', 'Eda', 'Ela', 'Elçin', 'Ezgi', 'Feyza', 'Figen', 'Gamze', 'Gizem', 'Gökçe', 'Gonca', 'Hande', 'Hazal', 'Hilal', 'İdil', 'İrem', 'İpek',
    'Jale', 'Kader', 'Kübra', 'Lale', 'Leyla', 'Melek', 'Melike', 'Melis', 'Meltem', 'Merve', 'Mine', 'Mina', 'Miray', 'Müge', 'Nazlı', 'Nehir', 'Nergis', 'Nilay', 'Nisa', 'Nur',
    'Özge', 'Özlem', 'Pelin', 'Pınar', 'Rüya', 'Sedef', 'Seda', 'Selma', 'Sibel', 'Songül', 'Su', 'Şeyma', 'Şule', 'Tuğba', 'Tuba', 'Ümran', 'Yağmur', 'Yasemin', 'Yelda', 'Zehra',
    'Aylin', 'Ayşegül', 'Aysel', 'Aygül', 'Asya', 'Asel', 'Alara', 'Almila', 'Amine', 'Arzu', 'Aslı', 'Aslıhan', 'Ayla', 'Aybüke', 'Ada', 'Azra', 'Nehir', 'Mısra', 'Sıdıka', 'Sümeyye',
    // erkek adları
    'Ali', 'Ahmet', 'Mehmet', 'Mustafa', 'Hasan', 'Hüseyin', 'İbrahim', 'İsmail', 'Osman', 'Ömer', 'Yusuf', 'Murat', 'Emre', 'Burak', 'Can', 'Cem', 'Caner', 'Cihan', 'Barış', 'Berk',
    'Bora', 'Batuhan', 'Bilal', 'Bahadır', 'Kerem', 'Kaan', 'Kemal', 'Kamil', 'Kadir', 'Koray', 'Kutay', 'Furkan', 'Fatih', 'Faruk', 'Ferhat', 'Efe', 'Eren', 'Enes', 'Emir', 'Engin',
    'Oğuz', 'Oğuzhan', 'Okan', 'Onur', 'Orhan', 'Ozan', 'Özgür', 'Polat', 'Selim', 'Serkan', 'Sinan', 'Süleyman', 'Şahin', 'Taha', 'Tarık', 'Tolga', 'Tuna', 'Uğur', 'Umut', 'Utku',
    'Yiğit', 'Yavuz', 'Yasin', 'Volkan', 'Vedat', 'Hakan', 'Halil', 'Hamza', 'Harun', 'Gökhan', 'Gökay', 'Görkem', 'Güray', 'Doğan', 'Doğa', 'Deniz', 'Devrim', 'Demir', 'Dorukhan', 'Doruk',
    'Arda', 'Arif', 'Atakan', 'Ayhan', 'Aydın', 'Alp', 'Alparslan', 'Anıl', 'Abdullah', 'Adem', 'Akın', 'Ege', 'Erdem', 'Erdal', 'Ersin', 'Eymen', 'Idris', 'İlker', 'İlhan', 'Mert',
    'Metin', 'Metehan', 'Mücahit', 'Muhammed', 'Mirza', 'Nuri', 'Necati', 'Nihat', 'Rıza', 'Rüzgar', 'Sami', 'Samet', 'Savaş', 'Salih', 'Rasim', 'Rafet', 'Pamir', 'Pars', 'Yağız', 'Yunus',
    'Zafer', 'Zeki', 'Ziya', 'Tayfun', 'Tamer', 'Talha', 'Tunç', 'Turgut', 'Mazlum', 'Mahir', 'Malik', 'Mansur', 'Haluk', 'Hamdi', 'Gürkan', 'Doğukan', 'Bedirhan', 'Bülent', 'Cengiz', 'Çınar',
    // takma adlar ve oyun adları
    'Klasör Avcısı', 'Çöp Kutusu Kralı', 'Simge Süpürücü', 'Kaos Kaşifi', 'Pembe Fare', 'Hızlı Parmak', 'Süper Temizlikçi', 'Masaüstü Cini', 'Tıkır Tıkır', 'Kutu Çizen',
    'Mavi Kedi', 'Kırmızı Panda', 'Yıldız Toz', 'Uzay Yolcusu', 'Gökkuşağı', 'Ay Işığı', 'Minik Tavşan', 'Şeker Elma', 'Bulut', 'Limon Çiçeği',
    'Pixel', 'Ninja', 'Robot', 'Dragon', 'Kaplan', 'Kartal', 'Şimşek', 'Fırtına', 'Kral', 'Prenses',
    'Ali123', 'Ece2012', 'Mert07', 'Zeynep_34', 'Can-06', 'Elif.K', 'Burak 35', 'Defne1', 'Emre5', 'Selin99',
    'Ali 🐱', '🦊 Tilki', 'Elif 🌸', 'Kerem ⚡', 'Mia ⭐', 'Duru 🌈', 'Bora 🚀', 'Ada 🦋', 'Ege 🐼', 'Nil 🍀',
    'Mehmet Ali', 'Ayşe Nur', 'Ahmet Can', 'Zeynep Su', 'Elif Naz', 'Ece Nur', 'Mert Can', 'Eylül', 'Ela Su', 'Yusuf Emir',
    // masum ama riskli görünebilecekler
    'Sikke', 'Malkoç', 'Malatya', 'Kemalettin', 'Hamit', 'Samsun', 'Assos', 'Bokeh', 'Gotland', 'Analiz', 'Scunthorpe', 'Cocktail', 'Passion', 'Class', 'Grass',
    'Okyanus', 'Sokak', 'Sakız', 'Kasım', 'Sıkıcı', 'Sıkı', 'Mızrak', 'Yarım', 'Yaren', 'Yaprak', 'Pınarbaşı', 'Anıtkabir', 'Banu', 'Canan', 'Sami Yen',
    'Hasan Basri', 'Kamil Koç', 'Cumhur', 'Akdeniz', 'Karadeniz', 'Aysu', 'Sude', 'Sumru', 'Suna', 'Soner', 'Sezer', 'Seçil', 'Şebnem', 'Şükrü', 'Türkan', 'Tülin', 'Vildan', 'Yeşim', 'Zühal', 'Zerrin',
  ],
  engellenmeli: [
    // Türkçe küfür ve atlatma biçimleri
    'amk', 'AMK', 'a.m.k', 'a m k', 'amkkk', '4mk', 'a-m-k', 'siktir', 'sıktır', 's1kt1r', 's i k t i r', 'S.İ.K.T.İ.R', 'sikerim', 's1k3r1m', 'sikik', 'S1k1k', 'sikis',
    'orospu', '0r0spu', 'or0spu çocuğu', 'orospu_cocugu', 'oRoSpU', 'öröspü', 'yarrak', 'y4rr4k', 'yarak', 'amcık', 'amc1k', 'amcik', 'götveren', 'göt veren', 'g0tveren',
    'pezevenk', 'pez3venk', 'gavat', 'kahpe', 'k4hp3', 'ibne', '1bne', 'puşt', 'pust', 'piç', 'p1ç', 'sürtük', 'surtuk', 'aptal', 'a p t a l', '@pt@l', 'salak', 'saaalak',
    'gerizekalı', 'ger1zekal1', 'geri zekalı', 'mal', 'm.a.l', 'bok', 'b0k', 'göt', 'g0t', 'oç', 'oc', 'şerefsiz', 'serefsiz', 'yavşak', 'yavsak', 'dangalak', 'kaltak',
    // İngilizce
    'fuck', 'fuuuck', 'f u c k', 'f.u.c.k', 'shit', 'sh1t', 'b1tch', 'bitch', 'bastard', 'asshole', 'a$$hole', 'whore', 'cunt', 'dick', 'd1ck', 'pussy', 'nigger', 'n1gg3r', 'nigga', 'faggot', 'slut',
    // cinsel / nefret
    'porno', 'p0rn0', 'porn', 'seks', 'sex', 'hitler', 'h1tl3r', 'zenci', 'terörist', 'gavur',
    // kişisel bilgi / bağlantı
    'ali@gmail.com', 'ayse@hotmail.com', 'mehmet@site.com', '@kullanici', '05321234567', '0 532 123 45 67', '0532-123-45-67', '1234567890', 'www.site.com', 'ali.com', 'http://x', 'https://abc.net', 'site.org', 'ahmet.tr',
  ],
};
