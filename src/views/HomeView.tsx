import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Clock,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, NEW_TOOLS, POPULAR_TOOLS, PUBLISHED_GUIDES, TOOL_MAP, TOOLS } from '../data/registry';
import { AudienceId, ToolCategoryId, ToolMeta } from '../types/platform';
import { AdSlot } from '../components/AdSlot';
import { CategoryIcon } from '../components/CategoryIcon';
import { ToolCard } from '../components/ToolCard';

interface HomeViewProps {
  favorites: string[];
  recentIds: string[];
  onToggleFavorite: (toolId: string) => void;
  onOpenTool: (toolId: string) => void;
  onNavigateCategory: (catId: ToolCategoryId) => void;
  onNavigateAllTools: () => void;
  onNavigateGuides: () => void;
  onOpenGuide: (slug: string) => void;
  onOpenSearch: () => void;
}

const HOME_FAQS = [
  {
    q: 'Are all tools on SwiftTools completely free to use?',
    a: 'Yes. Every utility across PDF, image, text, developer, calculator, and productivity categories is free to use without creating an account or paying a subscription fee.',
  },
  {
    q: 'Are my files uploaded to a server when I use SwiftTools?',
    a: 'No. Files such as PDFs, images, and text documents are processed locally inside your web browser using JavaScript, Canvas, Web Crypto, pdf-lib, and pdf.js. Your files stay on your device.',
  },
  {
    q: 'How are favorites and recently used tools saved?',
    a: 'Favorites, recently visited tools, checklists, to-do lists, planners, and theme preferences are stored in your browser’s localStorage on this device only. You can clear them anytime from the Cookie Info or All Tools page.',
  },
  {
    q: 'Do you use fake AI labels for text or name tools?',
    a: 'No. All utilities run deterministic browser logic. Tools like the Business Name Generator explicitly state they use rule-based word combinations rather than artificial intelligence.',
  },
  {
    q: 'Can I use SwiftTools on mobile phones and tablets?',
    a: 'Yes. Every tool layout, navigation menu, and output panel adapts cleanly to phones, tablets, and desktop screens, with support for both light and dark modes.',
  },
  {
    q: 'What should I verify before relying on calculator or security outputs?',
    a: 'Check all calculator inputs and formulas before making financial or planning decisions. BMI results are general informational estimates, not medical advice. The JWT Decoder parses token contents only and never verifies cryptographic signatures.',
  },
];

const AUDIENCE_SECTIONS: {
  id: AudienceId;
  title: string;
  description: string;
}[] = [
  {
    id: 'students',
    title: 'Tools for Students',
    description: 'Write clearer essays, count citations, combine PDF handouts, plan study blocks, and solve everyday math quickly.',
  },
  {
    id: 'developers',
    title: 'Tools for Developers',
    description: 'Format and minify code, inspect JSON and JWTs, test regular expressions, generate hashes, and convert timestamps offline.',
  },
  {
    id: 'designers',
    title: 'Tools for Designers and Creators',
    description: 'Compress and resize graphics, export social presets, sample colors, build palettes, create favicons, and add watermarks.',
  },
  {
    id: 'productivity',
    title: 'Tools for Everyday Productivity',
    description: 'Generate QR codes, create printable PDF invoices and receipts, organize checklists, run study timers, and check password strength.',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  favorites,
  recentIds,
  onToggleFavorite,
  onOpenTool,
  onNavigateCategory,
  onNavigateAllTools,
  onNavigateGuides,
  onOpenGuide,
  onOpenSearch,
}) => {
  const [heroQuery, setHeroQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const favoriteTools = useMemo(
    () => favorites.map((id) => TOOL_MAP[id]).filter((t): t is ToolMeta => Boolean(t)).slice(0, 6),
    [favorites]
  );

  const recentTools = useMemo(
    () => recentIds.map((id) => TOOL_MAP[id]).filter((t): t is ToolMeta => Boolean(t)).slice(0, 6),
    [recentIds]
  );

  const heroMatches = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) return [];
    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q)) ||
        CATEGORY_MAP[t.category].label.toLowerCase().includes(q)
    ).slice(0, 7);
  }, [heroQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ToolCategoryId, number> = {
      pdf: 0,
      image: 0,
      text: 0,
      developer: 0,
      calculator: 0,
      productivity: 0,
    };
    for (const tool of TOOLS) {
      counts[tool.category] += 1;
    }
    return counts;
  }, []);

  const featuredGuides = useMemo(() => {
    const featured = PUBLISHED_GUIDES.filter((g) => g.featured);
    return (featured.length >= 6 ? featured : PUBLISHED_GUIDES).slice(0, 6);
  }, []);

  const popularList = useMemo(() => POPULAR_TOOLS.slice(0, 9), []);
  const newList = useMemo(() => NEW_TOOLS.slice(0, 6), []);

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="pt-4 sm:pt-8 pb-2">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
            Everything You Need to Work Smarter Online.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Free online tools for PDFs, images, text, calculations and everyday productivity. Fast, simple and privacy-conscious.
          </p>

          {/* Prominent Global Search Bar with Instant Suggestions */}
          <div className="mt-7 relative max-w-2xl mx-auto text-left">
            <label htmlFor="home-tool-search" className="sr-only">
              Search {TOOLS.length} free tools
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="home-tool-search"
                type="search"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && heroMatches.length > 0) {
                    e.preventDefault();
                    onOpenTool(heroMatches[0].id);
                    setHeroQuery('');
                  } else if (e.key === 'Escape') {
                    setHeroQuery('');
                  }
                }}
                placeholder={`Search ${TOOLS.length} free tools (e.g., PDF merger, JSON formatter, BMI, QR)...`}
                className="w-full h-13 pl-12 pr-28 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-sm focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
              />
              <button
                type="button"
                onClick={onOpenSearch}
                className="absolute right-2 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
              >
                All Search
              </button>
            </div>

            {heroQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden">
                {heroMatches.length > 0 ? (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {heroMatches.map((tool) => (
                      <li key={tool.id}>
                        <a
                          href={`/${tool.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onOpenTool(tool.id);
                            setHeroQuery('');
                          }}
                          className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors"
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
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-4 py-5 text-sm text-slate-500 dark:text-slate-400 text-center">
                    No tools matched &ldquo;{heroQuery}&rdquo;. Try searching &ldquo;PDF&rdquo;, &ldquo;image&rdquo;, &ldquo;JSON&rdquo;, or &ldquo;calculator&rdquo;.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Primary Actions & Concise Promise */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href="/all-tools"
              onClick={(e) => {
                e.preventDefault();
                onNavigateAllTools();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
            >
              <span>Explore All Tools ({TOOLS.length})</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="/guides"
              onClick={(e) => {
                e.preventDefault();
                onNavigateGuides();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Browse Guides</span>
            </a>
          </div>

          <p className="mt-4 inline-flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span>Free. Useful. Fast. Privacy-conscious — processing runs locally in your browser.</span>
          </p>
        </div>
      </section>

      {/* Personalized Sections (only visible when user has saved/visited tools) */}
      {(favoriteTools.length > 0 || recentTools.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {favoriteTools.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" aria-hidden="true" />
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Your Favorites</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {favoriteTools.map((tool) => (
                  <a
                    key={tool.id}
                    href={`/${tool.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenTool(tool.id);
                    }}
                    className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-sm font-medium text-slate-800 dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors"
                  >
                    <CategoryIcon category={tool.category} className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0" />
                    <span className="truncate">{tool.shortName}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {recentTools.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Recently Used</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {recentTools.map((tool) => (
                  <a
                    key={tool.id}
                    href={`/${tool.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenTool(tool.id);
                    }}
                    className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-sm font-medium text-slate-800 dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors"
                  >
                    <CategoryIcon category={tool.category} className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0" />
                    <span className="truncate">{tool.shortName}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 1. Popular Tools */}
      <section>
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Popular Tools
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Frequently used browser utilities ready to run with zero sign-up.
            </p>
          </div>
          <a
            href="/all-tools"
            onClick={(e) => {
              e.preventDefault();
              onNavigateAllTools();
            }}
            className="text-sm font-semibold text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1"
          >
            <span>View all</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {popularList.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              isFavorite={favorites.includes(tool.id)}
              onToggleFavorite={onToggleFavorite}
              onOpen={onOpenTool}
            />
          ))}
        </div>
      </section>

      {/* 2. Explore Categories */}
      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Explore Categories
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Browse {TOOLS.length} organized tools across six focused workspaces.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORIES.map((cat) => (
            <a
              key={cat.id}
              href={`/${cat.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigateCategory(cat.id);
              }}
              className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#2563EB]/60 dark:hover:border-blue-500/60 rounded-xl p-6 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center">
                    <CategoryIcon category={cat.id} className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono-tabular font-semibold text-slate-500 dark:text-slate-400">
                    {categoryCounts[cat.id]} tools
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400 transition-colors">
                  {cat.label}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {cat.description}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                <span>Open category</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </div>
            </a>
          ))}
        </div>
      </section>

      <AdSlot placement="home-after-categories" />

      {/* 3. Recently Added Tools */}
      {newList.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Recently Added Tools
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-5">
            New utilities expanded into the SwiftTools browser toolkit.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {newList.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite={favorites.includes(tool.id)}
                onToggleFavorite={onToggleFavorite}
                onOpen={onOpenTool}
              />
            ))}
          </div>
        </section>
      )}

      {/* 4, 5, 6, 7. Audience Tool Curations */}
      <section className="space-y-8">
        {AUDIENCE_SECTIONS.map((aud) => {
          const audTools = TOOLS.filter((t) => t.audiences?.includes(aud.id)).slice(0, 4);
          if (audTools.length === 0) return null;
          return (
            <div key={aud.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{aud.title}</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{aud.description}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {audTools.map((tool) => (
                  <a
                    key={tool.id}
                    href={`/${tool.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenTool(tool.id);
                    }}
                    className="group p-4 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 hover:border-[#2563EB]/60 transition-colors"
                  >
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <CategoryIcon category={tool.category} className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
                      <span>{CATEGORY_MAP[tool.category].shortLabel}</span>
                    </div>
                    <div className="mt-2 text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400">
                      {tool.shortName}
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {tool.description}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {/* 8. Featured Guides and Tutorials */}
      <section>
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Featured Guides and Tutorials
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Original how-to articles covering PDF workflows, image formats, writing metrics, code formatting, and productivity.
            </p>
          </div>
          <a
            href="/guides"
            onClick={(e) => {
              e.preventDefault();
              onNavigateGuides();
            }}
            className="text-sm font-semibold text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1"
          >
            <span>All guides</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredGuides.map((guide) => (
            <a
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onOpenGuide(guide.slug);
              }}
              className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#2563EB]/60 rounded-xl p-5 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <BookOpen className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
                  <span>{guide.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{guide.readingTime}</span>
                </div>
                <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400 leading-snug">
                  {guide.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                  {guide.summary}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-blue-400">
                <span>Read guide</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 9. Why Choose SwiftTools? */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
        <div className="max-w-2xl mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Why Choose SwiftTools?
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Practical utilities designed to stay fast, transparent, and respectful of your privacy.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Privacy-Conscious Processing</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              PDFs, images, text, hashes, and planner items are processed in your browser without sending file contents to remote tool servers.
            </p>
          </div>
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center">
              <Zap className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Fast &amp; No Sign-Up Required</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Tool categories load on demand so pages open quickly. Jump straight into any utility with no login wall or download required.
            </p>
          </div>
          <div className="space-y-2">
            <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Clear Formulas &amp; Honest Limits</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Every tool explains how it works, what formats it supports, and where browser-based utilities have technical limits.
            </p>
          </div>
        </div>
      </section>

      {/* 10. Frequently Asked Questions */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          Frequently Asked Questions
        </h2>
        <div className="mt-5 divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
          {HOME_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
