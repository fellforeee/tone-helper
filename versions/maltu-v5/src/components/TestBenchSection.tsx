import { CATEGORY_KO, TEST_TITLE_KO, UiText } from '../i18n';
import React, { useState } from 'react';
import { Check, Copy, Download, Play, RotateCcw } from 'lucide-react';
import { TEST_CASES } from '../data/presets';
import { DevlogEntry, TestCaseItem } from '../types/rewrite';

interface TestBenchSectionProps {
  onSelectTestCase: (tc: TestCaseItem) => void;
  devlog: Record<string, DevlogEntry>;
  onUpdateDevlog: (
    caseId: string,
    patch: Partial<Omit<DevlogEntry, 'caseId'>>
  ) => void;
  onResetDevlog: () => void;
  showDevTools: boolean;
  t: UiText;
  uiLang: 'en' | 'ko';
}

export const TestBenchSection: React.FC<TestBenchSectionProps> = ({
  onSelectTestCase,
  devlog,
  onUpdateDevlog,
  onResetDevlog,
  showDevTools,
  t,
  uiLang,
}) => {
  const [filter, setFilter] = useState<'all' | 'ko' | 'foreign'>('all');
  const [copiedMd, setCopiedMd] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const filteredCases = TEST_CASES.filter((tc) => {
    if (filter === 'ko') return tc.category === 'Korean Mad to Normal';
    if (filter === 'foreign') return tc.category === 'Foreign Draft to Korean';
    return true;
  });

  const buildMarkdownReport = () => {
    const rows = TEST_CASES.map((tc) => {
      const entry = devlog[tc.id];
      const base = entry?.baselineScore ?? '-';
      const guided = entry?.guidedScore ?? '-';
      const notes = (entry?.notes || '').replace(/\|/g, '\\|').trim() || '-';
      return `| #${tc.number} ${tc.title} | ${tc.category} | ${base}/5 | ${guided}/5 | ${notes} |`;
    }).join('\n');

    return `# Evaluation Log (DEVLOG)\n\n| Test Case | Category | Baseline Score | Guided Studio Score | Observations |\n| --- | --- | --- | --- | --- |\n${rows}\n`;
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownReport());
      setCopiedMd(true);
      window.setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownloadMarkdown = () => {
    const content = buildMarkdownReport();
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'DEVLOG.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* 10 Test Cases */}
      <section
        id="test-cases"
        className="mx-auto max-w-6xl border-t border-slate-200 px-4 py-12 sm:px-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
              {showDevTools ? '10 Standard Test Cases' : t.examplesTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {showDevTools
                ? 'Run the same 10 messages across Simple Prompt (Baseline) and Guided Studio to spot speech-level errors or invented facts.'
                : t.examplesSub}
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter test cases"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.filterAll}
            </button>
            <button
              type="button"
              onClick={() => setFilter('ko')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'ko'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.filterKo}
            </button>
            <button
              type="button"
              onClick={() => setFilter('foreign')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === 'foreign'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.filterForeign}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredCases.map((tc) => (
            <div
              key={tc.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono font-semibold text-slate-700 tabular-nums">
                      {String(tc.number).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{uiLang === 'ko' ? CATEGORY_KO[tc.category] ?? tc.category : tc.category}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTestCase(tc)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 hover:border-blue-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="h-3 w-3" aria-hidden="true" />
                    {t.load}
                  </button>
                </div>

                <h3 className="mt-2 text-sm font-semibold text-slate-900">
                  {uiLang === 'ko' ? TEST_TITLE_KO[tc.title] ?? tc.title : tc.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {tc.message}
                </p>
              </div>

              {/* "Check" is a testing hint, so only in dev mode */}
              {showDevTools && (
                <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">Check: </span>
                  {tc.watchFor}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Evaluation Log (DEVLOG): scoring is for me (the developer), so only in dev mode */}
      {showDevTools && (
      <section
        id="devlog"
        className="mx-auto max-w-6xl border-t border-slate-200 px-4 py-12 sm:px-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
              Trial &amp; Error Evaluation Log
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Score Baseline vs. Guided Studio outputs from 1 to 5 and record what went wrong. Saved locally in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedMd ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied Markdown</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy DEVLOG.md</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export .md</span>
            </button>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Log</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onResetDevlog();
                    setConfirmReset(false);
                  }}
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Test Case</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">
                  Baseline (1–5)
                </th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">
                  Guided (1–5)
                </th>
                <th className="px-4 py-3 font-semibold">
                  What went wrong / notes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {TEST_CASES.map((tc) => {
                const entry = devlog[tc.id] ?? {
                  caseId: tc.id,
                  baselineScore: null,
                  guidedScore: null,
                  notes: '',
                };
                return (
                  <tr key={tc.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 align-middle whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectTestCase(tc)}
                        className="text-left font-medium text-slate-900 hover:text-blue-700 hover:underline cursor-pointer"
                      >
                        <span className="font-mono text-slate-400 mr-2 tabular-nums">
                          #{String(tc.number).padStart(2, '0')}
                        </span>
                        {tc.title}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 align-middle">
                      <select
                        aria-label={`Baseline score for ${tc.title}`}
                        value={entry.baselineScore ?? ''}
                        onChange={(e) =>
                          onUpdateDevlog(tc.id, {
                            baselineScore: e.target.value
                              ? Number(e.target.value)
                              : null,
                          })
                        }
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-mono tabular-nums text-slate-800 focus:border-blue-600 focus:outline-none"
                      >
                        <option value="">—</option>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n} / 5
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2.5 align-middle">
                      <select
                        aria-label={`Guided score for ${tc.title}`}
                        value={entry.guidedScore ?? ''}
                        onChange={(e) =>
                          onUpdateDevlog(tc.id, {
                            guidedScore: e.target.value
                              ? Number(e.target.value)
                              : null,
                          })
                        }
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-mono tabular-nums text-slate-800 focus:border-blue-600 focus:outline-none"
                      >
                        <option value="">—</option>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n} / 5
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2.5 align-middle min-w-[260px]">
                      <input
                        type="text"
                        value={entry.notes}
                        onChange={(e) =>
                          onUpdateDevlog(tc.id, { notes: e.target.value })
                        }
                        placeholder="e.g., Baseline used 반말 or added fake apology..."
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      )}
    </>
  );
};
