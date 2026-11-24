import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { AlertTriangle, ArrowLeft, Download, QrCode } from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { FaqItem, SeoSection } from '../components/SeoSection';

interface QrGeneratorViewProps {
  onBackHome: () => void;
}

type QrResolution = 256 | 512 | 1024;

function hexToLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return 0;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = hexToLuminance(hex1);
  const l2 = hexToLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const FAQS: FaqItem[] = [
  {
    question: 'Do static QR codes created with SwiftTools ever expire?',
    answer:
      'No. Static QR codes encode your exact URL or text directly inside the black-and-white pattern itself without any tracking redirect server in between. As long as your destination webpage remains online, the QR code works permanently.',
  },
  {
    question: 'Which resolution size should I pick for print vs. digital use?',
    answer:
      'Choose 256px for compact website embeds or digital badges, 512px for presentations and standard business cards, and 1024px for printed flyers, posters, packaging, and signage where razor-sharp edges are essential.',
  },
  {
    question: 'Why do light foreground colors sometimes fail to scan?',
    answer:
      'QR scanners rely on strong luminance contrast between the dark modules and the light background quiet zone. Always keep your foreground substantially darker than your background—ideally a contrast ratio of at least 4.5:1—and avoid inverted light-on-dark QR codes unless tested across multiple phone cameras.',
  },
];

export const QrGeneratorView: React.FC<QrGeneratorViewProps> = ({ onBackHome }) => {
  const [content, setContent] = useState('https://swifttools.com');
  const [fgColor, setFgColor] = useState('#0F172A');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [size, setSize] = useState<QrResolution>(512);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const trimmed = content.trim();
    if (!trimmed) {
      setQrDataUrl('');
      setErrorMsg(null);
      return;
    }

    QRCode.toDataURL(trimmed, {
      width: size,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: fgColor,
        light: bgColor,
      },
    })
      .then((url) => {
        if (active) {
          setQrDataUrl(url);
          setErrorMsg(null);
        }
      })
      .catch(() => {
        if (active) {
          setErrorMsg('Text is too long for a QR code. Try shortening the URL or message.');
          setQrDataUrl('');
        }
      });

    return () => {
      active = false;
    };
  }, [content, fgColor, bgColor, size]);

  const contrastRatio = getContrastRatio(fgColor, bgColor);
  const lowContrast = contrastRatio < 3.5;

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `swifttools-qr-${size}px.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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

      <div className="mb-6">
        <p className="text-xs font-medium text-slate-500">
          QR &amp; Utilities · Static High-Resolution PNG Export
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Custom QR Code Generator
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
          Generate crisp, permanent static QR codes for links, Wi-Fi notes, or plain text with custom colors and instant PNG export up to 1024px.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Configuration Panel */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
          <div>
            <label htmlFor="qr-text-input" className="block text-sm font-semibold text-slate-800 mb-2">
              URL or Text Content
            </label>
            <textarea
              id="qr-text-input"
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="https://example.com or any plain text..."
              className="w-full p-3.5 bg-[#F8FAFC] border border-slate-300 rounded-lg text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
            />
            <div className="mt-1.5 flex justify-between text-xs text-slate-500 font-mono-tabular">
              <span>Encodes directly in QR pattern (no redirect)</span>
              <span>{content.length} chars</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-slate-200">
            <div>
              <label htmlFor="qr-fg-color" className="block text-sm font-semibold text-slate-800 mb-2">
                Foreground Color
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  id="qr-fg-color"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value.toUpperCase())}
                  className="w-11 h-10 p-1 bg-white border border-slate-300 rounded-lg cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  aria-label="Foreground hex color"
                  value={fgColor}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) setFgColor(val.toUpperCase());
                  }}
                  className="w-full h-10 px-3 bg-[#F8FAFC] border border-slate-300 rounded-lg text-sm font-mono-tabular text-slate-900 focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="qr-bg-color" className="block text-sm font-semibold text-slate-800 mb-2">
                Background Color
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  id="qr-bg-color"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value.toUpperCase())}
                  className="w-11 h-10 p-1 bg-white border border-slate-300 rounded-lg cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  aria-label="Background hex color"
                  value={bgColor}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) setBgColor(val.toUpperCase());
                  }}
                  className="w-full h-10 px-3 bg-[#F8FAFC] border border-slate-300 rounded-lg text-sm font-mono-tabular text-slate-900 focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>
          </div>

          {lowContrast && (
            <div
              role="status"
              className="flex items-start gap-2.5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-800"
            >
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                Low color contrast ({contrastRatio.toFixed(1)}:1). Choose a darker foreground and lighter background so phone cameras scan reliably.
              </span>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200">
            <div className="text-sm font-semibold text-slate-800 mb-2">
              Export Resolution Size
            </div>
            <div
              role="radiogroup"
              aria-label="QR code resolution size"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
            >
              {([256, 512, 1024] as QrResolution[]).map((res) => {
                const active = size === res;
                return (
                  <button
                    key={res}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSize(res)}
                    className={`px-4 py-1.5 text-sm font-semibold font-mono-tabular rounded-md transition-colors ${
                      active
                        ? 'bg-white text-[#2563EB] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {res}px
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live QR Preview Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col items-center text-center">
          <div className="w-full flex items-center justify-between pb-4 border-b border-slate-200">
            <span className="text-sm font-bold text-slate-900">Live Preview</span>
            <span className="text-xs font-mono-tabular text-slate-500">
              {size} × {size} PNG
            </span>
          </div>

          <div className="my-6 w-64 h-64 bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 flex items-center justify-center">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Generated QR Code preview"
                className="w-full h-full object-contain rounded-md"
              />
            ) : (
              <div className="text-center px-4">
                <QrCode className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
                <p className="mt-2 text-xs text-slate-500">
                  {errorMsg || 'Enter a URL or text on the left to generate your QR code.'}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!qrDataUrl}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download PNG ({size}px)</span>
          </button>
        </div>
      </div>

      {/* AdSense Space Below Tool */}
      <AdBanner className="mt-8" />

      {/* 350+ Word SEO Guide & FAQ */}
      <SeoSection
        title="Static QR Codes and Printing Best Practices"
        subtitle="Ensure reliable, instant smartphone scans across menus, product packaging, event badges, and business cards."
        faqs={FAQS}
      >
        <p>
          QR codes bridge physical materials and digital destinations in a single camera tap. Before exporting artwork for flyers, packaging, or storefront signage, understanding the difference between <strong>static QR codes</strong> and dynamic redirect links—along with physical printing rules—prevents costly reprints and failed scans.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          Static QR Codes Never Expire or Lock Behind Subscriptions
        </h3>
        <p>
          Every QR code created in SwiftTools is a <strong>static QR code</strong>. Rather than pointing through a third-party shortlink server that can expire or demand monthly renewal fees, your exact URL or text string is baked directly into the geometric matrix. That gives your printed materials total independence: zero intermediary redirects, faster scan resolution, and zero subscription lock-in.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          Color Contrast and the Essential Quiet Zone
        </h3>
        <p>
          Smartphone camera software locates QR codes by detecting the three corner finder squares surrounded by an empty border called the <strong>quiet zone</strong>. Never crop away the white margin around your QR code or place busy photography behind it. Similarly, always maintain high contrast between foreground modules and background fill—classic dark navy or black on crisp white remains the most dependable combination under dim restaurant or event lighting.
        </p>

        <h3 className="text-base font-bold text-slate-900 pt-2">
          Minimum Physical Print Size and Resolution
        </h3>
        <p>
          For close-range scanning such as business cards or table tents, avoid printing QR codes smaller than <strong>2 cm × 2 cm (0.8 inches)</strong>. For posters viewed from several feet away, follow a simple 10:1 distance-to-width guideline—a sign scanned from 1 meter away should display a QR code at least 10 cm wide. Exporting at <strong>1024px</strong> ensures sharp pixel edges on high-DPI commercial printers.
        </p>
      </SeoSection>
    </div>
  );
};
