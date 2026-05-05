'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { Restaurant, Tag } from '@/lib/types';
import { fetchPublicRestaurantsAction } from '@/actions/restaurants';
import { fetchTagsAction } from '@/actions/tags';
import TagFilter from '@/components/TagFilter';
import SpinWheel from '@/components/SpinWheel';
import ResultCard from '@/components/ResultCard';

const STORAGE_KEY = 'foodmap_drawn_today';
const MAX_WHEEL_NAMES = 20;

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function getDrawnToday(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw) as { date: string; ids: string[] };
    if (data.date !== getTodayKey()) {
      localStorage.removeItem(STORAGE_KEY);
      return [];
    }
    return data.ids;
  } catch {
    return [];
  }
}

function addDrawnToday(id: string) {
  const existing = getDrawnToday();
  if (!existing.includes(id)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: getTodayKey(), ids: [...existing, id] }));
  }
}

function clearDrawnToday() {
  localStorage.removeItem(STORAGE_KEY);
}

function buildWheelSample(pool: Restaurant[]): Restaurant[] {
  if (pool.length <= MAX_WHEEL_NAMES) return pool;
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, MAX_WHEEL_NAMES);
}

export default function Home() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<Restaurant | null>(null);
  const [resetMessage, setResetMessage] = useState('');
  const [wheelSample, setWheelSample] = useState<Restaurant[]>([]);
  const [avoidRepeat, setAvoidRepeat] = useState(false);

  useEffect(() => {
    Promise.all([fetchPublicRestaurantsAction(), fetchTagsAction()])
      .then(([rs, ts]) => {
        setRestaurants(rs);
        setTags(ts);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = restaurants.filter((r) => {
    if (selected.length === 0) return true;
    return selected.every((s) => r.tags.includes(s));
  });

  useEffect(() => {
    if (result) return;
    setWheelSample(buildWheelSample(filtered));
  }, [filtered.map((r) => r.id).join(','), selected.join(','), result]);

  function handleWheelResult(index: number) {
    const landedName = wheelSample[index]?.name;

    if (!avoidRepeat) {
      const pick = (landedName ? filtered.find((r) => r.name === landedName) : undefined)
        ?? filtered[Math.floor(Math.random() * filtered.length)];
      setResult(pick);
      return;
    }

    const drawn = getDrawnToday();
    let pool = filtered.filter((r) => !drawn.includes(r.id));
    let isReset = false;

    if (pool.length === 0) {
      clearDrawnToday();
      pool = filtered;
      isReset = true;
    }

    const byName = landedName ? pool.find((r) => r.name === landedName) : undefined;
    const pick = byName ?? pool[Math.floor(Math.random() * pool.length)];

    addDrawnToday(pick.id);
    setResetMessage(isReset ? '今日店家皆已探索，重新開始！' : '');
    setResult(pick);
  }

  function handleReroll() {
    setResult(null);
    setResetMessage('');
    setWheelSample(buildWheelSample(filtered));
  }

  const tooFew = filtered.length < 2;

  return (
    <>
      <main className="min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-20 border-b" style={{ background: 'rgba(240,239,235,0.88)', backdropFilter: 'blur(12px)', borderColor: '#ddd4c5' }}>
          <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
            <button
              onClick={() => window.location.reload()}
              className="flex flex-col leading-tight text-left transition-opacity hover:opacity-70 cursor-pointer"
              title="點擊重新整理"
            >
              <h1 className="font-serif font-semibold text-lg tracking-tight" style={{ color: '#2a1a0e' }}>
                雲科斗六美食地圖
              </h1>
              <span className="text-xs tracking-widest uppercase" style={{ color: '#9b8070', fontStyle: 'italic' }}>
                YunTech Douliu Food Map
              </span>
            </button>
            <Link
              href="/admin"
              className="w-8 h-8 flex items-center justify-center rounded-full transition-colors"
              style={{ color: '#9b8070' }}
              title="管理後台"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </Link>
          </div>
        </header>

        <div className="max-w-5xl mx-auto px-6 py-8">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#8b5e3c', borderTopColor: 'transparent' }} />
            </div>
          ) : restaurants.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🍽️</div>
              <h2 className="font-serif text-2xl font-semibold mb-2" style={{ color: '#2a1a0e' }}>尚無店家資料</h2>
              <p className="mb-6 text-sm" style={{ color: '#9b8070' }}>請前往管理頁面新增店家，即可開始探索！</p>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-white font-semibold text-sm transition-colors"
                style={{ background: '#8b5e3c' }}
              >
                前往新增店家
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-start gap-6">

                {/* 左：轉盤 */}
                <div className="flex flex-col items-center justify-center gap-4 md:w-[420px] md:shrink-0" style={{ minHeight: '540px' }}>
                  {result ? (
                    <ResultCard
                      key={result.id}
                      restaurant={result}
                      onReroll={handleReroll}
                      resetMessage={resetMessage}
                    />
                  ) : tooFew ? (
                    <div className="w-full rounded-3xl p-8 text-center border" style={{ background: '#faf8f4', borderColor: '#ddd4c5' }}>
                      <p className="font-medium" style={{ color: '#8b5e3c' }}>篩選條件太嚴格，請放寬條件</p>
                      <p className="text-sm mt-1" style={{ color: '#a89080' }}>目前符合條件的店家不足 2 間</p>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm" style={{ color: '#9b8070' }}>符合條件 {filtered.length} 間店家</p>
                      <SpinWheel names={wheelSample.map((r) => r.name)} onResult={handleWheelResult} />
                    </>
                  )}
                </div>

                {/* 右：篩選條件 */}
                <div className="flex-1">
                  <div className="rounded-3xl p-6 border" style={{ background: '#faf8f4', borderColor: '#ddd4c5', boxShadow: '0 2px 8px rgba(42,26,14,0.08)' }}>
                    <h2 className="font-serif font-semibold mb-4 text-lg" style={{ color: '#2a1a0e' }}>篩選條件</h2>
                    {tags.length > 0 ? (
                      <TagFilter tags={tags} selected={selected} onChange={setSelected} />
                    ) : (
                      <p className="text-sm" style={{ color: '#a89080' }}>尚未設定任何標籤</p>
                    )}
                    {selected.length > 0 && (
                      <button
                        onClick={() => setSelected([])}
                        className="mt-4 text-xs underline underline-offset-2 transition-colors"
                        style={{ color: '#a89080' }}
                      >
                        清除所有篩選
                      </button>
                    )}

                    {/* 避免重複開關 */}
                    <div className="mt-5 pt-4 border-t flex items-center justify-between" style={{ borderColor: '#e8e0d5' }}>
                      <div>
                        <p className="text-sm font-medium" style={{ color: '#6b5244' }}>避免重複抽到同一家</p>
                        <p className="text-xs mt-0.5" style={{ color: '#a89080' }}>今日已抽過的店家將不再出現</p>
                      </div>
                      <button
                        onClick={() => {
                          setAvoidRepeat((v) => !v);
                          if (avoidRepeat) clearDrawnToday();
                        }}
                        className="relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 transition-colors duration-200"
                        style={{
                          background: avoidRepeat ? '#8b5e3c' : '#ddd4c5',
                          borderColor: avoidRepeat ? '#8b5e3c' : '#ddd4c5',
                        }}
                        role="switch"
                        aria-checked={avoidRepeat}
                      >
                        <span
                          className="pointer-events-none inline-block h-5 w-5 rounded-full shadow-sm transition-transform duration-200"
                          style={{
                            background: '#faf8f4',
                            transform: avoidRepeat ? 'translateX(20px)' : 'translateX(0px)',
                            boxShadow: '0 1px 4px rgba(42,26,14,0.18)',
                          }}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 符合條件的店家清單 */}
              {filtered.length > 0 && (
                <div className="rounded-3xl border overflow-hidden" style={{ background: '#faf8f4', borderColor: '#ddd4c5', boxShadow: '0 2px 8px rgba(42,26,14,0.08)' }}>
                  <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: '#e8e0d5' }}>
                    <h2 className="font-serif font-semibold text-lg" style={{ color: '#2a1a0e' }}>符合條件的店家</h2>
                    <span className="text-sm" style={{ color: '#a89080' }}>{filtered.length} 間</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm" style={{ minWidth: '600px' }}>
                      <thead>
                        <tr className="border-b" style={{ borderColor: '#e8e0d5' }}>
                          <th className="text-left py-3 px-6 text-xs font-semibold uppercase tracking-wider" style={{ color: '#b09080', width: '22%' }}>店家名稱</th>
                          <th className="text-left py-3 px-6 text-xs font-semibold uppercase tracking-wider hidden sm:table-cell" style={{ color: '#b09080', width: '20%' }}>標籤</th>
                          <th className="text-left py-3 px-6 text-xs font-semibold uppercase tracking-wider hidden md:table-cell" style={{ color: '#b09080', width: '20%' }}>備註</th>
                          <th className="text-left py-3 px-6 text-xs font-semibold uppercase tracking-wider hidden lg:table-cell" style={{ color: '#b09080' }}>地址</th>
                          <th className="py-3 px-6 hidden md:table-cell whitespace-nowrap" style={{ width: '1%' }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((r) => (
                          <tr key={r.id} className="border-b transition-colors hover:bg-[#8b5e3c]/5" style={{ borderColor: '#ece6dd' }}>
                            <td className="py-3.5 px-6 font-medium" style={{ color: '#2a1a0e' }}>{r.name}</td>
                            <td className="py-3.5 px-6 hidden sm:table-cell">
                              <div className="flex flex-wrap gap-1">
                                {r.tags.map((tag) => (
                                  <span key={tag} className="px-2 py-0.5 rounded-full text-xs border whitespace-nowrap" style={{ background: 'rgba(139,94,60,0.10)', color: '#8b5e3c', borderColor: 'rgba(139,94,60,0.20)' }}>{tag}</span>
                                ))}
                              </div>
                            </td>
                            <td className="py-3.5 px-6 hidden md:table-cell" style={{ color: '#9b8070' }}>{r.note || '—'}</td>
                            <td className="py-3.5 px-6 hidden lg:table-cell" style={{ color: '#9b8070' }}>{r.address || '—'}</td>
                            <td className="py-3.5 px-6 hidden md:table-cell whitespace-nowrap">
                              {r.google_maps_url && (
                                <a
                                  href={r.google_maps_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs hover:underline whitespace-nowrap transition-colors"
                                  style={{ color: '#8b5e3c' }}
                                >
                                  Maps ↗
                                </a>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
