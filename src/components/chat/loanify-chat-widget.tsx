'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, X } from 'lucide-react';
import { ChatPanel } from './chat-panel';

export function LoanifyChatWidget() {
  const [open, setOpen] = useState(false);
  const path = usePathname() || '';
  if (path.startsWith('/chat')) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open && (
        <section aria-label="Demo assistant" className="mb-3 flex h-[30rem] max-h-[calc(100dvh-7rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-300">
          <h2 className="bg-[#0047AB] px-4 py-3 font-semibold text-white">Demo assistant</h2>
          <ChatPanel />
        </section>
      )}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? 'Close the demo assistant' : 'Open the demo assistant'}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0047AB] text-white shadow-lg ring-2 ring-white hover:bg-[#003a8c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0047AB]"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
}
