import React from 'react';
import { CookieChoice } from '../hooks/usePreferences';

interface CookieBannerProps {
  choice: CookieChoice;
  onSaveChoice: (next: 'essential' | 'accepted') => void;
  onOpenCookiesPage: () => void;
}

export const CookieBanner: React.FC<CookieBannerProps> = ({
  choice,
  onSaveChoice,
  onOpenCookiesPage,
}) => {
  if (choice !== 'unset') return null;

  return (
    <div
      role="region"
      aria-label="Privacy and cookie notice"
      className="fixed bottom-4 left-4 right-4 z-40 max-w-2xl mx-auto bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl shadow-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print"
    >
      <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        SwiftTools saves optional UI preferences (theme, favorites, recent tools) locally in your browser. Third-party advertising cookies are optional and only apply if ads are enabled after review.{' '}
        <button
          type="button"
          onClick={onOpenCookiesPage}
          className="text-[#2563EB] dark:text-blue-400 underline underline-offset-2 font-medium"
        >
          Cookie Information
        </button>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onSaveChoice('essential')}
          className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => onSaveChoice('accepted')}
          className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white whitespace-nowrap"
        >
          Accept All
        </button>
      </div>
    </div>
  );
};
