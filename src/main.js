import { store } from './data.js';
import { renderDashboard, initDashboard } from './dashboard.js';
import { renderPOS, initPOS } from './pos.js';
import { renderInventory, initInventory } from './inventory.js';
import { renderAccounting, initAccounting } from './accounting.js';
import { renderMpesa } from './mpesa.js';
import { renderReports, initReports } from './reports.js';
import { renderUsers } from './users.js';
import { renderCustomers, initCustomers } from './customers.js';
import { renderCreditDashboard, initCreditDashboard } from './credit.js';
import { renderNotificationsCenter, initNotificationsCenter } from './notifications.js';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'DB' },
  { id: 'pos', label: 'Point of Sale', icon: 'POS' },
  { id: 'customers', label: 'Customers', icon: 'CRM' },
  { id: 'credit', label: 'Credit', icon: 'CR' },
  { id: 'inventory', label: 'Inventory', icon: 'INV' },
  { id: 'accounting', label: 'Accounting', icon: 'ACC' },
  { id: 'mpesa', label: 'M-Pesa', icon: 'MP' },
  { id: 'reports', label: 'Reports', icon: 'REP' },
  { id: 'notifications', label: 'Notifications', icon: 'NTF' },
  { id: 'users', label: 'Users', icon: 'USR' },
];

const modules = {
  dashboard: { render: renderDashboard, init: initDashboard, title: 'Business Command Center' },
  pos: { render: renderPOS, init: initPOS, title: 'Point of Sale' },
  customers: { render: renderCustomers, init: initCustomers, title: 'Customer Management' },
  credit: { render: renderCreditDashboard, init: initCreditDashboard, title: 'Credit Dashboard' },
  inventory: { render: renderInventory, init: initInventory, title: 'Inventory Management' },
  accounting: { render: renderAccounting, init: initAccounting, title: 'Accounting' },
  mpesa: { render: renderMpesa, init: null, title: 'M-Pesa Payments' },
  reports: { render: renderReports, init: initReports, title: 'Reports & Analytics' },
  notifications: { render: renderNotificationsCenter, init: initNotificationsCenter, title: 'Notifications Center' },
  users: { render: renderUsers, init: null, title: 'User Management' },
};

function buildNav() {
  const nav = document.getElementById('sidebarNav');
  nav.innerHTML = navItems.map(item => `
    <button class="nav-item" data-page="${item.id}">
      <span class="nav-icon">${item.icon}</span>
      <span class="nav-label">${item.label}</span>
    </button>
  `).join('');

  nav.addEventListener('click', event => {
    const button = event.target.closest('.nav-item');
    if (button) navigate(button.dataset.page);
  });
}

function ensureNotificationPanel() {
  const button = document.getElementById('notificationBtn');
  if (!button || button.querySelector('.notification-panel')) return;

  const panel = document.createElement('div');
  panel.className = 'notification-panel';
  panel.id = 'notificationPanel';
  button.appendChild(panel);
}

function renderNotificationPanel() {
  const panel = document.getElementById('notificationPanel');
  const badge = document.getElementById('notifBadge');
  if (!panel || !badge) return;

  const summary = store.getNotificationSummary();
  badge.textContent = String(summary.unread);
  badge.style.display = summary.unread ? 'inline-flex' : 'none';

  const recent = store.getNotifications().slice(0, 4);
  panel.innerHTML = `
    <div class="notification-head">
      <div>
        <strong>Live Alerts</strong>
        <p>${summary.unread} unread, ${summary.failed} failed, ${summary.queued} queued</p>
      </div>
      <button class="btn btn-sm btn-outline" data-action="open-center">Open Center</button>
    </div>
    <div class="notification-list">
      ${recent.map(item => `
        <button class="notif-item ${item.read ? '' : 'unread'}" data-id="${item.id}">
          <span class="notif-dot ${item.severity}"></span>
          <div class="notif-copy">
            <strong>${item.title}</strong>
            <p>${item.message}</p>
            <small>${item.channel.toUpperCase()} . ${item.status}</small>
          </div>
        </button>
      `).join('') || '<div class="empty-state" style="padding:24px 16px">No alerts yet.</div>'}
    </div>
  `;

  panel.querySelector('[data-action="open-center"]')?.addEventListener('click', () => {
    navigate('notifications');
    panel.classList.remove('show');
  });

  panel.querySelectorAll('.notif-item[data-id]').forEach(button => {
    button.addEventListener('click', () => {
      store.markNotificationRead(Number(button.dataset.id));
      renderNotificationPanel();
    });
  });
}

function syncShell() {
  const user = store.getCurrentUser();
  document.querySelector('#userInfo .user-avatar').textContent = user.name.split(' ').map(part => part[0]).join('').slice(0, 2);
  document.querySelector('#userInfo .user-name').textContent = user.name;
  document.querySelector('#userInfo .user-role').textContent = user.role[0].toUpperCase() + user.role.slice(1);
  renderNotificationPanel();
}

function navigate(page) {
  window.location.hash = page;
}

function handleRoute() {
  const page = window.location.hash.slice(1) || 'dashboard';
  const mod = modules[page];
  if (!mod) {
    navigate('dashboard');
    return;
  }

  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });

  document.getElementById('pageTitle').textContent = mod.title;
  const area = document.getElementById('contentArea');
  area.innerHTML = mod.render(store);
  if (mod.init) mod.init(store, area);
  syncShell();
  document.getElementById('sidebar').classList.remove('open');
}

export function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

export function showModal(title, bodyHtml, footerHtml = '') {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHtml;
  document.getElementById('modalFooter').innerHTML = footerHtml;
  document.getElementById('modalOverlay').classList.add('show');
}

export function closeModal() {
  document.getElementById('modalOverlay').classList.remove('show');
}

document.addEventListener('DOMContentLoaded', () => {
  buildNav();
  ensureNotificationPanel();
  syncShell();

  window.addEventListener('hashchange', handleRoute);
  handleRoute();

  document.getElementById('menuToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  document.getElementById('notificationBtn').addEventListener('click', event => {
    event.stopPropagation();
    document.getElementById('notificationPanel')?.classList.toggle('show');
  });

  document.addEventListener('click', event => {
    const panel = document.getElementById('notificationPanel');
    const button = document.getElementById('notificationBtn');
    if (panel && button && !button.contains(event.target)) {
      panel.classList.remove('show');
    }
  });

  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalOverlay').addEventListener('click', event => {
    if (event.target === event.currentTarget) closeModal();
  });
});

window.showToast = showToast;
window.showModal = showModal;
window.closeModal = closeModal;
window.navigate = navigate;
window.store = store;
window.handleRoute = handleRoute;
window.syncShell = syncShell;
