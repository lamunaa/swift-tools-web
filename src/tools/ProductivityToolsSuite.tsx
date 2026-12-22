import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckSquare,
  Download,
  Pause,
  Play,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { downloadBlob, downloadDataUrl, downloadTextFile, safeBaseName } from '../utils/format';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  ClearButton,
  CopyButton,
  FileDropzone,
  INPUT_CLS,
  LABEL_CLS,
  SectionCard,
  StatTile,
  TEXTAREA_CLS,
} from '../components/ToolUiPrimitives';

function cryptoRandInt(min: number, max: number): number {
  const range = max - min + 1;
  if (range <= 1) return min;
  const maxValid = Math.floor(0x100000000 / range) * range;
  const buf = new Uint32Array(1);
  let val = 0;
  do {
    crypto.getRandomValues(buf);
    val = buf[0];
  } while (val >= maxValid);
  return min + (val % range);
}

function pdfBytesToBlob(bytes: Uint8Array): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer as ArrayBuffer], { type: 'application/pdf' });
}

function hexContrastRatio(hexA: string, hexB: string): number {
  const toLum = (hex: string) => {
    const clean = hex.trim().replace(/^#/, '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return 0;
    const num = parseInt(full, 16);
    const rgb = [(num >> 16) & 255, (num >> 8) & 255, num & 255].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  };
  const l1 = toLum(hexA);
  const l2 = toLum(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// pdf-lib's StandardFonts.Helvetica only supports WinAnsi (ISO-8859-1 + CP1252 subset).
// Replace common typography & currency symbols and strip unsupported characters so export never crashes.
function toWinAnsiSafe(input: string): { value: string; modified: boolean } {
  const normalized = input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u20B9/g, 'INR ')
    .replace(/\u20A6/g, 'NGN ')
    .replace(/\u20BD/g, 'RUB ')
    .replace(/\u20A9/g, 'KRW ')
    .replace(/\u20AA/g, 'ILS ')
    .replace(/\u20B1/g, 'PHP ')
    .replace(/\u20AB/g, 'VND ');
  // Keep printable ASCII (0x20-0x7E), Latin-1 Supplement (0xA0-0xFF), and Euro sign (U+20AC).
  const safe = normalized.replace(/[^\x20-\x7E\xA0-\xFF\u20AC]/g, '');
  return { value: safe, modified: safe !== input };
}

/* ---------------- 1. QR CODE GENERATOR ---------------- */
const QrGeneratorTool: React.FC = () => {
  const [text, setText] = useState('https://swiftools-web.pages.dev/');
  const [fg, setFg] = useState('#0F172A');
  const [bg, setBg] = useState('#FFFFFF');
  const [size, setSize] = useState(512);
  const [level, setLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [pngUrl, setPngUrl] = useState('');
  const [svgStr, setSvgStr] = useState('');
  const [error, setError] = useState<string | null>(null);

  const contrast = useMemo(() => hexContrastRatio(fg, bg), [fg, bg]);
  const lowContrast = contrast < 3;

  useEffect(() => {
    setError(null);
    if (!text.trim()) { setPngUrl(''); setSvgStr(''); return; }
    let active = true;
    Promise.all([
      QRCode.toDataURL(text, { width: size, margin: 2, errorCorrectionLevel: level, color: { dark: fg, light: bg } }),
      QRCode.toString(text, { type: 'svg', margin: 2, errorCorrectionLevel: level, color: { dark: fg, light: bg } }),
    ]).then(([png, svg]) => {
      if (!active) return;
      setPngUrl(png);
      setSvgStr(svg);
    }).catch((e) => {
      if (!active) return;
      setPngUrl('');
      setSvgStr('');
      setError(e instanceof Error ? e.message : 'Unable to encode this input into a QR code. Try shortening the text or lowering error correction.');
    });
    return () => { active = false; };
  }, [text, fg, bg, size, level]);

  return (
    <SectionCard className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div>
            <label htmlFor="qr-text" className={LABEL_CLS}>URL, Text, or Wi-Fi Payload</label>
            <textarea id="qr-text" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="https://example.com" className={TEXTAREA_CLS} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div><label htmlFor="qr-fg" className={LABEL_CLS}>Foreground</label><input id="qr-fg" type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="w-full h-10 rounded border border-slate-300" /></div>
            <div><label htmlFor="qr-bg" className={LABEL_CLS}>Background</label><input id="qr-bg" type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="w-full h-10 rounded border border-slate-300" /></div>
            <div><label htmlFor="qr-sz" className={LABEL_CLS}>PNG Size</label><select id="qr-sz" value={size} onChange={(e) => setSize(Number(e.target.value))} className={INPUT_CLS}><option value={256}>256 px</option><option value={512}>512 px</option><option value={1024}>1024 px</option></select></div>
            <div><label htmlFor="qr-lvl" className={LABEL_CLS}>Correction</label><select id="qr-lvl" value={level} onChange={(e) => setLevel(e.target.value as 'L' | 'M' | 'Q' | 'H')} className={INPUT_CLS}><option value="L">L (7%)</option><option value="M">M (15%)</option><option value="Q">Q (25%)</option><option value="H">H (30%)</option></select></div>
          </div>
          {lowContrast && (
            <div role="alert" className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
              <strong>Low contrast warning ({contrast.toFixed(1)}:1):</strong> Phone cameras may struggle to scan this QR code. Use a darker foreground and lighter background (at least 3:1 contrast).
            </div>
          )}
          {error && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs sm:text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!pngUrl} onClick={() => downloadDataUrl(pngUrl, `qrcode-${size}px.png`)} className={BTN_PRIMARY}>
              <Download className="w-4 h-4" /><span>Download PNG</span>
            </button>
            <button type="button" disabled={!svgStr} onClick={() => downloadTextFile(svgStr, 'qrcode.svg', 'image/svg+xml')} className={BTN_SECONDARY}>
              <Download className="w-4 h-4" /><span>Download SVG</span>
            </button>
            <ClearButton onClick={() => setText('')} disabled={!text} />
          </div>
        </div>
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          {pngUrl ? (
            <img src={pngUrl} alt="Generated QR code" className="w-56 h-56 rounded border border-slate-200" />
          ) : (
            <div className="w-56 h-56 flex items-center justify-center text-sm text-slate-400">Enter text to preview</div>
          )}
          <p className="mt-3 text-xs text-slate-500 text-center">Contrast ratio: {contrast.toFixed(1)}:1. Keep strong contrast between dark foreground and light background for reliable scanning.</p>
        </div>
      </div>
    </SectionCard>
  );
};

/* ---------------- 2. QR CODE SCANNER ---------------- */
const QrScannerTool: React.FC = () => {
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (mountedRef.current) setScanning(false);
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopCamera();
    };
  }, []);

  const decodeImage = async (list: FileList) => {
    setError(null); setResult(null);
    const file = list[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(data.data, data.width, data.height);
      if (code) setResult(code.data);
      else setError('No QR code was detected in that image. Try a sharper, higher-contrast crop.');
    } catch {
      setError('Could not read the uploaded image.');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const startCamera = async () => {
    setError(null); setResult(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Camera access is not available in this browser. Upload a QR image instead.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (!mountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      setScanning(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      const canvas = document.createElement('canvas');
      const tick = () => {
        const video = videoRef.current;
        if (!video || !streamRef.current) return;
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(frame.data, frame.width, frame.height);
            if (code) {
              setResult(code.data);
              stopCamera();
              return;
            }
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setError('Camera permission was denied or no camera is available. Upload a QR image instead.');
    }
  };

  return (
    <SectionCard className="space-y-4">
      <FileDropzone accept="image/*" title="Upload a QR code image to decode locally" subtitle="Supports PNG, JPG, and WebP screenshots. No image leaves your device." buttonLabel="Choose QR Image" onFiles={decodeImage} />
      <div className="flex flex-wrap gap-2">
        {!scanning ? (
          <button type="button" onClick={startCamera} className={BTN_SECONDARY}>
            <Camera className="w-4 h-4" /><span>Scan Using Camera (Optional)</span>
          </button>
        ) : (
          <button type="button" onClick={stopCamera} className={BTN_PRIMARY}>Stop Camera</button>
        )}
      </div>
      {scanning && <video ref={videoRef} playsInline muted className="w-full max-w-md rounded-xl border border-slate-300" />}
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300">{error}</div>}
      {result && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-2">
          <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">Decoded QR Content</div>
          <div className="font-mono text-sm break-all text-slate-900 dark:text-white">{result}</div>
          <CopyButton text={result} label="Copy Content" />
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 3. RANDOM NUMBER GENERATOR ---------------- */
const RandomNumberTool: React.FC = () => {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(5);
  const [unique, setUnique] = useState(true);
  const [results, setResults] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const generate = () => {
    setError(null);
    if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || !Number.isSafeInteger(count)) {
      setError('Please enter valid whole numbers for minimum, maximum, and count.');
      return;
    }
    if (count < 1 || count > 100) {
      setError('Count must be between 1 and 100.');
      return;
    }
    if (min > max) { setError('Minimum cannot be greater than maximum.'); return; }
    const span = max - min;
    if (!Number.isSafeInteger(span) || span > 0xfffffffe) {
      setError('Range is too large for uniform 32-bit random sampling. Please narrow minimum and maximum.');
      return;
    }
    const range = span + 1;
    if (unique && count > range) { setError('Range is too small for that many unique numbers.'); return; }
    const out: number[] = [];
    const seen = new Set<number>();
    while (out.length < count) {
      const n = cryptoRandInt(min, max);
      if (unique && seen.has(n)) continue;
      seen.add(n);
      out.push(n);
    }
    setResults(out);
  };

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div><label htmlFor="rn-min" className={LABEL_CLS}>Minimum</label><input id="rn-min" type="number" value={min} onChange={(e) => setMin(Number(e.target.value))} className={INPUT_CLS} /></div>
        <div><label htmlFor="rn-max" className={LABEL_CLS}>Maximum</label><input id="rn-max" type="number" value={max} onChange={(e) => setMax(Number(e.target.value))} className={INPUT_CLS} /></div>
        <div><label htmlFor="rn-cnt" className={LABEL_CLS}>Count</label><input id="rn-cnt" type="number" min={1} max={100} value={count} onChange={(e) => setCount(Math.max(1, Math.min(100, Number(e.target.value))))} className={INPUT_CLS} /></div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} /><span>No duplicates (unique)</span></label>
        <button type="button" onClick={generate} className={BTN_PRIMARY}><RefreshCw className="w-4 h-4" /><span>Generate Numbers</span></button>
      </div>
      {error && <div className="text-sm text-red-600">{error}</div>}
      {results.length > 0 && (
        <div className="space-y-3">
          <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 font-mono-tabular text-xl font-bold text-[#2563EB] dark:text-blue-400">
            {results.join(', ')}
          </div>
          <CopyButton text={results.join(', ')} label="Copy Numbers" />
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 4. RANDOM NAME PICKER ---------------- */
const RandomNamePickerTool: React.FC = () => {
  const [input, setInput] = useState('Alice\nBen\nChloe\nDavid\nElena\nFarah');
  const [winner, setWinner] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const pick = () => {
    const names = input.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    if (names.length === 0) return;
    const chosen = names[cryptoRandInt(0, names.length - 1)];
    setWinner(chosen);
    setHistory((h) => [chosen, ...h].slice(0, 10));
  };

  return (
    <SectionCard className="space-y-4">
      <textarea rows={6} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter one name per line..." className={TEXTAREA_CLS} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={pick} className={BTN_PRIMARY}><RefreshCw className="w-4 h-4" /><span>Pick Random Name</span></button>
        <ClearButton onClick={() => { setWinner(null); setHistory([]); }} />
      </div>
      {winner && <StatTile label="Selected Winner" value={winner} highlight />}
      {history.length > 0 && (
        <div className="text-xs text-slate-600 dark:text-slate-400">Recent draws: {history.join(' · ')}</div>
      )}
    </SectionCard>
  );
};

/* ---------------- 5. CHECKLIST MAKER ---------------- */
interface CheckItem { id: string; text: string; done: boolean; }

const ChecklistMakerTool: React.FC = () => {
  const KEY = 'swifttools_checklist_v1';
  const [items, setItems] = useState<CheckItem[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  });
  const [text, setText] = useState('');

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} }, [items]);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setItems((p) => [...p, { id: String(Date.now()), text: text.trim(), done: false }]);
    setText('');
  };

  const md = items.map((i) => `- [${i.done ? 'x' : ' '}] ${i.text}`).join('\n');

  return (
    <SectionCard className="space-y-4">
      <form onSubmit={add} className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a checklist item..." className={INPUT_CLS} />
        <button type="submit" className={BTN_PRIMARY}><Plus className="w-4 h-4" /><span>Add</span></button>
      </form>
      <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
        {items.length === 0 ? (
          <li className="p-4 text-sm text-slate-500 text-center">Your checklist is empty. Items save locally in this browser.</li>
        ) : items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <button type="button" onClick={() => setItems((p) => p.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)))} className="flex items-center gap-3 text-left flex-1">
              {item.done ? <CheckSquare className="w-4 h-4 text-[#2563EB]" /> : <Square className="w-4 h-4 text-slate-400" />}
              <span className={item.done ? 'line-through text-slate-400 text-sm' : 'text-sm text-slate-800 dark:text-slate-200'}>{item.text}</span>
            </button>
            <button type="button" onClick={() => setItems((p) => p.filter((x) => x.id !== item.id))} aria-label="Delete item" className="text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={md} label="Copy Markdown" />
        <button type="button" disabled={!md} onClick={() => downloadTextFile(md, 'checklist.md')} className={BTN_SECONDARY}><Download className="w-4 h-4" /><span>Download .md</span></button>
        <ClearButton onClick={() => setItems([])} disabled={items.length === 0} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 6. TO-DO LIST ---------------- */
interface TodoItem { id: string; text: string; priority: 'High' | 'Medium' | 'Low'; due: string; done: boolean; }

const TodoListTool: React.FC = () => {
  const KEY = 'swifttools_todo_v1';
  const [todos, setTodos] = useState<TodoItem[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  });
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [due, setDue] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(todos)); } catch {} }, [todos]);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setTodos((p) => [{ id: String(Date.now()), text: text.trim(), priority, due, done: false }, ...p]);
    setText(''); setDue('');
  };

  const visible = todos.filter((t) => filter === 'all' ? true : filter === 'active' ? !t.done : t.done);

  return (
    <SectionCard className="space-y-4">
      <form onSubmit={add} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="New task..." className={`${INPUT_CLS} sm:col-span-5`} />
        <select value={priority} onChange={(e) => setPriority(e.target.value as 'High' | 'Medium' | 'Low')} className={`${INPUT_CLS} sm:col-span-2`}>
          <option>High</option><option>Medium</option><option>Low</option>
        </select>
        <input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={`${INPUT_CLS} sm:col-span-3`} />
        <button type="submit" className={`${BTN_PRIMARY} sm:col-span-2`}><Plus className="w-4 h-4" /><span>Add</span></button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {(['all', 'active', 'done'] as const).map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} className={filter === f ? BTN_PRIMARY : BTN_SECONDARY}>
              {f === 'all' ? `All (${todos.length})` : f === 'active' ? `Active (${todos.filter((t) => !t.done).length})` : `Completed (${todos.filter((t) => t.done).length})`}
            </button>
          ))}
        </div>
        {todos.some((t) => t.done) && (
          <ClearButton onClick={() => setTodos((p) => p.filter((t) => !t.done))} label="Clear Completed" />
        )}
      </div>
      <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
        {visible.length === 0 ? (
          <li className="p-4 text-sm text-slate-500 text-center">No tasks in this view. Saved locally in your browser.</li>
        ) : visible.map((t) => (
          <li key={t.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <button type="button" onClick={() => setTodos((p) => p.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} className="flex items-center gap-3 text-left flex-1">
              {t.done ? <CheckSquare className="w-4 h-4 text-[#2563EB] shrink-0" /> : <Square className="w-4 h-4 text-slate-400 shrink-0" />}
              <span className={t.done ? 'line-through text-slate-400' : ''}>{t.text}</span>
            </button>
            <div className="flex items-center gap-3 text-xs shrink-0">
              <span className={t.priority === 'High' ? 'text-red-600 font-semibold' : t.priority === 'Low' ? 'text-slate-500' : 'text-amber-600 font-medium'}>{t.priority}</span>
              {t.due && <span className="font-mono-tabular text-slate-500">{t.due}</span>}
              <button type="button" onClick={() => setTodos((p) => p.filter((x) => x.id !== t.id))} className="text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
};

/* ---------------- 7 & 8. INVOICE / RECEIPT GENERATOR (REAL PDF-LIB) ---------------- */
interface LineItem { desc: string; qty: number; rate: number; }

const BillingDocTool: React.FC<{ kind: 'invoice' | 'receipt' }> = ({ kind }) => {
  const defaultDocNum = kind === 'invoice' ? 'INV-2026-001' : 'RCT-2026-001';
  const [fromName, setFromName] = useState('Acme Studio LLC');
  const [toName, setToName] = useState('Client Name');
  const [docNum, setDocNum] = useState(defaultDocNum);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [currency, setCurrency] = useState('$');
  const [taxRate, setTaxRate] = useState(0);
  const [items, setItems] = useState<LineItem[]>([{ desc: 'Web Design Consultation', qty: 2, rate: 120 }]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const safeTax = Number.isFinite(taxRate) ? Math.max(0, taxRate) : 0;
  const subtotal = items.reduce((s, i) => s + Math.max(0, i.qty || 0) * Math.max(0, i.rate || 0), 0);
  const tax = (subtotal * safeTax) / 100;
  const total = subtotal + tax;

  const resetDoc = () => {
    setFromName('Acme Studio LLC');
    setToName('Client Name');
    setDocNum(defaultDocNum);
    setDate(new Date().toISOString().slice(0, 10));
    setCurrency('$');
    setTaxRate(0);
    setItems([{ desc: 'Web Design Consultation', qty: 2, rate: 120 }]);
    setError(null);
    setNotice(null);
  };

  const exportPdf = async () => {
    setError(null);
    setNotice(null);
    try {
      let modifiedAny = false;
      const clean = (txt: string) => {
        const res = toWinAnsiSafe(txt);
        if (res.modified) modifiedAny = true;
        return res.value;
      };
      const doc = await PDFDocument.create();
      const page = doc.addPage([612, 792]);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      const draw = (txt: string, x: number, y: number, sz = 11, b = false) =>
        page.drawText(clean(txt), { x, y, size: sz, font: b ? bold : font, color: rgb(0.06, 0.09, 0.16) });

      draw(kind === 'invoice' ? 'INVOICE' : 'PAYMENT RECEIPT', 50, 730, 22, true);
      draw(`Number: ${docNum}`, 400, 734, 11);
      draw(`Date: ${date}`, 400, 716, 11);
      draw('From:', 50, 680, 10, true); draw(fromName, 50, 664, 12);
      draw(kind === 'invoice' ? 'Bill To:' : 'Received From:', 300, 680, 10, true); draw(toName, 300, 664, 12);

      let y = 610;
      draw('Description', 50, y, 10, true);
      draw('Qty', 340, y, 10, true);
      draw('Rate', 410, y, 10, true);
      draw('Amount', 490, y, 10, true);
      page.drawLine({ start: { x: 50, y: y - 6 }, end: { x: 560, y: y - 6 }, thickness: 1, color: rgb(0.8, 0.84, 0.88) });
      y -= 26;
      for (const item of items) {
        if (y < 110) break;
        const q = Math.max(0, Number.isFinite(item.qty) ? item.qty : 0);
        const r = Math.max(0, Number.isFinite(item.rate) ? item.rate : 0);
        draw(item.desc.slice(0, 48), 50, y, 10);
        draw(String(q), 340, y, 10);
        draw(`${currency}${r.toFixed(2)}`, 410, y, 10);
        draw(`${currency}${(q * r).toFixed(2)}`, 490, y, 10);
        y -= 22;
      }
      y -= 16;
      draw(`Subtotal: ${currency}${subtotal.toFixed(2)}`, 410, y, 11);
      y -= 18;
      draw(`Tax (${safeTax}%): ${currency}${tax.toFixed(2)}`, 410, y, 11);
      y -= 22;
      draw(`Total: ${currency}${total.toFixed(2)}`, 410, y, 13, true);
      const bytes = await doc.save();
      downloadBlob(pdfBytesToBlob(bytes), `${safeBaseName(docNum || defaultDocNum).toLowerCase()}.pdf`);
      if (modifiedAny) {
        setNotice('Some non-Latin characters or symbols (not supported by standard Helvetica PDF fonts) were transliterated or omitted. Use Print → Save as PDF if you need full Unicode/emoji rendering.');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to generate PDF. Please check your text inputs or use Print → Save as PDF.');
    }
  };

  return (
    <SectionCard className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 no-print">
        <div><label className={LABEL_CLS}>From (Business)</label><input value={fromName} onChange={(e) => setFromName(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className={LABEL_CLS}>{kind === 'invoice' ? 'Bill To (Client)' : 'Customer'}</label><input value={toName} onChange={(e) => setToName(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className={LABEL_CLS}>{kind === 'invoice' ? 'Invoice #' : 'Receipt #'}</label><input value={docNum} onChange={(e) => setDocNum(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className={LABEL_CLS}>Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={INPUT_CLS} /></div>
      </div>

      <div className="space-y-2 no-print">
        {items.map((item, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-2 items-center">
            <input value={item.desc} onChange={(e) => setItems((p) => p.map((x, i) => (i === idx ? { ...x, desc: e.target.value } : x)))} placeholder="Item description" className={`${INPUT_CLS} col-span-6`} />
            <input type="number" min={1} value={item.qty} onChange={(e) => setItems((p) => p.map((x, i) => (i === idx ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) } : x)))} className={`${INPUT_CLS} col-span-2`} />
            <input type="number" min={0} step="0.01" value={item.rate} onChange={(e) => setItems((p) => p.map((x, i) => (i === idx ? { ...x, rate: Math.max(0, Number(e.target.value) || 0) } : x)))} className={`${INPUT_CLS} col-span-3`} />
            <button type="button" onClick={() => setItems((p) => p.filter((_, i) => i !== idx))} aria-label="Remove line item" className="col-span-1 flex justify-center text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setItems((p) => [...p, { desc: 'New line item', qty: 1, rate: 50 }])} className={BTN_SECONDARY}>
          <Plus className="w-4 h-4" /><span>Add Line Item</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end no-print">
        <div><label className={LABEL_CLS}>Currency Symbol</label><input value={currency} onChange={(e) => setCurrency(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className={LABEL_CLS}>Tax (%)</label><input type="number" min={0} step="0.1" value={taxRate} onChange={(e) => setTaxRate(Math.max(0, Number(e.target.value) || 0))} className={INPUT_CLS} /></div>
        <StatTile label="Subtotal" value={`${currency}${subtotal.toFixed(2)}`} />
        <StatTile label="Total Due" value={`${currency}${total.toFixed(2)}`} highlight />
      </div>

      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-xs sm:text-sm text-red-700 dark:text-red-300 no-print">{error}</div>}
      {notice && <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm text-amber-800 dark:text-amber-200 no-print">{notice}</div>}

      <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-4 text-sm">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">{kind === 'invoice' ? 'INVOICE' : 'PAYMENT RECEIPT'}</div>
            <div className="text-xs text-slate-500">Preview (used when printing)</div>
          </div>
          <div className="text-xs font-mono-tabular sm:text-right text-slate-600 dark:text-slate-300">
            <div><strong>#:</strong> {docNum}</div>
            <div><strong>Date:</strong> {date}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm">
          <div><div className="text-xs font-semibold text-slate-500 uppercase">From</div><div className="font-semibold text-slate-900 dark:text-white">{fromName || '—'}</div></div>
          <div><div className="text-xs font-semibold text-slate-500 uppercase">{kind === 'invoice' ? 'Bill To' : 'Received From'}</div><div className="font-semibold text-slate-900 dark:text-white">{toName || '—'}</div></div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-2 font-semibold">Description</th>
                <th className="py-2 px-2 text-right font-semibold">Qty</th>
                <th className="py-2 px-2 text-right font-semibold">Rate</th>
                <th className="py-2 pl-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-2 pr-2">{item.desc || '—'}</td>
                  <td className="py-2 px-2 text-right font-mono-tabular">{item.qty}</td>
                  <td className="py-2 px-2 text-right font-mono-tabular">{currency}{(item.rate || 0).toFixed(2)}</td>
                  <td className="py-2 pl-2 text-right font-mono-tabular">{currency}{((item.qty || 0) * (item.rate || 0)).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-end space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800 font-mono-tabular text-xs sm:text-sm">
          <div>Subtotal: {currency}{subtotal.toFixed(2)}</div>
          <div>Tax ({safeTax}%): {currency}{tax.toFixed(2)}</div>
          <div className="text-base font-bold text-slate-900 dark:text-white">Total: {currency}{total.toFixed(2)}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 no-print">
        <button type="button" onClick={exportPdf} className={BTN_PRIMARY}><Download className="w-4 h-4" /><span>Download PDF</span></button>
        <button type="button" onClick={() => window.print()} className={BTN_SECONDARY}><Printer className="w-4 h-4" /><span>Print / Save Unicode PDF</span></button>
        <ClearButton onClick={resetDoc} label="Reset" />
      </div>
    </SectionCard>
  );
};

/* ---------------- 9. FILENAME GENERATOR ---------------- */
const FilenameGeneratorTool: React.FC = () => {
  const [prefix, setPrefix] = useState('client-report');
  const [ext, setExt] = useState('pdf');
  const [count, setCount] = useState(5);
  const [includeDate, setIncludeDate] = useState(true);
  const dateStr = new Date().toISOString().slice(0, 10);
  const cleanPrefix = prefix.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'file';
  const files = Array.from({ length: count }, (_, i) =>
    `${includeDate ? `${dateStr}_` : ''}${cleanPrefix}_v${String(i + 1).padStart(2, '0')}.${ext.replace(/^\./, '')}`
  ).join('\n');

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div><label className={LABEL_CLS}>Project / Prefix</label><input value={prefix} onChange={(e) => setPrefix(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className={LABEL_CLS}>Extension</label><input value={ext} onChange={(e) => setExt(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className={LABEL_CLS}>Batch Count</label><input type="number" min={1} max={30} value={count} onChange={(e) => setCount(Math.max(1, Math.min(30, Number(e.target.value))))} className={INPUT_CLS} /></div>
      </div>
      <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={includeDate} onChange={(e) => setIncludeDate(e.target.checked)} /><span>Prefix with ISO date ({dateStr})</span></label>
      <textarea readOnly rows={6} value={files} className={`${TEXTAREA_CLS} font-mono text-xs sm:text-sm`} />
      <CopyButton text={files} label="Copy Filenames" />
    </SectionCard>
  );
};

/* ---------------- 10. PASSWORD STRENGTH CHECKER ---------------- */
const PasswordStrengthTool: React.FC = () => {
  const [pw, setPw] = useState('');
  const analysis = useMemo(() => {
    let pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/[0-9]/.test(pw)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pw)) pool += 32;
    const entropy = pw.length && pool ? pw.length * Math.log2(pool) : 0;
    const tips: string[] = [];
    if (pw.length < 12) tips.push('Use at least 12–16 characters (passphrases work well).');
    if (!/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) tips.push('Mix uppercase and lowercase letters.');
    if (!/[0-9]/.test(pw)) tips.push('Add numbers or extra words.');
    if (!/[^a-zA-Z0-9]/.test(pw)) tips.push('Include symbols where allowed.');
    if (/(1234|password|qwerty|admin)/i.test(pw)) tips.push('Avoid common words or sequential patterns.');
    const label = entropy < 28 ? 'Very Weak' : entropy < 45 ? 'Weak' : entropy < 65 ? 'Moderate' : entropy < 85 ? 'Strong' : 'Very Strong';
    return { entropy, label, tips };
  }, [pw]);

  return (
    <SectionCard className="space-y-4">
      <div>
        <label htmlFor="pw-in" className={LABEL_CLS}>Enter Password to Evaluate (Never leaves this device)</label>
        <input id="pw-in" type="text" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" placeholder="Try a multi-word passphrase..." className={`${INPUT_CLS} font-mono`} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatTile label="Strength Rating" value={pw ? analysis.label : '—'} highlight />
        <StatTile label="Estimated Entropy" value={`${analysis.entropy.toFixed(1)} bits`} />
        <StatTile label="Length" value={`${pw.length} chars`} />
      </div>
      {pw && analysis.tips.length > 0 && (
        <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-300">
          {analysis.tips.map((t) => <li key={t}>{t}</li>)}
        </ul>
      )}
      <p className="text-xs text-slate-500">Checked offline via local entropy estimation. Does not query external breach databases.</p>
    </SectionCard>
  );
};

/* ---------------- 11. TEXT CASE TEMPLATES ---------------- */
const TextCaseTemplatesTool: React.FC = () => {
  const [raw, setRaw] = useState('weekly project status update');
  const words = raw.trim().split(/\s+/).filter(Boolean);
  const templates = [
    { label: 'Email Subject Line', value: words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ') },
    { label: 'URL Slug', value: words.map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, '')).filter(Boolean).join('-') },
    { label: 'Git Branch Name', value: `feat/${words.map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, '')).filter(Boolean).join('-')}` },
    { label: 'Markdown Heading', value: `## ${words.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ')}` },
    { label: 'Environment Variable', value: words.map((w) => w.toUpperCase().replace(/[^A-Z0-9]/g, '')).filter(Boolean).join('_') },
  ];

  return (
    <SectionCard className="space-y-4">
      <div><label className={LABEL_CLS}>Base Phrase</label><input value={raw} onChange={(e) => setRaw(e.target.value)} className={INPUT_CLS} /></div>
      <div className="space-y-2.5">
        {templates.map((t) => (
          <div key={t.label} className="p-3 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs text-slate-500">{t.label}</div>
              <div className="font-mono text-sm truncate">{t.value}</div>
            </div>
            <CopyButton text={t.value} label="Copy" variant="secondary" />
          </div>
        ))}
      </div>
    </SectionCard>
  );
};

/* ---------------- 12. MEETING NOTES GENERATOR ---------------- */
const MeetingNotesTool: React.FC = () => {
  const [title, setTitle] = useState('Weekly Product Sync');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attendees, setAttendees] = useState('Alex, Priya, Jordan');
  const [agenda, setAgenda] = useState('1. Review last week\n2. Upcoming milestones\n3. Blockers');

  const md = `# ${title}\n\n**Date:** ${date}  \n**Attendees:** ${attendees}\n\n## Agenda\n${agenda}\n\n## Discussion Notes\n- \n\n## Decisions Made\n- \n\n## Action Items\n- [ ] Owner — Task description (Due: YYYY-MM-DD)\n`;

  return (
    <SectionCard className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div><label className={LABEL_CLS}>Meeting Title</label><input value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className={LABEL_CLS}>Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={INPUT_CLS} /></div>
        <div><label className={LABEL_CLS}>Attendees</label><input value={attendees} onChange={(e) => setAttendees(e.target.value)} className={INPUT_CLS} /></div>
      </div>
      <div><label className={LABEL_CLS}>Agenda Points</label><textarea rows={3} value={agenda} onChange={(e) => setAgenda(e.target.value)} className={TEXTAREA_CLS} /></div>
      <textarea readOnly rows={11} value={md} className={`${TEXTAREA_CLS} font-mono text-xs sm:text-sm`} />
      <div className="flex flex-wrap gap-2">
        <CopyButton text={md} label="Copy Markdown" />
        <button type="button" onClick={() => downloadTextFile(md, 'meeting-notes.md')} className={BTN_SECONDARY}><Download className="w-4 h-4" /><span>Download .md</span></button>
        <ClearButton onClick={() => { setTitle(''); setAttendees(''); setAgenda(''); }} label="Reset" />
      </div>
    </SectionCard>
  );
};

/* ---------------- 13. DAILY PLANNER ---------------- */
const DailyPlannerTool: React.FC = () => {
  const KEY = 'swifttools_daily_planner_v1';
  const NOTES_KEY = 'swifttools_daily_notes_v1';
  const [top3, setTop3] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || '["","",""]'); } catch { return ['', '', '']; }
  });
  const [notes, setNotes] = useState<string>(() => {
    try { return localStorage.getItem(NOTES_KEY) || ''; } catch { return ''; }
  });

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(top3)); } catch {} }, [top3]);
  useEffect(() => { try { localStorage.setItem(NOTES_KEY, notes); } catch {} }, [notes]);

  return (
    <SectionCard className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Top 3 Priorities Today</h3>
        {top3.map((val, i) => (
          <input
            key={i}
            value={val}
            onChange={(e) => setTop3((p) => p.map((x, idx) => (idx === i ? e.target.value : x)))}
            placeholder={`Priority #${i + 1}`}
            className={INPUT_CLS}
          />
        ))}
      </div>
      <div>
        <label className={LABEL_CLS}>Schedule &amp; Notes</label>
        <textarea rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="09:00 Deep work block\n11:00 Team check-in\n14:00 Review drafts..." className={TEXTAREA_CLS} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => window.print()} className={BTN_PRIMARY}><Printer className="w-4 h-4" /><span>Print Plan</span></button>
        <ClearButton onClick={() => { setTop3(['', '', '']); setNotes(''); }} />
      </div>
    </SectionCard>
  );
};

/* ---------------- 14. STUDY PLANNER (WITH POMODORO TIMER) ---------------- */
const StudyPlannerTool: React.FC = () => {
  const SUBJECTS_KEY = 'swifttools_study_subjects_v1';
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [subjects, setSubjects] = useState<{ id: string; name: string; goal: string }[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SUBJECTS_KEY) || 'null');
      if (Array.isArray(saved)) return saved;
    } catch {}
    return [{ id: '1', name: 'Algorithms & Data Structures', goal: '2 practice sets' }];
  });
  const [subName, setSubName] = useState('');
  const [subGoal, setSubGoal] = useState('');

  useEffect(() => { try { localStorage.setItem(SUBJECTS_KEY, JSON.stringify(subjects)); } catch {} }, [subjects]);

  const switchMode = (nextMode: 'focus' | 'break') => {
    setRunning(false);
    setMode(nextMode);
    setSecondsLeft(nextMode === 'focus' ? 25 * 60 : 5 * 60);
  };

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          const nextMode = mode === 'focus' ? 'break' : 'focus';
          setMode(nextMode);
          return nextMode === 'focus' ? 25 * 60 : 5 * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running, mode]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <SectionCard className="space-y-5">
      <div className="p-5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => switchMode('focus')} className={mode === 'focus' ? BTN_PRIMARY : BTN_SECONDARY}>Focus (25m)</button>
          <button type="button" onClick={() => switchMode('break')} className={mode === 'break' ? BTN_PRIMARY : BTN_SECONDARY}>Break (5m)</button>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 uppercase">{mode === 'focus' ? 'Focus Session (25 min)' : 'Short Break (5 min)'}</div>
            <div className="text-4xl font-bold font-mono-tabular mt-1">{mm}:{ss}</div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setRunning((r) => !r)} className={BTN_PRIMARY}>
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}<span>{running ? 'Pause' : 'Start Timer'}</span>
            </button>
            <button type="button" onClick={() => { setRunning(false); setSecondsLeft(mode === 'focus' ? 25 * 60 : 5 * 60); }} className={BTN_SECONDARY}>
              <RotateCcw className="w-4 h-4" /><span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!subName.trim()) return;
          setSubjects((p) => [...p, { id: String(Date.now()), name: subName.trim(), goal: subGoal.trim() || '1 session' }]);
          setSubName(''); setSubGoal('');
        }}
        className="grid grid-cols-1 sm:grid-cols-12 gap-2"
      >
        <input value={subName} onChange={(e) => setSubName(e.target.value)} placeholder="Subject or topic..." className={`${INPUT_CLS} sm:col-span-6`} />
        <input value={subGoal} onChange={(e) => setSubGoal(e.target.value)} placeholder="Goal (e.g., Chapter 4 notes)" className={`${INPUT_CLS} sm:col-span-4`} />
        <button type="submit" className={`${BTN_PRIMARY} sm:col-span-2`}>Add</button>
      </form>

      <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
        {subjects.map((s) => (
          <li key={s.id} className="px-4 py-3 flex items-center justify-between text-sm">
            <div><strong className="text-slate-900 dark:text-white">{s.name}</strong> <span className="text-slate-500">— {s.goal}</span></div>
            <button type="button" onClick={() => setSubjects((p) => p.filter((x) => x.id !== s.id))} className="text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
};

/* ---------------- 15. BUSINESS NAME GENERATOR (RULE-BASED, NOT AI) ---------------- */
const PREFIXES = ['Swift', 'Clear', 'Bright', 'North', 'Peak', 'Prime', 'Craft', 'Core', 'Open', 'Plain'];
const SUFFIXES = ['Labs', 'Works', 'Studio', 'Desk', 'Grid', 'Flow', 'Hub', 'Forge', 'Point', 'Line'];

const BusinessNameTool: React.FC = () => {
  const [keyword, setKeyword] = useState('Design');
  const [seed, setSeed] = useState(0);

  const ideas = useMemo(() => {
    void seed;
    const kw = keyword.trim().replace(/[^a-zA-Z0-9]/g, '') || 'Brand';
    const cap = kw[0].toUpperCase() + kw.slice(1);
    const list: string[] = [];
    for (let i = 0; i < 6; i++) {
      list.push(`${PREFIXES[cryptoRandInt(0, PREFIXES.length - 1)]} ${cap}`);
      list.push(`${cap}${SUFFIXES[cryptoRandInt(0, SUFFIXES.length - 1)]}`);
    }
    return Array.from(new Set(list)).slice(0, 12);
  }, [keyword, seed]);

  return (
    <SectionCard className="space-y-4">
      <div className="p-3.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
        <strong>Transparency Note:</strong> This is a fast, rule-based word combiner running locally in your browser — <strong>not</strong> an AI model. Always verify trademark and domain availability independently.
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Core keyword (e.g., Coffee, Solar, Code)..." className={INPUT_CLS} />
        <button type="button" onClick={() => setSeed((s) => s + 1)} className={BTN_PRIMARY}>
          <RefreshCw className="w-4 h-4" /><span>Shuffle Ideas</span>
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {ideas.map((idea) => (
          <div key={idea} className="px-3.5 py-2.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-sm font-semibold">
            <span>{idea}</span>
            <CopyButton text={idea} label="Copy" variant="secondary" className="px-2 py-1 text-[11px]" />
          </div>
        ))}
      </div>
    </SectionCard>
  );
};

export const ProductivityToolsSuite: React.FC<{ toolId: string }> = ({ toolId }) => {
  switch (toolId) {
    case 'qr-generator': return <QrGeneratorTool />;
    case 'qr-scanner': return <QrScannerTool />;
    case 'random-number-generator': return <RandomNumberTool />;
    case 'random-name-picker': return <RandomNamePickerTool />;
    case 'checklist-maker': return <ChecklistMakerTool />;
    case 'todo-list': return <TodoListTool />;
    case 'invoice-generator': return <BillingDocTool kind="invoice" />;
    case 'receipt-generator': return <BillingDocTool kind="receipt" />;
    case 'filename-generator': return <FilenameGeneratorTool />;
    case 'password-strength-checker': return <PasswordStrengthTool />;
    case 'text-case-templates': return <TextCaseTemplatesTool />;
    case 'meeting-notes-generator': return <MeetingNotesTool />;
    case 'daily-planner': return <DailyPlannerTool />;
    case 'study-planner': return <StudyPlannerTool />;
    case 'business-name-generator': return <BusinessNameTool />;
    default: return <QrGeneratorTool />;
  }
};

export default ProductivityToolsSuite;
