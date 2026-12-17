// Demo PANTARA otomatis: layar jalan sendiri, kamu tinggal bicara.
//   npm run latihan  -> berhenti sebelum tugas benar-benar ditetapkan, data tidak berubah
//   npm run tampil   -> sekali pakai, tugas ditetapkan ke Bima
import { chromium } from "playwright-core";

const SITUS = process.env.DEMO_URL ?? "https://pantara.hadooyy.my.id";
const TUGAS_ANALISIS = process.env.DEMO_TUGAS_ANALISIS ?? "TGS-0176";
const TUGAS_KANDIDAT = process.env.DEMO_TUGAS_KANDIDAT ?? "TGS-0175";

// Atur tempo di sini. Durasi adegan = jumlah kata naskah / KATA_PER_DETIK + JEDA_DETIK.
const KATA_PER_DETIK = 1.7; // makin kecil, makin santai
const JEDA_DETIK = 4; // waktu napas di akhir tiap adegan

const CEPAT = Number(process.env.DEMO_CEPAT ?? 1); // 10 = sepuluh kali lebih cepat, untuk mengetes skrip
const TAMPIL = process.argv.includes("--tampil");

const JUDUL = "Login Google untuk staf klinik";
const DESKRIPSI =
  "Tambahkan login dengan akun Google untuk staf klinik memakai OAuth2. Backend API perlu endpoint callback dan penyimpanan sesi yang aman.";
const KEBUTUHAN_DEMO = ["OAuth2 & autentikasi", "Integrasi API", "Backend API"];

const konteks = await chromium.launchPersistentContext(new URL(".profil", import.meta.url).pathname.replace(/^\/(\w:)/, "$1"), {
  channel: "chrome",
  headless: process.env.DEMO_HEADLESS === "1",
  viewport: process.env.DEMO_HEADLESS === "1" ? { width: 1440, height: 900 } : null,
  args: ["--start-maximized", "--hide-crash-restore-bubble"],
  ignoreDefaultArgs: ["--enable-automation"],
});

let jeda = false;
let lanjut = false;
await konteks.exposeBinding("__demo", (_sumber, tombol) => {
  if (tombol === "jeda") {
    jeda = !jeda;
    console.log(jeda ? "   [JEDA] tekan P untuk lanjut" : "   [JALAN LAGI]");
  } else {
    lanjut = true;
    jeda = false;
  }
});
await konteks.addInitScript(() => {
  addEventListener(
    "keydown",
    (e) => {
      if (e.target instanceof Element && e.target.matches("input, textarea, select")) return;
      const perintah = { ArrowRight: "lanjut", PageDown: "lanjut", p: "jeda", P: "jeda" }[e.key];
      if (!perintah) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      window.__demo(perintah);
    },
    true,
  );
});

const halaman = konteks.pages()[0] ?? (await konteks.newPage());
halaman.setDefaultTimeout(20_000);

/** Tampilkan naskah di terminal, jalankan aksinya, lalu beri waktu bicara sesuai panjang naskah. */
async function adegan(judul, naskah, aksi = async () => {}) {
  const detik = Math.round(naskah.split(/\s+/).length / KATA_PER_DETIK + JEDA_DETIK);
  console.log(`\n=== ${judul} (${detik} detik)\n${naskah}`);
  lanjut = false;
  const mulai = Date.now();
  await aksi();
  let sisa = (detik * 1000) / CEPAT - (Date.now() - mulai);
  while (!lanjut && (jeda || sisa > 0)) {
    const sebelum = Date.now();
    await new Promise((selesai) => setTimeout(selesai, 100));
    if (!jeda) sisa -= Date.now() - sebelum;
  }
}

const tunggu = (ms) => halaman.waitForTimeout(ms / CEPAT);
const isi = halaman.locator("main");

/** Gulir pelan ke elemen dan beri garis sebentar supaya penonton tahu harus lihat ke mana. */
async function sorot(elemen, ms = 1200) {
  await elemen.waitFor();
  await elemen.evaluate((el) => {
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.style.transition = "outline-color .3s";
    el.style.outline = "4px solid #f59e0b";
    el.style.outlineOffset = "4px";
  });
  await tunggu(ms);
  await elemen.evaluate((el) => (el.style.outline = "")).catch(() => {});
}

async function klik(elemen) {
  await sorot(elemen);
  await elemen.click();
}

async function buka(jalur) {
  await halaman.goto(SITUS + jalur, { waitUntil: "domcontentloaded" });
}

async function pastikanMasuk() {
  await buka("/dashboard");
  await halaman.waitForURL(/\/(dashboard|masuk)/);
  await Promise.race([
    isi.getByRole("heading", { name: "Dashboard" }).waitFor(),
    halaman.waitForURL(/\/masuk/),
  ]);
  if (!halaman.url().includes("/masuk")) return;
  console.log("\nLogin dulu sebagai manajer di jendela Chrome yang terbuka. Demo lanjut sendiri setelah masuk.");
  await halaman.waitForURL(/\/dashboard/, { timeout: 0 });
}

/** Coba jalurnya sampai simulasi Ayu, supaya masalah ketahuan sebelum penonton melihat. */
async function periksaKesiapan() {
  await buka(`/tugas/${TUGAS_KANDIDAT}/kandidat`);
  try {
    await isi.getByRole("link", { name: "Cek dampak ke Ayu" }).click();
    await isi.getByText("Ayu menerima tambahan").waitFor();
  } catch {
    throw new Error(`Tugas ${TUGAS_KANDIDAT} belum siap dipakai demo. Kemungkinan sudah ditetapkan, atau tenggatnya terlalu dekat.`);
  }
}

async function demo() {
  await adegan(
    "Pembuka",
    "Terima kasih. Tadi teman saya sudah cerita soal masalah dan konsepnya. Nah, sekarang saya tunjukkan aplikasinya langsung. Ini halaman utama manajer, isinya kondisi tim. Nah, sekarang ada satu tugas baru yang harus saya bagi.",
  );

  await adegan(
    "Tulis tugas",
    "Klien kami sebuah klinik. Mereka minta stafnya bisa login pakai akun Google. Jadi saya tulis saja seperti biasa: judulnya apa, dan yang dibutuhkan apa.",
    async () => {
      await siapkanForm();
      await halaman.getByLabel("Judul tugas").pressSequentially(JUDUL, { delay: 50 / CEPAT });
      await halaman.getByLabel("Deskripsi").pressSequentially(DESKRIPSI, { delay: 40 / CEPAT });
      await halaman.getByLabel("Deskripsi").blur();
    },
  );

  await adegan(
    "Periksa kebutuhan",
    "Berikutnya, AI membaca tugas tadi. Kata AI, tugas ini butuh orang yang paham login Google dan backend, kira-kira enam jam kerja. Kalau AI salah, bisa saya ubah. Dan kerjaan AI cukup sampai di sini. AI tidak memilih orangnya.",
    async () => {
      await buka(`/tugas/${TUGAS_ANALISIS}/kebutuhan`);
      await klik(isi.getByRole("button", { name: "Mulai analisis" }).last());
      const baris = isi.locator(".dna-row").filter({ has: halaman.getByRole("button", { name: "Mandiri" }) });
      await baris.first().waitFor();
      const ringkasan = isi.getByRole("region", { name: "Hasil analisis tugas" });
      if (await ringkasan.isVisible()) await sorot(ringkasan, 4000);
      for (const nama of await baris.getByRole("heading").allTextContents()) {
        const item = baris.filter({ has: halaman.getByRole("heading", { name: nama, exact: true }) });
        if (KEBUTUHAN_DEMO.includes(nama)) await sorot(item, 2000);
        else await klik(item.getByRole("button", { name: "Hapus" }));
      }
      await sorot(isi.getByRole("group", { name: "Ukuran upaya" }), 4000);
    },
  );

  await adegan(
    "Pilih penerima",
    "Nah, sekarang PANTARA mencari siapa yang cocok. Yang dilihat antara lain keahlian, waktu kosong, beban kerja, dan pengalaman. Dari tiga belas orang, yang lolos cuma dua: Bima dan Ayu.",
    async () => {
      await buka(`/tugas/${TUGAS_KANDIDAT}/kandidat`);
      await isi.getByText("Disarankan untuk tugas ini").waitFor();
    },
  );

  await adegan(
    "Ayu atau Bima?",
    "Kalau cuma pakai perasaan, saya mungkin pilih Ayu, karena dia lebih senior. Tapi PANTARA menyarankan Bima. Kenapa? Kita coba dulu kalau tugasnya dikasih ke Ayu.",
    () => sorot(isi.locator(".candidate-card", { hasText: "Ayu Pramesti" }), 6000),
  );

  await adegan(
    "Kalau Ayu",
    "Kerjaan Ayu sekarang sudah 28 jam. Kalau ditambah tugas ini, jadi 34 jam. Padahal waktunya cuma 32 jam. Jadi Ayu kelebihan beban, dan langsung kelihatan merah di sini.",
    async () => {
      await klik(isi.getByRole("link", { name: "Cek dampak ke Ayu" }));
      await isi.getByText("Ayu menerima tambahan").waitFor();
      await tunggu(5000);
      await sorot(isi.getByText(/melebihi kapasitas/).first(), 5000);
    },
  );

  await adegan(
    "Kalau Bima",
    "Sekarang kalau ke Bima. Dari 16 jam jadi 22 jam. Masih sisa 10 jam, jadi aman. Enaknya, semua ini ketahuan sebelum tugasnya dibagikan.",
    async () => {
      await klik(isi.getByRole("button", { name: "#1 Bima" }));
      await isi.getByText("Bima menerima tambahan").waitFor();
    },
  );

  await adegan(
    "Tetapkan",
    "Yang memutuskan tetap saya sebagai manajer. Saya pilih Bima. Tugasnya langsung terkirim ke Bima, dan jam kerja tim ikut berubah.",
    async () => {
      await klik(isi.getByRole("button", { name: "Tetapkan ke Bima" }));
      const dialog = halaman.getByRole("dialog");
      await tunggu(2000);
      if (TAMPIL) {
        await klik(dialog.getByRole("button", { name: "Tetapkan ke Bima" }));
        await isi.getByText("Penugasan ditetapkan").waitFor();
      } else {
        await sorot(dialog.getByRole("button", { name: "Tetapkan ke Bima" }), 3000);
        await dialog.getByRole("button", { name: "Batal" }).click();
        console.log("   [LATIHAN] tidak ditetapkan, data aman");
      }
    },
  );

  await adegan(
    "Kalender",
    "Tugas ini juga masuk ke kalender, dari tanggal mulai sampai tenggatnya. Kalau diklik, kelihatan rinciannya dan siapa yang pegang. Karyawan juga punya kalender seperti ini, isinya tugas mereka sendiri.",
    async () => {
      await buka(`/tugas?view=calendar&q=${TUGAS_KANDIDAT}`);
      const kalender = isi.getByRole("region", { name: "Kalender tenggat tugas" });
      const bilah = kalender.locator(`[data-task-id="${TUGAS_KANDIDAT}"]`).first();
      await sorot(bilah, 5000);
      await bilah.click();
      await sorot(kalender.getByRole("region", { name: "Rincian tugas" }), 4000);
    },
  );

  await adegan(
    "Penutup",
    "Jadi itu PANTARA. Manajer bisa tahu siapa yang paling pas, sebelum tugasnya diberikan. Aplikasinya sudah jalan, dan berikutnya kami mau coba ke satu atau dua tim sungguhan. Sekian demo dari saya, terima kasih.",
  );
}

/** Buka form tugas dan isi pilihan selain judul dan deskripsi. */
async function siapkanForm() {
  await buka("/tugas/baru");
  await halaman.getByLabel("Departemen pemilik").selectOption({ label: "Teknis" });
  await halaman.getByLabel("Pekerjaan (opsional)").selectOption({ label: "Sistem Antrean Klinik Kaliwates" });
  const tanggalMulai = isi.locator("label.field", { hasText: "Tanggal mulai" });
  await tanggalMulai.getByRole("button").first().click();
  await tanggalMulai.getByRole("button", { name: "Hari ini" }).click();
  await halaman.evaluate(() => scrollTo(0, 0));
}

try {
  await pastikanMasuk();
  await periksaKesiapan();
  await buka("/dashboard");
  await isi.getByRole("heading", { name: "Dashboard" }).waitFor();
  console.log(`\nSIAP. Mode: ${TAMPIL ? "TAMPIL, tugas akan benar-benar ditetapkan" : "LATIHAN, data tidak berubah"}`);
  console.log("Klik sekali di halaman, lalu tekan panah kanan untuk mulai. Panah kanan = lanjut sekarang, P = jeda.");
  lanjut = process.env.DEMO_HEADLESS === "1";
  while (!lanjut) await new Promise((selesai) => setTimeout(selesai, 100));
  const mulai = Date.now();
  await demo();
  console.log(`\nSelesai dalam ${Math.round((Date.now() - mulai) / 1000)} detik. Jendela dibiarkan terbuka untuk tanya jawab. Tutup Chrome kalau sudah.`);
  if (process.env.DEMO_HEADLESS !== "1") await konteks.waitForEvent("close", { timeout: 0 });
} catch (galat) {
  if (!konteks.pages().length) process.exit(0);
  console.error(`\nDEMO BERHENTI: ${galat.message}\nChrome tetap terbuka, lanjutkan manual.`);
  process.exitCode = 1;
  if (process.env.DEMO_HEADLESS !== "1") await konteks.waitForEvent("close", { timeout: 0 });
} finally {
  await konteks.close().catch(() => {});
}
