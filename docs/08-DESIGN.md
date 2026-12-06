---
version: alpha
name: "PANTARA"
description: "Tenang, lembut, padat data. Teal yang menyelaraskan, satu kartu gelap untuk keputusan terpenting."
colors:
  canvas: "#F4F4F3"
  surface: "#FFFFFF"
  surface-muted: "#ECECEA"
  on-surface: "#141414"
  on-surface-muted: "#6B6B68"
  on-inverse: "#FFFFFF"
  border: "#E2E2DF"
  on-primary: "#FFFFFF"
  primary: "#0F766E"
  primary-hover: "#0B5F58"
  accent-fill: "#0D9488"
  accent-soft: "#E7F4F3"
  surface-inverse: "#122B29"
  on-inverse-muted: "#A9C9C4"
  on-inverse-accent: "#5EEAD4"
  neutral-fill: "#D9E3E1"
  status-ok: "#146C34"
  status-ok-soft: "#E8F5EC"
  status-warn: "#94580A"
  status-warn-fill: "#EAB308"
  status-warn-soft: "#FDF4DC"
  status-crit: "#B91C1C"
  status-crit-soft: "#FCE9E9"
  focus: "#0B5F58"
typography:
  display:
    fontFamily: "Onest"
    fontSize: "32px"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Onest"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.3
  metric:
    fontFamily: "Onest"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.1
  body:
    fontFamily: "Onest"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  body-mobile:
    fontFamily: "Onest"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Onest"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
  mono:
    fontFamily: "JetBrains Mono"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
  landing-display-xl:
    fontFamily: "Onest"
    fontSize: "56px"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  landing-lead:
    fontFamily: "Onest"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "10px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  landing-section-y: 96px
  landing-section-y-mobile: 64px
components:
  page:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.on-surface}"
  page-muted-text:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.on-surface-muted}"
  panel:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface-muted}"
    rounded: "{rounded.lg}"
    padding: "20px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: "{spacing.lg}"
  card-caption:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label}"
  card-highlight:
    backgroundColor: "{colors.surface-inverse}"
    textColor: "{colors.on-inverse}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  card-highlight-muted:
    backgroundColor: "{colors.surface-inverse}"
    textColor: "{colors.on-inverse-muted}"
  card-highlight-accent:
    backgroundColor: "{colors.surface-inverse}"
    textColor: "{colors.on-inverse-accent}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    height: "44px"
  link:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
  chip-accent:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.primary}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
  badge-ok:
    backgroundColor: "{colors.status-ok-soft}"
    textColor: "{colors.status-ok}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
  badge-warn:
    backgroundColor: "{colors.status-warn-soft}"
    textColor: "{colors.status-warn}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
  capacity-bar-warn:
    backgroundColor: "{colors.status-warn-fill}"
    rounded: "{rounded.full}"
  badge-crit:
    backgroundColor: "{colors.status-crit-soft}"
    textColor: "{colors.status-crit}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    height: "44px"
  bar-track:
    backgroundColor: "{colors.surface-muted}"
    rounded: "{rounded.full}"
    height: "8px"
  bar-fill:
    backgroundColor: "{colors.accent-fill}"
    rounded: "{rounded.full}"
  bar-compare:
    backgroundColor: "{colors.neutral-fill}"
    rounded: "{rounded.full}"
  divider:
    backgroundColor: "{colors.border}"
  focus-ring:
    backgroundColor: "{colors.focus}"
  landing-hero:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.on-surface}"
    typography: "{typography.landing-display-xl}"
  landing-lead-text:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.landing-lead}"
  landing-band-dark:
    backgroundColor: "{colors.surface-inverse}"
    textColor: "{colors.on-inverse}"
  landing-band-dark-muted:
    backgroundColor: "{colors.surface-inverse}"
    textColor: "{colors.on-inverse-muted}"
---

# PANTARA — Design System

> Sumber kebenaran untuk semua kerja UI. Format: [Google DESIGN.md spec](https://github.com/google-labs-code/design.md) (alpha). Token di YAML di atas adalah nilai resmi; jangan pakai warna, ukuran, radius, atau shadow di luar token.
> Status: ✅ ACC 2026-10-16 · Kemiripan referensi: belum diukur (tanpa preview) · Lint: 0 error, 0 warning (16 Okt 2026)
> Template: Soft Op Dashboard (asal K-DASP), warna merek: teal "Selaras" dipilih user (16 Okt 2026). Area Landing: sementara, menunggu inspirasi user (00-BRIEF P2).

## Overview

PANTARA terasa tenang, rapi, dan bisa dipercaya: alat kerja harian PM yang dipakai berjam-jam, bukan papan promosi. Kanvas abu terang, panel abu berisi kartu putih membulat besar, satu warna merek teal sebagai aksen, dan **satu kartu gelap per layar** untuk hal yang paling menentukan keputusan (mis. kandidat #1, ringkasan simulasi). Kedalaman dari lapisan warna, bukan bayangan. Warna kuat hanya untuk hal yang butuh tindakan.

Persona: Raka, PM software house 14 orang (01-PRD §2). Yang ingin ditimbulkan: "aku melihat semuanya, dan aku yang memutuskan".

- **Referensi:** template Soft Op Dashboard (`setup-project-00/design-templates/soft-ops-dashboard`), prototipe proposal Lampiran 2 (struktur menu & isi), konsep warna "Selaras".
- **Dihindari:** gradien ungu-biru, glassmorphism, ilustrasi dekoratif, avatar bulat bergradasi, emoji, angka terlalu rapi, metrik "produktivitas" per orang.
- **Mode:** light (aplikasi dan landing).

### Peta area (baca dulu sebelum mengerjakan UI)
| Area | Berlaku untuk file | Mode | Pakai bagian |
|---|---|---|---|
| Bersama | semua | - | `### Bersama` di tiap bagian + token tanpa awalan |
| Aplikasi | `app/(app)/**`, `app/(auth)/**`, `components/app/**` | Operate | `### Area Aplikasi` + token tanpa awalan |
| Landing | `app/(marketing)/**`, `components/marketing/**`, `components/motion/**` | Persuade | `### Area Landing` + token `landing-*` |

Aturan: kerjakan file Landing → baca Bersama + Area Landing saja, abaikan Area Aplikasi (dan sebaliknya). Komponen `components/ui/` memakai token Bersama.

## Colors

### Revisi UX Manager, 1 Desember 2026

**Konteks kandidat CTX1 (2 Desember):** tombol Lihat konteks pada tiap kartu kandidat membuka dialog lebar dengan satu profil saja. Graf dan panel bukti saling terhubung; dropdown simpul menjadi alternatif keyboard/mobile. Nama hubungan mengikuti arah simpul yang dipilih. Ketersediaan memisahkan jam teralokasi, cadangan dan sisa biasa; cuti serta data yang belum tersedia disebut eksplisit. Riwayat maksimal enam tugas per halaman, dapat diperluas dari konteks relevan ke seluruh riwayat. Header/tombol tutup tetap terlihat saat dialog digulir; Esc mengembalikan fokus ke tombol asal. Graf sempit dapat digeser dan dimulai dari tengah, detail berada di bawah pada ponsel. Detail tugas/proyek eksternal dibuka di tab baru agar rekomendasi tetap terjaga.

**Proporsi isi UX5:** kartu komposisi tugas mempertahankan ukuran wadah; donut desktop naik dari 180px ke maksimum 260px, legenda 16px dan nilai kategori 24px. Angka tengah serta label diperbesar. Container query mengatur susunan legenda pada area sempit; ponsel tetap ringkas. Bagian beban tinggi menggunakan chip anggota berinisial dan satu tautan Lihat semua, tanpa deretan tautan bergaris bawah; informasi kapasitas yang belum diisi tetap netral.

**Variasi grafik UX4:** pertahankan empat kartu ringkasan di atas. Komposisi tugas memakai donut; beban tim memakai gauge setengah lingkaran dengan angka jam, persentase, sisa/kelebihan kapasitas dan cakupan data. Kemajuan proyek memakai daftar progres horizontal ringkas: nama dan persentase sejajar, batang selesai/total, tenggat dan tautan tugas belum dibagikan. Nama proyek langsung membuka detail. Angka tetap terlihat tanpa hover; tanpa grafik tren yang tidak memiliki data waktu.

Arahan user setelah audit UX dan pembandingan pola kerja ClickUp: sederhanakan seluruh perjalanan Manager pemula. Ketentuan berikut menggantikan susunan menu dan pola halaman Manager lama di dokumen ini; token dan identitas visual tetap sama.

- Navigasi utama: Dashboard, Proyek, Tugas, Beban kerja, Tim. Lainnya memuat Collaboration Hub, Laporan, Pengajuan ke HR, Pengaturan. Penugasan massal masuk sub-menu Tugas; riwayat keputusan dan penilaian masuk sub-menu Laporan. Seluruh rute lama tetap berlaku. Login tanpa tujuan tersimpan dan logo menuju halaman awal peran (Manager ke Dashboard).
- Dashboard memakai empat kartu ringkasan berjajar di atas (Proyek aktif, Belum dibagikan, Terhambat, Perlu tindakanmu). Di bawahnya: donut distribusi tugas aktif dengan kategori saling lepas, label dan angka pada legenda; diagram batang progres proyek berupa progress native (tugas selesai/total, bukan estimasi waktu); beban tim berupa jam teralokasi/tersedia dan jumlah anggota mendekati penuh. Tampilkan kelengkapan data kapasitas; nol/belum diisi tidak menjadi persentase buatan, donut kosong tidak membuat segmen palsu. Tanpa tren atau metrik produktivitas. Dua tindakan teratas tetap berupa judul dan tautan, alasan serta catatan lain dapat dibuka. Antrean tugas panjang, tabel anggota dan panduan awal dibuka bila diperlukan. Aksi utama Buat proyek menuju detail proyek sesudah disimpan; konteks proyek tetap dibawa ke tugas. Panduan yang ditutup diingat selama sesi.
- Detail proyek dan daftar proyek memakai ringkasan status yang sama, termasuk tawaran freelance nol jam. Detail proyek menyediakan akses daftar, papan dan kalender yang mempertahankan filter proyek; tombol Buat tugas membawa konteks proyek. Pada daftar tugas, pencarian, proyek dan prioritas ditampilkan; filter anggota/divisi/tim/progres dapat dibuka bila diperlukan dan terbuka ketika aktif.
- Form tugas menampilkan judul, deskripsi, proyek dan tenggat. Prioritas serta jam tenggat memiliki default yang terlihat dalam ringkasan dan dapat diperluas. Pembuatan dari proyek mempertahankan konteks proyek.
- Alur tetap empat tahap dengan pemeriksaan manusia: Tulis tugas, Periksa kebutuhan, Pilih penerima, Cek dampak dan tetapkan. Isian analisis yang ragu tetap wajib ditinjau.
- Rekomendasi mengutamakan nama, alasan kecocokan, jam sebelum/sesudah dan sisa waktu. Rumus, bobot, skor rinci, sumber analisis, ukuran S/M/L/XL, dan versi model disediakan lewat rincian tertutup.
- Dampak penugasan mengutamakan penerima dan tambahan jam. Tabel default hanya anggota yang menerima tugas; seluruh tim dan rata-rata tetap dapat dibuka. Konfirmasi akhir tetap menyebut nama penerima.
- Setelah penetapan, jelaskan tugas sudah dikirim dan menunggu jawaban; sediakan aksi Bagikan tugas berikutnya dan Lihat beban kerja. Label gabungan memakai anggota agar mencakup Karyawan dan Freelance.
- Disclosure memakai details/summary native, berlabel jelas, dapat dibuka independen dengan keyboard. Hindari menyembunyikan input wajib yang belum valid di opsi tambahan.

### Bersama
Satu hue merek (teal 175°) di atas netral hangat; status memakai hijau/kuning/merah yang tidak bentrok dengan teal (selisih hue hijau ±34°).

| Token | Hex | Peran | Kontras |
|---|---|---|---|
| `primary` | #0F766E | Tombol utama, link, teks aksen kecil | 5,47:1 di putih |
| `primary-hover` | #0B5F58 | Hover tombol utama | 7,52:1 |
| `accent-fill` | #0D9488 | Batang kapasitas, grafik, ikon besar. **Tidak untuk teks < 18px** | 3,74:1 (elemen UI) |
| `accent-soft` | #E7F4F3 | Latar baris/kartu terpilih, chip aksen (teks `primary`) | 4,86:1 |
| `surface-inverse` | #122B29 | Satu kartu sorotan per layar | putih 14,96:1 |
| `on-inverse-muted` | #A9C9C4 | Teks sekunder di kartu gelap | 8,44:1 |
| `on-inverse-accent` | #5EEAD4 | Angka/skor penting di kartu gelap | 10,12:1 |
| `neutral-fill` | #D9E3E1 | Batang pembanding (sebelum), arsir | - |
| `canvas` / `surface` / `surface-muted` | #F4F4F3 / #FFFFFF / #ECECEA | Kanvas / kartu / panel | - |
| `on-surface` / `on-surface-muted` | #141414 / #6B6B68 | Teks utama / pendukung | muted 4,52:1 di panel |
| `border` | #E2E2DF | Garis baris, divider | - |
| `status-ok/warn/crit` (+ `-soft`) | #146C34 / #94580A / #B91C1C | Aman / perhatian / konflik. Selalu teks + warna | ≥ 5,2:1 di latar soft |
| `focus` | #0B5F58 | Ring fokus 2px offset 2px | - |

- Warna masuk lewat data: utilisasi (aman < 85% `accent-fill`, 85-99% `status-warn-fill`, ≥ 100% `status-crit`), skor kandidat, konflik. Tombol sekunder dan ikon dekoratif tetap netral.
- Teal tidak pernah berarti "berhasil" atau "aman"; itu tugas `status-ok`.

### Area Aplikasi
Satu primary per layar; satu `surface-inverse` per layar.

### Area Landing
Sementara memakai token Bersama; band gelap `surface-inverse` boleh satu kali per halaman (section "Kamu yang memutuskan"). Akan disesuaikan dengan inspirasi user.

## Typography

### Bersama
Onest (sans, angka tabular `font-variant-numeric: tabular-nums` untuk metrik dan tabel) + JetBrains Mono (ID tugas, versi model). Dimuat lewat `next/font/google` (self-host saat build, `display: swap`). Hierarki lewat ukuran, ketebalan, dan warna.

- **display 32/600:** judul halaman. Mobile 26px.
- **title 18/600:** judul kartu & section.
- **metric 28/600 tabular:** angka kartu metrik dan skor.
- **body 14/400:** isi desktop; **body-mobile 16px** di bawah 768px.
- **label 12/500:** header tabel, badge, caption. Tanpa huruf kapital semua; tanpa eyebrow label di atas judul.
- **mono 12/500:** ID (`TGS-0142`), versi (`taskdna-v1`).

### Area Landing
- **landing-display-xl 56/600** (tampil `clamp(36px, 6vw, 56px)`), **landing-lead 20/400**. Final setelah inspirasi.

## Layout

### Bersama
| Nama | Lebar | Grid | Navigasi |
|---|---|---|---|
| Mobile | < 768px | 1 kolom, gutter 16px | Burger 44×44 + drawer kiri |
| Tablet | 768-1199px | 2 kolom, gap 16px | Sidebar ciut 76px (ikon dalam lingkaran 44px) |
| Desktop | ≥ 1200px | 12 kolom, gap 16px, padding 32px | Sidebar terbuka 264px |

- **Drawer:** kiri, lebar ≤ 85vw, scrim; tutup via scrim/tombol tutup/Esc/pilih item; `aria-expanded`, fokus masuk-terkunci-kembali, scroll body terkunci.
- **Target sentuh:** ≥ 44px di bawah 1200px, ≥ 36px di desktop. Tanpa scroll horizontal di 360px; tabel lebar scroll di dalam kartunya.
- **Tinggi layar:** `min-h-[100dvh]`.

### Area Aplikasi
- **Implementasi acuan:** shell area aplikasi adalah port langsung dari K-DASP/MilkGraph (`D:\Aplikasi\K-DASP`, starter di `setup-project-00/design-templates/soft-ops-dashboard/starter/`). Kode: `frontend/src/components/shell/`, `frontend/src/components/ui/index.tsx`, kelas CSS di `frontend/src/app/globals.css`. Bandingkan berdampingan dengan screenshot acuan di 1440/768/375 setiap mengubah shell.
- **Frame:** penuh layar; body dan `.app-frame` berlatar `canvas`, tanpa margin dan tanpa sudut membulat (revisi user 16 Okt 2026).
- **Sidebar menempel:** `position: sticky; top: 0; height: 100dvh`; tidak ikut bergeser saat halaman di-scroll. Bila layar pendek, sidebar bisa di-scroll sendiri.
- **Sidebar** (sidebar template sendiri, bukan sidebar-21st/shadcn): 264px, padding 28/20/20, garis kanan `border`. Baris brand: simbol + wordmark + caption "Orkestrasi kerja adaptif" (10px muted). Grup: Ruang kerja (Dasbor, Tugas, Tim, Kapasitas), Perencanaan (Proyek, Alokasi batch), Analisis (Riwayat keputusan, Laporan dampak), Sistem (Pengaturan). Judul grup 11px muted. Item: pill 44px, 13px, ikon 19px; aktif = latar `surface`, teks 600, ikon `primary`. Halaman yang masih placeholder diberi titik 4px di kanan. Bawah: item "Panduan demo" (dialog) + kartu akun `surface` radius `md` (avatar `neutral-fill` 36px, nama 11px, peran 10px, chevron) yang membuka dialog profil. Saat ciut (manual atau otomatis di tablet): label grup disembunyikan dan diganti garis pendek 20px `border` di tengah kolom ikon; logo selebar 44px agar sejajar ikon; tooltip & `aria-label` ikon menyebut grupnya ("Proyek · Perencanaan"). Sub-menu bercabang (Tim → Anggota, Peta keahlian, Kompetensi; Pengaturan → Umum, Aturan rekomendasi, Anggota & peran, Tagihan): batang & cabang melengkung 1,5px `border` dari tengah ikon induk, cabang aktif tergambar `primary` (stroke-dashoffset 420ms), baris 36px teks 12px muted, aktif `primary` 600; terbuka saat berada di bagian itu (lipat 300ms), `inert` saat tertutup. Saat sidebar ciut: garis cabang diganti rel vertikal 1,5px `border` di tengah kolom ikon, tiap sub-halaman jadi bulatan ikon 30px (`canvas` + cincin `border`; aktif `accent-soft` + cincin `primary`), label disembunyikan secara visual saja (tetap terbaca pembaca layar) dan muncul di tooltip. Ikon sub-menu sendiri (tidak sama dengan induk): Anggota `IdCard`, Peta keahlian `Network`, Kompetensi `Library`, Umum `Building2`, Aturan rekomendasi `SlidersHorizontal`, Anggota & peran `UserCog`, Tagihan `ReceiptText`.
- **Ciut:** 76px otomatis di 768-1199px (`.auto-sidebar`), atau lewat tombol `ChevronsLeft/Right` di top bar; label disembunyikan, item jadi ikon 44px. Tidak melebar saat hover.
- **Top bar:** menempel di atas saat halaman di-scroll (sticky, latar `canvas`, `z-index` di atas konten; `scroll-padding-top` 109px supaya tautan anchor tidak tertutup), tinggi 85px (76px tablet, 72px mobile), garis bawah `border`. Kiri: tombol ciut + breadcrumb "Ruang kerja / Halaman" 12px. Kanan: tombol periode pill `surface` ("Minggu aktif, 28 Sep - 2 Okt 2026" + chevron, membuka dialog), tombol notifikasi bulat `surface` dengan angka `primary`, avatar 40px. Mobile: tombol menu + wordmark menggantikan breadcrumb; periode & avatar disembunyikan.
- **Judul halaman:** `h1` 32px (28px mobile) + subjudul 13px muted, aksi di kanan; jarak 28px ke konten.
- **Footer:** "Pantara / Orkestrasi kerja adaptif" kiri, "Diperbarui 09.15 WIB" + titik `status-ok` kanan, 10px muted.
- **Drawer mobile:** `<dialog>` native, lebar min(320px, 85vw), latar `canvas`, backdrop 40% + blur 4px, isi sama dengan sidebar + tombol tutup bulat.
- **Header aksi:** maksimal satu primary pill + secondary pill.
- **Stepper alur inti** di P12-P15: gaya `.toggle` template (wadah `surface-muted` pill, langkah aktif latar `surface`, selesai teks `primary` + centang), "1. Tugas · 2. Kebutuhan · 3. Kandidat · 4. Simulasi".
- **Panel:** `surface-muted` radius `lg` padding 20px mengelompokkan 2-4 kartu putih.
- **Pola per jenis halaman:**

| Jenis / layar | Tugas | Pola layout | Info utama (besar) | Info pendukung (kecil) |
|---|---|---|---|---|
| Dasbor (P10) | Melihat yang perlu diputuskan | **Monitor:** 4 kartu metrik → kiri 8 kolom kartu Kapasitas anggota (ringkasan total + tabel per anggota) → kanan 4 kolom "Perlu penugasan" + "Catatan untuk ditinjau" | Tugas belum ditugaskan, utilisasi per anggota | Waktu sinkron |
| Daftar (P11, P18, P20, P22) | Menemukan & memilih | Filter pill + cari di atas, tabel dalam kartu, aksi baris di kanan, aksi sekunder di ⋯ | Judul, status, angka | ID mono, proyek |
| Detail tugas (P16) | Memahami tugas dan tindakan berikutnya | Ringkasan di atas; tab Pengerjaan, Kebutuhan, Riwayat | Status aktual, penanggung jawab, tenggat, prioritas, estimasi | Kebutuhan dan riwayat pada tab sekunder |
| Detail anggota (P19) | Memahami satu anggota | Kiri 8 kolom isi utama, kanan 4 kolom ringkasan + aksi | Status, kapasitas | Riwayat, log |
| Form (P12, P25) | Memasukkan data | Satu kolom maks 720px dalam kartu; opsi lanjutan dilipat | Field wajib | Bantuan field |
| Tinjau Task DNA (P13) | Memeriksa uraian AI | Kiri 5 kolom: teks tugas dengan kutipan tersorot; kanan 7 kolom: isian per kelompok dengan badge "Yakin"/"Perlu dicek" | Kompetensi + level, estimasi jam | Versi model, p |
| Rekomendasi (P14) | Membandingkan kandidat | **Rencana:** kartu sorotan gelap kandidat #1 (skor besar `on-inverse-accent`, 3 alasan) → 3 kartu kandidat berdampingan dengan batang kontribusi 5 faktor → "Tidak lolos syarat (2)" dilipat | Skor, sisa kapasitas | Faktor rinci |
| Simulasi (P15) | Melihat konsekuensi | Toggle skenario (maks 3) → kartu sorotan perbandingan sebelum → sesudah → tabel sebaran beban anggota (batang `neutral-fill` sebelum, `accent-fill` sesudah) → daftar konflik → dialog Tetapkan | Utilisasi sesudah, konflik | Asumsi |
| Kapasitas (P21) | Melihat alokasi waktu | 3 kartu metrik → tabel anggota dengan batang | Jam tersedia/teralokasi, % | Status data |
| Pengaturan (P28, P29, P31, P32) | Mengubah aturan sistem & administrasi | Tab di atas, kartu per kelompok | Nilai saat ini | Penjelasan |
| Auth (P5-P8) | Masuk/daftar | Kartu tengah 420px di kanvas | Form | Tautan |
| Kosong / error / placeholder | Menjelaskan & mengarahkan | Kartu tengah: ikon dalam lingkaran, judul, satu kalimat, satu aksi | Judul | Badge "Belum tersedia" (placeholder M0) |

- **Urutan mobile P14:** kartu sorotan → kandidat 2 → kandidat 3 → tidak lolos. Tabel jadi daftar kartu.

### Area Landing
- Lebar konten maks 1200px, padding section `landing-section-y` (96px) desktop / `landing-section-y-mobile` (64px) mobile. Kepadatan bergantian: section padat diikuti section lega.
- Urutan section mengikuti 01-PRD §5d (L1-L8). Hero memperlihatkan potongan UI nyata (kartu Top 3 + batang simulasi) dibangun dari komponen aplikasi, bukan gambar mockup miring.

## Elevation & Depth

### Bersama
Tanpa bayangan untuk kartu; kedalaman dari lapisan `canvas` → `surface-muted` → `surface`. Bayangan hanya untuk lapisan melayang: popover/menu `0 8px 24px rgba(20,20,20,0.10)`, dialog `0 16px 48px rgba(20,20,20,0.16)` dengan scrim `rgba(20,20,20,0.40)`.

## Shapes

### Bersama
- **Radius:** `sm` 10px (input, badge kotak, blok kecil), `md` 16px (kartu), `lg` 24px (panel, kartu sorotan), `xl` 32px (dialog), `full` (tombol pill, chip, batang).
- **Ikon:** lucide-react, outline, stroke 1.75, ukuran 16px (inline) / 20px (navigasi) / ikon dalam lingkaran 36px (kartu metrik). Tanpa emoji.
- **Avatar:** inisial dalam lingkaran `surface-muted` teks `on-surface`; tanpa gradien.
- **Logo:** konsep "Cincin Tepat" (cincin kapasitas terbuka + satu titik penugasan pas di celahnya; versi lama "Tepat" diarsipkan di `docs/brand/v1-tepat/`), file di `docs/brand/`, aturan di `docs/brand/GUIDELINES.md`. Sidebar terbuka: simbol 34px + wordmark; sidebar ciut & mobile: simbol; favicon & ikon: `docs/brand/export/web/` (ubin kaca teal). Titik aqua `on-inverse-accent` hanya di versi reversed dan ubin kaca (kartu gelap, latar teal).

## Components

### Perluasan area aplikasi: pekerjaan umum (GW1, 2 Desember 2026)

- Pertahankan font Onest/JetBrains, palet teal, ikon Lucide, shell, radius dan token area aplikasi. Tidak membawa komposisi, animasi atau tipografi landing ke aplikasi.
- Pekerjaan adalah wadah aktif: progres berdasarkan tugas benar-benar selesai, Papan/Daftar/Kalender/Anggota, nama penerima dan tenggat terlihat pada kartu. Proyek, kegiatan dan operasional adalah jenisnya; ruang kerja tetap wadah organisasi. Kelompok pada tugas bersifat opsional.
- Papan memakai lima tahap: Akan dikerjakan, Sedang dikerjakan, Terhambat, Perlu ditinjau, Selesai. Pintasan status beserta jumlah menjadi cara menemukan kolom di ponsel; setiap perubahan dapat dilakukan lewat kontrol tanpa drag. Gulir horizontal tetap di dalam papan.
- Panel tugas menampilkan tujuan, penerima dan tenggat sebelum editor. Untuk hasil menunggu persetujuan, bukti hasil dan aksi manager berada di atas checklist/editor. Formulir progres, pembaruan hasil, checklist baru dan aturan rutin dibuka saat diperlukan, agar halaman tidak menjadi deretan form kosong.
- Progress memakai elemen native berlabel dengan track/value 8px, radius pill, warna primary/surface-muted dan angka tekstual. Semua state, termasuk 0%, mempertahankan informasi yang sama.
- Form baru memakai jarak 16px; kelompok operasional 24–28px; paragraf line-height 1.6; input ponsel 16px; kontrol minimal 44px dan tidak bertumpuk. Checkbox beserta teks satu baris fleksibel dengan label membungkus di sampingnya. Panel tinjauan membatasi anak ke lebar isi dan menumpuk aksi di ponsel. Checklist/hasil memiliki header ikon dan tombol tambah/tulis yang membuka modal standar. Pengaturan tugas dan pembaruan progres berupa tombol sekunder ringkas ke modal; tidak memakai accordion lebar berkotak. Outline pada tombol/tautan/summary hanya untuk `focus-visible` keyboard, 2px token focus sesuai panduan; klik pointer tidak meninggalkan bingkai hijau pada seluruh bagian.
- Copy menyatakan konsekuensi: menerima permintaan belum menugaskan orang, mengajukan hasil belum berarti selesai, membatalkan simulasi mempertahankan penerima, dan pengganti freelance belum mengubah alokasi sebelum menerima tawaran. Tidak ada janji otomatisasi server pada frontend mock.
- Antrean hanya menampilkan permintaan milik pengaju untuk peran selain Manager; Manager memiliki tinjauan lintas pengaju. Status kosong memberi langkah berikutnya yang jelas.

### Bersama
- **Sumber komponen:** kelas CSS template (`.button .primary/.secondary`, `.icon-button`, `.badge`, `.card`, `.panel`, `.section-heading`, `.toggle`, `.modal`, `.placeholder-*`) dan komponen `Icon`, `Badge`, `Modal` di `components/ui/index.tsx`, semuanya port dari K-DASP. Tanpa shadcn, tanpa sidebar-21st, tanpa framer-motion (keputusan user 16 Okt 2026: harus persis template). Komponen baru ditulis dengan pola yang sama (kelas CSS + token); pola lain (kartu metrik, tabel, kartu sorotan, Gantt, grafik batang) diambil dari starter template.
- **Button:** pill 44px. Primary `primary` (hover `primary-hover`, tekan `scale-[0.98]`), secondary `surface` bergaris `border` (di dalam wadah putih, mis. kartu atau dialog, latarnya `canvas` supaya tetap terlihat), ikon 44px bulat dengan `aria-label`. Transisi warna 150ms ease-out, tekan 100ms. Focus ring 2px `focus` offset 2px. Loading: spinner + label tetap. Label menyebut konsekuensi bila relevan ("Tetapkan ke Bima", "Simpan sebagai draf").
- **Input:** label selalu ada di atas; error `status-crit` + pesan di bawah; hint `on-surface-muted`.
- **Checkbox:** bulat 20px di seluruh aplikasi (bukan kotak): garis 1,5px `on-surface-muted` di atas `surface`; tercentang `primary` + centang putih (`on-primary`) dengan pegas kecil; hover garis `primary`, fokus cincin `focus`, nonaktif 45%.
- **Select:** tanpa panah bawaan browser; chevron digambar dari token `on-surface-muted`, hover garis `on-surface-muted`, fokus cincin `focus` (bukan biru browser). Berlaku untuk `.select` (form) dan `.filter-select` (filter pill).
- **Lapisan combobox:** kartu/panel pemilik daftar yang terbuka diberi lapisan lokal di atas kartu saudara. Ini diperlukan karena efek backdrop-filter membentuk stacking context; menaikkan z-index daftar saja tidak cukup. Lapisan kembali normal saat daftar ditutup; warna, bentuk, dan tipografi tetap memakai token aplikasi.
- **Kontrol segmen** (`.level-select`): untuk 2-4 pilihan pendek yang langsung berlaku (level Dasar/Mandiri/Mahir, ukuran S-XL, kompleksitas, peran akses). Satu wadah pill `canvas` bergaris `border`, item desktop 28px font 11px, terpilih = keping `surface` bertepi dengan teks `primary`. Di bawah 1200px tinggi kontrol minimal 44px agar area sentuh tidak bertumpuk. Lebih dari 4 pilihan atau label panjang: pakai select.
- **Toggle/tab** (`.toggle`): di mobile tetap satu baris dan bisa digeser; tab aktif digeser ke dalam layar. Stepper alur inti di mobile dibagi rata 4 kolom.
- **Badge status:** pill bertitik, latar `status-*-soft` + teks `status-*`; teks selalu ada ("Aman", "Mendekati penuh", "Konflik tenggat", "Data belum lengkap").
- **Konfirmasi aksi:** banner `decision-banner` di halaman tujuan setelah tetapkan/simpan ("Penugasan ditetapkan"). Toast dengan "Urungkan" belum dibuat di M0. Di mobile, aksi banner turun ke bawah teks.
- **Motion:** easing `--ease` cubic-bezier(0.22,1,0.36,1) untuk warna/opacity 150-250ms; `--spring` cubic-bezier(0.34,1.36,0.5,1) untuk gerak fluid area aplikasi: anak `.page-enter` dan kartu dalam grid naik bertahap (560ms, jeda 60ms per kartu, maks 5), kartu bertaut terangkat 3px saat hover/fokus, batang kapasitas/faktor/lama keputusan tumbuh dari kiri (900ms), dialog muncul dengan pegas (420ms), tombol menyusut 0,97 saat ditekan. Hanya `transform`, `opacity`, warna; `animation-fill-mode: backwards` supaya tidak menimpa transform hover. `prefers-reduced-motion` mematikan semua gerak. Tanpa library animasi (Lenis/Motion/GSAP tetap hanya landing).
- **Aksen kaca (terarah):** top bar (kanvas 72% + blur 18px), drawer mobile dan menu folder. Dialog operasional memakai `surface` solid agar header dan isi tetap satu permukaan yang jelas (revisi UX6, 2 Desember 2026); backdrop tetap blur 4px. Kartu data (tabel, metrik, form) tetap solid supaya teks kecil tajam. Kartu sorotan gelap memakai motif cair token (`FluidArt`, gaya streak) di bawah lapisan `surface-inverse` 95% → 84%; kontras teks `on-inverse-muted` terburuk diukur 5,08:1.
- **Spacing aplikasi UX6:** antarbagian utama 20px, antarkontrol formulir 16px, judul ke penjelasan 8px, aksi formulir 24px. Kartu mempertahankan ukuran serta token permukaan yang ada; isi diberi ruang menurut kelompoknya. Input ponsel minimal 16px. Warna status memakai token semantik yang sama pada seluruh peran.
- **Dialog aplikasi UX6:** header menjadi saudara body, tanpa margin negatif atau bidang putih tambahan. Padding header 20px 24px (ponsel 16px 20px), body 24px (ponsel 20px), judul 18px dan tombol tutup 44px. Hanya body yang bergulir; judul tetap terlihat. Penghapusan memakai dialog bersama dengan fokus awal Batal; proyek yang masih berisi tugas tidak dapat dihapus. Label aksi harus menyatakan akibat sebenarnya.
- **Konteks profil di ponsel UX6:** rincian profil tampil lebih dahulu, graf melalui pilihan Graf hubungan. Memilih simpul membuka rinciannya. Desktop tetap menampilkan graf dan bukti berdampingan.

### Area Aplikasi
- **Kartu metrik:** ikon dalam lingkaran 36px + label; angka `metric`; keterangan satu baris. Tanpa sparkline di M0 (belum ada data tren).
- **Folder proyek (P20):** grid kartu folder kaca (`GlassFolder`, lebar 320px, `auto-fill minmax(320px)`). Panel belakang motif cair dari palet token (`surface` → `accent-soft` → `accent-fill` → `primary` → `surface-inverse`), panel depan kaca buram `surface`; label = nama proyek + "n tugas terbuka · tenggat". Hover/fokus: kaca condong; klik/Enter: lembar tugas terbuka mengipas (maks 4, tiap lembar tautan ke tugas). Tombol ⋯ membuka menu kaca (keyboard: panah, Home/End, Escape). Di bawah folder: klien + "Detail proyek". Animasi mati saat reduced-motion. Motif adalah identitas proyek, bukan hiasan foto (A-standar).
- **Graf relasi (P41):** graf node-link gaya Obsidian di kartu: SVG responsif, latar `canvas`. Bentuk node per jenis (bukan hanya warna): anggota lingkaran `primary` 13px, kompetensi belah ketupat `accent-fill`, tugas lingkaran kecil `on-surface-muted`, proyek kotak `surface-inverse`; garis `border`, garis anggota-kompetensi lebih tebal menurut level, garis ke node terfokus `primary`. Fisika hidup (tolak, pegas, redam) yang bisa diseret; hover/fokus meredupkan node non-tetangga; klik/Enter memilih node dan panel kanan 300px mendaftar hubungannya (tombol yang bisa dipilih, setara teks untuk pembaca layar). Filter jenis node = tombol `aria-pressed`. Mobile: graf 640px dalam wadah geser, label 14px, node `touch-action: none`. Reduced-motion: layout statis hasil `settle`.
- **Peta keahlian (P40):** kartu "Kompetensi rawan" (grid item `canvas`, badge `warn` "Hanya {nama} ({level})" atau `crit` "Belum ada yang Mandiri") di atas matriks. Matriks dalam wadah geser horizontal (`position: relative` supaya teks `sr-only` ikut terpotong), kolom anggota menempel di kiri, header dua baris (kategori lalu kompetensi, ikon peringatan di depan nama kompetensi yang rawan, satu baris flex supaya tidak terpisah saat nama terbungkus). Sel level berurutan terang ke gelap dan selalu bertulisan: Dasar (`canvas` bergaris), Mandiri (`accent-soft`), Mahir (`primary`), kosong "-".
- **Ringkasan total semua anggota (P10):** blok `canvas` di atas tabel per anggota: label "Total semua anggota", persen besar, keterangan jumlah anggota yang dihitung, lalu batang kapasitas total. Anggota tanpa data ketersediaan tidak ikut dihitung dan disebut di keterangan.
- **Batang kapasitas:** track `surface-muted` 8px, isi `accent-fill`; ≥ 85% isi `status-warn-fill` (kuning; teksnya tetap `status-warn` agar kontras), ≥ 100% `status-crit` dan melewati track dengan penanda; teks "28 / 32 jam" tabular + "Sisa 4 jam". Selalu ada teks, bukan warna saja.
- **Kartu kandidat (P14), revisi 3 Desember 2026:** nama dan peran di kiri; label “Kecocokan tugas” dengan persentase 0–100% di kanan. Nilai ini merupakan indeks per tugas, bukan peluang berhasil atau penilaian kinerja. Rincian “Mengapa disarankan?” memakai label lengkap: Kesesuaian keahlian, Ruang beban kerja, Waktu sebelum tenggat, Pengalaman dan minat, Risiko benturan tenggat. Semua nilai faktor dan bobot dalam persen; risiko ditulis sebagai pengurang dengan besar risiko positif (tanpa persentase negatif). Penjelasan singkat tiap faktor tersedia di rincian. Bobot bukan persentase tugas selesai. Angka engine tetap rasio 0–1; hanya presentasi berubah. Penugasan massal dan bantuan memakai istilah yang sama. Penilaian HR berskala 0–100 ditampilkan sebagai persen dengan label “Hasil penilaian”; data kosong tetap kosong, bukan 0%. Selisih antarnilai disebut poin persentase. Ikuti token warna, spasi dan tipografi aplikasi yang sudah ada.
  - **Isian Task DNA (P13):** baris per isian; badge "Yakin" (`badge-ok`) atau "Perlu dicek" (`badge-warn`, baris berlatar `status-warn-soft`); kutipan kalimat sumber disorot di kolom kiri (diambil dari deskripsi, judul hanya cadangan); setiap isian ragu (kompetensi, estimasi, dependensi) punya aksi "Sudah benar" atau ditandai dicek saat nilainya diubah; konfirmasi ditolak dengan pesan bila masih ada yang belum dicek. Tombol hapus kompetensi: ikon 36px transparan, merah saat hover.
- **Perbandingan sebelum → sesudah (P15):** dua batang bertumpuk per anggota (`bar-compare` sebelum, `bar-fill` sesudah) + angka "50% → 75%"; konflik sebagai daftar badge dengan penjelasan satu kalimat.
- **Dialog keputusan:** `<dialog>` native, focus trap, Esc; memilih kandidat teratas → catatan opsional; memilih orang lain → alasan wajib (pilihan: "Pertimbangan klien", "Pengembangan anggota", "Info yang tidak ada di sistem", "Lainnya" + teks); menolak rekomendasi (P14) → alasan wajib ("Kandidat tidak sesuai kondisi nyata", "Kebutuhan tugas perlu diubah", "Tugas ditunda", "Lainnya" + teks); hasil tercatat dengan nama + waktu. Judul daftar kandidat mengikuti jumlah nyata ("3 kandidat teratas", "Satu kandidat lolos syarat").
- **Tabel:** header `label` muted, tanpa garis vertikal, garis baris `border`, angka rata kanan tabular, ID `mono`, hover baris `canvas` dengan sudut membulat `sm` dan jarak 12px di tepi.
- **Placeholder (M0):** kartu tengah, ikon dalam lingkaran, judul halaman, satu kalimat fungsi halaman (dari 01-PRD §5a), badge "Belum tersedia di mockup", tombol "Kembali ke Dasbor".
- **Istilah "anggota", bukan "tim":** kapasitas dan beban dihitung untuk semua anggota ruang kerja di semua proyek, jadi labelnya "Kapasitas anggota", "Total semua anggota", "Beban tertinggi anggota". Kata "Tim" hanya untuk nama menu daftar anggota dan peran "Manajer tim".
- **Tanpa chip "Data contoh":** label data contoh tidak ditampilkan di layar (keputusan user 16 Okt 2026).

### Area Landing
- **CTA utama:** "Coba demo" (satu per layar, diulang di L8). Gaya tombol menunggu pilihan user (Slide icon / Flow / rekomendasi AI); default rekomendasi AI: pill tenang, panah geser 3px saat hover.
- **Standar interaksi:** mengikuti `setup-project-00/references/LANDING-PAGE.md` §5 (satu komponen per pola).
- **Animasi:** menunggu pilihan user; default transisi CSS dengan token motion Bersama, tanpa Lenis.

## Do's and Don'ts

**Prinsip UX (wajib, semua layar)**

| # | Prinsip | Penerapan di projek ini |
|---|---|---|
| 1 | Tahan variasi konten | Nama anggota panjang dipotong dengan tooltip; tim 1 orang dan 30 orang tetap rapi; tugas tanpa kandidat lolos punya state sendiri |
| 2 | Konsisten | Satu grid 12 kolom, Onest + JetBrains Mono, lucide stroke 1.75, satu gaya batang kapasitas di semua halaman |
| 3 | Hierarki | Skor dan utilisasi besar; ID, versi model, waktu sinkron kecil; judul menonjol tanpa huruf kapital |
| 4 | Info di titik keputusan | Sisa kapasitas dan konflik tampil di kartu kandidat, bukan halaman lain; alasan tepat di bawah skor |
| 5 | Konsekuensi terlihat sebelum aksi | Simulasi sebelum → sesudah wajib dilewati sebelum Tetapkan; label tombol menyebut nama penerima |
| 6 | Kurangi hambatan | Stepper alur inti selalu terlihat; tombol "Simulasikan" ada di setiap kartu kandidat; preset bobot siap pakai + bobot manual |
| 7 | Hapus yang berlebihan | Tanpa sapaan "Selamat pagi"; tanpa kartu promosi; badge maksimal 3 kata |
| 8 | Detail premium | Divider `border` halus, spacing menyatakan hubungan (faktor dalam satu kartu rapat 8px), angka tabular |
| 9 | Aksi utama jelas tapi tidak agresif | Satu primary pill per layar; aksi berisiko (tugaskan ulang) di menu ⋯ dengan konfirmasi |

**Anti tampilan AI (Standar UI A1-A13)**

| # | Aturan | Penerapan |
|---|---|---|
| A1 | Tanpa emoji | lucide saja, termasuk empty state |
| A2 | Tanpa warna bawaan AI | Hanya token; teal hanya untuk aksi/aksen, status untuk arti |
| A3 | Satu layar satu tugas | Kandidat (P14) dan Simulasi (P15) dipisah; Task DNA punya layar sendiri |
| A4 | Navigasi fokus | Sidebar 9 item dalam 4 grup; akun, notifikasi, panduan lewat dialog; detail lewat tautan |
| A5 | Elemen ramai dirapikan | Aksi sekunder di ⋯; kebutuhan kompetensi panjang jadi chip + tooltip; angka rata kanan |
| A6 | Tanpa elemen tanpa fungsi | Setiap kartu metrik bisa diklik ke halaman terkait atau tidak memakai tanda aksi |
| A7 | Wadah sesuai isi | Tambah anggota/proyek/kompetensi = modal; kandidat tidak lolos dilipat; pengaturan pakai tab |
| A8 | Data bisa dibandingkan | Kandidat berdampingan dengan faktor yang sama; sebelum/sesudah berdampingan; tabel bisa diurutkan |
| A9 | Tanpa em-dash | Rentang "28 Sep - 2 Okt 2026"; pemisah memakai titik tengah "·" atau koma |
| A10 | Konten realistis | Nama, tugas, dan angka dari seed (prototipe proposal); tanpa "Elevate/Seamless" |
| A11 | 100dvh & font stabil | `min-h-[100dvh]`; `next/font` |
| A12 | Fitur kecil bernilai besar | Pengingat data belum lengkap, salin ketersediaan, ekspor CSV, pintasan keyboard (Could di 04-TODO) |
| A13 | Interaksi hidup | Semua elemen klik punya hover/tekan/fokus 150-250ms; yang tidak bisa diklik tanpa chevron/kursor pointer |

**Larangan AI slop Area Landing:** hero generik (judul tengah + 2 tombol + gradien + mockup miring); grid fitur 3 kolom ikon-dalam-lingkaran seragam; eyebrow label kapital di atas heading; gradient text, glassmorphism, blob, glow; animasi di semua elemen (maks satu efek teks per halaman); testimoni/logo klien karangan; kata klise dan em-dash; ritme section yang sama dari atas ke bawah; emoji.

**Aksesibilitas**
- Do: kontras teks ≥ 4.5:1, elemen UI ≥ 3:1 (dicek `lint`); focus selalu terlihat; keyboard penuh (termasuk dialog & drawer); target sentuh ≥ 44px di bawah 1200px; label untuk setiap input; `aria-label` untuk ikon tanpa teks; batang kapasitas punya teks angka.
- Don't: menyampaikan status hanya lewat warna; `accent-fill` untuk teks kecil.

**Checklist review UI**
- [ ] Hanya memakai token dari file ini
- [ ] Semua state komponen ada (hover, focus, disabled, loading, empty, error)
- [ ] Responsif di 375px, 768px, 1440px tanpa scroll horizontal
- [ ] Lulus Prinsip UX 1-9 dan A1-A13, diuji dengan konten ekstrem (nama panjang, tim kosong, 30 anggota)
- [ ] `lint` 0 error dan tanpa warning `contrast-ratio`

## Deviations from Reference

| Aspek | Referensi (Soft Op / K-DASP) | Di sini | Alasan |
|---|---|---|---|
| Warna merek | Oranye #C2410C | Teal #0F766E | Pilihan user; tema menyelaraskan, tidak bentrok status |
| Token tambahan | - | `on-inverse-accent` #5EEAD4 | Skor kandidat #1 di kartu gelap perlu aksen yang terbaca (10,12:1) |
| Kartu metrik | Dengan sparkline | Tanpa sparkline di M0 | Belum ada data tren; A6 |
| Pola Telusuri | Ada | Tidak dipakai | PRD tidak punya layar tanya-jawab |
| Gantt | Di pola Rencana | Diganti tabel sebaran beban + batang sebelum/sesudah | Template §6: projek tanpa timeline |
| Body mobile | 14px | 16px di < 768px | 07-RULES §8 |
| Bingkai | Margin 12px, radius 32px di atas body putih | Penuh layar, tanpa radius | Revisi user 16 Okt 2026 |
| Sidebar | Ikut bergeser bersama halaman | Sticky, tinggi 100dvh | Revisi user 16 Okt 2026 |

## Implementation

Token tidak ditulis ulang di kode; hasilkan dari file ini (Windows: pakai alias `designmd`):

```bash
npx -p @google/design.md designmd lint docs/08-DESIGN.md
npx -p @google/design.md designmd export --format css-tailwind docs/08-DESIGN.md > frontend/src/styles/theme.css
```

Shell & komponen memakai kelas CSS template di `globals.css` yang membaca token `--color-*`, `--radius-*` dari `theme.css`. Tailwind v4: nama spacing `xs`-`2xl` bentrok dengan ukuran bawaan Tailwind; setelah `@import` theme, lepas di `globals.css`: `@theme inline { --spacing-xs: initial; --spacing-sm: initial; --spacing-md: initial; --spacing-lg: initial; --spacing-xl: initial; --spacing-2xl: initial; }`. Token berawalan `landing-` aman.

## Changelog

| Tanggal | Perubahan |
|---|---|
| 2026-10-16 | Bingkai penuh layar tanpa sudut membulat; sidebar sticky saat halaman di-scroll |
| 2026-10-16 | Shell area aplikasi diganti port persis K-DASP (sidebar, top bar, footer, placeholder, drawer dialog); shadcn & sidebar-21st dilepas |
| 2026-10-16 | Logo final "Tepat" ditambahkan di Shapes |
| 2026-10-16 | Dokumen awal dari template Soft Op Dashboard + warna teal "Selaras"; kemiripan belum diukur (tanpa preview); Area Landing sementara |

## Resource implementasi

Rujuk [katalog resource desain](DESIGN-RESOURCES.md) untuk pemetaan kebutuhan ke 21st.dev, React Bits, shadcn/ui, Kibo, coss dan sumber lainnya. Pertahankan token, komponen yang sudah ada, serta pembagian area aplikasi dan marketing pada panduan ini. Registry CLI tersedia di frontend/components.json.

### Detail tugas: urutan informasi (UI9)

Pengerjaan terbuka pertama. Deskripsi ditampilkan sekali, diikuti hambatan/tinjauan, checklist, hasil dan diskusi. Penyelesaian manager tersedia di bagian hasil; checklist yang belum selesai harus dibereskan lebih dulu. Status ringkasan mengikuti tahap pekerjaan. Metadata model/prompt berada pada Sumber analisis di tab Kebutuhan. Riwayat penugasan dan aktivitas berada pada tab Riwayat. Tab memakai aktivasi manual (panah memindahkan fokus, Enter membuka), menyimpan pilihan di URL dan mempertahankan draf komentar. Layar sempit membungkus ringkasan menjadi dua kolom, memakai token desain yang sama.

### Pengajuan tenggat

Di detail karyawan, tampilkan Ajukan perpanjangan dekat konteks pengerjaan, dengan tenggat lama yang masih berlaku dan badge Menunggu persetujuan. Modal menggunakan field tanggal, jam WIB dan alasan dengan validasi langsung setelah kirim. Manager meninjau pengajuan di atas ringkasan tugas: peminta, tenggat lama/usulan, alasan, catatan keputusan serta dua aksi Tolak/Setujui. Persetujuan memakai tombol utama, penolakan sekunder. Hasil keputusan dan catatan terlihat oleh karyawan; riwayat sebelumnya bersifat sekunder. Gunakan token, modal dan ukuran target sentuh yang sudah ada.

### Peta hubungan dan indikator kondisi

Peta hubungan adalah tampilan tambahan di Pekerjaan, tanpa menggantikan Papan. Tampilkan legenda ringkas sebelum peta dan rincian simpul terpilih di sampingnya (di bawah pada layar sempit). Bentuk/ukuran membedakan pekerjaan, tugas dan profil; cincin warna mengikuti status aktual atau kapasitas. Foto profil tetap terlihat di tengah cincin. Pilihan simpul setara melalui select dan daftar hubungan, dengan status berteks dan angka kapasitas. Jangan memakai warna sebagai satu-satunya penjelasan. Area graf boleh digeser horizontal di ponsel, bingkai halaman tidak meluber. Riwayat tugas selesai bersifat opsional agar peta awal fokus pada pekerjaan aktif. Semua warna memakai token status, tanpa outline hijau tebal pada kartu.

### Daftar Tugas: keputusan sebelum rincian

Pintasan keputusan berupa empat kartu sejajar di desktop, dua kolom di ponsel. Label, angka dan panah menjelaskan aksi filter; pilihan aktif memakai permukaan/border tipis, tanpa outline hijau tebal. Daftar default Semua aktif. Pencarian langsung terlihat; filter tambahan dan pengurutan dibuka bila diperlukan agar kontrol tidak menutupi daftar di layar sempit. Klik pintasan pada ponsel menggulir ke hasil. Tampilkan tahap aktual, pemilik dan tenggat dengan jam WIB; hindari pengulangan status penugasan serta daftar kompetensi pada setiap baris. Satu tindak lanjut utama per baris, sesuai pengajuan/tinjauan/hambatan/penugasan. Tabel berubah menjadi baris kartu di ponsel, tombol minimum 44px, nama anggota membungkus dalam ruangnya. Kelompok Semua tugas menampung draf; empty state menyediakan jalan keluar yang sesuai.

### Penjelasan kandidat dinamis — 3 Desember 2026

Skor, alasan terhitung, kapasitas dan peringatan tampil segera setelah hasil BE tersedia. Ringkasan AI memakai blok “Ringkasan penjelasan” dengan label AI dan teks biasa; rincian “Bukti yang digunakan” mengungkap alasan/peringatan asal tanpa menggantikan daftar peringatan utama. Satu kalimat status pada kartu menjelaskan ringkasan yang sedang disiapkan atau belum tersedia. Kegagalan AI menyediakan retry di tingkat halaman sambil mempertahankan aksi simulasi; kegagalan perhitungan BE memakai empty/error state dengan Coba lagi dan tanpa kandidat lokal. Jangan menyebut narasi sebagai bukti baru atau memberi AI wewenang memilih penerima. Teks panjang membungkus di dalam kartu, line-height 1,6, ukuran 14px, jarak 12–16px dan divider memakai token border; tanpa efek animasi baru.

### Kalender tugas dan pemilih tanggal — 3 Desember 2026

Kalender bulanan memakai permukaan soft glass ringan (surface 94%, toolbar surface 82% dengan blur 12px), border tipis token, sudut radius-lg dan shadow lembut. Grid tanggal tidak memanjang mengikuti judul tugas. Desktop menampilkan grid dan agenda seluruh bulan berdampingan; layar lebih sempit menempatkan agenda di bawah. Ponsel tetap menampilkan tujuh kolom dengan bilah tugas berikon status; judul lengkap, jam WIB, penanggung jawab dan tahap aktual tersedia pada agenda. Tampilkan jumlah tenggat bulan ini, Hari ini, navigasi bulan dan tombol pemilih bulan ringkas. Pekan kosong di akhir bulan dihilangkan, pekan Senin–Minggu tetap utuh. Pemilihan tanggal diberi border primer 1px; hari ini ditandai lingkaran teal. Kalender adalah tampilan baca tugas yang sama, tanpa perubahan penugasan dari grid.

Navigasi tanggal mendukung panah, Home/End dan Page Up/Down; satu tanggal masuk urutan Tab, fokus tetap terlihat. Daftar agenda menampung seluruh tugas per tanggal, bukan hanya dua preview yang tampak pada grid. Pilihan bulan/tanggal/tampilan disimpan di query agar kembali dari detail tugas mempertahankan konteks. Kerja saya memiliki pilihan Daftar/Kalender untuk Karyawan dan Freelance, hanya berisi tugas yang ditetapkan kepada akun tersebut. HR memakai pemilih bulan/tanggal bersama untuk area HR, tanpa memperoleh kalender operasional tim. Mode reduced-transparency memakai surface solid dan reduced-motion menghilangkan transisi tanggal. Pemilih bulan native popover memakai panah dan Page Up/Down (tahun), Home/End, Enter dan Escape; label serta fokus dikembalikan ke tombol asal setelah memilih. Hari ini mengikuti waktu ruang kerja dari useDemo di semua peran.

**Revisi agenda 3 Desember 2026:** panel kalender menampilkan agenda seluruh bulan, bukan hanya tanggal terpilih. Judul “Agenda {bulan tahun}”, jumlah tugas bulanan, kelompok tanggal dengan jam terurut; tanggal dipilih hanya diberi penanda pada grid/judul kelompok. Pergantian bulan memperbarui isi agenda. Semua tugas dalam bulan tetap dapat diakses melalui daftar bergulir desktop; daftar memanjang alami di ponsel.

### Agenda bulanan: hierarki ringkas

Tanggal memakai hari dan tanggal singkat sebagai pemisah. Setiap tugas berupa satu tautan berbingkai tipis: judul, penanggung jawab, lalu jam WIB dan status pada satu baris yang bisa membungkus. Hindari kolom jam terpisah, WIB pada baris tersendiri, hitungan berulang per tanggal dan jarak kosong akibat tinggi minimum judul. Hari ini memakai label eksplisit. Semua agenda bulan tetap tampil.

### Kalender rentang dan status

Tanggal mulai opsional pada tugas disetujui user. Bilah inklusif dari startDate sampai dueDate, dipotong di batas pekan dengan penanda kelanjutan. Data lama tanpa tanggal mulai hanya muncul pada tenggat; tanggal dibuat bukan tanggal mulai. Warna dan ikon membedakan selesai, dikerjakan, menunggu, perhatian serta belum dimulai/draf; label lengkap tersedia pada tautan dan detail. Maksimal tiga lajur awal per pekan, tombol membuka seluruh sisanya. Agenda tetap berisi tenggat seluruh bulan. Semua kalender operasional memakai komponen bersama dan cakupan role yang sudah ada.

### Kalender ringkas dan rincian di panel

Revisi user: grid selalu tiga lajur per pekan; jangan memperluas pekan ke bawah. Tugas tersembunyi ditandai +jumlah pada tanggal masing-masing. Klik tanggal/jumlah membuka semua tugas yang mencakup hari itu (termasuk rentang lintas hari) di panel yang dapat digulir; klik tugas membuka satu rincian baca berisi judul, status, penerima, mulai/tenggat dan deskripsi. Tautan Buka tugas lengkap menuju rute sesuai role. Kembali dari rincian mempertahankan daftar tanggal bila asalnya daftar tanggal. Agenda bulan tetap menjadi tampilan awal; pergantian bulan mereset panel. Desktop panel samping tinggi 38rem, layar sempit di bawah dengan tinggi 32rem, tidak tumbuh mengikuti banyaknya tugas. Fokus diarahkan ke judul panel; ponsel menggulir ke panel saat dipilih, reduced-motion dihormati. Ringkasan pekerjaan menampilkan jumlah selesai dan persentase di atas progress bar; hanya status nonnol muncul, tanpa paragraf panduan alur berulang.

Rincian kalender: judul tugas menjadi satu-satunya judul utama (tanpa judul generik berulang), status terlihat sebelum isi, penerima memakai Person/foto profil yang sama dengan aplikasi, mulai/tenggat dikelompokkan pada surface-muted. Hambatan aktual tampil bila ada, deskripsi terpisah dengan label sederhana. Aksi Buka tugas lengkap memakai tombol utama di footer tetap agar selalu terlihat saat isi digulir. Panel tetap terbatas tingginya pada semua ukuran.

### Pengerjaan: kelompok isi dan aksi yang jelas

TaskWorkspace memakai satu card. Deskripsi, langkah penyelesaian, hasil, aturan tugas dan diskusi dikelompokkan di dalamnya dengan ikon berlabel, jarak 24px dan pemisah tipis; tanpa card bersarang. Hapus banner panjang penjelasan role; kontrol role tetap membatasi tindakan. Langkah kosong menjelaskan apa yang bisa ditambahkan oleh Manager; pekerja mencentang setelah langkah tersedia. Hasil menyatakan siapa yang mencatat. Aturan persetujuan dan pengulangan memakai label-nilai, terpisah dari hasil. Diskusi memakai textarea ringkas tiga baris yang dapat diperbesar, penanda anggota opsional, serta tombol kirim nonaktif saat teks kosong. Semua operasi simpan/tinjau, modal, validasi dan cakupan hak akses dipertahankan.

### Koreksi user: Pengerjaan dalam satu kartu

Permintaan terbaru menggantikan pemisahan kartu sebelumnya: TaskWorkspace memakai satu card sebagai bingkai. Deskripsi, langkah, hasil, aturan dan diskusi tetap berada di dalamnya, memakai ikon lucide 18px dengan label, jarak 24px antar kelompok dan pemisah border token 1px. Tidak ada kartu bersarang. Header ikon berada pada garis sejajar; aksi tetap dekat bagian yang dikelola dan membungkus di ponsel. Kolom komentar tetap ringkas, pengaturan tetap terkelompok, hak akses tidak berubah.

Mengapa disarankan pada kartu kandidat memakai satu state buka/tutup bersama. Memilih salah satu disclosure membuka seluruh faktor kandidat untuk perbandingan sejajar; memilih lagi menutup semuanya. Konten faktor tetap berbeda sesuai kandidat, mendukung Enter/Space bawaan summary dan mempertahankan keadaan saat prioritas berubah.

### Papan tugas: pola Board ClickUp, identitas Pantara

Kolom lima status memakai permukaan netral tanpa blok warna/outline besar. Header berisi titik status, judul dan jumlah; kartu kompak menampilkan judul, hambatan maksimal dua baris, tenggat WIB, prioritas berikon bendera, penerima foto+nama satu kali, serta progres langkah/komentar jika ada. Hambatan lengkap dan pihak yang ditunggu tersedia saat kartu dibuka. Lebar kolom 16-19rem; area papan bergeser horizontal, halaman tetap tidak meluber. Ponsel memiliki pintasan status untuk navigasi tanpa drag. Pilihan Sembunyikan kolom kosong hanya mengubah tampilan. Manager memiliki pintasan Tambah tugas di kolom awal dengan konteks pekerjaan, tetap melalui alur kebutuhan/penugasan. Manager hanya membaca progres; drag dan pemindahan tetap hanya pekerja yang berhak, selalu melalui konfirmasi yang sudah ada (hambatan/jam aktual/checklist/tinjauan tetap divalidasi). Rujukan: https://help.clickup.com/hc/en-us/articles/35342044832279-Customize-Board-view dan https://help.clickup.com/hc/en-us/articles/6310080798615-Create-and-share-a-Board-view ; tidak menambah dependency/source eksternal.

### Header Collaboration Hub

Judul halaman memakai PageHeading bersama di luar kartu kontrol. Hub dikelompokkan berdasarkan member.division (Divisi), bukan jabatan atau tim; tim seperti Backend/Frontend dapat berada dalam satu divisi Teknis. Pakai label Divisi pada pemilih, konteks statis dan dialog peserta; nama internal Department/dept dipertahankan agar kontrak API dan tautan lama kompatibel. Baris pertama kartu: pemilih divisi kiri, aksi peserta sekunder satu baris dan Buat tugas sebagai satu-satunya primary di kanan. Jumlah peserta membuka Kelola peserta sesuai izin yang sudah ada. Baris kedua memuat pill Papan tugas/Pengumuman dan Aktivitas terakhir sebagai secondary; pengumuman tetap untuk seluruh organisasi. Gunakan DOM sesuai urutan visual, tanpa order CSS, tombol dua baris atau primary kedua untuk peserta. Ponsel menampilkan pemilih selebar kontainer, aksi sejajar, tab selebar kartu dan aktivitas di baris sendiri. Animasi isi 180ms mengikuti reduced-motion.

### Aktivitas dan pengumuman Hub

Aktivitas memakai satu ringkasan per tugas per tanggal WIB, bukan timeline panjang yang mengulang judul. Pilihan user: daftar tugas di kiri dan rincian di kanan. Ringkasan menampilkan judul, jam terakhir tanpa detik dan jumlah aktivitas; satu pilihan aktif dengan accent-soft, tugas pertama terpilih otomatis. Panel kanan berisi judul, tanggal dan seluruh perubahan dengan tautan tugas sesuai role. Kedua panel tidak memanjang saat dipilih; daftar/riwayat dapat digulir. Ponsel menumpuk rincian di bawah dan memindahkan fokus/gulir ke judul saat tugas dipilih, dengan reduced-motion. Pagination 10 ringkasan tidak memotong riwayat satu tugas; filter menambahkan jenis Tugas baru dan reset tampilan. Kontrol filter dibatasi 17rem di desktop, penuh pada ponsel. Pengumuman tetap organisasi: judul/pengirim/tanggal/isi dipisah jelas, isi maksimal 75ch, terbaru di atas, aksi Ubah/Tarik kecil di area tindakan. Modal membedakan Buat/Ubah dan Terbitkan/Simpan perubahan; penarikan tetap melalui konfirmasi. Tidak mengubah visibilitas aktivitas, cakupan pengumuman atau kewenangan penulis.

### Penugasan massal: satu tabel ringkas

Mengikuti koreksi user, semua usulan berada dalam satu tabel, satu baris per tugas. Tiga kolom: Tugas (centang, judul, estimasi dan tenggat), Penerima (foto/nama dan label kecocokan netral), Beban akhir (batang kapasitas, total/tersedia dan sisa/kelebihan jam). Hindari kartu per penerima, kolom skor sendiri dan panduan panjang. Beban akhir menghitung seluruh pilihan untuk orang yang sama, termasuk halaman lain; header menyebutnya eksplisit. Usulan berisiko tampil dahulu dengan urutan stabil saat centang berubah. Tugas tanpa penerima tetap satu tabel, centang nonaktif, label Belum ada penerima di kolom penerima, serta tombol kecil Lihat rincian rata kanan pada kolom terakhir. Teks Tidak ikut ditetapkan tidak ditampilkan. Tombol membuka dialog native, tanpa navigasi atau tab baru. Centang semua ada di atas; jumlah tugas/orang dan tombol Tetapkan ada di bawah dalam permukaan yang sama. Pagination 10 baris, kontrol 44px; pada ponsel tabel digulir horizontal dalam kontainernya, tanpa memperlebar halaman. Ketersediaan nol/belum diisi tidak membuat persentase palsu. Kebutuhan belum dikonfirmasi tetap di bawah. Judul tugas menjadi label checkbox, bukan tautan navigasi; klik judul memilih tugas tanpa keluar halaman. Foto membentang dua baris nama/label kecocokan dalam grid konsisten. Ranking dan alur penetapan tidak berubah.


#### Rincian kendala massal, koreksi 4 Desember 2026

Dialog Kendala penugasan berisi judul tugas, satu ringkasan singkat, lalu profil terkait dengan keahlian yang sesuai (jika tersedia) dan kendalanya. Hilangkan dua pengantar/judul yang mengulang alasan belum ada penerima. Foto 36px dan gap 10px menjadi acuan; nama, judul Kendala dan isi alasan sejajar pada kolom teks yang sama (46px dari awal baris profil). Daftar alasan tidak menambah indentasi lagi. Gunakan pemisah antarprofil tanpa kartu bertumpuk. Escape menutup dialog dan mengembalikan fokus ke tombol; pilihan tabel tetap tersimpan. Konten dinamis dari `review` API, fallback alasan lama bila metadata tidak tersedia; jangan mengarang profil/teks AI. Status dan tombol rincian sejajar di tengah baris tabel, tombol rata kanan dengan inset yang sama seperti sel lainnya.


### Beban kerja bento dan Kelola cuti (4 Desember 2026)

Bento untuk area aplikasi mengikuti referensi user https://bento-ui-motion-skill.vercel.app/ pada pengelompokan ukuran kartu, permukaan lembut dan hierarki; bukan menyalin video demonstrasi atau gerakan berulang. Pertahankan Onest, radius/shadow dan token Pantara. Desktop memakai 3 track dengan kartu Kapasitas tim dan Pandangan 4 minggu span 2, kartu Perlu perhatian dan Ketersediaan & cuti span 1. Tablet 2 track; ponsel 1 track, urutan baca dan fokus tetap urutan DOM. Tidak ada masonry/dense yang mengubah urutan kontrol.

Manager membaca: sisa waktu tersedia per anggota, siapa perlu perhatian, proyeksi, lalu daftar anggota. Angka proyeksi memakai satu desimal, grafik memperlihatkan nilai rencana/kapasitas (bukan warna saja). Sisa waktu tim adalah jumlah sisa positif individu, bukan izin memakai waktu anggota lain untuk menutup overload. Daftar empat kolom menggabungkan rencana/kapasitas/batang/sisa; enam baris per halaman, urutan utilisasi menurun dari paling overload hingga paling ringan, data kapasitas kosong di bawah, pencarian nama/tim/divisi dan filter status. Pada kontainer sempit tabel menjadi kelompok per anggota dengan konteks rencana/kapasitas tetap tertulis. Cadangan dipindah ke disclosure pengaturan dan baru disimpan melalui tombol; tidak mengirim request pada setiap gerakan slider. Loading/error/empty state jelas dan bukan angka nol palsu.

Kelola cuti berada di submenu Beban kerja untuk Manager, menu HR untuk HR. Antrean default Perlu keputusan Anda; riwayat dan jadwal terpisah. Dialog tinjauan menampilkan profil, tanggal/hari kerja, alasan, tugas beririsan dan persetujuan Manager+HR, lalu satu keputusan untuk peran yang sedang masuk. Jadwal tim tidak memuat alasan pribadi. Cuti final memperbarui kapasitas dan profil tanpa menavigasi keluar dialog. Persetujuan satu pihak menampilkan Menunggu pihak lain. Escape, fokus kembali, kontrol 44px dan layout 320px mengikuti primitive native Modal Pantara.


#### Jadwal cuti tim: satu rentang, satu baris (4 Desember 2026)

Ganti daftar dua kolom per tanggal menjadi satu daftar kronologis per anggota/rentang. Kolom desktop: profil anggota, rentang tanggal dengan tahun, durasi hari kerja. Nama tidak diulang untuk setiap hari; contoh Dewi Lestari, 30 Sep–2 Okt 2026, 3 hari kerja. Hari kerja cuti yang berurutan disatukan, termasuk Jumat–Senin; gap hari kerja yang tidak cuti membuat rentang terpisah. Rentang sedang berjalan mempertahankan tanggal awal, rentang selesai disembunyikan. Ponsel menempatkan profil di baris atas lalu tanggal/durasi, tanpa alur baca bolak-balik. Pagination enam rentang utuh, bukan enam tanggal. Header Jadwal cuti tim dan pengantar Siapa yang cuti, kapan, dan berapa lama. Tidak ada alasan pribadi atau pengulangan disclaimer pada daftar ini.


Urutan Beban per anggota (4 Desember 2026): rencana tugas / kapasitas efektif menurun, berlaku sebelum filter/pagination. Kapasitas nol dengan tugas aktif ditempatkan paling atas; nol tanpa tugas dianggap ringan. Jika rasio sama, kelebihan jam lalu rencana jam lebih besar mendahului, kemudian nama alfabetis untuk kestabilan. Data belum diisi selalu di bawah karena tidak bisa dibandingkan. Ini urutan tampilan beban, tidak mengubah peringkat rekomendasi kandidat.


#### Kapasitas tim: pertahankan ringkasan jam (4 Desember 2026)

User memilih kembali susunan ringkasan jam sebelumnya, dengan perbaikan ringan. Bukan mengganti kartu utama menjadi tiga metrik jumlah anggota. Tampilkan Sisa waktu tim dengan unit jam yang jelas dan skala lebih tenang; header menyebut total jam dari anggota dengan data terisi. Batang membagi Untuk tugas, Untuk mendadak dan Belum terpakai, dengan label/penanda warna yang sesuai. Sisa tim merupakan saldo bersih total kapasitas dikurangi rencana dan cadangan; angka komponen dibulatkan satu desimal terlebih dahulu agar penjumlahan yang terlihat konsisten. Jika kebutuhan melebihi kapasitas, sisa nol dan kekurangan disebut eksplisit. Peringatan overload per anggota tetap terpisah dan tidak hilang karena ringkasan tim positif. Tautan jumlah anggota masih tersedia/data belum diisi tetap di bagian bawah; memilihnya mereset pencarian lama lalu menampilkan kelompok tersebut. Layout ponsel mengikuti urutan kartu yang sama.


### Area Aplikasi — dialog rencana penyesuaian

Gunakan Modal native dan token Soft Op. Dialog rencana boleh selebar maksimum 760 px agar label dan pratinjau tidak sempit; tetap maksimal viewport dikurangi 32 px. Jarak antarkelompok 24 px, field 18 px, permukaan bagian 20 px. Form dua kolom pada desktop dan satu kolom pada ponsel. Gunakan fieldset/legend tanpa border bawaan browser untuk kebutuhan keahlian.

Footer harus membungkus atau menjadi satu kolom pada lebar ≤650 px; tidak boleh memotong tombol. Jangan menampilkan tombol Tutup berulang ketika header sudah memiliki penutup, kecuali sebagai aksi akhir setelah tersimpan/menunggu. Satu aksi utama penetapan; tidak dua konfirmasi beruntun. Fokus pindah ke heading langkah atau ringkasan error; Esc mengembalikan fokus. Alokasi yang tidak berubah tidak perlu disajikan sebagai dua angka berulang.


### Area Aplikasi — sidebar hover
Semua peran memakai shell yang sama. Pada desktop/tablet dengan pointer presisi dan hover, sidebar berawal sebagai rel ikon 76px; hover atau fokus keyboard memperluasnya menjadi 264px seperti Milkgraph. Konten mengikuti lebar sidebar dengan transisi 220ms. Keluar dari sidebar merapatkannya kecuali fokus keyboard masih berada di dalam. Tidak ada tombol ciutkan atau perluas area konten maupun state manualnya. Perangkat tanpa hover tetap menampilkan label; ponsel memakai drawer dengan tombol menu. Reduced motion menonaktifkan transisi.

### Area Aplikasi — ringkasan Tim
Manager melihat divisi tanggung jawab HR sebagai konteks tetap, tanpa pemilih divisi lain. Tim Manager menampilkan Tim & jabatan secara terpisah. Kelola tim membuka pilihan tim yang ada atau Buat tim baru, lalu Nama tim. Tambahkan ke tim membuka dropdown Tim tujuan dan Anggota divisi; tanpa input nama orang. Profil terpilih menampilkan asal → tujuan. Anggota hanya dari divisi yang sama, termasuk yang belum masuk tim. Footer memakai Batal dan satu primary yang menyebut hasil tindakan, dengan validasi/error serta state sibuk. Dialog mengikuti Modal dan field Pantara; tidak membuat pola visual baru.
HR mendaftarkan/mengimpor anggota, menetapkan divisi dan Manager divisi, serta memindahkan anggota antar divisi. Pilihan Manager yang masih memegang divisi lain tidak dapat dipakai sampai HR melepas tanggung jawab lama. Kontrol Manager hanya sekali per divisi, bukan diulang pada setiap tim. Tim kosong tetap terdaftar. Hub Manager menampilkan satu divisi yang ditetapkan HR meski snapshot lama berisi undangan divisi lain. Hak peserta Hub tidak mengubah susunan organisasi.
Ringkasan Tim menampilkan jumlah anggota, jumlah jam tersedia terisi dan belum diisi. Jangan menampilkan daftar nama atau gabungan semua nama peran di kartu metrik. Keberadaan availableHours tidak disebut terverifikasi. Rincian orang/peran ada di tabel dan filter; footer tidak mengulang jumlah yang sudah disajikan pager.

### Area Aplikasi — panah submenu sidebar
Panah submenu ditambatkan 12px dari tepi kanan tombol, tepat di tengah vertikal; ruang 38px disisihkan agar label tidak bertabrakan. Posisi tidak bergantung panjang label, status aktif atau buka/tutup cabang, termasuk drawer ponsel.
Laporan dampak dan Pengaturan tampil langsung dalam grup Ruang kerja, tanpa pembungkus Lainnya. Saat sidebar ringkas, panah submenu disembunyikan; saat melebar melalui hover atau fokus keyboard, panah kembali terlihat. Aturan ini berada pada komponen dan CSS bersama seluruh peran.
Menu dengan anak memakai tombol disclosure pada seluruh baris, panah kanan berputar saat terbuka, aria-expanded dan aria-controls. Klik hanya membuka/menutup; halaman induk tersedia pada anak pertama. Cabang halaman aktif terbuka ketika rute berubah. Menu tanpa anak tetap tautan biasa. Pola yang sama berlaku di seluruh peran, desktop, sidebar ringkas dan drawer ponsel; cabang tertutup inert dan animasi mengikuti prefers-reduced-motion.

### Area Aplikasi — ringkasan penyesuaian lintas peran
Revisi enam tangkapan layar (4 Desember 2026): fakta tugas tampil sebelum histori penyesuaian. Detail karyawan memakai judul tugas, badge status/prioritas dan tiga kelompok fakta (jadwal, estimasi, penanggung jawab); deskripsi hanya sekali pada area pengerjaan. Hindari banner sukses untuk status berjalan dan kolom ringkasan tinggi yang meninggalkan ruang kosong di sebelahnya.

Daftar bagian tugas memakai ikon, judul, penerima, estimasi, tenggat dan hasil yang diminta; jangan menyajikan deskripsi hasil yang diharapkan sebagai bukti selesai. Setelah diterapkan, bagian hidup ada pada Bagian pekerjaan; alasan/snapshot lama ada pada disclosure riwayat, tidak diulang pada kartu penyesuaian. Pendamping memakai Person dengan foto, jam dan badge status; lingkup bantuan tepat di bawah identitas. Pada Kerja saya, pendamping aktif memiliki satu kartu dengan Lihat tugas dan Bantuan selesai; kartu penugasan/riwayat kosong tidak bersaing dengannya. Kalender tetap mencakup tugas pendampingan.

Pratinjau memakai label fakta dan nilai lama → baru; nilai yang sama ditandai tetap. Penambahan pendamping dan dampak total estimasi tugas aktif disajikan terpisah dengan konteks unit yang jelas, bukan persentase kapasitas mingguan. Konfirmasi kebutuhan yang telah selesai tidak diminta ulang; kebutuhan belum dikonfirmasi tetap memblokir.

Inbox HR menyajikan kebutuhan bantuan dan alasan secara terpisah, menjelaskan bahwa penerima tetap ditetapkan manajer. Catatan maksimal lebar 640px, dua baris awal yang bisa diperbesar, disimpan per rencana. Konfirmasi tindak lanjut dan Minta perubahan adalah dua tindakan berbeda; perubahan wajib diberi alasan. Teks kosong seperti Bantuan 0 jam tidak dirender tanpa data bantuan. Pada ponsel semua kelompok membungkus dalam alur dokumen tanpa memotong tombol.


### Area Aplikasi — cakupan tindakan penyesuaian
Judul jenis harus sesuai tindakan. Ganti penanggung jawab hanya menampilkan pemilih penerima, sementara jadwal/estimasi ditampilkan sebagai konteks. Ubah jadwal/lingkup tidak menampilkan pemilih penerima. Tambah pendamping hanya meminta orang, jam dan lingkup bantuan. Dialog menyebut tugas asal secara eksplisit. Tidak menampilkan pemilih tugas lain. Ketika berganti jenis, isian khusus jenis lama dibersihkan. Pratinjau menulis Tidak berubah, bukan Tetap; kendala menonaktifkan aksi penetapan sambil menunjukkan perbaikannya.


### Area Aplikasi — dialog tinjauan cuti
Tinjau pengajuan cuti memiliki urutan identitas/status, ringkasan tanggal (termasuk tahun), durasi dan jenis berlabel, alasan, tugas terdampak, lalu persetujuan. Manager/HR yang sedang melihat diberi penanda Anda. Keadaan tiap pihak tidak disamakan dengan status gabungan cuti.

Tugas selama cuti menampilkan dua baris awal dengan tenggat. Disclosure per tugas membuka deskripsi dalam dialog; tautan Buka tugas lengkap hanya tindakan terpisah untuk Manager. Lebih dari dua tugas melalui Lihat N tugas lainnya. HR tetap tidak diberi tautan operasional. Ketika tidak ada irisan tugas, tampilkan satu pesan yang jelas.

Footer keputusan berada di luar modal-body yang bergulir (slot footer opsional pada primitive Modal), agar tombol tidak hilang pada layar pendek. Pesan sebelum tombol menjelaskan apakah persetujuan masih menunggu pihak lain atau langsung mengaktifkan cuti dan memperbarui kapasitas. Desktop tombol rata kanan; ponsel dua kolom dengan label membungkus dan target minimal 44px. Tetap memakai dialog native, tanpa focus trap tambahan; Escape dan fokus kembali diuji. Slot footer tidak mengubah dialog lama yang tidak memakainya. Narasi hasil persetujuan mengikuti status tersimpan, bukan pesan menunggu generik.
