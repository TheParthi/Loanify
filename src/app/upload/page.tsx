'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CircleCheck, CircleDashed, FileText, X } from 'lucide-react';
import { PageTitle, SitePage } from '@/components/site-shell';
import { DocFindings } from '@/components/outcome-card';
import { STATUS_LABEL } from '@/lib/loan-rules';
import { panel, primaryButton, secondaryButton, section } from '@/lib/ui';
import { evaluateWithDocuments, findApplication, type DemoApplication } from '@/lib/demo-store';
import { readDocument, sampleFiles, type DocResult } from '@/lib/document-reader';

const NEEDED = ['Identity proof', 'Income proof', 'Bank statement'];

function UploadContent() {
  const id = useSearchParams().get('id');
  const [app, setApp] = useState<DemoApplication | null>(null);
  const [docs, setDocs] = useState<DocResult[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [step, setStep] = useState('');
  const [done, setDone] = useState<DemoApplication | null>(null);

  useEffect(() => {
    const found = findApplication(id);
    setApp(found);
    setDocs(found?.read || []);
  }, [id]);

  const read = async (files: File[]) => {
    setErrors([]);
    setDone(null);
    for (const file of files) {
      try {
        const result = await readDocument(file, app?.form || null, (s) => setStep(`${s}: ${file.name}`));
        setDocs((now) => [...now.filter((d) => d.file !== result.file), result]);
      } catch (e: any) {
        setErrors((now) => [...now, `${file.name} was not read. ${e?.message || 'Try another file.'}`]);
      }
    }
    setStep('');
  };
  const samples = async () => { setStep('Making three sample files'); await read(await sampleFiles(app?.form || null)); };

  return (
    <div className={section}>
      <PageTitle title="Documents">Your files are opened and read in this browser. They are not uploaded, and only the results below are kept. Use test files: this is a student project.</PageTitle>
      <div className="grid items-start gap-8 lg:grid-cols-[3fr_2fr]">
        <div className={panel}>
          <h2 className="text-2xl font-bold text-[#1E1E1E]">Files</h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <label className={`${primaryButton} cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#0047AB] ${step ? 'pointer-events-none opacity-50' : ''}`}>
              Choose files
              <input type="file" multiple disabled={!!step} accept=".pdf,image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { const f = Array.from(e.target.files || []); e.target.value = ''; read(f); }} />
            </label>
            <button type="button" disabled={!!step} onClick={samples} className={secondaryButton}>Use three sample files</button>
          </div>
          <p className="mt-3 text-slate-600">PDF, PNG, JPG or WebP, up to 10 MB each. English text only.</p>
          <p role="status" className="mt-2 min-h-[1.5rem] break-words font-medium text-[#0047AB]">{step}</p>
          {errors.map((e) => <p key={e} role="alert" className="mt-2 break-words font-medium text-red-800">{e}</p>)}
          {docs.length > 0 && (
            <ul className="mt-4 divide-y divide-slate-200">
              {docs.map((d) => (
                <li key={d.file} className="py-4">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 shrink-0 text-[#0047AB]" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="break-all font-semibold text-[#1E1E1E]">{d.kind || 'Not recognised'}</p>
                      <p className="break-all text-sm text-slate-600">{d.file}{d.how === 'picture' && ', read from a picture, so mistakes are more likely'}</p>
                    </div>
                    <button type="button" onClick={() => { setDocs(docs.filter((x) => x !== d)); setDone(null); }} aria-label={`Remove ${d.file}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0047AB]">
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                  <DocFindings findings={d.findings} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={panel}>
          <h2 className="text-2xl font-bold text-[#1E1E1E]">What is needed</h2>
          <ul className="mt-4 space-y-3">
            {NEEDED.map((name) => {
              const ok = docs.some((d) => d.kind === name);
              return (
                <li key={name} className="flex items-center gap-3 text-slate-800">
                  {ok ? <CircleCheck className="h-6 w-6 text-green-700" aria-hidden="true" /> : <CircleDashed className="h-6 w-6 text-slate-500" aria-hidden="true" />}
                  {name}: {ok ? 'found' : 'missing'}
                </li>
              );
            })}
          </ul>
          {app ? (
            <>
              <button type="button" disabled={!docs.length || !!step} onClick={() => setDone(evaluateWithDocuments(app.id, docs))} className={`${primaryButton} mt-6 w-full`}>
                Run the check with these documents
              </button>
              {done && (
                <p role="status" className="mt-3 text-slate-700">
                  {STATUS_LABEL[done.status]}. <Link href={`/result?id=${app.id}`} className="inline-flex min-h-[44px] items-center font-semibold text-[#0047AB] underline underline-offset-4">See every step</Link>
                </p>
              )}
            </>
          ) : (
            <p className="mt-6 text-slate-600">
              To compare these with an application, <Link href="/eligibility" className="font-semibold text-[#0047AB] underline underline-offset-4">run a check first</Link>.
            </p>
          )}
          <p className="mt-6 text-slate-600">This compares what is written in the files. It cannot tell a real document from a fake one, and it does not contact any bank, employer or government office.</p>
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
