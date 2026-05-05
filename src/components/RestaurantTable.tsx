'use client';

import { useState, useTransition } from 'react';
import type { Restaurant, Tag } from '@/lib/types';
import { deleteRestaurantAction, toggleHiddenAction } from '@/actions/restaurants';
import RestaurantForm from './RestaurantForm';

interface Props {
  restaurants: Restaurant[];
  tags: Tag[];
  onRefresh: () => void;
}

export default function RestaurantTable({ restaurants, tags, onRefresh }: Props) {
  const [editTarget, setEditTarget] = useState<Restaurant | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Restaurant | null>(null);
  const [pending, startTransition] = useTransition();

  function handleToggleHidden(r: Restaurant) {
    startTransition(async () => {
      await toggleHiddenAction(r);
      onRefresh();
    });
  }

  function handleDelete(r: Restaurant) {
    startTransition(async () => {
      await deleteRestaurantAction(r.id);
      setConfirmDelete(null);
      onRefresh();
    });
  }

  if (restaurants.length === 0) {
    return (
      <div className="text-center py-16" style={{ color: '#b09080' }}>
        <svg className="w-12 h-12 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
        <p className="text-sm">尚無店家，點擊「新增店家」開始建立</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm" style={{ minWidth: '640px' }}>
          <thead>
            <tr className="border-b" style={{ borderColor: '#e8e0d5' }}>
              <th className="text-left py-3 px-4 font-semibold text-xs uppercase tracking-wider" style={{ color: '#b09080', width: '22%' }}>店家名稱</th>
              <th className="text-left py-3 px-4 font-semibold text-xs uppercase tracking-wider hidden md:table-cell" style={{ color: '#b09080', width: '20%' }}>標籤</th>
              <th className="text-left py-3 px-4 font-semibold text-xs uppercase tracking-wider hidden lg:table-cell" style={{ color: '#b09080', width: '25%' }}>地址</th>
              <th className="text-left py-3 px-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: '#b09080', width: '10%' }}>狀態</th>
              <th className="text-right py-3 px-4 font-semibold text-xs uppercase tracking-wider whitespace-nowrap" style={{ color: '#b09080' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {restaurants.map((r) => (
              <tr
                key={r.id}
                className="border-b transition-colors"
                style={{ borderColor: '#ece6dd', opacity: r.hidden ? 0.45 : 1 }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(139,94,60,0.04)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <td className="py-3.5 px-4">
                  <div>
                    <p className="font-medium" style={{ color: '#2a1a0e' }}>{r.name}</p>
                    {r.note && <p className="text-xs mt-0.5" style={{ color: '#a89080' }}>{r.note}</p>}
                  </div>
                </td>
                <td className="py-3.5 px-4 hidden md:table-cell">
                  <div className="flex flex-wrap gap-1">
                    {r.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded-full text-xs border whitespace-nowrap" style={{ background: 'rgba(139,94,60,0.10)', color: '#8b5e3c', borderColor: 'rgba(139,94,60,0.20)' }}>{tag}</span>
                    ))}
                    {r.tags.length > 3 && <span className="text-xs" style={{ color: '#a89080' }}>+{r.tags.length - 3}</span>}
                  </div>
                </td>
                <td className="py-3.5 px-4 hidden lg:table-cell" style={{ color: '#9b8070' }}>{r.address || '—'}</td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span
                    className="px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap"
                    style={r.hidden
                      ? { background: 'rgba(139,94,60,0.06)', color: '#a89080', borderColor: '#ddd4c5' }
                      : { background: 'rgba(80,130,80,0.10)', color: '#4a7a4a', borderColor: 'rgba(80,130,80,0.25)' }
                    }
                  >
                    {r.hidden ? '隱藏' : '顯示中'}
                  </span>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => setEditTarget(r)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                      style={{ background: 'rgba(139,94,60,0.06)', borderColor: '#ddd4c5', color: '#6b5244' }}
                    >
                      編輯
                    </button>
                    <button
                      onClick={() => handleToggleHidden(r)}
                      disabled={pending}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border"
                      style={r.hidden
                        ? { background: 'rgba(139,94,60,0.12)', color: '#8b5e3c', borderColor: 'rgba(139,94,60,0.25)' }
                        : { background: 'rgba(139,94,60,0.06)', borderColor: '#ddd4c5', color: '#6b5244' }
                      }
                    >
                      {r.hidden ? '取消隱藏' : '隱藏'}
                    </button>
                    <button
                      onClick={() => setConfirmDelete(r)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                      style={{ background: 'rgba(176,80,80,0.08)', color: '#b05050', borderColor: 'rgba(176,80,80,0.20)' }}
                    >
                      刪除
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editTarget && (
        <RestaurantForm
          restaurant={editTarget}
          tags={tags}
          onClose={() => setEditTarget(null)}
          onSaved={onRefresh}
        />
      )}

      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(42,26,14,0.40)', backdropFilter: 'blur(6px)' }}
          onClick={(e) => e.target === e.currentTarget && setConfirmDelete(null)}
        >
          <div className="rounded-2xl border p-6 max-w-sm w-full" style={{ background: '#faf8f4', borderColor: '#ddd4c5', boxShadow: '0 8px 24px rgba(42,26,14,0.12)' }}>
            <h3 className="font-serif font-bold text-lg mb-2" style={{ color: '#2a1a0e' }}>確定刪除？</h3>
            <p className="text-sm mb-6" style={{ color: '#9b8070' }}>「{confirmDelete.name}」將被永久刪除，此操作無法復原。</p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors"
                style={{ background: 'rgba(139,94,60,0.06)', borderColor: '#ddd4c5', color: '#6b5244' }}
              >
                取消
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                disabled={pending}
                className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-colors disabled:opacity-50"
                style={{ background: '#b05050' }}
              >
                {pending ? '刪除中…' : '確定刪除'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
