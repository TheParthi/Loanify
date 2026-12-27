'use client';

import { useState } from 'react';
import { CircleAlert, CircleCheck, CircleX, Download } from 'lucide-react';
import { panel, secondaryButton } from '@/lib/ui';
import type { DemoApplication } from '@/lib/demo-store';
import { STATUS_LABEL, inr } from '@/lib/loan-rules';

const LOOK = {
  approved: { icon: CircleCheck, tone: 'bg-green-50 text-green-900 border-green-700' },
  review: { icon: CircleAlert, tone: 'bg-amber-50 text-amber-900 border-amber-700' },
  rejected: { icon: CircleX, tone: 'bg-red-50 text-red-900 border-red-700' },
};

export function OutcomeCard({ app }: { app: DemoApplication }) {
  const [error, setError] = useState('');
  const { icon: Icon, tone } = LOOK[app.status];
  const { result } = app;

  const download = async () => {
    setError('');
    try {
      const { downloadDemoReport } = await import('@/lib/pdf-generator');
      downloadDemoReport(app);
    } catch {
      setError('The PDF could not be made. Reload the page and try again.');
    }
  };

  return (
    <div className={panel}>
      <div className={`flex items-center gap-3 rounded-2xl border-2 p-4 ${tone}`}>
        <Icon className="h-8 w-8 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-xl font-bold">{STATUS_LABEL[app.status]}</h2>
          <p className="text-sm">Demo outcome only. Reference {app.id}</p>
        </div>
      </div>

      <h3 className="mt-6 font-semibold text-[#1E1E1E]">Rules</h3>
      <ul className="mt-2 space-y-3">
        {result.checks.map((c) => (
          <li key={c.label} className="flex gap-3">
            {c.ok ? <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-green-700" aria-hidden="true" /> : <CircleX className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />}
            <p className="text-slate-700"><strong className="text-[#1E1E1E]">{c.label}: {c.ok ? 'pass' : 'fail'}.</strong> {c.detail}</p>
          </li>
        ))}
      </ul>

      {result.amount > 0 && (
        <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-blue-50 p-4">
          {[
            ['Example amount', inr(result.amount)],
            ['Example rate', `${result.rate}% a year`],
            ['Length', `${app.form.tenure} months`],
            ['Example payment', `${inr(result.emi)} a month`],
          ].map(([k, v]) => (
            <div key={k}><dt className="text-sm text-slate-600">{k}</dt><dd className="font-bold text-[#1E1E1E]">{v}</dd></div>
          ))}
        </dl>
      )}

      {app.documents.length > 0 && (
        <p className="mt-4 text-slate-700"><strong>Documents added:</strong> {app.documents.join(', ')}</p>
      )}

      <button type="button" onClick={download} className={`${secondaryButton} mt-6 w-full`}>
        <Download className="h-5 w-5" aria-hidden="true" /> Download the demo summary (PDF)
      </button>
      {error && <p role="alert" className="mt-2 text-red-800">{error}</p>}
    </div>
  );
}
