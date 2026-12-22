import test from 'node:test';
import assert from 'node:assert/strict';
import * as f from '../src/index.js';

const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`);

test('time value of money', () => {
  near(f.futureValue(1000, 0.1, 2), 1210);
  near(f.presentValue(1210, 0.1, 2), 1000);
  near(f.annuityFutureValue(100, 0.1, 3), 331);
  near(f.annuityFutureValue(100, 0.1, 3, { due: true }), 364.1);
  near(f.annuityPresentValue(100, 0.1, 2), 100 / 1.1 + 100 / 1.21);
  near(f.annuityPresentValue(100, 0, 5), 500);
  near(f.effectiveAnnualRate(0.12, 12), 1.01 ** 12 - 1, 1e-12);
  near(f.cagr(100, 121, 2), 0.1);
});

test('SIP matches month-by-month compounding', () => {
  let v = 0;
  for (let i = 0; i < 120; i += 1) v = (v + 5000) * 1.01;
  near(f.sipFutureValue(5000, 0.12, 120), v, 1e-4);
});

test('EMI clears the loan when simulated', () => {
  const pay = f.emi(1000000, 0.09, 240);
  let b = 1000000;
  for (let i = 0; i < 240; i += 1) b = b * (1 + 0.09 / 12) - pay;
  near(b, 0, 1e-3);
  near(f.emi(1200, 0, 12), 100);
});

test('amortisation schedule reconciles', () => {
  const rows = f.amortizationSchedule(500000, 0.1, 60);
  assert.equal(rows.length, 60);
  assert.equal(rows.at(-1).balance, 0);
  near(rows.reduce((s, r) => s + r.principal, 0), 500000, 1e-4);
  near(rows.at(-1).payment, f.emi(500000, 0.1, 60), 1e-4);
  near(rows[0].interest, 500000 * 0.1 / 12);
});

test('capital budgeting', () => {
  near(f.npv(0.1, [-1000, 1100]), 0);
  near(f.irr([-1000, 1100]), 0.1, 1e-10);
  near(f.irr([-1000, 500]), -0.5, 1e-10);
  near(f.irr([-100, 0, 144]), 0.2, 1e-10);
  near(f.irr([-1, 11]), 10, 1e-8);
  near(f.irr([-1000, 1000]), 0, 1e-10);
  const cf = [-50000, 12000, 15000, 18000, 21000];
  near(f.npv(f.irr(cf), cf), 0, 1e-6);
  near(f.paybackPeriod([-1000, 400, 400, 400]), 2.5);
  assert.equal(f.paybackPeriod([-1000, 100]), null);
  near(f.profitabilityIndex(0.1, [-1000, 1210]), 1.1);
});

test('XIRR', () => {
  near(f.xirr([{ date: '2025-01-01', amount: -1000 }, { date: '2026-01-01', amount: 1100 }]), 0.1, 1e-10);
  // Worked example from Microsoft's XIRR documentation: 0.373362535
  near(f.xirr([
    { date: '2008-01-01', amount: -10000 },
    { date: '2008-03-01', amount: 2750 },
    { date: '2008-10-30', amount: 4250 },
    { date: '2009-02-15', amount: 3250 },
    { date: '2009-04-01', amount: 2750 },
  ]), 0.373362535, 1e-7);
});

test('risk and return', () => {
  near(f.capm(0.07, 1.2, 0.13), 0.142);
  near(f.wacc({ equity: 60, debt: 40, costOfEquity: 0.15, costOfDebt: 0.1, taxRate: 0.25 }), 0.12);
});

test('rupee formatting', () => {
  assert.equal(f.formatINR(1234567.5), '₹12,34,567.50');
  assert.equal(f.formatINR(-1234567, { decimals: 0 }), '-₹12,34,567');
  assert.equal(f.formatLakhCrore(25000000), '₹2.50 crore');
  assert.equal(f.formatLakhCrore(350000), '₹3.50 lakh');
  assert.equal(f.formatLakhCrore(9999999), '₹1.00 crore');
  assert.equal(f.formatLakhCrore(-350000), '-₹3.50 lakh');
  assert.equal(f.formatLakhCrore(5000), '₹5,000.00');
});

test('bad input is rejected', () => {
  assert.throws(() => f.emi('100000', 0.1, 12), TypeError);
  assert.throws(() => f.emi(100000, 0.1, 0), RangeError);
  assert.throws(() => f.emi(100000, NaN, 12), TypeError);
  assert.throws(() => f.irr([100, 200]), RangeError);
  assert.throws(() => f.npv(0.1, []), TypeError);
  assert.throws(() => f.xirr([{ date: 'x', amount: -1 }, { date: '2025-01-01', amount: 2 }]), TypeError);
});
