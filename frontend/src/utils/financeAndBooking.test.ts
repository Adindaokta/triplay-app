import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateBookingTotal, formatRupiah } from './bookingRules.ts';
import { MONTHLY_FINANCE_STATS } from '../data/triplayData.ts';

describe('Booking & Finance Logic', () => {
  it('correctly calculates base price and total with services', () => {
    const paxPrice = 200000;
    const participants = 3;
    const services = [
      { id: 1, price: 50000, quantity: 3 },
      { id: 2, price: 75000, quantity: 1 }
    ];

    const result = calculateBookingTotal(paxPrice, participants, services);
    assert.equal(result.basePrice, 600000);
    assert.equal(result.servicesTotal, 225000);
    assert.equal(result.grandTotal, 825000);
  });

  it('formats Indonesian Rupiah with proper symbols', () => {
    const formatted = formatRupiah(1500000);
    assert.match(formatted, /Rp/);
    assert.match(formatted, /1\.500\.000/);
  });

  it('calculates monthly financial stats with positive profits', () => {
    for (const month of MONTHLY_FINANCE_STATS) {
      const netProfit = month.revenue - month.expense;
      assert.ok(netProfit > 0, `Profit for ${month.month} should be positive`);
      assert.ok(month.bookings > 0, `Bookings for ${month.month} should be > 0`);
    }
  });
});
