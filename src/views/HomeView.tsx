import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CaseSensitive,
  FileStack,
  FileText,
  ImageDown,
  Lock,
  QrCode,
  Search,
  Sparkles,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { TOOLS_CATALOG, ToolCategory, ToolMeta, ViewId } from '../types/routes';

interface HomeViewProps {
  activeCategory: ToolCategory;
  onCategoryChange: (category: ToolCategory) => void;
  onSelectTool: (view: ViewId) => void;
}

const TOOL_ICONS: Record<ToolMeta['id'], React.ComponentType<{ className?: string }>> = {
  'word-counter': FileText,
  'case-converter': CaseSensitive,
  'image-compressor': ImageDown,
  'pdf-tools': FileStack,
  'qr-generator': QrCode,
};

export const HomeView: React.FC<HomeViewProps> = ({
  activeCategory,
  onCategoryChange,
  onSelectTool,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return TOOLS_CATALOG.filter((tool) => {
      const matchesCategory =
        activeCategory === 'all' || tool.category === activeCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        tool.title.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.categoryLabel.toLowerCase().includes(query) ||
        tool.keywords.some((kw) => kw.includes(query))
      );
    });
  }, [activeCategory, searchQuery]);

  const groupedTools = useMemo(() => {
    const categories: { key: Exclude<ToolCategory, 'all'>; title: string; subtitle: string }[] = [
      {
        key: 'text',
        title: 'Text & Writing Utilities',
        subtitle: 'Analyze word counts, keyword density, and normalize formatting instantly.',
      },
      {
        key: 'media-pdf',
        title: 'Image & PDF Utilities',
        subtitle: 'Compress visuals and organize multi-page PDF documents locally.',
      },
      {
        key: 'utilities',
        title: 'QR & Sharing Utilities',
        subtitle: 'Generate high-resolution static QR codes ready for print and web.',
      },
    ];

    return categories
      .map((cat) => ({
        ...cat,
        tools: filteredTools.filter((t) => t.category === cat.key),
      }))
      .filter((group) => group.tools.length > 0);
  }, [filteredTools]);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="bg-white border border-slate-200 rounded-xl px-6 py-8 sm:px-10 sm:py-12">
        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-medium text-[#2563EB] tracking-tight">
            Client-Side Utilities · Zero Server Uploads · Always Free
          </p>
          <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-[1.15]">
            Fast, Private File &amp; Text Utilities in Your Browser
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            Count words, clean text, compress images, merge or split PDFs, and build print-ready QR codes. Every calculation runs locally on your device so confidential files stay strictly yours.
          </p>

          {/* Live Search Bar */}
          <div className="mt-7 max-w-xl">
            <label htmlFor="tool-search" className="sr-only">
              Search SwiftTools utilities
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-5 h-5 text-slate-400 absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="tool-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools (e.g., word counter, WebP, merge PDF, QR code)..."
                className="w-full h-12 pl-11 pr-10 bg-[#F8FAFC] border border-slate-300 rounded-lg text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 p-1 text-slate-400 hover:text-slate-700 rounded-md"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Interactive Category Filter Controls */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Filter tools by category"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80"
            >
              {(
                [
                  { id: 'all', label: 'All Tools' },
                  { id: 'text', label: 'Text Tools' },
                  { id: 'media-pdf', label: 'Image & PDF' },
                  { id: 'utilities', label: 'QR Generator' },
                ] as { id: ToolCategory; label: string }[]
              ).map((tab) => {
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onCategoryChange(tab.id)}
                    className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <span className="text-xs text-slate-500 ml-1 font-mono-tabular">
              {filteredTools.length} {filteredTools.length === 1 ? 'tool' : 'tools'} available
            </span>
          </div>
        </div>
      </section>

      {/* Categorized Interactive Tool Cards */}
      <section aria-label="Available Tools" className="space-y-10">
        {groupedTools.length > 0 ? (
          groupedTools.map((group) => (
            <div key={group.key} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-slate-200 pb-3">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  {group.title}
                </h2>
                <p className="text-sm text-slate-500">{group.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {group.tools.map((tool) => {
                  const Icon = TOOL_ICONS[tool.id];
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => onSelectTool(tool.id)}
                      className="group text-left bg-white border border-slate-200 hover:border-[#2563EB]/60 rounded-xl p-6 flex flex-col justify-between transition-all duration-150 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                            <Icon className="w-5 h-5" aria-hidden="true" />
                          </div>
                          <span className="text-xs text-slate-500 font-medium">
                            {tool.categoryLabel} · {tool.processingNote}
                          </span>
                        </div>

                        <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-[#2563EB] transition-colors">
                          {tool.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                          {tool.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-[#2563EB]">
                        <span>Open Tool</span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <Sparkles className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">
              No matching tools found
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              No utilities matched &ldquo;{searchQuery}&rdquo; in this category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onCategoryChange('all');
              }}
              className="mt-4 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* Why Choose SwiftTools Trust Section */}
      <section
        aria-labelledby="why-swifttools-heading"
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10"
      >
        <div className="max-w-2xl">
          <h2
            id="why-swifttools-heading"
            className="text-2xl font-bold text-slate-900 tracking-tight"
          >
            Why Choose SwiftTools?
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Most online converters require uploading your documents to third-party servers. SwiftTools runs every operation directly inside your browser memory.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-200">
          <div className="space-y-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              100% Client-Side Privacy
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your text, photos, and PDF contracts never leave your device. Because there is no backend file upload, sensitive information stays completely private.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <Zap className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Instant Browser Speed
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Skip upload queues and server processing delays. Using native HTML5 Canvas and Web APIs, results appear immediately even on large files.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <Wallet className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Free Access, No Sign-Up
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Use every utility with zero daily quotas, no account registration, and zero watermarks on your exported images, PDFs, or QR codes.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
