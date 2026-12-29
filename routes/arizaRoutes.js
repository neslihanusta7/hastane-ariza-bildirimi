// arıza işlemleri
const { db } = require("../database/db");

const BOLUMLER = [
  "Acil Servis",
  "Yoğun Bakım",
  "Ameliyathane",
  "Radyoloji",
  "Laboratuvar",
  "Poliklinik",
  "Yatan Hasta Servisi"
];
const ONCELIKLER = ["Düşük", "Orta", "Acil"];
const DURUMLAR = ["Bekliyor", "İşlemde", "Çözüldü"];

const ODA_KALIBI = /^[A-Z]-[0-9]{3}$/;
const ID_KALIBI = /^[1-9][0-9]{0,8}$/;
const CIHAZ_UZUNLUK = 60;
const ACIKLAMA_UZUNLUK = 150;
const GOVDE_SINIRI = 10000;

// yardımcılar

function jsonGonder(res, durumKodu, veri) {
  res.writeHead(durumKodu, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(veri));
}

function veritabaniHatasi(res, err) {
  console.error("Veritabanı hatası:", err.message);
  jsonGonder(res, 500, { mesaj: "Sunucuda bir hata oluştu. Lütfen tekrar deneyin." });
}

function bulunamadi(res) {
  jsonGonder(res, 404, { mesaj: "Arıza kaydı bulunamadı." });
}

// gelen veriyi okuma
function govdeyiOku(req, res, geriCagir) {
  let metin = "";
  let cokBuyuk = false;
  req.setEncoding("utf8");

  req.on("data", function (parca) {
    if (metin.length + parca.length > GOVDE_SINIRI) {
      cokBuyuk = true;
    } else {
      metin += parca;
    }
  });

  req.on("end", function () {
    if (cokBuyuk) {
      return jsonGonder(res, 400, { mesaj: "Gönderilen veri çok büyük." });
    }

    let veri;
    try {
      veri = JSON.parse(metin);
    } catch (hata) {
      return jsonGonder(res, 400, { mesaj: "Gönderilen veri geçerli bir JSON değil." });
    }

    if (veri === null || typeof veri !== "object") {
      return jsonGonder(res, 400, { mesaj: "Arıza bilgileri eksik." });
    }
    geriCagir(veri);
  });
}

// boşlukları silme
function metniTemizle(deger) {
  return typeof deger === "string" ? deger.trim() : "";
}

function arizayiTemizle(veri) {
  return {
    bolum: metniTemizle(veri.bolum),
    oda: metniTemizle(veri.oda),
    cihaz: metniTemizle(veri.cihaz),
    aciklama: metniTemizle(veri.aciklama),
    oncelik: metniTemizle(veri.oncelik),
    durum: metniTemizle(veri.durum)
  };
}

// kontrol
function arizayiDogrula(ariza) {
  if (!BOLUMLER.includes(ariza.bolum)) {
    return "Lütfen listeden geçerli bir bölüm seçin.";
  }
  if (!ODA_KALIBI.test(ariza.oda)) {
    return "Oda bilgisi B-204 biçiminde olmalıdır.";
  }
  if (ariza.cihaz === "" || ariza.cihaz.length > CIHAZ_UZUNLUK) {
    return "Cihaz adı 1-" + CIHAZ_UZUNLUK + " karakter olmalıdır.";
  }
  if (ariza.aciklama === "" || ariza.aciklama.length > ACIKLAMA_UZUNLUK) {
    return "Açıklama 1-" + ACIKLAMA_UZUNLUK + " karakter olmalıdır.";
  }
  if (!ONCELIKLER.includes(ariza.oncelik)) {
    return "Lütfen listeden geçerli bir öncelik seçin.";
  }
  if (!DURUMLAR.includes(ariza.durum)) {
    return "Lütfen listeden geçerli bir durum seçin.";
  }
  return "";
}

// veritabanı işlemleri

function arizalariListele(res) {
  db.all("SELECT * FROM arizalar ORDER BY tarih DESC, id DESC", function (err, satirlar) {
    if (err) {
      return veritabaniHatasi(res, err);
    }
    jsonGonder(res, 200, satirlar);
  });
}

function arizaGetir(res, id) {
  db.all("SELECT * FROM arizalar WHERE id = ?", [id], function (err, satirlar) {
    if (err) {
      return veritabaniHatasi(res, err);
    }
    if (satirlar.length === 0) {
      return bulunamadi(res);
    }
    jsonGonder(res, 200, satirlar[0]);
  });
}

function arizaEkle(req, res) {
  govdeyiOku(req, res, function (veri) {
    const ariza = arizayiTemizle(veri);
    ariza.durum = "Bekliyor"; // ilk durum

    const hataMesaji = arizayiDogrula(ariza);
    if (hataMesaji !== "") {
      return jsonGonder(res, 400, { mesaj: hataMesaji });
    }

    const sql =
      "INSERT INTO arizalar (bolum, oda, cihaz, aciklama, oncelik, durum, tarih) " +
      "VALUES (?, ?, ?, ?, ?, ?, ?)";
    const degerler = [
      ariza.bolum,
      ariza.oda,
      ariza.cihaz,
      ariza.aciklama,
      ariza.oncelik,
      ariza.durum,
      new Date().toISOString()
    ];

    db.run(sql, degerler, function (err) {
      if (err) {
        return veritabaniHatasi(res, err);
      }
      // yeni kayıt no
      jsonGonder(res, 201, { id: this.lastID, mesaj: "Arıza kaydedildi." });
    });
  });
}

function arizaGuncelle(req, res, id) {
  govdeyiOku(req, res, function (veri) {
    const ariza = arizayiTemizle(veri);
    const hataMesaji = arizayiDogrula(ariza);
    if (hataMesaji !== "") {
      return jsonGonder(res, 400, { mesaj: hataMesaji });
    }

    const sql =
      "UPDATE arizalar SET bolum = ?, oda = ?, cihaz = ?, aciklama = ?, " +
      "oncelik = ?, durum = ? WHERE id = ?";
    const degerler = [
      ariza.bolum,
      ariza.oda,
      ariza.cihaz,
      ariza.aciklama,
      ariza.oncelik,
      ariza.durum,
      id
    ];

    db.run(sql, degerler, function (err) {
      if (err) {
        return veritabaniHatasi(res, err);
      }
      // kayıt yoksa
      if (this.changes === 0) {
        return bulunamadi(res);
      }
      jsonGonder(res, 200, { mesaj: "Arıza güncellendi." });
    });
  });
}

function arizaSil(res, id) {
  db.run("DELETE FROM arizalar WHERE id = ?", [id], function (err) {
    if (err) {
      return veritabaniHatasi(res, err);
    }
    if (this.changes === 0) {
      return bulunamadi(res);
    }
    jsonGonder(res, 200, { mesaj: "Arıza silindi." });
  });
}

// yönlendirme

function apiIsteginiYonlendir(req, res, adres) {
  if (adres === "/api/arizalar") {
    if (req.method === "GET") {
      return arizalariListele(res);
    }
    if (req.method === "POST") {
      return arizaEkle(req, res);
    }
  }

  if (adres.startsWith("/api/arizalar/")) {
    const id = adres.replace("/api/arizalar/", "");
    if (!ID_KALIBI.test(id)) {
      return jsonGonder(res, 400, { mesaj: "Geçersiz arıza numarası." });
    }
    if (req.method === "GET") {
      return arizaGetir(res, id);
    }
    if (req.method === "PUT") {
      return arizaGuncelle(req, res, id);
    }
    if (req.method === "DELETE") {
      return arizaSil(res, id);
    }
  }

  jsonGonder(res, 404, { mesaj: "İstenen adres bulunamadı." });
}

module.exports = apiIsteginiYonlendir;
