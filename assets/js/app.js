const TAX_RATE = 0.11;
let cart = {};
let currentTab = 'tunai';
let cashPaid = 0;
let cardType = 'debit';
let digitalWallet = '';
let lastTransaksi = null;

const fmt = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');

// ---- Load katalog ----
async function loadKatalog() {
    const res = await fetch('api/get_barang.php');
    const data = await res.json();
    const grid = document.getElementById('catalog-grid');
    grid.innerHTML = data.map(b => `
        <div class="cat-item ${b.stok <= 0 ? 'habis' : ''}" 
             onclick="${b.stok > 0 ? `addToCart(${b.id_barang},'${b.nama_barang.replace(/'/g,"\\'")}',${b.harga_jual},${b.stok})` : ''}"
             title="${b.stok <= 0 ? 'Stok habis' : 'Stok: '+b.stok}">
            <div class="cname">${b.nama_barang}</div>
            <div class="cprice">${fmt(b.harga_jual)}</div>
            <div class="cstok">Stok: ${b.stok}</div>
        </div>`).join('');
}

// ---- Keranjang ----
function addToCart(id, nama, harga, stok) {
    if (cart[id]) {
        if (cart[id].qty >= stok) { alert('Stok tidak mencukupi'); return; }
        cart[id].qty++;
    } else {
        cart[id] = { id, nama, harga, stok, qty: 1 };
    }
    renderCart();
}

function changeQty(id, delta) {
    if (!cart[id]) return;
    cart[id].qty += delta;
    if (cart[id].qty <= 0) delete cart[id];
    renderCart();
}

function getTotal() {
    const sub = Object.values(cart).reduce((s, i) => s + i.harga * i.qty, 0);
    const tax = sub * TAX_RATE;
    return { sub, tax, total: sub + tax };
}

function renderCart() {
    const list = document.getElementById('cart-list');
    const sumArea = document.getElementById('summary-area');
    const keys = Object.keys(cart);

    if (keys.length === 0) {
        list.innerHTML = '<div class="cart-empty">Belum ada barang dipilih.</div>';
        sumArea.style.display = 'none';
        document.getElementById('pay-btn').disabled = true;
        if (currentTab === 'tunai') renderTunai();
        return;
    }

    list.innerHTML = keys.map(id => {
        const i = cart[id];
        return `<div class="item-row">
            <div class="iname">${i.nama}</div>
            <button class="qty-btn" onclick="changeQty(${id},-1)">−</button>
            <span class="qty">${i.qty}</span>
            <button class="qty-btn" onclick="changeQty(${id},1)">+</button>
            <div class="iprice">${fmt(i.harga * i.qty)}</div>
            <span class="idel" onclick="changeQty(${id},-999)">✕</span>
        </div>`;
    }).join('');

    const { sub, tax, total } = getTotal();
    document.getElementById('sub-val').textContent = fmt(sub);
    document.getElementById('tax-val').textContent = fmt(tax);
    document.getElementById('total-val').textContent = fmt(total);
    sumArea.style.display = 'block';
    document.getElementById('pay-btn').disabled = false;
    if (currentTab === 'tunai') renderTunai();
}

// ---- Tabs ----
function setTab(t) {
    currentTab = t;
    document.querySelectorAll('.tab').forEach((el, i) => {
        el.classList.toggle('active', ['tunai', 'kartu', 'digital'][i] === t);
    });
    renderMethodBody();
}

function renderMethodBody() {
    if (currentTab === 'tunai') renderTunai();
    else if (currentTab === 'kartu') renderKartu();
    else renderDigital();
}

// ---- Tunai ----
const denoms = [
    { label: 'Rp 100', val: 100, coin: true },
    { label: 'Rp 200', val: 200, coin: true },
    { label: 'Rp 500', val: 500, coin: true },
    { label: 'Rp 1.000', val: 1000, coin: true },
    { label: 'Rp 2.000', val: 2000 },
    { label: 'Rp 5.000', val: 5000 },
    { label: 'Rp 10.000', val: 10000 },
    { label: 'Rp 20.000', val: 20000 },
    { label: 'Rp 50.000', val: 50000 },
    { label: 'Rp 100.000', val: 100000 },
];

function renderTunai() {
    const { total } = getTotal();
    const kem = cashPaid - total;
    document.getElementById('method-body').innerHTML = `
        <div class="denom-grid">
            ${denoms.map(d => `<div class="denom${d.coin ? ' coin' : ''}" onclick="addDenom(${d.val})">${d.label}</div>`).join('')}
        </div>
        <div class="cash-row">
            <label>Dibayar</label>
            <input type="number" id="cash-input" value="${cashPaid || ''}" placeholder="0"
                oninput="cashPaid=parseInt(this.value)||0;renderTunai()">
        </div>
        <div class="kembalian-box">
            <span class="label">Kembalian</span>
            <span class="val ${kem < 0 ? 'kurang' : ''}">${fmt(Math.max(kem, 0))}</span>
        </div>`;
}

function addDenom(val) {
    cashPaid += val;
    renderTunai();
}

// ---- Kartu ----
function renderKartu() {
    document.getElementById('method-body').innerHTML = `
        <div class="card-type-row">
            <div class="chip ${cardType === 'debit' ? 'active' : ''}" onclick="cardType='debit';renderKartu()">Debit</div>
            <div class="chip ${cardType === 'kredit' ? 'active' : ''}" onclick="cardType='kredit';renderKartu()">Kredit</div>
        </div>
        <div class="card-form">
            <div class="field"><label>Nomor Kartu</label>
                <input id="card-no" maxlength="19" placeholder="•••• •••• •••• ••••" oninput="fmtCard(this)"></div>
            <div class="row2">
                <div class="field"><label>Masa Berlaku</label>
                    <input id="card-exp" maxlength="5" placeholder="MM/YY" oninput="fmtExp(this)"></div>
                <div class="field"><label>CVV</label>
                    <input id="card-cvv" maxlength="3" placeholder="•••" type="password"></div>
            </div>
            <div class="field"><label>Nama Pemegang</label>
                <input id="card-name" placeholder="Nama di kartu"></div>
            ${cardType === 'kredit' ? '<div class="info-tip">Cicilan tersedia: 3x, 6x, atau 12x bulan tanpa bunga.</div>' : ''}
        </div>`;
}

function fmtCard(el) {
    let v = el.value.replace(/\D/g, '').substring(0, 16);
    el.value = v.replace(/(.{4})/g, '$1 ').trim();
}
function fmtExp(el) {
    let v = el.value.replace(/\D/g, '');
    if (v.length >= 2) v = v.substring(0, 2) + '/' + v.substring(2, 4);
    el.value = v;
}

// ---- Digital ----
const wallets = [
    { id: 'gopay', name: 'GoPay' },
    { id: 'ovo', name: 'OVO' },
    { id: 'dana', name: 'DANA' },
    { id: 'shopeepay', name: 'ShopeePay' },
    { id: 'qris', name: 'QRIS' },
    { id: 'linkaja', name: 'LinkAja' },
];

function renderDigital() {
    const { total } = getTotal();
    const qrSVG = `<svg width="80" height="80" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
        <rect width="80" height="80" fill="#fff"/>
        <rect x="5" y="5" width="28" height="28" rx="3" fill="none" stroke="#2c2c2a" stroke-width="2.5"/>
        <rect x="11" y="11" width="16" height="16" rx="1" fill="#2c2c2a"/>
        <rect x="47" y="5" width="28" height="28" rx="3" fill="none" stroke="#2c2c2a" stroke-width="2.5"/>
        <rect x="53" y="11" width="16" height="16" rx="1" fill="#2c2c2a"/>
        <rect x="5" y="47" width="28" height="28" rx="3" fill="none" stroke="#2c2c2a" stroke-width="2.5"/>
        <rect x="11" y="53" width="16" height="16" rx="1" fill="#2c2c2a"/>
        <rect x="40" y="40" width="6" height="6" fill="#2c2c2a"/>
        <rect x="50" y="40" width="6" height="6" fill="#2c2c2a"/>
        <rect x="60" y="40" width="6" height="6" fill="#2c2c2a"/>
        <rect x="70" y="40" width="6" height="6" fill="#2c2c2a"/>
        <rect x="40" y="50" width="6" height="6" fill="#2c2c2a"/>
        <rect x="60" y="50" width="6" height="6" fill="#2c2c2a"/>
        <rect x="40" y="60" width="6" height="6" fill="#2c2c2a"/>
        <rect x="50" y="60" width="6" height="6" fill="#2c2c2a"/>
        <rect x="60" y="60" width="6" height="6" fill="#2c2c2a"/>
        <rect x="70" y="60" width="6" height="6" fill="#2c2c2a"/>
        <rect x="40" y="70" width="6" height="6" fill="#2c2c2a"/>
        <rect x="70" y="70" width="6" height="6" fill="#2c2c2a"/>
    </svg>`;

    document.getElementById('method-body').innerHTML = `
        <div class="digital-grid">
            ${wallets.map(w => `<div class="dw${digitalWallet === w.id ? ' active' : ''}"
                onclick="digitalWallet='${w.id}';renderDigital()">${w.name}</div>`).join('')}
        </div>
        ${digitalWallet ? `
        <div class="qr-wrap">
            ${qrSVG}
            <div class="qr-label">Scan dengan <strong>${wallets.find(w => w.id === digitalWallet)?.name}</strong></div>
            <div class="qr-total">${fmt(total)}</div>
        </div>` : '<div style="font-size:12px;color:#b4b2a9;padding:8px 0;">Pilih dompet digital di atas.</div>'}`;
}

// ---- Bayar ----
async function doPayment() {
    const { sub, tax, total } = getTotal();
    const items = Object.keys(cart).map(id => ({
        id_barang: cart[id].id,
        nama_barang: cart[id].nama,
        jumlah: cart[id].qty,
        harga_satuan: cart[id].harga
    }));

    if (items.length === 0) return;

    if (currentTab === 'tunai' && cashPaid < total) {
        alert('Jumlah uang kurang dari total tagihan!'); return;
    }
    if (currentTab === 'digital' && !digitalWallet) {
        alert('Pilih dompet digital terlebih dahulu!'); return;
    }

    let metode = currentTab === 'tunai' ? 'tunai'
        : currentTab === 'kartu' ? (cardType === 'debit' ? 'kartu_debit' : 'kartu_kredit')
        : digitalWallet;

    const payload = {
        id_pengguna: 1,
        subtotal: sub,
        pajak: tax,
        total,
        metode_bayar: metode,
        jumlah_bayar: currentTab === 'tunai' ? cashPaid : total,
        kembalian: currentTab === 'tunai' ? cashPaid - total : 0,
        items
    };

    const btn = document.getElementById('pay-btn');
    btn.disabled = true;
    btn.textContent = 'Memproses...';

    try {
        const res = await fetch('api/simpan_transaksi.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (data.success) {
            lastTransaksi = { ...payload, no_struk: data.no_struk, id: data.id_transaksi };
            showSuccess(data.no_struk, metode, total);
            loadKatalog();
        } else {
            alert('Gagal: ' + data.message);
            btn.disabled = false;
            btn.textContent = 'Bayar Sekarang';
        }
    } catch (e) {
        alert('Terjadi kesalahan koneksi');
        btn.disabled = false;
        btn.textContent = 'Bayar Sekarang';
    }
}

function showSuccess(noStruk, metode, total) {
    document.getElementById('payment-panel').style.display = 'none';
    const sp = document.getElementById('success-panel');
    sp.classList.add('show');

    let detail = '';
    if (metode === 'tunai') detail = `Tunai ${fmt(cashPaid)} &middot; Kembalian ${fmt(cashPaid - total)}`;
    else if (metode === 'kartu_debit') detail = 'Kartu Debit';
    else if (metode === 'kartu_kredit') detail = 'Kartu Kredit';
    else detail = wallets.find(w => w.id === metode)?.name || metode;

    document.getElementById('success-detail').innerHTML = detail;
    document.getElementById('success-struk').textContent = 'No. Struk: ' + noStruk;
}

function resetAll() {
    cart = {}; cashPaid = 0; currentTab = 'tunai'; digitalWallet = ''; cardType = 'debit';
    document.getElementById('payment-panel').style.display = 'block';
    document.getElementById('success-panel').classList.remove('show');
    document.getElementById('pay-btn').disabled = true;
    document.getElementById('pay-btn').textContent = 'Bayar Sekarang';
    renderCart();
    setTab('tunai');
}

// ---- Riwayat ----
async function loadRiwayat() {
    const res = await fetch('api/get_riwayat.php');
    const data = await res.json();
    const tbody = document.getElementById('riwayat-body');
    tbody.innerHTML = data.map(r => `
        <tr>
            <td>${r.no_struk}</td>
            <td>${r.waktu_transaksi}</td>
            <td>${r.kasir}</td>
            <td>${fmt(r.total)}</td>
            <td>${r.metode_bayar.replace('_', ' ')}</td>
            <td><span class="badge badge-${r.status_bayar}">${r.status_bayar}</span></td>
        </tr>`).join('') || '<tr><td colspan="6" style="text-align:center;color:#b4b2a9">Belum ada transaksi</td></tr>';
    document.getElementById('modal-riwayat').classList.add('show');
}

function closeModal() {
    document.getElementById('modal-riwayat').classList.remove('show');
}

function printStruk() {
    if (!lastTransaksi) return;
    const { sub, tax, total, no_struk, metode_bayar, jumlah_bayar, kembalian } = lastTransaksi;
    const itemsHtml = lastTransaksi.items.map(i =>
        `<div style="display:flex;justify-content:space-between">
            <span>${i.nama_barang} x${i.jumlah}</span>
            <span>${fmt(i.harga_satuan * i.jumlah)}</span>
        </div>`).join('');
    const w = window.open('', '_blank', 'width=300,height=500');
    w.document.write(`<html><body style="font-family:monospace;font-size:11px;padding:10px;width:260px">
        <div style="text-align:center;font-weight:bold;font-size:13px">TOKO POS</div>
        <div style="text-align:center;font-size:10px;color:#888">Sistem Pembayaran Multi-Metode</div>
        <hr style="border:0.5px dashed #ccc;margin:6px 0">
        <div>No. Struk: <strong>${no_struk}</strong></div>
        <div>Tanggal: ${new Date().toLocaleString('id-ID')}</div>
        <hr style="border:0.5px dashed #ccc;margin:6px 0">
        ${itemsHtml}
        <hr style="border:0.5px dashed #ccc;margin:6px 0">
        <div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>${fmt(sub)}</span></div>
        <div style="display:flex;justify-content:space-between"><span>Pajak (11%)</span><span>${fmt(tax)}</span></div>
        <div style="display:flex;justify-content:space-between;font-weight:bold"><span>Total</span><span>${fmt(total)}</span></div>
        <hr style="border:0.5px dashed #ccc;margin:6px 0">
        <div>Metode: ${metode_bayar.replace('_', ' ')}</div>
        ${metode_bayar === 'tunai' ? `<div>Dibayar: ${fmt(jumlah_bayar)}</div><div>Kembalian: ${fmt(kembalian)}</div>` : ''}
        <hr style="border:0.5px dashed #ccc;margin:6px 0">
        <div style="text-align:center;font-size:10px">Terima kasih atas kunjungan Anda!</div>
        <script>window.print();window.close();<\/script>
    </body></html>`);
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
    loadKatalog();
    renderMethodBody();
    document.getElementById('pay-btn').disabled = true;
});
