export type ToolCategoryId =
  | 'pdf'
  | 'image'
  | 'text'
  | 'developer'
  | 'calculator'
  | 'productivity';

export type AudienceId = 'students' | 'developers' | 'designers' | 'productivity';

export interface CategoryMeta {
  id: ToolCategoryId;
  slug: string;
  label: string;
  shortLabel: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export interface ToolMeta {
  id: string;
  name: string;
  shortName: string;
  category: ToolCategoryId;
  description: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  popular?: boolean;
  isNew?: boolean;
  audiences?: AudienceId[];
  relatedIds: string[];
  guideSlugs: string[];
  processingMode: 'local' | 'local-optional-camera';
  processingLabel: string;
}

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolExample {
  label: string;
  input: string;
  output: string;
  note?: string;
}

export interface ToolGuideContent {
  intro: string;
  steps: string[];
  examples: ToolExample[];
  supportedInfo: string[];
  limitations: string[];
  howItWorks: string;
  privacyNote: string;
  faqs: ToolFaq[];
}

export type GuideStatus = 'published' | 'draft' | 'needs-review';

export type GuideCategoryId = 'pdf' | 'image' | 'writing' | 'developer' | 'productivity';

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  codeExample?: string;
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface GuideArticle {
  slug: string;
  title: string;
  shortTitle: string;
  category: GuideCategoryId;
  categoryLabel: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  readingTime: string;
  status: GuideStatus;
  lastReviewed: string;
  featured?: boolean;
  keyTakeaways: string[];
  sections: GuideSection[];
  faqs: ToolFaq[];
  relatedToolIds: string[];
}

export type LegalPageId = 'about' | 'contact' | 'privacy' | 'terms' | 'disclaimer' | 'cookies';

export type AppRoute =
  | { type: 'home' }
  | { type: 'all-tools' }
  | { type: 'category'; categoryId: ToolCategoryId }
  | { type: 'tool'; toolId: string }
  | { type: 'guides' }
  | { type: 'guide'; slug: string }
  | { type: 'legal'; pageId: LegalPageId }
  | { type: 'not-found'; path: string };
