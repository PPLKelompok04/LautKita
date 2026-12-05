# Test Case LAUTKITA - PBI-06 & PBI-11

Aplikasi: LAUTKITA (admin). Semua case butuh admin sudah login. Jalankan berurutan karena data berubah.


## PBI-06 Postingan & Timeline


### TC-PBI06-001 - Menampilkan ringkasan dan daftar postingan komunitas (Positive)
- Skenario: Melihat daftar postingan
- Pre-condition: Admin sudah login dan ada data postingan di database
- Test data: Contoh data: Total 12, Tampil 9, Disembunyikan 3, 7 hari terakhir 4
- Expected: Halaman tampil tanpa error. Kartu ringkasan sesuai data (Tampil + Disembunyikan = Total postingan). Tabel menampilkan kolom Penulis, Isi, Topik, Waktu, Status, Aksi, urut dari yang terbaru.
- Langkah:
  1. Buka menu Komunitas > Moderasi postingan
  2. Amati 4 kartu ringkasan di bagian atas
  3. Amati tabel Daftar postingan

### TC-PBI06-002 - Mencari dan memfilter postingan (Positive)
- Skenario: Melihat daftar postingan
- Pre-condition: Admin sudah login dan berada di halaman Moderasi postingan (/admin/postingan)
- Test data: Kata kunci: Sari Mangrove | Filter tampilan: Disembunyikan
- Expected: Pencarian hanya menampilkan postingan milik Sari Mangrove. Filter hanya menampilkan postingan berstatus Disembunyikan. Setelah filter dikembalikan, semua postingan tampil lagi.
- Langkah:
  1. Ketik nama penulis di kolom pencarian lalu klik "Cari"
  2. Hapus kata kunci, pilih filter tampilan "Disembunyikan" lalu klik "Cari"
  3. Kembalikan filter ke "Semua tampilan" lalu klik "Cari"

### TC-PBI06-003 - Mengirim peringatan dengan pilihan cepat dan menyembunyikan postingan sekaligus (Positive)
- Skenario: Kirim peringatan ke penulis
- Pre-condition: Admin sudah login dan berada di halaman Moderasi postingan (/admin/postingan), ada postingan berstatus Tampil dan Belum ditindaklanjuti
- Test data: Penulis: Bayu Karang | Pilihan cepat: Postingan Anda berisi informasi yang belum terverifikasi (hoaks).
- Expected: Modal tertutup dan peringatan terkirim. Status berubah menjadi "Sudah ditindaklanjuti (1)". Badge postingan menjadi Disembunyikan, tombol aksi berubah menjadi "Tampilkan", kartu Tampil berkurang 1 dan Disembunyikan bertambah 1.
- Langkah:
  1. Klik "Kirim peringatan" pada postingan Bayu Karang
  2. Klik salah satu pilihan cepat
  3. Pastikan checkbox "Sembunyikan postingan ini sekaligus" tercentang
  4. Klik tombol "Kirim peringatan"

### TC-PBI06-004 - Mengirim peringatan dengan pesan manual tanpa menyembunyikan postingan (Positive)
- Skenario: Kirim peringatan ke penulis
- Pre-condition: Admin sudah login dan berada di halaman Moderasi postingan (/admin/postingan), ada postingan berstatus Tampil dan Belum ditindaklanjuti
- Test data: Penulis: Rina Pesisir | Pesan: Mohon gunakan bahasa yang sopan dalam postingan komunitas.
- Expected: Peringatan terkirim. Status berubah menjadi "Sudah ditindaklanjuti (1)". Postingan tetap berstatus Tampil dan jumlah kartu ringkasan tidak berubah.
- Langkah:
  1. Klik "Kirim peringatan" pada postingan Rina Pesisir
  2. Ketik pesan di kolom "Pesan baru"
  3. Hilangkan centang "Sembunyikan postingan ini sekaligus"
  4. Klik tombol "Kirim peringatan"

### TC-PBI06-005 - Mengirim peringatan dengan pesan kosong (Negative)
- Skenario: Kirim peringatan ke penulis
- Pre-condition: Admin sudah login dan berada di halaman Moderasi postingan (/admin/postingan), ada postingan berstatus Belum ditindaklanjuti
- Test data: Pilihan cepat: (tidak dipilih) | Pesan baru: (kosong)
- Expected: Peringatan tidak terkirim. Muncul pesan validasi bahwa pesan wajib diisi dan status postingan tidak berubah.
- Langkah:
  1. Klik "Kirim peringatan" pada postingan Sari Mangrove (Tips bibit Avicennia)
  2. Jangan pilih pilihan cepat dan biarkan kolom "Pesan baru" kosong (0/500)
  3. Klik tombol "Kirim peringatan"

### TC-PBI06-006 - Menyembunyikan lalu menampilkan kembali postingan (Positive)
- Skenario: Mengubah status tampilan postingan
- Pre-condition: Admin sudah login dan berada di halaman Moderasi postingan (/admin/postingan), ada postingan berstatus Tampil
- Test data: Postingan: milik Rina Pesisir (status awal Tampil)
- Expected: Setelah disembunyikan: badge menjadi Disembunyikan, tombol berubah menjadi "Tampilkan", kartu Disembunyikan +1 dan Tampil -1. Setelah ditampilkan: badge kembali Tampil dan jumlah kartu kembali seperti semula.
- Langkah:
  1. Klik "Sembunyikan" pada postingan Rina Pesisir
  2. Amati badge status, tombol aksi, dan kartu ringkasan
  3. Klik "Tampilkan" pada postingan yang sama

### TC-PBI06-007 - Mengedit peringatan sebelumnya (Positive)
- Skenario: Mengubah peringatan
- Pre-condition: Admin sudah login dan berada di halaman Moderasi postingan (/admin/postingan), postingan Sari Mangrove sudah pernah diberi peringatan
- Test data: Pesan baru: Postingan Anda disembunyikan karena terindikasi penipuan dan melanggar ketentuan komunitas.
- Expected: Isi peringatan berubah sesuai pesan baru pada daftar "Peringatan sebelumnya". Jumlah peringatan tetap dan status tidak berubah.
- Langkah:
  1. Klik "Kirim peringatan" pada postingan Sari Mangrove
  2. Pada bagian "Peringatan sebelumnya", klik "Edit" pada salah satu peringatan
  3. Ubah isi pesan lalu simpan

### TC-PBI06-008 - Menghapus postingan dari moderasi (Positive)
- Skenario: Menghapus postingan
- Pre-condition: Admin sudah login dan berada di halaman Moderasi postingan (/admin/postingan), ada postingan yang melanggar
- Test data: Postingan: Yoon Jeonghan, INVESTASI BUDIDAYA LOBSTER
- Expected: Postingan hilang dari daftar, kartu Total postingan berkurang 1 (12 menjadi 11), dan postingan tetap tidak muncul setelah refresh.
- Langkah:
  1. Klik "Hapus" pada postingan Yoon Jeonghan (Investasi budidaya lobster)
  2. Konfirmasi penghapusan pada dialog (jika ada)
  3. Amati daftar postingan dan kartu ringkasan, lalu refresh halaman

## PBI-11 Verifikasi Laporan


### TC-PBI11-001 - Menampilkan ringkasan dan antrean laporan yang menunggu verifikasi (Positive)
- Skenario: Melihat antrean laporan
- Pre-condition: Admin sudah login dan berada di halaman Verifikasi laporan (/admin/verifikasi-laporan), ada laporan berstatus Menunggu verifikasi
- Test data: Contoh data: Menunggu verifikasi 1, Dinyatakan valid 4, Ditolak 1 | Laporan antrean: LP-002, Rina Pesisir
- Expected: Halaman tampil tanpa error. Tab "Menunggu" aktif secara default. Kartu ringkasan sesuai data. Tabel menampilkan kolom Kode, Laporan (judul dan kategori), Pelapor, Masuk, Aksi ("Verifikasi") hanya untuk laporan yang belum diverifikasi.
- Langkah:
  1. Buka menu Laporan pencemaran > Verifikasi laporan
  2. Amati 3 kartu ringkasan di bagian atas
  3. Amati tab aktif dan tabel Antrean verifikasi

### TC-PBI11-002 - Menampilkan riwayat laporan yang sudah diverifikasi (Positive)
- Skenario: Melihat riwayat verifikasi
- Pre-condition: Admin sudah login dan berada di halaman Verifikasi laporan (/admin/verifikasi-laporan), sudah ada laporan yang pernah diverifikasi
- Test data: Contoh data riwayat: LP-006 (Ditolak), LP-005 (Valid), LP-004 (Valid)
- Expected: Tab Riwayat aktif dan alamat halaman memuat parameter riwayat. Tabel menampilkan kolom Laporan, Keputusan (badge Valid/Ditolak), Catatan, Verifikator, Waktu, urut dari yang terbaru. Klik tab Menunggu kembali menampilkan antrean.
- Langkah:
  1. Klik tab "Riwayat"
  2. Amati tabel Riwayat verifikasi
  3. Klik tab "Menunggu" untuk kembali ke antrean

### TC-PBI11-003 - Membuka detail laporan dari antrean verifikasi (Positive)
- Skenario: Melihat detail laporan
- Pre-condition: Admin sudah login dan berada di halaman Verifikasi laporan (/admin/verifikasi-laporan), ada laporan berstatus Menunggu verifikasi
- Test data: Laporan: LP-002, Tumpukan sampah plastik di muara Cikidang
- Expected: Halaman detail terbuka. Tampil kode, kategori, waktu masuk, judul, nama pelapor, deskripsi, lokasi, dan badge "Menunggu verifikasi". Form menampilkan pilihan Keputusan (Valid / Tolak laporan), kolom Catatan verifikator, tombol Batal dan Simpan verifikasi.
- Langkah:
  1. Pada antrean, klik "Verifikasi" di laporan LP-002
  2. Amati bagian informasi laporan
  3. Amati bagian form Verifikasi

### TC-PBI11-004 - Menyimpan verifikasi tanpa memilih keputusan (Negative)
- Skenario: Memverifikasi laporan
- Pre-condition: Admin sudah login dan berada di halaman Verifikasi laporan (/admin/verifikasi-laporan), ada laporan berstatus Menunggu verifikasi
- Test data: Keputusan: (tidak dipilih) | Catatan: Foto dan titik lokasi sesuai.
- Expected: Verifikasi tidak tersimpan. Muncul pesan validasi bahwa Keputusan wajib dipilih. Laporan tetap berstatus Menunggu verifikasi.
- Langkah:
  1. Buka detail laporan LP-002 lewat tombol "Verifikasi"
  2. Isi kolom Catatan verifikator, jangan pilih Keputusan
  3. Klik tombol "Simpan verifikasi"

### TC-PBI11-005 - Menyimpan verifikasi tanpa catatan verifikator (Negative)
- Skenario: Memverifikasi laporan
- Pre-condition: Admin sudah login dan berada di halaman Verifikasi laporan (/admin/verifikasi-laporan), ada laporan berstatus Menunggu verifikasi
- Test data: Keputusan: Valid, lanjut ditindaklanjuti | Catatan: (kosong)
- Expected: Verifikasi tidak tersimpan. Muncul pesan validasi bahwa Catatan verifikator wajib diisi. Laporan tetap berstatus Menunggu verifikasi.
- Langkah:
  1. Buka detail laporan LP-002 lewat tombol "Verifikasi"
  2. Pilih salah satu keputusan, biarkan Catatan verifikator kosong
  3. Klik tombol "Simpan verifikasi"

### TC-PBI11-006 - Menyatakan laporan valid dengan catatan (Positive)
- Skenario: Memverifikasi laporan
- Pre-condition: Admin sudah login dan berada di halaman Verifikasi laporan (/admin/verifikasi-laporan), ada laporan berstatus Menunggu verifikasi
- Test data: Laporan: LP-002 | Keputusan: Valid, lanjut ditindaklanjuti | Catatan: Foto dan titik lokasi sesuai, sudah dicek ke lapangan.
- Expected: Muncul notifikasi berhasil. LP-002 hilang dari antrean Menunggu. Kartu Menunggu verifikasi berkurang 1 dan Dinyatakan valid bertambah 1. Di tab Riwayat, LP-002 tampil dengan badge Valid, catatan yang diisi, verifikator Admin LautKita, dan waktu yang benar.
- Langkah:
  1. Buka detail laporan LP-002 lewat tombol "Verifikasi"
  2. Pilih "Valid, lanjut ditindaklanjuti"
  3. Isi Catatan verifikator
  4. Klik tombol "Simpan verifikasi"

### TC-PBI11-007 - Menolak laporan dengan catatan (Positive)
- Skenario: Memverifikasi laporan
- Pre-condition: Admin sudah login dan berada di halaman Verifikasi laporan (/admin/verifikasi-laporan), ada laporan berstatus Menunggu verifikasi (laporan lain selain yang sudah diverifikasi)
- Test data: Keputusan: Tolak laporan | Catatan: Saat dicek lokasi sudah bersih, foto tidak dilampirkan.
- Expected: Muncul notifikasi berhasil. Laporan hilang dari antrean Menunggu. Kartu Menunggu verifikasi berkurang 1 dan Ditolak bertambah 1. Di tab Riwayat, laporan tampil dengan badge Ditolak dan catatan yang diisi.
- Langkah:
  1. Buka detail laporan berstatus Menunggu lewat tombol "Verifikasi"
  2. Pilih "Tolak laporan"
  3. Isi Catatan verifikator
  4. Klik tombol "Simpan verifikasi"

### TC-PBI11-008 - Catatan verifikasi terkirim ke pelapor lewat notifikasi (Positive)
- Skenario: Notifikasi ke pelapor
- Pre-condition: Laporan LP-002 sudah diverifikasi (TC-PBI11-006) dan ada akun pelapor (Rina Pesisir)
- Test data: Akun: Rina Pesisir | Laporan: LP-002
- Expected: Notifikasi terkait LP-002 tampil di akun pelapor dan memuat keputusan (Valid) serta catatan verifikator yang diisi admin.
- Langkah:
  1. Login sebagai pelapor (Rina Pesisir) di sisi pengguna
  2. Buka halaman/menu Notifikasi
  3. Cari notifikasi terkait laporan LP-002