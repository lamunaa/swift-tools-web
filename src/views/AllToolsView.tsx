import React, { useMemo, useState } from 'react';
import { RotateCcw, Search, Star } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, TOOLS } from '../data/registry';
import { ToolCategoryId } from '../types/platform';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ToolCard } from '../components/ToolCard';

interface AllToolsViewProps {
  favorites: string[];
  recentIds: string[];
  onToggleFavorite: (toolId: string) => void;
  onClearRecent: () => void;
  onOpenTool: (toolId: string) => void;
  onNavigateHome: () => void;
}

export const AllToolsView: React.FC<AllToolsViewProps> = ({
  favorites,
  recentIds,
  onToggleFavorite,
  onClearRecent,
  onOpenTool,
  onNavigateHome,
}) => {
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState<ToolCategoryId | 'all' | 'favorites'>('all');

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      if (activeCat === 'favorites' && !favorites.includes(tool.id)) return false;
      if (activeCat !== 'all' && activeCat !== 'favorites' && tool.category !== activeCat) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q)) ||
        CATEGORY_MAP[tool.category].label.toLowerCase().includes(q)
      );
    });
  }, [query, activeCat, favorites]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: TOOLS.length, favorites: favorites.length };
    for (const c of CATEGORIES) map[c.id] = 0;
    for (const t of TOOLS) map[t.category] += 1;
    return map;
  }, [favorites.length]);

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/', onClick: onNavigateHome },
            { label: 'All Tools' },
          ]}
        />
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              All Tools Directory
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
              Browse all {TOOLS.length} free browser-based utilities. Filter by category, star your favorites for quick access, or search by task.
            </p>
          </div>
          {recentIds.length > 0 && (
            <button
              type="button"
              onClick={onClearRecent}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Recent History ({recentIds.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tools by name, task, or keyword (e.g., exif, jwt, slug, bmi, invoice)..."
            aria-label="Filter all tools"
            className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveCat('all')}
            className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap ${
              activeCat === 'all'
                ? 'bg-[#2563EB] border-[#2563EB] text-white'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            All ({counts.all})
          </button>

          <button
            type="button"
            onClick={() => setActiveCat('favorites')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap ${
              activeCat === 'favorites'
                ? 'bg-amber-500 border-amber-500 text-white'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${activeCat === 'favorites' ? 'fill-white' : 'text-amber-500'}`} aria-hidden="true" />
            <span>Favorites ({counts.favorites})</span>
          </button>

          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCat(cat.id)}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap ${
                activeCat === cat.id
                  ? 'bg-[#2563EB] border-[#2563EB] text-white'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {cat.shortLabel} ({counts[cat.id]})
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
        Showing <span className="font-semibold font-mono-tabular text-slate-900 dark:text-slate-100">{filteredTools.length}</span>{' '}
        {filteredTools.length === 1 ? 'tool' : 'tools'}
      </div>

      {/* Tool Grid or Helpful Empty State */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              isFavorite={favorites.includes(tool.id)}
              onToggleFavorite={onToggleFavorite}
              onOpen={onOpenTool}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {activeCat === 'favorites' && favorites.length === 0
              ? 'No favorite tools saved yet'
              : 'No tools match your search'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {activeCat === 'favorites' && favorites.length === 0
              ? 'Click the star icon on any tool card to pin your go-to utilities here (stored locally in your browser).'
              : 'Try clearing your search term or switching back to All categories.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveCat('all');
            }}
            className="inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
