import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { ThemeMode } from '../hooks/usePreferences';
import { AppRoute, LegalPageId, ToolCategoryId } from '../types/platform';
import { BrandLogo } from './BrandLogo';
import { CategoryIcon } from './CategoryIcon';

interface HeaderProps {
  route: AppRoute;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onNavigateHome: () => void;
  onNavigateAllTools: () => void;
  onNavigateCategory: (catId: ToolCategoryId) => void;
  onNavigateGuides: () => void;
  onNavigateLegal: (pageId: LegalPageId) => void;
}

export const Header: React.FC<HeaderProps> = ({
  route,
  theme,
  onToggleTheme,
  onOpenSearch,
  onNavigateHome,
  onNavigateAllTools,
  onNavigateCategory,
  onNavigateGuides,
  onNavigateLegal,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catsOpen, setCatsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCatsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCatsOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const navLinkCls = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm ${
      active
        ? 'text-[#2563EB] dark:text-blue-400 border-[#2563EB] dark:border-blue-400'
        : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white'
    }`;

  const isCategoryActive = route.type === 'category' || route.type === 'tool';

  const closeAll = () => {
    setMobileOpen(false);
    setCatsOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 no-print">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Logo & Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            closeAll();
            onNavigateHome();
          }}
          className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
        >
          <BrandLogo className="w-7 h-7" />
          <span>SwiftTools</span>
        </a>

        {/* Zone 2: Clean Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              closeAll();
              onNavigateHome();
            }}
            className={navLinkCls(route.type === 'home')}
          >
            Home
          </a>
          <a
            href="/all-tools"
            onClick={(e) => {
              e.preventDefault();
              closeAll();
              onNavigateAllTools();
            }}
            className={navLinkCls(route.type === 'all-tools')}
          >
            All Tools
          </a>

          {/* Categories Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setCatsOpen((prev) => !prev)}
              aria-expanded={catsOpen}
              aria-haspopup="true"
              aria-controls="desktop-categories-menu"
              className={`inline-flex items-center gap-1 ${navLinkCls(isCategoryActive)}`}
            >
              <span>Categories</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${catsOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {catsOpen && (
              <div
                id="desktop-categories-menu"
                className="absolute left-0 top-full mt-2 w-[540px] p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl grid grid-cols-2 gap-1.5"
              >
                {CATEGORIES.map((cat) => (
                  <a
                    key={cat.id}
                    href={`/${cat.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      closeAll();
                      onNavigateCategory(cat.id);
                    }}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-md bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                      <CategoryIcon category={cat.id} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {cat.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                        {cat.description}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>

          <a
            href="/guides"
            onClick={(e) => {
              e.preventDefault();
              closeAll();
              onNavigateGuides();
            }}
            className={navLinkCls(route.type === 'guides' || route.type === 'guide')}
          >
            Guides
          </a>
          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              closeAll();
              onNavigateLegal('about');
            }}
            className={navLinkCls(route.type === 'legal' && route.pageId === 'about')}
          >
            About Us
          </a>
          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              closeAll();
              onNavigateLegal('contact');
            }}
            className={navLinkCls(route.type === 'legal' && route.pageId === 'contact')}
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: Search, Theme Toggle & Mobile Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search tools and guides"
            className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs sm:text-sm text-slate-600 dark:text-slate-300 transition-colors whitespace-nowrap shrink-0"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden xl:inline text-[10px] font-mono-tabular px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 max-h-[80vh] overflow-y-auto space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                closeAll();
                onNavigateHome();
              }}
              className="px-3 py-2.5 text-left text-sm font-medium rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => {
                closeAll();
                onNavigateAllTools();
              }}
              className="px-3 py-2.5 text-left text-sm font-medium rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              All Tools
            </button>
            <button
              type="button"
              onClick={() => {
                closeAll();
                onNavigateGuides();
              }}
              className="px-3 py-2.5 text-left text-sm font-medium rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              Guides
            </button>
            <button
              type="button"
              onClick={() => {
                closeAll();
                onNavigateLegal('about');
              }}
              className="px-3 py-2.5 text-left text-sm font-medium rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              About Us
            </button>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-1 mb-2">
              Tool Categories
            </div>
            <div className="space-y-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    closeAll();
                    onNavigateCategory(cat.id);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <CategoryIcon category={cat.id} className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => {
                closeAll();
                onNavigateLegal('contact');
              }}
              className="hover:text-[#2563EB]"
            >
              Contact
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                closeAll();
                onNavigateLegal('privacy');
              }}
              className="hover:text-[#2563EB]"
            >
              Privacy
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                closeAll();
                onNavigateLegal('terms');
              }}
              className="hover:text-[#2563EB]"
            >
              Terms
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
