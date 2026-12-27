'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Send } from 'lucide-react';
import { answer, SUGGESTIONS, WELCOME, type Reply } from '@/lib/assistant';

type Message = Reply & { mine?: boolean };

export function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [text, setText] = useState('');
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) return;
    setMessages((m) => [...m, { text: q, mine: true }, answer(q)]);
    setText('');
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={log} role="log" aria-label="Conversation" tabIndex={0} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0047AB]">
        {messages.map((m, i) => (
          <div key={i} className={`max-w-[85%] rounded-2xl px-4 py-3 ${m.mine ? 'ml-auto bg-[#0047AB] text-white' : 'bg-slate-100 text-slate-900'}`}>
            <p className="break-words">{m.text}</p>
            {m.link && (
              <Link href={m.link.href} className="mt-1 inline-flex min-h-[44px] items-center font-semibold text-[#0047AB] underline underline-offset-4">
                {m.link.label}
              </Link>
            )}
          </div>
        ))}
      </div>
      <div className="flex gap-2 overflow-x-auto px-4 pb-2">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => ask(s)} className="min-h-[44px] shrink-0 rounded-full border border-[#0047AB] px-4 text-sm font-medium text-[#0047AB] hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0047AB]">
            {s}
          </button>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex gap-2 border-t border-slate-200 p-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Your question"
          placeholder="Ask about the demo"
          className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-slate-500 px-3 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0047AB]"
        />
        <button type="submit" aria-label="Send" disabled={!text.trim()} className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0047AB] text-white disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0047AB]">
          <Send className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
