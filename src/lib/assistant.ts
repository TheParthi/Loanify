// A small keyword-matching helper. It is not an AI model.
import { calculateEMI, inr } from './loan-rules';

export interface Reply {
  text: string;
  link?: { href: string; label: string };
}

export const SUGGESTIONS = ['EMI for 500000 at 12% for 36 months', 'What are the rules?', 'Which documents?', 'Is this a real lender?'];

export const WELCOME: Reply = {
  text: 'Hello. I answer a few set questions about this demo: EMI, the example rules, documents, and how the project works. I match keywords; I am not an AI model.',
};

export function answer(question: string): Reply {
  const q = question.toLowerCase().replace(/,/g, '');

  if (/\b(real|lender|licen[cs]e|rbi|legit|bank)\b/.test(q)) {
    return { text: 'No. Loanify is a student project. It is not a lender, it has no licence, and it cannot give or refuse a loan. Please do not enter real personal details.' };
  }
  if (/emi|monthly|instal/.test(q)) {
    const nums = (q.match(/\d+(\.\d+)?/g) || []).map(Number);
    const amount = nums.find((n) => n >= 1000);
    const rate = Number(q.match(/(\d+(\.\d+)?)\s*%/)?.[1]) || nums.find((n) => n < 1000) || 0;
    const years = q.match(/(\d+)\s*(years?|yrs?)/);
    const months = years ? Number(years[1]) * 12 : Number(q.match(/(\d+)\s*months?/)?.[1]) || 0;
    if (amount && rate > 0 && rate <= 60 && months > 0 && months <= 480) {
      const emi = calculateEMI(amount, months, rate);
      return { text: `${inr(amount)} at ${rate}% for ${months} months is ${inr(emi)} a month. You would repay ${inr(emi * months)} in total, of which ${inr(emi * months - amount)} is interest.` };
    }
    return { text: 'Give me an amount, a rate and a length, for example: EMI for 500000 at 12% for 36 months.', link: { href: '/loans', label: 'Open the EMI calculator' } };
  }
  if (/document|paper|upload|aadhaar|pan\b/.test(q)) {
    return { text: 'The demo asks for ID, income proof and bank statements, reads them in your browser and compares them with what you entered. It cannot tell a real document from a fake one, so use test files.', link: { href: '/upload', label: 'Open the document step' } };
  }
  if (/rule|eligib|criteria|qualif|score|income/.test(q)) {
    return { text: 'The example rules: age 21 to 58, income of ₹25,000 or more a month, credit score 650 or more, a loan of ₹50,000 to ₹40,00,000, and an EMI of no more than half the income.', link: { href: '/eligibility', label: 'Try the eligibility check' } };
  }
  if (/personal|home|vehicle|car|business|rate|interest|loan/.test(q)) {
    return { text: 'There are four example loan types: personal, home, vehicle and business. Their rates are invented for the demo.', link: { href: '/loans', label: 'Compare the loan types' } };
  }
  return { text: 'I do not have an answer for that. Try asking about EMI, the rules, documents, or whether this is real.' };
}
