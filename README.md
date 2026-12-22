# finance-calculation-library

Standard finance calculations for JavaScript and TypeScript: loans, SIP, time value of money, capital budgeting, risk and return, and Indian rupee formatting. No dependencies.

> **Status: early release (0.1.0).** Function names may still change before 1.0.

## Installation

The package is not on npm yet. Until then, install it from GitHub:

```bash
npm install github:manohardpawale/finance-calculation-library
```

It needs Node.js 18 or later and uses ES modules (`import`).

## Usage

```js
import { emi, sipFutureValue, irr, npv, formatINR, formatLakhCrore } from 'finance-calculation-library';

formatINR(emi(2500000, 0.085, 240));            // "₹21,695.58"
formatLakhCrore(sipFutureValue(5000, 0.12, 120)); // "₹11.62 lakh"

const project = [-50000, 12000, 15000, 18000, 21000];
npv(0.10, project);  // 1172.73
irr(project);        // 0.1098, i.e. 10.98%
```

Rates are decimals: write 12% as `0.12`. Results are not rounded; round them when you display them. Invalid input throws a `TypeError` or `RangeError`.

## Functions

| Area | Functions |
| --- | --- |
| Time value of money | `futureValue`, `presentValue`, `annuityFutureValue`, `annuityPresentValue`, `effectiveAnnualRate`, `cagr`, `sipFutureValue` |
| Loans | `emi`, `amortizationSchedule` |
| Capital budgeting | `npv`, `irr`, `xirr`, `paybackPeriod`, `profitabilityIndex` |
| Risk and return | `capm`, `wacc` |
| Rupee formatting | `formatINR`, `formatLakhCrore` |

Three conventions to know:

- `npv` treats the first cash flow as time 0 and does not discount it. Excel's `NPV` discounts the first value.
- `emi` and `sipFutureValue` take an annual rate and divide it by 12. SIP instalments are assumed to be paid at the start of each month.
- Cash flows that change sign more than once can have several IRRs. `irr` returns only one of them.

Ratio analysis and portfolio return are planned.

## Formulas

These are the main definitions the library follows.

**Future value**

$$FV = PV \times (1 + r)^n$$

**Net present value**

$$NPV = \sum_{t=0}^{n} \frac{CF_t}{(1 + r)^t}$$

**Equated monthly instalment (EMI)**

$$EMI = \frac{P \times r \times (1 + r)^n}{(1 + r)^n - 1}$$

**Capital asset pricing model (CAPM)**

$$E(R_i) = R_f + \beta_i \times (E(R_m) - R_f)$$

**Weighted average cost of capital (WACC)**

$$WACC = \frac{E}{V} R_e + \frac{D}{V} R_d (1 - T)$$

| Symbol | Meaning |
| --- | --- |
| $PV$, $FV$ | Present value, future value |
| $r$ | Interest or discount rate per period, as a decimal (12% = 0.12); for EMI, the monthly rate |
| $n$ | Number of periods; for EMI, the number of months |
| $CF_t$ | Cash flow in period $t$; the initial investment is negative at $t = 0$ |
| $P$ | Loan principal |
| $R_f$, $E(R_m)$ | Risk-free rate, expected market return |
| $E(R_i)$, $\beta_i$ | Expected return and beta of asset $i$ |
| $E$, $D$, $V$ | Market value of equity, market value of debt, and their total |
| $R_e$, $R_d$ | Cost of equity, pre-tax cost of debt |
| $T$ | Corporate tax rate |

## Tests

```bash
npm test
```

## Contributing

Suggestions and corrections are welcome. Please open an issue describing the calculation, the formula and, where possible, a worked example with the expected answer.

## Disclaimer

This library is intended for education and general calculation. It is not financial advice. Check results independently before relying on them.

## Author

**Prof. Manohar Pawale**
Assistant Professor, Department of Master of Business Administration
Nutan Maharashtra Institute of Engineering and Technology (NMIET), Talegaon Dabhade, Pune
