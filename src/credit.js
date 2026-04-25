import { formatKES, parseDate } from './data.js';

function toneForStatus(status) {
  if (status === 'overdue') return 'danger';
  if (status === 'partial') return 'warning';
  if (status === 'paid') return 'success';
  return 'info';
}

function dueDaysLabel(dueDate) {
  const due = parseDate(`${dueDate} 00:00`);
  if (!due) return 'Unknown';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((due - today) / 86400000);
  if (diff < 0) return `${Math.abs(diff)} day${Math.abs(diff) === 1 ? '' : 's'} overdue`;
  if (diff === 0) return 'Due today';
  return `Due in ${diff} day${diff === 1 ? '' : 's'}`;
}

export function renderCreditDashboard(store) {
  const creditSales = store.getCreditSales();
  const creditSummary = store.getCreditSummary();
  const overdueSales = store.getOverdueCreditSales();
  const auditLogs = store.getAuditLogs().filter(log => ['creditSale', 'payment', 'customer'].includes(log.targetType)).slice(0, 5);
  const payments = store.getPayments().slice(0, 6);

  return `
    <div class="grid grid-4 mb-lg">
      <div class="card stat-card">
        <div class="stat-value">${formatKES(creditSummary.outstanding)}</div>
        <div class="stat-label">Outstanding Credit</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${formatKES(creditSummary.overdueBalance)}</div>
        <div class="stat-label">Overdue Balance</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${formatKES(creditSummary.paidThisWeek)}</div>
        <div class="stat-label">Payments This Week</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${overdueSales.length}</div>
        <div class="stat-label">Overdue Accounts</div>
      </div>
    </div>

    <div class="grid grid-2 mb-lg">
      <div class="card">
        <div class="card-header">
          <h3>Outstanding Debt Book</h3>
          <button class="btn btn-primary btn-sm" id="recordPaymentBtn">Record Repayment</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Sale ID</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Outstanding</th>
                <th>Risk</th>
              </tr>
            </thead>
            <tbody>
              ${creditSales.map(entry => {
                const customer = store.getCustomer(entry.customerId);
                return `
                  <tr>
                    <td>
                      <strong>${customer?.fullName || 'Unknown'}</strong>
                      <div class="text-muted">${customer?.phone || ''}</div>
                    </td>
                    <td>#${entry.saleId}</td>
                    <td>
                      ${entry.dueDate}
                      <div class="text-muted">${dueDaysLabel(entry.dueDate)}</div>
                    </td>
                    <td><span class="status ${toneForStatus(entry.paymentStatus)}">${entry.paymentStatus}</span></td>
                    <td class="${entry.outstandingBalance > 0 ? 'text-danger' : 'text-success'}">${formatKES(entry.outstandingBalance)}</td>
                    <td><span class="status ${entry.riskFlag ? 'danger' : 'success'}">${entry.riskFlag ? 'Flagged' : 'Stable'}</span></td>
                  </tr>
                `;
              }).join('') || '<tr><td colspan="6"><div class="empty-state">No credit sales recorded.</div></td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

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
                <p><span class="status ${toneForStatus(customer.riskLevel === 'high' ? 'overdue' : customer.riskLevel === 'medium' ? 'partial' : 'paid')}">${customer.riskLevel} risk</span></p>
              </div>
            </div>
          `).join('') || '<div class="empty-state">No debtors yet.</div>'}
        </div>
      </div>
    </div>

    <div class="grid grid-2 mb-lg">
      <div class="card">
        <div class="card-header"><h3>Repayment History</h3></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Customer</th>
                <th>Method</th>
                <th>Reference</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${payments.map(payment => {
                const customer = store.getCustomer(payment.customerId);
                return `
                  <tr>
                    <td>${payment.createdAt}</td>
                    <td>${customer?.fullName || 'Unknown'}</td>
                    <td><span class="status ${payment.method === 'mpesa' ? 'success' : 'info'}">${payment.method}</span></td>
                    <td>${payment.reference}</td>
                    <td class="text-success">${formatKES(payment.amount)}</td>
                  </tr>
                `;
              }).join('') || '<tr><td colspan="5"><div class="empty-state">No repayments yet.</div></td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3>Audit Trail</h3></div>
        <div class="timeline">
          ${auditLogs.map(log => `
            <div class="timeline-item">
              <strong>${log.summary}</strong>
              <p>${log.actor} (${log.role})</p>
              <small>${log.createdAt}</small>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><h3>Backend Readiness</h3></div>
      <div class="api-stack api-grid">
        ${store.getApiCatalog().filter(endpoint => ['/credit-sales', '/payments'].includes(endpoint.path)).map(endpoint => `
          <div class="api-row">
            <span class="status info">${endpoint.method}</span>
            <strong>${endpoint.path}</strong>
            <p>${endpoint.description}</p>
            <small>RBAC scope: ${endpoint.scope}</small>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function openPaymentModal(store) {
  const activeSales = store.getCreditSales().filter(sale => sale.outstandingBalance > 0);
  if (!activeSales.length) {
    window.showToast('There are no outstanding balances to settle.', 'info');
    return;
  }

  window.showModal(
    'Record Customer Payment',
    `
      <div class="form-group">
        <label>Credit sale</label>
        <select class="form-control" id="paymentCreditSale">
          ${activeSales.map(entry => {
            const customer = store.getCustomer(entry.customerId);
            return `<option value="${entry.id}">${customer?.fullName || 'Customer'} - Sale #${entry.saleId} - ${formatKES(entry.outstandingBalance)} outstanding</option>`;
          }).join('')}
        </select>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Amount</label>
          <input type="number" class="form-control" id="paymentAmount" placeholder="0">
        </div>
        <div class="form-group">
          <label>Method</label>
          <select class="form-control" id="paymentMethod">
            <option value="cash">Cash</option>
            <option value="mpesa">M-Pesa</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label>Reference</label>
        <input class="form-control" id="paymentReference" placeholder="Optional receipt or M-Pesa ref">
      </div>
    `,
    `
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="savePaymentBtn">Save Payment</button>
    `,
  );

  setTimeout(() => {
    document.getElementById('savePaymentBtn')?.addEventListener('click', () => {
      const payload = {
        creditSaleId: Number(document.getElementById('paymentCreditSale').value),
        amount: Number(document.getElementById('paymentAmount').value),
        method: document.getElementById('paymentMethod').value,
        reference: document.getElementById('paymentReference').value.trim(),
      };

      if (!payload.creditSaleId || !payload.amount) {
        window.showToast('Choose a sale and enter the payment amount.', 'error');
        return;
      }

      store.recordPayment(payload);
      window.closeModal();
      window.showToast('Repayment recorded successfully.', 'success');
      window.handleRoute();
      window.syncShell();
    });
  }, 20);
}

export function initCreditDashboard(store, area) {
  area.querySelector('#recordPaymentBtn')?.addEventListener('click', () => openPaymentModal(store));
}
