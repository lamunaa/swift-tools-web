import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { TOOL_LANDING_CONTENT } from '../data/toolLanding';
import { ToolMeta } from '../types/platform';
import { AdSlot } from './AdSlot';

interface ToolLandingDetailsProps {
  tool: ToolMeta;
}

export const ToolLandingDetails: React.FC<ToolLandingDetailsProps> = ({ tool }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const content = TOOL_LANDING_CONTENT[tool.id];
  if (!content) return null;

  return (
    <div className="space-y-6 no-print">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Step-by-step instructions */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
            How to Use {tool.shortName}
          </h2>
          <ol className="mt-4 space-y-3">
            {content.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
                <span className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-400 text-xs font-bold font-mono-tabular flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          {/* Practical Real-World Examples */}
          {content.examples.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Practical Example
              </h3>
              <div className="mt-3 space-y-3">
                {content.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-lg bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-xs sm:text-sm space-y-1.5"
                  >
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {ex.label}
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      <span className="font-medium text-slate-800 dark:text-slate-200">Input: </span>
                      <span className="font-mono-tabular whitespace-pre-wrap">{ex.input}</span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      <span className="font-medium text-slate-800 dark:text-slate-200">Result: </span>
                      <span className="font-mono-tabular whitespace-pre-wrap">{ex.output}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Supported Formats, Limitations & How It Works */}
        <aside className="lg:col-span-5 space-y-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Supported Features &amp; Formats
              </h2>
              <ul className="mt-2.5 space-y-2">
                {content.supportedInfo.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Limitations to Keep in Mind
              </h3>
              <ul className="mt-2 space-y-2">
                {content.limitations.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                How It Works
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {content.howItWorks}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Privacy &amp; Security
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {content.privacyNote}
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <AdSlot placement="tool-after-instructions" />

      {/* 9. FAQs */}
      {content.faqs.length > 0 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
            Frequently Asked Questions
          </h2>
          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
            {content.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 px-5 py-3.5 text-left text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default ToolLandingDetails;
