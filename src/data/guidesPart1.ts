import { GuideArticle } from '../types/platform';

export const GUIDES_PART_1: GuideArticle[] = [
  // PDF EDUCATION (5)
  {
    slug: 'how-to-merge-multiple-pdf-files',
    title: 'How to Merge Multiple PDF Files Without Losing Quality',
    shortTitle: 'Merge Multiple PDF Files',
    category: 'pdf',
    categoryLabel: 'PDF Education',
    summary: 'Combine contracts, receipts, or study packets into a single ordered PDF directly in your browser while preserving vector text and links.',
    seoTitle: 'How to Merge Multiple PDF Files Privately | SwiftTools Guides',
    seoDescription: 'Step-by-step guide to combining multiple PDF documents in order without uploading sensitive files or reducing text sharpness.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    featured: true,
    keyTakeaways: [
      'Local PDF merging keeps contracts, IDs, and tax statements off third-party servers.',
      'Copying pages structurally preserves selectable text, vector graphics, and embedded links.',
      'Check page counts and orientation before exporting a combined packet.',
    ],
    sections: [
      {
        heading: 'Why Order and Structure Matter',
        paragraphs: [
          'When combining several PDFs—such as a cover letter, resume, and portfolio, or a set of monthly invoices—the sequence of pages directly affects how easy the packet is to read. Before merging, decide whether you need a table of contents or cover page at the front and remove blank trailing pages.',
        ],
      },
      {
        heading: 'Step-by-Step Local Merging Workflow',
        paragraphs: [
          'Browser-based PDF libraries such as pdf-lib read each file’s page tree locally inside your device memory and copy page objects into a new PDF document.',
        ],
        bullets: [
          'Open the SwiftTools PDF Merger and select or drag in two or more unencrypted PDF files.',
          'Review each file’s name, file size, and detected page count in the queue.',
          'Use the Move Up / Move Down controls to set the final reading order.',
          'Click Merge & Download to save a single combined PDF immediately to your device.',
        ],
      },
      {
        heading: 'Common Pitfalls to Avoid',
        paragraphs: [
          'Avoid taking screenshots of PDF pages just to paste them into a single file. Rasterizing text turns crisp selectable fonts into blurry images and dramatically inflates file size. Also double-check whether any source file is password-protected—user-locked PDFs must be unlocked first.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does merging PDFs reduce font sharpness?',
        answer: 'No. Structural merging copies the original vector page definitions directly, so text remains crisp and searchable.',
      },
      {
        question: 'Can I mix portrait and landscape PDFs in one merged document?',
        answer: 'Yes. Each copied page retains its own width, height, and rotation metadata.',
      },
    ],
    relatedToolIds: ['pdf-merger', 'pdf-page-reorder', 'pdf-rotator', 'pdf-compressor'],
  },
  {
    slug: 'how-to-reduce-pdf-file-size',
    title: 'How to Reduce PDF File Size for Email and Web Uploads',
    shortTitle: 'Reduce PDF File Size',
    category: 'pdf',
    categoryLabel: 'PDF Education',
    summary: 'Learn why PDFs grow large and compare lossless structural cleanup versus image recompression strategies.',
    seoTitle: 'How to Reduce PDF File Size Effectively | SwiftTools Guides',
    seoDescription: 'Understand what inflates PDF files and how to shrink them using object stream optimization, metadata cleanup, or image downscaling.',
    readingTime: '5 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    featured: true,
    keyTakeaways: [
      'Embedded high-resolution scans and photos usually cause oversized PDFs.',
      'Lossless optimization keeps text searchable and crisp, though savings vary by source file.',
      'Rasterizing pages shrinks image-heavy scans further but makes text non-selectable.',
    ],
    sections: [
      {
        heading: 'What Makes a PDF Large?',
        paragraphs: [
          'A 100-page text report exported from a word processor may weigh under 500 KB, whereas a 4-page phone scan can easily exceed 15 MB. High-DPI photos, uncompressed embedded bitmaps, duplicate resources, and verbose metadata account for the majority of PDF bloat.',
        ],
      },
      {
        heading: 'Lossless Optimization vs. Raster Compression',
        paragraphs: [
          'Choosing the right compression mode depends on whether recipients need selectable text and vector sharpness.',
        ],
        table: {
          headers: ['Approach', 'Text Selectable?', 'Typical Savings', 'Best For'],
          rows: [
            ['Object streams + metadata strip', 'Yes', '0% – 30%', 'Contracts, invoices, digital reports'],
            ['Page rasterization (lower DPI + JPEG)', 'No (image-based)', '30% – 85%', 'Heavy photo scans, upload portals'],
          ],
        },
      },
      {
        heading: 'Practical Tips Before Compressing',
        paragraphs: [
          'If you are building a PDF from photos, resize and compress the images before placing them into the document. After compressing any important PDF, always open the output locally and verify readability before deleting the original.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why did lossless compression barely change my PDF size?',
        answer: 'Many modern PDFs are already saved with compressed streams. If the file contains mostly compressed JPEG scans, only lowering image resolution or quality reduces it further.',
      },
      {
        question: 'Will rasterized PDFs still allow text selection?',
        answer: 'No. Converting pages to compressed images removes selectable text layers, so keep your original master copy.',
      },
    ],
    relatedToolIds: ['pdf-compressor', 'image-compressor', 'image-to-pdf', 'pdf-metadata-viewer'],
  },
  {
    slug: 'how-to-split-a-pdf-document',
    title: 'How to Split a PDF Document into Selected Pages or Ranges',
    shortTitle: 'Split a PDF Document',
    category: 'pdf',
    categoryLabel: 'PDF Education',
    summary: 'Break large reports into clean chapters, pull out signed signature pages, or export every page individually.',
    seoTitle: 'How to Split a PDF Document Safely | SwiftTools Guides',
    seoDescription: 'Learn practical syntax and best practices for splitting PDFs into custom page ranges or individual single-page files.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Use comma-separated ranges such as 1-3, 5, 9-12 to isolate exact sections.',
      'Sharing only relevant pages reduces accidental over-disclosure of confidential appendices.',
      'Always verify the extracted page count before sending.',
    ],
    sections: [
      {
        heading: 'When to Split vs. Extract',
        paragraphs: [
          'Extracting pulls selected pages into a single compact PDF—ideal for sharing an executive summary or a signed contract page. Splitting every page outputs individual single-page PDFs so you can file receipts or forms separately.',
        ],
      },
      {
        heading: 'Using Page Range Syntax',
        paragraphs: [
          'Most document workflows rely on simple 1-based page numbers separated by hyphens and commas.',
        ],
        codeExample: '1-3, 5, 8-10   // Extracts pages 1, 2, 3, 5, 8, 9, and 10 in order',
      },
      {
        heading: 'Privacy Tip for Sensitive Packets',
        paragraphs: [
          'Before emailing a single certificate or invoice bundled inside a multi-page financial statement, extract strictly the page required so unrelated account details are never transmitted.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can I extract a single page from a 100-page PDF?',
        answer: 'Yes. Enter just that page number (e.g., 42) and download a clean 1-page PDF.',
      },
    ],
    relatedToolIds: ['pdf-splitter', 'pdf-page-extractor', 'pdf-page-counter', 'pdf-merger'],
  },
  {
    slug: 'how-to-convert-images-into-pdf',
    title: 'How to Convert Images into a Clean Printable PDF',
    shortTitle: 'Convert Images into PDF',
    category: 'pdf',
    categoryLabel: 'PDF Education',
    summary: 'Turn phone photos, receipts, and artwork scans into a properly sized A4 or US Letter PDF document.',
    seoTitle: 'How to Convert Images into PDF (A4, Letter & Fit) | SwiftTools Guides',
    seoDescription: 'Combine JPG, PNG, and WebP photos into a well-proportioned printable PDF with correct margins and orientation.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Choose A4 (210×297 mm) or US Letter (8.5×11 in) when the PDF will be printed.',
      'Use Fit-to-Image mode for digital portfolios so no white borders appear.',
      'Compress large photos first if you need to meet strict email attachment limits.',
    ],
    sections: [
      {
        heading: 'Selecting the Right Page Size',
        paragraphs: [
          'Digital receipts and slides often look best in Fit-to-Image mode, which sizes each PDF page to match the image’s natural aspect ratio. For official applications or office printing, pick A4 (standard outside North America) or US Letter (standard in the US and Canada) with comfortable margins.',
        ],
      },
      {
        heading: 'Preparing Photos Before Conversion',
        paragraphs: [
          'Crop out distracting desk edges and confirm upright orientation before generating your PDF. Converting upright, well-cropped images produces sharper, more professional packets and saves ink if printed.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Which image formats work best for PDF conversion?',
        answer: 'JPEG is compact for scanned documents and photos. PNG works well for screenshots with sharp text. WebP can also be embedded after browser conversion.',
      },
    ],
    relatedToolIds: ['image-to-pdf', 'image-cropper', 'image-compressor', 'pdf-to-image'],
  },
  {
    slug: 'how-to-organize-pdf-documents',
    title: 'How to Organize, Rotate, and Audit PDF Documents',
    shortTitle: 'Organize PDF Documents',
    category: 'pdf',
    categoryLabel: 'PDF Education',
    summary: 'Keep multi-page archives tidy by fixing sideways scans, reordering pages, inspecting metadata, and counting batch pages.',
    seoTitle: 'How to Organize PDF Documents Efficiently | SwiftTools Guides',
    seoDescription: 'Practical checklist for rotating sideways pages, rearranging packets, checking hidden PDF metadata, and auditing batch page counts.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Permanent rotation writes the orientation into the PDF page dictionary rather than relying on viewer memory.',
      'Always inspect metadata before publishing public PDFs to catch unintended author names or drafts.',
      'Consistent filenames (YYYY-MM-DD-description.pdf) speed up long-term searching.',
    ],
    sections: [
      {
        heading: 'A Clean Four-Step PDF Cleanup Routine',
        paragraphs: [
          'When collecting scans from multiple senders, documents frequently arrive sideways, out of order, or stamped with generic names like scan001.pdf. A quick local audit solves all four issues.',
        ],
        bullets: [
          'Rotate sideways or upside-down pages permanently in the PDF Rotation tool.',
          'Reorder chapters and delete blank pages visually with PDF Page Reordering.',
          'Check Title, Author, and Subject fields using the PDF Metadata Viewer.',
          'Rename files consistently with ISO dates (e.g., 2026-12-invoice-104.pdf).',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does viewing PDF metadata edit the file?',
        answer: 'No. Inspecting metadata is read-only unless you explicitly choose to strip fields and download a new copy.',
      },
    ],
    relatedToolIds: ['pdf-page-reorder', 'pdf-rotator', 'pdf-page-counter', 'pdf-metadata-viewer'],
  },

  // IMAGE EDUCATION (6)
  {
    slug: 'jpg-vs-png-vs-webp-explained',
    title: 'JPG vs PNG vs WebP Explained: Clear Format Comparison',
    shortTitle: 'JPG vs PNG vs WebP',
    category: 'image',
    categoryLabel: 'Image Education',
    summary: 'Understand lossy vs. lossless compression, transparency support, and real-world file size trade-offs.',
    seoTitle: 'JPG vs PNG vs WebP Explained | SwiftTools Guides',
    seoDescription: 'Compare JPEG, PNG, and WebP side by side across compression, transparency, browser support, and ideal use cases.',
    readingTime: '5 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    featured: true,
    keyTakeaways: [
      'WebP typically cuts photo weight by 25–35% versus JPEG with similar perceived detail.',
      'Use PNG for crisp logos, UI screenshots, and sharp typography.',
      'Use JPEG when sending photos to legacy systems that lack WebP support.',
    ],
    sections: [
      {
        heading: 'Side-by-Side Technical Comparison',
        paragraphs: [
          'Every image format optimizes for a different kind of visual data. Matching content type to codec produces smaller pages without visible blur.',
        ],
        table: {
          headers: ['Format', 'Compression', 'Alpha Transparency', 'Best Suited For'],
          rows: [
            ['WebP', 'Lossy & Lossless', 'Yes', 'Modern websites, blogs, hero banners, product cards'],
            ['JPEG (JPG)', 'Lossy', 'No', 'Photography, email attachments, legacy CMS tools'],
            ['PNG', 'Lossless', 'Yes', 'UI screenshots, line art, logos, exact text graphics'],
          ],
        },
      },
      {
        heading: 'What Happens When Converting Transparency to JPEG?',
        paragraphs: [
          'Because JPEG cannot store an alpha transparency channel, transparent pixels must be flattened onto a solid background color—typically white. If your design sits on a dark banner, keep it as PNG or WebP.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is WebP supported by all modern browsers?',
        answer: 'Yes. Current versions of Chrome, Safari, Firefox, and Edge all support WebP natively.',
      },
    ],
    relatedToolIds: ['image-format-converter', 'image-compressor', 'image-to-base64'],
  },
  {
    slug: 'how-to-compress-images-for-websites',
    title: 'How to Compress Images for Faster Websites & Core Web Vitals',
    shortTitle: 'Compress Images for Web',
    category: 'image',
    categoryLabel: 'Image Education',
    summary: 'Shrink oversized hero banners and thumbnails to speed up Largest Contentful Paint (LCP) without blurry artifacts.',
    seoTitle: 'How to Compress Images for Websites | SwiftTools Guides',
    seoDescription: 'Practical image optimization checklist covering dimensions, WebP conversion, quality sliders, and metadata stripping.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Resize images to their actual displayed width before adjusting compression quality.',
      'A quality setting of 75%–85% in WebP or JPEG is usually visually indistinguishable from 100%.',
      'Stripping EXIF metadata removes unnecessary camera bytes and protects privacy.',
    ],
    sections: [
      {
        heading: 'Step 1: Resize First, Compress Second',
        paragraphs: [
          'Uploading a 4000px-wide camera photo into a 800px article container forces browsers to download 25× more pixels than they draw. Resize the pixel width to match 1× or 2× the rendered layout container before exporting.',
        ],
      },
      {
        heading: 'Step 2: Pick a Balanced Quality Setting',
        paragraphs: [
          'Dropping quality from 100% to 80% often cuts file weight in half while keeping photographs crisp. Test lower settings (60%–70%) for subtle background textures, and inspect sharp text or faces closely for ringing artifacts.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Should I aim for a specific file size target?',
        answer: 'As a general guideline, keep inline article images under 150 KB and main hero banners under 250–350 KB whenever possible.',
      },
    ],
    relatedToolIds: ['image-compressor', 'image-resizer', 'image-metadata-remover', 'data-storage-converter'],
  },
  {
    slug: 'how-to-choose-the-correct-image-format',
    title: 'How to Choose the Correct Image Format Every Time',
    shortTitle: 'Choose Image Format',
    category: 'image',
    categoryLabel: 'Image Education',
    summary: 'A fast decision framework covering SVG, PNG, JPEG, and WebP for web, print, and social sharing.',
    seoTitle: 'How to Choose the Correct Image Format | SwiftTools Guides',
    seoDescription: 'Quick flowchart rules for picking between SVG, PNG, WebP, and JPEG across websites, apps, print, and email.',
    readingTime: '3 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Vectors like icons and simple logos belong in SVG.',
      'Raster screenshots with flat UI text belong in PNG or lossless WebP.',
      'Rich photographs belong in WebP for the web or JPEG for wide compatibility.',
    ],
    sections: [
      {
        heading: 'Simple Three-Question Decision Guide',
        paragraphs: [
          'Ask yourself three quick questions before saving any visual asset:',
        ],
        bullets: [
          'Is it geometric artwork (logo, icon, diagram)? Use SVG so it stays infinitely sharp at any size.',
          'Does it contain crisp interface text or require exact pixels? Use PNG or lossless WebP.',
          'Is it a real photograph with natural gradients? Use WebP (web) or JPEG (email/print).',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why are PNG photos so much larger than JPEG photos?',
        answer: 'Lossless PNG preserves every tiny grain and sensor noise fluctuation in a photograph, whereas JPEG discards imperceptible variations.',
      },
    ],
    relatedToolIds: ['image-format-converter', 'favicon-generator', 'color-palette-generator'],
  },
  {
    slug: 'understanding-image-resolution',
    title: 'Understanding Image Resolution, Pixels, DPI, and Aspect Ratio',
    shortTitle: 'Understanding Image Resolution',
    category: 'image',
    categoryLabel: 'Image Education',
    summary: 'Demystify pixel dimensions, megapixels, Retina 2× assets, and why DPI only applies when printing physically.',
    seoTitle: 'Understanding Image Resolution, Pixels & DPI | SwiftTools Guides',
    seoDescription: 'Clear explanation of pixel dimensions, aspect ratios, megapixels, screen density, and print DPI.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Screens measure image sharpness in pixels (e.g., 1920 × 1080), not DPI.',
      'DPI (dots per inch) determines how large those pixels print on physical paper.',
      '2× assets ensure sharp icons and headers on high-density mobile and laptop displays.',
    ],
    sections: [
      {
        heading: 'Pixels vs. Physical Print Size',
        paragraphs: [
          'A 1200 × 1200 pixel image displays identically on a website regardless of whether its metadata says 72 DPI or 300 DPI. On paper, however, printing 1200 pixels at 300 DPI produces a crisp 4-inch square (1200 ÷ 300 = 4 in).',
        ],
      },
      {
        heading: 'What Is Aspect Ratio?',
        paragraphs: [
          'Aspect ratio is the proportional relationship between width and height, such as 16:9 for YouTube thumbnails or 1:1 for square avatars. Changing width and height independently without respecting aspect ratio stretches or squashes subjects.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can enlarging a small image add real missing detail?',
        answer: 'No. Upscaling a low-resolution photo via standard browser resizing interpolates pixels smoothly but cannot recover true detail that was never captured.',
      },
    ],
    relatedToolIds: ['image-metadata-viewer', 'image-resizer', 'ratio-calculator', 'favicon-generator'],
  },
  {
    slug: 'how-to-resize-images-without-distortion',
    title: 'How to Resize Images Without Distortion or Cropping Mistakes',
    shortTitle: 'Resize Without Distortion',
    category: 'image',
    categoryLabel: 'Image Education',
    summary: 'Keep faces, logos, and products properly proportioned using aspect ratio locking and smart crop workflows.',
    seoTitle: 'How to Resize Images Without Distortion | SwiftTools Guides',
    seoDescription: 'Avoid stretched photos by learning aspect-ratio locking, proportional scaling, and crop-then-resize workflows.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Always lock the aspect ratio when changing width or height by hand.',
      'If the destination requires a different shape (e.g., 16:9 from 4:3), crop first instead of stretching.',
      'Use Contain mode with background padding when nothing may be clipped.',
    ],
    sections: [
      {
        heading: 'Why Stretching Happens',
        paragraphs: [
          'Forcing a 1600 × 1200 (4:3) photograph directly into a 1280 × 720 (16:9) rectangle compresses the image vertically by 25%. Faces appear wider and circles flatten into ovals.',
        ],
      },
      {
        heading: 'The Safe Crop-or-Pad Strategy',
        paragraphs: [
          'Use Cover/Crop mode when you can afford to trim outer edges for a full-bleed banner. Use Contain/Pad mode for product photos or logos where every pixel of the subject must remain visible.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is the formula to keep aspect ratio when resizing?',
        answer: 'New Height = New Width × (Original Height ÷ Original Width).',
      },
    ],
    relatedToolIds: ['image-resizer', 'image-cropper', 'social-media-resizer', 'ratio-calculator'],
  },
  {
    slug: 'social-media-image-dimensions-explained',
    title: 'Social Media Image Dimensions Guide (2026 Reference)',
    shortTitle: 'Social Media Image Sizes',
    category: 'image',
    categoryLabel: 'Image Education',
    summary: 'Common recommended pixel dimensions and aspect ratios for Instagram, YouTube, Facebook, LinkedIn, and Pinterest.',
    seoTitle: 'Social Media Image Dimensions Explained | SwiftTools Guides',
    seoDescription: 'Quick reference table of Instagram, YouTube, Facebook, LinkedIn, and Pinterest pixel dimensions and aspect ratios.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Using exact preset dimensions prevents awkward automatic cropping in mobile feeds.',
      'Keep key headlines centered inside safe zones for Stories and YouTube Channel Art.',
    ],
    sections: [
      {
        heading: 'Standard Platform Dimensions',
        paragraphs: [
          'Platforms periodically adjust interface chrome, so keeping critical text clear of outer edges ensures reliable framing across phones, tablets, and desktops.',
        ],
        table: {
          headers: ['Platform Format', 'Pixels (W × H)', 'Aspect Ratio'],
          rows: [
            ['Instagram Square Post', '1080 × 1080', '1:1'],
            ['Instagram Story / Reel Cover', '1080 × 1920', '9:16'],
            ['YouTube Thumbnail', '1280 × 720', '16:9'],
            ['YouTube Channel Art', '2560 × 1440', '16:9'],
            ['Facebook Shared Image', '1200 × 630', '1.91:1'],
            ['LinkedIn Post Image', '1200 × 627', '1.91:1'],
            ['Pinterest Pin', '1000 × 1500', '2:3'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'Why does YouTube Channel Art need 2560 × 1440 pixels?',
        answer: 'Television screens display the full banner width, while mobile and desktop viewports crop to a centered horizontal safe area.',
      },
    ],
    relatedToolIds: ['social-media-resizer', 'image-cropper', 'image-compressor'],
  },

  // WRITING EDUCATION (5)
  {
    slug: 'how-to-calculate-word-count',
    title: 'How Word Count Is Calculated (and Why Tools Differ Slightly)',
    shortTitle: 'How to Calculate Word Count',
    category: 'writing',
    categoryLabel: 'Writing Education',
    summary: 'Learn how whitespace splitting, hyphenated words, numbers, and punctuation affect word counts across editors.',
    seoTitle: 'How Word Count Is Calculated | SwiftTools Guides',
    seoDescription: 'Understand how editors count words, hyphens, contractions, and reading time, and why counts can vary by 1–2%.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Most tools split on whitespace runs, counting hyphenated phrases as one word.',
      'Reading time estimates commonly use 200–250 words per minute for silent adult reading.',
      'Always compare against the target editor when submitting strict academic word limits.',
    ],
    sections: [
      {
        heading: 'Core Counting Rules',
        paragraphs: [
          'A standard browser word counter trims leading/trailing whitespace and divides the remaining text wherever one or more spaces, tabs, or line breaks appear. Tokens containing letters or numbers count as one word.',
        ],
      },
      {
        heading: 'Why Two Editors Sometimes Disagree',
        paragraphs: [
          'Em-dashes without spaces (word—word), URLs, bullet symbols, and standalone numbers may be treated differently between Microsoft Word, Google Docs, and Markdown processors. For strict deadlines, stay 2–3% comfortably inside the limit.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Are contractions like "don’t" counted as one word or two?',
        answer: 'In standard English word counting, contractions count as one word.',
      },
    ],
    relatedToolIds: ['word-counter', 'reading-time-calculator', 'text-statistics-analyzer'],
  },
  {
    slug: 'how-to-improve-text-readability',
    title: 'How to Improve Text Readability Without Dumbing It Down',
    shortTitle: 'Improve Text Readability',
    category: 'writing',
    categoryLabel: 'Writing Education',
    summary: 'Use Flesch Reading Ease, sentence variety, active voice, and clear formatting to help readers scan complex topics faster.',
    seoTitle: 'How to Improve Text Readability | SwiftTools Guides',
    seoDescription: 'Actionable editing tips to shorten dense sentences, interpret Flesch-Kincaid scores, and improve clarity.',
    readingTime: '5 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    featured: true,
    keyTakeaways: [
      'Aim for an average sentence length around 15–20 words for web articles.',
      'Replace nested jargon with concrete everyday verbs when possible.',
      'Readability formulas measure sentence and syllable complexity—not factual quality.',
    ],
    sections: [
      {
        heading: 'Understanding Flesch Reading Ease',
        paragraphs: [
          'Flesch Reading Ease scores typically range from 0 (very dense academic prose) to 100 (very easy to read). Scores around 60–70 work well for broad web audiences, manuals, and educational guides.',
        ],
      },
      {
        heading: 'Five Practical Editing Habits',
        paragraphs: ['Apply these checks during your final pass:'],
        bullets: [
          'Split sentences containing three or more stacked commas into two clear sentences.',
          'Break paragraphs longer than 4 lines on desktop screens.',
          'Use descriptive subheadings so scanners can locate exact answers.',
          'Prefer active verbs ("The tool calculates") over passive phrasing ("Calculations are performed by").',
          'Check sentence variation—mix short punchy statements with medium explanatory ones.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is a higher Flesch score always better?',
        answer: 'Not necessarily. Technical documentation and legal notices require precise terms with more syllables. Match readability to your audience.',
      },
    ],
    relatedToolIds: ['readability-calculator', 'sentence-counter', 'word-counter'],
  },
  {
    slug: 'how-to-write-better-headlines',
    title: 'How to Write Clear, Scannable Headlines (Title Case vs Sentence Case)',
    shortTitle: 'Write Better Headlines',
    category: 'writing',
    categoryLabel: 'Writing Education',
    summary: 'Craft honest, specific headlines that match reader intent and apply capitalization rules consistently.',
    seoTitle: 'How to Write Better Headlines | SwiftTools Guides',
    seoDescription: 'Practical rules for writing clear SEO headlines, avoiding clickbait, and choosing Title Case vs. Sentence case.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Front-load the core topic or benefit in the first 50–60 characters.',
      'Title Case suits editorial headers; Sentence case suits modern UI labels and subheadings.',
      'Keep headlines faithful to the actual content on the page.',
    ],
    sections: [
      {
        heading: 'Clarity Beats Cleverness',
        paragraphs: [
          'Readers in search results scan headlines in under a second. Specific titles like "How to Compress WebP Images Without Blur" outperform vague puns because they immediately answer what the page delivers.',
        ],
      },
      {
        heading: 'Capitalization Consistency',
        paragraphs: [
          'Under AP/Chicago Title Case guidelines, capitalize the first word, last word, and principal nouns/verbs/adjectives while leaving short articles and prepositions (a, an, the, of, in, to, for) lowercase unless they open or close the title.',
        ],
      },
    ],
    faqs: [
      {
        question: 'How long should an SEO page title be?',
        answer: 'Keep most page titles around 50–60 characters so search engines rarely truncate the ending.',
      },
    ],
    relatedToolIds: ['case-converter', 'slug-generator', 'character-counter', 'text-case-templates'],
  },
  {
    slug: 'understanding-character-limits',
    title: 'Understanding Character Limits for SEO, Social Media, and SMS',
    shortTitle: 'Character Limits Guide',
    category: 'writing',
    categoryLabel: 'Writing Education',
    summary: 'Reference thresholds for Google title tags, meta descriptions, X, Instagram, LinkedIn, and classic SMS messages.',
    seoTitle: 'Understanding Character Limits for Web & Social | SwiftTools Guides',
    seoDescription: 'Complete reference of character limits across Google search snippets, X, Instagram, LinkedIn, and SMS segments.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Google truncates by pixel width (~580px titles, ~920px descriptions), not strictly character count.',
      'Place hooks inside the first 125 characters on Instagram and 140–210 on LinkedIn.',
    ],
    sections: [
      {
        heading: 'Quick Character Limit Reference',
        paragraphs: ['Always check character count including spaces before publishing:'],
        table: {
          headers: ['Platform / Context', 'Limit', 'Visible Sweet Spot'],
          rows: [
            ['Google Title Tag', '~580–600 px', '50–60 characters'],
            ['Google Meta Description', '~920 px', '120–155 characters'],
            ['X Standard Post', '280 chars', '70–110 characters'],
            ['Instagram Bio / Caption', '150 / 2,200 chars', 'First 125 caption chars'],
            ['LinkedIn Feed Update', '3,000 chars', 'First 140–210 chars'],
            ['Single GSM-7 SMS', '160 chars', '160 chars (70 with emojis)'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'Why does adding an emoji cut an SMS limit from 160 to 70 characters?',
        answer: 'Emojis switch SMS encoding from 7-bit GSM-7 to 16-bit UCS-2, halving the characters that fit inside one segment.',
      },
    ],
    relatedToolIds: ['character-counter', 'word-counter', 'slug-generator'],
  },
  {
    slug: 'how-to-remove-duplicate-lines-from-text',
    title: 'How to Remove Duplicate Lines and Clean Messy Lists',
    shortTitle: 'Remove Duplicate Lines',
    category: 'writing',
    categoryLabel: 'Writing Education',
    summary: 'Deduplicate email lists, URL logs, keywords, or copied spreadsheet columns reliably.',
    seoTitle: 'How to Remove Duplicate Lines from Text | SwiftTools Guides',
    seoDescription: 'Clean raw lists quickly by trimming hidden whitespace, deduplicating case-insensitively, and sorting alphabetically.',
    readingTime: '3 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Invisible trailing spaces make identical lines appear distinct—always trim first.',
      'Use case-insensitive comparison for email addresses and keywords.',
    ],
    sections: [
      {
        heading: 'Clean Order of Operations',
        paragraphs: [
          'Before checking for duplicates, normalize line endings and trim leading/trailing spaces so "apple " and "apple" match properly. Then toggle case-sensitivity depending on whether exact casing matters (e.g., Unix file paths vs. email lists).',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does deduplication preserve the first occurrence order?',
        answer: 'Yes. Keeping the first occurrence preserves natural order unless you explicitly turn on alphabetical sorting.',
      },
    ],
    relatedToolIds: ['duplicate-line-remover', 'text-sorter', 'text-cleaner', 'remove-extra-spaces'],
  },
];
