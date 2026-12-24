import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBasePrice, calculateServicesTotal, calculateBookingTotal } from './bookingRules';

test('calculateBasePrice handles participants correctly', () => {
  assert.equal(calculateBasePrice(150000, 2), 300000);
  assert.equal(calculateBasePrice(200000, 1), 200000);
  assert.equal(calculateBasePrice(300000, 0), 0);
});

test('calculateServicesTotal aggregates add-on services properly', () => {
  const items = [
    { id: 1, price: 50000, quantity: 2 },
    { id: 2, price: 75000, quantity: 1 }
  ];
  assert.equal(calculateServicesTotal(items), 175000);
});

test('calculateBookingTotal computes base and grand totals accurately', () => {
  const result = calculateBookingTotal(150000, 3, [
    { id: 1, price: 50000, quantity: 3 }
  ]);
  assert.equal(result.basePrice, 450000);
  assert.equal(result.servicesTotal, 150000);
  assert.equal(result.grandTotal, 600000);
});
