import React, { useState } from 'react';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
import { UiText } from '../i18n';

// User feedback. Saved only in this browser (localStorage), never sent by the app.
// To collect feedback from other people, make a Google Form and put its link here:
export const FEEDBACK_FORM_URL = '';

export interface FeedbackEntry {
  time: string;
  source: 'rewrite' | 'learn';
  rating: 'good' | 'bad';
  best?: string;
  comment: string;
  settings: Record<string, string>;
}

interface Props {
  t: UiText;
  source: 'rewrite' | 'learn';
  settings: Record<string, string>;
  bestOptions?: { id: string; label: string }[];
  onSave: (entry: FeedbackEntry) => void;
}

export const FeedbackBox: React.FC<Props> = ({ t, source, settings, bestOptions, onSave }) => {
  const [rating, setRating] = useState<'good' | 'bad' | null>(null);
  const [best, setBest] = useState('');
  const [comment, setComment] = useState('');
  const [saved, setSaved] = useState(false);

  if (saved) {
    return (
      <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        {t.fbThanks}
        {FEEDBACK_FORM_URL && (
          <a href={FEEDBACK_FORM_URL} target="_blank" rel="noreferrer" className="ml-2 font-semibold underline">
            {t.fbForm}
          </a>
        )}
      </div>
    );
  }

  const choice = (on: boolean) =>
    `inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
      on ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
    }`;

  return (
    <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-semibold text-slate-800">{source === 'learn' ? t.fbLearnTitle : t.fbTitle}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className={choice(rating === 'good')} onClick={() => setRating('good')} aria-pressed={rating === 'good'}>
          <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" /> {t.fbGood}
        </button>
        <button type="button" className={choice(rating === 'bad')} onClick={() => setRating('bad')} aria-pressed={rating === 'bad'}>
          <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" /> {t.fbBad}
        </button>
      </div>

      {rating && (
        <>
          {bestOptions && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-slate-600">{t.fbBest}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {bestOptions.concat([{ id: 'none', label: t.fbNone }]).map((o) => (
                  <button key={o.id} type="button" className={choice(best === o.id)} onClick={() => setBest(o.id)}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={2}
            maxLength={500}
            placeholder={source === 'learn' ? t.fbLearnPh : t.fbPh}
            className="mt-3 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="button"
            onClick={() => {
              onSave({ time: new Date().toISOString(), source, rating, best: best || undefined, comment: comment.trim(), settings });
              setSaved(true);
            }}
            className="mt-2 rounded-md bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 cursor-pointer"
          >
            {t.fbSave}
          </button>
        </>
      )}
    </div>
  );
};

// Developer view (dev mode only): every saved feedback, copyable for the DEVLOG.
export const FeedbackLog: React.FC<{ t: UiText; entries: FeedbackEntry[]; onClear: () => void }> = ({ t, entries, onClear }) => {
  const [copied, setCopied] = useState(false);
  const md = [
    '| Time | Tab | Rating | Best | Settings | Comment |',
    '|---|---|---|---|---|---|',
    ...entries.map(
      (e) =>
        `| ${e.time.slice(0, 16).replace('T', ' ')} | ${e.source} | ${e.rating === 'good' ? '👍' : '👎'} | ${e.best ?? ''} | ${Object.values(e.settings).join(', ')} | ${e.comment.replace(/\|/g, '/').replace(/\n/g, ' ')} |`
    ),
  ].join('\n');
  const good = entries.filter((e) => e.rating === 'good').length;

  return (
    <section className="mx-auto max-w-6xl border-t border-slate-200 px-4 py-10 sm:px-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {t.fbLogTitle} <span className="text-sm font-medium text-slate-500">({entries.length} · 👍 {good} / 👎 {entries.length - good})</span>
          </h2>
          <p className="text-sm text-slate-600">{t.fbLogSub}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={!entries.length}
            onClick={() => {
              navigator.clipboard?.writeText(md).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              });
            }}
            className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            {copied ? t.copied : t.fbLogCopy}
          </button>
          <button
            type="button"
            disabled={!entries.length}
            onClick={onClear}
            className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
          >
            {t.fbLogClear}
          </button>
        </div>
      </div>
      {entries.length === 0 ? (
        <p className="text-sm text-slate-500">{t.fbLogEmpty}</p>
      ) : (
        <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">{md}</pre>
      )}
    </section>
  );
};
