import React, { useEffect, useRef } from 'react';

export const ADSENSE_CLIENT_ID = 'ca-pub-1111786131997417';

/**
 * Keep disabled until Google AdSense approves the site, a Google-certified CMP
 * is configured for EEA/UK/Switzerland traffic (if serving personalized ads),
 * and real ad unit slot IDs are pasted into AD_SLOT_IDS below.
 */
export const ADS_ENABLED = false;

export type AdPlacementId =
  | 'home-after-categories'
  | 'category-after-grid'
  | 'tool-after-instructions'
  | 'guide-after-article';

/**
 * Replace empty strings with numeric AdSense data-ad-slot IDs after approval.
 */
export const AD_SLOT_IDS: Record<AdPlacementId, string> = {
  'home-after-categories': '',
  'category-after-grid': '',
  'tool-after-instructions': '',
  'guide-after-article': '',
};

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

interface AdSlotProps {
  placement: AdPlacementId;
  className?: string;
}

/**
 * Non-intrusive, responsive AdSense slot wrapper.
 * Renders null (no empty boxes, placeholders, fake ads, or layout shift) while
 * ADS_ENABLED is false or the placement has no real AdSense slot ID.
 */
export const AdSlot: React.FC<AdSlotProps> = ({ placement, className = '' }) => {
  const slotId = AD_SLOT_IDS[placement];
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!ADS_ENABLED || !slotId || initializedRef.current) return;
    initializedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad blocker or AdSense script not yet active; fail silently without breaking tools.
    }
  }, [slotId]);

  if (!ADS_ENABLED || !slotId) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={placement}
      className={`ad-slot no-print my-8 py-4 border-y border-slate-200/80 dark:border-slate-800/80 text-center overflow-hidden ${className}`}
    >
      <div className="text-[10px] font-medium uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2 select-none">
        Advertisement
      </div>
      <div className="min-h-[90px] sm:min-h-[100px] flex items-center justify-center">
        <ins
          className="adsbygoogle block w-full max-w-[970px]"
          data-ad-client={ADSENSE_CLIENT_ID}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
};
