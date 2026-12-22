import React from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { ToolMeta } from '../types/platform';
import { CategoryIcon } from './CategoryIcon';

interface ToolCardProps {
  tool: ToolMeta;
  isFavorite: boolean;
  onToggleFavorite: (toolId: string) => void;
  onOpen: (toolId: string) => void;
  compact?: boolean;
}

export const ToolCard: React.FC<ToolCardProps> = ({
  tool,
  isFavorite,
  onToggleFavorite,
  onOpen,
  compact = false,
}) => {
  const category = CATEGORY_MAP[tool.category];

  return (
    <div className="group relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#2563EB]/60 dark:hover:border-blue-500/60 rounded-xl p-5 flex flex-col justify-between transition-colors duration-150">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
              <CategoryIcon category={tool.category} className="w-4 h-4" />
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {category.shortLabel}
              {tool.isNew && (
                <>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span className="text-[#2563EB] dark:text-blue-400 font-medium">New</span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(tool.id);
            }}
            aria-label={isFavorite ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
            aria-pressed={isFavorite}
            className={`p-1.5 rounded-md transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
              isFavorite
                ? 'text-amber-500 hover:text-amber-600'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-500' : ''}`} aria-hidden="true" />
          </button>
        </div>

        <a
          href={`/${tool.id}`}
          onClick={(e) => {
            e.preventDefault();
            onOpen(tool.id);
          }}
          className="block mt-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
        >
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400 transition-colors">
            {tool.name}
          </h3>
          {!compact && (
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
              {tool.description}
            </p>
          )}
        </a>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
          Local browser processing
        </span>
        <a
          href={`/${tool.id}`}
          onClick={(e) => {
            e.preventDefault();
            onOpen(tool.id);
          }}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline shrink-0 ml-2"
        >
          <span>Open</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
};
