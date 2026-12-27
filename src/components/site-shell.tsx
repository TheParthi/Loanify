'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, Menu, X } from 'lucide-react';
import { focus } from '@/lib/ui';

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/loans', label: 'Loans' },
  { href: '/eligibility', label: 'Eligibility' },
  { href: '/upload', label: 'Documents' },
  { href: '/chat', label: 'Assistant' },
  { href: '/about', label: 'About' },
];

// The logo file has wide empty margins, so it is shown as a cropped background.
export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="block shrink-0"
      style={{
        width: size,
        height: size,
        backgroundImage: `url(${process.env.NEXT_PUBLIC_BASE_PATH || ''}/logo.png)`,
        backgroundSize: `${size * 5.3}px auto`,
        backgroundPosition: 'center',
      }}
    />
  );
}

export function DemoBanner() {
  return (
    <p role="note" className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-950">
      <strong>Student project demo.</strong> Loanify is not a lender. Nothing here is a loan offer or a credit decision. Use made-up details.
    </p>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const path = (usePathname() || '/').replace(/\/$/, '') || '/';
  const linkClass = (href: string) =>
    `inline-flex min-h-[44px] items-center font-medium hover:text-[#0047AB] ${focus} ${path === href ? 'text-[#0047AB] font-semibold' : 'text-[#1E1E1E]'}`;

  return (
    <header className="sticky top-0 z-40 border-b-4 border-[#0047AB] bg-white shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-20">
        <Link href="/" className={`flex items-center gap-3 ${focus}`}>
          <LogoMark />
          <span className="text-2xl font-bold text-[#0047AB]">Loanify</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={path === n.href ? 'page' : undefined} className={linkClass(n.href)}>
              {n.label}
            </Link>
          ))}
          <Link href="/login" className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0047AB] px-5 font-semibold text-white hover:bg-[#003a8c] ${focus}`}>
            <Lock className="h-4 w-4" aria-hidden="true" /> Admin demo
          </Link>
        </nav>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className={`flex h-11 w-11 items-center justify-center rounded-lg text-[#0047AB] lg:hidden ${focus}`}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-slate-200 bg-white px-4 py-2 lg:hidden">
          {[...NAV, { href: '/login', label: 'Admin demo' }].map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={path === n.href ? 'page' : undefined} className={`flex w-full ${linkClass(n.href)}`}>
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-[#0B2447] pb-24 pt-10 text-slate-200 sm:pb-10">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-[2fr_1fr]">
        <div>
          <p className="text-xl font-bold text-white">Loanify</p>
          <p className="mt-2 max-w-prose">
            A student project that shows how an online loan check could work. It is not a lender, has no licence and gives no financial advice.
          </p>
        </div>
        <ul>
          {[
            { href: '/about', label: 'About the project' },
            { href: '/contact', label: 'Contact' },
          ].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex min-h-[44px] items-center underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <a href="https://github.com/TheParthi/Loanify" className="inline-flex min-h-[44px] items-center underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
              Source code on GitHub
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}

export function SitePage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col" style={{ background: 'linear-gradient(135deg, #F4F6F8 0%, #E8F4FD 100%)' }}>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 max-w-3xl">
      <h1 className="text-3xl font-extrabold leading-tight text-[#1E1E1E] sm:text-5xl">{title}</h1>
      {children && <p className="mt-3 text-lg text-slate-600">{children}</p>}
    </div>
  );
}
