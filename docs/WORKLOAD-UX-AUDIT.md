# Audit Beban kerja dan alur cuti

4 Desember 2026. Lingkup: `/kapasitas`, halaman baru `/cuti`, sambungan profil/ketersediaan pribadi, Inbox/antrean/notifikasi dan batas peran. Referensi bento user dipelajari melalui halaman https://bento-ui-motion-skill.vercel.app/ dan poster grid-nya. Sumber konteks: 01-PRD, 03-ARCHITECTURE, 08-DESIGN, DESIGN-RESOURCES dan komponen aplikasi.

| Temuan awal | Dampak pada Manager | Perbaikan |
|---|---|---|
| Delapan kolom mengulang tersedia/teralokasi/sisa/batang/persen/status | Sulit menemukan siapa masih tersedia | Empat kolom, batang dan angka satu kelompok, filter serta pencarian |
| Pengajuan cuti dan slider cadangan mendahului daftar | Tiga pekerjaan berbeda tercampur | Halaman cuti khusus, cadangan sekunder dengan simpan eksplisit |
| Dua tabel panjang, proyeksi empat minggu per orang langsung terbuka | Pembaca harus merakit ringkasan sendiri | Empat area bento, grafik proyeksi tim dan antrean perhatian |
| Angka alokasi lama mencakup jam tugas selesai, kapasitas dasar tidak menjelaskan pengaruh cuti | Jam dasar disalahartikan sebagai waktu tersisa | Proyeksi dari sisa tugas aktif dan hari kerja tersisa; input HR dibedakan dari kapasitas efektif |
| Persetujuan cuti tersebar di Kapasitas dan Inbox HR | Tidak jelas titik penanganan cuti | Satu halaman berbagi data dan endpoint yang sama, filter per pihak serta deep-link |

## Prinsip keputusan

Satu pengertian untuk satu angka. Kapasitas efektif dihitung pada sisa periode, estimasi tugas bukan waktu aktual, profil tanpa ketersediaan tidak dianggap nol. Kelebihan beban satu orang tetap terlihat walau tim punya waktu kosong. Cuti dua pihak tidak bisa disetujui atas nama peran lain; tidak otomatis memindahkan tugas. Data alasan pribadi hanya di tinjauan, bukan jadwal umum.

## Bukti verifikasi

- 48 berkas Vitest, typecheck, ESLint, Knip dan build produksi. Tes baru: tugas selesai/proposal tidak dihitung, pembagian multianggota, tanggal mulai, proyeksi/periode, nol/null, cuti kedua pihak/penolakan, route guard dan notifikasi sesuai pemilik.
- Chromium nyata: karyawan mengajukan cuti, Manager menyetujui tanpa perubahan kapasitas, HR menyetujui sehingga 32 menjadi 16 jam; overload dan profil/ketersediaan pribadi berubah konsisten. Pengajuan ditolak tidak mengubah cuti. Filter/pencarian/reset, cadangan simpan eksplisit, empat ukuran 1440/768/375/320, batas akses karyawan/freelance, tanpa runtime error.
- Skrip dan tangkapan: `C:/Users/ASUS/.codex/tmp/pantara-workload-flow.cjs`, `pantara-final-kapasitas-*.png`, `pantara-final-cuti-*.png`. Detektor UI dan diff check dijalankan. Mock lokal, bukan verifikasi API produksi/HRIS.

## Batas teknis

Perhitungan masih asumsi distribusi rata Senin–Jumat. Tidak mengklaim memperhitungkan shift, kalender libur organisasi atau absensi HRIS yang belum dimodelkan. Ranking AI tidak ditambahkan; mesin pemilihan/penetapan dan persetujuan cuti lama dipertahankan. Source eksternal tidak disalin dan dependency tidak ditambahkan.

## Modern Web Guidance

- `css-layout`: saya memakai track CSS Grid eksplisit dan mempertahankan urutan DOM/fokus; mengikuti aturan “Don't use `grid-auto-flow: dense` on interactive content.” Bento ini tidak memerlukan masonry atau animasi tanpa henti dari contoh video.
- `responsive-table`: saya memakai region tabel bernama dan tabindex=0 untuk akses gulir keyboard, serta container query untuk kelompok per anggota pada ruang sempit. Panduan: “Give the wrapper a `role="region"` attribute”. Konteks rencana/kapasitas tetap tertulis ketika header desktop disembunyikan.
