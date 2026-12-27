'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Briefcase, Car, Check, CreditCard, Home } from 'lucide-react';
import { EmiCalculator } from '@/components/emi-calculator';
import { PageTitle, SitePage } from '@/components/site-shell';
import { panel, primaryButton, section } from '@/lib/ui';

const LOANS = {
  personal: { title: 'Personal loan', icon: CreditCard, rate: 11, facts: ['No security needed', 'Usually a shorter length', 'Usually a higher rate than a secured loan'], documents: ['Identity proof', 'Address proof', 'Salary slips', 'Bank statements'] },
  home: { title: 'Home loan', icon: Home, rate: 8.5, facts: ['The property is the security', 'Usually a much longer length', 'Usually a lower rate'], documents: ['Property papers', 'Income proof', 'Identity and address proof', 'Bank statements'] },
  vehicle: { title: 'Vehicle loan', icon: Car, rate: 9.25, facts: ['The vehicle is the security', 'Often covers part of the price', 'Needs a dealer quotation'], documents: ['Vehicle quotation', 'Income proof', 'Identity and address proof', 'Driving licence'] },
  business: { title: 'Business loan', icon: Briefcase, rate: 11.5, facts: ['For equipment, stock or growth', 'Looks at the business accounts', 'May or may not need security'], documents: ['Business registration', 'Financial statements', 'Income tax returns', 'Bank statements'] },
};
type Key = keyof typeof LOANS;

export default function LoansPage() {
  const [selected, setSelected] = useState<Key>('personal');
  const [rate, setRate] = useState(LOANS.personal.rate);
  const loan = LOANS[selected];

  return (
    <SitePage>
      <div className={section}>
        <PageTitle title="Compare loan types">The rates are examples made up for this demo, not offers.</PageTitle>
        <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4" role="group" aria-label="Loan type">
          {(Object.keys(LOANS) as Key[]).map((key) => {
            const l = LOANS[key];
            const on = key === selected;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => { setSelected(key); setRate(l.rate); }}
                className={`flex min-h-[6.5rem] flex-col items-start gap-1 rounded-2xl border-2 border-[#0047AB] p-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0047AB] ${on ? 'bg-[#0047AB] text-white' : 'bg-white text-[#1E1E1E] hover:bg-blue-50'}`}
              >
                <l.icon className="h-6 w-6" aria-hidden="true" />
                <span className="font-bold">{l.title}</span>
                <span className="text-sm">Example rate {l.rate}%</span>
              </button>
            );
          })}
        </div>
        <div className="grid gap-8 lg:grid-cols-2">
          <div className={panel}>
            <h2 className="text-2xl font-bold text-[#1E1E1E]">{loan.title}</h2>
            <h3 className="mt-5 font-semibold text-[#1E1E1E]">How this type usually works</h3>
            <ul className="mt-2 space-y-2">
              {loan.facts.map((f) => (
                <li key={f} className="flex gap-2 text-slate-700"><Check className="mt-0.5 h-5 w-5 shrink-0 text-[#0047AB]" aria-hidden="true" />{f}</li>
              ))}
            </ul>
            <h3 className="mt-5 font-semibold text-[#1E1E1E]">Documents often asked for</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
              {loan.documents.map((d) => <li key={d}>{d}</li>)}
            </ul>
            <Link href={`/eligibility?type=${selected}`} className={`${primaryButton} mt-6 w-full`}>Check a demo {loan.title.toLowerCase()}</Link>
          </div>
          <EmiCalculator rate={rate} onRate={setRate} />
        </div>
      </div>
    </SitePage>
  );
}
