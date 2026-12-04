# Audit ulang frontend HR · 4 Desember 2026

Audit berangkat dari grafik Dashboard HR pada `cff0235` dan penyelarasan penilaian pada `64a0854`. Pengujian menggunakan Chromium di localhost dengan data demo. Pengajuan umum, pengajuan cuti, dan satu ketersediaan kosong ditambahkan sementara di sesi pengujian untuk memeriksa tujuan tautan.

| Area | Hasil |
| --- | --- |
| Dashboard dan Inbox | Kartu pengajuan membuka Perlu ditindaklanjuti. Pengajuan umum yang sudah selesai tidak masuk filter. Tautan pengajuan membuka detail yang sesuai. Tautan cuti menggulir dan memindahkan fokus ke baris pengajuan. |
| Anggota dan Tim & Divisi | Profil belum lengkap membuka daftar anggota terfilter. Komposisi divisi membuka divisi terkait. Tautan hapus filter tersedia pada halaman tujuan. |
| Riwayat & Performa | Pilihan Juli pada Dashboard meneruskan bulan dan status ke laporan. Pada tren Divisi, titik Juli dapat dipilih dengan keyboard. Kembali dari rincian penyusun nilai Juli mengembalikan laporan September, termasuk setelah muat ulang. Detail tim dari tautan lama tetap terbuka. |
| Kontrak dan pengembangan | Draf Hana dan draf pengembangan Bima tersimpan setelah muat ulang tab. Segmen keterlambatan Mutu membuka satu baris tugas. Tampilan target menunjukkan satu anggota tambahan diperlukan untuk mencapai target dua anggota. |

Alur utama lulus di 375, 768, dan 1440 piksel tanpa luapan horizontal atau galat JavaScript di halaman yang diperiksa. Pemeriksaan Mutu dan tautan lama dijalankan pada 1440 piksel. Tangkapan Dashboard, Inbox, Riwayat, dan Kontrak tersedia di `/tmp/pantara-hr-audit`. Pemeriksaan otomatis mencakup pembeda nilai 0% dengan data kosong, penghitungan tugas unik, serta URL kembali ke bulan asal. Sebanyak 256 tes dari 45 file lulus. Typecheck, lint, Knip, build Turbopack mode demo, dan diff check juga lulus.

Grafik historis menggunakan daftar anggota dan penempatan saat ini. Draf mode demo berlaku dalam sesi tab. Pengujian interaksi dilakukan di Chromium dengan data demo.

## Saran berikutnya

1. **Prioritaskan kontrak yang mendekati akhir** · dampak tinggi, usaha kecil. Di daftar Tinjauan kontrak, tampilkan kontrak bertanggal akhir terdekat di atas. Sediakan filter 30 hari dan kelompok tanggal belum diisi, menggunakan data profil yang ada.
2. **Tampilkan status draf pengembangan sebelum masuk ke detail** · dampak sedang, usaha kecil. Tampilkan tanggal tinjauan dan status draf pada kartu anggota atau divisi. HR bisa melihat rencana mana yang perlu dibuka kembali dari daftar.
3. **Ringkas tampilan grafik di ponsel** · dampak sedang, usaha sedang. Dashboard sudah mudah ditelusuri melalui tautan, tetapi empat panel membuat halaman panjang di 375 piksel. Uji apakah menampilkan ringkasan bulan terpilih terlebih dahulu dan membuka tren enam bulan sesuai kebutuhan mempercepat akses ke tindak lanjut.
