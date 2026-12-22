import React from 'react';
import { ArrowLeft, Compass, Search } from 'lucide-react';
import { TOOLS } from '../data/registry';

interface NotFoundViewProps {
  path: string;
  onNavigateHome: () => void;
  onNavigateAllTools: () => void;
  onOpenSearch: () => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({
  path,
  onNavigateHome,
  onNavigateAllTools,
  onOpenSearch,
}) => (
  <div className="max-w-xl mx-auto py-16 text-center space-y-5">
    <div className="text-sm font-mono-tabular font-semibold text-[#2563EB] dark:text-blue-400">
      404
    </div>
    <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
      Page Not Found
    </h1>
    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
      We couldn&apos;t find a tool or guide at <code className="text-slate-800 dark:text-slate-200">{path}</code>. Explore our full directory of {TOOLS.length} free utilities or search instantly below.
    </p>
    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
      <button
        type="button"
        onClick={onNavigateHome}
        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Home</span>
      </button>
      <button
        type="button"
        onClick={onNavigateAllTools}
        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
      >
        <Compass className="w-4 h-4" aria-hidden="true" />
        <span>All Tools</span>
      </button>
      <button
        type="button"
        onClick={onOpenSearch}
        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
      >
        <Search className="w-4 h-4" aria-hidden="true" />
        <span>Search</span>
      </button>
    </div>
  </div>
);
