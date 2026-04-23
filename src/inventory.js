import { formatKES } from './data.js';

export function renderInventory(store) {
  const products = store.getProducts();
  const categories = store.getCategories();
  return `
    <div class="flex-between mb-lg">
      <div class="flex gap-sm">
        <input type="text" class="form-control" id="invSearch" placeholder="Search products..." style="max-width:250px">
        <select class="form-control" id="invCatFilter" style="width:auto">
          <option value="">All Categories</option>
          ${categories.map(c => `<option>${c}</option>`).join('')}
        </select>
      </div>
      <button class="btn btn-primary" id="addProductBtn">+ Add Product</button>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table id="invTable"><thead><tr>
          <th>Product</th><th>SKU</th><th>Category</th><th>Cost</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th>
        </tr></thead><tbody>
          ${products.map(p => `<tr>
            <td><strong>${p.name}</strong></td><td>${p.sku}</td><td>${p.category}</td>
            <td>${formatKES(p.cost)}</td><td>${formatKES(p.price)}</td><td>${p.stock} ${p.unit}</td>
            <td><span class="status ${p.stock <= 10 ? 'danger' : p.stock <= 20 ? 'warning' : 'success'}">
              ${p.stock <= 10 ? 'Critical' : p.stock <= 20 ? 'Low' : 'In Stock'}</span></td>
            <td>
              <button class="btn btn-sm btn-outline edit-prod" data-id="${p.id}">Edit</button>
              <button class="btn btn-sm btn-danger del-prod" data-id="${p.id}" style="margin-left:4px">✕</button>
            </td>
          </tr>`).join('')}
        </tbody></table>
      </div>
    </div>
    <div class="grid grid-3" style="margin-top:20px">
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(99,102,241,.15)">📦</div>
        <div class="stat-value">${products.length}</div><div class="stat-label">Total Products</div></div>
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(16,185,129,.15)">✅</div>
        <div class="stat-value">${products.filter(p=>p.stock>20).length}</div><div class="stat-label">In Stock</div></div>
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(239,68,68,.15)">⚠️</div>
        <div class="stat-value">${products.filter(p=>p.stock<=10).length}</div><div class="stat-label">Critical Stock</div></div>
    </div>`;
}

const productForm = () => `
  <div class="form-row"><div class="form-group"><label>Product Name</label><input class="form-control" id="pName"></div>
  <div class="form-group"><label>SKU</label><input class="form-control" id="pSku"></div></div>
  <div class="form-row"><div class="form-group"><label>Category</label>
    <select class="form-control" id="pCat">${window.store.getCategories().map(c=>`<option>${c}</option>`).join('')}</select></div>
  <div class="form-group"><label>Unit</label><input class="form-control" id="pUnit" value="pcs"></div></div>
  <div class="form-row"><div class="form-group"><label>Cost Price (KES)</label><input type="number" class="form-control" id="pCost"></div>
  <div class="form-group"><label>Selling Price (KES)</label><input type="number" class="form-control" id="pPrice"></div></div>
  <div class="form-row"><div class="form-group"><label>Stock Quantity</label><input type="number" class="form-control" id="pStock"></div>
  <div class="form-group"><label>Expiry Date</label><input type="date" class="form-control" id="pExpiry"></div></div>`;

export function initInventory(store, area) {
  area.querySelector('#addProductBtn').addEventListener('click', () => {
    window.showModal('Add New Product', productForm(),
      `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
       <button class="btn btn-primary" id="saveProduct">Save Product</button>`);
    setTimeout(() => {
      document.getElementById('saveProduct')?.addEventListener('click', () => {
        const p = {
          name: document.getElementById('pName').value,
          sku: document.getElementById('pSku').value,
          category: document.getElementById('pCat').value,
          unit: document.getElementById('pUnit').value,
          cost: Number(document.getElementById('pCost').value),
          price: Number(document.getElementById('pPrice').value),
          stock: Number(document.getElementById('pStock').value),
          expiry: document.getElementById('pExpiry').value || null
        };
        if (!p.name || !p.price) return window.showToast('Fill required fields', 'error');
        store.addProduct(p);
        window.closeModal();
        window.showToast('Product added!');
        window.handleRoute();
      });
    }, 100);
  });

  area.querySelectorAll('.del-prod').forEach(btn => {
    btn.addEventListener('click', () => {
      if (confirm('Delete this product?')) {
        store.deleteProduct(Number(btn.dataset.id));
        window.showToast('Product deleted');
        window.handleRoute();
      }
    });
  });

  // Search & filter
  const search = area.querySelector('#invSearch');
  const catF = area.querySelector('#invCatFilter');
  function filter() {
    const q = search.value.toLowerCase(), cat = catF.value;
    area.querySelectorAll('#invTable tbody tr').forEach(row => {
      const name = row.cells[0].textContent.toLowerCase();
      const sku = row.cells[1].textContent.toLowerCase();
      const rCat = row.cells[2].textContent;
      row.style.display = (name.includes(q) || sku.includes(q)) && (!cat || rCat === cat) ? '' : 'none';
    });
  }
  search.addEventListener('input', filter);
  catF.addEventListener('change', filter);
}
