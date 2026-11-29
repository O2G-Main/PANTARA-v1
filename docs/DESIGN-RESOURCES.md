# Resource desain PANTARA

Katalog untuk pekerjaan frontend, disusun 29 November 2026. Prinsip produk adalah familiar di permukaan dan deterministik di mesin. Gunakan komponen fungsional untuk pekerjaan harian serta animasi singkat yang membantu membaca perubahan.

## Katalog sumber

Tautan berikut adalah titik masuk resmi. Pilih bagian gratis pada katalog yang menyediakan produk Pro. Sebelum menyalin source, baca lisensi komponen dan dependency yang benar-benar dipilih, simpan pemberitahuan hak cipta yang diperlukan, dan catat sumber pada komponen adaptasi.

| Sumber | Pemakaian di PANTARA | Cara mengambil |
| --- | --- | --- |
| [21st.dev](https://21st.dev/) | Board, tabel, form, kartu, alert | Cari lewat konektor Codex atau CLI 21st. Ambil registry URL dari hasil resmi. Lisensi mengikuti komponen pembuatnya. |
| [React Bits](https://reactbits.dev/) | Count Up dan interaksi singkat, animasi landing | Source TS-TW dari registry resmi `@react-bits` atau tab Code. Periksa [lisensi repository](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md) dengan ketentuan MIT + Commons Clause. |
| [shadcn/ui](https://ui.shadcn.com/) | Pola tombol, dialog, sheet, tabel, tab, chart | Source dari dokumentasi atau CLI shadcn. Adaptasi token Pantara. |
| [Magic UI](https://magicui.design/) | Number Ticker, marquee, diagram landing | Ambil source komponen gratis melalui dokumentasi resmi. |
| [Aceternity UI](https://ui.aceternity.com/) | Kartu fitur dan animasi landing | Pilih komponen gratis, periksa dependency dan ketentuan item. |
| [Kibo UI](https://www.kibo-ui.com/) | Evaluasi Kanban, calendar, dropzone | Copy source atau registry dari halaman komponen. Periksa versi dependency, pemeliharaan repository, dan perilaku keyboard sebelum adopsi. |
| [coss ui](https://coss.com/ui) | Contoh form, select, combobox berbasis Base UI | Ikuti dokumentasi komponen, pertimbangkan primitive yang sudah terpasang di Pantara. |
| [ReUI](https://reui.io/) | Referensi blok dashboard dan aplikasi | Pilih source gratis dari dokumentasi komponen. |
| [Tailark](https://tailark.com/) | Hero, pricing, footer | Ambil blok gratis untuk area marketing. |
| [Cult UI](https://www.cult-ui.com/) | Referensi streaming dan interaksi AI | Pilih bagian core gratis sesuai kebutuhan fitur yang disetujui. |

Jumlah komponen, harga, kuota harian, dan tanggal aktivitas repository dapat berubah. Rujuk halaman layanan saat pengambilan source. Katalog ini mencatat akses dan kegunaan, sedangkan kelayakan lisensi dicatat saat item dipilih.

## Paket khusus

Paket berikut dipasang lewat npm ketika fitur membutuhkannya. Evaluasi dahulu komponen yang sudah terpasang.

| Paket | Kebutuhan | Sumber |
| --- | --- | --- |
| Sonner | Toast konfirmasi tindakan, melengkapi pusat notifikasi | https://sonner.emilkowal.ski/ |
| Vaul | Drawer detail tugas di ponsel | https://vaul.emilkowal.ski/ |
| cmdk | Pencarian cepat melalui command palette | https://cmdk.paco.me/ |
| NumberFlow | Perubahan angka kapasitas yang halus | https://number-flow.barvian.me/ |

## Pemetaan pekerjaan yang direncanakan

| Fase | Kebutuhan | Kandidat resource |
| --- | --- | --- |
| A | Detail tugas, komentar, mention, notifikasi | Primitive Pantara yang sudah ada, referensi shadcn Dialog/Sheet dan 21st, Sonner bila dibutuhkan |
| B | List dan Board empat status, pemilihan satu PIC | Kibo Kanban atau hasil pencarian Kanban 21st, dengan pemeriksaan transisi status dan kapasitas |
| C | Kerja saya, kapasitas, kalender, pencarian | Kartu Pantara, React Bits Count Up yang sudah diadaptasi, shadcn Charts, ReUI, coss, cmdk bila diperlukan |
| Marketing | Hero dan bagian pengenalan produk | React Bits SplitText/BlurText, Magic UI, Aceternity, Tailark |

Fase tersebut merupakan rencana pengembangan. Pemasangan katalog tidak menandakan implementasi fitur. List, Board, dan Kalender nantinya membuka model tugas yang sama. Top 3, pemeriksaan kelayakan, simulasi dan decision log mengikuti logika deterministik aplikasi.

## Jalur lokal dan alur Codex

- Kerjakan source frontend di `frontend/`. Alias `@/*` menunjuk ke `src/*`.
- Komponen UI berada di `frontend/src/components/ui/`, komponen fitur di `frontend/src/components/<fitur>/`.
- CSS global berada di `frontend/src/app/globals.css`, token desain berada di `frontend/src/styles/theme.css`. Ikuti [panduan desain](08-DESIGN.md).
- Gunakan komponen Pantara yang ada sebelum menambahkan primitive baru. Pertahankan bahasa Indonesia, fokus keyboard, tampilan ponsel, dan pengurangan gerak.
- Di Codex, cari tool 21st untuk metadata katalog. Konektor React Bits memakai konfigurasi `components.json` dari working directory server. Jika server tidak diarahkan ke `frontend/`, gunakan CLI dari direktori itu.
- Konektor MCP merupakan konfigurasi lingkungan Codex. Rekan yang meng-clone repo perlu mengaktifkan konektornya sendiri. Registry frontend tetap dapat diakses melalui CLI lokal.
- Untuk 21st, ambil URL registry dari hasil pencarian dan gunakan kredensial pengguna dari lingkungan bila layanan memerlukannya. Simpan kredensial di luar source.

## Perintah dari direktori frontend

Perintah info, search, dan view memeriksa registry. Perintah add memasang source dan dapat menambahkan dependency. Tinjau source, lisensi, serta perubahan yang diusulkan sebelum memasang.

```bash
cd frontend
npx shadcn@latest info
npx shadcn@latest search @react-bits -q CountUp
npx shadcn@latest view @react-bits/CountUp-TS-TW
```

Contoh pemasangan ketika fitur terkait dikerjakan

```bash
npx shadcn@latest add @react-bits/SplitText-TS-TW
```

Gunakan registry dari reactbits.dev milik DavidHDev. Dokumentasi instalasi resmi menjelaskan empat varian JS/TS dan CSS/TW. [Instalasi React Bits](https://reactbits.dev/get-started/installation)

`components.json` memetakan registry, jalur komponen, dan CSS. CLI shadcn mendukung pemasangan source berdasarkan konfigurasi ini. Pantara tetap membutuhkan penyesuaian token saat mengambil source baru. [Konfigurasi shadcn](https://ui.shadcn.com/docs/components-json)

## Verifikasi akses 29 November 2026

- CLI shadcn berhasil membaca Next.js 16.4.6, TypeScript, Tailwind v4, alias dan CSS dari konfigurasi frontend.
- CLI `view @react-bits/CountUp-TS-TW` berhasil mengambil metadata dan source registry tanpa memasang komponen.
- Konektor React Bits mengenali `@shadcn` serta `@react-bits`. Pencarian CountUp berhasil mengembalikan varian komponen.
- Konektor 21st.dev berhasil mencari Kanban dan mengembalikan contoh Kanban Board dari arihantcodes_1f7b8c4d serta Kanban dari TomIsLoading.
- HTTP langsung melalui Python mendapat 403 pada registry React Bits dan Aceternity di lingkungan ini. CLI shadcn berhasil mengakses item React Bits melalui konfigurasi lokal.
- Halaman Magic UI, coss ui, ReUI, Tailark, Cult UI, shadcn dan Kibo dapat diakses saat pengecekan. Lisensi source React Bits terkonfirmasi MIT + Commons Clause melalui LICENSE.md resmi.
- Alias `utils` menunjukkan lokasi helper yang lazim dipakai source shadcn. File helper belum tersedia di Pantara. Saat item membutuhkan `cn`, sesuaikan dengan helper proyek atau tambahkan dependency/helper yang benar-benar diperlukan oleh item tersebut.
- Katalog dan konfigurasi diperiksa tanpa memasang komponen aplikasi. Build dan tes UI tidak diperlukan untuk perubahan dokumentasi serta metadata registry ini.
