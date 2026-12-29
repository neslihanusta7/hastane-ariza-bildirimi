// arıza detayı

const silmeyiOnayla = document.getElementById("silmeyiOnayla");

function detaylariYaz(ariza) {
  document.getElementById("cihaz").textContent = ariza.cihaz;
  document.getElementById("arizaNo").textContent = "Arıza No: " + ariza.id;
  document.getElementById("aciklama").textContent = ariza.aciklama;
  document.getElementById("bolum").textContent = ariza.bolum;
  document.getElementById("oda").textContent = ariza.oda;
  document.getElementById("oncelik").replaceChildren(rozetOlustur(ariza.oncelik));
  document.getElementById("durum").replaceChildren(rozetOlustur(ariza.durum));
  document.getElementById("tarih").textContent = tarihiYaz(ariza.tarih);

  document.getElementById("duzenleBaglantisi").href = "/ariza-duzenle.html?id=" + ariza.id;
  document.getElementById("detayKarti").classList.remove("d-none");
}

async function sayfayiYukle() {
  try {
    detaylariYaz(await adrestekiArizayiGetir());
    saklananMesajiGoster();
  } catch (hata) {
    mesajGoster(hata.message, "danger");
  }
}

// silme
async function arizayiSil() {
  silmeyiOnayla.disabled = true;
  try {
    const sonuc = await apiIstegi("/api/arizalar/" + adrestenIdAl(), "DELETE");
    mesajlaYonlendir("/arizalar.html", sonuc.mesaj);
  } catch (hata) {
    bootstrap.Modal.getInstance(document.getElementById("silmePenceresi")).hide();
    mesajGoster(hata.message, "danger");
    silmeyiOnayla.disabled = false;
  }
}

silmeyiOnayla.addEventListener("click", arizayiSil);
sayfayiYukle();
