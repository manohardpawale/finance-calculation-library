// finance-calculation-library
// Rates are decimals per period (12% = 0.12) unless a parameter says "annual".

function num(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number`);
  }
  return value;
}

function rateAbove(value, name) {
  if (num(value, name) <= -1) throw new RangeError(`${name} must be greater than -1`);
  return value;
}

function nonNegative(value, name) {
  if (num(value, name) < 0) throw new RangeError(`${name} must not be negative`);
  return value;
}

function positive(value, name) {
  if (num(value, name) <= 0) throw new RangeError(`${name} must be greater than 0`);
  return value;
}

function wholePeriods(value, name) {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${name} must be a whole number of at least 1`);
  }
  return value;
}

function flows(values) {
  if (!Array.isArray(values) || values.length === 0) {
    throw new TypeError('cashFlows must be a non-empty array');
  }
  values.forEach((v, i) => num(v, `cashFlows[${i}]`));
  return values;
}

// (1 + r)^n - 1, accurate for very small rates
const growth = (rate, n) => Math.expm1(n * Math.log1p(rate));

// ---------- Time value of money ----------

export function futureValue(presentValue, rate, periods) {
  num(presentValue, 'presentValue');
  rateAbove(rate, 'rate');
  nonNegative(periods, 'periods');
  return presentValue * (1 + rate) ** periods;
}

export function presentValue(futureValue, rate, periods) {
  num(futureValue, 'futureValue');
  rateAbove(rate, 'rate');
  nonNegative(periods, 'periods');
  return futureValue / (1 + rate) ** periods;
}

export function annuityFutureValue(payment, rate, periods, { due = false } = {}) {
  num(payment, 'payment');
  rateAbove(rate, 'rate');
  nonNegative(periods, 'periods');
  const value = rate === 0 ? payment * periods : (payment * growth(rate, periods)) / rate;
  return due ? value * (1 + rate) : value;
}

export function annuityPresentValue(payment, rate, periods, { due = false } = {}) {
  num(payment, 'payment');
  rateAbove(rate, 'rate');
  nonNegative(periods, 'periods');
  const value = rate === 0 ? payment * periods : (-payment * growth(rate, -periods)) / rate;
  return due ? value * (1 + rate) : value;
}

export function effectiveAnnualRate(nominalAnnualRate, periodsPerYear) {
  num(nominalAnnualRate, 'nominalAnnualRate');
  wholePeriods(periodsPerYear, 'periodsPerYear');
  rateAbove(nominalAnnualRate / periodsPerYear, 'periodic rate');
  return growth(nominalAnnualRate / periodsPerYear, periodsPerYear);
}

export function cagr(beginningValue, endingValue, years) {
  positive(beginningValue, 'beginningValue');
  nonNegative(endingValue, 'endingValue');
  positive(years, 'years');
  return (endingValue / beginningValue) ** (1 / years) - 1;
}

/** Maturity value of a monthly SIP, with the instalment paid at the start of each month. */
export function sipFutureValue(monthlyInvestment, annualRate, months) {
  nonNegative(monthlyInvestment, 'monthlyInvestment');
  wholePeriods(months, 'months');
  num(annualRate, 'annualRate');
  return annuityFutureValue(monthlyInvestment, annualRate / 12, months, { due: true });
}

// ---------- Loans ----------

export function emi(principal, annualRate, months) {
  positive(principal, 'principal');
  nonNegative(annualRate, 'annualRate');
  wholePeriods(months, 'months');
  const r = annualRate / 12;
  return r === 0 ? principal / months : (principal * r) / -growth(r, -months);
}

/** Unrounded monthly schedule. The last balance is exactly 0. */
export function amortizationSchedule(principal, annualRate, months) {
  const payment = emi(principal, annualRate, months);
  const r = annualRate / 12;
  const rows = [];
  let balance = principal;
  for (let month = 1; month <= months; month += 1) {
    const interest = balance * r;
    const last = month === months;
    const principalPaid = last ? balance : payment - interest;
    balance = last ? 0 : balance - principalPaid;
    rows.push({ month, payment: principalPaid + interest, principal: principalPaid, interest, balance });
  }
  return rows;
}

// ---------- Capital budgeting ----------

/** cashFlows[0] falls at time 0 and is not discounted (unlike Excel's NPV). */
export function npv(rate, cashFlows) {
  rateAbove(rate, 'rate');
  return flows(cashFlows).reduce((sum, cf, t) => sum + cf / (1 + rate) ** t, 0);
}

// Scans outward from 0% for a sign change, then bisects.
function solveRate(f) {
  const up = [0];
  for (let x = 0.01; x < 1e6; x *= 1.15) up.push(x);
  const down = [0];
  for (let x = 0.01; x < 0.99; x += 0.01) down.push(-x);
  down.push(-0.999, -0.9999);

  const scan = (grid) => {
    for (let i = 1; i < grid.length; i += 1) {
      const a = f(grid[i - 1]);
      const b = f(grid[i]);
      if (a === 0) return [grid[i - 1], grid[i - 1]];
      if (Number.isFinite(a) && Number.isFinite(b) && a * b <= 0) return [grid[i - 1], grid[i]];
    }
    return null;
  };

  const candidates = [scan(up), scan(down)].filter(Boolean);
  if (candidates.length === 0) throw new RangeError('no rate of return found for these cash flows');
  candidates.sort((p, q) => Math.abs(p[0]) - Math.abs(q[0]));
  let [lo, hi] = candidates[0];
  const signLo = Math.sign(f(lo));
  if (signLo === 0) return lo;
  for (let i = 0; i < 200; i += 1) {
    const mid = (lo + hi) / 2;
    if (mid === lo || mid === hi) break;
    if (Math.sign(f(mid)) === signLo) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function needBothSigns(cashFlows) {
  if (!cashFlows.some((c) => c > 0) || !cashFlows.some((c) => c < 0)) {
    throw new RangeError('cash flows must include at least one positive and one negative amount');
  }
}

/** If several rates solve the equation, the one nearest 0% that the search finds is returned. */
export function irr(cashFlows) {
  needBothSigns(flows(cashFlows));
  return solveRate((r) => npv(r, cashFlows));
}

function toDay(value, i) {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) throw new TypeError(`transactions[${i}].date is not a valid date`);
  return Math.floor(d.getTime() / 86400000);
}

/** Annual rate for dated cash flows, on an actual/365 basis. Dates are read in UTC. */
export function xirr(transactions) {
  if (!Array.isArray(transactions)) throw new TypeError('transactions must be an array');
  const amounts = flows(transactions.map((t) => t.amount));
  needBothSigns(amounts);
  const days = transactions.map((t, i) => toDay(t.date, i));
  const start = days.reduce((a, b) => Math.min(a, b));
  if (days.every((d) => d === start)) throw new RangeError('transactions must span more than one day');
  return solveRate((r) => amounts.reduce((s, a, i) => s + a / (1 + r) ** ((days[i] - start) / 365), 0));
}

/** Periods until cumulative cash flow reaches zero, or null if it never does. */
export function paybackPeriod(cashFlows) {
  flows(cashFlows);
  let total = cashFlows[0];
  if (total >= 0) return 0;
  for (let t = 1; t < cashFlows.length; t += 1) {
    const next = total + cashFlows[t];
    if (next >= 0) return t - 1 + -total / cashFlows[t];
    total = next;
  }
  return null;
}

/** Present value of flows after time 0, divided by the initial outlay. */
export function profitabilityIndex(rate, cashFlows) {
  flows(cashFlows);
  if (cashFlows[0] >= 0) throw new RangeError('cashFlows[0] must be a negative initial investment');
  return (npv(rate, cashFlows) - cashFlows[0]) / -cashFlows[0];
}

// ---------- Risk and return ----------

export function capm(riskFreeRate, beta, marketReturn) {
  num(riskFreeRate, 'riskFreeRate');
  num(beta, 'beta');
  num(marketReturn, 'marketReturn');
  return riskFreeRate + beta * (marketReturn - riskFreeRate);
}

export function wacc({ equity, debt, costOfEquity, costOfDebt, taxRate }) {
  nonNegative(equity, 'equity');
  nonNegative(debt, 'debt');
  num(costOfEquity, 'costOfEquity');
  num(costOfDebt, 'costOfDebt');
  num(taxRate, 'taxRate');
  const total = positive(equity + debt, 'equity + debt');
  return (equity / total) * costOfEquity + (debt / total) * costOfDebt * (1 - taxRate);
}

// ---------- Indian rupee formatting ----------

/** 1234567.5 -> "₹12,34,567.50" */
export function formatINR(amount, { decimals = 2 } = {}) {
  num(amount, 'amount');
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

/** 25000000 -> "₹2.50 crore"; amounts below one lakh use formatINR. */
export function formatLakhCrore(amount, { decimals = 2 } = {}) {
  const size = Math.abs(num(amount, 'amount'));
  const sign = amount < 0 ? '-' : '';
  const lakhs = (size / 1e5).toFixed(decimals);
  if (size >= 1e7 || Number(lakhs) >= 100) {
    return `${sign}${formatINR(size / 1e7, { decimals })} crore`;
  }
  if (size >= 1e5) return `${sign}₹${lakhs} lakh`;
  return formatINR(amount, { decimals });
}
