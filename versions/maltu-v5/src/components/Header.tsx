import React, { useRef } from 'react';
import { UiLang, UiText } from '../i18n';

interface HeaderProps {
  onLoadSample: () => void;
  showDevTools: boolean;
  onToggleDevTools: () => void;
  t: UiText;
  uiLang: UiLang;
  onUiLangChange: (lang: UiLang) => void;
}

export const Header: React.FC<HeaderProps> = ({ onLoadSample, showDevTools, onToggleDevTools, t, uiLang, onUiLangChange }) => {
  // v4: click the logo 5 times quickly to turn developer tools on/off
  // (the AI Studio preview has no address bar, so ?dev=1 can't be typed there).
  const clicks = useRef<number[]>([]);
  const handleLogoClick = () => {
    const now = Date.now();
    clicks.current = [...clicks.current.filter((t) => now - t < 2000), now];
    if (clicks.current.length >= 5) {
      clicks.current = [];
      onToggleDevTools();
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="#rewriter"
          onClick={handleLogoClick}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          MalTu
          {showDevTools && (
            <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 align-middle text-[10px] font-semibold text-amber-800">
              DEV
            </span>
          )}
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <a
            href="#rewriter"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navRewriter}
          </a>
          <a
            href="#test-cases"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {showDevTools ? t.navTestCases : t.navExamples}
          </a>
          {/* v4: the scoring log is a developer tool, only in dev mode */}
          {showDevTools && (
          <a
            href="#devlog"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navLog}
          </a>
          )}
          <a
            href="#faq"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navFaq}
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {/* v5: interface language */}
          <div
            role="group"
            aria-label="Interface language"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
          >
            {(['en', 'ko'] as UiLang[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onUiLangChange(lang)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  uiLang === lang ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang === 'en' ? 'EN' : '한국어'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onLoadSample}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.loadSample}
          </button>
        </div>
      </div>
    </header>
  );
};
