# 04 — TODO: Progres Build
- [x] GIT7: Saat publikasi, origin/hadooyy maju ke 93ae772 (Task DNA AI). Gabungkan kedua model ProjectCanvas/TaskDna, tambahkan migrasi junction work.0007, dan sesuaikan seed serta fixture Task DNA dengan penanggung jawab Division. Tes integrasi baru membuktikan akses lintas tim satu divisi dan pencabutan hak konfirmasi ketika grant dicabut. 64 berkas tes frontend, typecheck, lint, Knip, build, diff-check, 86 tes Django dan satu tes runner evaluasi lulus; Chrome penugasan/divisi serta tabel lintas peran tetap lulus. Migrasi lokal sesudah backup mempertahankan seluruh row tim/anggota/pekerjaan/tugas/penugasan/kanvas. Gabungan siap dipublikasikan ke dewa, hadooyy dan main tanpa force push.
- [x] GIT6: Gabungkan origin/hadooyy 63957eb dengan revisi divisi Manager dan kanvas/tabel pada dewa. Lima konflik diselesaikan dengan mempertahankan lingkup divisi, header Hub, kanvas dan pembaruan akun/alur anggota dari hadooyy; fill papan tetap dipakai, istilah operasional Divisi konsisten, impor ganda dan akhir baris diperbaiki. 62 berkas tes frontend, typecheck, lint, Knip, build, diff-check dan 70 tes backend lulus. Chrome menguji penugasan/divisi/HR, tabel lintas peran, Hub 1440/375, pengalihan profil ke Akun dan larangan cuti freelance. Hasil gabungan siap dipublikasikan berurutan ke dewa, hadooyy dan main sesuai instruksi pengguna.
- [x] CV4: Pisahkan tombol Tabel dari galeri Bentuk ke Dock bawah; hapus callback/import galeri yang tidak diperlukan dan perbarui panduan. Chrome membuktikan Tabel tidak ada di galeri, tombol tersendiri membuat tabel dan tetap dapat dijangkau 320–1440 px; regresi tabel/peran lulus. Test, typecheck, lint, Knip, build dan diff-check lulus; screenshot desktop ditinjau dan detector tanpa temuan.
- [x] CV2: Kursor kanvas gelap bertepi putih untuk Pilih, Pena/seluruh bentuk, Hapus dan Teks; fallback native dan grab/grabbing untuk Geser. Chrome memeriksa cursor CSS serta decoding SVG untuk seluruh 16 bentuk dan empat alat, lalu regresi ketik/pena/bentuk/simpan/peran. Test, typecheck, lint, Knip, build dan diff-check lulus.
- [x] CV3: Tabel pada kanvas lewat tombol Tabel di toolbar bawah: ketik sel langsung, tambah/hapus baris/kolom, geser/resize, undo dan penyimpanan lintas peran; validasi cells frontend/API (20 × 8, 500 karakter/sel, matriks persegi panjang dan teks biasa). 60 berkas tes frontend, typecheck, lint, Knip, build, diff-check, 70 tes backend, Django check dan migration check lulus. Chrome 1440/768/375/320: buat/autofocus, isi sel tanpa HTML, tambah/hapus dimensi, undo memulihkan nilai, geser/resize dan simpan/reload; HR read-only dan Karyawan mengedit tabel tersimpan yang sama. Screenshot desktop/ponsel ditinjau; detector tanpa temuan. Regresi kursor, pena/teks/bentuk/panah, simpan dan izin divisi tetap lulus. Tidak menambah dependency atau migrasi database.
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
| AI1 | Eval set 40 tugas + pilih penyedia | — | Must | 🟡 | Jev diuji pada 40 kasus dan 80 panggilan. Hasil provisional data simulasi: kebutuhan tepat 33/40, level 13/40, kompleksitas 23/40, upaya 29/40, keputusan diskret konsisten 38/40 saat katalog dibalik, precision 0,992 dan recall 0,925 pada threshold evaluasi 0,7. Belum cukup memilih provider produksi; perlu label Manager nyata dan pembanding. |
| AI2 | Primitif kompetensi + level | — | Must | 🟡 | Adapter Jev terisolasi dan terikat katalog. Hasil level provisional 13/40; belum endpoint produksi dan wajib review Manager. |
| AI3 | Primitif upaya, kompleksitas, dependensi + ambang + fallback | — | Must | ✅ | Upaya, kompleksitas dan dependensi maksimum 10 tugas tersedia sebagai proposal. Ambang kompetensi 0,8/0,6 dan dependensi 0,8/0,5 sesuai PRD §6; kegagalan dapat kembali ke input manual kosong. Validasi input, probabilitas invalid, jaringan gagal, threshold dan fallback diuji. Backend: 64 test + 16 subtest, Ruff dan Django check lulus. Eval live 40 kasus/80 panggilan selesai; hasil provisional data simulasi, bukan akurasi produksi. |
| AI4 | Endpoint analisis + versi + koreksi | — | Must | ✅ | Modul AI siap diintegrasikan backend: endpoint analisis/konfirmasi, versi terkunci, koreksi Manager, fallback manual kosong, snapshot sumber, penolakan stale/ulang, pemeriksaan siklus dependensi, katalog Skill, dan sinkronisasi Task tersedia. Adapter frontend memvalidasi respons runtime serta acknowledgement review; mock tetap terpisah. Handoff env, migrasi, payload, batas wewenang Jev, dan prosedur aktivasi tercatat di `RESOLUTION-API-CONTRACT.md`. Verifikasi: 72 test + 16 subtest backend, 366 test frontend, Ruff terarah, ESLint terarah, Django check, dan migration check lulus. Server lokal tidak hidup saat smoke test akhir; browser sebelumnya membuktikan login/bootstrap/dashboard mode API. Build/typecheck tetap terhalang import `vis-network`; Knip gagal alokasi buffer parser, keduanya masalah lama di luar AI4. |
| AI5 | Pembacaan kebutuhan HR Pengembangan | — | Should | 🟡 | `backend/work/jev_hr.py::read_hr_need` memetakan teks kebutuhan ke satu kompetensi katalog lewat Jev: `matched`, `clarify` dengan satu pertanyaan template, atau `unavailable`. Masukan hanya teks dan katalog; ambang memakai `JEV_RELEVANCE_*`. 7 test memakai fixture Finance/Mutu, Jev di-mock; suite backend 79 lulus. Endpoint HTTP, persistensi, dan katalog pendekatan belum dibuat. |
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
| P33 | Akun saya | Should | 🟡 | Halaman akun dipisah dari profil kerja: identitas, keamanan, preferensi notifikasi. Mode mock menampilkan identitas tetap tanpa simpan palsu, sandi/pengaturan belum tersedia, keluar hanya dari browser ini; mode API memakai endpoint akun yang sudah ada. Perlu backend untuk aksi akun sesungguhnya. |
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

### Perbandingan alasan kandidat serentak - 3 Desember 2026

- [x] Klik Mengapa disarankan pada salah satu kartu membuka/menutup rincian faktor seluruh kandidat bersama; tetap memakai disclosure native dan satu state bersama.
- [x] Browser: klik dari setiap kartu membuka semua dan klik kartu lain menutup semua; Enter/Space bekerja, pergantian prioritas mempertahankan perbandingan dan faktor tiap kandidat tetap miliknya. 1440/768/375 tanpa overflow/error runtime. Seluruh 45 berkas tes, typecheck, lint, Knip, build, diff check dan detektor UI lulus.

### Redesign papan tugas ala ClickUp - 3 Desember 2026

- [x] Kolom netral, header kompak, kartu ringkas, foto+nama penerima satu kali, tenggat/prioritas/progres, sembunyikan kolom kosong dan shortcut buat tugas Manager dengan konteks pekerjaan.
- [x] CSS Module papan menggantikan aturan global lama yang bertumpuk; alur pindah status/konfirmasi dan hak akses dipertahankan.
- [x] Verifikasi: 45 berkas tes, typecheck, lint, Knip, build, diff check dan detektor UI lulus. Browser 1440/768/375 tanpa overflow/error runtime: kartu ringkas/foto penerima, hambatan lengkap di modal, sembunyikan kolom kosong dan kondisi papan kosong, pintasan status ponsel, konteks tambah tugas Pekerjaan/Hub. Manager dan HR tidak dapat mengubah progres, Karyawan drag dengan konfirmasi/validasi alasan, checklist belum lengkap menghalangi penyelesaian, tahap tinjauan terkunci, Freelance hanya memindahkan tugasnya lewat alternatif form. Screenshot kolom netral dan kartu diperiksa.

### Header Hub departemen - 3 Desember 2026

- [x] Sederhanakan pemilih departemen, peserta/aksi kelola dan tab berikon dalam satu header ringkas; hilangkan deretan inisial/ruang berlebih, pertahankan akses role dan primitive kontrol.
- [x] Verifikasi: seluruh 45 berkas tes, typecheck, lint, Knip, build, diff check dan detektor UI lulus. Browser Manager/HR/Karyawan/Freelance: pergantian Hub/tab, pembersihan filter saat ganti departemen, modal peserta hanya Manager/HR, tab invalid kembali ke Papan. Ukuran 1440/768/375/320 tanpa overflow atau kontrol terpotong, tanpa error runtime; screenshot desktop/ponsel diperiksa. Kondisi belum bergabung tetap memakai pesan yang sama.

### Perapian isi Aktivitas dan Pengumuman - 3 Desember 2026

- [x] Ganti timeline dengan ringkasan satu tugas per tanggal, daftar kiri/rincian kanan sesuai pilihan user, filter ringkas, jam WIB dan pagination ringkasan yang tidak memotong riwayat.
- [x] Pengumuman dengan hierarki judul/pengirim/waktu/isi, aksi ringkas, modal buat/ubah dan konfirmasi penarikan yang jelas; hak akses dipertahankan.
- [x] Verifikasi: 46 berkas tes (termasuk grouping per tanggal WIB/tugas tanpa kehilangan perubahan), typecheck, lint, Knip, build, diff check dan detektor UI lulus. Browser 1440/768/375/320 tanpa overflow/error runtime: pilihan awal/satu baris aktif, rincian kanan dan tinggi tetap saat berganti, keyboard, pagination 13 ringkasan lengkap, filter Tugas baru, akses aktivitas Karyawan/Freelance dan privasi HR. Pengumuman: urutan terbaru, buat/ubah, validasi terbit, batal/konfirmasi penarikan dan hak penulis/Manager/HR serta baca-saja pekerja lulus. Screenshot panel kiri-kanan desktop/ponsel diperiksa.

### UX penugasan massal - 3 Desember 2026

- [x] Ringkas tabel lima menjadi tiga kolom, gabungkan centang dengan tugas dan kecocokan dengan penerima; status kapasitas serta tambahan jam pilihan dijelaskan. Usulan diprioritaskan, kebutuhan belum dikonfirmasi di bawah.
- [x] Verifikasi browser 1440/768/375/320 tanpa overflow/error runtime: tiga kolom, label mobile, seleksi penuh/sebagian/kosong dan tombol nonaktif saat kosong, penetapan massal tersimpan. Fixture lintas halaman mencakup 19 tugas: centang semua berlaku global dan membatalkan tugas 4 jam mengurangi agregat penerima tepat 4 jam. Semua 46 berkas tes, typecheck, lint, Knip, build, diff check dan detektor UI lulus; screenshot desktop/ponsel diperiksa.

### Penugasan massal: koreksi satu tabel ringkas - 3 Desember 2026

- [x] Ikuti koreksi user: satu tabel tiga kolom, satu baris per tugas; hapus rancangan kartu per penerima. Ringkas ukuran profil, teks, jarak baris dan tombol. Rincian kecocokan opsional, beban akhir agregat semua pilihan, risiko didahulukan, tanpa penerima tidak dapat dicentang. Ringkasan penetapan satu permukaan dengan tabel.
- [x] Verifikasi: 47 berkas tes, typecheck, lint, Knip, build produksi, detektor UI dan diff check lulus. Chromium 1440/768/375/320 tanpa overflow halaman/error runtime; screenshot desktop/ponsel diperiksa. Seleksi penuh/sebagian/kosong, tombol nonaktif saat kosong dan commit pilihan lulus. Fixture 19 tugas membuktikan centang semua lintas halaman dan pembatalan tugas mengurangi beban penerima tepat 6 jam. Bukti skrip dan screenshot di C:/Users/ASUS/.codex/tmp/pantara-batch-compact*.

### Koreksi kolom penerima dan beban massal - 3 Desember 2026

- [x] Ganti disclosure bawaan menjadi label kecocokan netral; sejajarkan foto, nama dan label melalui grid. Judul tugas memilih checkbox tanpa navigasi. Beban akhir memakai primitive CapacityBar untuk total setelah pilihan, dengan sisa/kelebihan jam; ketersediaan kosong/nol tetap teks jujur.
- [x] Chromium: klik judul tidak mengubah URL dan mengurangi beban tepat sesuai estimasi, batang kapasitas tersedia, semua/sebagian/kosong serta commit pilihan lulus tanpa runtime error. Layout 1440/768/375/320 dan screenshot diperiksa. Semua 47 berkas tes, typecheck, lint, Knip, build, detektor UI dan diff check lulus.

### Penyebab tugas tanpa penerima langsung di tabel - 3 Desember 2026

- [x] Ganti tautan Periksa tugas yang membuka kandidat di tab baru dengan tombol Lihat penyebab/Tutup penyebab. Alasan engine/API ditampilkan di baris tabel terkait; fallback jujur bila alasan belum tersedia. Pilihan checkbox tetap tersimpan dan tugas tanpa penerima tetap tidak dapat ditetapkan.
- [x] Chromium membuktikan buka/tutup rincian tanpa perubahan URL, tanpa tab baru, tanpa kehilangan pilihan; regresi seleksi, batang kapasitas, commit dan 1440/768/375/320 lulus tanpa runtime error. 47 berkas tes, typecheck, lint, Knip, build produksi, detektor UI dan diff check lulus. Bukti C:/Users/ASUS/.codex/tmp/pantara-batch-inline.cjs.

### Rincian massal ringkas dan siap kontrak BE/AI - 4 Desember 2026

- [x] Tombol kecil Lihat rincian di kanan, status tanpa teks tambahan di bawah. Dialog berisi satu pengantar singkat, profil aktual dan kendala/keahlian relevan. Nama, label Kendala dan isi alasan sejajar, tanpa indentasi daftar tambahan. Escape/fokus dan pilihan tabel dipertahankan.
- [x] Tambahkan metadata opsional `BatchPair.review` dan validator; dukung teks/profil dinamis dari BE, fallback metadata lama, sembunyikan isi profil yang tidak tersedia dalam direktori. Mock menyusun profil dari kegagalan syarat aktual tanpa mengubah kelayakan/ranking/commit. Dokumentasikan kontrak di CANDIDATE-API-CONTRACT.md; backend/AI nyata belum terhubung oleh pekerjaan FE ini.
- [x] Verifikasi 47 berkas tes, typecheck, lint, Knip, build produksi, detektor UI dan diff check lulus. Tes baru mencakup metadata dinamis/rusak/duplikat, profil gagal tetap tidak layak dan input engine tidak termutasi. Browser 1440/768/375/320 menguji dialog, tiga profil, Escape/pemulihan fokus, seleksi dan commit, tanpa overflow/runtime error. Pengukuran setelah animasi membuktikan batas kiri nama/label/alasan, pusat vertikal badge/tombol dan inset kanan tombol konsisten dalam toleransi 1px. Screenshot diperiksa. Bukti C:/Users/ASUS/.codex/tmp/pantara-batch-precision.cjs.

### Audit dan pembangunan ulang Beban kerja - 4 Desember 2026

- [x] Audit seluruh halaman dari sisi keputusan Manager: hilangkan pengulangan delapan kolom, pisahkan pengaturan sekunder/cuti, ganti dua tabel panjang dengan bento Kapasitas tim, Perlu perhatian, Pandangan 4 minggu dan Ketersediaan & cuti. Referensi bento user dipelajari; primitive/token Pantara dipertahankan tanpa dependency baru.
- [x] Daftar empat kolom, enam anggota per halaman, pencarian/filter/reset dan pintasan perhatian; prioritas overload/hampir penuh/data kosong. Cadangan disimpan eksplisit dengan status simpan/error. Proyeksi memakai sisa tugas aktif, hari kerja tersisa, tanggal mulai dan cuti; jam dasar HR tidak diubah. Profil dan Ketersediaan saya memakai sumber proyeksi yang sama dan membedakan jam dasar/efektif.
- [x] Verifikasi: 48 berkas tes, typecheck, lint, Knip, build produksi, detektor UI dan diff check lulus. Browser 1440/768/375/320, filter/pencarian/reset, tombol perhatian, cadangan 10% tersimpan, tanpa overflow/runtime error. Regresi centang/penetapan massal lulus. Audit di WORKLOAD-UX-AUDIT.md; screenshot dan skrip pantara-workload-flow.cjs di C:/Users/ASUS/.codex/tmp.

### Halaman Kelola cuti dan integrasi - 4 Desember 2026

- [x] Tambah /cuti untuk Manager dan HR, dengan antrean per peran, filter riwayat, jadwal cuti dan dialog tinjauan dampak tugas. Persetujuan dua pihak, penolakan, error simpan, Escape/fokus dan deep-link pengajuan. Jadwal tidak menampilkan alasan pribadi. Karyawan/Freelance tetap /saya/cuti.
- [x] Hubungkan submenu Beban kerja, menu HR, Inbox HR, antrean/notifikasi, profil dan ketersediaan pribadi. Endpoint lama dipakai, tidak ada proses persetujuan atau model cuti terpisah. Peta halaman/arsitektur/desain diperbarui.
- [x] Uji browser dari form karyawan → keputusan Manager (kapasitas belum berubah) → keputusan HR (32→16 jam) → overload, profil dan ketersediaan/riwayat pribadi konsisten. Uji penolakan tidak mengubah cuti, akses karyawan/freelance ditolak, tampilan 1440/768/375/320 tanpa overflow/runtime error. Tes mencakup null/nol, pembagian multianggota, proyeksi kosong, cuti dua pihak, guard dan notifikasi hasil hanya untuk pemilik. Semua pemeriksaan di atas lulus. Integrasi ini masih mock lokal/kontrak API yang sudah ada; koneksi HRIS nyata bukan bagian perubahan ini.

### Jadwal cuti mudah dipindai - 4 Desember 2026

- [x] Ubah tanggal/nama berulang di dua kolom menjadi satu baris per anggota dan rentang cuti: profil, tanggal mulai–selesai dengan tahun, jumlah hari kerja. Kelompokkan hari kerja berturutan, pertahankan rentang sedang berjalan, pisahkan jeda dan sembunyikan yang telah selesai. Pagination enam jadwal utuh dan layout ponsel.
- [x] Verifikasi: 48 berkas tes, typecheck, lint, Knip, build produksi, detektor UI dan diff check lulus. Tes mencakup duplikasi/tanpa mutasi, Jumat–Senin, rentang berjalan/selesai, jeda dan urutan antaranggota. Browser membuktikan Dewi hanya satu baris untuk 30 Sep–2 Okt, 3 hari kerja; pagination 13 jadwal (6/6/1), tampilan 1440/768/375/320 tanpa overflow/error runtime. Regresi pengajuan → persetujuan Manager/HR → perubahan kapasitas/profil, penolakan dan guard peran lulus. Screenshot diperiksa; bukti C:/Users/ASUS/.codex/tmp/pantara-leave-grouped.cjs dan pantara-leave-grouped-*.png.

### Urutan tabel dari overload ke ringan - 4 Desember 2026

- [x] Urutkan utilisasi efektif menurun sebelum filter/pagination; jam tersedia nol dengan tugas aktif di atas, anggota tanpa tugas ringan, ketersediaan belum diisi di bawah. Pengurutan stabil untuk rasio setara tanpa mengubah ranking penugasan.
- [x] Verifikasi 48 berkas tes, typecheck, lint, Knip, build dan diff check lulus. Tes rasio, overload, penuh, ringan, nol/null dan input tidak termutasi; browser memeriksa seluruh 23 anggota lintas empat halaman (125%, 74%, …, 0%, data kosong) serta filter Masih tersedia, tanpa runtime error. Bukti C:/Users/ASUS/.codex/tmp/pantara-workload-sort.cjs.

### Pertahankan ringkasan jam dengan istilah yang jelas - 4 Desember 2026

- [x] Ikuti preferensi user kembali ke bentuk ringkasan jam. Angka utama lebih seimbang dengan unit jam; label Sisa waktu tim dan penjelasan singkat. Batang diberi tiga label/warna sesuai: Untuk tugas, Untuk mendadak, Belum terpakai. Jumlah anggota menjadi tautan sekunder seperti sebelumnya.
- [x] Selaraskan saldo tim dengan pengurangan komponen yang ditampilkan (bukan penjumlahan sisa individu yang dijepit nol); bulatkan komponen satu desimal, sebutkan kekurangan bila total negatif. Tidak mengubah skor/penugasan atau menghilangkan overload individu. Shortcut membersihkan pencarian lama.
- [x] Verifikasi: 48 berkas tes, typecheck, lint, Knip, build, detektor UI dan diff check lulus. Tes keseimbangan saldo ketika ada orang overload, kekurangan total dan data kosong. Browser memeriksa susunan lama, tiga label/bar yang seimbang dengan total, shortcut, 1440/768/375/320 tanpa overflow/runtime error. Screenshot desktop/ponsel diperiksa. Bukti C:/Users/ASUS/.codex/tmp/pantara-workload-hours.cjs.

### Rencana pekerjaan tetap berjalan saat rekomendasi tidak memadai (RP) — 4 Desember 2026

Status: implementasi dan verifikasi selesai untuk alur mock serta adapter v1 yang didokumentasikan. Rincian, kriteria penerimaan, dependensi, ukuran dan verifikasi: tasks/plan.md. Empat role terintegrasi dengan kewenangan berbeda; bukan memberikan semua tombol kepada semua role.

- [x] RP1: Kontrak rencana, snapshot/idempotency dan matriks izin empat peran.
- [x] RP2: Diagnosis faktual → pilihan penanganan pada kandidat/detail/batch.
- [x] RP3: Preview pengaturan ulang beban lintas tugas tanpa mengubah data aktif.
- [x] RP4: Commit atomik, respons pihak terkait, notifikasi dan riwayat bersama.
- [x] Checkpoint A: atur ulang beban end-to-end, termasuk kasus HR/freelance menunggu, stale, gagal, ditolak dan batal.
- [x] RP5: Draf pemecahan dengan keluaran/estimasi/dependensi dan DNA per bagian.
- [x] RP6: Commit induk–anak dengan jam/progres/histori tanpa duplikasi.
- [x] RP7: Integrasi bagian pekerjaan pada detail, papan, kalender, profil, graf dan area pekerja.
- [x] Checkpoint B: 12 jam → 4+8 jam, penanggung jawab/hasil per anak dan agregasi induk benar.
- [x] RP8: Pendampingan dengan jam dukungan dan kapasitas nyata.
- [x] RP9: Jawaban pendamping/freelance serta akses terbatas tanpa hak eksekusi utama.
- [x] Checkpoint C: bantuan tercatat pada kedua profil tanpa menggandakan beban/akses.
- [x] RP10: Penyesuaian tenggat/lingkup melalui rencana yang terhubung pengajuan yang sudah ada.
- [x] RP11: Bantuan lintas tim/freelance atau permintaan ke HR tanpa profil/rekrutmen fiktif.
- [x] RP12: Integrasi BE otoritatif dan narasi AI berbasis fakta/snapshot; mock tidak dianggap API produksi.
- [x] RP13: Penerimaan empat peran, sinkronisasi antarlaman dan seluruh pemeriksaan/regresi wajib proyek.

Implementasi mengikuti tasks/plan.md. Kontrak, pemetaan backend, konfigurasi gateway AI, bukti dan batas integrasi dijelaskan di docs/RESOLUTION-API-CONTRACT.md. Preview pengguna tetap mode mock; tidak menganggap kredensial/HRIS/LLM produksi sudah aktif.


#### Hasil RP dan audit final — 4 Desember 2026

- Frontend: 49 berkas / 292 tes lulus, typecheck, lint, Knip, build dan diff check lulus. Backend: 45 tes lulus (termasuk rollback penulisan kedua, session/CSRF, akses kerja dan HTTP gateway AI uji), system check tanpa temuan, makemigrations --check --dry-run tidak menghasilkan perubahan.
- Browser: penyesuaian jadwal dan split 12 → 4+8; induk tidak terhitung dua kali; tugas bagian tersedia pada daftar dan pekerja sendiri. Pendamping freelance menerima sebelum Manager menetapkan; bantuan selesai membebaskan komitmennya. HR tidak dapat menetapkan penerima fiktif.
- Pengujian HTTP sungguhan melalui Chrome → Next proxy → Django memakai database sementara terisolasi: login session/CSRF, preview/save/request/apply/retry, data privat, empat role dan penyelesaian karyawan lulus. Tidak mengubah database pengguna atau mengaktifkan LLM/HRIS produksi.
- Audit UI: kelima formulir, langkah preview, footer, field standar, DatePicker aplikasi, teks panjang, fokus langkah/error, Esc/focus return dan 1440/768/375/320 px diperiksa. Tombol yang semula terpotong diperbaiki; gutter bawah dialog juga dijaga di ponsel. Screenshot desktop/ponsel ditinjau. Detektor Impeccable pada modul baru dan eksekusi terkait menghasilkan [].
- Regresi browser batch (centang, beban, commit) dan cuti/kapasitas dua persetujuan lintas role tetap lulus tanpa runtime error.
- Bukti skrip lokal: C:/Users/ASUS/.codex/tmp/pantara-resolution-flow.cjs, pantara-resolution-audit.cjs, pantara-resolution-form-audit.cjs, pantara-resolution-http.cjs, pantara-batch-final.cjs dan pantara-workload-flow.cjs. Screenshot memakai prefiks pantara-resolution-* pada direktori yang sama.
- Batas deployment dan dependensi Python 3.13 dijelaskan pada RESOLUTION-API-CONTRACT.md. Adapter bukan klaim seluruh endpoint legacy/keamanan API produksi telah selesai. Kredensial gateway AI belum diberikan; fallback aturan tidak dilabeli sebagai AI aktif. Tidak ada dependency runtime frontend baru.


## Audit enam tangkapan layar — 4 Desember 2026
- [x] Pisahkan ringkasan pecah tugas dari riwayat; perbaiki kepemilikan ID kosong dan Bantuan 0 jam.
- [x] Detail karyawan: judul tugas, ringkasan jadwal/status/jam, satu deskripsi, aksi pengerjaan dekat konteks.
- [x] Pratinjau: perbandingan sebelum/sesudah, penambahan pendamping terlihat, pemeriksaan lingkup yang sudah dikonfirmasi tidak diminta ulang.
- [x] Pendamping: foto, nama, estimasi dan status berkelompok; fakta tugas tampil sebelum riwayat penyesuaian.
- [x] Freelance: satu kartu bantuan aktif; hilangkan pengulangan dan kartu kosong yang bersaing dengan bantuan.
- [x] HR: kebutuhan bantuan dan batas kewenangan jelas, catatan per rencana, aksi tindak lanjut ringkas.
- [x] Pemeriksaan browser desktop/ponsel (1440, 768, 375, 320px): pratinjau, detail karyawan, HR, pendamping manajer/freelance; split 12 menjadi 4+8; persetujuan pendamping; penyelesaian bantuan; HR tidak bisa menetapkan penerima. Tanpa page error pada alur yang dijalankan. Test frontend, typecheck, lint, Knip, build dan diff-check lulus; backend 46 test lulus, makemigrations --check tidak ada perubahan. Pemeriksaan tidak mengaktifkan layanan AI/HRIS produksi.


## Audit fungsi penyesuaian — cakupan satu tugas
- [x] Ganti penanggung jawab hanya memilih penerima tugas saat ini; tidak mengubah jadwal/estimasi dan tidak menambah tugas lain.
- [x] Ubah jadwal/lingkup tidak mengganti penanggung jawab; tambah pendamping tidak mengubah penerima utama.
- [x] Pergantian jenis penyesuaian membersihkan isian milik jenis sebelumnya.
- [x] Batas cakupan yang sama diterapkan pada engine frontend dan API backend; rencana lama yang memuat tugas lain ditolak saat preview/request/apply.
- [x] Pendamping aktif tidak boleh hilang saat pecah tugas atau dihitung ganda sebagai penerima utama.
- [x] Verifikasi: test frontend (302), backend (47), typecheck, lint, Knip, build, diff-check. Browser lima formulir pada 1440/768/375/320px; fokus langkah/Escape; ganti penerima hanya satu tugas; ganti jenis membersihkan data; jadwal tidak mengganti penerima; pendamping menerima/menyelesaikan bantuan; pecah 12 menjadi 4+8; HR tidak menetapkan penerima; regresi penugasan massal, cuti dan kapasitas lintas peran lulus. Rencana lama berisi banyak tugas tidak dihapus, tetapi diblokir untuk penetapan. Pilihan pendamping tidak ditawarkan sebelum ada pekerja utama.


## Dialog tinjauan cuti — perbaikan UI/UX
- [x] Ringkasan tanggal (termasuk tahun), durasi dan jenis memiliki label terpisah.
- [x] Identitas/status, alasan, tugas terdampak, lalu persetujuan disusun menurut urutan keputusan.
- [x] Tugas terdampak ringkas, detail dibuka di dialog; lebih dari dua tugas melalui disclosure.
- [x] Manager/HR yang sedang bertindak ditandai Anda; akibat persetujuan dijelaskan sebelum tombol.
- [x] Audit browser 1440/768/375/320px dan layar 320x560: 0/2/8 tugas, detail tugas tetap dalam dialog, footer selalu terlihat, target tombol >=44px, Escape/fokus kembali, Manager lalu HR menyetujui dan penolakan lulus tanpa runtime error. Regresi lima dialog penyesuaian juga lulus. Test (302), typecheck, lint, Knip, build dan diff-check lulus. Perubahan hanya UI/penjelasan status; model dan aturan persetujuan tidak berubah.


## Hapus halaman Pengajuan ke HR - 5 Desember 2026
- [x] Hapus route /pengajuan-hr dan menu/metadata rutenya untuk semua peran.
- [x] Bersihkan client dan action pengiriman generik yang tidak digunakan lagi; kontrak tes disesuaikan.
- [x] Peta halaman dan kontrak endpoint diperbarui. Data pengajuan yang sudah ada serta Inbox HR tidak dihapus.
- [x] Test (303), typecheck, lint, Knip, build dan diff check lulus. Browser: URL lama menghasilkan 404, tautan tidak ada pada menu Manager/HR/Karyawan/Freelance, Inbox HR tetap terbuka, tanpa page error.


## Collaboration Hub di menu Tugas - 5 Desember 2026
- [x] Pindahkan Hub Manager dari Lainnya ke submenu Tugas.
- [x] Hub menandai induk Tugas aktif; posisi Hub pada peran lain dan URL /hub dipertahankan.
- [x] Test (305), typecheck, lint, Knip, build dan diff check lulus. Browser desktop 1440px serta menu ponsel 375/320px: tautan Hub berada pada cabang Tugas, penanda induk/anak benar, navigasi menutup drawer, tanpa duplikasi/overflow/page error. Menu Hub peran lain tetap tersedia.


## Bahasa pilihan anggota - 5 Desember 2026
- [x] Label menjadi Anggota, opsi awal Pilih anggota, dan pengantar Pilih anggota untuk ditambahkan ke tim Anda; tanpa istilah akun HR atau anggota dari HR.
- [x] Chrome memverifikasi label Anggota, opsi Pilih anggota, teks lama tidak muncul, dropdown kosong tetap bisa dibuka, tidak ada input nama, simpan tetap nonaktif dan dialog 320px muat. Test (313), typecheck, lint, Knip, build dan diff check lulus; detector kosong.

## Dropdown anggota HR kosong - 5 Desember 2026
- [x] Hilangkan penjelasan kosong; dropdown tetap memakai opsi Pilih akun HR dan bisa dibuka, tanpa mengaktifkan simpan jika belum memilih anggota.
- [x] Chrome: dropdown kosong tetap bisa dibuka, hanya satu opsi Pilih akun HR, pesan lama/input nama tidak ada, simpan tetap nonaktif; dialog 320px tidak overflow. Alur pemilihan anggota terdaftar dan penempatan tetap memakai handler tervalidasi sebelumnya. Test frontend (313), typecheck, lint, Knip, build dan diff check lulus; screenshot ditinjau, detector kosong, tanpa page error.

## Batas tim Manager dan anggota dari direktori HR - 5 Desember 2026
- [x] HR menetapkan Manager per tim; tanpa penetapan tidak ada kewenangan menugaskan. Satu Manager dapat memegang beberapa tim.
- [x] Kandidat, simulasi, massal, ganti penerima, pecah tugas dan pendamping dibatasi; reducer memeriksa ulang penerima dan pemilik tugas. Perubahan penetapan HR langsung mencabut akses lama.
- [x] Manager menambahkan anggota terdaftar tanpa tim lewat dropdown Tim tujuan dan Anggota dari HR; tidak ada input nama/akun baru dan tidak mengambil anggota Manager lain.
- [x] Backend: Team.manager/is_pool, endpoint HR team-managers dan teams/members, bootstrap terbatas, pemeriksaan endpoint penugasan/resolusi serta perlindungan pemindahan team/project. Migrasi lokal diterapkan.
- [x] Frontend 313 test, typecheck, lint, Knip dan build lulus. Backend 55 test dengan config.test_settings, Django check dan pemeriksaan migrasi lulus; migrasi lokal 0006 diterapkan. Uji Chrome: HR daftarkan anggota tanpa tim → Manager pilih dari dropdown → masuk tim tanpa duplikasi → penugasan ke anggota tim sendiri; task luar tim ditolak; HR transfer tanggung jawab → Manager lama dicabut, Manager baru melihat tim. Dialog 1440/768/375/320px tidak overflow, tanpa input nama, footer diberi ruang dan tetap terlihat. HR controls 1440/320px lulus; screenshot diperiksa, detector kosong, tanpa page error. Kasus request palsu/ID asing, assignment endpoint alternatif, scope kosong dan pencabutan scope dibuktikan lewat test server; fixture browser terisolasi.

## Pisahkan direktori HR dan operasi Manager - 5 Desember 2026
- [x] HR menjadi pintu tambah/impor data anggota; Manager Tim hanya membaca direktori bersama untuk tugas.
- [x] Hapus form tambah Manager dan undang karyawan baru dari Pengaturan; Akses anggota hanya mengubah akses anggota terdaftar, tanpa mengubah employmentType.
- [x] Penyiapan awal Manager memakai periode/direktori HR, tanpa impor atau undangan baru.
- [x] Hapus edit nama/email/jabatan dari profil Manager; verifikasi kompetensi dan pengingat kelengkapan tetap tersedia. Bersihkan helper lama yang mencampur akses dengan hubungan kerja.
- [x] HR membedakan daftarkan/ubah anggota dan menjelaskan data bersama; istilah jabatan terpisah dari akses aplikasi.
- [x] Test (305), typecheck, lint, Knip, build dan diff check lulus. Browser Chrome: HR mendaftarkan freelance, Manager melihat record yang sama; mengubah akses Manager→Pekerja mempertahankan employmentType; HR mengubah jabatan dan mengimpor anggota lalu Manager melihat perubahan tanpa duplikasi. Tim, profil, Pengaturan dan penyiapan Manager tidak menawarkan pembuatan/edit identitas kepegawaian. HR diuji pada 1440/768/375/320px; screenshot ditinjau, detector kosong, tanpa page error. Seluruh fixture berada pada sesi browser terisolasi. RBAC server CRUD direktori masih kontrak BE, bukan klaim fitur backend selesai.

## Ringkasan Tim dan jumlah tabel - 5 Desember 2026
- [x] Ringkasan menjadi Anggota tim, Jam tersedia terisi, Jam tersedia belum diisi; deskripsi berukuran terbatas tanpa daftar peran/nama yang memanjang.
- [x] Hapus klaim terverifikasi karena indikator hanya memeriksa availableHours; rincian tetap pada tabel/filter yang ada.
- [x] Hapus hitungan kedua di bawah tabel; pager menjadi satu sumber informasi rentang dan jumlah hasil.
- [x] Test (305), typecheck, lint, Knip, build dan diff check lulus. Chrome 1440/768/375/320px: 23 anggota awal dan fixture terisolasi 123 anggota dengan nama/peran panjang, kartu tidak overflow dan tinggi desktop tetap; angka sesuai data, filter belum diisi menampilkan dua anggota awal, paginasi halaman kedua benar, hanya satu hitungan rentang tampil. Screenshot desktop/ponsel ditinjau; detector tidak menemukan antipola pada Team; tanpa page error. Fixture tidak mengubah data pengguna.

## Presisi panah submenu - 5 Desember 2026
- [x] Tambatkan semua panah 12px dari tepi kanan dan tengah vertikal pada komponen bersama, dengan ruang label terpisah.
- [x] Browser Chrome 1440/768/375/320px: keenam panah berjarak tepat 12px dari kanan dengan pusat vertikal sejajar (toleransi 0,2px), sebelum/sesudah membuka dan menutup submenu. Rel ringkas tetap menyembunyikan panah. Screenshot desktop/ponsel ditinjau, tanpa page error. Test (305), typecheck, lint, Knip, build dan diff check lulus; detector hanya memunculkan temuan CSS yang sudah ada.

## Rapikan menu langsung dan panah ringkas - 5 Desember 2026
- [x] Hapus pembungkus Lainnya dan CSS/ikon terkait; Laporan dampak serta Pengaturan langsung pada grup Ruang kerja.
- [x] Sembunyikan panah submenu ketika sidebar ringkas; tetap tampil saat hover/fokus keyboard dan pada drawer ponsel.
- [x] Test (305), typecheck, lint, Knip, build dan diff check lulus. Browser Chrome empat peran: tidak ada pembungkus Lainnya; Laporan dampak/Pengaturan dapat dibuka langsung; panah hilang pada rel ringkas dan terlihat saat hover/fokus serta di drawer. Desktop/tablet/ponsel, reduced motion, dan tablet sentuh lulus tanpa page error. Screenshot ditinjau; tes navigasi mendeteksi mutasi penghilangan menu laporan. Review mencakup kebenaran, kesederhanaan, akses peran dan CSS bersama. Pull origin/hadooyy tidak membawa perubahan; hasil push/merge dicatat pada laporan Git sesi ini.

## Sidebar hover semua peran - 5 Desember 2026
- [x] Ikuti pola Milkgraph: rel ikon 76px melebar menjadi 264px saat hover atau fokus keyboard, dengan CSS tanpa state/tombol manual.
- [x] Hapus tombol ciutkan, handler/state, impor ikon, CSS desktop-toggle dan cabang auto-sidebar lama. Desktop sentuh menampilkan sidebar lengkap; ponsel tetap drawer.
- [x] Test (305), typecheck, lint, Knip, build dan diff check lulus. Chrome empat peran: lebar 76→264px saat hover, kembali saat keluar, tetap terbuka selama fokus keyboard di dalam; tombol manual/perluas tidak ada. Desktop 1440px, tablet 768px, ponsel 375/320px, reduced motion serta tablet sentuh 1024px lulus tanpa page error. Screenshot terbuka/ringkas/ponsel ditinjau; navigasi submenu Manager dan Hub peran lain tetap berfungsi. Cache CSS dev lama dimuat ulang. Detector menandai transisi lebar yang sengaja mengikuti pola Milkgraph; peringatan lainnya berasal dari CSS lama.

## Hapus perluas area konten semua peran - 5 Desember 2026
- [x] Hapus tombol perluas konten, state, handler, impor ikon dan CSS khususnya dari shell bersama.
- [x] Seluruh pemeriksaan kode dan browser empat peran lulus bersama verifikasi sidebar hover; simbol, state, handler dan aturan CSS perluas konten tidak lagi ada pada shell.

## Panah submenu semua peran - 5 Desember 2026
- [x] Tombol induk dengan panah, buka/tutup mandiri, status aksesibel dan animasi memakai komponen bersama.
- [x] Test (305), typecheck, lint, Knip, build dan diff check lulus. Browser Chrome: klik/Enter/Space membuka dan menutup tanpa pindah URL; cabang aktif otomatis terbuka pada rute baru; aria-controls unik pada sidebar/drawer, cabang tertutup inert. Desktop 1440px, sidebar ringkas, tablet 768px, ponsel 375/320px dan reduced motion lulus; empat peran tetap dapat bernavigasi tanpa page error. Screenshot desktop/ponsel ditinjau. Detector Impeccable hanya menandai aturan CSS lama di luar perubahan submenu.

## Permintaan pekerjaan di menu Pekerjaan - 5 Desember 2026
- [x] Pindahkan permintaan Manager dari Lainnya ke submenu Pekerjaan, dengan Daftar pekerjaan sebagai pintasan daftar.
- [x] Induk Pekerjaan aktif saat membuka /permintaan; rute dan akses peran lain dipertahankan.
- [x] Pemeriksaan kode di atas lulus. Browser: cabang Pekerjaan berisi Daftar pekerjaan dan Permintaan pekerjaan; saat /permintaan terbuka, induk Pekerjaan serta anaknya aktif. Navigasi desktop/ponsel dan menu HR/Karyawan/Freelance lulus tanpa page error.

## Koreksi penempatan anggota hanya HR — 5 Desember 2026
Menggantikan rancangan Tambahkan ke tim pada Manager dan revisi dropdown sebelumnya.
- [x] Hapus tombol, dialog, CSS, API dan daftar pool penempatan Manager. Penempatan awal dan perpindahan hanya HR melalui direktori bersama.
- [x] Tolak aksi placeMembers selain HR di state frontend dan endpoint server; endpoint Manager lama dihapus. Identitas anggota tetap sama setelah dipindah.
- [x] Frontend test, typecheck, lint, Knip dan build lulus. Backend 56 test, Django check dan pemeriksaan migrasi lulus; diff check bersih. Uji Chrome terisolasi: HR daftarkan anggota tanpa tim → tidak terlihat Manager → HR tempatkan → Manager melihat record yang sama tanpa kontrol penempatan; penugasan tim sendiri lulus dan tugas asing ditolak. HR mengganti tanggung jawab tim → Manager lama dicabut dan Manager baru mendapat akses. Desktop 1440px/tablet 768px/ponsel 375 dan 320px tanpa overflow atau page error; screenshot desktop/ponsel ditinjau. Tes server membuktikan Manager/pekerja ditolak, rute Manager lama 404 dan ID tidak sah tidak menghasilkan perpindahan sebagian.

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

### Sinkronisasi revisi HR dan Manajer

- [x] Gabungkan `fff38aa` dari `hadooyy` dan `dewa` pada `3fcc1a7`. Kelola cuti tersedia di Inbox & permintaan untuk HR dan Beban kerja untuk Manajer. Inbox mempertahankan pengajuan umum dan menampilkan panel bantuan tugas.
- [x] Verifikasi 322 tes, typecheck, lint, Knip, build Turbopack mode demo dan diff check. Chromium memeriksa keputusan cuti HR lalu Manajer, tautan lama, tab HR pada 375 piksel, serta tindak lanjut bantuan pada tugas asal.
- [ ] Satukan hitungan tindakan Dashboard dan Inbox, cakup pendamping aktif dalam dampak cuti, dan verifikasi kontrak API serta akses lintas peran. [Riwayat navigasi HR](HR-NAVIGATION-EVOLUTION.md)

### Submenu Performa & pengembangan dan visual tindak lanjut HR

- [x] Pindahkan dua halaman dari tab ke submenu dan teruskan bulan pada perpindahan. Commit `fe1e9d9`.
- [x] Tampilkan kartu cakupan divisi dengan rincian kontribusi. Commit `9ff40de`.
- [x] Hubungkan diagram status, pencarian, filter divisi, linimasa individu, dan tautan langsung ke bukti. Commit `be661b4` dan `e5c71d0`.
- [x] Uji alur Mutu dan Gita pada tiga ukuran layar, data API yang belum tersedia dengan respons uji, dan pemeriksaan frontend. [Evaluasi](HR-DEVELOPMENT-EVALUATION.md) · [Mapping](HR-DEVELOPMENT-MAPPING.md)

### Penyusunan rencana pengembangan SDM

- [x] Popup individu dan divisi, pendekatan manual atau simulasi Jev, simulasi kesepakatan dan proyeksi cakupan.
- [ ] Backend mempersistenkan siklus, versi, keputusan dan bukti per aktor. Tim AI menyediakan adaptor pembacaan kebutuhan. [Urutan integrasi dan uji terima](HR-DEVELOPMENT-HANDOFF.md)

- [x] Pindahkan onboarding 30/60/90 ke popup di Pengembangan, letakkan tombol entri HR di atas, dan hubungkan **Sarankan pendekatan** ke pemilihan dukungan dan opsi praktik.

- [x] Samakan tampilan daftar Pengembangan Individu dengan tabel Anggota dan ringkas tombol aksi menjadi kapsul berwarna.

- [x] Rapikan kartu onboarding dan batasi ke Individu. Tambahkan jenis rencana kompetensi atau karier, aturan cakupan karyawan terverifikasi untuk target baru, dan bukti catatan praktik karier.

- [x] Ringkas kartu pendekatan, tambahkan Bantu isi untuk kolom kosong, serta tampilkan cakupan divisi dan tahapan individu secara visual.

### Collaboration Hub responsif · 5 Desember 2026

- [x] Header per peran, filter cepat, popover desktop dan panel bawah ponsel. Pola interaksi diadaptasi dari Origin UI Filters dan Wensity Drawer di 21st.dev dengan komponen serta token PANTARA.
- [x] Uji browser demo pada 375 × 812 dan 1440 × 812 untuk empat peran. Seluruh kartu pertama muat pada layar ponsel. Tepi bawah kartu pertama HR sekitar 613 px, Manager 712 px, Karyawan dan Freelance 587 px.
- [x] Uji filter, pembatalan dengan Escape dan pemulihan fokus, hasil pencarian kosong, undangan tamu HR, audiens pengumuman, tinjauan Manager, diskusi dan kembali ke Hub, serta pembaruan progres Karyawan dan Freelance. Papan proyek dan tugas lintas pekerjaan tetap dapat dibuka.
- [x] Lulus 335 tes, TypeScript, ESLint, Knip dan build produksi frontend pada mode data demo.

### Popup aktivitas dan diskusi Hub

- [x] Kelola peserta berada di ujung kanan baris departemen. Aktivitas terakhir membuka dialog dan mendukung tautan lama.
- [x] Browser demo memverifikasi ringkasan HR serta pengiriman komentar dari kartu Manager, Karyawan dan Freelance. Kejadian komentar membuka diskusi di dialog yang sama. Escape dan Kembali ke aktivitas mengembalikan fokus.
- [x] Komentar panjang dengan mention teruji pada lebar 375 px. Tes izin mencakup anggota yang ditandai, peserta lain dan HR.

### Sinkronisasi dewa → hadooyy → main — 5 Desember 2026
- [x] Gabungkan pembaruan HR dan Collaboration Hub dari origin/hadooyy (9547300) dengan batas penempatan khusus HR dan scope penugasan Manager; pertahankan kedua rangkaian perubahan saat menyelesaikan konflik.
- [x] Hasil gabungan lulus test, typecheck, lint, Knip dan build frontend; 56 test backend, Django check, pemeriksaan migrasi dan diff check lulus. Browser Chrome memverifikasi alur HR → tim Manager, pencabutan scope dan regresi penugasan; smoke halaman HR/Hub pada empat peran tanpa page error atau overflow.

### Header Hub dan istilah divisi — 5 Desember 2026
- [x] Audit sumber data Hub: pengelompokan mengikuti divisi, sedangkan tim merupakan kelompok di dalam divisi. Label Departemen diganti Divisi, tanpa mengubah ID atau kontrak backend.
- [x] Susun ulang header memakai PageHeading, kontrol divisi kiri, aksi peserta sekunder dan Buat tugas primary di kanan; tab dan aktivitas dipisah dari konteks. Hapus lapisan CSS header lama yang saling menimpa.
- [x] Test, typecheck, lint, Knip, build dan diff check lulus; detector Impeccable tanpa temuan. Chrome empat peran pada 1440/768/375/320 px: pemilih divisi, popup/pencarian peserta, Escape dan fokus kembali, tab, aktivitas dan tautan Buat tugas lulus tanpa page error atau overflow. Screenshot desktop/ponsel ditinjau lalu pesan kosong diselaraskan menjadi divisi. Regresi alur inti penugasan tim sendiri, penolakan tugas asing, penempatan HR dan pencabutan akses Manager lulus. Tes domain membuktikan dua tim dalam satu divisi menghasilkan satu Hub.

### Satu divisi per Manager, tim dikelola Manager — 5 Desember 2026
Menggantikan kebijakan penempatan khusus HR sebelumnya sesuai koreksi pengguna terbaru.
- [x] HR menentukan divisi dan satu Manager per divisi; seorang Manager hanya memegang satu divisi. HR tetap mendaftarkan anggota dan memindahkan mereka antar divisi.
- [x] Manager membuat/mengubah nama tim dan menempatkan anggota terdaftar dari divisinya ke tim divisi yang sama. Anggota tanpa tim tetapi sudah berdivisi dapat dipilih. Tidak dapat mengambil anggota divisi lain atau anggota tanpa divisi.
- [x] Data lama diadaptasi tanpa reset anggota/tugas: migrasi snapshot frontend menggabungkan grant per tim ke divisi pertama, mempertahankan nama tim; migrasi Django 0007 mempertahankan ID Team/Member/Task, menjadikan nama Team legacy sebagai nama divisi awal (schema legacy belum menyimpan divisi). Hak multi-divisi lama tidak diwariskan; HR meninjau divisi tanpa Manager. Tidak menebak hubungan organisasi dari nama profesi/AI.
- [x] Frontend test, typecheck, lint, Knip, build dan diff check lulus. Backend 62 tes, Django check serta makemigrations --check lulus. Migrasi 0007 diterapkan lokal sesudah backup SQLite; seluruh ID tim, anggota, tugas dan penugasan sebelum/sesudah sama. Test migrasi terisolasi juga membuktikan grant lama tidak menjadi akses multi-divisi.
- [x] Chrome: satu divisi pada Hub meski URL dept asing, buat/rename tim kosong, penempatan anggota sama divisi tanpa duplikasi/perubahan tugas, dialog 1440/768/375/320 px tanpa overflow, alur simulasi → penetapan, HR lepas/transfer Manager divisi → akses lama dicabut. Karyawan/Freelance tidak memiliki kontrol Manager. Sesi lama dimigrasi tanpa reset ID; nama tim duplikat menampilkan error inline; profil/kapasitas divisi asing tidak tampil. Screenshot dialog desktop/ponsel ditinjau; detector Impeccable tanpa temuan. Request lintas divisi, grant ganda, tim duplikat dan endpoint alternatif diverifikasi pada server.

### Kanvas per pekerjaan — 5–6 Desember 2026
- [x] Editor, tab pekerjaan dan tautan lintas peran sesuai PROJECT-CANVAS.md; sumber publik resmi Infinite Canvas (21st.dev/xevrion) dan Dock React Bits diadaptasi, lisensi disertakan tanpa dependency baru. Toolbar mengambang bawah tengah, galeri 16 bentuk/garis/panah, pena beberapa goresan dalam satu objek, ketik langsung pada kanvas/klik dua kali/Enter, empat pilihan font, ukuran, tebal/miring/perataan.
- [x] Penyimpanan IndexedDB/API, pemeriksaan izin dan revisi, geometri, history serta kartu tugas hidup. Endpoint GET/PUT canvas dan migrasi work.0005 diterapkan lokal setelah backup SQLite; ID tim/anggota/pekerjaan/tugas/penugasan tetap sama. API memvalidasi bentuk, font, path, gambar dan referensi tugas; konflik revisi 409 tidak menimpa isi.
- [x] 60 berkas tes frontend, typecheck, lint, Knip, build dan diff check lulus; 69 tes backend, Django check dan makemigrations --check lulus. Chrome: bentuk/panah, pena berdekatan menjadi satu objek, ketik langsung/klik dua kali/font, undo/redo, kartu tugas/gambar unggahan, simpan/reload dan layout 1440/768/375/320 px. Karyawan mengedit/menyimpan, keyboard Dock/Enter, resize/rotasi dan paste teks; Freelance pendamping memakai dokumen sama, nonpeserta/Manager divisi lain ditolak dan HR hanya baca. Screenshot desktop/ponsel ditinjau, teks terpotong akibat font besar dan susunan tombol ponsel diperbaiki; detector Impeccable tanpa temuan. Regresi inti simulasi → penetapan dan perubahan divisi oleh HR tetap lulus. Kolaborasi real time belum termasuk.

## Rapikan tampilan Hub, Kerja saya, dan Akun - 5 Desember 2026
- [x] Hub: judul "Collaboration Hub", panel tugas departemen dengan filter empat kolom berlabel jelas, pencarian tidak lagi kehilangan ketikan cepat (state lokal + debounce URL), pesan kosong dengan aksi hapus filter, dan default "sembunyikan kolom kosong" pada papan departemen.
- [x] Papan departemen mengikuti kotak Pantara: panel putih dengan border dan shadow yang sama seperti kartu lain (radius 24px), lane abu muda radius 16px dengan shadow tipis, dan kartu tugas radius 10px dengan shadow tipis agar tidak menyatu. Lebar lane mengisi panel (prop `fill` pada Kanban) dan tingginya seragam.
- [x] Panel Tugas departemen memakai animasi masuk yang sama dengan kotak lain (560ms, rise-in design token `var(--spring)`); keyframes lokal `board-panel-in` dipakai karena CSS Module tidak bisa merujuk keyframes global lewat shorthand, dan reduced motion tetap mematikan animasi.
- [x] Ukuran teks Hub dinaikkan: judul kartu 15px, metadata 13px, tab 14px, isi pengumuman 16px; label filter 14px dan 16px pada ponsel.
- [x] CSS papan tugas dikembalikan ke keadaan sebelum percobaan box (tanpa capt pan tinggi/kolom scroll) agar papan Tugas tidak berubah; perubahan Hub dibatasi pada modul Hub.
- [x] Kerja saya: kartu tenggat mengisi lebar kartu induk lewat grid auto-fit, ukuran teks keputusan 14px/16px ponsel, dan tabel Profil kerja memakai kolom 30/44/16/10 persen dengan teks 14px.
- [x] Akun: halaman dipisah menjadi Identitas akun, Keamanan, dan Preferensi notifikasi; mode mock menampilkan data tetap tanpa simpan palsu, dan Profil kerja ditautkan terpisah.
- [x] Shell: modal profil ringkas (identitas, Akun saya, Notifikasi, Keluar) dan popover notifikasi dengan tautan ke halaman penuh.
- [x] Typecheck dan build sempat gagal karena `vis-network` hilang dari node_modules meski tercatat di package.json/package-lock; dipulihkan dengan `npm install` (tanpa perubahan package.json/lock) sehingga typecheck dan build lulus.
- [x] Test (309), lint, Knip dan diff check lulus. Browser mock 1440/768/375: Hub, Kerja saya, Profil kerja, Akun dan modal shell tanpa overflow; filter, tab, dan tautan akun diperiksa. Backend tidak disentuh.

## Gabung Profil kerja ke Akun - 5 Desember 2026
- [x] Halaman /akun memuat empat bagian berurutan: Identitas akun, Keamanan, Keahlian dan minat, lalu Preferensi notifikasi. Profil kerja tidak lagi menjadi halaman terpisah.
- [x] Menu sidebar karyawan/freelance berubah dari "Profil kerja saya" menjadi "Akun" dan menunjuk /akun; label halaman serta judul dokumen ikut "Akun".
- [x] /saya/profil dipertahankan sebagai pengalihan ke /akun agar tautan lama tetap bekerja; entri rute Profil kerja dihapus dari peta halaman.
- [x] Modal profil di shell: hapus tautan "Akun saya", tambah deskripsi singkat pengguna (peran, divisi, jenis hubungan kerja, jumlah tugas aktif).
- [x] Ukuran teks halaman Akun dinaikkan: keterangan 14px, judul preferensi 15px, dan 16px pada ponsel.
- [x] Tata letak Akun dibuat berdampingan: Identitas | Keamanan pada baris pertama, Keahlian dan minat | Preferensi notifikasi pada baris kedua (grid 1.65fr/1fr, satu kolom di bawah 1180px). Tabel keahlian menampilkan 6 baris per halaman sehingga tinggi halaman turun dari 1580px ke 1312px pada viewport 1440x900.
- [x] Modal profil memakai daftar dua kolom (Peran, Divisi, Status kerja, Tugas aktif) dengan label 13px dan nilai 15px, menggantikan satu kalimat bertitik yang sulit dibaca.
- [x] Halaman Akun tidak lagi dibatasi 1180px sehingga kartu mengisi lebar konten (Identitas 730px + Keamanan 664px pada viewport 1790px).
- [x] Test (310), typecheck, lint, Knip dan diff check lulus.

## Menu Kerja bertingkat dan hapus tombol kembali - 5 Desember 2026
- [x] Sidebar karyawan/freelance: menu induk "Kerja" berisi submenu Kerja saya, Ketersediaan saya, dan Pengajuan cuti; Collaboration Hub, Permintaan pekerjaan, dan Akun tetap di tingkat atas. Enam item datar menjadi empat.
- [x] PAGES menerima `navLabel` opsional agar label menu induk ("Kerja") berbeda dari judul halaman ("Kerja saya"); judul dokumen dan heading tidak berubah.
- [x] Tombol kembali global (`.back-link` "Kembali ke ...") dihapus dari shell beserta komponen `BackLink`, impor `ChevronLeft`/`useSearchParams`, dan pemakaiannya di `main`. Kelas `.back-link` dipertahankan karena masih dipakai `group-performance`.
- [x] Test (311), typecheck, lint, Knip dan diff check lulus. Browser 1440: menu Kerja terbuka pada /saya, /saya/ketersediaan, /saya/cuti dengan anak yang tepat aktif, tertutup di /hub; tidak ada `.back-link` pada /akun, /saya, /hub, /saya/cuti, /notifikasi.

## Keterbacaan judul halaman dan kartu Tugas berjalan - 5 Desember 2026
- [x] Breadcrumb 12px menjadi 13px (12px di tablet), subjudul PageHeading 13px menjadi 15px sehingga keterangan halaman mudah dibaca.
- [x] Kartu "Tugas berjalan" ditata ulang: judul 16px tebal, tenggat/sisa jam 13px, lalu tombol di baris sendiri (bukan berebut lebar dengan judul) agar judul tidak terpotong menjadi empat baris.
- [x] Tombol baris pada kartu itu naik dari 11px/32px menjadi 13px/36px dengan latar putih dan garis tepi; 14px/44px pada layar sentuh. Hover memakai accent-soft dengan garis tepi primary.
- [x] Test, typecheck, lint, Knip dan build lulus. Browser 1440: judul "Integrasi webhook notifikasi WhatsApp" satu baris, empat tombol terbaca, subjudul 15px, breadcrumb 13px, tanpa overflow.

## Edit profil di Akun dan tombol Edit pada modal - 5 Desember 2026
- [x] Kartu Identitas akun punya tombol "Edit profil" yang membuka form Nama akun + Jabatan (mode mock), dengan tombol Batal dan Simpan identitas serta banner "Identitas tersimpan".
- [x] Simpan di mode mock memakai `upsertMember` ke data anggota sehingga nama dan jabatan langsung terpakai di halaman Akun, modal profil, dan footer sidebar. Email dan peran akses tetap read-only karena diatur HR.
- [x] Modal profil shell mendapat tautan "Edit profil" menuju `/akun?edit=1`; halaman membaca `searchParams` di server dan meneruskan `initialEdit` sehingga form langsung terbuka tanpa setState di effect.
- [x] Test (311), typecheck, lint, Knip dan build lulus. Browser 1440: simpan "Bima P. Nugraha"/"Backend Engineer" memperbarui kartu, banner, footer sidebar, dan modal; tautan Edit profil dari modal membuka /akun?edit=1 dengan form terisi.

## Freelance lebih fleksibel: perpanjangan tenggat dan tambahan jam - 5 Desember 2026
- [x] `canRequestDeadline` menerima peran freelance selain karyawan, dengan syarat yang sama: pemilik tugas, status berjalan, bukan tahap tinjauan, dan belum ada pengajuan menunggu.
- [x] `canRequestExtraTime` tidak lagi menolak freelancer; aturan jendela Senin-Jumat 15.00-17.00, bukan hari cuti, dan satu pengajuan aktif tetap berlaku sama untuk kedua jenis hubungan kerja.
- [x] Catatan "Pengajuan tambahan jam tersedia..." kini tampil untuk semua anggota, termasuk freelance, dan petunjuk pada tawaran yang menunggu jawaban juga tampil untuk freelance.
- [x] `docs/CORPORATE-FIRST.md` diperbarui: freelancer memakai aturan tambahan jam yang sama dan dapat mengajukan perpanjangan tenggat, di samping menolak tawaran.
- [x] Test (312), typecheck, lint, Knip dan build lulus. Browser 1440: akun freelance Hana membuka modal "Ajukan perpanjangan tenggat" dan melihat tautan Ajukan perpanjangan pada kartu Tugas berjalan serta catatan tambahan jam; karyawan tidak berubah.

## Hapus pengajuan cuti untuk freelance - 5 Desember 2026
- [x] Sub-menu "Pengajuan cuti" hanya tampil untuk karyawan: `SUBNAV` item punya `roles`, dan `subnavFor(role, href)` menyaringnya di sidebar desktop dan drawer ponsel.
- [x] `canAccess` menolak `/saya/cuti` untuk freelance sehingga URL langsung diarahkan ke 403.
- [x] Halaman Ketersediaan hanya menampilkan tombol "Ajukan cuti" dan baris pengajuan menunggu untuk karyawan; notifikasi hasil cuti hanya dibuat untuk akun karyawan.
- [x] Test (313), typecheck, lint, Knip dan build lulus. Browser 1440 akun freelance: menu Kerja hanya berisi Kerja saya dan Ketersediaan saya, tombol Ajukan cuti tidak ada, /saya/cuti mengalihkan ke /403; akun karyawan tetap melihat Pengajuan cuti.
### Gabungan Hub, Akun, dan alur anggota — 5 Desember 2026

- [x] Gabungkan pekerjaan lokal dengan `hadooyy`: Hub memakai HubBoard di dalam panel, Kanban menerima `fill` bersama `compactHub`, dan sidebar menyaring submenu per peran.
- [x] Selesaikan lima konflik (nav, app-shell, kanban, department-hub, 04-TODO); aturan CSS yang tidak terpakai dihapus.
- [x] Verifikasi 354 tes, typecheck, lint, Knip, dan build; Chromium memeriksa Hub, Kerja, Akun, cuti karyawan, dan 403 freelance.
