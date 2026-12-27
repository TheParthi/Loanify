'use client';

import { useId, useState } from 'react';
import { calculateEMI, inr } from '@/lib/loan-rules';
import { panel } from '@/lib/ui';

function Slider({ label, value, shown, min, max, step, onChange }: {
  label: string; value: number; shown: string; min: number; max: number; step: number; onChange: (n: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-semibold text-[#1E1E1E]">{label}</label>
        <span className="text-lg font-bold text-[#0047AB]">{shown}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={shown}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-full cursor-pointer accent-[#0047AB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0047AB]"
      />
    </div>
  );
}

export function EmiCalculator({ rate, onRate }: { rate?: number; onRate?: (n: number) => void }) {
  const [amount, setAmount] = useState(500000);
  const [months, setMonths] = useState(36);
  const [ownRate, setOwnRate] = useState(12.5);
  const r = rate ?? ownRate;
  const emi = calculateEMI(amount, months, r);

  return (
    <div className={panel}>
      <h2 className="text-2xl font-bold text-[#1E1E1E]">EMI calculator</h2>
      <p className="mb-5 mt-1 text-slate-600">The monthly payment for any amount, length and rate.</p>
      <div className="space-y-3">
        <Slider label="Loan amount" value={amount} shown={inr(amount)} min={50000} max={5000000} step={50000} onChange={setAmount} />
        <Slider label="Length" value={months} shown={`${months} months`} min={6} max={120} step={6} onChange={setMonths} />
        <Slider label="Interest rate" value={r} shown={`${r}% a year`} min={8} max={24} step={0.25} onChange={onRate ?? setOwnRate} />
      </div>
      <div className="mt-5 rounded-2xl bg-blue-50 p-5" aria-live="polite">
        <p className="text-slate-700">Monthly payment</p>
        <p className="text-4xl font-extrabold text-[#0047AB]">{inr(emi)}</p>
        <p className="mt-2 text-slate-700">
          {inr(emi * months)} in total, of which {inr(emi * months - amount)} is interest.
        </p>
      </div>
    </div>
  );
}
