
var NOMOR_ADMIN = "6281226644597";
var KUNCI_PESANAN = "bcc_pesanan";

var NAMA_LAYANAN = {
    sofa: "Cuci Sofa",
    karpet: "Cuci Karpet",
    kursi: "Cuci Kursi",
    boneka: "Cuci Boneka"
};

var DAFTAR_HARGA = {
    sofa_1: 80000,
    sofa_3: 240000,
    sofa_6: 480000,
    karpet_2: 30000,
    karpet_4: 60000,
    karpet_6: 90000,
    kursi_makan: 30000,
    kursi_kantor: 40000,
    kursi_berlengan: 50000,
    boneka_kecil: 20000,
    boneka_sedang: 30000,
    boneka_besar: 45000
};

/* ---------- FUNGSI BANTU ---------- */

function nilai(id) {
    var elemen = document.getElementById(id);
    return elemen ? elemen.value.trim() : "";
}

function rupiah(angka) {
    return "Rp" + Number(angka || 0).toLocaleString("id-ID");
}

function formatTanggal(iso) {
    if (!iso) return "-";

    var p = iso.split("-");

    return p.length === 3
        ? p[2] + "-" + p[1] + "-" + p[0]
        : iso;
}

function layananDipilih() {
    var hasil = [];

    var cek = document.querySelectorAll(
        '#order-form input[name="layanan[]"]:checked'
    );

    for (var i = 0; i < cek.length; i++) {
        hasil.push(NAMA_LAYANAN[cek[i].value] || cek[i].value);
    }

    return hasil;
}

function pilihanSelect(id) {
    var s = document.getElementById(id);

    return s && s.selectedIndex > 0
        ? s.options[s.selectedIndex].text
        : "";
}

/* ---------- MENGAMBIL DATA FORMULIR ---------- */

function ambilDataFormulir() {
    var foto = document.getElementById("input-foto");

    var ukuran = {
        sofa: pilihanSelect("ukuran-sofa"),
        karpet: pilihanSelect("ukuran-karpet"),
        kursi: pilihanSelect("ukuran-kursi"),
        boneka: pilihanSelect("ukuran-boneka")
    };

    return {
        nama: nilai("input-nama"),
        wa: nilai("input-wa"),
        layanan: layananDipilih(),
        ukuran: ukuran,
        tanggal: nilai("input-tanggal"),
        waktu: pilihanSelect("input-waktu"),
        alamat: nilai("input-alamat"),
        pembayaran: pilihanSelect("input-pembayaran"),
        jumlahFoto: foto && foto.files ? foto.files.length : 0
    };
}

/* ---------- VALIDASI FORMULIR ---------- */

function cariDataKosong(d) {
    var kosong = [];

    if (!d.nama) {
        kosong.push(["Nama Lengkap", "input-nama"]);
    }

    if (d.wa.replace(/\D/g, "").length < 9) {
        kosong.push(["Nomor WhatsApp", "input-wa"]);
    }

    if (d.layanan.length === 0) {
        kosong.push(["Jenis Layanan", null]);
    }

    var idUkuran = {
        sofa: "ukuran-sofa",
        karpet: "ukuran-karpet",
        kursi: "ukuran-kursi",
        boneka: "ukuran-boneka"
    };

    d.layanan.forEach(function(nama) {
        var kode = Object.keys(NAMA_LAYANAN).find(function(k) {
            return NAMA_LAYANAN[k] === nama;
        });

        if (kode && !d.ukuran[kode]) {
            kosong.push(["Ukuran " + nama, idUkuran[kode]]);
        }
    });

    if (!d.tanggal) kosong.push(["Tanggal Pemesanan", "input-tanggal"]);
    if (!d.waktu) kosong.push(["Waktu Layanan", "input-waktu"]);
    if (!d.alamat) kosong.push(["Alamat Lengkap", "input-alamat"]);
    if (!d.pembayaran) kosong.push(["Pembayaran", "input-pembayaran"]);

    return kosong;
}

/* ---------- MEMBUAT PESAN WHATSAPP ---------- */

function buatPesan(d) {
    var baris = [
        "Halo Admin BETTER CALL CLEANER, saya ingin mengonfirmasi pesanan.",
        "",
        "DATA PEMESANAN",
        "Nomor Pesanan: " + (d.order_id || "-"),
        "Nama: " + d.nama,
        "Nomor WhatsApp: " + d.wa,
        "Alamat: " + d.alamat,
        "Tanggal: " + formatTanggal(d.tanggal),
        "Waktu: " + d.waktu,
        "",
        "DETAIL LAYANAN"
    ];

    d.layanan.forEach(function(nama) {
        var kode = Object.keys(NAMA_LAYANAN).find(function(k) {
            return NAMA_LAYANAN[k] === nama;
        });

        baris.push(
            nama + ": " + (d.ukuran[kode] || "-")
        );
    });

    baris.push(
        "",
        "Total Harga: " + rupiah(d.total_harga),
        "Metode Pembayaran: " + d.pembayaran,
        "Status Pembayaran: Menunggu Pembayaran"
    );

    if (d.jumlahFoto > 0) {
        baris.push(
            "",
            "Foto kondisi: " + d.jumlahFoto +
            " foto (akan saya kirim melalui chat ini)."
        );
    }

    if (d.invoice_url) {
        baris.push(
            "",
            "Invoice: " + d.invoice_url
        );
    }

    baris.push("", "Terima kasih!");

    return baris.join("\n");
}

/* ---------- TOMBOL WHATSAPP KONFIRMASI ---------- */

var tombolWA = document.getElementById("btn-wa");

if (tombolWA) {
    tombolWA.addEventListener("click", function(e) {
        e.preventDefault();

        try {
            var pesananTersimpan = sessionStorage.getItem(KUNCI_PESANAN);

            if (!pesananTersimpan) {
                alert("Data pesanan tidak ditemukan. Silakan pesan ulang.");
                return;
            }

            var dataPesanan = JSON.parse(pesananTersimpan);
            var pesan = buatPesan(dataPesanan);

            var linkWA = "https://wa.me/" + NOMOR_ADMIN +
                "?text=" + encodeURIComponent(pesan);

            window.open(linkWA, "_blank");

        } catch (error) {
            alert("Gagal membuka WhatsApp. Silakan coba kembali.");
            console.error(error);
        }
    });
}

/* ---------- PESANAN KE DATABASE ---------- */

var formPesanan = document.getElementById("order-form");

if (formPesanan) {
    formPesanan.addEventListener("submit", async function(e) {
        e.preventDefault();

        var data = ambilDataFormulir();
        var kosong = cariDataKosong(data);

        if (kosong.length > 0) {
            var daftar = kosong.map(function(k) {
                return "- " + k[0];
            }).join("\n");

            alert("Mohon lengkapi data berikut:\n" + daftar);

            if (kosong[0][1]) {
                document.getElementById(kosong[0][1]).focus();
            }

            return;
        }

        var tombol = document.getElementById("btn-kirim");

        if (tombol) {
            tombol.disabled = true;
            tombol.textContent = "Menyimpan Pesanan...";
        }

        try {
            var formData = new FormData(formPesanan);

            var response = await fetch("../api/orders.php", {
                method: "POST",
                credentials: "same-origin",
                body: formData
            });

            var hasil = await response.json();

            if (!response.ok || !hasil.success) {
                alert(hasil.message || "Pesanan gagal disimpan.");
                return;
            }

            data.order_id = hasil.order_id;
            data.total_harga = Number(hasil.total_harga || 0);

            data.invoice_url = hasil.invoice_url
                ? new URL(hasil.invoice_url, window.location.origin).href
                : "";

            sessionStorage.setItem(
                KUNCI_PESANAN,
                JSON.stringify(data)
            );

            alert(
                "Pesanan berhasil disimpan!\n" +
                "Nomor pesanan: " + hasil.order_id +
                "\nTotal harga: " + rupiah(data.total_harga)
            );

            window.location.hash = "#konfirmasi";

        } catch (error) {
            alert("Tidak dapat menghubungi server. Periksa XAMPP.");
            console.error(error);

        } finally {
            if (tombol) {
                tombol.disabled = false;
                tombol.textContent = "Pesan Sekarang";
            }
        }
    });
}

/* ---------- LOGIN PELANGGAN ---------- */

var formLogin = document.getElementById("form-login");

if (formLogin) {
    formLogin.addEventListener("submit", async function(e) {
        e.preventDefault();

        var username = document.getElementById("username").value.trim();
        var password = document.getElementById("password").value;
        var tombol = document.getElementById("btn-login");

        if (!username || !password) {
            alert("Username dan password wajib diisi.");
            return;
        }

        tombol.disabled = true;
        tombol.textContent = "Memeriksa...";

        try {
            var response = await fetch("../api/login.php", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: new URLSearchParams({
                    username: username,
                    password: password
                })
            });

            var hasil = await response.json();

           if (hasil.success) {

    if (hasil.role === "admin") {
        alert("Login admin berhasil! Selamat datang.");
        window.location.href = "../admin/";

    } else {
        alert("Login pelanggan berhasil! Selamat datang.");
        window.location.hash = "#pemesanan";
    }

} else {
    alert(hasil.message || "Login gagal.");
}

        } catch (error) {
            alert("Tidak dapat terhubung ke server. Pastikan XAMPP aktif.");
            console.error(error);

        } finally {
            tombol.disabled = false;
            tombol.textContent = "Next";
        }
    });
}

/* ---------- REGISTER PELANGGAN ---------- */

var formRegister = document.getElementById("form-register");

if (formRegister) {
    formRegister.addEventListener("submit", async function(e) {
        e.preventDefault();

        var username = document.getElementById("register-username").value.trim();
        var password = document.getElementById("register-password").value;
        var tombol = document.getElementById("btn-register");

        if (!username || !password) {
            alert("Username dan password wajib diisi.");
            return;
        }

        tombol.disabled = true;
        tombol.textContent = "Mendaftarkan...";

        try {
            var response = await fetch("../api/register.php", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: new URLSearchParams({
                    username: username,
                    password: password
                })
            });

            var hasil = await response.json();

            if (hasil.success) {
                alert("Pendaftaran berhasil! Silakan login.");
                formRegister.reset();
                window.location.hash = "#login";
            } else {
                alert(hasil.message || "Pendaftaran gagal.");
            }

        } catch (error) {
            alert("Tidak dapat terhubung ke server. Periksa XAMPP.");
            console.error(error);

        } finally {
            tombol.disabled = false;
            tombol.textContent = "Daftar";
        }
    });
}

/* ---------- RIWAYAT PEMESANAN PELANGGAN ---------- */

async function muatRiwayat() {
    var wadah = document.getElementById("daftar-riwayat");

    if (!wadah) return;

    wadah.innerHTML = "<p>Memuat riwayat pemesanan...</p>";

    try {
        var response = await fetch("../api/my-orders.php", {
            method: "GET",
            credentials: "same-origin"
        });

        var hasil = await response.json();

        if (!response.ok || !hasil.success) {
            wadah.innerHTML =
                "<p>Gagal mengambil riwayat. Silakan login kembali.</p>";
            return;
        }

        if (!hasil.orders || hasil.orders.length === 0) {
            wadah.innerHTML =
                "<p>Belum ada riwayat pemesanan.</p>";
            return;
        }

        wadah.innerHTML = hasil.orders.map(function(pesanan) {
            return `
                <div class="order-card" style="padding:20px; margin-bottom:20px; display:block;">
                    <h3>Pesanan #${pesanan.id}</h3>
                    <p><strong>Layanan:</strong> ${pesanan.layanan || "-"}</p>
                    <p><strong>Tanggal:</strong> ${formatTanggal(pesanan.tanggal_pemesanan)}</p>
                    <p><strong>Waktu:</strong> ${pesanan.waktu_layanan}</p>
                    <p><strong>Total:</strong> ${rupiah(pesanan.total_harga)}</p>
                    <p><strong>Pembayaran:</strong> ${pesanan.metode_pembayaran}</p>
                    <p><strong>Status Pembayaran:</strong> ${pesanan.status_pembayaran}</p>
                    <p><strong>Status Pekerjaan:</strong> ${pesanan.status}</p>
                </div>
            `;
        }).join("");

    } catch (error) {
        console.error(error);
        wadah.innerHTML =
            "<p>Tidak dapat terhubung ke server.</p>";
    }
}

/* Muat riwayat saat halaman dibuka */
window.addEventListener("hashchange", function() {
    if (window.location.hash === "#riwayat") {
        muatRiwayat();
    }
});
