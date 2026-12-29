// sunucu
const http = require("http");
const fs = require("fs");
const path = require("path");
const { veritabaniniHazirla } = require("./database/db");
const apiIsteginiYonlendir = require("./routes/arizaRoutes");

const PORT = process.env.PORT || 3000;
const PUBLIC_KLASORU = path.join(__dirname, "public");

// dosya türleri
const ICERIK_TURLERI = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8"
};

// 404 sayfası
function bulunamadiSayfasiGonder(res) {
  fs.readFile(path.join(PUBLIC_KLASORU, "404.html"), function (err, icerik) {
    res.writeHead(404, { "Content-Type": ICERIK_TURLERI[".html"] });
    res.end(err ? "Sayfa bulunamadı." : icerik);
  });
}

// sayfaları gönderme
function dosyaGonder(res, adres) {
  const dosyaAdi = adres === "/" ? "index.html" : adres;
  const dosyaYolu = path.join(PUBLIC_KLASORU, dosyaAdi);
  const icerikTuru = ICERIK_TURLERI[path.extname(dosyaYolu)];

  // public dışını engelleme
  const publicIcinde = dosyaYolu.startsWith(PUBLIC_KLASORU + path.sep);
  if (!publicIcinde || !icerikTuru) {
    return bulunamadiSayfasiGonder(res);
  }

  fs.readFile(dosyaYolu, function (err, icerik) {
    if (err) {
      return bulunamadiSayfasiGonder(res);
    }
    res.writeHead(200, { "Content-Type": icerikTuru });
    res.end(icerik);
  });
}

// adresi okuma
function adresiCoz(url) {
  try {
    const adres = decodeURIComponent(url.split("?")[0]);
    return adres.includes("\0") ? null : adres;
  } catch (hata) {
    return null;
  }
}

function istegiKarsila(req, res) {
  const adres = adresiCoz(req.url);

  if (adres === null) {
    return bulunamadiSayfasiGonder(res);
  }
  if (adres.startsWith("/api/")) {
    return apiIsteginiYonlendir(req, res, adres);
  }
  dosyaGonder(res, adres);
}

const sunucu = http.createServer(istegiKarsila);

sunucu.on("error", function (err) {
  if (err.code === "EADDRINUSE") {
    console.error(PORT + " numaralı port kullanımda. Açık olan diğer sunucuyu kapatın.");
  } else {
    console.error("Sunucu hatası:", err.message);
  }
});

// başlatma
veritabaniniHazirla(function (err) {
  if (err) {
    console.error("Veritabanı hazırlanamadı:", err.message);
    return;
  }
  sunucu.listen(PORT, function () {
    console.log("Sunucu çalışıyor: http://localhost:" + PORT);
  });
});
