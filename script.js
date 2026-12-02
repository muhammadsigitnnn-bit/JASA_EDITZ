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

const $ = (id) => document.getElementById(id);
const isHP = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

function linkWa(pesan) {
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(pesan)}`;
}

// Tampilkan teks di bawah form. ok = true: hijau (info), false: merah (error)
function setPesan(el, teks, ok) {
  if (!el) return;
  el.textContent = teks;
  el.style.color = ok ? "#8fd19e" : "";
}

function bersihkanPesan() {
  setPesan($("formError"), "", false);
  setPesan($("konsultasiError"), "", false);
}

// Tampilkan error, gulir ke sana, dan aktifkan kolom yang kosong
function tampilkanError(errorEl, kosongList, elemenPertama) {
  setPesan(errorEl, `Lengkapi dulu: ${kosongList.join(", ")}.`, false);
  errorEl.scrollIntoView({ behavior: "smooth", block: "center" });
  if (elemenPertama) elemenPertama.focus({ preventScroll: true });
}

// Kirim ke WhatsApp
function kirimWa(pesan, errorEl) {
  const url = linkWa(pesan);

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(pesan).catch(() => {});
    }
  } catch (err) { /* abaikan */ }

  if (errorEl) {
    setPesan(errorEl, "", true);
    errorEl.append("Membuka WhatsApp... Kalau tidak terbuka, ");
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "klik di sini";
    a.style.textDecoration = "underline";
    errorEl.append(a, ".");
  }

  // HP: buka di tab yang sama. Laptop: buka di tab baru.
  if (isHP) {
    window.location.href = url;
  } else {
    const jendela = window.open(url, "_blank");
    if (!jendela) window.location.href = url;
  }
}

// Saat kembali ke halaman (tombol Back), hapus tulisan "Membuka WhatsApp..."
window.addEventListener("pageshow", bersihkanPesan);

// Tombol WhatsApp melayang dan tombol di hero
const pesanAwal = linkWa("Halo kak, saya mau tanya soal jasa edit video.");
if ($("waFloat")) $("waFloat").href = pesanAwal;
if ($("heroWa")) $("heroWa").href = pesanAwal;

// Tahun di footer
if ($("year")) $("year").textContent = new Date().getFullYear();

// Header berubah saat halaman di-scroll
const header = $("header");
if (header) {
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// Menu mobile
const navToggle = $("navToggle");
const nav = $("nav");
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
const form = $("orderForm");
const formError = $("formError");

function pilihDanScroll(select, value) {
  if (!select) return;
  const option = [...select.options].find((o) => o.value === value || o.text === value);
  if (option) select.value = option.value || option.text;
  const target = $("pesan");
  if (target) target.scrollIntoView({ behavior: "smooth" });
}

document.querySelectorAll("[data-jenis]").forEach((btn) => {
  btn.addEventListener("click", () => pilihDanScroll($("jenis"), btn.dataset.jenis));
});
document.querySelectorAll("[data-level]").forEach((btn) => {
  btn.addEventListener("click", () => pilihDanScroll($("level"), btn.dataset.level));
});

if ($("fillExample") && form) {
  $("fillExample").addEventListener("click", () => {
    $("nama").value = "Budi Santoso";
    $("jenis").value = "Vlog";
    $("level").value = "Menengah (mulai Rp50K)";
    $("durasi").value = "10 menit";
    $("deadline").value = "3 hari lagi";
    $("catatan").value = "Vlog liburan ke Bali, hasil akhir sekitar 3 menit. Musik santai, judul teks di awal, warna hangat.";
    setPesan(formError, "", false);
    $("nama").focus();
  });
}

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = {
      nama: $("nama").value.trim(),
      jenis: $("jenis").value,
      level: $("level").value,
      durasi: $("durasi").value.trim(),
      deadline: $("deadline").value.trim(),
      catatan: $("catatan").value.trim()
    };

    [$("nama"), $("jenis"), $("level")].forEach((el) => el.classList.remove("invalid"));
    const kosong = [];
    let pertama = null;
    if (!data.nama) { kosong.push("nama"); $("nama").classList.add("invalid"); pertama = pertama || $("nama"); }
    if (!data.jenis) { kosong.push("jenis video"); $("jenis").classList.add("invalid"); pertama = pertama || $("jenis"); }
    if (!data.level) { kosong.push("tingkat editing"); $("level").classList.add("invalid"); pertama = pertama || $("level"); }

    if (kosong.length) {
      tampilkanError(formError, kosong, pertama);
      return;
    }

    const pesan = [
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
    ].join("\n");

    kirimWa(pesan, formError);
  });
}

/* ========== Form konsultasi ========== */
const konsultasiForm = $("konsultasiForm");
const konsultasiError = $("konsultasiError");

if (konsultasiForm) {
  // Tombol pertanyaan cepat: isi pertanyaan, lalu arahkan ke kolom yang masih kosong
  document.querySelectorAll("[data-tanya]").forEach((chip) => {
    chip.addEventListener("click", () => {
      $("k-pertanyaan").value = chip.dataset.tanya;
      setPesan(konsultasiError, "", false);
      if (!$("k-nama").value.trim()) {
        $("k-nama").focus();
      } else {
        $("k-pertanyaan").focus();
      }
    });
  });

  konsultasiForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const d = {
      nama: $("k-nama").value.trim(),
      topik: $("k-topik").value,
      jenis: $("k-jenis").value,
      pertanyaan: $("k-pertanyaan").value.trim(),
      referensi: $("k-referensi").value.trim()
    };

    // Hanya nama dan pertanyaan yang wajib
    [$("k-nama"), $("k-pertanyaan")].forEach((el) => el.classList.remove("invalid"));
    const kosong = [];
    let pertama = null;
    if (!d.nama) { kosong.push("nama"); $("k-nama").classList.add("invalid"); pertama = pertama || $("k-nama"); }
    if (!d.pertanyaan) { kosong.push("pertanyaan"); $("k-pertanyaan").classList.add("invalid"); pertama = pertama || $("k-pertanyaan"); }

    if (kosong.length) {
      tampilkanError(konsultasiError, kosong, pertama);
      return;
    }

    const pesan = [
      `Halo ${CONFIG.namaKamu}, saya mau konsultasi dulu sebelum memesan.`,
      "",
      `Nama: ${d.nama}`,
      `Topik: ${d.topik || "Umum"}`,
      `Jenis video: ${d.jenis || "Belum tahu"}`,
      `Pertanyaan: ${d.pertanyaan}`,
      `Referensi: ${d.referensi || "-"}`,
      "",
      "Terima kasih."
    ].join("\n");

    kirimWa(pesan, konsultasiError);
  });
}
