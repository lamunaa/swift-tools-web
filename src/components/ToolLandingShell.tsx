import React, { Suspense } from 'react';
import {
  ArrowRight,
  BookOpen,
  Star,
} from 'lucide-react';
import { CATEGORY_MAP, GUIDE_MAP, TOOL_MAP } from '../data/registry';
import { ToolCategoryId, ToolMeta } from '../types/platform';
import { Breadcrumbs } from './Breadcrumbs';
import { CategoryIcon } from './CategoryIcon';

const ToolLandingDetails = React.lazy(() => import('./ToolLandingDetails'));

interface ToolLandingShellProps {
  tool: ToolMeta;
  isFavorite: boolean;
  onToggleFavorite: (toolId: string) => void;
  onNavigateHome: () => void;
  onNavigateCategory: (catId: ToolCategoryId) => void;
  onOpenTool: (toolId: string) => void;
  onOpenGuide: (slug: string) => void;
  children: React.ReactNode;
}

export const ToolLandingShell: React.FC<ToolLandingShellProps> = ({
  tool,
  isFavorite,
  onToggleFavorite,
  onNavigateHome,
  onNavigateCategory,
  onOpenTool,
  onOpenGuide,
  children,
}) => {
  const category = CATEGORY_MAP[tool.category];

  const relatedTools = tool.relatedIds
    .map((id) => TOOL_MAP[id])
    .filter((t): t is ToolMeta => Boolean(t));

  const relatedGuides = tool.guideSlugs
    .map((slug) => GUIDE_MAP[slug])
    .filter((g) => Boolean(g));

  return (
    <div className="space-y-8">
      <div>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/', onClick: onNavigateHome },
            {
              label: category.shortLabel,
              href: `/${category.slug}`,
              onClick: () => onNavigateCategory(category.id),
            },
            { label: tool.name },
          ]}
        />

        {/* Clear H1 title + concise description render immediately without waiting on lazy prose */}
        <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 no-print">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{category.label}</span>
              <span aria-hidden="true">·</span>
              <span>{tool.processingLabel}</span>
            </div>
            <h1 className="mt-1.5 text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              {tool.name}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {tool.description}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(tool.id)}
            aria-pressed={isFavorite}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors shrink-0 self-start whitespace-nowrap ${
              isFavorite
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-500 text-amber-500' : ''}`} aria-hidden="true" />
            <span>{isFavorite ? 'Saved' : 'Save to Favorites'}</span>
          </button>
        </header>
      </div>

      {/* Actual working tool near the top */}
      <div>{children}</div>

      {/* Below-the-fold educational content, disabled-by-default ad placement, and FAQs */}
      <Suspense fallback={null}>
        <ToolLandingDetails tool={tool} />
      </Suspense>

      {/* Related Tools & Relevant Guides */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 no-print">
        {relatedTools.length > 0 && (
          <section className={relatedGuides.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'}>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-3">
              Related Tools
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relatedTools.map((rel) => (
                <a
                  key={rel.id}
                  href={`/${rel.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenTool(rel.id);
                  }}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#2563EB]/60 rounded-xl p-4 flex items-start gap-3 transition-colors"
                >
                  <div className="w-8 h-8 rounded-md bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
                    <CategoryIcon category={rel.category} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400 truncate">
                      {rel.name}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                      {rel.description}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        {relatedGuides.length > 0 && (
          <section className="lg:col-span-5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-3">
              Helpful Guides
            </h2>
            <div className="space-y-3">
              {relatedGuides.map((guide) => (
                <a
                  key={guide.slug}
                  href={`/guides/${guide.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenGuide(guide.slug);
                  }}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#2563EB]/60 rounded-xl p-4 flex items-start justify-between gap-3 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{guide.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{guide.readingTime}</span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400">
                      {guide.title}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ToolLandingShell;
