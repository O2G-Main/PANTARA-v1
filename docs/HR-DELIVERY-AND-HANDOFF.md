# Pekerjaan HR PANTARA dan serah terima

Dokumen ini merangkum ruang kerja HR yang tersedia di frontend dan pekerjaan integrasi yang perlu dikoordinasikan lintas pemilik modul. Gunakan [riwayat navigasi](HR-NAVIGATION-EVOLUTION.md) untuk melacak perubahan dan commit per fitur.

## Yang sudah tersedia

| Area | Hasil yang dapat dicoba |
| --- | --- |
| Dashboard HR | Ringkasan tenaga kerja, pengajuan yang perlu ditangani, profil yang belum lengkap, status penilaian bulanan, kontrak yang mendekati akhir, dan jadwal tinjauan pengembangan. Tautan membuka daftar atau rincian terkait. |
| Organisasi | Daftar dan detail anggota, filter jenis hubungan kerja, pengelolaan profil, impor CSV, tambah dan edit divisi, serta penempatan anggota. Anggota dan Tim & divisi berbagi navigasi Organisasi. |
| Inbox & permintaan | Inbox untuk pengajuan umum dan bantuan tugas. Untuk pengajuan yang sudah tercatat, alur demo menyediakan kategori, permintaan informasi tambahan, balasan, dan penutupan. Permintaan pekerjaan HR membuka pengajuan miliknya. Kelola cuti membuka keputusan sesuai peran. |
| Riwayat & performa | Penilaian bulanan, grafik progres dan cakupan, bukti kerja individu, rekap divisi, dan tinjauan kontrak freelancer dengan draf keputusan. |
| Pengembangan | Submenu sendiri di bawah Performa & pengembangan. Tampilan Divisi dan Individu menyediakan target kompetensi, rencana karier atau kompetensi, pendekatan, bukti, dan tindak lanjut. Onboarding 30/60/90 tersedia untuk individu. |
| Pengaturan HR | Standar jam kerja dan cadangan kapasitas untuk pekerjaan mendadak. |
| Collaboration Hub | Papan departemen, pengumuman organisasi, kelola peserta, dan popup ringkasan operasional untuk HR. Pengguna yang berhak membuka diskusi dan riwayat aktivitas sesuai aksesnya. |

## Penyesuaian untuk pemilik modul lain

| Pemilik | Penyesuaian yang diminta | Tanda selesai |
| --- | --- | --- |
| Frontend Manajer | Selaraskan tautan permintaan pekerjaan, bantuan tugas, dan cuti. Bawa ID dan konteks asal saat membuka detail. Keputusan tetap dilakukan melalui alur yang sesuai peran. | Pengajuan dari HR muncul pada antrean penerima yang tepat dan hasilnya dapat dilacak kembali ke pengajuan atau tugas asal. |
| Frontend Karyawan dan Freelance | Pertahankan rute pengajuan milik sendiri, balasan atas permintaan informasi, serta akses tugas berdasarkan penugasan atau keterlibatan yang diizinkan. | Pengirim melihat status dan bisa membalas pada pengajuan sendiri. Tautan diskusi membuka tugas yang dapat diakses akun tersebut. |
| Backend HR dan adapter penyesuaian | Selaraskan ID sumber, status, keputusan, dan batas akses untuk Inbox, bantuan tugas, dan cuti. Verifikasi hitungan Dashboard terhadap antrean sumber. Lengkapi penyimpanan produksi untuk alur yang masih berjalan di sesi demo. | Satu pengajuan dapat diikuti lintas peran dan tetap tersedia setelah masuk kembali. Bantuan tugas dihitung sekali dan terhubung ke tugas asal. |
| Backend Pengembangan dan pemilik AI | Sepakati payload target divisi dan rencana individu, status workflow, histori, akses, serta penyimpanan bukti. Tandai rekomendasi sebagai draf yang dapat dikoreksi HR. | Hasil tersimpan lintas sesi, dasar rekomendasi dapat ditelusuri, dan pengiriman ulang memiliki perilaku yang teruji. |
| QA | Uji skenario lintas peran dengan data demo dan API. Cakup navigasi ponsel, tautan lama, filter, periode, kegagalan penyimpanan, dan pembatasan data antar akun. | Ada bukti per skenario untuk peran pengirim dan penerima, dengan hasil demo dan API dicatat secara eksplisit. |

## Status integrasi dan rujukan

Alur Inbox lanjutan dan onboarding pernah diverifikasi dengan penyimpanan sesi demo. Pemakaian kontrak API dan sinkronisasi lintas backend perlu diverifikasi bersama pemiliknya. Jadwalkan pengujian mulai dari pengajuan dan cuti lintas peran, lalu penyimpanan Pengembangan dan tindak lanjut kontrak.

- [Mapping dan evaluasi tindak lanjut HR](HR-FOLLOW-UP-MAPPING.md) · [Evaluasi](HR-FOLLOW-UP-EVALUATION.md)
- [Mapping dan handoff Pengembangan](HR-DEVELOPMENT-MAPPING.md) · [Handoff backend dan AI](HR-DEVELOPMENT-HANDOFF.md)
- [Kontrak Corporate-First](ENDPOINTS-CORPORATE-FIRST.md) · [Kontrak penyesuaian](RESOLUTION-API-CONTRACT.md)
- [Backlog HR](HR-DEVELOPMENT-BACKLOG.md)
