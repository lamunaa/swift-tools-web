import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { ToolCategory, ViewId } from '../types/routes';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (view: ViewId, category?: ToolCategory) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="mt-16 bg-white border-t border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-200">
          <div className="md:col-span-5 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home', 'all')}
              className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap"
            >
              <BrandLogo className="w-6 h-6" />
              <span>SwiftTools</span>
            </button>
            <p className="text-sm text-slate-600 leading-relaxed max-w-md">
              Fast, zero-upload browser utilities for everyday writing, image optimization, PDF assembly, and QR code creation.
            </p>
            <div className="inline-flex items-center gap-2 pt-1 text-xs sm:text-sm font-medium text-slate-800">
              <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
              <span>100% Client-Side Processing: Your files never leave your browser.</span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">Utilities</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('word-counter')}
                  className="hover:text-[#2563EB] transition-colors text-left"
                >
                  Word &amp; Character Counter
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('case-converter')}
                  className="hover:text-[#2563EB] transition-colors text-left"
                >
                  Case Converter &amp; Cleaner
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('image-compressor')}
                  className="hover:text-[#2563EB] transition-colors text-left"
                >
                  Image Compressor
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('pdf-tools')}
                  className="hover:text-[#2563EB] transition-colors text-left"
                >
                  PDF Merger &amp; Splitter
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('qr-generator')}
                  className="hover:text-[#2563EB] transition-colors text-left"
                >
                  Custom QR Generator
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h3 className="text-sm font-semibold text-slate-900">Company &amp; Legal</h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'all')}
                  className="hover:text-[#2563EB] transition-colors text-left"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#2563EB] transition-colors text-left"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#2563EB] transition-colors text-left"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="hover:text-[#2563EB] transition-colors text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('terms')}
                  className="hover:text-[#2563EB] transition-colors text-left"
                >
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SwiftTools. All rights reserved.</p>
          <p>
            Support:{' '}
            <a
              href="mailto:support@swifttools.com"
              className="text-slate-700 hover:text-[#2563EB] underline underline-offset-2"
            >
              support@swifttools.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};
