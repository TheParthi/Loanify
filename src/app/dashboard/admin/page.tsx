'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PageTitle, SitePage } from '@/components/site-shell';
import { field, panel, secondaryButton, section } from '@/lib/ui';
import { decide, loadApplications, resetApplications, type DemoApplication } from '@/lib/demo-store';
import { LOAN_TYPES, inr, type DemoStatus } from '@/lib/loan-rules';

const STATUS: Record<DemoStatus, { label: string; tone: string }> = {
  approved: { label: 'Approved in demo', tone: 'bg-green-100 text-green-900' },
  review: { label: 'Needs review', tone: 'bg-amber-100 text-amber-900' },
  rejected: { label: 'Rejected in demo', tone: 'bg-red-100 text-red-900' },
};

// Quote every cell, and stop a typed name from running as a spreadsheet formula.
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;

const REASONS = ['Age', 'Monthly income', 'Credit score', 'Loan amount', 'EMI compared with income', 'Loan compared with income'];

function Report({ apps }: { apps: DemoApplication[] }) {
  if (!apps.length) return null;
  const approved = apps.filter((a) => a.status === 'approved');
  const sum = (list: DemoApplication[], f: (a: DemoApplication) => number) => list.reduce((t, a) => t + f(a), 0);
  const failed = REASONS.map((r) => [r, apps.filter((a) => a.result.checks.some((c) => c.label === r && !c.ok)).length] as const).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
  const facts = [
    ['Approved', `${Math.round((approved.length / apps.length) * 100)}%`],
    ['Asked for', inr(sum(apps, (a) => Number(a.form.requestedAmount)))],
    ['Approved amount', inr(sum(approved, (a) => a.result.amount || Number(a.form.requestedAmount)))],
    ['Average credit score', String(Math.round(sum(apps, (a) => Number(a.form.creditScore)) / apps.length))],
  ];
  return (
    <section className={`${panel} mb-6`} aria-labelledby="report">
      <h2 id="report" className="text-2xl font-bold text-[#1E1E1E]">Report</h2>
      <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {facts.map(([k, v]) => <div key={k}><dt className="text-slate-600">{k}</dt><dd className="break-words text-xl font-bold text-[#1E1E1E]">{v}</dd></div>)}
      </dl>
      {failed.length > 0 && (
        <>
          <h3 className="mt-6 font-semibold text-[#1E1E1E]">Rules that failed</h3>
          <ul className="mt-2 space-y-2">
            {failed.map(([r, n]) => (
              <li key={r} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2rem] items-center gap-3 text-slate-700">
                <span>{r}</span>
                <span className="h-3 rounded bg-slate-200" aria-hidden="true"><span className="block h-3 rounded bg-[#0047AB]" style={{ width: `${(n / apps.length) * 100}%` }} /></span>
                <span className="text-right font-semibold">{n}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [apps, setApps] = useState<DemoApplication[] | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');

  useEffect(() => {
    if (!localStorage.getItem('adminAuth')) {
      router.replace('/login');
      return;
    }
    const refresh = () => setApps(loadApplications());
    refresh();
    // Checks made in another tab appear at once.
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [router]);

  const shown = useMemo(
    () => (apps || []).filter((a) =>
      (status === 'all' || a.status === status) &&
      `${a.form.name} ${a.id}`.toLowerCase().includes(search.trim().toLowerCase())),
    [apps, search, status],
  );

  const exportCsv = () => {
    const rows = [
      ['Reference', 'Name', 'Sample', 'Loan type', 'Amount asked for', 'Credit score', 'Demo status', 'Documents'],
      ...shown.map((a) => [a.id, a.form.name, a.sample ? 'yes' : 'no', LOAN_TYPES[a.form.loanType], a.form.requestedAmount, a.form.creditScore, STATUS[a.status].label, a.documents.join('; ')]),
    ];
    const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'loanify-demo-applications.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const signOut = () => {
    localStorage.removeItem('adminAuth');
    router.push('/');
  };

  return (
    <SitePage>
      <div className={section}>
        <PageTitle title="Applications">Checks made in this browser, plus three samples. Changing an outcome here only changes this demo.</PageTitle>
        {!apps ? (
          <p>Loading...</p>
        ) : (
          <>
            <p className="mb-5 text-lg text-slate-800">
              <strong>{apps.length}</strong> in total: {(Object.keys(STATUS) as DemoStatus[]).map((s) => `${apps.filter((a) => a.status === s).length} ${STATUS[s].label.toLowerCase()}`).join(', ')}.
            </p>
            <div className="mb-6 grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_auto_auto_auto]">
              <label className="font-medium text-slate-800">
                Search by name or reference
                <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} className={field} />
              </label>
              <label className="font-medium text-slate-800">
                Status
                <select value={status} onChange={(e) => setStatus(e.target.value)} className={field}>
                  <option value="all">All</option>
                  {(Object.keys(STATUS) as DemoStatus[]).map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
                </select>
              </label>
              <button type="button" onClick={exportCsv} disabled={!shown.length} className={secondaryButton}>Export CSV</button>
              <button type="button" onClick={() => setApps(resetApplications())} className={secondaryButton}>Reset demo</button>
              <button type="button" onClick={signOut} className={secondaryButton}>Sign out</button>
            </div>

            <Report apps={apps} />

            {shown.length === 0 ? (
              <div className={panel}><p className="text-slate-700">Nothing matches. Clear the search or choose another status.</p></div>
            ) : (
              <ul className="space-y-4">
                {shown.map((a) => (
                  <li key={a.id} className="grid gap-4 rounded-2xl bg-white p-5 shadow md:grid-cols-[1.6fr_1.4fr_auto] md:items-center">
                    <div className="min-w-0">
                      <h2 className="break-words text-lg font-bold text-[#1E1E1E]">{a.form.name}</h2>
                      <p className="text-slate-600">{a.id}{a.sample && ' (made-up sample)'}</p>
                      <span className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold ${STATUS[a.status].tone}`}>{STATUS[a.status].label}</span>
                    </div>
                    <div className="text-slate-700">
                      <p>{LOAN_TYPES[a.form.loanType]}, {inr(Number(a.form.requestedAmount))} over {a.form.tenure} months</p>
                      <p>Credit score {a.form.creditScore}, income {inr(Number(a.form.income))} a month</p>
                      <p>{a.documents.length ? `Documents: ${a.documents.join(', ')}` : 'No documents added'}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={a.status === 'approved'} onClick={() => setApps(decide(a.id, 'approved'))} aria-label={`Approve ${a.form.name} in the demo`} className={secondaryButton}>Approve</button>
                      <button type="button" disabled={a.status === 'rejected'} onClick={() => setApps(decide(a.id, 'rejected'))} aria-label={`Reject ${a.form.name} in the demo`} className={secondaryButton}>Reject</button>
                      <Link href={`/result?id=${a.id}`} className={secondaryButton}>Details</Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </SitePage>
  );
}
