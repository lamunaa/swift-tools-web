import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  FileText,
  Image as ImageIcon,
  Info,
  Loader2,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { degrees, PDFDocument, PageSizes } from 'pdf-lib';
import {
  csvCell,
  downloadBlob,
  downloadTextFile,
  formatBytes,
  parsePageRanges,
  safeBaseName,
} from '../utils/format';
import { openPdfForRender, renderPdfPageToCanvas } from '../utils/pdfRender';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  ClearButton,
  FileDropzone,
  INPUT_CLS,
  LABEL_CLS,
  SectionCard,
  StatTile,
} from '../components/ToolUiPrimitives';

const MAX_PDF_BYTES = 100 * 1024 * 1024; // 100 MB safety cap

function pdfBytesToBlob(bytes: Uint8Array): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer as ArrayBuffer], { type: 'application/pdf' });
}

function isPdfFile(file: File): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}

function friendlyPdfError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/encrypt|password/i.test(msg)) {
    return 'This PDF is password-protected or encrypted. Remove the password first, then try again.';
  }
  return `Unable to read this PDF file: ${msg}`;
}

interface LoadedPdf {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  firstPageWidth?: number;
  firstPageHeight?: number;
  bytes: ArrayBuffer;
}

async function readPdfFile(file: File): Promise<LoadedPdf> {
  if (!isPdfFile(file)) throw new Error(`"${file.name}" is not a PDF file.`);
  if (file.size > MAX_PDF_BYTES) {
    throw new Error(`"${file.name}" exceeds the 100 MB browser processing limit.`);
  }
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes.slice(0), { ignoreEncryption: false });
  const pageCount = doc.getPageCount();
  const firstPage = pageCount > 0 ? doc.getPage(0).getSize() : null;
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: file.name,
    size: file.size,
    pageCount,
    firstPageWidth: firstPage?.width,
    firstPageHeight: firstPage?.height,
    bytes,
  };
}

const StatusAlert: React.FC<{ error?: string | null; success?: string | null; warning?: string | null }> = ({
  error,
  success,
  warning,
}) => (
  <>
    {error && (
      <div role="alert" className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
        {error}
      </div>
    )}
    {warning && (
      <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm text-amber-800 dark:text-amber-300 flex items-start gap-2">
        <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{warning}</span>
      </div>
    )}
    {success && (
      <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-sm text-emerald-800 dark:text-emerald-300">
        {success}
      </div>
    )}
  </>
);

/* ---------------- 1. PDF MERGER ---------------- */
const PdfMergerTool: React.FC = () => {
  const [files, setFiles] = useState<LoadedPdf[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [outputName, setOutputName] = useState('merged-document');

  const addFiles = async (list: FileList) => {
    setError(null);
    setSuccess(null);
    setBusy(true);
    try {
      const loaded: LoadedPdf[] = [];
      for (const f of Array.from(list)) {
        loaded.push(await readPdfFile(f));
      }
      setFiles((prev) => [...prev, ...loaded]);
    } catch (err) {
      setError(friendlyPdfError(err));
    } finally {
      setBusy(false);
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    setFiles((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const merge = async () => {
    if (files.length < 2) return;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const merged = await PDFDocument.create();
      for (const item of files) {
        const src = await PDFDocument.load(item.bytes.slice(0));
        const copied = await merged.copyPages(src, src.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const bytes = await merged.save({ useObjectStreams: true });
      const blob = pdfBytesToBlob(bytes);
      const name = `${safeBaseName(outputName || 'merged-document')}.pdf`;
      downloadBlob(blob, name);
      setSuccess(`Merged ${files.length} files (${merged.getPageCount()} pages, ${formatBytes(blob.size)}) and started download.`);
    } catch (err) {
      setError(friendlyPdfError(err));
    } finally {
      setBusy(false);
    }
  };

  const totalPages = files.reduce((s, f) => s + f.pageCount, 0);

  return (
    <SectionCard className="space-y-5">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple
        title="Drop PDF files here to combine them"
        subtitle="Select 2 or more PDF files (up to 100 MB each). Reorder them before merging."
        buttonLabel="Select PDF Files"
        onFiles={addFiles}
      />
      <StatusAlert error={error} success={success} />
      {files.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatTile label="Files Queued" value={files.length} />
            <StatTile label="Total Pages" value={totalPages} highlight />
            <StatTile label="Combined Input" value={formatBytes(files.reduce((s, f) => s + f.size, 0))} />
          </div>
          <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
            {files.map((f, i) => (
              <li key={f.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{f.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                      {f.pageCount} {f.pageCount === 1 ? 'page' : 'pages'} · {formatBytes(f.size)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30">
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === files.length - 1} aria-label="Move down" className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30">
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => setFiles((p) => p.filter((x) => x.id !== f.id))} aria-label="Remove file" className="p-1.5 rounded text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="sm:w-72">
              <label htmlFor="merge-out-name" className={LABEL_CLS}>Output filename</label>
              <input id="merge-out-name" value={outputName} onChange={(e) => setOutputName(e.target.value)} className={INPUT_CLS} />
            </div>
            <div className="flex flex-wrap gap-2">
              <ClearButton onClick={() => { setFiles([]); setSuccess(null); setError(null); }} />
              <button type="button" onClick={merge} disabled={busy || files.length < 2} className={BTN_PRIMARY}>
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                <span>{busy ? 'Merging...' : 'Merge & Download PDF'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 2. PDF SPLITTER / 4. EXTRACTOR ---------------- */
const PdfSplitExtractTool: React.FC<{ mode: 'split' | 'extract' }> = ({ mode }) => {
  const [pdf, setPdf] = useState<LoadedPdf | null>(null);
  const [rangeInput, setRangeInput] = useState('1-2');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadFile = async (list: FileList) => {
    setError(null);
    setSuccess(null);
    try {
      const loaded = await readPdfFile(list[0]);
      setPdf(loaded);
      setRangeInput(loaded.pageCount >= 2 ? `1-${Math.min(2, loaded.pageCount)}` : '1');
    } catch (err) {
      setError(friendlyPdfError(err));
    }
  };

  const extractSelected = async () => {
    if (!pdf) return;
    const parsed = parsePageRanges(rangeInput, pdf.pageCount);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const src = await PDFDocument.load(pdf.bytes.slice(0));
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, parsed.pages.map((p) => p - 1));
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save({ useObjectStreams: true });
      const blob = pdfBytesToBlob(bytes);
      downloadBlob(blob, `${safeBaseName(pdf.name)}-${mode === 'split' ? 'split' : 'extracted'}.pdf`);
      setSuccess(`Saved ${parsed.pages.length} selected ${parsed.pages.length === 1 ? 'page' : 'pages'} (${formatBytes(blob.size)}).`);
    } catch (err) {
      setError(friendlyPdfError(err));
    } finally {
      setBusy(false);
    }
  };

  const splitEveryPage = async () => {
    if (!pdf) return;
    if (pdf.pageCount > 25) {
      setError('For safety, one-click individual downloads are capped at 25 pages. Use page ranges for larger PDFs.');
      return;
    }
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const src = await PDFDocument.load(pdf.bytes.slice(0));
      const base = safeBaseName(pdf.name);
      for (let i = 0; i < pdf.pageCount; i++) {
        const out = await PDFDocument.create();
        const [page] = await out.copyPages(src, [i]);
        out.addPage(page);
        const bytes = await out.save({ useObjectStreams: true });
        downloadBlob(pdfBytesToBlob(bytes), `${base}-page-${i + 1}.pdf`);
        await new Promise((r) => setTimeout(r, 120));
      }
      setSuccess(`Downloaded ${pdf.pageCount} individual single-page PDF files.`);
    } catch (err) {
      setError(friendlyPdfError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard className="space-y-5">
      <FileDropzone
        accept="application/pdf,.pdf"
        title={mode === 'split' ? 'Drop a PDF to split into parts' : 'Drop a PDF to extract specific pages'}
        subtitle="Runs locally in your browser. Password-protected PDFs must be unlocked first."
        buttonLabel="Choose PDF File"
        onFiles={loadFile}
      />
      <StatusAlert error={error} success={success} />
      {pdf && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatTile label="Document" value={pdf.name} />
            <StatTile label="Total Pages" value={pdf.pageCount} highlight />
            <StatTile label="File Size" value={formatBytes(pdf.size)} />
          </div>
          <div>
            <label htmlFor="pdf-range-input" className={LABEL_CLS}>
              Pages to {mode === 'split' ? 'include in new PDF' : 'extract'} (1 to {pdf.pageCount})
            </label>
            <input
              id="pdf-range-input"
              value={rangeInput}
              onChange={(e) => setRangeInput(e.target.value)}
              placeholder="e.g., 1-3, 5, 8"
              className={INPUT_CLS}
            />
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Separate individual pages or ranges with commas. Pages keep the order you type.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={extractSelected} disabled={busy} className={BTN_PRIMARY}>
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>{mode === 'split' ? 'Save Range as PDF' : 'Extract Pages'}</span>
            </button>
            {mode === 'split' && (
              <button type="button" onClick={splitEveryPage} disabled={busy} className={BTN_SECONDARY}>
                Split Into Individual Pages (max 25)
              </button>
            )}
            <ClearButton onClick={() => { setPdf(null); setSuccess(null); setError(null); }} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 3. PDF COMPRESSOR ---------------- */
const PdfCompressorTool: React.FC = () => {
  const [pdf, setPdf] = useState<LoadedPdf | null>(null);
  const [mode, setMode] = useState<'lossless' | 'raster'>('lossless');
  const [stripMeta, setStripMeta] = useState(true);
  const [jpegQuality, setJpegQuality] = useState(65);
  const [scale, setScale] = useState(1.2);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resultSize, setResultSize] = useState<number | null>(null);

  const loadFile = async (list: FileList) => {
    setError(null);
    setResultSize(null);
    try {
      setPdf(await readPdfFile(list[0]));
    } catch (err) {
      setError(friendlyPdfError(err));
    }
  };

  const compress = async () => {
    if (!pdf) return;
    setBusy(true);
    setError(null);
    setResultSize(null);
    setProgress('Preparing document...');
    try {
      let bytes: Uint8Array;
      if (mode === 'lossless') {
        const doc = await PDFDocument.load(pdf.bytes.slice(0));
        if (stripMeta) {
          doc.setTitle('');
          doc.setAuthor('');
          doc.setSubject('');
          doc.setKeywords([]);
          doc.setProducer('');
          doc.setCreator('');
        }
        bytes = await doc.save({ useObjectStreams: true, addDefaultPage: false });
      } else {
        const renderDoc = await openPdfForRender(pdf.bytes);
        const outDoc = await PDFDocument.create();
        for (let p = 1; p <= renderDoc.numPages; p++) {
          setProgress(`Rendering page ${p} of ${renderDoc.numPages}...`);
          const srcCanvas = await renderPdfPageToCanvas(renderDoc, p, scale);
          const jpgDataUrl = srcCanvas.toDataURL('image/jpeg', jpegQuality / 100);
          const jpgRes = await fetch(jpgDataUrl);
          const jpgBytes = await jpgRes.arrayBuffer();
          const img = await outDoc.embedJpg(jpgBytes);
          const origPage = await renderDoc.getPage(p);
          const vp = origPage.getViewport({ scale: 1 });
          const page = outDoc.addPage([vp.width, vp.height]);
          page.drawImage(img, { x: 0, y: 0, width: vp.width, height: vp.height });
        }
        await renderDoc.cleanup();
        bytes = await outDoc.save({ useObjectStreams: true });
      }
      const blob = pdfBytesToBlob(bytes);
      setResultSize(blob.size);
      downloadBlob(blob, `${safeBaseName(pdf.name)}-compressed.pdf`);
    } catch (err) {
      setError(friendlyPdfError(err));
    } finally {
      setBusy(false);
      setProgress('');
    }
  };

  return (
    <SectionCard className="space-y-5">
      <FileDropzone
        accept="application/pdf,.pdf"
        title="Drop a PDF to optimize file size"
        subtitle="Choose lossless structure optimization or stronger raster image compression."
        buttonLabel="Choose PDF File"
        onFiles={loadFile}
      />
      <StatusAlert
        error={error}
        warning={
          mode === 'raster'
            ? 'Important: Raster compression converts every page into a compressed JPEG image. Selectable/searchable text, links, and vector crispness will be removed. Always keep a backup of the original PDF.'
            : undefined
        }
      />
      {pdf && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatTile label="Original Size" value={formatBytes(pdf.size)} />
            <StatTile label="Pages" value={pdf.pageCount} />
            <StatTile
              label="Compressed Size"
              value={resultSize !== null ? formatBytes(resultSize) : '—'}
              highlight={resultSize !== null}
              sub={
                resultSize !== null
                  ? resultSize < pdf.size
                    ? `Saved ${Math.round(((pdf.size - resultSize) / pdf.size) * 100)}%`
                    : 'Already well-optimized'
                  : undefined
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode('lossless')}
              className={`p-4 rounded-xl border text-left transition-colors ${
                mode === 'lossless'
                  ? 'border-[#2563EB] bg-blue-50/70 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="text-sm font-bold text-slate-900 dark:text-white">Lossless Optimization</div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Keeps selectable text and vector sharpness intact by rewriting object streams and optionally stripping metadata.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setMode('raster')}
              className={`p-4 rounded-xl border text-left transition-colors ${
                mode === 'raster'
                  ? 'border-[#2563EB] bg-blue-50/70 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="text-sm font-bold text-slate-900 dark:text-white">Raster Image Compression</div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Best for heavy scanned PDFs. Converts pages to JPEG images—removes selectable text.
              </p>
            </button>
          </div>

          {mode === 'lossless' ? (
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={stripMeta}
                onChange={(e) => setStripMeta(e.target.checked)}
                className="rounded border-slate-300 text-[#2563EB]"
              />
              <span>Strip optional document metadata (title, author, creator, producer)</span>
            </label>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pdf-jpg-q" className={LABEL_CLS}>JPEG Quality: {jpegQuality}%</label>
                <input id="pdf-jpg-q" type="range" min={25} max={90} value={jpegQuality} onChange={(e) => setJpegQuality(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <label htmlFor="pdf-scale" className={LABEL_CLS}>Resolution Scale: {scale.toFixed(1)}×</label>
                <input id="pdf-scale" type="range" min={0.8} max={2.0} step={0.1} value={scale} onChange={(e) => setScale(Number(e.target.value))} className="w-full" />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={compress} disabled={busy} className={BTN_PRIMARY}>
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>{busy ? progress || 'Compressing...' : 'Compress & Download PDF'}</span>
            </button>
            <ClearButton onClick={() => { setPdf(null); setResultSize(null); setError(null); }} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 5. PDF PAGE REORDER ---------------- */
interface ReorderItem {
  origIndex: number;
  thumb?: string;
}

const PdfPageReorderTool: React.FC = () => {
  const [pdf, setPdf] = useState<LoadedPdf | null>(null);
  const [order, setOrder] = useState<ReorderItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadFile = async (list: FileList) => {
    setError(null);
    setSuccess(null);
    setBusy(true);
    try {
      const loaded = await readPdfFile(list[0]);
      setPdf(loaded);
      const initial: ReorderItem[] = Array.from({ length: loaded.pageCount }, (_, i) => ({ origIndex: i }));
      setOrder(initial);

      const renderDoc = await openPdfForRender(loaded.bytes);
      const maxThumbs = Math.min(loaded.pageCount, 30);
      const updated = [...initial];
      for (let i = 0; i < maxThumbs; i++) {
        const canvas = await renderPdfPageToCanvas(renderDoc, i + 1, 0.35);
        updated[i] = { ...updated[i], thumb: canvas.toDataURL('image/jpeg', 0.7) };
      }
      await renderDoc.cleanup();
      setOrder(updated);
    } catch (err) {
      setError(friendlyPdfError(err));
    } finally {
      setBusy(false);
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    setOrder((prev) => {
      const t = idx + dir;
      if (t < 0 || t >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[t]] = [next[t], next[idx]];
      return next;
    });
  };

  const save = async () => {
    if (!pdf || order.length === 0) return;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const src = await PDFDocument.load(pdf.bytes.slice(0));
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, order.map((o) => o.origIndex));
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save({ useObjectStreams: true });
      const blob = pdfBytesToBlob(bytes);
      downloadBlob(blob, `${safeBaseName(pdf.name)}-reordered.pdf`);
      setSuccess(`Saved reordered PDF with ${order.length} pages (${formatBytes(blob.size)}).`);
    } catch (err) {
      setError(friendlyPdfError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard className="space-y-5">
      <FileDropzone
        accept="application/pdf,.pdf"
        title="Drop a PDF to reorder or remove pages"
        subtitle="Thumbnails render for the first 30 pages. Rearrange, reverse, or remove pages then download."
        buttonLabel="Choose PDF File"
        onFiles={loadFile}
      />
      <StatusAlert error={error} success={success} />
      {pdf && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm text-slate-600 dark:text-slate-300">
              {order.length} of {pdf.pageCount} pages selected
            </span>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setOrder((p) => [...p].reverse())} className={BTN_SECONDARY}>
                Reverse Order
              </button>
              <button type="button" onClick={save} disabled={busy || order.length === 0} className={BTN_PRIMARY}>
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                <span>Save Reordered PDF</span>
              </button>
              <ClearButton onClick={() => { setPdf(null); setOrder([]); setSuccess(null); }} />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {order.map((item, idx) => (
              <div key={`${item.origIndex}-${idx}`} className="border border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-[#F8FAFC] dark:bg-slate-800/50 space-y-2">
                <div className="aspect-[3/4] bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden">
                  {item.thumb ? (
                    <img src={item.thumb} alt={`Original page ${item.origIndex + 1}`} className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-xs font-mono-tabular text-slate-400">Page {item.origIndex + 1}</span>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-300">#{item.origIndex + 1}</span>
                  <div className="flex items-center gap-0.5">
                    <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} aria-label="Move earlier" className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30">
                      <ArrowUp className="w-3.5 h-3.5 -rotate-90" />
                    </button>
                    <button type="button" onClick={() => move(idx, 1)} disabled={idx === order.length - 1} aria-label="Move later" className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30">
                      <ArrowDown className="w-3.5 h-3.5 -rotate-90" />
                    </button>
                    <button type="button" onClick={() => setOrder((p) => p.filter((_, i) => i !== idx))} aria-label="Remove page" className="p-1 rounded text-slate-500 hover:text-red-600">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 6. PDF TO IMAGE ---------------- */
const PdfToImageTool: React.FC = () => {
  const [pdf, setPdf] = useState<LoadedPdf | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [scale, setScale] = useState(1.5);
  const [rangeInput, setRangeInput] = useState('1');
  const [images, setImages] = useState<{ page: number; dataUrl: string; size: number }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFile = async (list: FileList) => {
    setError(null);
    setImages([]);
    try {
      const loaded = await readPdfFile(list[0]);
      setPdf(loaded);
      setRangeInput(loaded.pageCount <= 5 ? `1-${loaded.pageCount}` : '1-5');
    } catch (err) {
      setError(friendlyPdfError(err));
    }
  };

  const convert = async () => {
    if (!pdf) return;
    const parsed = parsePageRanges(rangeInput, pdf.pageCount);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    if (parsed.pages.length > 20) {
      setError('Convert up to 20 pages at a time to keep browser memory responsive.');
      return;
    }
    setBusy(true);
    setError(null);
    setImages([]);
    try {
      const renderDoc = await openPdfForRender(pdf.bytes);
      const out: { page: number; dataUrl: string; size: number }[] = [];
      for (const pageNum of parsed.pages) {
        const canvas = await renderPdfPageToCanvas(renderDoc, pageNum, scale);
        const dataUrl = canvas.toDataURL(format, 0.9);
        const approxBytes = Math.round(((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4);
        out.push({ page: pageNum, dataUrl, size: approxBytes });
      }
      await renderDoc.cleanup();
      setImages(out);
    } catch (err) {
      setError(friendlyPdfError(err));
    } finally {
      setBusy(false);
    }
  };

  const ext = format === 'image/png' ? 'png' : format === 'image/jpeg' ? 'jpg' : 'webp';

  return (
    <SectionCard className="space-y-5">
      <FileDropzone
        accept="application/pdf,.pdf"
        title="Drop a PDF to render pages as images"
        subtitle="Export individual pages as PNG, JPG, or WebP right inside your browser."
        buttonLabel="Choose PDF File"
        onFiles={loadFile}
      />
      <StatusAlert error={error} />
      {pdf && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="p2i-range" className={LABEL_CLS}>Pages (1 to {pdf.pageCount})</label>
              <input id="p2i-range" value={rangeInput} onChange={(e) => setRangeInput(e.target.value)} className={INPUT_CLS} />
            </div>
            <div>
              <label htmlFor="p2i-fmt" className={LABEL_CLS}>Image Format</label>
              <select id="p2i-fmt" value={format} onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')} className={INPUT_CLS}>
                <option value="image/png">PNG (Sharp text &amp; lossless)</option>
                <option value="image/jpeg">JPG (Smaller photo pages)</option>
                <option value="image/webp">WebP (Modern web format)</option>
              </select>
            </div>
            <div>
              <label htmlFor="p2i-scale" className={LABEL_CLS}>Scale: {scale.toFixed(1)}×</label>
              <input id="p2i-scale" type="range" min={1} max={3} step={0.25} value={scale} onChange={(e) => setScale(Number(e.target.value))} className="w-full mt-2" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={convert} disabled={busy} className={BTN_PRIMARY}>
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
              <span>{busy ? 'Rendering...' : 'Convert Pages to Images'}</span>
            </button>
            <ClearButton onClick={() => { setPdf(null); setImages([]); setError(null); }} />
          </div>
        </div>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {images.map((img) => (
            <div key={img.page} className="border border-slate-200 dark:border-slate-700 rounded-xl p-3 bg-[#F8FAFC] dark:bg-slate-800/50 space-y-2.5">
              <div className="aspect-[3/4] bg-white rounded border border-slate-200 overflow-hidden">
                <img src={img.dataUrl} alt={`Page ${img.page}`} className="w-full h-full object-contain" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs text-slate-600 dark:text-slate-300 font-mono-tabular">
                  Page {img.page} · ~{formatBytes(img.size)}
                </div>
                <a
                  href={img.dataUrl}
                  download={`${safeBaseName(pdf?.name || 'document')}-page-${img.page}.${ext}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-md"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{ext.toUpperCase()}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 7. IMAGE TO PDF ---------------- */
interface ImgItem {
  id: string;
  file: File;
  url: string;
}

const ImageToPdfTool: React.FC = () => {
  const [items, setItems] = useState<ImgItem[]>([]);
  const [pageSize, setPageSize] = useState<'a4' | 'letter' | 'fit'>('a4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [margin, setMargin] = useState(24);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      items.forEach((i) => URL.revokeObjectURL(i.url));
    };
  }, [items]);

  const addFiles = (list: FileList) => {
    setError(null);
    setSuccess(null);
    const next: ImgItem[] = [];
    for (const file of Array.from(list)) {
      if (!file.type.startsWith('image/')) continue;
      next.push({ id: `${Date.now()}-${Math.random()}`, file, url: URL.createObjectURL(file) });
    }
    if (next.length === 0) {
      setError('Select JPG, PNG, or WebP image files.');
      return;
    }
    setItems((prev) => [...prev, ...next]);
  };

  const toPngBytesViaCanvas = async (url: string): Promise<{ bytes: ArrayBuffer; width: number; height: number }> => {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    const blob: Blob = await new Promise((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error('Image encode failed'))), 'image/jpeg', 0.92)
    );
    return { bytes: await blob.arrayBuffer(), width: img.naturalWidth, height: img.naturalHeight };
  };

  const buildPdf = async () => {
    if (items.length === 0) return;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const doc = await PDFDocument.create();
      for (const item of items) {
        let embedded;
        if (item.file.type === 'image/jpeg') {
          embedded = await doc.embedJpg(await item.file.arrayBuffer());
        } else if (item.file.type === 'image/png') {
          embedded = await doc.embedPng(await item.file.arrayBuffer());
        } else {
          const conv = await toPngBytesViaCanvas(item.url);
          embedded = await doc.embedJpg(conv.bytes);
        }
        const iw = embedded.width;
        const ih = embedded.height;

        if (pageSize === 'fit') {
          const page = doc.addPage([iw + margin * 2, ih + margin * 2]);
          page.drawImage(embedded, { x: margin, y: margin, width: iw, height: ih });
        } else {
          const base = pageSize === 'a4' ? PageSizes.A4 : PageSizes.Letter;
          const [pw, ph] = orientation === 'portrait' ? base : [base[1], base[0]];
          const page = doc.addPage([pw, ph]);
          const maxW = Math.max(10, pw - margin * 2);
          const maxH = Math.max(10, ph - margin * 2);
          const ratio = Math.min(maxW / iw, maxH / ih);
          const dw = iw * ratio;
          const dh = ih * ratio;
          page.drawImage(embedded, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
        }
      }
      const bytes = await doc.save({ useObjectStreams: true });
      const blob = pdfBytesToBlob(bytes);
      downloadBlob(blob, 'images-to-pdf.pdf');
      setSuccess(`Created PDF with ${items.length} ${items.length === 1 ? 'page' : 'pages'} (${formatBytes(blob.size)}).`);
    } catch (err) {
      setError(friendlyPdfError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard className="space-y-5">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp"
        multiple
        title="Drop JPG, PNG, or WebP images to build a PDF"
        subtitle="Each image becomes a page. Choose A4, Letter, or exact fit dimensions."
        buttonLabel="Select Images"
        onFiles={addFiles}
      />
      <StatusAlert error={error} success={success} />
      {items.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="i2p-size" className={LABEL_CLS}>Page Size</label>
              <select id="i2p-size" value={pageSize} onChange={(e) => setPageSize(e.target.value as 'a4' | 'letter' | 'fit')} className={INPUT_CLS}>
                <option value="a4">A4 (210 × 297 mm)</option>
                <option value="letter">US Letter (8.5 × 11 in)</option>
                <option value="fit">Fit to Image Size</option>
              </select>
            </div>
            <div>
              <label htmlFor="i2p-orient" className={LABEL_CLS}>Orientation</label>
              <select id="i2p-orient" value={orientation} disabled={pageSize === 'fit'} onChange={(e) => setOrientation(e.target.value as 'portrait' | 'landscape')} className={INPUT_CLS}>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>
            <div>
              <label htmlFor="i2p-margin" className={LABEL_CLS}>Margin: {margin} pt</label>
              <input id="i2p-margin" type="range" min={0} max={72} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="w-full mt-2" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {items.map((item, idx) => (
              <div key={item.id} className="relative border border-slate-200 dark:border-slate-700 rounded-lg p-1.5 bg-[#F8FAFC] dark:bg-slate-800/50">
                <img src={item.url} alt={item.file.name} className="w-full h-24 object-cover rounded" />
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
                  <span className="truncate">{idx + 1}. {item.file.name}</span>
                  <button
                    type="button"
                    aria-label="Remove image"
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                    className="p-0.5 text-slate-500 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={buildPdf} disabled={busy} className={BTN_PRIMARY}>
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>Create &amp; Download PDF</span>
            </button>
            <ClearButton onClick={() => { setItems([]); setSuccess(null); }} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 8. PDF ROTATOR ---------------- */
const PdfRotatorTool: React.FC = () => {
  const [pdf, setPdf] = useState<LoadedPdf | null>(null);
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [scope, setScope] = useState<'all' | 'range'>('all');
  const [rangeInput, setRangeInput] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadFile = async (list: FileList) => {
    setError(null);
    setSuccess(null);
    try {
      const loaded = await readPdfFile(list[0]);
      setPdf(loaded);
      setRangeInput('1');
    } catch (err) {
      setError(friendlyPdfError(err));
    }
  };

  const rotate = async () => {
    if (!pdf) return;
    setError(null);
    setSuccess(null);
    let targetPages: number[] = [];
    if (scope === 'all') {
      targetPages = Array.from({ length: pdf.pageCount }, (_, i) => i + 1);
    } else {
      const parsed = parsePageRanges(rangeInput, pdf.pageCount);
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
      targetPages = parsed.pages;
    }
    setBusy(true);
    try {
      const doc = await PDFDocument.load(pdf.bytes.slice(0));
      for (const pageNum of targetPages) {
        const page = doc.getPage(pageNum - 1);
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + angle) % 360));
      }
      const bytes = await doc.save({ useObjectStreams: true });
      const blob = pdfBytesToBlob(bytes);
      downloadBlob(blob, `${safeBaseName(pdf.name)}-rotated.pdf`);
      setSuccess(`Rotated ${targetPages.length} ${targetPages.length === 1 ? 'page' : 'pages'} by ${angle}° clockwise.`);
    } catch (err) {
      setError(friendlyPdfError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard className="space-y-5">
      <FileDropzone
        accept="application/pdf,.pdf"
        title="Drop a PDF to rotate pages permanently"
        subtitle="Fix upside-down or sideways scans by rotating all pages or specific ranges."
        buttonLabel="Choose PDF File"
        onFiles={loadFile}
      />
      <StatusAlert error={error} success={success} />
      {pdf && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatTile label="Document" value={pdf.name} />
            <StatTile label="Total Pages" value={pdf.pageCount} highlight />
            <StatTile label="File Size" value={formatBytes(pdf.size)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rot-angle" className={LABEL_CLS}>Clockwise Rotation</label>
              <select id="rot-angle" value={angle} onChange={(e) => setAngle(Number(e.target.value) as 90 | 180 | 270)} className={INPUT_CLS}>
                <option value={90}>90° Clockwise</option>
                <option value={180}>180° (Flip upside-down)</option>
                <option value={270}>270° (90° Counter-clockwise)</option>
              </select>
            </div>
            <div>
              <label htmlFor="rot-scope" className={LABEL_CLS}>Apply To</label>
              <select id="rot-scope" value={scope} onChange={(e) => setScope(e.target.value as 'all' | 'range')} className={INPUT_CLS}>
                <option value="all">All pages (1–{pdf.pageCount})</option>
                <option value="range">Specific pages / ranges</option>
              </select>
            </div>
          </div>
          {scope === 'range' && (
            <div>
              <label htmlFor="rot-range" className={LABEL_CLS}>Pages (e.g., 1, 3-5)</label>
              <input id="rot-range" value={rangeInput} onChange={(e) => setRangeInput(e.target.value)} className={INPUT_CLS} />
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={rotate} disabled={busy} className={BTN_PRIMARY}>
              <RotateCw className="w-4 h-4" />
              <span>Rotate &amp; Download PDF</span>
            </button>
            <ClearButton onClick={() => { setPdf(null); setSuccess(null); setError(null); }} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 9. PDF PAGE COUNTER ---------------- */
const PdfPageCounterTool: React.FC = () => {
  const [files, setFiles] = useState<LoadedPdf[]>([]);
  const [error, setError] = useState<string | null>(null);

  const addFiles = async (list: FileList) => {
    setError(null);
    const loaded: LoadedPdf[] = [];
    for (const f of Array.from(list)) {
      try {
        loaded.push(await readPdfFile(f));
      } catch (err) {
        setError(friendlyPdfError(err));
      }
    }
    setFiles((prev) => [...prev, ...loaded]);
  };

  const totalPages = files.reduce((s, f) => s + f.pageCount, 0);
  const totalBytes = files.reduce((s, f) => s + f.size, 0);

  const formatDims = (f: LoadedPdf) => {
    if (!f.firstPageWidth || !f.firstPageHeight) return '—';
    const wPt = Math.round(f.firstPageWidth);
    const hPt = Math.round(f.firstPageHeight);
    const wIn = (f.firstPageWidth / 72).toFixed(2);
    const hIn = (f.firstPageHeight / 72).toFixed(2);
    return `${wPt} × ${hPt} pt (${wIn} × ${hIn} in)`;
  };

  const exportCsv = () => {
    const rows = [
      ['Filename', 'Pages', 'Page 1 Dimensions', 'Size (Bytes)', 'Size (Formatted)'],
      ...files.map((f) => [f.name, String(f.pageCount), formatDims(f), String(f.size), formatBytes(f.size)]),
      ['TOTAL', String(totalPages), '', String(totalBytes), formatBytes(totalBytes)],
    ];
    const csv = rows.map((r) => r.map((v) => csvCell(v)).join(',')).join('\n');
    downloadTextFile(csv, 'pdf-page-counts.csv', 'text/csv;charset=utf-8');
  };

  return (
    <SectionCard className="space-y-5">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple
        title="Drop one or more PDF files to count pages"
        subtitle="Instant batch summary with CSV export for print quotes and archiving."
        buttonLabel="Select PDF Files"
        onFiles={addFiles}
      />
      <StatusAlert error={error} />
      {files.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatTile label="Documents" value={files.length} />
            <StatTile label="Total Pages" value={totalPages} highlight />
            <StatTile label="Total Size" value={formatBytes(totalBytes)} />
          </div>
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800">
                <tr>
                  <th className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700">Filename</th>
                  <th className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 text-right">Pages</th>
                  <th className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700">Page 1 Size</th>
                  <th className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700 text-right">Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {files.map((f) => (
                  <tr key={f.id}>
                    <td className="px-4 py-2.5 text-slate-800 dark:text-slate-200 truncate max-w-xs">{f.name}</td>
                    <td className="px-4 py-2.5 text-right font-mono-tabular font-semibold">{f.pageCount}</td>
                    <td className="px-4 py-2.5 font-mono-tabular text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">{formatDims(f)}</td>
                    <td className="px-4 py-2.5 text-right font-mono-tabular text-slate-600 dark:text-slate-400">{formatBytes(f.size)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={exportCsv} className={BTN_PRIMARY}>
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
            <ClearButton onClick={() => setFiles([])} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 10. PDF METADATA VIEWER ---------------- */
const PdfMetadataViewerTool: React.FC = () => {
  const [pdf, setPdf] = useState<LoadedPdf | null>(null);
  const [meta, setMeta] = useState<{ label: string; value: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadFile = async (list: FileList) => {
    setError(null);
    setSuccess(null);
    try {
      const loaded = await readPdfFile(list[0]);
      const doc = await PDFDocument.load(loaded.bytes.slice(0));
      const firstPage = doc.getPageCount() > 0 ? doc.getPage(0).getSize() : null;
      setPdf(loaded);
      setMeta([
        { label: 'Title', value: doc.getTitle() || '—' },
        { label: 'Author', value: doc.getAuthor() || '—' },
        { label: 'Subject', value: doc.getSubject() || '—' },
        { label: 'Keywords', value: doc.getKeywords() || '—' },
        { label: 'Creator', value: doc.getCreator() || '—' },
        { label: 'Producer', value: doc.getProducer() || '—' },
        { label: 'Created Date', value: doc.getCreationDate()?.toISOString() || '—' },
        { label: 'Modified Date', value: doc.getModificationDate()?.toISOString() || '—' },
        { label: 'Page Count', value: String(doc.getPageCount()) },
        {
          label: 'Page 1 Dimensions',
          value: firstPage ? `${Math.round(firstPage.width)} × ${Math.round(firstPage.height)} pt` : '—',
        },
        { label: 'File Size', value: formatBytes(loaded.size) },
      ]);
    } catch (err) {
      setError(friendlyPdfError(err));
    }
  };

  const stripAndSave = async () => {
    if (!pdf) return;
    try {
      const doc = await PDFDocument.load(pdf.bytes.slice(0));
      doc.setTitle('');
      doc.setAuthor('');
      doc.setSubject('');
      doc.setKeywords([]);
      doc.setCreator('');
      doc.setProducer('');
      const bytes = await doc.save({ useObjectStreams: true });
      downloadBlob(pdfBytesToBlob(bytes), `${safeBaseName(pdf.name)}-clean-metadata.pdf`);
      setSuccess('Downloaded a copy with core Info dictionary metadata cleared.');
    } catch (err) {
      setError(friendlyPdfError(err));
    }
  };

  return (
    <SectionCard className="space-y-5">
      <FileDropzone
        accept="application/pdf,.pdf"
        title="Drop a PDF to inspect its metadata"
        subtitle="Reads the PDF Info dictionary locally and lets you download a stripped copy."
        buttonLabel="Choose PDF File"
        onFiles={loadFile}
      />
      <StatusAlert error={error} success={success} />
      {pdf && (
        <div className="space-y-4">
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {meta.map((row) => (
                  <tr key={row.label}>
                    <th className="px-4 py-2.5 w-44 font-semibold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/70">
                      {row.label}
                    </th>
                    <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300 font-mono-tabular break-all">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={stripAndSave} className={BTN_PRIMARY}>
              <Download className="w-4 h-4" />
              <span>Download Stripped Copy</span>
            </button>
            <ClearButton onClick={() => { setPdf(null); setMeta([]); setSuccess(null); }} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

export const PdfToolsSuite: React.FC<{ toolId: string }> = ({ toolId }) => {
  switch (toolId) {
    case 'pdf-merger':
      return <PdfMergerTool />;
    case 'pdf-splitter':
      return <PdfSplitExtractTool mode="split" />;
    case 'pdf-page-extractor':
      return <PdfSplitExtractTool mode="extract" />;
    case 'pdf-compressor':
      return <PdfCompressorTool />;
    case 'pdf-page-reorder':
      return <PdfPageReorderTool />;
    case 'pdf-to-image':
      return <PdfToImageTool />;
    case 'image-to-pdf':
      return <ImageToPdfTool />;
    case 'pdf-rotator':
      return <PdfRotatorTool />;
    case 'pdf-page-counter':
      return <PdfPageCounterTool />;
    case 'pdf-metadata-viewer':
      return <PdfMetadataViewerTool />;
    default:
      return <PdfMergerTool />;
  }
};

export default PdfToolsSuite;
