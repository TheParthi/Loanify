import jsPDF from 'jspdf';
import type { DemoApplication } from './demo-store';
import { LOAN_TYPES, STATUS_LABEL, advice } from './loan-rules';

// The built-in PDF font has no rupee sign, so amounts use "Rs.".
const rs = (n: number) => `Rs. ${Math.round(n).toLocaleString('en-IN')}`;

function markPages(doc: jsPDF) {
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= doc.getNumberOfPages(); i++) {
    doc.setPage(i);
    doc.setTextColor(225, 225, 225);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(46);
    doc.text('DEMO', w / 2, h * 0.45, { align: 'center', angle: 35 });
    doc.text('NOT A LOAN OFFER', w / 2, h * 0.75, { align: 'center', angle: 35 });
    doc.setFillColor(180, 83, 9);
    doc.rect(0, 0, w, 12, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text('Student project demo. Loanify is not a lender. This is not a loan offer or a credit decision.', w / 2, 8, { align: 'center' });
    doc.setTextColor(90, 90, 90);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(`Page ${i} of ${doc.getNumberOfPages()}`, w - 15, h - 8, { align: 'right' });
  }
}

export function downloadDemoReport(app: DemoApplication) {
  const doc = new jsPDF('p', 'mm', 'a4');
  const { form, result } = app;

  let y = 28;
  const heading = (text: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(0, 71, 171);
    doc.text(text, 15, y);
    y += 7;
  };
  const row = (label: string, value: string) => {
    doc.setFontSize(10);
    doc.setTextColor(70, 70, 70);
    doc.setFont('helvetica', 'normal');
    doc.text(label, 15, y);
    doc.setTextColor(20, 20, 20);
    const lines = doc.splitTextToSize(value, 115);
    doc.text(lines, 75, y);
    y += 6 * lines.length;
    if (y > 265) { doc.addPage(); y = 28; }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(30, 30, 30);
  doc.text('Loanify demo eligibility summary', 15, y);
  y += 12;

  heading('What was entered');
  row('Demo reference', app.id);
  row('Name entered', form.name);
  row('Loan type', LOAN_TYPES[form.loanType] || form.loanType);
  row('Age', form.age);
  row('Employment', form.employmentType);
  row('Monthly income', rs(Number(form.income)));
  row('Credit score', form.creditScore);
  row('Amount asked for', rs(Number(form.requestedAmount)));
  row('Length', `${form.tenure} months`);
  y += 4;

  heading('Example rules');
  result.checks.forEach((c) => row(`${c.ok ? 'Pass' : 'Fail'}: ${c.label}`, c.detail.replace(/₹/g, 'Rs. ')));
  y += 4;

  heading('Demo outcome');
  row('Outcome', STATUS_LABEL[app.status]);
  if (result.amount > 0) {
    row('Example amount', rs(result.amount));
    row('Example rate', `${result.rate}% a year`);
    row('Example EMI', `${rs(result.emi)} a month`);
    row('Total repaid', rs(result.emi * Number(form.tenure)));
  }
  const plain = (t: string) => t.replace(/₹/g, 'Rs. ').replace(/[“”]/g, '"');
  if (app.read?.length) {
    y += 4;
    heading('Documents read in the browser');
    app.read.forEach((d) => d.findings.forEach((f, i) => row(i ? '' : d.kind || 'Not recognised', (f.ok ? '' : 'Check: ') + plain(f.text))));
  }
  if (advice(app).length) {
    y += 4;
    heading('What would change this');
    advice(app).forEach((a) => row('', plain(a)));
  }
  markPages(doc);
  doc.save(`loanify-demo-${app.id}.pdf`);
}

// Used by the older admin pages. Same warning and watermark as the report above.
export function generateProfessionalReport(applicant: Record<string, any>) {
  const doc = new jsPDF('p', 'mm', 'a4');
  markPages(doc);
  doc.setTextColor(30, 30, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Loanify demo report', 15, 28);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  let y = 42;
  Object.entries(applicant).forEach(([key, value]) => {
    if (value === undefined || value === null || typeof value === 'object' || y > 270) return;
    const lines = doc.splitTextToSize(String(value).replace(/₹/g, 'Rs. '), 115).slice(0, 12);
    doc.text(key, 15, y);
    doc.text(lines, 75, y);
    y += 6 * lines.length;
  });
  doc.save('loanify-demo-report.pdf');
}

export const downloadLoanReport = (applicant: Record<string, any>, _t?: unknown) => generateProfessionalReport(applicant);
