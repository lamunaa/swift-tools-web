import React, { useEffect, useRef, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { downloadBlob, downloadDataUrl, formatBytes, safeBaseName } from '../utils/format';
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

interface LoadedImage {
  file: File;
  url: string;
  width: number;
  height: number;
}

const MAX_IMAGE_BYTES = 50 * 1024 * 1024;

async function loadImageFile(file: File): Promise<LoadedImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, WebP, or SVG).');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`This image is ${formatBytes(file.size)}. Please choose a file smaller than 50 MB to keep your browser responsive.`);
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return { file, url, width: img.naturalWidth || 1, height: img.naturalHeight || 1 };
  } catch {
    URL.revokeObjectURL(url);
    throw new Error('This image could not be decoded by your browser.');
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Failed to encode image output.'))),
      mime,
      quality
    );
  });
}

function hexToRgbValues(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim().replace(/^#/, '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHexValue(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break;
      case gn: h = (bn - rn) / d + 2; break;
      case bn: h = (rn - gn) / d + 4; break;
    }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex(h: number, s: number, l: number): string {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s)) / 100;
  const ll = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = ll - c / 2;
  let r = 0, g = 0, b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHexValue((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function contrastRatio(rgb1: { r: number; g: number; b: number }, rgb2: { r: number; g: number; b: number }): number {
  const lum = ({ r, g, b }: { r: number; g: number; b: number }) => {
    const a = [r, g, b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  };
  const l1 = lum(rgb1), l2 = lum(rgb2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// Compact JPEG EXIF APP1 parser (Orientation, Make, Model, Software, DateTime, GPS flag)
function parseJpegExif(buf: ArrayBuffer): { label: string; value: string }[] {
  const view = new DataView(buf);
  if (view.byteLength < 4 || view.getUint16(0, false) !== 0xffd8) return [];
  let offset = 2;
  while (offset + 4 < view.byteLength) {
    const marker = view.getUint16(offset, false);
    if (marker === 0xffda || marker === 0xffd9) break;
    const length = view.getUint16(offset + 2, false);
    if (marker === 0xffe1 && offset + 10 < view.byteLength) {
      const header = String.fromCharCode(
        view.getUint8(offset + 4),
        view.getUint8(offset + 5),
        view.getUint8(offset + 6),
        view.getUint8(offset + 7)
      );
      if (header === 'Exif') {
        const tiffStart = offset + 10;
        const endian = view.getUint16(tiffStart, false) === 0x4949;
        const ifdOffset = view.getUint32(tiffStart + 4, endian);
        const dirStart = tiffStart + ifdOffset;
        if (dirStart + 2 > view.byteLength) return [];
        const entries = view.getUint16(dirStart, endian);
        const tagNames: Record<number, string> = {
          0x010f: 'Camera Make',
          0x0110: 'Camera Model',
          0x0112: 'Orientation',
          0x0131: 'Software',
          0x0132: 'Date / Time',
          0x013b: 'Artist',
          0x8825: 'GPS Data Tag',
        };
        const results: { label: string; value: string }[] = [];
        for (let i = 0; i < Math.min(entries, 40); i++) {
          const e = dirStart + 2 + i * 12;
          if (e + 12 > view.byteLength) break;
          const tag = view.getUint16(e, endian);
          const type = view.getUint16(e + 2, endian);
          const count = view.getUint32(e + 4, endian);
          if (!tagNames[tag]) continue;
          if (tag === 0x8825) {
            results.push({ label: 'GPS Metadata', value: 'Present (remove metadata before sharing publicly)' });
          } else if (type === 2) {
            const strOffset = count > 4 ? tiffStart + view.getUint32(e + 8, endian) : e + 8;
            let text = '';
            for (let k = 0; k < Math.min(count, 80) && strOffset + k < view.byteLength; k++) {
              const ch = view.getUint8(strOffset + k);
              if (ch === 0) break;
              text += String.fromCharCode(ch);
            }
            if (text.trim()) results.push({ label: tagNames[tag], value: text.trim() });
          } else if (type === 3) {
            results.push({ label: tagNames[tag], value: String(view.getUint16(e + 8, endian)) });
          }
        }
        return results;
      }
    }
    offset += 2 + length;
  }
  return [];
}

/* ---------------- 1. IMAGE COMPRESSOR ---------------- */
const ImageCompressorTool: React.FC = () => {
  const [img, setImg] = useState<LoadedImage | null>(null);
  const [quality, setQuality] = useState(80);
  const [format, setFormat] = useState<'image/jpeg' | 'image/webp' | 'image/png'>('image/webp');
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => { if (img) URL.revokeObjectURL(img.url); }, [img]);
  useEffect(() => () => { if (outUrl) URL.revokeObjectURL(outUrl); }, [outUrl]);

  useEffect(() => {
    if (!img) return;
    let active = true;
    const run = async () => {
      const el = new Image();
      el.src = img.url;
      await el.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(el, 0, 0);
      const blob = await canvasToBlob(canvas, format, quality / 100);
      if (!active) return;
      const url = URL.createObjectURL(blob);
      setOutBlob(blob);
      setOutUrl(url);
    };
    run().catch((e) => setError(e instanceof Error ? e.message : 'Compression failed'));
    return () => { active = false; };
  }, [img, quality, format]);

  const handleFiles = async (list: FileList) => {
    setError(null);
    try { setImg(await loadImageFile(list[0])); } catch (e) { setError(e instanceof Error ? e.message : 'Invalid file'); }
  };

  const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
  const savedPct = img && outBlob ? Math.round(((img.file.size - outBlob.size) / img.file.size) * 100) : 0;

  return (
    <SectionCard className="space-y-5">
      <FileDropzone accept="image/*" title="Drop an image to compress locally" subtitle="Supports JPG, PNG, and WebP. Adjust quality and compare output side by side." buttonLabel="Choose Image" onFiles={handleFiles} />
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300">{error}</div>}
      {img && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ic-fmt" className={LABEL_CLS}>Output Format</label>
              <select id="ic-fmt" value={format} onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/webp' | 'image/png')} className={INPUT_CLS}>
                <option value="image/webp">WebP (Smallest modern web size)</option>
                <option value="image/jpeg">JPG (Universal photos)</option>
                <option value="image/png">PNG (Lossless transparency)</option>
              </select>
            </div>
            <div>
              <label htmlFor="ic-q" className={LABEL_CLS}>Quality: {quality}% {format === 'image/png' ? '(PNG is lossless)' : ''}</label>
              <input id="ic-q" type="range" min={10} max={100} value={quality} disabled={format === 'image/png'} onChange={(e) => setQuality(Number(e.target.value))} className="w-full mt-2" />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatTile label="Original Size" value={formatBytes(img.file.size)} />
            <StatTile label="Compressed Size" value={outBlob ? formatBytes(outBlob.size) : '—'} highlight />
            <StatTile label="Savings" value={outBlob ? (savedPct > 0 ? `${savedPct}% smaller` : `${Math.abs(savedPct)}% larger`) : '—'} />
            <StatTile label="Dimensions" value={`${img.width}×${img.height}`} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-[#F8FAFC] dark:bg-slate-800/50">
              <div className="text-xs font-semibold text-slate-500 mb-1.5 px-1">Original</div>
              <img src={img.url} alt="Original" className="w-full max-h-72 object-contain rounded" />
            </div>
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-[#F8FAFC] dark:bg-slate-800/50">
              <div className="text-xs font-semibold text-slate-500 mb-1.5 px-1">Compressed Preview</div>
              {outUrl && <img src={outUrl} alt="Compressed" className="w-full max-h-72 object-contain rounded" />}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!outBlob} onClick={() => outBlob && downloadBlob(outBlob, `${safeBaseName(img.file.name)}-compressed.${ext}`)} className={BTN_PRIMARY}>
              <Download className="w-4 h-4" /><span>Download {ext.toUpperCase()}</span>
            </button>
            <ClearButton onClick={() => { setImg(null); setOutBlob(null); setOutUrl(null); }} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 2. IMAGE RESIZER ---------------- */
const ImageResizerTool: React.FC = () => {
  const [img, setImg] = useState<LoadedImage | null>(null);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [lockRatio, setLockRatio] = useState(true);
  const [percent, setPercent] = useState(100);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => { if (img) URL.revokeObjectURL(img.url); }, [img]);

  const handleFiles = async (list: FileList) => {
    setError(null);
    try {
      const loaded = await loadImageFile(list[0]);
      setImg(loaded);
      setWidth(loaded.width);
      setHeight(loaded.height);
      setPercent(100);
    } catch (e) { setError(e instanceof Error ? e.message : 'Invalid file'); }
  };

  const updateW = (w: number) => {
    const val = Math.max(1, w);
    setWidth(val);
    if (lockRatio && img) setHeight(Math.max(1, Math.round((val * img.height) / img.width)));
  };

  const updateH = (h: number) => {
    const val = Math.max(1, h);
    setHeight(val);
    if (lockRatio && img) setWidth(Math.max(1, Math.round((val * img.width) / img.height)));
  };

  const applyPercent = (pct: number) => {
    setPercent(pct);
    if (!img) return;
    setWidth(Math.max(1, Math.round((img.width * pct) / 100)));
    setHeight(Math.max(1, Math.round((img.height * pct) / 100)));
  };

  const download = async () => {
    if (!img) return;
    setError(null);
    try {
      const el = new Image();
      el.src = img.url;
      await el.decode();
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingQuality = 'high';
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(el, 0, 0, width, height);
      const blob = await canvasToBlob(canvas, format, 0.92);
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      downloadBlob(blob, `${safeBaseName(img.file.name)}-${width}x${height}.${ext}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to export resized image.');
    }
  };

  return (
    <SectionCard className="space-y-5">
      <FileDropzone accept="image/*" title="Drop an image to resize dimensions" subtitle="Resize by exact pixels or percentage with aspect-ratio lock." buttonLabel="Choose Image" onFiles={handleFiles} />
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 text-sm text-red-700">{error}</div>}
      {img && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div><label htmlFor="rz-w" className={LABEL_CLS}>Width (px)</label><input id="rz-w" type="number" min={1} max={10000} value={width} onChange={(e) => updateW(Number(e.target.value))} className={INPUT_CLS} /></div>
            <div><label htmlFor="rz-h" className={LABEL_CLS}>Height (px)</label><input id="rz-h" type="number" min={1} max={10000} value={height} onChange={(e) => updateH(Number(e.target.value))} className={INPUT_CLS} /></div>
            <div><label htmlFor="rz-pct" className={LABEL_CLS}>Scale ({percent}%)</label><input id="rz-pct" type="range" min={10} max={200} value={percent} onChange={(e) => applyPercent(Number(e.target.value))} className="w-full mt-2.5" /></div>
            <div><label htmlFor="rz-fmt" className={LABEL_CLS}>Format</label><select id="rz-fmt" value={format} onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')} className={INPUT_CLS}><option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={lockRatio} onChange={(e) => setLockRatio(e.target.checked)} />
            <span>Lock aspect ratio (Original: {img.width} × {img.height} px)</span>
          </label>
          <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 bg-[#F8FAFC] dark:bg-slate-800/50 text-center">
            <img src={img.url} alt="Preview" className="max-h-72 mx-auto rounded object-contain" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={download} className={BTN_PRIMARY}><Download className="w-4 h-4" /><span>Download Resized Image</span></button>
            <ClearButton onClick={() => setImg(null)} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 3. IMAGE CROPPER ---------------- */
const ImageCropperTool: React.FC = () => {
  const [img, setImg] = useState<LoadedImage | null>(null);
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [w, setW] = useState(100);
  const [h, setH] = useState(100);
  const [aspect, setAspect] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const previewRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => () => { if (img) URL.revokeObjectURL(img.url); }, [img]);

  const handleFiles = async (list: FileList) => {
    setError(null);
    try {
      const loaded = await loadImageFile(list[0]);
      setImg(loaded);
      setX(0); setY(0); setW(loaded.width); setH(loaded.height); setAspect(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid image file.');
    }
  };

  const applyAspect = (ratio: number | null) => {
    setAspect(ratio);
    if (!img || !ratio) return;
    let nw = img.width;
    let nh = Math.round(nw / ratio);
    if (nh > img.height) { nh = img.height; nw = Math.round(nh * ratio); }
    setX(Math.round((img.width - nw) / 2));
    setY(Math.round((img.height - nh) / 2));
    setW(nw); setH(nh);
  };

  useEffect(() => {
    if (!img || !previewRef.current) return;
    const canvas = previewRef.current;
    const el = new Image();
    el.onload = () => {
      canvas.width = Math.max(1, w);
      canvas.height = Math.max(1, h);
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(el, x, y, w, h, 0, 0, w, h);
    };
    el.src = img.url;
  }, [img, x, y, w, h]);

  const download = () => {
    if (!img || !previewRef.current) return;
    previewRef.current.toBlob((b) => {
      if (b) downloadBlob(b, `${safeBaseName(img.file.name)}-cropped.png`);
    }, 'image/png');
  };

  return (
    <SectionCard className="space-y-5">
      <FileDropzone accept="image/*" title="Drop an image to crop" subtitle="Pick an aspect ratio preset or adjust exact X, Y, Width, and Height." buttonLabel="Choose Image" onFiles={handleFiles} />
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300">{error}</div>}
      {img && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Free', r: null },
              { label: '1:1', r: 1 },
              { label: '4:3', r: 4 / 3 },
              { label: '16:9', r: 16 / 9 },
              { label: '4:5', r: 4 / 5 },
              { label: '9:16', r: 9 / 16 },
            ].map((p) => (
              <button key={p.label} type="button" onClick={() => applyAspect(p.r)} className={aspect === p.r ? BTN_PRIMARY : BTN_SECONDARY}>
                {p.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div><label htmlFor="cr-x" className={LABEL_CLS}>X: {x}px</label><input id="cr-x" type="range" min={0} max={Math.max(0, img.width - w)} value={x} onChange={(e) => setX(Number(e.target.value))} className="w-full" /></div>
            <div><label htmlFor="cr-y" className={LABEL_CLS}>Y: {y}px</label><input id="cr-y" type="range" min={0} max={Math.max(0, img.height - h)} value={y} onChange={(e) => setY(Number(e.target.value))} className="w-full" /></div>
            <div><label htmlFor="cr-w" className={LABEL_CLS}>Width: {w}px</label><input id="cr-w" type="range" min={10} max={img.width} value={w} onChange={(e) => { const nw = Number(e.target.value); setW(nw); if (x + nw > img.width) setX(img.width - nw); if (aspect) setH(Math.min(img.height - y, Math.max(10, Math.round(nw / aspect)))); }} className="w-full" /></div>
            <div><label htmlFor="cr-h" className={LABEL_CLS}>Height: {h}px</label><input id="cr-h" type="range" min={10} max={img.height} value={h} onChange={(e) => { const nh = Number(e.target.value); setH(nh); if (y + nh > img.height) setY(img.height - nh); if (aspect) setW(Math.min(img.width - x, Math.max(10, Math.round(nh * aspect)))); }} className="w-full" /></div>
          </div>
          <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 bg-[#F8FAFC] dark:bg-slate-800/50 text-center">
            <canvas ref={previewRef} className="max-h-72 max-w-full mx-auto rounded border border-slate-200" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={download} className={BTN_PRIMARY}><Download className="w-4 h-4" /><span>Download Cropped PNG</span></button>
            <ClearButton onClick={() => setImg(null)} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 4. IMAGE FORMAT CONVERTER ---------------- */
const ImageFormatConverterTool: React.FC = () => {
  const [img, setImg] = useState<LoadedImage | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [bg, setBg] = useState('#FFFFFF');
  const [quality, setQuality] = useState(90);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => { if (img) URL.revokeObjectURL(img.url); }, [img]);

  const handleFiles = async (list: FileList) => {
    setError(null);
    try {
      setImg(await loadImageFile(list[0]));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid image file.');
    }
  };

  const convert = async () => {
    if (!img) return;
    setError(null);
    try {
      const el = new Image();
      el.src = img.url;
      await el.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (format === 'image/jpeg') {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(el, 0, 0);
      const blob = await canvasToBlob(canvas, format, quality / 100);
      const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      downloadBlob(blob, `${safeBaseName(img.file.name)}.${ext}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Image conversion failed.');
    }
  };

  return (
    <SectionCard className="space-y-5">
      <FileDropzone accept="image/jpeg,image/png,image/webp,image/svg+xml" title="Drop JPG, PNG, WebP, or SVG to convert" subtitle="Exports raster PNG, JPG, or WebP safely inside your browser." buttonLabel="Choose Image" onFiles={handleFiles} />
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300">{error}</div>}
      {img && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="fc-fmt" className={LABEL_CLS}>Convert To</label>
              <select id="fc-fmt" value={format} onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')} className={INPUT_CLS}>
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
            <div>
              <label htmlFor="fc-q" className={LABEL_CLS}>Quality: {quality}%</label>
              <input id="fc-q" type="range" min={10} max={100} value={quality} disabled={format === 'image/png'} onChange={(e) => setQuality(Number(e.target.value))} className="w-full mt-2" />
            </div>
            <div>
              <label htmlFor="fc-bg" className={LABEL_CLS}>Background Fill (JPG)</label>
              <input id="fc-bg" type="color" value={bg} disabled={format !== 'image/jpeg'} onChange={(e) => setBg(e.target.value)} className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={convert} className={BTN_PRIMARY}><Download className="w-4 h-4" /><span>Convert &amp; Download</span></button>
            <ClearButton onClick={() => setImg(null)} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 5. IMAGE TO BASE64 ---------------- */
const ImageToBase64Tool: React.FC = () => {
  const [dataUri, setDataUri] = useState('');
  const [mode, setMode] = useState<'uri' | 'raw' | 'img' | 'css'>('uri');
  const [meta, setMeta] = useState<{ name: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = (list: FileList) => {
    setError(null);
    const file = list[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid image file (JPG, PNG, WebP, or SVG).');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError(`This image is ${formatBytes(file.size)}. Please choose a file smaller than 50 MB.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDataUri(String(reader.result || ''));
      setMeta({ name: file.name, size: file.size });
    };
    reader.onerror = () => setError('Could not read the selected image file.');
    reader.readAsDataURL(file);
  };

  const output = !dataUri
    ? ''
    : mode === 'uri'
    ? dataUri
    : mode === 'raw'
    ? dataUri.slice(dataUri.indexOf(',') + 1)
    : mode === 'img'
    ? `<img src="${dataUri}" alt="${meta?.name || 'image'}" />`
    : `background-image: url("${dataUri}");`;

  return (
    <SectionCard className="space-y-5">
      <FileDropzone accept="image/*" title="Drop an image to encode as Base64" subtitle="Generates Data URI, raw Base64, HTML img tag, or CSS background snippet." buttonLabel="Choose Image" onFiles={load} />
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300">{error}</div>}
      {dataUri && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatTile label="File Size" value={formatBytes(meta?.size || 0)} />
            <StatTile label="Encoded Length" value={`${output.length.toLocaleString()} chars`} highlight />
            <StatTile label="Overhead" value="~33%" />
          </div>
          <div className="flex flex-wrap gap-2">
            {([['uri', 'Data URI'], ['raw', 'Raw Base64'], ['img', 'HTML <img>'], ['css', 'CSS url()']] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => setMode(id)} className={mode === id ? BTN_PRIMARY : BTN_SECONDARY}>{label}</button>
            ))}
          </div>
          <textarea readOnly rows={6} value={output} className={`${TEXTAREA_CLS} font-mono text-xs`} />
          <div className="flex flex-wrap gap-2">
            <CopyButton text={output} label="Copy Snippet" />
            <ClearButton onClick={() => { setDataUri(''); setMeta(null); }} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 6. BASE64 TO IMAGE ---------------- */
const Base64ToImageTool: React.FC = () => {
  const [input, setInput] = useState('');
  const [mime, setMime] = useState('image/png');
  const [imgError, setImgError] = useState(false);

  const trimmed = input.trim();
  const dataUriMatch = trimmed.match(/^data:(image\/[a-zA-Z0-9+.-]+)(;base64)?,([\s\S]*)$/i);
  const resolvedMime = dataUriMatch ? dataUriMatch[1].toLowerCase() : mime;
  const ext = resolvedMime.includes('jpeg') || resolvedMime.includes('jpg')
    ? 'jpg'
    : resolvedMime.includes('webp')
    ? 'webp'
    : resolvedMime.includes('svg')
    ? 'svg'
    : resolvedMime.includes('gif')
    ? 'gif'
    : 'png';

  const isLikelyBase64 = (s: string) => {
    const clean = s.replace(/\s+/g, '');
    return clean.length >= 4 && /^[A-Za-z0-9+/=_-]+$/.test(clean);
  };

  let src = '';
  let formatInvalid = false;
  if (trimmed) {
    if (dataUriMatch) {
      const isB64 = Boolean(dataUriMatch[2]);
      const payload = dataUriMatch[3] || '';
      if (isB64 && !isLikelyBase64(payload)) {
        formatInvalid = true;
      } else {
        src = trimmed;
      }
    } else if (/^data:/i.test(trimmed)) {
      formatInvalid = true;
    } else if (!isLikelyBase64(trimmed)) {
      formatInvalid = true;
    } else {
      src = `data:${mime};base64,${trimmed.replace(/\s+/g, '')}`;
    }
  }

  useEffect(() => {
    setImgError(false);
  }, [src, formatInvalid]);

  const showError = formatInvalid || imgError;

  return (
    <SectionCard className="space-y-4">
      <label htmlFor="b64-img-in" className={LABEL_CLS}>Paste Base64 String or Data URI</label>
      <textarea id="b64-img-in" rows={5} value={input} onChange={(e) => setInput(e.target.value)} placeholder="data:image/png;base64,iVBORw0KGgo..." className={`${TEXTAREA_CLS} font-mono text-xs`} />
      <div className="max-w-xs">
        <label htmlFor="b64-mime" className={LABEL_CLS}>MIME Type (if raw Base64)</label>
        <select id="b64-mime" value={mime} onChange={(e) => setMime(e.target.value)} className={INPUT_CLS}>
          <option value="image/png">image/png</option>
          <option value="image/jpeg">image/jpeg</option>
          <option value="image/webp">image/webp</option>
          <option value="image/svg+xml">image/svg+xml</option>
        </select>
      </div>
      {trimmed && (
        <div className="space-y-3">
          {showError ? (
            <div role="alert" className="p-4 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
              Invalid Base64 image data. Check that the string is complete, uses valid Base64 characters, and matches the selected MIME type.
            </div>
          ) : (
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 bg-[#F8FAFC] dark:bg-slate-800/50 text-center">
              <img
                src={src}
                alt="Decoded preview"
                onError={() => setImgError(true)}
                onLoad={() => setImgError(false)}
                className="max-h-72 mx-auto rounded object-contain"
              />
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={showError || !src} onClick={() => downloadDataUrl(src, `decoded-image.${ext}`)} className={BTN_PRIMARY}>
              <Download className="w-4 h-4" /><span>Download {ext.toUpperCase()}</span>
            </button>
            <ClearButton onClick={() => setInput('')} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 7. IMAGE COLOR PICKER ---------------- */
const ImageColorPickerTool: React.FC = () => {
  const [img, setImg] = useState<LoadedImage | null>(null);
  const [hex, setHex] = useState('#2563EB');
  const [history, setHistory] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => () => { if (img) URL.revokeObjectURL(img.url); }, [img]);

  const handleFiles = async (list: FileList) => {
    setError(null);
    try {
      setImg(await loadImageFile(list[0]));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid image file.');
    }
  };

  useEffect(() => {
    if (!img || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const el = new Image();
    el.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext('2d')?.drawImage(el, 0, 0);
    };
    el.src = img.url;
  }, [img]);

  const pick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const py = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const d = ctx.getImageData(px, py, 1, 1).data;
    const picked = rgbToHexValue(d[0], d[1], d[2]);
    setHex(picked);
    setHistory((prev) => [picked, ...prev.filter((c) => c !== picked)].slice(0, 8));
  };

  const rgb = hexToRgbValues(hex) || { r: 37, g: 99, b: 235 };
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

  return (
    <SectionCard className="space-y-5">
      <FileDropzone accept="image/*" title="Drop an image to sample colors" subtitle="Click anywhere on the image canvas to inspect exact HEX, RGB, and HSL values." buttonLabel="Choose Image" onFiles={handleFiles} />
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300">{error}</div>}
      {img && (
        <div className="space-y-3">
          <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-[#F8FAFC] dark:bg-slate-800/50 text-center">
            <canvas ref={canvasRef} onClick={pick} className="max-h-96 max-w-full mx-auto rounded cursor-crosshair" />
          </div>
          <ClearButton onClick={() => setImg(null)} />
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
        <div className="flex items-center gap-3 p-3 border border-slate-200 dark:border-slate-700 rounded-lg">
          <div className="w-10 h-10 rounded-md border border-slate-300 shrink-0" style={{ backgroundColor: hex }} />
          <div className="text-sm font-mono-tabular font-bold">{hex}</div>
        </div>
        <StatTile label="RGB" value={`${rgb.r}, ${rgb.g}, ${rgb.b}`} />
        <StatTile label="HSL" value={`${hsl.h}°, ${hsl.s}%, ${hsl.l}%`} />
        <CopyButton text={hex} label="Copy HEX" />
      </div>
      {history.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs font-semibold text-slate-500">Recent swatches:</span>
          {history.map((c) => (
            <button key={c} type="button" onClick={() => setHex(c)} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono-tabular border border-slate-200 dark:border-slate-700 rounded-md">
              <span className="w-3.5 h-3.5 rounded-sm border border-slate-300" style={{ backgroundColor: c }} />
              {c}
            </button>
          ))}
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 8. COLOR PALETTE GENERATOR ---------------- */
const ColorPaletteGeneratorTool: React.FC = () => {
  const [base, setBase] = useState('#2563EB');
  const [mode, setMode] = useState<'analogous' | 'complementary' | 'triadic' | 'monochromatic'>('analogous');
  const [extracted, setExtracted] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const rgb = hexToRgbValues(base) || { r: 37, g: 99, b: 235 };
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

  const harmonyColors =
    mode === 'analogous'
      ? [-30, -15, 0, 15, 30].map((d) => hslToHex(hsl.h + d, hsl.s, hsl.l))
      : mode === 'complementary'
      ? [
          hslToHex(hsl.h, hsl.s, Math.max(20, hsl.l - 15)),
          hslToHex(hsl.h, hsl.s, hsl.l),
          hslToHex(hsl.h, hsl.s, Math.min(85, hsl.l + 18)),
          hslToHex(hsl.h + 180, hsl.s, hsl.l),
          hslToHex(hsl.h + 180, hsl.s, Math.min(85, hsl.l + 18)),
        ]
      : mode === 'triadic'
      ? [0, 120, 240].flatMap((d) => [hslToHex(hsl.h + d, hsl.s, hsl.l), hslToHex(hsl.h + d, hsl.s, Math.min(85, hsl.l + 20))]).slice(0, 5)
      : [20, 35, 50, 68, 84].map((l) => hslToHex(hsl.h, hsl.s, l));

  const palette = extracted.length > 0 ? extracted : harmonyColors;
  const cssVars = `:root {\n${palette.map((c, i) => `  --color-${i + 1}: ${c};`).join('\n')}\n}`;

  const extractFromImage = async (list: FileList) => {
    setError(null);
    let loaded: LoadedImage | null = null;
    try {
      loaded = await loadImageFile(list[0]);
      const el = new Image();
      el.src = loaded.url;
      await el.decode();
      const c = document.createElement('canvas');
      c.width = 48; c.height = 48;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(el, 0, 0, 48, 48);
      const data = ctx.getImageData(0, 0, 48, 48).data;
      const buckets: Record<string, number> = {};
      for (let i = 0; i < data.length; i += 4) {
        const r = Math.round(data[i] / 32) * 32;
        const g = Math.round(data[i + 1] / 32) * 32;
        const b = Math.round(data[i + 2] / 32) * 32;
        const key = rgbToHexValue(r, g, b);
        buckets[key] = (buckets[key] || 0) + 1;
      }
      const top = Object.entries(buckets).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k]) => k);
      setExtracted(top);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not extract colors from this image.');
    } finally {
      if (loaded) URL.revokeObjectURL(loaded.url);
    }
  };

  return (
    <SectionCard className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div>
          <label htmlFor="pal-base" className={LABEL_CLS}>Base Color</label>
          <div className="flex gap-2">
            <input id="pal-base" type="color" value={base} onChange={(e) => { setBase(e.target.value); setExtracted([]); }} className="w-12 h-10 rounded border border-slate-300 cursor-pointer" />
            <input value={base} onChange={(e) => { setBase(e.target.value); setExtracted([]); }} className={`${INPUT_CLS} font-mono`} />
          </div>
        </div>
        <div>
          <label htmlFor="pal-mode" className={LABEL_CLS}>Harmony Rule</label>
          <select id="pal-mode" value={mode} onChange={(e) => { setMode(e.target.value as 'analogous' | 'complementary' | 'triadic' | 'monochromatic'); setExtracted([]); }} className={INPUT_CLS}>
            <option value="analogous">Analogous</option>
            <option value="complementary">Complementary</option>
            <option value="triadic">Triadic</option>
            <option value="monochromatic">Monochromatic</option>
          </select>
        </div>
        <button type="button" onClick={() => { setBase(hslToHex(Math.floor(Math.random() * 360), 65, 50)); setExtracted([]); }} className={BTN_SECONDARY}>
          <RefreshCw className="w-4 h-4" /><span>Randomize</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {palette.map((c, idx) => (
          <div key={`${c}-${idx}`} className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
            <div className="h-24" style={{ backgroundColor: c }} />
            <div className="p-2.5 flex items-center justify-between text-xs font-mono-tabular">
              <span className="font-semibold">{c}</span>
              <CopyButton text={c} label="Copy" variant="secondary" className="px-2 py-1 text-[11px]" />
            </div>
          </div>
        ))}
      </div>

      <FileDropzone accept="image/*" title="Or extract dominant colors from an image" subtitle="Samples colors locally on canvas to generate a 5-swatch palette." buttonLabel="Upload Image" onFiles={extractFromImage} />
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300">{error}</div>}

      <div className="space-y-2">
        <label className={LABEL_CLS}>CSS Custom Properties</label>
        <textarea readOnly rows={7} value={cssVars} className={`${TEXTAREA_CLS} font-mono text-xs`} />
        <CopyButton text={cssVars} label="Copy CSS Variables" />
      </div>
    </SectionCard>
  );
};

/* ---------------- 9. HEX TO RGB ---------------- */
const HexToRgbTool: React.FC = () => {
  const [hex, setHex] = useState('#2563EB');
  const rgb = hexToRgbValues(hex);
  const hsl = rgb ? rgbToHsl(rgb.r, rgb.g, rgb.b) : null;
  const whiteRatio = rgb ? contrastRatio(rgb, { r: 255, g: 255, b: 255 }).toFixed(2) : null;
  const blackRatio = rgb ? contrastRatio(rgb, { r: 15, g: 23, b: 42 }).toFixed(2) : null;

  return (
    <SectionCard className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
        <div>
          <label htmlFor="h2r-hex" className={LABEL_CLS}>HEX Color Code</label>
          <div className="flex gap-2">
            <input type="color" value={rgb ? rgbToHexValue(rgb.r, rgb.g, rgb.b) : '#2563EB'} onChange={(e) => setHex(e.target.value)} className="w-12 h-11 rounded border border-slate-300 cursor-pointer" />
            <input id="h2r-hex" value={hex} onChange={(e) => setHex(e.target.value)} placeholder="#2563EB" className={`${INPUT_CLS} font-mono`} />
          </div>
        </div>
        {rgb && <div className="h-11 rounded-lg border border-slate-300" style={{ backgroundColor: rgbToHexValue(rgb.r, rgb.g, rgb.b) }} />}
      </div>
      {rgb && hsl ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatTile label="RGB" value={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} highlight />
          <StatTile label="HSL" value={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} />
          <StatTile label="Contrast vs White" value={`${whiteRatio}:1`} sub={Number(whiteRatio) >= 4.5 ? 'WCAG AA Pass' : 'Low for body text'} />
          <StatTile label="Contrast vs Slate" value={`${blackRatio}:1`} sub={Number(blackRatio) >= 4.5 ? 'WCAG AA Pass' : 'Low for body text'} />
        </div>
      ) : (
        <div className="text-sm text-red-600 dark:text-red-400">Enter a valid 3- or 6-digit HEX code (for example, #2563EB or #0F0).</div>
      )}
      {rgb && <CopyButton text={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} label="Copy RGB Value" />}
    </SectionCard>
  );
};

/* ---------------- 10. RGB TO HEX ---------------- */
const RgbToHexTool: React.FC = () => {
  const [r, setR] = useState(37);
  const [g, setG] = useState(99);
  const [b, setB] = useState(235);
  const hex = rgbToHexValue(r, g, b);
  const hsl = rgbToHsl(r, g, b);

  return (
    <SectionCard className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div><label htmlFor="r2h-r" className={LABEL_CLS}>Red (0–255): {r}</label><input id="r2h-r" type="number" min={0} max={255} value={r} onChange={(e) => setR(Number(e.target.value))} className={INPUT_CLS} /></div>
        <div><label htmlFor="r2h-g" className={LABEL_CLS}>Green (0–255): {g}</label><input id="r2h-g" type="number" min={0} max={255} value={g} onChange={(e) => setG(Number(e.target.value))} className={INPUT_CLS} /></div>
        <div><label htmlFor="r2h-b" className={LABEL_CLS}>Blue (0–255): {b}</label><input id="r2h-b" type="number" min={0} max={255} value={b} onChange={(e) => setB(Number(e.target.value))} className={INPUT_CLS} /></div>
      </div>
      <div className="h-14 rounded-lg border border-slate-300" style={{ backgroundColor: hex }} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatTile label="HEX" value={hex} highlight />
        <StatTile label="RGB CSS" value={`rgb(${r}, ${g}, ${b})`} />
        <StatTile label="HSL CSS" value={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} />
      </div>
      <CopyButton text={hex} label="Copy HEX Code" />
    </SectionCard>
  );
};

/* ---------------- 11. FAVICON GENERATOR ---------------- */
const FAVICON_SIZES = [16, 32, 48, 96, 180, 192];

const FaviconGeneratorTool: React.FC = () => {
  const [img, setImg] = useState<LoadedImage | null>(null);
  const [outputs, setOutputs] = useState<{ size: number; url: string }[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => { if (img) URL.revokeObjectURL(img.url); }, [img]);

  const generate = async (list: FileList) => {
    setError(null);
    try {
      const loaded = await loadImageFile(list[0]);
      setImg(loaded);
      const el = new Image();
      el.src = loaded.url;
      await el.decode();
      const minDim = Math.min(loaded.width, loaded.height);
      const sx = (loaded.width - minDim) / 2;
      const sy = (loaded.height - minDim) / 2;

      const generated = FAVICON_SIZES.map((size) => {
        const c = document.createElement('canvas');
        c.width = size; c.height = size;
        const ctx = c.getContext('2d');
        ctx?.drawImage(el, sx, sy, minDim, minDim, 0, 0, size, size);
        return { size, url: c.toDataURL('image/png') };
      });
      setOutputs(generated);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate favicons from this image.');
    }
  };

  const snippet = `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />\n<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png" />\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />`;

  return (
    <SectionCard className="space-y-5">
      <FileDropzone accept="image/*" title="Drop a square logo to generate favicons" subtitle="Creates crisp 16, 32, 48, 96, 180 (Apple Touch), and 192px PNG icons." buttonLabel="Choose Logo Image" onFiles={generate} />
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300">{error}</div>}
      {outputs.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {outputs.map((o) => (
              <div key={o.size} className="p-3 border border-slate-200 dark:border-slate-700 rounded-lg text-center space-y-2">
                <div className="h-14 flex items-center justify-center">
                  <img src={o.url} alt={`${o.size}x${o.size}`} className="max-w-full max-h-full" />
                </div>
                <div className="text-xs font-mono-tabular">{o.size}×{o.size}</div>
                <a href={o.url} download={o.size === 180 ? 'apple-touch-icon.png' : `favicon-${o.size}x${o.size}.png`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline">
                  <Download className="w-3 h-3" />PNG
                </a>
              </div>
            ))}
          </div>
          <div>
            <label className={LABEL_CLS}>HTML &lt;head&gt; Snippet</label>
            <textarea readOnly rows={4} value={snippet} className={`${TEXTAREA_CLS} font-mono text-xs`} />
            <div className="mt-2 flex flex-wrap gap-2">
              <CopyButton text={snippet} label="Copy HTML Tags" />
              <ClearButton onClick={() => { setImg(null); setOutputs([]); }} />
            </div>
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 12. SOCIAL MEDIA RESIZER ---------------- */
const SOCIAL_PRESETS = [
  { id: 'ig-post', label: 'Instagram Post', w: 1080, h: 1080 },
  { id: 'ig-story', label: 'Instagram Story / Reel', w: 1080, h: 1920 },
  { id: 'yt-thumb', label: 'YouTube Thumbnail', w: 1280, h: 720 },
  { id: 'yt-art', label: 'YouTube Channel Art', w: 2560, h: 1440 },
  { id: 'fb-post', label: 'Facebook Post', w: 1200, h: 630 },
  { id: 'li-post', label: 'LinkedIn Post', w: 1200, h: 627 },
  { id: 'pin-pin', label: 'Pinterest Pin', w: 1000, h: 1500 },
];

const SocialMediaResizerTool: React.FC = () => {
  const [img, setImg] = useState<LoadedImage | null>(null);
  const [targetW, setTargetW] = useState(1080);
  const [targetH, setTargetH] = useState(1080);
  const [fit, setFit] = useState<'cover' | 'contain'>('cover');
  const [bg, setBg] = useState('#0F172A');
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => () => { if (img) URL.revokeObjectURL(img.url); }, [img]);

  const handleFiles = async (list: FileList) => {
    setError(null);
    try {
      setImg(await loadImageFile(list[0]));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid image file.');
    }
  };

  useEffect(() => {
    if (!img || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const el = new Image();
    el.onload = () => {
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, targetW, targetH);
      const scale = fit === 'cover'
        ? Math.max(targetW / el.width, targetH / el.height)
        : Math.min(targetW / el.width, targetH / el.height);
      const dw = el.width * scale;
      const dh = el.height * scale;
      ctx.drawImage(el, (targetW - dw) / 2, (targetH - dh) / 2, dw, dh);
    };
    el.src = img.url;
  }, [img, targetW, targetH, fit, bg]);

  const download = () => {
    canvasRef.current?.toBlob((b) => {
      if (b && img) downloadBlob(b, `${safeBaseName(img.file.name)}-${targetW}x${targetH}.jpg`);
    }, 'image/jpeg', 0.92);
  };

  return (
    <SectionCard className="space-y-5">
      <FileDropzone accept="image/*" title="Drop an image to resize for social media" subtitle="Includes presets for Instagram, YouTube, Facebook, LinkedIn, Pinterest, plus custom sizes." buttonLabel="Choose Image" onFiles={handleFiles} />
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300">{error}</div>}
      <div className="flex flex-wrap gap-2">
        {SOCIAL_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => { setTargetW(p.w); setTargetH(p.h); }}
            className={targetW === p.w && targetH === p.h ? BTN_PRIMARY : BTN_SECONDARY}
          >
            {p.label} ({p.w}×{p.h})
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div><label htmlFor="sm-w" className={LABEL_CLS}>Width</label><input id="sm-w" type="number" min={100} max={4000} value={targetW} onChange={(e) => setTargetW(Number(e.target.value))} className={INPUT_CLS} /></div>
        <div><label htmlFor="sm-h" className={LABEL_CLS}>Height</label><input id="sm-h" type="number" min={100} max={4000} value={targetH} onChange={(e) => setTargetH(Number(e.target.value))} className={INPUT_CLS} /></div>
        <div><label htmlFor="sm-fit" className={LABEL_CLS}>Fit Mode</label><select id="sm-fit" value={fit} onChange={(e) => setFit(e.target.value as 'cover' | 'contain')} className={INPUT_CLS}><option value="cover">Cover (Fill frame)</option><option value="contain">Contain (No crop)</option></select></div>
        <div><label htmlFor="sm-bg" className={LABEL_CLS}>Background</label><input id="sm-bg" type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="w-full h-10 rounded border border-slate-300" /></div>
      </div>
      {img && (
        <div className="space-y-4">
          <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 bg-[#F8FAFC] dark:bg-slate-800/50 text-center">
            <canvas ref={canvasRef} className="max-h-80 max-w-full mx-auto rounded" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={download} className={BTN_PRIMARY}><Download className="w-4 h-4" /><span>Download JPG ({targetW}×{targetH})</span></button>
            <ClearButton onClick={() => setImg(null)} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 13. IMAGE METADATA VIEWER ---------------- */
const ImageMetadataViewerTool: React.FC = () => {
  const [rows, setRows] = useState<{ label: string; value: string }[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const inspect = async (list: FileList) => {
    setError(null);
    const file = list[0];
    if (!file) return;
    try {
      const loaded = await loadImageFile(file);
      setPreviewUrl(loaded.url);
      const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
      const g = gcd(loaded.width, loaded.height);
      const basic = [
        { label: 'Filename', value: file.name },
        { label: 'MIME Type', value: file.type || 'Unknown' },
        { label: 'File Size', value: `${formatBytes(file.size)} (${file.size.toLocaleString()} bytes)` },
        { label: 'Dimensions', value: `${loaded.width} × ${loaded.height} px` },
        { label: 'Megapixels', value: `${((loaded.width * loaded.height) / 1_000_000).toFixed(2)} MP` },
        { label: 'Aspect Ratio', value: `${loaded.width / g}:${loaded.height / g} (${(loaded.width / loaded.height).toFixed(2)})` },
        { label: 'Last Modified', value: new Date(file.lastModified).toISOString() },
      ];
      let exif: { label: string; value: string }[] = [];
      if (file.type === 'image/jpeg') {
        const buf = await file.arrayBuffer();
        exif = parseJpegExif(buf);
      }
      setRows([...basic, ...(exif.length > 0 ? exif : [{ label: 'EXIF Tags', value: 'No standard JPEG EXIF tags detected in this file.' }])]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to inspect image metadata.');
    }
  };

  return (
    <SectionCard className="space-y-5">
      <FileDropzone accept="image/*" title="Drop an image to inspect dimensions & EXIF metadata" subtitle="Checks file info and standard JPEG EXIF tags locally in your browser." buttonLabel="Choose Image" onFiles={inspect} />
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300">{error}</div>}
      {rows.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {previewUrl && (
              <div className="md:col-span-4 border border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-[#F8FAFC] dark:bg-slate-800/50">
                <img src={previewUrl} alt="Inspected image" className="w-full max-h-60 object-contain rounded" />
              </div>
            )}
            <div className="md:col-span-8 overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-lg">
              <table className="w-full text-left border-collapse text-sm">
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {rows.map((r) => (
                    <tr key={r.label}>
                      <th className="px-4 py-2.5 w-40 font-semibold bg-slate-50 dark:bg-slate-800/70">{r.label}</th>
                      <td className="px-4 py-2.5 font-mono-tabular break-all">{r.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <ClearButton onClick={() => { setRows([]); setPreviewUrl(null); }} />
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 14. IMAGE METADATA REMOVER ---------------- */
const ImageMetadataRemoverTool: React.FC = () => {
  const [img, setImg] = useState<LoadedImage | null>(null);
  const [cleanBlob, setCleanBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => { if (img) URL.revokeObjectURL(img.url); }, [img]);

  const handleFiles = async (list: FileList) => {
    setError(null);
    try {
      const loaded = await loadImageFile(list[0]);
      setImg(loaded);
      const el = new Image();
      el.src = loaded.url;
      await el.decode();
      const canvas = document.createElement('canvas');
      canvas.width = loaded.width;
      canvas.height = loaded.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const mime = loaded.file.type === 'image/jpeg' ? 'image/jpeg' : loaded.file.type === 'image/webp' ? 'image/webp' : 'image/png';
      ctx.drawImage(el, 0, 0);
      setCleanBlob(await canvasToBlob(canvas, mime, 0.94));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to strip metadata from this image.');
    }
  };

  const ext = cleanBlob?.type === 'image/jpeg' ? 'jpg' : cleanBlob?.type === 'image/webp' ? 'webp' : 'png';

  return (
    <SectionCard className="space-y-5">
      <FileDropzone accept="image/*" title="Drop a photo to strip EXIF, GPS, and camera metadata" subtitle="Re-encodes raw pixels onto a clean canvas so embedded metadata headers are dropped." buttonLabel="Choose Image" onFiles={handleFiles} />
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300">{error}</div>}
      {img && cleanBlob && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatTile label="Original Size" value={formatBytes(img.file.size)} />
            <StatTile label="Cleaned Size" value={formatBytes(cleanBlob.size)} highlight />
            <StatTile label="Dimensions" value={`${img.width}×${img.height}`} />
          </div>
          <p className="text-sm text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3 rounded-lg">
            Clean copy ready: EXIF, GPS, camera model, timestamps, and XMP headers were stripped during pixel re-encoding.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => downloadBlob(cleanBlob, `${safeBaseName(img.file.name)}-clean.${ext}`)} className={BTN_PRIMARY}>
              <Download className="w-4 h-4" /><span>Download Clean {ext.toUpperCase()}</span>
            </button>
            <ClearButton onClick={() => { setImg(null); setCleanBlob(null); }} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

/* ---------------- 15. IMAGE WATERMARK TOOL ---------------- */
const ImageWatermarkTool: React.FC = () => {
  const [img, setImg] = useState<LoadedImage | null>(null);
  const [text, setText] = useState('© SwiftTools');
  const [color, setColor] = useState('#FFFFFF');
  const [opacity, setOpacity] = useState(45);
  const [fontSize, setFontSize] = useState(36);
  const [tiled, setTiled] = useState(false);
  const [position, setPosition] = useState<'br' | 'bl' | 'tr' | 'tl' | 'center'>('br');
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => () => { if (img) URL.revokeObjectURL(img.url); }, [img]);

  const handleFiles = async (list: FileList) => {
    setError(null);
    try {
      setImg(await loadImageFile(list[0]));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid image file.');
    }
  };

  useEffect(() => {
    if (!img || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const el = new Image();
    el.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(el, 0, 0);
      ctx.save();
      ctx.globalAlpha = opacity / 100;
      ctx.fillStyle = color;
      ctx.font = `bold ${fontSize}px sans-serif`;
      if (tiled) {
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(-Math.PI / 6);
        const stepX = Math.max(fontSize * 8, 220);
        const stepY = Math.max(fontSize * 4, 140);
        for (let x = -canvas.width; x < canvas.width; x += stepX) {
          for (let y = -canvas.height; y < canvas.height; y += stepY) {
            ctx.fillText(text, x, y);
          }
        }
      } else {
        const pad = Math.max(20, fontSize * 0.7);
        const metrics = ctx.measureText(text);
        let px = pad, py = pad + fontSize;
        if (position === 'br') { px = canvas.width - metrics.width - pad; py = canvas.height - pad; }
        else if (position === 'bl') { px = pad; py = canvas.height - pad; }
        else if (position === 'tr') { px = canvas.width - metrics.width - pad; py = pad + fontSize; }
        else if (position === 'center') { px = (canvas.width - metrics.width) / 2; py = canvas.height / 2; }
        ctx.fillText(text, px, py);
      }
      ctx.restore();
    };
    el.src = img.url;
  }, [img, text, color, opacity, fontSize, tiled, position]);

  return (
    <SectionCard className="space-y-5">
      <FileDropzone accept="image/*" title="Drop an image to apply a text watermark" subtitle="Add a corner stamp or a tiled diagonal watermark with custom opacity and color." buttonLabel="Choose Image" onFiles={handleFiles} />
      {error && <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-sm text-red-700 dark:text-red-300">{error}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div><label htmlFor="wm-text" className={LABEL_CLS}>Watermark Text</label><input id="wm-text" value={text} onChange={(e) => setText(e.target.value)} className={INPUT_CLS} /></div>
        <div><label htmlFor="wm-size" className={LABEL_CLS}>Font Size: {fontSize}px</label><input id="wm-size" type="range" min={12} max={140} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full mt-2" /></div>
        <div><label htmlFor="wm-op" className={LABEL_CLS}>Opacity: {opacity}%</label><input id="wm-op" type="range" min={10} max={100} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full mt-2" /></div>
        <div><label htmlFor="wm-col" className={LABEL_CLS}>Color</label><input id="wm-col" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-full h-10 rounded border border-slate-300" /></div>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input type="checkbox" checked={tiled} onChange={(e) => setTiled(e.target.checked)} />
          <span>Tile diagonally across entire image</span>
        </label>
        {!tiled && (
          <select value={position} onChange={(e) => setPosition(e.target.value as 'br' | 'bl' | 'tr' | 'tl' | 'center')} className={`${INPUT_CLS} max-w-[180px]`}>
            <option value="br">Bottom Right</option>
            <option value="bl">Bottom Left</option>
            <option value="tr">Top Right</option>
            <option value="tl">Top Left</option>
            <option value="center">Center</option>
          </select>
        )}
      </div>
      {img && (
        <div className="space-y-4">
          <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 bg-[#F8FAFC] dark:bg-slate-800/50 text-center">
            <canvas ref={canvasRef} className="max-h-80 max-w-full mx-auto rounded" />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => canvasRef.current?.toBlob((b) => b && downloadBlob(b, `${safeBaseName(img.file.name)}-watermarked.png`), 'image/png')}
              className={BTN_PRIMARY}
            >
              <Download className="w-4 h-4" /><span>Download Watermarked PNG</span>
            </button>
            <ClearButton onClick={() => setImg(null)} />
          </div>
        </div>
      )}
    </SectionCard>
  );
};

export const ImageToolsSuite: React.FC<{ toolId: string }> = ({ toolId }) => {
  switch (toolId) {
    case 'image-compressor': return <ImageCompressorTool />;
    case 'image-resizer': return <ImageResizerTool />;
    case 'image-cropper': return <ImageCropperTool />;
    case 'image-format-converter': return <ImageFormatConverterTool />;
    case 'image-to-base64': return <ImageToBase64Tool />;
    case 'base64-to-image': return <Base64ToImageTool />;
    case 'image-color-picker': return <ImageColorPickerTool />;
    case 'color-palette-generator': return <ColorPaletteGeneratorTool />;
    case 'hex-to-rgb': return <HexToRgbTool />;
    case 'rgb-to-hex': return <RgbToHexTool />;
    case 'favicon-generator': return <FaviconGeneratorTool />;
    case 'social-media-resizer': return <SocialMediaResizerTool />;
    case 'image-metadata-viewer': return <ImageMetadataViewerTool />;
    case 'image-metadata-remover': return <ImageMetadataRemoverTool />;
    case 'image-watermark': return <ImageWatermarkTool />;
    default: return <ImageCompressorTool />;
  }
};

export default ImageToolsSuite;
