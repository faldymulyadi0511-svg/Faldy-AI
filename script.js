const obrolan = document.getElementById("obrolan");
const form = document.getElementById("form");
const input = document.getElementById("pesan");
const ABAIKAN = [
  "apa",
  "itu",
  "adalah",
  "jelaskan",
  "dong",
  "sih",
  "ya",
  "kah",
  "nih",
  "tolong",
  "yang",
];
const KUNCI = "faldy_ajaran";

let ajaran = [];
try {
  ajaran = JSON.parse(localStorage.getItem(KUNCI)) || [];
} catch (e) {}

function simpan() {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(ajaran));
  } catch (e) {}
}

function kata(teks) {
  const semua = teks
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const penting = semua.filter((k) => !ABAIKAN.includes(k));
  return new Set(penting.length ? penting : semua);
}

// Skor 0 sampai 1: seberapa mirip kata-kata dua kalimat
function mirip(a, b) {
  const x = kata(a),
    y = kata(b);
  if (!x.size || !y.size) return 0;
  const sama = [...x].filter((k) => y.has(k)).length;
  return (2 * sama) / (x.size + y.size);
}

function jawab(teks) {
  const ajar = teks.match(/^ajari\s*:\s*([^=]+)=([\s\S]+)$/i);
  if (ajar) {
    const tanya = ajar[1].trim(),
      balas = ajar[2].trim();
    if (!tanya || !balas) return "Formatnya: ajari: pertanyaan = jawaban";
    ajaran.unshift({ tanya: [tanya], jawab: balas });
    simpan();
    return "Oke, sudah saya pelajari.";
  }
  if (/^lupakan semua$/i.test(teks)) {
    ajaran = [];
    simpan();
    return "Semua ajaran tambahan sudah dihapus.";
  }
  if (/jam berapa/i.test(teks))
    return "Sekarang jam " + new Date().toLocaleTimeString("id-ID");
  if (/tanggal berapa|hari apa/i.test(teks))
    return (
      "Hari ini " +
      new Date().toLocaleDateString("id-ID", { dateStyle: "full" })
    );

  let terbaik = null,
    skor = 0;
  for (const item of [...ajaran, ...DATA]) {
    for (const t of item.tanya) {
      const s = mirip(teks, t);
      if (s > skor) {
        skor = s;
        terbaik = item;
      }
    }
  }
  return skor >= 0.6
    ? terbaik.jawab
    : "Saya belum tahu jawabannya. Ajari saya:\najari: pertanyaan = jawaban";
}

function tampilkan(teks, siapa) {
  const el = document.createElement("div");
  el.className = "gelembung " + siapa;
  el.textContent = teks;
  obrolan.appendChild(el);
  obrolan.scrollTop = obrolan.scrollHeight;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const teks = input.value.trim();
  if (!teks) return;
  tampilkan(teks, "saya");
  input.value = "";
  setTimeout(() => tampilkan(jawab(teks), "bot"), 300);
});

tampilkan(
  'Halo! Saya Faldy AI. Ketik "bantuan" untuk melihat kemampuan saya.',
  "bot",
);
