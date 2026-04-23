import { formatKES } from './data.js';

export function renderAccounting(store) {
  const rev = store.getTotalRevenue();
  const exp = store.getTotalExpenses();
  const profit = rev - exp;
  const expenses = store.getExpenses();
  const sales = store.getSales();

  return `
    <div class="grid grid-4 mb-lg">
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(16,185,129,.15);color:var(--success)">📈</div>
        <div class="stat-value">${formatKES(rev)}</div><div class="stat-label">Total Income</div></div>
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(239,68,68,.15);color:var(--danger)">📉</div>
        <div class="stat-value">${formatKES(exp)}</div><div class="stat-label">Total Expenses</div></div>
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(99,102,241,.15);color:var(--primary)">💎</div>
        <div class="stat-value">${formatKES(profit)}</div><div class="stat-label">Net Profit</div></div>
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(245,158,11,.15);color:var(--warning)">🧾</div>
        <div class="stat-value">${formatKES(Math.round(rev * 0.16))}</div><div class="stat-label">VAT Collected</div></div>
    </div>
    <div class="tabs mb-md">
      <button class="tab active" data-tab="expenses">Expenses</button>
      <button class="tab" data-tab="income">Income (Sales)</button>
      <button class="tab" data-tab="pnl">Profit & Loss</button>
    </div>
    <div id="tabContent">
      <div class="flex-between mb-md">
        <h3 class="section-title" style="margin:0">Expense Records</h3>
        <button class="btn btn-primary" id="addExpenseBtn">+ Add Expense</button>
      </div>
      <div class="card"><div class="table-wrap"><table><thead><tr>
        <th>Date</th><th>Description</th><th>Category</th><th>Amount</th>
      </tr></thead><tbody>
        ${expenses.map(e => `<tr><td>${e.date}</td><td>${e.description}</td>
          <td><span class="status info">${e.category}</span></td><td class="text-danger">${formatKES(e.amount)}</td></tr>`).join('')}
      </tbody></table></div></div>
    </div>`;
}

export function initAccounting(store, area) {
  const tabs = area.querySelectorAll('.tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const t = tab.dataset.tab;
      const content = area.querySelector('#tabContent');
      if (t === 'expenses') {
        window.handleRoute();
      } else if (t === 'income') {
        const sales = store.getSales();
        content.innerHTML = `<div class="card"><div class="table-wrap"><table><thead><tr>
          <th>Sale ID</th><th>Date</th><th>Payment</th><th>Amount</th></tr></thead><tbody>
          ${sales.map(s => `<tr><td>#${s.id}</td><td>${s.date}</td>
            <td><span class="status ${s.payment==='mpesa'?'success':'info'}">${s.payment==='mpesa'?'M-Pesa':'Cash'}</span></td>
            <td class="text-success">${formatKES(s.total)}</td></tr>`).join('')}
          </tbody></table></div></div>`;
      } else if (t === 'pnl') {
        const rev = store.getTotalRevenue();
        const exp = store.getTotalExpenses();
        content.innerHTML = `<div class="card" style="max-width:600px">
          <h3 style="margin-bottom:20px">Profit & Loss Statement</h3>
          <div class="summary-row flex-between mb-md" style="padding:12px;background:var(--surface);border-radius:8px">
            <span>Total Revenue</span><span class="text-success" style="font-weight:700">${formatKES(rev)}</span></div>
          <div class="summary-row flex-between mb-md" style="padding:12px;background:var(--surface);border-radius:8px">
            <span>Total Expenses</span><span class="text-danger" style="font-weight:700">${formatKES(exp)}</span></div>
          <div class="summary-row flex-between mb-md" style="padding:12px;background:var(--surface);border-radius:8px">
            <span>VAT (16%)</span><span style="font-weight:700">${formatKES(Math.round(rev*0.16))}</span></div>
          <hr style="border-color:var(--border);margin:16px 0">
          <div class="summary-row flex-between" style="padding:16px;background:rgba(99,102,241,.1);border-radius:8px">
            <span style="font-size:1.1rem;font-weight:700">Net Profit</span>
            <span style="font-size:1.3rem;font-weight:800;color:${rev-exp>=0?'var(--success)':'var(--danger)'}">${formatKES(rev-exp)}</span></div>
        </div>`;
      }
    });
  });

  area.querySelector('#addExpenseBtn')?.addEventListener('click', () => {
    window.showModal('Add Expense', `
      <div class="form-group"><label>Description</label><input class="form-control" id="eDesc"></div>
      <div class="form-row"><div class="form-group"><label>Amount (KES)</label><input type="number" class="form-control" id="eAmt"></div>
      <div class="form-group"><label>Category</label><select class="form-control" id="eCat">
        <option>Rent</option><option>Utilities</option><option>Stock</option><option>Salaries</option><option>Transport</option><option>Other</option>
      </select></div></div>
      <div class="form-group"><label>Date</label><input type="date" class="form-control" id="eDate" value="${new Date().toISOString().slice(0,10)}"></div>`,
      `<button class="btn btn-outline" onclick="closeModal()">Cancel</button>
       <button class="btn btn-primary" id="saveExpense">Save</button>`);
    setTimeout(() => {
      document.getElementById('saveExpense')?.addEventListener('click', () => {
        const e = { description: document.getElementById('eDesc').value, amount: Number(document.getElementById('eAmt').value),
          category: document.getElementById('eCat').value, date: document.getElementById('eDate').value };
        if (!e.description || !e.amount) return window.showToast('Fill all fields', 'error');
        store.addExpense(e);
        window.closeModal();
        window.showToast('Expense added!');
        window.handleRoute();
      });
    }, 100);
  });
}
