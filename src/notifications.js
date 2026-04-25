export function renderNotificationsCenter(store) {
  const notifications = store.getNotifications();
  const summary = store.getNotificationSummary();

  return `
    <div class="grid grid-4 mb-lg">
      <div class="card stat-card">
        <div class="stat-value">${summary.unread}</div>
        <div class="stat-label">Unread Alerts</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${summary.queued}</div>
        <div class="stat-label">Queued Messages</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${summary.failed}</div>
        <div class="stat-label">Failed Deliveries</div>
      </div>
      <div class="card stat-card">
        <div class="stat-value">${summary.delivered}</div>
        <div class="stat-label">Delivered</div>
      </div>
    </div>

    <div class="flex-between mb-lg">
      <div class="flex gap-sm">
        <select class="form-control" id="notificationChannel" style="width:auto">
          <option value="">All channels</option>
          <option value="sms">SMS</option>
          <option value="email">Email</option>
          <option value="inApp">In-App</option>
        </select>
        <select class="form-control" id="notificationStatus" style="width:auto">
          <option value="">All statuses</option>
          <option value="queued">Queued</option>
          <option value="delivered">Delivered</option>
          <option value="failed">Failed</option>
        </select>
      </div>
      <button class="btn btn-outline" id="markAllReadBtn">Mark all unread as seen</button>
    </div>

    <div class="grid grid-2 mb-lg">
      <div class="card">
        <div class="card-header"><h3>Notification Queue</h3></div>
        <div class="notification-feed" id="notificationFeed">
          ${renderNotificationCards(notifications)}
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3>Trigger Events</h3></div>
        <div class="timeline">
          <div class="timeline-item"><strong>New sale completed</strong><p>Immediate in-app confirmation and optional SMS receipt.</p></div>
          <div class="timeline-item"><strong>Credit sale created</strong><p>Reminder workflow starts with SMS + in-app alert.</p></div>
          <div class="timeline-item"><strong>Payment received</strong><p>Owner receives cash-flow update and customer gets confirmation.</p></div>
          <div class="timeline-item"><strong>Stock below threshold</strong><p>Low-stock alert enters dashboard queue instantly.</p></div>
          <div class="timeline-item"><strong>Overdue debt</strong><p>Reminder moves into retry-aware queue until delivered.</p></div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><h3>Backend /notifications Readiness</h3></div>
      <div class="api-stack">
        ${store.getApiCatalog().filter(endpoint => endpoint.path === '/notifications').map(endpoint => `
          <div class="api-row">
            <span class="status info">${endpoint.method}</span>
            <strong>${endpoint.path}</strong>
            <p>${endpoint.description}</p>
            <small>Retry policy: failed SMS/email items can be re-queued from this page.</small>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderNotificationCards(notifications) {
  if (!notifications.length) {
    return '<div class="empty-state">Notification queue is empty.</div>';
  }

  return notifications.map(item => `
    <div class="notif-card ${item.read ? '' : 'unread'}">
      <div class="flex-between gap-md">
        <div>
          <div class="flex gap-sm" style="align-items:center">
            <span class="status ${item.severity === 'danger' ? 'danger' : item.severity === 'warning' ? 'warning' : item.severity === 'success' ? 'success' : 'info'}">${item.channel}</span>
            <span class="status ${item.status === 'failed' ? 'danger' : item.status === 'queued' ? 'warning' : 'success'}">${item.status}</span>
          </div>
          <h4 style="margin:10px 0 6px">${item.title}</h4>
          <p class="text-muted">${item.message}</p>
          <small class="text-muted">Recipient: ${item.recipient} . Attempts: ${item.attempts} . ${item.createdAt}</small>
        </div>
        <div class="flex" style="flex-direction:column;gap:8px;align-items:flex-end">
          ${item.status === 'failed' ? `<button class="btn btn-sm btn-outline" data-action="retry" data-id="${item.id}">Retry</button>` : ''}
          ${!item.read ? `<button class="btn btn-sm btn-outline" data-action="read" data-id="${item.id}">Mark read</button>` : ''}
        </div>
      </div>
    </div>
  `).join('');
}

export function initNotificationsCenter(store, area) {
  const channelFilter = area.querySelector('#notificationChannel');
  const statusFilter = area.querySelector('#notificationStatus');
  const feed = area.querySelector('#notificationFeed');

  function bindActions() {
    area.querySelectorAll('[data-action="read"]').forEach(button => {
      button.addEventListener('click', () => {
        store.markNotificationRead(Number(button.dataset.id));
        render();
        window.syncShell();
      });
    });

    area.querySelectorAll('[data-action="retry"]').forEach(button => {
      button.addEventListener('click', () => {
        store.retryNotification(Number(button.dataset.id));
        window.showToast('Notification retry queued.', 'success');
        render();
        window.syncShell();
      });
    });
  }

  function render() {
    const filtered = store.getNotifications().filter(item => {
      const channelMatches = !channelFilter.value || item.channel === channelFilter.value;
      const statusMatches = !statusFilter.value || item.status === statusFilter.value;
      return channelMatches && statusMatches;
    });
    feed.innerHTML = renderNotificationCards(filtered);
    bindActions();
  }

  channelFilter.addEventListener('change', render);
  statusFilter.addEventListener('change', render);
  area.querySelector('#markAllReadBtn')?.addEventListener('click', () => {
    store.getUnreadNotifications().forEach(item => store.markNotificationRead(item.id));
    render();
    window.syncShell();
    window.showToast('Unread alerts marked as seen.', 'success');
  });

  bindActions();
}
