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

/* ==================== HALAMAN ULASAN ==================== */
(function() {
    /* ==================== HALAMAN ULASAN ==================== */
    var KUNCI_ULASAN = "bcc_ulasan";
    var MAKS_FOTO = 3;
    var MAKS_UKURAN_MB = 8;
    var LABEL_BINTANG = ["", "Sangat kurang", "Kurang", "Cukup", "Baik", "Sangat baik"];

    var fotoTerpilih = [];   /* berisi data URL gambar yang sudah diperkecil */

    function el(id) { return document.getElementById(id); }

    /* ---------- PENYIMPANAN ----------
       Saat ini ulasan disimpan di browser ini (localStorage).
       Untuk mengirim ke server, ganti isi dua fungsi di bawah dengan fetch ke API Anda. */
    function bacaUlasan() {
        try {
            return JSON.parse(localStorage.getItem(KUNCI_ULASAN)) || [];
        } catch (e) {
            return [];
        }
    }
    function simpanUlasan(ulasan) {
        var daftar = bacaUlasan();
        daftar.unshift(ulasan);
        try {
            localStorage.setItem(KUNCI_ULASAN, JSON.stringify(daftar.slice(0, 20)));
            return true;
        } catch (e) {
            return false;
        }
    }

    /* ---------- BINTANG ---------- */
    var radios = document.querySelectorAll('input[name="rating"]');
    radios.forEach(function(r) {
        r.addEventListener("change", function() {
            el("ul-label-bintang").textContent = r.value + " bintang - " + LABEL_BINTANG[r.value];
            el("ul-err-rating").textContent = "";
        });
    });
    function ratingDipilih() {
        var r = document.querySelector('input[name="rating"]:checked');
        return r ? Number(r.value) : 0;
    }

    /* ---------- HITUNG HURUF ---------- */
    el("ul-isi").addEventListener("input", function() {
        el("ul-hitung").textContent = this.value.length + "/500";
        if (this.value.trim().length >= 10) el("ul-err-isi").textContent = "";
    });

    /* ---------- GAMBAR ---------- */
    function perkecilGambar(file) {
        return new Promise(function(selesai, gagal) {
            var reader = new FileReader();
            reader.onerror = gagal;
            reader.onload = function() {
                var img = new Image();
                img.onerror = gagal;
                img.onload = function() {
                    var maks = 800;
                    var skala = Math.min(1, maks / Math.max(img.width, img.height));
                    var kanvas = document.createElement("canvas");
                    kanvas.width = Math.round(img.width * skala);
                    kanvas.height = Math.round(img.height * skala);
                    kanvas.getContext("2d").drawImage(img, 0, 0, kanvas.width, kanvas.height);
                    selesai(kanvas.toDataURL("image/jpeg", 0.75));
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function gambarPratinjau() {
        var wadah = el("ul-pratinjau");
        wadah.textContent = "";
        fotoTerpilih.forEach(function(src, i) {
            var kotak = document.createElement("div");
            kotak.className = "ul-foto-item";
            var img = document.createElement("img");
            img.src = src;
            img.alt = "Foto ulasan " + (i + 1);
            var hapus = document.createElement("button");
            hapus.type = "button";
            hapus.textContent = "\u00d7";
            hapus.setAttribute("aria-label", "Hapus foto " + (i + 1));
            hapus.addEventListener("click", function() {
                fotoTerpilih.splice(i, 1);
                gambarPratinjau();
            });
            kotak.appendChild(img);
            kotak.appendChild(hapus);
            wadah.appendChild(kotak);
        });
    }

    el("ul-foto").addEventListener("change", async function() {
        var pesan = "";
        var berkas = Array.prototype.slice.call(this.files);
        this.value = "";
        for (var i = 0; i < berkas.length; i++) {
            var f = berkas[i];
            if (fotoTerpilih.length >= MAKS_FOTO) {
                pesan = "Maksimal " + MAKS_FOTO + " gambar.";
                break;
            }
            if (f.type.indexOf("image/") !== 0) {
                pesan = "File \"" + f.name + "\" bukan gambar.";
                continue;
            }
            if (f.size > MAKS_UKURAN_MB * 1024 * 1024) {
                pesan = "Gambar \"" + f.name + "\" lebih dari " + MAKS_UKURAN_MB + " MB.";
                continue;
            }
            try {
                fotoTerpilih.push(await perkecilGambar(f));
            } catch (e) {
                pesan = "Gambar \"" + f.name + "\" tidak bisa dibaca.";
            }
        }
        el("ul-err-foto").textContent = pesan;
        gambarPratinjau();
    });

    /* ---------- KIRIM ---------- */
    el("ul-form-ulasan").addEventListener("submit", function(e) {
        e.preventDefault();
        var rating = ratingDipilih();
        var isi = el("ul-isi").value.trim();

        el("ul-err-rating").textContent = rating ? "" : "Pilih jumlah bintang dulu.";
        el("ul-err-isi").textContent = isi.length >= 10 ? "" : "Tulis minimal 10 huruf.";
        if (!rating || isi.length < 10) return;

        var ulasan = {
            nama: el("ul-nama").value.trim() || "Pelanggan",
            rating: rating,
            isi: isi,
            foto: fotoTerpilih.slice(),
            tanggal: new Date().toISOString()
        };

        if (!simpanUlasan(ulasan)) {
            el("ul-err-foto").textContent = "Penyimpanan penuh. Coba kurangi jumlah gambar.";
            return;
        }
        el("ul-kartu-form").hidden = true;
        el("ul-kartu-sukses").hidden = false;
        tampilkanDaftar(true);
        window.scrollTo(0, 0);
    });

    el("ul-btn-lagi").addEventListener("click", function() {
        el("ul-form-ulasan").reset();
        fotoTerpilih = [];
        gambarPratinjau();
        el("ul-label-bintang").textContent = "Pilih 1 sampai 5 bintang";
        el("ul-hitung").textContent = "0/500";
        el("ul-kartu-sukses").hidden = true;
        el("ul-kartu-form").hidden = false;
    });

    /* ---------- DAFTAR ULASAN ---------- */
    function buatBintang(jumlah) {
        var ns = "http://www.w3.org/2000/svg";
        var wadah = document.createElement("span");
        wadah.className = "ul-bintang-kecil";
        wadah.setAttribute("aria-label", jumlah + " dari 5 bintang");
        for (var i = 1; i <= 5; i++) {
            var svg = document.createElementNS(ns, "svg");
            if (i <= jumlah) svg.setAttribute("class", "ul-aktif");
            var use = document.createElementNS(ns, "use");
            use.setAttribute("href", "#ul-bintang");
            svg.appendChild(use);
            wadah.appendChild(svg);
        }
        return wadah;
    }

    function tampilkanDaftar(tandaiBaru) {
        var daftar = bacaUlasan();
        var wadah = el("ul-daftar-ulasan");
        wadah.textContent = "";
        if (daftar.length === 0) {
            el("ul-ringkas").textContent = "Belum ada ulasan. Jadilah yang pertama!";
            updatePanah();
            return;
        }
        var total = daftar.reduce(function(a, u) { return a + u.rating; }, 0);
        el("ul-ringkas").textContent = "Rata-rata " + (total / daftar.length).toFixed(1) +
            " dari 5 (" + daftar.length + " ulasan di browser ini)";

        daftar.forEach(function(u, urutan) {
            var item = document.createElement("article");
            item.className = "ul-item";
            if (tandaiBaru && urutan === 0) {
                item.className += " ul-baru";
                var lencana = document.createElement("span");
                lencana.className = "ul-lencana";
                lencana.textContent = "Ulasan Anda";
                item.appendChild(lencana);
            }

            var kepala = document.createElement("div");
            kepala.className = "ul-kepala";
            var nama = document.createElement("span");
            nama.className = "ul-nama";
            nama.textContent = u.nama;
            var tgl = document.createElement("span");
            tgl.className = "ul-tgl";
            tgl.textContent = new Date(u.tanggal).toLocaleDateString("id-ID", {
                day: "numeric", month: "long", year: "numeric"
            });
            kepala.appendChild(nama);
            kepala.appendChild(tgl);

            var isi = document.createElement("p");
            isi.className = "ul-isi";
            isi.textContent = u.isi;

            item.appendChild(kepala);
            item.appendChild(buatBintang(u.rating));
            item.appendChild(isi);

            if (u.foto && u.foto.length) {
                var fotoWadah = document.createElement("div");
                fotoWadah.className = "ul-foto";
                u.foto.forEach(function(src) {
                    var img = document.createElement("img");
                    img.src = src;
                    img.alt = "Foto dari " + u.nama;
                    fotoWadah.appendChild(img);
                });
                item.appendChild(fotoWadah);
            }
            wadah.appendChild(item);
        });
        wadah.scrollLeft = 0;
        el("ul-petunjuk").textContent = daftar.length > 1 ? "Geser ke samping untuk melihat ulasan lainnya" : "";
        updatePanah();
    }

    /* ---------- GESER DAFTAR ---------- */
    function updatePanah() {
        var s = el("ul-daftar-ulasan");
        el("ul-btn-kiri").disabled = s.scrollLeft <= 2;
        el("ul-btn-kanan").disabled = s.scrollLeft + s.clientWidth >= s.scrollWidth - 2;
    }
    function geser(arah) {
        var s = el("ul-daftar-ulasan");
        s.scrollBy({ left: arah * (s.clientWidth * 0.8), behavior: "smooth" });
    }
    el("ul-btn-kiri").addEventListener("click", function() { geser(-1); });
    el("ul-btn-kanan").addEventListener("click", function() { geser(1); });
    el("ul-daftar-ulasan").addEventListener("scroll", updatePanah);
    window.addEventListener("resize", updatePanah);

    tampilkanDaftar();
})();
