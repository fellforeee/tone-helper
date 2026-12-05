/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { FaqSection } from './components/FaqSection';
import { Header } from './components/Header';
import { RewriterWorkspace } from './components/RewriterWorkspace';
import { TestBenchSection } from './components/TestBenchSection';
import { ToneCheckSection } from './components/ToneCheckSection';
import { FeedbackBox, FeedbackEntry, FeedbackLog } from './components/FeedbackBox';
import { TEST_CASES } from './data/presets';
import { UI, UiLang } from './i18n';
import {
  DevlogEntry,
  ExplanationLanguage,
  GuidedRewriteResult,
  OutputLanguage,
  PromptMode,
  PurposeType,
  RecipientType,
  RewriteResponse,
  TestCaseItem,
  ToneType,
} from './types/rewrite';

const DEVLOG_STORAGE_KEY = 'maltu_devlog_v1';
const FEEDBACK_STORAGE_KEY = 'maltu_feedback_v1';

export default function App() {
  // v4: the test bench + evaluation log are tools for me (the developer), not for users.
  // They only show with ?dev=1 in the URL, or after clicking the "MalTu" logo 5 times (remembered in this browser).
  const [showDevTools, setShowDevTools] = useState<boolean>(() => {
    if (new URLSearchParams(window.location.search).get('dev') === '1') return true;
    try {
      return localStorage.getItem('maltu_dev') === '1';
    } catch {
      return false;
    }
  });
  const handleToggleDevTools = () => {
    const next = !showDevTools;
    setShowDevTools(next);
    if (!next) setPromptMode('guided'); // leaving dev mode: back to the normal rewriter
    try {
      localStorage.setItem('maltu_dev', next ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  };

  // v5: interface language, remembered in this browser. Korean browsers start in Korean.
  const [uiLang, setUiLang] = useState<UiLang>(() => {
    try {
      const saved = localStorage.getItem('maltu_ui_lang');
      if (saved === 'en' || saved === 'ko') return saved;
    } catch {
      // ignore storage errors
    }
    return navigator.language?.toLowerCase().startsWith('ko') ? 'ko' : 'en';
  });
  const handleUiLangChange = (lang: UiLang) => {
    setUiLang(lang);
    try {
      localStorage.setItem('maltu_ui_lang', lang);
    } catch {
      // ignore storage errors
    }
  };
  const t = UI[uiLang];

  // v4: start empty with "General / Not sure" + neutral tone, so a user can just paste and click.
  const [sampleIndex, setSampleIndex] = useState<number>(-1);
  const [message, setMessage] = useState<string>('');
  const [recipient, setRecipient] = useState<RecipientType>('general');
  const [tone, setTone] = useState<ToneType>('neutral');
  const [purpose, setPurpose] = useState<PurposeType>('general');
  const [explanationLang, setExplanationLang] = useState<ExplanationLanguage>('en');
  const [outputLang, setOutputLang] = useState<OutputLanguage>('ko');
  const [promptMode, setPromptMode] = useState<PromptMode>('guided');

  const [result, setResult] = useState<RewriteResponse | null>(null);
  const [resultId, setResultId] = useState(0); // new id per result, so the feedback box resets

  // Two tabs: quick AI rewrite (most people just want it fast) / fix it yourself and learn (no AI).
  const [tab, setTab] = useState<'rewrite' | 'learn'>('rewrite');
  // Learning tab: ask the AI for its version without leaving the tab, so the user can compare.
  const handleCompare = async (text: string): Promise<GuidedRewriteResult> => {
    const res = await fetch('/api/rewrite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text.trim(), recipient, tone, purpose, explanationLang, outputLang, mode: 'guided' }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
    return data as GuidedRewriteResult;
  };
  const handleSendToRewriter = (text: string) => {
    setMessage(text);
    setResult(null);
    setError(null);
    setTab('rewrite');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // User feedback, saved only in this browser. The developer sees it in dev mode.
  const [feedback, setFeedback] = useState<FeedbackEntry[]>(() => {
    try {
      const saved = localStorage.getItem(FEEDBACK_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as FeedbackEntry[]) : [];
    } catch {
      return [];
    }
  });
  const handleFeedback = (entry: FeedbackEntry) => {
    setFeedback((prev) => {
      const next = [...prev, entry];
      try {
        localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };
  const handleClearFeedback = () => {
    setFeedback([]);
    try {
      localStorage.removeItem(FEEDBACK_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [devlog, setDevlog] = useState<Record<string, DevlogEntry>>(() => {
    try {
      const saved = localStorage.getItem(DEVLOG_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, DevlogEntry>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(DEVLOG_STORAGE_KEY, JSON.stringify(devlog));
    } catch {
      // Ignore storage quota errors
    }
  }, [devlog]);

  const handleLoadSample = (tc: TestCaseItem) => {
    setMessage(tc.message);
    setRecipient(tc.recipient);
    setTone(tc.tone);
    setPurpose(tc.purpose);
    setError(null);
    setTab('rewrite');
    const el = document.getElementById('rewriter');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLoadNextSample = () => {
    const nextIdx = (sampleIndex + 1) % TEST_CASES.length;
    setSampleIndex(nextIdx);
    handleLoadSample(TEST_CASES[nextIdx]);
  };

  const handleRewrite = async () => {
    const trimmed = message.trim();
    if (!trimmed) {
      setError('Please enter a message to rewrite.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          recipient,
          tone,
          purpose,
          explanationLang,
          outputLang,
          mode: promptMode,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Request failed (${res.status})`);
      }

      setResult(data as RewriteResponse);
      setResultId((n) => n + 1);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error
          ? err.message
          : 'Unable to rewrite message right now. Please try again.';
      setError(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateDevlog = (
    caseId: string,
    patch: Partial<Omit<DevlogEntry, 'caseId'>>
  ) => {
    setDevlog((prev) => {
      const existing = prev[caseId] ?? {
        caseId,
        baselineScore: null,
        guidedScore: null,
        notes: '',
      };
      return {
        ...prev,
        [caseId]: {
          ...existing,
          ...patch,
        },
      };
    });
  };

  const handleResetDevlog = () => {
    setDevlog({});
  };

  return (
    <div
      lang={uiLang}
      // v5: Korean should only break lines between words (keep-all), not in the middle of a word
      className={`min-h-screen flex flex-col bg-slate-50 text-slate-900 ${uiLang === 'ko' ? 'break-keep' : ''}`}
    >
      <Header
        onLoadSample={handleLoadNextSample}
        showDevTools={showDevTools}
        onToggleDevTools={handleToggleDevTools}
        t={t}
        uiLang={uiLang}
        onUiLangChange={handleUiLangChange}
      />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <div role="tablist" aria-label="Mode" className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-1.5 sm:inline-grid">
            {(['rewrite', 'learn'] as const).map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`rounded-lg px-4 py-2 text-left transition-colors cursor-pointer ${
                  tab === id ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="block text-sm font-semibold">{id === 'rewrite' ? t.tabQuick : t.tabLearn}</span>
                <span className={`block text-xs ${tab === id ? 'text-slate-300' : 'text-slate-500'}`}>
                  {id === 'rewrite' ? t.tabQuickSub : t.tabLearnSub}
                </span>
              </button>
            ))}
          </div>
        </div>

        {tab === 'learn' ? (
          <ToneCheckSection
            t={t}
            uiLang={uiLang}
            recipient={recipient}
            onRecipientChange={setRecipient}
            onSendToRewriter={handleSendToRewriter}
            onCompare={handleCompare}
            onFeedback={handleFeedback}
          />
        ) : (
        <>
        <RewriterWorkspace
          message={message}
          onMessageChange={setMessage}
          recipient={recipient}
          onRecipientChange={setRecipient}
          tone={tone}
          onToneChange={setTone}
          purpose={purpose}
          onPurposeChange={setPurpose}
          explanationLang={explanationLang}
          onExplanationLangChange={setExplanationLang}
          outputLang={outputLang}
          onOutputLangChange={setOutputLang}
          promptMode={promptMode}
          showDevTools={showDevTools}
          t={t}
          uiLang={uiLang}
          onPromptModeChange={(nextMode) => {
            setPromptMode(nextMode);
            setResult(null);
            setError(null);
          }}
          result={result}
          isLoading={isLoading}
          error={error}
          onRewrite={handleRewrite}
          onLoadNextSample={handleLoadNextSample}
        />

        {result && result.mode === 'guided' && (
          <div className="mx-auto -mt-6 max-w-6xl px-4 pb-10 sm:px-6">
            <FeedbackBox
              key={resultId}
              t={t}
              source="rewrite"
              settings={{ recipient, tone, purpose, outputLang, model: (result as { modelUsed?: string }).modelUsed ?? '' }}
              bestOptions={[
                { id: 'short', label: uiLang === 'ko' ? '짧게' : 'Short' },
                { id: 'full', label: uiLang === 'ko' ? '자세히' : 'Full' },
                { id: 'alternative', label: uiLang === 'ko' ? '다른 표현' : 'Alternative' },
              ]}
              onSave={handleFeedback}
            />
          </div>
        )}
        </>
        )}

        <TestBenchSection
          showDevTools={showDevTools}
          t={t}
          uiLang={uiLang}
          onSelectTestCase={handleLoadSample}
          devlog={devlog}
          onUpdateDevlog={handleUpdateDevlog}
          onResetDevlog={handleResetDevlog}
        />

        {showDevTools && <FeedbackLog t={t} entries={feedback} onClear={handleClearFeedback} />}

        <FaqSection t={t} uiLang={uiLang} showDevTools={showDevTools} />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>MalTu · Korean Message Tone Rewriter · NGUYEN NGOC LINH (2024106121) · YCS1003</span>
          {/* v3: v2 said "never saved on our servers", which hid that messages go to Google Gemini. */}
          <span>{t.footerPrivacy}</span>
        </div>
      </footer>
    </div>
  );
}
