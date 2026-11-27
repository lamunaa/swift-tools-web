export type ViewId =
  | 'home'
  | 'word-counter'
  | 'case-converter'
  | 'image-compressor'
  | 'pdf-tools'
  | 'qr-generator'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms';

export type ToolCategory = 'all' | 'text' | 'media-pdf' | 'utilities';

export interface ToolMeta {
  id: Exclude<ViewId, 'home' | 'about' | 'contact' | 'privacy' | 'terms'>;
  title: string;
  shortTitle: string;
  category: Exclude<ToolCategory, 'all'>;
  categoryLabel: string;
  description: string;
  keywords: string[];
  processingNote: string;
}

export const TOOLS_CATALOG: ToolMeta[] = [
  {
    id: 'word-counter',
    title: 'Word & Character Counter',
    shortTitle: 'Word Counter',
    category: 'text',
    categoryLabel: 'Text Tools',
    description:
      'Count words, characters with and without spaces, sentences, paragraphs, reading time, and top 5 keyword density in real time.',
    keywords: ['word', 'character', 'counter', 'reading time', 'keyword', 'density', 'txt', 'seo'],
    processingNote: 'Instant text metrics',
  },
  {
    id: 'case-converter',
    title: 'Case Converter & Text Cleaner',
    shortTitle: 'Case Converter',
    category: 'text',
    categoryLabel: 'Text Tools',
    description:
      'Transform text between UPPERCASE, lowercase, Title Case, Sentence case, and alternating case while stripping extra spaces or line breaks.',
    keywords: ['case', 'uppercase', 'lowercase', 'title case', 'sentence', 'clean', 'spaces', 'line breaks', 'reverse'],
    processingNote: 'One-click formatting',
  },
  {
    id: 'image-compressor',
    title: 'Image Compressor & Format Converter',
    shortTitle: 'Image Compressor',
    category: 'media-pdf',
    categoryLabel: 'Image & PDF Tools',
    description:
      'Compress and convert JPG, PNG, and WebP images right in your browser with adjustable quality control and side-by-side size comparison.',
    keywords: ['image', 'compress', 'convert', 'jpg', 'jpeg', 'png', 'webp', 'reduce', 'optimize', 'canvas'],
    processingNote: 'HTML5 Canvas engine',
  },
  {
    id: 'pdf-tools',
    title: 'PDF Merger & Splitter',
    shortTitle: 'PDF Merger & Splitter',
    category: 'media-pdf',
    categoryLabel: 'Image & PDF Tools',
    description:
      'Combine multiple PDF documents in any order or extract specific page ranges locally without ever uploading sensitive files.',
    keywords: ['pdf', 'merge', 'combine', 'split', 'extract', 'pages', 'document'],
    processingNote: 'Local PDF assembly',
  },
  {
    id: 'qr-generator',
    title: 'Custom QR Code Generator',
    shortTitle: 'QR Generator',
    category: 'utilities',
    categoryLabel: 'QR & Utilities',
    description:
      'Create high-resolution static QR codes for URLs or plain text with custom foreground/background colors and instant PNG export.',
    keywords: ['qr', 'qr code', 'barcode', 'url', 'link', 'png', 'generator', 'print'],
    processingNote: 'Up to 1024px PNG',
  },
];

export const VIEW_SEO_META: Record<ViewId, { title: string; description: string }> = {
  home: {
    title: 'SwiftTools – Free Privacy-First File & Text Utilities',
    description:
      'Free, instant browser utilities for word counting, case conversion, image compression, PDF merging and splitting, and QR code generation. 100% client-side privacy.',
  },
  'word-counter': {
    title: 'Word & Character Counter + Keyword Density | SwiftTools',
    description:
      'Free real-time word counter, character counter, reading time estimator, and top 5 keyword density analyzer. Runs 100% privately in your browser.',
  },
  'case-converter': {
    title: 'Case Converter & Text Cleaner Online | SwiftTools',
    description:
      'Convert text to UPPERCASE, lowercase, Title Case, Sentence case, remove extra spaces or line breaks, and reverse text instantly in your browser.',
  },
  'image-compressor': {
    title: 'Image Compressor & WebP/JPG/PNG Converter | SwiftTools',
    description:
      'Compress and convert JPG, PNG, and WebP images locally using HTML5 Canvas. Compare original vs. compressed size with zero file uploads.',
  },
  'pdf-tools': {
    title: 'Private PDF Merger & Splitter Online | SwiftTools',
    description:
      'Merge multiple PDFs or extract specific page ranges 100% locally in your browser. Sensitive documents never leave your device.',
  },
  'qr-generator': {
    title: 'Custom QR Code Generator (256px–1024px PNG) | SwiftTools',
    description:
      'Generate custom-colored static QR codes for URLs and text at 256px, 512px, or 1024px resolution with instant PNG download.',
  },
  about: {
    title: 'About Us – Our Privacy-First Mission | SwiftTools',
    description:
      'Learn about SwiftTools, our mission to provide fast, completely free browser-based file and text utilities with zero server uploads.',
  },
  contact: {
    title: 'Contact Us – Support & Feedback | SwiftTools',
    description:
      'Get in touch with the SwiftTools team for feature suggestions, bug reports, or general inquiries at support@swifttools.com.',
  },
  privacy: {
    title: 'Privacy Policy & AdSense Disclosures | SwiftTools',
    description:
      'Read the SwiftTools Privacy Policy detailing 100% local client-side processing, Google AdSense cookies, and opt-out controls.',
  },
  terms: {
    title: 'Terms of Service | SwiftTools',
    description:
      'Review the SwiftTools Terms of Service, acceptable use guidelines, intellectual property notice, and service disclaimers.',
  },
};

export const CATEGORY_SEO_META: Record<ToolCategory, { title: string; description: string }> = {
  all: VIEW_SEO_META.home,
  text: {
    title: 'Free Online Text Tools – Word Counter & Case Converter | SwiftTools',
    description:
      'Analyze word counts, keyword density, and reading time or clean and convert text cases 100% locally in your browser with SwiftTools.',
  },
  'media-pdf': {
    title: 'Image Compressor & PDF Merger/Splitter Online | SwiftTools',
    description:
      'Compress JPG, PNG, and WebP images or merge and split sensitive PDF documents privately in your browser with zero server uploads.',
  },
  utilities: {
    title: 'QR Code & Browser Utilities Online | SwiftTools',
    description:
      'Create high-resolution static QR codes for URLs and text with custom colors and instant PNG export right in your browser.',
  },
};
