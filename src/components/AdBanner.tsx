import React from 'react';

interface AdBannerProps {
  slotLabel?: string;
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({
  slotLabel = 'Advertisement Space',
  className = '',
}) => {
  return (
    <aside
      aria-label="Advertisement Space"
      className={`w-full min-h-[90px] bg-slate-50 border border-dashed border-slate-300/90 rounded-lg flex flex-col items-center justify-center px-4 py-3 text-center select-none ${className}`}
    >
      <span className="text-[11px] font-medium tracking-wide text-slate-400">
        {slotLabel}
      </span>
      <span className="text-[11px] text-slate-400/80 mt-0.5">
        728 × 90 Responsive Ad Container · Fixed Height Reserved
      </span>
    </aside>
  );
};
