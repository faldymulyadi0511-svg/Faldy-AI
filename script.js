const WORKER = "https://faldy-ai-server.faldymulyadi0511.workers.dev";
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

function mirip(a, b) {
  const x = kata(a),
    y = kata(b);
  if (!x.size || !y.size) return 0;
  const sama = [...x].filter((k) => y.has(k)).length;
  return (2 * sama) / (x.size + y.size);
}

// Jawaban dari perangkat sendiri, null kalau perlu tanya AI
function jawabLokal(teks) {
  const ajar = teks.match(/^ajari\s*:\s*([^=]+)=([\s\S]+)$/i);
  if (ajar) {
    ajaran.unshift({ tanya: [ajar[1].trim()], jawab: ajar[2].trim() });
    simpan();
    return "Oke, sudah saya pelajari.";
  }
  if (/^lupakan semua$/i.test(teks)) {
    ajaran = [];
    simpan();
    return "Semua ajaran tambahan sudah dihapus.";
  }
  if (/^(sekarang )?jam berapa( sekarang)?\??$/i.test(teks))
    return "Sekarang jam " + new Date().toLocaleTimeString("id-ID");
  if (
    /^(hari ini )?(tanggal berapa|hari apa)( hari ini| sekarang)?\??$/i.test(
      teks,
    )
  )
    return (
      "Hari ini " +
      new Date().toLocaleDateString("id-ID", { dateStyle: "full" })
    );

  for (const item of [...ajaran, ...DATA]) {
    if (item.tanya.some((t) => mirip(teks, t) >= 0.8)) return item.jawab;
  }
  return null;
}

async function tanyaAI(teks) {
  try {
    const res = await fetch(WORKER, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pesan: teks }),
    });
    const data = await res.json();
    return data.jawab || "Maaf, tidak ada jawaban.";
  } catch (e) {
    return "Tidak bisa terhubung. Periksa internet kamu.";
  }
}

function tampilkan(teks, siapa) {
  const el = document.createElement("div");
  el.className = "gelembung " + siapa;
  el.textContent = teks;
  obrolan.appendChild(el);
  obrolan.scrollTop = obrolan.scrollHeight;
  return el;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const teks = input.value.trim();
  if (!teks) return;
  tampilkan(teks, "saya");
  input.value = "";
  const balon = tampilkan("Sedang berpikir...", "bot");
  balon.textContent = jawabLokal(teks) ?? (await tanyaAI(teks));
  obrolan.scrollTop = obrolan.scrollHeight;
});

tampilkan("Halo! Saya Faldy AI. Mau tanya apa?", "bot");
