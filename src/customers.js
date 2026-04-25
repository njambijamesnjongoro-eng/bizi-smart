import { formatKES } from './data.js';

function riskTone(level) {
  if (level === 'high') return 'danger';
  if (level === 'medium') return 'warning';
  return 'success';
}

export function renderCustomers(store) {
  const customers = store.getCustomers();
  const creditSummary = store.getCreditSummary();

  return `
    <div class="grid grid-4 mb-lg">
      <div class="card stat-card">
        <div class="stat-value">${customers.length}</div>
        <div class="stat-label">Credit Profiles</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${formatKES(creditSummary.outstanding)}</div>
        <div class="stat-label">Current Balance</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${creditSummary.topDebtors.filter(customer => customer.currentBalance > 0).length}</div>
        <div class="stat-label">Active Debtors</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${creditSummary.topDebtors.filter(customer => customer.riskLevel === 'high').length}</div>
        <div class="stat-label">High-Risk Accounts</div>
      </div>
    </div>

    <div class="flex-between mb-lg">
      <div class="flex gap-sm">
        <input type="text" class="form-control" id="customerSearch" placeholder="Search by name or phone" style="max-width:280px">
        <select class="form-control" id="riskFilter" style="width:auto">
          <option value="">All risk levels</option>
          <option value="high">High risk</option>
          <option value="medium">Medium risk</option>
          <option value="low">Low risk</option>
        </select>
      </div>
      <button class="btn btn-primary" id="addCustomerBtn">+ Add Customer</button>
    </div>

    <div class="card mb-lg">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Phone</th>
              <th>Credit Limit</th>
              <th>Current Balance</th>
              <th>Payment History</th>
              <th>Risk</th>
              <th>Last Payment</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="customerTableBody">
            ${renderCustomerRows(customers)}
          </tbody>
        </table>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <div class="card-header"><h3>Top Debtors</h3></div>
        <div class="debt-list">
          ${creditSummary.topDebtors.map(customer => `
            <div class="metric-row">
              <div>
                <strong>${customer.fullName}</strong>
                <p>${customer.phone}</p>
              </div>
              <div style="text-align:right">
                <strong>${formatKES(customer.currentBalance)}</strong>
                <p>${Math.round((customer.currentBalance / Math.max(customer.creditLimit, 1)) * 100)}% of limit</p>
              </div>
            </div>
          `).join('') || '<div class="empty-state">No debtors yet.</div>'}
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3>API /customers Readiness</h3></div>
        <div class="api-stack">
          ${store.getApiCatalog().filter(endpoint => endpoint.path === '/customers').map(endpoint => `
            <div class="api-row">
              <span class="status info">${endpoint.method}</span>
              <strong>${endpoint.path}</strong>
              <p>${endpoint.description}</p>
              <small>RBAC scope: ${endpoint.scope}</small>
            </div>
          `).join('')}
          <div class="security-note">
            Sensitive customer balances are restricted to owner, manager, and accountant roles inside this demo.
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderCustomerRows(customers) {
  if (!customers.length) {
    return '<tr><td colspan="8"><div class="empty-state">No customers found.</div></td></tr>';
  }

  return customers.map(customer => `
    <tr>
      <td>
        <strong>${customer.fullName}</strong>
        <div class="text-muted">${customer.email || 'No email on file'}</div>
      </td>
      <td>${customer.phone}</td>
      <td>${formatKES(customer.creditLimit)}</td>
      <td class="${customer.currentBalance > 0 ? 'text-danger' : 'text-success'}">${formatKES(customer.currentBalance)}</td>
      <td>${customer.paymentHistoryCount} payment${customer.paymentHistoryCount === 1 ? '' : 's'}</td>
      <td><span class="status ${riskTone(customer.riskLevel)}">${customer.riskLevel}</span></td>
      <td>${customer.lastPaymentDate || 'No payment yet'}</td>
      <td><button class="btn btn-sm btn-outline" data-action="edit-customer" data-id="${customer.id}">Edit</button></td>
    </tr>
  `).join('');
}

function openCustomerModal(store, customer = null) {
  window.showModal(
    customer ? 'Edit Customer Profile' : 'New Customer Credit Profile',
    `
      <div class="form-group">
        <label>Full name</label>
        <input class="form-control" id="customerName" value="${customer?.fullName || ''}" placeholder="e.g. Jane Wambui">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Phone number</label>
          <input class="form-control" id="customerPhone" value="${customer?.phone || ''}" placeholder="07XXXXXXXX">
        </div>
        <div class="form-group">
          <label>Email</label>
          <input class="form-control" id="customerEmail" value="${customer?.email || ''}" placeholder="Optional email">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Credit limit (KES)</label>
          <input type="number" class="form-control" id="customerLimit" value="${customer?.creditLimit || ''}" placeholder="0">
        </div>
        <div class="form-group">
          <label>Notes</label>
          <input class="form-control" id="customerNotes" value="${customer?.notes || ''}" placeholder="Payment behavior or reminders">
        </div>
      </div>
    `,
    `
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="saveCustomerBtn">${customer ? 'Save Changes' : 'Create Customer'}</button>
    `,
  );

  setTimeout(() => {
    document.getElementById('saveCustomerBtn')?.addEventListener('click', () => {
      const payload = {
        fullName: document.getElementById('customerName').value.trim(),
        phone: document.getElementById('customerPhone').value.trim(),
        email: document.getElementById('customerEmail').value.trim(),
        creditLimit: Number(document.getElementById('customerLimit').value),
        notes: document.getElementById('customerNotes').value.trim(),
      };

      if (!payload.fullName || !payload.phone || !payload.creditLimit) {
        window.showToast('Name, phone, and credit limit are required.', 'error');
        return;
      }

      if (customer) {
        store.updateCustomer(customer.id, payload);
        window.showToast('Customer profile updated.', 'success');
      } else {
        store.addCustomer(payload);
        window.showToast('Customer profile created.', 'success');
      }

      window.closeModal();
      window.handleRoute();
      window.syncShell();
    });
  }, 20);
}

export function initCustomers(store, area) {
  const search = area.querySelector('#customerSearch');
  const riskFilter = area.querySelector('#riskFilter');
  const body = area.querySelector('#customerTableBody');

  function applyFilters() {
    const query = search.value.trim().toLowerCase();
    const risk = riskFilter.value;
    const filtered = store.getCustomers().filter(customer => {
      const matchesQuery = !query || customer.fullName.toLowerCase().includes(query) || customer.phone.includes(query);
      const matchesRisk = !risk || customer.riskLevel === risk;
      return matchesQuery && matchesRisk;
    });
    body.innerHTML = renderCustomerRows(filtered);
    bindRowActions();
  }

  function bindRowActions() {
    area.querySelectorAll('[data-action="edit-customer"]').forEach(button => {
      button.addEventListener('click', () => {
        const customer = store.getCustomer(Number(button.dataset.id));
        if (customer) openCustomerModal(store, customer);
      });
    });
  }

  area.querySelector('#addCustomerBtn').addEventListener('click', () => openCustomerModal(store));
  search.addEventListener('input', applyFilters);
  riskFilter.addEventListener('change', applyFilters);
  bindRowActions();
}
