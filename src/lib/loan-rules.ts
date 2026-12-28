// The example rules this project uses. They are made up for a student demo,
// not taken from any lender or regulator.

export interface EligibilityForm {
  name: string;
  age: string;
  income: string;
  employmentType: string;
  requestedAmount: string;
  tenure: string;
  creditScore: string;
  loanType: string;
}

export type DemoStatus = 'approved' | 'review' | 'rejected';

export interface Check {
  label: string;
  detail: string;
  ok: boolean;
}

export interface Assessment {
  status: DemoStatus;
  score: number;
  rate: number;
  amount: number;
  emi: number;
  checks: Check[];
}

export const LOAN_TYPES: Record<string, string> = {
  personal: 'Personal loan',
  home: 'Home loan',
  vehicle: 'Vehicle loan',
  business: 'Business loan',
};

export const STATUS_LABEL: Record<DemoStatus, string> = {
  approved: 'Meets the demo rules',
  review: 'Needs a closer look',
  rejected: 'Does not meet the demo rules',
};

export const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export function calculateEMI(amount: number, months: number, annualRate: number): number {
  const r = annualRate / 12 / 100;
  if (!r) return Math.round(amount / months);
  const f = Math.pow(1 + r, months);
  return Math.round((amount * r * f) / (f - 1));
}

/** The biggest loan these rules allow for an income and length. */
export function mostAllowed(income: number, months: number): number {
  const r = 0.01, f = Math.pow(1 + r, months);
  const byEmi = (income * 0.5 * (f - 1)) / (r * f);
  return Math.floor(Math.min(byEmi, income * 120, 4000000) / 1000) * 1000;
}

export function advice(app: { status: DemoStatus; result: Assessment; form: EligibilityForm; documents: string[]; read?: { findings: { ok: boolean }[]; income?: number }[] }): string[] {
  if (app.status === 'approved') return [];
  const failed = new Set(app.result.checks.filter((c) => !c.ok).map((c) => c.label)), out: string[] = [];
  const income = Math.min(Number(app.form.income), ...(app.read || []).map((d) => d.income ?? Infinity));
  if (failed.has('Credit score')) out.push('A credit score of 650 or more.');
  if (failed.has('Monthly income')) out.push('A monthly income of ₹25,000 or more.');
  if (failed.has('Loan amount') || failed.has('EMI compared with income') || failed.has('Loan compared with income')) {
    const most = mostAllowed(income, Number(app.form.tenure));
    out.push(most >= 50000 ? `A loan of ${inr(most)} or less over ${app.form.tenure} months.` : `At this income and length, even the smallest loan of ₹50,000 is too much. A longer time to repay would help.`);
  }
  if (failed.has('Age')) out.push('The age rule cannot be changed. It is 21 to 58.');
  if (app.read?.some((d) => d.findings.some((f) => !f.ok))) out.push('Fixing the document points marked “Check this”.');
  if (app.read && app.documents.length < 3) out.push('Adding the missing documents.');
  if (!out.length && app.status === 'review') out.push('A credit score of 700 or more, with a monthly payment of 40% of income or less.');
  return out;
}

export function assess(form: EligibilityForm): Assessment {
  const income = Number(form.income);
  const amount = Number(form.requestedAmount);
  const age = Number(form.age);
  const months = Number(form.tenure);
  const credit = Number(form.creditScore);

  // The ratio check uses a fixed 12% rate, so it does not depend on the outcome.
  const emiShare = (calculateEMI(amount, months, 12) / income) * 100;
  const yearsOfIncome = amount / (income * 12);

  const checks: Check[] = [
    { label: 'Age', detail: `${age} years. The rule is 21 to 58.`, ok: age >= 21 && age <= 58 },
    { label: 'Monthly income', detail: `${inr(income)}. The rule is ₹25,000 or more.`, ok: income >= 25000 },
    { label: 'Credit score', detail: `${credit}. The rule is 650 or more.`, ok: credit >= 650 },
    { label: 'Loan amount', detail: `${inr(amount)}. The rule is ₹50,000 to ₹40,00,000.`, ok: amount >= 50000 && amount <= 4000000 },
    { label: 'EMI compared with income', detail: `${emiShare.toFixed(1)}% of monthly income at 12%. The rule is 50% or less.`, ok: emiShare <= 50 },
    { label: 'Loan compared with income', detail: `${yearsOfIncome.toFixed(1)} times yearly income. The rule is 10 times or less.`, ok: yearsOfIncome <= 10 },
  ];

  if (checks.some((c) => !c.ok)) {
    return { status: 'rejected', score: 0, rate: 0, amount: 0, emi: 0, checks };
  }
  if (credit >= 750 && emiShare <= 30 && income >= 75000) {
    return { status: 'approved', score: 95, rate: 10.5, amount, emi: calculateEMI(amount, months, 10.5), checks };
  }
  if (credit >= 700 && emiShare <= 40) {
    const offered = Math.min(amount, income * 60);
    return { status: 'approved', score: 80, rate: 12.5, amount: offered, emi: calculateEMI(offered, months, 12.5), checks };
  }
  const offered = Math.round(Math.min(amount * 0.7, income * 36));
  return { status: 'review', score: 60, rate: 15.5, amount: offered, emi: calculateEMI(offered, months, 15.5), checks };
}
