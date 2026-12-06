# 03 — ARCHITECTURE & Rencana Build

> Turunan dari 01-PRD. Prioritas: alur inti jalan stabil. ID task = ID di 04-TODO.
> **Fase sekarang: M0 Mockup frontend (tenggat Kamis, 22 Okt 2026).** Hanya folder `frontend/` yang dikerjakan; data contoh di seed, AI dan backend dipalsukan. Milestone M1 dan seterusnya didokumentasikan untuk tahap MVP.

## 1. Stack

**CTX1, 2 Des 2026:** `candidateHistory` memfilter tugas berdasarkan penerima atau riwayat keputusan kandidat, mengecualikan tugas yang sedang dipertimbangkan, dan memilih beban aktif/riwayat kompetensi relevan. `candidateGraph` membawa satu member, kompetensi terkait, tugas pada halaman riwayat (maksimum 6), dan proyek tugas tersebut. Mesin graf lama dipakai ulang dengan opsi eksplisit `includeCompleted`; graf tim tetap mengecualikan tugas selesai secara default. Sisi tercatat mengakomodasi penugasan terdahulu/tawaran; sisi kompetensi pekerjaan berasal dari competencyIds. Panel native Modal menampilkan bukti hasil, jam aktual, sumber kompetensi, kapasitas/cadangan/cuti; belum ada data ditampilkan sebagai belum tercatat. Tidak menambah kontrak API/model dan tidak mengubah skor rekomendasi.

**Proporsi isi UX5:** pembesaran hanya pada grafik, label dan angka kartu distribusi; container query menyesuaikan isi terhadap lebar kartu. Bagian beban tinggi memakai tiga chip profil dan tautan kapasitas. Tidak menambahkan data atau mengubah perhitungan. Dimensi wadah dibandingkan dalam browser sebelum/sesudah pada empat lebar viewport.

**Variasi grafik UX4:** SVG donut untuk komposisi tugas, SVG gauge setengah lingkaran untuk rasio jam tim, progress native horizontal dalam daftar proyek ringkas. Gauge membatasi panjang busur sampai 100% tetapi tetap menampilkan angka aktual dan kelebihan jam jika melampaui kapasitas. Grafik hanya dirender saat denominator tersedia; semua nilai memiliki padanan teks. Tidak mengubah perhitungan penugasan dan kapasitas.

**Dashboard infografis (UX3):** empat kartu ringkasan berjajar di atas sesuai arahan user, diikuti donut SVG dan diagram batang. `taskDistribution` menghitung tugas aktif dalam empat kategori yang saling lepas; tugas terhambat tidak dihitung lagi sebagai ditetapkan, draf/selesai dikeluarkan dari grafik aktif. Donut memiliki legenda dengan label serta angka; nilai nol tidak membuat segmen palsu. Progress proyek memakai jumlah selesai dari seluruh tugas proyek. Jam tim hanya menjumlahkan anggota yang memiliki data kapasitas dan menyebut cakupannya; denominator nol ditampilkan sebagai teks. CSS Modules mengisolasi grafik; tanpa dependency/model/engine baru. Alasan masalah tetap teks yang dapat dibuka.

**Mapping Manager berbasis proyek (1 Des 2026, UX2):** arahan user terbaru menggantikan Hub sebagai tujuan awal Manager. Login tanpa `next` yang valid dan logo memakai `account.home`; bookmark valid tetap dihormati sesuai akses peran. Lima menu utama: Dashboard, Proyek, Tugas, Beban kerja, Tim; Hub tetap tersedia di Lainnya. Pembuatan proyek dari `/proyek?buat=1` memakai Suspense untuk parameter server dan membawa Manager ke detail proyek setelah tersimpan. Ringkasan proyek dihitung dari status tugas melalui `lib/project-summary.ts` (tanpa field/model baru); draf dan tugas selesai tidak dihitung sebagai hambatan aktif. Filter `proyek` mengikuti daftar/papan/kalender dan pembuatan tugas. Engine rekomendasi, tinjauan kebutuhan dan konfirmasi akhir tetap sama.

**Revisi UX Manager (1 Des 2026):** seluruh rekomendasi audit UX disetujui user. Implementasi tetap pada rute dan engine yang sama; menu dikelompokkan, detail teknis dibuka saat diperlukan, beranda memprioritaskan keputusan, dan alur empat tahap tetap memerlukan tinjauan kebutuhan serta konfirmasi final. Rincian perilaku di `08-DESIGN.md`, task UX1 di `04-TODO.md`. Parameter `proyek` dibaca pada server di dalam Suspense dan dikirim sebagai konteks awal form; nilai invalid kembali ke proyek tersedia.

**Peran preview frontend (1 Des 2026):** hanya `manager`, `hr`, `karyawan`, `freelance`. Manager mengelola operasi serta pengaturan ruang kerja; HR tetap terpisah; Karyawan dan Freelance hanya area `/saya` serta halaman akun. Akun statis: `manager@pantara.id`, `hr@pantara.id`, `karyawan@pantara.id`, `freelance@pantara.id`; sandi bersama `pantara2026`. Akun lama krisna/manajer/bima tetap alias untuk kompatibilitas sesi. Mode lokal `NEXT_PUBLIC_DATA_MODE=mock`, tanpa backend. Nilai data/API lama `admin/manajer/anggota/hr` dipertahankan pada batas data: `lib/roles.ts` memetakan Admin/Manajer ke Manager serta membedakan Karyawan/Freelance melalui `employmentType`. Ini bukan perubahan kontrak backend; akun Freelance statis memakai profil Hana yang sudah bertipe freelancer.

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Frontend | Next.js (App Router) + TypeScript strict + Tailwind CSS v4 | Wajib (proposal §3.1); App Router memisahkan area `(marketing)` dan `(app)` |
| Komponen UI | Shell & kelas CSS template Soft Op Dashboard, port persis dari K-DASP (`components/shell/`, `components/ui/index.tsx`, `globals.css`) | Keputusan user: tampilan harus sama persis dengan template (Q13) |
| Ikon | lucide-react, stroke 1.75 | Satu keluarga, sama dengan template (A1) |
| Font | Onest + JetBrains Mono via `next/font/google` (di-self-host saat build) | Template Soft Op Dashboard; A11 |
| Visualisasi data | Tanpa library: batang kapasitas & perbandingan sebelum/sesudah dibuat dengan elemen HTML + token | Datanya sederhana (rasio, batang); ponytail. Tambah library hanya bila Laporan (P23) butuh grafik tren |
| State mockup (M0) | React context + seed TypeScript di `src/lib/demo/`, tersimpan di memori (reset saat reload) + `sessionStorage` opsional | Tanpa backend; cukup untuk demo alur |
| Mesin keputusan (M0) | TypeScript murni di `src/lib/engine/` (syarat wajib, skor, what-if) + Vitest | Demo memakai logika yang sama dengan spesifikasi; nanti dipindah ke Python dengan test yang sama |
| Backend & API (M1+) | Django 5 + Django REST Framework | Wajib (proposal) |
| Mesin keputusan (M3+) | Python + Google OR-Tools (CP-SAT untuk alokasi batch) | Wajib (proposal); R12 |
| AI (M2+) | LLM dengan structured output (JSON schema), 5 sampel per tugas untuk probabilitas; atau decision model (mis. Jev) untuk primitif ya/tidak & score | Lihat §5; penyedia diputuskan di AI1 dari eval biaya & akurasi (00-BRIEF P5) |
| Database (M1+) | PostgreSQL 16 | Wajib (proposal) |
| Auth (M1+) | Session Django + CSRF (cookie httpOnly, SameSite=Lax), peran manajer/anggota/admin | Bawaan Django, tanpa dependency tambahan |
| Animasi landing | Menunggu jawaban user (00-BRIEF P2). Default: transisi CSS dengan token gerak | Lenis + Motion Primitives hanya bila user memilih "rekomendasi" |
| Hosting | M0: hosting Next.js gratis (mis. Vercel Hobby) `[asumsi]`; bukan static export karena tugas yang dibuat saat demo butuh rute dinamis `/tugas/[id]`. MVP: Docker Compose + VPS + Nginx + HTTPS | Proposal §3.1 |
| Package manager | npm (frontend), uv atau pip + venv (backend) `[asumsi]` | Default |

## 2. Perintah Verifikasi & Setup
| Cek | Perintah |
|---|---|
| Install FE | `cd frontend && npm install` |
| Dev FE | `npm run dev` (http://localhost:3000) |
| Token desain | `npx -p @google/design.md designmd export --format css-tailwind ../docs/08-DESIGN.md > src/styles/theme.css` |
| Test FE | `npm run test` (Vitest) |
| Build FE | `npm run build` |
| Typecheck FE | `npx tsc --noEmit` |
| Lint FE | `npm run lint` |
| Dead code FE | `npx knip` |
| Install BE *(M1+)* | `cd backend && uv sync` |
| Dev BE *(M1+)* | `uv run python manage.py runserver` · DB: `docker compose up -d db` |
| Migrasi / seed *(M1+)* | `uv run python manage.py migrate && uv run python manage.py seed_demo` |
| Test BE *(M1+)* | `uv run pytest` |
| Lint & dead code BE *(M1+)* | `uv run ruff check . && uv run vulture apps` |
| Eval AI *(M2+)* | `uv run python eval/run_task_dna.py` → akurasi per primitif |
| Alur inti | Manual: Masuk sebagai manajer (krisna@pantara.id) → Buat tugas "Integrasi autentikasi" → konfirmasi Task DNA → pilih kandidat #1 → simulasi → Tetapkan → cek utilisasi Bima naik di Dasbor, Tim, Kapasitas. M1+: test e2e Playwright `[asumsi]` |

## 3. Model Data

**Perluasan frontend pekerjaan umum (GW1, 2 Desember 2026):** Project dipakai sebagai kelompok pekerjaan dengan `kind` opsional (`project/activity/operations`); `dueDate` kosong berarti operasional tanpa tanggal akhir. Task memakai `projectId: ""` untuk tugas mandiri. Field tambahan opsional meliputi checklist, tautan hasil, persetujuan hasil, sumber permintaan, frekuensi/sumber/siklus rutin berikutnya, hambatan dan pihak yang ditunggu, rencana/tawaran/riwayat serah terima. `WorkRequest` menyimpan pengaju, kebutuhan, tanggal, prioritas dan keputusan serta tautan tugas. Semua field lama kompatibel; perluasan ini belum merupakan kontrak API backend.

Fungsi murni `lib/demo/work-management.ts` menangani penerimaan permintaan, persetujuan, pembuatan siklus dan serah terima. `reduceWorkspace` menjamin perubahan hasil+kemunculan siklus baru atomik dan idempoten. Penugasan pengganti mempertahankan alokasi lama selama perencanaan; tawaran pengganti freelance berlaku setelah penerima menyetujui. Simulasi menunjukkan pelepasan alokasi lama pada skenario, tanpa mutasi sebelum keputusan. `general-work.ts` menambahkan contoh operasional/pemasaran secara idempoten dan tidak menimpa data sesi lama. Provider menyelesaikan pembacaan sesi sebelum merender UI, supaya kandidat tidak sempat memakai data awal yang sudah diganti. Bukti unit/browser ada di rencana GW1.
> Entitas sama dengan matriks entitas 01-PRD §5c. Di M0, bentuk yang sama ditulis sebagai tipe TypeScript di `src/lib/demo/types.ts`.

| Entitas | Field kunci | Relasi | Sumber |
|---|---|---|---|
| Organization | id, name, timezone (Asia/Jakarta), default_hours_per_day, period_type (mingguan) | 1-n User, Member, Project | P6, P28 |
| User | id, email, password_hash, name, role (admin/manajer/anggota), is_active | n-1 Organization; 0-1 Member | P5-P8, P31 |
| Member (Work Twin) | id, user_id?, display_name, job_role, weekly_limit_hours, preferences (jsonb: jenis tugas disukai/dihindari), is_active | n-n Competency via MemberCompetency; 1-n Availability, Assignment | P18, P19, P27, impor CSV |
| Competency | id, name, category, aliases[] | katalog per organisasi | P30 |
| MemberCompetency | member_id, competency_id, level (0-3), source (klaim/verifikasi/riwayat), verified_by, updated_at | | P19, P27 |
| Availability | member_id, period_start, period_end, available_hours, leave_dates[] | | P25, P21 |
| Project | id, name, client, due_date, archived | 1-n Task | P20 |
| Task | id, project_id, title, description, due_date, priority (rendah/normal/tinggi), status, created_by, created_at, archived_at | 1-n TaskDNA (versi), 0-n TaskDependency, 0-n Assignment | P12, P11, P16 |
| TaskDNA | id, task_id, version, required_competencies (jsonb: [{competency_id, level, p, source_quote}]), effort_size, effort_hours, complexity, confidence_flags, extracted_by (model@versi), prompt_version, corrected_by, confirmed_at | | P13 |
| TaskDependency | task_id, depends_on_task_id, p, confirmed | | P13 |
| RecommendationRun | id, task_id, task_dna_version, preset, weights (jsonb), filtered_out (jsonb: member_id + syarat gagal), candidates (jsonb: member_id, score, factors{K,C,A,R,F}, rank), created_at | | P14 |
| Assignment | id, task_id, member_id, hours, status (menunggu jawaban/diterima/ditolak/dibatalkan), response_reason, assigned_at | | P15, P17, P26 |
| Decision (log, tidak bisa diubah) | id, task_id, run_id, outcome (ditetapkan/ditolak), chosen_member_id (kosong bila ditolak), chosen_rank (1-3 atau null = override/ditolak), reason_code (override: klien/pengembangan/info/lainnya; tolak: tidak-sesuai/kebutuhan/tunda/lainnya), reason_text, decision_ms (Tp), conflicts_seen, decided_by, decided_at | Tp dan konflik hanya dihitung dari keputusan ditetapkan | P14, P15 → P22, P23 |
| BaselineMeasurement | id, org_id, decision_ms, measured_at, note | Tb dari observasi | P23 |
| Notification | id, user_id, kind, payload, read_at | | P34 |
| Subscription *(Could)* | org_id, plan, seats, trial_ends_at | | P32 |

**Aturan turunan (dihitung, tidak disimpan):** utilisasi = Σ jam Assignment aktif di periode ÷ available_hours; status "data lengkap" = kompetensi ≥ 1 dan Availability periode ini ada.

## 4. Integrasi & Alur Sistem
- **Integrasi pihak ketiga:** penyedia LLM (Task DNA, M2+); email transaksional untuk undangan & reset sandi (M1+, mis. SMTP) `[asumsi]`. Tidak ada integrasi lain di MVP.
- **Alur sistem (MVP):**
```mermaid
flowchart LR
  A[Manajer: buat tugas] --> B[API: simpan Task]
  B --> C[Worker: Task DNA via LLM 5 sampel]
  C --> D[(TaskDNA + p per isian)]
  D --> E[Manajer: koreksi & konfirmasi]
  E --> F[Mesin: syarat wajib → skor → Top 3]
  F --> G[Manajer: what-if 1-3 skenario]
  G --> H{Tetapkan?}
  H -- ya --> I[(Assignment + Decision log)]
  H -- draf --> J[(Task status draf)]
  I --> K[Notifikasi anggota → terima/tolak]
  I --> L[Utilisasi tim diperbarui]
```
- **Alur M0 (mockup):** semua langkah di atas berjalan di browser. "Analisis" Task DNA menampilkan skeleton 1,2 detik lalu memuat hasil dari seed; mesin keputusan TS menghitung sungguhan dari seed.
- **Keamanan & privasi dasar:**
  - Validasi input di batas API (serializer DRF) dan di form (pesan error per field).
  - Otorisasi per peran dan per organisasi di setiap query (multi-tenant dengan filter `organization_id`; test wajib bahwa data organisasi lain tidak bocor).
  - Secret di `.env` (tidak di-commit); `.env.example` tanpa nilai asli.
  - Data Work Twin = data pribadi pekerja (UU PDP, R13): tujuan pemrosesan ditulis di P3; anggota bisa melihat data apa yang dilihat manajer (P27); data jam kerja tidak dipakai untuk penilaian kinerja (aturan produk, R7); penghapusan atas permintaan.
  - Teks tugas yang dikirim ke LLM: tidak berisi data pribadi anggota (hanya teks tugas + katalog kompetensi).
  - Log keputusan tidak bisa diubah (audit).

## 5. Peta Panggilan AI
> AI dipanggil oleh kode sebagai primitif kecil; kode yang memutuskan. Pola lengkap: `docs/AI-PRIMITIVES.md`. **M0 tidak memanggil AI** (hasil dari seed).

| Titik keputusan | Primitif | Input (JSON) | Output | Ambang: otomatis / review / buang | Eskalasi |
|---|---|---|---|---|---|
| Kompetensi dibutuhkan | ya/tidak + p, satu pertanyaan per kompetensi katalog (batch per id) | `{"task":{"title","description"},"items":[{"id":"c_12","name":"Backend API"}]}` | p per kompetensi + kutipan kalimat sumber | ≥ 0,8 / 0,6-0,8 (ditandai ragu) / < 0,6 | Manajer wajib melihat isian ragu sebelum konfirmasi |
| Level minimum | score 0-3, hanya untuk kompetensi lolos | sama + `competency_id` | level median 5 sampel + sebaran | sebaran ≤ 1 level → otomatis; > 1 → ragu | Manajer |
| Ukuran upaya | choice S/M/L/XL | `{"task":{...}}` | ukuran mayoritas + p | p ≥ 0,6 / < 0,6 ragu | Riwayat aktual menimpa bila ≥ 5 tugas serupa |
| Kompleksitas | score 0-3 | `{"task":{...}}` | skor median | sebaran ≤ 1 → otomatis | Manajer |
| Dependensi | ya/tidak + p per kandidat tugas (maks 10, dipilih dengan kemiripan kata kunci di proyek sama) | `{"task":{...},"items":[{"id":"t_31","title"}]}` | p per tugas | ≥ 0,8 / 0,5-0,8 disarankan / < 0,5 buang | Manajer konfirmasi |

- **Penyedia:** diputuskan di task AI1 (00-BRIEF P5). Kandidat: (a) LLM kecil dengan structured output + 5 sampel (temperature 0,7) → p = proporsi; (b) decision model Jev (`POST https://api.typesafe.ai/v1/systemone`, klien di `docs/AI-PRIMITIVES.md` §6) untuk primitif ya/tidak & score dengan probabilitas bawaan. Confidence yang ditulis model sendiri **tidak dipakai** `[riset: R10]`. Fallback: bila AI gagal/timeout 15 dtk → form Task DNA kosong untuk diisi manual (alur tetap jalan).
- **Diolah saat data masuk:** Task DNA dibuat sekali saat tugas disimpan dan disimpan sebagai versi; rekomendasi dan simulasi tidak memanggil AI.
- **Paralel & cache:** satu batch request per tugas; cache per hash (judul+deskripsi+versi katalog+versi prompt).
- **Ambang disimpan di:** `backend/apps/taskdna/thresholds.py` (config, bisa per organisasi kemudian), bukan di prompt.
- **Versi dikunci:** `extracted_by = "{model}@{versi}"`, `prompt_version = "taskdna-v1"`, ditulis di setiap TaskDNA.
- **Eval:** 40 tugas berlabel (deskripsi realistis software house: backend, frontend, UI/UX, QA, data, DevOps) di `backend/eval/task_dna_cases.jsonl`. Target: recall kompetensi ≥ 0,85, presisi ≥ 0,8, ukuran upaya tepat ±1 kelas ≥ 0,85. Uji robustness: urutan katalog diacak dan sinonim → hasil sama. Penilai deterministik (bandingkan set kompetensi & kelas).
- **Biaya & latensi:** dicatat dari `usage` per panggilan; target < 8 detik per tugas dan di bawah Rp100 per tugas `[asumsi]`. Angka nyata masuk 01-PRD struktur biaya.

## 6. Rencana Build
Milestone → task ≤ ½ hari. Pemilik "—" sampai peran dibagi (00-BRIEF P4).

### M0 — Mockup frontend (16-22 Okt 2026)
Urutan disusun supaya alur inti bisa didemokan paling cepat; task bertanda ∥ bisa dikerjakan paralel oleh anggota berbeda setelah T2-T3 selesai.

| ID | Task | Pemilik | Fitur | Kriteria selesai |
|---|---|---|---|---|
| T1 | Scaffold `frontend/` (Next.js TS strict, Tailwind v4, ESLint, Vitest, knip), font Onest + JetBrains Mono, export token 08-DESIGN ke `theme.css`, hapus boilerplate, pasang favicon & ikon dari `docs/brand/export/symbol/` + logo di sidebar | — | — | `lint`, `tsc`, `test`, `build`, `knip` hijau; halaman kosong memakai token kanvas & font |
| T2 | App shell area `(app)`: port shell K-DASP (sidebar, top bar, footer, drawer dialog), top bar (judul, periode), stepper alur inti; kerangka rute semua halaman Must + Should dengan komponen Placeholder | — | — | Semua rute di 01-PRD §5 bisa dibuka; navigasi keyboard & drawer mobile lulus aturan sidebar |
| T3 | Seed demo + tipe: 6 anggota (Ayu Pramesti, Bima Pradana, Citra Maheswari, Dimas Saputra, Nadia Putri, Rafi Ramadhan; sejak 17 Okt 2026 ditambah 4 anggota (alokasi 68 jam): Fajar Hidayat, Gita Larasati, Hana Kurniawati, Irfan Maulana, agar tabel Dasbor terisi), katalog 14 kompetensi, 8 tugas, ketersediaan 28 Sep-2 Okt 2026 (32 jam), 3 Task DNA hasil "AI" dengan p per isian; store React context | — | F3 | Data sama dengan prototipe proposal; tipe sesuai §3 |
| T4 | Engine: syarat wajib + skor + 4 preset + alasan dari faktor (TS murni) | — | F4 | Vitest: kandidat cuti tersaring, level kurang tersaring, preset mengubah peringkat, alasan sesuai angka |
| T5 | Engine: what-if (utilisasi sebelum/sesudah, konflik tenggat ≤ 1 hari, utilisasi ≥ 90%, dependensi), skenario bagi 2 orang | — | F5 | Vitest untuk tiap jenis konflik |
| T6 ∥ | P10 Dasbor (pola Monitor): 4 kartu metrik, kapasitas anggota (total + per anggota), perlu penugasan, catatan tinjau | — | F8 | Semua state; angka dari store |
| T7 ∥ | P11 Daftar tugas: tabel + filter status/prioritas + cari | — | F1 | Kosong/filter tanpa hasil; angka rata kanan |
| T8 ∥ | P12 Buat tugas: form + validasi + simpan draf | — | F1 | Kriteria F1; error per field |
| T9 | P13 Tinjau Task DNA: skeleton "menganalisis", isian dengan tanda yakin/ragu + kutipan sumber, edit, konfirmasi | — | F2 | Isian ragu wajib dibuka sebelum konfirmasi; state gagal → isi manual |
| T10 | P14 Rekomendasi: kartu sorotan #1, 3 kartu kandidat dengan kontribusi faktor, daftar tersaring (dilipat), ganti preset | — | F4 | Kriteria F4; state "tidak ada kandidat lolos" |
| T11 | P15 Simulasi: perbandingan sebelum → sesudah per skenario, konflik, sebaran beban, dialog Tetapkan (alasan wajib bila di luar Top 3), simpan draf | — | F5, F6 | Kriteria F5-F6; dialog native dengan focus trap & Esc |
| T12 | Pembaruan kapasitas setelah tetapkan + P16 Detail tugas dengan log keputusan | — | F6, F7 | Utilisasi berubah di P10, P18, P21; log tampil |
| T13 ∥ | P18 Tim + P19 Profil kerja anggota | — | F3 | Status kelengkapan; kompetensi + sumber |
| T14 ∥ | P21 Kapasitas | — | F7 | Ambang mendekati penuh 85%; ketersediaan belum diisi |
| T15 ∥ | P5 Masuk (pilih peran demo) + P36/P38 | — | F9 | Form valid; masuk demo manajer menuju P10 |
| T16 | Landing: token Area Landing + section wrapper + navbar + footer (setelah inspirasi masuk) | — | F10 | Lihat LANDING-PAGE §6 |
| T17-T24 | Landing section L1-L8 (satu task per section) + `content/landing.ts` | — | F10 | Larangan AI slop; reduced-motion |
| T25 | Uji responsif 375/768/1440, aksesibilitas (keyboard, kontras, focus), konten realistis, A1-A13; perbaikan | — | — | Checklist 07-RULES §8 lulus |
| T26 | Deploy preview + video rekaman alur inti (cadangan demo) + latihan script 05-PITCH | — | — | Link/berkas siap dikumpulkan 22 Okt |

### M1 — Backend dasar (setelah lomba, ±minggu 1-2 MVP)
| ID | Task | Pemilik | Fitur | Kriteria selesai |
|---|---|---|---|---|
| B1 | Scaffold `backend/` Django + DRF, `docker-compose.yml` (PostgreSQL), health-check `/api/health`, ruff, pytest, vulture | — | — | Semua cek hijau; DB terkoneksi |
| B2 | Model Organization, User, Member, Competency, MemberCompetency, Availability + migrasi + admin | — | F3 | Test model & batas organisasi |
| B3 | Auth sesi + peran + endpoint masuk/keluar/me | — | F9 | Test akses lintas organisasi ditolak |
| B4 | Model Project, Task, TaskDNA, TaskDependency + API CRUD tugas | — | F1 | Test validasi |
| B5 | `seed_demo` (data sama dengan seed M0) | — | — | Seed idempoten |
| B6 | API Work Twin (tim, profil, ketersediaan, impor CSV) | — | F3, F12 | Error per baris CSV |

### M2 — Task DNA (AI)
| ID | Task | Pemilik | Fitur | Kriteria selesai |
|---|---|---|---|---|
| AI1 | Eval set 40 tugas berlabel + skrip akurasi per primitif; bandingkan 2 penyedia (biaya, latensi, akurasi) dan putuskan | — | F2 | Hasil di Q&A Keputusan |
| AI2 | Klien penyedia + primitif kompetensi (ya/tidak batch) + level (score) | — | F2 | Target eval tercapai |
| AI3 | Primitif ukuran upaya, kompleksitas, dependensi + ambang di config + fallback manual | — | F2 | Uji robustness lulus |
| AI4 | Endpoint analisis + versi TaskDNA + koreksi manajer | — | F2 | Versi tercatat |

### M3 — Mesin keputusan Python
| ID | Task | Pemilik | Fitur | Kriteria selesai |
|---|---|---|---|---|
| E1 | Port engine TS ke Python (syarat wajib, skor, preset, alasan) dengan kasus test yang sama | — | F4 | Hasil identik dengan engine TS untuk seed |
| E2 | What-if Python + RecommendationRun + Decision log (Tp) | — | F5, F6 | Test |
| E3 | Alokasi batch OR-Tools CP-SAT | — | F15 | 30×30 < 5 dtk; tugas tak feasible dijelaskan |

### M4 — Integrasi & sisi anggota
| ID | Task | Pemilik | Fitur | Kriteria selesai |
|---|---|---|---|---|
| I1 | Ganti store demo FE dengan klien API (mode demo tetap ada untuk presentasi) | — | — | Alur inti jalan ke server |
| I2 | P24-P27 sisi anggota + notifikasi | — | F11, F16 | Terima/tolak memperbarui status & notifikasi manajer |
| I3 | P9 onboarding + impor CSV | — | F12 | ≤ 10 menit tim 15 orang |
| I4 | P22 Riwayat keputusan + P23 Laporan dampak + isi Tb | — | F14 | 4 indikator tampil |
| I5 | Pengaturan P28-P31, P33 | — | F13 | — |
| I6 | Halaman Should sisanya (P2, P3, P6-P8, P17, P20, P34) | — | — | — |

### M5 — Rilis pilot
| ID | Task | Pemilik | Fitur | Kriteria selesai |
|---|---|---|---|---|
| R1 | Docker image FE + BE, Nginx + HTTPS di VPS, backup DB harian | — | — | Dapat diakses publik dengan HTTPS |
| R2 | Uji kegunaan 3-5 PM + perbaikan | — | — | Temuan dicatat |
| R3 | Pilot 1 tim + ukur H1-H5 | — | — | Laporan pilot |

## 7. Risiko & Cadangan
| Risiko | Cadangan |
|---|---|
| Mockup tidak selesai 22 Okt | Urutan T1-T12 dulu (alur inti); landing dan halaman lain tetap placeholder rapi; video rekaman sebagai cadangan |
| Inspirasi landing terlambat | Landing dibangun dari section draf 01-PRD §5d dengan token bersama; restyle setelah inspirasi masuk |
| Hasil AI Task DNA tidak akurat | Ambang ketat + wajib tinjau isian ragu + isi manual; eval sebelum rilis |
| Data Work Twin kosong (cold start) | Impor CSV, anggota isi sendiri, status "belum lengkap" yang mencolok, pengingat satu klik |
| Anggota merasa diawasi | Tidak ada pelacakan aktivitas; teks "jam kerja, bukan ukuran produktivitas"; anggota melihat data dirinya (R7) |
| Bobot skor dipertanyakan juri | Preset terbuka + kalibrasi dari data override + alasan per faktor (R6, R11) |
| Perbedaan hasil engine TS vs Python | Kasus test bersama (JSON fixture) dipakai kedua sisi |
| Kebocoran data antar organisasi | Filter organisasi di semua query + test khusus |

## 8. Q&A Keputusan

**Penyelarasan komponen UX6 — 2 Desember 2026:** `Modal` bersama memisahkan header tetap dan body bergulir, dengan nama aksesibel serta fokus awal eksplisit bila diperlukan. `ConfirmRemoval` dipakai proyek, tugas dan pengumuman; proyek berisi tugas dilindungi tanpa cascade baru. CSS bersama mengatur spacing, kontrol sentuh dan token status; konteks kandidat pada ponsel membuka rincian lebih dahulu. Tidak mengubah API, model data atau perhitungan rekomendasi. Bukti pemeriksaan di `UI-UX-AUDIT-2026-12-02.md`.
| # | Pertanyaan | Keputusan | Tanggal |
|---|---|---|---|
| Q1 | Mockup dulu atau MVP penuh? | Mockup frontend dengan data contoh untuk 22 Okt; engine TS sungguhan supaya demo bisa diubah-ubah | 2026-10-16 |
| Q2 | Apakah LLM ikut memilih penerima tugas? | Tidak. LLM hanya mengurai tugas; pemilihan oleh kode deterministik + manajer (proposal §3.1, R6) | 2026-10-16 |
| Q3 | Dari mana probabilitas AI? | Mayoritas 5 sampel atau probabilitas bawaan decision model; bukan confidence yang ditulis model (R10) | 2026-10-16 |
| Q4 | OR-Tools untuk apa? | Alokasi banyak tugas sekaligus (CP-SAT). Rekomendasi per tugas cukup syarat wajib + skor (R12) | 2026-10-16 |
| Q5 | Alasan rekomendasi ditulis LLM? | Tidak; template kalimat dari kontribusi faktor, supaya selalu konsisten dengan angka (R11) | 2026-10-16 |
| Q6 | Sisi karyawan masuk MVP? | Versi minimal (ketersediaan, terima/tolak, status, klaim kompetensi); di M0 hanya placeholder | 2026-10-16 |
| Q7 | Template desain | Soft Op Dashboard, warna merek teal "Selaras" (#0F766E) | 2026-10-16 |
| Q8 | Library grafik? | Tidak di M0; batang dibuat HTML + token | 2026-10-16 |
| Q9 | Animasi landing | Menunggu user (00-BRIEF P2) | terbuka |
| Q10 | Next 16 `cacheComponents` aktif: bagaimana sidebar membaca rute aktif? | Komponen yang memanggil `usePathname` (menu, breadcrumb) dibungkus `<Suspense>` dengan fallback markup yang sama (wajib di rute ber-param dinamis, docs bawaan Next `use-pathname.md`) | 2026-10-16 |
| Q11 | vitest 5 bentrok `@types/node` 20 dari scaffold | `@types/node` dinaikkan ke ^22 sesuai runtime Node 22 (tanpa `--force`) | 2026-10-16 |
| Q12 | shadcn, sidebar-21st, framer-motion | Dilepas setelah Q13; dependency runtime tinggal next, react, react-dom, lucide-react | 2026-10-16 |
| Q13 | Tampilan tidak sama dengan template K-DASP | Shell dipindah ke port persis kode K-DASP (CSS + komponen), diverifikasi dengan screenshot berdampingan 1440/768/375. Instruksi langsung user menang atas aturan global "sidebar selalu sidebar-21st" | 2026-10-16 |
| Q14 | Bagaimana "menolak rekomendasi" (proposal §3.2) dicatat? | Tombol "Tolak rekomendasi" di P14 dengan alasan wajib; tercatat sebagai Decision `ditolak` tanpa penerima. Menurunkan tingkat penerimaan, tidak ikut rata-rata Tp maupun hitungan konflik. Statistik di `lib/engine/metrics.ts` (Vitest) | 2026-10-16 |
| Q15 | Halaman galat server `/500` di App Router? | Memakai `app/error.tsx` (error boundary dengan "Coba lagi"), bukan rute `/500` terpisah | 2026-10-16 |
| Q16 | Katalog kompetensi di Pengaturan membingungkan (user: pengaturan = urusan sistem) | Dipindah ke tab di halaman Tim (`/tim/kompetensi`). Pengaturan tinggal Umum, Aturan rekomendasi, Anggota & peran, Tagihan. Pola serupa: Runn menaruh Skills di menu Manage, terpisah dari Settings | 2026-10-16 |
| Q17 | Bagaimana manajer melihat keahlian semua anggota sekaligus? | Tab "Peta keahlian" di Tim (`/tim/keahlian`, P40): matriks + kompetensi rawan = dikuasai ≤ 1 anggota di level Mandiri ke atas (truck factor, R4). Fungsi murni `atRiskCompetencies` di `lib/engine/skills.ts` (Vitest). Menampilkan level kompetensi, bukan kinerja | 2026-10-16 |
| Q18 | Heatmap beban harian (pola GitHubActivity 21st.dev) di P21? | Dicoba lalu dihapus total atas permintaan user 16 Okt (komponen, engine `daily.ts`, test, CSS). Jangan ditambahkan lagi tanpa permintaan; komponen aslinya juga tidak cocok dipasang apa adanya (butuh `motion`, warna hex, API GitHub) | 2026-10-16 |
| Q19 | Tampilan Proyek memakai komponen "Glass Folder Cards" (21st.dev)? | Ya, atas permintaan user, di-port ke `components/ui/glass-folder.tsx`: warna motif cair dibaca dari token merek saat runtime, semua warna CSS lewat token/`color-mix`, font aplikasi, teks Indonesia. Isi folder = tugas terbuka proyek (tiap lembar tautan ke tugas); menu ⋯ = Buka folder, Lihat detail proyek, Buat tugas. Dibuang karena tidak dipakai: tone gelap, gambar kustom, tombol + (menambah file palsu). Tanpa dependency baru | 2026-10-17 |
| Q20 | Animasi fluid + gaya kaca ke seluruh halaman? | Pilihan user: aksen kaca terarah. Kaca hanya di lapisan melayang (top bar, dialog, drawer, menu); kartu data tetap solid. Motif cair (`components/ui/fluid-art.tsx`, dipakai juga folder) di kartu sorotan dengan lapisan gelap yang menjaga kontras ≥ 4,5:1. Gerak fluid CSS dengan `--spring`: masuk bertahap, hover kartu bertaut, batang tumbuh, dialog pegas; mati saat reduced-motion. Tanpa dependency | 2026-10-17 |
| Q21 | Sub-halaman Tim dan Pengaturan memakai pola "BranchedMenu" (React Bits)? | Ya, atas permintaan user, sebagai sub-menu di sidebar (`NavBranch` di app-shell + `SUBNAV`/`activeSub` di `lib/nav.ts`, Vitest). Tanpa dependency HugeIcons (ikon tetap lucide), warna lewat token. Tab di halaman Tim dihapus. Cabang terbuka hanya di halaman Tim, `inert` saat terlipat, disembunyikan saat sidebar ciut | 2026-10-17 |
| Q22 | Graf node-link gaya Obsidian/Graphify? | Ya, sub-halaman Tim → Graf relasi (`/tim/graf`, P41). Tanpa library: layout fisika sendiri di `lib/engine/graph.ts` (`buildGraph`, `layoutStep`, `settle`, Vitest, deterministik; posisi awal dibulatkan agar tidak ada galat hidrasi), tampilan SVG di `components/tim/relation-graph.tsx`. Isi hanya struktur keahlian & penugasan (anggota, kompetensi, tugas terbuka, proyek), bukan kinerja atau kolaborasi antar orang (PRD §8; Collaboration Graph proposal tetap peta jalan pasca-MVP) | 2026-10-17 |
| Q23 | Seberapa kuat rumus rekomendasi? | Audit 18 Okt 2026 menemukan: cuti menyingkirkan total, sumber kompetensi diabaikan, kompleksitas dan p tidak dipakai, A memakai kapasitas periode, beban terhitung tiga kali, dependensi tidak di F, estimasi titik tunggal, tidak ada pita setara, klaim "dikalibrasi" tanpa kalibrasi. Semua diperbaiki di `lib/engine/score.ts` + `lib/engine/capacity.ts` dengan test (lihat 01-PRD §6). Dependensi tetap peringatan tugas karena sama untuk semua kandidat. Bobot dan konstanta (keyakinan sumber, kelengkungan beban 0,15, faktor molor awal 1,5, pita 0,03) adalah asumsi yang dikalibrasi setelah pilot. Ditambah jam aktual saat selesai, North Star di Laporan, tanda jadwal ulang, proyeksi 4 minggu. |
| Q24 | Data contoh meniru pemakaian nyata? | Ya (18 Okt 2026, permintaan user). Seed diganti penuh: Arunika Digital (agensi di Jember), 20 karyawan, 5 proyek klien, 48 tugas, 17 keputusan. Sengaja memuat kondisi sehari-hari: 2 karyawan belum mengisi ketersediaan, karyawan baru tanpa kompetensi, junior dan magang dengan level klaim, paruh waktu, cuti di tengah minggu (memicu tanda jadwal ulang), penugasan ditolak karyawan, rekomendasi ditolak manajer, dan tugas yang dipindah dalam 7 hari. Angka prototipe proposal tidak lagi dipertahankan. Catatan "tenggat berdekatan" kini dihitung dari data (`clashingDeadline`), bukan nama yang ditulis tangan. Istilah UI disesuaikan dengan aplikasi kerja umum (lihat 01-PRD log). |

### Perpanjangan tenggat M0

`Task.deadlineRequests` menyimpan usulan dan snapshot tenggat lama, peminta, alasan, status serta waktu/penulis/catatan keputusan. `lib/demo/deadline-request.ts` memvalidasi kepemilikan, peran, tahap, tanggal/jam WIB, usulan masa depan dan persetujuan yang belum basi. Fungsi murni tidak mengubah estimasi atau alokasi. Komponen bersama dipakai detail karyawan dan manager; notifikasi diturunkan dari data yang sama. Fitur hanya tersedia dalam mode mock dan mengikuti penyimpanan sesi demo yang ada. Mode API memerlukan kontrak dan otorisasi backend sebelum diaktifkan.

### Status peta hubungan

`engine/graph-status.ts` menambahkan health (tone, label, detail) ke salinan node graf. `workGraph` membatasi simpul/relasi pada satu pekerjaan, namun menghitung kapasitas dari seluruh data periode melalui `allocatedHours`. Root progres menggunakan seluruh tugas pekerjaan meskipun tugas selesai disembunyikan. `GraphCanvas` digunakan ulang oleh Peta hubungan, graf relasi dan konteks kandidat. CSS module menjaga aturan visual indikator tetap terikat ke kanvas/komponen. Seluruh status diturunkan dari data tugas/anggota yang sudah ada, tanpa endpoint atau dependensi baru.

### Penyaringan daftar Tugas

`lib/task-list.ts` berisi fungsi murni untuk kategori tindakan, pilihan tindak lanjut, kelompok daftar, tenggat WIB dan pengurutan stabil. Komponen menyimpan filter pada query URL memakai helper yang sudah ada. Pagination direset ketika query berubah. Pintasan keputusan menggunakan lingkup pekerjaan tanpa mengubah data; persetujuan tetap memakai alur detail yang ada. CSS module mengatur tabel desktop menjadi baris kartu di ponsel, tanpa dependency baru.

### Otorisasi pengerjaan preview — 3 Desember 2026

`lib/task-permissions.ts` adalah kebijakan bersama untuk pelaksana, penyusun kriteria dan peninjau. TaskWorkspace, WorkExecution, Kanban dan progres halaman Saya menggunakan kebijakan yang sama. Dispatch publik DemoProvider membungkus aksi dengan akun sesi; reducer memeriksa tugas terkini sebelum menjalankan workflow, reviewWork dan updateTask, sehingga modal lama tidak dapat mengubah tugas yang sudah diajukan/selesai/dialihkan. Transisi setStatus tidak boleh menyelesaikan tugas; penyelesaian melalui workflow pelaksana atau persetujuan Manager. Reducer murni tanpa akun tetap dipakai untuk hidrasi/internal dan pengujian mesin.

Ini merupakan pembatasan perilaku frontend demo, bukan batas keamanan server. Mode API tetap membutuhkan pemeriksaan peran, organisasi dan kepemilikan tugas pada setiap endpoint backend. Backend Django yang tersedia memiliki kontrak berbeda dari endpoint frontend; perubahan ini tidak menyelaraskan atau menggantikan otorisasi backend.

### Integrasi kandidat dan narasi — 3 Desember 2026

Persetujuan user memperluas AI dari penguraian kebutuhan ke ringkasan bahasa yang berpijak pada hasil deterministik. Skor, faktor, peringkat, alasan, peringatan dan keputusan tetap berasal dari mesin serta manusia. Kontrak BE dan kewajiban verifikasi bukti/otorisasi: `CANDIDATE-API-CONTRACT.md`.

API kandidat divalidasi di `lib/recommendation-contract.ts` sebelum dirender. Mode API tidak menjalankan pemeringkatan lokal sebagai fallback; perhitungan gagal menghasilkan error/coba lagi. Estimasi dan kebutuhan yang ditampilkan memakai snapshot tugas dari BE. Respons dasar tanpa narasi tetap didukung. Metadata narasi v1 mengikat setiap ringkasan ke task ID, recommendation ID, member ID dan indeks bukti. `use-candidate-recommendations.ts` membatalkan permintaan saat konteks berubah serta memisahkan loading perhitungan dari narasi. Polling narasi dibatasi enam kali; kegagalan AI mempertahankan kandidat dan alasan deterministik. Teks narasi dirender sebagai plain text. Frontend tidak menyatakan indeks bukti sebagai validasi semantik: verifikasi bahwa kalimat didukung fakta wajib dilakukan backend. Layanan AI/endpoint backend belum dibuat dalam pekerjaan frontend ini.

### Jadwal kalender (3 Desember 2026)

Task.startDate?: string (ISO YYYY-MM-DD), opsional agar data lama kompatibel; harus <= dueDate. Manager mengatur saat membuat/mengubah tugas; pekerja hanya membaca. Kirim/simpan startDate pada POST/PATCH tugas; BE perlu memvalidasi urutan tanggal serta otorisasi yang sama. Kolom ini untuk visualisasi kalender, bukan bukti mulai aktual atau perubahan perhitungan kapasitas/rekomendasi. Recurrence menggeser rentang berdasarkan tenggat siklus baru dan mempertahankan selisih hari.


### Beban kerja dan pengelolaan cuti (4 Desember 2026)

`lib/workload.ts` menyusun proyeksi UI tanpa mengubah skor/pasangan engine. Kapasitas efektif sisa periode = jam dasar HR per minggu / 5 × hari kerja sejak max(hari ini, awal periode) hingga akhir periode, tidak termasuk tanggal cuti. Rencana tugas memakai remainingHours tugas aktif nonproposal, dibagi proporsi penugasan dan diratakan di hari kerja dari max(hari ini, tanggal mulai) sampai tenggat; bagian dalam periode yang ditampilkan dijumlahkan. Tugas terlambat tanpa hari tersisa direncanakan pada hari kerja hari ini. Tugas selesai/draf/belum dibagikan tidak masuk. Cadangan mengambil nilai terbesar antara minimum HR prorata dan rasio pengaturan, dibatasi kapasitas efektif. Tabel memakai sisa positif tiap orang. Ringkasan jam tim memakai saldo bersih total kapasitas − rencana − cadangan melalui teamWorkloadTotals; komponen presentasi dibulatkan satu desimal agar dapat dijumlahkan sesuai angka di layar. Overload individu tetap ditampilkan terpisah dan tidak dianggap selesai karena saldo tim positif. Rincian profil dan Ketersediaan saya memakai helper sama; jam dasar tetap disimpan sebagai input HR, tidak ditimpa oleh pengurangan cuti.

`/cuti` mengonsumsi `member.leaveRequests` dan `leaveDates` yang sudah ada. Persetujuan tetap paralel Manager+HR melalui `engine/leave.ts`; hanya setelah kedua pihak setuju tanggal hari kerja dimasukkan ke leaveDates. Penolakan tidak mengubah kapasitas. UI menampilkan dampak tugas tetapi tidak memindahkan tugas otomatis. Endpoint tetap `api.members.decideLeave` / `api.hr.decideLeave`, respons upsertMember memperbarui seluruh halaman. Inbox HR menjadi pintasan ke antrean cuti yang sama; notifikasi mengarah ke `/cuti?request=...`, hasil pribadi ke `/saya/cuti`. Guard route hanya Manager/HR; karyawan/freelance tetap area sendiri. Otorisasi BE dan pembatasan organisasi tetap kewajiban server, bukan diganti pemeriksaan frontend.


### Rencana penyesuaian pekerjaan — implementasi 4 Desember 2026

Domain baru `frontend/src/lib/resolution/` memisahkan kontrak runtime, diagnosis, preview deterministik dan lifecycle rencana. Store memeriksa akun; perubahan tugas hanya saat apply. `Task.parentTaskId/isContainer`, `originalChecklist` dan `supportAssignments` membedakan ringkasan, eksekusi dan bantuan. Workload, ranking, profil, graf dan area pekerja menghitungnya konsisten.

Adapter Django `work/resolution.py`, `resolution_api.py`, `resolution_tasks.py` membaca database, memeriksa role/workspace, snapshot SHA-256, transaksi/idempotency serta jawaban peserta. AI gateway hanya menghasilkan penjelasan berbasis bukti. Detail kontrak, konfigurasi dan batas dukungan legacy: RESOLUTION-API-CONTRACT.md. Tidak ada kredensial/HRIS/LLM produksi yang otomatis aktif.


### Koreksi batas strategi penyesuaian
Engine resolution dan adapter Django menjaga satu tugas asal per rencana. Nama internal reallocate tetap untuk kompatibilitas, tetapi perilaku UI adalah Ganti penanggung jawab. Penyesuaian tugas lain tidak dapat diselundupkan melalui changes, metadata lintas strategi, maupun narasi AI. Penggantian jenis membersihkan draft isian khusus; request/apply menghitung ulang dan menolak rencana lama yang melanggar batas ini. Regresi transaksi atomik diuji melalui pecah satu tugas menjadi beberapa anak, dengan kegagalan simpan anak setelah induk ditulis: seluruh transaksi harus rollback.

### Division responsibility and team placement — 5 Desember 2026
HR owns Division.manager; OneToOne mengikat satu Manager ke satu divisi. Team.division mengelompokkan tim; nama tim dikelola Manager dalam divisinya. Grant frontend managementScopes sekarang per divisi; field team opsional hanya untuk membaca snapshot lama. teams menyimpan tim kosong maupun beranggota. Migrasi sekali menyatukan grant lama berdasarkan divisi pertama per akun tanpa mengubah anggota/tugas; scope multi-divisi yang belum dimigrasi ditolak. Django 0007 mempertahankan ID lama dan memindahkan grant pertama ke Division sebelum menghapus Team.manager. Karena backend legacy hanya menyimpan Team.name, nama itu dipertahankan sebagai divisi awal, lalu dapat ditinjau HR; tidak menebak susunan organisasi.
Manager dapat menempatkan anggota aktif EMPLOYEE/FREELANCE dari divisinya, termasuk pool dalam divisi, ke tim yang sudah ada. HR mengatur penempatan antar divisi. Pemeriksaan dilakukan lagi dalam transaksi dengan kunci workspace. Direktori, proyek, tugas dan bootstrap Manager dibatasi divisi; AI tidak pernah menjadi sumber otorisasi. UI memakai data yang sama pada Hub, Tim, Beban kerja, kandidat dan penyesuaian. Test backend memakai config.test_settings yang terisolasi.

### Collaboration Hub departemen · 5 Desember 2026

Di `/hub`, peserta membuka papan departemen atau pengumuman seluruh organisasi. Aktivitas mengikuti akses riwayat tugas milik Manager, Karyawan dan Freelance. HR mengelola peserta dan pengumuman. Anggota otomatis, tamu dan calon undangan dikelompokkan terpisah.

Filter cepat menghitung tugas departemen setelah pencarian judul, PIC dan prioritas diterapkan. Pilihan cepat saling menggantikan. Manager dapat menyaring tugas yang perlu ditinjau, sedangkan Karyawan dan Freelance memiliki pintasan Tugas saya. Filter lanjutan diterapkan melalui tombol Tampilkan. Pencarian, filter, tahap dan urutan tersimpan dalam URL.

Pada lebar hingga 600 px, Hub menampilkan satu tahap. Klik kartu membuka ringkasan PIC, tenggat, hambatan dan progres checklist. Tombol Diskusi membuka percakapan langsung di popup. Halaman tugas lengkap dan popup memakai komponen komentar yang sama untuk membaca, mengirim dan menandai anggota sesuai izin. HR melihat ringkasan operasional. Papan lintas pekerjaan dan papan proyek tetap menggunakan tampilan Kanban bersama dengan navigasi kolom.

Tombol Aktivitas terakhir membuka kejadian departemen menurut hari WIB. Kejadian komentar membuka diskusi di dialog yang sama. Kembali ke aktivitas memulihkan fokus dan posisi daftar. Tautan lama `?tab=activity` membuka popup bagi peran yang memiliki akses.

### Kanvas pekerjaan — 6 Desember 2026
`components/canvas/` memisahkan editor/gestur pointer, scene SVG/HTML, Dock, galeri bentuk dan panel tambahan. `lib/canvas/` memuat schema, geometri/history murni, izin, pemrosesan gambar dan repository. Dokumen per pekerjaan memakai IndexedDB pada mock dan GET/PUT canvas pada mode API. API Django menyimpan ProjectCanvas OneToOne Project, revisi optimistis dan pemeriksaan workspace/divisi/partisipasi; migrasi work.0005 tidak mengubah tugas. Kartu menyimpan taskId dan membaca data tugas aktual. Field opsional path/font mempertahankan kompatibilitas dokumen lama. Isi kanvas tidak dipakai engine rekomendasi/AI. Sumber, batas data dan perilaku konflik dijelaskan pada [PROJECT-CANVAS.md](PROJECT-CANVAS.md).
