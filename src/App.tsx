import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import {
  CATEGORY_SEO_META,
  ToolCategory,
  VIEW_SEO_META,
  ViewId,
} from './types/routes';
import { CaseConverterView } from './views/CaseConverterView';
import { HomeView } from './views/HomeView';
import { ImageCompressorView } from './views/ImageCompressorView';
import {
  AboutView,
  ContactView,
  PrivacyPolicyView,
  TermsView,
} from './views/LegalViews';
import { PdfToolsView } from './views/PdfToolsView';
import { QrGeneratorView } from './views/QrGeneratorView';
import { WordCounterView } from './views/WordCounterView';

const VALID_VIEWS = new Set<ViewId>([
  'home',
  'word-counter',
  'case-converter',
  'image-compressor',
  'pdf-tools',
  'qr-generator',
  'about',
  'contact',
  'privacy',
  'terms',
]);

function parseRouteSegment(segment: string): { view: ViewId; category: ToolCategory } {
  if (!segment) return { view: 'home', category: 'all' };
  if (segment === 'text-tools') return { view: 'home', category: 'text' };
  if (segment === 'image-pdf-tools') return { view: 'home', category: 'media-pdf' };
  if (segment === 'utilities') return { view: 'home', category: 'utilities' };
  if (VALID_VIEWS.has(segment as ViewId)) {
    return { view: segment as ViewId, category: 'all' };
  }
  return { view: 'home', category: 'all' };
}

function parseLocationToView(): { view: ViewId; category: ToolCategory } {
  const hashSegment = window.location.hash.replace(/^#\/?/, '').trim();
  if (hashSegment) {
    return parseRouteSegment(hashSegment);
  }
  const pathSegment = window.location.pathname.replace(/^\/+|\/+$/g, '').trim();
  return parseRouteSegment(pathSegment);
}

function getPathForRoute(view: ViewId, category: ToolCategory): string {
  if (view === 'home') {
    if (category === 'text') return '/text-tools';
    if (category === 'media-pdf') return '/image-pdf-tools';
    if (category === 'utilities') return '/utilities';
    return '/';
  }
  return `/${view}`;
}

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  let tag = document.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export default function App() {
  const initial = parseLocationToView();
  const [activeView, setActiveView] = useState<ViewId>(initial.view);
  const [activeCategory, setActiveCategory] = useState<ToolCategory>(initial.category);

  const syncUrl = useCallback((view: ViewId, category: ToolCategory) => {
    const targetPath = getPathForRoute(view, category);
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState(null, '', targetPath);
    }
  }, []);

  const handleNavigate = useCallback(
    (view: ViewId, category?: ToolCategory) => {
      const nextCategory = category ?? 'all';
      setActiveView(view);
      setActiveCategory(nextCategory);
      syncUrl(view, nextCategory);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [syncUrl]
  );

  const handleCategoryChange = useCallback(
    (category: ToolCategory) => {
      setActiveCategory(category);
      syncUrl('home', category);
    },
    [syncUrl]
  );

  useEffect(() => {
    const onLocationChange = () => {
      const parsed = parseLocationToView();
      setActiveView(parsed.view);
      setActiveCategory(parsed.category);
    };
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
    };
  }, []);

  useEffect(() => {
    const seo =
      activeView === 'home'
        ? CATEGORY_SEO_META[activeCategory]
        : VIEW_SEO_META[activeView];

    document.title = seo.title;
    upsertMetaTag('meta[name="description"]', 'name', 'description', seo.description);
    upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', seo.title);
    upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', seo.description);
    upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
    upsertMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);

    const canonicalUrl = `${window.location.origin}${getPathForRoute(activeView, activeCategory)}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
    upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  }, [activeView, activeCategory]);

  const goHome = () => handleNavigate('home', 'all');

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Header
        activeView={activeView}
        activeCategory={activeCategory}
        onNavigate={handleNavigate}
      />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 pt-8 pb-8">
        {activeView === 'home' && (
          <HomeView
            activeCategory={activeCategory}
            onCategoryChange={handleCategoryChange}
            onSelectTool={(view) => handleNavigate(view)}
          />
        )}
        {activeView === 'word-counter' && <WordCounterView onBackHome={goHome} />}
        {activeView === 'case-converter' && <CaseConverterView onBackHome={goHome} />}
        {activeView === 'image-compressor' && <ImageCompressorView onBackHome={goHome} />}
        {activeView === 'pdf-tools' && <PdfToolsView onBackHome={goHome} />}
        {activeView === 'qr-generator' && <QrGeneratorView onBackHome={goHome} />}
        {activeView === 'about' && (
          <AboutView onBackHome={goHome} onNavigate={(view) => handleNavigate(view)} />
        )}
        {activeView === 'contact' && <ContactView onBackHome={goHome} />}
        {activeView === 'privacy' && <PrivacyPolicyView onBackHome={goHome} />}
        {activeView === 'terms' && <TermsView onBackHome={goHome} />}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
