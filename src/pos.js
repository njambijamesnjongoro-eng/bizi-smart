import { formatKES } from './data.js';

function renderProductGrid(products) {
  return products.map(product => `
    <div class="product-card" data-id="${product.id}">
      <div class="p-icon">INV</div>
      <div class="p-name">${product.name}</div>
      <div class="p-price">${formatKES(product.price)}</div>
      <div class="p-stock">Stock: ${product.stock}</div>
    </div>
  `).join('') || '<div class="empty-state">No products found.</div>';
}

export function renderPOS(store) {
  const products = store.getProducts();
  const categories = store.getCategories();
  const creditSummary = store.getCreditSummary();

  return `
    <div class="pos-layout">
      <div class="pos-products">
        <div class="flex-between mb-md">
          <input type="text" class="form-control" id="posSearch" placeholder="Search products..." style="max-width:300px">
          <div class="flex gap-sm">
            <select class="form-control" id="posCatFilter" style="width:auto">
              <option value="">All Categories</option>
              ${categories.map(category => `<option>${category}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-3 mb-lg">
          <div class="card">
            <div class="stat-value">${store.getCustomers().length}</div>
            <div class="stat-label">Credit Customers</div>
          </div>
          <div class="card">
            <div class="stat-value">${formatKES(creditSummary.outstanding)}</div>
            <div class="stat-label">Outstanding Debt</div>
          </div>
          <div class="card">
            <div class="stat-value">${creditSummary.overdueBalance ? formatKES(creditSummary.overdueBalance) : 'Clear'}</div>
            <div class="stat-label">Overdue Exposure</div>
          </div>
        </div>
        <div class="product-grid" id="posProductGrid">${renderProductGrid(products)}</div>
      </div>

      <div class="pos-cart">
        <div class="cart-header">
          <h3>Current Sale</h3>
          <p class="text-muted" style="margin-top:6px">Cash, M-Pesa, or pay later on approved customer credit.</p>
        </div>
        <div class="cart-items" id="cartItems">
          <div class="empty-state"><div class="empty-icon">Cart</div><p>Cart is empty</p></div>
        </div>
        <div class="cart-summary" id="cartSummary">
          <div class="summary-row"><span>Subtotal</span><span id="cartSubtotal">KES 0</span></div>
          <div class="summary-row"><span>Tax (16% VAT)</span><span id="cartTax">KES 0</span></div>
          <div class="summary-row total"><span>Total</span><span id="cartTotal">KES 0</span></div>
        </div>
        <div class="cart-actions">
          <button class="pay-btn pay-mpesa" id="payMpesa" disabled>Pay with M-Pesa</button>
          <button class="pay-btn pay-cash" id="payCash" disabled>Pay with Cash</button>
          <button class="pay-btn pay-credit" id="payCredit" disabled>Pay Later / Credit</button>
          <button class="btn btn-outline btn-sm" id="clearCart" style="text-align:center;justify-content:center">Clear Cart</button>
        </div>
      </div>
    </div>
  `;
}

export function initPOS(store, area) {
  const grid = area.querySelector('#posProductGrid');
  const search = area.querySelector('#posSearch');
  const catFilter = area.querySelector('#posCatFilter');

  function getCartMetrics() {
    const subtotal = store.getCartTotal();
    const tax = Math.round(subtotal * 0.16);
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }

  function updateCart() {
    const items = area.querySelector('#cartItems');
    if (!store.cart.length) {
      items.innerHTML = '<div class="empty-state"><div class="empty-icon">Cart</div><p>Cart is empty</p></div>';
    } else {
      items.innerHTML = store.cart.map(entry => {
        const product = store.getProduct(entry.productId);
        return `
          <div class="cart-item">
            <div class="ci-info">
              <div class="ci-name">${product.name}</div>
              <div class="ci-price">${formatKES(product.price)} each</div>
            </div>
            <div class="ci-qty">
              <button onclick="window._cartQty(${entry.productId}, -1)">-</button>
              <span>${entry.qty}</span>
              <button onclick="window._cartQty(${entry.productId}, 1)">+</button>
            </div>
            <div class="ci-total">${formatKES(product.price * entry.qty)}</div>
          </div>
        `;
      }).join('');
    }

    const { subtotal, tax, total } = getCartMetrics();
    area.querySelector('#cartSubtotal').textContent = formatKES(subtotal);
    area.querySelector('#cartTax').textContent = formatKES(tax);
    area.querySelector('#cartTotal').textContent = formatKES(total);
    ['#payMpesa', '#payCash', '#payCredit'].forEach(selector => {
      area.querySelector(selector).disabled = !store.cart.length;
    });
  }

  function filterProducts() {
    const query = search.value.toLowerCase();
    const category = catFilter.value;
    const filtered = store.getProducts().filter(product =>
      (product.name.toLowerCase().includes(query) || product.sku.toLowerCase().includes(query))
      && (!category || product.category === category)
    );
    grid.innerHTML = renderProductGrid(filtered);
  }

  function completeSale(method, extra = {}) {
    if (!store.cart.length) return;

    const { subtotal, tax, total } = getCartMetrics();
    const sale = {
      items: store.cart.map(entry => ({ productId: entry.productId, qty: entry.qty })),
      subtotal,
      tax,
      total,
      payment: method,
      ...extra,
    };

    store.addSale(sale);
    store.clearCart();
    updateCart();
    filterProducts();
    window.showToast(`Sale completed: ${formatKES(total)} via ${method === 'credit' ? 'customer credit' : method}.`, 'success');
    window.syncShell();
  }

  function openCreditCheckout() {
    const customers = store.getCustomers();
    const { total } = getCartMetrics();

    if (!customers.length) {
      window.showToast('Create a customer profile first before using Pay Later.', 'error');
      return;
    }

    window.showModal(
      'Record Credit Sale',
      `
        <div class="form-group">
          <label>Customer account</label>
          <select class="form-control" id="creditCustomer">
            ${customers.map(customer => `
              <option value="${customer.id}">
                ${customer.fullName} . Limit ${formatKES(customer.creditLimit)} . Balance ${formatKES(customer.currentBalance)}
              </option>
            `).join('')}
          </select>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Total due</label>
            <input class="form-control" value="${formatKES(total)}" disabled>
          </div>
          <div class="form-group">
            <label>Due date</label>
            <input type="date" class="form-control" id="creditDueDate" value="${new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10)}">
          </div>
        </div>
        <div class="form-group">
          <label>Cashier note</label>
          <input class="form-control" id="creditNote" placeholder="Optional note for collections follow-up">
        </div>
      `,
      `
        <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" id="confirmCreditSale">Save Credit Sale</button>
      `,
    );

    setTimeout(() => {
      document.getElementById('confirmCreditSale')?.addEventListener('click', () => {
        const customerId = Number(document.getElementById('creditCustomer').value);
        const dueDate = document.getElementById('creditDueDate').value;
        const customer = store.getCustomer(customerId);

        if (!customer || !dueDate) {
          window.showToast('Customer and due date are required.', 'error');
          return;
        }

        if (customer.currentBalance + total > customer.creditLimit) {
          window.showToast('This sale exceeds the customer credit limit.', 'error');
          return;
        }

        completeSale('credit', {
          customerId,
          dueDate,
          note: document.getElementById('creditNote').value.trim(),
        });
        window.closeModal();
      });
    }, 20);
  }

  window._cartQty = (productId, delta) => {
    const item = store.cart.find(entry => entry.productId === productId);
    if (item) {
      store.updateCartQty(productId, item.qty + delta);
      updateCart();
    }
  };

  grid.addEventListener('click', event => {
    const card = event.target.closest('.product-card');
    if (!card) return;
    store.addToCart(Number(card.dataset.id));
    updateCart();
  });

  area.querySelector('#payMpesa').addEventListener('click', () => completeSale('mpesa'));
  area.querySelector('#payCash').addEventListener('click', () => completeSale('cash'));
  area.querySelector('#payCredit').addEventListener('click', openCreditCheckout);
  area.querySelector('#clearCart').addEventListener('click', () => {
    store.clearCart();
    updateCart();
  });

  search.addEventListener('input', filterProducts);
  catFilter.addEventListener('change', filterProducts);

  updateCart();
}
