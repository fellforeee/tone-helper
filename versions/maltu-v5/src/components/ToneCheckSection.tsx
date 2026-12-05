import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Eraser } from 'lucide-react';
import { RECIPIENT_OPTIONS, TEST_CASES } from '../data/presets';
import { checkTone, findFacts } from '../data/toneRules';
import { GuidedRewriteResult, RecipientType } from '../types/rewrite';
import { UiText } from '../i18n';
import { FeedbackBox, FeedbackEntry } from './FeedbackBox';

// Learning tab: no AI. A word-list check marks harsh expressions with the reason,
// and the user fixes the text themselves (the check updates while they type).
interface Props {
  t: UiText;
  uiLang: 'en' | 'ko';
  recipient: RecipientType;
  onRecipientChange: (r: RecipientType) => void;
  onSendToRewriter: (text: string) => void;
  onCompare: (text: string) => Promise<GuidedRewriteResult>;
  onFeedback: (entry: FeedbackEntry) => void;
}

export const ToneCheckSection: React.FC<Props> = ({ t, uiLang, recipient, onRecipientChange, onSendToRewriter, onCompare, onFeedback }) => {
  const [cmp, setCmp] = useState<{ loading: boolean; error: string | null; result: GuidedRewriteResult | null; forText: string }>({
    loading: false,
    error: null,
    result: null,
    forText: '',
  });
  const runCompare = async () => {
    const snapshot = text;
    setCmp({ loading: true, error: null, result: null, forText: snapshot });
    try {
      const result = await onCompare(snapshot);
      setCmp({ loading: false, error: null, result, forText: snapshot });
    } catch (err) {
      setCmp({ loading: false, error: err instanceof Error ? err.message : String(err), result: null, forText: snapshot });
    }
  };
  const [text, setText] = useState('');
  const firstCount = useRef<number | null>(null);
  const [sampleIdx, setSampleIdx] = useState(-1);

  const findings = useMemo(() => checkTone(text, recipient), [text, recipient]);
  const facts = useMemo(() => findFacts(text), [text]);
  if (!text.trim()) firstCount.current = null;
  else if (firstCount.current === null && findings.length) firstCount.current = findings.length;

  const loadSample = () => {
    const koCases = TEST_CASES.filter((c) => c.category === 'Korean Mad to Normal');
    const next = (sampleIdx + 1) % koCases.length;
    setSampleIdx(next);
    firstCount.current = null;
    setText(koCases[next].message);
    onRecipientChange(koCases[next].recipient);
  };

  // text with <mark> around each finding
  const marked: React.ReactNode[] = [];
  let pos = 0;
  findings.forEach((f, i) => {
    marked.push(text.slice(pos, f.start));
    marked.push(
      <mark
        key={i}
        className={`rounded px-0.5 text-inherit ${f.rule.level === 'danger' ? 'bg-red-100 shadow-[inset_0_-2px_0_#dc2626]' : 'bg-amber-100 shadow-[inset_0_-2px_0_#d97706]'}`}
      >
        {text.slice(f.start, f.end)}
      </mark>
    );
    pos = f.end;
  });
  marked.push(text.slice(pos));

  const hasDanger = findings.some((f) => f.rule.level === 'danger');

  return (
    <section id="learn" className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6">
      <div className="mb-6 max-w-3xl">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{t.learnTitle}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.learnSub}</p>
        <ol className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
          {t.learnSteps.map((s, i) => (
            <li key={i} className="rounded-full border border-slate-200 bg-white px-3 py-1">
              <span className="mr-1 font-semibold text-blue-700">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* left: input */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label htmlFor="learn-text" className="text-sm font-semibold text-slate-800">
              {t.originalMessage}
            </label>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <button type="button" onClick={loadSample} className="text-blue-700 hover:text-blue-800 cursor-pointer">
                {t.tryAnother}
              </button>
              <button type="button" onClick={() => setText('')} className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-700 cursor-pointer">
                <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                {t.clear}
              </button>
            </div>
          </div>
          <textarea
            id="learn-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={6}
            maxLength={2000}
            placeholder={t.learnPh}
            className="w-full resize-y rounded-lg border border-slate-200 p-3 text-sm leading-relaxed focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />

          <p className="mb-2 mt-5 text-sm font-semibold text-slate-800">{t.learnRecipient}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {RECIPIENT_OPTIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onRecipientChange(r.id)}
                className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                  recipient === r.id ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                {uiLang === 'ko' ? r.ko : r.label}
              </button>
            ))}
          </div>

          <p className="mt-6 text-xs text-slate-500">{t.learnCompareHint}</p>
          <button
            type="button"
            disabled={!text.trim() || cmp.loading}
            onClick={runCompare}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300 cursor-pointer"
          >
            {cmp.loading ? t.learnComparing : t.learnCompare}
            {!cmp.loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
          </button>
          <button
            type="button"
            disabled={!text.trim()}
            onClick={() => onSendToRewriter(text)}
            className="mt-2 text-center text-xs font-semibold text-slate-500 hover:text-slate-700 disabled:opacity-50 cursor-pointer"
          >
            {t.learnSend}
          </button>
        </div>

        {/* right: check result */}
        <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs" aria-live="polite">
          {!text.trim() ? (
            <p className="m-auto max-w-sm py-16 text-center text-sm text-slate-500">{t.learnSub}</p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 text-sm">
                <span className="flex items-center gap-2 font-semibold text-slate-900">
                  <span className={`h-2.5 w-2.5 rounded-full ${findings.length === 0 ? 'bg-emerald-500' : hasDanger ? 'bg-red-500' : 'bg-amber-500'}`} />
                  {findings.length ? t.learnFound(findings.length) : t.learnClean}
                </span>
                {firstCount.current !== null && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
                    {t.learnProgress(firstCount.current, findings.length)}
                  </span>
                )}
              </div>

              {findings.length === 0 ? (
                <p className="mt-4 flex items-start gap-2 whitespace-pre-wrap rounded-lg bg-emerald-50 p-3 text-sm leading-relaxed text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {text}
                </p>
              ) : (
                <>
                  <p className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-800">{marked}</p>
                  <ul className="mt-4 space-y-2.5">
                    {findings.map((f, i) => (
                      <li key={i} className="text-sm leading-relaxed text-slate-700">
                        <span
                          className={`mr-1.5 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            f.rule.level === 'danger' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {f.rule.level === 'danger' ? t.lvlDanger : t.lvlWarn}
                        </span>
                        <strong className="font-semibold text-slate-900">“{f.str}”</strong> {f.rule[uiLang]}
                        {f.rule.fix && (
                          <span className="text-slate-500">
                            {' '}
                            {t.suggest}
                            {f.rule.fix[uiLang]}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {facts.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-semibold text-slate-700">{t.factsTitle}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {facts.map((v) => (
                      <span key={v} className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs text-blue-800">
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <p className="mt-5 text-xs text-slate-500">{t.learnLimit}</p>

              <FeedbackBox key={recipient} t={t} source="learn" settings={{ recipient }} onSave={onFeedback} />
            </>
          )}
        </div>
      </div>

      {(cmp.result || cmp.error) && (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-xs" aria-live="polite">
          {cmp.error ? (
            <p className="text-sm text-red-700">
              <strong className="font-semibold">{t.rewriteFailed}</strong> {cmp.error}
            </p>
          ) : cmp.result ? (
            <>
              {text !== cmp.forText && <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">{t.learnChanged}</p>}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-slate-600">{t.learnMine}</p>
                  <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm leading-relaxed text-slate-800">{cmp.forText}</p>
                </div>
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-blue-700">{t.learnAi}</p>
                  {(() => {
                    const v = cmp.result.variations.find((x) => x.id === 'full') ?? cmp.result.variations[0];
                    return (
                      <>
                        <p className="whitespace-pre-wrap rounded-lg bg-blue-50 p-3 text-sm leading-relaxed text-slate-800">{v?.koreanText}</p>
                        {v?.backTranslation && (
                          <p className="mt-1.5 text-xs text-slate-500">
                            {t.meaning}
                            {v.backTranslation}
                          </p>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
              {cmp.result.whyBullets?.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-slate-700">{t.whyChanged}</p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-slate-700">
                    {cmp.result.whyBullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-slate-500">{t.aiWarning}</p>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}
    </section>
  );
};
