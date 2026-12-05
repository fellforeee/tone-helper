import React from 'react';
import { FAQ_ITEMS } from '../data/presets';
import { FAQ_KO, UiText } from '../i18n';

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
      <div className="mb-8 max-w-2xl">
        <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
          {t.faqTitle}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {t.faqSub}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
        {items.map((item, index) => (
          <div key={index}>
            <h3 className="text-sm font-semibold text-slate-900">{item.q}</h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{item.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
