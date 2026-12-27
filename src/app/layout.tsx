import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { LoanifyChatWidget } from '@/components/chat/loanify-chat-widget';
import { DemoBanner } from '@/components/site-shell';

export const metadata: Metadata = {
  title: 'Loanify, a student project demo',
  description: 'A student project showing how an online loan check could work. Not a lender.',
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-body antialiased">
        <DemoBanner />
        {children}
        <Toaster />
        <LoanifyChatWidget />
      </body>
    </html>
  );
}
