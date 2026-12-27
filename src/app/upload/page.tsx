'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CircleCheck, CircleDashed, FileText, X } from 'lucide-react';
import { PageTitle, SitePage } from '@/components/site-shell';
import { panel, primaryButton, secondaryButton, section } from '@/lib/ui';
import { findApplication, updateApplication, type DemoApplication } from '@/lib/demo-store';

const CHECKLIST = [
  { name: 'Identity proof', match: /aadhaar|aadhar|pan|passport|identity|\bid\b/i, sample: 'sample-identity.pdf' },
  { name: 'Income proof', match: /salary|income|payslip|itr|form.?16/i, sample: 'sample-salary-slip.pdf' },
  { name: 'Bank statement', match: /bank|statement/i, sample: 'sample-bank-statement.pdf' },
];
const kindOf = (file: string) => CHECKLIST.find((d) => d.match.test(file.replace(/[_-]/g, ' ')))?.name;

function UploadContent() {
  const id = useSearchParams().get('id');
  const [app, setApp] = useState<DemoApplication | null>(null);
  const [files, setFiles] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => setApp(findApplication(id)), [id]);

  const found = CHECKLIST.filter((d) => files.some((f) => kindOf(f) === d.name)).map((d) => d.name);
  const change = (next: string[]) => { setFiles(Array.from(new Set(next))); setSaved(false); };

  return (
    <div className={section}>
      <PageTitle title="Document step">Please do not choose real documents. Only the file name is looked at: files are never opened, read or sent.</PageTitle>
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <div className={panel}>
          <h2 className="text-2xl font-bold text-[#1E1E1E]">Files</h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => change([...files, ...CHECKLIST.map((d) => d.sample)])} className={primaryButton}>Use the sample files</button>
            <label className={`${secondaryButton} cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#0047AB]`}>
              Choose a test file
              <input type="file" multiple className="sr-only" onChange={(e) => { change([...files, ...Array.from(e.target.files || []).map((f) => f.name)]); e.target.value = ''; }} />
            </label>
          </div>
          {files.length === 0 ? (
            <p className="mt-6 text-slate-600">No files yet. The sample files are the quickest way to see this step.</p>
          ) : (
            <ul className="mt-6 divide-y divide-slate-200">
              {files.map((f) => (
                <li key={f} className="flex items-center gap-3 py-2">
                  <FileText className="h-5 w-5 shrink-0 text-[#0047AB]" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="break-all font-medium text-[#1E1E1E]">{f}</p>
                    <p className="text-sm text-slate-600">{kindOf(f) ? `The name looks like: ${kindOf(f)}` : 'The name does not match anything on the list'}</p>
                  </div>
                  <button type="button" onClick={() => change(files.filter((x) => x !== f))} aria-label={`Remove ${f}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0047AB]">
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={panel} aria-live="polite">
          <h2 className="text-2xl font-bold text-[#1E1E1E]">Checklist: {found.length} of {CHECKLIST.length}</h2>
          <ul className="mt-4 space-y-3">
            {CHECKLIST.map((d) => {
              const ok = found.includes(d.name);
              return (
                <li key={d.name} className="flex items-center gap-3 text-slate-800">
                  {ok ? <CircleCheck className="h-6 w-6 text-green-700" aria-hidden="true" /> : <CircleDashed className="h-6 w-6 text-slate-500" aria-hidden="true" />}
                  {d.name}: {ok ? 'added' : 'missing'}
                </li>
              );
            })}
          </ul>
          {app ? (
            <>
              <button type="button" disabled={found.length === 0} onClick={() => { updateApplication(app.id, { documents: found }); setSaved(true); }} className={`${primaryButton} mt-6 w-full`}>
                Attach to {app.id}
              </button>
              {saved && (
                <p className="mt-3 text-slate-700">
                  Attached. <Link href={`/result?id=${app.id}`} className="inline-flex min-h-[44px] items-center font-semibold text-[#0047AB] underline underline-offset-4">See the outcome</Link>
                </p>
              )}
            </>
          ) : (
            <p className="mt-6 text-slate-600">
              To attach these to an application, <Link href="/eligibility" className="font-semibold text-[#0047AB] underline underline-offset-4">run a check first</Link>.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function UploadPage() {
  return (
    <SitePage>
      <Suspense fallback={<p className={section}>Loading...</p>}>
        <UploadContent />
      </Suspense>
    </SitePage>
  );
}
