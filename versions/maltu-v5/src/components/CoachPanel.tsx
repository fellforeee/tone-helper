import React, { useState } from 'react';
import { Check, Copy, PenLine } from 'lucide-react';
import { CoachResult } from '../types/rewrite';
import { UiText } from '../i18n';

// "고칠 부분 보기": which part to change into what, with the reason.
// If the message is too hostile to fix word by word, the AI (or the 50% rule below) suggests a full rewrite instead.
interface Props {
  t: UiText;
  result: CoachResult;
  checkedText: string; // the message when the button was pressed
  message: string; // the message now
  onMessageChange: (text: string) => void;
  onRewriteAll: () => void;
}

export const CoachPanel: React.FC<Props> = ({ t, result, checkedText, message, onMessageChange, onRewriteAll }) => {
  const [applied, setApplied] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  const [usedRewrite, setUsedRewrite] = useState(false);

  // If the parts to change cover more than half of the message, word-by-word fixing makes no sense.
  const changedChars = result.edits.reduce((n, e) => n + e.from.length, 0);
  const tooMuch = checkedText.length > 0 && changedChars / checkedText.length > 0.5;
  const recommendRewrite = result.rewriteRecommended || tooMuch;

  const applyEdits = (idx: number[]) => {
    let next = message;
    const done: number[] = [];
    idx.forEach((i) => {
      const e = result.edits[i];
      if (e && !applied.includes(i) && next.includes(e.from)) {
        next = next.replace(e.from, e.to);
        done.push(i);
      }
    });
    onMessageChange(next);
    setApplied((prev) => prev.concat(done));
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <PenLine className="h-4 w-4 text-blue-700" aria-hidden="true" />
          {t.coachTitle}
        </h2>
        {!recommendRewrite && result.edits.length > 1 && (
          <button
            type="button"
            onClick={() => applyEdits(result.edits.map((_, i) => i))}
            disabled={result.edits.every((e, i) => applied.includes(i) || !message.includes(e.from))}
            className="rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 disabled:opacity-50 cursor-pointer"
          >
            {t.applyAll}
          </button>
        )}
      </div>

      {result.overall && <p className="mt-3 text-sm leading-relaxed text-slate-700">{result.overall}</p>}

      {recommendRewrite && (
        <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-900">{t.rewriteRecTitle}</p>
          <p className="mt-0.5 text-xs text-blue-900/80">{t.rewriteRecDesc}</p>
          {result.rewrite ? (
            <>
              <p className="mt-3 whitespace-pre-wrap rounded-md bg-white p-3 text-sm leading-relaxed text-slate-900">{result.rewrite}</p>
              {result.rewriteMeaning && (
                <p className="mt-1.5 text-xs text-slate-600">
                  {t.meaning}
                  {result.rewriteMeaning}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onMessageChange(result.rewrite);
                    setUsedRewrite(true);
                  }}
                  className="rounded-md bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
                >
                  {t.rewriteRecUse}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(result.rewrite).then(() => {
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  {copied ? t.copied : t.copy}
                </button>
                <button
                  type="button"
                  onClick={onRewriteAll}
                  className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t.rewriteRecMore}
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={onRewriteAll}
              className="mt-3 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
            >
              {t.rewriteRecMore}
            </button>
          )}
        </div>
      )}

      {result.edits.length === 0 && !recommendRewrite ? (
        <p className="mt-4 text-sm text-emerald-700">{t.noEdits}</p>
      ) : result.edits.length > 0 ? (
        <>
          {recommendRewrite && <p className="mt-5 text-xs font-semibold text-slate-700">{t.keyLessons}</p>}
          <ol className="mt-3 space-y-2.5">
            {result.edits.map((e, i) => {
              const isApplied = applied.includes(i);
              const canApply = !isApplied && message.includes(e.from);
              return (
                <li key={i} className="rounded-lg border border-slate-200 p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1 text-sm leading-relaxed">
                      <span className="mr-2 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {t.kinds[e.kind] ?? e.kind}
                      </span>
                      <del className="rounded bg-red-50 px-1 text-red-700 decoration-red-400">{e.from}</del>
                      <span className="mx-1.5 text-slate-400">→</span>
                      {e.to.trim() ? (
                        <ins className="rounded bg-emerald-50 px-1 font-semibold text-emerald-800 no-underline">{e.to}</ins>
                      ) : (
                        <span className="text-xs font-semibold text-slate-500">{t.removeWord}</span>
                      )}
                    </div>
                    {!recommendRewrite && (
                      <button
                        type="button"
                        onClick={() => applyEdits([i])}
                        disabled={!canApply}
                        className="shrink-0 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                      >
                        {isApplied ? t.applied : t.apply}
                      </button>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{e.why}</p>
                </li>
              );
            })}
          </ol>
        </>
      ) : null}

      {message !== checkedText && applied.length === 0 && !usedRewrite && (
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">{t.coachChanged}</p>
      )}
      <p className="mt-4 text-xs text-slate-500">{t.aiWarning}</p>
    </div>
  );
};
