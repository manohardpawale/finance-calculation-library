# finance-calculation-library

A library of standard finance calculations: time value of money, capital budgeting, loans, ratios, and risk and return.

> **Status: early development.** No code has been released yet. The scope below is a plan and may change.

## Planned scope

| Module | Calculations | Status |
| --- | --- | --- |
| Time value of money | Present value, future value, annuities, effective annual rate | Planned |
| Capital budgeting | NPV, IRR, payback period, profitability index | Planned |
| Loans | EMI, amortisation schedule | Planned |
| Ratio analysis | Liquidity, profitability, leverage and turnover ratios | Planned |
| Risk and return | CAPM, portfolio return, WACC | Planned |

## Formulas

These are the definitions the library will follow.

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

## Installation and usage

Instructions and examples will be added with the first working module.

## Contributing

Suggestions and corrections are welcome. Please open an issue describing the calculation, the formula and, where possible, a worked example with the expected answer.

## Disclaimer

This library is intended for education and general calculation. It is not financial advice. Check results independently before relying on them.

## Author

**Prof. Manohar Pawale**
Assistant Professor, Department of Master of Business Administration
Nutan Maharashtra Institute of Engineering and Technology (NMIET), Talegaon Dabhade, Pune
