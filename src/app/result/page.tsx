'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { OutcomeCard } from '@/components/outcome-card';
import { PageTitle, SitePage } from '@/components/site-shell';
import { panel, primaryButton, section } from '@/lib/ui';
import { findApplication, type DemoApplication } from '@/lib/demo-store';

function ResultContent() {
  const id = useSearchParams().get('id');
  const [app, setApp] = useState<DemoApplication | null | undefined>(undefined);

  useEffect(() => setApp(findApplication(id)), [id]);

  return (
    <div className={`${section} max-w-3xl`}>
      <PageTitle title="Demo outcome" />
      {app === undefined && <p>Loading...</p>}
      {app && <OutcomeCard app={app} />}
      {app === null && (
        <div className={panel}>
          <p className="text-slate-700">There is no saved check with that reference in this browser.</p>
          <Link href="/eligibility" className={`${primaryButton} mt-5`}>Run a new check</Link>
        </div>
      )}
    </div>
  );
}

export default function ResultPage() {
  return (
    <SitePage>
      <Suspense fallback={<p className={section}>Loading...</p>}>
        <ResultContent />
      </Suspense>
    </SitePage>
  );
}
