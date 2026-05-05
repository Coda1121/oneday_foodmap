'use client';

import { useState, useTransition } from 'react';
import type { Tag, TagCategory } from '@/lib/types';
import { TAG_CATEGORY_LABELS } from '@/lib/types';
import { addTagAction, updateTagAction, deleteTagAction } from '@/actions/tags';

interface Props {
  tags: Tag[];
  restaurants: { tags: string[] }[];
  onRefresh: () => void;
}

export default function TagManager({ tags, restaurants, onRefresh }: Props) {
  const [newLabel, setNewLabel] = useState('');
  const [newCategory, setNewCategory] = useState<TagCategory>('cuisine');
  const [editTarget, setEditTarget] = useState<Tag | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<Tag | null>(null);
  const [pending, startTransition] = useTransition();

  const categories = Object.keys(TAG_CATEGORY_LABELS) as TagCategory[];

  function usageCount(label: string) {
    return restaurants.filter((r) => r.tags.includes(label)).length;
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newLabel.trim()) return;
    startTransition(async () => {
      await addTagAction({ label: newLabel.trim(), category: newCategory });
      setNewLabel('');
      onRefresh();
    });
  }

  function handleUpdate(tag: Tag) {
    if (!editLabel.trim()) return;
    startTransition(async () => {
      await updateTagAction({ ...tag, label: editLabel.trim() });
      setEditTarget(null);
      onRefresh();
    });
  }

  function handleDelete(tag: Tag) {
    startTransition(async () => {
      await deleteTagAction(tag.tag_id);
      setConfirmDelete(null);
      onRefresh();
    });
  }

  const inputStyle: React.CSSProperties = {
    padding: '8px 16px',
    borderRadius: '12px',
    border: '1px solid #ddd4c5',
    background: '#f0efeb',
    color: '#2a1a0e',
    fontSize: '0.875rem',
    outline: 'none',
  };

  return (
    <div className="space-y-6">
      {/* Add form */}
      <form onSubmit={handleAdd} className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: '#a89080' }}>標籤名稱</label>
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="新增標籤"
            style={{ ...inputStyle, width: '176px' }}
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: '#a89080' }}>分類</label>
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as TagCategory)}
            style={{ ...inputStyle, background: '#f0efeb' }}
          >
            {categories.map((c) => (
              <option key={c} value={c} style={{ background: '#faf8f4', color: '#2a1a0e' }}>{TAG_CATEGORY_LABELS[c]}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={pending || !newLabel.trim()}
          className="px-5 py-2 rounded-xl text-white text-sm font-semibold transition-colors disabled:opacity-50"
          style={{ background: '#8b5e3c', boxShadow: '0 2px 10px rgba(42,26,14,0.14)' }}
        >
          新增
        </button>
      </form>

      {/* Tag list by category */}
      <div className="space-y-5">
        {categories.map((cat) => {
          const catTags = tags.filter((t) => t.category === cat);
          return (
            <div key={cat}>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#b09080' }}>
                {TAG_CATEGORY_LABELS[cat]}
              </p>
              {catTags.length === 0 ? (
                <p className="text-sm italic" style={{ color: '#c0b0a0' }}>（尚無標籤）</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {catTags.map((tag) => (
                    <div
                      key={tag.tag_id}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm group transition-colors"
                      style={{ background: 'rgba(139,94,60,0.07)', borderColor: '#ddd4c5', color: '#6b5244' }}
                    >
                      {editTarget?.tag_id === tag.tag_id ? (
                        <>
                          <input
                            autoFocus
                            value={editLabel}
                            onChange={(e) => setEditLabel(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleUpdate(tag)}
                            className="w-28 bg-transparent text-sm outline-none border-b"
                            style={{ color: '#2a1a0e', borderColor: '#8b5e3c' }}
                          />
                          <button onClick={() => handleUpdate(tag)} className="text-xs font-semibold" style={{ color: '#8b5e3c' }}>✓</button>
                          <button onClick={() => setEditTarget(null)} className="text-xs" style={{ color: '#a89080' }}>✕</button>
                        </>
                      ) : (
                        <>
                          <span>{tag.label}</span>
                          <span className="text-xs" style={{ color: '#b09080' }}>({usageCount(tag.label)})</span>
                          <button
                            onClick={() => { setEditTarget(tag); setEditLabel(tag.label); }}
                            className="hidden group-hover:inline ml-1 transition-colors"
                            style={{ color: '#a89080' }}
                            title="重新命名"
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => setConfirmDelete(tag)}
                            className="hidden group-hover:inline transition-colors"
                            style={{ color: '#c0a8a0' }}
                            title="刪除"
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(42,26,14,0.40)', backdropFilter: 'blur(6px)' }}
          onClick={(e) => e.target === e.currentTarget && setConfirmDelete(null)}
        >
          <div className="rounded-2xl border p-6 max-w-sm w-full" style={{ background: '#faf8f4', borderColor: '#ddd4c5', boxShadow: '0 8px 24px rgba(42,26,14,0.12)' }}>
            <h3 className="font-serif font-bold text-lg mb-2" style={{ color: '#2a1a0e' }}>確定刪除標籤？</h3>
            <p className="text-sm mb-2" style={{ color: '#9b8070' }}>
              標籤「{confirmDelete.label}」目前被{' '}
              <strong style={{ color: '#6b5244' }}>{usageCount(confirmDelete.label)} 間店家</strong>使用。
            </p>
            <p className="text-sm mb-6" style={{ color: '#a89080' }}>刪除後，這些店家的該標籤將會移除。</p>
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
                className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50 transition-colors"
                style={{ background: '#b05050' }}
              >
                {pending ? '刪除中…' : '確定刪除'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
