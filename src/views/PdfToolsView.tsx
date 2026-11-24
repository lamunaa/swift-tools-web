import React, { useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Download,
  FilePlus2,
  FileStack,
  Scissors,
  Trash2,
} from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { FaqItem, SeoSection } from '../components/SeoSection';

interface PdfToolsViewProps {
  onBackHome: () => void;
}

interface PdfItem {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number;
  bytes: ArrayBuffer;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function parsePageRanges(input: string, maxPages: number): { pages: number[]; error?: string } {
  const cleaned = input.trim();
  if (!cleaned) {
    return { pages: [], error: 'Enter at least one page number or range (e.g., 1-3, 5).' };
  }

  const parts = cleaned.split(',');
  const resultSet = new Set<number>();
  const orderedPages: number[] = [];

  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) continue;

    if (part.includes('-')) {
      const bounds = part.split('-').map((b) => b.trim());
      if (bounds.length !== 2 || !/^\d+$/.test(bounds[0]) || !/^\d+$/.test(bounds[1])) {
        return { pages: [], error: `Invalid range "${part}". Use formats like 1-3.` };
      }
      const start = Number(bounds[0]);
      const end = Number(bounds[1]);
      if (start < 1 || end < 1 || start > maxPages || end > maxPages) {
        return {
          pages: [],
          error: `Page range "${part}" is outside the document (1 to ${maxPages}).`,
        };
      }
      if (start > end) {
        return {
          pages: [],
          error: `Start page cannot be greater than end page in "${part}".`,
        };
      }
      for (let p = start; p <= end; p++) {
        if (!resultSet.has(p)) {
          resultSet.add(p);
          orderedPages.push(p);
        }
      }
    } else {
      if (!/^\d+$/.test(part)) {
        return { pages: [], error: `Invalid page number "${part}".` };
      }
      const pageNum = Number(part);
      if (pageNum < 1 || pageNum > maxPages) {
        return {
          pages: [],
          error: `Page ${pageNum} is outside the document (1 to ${maxPages}).`,
        };
      }
      if (!resultSet.has(pageNum)) {
        resultSet.add(pageNum);
        orderedPages.push(pageNum);
      }
    }
  }

  if (orderedPages.length === 0) {
    return { pages: [], error: 'No valid pages selected.' };
  }

  return { pages: orderedPages };
}

function triggerPdfDownload(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const FAQS: FaqItem[] = [
  {
    question: 'Is it safe to merge tax returns, contracts, or medical records here?',
    answer:
      'Yes. Unlike cloud PDF sites that upload documents to external servers for processing, SwiftTools executes pdf-lib entirely inside your browser memory. Your files never leave your computer or phone.',
  },
  {
    question: 'How do I format page numbers in the Split PDF tab?',
    answer:
      'Separate individual pages or ranges with commas. For example, entering "1-3, 5, 8-10" extracts pages 1, 2, 3, 5, 8, 9, and 10 in that exact sequence into a brand-new PDF file.',
  },
  {
    question: 'What if my PDF is password-protected?',
    answer:
      'Encrypted PDFs that require a user password to open cannot be parsed without decrypting first. If a document restricts copying or editing with an owner lock only, SwiftTools attempts to read its structure locally where browser permissions allow.',
  },
];

export const PdfToolsView: React.FC<PdfToolsViewProps> = ({ onBackHome }) => {
  const [activeTab, setActiveTab] = useState<'merge' | 'split'>('merge');

  // Merge state
  const [mergeFiles, setMergeFiles] = useState<PdfItem[]>([]);
  const [mergeError, setMergeError] = useState<string | null>(null);
  const [mergeSuccess, setMergeSuccess] = useState<string | null>(null);
  const [isMerging, setIsMerging] = useState(false);
  const mergeInputRef = useRef<HTMLInputElement | null>(null);

  // Split state
  const [splitFile, setSplitFile] = useState<PdfItem | null>(null);
  const [pageRangeInput, setPageRangeInput] = useState('');
  const [splitError, setSplitError] = useState<string | null>(null);
  const [splitSuccess, setSplitSuccess] = useState<string | null>(null);
  const [isSplitting, setIsSplitting] = useState(false);
  const splitInputRef = useRef<HTMLInputElement | null>(null);

  const handleAddMergeFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setMergeError(null);
    setMergeSuccess(null);

    const added: PdfItem[] = [];
    for (const file of Array.from(fileList)) {
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        setMergeError(`"${file.name}" is not a PDF file and was skipped.`);
        continue;
      }
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        added.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          name: file.name,
          size: file.size,
          pageCount: doc.getPageCount(),
          bytes,
        });
      } catch {
        setMergeError(
          `Could not read "${file.name}". Ensure it is a valid, unencrypted PDF.`
        );
      }
    }

    if (added.length > 0) {
      setMergeFiles((prev) => [...prev, ...added]);
    }
  };

  const moveMergeFile = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= mergeFiles.length) return;
    setMergeFiles((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      return next;
    });
  };

  const removeMergeFile = (id: string) => {
    setMergeFiles((prev) => prev.filter((item) => item.id !== id));
    setMergeSuccess(null);
  };

  const handleMergeAndDownload = async () => {
    if (mergeFiles.length < 2) {
      setMergeError('Please upload at least 2 PDF files to merge.');
      return;
    }
    setIsMerging(true);
    setMergeError(null);
    setMergeSuccess(null);

    try {
      const mergedPdf = await PDFDocument.create();
      for (const item of mergeFiles) {
        const sourcePdf = await PDFDocument.load(item.bytes, { ignoreEncryption: true });
        const copiedPages = await mergedPdf.copyPages(sourcePdf, sourcePdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const mergedBytes = await mergedPdf.save();
      triggerPdfDownload(mergedBytes, 'swifttools-merged.pdf');
      setMergeSuccess(
        `Merged ${mergeFiles.length} PDFs (${mergedPdf.getPageCount()} total pages) and downloaded.`
      );
    } catch {
      setMergeError(
        'Failed to merge one or more PDF files. Check that none of the files are password-protected.'
      );
    } finally {
      setIsMerging(false);
    }
  };

  const handleSelectSplitFile = async (file: File | undefined) => {
    if (!file) return;
    setSplitError(null);
    setSplitSuccess(null);

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setSplitError('Please upload a valid PDF file.');
      return;
    }

    try {
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const pageCount = doc.getPageCount();
      setSplitFile({
        id: `${file.name}-${Date.now()}`,
        file,
        name: file.name,
        size: file.size,
        pageCount,
        bytes,
      });
      setPageRangeInput(pageCount > 1 ? `1-${Math.min(3, pageCount)}` : '1');
    } catch {
      setSplitError('Could not load this PDF. Make sure it is not password-protected.');
    }
  };

  const handleExtractAndDownload = async () => {
    if (!splitFile) return;
    setSplitError(null);
    setSplitSuccess(null);

    const parsed = parsePageRanges(pageRangeInput, splitFile.pageCount);
    if (parsed.error) {
      setSplitError(parsed.error);
      return;
    }

    setIsSplitting(true);
    try {
      const sourcePdf = await PDFDocument.load(splitFile.bytes, { ignoreEncryption: true });
      const extractedPdf = await PDFDocument.create();
      const zeroBasedIndices = parsed.pages.map((p) => p - 1);
      const copiedPages = await extractedPdf.copyPages(sourcePdf, zeroBasedIndices);
      copiedPages.forEach((page) => extractedPdf.addPage(page));

      const outBytes = await extractedPdf.save();
      const baseName = splitFile.name.replace(/\.pdf$/i, '') || 'document';
      triggerPdfDownload(outBytes, `${baseName}-extracted.pdf`);
      setSplitSuccess(
        `Extracted ${parsed.pages.length} ${parsed.pages.length === 1 ? 'page' : 'pages'} (${parsed.pages.join(', ')}) and downloaded.`
      );
    } catch {
      setSplitError('Unable to extract pages from this PDF.');
    } finally {
      setIsSplitting(false);
    }
  };

  const totalMergePages = mergeFiles.reduce((sum, f) => sum + f.pageCount, 0);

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
          Image &amp; PDF Tools · Client-Side pdf-lib Engine
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          PDF Merger &amp; Splitter
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
          Combine multiple PDF documents in custom order or extract specific page ranges locally without ever uploading your documents.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        {/* Tabs */}
        <div
          role="tablist"
          aria-label="PDF tool modes"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 mb-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'merge'}
            onClick={() => setActiveTab('merge')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'merge'
                ? 'bg-white text-[#2563EB] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileStack className="w-4 h-4" aria-hidden="true" />
            <span>Merge PDFs</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'split'}
            onClick={() => setActiveTab('split')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'split'
                ? 'bg-white text-[#2563EB] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Scissors className="w-4 h-4" aria-hidden="true" />
            <span>Split PDF</span>
          </button>
        </div>

        {/* MERGE TAB */}
        {activeTab === 'merge' && (
          <div className="space-y-5">
            <div className="border-2 border-dashed border-slate-300 bg-[#F8FAFC] rounded-xl p-6 text-center">
              <input
                ref={mergeInputRef}
                type="file"
                accept="application/pdf,.pdf"
                multiple
                className="hidden"
                onChange={(e) => {
                  handleAddMergeFiles(e.target.files);
                  e.target.value = '';
                }}
              />
              <div className="w-11 h-11 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto">
                <FilePlus2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm sm:text-base font-semibold text-slate-900">
                Add two or more PDF files to combine
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Files stay on your device · Reorder files freely before merging
              </p>
              <button
                type="button"
                onClick={() => mergeInputRef.current?.click()}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
              >
                <FilePlus2 className="w-4 h-4" aria-hidden="true" />
                <span>Select PDF Files</span>
              </button>
            </div>

            {mergeError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{mergeError}</span>
              </div>
            )}

            {mergeSuccess && (
              <div
                role="status"
                className="flex items-start gap-2.5 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800"
              >
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{mergeSuccess}</span>
              </div>
            )}

            {mergeFiles.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600">
                  <span className="font-semibold text-slate-800">
                    Merge Queue ({mergeFiles.length} {mergeFiles.length === 1 ? 'file' : 'files'})
                  </span>
                  <span className="font-mono-tabular">
                    {totalMergePages} total {totalMergePages === 1 ? 'page' : 'pages'}
                  </span>
                </div>

                <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {mergeFiles.map((item, idx) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-4 py-3 bg-white first:rounded-t-lg last:rounded-b-lg"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {idx + 1}. {item.name}
                        </div>
                        <div className="text-xs text-slate-500 font-mono-tabular mt-0.5">
                          {item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                          {formatBytes(item.size)}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveMergeFile(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Move ${item.name} up`}
                          className="p-2 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveMergeFile(idx, 1)}
                          disabled={idx === mergeFiles.length - 1}
                          aria-label={`Move ${item.name} down`}
                          className="p-2 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-35 disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeMergeFile(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="p-2 rounded-md border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50/40"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMergeFiles([]);
                      setMergeError(null);
                      setMergeSuccess(null);
                    }}
                    className="px-4 py-2 text-sm font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50"
                  >
                    Clear Queue
                  </button>

                  <button
                    type="button"
                    onClick={handleMergeAndDownload}
                    disabled={mergeFiles.length < 2 || isMerging}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{isMerging ? 'Merging...' : 'Merge & Download'}</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* SPLIT TAB */}
        {activeTab === 'split' && (
          <div className="space-y-5">
            <div className="border-2 border-dashed border-slate-300 bg-[#F8FAFC] rounded-xl p-6 text-center">
              <input
                ref={splitInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  handleSelectSplitFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <div className="w-11 h-11 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto">
                <Scissors className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm sm:text-base font-semibold text-slate-900">
                {splitFile ? `Loaded: ${splitFile.name}` : 'Upload one PDF to extract specific pages'}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-500 font-mono-tabular">
                {splitFile
                  ? `${splitFile.pageCount} ${splitFile.pageCount === 1 ? 'page' : 'pages'} · ${formatBytes(splitFile.size)}`
                  : 'Inspect total page count and extract ranges like 1-3, 5'}
              </p>
              <button
                type="button"
                onClick={() => splitInputRef.current?.click()}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
              >
                <FilePlus2 className="w-4 h-4" aria-hidden="true" />
                <span>{splitFile ? 'Choose Different PDF' : 'Select PDF File'}</span>
              </button>
            </div>

            {splitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{splitError}</span>
              </div>
            )}

            {splitSuccess && (
              <div
                role="status"
                className="flex items-start gap-2.5 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800"
              >
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{splitSuccess}</span>
              </div>
            )}

            {splitFile && (
              <div className="p-5 bg-[#F8FAFC] border border-slate-200 rounded-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{splitFile.name}</div>
                    <div className="text-xs text-slate-500 font-mono-tabular">
                      Total Pages: {splitFile.pageCount}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPageRangeInput('1')}
                      className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                    >
                      First Page
                    </button>
                    {splitFile.pageCount > 1 && (
                      <button
                        type="button"
                        onClick={() => setPageRangeInput(`1-${splitFile.pageCount}`)}
                        className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                      >
                        All Pages
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="page-range-input"
                    className="block text-sm font-semibold text-slate-800 mb-1.5"
                  >
                    Pages to Extract (e.g., 1-3, 5)
                  </label>
                  <input
                    id="page-range-input"
                    type="text"
                    value={pageRangeInput}
                    onChange={(e) => setPageRangeInput(e.target.value)}
                    placeholder={`e.g., 1-${Math.min(3, splitFile.pageCount)}${splitFile.pageCount >= 5 ? ', 5' : ''}`}
                    className="w-full h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-sm font-mono-tabular text-slate-900 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                  <p className="mt-1.5 text-xs text-slate-500">
                    Enter single numbers or hyphenated ranges separated by commas between 1 and {splitFile.pageCount}.
                  </p>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleExtractAndDownload}
                    disabled={isSplitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{isSplitting ? 'Extracting...' : 'Extract & Download'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* AdSense Space Below Tool */}
      <AdBanner className="mt-8" />

      {/* 400+ Word SEO Guide & FAQ */}
      <SeoSection
        title="How to Safely Merge and Split Sensitive PDFs Locally in Your Browser"
        subtitle="Protect contracts, financial statements, and personal records by eliminating third-party file uploads."
        faqs={FAQS}
      >
        <p>
          PDFs frequently contain the most sensitive information you handle—signed legal agreements, tax returns, bank statements, medical invoices, and identity verification scans. Yet traditional online PDF utilities require you to upload those files to a remote server before they combine or extract a single page. Even when providers promise automatic deletion after an hour, transmitting confidential documents across external infrastructure introduces unnecessary privacy and compliance exposure.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          Why Client-Side PDF Processing Matters
        </h3>
        <p>
          SwiftTools runs entirely on your local device using modern JavaScript Web APIs and the open-source <strong>pdf-lib</strong> engine. When you drop a PDF into our Merger or Splitter, your browser reads the file bytes directly from local storage into tab memory, restructures the PDF page tree right inside your CPU, and triggers an immediate local download. Zero bytes are uploaded to any server, zero temporary copies are logged on remote disks, and the tool works seamlessly even on large multi-document packets.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          Best Practices for Merging Multi-Document Packets
        </h3>
        <p>
          Before combining invoices, onboarding packets, or project proposals, use the queue reorder controls to place cover sheets and executive summaries first. Verify the page count displayed beside each uploaded file so you do not accidentally include blank trailing pages. Because <strong>pdf-lib</strong> copies original vector fonts, clickable links, and embedded graphics directly without rasterizing pages into blurry images, your merged PDF preserves crisp print quality and searchable text.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          Extracting Only What You Need with Page Ranges
        </h3>
        <p>
          Sharing a 40-page financial report when a colleague only needs the two-page summary wastes time and risks over-sharing private appendices. With our Split PDF tab, inspect the exact page count first, enter targeted ranges such as <code>1-2, 7</code>, and generate a clean standalone PDF containing solely the authorized pages.
        </p>
      </SeoSection>
    </div>
  );
};
