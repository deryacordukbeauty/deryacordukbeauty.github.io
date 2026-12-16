(function () {
  "use strict";
  var S = window.SALON, API = S.randevuSistemi;
  var GUN_ADI = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  var AY_ADI = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var ANAHTAR = "dc_yonetim";
  var sifre = localStorage.getItem(ANAHTAR) || "";
  var seciliGun = bugunAnahtar();
  var kapasite = 1;

  function $(id) { return document.getElementById(id); }
  function el(etiket, sinif, metin) {
    var e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (metin != null) e.textContent = metin;
    return e;
  }
  function anahtar(t) { return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); }
  function bugunAnahtar() { return anahtar(new Date()); }
  function tarihNesne(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function tarihYaz(k) { var t = tarihNesne(k); return t.getDate() + " " + AY_ADI[t.getMonth()] + " " + GUN_ADI[t.getDay()]; }
  function gunEkle(k, n) { var t = tarihNesne(k); t.setDate(t.getDate() + n); return anahtar(t); }
  function dk(ss) { var p = ss.split(":"); return +p[0] * 60 + +p[1]; }
  function ss(d) { return String(Math.floor(d / 60)).padStart(2, "0") + ":" + String(d % 60).padStart(2, "0"); }
  function bildir(m) {
    var b = el("div", "bildirim", m); document.body.appendChild(b);
    setTimeout(function () { b.remove(); }, 3200);
  }
  function waNumara(tel) {
    var d = String(tel || "").replace(/\D/g, "");
    if (d.indexOf("90") === 0 && d.length === 12) return d;
    if (d.indexOf("0") === 0) d = d.slice(1);
    return d.length === 10 ? "90" + d : "";
  }

  function api(veri) {
    veri.sifre = sifre;
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(veri) })
      .then(function (r) { return r.json(); })
      .then(function (v) {
        if (v.yetki === false) { cikis(); throw new Error(v.hata); }
        return v;
      });
  }

  // ---- Giriş ----
  function girisGoster() { $("panel").hidden = true; $("girisEkrani").hidden = false; }
  function cikis() { localStorage.removeItem(ANAHTAR); sifre = ""; girisGoster(); }
  $("cikisBtn").onclick = cikis;
  $("girisFormu").addEventListener("submit", function (e) {
    e.preventDefault();
    sifre = $("sifre").value;
    $("girisHata").textContent = "";
    api({ islem: "giris" }).then(function (v) {
      if (!v.ok) throw new Error(v.hata);
      localStorage.setItem(ANAHTAR, sifre);
      panelAc();
    }).catch(function (h) { $("girisHata").textContent = h.message || "Bağlantı kurulamadı."; girisGoster(); });
  });

  if (!API) {
    document.body.innerHTML = "";
    var k = el("div", "giris-kutu");
    k.appendChild(el("h1", null, "Kurulum gerekli"));
    k.appendChild(el("p", null, "Randevu sistemi adresi ayarlar.js dosyasında tanımlı değil. google/KURULUM.md adımlarını tamamlayın."));
    document.body.appendChild(k);
    return;
  }

  // ---- Sekmeler ----
  function sekme(ad) {
    document.querySelectorAll("[data-sekme]").forEach(function (s) { s.setAttribute("aria-selected", s.dataset.sekme === ad); });
    document.querySelectorAll("[data-bolum]").forEach(function (b) { b.hidden = b.dataset.bolum !== ad; });
    if (ad === "takvim") gunYukle();
    if (ad === "bekleyen") bekleyenYukle();
    if (ad === "yeni") yeniSaatler();
  }
  document.querySelectorAll("[data-sekme]").forEach(function (s) { s.onclick = function () { sekme(s.dataset.sekme); }; });
  $("yenileBtn").onclick = function () {
    var acik = document.querySelector("[data-sekme][aria-selected=true]");
    sekme(acik ? acik.dataset.sekme : "bekleyen");
    bekleyenSay();
  };

  function panelAc() {
    $("girisEkrani").hidden = true; $("panel").hidden = false;
    sekme("bekleyen");
  }

  // ---- Randevu kartı ----
  function kart(r, tarihGoster) {
    var k = el("article", "r-kart"); k.dataset.durum = r.durum;
    var ust = el("div", "r-ust");
    ust.appendChild(el("span", "r-saat", (tarihGoster ? tarihYaz(r.tarih) + " · " : "") + r.saat + " - " + r.bitis));
    ust.appendChild(el("span", "r-durum", r.durum));
    k.appendChild(ust);
    k.appendChild(el("p", "r-ad", r.ad));
    k.appendChild(el("p", "r-detay", r.hizmet + " · " + r.sure + " dk"));
    var d = el("p", "r-detay");
    if (r.telefon) {
      var a = el("a", null, r.telefon); a.href = "tel:" + r.telefon.replace(/[^\d+]/g, ""); d.appendChild(a);
      d.appendChild(document.createTextNode(" · "));
    }
    d.appendChild(document.createTextNode(r.kaynak + (r.personel ? " · " + r.personel : "")));
    k.appendChild(d);
    if (r.not) k.appendChild(el("p", "r-not", r.not));

    var is = el("div", "r-islem");
    function dugme(yazi, sinif, fn) { var b = el("button", sinif, yazi); b.type = "button"; b.onclick = fn; is.appendChild(b); }
    function waDugme(yazi, mesaj) {
      var n = waNumara(r.telefon); if (!n) return;
      var a = el("a", null, yazi); a.href = "https://wa.me/" + n + "?text=" + encodeURIComponent(mesaj); a.target = "_blank"; a.rel = "noopener";
      is.appendChild(a);
    }
    var onayMesaj = "Merhaba " + r.ad + ", randevunuz onaylanmıştır.\n\n" + tarihYaz(r.tarih) + ", saat " + r.saat + "\n" + r.hizmet +
      "\n\nDerya Çördük Güzellik Merkezi, Zeytinalanı, Urla (Güzelbahçe yolu üzeri)\n" + S.iletisim.haritaLinki +
      "\n\nDeğişiklik veya iptal için lütfen en az 24 saat önce haber veriniz. Görüşmek üzere.";
    if (r.durum === "Talep") {
      dugme("Onayla", "ana", function () { durum(r, "Onaylandı", k, onayMesaj); });
      dugme("Reddet", "tehlike", function () {
        if (confirm(r.ad + " adlı müşterinin talebi iptal edilsin mi?")) durum(r, "İptal", k,
          "Merhaba " + r.ad + ", " + tarihYaz(r.tarih) + " saat " + r.saat + " için talebinizi maalesef karşılayamıyoruz. Size uygun başka bir gün ve saat önermemizi ister misiniz?");
      });
    } else if (r.durum === "Onaylandı") {
      dugme("Geldi", "ana", function () { durum(r, "Geldi", k); });
      dugme("Gelmedi", "", function () { durum(r, "Gelmedi", k); });
      dugme("İptal", "tehlike", function () { if (confirm("Randevu iptal edilsin mi?")) durum(r, "İptal", k); });
      waDugme("Hatırlat", "Merhaba " + r.ad + ", " + tarihYaz(r.tarih) + " saat " + r.saat + " " + r.hizmet + " randevunuzu hatırlatmak isteriz. Katılımınızı teyit edebilir misiniz?");
    } else {
      dugme("Geri al", "", function () { durum(r, r.kaynak === "Web sitesi" && r.durum === "İptal" ? "Talep" : "Onaylandı", k); });
    }
    k.appendChild(is);
    return k;
  }

  function durum(r, yeni, k, waMesaj) {
    // WhatsApp penceresi, tarayıcı engellemesin diye tıklamayla aynı anda açılır
    var pencere = null, n = waNumara(r.telefon);
    if (waMesaj && n) pencere = window.open("about:blank", "_blank");
    k.classList.add("yukleniyor");
    api({ islem: "durum", id: r.id, durum: yeni }).then(function (v) {
      if (!v.ok) throw new Error(v.hata);
      bildir("Durum: " + yeni);
      if (pencere) pencere.location.href = "https://wa.me/" + n + "?text=" + encodeURIComponent(waMesaj);
      var yeniKart = kart(v.randevu, k.dataset.tarihli === "1");
      yeniKart.dataset.tarihli = k.dataset.tarihli;
      k.replaceWith(yeniKart);
      bekleyenSay();
    }).catch(function (h) {
      if (pencere) pencere.close();
      k.classList.remove("yukleniyor");
      bildir(h.message || "İşlem yapılamadı.");
    });
  }

  // ---- Bekleyen talepler ----
  function bekleyenSay(liste) {
    if (liste) { $("bekleyenSayi").textContent = liste.length; return; }
    api({ islem: "bekleyen" }).then(function (v) { if (v.ok) $("bekleyenSayi").textContent = v.randevular.length; });
  }
  function bekleyenYukle() {
    var kutu = $("bekleyenListe");
    kutu.innerHTML = ""; kutu.appendChild(el("p", "bos-kutu", "Yükleniyor..."));
    api({ islem: "bekleyen" }).then(function (v) {
      if (!v.ok) throw new Error(v.hata);
      kutu.innerHTML = "";
      bekleyenSay(v.randevular);
      if (!v.randevular.length) { kutu.appendChild(el("p", "bos-kutu", "Onay bekleyen talep yok.")); return; }
      v.randevular.forEach(function (r) { var c = kart(r, true); c.dataset.tarihli = "1"; kutu.appendChild(c); });
    }).catch(function (h) { kutu.innerHTML = ""; kutu.appendChild(el("p", "bos-kutu", h.message || "Bağlantı kurulamadı.")); });
  }

  // ---- Takvim (gün görünümü) ----
  $("gunSec").onchange = function () { if (this.value) { seciliGun = this.value; gunYukle(); } };
  $("oncekiGun").onclick = function () { seciliGun = gunEkle(seciliGun, -1); gunYukle(); };
  $("sonrakiGun").onclick = function () { seciliGun = gunEkle(seciliGun, 1); gunYukle(); };
  $("bugunBtn").onclick = function () { seciliGun = bugunAnahtar(); gunYukle(); };
  function gunYukle() {
    $("gunSec").value = seciliGun;
    var t = tarihNesne(seciliGun), saat = S.calismaSaatleri[t.getDay()];
    $("gunBaslik").textContent = tarihYaz(seciliGun) + (seciliGun === bugunAnahtar() ? " (bugün)" : "");
    var kutu = $("gunListe"); kutu.innerHTML = ""; kutu.appendChild(el("p", "bos-kutu", "Yükleniyor..."));
    $("gunOzet").textContent = "";
    var istek = seciliGun;
    api({ islem: "liste", baslangic: seciliGun, bitis: seciliGun }).then(function (v) {
      if (istek !== seciliGun) return;
      if (!v.ok) throw new Error(v.hata);
      kapasite = v.kapasite || 1;
      kutu.innerHTML = "";
      var aktif = v.randevular.filter(function (r) { return r.durum !== "İptal"; });
      var oz = $("gunOzet");
      oz.appendChild(el("span", null, saat ? "Açık: " + saat[0] + " - " + saat[1] : "Salon kapalı"));
      oz.appendChild(el("span", null, aktif.length + " randevu"));
      var bekleyen = v.randevular.filter(function (r) { return r.durum === "Talep"; }).length;
      if (bekleyen) oz.appendChild(el("span", null, bekleyen + " onay bekliyor"));
      if (!v.randevular.length) { kutu.appendChild(el("p", "bos-kutu", "Bu gün için randevu yok.")); return; }
      v.randevular.forEach(function (r) { kutu.appendChild(kart(r, false)); });
    }).catch(function (h) { kutu.innerHTML = ""; kutu.appendChild(el("p", "bos-kutu", h.message || "Bağlantı kurulamadı.")); });
  }

  // ---- Yeni randevu ----
  var yKat = $("yKategori"), yHiz = $("yHizmet");
  S.hizmetler.forEach(function (h) { var o = el("option", null, h.kategori); o.value = h.kod; yKat.appendChild(o); });
  function grup() { return S.hizmetler.find(function (x) { return x.kod === yKat.value; }); }
  function kalem() { return grup().kalemler[+yHiz.value]; }
  function kalemDoldur() {
    yHiz.innerHTML = "";
    grup().kalemler.forEach(function (k, i) { var o = el("option", null, k.ad + " · " + k.sure + " dk"); o.value = i; yHiz.appendChild(o); });
    yeniSaatler();
  }
  yKat.onchange = kalemDoldur; yHiz.onchange = yeniSaatler;
  $("yTarih").value = bugunAnahtar();
  $("yTarih").onchange = yeniSaatler;
  var saatIstek = 0;
  function yeniSaatler() {
    var sec = $("ySaat"), tarih = $("yTarih").value, no = ++saatIstek;
    sec.innerHTML = "";
    if (!tarih || !sifre) return;
    var aralik = S.calismaSaatleri[tarihNesne(tarih).getDay()];
    var bas = aralik ? dk(aralik[0]) : dk("09:00"), son = aralik ? dk(aralik[1]) : dk("18:00");
    var sure = kalem().sure, onceki = sec.dataset.secili;
    sec.appendChild(el("option", null, "Yükleniyor..."));
    api({ islem: "liste", baslangic: tarih, bitis: tarih }).then(function (v) {
      if (no !== saatIstek) return;
      kapasite = v.kapasite || 1;
      var dolu = (v.randevular || []).filter(function (r) { return ["Talep", "Onaylandı", "Geldi"].indexOf(r.durum) >= 0; });
      sec.innerHTML = "";
      if (!aralik) sec.appendChild(el("option", null, "(Salon bu gün kapalı)")).disabled = true;
      for (var d = bas; d + sure <= son; d += S.randevuAraligiDk) {
        var n = dolu.filter(function (r) { var rb = dk(r.saat); return rb < d + sure && d < rb + Number(r.sure); }).length;
        var o = el("option", null, ss(d) + (n >= kapasite ? "  (dolu)" : ""));
        o.value = ss(d); o.dataset.dolu = n >= kapasite ? "1" : "";
        sec.appendChild(o);
      }
      var ilkBos = Array.prototype.find.call(sec.options, function (o) { return o.value && !o.dataset.dolu; });
      if (onceki && sec.querySelector('option[value="' + onceki + '"]')) sec.value = onceki;
      else if (ilkBos) sec.value = ilkBos.value;
    }).catch(function () { sec.innerHTML = ""; sec.appendChild(el("option", null, "Saatler alınamadı")); });
  }
  $("ySaat").onchange = function () { this.dataset.secili = this.value; };

  $("yeniForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = this, saatSec = $("ySaat"), secenek = saatSec.options[saatSec.selectedIndex];
    var hata = "";
    if (!$("yTarih").value) hata = "Tarih seçin.";
    else if (!secenek || !/^\d{2}:\d{2}$/.test(saatSec.value)) hata = "Saat seçin.";
    else if ($("yAd").value.trim().length < 2) hata = "Ad soyad yazın.";
    $("yHata").textContent = hata;
    if (hata) return;
    var zorla = false;
    if (secenek.dataset.dolu) {
      if (!confirm("Bu saat dolu görünüyor. Yine de eklensin mi?")) return;
      zorla = true;
    }
    var g = grup(), k = kalem();
    var veri = { islem: "ekle", tarih: $("yTarih").value, saat: saatSec.value, sure: k.sure, hizmet: k.ad, kategori: g.kategori,
      ad: $("yAd").value.trim(), telefon: $("yTel").value.trim(), not: $("yNot").value.trim(),
      kaynak: $("yKaynak").value, personel: $("yPersonel").value.trim(), zorla: zorla };
    f.classList.add("yukleniyor");
    api(veri).then(function (v) {
      if (!v.ok) throw new Error(v.hata);
      bildir("Randevu kaydedildi: " + v.randevu.ad + ", " + tarihYaz(v.randevu.tarih) + " " + v.randevu.saat);
      $("yAd").value = ""; $("yTel").value = ""; $("yNot").value = ""; $("yHata").textContent = "";
      seciliGun = v.randevu.tarih;
      sekme("takvim");
    }).catch(function (h) { $("yHata").textContent = h.message || "Kaydedilemedi."; })
      .then(function () { f.classList.remove("yukleniyor"); });
  });

  kalemDoldur();
  if (sifre) panelAc(); else girisGoster();
})();
