// arıza düzenleme

const arizaFormu = document.getElementById("arizaFormu");
const kaydetDugmesi = document.getElementById("kaydetDugmesi");
const durumAlani = document.getElementById("durum");
const detayAdresi = "/ariza-detay.html?id=" + adrestenIdAl();

function formuDoldur(ariza) {
  document.getElementById("bolum").value = ariza.bolum;
  document.getElementById("oda").value = ariza.oda;
  document.getElementById("cihaz").value = ariza.cihaz;
  document.getElementById("aciklama").value = ariza.aciklama;
  document.getElementById("oncelik").value = ariza.oncelik;
  durumAlani.value = ariza.durum;

  document.getElementById("vazgecBaglantisi").href = detayAdresi;
  document.getElementById("formAlani").classList.remove("d-none");
}

async function sayfayiYukle() {
  try {
    formuDoldur(await adrestekiArizayiGetir());
  } catch (hata) {
    mesajGoster(hata.message, "danger");
  }
}

async function degisiklikleriKaydet(olay) {
  olay.preventDefault();

  const ariza = formuOku();
  ariza.durum = durumAlani.value;
  if (!formuDogrula(ariza)) {
    return;
  }

  kaydetDugmesi.disabled = true;
  try {
    const sonuc = await apiIstegi("/api/arizalar/" + adrestenIdAl(), "PUT", ariza);
    mesajlaYonlendir(detayAdresi, sonuc.mesaj);
  } catch (hata) {
    mesajGoster(hata.message, "danger");
    kaydetDugmesi.disabled = false;
  }
}

arizaFormu.addEventListener("submit", degisiklikleriKaydet);
sayfayiYukle();
