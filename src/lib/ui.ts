// Shared class names. Kept out of 'use client' files so server components can read them.
export const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0047AB]';
export const primaryButton = `inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0047AB] px-6 font-semibold text-white hover:bg-[#003a8c] disabled:cursor-not-allowed disabled:opacity-50 ${focus}`;
export const secondaryButton = `inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 border-[#0047AB] bg-white px-6 font-semibold text-[#0047AB] hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 ${focus}`;
export const field = `mt-1 block min-h-[44px] w-full rounded-lg border border-slate-500 bg-white px-3 text-base text-slate-900 ${focus}`;
export const panel = 'rounded-3xl bg-white p-5 shadow-lg sm:p-8';
export const section = 'mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14';
