import { formatKES } from './data.js';

export function renderDashboard(store) {
  const metrics = store.getDashboardMetrics();
  const lowStock = store.getLowStockProducts();
  const topProducts = store.getTopSellingProducts(5);
  const insights = store.getSmartInsights();
  const recentSales = store.getSales().slice(0, 6);

  return `
    <div class="grid grid-4 mb-lg">
      <div class="card stat-card">
        <div class="stat-value">${formatKES(metrics.totalSalesToday)}</div>
        <div class="stat-label">Total Sales Today</div>
        <div class="stat-change up">Live POS turnover for today</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${formatKES(metrics.totalExpenses)}</div>
        <div class="stat-label">Total Expenses</div>
        <div class="stat-change down">Operating cost to date</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${formatKES(metrics.netProfit)}</div>
        <div class="stat-label">Net Profit</div>
        <div class="stat-change ${metrics.netProfit >= 0 ? 'up' : 'down'}">Collections minus expenses</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${formatKES(metrics.outstandingCredit)}</div>
        <div class="stat-label">Outstanding Credit</div>
        <div class="stat-change ${metrics.overdueDebt ? 'down' : 'up'}">${metrics.overdueDebt ? `${formatKES(metrics.overdueDebt)} overdue` : 'All accounts on track'}</div>
      </div>
    </div>

    <div class="grid grid-2 mb-lg">
      <div class="card">
        <div class="card-header">
          <h3>Sales vs Collections</h3>
          <button class="btn btn-sm btn-outline" onclick="navigate('reports')">Open Reports</button>
        </div>
        <div class="chart-container"><canvas id="revenueChart"></canvas></div>
      </div>
      <div class="card">
        <div class="card-header">
          <h3>Sales by Category</h3>
          <button class="btn btn-sm btn-outline" onclick="navigate('inventory')">Inventory View</button>
        </div>
        <div class="chart-container"><canvas id="categoryChart"></canvas></div>
      </div>
    </div>

    <div class="grid grid-2 mb-lg">
      <div class="card">
        <div class="card-header"><h3>Smart Insights</h3></div>
        <div class="timeline">
          ${insights.map(insight => `
            <div class="timeline-item">
              <strong>${insight.title}</strong>
              <p>${insight.message}</p>
              <small class="status ${insight.severity === 'danger' ? 'danger' : insight.severity === 'warning' ? 'warning' : insight.severity === 'success' ? 'success' : 'info'}">${insight.type}</small>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3>Top-Selling Products</h3></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Units</th>
                <th>Revenue</th>
                <th>Margin</th>
              </tr>
            </thead>
            <tbody>
              ${topProducts.map(product => `
                <tr>
                  <td>
                    <strong>${product.name}</strong>
                    <div class="text-muted">${product.category}</div>
                  </td>
                  <td>${product.unitsSold}</td>
                  <td>${formatKES(product.revenue)}</td>
                  <td>${formatKES(product.margin)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <div class="card-header"><h3>Recent Sales</h3><button class="btn btn-sm btn-outline" onclick="navigate('pos')">POS</button></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Date</th>
                <th>Payment</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${recentSales.map(sale => `
                <tr>
                  <td>#${sale.id}</td>
                  <td>${sale.date}</td>
                  <td><span class="status ${sale.payment === 'mpesa' ? 'success' : sale.payment === 'credit' ? 'warning' : 'info'}">${sale.payment}</span></td>
                  <td>${formatKES(sale.total)}</td>
                  <td><span class="status ${sale.status.includes('credit') ? 'warning' : 'success'}">${sale.status}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3>Low Stock Alert</h3><button class="btn btn-sm btn-outline" onclick="navigate('notifications')">Alerts</button></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Stock</th>
                <th>Threshold</th>
              </tr>
            </thead>
            <tbody>
              ${lowStock.map(product => `
                <tr>
                  <td>${product.name}</td>
                  <td>${product.sku}</td>
                  <td class="${product.stock <= 10 ? 'text-danger' : ''}">${product.stock}</td>
                  <td>${product.lowStockThreshold || 20}</td>
                </tr>
              `).join('') || '<tr><td colspan="4"><div class="empty-state">No low-stock alerts.</div></td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function initDashboard(store) {
  const salesSeries = store.getSalesSeries(7);
  const categorySeries = store.getSalesByCategory();

  const revenueChart = document.getElementById('revenueChart');
  if (revenueChart) {
    new Chart(revenueChart, {
      type: 'line',
      data: {
        labels: salesSeries.map(item => item.label),
        datasets: [
          {
            label: 'Gross sales',
            data: salesSeries.map(item => item.revenue),
            borderColor: '#0ea5e9',
            backgroundColor: 'rgba(14,165,233,.12)',
            fill: true,
            tension: 0.35,
          },
          {
            label: 'Cash collected',
            data: salesSeries.map(item => item.collections),
            borderColor: '#10b981',
            backgroundColor: 'rgba(16,185,129,.12)',
            fill: true,
            tension: 0.35,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#94a3b8' } } },
        scales: {
          x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(45,58,79,.45)' } },
          y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(45,58,79,.45)' } },
        },
      },
    });
  }

  const categoryChart = document.getElementById('categoryChart');
  if (categoryChart) {
    new Chart(categoryChart, {
      type: 'doughnut',
      data: {
        labels: categorySeries.map(item => item.label),
        datasets: [{
          data: categorySeries.map(item => item.value),
          backgroundColor: ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#14b8a6'],
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'right', labels: { color: '#94a3b8', padding: 12 } } },
      },
    });
  }
}
