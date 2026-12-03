// MalTu v1: one text box, one language choice, one button, one answer.
// No recipient, tone, purpose, 3 versions or explanations yet. Those come in later versions.
import { useState } from 'react';

export default function App() {
  const [message, setMessage] = useState('');
  const [language, setLanguage] = useState<'ko' | 'en'>('ko');
  const [result, setResult] = useState('');
  const [meta, setMeta] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const rewrite = async () => {
    setLoading(true);
    setError('');
    setResult('');
    setMeta('');
    try {
      const res = await fetch('/api/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, language }),
      });
      // If the server isn't running, we get the HTML page back instead of JSON.
      const raw = await res.text();
      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error(
          `The server did not answer (got ${raw.trim().startsWith('<') ? 'an HTML page' : 'unreadable data'} instead of JSON, HTTP ${res.status}). ` +
            'server.ts is probably not running: check it and restart the app.'
        );
      }
      if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
      setResult(data.result);
      // Shown on purpose, so every screenshot says which version made it.
      setMeta(`prompt ${data.promptVersion} · "${data.promptSent}"`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-center text-3xl font-bold sm:text-4xl">MalTu</h1>
        <p className="mt-2 mb-8 text-center text-slate-500">
          Write how you really feel. Get a polite message you can send.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-2 flex justify-between text-xs uppercase tracking-wide text-slate-500">
              <span>Your message</span>
              <span>{message.length}/1500</span>
            </div>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={1500}
              placeholder="e.g. 팀장님 왜 또 주말에 일 시켜요? 저 벌써 3주 연속이에요."
              className="h-52 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3"
            />
            <label className="mt-4 mb-1 block text-xs uppercase tracking-wide text-slate-500">
              Output language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'ko' | 'en')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5"
            >
              <option value="ko">Korean</option>
              <option value="en">English</option>
            </select>
            <button
              onClick={rewrite}
              disabled={loading || !message.trim()}
              className="mt-4 w-full rounded-xl bg-slate-900 py-3.5 font-semibold text-white disabled:opacity-50"
            >
              {loading ? 'Rewriting…' : 'Rewrite'}
            </button>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-2 text-xs uppercase tracking-wide text-slate-500">Rewritten</div>
            {error ? (
              <p className="text-red-600">Error: {error}</p>
            ) : (
              <p className="min-h-52 whitespace-pre-wrap leading-relaxed">{result}</p>
            )}
            {meta && <p className="mt-3 text-xs text-slate-400">{meta}</p>}
          </section>
        </div>
      </main>
    </div>
  );
}
