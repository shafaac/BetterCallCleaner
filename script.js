/*
  BETTER CALL CLEANER - frontend JavaScript
  File ini menghubungkan form HTML ke endpoint PHP menggunakan fetch().
*/
const API_LOGIN = "api/login.php";
const API_ORDER = "api/orders.php";
const ADMIN_WA = "6281226644597"; // Ganti dengan nomor WhatsApp admin (format internasional tanpa +).

const loginForm = document.getElementById("login-form");
const orderForm = document.getElementById("order-form");
const loginButton = document.getElementById("btn-login");
const orderButton = document.getElementById("btn-kirim");

function showMessage(message) {
    alert(message);
}

function formatDate(isoDate) {
    if (!isoDate) return "-";
    const [year, month, day] = isoDate.split("-");
    return `${day}-${month}-${year}`;
}

// LOGIN: username/password dikirim ke PHP, lalu PHP memeriksa database.
loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    loginButton.disabled = true;
    loginButton.textContent = "Memeriksa...";

    try {
        const response = await fetch(API_LOGIN, {
            method: "POST",
            body: new FormData(loginForm),
            credentials: "same-origin"
        });
        const result = await response.json();

        if (!response.ok || !result.success) {
            showMessage(result.message || "Login gagal. Periksa username dan password.");
            return;
        }

        window.location.hash = "#beranda";
        showMessage("Login berhasil. Selamat datang!");
    } catch (error) {
        showMessage("Tidak dapat terhubung ke server. Pastikan Apache dan MySQL aktif di XAMPP.");
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Next";
    }
});

// PEMESANAN: kirim teks dan file foto ke PHP sebagai multipart/form-data.
orderForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const checkedServices = orderForm.querySelectorAll('input[name="layanan[]"]:checked');
    if (checkedServices.length === 0) {
        showMessage("Pilih minimal satu jenis layanan.");
        return;
    }

    const selectedDate = document.getElementById("input-tanggal").value;
    if (selectedDate && selectedDate < new Date().toISOString().slice(0, 10)) {
        showMessage("Tanggal pemesanan tidak boleh di masa lalu.");
        return;
    }

    orderButton.disabled = true;
    orderButton.textContent = "Menyimpan pesanan...";

    try {
        const response = await fetch(API_ORDER, {
            method: "POST",
            body: new FormData(orderForm),
            credentials: "same-origin"
        });
        const result = await response.json();

        if (!response.ok || !result.success) {
            showMessage(result.message || "Pesanan gagal disimpan.");
            return;
        }

        // Tautan invoice dan pesan WhatsApp dibuat dari data yang sudah tersimpan.
        const message = [
            "Halo Admin BETTER CALL CLEANER, saya ingin mengonfirmasi pesanan.",
            "",
            `Nomor Pesanan: ${result.order_id}`,
            `Nama: ${result.order.nama}`,
            `Nomor WhatsApp: ${result.order.wa}`,
            `Alamat: ${result.order.alamat}`,
            `Tanggal: ${formatDate(result.order.tanggal)}`,
            `Waktu: ${result.order.waktu}`,
            `Layanan: ${result.order.layanan.join(", ")}`,
            `Jumlah/Ukuran: ${result.order.jumlah}`,
            `Pembayaran: ${result.order.pembayaran}`,
            "",
            `Invoice: ${result.invoice_url}`,
            "",
            "Terima kasih."
        ].join("\n");

        const waLink = `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`;
        const waButton = document.getElementById("btn-wa");
        waButton.href = waLink;
        waButton.target = "_blank";

        // Link invoice ditambahkan di halaman konfirmasi tanpa mengubah desain besar.
        let invoiceLink = document.getElementById("invoice-link");
        if (!invoiceLink) {
            invoiceLink = document.createElement("a");
            invoiceLink.id = "invoice-link";
            invoiceLink.className = "button-kembali";
            invoiceLink.style.display = "inline-block";
            invoiceLink.style.marginTop = "14px";
            invoiceLink.textContent = "Lihat / Cetak Invoice";
            waButton.insertAdjacentElement("afterend", invoiceLink);
        }
        invoiceLink.href = result.invoice_url;
        invoiceLink.target = "_blank";

        window.location.hash = "#konfirmasi";
        showMessage(`Pesanan berhasil disimpan! Nomor pesanan: ${result.order_id}`);
        orderForm.reset();
    } catch (error) {
        showMessage("Terjadi kesalahan saat mengirim pesanan. Periksa koneksi server XAMPP.");
    } finally {
        orderButton.disabled = false;
        orderButton.innerHTML = '<i class="fa-solid fa-circle-arrow-right"></i> Pesan Sekarang';
    }
});
