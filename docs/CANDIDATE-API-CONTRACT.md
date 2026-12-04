# Kontrak integrasi rekomendasi kandidat

Revisi 3 Desember 2026. FE mengimplementasikan konsumen dan validasi kontrak ini. Endpoint narasi dan layanan AI **belum diimplementasikan di backend** oleh perubahan ini. Backend yang tersedia perlu menyelaraskan kontraknya sebelum mode API dipakai dengan data nyata.

## Pembagian tanggung jawab

- BE mengambil kebutuhan tugas yang telah dikonfirmasi, profil/keahlian, kapasitas, cuti dan riwayat yang diizinkan. Mesin deterministik menghitung syarat wajib, skor, faktor, peringkat, alasan serta peringatan.
- AI hanya menyusun ringkasan bahasa dari fakta perhitungan. AI tidak membuat skor, mengurutkan kandidat, mengubah bobot, menyembunyikan peringatan atau menetapkan penerima. Ringkasan harus menyebut/memberi rujukan bukti yang mendasarinya.
- FE menampilkan hasil BE, memformat rasio menjadi persen, menangani loading/error, serta mengikat penjelasan ke snapshot dan kandidat. Seluruh teks dinamis dirender sebagai teks biasa, tanpa HTML/Markdown aktif.
- Manager tetap memutuskan setelah simulasi. Otorisasi organisasi, peran, cakupan anggota dan validasi ulang kapasitas saat simulasi/penetapan wajib dilakukan BE.

## Hasil perhitungan

`GET /api/v1/tasks/{taskId}/candidates?preset={seimbang|tenggat|ratakan|sebar}`

Struktur dasar sama dengan `CandidatesPayload` di `frontend/src/lib/recommendation-contract.ts`:

| Field | Ketentuan |
|---|---|
| `task` | Snapshot tugas milik URL, DNA terkonfirmasi, estimasi positif. Estimasi/judul/tenggat pada halaman diambil dari snapshot ini, bukan data bootstrap yang mungkin lama. |
| `candidates` | Kandidat terurut menurut hasil mesin, ID unik. `member`, `score`, `factors`, alokasi/kapasitas/utilisasi, `free`, `tiedWithPrev`, `reasons`, `cautions` mengikuti tipe domain. |
| `filtered` | Anggota yang tidak lolos beserta `failures`; ID unik dan tidak beririsan dengan kandidat. |
| `weights` | `k`, `c`, `a`, `r`, `f`, masing-masing rasio 0–1. FE memakai bobot aktual BE, termasuk penyesuaian kompleksitas. |
| `overrun` | `{ratio, n, estimated}`; rasio minimal 1, jumlah sampel integer nonnegatif. |
| `schemaVersion` | `1` untuk integrasi penjelasan. Versi lain ditolak. Respons dasar lama tanpa metadata tetap dapat menampilkan alasan deterministik. |
| `recommendationId` | ID snapshot opaque, maksimum 160 karakter. Wajib jika ada `explanations`. |
| `preset` | Jika dikirim, harus sama dengan prioritas yang diminta. |
| `generatedAt` | Opsional, timestamp ISO valid. |
| `explanations` | Status narasi sebagaimana bagian berikut. Opsional jika backend belum mendukung narasi. |

Semua angka harus finite. Skor dan nilai faktor **tetap 0–1 dalam JSON**, bukan 0–100. Contoh skor `0.68` ditampilkan FE sebagai `68%`. ID tugas/preset yang tidak cocok, skor di luar rentang, kandidat duplikat, atau struktur inti rusak membuat FE menampilkan error dan tombol Coba lagi; tidak ada penggantian dengan pemeringkatan lokal dalam mode API.

## Penjelasan menyusul

Metadata contoh yang ditambahkan ke respons dasar:

```json
{
  "schemaVersion": 1,
  "recommendationId": "rec-20261203-001",
  "preset": "seimbang",
  "generatedAt": "2026-12-03T08:00:00+07:00",
  "explanations": { "status": "pending", "items": [], "retryAfterMs": 1500 }
}
```

Ketika status `pending`, kandidat/alasan/peringatan sudah tampil dan simulasi tetap dapat dibuka. FE meminta endpoint penjelasan secara terpisah:

`GET /api/v1/tasks/{taskId}/candidates/explanations?recommendationId={opaqueId}`

```json
{
  "taskId": "TGS-0143",
  "recommendationId": "rec-20261203-001",
  "explanations": {
    "status": "ready",
    "items": [{
      "memberId": "bima",
      "source": "ai",
      "summary": "Bima memiliki jam kosong yang cukup untuk tugas ini. Perhatikan tenggat lain yang berdekatan sebelum menetapkan.",
      "reasonIndexes": [0],
      "cautionIndexes": [0]
    }]
  }
}
```

Contoh indeks di atas hanya valid jika kandidat Bima memang memiliki `reasons[0]` dan `cautions[0]` yang mendukung kalimatnya. BE harus memakai fakta aktual snapshot, bukan menyalin teks contoh.

- `status`: `pending`, `ready`, atau `unavailable`. `items` wajib berupa array; boleh berisi hasil parsial untuk sebagian kandidat. Ringkasan valid yang sudah diterima tetap ditampilkan jika penjelasan lain gagal.
- Setiap item harus merujuk ID kandidat pada snapshot tersebut, `source: "ai"`, ringkasan nonkosong maksimal 600 karakter, serta minimal satu indeks bukti. Indeks dimulai dari **0**, unik dan harus berada di dalam array alasan/peringatan kandidat yang sama.
- FE menyediakan “Bukti yang digunakan” yang mengambil teks dari fakta perhitungan, bukan dari kalimat yang dikarang AI. Seluruh daftar peringatan asli tetap tampil.
- FE memverifikasi kecocokan task/snapshot/candidate dan batas indeks. **Verifikasi semantik** bahwa narasi benar-benar didukung bukti wajib di BE; indeks yang valid saja tidak membuktikan kebenaran kalimat.
- BE harus menerbitkan `recommendationId` baru ketika kebutuhan, kapasitas, prioritas, atau bukti yang mendasari hasil berubah. Jangan memakai ulang ID untuk isi berbeda. Hasil penjelasan harus tersimpan untuk snapshot yang sama; jangan menghitung ulang ranking di endpoint narasi.
- FE polling maksimal enam kali per upaya, jeda minimal 1 detik, default 1,5 detik; `retryAfterMs` maksimum 10000. Permintaan dan timer dibatalkan ketika tugas/prioritas/data ruang kerja berubah atau halaman ditinggalkan. Respons lama diabaikan.
- AI timeout, respons narasi rusak, salah snapshot, HTTP error atau polling belum selesai menghasilkan status unavailable; hasil perhitungan tetap tampil. Tombol Coba muat ringkasan mengulang pemuatan narasi. Respons AI rusak pada payload awal juga tidak menggagalkan perhitungan yang valid.
- Tanpa metadata narasi, FE tidak memanggil endpoint penjelasan dan tetap memakai alasan deterministik. Mode mock tetap memakai mesin lokal tanpa berpura-pura menghasilkan teks AI.

## Keamanan dan kondisi konflik

Endpoint memakai autentikasi sesi yang sama dengan API lainnya. Batasi akses per organisasi dan kewenangan; jangan mengirim data pribadi yang tidak diperlukan ke FE atau model. Gunakan snapshot server yang sah dan hindari data tugas lain yang tidak boleh dilihat pemanggil. Jangan kirim API key/prompt internal ke browser. Backend harus memvalidasi output AI dan memisahkan instruksi dari teks tugas yang tidak tepercaya.

HTTP 401/403 mengikuti penanganan sesi dan izin. Snapshot hilang/tidak lagi sah dapat menghasilkan 404/409; FE mempertahankan alasan terhitung dan pengguna dapat memuat ulang rekomendasi melalui halaman. Penetapan di tahap berikutnya wajib memeriksa kembali kapasitas dan otorisasi; pengikatan narasi bukan pengganti pemeriksaan itu.

## Rincian penugasan massal (4 Desember 2026)

`GET /api/v1/batch/preview?preset={preset}` tetap mengembalikan `{ pairs: BatchPair[] }`. Setiap pasangan boleh menambahkan metadata `review` berikut. Field ini opsional agar backend lama yang hanya mengirim `reason` tetap berjalan.

```json
{
  "memberId": null,
  "score": 0,
  "reason": "Belum ada anggota yang memenuhi syarat.",
  "review": {
    "summary": "Kebutuhan keahlian belum terpenuhi.",
    "candidates": [
      {
        "memberId": "id-anggota-dari-direktori",
        "reasons": ["Memenuhi kebutuhan administrasi dokumen"],
        "blockers": ["Ketersediaan pada tanggal pelaksanaan belum diisi"]
      }
    ]
  }
}
```

- `task` dan field pasangan lainnya tetap mengikuti kontrak awal. `review.summary` adalah string nonkosong. `candidates` adalah array; `memberId` wajib nonkosong dan unik, `reasons` serta `blockers` adalah array string nonkosong (array kosong diperbolehkan).
- FE memvalidasi metadata melalui `normalizeBatchReview`. Metadata rusak diabaikan; alasan lama tetap ditampilkan, tanpa membuat profil pengganti atau menghitung ulang rekomendasi API.
- FE menyelesaikan `memberId` melalui direktori profil yang sudah diizinkan. Profil yang tidak tersedia tidak menampilkan alasan/kendala personalnya. BE wajib membatasi payload sesuai organisasi dan hak akses; pengecekan FE bukan pengganti otorisasi BE.
- BE menentukan daftar/urutan profil dan fakta kendala. AI boleh merapikan `summary`, `reasons`, dan `blockers` berdasarkan fakta tersebut; AI tidak mengubah kelayakan, skor atau pasangan penugasan. Semua narasi dirender sebagai teks biasa.
- Profil yang ditampilkan untuk pasangan `memberId: null` masih belum memenuhi syarat; membuka rincian tidak membuatnya dapat dicentang atau ditetapkan. Commit tetap memakai pilihan pasangan yang lolos.
- Mock frontend mengisi hingga tiga profil dengan jumlah kegagalan syarat paling sedikit, kompetensi yang memenuhi tingkat kebutuhan, dan kendala aktual dari engine. Ini penjelasan deterministik, bukan respons AI sungguhan.
- Endpoint/AI backend belum diimplementasikan oleh perubahan FE ini. Integrasi nyata memerlukan respons backend yang sesuai kontrak di atas; tidak ada kredensial atau panggilan LLM langsung dari browser.
