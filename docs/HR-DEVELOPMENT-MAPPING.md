# Mapping HR corporate ke PANTARA

| Tugas HR corporate | Kebutuhan platform | PANTARA | monday.com | ClickUp | Keputusan |
| --- | --- | --- | --- | --- | --- |
| Perencanaan tenaga kerja dan data organisasi | Profil, tim, divisi, ketersediaan | Profil, struktur divisi, kapasitas, simulasi penugasan | Workload dan board | Workload dan daftar | Pakai data kerja untuk merencanakan pengembangan |
| Cuti dan layanan HR | Antrean, persetujuan, dan status | Cuti dan Inbox. Kategori dan balasan dalam mode demo | WorkForms dan template cuti | Forms dan tugas yang dapat dikonfigurasi | Pertahankan jalur yang sudah ada |
| Performa | Bukti, periode, dan hasil tinjauan | Riwayat individu dan divisi serta bukti pekerjaan | Template performance review | Template performance review | Gunakan tugas selesai sebagai bukti praktik |
| Pengembangan kompetensi dan karier | Target, rencana, pendamping, bukti, validasi | Draf individu/divisi, cakupan, dan jadwal tinjauan. Hubungan dan validasi ditambahkan pada rilis ini | Connect Boards dan Mirror | Goals, Targets, dan template pengembangan | Prioritas rilis |
| Kontrak dan onboarding | Tinjauan akhir kontrak dan tahapan masuk kerja | Filter 30 hari, draf kontrak, onboarding 30/60/90 demo | Template dan workflow | Template dan task | Tinjauan kontrak di Riwayat. Onboarding di Pengembangan |
| Rekrutmen, offboarding, suksesi | Pipeline kandidat, checklist keluar, rencana penerus | Belum ada alur khusus | Template HR, termasuk rekrutmen dan offboarding | Forms dan daftar untuk rekrutmen | Masuk backlog |
| Payroll, benefit, absensi dan kasus sensitif | Transaksi resmi dan akses terbatas | Di luar cakupan pengembangan area ini | Koordinasi melalui template atau integrasi | Koordinasi melalui tugas atau integrasi | Evaluasi sistem khusus bila dibutuhkan |

Acuan [CIPD](https://www.cipd.org/en/knowledge/factsheets/learning-needs-factsheet), [monday HR Services](https://monday.com/templates/template/67499/hr-services), [monday Connect Boards](https://support.monday.com/hc/en-us/articles/360000635139-The-Connect-Boards-Column), [ClickUp Goals](https://help.clickup.com/hc/en-us/articles/6325733579671-Create-a-Goal), [ClickUp Employee Development Plan](https://clickup.com/templates/employee-development-plan-t-205427166), dan [audit PANTARA](HR-FOLLOW-UP-EVALUATION.md).

## Dari pertanyaan HR ke bukti

Di sidebar HR, buka **Performa & pengembangan → Pengembangan**. Rute `/hr/pengembangan` menerima bulan yang dipilih dari Riwayat & performa. Divisi adalah tampilan awal. Tinjauan kontrak freelancer tersedia di submenu Riwayat & performa.

| Pertanyaan HR | Visual atau kontrol | Sumber hitungan | Rincian yang dibuka |
| --- | --- | --- | --- |
| Divisi mana yang memerlukan pengembangan? | Kartu divisi, kompetensi, level minimum dan batang cakupan | Target divisi yang aktif pada bulan terpilih. Cakupan awal dibekukan saat target terbit atau pada penautan pertama untuk data lama. | Kartu membuka target, jadwal tinjauan, dan rencana tertaut. Divisi tanpa target dapat memulai draf dalam demo. |
| Siapa yang menambah cakupan target? | Segmen cakupan awal, tambahan tervalidasi, dan sisa kebutuhan | ID anggota unik dalam siklus target aktif. Pengajuan bukti menunggu validasi. Sisa kebutuhan minimal nol. | Buka Kontribusi tervalidasi, lalu pilih nama untuk melihat bukti praktik. |
| Rencana mana yang perlu ditinjau? | Tabel anggota dengan foto, jabatan, tim, divisi, dan lencana status | Satu status per karyawan untuk bulan, pencarian, dan divisi terpilih. Anggota tanpa rencana memiliki kelompok sendiri. Tautan yang berubah ditandai Perlu ditinjau. | Filter status menyaring tabel. Pilih Lihat rencana untuk membuka tujuan dan tindakan berikutnya. |
| Apa yang terjadi dengan suatu bukti? | Linimasa peristiwa aktual | Urutan kejadian dalam rencana individu mencakup pengajuan, pengembalian, pengajuan ulang, dan validasi. | Buka peristiwa untuk melihat tugas, catatan, tanggal, serta level yang tersedia. |

Dalam mode API, respons tanpa data pengembangan menampilkan pesan ketersediaan data. Riwayat simulasi dan validasi level berlangsung dalam sesi tab demo. [Evaluasi](HR-DEVELOPMENT-EVALUATION.md)

## Perubahan alur penyusunan rencana

| Sebelumnya | Sekarang di frontend demo |
| --- | --- |
| Formulir di halaman detail | Popup Kebutuhan → Pendekatan → Tinjauan dari ringkasan atau detail. Riwayat individu dan divisi membuka editor yang sama |
| Satu draf per pemilik dan bulan | Beberapa target per divisi dan beberapa sasaran dalam siklus individu. Jadwal tinjauan menentukan rentang bulan |
| Catatan aktivitas manual | Isian manual dan simulasi Jev dengan pilihan pendekatan berdasarkan dukungan yang tersedia |
| Tandai berjalan langsung | HR mengajukan, anggota memberi masukan, manajer menyepakati praktik, kemudian bukti dapat diajukan |
| Cakupan setelah validasi | Preview aktual dan proyeksi sebelum simpan, keputusan HR dapat dibuka lagi, kontribusi aktual dapat ditelusuri sampai bukti |

Target baru membekukan cakupan awal ketika diterbitkan. Target lama yang belum mempunyai snapshot mengambilnya saat penautan pertama. [Kontrak dan skenario integrasi](HR-DEVELOPMENT-HANDOFF.md)

**Onboarding 30/60/90** tersedia di baris aksi di samping tab Divisi dan Individu pada halaman Pengembangan. Dari ringkasan, pilih anggota. Dari detail individu, tombol membuka rencana anggota tersebut. Data memakai rencana yang sudah tersimpan di sesi demo. Tombol **Sarankan pendekatan** membuka langkah Pendekatan saat kebutuhan sudah lengkap. Centang dukungan untuk melihat kartu rekomendasi.
