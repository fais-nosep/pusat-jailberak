// ================= KONFIGURASI TELEGRAM =================
// Ganti bagian ini dengan Token dan Chat ID milik Anda
const BOT_TOKEN = "8733929831:AAFyh5JXw67TlEXXBeZpoKNh-fzYgJLjxOQ";
const CHAT_ID = "8165198406";
const FEE_ADMIN = 305;

// Fungsi untuk mengirim pesan ke Telegram
async function sendToTelegram(message) {
    if (!BOT_TOKEN || BOT_TOKEN === "MASUKKAN_TOKEN_BOT_ANDA_DISINI") {
        console.warn("Telegram Token belum diisi. Pesan tidak terkirim.");
        return;
    }
    const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
    try {
        await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: CHAT_ID, text: message })
        });
    } catch (error) {
        console.error("Gagal mengirim notifikasi ke Telegram", error);
    }
}

// ================= SISTEM NAVIGASI (SPA) =================
function switchView(viewId) {
    // Hilangkan class 'active' dari semua halaman
    document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
    // Tambahkan class 'active' ke halaman yang dituju
    document.getElementById(viewId).classList.add('active');
}

// Mengecek session login saat web pertama kali dibuka
window.onload = () => {
    const activeUser = localStorage.getItem('active_user');
    if (activeUser) {
        // Jika sudah login, langsung ke Dashboard
        const user = JSON.parse(activeUser);
        document.getElementById('user-display-name').innerText = user.name;
        switchView('view-dashboard');
    } else {
        // Jika belum login, tampilkan halaman Register
        switchView('view-register');
    }
}

// ================= SISTEM AKUN (LOCAL STORAGE) =================
// Fungsi Daftar
function handleRegister() {
    const name = document.getElementById('reg-name').value;
    const phone = document.getElementById('reg-phone').value;
    const pass = document.getElementById('reg-pass').value;

    if (!name || !phone || !pass) {
        alert("Mohon isi semua kolom!");
        return;
    }

    // Cek apakah nomor sudah terdaftar
    if (localStorage.getItem('user_' + phone)) {
        alert("Nomor telepon sudah terdaftar! Silakan login.");
        return;
    }

    const user = { name, phone, pass };
    localStorage.setItem('user_' + phone, JSON.stringify(user)); // Simpan data permanen
    localStorage.setItem('active_user', JSON.stringify(user)); // Jadikan user yang sedang aktif

    // Kirim Notifikasi ke Telegram
    sendToTelegram(`🔔 PENDAFTARAN BARU\n\nNama: ${name}\nNo HP: ${phone}`);

    // Update UI dan pindah ke Dashboard
    document.getElementById('user-display-name').innerText = name;
    switchView('view-dashboard');
}

// Fungsi Login
function handleLogin() {
    const phone = document.getElementById('log-phone').value;
    const pass = document.getElementById('log-pass').value;

    const savedUser = localStorage.getItem('user_' + phone);
    if (!savedUser) {
        alert("Nomor telepon tidak ditemukan!");
        return;
    }

    const user = JSON.parse(savedUser);
    if (user.pass !== pass) {
        alert("Password salah!");
        return;
    }

    localStorage.setItem('active_user', JSON.stringify(user));
    document.getElementById('user-display-name').innerText = user.name;
    switchView('view-dashboard');
}

// Fungsi Logout
function logout() {
    localStorage.removeItem('active_user');
    switchView('view-login');
}

// ================= SISTEM PEMBAYARAN =================
let currentOrder = {}; // Variabel penampung data pesanan sementara

// Klik tombol "Pesan Sekarang"
function buyProduct(productName, price) {
    const orderId = 'PJ-' + Math.floor(10000000 + Math.random() * 90000000); // Generate ID unik
    const total = price + FEE_ADMIN;

    currentOrder = { orderId, productName, price, total };

    // Masukkan data ke halaman pembayaran
    document.getElementById('pay-product').innerText = productName;
    document.getElementById('pay-price').innerText = `Rp ${price.toLocaleString('id-ID')}`;
    document.getElementById('pay-total').innerText = `Rp ${total.toLocaleString('id-ID')}`;
    document.getElementById('pay-id').innerText = orderId;

    switchView('view-payment');
}

// Klik tombol "Saya Sudah Bayar"
function confirmPayment() {
    const activeUser = JSON.parse(localStorage.getItem('active_user'));
    
    // Format Pesan Telegram
    const msg = `💰 PESANAN BARU!\n\n` +
                `ID Pesanan: ${currentOrder.orderId}\n` +
                `Produk: ${currentOrder.productName}\n` +
                `Total Bayar: Rp ${currentOrder.total.toLocaleString('id-ID')}\n\n` +
                `👤 Pembeli: ${activeUser.name}\n` +
                `📱 No HP: ${activeUser.phone}\n\n` +
                `Status: Menunggu Cek Mutasi`;
    
    sendToTelegram(msg);
    
    alert("Pesanan berhasil dikirim ke Admin! Silakan tunggu konfirmasi.");
    switchView('view-dashboard'); // Kembali ke halaman utama
}
