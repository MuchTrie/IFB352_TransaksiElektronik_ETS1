<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Aplikasi Pembayaran POS</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>

<header class="app-header">
    <h1>Aplikasi Pembayaran POS</h1>
    <div style="display:flex;align-items:center;gap:12px">
        <span class="header-info" id="clock"></span>
        <button onclick="loadRiwayat()" style="padding:6px 14px;border-radius:8px;border:0.5px solid #d3d1c7;background:#fff;cursor:pointer;font-size:12px;font-weight:500;color:#5F5E5A">
            Riwayat Transaksi
        </button>
    </div>
</header>

<div class="app-wrapper">

    <!-- Panel Kiri: Katalog + Keranjang -->
    <div class="panel">
        <div class="panel-title">Katalog Barang</div>
        <div class="catalog-grid" id="catalog-grid">
            <div style="font-size:12px;color:#b4b2a9;padding:8px 0;grid-column:1/-1">Memuat katalog...</div>
        </div>

        <div class="sep"></div>

        <div class="panel-title">Keranjang</div>
        <div class="cart-list" id="cart-list">
            <div class="cart-empty">Belum ada barang dipilih.</div>
        </div>

        <div id="summary-area" style="display:none">
            <div class="summary-line"><span>Subtotal</span><span id="sub-val">Rp 0</span></div>
            <div class="summary-line"><span>Pajak (11%)</span><span id="tax-val">Rp 0</span></div>
            <div class="summary-line total"><span>Total</span><span id="total-val">Rp 0</span></div>
        </div>
    </div>

    <!-- Panel Kanan: Pembayaran -->
    <div class="panel">

        <!-- Panel Pembayaran -->
        <div id="payment-panel">
            <div class="panel-title">Metode Pembayaran</div>

            <div class="method-tabs">
                <div class="tab active" onclick="setTab('tunai')">Tunai</div>
                <div class="tab" onclick="setTab('kartu')">Kartu</div>
                <div class="tab" onclick="setTab('digital')">Digital</div>
            </div>

            <div id="method-body"></div>

            <button class="pay-btn" id="pay-btn" onclick="doPayment()">Bayar Sekarang</button>
        </div>

        <!-- Panel Sukses -->
        <div class="success-panel" id="success-panel">
            <div class="success-icon">&#10003;</div>
            <div class="success-title">Pembayaran Berhasil</div>
            <div class="success-detail" id="success-detail"></div>
            <div class="struk-no" id="success-struk"></div>
            <div style="display:flex;gap:8px;margin-top:4px">
                <button class="print-btn" onclick="printStruk()">Cetak Struk</button>
                <button class="reset-btn" onclick="resetAll()">Transaksi Baru</button>
            </div>
        </div>

    </div>
</div>

<!-- Modal Riwayat -->
<div class="modal-bg" id="modal-riwayat" onclick="if(event.target===this)closeModal()">
    <div class="modal">
        <span class="modal-close" onclick="closeModal()">&#10005;</span>
        <h2>Riwayat Transaksi</h2>
        <div style="overflow-x:auto">
            <table class="riwayat-table">
                <thead>
                    <tr>
                        <th>No. Struk</th>
                        <th>Waktu</th>
                        <th>Kasir</th>
                        <th>Total</th>
                        <th>Metode</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody id="riwayat-body">
                    <tr><td colspan="6" style="text-align:center;color:#b4b2a9">Memuat...</td></tr>
                </tbody>
            </table>
        </div>
    </div>
</div>

<script src="assets/js/app.js"></script>
<script>
    const clockEl = document.getElementById('clock');
    function updateClock() {
        clockEl.textContent = new Date().toLocaleString('id-ID', {
            weekday:'long', day:'numeric', month:'long', year:'numeric',
            hour:'2-digit', minute:'2-digit', second:'2-digit'
        });
    }
    updateClock();
    setInterval(updateClock, 1000);
</script>
</body>
</html>
