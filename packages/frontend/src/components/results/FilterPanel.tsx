import type { FilterState } from '@vdx/shared';

const CATEGORIES = [
  { value: 'KZFzniwnSyZfZ7v7nJ', label: 'Music' },
  { value: 'KZFzniwnSyZfZ7v7nE', label: 'Sports' },
  { value: 'KZFzniwnSyZfZ7v7na', label: 'Arts & Theater' },
  { value: 'KZFzniwnSyZfZ7v7nn', label: 'Film' },
];

const SORT_OPTIONS: { value: FilterState['sortBy']; label: string }[] = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'date', label: 'Date' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

interface FilterPanelProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

export function FilterPanel({ filters, onChange }: FilterPanelProps) {
  function toggleCategory(value: string) {
    const current = filters.categories ?? [];
    const updated = current.includes(value)
      ? current.filter((c) => c !== value)
      : [...current, value];
    onChange({ ...filters, categories: updated.length > 0 ? updated : undefined });
  }

  return (
    <div className="card space-y-4">
      <div className="flex flex-wrap gap-6">
        {/* Category */}
        <div className="space-y-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = filters.categories?.includes(cat.value);
              return (
                <button
                  key={cat.value}
                  onClick={() => toggleCategory(cat.value)}
                  className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'border-gray-300 text-gray-600 hover:border-indigo-400'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Date range */}
        <div className="space-y-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Date Range</p>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={filters.startDate ?? ''}
              onChange={(e) => onChange({ ...filters, startDate: e.target.value || undefined })}
              className="input text-xs w-36"
            />
            <span className="text-gray-400 text-xs">–</span>
            <input
              type="date"
              value={filters.endDate ?? ''}
              onChange={(e) => onChange({ ...filters, endDate: e.target.value || undefined })}
              className="input text-xs w-36"
            />
          </div>
        </div>

        {/* Price range */}
        <div className="space-y-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Price Range: ${filters.minPrice ?? 0} – ${filters.maxPrice ?? 500}+
          </p>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={500}
              step={10}
              value={filters.minPrice ?? 0}
              onChange={(e) =>
                onChange({ ...filters, minPrice: Number(e.target.value) || undefined })
              }
              className="w-28 accent-indigo-600"
            />
            <input
              type="range"
              min={0}
              max={500}
              step={10}
              value={filters.maxPrice ?? 500}
              onChange={(e) =>
                onChange({ ...filters, maxPrice: Number(e.target.value) || undefined })
              }
              className="w-28 accent-indigo-600"
            />
          </div>
        </div>

        {/* Sort */}
        <div className="space-y-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Sort By</p>
          <select
            value={filters.sortBy ?? 'relevance'}
            onChange={(e) =>
              onChange({ ...filters, sortBy: e.target.value as FilterState['sortBy'] })
            }
            className="input text-sm w-48"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
