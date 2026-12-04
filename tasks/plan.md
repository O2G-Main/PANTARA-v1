# Rencana: pekerjaan tetap berjalan saat rekomendasi belum memadai

Tanggal: 4 Desember 2026. Status: implementasi dan verifikasi selesai untuk alur mock dan adapter v1; bukti serta batas produksi di docs/04-TODO.md dan docs/RESOLUTION-API-CONTRACT.md. Task list resmi: docs/04-TODO.md, bagian RP. Tidak membuat daftar tugas paralel di tasks/todo.md.

## 1. Tujuan dan batas

PANTARA membantu Manager memilih perubahan yang membuat pekerjaan layak dijalankan, lalu memperlihatkan dampak pada orang, tugas lain, jadwal dan beban. Bukan sekadar memaksa orang yang gagal syarat menjadi penerima. Satu rencana penyesuaian menghubungkan empat peran dan data yang sama. Istilah UI tetap Pekerjaan, Tugas, Kebutuhan, Cek dampak, Tetapkan.

Pada implementasi awal, seluruh alur harus benar-benar berfungsi dalam mock FE lewat store/reducer bersama. Kontrak BE disiapkan sejak awal, tetapi koneksi produksi dan narasi AI nyata merupakan tahap integrasi terpisah yang tidak boleh diklaim selesai hanya karena mock bekerja. Tidak ada dependency baru yang direncanakan.

## 2. Audit kemampuan yang sudah ada

| Sudah tersedia | Pengembangan yang diperlukan |
|---|---|
| Pilih orang lain, alasan override, simulasi konflik, keputusan manusia | Satukan menjadi rencana penanganan dengan mitigasi dan pemeriksaan syarat yang konsisten |
| Tugas satu penanggung jawab, serah-terima dan tawaran pengganti freelance | Penyesuaian beberapa tugas sekaligus secara atomik, bukan menambah banyak assignee secara paksa |
| Permintaan perpanjangan tenggat karyawan dan perubahan dari freelance | Masukkan ke rencana yang sama tanpa memberikan freelance tombol persetujuan Manager |
| Jam dasar HR, cuti dua pihak, beban/proyeksi, profil/keahlian | Pakai sebagai fakta preview; jangan mengubah jam dasar/cuti/keahlian hanya untuk meloloskan tugas |
| Daftar/papan/kalender, notifikasi, HR Inbox dan Riwayat keputusan | Tautkan ke task/plan yang sama, refresh setelah commit atau jawaban penerima |
| Kartu kandidat dan batch.review dengan narasi terstruktur | Penjelasan langkah penanganan yang dinamis, terikat snapshot dan bukti |

Bukti kode: components/tugas/candidates.tsx dan simulation.tsx; lib/demo/store.tsx (assignments.length harus satu); lib/demo/work-management.ts; lib/task-permissions.ts; lib/demo/deadline-request.ts; lib/engine/leave.ts dan work-capacity.ts. Folder sumber berada di frontend/src/.

## 3. Alur yang terlihat bagi Manager

Masuk dari kandidat tidak sesuai/tidak ada, kapasitas penuh, atau detail tugas yang terhambat. Aksi: **Atur ulang pekerjaan**. Tanpa menu utama baru; gunakan detail tugas, kandidat dan simulasi yang sudah dikenal.

1. **Pilih cara:** tampilkan penyebab faktual dan opsi yang relevan. Jangan tampilkan kelima opsi bila tidak berkaitan.
2. **Cek dampak:** pilih perubahan konkret. Perlihatkan sebelum → sesudah untuk tugas/penerima, jam, tanggal, tugas lain dan dukungan yang diperlukan.
3. **Tetapkan rencana:** Manager memeriksa ringkasan, alasan dan risiko tersisa. Bila perlu jawaban HR/freelance/pendamping, tampilkan menunggu pihak tersebut; belum dianggap penetapan final.

Sebelum konfirmasi final, task, assignment dan kapasitas aktif tidak berubah. Draf rencana dapat disimpan atau dibatalkan. Rencana batal tidak menghilangkan tugas asal, progres, checklist, hasil atau histori.

Contoh non-IT: tugas Persiapan seminar 12 jam, anggota terdekat hanya memiliki 4 jam. Manager bisa memindahkan tugas lama yang dipilih atau memecah persiapan menjadi Koordinasi tempat 4 jam dan Administrasi peserta 8 jam. Preview memperlihatkan siapa menerima tiap bagian, perubahan kapasitas dan tenggat. Bila semua masih gagal, aplikasi menjelaskan kendala tersisa; tidak mengarang penerima layak.

## 4. Lima pilihan penanganan

| Cara | Yang ditentukan Manager | Hasil yang harus nyata |
|---|---|---|
| Atur ulang beban | Tugas lama mana dipindah/ditunda, penerima pengganti dan tanggalnya | Seluruh perubahan tervalidasi bersama, beban lama berkurang dan beban penerima baru bertambah hanya saat penetapan berlaku |
| Pecah tugas | Bagian, keluaran, estimasi, prasyarat dan penanggung jawab per bagian | Anak tugas tertaut induk; DNA diperiksa per bagian; induk menjadi ringkasan dan tidak dihitung lagi sebagai beban eksekusi |
| Tambah pendamping | Pekerja utama, pendamping, bentuk bantuan dan jam bantuan | Pekerja utama tetap satu; jam pendamping dihitung terpisah; pendamping punya akses tugas terbatas dan tidak mendapat hak Manager |
| Sesuaikan tenggat/lingkup | Tanggal atau keluaran yang diubah dan alasannya | Kalender, prasyarat, estimasi, checklist dan notifikasi diperbarui; histori sebelum/sesudah tersimpan |
| Cari bantuan | Kebutuhan keahlian, jam dan tanggal | Pilih anggota lintas tim yang diizinkan atau kirim kebutuhan ke HR; freelance terdaftar menerima tawaran dan boleh menerima/menolak/minta perubahan |

Tidak ada marketplace, pesan keluar atau rekrutmen otomatis dalam rencana ini. Anggota eksternal yang belum ada di direktori tidak boleh dibuat seolah sudah siap menerima pekerjaan.

## 5. Tanggung jawab dan hak akses

| Peran | Melihat dan melakukan | Batas |
|---|---|---|
| Manager | Membuat rencana, memeriksa dampak lintas tugas/tim yang diizinkan, menetapkan atau membatalkan, meninjau hasil | Tidak menulis progres/hasil atas nama pekerja; tidak mengubah data HR atau memberi persetujuan freelance |
| HR | Menindaklanjuti permintaan kapasitas/keahlian/bantuan staf, memvalidasi data, melihat dampak ketersediaan | Tidak menetapkan tugas, memilih solusi operasional atau menandai tugas selesai |
| Karyawan | Melihat perubahan pada tugas sendiri: apa, mengapa, tenggat dan dukungan; mengajukan keberatan/perubahan; memperbarui progres/hasil sendiri | Tidak mengubah tugas orang lain atau menyetujui rencana Manager. Alur penugasan karyawan yang sudah ada tetap berlaku |
| Freelance | Melihat tawaran/perubahan yang menyangkut dirinya, jam/hasil/tanggal, menerima/menolak/meminta perubahan, mengerjakan tugas setelah penerimaan | Tidak ditetapkan aktif sebelum menerima; tidak melihat beban/keahlian privat anggota lain |

Pendamping adalah keterlibatan dalam tugas, bukan role kelima. Anggota yang menjadi pendamping melihat konteks yang diperlukan dan mencatat bantuannya; akses tersebut tidak memberikan hak mengubah pengerjaan utama. Jam pendamping perlu konfirmasi ketersediaan, dan freelance pendamping tetap harus menerima tawaran.

HR tidak perlu menyetujui setiap rencana. HR dilibatkan bila perlu koreksi data kapasitas, verifikasi kompetensi, perubahan kebijakan kerja atau bantuan anggota baru. Pergeseran tugas dalam kapasitas yang valid tetap keputusan Manager.

## 6. Aturan data, keamanan dan kapasitas

- Pisahkan risiko yang bisa ditangani (misalnya beban, tenggat, kekurangan kompetensi yang dapat didampingi) dari batas yang tidak dapat dilewati oleh override (akses organisasi, akun nonaktif, data ketersediaan tidak diketahui, tugas selesai/ditinjau yang tidak boleh diubah, kebijakan organisasi yang dikunci). Data kosong tidak berarti siap bekerja.
- Cuti yang sudah disetujui tidak dihapus oleh rencana penugasan. Perubahan cuti memakai alur cuti dan persetujuannya sendiri. Penambahan dukungan tidak otomatis membuat kompetensi seseorang terverifikasi.
- Satu sumber perhitungan kapasitas dan periode. Jam rencana dipisahkan dari jam aktual. Jam anak tugas/pendamping/serah-terima tidak dihitung dua kali. Tawaran freelance belum menjadi tugas aktif sebelum diterima.
- Jadwal berubah → rencana preview kedaluwarsa. Server wajib menolak commit berdasarkan revision/snapshot lama dan meminta Manager memeriksa ulang. Preview bukan reservasi diam-diam.
- Commit beberapa perubahan harus atomik. Request ulang memakai idempotency key; kegagalan tidak boleh menyisakan separuh tugas terubah. Pembatalan rencana diterapkan menggunakan tindakan kompensasi tervalidasi, bukan menghapus histori.
- Penolakan freelance atau pendamping tidak melepaskan penanggung jawab lama/pekerjaan yang sudah berlaku. Setelah jawaban diterima, kapasitas divalidasi ulang; bila berubah, kembali ke Manager untuk diperiksa.
- Tugas induk yang dipecah tidak boleh sekaligus dihitung sebagai eksekusi dan ringkasan. Pemetaan sisa jam, hasil/checklist dan dependensi harus ditampilkan sebelum commit; histori pekerjaan lama tetap tersimpan. Induk selesai hanya menurut penyelesaian/tinjauan anak, bukan otomatis saat dibuat.
- Alasan pribadi HR/cuti tidak dibagikan ke peserta lain. Riwayat rencana memuat keputusan kerja dan dampak yang diperlukan, bukan data pribadi berlebihan. Tidak menambah metrik produktivitas per orang.

## 7. Kontrak FE, BE dan AI yang diusulkan

Struktur konseptual tambahan: ResolutionPlan { id, taskId, strategy, status, snapshotRevision, proposedChanges, impactedTaskIds, participants, requirements, decisionReason, remainingRisks, createdBy, decidedBy, timestamps }. proposedChanges memuat perubahan per tugas; participants membedakan penanggung jawab/pendamping dan respons masing-masing. Relasi parentTaskId/container serta komitmen jam bantuan harus disepakati sebelum mengubah model. Gunakan referensi ID, bukan menyalin profil pribadi ke setiap task.

Status internal: draft → waiting (bila butuh HR/jawaban peserta) → ready → applied; cancelled dan stale sebagai hasil alternatif. Status rencana tidak menggantikan status tugas/progres. UI menampilkan bahasa tindakan, misalnya Menunggu HR, Menunggu jawaban freelance atau Periksa ulang dampak.

Kontrak usulan, belum endpoint yang sudah tersedia:
- Preview: kirim taskId, strategi dan perubahan yang diusulkan; terima revision, perubahan tervalidasi, dampak, risiko, batas yang gagal dan pihak yang perlu merespons.
- Commit: planId, revision dan idempotency key; server memeriksa otorisasi, kapasitas, dependensi serta respons yang diperlukan, lalu mengembalikan semua task/profil/keputusan yang berubah.
- Respons peserta/HR: hanya untuk pihak dan rencana yang berhak, dengan audit perubahan; tidak menerima client-supplied role atau status final sebagai otoritas.

BE menentukan fakta, kelayakan, urutan solusi yang dapat dihitung dan transaksi. AI boleh mengusulkan pecahan/meringkas alasan berdasarkan fakta, tetapi tidak menetapkan, mengubah skor, mengisi kapasitas kosong atau mengklaim persetujuan. Saran pecahan harus dikoreksi Manager dan kebutuhan tiap anak dikonfirmasi. Narasi terikat planId + snapshot; stale/tidak tersedia/gagal harus jelas dan memakai penjelasan deterministik. Browser tidak memanggil LLM langsung. Kontrak mengikuti AI-PRIMITIVES dan CANDIDATE-API-CONTRACT yang sudah ada.

## 8. Integrasi antarlaman

| Halaman/area | Perubahan yang harus terlihat |
|---|---|
| Kandidat dan simulasi | Kendala → pilihan penanganan → preview sebelum/sesudah; kandidat tetap bukan keputusan AI |
| Detail tugas | Rencana aktif/riwayat, induk–anak, pendamping, alasan perubahan, respons yang masih ditunggu |
| Tugas, papan, pekerjaan | Satu data tugas yang sama; anak tidak menjadi duplikasi induk; progres pekerja masing-masing |
| Beban kerja dan profil | Kapasitas baru konsisten, termasuk bantuan dan dampak cuti, tanpa menambah jam dasar HR |
| Kalender | Tanggal/penanggung jawab baru dan tugas anak sesuai commit, draf belum menjadi jadwal aktif |
| Kerja saya / Freelance | Tugas dan perubahan yang relevan saja, jawaban tawaran, akses pendamping terbatas, progres/hasil tetap milik pelaksana |
| Kelola cuti / HR Inbox | Permintaan data/bantuan terkait plan; cuti dan otoritas HR tetap memakai alur sendiri |
| Dashboard/notifikasi | Tindakan berikutnya untuk orang yang tepat; notifikasi lama ditandai tidak lagi relevan bila rencana berubah |
| Graf relasi | Relasi pekerja, pendamping dan tugas anak terpisah, tanpa memperlihatkan data pribadi baru |
| Riwayat keputusan | Alasan Manager, snapshot, perubahan, jawaban pihak terkait dan risiko tersisa dapat ditelusuri |

## 9. Tahapan implementasi dan task

Task ID resmi, checklist dan status dicatat di docs/04-TODO.md. Implementasi mengikuti tahap berikut; status dan bukti terbaru berada di docs/04-TODO.md. Ukuran S = 1–2 file, M = 3–5 file per irisan; bila lebih besar, pecah sebelum coding.

### Tahap A — fondasi dan atur ulang beban (prioritas pertama)

RP1 — Kontrak rencana dan matriks izin. Dependensi: tidak ada. Ukuran M. Lokasi: lib/demo/types.ts, lib/task-permissions.ts, kontrak resolution baru, tes izin.
- Kriteria: data lama tetap dapat dibaca; empat peran memiliki batas eksplisit; preview dan commit dibedakan dengan snapshot/idempotency.
- Verifikasi: tes payload/otorisasi lintas organisasi/peran serta seluruh pemeriksaan repo. Ini rancangan BE dan mock bersama, bukan implementasi API produksi terselubung.

RP2 — Diagnosis yang mengarah ke tindakan. Dependensi RP1. Ukuran M. Lokasi: engine/score.ts atau helper diagnosis baru, candidates.tsx, batch rincian dan tes terkait.
- Kriteria: sebab dan opsi berasal dari data aktual; data kosong/cuti dibedakan dari kurang keahlian/beban; kasus tanpa solusi memberi hasil jujur dan tidak membuat kandidat palsu.
- Verifikasi: kasus kapasitas penuh, kompetensi kurang, cuti, null dan batas kerja, plus browser Manager/HR sesuai akses.

RP3 — Preview perubahan beban lintas tugas. Dependensi RP1–2. Ukuran M. Lokasi: helper rencana baru, simulation.tsx, komponen preview dan tes.
- Kriteria: Manager memilih tugas yang dipindah/ditunda dan penerima/tanggal; dampak seluruh tugas dihitung bersama; belum ada mutation sebelum penetapan.
- Verifikasi: estimasi/tanggal/cuti/cadangan, tidak ada kebocoran state atau penghitungan dua kali; keyboard/ponsel.

RP4 — Terapkan rencana dan sambungkan pihak terkait. Dependensi RP3. Ukuran M; pisah mock reducer dan API bila melampaui 5 file.
- Lokasi: demo/store.tsx, permissions, notifikasi/HR request, adapter API dan tes transaksi.
- Kriteria: perubahan internal yang siap diterapkan atomik; kebutuhan HR/jawaban freelance tetap menunggu; worker melihat perubahan sendiri dan riwayat keputusan sama.
- Verifikasi: empat peran, pending/ditolak/stale/retry/batal, rollback dan end-to-end kapasitas sebelum/sesudah.

Checkpoint A: demo utuh Manager membuat rencana → HR hanya jika dibutuhkan → pekerja melihat perubahan → beban/jadwal/riwayat konsisten. Audit UX sebelum membuka strategi lain.

### Tahap B — pecah tugas (prioritas kedua)

RP5 — Draf pecahan dan tinjauan kebutuhan. Dependensi RP1–4. Ukuran M. Lokasi: tipe relasi tugas, helper pemecahan, panel Manager dan tes.
- Kriteria: judul/keluaran/estimasi/dependensi per bagian dapat diperiksa; saran AI/manual belum membuat task aktif; tiap kebutuhan anak perlu konfirmasi.
- Verifikasi: tugas 12 jam → 4+8 jam, estimasi berubah secara eksplisit, dependensi melingkar/ID tak sah ditolak.

RP6 — Terapkan relasi induk–anak. Dependensi RP5. Ukuran M. Lokasi: reducer/model transaksi, work-management, agregasi progres dan tes.
- Kriteria: satu penanggung jawab per anak; jam/progres/histori asal tidak hilang atau dihitung dua kali; penyelesaian induk menunggu anak dan aturan tinjauan.
- Verifikasi: pecah tugas belum berjalan vs sedang berjalan, commit gagal/retry/batal, hasil/checklist dan perhitungan kapasitas.

RP7 — Integrasi tampilan pecahan. Dependensi RP6. Ukuran M; pisah kalender/graf dari daftar/progres bila perlu.
- Lokasi: task-detail, workspace/board, kalender/graf, notifikasi pekerja dan tes.
- Kriteria: daftar/papan/kalender/profil membuka data anak yang sama; pekerja hanya mengerjakan bagian yang ditugaskan; Manager meninjau ringkasan induk.
- Verifikasi: tidak ada hitungan ganda pada dashboard/progres/graf, filter/pagination/keyboard/mobile.

Checkpoint B: tugas 12 jam dibagi ke dua anggota; progres salah satu anak tidak menyelesaikan anak lain/induk dan estimasi total hanya dihitung sekali.

### Tahap C — pendampingan

RP8 — Rencana bantuan dan kapasitas pendamping. Dependensi RP1–4. Ukuran M. Lokasi: tipe keterlibatan, helper kapasitas dan UI rencana.
- Kriteria: penanggung jawab tetap satu; jam bantuan terukur dan mengurangi kapasitas pendamping; kekurangan kompetensi tetap terlihat sampai syarat penanganan terpenuhi.
- Verifikasi: pendamping penuh/cuti/null/yang sama dengan pekerja, jam nol/negatif dan keahlian yang tidak sesuai.

RP9 — Jawaban dan akses pendamping. Dependensi RP8. Ukuran M. Lokasi: izin tugas, Kerja saya/Freelance, respons, notifikasi dan tes.
- Kriteria: pihak terkait melihat permintaan bantuan dan konteks terbatas; freelance pendamping wajib menerima; pendamping tidak memperoleh hak mengubah progres/hasil utama.
- Verifikasi: menerima/menolak/perubahan kapasitas sebelum jawaban, akses data orang lain dan histori bantuan.

Checkpoint C: pekerjaan utama dan bantuan terlihat pada kedua profil, jam tidak digandakan, hak eksekusi tetap terpisah.

### Tahap D — tenggat/lingkup dan bantuan tambahan

RP10 — Perubahan lingkup/jadwal melalui rencana. Dependensi RP1–4. Ukuran M. Lokasi: deadline-request, konfigurasi tugas/checklist, preview dan tes.
- Kriteria: gunakan permintaan perpanjangan yang sudah ada; perubahan estimasi/hasil perlu tinjauan ulang; kalender/dependensi/notifikasi mengikuti keputusan terakhir.
- Verifikasi: pengajuan ganda, snapshot berubah, proposal freelance dan pembatalan tanpa menghilangkan progres.

RP11 — Bantuan lintas tim/freelance/HR. Dependensi RP1–4 dan RP9 untuk bantuan pendamping. Ukuran M per irisan.
- Lokasi: pemilih anggota berizin, HR request, proposal/replacementReply, notifikasi dan tes.
- Kriteria: hanya anggota direktori yang nyata dan diizinkan; kebutuhan anggota baru masuk HR; penolakan tawaran tidak mengubah tugas atau penanggung jawab yang masih berlaku.
- Verifikasi: respons terlambat, kapasitas berubah, tidak ada penerima baru, konfirmasi ulang dan alur HR empat peran.

### Tahap E — integrasi nyata dan penerimaan

RP12 — Integrasi BE dan AI berbasis kontrak. Dependensi RP1 serta setiap strategi yang sudah lolos mock. Ukuran M per endpoint/strategi.
- Lokasi: kontrak/adapter FE; backend layanan dan transaksi (pekerjaan BE terpisah); fixture kontrak.
- Kriteria: BE memvalidasi akses/revisi/kapasitas secara otoritatif; AI hanya narasi/saran berdasarkan bukti; timeout/stale/AI mati tetap menghasilkan UI jujur tanpa mengubah keputusan.
- Verifikasi: endpoint nyata, transaksi/idempotency, otorisasi organisasi, pemadaman narasi dan konsistensi snapshot. Tidak menandai integrasi nyata selesai bila hanya fixture/mock.

RP13 — Audit penerimaan seluruh peran dan regresi. Dependensi seluruh strategi yang akan dirilis. Ukuran M per alur.
- Kriteria: kasus non-IT bisa diselesaikan dari awal sampai hasil; seluruh halaman terkait sinkron; tidak ada kontrol kosong atau fitur yang hanya tampak berjalan.
- Verifikasi: test, build, typecheck, lint, Knip, diff check, browser empat peran 320/375/768/1440, keyboard/reduced-motion/empty/error/loading; alur inti buat tugas → DNA → kandidat → simulasi → penetapan tetap lulus.

## 10. Kriteria selesai untuk setiap strategi

1. Ada tindakan nyata, hasil tersimpan, dan perubahan terlihat pada seluruh pihak yang terdampak.
2. Tanggung jawab tiap role benar pada UI serta backend/store, bukan hanya tombol disembunyikan.
3. Batal/ditolak/stale/error tidak merusak pekerjaan yang sudah berjalan. Semua pemeriksaan wajib proyek hijau dan TODO/dokumentasi diperbarui.

## 11. Keputusan yang masih perlu dimatangkan saat implementasi

- Kebijakan organisasi tentang batas yang dapat ditangani dan yang benar-benar tidak boleh dilewati; default aman mengikuti data/otoritas yang sekarang dan tidak mengarang pengecualian otomatis.
- Kontrak BE untuk versi snapshot, transaksi banyak tugas, relasi induk–anak dan komitmen pendamping. Ini dependensi RP1/RP12 sebelum dipakai dengan data nyata.
- Lingkup bantuan freelance tetap mengikuti kontrak kerja di luar aplikasi; rencana tidak mengasumsikan marketplace, pembelian jasa atau perubahan biaya otomatis.

Tidak ada pertanyaan ini yang memblokir penyusunan rencana. Belum ada perubahan model, halaman atau API yang dieksekusi pada tahap perencanaan ini.


## Koreksi cakupan setelah audit pengguna
Permintaan terbaru menggantikan rancangan penyesuaian beberapa tugas sekaligus di atas: dialog pada detail tugas hanya mengubah tugas asal. Ganti penanggung jawab, jadwal/lingkup, pendamping, pecah tugas dan HR dipisahkan menurut fungsi; tidak ada pilihan menambahkan tugas lain dalam dialog. Penugasan massal tetap alur tersendiri. Perubahan lintas tugas pada rencana lama diblokir dan harus disusun ulang dengan cakupan yang jelas.
