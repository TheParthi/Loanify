// Reads a chosen file inside the browser and compares it with the application.
// Only the findings are kept. The file, its text and full ID numbers are never stored or sent.
import type { EligibilityForm } from './loan-rules';
import { inr } from './loan-rules';

export type DocKind = 'Identity proof' | 'Income proof' | 'Bank statement';
export interface Finding { ok: boolean; text: string }
export interface DocResult {
  file: string;
  kind: DocKind | null;
  how: 'text' | 'picture';
  findings: Finding[];
  /** Monthly pay found in an income proof. */
  income?: number;
}

const MAX = 10 * 1024 * 1024;
const base = process.env.NEXT_PUBLIC_BASE_PATH || '';

const CLUES: Record<DocKind, RegExp[]> = {
  'Identity proof': [/\baadhaa?r\b/i, /unique identification authority/i, /permanent account number/i, /income tax department/i, /\bpassport\b/i, /driving licen[cs]e/i, /election commission/i, /date of birth|\bdob\b/i, /\b[A-Z]{5}\d{4}[A-Z]\b/],
  'Income proof': [/salary slip|pay ?slip|salary statement/i, /net (pay|salary)|take home/i, /gross (pay|salary|earnings)/i, /basic (pay|salary)/i, /provident fund|\bepf\b/i, /form (no\.? ?)?16\b/i, /income tax return/i, /employee (id|code|name)/i, /deductions/i],
  'Bank statement': [/statement of account|account statement|bank statement/i, /opening balance/i, /closing balance/i, /\bifsc\b/i, /withdrawals?|debits?/i, /deposits?|credits?/i, /\b(neft|imps|upi|rtgs)\b/i],
};

/** The check digit used by Aadhaar numbers (Verhoeff). Catches typing mistakes, not fakes. */
export function aadhaarDigitOk(value: string): boolean {
  const d = [[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],[3,4,0,1,2,8,9,5,6,7],[4,0,1,2,3,9,5,6,7,8],[5,9,8,7,6,0,4,3,2,1],[6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],[8,7,6,5,9,3,2,1,0,4],[9,8,7,6,5,4,3,2,1,0]];
  const p = [[0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],[8,9,1,6,0,4,3,5,2,7],[9,4,5,3,1,2,6,8,7,0],[4,2,8,6,5,7,3,9,0,1],[2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8]];
  return value.split('').reverse().reduce((c, digit, i) => d[c][p[i % 8][Number(digit)]], 0) === 0;
}

const MONEY = String.raw`(?:rs\.?|inr|₹)?\s*:?\s*(?:rs\.?|inr|₹)?\s*(\d[\d,]*(?:\.\d{1,2})?)`;
function amountAfter(text: string, label: string): number | undefined {
  const m = new RegExp(`${label}[^\\d\\n]{0,40}?${MONEY}`, 'i').exec(text);
  const n = m ? Number(m[1].replace(/,/g, '')) : NaN;
  return n >= 100 ? n : undefined;
}

function nameFinding(text: string, name: string): Finding {
  const words = name.toLowerCase().split(/[^\p{L}]+/u).filter((w) => w.length > 1);
  const there = new Set(text.toLowerCase().split(/[^\p{L}]+/u));
  const missing = words.filter((w) => !there.has(w));
  if (!words.length) return { ok: false, text: 'The application has no name to compare.' };
  return missing.length
    ? { ok: false, text: `The name “${name}” was not found in full. Missing: ${missing.join(', ')}.` }
    : { ok: true, text: `The name “${name}” is in the document.` };
}

/** Works on plain text, so it can be tested without files. */
export function analyse(file: string, text: string, how: DocResult['how'], form: EligibilityForm | null, today = new Date()): DocResult {
  const scores = (Object.keys(CLUES) as DocKind[]).map((k) => [k, CLUES[k].filter((r) => r.test(text)).length] as const).sort((a, b) => b[1] - a[1]);
  const kind = scores[0][1] >= 2 && scores[0][1] > scores[1][1] ? scores[0][0] : null;
  const findings: Finding[] = [];
  const result: DocResult = { file, kind, how, findings };
  if (!kind) {
    findings.push({ ok: false, text: text.trim().length < 20 ? 'Almost no text could be read. Try a clearer file.' : 'The text does not look like an ID, payslip or bank statement.' });
    return result;
  }
  if (form) findings.push(nameFinding(text, form.name));

  if (kind === 'Identity proof') {
    const pan = /\b[A-Z]{3}[ABCFGHLJPT][A-Z]\d{4}[A-Z]\b/.exec(text)?.[0];
    const aadhaar = /\b([2-9]\d{3})[ -]?(\d{4})[ -]?(\d{4})\b/.exec(text);
    if (pan) findings.push({ ok: true, text: `A PAN in the right format, ending ${pan.slice(-3)}.` });
    if (aadhaar) {
      const ok = aadhaarDigitOk(aadhaar[1] + aadhaar[2] + aadhaar[3]);
      findings.push({ ok, text: `An Aadhaar number ending ${aadhaar[3]}. ${ok ? 'Its check digit is right.' : 'Its check digit is wrong, so at least one digit is misread or mistyped.'}` });
    }
    if (!pan && !aadhaar) findings.push({ ok: false, text: 'No PAN or Aadhaar number was found.' });
    const born = /(?:date of birth|dob)[^\d]{0,12}(\d{1,2})[/. -](\d{1,2})[/. -]((?:19|20)\d{2})/i.exec(text);
    if (born && form) {
      let age = today.getFullYear() - Number(born[3]);
      if (today.getMonth() + 1 < Number(born[2]) || (today.getMonth() + 1 === Number(born[2]) && today.getDate() < Number(born[1]))) age--;
      const ok = Math.abs(age - Number(form.age)) <= 1;
      findings.push({ ok, text: `The date of birth gives an age of ${age}. The application says ${form.age}.` });
    }
  }
  if (kind === 'Income proof') {
    const pay = amountAfter(text, 'net (?:pay|salary|amount)(?: payable)?') ?? amountAfter(text, 'take[ -]home(?: pay)?');
    if (pay === undefined) findings.push({ ok: false, text: 'No “net pay” amount was found, so income could not be compared.' });
    else {
      result.income = pay;
      if (form) {
        const said = Number(form.income);
        findings.push({ ok: pay >= said * 0.9, text: `Net pay is ${inr(pay)}. The application says ${inr(said)} a month.` });
      } else findings.push({ ok: true, text: `Net pay is ${inr(pay)}.` });
    }
  }
  if (kind === 'Bank statement') {
    const ifsc = /\b[A-Z]{4}0[A-Z0-9]{6}\b/.test(text);
    findings.push({ ok: ifsc, text: ifsc ? 'A bank branch code (IFSC) in the right format.' : 'No bank branch code (IFSC) was found.' });
    const close = amountAfter(text, 'closing balance');
    if (close !== undefined) findings.push({ ok: true, text: `Closing balance ${inr(close)}.` });
    const salary = amountAfter(text, 'salary');
    if (salary !== undefined && form) findings.push({ ok: salary >= Number(form.income) * 0.9, text: `A salary entry of ${inr(salary)}. The application says ${inr(Number(form.income))} a month.` });
  }
  return result;
}

async function openPdf(data: ArrayBuffer) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = `${base}/pdf.worker.min.mjs`;
  return pdfjs.getDocument({ data }).promise;
}

/** Turns pictures into text. The reader (about 5 MB) is fetched the first time; the picture stays here. */
async function readPictures(pictures: (Blob | HTMLCanvasElement)[], onStep: (s: string) => void): Promise<string> {
  onStep('Getting the picture reader');
  let worker;
  try {
    const { createWorker } = await import('tesseract.js');
    worker = await createWorker('eng');
  } catch {
    throw new Error('The picture reader could not be fetched. Check your connection and try again.');
  }
  try {
    let text = '';
    for (let i = 0; i < pictures.length; i++) {
      onStep(`Reading picture ${i + 1} of ${pictures.length}`);
      text += (await worker.recognize(pictures[i] as any)).data.text + '\n';
    }
    return text;
  } finally {
    await worker.terminate();
  }
}

export async function readDocument(file: File, form: EligibilityForm | null, onStep: (s: string) => void): Promise<DocResult> {
  if (file.size > MAX) throw new Error('It is over 10 MB.');
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  if (String.fromCharCode(...Array.from(head)) === '%PDF-') {
    onStep('Reading the PDF');
    let pdf;
    try {
      pdf = await openPdf(await file.arrayBuffer());
    } catch (e: any) {
      throw new Error(e?.name === 'PasswordException' ? 'It is locked with a password. Save an unlocked copy first.' : e?.name === 'InvalidPDFException' || e?.name === 'FormatError' ? 'It is damaged or not a real PDF.' : 'The PDF reader could not start. Reload the page and try again.');
    }
    const pages = Math.min(pdf.numPages, 10);
    let text = '';
    for (let i = 1; i <= pages; i++) {
      const content = await (await pdf.getPage(i)).getTextContent();
      text += content.items.map((t: any) => (t.str ?? '') + (t.hasEOL ? '\n' : ' ')).join('') + '\n';
    }
    if (text.replace(/\s/g, '').length >= 30) { await pdf.destroy(); return analyse(file.name, text, 'text', form); }
    const pictures: HTMLCanvasElement[] = [];
    for (let i = 1; i <= Math.min(pages, 3); i++) {      // a scan: draw the pages, then read them
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width; canvas.height = viewport.height;
      await page.render({ canvas, canvasContext: canvas.getContext('2d')!, viewport } as any).promise;
      pictures.push(canvas);
    }
    await pdf.destroy();
    return analyse(file.name, await readPictures(pictures, onStep), 'picture', form);
  }
  if (/^image\/(png|jpe?g|webp|bmp)$/.test(file.type)) {
    try { (await createImageBitmap(file)).close(); } catch { throw new Error('The picture is damaged.'); }
    return analyse(file.name, await readPictures([file], onStep), 'picture', form);
  }
  throw new Error('Only PDF, PNG, JPG and WebP files can be read.');
}

/** Three made-up documents that match an application, as real PDF files. */
export async function sampleFiles(form: EligibilityForm | null): Promise<File[]> {
  const { default: jsPDF } = await import('jspdf');
  const name = form?.name || 'Sample person';
  const pay = Number(form?.income || 85000).toLocaleString('en-IN');
  const born = `15/01/${new Date().getFullYear() - Number(form?.age || 32)}`;
  const make = (file: string, lines: string[]) => {
    const doc = new jsPDF();
    doc.setFontSize(11);
    ['MADE-UP SAMPLE FOR THE LOANIFY DEMO', '', ...lines].forEach((l, i) => doc.text(l, 15, 20 + i * 8));
    return new File([doc.output('blob')], file, { type: 'application/pdf' });
  };
  return [
    make('sample-identity.pdf', ['Permanent Account Number card', `Name: ${name}`, `Date of birth: ${born}`, 'ABCPE1234F']),
    make('sample-payslip.pdf', ['Salary slip', `Employee name: ${name}`, 'Basic pay and allowances, less deductions', `Net pay: Rs. ${pay}`]),
    make('sample-bank-statement.pdf', ['Statement of account', `Account holder: ${name}`, 'IFSC: DEMO0123456', 'Opening balance: Rs. 12,000.00', `NEFT salary Rs. ${pay}`, 'Closing balance: Rs. 41,250.00']),
  ];
}
