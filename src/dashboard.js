import { formatKES } from './data.js';

export function renderDashboard(store) {
  const totalRev = store.getTotalRevenue();
  const totalExp = store.getTotalExpenses();
  const profit = totalRev - totalExp;
  const lowStock = store.getLowStockProducts();
  const sales = store.getSales();

  return `
    <div class="grid grid-4 mb-lg">
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(99,102,241,.15);color:var(--primary)">💰</div>
        <div class="stat-value">${formatKES(totalRev)}</div><div class="stat-label">Total Revenue</div>
        <div class="stat-change up">↑ 12.5% vs last month</div></div>
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(239,68,68,.15);color:var(--danger)">📉</div>
        <div class="stat-value">${formatKES(totalExp)}</div><div class="stat-label">Total Expenses</div>
        <div class="stat-change down">↑ 3.2% vs last month</div></div>
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(16,185,129,.15);color:var(--success)">📊</div>
        <div class="stat-value">${formatKES(profit)}</div><div class="stat-label">Net Profit</div>
        <div class="stat-change up">↑ 8.1% vs last month</div></div>
      <div class="card stat-card"><div class="stat-icon" style="background:rgba(245,158,11,.15);color:var(--warning)">⚠️</div>
        <div class="stat-value">${lowStock.length}</div><div class="stat-label">Low Stock Items</div>
        <div class="stat-change ${lowStock.length > 5 ? 'down' : 'up'}">${lowStock.length > 5 ? 'Needs attention' : 'Under control'}</div></div>
    </div>
    <div class="grid grid-2 mb-lg">
      <div class="card"><div class="card-header"><h3>Revenue Overview</h3></div><div class="chart-container"><canvas id="revenueChart"></canvas></div></div>
      <div class="card"><div class="card-header"><h3>Sales by Category</h3></div><div class="chart-container"><canvas id="categoryChart"></canvas></div></div>
    </div>
    <div class="grid grid-2">
      <div class="card"><div class="card-header"><h3>Recent Sales</h3><button class="btn btn-sm btn-outline" onclick="navigate('pos')">View All</button></div>
        <div class="table-wrap"><table><thead><tr><th>ID</th><th>Date</th><th>Amount</th><th>Payment</th><th>Status</th></tr></thead><tbody>
          ${sales.slice(0, 5).map(s => `<tr><td>#${s.id}</td><td>${s.date}</td><td>${formatKES(s.total)}</td>
            <td><span class="status ${s.payment === 'mpesa' ? 'success' : 'info'}">${s.payment === 'mpesa' ? 'M-Pesa' : 'Cash'}</span></td>
            <td><span class="status success">Completed</span></td></tr>`).join('')}
        </tbody></table></div></div>
      <div class="card"><div class="card-header"><h3>Low Stock Alert</h3><button class="btn btn-sm btn-outline" onclick="navigate('inventory')">Manage</button></div>
        <div class="table-wrap"><table><thead><tr><th>Product</th><th>SKU</th><th>Stock</th><th>Status</th></tr></thead><tbody>
          ${lowStock.slice(0, 5).map(p => `<tr><td>${p.name}</td><td>${p.sku}</td><td>${p.stock}</td>
            <td><span class="status ${p.stock <= 10 ? 'danger' : 'warning'}">${p.stock <= 10 ? 'Critical' : 'Low'}</span></td></tr>`).join('')}
        </tbody></table></div></div>
    </div>`;
}

export function initDashboard(store) {
  // Revenue Chart
  const ctx1 = document.getElementById('revenueChart');
  if (ctx1) new Chart(ctx1, {
    type: 'line',
    data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [{
        label: 'Revenue', data: [4200, 5800, 3900, 7200, 6100, 8900, 5085],
        borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,.1)',
        fill: true, tension: .4, pointRadius: 4, pointBackgroundColor: '#6366f1'
      }, {
        label: 'Expenses', data: [2800, 3200, 2100, 4500, 3800, 2900, 3500],
        borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,.1)',
        fill: true, tension: .4, pointRadius: 4, pointBackgroundColor: '#ef4444'
      }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#94a3b8' } } },
      scales: { x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(45,58,79,.5)' } }, y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(45,58,79,.5)' } } } }
  });

  // Category Chart
  const ctx2 = document.getElementById('categoryChart');
  if (ctx2) new Chart(ctx2, {
    type: 'doughnut',
    data: {
      labels: ['Groceries', 'Dairy', 'Beverages', 'Household', 'Pharmacy', 'Bakery'],
      datasets: [{ data: [35, 20, 15, 12, 10, 8],
        backgroundColor: ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'] }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#94a3b8', padding: 12 } } } }
  });
}
