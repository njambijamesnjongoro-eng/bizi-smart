import test from 'node:test';
import assert from 'node:assert/strict';

import { DataStore, getDefaultData } from '../src/data.js';

test('credit sale increases customer balance and creates ledger records', () => {
  const store = new DataStore(getDefaultData());
  const beforeSales = store.getCreditSales().length;
  const beforeTransactions = store.getCreditTransactions().length;

  const sale = store.addSale({
    items: [{ productId: 1, qty: 2 }],
    subtotal: 370,
    tax: 59,
    total: 429,
    payment: 'credit',
    customerId: 3,
    dueDate: '2026-05-05',
  });

  const customer = store.getCustomer(3);
  const latestCreditSale = store.getCreditSales()[0];

  assert.equal(sale.payment, 'credit');
  assert.equal(store.getCreditSales().length, beforeSales + 1);
  assert.equal(store.getCreditTransactions().length, beforeTransactions + 1);
  assert.equal(latestCreditSale.saleId, sale.id);
  assert.equal(latestCreditSale.outstandingBalance, 429);
  assert.equal(customer.currentBalance, 429);
});

test('recordPayment reduces outstanding balance and customer exposure', () => {
  const store = new DataStore(getDefaultData());
  const outstandingBefore = store.getCreditSale(1).outstandingBalance;
  const customerBefore = store.getCustomer(1).currentBalance;

  const payment = store.recordPayment({
    creditSaleId: 1,
    amount: 400,
    method: 'cash',
    reference: 'RCPT-100',
  });

  assert.equal(payment.amount, 400);
  assert.equal(store.getCreditSale(1).outstandingBalance, outstandingBefore - 400);
  assert.equal(store.getCustomer(1).currentBalance, customerBefore - 400);
  assert.equal(store.getPayments()[0].reference, 'RCPT-100');
});
