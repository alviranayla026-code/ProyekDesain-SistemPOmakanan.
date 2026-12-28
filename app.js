
/* =====================================================
   COOKIES KU - FITUR WEBSITE PRE-ORDER MAKANAN
===================================================== */

const KEY_CUSTOMERS = 'cookiesKu_customers_v1';
const KEY_ORDERS = 'cookiesKu_orders_v1';
const KEY_CART = 'cookiesKu_cart_v1';
const KEY_FAVORITES = 'cookiesKu_favorites_v1';

const produk = [
  { id: 'P001', nama: 'Original Cookies', harga: 25000, gambar: 'original.jpe' },
  { id: 'P002', nama: 'Red Velvet Cookies', harga: 28000, gambar: 'red.jpe' },
  { id: 'P003', nama: 'Biscoff Cookies', harga: 30000, gambar: 'biscof.jpe' },
  { id: 'P004', nama: 'Nutella Cookies', harga: 30000, gambar: 'nuttela.jpe' },
  { id: 'P005', nama: 'Birthday Cookies', harga: 32000, gambar: 'birthdy.jpe' },
  { id: 'P006', nama: 'Matcha Cookies', harga: 28000, gambar: 'machakis.jpe' }
];

let customers = baca(KEY_CUSTOMERS, []);
let orders = baca(KEY_ORDERS, []);
let cart = baca(KEY_CART, []);
let favorites = baca(KEY_FAVORITES, []);
let editCustomerId = null;

/* =====================================================
   FUNGSI DASAR
===================================================== */

function baca(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function simpan() {
  localStorage.setItem(KEY_CUSTOMERS, JSON.stringify(customers));
  localStorage.setItem(KEY_ORDERS, JSON.stringify(orders));
  localStorage.setItem(KEY_CART, JSON.stringify(cart));
  localStorage.setItem(KEY_FAVORITES, JSON.stringify(favorites));
}

function rupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value || 0);
}

function aman(teks) {
  return String(teks ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

function tanggalHariIni() {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, '0');
  const tanggal = String(sekarang.getDate()).padStart(2, '0');
  return `${tahun}-${bulan}-${tanggal}`;
}

function buatId(prefix, daftar, properti) {
  const nomor = daftar.reduce((max, item) => {
    const angka = Number(String(item[properti] || '').replace(/\D/g, ''));
    return Math.max(max, angka || 0);
  }, 0) + 1;

  return prefix + String(nomor).padStart(3, '0');
}

/* =====================================================
   PRODUK, PENCARIAN, DAN FAVORIT
===================================================== */

function siapkanKontrolProduk() {
  const area = document.getElementById('kontrolProduk');
  if (!area) return;

  area.innerHTML = `
    <div class="row g-2 align-items-center mb-4">
      <div class="col-md-8">
        <input id="cariProduk" class="form-control"
          type="search" placeholder="Cari nama cookies...">
      </div>

      <div class="col-md-4">
        <select id="filterProduk" class="form-select">
          <option value="semua">Semua produk</option>
          <option value="favorit">Produk favorit</option>
        </select>
      </div>
    </div>

    <p class="small text-muted">
      Harga di bawah merupakan harga contoh untuk simulasi
      dan dapat disesuaikan dengan daftar harga kelompok.
    </p>
  `;

  document.getElementById('cariProduk')
    .addEventListener('input', filterKartuProduk);

  document.getElementById('filterProduk')
    .addEventListener('change', filterKartuProduk);
}

function pasangTombolProduk() {
  const kartu = document.querySelectorAll('.daftar-produk .card');

  kartu.forEach((card, index) => {
    const item = produk[index];
    if (!item) return;

    const body = card.querySelector('.card-body');
    if (!body) return;

    if (body.querySelector('.harga-produk')) return;

    const harga = document.createElement('p');
    harga.className = 'fw-bold mb-2 harga-produk';
    harga.textContent = rupiah(item.harga) + ' / kemasan';

    // Tombol favorit
    const tombolFavorit = document.createElement('button');
    tombolFavorit.type = 'button';
    tombolFavorit.className =
      'btn btn-outline-danger btn-sm w-100 mb-2 tombol-favorit';

    perbaruiTampilanTombolFavorit(item.id, tombolFavorit);

    tombolFavorit.addEventListener('click', () => {
      toggleFavorit(item.id, tombolFavorit);
    });

    // Tombol tambah pesanan
    const tombolPesan = document.createElement('button');
    tombolPesan.type = 'button';
    tombolPesan.className = 'btn btn-primary btn-sm w-100';
    tombolPesan.textContent = 'Tambah ke Pesanan';

    tombolPesan.addEventListener('click', () => {
      tambahKeranjang(item.id);
    });

    body.append(harga, tombolFavorit, tombolPesan);

    card.dataset.namaProduk = item.nama.toLowerCase();
    card.dataset.idProduk = item.id;
  });

  filterKartuProduk();
}

function perbaruiTampilanTombolFavorit(id, tombol) {
  const isFavorit = favorites.includes(id);

  tombol.textContent = isFavorit
    ? '♥ Favorit'
    : '♡ Tandai Favorit';

  tombol.classList.toggle('btn-danger', isFavorit);
  tombol.classList.toggle('btn-outline-danger', !isFavorit);
}

function toggleFavorit(id, tombol) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
    tampilPesan('Produk dihapus dari favorit.');
  } else {
    favorites.push(id);
    tampilPesan('Produk berhasil ditambahkan ke favorit.');
  }

  simpan();
  perbaruiTampilanTombolFavorit(id, tombol);
  filterKartuProduk();
}

function filterKartuProduk() {
  const kataKunci = (
    document.getElementById('cariProduk')?.value || ''
  ).trim().toLowerCase();

  const pilihan =
    document.getElementById('filterProduk')?.value || 'semua';

  document.querySelectorAll('.daftar-produk .card').forEach(card => {
    const nama = card.dataset.namaProduk || '';
    const id = card.dataset.idProduk;

    const cocokNama = nama.includes(kataKunci);
    const cocokFavorit =
      pilihan === 'semua' || favorites.includes(id);

    card.style.display =
      cocokNama && cocokFavorit ? '' : 'none';
  });
}

/* =====================================================
   KERANJANG BELANJA
===================================================== */

function tambahKeranjang(id) {
  const item = produk.find(p => p.id === id);
  if (!item) return;

  const ada = cart.find(x => x.idProduk === id);

  if (ada) {
    ada.jumlah += 1;
  } else {
    cart.push({
      idProduk: item.id,
      nama: item.nama,
      harga: item.harga,
      jumlah: 1
    });
  }

  simpan();
  renderKeranjang();
  tampilPesan(`${item.nama} ditambahkan ke pesanan.`);
}

function renderKeranjang() {
  const area = document.getElementById('ringkasanKeranjang');
  if (!area) return;

  if (!cart.length) {
    area.innerHTML =
      '<strong>Ringkasan pesanan:</strong> Belum ada produk dipilih.';
    return;
  }

  area.innerHTML = `
    <strong>Ringkasan pesanan</strong>

    <div class="table-responsive mt-2">
      <table class="table table-sm align-middle mb-2">
        <thead>
          <tr>
            <th>Produk</th>
            <th>Harga</th>
            <th>Jumlah</th>
            <th>Subtotal</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          ${cart.map(x => `
            <tr>
              <td>${aman(x.nama)}</td>
              <td>${rupiah(x.harga)}</td>

              <td>
                <div class="d-flex align-items-center gap-1">
                  <button class="btn btn-outline-secondary btn-sm"
                    type="button" data-cart="kurang"
                    data-id="${aman(x.idProduk)}">−</button>

                  <span>${x.jumlah}</span>

                  <button class="btn btn-outline-secondary btn-sm"
                    type="button" data-cart="tambah"
                    data-id="${aman(x.idProduk)}">+</button>
                </div>
              </td>

              <td>${rupiah(x.harga * x.jumlah)}</td>

              <td>
                <button class="btn btn-sm btn-outline-danger"
                  type="button" data-cart="hapus"
                  data-id="${aman(x.idProduk)}">Hapus</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div class="text-end fw-bold">
      Total: ${rupiah(totalKeranjang())}
    </div>
  `;

  area.querySelectorAll('[data-cart]').forEach(btn => {
    btn.addEventListener('click', () => {
      ubahKeranjang(btn.dataset.id, btn.dataset.cart);
    });
  });
}

function totalKeranjang() {
  return cart.reduce(
    (sum, x) => sum + x.harga * x.jumlah, 0
  );
}

function ubahKeranjang(id, aksi) {
  const item = cart.find(x => x.idProduk === id);
  if (!item) return;

  if (aksi === 'tambah') item.jumlah++;
  if (aksi === 'kurang') item.jumlah--;

  if (aksi === 'hapus' || item.jumlah <= 0) {
    cart = cart.filter(x => x.idProduk !== id);
  }

  simpan();
  renderKeranjang();
}

/* =====================================================
   DATA CUSTOMER (CRUD)
===================================================== */

function renderCustomer() {
  const tbody = document.getElementById('tabelCustomerBody');
  if (!tbody) return;

  tbody.innerHTML = customers.length
    ? customers.map((c, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${aman(c.id)}</td>
        <td>${aman(c.nama)}</td>
        <td>${aman(c.alamat)}</td>
        <td>${aman(c.telepon)}</td>

        <td>
          <button class="btn btn-warning btn-sm me-1"
            data-customer-edit="${aman(c.id)}">Edit</button>

          <button class="btn btn-danger btn-sm"
            data-customer-delete="${aman(c.id)}">Hapus</button>
        </td>
      </tr>
    `).join('')
    : '<tr><td colspan="6" class="text-center text-muted">Belum ada data customer.</td></tr>';

  tbody.querySelectorAll('[data-customer-edit]').forEach(b => {
    b.addEventListener('click', () => {
      editCustomer(b.dataset.customerEdit);
    });
  });

  tbody.querySelectorAll('[data-customer-delete]').forEach(b => {
    b.addEventListener('click', () => {
      hapusCustomer(b.dataset.customerDelete);
    });
  });
}

function editCustomer(id) {
  const c = customers.find(x => x.id === id);
  if (!c) return;

  editCustomerId = id;

  document.getElementById('idCustomer').value = c.id;
  document.getElementById('namaCustomer').value = c.nama;
  document.getElementById('alamat').value = c.alamat;
  document.getElementById('teleponCustomer').value = c.telepon;

  document.getElementById('pesanan')
    .scrollIntoView({ behavior: 'smooth' });

  tampilPesan(
    'Mode edit customer aktif. Simpan formulir untuk memperbarui data.'
  );
}

function hapusCustomer(id) {
  if (!confirm('Hapus data customer ini?')) return;

  customers = customers.filter(c => c.id !== id);

  simpan();
  renderCustomer();
  renderLaporan();
}

/* =====================================================
   FORM PRE-ORDER DAN TRANSAKSI
===================================================== */

function prosesForm(event) {
  event.preventDefault();

  const idInput = document.getElementById('idCustomer');
  const nama = document.getElementById('namaCustomer').value.trim();
  const alamat = document.getElementById('alamat').value.trim();
  const telepon = document.getElementById('teleponCustomer').value.trim();
  const namaProduk = document.getElementById('detailOrder').value;
  const jumlah = Number(document.getElementById('jumlah').value);
  const tanggalPesan = document.getElementById('tanggalPesan').value;
  const tanggalDiterima = document.getElementById('tanggalDiterima').value;
  const metode = document.getElementById('metodePembayaran').value;
  const statusBayar = document.getElementById('statusPembayaran').value;
  const statusAntar = document.getElementById('pengantaran').value;

  if (!nama || !alamat || !telepon) {
    return tampilPesan(
      'Nama, alamat, dan nomor HP wajib diisi.', true
    );
  }

  if (!/^\+?[0-9\s-]{9,15}$/.test(telepon)) {
    return tampilPesan(
      'Periksa kembali nomor HP (9–15 angka).', true
    );
  }

  if (
    !namaProduk ||
    namaProduk === 'Pilih makanan' ||
    !jumlah || jumlah < 1 ||
    !tanggalPesan ||
    !tanggalDiterima ||
    !metode || metode === 'Pilih metode pembayaran' ||
    !statusBayar || statusBayar === 'Pilih status pembayaran' ||
    !statusAntar || statusAntar === 'Pilih status pengantaran'
  ) {
    return tampilPesan(
      'Lengkapi seluruh detail pesanan dan pembayaran.', true
    );
  }

  if (tanggalDiterima < tanggalPesan) {
    return tampilPesan(
      'Tanggal diterima tidak boleh sebelum tanggal pesan.', true
    );
  }

  let customerId = idInput.value.trim();

  if (editCustomerId) {
    customerId = editCustomerId;

    const idx = customers.findIndex(c => c.id === editCustomerId);

    if (idx >= 0) {
      customers[idx] = {
        id: customerId,
        nama,
        alamat,
        telepon
      };
    }
  } else {
    if (customerId && customers.some(c => c.id === customerId)) {
      return tampilPesan('ID Customer sudah digunakan.', true);
    }

    if (!customerId) {
      customerId = buatId('C', customers, 'id');
    }

    customers.push({
      id: customerId,
      nama,
      alamat,
      telepon
    });
  }

  // Jika hanya mengedit customer, tidak membuat transaksi baru.
  if (editCustomerId) {
    editCustomerId = null;

    simpan();
    renderCustomer();

    event.target.reset();

    tampilPesan('Data customer berhasil diperbarui.');
    return;
  }

  let itemPesanan;

  if (cart.length) {
    itemPesanan = cart.map(x => ({ ...x }));
  } else {
    const item = produk.find(p => p.nama === namaProduk);

    if (!item) {
      customers = customers.filter(c => c.id !== customerId);
      return tampilPesan('Produk tidak ditemukan.', true);
    }

    itemPesanan = [{
      idProduk: item.id,
      nama: item.nama,
      harga: item.harga,
      jumlah
    }];
  }

  const total = itemPesanan.reduce(
    (sum, x) => sum + x.harga * x.jumlah, 0
  );

  const order = {
    id: buatId('PO', orders, 'id'),
    idCustomer: customerId,
    namaCustomer: nama,
    items: itemPesanan,
    total,
    tanggalPesan,
    tanggalDiterima,
    statusPesanan: 'Menunggu',
    metode,
    statusPembayaran: statusBayar,
    statusPengantaran: statusAntar
  };

  orders.push(order);
  cart = [];
  editCustomerId = null;

  simpan();

  event.target.reset();

  renderKeranjang();
  renderCustomer();
  renderOrder();
  renderLaporan();

  tampilPesan(
    `Pesanan ${order.id} berhasil disimpan. Total ${rupiah(total)}.`
  );

  document.getElementById('dataOrder')
    .scrollIntoView({ behavior: 'smooth' });
}

/* =====================================================
   DATA ORDER
===================================================== */

function renderOrder() {
  const tbody = document.getElementById('tabelOrderBody');
  if (!tbody) return;

  tbody.innerHTML = orders.length
    ? orders.map((o, i) => {
      const namaProduk = o.items
        .map(x => `${aman(x.nama)} (${x.jumlah})`)
        .join(', ');

      const qty = o.items.reduce(
        (sum, x) => sum + x.jumlah, 0
      );

      return `
        <tr>
          <td>${i + 1}</td>
          <td>${aman(o.id)}</td>
          <td>${aman(o.items.map(x => x.idProduk).join(', '))}</td>

          <td>
            ${namaProduk}<br>
            <small class="text-muted">${rupiah(o.total)}</small>
          </td>

          <td>${qty}</td>
          <td>${aman(o.tanggalPesan)}</td>
          <td>${aman(o.tanggalDiterima)}</td>

          <td>
            <select class="form-select form-select-sm"
              data-order-status="${aman(o.id)}">
              <option ${o.statusPesanan === 'Menunggu' ? 'selected' : ''}>Menunggu</option>
              <option ${o.statusPesanan === 'Diproses' ? 'selected' : ''}>Diproses</option>
              <option ${o.statusPesanan === 'Selesai' ? 'selected' : ''}>Selesai</option>
              <option ${o.statusPesanan === 'Dibatalkan' ? 'selected' : ''}>Dibatalkan</option>
            </select>
          </td>

          <td>
            <select class="form-select form-select-sm"
              data-delivery-status="${aman(o.id)}">
              <option ${o.statusPengantaran === 'Belum Diantar' ? 'selected' : ''}>Belum Diantar</option>
              <option ${o.statusPengantaran === 'Sedang Diantar' ? 'selected' : ''}>Sedang Diantar</option>
              <option ${o.statusPengantaran === 'Sudah Diterima' ? 'selected' : ''}>Sudah Diterima</option>
            </select>
          </td>

          <td>
            <select class="form-select form-select-sm"
              data-payment-status="${aman(o.id)}">
              <option ${o.statusPembayaran === 'Belum Dibayar' ? 'selected' : ''}>Belum Dibayar</option>
              <option ${o.statusPembayaran === 'Sudah Dibayar' ? 'selected' : ''}>Sudah Dibayar</option>
            </select>

            <small class="text-muted">${aman(o.metode)}</small>
          </td>

          <td>
            <button class="btn btn-outline-danger btn-sm"
              data-order-delete="${aman(o.id)}">Hapus</button>
          </td>
        </tr>
      `;
    }).join('')
    : '<tr><td colspan="11" class="text-center text-muted">Belum ada transaksi. Silakan buat pesanan melalui formulir.</td></tr>';

  tbody.querySelectorAll('[data-order-status]').forEach(el => {
    el.addEventListener('change', () => {
      updateOrder(el.dataset.orderStatus, 'statusPesanan', el.value);
    });
  });

  tbody.querySelectorAll('[data-delivery-status]').forEach(el => {
    el.addEventListener('change', () => {
      updateOrder(el.dataset.deliveryStatus, 'statusPengantaran', el.value);
    });
  });

  tbody.querySelectorAll('[data-payment-status]').forEach(el => {
    el.addEventListener('change', () => {
      updateOrder(el.dataset.paymentStatus, 'statusPembayaran', el.value);
    });
  });

  tbody.querySelectorAll('[data-order-delete]').forEach(el => {
    el.addEventListener('click', () => {
      hapusOrder(el.dataset.orderDelete);
    });
  });
}

function updateOrder(id, field, value) {
  const o = orders.find(x => x.id === id);
  if (!o) return;

  o[field] = value;

  simpan();
  renderLaporan();

  tampilPesan('Status transaksi berhasil diperbarui.');
}

function hapusOrder(id) {
  if (!confirm('Hapus transaksi ini?')) return;

  orders = orders.filter(o => o.id !== id);

  simpan();
  renderOrder();
  renderLaporan();
}

/* =====================================================
   LAPORAN PENJUALAN DAN CSV
===================================================== */

function siapkanLaporan() {
  const section = document.getElementById('laporan');

  if (section && !document.querySelector('a[href="#laporan"]')) {
    const nav = document.querySelector('.navbar-nav');

    if (nav) {
      nav.insertAdjacentHTML(
        'beforeend',
        '<li class="nav-item"><a class="nav-link" href="#laporan">Laporan</a></li>'
      );
    }
  }

  document.getElementById('btnUnduhLaporan')
    ?.addEventListener('click', unduhCSV);
}

function renderLaporan() {
  const area = document.getElementById('ringkasanLaporan');
  if (!area) return;

  const totalPendapatan = orders
    .filter(o => o.statusPembayaran === 'Sudah Dibayar')
    .reduce((s, o) => s + o.total, 0);

  const data = [
    ['Total Customer', customers.length],
    ['Total Transaksi', orders.length],
    [
      'Menunggu Pembayaran',
      orders.filter(o => o.statusPembayaran === 'Belum Dibayar').length
    ],
    ['Pendapatan Dibayar', rupiah(totalPendapatan)]
  ];

  area.innerHTML = data.map(([label, value]) => `
    <div class="col-6 col-lg-3">
      <div class="card h-100 shadow-sm">
        <div class="card-body">
          <div class="small text-muted">${label}</div>
          <div class="fs-5 fw-bold" style="color:#71351f">${value}</div>
        </div>
      </div>
    </div>
  `).join('');
}

function unduhCSV() {
  const rows = [[
    'ID Order',
    'ID Customer',
    'Nama Customer',
    'Produk',
    'Jumlah',
    'Tanggal Pesan',
    'Tanggal Diterima',
    'Total',
    'Metode',
    'Status Pembayaran',
    'Status Pengantaran'
  ]];

  orders.forEach(o => {
    rows.push([
      o.id,
      o.idCustomer,
      o.namaCustomer,
      o.items.map(x => x.nama).join('; '),
      o.items.reduce((s, x) => s + x.jumlah, 0),
      o.tanggalPesan,
      o.tanggalDiterima,
      o.total,
      o.metode,
      o.statusPembayaran,
      o.statusPengantaran
    ]);
  });

  const csv = rows.map(row =>
    row.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')
  ).join('\n');

  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;'
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');

  a.href = url;
  a.download = 'laporan-cookies-ku.csv';
  a.click();

  URL.revokeObjectURL(url);
}

/* =====================================================
   NOTIFIKASI
===================================================== */

function tampilPesan(pesan, error = false) {
  let el = document.getElementById('notifikasiCookies');

  if (!el) {
    el = document.createElement('div');
    el.id = 'notifikasiCookies';
    el.className = 'alert position-fixed top-0 end-0 m-3 shadow';
    el.style.zIndex = '2000';
    document.body.appendChild(el);
  }

  el.className =
    `alert ${error ? 'alert-danger' : 'alert-success'} position-fixed top-0 end-0 m-3 shadow`;

  el.textContent = pesan;
  el.hidden = false;

  clearTimeout(tampilPesan.timer);

  tampilPesan.timer = setTimeout(() => {
    el.hidden = true;
  }, 3500);
}

/* =====================================================
   INISIALISASI SEMUA FITUR
===================================================== */

document.addEventListener('DOMContentLoaded', () => {

  siapkanKontrolProduk();
  pasangTombolProduk();

  renderKeranjang();
  renderCustomer();
  renderOrder();
  renderLaporan();
  siapkanLaporan();

  document.getElementById('formPreOrder')
    ?.addEventListener('submit', prosesForm);

  const today = tanggalHariIni();

  const tglPesan = document.getElementById('tanggalPesan');
  const tglTerima = document.getElementById('tanggalDiterima');

  if (tglPesan) tglPesan.min = today;
  if (tglTerima) tglTerima.min = today;

  tglPesan?.addEventListener('change', () => {
    if (tglTerima) {
      tglTerima.min = tglPesan.value;

      if (
        tglTerima.value &&
        tglTerima.value < tglPesan.value
      ) {
        tglTerima.value = '';
      }
    }
  });

});
