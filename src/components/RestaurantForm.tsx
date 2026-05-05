'use client';

import { useState, useTransition } from 'react';
import type { Restaurant, Tag, TagCategory } from '@/lib/types';
import { TAG_CATEGORY_LABELS } from '@/lib/types';
import { addRestaurantAction, updateRestaurantAction } from '@/actions/restaurants';

interface Props {
  restaurant?: Restaurant;
  tags: Tag[];
  onClose: () => void;
  onSaved: () => void;
}

const EMPTY: Omit<Restaurant, 'id' | 'created_at'> = {
  name: '',
  note: '',
  tags: [],
  address: '',
  google_maps_url: '',
  hidden: false,
};

export default function RestaurantForm({ restaurant, tags, onClose, onSaved }: Props) {
  const [form, setForm] = useState<Omit<Restaurant, 'id' | 'created_at'>>(
    restaurant
      ? { name: restaurant.name, note: restaurant.note, tags: restaurant.tags, address: restaurant.address, google_maps_url: restaurant.google_maps_url, hidden: restaurant.hidden }
      : EMPTY
  );
  const [urlError, setUrlError] = useState('');
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();

  const categories = Object.keys(TAG_CATEGORY_LABELS) as TagCategory[];

  function toggleTag(label: string) {
    setForm((f) => ({
      ...f,
      tags: f.tags.includes(label) ? f.tags.filter((t) => t !== label) : [...f.tags, label],
    }));
  }

  function validateUrl(url: string) {
    if (!url) return '';
    try {
      const u = new URL(url);
      if (!['http:', 'https:'].includes(u.protocol)) return '請輸入有效的網址（http/https）';
      return '';
    } catch {
      return '請輸入有效的網址格式';
    }
  }

  function handleUrlChange(value: string) {
    setForm((f) => ({ ...f, google_maps_url: value }));
    setUrlError(validateUrl(value));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { setError('店家名稱為必填'); return; }
    const ue = validateUrl(form.google_maps_url);
    if (ue) { setUrlError(ue); return; }
    setError('');

    startTransition(async () => {
      try {
        if (restaurant) {
          await updateRestaurantAction({ ...restaurant, ...form });
        } else {
          await addRestaurantAction(form);
        }
        onSaved();
        onClose();
      } catch {
        setError('儲存失敗，請稍後再試');
      }
    });
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 16px',
    borderRadius: '12px',
    border: '1px solid #ddd4c5',
    background: '#f0efeb',
    color: '#2a1a0e',
    fontSize: '0.875rem',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  };

  const inputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = '#8b5e3c';
    e.target.style.boxShadow = '0 0 0 3px rgba(42,26,14,0.10)';
  };
  const inputBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = '#ddd4c5';
    e.target.style.boxShadow = 'none';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(42,26,14,0.40)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="rounded-3xl border w-full max-w-lg max-h-[90vh] overflow-y-auto" style={{ background: '#faf8f4', borderColor: '#ddd4c5', boxShadow: '0 8px 32px rgba(42,26,14,0.14)' }}>
        {/* Header */}
        <div className="p-6 border-b flex items-center justify-between sticky top-0 z-10 rounded-t-3xl" style={{ background: '#faf8f4', borderColor: '#e8e0d5' }}>
          <h2 className="font-serif text-xl font-bold" style={{ color: '#2a1a0e' }}>
            {restaurant ? '編輯店家' : '新增店家'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full transition-colors"
            style={{ color: '#a89080' }}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: '#6b5244' }}>
              店家名稱 <span style={{ color: '#8b5e3c' }}>*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="例：老王鹹水雞"
              style={inputStyle}
              onFocus={inputFocus}
              onBlur={inputBlur}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: '#6b5244' }}>備註</label>
            <textarea
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              placeholder="例：週一公休、需要預約"
              rows={2}
              style={{ ...inputStyle, resize: 'none' } as React.CSSProperties}
              onFocus={inputFocus}
              onBlur={inputBlur}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: '#6b5244' }}>標籤</label>
            <div className="space-y-3">
              {categories.map((cat) => {
                const catTags = tags.filter((t) => t.category === cat);
                if (catTags.length === 0) return null;
                return (
                  <div key={cat}>
                    <p className="text-xs mb-1.5" style={{ color: '#a89080' }}>{TAG_CATEGORY_LABELS[cat]}</p>
                    <div className="flex flex-wrap gap-2">
                      {catTags.map((tag) => {
                        const active = form.tags.includes(tag.label);
                        return (
                          <label
                            key={tag.tag_id}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all border"
                            style={active
                              ? { background: '#8b5e3c', color: '#faf8f4', borderColor: '#8b5e3c', boxShadow: '0 2px 8px rgba(42,26,14,0.14)' }
                              : { background: 'rgba(139,94,60,0.06)', color: '#6b5244', borderColor: '#ddd4c5' }
                            }
                          >
                            <input type="checkbox" checked={active} onChange={() => toggleTag(tag.label)} className="sr-only" />
                            {tag.label}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: '#6b5244' }}>地址</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              placeholder="例：雲林縣斗六市大學路..."
              style={inputStyle}
              onFocus={inputFocus}
              onBlur={inputBlur}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: '#6b5244' }}>Google Maps 網址</label>
            <input
              type="text"
              value={form.google_maps_url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://maps.google.com/..."
              style={{ ...inputStyle, borderColor: urlError ? 'rgba(176,80,80,0.60)' : '#ddd4c5' }}
              onFocus={inputFocus}
              onBlur={inputBlur}
            />
            {urlError && <p className="mt-1 text-xs" style={{ color: '#b05050' }}>{urlError}</p>}
          </div>

          {error && <p className="text-sm" style={{ color: '#b05050' }}>{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors"
              style={{ background: 'rgba(139,94,60,0.06)', borderColor: '#ddd4c5', color: '#6b5244' }}
            >
              取消
            </button>
            <button
              type="submit"
              disabled={pending}
              className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-colors disabled:opacity-50"
              style={{ background: '#8b5e3c', boxShadow: '0 4px 12px rgba(42,26,14,0.16)' }}
            >
              {pending ? '儲存中…' : '儲存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
