import { GuideArticle } from '../types/platform';

export const GUIDES_PART_2: GuideArticle[] = [
  // DEVELOPER EDUCATION (6)
  {
    slug: 'what-is-json',
    title: 'What Is JSON? Syntax Rules, Data Types, and Examples',
    shortTitle: 'What Is JSON?',
    category: 'developer',
    categoryLabel: 'Developer Education',
    summary: 'A plain-English introduction to JavaScript Object Notation, valid data types, and common syntax pitfalls.',
    seoTitle: 'What Is JSON? Syntax & Data Types Explained | SwiftTools Guides',
    seoDescription: 'Learn JSON structure, supported data types, common parse mistakes (trailing commas, single quotes), and real API examples.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    featured: true,
    keyTakeaways: [
      'JSON keys and string values must use double quotes (").',
      'Trailing commas and comments are invalid in strict JSON.',
      'JSON supports 6 types: string, number, boolean, null, object, and array.',
    ],
    sections: [
      {
        heading: 'Why Developers Use JSON Everywhere',
        paragraphs: [
          'JSON (JavaScript Object Notation) is a lightweight, language-independent text format used by web APIs, configuration files, and databases to exchange structured data. Nearly every modern programming language includes built-in JSON parsing.',
        ],
        codeExample: '{\n  "service": "SwiftTools",\n  "free": true,\n  "categories": ["pdf", "image", "text"],\n  "maxUploadMb": null\n}',
      },
      {
        heading: 'Most Common Syntax Errors',
        paragraphs: ['When a JSON parser throws an error, check these three items first:'],
        bullets: [
          'Trailing commas after the last property in an object or item in an array.',
          'Single quotes instead of double quotes around keys or strings.',
          'Unescaped newlines or backslashes inside string values.',
          'Using JavaScript-only values such as undefined, NaN, or Infinity.',
        ],
      },
      {
        heading: 'When to Use JSON vs. Other Formats',
        paragraphs: [
          'JSON excels at structured machine-to-machine payloads (APIs, browser storage, REST configs). For hand-edited configuration files where comments help humans, formats like YAML or TOML are often easier to read. For flat tabular exports opened in spreadsheets, CSV is more compact.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can JSON contain comments like // or /* */?',
        answer: 'No. Standard JSON (RFC 8259) forbids comments. Tools like JSONC exist for configs such as tsconfig.json, not strict API payloads.',
      },
      {
        question: 'Does key order matter in JSON objects?',
        answer: 'In the JSON specification, objects are unordered collections of key-value pairs. Never rely on object key ordering for application logic—use an array when order matters.',
      },
    ],
    relatedToolIds: ['json-formatter', 'json-validator', 'json-minifier', 'jwt-decoder'],
  },
  {
    slug: 'how-to-format-json',
    title: 'How to Format, Validate, and Debug JSON Responses',
    shortTitle: 'How to Format JSON',
    category: 'developer',
    categoryLabel: 'Developer Education',
    summary: 'Turn single-line API payloads into readable indented trees and locate exact syntax errors rapidly.',
    seoTitle: 'How to Format & Validate JSON | SwiftTools Guides',
    seoDescription: 'Best practices for pretty-printing JSON, choosing 2 vs 4 space indentation, validating payloads, and minifying for storage.',
    readingTime: '3 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Pretty-print JSON for debugging; minify it for compact transport when compression is unavailable.',
      'Validate locally so API secrets or customer records never hit public logging services.',
    ],
    sections: [
      {
        heading: '2 Spaces vs. 4 Spaces vs. Minified',
        paragraphs: [
          'Two-space indentation keeps deeply nested REST responses compact on laptop screens, while four spaces emphasize block structure for smaller config files. Minified JSON removes all non-essential whitespace for smaller byte payloads.',
        ],
        codeExample: '// Before (minified)\n{"user":{"id":42,"roles":["editor","reader"]}}\n\n// After (2-space formatted)\n{\n  "user": {\n    "id": 42,\n    "roles": [\n      "editor",\n      "reader"\n    ]\n  }\n}',
      },
      {
        heading: 'Step-by-Step Debugging Workflow',
        paragraphs: ['When an API returns malformed data or a config file breaks your build:'],
        bullets: [
          'Paste the raw string into the local JSON Validator or Formatter.',
          'Read the reported syntax error message and inspect the exact character position or surrounding line.',
          'Fix trailing commas, smart quotes copied from rich-text docs, or unescaped double quotes inside values.',
          'Re-check the root type (object vs. array), key count, and depth before copying back into your app.',
        ],
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Stay accurate and safe when inspecting payloads:'],
        bullets: [
          'Pasting live API keys, bearer tokens, or customer emails into remote third-party validators that log request bodies.',
          'Copying JSON from Google Docs or Slack where straight quotes ("") have been silently converted into curly quotes (“”).',
          'Forgetting that very large 64-bit integer IDs lose precision when parsed by standard JavaScript numbers—transmit them as strings.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is it safe to paste production API responses into online formatters?',
        answer: 'Only if the formatter processes data strictly inside your browser—and even then, redact secrets and tokens before pasting.',
      },
      {
        question: 'Why does JSON.parse complain about "Unexpected token <"?',
        answer: 'Your API endpoint likely returned an HTML error page (such as a 404 or 502 page starting with <!DOCTYPE html>) instead of a JSON response.',
      },
    ],
    relatedToolIds: ['json-formatter', 'json-validator', 'json-minifier'],
  },
  {
    slug: 'what-is-base64-encoding',
    title: 'What Is Base64 Encoding (and Why It Is NOT Encryption)',
    shortTitle: 'What Is Base64 Encoding?',
    category: 'developer',
    categoryLabel: 'Developer Education',
    summary: 'Understand how binary data becomes safe ASCII text, Data URIs, and why anyone can reverse Base64 instantly.',
    seoTitle: 'What Is Base64 Encoding? Explained Clearly | SwiftTools Guides',
    seoDescription: 'Learn how Base64 encodes binary data into ASCII text, URL-safe Base64 for JWTs, and why Base64 provides zero security.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Base64 expands binary data size by roughly 33%.',
      'Base64 is reversible encoding—never use it to hide passwords or secrets.',
      'URL-safe Base64 replaces + and / with - and _ and trims trailing = padding.',
    ],
    sections: [
      {
        heading: 'When Base64 Is Useful',
        paragraphs: [
          'Email attachments (MIME), inline HTML Data URIs for tiny icons, and JSON Web Tokens (JWTs) rely on Base64 to represent arbitrary bytes using only printable ASCII characters that survive text-only transport channels.',
        ],
      },
      {
        heading: 'Encoding vs. Encryption vs. Hashing',
        paragraphs: [
          'Encoding (Base64, URL encoding) is reversible by anyone without a key. Encryption (AES, TLS) protects confidentiality with a secret key. Hashing (SHA-256) creates a one-way fingerprint for verification.',
        ],
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Developers commonly run into these Base64 surprises:'],
        bullets: [
          'Treating Base64-encoded strings inside client JavaScript or JWT payloads as "hidden" or secret.',
          'Inlining large photos (hundreds of KB) as Base64 Data URIs in CSS/HTML, which bloats render-blocking stylesheets by ~33% and disables separate image caching.',
          'Using JavaScript’s raw btoa()/atob() directly on Unicode text or emojis without UTF-8 encoding first, which throws an InvalidCharacterError.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does Base64 protect sensitive data?',
        answer: 'No. Anyone can decode a Base64 string back to its original contents in milliseconds.',
      },
      {
        question: 'Why do some Base64 strings end with = or ==?',
        answer: 'Base64 groups binary input into 24-bit blocks (4 ASCII characters). Trailing = signs are padding markers added when the input byte length is not divisible by 3.',
      },
    ],
    relatedToolIds: ['base64-encoder', 'base64-decoder', 'image-to-base64', 'hash-generator'],
  },
  {
    slug: 'understanding-url-encoding',
    title: 'Understanding URL Encoding (Percent-Encoding)',
    shortTitle: 'Understanding URL Encoding',
    category: 'developer',
    categoryLabel: 'Developer Education',
    summary: 'Learn the difference between encodeURIComponent and encodeURI so query parameters never break links.',
    seoTitle: 'Understanding URL Encoding (encodeURI vs encodeURIComponent) | SwiftTools Guides',
    seoDescription: 'Why spaces become %20, when to use encodeURIComponent vs encodeURI, and how to debug query parameters safely.',
    readingTime: '3 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Use encodeURIComponent for individual query parameter values (like ?q=...).',
      'Use encodeURI only for an entire URL when you want :, /, ?, &, and = preserved.',
    ],
    sections: [
      {
        heading: 'Why Reserved Characters Need Escaping',
        paragraphs: [
          'Characters such as ?, &, =, #, and spaces carry special meaning inside URLs. If a search query or redirect URL contains & without percent-encoding, the server misreads it as the start of a brand-new parameter.',
        ],
        codeExample: 'Input:  "coffee & tea"\nOutput: "coffee%20%26%20tea"',
      },
      {
        heading: 'encodeURI vs. encodeURIComponent',
        paragraphs: ['Choose the right encoder based on whether you are handling a full URL or a single value:'],
        table: {
          headers: ['Function', 'Leaves Unescaped', 'Use Case'],
          rows: [
            ['encodeURIComponent()', 'Letters, digits, - _ . ! ~ * \' ( )', 'Individual query values (?next=..., ?q=...)'],
            ['encodeURI()', 'Also keeps : / ? & = # + , ; @ $', 'Complete URLs that only contain stray spaces or Unicode'],
          ],
        },
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Watch for subtle encoding bugs when passing URLs between services:'],
        bullets: [
          'Double-encoding an already encoded string (turning %20 into %2520), which breaks redirects and search filters.',
          'Wrapping an entire https://example.com/path?a=1 URL in encodeURIComponent() when placing it directly in an href attribute.',
          'Putting sensitive tokens or personal data inside URL query strings—query parameters are stored in browser history, Referer headers, and proxy logs.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why do spaces sometimes show up as + instead of %20?',
        answer: 'HTML form submissions (application/x-www-form-urlencoded) represent spaces with +, whereas RFC 3986 path/URI encoding uses %20.',
      },
      {
        question: 'What does a URIError ("URI malformed") mean when decoding?',
        answer: 'It means the input contains an incomplete or invalid percent sequence such as a lone % sign not followed by two hexadecimal digits.',
      },
    ],
    relatedToolIds: ['url-encoder', 'url-decoder', 'slug-generator'],
  },
  {
    slug: 'what-is-a-uuid',
    title: 'What Is a UUID (Universally Unique Identifier)?',
    shortTitle: 'What Is a UUID?',
    category: 'developer',
    categoryLabel: 'Developer Education',
    summary: 'Explore RFC 4122 128-bit identifiers, collision probability of UUID v4, and when to use them over auto-increment integers.',
    seoTitle: 'What Is a UUID? Format & Use Cases | SwiftTools Guides',
    seoDescription: 'Understand the 8-4-4-4-12 UUID format, cryptographically random UUID v4, and practical pros and cons in databases.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'A UUID is 128 bits written as 32 hex digits plus 4 hyphens (36 characters total).',
      'UUID v4 uses 122 random bits, making accidental collisions practically impossible.',
    ],
    sections: [
      {
        heading: 'Anatomy of a UUID v4',
        paragraphs: [
          'UUID strings follow the 8-4-4-4-12 hexadecimal pattern. In version 4, the first digit of the third group is always "4", identifying random generation.',
        ],
        codeExample: '550e8400-e29b-41d4-a716-446655440000',
      },
      {
        heading: 'When UUIDs Shine (and Trade-offs)',
        paragraphs: [
          'Distributed systems, offline-first apps, and public URLs benefit from UUIDs because clients can generate unique IDs independently without leaking sequential record counts or waiting on a central database counter.',
        ],
        bullets: [
          'Pro: Safe to generate across multiple devices, microservices, or browser tabs with no central lock.',
          'Pro: Harder for outsiders to guess record totals or iterate over /orders/1, /orders/2, /orders/3.',
          'Trade-off: Random UUID v4 values take 16 bytes (36 characters as text) vs. 4–8 bytes for integers, and random insertion order can fragment classic database B-tree indexes.',
        ],
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Avoid these issues when using UUIDs in production schemas:'],
        bullets: [
          'Generating IDs with Math.random(), which is not cryptographically strong and increases collision risk.',
          'Treating a UUID alone as authentication or access control—always enforce server-side authorization checks.',
          'Forgetting case normalization when comparing UUID strings across different languages or databases (lowercase canonical form is standard).',
        ],
      },
    ],
    faqs: [
      {
        question: 'Should UUIDs be generated with Math.random()?',
        answer: 'No. Always use a cryptographic generator like crypto.randomUUID() or crypto.getRandomValues().',
      },
      {
        question: 'What is the difference between UUID v4 and v7?',
        answer: 'UUID v4 is purely random. UUID v7 (standardized in RFC 9562) prefixes a Unix timestamp so newly created IDs sort roughly chronologically in database indexes.',
      },
    ],
    relatedToolIds: ['uuid-generator', 'hash-generator', 'random-number-generator'],
  },
  {
    slug: 'understanding-html-css-and-js-minification',
    title: 'Understanding HTML, CSS, and JavaScript Minification',
    shortTitle: 'HTML, CSS & JS Minification',
    category: 'developer',
    categoryLabel: 'Developer Education',
    summary: 'See how stripping comments and whitespace speeds up asset delivery alongside gzip and Brotli compression.',
    seoTitle: 'Understanding HTML, CSS & JS Minification | SwiftTools Guides',
    seoDescription: 'Learn what minification removes, how it differs from obfuscation, and when to rely on build tools like Vite or esbuild.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Minification trims bytes without changing runtime behavior.',
      'Pair minification with server-side Brotli or gzip compression for maximum speed.',
      'Keep readable source files in version control and minify only build outputs.',
    ],
    sections: [
      {
        heading: 'What Gets Removed?',
        paragraphs: [
          'Minifiers strip comments, redundant newlines, indentation spaces, and unnecessary trailing semicolons inside CSS blocks. Unlike full AST bundlers (such as esbuild or Terser), lightweight browser minifiers preserve identifier names so snippets remain safe to inspect.',
        ],
        codeExample: '// Before (CSS)\n/* Main card */\n.card {\n  padding: 16px;\n  color: #0f172a;\n}\n\n// After\n.card{padding:16px;color:#0f172a}',
      },
      {
        heading: 'When to Use a Browser Tool vs. a Build Pipeline',
        paragraphs: [
          'Quick online minifiers are handy for shrinking one-off embed snippets, email CSS, or inline scripts. For production websites and web apps, always let a proper build tool (Vite, esbuild, webpack, or Terser) handle minification automatically along with source maps and tree-shaking.',
        ],
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Avoid breaking live pages or hurting maintainability:'],
        bullets: [
          'Editing minified files directly instead of updating the original readable source files.',
          'Minifying JavaScript without automated testing—missing semicolons in hand-written code or regex literals can cause syntax errors in naive whitespace strippers.',
          'Confusing minification with security or encryption—users can always pretty-print minified assets in browser DevTools.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is minification a security measure?',
        answer: 'No. Minified code shrinks payloads; anyone can format it back into readable lines quickly.',
      },
      {
        question: 'Do I still need gzip or Brotli if my files are minified?',
        answer: 'Yes. Minification removes dead characters, while gzip/Brotli compresses repeating patterns. Using both together delivers the smallest downloads.',
      },
    ],
    relatedToolIds: ['html-minifier', 'css-minifier', 'js-minifier', 'json-minifier'],
  },

  // PRODUCTIVITY EDUCATION (5)
  {
    slug: 'how-to-create-a-qr-code',
    title: 'How to Create a Reliable Static QR Code for Print and Web',
    shortTitle: 'How to Create a QR Code',
    category: 'productivity',
    categoryLabel: 'Productivity Education',
    summary: 'Choose static vs. dynamic QR codes, maintain scan contrast, and pick the right resolution for flyers and cards.',
    seoTitle: 'How to Create a QR Code That Scans Reliably | SwiftTools Guides',
    seoDescription: 'Step-by-step guide to generating permanent static QR codes with proper contrast, quiet zone margins, and print sizing.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    featured: true,
    keyTakeaways: [
      'Static QR codes encode your exact URL permanently—no subscription or tracking redirect.',
      'Always keep dark foreground modules on a light background with a visible margin.',
      'Export 1024px PNG or vector SVG for physical print materials.',
    ],
    sections: [
      {
        heading: 'Static vs. Dynamic QR Codes',
        paragraphs: [
          'Static codes store your destination directly inside the black-and-white grid, meaning they never expire as long as your website remains live. Dynamic codes point to a shortlink service so you can edit the target later—convenient, though dependent on the vendor staying active.',
        ],
      },
      {
        heading: 'Print Size Rule of Thumb',
        paragraphs: [
          'For handheld scanning (menus, business cards), print at least 2 cm × 2 cm (0.8 inches). For signage scanned from further away, aim for a 10:1 distance-to-size ratio (e.g., 10 cm wide if scanned from 1 meter away).',
        ],
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Most unscannable QR codes fail because of one of these simple errors:'],
        bullets: [
          'Using low-contrast brand colors (such as light gray or pastel yellow on white) instead of a dark foreground on a light background.',
          'Inverting colors (white modules on a dark box), which confuses older camera scanners.',
          'Cropping away the blank "quiet zone" margin surrounding the code.',
          'Packing huge paragraphs or long tracking URLs into a tiny print square, making modules too dense to focus on.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Should I test printed QR codes before a large print run?',
        answer: 'Always test a single paper proof on both iOS and Android cameras under normal lighting first.',
      },
      {
        question: 'Which error correction level should I choose?',
        answer: 'Level M (15%) balances compact size and reliability for most URLs. Use Q (25%) or H (30%) for outdoor flyers or stickers that may get scuffed.',
      },
    ],
    relatedToolIds: ['qr-generator', 'qr-scanner', 'url-encoder'],
  },
  {
    slug: 'how-to-calculate-percentage',
    title: 'How to Calculate Percentage, Change, and Discounts Easily',
    shortTitle: 'How to Calculate Percentage',
    category: 'productivity',
    categoryLabel: 'Productivity Education',
    summary: 'Master the three everyday percentage formulas with clear worked examples for finance, shopping, and grades.',
    seoTitle: 'How to Calculate Percentage & Percent Change | SwiftTools Guides',
    seoDescription: 'Simple worked formulas for X% of Y, finding a percentage ratio, and calculating percentage increase or decrease.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'X% of Y = (X ÷ 100) × Y.',
      'What % is X of Y = (X ÷ Y) × 100.',
      '% Change = ((New − Old) ÷ |Old|) × 100.',
    ],
    sections: [
      {
        heading: 'Worked Everyday Examples',
        paragraphs: [
          'Percentages simplify comparisons between different scales:',
        ],
        bullets: [
          '15% tip on $80: (15 ÷ 100) × 80 = $12.00.',
          'Score of 42 out of 50: (42 ÷ 50) × 100 = 84%.',
          'Price rose from $50 to $65: ((65 − 50) ÷ 50) × 100 = +30%.',
          'Original price before 8% sales tax if total is $108: 108 ÷ 1.08 = $100.00.',
        ],
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Three calculation traps catch people constantly:'],
        bullets: [
          'Adding stacked discounts together (20% off + 10% off is 28% off total, not 30%).',
          'Subtracting tax directly from a tax-inclusive total ($108 − 8% = $99.36 is wrong; divide by 1.08 instead).',
          'Assuming a 50% drop followed by a 50% increase returns to the starting value—$100 down 50% is $50; up 50% from $50 is only $75.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is a 20% discount followed by another 10% discount equal to 30% off?',
        answer: 'No. The second 10% applies to the reduced 80% price, giving 28% off total (1 − 0.8 × 0.9 = 0.28).',
      },
      {
        question: 'What is the difference between markup and profit margin?',
        answer: 'Markup divides profit by cost ((Price − Cost) ÷ Cost). Profit margin divides profit by selling price ((Price − Cost) ÷ Price). A $50 item sold for $100 has a 100% markup but a 50% margin.',
      },
    ],
    relatedToolIds: ['percentage-calculator', 'discount-calculator', 'sales-tax-calculator', 'profit-margin-calculator'],
  },
  {
    slug: 'how-to-create-a-professional-invoice',
    title: 'How to Create a Professional Invoice (Freelancers & Small Business)',
    shortTitle: 'Create a Professional Invoice',
    category: 'productivity',
    categoryLabel: 'Productivity Education',
    summary: 'Include every essential billing detail, number invoices cleanly, and clarify payment terms to get paid faster.',
    seoTitle: 'How to Create a Professional Invoice | SwiftTools Guides',
    seoDescription: 'Checklist of required invoice fields, numbering conventions, tax/discount clarity, and clean PDF export.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Include a unique invoice number, issue date, due date, and itemized line descriptions.',
      'Always export invoices as PDF rather than editable documents.',
      'Confirm local tax/VAT requirements with an accountant for your jurisdiction.',
    ],
    sections: [
      {
        heading: 'Essential Invoice Fields',
        paragraphs: ['A clear invoice reduces back-and-forth emails with accounting teams:'],
        bullets: [
          'Your business name, contact email, and billing address.',
          'Client name and billing details.',
          'Sequential invoice number (e.g., INV-2026-001).',
          'Issue date and clear payment terms (e.g., Net 15 or Net 30).',
          'Itemized quantities, unit prices, subtotal, discounts, tax rate, and total due.',
        ],
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Clean invoices help clients approve payment on time without extra follow-ups:'],
        bullets: [
          'Using vague line items like "Services rendered" instead of describing the deliverable, hours, or milestone.',
          'Sending editable Word or spreadsheet files instead of a locked PDF.',
          'Reusing duplicate invoice numbers, which triggers automated rejections in accounting software.',
          'Forgetting to specify the currency clearly (e.g., USD vs. CAD vs. AUD) for international clients.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What is the difference between an invoice and a receipt?',
        answer: 'An invoice requests payment before it is made; a receipt confirms payment has already been received.',
      },
      {
        question: 'Should I use Download PDF or Print → Save as PDF for non-Latin symbols?',
        answer: 'Standard PDF built-in fonts only cover Western Latin characters and €. Use Print → Save as PDF when your invoice includes symbols like ₹, ₦, or non-Latin scripts.',
      },
    ],
    relatedToolIds: ['invoice-generator', 'receipt-generator', 'sales-tax-calculator'],
  },
  {
    slug: 'how-to-organize-digital-files',
    title: 'How to Organize Digital Files with Consistent Naming Rules',
    shortTitle: 'Organize Digital Files',
    category: 'productivity',
    categoryLabel: 'Productivity Education',
    summary: 'Build a predictable folder hierarchy and ISO-dated filename convention that stays searchable for years.',
    seoTitle: 'How to Organize Digital Files & Filenames | SwiftTools Guides',
    seoDescription: 'Practical digital hygiene habits: ISO 8601 dates, avoiding spaces or special characters, and simple version naming.',
    readingTime: '3 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      'Prefix chronological files with YYYY-MM-DD so they sort properly everywhere.',
      'Avoid "final_final_v2" by using clean version numbers like v01, v02.',
    ],
    sections: [
      {
        heading: 'A Safe Cross-Platform Naming Pattern',
        paragraphs: [
          'Lowercase words separated by hyphens or underscores never break URLs, command-line scripts, or email attachments across Windows, macOS, and Linux.',
        ],
        codeExample: '2026-12-21_acme-proposal_v02.pdf\n2026-12-22_acme-invoice-004.pdf\n2026-12-22_logo-primary-dark.svg',
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Avoid habits that make folders impossible to search later:'],
        bullets: [
          'Using ambiguous dates like 03-04-2026 (March 4 in the US vs. April 3 elsewhere) instead of ISO 8601 (2026-04-03).',
          'Sorting versions alphabetically without zero-padding (v1, v10, v2 instead of v01, v02, v10).',
          'Nesting folders 8 levels deep when a flatter structure plus descriptive filenames finds files faster.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Which characters should I avoid in filenames?',
        answer: 'Avoid /, \\, :, *, ?, ", <, >, and | because operating systems reserve them for paths and wildcards.',
      },
      {
        question: 'Should I use hyphens or underscores between words?',
        answer: 'Both work safely across modern systems. Hyphens are preferred for web URLs and SEO assets; underscores are handy for separating distinct metadata blocks like date_project_version.',
      },
    ],
    relatedToolIds: ['filename-generator', 'checklist-maker', 'daily-planner', 'pdf-page-counter'],
  },
  {
    slug: 'how-to-convert-between-common-units',
    title: 'How to Convert Between Common Metric, Imperial, and Digital Units',
    shortTitle: 'Convert Common Units',
    category: 'productivity',
    categoryLabel: 'Productivity Education',
    summary: 'Quick mental anchors and exact conversion factors for length, weight, temperature, volume, and binary storage.',
    seoTitle: 'How to Convert Between Common Units | SwiftTools Guides',
    seoDescription: 'Exact conversion factors for everyday metric/imperial lengths, weights, temperatures, and decimal vs binary storage units.',
    readingTime: '4 min read',
    status: 'published',
    lastReviewed: '2026-12-21',
    keyTakeaways: [
      '1 inch = exactly 2.54 cm; 1 pound = 0.45359237 kg.',
      'Hard drive manufacturers use 1 GB = 1,000 MB (SI); operating systems often report GiB (1,024-based).',
    ],
    sections: [
      {
        heading: 'Core Exact Conversion Constants',
        paragraphs: ['Bookmark these everyday benchmarks:'],
        table: {
          headers: ['From', 'Exact Equivalent'],
          rows: [
            ['1 inch', '2.54 cm'],
            ['1 mile', '1.609344 km'],
            ['1 pound (lb)', '0.45359237 kg'],
            ['0 °C / 100 °C', '32 °F / 212 °F'],
            ['1 US gallon', '3.78541 liters'],
            ['1 GiB', '1,024 MiB (~1.074 GB)'],
          ],
        },
      },
      {
        heading: 'Common Mistakes to Avoid',
        paragraphs: ['Simple unit mix-ups cause costly mistakes in cooking, shipping, and tech:'],
        bullets: [
          'Confusing US gallons (3.785 L) with UK Imperial gallons (4.546 L), which differ by roughly 20%.',
          'Mixing decimal SI units (MB = 1,000,000 bytes) with binary IEC units (MiB = 1,048,576 bytes) when checking file upload limits.',
          'Rounding intermediate steps too early—always convert using full precision and round only the final displayed answer.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why does my 1 TB drive show ~931 GB on my computer?',
        answer: 'Drive makers advertise 1,000,000,000,000 bytes (1 TB), while Windows displays binary TiB/GiB units divided by 1024³ (~931.3 GiB).',
      },
      {
        question: 'How do I convert Celsius to Fahrenheit quickly in my head?',
        answer: 'For an exact result: (°C × 9 ÷ 5) + 32. For a fast mental estimate: double °C and add 30 (e.g., 20 °C ≈ 70 °F; exact is 68 °F).',
      },
    ],
    relatedToolIds: ['length-converter', 'weight-converter', 'temperature-converter', 'data-storage-converter'],
  },
];
