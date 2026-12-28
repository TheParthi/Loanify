import { PageTitle, SitePage } from '@/components/site-shell';
import { panel, section } from '@/lib/ui';

const REAL = [
  'The EMI calculator and the six example rules, which run in your browser',
  'Saving your checks in this browser, and reviewing them in the admin list',
  'Reading PDFs and pictures you choose, and comparing the name, age and income with your details',
  'The admin report, the PDF summary and the CSV export',
];
const PRETEND = [
  'The lender. Loanify has no licence, no customers and no money to lend',
  'The rules, rates and loan types, which were invented for the project',
  'The three sample applicants in the admin list',
  'Proof that a document is genuine. It only compares what is written, so a fake could pass',
  'The assistant, which matches keywords and is not an AI model',
];

export default function AboutPage() {
  return (
    <SitePage>
      <div className={section}>
        <PageTitle title="About this project">Loanify is a student project about how an online loan application could be checked and explained.</PageTitle>
        <div className="grid gap-8 lg:grid-cols-2">
          <div className={panel}>
            <h2 className="text-2xl font-bold text-[#1E1E1E]">What really works</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-700">{REAL.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <div className={panel}>
            <h2 className="text-2xl font-bold text-[#1E1E1E]">What is pretend</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-700">{PRETEND.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>
        <div className="mt-10 max-w-prose space-y-6 text-slate-700">
          <div>
            <h2 className="text-2xl font-bold text-[#1E1E1E]">The rest of the code</h2>
            <p className="mt-2">The repository also has a backend with its own database and rule-based steps. This website does not use it, so there is no server here to receive what you type.</p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#1E1E1E]">Team</h2>
            <p className="mt-2">Parthiban G, Ponmadhan R, Prem Kumar and Shakhib Akthar.</p>
          </div>
        </div>
      </div>
    </SitePage>
  );
}
