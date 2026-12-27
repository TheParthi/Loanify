'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageTitle, SitePage } from '@/components/site-shell';
import { field, panel, primaryButton, section } from '@/lib/ui';

// Demo only: this check runs in the browser and protects nothing.
export default function AdminLogin() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const router = useRouter();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin123') {
      localStorage.setItem('adminAuth', 'true');
      router.push('/dashboard/admin');
    } else {
      setError('That does not match. The demo sign-in is admin and admin123.');
    }
  };

  return (
    <SitePage>
      <div className={`${section} max-w-xl`}>
        <PageTitle title="Admin demo">The sign-in is filled in for you. It is part of the demo and does not protect anything, so never type a real password here.</PageTitle>
        <form onSubmit={submit} className={panel}>
          <label className="block font-medium text-slate-800">
            Username
            <input required autoComplete="off" value={username} onChange={(e) => setUsername(e.target.value)} className={field} />
          </label>
          <label className="mt-4 block font-medium text-slate-800">
            Demo password
            <input required autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
          </label>
          {error && <p role="alert" className="mt-4 font-medium text-red-800">{error}</p>}
          <button type="submit" className={`${primaryButton} mt-6 w-full`}>Sign in to the demo</button>
        </form>
      </div>
    </SitePage>
  );
}
