/*
  DERYA ÇÖRDÜK GÜZELLİK SALONU: SİTE AYARLARI
  ---------------------------------------------
  Sitedeki bütün bilgiler bu dosyadan okunur. Fiyat, süre, telefon,
  çalışma saati veya kampanya değişince yalnız burayı düzenleyin,
  kaydedin, sayfayı yenileyin.

  Fiyatlar şimdilik sitede "Bilgi alınız" olarak görünüyor (fiyat: null).
  Fiyat göstermek için null yerine rakam yazın, örnek: fiyat: 1500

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

  kampanyalar: [
    {
      baslik: "Lazer Epilasyon Tanışma Ayrıcalığı",
      metin: "İlk seansınızda ücretsiz cilt ve kıl analizi, paket alımlarında seans başına özel fiyat.",
      etiket: "Yeni müşterilere"
    },
    {
      baslik: "Mezoterapi Kür Paketi",
      metin: "İğnesiz saç veya cilt mezoterapisinde 6 seanslık kür paketi ile avantajlı fiyat.",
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
        { ad: "Klasik Cilt Bakımı", sure: 60, fiyat: null },
        { ad: "Derin Temizlik ve Nem Bakımı", sure: 75, fiyat: null },
        { ad: "Leke Karşıtı Bakım", sure: 75, fiyat: null },
        { ad: "Anti-Aging Bakım", sure: 90, fiyat: null }
      ]
    },
    {
      kod: "lazer",
      kategori: "Lazer Epilasyon",
      ozet: "Cilt ve kıl tipine göre ayarlanan, konforlu ve kalıcı sonuç hedefleyen uygulama.",
      kalemler: [
        { ad: "Lazer: Tüm Vücut", sure: 90, fiyat: null },
        { ad: "Lazer: Bacak", sure: 45, fiyat: null },
        { ad: "Lazer: Koltuk Altı", sure: 15, fiyat: null },
        { ad: "Lazer: Genital Bölge", sure: 20, fiyat: null },
        { ad: "Lazer: Yüz", sure: 15, fiyat: null },
        { ad: "Lazer: Kol", sure: 30, fiyat: null }
      ]
    },
    {
      kod: "igneli",
      kategori: "İğneli Epilasyon",
      ozet: "Beyaz, sarı ve ince tüyler dahil her kıl tipinde kalıcı çözüm.",
      kalemler: [
        { ad: "İğneli Epilasyon: 15 dk", sure: 15, fiyat: null },
        { ad: "İğneli Epilasyon: 30 dk", sure: 30, fiyat: null },
        { ad: "İğneli Epilasyon: 60 dk", sure: 60, fiyat: null }
      ]
    },
    {
      kod: "tirnak",
      kategori: "Protez Tırnak",
      ozet: "Doğal görünümlü, uzun ömürlü jel ve protez tırnak uygulamaları.",
      kalemler: [
        { ad: "Protez Tırnak: İlk Uygulama", sure: 120, fiyat: null },
        { ad: "Protez Tırnak: Dolgu", sure: 90, fiyat: null },
        { ad: "Kalıcı Oje", sure: 45, fiyat: null },
        { ad: "Protez Tırnak Çıkarma", sure: 30, fiyat: null }
      ]
    },
    {
      kod: "kirpik",
      kategori: "Kirpik Lifting",
      ozet: "Kendi kirpiklerinize kalkık, dolgun ve bakımlı bir görünüm.",
      kalemler: [
        { ad: "Kirpik Lifting", sure: 60, fiyat: null },
        { ad: "Kirpik Lifting ve Boyama", sure: 75, fiyat: null },
        { ad: "Kaş Laminasyonu", sure: 45, fiyat: null }
      ]
    },
    {
      kod: "mezo",
      kategori: "İğnesiz Mezoterapi",
      ozet: "Saç ve cilt için iğne kullanmadan, aktif içeriklerin derinlemesine taşınması.",
      kalemler: [
        { ad: "İğnesiz Cilt Mezoterapisi", sure: 45, fiyat: null },
        { ad: "İğnesiz Saç Mezoterapisi", sure: 45, fiyat: null }
      ]
    },
    {
      kod: "fon",
      kategori: "Fön",
      ozet: "Özel gün, iş toplantısı veya günlük şıklık için profesyonel fön.",
      kalemler: [
        { ad: "Fön: Kısa Saç", sure: 30, fiyat: null },
        { ad: "Fön: Uzun Saç", sure: 45, fiyat: null },
        { ad: "Dalgalı Fön", sure: 60, fiyat: null }
      ]
    }
  ]
};
