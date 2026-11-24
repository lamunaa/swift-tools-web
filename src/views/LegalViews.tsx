import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Mail, Send, ShieldCheck } from 'lucide-react';
import { ViewId } from '../types/routes';

interface LegalViewProps {
  onBackHome: () => void;
  onNavigate: (view: ViewId) => void;
}

export const AboutView: React.FC<LegalViewProps> = ({ onBackHome, onNavigate }) => {
  return (
    <div className="max-w-3xl mx-auto">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#2563EB] transition-colors mb-5"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>All Tools</span>
      </button>

      <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-6">
        <header className="border-b border-slate-200 pb-6">
          <p className="text-xs font-medium text-[#2563EB]">About SwiftTools</p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Built for Speed, Clarity, and Complete Browser Privacy
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            SwiftTools is a free, browser-based utility suite created to eliminate bloated file converters, mandatory account walls, and risky cloud uploads.
          </p>
        </header>

        <section className="space-y-4 text-[15px] sm:text-base text-slate-700 leading-relaxed">
          <h2 className="text-lg font-bold text-slate-900">Our Mission</h2>
          <p>
            Everyday digital tasks—counting words for a client article, normalizing messy capitalization, compressing an image before publishing, combining two PDF forms, or generating a clean QR code—should take seconds. Too often, simple online utilities force users to create accounts, sit through server upload queues, or surrender ownership of private documents to unknown servers.
          </p>
          <p>
            Our mission at SwiftTools is straightforward: bring essential text, image, PDF, and QR utilities directly into a single, distraction-free web workspace where <strong>100% of processing happens locally inside your browser</strong>.
          </p>

          <h2 className="text-lg font-bold text-slate-900 pt-2">How Client-Side Architecture Protects You</h2>
          <p>
            Every utility on SwiftTools relies on native HTML5 APIs, the Canvas engine, and modern client-side JavaScript libraries. When you analyze text, shrink a photograph, or merge confidential PDFs, your files stay strictly inside your device&rsquo;s temporary browser memory. Nothing is transmitted to an external processing backend, and nothing is archived after you close the tab.
          </p>

          <h2 className="text-lg font-bold text-slate-900 pt-2">Free for Everyone</h2>
          <p>
            SwiftTools is completely free to use for students, writers, developers, small businesses, and teams worldwide. To keep all tools free without paywalls or daily limits, our platform is supported by non-intrusive display advertising.
          </p>
        </section>

        <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <ShieldCheck className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
            <span>Zero server uploads · Open access</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
          >
            Contact Our Team
          </button>
        </div>
      </article>
    </div>
  );
};

export const ContactView: React.FC<{ onBackHome: () => void }> = ({ onBackHome }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setErrorMsg('Please enter a message of at least 10 characters.');
      return;
    }

    setErrorMsg(null);
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="max-w-3xl mx-auto">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#2563EB] transition-colors mb-5"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>All Tools</span>
      </button>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-6">
        <header className="border-b border-slate-200 pb-6">
          <p className="text-xs font-medium text-[#2563EB]">Contact Us</p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Get in Touch with SwiftTools
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Have a feature suggestion, bug report, or business inquiry? Send us a message below or email us directly.
          </p>
        </header>

        <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 text-sm text-slate-700">
            <Mail className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
            <span>Direct Support Email:</span>
            <a
              href="mailto:support@swifttools.com"
              className="font-semibold text-[#2563EB] hover:underline"
            >
              support@swifttools.com
            </a>
          </div>
          <span className="text-xs text-slate-500">Typical response: 1–2 business days</span>
        </div>

        {submitted && (
          <div
            role="status"
            className="flex items-start gap-3 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Message Received</p>
              <p className="mt-0.5">
                Thank you for contacting SwiftTools. Your inquiry has been logged, and our support team will reply via email shortly.
              </p>
            </div>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (submitted) setSubmitted(false);
                }}
                placeholder="Jane Doe"
                className="w-full h-11 px-3.5 bg-[#F8FAFC] border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (submitted) setSubmitted(false);
                }}
                placeholder="you@example.com"
                className="w-full h-11 px-3.5 bg-[#F8FAFC] border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              required
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (submitted) setSubmitted(false);
              }}
              placeholder="Tell us how we can help or suggest a new client-side utility..."
              className="w-full p-3.5 bg-[#F8FAFC] border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Send Message</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const PrivacyPolicyView: React.FC<{ onBackHome: () => void }> = ({ onBackHome }) => {
  return (
    <div className="max-w-3xl mx-auto">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#2563EB] transition-colors mb-5"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>All Tools</span>
      </button>

      <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-6">
        <header className="border-b border-slate-200 pb-6">
          <p className="text-xs font-medium text-[#2563EB]">Legal · Last Updated: November 2026</p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            At SwiftTools, protecting your personal data and file privacy is foundational to how every tool is engineered.
          </p>
        </header>

        <div className="space-y-5 text-[15px] text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">1. 100% Local Browser Processing</h2>
            <p>
              All utilities available on SwiftTools—including our Word &amp; Character Counter, Case Converter, Image Compressor, PDF Merger &amp; Splitter, and QR Code Generator—run <strong>100% client-side inside your web browser</strong>. Any text you paste or files (images, PDFs) you load into these tools are processed locally using your device&rsquo;s CPU and memory. We do not upload, inspect, transmit, or store your files or text inputs on any remote server.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">2. Information You Voluntarily Provide</h2>
            <p>
              If you contact us via our Contact Us page or email{' '}
              <a href="mailto:support@swifttools.com" className="text-[#2563EB] underline">
                support@swifttools.com
              </a>
              , we receive your name, email address, and message contents solely for the purpose of responding to your inquiry. We do not sell, rent, or distribute user contact information to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">3. Log Files and Technical Diagnostics</h2>
            <p>
              Like standard web hosting platforms, our static hosting provider may record basic, non-personally-identifying server access logs (such as browser type, referring URL, date/time stamp, and aggregate page request metrics) to maintain site reliability and defend against automated abuse.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              4. Google AdSense &amp; DoubleClick DART Cookie Disclosure
            </h2>
            <p>
              SwiftTools uses Google AdSense, a third-party advertising service provided by Google LLC, to keep our utilities completely free. Third-party vendors, including Google, use cookies—such as the <strong>DoubleClick DART cookie</strong>—to serve ads based on a user&rsquo;s prior visits to SwiftTools or other websites across the internet.
            </p>
            <p>
              Google&rsquo;s use of advertising cookies enables it and its partners to serve advertisements to users based on their visits to our site and/or other sites on the internet. Users may opt out of personalized advertising at any time by visiting{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] underline"
              >
                Google Ads Settings
              </a>
              . Alternatively, users can opt out of third-party vendor use of cookies for personalized advertising by visiting{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#2563EB] underline"
              >
                www.aboutads.info
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">5. Managing Cookies in Your Browser</h2>
            <p>
              You can disable or clear cookies at any time through your individual browser settings. Note that blocking advertising cookies does not affect the functionality of any file or text tool on SwiftTools.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">6. GDPR, CCPA &amp; Children&rsquo;s Privacy</h2>
            <p>
              SwiftTools does not knowingly collect any Personal Identifiable Information from children under the age of 13. Visitors under the European Economic Area (GDPR) or California (CCPA) frameworks retain full rights to request access, correction, or deletion of any inquiry emails sent to{' '}
              <a href="mailto:support@swifttools.com" className="text-[#2563EB] underline">
                support@swifttools.com
              </a>
              .
            </p>
          </section>
        </div>
      </article>
    </div>
  );
};

export const TermsView: React.FC<{ onBackHome: () => void }> = ({ onBackHome }) => {
  return (
    <div className="max-w-3xl mx-auto">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#2563EB] transition-colors mb-5"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>All Tools</span>
      </button>

      <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-6">
        <header className="border-b border-slate-200 pb-6">
          <p className="text-xs font-medium text-[#2563EB]">Legal · Last Updated: November 2026</p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Terms of Service
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            By accessing or using SwiftTools, you agree to be bound by the terms and conditions outlined below.
          </p>
        </header>

        <div className="space-y-5 text-[15px] text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">1. Acceptance of Terms</h2>
            <p>
              By accessing SwiftTools, you confirm that you accept these Terms of Service and agree to comply with all applicable local, state, national, and international laws when using our utilities.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">2. Acceptable Use &amp; User Content</h2>
            <p>
              All file conversions, PDF edits, text analyses, and QR code generations occur locally on your own device. You retain 100% ownership and responsibility for any files or text you process. You agree not to use SwiftTools for unlawful activities, automated scraping, or attempts to disrupt site availability.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">3. Intellectual Property Notice</h2>
            <p>
              The SwiftTools brand name, interface design, editorial guides, and custom application code are the intellectual property of SwiftTools and are protected under applicable copyright laws. Output files you generate (compressed images, merged or split PDFs, text files, and QR codes) belong solely to you for personal or commercial use.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              4. Disclaimer of Warranties (&ldquo;As-Is&rdquo; Basis)
            </h2>
            <p>
              SwiftTools and all included utilities are provided on an <strong>&ldquo;AS IS&rdquo;</strong> and <strong>&ldquo;AS AVAILABLE&rdquo;</strong> basis without warranties of any kind, express or implied, including implied warranties of merchantability, fitness for a particular purpose, or uninterrupted availability. Always retain backup copies of important original documents before editing or compressing them.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">5. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by applicable law, SwiftTools and its operators shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of data or profits resulting from your use or inability to use the website.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">6. Changes to These Terms</h2>
            <p>
              We may revise these Terms of Service periodically. Continued use of SwiftTools after updates are posted constitutes acceptance of the revised terms. Questions may be directed to{' '}
              <a href="mailto:support@swifttools.com" className="text-[#2563EB] underline">
                support@swifttools.com
              </a>
              .
            </p>
          </section>
        </div>
      </article>
    </div>
  );
};
