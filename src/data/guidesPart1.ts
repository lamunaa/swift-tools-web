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
          'If you are building a PDF from photos, resize and compress the images before placing them into the document. After compressing any important PDF, always open the output locally and verify readability—especially fine print, signatures, and tables—before deleting or replacing the original.',
        ],
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Avoid these issues when shrinking documents for email or upload portals:'],
        bullets: [
          'Overwriting your only master copy with a rasterized version that can no longer be searched or highlighted.',
          'Lowering JPEG quality too aggressively on documents with small numbers, barcodes, or handwritten signatures.',
          'Running lossless optimization repeatedly expecting further reductions—stream cleanup converges after one pass.',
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
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Double-check page numbering before sharing split files:'],
        bullets: [
          'Confusing the printed page number inside a report footer with the actual PDF page index (cover pages and tables of contents shift numbers forward).',
          'Forgetting to check for duplicate or overlapping ranges such as 1-5, 4-8, which may repeat pages unintentionally.',
          'Leaving the original unedited filename on an extracted subset, making it unclear that pages were removed.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can I extract a single page from a 100-page PDF?',
        answer: 'Yes. Enter just that page number (e.g., 42) and download a clean 1-page PDF.',
      },
      {
        question: 'Does splitting a PDF remove form fields or change orientation?',
        answer: 'Structural page copying preserves each page’s dimensions, rotation, and visual content, though complex interactive signatures may be invalidated when a signed PDF is altered.',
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
        bullets: [
          'Resize oversized phone photos (e.g., 4000px wide) to 1600–2000px wide if the PDF only needs to be read on screen.',
          'Order the images carefully before clicking convert so page 1 is always your cover or summary.',
          'Review every page in your PDF viewer to confirm landscape photos were not squeezed awkwardly onto portrait pages.',
        ],
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Watch out for these formatting snags:'],
        bullets: [
          'Leaving raw 8 MB camera originals unresized, producing an unnecessarily huge PDF that email gateways reject.',
          'Mixing tall screenshots with wide photos on fixed portrait pages without checking the preview.',
          'Uploading photos that still contain unintended desk clutter, personal IDs in the background, or upside-down EXIF orientation.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Which image formats work best for PDF conversion?',
        answer: 'JPEG is compact for scanned documents and photos. PNG works well for screenshots with sharp text. WebP can also be embedded after browser conversion.',
      },
      {
        question: 'What is the difference between A4 and US Letter?',
        answer: 'A4 measures 210 × 297 mm (slightly taller and narrower). US Letter measures 8.5 × 11 inches (215.9 × 279.4 mm). Pick the paper size standard in the recipient’s country.',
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
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Small habits prevent confusion when returning to an archive months later:'],
        bullets: [
          'Rotating a page only inside a viewer’s temporary menu—the page will reopen sideways for everyone else unless rotation is saved into the PDF itself.',
          'Publishing client-facing PDFs without checking metadata fields that still hold an internal draft title or former author name.',
          'Deleting blank pages before confirming whether the document is meant for double-sided printing (duplex packets intentionally use blank backs).',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does viewing PDF metadata edit the file?',
        answer: 'No. Inspecting metadata is read-only unless you explicitly choose to strip fields and download a new copy.',
      },
      {
        question: 'Why does my page count look wrong in a multi-file audit?',
        answer: 'Encrypted PDFs or corrupted files cannot be counted without first unlocking or repairing them. Always check for error rows in batch audits.',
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
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Matching the wrong file type hurts both speed and appearance:'],
        bullets: [
          'Exporting full-resolution photographs as PNG, which often produces files 5× to 10× larger than WebP or JPEG with no visible benefit.',
          'Saving screenshots of crisp text or UI buttons as low-quality JPEG, which creates fuzzy halos ("ringing") around sharp edges.',
          'Re-saving the same JPEG repeatedly during editing—every lossy save discards a little more detail. Keep a lossless master copy while editing.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is WebP supported by all modern browsers?',
        answer: 'Yes. Current versions of Chrome, Safari, Firefox, and Edge all support WebP natively.',
      },
      {
        question: 'When should I use SVG instead of PNG or WebP?',
        answer: 'Use SVG for simple logos, geometric icons, and diagrams with flat colors. SVG scales infinitely without blurring and is usually only a few kilobytes.',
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
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Avoid slowing down pages or degrading key visuals:'],
        bullets: [
          'Leaving camera EXIF headers and embedded color thumbnails inside public blog images, adding unnecessary kilobytes and sometimes leaking GPS coordinates.',
          'Omitting explicit width and height attributes in HTML, which triggers layout shifts (CLS) while images load.',
          'Lazy-loading the main hero image above the fold—that delays Largest Contentful Paint (LCP) instead of speeding it up.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Should I aim for a specific file size target?',
        answer: 'As a general guideline, keep inline article images under 150 KB and main hero banners under 250–350 KB whenever possible.',
      },
      {
        question: 'Does converting PNG to WebP always save space?',
        answer: 'Almost always for photographs and complex gradients. For very tiny, simple icons, SVG or optimized PNG can occasionally be smaller—compare both outputs.',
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
        table: {
          headers: ['Example Asset', 'Best Format', 'Fallback Option'],
          rows: [
            ['Company logo or UI icon', 'SVG', 'Transparent PNG'],
            ['Product photo on a blog', 'WebP (80%)', 'JPEG (82%)'],
            ['Software screenshot with small text', 'PNG', 'Lossless WebP'],
            ['Email newsletter header', 'JPEG or PNG', 'JPEG (universal email clients)'],
          ],
        },
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Watch out for compatibility and bloat pitfalls:'],
        bullets: [
          'Sending WebP images to older desktop email clients or legacy printing services that still expect JPEG or PNG.',
          'Embedding huge raster photos inside an SVG wrapper—that keeps the large file size without making the photo vector-scalable.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why are PNG photos so much larger than JPEG photos?',
        answer: 'Lossless PNG preserves every tiny grain and sensor noise fluctuation in a photograph, whereas JPEG discards imperceptible variations.',
      },
      {
        question: 'Can I convert a JPEG logo into a true vector SVG automatically?',
        answer: 'Renaming or wrapping a JPEG inside SVG does not make it a vector. True SVG paths require either exporting from a vector design tool or redrawing the shapes.',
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
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Avoid these misunderstandings when preparing images for web or print:'],
        bullets: [
          'Changing the DPI label from 72 to 300 without increasing pixel dimensions—that does not add sharpness to a blurry photo.',
          'Measuring print quality in megapixels alone without dividing by the physical print inches (e.g., 3000 px ÷ 10 in = 300 DPI).',
          'Forgetting 2× displays on phones: a card displayed at 400 CSS pixels wide looks sharper on Retina screens with an 800 px asset.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can enlarging a small image add real missing detail?',
        answer: 'No. Upscaling a low-resolution photo via standard browser resizing interpolates pixels smoothly but cannot recover true detail that was never captured.',
      },
      {
        question: 'What DPI should I use for standard print flyers?',
        answer: 'Aim for 300 DPI at the final physical print size (for example, a 4 × 6 inch print needs 1200 × 1800 pixels). Large banners viewed from far away often print cleanly at 100–150 DPI.',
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
        bullets: [
          'Check the original dimensions and lock the aspect ratio before typing a new width or height.',
          'If you need a new shape (such as square 1:1 from landscape 16:9), crop around the subject first, then resize to target pixels.',
          'Save the resized output as a new file so your original master photo remains untouched.',
        ],
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Prevent warped visuals and blurry thumbnails:'],
        bullets: [
          'Turning off aspect-ratio lock to hit exact platform pixel dimensions—always crop or pad instead.',
          'Enlarging a tiny 300 px thumbnail up to 1920 px wide, which produces blocky or soft edges.',
          'Using transparent padding when exporting to JPEG—transparent margins turn solid black or white unless you choose a deliberate background color.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is the formula to keep aspect ratio when resizing?',
        answer: 'New Height = New Width × (Original Height ÷ Original Width).',
      },
      {
        question: 'When is Contain mode better than Cover mode?',
        answer: 'Use Contain mode for logos, book covers, charts, and screenshots where cropping even a few pixels would cut off text or important details.',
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
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Keep social graphics crisp across mobile and desktop apps:'],
        bullets: [
          'Placing headlines, logos, or URLs right at the top or bottom of a Story/Reel where app buttons and captions cover them.',
          'Re-uploading the same JPEG across multiple networks repeatedly—each platform recompresses uploaded files, amplifying artifacts.',
          'Using tiny font sizes on 1280 × 720 YouTube thumbnails that become unreadable when shrunk down inside mobile feed previews.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why does YouTube Channel Art need 2560 × 1440 pixels?',
        answer: 'Television screens display the full banner width, while mobile and desktop viewports crop to a centered horizontal safe area.',
      },
      {
        question: 'Should I export social images as PNG or JPG?',
        answer: 'Use high-quality PNG for graphics with flat colors, sharp text, or logos. Use JPG (around 88–92% quality) for full-bleed photography.',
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
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Keep counts accurate for academic or publishing submissions:'],
        bullets: [
          'Pasting headers, footnotes, or reference lists into a word counter when your assignment excludes bibliography text.',
          'Writing to the exact maximum word limit (e.g., 500/500 words) without checking the official submission portal’s counter.',
          'Assuming character count and word count scale identically—technical jargon inflates characters much faster than words.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Are contractions like "don’t" counted as one word or two?',
        answer: 'In standard English word counting, contractions count as one word.',
      },
      {
        question: 'How is reading time estimated from word count?',
        answer: 'Most web calculators divide total words by 200 WPM for silent reading and around 130 WPM for comfortable speaking aloud.',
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
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Do not chase a readability number at the expense of meaning:'],
        bullets: [
          'Removing accurate technical terms just to push a Flesch score up—define necessary terms briefly instead.',
          'Cutting every sentence to 6–8 words, which creates robotic, choppy prose.',
          'Relying on English readability formulas for non-English text where syllable heuristics do not apply.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is a higher Flesch score always better?',
        answer: 'Not necessarily. Technical documentation and legal notices require precise terms with more syllables. Match readability to your audience.',
      },
      {
        question: 'What does a Flesch-Kincaid Grade Level of 8 mean?',
        answer: 'It indicates sentence length and word complexity roughly comparable to US eighth-grade reading materials—a common clarity benchmark for general web writing.',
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
        table: {
          headers: ['Weak Headline', 'Clearer Alternative'],
          rows: [
            ['PDF Stuff You Should Know', 'How to Merge Multiple PDF Files Without Losing Quality'],
            ['Amazing Secret Speed Hack!!', 'How to Compress Images for Faster Websites'],
            ['json guide', 'What Is JSON? Syntax Rules, Data Types, and Examples'],
          ],
        },
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Avoid habits that weaken trust or search snippets:'],
        bullets: [
          'Mixing Title Case and Sentence case randomly across neighboring cards or subheadings.',
          'Stuffing repetitive keywords into a title until it reads unnaturally.',
          'Making promises in the headline that the article body does not actually answer.',
        ],
      },
    ],
    faqs: [
      {
        question: 'How long should an SEO page title be?',
        answer: 'Keep most page titles around 50–60 characters so search engines rarely truncate the ending.',
      },
      {
        question: 'Should URL slugs match the exact headline?',
        answer: 'Keep slugs shorter and descriptive by removing filler words and punctuation (for example, /how-to-compress-images).',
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
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Small surprises affect how your copy renders or bills:'],
        bullets: [
          'Assuming wide letters like "W" or "M" fit the same width as "i" or "l" in search results—Google crops titles by pixel width, not strictly character count.',
          'Counting visible characters without accounting for spaces, line breaks, and URLs.',
          'Pasting curly smart quotes or emojis into SMS alerts without realizing they can double or triple segment billing.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why does adding an emoji cut an SMS limit from 160 to 70 characters?',
        answer: 'Emojis switch SMS encoding from 7-bit GSM-7 to 16-bit UCS-2, halving the characters that fit inside one segment.',
      },
      {
        question: 'Do line breaks count as characters?',
        answer: 'Yes. Standard Unix line breaks (LF) count as 1 character; Windows line endings (CRLF) count as 2 characters in raw byte/character measurements.',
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
        bullets: [
          'Paste your raw list with one entry per line into the Duplicate Line Remover.',
          'Enable "Trim whitespace before comparing" to catch invisible spaces copied from spreadsheets or PDFs.',
          'Keep case-insensitive matching on for emails, domains, and SEO keyword lists; turn it on only for case-sensitive identifiers.',
          'Review the "Duplicates Removed" count and optionally sort the final list alphabetically in the Text Sorter.',
        ],
        codeExample: 'Input:\n  Alex@example.com\n  alex@example.com \n  sam@example.com\n\nOutput (trimmed, case-insensitive):\n  Alex@example.com\n  sam@example.com',
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Double-check before pasting cleaned lists back into production systems:'],
        bullets: [
          'Leaving case-sensitive mode enabled when deduplicating email addresses, which lets "User@Site.com" and "user@site.com" both survive.',
          'Removing blank lines blindly when blank lines intentionally separate grouped sections.',
          'Forgetting to keep a copy of the original raw list if you ever need to audit which entries appeared most often.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does deduplication preserve the first occurrence order?',
        answer: 'Yes. Keeping the first occurrence preserves natural order unless you explicitly turn on alphabetical sorting.',
      },
      {
        question: 'How do I remove duplicates from a comma-separated string?',
        answer: 'First replace commas (and optional spaces) with line breaks using Find and Replace (or enable Regex with \\n in the replacement field), then deduplicate the lines.',
      },
    ],
    relatedToolIds: ['duplicate-line-remover', 'text-sorter', 'text-cleaner', 'remove-extra-spaces'],
  },
];
