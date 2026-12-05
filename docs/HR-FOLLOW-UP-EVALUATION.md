# Evaluasi tindak lanjut HR

Rangkaian implementasi merujuk pada [mapping hasil riset](HR-FOLLOW-UP-MAPPING.md). Pemeriksaan memakai Chromium di localhost dengan data demo. Skenario uji menyiapkan satu kontrak yang jatuh dalam 30 hari, satu jadwal tinjauan yang sudah lewat, dan satu pengajuan cuti di sesi browser pengujian.

| Area | Hasil evaluasi |
| --- | --- |
| Dashboard dan kontrak | Tautan dashboard membuka kontrak dalam 30 hari. Daftar dan grafik penilaian mengikuti filter tanggal yang sama. HR dapat membuka bukti, menyimpan draf dan kembali dengan bulan serta filter awal. Draf bertahan setelah muat ulang tab. |
| Pengembangan dan grafik | Jadwal dari Dashboard membuka periode asal rencana. Ringkasan bulan muncul sebelum rincian dashboard pada ponsel. Tren dapat dibuka dengan keyboard di 375 px dan langsung terlihat pada 768 serta 1440 px. |
| Inbox | Karyawan dapat mengirim pengajuan, HR meminta informasi, karyawan menjawab, lalu HR menutup pengajuan. Kasus yang menunggu pengirim keluar dari antrean HR. Pergantian akun dalam tab yang sama menyembunyikan pengajuan milik akun lain. Seluruh pilihan filter Inbox terlihat pada ponsel. Persetujuan cuti oleh HR tetap meneruskan pengajuan kepada manajer. |
| Onboarding | Tanggal tahap dihitung dari tanggal mulai. Status tahap serta isi rencana bertahan setelah muat ulang, bersama draf pengembangan bulan yang sama. |
| Regresi manajer | Tugas demo dengan kebutuhan yang sudah dikonfirmasi dapat dibuka dari kandidat, disimulasikan, lalu ditetapkan kepada Citra. |

Alur HR lulus di 375, 768, dan 1440 px tanpa luapan horizontal atau galat JavaScript pada skenario yang diperiksa. Tangkapan browser untuk dashboard, kontrak, Inbox, dan onboarding ada di `/tmp/pantara-hr-followup-audit`. Sebanyak 271 tes dari 49 file lulus. Typecheck, lint, Knip, build Turbopack mode demo, dan diff check lulus.

Tanggal antrean mengikuti hari workspace. Draf kontrak, pengembangan, prototipe percakapan Inbox, dan onboarding pada mode demo tersimpan di sesi tab. Pemeriksaan interaksi menggunakan data demo. Sinkronisasi lintas perangkat dan otorisasi produksi memerlukan dukungan backend.

## Saran tahap berikutnya

1. Tampilkan tombol **Lewati ke Tinjauan kontrak** pada detail anggota yang dibuka dari daftar kontrak. Bukti kerja tetap dekat dengan draf, sementara HR dapat berpindah langsung ke formulir saat sudah mengetahui kasusnya.
2. Saat jadwal pengembangan bertambah, batasi baris pada dashboard dan tambahkan tautan **Lihat semua jadwal** dengan pengurutan tanggal. Dengan begitu, panjang antrean tidak menenggelamkan ringkasan dashboard di ponsel.
3. Buat tampilan ringkas tiga tahap onboarding yang dapat dibuka satu per satu. Status tiap tahap saat ini dapat dipindai, tetapi isi tiga formulir membuat detail individu panjang pada layar kecil.
