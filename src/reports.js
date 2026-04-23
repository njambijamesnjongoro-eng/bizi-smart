import { formatKES } from './data.js';

export function renderReports(store) {
  const sales = store.getSales();
  const products = store.getProducts();
  const topProducts = [...products].sort((a, b) => {
    const aSales = sales.reduce((s, sale) => s + sale.items.filter(i => i.productId === a.id).reduce((x, i) => x + i.qty, 0), 0);
    const bSales = sales.reduce((s, sale) => s + sale.items.filter(i => i.productId === b.id).reduce((x, i) => x + i.qty, 0), 0);
    return bSales - aSales;
  }).slice(0, 5);

  return `
    <div class="flex-between mb-lg">
      <div class="flex gap-sm">
        <select class="form-control" id="reportType" style="width:auto">
          <option value="sales">Sales Report</option>
          <option value="products">Top Products</option>
          <option value="stock">Stock Report</option>
        </select>
        <input type="date" class="form-control" value="2026-04-01" style="width:auto">
        <input type="date" class="form-control" value="2026-04-23" style="width:auto">
      </div>
      <button class="btn btn-outline" onclick="showToast('Report exported as PDF','info')">📄 Export PDF</button>
    </div>
    <div class="grid grid-2 mb-lg">
      <div class="card"><div class="card-header"><h3>Daily Sales Trend</h3></div>
        <div class="chart-container"><canvas id="salesTrendChart"></canvas></div></div>
      <div class="card"><div class="card-header"><h3>Payment Methods</h3></div>
        <div class="chart-container"><canvas id="paymentChart"></canvas></div></div>
    </div>
    <div class="grid grid-2">
      <div class="card"><div class="card-header"><h3>Top Selling Products</h3></div>
        <div class="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Sold</th><th>Revenue</th></tr></thead><tbody>
          ${topProducts.map(p => {
            const qty = sales.reduce((s, sale) => s + sale.items.filter(i => i.productId === p.id).reduce((x, i) => x + i.qty, 0), 0);
            return `<tr><td><strong>${p.name}</strong></td><td>${p.category}</td><td>${qty}</td><td>${formatKES(qty * p.price)}</td></tr>`;
          }).join('')}
        </tbody></table></div></div>
      <div class="card"><div class="card-header"><h3>Profit Margins</h3></div>
        <div class="chart-container"><canvas id="marginChart"></canvas></div></div>
    </div>`;
}

export function initReports(store) {
  const ctx1 = document.getElementById('salesTrendChart');
  if (ctx1) new Chart(ctx1, {
    type: 'bar', data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [{ label: 'Sales (KES)', data: [4200, 5800, 3900, 7200, 6100, 8900, 5085],
        backgroundColor: 'rgba(99,102,241,.6)', borderRadius: 6 }]
    }, options: { responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#94a3b8' } } },
      scales: { x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(45,58,79,.4)' } },
        y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(45,58,79,.4)' } } } }
  });

  const mpesa = store.getSales().filter(s => s.payment === 'mpesa').length;
  const cash = store.getSales().filter(s => s.payment === 'cash').length;
  const ctx2 = document.getElementById('paymentChart');
  if (ctx2) new Chart(ctx2, {
    type: 'doughnut', data: {
      labels: ['M-Pesa', 'Cash'],
      datasets: [{ data: [mpesa, cash], backgroundColor: ['#4caf50', '#6366f1'] }]
    }, options: { responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 16 } } } }
  });

  const ctx3 = document.getElementById('marginChart');
  if (ctx3) new Chart(ctx3, {
    type: 'bar', data: {
      labels: ['Groceries', 'Dairy', 'Beverages', 'Household', 'Pharmacy'],
      datasets: [
        { label: 'Cost', data: [155, 50, 50, 70, 25], backgroundColor: 'rgba(239,68,68,.5)', borderRadius: 4 },
        { label: 'Price', data: [185, 65, 70, 95, 50], backgroundColor: 'rgba(16,185,129,.5)', borderRadius: 4 }
      ]
    }, options: { responsive: true, maintainAspectRatio: false, indexAxis: 'y',
      plugins: { legend: { labels: { color: '#94a3b8' } } },
      scales: { x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(45,58,79,.4)' } },
        y: { ticks: { color: '#64748b' }, grid: { display: false } } } }
  });
}
