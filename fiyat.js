// Yönetim sayfasından değiştirilen fiyatları ayarlar.js üzerine uygular.
// Google'a ulaşılamazsa son bilinen fiyatlar, o da yoksa ayarlar.js kullanılır.
(function () {
  "use strict";
  var S = window.SALON, ANAHTAR = "dc_fiyat";
  function kalemler() {
    var c = [];
    S.hizmetler.forEach(function (h) { h.kalemler.concat(h.ekler || []).forEach(function (k) { c.push({ kategori: h.kategori, kalem: k }); }); });
    return c;
  }
  kalemler().forEach(function (x) { var k = x.kalem; k._taban = { fiyat: k.fiyat, acilis: k.acilis, fiyatMetni: k.fiyatMetni }; });
  function uygula(liste) {
    kalemler().forEach(function (x) {
      var k = x.kalem, t = k._taban;
      var y = liste.find(function (f) { return f.kategori === x.kategori && f.ad === k.ad; });
      k.fiyat = y ? y.fiyat : t.fiyat;
      k.acilis = y ? y.acilis : t.acilis;
      k.fiyatMetni = y && y.fiyat !== t.fiyat ? undefined : t.fiyatMetni;
    });
    try { localStorage.setItem(ANAHTAR, JSON.stringify(liste)); } catch (x) { /* saklanamazsa sorun değil */ }
  }
  var onceki = "[]";
  try { onceki = localStorage.getItem(ANAHTAR) || "[]"; uygula(JSON.parse(onceki)); } catch (x) { onceki = "[]"; }
  window.FIYAT = {
    kalemler: kalemler,
    uygula: uygula,
    // Fiyatlar değiştiyse true döner
    getir: function () {
      if (!S.randevuSistemi) return Promise.resolve(false);
      return fetch(S.randevuSistemi + "?islem=fiyat").then(function (r) { return r.json(); }).then(function (v) {
        if (!v.ok || !v.fiyatlar) return false;
        var yeni = JSON.stringify(v.fiyatlar);
        if (yeni === onceki) return false;
        onceki = yeni; uygula(v.fiyatlar);
        return true;
      }).catch(function () { return false; });
    }
  };
})();
