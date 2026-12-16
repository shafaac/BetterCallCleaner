// Data pesanan diisi dari backend/API.
let orders = [];

// ===== Paginasi: maksimal 10 data per halaman =====
const PER_PAGE = 10;
const pages = { orders: 1, customers: 1 };

// Potong data sesuai halaman aktif
function paginate(key, list) {
  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  if (pages[key] > totalPages) pages[key] = totalPages;
  const start = (pages[key] - 1) * PER_PAGE;
  return { items: list.slice(start, start + PER_PAGE), start };
}

// Gambar tombol halaman
function renderPager(key, total) {
  const box = document.getElementById(`pager-${key}`);
  const totalPages = Math.ceil(total / PER_PAGE);

  if (totalPages <= 1) {
    box.innerHTML = "";
    return;
  }

  const current = pages[key];
  let html = `<button class="pager-btn" data-pg-key="${key}" data-pg-num="${current - 1}" ${current === 1 ? "disabled" : ""}>‹</button>`;

  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="pager-btn ${i === current ? "active" : ""}" data-pg-key="${key}" data-pg-num="${i}">${i}</button>`;
  }

  html += `<button class="pager-btn" data-pg-key="${key}" data-pg-num="${current + 1}" ${current === totalPages ? "disabled" : ""}>›</button>`;
  box.innerHTML = html;
}

// ===== Ambil data dari backend =====
async function loadOrders() {
  try {
    const response = await fetch("../api/admin-orders.php", {
      method: "GET",
      credentials: "same-origin",
    });

    const hasil = await response.json();

    if (!hasil.success) {
      showToast(hasil.message || "Gagal mengambil data pesanan.");
      return;
    }

    orders = hasil.orders;

    renderDashboard();
    renderOrders();
    renderCustomers();
  } catch (error) {
    console.error(error);
    showToast("Tidak dapat terhubung ke server.");
  }
}

// ===== Helper =====
const money = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const invoiceClass = (value) =>
  value === "Lunas" ? "invoice-paid" : "invoice-unpaid";

const workClass = (value) =>
  ({
    Menunggu: "work-waiting",
    Diproses: "work-processing",
    Selesai: "work-completed",
  }[value] || "work-waiting");

const badge = (value, cls) => `<span class="status ${cls}">${value}</span>`;

// ===== Dashboard =====
function renderDashboard() {
  const waiting = orders.filter((order) => order.work === "Menunggu").length;
  const processing = orders.filter((order) => order.work === "Diproses").length;
  const completed = orders.filter((order) => order.work === "Selesai").length;

  document.getElementById("totalOrders").textContent = orders.length;
  document.getElementById("waitingOrders").textContent = waiting;
  document.getElementById("processingOrders").textContent = processing;
  document.getElementById("completedOrders").textContent = completed;

  const recentBody = document.getElementById("recentOrdersBody");

  if (orders.length === 0) {
    recentBody.innerHTML = `<tr><td colspan="6" class="empty-state">Belum ada pesanan.</td></tr>`;
  } else {
    recentBody.innerHTML = orders
      .slice(0, 5)
      .map(
        (order) => `
      <tr>
        <td><strong>#${order.id}</strong></td>
        <td>${order.customerName || "-"}</td>
        <td>${order.service || "-"}</td>
        <td>${badge(order.invoiceStatus || "Belum Dibayar", invoiceClass(order.invoiceStatus))}</td>
        <td>${badge(order.work || "Menunggu", workClass(order.work))}</td>
        <td><button class="small-action" data-order-detail="${order.id}">Detail</button></td>
      </tr>`
      )
      .join("");
  }

  const total = orders.length;
  const statusRows = [
    { name: "Menunggu", count: waiting, cls: "fill-waiting" },
    { name: "Diproses", count: processing, cls: "fill-processing" },
    { name: "Selesai", count: completed, cls: "fill-completed" },
  ];

  document.getElementById("statusBars").innerHTML = statusRows
    .map((row) => {
      const percentage = total > 0 ? (row.count / total) * 100 : 0;
      return `
      <div>
        <div class="status-row-head"><span>${row.name}</span><strong>${row.count}</strong></div>
        <div class="progress-track">
          <div class="progress-fill ${row.cls}" style="width:${percentage}%"></div>
        </div>
      </div>`;
    })
    .join("");
}

// ===== Halaman Pesanan =====
function renderOrders(query = "") {
  const filtered = orders.filter((order) =>
    `${order.id || ""} ${order.customerName || ""} ${order.service || ""}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  const { items, start } = paginate("orders", filtered);
  const body = document.getElementById("ordersBody");

  if (filtered.length === 0) {
    body.innerHTML = `<tr><td colspan="8" class="empty-state">0 pesanan ditemukan.</td></tr>`;
  } else {
    body.innerHTML = items
      .map(
        (order) => `
      <tr>
        <td><strong>#${order.id}</strong></td>
        <td>${order.customerName || "-"}</td>
        <td>${order.service || "-"}</td>
        <td>${order.date || "-"}</td>
        <td>${money(order.total)}</td>
        <td>${badge(order.invoiceStatus || "Belum Dibayar", invoiceClass(order.invoiceStatus))}</td>
        <td>${badge(order.work || "Menunggu", workClass(order.work))}</td>
        <td><button class="small-action" data-order-detail="${order.id}">Detail</button></td>
      </tr>`
      )
      .join("");
  }

  document.getElementById("orderCount").textContent = filtered.length
    ? `Menampilkan ${start + 1}–${start + items.length} dari ${filtered.length} pesanan`
    : "0 pesanan";

  renderPager("orders", filtered.length);
}

// ===== Halaman Pelanggan =====
function getCustomers() {
  const customerMap = new Map();

  orders.forEach((order) => {
    const phone = order.phone || "";
    if (!phone) return;

    if (!customerMap.has(phone)) {
      customerMap.set(phone, {
        name: order.customerName || "-",
        phone,
        address: order.address || "-",
        orders: [],
      });
    }

    customerMap.get(phone).orders.push(order);
  });

  return [...customerMap.values()];
}

function renderCustomers(query = "") {
  const customers = getCustomers().filter((customer) =>
    `${customer.name} ${customer.phone} ${customer.address}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  const { items, start } = paginate("customers", customers);
  const body = document.getElementById("customersBody");

  if (customers.length === 0) {
    body.innerHTML = `<tr><td colspan="6" class="empty-state">0 pelanggan.</td></tr>`;
  } else {
    body.innerHTML = items
      .map(
        (customer) => `
      <tr>
        <td><strong>${customer.name}</strong></td>
        <td>${customer.phone}</td>
        <td>${customer.address}</td>
        <td>${customer.orders.length} pesanan</td>
        <td><button class="small-action" data-customer-history="${customer.phone}">Lihat Riwayat</button></td>
        <td><button class="small-action" data-customer-detail="${customer.phone}">Detail</button></td>
      </tr>`
      )
      .join("");
  }

  document.getElementById("customerCount").textContent = customers.length
    ? `Menampilkan ${start + 1}–${start + items.length} dari ${customers.length} pelanggan`
    : "0 pelanggan";

  renderPager("customers", customers.length);
}

// ===== Navigasi halaman =====
function showPage(page) {
  document.querySelectorAll(".page").forEach((section) => {
    section.classList.toggle("active", section.id === `page-${page}`);
  });

  document.querySelectorAll(".nav-link[data-page]").forEach((link) => {
    link.classList.toggle("active", link.dataset.page === page);
  });

  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("mobileOverlay").classList.remove("show");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ===== Modal detail pesanan =====
function openOrder(id) {
  const order = orders.find((item) => String(item.id) === String(id));
  if (!order) return;

  document.getElementById("modalTitle").textContent = `Detail Pesanan #${order.id}`;
  document.getElementById("orderModalContent").innerHTML = `
    <div class="detail-grid">
      <div class="detail-block">
        <h3>Informasi Pelanggan</h3>
        <div class="detail-line"><span>Nama</span><strong>${order.customerName || "-"}</strong></div>
        <div class="detail-line"><span>WhatsApp</span><strong>${order.phone || "-"}</strong></div>
        <div class="detail-line"><span>Alamat</span><strong>${order.address || "-"}</strong></div>
      </div>

      <div class="detail-block">
        <h3>Detail Layanan</h3>
        <div class="detail-line"><span>Layanan</span><strong>${order.service || "-"}</strong></div>
        <div class="detail-line"><span>Jumlah</span><strong>${order.quantity || "-"}</strong></div>
        <div class="detail-line"><span>Kondisi</span><strong>${order.condition || "-"}</strong></div>
        <div class="detail-line"><span>Catatan</span><strong>${order.note || "-"}</strong></div>
      </div>

      <div class="detail-block">
        <h3>Informasi Pembayaran</h3>
        <div class="detail-line"><span>Total</span><strong>${money(order.total)}</strong></div>
        <div class="detail-line"><span>Status Invoice</span><strong>${badge(order.invoiceStatus || "Belum Dibayar", invoiceClass(order.invoiceStatus))}</strong></div>
        <div class="detail-line"><span>Tanggal</span><strong>${order.date || "-"}</strong></div>
      </div>

      <div class="detail-block">
        <h3>Status Pengerjaan</h3>
        <div class="detail-line"><span>Status saat ini</span><strong>${badge(order.work || "Menunggu", workClass(order.work))}</strong></div>
        <p class="small-muted">Status invoice ditampilkan terpisah dari status pengerjaan.</p>
      </div>
    </div>

    <div class="modal-status">
      <label for="workStatusSelect">Ubah status pengerjaan</label>
      <select id="workStatusSelect" data-status-order="${order.id}">
        ${["Menunggu", "Diproses", "Selesai"]
          .map((status) => `<option ${order.work === status ? "selected" : ""}>${status}</option>`)
          .join("")}
      </select>
    </div>
  `;

  showModal("orderModal");
}

// ===== Modal detail pelanggan =====
function openCustomer(phone) {
  const customer = getCustomers().find((item) => item.phone === phone);
  if (!customer) return;

  document.getElementById("customerModalTitle").textContent = "Detail Pelanggan";
  document.getElementById("customerModalContent").innerHTML = `
    <div class="detail-grid">
      <div class="detail-block">
        <h3>Informasi Pelanggan</h3>
        <div class="detail-line"><span>Nama</span><strong>${customer.name}</strong></div>
        <div class="detail-line"><span>WhatsApp</span><strong>${customer.phone}</strong></div>
        <div class="detail-line"><span>Alamat</span><strong>${customer.address}</strong></div>
        <div class="detail-line"><span>Jumlah Pesanan</span><strong>${customer.orders.length} pesanan</strong></div>
      </div>

      <div class="detail-block">
        <h3>Riwayat Pemesanan</h3>
        ${customer.orders
          .map(
            (order) => `
          <div class="detail-line">
            <span>#${order.id} · ${order.service || "-"}</span>
            <strong>${order.date || "-"}</strong>
          </div>`
          )
          .join("")}
      </div>
    </div>
  `;

  showModal("customerModal");
}

function showModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
}

function closeModals() {
  document.querySelectorAll(".modal-backdrop").forEach((modal) => {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
  });
}

function showToast(message) {
  const toastElement = document.getElementById("toast");
  toastElement.textContent = message;
  toastElement.classList.add("show");
  window.setTimeout(() => toastElement.classList.remove("show"), 2200);
}

// ===== Event: klik =====
document.addEventListener("click", (event) => {
  // Tombol paginasi
  const pgBtn = event.target.closest("[data-pg-num]");
  if (pgBtn && !pgBtn.disabled) {
    const key = pgBtn.dataset.pgKey;
    pages[key] = Number(pgBtn.dataset.pgNum);

    if (key === "orders") {
      renderOrders(document.getElementById("orderSearch").value);
    } else {
      renderCustomers(document.getElementById("customerSearch").value);
    }
    return;
  }

  const navLink = event.target.closest("[data-page]");
  if (navLink) {
    showPage(navLink.dataset.page);
    return;
  }

  const gotoLink = event.target.closest("[data-goto]");
  if (gotoLink) {
    showPage(gotoLink.dataset.goto);
    return;
  }

  const orderButton = event.target.closest("[data-order-detail]");
  if (orderButton) {
    openOrder(orderButton.dataset.orderDetail);
    return;
  }

  const customerButton = event.target.closest(
    "[data-customer-detail], [data-customer-history]"
  );
  if (customerButton) {
    openCustomer(
      customerButton.dataset.customerDetail ||
        customerButton.dataset.customerHistory
    );
    return;
  }

  if (event.target.closest("[data-close-modal]")) closeModals();
  if (event.target.classList.contains("modal-backdrop")) closeModals();
});

// ===== Event: ubah status pengerjaan =====
document.addEventListener("change", async (event) => {
  if (!event.target.matches("[data-status-order]")) return;

  const order = orders.find(
    (item) => String(item.id) === event.target.dataset.statusOrder
  );

  if (!order) return;

  const statusBaru = event.target.value;

  const formData = new FormData();
  formData.append("order_id", order.id);
  formData.append("status", statusBaru);

  try {
    const response = await fetch("../api/admin-update-status.php", {
      method: "POST",
      body: formData,
      credentials: "same-origin",
    });

    const hasil = await response.json();

    if (!hasil.success) {
      showToast(hasil.message || "Gagal memperbarui status.");
      openOrder(order.id);
      return;
    }

    order.work = statusBaru;

    renderDashboard();
    renderOrders(document.getElementById("orderSearch").value);
    renderCustomers(document.getElementById("customerSearch").value);

    showToast("Status berhasil disimpan!");
    openOrder(order.id);
  } catch (error) {
    console.error(error);
    showToast("Tidak dapat terhubung ke server.");
    openOrder(order.id);
  }
});

// ===== Event: pencarian (kembali ke halaman 1) =====
document.getElementById("orderSearch").addEventListener("input", (event) => {
  pages.orders = 1;
  renderOrders(event.target.value);
});

document.getElementById("customerSearch").addEventListener("input", (event) => {
  pages.customers = 1;
  renderCustomers(event.target.value);
});

// ===== Event: menu mobile =====
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("mobileOverlay").classList.add("show");
});

document.getElementById("mobileOverlay").addEventListener("click", () => {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("mobileOverlay").classList.remove("show");
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  showToast("Hubungkan tombol logout dengan sistem autentikasi backend.");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModals();
});

// Render awal: semua jumlah tampil 0 sampai data backend tersedia.
loadOrders();