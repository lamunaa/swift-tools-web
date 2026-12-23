import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Download, RefreshCw } from 'lucide-react';
import { generateUuidV4, md5Hash, shaHash } from '../utils/crypto';
import { base64ToUtf8, downloadTextFile, utf8ToBase64 } from '../utils/format';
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

/* ---------------- Helpers ---------------- */
function formatHtmlCode(html: string): string {
  const tokens = html.replace(/>\s+</g, '><').trim().split(/(<[^>]+>)/g).filter(Boolean);
  let indent = 0;
  const voidTags = /^<(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)\b/i;
  return tokens
    .map((tok) => {
      if (tok.startsWith('</')) {
        indent = Math.max(0, indent - 1);
        return '  '.repeat(indent) + tok;
      }
      if (tok.startsWith('<') && !tok.startsWith('<!') && !tok.startsWith('<?')) {
        const line = '  '.repeat(indent) + tok;
        if (!voidTags.test(tok) && !tok.endsWith('/>')) indent++;
        return line;
      }
      return '  '.repeat(indent) + tok.trim();
    })
    .filter((l) => l.trim().length > 0)
    .join('\n');
}

function minifyHtmlCode(html: string): string {
  const preserved: string[] = [];
  const placeholder = (i: number) => `__SWIFTTOOLS_HTML_KEEP_${i}__`;
  const masked = html.replace(
    /<(pre|textarea|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,
    (match) => {
      const idx = preserved.length;
      preserved.push(match);
      return placeholder(idx);
    }
  );
  const minified = masked
    .replace(/<!--(?!\[if[\s\S]*?\])[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s+/g, ' ')
    .trim();
  return minified.replace(/__SWIFTTOOLS_HTML_KEEP_(\d+)__/g, (_, i) => preserved[Number(i)] ?? '');
}

function formatCssCode(css: string): string {
  return css
    .replace(/\s*\{\s*/g, ' {\n  ')
    .replace(/;\s*/g, ';\n  ')
    .replace(/\s*\}\s*/g, '\n}\n\n')
    .replace(/\n  \}/g, '\n}')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function minifyCssCode(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>+~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

// Token-aware comment/whitespace stripper that preserves string literals.
function minifyJsCode(js: string): string {
  let out = '';
  let i = 0;
  while (i < js.length) {
    const ch = js[i];
    const next = js[i + 1];
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      out += ch;
      i++;
      while (i < js.length) {
        out += js[i];
        if (js[i] === '\\' && i + 1 < js.length) { out += js[++i]; }
        else if (js[i] === quote) { i++; break; }
        i++;
      }
    } else if (ch === '/' && next === '/') {
      while (i < js.length && js[i] !== '\n') i++;
    } else if (ch === '/' && next === '*') {
      i += 2;
      while (i < js.length && !(js[i] === '*' && js[i + 1] === '/')) i++;
      i += 2;
    } else if (/\s/.test(ch)) {
      const prev = out[out.length - 1] || '';
      while (i < js.length && /\s/.test(js[i])) i++;
      const after = js[i] || '';
      if (/[a-zA-Z0-9_$]/.test(prev) && /[a-zA-Z0-9_$]/.test(after)) out += ' ';
    } else {
      out += ch;
      i++;
    }
  }
  return out.trim();
}

function formatSqlCode(sql: string): string {
  const keywords = /\b(SELECT|FROM|WHERE|INNER JOIN|LEFT JOIN|RIGHT JOIN|FULL JOIN|JOIN|ON|GROUP BY|ORDER BY|HAVING|LIMIT|OFFSET|UNION ALL|UNION|INSERT INTO|VALUES|UPDATE|SET|DELETE FROM|AND|OR)\b/gi;
  return sql
    .replace(/\s+/g, ' ')
    .trim()
    .replace(keywords, (m) => `\n${m.toUpperCase()}`)
    .replace(/,\s*/g, ',\n  ')
    .trim();
}

function jsonStats(val: unknown): { keys: number; depth: number; type: string } {
  if (val === null) return { keys: 0, depth: 0, type: 'null' };
  if (Array.isArray(val)) {
    const sub = val.map(jsonStats);
    return { keys: sub.reduce((s, x) => s + x.keys, 0), depth: 1 + (sub.length ? Math.max(...sub.map((x) => x.depth)) : 0), type: `array (${val.length})` };
  }
  if (typeof val === 'object') {
    const entries = Object.values(val as Record<string, unknown>);
    const sub = entries.map(jsonStats);
    return { keys: entries.length + sub.reduce((s, x) => s + x.keys, 0), depth: 1 + (sub.length ? Math.max(...sub.map((x) => x.depth)) : 0), type: 'object' };
  }
  return { keys: 0, depth: 0, type: typeof val };
}

/* ---------------- 1, 2, 3. JSON TOOLS ---------------- */
const JsonTool: React.FC<{ mode: 'format' | 'validate' | 'minify' }> = ({ mode }) => {
  const [input, setInput] = useState('{"name":"SwiftTools","local":true,"categories":["pdf","image","text"]}');
  const [indent, setIndent] = useState(2);

  const result = useMemo(() => {
    if (!input.trim()) return { valid: null as boolean | null, output: '', error: null as string | null, stats: null };
    try {
      const parsed = JSON.parse(input);
      const output = mode === 'minify' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indent);
      return { valid: true, output, error: null, stats: jsonStats(parsed) };
    } catch (e) {
      return { valid: false, output: '', error: e instanceof Error ? e.message : 'Invalid JSON', stats: null };
    }
  }, [input, mode, indent]);

  return (
    <SectionCard className="space-y-4">
      {mode === 'format' && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Indent:</span>
          {[2, 4].map((n) => (
            <button key={n} type="button" onClick={() => setIndent(n)} className={indent === n ? BTN_PRIMARY : BTN_SECONDARY}>
              {n} spaces
            </button>
          ))}
        </div>
      )}
      {result.valid === true && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-sm text-emerald-800 dark:text-emerald-300">
          Valid JSON · Root: {result.stats?.type} · Keys: {result.stats?.keys} · Max depth: {result.stats?.depth}
        </div>
      )}
      {result.valid === false && (
        <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300 font-mono">
          Syntax Error: {result.error}
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLS}>JSON Input</label>
          <textarea rows={10} value={input} onChange={(e) => setInput(e.target.value)} className={`${TEXTAREA_CLS} font-mono text-xs sm:text-sm`} />
        </div>
        <div>
          <label className={LABEL_CLS}>{mode === 'minify' ? 'Minified Output' : 'Formatted Output'}</label>
          <textarea rows={10} readOnly value={result.output} className={`${TEXTAREA_CLS} font-mono text-xs sm:text-sm`} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={result.output} label="Copy Output" />
        <button type="button" disabled={!result.output} onClick={() => downloadTextFile(result.output, 'data.json', 'application/json')} className={BTN_SECONDARY}>
          <Download className="w-4 h-4" /><span>Download .json</span>
        </button>
        <ClearButton onClick={() => setInput('')} disabled={!input} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 4–8, 19. CODE FORMAT / MINIFY TOOLS ---------------- */
const CodeTransformTool: React.FC<{ kind: 'html-fmt' | 'html-min' | 'css-fmt' | 'css-min' | 'js-min' | 'sql-fmt' }> = ({ kind }) => {
  const samples: Record<typeof kind, string> = {
    'html-fmt': '<div class="card"><h1>Hello</h1><p>World</p></div>',
    'html-min': '<div class="card">\n  <!-- sample comment -->\n  <h1>Hello</h1>\n  <p>World</p>\n</div>',
    'css-fmt': '.card{padding:16px;color:#0f172a;background:#fff;}',
    'css-min': '/* card styles */\n.card {\n  padding: 16px;\n  color: #0f172a;\n}',
    'js-min': '// greeting helper\nfunction greet(name) {\n  const msg = "Hello, " + name;\n  return msg;\n}',
    'sql-fmt': 'select id, name, email from users left join orders on users.id = orders.user_id where status = \'active\' order by name limit 25;',
  };
  const [input, setInput] = useState(samples[kind]);
  const output = useMemo(() => {
    if (!input.trim()) return '';
    if (kind === 'html-fmt') return formatHtmlCode(input);
    if (kind === 'html-min') return minifyHtmlCode(input);
    if (kind === 'css-fmt') return formatCssCode(input);
    if (kind === 'css-min') return minifyCssCode(input);
    if (kind === 'js-min') return minifyJsCode(input);
    return formatSqlCode(input);
  }, [input, kind]);

  const saved = input.length > 0 ? Math.round(((input.length - output.length) / input.length) * 100) : 0;

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div><label className={LABEL_CLS}>Source Code</label><textarea rows={10} value={input} onChange={(e) => setInput(e.target.value)} className={`${TEXTAREA_CLS} font-mono text-xs sm:text-sm`} /></div>
        <div><label className={LABEL_CLS}>Output ({output.length} chars{saved > 0 ? `, ${saved}% smaller` : ''})</label><textarea rows={10} readOnly value={output} className={`${TEXTAREA_CLS} font-mono text-xs sm:text-sm`} /></div>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} label="Copy Output" />
        <button type="button" onClick={() => setInput(samples[kind])} className={BTN_SECONDARY}>Load Example</button>
        <ClearButton onClick={() => setInput('')} disabled={!input} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 9, 10. BASE64 ENCODE / DECODE ---------------- */
const Base64Tool: React.FC<{ mode: 'encode' | 'decode' }> = ({ mode }) => {
  const [input, setInput] = useState(mode === 'encode' ? 'SwiftTools — UTF-8 safe 🚀' : 'U3dpZnRUb29scyDigJQgVVRGLTgKc2FmZQ==');
  const [urlSafe, setUrlSafe] = useState(false);

  const { output, error } = useMemo(() => {
    if (!input) return { output: '', error: null };
    try {
      return { output: mode === 'encode' ? utf8ToBase64(input, urlSafe) : base64ToUtf8(input), error: null };
    } catch (e) {
      return { output: '', error: e instanceof Error ? e.message : 'Invalid Base64 input' };
    }
  }, [input, mode, urlSafe]);

  return (
    <SectionCard className="space-y-4">
      {mode === 'encode' && (
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} />
          <span>URL-safe Base64 (replace +/ with -_ and omit padding)</span>
        </label>
      )}
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300">{error}</div>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea rows={7} value={input} onChange={(e) => setInput(e.target.value)} className={`${TEXTAREA_CLS} font-mono text-xs sm:text-sm`} />
        <textarea rows={7} readOnly value={output} className={`${TEXTAREA_CLS} font-mono text-xs sm:text-sm`} />
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} label="Copy Result" />
        <ClearButton onClick={() => setInput('')} disabled={!input} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 11, 12. URL ENCODE / DECODE ---------------- */
const UrlCodecTool: React.FC<{ mode: 'encode' | 'decode' }> = ({ mode }) => {
  const [input, setInput] = useState(
    mode === 'encode' ? 'https://example.com/search?q=hello world&tag=a&b' : 'https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dhello%20world%26lang%3Den'
  );
  const { output, error, params } = useMemo(() => {
    try {
      const out = mode === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input.replace(/\+/g, ' '));
      let parsedParams: [string, string][] = [];
      if (mode === 'decode' && out.includes('?')) {
        const qStr = out.slice(out.indexOf('?') + 1).split('#')[0];
        parsedParams = Array.from(new URLSearchParams(qStr).entries());
      }
      return { output: out, error: null, params: parsedParams };
    } catch (e) {
      return { output: '', error: e instanceof Error ? e.message : 'Malformed URL encoding', params: [] };
    }
  }, [input, mode]);

  return (
    <SectionCard className="space-y-4">
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 text-sm text-red-700">{error}</div>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea rows={6} value={input} onChange={(e) => setInput(e.target.value)} className={`${TEXTAREA_CLS} font-mono text-xs sm:text-sm`} />
        <textarea rows={6} readOnly value={output} className={`${TEXTAREA_CLS} font-mono text-xs sm:text-sm`} />
      </div>
      {params.length > 0 && (
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800">
              <tr><th className="px-4 py-2 font-semibold">Parameter</th><th className="px-4 py-2 font-semibold">Decoded Value</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono text-xs">
              {params.map(([k, v], i) => (
                <tr key={i}><td className="px-4 py-2">{k}</td><td className="px-4 py-2">{v}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} label="Copy Result" />
        <ClearButton onClick={() => setInput('')} disabled={!input} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 13. UUID GENERATOR ---------------- */
const UuidGeneratorTool: React.FC = () => {
  const [count, setCount] = useState(5);
  const [upper, setUpper] = useState(false);
  const [noDashes, setNoDashes] = useState(false);
  const [list, setList] = useState<string[]>(() => Array.from({ length: 5 }, generateUuidV4));

  const regen = (n = count) => setList(Array.from({ length: Math.max(1, Math.min(100, n)) }, generateUuidV4));
  const formatted = list.map((u) => {
    let v = noDashes ? u.replace(/-/g, '') : u;
    return upper ? v.toUpperCase() : v;
  });
  const output = formatted.join('\n');

  return (
    <SectionCard className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="w-28">
          <label htmlFor="uuid-cnt" className={LABEL_CLS}>Count (1–100)</label>
          <input id="uuid-cnt" type="number" min={1} max={100} value={count} onChange={(e) => setCount(Math.max(1, Math.min(100, Number(e.target.value))))} className={INPUT_CLS} />
        </div>
        <label className="inline-flex items-center gap-2 text-sm pb-2.5"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /><span>Uppercase</span></label>
        <label className="inline-flex items-center gap-2 text-sm pb-2.5"><input type="checkbox" checked={noDashes} onChange={(e) => setNoDashes(e.target.checked)} /><span>Remove hyphens</span></label>
        <button type="button" onClick={() => regen()} className={BTN_PRIMARY}><RefreshCw className="w-4 h-4" /><span>Generate UUIDs</span></button>
      </div>
      <textarea rows={8} readOnly value={output} className={`${TEXTAREA_CLS} font-mono text-xs sm:text-sm`} />
      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} label="Copy All UUIDs" />
        <button type="button" onClick={() => downloadTextFile(output, 'uuids.txt')} className={BTN_SECONDARY}>
          <Download className="w-4 h-4" /><span>Download .txt</span>
        </button>
      </div>
    </SectionCard>
  );
};

/* ---------------- 14. HASH GENERATOR ---------------- */
const HashGeneratorTool: React.FC = () => {
  const [text, setText] = useState('SwiftTools');
  const [hashes, setHashes] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    const compute = async () => {
      const [s1, s256, s384, s512] = await Promise.all([
        shaHash('SHA-1', text),
        shaHash('SHA-256', text),
        shaHash('SHA-384', text),
        shaHash('SHA-512', text),
      ]);
      if (!active) return;
      setHashes({ MD5: md5Hash(text), 'SHA-1': s1, 'SHA-256': s256, 'SHA-384': s384, 'SHA-512': s512 });
    };
    compute();
    return () => { active = false; };
  }, [text]);

  return (
    <SectionCard className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label className={LABEL_CLS}>Input Text</label>
          <ClearButton onClick={() => setText('')} disabled={!text} />
        </div>
        <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} className={TEXTAREA_CLS} />
      </div>
      <div className="space-y-3">
        {['SHA-256', 'SHA-512', 'SHA-384', 'SHA-1', 'MD5'].map((alg) => (
          <div key={alg} className="p-3 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {alg} {(alg === 'MD5' || alg === 'SHA-1') && <span className="font-normal text-amber-700 dark:text-amber-400">(checksums only — not for passwords)</span>}
              </span>
              <CopyButton text={hashes[alg] || ''} label="Copy" variant="secondary" className="px-2 py-1 text-[11px]" />
            </div>
            <div className="font-mono text-xs text-slate-700 dark:text-slate-300 break-all">{hashes[alg] || '…'}</div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
};

/* ---------------- 15. TIMESTAMP CONVERTER ---------------- */
const TimestampConverterTool: React.FC = () => {
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  const [epochInput, setEpochInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [dateInput, setDateInput] = useState(() => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });

  useEffect(() => {
    const t = window.setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(t);
  }, []);

  const parsedFromEpoch = useMemo(() => {
    const n = Number(epochInput.trim());
    if (!Number.isFinite(n)) return null;
    const ms = Math.abs(n) > 1e11 ? n : n * 1000;
    const d = new Date(ms);
    return isNaN(d.getTime()) ? null : d;
  }, [epochInput]);

  const parsedFromDate = useMemo(() => {
    const d = new Date(dateInput);
    return isNaN(d.getTime()) ? null : d;
  }, [dateInput]);

  const resetToNow = () => {
    const now = new Date();
    setEpochInput(String(Math.floor(now.getTime() / 1000)));
    const localIso = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    setDateInput(localIso);
  };

  return (
    <SectionCard className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <StatTile label="Current Unix Timestamp (seconds)" value={nowSec} highlight />
        <StatTile label="Current UTC ISO" value={new Date(nowSec * 1000).toISOString()} />
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={String(nowSec)} label="Copy Current Epoch" />
        <CopyButton text={new Date(nowSec * 1000).toISOString()} label="Copy Current UTC ISO" variant="secondary" />
        <button type="button" onClick={resetToNow} className={BTN_SECONDARY}>
          <RefreshCw className="w-4 h-4" /><span>Reset to Now</span>
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-2 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
          <label htmlFor="ts-ep" className={LABEL_CLS}>Unix Epoch → Human Date</label>
          <input id="ts-ep" value={epochInput} onChange={(e) => setEpochInput(e.target.value)} className={`${INPUT_CLS} font-mono`} />
          {parsedFromEpoch ? (
            <div className="text-xs space-y-2 pt-2 font-mono-tabular text-slate-700 dark:text-slate-300">
              <div><strong>UTC:</strong> {parsedFromEpoch.toISOString()}</div>
              <div><strong>Local:</strong> {parsedFromEpoch.toLocaleString()}</div>
              <CopyButton text={parsedFromEpoch.toISOString()} label="Copy UTC" variant="secondary" className="px-2.5 py-1 text-xs" />
            </div>
          ) : (
            <div className="text-xs text-red-600">Enter a valid Unix timestamp in seconds or milliseconds.</div>
          )}
        </div>
        <div className="space-y-2 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
          <label htmlFor="ts-dt" className={LABEL_CLS}>Human Date (Local) → Unix Epoch</label>
          <input id="ts-dt" type="datetime-local" value={dateInput} onChange={(e) => setDateInput(e.target.value)} className={INPUT_CLS} />
          {parsedFromDate && (
            <div className="text-xs space-y-2 pt-2 font-mono-tabular text-slate-700 dark:text-slate-300">
              <div><strong>Seconds:</strong> {Math.floor(parsedFromDate.getTime() / 1000)}</div>
              <div><strong>Milliseconds:</strong> {parsedFromDate.getTime()}</div>
              <CopyButton text={String(Math.floor(parsedFromDate.getTime() / 1000))} label="Copy Seconds" variant="secondary" className="px-2.5 py-1 text-xs" />
            </div>
          )}
        </div>
      </div>
    </SectionCard>
  );
};

/* ---------------- 16. REGEX TESTER ---------------- */
const RegexTesterTool: React.FC = () => {
  const [pattern, setPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('Contact us at swifttools.support@gmail.com or press@example.org for details.');

  const result = useMemo(() => {
    if (!pattern) return { error: null, matches: [] as RegExpExecArray[], parts: [{ text, match: false }] };
    try {
      const safeFlags = flags.includes('g') ? flags : `${flags}g`;
      const rx = new RegExp(pattern, safeFlags);
      const matches: RegExpExecArray[] = [];
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = rx.exec(text)) !== null && guard < 200) {
        matches.push(m);
        if (m[0].length === 0) rx.lastIndex++;
        guard++;
      }
      const parts: { text: string; match: boolean }[] = [];
      let cursor = 0;
      for (const hit of matches) {
        if (hit.index > cursor) parts.push({ text: text.slice(cursor, hit.index), match: false });
        parts.push({ text: hit[0], match: true });
        cursor = hit.index + hit[0].length;
      }
      if (cursor < text.length) parts.push({ text: text.slice(cursor), match: false });
      return { error: null, matches, parts };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Invalid regex', matches: [], parts: [{ text, match: false }] };
    }
  }, [pattern, flags, text]);

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-9"><label htmlFor="rx-pat" className={LABEL_CLS}>Pattern</label><input id="rx-pat" value={pattern} onChange={(e) => setPattern(e.target.value)} className={`${INPUT_CLS} font-mono`} /></div>
        <div className="sm:col-span-3"><label htmlFor="rx-fl" className={LABEL_CLS}>Flags</label><input id="rx-fl" value={flags} onChange={(e) => setFlags(e.target.value.replace(/[^gimsuy]/g, ''))} placeholder="g, i, m, s" className={`${INPUT_CLS} font-mono`} /></div>
      </div>
      {result.error && <div role="alert" className="p-3 rounded-lg bg-red-50 text-sm text-red-700 font-mono">{result.error}</div>}
      <textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} className={TEXTAREA_CLS} />
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-500">Highlighted Matches ({result.matches.length})</div>
        <div className="p-4 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm whitespace-pre-wrap break-words font-mono">
          {result.parts.map((p, i) =>
            p.match ? (
              <mark key={i} className="bg-blue-200 dark:bg-blue-700/70 text-slate-900 dark:text-white rounded px-0.5">{p.text}</mark>
            ) : (
              <span key={i}>{p.text}</span>
            )
          )}
        </div>
      </div>
      {result.matches.length > 0 && (
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-lg max-h-64 overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800 sticky top-0">
              <tr>
                <th className="px-3 py-2 font-semibold">#</th>
                <th className="px-3 py-2 font-semibold">Match</th>
                <th className="px-3 py-2 font-semibold">Index</th>
                <th className="px-3 py-2 font-semibold">Capture Groups</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
              {result.matches.slice(0, 50).map((m, i) => (
                <tr key={i}>
                  <td className="px-3 py-2 text-slate-500">{i + 1}</td>
                  <td className="px-3 py-2 break-all">{m[0] || '(empty)'}</td>
                  <td className="px-3 py-2 font-mono-tabular">{m.index}</td>
                  <td className="px-3 py-2 break-all text-slate-600 dark:text-slate-400">
                    {m.length > 1 ? m.slice(1).map((g, gi) => `$${gi + 1}: ${g ?? 'undefined'}`).join(', ') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 17, 18. HTML ENTITY ENCODER / DECODER ---------------- */
const HtmlEntityTool: React.FC<{ mode: 'encode' | 'decode' }> = ({ mode }) => {
  const [input, setInput] = useState(
    mode === 'encode' ? '<a href="https://example.com?a=1&b=2">Say "Hello"</a>' : '&lt;a href=&quot;https://example.com?a=1&amp;b=2&quot;&gt;Say &quot;Hello&quot;&lt;/a&gt;'
  );
  const output = useMemo(() => {
    if (mode === 'encode') {
      return input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    const doc = new DOMParser().parseFromString(input, 'text/html');
    return doc.documentElement.textContent || '';
  }, [input, mode]);

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea rows={7} value={input} onChange={(e) => setInput(e.target.value)} className={`${TEXTAREA_CLS} font-mono text-xs sm:text-sm`} />
        <textarea rows={7} readOnly value={output} className={`${TEXTAREA_CLS} font-mono text-xs sm:text-sm`} />
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={output} label="Copy Output" />
        <ClearButton onClick={() => setInput('')} disabled={!input} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 20. JWT DECODER ---------------- */
const JwtDecoderTool: React.FC = () => {
  const sampleJwt =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkRlbW8gVXNlciIsInJvbGUiOiJzdHVkZW50IiwiaWF0IjoxNzM1Njg5NjAwfQ.SIGNATURE_NOT_VERIFIED';
  const [token, setToken] = useState(sampleJwt);

  const decoded = useMemo(() => {
    const parts = token.trim().split('.');
    if (parts.length < 2) return { error: 'JWT must have at least 2 dot-separated segments (header.payload.signature).' };
    try {
      const header = JSON.parse(base64ToUtf8(parts[0]));
      const payload = JSON.parse(base64ToUtf8(parts[1]));
      return { header, payload, signature: parts[2] || '(none)', error: null };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Unable to decode JWT segments.' };
    }
  }, [token]);

  return (
    <SectionCard className="space-y-4">
      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 flex items-start gap-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <strong>Security Notice:</strong> This tool only decodes the Base64URL header and payload for inspection. It <strong>does NOT verify the token&apos;s cryptographic signature</strong> and never checks issuer trust or expiration enforcement. Never rely on unverified tokens for authorization.
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="jwt-in" className={LABEL_CLS}>Paste JWT Token</label>
          <ClearButton onClick={() => setToken('')} disabled={!token} />
        </div>
        <textarea id="jwt-in" rows={4} value={token} onChange={(e) => setToken(e.target.value)} className={`${TEXTAREA_CLS} font-mono text-xs`} />
      </div>
      {decoded.error ? (
        <div role="alert" className="p-3 rounded-lg bg-red-50 text-sm text-red-700">{decoded.error}</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className={LABEL_CLS}>Header (Decoded)</label>
              <CopyButton text={JSON.stringify(decoded.header, null, 2)} label="Copy Header" variant="secondary" className="px-2.5 py-1 text-xs" />
            </div>
            <textarea readOnly rows={8} value={JSON.stringify(decoded.header, null, 2)} className={`${TEXTAREA_CLS} font-mono text-xs`} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className={LABEL_CLS}>Payload Claims (Decoded)</label>
              <CopyButton text={JSON.stringify(decoded.payload, null, 2)} label="Copy Payload" variant="secondary" className="px-2.5 py-1 text-xs" />
            </div>
            <textarea readOnly rows={8} value={JSON.stringify(decoded.payload, null, 2)} className={`${TEXTAREA_CLS} font-mono text-xs`} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

export const DeveloperToolsSuite: React.FC<{ toolId: string }> = ({ toolId }) => {
  switch (toolId) {
    case 'json-formatter': return <JsonTool mode="format" />;
    case 'json-validator': return <JsonTool mode="validate" />;
    case 'json-minifier': return <JsonTool mode="minify" />;
    case 'html-formatter': return <CodeTransformTool kind="html-fmt" />;
    case 'html-minifier': return <CodeTransformTool kind="html-min" />;
    case 'css-formatter': return <CodeTransformTool kind="css-fmt" />;
    case 'css-minifier': return <CodeTransformTool kind="css-min" />;
    case 'js-minifier': return <CodeTransformTool kind="js-min" />;
    case 'sql-formatter': return <CodeTransformTool kind="sql-fmt" />;
    case 'base64-encoder': return <Base64Tool mode="encode" />;
    case 'base64-decoder': return <Base64Tool mode="decode" />;
    case 'url-encoder': return <UrlCodecTool mode="encode" />;
    case 'url-decoder': return <UrlCodecTool mode="decode" />;
    case 'uuid-generator': return <UuidGeneratorTool />;
    case 'hash-generator': return <HashGeneratorTool />;
    case 'timestamp-converter': return <TimestampConverterTool />;
    case 'regex-tester': return <RegexTesterTool />;
    case 'html-entity-encoder': return <HtmlEntityTool mode="encode" />;
    case 'html-entity-decoder': return <HtmlEntityTool mode="decode" />;
    case 'jwt-decoder': return <JwtDecoderTool />;
    default: return <JsonTool mode="format" />;
  }
};

export default DeveloperToolsSuite;
