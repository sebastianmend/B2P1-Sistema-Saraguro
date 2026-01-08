const API_URL = 'http://localhost:3000/api';

// Navigation
/**
 * Switches the visible section of the application.
 * @param {string} id - The ID of the section to show.
 */
function showSection(id) {
    document.querySelectorAll('main section').forEach(s => s.style.display = 'none');
    document.getElementById(id).style.display = 'block';
    if (id === 'products') loadProducts();
    if (id === 'orders') { loadOrders(); loadProductSelects(); }
    if (id === 'events') loadEvents();
    if (id === 'highlighted-view') loadHighlighted();
}

// --- PRODUCTS ---
/**
 * Loads and displays all products.
 */
async function loadProducts() {
    const res = await fetch(`${API_URL}/products`);
    const products = await res.json();
    const div = document.getElementById('product-list');
    div.innerHTML = products.map(p => `
        <div class="card ${p.is_highlighted ? 'highlight' : ''}">
            <strong>${p.type}</strong> - ${p.design} (${p.artisan}) <br>
            Precio: $${p.price} | Stock: ${p.stock} <br>
            ${p.is_highlighted ? '🌟 Destacado' : ''}
            <button onclick="toggleHighlight(${p.id}, ${!p.is_highlighted})">${p.is_highlighted ? 'Quitar Destacado' : 'Destacar'}</button>
        </div>
    `).join('');
}

async function createProduct(e) {
    e.preventDefault();
    const data = {
        type: document.getElementById('prod-type').value,
        design: document.getElementById('prod-design').value,
        materials: document.getElementById('prod-materials').value,
        price: parseFloat(document.getElementById('prod-price').value),
        stock: parseInt(document.getElementById('prod-stock').value),
        artisan: document.getElementById('prod-artisan').value,
        is_highlighted: document.getElementById('prod-highlight').checked
    };
    await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    e.target.reset();
    loadProducts();
}

async function toggleHighlight(id, status) {
    await fetch(`${API_URL}/products/${id}/highlight`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_highlighted: status })
    });
    loadProducts();
}

async function loadHighlighted() {
    const res = await fetch(`${API_URL}/products/highlighted`);
    const products = await res.json();
    const div = document.getElementById('highlighted-list');
    div.innerHTML = products.map(p => `
        <div class="card highlight">
            <strong>${p.type}</strong> - ${p.design} <br>
            Precio: $${p.price}
        </div>
    `).join('');
}

// --- ORDERS ---
async function loadOrders() {
    const res = await fetch(`${API_URL}/orders`);
    const orders = await res.json();
    const div = document.getElementById('order-list');
    div.innerHTML = orders.map(o => `
        <div class="card">
            <strong>Order #${o.id}</strong> - ${o.customer_name} (${o.customer_type})<br>
            Total: $${o.total_amount} | Pago: ${o.payment_method}<br>
            Status: <span class="status-${o.status}">${o.status}</span>
            <br>
            ${o.status !== 'entregado' ? `
                <button onclick="updateStatus(${o.id}, 'enviado')">Marcar Enviado</button>
                <button onclick="updateStatus(${o.id}, 'entregado')">Marcar Entregado</button>
            ` : ''}
        </div>
    `).join('');
}

async function createOrder(e) {
    e.preventDefault();
    const items = [];
    document.querySelectorAll('.item-row').forEach(row => {
        const prodId = row.querySelector('.item-product-select').value;
        const qty = row.querySelector('.item-quantity').value;
        if (prodId && qty) items.push({ productId: parseInt(prodId), quantity: parseInt(qty) });
    });

    const data = {
        customer_name: document.getElementById('ord-customer').value,
        customer_type: document.getElementById('ord-type').value,
        payment_method: document.getElementById('ord-payment').value,
        items: items
    };

    const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (res.ok) {
        alert('Pedido Creado!');
        e.target.reset();
        document.getElementById('order-items-input').innerHTML = '';
        addOrderItemRow(); // Reset items
        loadOrders();
    } else {
        const err = await res.json();
        alert('Error: ' + err.error);
    }
}

async function updateStatus(id, status) {
    await fetch(`${API_URL}/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
    });
    loadOrders();
}

async function loadProductSelects() {
    const res = await fetch(`${API_URL}/products`);
    const products = await res.json();
    const options = products.map(p => `<option value="${p.id}">${p.type} - ${p.design} ($${p.price}) (Stock: ${p.stock})</option>`).join('');
    document.querySelectorAll('.item-product-select').forEach(sel => sel.innerHTML = options);
    window.productOptions = options; // Cache for new rows
}

function addOrderItemRow() {
    const div = document.createElement('div');
    div.className = 'item-row';
    div.innerHTML = `
        <select class="item-product-select" required>${window.productOptions || ''}</select>
        <input type="number" class="item-quantity" placeholder="Cant" min="1" value="1" required>
    `;
    document.getElementById('order-items-input').appendChild(div);
}

// --- EVENTS ---
async function loadEvents() {
    const res = await fetch(`${API_URL}/events`);
    const events = await res.json();
    const div = document.getElementById('event-list');
    div.innerHTML = events.map(e => `
        <div class="card">
            <strong>${e.name}</strong> - ${e.date}<br>
            ${e.location || ''}<br>
            ${e.description || ''}
        </div>
    `).join('');
}

async function createEvent(e) {
    e.preventDefault();
    const data = {
        name: document.getElementById('evt-name').value,
        date: document.getElementById('evt-date').value,
        location: document.getElementById('evt-location').value,
        description: document.getElementById('evt-desc').value
    };
    const res = await fetch(`${API_URL}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (res.ok) {
        e.target.reset();
        loadEvents();
    } else {
        const err = await res.json();
        alert('Error: ' + err.error);
    }
}

// Initial Load
document.getElementById('product-form').onsubmit = createProduct;
document.getElementById('order-form').onsubmit = createOrder;
document.getElementById('event-form').onsubmit = createEvent;
loadProducts();
window.productOptions = '';
loadProductSelects(); // Preload options
