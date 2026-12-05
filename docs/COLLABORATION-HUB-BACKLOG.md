# Usulan peningkatan Collaboration Hub

Hub saat ini menyediakan papan per departemen, filter, ringkasan tugas, diskusi dari kartu untuk pengguna berizin, aktivitas dalam popup, pengumuman organisasi, dan pengelolaan peserta. HR melihat ringkasan operasional. Daftar berikut adalah usulan pekerjaan lanjutan.

| Prioritas | Peningkatan | Kriteria penerimaan |
| --- | --- | --- |
| P0 | Verifikasi izin di mode API untuk kartu, komentar, mention, aktivitas dan pengelolaan peserta. Uji Manager, HR, PIC, anggota yang ditandai, peserta lain, dan akun di luar departemen. | API dan UI menampilkan tindakan yang sesuai. Data diskusi hanya dikembalikan kepada akun berizin. Perubahan peserta tercermin setelah muat ulang. |
| P0 | Uji alur gagal kirim komentar dan kondisi jaringan lambat. | Teks yang diketik tetap tersedia saat kirim gagal. Pengiriman ulang menambahkan satu komentar dan hitungan kartu sinkron. |
| P1 | Tambahkan pintasan dari kejadian aktivitas ke komentar spesifik. | Diskusi langsung menyorot komentar yang dipilih, dan kembali ke aktivitas memulihkan posisi daftar. Komentar yang sudah dihapus mendapat pesan yang bisa dipahami. |
| P1 | Tambahkan indikator tugas dengan diskusi belum dibaca setelah status baca disepakati dengan backend. | Setelah anggota membuka percakapan, indikator miliknya diperbarui dan konsisten pada tab atau sesi lain. |
| P1 | Permudah peninjauan peserta dengan informasi peran dan umpan balik saat akses berubah. | Manager atau HR dapat mencari berdasarkan nama dan peran, memahami sumber akses, serta melihat hasil penambahan atau pencabutan. |
| P2 | Uji daftar aktivitas dan papan pada departemen dengan volume tugas tinggi. | Waktu buka, pencarian, dan perpindahan tahap tetap responsif. Jika perlu, muat data bertahap dengan indikator yang jelas. |

Mulai dari verifikasi izin dan alur kirim komentar. Temuan kedua pengujian itu menentukan perubahan backend yang diperlukan sebelum menambah status baca atau tautan komentar.
