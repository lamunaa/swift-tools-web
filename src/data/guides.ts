import { GuideArticle, GuideCategoryId } from '../types/platform';
import { GUIDES_PART_1 } from './guidesPart1';
import { GUIDES_PART_2 } from './guidesPart2';

export const ALL_GUIDES: GuideArticle[] = [...GUIDES_PART_1, ...GUIDES_PART_2];

// Editorial gate: only published articles are surfaced publicly on the Guides center & sitemap.
// Articles can be toggled to 'draft' or 'needs-review' here before publication.
export const PUBLISHED_GUIDES: GuideArticle[] = ALL_GUIDES.filter((g) => g.status === 'published');

export const GUIDE_MAP: Record<string, GuideArticle> = ALL_GUIDES.reduce(
  (acc, g) => {
    acc[g.slug] = g;
    return acc;
  },
  {} as Record<string, GuideArticle>
);

export const GUIDE_CATEGORIES: { id: GuideCategoryId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Guides' },
  { id: 'pdf', label: 'PDF Education' },
  { id: 'image', label: 'Image Education' },
  { id: 'writing', label: 'Writing Education' },
  { id: 'developer', label: 'Developer Education' },
  { id: 'productivity', label: 'Productivity' },
];
