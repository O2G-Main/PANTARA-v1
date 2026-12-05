# PANTARA Corporate-First

Catatan arah produk berdasarkan mentoring 17 November 2026 dan pembahasan peran pengguna.

## Arah produk

PANTARA membantu organisasi lintas industri membagi pekerjaan dan mengelola kapasitas karyawan serta freelancer. Penugasan mencakup pekerjaan proyek, kegiatan rutin, dan tugas mendadak. Pekerjaan yang dikelola di luar PANTARA perlu bisa dicatat agar beban tersebut ikut diperhitungkan saat manajer mencari kandidat untuk tugas baru.

## Peran dan cakupan akses

| Peran | Tanggung jawab dan akses |
| --- | --- |
| **Admin Organisasi** | Mengelola workspace, struktur divisi dan tim, serta akses pengguna. Menetapkan peran HR dan manajer beserta cakupan timnya. Detail performa mengikuti cakupan akses HR atau manajer. |
| **HR** | Menambah dan mengimpor anggota, mengelola profil kerja dan jadwal reguler, menetapkan jenis hubungan kerja, serta menempatkan anggota ke tim. Meninjau riwayat kerja dan performa individu, tim, dan divisi dalam organisasi. |
| **Manajer / Supervisor** | Membuat dan mengimpor tugas, mencatat pekerjaan yang dikelola di luar PANTARA, meninjau rekomendasi, dan menetapkan atau memindahkan penugasan. Mengelola beban dan kapasitas cadangan tim, meninjau permintaan tambahan waktu, serta mencatat hasil pekerjaan. Akses riwayat kerja mengikuti tim yang dikelola. |
| **Anggota Tim** | Melihat tugas, tenggat, beban, dan riwayat kerja sendiri. Memperbarui progres, menandai pekerjaan selesai, dan mengajukan tambahan waktu sesuai aturan hubungan kerja. |

Satu pengguna dapat memegang beberapa peran sesuai tanggung jawabnya. Sebagai opsi lanjutan, **Pimpinan / Viewer** dapat memiliki akses baca ke ringkasan beban, kapasitas, dan performa per divisi.

## Alur kerja yang direvisi

- **Pendataan anggota.** HR menetapkan jenis hubungan kerja saat menambahkan anggota. Karyawan dan freelancer sama-sama dapat memakai peran Anggota Tim.
- **Impor tugas.** Manajer dapat memasukkan beberapa tugas sekaligus. Pekerjaan dari proyek yang dikelola di luar PANTARA juga perlu tercermin dalam beban kerja.
- **Riwayat pekerjaan dan performa.** Manajer mencatat hasil pekerjaan, lalu HR meninjau riwayatnya di tingkat individu dan tim. Riwayat performa menjadi salah satu masukan rekomendasi, dengan perhatian pada relevansi pekerjaan sebelumnya terhadap tugas baru. Manajer menetapkan penugasan akhir.
- **Respons terhadap tugas.** Karyawan menerima penugasan dan dapat meminta tambahan waktu beserta alasannya ketika jam kerja hampir habis. Manajer meninjau permintaan. Alur untuk karyawan menyediakan permintaan tambahan waktu sebagai pengganti opsi menolak tugas.
- **Kapasitas cadangan.** Manajer dapat menyisakan kapasitas agar tim bisa menangani tugas mendadak atau mendesak.

## Keputusan terbuka sebelum implementasi

1. **Performa.** Tentukan metrik, sumber data, pihak yang boleh mengoreksi catatan, dan pengaruh riwayat performa terhadap rekomendasi.
2. **Tambahan waktu dan cadangan.** Bedakan perpanjangan tenggat, lembur, dan cadangan jam reguler. Tetapkan ambang ketersediaan tombol, aturan persetujuan, dan perhitungan cadangan.
3. **Freelancer.** Tentukan cara merespons penugasan dan menghitung kapasitas berdasarkan ketersediaan atau kontrak.
4. **Impor dan pekerjaan eksternal.** Tentukan format impor, penanganan duplikat dan baris bermasalah, serta cara pencatatan dan perhitungan beban dari pekerjaan eksternal.

## Workspace frontend — implementasi 29 November 2026

Branch pengembangan memakai `byluckyra/design-resources`. Fitur berikut berjalan pada mode mock frontend.

- Halaman Tugas memiliki Daftar, Board empat kolom dan Kalender tenggat, dengan filter URL bersama untuk teks, prioritas, PIC, tim, divisi, status penugasan, dan progres.
- Progres pekerjaan terpisah dari status penugasan. Tugas lama tetap dapat dibaca. Status Terhambat mempertahankan alokasi, meminta alasan, dan dicatat dalam aktivitas. Penyelesaian mencatat tanggal selesai serta mengosongkan sisa jam.
- Penetapan baru memakai satu PIC. Karyawan langsung ditetapkan, freelancer menerima tawaran terlebih dahulu. Tawaran baru belum memakai kapasitas aktif sampai diterima. Penolakan membebaskan usulan penugasan. Pembagian lama tetap terbaca.
- Detail tugas memuat komentar dan mention eksplisit melalui pemilih anggota. Notifikasi mention dan penugasan memiliki identitas kejadian stabil. Catatan dan notifikasi demo bertahan dalam sesi browser. Penerima mention dapat membalas komentar.
- Tambahan jam dapat diajukan dari detail tugas. Ambang tetap dua jam sebelum tenggat. Perubahan ke akhir jadwal kerja masih membutuhkan keputusan produk.
- Dashboard HR menghitung pengajuan umum dan cuti yang perlu keputusan HR. Inbox juga memperlihatkan cuti yang sudah disetujui HR dan menunggu manajer.
- Jam kerja serta cadangan standar HR diterapkan pada representasi anggota yang dipakai tampilan dan mesin frontend. Nilai khusus anggota didahulukan. Cadangan efektif adalah nilai terbesar antara cadangan anggota/HR dan rasio cadangan operasional, dibatasi jam tersedia, sehingga cadangan yang sama dikurangi satu kali. Tugas prioritas tinggi dapat memakai cadangan.
- Beranda manajer menampilkan daftar perlu keputusan. Kerja saya mengurutkan tugas berdasarkan tenggat dan menampilkan rincian kapasitas. HR dapat melihat rekap individu, tim, dan divisi beserta cakupan penilaiannya.
- Komponen tampilan menggunakan primitive dan token Pantara. Pilihan bulan memakai komponen bersama. Board menyediakan perubahan progres melalui detail tugas dengan kontrol keyboard.

Fitur progres workspace dan komentar yang baru memakai state demo. Integrasi backend, email, sinkronisasi lintas akun/perangkat, dan pembatasan cakupan tim pada server menjadi pekerjaan integrasi berikutnya. Pengujian akun bergantian pada browser demo menggunakan workspace sesi yang sama.

### Revisi validasi frontend 29 November 2026

Penyelesaian tugas pada Kerja saya dan detail memakai transisi yang sama, dengan jam aktual, tanggal selesai, dan aktivitas. Alokasi mingguan tugas selesai tetap mengikuti perhitungan engine yang sudah berlaku. Detail tugas anggota bisa dibaca PIC dan anggota yang menerima mention.

Pengajuan tambahan jam pada antarmuka anggota mengikuti akhir hari kerja. Karena jadwal harian belum dimodelkan, implementasi sementara memakai Senin–Jumat pukul 17.00 WIB dan membuka pengajuan pukul 15.00–17.00, di luar tanggal cuti. Freelancer memakai aturan yang sama; sejak 5 Desember 2026 freelancer juga dapat mengajukan perpanjangan tenggat, di samping menolak tawaran penugasan. Pemanggil lama fungsi tanpa profil anggota masih menggunakan aturan tenggat tugas untuk kompatibilitas.

Kartu kategori beranda diperluas di tempat untuk mempertahankan konteks kategori. Rekap tim/divisi mengikuti filter status penilaian yang dipilih. Progres, mention, serta filter daftar tugas menggunakan primitive Choice yang sudah tersedia.
