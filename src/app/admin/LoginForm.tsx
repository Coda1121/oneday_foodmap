'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { loginAction } from '@/actions/auth';

export default function AdminLoginForm() {
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError('');
    startTransition(async () => {
      const result = await loginAction(form);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6">

      <div className="relative w-full max-w-sm" style={{ zIndex: 2 }}>
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm mb-6 transition-colors"
            style={{ color: '#9b8070' }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            回首頁
          </Link>
          <h1 className="font-serif text-3xl font-bold" style={{ color: '#2a1a0e' }}>管理後台</h1>
          <p className="mt-2 text-sm" style={{ color: '#9b8070' }}>請輸入管理員密碼</p>
        </div>

        <div className="rounded-3xl border p-8" style={{ background: '#faf8f4', borderColor: '#ddd4c5', boxShadow: '0 4px 16px rgba(42,26,14,0.10)' }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#6b5244' }}>密碼</label>
              <input
                type="password"
                name="password"
                autoFocus
                autoComplete="current-password"
                placeholder="輸入管理員密碼"
                className="w-full px-4 py-3 rounded-xl border text-sm transition-all outline-none"
                style={{
                  background: '#f0efeb',
                  borderColor: '#ddd4c5',
                  color: '#2a1a0e',
                }}
                onFocus={(e) => { e.target.style.borderColor = '#8b5e3c'; e.target.style.boxShadow = '0 0 0 3px rgba(42,26,14,0.10)'; }}
                onBlur={(e) => { e.target.style.borderColor = '#ddd4c5'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm rounded-xl px-4 py-2.5 border" style={{ color: '#b05050', background: 'rgba(176,80,80,0.08)', borderColor: 'rgba(176,80,80,0.20)' }}>
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full py-3 rounded-2xl text-white font-semibold text-sm tracking-wide active:scale-[0.98] transition-all disabled:opacity-50"
              style={{ background: '#8b5e3c', boxShadow: '0 4px 16px rgba(42,26,14,0.18)' }}
            >
              {pending ? '驗證中…' : '登入'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
