// Mock data store with localStorage persistence
const STORAGE_KEY = 'bizismart_data';

function getDefaultData() {
  return {
    products: [
      { id: 1, name: 'Unga Maize Flour 2kg', sku: 'UNG001', price: 185, cost: 155, stock: 48, category: 'Groceries', unit: 'pcs' },
      { id: 2, name: 'Fresh Milk 500ml', sku: 'MLK001', price: 65, cost: 50, stock: 120, category: 'Dairy', unit: 'pcs' },
      { id: 3, name: 'Sugar 1kg', sku: 'SUG001', price: 180, cost: 150, stock: 35, category: 'Groceries', unit: 'pcs' },
      { id: 4, name: 'Bread White', sku: 'BRD001', price: 60, cost: 45, stock: 24, category: 'Bakery', unit: 'pcs' },
      { id: 5, name: 'Cooking Oil 1L', sku: 'OIL001', price: 320, cost: 270, stock: 18, category: 'Groceries', unit: 'pcs' },
      { id: 6, name: 'Rice 2kg', sku: 'RIC001', price: 280, cost: 230, stock: 42, category: 'Groceries', unit: 'pcs' },
      { id: 7, name: 'Tea Leaves 500g', sku: 'TEA001', price: 450, cost: 380, stock: 30, category: 'Beverages', unit: 'pcs' },
      { id: 8, name: 'Washing Soap', sku: 'SOP001', price: 95, cost: 70, stock: 60, category: 'Household', unit: 'pcs' },
      { id: 9, name: 'Paracetamol 500mg', sku: 'MED001', price: 50, cost: 25, stock: 200, category: 'Pharmacy', unit: 'strip', expiry: '2027-06-15' },
      { id: 10, name: 'Tissue Paper Roll', sku: 'TIS001', price: 150, cost: 110, stock: 80, category: 'Household', unit: 'pcs' },
      { id: 11, name: 'Eggs Tray (30)', sku: 'EGG001', price: 480, cost: 400, stock: 15, category: 'Dairy', unit: 'tray' },
      { id: 12, name: 'Soda 500ml', sku: 'SOD001', price: 70, cost: 50, stock: 144, category: 'Beverages', unit: 'pcs' },
    ],
    categories: ['Groceries', 'Dairy', 'Bakery', 'Beverages', 'Household', 'Pharmacy', 'Electronics', 'Stationery'],
    sales: [
      { id: 1001, date: '2026-04-23 09:15', items: [{ productId: 1, qty: 2 }, { productId: 4, qty: 3 }], total: 550, payment: 'mpesa', mpesaRef: 'SHK7890ABC', status: 'completed' },
      { id: 1002, date: '2026-04-23 10:30', items: [{ productId: 2, qty: 5 }, { productId: 3, qty: 1 }], total: 505, payment: 'cash', status: 'completed' },
      { id: 1003, date: '2026-04-23 11:45', items: [{ productId: 7, qty: 1 }, { productId: 12, qty: 6 }], total: 870, payment: 'mpesa', mpesaRef: 'SHK1234DEF', status: 'completed' },
      { id: 1004, date: '2026-04-22 14:20', items: [{ productId: 5, qty: 2 }, { productId: 6, qty: 1 }], total: 920, payment: 'cash', status: 'completed' },
      { id: 1005, date: '2026-04-22 16:00', items: [{ productId: 9, qty: 10 }, { productId: 10, qty: 2 }], total: 800, payment: 'mpesa', mpesaRef: 'SHK5678GHI', status: 'completed' },
      { id: 1006, date: '2026-04-21 09:00', items: [{ productId: 11, qty: 3 }], total: 1440, payment: 'cash', status: 'completed' },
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
      { id: 'M004', ref: 'SHK9012JKL', phone: '0745***789', amount: 350, date: '2026-04-22 10:00', status: 'failed', saleId: null },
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
    nextSaleId: 1007,
    nextProductId: 13,
    nextExpenseId: 6,
  };
}

class DataStore {
  constructor() {
    this.data = this.load();
    this.cart = [];
  }
  load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : getDefaultData();
    } catch { return getDefaultData(); }
  }
  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  }
  reset() {
    this.data = getDefaultData();
    this.cart = [];
    this.save();
  }

  // Products
  getProducts() { return this.data.products; }
  getProduct(id) { return this.data.products.find(p => p.id === id); }
  addProduct(p) { p.id = this.data.nextProductId++; this.data.products.push(p); this.save(); return p; }
  updateProduct(id, updates) {
    const i = this.data.products.findIndex(p => p.id === id);
    if (i >= 0) { Object.assign(this.data.products[i], updates); this.save(); }
  }
  deleteProduct(id) { this.data.products = this.data.products.filter(p => p.id !== id); this.save(); }

  // Sales
  getSales() { return this.data.sales; }
  addSale(sale) {
    sale.id = this.data.nextSaleId++;
    sale.date = new Date().toLocaleString('en-GB', { hour12: false });
    sale.status = 'completed';
    this.data.sales.unshift(sale);
    // Deduct stock
    sale.items.forEach(item => {
      const prod = this.getProduct(item.productId);
      if (prod) prod.stock = Math.max(0, prod.stock - item.qty);
    });
    this.save();
    return sale;
  }

  // Expenses
  getExpenses() { return this.data.expenses; }
  addExpense(e) { e.id = this.data.nextExpenseId++; this.data.expenses.unshift(e); this.save(); return e; }

  // Cart
  addToCart(productId) {
    const existing = this.cart.find(c => c.productId === productId);
    if (existing) { existing.qty++; }
    else { this.cart.push({ productId, qty: 1 }); }
  }
  removeFromCart(productId) { this.cart = this.cart.filter(c => c.productId !== productId); }
  updateCartQty(productId, qty) {
    const item = this.cart.find(c => c.productId === productId);
    if (item) { if (qty <= 0) this.removeFromCart(productId); else item.qty = qty; }
  }
  clearCart() { this.cart = []; }
  getCartTotal() {
    return this.cart.reduce((sum, item) => {
      const prod = this.getProduct(item.productId);
      return sum + (prod ? prod.price * item.qty : 0);
    }, 0);
  }

  // Stats
  getTodaySales() {
    const today = new Date().toISOString().slice(0, 10);
    return this.data.sales.filter(s => s.date.includes(today.replace(/-/g, '/')));
  }
  getTotalRevenue() { return this.data.sales.reduce((s, sale) => s + sale.total, 0); }
  getTotalExpenses() { return this.data.expenses.reduce((s, e) => s + e.amount, 0); }
  getLowStockProducts() { return this.data.products.filter(p => p.stock <= 20); }

  getUsers() { return this.data.users; }
  getBranches() { return this.data.branches; }
  getMpesaTransactions() { return this.data.mpesaTransactions; }
  getCategories() { return this.data.categories; }
}

export const store = new DataStore();
export function formatKES(n) { return 'KES ' + Number(n).toLocaleString(); }
