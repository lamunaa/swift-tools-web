import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, FileText, Trash2 } from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { FaqItem, SeoSection } from '../components/SeoSection';

interface WordCounterViewProps {
  onBackHome: () => void;
}

const STOP_WORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for',
  'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his',
  'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my',
  'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up', 'out', 'if',
  'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like',
  'time', 'no', 'just', 'him', 'know', 'take', 'into', 'your', 'good', 'some',
  'could', 'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only',
  'come', 'its', 'over', 'also', 'back', 'after', 'use', 'two', 'how', 'our',
  'work', 'first', 'well', 'way', 'even', 'new', 'want', 'because', 'any',
  'these', 'give', 'day', 'most', 'us', 'is', 'are', 'was', 'were', 'been',
  'has', 'had', 'am', 'did', 'does', 'very',
]);

const SAMPLE_TEXT = `Writing clear, concise copy is essential across modern digital platforms. Whether you are drafting a search-optimized meta description, a thoughtful LinkedIn update, or a long-form product guide, tracking your exact word count and character budget keeps your message sharp.

Good editors remove filler words, check keyword density naturally, and verify reading time before hitting publish. With client-side browser tools, your drafts remain private on your own machine from first sentence to final export.`;

const FAQS: FaqItem[] = [
  {
    question: 'How is estimated reading time calculated?',
    answer:
      'SwiftTools calculates reading time using the standard adult silent reading average of 200 words per minute (WPM). For short passages under one minute, the counter displays estimated seconds so you can pace social posts or spoken introductions accurately.',
  },
  {
    question: 'Why does keyword density filter out common stop words?',
    answer:
      'Common connecting words like "the", "and", or "is" naturally dominate every English paragraph. Filtering stop words by default highlights meaningful topic keywords. You can toggle stop-word filtering off at any time to inspect raw word frequency across every token.',
  },
  {
    question: 'Is my text stored or sent anywhere when I paste it here?',
    answer:
      'No. All counting, sentence detection, and keyword frequency analysis execute directly inside your browser via JavaScript. Your text never leaves your device or touches a remote server.',
  },
];

export const WordCounterView: React.FC<WordCounterViewProps> = ({ onBackHome }) => {
  const [text, setText] = useState('');
  const [excludeStopWords, setExcludeStopWords] = useState(true);
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const wordsArray = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = wordsArray.length;
    const charsWithSpaces = text.length;
    const charsWithoutSpaces = text.replace(/\s/g, '').length;

    const sentences = trimmed
      ? trimmed
          .split(/[.!?]+(?:\s+|$)/)
          .map((s) => s.trim())
          .filter(Boolean).length
      : 0;

    const paragraphs = trimmed
      ? trimmed
          .split(/\n\s*\n+/)
          .map((p) => p.trim())
          .filter(Boolean).length
      : 0;

    const totalSeconds = Math.round((wordCount / 200) * 60);
    let readingTime = '0 sec';
    if (wordCount > 0) {
      if (totalSeconds < 60) {
        readingTime = `${Math.max(1, totalSeconds)} sec`;
      } else {
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        readingTime = secs > 0 ? `${mins} min ${secs} sec` : `${mins} min`;
      }
    }

    // Top 5 keyword density
    const freqMap = new Map<string, number>();
    let analyzedTotal = 0;

    for (const rawWord of wordsArray) {
      const cleaned = rawWord.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '');
      if (!cleaned || cleaned.length < 2) continue;
      if (excludeStopWords && STOP_WORDS.has(cleaned)) continue;
      analyzedTotal += 1;
      freqMap.set(cleaned, (freqMap.get(cleaned) || 0) + 1);
    }

    const topKeywords = Array.from(freqMap.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 5)
      .map(([word, count]) => ({
        word,
        count,
        percentage: wordCount > 0 ? ((count / wordCount) * 100).toFixed(1) : '0.0',
        analyzedShare: analyzedTotal > 0 ? Math.round((count / analyzedTotal) * 100) : 0,
      }));

    return {
      wordCount,
      charsWithSpaces,
      charsWithoutSpaces,
      sentences,
      paragraphs,
      readingTime,
      topKeywords,
    };
  }, [text, excludeStopWords]);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadTxt = () => {
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'swifttools-text.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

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

      {/* Tool Header */}
      <div className="mb-6">
        <p className="text-xs font-medium text-slate-500">
          Text Tools · Instant Local Analysis
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Word &amp; Character Counter
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
          Measure words, character limits, sentence structure, reading time, and top keyword density in real time.
        </p>
      </div>

      {/* Main Tool Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          {/* 6 Real-Time Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pb-5 border-b border-slate-200">
            <div className="p-3 bg-[#F8FAFC] rounded-lg border border-slate-200/80">
              <div className="text-xs text-slate-500 font-medium">Words</div>
              <div className="mt-1 text-xl font-bold text-slate-900 font-mono-tabular">
                {stats.wordCount.toLocaleString()}
              </div>
            </div>
            <div className="p-3 bg-[#F8FAFC] rounded-lg border border-slate-200/80">
              <div className="text-xs text-slate-500 font-medium">Chars (spaces)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 font-mono-tabular">
                {stats.charsWithSpaces.toLocaleString()}
              </div>
            </div>
            <div className="p-3 bg-[#F8FAFC] rounded-lg border border-slate-200/80">
              <div className="text-xs text-slate-500 font-medium">Chars (no spaces)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 font-mono-tabular">
                {stats.charsWithoutSpaces.toLocaleString()}
              </div>
            </div>
            <div className="p-3 bg-[#F8FAFC] rounded-lg border border-slate-200/80">
              <div className="text-xs text-slate-500 font-medium">Sentences</div>
              <div className="mt-1 text-xl font-bold text-slate-900 font-mono-tabular">
                {stats.sentences.toLocaleString()}
              </div>
            </div>
            <div className="p-3 bg-[#F8FAFC] rounded-lg border border-slate-200/80">
              <div className="text-xs text-slate-500 font-medium">Paragraphs</div>
              <div className="mt-1 text-xl font-bold text-slate-900 font-mono-tabular">
                {stats.paragraphs.toLocaleString()}
              </div>
            </div>
            <div className="p-3 bg-[#F8FAFC] rounded-lg border border-slate-200/80">
              <div className="text-xs text-slate-500 font-medium">Read Time</div>
              <div className="mt-1 text-lg font-bold text-[#2563EB] font-mono-tabular truncate">
                {stats.readingTime}
              </div>
            </div>
          </div>

          {/* Textarea */}
          <div className="mt-5">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="word-counter-input" className="text-sm font-semibold text-slate-800">
                Your Text
              </label>
              {!text && (
                <button
                  type="button"
                  onClick={() => setText(SAMPLE_TEXT)}
                  className="text-xs font-medium text-[#2563EB] hover:underline"
                >
                  Load sample text
                </button>
              )}
            </div>
            <textarea
              id="word-counter-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={11}
              placeholder="Paste or start typing your article, essay, social media post, or meta description here..."
              className="w-full p-4 bg-[#F8FAFC] border border-slate-300 rounded-lg text-sm sm:text-base text-slate-900 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 resize-y"
            />
          </div>

          {/* Action Buttons */}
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
                  <span>Copy Text</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadTxt}
              disabled={!text}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download as .txt</span>
            </button>

            <button
              type="button"
              onClick={() => setText('')}
              disabled={!text}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-300 hover:text-red-600 hover:border-red-200 hover:bg-red-50/40 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 ml-auto"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Clear Text</span>
            </button>
          </div>
        </div>

        {/* Right Sidebar: Top 5 Keyword Density */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Top 5 Keyword Density
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Word frequency &amp; share of total words
              </p>
            </div>
            <FileText className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          </div>

          <label className="mt-4 flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={excludeStopWords}
              onChange={(e) => setExcludeStopWords(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
            />
            <span>Ignore common stop words (the, and, is)</span>
          </label>

          {stats.topKeywords.length > 0 ? (
            <ul className="mt-5 space-y-3.5">
              {stats.topKeywords.map((item, index) => (
                <li key={item.word} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-900 truncate">
                      {index + 1}. {item.word}
                    </span>
                    <span className="font-mono-tabular text-xs text-slate-600 shrink-0 ml-2">
                      {item.count}× · {item.percentage}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] rounded-full transition-all duration-150"
                      style={{ width: `${Math.min(100, Math.max(8, item.analyzedShare))}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 py-8 px-4 bg-[#F8FAFC] border border-dashed border-slate-200 rounded-lg text-center">
              <p className="text-sm font-medium text-slate-600">No keywords yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Enter text on the left to inspect your top five repeating terms and percentages.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* AdSense Space Below Tool */}
      <AdBanner className="mt-8" />

      {/* 400+ Word SEO Guide & 3-Question FAQ */}
      <SeoSection
        title="Character Limits Guide for Social Media and Google Meta Tags"
        subtitle="Use exact character and word budgets to prevent awkward truncation across search snippets and social feeds."
        faqs={FAQS}
      >
        <p>
          Every publishing platform enforces strict display thresholds. When a headline, post, or search snippet crosses a platform&rsquo;s visible boundary, readers see an ellipsis instead of your call to action. Checking your character count—both with and without spaces—before publishing ensures your opening hook lands intact on desktop and mobile screens alike.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          1. Google Search Meta Tags (Title &amp; Description)
        </h3>
        <p>
          Google evaluates title tags by pixel width (roughly 580 pixels on desktop), which translates to approximately <strong>50 to 60 characters</strong> including spaces. Keeping titles within 60 characters minimizes rewriting and truncation in search results. For meta descriptions, aim for <strong>120 to 155 characters</strong> on desktop and under 120 characters if your audience searches primarily on mobile devices. Summarize the exact utility of the page and place primary keywords early.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          2. X (Formerly Twitter) Post Limits
        </h3>
        <p>
          Standard X accounts are capped at <strong>280 characters</strong> per post, with links counting as 23 characters regardless of URL length. However, data across engagement studies consistently shows that concise posts between <strong>70 and 110 characters</strong> leave breathing room for retweets with commentary and are scanned faster in fast-moving timelines.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          3. Instagram Captions &amp; Bios
        </h3>
        <p>
          Instagram allows up to <strong>2,200 characters</strong> in a post caption and up to 30 hashtags, yet mobile feeds fold captions behind a &ldquo;more&rdquo; link after roughly <strong>125 characters</strong>. Place your strongest point or question inside those first 125 characters. Instagram profile bios are capped strictly at <strong>150 characters</strong>, making every character count.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          4. LinkedIn Posts, Headlines &amp; Articles
        </h3>
        <p>
          LinkedIn standard feed updates support up to <strong>3,000 characters</strong>, while the &ldquo;See more&rdquo; fold triggers near <strong>140 to 210 characters</strong> depending on line breaks. Your LinkedIn profile headline allows <strong>220 characters</strong>—enough to pair your role with a clear specialty without crowding search results. For long-form LinkedIn articles, sweet-spot readability sits between 1,000 and 1,500 words (roughly 5 to 7 minutes of reading time).
        </p>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left border-collapse border border-slate-200 text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-2.5 px-3 font-semibold text-slate-900">Platform / Tag</th>
                <th className="py-2.5 px-3 font-semibold text-slate-900">Maximum Limit</th>
                <th className="py-2.5 px-3 font-semibold text-slate-900">Recommended Visible Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono-tabular text-xs sm:text-sm">
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-800">Google Title Tag</td>
                <td className="py-2.5 px-3 text-slate-600">~600 px</td>
                <td className="py-2.5 px-3 text-slate-700">50–60 chars</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-800">Google Meta Description</td>
                <td className="py-2.5 px-3 text-slate-600">~920 px</td>
                <td className="py-2.5 px-3 text-slate-700">120–155 chars</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-800">X (Standard Post)</td>
                <td className="py-2.5 px-3 text-slate-600">280 chars</td>
                <td className="py-2.5 px-3 text-slate-700">70–110 chars</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-800">Instagram Caption / Bio</td>
                <td className="py-2.5 px-3 text-slate-600">2,200 / 150 chars</td>
                <td className="py-2.5 px-3 text-slate-700">First 125 chars above fold</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-800">LinkedIn Feed Post</td>
                <td className="py-2.5 px-3 text-slate-600">3,000 chars</td>
                <td className="py-2.5 px-3 text-slate-700">First 140–210 chars</td>
              </tr>
            </tbody>
          </table>
        </div>
      </SeoSection>
    </div>
  );
};
