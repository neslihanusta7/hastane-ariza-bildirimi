// arıza bildirme

const arizaFormu = document.getElementById("arizaFormu");
const kaydetDugmesi = document.getElementById("kaydetDugmesi");

async function arizayiGonder(olay) {
  olay.preventDefault(); // sayfa yenilenmesin

  const ariza = formuOku();
  if (!formuDogrula(ariza)) {
    return;
  }

  kaydetDugmesi.disabled = true; // çift kayıt olmasın
  try {
    const sonuc = await apiIstegi("/api/arizalar", "POST", ariza);
    mesajlaYonlendir("/ariza-detay.html?id=" + sonuc.id, sonuc.mesaj);
  } catch (hata) {
    mesajGoster(hata.message, "danger");
    kaydetDugmesi.disabled = false;
  }
}

arizaFormu.addEventListener("submit", arizayiGonder);
