import { formatKES } from './data.js';

export function renderReports(store) {
  const cards = store.getReportCards();
  const inventory = store.getInventorySummary();
  const credit = store.getCreditSummary();
  const insights = store.getSmartInsights();

  return `
    <div class="flex-between mb-lg">
      <div class="flex gap-sm">
        <select class="form-control" id="reportType" style="width:auto">
          <option value="sales">Sales</option>
          <option value="profit">Profit</option>
          <option value="inventory">Inventory</option>
          <option value="credit">Credit</option>
        </select>
      </div>
      <button class="btn btn-outline" id="exportReportBtn">Export Summary</button>
    </div>

    <div class="grid grid-4 mb-lg">
      <div class="card stat-card">
        <div class="stat-value">${formatKES(cards.sales.daily)}</div>
        <div class="stat-label">Daily Sales</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${formatKES(cards.profit.netProfit)}</div>
        <div class="stat-label">Net Profit</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${inventory.lowStock.length}</div>
        <div class="stat-label">Low Stock Items</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${formatKES(credit.outstanding)}</div>
        <div class="stat-label">Outstanding Credit</div>
      </div>
    </div>

    <div class="grid grid-2 mb-lg">
      <div class="card">
        <div class="card-header"><h3>Revenue Trend</h3></div>
        <div class="chart-container"><canvas id="salesTrendChart"></canvas></div>
      </div>
      <div class="card">
        <div class="card-header"><h3>Payment Mix</h3></div>
        <div class="chart-container"><canvas id="paymentChart"></canvas></div>
      </div>
    </div>

    <div class="grid grid-2 mb-lg">
      <div class="card">
        <div class="card-header"><h3>Profit by Product</h3></div>
        <div class="chart-container"><canvas id="marginChart"></canvas></div>
      </div>
      <div class="card">
        <div class="card-header"><h3>Smart Insights</h3></div>
        <div class="timeline">
          ${insights.map(insight => `
            <div class="timeline-item">
              <strong>${insight.title}</strong>
              <p>${insight.message}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <div class="card-header"><h3>Inventory Report</h3></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Metric</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Total products</td><td>${cards.inventory.totalProducts}</td></tr>
              <tr><td>Low stock items</td><td>${cards.inventory.lowStockCount}</td></tr>
              <tr><td>Dead stock (14+ days)</td><td>${cards.inventory.deadStockCount}</td></tr>
              <tr><td>Most urgent reorder</td><td>${inventory.lowStock[0]?.name || 'None'}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3>Credit Report</h3></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Metric</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Total owed</td><td>${formatKES(credit.totalOwed)}</td></tr>
              <tr><td>Outstanding</td><td>${formatKES(credit.outstanding)}</td></tr>
              <tr><td>Overdue debts</td><td>${formatKES(credit.overdueBalance)}</td></tr>
              <tr><td>Payments this week</td><td>${formatKES(credit.paidThisWeek)}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function initReports(store, area) {
  const salesSeries = store.getSalesSeries(7);
  const paymentMix = store.getPaymentMix();
  const productMargins = store.getProfitByProduct(5);

  const trendChart = document.getElementById('salesTrendChart');
  if (trendChart) {
    new Chart(trendChart, {
      type: 'bar',
      data: {
        labels: salesSeries.map(item => item.label),
        datasets: [
          {
            label: 'Gross sales',
            data: salesSeries.map(item => item.revenue),
            backgroundColor: 'rgba(14,165,233,.65)',
            borderRadius: 8,
          },
          {
            label: 'Cash collected',
            data: salesSeries.map(item => item.collections),
            backgroundColor: 'rgba(16,185,129,.55)',
            borderRadius: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#94a3b8' } } },
        scales: {
          x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(45,58,79,.4)' } },
          y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(45,58,79,.4)' } },
        },
      },
    });
  }

  const paymentChart = document.getElementById('paymentChart');
  if (paymentChart) {
    new Chart(paymentChart, {
      type: 'doughnut',
      data: {
        labels: ['Cash', 'M-Pesa', 'Credit'],
        datasets: [{
          data: [paymentMix.cash, paymentMix.mpesa, paymentMix.credit],
          backgroundColor: ['#6366f1', '#10b981', '#f59e0b'],
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 16 } } },
      },
    });
  }

  const marginChart = document.getElementById('marginChart');
  if (marginChart) {
    new Chart(marginChart, {
      type: 'bar',
      data: {
        labels: productMargins.map(item => item.name),
        datasets: [
          {
            label: 'Revenue',
            data: productMargins.map(item => item.revenue),
            backgroundColor: 'rgba(14,165,233,.6)',
            borderRadius: 6,
          },
          {
            label: 'Profit',
            data: productMargins.map(item => item.profit),
            backgroundColor: 'rgba(16,185,129,.6)',
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#94a3b8' } } },
        scales: {
          x: { ticks: { color: '#64748b', maxRotation: 0, minRotation: 0 }, grid: { display: false } },
          y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(45,58,79,.4)' } },
        },
      },
    });
  }

  area.querySelector('#exportReportBtn')?.addEventListener('click', () => {
    window.showToast('Summary export prepared for owner email and local download.', 'info');
  });
}
