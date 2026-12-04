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
