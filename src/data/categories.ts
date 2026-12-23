import { CategoryMeta, LegalPageId, ToolCategoryId } from '../types/platform';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'pdf',
    slug: 'pdf-tools',
    label: 'PDF & Document Tools',
    shortLabel: 'PDF Tools',
    description:
      'Merge, split, compress, rotate, reorder, convert, inspect, and count PDF pages right inside your browser with zero server uploads.',
    seoTitle: 'Free Online PDF & Document Tools – Merge, Split & Convert | SwiftTools',
    seoDescription:
      'Combine, split, compress, rotate, reorder, extract pages, inspect metadata, and convert PDFs to or from images locally in your browser.',
  },
  {
    id: 'image',
    slug: 'image-tools',
    label: 'Image & Design Tools',
    shortLabel: 'Image Tools',
    description:
      'Compress, resize, crop, convert, watermark, strip metadata, sample colors, extract palettes, and generate favicons or social graphics.',
    seoTitle: 'Free Online Image & Design Tools – Compress, Resize & Crop | SwiftTools',
    seoDescription:
      'Optimize JPG, PNG, and WebP images, crop, resize for social media, pick colors, remove EXIF metadata, add watermarks, and create favicons locally.',
  },
  {
    id: 'text',
    slug: 'text-tools',
    label: 'Text & Writing Tools',
    shortLabel: 'Text Tools',
    description:
      'Count words, measure readability, analyze keyword density, convert cases, compare diffs, remove duplicates, sort lines, and generate slugs.',
    seoTitle: 'Free Online Text & Writing Tools – Counter, Diff & Cleaner | SwiftTools',
    seoDescription:
      'Real-time word counter, character limits, readability calculator, case converter, diff checker, duplicate line remover, and slug generator.',
  },
  {
    id: 'developer',
    slug: 'developer-tools',
    label: 'Developer Tools',
    shortLabel: 'Dev Tools',
    description:
      'Format, validate, and minify JSON, HTML, CSS, JS, and SQL. Encode Base64/URL/entities, generate UUIDs and hashes, test regex, and decode JWTs.',
    seoTitle: 'Free Online Developer Tools – JSON, Regex, Hash & JWT | SwiftTools',
    seoDescription:
      'Format and validate JSON, HTML, CSS, JS, and SQL; encode/decode Base64 and URLs; test regex; generate UUIDs and SHA hashes; decode JWT tokens locally.',
  },
  {
    id: 'calculator',
    slug: 'calculators',
    label: 'Calculators & Converters',
    shortLabel: 'Calculators',
    description:
      'Accurate finance, date, math, health, time zone, and unit converters with clear formulas, worked examples, and instant validation.',
    seoTitle: 'Free Online Calculators & Unit Converters | SwiftTools',
    seoDescription:
      'Percentage, discount, profit margin, sales tax, age, date, BMI, and unit converters for length, weight, temperature, storage, speed, area, volume, and time zones.',
  },
  {
    id: 'productivity',
    slug: 'productivity-tools',
    label: 'Productivity & Generators',
    shortLabel: 'Productivity',
    description:
      'Generate and scan QR codes, build PDF invoices and receipts, check password strength, manage checklists, daily/study planners, and meeting notes.',
    seoTitle: 'Free Online Productivity Tools – QR, Invoice & Planners | SwiftTools',
    seoDescription:
      'Create custom QR codes, scan QR images, generate printable PDF invoices and receipts, check password strength, and organize daily or study plans locally.',
  },
];

export const CATEGORY_MAP: Record<ToolCategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  },
  {} as Record<ToolCategoryId, CategoryMeta>
);

export const CATEGORY_BY_SLUG: Record<string, CategoryMeta> = CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.slug] = cat;
    return acc;
  },
  {} as Record<string, CategoryMeta>
);

export const LEGAL_META: Record<LegalPageId, { title: string; seoTitle: string; seoDescription: string }> = {
  about: {
    title: 'About Us',
    seoTitle: 'About SwiftTools – Mission, Architecture & Transparency',
    seoDescription:
      'Learn why SwiftTools builds free, fast, privacy-conscious browser utilities for students, developers, designers, creators, and small businesses.',
  },
  contact: {
    title: 'Contact Us',
    seoTitle: 'Contact SwiftTools – Support, Bug Reports & Suggestions',
    seoDescription:
      'Reach the SwiftTools team for support, corrections, privacy inquiries, or new tool requests at swifttools.support@gmail.com.',
  },
  privacy: {
    title: 'Privacy Policy',
    seoTitle: 'Privacy Policy – Local Processing & Data Practices | SwiftTools',
    seoDescription:
      'Understand how SwiftTools processes files locally in your browser, handles localStorage preferences, and discloses Google AdSense cookies.',
  },
  terms: {
    title: 'Terms of Service',
    seoTitle: 'Terms of Service | SwiftTools',
    seoDescription:
      'Read SwiftTools Terms of Service covering acceptable use, ownership of generated outputs, disclaimers, and limitation of liability.',
  },
  disclaimer: {
    title: 'Disclaimer',
    seoTitle: 'Disclaimer – Accuracy, Health & Security Notices | SwiftTools',
    seoDescription:
      'Important disclaimers covering informational calculators (including BMI), JWT signature verification limits, and local file backup guidance.',
  },
  cookies: {
    title: 'Cookie Information',
    seoTitle: 'Cookie Information & Local Storage Controls | SwiftTools',
    seoDescription:
      'See exactly what browser localStorage keys and third-party advertising cookies SwiftTools may use, and update your preferences anytime.',
  },
};
