# 04 — TODO: Progres Build
- [x] NR1: Tab Kebutuhan berisi keahlian/level minimum, estimasi awal total dan tugas prasyarat dengan status aktual/tautan. Status konfirmasi dan aksi pemeriksaan hanya pada tugas yang belum ditetapkan tetap tersedia. Tugas lama menampilkan data belum tercatat tanpa mengarang level/estimasi; referensi prasyarat hilang ditandai Perlu diperiksa. Jam aktual, sumber eksternal dan keputusan tambahan jam ditampilkan di Pengerjaan; model/prompt, kompleksitas ringkas dan kartu konteks pekerjaan berulang dihapus. Navigasi pekerjaan dipertahankan sebagai tautan pada subjudul; PageHeading menerima ReactNode tanpa mengubah pemakaian string yang ada. Chrome 375/1440 menguji isi utama, estimasi awal bukan jam aktual, prasyarat terhambat/selesai/hilang, tautan tugas/pekerjaan, legacy dan CTA pemeriksaan. Screenshot diperiksa, detector komponen baru tanpa temuan. 39 berkas tes, typecheck, lint, Knip, build dan diff-check lulus; regresi alur inti Bima 16→19 jam, gaya tab, hover, animasi, draf dan keyboard tetap lulus tanpa pageerror/overflow.
- [x] TS1: Tab detail tugas memakai primitive toggle/selected yang sama dengan Daftar tugas; kelas active yang tidak cocok diganti selected. Pill aktif putih terangkat tanpa garis bawah atau perubahan hover. Pergantian panel memakai opacity/transform 220ms dengan token ease dan menghormati reduced motion. Server dev dimuat ulang karena CSS lama masih tersaji. Chrome 375/1440 mencocokkan background, warna, shadow, radius dan font dengan Daftar tugas pada ketiga tab; hover aktif/nonaktif tidak berubah dan tidak ada underline. Animasi diukur pada frame antara, draf komentar bertahan, aktivasi keyboard manual, reduced motion dan forced colors lulus tanpa pageerror/overflow. Screenshot diperiksa. 39 berkas tes, typecheck, lint, Knip, build dan diff-check lulus; alur inti Bima 16→19 jam lulus. Detector hanya menandai spring/layout motion lama di luar perubahan yang mengikuti design MD.
- [x] SD1: Panel anggota memakai daftar sejajar berisi identitas/peran, tingkat keahlian, validasi dan tautan Lihat profil. Panel tugas memakai judul, tahap pengerjaan aktual, tenggat/jam dan tautan Lihat tugas. Lebar baca dibatasi dan container query mengubah susunan di panel sempit. Tombol Tutup rincian dihapus; penutupan lewat pemicu yang sama dengan animasi tetap halus. Hapus ditampilkan di setiap baris dengan konfirmasi dan perlindungan referensi. Chrome 375/1440/2200 menguji tata letak, status Perlu ditinjau, tautan profil/tugas dan overflow; pengujian animasi membuktikan perubahan tinggi saat buka/tutup, reduced motion dan fokus tetap pada pemicu. Alur Hapus langsung menguji batal, konfirmasi, dan penolakan keahlian yang masih dipakai. Screenshot diperiksa, detector Impeccable tanpa temuan; 39 berkas tes, typecheck, lint, Knip, build dan diff-check lulus. Regresi alur inti Bima 16→19 jam lulus tanpa pageerror/API request.
- [x] SK1: Katalog menjadi Daftar keahlian dengan navigasi konsisten, tanpa ID internal, pencarian/kategori dan contoh lintas bidang. Jumlah anggota/tugas berupa tombol netral tanpa garis bawah, membuka rincian inline dengan level/sumber serta tautan profil/tugas. Ark Collapsible terpasang menangani animasi tinggi terukur saat buka/tutup, putaran panah, fokus kembali dan reduced motion; setiap baris dapat dibuka mandiri. Aksi Kelola membuka pengubahan; Hapus tersedia di baris dan dialog dengan konfirmasi; referensi profil, preferensi dan tugas termasuk riwayat dilindungi. Pemakaian dihitung fungsi murni competencyUsage, tugas aktif mengecualikan draf/selesai dan tidak dihitung dua kali. Tes mencakup referensi manual/DNA, level nol, preferensi dan perlindungan riwayat. Chrome 375/1440 menguji hitungan/detail, pencarian/filter/pemulihan kosong, tambah/ubah/batal/hapus, animasi tinggi di tengah buka/tutup, reduced motion, fokus dan overflow. Screenshot diperiksa; detector Impeccable tanpa temuan. 39 berkas tes, typecheck, lint, Knip, build dan diff-check lulus. Regresi alur inti Bima 16→19 jam lulus tanpa pageerror/API request.
- [x] GT1: Label Proyek menjadi Pekerjaan pada filter graf relasi, petunjuk, nama aksesibel simpul dan konteks kandidat. Chrome 375/1440 menguji label, filter sembunyikan/tampilkan, pemilihan keyboard, rincian dan overflow; konteks kandidat konsisten tanpa pageerror. 39 berkas tes, typecheck, lint, Knip, build dan diff-check lulus. Regresi alur inti Bima 16→19 jam lulus.
- [x] GL1: Paragraf legenda graf diganti komponen bersama dengan contoh cincin warna dan label singkat. Status pekerjaan/tugas dipisahkan dari kapasitas anggota, konsisten pada graf tim dan peta pekerjaan. Chrome 375/1440 menguji delapan label dalam dua kelompok, warna sesuai token, tidak ada overflow, serta pemilihan profil lewat keyboard/daftar tetap bekerja. Screenshot desktop/ponsel diperiksa. Detector Impeccable tanpa temuan. 39 berkas tes, typecheck, lint, Knip, build dan diff-check lulus; regresi alur inti Bima 16→19 jam lulus tanpa pageerror/API request.
- [x] GP1: Fisika pegas kembali aktif saat simpul diseret, tetangga ikut bergerak dan simulasi mereda maksimal tiga detik setelah dilepas. Jeda fisika bertahan saat filter berubah; prefers-reduced-motion dihormati. Foto Rani, Sari dan Bagas dilengkapi dari data anggota demo, termasuk sesi lama tanpa menimpa foto atau perubahan profil tersimpan. Halaman profil menampilkan Avatar bersama dengan sumber member.photo yang juga dipakai graf. Verifikasi: 39 berkas tes, typecheck, lint, Knip, build dan diff-check lulus. Chrome membuktikan tetangga bergerak saat drag, tetap diam saat jeda, pilihan jeda bertahan setelah filter, foto Rani dimuat dari sumber sama pada graf dan profil, serta tampilan 375/1440 tanpa overflow. Screenshot diperiksa. Regresi alur inti Bima 16→19 jam lulus tanpa pageerror/API request.
- [x] GN1: Peta hubungan pekerjaan mengikuti referensi graf: foto profil bercincin status, kotak pekerjaan membulat, titik tugas dan wajik kompetensi teal. vis-network dimuat di klien, layout otomatis, drag simpul/latar, zoom dan fit; detail serta daftar keyboard tetap tersedia. Kompetensi dibatasi pada kebutuhan tugas pekerjaan ini dan kapasitas tetap lintas pekerjaan. NVL tidak dipakai karena lisensinya mensyaratkan produk Neo4j komersial; tidak ada koneksi database baru. Verifikasi: 39 berkas tes, typecheck, lint, Knip, build dan diff-check lulus. Chrome 375/768/1440 memeriksa daftar, rincian, tautan tugas, filter selesai dan overflow; klik foto pada canvas, zoom, pan dan drag lulus. Konteks kandidat dan alur inti penetapan Bima 16→19 jam tetap lulus. Screenshot desktop/ponsel ditinjau; diagnostik dev Next instant navigation yang sudah ada tetap muncul tanpa pageerror pada alur uji.
- [x] TD1: Pastikan kelompok awal halaman Tugas adalah Semua aktif, termasuk tautan lama dengan status=semua tanpa pilihan tab eksplisit. Chrome menguji rute awal, tautan lama, kembali lewat sidebar dan navigasi eksplisit Selesai/Draf. Tes, typecheck, lint, Knip, build dan diff-check lulus.
- [x] DD1: Audit dropdown Manager, HR, Karyawan dan Freelance. Picker native yang mendukung base-select serta combobox bersama membuka ke bawah, membatasi tinggi dan menggulir pilihan. Field dekat dasar viewport diberi ruang lewat scroll sebelum picker dibuka. Uji Chrome Manager/HR/Karyawan/Freelance pada 1440x1000 dan 375x700 memeriksa arah, pilihan nilai dan Escape dalam modal. Combobox HR, keyboard Space serta regresi alur inti lulus. Tes, typecheck, lint, Knip, build dan diff-check lulus. Browser tanpa base-select memakai picker native OS.

- [x] HRD3: Tambah grafik cakupan penilaian enam bulan berdasarkan daftar anggota saat ini dan komposisi karyawan/freelance per divisi. Empat grafik memakai grid 2 × 2, dengan satu kolom di ponsel. Uji Chrome 1440/768/375 memeriksa lebar, tinggi per baris, jarak 16px, perubahan bulan, total divisi, serta tautan. Regresi penugasan Manager, tes, typecheck, lint, Knip, build dan diff-check lulus.

- [x] HRD2: Sajikan cakupan penilaian bulanan sebagai donat dengan persentase lengkap dan legenda yang membuka rincian status. Bandingkan kekurangan data profil dengan batang horizontal, skala yang sama, jumlah per kategori dan tautan anggota. Audit screenshot dan uji Chrome 375/768/1440 memeriksa proporsi, kategori nol, filter bulan dan tautan. Regresi penugasan Manager, tes, typecheck, lint, Knip, build dan diff-check lulus.

- [x] HRD1: Jadikan `/hr` Dashboard HR dan tempatkan pertama di menu HR. Kartu menjelaskan jumlah pengajuan, profil yang perlu dilengkapi, progres penilaian bulanan dan komposisi anggota. Tampilkan tiga pengajuan tertua saat antrean berisi dan urutkan kekurangan profil berdasarkan jumlah anggota. Audit screenshot desktop dan ponsel. Uji Chrome 375/768/1440 mencakup login dan akses peran, kondisi antrean, filter kelengkapan dan tautan penilaian bulanan. Regresi penugasan Manager, tes, typecheck, lint, Knip, build dan diff-check lulus.
- [x] BS2 ✅: Rapikan tugas yang belum dikonfirmasi pada Penugasan massal menjadi panel berjudul, jumlah tugas dan daftar per tugas dengan aksi Periksa kebutuhan; pagination untuk daftar panjang dan layout ponsel. Verifikasi: 38 berkas tes, TypeScript, ESLint, Knip, build dan diff-check lulus. Chromium 1440/768/375: judul/aksi terpisah, jarak baris, nama panjang, pagination dan navigasi kebutuhan lulus tanpa overflow/pageerror; regresi centang semua dan commit 12 tugas terpilih lulus. Screenshot diperiksa.
- [x] BS1 ✅: Centang semua pada Penugasan massal, berlaku lintas halaman untuk tugas yang memiliki usulan penerima; bisa lepas semua dan menampilkan status sebagian. Verifikasi: 38 berkas tes, TypeScript, ESLint, Knip, build produksi dan diff-check lulus. Chromium 375/768/1440: pilih/lepas semua, status sebagian, pilihan lintas dua halaman, pengecualian tugas tanpa kandidat dan commit hanya 12 tugas terpilih lulus tanpa pageerror/overflow. Bukti `%TEMP%/pantara-batch-select-all.cjs` dan screenshot terkait.
- [x] TL1 ✅: Sederhanakan daftar Tugas untuk manager: empat pintasan keputusan, kelompok aktif/tindakan/selesai/semua, status aktual dan satu aksi per tugas, filter sekunder serta konteks kembali. Pertahankan impor, penugasan massal, URL lama dan tampilan tambahan. Verifikasi: 38 berkas tes (7 skenario daftar Tugas), TypeScript, ESLint, Knip, build produksi dan diff-check lulus. Chromium 375/768/1440: empat kartu, filter/status/tenggat, pengajuan → persetujuan → kembali ke konteks → antrean berubah, tautan lama, pencarian/reset, impor, kalender, empty state serta fallback tugas selesai lulus tanpa pageerror/overflow. Filter progres tidak memasukkan tugas belum dibagikan. Regresi penugasan dan kapasitas Bima 16→19 jam lulus. DesignMD lint tanpa error/warning.
- [x] GR1 ✅: Peta hubungan per Pekerjaan dengan status tugas/pekerjaan dan cincin kapasitas profil; konteks rekomendasi dan graf relasi memakai indikator yang sama. Beban lintas pekerjaan pada periode yang dilihat, legenda, rincian/status angka dan akses daftar/keyboard. Verifikasi: 37 berkas tes, TypeScript, ESLint, Knip, build produksi dan diff-check lulus. Chromium 375/768/1440 menguji lingkup/status/warna, pemilihan simpul, tautan detail dan filter selesai; kasus banyak tugas 1440/375 memeriksa profil tetap terlihat saat resize. Konteks kandidat 1440/375 dan regresi alur inti Bima 16→19 jam lulus. Pemeriksaan screenshot memperbaiki bentuk bertumpuk, nama terpotong, node kecil dan pan profil. DesignMD lint tanpa error/warning.
- [x] DL1 ✅: Pengajuan perpanjangan tenggat oleh karyawan yang ditetapkan, tanggal/jam WIB dan alasan, menunggu ACC manager; penolakan beralasan, riwayat/notifikasi serta penjagaan usulan duplikat/basi. Implementasi M0 frontend, tanpa endpoint backend baru. Verifikasi: 36 berkas tes (termasuk 8 skenario perpanjangan), TypeScript, ESLint, Knip, build produksi dan diff-check lulus. Chromium 375/768/1440: ajukan, validasi, tenggat tetap sebelum ACC, tolak beserta alasan, ajukan ulang/riwayat dan setujui tanggal/jam lulus; tanpa pageerror/overflow dan padding terverifikasi. Regresi alur inti serta peran karyawan/freelance lulus. DesignMD lint tanpa error/warning.

> AI wajib memperbarui file ini setiap status task berubah. ID sama dengan 03-ARCHITECTURE.

**Legenda:** ⬜ Todo · 🟦 In Progress · ✅ Done · ⛔ Blocked · ✂️ Dipotong (scope cut)

**Target:** Mockup frontend Kamis, 22 Okt 2026 · MVP: 6 minggu setelah lomba `[asumsi]` · **Update terakhir:** 2026-10-16 (setup T1-T2)

## Task

### Detail tugas untuk manager baru — 2 Desember 2026
- [x] UI9 ✅: Dua audit independen menemukan konteks pengerjaan terkubur, deskripsi/hasil ganda, status bertentangan dan dua jalur selesai. Susun ringkasan singkat siapa/status/tenggat/prioritas/estimasi, Pengerjaan sebagai tampilan awal, Kebutuhan/Riwayat sekunder, satu jalur penyelesaian di hasil. Pertahankan draf komentar saat berpindah bagian, modal/form/API, tinjauan dan edit hasil selesai; style tetap PANTARA. Verifikasi: 35 berkas tes, build, typecheck, lint, Knip dan diff-check lulus. Chromium 375/768/1440 lulus untuk tiga tahap tugas, tab keyboard/URL, draf komentar, edit hasil selesai, checklist dan satu jalur ajukan hasil; alur inti Bima 16→19 jam serta peran karyawan/freelance lulus. DesignMD lint tanpa error/warning dan seluruh 66 token sama dengan theme.css.

### Banner penugasan — 2 Desember 2026
- [x] UI8 ✅: Aturan teks decision-banner mengecualikan page-actions; aksi tidak lagi menjadi kolom yang membesar. Banner keberhasilan memakai tombol sekunder berikon untuk tugas berikutnya dan tautan beban kerja, sejajar di kanan desktop serta membungkus mengikuti pesan pada layar sempit. Chromium 375/768/1440: posisi, batas elemen, target 44px, tautan dan tanpa overflow/pageerror lulus; screenshot `%TEMP%/pantara-assigned-banner-{width}.png`. Test, build, typecheck, lint, Knip dan diff-check lulus. Regresi alur inti Bima 16→19 jam konsisten pada Dashboard/Tim/Kapasitas. Token/gaya PANTARA dan data penugasan tetap dipertahankan.

### Sinkronisasi dewa ke hadooyy — 2 Desember 2026
- [x] MR1 ✅: Resolusi konflik PR #11 menuju hadooyy (aba92c3): lima file disatukan manual. Generalisasi pekerjaan, review/serah terima/pengulangan, modal progres dan fokus tetap ada; integrasi API, fallback lokal, layer CSS dan perbaikan HR ikut digabung. Error API progres tampil di dalam modal. Test 34 file, build, typecheck (next typegen + tsc), lint, Knip dan diff-check lulus. Browser alur umum dan inti pada 375/768/1440 lulus; alokasi Bima 16→19 jam konsisten pada Dashboard/Tim/Kapasitas. Kontrak API workflow/komentar serta penolakan write diuji dengan fetch mock; backend nyata tidak dijalankan. Resolusi siap dipublikasikan melalui commit merge di dewa dan PR #11.

### Generalisasi Pekerjaan — 2 Desember 2026
- [x] GW1 ✅: Seluruh kriteria `GENERAL-WORK-PLAN.md` di frontend mock: Pekerjaan umum (proyek/kegiatan/operasional), tugas mandiri, permintaan empat peran, papan/progres/anggota/kalender, checklist/hasil, persetujuan, rekomendasi ulang tanpa melepas alokasi saat batal, serah terima termasuk persetujuan freelancer, dan siklus rutin tanpa penerima lama. Migrasi contoh tidak menimpa sesi. Tawaran pengganti dibatalkan ketika hasil diajukan/selesai. Test (33 file), build, typecheck, lint, Knip dan diff-check lulus. Browser lintas peran 45 rute/viewport tanpa overflow/pageerror, kontrol kecil terkait >=44px; flow umum dan peran lulus, alur inti Bima 16→19 jam konsisten di Dashboard/Tim/Kapasitas. Integrasi AI/BE tetap terpisah.
- [x] GW2 ✅: Screenshot mentah dan outline hijau ditindaklanjuti: header ikon dan hierarki checklist/hasil, aksi sekunder ke modal standar, pengaturan/progres tanpa accordion lebar; fokus pointer tanpa garis, fokus Tab tetap 2px token. Uji editor checklist/hasil/pengaturan pada 375/768/1440 dan regresi peran lulus; panel tinjauan tetap di dalam inset. Dua audit independen dan detector akhir [] tercatat di `UI-UX-AUDIT-2026-12-02.md`. Token/style PANTARA dipertahankan; tanpa dependency baru atau commit/push.

### Perbaikan dropdown mention — 2 Desember 2026
- [x] BUG-UX7: Dropdown anggota tertutup kartu berikutnya karena stacking context backdrop-filter. Reproduksi browser membuktikan opsi Ayu/Bima/Dimas/Teguh tertutup Deskripsi. Kartu/panel pemilik dropdown dinaikkan hanya selama daftar terbuka. Chromium 375/768/1440: hit-test opsi tidak terhalang, pemilihan mention, keyboard, Esc/fokus dan tanpa overflow lulus; 0 pageerror. Test, build, typecheck, lint, Knip dan diff-check lulus. Regresi alur inti sampai penetapan Bima 16→19 jam konsisten pada Dashboard/Tim/Kapasitas. Skrip bukti: `%TEMP%/pantara-dropdown-regression.cjs` (sebelum gagal, sesudah lulus). Token dan gaya aplikasi dipertahankan.

### Tindak lanjut mapping FE, 1 Desember 2026

Scope disetujui: poin 1-4 `MAPPING-FRONTEND.md`, branch `hadooyy`. Backend tidak disentuh. Status: implementasi tersedia, verifikasi belum lengkap.

- [x] Pemberitahuan fallback lokal setelah request kandidat, simulasi, atau batch gagal. Memakai `decision-banner warn` dan `role="status"`.
- [x] Batch meneruskan `today` store ke ranking; test regresi tanggal seed dan tanggal sesudah tenggat lulus.
- [x] Rapikan tanda baca source frontend, nilai kosong grafik tetap `-`, bukan angka nol.
- [x] Hapus deklarasi global `any` dan pengecualian ESLint pada `src/types/next.d.ts`; `npm run typecheck` memakai `next typegen && tsc --noEmit`.
- [ ] Verifikasi browser alur inti, fallback API gagal/pulih, keyboard, kontras dan viewport 375/768/1440. Tool browser tidak tersedia; runner Playwright/Puppeteer tidak ditemukan pada dependency proyek. Tidak menambah dependency tanpa izin.
- [ ] Pemeriksaan dead code: `npm run knip` gagal dengan `RangeError: Array buffer allocation failed` pada `oxc-parser`, Node 24.19.0. Belum ada hasil analisis.
- Poin 5 (keputusan produk penilaian individu) dan 6 (persistence fitur mock-only) tetap ditahan.
- Bukti CLI sesi ini: 169 test pada 28 file lulus; lint, typecheck, build lulus. Bukti browser historis di bawah bukan hasil verifikasi perubahan ini.

### M0 — Mockup frontend (tenggat 22 Okt 2026)
| ID | Task | Pemilik | Prioritas | Status | Bukti verifikasi / Catatan |
|---|---|---|---|---|---|
| T1 | Scaffold frontend + tooling + token + font | — | Must | ✅ | Next 16.4.2 + Tailwind v4 + Onest/JetBrains Mono; token dari `designmd export`; favicon & ikon dari docs/brand. tsc, lint, vitest (3 lulus), knip, build (42 rute) hijau, 16 Okt |
| T2 | App shell persis template + stepper + kerangka semua rute + Placeholder | — | Must | ✅ | Port shell K-DASP; dibandingkan berdampingan dengan screenshot acuan di 1440/768/375; drawer dialog (Esc, fokus kembali), tanpa scroll horizontal, tanpa error console; 7 test, knip bersih, build 42 rute, 16 Okt |
| T3 | Seed demo + tipe + store | — | Must | ✅ | Seed konsisten dengan prototipe (28/16/20/22/24/0 = 110 dari 160 jam), store + sessionStorage + reset, 16 Okt |
| T4 | Engine: syarat wajib + skor + preset + alasan (Vitest) | — | Must | ✅ | Engine skor + 4 preset + alasan dari faktor; Vitest (Bima 0,6625 sesuai hitung manual), 16 Okt |
| T5 | Engine: what-if + konflik (Vitest) | — | Must | ✅ | What-if (beban sebelum/sesudah, konflik kapasitas/tenggat/dependensi, bagi 2 orang); Vitest, 16 Okt |
| T6 | P10 Dasbor | — | Must | ✅ | Dasbor sesuai prototipe (4 metrik, kapasitas anggota, sorotan tugas berikutnya, catatan), 16 Okt |
| T7 | P11 Daftar tugas | — | Must | ✅ | Daftar tugas: cari, filter status (URL) & prioritas, aksi per status, 16 Okt |
| T8 | P12 Buat tugas | — | Must | ✅ | Buat tugas: validasi per field, simpan draf, Task DNA simulasi kata kunci, 16 Okt |
| T9 | P13 Tinjau Task DNA | — | Must | ✅ | Task DNA: bukti tersorot, zona yakin/perlu dicek, isian ragu wajib ditinjau, edit level/upaya/dependensi, 16 Okt |
| T10 | P14 Rekomendasi kandidat | — | Must | ✅ | Kandidat: sorotan #1, 3 kartu faktor K-C-A-R-F, ganti preset, tidak lolos + alasan, pilih orang lain, 16 Okt |
| T11 | P15 Simulasi what-if + dialog Tetapkan | — | Must | ✅ | Simulasi: skenario Top 3 + bagi 2 orang, sebelum→sesudah, konflik, dialog tetapkan (alasan wajib bila override), 16 Okt |
| T12 | Pembaruan kapasitas + P16 Detail tugas | — | Must | ✅ | Kapasitas diperbarui di semua halaman; detail tugas + log keputusan + tugaskan ulang, 16 Okt |
| T13 | P18 Tim + P19 Profil kerja | — | Must | ✅ | Tim (filter, tambah anggota) + profil Work Twin (verifikasi kompetensi, ubah ketersediaan), 16 Okt |
| T14 | P21 Kapasitas | — | Must | ✅ | Kapasitas: 160/110/68,8% sesuai prototipe, filter, lengkapi data, 16 Okt |
| T15 | P5 Masuk (demo) + P36/P38 | — | Must | ✅ | Masuk demo, daftar/lupa/reset/undangan dengan validasi, 404, 403, 16 Okt. 12 Nov: `/masuk` jadi form email + sandi statis dua kolom (validasi, sandi salah + sisa percobaan, kunci 5x, akun demo krisna/bima, tombol demo tetap) |
| T16 | Landing: token Area Landing, `Section`, navbar, footer | — | Must | ✅ | SoloFrame + PublicNav anchor, token Area Landing, 27 Okt |
| T17 | Landing L1 Hero | — | Must | ✅ | Hero interaktif + browser mockup + tab switcher preview retina (Dashboard, Kandidat, Simulasi, Task DNA), 27 Okt |
| T18 | Landing L2 Masalah | — | Must | ✅ | 3 kartu masalah nyata penugasan agensi (info tersebar, dev langganan burnout, konflik telat), 27 Okt |
| T19 | Landing L3 Cara kerja | — | Must | ✅ | 4 langkah alur inti bergantian dengan screenshot riil (Task DNA, Work Twin, Top 3, Simulasi What-If), 27 Okt |
| T20 | Landing L4 Kamu yang memutuskan | — | Must | ✅ | Band gelap surface-inverse (#122B29) + FluidArt streak + 3 kartu prinsip kendali manajer & non-surveillance, 27 Okt |
| T21 | Landing L5 Untuk siapa | — | Should | ✅ | Sasaran agensi multi-proyek + studi kasus nyata Arunika Digital (20 staf, 5 proyek), 27 Okt |
| T22 | Landing L6 Harga | — | Should | ✅ | Ajukan pilot evaluasi tim tanpa risiko (tanpa angka harga sesuai 00-BRIEF P8), 27 Okt |
| T23 | Landing L7 FAQ | — | Should | ✅ | 4 FAQ esensial (Jira, privasi kode, rumus skor, durasi setup), 27 Okt |
| T24 | Landing L8 CTA penutup + `content/landing.ts` + meta SEO/OG | — | Must | ✅ | CTA penutup + meta SEO/OG lengkap, 27 Okt |
| T25 | Uji responsif, a11y, Standar UI A1-A13 + perbaikan | — | Must | ✅ | Uji 375/768/1440 tanpa scrollbar horizontal, rasio kontras tinggi, bebas emoji/em-dash, a11y keyboard, 27 Okt |
| T26 | Deploy preview + video cadangan + latihan demo | — | Must | ⬜ | Deploy butuh izin user |
| D1 | Paket frontend-only Dokploy + audit kebutuhan backend | — | Must | ✅ | Dockerfile + allowlist context + standalone + `/health`; 90 test, lint, typecheck, knip, build native/Linux lulus; container healthy non-root; alur Chrome TGS-0173 ke Bima (+3 jam), 0 API call/error, 375/768/1440 tanpa overflow. Panduan `09-DEPLOY-DOKPLOY.md`; belum commit/push/deploy VPS |
| T27 | Pengingat "data belum lengkap" satu klik (F17) | — | Could | ✅ | Ingatkan lengkapi data di profil anggota, 16 Okt |
| T28 | Pintasan keyboard alur inti (F20) | AI | Could | ✅ | `1/2/3` pilih kandidat, `Enter` buka simulasi (`candidates.tsx`); diuji browser |

### M1-M5 — MVP (setelah lomba)
| ID | Task | Pemilik | Prioritas | Status | Bukti verifikasi / Catatan |
|---|---|---|---|---|---|
| B1 | Scaffold backend Django + DRF + PostgreSQL + health-check | — | Must | ⬜ | — |
| B2 | Model Work Twin + migrasi | — | Must | ⬜ | — |
| B3 | Auth sesi + peran | — | Must | ⬜ | — |
| B4 | Model & API tugas | — | Must | ⬜ | — |
| B5 | `seed_demo` | — | Must | ⬜ | — |
| B6 | API Work Twin + impor CSV | — | Should | ⬜ | — |
| AI1 | Eval set 40 tugas + pilih penyedia | — | Must | ⬜ | — |
| AI2 | Primitif kompetensi + level | — | Must | ⬜ | — |
| AI3 | Primitif upaya, kompleksitas, dependensi + ambang + fallback | — | Must | ⬜ | — |
| AI4 | Endpoint analisis + versi + koreksi | — | Must | ⬜ | — |
| E1 | Port engine ke Python | — | Must | ⬜ | — |
| E2 | What-if Python + RecommendationRun + Decision log | — | Must | ⬜ | — |
| E3 | Alokasi batch OR-Tools | — | Should | ⬜ | — |
| I1 | FE ke API (mode demo tetap ada) | — | Must | ⬜ | — |
| I2 | Sisi anggota + notifikasi | — | Should | ⬜ | — |
| I3 | Onboarding + impor CSV | — | Should | ⬜ | — |
| I4 | Riwayat keputusan + Laporan dampak | — | Should | ⬜ | — |
| I5 | Pengaturan | — | Should | ⬜ | — |
| I6 | Halaman Should sisanya | — | Should | ⬜ | — |
| R1 | Deploy Docker + Nginx + HTTPS | — | Must | ⬜ | — |
| R2 | Uji kegunaan 3-5 PM | — | Must | ⬜ | — |
| R3 | Pilot 1 tim + ukur H1-H5 | — | Must | ⬜ | — |

### CF — Corporate-First: Manajer & Anggota Tim (docs/CORPORATE-FIRST.md)
| ID | Task | Pemilik | Prioritas | Status | Bukti verifikasi / Catatan |
|---|---|---|---|---|---|
| CF1 | Anggota: tolak penugasan diganti minta tambahan waktu (karyawan); freelancer tetap boleh menolak | AI | Must | 🟡 | FE selesai (mock); endpoint di docs/ENDPOINTS-CORPORATE-FIRST.md §2 |
| CF2 | Tenggat tanggal + jam; tombol tambahan waktu muncul ≤ 2 jam sebelum tenggat | AI | Must | 🟡 | `canRequestExtraTime` + test; endpoint §2-3 |
| CF3 | Manajer: tinjau permintaan tambahan waktu (setuju = jam estimasi bertambah, tenggat tetap) | AI | Must | 🟡 | `decideExtraTime` + test; endpoint §3 |
| CF4 | Manajer: impor tugas CSV termasuk pekerjaan eksternal (ikut beban) | AI | Must | 🟡 | `import-tasks.ts` + test; endpoint §3 |
| CF5 | Manajer: kapasitas cadangan (prioritas tinggi boleh memakai) | AI | Must | 🟡 | `reserveRatio` di `rankCandidates` + test; endpoint §3 |
| CF6 | Manajer: catatan hasil teks per tugas selesai (tanpa skor) | AI | Should | 🟡 | FE selesai; endpoint §3 |
| CF7 | Anggota: riwayat kerja sendiri; field jenis hubungan kerja | AI | Should | 🟡 | FE selesai; endpoint §1-2 |
| CF8 | Batas akses manajer per tim | — | Should | ⬜ | Ditunda ke fase Admin/HR |
| CF9 | Impor tugas: seret/unggah CSV, unduh template, isi manual | AI | Must | 🟡 | FE selesai |
| CF10 | Anggota: ketersediaan hanya baca + pengajuan cuti (rentang, jenis, alasan wajib), disetujui manajer & HR paralel | AI | Must | 🟡 | `lib/engine/leave.ts` + test; persetujuan HR hanya didokumentasikan (endpoint §4) |
| CF11 | Ketersediaan & batas mingguan hanya HR: hapus ubah ketersediaan dari manajer | AI | Must | 🟡 | Kapasitas & profil anggota; endpoint §3-4 |

### UI — Penyelarasan popup dropdown
| ID | Task | Pemilik | Prioritas | Status | Bukti verifikasi / Catatan |
|---|---|---|---|---|---|
| UX6 | Audit lintas peran dan penyelarasan UI/UX/spacing | AI | Must | ✅ | Dua penilaian independen; modal, spacing, kontrol/form/token, rincian profil ponsel, konfirmasi hapus, label aksi dan empty state dirapikan. Test, build, typecheck, lint, Knip dan detector lulus. Browser 45 kombinasi rute/viewport tanpa overflow atau pageerror; regresi penugasan, konteks, konfirmasi hapus dan penarikan pengumuman lulus. Rincian: UI-UX-AUDIT-2026-12-02.md. |
| CTX1 | Context graph per kandidat pada rekomendasi | AI | Must | ✅ | 2 Des 2026: tombol Lihat konteks pada tiap kandidat; graf satu profil dengan tugas/proyek/kompetensi, riwayat keputusan dan tugas selesai. Riwayat relevan/semua dibatasi 6 tugas per halaman; pilihan simpul menampilkan sumber kompetensi, status, jam aktual dan catatan hasil. Ketersediaan memisahkan alokasi/cadangan/sisa/cuti. Graf lama dipakai ulang; skor rekomendasi tetap. Unit isolasi profil, riwayat transfer/penolakan, relevansi dan kondisi kosong lulus; test penuh (31 file), build, typecheck, lint, knip, detector dan diff-check lulus. Chromium: ketiga kandidat satu profil saja, bukti resultNote dari fixture tersimpan, toggle riwayat, simpul, header/tutup terlihat, Esc/fokus kembali dan URL rekomendasi tetap; 375/768/1440 tanpa overflow, 0 API dan error runtime. Regresi inti sampai Bima 16→19 jam konsisten di Dashboard/Tim/Kapasitas lulus. Frontend/data ruang kerja yang tersedia; integrasi AI/BE terpisah. |
| UX5 | Perbesar isi kartu komposisi dan rapikan anggota beban tinggi | AI | Must | ✅ | 1 Des 2026: donut desktop 180→maksimum 260px, label 12→16px, angka kategori 16→24px; angka tengah diperbesar. Container query menyesuaikan area sempit. Perbandingan browser sebelum/sesudah pembesaran pada 375/768/1440/1920 mempertahankan dimensi wadah. Anggota beban tinggi memakai chip inisial/nama lengkap dan satu Lihat semua; catatan data belum diisi netral. Test (30 file), build, typecheck, lint, knip, detector dan diff-check lulus. Browser: tanpa overflow, nama tidak terpotong di 375/768/1440, navigasi chip dengan keyboard dan tautan kapasitas lulus, pemeriksaan akhir 0 error runtime. Regresi inti Bima 16→19 jam konsisten di Dashboard/Tim/Kapasitas lulus. Hanya frontend mock; perhitungan tidak berubah. |
| UX4 | Variasi grafik sesuai tujuan data | AI | Must | ✅ | 1 Des 2026: donut komposisi tugas, gauge setengah lingkaran kapasitas dan daftar progres horizontal proyek ringkas sesuai arahan screenshot terbaru. Nama proyek membuka detail, persentase/jumlah selesai/tenggat terlihat langsung; empat kartu utama tetap. Test, build, typecheck, lint, knip, detector dan diff-check lulus. Chromium 375/768/1440 tanpa overflow: nilai chart/progress dan total segmen, keyboard, tautan tugas, kondisi kosong/nol/belum diisi lulus; 0 API dan error runtime. Regresi penugasan sampai Bima 16→19 jam konsisten di Dashboard/Tim/Kapasitas lulus. Hanya frontend mock; tanpa dependency atau perubahan engine. |
| UX3 | Dashboard infografis untuk Manager awam | AI | Must | ✅ | 1 Des 2026: empat kartu ringkasan berjajar di atas sesuai arahan lanjutan, donut status tugas aktif, diagram progres proyek (selesai/total), beban tim dengan cakupan data. Alasan masalah, antrean tugas dan tabel tim dapat dibuka. Test (30 file), build, typecheck, lint, knip, detector dan diff-check lulus. Chromium 375/768/1440: kartu/donut/progress tanpa overflow, label/nilai benar, jumlah segmen 100%, keyboard disclosure, tautan bagikan tugas, kondisi kosong/nol/belum diisi tanpa NaN/Infinity; pemeriksaan akhir 0 API dan 0 error runtime. Regresi alur inti: review wajib → kandidat → simulasi → batal tanpa perubahan → tetapkan → Bima 16→19 jam di Dashboard/Tim/Kapasitas lulus. Hanya frontend mock; tanpa dependency/model/engine baru. |
| UX2 | Rapikan perjalanan Manager berdasarkan mapping proyek | AI | Must | ✅ | 1 Des 2026: Dashboard sebagai tujuan awal; lima menu utama; Hub di Lainnya; ringkasan proyek; buat proyek lalu tambah tugas; konsolidasi tindakan; filter proyek lintas tampilan. Test (29 file), build, typecheck, lint, knip dan diff-check lulus. Chromium: buat proyek → detail kosong → tugas pertama dengan konteks; daftar/papan/kalender mempertahankan proyek; logo desktop/mobile; empat peran + reload + validasi bookmark lulus. 375/768/1440 tanpa overflow pada dashboard/proyek baru/tugas dan enam tahap alur inti. Penetapan Bima 16→19 jam konsisten di Dashboard/Tim/Kapasitas; 0 panggilan API dan 0 error runtime. Konfirmasi berhasil kini mencakup status berjalan dan tawaran freelance. Backend nyata tidak diuji (frontend mock). |
| UX1 | Terapkan seluruh revisi UX Manager pemula | AI | Must | ✅ | 1 Des 2026: implementasi cdbc281 dilanjutkan mapping UX2 setelah sinkronisasi hadooyy. Orientasi awal, konteks proyek, form bertahap, tinjauan wajib kebutuhan, rincian rekomendasi, simulasi penerima/seluruh tim, batal konfirmasi tanpa perubahan dan penetapan akhir lulus regresi Chromium. Seluruh fitur dan empat peran tetap tersedia; seluruh pemeriksaan kode lulus pada UX2. |
| ROLE1 | Empat peran frontend: Manager, HR, Karyawan, Freelance | AI | Must | ✅ | 1 Des 2026: empat peran sesuai arahan terakhir; HR terpisah, akses Admin digabung ke Manager. Akun manager/hr/karyawan/freelance@pantara.id, sandi pantara2026; alias krisna/manajer/bima tetap jalan. Test, build mock, typecheck, lint, knip dan diff-check lulus; 33 test terarah auth/nav/roles lulus. Chromium: 4 login + reload, profil Bima/Hana, guard lintas peran, pilihan 4 peran dan undangan, perubahan role mock, 375/768/1440 tanpa overflow lulus; detector komponen bersih. Alur inti melalui navigasi aplikasi: buat tugas → DNA 3 jam → Bima #1 → simulasi → tetapkan → kapasitas 16 menjadi 19 jam di Dashboard, Tim, Kapasitas. 0 API call/error runtime; backend tidak diperlukan. |
| DEV1 | Aktifkan akun statis frontend untuk preview lokal | AI | Must | ✅ | 1 Des 2026: sesuai arahan user, NEXT_PUBLIC_DATA_MODE=mock di frontend/.env.local (diabaikan Git); server 3001 direstart, backend lokal dihentikan. Chromium: akun krisna/manajer → /dashboard, hr → /hr, bima → /saya; Enter dan sesi setelah reload lulus untuk seluruh akun, 0 panggilan /api/v1 dan 0 error runtime. Test, build mock, typecheck, lint, knip lulus. Alur penugasan tidak diubah dan belum diuji ulang. |
| UI3 | Sederhanakan form login ke email dan sandi | AI | Must | ✅ | 1 Des 2026: form tinggal email, sandi dengan kontrol lihat/sembunyikan, dan Masuk; hapus checkbox/tautan tambahan beserta CSS tak terpakai. Remember-me=false untuk API dan mock; name, required, autocomplete username/current-password mendukung pengelola sandi. Test, build, typecheck, lint, knip lulus. Chromium 375/768/1440: dua input, tanpa overflow/error runtime, validasi kosong, lihat/sembunyikan, respons login 401, coba ulang dengan Enter, payload rememberMe=false dan redirect dashboard lulus memakai API simulasi. Detector komponen bersih. Backend nyata dan alur penugasan belum diuji ulang. |
| UI2 | Rapikan checkbox persetujuan pendaftaran | AI | Must | ✅ | 1 Des 2026: kelas khusus menggantikan kombinasi field vertikal; checkbox bulat 20px di kiri, jarak 12px, teks 14px desktop/16px mobile membungkus di kanan, target label ≥44px. Chromium 375/768/1440: screenshot, tanpa overflow/error runtime, klik teks & Space, ring fokus dan href kedua tautan lulus. Test, build, typecheck, lint, knip, diff-check lulus. Detector hanya melaporkan animasi lama di luar perubahan (spring sesuai 08-DESIGN). Alur inti API belum diuji ulang; perubahan hanya layout persetujuan. |
| UI1 | Lanjutkan perbaikan popup dropdown sesuai lingkungan PANTARA | AI | Must | 🟩 | Picker terang dengan border/radius/shadow aplikasi, teks mengikuti field, opsi aktif teal, fokus keyboard terlihat, opsi disabled, scroll internal; diuji Chromium dev + production mock 375/768/1440, OS gelap, reduced-motion/transparency, kalender, dan filter 18 opsi. Test 123/123, lint/typecheck/knip/build lulus; build memberi peringatan keamanan Next.js terpasang 16.4.2 (manifest 16.4.6). Browser tanpa base-select tetap memakai fallback native, belum diuji langsung. |

### HR dan penilaian (frontend, akun hardcode `hr@pantara.id`, hanya mode mock)
| ID | Task | Pemilik | Prioritas | Status | Bukti verifikasi / Catatan |
|---|---|---|---|---|---|
| HR1 | Dasbor HR, anggota, tim & divisi, pengaturan jam kerja/cadangan, inbox pengajuan | AI | Should | 🟡 | `/hr`, `/hr/anggota`, `/hr/tim`, `/hr/pengaturan`, `/hr/inbox`; kontrak di ENDPOINTS-CORPORATE-FIRST §4 |
| HR2 | Riwayat & performa per periode, penilaian manajer (`/penilaian`), pengajuan ke HR (`/pengajuan-hr`) | AI | Should | 🟡 | `lib/hr/`, test `performance.test.ts`; skor performa tidak masuk rekomendasi |
| HR3 | Persetujuan cuti sisi HR di `/hr/inbox` | AI | Should | 🟡 | Memakai `decideLeave(..., "hr", ...)`; endpoint §4 |

## Alur Inti Check
| Langkah | Status | Dicek |
|---|---|---|
| 1. Manajer membuat tugas (P12) | ✅ | Uji browser 16 Okt (TGS-0142 → Bima, KPT-032) |
| 2. Meninjau & mengonfirmasi Task DNA (P13) | ✅ | Uji browser 16 Okt (TGS-0142 → Bima, KPT-032) |
| 3. Melihat Top 3 kandidat + alasan (P14) | ✅ | Uji browser 16 Okt (TGS-0142 → Bima, KPT-032) |
| 4. Membandingkan konsekuensi what-if (P15) | ✅ | Uji browser 16 Okt (TGS-0142 → Bima, KPT-032) |
| 5. Menetapkan / override dengan alasan / tolak rekomendasi dengan alasan / draf (P14, P15) | ✅ | Uji browser 16 Okt (TGS-0142 → Bima, KPT-032; tolak rekomendasi tercatat di P22/P23) |
| 6. Kapasitas anggota diperbarui di P10, P18, P21 | ✅ | Uji browser 16 Okt (TGS-0142 → Bima, KPT-032) |

## Halaman
> Dari 01-PRD §5. Selesai di M0 = halaman jalan dengan data seed + semua state (kosong, loading, error) + responsif. Halaman non-Must di M0 = Placeholder rapi.

| # | Halaman | Prioritas | Status | Catatan |
|---|---|---|---|---|
| P1 | Landing | Must | ✅ | 12 Nov: dirombak jadi cerita scroll per adegan (gaya otsuka-air.jp tanpa 3D): Beranda, Tentang, Cara kerja, Prinsip, Tujuan + footer; kartu = tangkapan asli aplikasi |
| P2 | Harga | Should | ✅ | Halaman ringkas; isi paket menunggu rancangan bisnis |
| P3 | Kebijakan privasi | Should | ✅ | Mockup M0 dengan data contoh |
| P4 | Syarat layanan | Could | ✅ | Draf syarat, perlu ditinjau ahli hukum, 16 Okt |
| P5 | Masuk | Must | ✅ | Mockup M0 dengan data contoh |
| P6 | Daftar organisasi | Should | ✅ | Mockup M0 dengan data contoh |
| P7 | Lupa / reset sandi | Should | ✅ | Mockup M0 dengan data contoh |
| P8 | Terima undangan | Should | ✅ | Mockup M0 dengan data contoh |
| P9 | Onboarding ruang kerja | Should | ✅ | Mockup M0 dengan data contoh |
| P10 | Dasbor | Must | ✅ | Mockup M0 dengan data contoh |
| P11 | Daftar tugas | Must | ✅ | Mockup M0 dengan data contoh |
| P12 | Buat tugas | Must | ✅ | Mockup M0 dengan data contoh |
| P13 | Tinjau Task DNA | Must | ✅ | Mockup M0 dengan data contoh |
| P14 | Rekomendasi kandidat | Must | ✅ | Mockup M0 dengan data contoh |
| P15 | Simulasi what-if | Must | ✅ | Mockup M0 dengan data contoh |
| P16 | Detail tugas | Must | ✅ | Mockup M0 dengan data contoh |
| P17 | Alokasi batch | Should | ✅ | Mockup M0 dengan data contoh |
| P18 | Tim | Must | ✅ | Mockup M0 dengan data contoh |
| P19 | Profil kerja anggota | Must | ✅ | Mockup M0 dengan data contoh |
| P40 | Peta keahlian | Should | ✅ | Tab Tim `/tim/keahlian`: matriks + kompetensi rawan, 16 Okt |
| P20 | Proyek | Should | ✅ | Mockup M0 dengan data contoh |
| P21 | Kapasitas | Must | ✅ | Mockup M0 dengan data contoh |
| P22 | Riwayat keputusan | Should | ✅ | Mockup M0 dengan data contoh |
| P23 | Laporan dampak | Should | ✅ | Mockup M0 dengan data contoh |
| P24 | Beranda saya | Should | ✅ | Mockup M0 dengan data contoh |
| P25 | Ketersediaan saya | Should | ✅ | Mockup M0 dengan data contoh |
| P26 | Penugasan masuk | Should | ✅ | Mockup M0 dengan data contoh |
| P27 | Profil kerja saya | Should | ✅ | Mockup M0 dengan data contoh |
| P28 | Pengaturan ruang kerja | Should | ✅ | Mockup M0 dengan data contoh |
| P29 | Aturan rekomendasi | Should | ✅ | Mockup M0 dengan data contoh |
| P30 | Katalog kompetensi | Should | ✅ | Tab di halaman Tim (`/tim/kompetensi`), dipindah dari Pengaturan 16 Okt |
| P31 | Anggota & peran | Should | ✅ | Mockup M0 dengan data contoh |
| P32 | Tagihan | Could | ✅ | Kursi terpakai dari data; paket & harga menunggu rancangan bisnis, 16 Okt |
| P33 | Akun saya | Should | ✅ | Mockup M0 dengan data contoh |
| P34 | Notifikasi | Should | ✅ | Mockup M0 dengan data contoh |
| P35 | Bantuan | Could | ✅ | Mockup M0 dengan data contoh |
| P36 | 404 | Should | ✅ | Mockup M0 dengan data contoh |
| P37 | 500 | Could | ✅ | `app/error.tsx`, 16 Okt |
| P38 | 403 | Should | ✅ | Mockup M0 dengan data contoh |
| P39 | Pemeliharaan | Could | ✅ | Halaman info, 16 Okt |

## Scope Cut
| Fitur/task | Alasan dipotong | Tanggal |
|---|---|---|
| Landing L5 Untuk siapa, L6 Pilot, L7 FAQ | Arahan user: landing pendek, fokus kartu dashboard dan cerita apa/cara/tujuan PANTARA | 2026-11-12 |

## Log
| Tanggal | Ringkasan |
|---|---|
| 20 Nov 2026 | Penyelarasan popup dropdown bersama (`globals.css`), tanpa dependency atau perubahan alur: border/radius/shadow memakai token aplikasi; opsi aktif teal; teks field/opsi konsisten, 16px & target ≥44px di bawah 1200px; daftar panjang punya scroll internal. Regresi browser dev dan production mock pada 375/768/1440, keyboard ArrowDown/Enter/Escape, disabled, OS gelap, reduced-motion/transparency dan kalender lulus. Kontras teks aktif 4,86:1, normal 18,42:1; screenshot diuji warna piksel dan DOM karena layanan vision mengembalikan content-blocked. Alur inti production memakai tanggal seed 29 Sep 2026: TGS-0175 dibuat → DNA dikoreksi → Bima #1 → simulasi → Tetapkan → 16 menjadi 19/32 jam di Dashboard, Tim, Kapasitas. `npm run test` 123/123 (16 file), `npm run lint`, `npx tsc --noEmit`, `npx knip`, build API dan mock lulus setelah retry peringatan keamanan. Catatan: Next.js terpasang 16.4.2 tidak sesuai manifest 16.4.6; dependency tidak diubah. Safari/Firefox native belum diuji langsung. |
| 2026-10-16 | TODO dibuat (setup-project-00) |
| 2026-10-16 | Setup frontend: T1, T2 selesai; T15 sebagian |
| 2026-10-16 | Shell diganti port persis K-DASP atas permintaan user; shadcn, sidebar-21st, framer-motion dilepas |
| 2026-10-16 | Revisi: bingkai penuh layar tanpa sudut membulat, sidebar sticky |
| 2026-10-16 | Semua halaman aplikasi diisi (data contoh + engine nyata); alur inti lulus uji browser; 20 test |
| 2026-10-16 | Audit UI/UX: pemilih level jadi kontrol segmen kompak, tombol sekunder terlihat di kartu, langkah alur & baris Task DNA rapi di mobile, banner, rasio wordmark |
| 2026-10-16 | Peran akses jadi kontrol segmen; semua select pakai chevron & fokus token; toggle mobile satu baris bisa digeser |
| 2026-10-16 | Daftar "Pilih orang lain": badge Override sebaris; alasan tersaring pakai nama level (LEVEL_LABEL pindah ke engine) |
| 2026-10-16 | Chip & label "Data contoh" dihapus dari layar atas permintaan user (docs disesuaikan) |
| 2026-10-16 | Audit menyeluruh: 36 rute x 2 lebar bersih; perbaiki overflow tooltip /laporan di mobile dan kutipan bukti Task DNA (utamakan deskripsi); alur inti lulus (110 -> 113 jam) |
| 2026-10-16 | Tolak rekomendasi + alasan (Riwayat & Laporan), judul jumlah kandidat dinamis, tombol Sudah benar di estimasi; halaman /syarat, /pengaturan/tagihan, /pemeliharaan, galat server (error.tsx) |
| 2026-10-16 | Katalog kompetensi pindah ke tab Tim (/tim/kompetensi); Pengaturan tinggal Umum, Aturan rekomendasi, Anggota & peran, Tagihan |
| 2026-10-16 | Dasbor: kartu ke-4 "Menunggu jawaban anggota" (jumlah menunggu + ditolak anggota, tautan ke filter terkait) |
| 2026-10-16 | Dasbor: ringkasan total tim di kartu Kapasitas tim; baris sorot di tabel mobile jadi satu blok; "Lihat semua" tidak terpotong |
| 2026-10-16 | Teks kapasitas/beban: "tim" diganti "anggota"/"semua anggota" (Dasbor, Kapasitas, Simulasi, detail tugas, panduan) |
| 2026-10-16 | P40 Peta keahlian di tab Tim (matriks anggota × kompetensi, kompetensi rawan, Vitest atRiskCompetencies); perbaikan overflow teks sr-only di wadah geser |
| 2026-10-16 | Peta keahlian: ikon kompetensi rawan dipindah ke depan nama supaya tidak turun ke baris baru |
| 2026-10-16 | Heatmap beban harian di P21 dicoba lalu dihapus total atas permintaan user (komponen, engine, test, CSS, docs) |
| 2026-10-17 | Sidebar ciut: logo diberi lebar 44px seperti kotak menu supaya sejajar tengah dengan ikon (sebelumnya geser 8px ke kiri) |
| 2026-10-17 | Sidebar ciut: garis pemisah antar grup + nama grup di tooltip/aria-label ikon |
| 2026-10-17 | Top bar menempel di atas saat scroll (sticky), seperti sidebar |
| 2026-10-17 | Proyek: kartu jadi Glass Folder (port 21st.dev ke token), isi folder = tugas terbuka, menu ⋯ ke detail & buat tugas |
| 2026-10-17 | Aksen kaca terarah (top bar, dialog, drawer) + motif cair di kartu sorotan + gerak fluid CSS (masuk bertahap, hover pegas, batang tumbuh, dialog pegas) |
| 2026-10-17 | GlassSurface (React Bits) dicoba di kapsul topbar lalu dihapus total atas permintaan user; efek pembiasan hampir tak terlihat di latar polos |
| 2026-10-17 | Sidebar: sub-menu bercabang Tim (pola BranchedMenu, lucide + token); tab di halaman Tim dihapus |
| 2026-10-17 | Sidebar: sub-menu bercabang Pengaturan; tab di halaman Pengaturan dihapus |
| 2026-10-17 | Sidebar ciut: sub-halaman tampil sebagai rel mini dengan bulatan ikon (aktif bercincin teal) |
| 2026-10-17 | Ikon sub-menu disesuaikan isi: Anggota IdCard, Peta keahlian Network, Kompetensi Library (bukan label harga), Umum Building2 |
| 2026-10-17 | Checkbox di seluruh aplikasi jadi bulat (tercentang teal + centang putih) |
| 2026-10-17 | P41 Graf relasi di Tim (node-link gaya Obsidian, fisika sendiri, 11 test engine); galat hidrasi karena cos/sin diperbaiki dengan pembulatan |
| 2026-10-17 | Dasbor: tabel Kapasitas anggota: jumlah baris dihitung dari sisa tinggi kartu (`useFitRows`, `fitRows` di `lib/paginate.ts`, 8 test), ukuran baris tetap; pager hanya muncul bila data lebih dari satu halaman |
| 2026-10-17 | Seed: +4 anggota (Fajar, Gita, Hana, Irfan; keahlian di luar tugas demo) dengan 5 tugas berjalan/selesai (68 jam) agar tabel Dasbor terisi dan bar kapasitas nyata; Top 3 dan skenario alur inti tidak berubah, total Dasbor jadi 178 / 288 jam (61,8%); test seed dipersempit ke 6 anggota prototipe |
| 2026-10-17 | Kaca di seluruh aplikasi: latar bergradasi, card/kontrol/toggle/dropdown (base-select, Chromium) kaca, topbar full-bleed, sidebar menyatu, card mesh (kandidat, ringkasan Dasbor), bar kapasitas kuning (`status-warn-fill`), fokus teal, DatePicker kalender kaca (`lib/calendar.ts` + 5 test) menggantikan input tanggal bawaan |
| 2026-10-17 | Audit deadcode: knip bersih (file, export, dependensi); CSS yatim dihapus (`.wide`, `.nav-count`, `.placeholder-dot`, `.placeholder-panel` + aturan media, 6 baris, -636 B); `.crit-text` dipertahankan karena dipakai dinamis (`${tone}-text`); field `Task.createdAt` ditulis tapi tak dibaca (field model data, dipertahankan); 31 rute 200, tanpa galat konsol |
| 2026-10-17 | Mobile: tabel jadi kartu padat per baris (judul, lencana dan data singkat mengalir sebaris; sel lebar seperti bar kapasitas, orang, dan kontrol bersusun), preset bobot 5 kolom K C A R F, Kapasitas menyembunyikan jam yang sudah terbaca di bar, kartu ringkasan 2 kolom, filter graf 2x2; semua diukur di 375px tanpa overflow |
| 2026-10-17 | Proyek di mobile: folder kaca 2 kolom (skala mengikuti lebar kolom via ResizeObserver), nama dan keterangan di bawah folder, tap folder membuka detail proyek; desktop tidak berubah (320 px) |
| 2026-10-17 | Navigasi halaman turunan: breadcrumb bertaut dengan induk (Ruang kerja / Tugas / Buat tugas; nama anggota dan proyek terbaca) dan tombol "Kembali ke <induk>" di atas halaman turunan; tab sub-menu (Tim, Pengaturan) tanpa tombol kembali; `trailOf` murni di `lib/nav.ts` + 5 test |
| 2026-10-17 | Logo baru "Cincin Tepat" (pengganti "Tepat"): kit lengkap di docs/brand (simbol, lockup, versi kecil, ubin kaca, ekspor satu warna, ikon web, papan presentasi, panduan); terpasang di sidebar, favicon, apple-icon, ikon PWA; kit lama diarsipkan di docs/brand/v1-tepat |
| 2026-10-17 | Semua tabel data dipaginasi 10 baris per halaman (komponen `Paged` di `ui/pager.tsx`; pager hanya muncul bila lebih dari 10 baris; halaman kembali ke awal saat jumlah data berubah); Dasbor tetap sebanyak baris yang muat; panah dropdown jadi ikon chevron Lucide, rata tengah dengan teks |
| 2026-10-17 | Perbaikan: halaman tidak lagi bergeser saat modal/drawer terbuka (scrollbar-gutter: stable di html; sebelumnya scrollbar hilang saat scroll dikunci dan lebar konten berubah 15 px) |
| 2026-10-17 | Scrollbar menyatu dengan latar: jalur transparan, thumb abu-abu tembus; gradasi latar aplikasi dipindah ke akar halaman (`html:has(.app-frame)`) supaya lajur scrollbar ikut bergradasi, bukan strip krem solid |
| 2026-10-17 | Scrollbar saat modal/drawer terbuka: lajur scrollbar ikut digelapkan (scrim sama dengan backdrop, lewat `html:has(dialog[open])`) agar tidak kontras terang; gradasi latar jadi variabel `--app-wash` |
| 2026-10-17 | Koreksi: kunci scroll modal/drawer lewat `lib/scroll-lock.ts` (padding setebal scrollbar yang hilang), menggantikan `scrollbar-gutter: stable` dan scrim lajur scrollbar yang tidak efektif; backdrop menutup seluruh lebar layar tanpa strip terang, konten tidak bergeser |
| 2026-10-17 | Optimasi Graf relasi: penataan awal dihitung sebelum frame pertama (pemanasan sampai alpha 0,18, ±10 ms) dan animasi sisa menggeser elemen SVG lewat atribut tanpa render ulang React (sebelumnya ±230 render ulang penuh ±100 elemen per pembukaan); state React disinkronkan sekali saat gerak selesai |
| 2026-10-18 | Mesin skor diperkuat (Q23): `lib/engine/capacity.ts` baru (hari kerja, jam sampai tenggat dengan cuti, komitmen, skor beban cembung, faktor molor, risiko jadwal ulang, proyeksi mingguan) + 14 test; `score.ts` (cuti, keyakinan sumber, K berbobot p, bobot kompleksitas, A sampai tenggat, F tanpa hitung ganda, batas atas estimasi, pita praktis setara) + 10 test; metrik North Star dan akurasi estimasi + 5 test; UI: rentang estimasi dan lencana setara di Kandidat, jam aktual saat selesai, North Star/akurasi/faktor molor di Laporan, jadwal ulang di Dasbor & Notifikasi, Proyeksi 4 minggu di Kapasitas; perbaikan breadcrumb detail tugas |
| 2026-10-18 | Simulasi pemakaian nyata (Q24): seed baru Arunika Digital (20 karyawan, 5 proyek, kasus profil belum lengkap, karyawan baru, magang, cuti, penolakan, pemindahan); rute `/dashboard`, `/tugas/[id]/kebutuhan`, `/tugas/massal`; istilah UI Karyawan/Dashboard/Analisis kebutuhan/Profil kerja/Penugasan massal; `clashingDeadline` menggantikan catatan khusus satu nama + test; test seed dan batch ditulis ulang; perbaikan parameter `?karyawan=` di simulasi |
| 2026-11-12 | Landing dirombak total meniru struktur otsuka-air.jp tanpa WebGL (arahan user): ruang gelap berlampu SVG, judul mengapit kartu kandidat dalam kurung, lingkaran terang + teks baris demi baris, wordmark + kartu melayang diagonal, 5 langkah alur inti berganti di tempat (sticky), band gelap Prinsip, Tujuan, footer teal + wordmark selebar layar; header & rel progres mengikuti nada adegan; pil bab bawah tengah. Tanpa dependency baru (CSS sticky + `useScene`, `lib/landing/scroll.ts` + 8 test). Kartu = 19 tangkapan asli alur TGS-0142 (`public/marketing/cards`, `AppShot`); 5 preview lama dihapus. `/masuk` jadi form email + sandi statis (pindah keluar grup `(auth)`). 8 komponen landing lama dihapus. tsc, lint, 98 test, knip, build hijau; alur inti lulus (63,8% -> 64,9%); 1440 & 390 tanpa scroll horizontal |
| 2026-11-13 | Revisi landing (permintaan user): judul landing & halaman masuk pakai Instrument Serif (`next/font`, variabel `--font-instrument`; isi tetap Onest); scroll halus Lenis (dependency baru `lenis`, disetujui user, hanya dimuat di landing, mati saat reduced-motion); transisi hero ke narasi diperlambat & dihaluskan (jalur 340vh, kurva smoothstep, blur masuk, teks baris demi baris), pergantian adegan lain 0,8-1,3 dtk; kartu hero mengikuti cursor perlahan (geser 12px + miring 3 derajat, kurung & lampu bergerak berlawanan; hanya pointer presisi). tsc, lint, 98 test, knip, build hijau |
| 2026-11-13 | Revisi landing 2 (permintaan user): Prinsip dipecah 4 langkah (kartu sorotan masuk sekali saat mulai terlihat, lalu 3 prinsip muncul satu per satu dan tetap tampil, jalur 400vh); Tujuan dibuat ulang meniru bagian ON otsuka-air.jp: tagline serif tengah atas, label besar "Tujuan" + 4 tujuan di kiri (aktif berwarna teal, berganti seiring scroll), kolase 5 kartu aplikasi menurun diagonal dengan parallax tipis & kartu terkait disorot (`landing-goals.tsx`, footer dipisah ke `landing-closing.tsx`). tsc, lint, 98 test, knip, build hijau; 1440 & 390 tanpa scroll horizontal |
| 2026-11-13 | Font judul landing & `/masuk` diganti dari Instrument Serif ke Familjen Grotesk 700 (pilihan user, Google Fonts via `next/font`, variabel `--font-familjen`); aksen tanpa miring, hanya warna teal; ukuran & tracking judul disesuaikan, kurung hero jadi outline, kolom Prinsip disejajarkan, judul Prinsip & kutipan login dipatah manual. Isi tetap Onest, aplikasi tidak berubah. Coolvetica/Attena/Franklin Gothic/Baskerville Old Face/Haettenschweiler ditolak karena butuh lisensi webfont berbayar |
| 2026-11-13 | Web dibuat seolah berjalan penuh (permintaan user): semua teks & fungsi demo/mockup/data contoh dihapus (tombol Demo, petunjuk akun, banner karyawan demo, Reset data contoh, badge simulasi, CTA landing jadi "Buat ruang kerja"), nama Arunika Digital dihapus dari UI. Masuk tetap statis tapi kini sesi sungguhan di browser (`src/lib/session.ts` + test): akun `krisna@pantara.id` (manajer) dan `bima@pantara.id` (karyawan), sandi tetap; "Ingat saya" = localStorage, selain itu sessionStorage; shell aplikasi menolak tanpa sesi (ke /masuk), karyawan hanya menu Saya + akun (lainnya ke /403), manajer tidak ke /saya (`canAccess` + test); profil, notifikasi, dan data /saya ikut akun; membuka /masuk = keluar. Email seed jadi @pantara.id. Animasi: kartu panel masuk jatuh berputar lalu melayang + ikut cursor (`login-cards.tsx`, hook `use-pointer-drift.ts` dipakai bersama hero); transisi halaman View Transitions bawaan React/Next (`transitionTypes` to-login/auth-in/leave-login, tanpa dependency); loader pembuka logo Pantara sekali per sesi tab (`boot-loader.tsx`, CSS murni, mati saat reduced-motion). Alur inti lulus 63,8% ke 64,9% |
| 2026-11-20 | Corporate-First sisi Manajer & Anggota (CF1-CF7, frontend saja): karyawan tidak lagi menolak penugasan, diganti "Minta tambahan waktu" (muncul ≤ 2 jam sebelum tenggat; tenggat kini tanggal + jam WIB, default 17:00); freelancer (field `employment`) tetap bisa menolak; manajer menyetujui/menolak tambahan waktu di detail tugas + notifikasi; impor tugas CSV dari /tugas (modal, termasuk pekerjaan eksternal yang langsung masuk beban); kapasitas cadangan di /kapasitas (dipakai `rankCandidates`, prioritas tinggi bebas); catatan hasil teks di tugas selesai (tanpa skor, tidak masuk rekomendasi); riwayat kerja di /saya. Mode api: aksi nonaktif "Menunggu backend"; kebutuhan endpoint di docs/ENDPOINTS-CORPORATE-FIRST.md. tsc, lint, 119 test, knip, build hijau |
| 2026-11-20 | Revisi Manajer & Anggota (CF9-CF11): modal Impor tugas jadi tab Unggah berkas (zona seret/klik .csv) dan Isi manual, plus kotak Unduh template; kartu Kapasitas cadangan tidak lagi menempel kartu bawah (`card spaced`); /saya/ketersediaan jadi hanya baca + form Pengajuan cuti dan riwayatnya; manajer menyetujui cuti di /kapasitas, cuti berlaku setelah manajer dan HR setuju (paralel); tombol Ubah ketersediaan manajer dan isian batas mingguan di Ubah profil dihapus (diatur HR); `api.self.updateAvailability` dan `api.members.saveAvailability` dihapus (tanpa pemanggil). Perbaikan DatePicker: kalender dibuka di bulan `min` bila hari ini di luar batas. tsc, lint, 123 test, knip, build hijau |
| 2026-11-20 | Pengajuan cuti dipisah jadi halaman sendiri `/saya/cuti` (P42, menu sidebar anggota "Pengajuan cuti", disetujui user): form + riwayat pengajuan; /saya/ketersediaan kini hanya tampilan baca + tautan Ajukan cuti dan jumlah pengajuan menunggu. PRD Peta Halaman diperbarui (P25, P42) |
| 2026-11-20 | Perbaikan UI: tombol "Ketersediaan & cuti" di box Kapasitas saya dihapus. Daftar pilihan (select) memakai gaya kaca resmi `select.select` di `/saya/cuti` (sebelumnya jatuh ke daftar bawaan browser: latar coklat, teks putih, radius 16px). Ditambah `:root { color-scheme: light }` agar daftar bawaan select/tanggal/scrollbar tidak ikut tema gelap OS saat aplikasi hanya punya tema terang |
| 2026-11-21 | Bersih-bersih: hapus dead code (`ui/demo.tsx`, `ui/skeleton.tsx`, Avatar penyedia git, dependency `csstype` dan `tailwind-merge`); jam mode mock dikunci ke `NOW` seed (sebelumnya jam perangkat membuat tugas contoh kedaluwarsa dan kandidat kosong); picker bulan di `/penilaian` dan filter HR memakai gaya kaca; jam tenggat jadi select kaca (bukan input waktu bawaan); T28 pintasan keyboard kandidat; persetujuan cuti HR di inbox; ENDPOINTS-CORPORATE-FIRST ditulis ulang sesuai kode. Backend tidak disentuh. |

## Workspace frontend 29 November 2026

- [x] Daftar, Board empat tahap, dan Kalender berbagi data tugas serta filter URL.
- [x] PIC tunggal baru, tawaran freelancer sebelum alokasi aktif, data lama tetap terbaca.
- [x] Detail progres, hambatan, komentar, mention dan aktivitas tugas pada mode mock.
- [x] Antrean HR mencakup cuti dan pengajuan umum, dengan status menunggu manajer.
- [x] Kapasitas cadangan HR/anggota tersambung ke rekomendasi dan simulasi frontend.
- [x] Kerja saya, antrean keputusan manajer, dan rekap HR per tim/divisi.
- [x] Uji browser progres terhambat, komentar setelah refresh, mention lintas akun demo, kembali ke Board, penolakan tawaran, serta tampilan rekap ponsel.
- [ ] Keputusan produk lanjutan mengenai pemicu tambahan jam berdasarkan akhir jadwal kerja.

### Revisi audit workspace — 29 November 2026
- [x] Penyelesaian dari detail dan Kerja saya memakai transisi yang sama, mencatat jam aktual, tanggal selesai dan aktivitas.
- [x] Detail tugas anggota dibatasi untuk PIC dan penerima mention. Aksi freelancer memerlukan kepemilikan tugas.
- [x] Pengajuan tambahan jam karyawan mengikuti asumsi Senin–Jumat 15.00–17.00 WIB, tidak aktif saat cuti. Freelancer memakai pengajuan perubahan.
- [x] Kategori beranda bisa diperluas di tempat, dengan daftar yang mengikuti jumlah kategori.
- [x] Filter status penilaian berlaku pada rekap tim dan divisi.
- [x] Ringkasan kapasitas menampilkan jumlah kelebihan alokasi secara eksplisit.
- [x] Kontrol progres, mention dan filter tugas memakai Choice yang juga dipakai HR.
- [ ] Jadwal kerja per organisasi/anggota perlu tersedia sebelum asumsi pukul 17.00 WIB dapat digantikan jadwal aktual.
- [ ] Pengujian pengguna baru dan pengujian lintas peran menyeluruh masih perlu dilakukan.
- [x] Jalur penyelesaian manajer juga memakai transisi yang sama dan mempertahankan nilai kualitas opsional.
- Verifikasi revisi: 136 tes pada 19 file lulus, typecheck/lint/knip/build produksi lulus. Uji browser kontrol progres mencatat status selesai, jam aktual 10, tanggal selesai, dan sisa jam 0 ke penyimpanan demo.

### Tindak lanjut audit revisi — 29 November 2026
- [x] Manajer tidak bisa memulai tawaran freelancer dari detail tugas. Pemeriksaan berlaku pada tombol dan handler, termasuk data lama berdasarkan jenis anggota.
- [x] Jam aktual harus berupa angka terhingga lebih dari nol pada seluruh formulir penyelesaian dan transisi workflow. Desimal positif didukung.
- [x] Petunjuk tambahan jam mengikuti jendela hari kerja 15.00–17.00 WIB dan ditampilkan untuk karyawan.
- Verifikasi: 138 tes lulus, typecheck, lint, knip dan build produksi lulus. Browser menampilkan tawaran menunggu jawaban freelancer tanpa tombol mulai dari manajer.

### Collaboration Hub
- [x] Beranda bersama, pintasan peran, dan tujuan login untuk bookmark yang diizinkan.
- [x] Pengumuman organisasi dan feed aktivitas yang mengikuti akses detail tugas.
- [x] Uji browser mode demo untuk pengumuman HR, pembacaan anggota, penerimaan tawaran contoh oleh freelancer, perubahan progres, dan pembacaan hasil oleh manajer. Halaman muat pada lebar 390 piksel.
- Penyimpanan pengumuman demo berlaku pada sesi tab yang sama. Sinkronisasi antarperangkat memerlukan backend.

### Papan departemen di Collaboration Hub
- [x] Peserta dapat memilih departemen, membuka kartu, serta melihat aktivitas yang sesuai. HR dan admin dapat mengelola peserta.
- [x] Hub dan halaman Tugas memakai papan yang sama, dengan pilihan urutan prioritas atau tenggat.
- [x] Perubahan progres mengikuti hak pengguna. Tugas terhambat memerlukan alasan dan penyelesaian memerlukan jam aktual positif.
- Verifikasi browser demo meliputi akses baca HR, pengelolaan peserta, perpindahan kartu lewat panel, validasi jam dan tata letak pada layar 390 piksel.

### Penyempurnaan area konten dan peserta Hub
- [x] Scrollbar visual disembunyikan secara global dengan fungsi gulir tetap tersedia.
- [x] Tombol perluas area konten di topbar menyembunyikan sidebar dan menyediakan tombol untuk menampilkannya kembali.
- [x] Avatar peserta, daftar peserta per baris, keterangan akses otomatis, dan pencarian nama/email.
- Verifikasi: 141 tes lulus, typecheck, lint, knip dan build lulus. Browser memastikan sidebar tersembunyi, scrollbar none, avatar grid dan baris peserta flex. Tampilan 390 piksel tidak meluap horizontal.

### Kartu prioritas dan keputusan
- [x] Kategori memakai kartu, badge jumlah, tautan tugas satu baris kartu, dan tombol perluas daftar.
- [x] Susunan responsif dua kolom pada desktop dan satu kolom pada ponsel, berlaku juga pada Prioritas hari ini.
- Verifikasi: 141 tes, typecheck, lint, knip dan build lulus. Server dev dimuat ulang karena CSS lama tersaji. Verifikasi visual akhir browser masih terkendala respons CDP lokal.

### Sinkronisasi development — 1 Desember 2026
- [x] Gabungkan origin/hadooyy d219cd9 ke byluckyra/design-resources, termasuk penyederhanaan Manager dari dewa.
- [x] Terapkan empat peran tampilan dan pertahankan Hub sebagai beranda bersama, Kanban, pemilik departemen, sidebar layar penuh dan kartu keputusan.
- [x] Pertahankan alias akun demo lama dan normalisasi undangan serta penulis pengumuman dari identitas Manager lama.
- [x] Jenis Freelance pada sesi API mengikuti employmentType anggota dari bootstrap.
- [x] Perbarui backend ke origin/main 538a2f8 dan selaraskan izin administrasi Manager dengan pengujian RBAC.
- Verifikasi frontend: 151 tes, typecheck, lint, knip dan build produksi lulus.
- Verifikasi backend: go test ./... lulus dengan Go 1.24.0 yang disiapkan di cache lokal.
- Browser demo: login alias lama ke Hub, buat tugas sampai penetapan ke Bima, kepemilikan departemen Teknis, perpindahan ke Terhambat, kartu baca HR, larangan pengaturan karyawan, penerimaan tawaran freelancer pada fixture sesi pengujian, serta layar 390 piksel tanpa overflow horizontal.
- Server lokal memakai NEXT_PUBLIC_DATA_MODE=mock dan Turbopack port 3012. Cache dev lama dipindahkan setelah panic internal Turbopack.

### Tindak lanjut Riwayat & Performa HR
- [x] Filter bulan, anggota, tim, divisi, jenis hubungan kerja, dan status penilaian. Detail individu menampilkan cakupan bukti ketepatan waktu dan kualitas.
- [x] Tinjauan kontrak freelancer dan karyawan kontrak di mode demo, dengan tanggal akhir opsional serta draf keputusan dan alasan per anggota dan bulan.
- [x] Rencana pengembangan individu serta tim atau divisi, dengan aksi, tanggal tinjauan, dan target cakupan kompetensi pada kelompok.
- [x] Draf dan data kontrak disimpan dalam sesi tab demo. Mode API memakai tampilan analisis dari data yang tersedia.
- Verifikasi frontend meliputi 155 tes, typecheck, lint, knip, build produksi dan uji browser alur HR.

### Visualisasi Riwayat & Performa HR — 1 Desember 2026
- [x] Dua tampilan utama, Individu dan Divisi. Tautan tim lama membuka detail tim di dalam divisi dan tetap menggunakan kunci draf yang sudah disimpan.
- [x] Donat cakupan, tren skor enam bulan, dan batang perbandingan divisi membuka status anggota, nilai penyusun rata-rata, serta bukti tugas sesuai periode dan filter. Setiap tugas dihitung sekali dalam cakupan yang dipilih.
- [x] Detail divisi memuat anggota, bukti tenggat dan kualitas, matriks kompetensi serta target pengembangan. Tren historis mengelompokkan anggota menurut penempatan saat ini.
- [x] Sesi demo baru berisi empat divisi dan riwayat Juli–September 2026. Sesi lama dapat melengkapi data contoh sambil mempertahankan penempatan, penilaian, dan draf tersimpan.
- Uji browser mencocokkan segmen penilaian Teknis dengan kartu Putri, segmen tugas terlambat Mutu dengan baris bukti, dan rincian skor Juli dengan periode anggota. Tautan lama membuka draf tim sesudah pengisian demo. Layar 390 piksel memuat grafik, filter, dan tabel bukti tanpa luapan horizontal.
- Verifikasi frontend lulus untuk 168 tes, TypeScript, ESLint, Knip, dan build produksi Turbopack.

### Pemisahan ranah Manager, HR dan pelaksana — 3 Desember 2026

- [x] Pisahkan izin pengerjaan, konfigurasi checklist dan tinjauan hasil dalam kebijakan bersama.
- [x] Hapus penyelesaian, penilaian kualitas dan perubahan hasil karyawan oleh Manager dari detail tugas.
- [x] Batasi progres, checklist selesai, ringkasan hasil dan papan tugas kepada Karyawan/Freelance yang ditetapkan; bekukan hasil yang sedang ditinjau.
- [x] Pertahankan pengaturan/checklist/penugasan dan keputusan tinjauan Manager; HR tanpa kontrol pengerjaan operasional.
- [x] Periksa izin aksi demo terhadap tugas terkini saat disimpan; lindungi modal progres lama di halaman Saya.
- [x] Verifikasi akhir: 40 berkas tes termasuk 8 pengujian izin baru, typecheck, lint, Knip dan build produksi lulus. Browser memeriksa Manager tanpa kontrol pelaksana, HR dialihkan ke area HR, Karyawan mencatat hasil/mengajukan/perbaikan/mengajukan ulang, Manager menyetujui, Freelance tidak dapat mengerjakan tugas orang lain dan tetap menerima serah terima. Panel tinjauan diuji pada 375/768/1440 piksel; tidak ada error runtime. Alur inti membuat tugas → konfirmasi kebutuhan → rekomendasi → simulasi → penetapan tetap memperbarui beban Bima 16→19 jam di Dashboard, Tim dan Beban kerja.

### Bahasa langkah penyelesaian — 3 Desember 2026

- [x] Ganti judul menjadi “Yang perlu diselesaikan”, tombol/dialog “Tambah langkah”, label isian berbentuk pertanyaan dan contoh hasil yang konkret. Pertahankan hitungan langkah ketika daftar sudah terisi.
- [x] Test, typecheck, lint, Knip dan build produksi lulus. Browser memverifikasi teks kosong, dialog Tambah langkah, penyimpanan langkah dan hitungan 0 dari 1, serta tampilan 375/1440 piksel tanpa overflow atau error runtime.

### Urutan kelompok tugas — 3 Desember 2026

- [x] Tempatkan Semua aktif paling kiri, diikuti Perlu tindakan, Selesai dan Semua tugas. Pembukaan halaman tanpa filter tetap memilih Semua aktif; tautan tindakan khusus tetap mempertahankan tujuannya.
- [x] Browser: urutan Semua aktif → Perlu tindakan → Selesai → Semua tugas; pilihan awal melalui URL langsung, sidebar dan reload; tab lain tetap berfungsi; layar 375 piksel tanpa overflow. Test, typecheck, lint, Knip dan build produksi lulus.

### Persentase dan penjelasan penilaian — 3 Desember 2026

- [x] Ubah kecocokan kandidat dan penugasan massal dari desimal ke persen dengan label Kecocokan tugas.
- [x] Ganti singkatan faktor, rumus teknis dan risiko negatif pada UI dengan nama lengkap, bobot persen, penjelasan per faktor dan pengurang risiko yang jelas.
- [x] Seragamkan aturan rekomendasi serta bantuan bersama di semua role. Pertahankan engine, data dan hak akses.
- [x] Seragamkan penilaian HR, grafik, bukti kualitas dan formulir Manager menjadi persen; bedakan hasil penilaian, kecocokan tugas dan progres pekerjaan. Pertahankan data kosong/0 dan normalisasi bobot relatif.
- [x] Verifikasi: 41 berkas tes lulus, termasuk regresi persentase 0/68%, risiko positif dengan bobot pengurang, bobot tugas kompleks/bonus, serta bulan bernilai 0 dan data kosong pada grafik HR. Typecheck, lint tanpa peringatan, Knip, build produksi dan diff check lulus. Browser menguji kandidat, pergantian prioritas, massal, aturan rekomendasi, bantuan empat role, serta persentase penilaian HR pada 375/768/1440 piksel tanpa overflow/error runtime. Alur inti membuat tugas → kebutuhan → rekomendasi → simulasi → penetapan tetap menaikkan beban Bima 16→19 jam di Dashboard, Tim dan Beban kerja. Tabel bobot ponsel diperbaiki menjadi pasangan label–nilai per baris.
- Referensi desain: Impeccable clarify dan Better Writing untuk bahasa serta pengungkapan bertahap; panduan Modern Web Guidance Typography untuk ukuran rem, line-height, pembungkusan teks dan reflow. Pencarian khusus UI/UX Pro Max tidak menghasilkan panduan yang cocok untuk skor berbobot; keputusan presentasi mengikuti docs/08-DESIGN.md dan pemeriksaan browser sebagai fallback, tanpa mengadopsi hasil pencarian yang tidak relevan.

### Persiapan FE kandidat untuk BE dan penjelasan AI — 3 Desember 2026

- [x] Kontrak respons kandidat dan narasi berbasis snapshot, bukti terikat kandidat, validasi runtime dan spesifikasi integrasi BE.
- [x] Gunakan estimasi/faktor/urutan dari BE secara utuh; hapus fallback ranking lokal dalam mode API.
- [x] Loading/error/coba lagi perhitungan, pembatalan respons lama, dan pemuatan narasi terpisah dengan polling terbatas serta retry.
- [x] Ringkasan plain text, bukti dapat dibuka, status AI menunggu/tidak tersedia dan alasan/peringatan deterministik tetap tampil.
- [x] Pengujian kontrak salah tugas/preset/snapshot, skor di luar rentang, bukti invalid, output berbahaya, timeout dan pembatalan.
- [x] Verifikasi akhir: 44 berkas tes lulus, termasuk 12 pengujian kontrak/polling/render penjelasan baru. Typecheck, lint tanpa peringatan, Knip, diff check dan build produksi mode API maupun mock lulus. Browser produksi dengan API simulasi memverifikasi hasil kandidat tampil sebelum narasi, estimasi 17 jam dari BE, narasi/bukti, kegagalan AI/retry, perubahan prioritas mengabaikan respons lama, snapshot salah, HTTP gagal tanpa fallback lokal, respons deterministik lama tanpa polling AI, serta data inti invalid. Layar 375/1440 piksel tanpa overflow dan tanpa error runtime. Alur inti demo kembali lulus di 375/768/1440 piksel; penetapan memperbarui beban Bima 16→19 jam di Dashboard/Tim/Beban kerja. Server API sementara dihentikan dan build mock dipulihkan; preview dev tetap pada 3001.
- [ ] Integrasi BE nyata: implementasikan endpoint sesuai CANDIDATE-API-CONTRACT.md, verifikasi semantik narasi, otorisasi dan cakupan data server. Belum termasuk pekerjaan frontend ini.

### Jarak pengantar rekomendasi — 3 Desember 2026

- [x] Beri margin atas/bawah 20px dan line-height 1,6 pada teks pengantar kecocokan agar terpisah dari kartu kandidat maupun panel prioritas.
- [x] Browser pada 1440/375 piksel mengukur jarak teks–kartu tepat 20px dan margin atas 20px, tanpa overflow horizontal. Test, typecheck, lint, Knip, build dan diff check lulus.

### Kalender soft glass dan agenda — 3 Desember 2026

- [x] Ganti kalender mentah dengan grid bulanan ringkas, navigasi/Today, jumlah tenggat, agenda lengkap dan kondisi kosong yang jelas.
- [x] Kalender bersama Tugas/Pekerjaan serta Daftar/Kalender pada Kerja saya, filter kepemilikan dan link detail sesuai role; HR tetap pada cakupan HR.
- [x] Navigasi keyboard tanggal/bulan, label tanggal Indonesia, urutan tenggat per jam, pemilih bulan shared, fokus/pilihan terlihat serta waktu hari ini dari ruang kerja.
- [x] Konteks bulan/tanggal/tampilan dipertahankan pada query saat kembali dari detail; bulan invalid tidak menjalankan aritmetika tanggal.
- [x] Lima pengujian murni kalender mencakup pekan utuh, tahun kabisat, bulan invalid, pengurutan jam dan batas kepemilikan.
- [x] Verifikasi akhir: 45 berkas tes, typecheck, lint tanpa peringatan, Knip, build produksi dan diff check lulus. Browser 1440/768/375 piksel tanpa overflow: Manager pada Tugas/Pekerjaan, kalender pribadi Karyawan/Freelance dengan link /saya/tugas dan pembatasan kepemilikan, MonthPicker HR, DatePicker cuti, panah/PageDown/Hari ini, kembali ke konteks kalender. Kasus tambahan: kalender kosong, URL bulan invalid, 16 tugas pada satu hari tetap lengkap dan terurut jam, popover membuka ke bawah/Escape mengembalikan fokus, reduced-transparency/motion, navigasi bulan cepat dua klik tetap maju dua bulan. Tidak ada error runtime. Alur inti demo membuat tugas sampai penetapan tetap lulus dan beban Bima diperbarui 16→19 jam pada Dashboard/Tim/Beban kerja. Panduan Modern Web Guidance Accessibility, UI/UX Pro Max Date Formatting/Keyboard Navigation dan skill layout/aksesibilitas digunakan bersama token docs/08-DESIGN.md.

### Agenda seluruh bulan — 3 Desember 2026

- [x] Panel agenda menampilkan semua tenggat pada bulan yang dibuka, dikelompokkan per tanggal dan diurutkan per jam. Klik tanggal hanya menandai pilihan, tidak menyaring agenda. Berlaku pada kalender Tugas/Pekerjaan/Kerja saya dengan cakupan role yang sama.
- [x] Browser: seluruh 18 tugas September tetap tampil setelah memilih tanggal 11/29/30; pergantian bulan mengganti isi agenda dan mengecualikan tanggal bulan tetangga; kelompok tanggal/jam terurut, kalender pribadi tetap sesuai kepemilikan Karyawan/Freelance, kondisi bulan kosong jelas, 1440/375 piksel tanpa overflow/error runtime. Seluruh 45 berkas tes, typecheck, lint, Knip, build dan diff check lulus.

### Perapian agenda bulanan - 3 Desember 2026

- [x] Susun setiap tugas menjadi satu tautan ringkas dengan judul, penanggung jawab, jam WIB dan status; tanggal pendek sebagai pemisah, label Hari ini, tanpa hitungan berulang/kolom jam terpisah.
- [x] Verifikasi: 45 berkas tes, typecheck, lint, Knip, build dan diff check lulus. Browser 1440/375 tanpa overflow/error runtime; semua 18 tugas tetap tampil setelah memilih tanggal, pergantian bulan dan urutan jam benar, cakupan Karyawan/Freelance dan kondisi kosong lulus. Tampilan desktop dan ponsel diperiksa melalui screenshot.

### Bilah jadwal dan status kalender - 3 Desember 2026

- [x] Tanggal mulai opsional pada model, form buat/ubah Manager dan payload API; validasi rentang serta pembatasan hak pekerja; siklus berulang mempertahankan panjang rentang.
- [x] Bilah lintas hari/pekan/bulan, lajur tanpa tabrakan, tiga lajur awal dengan perluasan, status ikon+warna dan label aksesibel; komponen sama pada semua kalender operasional sesuai role.
- [x] Verifikasi: 45 berkas tes, typecheck, lint, Knip, build produksi, diff check dan detektor Impeccable lulus. Browser 1440/768/375 tanpa overflow/error runtime: bilah lintas pekan/bulan, penanda selesai, perluasan pekan, keyboard, kepemilikan Karyawan/Freelance, kalender Pekerjaan, validasi serta simpan tanggal mulai pada form buat/ubah Manager. Screenshot tampilan ringkas dan diperluas diperiksa. Alur inti buat-kebutuhan-kandidat-simulasi-penetapan lulus, kapasitas Bima 16 ke 19 jam pada Dashboard/Tim/Beban kerja.

### Kalender ringkas dan ringkasan pekerjaan - 3 Desember 2026

- [x] Maksimal tiga lajur tetap, +jumlah per tanggal membuka daftar di panel, klik tugas membuka rincian baca satu tugas dan tautan lengkap sesuai role; tidak memperpanjang grid/panel. Agenda bulan tetap awal, kembali ke daftar tanggal dan reset saat pindah bulan.
- [x] Ringkasan progres pekerjaan dipisah menjadi angka selesai, persentase, batang progres dan status nonnol; panduan panjang berulang dihapus.
- [x] Verifikasi: seluruh 45 berkas tes, typecheck, lint, Knip, build produksi, diff check dan detektor Impeccable lulus. Browser hari padat 39 tugas: seluruh daftar dapat dibuka tanpa perubahan tinggi kalender, rincian satu tugas tanpa pindah halaman, kembali ke daftar tanggal, reset bulan, kalender Pekerjaan dan pembatasan Karyawan/Freelance lulus. Tampilan 1440/768/375 tanpa overflow/error runtime. Screenshot panel rincian desktop/ponsel diperiksa: satu judul, foto profil, jadwal berkelompok dan tombol utama tetap terlihat.

- [x] Revisi panel rincian: satu judul, profil penerima, jadwal berkelompok, hambatan aktual dan aksi utama di footer tetap.

### Perapian area Pengerjaan - 3 Desember 2026

- [x] Kelompokkan deskripsi, langkah, hasil, aturan dan diskusi; hapus banner role berulang dan pengaturan yang bercampur hasil. Koreksi terbaru: seluruhnya satu card dengan ikon berlabel.
- [x] Pemeriksaan kode dan browser alur langkah/hasil/tinjauan/diskusi serta batas hak akses lulus; rincian verifikasi satu kartu di bawah.

### Koreksi Pengerjaan satu kartu - 3 Desember 2026

- [x] Satukan area Pengerjaan ke satu card; kelompok deskripsi/langkah/hasil/aturan/diskusi diberi ikon lucide, alignment dan pemisah konsisten. Pertahankan komentar ringkas dan pemisahan tindakan tiap role.
- [x] Verifikasi satu kartu: 45 berkas tes, typecheck, lint, Knip, build, diff check dan detektor Impeccable lulus. Browser 1440/768/375: tambah langkah dan progres 0/1, komentar terkirim/draf dibersihkan, Manager tidak menjalankan tugas, Karyawan mengajukan hasil, Manager mengembalikan/menyetujui, HR ditolak dari operasi, Freelance hanya tugasnya/serah terima. Tidak ada overflow/error runtime; screenshot desktop/ponsel diperiksa.

### Koreksi spacing penjelasan kandidat - 3 Desember 2026

- [x] Pindahkan spacing penjelasan kecocokan ke CSS Module komponen: padding blok 20px di atas/bawah agar jarak tidak bergantung pada margin global yang tidak terbaca pada preview.
- [x] Verifikasi browser 1440/768/375: padding atas/bawah 20px, jarak teks aktual minimal 20px dari kedua kartu, tanpa overflow/error runtime, pergantian prioritas tetap berfungsi. Semua 45 berkas tes, typecheck, lint, Knip, build, diff check dan detektor style lulus. Siap disinkronkan ke dewa-hadooyy-main.

### Audit ulang frontend HR — 4 Desember 2026

- [x] Tindak lanjut Dashboard, Inbox, profil anggota, Riwayat & Performa, dan detail pengembangan. Hasil browser, batas pengujian, dan saran perbaikan dicatat di [audit HR](HR-UX-AUDIT-2026-12-04.md).

### Tindak lanjut HR dari riset produk

- [x] [Mapping riset](HR-FOLLOW-UP-MAPPING.md), prioritas kontrak, jadwal pengembangan, Inbox kategori dan balasan dalam sesi demo, serta onboarding 30/60/90 hari.
- [x] [Evaluasi frontend](HR-FOLLOW-UP-EVALUATION.md) mencatat pemeriksaan alur HR, regresi penugasan, dan saran lanjutan.

### Pengembangan individu dan divisi HR

- [x] [Mapping HR](HR-DEVELOPMENT-MAPPING.md), target divisi, tautan rencana individu, simulasi bukti, validasi, dan antrean.
- [x] [Evaluasi Pengembangan HR](HR-DEVELOPMENT-EVALUATION.md) mencatat uji browser, cakupan Mutu 1/2 menjadi 2/2, dan batas simulasi.
- [ ] [Backlog HR](HR-DEVELOPMENT-BACKLOG.md) mencatat perubahan halaman Manajer dan Anggota, backend produksi, serta pipeline rekrutmen.

### Peringkasan navigasi HR

- [x] Ringkas sidebar dari sembilan menjadi enam menu. Gabungkan Inbox dan Permintaan pekerjaan, Anggota dan Tim & divisi, serta Riwayat & performa dan Pengembangan sebagai tab. Perbarui peta halaman dan catat perubahan tiap area. [Riwayat perubahan ruang kerja HR](HR-NAVIGATION-EVOLUTION.md)
- [x] Verifikasi 275 tes, typecheck, lint, Knip, build produksi mode demo, dan diff check. Uji Chromium pada 375, 768, dan 1440 piksel mencakup tab, breadcrumb, filter, drawer, akses lintas peran, penanganan Inbox dan cuti, serta penugasan dari permintaan pekerjaan.
