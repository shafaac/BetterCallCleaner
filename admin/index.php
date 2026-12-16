<?php
session_start();

// Pastikan pengguna sudah login sebagai admin.
if (
    empty($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "admin"
) {
    header("Location: ../frontend_baru/");
    exit;
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CleanService — Admin</title>
  <link rel="stylesheet" href="style.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
</head>
<body>
  <div class="app-shell">
    <aside class="sidebar" id="sidebar">
      <a class="brand" href="#" aria-label="Better Call Cleaner">
        <i class="fa-solid fa-spray-can-sparkles"></i>
        <span class="brand-name">Better Call Cleaner</span>
      </a>

      <nav class="main-nav" aria-label="Navigasi utama">
        <button class="nav-link active" data-page="dashboard">
          <i class="fa-solid fa-border-all"></i><span>Dashboard</span>
        </button>
        <button class="nav-link" data-page="orders">
          <i class="fa-solid fa-basket-shopping"></i><span>Pesanan</span>
        </button>
        <button class="nav-link" data-page="customers">
          <i class="fa-solid fa-user-tag"></i><span>Pelanggan</span>
        </button>
      </nav>

      <button class="nav-link logout" id="logoutBtn">
        <i class="fa-solid fa-right-from-bracket"></i><span>Logout</span>
      </button>
    </aside>

    <div class="mobile-overlay" id="mobileOverlay"></div>

    <main class="main-content">
      <header class="mobile-header">
        <button class="menu-toggle" id="menuToggle" aria-label="Buka menu">☰</button>
        <span class="mobile-brand">Better Call Cleaner</span>
      </header>

      <!-- DASHBOARD -->
      <section class="page active" id="page-dashboard">
        <div class="page-heading">
          <div>
            <p class="eyebrow">ADMIN PANEL</p>
            <h1>Dashboard</h1>
            <p class="subtitle">Ringkasan aktivitas pesanan Anda.</p>
          </div>
        </div>

        <div class="stats-grid">
          <article class="stat-card stat-blue">
            <div class="stat-icon"><i class="fa-solid fa-receipt"></i></div>
            <div>
              <strong id="totalOrders"></strong>
              <span>Total Pesanan</span>
            </div>
          </article>

          <article class="stat-card stat-orange">
            <div class="stat-icon"><i class="fa-regular fa-clock"></i></div>
            <div>
              <strong id="waitingOrders"></strong>
              <span>Menunggu</span>
            </div>
          </article>

          <article class="stat-card stat-sky">
            <div class="stat-icon"><i class="fa-solid fa-spinner"></i></div>
            <div>
              <strong id="processingOrders"></strong>
              <span>Diproses</span>
            </div>
          </article>

          <article class="stat-card stat-green">
            <div class="stat-icon"><i class="fa-solid fa-circle-check"></i></div>
            <div>
              <strong id="completedOrders"></strong>
              <span>Selesai</span>
            </div>
          </article>
        </div>

        <div class="dashboard-grid">
          <section class="panel recent-panel">
            <div class="panel-heading">
              <div><span class="heading-icon">▤</span><h2>Pesanan Terbaru</h2></div>
              <button class="text-button" data-goto="orders">Lihat Semua <span>→</span></button>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th><th>Pelanggan</th><th>Layanan</th>
                    <th>Status Invoice</th><th>Status Pengerjaan</th><th>Aksi</th>
                  </tr>
                </thead>
                <tbody id="recentOrdersBody"></tbody>
              </table>
            </div>
          </section>

          <section class="panel status-panel">
            <div class="panel-heading">
              <div><span class="heading-icon">▥</span><h2>Status Pesanan</h2></div>
            </div>
            <div id="statusBars" class="status-bars"></div>
          </section>
        </div>
      </section>

      <!-- PESANAN -->
      <section class="page" id="page-orders">
        <div class="page-heading">
          <div>
            <p class="eyebrow">MANAJEMEN</p>
            <h1>Pesanan</h1>
            <p class="subtitle">Kelola dan periksa detail pesanan pelanggan.</p>
          </div>
        </div>

        <section class="panel">
          <div class="toolbar">
            <div>
              <h2>Semua Pesanan</h2>
              <p class="small-muted">Daftar pesanan yang masuk dari website.</p>
            </div>
            <label class="search-box">
              <span>⌕</span><input id="orderSearch" type="search" placeholder="Cari ID atau nama pelanggan...">
            </label>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID Pesanan</th><th>Nama Pelanggan</th><th>Layanan</th><th>Tanggal</th>
                  <th>Total</th><th>Status Invoice</th><th>Status Pengerjaan</th><th>Aksi</th>
                </tr>
              </thead>
              <tbody id="ordersBody"></tbody>
            </table>
          </div>
          <div class="pager" id="pager-orders"></div>
          <p class="table-note" id="orderCount"></p>
        </section>
      </section>

      <!-- PELANGGAN -->
      <section class="page" id="page-customers">
        <div class="page-heading">
          <div>
            <p class="eyebrow">DATA PELANGGAN</p>
            <h1>Pelanggan</h1>
            <p class="subtitle">Informasi pelanggan dan riwayat pemesanannya.</p>
          </div>
        </div>

        <section class="panel">
          <div class="toolbar">
            <div>
              <h2>Daftar Pelanggan</h2>
              <p class="small-muted">Data pelanggan yang pernah melakukan pemesanan.</p>
            </div>
            <label class="search-box">
              <span>⌕</span><input id="customerSearch" type="search" placeholder="Cari nama atau WhatsApp...">
            </label>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nama Pelanggan</th><th>WhatsApp</th><th>Alamat</th>
                  <th>Jumlah Pesanan</th><th>Riwayat Pemesanan</th><th>Aksi</th>
                </tr>
              </thead>
              <tbody id="customersBody"></tbody>
            </table>
          </div>
          <div class="pager" id="pager-customers"></div>
          <p class="table-note" id="customerCount"></p>
        </section>
      </section>

      <footer class="footer-note">© 2026 Better Call Cleaner.</footer>
    </main>
  </div>

  <!-- Modal detail pesanan -->
  <div class="modal-backdrop" id="orderModal" aria-hidden="true">
    <section class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-header">
        <div><p class="eyebrow">INFORMASI PESANAN</p><h2 id="modalTitle">Detail Pesanan</h2></div>
        <button class="close-modal" data-close-modal aria-label="Tutup">×</button>
      </div>
      <div class="modal-content" id="orderModalContent"></div>
      <div class="modal-footer"><button class="button button-light" data-close-modal>Tutup</button></div>
    </section>
  </div>

  <!-- Modal pelanggan -->
  <div class="modal-backdrop" id="customerModal" aria-hidden="true">
    <section class="modal" role="dialog" aria-modal="true" aria-labelledby="customerModalTitle">
      <div class="modal-header">
        <div><p class="eyebrow">INFORMASI PELANGGAN</p><h2 id="customerModalTitle">Detail Pelanggan</h2></div>
        <button class="close-modal" data-close-modal aria-label="Tutup">×</button>
      </div>
      <div class="modal-content" id="customerModalContent"></div>
      <div class="modal-footer"><button class="button button-light" data-close-modal>Tutup</button></div>
    </section>
  </div>

  <div class="toast" id="toast" role="status"></div>
  <script src="script.js"></script>
</body>
</html>