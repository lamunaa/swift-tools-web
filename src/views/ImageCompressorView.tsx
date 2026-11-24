import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Download,
  Image as ImageIcon,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { FaqItem, SeoSection } from '../components/SeoSection';

interface ImageCompressorViewProps {
  onBackHome: () => void;
}

type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp';

interface OriginalImageState {
  file: File;
  name: string;
  size: number;
  width: number;
  height: number;
  previewUrl: string;
}

interface CompressedImageState {
  blob: Blob;
  size: number;
  previewUrl: string;
  format: OutputFormat;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

const FORMAT_META: Record<OutputFormat, { label: string; ext: string }> = {
  'image/jpeg': { label: 'JPEG', ext: 'jpg' },
  'image/png': { label: 'PNG', ext: 'png' },
  'image/webp': { label: 'WebP', ext: 'webp' },
};

const FAQS: FaqItem[] = [
  {
    question: 'Why does the quality slider show bigger savings for JPEG and WebP than PNG?',
    answer:
      'JPEG and WebP support lossy compression via the HTML5 Canvas API, allowing you to reduce quality between 10% and 100% for dramatic file size drops. PNG is a lossless format in browser Canvas exports, meaning it preserves every pixel without discarding color data—useful when converting a WebP or JPG into a lossless PNG, though file size may increase.',
  },
  {
    question: 'What happens to transparent backgrounds when converting PNG or WebP to JPEG?',
    answer:
      'JPEG does not support alpha transparency. When converting a transparent PNG or WebP to JPEG, SwiftTools automatically fills transparent regions with a clean white background so your graphics do not turn black.',
  },
  {
    question: 'Are my photos uploaded to a cloud server for compression?',
    answer:
      'Never. Your image is decoded locally and redrawn onto an in-memory HTML5 <canvas> element inside your browser tab. Nothing is transmitted over the network.',
  },
];

export const ImageCompressorView: React.FC<ImageCompressorViewProps> = ({
  onBackHome,
}) => {
  const [original, setOriginal] = useState<OriginalImageState | null>(null);
  const [compressed, setCompressed] = useState<CompressedImageState | null>(null);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('image/webp');
  const [quality, setQuality] = useState<number>(80);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);

  // Clean up object URLs on unmount or replacement
  useEffect(() => {
    return () => {
      if (original?.previewUrl) URL.revokeObjectURL(original.previewUrl);
    };
  }, [original]);

  useEffect(() => {
    return () => {
      if (compressed?.previewUrl) URL.revokeObjectURL(compressed.previewUrl);
    };
  }, [compressed]);

  const processImage = (
    img: HTMLImageElement,
    format: OutputFormat,
    qualityPct: number
  ) => {
    setIsProcessing(true);
    setErrorMsg(null);

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      setErrorMsg('Browser canvas context is unavailable.');
      setIsProcessing(false);
      return;
    }

    if (format === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setErrorMsg(
            `Your browser could not encode ${FORMAT_META[format].label}. Try JPEG or PNG instead.`
          );
          setIsProcessing(false);
          return;
        }
        const previewUrl = URL.createObjectURL(blob);
        setCompressed({
          blob,
          size: blob.size,
          previewUrl,
          format,
        });
        setIsProcessing(false);
      },
      format,
      format === 'image/png' ? undefined : qualityPct / 100
    );
  };

  // Re-run compression when format or quality changes
  useEffect(() => {
    if (loadedImageRef.current && original) {
      processImage(loadedImageRef.current, outputFormat, quality);
    }
  }, [outputFormat, quality, original]);

  const handleFile = (file: File) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setErrorMsg('Please select a valid JPG, PNG, or WebP image file.');
      return;
    }

    setErrorMsg(null);
    const previewUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      loadedImageRef.current = img;
      setOriginal({
        file,
        name: file.name,
        size: file.size,
        width: img.naturalWidth,
        height: img.naturalHeight,
        previewUrl,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(previewUrl);
      setErrorMsg('Could not decode that image. Please try another file.');
    };

    img.src = previewUrl;
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) handleFile(droppedFile);
  };

  const handleDownload = () => {
    if (!compressed || !original) return;
    const baseName = original.name.replace(/\.[^.]+$/, '') || 'image';
    const ext = FORMAT_META[compressed.format].ext;
    const link = document.createElement('a');
    link.href = compressed.previewUrl;
    link.download = `${baseName}-swifttools.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const savingsPct =
    original && compressed
      ? (((original.size - compressed.size) / original.size) * 100).toFixed(1)
      : '0.0';
  const isLarger = original && compressed ? compressed.size > original.size : false;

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
          Image &amp; PDF Tools · HTML5 Canvas Optimization
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Image Compressor &amp; Format Converter
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
          Shrink image file sizes or convert between JPG, PNG, and WebP locally in your browser with instant visual comparison.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
        {/* Upload Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-6 sm:p-8 text-center transition-colors ${
            isDragging
              ? 'border-[#2563EB] bg-blue-50/50'
              : 'border-slate-300 bg-[#F8FAFC] hover:border-slate-400'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = '';
            }}
          />
          <div className="w-11 h-11 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto">
            <Upload className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm sm:text-base font-semibold text-slate-900">
            {original ? `Loaded: ${original.name}` : 'Drag & drop a JPG, PNG, or WebP image'}
          </p>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Processed 100% in your browser · No file size limit
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
          >
            <ImageIcon className="w-4 h-4" aria-hidden="true" />
            <span>{original ? 'Choose Another Image' : 'Select Image File'}</span>
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-200">
          <div>
            <div className="text-sm font-semibold text-slate-800 mb-2">
              Output Format
            </div>
            <div
              role="radiogroup"
              aria-label="Output format"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
            >
              {(['image/jpeg', 'image/png', 'image/webp'] as OutputFormat[]).map((fmt) => {
                const active = outputFormat === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setOutputFormat(fmt)}
                    className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors ${
                      active
                        ? 'bg-white text-[#2563EB] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {FORMAT_META[fmt].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="quality-slider" className="text-sm font-semibold text-slate-800">
                Compression Quality
              </label>
              <span className="font-mono-tabular text-sm font-bold text-[#2563EB]">
                {outputFormat === 'image/png' ? 'Lossless (PNG)' : `${quality}%`}
              </span>
            </div>
            <input
              id="quality-slider"
              type="range"
              min={10}
              max={100}
              step={5}
              value={quality}
              disabled={outputFormat === 'image/png'}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-[#2563EB] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            />
            <div className="flex justify-between text-[11px] text-slate-500 mt-1 font-mono-tabular">
              <span>10% (Smallest)</span>
              <span>50%</span>
              <span>100% (Best)</span>
            </div>
          </div>
        </div>

        {/* Side-by-Side Comparison Results */}
        {original && (
          <div className="pt-5 border-t border-slate-200 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg">
                <div className="text-xs font-medium text-slate-500">Original Size</div>
                <div className="mt-1 text-xl font-bold text-slate-900 font-mono-tabular">
                  {formatBytes(original.size)}
                </div>
                <div className="mt-1 text-xs text-slate-500 font-mono-tabular">
                  {original.width} × {original.height} px
                </div>
              </div>

              <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg">
                <div className="text-xs font-medium text-slate-500">
                  Compressed Size ({FORMAT_META[outputFormat].label})
                </div>
                <div className="mt-1 text-xl font-bold text-slate-900 font-mono-tabular">
                  {isProcessing
                    ? 'Processing...'
                    : compressed
                    ? formatBytes(compressed.size)
                    : '—'}
                </div>
                <div className="mt-1 text-xs text-slate-500 font-mono-tabular">
                  {original.width} × {original.height} px
                </div>
              </div>

              <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg">
                <div className="text-xs font-medium text-slate-500">
                  {isLarger ? 'Size Difference' : 'Space Saved'}
                </div>
                <div
                  className={`mt-1 text-xl font-bold font-mono-tabular ${
                    isLarger ? 'text-amber-600' : 'text-emerald-600'
                  }`}
                >
                  {isProcessing
                    ? '...'
                    : isLarger
                    ? `+${Math.abs(Number(savingsPct)).toFixed(1)}%`
                    : `${savingsPct}% saved`}
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {isLarger
                    ? 'Try WebP or lower quality'
                    : 'Ready to download'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="border border-slate-200 rounded-lg p-3 bg-[#F8FAFC]">
                <div className="text-xs font-semibold text-slate-600 mb-2">
                  Original Preview
                </div>
                <div className="aspect-video bg-white border border-slate-200 rounded-md overflow-hidden flex items-center justify-center">
                  <img
                    src={original.previewUrl}
                    alt={`Original preview of ${original.name}`}
                    className="max-h-64 w-auto object-contain"
                  />
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 bg-[#F8FAFC]">
                <div className="text-xs font-semibold text-slate-600 mb-2">
                  Compressed Output ({FORMAT_META[outputFormat].label})
                </div>
                <div className="aspect-video bg-white border border-slate-200 rounded-md overflow-hidden flex items-center justify-center">
                  {isProcessing ? (
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Rendering...</span>
                    </div>
                  ) : compressed ? (
                    <img
                      src={compressed.previewUrl}
                      alt={`Compressed preview in ${FORMAT_META[compressed.format].label}`}
                      className="max-h-64 w-auto object-contain"
                    />
                  ) : null}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleDownload}
                disabled={!compressed || isProcessing}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download {FORMAT_META[outputFormat].label} Image</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* AdSense Space Below Tool */}
      <AdBanner className="mt-8" />

      {/* 400+ Word SEO Guide & FAQ */}
      <SeoSection
        title="WebP vs. JPG vs. PNG: How Image Formats Affect Website Speed"
        subtitle="Choosing the right file format and compression level shrinks page payloads, improves Core Web Vitals, and saves mobile bandwidth."
        faqs={FAQS}
      >
        <p>
          Unoptimized images are the single most common cause of slow-loading web pages. On content-heavy blogs and e-commerce stores, oversized photos can delay Largest Contentful Paint (LCP), frustrate mobile visitors on cellular connections, and hurt search engine rankings. Understanding the technical trade-offs between <strong>WebP</strong>, <strong>JPEG (JPG)</strong>, and <strong>PNG</strong> allows you to ship sharp visuals at a fraction of the byte cost.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          WebP: The Modern Default for Web Performance
        </h3>
        <p>
          Developed by Google and now supported across every major desktop and mobile browser, <strong>WebP</strong> delivers superior compression compared to legacy formats. A WebP photo at 80% quality typically weighs <strong>25% to 35% less</strong> than an equivalent JPEG with identical perceptual detail. Better yet, WebP also supports alpha transparency—meaning it can replace massive transparent PNG banners with files that are often 60% to 75% smaller.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          JPEG (JPG): Universal Compatibility for Photographs
        </h3>
        <p>
          JPEG uses lossy compression tuned specifically for continuous-tone photography, gradients, and natural lighting. Because it discards subtle color variations the human eye rarely notices, dialing quality down to <strong>75%–85%</strong> cuts file sizes dramatically without visible blockiness. Choose JPEG when sending photos to older email clients, legacy CMS tools, or print vendors that do not yet accept WebP. Remember that JPEG does not support transparent backgrounds.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          PNG: Lossless Precision for Graphics &amp; Screenshots
        </h3>
        <p>
          PNG (Portable Network Graphics) uses lossless compression. Every sharp edge, thin UI border, and crisp line of text in a software screenshot or logo stays razor-sharp with zero compression artifacts. However, because PNG preserves every pixel faithfully, photographic PNGs become very large. Reserve PNG for crisp logos, diagrams, or assets requiring pixel-exact alpha transparency when WebP is not an option.
        </p>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left border-collapse border border-slate-200 text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-2.5 px-3 font-semibold text-slate-900">Format</th>
                <th className="py-2.5 px-3 font-semibold text-slate-900">Compression</th>
                <th className="py-2.5 px-3 font-semibold text-slate-900">Transparency</th>
                <th className="py-2.5 px-3 font-semibold text-slate-900">Best Use Case</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
              <tr>
                <td className="py-2.5 px-3 font-semibold text-slate-800">WebP</td>
                <td className="py-2.5 px-3 text-slate-600">Lossy &amp; Lossless</td>
                <td className="py-2.5 px-3 text-slate-600">Yes</td>
                <td className="py-2.5 px-3 text-slate-700">All modern web images &amp; hero banners</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-slate-800">JPEG</td>
                <td className="py-2.5 px-3 text-slate-600">Lossy</td>
                <td className="py-2.5 px-3 text-slate-600">No</td>
                <td className="py-2.5 px-3 text-slate-700">Photos, email attachments, legacy support</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-slate-800">PNG</td>
                <td className="py-2.5 px-3 text-slate-600">Lossless</td>
                <td className="py-2.5 px-3 text-slate-600">Yes</td>
                <td className="py-2.5 px-3 text-slate-700">UI screenshots, logos, sharp line art</td>
              </tr>
            </tbody>
          </table>
        </div>
      </SeoSection>
    </div>
  );
};
