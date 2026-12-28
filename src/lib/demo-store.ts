// Applications live in this browser only. Nothing is sent to a server.
import type { DocResult } from './document-reader';
import { STATUS_LABEL, assess, inr, type Assessment, type DemoStatus, type EligibilityForm } from './loan-rules';

export interface DemoApplication {
  id: string;
  createdAt: string;
  sample: boolean;
  form: EligibilityForm;
  result: Assessment;
  status: DemoStatus;
  documents: string[];
  /** What was found in each document. Never the file or its text. */
  read?: DocResult[];
  log?: LogEntry[];
}

export interface LogEntry { time: string; step: string; text: string }

const KEY = 'loanify-demo-applications';

const sample = (id: string, form: EligibilityForm): DemoApplication => {
  const result = assess(form);
  return { id, createdAt: '2025-01-15T09:00:00.000Z', sample: true, form, result, status: result.status, documents: [] };
};

const SAMPLES: DemoApplication[] = [
  sample('SAMPLE-1', { name: 'Sample applicant A', age: '34', income: '90000', employmentType: 'salaried', requestedAmount: '500000', tenure: '36', creditScore: '780', loanType: 'personal' }),
  sample('SAMPLE-2', { name: 'Sample applicant B', age: '41', income: '60000', employmentType: 'business', requestedAmount: '600000', tenure: '48', creditScore: '680', loanType: 'business' }),
  sample('SAMPLE-3', { name: 'Sample applicant C', age: '27', income: '30000', employmentType: 'self-employed', requestedAmount: '900000', tenure: '36', creditScore: '610', loanType: 'vehicle' }),
];

export function loadApplications(): DemoApplication[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (Array.isArray(saved)) return saved;
  } catch {
    // Unreadable storage: fall back to the samples.
  }
  return SAMPLES;
}

function save(list: DemoApplication[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Storage is blocked or full: the page still works until it is closed.
  }
}

export function addApplication(form: EligibilityForm): DemoApplication {
  const result = assess(form);
  const app: DemoApplication = {
    id: `DEMO-${Date.now().toString().slice(-8)}`,
    createdAt: new Date().toISOString(),
    sample: false,
    form,
    result,
    status: result.status,
    documents: [],
    log: [
      entry('Details', 'Name, age, income, credit score, amount and length were entered.'),
      entry('Rules', rulesText(result)),
      entry('Outcome', STATUS_LABEL[result.status] + '.'),
    ],
  };
  save([app, ...loadApplications()]);
  return app;
}

const entry = (step: string, text: string): LogEntry => ({ time: new Date().toISOString(), step, text });
const rulesText = (r: Assessment) => {
  const failed = r.checks.filter((c) => !c.ok).map((c) => c.label.toLowerCase());
  return failed.length ? `Failed: ${failed.join(', ')}.` : `All ${r.checks.length} rules passed.`;
};

/** Runs the whole check again with what the documents say, the way the original server's agents did. */
export function evaluateWithDocuments(id: string, read: DocResult[]): DemoApplication | null {
  const app = findApplication(id);
  if (!app) return null;
  const kinds = Array.from(new Set(read.map((d) => d.kind).filter(Boolean))) as string[];
  const problems = read.flatMap((d) => d.findings.filter((f) => !f.ok));
  const stated = Number(app.form.income);
  const shown = read.filter((d) => d.income !== undefined).map((d) => d.income!);
  // A payslip can lower the income used, never raise it.
  const income = shown.length ? Math.min(stated, ...shown) : stated;
  const lowered = income < stated * 0.9;
  const result = assess(lowered ? { ...app.form, income: String(income) } : app.form);
  const status: DemoStatus = result.status === 'approved' && (problems.length || kinds.length < 3) ? 'review' : result.status;
  const log = [
    ...(app.log || []),
    entry('Documents', `${read.length} read. ${kinds.length ? `Recognised: ${kinds.join(', ').toLowerCase()}.` : 'None recognised.'} ${problems.length ? `${problems.length} to look at.` : 'No problems found.'}`),
    entry('Rules', `${lowered ? `Used ${inr(income)} from the payslip as income. ` : ''}${rulesText(result)}`),
    entry('Outcome', `${STATUS_LABEL[status]}.${status !== result.status ? (problems.length ? ' A person should look at the document problems.' : ' Some documents are missing.') : ''}`),
  ];
  updateApplication(id, { read, documents: kinds, result, status, log });
  return findApplication(id);
}

/** An admin's own decision, kept in the history. */
export function decide(id: string, status: DemoStatus): DemoApplication[] {
  const app = findApplication(id);
  return updateApplication(id, { status, log: [...(app?.log || []), entry('Admin', `Changed to: ${STATUS_LABEL[status].toLowerCase()}.`)] });
}

export function updateApplication(id: string, change: Partial<DemoApplication>): DemoApplication[] {
  const next = loadApplications().map((a) => (a.id === id ? { ...a, ...change } : a));
  save(next);
  return next;
}

export const findApplication = (id: string | null) => loadApplications().find((a) => a.id === id) || null;

export function resetApplications(): DemoApplication[] {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
  return SAMPLES;
}
