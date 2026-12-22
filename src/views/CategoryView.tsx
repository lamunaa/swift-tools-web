import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { CATEGORY_MAP, PUBLISHED_GUIDES, TOOLS } from '../data/registry';
import { GuideCategoryId, ToolCategoryId } from '../types/platform';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CategoryIcon } from '../components/CategoryIcon';
import { ToolCard } from '../components/ToolCard';

interface CategoryViewProps {
  categoryId: ToolCategoryId;
  favorites: string[];
  onToggleFavorite: (toolId: string) => void;
  onOpenTool: (toolId: string) => void;
  onOpenGuide: (slug: string) => void;
  onNavigateHome: () => void;
  onNavigateAllTools: () => void;
}

const GUIDE_MAP_BY_TOOL_CAT: Record<ToolCategoryId, GuideCategoryId> = {
  pdf: 'pdf',
  image: 'image',
  text: 'writing',
  developer: 'developer',
  calculator: 'productivity',
  productivity: 'productivity',
};

export const CategoryView: React.FC<CategoryViewProps> = ({
  categoryId,
  favorites,
  onToggleFavorite,
  onOpenTool,
  onOpenGuide,
  onNavigateHome,
  onNavigateAllTools,
}) => {
  const [query, setQuery] = useState('');
  const category = CATEGORY_MAP[categoryId];

  const categoryTools = useMemo(
    () => TOOLS.filter((t) => t.category === categoryId),
    [categoryId]
  );

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categoryTools;
    return categoryTools.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [categoryTools, query]);

  const relatedGuides = useMemo(() => {
    const gCat = GUIDE_MAP_BY_TOOL_CAT[categoryId];
    return PUBLISHED_GUIDES.filter((g) => g.category === gCat).slice(0, 4);
  }, [categoryId]);

  return (
    <div className="space-y-8">
      <div>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/', onClick: onNavigateHome },
            { label: 'All Tools', href: '/all-tools', onClick: onNavigateAllTools },
            { label: category.label },
          ]}
        />

        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
                <CategoryIcon category={categoryId} className="w-5 h-5" />
              </div>
              <span className="text-xs font-mono-tabular font-semibold text-slate-500 dark:text-slate-400">
                {categoryTools.length} browser-based tools
              </span>
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
              {category.label}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {category.description}
            </p>
          </div>
        </header>
      </div>

      {/* Category Filter Input */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search inside ${category.shortLabel}...`}
          aria-label={`Search inside ${category.label}`}
          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
        />
      </div>

      {/* Tool Grid */}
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
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No {category.shortLabel.toLowerCase()} matched &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
          >
            Show all {categoryTools.length} tools
          </button>
        </div>
      )}

      <AdSlot placement="category-after-grid" />

      {/* Related Guides */}
      {relatedGuides.length > 0 && (
        <section className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
            Related Guides &amp; Tutorials
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {relatedGuides.map((guide) => (
              <a
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onOpenGuide(guide.slug);
                }}
                className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#2563EB]/60 rounded-xl p-5 flex items-start justify-between gap-4 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <BookOpen className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
                    <span>{guide.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.readingTime}</span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400">
                    {guide.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                    {guide.summary}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
