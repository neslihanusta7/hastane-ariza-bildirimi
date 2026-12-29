// ortak fonksiyonlar

const ROZET_RENKLERI = {
  "Düşük": "rozet-gri",
  "Orta": "rozet-sari",
  "Acil": "rozet-kirmizi",
  "Bekliyor": "rozet-kirmizi",
  "İşlemde": "rozet-sari",
  "Çözüldü": "rozet-yesil"
};

// sunucuya istek
async function apiIstegi(adres, yontem = "GET", veri = null) {
  const secenekler = { method: yontem };
  if (veri !== null) {
    secenekler.headers = { "Content-Type": "application/json" };
    secenekler.body = JSON.stringify(veri);
  }

  let cevap;
  let sonuc;
  try {
    cevap = await fetch(adres, secenekler);
    sonuc = await cevap.json();
  } catch (hata) {
    throw new Error("Sunucuya ulaşılamadı. Lütfen tekrar deneyin.");
  }

  if (!cevap.ok) {
    throw new Error(sonuc.mesaj);
  }
  return sonuc;
}

// eleman oluşturma
function elemanOlustur(etiket, sinif, metin = "") {
  const eleman = document.createElement(etiket);
  eleman.className = sinif;
  eleman.textContent = metin;
  return eleman;
}

// rozet
function rozetOlustur(metin) {
  return elemanOlustur("span", "badge rozet " + ROZET_RENKLERI[metin], metin);
}

// mesaj kutusu
function mesajGoster(metin, tur) {
  const kutu = elemanOlustur("div", "alert alert-" + tur, metin);
  kutu.setAttribute("role", "alert");
  document.getElementById("mesajAlani").replaceChildren(kutu);
  window.scrollTo(0, 0);
}

// mesajla yönlendirme
function mesajlaYonlendir(adres, mesaj) {
  sessionStorage.setItem("mesaj", mesaj);
  window.location.href = adres;
}

function saklananMesajiGoster() {
  const mesaj = sessionStorage.getItem("mesaj");
  if (mesaj) {
    sessionStorage.removeItem("mesaj");
    mesajGoster(mesaj, "success");
  }
}

// tarih
function tarihiYaz(tarih) {
  return new Date(tarih).toLocaleString("tr-TR", {
    timeZone: "Europe/Istanbul",
    dateStyle: "medium",
    timeStyle: "short"
  });
}

// adresteki id
function adrestenIdAl() {
  return new URLSearchParams(window.location.search).get("id") || "";
}

// arızayı getirme
async function adrestekiArizayiGetir() {
  const id = adrestenIdAl();
  if (!/^[1-9][0-9]{0,8}$/.test(id)) {
    throw new Error("Geçersiz arıza numarası.");
  }
  return apiIstegi("/api/arizalar/" + id);
}

// formu okuma
function formuOku() {
  return {
    bolum: document.getElementById("bolum").value,
    oda: document.getElementById("oda").value.trim().toUpperCase(),
    cihaz: document.getElementById("cihaz").value.trim(),
    aciklama: document.getElementById("aciklama").value.trim(),
    oncelik: document.getElementById("oncelik").value
  };
}

// form kontrolü
function formuDogrula(ariza) {
  let formDogru = true;

  for (const alan in ariza) {
    const alanDogru = alanGecerliMi(alan, ariza[alan]);
    document.getElementById(alan).classList.toggle("is-invalid", !alanDogru);
    if (!alanDogru) {
      formDogru = false;
    }
  }

  if (!formDogru) {
    mesajGoster("Lütfen işaretli alanları kontrol edin.", "danger");
  }
  return formDogru;
}

function alanGecerliMi(alan, deger) {
  if (alan === "oda") {
    return /^[A-Z]-[0-9]{3}$/.test(deger);
  }
  if (alan === "cihaz") {
    return deger !== "" && deger.length <= 60;
  }
  if (alan === "aciklama") {
    return deger !== "" && deger.length <= 150;
  }
  return deger !== ""; // boş seçim kontrolü
}
