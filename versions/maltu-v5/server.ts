import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProduction = process.env.NODE_ENV === 'production';

type RecipientKey = 'general' | 'professor' | 'boss' | 'coworker' | 'customer' | 'landlord' | 'peer';
type ToneKey = 'soft' | 'neutral' | 'firm';
type PurposeKey =
  | 'general'
  | 'decline'
  | 'extension'
  | 'apology'
  | 'complaint'
  | 'payment'
  | 'extra_work';
type LangKey = 'en' | 'vi' | 'ko';
type OutputLangKey = 'ko' | 'en'; // v3: output can be Korean or English

const RECIPIENT_DESCRIPTIONS: Record<RecipientKey, string> = {
  general:
    'Someone you are not close to, or the user did not choose (일반). Use standard polite 해요체: safe and respectful for almost anyone, not too stiff, never 반말.',
  professor:
    'University professor or academic advisor (교수님). Use formal deferential Korean (하십시오체 -습니다/-ㅂ니다 or highly respectful 해요체 with formal vocabulary like 여쭙고 싶습니다, 죄송하지만, 감사합니다).',
  boss:
    'Workplace manager, team lead, or senior colleague (직장 상사/선배). Use polished business Korean (해요체 or 하십시오체, appropriate honorifics, clear and respectful workplace phrasing).',
  coworker:
    'Coworker at a similar level (동료). Use soft, friendly but professional 해요체. Not as stiff as with a boss, never 반말.',
  customer:
    'Your customer or client, e.g. you are a freelancer or shop staff (고객님). Use very polite customer-service Korean (하십시오체 or polite 해요체, 고객님, -드리겠습니다) while keeping your conditions (price, deadline, number of revisions) clear.',
  landlord:
    'Landlord, building manager, customer service you contact, or a vendor (집주인/관리인/고객센터/거래처). Use polite, standard 해요체 that stays respectful while holding clear practical boundaries.',
  peer:
    'Close friend, classmate, or peer teammate (친구/동기). Use natural, non-robotic Korean—either relaxed 반말 or polite-friendly 해요체 depending on the requested firmness, removing hostility while keeping it human.',
};

const TONE_DESCRIPTIONS: Record<ToneKey, string> = {
  soft: '부드럽게 (Soft & Gentle): Warm, considerate, using gentle Korean cushion expressions (혹시 괜찮으시다면, 번거로우시겠지만, 양해 부탁드립니다) without sounding insincere.',
  neutral:
    '담백하게 (Neutral & Calm): Direct, composed, zero emotional heat, concise and objective without excessive apologies or fluff.',
  firm: '단호하게 (Firm & Clear): Polite Korean grammar paired with unmistakable boundaries (어렵습니다, 기한 내 확인 부탁드립니다). Remove insults, anger, exclamation marks, or sarcasm, but do NOT weaken the user’s core refusal or demand.',
};

const PURPOSE_DESCRIPTIONS: Record<PurposeKey, string> = {
  general: 'General message tone adjustment (일반 대화/전달).',
  decline: 'Politely declining a request or invitation (거절).',
  extension: 'Requesting a deadline or schedule extension (일정 연장).',
  apology: 'Offering a sincere, proportional apology (사과).',
  complaint: 'Raising a legitimate issue or complaint calmly (불만 제기).',
  payment: 'Requesting payment, settlement, or deposit return (정산/돈 요청).',
  extra_work: 'Declining extra or out-of-scope work professionally (추가 업무 거절).',
};

const OUTPUT_LANGUAGE_NAMES: Record<OutputLangKey, string> = {
  ko: 'Korean',
  en: 'English',
};

const EXPLANATION_LANGUAGE_NAMES: Record<LangKey, string> = {
  en: 'English',
  vi: 'Vietnamese (Tiếng Việt)',
  ko: 'Korean (한국어)',
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your key in the Settings > Secrets panel.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function runWithRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      // 429 = quota used up: waiting a few seconds won't help, so let the caller try another model.
      if (status === 400 || status === 401 || status === 403 || status === 404 || status === 429) {
        throw err;
      }
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

// v3: free tier = about 20 requests per day PER MODEL. If one model is used up (429),
// try the next one (same idea as the class notebooks).
const MODEL_CANDIDATES = [
  'gemini-4-hydrogen',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
];

async function generateWithFallback<T>(
  call: (model: string) => Promise<T>
): Promise<{ response: T; model: string }> {
  let lastError: unknown;
  for (const model of MODEL_CANDIDATES) {
    try {
      const response = await runWithRetry(() => call(model));
      return { response, model };
    } catch (err: unknown) {
      lastError = err;
      const e = err as { status?: number; message?: string };
      // A bad key fails the same way for every model: stop.
      if (e?.status === 401 || e?.status === 403 || /API key not valid/i.test(e?.message ?? '')) {
        throw err;
      }
      console.log(`[${model}] failed (${e?.status ?? '?'}), trying the next model`);
    }
  }
  throw lastError;
}

const guidedResponseSchema = {
  type: Type.OBJECT,
  properties: {
    detectedInputLanguage: {
      type: Type.STRING,
      description: 'Short label of detected input language, e.g. "Korean (informal/angry)", "English", "Vietnamese".',
    },
    speechLevelUsed: {
      type: Type.STRING,
      description: 'Short Korean + English label of the speech level applied, e.g. "하십시오체 · 격식 존댓말 (Formal Deferential)".',
    },
    shortText: {
      type: Type.STRING,
      description: 'Variation 1 (짧게): Concise 1-2 sentence KakaoTalk/SMS-ready message in the output language.',
    },
    shortBackTranslation: {
      type: Type.STRING,
      description: 'Accurate back-translation of shortText into the requested explanation language.',
    },
    fullText: {
      type: Type.STRING,
      description: 'Variation 2 (자세히): Complete message in the output language with appropriate greeting, clear body, and closing.',
    },
    fullBackTranslation: {
      type: Type.STRING,
      description: 'Accurate back-translation of fullText into the requested explanation language.',
    },
    alternativeText: {
      type: Type.STRING,
      description: 'Variation 3 (다른 표현): A genuinely distinct, natural phrasing alternative in the output language.',
    },
    alternativeBackTranslation: {
      type: Type.STRING,
      description: 'Accurate back-translation of alternativeText into the requested explanation language.',
    },
    whyBullets: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 to 4 concise bullet points in the explanation language explaining specific wording, honorifics/politeness, and tone adjustments made.',
    },
    preservedFacts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of exact numbers, dates, times, amounts, or commitments kept verbatim from the original message (empty array if none).',
    },
  },
  required: [
    'detectedInputLanguage',
    'speechLevelUsed',
    'shortText',
    'shortBackTranslation',
    'fullText',
    'fullBackTranslation',
    'alternativeText',
    'alternativeBackTranslation',
    'whyBullets',
    'preservedFacts',
  ],
};

// Learning tab ("coach"): the AI points out WHICH parts to change and INTO WHAT, with the reason.
// It must not rewrite the whole message, so the user still fixes it themselves.
const coachResponseSchema = {
  type: Type.OBJECT,
  properties: {
    edits: {
      type: Type.ARRAY,
      description: 'Specific parts to change, in the order they appear. Empty if the message is already fine.',
      items: {
        type: Type.OBJECT,
        properties: {
          from: { type: Type.STRING, description: 'The exact part of the user message to change, copied character by character.' },
          to: { type: Type.STRING, description: 'What to write instead (only this part, not the whole message).' },
          why: { type: Type.STRING, description: 'One short reason in the explanation language.' },
          kind: { type: Type.STRING, description: 'One of: speech_level, rude, emotion, unclear, grammar, natural' },
        },
        required: ['from', 'to', 'why', 'kind'],
      },
    },
    overall: { type: Type.STRING, description: 'One or two sentences in the explanation language: how the message sounds now, and the main lesson.' },
    rewriteRecommended: { type: Type.BOOLEAN, description: 'true if the message is so hostile or wrong that fixing word by word makes no sense.' },
    rewrite: { type: Type.STRING, description: 'Only when rewriteRecommended is true: one calm full version of the message for this recipient, same language as the message. Otherwise empty.' },
    rewriteMeaning: { type: Type.STRING, description: 'Only when rewrite is given: its meaning in the explanation language. Otherwise empty.' },
  },
  required: ['edits', 'overall', 'rewriteRecommended', 'rewrite', 'rewriteMeaning'],
};

function buildCoachPrompt(recipient: RecipientKey, explanationLanguage: string): string {
  return `You are a friendly Korean writing tutor for foreigners living in Korea.
The user wrote (or already tried to fix) a message for this recipient: ${RECIPIENT_DESCRIPTIONS[recipient]}

Your job is to TEACH. Usually that means small fixes, not a rewrite:
1. Find the specific parts that sound rude, too emotional, too casual for the recipient, unclear, or unnatural.
2. For each part give: "from" = the exact text copied character by character from the user's message (so it can be found and replaced), "to" = what to write instead for ONLY that part, in the same language as the message, "why" = one short reason in ${explanationLanguage}.
3. Never change facts: numbers, dates, times, amounts, names and promises stay exactly the same.
4. Do not add apologies or promises the user did not make.
5. Use the speech level that fits the recipient. Keep the user's real request or refusal.
6. Swear words, insults and threats must always go. For a close friend, the user may still sound annoyed, but the "to" text must not contain swear words, insults or threats either.
7. At most 8 edits, most important first. If the message is already fine, return no edits, rewriteRecommended false, and say so in "overall".
8. If most of the message is hostile (e.g. mostly swearing, insults or threats), or your edits would cover most of it, set rewriteRecommended to true, give ONE calm full version in "rewrite" (same language, right speech level, same facts and same real request) and its meaning in "rewriteMeaning". Then keep only the 2-3 edits that teach the most. Otherwise rewriteRecommended is false and rewrite is empty.
9. "overall": one or two sentences in ${explanationLanguage} about how the message sounds now and the main lesson.`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/rewrite', async (req, res) => {
    try {
      const body = req.body ?? {};
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      const mode = body.mode === 'baseline' ? 'baseline' : body.mode === 'coach' ? 'coach' : 'guided';
      const recipient: RecipientKey =
        body.recipient in RECIPIENT_DESCRIPTIONS ? body.recipient : 'general';
      const tone: ToneKey = body.tone in TONE_DESCRIPTIONS ? body.tone : 'neutral';
      const purpose: PurposeKey =
        body.purpose in PURPOSE_DESCRIPTIONS ? body.purpose : 'general';
      const explanationLang: LangKey =
        body.explanationLang in EXPLANATION_LANGUAGE_NAMES
          ? body.explanationLang
          : 'en';
      const outputLang: OutputLangKey = body.outputLang === 'en' ? 'en' : 'ko';
      const outputLanguage = OUTPUT_LANGUAGE_NAMES[outputLang];

      if (!message) {
        res.status(400).json({ error: 'Please enter a message to rewrite.' });
        return;
      }
      if (message.length > 2000) {
        res
          .status(400)
          .json({ error: 'Message is too long. Please keep it under 2,000 characters.' });
        return;
      }

      const ai = getGeminiClient();

      if (mode === 'coach') {
        const { response, model: modelUsed } = await generateWithFallback((model) =>
          ai.models.generateContent({
            model,
            contents: `Message:\n"""\n${message}\n"""`,
            config: {
              systemInstruction: buildCoachPrompt(recipient, EXPLANATION_LANGUAGE_NAMES[explanationLang]),
              responseMimeType: 'application/json',
              responseSchema: coachResponseSchema,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          })
        );
        const parsed = JSON.parse((response.text ?? '{}').trim()) as {
          edits?: { from: string; to: string; why: string; kind: string }[];
          overall?: string;
          rewriteRecommended?: boolean;
          rewrite?: string;
          rewriteMeaning?: string;
        };
        // keep only edits whose "from" really is in the message (the AI sometimes paraphrases it)
        const edits = (Array.isArray(parsed.edits) ? parsed.edits : []).filter(
          (e) => e && typeof e.from === 'string' && e.from && message.includes(e.from)
        );
        res.json({
          mode: 'coach',
          modelUsed,
          edits,
          overall: parsed.overall ?? '',
          rewriteRecommended: !!parsed.rewriteRecommended,
          rewrite: parsed.rewrite ?? '',
          rewriteMeaning: parsed.rewriteMeaning ?? '',
        });
        return;
      }

      if (mode === 'baseline') {
        const naivePrompt = `Make this message polite in ${outputLanguage}: ${message}`;
        const { response, model: modelUsed } = await generateWithFallback((model) =>
          ai.models.generateContent({
            model,
            contents: naivePrompt,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          })
        );

        const rawOutput = (response.text ?? '').trim();
        res.json({
          mode: 'baseline',
          promptSent: naivePrompt,
          modelUsed,
          rawOutput: rawOutput || 'No response returned by the model.',
        });
        return;
      }

      const targetExplanationLanguage = EXPLANATION_LANGUAGE_NAMES[explanationLang];
      // v3: speech-level rule depends on the output language.
      const speechLevelRule =
        outputLang === 'ko'
          ? `Strictly follow the target recipient's Korean speech level:\n   - ${RECIPIENT_DESCRIPTIONS[recipient]}`
          : `Write natural English with the politeness level that fits this recipient (formal for professors, bosses and customers; friendly-professional for coworkers; casual but kind for friends). Recipient: ${RECIPIENT_DESCRIPTIONS[recipient].split('(')[0].trim()}.`;
      const systemInstruction = `You are a communication specialist helping foreigners in Korea turn angry, blunt, or rough drafts into natural, culturally accurate ${outputLanguage} messages.

STRICT RULES:
1. INPUT TYPES: The user's input may be angry/informal Korean (e.g., 반말, 욕설, 짜증, 공격적인 표현) OR a draft in English, Vietnamese, or another language. Always write all three variations in natural ${outputLanguage}. Plain text only: no Markdown (no **, no >, no bullet points) inside the variations.
2. NEVER INVENT OR ALTER FACTS: Preserve every number, date, deadline, currency amount, percentage, person's name, and concrete commitment from the user's message exactly as stated. Do NOT invent new promises, fake excuses, or extra apologies that contradict the user's intent (unless Purpose is Apology or a brief standard Korean greeting).
3. NO EMOTIONAL LEAKAGE: Remove profanity, sarcasm, passive-aggression, multiple question marks/exclamation marks, and hostility. Keep the user's legitimate boundary or request intact.
4. SPEECH LEVEL / POLITENESS: ${speechLevelRule}
5. TONE: Strictly apply this tone:
   - ${TONE_DESCRIPTIONS[tone]}
6. PURPOSE: Frame the message for this goal:
   - ${PURPOSE_DESCRIPTIONS[purpose]}
7. THREE DISTINCT VARIATIONS:
   - shortText (짧게): Ready-to-send 1–2 sentence KakaoTalk/SMS message.
   - fullText (자세히): Complete message with greeting, clear context, and polite closing.
   - alternativeText (다른 표현): A genuinely different phrasing angle (different sentence structure or framing, not just swapping one word).
8. EXPLANATION LANGUAGE: Write shortBackTranslation, fullBackTranslation, alternativeBackTranslation, and every item in whyBullets in ${targetExplanationLanguage}. If the output is Korean, keep Korean terms quoted in Hangul inside whyBullets so the user learns why specific words or endings changed. If the output language and the explanation language are the same, the back-translation can simply restate the meaning in plain words.`;

      const { response, model: modelUsed } = await generateWithFallback((model) =>
        ai.models.generateContent({
          model,
          contents: `Rewrite this original message according to the rules:\n\n"""\n${message}\n"""`,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: guidedResponseSchema,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as {
        detectedInputLanguage: string;
        speechLevelUsed: string;
        shortText: string;
        shortBackTranslation: string;
        fullText: string;
        fullBackTranslation: string;
        alternativeText: string;
        alternativeBackTranslation: string;
        whyBullets: string[];
        preservedFacts: string[];
      };

      res.json({
        mode: 'guided',
        detectedInputLanguage: parsed.detectedInputLanguage,
        speechLevelUsed: parsed.speechLevelUsed,
        variations: [
          {
            id: 'short',
            labelKo: '짧게',
            labelEn: 'Short',
            koreanText: parsed.shortText, // field name kept so the UI doesn't change; it can be English since v3
            backTranslation: parsed.shortBackTranslation,
          },
          {
            id: 'full',
            labelKo: '자세히',
            labelEn: 'Full',
            koreanText: parsed.fullText,
            backTranslation: parsed.fullBackTranslation,
          },
          {
            id: 'alternative',
            labelKo: '다른 표현',
            labelEn: 'Alternative',
            koreanText: parsed.alternativeText,
            backTranslation: parsed.alternativeBackTranslation,
          },
        ],
        modelUsed,
        whyBullets: Array.isArray(parsed.whyBullets) ? parsed.whyBullets : [],
        preservedFacts: Array.isArray(parsed.preservedFacts) ? parsed.preservedFacts : [],
      });
    } catch (err: unknown) {
      const apiErr = err as { status?: number; message?: string };
      const status = typeof apiErr?.status === 'number' ? apiErr.status : 500;
      const errMessage =
        status === 429
          ? 'Free daily limit reached on every model we tried. Try again later (the limit resets about once a day).'
          : status === 503
          ? 'Gemini is busy right now (all models we tried were overloaded). Please try again in a minute.'
          : apiErr?.message || 'Unable to rewrite message right now. Please try again.';
      // Fix found by the AI Studio agent: the AI Studio proxy (nginx, proxy_intercept_errors on)
      // replaces responses with status 403/502/503/504 by its own HTML page, so the browser got
      // "<!doctype ..." instead of our JSON. Send those upstream errors as 500 so the JSON gets through.
      const INTERCEPTED_BY_PROXY = [403, 502, 503, 504];
      const safeStatus =
        status < 400 || status >= 600 || INTERCEPTED_BY_PROXY.includes(status) ? 500 : status;
      res.status(safeStatus).json({
        error: errMessage,
        upstreamStatus: status, // the real status from Gemini, for debugging
      });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
