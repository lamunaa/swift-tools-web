import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ToolCategory, ViewId } from '../types/routes';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  activeView: ViewId;
  activeCategory: ToolCategory;
  onNavigate: (view: ViewId, category?: ToolCategory) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  activeCategory,
  onNavigate,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (view: ViewId, category?: ToolCategory) => {
    setMobileMenuOpen(false);
    onNavigate(view, category);
  };

  const isHomeAll = activeView === 'home' && activeCategory === 'all';
  const isTextSection =
    (activeView === 'home' && activeCategory === 'text') ||
    activeView === 'word-counter' ||
    activeView === 'case-converter';
  const isMediaPdfSection =
    (activeView === 'home' && activeCategory === 'media-pdf') ||
    activeView === 'image-compressor' ||
    activeView === 'pdf-tools';
  const isQrSection = activeView === 'qr-generator';

  const linkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm ${
      active
        ? 'text-[#2563EB] border-[#2563EB]'
        : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo & Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home', 'all')}
          className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
        >
          <BrandLogo className="w-7 h-7" />
          <span>SwiftTools</span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7"
        >
          <button
            type="button"
            onClick={() => handleNavClick('home', 'all')}
            className={linkClass(isHomeAll)}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'text')}
            className={linkClass(isTextSection)}
          >
            Text Tools
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'media-pdf')}
            className={linkClass(isMediaPdfSection)}
          >
            Image &amp; PDF Tools
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('qr-generator')}
            className={linkClass(isQrSection)}
          >
            QR Generator
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('pdf-tools')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
          >
            Open PDF Tools
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
          <button
            type="button"
            onClick={() => handleNavClick('home', 'all')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              isHomeAll ? 'bg-blue-50 text-[#2563EB]' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'text')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              isTextSection ? 'bg-blue-50 text-[#2563EB]' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Text Tools
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'media-pdf')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              isMediaPdfSection ? 'bg-blue-50 text-[#2563EB]' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Image &amp; PDF Tools
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('qr-generator')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              isQrSection ? 'bg-blue-50 text-[#2563EB]' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            QR Generator
          </button>
          <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleNavClick('word-counter')}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 rounded-lg text-left hover:bg-slate-100"
            >
              Word Counter
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('pdf-tools')}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 rounded-lg text-left hover:bg-slate-100"
            >
              PDF Merger &amp; Splitter
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
