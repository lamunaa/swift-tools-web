import React, { useState } from 'react';
import { CheckCircle2, Mail, ShieldCheck, Trash2 } from 'lucide-react';
import { CookieChoice, clearPlannerStorage, countSavedPlannerKeys } from '../hooks/usePreferences';
import { TOOLS } from '../data/registry';
import { LegalPageId } from '../types/platform';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { BTN_PRIMARY, BTN_SECONDARY, INPUT_CLS, LABEL_CLS, TEXTAREA_CLS } from '../components/ToolUiPrimitives';

interface LegalCommonProps {
  onNavigateHome: () => void;
  onNavigateLegal?: (pageId: LegalPageId) => void;
}

const LegalShell: React.FC<{
  title: string;
  subtitle?: string;
  onNavigateHome: () => void;
  children: React.ReactNode;
}> = ({ title, subtitle, onNavigateHome, children }) => (
  <div className="max-w-3xl mx-auto">
    <Breadcrumbs
      items={[
        { label: 'Home', href: '/', onClick: onNavigateHome },
        { label: title },
      ]}
    />
    <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-10 space-y-6 text-slate-700 dark:text-slate-300 leading-relaxed">
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">{subtitle}</p>}
      </div>
      {children}
    </article>
  </div>
);

export const AboutView: React.FC<LegalCommonProps> = ({ onNavigateHome, onNavigateLegal }) => (
  <LegalShell
    title="About SwiftTools"
    subtitle="Your all-in-one free online productivity toolkit"
    onNavigateHome={onNavigateHome}
  >
    <p>
      SwiftTools was created around a simple mission: <strong>make everyday digital tasks easier for everyone.</strong> Whether you are a student formatting an essay, a developer debugging JSON, a designer resizing images for social channels, or a small business owner preparing an invoice, you should not have to install heavy software or hand personal files over to opaque remote servers.
    </p>
    <section className="space-y-2.5">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">What We Offer</h2>
      <p>
        SwiftTools brings together <strong>{TOOLS.length} browser-based utilities</strong> organized into six categories: PDF &amp; Document Tools, Image &amp; Design Tools, Text &amp; Writing Tools, Developer Tools, Calculators &amp; Converters, and Productivity &amp; Generators — paired with original educational guides explaining how formats, formulas, and workflows work.
      </p>
    </section>
    <section className="space-y-2.5">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Privacy-First Architecture</h2>
      <p>
        Whenever technically possible, tools execute strictly inside your browser tab using standard web APIs (Canvas 2D, Web Crypto, Intl, FileReader, localStorage) alongside well-known client-side libraries (pdf-lib, pdf.js, qrcode, and jsQR). Files you open for merging, compressing, cropping, hashing, or scanning stay on your device.
      </p>
    </section>
    <section className="space-y-2.5">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Transparency &amp; Accuracy</h2>
      <p>
        We avoid misleading claims. Where browser-based utilities have technical limits—such as raster PDF compression removing selectable text, JWT decoding not verifying cryptographic signatures, or BMI being a general informational estimate—we state those limits plainly right inside the tool page. We also do not label deterministic rule-based features as AI.
      </p>
    </section>
    <div className="p-4 bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg flex items-start gap-3">
      <ShieldCheck className="w-5 h-5 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="text-sm">
        Have a suggestion, correction, or bug report? Reach us anytime on the{' '}
        <a
          href="/contact"
          onClick={(e) => {
            if (onNavigateLegal) {
              e.preventDefault();
              onNavigateLegal('contact');
            }
          }}
          className="text-[#2563EB] dark:text-blue-400 font-semibold hover:underline"
        >
          Contact page
        </a>{' '}
        or email{' '}
        <a href="mailto:swifttools.support@gmail.com" className="text-[#2563EB] dark:text-blue-400 font-semibold hover:underline">
          swifttools.support@gmail.com
        </a>.
      </div>
    </div>
  </LegalShell>
);

export const ContactView: React.FC<LegalCommonProps> = ({ onNavigateHome }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Bug report or technical issue');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!name.trim() || !trimmedEmail || !message.trim()) {
      setError('Please complete your name, email address, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const mailtoHref = `mailto:swifttools.support@gmail.com?subject=${encodeURIComponent(
    `[SwiftTools] ${subject}`
  )}&body=${encodeURIComponent(`From: ${name.trim()} (${email.trim()})\n\n${message.trim()}`)}`;

  return (
    <LegalShell
      title="Contact Us"
      subtitle="Support, bug reports, corrections, privacy inquiries, and tool suggestions"
      onNavigateHome={onNavigateHome}
    >
      <p>
        We welcome feedback on how to make SwiftTools more reliable and useful. You can email us directly at{' '}
        <a
          href="mailto:swifttools.support@gmail.com"
          className="inline-flex items-center gap-1.5 text-[#2563EB] dark:text-blue-400 font-semibold hover:underline"
        >
          <Mail className="w-4 h-4" aria-hidden="true" />
          swifttools.support@gmail.com
        </a>
        , or draft your message below.
      </p>

      {submitted ? (
        <div className="p-5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-sm text-emerald-950 dark:text-emerald-100">
              <div className="font-semibold">Message draft ready</div>
              <p className="mt-1">
                Because SwiftTools operates as a static privacy-first site without a message database, click below to open this pre-filled message in your email client.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={mailtoHref} className={BTN_PRIMARY}>
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Open in Email App</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setName('');
                setEmail('');
                setMessage('');
              }}
              className={BTN_SECONDARY}
            >
              Write Another Message
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 pt-1" noValidate>
          {error && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className={LABEL_CLS}>Your Name</label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label htmlFor="contact-email" className={LABEL_CLS}>Email Address</label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                className={INPUT_CLS}
              />
            </div>
          </div>
          <div>
            <label htmlFor="contact-subject" className={LABEL_CLS}>Topic</label>
            <select
              id="contact-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className={INPUT_CLS}
            >
              <option>Bug report or technical issue</option>
              <option>New tool suggestion</option>
              <option>Guide or formula correction</option>
              <option>Privacy or cookie inquiry</option>
              <option>General feedback</option>
            </select>
          </div>
          <div>
            <label htmlFor="contact-message" className={LABEL_CLS}>Message</label>
            <textarea
              id="contact-message"
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Include the tool URL and browser details if reporting an issue..."
              className={TEXTAREA_CLS}
            />
          </div>
          <button type="submit" className={BTN_PRIMARY}>
            Prepare Email Message
          </button>
        </form>
      )}
    </LegalShell>
  );
};

export const PrivacyPolicyView: React.FC<LegalCommonProps> = ({ onNavigateHome, onNavigateLegal }) => (
  <LegalShell
    title="Privacy Policy"
    subtitle="Last updated: December 2026"
    onNavigateHome={onNavigateHome}
  >
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">1. Local Browser File Processing</h2>
      <p>
        SwiftTools processes your PDFs, images, text inputs, code snippets, QR codes, invoices, receipts, and hashes directly inside your web browser. We do not upload, store, or inspect the contents of files you choose to process. Once you close or refresh the browser tab, processed file buffers are cleared from memory.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">2. Local Storage Preferences</h2>
      <p>
        To make returning visits faster, SwiftTools stores limited non-sensitive data inside your browser’s <code>localStorage</code>—specifically your light/dark theme choice, starred favorite tools, recently visited tool IDs, cookie banner choice, and any items you explicitly create in the Checklist Maker, To-Do List, Daily Planner, or Study Planner. None of this data is transmitted to a SwiftTools server. You can review or clear it on our{' '}
        <a
          href="/cookies"
          onClick={(e) => {
            if (onNavigateLegal) {
              e.preventDefault();
              onNavigateLegal('cookies');
            }
          }}
          className="text-[#2563EB] dark:text-blue-400 underline"
        >
          Cookie Information
        </a>{' '}
        page.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">3. Google AdSense &amp; Third-Party Services</h2>
      <p>
        SwiftTools includes the Google AdSense script (publisher ID <code>ca-pub-1111786131997417</code>) in preparation for potential advertising support. Manual in-page ad slots are currently disabled until advertising approval and serving are active. If Google serves ads on SwiftTools, third-party vendors including Google may use cookies (such as the DoubleClick DART cookie) to serve and measure ads based on prior visits to this or other websites.
      </p>
      <p>
        You may manage or opt out of personalized advertising at{' '}
        <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" className="text-[#2563EB] dark:text-blue-400 underline">
          Google Ads Settings
        </a>
        , or opt out of participating third-party vendor cookies at{' '}
        <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-[#2563EB] dark:text-blue-400 underline">
          www.aboutads.info/choices
        </a>.
      </p>
      <p>
        SwiftTools also loads web typography from <strong>Google Fonts</strong> (<code>fonts.googleapis.com</code> and <code>fonts.gstatic.com</code>). When your browser fetches those font files, Google receives standard technical request information such as your IP address and user-agent string. No SwiftTools analytics tracker is currently installed.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">4. Camera Access (QR Code Scanner)</h2>
      <p>
        Of the {TOOLS.length} utilities on SwiftTools, 95 process files and inputs strictly in memory or local storage without device hardware permissions. The QR Code Scanner supports optional webcam scanning only after you explicitly click to start the camera and grant browser permission. Video frames are decoded locally in memory via JavaScript and are never recorded or uploaded.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">5. Consent Notice &amp; Hosting Logs</h2>
      <p>
        The preference banner displayed on SwiftTools stores your local notice choice only and is <strong>not</strong> a certified Consent Management Platform (CMP). If personalized advertising is enabled for visitors in the EEA, UK, or Switzerland, a Google-certified CMP must be configured through Google AdSense.
      </p>
      <p>
        Our static hosting provider (Cloudflare Pages) may automatically record standard technical request logs (such as IP address, browser type, and requested URL) to maintain security and reliability. For privacy inquiries, email{' '}
        <a href="mailto:swifttools.support@gmail.com" className="text-[#2563EB] dark:text-blue-400 underline">
          swifttools.support@gmail.com
        </a>.
      </p>
    </section>
  </LegalShell>
);

export const TermsView: React.FC<LegalCommonProps> = ({ onNavigateHome }) => (
  <LegalShell
    title="Terms of Service"
    subtitle="Last updated: December 2026"
    onNavigateHome={onNavigateHome}
  >
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">1. Acceptance of Terms</h2>
      <p>
        By accessing or using SwiftTools (https://swiftools-web.pages.dev/), you agree to these Terms of Service. If you disagree with any part, please discontinue using the site.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">2. Acceptable Use</h2>
      <p>
        You may use our free utilities for lawful personal, academic, creative, and commercial tasks. You agree not to disrupt the website, attempt unauthorized access to hosting infrastructure, scrape pages in an abusive manner, or use generated documents for fraudulent purposes.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">3. Ownership of Content &amp; Outputs</h2>
      <p>
        You retain full ownership of all documents, images, text, code, invoices, QR codes, and other outputs you process or create using SwiftTools. Because processing occurs on your device, SwiftTools claims no rights to your content.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">4. Service Provided &ldquo;As Is&rdquo;</h2>
      <p>
        SwiftTools is provided &ldquo;as is&rdquo; without warranties of any kind, express or implied, regarding uninterrupted availability, accuracy for regulated filings, or fitness for a particular purpose. Always keep backups of important source files before modifying them.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">5. Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by applicable law, SwiftTools and its operators shall not be liable for any indirect, incidental, or consequential damages arising from use of the site or reliance on generated outputs.
      </p>
    </section>
  </LegalShell>
);

export const DisclaimerView: React.FC<LegalCommonProps> = ({ onNavigateHome }) => (
  <LegalShell
    title="Disclaimer"
    subtitle="Important accuracy, health, financial, and security notices"
    onNavigateHome={onNavigateHome}
  >
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Calculators &amp; Financial Estimates</h2>
      <p>
        Percentage, discount, sales tax, profit margin, date, average, and unit converters are provided as educational and general estimation aids. Confirm tax rules, invoice legal requirements, and financial totals with a qualified accountant or local authority before official filing.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Health Disclaimer (BMI Calculator)</h2>
      <p>
        The Body Mass Index (BMI) Calculator provides a general population screening estimate only. It does <strong>not</strong> constitute medical advice, diagnosis, or treatment and does not account for muscle mass, bone density, age, sex, ethnicity, or pregnancy. Consult a licensed healthcare professional for personal health guidance.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Security Tools (JWT Decoder, Hashes &amp; Password Checker)</h2>
      <p>
        The JWT Decoder strictly Base64URL-decodes the header and payload so developers can inspect fields locally. It <strong>does not verify the token’s cryptographic signature</strong> and must never be used to trust unverified tokens. The Password Strength Checker estimates entropy locally without checking external breach databases.
      </p>
    </section>
    <section className="space-y-2">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Deterministic Generators &amp; File Backups</h2>
      <p>
        Tools such as the Business Name Generator rely on rule-based word combinations, not AI models. Always verify trademarks and domain availability independently. Before compressing, rotating, cropping, or stripping metadata from important files, keep an untouched backup copy of the original file.
      </p>
    </section>
  </LegalShell>
);

interface CookiesViewProps extends LegalCommonProps {
  cookiePref: CookieChoice;
  onSaveCookiePref: (pref: Exclude<CookieChoice, 'unset'>) => void;
  onResetCookiePref?: () => void;
  favoritesCount: number;
  recentCount: number;
  onClearFavorites: () => void;
  onClearRecent: () => void;
}

export const CookiesView: React.FC<CookiesViewProps> = ({
  onNavigateHome,
  cookiePref,
  onSaveCookiePref,
  onResetCookiePref,
  favoritesCount,
  recentCount,
  onClearFavorites,
  onClearRecent,
}) => {
  const [plannerKeyCount, setPlannerKeyCount] = useState<number>(() => countSavedPlannerKeys());
  const [plannerClearedMsg, setPlannerClearedMsg] = useState(false);

  const handleClearPlannerData = () => {
    clearPlannerStorage();
    setPlannerKeyCount(0);
    setPlannerClearedMsg(true);
  };

  return (
    <LegalShell
      title="Cookie Information"
      subtitle="Browser localStorage keys, third-party ad disclosures, and privacy controls"
      onNavigateHome={onNavigateHome}
    >
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Browser Local Storage Keys</h2>
        <p>SwiftTools stores lightweight preferences strictly on your device using browser <code>localStorage</code>. None of these items are required to use core calculators or converters, and they are never uploaded to a SwiftTools server:</p>
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-lg mt-2">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800">
              <tr>
                <th className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700">Key</th>
                <th className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700">Type</th>
                <th className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <tr>
                <td className="px-4 py-2.5 font-mono text-xs">swifttools_theme_v1</td>
                <td className="px-4 py-2.5 whitespace-nowrap text-xs">Preference</td>
                <td className="px-4 py-2.5">Remembers your light or dark display preference.</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-xs">swifttools_favorites_v1</td>
                <td className="px-4 py-2.5 whitespace-nowrap text-xs">Optional</td>
                <td className="px-4 py-2.5">Stores the IDs of tools you manually starred.</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-xs">swifttools_recent_v1</td>
                <td className="px-4 py-2.5 whitespace-nowrap text-xs">Optional</td>
                <td className="px-4 py-2.5">Stores recently opened tool IDs for quick navigation.</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-xs">swifttools_cookie_pref_v1</td>
                <td className="px-4 py-2.5 whitespace-nowrap text-xs">Preference</td>
                <td className="px-4 py-2.5">Remembers your local notice banner selection.</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-mono text-xs">swifttools_checklist_v1, swifttools_todo_v1, swifttools_daily_planner_v1, swifttools_daily_notes_v1, swifttools_study_subjects_v1</td>
                <td className="px-4 py-2.5 whitespace-nowrap text-xs">User-created</td>
                <td className="px-4 py-2.5">Saves items, notes, and subjects you create inside productivity planner tools strictly on this device.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Third-Party Advertising Cookies &amp; Consent</h2>
        <p>
          In-page AdSense ad slots are currently disabled until advertising approval and serving are active. If Google AdSense serves ads in the future, Google and its partners may place cookies to measure impressions, prevent fraud, and personalize ads where permitted. You can manage ad personalization at{' '}
          <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" className="text-[#2563EB] dark:text-blue-400 underline">
            Google Ads Settings
          </a>.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Note: The SwiftTools preference banner is a simple local notice stored in your browser and is <strong>not</strong> a certified Consent Management Platform (CMP). Regional privacy compliance for personalized ads (such as GDPR in the EEA/UK/Switzerland) requires enabling a Google-certified CMP in AdSense Privacy &amp; Messaging before serving personalized ads.
        </p>
      </section>

      <section className="p-5 bg-[#F8FAFC] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Manage Your Local Data &amp; Preferences</h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Current banner preference: <strong className="text-slate-900 dark:text-white capitalize">{cookiePref}</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onSaveCookiePref('essential')} className={BTN_SECONDARY}>
            Set Essential Only
          </button>
          <button type="button" onClick={() => onSaveCookiePref('accepted')} className={BTN_PRIMARY}>
            Accept All
          </button>
          {onResetCookiePref && (
            <button type="button" onClick={onResetCookiePref} className={BTN_SECONDARY}>
              Reset Notice Choice
            </button>
          )}
        </div>
        <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onClearRecent}
            disabled={recentCount === 0}
            className={BTN_SECONDARY}
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Clear Recent Tools ({recentCount})</span>
          </button>
          <button
            type="button"
            onClick={onClearFavorites}
            disabled={favoritesCount === 0}
            className={BTN_SECONDARY}
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Clear Favorites ({favoritesCount})</span>
          </button>
          <button
            type="button"
            onClick={handleClearPlannerData}
            disabled={plannerKeyCount === 0}
            className={BTN_SECONDARY}
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Clear Planner Data ({plannerKeyCount})</span>
          </button>
        </div>
        {plannerClearedMsg && (
          <p role="status" className="text-xs text-emerald-700 dark:text-emerald-400">
            Local planner and checklist entries have been removed from this browser.
          </p>
        )}
      </section>
    </LegalShell>
  );
};
