import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Eraser,
  Lightbulb,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  EXPLANATION_LANG_OPTIONS,
  PURPOSE_OPTIONS,
  RECIPIENT_OPTIONS,
  OUTPUT_LANG_OPTIONS,
} from '../data/presets';
import {
  ExplanationLanguage,
  OutputLanguage,
  PromptMode,
  PurposeType,
  RecipientType,
  RewriteResponse,
} from '../types/rewrite';
import { UiText } from '../i18n';

interface RewriterWorkspaceProps {
  message: string;
  onMessageChange: (val: string) => void;
  recipient: RecipientType;
  onRecipientChange: (val: RecipientType) => void;
  purpose: PurposeType;
  onPurposeChange: (val: PurposeType) => void;
  explanationLang: ExplanationLanguage;
  onExplanationLangChange: (val: ExplanationLanguage) => void;
  outputLang: OutputLanguage;
  onOutputLangChange: (val: OutputLanguage) => void;
  promptMode: PromptMode;
  onPromptModeChange: (val: PromptMode) => void;
  showDevTools: boolean;
  t: UiText;
  uiLang: 'en' | 'ko';
  result: RewriteResponse | null;
  isLoading: boolean;
  error: string | null;
  onRewrite: () => void;
  onLoadNextSample: () => void;
  fromCache: boolean; // same message + settings as before: shown again without using the AI
}

// Sentences the AI added that the user never said are highlighted, so nobody promises something by mistake.
function splitAdded(text: string, added: string[]): { text: string; added: boolean }[] {
  const parts: { text: string; added: boolean }[] = [];
  let rest = text;
  while (rest) {
    let best = -1;
    let hit = '';
    for (const a of added) {
      const i = a ? rest.indexOf(a) : -1;
      if (i !== -1 && (best === -1 || i < best)) {
        best = i;
        hit = a;
      }
    }
    if (best === -1) {
      parts.push({ text: rest, added: false });
      break;
    }
    if (best > 0) parts.push({ text: rest.slice(0, best), added: false });
    parts.push({ text: hit, added: true });
    rest = rest.slice(best + hit.length);
  }
  return parts;
}

function removeAdded(text: string, added: string[]): string {
  return added.reduce((t, a) => t.replace(a, ''), text).replace(/[ \t]{2,}/g, ' ').trim();
}

export const RewriterWorkspace: React.FC<RewriterWorkspaceProps> = ({
  message,
  onMessageChange,
  recipient,
  onRecipientChange,
  purpose,
  onPurposeChange,
  explanationLang,
  onExplanationLangChange,
  outputLang,
  onOutputLangChange,
  promptMode,
  onPromptModeChange,
  showDevTools,
  t,
  uiLang,
  result,
  isLoading,
  error,
  onRewrite,
  onLoadNextSample,
  fromCache,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const outputName = outputLang === 'en' ? t.langEnglish : t.langKorean;
  // the baseline prompt is always sent in English, whatever the UI language
  const outputNameEn = outputLang === 'en' ? 'English' : 'Korean';

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // Clipboard fallback omitted if blocked in restricted context
    }
  };

  const selectedRecipientMeta = RECIPIENT_OPTIONS.find((r) => r.id === recipient);

  return (
    <section id="rewriter" className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            {t.heroTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {t.heroSub}
          </p>
        </div>

        <div className="flex flex-col items-start gap-1.5 md:items-end shrink-0">
          {/* mode switch is a developer tool (comparing with the v1 prompt): only with ?dev=1 */}
          {showDevTools && (
          <div
            role="group"
            aria-label="Prompt mode"
            className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1"
          >
            <button
              type="button"
              onClick={() => onPromptModeChange('guided')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                promptMode === 'guided'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.modeGuided}
            </button>
            <button
              type="button"
              onClick={() => onPromptModeChange('baseline')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                promptMode === 'baseline'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.modeSimple}
            </button>
          </div>
          )}
          <span className="text-xs text-slate-500">
            {t.notStored}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        {/* Left Column: Composer & Controls */}
        <div className="lg:col-span-5 flex flex-col rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3 mb-2">
            <label
              htmlFor="message-input"
              className="text-sm font-semibold text-slate-900"
            >
              {t.originalMessage}
            </label>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={onLoadNextSample}
                className="font-medium text-blue-700 hover:text-blue-800 hover:underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.tryAnother}
              </button>
              {message.length > 0 && (
                <button
                  type="button"
                  onClick={() => onMessageChange('')}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.clear}
                </button>
              )}
            </div>
          </div>

          <textarea
            id="message-input"
            rows={5}
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            maxLength={2000}
            placeholder="예: 아 진짜 답답하네;; 보증금 500만원 언제 돌려줄 건데요?&#10;Or: Professor, I have 3 exams this week so can I submit Friday 5pm?"
            className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />

          <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 tabular-nums">
            <span>{t.keepsFacts}</span>
            <span>{message.length} / 2000</span>
          </div>

          {promptMode === 'guided' ? (
            <div className="mt-5 space-y-5 border-t border-slate-100 pt-5">
              {/* Recipient / Speech Level */}
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-slate-800">
                    {t.sendingTo}
                  </span>
                  {selectedRecipientMeta && (
                    <span className="text-xs text-slate-500 truncate">
                      {uiLang === 'ko'
                        ? selectedRecipientMeta.speechLevelHint.split(' · ')[0]
                        : (([ko, en]) => `${en} (${ko})`)(selectedRecipientMeta.speechLevelHint.split(' · '))}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {RECIPIENT_OPTIONS.map((item) => {
                    const active = recipient === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onRecipientChange(item.id)}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                          active
                            ? 'border-blue-600 bg-blue-50/70 text-blue-950 font-semibold'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">{uiLang === 'ko' ? item.ko : item.label}</span>
                        <span
                          className={`shrink-0 ${
                            active ? 'text-blue-700' : 'text-slate-400'
                          }`}
                        >
                          {uiLang === 'ko' ? item.label : item.ko}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Purpose */}
              <div>
                <label
                  htmlFor="purpose-select"
                  className="block text-xs font-semibold text-slate-800 mb-2"
                >
                  {t.purpose}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PURPOSE_OPTIONS.map((item) => {
                    const active = purpose === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onPurposeChange(item.id)}
                        className={`rounded-md border px-2.5 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'border-blue-600 bg-blue-50/70 text-blue-950 font-semibold'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {uiLang === 'ko' ? item.ko : `${item.ko} · ${item.en}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* v3: Output language (v2 could only write Korean) */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">
                  {t.rewriteIn}
                </span>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                  {OUTPUT_LANG_OPTIONS.map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => onOutputLangChange(lang.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        outputLang === lang.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Explanation / Back-translation Language */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-xs font-semibold text-slate-800 whitespace-nowrap">
                  {t.backTranslation}
                </span>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                  {EXPLANATION_LANG_OPTIONS.map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => onExplanationLangChange(lang.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        explanationLang === lang.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-5 border-t border-slate-100 pt-5">
              <p className="text-xs font-semibold text-slate-800">
                {t.baselineTitle}
              </p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {t.baselineDesc}
              </p>
              <pre className="mt-2.5 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-700 whitespace-pre-wrap">
                {`Make this message polite in ${outputNameEn}: ${message.trim() || '{your message}'}`}
              </pre>
            </div>
          )}

          <div className="mt-auto pt-6">
            <button
              type="button"
              disabled={isLoading || !message.trim()}
              onClick={onRewrite}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors whitespace-nowrap cursor-pointer"
            >
              {isLoading ? (
                <span>{t.rewriting(outputName)}</span>
              ) : (
                <>
                  <span>
                    {promptMode === 'guided'
                      ? t.rewriteButton(outputName)
                      : t.runBaseline}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Output Panel */}
        <div className="lg:col-span-7 flex flex-col rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">{t.rewriteFailed}</p>
                <p className="mt-0.5 text-xs text-red-800">{error}</p>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-4 w-56 rounded bg-slate-200" />
              <div className="space-y-2 border-t border-slate-100 pt-5">
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="h-14 w-full rounded bg-slate-100" />
                <div className="h-3 w-3/4 rounded bg-slate-100" />
              </div>
              <div className="space-y-2 border-t border-slate-100 pt-5">
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="h-20 w-full rounded bg-slate-100" />
                <div className="h-3 w-4/5 rounded bg-slate-100" />
              </div>
              <div className="space-y-2 border-t border-slate-100 pt-5">
                <div className="h-4 w-28 rounded bg-slate-200" />
                <div className="h-14 w-full rounded bg-slate-100" />
              </div>
            </div>
          ) : !result ? (
            <div className="flex flex-1 flex-col justify-center py-8 text-left">
              <div className="max-w-lg">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>{t.readyToRewrite}</span>
                </div>
                <h2 className="mt-2 font-display text-lg font-semibold text-slate-900">
                  {t.readyTitle}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {t.readyDesc}
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-slate-400 mt-0.5 tabular-nums">
                      01
                    </span>
                    <span>
                      <strong className="font-semibold text-slate-900">부드럽게 (Soft)</strong> — {t.readySoft}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-slate-400 mt-0.5 tabular-nums">
                      02
                    </span>
                    <span>
                      <strong className="font-semibold text-slate-900">기본 (Standard)</strong> — {t.readyStandard}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-slate-400 mt-0.5 tabular-nums">
                      03
                    </span>
                    <span>
                      <strong className="font-semibold text-slate-900">짧게 (Short)</strong> — {t.readyShort}
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          ) : result.mode === 'baseline' ? (
            <div className="flex flex-1 flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">
                    {t.baselineOutput}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t.baselineNote}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('baseline', result.rawOutput)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === 'baseline' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.copy}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-4">
                <div className="text-xs font-medium text-slate-500 mb-1.5">
                  Prompt sent
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-700">
                  {result.promptSent}
                </div>
              </div>

              <div className="mt-5 flex-1">
                <div className="text-xs font-medium text-slate-500 mb-1.5">
                  Model response (observe speech-level or extra-apology issues)
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-900 whitespace-pre-wrap">
                  {result.rawOutput}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pb-4 border-b border-slate-200 text-xs text-slate-600">
                <span className="font-semibold text-slate-900">{result.speechLevelUsed}</span>
                <span aria-hidden="true">·</span>
                <span>{t.input}: {result.detectedInputLanguage}</span>
                {fromCache && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{t.cachedNote}</span>
                )}
              </div>

              {/* Short comment: what sounded wrong and how a native speaker would say it */}
              {(result.overall || result.points.length > 0) && (
                // dropdown, closed by default: most people only want the versions
                <details className="group mt-4 rounded-lg bg-slate-50 p-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                    <span>
                      {t.commentTitle}
                      {result.points.length > 0 && <span className="ml-1 font-normal text-slate-500">({result.points.length})</span>}
                    </span>
                    <ChevronDown className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  {result.overall && <p className="mt-2 text-sm leading-relaxed text-slate-700">{result.overall}</p>}
                  {result.points.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {result.points.map((p, i) => (
                        <li key={i} className="text-sm leading-relaxed">
                          <del className="rounded bg-red-50 px-1 text-red-700 decoration-red-400">{p.from}</del>
                          <span className="mx-1.5 text-slate-400">→</span>
                          {p.to.trim() ? (
                            <ins className="rounded bg-emerald-50 px-1 font-semibold text-emerald-800 no-underline">{p.to}</ins>
                          ) : (
                            <span className="text-xs font-semibold text-slate-500">{t.removed}</span>
                          )}
                          <span className="block text-xs text-slate-600">{p.why}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {result.tip && (
                    <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-slate-700">
                      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
                      <span>{result.tip}</span>
                    </p>
                  )}
                </details>
              )}

              <div className="divide-y divide-slate-200">
                {result.variations.map((v) => {
                  const isCopied = copiedId === v.id;
                  const added = v.added ?? [];
                  return (
                    <div key={v.id} className="py-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-slate-900">{uiLang === 'ko' ? v.labelKo : v.labelEn}</span>
                          <span aria-hidden="true" className="text-slate-300">/</span>
                          <span className="text-slate-500">{uiLang === 'ko' ? v.labelEn : v.labelKo}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {added.length > 0 && (
                            <button
                              type="button"
                              onClick={() => handleCopy(`${v.id}-plain`, removeAdded(v.koreanText, added))}
                              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                            >
                              {copiedId === `${v.id}-plain` ? t.copied : t.copyWithoutAdded}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopy(v.id, v.koreanText)}
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                <span className="text-emerald-700">{t.copied}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{t.copy}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <p className="text-base leading-relaxed font-medium text-slate-900 whitespace-pre-wrap">
                        {splitAdded(v.koreanText, added).map((part, i) =>
                          part.added ? (
                            <mark key={i} className="rounded bg-amber-100 px-0.5 text-slate-900">{part.text}</mark>
                          ) : (
                            <React.Fragment key={i}>{part.text}</React.Fragment>
                          )
                        )}
                      </p>
                      {added.length > 0 && <p className="mt-1.5 text-xs text-amber-700">{t.addedNote}</p>}
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">
                        <span className="font-medium text-slate-500">{t.meaning}</span>
                        {v.backTranslation}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-slate-200 pt-4 space-y-3">
                {result.preservedFacts.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      {t.factsPreserved}
                    </span>
                    {result.preservedFacts.map((fact, idx) => (
                      <React.Fragment key={idx}>
                        {idx > 0 && <span aria-hidden="true" className="text-slate-300">·</span>}
                        <span className="font-mono text-slate-800">{fact}</span>
                      </React.Fragment>
                    ))}
                  </div>
                )}
                {/* v3: AI explanations can be wrong, so say so. */}
                <p className="text-[11px] italic text-slate-400">{t.aiWarning}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
