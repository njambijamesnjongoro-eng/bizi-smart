import { store } from './data.js';
import { renderDashboard, initDashboard } from './dashboard.js';
import { renderPOS, initPOS } from './pos.js';
import { renderInventory, initInventory } from './inventory.js';
import { renderAccounting, initAccounting } from './accounting.js';
import { renderMpesa } from './mpesa.js';
import { renderReports, initReports } from './reports.js';
import { renderUsers } from './users.js';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'pos', label: 'Point of Sale', icon: '🛒' },
  { id: 'inventory', label: 'Inventory', icon: '📦' },
  { id: 'accounting', label: 'Accounting', icon: '💰' },
  { id: 'mpesa', label: 'M-Pesa', icon: '📱' },
  { id: 'reports', label: 'Reports', icon: '📈' },
  { id: 'users', label: 'Users', icon: '👥' },
];

const modules = {
  dashboard: { render: renderDashboard, init: initDashboard, title: 'Dashboard' },
  pos: { render: renderPOS, init: initPOS, title: 'Point of Sale' },
  inventory: { render: renderInventory, init: initInventory, title: 'Inventory Management' },
  accounting: { render: renderAccounting, init: initAccounting, title: 'Accounting' },
  mpesa: { render: renderMpesa, init: null, title: 'M-Pesa Payments' },
  reports: { render: renderReports, init: initReports, title: 'Reports & Analytics' },
  users: { render: renderUsers, init: null, title: 'User Management' },
};

function buildNav() {
  const nav = document.getElementById('sidebarNav');
  nav.innerHTML = navItems.map(n =>
    `<button class="nav-item" data-page="${n.id}"><span style="font-size:1.2rem">${n.icon}</span><span class="nav-label">${n.label}</span></button>`
  ).join('');
  nav.addEventListener('click', e => {
    const btn = e.target.closest('.nav-item');
    if (btn) navigate(btn.dataset.page);
  });
}

function navigate(page) {
  window.location.hash = page;
}

function handleRoute() {
  const page = (window.location.hash.slice(1) || 'dashboard');
  const mod = modules[page];
  if (!mod) return navigate('dashboard');

  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
  document.getElementById('pageTitle').textContent = mod.title;
  const area = document.getElementById('contentArea');
  area.innerHTML = mod.render(store);
  if (mod.init) mod.init(store, area);

  // Close sidebar on mobile
  document.getElementById('sidebar').classList.remove('open');
}

export function showToast(msg, type = 'success') {
  const c = document.getElementById('toastContainer');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3000);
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

// Init
document.addEventListener('DOMContentLoaded', () => {
  buildNav();
  window.addEventListener('hashchange', handleRoute);
  handleRoute();

  document.getElementById('menuToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalOverlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal();
  });
});

// Make helpers available globally for module onclick handlers
window.showToast = showToast;
window.showModal = showModal;
window.closeModal = closeModal;
window.navigate = navigate;
window.store = store;
window.handleRoute = handleRoute;
