'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { OutcomeCard } from '@/components/outcome-card';
import { PageTitle, SitePage } from '@/components/site-shell';
import { field, panel, primaryButton, secondaryButton, section } from '@/lib/ui';
import { addApplication, type DemoApplication } from '@/lib/demo-store';
import { LOAN_TYPES, type EligibilityForm } from '@/lib/loan-rules';

const EMPTY: EligibilityForm = { name: '', age: '', income: '', employmentType: '', requestedAmount: '', tenure: '', creditScore: '', loanType: 'personal' };
const SAMPLE: EligibilityForm = { name: 'Sample person', age: '32', income: '85000', employmentType: 'salaried', requestedAmount: '600000', tenure: '36', creditScore: '765', loanType: 'personal' };

const NUMBERS: { key: keyof EligibilityForm; label: string; min: number; max: number }[] = [
  { key: 'age', label: 'Age in years', min: 1, max: 120 },
  { key: 'income', label: 'Monthly income (₹)', min: 1, max: 100000000 },
  { key: 'requestedAmount', label: 'Loan amount (₹)', min: 1, max: 1000000000 },
  { key: 'creditScore', label: 'Credit score (300 to 900)', min: 300, max: 900 },
];

function EligibilityContent() {
  const params = useSearchParams();
  const [form, setForm] = useState(EMPTY);
  const [app, setApp] = useState<DemoApplication | null>(null);

  useEffect(() => {
    const type = params.get('type');
    if (type && LOAN_TYPES[type]) setForm((f) => ({ ...f, loanType: type }));
  }, [params]);

  const set = (key: keyof EligibilityForm, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setApp(addApplication({ ...form, name: form.name.trim() || 'Unnamed' }));
    setTimeout(() => document.getElementById('outcome')?.focus(), 0);
  };

  return (
    <div className={section}>
      <PageTitle title="Eligibility check">Enter made-up details. Six example rules run in your browser and nothing is sent anywhere.</PageTitle>
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <form onSubmit={submit} className={panel}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold text-[#1E1E1E]">Details</h2>
            <button type="button" onClick={() => setForm({ ...SAMPLE, loanType: form.loanType })} className={secondaryButton}>Fill with sample details</button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="font-medium text-slate-800">
              A made-up name
              <input required maxLength={60} autoComplete="off" value={form.name} onChange={(e) => set('name', e.target.value)} className={field} />
            </label>
            <label className="font-medium text-slate-800">
              Loan type
              <select value={form.loanType} onChange={(e) => set('loanType', e.target.value)} className={field}>
                {Object.entries(LOAN_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            {NUMBERS.map((n) => (
              <label key={n.key} className="font-medium text-slate-800">
                {n.label}
                <input required type="number" inputMode="numeric" step={1} min={n.min} max={n.max} value={form[n.key]} onChange={(e) => set(n.key, e.target.value)} className={field} />
              </label>
            ))}
            <label className="font-medium text-slate-800">
              Work
              <select required value={form.employmentType} onChange={(e) => set('employmentType', e.target.value)} className={field}>
                <option value="">Choose one</option>
                <option value="salaried">Salaried</option>
                <option value="self-employed">Self-employed</option>
                <option value="business">Business owner</option>
                <option value="professional">Professional</option>
              </select>
            </label>
            <label className="font-medium text-slate-800">
              Length
              <select required value={form.tenure} onChange={(e) => set('tenure', e.target.value)} className={field}>
                <option value="">Choose one</option>
                {[12, 24, 36, 48, 60, 84].map((m) => <option key={m} value={m}>{m} months</option>)}
              </select>
            </label>
          </div>
          <button type="submit" className={`${primaryButton} mt-6 w-full`}>Run the check</button>
        </form>

        <div id="outcome" tabIndex={-1} aria-live="polite" className="scroll-mt-28 outline-none">
          {app ? (
            <>
              <OutcomeCard app={app} />
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <Link href={`/upload?id=${app.id}`} className={secondaryButton}>Add sample documents</Link>
                <Link href="/login" className={secondaryButton}>See it as an admin</Link>
              </div>
            </>
          ) : (
            <div className={panel}>
              <h2 className="text-2xl font-bold text-[#1E1E1E]">Outcome</h2>
              <p className="mt-2 text-slate-600">Run a check to see each rule, whether it passed, and an example monthly payment.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function EligibilityPage() {
  return (
    <SitePage>
      <Suspense fallback={<p className={section}>Loading the form...</p>}>
        <EligibilityContent />
      </Suspense>
    </SitePage>
  );
}
