import { ToolGuideContent } from '../types/platform';

export const TOOL_LANDING_A: Record<string, ToolGuideContent> = {
  // === PDF & DOCUMENT TOOLS ===
  'pdf-merger': {
    intro: 'Combine multiple PDF contracts, lecture slides, or monthly receipts into one clean, ordered PDF document without uploading private records to external servers.',
    steps: [
      'Select or drag two or more unencrypted PDF files into the merge queue.',
      'Review each file’s page count and size, then move items up or down to set the exact final order.',
      'Click Merge & Download to assemble the combined PDF inside your browser memory.',
    ],
    examples: [
      { label: 'Job Application Packet', input: 'resume.pdf (2 pages) + cover-letter.pdf (1 page) + portfolio.pdf (4 pages)', output: 'Single 7-page application PDF preserving clickable links and vector fonts.' },
    ],
    supportedInfo: ['Standard unencrypted .pdf files', 'Mixed portrait & landscape pages', 'Preserves vector fonts, images, and annotations'],
    limitations: ['Password-locked PDFs requiring a user password cannot be read locally until unlocked.', 'Very large multi-hundred-MB files depend on available browser RAM.'],
    howItWorks: 'SwiftTools parses each PDF page tree locally with pdf-lib and copies page references directly into a fresh PDF container—zero rasterization and zero server upload.',
    privacyNote: 'Your PDFs stay entirely inside your current browser tab memory and are never transmitted over the network.',
    faqs: [
      { question: 'Will merging PDFs lower text or image quality?', answer: 'No. Pages are copied structurally without re-encoding, so fonts and graphics stay identical to the originals.' },
      { question: 'Is there a limit on how many PDFs I can combine?', answer: 'There is no artificial count limit; practical capacity depends on your device memory.' },
    ],
  },
  'pdf-splitter': {
    intro: 'Divide a bulky PDF report into custom page ranges or export every single page as its own standalone PDF file right inside your browser.',
    steps: [
      'Upload a single PDF document to inspect its total page count.',
      'Choose Range mode (e.g., 1-3, 5) or Split All Pages mode.',
      'Click Download to save your extracted PDF(s) directly to your device.',
    ],
    examples: [
      { label: 'Extract Quarterly Summary', input: 'annual-report.pdf (42 pages), range: "1-2, 40-42"', output: 'Compact 5-page PDF containing only the executive summary and appendix.' },
    ],
    supportedInfo: ['Single range extraction (1-3, 5)', 'Split every page into individual PDFs', 'Instant page count validation'],
    limitations: ['Encrypted user-password PDFs must be unlocked before splitting.', 'Split All downloads individual files directly (large 100+ page docs may trigger browser multi-download prompts).'],
    howItWorks: 'Using pdf-lib in browser memory, SwiftTools validates your requested 1-based page indices, creates new PDFDocument containers, and copies only the selected pages.',
    privacyNote: 'Sensitive financial statements, IDs, and legal contracts never leave your device.',
    faqs: [
      { question: 'Can I extract pages out of order?', answer: 'Yes. Entering "5, 1-2" places page 5 first followed by pages 1 and 2.' },
      { question: 'Are bookmarks preserved when splitting?', answer: 'Page content, links, and fonts are preserved; outline/bookmark trees are not rebuilt.' },
    ],
  },
  'pdf-compressor': {
    intro: 'Reduce oversized PDFs for email attachments and upload portals using either lossless structural optimization or optional image-based page recompression.',
    steps: [
      'Upload your PDF document to inspect its original byte size and page count.',
      'Pick Lossless Structure Optimization (keeps selectable text) or Rasterized Compression (stronger savings on image-heavy scans).',
      'Adjust quality if rasterizing, run compression, compare exact byte savings, and download.',
    ],
    examples: [
      { label: 'Scanned Contract Shrink', input: '8.4 MB photo-scanned PDF (5 pages)', output: 'Rasterized at 1.2× scale / 70% JPEG typically drops under ~1.8 MB.' },
    ],
    supportedInfo: ['Lossless object streams + optional metadata removal', 'Adjustable raster scale & JPEG quality', 'Honest before/after byte savings display'],
    limitations: ['Already-optimized text PDFs may shrink only slightly in lossless mode.', 'Rasterized compression converts pages into images, so text is no longer selectable or searchable.'],
    howItWorks: 'Lossless mode re-saves the PDF with pdf-lib object streams enabled and optional metadata cleared. Raster mode renders each page via pdf.js onto an HTML5 canvas, encodes as compressed JPEG, and rebuilds the PDF.',
    privacyNote: 'All parsing, rendering, and re-encoding occur locally in your browser. Keep a backup of your original master file.',
    faqs: [
      { question: 'Why might lossless output be nearly the same size?', answer: 'If the source PDF already uses object streams or contains compressed JPEG scans, lossless re-saving has little redundant data left to remove.' },
      { question: 'When should I use Rasterized mode?', answer: 'Only for image-heavy scans or forms when file size limits strictly block uploading and text selection is not required.' },
    ],
  },
  'pdf-page-extractor': {
    intro: 'Pull out exact pages—such as a single signed signature page or invoice sheet—into a clean new PDF without sharing the rest of the document.',
    steps: [
      'Load your PDF to verify total pages.',
      'Type individual pages or hyphenated ranges (e.g., 2, 4-6, 9) or use quick buttons.',
      'Click Extract & Download to save the new focused PDF.',
    ],
    examples: [
      { label: 'Signed Agreement Page', input: 'lease-agreement.pdf (14 pages), input: "1, 14"', output: '2-page PDF containing the title page and signature page.' },
    ],
    supportedInfo: ['Comma-separated numbers and ranges', 'Duplicate page deduplication', 'Strict bounds validation'],
    limitations: ['Cannot extract pages from user-password-encrypted PDFs.'],
    howItWorks: 'Your browser reads the source bytes into pdf-lib, filters to the validated zero-based indices, and writes a minimal standalone PDF.',
    privacyNote: 'Extracting locally prevents exposing unrelated private pages to remote upload servers.',
    faqs: [
      { question: 'Does extracting modify my original PDF?', answer: 'No. Your original file on disk remains untouched and a new extracted file is downloaded.' },
    ],
  },
  'pdf-page-reorder': {
    intro: 'Preview thumbnail renders of every PDF page, rearrange pages into the exact order you need, remove unwanted blank sheets, and save a clean PDF.',
    steps: [
      'Upload a PDF document; thumbnails render locally via pdf.js.',
      'Use Move Earlier, Move Later, Reverse Order, or Remove on any page card.',
      'Click Save Reordered PDF to download the updated document.',
    ],
    examples: [
      { label: 'Fix Reverse-Scanned Stack', input: '5 pages scanned back-to-front', output: 'One click on Reverse Order puts pages 1→5 back into natural order.' },
    ],
    supportedInfo: ['Live page thumbnails', 'Move up/down, reverse all, remove individual pages', 'Preserves original vector quality on export'],
    limitations: ['Thumbnails are capped at a practical preview width to keep memory fast on large packets.'],
    howItWorks: 'pdf.js renders lightweight visual previews while pdf-lib copies the original full-quality pages in your chosen sequence when saving.',
    privacyNote: 'Neither thumbnails nor final PDF bytes leave your browser tab.',
    faqs: [
      { question: 'Can I delete just one blank page?', answer: 'Yes. Click the Remove icon on that page thumbnail and download the cleaned PDF.' },
    ],
  },
  'pdf-to-image': {
    intro: 'Convert PDF pages into crisp PNG, JPEG, or WebP images locally—ideal for slide previews, social media graphics, or inserting pages into documents.',
    steps: [
      'Upload a PDF file and pick PNG, JPEG, or WebP output format.',
      'Choose rendering scale (1× standard, 1.5× balanced, 2× high resolution).',
      'Click Render Pages, preview each generated image, and download individual pages.',
    ],
    examples: [
      { label: 'Presentation Slide Export', input: 'pitch-deck.pdf, PNG @ 2× scale', output: 'Sharp raster images suitable for blog articles or slide embeds.' },
    ],
    supportedInfo: ['Outputs PNG, JPEG, or WebP', 'Adjustable scale (1× to 2×) and JPEG/WebP quality', 'Page range selection for large PDFs'],
    limitations: ['Converting dozens of pages at 2× resolution uses significant browser memory; render in smaller ranges if needed.'],
    howItWorks: 'pdf.js draws each selected PDF page onto a local HTML5 canvas at your chosen scale factor and exports the image via canvas.toBlob.',
    privacyNote: 'Rendered images are held temporarily as browser object URLs and revoked automatically when replaced or closed.',
    faqs: [
      { question: 'Which output format should I choose?', answer: 'Use PNG for crisp text-heavy slides, WebP for lightweight web publishing, and JPEG for photo-rich brochures.' },
    ],
  },
  'image-to-pdf': {
    intro: 'Bundle photos, phone scans, receipts, or design mockups (JPG, PNG, WebP) into a single ordered, print-ready PDF document.',
    steps: [
      'Upload or drag one or more JPG, PNG, or WebP images.',
      'Reorder images, choose page size (A4, US Letter, or Fit-to-Image), orientation, and margin.',
      'Click Create & Download PDF to save your compiled document.',
    ],
    examples: [
      { label: 'Expense Receipt Packet', input: 'receipt-1.jpg + receipt-2.png + receipt-3.webp', output: 'Clean 3-page A4 PDF ready for reimbursement submission.' },
    ],
    supportedInfo: ['Supports JPG, PNG, and WebP', 'A4, US Letter, or Fit-to-Image page dimensions', 'Portrait, Landscape, or Auto orientation + margins'],
    limitations: ['Animated GIFs and raw camera formats (HEIC/CR2) must be converted to JPG/PNG first.'],
    howItWorks: 'pdf-lib embeds JPEG/PNG bytes directly; WebP images are safely transcoded via HTML5 Canvas to JPEG/PNG before embedding inside the PDF.',
    privacyNote: 'Images are never uploaded anywhere—every page is laid out strictly inside your device memory.',
    faqs: [
      { question: 'Which page mode avoids white borders?', answer: 'Select Fit-to-Image so each PDF page adapts exactly to the image’s pixel aspect ratio.' },
    ],
  },
  'pdf-rotator': {
    intro: 'Fix sideways or upside-down scanned PDF pages permanently by rotating all pages or specific ranges by 90°, 180°, or 270°.',
    steps: [
      'Upload your PDF to check page count.',
      'Choose 90° clockwise, 180°, or 270° (90° counter-clockwise) and pick All Pages or a custom range.',
      'Click Rotate & Download PDF to save the corrected file.',
    ],
    examples: [
      { label: 'Fix Sideways Table Scan', input: 'report.pdf, page "3", rotate 90° CW', output: 'Page 3 permanently rotates upright while other pages stay unchanged.' },
    ],
    supportedInfo: ['Supports cumulative rotation relative to each page’s existing angle', 'Target all pages or specific ranges like 1, 3-5'],
    limitations: ['Does not alter scanned image pixels—writes the official PDF /Rotate attribute read by all PDF viewers.'],
    howItWorks: 'pdf-lib reads each target page’s current rotation angle, adds your delta modulo 360°, and writes the updated PDF dictionary.',
    privacyNote: 'Processed entirely locally with zero remote storage.',
    faqs: [
      { question: 'Will rotation stay fixed when emailed to someone else?', answer: 'Yes. The rotation angle is saved permanently into the PDF page metadata.' },
    ],
  },
  'pdf-page-counter': {
    intro: 'Audit one or dozens of PDFs simultaneously to count total pages, check individual file sizes and page dimensions, and export a CSV report.',
    steps: [
      'Drop or select multiple PDF files at once.',
      'Inspect the table showing page count, size, and first-page dimensions (points & inches).',
      'Copy totals or download a clean CSV spreadsheet summary.',
    ],
    examples: [
      { label: 'Print Shop Quote', input: '3 booklets (12 + 24 + 8 pages)', output: '44 total pages with exact physical dimensions exported as CSV.' },
    ],
    supportedInfo: ['Batch multi-file inspection', 'Displays points, inches, and mm page sizes', 'One-click CSV export'],
    limitations: ['Password-locked PDFs show an error row instead of a page count.'],
    howItWorks: 'Each file is opened sequentially in pdf-lib locally to read getPageCount() and MediaBox dimensions without rendering pixels.',
    privacyNote: 'Great for confidential legal or financial batch audits—zero files leave your computer.',
    faqs: [
      { question: 'How are PDF points converted to inches?', answer: 'Standard PDF coordinates use exactly 72 points per inch (1 inch = 25.4 mm).' },
    ],
  },
  'pdf-metadata-viewer': {
    intro: 'Inspect hidden PDF document properties—Title, Author, Subject, Keywords, Creator, Producer, dates, and version—and optionally strip metadata into a clean copy.',
    steps: [
      'Upload a PDF file to inspect embedded metadata fields immediately.',
      'Review creation/modification timestamps, page count, and encryption status.',
      'Optionally click Download Clean Copy (Strip Metadata) to remove author/title/subject tags.',
    ],
    examples: [
      { label: 'Pre-Publish Privacy Check', input: 'public-whitepaper.pdf', output: 'Reveals internal author username so you can strip it before publishing.' },
    ],
    supportedInfo: ['Reads Title, Author, Subject, Keywords, Creator, Producer, CreationDate, ModDate', 'One-click metadata scrubber'],
    limitations: ['Does not edit XMP custom XML streams outside the standard Info dictionary; re-saving strips standard Info fields.'],
    howItWorks: 'pdf-lib reads the PDF Info dictionary directly in browser memory and clears those fields when generating a clean copy.',
    privacyNote: 'Inspection is strictly read-only unless you explicitly click Download Clean Copy.',
    faqs: [
      { question: 'Why should I check PDF metadata before sharing publicly?', answer: 'Desktop apps often embed your full name, software version, or internal draft title inside exported PDFs.' },
    ],
  },

  // === IMAGE & DESIGN TOOLS ===
  'image-compressor': {
    intro: 'Shrink JPG, PNG, and WebP file sizes locally using the HTML5 Canvas API with adjustable quality control and live side-by-side size comparison.',
    steps: [
      'Drag and drop or select a JPG, PNG, or WebP image.',
      'Pick your target output format (WebP recommended for web speed) and tune the 10%–100% quality slider.',
      'Compare original vs. compressed size, inspect both previews, and download.',
    ],
    examples: [
      { label: 'Blog Hero Banner', input: '1.4 MB photo.jpg (1920×1080)', output: 'WebP at 80% quality typically reduces size to ~140–240 KB.' },
    ],
    supportedInfo: ['JPG, PNG, and WebP inputs and outputs', 'White background flattening when converting transparency to JPEG', 'Side-by-side visual previews'],
    limitations: ['Browser Canvas exports PNG losslessly, so the quality slider applies to JPEG and WebP only.'],
    howItWorks: 'Your image decodes locally onto an in-memory HTML5 <canvas> element and re-encodes via canvas.toBlob() at the selected MIME type and quality ratio.',
    privacyNote: 'Zero cloud uploads—temporary preview URLs are revoked automatically when you switch files or leave.',
    faqs: [
      { question: 'Which quality setting is best for websites?', answer: 'Between 75% and 85% in WebP or JPEG usually balances sharp visual quality with strong byte savings.' },
      { question: 'Why did converting JPG to PNG increase file size?', answer: 'PNG is lossless and preserves every compression artifact and sensor pixel, making photographic PNGs much larger than lossy JPEGs.' },
    ],
  },
  'image-resizer': {
    intro: 'Resize photos, thumbnails, and UI assets by exact pixels or percentage while keeping natural proportions intact.',
    steps: [
      'Upload a JPG, PNG, WebP, or SVG image.',
      'Enter width/height in pixels or switch to Percentage mode with aspect-ratio lock enabled.',
      'Choose output format, preview crisp output dimensions, and download.',
    ],
    examples: [
      { label: 'Downscale Camera Photo', input: '4000 × 3000 px → 50% scale', output: '2000 × 1500 px preserving exact 4:3 proportions.' },
    ],
    supportedInfo: ['Exact pixel or % scaling', 'Aspect ratio lock toggle', 'High-quality canvas smoothing'],
    limitations: ['Enlarging a small image smoothly interpolates pixels but cannot recover real detail that was never captured.'],
    howItWorks: 'Draws the source image onto a resized HTML5 Canvas with imageSmoothingQuality set to high.',
    privacyNote: 'All image pixels remain on your device.',
    faqs: [
      { question: 'How do I prevent stretched faces?', answer: 'Keep Lock Aspect Ratio enabled so height updates automatically whenever you change width.' },
    ],
  },
  'image-cropper': {
    intro: 'Trim photos cleanly to exact aspect ratios (Free, 1:1, 4:3, 16:9, 4:5, 9:16) with live pixel bounds and instant canvas export.',
    steps: [
      'Upload a JPG, PNG, or WebP image.',
      'Choose an aspect ratio preset and fine-tune X/Y position and crop size sliders.',
      'Preview the live cropped area, choose output format, and download.',
    ],
    examples: [
      { label: 'Square Profile Avatar', input: '1920 × 1080 landscape photo, 1:1 preset', output: 'Clean centered 1080 × 1080 square avatar.' },
    ],
    supportedInfo: ['Free, 1:1, 4:3, 16:9, 4:5, and 9:16 presets', 'Exact X, Y, Width, Height pixel readouts', 'Exports PNG, JPG, or WebP'],
    limitations: ['Cropping discards pixels outside the chosen box; keep your original photo if you may need a wider frame later.'],
    howItWorks: 'Uses drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh) to copy the exact selected rectangle to an offscreen canvas.',
    privacyNote: 'Processed entirely locally with zero uploads.',
    faqs: [
      { question: 'Does cropping lower the resolution inside the kept region?', answer: 'No. The kept area is exported at 1:1 native pixel resolution.' },
    ],
  },
  'image-format-converter': {
    intro: 'Convert cleanly between JPG, PNG, and WebP—or safely rasterize SVG graphics into crisp PNG/WebP/JPG files with custom background fill.',
    steps: [
      'Drop or choose a JPG, PNG, WebP, or SVG file.',
      'Select target output format, quality (for JPEG/WebP), and background color for transparency flattening.',
      'Download your converted image immediately.',
    ],
    examples: [
      { label: 'Transparent Logo to JPG', input: 'logo.png + #FFFFFF background', output: 'Clean white-backed logo.jpg without black transparent artifacts.' },
    ],
    supportedInfo: ['JPG, PNG, WebP inputs & outputs', 'Safe SVG rasterization via object URL', 'Custom transparency fill color'],
    limitations: ['SVGs containing external blocked fonts or scripts cannot execute inside canvas rendering.'],
    howItWorks: 'Loads the image locally, optionally paints a solid fill behind transparent pixels, and exports via canvas.toBlob().',
    privacyNote: 'SVGs are loaded through sandboxed img decoding so no embedded script executes.',
    faqs: [
      { question: 'Why does PNG to JPG turn black in some tools?', answer: 'JPEG has no alpha channel. SwiftTools fills transparent pixels with your chosen background color (white by default).' },
    ],
  },
  'image-to-base64': {
    intro: 'Convert small icons, logos, or test images into Data URIs, raw Base64 strings, HTML <img> tags, or CSS background snippets.',
    steps: [
      'Upload an image file (recommended under 200 KB for web inlining).',
      'Copy the full Data URI, raw Base64 payload, HTML tag, or CSS rule.',
    ],
    examples: [
      { label: 'Inline Small SVG Icon', input: 'icon.svg (1.2 KB)', output: 'data:image/svg+xml;base64,... (~1.6 KB text string).' },
    ],
    supportedInfo: ['Data URI, raw Base64, HTML <img>, and CSS background outputs', 'Size overhead warning for large files'],
    limitations: ['Base64 expands payload size by ~33%; avoid inlining large photos inside CSS or HTML.'],
    howItWorks: 'Uses FileReader.readAsDataURL() inside your browser to encode the exact local file bytes.',
    privacyNote: 'Zero network calls are made while encoding.',
    faqs: [
      { question: 'When should I inline Base64 images?', answer: 'Use it mainly for tiny UI icons, email signatures, or single-file HTML demos.' },
    ],
  },
  'base64-to-image': {
    intro: 'Paste any image Data URI or raw Base64 string to verify its dimensions visually and download it as a clean image file.',
    steps: [
      'Paste a full Data URI (data:image/png;base64,...) or raw Base64 string.',
      'Select the MIME type if pasting raw Base64 without a header.',
      'Verify the decoded preview and click Download Image.',
    ],
    examples: [
      { label: 'Debug API Avatar Field', input: 'data:image/png;base64,iVBORw0KGgo...', output: 'Live rendered image preview plus pixel dimensions and download.' },
    ],
    supportedInfo: ['Accepts full Data URIs or raw Base64', 'Displays pixel width × height', 'Instant download'],
    limitations: ['Corrupted or truncated Base64 strings fail decoding cleanly with an inline error.'],
    howItWorks: 'Validates MIME format, decodes Base64 safely to binary Blob bytes, and renders via a revocable object URL.',
    privacyNote: 'Decoding stays strictly on your machine.',
    faqs: [
      { question: 'Can I paste Base64 with line breaks?', answer: 'Yes. Whitespace and line wraps are stripped automatically before decoding.' },
    ],
  },
  'image-color-picker': {
    intro: 'Click anywhere on an uploaded photo, screenshot, or brand asset to read the exact pixel color in HEX, RGB, and HSL and collect a swatch history.',
    steps: [
      'Upload any JPG, PNG, or WebP image.',
      'Click directly on the image surface to sample the exact pixel underneath your cursor.',
      'Copy HEX, RGB, or HSL values or click saved swatches to reuse them.',
    ],
    examples: [
      { label: 'Match Brand Button Color', input: 'Upload website screenshot and click CTA', output: 'HEX #2563EB · RGB(37, 99, 235) · HSL(221, 83%, 53%).' },
    ],
    supportedInfo: ['Reads exact underlying image pixel resolution', 'Saves recent picked swatches', 'One-click copy for HEX, RGB, HSL'],
    limitations: ['Works on uploaded local files; cross-origin remote image URLs are blocked by browser security policies.'],
    howItWorks: 'Maps your click coordinate to the canvas native resolution and calls ctx.getImageData(x, y, 1, 1).',
    privacyNote: 'Images stay strictly inside your browser tab.',
    faqs: [
      { question: 'Does display scaling affect the picked color?', answer: 'No. Coordinates are mapped to the unscaled natural image canvas before sampling.' },
    ],
  },
  'color-palette-generator': {
    intro: 'Build harmonious UI color palettes from any seed HEX color (Complementary, Analogous, Triadic, Monochromatic) or extract dominant colors directly from an image.',
    steps: [
      'Choose Seed Color Harmony mode OR upload an image in Extract from Image mode.',
      'Inspect generated HEX/RGB swatches and copy individual codes or all CSS variables.',
    ],
    examples: [
      { label: 'Extract Photo Palette', input: 'Sunset landscape JPG', output: '6 dominant quantized color swatches ready as :root CSS variables.' },
    ],
    supportedInfo: ['Complementary, Analogous, Triadic, Monochromatic harmonies', 'Dominant color extraction from local images', 'CSS custom property export'],
    limitations: ['Image color quantization clusters sampled pixels for speed and may slightly average tiny accent pixels.'],
    howItWorks: 'Uses HSL angle rotations for harmonic palettes and fast bucket quantization across downsampled canvas pixels for image extraction.',
    privacyNote: 'All color math and pixel sampling execute locally.',
    faqs: [
      { question: 'Can I copy the entire palette as CSS variables?', answer: 'Yes. Click Copy CSS Variables to grab a ready-to-paste :root block.' },
    ],
  },
  'hex-to-rgb': {
    intro: 'Convert 3-digit or 6-digit hexadecimal CSS colors into RGB, RGBA, and HSL values with live contrast ratings against white and dark text.',
    steps: [
      'Enter a HEX color (e.g., #2563EB or #0F172A) or use the color picker.',
      'Optionally adjust alpha opacity for RGBA output.',
      'Copy RGB, RGBA, or HSL values in one click.',
    ],
    examples: [
      { label: 'Brand Accent', input: '#2563EB', output: 'rgb(37, 99, 235) · hsl(221, 83%, 53%)' },
    ],
    supportedInfo: ['Supports 3-digit (#FFF) and 6-digit (#FFFFFF) HEX', 'WCAG contrast ratio readout vs white & black'],
    limitations: ['8-digit hex alpha strings are stripped to 6-digit RGB; use the opacity slider for alpha.'],
    howItWorks: 'Parses base-16 red, green, and blue byte channels and calculates relative luminance per WCAG 2.1.',
    privacyNote: 'Instant local calculation.',
    faqs: [
      { question: 'What contrast ratio passes WCAG AA for normal text?', answer: 'At least 4.5:1 for normal body text and 3:1 for large text.' },
    ],
  },
  'rgb-to-hex': {
    intro: 'Convert Red, Green, and Blue values (0–255) into crisp CSS HEX codes and HSL equivalents using interactive sliders or numeric inputs.',
    steps: [
      'Set R, G, and B channels between 0 and 255.',
      'Inspect the live swatch and copy HEX, RGB, or HSL output.',
    ],
    examples: [
      { label: 'Dark Slate', input: 'R: 15, G: 23, B: 42', output: '#0F172A · hsl(222, 47%, 11%)' },
    ],
    supportedInfo: ['Interactive channel sliders', 'Clamped 0–255 validation', 'Copy-ready CSS strings'],
    limitations: ['Applies to standard sRGB color space.'],
    howItWorks: 'Converts each 0–255 integer to a two-character padded base-16 string.',
    privacyNote: 'Runs 100% locally in JavaScript.',
    faqs: [
      { question: 'Are lowercase and uppercase HEX codes identical in CSS?', answer: 'Yes. #2563eb and #2563EB render identically.' },
    ],
  },
  'favicon-generator': {
    intro: 'Turn any square logo or icon into crisp multi-size PNG favicons (16×16, 32×32, 48×48, 96×96, 180×180 Apple Touch, 192×192) plus ready-to-paste HTML link markup.',
    steps: [
      'Upload a square PNG, JPG, WebP, or SVG logo.',
      'Optionally adjust padding and background color (transparent or solid).',
      'Download individual icon sizes and copy the HTML <link> snippet into your site’s <head>.',
    ],
    examples: [
      { label: 'Complete Site Icon Set', input: 'logo.svg (square)', output: 'favicon-16x16.png through icon-192x192.png + apple-touch-icon.png.' },
    ],
    supportedInfo: ['Generates 16, 32, 48, 96, 180, and 192 px PNG icons', 'Optional background fill for Apple Touch icon', 'Copy-ready HTML tags'],
    limitations: ['Outputs modern PNG icons (supported by Google Search and all modern browsers); does not bundle legacy multi-frame .ico containers.'],
    howItWorks: 'Renders your source image onto six clean square canvases with high-quality resampling.',
    privacyNote: 'Generated locally with zero server uploads.',
    faqs: [
      { question: 'Which favicon size does Google Search prefer?', answer: 'Google recommends square icons that are a multiple of 48px (such as 96×96 or 192×192).' },
    ],
  },
  'social-media-resizer': {
    intro: 'Resize and frame images cleanly for Instagram, YouTube, Facebook, LinkedIn, and Pinterest presets—or enter any custom pixel dimensions.',
    steps: [
      'Upload a JPG, PNG, or WebP photo.',
      'Click a platform preset (Instagram Post, Story, YouTube Thumbnail, Channel Art, Facebook, LinkedIn, Pinterest) or type custom W × H.',
      'Choose Cover (crop to fill) or Contain (fit with solid background), preview, and download.',
    ],
    examples: [
      { label: 'YouTube Thumbnail', input: '4000 × 2667 photo → YouTube Thumbnail preset', output: 'Exact 1280 × 720 (16:9) image without distortion.' },
    ],
    supportedInfo: ['7 built-in social presets + custom W × H', 'Cover & Contain fit modes', 'Configurable pad color & output format'],
    limitations: ['Check platform UI safe zones before placing small text close to Story or Channel Art edges.'],
    howItWorks: 'Computes proportional source/destination rectangles on an exact-sized HTML5 Canvas so subjects never stretch.',
    privacyNote: 'Processed entirely in your browser.',
    faqs: [
      { question: 'What is the difference between Cover and Contain?', answer: 'Cover fills the entire preset by trimming outer edges; Contain keeps the whole image visible with clean background padding.' },
    ],
  },
  'image-metadata-viewer': {
    intro: 'Read dimensions, megapixels, aspect ratio, file weight, MIME type, and embedded JPEG EXIF metadata (camera make/model, date, ISO, exposure, GPS flag) locally.',
    steps: [
      'Drop or choose a JPG, PNG, or WebP image.',
      'Review core technical attributes plus parsed JPEG EXIF tags when present.',
    ],
    examples: [
      { label: 'Check Photo Privacy Before Sharing', input: 'IMG_2026.jpg from smartphone', output: 'Detects camera model, capture timestamp, and whether GPS coordinates are embedded.' },
    ],
    supportedInfo: ['Dimensions, megapixels, aspect ratio, byte size', 'Native JPEG EXIF IFD0/ExifIFD/GPS detection'],
    limitations: ['PNG/WebP/HEIC metadata blocks differ from JPEG EXIF; images re-saved by chat apps often have EXIF already stripped.'],
    howItWorks: 'Reads JPEG APP1 (Exif) binary markers directly in JavaScript via DataView without external libraries or uploads.',
    privacyNote: 'Inspected completely offline—GPS coordinates are never sent anywhere.',
    faqs: [
      { question: 'How can I remove GPS tags if detected?', answer: 'Open the Image Metadata Remover tool right below to save a clean stripped copy.' },
    ],
  },
  'image-metadata-remover': {
    intro: 'Protect your privacy before sharing photos online by stripping embedded EXIF, GPS coordinates, camera serials, and author comments locally.',
    steps: [
      'Upload a JPG, PNG, or WebP image.',
      'Choose your output format and quality.',
      'Download the sanitized copy with fresh pixel-only encoding.',
    ],
    examples: [
      { label: 'Marketplace Listing Photo', input: 'phone-photo-with-gps.jpg', output: 'Clean photo.jpg containing image pixels only—no home location tags.' },
    ],
    supportedInfo: ['Strips EXIF, GPS, IPTC, and XMP headers', 'Compares original vs. clean file size', 'Supports JPG, PNG, WebP'],
    limitations: ['Re-encoding JPEG slightly alters compressed bytes; choose 90%–95% quality to keep near-identical detail.'],
    howItWorks: 'Draws decoded pixel values onto a fresh HTML5 Canvas and re-exports via canvas.toBlob(), which omits all original metadata chunks.',
    privacyNote: 'Your original photo and location data never touch a server.',
    faqs: [
      { question: 'Does stripping metadata affect visible image quality?', answer: 'At 90–95% JPEG/WebP quality or lossless PNG, visual quality remains virtually unchanged.' },
    ],
  },
  'image-watermark': {
    intro: 'Protect portfolio photos, drafts, or product mockups by adding customizable single or tiled text watermarks locally in your browser.',
    steps: [
      'Upload an image file.',
      'Type your watermark text and customize position, opacity, font size, color, rotation, or Tiled mode.',
      'Download the watermarked PNG, JPG, or WebP file.',
    ],
    examples: [
      { label: 'Client Proof Watermark', input: '"DRAFT PROOF" · 25% opacity · Tiled · -30°', output: 'Diagonal proof overlay ready to send safely for review.' },
    ],
    supportedInfo: ['9-point position grid + tiled diagonal mode', 'Live opacity, size, color & angle controls', 'PNG, JPG, WebP export'],
    limitations: ['Text watermarks only; keep an unwatermarked master copy on disk.'],
    howItWorks: 'Renders the original image onto a full-resolution canvas, applies rotated alpha-blended fillText, and exports locally.',
    privacyNote: 'Photos stay on your device from start to finish.',
    faqs: [
      { question: 'Will the watermark apply at full native resolution?', answer: 'Yes. Font scaling matches the image’s natural pixel width so output stays sharp.' },
    ],
  },

  // === TEXT & WRITING TOOLS ===
  'word-counter': {
    intro: 'Track words, characters (with and without spaces), sentences, paragraphs, estimated reading time, and top 5 keyword density in real time.',
    steps: [
      'Paste or type your draft directly into the editor.',
      'Monitor all 6 live metrics plus the Top 5 Keyword Density panel (with optional stop-word filter).',
      'Copy your draft, download it as .txt, or clear to start fresh.',
    ],
    examples: [
      { label: 'Blog Introduction Check', input: '120 words, 760 chars, 6 sentences', output: 'Reading time: ~36 sec at 200 WPM.' },
    ],
    supportedInfo: ['Real-time word, char, sentence, paragraph & reading-time stats', 'Top 5 keyword density breakdown', 'Download as .txt'],
    limitations: ['Counts whitespace-delimited tokens; editors like Microsoft Word may count hyphenated dashes slightly differently.'],
    howItWorks: 'Computes regex token splits, paragraph breaks, sentence terminators, and normalized word frequencies instantly in memory.',
    privacyNote: 'Your drafts are never saved to a server or logged anywhere.',
    faqs: [
      { question: 'What reading speed is used?', answer: '200 words per minute (average silent adult reading speed).' },
    ],
  },
  'character-counter': {
    intro: 'Measure characters with and without spaces against live progress bars for Google SEO meta tags, X posts, Instagram bios/captions, LinkedIn updates, and SMS segments.',
    steps: [
      'Paste your headline, caption, or meta description.',
      'Check each platform progress bar to verify you stay within visible limits.',
      'Copy or trim directly until every target indicator looks clean.',
    ],
    examples: [
      { label: 'Google Meta Description', input: '148 characters including spaces', output: 'Within the 120–155 character desktop target.' },
    ],
    supportedInfo: ['Characters with/without spaces, bytes (UTF-8), lines, SMS segment estimator', 'Live visual limit bars'],
    limitations: ['Google truncates by pixel width (~580px title / ~920px description), so wide letters like "W" consume more width than "i".'],
    howItWorks: 'Tracks UTF-16 string length, UTF-8 byte length via TextEncoder, and Unicode emoji detection for GSM-7 vs. UCS-2 SMS segments.',
    privacyNote: 'Runs entirely inside your browser.',
    faqs: [
      { question: 'Why does an emoji lower SMS capacity from 160 to 70?', answer: 'Unicode emojis switch SMS encoding from 7-bit GSM-7 to 16-bit UCS-2.' },
    ],
  },
  'sentence-counter': {
    intro: 'Analyze total sentences, average words per sentence, longest and shortest sentences, and sentence-length distribution to improve writing rhythm.',
    steps: [
      'Paste paragraphs or an essay into the text area.',
      'Review average words per sentence and inspect the flagged longest sentence.',
      'Edit directly to balance long and short sentences.',
    ],
    examples: [
      { label: 'Spot Run-On Sentences', input: 'Article draft with a 48-word sentence', output: 'Flags the exact longest sentence so you can split it cleanly.' },
    ],
    supportedInfo: ['Sentence list preview with word count per sentence', 'Longest/shortest/average metrics'],
    limitations: ['Abbreviations with periods (e.g., "Dr.", "e.g.") may occasionally affect heuristic sentence splitting.'],
    howItWorks: 'Splits text on terminal punctuation (. ! ?) with basic handling for common English abbreviations.',
    privacyNote: 'All analysis stays strictly in your browser.',
    faqs: [
      { question: 'What is a good average sentence length for web writing?', answer: 'Roughly 15–20 words per sentence keeps prose readable without feeling choppy.' },
    ],
  },
  'reading-time-calculator': {
    intro: 'Estimate silent reading time, spoken presentation time, and quick skimming duration with adjustable words-per-minute (WPM) sliders.',
    steps: [
      'Paste your article, blog draft, newsletter, or speech script.',
      'Adjust Silent Reading, Speaking, and Skimming WPM rates to match your audience.',
      'Check exact minutes and seconds for each mode.',
    ],
    examples: [
      { label: '5-Minute Keynote Speech', input: '650 words @ 130 speaking WPM', output: 'Estimated delivery time: 5 min 0 sec.' },
    ],
    supportedInfo: ['Silent reading (default 200 WPM)', 'Speaking rate (default 130 WPM)', 'Skimming rate (default 400 WPM)'],
    limitations: ['Complex diagrams, code blocks, or equations add pause time not captured by word count alone.'],
    howItWorks: 'Divides total whitespace-delimited words by each configured WPM rate and formats exact minutes/seconds.',
    privacyNote: 'Zero text is transmitted anywhere.',
    faqs: [
      { question: 'Why is speaking slower than silent reading?', answer: 'Clear presenters pause for emphasis and breathe, averaging 120–150 words per minute.' },
    ],
  },
  'case-converter': {
    intro: 'Transform capitalization in one click—UPPERCASE, lowercase, Title Case, Sentence case, aLtErNaTiNg cAsE, camelCase, PascalCase, snake_case, and kebab-case—plus quick whitespace cleanup and undo.',
    steps: [
      'Paste or type your text into the editor.',
      'Click any case conversion or cleanup button to transform immediately.',
      'Use Undo Step if needed, then click Copy to Clipboard.',
    ],
    examples: [
      { label: 'Fix Caps Lock Heading', input: '"HOW TO FORMAT A CLEAN RESUME"', output: 'Title Case: "How to Format a Clean Resume"' },
    ],
    supportedInfo: ['Standard prose cases + developer identifier cases', 'Remove extra spaces, line breaks & reverse text', 'Single-step Undo'],
    limitations: ['Proper nouns and brand acronyms (e.g., "iPhone", "PDF") should be checked manually after Sentence or Title Case conversion.'],
    howItWorks: 'Applies deterministic Unicode-aware string transformations locally with an undo snapshot before every change.',
    privacyNote: 'Everything stays on your device.',
    faqs: [
      { question: 'Does Title Case keep small words lowercase?', answer: 'Yes. Articles and short prepositions (a, an, the, of, in, to, for) stay lowercase unless first or last.' },
    ],
  },
  'text-cleaner': {
    intro: 'Clean messy pasted text from PDFs, emails, and websites by stripping HTML tags, normalizing smart quotes, trimming lines, and removing blank lines or non-ASCII symbols.',
    steps: [
      'Paste messy text into the input box.',
      'Toggle the exact cleanup rules you need.',
      'Inspect the cleaned output and removed-character count, then copy or download.',
    ],
    examples: [
      { label: 'Web Copy Cleanup', input: '<p>“Hello”   world…</p>\\n\\n', output: '"Hello" world...' },
    ],
    supportedInfo: ['Safe HTML tag stripping', 'Smart quote & dash normalization', 'Empty line & non-ASCII/emoji removal'],
    limitations: ['Stripping HTML uses safe regex/text extraction without rendering scripts or external resources.'],
    howItWorks: 'Runs selected sanitization passes in sequence purely on strings in memory.',
    privacyNote: 'No input text leaves your browser.',
    faqs: [
      { question: 'Is stripping HTML tags safe for untrusted snippets?', answer: 'Yes. Text is never injected into the DOM via innerHTML.' },
    ],
  },
  'duplicate-line-remover': {
    intro: 'Remove repeated entries from keyword lists, emails, logs, or copied spreadsheet columns while tracking exactly how many duplicates were removed.',
    steps: [
      'Paste one item per line.',
      'Toggle Case Sensitive, Trim Lines, Remove Empty Lines, or Sort Output.',
      'Copy or download the deduplicated list.',
    ],
    examples: [
      { label: 'Deduplicate Emails', input: 'alex@x.com\\nAlex@x.com\\nsam@x.com', output: 'Case-insensitive: 2 unique lines (1 duplicate removed).' },
    ],
    supportedInfo: ['Exact count of input, unique, and removed lines', 'Optional case sensitivity & sorting', 'Shows removed duplicate preview'],
    limitations: ['Preserves the first occurrence casing when running case-insensitively.'],
    howItWorks: 'Iterates lines using a JavaScript Set keyed by your normalized comparison string.',
    privacyNote: 'List contents remain completely private in your browser.',
    faqs: [
      { question: 'Does it keep my original order?', answer: 'Yes, unless you enable alphabetical sorting.' },
    ],
  },
  'remove-extra-spaces': {
    intro: 'Collapse multiple spaces, tabs, leading/trailing spaces, and excessive blank lines cleanly without deleting single word spacing.',
    steps: [
      'Paste text with uneven spacing or indentation.',
      'Choose which whitespace rules to apply.',
      'Copy the cleanly normalized text.',
    ],
    examples: [
      { label: 'Fix Double Spaces', input: 'Hello    world   !  ', output: 'Hello world !' },
    ],
    supportedInfo: ['Collapse runs of spaces/tabs', 'Trim every line start/end', 'Collapse 3+ newlines into paragraph gaps'],
    limitations: ['Do not use on indentation-sensitive code such as Python or YAML.'],
    howItWorks: 'Runs targeted regular expression replacements locally in browser memory.',
    privacyNote: 'Zero text is uploaded.',
    faqs: [
      { question: 'Will this preserve paragraph breaks?', answer: 'Yes. Enable Collapse Blank Lines to turn excessive empty lines into clean single blank lines.' },
    ],
  },
  'text-reverser': {
    intro: 'Flip characters, reverse word order, reverse line sequence, or reverse every individual word using Unicode-safe grapheme splitting.',
    steps: [
      'Enter or paste your text.',
      'Pick one of four reversal modes.',
      'Copy the reversed output instantly.',
    ],
    examples: [
      { label: 'Reverse Word Order', input: 'one two three', output: 'three two one' },
    ],
    supportedInfo: ['Full characters, word order, line order, per-word reversal', 'Unicode array handling'],
    limitations: ['Complex multi-codepoint emoji sequences may split if reversed codepoint-by-codepoint.'],
    howItWorks: 'Uses Array.from() for safer surrogate-pair reversal compared to naive split("").',
    privacyNote: 'Processed entirely locally.',
    faqs: [
      { question: 'Can I reverse a list from bottom to top?', answer: 'Yes. Choose Reverse Line Order.' },
    ],
  },
  'text-sorter': {
    intro: 'Sort text lines alphabetically (A–Z or Z–A), numerically, by character length, reversed, or shuffled randomly using cryptographic randomness.',
    steps: [
      'Paste a list with one item per line.',
      'Click your preferred sorting mode and optional Case-Sensitive or Remove Empty Lines toggles.',
      'Copy or download the sorted list.',
    ],
    examples: [
      { label: 'Numeric Sort', input: '100, 2, 35, 9', output: '2, 9, 35, 100 (true numeric order, not string order).' },
    ],
    supportedInfo: ['A–Z, Z–A, numeric asc/desc, length asc/desc, reverse, random shuffle'],
    limitations: ['Numeric mode falls back to locale alphabetical comparison for lines without leading numbers.'],
    howItWorks: 'Uses Intl-aware localeCompare for alphabetical sorting and Fisher-Yates with crypto.getRandomValues for fair shuffling.',
    privacyNote: 'Runs 100% locally in your browser.',
    faqs: [
      { question: 'Why is Numeric mode better than A–Z for numbers?', answer: 'Alphabetical sorting puts "10" before "2", whereas Numeric mode sorts mathematically.' },
    ],
  },
  'text-comparison': {
    intro: 'Compare two drafts, configuration files, or code snippets line by line to spot every addition, deletion, and unchanged line clearly.',
    steps: [
      'Paste the Original text on the left and the Modified text on the right.',
      'Optionally enable Ignore Case or Trim Whitespace.',
      'Review color-coded diff output (+ Added, − Removed) with exact change counts.',
    ],
    examples: [
      { label: 'Compare Revised Contract', input: 'Clause v1 vs. Clause v2', output: 'Highlights exact added and deleted lines side-by-side.' },
    ],
    supportedInfo: ['Real Longest Common Subsequence (LCS) line diff', 'Unified line numbers', 'Ignore whitespace/case toggles'],
    limitations: ['Very large files (>1,500 lines) fall back to fast line-index matching to keep browser tabs responsive.'],
    howItWorks: 'Builds an LCS dynamic-programming matrix over tokenized line arrays in browser memory.',
    privacyNote: 'Confidential contracts and config diffs never leave your device.',
    faqs: [
      { question: 'Does diff comparison signal changes with color alone?', answer: 'No. Every changed line displays explicit + or − symbols alongside color highlights.' },
    ],
  },
  'find-and-replace': {
    intro: 'Search and replace words, phrases, or regular expression patterns across large text blocks with live match counts and case toggles.',
    steps: [
      'Paste your source text.',
      'Enter the Find query (plain text or Regex) and Replacement string.',
      'Inspect live match count, then click Replace All or Copy Output.',
    ],
    examples: [
      { label: 'Update Year Across Copy', input: 'Find "2025" → Replace "2026"', output: 'Updates every matching instance immediately.' },
    ],
    supportedInfo: ['Plain-text or Regex mode', 'Case-sensitive & Whole Word toggles', 'Live match count preview'],
    limitations: ['Invalid regex syntax displays a safe inline error without crashing.'],
    howItWorks: 'Compiles an escaped literal RegExp or user regex safely in a try/catch block.',
    privacyNote: 'Zero text is uploaded.',
    faqs: [
      { question: 'Can I use capture groups like $1 in Regex mode?', answer: 'Yes. Standard JavaScript String.prototype.replace substitution syntax ($1, $2) works.' },
    ],
  },
  'lorem-ipsum-generator': {
    intro: 'Generate clean placeholder paragraphs, sentences, or exact word counts for wireframes, typography tests, and layout prototypes.',
    steps: [
      'Select Paragraphs, Sentences, or Words mode and enter the desired count.',
      'Optionally toggle starting with the classic "Lorem ipsum dolor sit amet…" line.',
      'Copy or download the generated placeholder text.',
    ],
    examples: [
      { label: 'Card Layout Test', input: '2 sentences', output: 'Short realistic sentence pair for checking card line heights.' },
    ],
    supportedInfo: ['Paragraphs (1–20), Sentences (1–50), Words (5–500)', 'One-click copy & .txt download'],
    limitations: ['For live copy reviews, remember to replace placeholder text before publishing.'],
    howItWorks: 'Assembles deterministic classic Latin vocabulary sequences client-side.',
    privacyNote: 'Generated instantaneously in your browser.',
    faqs: [
      { question: 'Why use Lorem Ipsum instead of repeating "test"?', answer: 'Varied word lengths mimic real reading flow and reveal awkward wrapping.' },
    ],
  },
  'readability-calculator': {
    intro: 'Evaluate writing clarity with Flesch Reading Ease, Flesch-Kincaid Grade Level, Gunning Fog Index, syllable density, and average sentence length.',
    steps: [
      'Paste a full paragraph, blog post, or essay (50+ words recommended for reliable scores).',
      'Inspect reading ease band, grade level, and complex-word percentage.',
      'Shorten dense sentences and watch scores update live.',
    ],
    examples: [
      { label: 'Web Guide Target', input: '16 words/sentence, ~1.4 syllables/word', output: 'Flesch Reading Ease ~67 (Standard / Easy to scan).' },
    ],
    supportedInfo: ['Flesch Reading Ease', 'Flesch-Kincaid Grade Level', 'Gunning Fog Index', 'Syllable & complex-word metrics'],
    limitations: ['English syllable counting uses heuristic vowel-group rules and provides estimates rather than dictionary lookups.'],
    howItWorks: 'Applies standard published Flesch and Gunning Fog equations directly to counted words, sentences, and estimated syllables.',
    privacyNote: 'Drafts never leave your device.',
    faqs: [
      { question: 'What score should web articles target?', answer: 'A Flesch Reading Ease around 60–70 (roughly Grade 7–9) works well for most general readers.' },
    ],
  },
  'keyword-density-analyzer': {
    intro: 'Analyze 1-word terms, 2-word bigrams, and 3-word trigrams in your draft with optional stop-word filtering and CSV export.',
    steps: [
      'Paste your article or landing-page draft.',
      'Switch between 1-Word, 2-Word, and 3-Word phrase tabs.',
      'Export the frequency table as CSV if needed.',
    ],
    examples: [
      { label: 'Spot Over-Repetition', input: '1,000-word article with 45× repeating term', output: '4.5% density highlighted so you can diversify phrasing naturally.' },
    ],
    supportedInfo: ['1-word, 2-word, and 3-word n-gram analysis', 'Stop-word filter toggle', 'CSV export'],
    limitations: ['Density metrics assist editing; write naturally for readers rather than chasing arbitrary SEO percentages.'],
    howItWorks: 'Tokenizes normalized words, builds n-gram frequency maps, and divides counts by total tokens.',
    privacyNote: 'Your unpublished content stays strictly in your browser.',
    faqs: [
      { question: 'Is there a magic keyword density percentage?', answer: 'No. Modern search engines focus on topical clarity and usefulness rather than exact repetition quotas.' },
    ],
  },
  'slug-generator': {
    intro: 'Convert article titles and product names into clean, lowercase, SEO-friendly URL slugs with accent transliteration, stop-word removal, and max-length trimming.',
    steps: [
      'Type or paste your headline.',
      'Pick hyphen (-) or underscore (_) separator, stop-word removal, and optional max length.',
      'Copy the clean slug directly into your CMS.',
    ],
    examples: [
      { label: 'Blog Article URL', input: 'Café Guide: 10 Best Tips for 2026!', output: 'cafe-guide-10-best-tips-for-2026' },
    ],
    supportedInfo: ['Diacritic/accent folding (NFKD)', 'Hyphen or underscore mode', 'Optional stop-word stripping & truncation'],
    limitations: ['Removes non-Latin punctuation and symbols; non-ASCII scripts may require manual transliteration if ASCII-only slugs are required.'],
    howItWorks: 'Applies Unicode NFKD normalization, strips combining marks and invalid symbols, collapses separators, and trims edges.',
    privacyNote: 'Runs 100% locally.',
    faqs: [
      { question: 'Should URLs use hyphens or underscores?', answer: 'Hyphens (-) are recommended because search engines treat hyphens as word separators.' },
    ],
  },
  'line-break-remover': {
    intro: 'Repair hard-wrapped lines copied from PDFs or plain-text emails by joining lines cleanly with spaces, commas, or keeping real paragraph breaks.',
    steps: [
      'Paste hard-wrapped text.',
      'Choose Preserve Paragraphs (recommended), Join All with Spaces, or Join with Commas.',
      'Copy the smoothly flowing result.',
    ],
    examples: [
      { label: 'Fix Copied PDF Column', input: 'Line one\\nline two\\n\\nParagraph two', output: 'Line one line two\\n\\nParagraph two' },
    ],
    supportedInfo: ['Preserve paragraph breaks mode', 'Single-line space join', 'Comma-separated list join'],
    limitations: ['Verify bullet lists aren’t accidentally flattened when joining all lines.'],
    howItWorks: 'Distinguishes single line breaks from double blank-line paragraph delimiters via regex.',
    privacyNote: 'Runs locally inside your browser.',
    faqs: [
      { question: 'Can this turn a vertical list into a comma-separated string?', answer: 'Yes. Select Join with Commas.' },
    ],
  },
  'text-statistics-analyzer': {
    intro: 'Inspect detailed writing metrics: unique vocabulary count, lexical diversity percentage, letters vs. digits vs. punctuation breakdown, longest word, and syllable totals.',
    steps: [
      'Paste any passage or document.',
      'Inspect vocabulary richness, character category distribution, and word-length metrics.',
    ],
    examples: [
      { label: 'Vocabulary Check', input: '100 total words, 68 unique words', output: 'Lexical diversity: 68.0%.' },
    ],
    supportedInfo: ['Unique words & lexical diversity', 'Longest word & average word length', 'Letters, digits, whitespace & punctuation breakdown'],
    limitations: ['Lexical diversity naturally drops on longer texts as function words repeat.'],
    howItWorks: 'Runs a single linear scan over characters and normalized word tokens locally.',
    privacyNote: 'Zero text leaves your browser.',
    faqs: [
      { question: 'What is lexical diversity?', answer: 'The ratio of unique words to total words (Type-Token Ratio), indicating vocabulary variety.' },
    ],
  },
};
