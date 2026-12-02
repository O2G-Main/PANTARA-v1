# Audit UI/UX aplikasi — 2 Desember 2026

Permintaan: rapikan inkonsistensi desain dan spacing, termasuk dialog konteks profil, dengan mempertahankan gaya PANTARA di `08-DESIGN.md`. Audit memakai Impeccable, dua penilaian independen, pemeriksaan kode, dan Chromium lokal. Tidak ada dependency, model data, atau rumus rekomendasi baru.

## Temuan dan perbaikan

| Temuan awal | Hasil perbaikan |
|---|---|
| Header dialog terlihat seperti bidang putih terpisah; judul ikut area gulir | Satu permukaan solid bertoken, header terpisah dari body bergulir, judul terhubung dengan nama aksesibel dialog |
| Teks, bidang formulir dan kelompok kartu terlalu berdekatan | Jarak antarkelompok 20px, bidang formulir 16px, judul–penjelasan 8px; padding dialog konsisten tanpa memperbesar kartu |
| Kontrol kecil dan font input ponsel terlalu kecil | Kontrol terkait minimal 44px pada layar kecil; input ponsel 16px; pemicu combobox 44px |
| Warna status HR dan beberapa bidang berbeda dari komponen bersama | Gunakan token status, kelas input, label dan tombol aplikasi yang sama |
| Aksi Arsipkan sebenarnya menghapus; tanpa konfirmasi | Label Hapus proyek/Hapus tugas menyebut akibat sebenarnya, dialog konfirmasi bersama dengan fokus Batal, proyek berisi tugas dilindungi |
| Aksi Pilih penerima masih menuju pemeriksaan kebutuhan | Label Periksa kebutuhan sebelum konfirmasi, Pilih penerima sesudahnya; istilah Penanggung jawab konsisten |
| Graf profil ponsel mendahului bukti yang lebih mudah dibaca | Rincian profil menjadi tampilan awal; Graf hubungan dapat dibuka, memilih simpul kembali ke rincian |
| Banyak kartu kategori kosong menggeser pekerjaan karyawan | Hanya kategori berisi pekerjaan menjadi kartu; kategori kosong diringkas |
| Penarikan pengumuman memakai konfirmasi browser yang berbeda | Dialog bersama dengan perilaku batal dan konfirmasi yang konsisten |

Gaya tetap memakai palet teal, tipografi, ikon Lucide, tombol pill, bentuk kartu, dan shell aplikasi yang sudah ada. Aturan dialog solid dan ukuran kontrol sentuh diperjelas di `08-DESIGN.md`; lapisan kaca topbar/menu tetap mengikuti panduan. Tidak ada perubahan pada area landing.

## Bukti verifikasi

- Test Vitest, build produksi, TypeScript, ESLint, Knip dan `git diff --check` lulus. Detector Impeccable pada `frontend/src/components` menghasilkan `[]`.
- 45 kombinasi halaman dan viewport: 15 konteks rute/peran pada lebar 375, 768 dan 1440px. Meliputi Manager, HR, Karyawan dan Freelance. Tidak ditemukan overflow halaman atau event `pageerror`; kontrol dan font ponsel yang diperiksa memenuhi ukuran di atas.
- Rute mencakup dashboard, proyek, tugas, buat tugas, kandidat, kapasitas, tim, pengaturan, HR, anggota/inbox HR, pekerjaan saya, ketersediaan dan profil.
- Dialog diuji pada tiga ukuran: header tetap terlihat ketika body digulir, tombol tutup 44px, Esc/fokus kembali, dan perpindahan graf–rincian pada ponsel.
- Regresi alur inti: periksa kebutuhan → kandidat → simulasi → batal tanpa perubahan alokasi → tetapkan. Penugasan uji menambah alokasi Bima dari 16 menjadi 19 jam dan konsisten pada dashboard, tim serta kapasitas.
- Proyek/tugas sementara pada sesi browser terisolasi: membatalkan penghapusan mempertahankan data, konfirmasi menghapus fixture; proyek berisi tugas tidak dapat dihapus. Pengumuman sementara juga lulus batal dan konfirmasi penarikan.
- Konteks kandidat diuji untuk tiga profil, hubungan graf, bukti hasil tugas, filter riwayat relevan/semua, dan mempertahankan halaman rekomendasi.

Artefak browser lokal berada di `%TEMP%`: `pantara-audit-b-post-browser.json`, `pantara-final-modal-375.png`, `pantara-final-modal-768.png`, dan `pantara-final-modal-1440.png`. Pengujian menggunakan data mock dengan sesi terisolasi.

## Batas pemeriksaan

Audit ini mencakup rute dan interaksi di atas, bukan setiap kemungkinan isi data atau sertifikasi aksesibilitas. Belum diuji pada perangkat sentuh fisik, pembaca layar, browser selain Chromium, atau backend nyata. Diagnostik development Next.js terpisah dari event runtime browser yang diperiksa. Tidak dibuat skor kualitas sesudah perbaikan yang belum diukur.

## Audit lanjutan pekerjaan umum (GW1)

Pengguna meminta seluruh rencana generalisasi beserta audit UX dan kepatuhan gaya. Skill Impeccable, Better Layout, Better Typography, Better Accessibility dan UI/UX Pro Max dipakai sebagai pemeriksaan yang saling melengkapi; desain produk tetap mengacu ke `08-DESIGN.md`. Dua penilaian independen dilakukan sebelum sintesis, masing-masing menggunakan browser terisolasi. Assessment A tidak melihat hasil detector B. Pertanyaan prioritas dilewati karena user sudah mengizinkan seluruh revisi.

Temuan awal meliputi pemformatan tanggal kosong operasional yang merusak dashboard, konteks/aksi tinjauan terkubur di editor, progress memakai tampilan browser bawaan, kolom papan ponsel sulit ditemukan, sisa istilah Proyek, checkbox bertumpuk, dan kontrol melampaui inset panel tinjauan. Perbaikan memakai penjagaan tanggal opsional, ringkasan konteks dan bukti hasil di atas, editor dalam disclosure, progress native bertoken, tombol lompat status beserta jumlah, label Pekerjaan, checkbox inline, dan pembatasan lebar/pembungkusan kontrol. Pemulihan cache dev dilakukan dengan memindahkan cache turunan, tanpa menghapus data sesi pengguna.

Assessment A tersimpan di `%TEMP%/pantara-general-design-a.md`, B di `%TEMP%/pantara-general-evidence-b.md`; detector source B menghasilkan `[]`. Penilaian awal A 24/40 adalah kondisi sebelum perbaikan, bukan nilai akhir. Peringatan browser tentang motif folder, animasi spring, truncation lembar folder dan indikator development ditinjau dalam konteks desain yang sudah disetujui; tidak dianggap bukti cacat dengan sendirinya. Skrip regresi tambahan: `pantara-general-flow.cjs`, `pantara-general-roles.cjs`, dan `pantara-general-core.cjs` di `%TEMP%`. Hasil akhir diselesaikan di `04-TODO.md` setelah seluruh verifikasi.

Tindak lanjut screenshot user (GW2): editor checklist/hasil menggunakan modal dan header ikon, bukan disclosure bawaan. Accordion pengaturan lebar dihapus; diganti tombol sekunder ringkas ke modal. Perbarui progres juga memakai modal dengan select native agar opsi tidak terpotong body dialog. Outline tombol/tautan/summary hanya aktif untuk fokus keyboard, tidak menyisakan bingkai hijau setelah klik mouse. Pemeriksaan membedakan `outline-style:none` (tidak dirender) dari angka `outline-width` computed browser; lebar computed sendiri bukan bukti garis terlihat. Skrip `pantara-general-polish.cjs` memeriksa tambah/centang checklist, edit hasil berulang dan pengaturan pada 1440/768/375. `pantara-focus-check.cjs` membuktikan fokus pointer tanpa outline dan fokus Tab 2px, serta kompatibilitas copy landing desktop/ponsel. Screenshot akhir: `%TEMP%/pantara-general-final-1440.png` dan `pantara-general-final-375.png`.
