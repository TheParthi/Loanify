import Link from 'next/link';
import { Calculator, FileText, LayoutDashboard, SlidersHorizontal } from 'lucide-react';
import { EmiCalculator } from '@/components/emi-calculator';
import { SitePage } from '@/components/site-shell';
import { primaryButton, secondaryButton, section } from '@/lib/ui';

const STEPS = [
  { icon: SlidersHorizontal, title: 'Check eligibility', text: 'Enter made-up details and see which example rules pass and which fail.', href: '/eligibility', link: 'Start a check' },
  { icon: FileText, title: 'Add documents', text: 'Read an ID, payslip and bank statement in your browser and compare them with your details.', href: '/upload', link: 'Try the document step' },
  { icon: LayoutDashboard, title: 'Review as an admin', text: 'Your check appears in the admin list, where you can change its outcome.', href: '/login', link: 'Open the admin demo' },
  { icon: Calculator, title: 'Compare loan types', text: 'See four example loan types and what each would cost a month.', href: '/loans', link: 'Compare loans' },
];

export default function HomePage() {
  return (
    <SitePage>
      <section className={`${section} grid items-center gap-10 lg:grid-cols-2`}>
        <div>
          <h1 className="text-4xl font-extrabold leading-tight text-[#1E1E1E] sm:text-6xl">See how a loan check works</h1>
          <p className="mt-5 max-w-prose text-lg text-slate-700 sm:text-xl">
            Loanify walks through an online loan application from both sides: the person applying and the person reviewing. The rules are open, so you can see why each check passes or fails.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/eligibility" className={primaryButton}>Try the eligibility check</Link>
            <Link href="/about" className={secondaryButton}>What is real here?</Link>
          </div>
        </div>
        <EmiCalculator />
      </section>

      <section className="bg-white">
        <div className={section}>
          <h2 className="text-3xl font-bold text-[#1E1E1E]">Follow one application</h2>
          <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {STEPS.map((s) => (
              <div key={s.title} className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0047AB] text-white">
                  <s.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-xl font-bold text-[#1E1E1E]">{s.title}</h3>
                  <p className="mt-1 text-slate-600">{s.text}</p>
                  <Link href={s.href} className="inline-flex min-h-[44px] items-center font-semibold text-[#0047AB] underline underline-offset-4">{s.link}</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </SitePage>
  );
}
