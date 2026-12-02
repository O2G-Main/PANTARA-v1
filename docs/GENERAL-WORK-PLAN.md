# Pekerjaan umum — spesifikasi pelaksanaan 2 Desember 2026

Disetujui user melalui “eksekusi semua plan dari awal”, merujuk arahan lebih general dari IT/manajemen proyek dan percakapan lanjutannya. Perubahan ini memperluas M0 frontend mock; kontrak backend belum diperluas. Tidak menambah dependency, tidak commit/push/deploy.

## Struktur dan pengalaman

Ruang kerja organisasi → Pekerjaan (proyek, kegiatan, operasional) → tugas. Tugas juga dapat berdiri sendiri. Rute `/proyek` dipertahankan demi kompatibilitas, label menjadi Pekerjaan. Detail pekerjaan berisi ringkasan progres, papan/daftar/kalender dan anggota. UI mengikuti Bersama + Area Aplikasi `08-DESIGN.md`.

## Kriteria selesai

1. Pekerjaan dapat dibuat dengan jenis proyek/kegiatan/operasional, nama umum, tenggat opsional untuk operasional. Tugas baru tidak dipaksa masuk kelompok. Data contoh menampilkan pekerjaan non-IT dan kompetensi yang cocok tanpa menghapus data sesi lama.
2. Antrean Permintaan dapat dipakai seluruh peran. Pengaju melihat miliknya; manager melihat semua dan menerima menjadi tugas atau menolak dengan alasan. Penerimaan idempoten, mempertahankan pengaju dan permintaan asal. Tidak langsung menugaskan orang.
3. Papan per pekerjaan memuat nama tugas, orang, tenggat, prioritas, hambatan dan status tinjauan. Perubahan status tersedia melalui kontrol keyboard tanpa drag. Checklist serta hasil/tautan referensi tersedia di detail.
4. Tugas baru secara default memerlukan tinjauan manager: pengerjaan selesai → Perlu ditinjau → disetujui atau dikembalikan dengan alasan. Kolom Selesai dan progres hanya menghitung hasil disetujui. Tugas lama tetap kompatibel. Tidak mengubah rumus penilaian orang.
5. Manager dapat memeriksa ulang rekomendasi untuk tugas berjalan tanpa melepaskan penerima sebelumnya. Simulasi memperlihatkan dampak sebelum keputusan; batal tidak mengubah alokasi. Saat disetujui, serah terima menyimpan penerima lama/baru, ringkasan, hasil sementara dan checklist. Tawaran freelancer tetap menunggu persetujuan sebelum menggantikan penerima lama.
6. Tugas rutin harian/mingguan/bulanan membuat satu tugas lanjutan saat siklus selesai/disetujui. Tugas lanjutan tidak mewarisi penerima atau hasil; kebutuhan diperiksa ulang. Tidak ada scheduler/background service; siklus dipicu aksi penyelesaian dalam sesi mock. Pengulangan dan peninjauan tetap dapat dikonfigurasi manager.
7. Dashboard mengarahkan ke permintaan masuk, hasil perlu ditinjau, dan hambatan dengan angka dari data yang sama.

## Verifikasi

Unit test untuk batas review, request duplikat, recurrence tanggal akhir bulan, serah terima/batal/penetapan serta tawaran freelancer. Browser empat peran, rute baru, pekerjaan umum tanpa proyek, papan/daftar/kalender, siklus permintaan sampai penetapan, tinjauan dan pengulangan, pada desktop dan ponsel. Semua test/build/typecheck/lint/Knip, diff check dan regresi alur inti wajib lulus.

## Revisi UI dari screenshot pengguna

Checklist dan hasil berupa bagian dengan ikon, hierarki teks dan aksi sekunder yang jelas. Tambah checklist, catat hasil, pengaturan tugas, serta perbarui progres memakai modal standar aplikasi. Pengaturan tidak berupa accordion lebar berkotak. Fokus pointer tidak meninggalkan outline hijau, sedangkan navigasi keyboard mempertahankan ring 2px token sesuai desain. Semua perubahan tetap dalam Area Aplikasi; copy landing diselaraskan menjadi tim lintas fungsi tanpa mengubah komposisinya.

## Hasil akhir

GW1 dan GW2 selesai pada frontend mock. Test 33 file, build produksi, TypeScript, ESLint, Knip dan diff-check lulus. Dua audit independen dilakukan dan temuannya ditindaklanjuti; detector source terakhir `[]`. Pemeriksaan 45 kombinasi rute/peran/ukuran layar tidak menemukan overflow atau pageerror; pengujian tambahan mencakup delapan halaman generalisasi pada tiga lebar, interaksi modal dan fokus, request lintas peran, hasil karyawan → persetujuan manager, tawaran freelancer, pembatalan progres/serah terima, dan siklus rutin. Alur inti tetap menghasilkan penambahan alokasi Bima 16 menjadi 19 jam pada Dashboard/Tim/Kapasitas.

Preview lokal: `http://localhost:3001`. Tidak menghubungkan API/LLM baru, tidak menjalankan scheduler server, tidak commit/push/deploy. Simpan data per sesi tab tetap mengikuti M0. Bukti serta batas audit: `UI-UX-AUDIT-2026-12-02.md`.
