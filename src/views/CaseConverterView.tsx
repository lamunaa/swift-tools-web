import React, { useState } from 'react';
import { ArrowLeft, Check, Copy, RotateCcw, Trash2 } from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { FaqItem, SeoSection } from '../components/SeoSection';

interface CaseConverterViewProps {
  onBackHome: () => void;
}

const SMALL_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on',
  'or', 'per', 'so', 'the', 'to', 'up', 'via', 'yet',
]);

function toTitleCase(input: string): string {
  return input
    .toLowerCase()
    .split(/(\s+)/)
    .map((token, idx, arr) => {
      if (/^\s+$/.test(token)) return token;
      const isFirst = idx === 0;
      const isLast = idx === arr.length - 1;
      const clean = token.replace(/[^a-z0-9]/gi, '');
      if (!isFirst && !isLast && SMALL_WORDS.has(clean)) {
        return token;
      }
      return token.replace(/^([^a-zA-Z0-9]*)([a-zA-Z0-9])/, (_, prefix, ch) => prefix + ch.toUpperCase());
    })
    .join('');
}

function toSentenceCase(input: string): string {
  const lowered = input.toLowerCase();
  return lowered.replace(/(^\s*|[.!?]\s+|\n\s*)([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase());
}

function toAlternatingCase(input: string): string {
  let toggle = false;
  return Array.from(input)
    .map((ch) => {
      if (/[a-zA-Z]/.test(ch)) {
        const result = toggle ? ch.toUpperCase() : ch.toLowerCase();
        toggle = !toggle;
        return result;
      }
      return ch;
    })
    .join('');
}

const FAQS: FaqItem[] = [
  {
    question: 'What is the difference between Title Case and Sentence Case?',
    answer:
      'Title Case capitalizes the first and last words along with major nouns, verbs, adjectives, and adverbs while keeping short articles and prepositions lowercase. Sentence case capitalizes only the first word of each sentence and proper nouns, matching natural prose.',
  },
  {
    question: 'Does "Remove Extra Spaces" delete single spaces between words?',
    answer:
      'No. Remove Extra Spaces collapses consecutive spaces or tabs into a single clean space and trims leading or trailing whitespace from each line, keeping normal word spacing intact.',
  },
  {
    question: 'Can I undo a text transformation if I click the wrong button?',
    answer:
      'Yes. SwiftTools keeps your previous state before each transformation so you can click Undo Step to revert immediately without losing your original text.',
  },
];

export const CaseConverterView: React.FC<CaseConverterViewProps> = ({ onBackHome }) => {
  const [text, setText] = useState('');
  const [previousText, setPreviousText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [lastAction, setLastAction] = useState<string>('');

  const applyTransform = (label: string, fn: (val: string) => string) => {
    if (!text) return;
    setPreviousText(text);
    setText(fn(text));
    setLastAction(label);
  };

  const handleUndo = () => {
    if (previousText === null) return;
    setText(previousText);
    setPreviousText(null);
    setLastAction('Reverted previous change');
  };

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const charCount = text.length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div>
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#2563EB] transition-colors mb-5"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>All Tools</span>
      </button>

      <div className="mb-6">
        <p className="text-xs font-medium text-slate-500">
          Text Tools · Instant Case &amp; Whitespace Cleanup
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Case Converter &amp; Text Cleaner
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
          Fix accidental Caps Lock, standardize blog headlines, strip unwanted line breaks, and normalize messy pasted text in one click.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        {/* Transformation Buttons */}
        <div className="pb-5 border-b border-slate-200">
          <div className="text-xs font-semibold text-slate-500 mb-2.5">
            Case Transformations &amp; Text Cleaning
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!text}
              onClick={() => applyTransform('Converted to UPPERCASE', (v) => v.toUpperCase())}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-[#2563EB] hover:text-white text-slate-800 rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              UPPERCASE
            </button>
            <button
              type="button"
              disabled={!text}
              onClick={() => applyTransform('Converted to lowercase', (v) => v.toLowerCase())}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-[#2563EB] hover:text-white text-slate-800 rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              lowercase
            </button>
            <button
              type="button"
              disabled={!text}
              onClick={() => applyTransform('Converted to Title Case', toTitleCase)}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-[#2563EB] hover:text-white text-slate-800 rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              Title Case
            </button>
            <button
              type="button"
              disabled={!text}
              onClick={() => applyTransform('Converted to Sentence case', toSentenceCase)}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-[#2563EB] hover:text-white text-slate-800 rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              Sentence case
            </button>
            <button
              type="button"
              disabled={!text}
              onClick={() => applyTransform('Converted to aLtErNaTiNg cAsE', toAlternatingCase)}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-[#2563EB] hover:text-white text-slate-800 rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              aLtErNaTiNg cAsE
            </button>
            <button
              type="button"
              disabled={!text}
              onClick={() =>
                applyTransform('Removed extra spaces', (v) =>
                  v
                    .split('\n')
                    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
                    .join('\n')
                    .replace(/\n{3,}/g, '\n\n')
                )
              }
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-[#2563EB] hover:text-white text-slate-800 rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              Remove Extra Spaces
            </button>
            <button
              type="button"
              disabled={!text}
              onClick={() =>
                applyTransform('Removed line breaks', (v) =>
                  v.replace(/[\r\n]+/g, ' ').replace(/\s{2,}/g, ' ').trim()
                )
              }
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-[#2563EB] hover:text-white text-slate-800 rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              Remove Line Breaks
            </button>
            <button
              type="button"
              disabled={!text}
              onClick={() =>
                applyTransform('Reversed text', (v) => Array.from(v).reverse().join(''))
              }
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold bg-slate-100 hover:bg-[#2563EB] hover:text-white text-slate-800 rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              Reverse Text
            </button>
          </div>
        </div>

        {/* Textarea */}
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label htmlFor="case-converter-input" className="text-sm font-semibold text-slate-800">
              Input &amp; Output Text
            </label>
            <div className="flex items-center gap-3 text-xs text-slate-500 font-mono-tabular">
              {lastAction && <span className="font-sans text-[#2563EB]">{lastAction}</span>}
              <span>{wordCount} words</span>
              <span aria-hidden="true">·</span>
              <span>{charCount} chars</span>
            </div>
          </div>

          <textarea
            id="case-converter-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={10}
            placeholder="Paste or type your text here, then select any case conversion or cleanup button above..."
            className="w-full p-4 bg-[#F8FAFC] border border-slate-300 rounded-lg text-sm sm:text-base text-slate-900 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 resize-y"
          />
        </div>

        {/* Footer Actions */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!text}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy to Clipboard</span>
              </>
            )}
          </button>

          {previousText !== null && (
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Undo Step</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setText('');
              setPreviousText(null);
              setLastAction('');
            }}
            disabled={!text}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-300 hover:text-red-600 hover:border-red-200 hover:bg-red-50/40 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 ml-auto"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* AdSense Space Below Tool */}
      <AdBanner className="mt-8" />

      {/* 350+ Word SEO Guide & FAQ */}
      <SeoSection
        title="Title Case vs. Sentence Case: Formatting Rules Explained"
        subtitle="Choosing the right capitalization style improves readability, editorial consistency, and user trust across headlines and interfaces."
        faqs={FAQS}
      >
        <p>
          Consistent capitalization is one of the fastest ways to make an article, interface, or report look polished. When writers copy content from PDFs, emails, or spreadsheets, hidden line breaks, double spaces, and mismatched casing frequently slip into the draft. Knowing when to apply <strong>Title Case</strong> versus <strong>Sentence case</strong> helps you format headings cleanly before publishing.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          When to Use Title Case
        </h3>
        <p>
          Title Case is the traditional standard for book titles, journalism headlines, blog post H1 headings, and formal report covers. Under AP and Chicago style rules, you capitalize the first word, the last word, and all principal words—nouns, pronouns, verbs, adjectives, adverbs, and subordinating conjunctions. Short articles (<em>a, an, the</em>), coordinating conjunctions (<em>and, but, for, nor, or, so, yet</em>), and short prepositions (<em>at, by, for, in, of, on, to</em>) stay lowercase unless they open or close the title. For example: <em>&ldquo;A Complete Guide to Speeding Up Your Website.&rdquo;</em>
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          When to Use Sentence Case
        </h3>
        <p>
          Sentence case mirrors normal conversational writing: only the very first letter of the heading and genuine proper nouns (brand names, cities, people, or acronyms like PDF and PNG) are capitalized. Modern software interfaces, documentation portals, and UX teams increasingly prefer Sentence case for subheadings, form labels, and navigation buttons because readers recognize word shapes faster and it avoids feeling overly formal or promotional.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          Cleaning Whitespace and Line Breaks After Pasting
        </h3>
        <p>
          Copying paragraphs out of a PDF document often inserts hard newline breaks at the end of every visual column, breaking sentences across awkward lines. Running <strong>Remove Line Breaks</strong> followed by <strong>Remove Extra Spaces</strong> rejoins broken paragraphs into smooth, continuous text ready for your CMS or word processor.
        </p>
      </SeoSection>
    </div>
  );
};
