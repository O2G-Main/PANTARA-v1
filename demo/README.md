# Demo otomatis

Chrome mengisi form, mengklik, dan berpindah halaman sendiri. Pembicara tinggal bicara. Naskah tiap bagian muncul di terminal.

## Menjalankan

Butuh Node.js dan Google Chrome. Jalankan dari folder `demo`:

```powershell
npm install
npm run latihan
```

| Perintah | Data berubah? |
|---|---|
| `npm run latihan` | Tidak, boleh diulang |
| `npm run tampil` | Ya, tugas benar-benar ditetapkan. Sekali pakai per tugas |

Pertama kali, masuk sebagai manajer di jendela Chrome yang terbuka. Tunggu tulisan **SIAP**, klik bagian kosong halaman, lalu tekan **panah kanan**.

- Panah kanan: lanjut sekarang
- P: jeda dan lanjut lagi

Tempo bicara diatur lewat `KATA_PER_DETIK` dan `JEDA_DETIK` di `demo.mjs`.

## Menyiapkan tugas demo

Demo memakai dua tugas "Login Google untuk staf klinik" milik divisi Teknis:

| Variabel | Bawaan | Kondisi tugas |
|---|---|---|
| `DEMO_TUGAS_ANALISIS` | TGS-0176 | Kebutuhan belum dikonfirmasi |
| `DEMO_TUGAS_KANDIDAT` | TGS-0175 | Kebutuhan sudah dikonfirmasi, belum ditetapkan |

Tenggat keduanya 30 Desember 2026. Buat dua tugas baru kalau demo berlangsung sesudah 24 Desember, atau kalau `npm run tampil` sudah pernah dijalankan. Lalu pakai ID barunya:

```powershell
$env:DEMO_TUGAS_ANALISIS = "TGS-XXXX"
$env:DEMO_TUGAS_KANDIDAT = "TGS-YYYY"
npm run latihan
```

Naskah menyebut angka jam kerja Ayu dan Bima. Cocokkan lagi dengan layar setiap kali tugasnya diganti.

Untuk mencoba di server lokal, isi `DEMO_URL`, misalnya `http://localhost:3000`.
