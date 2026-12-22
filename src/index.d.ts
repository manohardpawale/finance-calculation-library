export interface AnnuityOptions {
  /** true when payments fall at the start of each period */
  due?: boolean;
}
export interface FormatOptions {
  decimals?: number;
}
export interface AmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}
export interface Transaction {
  date: Date | string | number;
  amount: number;
}
export interface WaccInput {
  equity: number;
  debt: number;
  costOfEquity: number;
  costOfDebt: number;
  taxRate: number;
}

export function futureValue(presentValue: number, rate: number, periods: number): number;
export function presentValue(futureValue: number, rate: number, periods: number): number;
export function annuityFutureValue(payment: number, rate: number, periods: number, options?: AnnuityOptions): number;
export function annuityPresentValue(payment: number, rate: number, periods: number, options?: AnnuityOptions): number;
export function effectiveAnnualRate(nominalAnnualRate: number, periodsPerYear: number): number;
export function cagr(beginningValue: number, endingValue: number, years: number): number;
export function sipFutureValue(monthlyInvestment: number, annualRate: number, months: number): number;
export function emi(principal: number, annualRate: number, months: number): number;
export function amortizationSchedule(principal: number, annualRate: number, months: number): AmortizationRow[];
export function npv(rate: number, cashFlows: number[]): number;
export function irr(cashFlows: number[]): number;
export function xirr(transactions: Transaction[]): number;
export function paybackPeriod(cashFlows: number[]): number | null;
export function profitabilityIndex(rate: number, cashFlows: number[]): number;
export function capm(riskFreeRate: number, beta: number, marketReturn: number): number;
export function wacc(input: WaccInput): number;
export function formatINR(amount: number, options?: FormatOptions): string;
export function formatLakhCrore(amount: number, options?: FormatOptions): string;
