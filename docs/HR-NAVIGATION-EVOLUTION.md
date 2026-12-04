# Riwayat perubahan ruang kerja HR

Ruang kerja HR berawal dari ringkasan anggota dan pekerjaan. Fitur yang menyusul memberi HR tempat untuk menindaklanjuti pengajuan, menjaga struktur organisasi, serta menghubungkan hasil penilaian dengan rencana pengembangan. Sebelum peringkasan, sidebar memuat sembilan menu. Struktur terkini menampilkan enam menu utama. Organisasi serta Inbox & permintaan memakai tab. Performa & pengembangan menampilkan dua submenu di sidebar dan drawer.

| Area | Sebelumnya | Berkembang menjadi | Posisi sekarang |
| --- | --- | --- | --- |
| Dashboard | Ringkasan anggota, ketersediaan, tugas selesai, dan daftar anggota | Prioritas pengajuan, kekurangan profil, penilaian bulanan, kontrak mendekati akhir, dan jadwal pengembangan | **Dashboard HR** · `/hr` |
| Organisasi | Anggota dan Tim & divisi dibuka terpisah dari sidebar | Pengelolaan profil, jenis hubungan kerja, impor CSV, tambah dan edit divisi, serta penempatan anggota | **Organisasi** · Anggota (`/hr/anggota`) dan Tim & divisi (`/hr/tim`) |
| Performa | Daftar tugas dan status kerja per anggota | Penilaian bulanan, grafik tren dan cakupan, rincian bukti kerja, rekap divisi, serta tinjauan kontrak freelancer | **Submenu** Performa & pengembangan → Riwayat & performa (`/hr/riwayat`) |
| Pengembangan | Rencana dan tindak lanjut dari rincian Riwayat & performa | Modul individu dan divisi dengan target kompetensi, rencana tertaut, serta simulasi pengajuan dan validasi bukti. Modul sempat menjadi menu mandiri sebelum dikelompokkan dengan performa. | **Submenu** Performa & pengembangan → Pengembangan (`/hr/pengembangan`) |
| Pengajuan | Inbox HR dan Permintaan pekerjaan memiliki menu tersendiri | Inbox untuk menindaklanjuti pengajuan umum dan bantuan tugas. Permintaan pekerjaan untuk mengajukan kebutuhan kepada manajer. Kelola cuti menjadi tempat HR dan Manajer meninjau keputusan masing-masing. | **Inbox & permintaan** · Inbox HR (`/hr/inbox`), Permintaan pekerjaan (`/permintaan`), Kelola cuti (`/cuti`) |
| Kolaborasi | Aktivitas pekerjaan tersebar di ruang kerja tiap peran | Ruang bersama untuk board, aktivitas, dan diskusi yang terlihat sesuai akses pengguna | **Collaboration Hub** · `/hub` |
| Kebijakan kerja | Pengaturan jam kerja dan kapasitas cadangan | Pengaturan HR untuk standar jam dan cadangan tugas mendadak | **Pengaturan HR** · `/hr/pengaturan` |

Membuka induk Performa & pengembangan menuju Riwayat & performa. Membuka salah satu anak melalui tautan langsung menampilkan cabang aktif. Tautan dari Dashboard dan bookmark membuka rute, filter, dan rincian yang dituju. Bulan yang dipilih ikut saat berpindah antara submenu Riwayat & performa dan Pengembangan. Untuk HR, Permintaan pekerjaan menampilkan pengajuan sendiri. Tinjauan permintaan pekerjaan tetap dilakukan oleh manajer.

## Jejak keputusan

- **20 Nov 2026.** Ruang kerja HR muncul dengan ringkasan aktivitas, pengelolaan anggota, penilaian, dan Inbox. Performa berkembang menjadi ringkasan bulanan dan rincian bukti. Commit `a7ea98b`, `69ca8dc`, `eba00cd`, dan `a04e8b1`.
- **29 Nov–2 Des 2026.** Collaboration Hub menjadi ruang bersama. Rekap performa divisi, tinjauan kontrak, rencana pengembangan, dan grafik Dashboard yang bisa dibuka ke rincian ditambahkan. Commit `a0e7d3a`, `ed18f3e`, `049703f`, dan `cff0235`.
- **4 Des 2026.** Fokus Dashboard bergeser ke tindak lanjut kontrak dan pengembangan. Inbox demo mendapat status dan balasan, onboarding mendapat template 30/60/90 hari, dan pengembangan menghubungkan rencana individu ke target divisi. Menu Pengembangan sempat berdiri sendiri sebelum menjadi tab. Commit `6b8b1e2`, `0c4008b`, `4982760`, `b596c4d`, `70c7c29`, dan `b91f31d`.
- **4 Des 2026.** Tiga grup tab merangkum enam halaman HR dalam sidebar. Rute dan tautan langsung berfungsi pada susunan baru. Commit `6edd080`.
- **4 Des 2026.** Commit `fff38aa` dari `hadooyy` dan `dewa` masuk melalui merge `3fcc1a7`. Sidebar HR tetap enam menu. Kelola cuti mendapat tab ketiga di Inbox & permintaan dan muncul di bawah Beban kerja untuk Manajer. Tautan Dashboard serta tautan lama Inbox membuka pengajuan pada `/cuti`. Bantuan tugas muncul di panel tersendiri di Inbox HR. [Kontrak penyesuaian pekerjaan](RESOLUTION-API-CONTRACT.md)

- **4 Des 2026.** Riwayat & performa dan Pengembangan berpindah dari tab ke submenu agar HR bisa berpindah langsung dari navigasi utama. Pilihan Divisi / Individu di dalam Pengembangan menentukan lingkup grafik. Commit `fe1e9d9`. [Mapping visual dan data](HR-DEVELOPMENT-MAPPING.md)

## Verifikasi navigasi

- Chromium pada lebar 375, 768, dan 1440 piksel memeriksa sidebar, tab aktif, breadcrumb, fokus keyboard, dan drawer ponsel. Filter anggota bertahan saat kembali dan muat ulang. Tautan divisi dan kontrak membuka rincian yang sesuai. Peralihan tab performa membawa bulan yang dipilih.
- Pada data demo, karyawan mengirim pengajuan, HR membuka detail dari Inbox dan menandainya ditindaklanjuti. Tautan cuti dari Dashboard membuka dan memfokuskan pengajuan yang tepat. Permintaan pekerjaan tetap terlihat sesuai peran. Manajer menerima permintaan dan menyelesaikan alur kebutuhan, kandidat, simulasi, dan penetapan.
- Sebelum sinkronisasi, 275 tes dari 50 berkas lulus. Setelah sinkronisasi, 322 tes dari 55 berkas, typecheck, lint, Knip, dan build Turbopack mode demo lulus.
- Chromium mode demo memeriksa HR lalu Manajer menyetujui pengajuan cuti yang sama, akses karyawan ditolak dari Kelola cuti, tautan lama Inbox, tiga tab HR pada 375 piksel, dan permintaan bantuan dari tugas. Jawaban HR terlihat pada tugas asal saat Manajer masuk kembali.

## Tindak lanjut setelah sinkronisasi

- Samakan daftar tindakan Dashboard dan Inbox dengan referensi sumber pengajuan, cuti, atau rencana bantuan. Panel bantuan belum masuk hitungan tindakan Dashboard.
- Lengkapi dampak cuti pada pendamping aktif dan pembatasan akses alasan pribadi. UI menunjukkan alasan di dialog peninjauan untuk HR dan Manajer. Jadwal mencantumkan anggota, tanggal, dan durasi.
- Selaraskan kontrak backend Corporate-First dan adapter penyesuaian. Endpoint HR pada backend Go dan endpoint penyesuaian pada adapter Django sudah memiliki implementasi masing-masing. Sinkronisasi objek lintas kedua kontrak belum terverifikasi. [Kontrak HR](ENDPOINTS-CORPORATE-FIRST.md) · [Kontrak penyesuaian](RESOLUTION-API-CONTRACT.md)

Lihat hasil pemeriksaan fitur dan batas simulasi. [Evaluasi tindak lanjut](HR-FOLLOW-UP-EVALUATION.md) · [Evaluasi Pengembangan HR](HR-DEVELOPMENT-EVALUATION.md)

Pipeline rekrutmen dan kebutuhan produksi masih tercatat untuk pengembangan lanjutan. [Backlog HR](HR-DEVELOPMENT-BACKLOG.md)
