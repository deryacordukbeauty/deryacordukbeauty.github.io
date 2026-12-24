// Yönetim sayfasının ek bölümleri: kasa, paketler, saat kapatma, fiyatlar, gelmeyen müşteriler, yorum isteme
(function () {
  "use strict";
  var P = window.PANEL, S = window.SALON, F = window.FIYAT, $ = P.$, el = P.el, api = P.api;
  var ODEMELER = ["Nakit", "Kart", "Havale"], yorumLinki = "";

  function tl(n) { return Number(n || 0).toLocaleString("tr-TR", { maximumFractionDigits: 2 }) + " TL"; }
  function kimlik() { var s = ""; while (s.length < 12) s += Math.random().toString(36).slice(2); return s.slice(0, 12); }
  function sayi(m) {
    m = String(m || "").replace(/\s|TL/gi, "");
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(m)) m = m.replace(/\./g, "");
    return m === "" ? null : Number(m.replace(",", "."));
  }
  function iste(veri) { return api(veri).then(function (v) { if (!v.ok) throw new Error(v.hata); return v; }); }
  function bos(kutu, m) { kutu.innerHTML = ""; kutu.appendChild(el("p", "bos-kutu", m)); }
  function hataYaz(kutu) { return function (h) { bos(kutu, h.message || "Bağlantı kurulamadı."); }; }
  function dugme(yazi, sinif, fn) { var b = el("button", sinif, yazi); b.type = "button"; b.onclick = fn; return b; }
  function bekle(e, soz) {
    e.classList.add("yukleniyor");
    return soz.catch(function (h) { P.bildir(h.message || "İşlem yapılamadı."); })
      .then(function () { e.classList.remove("yukleniyor"); });
  }
  function secenekDoldur(sec, ilk) {
    if (ilk) { var b = el("option", null, ilk); b.value = ""; sec.appendChild(b); }
    S.hizmetler.forEach(function (h) {
      var g = el("optgroup"); g.label = h.kategori;
      h.kalemler.concat(sec.dataset.ekler ? h.ekler || [] : []).forEach(function (k) {
        var o = el("option", null, k.ad); o.value = h.kategori + "|" + k.ad; g.appendChild(o);
      });
      sec.appendChild(g);
    });
  }
  function fiyatBul(kategori, ad, gun) {
    var x = F.kalemler().find(function (x) { return x.kategori === kategori && x.kalem.ad === ad; });
    if (!x) return null;
    return x.kalem.acilis != null && S.acilisSonGun && gun <= S.acilisSonGun ? x.kalem.acilis : x.kalem.fiyat;
  }

  // ---- Ödeme formu: tutar yazılır, ödeme şekline dokununca kaydedilir ----
  function odemeFormu(baslik, tutar, veri, sonra) {
    var f = el("div", "odeme"), no = kimlik();
    f.appendChild(el("b", null, baslik));
    var i = el("input"); i.inputMode = "decimal"; i.placeholder = "Tutar (TL)"; i.setAttribute("aria-label", "Tutar, TL");
    if (tutar) i.value = tutar;
    f.appendChild(i);
    var d = el("div", "r-islem");
    ODEMELER.forEach(function (o) {
      d.appendChild(dugme(o, "ana", function () {
        var t = sayi(i.value);
        if (!(t > 0)) { P.bildir("Tutarı rakamla yazın."); i.focus(); return; }
        var g = typeof veri === "function" ? veri() : veri;
        bekle(f, iste(Object.assign({ islem: "kasaEkle", tutar: t, odeme: o, kimlik: no }, g)).then(function () {
          no = kimlik(); i.value = "";
          P.bildir(tl(t) + " kaydedildi, " + o.toLocaleLowerCase("tr-TR") + ".");
          sonra(t);
        }));
      }));
    });
    f.appendChild(d);
    return f;
  }

  // ---- Randevu kartı: ücret, paketten düşme, yorum isteme ----
  function kartEk(r, k, dugmeEkle, waDugme) {
    if (r.odenen) k.insertBefore(el("p", "r-hatir", "Alınan ücret: " + tl(r.odenen)), k.querySelector(".r-islem"));
    if (r.paket) k.insertBefore(el("p", "r-hatir", "Paketten düşüldü"), k.querySelector(".r-islem"));
    if (r.yorum) k.insertBefore(el("p", "r-hatir", "Yorum istendi: " + P.tarihSaatYaz(r.yorum)), k.querySelector(".r-islem"));
    if (r.durum !== "Geldi") return;
    dugmeEkle(r.odenen ? "Ek ücret" : "Ücret ekle", r.odenen || r.paket ? "" : "ana", function () { ucretAc(k, r); });
    if (yorumLinki && !r.yorum) {
      waDugme("Yorum iste", "Merhaba " + r.ad + ", bugün salonumuzu tercih ettiğiniz için teşekkür ederiz. Deneyiminizi Google'da paylaşırsanız çok seviniriz:\n" + yorumLinki +
        "\n\nDerya Çördük Güzellik Salonu", "ana-ikincil", function () {
        iste({ islem: "yorumIstendi", id: r.id }).then(function (v) { degistir(k, v.randevu); }).catch(function () { P.bildir("Yorum isteği işaretlenemedi."); });
      });
    }
  }
  function degistir(k, r) { var y = P.kart(r, k.dataset.tarihli === "1"); y.dataset.tarihli = k.dataset.tarihli; k.replaceWith(y); return y; }
  function ucretAc(k, r) {
    var acik = k.querySelector(".odeme"); if (acik) { acik.remove(); return; }
    var f = odemeFormu("Alınan ücret", r.odenen ? "" : fiyatBul(r.kategori, r.hizmet, r.tarih),
      { tarih: P.bugunAnahtar(), hizmet: r.hizmet, kategori: r.kategori, ad: r.ad, telefon: r.telefon, randevu: r.id },
      function (t) { r.odenen = (r.odenen || 0) + t; degistir(k, r); });
    k.appendChild(f);
    if (r.paket || P.telAnahtar(r.telefon).length !== 10) return;
    iste({ islem: "paketler", telefon: r.telefon }).then(function (v) {
      v.paketler.filter(function (p) { return p.kalan > 0 && p.kategori === r.kategori; }).forEach(function (p) {
        var no = kimlik();
        f.appendChild(dugme("Paketten düş: " + p.hizmet + " (" + p.kalan + " seans kaldı)", "btn btn-tam btn-kucuk btn-altin", function () {
          bekle(f, iste({ islem: "seansDus", paket: p.id, randevu: r.id, tarih: r.tarih, kimlik: no }).then(function (s) {
            P.bildir("Seans düşüldü, " + s.paket.kalan + " seans kaldı.");
            r.paket = p.id; degistir(k, r);
          }));
        }));
      });
    }).catch(function () { P.bildir("Müşterinin paketleri alınamadı."); });
  }

  // ---- Kasa ----
  var kasaGun = P.bugunAnahtar(), kasaMod = "gun", kasaNo = 0;
  function kasaAralik() {
    if (kasaMod === "gun") return [kasaGun, kasaGun];
    var t = P.tarihNesne(kasaGun);
    return [P.anahtar(new Date(t.getFullYear(), t.getMonth(), 1)), P.anahtar(new Date(t.getFullYear(), t.getMonth() + 1, 0))];
  }
  function kasaKaydir(n) {
    if (kasaMod === "gun") kasaGun = P.gunEkle(kasaGun, n);
    else { var t = P.tarihNesne(kasaGun); kasaGun = P.anahtar(new Date(t.getFullYear(), t.getMonth() + n, 1)); }
    kasaYukle();
  }
  $("kasaOnceki").onclick = function () { kasaKaydir(-1); };
  $("kasaSonraki").onclick = function () { kasaKaydir(1); };
  $("kasaTarih").onchange = function () { if (this.value) { kasaGun = this.value; kasaYukle(); } };
  document.querySelectorAll("[data-kasa]").forEach(function (b) {
    b.onclick = function () { if (b.dataset.kasa === "gun" && kasaMod === "ay") kasaGun = P.bugunAnahtar(); kasaMod = b.dataset.kasa; kasaYukle(); };
  });
  function dokum(kutu, baslik, kayitlar, alan) {
    var t = {};
    kayitlar.forEach(function (r) { var a = alan(r); t[a] = (t[a] || 0) + r.tutar; });
    var u = el("ul", "dokum");
    Object.keys(t).sort(function (a, b) { return t[b] - t[a]; }).forEach(function (a) {
      var l = el("li"); l.appendChild(el("span", null, a)); l.appendChild(el("b", null, tl(t[a]))); u.appendChild(l);
    });
    kutu.appendChild(el("h3", "y-alt", baslik)); kutu.appendChild(u);
  }
  function kasaYukle() {
    var kutu = $("kasaIcerik"), a = kasaAralik(), no = ++kasaNo, t = P.tarihNesne(kasaGun);
    $("kasaTarih").value = kasaGun;
    $("kasaBaslik").textContent = kasaMod === "gun" ? P.tarihYaz(kasaGun) + (kasaGun === P.bugunAnahtar() ? " (bugün)" : "") : P.AY_ADI[t.getMonth()] + " " + t.getFullYear();
    document.querySelectorAll("[data-kasa]").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.kasa === kasaMod); });
    bos(kutu, "Yükleniyor...");
    iste({ islem: "kasa", baslangic: a[0], bitis: a[1] }).then(function (v) {
      if (no !== kasaNo) return;
      kutu.innerHTML = "";
      var top = function (o) { return v.kayitlar.reduce(function (n, r) { return n + (!o || r.odeme === o ? r.tutar : 0); }, 0); };
      var g = el("div", "toplamlar");
      [["Toplam", null]].concat(ODEMELER.map(function (o) { return [o, o]; })).forEach(function (x) {
        var d = el("div"); d.appendChild(el("small", null, x[0])); d.appendChild(el("b", null, tl(top(x[1])))); g.appendChild(d);
      });
      kutu.appendChild(g);
      if (v.eksik.length) {
        kutu.appendChild(el("p", "uyari", v.eksik.length + " randevuda \"Geldi\" işaretli ama ücret girilmemiş. Kartlardaki \"Ücret ekle\" ile tamamlayabilirsiniz."));
        v.eksik.forEach(function (r) { var c = P.kart(r, true); c.dataset.tarihli = "1"; kutu.appendChild(c); });
      }
      if (!v.kayitlar.length) { kutu.appendChild(el("p", "bos-kutu", "Bu dönemde kayıtlı tahsilat yok.")); return; }
      dokum(kutu, "Hizmete göre", v.kayitlar, function (r) { return r.kategori || "Diğer"; });
      dokum(kutu, "Uzmana göre", v.kayitlar, function (r) { return P.UZMAN_ADI[r.uzman] || "Belirtilmemiş"; });
      kutu.appendChild(el("h3", "y-alt", "Tahsilatlar"));
      v.kayitlar.forEach(function (r) {
        var k = el("article", "r-kart"), u = el("div", "r-ust");
        u.appendChild(el("span", "r-saat", tl(r.tutar))); u.appendChild(el("span", "r-durum", r.odeme)); k.appendChild(u);
        k.appendChild(el("p", "r-detay", [r.ad, r.hizmet, r.paket ? "paket ödemesi" : "", r.aciklama].filter(Boolean).join(" · ")));
        k.appendChild(el("p", "r-detay", P.tarihYaz(r.tarih)));
        var d = el("div", "r-islem");
        d.appendChild(dugme("Kaydı iptal et", "tehlike", function () {
          if (confirm(tl(r.tutar) + " tutarındaki kayıt iptal edilsin mi? Toplamdan düşer.")) bekle(k, iste({ islem: "kasaIptal", id: r.id }).then(kasaYukle));
        }));
        k.appendChild(d); kutu.appendChild(k);
      });
    }).catch(function (h) { if (no === kasaNo) hataYaz(kutu)(h); });
  }
  secenekDoldur($("kHizmet"), "Hizmet seçilmedi");
  $("kHizmet").onchange = function () {
    var p = this.value.split("|"), f = fiyatBul(p[0], p[1], P.bugunAnahtar());
    if (f != null) $("kasaForm").querySelector(".odeme input").value = f;
  };
  $("kasaForm").querySelector(".y-form").appendChild(odemeFormu("Alınan ücret", "", function () {
    var p = $("kHizmet").value.split("|");
    return { tarih: P.bugunAnahtar(), kategori: p[0] || "", hizmet: p[1] || "", ad: $("kAd").value.trim(), aciklama: $("kAciklama").value.trim() };
  }, function () { $("kAd").value = ""; $("kAciklama").value = ""; $("kHizmet").value = ""; $("kasaForm").open = false; kasaGun = P.bugunAnahtar(); kasaYukle(); }));

  // ---- Paketler ----
  secenekDoldur($("pHizmet"));
  var paketNo = kimlik(), tumPaketler = [];
  $("paketForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = $("pHizmet").value.split("|"), f = this;
    $("pHata").textContent = "";
    f.classList.add("yukleniyor");
    iste({ islem: "paketEkle", ad: $("pAd").value.trim(), telefon: $("pTel").value.trim(), kategori: p[0], hizmet: p[1],
      seans: Number($("pSeans").value), ucret: sayi($("pUcret").value), not: $("pNot").value.trim(), kimlik: paketNo }).then(function () {
      paketNo = kimlik(); f.reset(); $("paketKutu").open = false; P.bildir("Paket kaydedildi."); paketYukle();
    }).catch(function (h) { $("pHata").textContent = h.message || "Kaydedilemedi."; }).then(function () { f.classList.remove("yukleniyor"); });
  });
  $("paketAra").oninput = paketCiz;
  function paketYukle() {
    bos($("paketListe"), "Yükleniyor...");
    iste({ islem: "paketler" }).then(function (v) { tumPaketler = v.paketler; paketCiz(); }).catch(hataYaz($("paketListe")));
  }
  function bitti(p) { return p.kalan < 1 && !p.borc; }
  function paketCiz() {
    var kutu = $("paketListe"), a = $("paketAra").value.toLocaleLowerCase("tr-TR").trim(), rakam = a.replace(/\D/g, "").replace(/^0/, "");
    var l = tumPaketler.filter(function (p) { return !a || p.ad.toLocaleLowerCase("tr-TR").indexOf(a) >= 0 || (rakam && p.telefon.replace(/\D/g, "").indexOf(rakam) >= 0); })
      .sort(function (x, y) { return bitti(x) - bitti(y); });
    if (!l.length) { bos(kutu, tumPaketler.length ? "Aramaya uyan paket yok." : "Kayıtlı paket yok."); return; }
    kutu.innerHTML = "";
    l.forEach(function (p) {
      var k = el("article", "r-kart"), u = el("div", "r-ust"), yapilan = p.seanslar.length;
      if (bitti(p)) k.dataset.durum = "Geldi"; else k.dataset.durum = "Onaylandı";
      u.appendChild(el("span", "r-saat", yapilan + " / " + p.seans + " seans")); u.appendChild(el("span", "r-durum", bitti(p) ? "Tamamlandı" : p.kalan + " kaldı")); k.appendChild(u);
      var c = el("div", "cubuk"), ic = el("i"); ic.style.width = yapilan / p.seans * 100 + "%"; c.appendChild(ic); k.appendChild(c);
      k.appendChild(el("p", "r-ad", p.ad)); k.appendChild(el("p", "r-detay", p.hizmet + " · " + p.telefon));
      k.appendChild(el("p", "r-detay", "Paket " + tl(p.ucret) + " · Ödenen " + tl(p.odenen) + (p.borc ? " · Kalan " + tl(p.borc) : "")));
      if (yapilan) k.appendChild(el("p", "r-detay", "Son seans: " + P.tarihYaz(p.seanslar[yapilan - 1].tarih)));
      if (p.not) k.appendChild(el("p", "r-not", p.not));
      var d = el("div", "r-islem"), no = kimlik();
      if (p.kalan > 0) d.appendChild(dugme("Seans düş", "ana", function () {
        if (confirm(p.ad + " için bugün bir seans düşülsün mü?")) bekle(k, iste({ islem: "seansDus", paket: p.id, tarih: P.bugunAnahtar(), kimlik: no }).then(paketYukle));
      }));
      if (p.borc) d.appendChild(dugme("Ödeme al", "", function () {
        var a = k.querySelector(".odeme"); if (a) { a.remove(); return; }
        k.appendChild(odemeFormu("Paket ödemesi", p.borc, { tarih: P.bugunAnahtar(), hizmet: p.hizmet, kategori: p.kategori, ad: p.ad, telefon: p.telefon, paket: p.id }, paketYukle));
      }));
      if (yapilan) d.appendChild(dugme("Son seansı geri al", "", function () {
        if (confirm("Son düşülen seans geri alınsın mı?")) bekle(k, iste({ islem: "seansGeri", id: p.seanslar[yapilan - 1].id }).then(paketYukle));
      }));
      d.appendChild(dugme("Paketi iptal et", "tehlike", function () {
        if (confirm(p.ad + " adlı müşterinin paketi iptal edilsin mi? Alınan ödemeler kasada kalır.")) bekle(k, iste({ islem: "paketIptal", id: p.id }).then(paketYukle));
      }));
      k.appendChild(d); kutu.appendChild(k);
    });
  }

  // ---- Saat kapatma ----
  for (var d = 9 * 60; d <= 18 * 60; d += 30) ["cBas", "cBit"].forEach(function (id) { $(id).appendChild(el("option", null, P.ss(d))); });
  $("cBas").value = "13:00"; $("cBit").value = "14:00";
  $("cIlk").value = $("cSon").value = P.bugunAnahtar();
  $("cIlk").onchange = function () { if ($("cSon").value < this.value) $("cSon").value = this.value; };
  $("cTum").onchange = function () { $("cSaatler").hidden = this.checked; };
  var kapatNo = kimlik();
  $("kapatForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = this; $("cHata").textContent = ""; $("cEtkilenen").innerHTML = "";
    f.classList.add("yukleniyor");
    iste({ islem: "kapat", uzman: $("cUzman").value, baslangic: $("cIlk").value, bitis: $("cSon").value, tumGun: $("cTum").checked,
      saatBas: $("cBas").value, saatBit: $("cBit").value, aciklama: $("cAciklama").value.trim(), kimlik: kapatNo }).then(function (v) {
      kapatNo = kimlik(); $("cAciklama").value = ""; P.bildir("Kapatıldı, site bu saatlere randevu vermez.");
      if (v.etkilenen.length) {
        $("cEtkilenen").appendChild(el("p", "uyari", "Kapattığınız zamanda " + v.etkilenen.length + " randevu var. Bunlar iptal edilmedi, müşterilerle görüşüp siz karar verin."));
        v.etkilenen.forEach(function (r) { var c = P.kart(r, true); c.dataset.tarihli = "1"; $("cEtkilenen").appendChild(c); });
      }
      kapaliYukle();
    }).catch(function (h) { $("cHata").textContent = h.message || "Kaydedilemedi."; }).then(function () { f.classList.remove("yukleniyor"); });
  });
  function kapaliKart(r, sonra) {
    var k = el("article", "r-kart kapali"), u = el("div", "r-ust");
    u.appendChild(el("span", "r-saat", r.saatBit === "24:00" ? "Tüm gün" : r.saatBas + " - " + r.saatBit)); u.appendChild(el("span", "r-durum", "Kapalı")); k.appendChild(u);
    k.appendChild(el("p", "r-ad", P.UZMAN_ADI[r.uzman] || "Salonun tamamı"));
    k.appendChild(el("p", "r-detay", P.tarihYaz(r.baslangic) + (r.bitis !== r.baslangic ? " ile " + P.tarihYaz(r.bitis) + " arası her gün" : "") + (r.aciklama ? " · " + r.aciklama : "")));
    var d = el("div", "r-islem");
    d.appendChild(dugme("Yeniden aç", "", function () {
      if (confirm("Bu kapatma kaldırılsın mı?" + (r.bitis !== r.baslangic ? " Bütün günler yeniden açılır." : ""))) bekle(k, iste({ islem: "kapaliAc", id: r.id }).then(sonra));
    }));
    k.appendChild(d);
    return k;
  }
  function kapaliYukle() {
    var kutu = $("kapaliListe"); bos(kutu, "Yükleniyor...");
    iste({ islem: "kapaliListe" }).then(function (v) {
      if (!v.kapali.length) { bos(kutu, "Kapatılmış gün veya saat yok."); return; }
      kutu.innerHTML = ""; v.kapali.forEach(function (r) { kutu.appendChild(kapaliKart(r, kapaliYukle)); });
    }).catch(hataYaz(kutu));
  }

  // ---- Fiyatlar ----
  function fiyatCiz() {
    var kutu = $("fiyatListe"); kutu.innerHTML = "";
    var g = (S.acilisSonGun || "").split("-");
    $("fiyatNot").textContent = "Kaydettiğiniz fiyat sitede hemen değişir. Boş bırakılan fiyat \"Bilgi alınız\" görünür." +
      (g.length === 3 ? " Açılış fiyatı " + +g[2] + " " + P.AY_ADI[g[1] - 1] + " " + g[0] + " gününe kadar geçerlidir." : "");
    S.hizmetler.forEach(function (h) {
      var d = el("details", "fiyat-grup"); d.appendChild(el("summary", null, h.kategori));
      var b = el("div", "f-satir f-bas"); ["", "Güncel", "Açılış"].forEach(function (x) { b.appendChild(el("span", null, x)); }); d.appendChild(b);
      h.kalemler.concat(h.ekler || []).forEach(function (k) {
        var s = el("div", "f-satir"); s.appendChild(el("span", null, k.ad + (k.fiyatMetni ? " (sitede " + k.fiyatMetni + ")" : "")));
        [["fiyat", "güncel fiyat"], ["acilis", "açılış fiyatı"]].forEach(function (a) {
          var i = el("input"); i.inputMode = "decimal"; i.dataset.alan = a[0]; i.value = i.dataset.eski = k[a[0]] == null ? "" : k[a[0]];
          i.setAttribute("aria-label", k.ad + " " + a[1]); s.appendChild(i);
        });
        s.dataset.kategori = h.kategori; s.dataset.ad = k.ad; d.appendChild(s);
      });
      kutu.appendChild(d);
    });
  }
  $("fiyatKaydet").onclick = function () {
    var yeni = [], yaz = [], hata = "";
    $("fiyatListe").querySelectorAll(".f-satir[data-ad]").forEach(function (s) {
      var i = s.querySelectorAll("input");
      if (i[0].value === i[0].dataset.eski && i[1].value === i[1].dataset.eski) return;
      var f = { kategori: s.dataset.kategori, ad: s.dataset.ad, fiyat: sayi(i[0].value), acilis: sayi(i[1].value) };
      if ([f.fiyat, f.acilis].some(function (x) { return x !== null && !(x > 0); })) hata = f.ad + ": fiyatı rakamla yazın.";
      yeni.push(f); yaz.push(f.ad + ": " + (f.fiyat == null ? "Bilgi alınız" : tl(f.fiyat)) + (f.acilis == null ? "" : ", açılış " + tl(f.acilis)));
    });
    if (hata || !yeni.length) { P.bildir(hata || "Değişen fiyat yok."); return; }
    if (!confirm("Bu fiyatlar sitede yayınlansın mı?\n\n" + yaz.join("\n"))) return;
    bekle($("fiyatListe"), iste({ islem: "fiyatYaz", fiyatlar: yeni }).then(function (v) { F.uygula(v.fiyatlar); fiyatCiz(); P.bildir("Fiyatlar güncellendi."); }));
  };

  // ---- Gelmeyen müşteriler ----
  $("gGun").onchange = gelmeyenYukle;
  function gelmeyenYukle() {
    var kutu = $("gelmeyenListe"); bos(kutu, "Yükleniyor...");
    iste({ islem: "gelmeyenler", gun: Number($("gGun").value) }).then(function (v) {
      if (!v.musteriler.length) { bos(kutu, "Bu süredir gelmeyen müşteri yok."); return; }
      kutu.innerHTML = "";
      v.musteriler.forEach(function (m) {
        var k = el("article", "r-kart"), gun = Math.round((P.tarihNesne(P.bugunAnahtar()) - P.tarihNesne(m.tarih)) / 864e5);
        var u = el("div", "r-ust"); u.appendChild(el("span", "r-saat", gun + " gün önce")); u.appendChild(el("span", "r-durum", m.izin === "Var" ? "İzni var" : "İzni yok")); k.appendChild(u);
        k.appendChild(el("p", "r-ad", m.ad)); k.appendChild(el("p", "r-detay", "Son: " + m.hizmet + ", " + P.tarihYaz(m.tarih) + " · " + m.ziyaret + " ziyaret · " + m.telefon));
        var d = el("div", "r-islem"), n = P.waNumara(m.telefon);
        if (m.izin === "Var" && n) {
          var a = el("a", "ana-ikincil", "WhatsApp mesajı"); a.target = "_blank"; a.rel = "noopener";
          a.href = "https://wa.me/" + n + "?text=" + encodeURIComponent("Merhaba " + m.ad + ", sizi bir süredir salonumuzda ağırlayamadık. Yeniden görmekten mutluluk duyarız. Size uygun saati buradan seçebilirsiniz:\nhttps://deryacordukbeauty.github.io/\n\nDerya Çördük Güzellik Salonu\nBu mesajları almak istemezseniz RET yazmanız yeterli.");
          d.appendChild(a);
        }
        d.appendChild(dugme(m.izin === "Var" ? "İzni kaldır" : "İzin verdi", "", function () {
          var yeni = m.izin === "Var" ? "Yok" : "Var";
          if (yeni === "Var" && !confirm(m.ad + " konsültasyon formunda kampanya iletisi kutusunu işaretledi mi?")) return;
          bekle(k, iste({ islem: "izinYaz", telefon: m.telefon, ad: m.ad, izin: yeni }).then(gelmeyenYukle));
        }));
        k.appendChild(d); kutu.appendChild(k);
      });
    }).catch(hataYaz(kutu));
  }

  // ---- Yorum bağlantısı ----
  $("yorumForm").addEventListener("submit", function (e) {
    e.preventDefault();
    bekle(this, iste({ islem: "yorumLinkiYaz", link: $("yorumLink").value.trim() }).then(function (v) { yorumLinki = v.yorumLinki; P.bildir(yorumLinki ? "Yorum bağlantısı kaydedildi." : "Yorum bağlantısı kaldırıldı."); }));
  });

  var acilis = { kasa: kasaYukle, paketler: paketYukle, kapat: kapaliYukle, fiyatlar: fiyatCiz, gelmeyenler: gelmeyenYukle,
    yorum: function () { $("yorumLink").value = yorumLinki; } };
  window.PANELEK = {
    kart: kartEk, ucretAc: ucretAc, kapaliKart: kapaliKart,
    ac: function (ad) { if (acilis[ad]) acilis[ad](); },
    basla: function () {
      F.getir();
      iste({ islem: "ayarlar" }).then(function (v) { yorumLinki = v.yorumLinki; }).catch(function () {});
    }
  };
  if (P.acikMi()) window.PANELEK.basla();
})();
