(function () {
  "use strict";
  var S = window.SALON;
  var GUN_ADI = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  var GUN_KISA = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  var AY_ADI = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

  function $(id) { return document.getElementById(id); }
  function el(etiket, sinif, metin) {
    var e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (metin != null) e.textContent = metin;
    return e;
  }
  function yol(nesne, anahtar) {
    return anahtar.split(".").reduce(function (o, k) { return o ? o[k] : undefined; }, nesne);
  }
  function tl(fiyat) {
    if (fiyat == null) return "Bilgi alınız";
    return fiyat.toLocaleString("tr-TR") + " TL";
  }
  // Açılış fiyatı, verilen güne kadar geçerlidir (gün verilmezse bugün)
  function acilisVar(k, gun) { return k.acilis != null && !!S.acilisSonGun && (gun || tarihAnahtar(new Date())) <= S.acilisSonGun; }
  function gecerli(k, gun) { return acilisVar(k, gun) ? k.acilis : k.fiyat; }
  function ucretYaz(k, gun) { return tl(gecerli(k, gun)) + (acilisVar(k, gun) ? " (açılışa özel)" : ""); }
  function kalemSure(k) { return k.sureMetni || sureYaz(k.sure); }
  function tutarEl(k) {
    var t = el("span", "fiyat-tutar");
    if (acilisVar(k)) { var s = el("s", "fiyat-eski", k.fiyatMetni ? k.fiyatMetni + " TL" : tl(k.fiyat)); s.setAttribute("aria-label", "Güncel fiyat " + s.textContent); t.appendChild(s); }
    t.appendChild(document.createTextNode(acilisVar(k) || !k.fiyatMetni ? tl(gecerli(k)) : k.fiyatMetni + " TL"));
    return t;
  }
  function sureYaz(dk) {
    if (dk < 60) return dk + " dk";
    var s = Math.floor(dk / 60), d = dk % 60;
    return s + " sa" + (d ? " " + d + " dk" : "");
  }
  function dkCevir(ss) { var p = ss.split(":"); return +p[0] * 60 + +p[1]; }
  function ssYaz(dk) { return String(Math.floor(dk / 60)).padStart(2, "0") + ":" + String(dk % 60).padStart(2, "0"); }

  var wa = "https://wa.me/" + S.iletisim.whatsapp;
  var linkler = {
    whatsapp: wa + "?text=" + encodeURIComponent("Merhaba, Derya Çördük Güzellik Salonu hakkında bilgi almak istiyorum."),
    instagram: "https://instagram.com/" + S.iletisim.instagram,
    instagramDm: "https://ig.me/m/" + S.iletisim.instagram,
    tel: "tel:" + S.iletisim.telefon.replace(/[^\d+]/g, ""),
    harita: S.iletisim.haritaLinki
  };

  // Metin ve bağlantıları doldur
  document.querySelectorAll("[data-salon]").forEach(function (e) { e.textContent = yol(S, e.dataset.salon) || ""; });
  document.querySelectorAll("[data-link]").forEach(function (e) { e.href = linkler[e.dataset.link]; });
  $("yil").textContent = new Date().getFullYear();
  document.querySelectorAll(".menu a").forEach(function (a) {
    a.addEventListener("click", function () { $("menu").classList.remove("acik"); });
  });

  // Hizmet kartları
  function kartlariCiz() {
  $("hizmetKartlari").innerHTML = "";
  S.hizmetler.forEach(function (h, i) {
    var fiyatlar = h.kalemler.map(function (k) { return gecerli(k); }).filter(function (f) { return f != null; });
    var kart = el("article", "kart");
    kart.appendChild(el("span", "kart-no", String(i + 1).padStart(2, "0")));
    kart.appendChild(el("h3", null, h.kategori));
    kart.appendChild(el("p", null, h.ozet));
    var alt = el("div", "kart-alt");
    alt.appendChild(el("span", null, fiyatlar.length === 1 ? tl(fiyatlar[0]) : fiyatlar.length ? Math.min.apply(null, fiyatlar).toLocaleString("tr-TR") + " TL'den başlayan" : "Bilgi alınız"));
    var a = el("a", null, "Randevu");
    a.href = "#randevu";
    a.addEventListener("click", function () { kategoriSec(h.kod); });
    alt.appendChild(a);
    kart.appendChild(alt);
    $("hizmetKartlari").appendChild(kart);
  });
  }
  kartlariCiz();

  // Fiyat listesi
  var acikFiyat = null;
  function fiyatGoster(kod) {
    acikFiyat = kod;
    var h = S.hizmetler.find(function (x) { return x.kod === kod; });
    document.querySelectorAll(".sekme").forEach(function (s) { s.setAttribute("aria-selected", s.dataset.kod === kod); });
    var t = $("fiyatTablosu");
    t.innerHTML = "";
    h.kalemler.forEach(function (k, i) {
      var satir = el("div", "fiyat-satir");
      var adi = el("span", "fiyat-ad", k.ad);
      if (k.not) adi.appendChild(el("small", "fiyat-not", k.not));
      satir.appendChild(adi);
      var sag = el("span", "fiyat-sure", kalemSure(k));
      satir.appendChild(sag);
      satir.appendChild(tutarEl(k));
      var b = el("button", "fiyat-sec", "Randevu al");
      b.type = "button";
      b.addEventListener("click", function () { kategoriSec(kod, i); location.hash = "randevu"; });
      satir.appendChild(b);
      t.appendChild(satir);
    });
    if (h.ekler) {
      t.appendChild(el("p", "fiyat-ek-baslik", h.ekBaslik || "Ek hizmetler"));
      t.appendChild(el("p", "fiyat-ek-not", h.ekNot || "Tırnak randevunuza eklenir. İstediğinizi randevu formunun not alanına yazabilirsiniz."));
      h.ekler.forEach(function (k) {
        var satir = el("div", "fiyat-satir fiyat-ek");
        satir.appendChild(el("span", "fiyat-ad", k.ad));
        satir.appendChild(el("span", "fiyat-sure", k.not || ""));
        satir.appendChild(tutarEl(k));
        t.appendChild(satir);
      });
    }
    if (h.kalemler.concat(h.ekler || []).some(function (k) { return acilisVar(k); })) {
      var g = S.acilisSonGun.split("-");
      t.appendChild(el("p", "fiyat-ek-not", "Açılış fiyatları " + +g[2] + " " + AY_ADI[+g[1] - 1] + " " + g[0] + " tarihine kadarki randevularda geçerlidir."));
    }
  }
  S.hizmetler.forEach(function (h) {
    var s = el("button", "sekme", h.kategori);
    s.type = "button"; s.dataset.kod = h.kod; s.setAttribute("role", "tab");
    s.addEventListener("click", function () { fiyatGoster(h.kod); });
    $("fiyatSekmeleri").appendChild(s);
  });
  fiyatGoster(S.hizmetler[0].kod);
  // DM yanıtlarındaki bağlantılar: #fiyat-lazer gibi bir adres o hizmetin fiyatlarını açar.
  // Hizmet kodları (ayarlar.js, kod) değişirse Meta'daki otomatik yanıtlar da güncellenir.
  function adrestenFiyat() {
    var kod = location.hash.replace("#fiyat-", "");
    if (kod === location.hash || !S.hizmetler.some(function (h) { return h.kod === kod; })) return;
    fiyatGoster(kod);
    $("fiyatSekmeleri").scrollIntoView({ behavior: "instant", block: "start" });
  }
  window.addEventListener("hashchange", adrestenFiyat);
  window.addEventListener("load", adrestenFiyat);

  // Kampanyalar
  S.kampanyalar.forEach(function (k) {
    if (k.sonGun && tarihAnahtar(new Date()) > k.sonGun) return;
    var d = el("article", "kampanya");
    d.appendChild(el("span", "kampanya-etiket", k.etiket));
    d.appendChild(el("h3", null, k.baslik));
    d.appendChild(el("p", null, k.metin));
    $("kampanyaListesi").appendChild(d);
  });

  // Çalışma saatleri
  var bugunNo = new Date().getDay();
  [1, 2, 3, 4, 5, 6, 0].forEach(function (g) {
    var tr = el("tr", g === bugunNo ? "bugun" : "");
    var aralik = S.calismaSaatleri[g];
    tr.appendChild(el("td", null, GUN_ADI[g] + (g === bugunNo ? " (bugün)" : "")));
    tr.appendChild(el("td", null, aralik ? aralik[0] + " - " + aralik[1] : "Kapalı"));
    $("saatTablosu").appendChild(tr);
  });

  // Randevu formu
  var secim = { tarih: null, saat: null };
  var fKat = $("fKategori"), fHiz = $("fHizmet");

  S.hizmetler.forEach(function (h) {
    var o = el("option", null, h.kategori); o.value = h.kod; fKat.appendChild(o);
  });
  function seciliHizmet() {
    var h = S.hizmetler.find(function (x) { return x.kod === fKat.value; });
    return { grup: h, kalem: h.kalemler[+fHiz.value] };
  }
  function kalemleriDoldur(index) {
    var h = seciliHizmet().grup;
    fHiz.innerHTML = "";
    h.kalemler.forEach(function (k, i) {
      var o = el("option", null, k.ad + " · " + kalemSure(k) + " · " + tl(gecerli(k)));
      o.value = i; fHiz.appendChild(o);
    });
    fHiz.value = index || 0;
    hizmetDegisti();
  }
  // Yönetim sayfasından değiştirilen fiyatlar sonradan gelir; seçimler korunarak yeniden çizilir
  function fiyatlariYenile() { kartlariCiz(); fiyatGoster(acikFiyat); kalemleriDoldur(+fHiz.value); }
  function hizmetDegisti() {
    var k = seciliHizmet().kalem;
    $("hizmetOzet").textContent = "Süre: " + kalemSure(k) + "   ·   Ücret: " + ucretYaz(k, secim.tarih ? tarihAnahtar(secim.tarih) : null);
    saatleriGoster();
  }
  function kategoriSec(kod, index) { fKat.value = kod; kalemleriDoldur(index); }
  fKat.addEventListener("change", function () { kalemleriDoldur(0); });
  fHiz.addEventListener("change", hizmetDegisti);

  function gunleriGoster() {
    var kutu = $("gunler");
    var bugun = new Date(); bugun.setHours(0, 0, 0, 0);
    for (var i = S.enErkenGunSonra; i <= S.enGecGunSonra; i++) {
      var t = new Date(bugun); t.setDate(bugun.getDate() + i);
      if (S.ilkRandevuGunu && tarihAnahtar(t) < S.ilkRandevuGunu) continue;
      var b = el("button", "gun");
      b.type = "button";
      b.appendChild(el("small", null, GUN_KISA[t.getDay()]));
      b.appendChild(el("b", null, t.getDate()));
      b.appendChild(el("small", null, AY_ADI[t.getMonth()].slice(0, 3)));
      b.dataset.tarih = t.toISOString();
      b.disabled = !S.calismaSaatleri[t.getDay()] || uygunSaatler(t).length === 0;
      b.addEventListener("click", function () {
        document.querySelectorAll(".gun").forEach(function (x) { x.classList.remove("secili"); });
        this.classList.add("secili");
        secim.tarih = new Date(this.dataset.tarih);
        secim.saat = null;
        hizmetDegisti();
      });
      kutu.appendChild(b);
    }
  }
  // ---- Randevu sistemi bağlantısı ----
  var SISTEM = S.randevuSistemi;
  var doluOnbellek = {};
  function tarihAnahtar(t) {
    return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  }
  function doluGetir(t) {
    var k = tarihAnahtar(t);
    if (doluOnbellek[k]) return Promise.resolve(doluOnbellek[k]);
    return fetch(SISTEM + "?islem=dolu&tarih=" + k).then(function (r) { return r.json(); }).then(function (v) {
      if (!v.ok) throw new Error(v.hata);
      doluOnbellek[k] = v;
      return v;
    });
  }

  function uygunSaatler(tarih, dolu) {
    var aralik = S.calismaSaatleri[tarih.getDay()];
    if (!aralik) return [];
    var sure = seciliHizmet().kalem.sure, uzman = seciliHizmet().grup.uzman || "estetisyen";
    var bas = dkCevir(aralik[0]), son = dkCevir(aralik[1]);
    var simdi = new Date(), liste = [];
    var bugunMu = tarih.toDateString() === simdi.toDateString();
    var enErken = bugunMu ? simdi.getHours() * 60 + simdi.getMinutes() + 60 : 0; // bugün için en az 1 saat sonrası
    for (var d = bas; d + sure <= son; d += S.randevuAraligiDk) {
      if (d < enErken) continue;
      if (dolu) {
        var cakisan = dolu.dolu.filter(function (r) { var rb = dkCevir(r.bas); return (!r.uzman || r.uzman === uzman) && rb < d + sure && d < rb + r.sure; }).length;
        if (cakisan >= dolu.kapasite) continue;
      }
      liste.push(ssYaz(d));
    }
    return liste;
  }
  var gosterimNo = 0;
  function saatleriGoster() {
    var kutu = $("saatler");
    kutu.innerHTML = "";
    if (!secim.tarih) { kutu.appendChild(el("p", "bos", "Önce bir gün seçin.")); return; }
    var no = ++gosterimNo, tarih = secim.tarih;
    if (SISTEM && !doluOnbellek[tarihAnahtar(tarih)]) {
      kutu.appendChild(el("p", "bos", "Uygun saatler yükleniyor..."));
      doluGetir(tarih).then(function () { if (no === gosterimNo) saatleriGoster(); })
        .catch(function () { if (no === gosterimNo) saatleriCiz(uygunSaatler(tarih), true); });
      return;
    }
    saatleriCiz(uygunSaatler(tarih, doluOnbellek[tarihAnahtar(tarih)]));
  }
  function saatleriCiz(liste, baglantiYok) {
    var kutu = $("saatler");
    kutu.innerHTML = "";
    if (!liste.length) { kutu.appendChild(el("p", "bos", "Bu gün için uygun saat kalmadı. Lütfen başka bir gün seçin.")); return; }
    if (liste.indexOf(secim.saat) < 0) secim.saat = null;
    liste.forEach(function (s) {
      var b = el("button", "saat" + (s === secim.saat ? " secili" : ""), s);
      b.type = "button";
      b.addEventListener("click", function () {
        secim.saat = s;
        document.querySelectorAll(".saat").forEach(function (x) { x.classList.toggle("secili", x.textContent === s); });
      });
      kutu.appendChild(b);
    });
    if (baglantiYok) kutu.appendChild(el("p", "bos", "Doluluk bilgisi alınamadı; talebiniz WhatsApp üzerinden iletilecek."));
  }
  function tarihYaz(t) { return t.getDate() + " " + AY_ADI[t.getMonth()] + " " + t.getFullYear() + ", " + GUN_ADI[t.getDay()]; }

  function pencereAc(baslik, metin, waUrl, waYazi, ozet) {
    var dl = el("dl");
    ozet.forEach(function (r) { dl.appendChild(el("dt", null, r[0])); dl.appendChild(el("dd", null, r[1])); });
    $("onayBaslik").textContent = baslik;
    $("onayMetin").textContent = metin;
    $("onayOzet").innerHTML = ""; $("onayOzet").appendChild(dl);
    $("onayWa").href = waUrl; $("onayWa").textContent = waYazi;
    $("onayPenceresi").hidden = false;
  }

  $("randevuFormu").addEventListener("submit", function (e) {
    e.preventDefault();
    var ad = $("fAd").value.trim(), tel = $("fTel").value.trim(), not = $("fNot").value.trim();
    var hata = "";
    if (!secim.tarih) hata = "Lütfen bir gün seçin.";
    else if (!secim.saat) hata = "Lütfen bir saat seçin.";
    else if (ad.length < 3) hata = "Lütfen adınızı ve soyadınızı yazın.";
    else if (tel.replace(/\D/g, "").length < 10) hata = "Lütfen geçerli bir telefon numarası yazın.";
    else if (!$("fKvkk").checked) hata = "Devam etmek için onay kutusunu işaretleyin.";
    $("formHata").textContent = hata;
    if (hata) return;

    var h = seciliHizmet(), tarih = secim.tarih, saat = secim.saat;
    var ozet = [["Hizmet", h.kalem.ad], ["Tarih", tarihYaz(tarih)], ["Saat", saat], ["Ücret", ucretYaz(h.kalem, tarihAnahtar(tarih))], ["Ad Soyad", ad]];
    var mesaj =
      "Merhaba, web sitesinden randevu talebi oluşturdum.\n\n" +
      "Hizmet: " + h.kalem.ad + " (" + h.grup.kategori + ")\n" +
      "Tarih: " + tarihYaz(tarih) + "\n" +
      "Saat: " + saat + "\n" +
      "Süre: " + kalemSure(h.kalem) + "\n" +
      "Ad Soyad: " + ad + "\n" +
      "Telefon: " + tel +
      (not ? "\nNot: " + not : "") +
      "\n\nOnayınızı bekliyorum, teşekkürler.";
    var waUrl = wa + "?text=" + encodeURIComponent(mesaj);

    function whatsappIle() {
      pencereAc("Talebiniz hazır", "WhatsApp açılmadıysa aşağıdaki düğmeye dokunun. Randevunuz salonumuz onayladığında kesinleşir.", waUrl, "WhatsApp'ta Gönder", ozet);
      window.open(waUrl, "_blank", "noopener");
    }
    if (!SISTEM) return whatsappIle();

    var dugme = this.querySelector("button[type=submit]");
    dugme.disabled = true; dugme.textContent = "Gönderiliyor...";
    fetch(SISTEM, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ islem: "talep", tarih: tarihAnahtar(tarih), saat: saat, sure: h.kalem.sure,
        hizmet: h.kalem.ad, kategori: h.grup.kategori, ad: ad, telefon: tel, not: not })
    }).then(function (r) { return r.json(); }).then(function (v) {
      delete doluOnbellek[tarihAnahtar(tarih)];
      if (v.ok) {
        pencereAc("Talebiniz alındı",
          "Randevu talebiniz salonumuza ulaştı. Onaylandığında size WhatsApp veya telefonla dönüş yapacağız. Sorunuz olursa bize yazabilirsiniz.",
          wa, "WhatsApp'tan Yazın", ozet);
        $("randevuFormu").reset(); secim.saat = null; saatleriGoster();
      } else {
        $("formHata").textContent = v.hata || "Talep kaydedilemedi.";
        if (v.dolu) { secim.saat = null; saatleriGoster(); }
      }
    }).catch(function () {
      whatsappIle();
    }).then(function () {
      dugme.disabled = false; dugme.textContent = "Randevu Talebi Gönder";
    });
  });

  kalemleriDoldur(0);
  gunleriGoster();
  if (window.FIYAT) window.FIYAT.getir().then(function (degisti) { if (degisti) fiyatlariYenile(); });
})();
