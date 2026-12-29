// veritabanı bağlantısı
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const dosyaYolu = path.join(__dirname, "arizalar.sqlite");

// dosyayı açma
const db = new sqlite3.Database(
  dosyaYolu,
  sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE,
  function (err) {
    if (err) {
      console.error("Veritabanı açılamadı:", err.message);
    } else {
      console.log("Veritabanına bağlanıldı.");
    }
  }
);

const tabloSql = `
  CREATE TABLE IF NOT EXISTS arizalar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bolum TEXT NOT NULL,
    oda TEXT NOT NULL,
    cihaz TEXT NOT NULL,
    aciklama TEXT NOT NULL,
    oncelik TEXT NOT NULL,
    durum TEXT NOT NULL DEFAULT 'Bekliyor',
    tarih TEXT NOT NULL
  )`;

// tabloyu oluşturma
function veritabaniniHazirla(geriCagir) {
  db.run(tabloSql, geriCagir);
}

module.exports = { db, veritabaniniHazirla };
