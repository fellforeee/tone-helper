import React from 'react';
import { FAQ_ITEMS } from '../data/presets';

export const FaqSection: React.FC = () => {
  return (
    <section
      id="faq"
      className="mx-auto max-w-6xl border-t border-slate-200 px-4 py-12 sm:px-6"
    >
      <div className="mb-8 max-w-2xl">
        <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
          Frequently Asked Questions
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          How Korean speech levels, fact preservation, and prompt comparisons work.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
        {FAQ_ITEMS.map((item, index) => (
          <div key={index}>
            <h3 className="text-sm font-semibold text-slate-900">{item.q}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
