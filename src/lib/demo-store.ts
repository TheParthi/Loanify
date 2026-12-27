// Applications live in this browser only. Nothing is sent to a server.
import { assess, type Assessment, type DemoStatus, type EligibilityForm } from './loan-rules';

export interface DemoApplication {
  id: string;
  createdAt: string;
  sample: boolean;
  form: EligibilityForm;
  result: Assessment;
  status: DemoStatus;
  documents: string[];
}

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
  };
  save([app, ...loadApplications()]);
  return app;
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
