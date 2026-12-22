import React, { useState } from 'react';
import { Check, Copy, Trash2, Upload } from 'lucide-react';
import { copyToClipboard } from '../utils/format';

export const SectionCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 ${className}`}
  >
    {children}
  </div>
);

export const CopyButton: React.FC<{
  text: string;
  label?: string;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  className?: string;
}> = ({ text, label = 'Copy', variant = 'primary', disabled, className = '' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const base =
    variant === 'primary'
      ? 'text-white bg-[#2563EB] hover:bg-[#1D4ED8] border border-transparent'
      : 'text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700';

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled || !text}
      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${base} ${className}`}
    >
      {copied ? (
        <>
          <Check className="w-4 h-4" aria-hidden="true" />
          <span>Copied!</span>
        </>
      ) : (
        <>
          <Copy className="w-4 h-4" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

export const ClearButton: React.FC<{
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}> = ({ onClick, disabled, label = 'Clear' }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:text-red-600 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-800 rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
  >
    <Trash2 className="w-4 h-4" aria-hidden="true" />
    <span>{label}</span>
  </button>
);

export const StatTile: React.FC<{
  label: string;
  value: string | number;
  highlight?: boolean;
  sub?: string;
}> = ({ label, value, highlight, sub }) => (
  <div className="p-3.5 bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 rounded-lg">
    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{label}</div>
    <div
      className={`mt-1 text-lg sm:text-xl font-bold font-mono-tabular truncate ${
        highlight ? 'text-[#2563EB] dark:text-blue-400' : 'text-slate-900 dark:text-slate-100'
      }`}
    >
      {value}
    </div>
    {sub && <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">{sub}</div>}
  </div>
);

export const FileDropzone: React.FC<{
  accept: string;
  multiple?: boolean;
  title: string;
  subtitle: string;
  buttonLabel: string;
  onFiles: (files: FileList) => void;
  inputId?: string;
}> = ({ accept, multiple, title, subtitle, buttonLabel, onFiles, inputId }) => {
  const [dragging, setDragging] = useState(false);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          onFiles(e.dataTransfer.files);
        }
      }}
      className={`border rounded-xl p-6 text-center transition-colors ${
        dragging
          ? 'border-[#2563EB] bg-blue-50/70 dark:bg-blue-950/30'
          : 'border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/50 hover:border-slate-400 dark:hover:border-slate-600'
      }`}
    >
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onFiles(e.target.files);
          }
          e.target.value = '';
        }}
      />
      <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-400 flex items-center justify-center mx-auto">
        <Upload className="w-5 h-5" aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </p>
      <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
      >
        <Upload className="w-4 h-4" aria-hidden="true" />
        <span>{buttonLabel}</span>
      </button>
    </div>
  );
};

export const INPUT_CLS =
  'w-full px-3.5 py-2.5 bg-[#F8FAFC] dark:bg-slate-800/70 border border-slate-300 dark:border-slate-700 rounded-lg text-sm sm:text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20';

export const TEXTAREA_CLS = `${INPUT_CLS} leading-relaxed resize-y`;

export const LABEL_CLS = 'block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5';

export const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0';

export const BTN_SECONDARY =
  'inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0';
