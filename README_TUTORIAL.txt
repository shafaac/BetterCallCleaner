# BETTER CALL CLEANER - Backend PHP + MySQL

## Isi paket
- `index.html`, `style.css`, `script.js`: frontend yang disambungkan ke API PHP.
- `config/database.php`: koneksi MySQL melalui PDO.
- `api/login.php`: autentikasi admin dari tabel `users`.
- `api/orders.php`: validasi dan penyimpanan pesanan, layanan, dan foto.
- `invoice.php`: invoice HTML yang dapat dicetak / disimpan sebagai PDF.
- `database/better_call_cleaner.sql`: struktur database.
- `setup_admin.php`: membuat akun admin awal satu kali.
- `uploads/`: lokasi penyimpanan foto pesanan.

## Cara memasang di XAMPP
1. Ekstrak folder `bcc_backend` ke `C:\xampp\htdocs\`.
2. Buka XAMPP Control Panel, lalu Start **Apache** dan **MySQL**.
3. Buka `http://localhost/phpmyadmin`.
4. Pilih tab **Import**, pilih file `database/better_call_cleaner.sql`, lalu klik **Import/Go**.
5. Buka `config/database.php`. Default XAMPP biasanya:
   - host: `localhost`
   - database: `better_call_cleaner`
   - username: `root`
   - password: kosong
   Sesuaikan jika MySQL lu memakai password lain.
6. Buka `http://localhost/bcc_backend/setup_admin.php` satu kali untuk membuat akun admin.
7. Setelah akun dibuat, **hapus `setup_admin.php`** dari folder project.
8. Buka `http://localhost/bcc_backend/` (bukan membuka `index.html` dengan double-click).

## Login awal
- Username: `admin`
- Password: `admin12345`

Ganti password awal sebelum website dipakai sungguhan. Akun ini hanya contoh untuk pengujian proyek.

## Cara menguji
1. Login menggunakan akun admin.
2. Buka halaman pemesanan.
3. Isi seluruh data, pilih minimal satu layanan, lalu kirim.
4. Pastikan muncul pesan pesanan tersimpan dan nomor pesanan.
5. Halaman konfirmasi memiliki tombol WhatsApp dan link invoice.
6. Buka invoice, lalu gunakan tombol **Cetak / Simpan sebagai PDF**.
7. Periksa database `orders`, `order_services`, `order_photos` di phpMyAdmin.

## Mengubah nomor WhatsApp admin
Edit konstanta `ADMIN_WA` di `script.js`. Gunakan format internasional tanpa tanda `+`.
Contoh Indonesia: `62812xxxxxxxx`.

## Catatan penting
- WhatsApp `wa.me` hanya membuka chat dengan teks yang sudah diisi. Admin/pelanggan tetap menekan tombol kirim sendiri.
- Metode Debit/QRIS pada frontend baru dicatat sebagai pilihan metode. Belum ada payment gateway atau verifikasi pembayaran otomatis.
- Invoice di paket ini adalah bukti pemesanan yang bisa dicetak menjadi PDF. Belum menghitung harga akhir karena kolom jumlah/ukuran pada frontend masih berupa teks bebas.
- Login memakai session PHP. Pemesanan harus dilakukan setelah login.
- Upload foto dibatasi maksimal 5 file, 5 MB per file, dengan format JPG/PNG/WEBP.
- Untuk hosting sungguhan, aktifkan HTTPS, ganti password, batasi akses admin, dan atur backup database.

## Penjelasan alur kode singkat
1. `script.js` mengambil nilai form lalu mengirimnya memakai `fetch()`.
2. `api/login.php` mencari username di MySQL dan mengecek password dengan `password_verify()`.
3. `api/orders.php` memeriksa session login, memvalidasi input, menyimpan pesanan dan detail layanan ke beberapa tabel, lalu menyimpan file foto.
4. PHP mengembalikan JSON berisi nomor pesanan dan URL invoice.
5. JavaScript membuat pesan WhatsApp berdasarkan respons server dan memasang URL invoice pada halaman konfirmasi.
