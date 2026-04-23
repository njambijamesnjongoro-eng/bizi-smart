import { formatKES } from './data.js';

export function renderMpesa(store) {
  const txns = store.getMpesaTransactions();
  const completed = txns.filter(t => t.status === 'completed');
  const totalAmount = completed.reduce((s, t) => s + t.amount, 0);

  return `
    <div class="grid grid-4 mb-lg">
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(76,175,80,.15);color:#4caf50">📱</div>
        <div class="stat-value">${txns.length}</div><div class="stat-label">Total Transactions</div></div>
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(16,185,129,.15);color:var(--success)">✅</div>
        <div class="stat-value">${completed.length}</div><div class="stat-label">Completed</div></div>
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(239,68,68,.15);color:var(--danger)">❌</div>
        <div class="stat-value">${txns.filter(t=>t.status==='failed').length}</div><div class="stat-label">Failed</div></div>
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(99,102,241,.15);color:var(--primary)">💰</div>
        <div class="stat-value">${formatKES(totalAmount)}</div><div class="stat-label">Total Received</div></div>
    </div>
    <div class="flex-between mb-md">
      <h3 class="section-title" style="margin:0">Transaction Log</h3>
      <button class="btn btn-success" onclick="showToast('STK Push simulation: Payment request sent to customer phone','info')">📱 Simulate STK Push</button>
    </div>
    <div class="card"><div class="table-wrap"><table><thead><tr>
      <th>Ref Code</th><th>Phone</th><th>Amount</th><th>Date</th><th>Sale ID</th><th>Status</th>
    </tr></thead><tbody>
      ${txns.map(t => `<tr>
        <td><strong>${t.ref}</strong></td><td>${t.phone}</td><td>${formatKES(t.amount)}</td>
        <td>${t.date}</td><td>${t.saleId ? '#'+t.saleId : '—'}</td>
        <td><span class="status ${t.status==='completed'?'success':'danger'}">${t.status}</span></td>
      </tr>`).join('')}
    </tbody></table></div></div>
    <div class="card" style="margin-top:20px;max-width:500px">
      <h3 style="margin-bottom:16px">M-Pesa Configuration</h3>
      <div class="form-group"><label>Business Shortcode / Till Number</label><input class="form-control" value="174379" disabled></div>
      <div class="form-group"><label>Paybill / Buy Goods</label>
        <select class="form-control"><option>Buy Goods (Till)</option><option>Paybill</option></select></div>
      <div class="form-group"><label>API Status</label>
        <span class="status success" style="font-size:.85rem">● Connected (Sandbox)</span></div>
      <button class="btn btn-outline" onclick="showToast('M-Pesa settings saved','success')">Save Settings</button>
    </div>`;
}
