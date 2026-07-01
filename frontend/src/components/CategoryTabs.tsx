import type { Category } from '@/types/dish';
import clsx from 'clsx';

interface CategoryTabsProps {
  categories: Category[];
  activeId: number | null; // null = "全部"
  onChange: (id: number | null) => void;
}

export default function CategoryTabs({ categories, activeId, onChange }: CategoryTabsProps) {
  return (
    <div className="scrollbar-hide sticky top-12 z-30 flex gap-1 overflow-x-auto border-b border-gray-100 bg-white px-4 py-2">
      {/* "全部" tab */}
      <button
        onClick={() => onChange(null)}
        className={clsx(
          'flex-shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-all',
          activeId === null
            ? 'bg-primary-500 text-white shadow-sm'
            : 'bg-gray-100 text-gray-600 active:bg-gray-200'
        )}
      >
        全部
      </button>

      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onChange(cat.id)}
          className={clsx(
            'flex-shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-all',
            activeId === cat.id
              ? 'bg-primary-500 text-white shadow-sm'
              : 'bg-gray-100 text-gray-600 active:bg-gray-200'
          )}
        >
          {cat.icon ? `${cat.icon} ` : ''}{cat.name}
        </button>
      ))}
    </div>
  );
}
