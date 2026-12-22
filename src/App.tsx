import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { CookieBanner } from './components/CookieBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SearchModal } from './components/SearchModal';
import { ToolLandingShell } from './components/ToolLandingShell';
import {
  CATEGORY_BY_SLUG,
  CATEGORY_MAP,
  GUIDE_MAP,
  LEGAL_META,
  TOOL_MAP,
} from './data/registry';
import { useCookiePreference, useTheme, useToolHistory } from './hooks/usePreferences';
import { AppRoute, LegalPageId, ToolCategoryId } from './types/platform';
import { AllToolsView } from './views/AllToolsView';
import { CategoryView } from './views/CategoryView';
import { GuideArticleView, GuidesView } from './views/GuidesView';
import { HomeView } from './views/HomeView';
import {
  AboutView,
  ContactView,
  CookiesView,
  DisclaimerView,
  PrivacyPolicyView,
  TermsView,
} from './views/LegalViews';
import { NotFoundView } from './views/NotFoundView';

// Lazy-load each category suite so initial bundle stays lean even with 96 working tools.
const PdfToolsSuite = React.lazy(() => import('./tools/PdfToolsSuite'));
const ImageToolsSuite = React.lazy(() => import('./tools/ImageToolsSuite'));
const TextToolsSuite = React.lazy(() => import('./tools/TextToolsSuite'));
const DeveloperToolsSuite = React.lazy(() => import('./tools/DeveloperToolsSuite'));
const CalculatorToolsSuite = React.lazy(() => import('./tools/CalculatorToolsSuite'));
const ProductivityToolsSuite = React.lazy(() => import('./tools/ProductivityToolsSuite'));

const SITE_ORIGIN = 'https://swiftools-web.pages.dev';

function normalizePath(rawPath: string): string {
  const cleaned = rawPath.split('?')[0].split('#')[0].replace(/\/+$/, '');
  return cleaned || '/';
}

function parseRoute(pathname: string): AppRoute {
  const norm = normalizePath(pathname);
  if (norm === '/' || norm === '/index.html') return { type: 'home' };
  if (norm === '/all-tools') return { type: 'all-tools' };
  if (norm === '/guides') return { type: 'guides' };

  // Legacy category aliases
  if (norm === '/image-pdf-tools') return { type: 'category', categoryId: 'image' };
  if (norm === '/utilities') return { type: 'category', categoryId: 'productivity' };

  if (norm.startsWith('/guides/')) {
    const slug = norm.slice('/guides/'.length);
    if (GUIDE_MAP[slug]?.status === 'published') {
      return { type: 'guide', slug };
    }
    return { type: 'not-found', path: norm };
  }

  const segment = norm.slice(1);
  if (segment in CATEGORY_BY_SLUG) {
    return { type: 'category', categoryId: CATEGORY_BY_SLUG[segment].id };
  }
  if (segment in LEGAL_META) {
    return { type: 'legal', pageId: segment as LegalPageId };
  }
  if (segment in TOOL_MAP) {
    return { type: 'tool', toolId: segment };
  }

  return { type: 'not-found', path: norm };
}

function routeToPath(route: AppRoute): string {
  switch (route.type) {
    case 'home': return '/';
    case 'all-tools': return '/all-tools';
    case 'category': return `/${CATEGORY_MAP[route.categoryId].slug}`;
    case 'tool': return `/${route.toolId}`;
    case 'guides': return '/guides';
    case 'guide': return `/guides/${route.slug}`;
    case 'legal': return `/${route.pageId}`;
    case 'not-found': return route.path;
  }
}

function upsertMeta(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
}

function upsertCanonical(url: string) {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = url;
}

function upsertDynamicJsonLd(id: string, data: object | null) {
  const existing = document.getElementById(id);
  if (!data) {
    existing?.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.id = id;
  script.setAttribute('type', 'application/ld+json');
  script.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(script);
}

const SuiteFallback: React.FC = () => (
  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 flex items-center justify-center gap-3 text-sm text-slate-600 dark:text-slate-300">
    <Loader2 className="w-5 h-5 animate-spin text-[#2563EB]" aria-hidden="true" />
    <span>Loading tool workspace...</span>
  </div>
);

function renderToolSuite(category: ToolCategoryId, toolId: string) {
  switch (category) {
    case 'pdf': return <PdfToolsSuite toolId={toolId} />;
    case 'image': return <ImageToolsSuite toolId={toolId} />;
    case 'text': return <TextToolsSuite toolId={toolId} />;
    case 'developer': return <DeveloperToolsSuite toolId={toolId} />;
    case 'calculator': return <CalculatorToolsSuite toolId={toolId} />;
    case 'productivity': return <ProductivityToolsSuite toolId={toolId} />;
  }
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (hash.startsWith('/')) {
      window.history.replaceState(null, '', hash);
      return parseRoute(hash);
    }
    return parseRoute(window.location.pathname);
  });
  const [searchOpen, setSearchOpen] = useState(false);

  const { theme, toggleTheme } = useTheme();
  const { favorites, recentIds, toggleFavorite, recordRecent, clearFavorites, clearRecent } = useToolHistory();
  const { choice: cookiePref, saveChoice: saveCookiePref, resetChoice: resetCookiePref } = useCookiePreference();

  const navigate = useCallback((next: AppRoute) => {
    const path = routeToPath(next);
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Global Ctrl/Cmd + K search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Record recently used tool
  useEffect(() => {
    if (route.type === 'tool') {
      recordRecent(route.toolId);
    }
  }, [route, recordRecent]);

  // Dynamic SEO metadata + canonical + JSON-LD per route
  useEffect(() => {
    let title = 'SwiftTools – 96+ Free Online Tools for PDF, Images, Text & More';
    let desc =
      'Explore 96+ free online tools with SwiftTools. Compress PDFs and images, convert files, edit text, use developer utilities, calculate values, and organize your work—all in one place.';
    let ogType = 'website';
    const path = routeToPath(route);
    const canonical = `${SITE_ORIGIN}${path === '/' ? '/' : path}`;
    let breadcrumb: object | null = null;
    let articleLd: object | null = null;
    let webAppLd: object | null = null;

    const schemaCategoryMap: Record<ToolCategoryId, string> = {
      pdf: 'UtilitiesApplication',
      image: 'MultimediaApplication',
      text: 'UtilitiesApplication',
      developer: 'DeveloperApplication',
      calculator: 'UtilitiesApplication',
      productivity: 'BusinessApplication',
    };

    if (route.type === 'all-tools') {
      title = 'All Free Online Tools Directory | SwiftTools';
      desc = 'Browse and filter all 96 free browser-based PDF, image, text, developer, calculator, and productivity tools on SwiftTools.';
      breadcrumb = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'All Tools', item: canonical },
        ],
      };
    } else if (route.type === 'category') {
      const cat = CATEGORY_MAP[route.categoryId];
      title = cat.seoTitle;
      desc = cat.seoDescription;
      breadcrumb = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${SITE_ORIGIN}/all-tools` },
          { '@type': 'ListItem', position: 3, name: cat.label, item: canonical },
        ],
      };
    } else if (route.type === 'tool') {
      const tool = TOOL_MAP[route.toolId];
      const cat = CATEGORY_MAP[tool.category];
      title = tool.seoTitle;
      desc = tool.seoDescription;
      breadcrumb = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: cat.shortLabel, item: `${SITE_ORIGIN}/${cat.slug}` },
          { '@type': 'ListItem', position: 3, name: tool.name, item: canonical },
        ],
      };
      webAppLd = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: tool.name,
        url: canonical,
        description: tool.seoDescription,
        applicationCategory: schemaCategoryMap[tool.category],
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      };
    } else if (route.type === 'guides') {
      title = 'Guides & Tutorials – PDF, Image, Writing, Dev & Productivity | SwiftTools';
      desc = 'Original tutorials explaining PDF workflows, image formats, readability metrics, developer tools, and productivity techniques.';
      breadcrumb = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Guides & Tutorials', item: canonical },
        ],
      };
    } else if (route.type === 'guide') {
      const g = GUIDE_MAP[route.slug];
      if (g) {
        title = g.seoTitle;
        desc = g.seoDescription;
        ogType = 'article';
        breadcrumb = {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_ORIGIN}/guides` },
            { '@type': 'ListItem', position: 3, name: g.shortTitle, item: canonical },
          ],
        };
        articleLd = {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: g.title,
          description: g.seoDescription,
          url: canonical,
          mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
          dateModified: g.lastReviewed,
          publisher: { '@type': 'Organization', name: 'SwiftTools', url: `${SITE_ORIGIN}/` },
        };
      }
    } else if (route.type === 'legal') {
      title = LEGAL_META[route.pageId].seoTitle;
      desc = LEGAL_META[route.pageId].seoDescription;
      const legalCrumbName =
        route.pageId === 'about' ? 'About SwiftTools' : LEGAL_META[route.pageId].title;
      breadcrumb = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: legalCrumbName, item: canonical },
        ],
      };
    } else if (route.type === 'not-found') {
      title = 'Page Not Found | SwiftTools';
      desc = 'The requested page could not be found on SwiftTools.';
    }

    document.title = title;
    upsertMeta('meta[name="description"]', { name: 'description', content: desc });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title });
    upsertMeta('meta[property="og:description"]', { property: 'og:description', content: desc });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: ogType });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: title });
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: desc });
    upsertMeta('meta[name="robots"]', { name: 'robots', content: route.type === 'not-found' ? 'noindex, follow' : 'index, follow' });
    upsertCanonical(canonical);
    upsertDynamicJsonLd('ld-breadcrumb', breadcrumb);
    upsertDynamicJsonLd('ld-article', articleLd);
    upsertDynamicJsonLd('ld-webapp', webAppLd);
  }, [route]);

  const openHome = () => navigate({ type: 'home' });
  const openAllTools = () => navigate({ type: 'all-tools' });
  const openCategory = (categoryId: ToolCategoryId) => navigate({ type: 'category', categoryId });
  const openTool = (toolId: string) => navigate({ type: 'tool', toolId });
  const openGuides = () => navigate({ type: 'guides' });
  const openGuide = (slug: string) => navigate({ type: 'guide', slug });
  const openLegal = (pageId: LegalPageId) => navigate({ type: 'legal', pageId });

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#2563EB] focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Header
        route={route}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
        onNavigateHome={openHome}
        onNavigateAllTools={openAllTools}
        onNavigateCategory={openCategory}
        onNavigateGuides={openGuides}
        onNavigateLegal={openLegal}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 min-h-[60vh] w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-8 focus:outline-none">
        {route.type === 'home' && (
          <HomeView
            favorites={favorites}
            recentIds={recentIds}
            onToggleFavorite={toggleFavorite}
            onOpenTool={openTool}
            onNavigateCategory={openCategory}
            onNavigateAllTools={openAllTools}
            onNavigateGuides={openGuides}
            onOpenGuide={openGuide}
            onOpenSearch={() => setSearchOpen(true)}
          />
        )}

        {route.type === 'all-tools' && (
          <AllToolsView
            favorites={favorites}
            recentIds={recentIds}
            onToggleFavorite={toggleFavorite}
            onClearRecent={clearRecent}
            onOpenTool={openTool}
            onNavigateHome={openHome}
          />
        )}

        {route.type === 'category' && (
          <CategoryView
            categoryId={route.categoryId}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onOpenTool={openTool}
            onOpenGuide={openGuide}
            onNavigateHome={openHome}
            onNavigateAllTools={openAllTools}
          />
        )}

        {route.type === 'tool' && TOOL_MAP[route.toolId] && (
          <ToolLandingShell
            tool={TOOL_MAP[route.toolId]}
            isFavorite={favorites.includes(route.toolId)}
            onToggleFavorite={toggleFavorite}
            onNavigateHome={openHome}
            onNavigateCategory={openCategory}
            onOpenTool={openTool}
            onOpenGuide={openGuide}
          >
            <Suspense fallback={<SuiteFallback />}>
              {renderToolSuite(TOOL_MAP[route.toolId].category, route.toolId)}
            </Suspense>
          </ToolLandingShell>
        )}

        {route.type === 'guides' && (
          <GuidesView onNavigateHome={openHome} onOpenGuide={openGuide} />
        )}

        {route.type === 'guide' && (
          <GuideArticleView
            slug={route.slug}
            onNavigateHome={openHome}
            onNavigateGuides={openGuides}
            onOpenTool={openTool}
            onOpenGuide={openGuide}
          />
        )}

        {route.type === 'legal' && route.pageId === 'about' && (
          <AboutView onNavigateHome={openHome} onNavigateLegal={openLegal} />
        )}
        {route.type === 'legal' && route.pageId === 'contact' && (
          <ContactView onNavigateHome={openHome} />
        )}
        {route.type === 'legal' && route.pageId === 'privacy' && (
          <PrivacyPolicyView onNavigateHome={openHome} onNavigateLegal={openLegal} />
        )}
        {route.type === 'legal' && route.pageId === 'terms' && (
          <TermsView onNavigateHome={openHome} />
        )}
        {route.type === 'legal' && route.pageId === 'disclaimer' && (
          <DisclaimerView onNavigateHome={openHome} />
        )}
        {route.type === 'legal' && route.pageId === 'cookies' && (
          <CookiesView
            onNavigateHome={openHome}
            cookiePref={cookiePref}
            onSaveCookiePref={saveCookiePref}
            onResetCookiePref={resetCookiePref}
            favoritesCount={favorites.length}
            recentCount={recentIds.length}
            onClearFavorites={clearFavorites}
            onClearRecent={clearRecent}
          />
        )}

        {route.type === 'not-found' && (
          <NotFoundView
            path={route.path}
            onNavigateHome={openHome}
            onNavigateAllTools={openAllTools}
            onOpenSearch={() => setSearchOpen(true)}
          />
        )}
      </main>

      <Footer
        onNavigateHome={openHome}
        onNavigateAllTools={openAllTools}
        onNavigateCategory={openCategory}
        onNavigateGuides={openGuides}
        onNavigateLegal={openLegal}
        onOpenTool={openTool}
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectTool={openTool}
        onSelectGuide={openGuide}
      />

      <CookieBanner
        choice={cookiePref}
        onSaveChoice={saveCookiePref}
        onOpenCookiesPage={() => openLegal('cookies')}
      />
    </div>
  );
}

export default App;
