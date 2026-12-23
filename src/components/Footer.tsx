import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { LegalPageId, ToolCategoryId } from '../types/platform';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigateHome: () => void;
  onNavigateAllTools: () => void;
  onNavigateCategory: (catId: ToolCategoryId) => void;
  onNavigateGuides: () => void;
  onNavigateLegal: (pageId: LegalPageId) => void;
  onOpenTool: (toolId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigateHome,
  onNavigateAllTools,
  onNavigateCategory,
  onNavigateGuides,
  onNavigateLegal,
  onOpenTool,
}) => {
  const linkCls = 'hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors text-left';

  return (
    <footer className="mt-16 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 no-print">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-200 dark:border-slate-800">
          <div className="md:col-span-4 space-y-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white"
            >
              <BrandLogo className="w-6 h-6" />
              <span>SwiftTools</span>
            </a>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
              Your all-in-one free online productivity toolkit. Free. Useful. Fast. Privacy-conscious.
            </p>
            <div className="inline-flex items-start gap-2 pt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <ShieldCheck className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Tools run locally in your browser whenever technically possible so files stay on your device.</span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Categories</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <a
                    href={`/${cat.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateCategory(cat.id);
                    }}
                    className={linkCls}
                  >
                    {cat.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Popular</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {[
                { id: 'pdf-merger', label: 'PDF Merger' },
                { id: 'image-compressor', label: 'Image Compressor' },
                { id: 'word-counter', label: 'Word Counter' },
                { id: 'json-formatter', label: 'JSON Formatter' },
                { id: 'qr-generator', label: 'QR Generator' },
                { id: 'invoice-generator', label: 'Invoice Generator' },
              ].map((item) => (
                <li key={item.id}>
                  <a
                    href={`/${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenTool(item.id);
                    }}
                    className={linkCls}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Platform &amp; Legal</h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-3 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a href="/all-tools" onClick={(e) => { e.preventDefault(); onNavigateAllTools(); }} className={linkCls}>
                  All Tools
                </a>
              </li>
              <li>
                <a href="/guides" onClick={(e) => { e.preventDefault(); onNavigateGuides(); }} className={linkCls}>
                  Guides
                </a>
              </li>
              <li>
                <a href="/about" onClick={(e) => { e.preventDefault(); onNavigateLegal('about'); }} className={linkCls}>
                  About
                </a>
              </li>
              <li>
                <a href="/contact" onClick={(e) => { e.preventDefault(); onNavigateLegal('contact'); }} className={linkCls}>
                  Contact
                </a>
              </li>
              <li>
                <a href="/privacy" onClick={(e) => { e.preventDefault(); onNavigateLegal('privacy'); }} className={linkCls}>
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms" onClick={(e) => { e.preventDefault(); onNavigateLegal('terms'); }} className={linkCls}>
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="/disclaimer" onClick={(e) => { e.preventDefault(); onNavigateLegal('disclaimer'); }} className={linkCls}>
                  Disclaimer
                </a>
              </li>
              <li>
                <a href="/cookies" onClick={(e) => { e.preventDefault(); onNavigateLegal('cookies'); }} className={linkCls}>
                  Cookie Info
                </a>
              </li>
              <li>
                <a href="/sitemap.xml" className={linkCls}>
                  Sitemap
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} SwiftTools. Make everyday digital tasks easier for everyone.</p>
          <p>
            Support:{' '}
            <a
              href="mailto:swifttools.support@gmail.com"
              className="text-slate-700 dark:text-slate-300 hover:text-[#2563EB] dark:hover:text-blue-400 underline underline-offset-2"
            >
              swifttools.support@gmail.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};
