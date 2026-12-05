import React from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/presets';
import { FAQ_KO, UiText } from '../i18n';

// v5: one column, click a question to open it (accordion).
// Two columns looked unbalanced because the legal question is much longer than the others.
export const FaqSection: React.FC<{ t: UiText; uiLang: 'en' | 'ko'; showDevTools: boolean }> = ({
  t,
  uiLang,
  showDevTools,
}) => {
  // the Guided Studio / Simple Prompt question is only shown in dev mode, like the switch itself
  const items = (uiLang === 'ko' ? FAQ_KO : FAQ_ITEMS).filter(
    (item) => showDevTools || !item.q.includes('Simple Prompt'),
  );
  return (
    <section
      id="faq"
      className="mx-auto max-w-6xl border-t border-slate-200 px-4 py-12 sm:px-6"
    >
      <div className="mx-auto max-w-3xl">
        <div className="mb-6">
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
            {t.faqTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {t.faqSub}
          </p>
        </div>

        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {items.map((item, index) => (
            <details key={index} className="group px-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                <span>{item.q}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="whitespace-pre-line pb-5 text-sm leading-relaxed text-slate-600">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
