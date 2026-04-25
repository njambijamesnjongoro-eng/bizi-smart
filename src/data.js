const STORAGE_KEY = 'bizismart_data';

const inMemoryStorage = (() => {
  let data = null;
  return {
    getItem() {
      return data;
    },
    setItem(_, value) {
      data = value;
    },
  };
})();

function getStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return inMemoryStorage;
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function formatDateTime(date) {
  return `${formatDate(date)} ${date.toTimeString().slice(0, 5)}`;
}

function parseDate(value) {
  if (!value) return null;
  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function daysBetween(from, to) {
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.max(0, Math.floor((to - from) / oneDay));
}

function startOfDay(date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function getDefaultData() {
  return {
    products: [
      { id: 1, name: 'Unga Maize Flour 2kg', sku: 'UNG001', price: 185, cost: 155, stock: 48, lowStockThreshold: 20, category: 'Groceries', unit: 'pcs' },
      { id: 2, name: 'Fresh Milk 500ml', sku: 'MLK001', price: 65, cost: 50, stock: 120, lowStockThreshold: 30, category: 'Dairy', unit: 'pcs' },
      { id: 3, name: 'Sugar 1kg', sku: 'SUG001', price: 180, cost: 150, stock: 35, lowStockThreshold: 20, category: 'Groceries', unit: 'pcs' },
      { id: 4, name: 'Bread White', sku: 'BRD001', price: 60, cost: 45, stock: 24, lowStockThreshold: 18, category: 'Bakery', unit: 'pcs' },
      { id: 5, name: 'Cooking Oil 1L', sku: 'OIL001', price: 320, cost: 270, stock: 18, lowStockThreshold: 20, category: 'Groceries', unit: 'pcs' },
      { id: 6, name: 'Rice 2kg', sku: 'RIC001', price: 280, cost: 230, stock: 42, lowStockThreshold: 20, category: 'Groceries', unit: 'pcs' },
      { id: 7, name: 'Tea Leaves 500g', sku: 'TEA001', price: 450, cost: 380, stock: 30, lowStockThreshold: 15, category: 'Beverages', unit: 'pcs' },
      { id: 8, name: 'Washing Soap', sku: 'SOP001', price: 95, cost: 70, stock: 60, lowStockThreshold: 25, category: 'Household', unit: 'pcs' },
      { id: 9, name: 'Paracetamol 500mg', sku: 'MED001', price: 50, cost: 25, stock: 200, lowStockThreshold: 50, category: 'Pharmacy', unit: 'strip', expiry: '2027-06-15' },
      { id: 10, name: 'Tissue Paper Roll', sku: 'TIS001', price: 150, cost: 110, stock: 80, lowStockThreshold: 25, category: 'Household', unit: 'pcs' },
      { id: 11, name: 'Eggs Tray (30)', sku: 'EGG001', price: 480, cost: 400, stock: 15, lowStockThreshold: 18, category: 'Dairy', unit: 'tray' },
      { id: 12, name: 'Soda 500ml', sku: 'SOD001', price: 70, cost: 50, stock: 144, lowStockThreshold: 30, category: 'Beverages', unit: 'pcs' },
    ],
    categories: ['Groceries', 'Dairy', 'Bakery', 'Beverages', 'Household', 'Pharmacy', 'Electronics', 'Stationery'],
    customers: [
      { id: 1, fullName: 'John Mwangi', phone: '0712345678', email: 'john.mwangi@example.com', creditLimit: 8000, currentBalance: 1160, paymentHistoryCount: 0, riskLevel: 'medium', lastPaymentDate: null, notes: 'Pays after weekly stock turnover.' },
      { id: 2, fullName: 'Mary Atieno', phone: '0722334455', email: 'mary.atieno@example.com', creditLimit: 12000, currentBalance: 460, paymentHistoryCount: 1, riskLevel: 'high', lastPaymentDate: '2026-04-22 10:15', notes: 'Requires reminders three days before due date.' },
      { id: 3, fullName: 'Peter Njoroge', phone: '0799887766', email: 'peter.njoroge@example.com', creditLimit: 15000, currentBalance: 0, paymentHistoryCount: 3, riskLevel: 'low', lastPaymentDate: '2026-04-18 09:00', notes: 'Reliable contractor account.' },
    ],
    sales: [
      { id: 1001, date: '2026-04-23 09:15', items: [{ productId: 1, qty: 2 }, { productId: 4, qty: 3 }], subtotal: 550, tax: 0, total: 550, payment: 'mpesa', mpesaRef: 'SHK7890ABC', status: 'completed' },
      { id: 1002, date: '2026-04-23 10:30', items: [{ productId: 2, qty: 5 }, { productId: 3, qty: 1 }], subtotal: 505, tax: 0, total: 505, payment: 'cash', status: 'completed' },
      { id: 1003, date: '2026-04-23 11:45', items: [{ productId: 7, qty: 1 }, { productId: 12, qty: 6 }], subtotal: 870, tax: 0, total: 870, payment: 'mpesa', mpesaRef: 'SHK1234DEF', status: 'completed' },
      { id: 1004, date: '2026-04-22 14:20', items: [{ productId: 5, qty: 2 }, { productId: 6, qty: 1 }], subtotal: 920, tax: 0, total: 920, payment: 'cash', status: 'completed' },
      { id: 1005, date: '2026-04-22 16:00', items: [{ productId: 9, qty: 10 }, { productId: 10, qty: 2 }], subtotal: 800, tax: 0, total: 800, payment: 'mpesa', mpesaRef: 'SHK5678GHI', status: 'completed' },
      { id: 1006, date: '2026-04-21 09:00', items: [{ productId: 11, qty: 3 }], subtotal: 1440, tax: 0, total: 1440, payment: 'cash', status: 'completed' },
      { id: 1007, date: '2026-04-23 15:10', items: [{ productId: 5, qty: 1 }, { productId: 6, qty: 3 }], subtotal: 1160, tax: 0, total: 1160, payment: 'credit', status: 'credit-active', customerId: 1, dueDate: '2026-04-30' },
      { id: 1008, date: '2026-04-18 10:10', items: [{ productId: 1, qty: 4 }, { productId: 8, qty: 2 }], subtotal: 930, tax: 0, total: 930, payment: 'credit', status: 'credit-partial', customerId: 2, dueDate: '2026-04-20' },
    ],
    creditSales: [
      { id: 1, saleId: 1007, customerId: 1, amountOwed: 1160, outstandingBalance: 1160, dueDate: '2026-04-30', createdAt: '2026-04-23 15:10', paymentStatus: 'pending', riskFlag: false, paymentMethod: 'pay-later' },
      { id: 2, saleId: 1008, customerId: 2, amountOwed: 930, outstandingBalance: 460, dueDate: '2026-04-20', createdAt: '2026-04-18 10:10', paymentStatus: 'partial', riskFlag: true, paymentMethod: 'pay-later' },
    ],
    payments: [
      { id: 1, creditSaleId: 2, customerId: 2, amount: 470, method: 'mpesa', reference: 'PAY123MPS', status: 'completed', createdAt: '2026-04-22 10:15' },
    ],
    creditTransactions: [
      { id: 1, creditSaleId: 1, customerId: 1, type: 'sale', amount: 1160, createdAt: '2026-04-23 15:10', notes: 'Credit sale created from POS checkout' },
      { id: 2, creditSaleId: 2, customerId: 2, type: 'sale', amount: 930, createdAt: '2026-04-18 10:10', notes: 'Credit sale created from POS checkout' },
      { id: 3, creditSaleId: 2, customerId: 2, type: 'payment', amount: 470, createdAt: '2026-04-22 10:15', notes: 'Partial repayment received via M-Pesa' },
    ],
    expenses: [
      { id: 1, date: '2026-04-23', description: 'Rent - April', amount: 25000, category: 'Rent' },
      { id: 2, date: '2026-04-22', description: 'Electricity Bill', amount: 4500, category: 'Utilities' },
      { id: 3, date: '2026-04-21', description: 'Stock Purchase - Supplier A', amount: 35000, category: 'Stock' },
      { id: 4, date: '2026-04-20', description: 'Transport', amount: 2000, category: 'Transport' },
      { id: 5, date: '2026-04-19', description: 'Staff Salary - Mary', amount: 15000, category: 'Salaries' },
    ],
    mpesaTransactions: [
      { id: 'M001', ref: 'SHK7890ABC', phone: '0712***890', amount: 550, date: '2026-04-23 09:15', status: 'completed', saleId: 1001 },
      { id: 'M002', ref: 'SHK1234DEF', phone: '0798***456', amount: 870, date: '2026-04-23 11:45', status: 'completed', saleId: 1003 },
      { id: 'M003', ref: 'SHK5678GHI', phone: '0723***123', amount: 800, date: '2026-04-22 16:00', status: 'completed', saleId: 1005 },
      { id: 'M004', ref: 'PAY123MPS', phone: '0722***455', amount: 470, date: '2026-04-22 10:15', status: 'completed', saleId: 1008 },
      { id: 'M005', ref: 'SHK9012JKL', phone: '0745***789', amount: 350, date: '2026-04-22 10:00', status: 'failed', saleId: null },
    ],
    notifications: [
      { id: 1, channel: 'inApp', eventType: 'stock-low', title: 'Low stock on Eggs Tray (30)', message: 'Only 15 trays remain. Reorder within the next 2 days.', severity: 'warning', recipient: 'Dashboard', status: 'delivered', attempts: 1, read: false, createdAt: '2026-04-23 08:15' },
      { id: 2, channel: 'sms', eventType: 'debt-reminder', title: 'Debt reminder queued', message: 'Reminder queued for Mary Atieno on overdue balance of KES 460.', severity: 'warning', recipient: '0722334455', status: 'queued', attempts: 0, read: false, createdAt: '2026-04-23 09:00' },
      { id: 3, channel: 'email', eventType: 'report', title: 'Weekly report sent', message: 'Executive summary emailed to john@bizismart.ke.', severity: 'info', recipient: 'john@bizismart.ke', status: 'delivered', attempts: 1, read: true, createdAt: '2026-04-23 06:30' },
      { id: 4, channel: 'sms', eventType: 'payment', title: 'SMS gateway retry needed', message: 'Payment confirmation for John Mwangi failed on first send and is waiting retry.', severity: 'danger', recipient: '0712345678', status: 'failed', attempts: 1, read: false, createdAt: '2026-04-23 15:12' },
    ],
    auditLogs: [
      { id: 1, action: 'credit_sale_created', actor: 'John Kamau', role: 'owner', targetId: 1, targetType: 'creditSale', summary: 'Created credit sale #1 for John Mwangi.', createdAt: '2026-04-23 15:10' },
      { id: 2, action: 'payment_recorded', actor: 'Grace Muthoni', role: 'accountant', targetId: 1, targetType: 'payment', summary: 'Recorded M-Pesa repayment of KES 470.', createdAt: '2026-04-22 10:15' },
    ],
    users: [
      { id: 1, name: 'John Kamau', email: 'john@bizismart.ke', role: 'owner', branch: 'Main Branch', status: 'active' },
      { id: 2, name: 'Mary Wanjiku', email: 'mary@bizismart.ke', role: 'cashier', branch: 'Main Branch', status: 'active' },
      { id: 3, name: 'Peter Ochieng', email: 'peter@bizismart.ke', role: 'manager', branch: 'Mombasa', status: 'active' },
      { id: 4, name: 'Grace Muthoni', email: 'grace@bizismart.ke', role: 'accountant', branch: 'Main Branch', status: 'active' },
    ],
    branches: [
      { id: 1, name: 'Main Branch', location: 'Nairobi CBD', status: 'active' },
      { id: 2, name: 'Mombasa Branch', location: 'Mombasa', status: 'active' },
      { id: 3, name: 'Kisumu Branch', location: 'Kisumu', status: 'inactive' },
    ],
    apiCatalog: [
      { method: 'GET', path: '/customers', scope: 'credit:read', description: 'List customers with balances, limits, and payment history.' },
      { method: 'POST', path: '/customers', scope: 'credit:write', description: 'Create or update customer credit profiles.' },
      { method: 'GET', path: '/credit-sales', scope: 'credit:read', description: 'Fetch outstanding, overdue, and settled credit sales.' },
      { method: 'POST', path: '/credit-sales', scope: 'credit:write', description: 'Create a pay-later sale from POS checkout.' },
      { method: 'POST', path: '/payments', scope: 'payments:write', description: 'Record cash or M-Pesa repayments and update balances.' },
      { method: 'GET', path: '/reports', scope: 'reports:read', description: 'Return sales, profit, inventory, and credit analytics.' },
      { method: 'POST', path: '/notifications', scope: 'notifications:write', description: 'Queue SMS, email, and in-app notifications with retries.' },
    ],
    currentUserId: 1,
    nextSaleId: 1009,
    nextProductId: 13,
    nextExpenseId: 6,
    nextCustomerId: 4,
    nextCreditSaleId: 3,
    nextPaymentId: 2,
    nextCreditTransactionId: 4,
    nextNotificationId: 5,
    nextAuditId: 3,
    nextMpesaId: 6,
  };
}

function ensureDataShape(raw = {}) {
  const defaults = getDefaultData();
  return {
    ...defaults,
    ...raw,
    products: raw.products || defaults.products,
    categories: raw.categories || defaults.categories,
    customers: raw.customers || defaults.customers,
    sales: raw.sales || defaults.sales,
    creditSales: raw.creditSales || defaults.creditSales,
    payments: raw.payments || defaults.payments,
    creditTransactions: raw.creditTransactions || defaults.creditTransactions,
    expenses: raw.expenses || defaults.expenses,
    mpesaTransactions: raw.mpesaTransactions || defaults.mpesaTransactions,
    notifications: raw.notifications || defaults.notifications,
    auditLogs: raw.auditLogs || defaults.auditLogs,
    users: raw.users || defaults.users,
    branches: raw.branches || defaults.branches,
    apiCatalog: raw.apiCatalog || defaults.apiCatalog,
    nextSaleId: raw.nextSaleId || defaults.nextSaleId,
    nextProductId: raw.nextProductId || defaults.nextProductId,
    nextExpenseId: raw.nextExpenseId || defaults.nextExpenseId,
    nextCustomerId: raw.nextCustomerId || defaults.nextCustomerId,
    nextCreditSaleId: raw.nextCreditSaleId || defaults.nextCreditSaleId,
    nextPaymentId: raw.nextPaymentId || defaults.nextPaymentId,
    nextCreditTransactionId: raw.nextCreditTransactionId || defaults.nextCreditTransactionId,
    nextNotificationId: raw.nextNotificationId || defaults.nextNotificationId,
    nextAuditId: raw.nextAuditId || defaults.nextAuditId,
    nextMpesaId: raw.nextMpesaId || defaults.nextMpesaId,
  };
}

export class DataStore {
  constructor(seedData = null) {
    this.storage = getStorage();
    this.data = seedData ? ensureDataShape(seedData) : this.load();
    this.cart = [];
    this.refreshDerivedState();
  }

  load() {
    try {
      const saved = this.storage.getItem(STORAGE_KEY);
      return saved ? ensureDataShape(JSON.parse(saved)) : getDefaultData();
    } catch {
      return getDefaultData();
    }
  }

  save() {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  }

  reset() {
    this.data = getDefaultData();
    this.cart = [];
    this.refreshDerivedState();
    this.save();
  }

  refreshDerivedState() {
    const today = startOfDay(new Date());
    this.data.creditSales = this.data.creditSales.map(creditSale => {
      const customer = this.getCustomer(creditSale.customerId);
      const dueDate = parseDate(creditSale.dueDate);
      const isOverdue = dueDate ? startOfDay(dueDate) < today && creditSale.outstandingBalance > 0 : false;
      const utilization = customer ? customer.currentBalance / Math.max(customer.creditLimit, 1) : 0;
      return {
        ...creditSale,
        paymentStatus: creditSale.outstandingBalance <= 0
          ? 'paid'
          : isOverdue
            ? 'overdue'
            : creditSale.outstandingBalance < creditSale.amountOwed
              ? 'partial'
              : 'pending',
        riskFlag: isOverdue || utilization >= 0.8,
      };
    });

    this.data.customers = this.data.customers.map(customer => {
      const sales = this.data.creditSales.filter(item => item.customerId === customer.id);
      const balance = sales.reduce((sum, item) => sum + item.outstandingBalance, 0);
      const latestPayment = this.data.payments
        .filter(payment => payment.customerId === customer.id)
        .sort((a, b) => parseDate(b.createdAt) - parseDate(a.createdAt))[0];
      const overdueSales = sales.filter(item => item.paymentStatus === 'overdue').length;
      const utilization = balance / Math.max(customer.creditLimit, 1);
      let riskLevel = 'low';
      if (overdueSales > 0 || utilization >= 0.8) riskLevel = 'high';
      else if (utilization >= 0.45) riskLevel = 'medium';

      return {
        ...customer,
        currentBalance: balance,
        paymentHistoryCount: this.data.payments.filter(payment => payment.customerId === customer.id).length,
        lastPaymentDate: latestPayment?.createdAt || customer.lastPaymentDate || null,
        riskLevel,
      };
    });

    this.save();
  }

  getCurrentUser() {
    return this.data.users.find(user => user.id === this.data.currentUserId) || this.data.users[0];
  }

  canAccessFinancials() {
    return ['owner', 'manager', 'accountant'].includes(this.getCurrentUser().role);
  }

  addAuditLog(action, summary, targetId, targetType) {
    this.data.auditLogs.unshift({
      id: this.data.nextAuditId++,
      action,
      actor: this.getCurrentUser().name,
      role: this.getCurrentUser().role,
      targetId,
      targetType,
      summary,
      createdAt: formatDateTime(new Date()),
    });
  }

  queueNotification({ channel = 'inApp', eventType, title, message, severity = 'info', recipient = 'Dashboard', status = 'queued' }) {
    const notification = {
      id: this.data.nextNotificationId++,
      channel,
      eventType,
      title,
      message,
      severity,
      recipient,
      status,
      attempts: status === 'delivered' ? 1 : 0,
      read: false,
      createdAt: formatDateTime(new Date()),
    };
    this.data.notifications.unshift(notification);
    return notification;
  }

  markNotificationRead(id) {
    const notification = this.data.notifications.find(item => item.id === id);
    if (notification) {
      notification.read = true;
      this.save();
    }
  }

  retryNotification(id) {
    const notification = this.data.notifications.find(item => item.id === id);
    if (!notification) return null;
    notification.attempts += 1;
    notification.status = notification.attempts >= 2 ? 'delivered' : 'queued';
    notification.read = false;
    notification.createdAt = formatDateTime(new Date());
    this.addAuditLog('notification_retry', `Retried ${notification.channel} notification #${notification.id}.`, notification.id, 'notification');
    this.save();
    return notification;
  }

  getNotifications() {
    return [...this.data.notifications];
  }

  getUnreadNotifications() {
    return this.data.notifications.filter(item => !item.read);
  }

  getNotificationSummary() {
    return {
      unread: this.getUnreadNotifications().length,
      failed: this.data.notifications.filter(item => item.status === 'failed').length,
      queued: this.data.notifications.filter(item => item.status === 'queued').length,
      delivered: this.data.notifications.filter(item => item.status === 'delivered').length,
    };
  }

  getProducts() {
    return this.data.products;
  }

  getProduct(id) {
    return this.data.products.find(product => product.id === id);
  }

  addProduct(product) {
    product.id = this.data.nextProductId++;
    product.lowStockThreshold = Number(product.lowStockThreshold) || 20;
    this.data.products.push(product);
    this.save();
    return product;
  }

  updateProduct(id, updates) {
    const index = this.data.products.findIndex(product => product.id === id);
    if (index >= 0) {
      Object.assign(this.data.products[index], updates);
      this.save();
    }
  }

  deleteProduct(id) {
    this.data.products = this.data.products.filter(product => product.id !== id);
    this.save();
  }

  getCustomers() {
    return [...this.data.customers];
  }

  getCustomer(id) {
    return this.data.customers.find(customer => customer.id === id);
  }

  addCustomer(customer) {
    const entry = {
      id: this.data.nextCustomerId++,
      fullName: customer.fullName,
      phone: customer.phone,
      email: customer.email || '',
      creditLimit: Number(customer.creditLimit) || 0,
      currentBalance: 0,
      paymentHistoryCount: 0,
      riskLevel: 'low',
      lastPaymentDate: null,
      notes: customer.notes || '',
    };
    this.data.customers.unshift(entry);
    this.addAuditLog('customer_created', `Created customer profile for ${entry.fullName}.`, entry.id, 'customer');
    this.save();
    return entry;
  }

  updateCustomer(id, updates) {
    const customer = this.getCustomer(id);
    if (!customer) return null;
    Object.assign(customer, {
      ...updates,
      creditLimit: updates.creditLimit !== undefined ? Number(updates.creditLimit) : customer.creditLimit,
    });
    this.addAuditLog('customer_updated', `Updated credit profile for ${customer.fullName}.`, id, 'customer');
    this.refreshDerivedState();
    return customer;
  }

  getSales() {
    return [...this.data.sales];
  }

  addSale(saleInput) {
    const saleDate = formatDateTime(new Date());
    const subtotal = saleInput.subtotal ?? saleInput.total ?? this.calculateCartSubtotal();
    const tax = saleInput.tax ?? 0;
    const total = saleInput.total ?? subtotal + tax;
    const sale = {
      id: this.data.nextSaleId++,
      date: saleDate,
      items: saleInput.items,
      subtotal,
      tax,
      total,
      payment: saleInput.payment,
      customerId: saleInput.customerId || null,
      dueDate: saleInput.dueDate || null,
      mpesaRef: saleInput.payment === 'mpesa'
        ? (saleInput.mpesaRef || `SHK${Math.random().toString(36).slice(2, 10).toUpperCase()}`)
        : null,
      status: saleInput.payment === 'credit' ? 'credit-active' : 'completed',
    };

    this.data.sales.unshift(sale);
    sale.items.forEach(item => {
      const product = this.getProduct(item.productId);
      if (product) {
        product.stock = Math.max(0, product.stock - item.qty);
      }
    });

    if (sale.payment === 'mpesa') {
      this.data.mpesaTransactions.unshift({
        id: `M${String(this.data.nextMpesaId++).padStart(3, '0')}`,
        ref: sale.mpesaRef,
        phone: saleInput.phone || '07********',
        amount: total,
        date: saleDate,
        status: 'completed',
        saleId: sale.id,
      });
    }

    if (sale.payment === 'credit') {
      const customer = this.getCustomer(sale.customerId);
      const creditSale = {
        id: this.data.nextCreditSaleId++,
        saleId: sale.id,
        customerId: sale.customerId,
        amountOwed: total,
        outstandingBalance: total,
        dueDate: saleInput.dueDate,
        createdAt: saleDate,
        paymentStatus: 'pending',
        riskFlag: false,
        paymentMethod: 'pay-later',
      };
      this.data.creditSales.unshift(creditSale);
      this.data.creditTransactions.unshift({
        id: this.data.nextCreditTransactionId++,
        creditSaleId: creditSale.id,
        customerId: sale.customerId,
        type: 'sale',
        amount: total,
        createdAt: saleDate,
        notes: `Credit sale created for ${customer?.fullName || 'customer account'}`,
      });
      this.addAuditLog('credit_sale_created', `Created credit sale #${creditSale.id} for ${customer?.fullName || 'customer account'}.`, creditSale.id, 'creditSale');
      this.queueNotification({
        channel: 'inApp',
        eventType: 'credit-sale',
        title: 'Credit sale created',
        message: `${customer?.fullName || 'Customer'} now owes ${formatKES(total)} due on ${saleInput.dueDate}.`,
        severity: 'warning',
        status: 'delivered',
      });
      this.queueNotification({
        channel: 'sms',
        eventType: 'debt-reminder',
        title: 'Debt reminder scheduled',
        message: `Reminder prepared for ${customer?.fullName || 'customer'} on ${saleInput.dueDate}.`,
        recipient: customer?.phone || 'Unknown',
      });
    } else {
      this.queueNotification({
        channel: 'inApp',
        eventType: 'sale',
        title: 'New sale completed',
        message: `${formatKES(total)} received via ${sale.payment === 'mpesa' ? 'M-Pesa' : 'cash'}.`,
        severity: 'info',
        status: 'delivered',
      });
    }

    this.refreshDerivedState();
    return sale;
  }

  getCreditSales() {
    return [...this.data.creditSales];
  }

  getCreditSale(id) {
    return this.data.creditSales.find(item => item.id === id);
  }

  recordPayment(paymentInput) {
    const creditSale = this.getCreditSale(Number(paymentInput.creditSaleId));
    if (!creditSale) return null;

    const amount = Number(paymentInput.amount);
    if (amount <= 0) return null;

    const payment = {
      id: this.data.nextPaymentId++,
      creditSaleId: creditSale.id,
      customerId: creditSale.customerId,
      amount,
      method: paymentInput.method,
      reference: paymentInput.reference || (paymentInput.method === 'mpesa'
        ? `PAY${Math.random().toString(36).slice(2, 8).toUpperCase()}`
        : `CASH-${this.data.nextPaymentId}`),
      status: 'completed',
      createdAt: formatDateTime(new Date()),
    };

    creditSale.outstandingBalance = Math.max(0, creditSale.outstandingBalance - amount);
    this.data.payments.unshift(payment);
    this.data.creditTransactions.unshift({
      id: this.data.nextCreditTransactionId++,
      creditSaleId: creditSale.id,
      customerId: creditSale.customerId,
      type: 'payment',
      amount,
      createdAt: payment.createdAt,
      notes: `${payment.method === 'mpesa' ? 'M-Pesa' : 'Cash'} repayment received`,
    });

    if (payment.method === 'mpesa') {
      const customer = this.getCustomer(creditSale.customerId);
      this.data.mpesaTransactions.unshift({
        id: `M${String(this.data.nextMpesaId++).padStart(3, '0')}`,
        ref: payment.reference,
        phone: customer?.phone?.replace(/^(\d{4}).*(\d{3})$/, '$1***$2') || '07********',
        amount,
        date: payment.createdAt,
        status: 'completed',
        saleId: creditSale.saleId,
      });
    }

    const customer = this.getCustomer(creditSale.customerId);
    this.addAuditLog('payment_recorded', `Recorded ${payment.method} repayment of ${formatKES(amount)} for ${customer?.fullName || 'customer'}.`, payment.id, 'payment');
    this.queueNotification({
      channel: 'inApp',
      eventType: 'payment',
      title: 'Payment received',
      message: `${customer?.fullName || 'Customer'} paid ${formatKES(amount)} via ${payment.method === 'mpesa' ? 'M-Pesa' : 'cash'}.`,
      severity: 'success',
      status: 'delivered',
    });
    this.queueNotification({
      channel: 'sms',
      eventType: 'payment',
      title: 'Payment confirmation queued',
      message: `Confirmation queued for ${customer?.fullName || 'customer'} after payment of ${formatKES(amount)}.`,
      recipient: customer?.phone || 'Unknown',
      status: payment.method === 'mpesa' ? 'failed' : 'queued',
    });

    this.refreshDerivedState();
    return payment;
  }

  getPayments() {
    return [...this.data.payments];
  }

  getCreditTransactions() {
    return [...this.data.creditTransactions];
  }

  getExpenses() {
    return [...this.data.expenses];
  }

  addExpense(expense) {
    const entry = {
      ...expense,
      id: this.data.nextExpenseId++,
    };
    this.data.expenses.unshift(entry);
    this.addAuditLog('expense_recorded', `Recorded expense ${entry.description} for ${formatKES(entry.amount)}.`, entry.id, 'expense');
    this.save();
    return entry;
  }

  addToCart(productId) {
    const existing = this.cart.find(item => item.productId === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      this.cart.push({ productId, qty: 1 });
    }
  }

  removeFromCart(productId) {
    this.cart = this.cart.filter(item => item.productId !== productId);
  }

  updateCartQty(productId, qty) {
    const item = this.cart.find(entry => entry.productId === productId);
    if (!item) return;
    if (qty <= 0) {
      this.removeFromCart(productId);
    } else {
      item.qty = qty;
    }
  }

  clearCart() {
    this.cart = [];
  }

  calculateCartSubtotal() {
    return this.cart.reduce((sum, item) => {
      const product = this.getProduct(item.productId);
      return sum + (product ? product.price * item.qty : 0);
    }, 0);
  }

  getCartTotal() {
    return this.calculateCartSubtotal();
  }

  getSaleDate(sale) {
    return parseDate(sale.date) || new Date();
  }

  getTodaySales() {
    const today = formatDate(new Date());
    return this.data.sales.filter(sale => sale.date.startsWith(today));
  }

  getTotalRevenue() {
    return this.data.sales.reduce((sum, sale) => sum + sale.total, 0);
  }

  getCollectedCashflow() {
    const immediateCollections = this.data.sales
      .filter(sale => sale.payment !== 'credit')
      .reduce((sum, sale) => sum + sale.total, 0);
    const repayments = this.data.payments.reduce((sum, payment) => sum + payment.amount, 0);
    return immediateCollections + repayments;
  }

  getTotalExpenses() {
    return this.data.expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  getOutstandingCredit() {
    return this.data.creditSales.reduce((sum, item) => sum + item.outstandingBalance, 0);
  }

  getOverdueCreditSales() {
    return this.data.creditSales.filter(item => item.paymentStatus === 'overdue');
  }

  getTopDebtors(limit = 5) {
    return [...this.data.customers]
      .sort((a, b) => b.currentBalance - a.currentBalance)
      .slice(0, limit);
  }

  getLowStockProducts() {
    return this.data.products.filter(product => product.stock <= (product.lowStockThreshold || 20));
  }

  getDeadStockProducts(days = 14) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return this.data.products.filter(product => {
      const lastSale = this.getLastSaleForProduct(product.id);
      return !lastSale || this.getSaleDate(lastSale) < cutoff;
    });
  }

  getLastSaleForProduct(productId) {
    return this.data.sales
      .filter(sale => sale.items.some(item => item.productId === productId))
      .sort((a, b) => this.getSaleDate(b) - this.getSaleDate(a))[0] || null;
  }

  getProductUnitsSold(productId, days = null) {
    const cutoff = days ? new Date(Date.now() - days * 86400000) : null;
    return this.data.sales.reduce((sum, sale) => {
      const saleDate = this.getSaleDate(sale);
      if (cutoff && saleDate < cutoff) return sum;
      return sum + sale.items
        .filter(item => item.productId === productId)
        .reduce((qtySum, item) => qtySum + item.qty, 0);
    }, 0);
  }

  getTopSellingProducts(limit = 5) {
    return [...this.data.products]
      .map(product => {
        const unitsSold = this.getProductUnitsSold(product.id);
        return {
          ...product,
          unitsSold,
          revenue: unitsSold * product.price,
          margin: product.price - product.cost,
        };
      })
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, limit);
  }

  getDashboardMetrics() {
    const todaySales = this.getTodaySales();
    const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0);
    const todayExpenses = this.data.expenses
      .filter(expense => expense.date === formatDate(new Date()))
      .reduce((sum, expense) => sum + expense.amount, 0);

    return {
      totalSalesToday: todayRevenue,
      totalExpenses: this.getTotalExpenses(),
      netProfit: this.getCollectedCashflow() - this.getTotalExpenses(),
      outstandingCredit: this.getOutstandingCredit(),
      collectedCashflow: this.getCollectedCashflow(),
      overdueDebt: this.getOverdueCreditSales().reduce((sum, item) => sum + item.outstandingBalance, 0),
      todayExpenses,
      topProducts: this.getTopSellingProducts(5),
    };
  }

  getSalesSeries(days = 7) {
    const buckets = [];
    for (let offset = days - 1; offset >= 0; offset -= 1) {
      const day = new Date();
      day.setDate(day.getDate() - offset);
      const label = formatDate(day).slice(5);
      const dayKey = formatDate(day);
      const sales = this.data.sales.filter(sale => sale.date.startsWith(dayKey));
      const repayments = this.data.payments.filter(payment => payment.createdAt.startsWith(dayKey));
      buckets.push({
        label,
        revenue: sales.reduce((sum, sale) => sum + sale.total, 0),
        collections: sales.filter(sale => sale.payment !== 'credit').reduce((sum, sale) => sum + sale.total, 0)
          + repayments.reduce((sum, payment) => sum + payment.amount, 0),
      });
    }
    return buckets;
  }

  getSalesByCategory() {
    const totals = {};
    this.data.sales.forEach(sale => {
      sale.items.forEach(item => {
        const product = this.getProduct(item.productId);
        if (!product) return;
        totals[product.category] = (totals[product.category] || 0) + item.qty * product.price;
      });
    });
    return Object.entries(totals).map(([label, value]) => ({ label, value }));
  }

  getPaymentMix() {
    const totals = { cash: 0, mpesa: 0, credit: 0 };
    this.data.sales.forEach(sale => {
      totals[sale.payment] = (totals[sale.payment] || 0) + sale.total;
    });
    this.data.payments.forEach(payment => {
      totals[payment.method] = (totals[payment.method] || 0) + payment.amount;
    });
    return totals;
  }

  getProfitByProduct(limit = 5) {
    return this.getTopSellingProducts(limit).map(product => ({
      name: product.name,
      revenue: product.revenue,
      profit: product.unitsSold * (product.price - product.cost),
      marginPercent: product.price ? Math.round(((product.price - product.cost) / product.price) * 100) : 0,
    }));
  }

  getCreditSummary() {
    const totalOwed = this.data.creditSales.reduce((sum, item) => sum + item.amountOwed, 0);
    const outstanding = this.getOutstandingCredit();
    const overdueBalance = this.getOverdueCreditSales().reduce((sum, item) => sum + item.outstandingBalance, 0);
    const paidThisWeek = this.data.payments
      .filter(payment => this.getSaleDate({ date: payment.createdAt }) >= new Date(Date.now() - 7 * 86400000))
      .reduce((sum, payment) => sum + payment.amount, 0);

    return {
      totalOwed,
      outstanding,
      overdueBalance,
      paidThisWeek,
      topDebtors: this.getTopDebtors(5),
    };
  }

  getInventorySummary() {
    return {
      totalProducts: this.data.products.length,
      lowStock: this.getLowStockProducts(),
      deadStock: this.getDeadStockProducts(14),
    };
  }

  getWeeklySalesComparison() {
    const now = new Date();
    const startCurrent = new Date(now);
    startCurrent.setDate(now.getDate() - 7);
    const startPrevious = new Date(now);
    startPrevious.setDate(now.getDate() - 14);

    const current = this.data.sales
      .filter(sale => this.getSaleDate(sale) >= startCurrent)
      .reduce((sum, sale) => sum + sale.total, 0);
    const previous = this.data.sales
      .filter(sale => {
        const date = this.getSaleDate(sale);
        return date >= startPrevious && date < startCurrent;
      })
      .reduce((sum, sale) => sum + sale.total, 0);

    return {
      current,
      previous,
      deltaPercent: previous ? Math.round(((current - previous) / previous) * 100) : 0,
    };
  }

  getSmartInsights() {
    const insights = [];
    const now = new Date();

    this.getLowStockProducts().slice(0, 2).forEach(product => {
      const avgDaily = this.getProductUnitsSold(product.id, 7) / 7;
      if (avgDaily > 0) {
        const runoutDays = Math.max(1, Math.round(product.stock / avgDaily));
        insights.push({
          type: 'inventory',
          severity: runoutDays <= 3 ? 'danger' : 'warning',
          title: `${product.name} may run out soon`,
          message: `Stock for ${product.name} will run out in about ${runoutDays} day${runoutDays === 1 ? '' : 's'} at the current sales pace.`,
        });
      }
    });

    const comparison = this.getWeeklySalesComparison();
    if (comparison.previous > 0 && comparison.deltaPercent <= -20) {
      insights.push({
        type: 'sales',
        severity: 'warning',
        title: 'Weekly sales are down',
        message: `Sales dropped by ${Math.abs(comparison.deltaPercent)}% compared with the previous 7-day period.`,
      });
    }

    this.getOverdueCreditSales().slice(0, 2).forEach(creditSale => {
      const customer = this.getCustomer(creditSale.customerId);
      const dueDate = parseDate(creditSale.dueDate);
      const overdueDays = dueDate ? daysBetween(startOfDay(dueDate), startOfDay(now)) : 0;
      insights.push({
        type: 'credit',
        severity: 'danger',
        title: `${customer?.fullName || 'Customer'} is overdue`,
        message: `${customer?.fullName || 'Customer'} is overdue by ${overdueDays} day${overdueDays === 1 ? '' : 's'} with ${formatKES(creditSale.outstandingBalance)} still outstanding.`,
      });
    });

    if (!insights.length) {
      insights.push({
        type: 'system',
        severity: 'info',
        title: 'Operations are steady',
        message: 'No urgent risks were detected in sales, stock, or customer credit today.',
      });
    }

    return insights;
  }

  getReportCards() {
    const dashboard = this.getDashboardMetrics();
    const credit = this.getCreditSummary();
    const inventory = this.getInventorySummary();

    return {
      sales: {
        daily: dashboard.totalSalesToday,
        weekly: this.getSalesSeries(7).reduce((sum, bucket) => sum + bucket.revenue, 0),
        monthly: this.data.sales.reduce((sum, sale) => sum + sale.total, 0),
      },
      profit: {
        revenue: this.getCollectedCashflow(),
        expenses: this.getTotalExpenses(),
        netProfit: dashboard.netProfit,
      },
      inventory: {
        totalProducts: inventory.totalProducts,
        lowStockCount: inventory.lowStock.length,
        deadStockCount: inventory.deadStock.length,
      },
      credit,
    };
  }

  getAuditLogs() {
    return [...this.data.auditLogs];
  }

  getUsers() {
    return [...this.data.users];
  }

  getBranches() {
    return [...this.data.branches];
  }

  getMpesaTransactions() {
    return [...this.data.mpesaTransactions];
  }

  getCategories() {
    return [...this.data.categories];
  }

  getApiCatalog() {
    return [...this.data.apiCatalog];
  }
}

export const store = new DataStore();

export function formatKES(value) {
  return `KES ${Number(value || 0).toLocaleString()}`;
}

export { getDefaultData, formatDate, formatDateTime, parseDate };
