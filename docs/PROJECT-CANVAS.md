# Kanvas pekerjaan

## Hasil yang diminta
Tab Kanvas per pekerjaan: kertas putih dengan pan/zoom dua dimensi, pena, hapus objek, teks, 16 pilihan bentuk/garis/panah, gambar unggahan/drag-drop/paste, kartu tugas asli. Pilih/geser, ubah ukuran, putar, warna/ketebalan, multi-select, undo/redo, fit isi, shortcut dan alternatif keyboard. Penyimpanan otomatis per pekerjaan, tanpa mengubah tugas ketika objek digeser.

## Alur dan UI
Editor memakai toolbar Dock berlabel yang mengambang di bawah tengah area putih, dengan target tetap dan animasi spring ikon dari React Bits. Galeri Bentuk memuat 11 bentuk dasar/catatan serta garis, panah, panah dua arah, siku dan melengkung. Panel Tugas/Objek bersifat tambahan. Tugas ditarik atau ditambahkan lewat tombol; klik rincian menampilkan status/PIC/tenggat dari store hidup.

Teks: pilih Teks → klik area putih → langsung ketik; klik dua kali atau Enter untuk mengedit kembali. Font Onest, Georgia, JetBrains Mono dan tulisan tangan memakai font yang tersedia, ukuran 8–160, tebal/miring dan perataan. Teks biasa tidak dirender sebagai HTML. Tinggi teks bertambah saat isi/font memerlukan ruang tambahan.

Pena tidak menjalankan pengenalan shape otomatis. Goresan baru yang dimulai dekat gambar pena terakhir (36 px layar, warna/ketebalan sama) disimpan sebagai path tambahan pada satu objek, sehingga garis dan kepala panah buatan tangan dapat dipindahkan bersama. Gambar yang jauh atau diselingi pemilihan objek menjadi objek terpisah; undo mengembalikan per goresan. Perangkat sentuh dapat memakai mode Geser/pinch dan tombol zoom; reduced-motion dihormati. Mode mock menyatakan penyimpanan di perangkat, bukan server.

Tabel tersedia melalui tombol Tabel di toolbar bawah. Awal 3 × 3; sel langsung bisa diketik, baris pertama merupakan header kolom semantik. Pegangan di atas tabel untuk memindahkan objek, sudut untuk resize; saat dipilih tersedia tambah/hapus baris/kolom terakhir. Maksimal 20 baris × 8 kolom, 500 karakter teks biasa per sel. Sel tidak ditafsirkan sebagai HTML/rumus. Undo dapat memulihkan isi kolom/baris yang dihapus. Tabel mempertahankan tata letak dunia kanvas ketika zoom, dengan area isi bergulir dan header sticky bila ukuran objek diperkecil. HR membaca sel tanpa kontrol edit; peserta mengikuti izin kanvas yang sama.

## Hak akses
Manager hanya dalam divisi yang ditetapkan HR dan pekerjaan yang dapat dibukanya. Karyawan/freelance yang terlibat sebagai penerima/pendamping (bukan tawaran yang belum diterima) dapat berkontribusi pada kanvas pekerjaan. HR membaca kanvas dalam workspace tanpa mengubahnya. Tautan bersama /kanvas/[id] menjalankan pemeriksaan yang sama; kontrol peran tidak memberi izin lintas divisi/workspace.

## Data dan integrasi
Dokumen schemaVersion 1, projectId, revision, updatedAt, updatedBy dan elements. Elemen membawa ID, geometri dunia, rotasi, warna/isi/ketebalan dan data khusus jenis. Kartu tugas hanya menyimpan taskId; koneksi hanya ID objek. Batas objek, koordinat, teks dan ukuran gambar divalidasi pada frontend/server. PNG/JPEG/WebP didekode dan diperkecil sebelum disimpan; SVG/HTML tidak diterima.
Field opsional paths dan fontFamily/fontSize/fontWeight/italic/textAlign tetap kompatibel dengan dokumen lama yang memakai points. Validator backend dan frontend memakai pilihan bentuk/font yang sama; satu gambar pena maksimal 200 path / 8.000 titik.
Jenis table menyimpan cells berupa matriks string persegi panjang dan wajib memiliki minimal satu baris/kolom. Field cells ditolak pada jenis lain; dokumen lama tanpa tabel tetap valid tanpa migrasi database tambahan. Kursor native berfallback diganti SVG 32 px gelap/tepi putih pada pemilihan, alat gambar, hapus dan teks; hotspot crosshair tepat pada pusat, tanpa overlay pengikut mouse atau event tambahan.
Mode mock memakai IndexedDB agar gambar tidak memenuhi sessionStorage workspace. Mode API memakai GET/PUT /projects/{id}/canvas dengan revision optimistis; konflik tidak menimpa perubahan orang lain. Kegagalan tampil jelas dan kanvas dapat diunduh sebagai cadangan JSON. Dokumen tidak masuk payload rekomendasi AI dan tidak mengubah skor/status/penugasan. Kolaborasi real time/kursor bersama belum termasuk tahap ini.

## Sumber komponen
- Infinite Canvas oleh Yash Bavadiya (xevrion), MIT: https://21st.dev/@xevrion/components/xevrion-infinite-canvas dan registry publik https://lab.xevrion.dev/r/infinite-canvas.json. Adaptasi zoom berjangkar, fit dan gestur pointer. Tidak memasang motion; animasi viewport diganti pembaruan pointer native.
- Dock, React Bits / David Haz, MIT + Commons Clause: https://github.com/DavidHDev/react-bits/tree/main/src/ts-default/Components/Dock. Adaptasi model item, cosine proximity, integrasi damped spring native RAF dan fokus untuk toolbar alat. Magnifikasi hanya ikon, tidak menggeser target alat. Lisensi disertakan; komponen tidak dijual sebagai library.
Sumber didapat dari endpoint publik resmi karena konektor tidak tersedia. Tidak memakai kode yang membutuhkan akun 21st.

## Kriteria selesai
Uji fungsi geometri/validasi/history/izin; server authorisasi, referensi tugas, revisi/konflik; browser gambar/bentuk/teks/task/gambar unggahan, move/resize/rotate, pan/zoom, simpan/reload, pemisahan pekerjaan, empat peran, keyboard, desktop/tablet/ponsel. Test, build, typecheck, lint, Knip, Django checks/migrasi dan diff check hijau. Dokumen sumber/lisensi dan TODO diperbarui.
