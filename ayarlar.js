/*
  DERYA ÇÖRDÜK GÜZELLİK SALONU: SİTE AYARLARI
  ---------------------------------------------
  Sitedeki bütün bilgiler bu dosyadan okunur. Fiyat, süre, telefon,
  çalışma saati veya kampanya değişince yalnız burayı düzenleyin,
  kaydedin, sayfayı yenileyin.

  Fiyatı bilinmeyen hizmete fiyat: null yazılır, sitede "Bilgi alınız" görünür.

  Fiyatlar TL, süreler dakikadır.
*/

window.SALON = {
  ad: "Derya Çördük",
  altAd: "Güzellik Salonu",
  slogan: "Randevulu, kişiye özel güzellik ve bakım",

  iletisim: {
    // başında 90 olacak şekilde, boşluksuz
    whatsapp: "905362339227",
    telefon: "0 (536) 233 92 27",
    // Instagram kullanıcı adı, @ olmadan
    instagram: "deryacordukbeauty_izmir",
    adres: "Zeytinalanı Mah., Urla / İzmir",
    adresTarifi: "Urla'dan Güzelbahçe yönüne giderken yol üzerinde",
    // Salonun pini (38.369911, 26.839639). Google Haritalar "Paylaş" bağlantısı.
    haritaLinki: "https://maps.app.goo.gl/1uZE2ZW8V5BvtRhb9"
  },

  // 0 = Pazar, 1 = Pazartesi ... 6 = Cumartesi. null = kapalı.
  calismaSaatleri: {
    0: null,
    1: ["09:00", "18:00"],
    2: ["09:00", "18:00"],
    3: ["09:00", "18:00"],
    4: ["09:00", "18:00"],
    5: ["09:00", "18:00"],
    6: ["09:00", "17:00"]
  },
  // Google randevu sisteminin "Web uygulaması" adresi (https://script.google.com/macros/s/.../exec).
  // Boş bırakılırsa randevu talepleri yalnızca WhatsApp mesajı olarak gönderilir.
  randevuSistemi: "https://script.google.com/macros/s/AKfycbwe76M7sNuMYVfIOT-1fMyynKBlM2GPwB75gEht5PzCKfXr8aMWqcui_oi_lMUBvZn7jw/exec",

  randevuAraligiDk: 30,      // saat seçenekleri kaç dakikada bir
  // Salonun açılış günü (yıl-ay-gün). Bundan önceki günlere sitede randevu verilmez.
  ilkRandevuGunu: "2027-01-04",
  enErkenGunSonra: 0,        // 0 = bugün için de randevu alınabilir
  enGecGunSonra: 45,         // kaç gün ilerisine randevu alınabilir

  // Açılış fiyatlarının (acilis) geçerli olduğu son gün. Sonrasında site kendiliğinden güncel fiyata döner.
  acilisSonGun: "2027-01-31",

  // Hizmete kim bakıyor: uzman "tirnak" ise tırnak uzmanı, yazılmamışsa estetisyen.
  // Aynı uzmana aynı saatte tek randevu verilir. Kategori eklenir veya adı değişirse
  // google/randevu-sistemi.gs içindeki TIRNAK_KATEGORILERI de güncellenir.

  kampanyalar: [
    {
      baslik: "Açılışa Özel Fiyatlar",
      metin: "Tırnak, manikür, pedikür, cilt bakımı, iğnesiz mezoterapi, lazer ve iğneli epilasyonda açılış fiyatlarımız 31 Ocak 2027'ye kadar geçerli.",
      etiket: "Açılışa özel",
      sonGun: "2027-01-31"
    },
    {
      baslik: "Lazer Epilasyon Tanışma Ayrıcalığı",
      metin: "İlk seansınızda ücretsiz cilt ve kıl analizi, paket alımlarında seans başına özel fiyat.",
      etiket: "Yeni müşterilere"
    },
    {
      baslik: "Mezoterapi Kür Paketi",
      metin: "İğnesiz saç mezoterapisinde 5 seanslık kür paketi.",
      etiket: "Paket"
    },
    {
      baslik: "Arkadaşını Getir",
      metin: "Tavsiyenizle gelen her yeni misafirimiz için bir sonraki bakımınızda size özel indirim.",
      etiket: "Sadakat"
    }
  ],

  hizmetler: [
    {
      kod: "cilt",
      kategori: "Cilt Bakımı",
      ozet: "Cilt analizine dayalı, cilt tipinize özel profesyonel bakım protokolleri.",
      kalemler: [
        { ad: "Klasik Cilt Bakımı", sure: 60, fiyat: 1700, acilis: 1000, not: "Derin temizlik" },
        { ad: "Hydrafacial Cilt Bakımı", sure: 90, fiyat: 2000, acilis: 1500 },
        { ad: "Akne Bakımı", sure: 60, fiyat: 2000, acilis: 1500 },
        { ad: "Yosun Peeling", sure: 60, fiyat: 2500, acilis: 2000 },
        { ad: "Leke Bakımı (tek seans)", sure: 60, fiyat: 3000, acilis: 2500, not: "Evde devam ürünü kullanımı gereklidir" },
        { ad: "Hydrafacial Cilt Bakımı Paketi", sure: 90, fiyat: 4000, acilis: 3000, not: "Somon DNA iğnesiz mezoterapi ve cilt yenileme ile" },
        { ad: "Cam Cilt Bakımı", sure: 60, fiyat: 3000, acilis: 2000 }
      ],
      ekBaslik: "Paket",
      ekNot: "Paket için tek seans randevusu alıp not alanına yazabilirsiniz.",
      ekler: [
        { ad: "Leke Bakımı (4 seans)", fiyat: 10000, acilis: 9000 }
      ]
    },
    {
      kod: "lazer",
      kategori: "Lazer Epilasyon",
      ozet: "Cilt ve kıl tipine göre ayarlanan, konforlu ve kalıcı sonuç hedefleyen uygulama.",
      kalemler: [
        { ad: "Lazer: Bıyık", sure: 15, fiyat: 400, acilis: 300 },
        { ad: "Lazer: Çene", sure: 15, fiyat: 450, acilis: 350 },
        { ad: "Lazer: Komple Yüz", sure: 30, fiyat: 1000, acilis: 750 },
        { ad: "Lazer: Boyun", sure: 15, fiyat: 600, acilis: 450 },
        { ad: "Lazer: Koltuk Altı", sure: 15, fiyat: 800, acilis: 600 },
        { ad: "Lazer: Yarım Kol", sure: 30, fiyat: 1000, acilis: 750 },
        { ad: "Lazer: Tüm Kol", sure: 30, fiyat: 1500, acilis: 1100 },
        { ad: "Lazer: El Üstü", sure: 15, fiyat: 450, acilis: 350 },
        { ad: "Lazer: Göbek Çizgisi", sure: 15, fiyat: 600, acilis: 450 },
        { ad: "Lazer: Göğüs", sure: 30, fiyat: 1800, acilis: 1350 },
        { ad: "Lazer: Kalça", sure: 30, fiyat: 1300, acilis: 950 },
        { ad: "Lazer: Bikini", sure: 30, fiyat: 1800, acilis: 1350 },
        { ad: "Lazer: Yarım Bacak", sure: 30, fiyat: 1700, acilis: 1250 },
        { ad: "Lazer: Tüm Bacak", sure: 45, fiyat: 2800, acilis: 2100 },
        { ad: "Lazer: Tüm Vücut", sure: 90, fiyat: 7500, acilis: 5500 }
      ],
      ekBaslik: "4 seanslık paketler",
      ekNot: "Paket için bölgenizden ilk seans randevusunu alıp not alanına paket istediğinizi yazabilirsiniz.",
      ekler: [
        { ad: "Bıyık (4 seans)", fiyat: 1600, acilis: 1050 },
        { ad: "Çene (4 seans)", fiyat: 1800, acilis: 1250 },
        { ad: "Komple Yüz (4 seans)", fiyat: 4000, acilis: 2700 },
        { ad: "Koltuk Altı (4 seans)", fiyat: 3200, acilis: 2150 },
        { ad: "Yarım Kol (4 seans)", fiyat: 4000, acilis: 2700 },
        { ad: "Tüm Kol (4 seans)", fiyat: 6000, acilis: 3950 },
        { ad: "El Üstü (4 seans)", fiyat: 1800, acilis: 1250 },
        { ad: "Göbek Çizgisi (4 seans)", fiyat: 2400, acilis: 1600 },
        { ad: "Göğüs (4 seans)", fiyat: 7200, acilis: 4850 },
        { ad: "Kalça (4 seans)", fiyat: 5200, acilis: 3400 },
        { ad: "Bikini (4 seans)", fiyat: 7200, acilis: 4850 },
        { ad: "Yarım Bacak (4 seans)", fiyat: 6800, acilis: 4500 },
        { ad: "Tüm Bacak (4 seans)", fiyat: 11200, acilis: 7550 },
        { ad: "Tüm Vücut (4 seans)", fiyat: 30000, acilis: 19800 }
      ]
    },
    {
      kod: "igneli",
      kategori: "İğneli Epilasyon",
      ozet: "Beyaz, sarı ve ince tüyler dahil her kıl tipinde uygulanır. Ücret dakika üzerinden hesaplanır.",
      kalemler: [
        { ad: "İğneli Epilasyon: 15 dk", sure: 15, fiyat: 1500, acilis: 900 },
        { ad: "İğneli Epilasyon: 30 dk", sure: 30, fiyat: 3000, acilis: 1800 },
        { ad: "İğneli Epilasyon: 60 dk", sure: 60, fiyat: 6000, acilis: 3600 }
      ]
    },
    {
      kod: "agda",
      kategori: "Ağda",
      ozet: "Hijyenik koşullarda, bölgeye özel özenli ağda uygulaması.",
      kalemler: [
        { ad: "Ağda: Tüm Bacak", sure: 60, fiyat: 1500 },
        { ad: "Ağda: Yarım Bacak", sure: 30, fiyat: 1000 },
        { ad: "Ağda: Özel Bölge", sure: 30, fiyat: 1500 },
        { ad: "Ağda: Koltuk Altı", sure: 20, fiyat: 750 },
        { ad: "Ağda: Tüm Kol", sure: 30, fiyat: 1200 },
        { ad: "Ağda: Yarım Kol", sure: 30, fiyat: 900 },
        { ad: "Ağda: Yüz", sure: 30, fiyat: 1000 },
        { ad: "Ağda: Bel", sure: 20, fiyat: 700 },
        { ad: "Ağda: Göbek", sure: 20, fiyat: 700 },
        { ad: "Ağda: Göğüs", sure: 20, fiyat: 500 },
        { ad: "Ağda: Sırt", sure: 30, fiyat: 1000 }
      ]
    },
    {
      kod: "tirnak",
      kategori: "Protez Tırnak",
      uzman: "tirnak",
      ozet: "Doğal görünümlü, uzun ömürlü jel ve protez tırnak uygulamaları.",
      kalemler: [
        { ad: "Protez Tırnak", sure: 180, fiyat: 1800, acilis: 1450 },
        { ad: "Şablon Uzatma", sure: 180, sureMetni: "2,5-3 saat", fiyat: 2200, acilis: 1600 },
        { ad: "Jel Güçlendirme", sure: 180, sureMetni: "2,5-3 saat", fiyat: 1300, acilis: 1000 },
        { ad: "Tırnak Yenileme", sure: 120, fiyat: 1300, acilis: 1000 },
        { ad: "Tırnak Çıkarma", sure: 30, fiyat: 500, acilis: 400 }
      ],
      // Tek başına randevu alınmayan ek işlemler: yalnız fiyat listesinde görünür
      ekler: [
        { ad: "Tek Tırnak Tamir", fiyat: 350, acilis: 200 },
        { ad: "Nail Art", fiyat: 200, fiyatMetni: "150-200", acilis: 100, not: "Fiyat modele göre değişiklik gösterebilir" },
        { ad: "French", fiyat: 350, acilis: 200 },
        { ad: "Ombre", fiyat: 350, acilis: 200 },
        { ad: "İnci-Chrom Tozu", fiyat: 350, acilis: 200 },
        { ad: "Taş Süsleme ve Charm", fiyat: 200, acilis: 100 }
      ]
    },
    {
      kod: "elayak",
      kategori: "El ve Ayak Bakımı",
      uzman: "tirnak",
      ozet: "Estetik manikür, pedikür ve topuk bakımıyla özenli, bakımlı eller ve ayaklar.",
      kalemler: [
        { ad: "Estetik Manikür", sure: 45, fiyat: 1000, acilis: 800 },
        { ad: "Manikür + Kalıcı Oje", sure: 90, fiyat: 1300, acilis: 1100 },
        { ad: "Estetik Pedikür", sure: 60, fiyat: 1500, acilis: 1250 },
        { ad: "Ayak Kalıcı Oje + Pedikür", sure: 90, fiyat: 1600, acilis: 1300 },
        { ad: "Medikal Topuk Törpüsü", sure: 15, fiyat: 500, acilis: 400 }
      ]
    },
    {
      kod: "kirpik",
      kategori: "Kirpik Lifting",
      ozet: "Kendi kirpiklerinize kalkık, dolgun ve bakımlı bir görünüm.",
      kalemler: [
        { ad: "Kirpik Lifting ve Boyama", sure: 60, fiyat: 750 }
      ]
    },
    {
      kod: "mezo",
      kategori: "İğnesiz Mezoterapi",
      ozet: "Saç ve cilt için iğne kullanmadan, aktif içeriklerin derinlemesine taşınması.",
      kalemler: [
        { ad: "Somon DNA Mezo Bakım", sure: 60, fiyat: 4000, acilis: 3000 },
        { ad: "Kolajen Mezo Bakım", sure: 60, fiyat: 4000, acilis: 3000 },
        { ad: "Anti-Aging", sure: 60, fiyat: 4000, acilis: 3000 },
        { ad: "Leke Mezo Bakım", sure: 60, fiyat: 4000, acilis: 3000 },
        { ad: "Saç Mezoterapisi (5 seans)", sure: 60, sureMetni: "seansı 60 dk", fiyat: 10000, acilis: 9000 }
      ]
    },
    {
      kod: "fon",
      kategori: "Fön",
      ozet: "Özel gün, iş toplantısı veya günlük şıklık için profesyonel fön.",
      kalemler: [
        { ad: "Düz Fön", sure: 45, fiyat: 700, not: "Yıkama dahil" },
        { ad: "Kırık Fön", sure: 60, fiyat: 1000, not: "Yıkama dahil" }
      ]
    }
  ]
};
