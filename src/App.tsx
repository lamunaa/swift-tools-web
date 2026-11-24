import { useCallback, useEffect, useState } from 'react';
import { AdBanner } from './components/AdBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ToolCategory, VIEW_SEO_META, ViewId } from './types/routes';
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

export default function App() {
  const initial = parseLocationToView();
  const [activeView, setActiveView] = useState<ViewId>(initial.view);
  const [activeCategory, setActiveCategory] = useState<ToolCategory>(initial.category);

  const syncHash = useCallback((view: ViewId, category: ToolCategory) => {
    let targetHash = '';
    if (view === 'home') {
      if (category === 'text') targetHash = '#/text-tools';
      else if (category === 'media-pdf') targetHash = '#/image-pdf-tools';
      else targetHash = '#/';
    } else {
      targetHash = `#/${view}`;
    }

    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }, []);

  const handleNavigate = useCallback(
    (view: ViewId, category?: ToolCategory) => {
      const nextCategory = category ?? 'all';
      setActiveView(view);
      setActiveCategory(nextCategory);
      syncHash(view, nextCategory);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [syncHash]
  );

  const handleCategoryChange = useCallback(
    (category: ToolCategory) => {
      setActiveCategory(category);
      syncHash('home', category);
    },
    [syncHash]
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
    const seo = VIEW_SEO_META[activeView];
    document.title = seo.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute('content', seo.description);
    }
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', seo.title);
    }
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', seo.description);
    }
  }, [activeView]);

  const goHome = () => handleNavigate('home', 'all');

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Header
        activeView={activeView}
        activeCategory={activeCategory}
        onNavigate={handleNavigate}
      />

      {/* Above-the-Fold AdSense Container (Fixed min-height 90px prevents CLS) */}
      <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 pt-5">
        <AdBanner />
      </div>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 pt-6 pb-8">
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
