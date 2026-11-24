import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FaqItem {
  question: string;
  answer: string;
}

interface SeoSectionProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  faqs: FaqItem[];
}

export const SeoSection: React.FC<SeoSectionProps> = ({
  title,
  subtitle,
  children,
  faqs,
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="mt-10 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
      <div className="max-w-3xl">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            {subtitle}
          </p>
        )}

        <div className="mt-6 space-y-4 text-[15px] sm:text-base text-slate-700 leading-relaxed">
          {children}
        </div>
      </div>

      <div className="mt-10 pt-8 border-t border-slate-200 max-w-3xl">
        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          Frequently Asked Questions
        </h3>
        <div className="mt-4 divide-y divide-slate-200 border border-slate-200 rounded-lg">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={faq.question} className="bg-white first:rounded-t-lg last:rounded-b-lg">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-semibold text-slate-900 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
