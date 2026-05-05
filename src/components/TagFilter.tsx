'use client';

import { TAG_CATEGORY_LABELS, type Tag, type TagCategory } from '@/lib/types';

interface Props {
  tags: Tag[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

export default function TagFilter({ tags, selected, onChange }: Props) {
  const categories = Object.keys(TAG_CATEGORY_LABELS) as TagCategory[];

  function toggle(label: string) {
    if (selected.includes(label)) {
      onChange(selected.filter((s) => s !== label));
    } else {
      onChange([...selected, label]);
    }
  }

  return (
    <div className="space-y-4">
      {categories.map((cat) => {
        const catTags = tags.filter((t) => t.category === cat);
        if (catTags.length === 0) return null;
        return (
          <div key={cat}>
            <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#b09080' }}>
              {TAG_CATEGORY_LABELS[cat]}
            </p>
            <div className="flex flex-wrap gap-2">
              {catTags.map((tag) => {
                const active = selected.includes(tag.label);
                return (
                  <button
                    key={tag.tag_id}
                    onClick={() => toggle(tag.label)}
                    className="px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-150 border"
                    style={
                      active
                        ? { background: '#8b5e3c', color: '#faf8f4', borderColor: '#8b5e3c', boxShadow: '0 2px 8px rgba(42,26,14,0.14)' }
                        : { background: 'rgba(139,94,60,0.06)', color: '#6b5244', borderColor: '#ddd4c5' }
                    }
                  >
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
