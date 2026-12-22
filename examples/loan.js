import { emi, amortizationSchedule, formatINR, formatLakhCrore } from 'finance-calculation-library';

const principal = 2500000;
const annualRate = 0.085;
const months = 240;

const schedule = amortizationSchedule(principal, annualRate, months);
const interest = schedule.reduce((sum, row) => sum + row.interest, 0);

console.log('Loan          ', formatLakhCrore(principal));
console.log('Monthly EMI   ', formatINR(emi(principal, annualRate, months)));
console.log('Total interest', formatLakhCrore(interest));
