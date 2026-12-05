# Evaluasi modul Pengembangan HR

Cakupan rilis mengikuti [mapping HR](HR-DEVELOPMENT-MAPPING.md). [Backlog](HR-DEVELOPMENT-BACKLOG.md) menyimpan kebutuhan pipeline rekrutmen, perubahan halaman Manajer dan Anggota, serta pekerjaan produksi.

| Skenario | Hasil |
| --- | --- |
| Dashboard → Pengembangan → Mutu → Gita | Navigasi dapat dimulai dengan keyboard. Rencana individu tertaut ke target Mutu untuk September. Tautan kembali membuka target dan periode yang sama. |
| Cakupan sebelum validasi | Mutu memiliki satu profil tercatat yang memenuhi level minimum dari target dua orang. Setelah Gita mengajukan tugas selesai sebagai bukti, cakupan masih 1/2. Dashboard membuka rencana yang menunggu validasi. |
| Bukti dikembalikan dan diajukan ulang | Alasan perbaikan muncul di riwayat. Gita bisa memakai bukti yang sama dengan catatan yang dilengkapi. Level Dasar tidak memenuhi target Mandiri. |
| Validasi dan muat ulang | Setelah simulasi validasi level Mandiri, cakupan menjadi 2/2 dan kontribusi bertambah satu. Rencana dan hasil tinjauan tetap tersedia setelah muat ulang. |
| Filter dan akses | Pencarian tanpa hasil menampilkan keadaan kosong. Akun karyawan yang membuka rute Pengembangan HR pada 1440 px dialihkan ke halaman akses ditolak. |
| Data lama dan tautan berubah | Uji otomatis mencakup rencana tanpa tautan, target hilang, anggota berpindah divisi, level target berubah, dan kontribusi yang tidak dihitung dua kali. |

Skenario utama lulus di Chromium pada 375, 768, dan 1440 piksel tanpa luapan horizontal maupun galat JavaScript yang tertangkap. Tangkapan cakupan awal, detail individu, dan cakupan akhir tersimpan di `/tmp/pantara-hr-development`. Sebanyak 273 tes dari 50 berkas lulus. Typecheck, lint, Knip, build Turbopack mode demo, dan diff check lulus.

## Batas dan temuan

- Cakupan awal dibekukan dari kompetensi yang tercatat di profil ketika rencana pertama ditautkan. Kontribusi baru berasal dari validasi simulasi. Keduanya ditampilkan terpisah dari progres rencana.
- Simulasi berlangsung di area HR dan tersimpan di sesi tab. Hasilnya tidak mengubah level profil anggota atau rekomendasi penugasan.
- Tautan lama yang mengandalkan nama divisi perlu ditinjau bila divisi berganti nama. Identitas divisi yang tetap dan validasi lintas akun direkam di backlog.

## Verifikasi submenu dan visual pengembangan · 4 Desember 2026

| Skenario | Hasil |
| --- | --- |
| Sidebar, drawer, bulan | Dari Dashboard, induk membuka Riwayat & performa dan submenu membuka Pengembangan. Pindah dari Pengembangan Agustus ke Performa mempertahankan Agustus. Kembali dan muat ulang memulihkan pencarian individu. |
| Target Mutu dan bukti Gita | Sebelum validasi cakupan 1 dari 2. Pengembalian, pengajuan ulang dan validasi level Mandiri menghasilkan 2 dari 2. Kontribusi tervalidasi membuka Gita di bagian Progres dan bukti. Dua pengajuan dan alasan perbaikan dapat ditelusuri di linimasa. |
| Filter individu | Pencarian Gita dan pilihan Mutu menyisakan satu anggota. Memilih segmen cincin atau legenda Tervalidasi memperlihatkan satu hasil. Menghapus filter status mempertahankan nama dan divisi. Pencarian tanpa hasil menampilkan keadaan kosong. |
| Cakupan dan data lama | Tes komponen membedakan data awal yang belum dicatat dari cakupan terukur nol serta memeriksa cakupan 3 dari target 2. Tes siklus memeriksa perubahan level target dan perpindahan divisi. |
| Data API | Browser dengan respons API uji menampilkan keterangan ketika bootstrap tidak memuat pengembangan. Respons dengan daftar draf kosong menampilkan divisi tanpa target dan akses ke rencana melalui Riwayat. Integrasi server produksi masih terbuka. |

Uji browser mode demo pada lebar 375, 768, dan 1440 piksel lulus, termasuk navigasi menggunakan Enter, pemulihan sesi setelah muat ulang, dan pemeriksaan luapan horizontal. Akses langsung oleh karyawan menuju halaman 403. Sebanyak 325 tes frontend dari 56 berkas, typecheck, ESLint, Knip, dan build Turbopack mode demo lulus.

## Evaluasi popup dan penyusunan sasaran · 4 Desember 2026

| Skenario yang diuji | Hasil |
| --- | --- |
| Finance, lebar 375 dan 1440 piksel | Dengan fixture sesi khusus Finance, HR menerbitkan target rekonsiliasi dua anggota dan memilih pendampingan. Target tercatat dengan cakupan awal satu. Popup individu dibuka dari Riwayat, aktivitas diisi manual dan proyeksi menunjukkan dua. |
| Mutu, lebar 768 piksel | HR membuat target tambahan Pengujian E2E, memilih kompetensi yang dibaca dari katalog, dan menautkan sasaran Gita ke target yang dimaksud. |
| Kesepakatan dan bukti | Pada ketiga lebar, masukan anggota dan kesepakatan manajer membuka praktik. Tugas selesai diajukan dan validasi level Mandiri menghasilkan cakupan dua dari dua. Membuka kontribusi di bulan Oktober menuju ID sasaran yang sama beserta bukti. |
| Beberapa sasaran dan batal | Pada desktop, menyimpan sasaran kedua memakai ID baru dalam siklus yang sama dan cakupan tetap dua. Pada ketiga lebar, Escape saat isian berubah meminta konfirmasi. Membuang perubahan mengembalikan fokus ke tombol pembuka. |
| Pembacaan kebutuhan | Tes fixture memeriksa opsi tunggal dan tiga opsi. Tes kasus lain mencakup tanpa dukungan, ambiguitas, hambatan izin, kompetensi aksesibilitas, respons kedaluwarsa, dan kegagalan pembacaan dengan jalur manual. |

Sebanyak 332 tes frontend dari 58 berkas lulus. Typecheck, ESLint, Knip, build Turbopack mode mock, dan pemeriksaan diff lulus. Uji Chromium memakai situs lokal hasil build. Tidak ditemukan luapan horizontal atau galat JavaScript pada perjalanan yang diuji. Integrasi Jev melalui jaringan, persistensi lintas akun dan notifikasi produksi masih menunggu tim layanan. [Handoff backend dan AI](HR-DEVELOPMENT-HANDOFF.md)

## Onboarding, kompetensi, dan karier · 5 Desember 2026

- Pada lebar 375, 768, dan 1440 piksel, judul hari ke-30/60/90 berada di dalam kartu tahap. Status tahap tersimpan setelah membuka kembali rencana. Tombol onboarding tersedia di Individu.
- Uji browser Finance memakai satu karyawan terverifikasi, satu karyawan dengan klaim, dan satu freelancer terverifikasi. Cakupan awal target baru adalah 1 dari 2 karyawan. Jumlah sasaran 3 ditolak. Bukti tugas dengan level minimum tervalidasi menambah cakupan menjadi 2 dari 2.
- Sasaran terkait mewarisi kompetensi dan level target. Sasaran kompetensi mandiri bisa disimpan dengan level berbeda. Rencana karier mendukung catatan hasil praktik, pengembalian, perbaikan, dan validasi. Draf divisi lama tetap bisa disunting.
- Sebanyak 335 tes frontend lulus. Typecheck, ESLint, Knip, build Turbopack mode demo, dan pemeriksaan diff lulus.
