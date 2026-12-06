# Rencana penyesuaian pekerjaan — kontrak v1

Implementasi 4 Desember 2026. Mendukung Manager, HR, Karyawan dan Freelance. Pemilihan serta penetapan tetap deterministik dan manusiawi; AI hanya menjelaskan fakta.

## Alur dan sumber data

1. Dari detail tugas, kandidat, simulasi atau rincian penugasan massal, pilih **Atur ulang pekerjaan**. Profil anggota juga menautkan tindakan pada tugas aktifnya.
2. Pilih ganti penanggung jawab, pecah tugas, pendamping, jadwal/lingkup, atau bantuan HR. Opsi disesuaikan fakta tugas dan direktori anggota aktif.
3. Isi perubahan konkret dan alasan. Pratinjau menampilkan perubahan, selisih estimasi aktif, kendala, risiko serta pihak yang perlu menjawab.
4. Rencana internal yang valid dapat langsung ditetapkan. Pendamping/freelance harus menerima terlebih dahulu. HR hanya menjawab permintaan bantuan/data; jawabannya tidak membuat penerima baru secara otomatis.
5. Pekerja melihat perubahan sendiri. Jam dukungan terpisah dari pekerja utama. Induk pecahan menjadi ringkasan; hanya bagian eksekusi yang masuk beban, daftar/papan/kalender.

Frontend mock menggunakan store dan fungsi murni `frontend/src/lib/resolution/`. Mode API memakai `frontend/src/lib/resolution/client.ts`, proxy Next `/api/v1`, dan adapter Django `backend/work/resolution*.py`. Server membaca database sendiri; tidak menerima snapshot tugas, kapasitas, role, persetujuan atau hasil AI dari browser sebagai otoritas.

## Task DNA

`POST /api/v1/tasks/{id}/analyze-dna` membuat proposal berversi. `PUT /api/v1/tasks/{id}/confirm-dna` menerima token `version` terbaru dan koreksi Manager. Konfirmasi stale, sumber tugas berubah, atau konfirmasi ulang ditolak. Backend menyimpan `proposal`, `final`, `model`, `prompt`, serta snapshot sumber.

Backend belum FE-compatible penuh: `quote` dan `spread` dikembalikan `null`, tanpa confidence atau kutipan buatan. Jev dipanggil hanya backend; fallback menghasilkan DNA manual kosong.

### Aktivasi dan handoff Task DNA

1. Atur `TYPESAFE_API_KEY` hanya di environment backend. Jangan memakai nama `NEXT_PUBLIC_*` atau menyimpan nilainya di repository.
2. Jalankan `uv sync`, `uv run python manage.py migrate`, lalu `uv run python manage.py check` dari `backend/`.
3. Pastikan Django User aktif terhubung ke Member berperan `TEAM_LEAD` dan menjadi `Team.manager`.
4. Uji `POST /api/v1/tasks/{id}/analyze-dna`. Tanpa key atau saat penyedia gagal, respons valid berstatus `manual_required` dengan kebutuhan kosong.
5. Manager memeriksa dan mengoreksi proposal, lalu mengirim `PUT /api/v1/tasks/{id}/confirm-dna` dengan `version`, `requirements`, `complexity`, `effortSize`, dan `dependencies`.

Contoh konfirmasi:

```json
{
  "version": 1,
  "requirements": [{ "competencyId": "<uuid-katalog>", "level": 3 }],
  "complexity": 3,
  "effortSize": "L",
  "dependencies": [{ "taskId": "<uuid-tugas>" }]
}
```

`complexity` menerima 1–4. `effortSize` menerima `S`, `M`, `L`, atau `XL`; backend memetakan ukuran tersebut secara deterministik ke 3, 6, 12, atau 20 jam. ID harus berasal dari katalog dan proyek yang sama. Proposal stale, sumber tugas berubah, dependensi siklik, atau konfirmasi ulang ditolak dengan HTTP 400.

Jev hanya mengusulkan Task DNA. Ranking kandidat, simulasi, hitungan kapasitas, dan penetapan penerima tetap dilakukan engine deterministik serta Manager.

## Endpoint

Semua endpoint di bawah `/api/v1` tanpa trailing slash. Cookie session Django dan CSRF berlaku; caller tidak boleh mengirim role/identitas pemberi keputusan.

| Metode / path | Wewenang / hasil |
|---|---|
| GET `/auth/csrf` | Menyiapkan CSRF cookie dan token |
| POST `/auth/login` | Email + password Django user yang terkait Member aktif; rotasi session/CSRF |
| GET `/auth/me`, POST `/auth/logout` | Akun aktif / keluar |
| GET `/workspace/bootstrap` | DTO frontend; worker hanya tugas sendiri/dukungan dan data minimum anggota terkait |
| GET `/resolutions` | Rencana yang berhak dilihat akun; detail perubahan orang lain dan audit disaring untuk worker |
| POST `/resolutions/preview` | Manager; `{id,input}` → ResolutionPreview, tanpa menulis tugas |
| POST `/resolutions` | Manager; `{id,input}` → `{plan}` draf; menyimpan ulang mengulangi pemeriksaan/jawaban |
| POST `/resolutions/{id}/request` | Manager; draf → ready atau waiting |
| POST `/resolutions/{id}/answer` | HR untuk kebutuhan HR; peserta terkait untuk jawaban sendiri; `{accept,note}` |
| POST `/resolutions/{id}/apply` | Manager; `{key}` idempotency key; `{plan,tasks}` setelah transaksi berhasil |
| POST `/resolutions/{id}/cancel` | Manager; tugas yang sedang berlaku tidak berubah; applied tidak dapat dibatalkan diam-diam |
| POST `/resolutions/{id}/explanation` | Manager; `{revision}` → narasi berbasis snapshot; tidak mengubah tugas |
| POST `/tasks/{id}/support-complete` | Pendamping terkait saja; membebaskan jam bantuan aktif |
| GET `/tasks/{id}` | Detail sesuai ruang kerja dan keterlibatan |
| PATCH `/tasks/{id}/workflow` | Pekerja utama aktif saja; penyelesaian memerlukan checklist dan jam aktual |
| PATCH `/tasks/{id}/execution-data` | Pekerja utama; checklist completion, hasil, tautan HTTP(S), sisa estimasi |
| POST `/tasks/{id}/review-work` | Manager meninjau hasil yang diajukan |
| POST `/tasks/{id}/comments` | Manager/pelaksana/pendamping yang memiliki akses tugas |
| GET `/notifications`, POST `/notifications/{id}/read` | Notifikasi penyesuaian sesuai akun |

## DTO rencana

`schemaVersion: 1`, `id`, `input`, `revision`, `status`, `approvals`, `createdBy`, `createdAt`, `updatedAt`, opsional `commitKey` dan `audit` untuk pihak berwenang.

Status: `draft → waiting → ready → applied`, atau `draft → ready → applied`; penolakan menjadi `cancelled`. Snapshot berubah harus diperiksa kembali; mock juga menandai jawaban kedaluwarsa `stale`. Menyimpan ulang membangun revision dan approval baru.

Input:
- `taskId`, `strategy: reallocate | split | support | reschedule | staffing`, `reason` minimal 10 karakter.
- `changes[]`: `taskId`, opsional `memberId`, `startDate`, `dueDate`, `dueTime` WIB, `remainingHours`, `description`, `requirements`, `requirementsConfirmed`. Perubahan lingkup memerlukan estimasi dan konfirmasi kebutuhan; kompetensi dapat dikoreksi dari katalog.
- `parts[]`: `id`, `title`, `description`, `hours`, `memberId`, `startDate`, `dueDate`, `dueTime`, `requirements`, `dependencies[]`, `confirmed`, `checklist[]`. Setiap bagian dikonfirmasi; prasyarat melingkar ditolak. ID pada API berupa UUID.
- `support`: tepat `memberId`, `hours`, `note`; tidak boleh menyisipkan status selesai/persetujuan.
- `hrRequest`: kebutuhan bantuan, bukan profil rekrutmen fiktif.

Preview: `revision`, `blockers[]`, `warnings[]`, `approvals[]`, `changes[]`, `impacts[{memberId,before,after,available}]`, `summary`. `before/after` adalah total estimasi tugas aktif, bukan skor produktivitas atau jam aktual. Beban mingguan dan jam sebelum tenggat diperiksa terpisah.

## Transaksi, kebijakan dan histori

- Snapshot server SHA-256 mencakup tugas, anggota, kapasitas/cuti, tanggal server, kebijakan dan kesiapan akses. Token mock hanya penanda perubahan; bukan otentikasi.
- Apply mengunci transaksi workspace/tugas/profil, memeriksa revision, persetujuan, kompetensi, akun aktif, ketersediaan dan batas mingguan termasuk minggu mendatang. Gagal di tengah penulisan mengembalikan seluruh transaksi.
- Kebutuhan akses kerja mengikuti `AdaptiveEngine.calculate_access` yang sudah ada. Dukungan mentor tidak dapat melewati akses yang belum siap, akun nonaktif, jam kosong/null atau batas kerja HR.
- Risiko kekurangan waktu ditampilkan; cadangan tidak diubah untuk meloloskan rencana. Cuti yang berlaku tetap dipertahankan.
- Satu pekerja utama per bagian. Dukungan tidak memberikan hak memperbarui hasil/progres pekerja utama.
- Induk tidak dihitung lagi sebagai beban eksekusi. Langkah sebelumnya dipertahankan sebagai `originalChecklist` yang dapat dibaca; langkah bagian dikerjakan pemilik masing-masing. Hasil, jam sebelumnya dan histori induk tetap tercatat.
- Pengajuan tenggat yang sesuai dengan perubahan disetujui bersama penetapan Manager; pengajuan lama pada tugas yang dipecah tidak dianggap izin otomatis untuk seluruh bagian.
- Audit rencana mencatat sebelum/sesudah, alasan, risiko dan jawaban. Pengulangan apply dengan key yang sama tidak membuat penetapan baru.

## Menyalakan backend dan AI

1. Gunakan lingkungan backend dengan dependency pada `backend/requirements.txt`; jalankan `python manage.py migrate`. Migrasi baru menambah kolom nullable, role HR/freelance, relasi induk dan ResolutionPlan; tidak menghapus data lama.
2. Hubungkan Django User aktif ke Member. Sumber jam adalah WorkProfile `available_hours`, `weekly_limit`, `leave_dates`; data tidak diisi otomatis 32/40 jam bila belum tersedia. Pemetaan HRIS dan persetujuan cuti produksi tetap milik backend/HR.
3. `NEXT_PUBLIC_DATA_MODE=api` dan `BACKEND_INTERNAL_URL=http://127.0.0.1:8000` untuk koneksi FE. Restart/rebuild Next setelah mengganti mode. Preview sekarang tetap memakai mode mock dan akun demo FE yang sudah ada.
4. Atur origin deployment pada `CSRF_TRUSTED_ORIGINS`. Cookie/CSRF diteruskan proxy; kunci AI tidak boleh menjadi variabel `NEXT_PUBLIC_*`.
5. Atur server `PANTARA_RESOLUTION_AI_URL` ke layanan AI/gateway milik BE dan opsional `PANTARA_RESOLUTION_AI_KEY`. Ini kontrak gateway terstruktur di bawah, bukan URL chat-completions provider tanpa adapter.

Request AI: `schemaVersion`, `planId`, `revision`, instruksi tetap, `facts{strategy,reason,changes,impacts,warnings,blockers}`, `evidenceIds[]`. Tidak mengirim email, kebutuhan akses pribadi, alasan cuti atau cookie session. URL/prompt/role tidak berasal dari browser.

Response gateway:

```json
{
  "planId": "UUID rencana yang sama",
  "revision": "revision yang sama",
  "summary": "Penjelasan singkat dari fakta rencana",
  "reasons": [{ "text": "Alasan berbasis fakta", "evidenceIds": ["ID bukti dari request"] }]
}
```

Server memvalidasi ID/revision/bukti, ukuran dan timeout. Teks dirender sebagai teks React. Tanpa konfigurasi, timeout atau respons tidak sah: `status: unavailable`, `source: rules`; hasil aturan tetap tersedia. AI tidak menyetujui, memberi skor, menambah kapasitas atau menulis penugasan.

## Bukti verifikasi dan batas

- Tes unit frontend mencakup preview immutable, role, stale/retry, atomic lifecycle, pendamping, freelance, HR, split, checklist asal, lingkup, prasyarat dan batas minggu mendatang.
- Tes Django mencakup isolasi workspace, session/CSRF, empat role, commit/rollback/idempotency, dukungan/penolakan, split/progres induk, akses kerja dan HTTP AI gateway uji.
- Browser menggunakan database uji terisolasi untuk fetch sungguhan: Chrome → Next proxy → Django, empat role dan pembaruan progres. Pengujian tidak memakai data produksi.
- UI mock diuji empat role, preview tanpa perubahan, 12 jam menjadi 4+8, HR tanpa penerima fiktif, dan pendampingan. Dialog diuji 1440/768/375/320 px, keyboard, overflow dan screenshot.
- Tidak ada layanan LLM/HRIS produksi atau kredensial baru yang diaktifkan. Adapter ini mencakup alur penyesuaian dan endpoint pendukung di atas; endpoint legacy lainnya bukan otomatis sudah dipetakan atau diaudit ke kontrak frontend v1. Review keamanan API legacy tetap diperlukan sebelum deployment produksi.
- Host uji Python 3.13 menjalankan SQLite dengan dependency Django/DRF yang sudah dideklarasikan. Instalasi seluruh requirements terkendala wheel `psycopg2-binary==2.9.9` di Python 3.13; tidak mengubah pin untuk melewati kendala. Gunakan lingkungan yang kompatibel untuk instalasi lengkap.


## Batas cakupan satu tugas — koreksi audit
Setiap rencana mengubah satu tugas asal yang ditunjuk input.taskId. Semua item changes harus merujuk ID yang sama; perubahan tugas lain ditolak pada preview/request/apply, termasuk rencana lama. Split membuat anak baru dari tugas asal; tidak memasukkan tugas terpisah yang sudah ada.

- reallocate (UI Ganti penanggung jawab): hanya penerima baru, wajib berbeda. Jadwal, estimasi dan kebutuhan tetap.
- reschedule: tanggal, estimasi, lingkup dan kebutuhan; tidak mengganti penerima.
- support: menambah pendamping dengan lingkup/jam dan jawaban sendiri; tidak mengganti pekerja utama.
- split: bagian baru beserta penerima/hasilnya; tidak menerima changes, dan bantuan aktif harus diselesaikan dahulu agar tidak hilang.
- staffing: permintaan HR minimal 10 karakter atau pemilihan penerima nyata untuk tugas asal. Konfirmasi HR tidak menetapkan orang secara otomatis.

parts, support dan hrRequest hanya berlaku untuk jenis masing-masing. Isian lintas jenis ditolak; UI mengosongkannya ketika berganti jenis. Metadata lama yang tidak berubah boleh disertakan untuk kompatibilitas, tetapi tidak memberi hak mengubah jadwal pada jenis lain. Pendamping aktif tidak boleh merangkap penerima utama. Persetujuan, revision, idempotency dan transaksi tetap wajib. AI tidak dapat memperluas cakupan melalui narasi.
