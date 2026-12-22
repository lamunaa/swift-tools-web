import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Search, X } from 'lucide-react';
import { CATEGORY_MAP, PUBLISHED_GUIDES, TOOLS } from '../data/registry';
import { CategoryIcon } from './CategoryIcon';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectTool: (toolId: string) => void;
  onSelectGuide: (slug: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  onSelectTool,
  onSelectGuide,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const { matchedTools, matchedGuides } = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        matchedTools: TOOLS.filter((t) => t.popular).slice(0, 8),
        matchedGuides: PUBLISHED_GUIDES.filter((g) => g.featured).slice(0, 3),
      };
    }
    const tools = TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        CATEGORY_MAP[t.category].label.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
    ).slice(0, 12);

    const guides = PUBLISHED_GUIDES.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.categoryLabel.toLowerCase().includes(q)
    ).slice(0, 4);

    return { matchedTools: tools, matchedGuides: guides };
  }, [query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search SwiftTools"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 h-14 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search tools and guides"
            placeholder="Search 96 tools and 27 guides (e.g., PDF merge, JSON, BMI, QR)..."
            className="flex-1 bg-transparent text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
          {matchedTools.length > 0 && (
            <div>
              <div className="px-2.5 pb-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {query ? `Tools (${matchedTools.length})` : 'Popular Tools'}
              </div>
              <ul className="space-y-0.5">
                {matchedTools.map((tool) => (
                  <li key={tool.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTool(tool.id);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-md bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
                          <CategoryIcon category={tool.category} className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {tool.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {CATEGORY_MAP[tool.category].shortLabel} · {tool.description}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {matchedGuides.length > 0 && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="px-2.5 pb-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {query ? `Guides (${matchedGuides.length})` : 'Featured Guides'}
              </div>
              <ul className="space-y-0.5">
                {matchedGuides.map((guide) => (
                  <li key={guide.slug}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectGuide(guide.slug);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                          <BookOpen className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {guide.title}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {guide.categoryLabel} · {guide.readingTime}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {matchedTools.length === 0 && matchedGuides.length === 0 && (
            <div className="py-10 text-center px-4">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                No matches for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Try broader terms like &ldquo;PDF&rdquo;, &ldquo;image&rdquo;, &ldquo;JSON&rdquo;, &ldquo;text&rdquo;, &ldquo;calculator&rdquo;, or &ldquo;QR&rdquo;.
              </p>
            </div>
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Search covers all tools and published tutorials locally</span>
          <span>Press Esc to close</span>
        </div>
      </div>
    </div>
  );
};
