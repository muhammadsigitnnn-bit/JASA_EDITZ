/* =====================================================
   PENGATURAN — ubah bagian ini sesuai data kamu
   ===================================================== */
const CONFIG = {
  // Nomor WhatsApp: awali 62 (tanpa 0, tanpa +, tanpa spasi)
  whatsappNumber: "6288989653767",

  // Sapaan yang muncul di pesan pembuka ("Halo kak, ...")
  namaKamu: "kak"
};

/* ===================================================== */

// Buka WhatsApp dengan pesan tertentu (di tab yang sama, supaya tidak diblokir browser HP)
function linkWa(pesan) {
  return `https://api.whatsapp.com/send?phone=${CONFIG.whatsappNumber}&text=${encodeURIComponent(pesan)}`;
}

function kirimWa(pesan) {
  window.location.href = linkWa(pesan);
}

// Tombol WhatsApp melayang dan tombol di hero
const pesanAwal = linkWa("Halo kak, saya mau tanya soal jasa edit video.");
const waFloat = document.getElementById("waFloat");
if (waFloat) waFloat.href = pesanAwal;
const heroWa = document.getElementById("heroWa");
if (heroWa) heroWa.href = pesanAwal;

// Tahun di footer
const tahun = document.getElementById("year");
if (tahun) tahun.textContent = new Date().getFullYear();

// Header berubah saat halaman di-scroll
const header = document.getElementById("header");
if (header) {
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// Menu mobile
const navToggle = document.getElementById("navToggle");
const nav = document.getElementById("nav");

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ========== Form pesanan ========== */
const form = document.getElementById("orderForm");
const jenisSelect = document.getElementById("jenis");
const levelSelect = document.getElementById("level");
const formError = document.getElementById("formError");

function pilihDanScroll(select, value) {
  if (!select) return;
  const option = [...select.options].find((o) => o.value === value || o.text === value);
  if (option) select.value = option.value || option.text;
  const target = document.getElementById("pesan");
  if (target) target.scrollIntoView({ behavior: "smooth" });
}

// Tombol "Pesan jenis ini" pada tiap video
document.querySelectorAll("[data-jenis]").forEach((btn) => {
  btn.addEventListener("click", () => pilihDanScroll(jenisSelect, btn.dataset.jenis));
});

// Tombol pilih paket harga
document.querySelectorAll("[data-level]").forEach((btn) => {
  btn.addEventListener("click", () => pilihDanScroll(levelSelect, btn.dataset.level));
});

if (form) {
  // Tombol "Isi form dengan contoh ini"
  const fillExample = document.getElementById("fillExample");
  if (fillExample) {
    fillExample.addEventListener("click", () => {
      form.nama.value = "Budi Santoso";
      form.jenis.value = "Vlog";
      form.level.value = "Menengah (mulai Rp50K)";
      form.durasi.value = "10 menit";
      form.deadline.value = "3 hari lagi";
      form.catatan.value = "Vlog liburan ke Bali, hasil akhir sekitar 3 menit. Musik santai, judul teks di awal, warna hangat.";
      formError.textContent = "";
      form.nama.focus();
    });
  }

  // Kirim pesanan ke WhatsApp
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = {
      nama: form.nama.value.trim(),
      jenis: form.jenis.value,
      level: form.level.value,
      durasi: form.durasi.value.trim(),
      deadline: form.deadline.value.trim(),
      catatan: form.catatan.value.trim()
    };

    [form.nama, form.jenis, form.level].forEach((el) => el.classList.remove("invalid"));
    const kosong = [];
    if (!data.nama) { kosong.push("nama"); form.nama.classList.add("invalid"); }
    if (!data.jenis) { kosong.push("jenis video"); form.jenis.classList.add("invalid"); }
    if (!data.level) { kosong.push("tingkat editing"); form.level.classList.add("invalid"); }

    if (kosong.length) {
      formError.textContent = `Lengkapi dulu: ${kosong.join(", ")}.`;
      return;
    }
    formError.textContent = "";

    kirimWa([
      `Halo ${CONFIG.namaKamu}, saya mau pesan jasa edit video.`,
      "",
      `Nama: ${data.nama}`,
      `Jenis video: ${data.jenis}`,
      `Tingkat editing: ${data.level}`,
      `Durasi video mentah: ${data.durasi || "-"}`,
      `Batas waktu: ${data.deadline || "-"}`,
      `Catatan: ${data.catatan || "-"}`,
      "",
      "Mohon info harga dan langkah selanjutnya. Terima kasih."
    ].join("\n"));
  });
}

/* ========== Form konsultasi ========== */
const konsultasiForm = document.getElementById("konsultasiForm");
const konsultasiError = document.getElementById("konsultasiError");

if (konsultasiForm) {
  // Tombol pertanyaan cepat mengisi kolom pertanyaan
  document.querySelectorAll("[data-tanya]").forEach((chip) => {
    chip.addEventListener("click", () => {
      konsultasiForm.pertanyaan.value = chip.dataset.tanya;
      konsultasiForm.pertanyaan.focus();
    });
  });

  konsultasiForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const d = {
      nama: konsultasiForm.nama.value.trim(),
      topik: konsultasiForm.topik.value,
      jenis: konsultasiForm.jenis.value,
      pertanyaan: konsultasiForm.pertanyaan.value.trim(),
      referensi: konsultasiForm.referensi.value.trim()
    };

    [konsultasiForm.nama, konsultasiForm.topik, konsultasiForm.pertanyaan]
      .forEach((el) => el.classList.remove("invalid"));

    const kosong = [];
    if (!d.nama) { kosong.push("nama"); konsultasiForm.nama.classList.add("invalid"); }
    if (!d.topik) { kosong.push("topik"); konsultasiForm.topik.classList.add("invalid"); }
    if (!d.pertanyaan) { kosong.push("pertanyaan"); konsultasiForm.pertanyaan.classList.add("invalid"); }

    if (kosong.length) {
      konsultasiError.textContent = `Lengkapi dulu: ${kosong.join(", ")}.`;
      return;
    }
    konsultasiError.textContent = "";

    kirimWa([
      `Halo ${CONFIG.namaKamu}, saya mau konsultasi dulu sebelum memesan.`,
      "",
      `Nama: ${d.nama}`,
      `Topik: ${d.topik}`,
      `Jenis video: ${d.jenis || "Belum tahu"}`,
      `Pertanyaan: ${d.pertanyaan}`,
      `Referensi: ${d.referensi || "-"}`,
      "",
      "Terima kasih."
    ].join("\n"));
  });
}
