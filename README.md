# Cookies Ku — Sistem Pre-Order Makanan

Website frontend untuk simulasi pemesanan cookies secara pre-order.

## Teknologi
- HTML5
- CSS3
- Bootstrap 5.3
- JavaScript
- LocalStorage untuk penyimpanan simulasi di browser

## Fitur
1. Menampilkan enam produk cookies.
2. Pencarian produk.
3. Keranjang dan pengaturan jumlah produk.
4. Formulir pre-order dengan validasi.
5. Simulasi tambah, edit, dan hapus data customer.
6. Pembuatan ID transaksi otomatis.
7. Pengelolaan status pesanan, pembayaran, dan pengantaran.
8. Ringkasan laporan dan unduh CSV.

## Pembagian Tugas
- Anggota 1: struktur HTML, tampilan awal, navigasi, carousel, kartu produk, dan CSS.
- Anggota 2: JavaScript, validasi formulir, keranjang, transaksi, CRUD customer, status pembayaran/pengantaran, dan laporan.

Lengkapi nama dan NIM kedua anggota sebelum pengumpulan:
- Anggota 1: [Nama] — [NIM]
- Anggota 2: [Nama] — [NIM]

## Cara Menjalankan
1. Ekstrak folder project.
2. Buka folder `po_makanan` melalui Visual Studio Code.
3. Jalankan `index.html` menggunakan ekstensi Live Server, atau buka langsung di browser.
4. Koneksi internet diperlukan untuk memuat Bootstrap dari CDN.

## Catatan
Project ini merupakan simulasi frontend dan belum terhubung ke database MySQL atau backend. Data customer, transaksi, dan keranjang disimpan pada LocalStorage browser. Harga produk di `js/app.js` adalah harga contoh; sesuaikan dengan keputusan kelompok. Data LocalStorage hanya tersedia pada browser/perangkat yang sama. Tombol pembayaran dan status pengantaran hanya mengubah status simulasi, bukan memproses pembayaran atau pengiriman sungguhan.

## Dapur Kita - Tampilan Dashboard Customer

File:
- dashboard.html : struktur halaman HTML dan pemanggilan Bootstrap 5.
- style.css      : pengaturan desain khusus dashboard.

## Cara menjalankan:
1. Simpan dashboard.html dan style.css dalam folder yang sama.
2. Buka dashboard.html menggunakan browser.
3. Pastikan internet aktif agar Bootstrap 5 dari CDN dapat dimuat.

## Catatan:
- Tombol Tambah Customer dan kolom pencarian masih berupa tampilan.
- Data customer belum terhubung ke database atau JavaScript.
- Bagian ini dapat dilanjutkan dengan fitur tambah, cari, edit, dan hapus data.
