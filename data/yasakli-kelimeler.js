/* Masaüstü Kaosu – kullanıcı adı sansürü için yasaklı sözcükler.
   Yazım: küçük harf, Türkçe harfler olduğu gibi yazılabilir; js/kullanici.js listeyi sadeleştirip (ı→i, ş→s … tekrar eden harfler teke) kullanır.
   - kisa: 4 harf ve kısası, ya da masum isimlerle karışabilecek sözcükler. Sadece TEK BAŞINA kelime olarak engellenir
     (örn. "mal" engellenir ama "Kemal" ve "Malik" geçer).
   - uzun: 5 harf ve uzunu. Adın içinde geçse bile engellenir (boşluk, nokta, tire atılarak bitişik halde aranır).
   Reddedilince oyuncuya hangi sözcüğün sorun olduğu SÖYLENMEZ. */
window.Oyun = window.Oyun || {};
window.Oyun.YASAKLI = {
  kisa: [
    // Türkçe
    'amk', 'aq', 'sik', 'got', 'göt', 'bok', 'oç', 'oc', 'pic', 'piç', 'mal', 'ibne', 'yarak', 'amcik', 'seks', 'sex', 'dalyarak',
    'orospu', 'kahpe', 'puşt', 'pust', 'gavat', 'sürtük', 'surtuk',
    // İngilizce
    'ass', 'fuck', 'shit', 'dick', 'cock', 'cunt', 'fag', 'slut', 'porn', 'rape', 'nigga', 'kike', 'twat', 'wank', 'anal',
  ],
  uzun: [
    // Türkçe küfür ve hakaret
    'orospu', 'orospuçocuğu', 'siktir', 'sikik', 'sikeyim', 'sikis', 'sikim', 'yarrak', 'yarrağ', 'amcık', 'amına', 'amina', 'ananı', 'anani', 'ananisikeyim',
    'götveren', 'gotveren', 'göt veren', 'pezevenk', 'kahpe', 'sürtük', 'fahişe', 'fahise', 'puşt', 'ibne', 'gavat', 'dangalak', 'gerizekalı', 'gerizekali',
    'aptal', 'salak', 'şerefsiz', 'serefsiz', 'namussuz', 'haysiyetsiz', 'yavşak', 'yavsak', 'mallar', 'embesil', 'beyinsiz', 'kaltak', 'orospu',
    'taşak', 'tasak', 'daşak', 'sikicem', 'sikerim', 'sokarım', 'sokarim', 'amcuk', 'ananısikerim',
    // cinsel
    'porno', 'pornografi', 'erotik', 'cinsel', 'vajina', 'penis', 'mastürbasyon', 'masturbasyon', 'sevişmek', 'sevismek', 'orgazm',
    // ırkçı / ayrımcı / nefret
    'nigger', 'nigga', 'zenci', 'hitler', 'nazist', 'faggot', 'retard', 'tranny', 'terörist', 'terorist', 'gavur', 'çingene', 'cingene',
    // İngilizce
    'fucker', 'fucking', 'motherfucker', 'bitch', 'bastard', 'asshole', 'whore', 'pussy', 'dickhead', 'cumshot', 'blowjob', 'handjob', 'bullshit', 'shitty',
    // kişisel bilgi / bağlantı izleri (noktalı adresler ayrıca kontrol edilir)
    'http', 'https', 'www', 'gmail', 'hotmail', 'outlook', 'yahoo', 'whatsapp', 'instagram', 'discord', 'snapchat', 'telegram',
  ],
};
