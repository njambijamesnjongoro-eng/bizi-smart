import { formatKES } from './data.js';

export function renderPOS(store) {
  const products = store.getProducts();
  const categories = store.getCategories();
  return `
    <div class="pos-layout">
      <div class="pos-products">
        <div class="flex-between mb-md">
          <input type="text" class="form-control" id="posSearch" placeholder="Search products..." style="max-width:300px">
          <div class="flex gap-sm">
            <select class="form-control" id="posCatFilter" style="width:auto">
              <option value="">All Categories</option>
              ${categories.map(c => `<option>${c}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="product-grid" id="posProductGrid">
          ${products.map(p => `
            <div class="product-card" data-id="${p.id}">
              <div class="p-icon">📦</div>
              <div class="p-name">${p.name}</div>
              <div class="p-price">${formatKES(p.price)}</div>
              <div class="p-stock">Stock: ${p.stock}</div>
            </div>`).join('')}
        </div>
      </div>
      <div class="pos-cart">
        <div class="cart-header"><h3>🛒 Current Sale</h3></div>
        <div class="cart-items" id="cartItems">
          <div class="empty-state"><div class="empty-icon">🛒</div><p>Cart is empty</p></div>
        </div>
        <div class="cart-summary" id="cartSummary">
          <div class="summary-row"><span>Subtotal</span><span id="cartSubtotal">KES 0</span></div>
          <div class="summary-row"><span>Tax (16% VAT)</span><span id="cartTax">KES 0</span></div>
          <div class="summary-row total"><span>Total</span><span id="cartTotal">KES 0</span></div>
        </div>
        <div class="cart-actions">
          <button class="pay-btn pay-mpesa" id="payMpesa" disabled>📱 Pay with M-Pesa</button>
          <button class="pay-btn pay-cash" id="payCash" disabled>💵 Pay with Cash</button>
          <button class="btn btn-outline btn-sm" id="clearCart" style="text-align:center;justify-content:center">Clear Cart</button>
        </div>
      </div>
    </div>`;
}

export function initPOS(store, area) {
  const grid = area.querySelector('#posProductGrid');
  const search = area.querySelector('#posSearch');
  const catFilter = area.querySelector('#posCatFilter');

  function updateCart() {
    const items = area.querySelector('#cartItems');
    if (store.cart.length === 0) {
      items.innerHTML = '<div class="empty-state"><div class="empty-icon">🛒</div><p>Cart is empty</p></div>';
    } else {
      items.innerHTML = store.cart.map(ci => {
        const p = store.getProduct(ci.productId);
        return `<div class="cart-item">
          <div class="ci-info"><div class="ci-name">${p.name}</div><div class="ci-price">${formatKES(p.price)} each</div></div>
          <div class="ci-qty">
            <button onclick="window._cartQty(${ci.productId},-1)">−</button>
            <span>${ci.qty}</span>
            <button onclick="window._cartQty(${ci.productId},1)">+</button>
          </div>
          <div class="ci-total">${formatKES(p.price * ci.qty)}</div>
        </div>`;
      }).join('');
    }
    const subtotal = store.getCartTotal();
    const tax = Math.round(subtotal * 0.16);
    const total = subtotal + tax;
    area.querySelector('#cartSubtotal').textContent = formatKES(subtotal);
    area.querySelector('#cartTax').textContent = formatKES(tax);
    area.querySelector('#cartTotal').textContent = formatKES(total);
    area.querySelector('#payMpesa').disabled = store.cart.length === 0;
    area.querySelector('#payCash').disabled = store.cart.length === 0;
  }

  window._cartQty = (id, delta) => {
    const item = store.cart.find(c => c.productId === id);
    if (item) store.updateCartQty(id, item.qty + delta);
    updateCart();
  };

  grid.addEventListener('click', e => {
    const card = e.target.closest('.product-card');
    if (card) { store.addToCart(Number(card.dataset.id)); updateCart(); }
  });

  function completeSale(method) {
    if (store.cart.length === 0) return;
    const total = store.getCartTotal();
    const sale = {
      items: store.cart.map(c => ({ productId: c.productId, qty: c.qty })),
      total, payment: method,
      mpesaRef: method === 'mpesa' ? 'SHK' + Math.random().toString(36).slice(2, 10).toUpperCase() : null
    };
    store.addSale(sale);
    store.clearCart();
    updateCart();
    filterProducts();
    window.showToast(`Sale completed! ${formatKES(total)} via ${method === 'mpesa' ? 'M-Pesa' : 'Cash'}`, 'success');
  }

  area.querySelector('#payMpesa').addEventListener('click', () => completeSale('mpesa'));
  area.querySelector('#payCash').addEventListener('click', () => completeSale('cash'));
  area.querySelector('#clearCart').addEventListener('click', () => { store.clearCart(); updateCart(); });

  function filterProducts() {
    const q = search.value.toLowerCase();
    const cat = catFilter.value;
    const filtered = store.getProducts().filter(p =>
      (p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)) &&
      (!cat || p.category === cat)
    );
    grid.innerHTML = filtered.map(p => `
      <div class="product-card" data-id="${p.id}">
        <div class="p-icon">📦</div><div class="p-name">${p.name}</div>
        <div class="p-price">${formatKES(p.price)}</div><div class="p-stock">Stock: ${p.stock}</div>
      </div>`).join('') || '<div class="empty-state">No products found</div>';
  }
  search.addEventListener('input', filterProducts);
  catFilter.addEventListener('change', filterProducts);
  updateCart();
}
