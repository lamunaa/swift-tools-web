import React, { useMemo, useState } from 'react';
import { Download, Undo2 } from 'lucide-react';
import { csvCell, downloadTextFile, escapeRegExp } from '../utils/format';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  ClearButton,
  CopyButton,
  INPUT_CLS,
  LABEL_CLS,
  SectionCard,
  StatTile,
  TEXTAREA_CLS,
} from '../components/ToolUiPrimitives';

const SAMPLE_PROSE =
  'SwiftTools helps students, writers, and developers handle everyday text tasks right inside the browser. Clear writing saves readers time. Short sentences improve comprehension, while structured paragraphs guide attention naturally from one idea to the next.\n\nPaste your own draft here to count words, check readability, inspect keyword density, or clean up awkward formatting without uploading anything to a server.';

function countWords(text: string): number {
  const matches = text.trim().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu);
  return matches ? matches.length : 0;
}

function splitSentences(text: string): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  return cleaned
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && /[\p{L}\p{N}]/u.test(s));
}

function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

function analyzeText(text: string) {
  const words = countWords(text);
  const chars = text.length;
  const charsNoSpaces = text.replace(/\s/g, '').length;
  const sentences = splitSentences(text).length;
  const paragraphs = text.trim() ? text.trim().split(/\n\s*\n+/).filter((p) => p.trim()).length : 0;
  const lines = text ? text.split(/\r?\n/).length : 0;
  const readMins = words / 200;
  const speakMins = words / 130;
  const avgWordLen = words > 0 ? text.replace(/[^\p{L}\p{N}]/gu, '').length / words : 0;
  const avgSentenceLen = sentences > 0 ? words / sentences : 0;
  return { words, chars, charsNoSpaces, sentences, paragraphs, lines, readMins, speakMins, avgWordLen, avgSentenceLen };
}

function formatDuration(mins: number): string {
  if (mins <= 0) return '0 sec';
  const totalSec = Math.round(mins * 60);
  if (totalSec < 60) return `${totalSec} sec`;
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return s === 0 ? `${m} min` : `${m}m ${s}s`;
}

/* ---------------- 1. WORD COUNTER ---------------- */
const WordCounterTool: React.FC = () => {
  const [text, setText] = useState('');
  const s = useMemo(() => analyzeText(text), [text]);

  return (
    <SectionCard className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatTile label="Words" value={s.words.toLocaleString()} highlight />
        <StatTile label="Characters" value={s.chars.toLocaleString()} />
        <StatTile label="No Spaces" value={s.charsNoSpaces.toLocaleString()} />
        <StatTile label="Sentences" value={s.sentences.toLocaleString()} />
        <StatTile label="Paragraphs" value={s.paragraphs.toLocaleString()} />
        <StatTile label="Reading Time" value={formatDuration(s.readMins)} />
      </div>
      <textarea
        rows={9}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste your text here..."
        aria-label="Text to count words"
        className={TEXTAREA_CLS}
      />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setText(SAMPLE_PROSE)} className={BTN_SECONDARY}>Load Example</button>
        <CopyButton text={text} label="Copy Text" />
        <button type="button" disabled={!text} onClick={() => downloadTextFile(text, 'document.txt')} className={BTN_SECONDARY}>
          <Download className="w-4 h-4" /><span>Download .txt</span>
        </button>
        <ClearButton onClick={() => setText('')} disabled={!text} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 2. CHARACTER COUNTER ---------------- */
const CharacterCounterTool: React.FC = () => {
  const [text, setText] = useState('');
  const len = text.length;
  const noSpaces = text.replace(/\s/g, '').length;
  const bytes = new TextEncoder().encode(text).length;

  const limits = [
    { label: 'SEO Meta Title', max: 60 },
    { label: 'SEO Meta Description', max: 160 },
    { label: 'SMS Segment (GSM)', max: 160 },
    { label: 'X / Twitter Post', max: 280 },
    { label: 'Instagram Caption', max: 2200 },
    { label: 'LinkedIn Post', max: 3000 },
  ];

  return (
    <SectionCard className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatTile label="Characters" value={len.toLocaleString()} highlight />
        <StatTile label="Without Spaces" value={noSpaces.toLocaleString()} />
        <StatTile label="Words" value={countWords(text).toLocaleString()} />
        <StatTile label="UTF-8 Bytes" value={bytes.toLocaleString()} />
      </div>
      <textarea rows={7} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste copy to check character limits..." className={TEXTAREA_CLS} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {limits.map((lim) => {
          const pct = Math.min(100, (len / lim.max) * 100);
          const over = len > lim.max;
          return (
            <div key={lim.label} className="p-3 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="flex justify-between text-xs font-medium mb-1.5">
                <span className="text-slate-700 dark:text-slate-200">{lim.label}</span>
                <span className={`font-mono-tabular ${over ? 'text-red-600 dark:text-red-400 font-bold' : 'text-slate-500'}`}>
                  {len} / {lim.max}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div className={`h-full transition-all ${over ? 'bg-red-500' : 'bg-[#2563EB]'}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setText(SAMPLE_PROSE)} className={BTN_SECONDARY}>Load Example</button>
        <CopyButton text={text} />
        <ClearButton onClick={() => setText('')} disabled={!text} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 3. SENTENCE COUNTER ---------------- */
const SentenceCounterTool: React.FC = () => {
  const [text, setText] = useState('');
  const sentences = useMemo(() => splitSentences(text), [text]);
  const lengths = sentences.map((s) => countWords(s));
  const avg = lengths.length ? (lengths.reduce((a, b) => a + b, 0) / lengths.length).toFixed(1) : '0';
  const longest = lengths.length ? Math.max(...lengths) : 0;

  return (
    <SectionCard className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatTile label="Sentences" value={sentences.length} highlight />
        <StatTile label="Avg Words / Sentence" value={avg} />
        <StatTile label="Longest Sentence" value={`${longest} words`} />
        <StatTile label="Total Words" value={countWords(text)} />
      </div>
      <textarea rows={7} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste paragraphs to inspect sentence lengths..." className={TEXTAREA_CLS} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setText(SAMPLE_PROSE)} className={BTN_SECONDARY}>Load Example</button>
        <ClearButton onClick={() => setText('')} disabled={!text} />
      </div>
      {sentences.length > 0 && (
        <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg max-h-72 overflow-y-auto">
          {sentences.slice(0, 40).map((sent, i) => (
            <li key={i} className="px-4 py-2.5 flex items-start justify-between gap-4 text-sm">
              <span className="text-slate-700 dark:text-slate-300">{sent}</span>
              <span className="font-mono-tabular text-xs text-slate-500 whitespace-nowrap shrink-0">{lengths[i]}w</span>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
};

/* ---------------- 4. READING TIME CALCULATOR ---------------- */
const ReadingTimeTool: React.FC = () => {
  const [text, setText] = useState('');
  const [readWpm, setReadWpm] = useState(200);
  const [speakWpm, setSpeakWpm] = useState(130);
  const words = useMemo(() => countWords(text), [text]);

  return (
    <SectionCard className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="rt-read" className={LABEL_CLS}>Reading Speed: {readWpm} WPM</label>
          <input id="rt-read" type="range" min={100} max={400} step={10} value={readWpm} onChange={(e) => setReadWpm(Number(e.target.value))} className="w-full" />
        </div>
        <div>
          <label htmlFor="rt-speak" className={LABEL_CLS}>Speaking Speed: {speakWpm} WPM</label>
          <input id="rt-speak" type="range" min={90} max={220} step={5} value={speakWpm} onChange={(e) => setSpeakWpm(Number(e.target.value))} className="w-full" />
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatTile label="Silent Reading" value={formatDuration(words / readWpm)} highlight />
        <StatTile label="Speaking Aloud" value={formatDuration(words / speakWpm)} />
        <StatTile label="Skimming (350 WPM)" value={formatDuration(words / 350)} />
        <StatTile label="Word Count" value={words.toLocaleString()} />
      </div>
      <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste an article, script, or presentation notes..." className={TEXTAREA_CLS} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setText(SAMPLE_PROSE)} className={BTN_SECONDARY}>Load Example</button>
        <ClearButton onClick={() => setText('')} disabled={!text} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 5. CASE CONVERTER ---------------- */
function splitIdentifierWords(input: string): string[] {
  return input
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_\-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const CaseConverterTool: React.FC = () => {
  const [text, setText] = useState('');
  const [prevText, setPrevText] = useState<string | null>(null);

  const apply = (fn: (t: string) => string) => {
    setPrevText(text);
    setText(fn(text));
  };

  const toSentence = (s: string) =>
    s.toLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (m) => m.toUpperCase());

  const toTitle = (s: string) =>
    s.toLowerCase().replace(/\b\p{L}/gu, (m) => m.toUpperCase());

  const toAlternating = (s: string) => {
    let flip = false;
    return s.split('').map((c) => (/[a-zA-Z]/.test(c) ? ((flip = !flip) ? c.toUpperCase() : c.toLowerCase()) : c)).join('');
  };

  const toToggle = (s: string) =>
    s.split('').map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join('');

  return (
    <SectionCard className="space-y-4">
      <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter text to convert casing..." className={TEXTAREA_CLS} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => apply((t) => t.toUpperCase())} className={BTN_SECONDARY}>UPPERCASE</button>
        <button type="button" onClick={() => apply((t) => t.toLowerCase())} className={BTN_SECONDARY}>lowercase</button>
        <button type="button" onClick={() => apply(toTitle)} className={BTN_SECONDARY}>Title Case</button>
        <button type="button" onClick={() => apply(toSentence)} className={BTN_SECONDARY}>Sentence case</button>
        <button type="button" onClick={() => apply(toAlternating)} className={BTN_SECONDARY}>aLtErNaTiNg</button>
        <button type="button" onClick={() => apply(toToggle)} className={BTN_SECONDARY}>iNVERSE</button>
        <button type="button" onClick={() => apply((t) => splitIdentifierWords(t).map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase())).join(''))} className={BTN_SECONDARY}>camelCase</button>
        <button type="button" onClick={() => apply((t) => splitIdentifierWords(t).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(''))} className={BTN_SECONDARY}>PascalCase</button>
        <button type="button" onClick={() => apply((t) => splitIdentifierWords(t).map((w) => w.toLowerCase()).join('_'))} className={BTN_SECONDARY}>snake_case</button>
        <button type="button" onClick={() => apply((t) => splitIdentifierWords(t).map((w) => w.toLowerCase()).join('-'))} className={BTN_SECONDARY}>kebab-case</button>
        <button type="button" onClick={() => apply((t) => splitIdentifierWords(t).map((w) => w.toUpperCase()).join('_'))} className={BTN_SECONDARY}>CONSTANT_CASE</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={text} />
        {prevText !== null && (
          <button type="button" onClick={() => { setText(prevText); setPrevText(null); }} className={BTN_SECONDARY}>
            <Undo2 className="w-4 h-4" /><span>Undo</span>
          </button>
        )}
        <button type="button" onClick={() => setText('hello world from swift tools')} className={BTN_SECONDARY}>Load Example</button>
        <ClearButton onClick={() => { setText(''); setPrevText(null); }} disabled={!text} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 6. TEXT CLEANER ---------------- */
const TextCleanerTool: React.FC = () => {
  const [input, setInput] = useState('');
  const [stripHtml, setStripHtml] = useState(true);
  const [smartQuotes, setSmartQuotes] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [collapseSpaces, setCollapseSpaces] = useState(true);
  const [removeNonAscii, setRemoveNonAscii] = useState(false);

  const output = useMemo(() => {
    let out = input;
    if (stripHtml) {
      const doc = new DOMParser().parseFromString(out, 'text/html');
      out = doc.body.textContent || '';
    }
    if (smartQuotes) {
      out = out.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-');
    }
    if (removeNonAscii) {
      out = out.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '');
    }
    let lines = out.split(/\r?\n/);
    if (trimLines) lines = lines.map((l) => l.trim());
    if (collapseSpaces) lines = lines.map((l) => l.replace(/[ \t]+/g, ' '));
    if (removeEmpty) lines = lines.filter((l) => l.length > 0);
    return lines.join('\n');
  }, [input, stripHtml, smartQuotes, trimLines, removeEmpty, collapseSpaces, removeNonAscii]);

  return (
    <SectionCard className="space-y-4">
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-700 dark:text-slate-300">
        {[
          ['Strip HTML tags', stripHtml, setStripHtml],
          ['Normalize smart quotes & dashes', smartQuotes, setSmartQuotes],
          ['Trim each line', trimLines, setTrimLines],
          ['Remove empty lines', removeEmpty, setRemoveEmpty],
          ['Collapse multiple spaces', collapseSpaces, setCollapseSpaces],
          ['Strip non-ASCII characters', removeNonAscii, setRemoveNonAscii],
        ].map(([label, checked, setter]) => (
          <label key={label as string} className="inline-flex items-center gap-2">
            <input type="checkbox" checked={checked as boolean} onChange={(e) => (setter as (v: boolean) => void)(e.target.checked)} />
            <span>{label as string}</span>
          </label>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLS}>Messy Input</label>
          <textarea rows={9} value={input} onChange={(e) => setInput(e.target.value)} placeholder={'<p>  “Hello”   world! </p>\n\n  Extra   spaces here.  '} className={TEXTAREA_CLS} />
        </div>
        <div>
          <label className={LABEL_CLS}>Cleaned Output</label>
          <textarea rows={9} readOnly value={output} className={TEXTAREA_CLS} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} label="Copy Clean Text" />
        <button type="button" onClick={() => setInput('<p>  “Hello”   world! </p>\n\n  Extra   spaces — cleaned.  ')} className={BTN_SECONDARY}>Load Example</button>
        <ClearButton onClick={() => setInput('')} disabled={!input} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 7. DUPLICATE LINE REMOVER ---------------- */
const DuplicateLineRemoverTool: React.FC = () => {
  const [input, setInput] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [trimFirst, setTrimFirst] = useState(true);

  const result = useMemo(() => {
    const lines = input ? input.split(/\r?\n/) : [];
    const seen = new Set<string>();
    const unique: string[] = [];
    let removed = 0;
    for (const raw of lines) {
      const processed = trimFirst ? raw.trim() : raw;
      const key = caseSensitive ? processed : processed.toLowerCase();
      if (seen.has(key)) {
        removed++;
      } else {
        seen.add(key);
        unique.push(processed);
      }
    }
    return { text: unique.join('\n'), origCount: lines.length, uniqueCount: unique.length, removed };
  }, [input, caseSensitive, trimFirst]);

  return (
    <SectionCard className="space-y-4">
      <div className="flex flex-wrap gap-5 text-sm">
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} /><span>Case-sensitive matching</span></label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={trimFirst} onChange={(e) => setTrimFirst(e.target.checked)} /><span>Trim whitespace before comparing</span></label>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <StatTile label="Original Lines" value={result.origCount} />
        <StatTile label="Unique Lines" value={result.uniqueCount} highlight />
        <StatTile label="Duplicates Removed" value={result.removed} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea rows={9} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste one item per line..." className={TEXTAREA_CLS} />
        <textarea rows={9} readOnly value={result.text} placeholder="Unique lines appear here..." className={TEXTAREA_CLS} />
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={result.text} label="Copy Unique Lines" />
        <button type="button" onClick={() => setInput('apple\nbanana\nApple\norange\nbanana\npear')} className={BTN_SECONDARY}>Load Example</button>
        <ClearButton onClick={() => setInput('')} disabled={!input} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 8. REMOVE EXTRA SPACES ---------------- */
const RemoveExtraSpacesTool: React.FC = () => {
  const [input, setInput] = useState('');
  const [collapseBlankLines, setCollapseBlankLines] = useState(true);
  const output = useMemo(() => {
    let out = input.split(/\r?\n/).map((l) => l.replace(/[ \t]+/g, ' ').trim()).join('\n');
    if (collapseBlankLines) out = out.replace(/\n{3,}/g, '\n\n');
    return out.trim();
  }, [input, collapseBlankLines]);

  return (
    <SectionCard className="space-y-4">
      <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={collapseBlankLines} onChange={(e) => setCollapseBlankLines(e.target.checked)} /><span>Collapse extra blank lines</span></label>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea rows={8} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste text with double or trailing spaces..." className={TEXTAREA_CLS} />
        <textarea rows={8} readOnly value={output} className={TEXTAREA_CLS} />
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} label="Copy Cleaned Text" />
        <ClearButton onClick={() => setInput('')} disabled={!input} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 9. TEXT REVERSER ---------------- */
const TextReverserTool: React.FC = () => {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'chars' | 'words' | 'lines'>('chars');
  const output = useMemo(() => {
    if (mode === 'chars') return Array.from(input).reverse().join('');
    if (mode === 'words') return input.split(/\s+/).reverse().join(' ');
    return input.split(/\r?\n/).reverse().join('\n');
  }, [input, mode]);

  return (
    <SectionCard className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {([['chars', 'Reverse Characters'], ['words', 'Reverse Word Order'], ['lines', 'Reverse Line Order']] as const).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setMode(id)} className={mode === id ? BTN_PRIMARY : BTN_SECONDARY}>{label}</button>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea rows={7} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text to reverse..." className={TEXTAREA_CLS} />
        <textarea rows={7} readOnly value={output} className={TEXTAREA_CLS} />
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} />
        <ClearButton onClick={() => setInput('')} disabled={!input} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 10. TEXT SORTER ---------------- */
const TextSorterTool: React.FC = () => {
  const [input, setInput] = useState('');
  const [sortMode, setSortMode] = useState<'az' | 'za' | 'num' | 'len' | 'rev' | 'shuffle'>('az');
  const [seed, setSeed] = useState(0);

  const output = useMemo(() => {
    void seed;
    const lines = input ? input.split(/\r?\n/).filter((l) => l.length > 0) : [];
    const copy = [...lines];
    if (sortMode === 'az') copy.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    else if (sortMode === 'za') copy.sort((a, b) => b.localeCompare(a, undefined, { sensitivity: 'base' }));
    else if (sortMode === 'num') copy.sort((a, b) => parseFloat(a) - parseFloat(b));
    else if (sortMode === 'len') copy.sort((a, b) => a.length - b.length);
    else if (sortMode === 'rev') copy.reverse();
    else {
      for (let i = copy.length - 1; i > 0; i--) {
        const arr = new Uint32Array(1);
        crypto.getRandomValues(arr);
        const j = arr[0] % (i + 1);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
    }
    return copy.join('\n');
  }, [input, sortMode, seed]);

  return (
    <SectionCard className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {([['az', 'A → Z'], ['za', 'Z → A'], ['num', 'Numeric'], ['len', 'By Length'], ['rev', 'Reverse'], ['shuffle', 'Shuffle']] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => { setSortMode(id); if (id === 'shuffle') setSeed((s) => s + 1); }}
            className={sortMode === id ? BTN_PRIMARY : BTN_SECONDARY}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea rows={8} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste one item per line..." className={TEXTAREA_CLS} />
        <textarea rows={8} readOnly value={output} className={TEXTAREA_CLS} />
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} label="Copy Sorted List" />
        <button type="button" onClick={() => setInput('Zebra\napple\nMango\nbanana\ncherry')} className={BTN_SECONDARY}>Load Example</button>
        <ClearButton onClick={() => setInput('')} disabled={!input} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 11. TEXT COMPARISON (LCS DIFF) ---------------- */
const TextComparisonTool: React.FC = () => {
  const [left, setLeft] = useState('Line one\nLine two\nLine three\nLine four');
  const [right, setRight] = useState('Line one\nLine two updated\nLine three\nLine five');

  const diff = useMemo(() => {
    const a = left.split(/\r?\n/);
    const b = right.split(/\r?\n/);
    const m = a.length, n = b.length;
    if (m * n > 250000) return [{ type: 'same' as const, text: 'Input too large for instant LCS diff (max ~500×500 lines).' }];
    const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const out: { type: 'same' | 'add' | 'rem'; text: string }[] = [];
    let i = 0, j = 0;
    while (i < m && j < n) {
      if (a[i] === b[j]) { out.push({ type: 'same', text: a[i] }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ type: 'rem', text: a[i] }); i++; }
      else { out.push({ type: 'add', text: b[j] }); j++; }
    }
    while (i < m) out.push({ type: 'rem', text: a[i++] });
    while (j < n) out.push({ type: 'add', text: b[j++] });
    return out;
  }, [left, right]);

  const added = diff.filter((d) => d.type === 'add').length;
  const removed = diff.filter((d) => d.type === 'rem').length;

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div><label className={LABEL_CLS}>Original Text</label><textarea rows={7} value={left} onChange={(e) => setLeft(e.target.value)} className={TEXTAREA_CLS} /></div>
        <div><label className={LABEL_CLS}>Modified Text</label><textarea rows={7} value={right} onChange={(e) => setRight(e.target.value)} className={TEXTAREA_CLS} /></div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-4 text-xs font-mono-tabular">
          <span className="text-emerald-700 dark:text-emerald-400 font-semibold">+ {added} added</span>
          <span className="text-red-700 dark:text-red-400 font-semibold">- {removed} removed</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyButton
            text={diff.map((row) => `${row.type === 'add' ? '+' : row.type === 'rem' ? '-' : ' '} ${row.text}`).join('\n')}
            label="Copy Diff"
            variant="secondary"
          />
          <ClearButton onClick={() => { setLeft(''); setRight(''); }} disabled={!left && !right} />
        </div>
      </div>
      <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden font-mono text-xs sm:text-sm max-h-96 overflow-y-auto">
        {diff.map((row, idx) => (
          <div
            key={idx}
            className={`px-3 py-1 whitespace-pre-wrap break-all ${
              row.type === 'add'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                : row.type === 'rem'
                ? 'bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            <span className="inline-block w-5 select-none opacity-60">
              {row.type === 'add' ? '+' : row.type === 'rem' ? '-' : ' '}
            </span>
            {row.text || ' '}
          </div>
        ))}
      </div>
    </SectionCard>
  );
};

/* ---------------- 12. FIND AND REPLACE ---------------- */
const FindAndReplaceTool: React.FC = () => {
  const [text, setText] = useState('');
  const [find, setFind] = useState('');
  const [replace, setReplace] = useState('');
  const [useRegex, setUseRegex] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);

  const { output, count, error } = useMemo(() => {
    if (!find) return { output: text, count: 0, error: null };
    try {
      const pattern = new RegExp(useRegex ? find : escapeRegExp(find), caseSensitive ? 'g' : 'gi');
      const matches = text.match(pattern);
      return { output: text.replace(pattern, replace), count: matches ? matches.length : 0, error: null };
    } catch (e) {
      return { output: text, count: 0, error: e instanceof Error ? e.message : 'Invalid pattern' };
    }
  }, [text, find, replace, useRegex, caseSensitive]);

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div><label htmlFor="fr-find" className={LABEL_CLS}>Find</label><input id="fr-find" value={find} onChange={(e) => setFind(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="fr-rep" className={LABEL_CLS}>Replace with</label><input id="fr-rep" value={replace} onChange={(e) => setReplace(e.target.value)} className={INPUT_CLS} /></div>
      </div>
      <div className="flex flex-wrap items-center gap-5 text-sm">
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} /><span>Case-sensitive</span></label>
        <label className="inline-flex items-center gap-2"><input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} /><span>Regular expression</span></label>
        <span className="text-xs font-mono-tabular text-slate-500">{count} matches</span>
      </div>
      {error && <div className="text-sm text-red-600">{error}</div>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder="Source text..." className={TEXTAREA_CLS} />
        <textarea rows={8} readOnly value={output} placeholder="Replaced result..." className={TEXTAREA_CLS} />
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} label="Copy Result" />
        <ClearButton onClick={() => { setText(''); setFind(''); setReplace(''); }} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 13. LOREM IPSUM GENERATOR ---------------- */
const LOREM_WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur'.split(' ');

const LoremIpsumTool: React.FC = () => {
  const [unit, setUnit] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [count, setCount] = useState(3);
  const [output, setOutput] = useState('');

  const generate = () => {
    const pickWord = () => LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];
    const makeSentence = (len: number) => {
      const ws = Array.from({ length: len }, pickWord);
      ws[0] = ws[0][0].toUpperCase() + ws[0].slice(1);
      return ws.join(' ') + '.';
    };
    if (unit === 'words') {
      setOutput(Array.from({ length: count }, pickWord).join(' '));
    } else if (unit === 'sentences') {
      setOutput(Array.from({ length: count }, () => makeSentence(10 + Math.floor(Math.random() * 8))).join(' '));
    } else {
      const paras = Array.from({ length: count }, () =>
        Array.from({ length: 4 + Math.floor(Math.random() * 2) }, () => makeSentence(10 + Math.floor(Math.random() * 8))).join(' ')
      );
      setOutput(paras.join('\n\n'));
    }
  };

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div>
          <label htmlFor="li-unit" className={LABEL_CLS}>Generate</label>
          <select id="li-unit" value={unit} onChange={(e) => setUnit(e.target.value as 'paragraphs' | 'sentences' | 'words')} className={INPUT_CLS}>
            <option value="paragraphs">Paragraphs</option>
            <option value="sentences">Sentences</option>
            <option value="words">Words</option>
          </select>
        </div>
        <div>
          <label htmlFor="li-cnt" className={LABEL_CLS}>Count (1–50)</label>
          <input id="li-cnt" type="number" min={1} max={50} value={count} onChange={(e) => setCount(Math.max(1, Math.min(50, Number(e.target.value))))} className={INPUT_CLS} />
        </div>
        <button type="button" onClick={generate} className={BTN_PRIMARY}>Generate Placeholder Text</button>
      </div>
      <textarea rows={9} readOnly value={output} placeholder="Click Generate Placeholder Text..." className={TEXTAREA_CLS} />
      <CopyButton text={output} label="Copy Lorem Ipsum" />
    </SectionCard>
  );
};

/* ---------------- 14. READABILITY CALCULATOR ---------------- */
const ReadabilityTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_PROSE);
  const metrics = useMemo(() => {
    const tokens = text.match(/[a-zA-Z]+(?:'[a-zA-Z]+)?/g) || [];
    const words = tokens.length;
    const sentences = Math.max(1, splitSentences(text).length);
    const syllables = tokens.reduce((s, w) => s + countSyllables(w), 0);
    const complexWords = tokens.filter((w) => countSyllables(w) >= 3).length;
    if (words === 0) return { ease: 0, grade: 0, fog: 0, level: 'Enter text', words: 0, syllables: 0 };
    const ease = 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words);
    const grade = 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59;
    const fog = 0.4 * (words / sentences + 100 * (complexWords / words));
    const level = ease >= 80 ? 'Easy to read' : ease >= 60 ? 'Plain English (Standard)' : ease >= 40 ? 'Moderately difficult' : 'Complex / Academic';
    return { ease, grade, fog, level, words, syllables };
  }, [text]);

  return (
    <SectionCard className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatTile label="Flesch Reading Ease" value={metrics.ease.toFixed(1)} highlight sub={metrics.level} />
        <StatTile label="Flesch-Kincaid Grade" value={metrics.grade.toFixed(1)} />
        <StatTile label="Gunning Fog Index" value={metrics.fog.toFixed(1)} />
        <StatTile label="Syllables Counted" value={metrics.syllables} sub={`${metrics.words} words`} />
      </div>
      <textarea rows={9} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste English prose to score readability..." className={TEXTAREA_CLS} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Note: Syllable counting uses a deterministic English heuristic. Scores are helpful editing indicators rather than absolute measurements.
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setText(SAMPLE_PROSE)} className={BTN_SECONDARY}>Load Example</button>
          <ClearButton onClick={() => setText('')} disabled={!text} />
        </div>
      </div>
    </SectionCard>
  );
};

/* ---------------- 15. KEYWORD DENSITY ANALYZER ---------------- */
const STOP_WORDS = new Set(['the', 'and', 'for', 'that', 'this', 'with', 'you', 'your', 'are', 'from', 'have', 'was', 'were', 'not', 'but', 'can', 'will', 'all', 'has', 'had', 'its', 'one', 'our', 'out', 'they', 'their', 'them', 'into', 'than', 'then', 'about', 'over', 'also']);

const KeywordDensityTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_PROSE);
  const [ngram, setNgram] = useState<1 | 2 | 3>(1);
  const [excludeStop, setExcludeStop] = useState(true);

  const rows = useMemo(() => {
    const tokens = (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(
      (w) => w.length > 1 && !(ngram === 1 && excludeStop && STOP_WORDS.has(w))
    );
    const freq: Record<string, number> = {};
    let total = 0;
    for (let i = 0; i <= tokens.length - ngram; i++) {
      const phrase = tokens.slice(i, i + ngram).join(' ');
      freq[phrase] = (freq[phrase] || 0) + 1;
      total++;
    }
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 25)
      .map(([term, count]) => ({ term, count, pct: total ? (count / total) * 100 : 0 }));
  }, [text, ngram, excludeStop]);

  const exportCsv = () => {
    const csv = ['Term,Count,Density %', ...rows.map((r) => `${csvCell(r.term)},${r.count},${r.pct.toFixed(2)}`)].join('\n');
    downloadTextFile(csv, 'keyword-density.csv', 'text/csv;charset=utf-8');
  };

  return (
    <SectionCard className="space-y-4">
      <textarea rows={7} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste content to analyze phrase density..." className={TEXTAREA_CLS} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {([1, 2, 3] as const).map((n) => (
            <button key={n} type="button" onClick={() => setNgram(n)} className={ngram === n ? BTN_PRIMARY : BTN_SECONDARY}>
              {n === 1 ? 'Single Words' : `${n}-Word Phrases`}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4">
          {ngram === 1 && (
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm">
              <input type="checkbox" checked={excludeStop} onChange={(e) => setExcludeStop(e.target.checked)} />
              <span>Exclude stop words</span>
            </label>
          )}
          <button type="button" onClick={exportCsv} disabled={rows.length === 0} className={BTN_SECONDARY}>
            <Download className="w-4 h-4" /><span>CSV</span>
          </button>
        </div>
      </div>
      {rows.length > 0 && (
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800">
              <tr>
                <th className="px-4 py-2 font-semibold">Phrase</th>
                <th className="px-4 py-2 font-semibold text-right">Count</th>
                <th className="px-4 py-2 font-semibold text-right">Density</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {rows.map((r) => (
                <tr key={r.term}>
                  <td className="px-4 py-2 font-medium">{r.term}</td>
                  <td className="px-4 py-2 text-right font-mono-tabular">{r.count}</td>
                  <td className="px-4 py-2 text-right font-mono-tabular text-slate-600 dark:text-slate-400">{r.pct.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 16. SLUG GENERATOR ---------------- */
const SlugGeneratorTool: React.FC = () => {
  const [title, setTitle] = useState('How to Compress PDFs Safely in 2026!');
  const [sep, setSep] = useState('-');
  const slug = useMemo(() => {
    return title
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]+/g, ' ')
      .trim()
      .replace(/\s+/g, sep);
  }, [title, sep]);

  return (
    <SectionCard className="space-y-4">
      <div><label htmlFor="sl-in" className={LABEL_CLS}>Headline or Title</label><input id="sl-in" value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLS} /></div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setSep('-')} className={sep === '-' ? BTN_PRIMARY : BTN_SECONDARY}>Hyphens (-)</button>
        <button type="button" onClick={() => setSep('_')} className={sep === '_' ? BTN_PRIMARY : BTN_SECONDARY}>Underscores (_)</button>
      </div>
      <div className="p-4 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 font-mono text-sm sm:text-base text-[#2563EB] dark:text-blue-400 break-all">
        {slug || 'your-slug-appears-here'}
      </div>
      <CopyButton text={slug} label="Copy Slug" />
    </SectionCard>
  );
};

/* ---------------- 17. LINE BREAK REMOVER ---------------- */
const LineBreakRemoverTool: React.FC = () => {
  const [input, setInput] = useState('');
  const [keepParas, setKeepParas] = useState(true);
  const output = useMemo(() => {
    if (!keepParas) return input.replace(/\r?\n+/g, ' ').replace(/\s{2,}/g, ' ').trim();
    return input
      .split(/\r?\n\s*\r?\n+/)
      .map((p) => p.replace(/\r?\n/g, ' ').replace(/\s{2,}/g, ' ').trim())
      .join('\n\n');
  }, [input, keepParas]);

  return (
    <SectionCard className="space-y-4">
      <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={keepParas} onChange={(e) => setKeepParas(e.target.checked)} /><span>Preserve blank-line paragraph breaks</span></label>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea rows={8} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste PDF-copied text with hard line breaks..." className={TEXTAREA_CLS} />
        <textarea rows={8} readOnly value={output} className={TEXTAREA_CLS} />
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} label="Copy Reflowed Text" />
        <ClearButton onClick={() => setInput('')} disabled={!input} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 18. TEXT STATISTICS ANALYZER ---------------- */
const TextStatisticsTool: React.FC = () => {
  const [text, setText] = useState(SAMPLE_PROSE);
  const stats = useMemo(() => {
    const s = analyzeText(text);
    const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    const unique = new Set(words).size;
    const lexDiv = words.length ? (unique / words.length) * 100 : 0;
    const longest = words.reduce((a, b) => (b.length > a.length ? b : a), '');
    return { ...s, unique, lexDiv, longest };
  }, [text]);

  return (
    <SectionCard className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatTile label="Words" value={stats.words} highlight />
        <StatTile label="Unique Words" value={stats.unique} />
        <StatTile label="Lexical Diversity" value={`${stats.lexDiv.toFixed(1)}%`} />
        <StatTile label="Avg Word Length" value={`${stats.avgWordLen.toFixed(1)} ch`} />
        <StatTile label="Sentences" value={stats.sentences} />
        <StatTile label="Avg Words / Sent" value={stats.avgSentenceLen.toFixed(1)} />
        <StatTile label="Paragraphs" value={stats.paragraphs} />
        <StatTile label="Longest Word" value={stats.longest || '—'} />
      </div>
      <textarea rows={9} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste text to analyze word diversity and sentence stats..." className={TEXTAREA_CLS} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setText(SAMPLE_PROSE)} className={BTN_SECONDARY}>Load Example</button>
        <CopyButton text={text} label="Copy Text" />
        <ClearButton onClick={() => setText('')} disabled={!text} />
      </div>
    </SectionCard>
  );
};

export const TextToolsSuite: React.FC<{ toolId: string }> = ({ toolId }) => {
  switch (toolId) {
    case 'word-counter': return <WordCounterTool />;
    case 'character-counter': return <CharacterCounterTool />;
    case 'sentence-counter': return <SentenceCounterTool />;
    case 'reading-time-calculator': return <ReadingTimeTool />;
    case 'case-converter': return <CaseConverterTool />;
    case 'text-cleaner': return <TextCleanerTool />;
    case 'duplicate-line-remover': return <DuplicateLineRemoverTool />;
    case 'remove-extra-spaces': return <RemoveExtraSpacesTool />;
    case 'text-reverser': return <TextReverserTool />;
    case 'text-sorter': return <TextSorterTool />;
    case 'text-comparison': return <TextComparisonTool />;
    case 'find-and-replace': return <FindAndReplaceTool />;
    case 'lorem-ipsum-generator': return <LoremIpsumTool />;
    case 'readability-calculator': return <ReadabilityTool />;
    case 'keyword-density-analyzer': return <KeywordDensityTool />;
    case 'slug-generator': return <SlugGeneratorTool />;
    case 'line-break-remover': return <LineBreakRemoverTool />;
    case 'text-statistics-analyzer': return <TextStatisticsTool />;
    default: return <WordCounterTool />;
  }
};

export default TextToolsSuite;
