// arıza listesi

const filtreFormu = document.getElementById("filtreFormu");
const arama = document.getElementById("arama");
const bolumFiltre = document.getElementById("bolumFiltre");
const oncelikFiltre = document.getElementById("oncelikFiltre");
const durumFiltre = document.getElementById("durumFiltre");

let tumArizalar = [];

// tablo hücresi
function hucreOlustur(baslik, icerik) {
  const hucre = document.createElement("td");
  hucre.dataset.baslik = baslik;
  hucre.append(icerik);
  return hucre;
}

function satirOlustur(ariza) {
  const baglanti = elemanOlustur("a", "cihaz-baglantisi", ariza.cihaz);
  baglanti.href = "/ariza-detay.html?id=" + ariza.id;

  const satir = document.createElement("tr");
  satir.append(
    hucreOlustur("No", ariza.id),
    hucreOlustur("Cihaz", baglanti),
    hucreOlustur("Bölüm", ariza.bolum),
    hucreOlustur("Oda", ariza.oda),
    hucreOlustur("Öncelik", rozetOlustur(ariza.oncelik)),
    hucreOlustur("Durum", rozetOlustur(ariza.durum)),
    hucreOlustur("Tarih", tarihiYaz(ariza.tarih))
  );
  return satir;
}

// küçük harfe çevirme
function kucukHarfYap(metin) {
  return metin.toLocaleLowerCase("tr-TR");
}

// filtreleme
function filtreyeUyuyorMu(ariza) {
  return (
    kucukHarfYap(ariza.cihaz).includes(kucukHarfYap(arama.value.trim())) &&
    (bolumFiltre.value === "" || ariza.bolum === bolumFiltre.value) &&
    (oncelikFiltre.value === "" || ariza.oncelik === oncelikFiltre.value) &&
    (durumFiltre.value === "" || ariza.durum === durumFiltre.value)
  );
}

function listeyiYaz() {
  const sonuclar = tumArizalar.filter(filtreyeUyuyorMu);

  document.getElementById("arizaSatirlari").replaceChildren(...sonuclar.map(satirOlustur));
  document.getElementById("kayitSayisi").textContent = sonuclar.length + " kayıt gösteriliyor";
  document.getElementById("kayitYok").classList.toggle("d-none", sonuclar.length > 0);
}

// adresteki filtre
function adrestekiDurumuSec() {
  const durum = new URLSearchParams(window.location.search).get("durum");
  const secenekVar = Array.from(durumFiltre.options).some((secenek) => secenek.value === durum);
  if (secenekVar) {
    durumFiltre.value = durum;
  }
}

async function sayfayiYukle() {
  try {
    tumArizalar = await apiIstegi("/api/arizalar");
    listeyiYaz();
  } catch (hata) {
    mesajGoster(hata.message, "danger");
  }
}

filtreFormu.addEventListener("input", listeyiYaz);
filtreFormu.addEventListener("submit", (olay) => olay.preventDefault());
filtreFormu.addEventListener("reset", function () {
  setTimeout(listeyiYaz); // listeyi yenileme
});

saklananMesajiGoster();
adrestekiDurumuSec();
sayfayiYukle();
