// ana sayfa

function sayilariYaz(arizalar) {
  const durumSay = (durum) => arizalar.filter((ariza) => ariza.durum === durum).length;

  document.getElementById("toplamSayi").textContent = arizalar.length;
  document.getElementById("bekleyenSayi").textContent = durumSay("Bekliyor");
  document.getElementById("islemdeSayi").textContent = durumSay("İşlemde");
  document.getElementById("cozulenSayi").textContent = durumSay("Çözüldü");
}

// acil arıza satırı
function acilSatiriOlustur(ariza) {
  const satir = elemanOlustur("a", "list-group-item list-group-item-action acil-satiri");
  satir.href = "/ariza-detay.html?id=" + ariza.id;

  const bilgi = elemanOlustur("div", "acil-bilgi");
  bilgi.append(
    elemanOlustur("strong", "acil-cihaz", ariza.cihaz),
    elemanOlustur("span", "", ariza.aciklama)
  );

  const rozetler = elemanOlustur("div", "rozetler");
  rozetler.append(rozetOlustur(ariza.oncelik), rozetOlustur(ariza.durum));

  satir.append(bilgi, elemanOlustur("span", "acil-konum", ariza.bolum + ", " + ariza.oda), rozetler);
  return satir;
}

function acilleriYaz(arizalar) {
  const aciller = arizalar.filter(
    (ariza) => ariza.oncelik === "Acil" && ariza.durum !== "Çözüldü"
  );
  document.getElementById("acilListesi").replaceChildren(...aciller.map(acilSatiriOlustur));
  document.getElementById("acilYok").classList.toggle("d-none", aciller.length > 0);
}

async function sayfayiYukle() {
  try {
    const arizalar = await apiIstegi("/api/arizalar");
    sayilariYaz(arizalar);
    acilleriYaz(arizalar);
  } catch (hata) {
    mesajGoster(hata.message, "danger");
  }
}

sayfayiYukle();
