import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Calendar, CheckCircle2, ChevronDown, Clock, Search } from 'lucide-react';
import { GUIDE_CATEGORIES, GUIDE_MAP, PUBLISHED_GUIDES, TOOL_MAP } from '../data/registry';
import { GuideCategoryId, ToolMeta } from '../types/platform';
import { AdSlot } from '../components/AdSlot';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CategoryIcon } from '../components/CategoryIcon';

interface GuidesViewProps {
  onNavigateHome: () => void;
  onOpenGuide: (slug: string) => void;
}

export const GuidesView: React.FC<GuidesViewProps> = ({ onNavigateHome, onOpenGuide }) => {
  const [category, setCategory] = useState<GuideCategoryId | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PUBLISHED_GUIDES.filter((g) => {
      if (category !== 'all' && g.category !== category) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/', onClick: onNavigateHome },
            { label: 'Guides & Tutorials' },
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
          Guides &amp; Tutorials
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          Practical, original tutorials covering PDF optimization, web image formats, readability scoring, developer encoding and security basics, and everyday productivity systems.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides by topic (e.g., WebP, EXIF, JWT, Pomodoro, PDF)..."
            aria-label="Search guides"
            className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {GUIDE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap ${
                category === cat.id
                  ? 'bg-[#2563EB] border-[#2563EB] text-white'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Article Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((guide) => (
            <a
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onOpenGuide(guide.slug);
              }}
              className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#2563EB]/60 rounded-xl p-6 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <BookOpen className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
                  <span>{guide.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{guide.readingTime}</span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400 leading-snug">
                  {guide.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                  {guide.summary}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Reviewed {guide.lastReviewed}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB] dark:text-blue-400">
                  Read
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </span>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No published guides matched your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setQuery('');
            }}
            className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
          >
            Show all guides
          </button>
        </div>
      )}
    </div>
  );
};

interface GuideArticleViewProps {
  slug: string;
  onNavigateHome: () => void;
  onNavigateGuides: () => void;
  onOpenTool: (toolId: string) => void;
  onOpenGuide: (slug: string) => void;
}

export const GuideArticleView: React.FC<GuideArticleViewProps> = ({
  slug,
  onNavigateHome,
  onNavigateGuides,
  onOpenTool,
  onOpenGuide,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const guide = GUIDE_MAP[slug];

  if (!guide || guide.status !== 'published') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-3">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Guide Not Found</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          This guide may have been moved or is not currently published.
        </p>
        <button
          type="button"
          onClick={onNavigateGuides}
          className="px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
        >
          Browse All Guides
        </button>
      </div>
    );
  }

  const relatedTools = guide.relatedToolIds
    .map((id) => TOOL_MAP[id])
    .filter((t): t is ToolMeta => Boolean(t));

  const otherGuides = PUBLISHED_GUIDES.filter(
    (g) => g.category === guide.category && g.slug !== guide.slug
  ).slice(0, 3);

  return (
    <article className="space-y-8">
      <div>
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/', onClick: onNavigateHome },
            { label: 'Guides', href: '/guides', onClick: onNavigateGuides },
            { label: guide.shortTitle },
          ]}
        />

        <header className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-[#2563EB] dark:text-blue-400">{guide.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {guide.readingTime}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              Reviewed {guide.lastReviewed}
            </span>
          </div>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
            {guide.title}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            {guide.summary}
          </p>
        </header>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Editorial Content */}
        <div className="lg:col-span-8 space-y-6">
          {guide.keyTakeaways.length > 0 && (
            <div className="bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-xl p-5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">
                Key Takeaways
              </h2>
              <ul className="space-y-2">
                {guide.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-8">
            {guide.sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
                    {p}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="list-disc pl-5 space-y-1.5 text-[15px] text-slate-700 dark:text-slate-300">
                    {section.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
                {section.codeExample && (
                  <pre className="p-4 rounded-lg bg-slate-900 text-slate-100 text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed">
                    <code>{section.codeExample}</code>
                  </pre>
                )}
                {section.table && (
                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-lg">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-800">
                        <tr>
                          {section.table.headers.map((h) => (
                            <th
                              key={h}
                              className="px-4 py-2.5 font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700 whitespace-nowrap"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {section.table.rows.map((row, ri) => (
                          <tr key={ri}>
                            {row.map((cell, ci) => (
                              <td
                                key={ci}
                                className="px-4 py-2.5 text-slate-700 dark:text-slate-300 align-top"
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </div>

          <AdSlot placement="guide-after-article" />

          {guide.faqs.length > 0 && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Frequently Asked Questions
              </h2>
              <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                {guide.faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.question}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-4 px-5 py-3.5 text-left text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar: Related Tools & Guides */}
        <aside className="lg:col-span-4 space-y-6">
          {relatedTools.length > 0 && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
                Try Related Tools
              </h2>
              <div className="space-y-2.5">
                {relatedTools.map((tool) => (
                  <a
                    key={tool.id}
                    href={`/${tool.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenTool(tool.id);
                    }}
                    className="group flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
                      <CategoryIcon category={tool.category} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400 truncate">
                        {tool.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                        {tool.description}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}

          {otherGuides.length > 0 && (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
                More {guide.categoryLabel}
              </h2>
              <div className="space-y-3">
                {otherGuides.map((g) => (
                  <a
                    key={g.slug}
                    href={`/guides/${g.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenGuide(g.slug);
                    }}
                    className="block group"
                  >
                    <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-[#2563EB] dark:group-hover:text-blue-400 leading-snug">
                      {g.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {g.readingTime}
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </article>
  );
};
