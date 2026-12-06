# Serah terima pengembangan SDM

**Status 4 Desember 2026.** Frontend demo tersedia di `/hr/pengembangan`. Backend dan AI dapat memakai kontrak usulan di bawah sebagai titik awal integrasi. Nama endpoint, versi skema, dan ambang model perlu disepakati bersama sebelum diaktifkan dalam mode API.

## Alur produk

1. HR membuka **Tambah target divisi** atau **Tambah rencana individu**. Dari profil atau divisi, pemilik terisi otomatis. Dari ringkasan, HR memilih pemilik.
2. Pada **Kebutuhan**, HR menentukan hasil kerja. Untuk divisi, HR memilih kompetensi katalog, level minimum, dan jumlah anggota sasaran. Untuk individu, HR dapat memilih target divisi atau praktik mandiri. Jev membantu membaca kebutuhan. Bila masalahnya menyangkut izin sistem, HR mengklarifikasi dulu.
3. Pada **Pendekatan**, HR menandai kesempatan praktik, pendamping, atau materi beserta kesempatan penerapan. Kartu menampilkan alasan, aktivitas, dukungan, dan bukti. HR memilih satu dan dapat menyuntingnya, atau mengisi aktivitas sendiri.
4. Pada **Tinjauan**, HR memeriksa tanggal, bukti keberhasilan, cakupan aktual, dan proyeksi orang unik. Target divisi dapat disimpan atau diterbitkan. Sasaran individu dapat disimpan atau diajukan untuk disepakati.
5. Anggota menyampaikan kebutuhan dukungan, manajer menyepakati waktu praktik dan kriteria, lalu anggota mengirim tugas selesai beserta penjelasan. Manajer mengembalikan bukti untuk diperbaiki atau mengonfirmasi level. Demo HR menandai tindakan anggota dan manajer sebagai simulasi.
6. HR membuka kontribusi pada grafik cakupan untuk menelusuri sasaran, bukti, dan linimasa individu. Freelancer tetap mengikuti tinjauan kontrak. Hasil praktik tidak otomatis mengubah kontrak, penilaian performa, atau level pada profil.

| Pola Penugasan Manajer | Penerapan untuk pengembangan SDM |
| --- | --- |
| Kebutuhan kerja dan katalog | Hasil belajar atau hasil praktik, kompetensi dan level yang dibutuhkan divisi |
| Kelayakan sebelum rekomendasi | Saring pendekatan dengan prasyarat dukungan, katalog aktif, dan ruang lingkup sasaran |
| Perbandingan kandidat dan simulasi | Bandingkan sampai tiga pendekatan untuk orang yang sudah dipilih. Perlihatkan perubahan cakupan apabila bukti kelak tervalidasi |
| Konfirmasi dan riwayat keputusan | HR memilih pendekatan, anggota memberi masukan, manajer menyepakati praktik dan memvalidasi bukti |

## Handoff backend

Gunakan ID tetap untuk divisi, siklus, rencana, sasaran, target, dan versi target. Satu rencana individu dapat memiliki beberapa sasaran. Setiap sasaran mempunyai jadwal tinjauan, status, dukungan, bukti, serta satu tautan target opsional. Target divisi dapat berjalan bersamaan. Bulan di URL memilih periode tampilan. Pertahankan ID saat pengguna berpindah bulan.

| Operasi usulan | Masukan | Keluaran dan tanggung jawab server |
| --- | --- | --- |
| GET /hr/development?month=YYYY-MM | Bulan dan filter pemilik | Rencana yang siklusnya beririsan, target, status, versi, tindakan yang diizinkan, dan cakupan terukur |
| POST /hr/development/previews | Pemilik, kompetensi, level, target, periode, sasaran usulan | Baseline, kontribusi tervalidasi, proyeksi unik, versi snapshot, dan alasan data tidak tersedia |
| POST /hr/development/targets atau /goals | Draft terstruktur dan kunci idempotensi | ID stabil, versi awal, snapshot kompetensi saat target terbit, dan peristiwa keputusan HR |
| PATCH /hr/development/goals/{id} atau /targets/{id} | Perubahan, If-Match dan kunci idempotensi | Versi baru. Perubahan isi sasaran memerlukan kesepakatan kembali. Pertahankan peristiwa dan bukti terdahulu |
| POST /hr/development/goals/{id}/events | Jenis aksi, versi, referensi tugas, catatan atau level sesuai aksi | Validasi aktor, urutan, kepemilikan tugas, versi target dan level dalam satu transaksi. Kembalikan status, tindakan berikutnya, dan peristiwa tersimpan |
| GET /hr/development/targets/{id}/contributors | Versi target dan periode | Anggota unik beserta goalId dan evidenceId yang menjelaskan kontribusinya |

Contoh respons tinjauan sebelum validasi untuk target dua anggota.

```json
{
  "targetId": "finance-recon",
  "targetVersion": 2,
  "goalId": "recon-practice",
  "version": 4,
  "status": "review",
  "actorRole": "manager",
  "allowedActions": ["return", "validate"],
  "coverage": { "baseline": 1, "validatedAdditional": 0, "actual": 1, "projected": 2, "target": 2 }
}
```

- **Hak akses.** HR organisasi membuat rencana dan menerbitkan target. Anggota hanya memberi masukan atau bukti untuk dirinya. Manajer yang bertanggung jawab atas anggota menyepakati praktik dan memeriksa bukti. Server menentukan aktor dan organisasi dari sesi serta memeriksa izin pada setiap ID.
- **Urutan aksi.** `draft → agreement → manager → active → review → validated`. Pengembalian mengikuti `review → returned → review`. Level di bawah target, catatan kosong pada aksi yang memerlukannya, tugas yang belum selesai, atau tugas milik orang lain menghasilkan 422. Kembalikan 403 untuk aksi tanpa izin.
- **Konsistensi.** Simpan status, event append-only, versi, dan perubahan cakupan secara atomik. Percobaan ulang dengan kunci dan payload yang sama mengembalikan hasil awal. Konflik versi mengembalikan 409/412 beserta versi terbaru agar HR dapat membandingkan ulang. Catat actorId, waktu server, snapshot pendekatan, alasan, dan versi rubrik.
- **Cakupan.** Bekukan ID yang sudah memenuhi level ketika menerbitkan target. Data lama dapat mengambil snapshot pada penautan pertama. Aktual menghitung gabungan ID baseline dan kontributor tervalidasi pada versi target yang berlaku. Proyeksi juga memasukkan anggota tertaut yang berpotensi menambah cakupan. Dua sasaran dari satu orang hanya menambah satu orang. Perubahan kompetensi atau level membuat tautan lama perlu ditinjau.
- **Integrasi frontend.** Baca capability dari bootstrap dan `allowedActions` per objek. Ganti penulisan sesi dengan operasi server, muat ulang detail dan ringkasan setelah berhasil, dan pertahankan isi popup saat gagal. Data demo lama menggunakan kunci JSON tiga bagian. Kunci empat bagian membedakan sasaran tambahan. Migrasikan kedua format ke ID stabil dengan tabel pemetaan.

## Handoff AI dan mesin aturan

Pisahkan pembacaan bahasa dari perhitungan. Tim AI dapat meletakkan adaptor Jev dan skrip Python untuk penyaringan di layanan yang mereka kelola. Demo TypeScript memakai pencocokan nama kompetensi katalog secara lokal. Pemilihan model dan bahasa implementasi layanan tetap terbuka.

Tahap Baca kebutuhan tersedia sebagai fungsi `read_hr_need(request_id, revision, need, competencies)` di `backend/work/jev_hr.py`. Satu pertanyaan ya/tidak per kompetensi katalog; satu kandidat di atas `JEV_RELEVANCE_THRESHOLD` tanpa pesaing menghasilkan `matched`, kandidat ragu atau lebih dari satu kandidat menghasilkan `clarify` dengan satu pertanyaan dari template tetap, dan tanpa kandidat, key kosong, atau kegagalan Jev menghasilkan `unavailable`. Endpoint HTTP serta penyimpanan hasil belum dibuat dan menjadi bagian backend Pengembangan.

| Tahap | Kontrak usulan | Pemilik |
| --- | --- | --- |
| Baca kebutuhan | Masukan requestId, revision, teks kebutuhan, daftar ID dan nama kompetensi yang diizinkan. Keluaran `matched` dengan satu ID valid, `clarify` dengan satu pertanyaan, atau `unavailable` | Jev atau adaptor model |
| Bentuk opsi | Masukan kompetensi terkonfirmasi, katalog pendekatan berversi, dukungan yang HR konfirmasi. Keluaran 0–3 opsi unik berisi id, alasan kelayakan, aktivitas, dukungan, dan contoh bukti | Mesin aturan deterministik |
| Hitung proyeksi | Gabungan ID unik dari snapshot, tautan dan bukti tervalidasi pada versi target | Backend |
| Sajikan dan pilih | Tampilkan opsi terverifikasi, izinkan pengisian manual, simpan apa yang dipilih HR dan versi usulan | Frontend dan backend |

Contoh saat izin sistem menghambat rekonsiliasi.

```json
{
  "requestId": "finance-17",
  "revision": 2,
  "result": "clarify",
  "competencyId": null,
  "question": "Apakah yang dibutuhkan latihan rekonsiliasi atau akses ke sistem?"
}
```

Kirim teks kebutuhan dan subset katalog yang relevan. Nama anggota, isi evaluasi performa, dokumen pribadi, rincian kontrak, dan bukti mentah berada di luar masukan model. Validasi ID, panjang teks, tipe, dan jumlah opsi di server. Bila dukungan belum diketahui, minta konfirmasi. Bila pembacaan gagal atau melewati tenggat, pertahankan isian manual. Abaikan respons untuk revisi yang sudah berubah atau popup yang sudah ditutup. Model tidak menerbitkan sasaran, mengubah cakupan, menetapkan keputusan kontrak, atau menyetujui bukti.

## Urutan integrasi dan uji terima

| Tahap | Pemilik | Uji terima |
| --- | --- | --- |
| 1. Popup dan sesi lokal | Frontend HR, tersedia | Buka dari ringkasan dan detail, gunakan keyboard, kembali tanpa kehilangan isian, batalkan perubahan, dan simpan dua sasaran pada siklus yang sama |
| 2. Target, versi, dan proyeksi | Backend | Dua sasaran satu orang tetap dihitung sekali. Muat Oktober menampilkan ID September. Konflik sunting dan retry tidak menggandakan peristiwa |
| 3. Pembacaan dan kartu pendekatan | AI dan backend | Finance dengan pendamping menghasilkan satu opsi. Mutu dengan tiga dukungan menghasilkan tiga opsi. Hambatan akses memicu klarifikasi. ID asing, kegagalan model, dan respons kedaluwarsa tetap memberi jalur manual |
| 4. Tindakan per aktor | Backend dan frontend pemilik role | HR mengajukan, anggota menanggapi, manajer menyepakati, anggota mengirim tugas selesai. Bukti dikembalikan atau divalidasi. Uji izin lintas organisasi dan akun |
| 5. Peluncuran | Frontend HR | Aktifkan per capability setelah uji data lama, kegagalan jaringan, konflik, dan kesesuaian angka antara daftar, target, dan bukti |

Gunakan [fixture Finance dan Mutu](fixtures/hr-development-cases.json) untuk menyamakan kosakata dan hasil antarimplementasi. Finance memakai data latihan. Mutu memiliki contoh tugas selesai dalam seed demo. [Mapping HR](HR-DEVELOPMENT-MAPPING.md) · [Evaluasi](HR-DEVELOPMENT-EVALUATION.md)

## Parameter tambahan untuk integrasi

- Target baru menyimpan `divisionPopulation: "employees"` dan PIC opsional. Saat terbit, snapshot awal memakai daftar ID karyawan di divisi dengan kompetensi profil bersumber `verifikasi` pada level minimum. Tampilkan cakupan awal, kontribusi tervalidasi, cakupan aktual, dan proyeksi secara terpisah. Pertahankan snapshot versi sebelumnya untuk audit. Draf lama tanpa penanda tetap mengikuti aturan baseline historis.
- Rencana individu baru memakai `kind: "competency" | "career"`. Hanya sasaran kompetensi boleh menautkan target aktif di divisi anggota. Turunkan kompetensi dan level minimum dari target saat menyimpan atau menautkan ulang. Perubahan material membuka kesepakatan baru dengan riwayat tetap tersimpan.
- Bukti kompetensi memakai referensi tugas selesai milik anggota, lalu validasi manajer memeriksa level. Karier mandiri juga menerima `submitObservation` dengan catatan hasil praktik hingga 500 karakter. Catatan ikut dibawa saat pengembalian atau validasi. Riwayat bukti karier ditampilkan pada rencana individu dan berada di luar penghitungan cakupan divisi.
- Onboarding tetap memakai satu rencana per anggota dengan tanggal tahap relatif terhadap tanggal mulai. Ringkasan Individu menyediakan pemilih anggota. Detail individu membuka rencananya langsung.

[Mapping dan rujukan praktik SDM](HR-DEVELOPMENT-MAPPING.md)
