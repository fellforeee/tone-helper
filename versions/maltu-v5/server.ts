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

type RecipientKey = 'general' | 'professor' | 'boss' | 'coworker' | 'customer' | 'landlord' | 'partner' | 'peer';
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
  partner:
    'Boyfriend, girlfriend or partner (연인/애인) → warm, natural 반말. Say honest feelings as the user\'s own feelings (서운해, 속상해), ask instead of accusing. No swearing, insults, threats, guilt-tripping or accusations the user cannot prove (e.g. cheating).',
  peer:
    'Close friend (친구) → natural 반말. Classmate or teammate you are not close to (동기, 조원) → friendly 해요체. Remove hostility but keep it human, not robotic.',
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

// v5 (one button): ONE request gives a short comment + three rewrites that differ in approach.
// Before, "rewrite" and "show what to fix" were two buttons = two requests for people who wanted both.
const guidedResponseSchema = {
  type: Type.OBJECT,
  properties: {
    detectedInputLanguage: {
      type: Type.STRING,
      description: 'Short label of the input language, e.g. "Korean (angry, 반말)", "Vietnamese".',
    },
    speechLevelUsed: {
      type: Type.STRING,
      description: 'Short label of the speech level used, e.g. "하십시오체 · Formal polite".',
    },
    overall: {
      type: Type.STRING,
      description: '1-2 sentences in the explanation language: what made the original sound rude or unnatural, and how a native speaker would say it instead.',
    },
    points: {
      type: Type.ARRAY,
      description: 'Up to 3 most important changes. Empty if the message was already fine.',
      items: {
        type: Type.OBJECT,
        properties: {
          from: { type: Type.STRING, description: "Part of the user's message, copied EXACTLY character by character." },
          to: { type: Type.STRING, description: 'What it became, in the output language. Empty string if it was removed.' },
          why: { type: Type.STRING, description: 'One short reason in the explanation language.' },
        },
        required: ['from', 'to', 'why'],
      },
    },
    tip: {
      type: Type.STRING,
      description: 'Optional, in the explanation language: something the user MIGHT add if it is true, or official help to ask. Never promise a legal outcome. Empty string if nothing.',
    },
    softText: { type: Type.STRING, description: 'Version "soft": empathy first, explain kindly. May end with ONE suggested next step.' },
    softAdded: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Sentences in softText that suggest something the user did NOT say (a next step, an offer, a date). Copied exactly from softText. Empty if none.',
    },
    softMeaning: { type: Type.STRING, description: 'Meaning of softText in the explanation language.' },
    standardText: { type: Type.STRING, description: 'Version "standard": thanks or greeting + clear, polite statement. No additions. Ready to send.' },
    standardMeaning: { type: Type.STRING, description: 'Meaning of standardText in the explanation language.' },
    shortText: { type: Type.STRING, description: 'Version "short": 1-2 sentences for KakaoTalk/text message.' },
    shortMeaning: { type: Type.STRING, description: 'Meaning of shortText in the explanation language.' },
    preservedFacts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Numbers, dates, amounts, names and commitments kept exactly from the original (empty if none).',
    },
  },
  required: [
    'detectedInputLanguage',
    'speechLevelUsed',
    'overall',
    'points',
    'tip',
    'softText',
    'softAdded',
    'softMeaning',
    'standardText',
    'standardMeaning',
    'shortText',
    'shortMeaning',
    'preservedFacts',
  ],
};

// Few-shot examples. Checked by me (the developer). Other cases (deposit, professor, neighbor, refund,
// group chat, part-time shift) are NOT here on purpose: they are the test set, so the test is fair.
const EXAMPLES_KO = `### Example 1 (recipient: customer / 고객, refusing more work)
Message: 8번이나 고쳤는데 아직도 마음에 안 드신다고요? 이제 색을 다 바꾸라니 더는 못 해요.
overall: "The original is sarcastic and refuses bluntly. Koreans usually show understanding, state the facts, then refuse softly."
points: [{"from":"아직도 마음에 안 드신다고요?","to":"","why":"The rhetorical question sounds like blaming the customer."},{"from":"더는 못 해요","to":"진행하기 어려울 것 같습니다","why":"'못 해요' is too direct; '어렵습니다' is the polite way to refuse."}]
tip: "If your contract limits the number of revisions, you could mention it."
softText: 고객님, 마음에 쏙 드는 결과물을 원하시는 마음 충분히 이해합니다. 다만 지금까지 시안을 8번 수정해 드렸고, 전체 색상을 바꾸는 건 사실상 새로 작업하는 수준이라 현재 범위에서는 진행이 어렵습니다. 혹시 꼭 바꾸고 싶으시면 추가 작업으로 일정과 비용을 따로 안내해 드려도 될까요?
softAdded: ["혹시 꼭 바꾸고 싶으시면 추가 작업으로 일정과 비용을 따로 안내해 드려도 될까요?"]
standardText: 고객님, 꼼꼼하게 봐 주셔서 감사합니다. 다만 지금까지 8번 수정을 진행한 상황이라, 전체 색상 변경까지는 진행하기 어려운 점 양해 부탁드립니다.
shortText: 고객님, 이미 8번 수정까지 진행된 상태라 전체 색상 변경은 어려워요. 양해 부탁드려요!

### Example 2 (recipient: boss / 사장님, unpaid wages, a dispute)
Message: 사장님 3달째 월급 안 주고 뭐하는 거예요? 출입국에 신고한다고 협박하지 마세요. 저도 노동부에 다 신고할 거예요.
overall: "This message may become evidence later, so calm facts help you most: months, amount, and a clear request."
points: [{"from":"뭐하는 거예요?","to":"","why":"Only blame, no information."},{"from":"협박하지 마세요","to":"출입국 신고 말씀은 임금 문제와는 별개라고 생각합니다","why":"Still pushes back, calmly, and records what the employer said."},{"from":"다 신고할 거예요","to":"고용노동부에 진정을 넣을 수밖에 없습니다","why":"For unpaid wages the right word is 진정, not 신고."}]
tip: "Keep these messages, your contract (근로계약서) and work records. For example, 고용노동부 (1350) or 외국인력상담센터 (1644-0644); for visa questions, 1345. These are only examples, so check which one fits your situation."
softText: 사장님, 안녕하세요. ○○입니다. 말씀드리기 조심스럽지만, ○월부터 3개월째 월급을 받지 못해서 연락드립니다. 밀린 월급 ○○○만 원을 ○월 ○일까지 지급해 주실 수 있을까요?
softAdded: ["밀린 월급 ○○○만 원을 ○월 ○일까지 지급해 주실 수 있을까요?"]
standardText: 사장님, ○○입니다. ○월부터 3개월 동안 월급을 받지 못했습니다. 밀린 월급 지급을 정식으로 요청드립니다. 출입국 신고 말씀은 임금 문제와는 별개라고 생각합니다. 지급이 계속 미뤄지면 부득이하게 고용노동부에 진정을 넣을 수밖에 없습니다.
shortText: 사장님, 3개월째 월급이 안 들어와서요. 언제 지급해 주실 수 있는지 알려 주세요.

### Example 3 (recipient: close friend / 친구, 반말)
Message: 야 너 또 늦냐? 진짜 짜증나 맨날 이러네 ㅅㅂ
overall: "With a friend you can say you are annoyed, just without swearing. Talk about your feeling instead of attacking them."
points: [{"from":"ㅅㅂ","to":"","why":"Swearing."},{"from":"맨날 이러네","to":"요즘 자주 늦어서 좀 서운해","why":"Your own feeling sounds less like an attack than 'always'."}]
tip: ""
softText: 야아 오늘도 늦네 ㅠㅠ 요즘 자주 늦어서 솔직히 좀 서운해~ 다음엔 늦을 것 같으면 미리 말해 줄래?
softAdded: ["다음엔 늦을 것 같으면 미리 말해 줄래?"]
standardText: 너 또 늦는 거야? 맨날 늦으니까 나도 좀 짜증 나 ㅠ 다음부턴 시간 좀 지켜 줘.
shortText: 또 늦어? 😤 어디쯤이야?

### Example 4 (recipient: close friend / 친구, setting a boundary: keep it serious)
Message: 내 한국어 발음 갖고 놀리지 마. 하나도 안 웃기거든?
overall: "The original is fine, just a bit sharp. You are setting a boundary, so keep it clear. Don't turn it into a joke."
points: [{"from":"하나도 안 웃기거든?","to":"난 진짜 안 웃겨","why":"Say your own feeling instead of a sarcastic question."}]
tip: ""
softText: 장난인 건 아는데 내 발음 놀리는 건 좀 상처야 ㅠㅠ 앞으로는 안 놀렸으면 좋겠어.
softAdded: []
standardText: 야 내 발음 가지고 놀리는 거 그만해 줘. 난 진짜 안 웃겨.
shortText: 내 발음 놀리지 마! 그건 좀 싫어 ㅠ

### Example 5 (recipient: partner / 연인, a controlling demand)
Message: 그 여자애랑 왜 둘이 밥 먹었어? 폰 보여줘
overall: "Asking to see their phone is controlling and usually makes the fight worse. Saying you felt uneasy and asking directly works better."
points: [{"from":"폰 보여줘","to":"","why":"Checking a partner's phone is a controlling demand. MalTu does not make it sound nicer; it suggests talking about your feeling instead."},{"from":"그 여자애","to":"그 친구","why":"'여자애' sounds dismissive."}]
tip: ""
softText: 그 친구랑 둘이 밥 먹었다는 얘기 듣고 좀 신경 쓰였어 ㅠ 무슨 일이었는지 얘기해 줄래?
softAdded: []
standardText: 그 친구랑 둘이 밥 먹은 거 좀 신경 쓰여. 무슨 일이었는지 솔직하게 얘기해 줘.
shortText: 둘이 밥 먹은 거... 나한테 얘기해 줄래?`;

const EXAMPLES_EN = `### Example (recipient: professor, output in English)
Message: 교수님 과제 마감 왜 갑자기 앞당기세요? 이러면 아무도 못 해요.
overall: "English has no honorific endings; politeness comes from softer questions (Could you…, I was wondering…) and 'Dear Professor + name'."
points: [{"from":"왜 갑자기 앞당기세요?","to":"I noticed the deadline has been moved earlier","why":"State what happened instead of asking 'why'."},{"from":"아무도 못 해요","to":"Many of us are finding it difficult","why":"'Nobody' is an exaggeration; soften it."}]
tip: ""
softText: Dear Professor ○○, I hope you're doing well. I noticed the assignment deadline has been moved earlier, and I'm a little worried I won't be able to finish it to a good standard in time. Would it be possible to keep the original deadline, or extend it by a few days?
softAdded: ["Would it be possible to keep the original deadline, or extend it by a few days?"]
standardText: Dear Professor ○○, I saw that the assignment deadline has been moved up. Many of us are finding it difficult to finish in the shorter time. Could you let us know if there is any flexibility?
shortText: Hi Professor ○○, is the new deadline final? It would be hard for many of us to finish in time.`;

function buildGuidedPrompt(opts: {
  recipient: RecipientKey;
  purpose: PurposeKey;
  outputLanguage: string;
  explanationLanguage: string;
}): string {
  const { recipient, purpose, outputLanguage, explanationLanguage } = opts;
  const isKo = outputLanguage === 'Korean';
  const native = isKo ? 'Korean' : 'English';
  const structure = isKo
    ? `- Do NOT swap words one by one. Rebuild the message the way Koreans structure it:
  (1) cushion / empathy or thanks → (2) the facts → (3) the main point → (4) a softened ending (양해 부탁드립니다, ~해 주시면 감사하겠습니다 …).
- Turn blame into a neutral fact, a complaint into a request, a flat refusal into a soft refusal (~기 어려울 것 같습니다).
- If the recipient may simply not know (neighbors, sellers), assume good faith (혹시 모르실 수도 있어서).
- If the input is not Korean, write it as a Korean would say it, not as a translation (avoid 번역투).
- Speech level: ${RECIPIENT_DESCRIPTIONS[recipient]} Never use 반말 unless the recipient is a close friend or a partner. Group recipients (조원, 여러분): 해요체.`
    : `- Use English politeness, not translated Korean: "Dear Professor X", "Could you…", "I was wondering if…". Do not translate Korean cushion phrases literally.
- Turn blame into a neutral fact, a complaint into a request, a flat refusal into a soft refusal.
- Politeness level: formal for professors, bosses and customers; friendly-professional for coworkers; casual but kind for friends. Recipient: ${RECIPIENT_DESCRIPTIONS[recipient].split('(')[0].trim()}.`;

  return `You are a communication coach for foreigners living in Korea. The user wrote a message that may be angry, blunt, or written in another language. Rewrite it the way a polite, socially skilled ${native} native speaker would actually write it to this recipient.

## What "native" means here
${structure}
- Remove swearing, insults, sarcasm and angry threats completely, even for a friend. With a friend, honest feelings are fine ("서운해", "좀 짜증 나") as the user's own feeling, not as an attack.
- Emotional exaggeration (맨날, 아무도, 절대, "always", "nobody") may be softened. Real numbers, dates and facts may not.
- Friends and partners: write like a real KakaoTalk message, not a polite letter. For friends, casual and a bit cute is fine (ㅋㅋ, ㅠㅠ, ~, 야, ~주라) when it matches how close and emotional the original is; don't put them in every sentence. For partners, warm and natural; don't add pet names (자기야) unless the user used one. When the user is setting a boundary or is upset in a serious way, keep it serious: no ㅋㅋ.
- Controlling demands toward a partner or friend (checking their phone or location, forbidding them to meet people) are NOT rewritten politely. Replace them with the user's honest feeling plus a question, and explain why in "points".
${purpose !== 'general' ? `- The user's goal: ${PURPOSE_DESCRIPTIONS[purpose]}\n` : ''}
## Boundaries
ALLOWED freely: greetings, empathy, thanks, cushion words (죄송하지만, 바쁘신데 are cushions, not admitting fault), reordering, dropping unnecessary emotion or old complaints.
NEVER:
- change facts, numbers, dates, names;
- invent apologies for things the user did not admit;
- invent details the user did not give (which tasks, what was agreed, which law applies);
- add institutions, laws or actions the user did not mention (you may correct the term for one they did mention, e.g. 신고 → 진정 for unpaid wages);
- flip the intent (a refusal stays a refusal, a demand stays a demand).
If needed info is missing (room number, date, amount, name), write ○○ placeholders. For attachments write [사진 첨부]. Never make the info up.
If the user states a legitimate consequence (legal steps, reporting, telling the manager), keep it in "standard" as a calm statement (e.g. 부득이하게 법적 절차를 알아볼 수밖에 없을 것 같습니다). "soft" and "short" may leave it out.
In disputes (money, wages, housing, contracts), write as if the message may become evidence: facts, amounts, dates, a clear request. Remove accusations that could cause legal trouble for the user (사기, 도둑) and describe the facts instead.
ALLOWED ONLY IF MARKED: a suggested next step the user did not say (offering paid extra work, a call, a deadline), or a reassurance about feelings the user did not say (e.g. "너를 싫어해서 그런 건 아니야"). Only "soft" may contain it, and every such sentence must be copied exactly into "softAdded". "standard" and "short" must not contain any.

## Three versions that differ in approach, not just length
- soft: empathy first, explain kindly, may end with ONE marked next step.
- standard: greeting or thanks + clear, polite statement. Ready to send.
- short: 1–2 sentences for KakaoTalk or a text message. ${isKo ? 'May be one step more casual (해요체) if the recipient allows it; keep it formal for 교수님, 상사 and 고객.' : 'Keep it formal for professors, bosses and customers.'}
All three in ${outputLanguage}, plain text, no Markdown.

## Comment (short, for learning)
- overall: 1–2 sentences in ${explanationLanguage}.
- points: up to 3, most important first. "from" copied EXACTLY from the user's message; "to" in ${outputLanguage} (empty if removed); "why" in ${explanationLanguage}. Keep Korean words in Hangul inside explanations so the user learns them.
- tip: optional, in ${explanationLanguage}. Something the user might add if true, or official help given only as EXAMPLES (e.g. 112 emergency, 1345 visa/stay, 1350 labor, 132 legal aid, 1372 consumer) with "check which one fits your situation". Never promise an outcome (visa, winning, being safe).
- softMeaning, standardMeaning, shortMeaning: the meaning in ${explanationLanguage}.

## Examples (learn the style; never copy these sentences for other messages; write explanations in ${explanationLanguage})
${isKo ? EXAMPLES_KO : EXAMPLES_EN}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/rewrite', async (req, res) => {
    try {
      const body = req.body ?? {};
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      const mode = body.mode === 'baseline' ? 'baseline' : 'guided';
      const recipient: RecipientKey =
        body.recipient in RECIPIENT_DESCRIPTIONS ? body.recipient : 'general';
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

      const systemInstruction = buildGuidedPrompt({
        recipient,
        purpose,
        outputLanguage,
        explanationLanguage: EXPLANATION_LANGUAGE_NAMES[explanationLang],
      });

      const { response, model: modelUsed } = await generateWithFallback((model) =>
        ai.models.generateContent({
          model,
          contents: `Message:\n"""\n${message}\n"""`,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: guidedResponseSchema,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        detectedInputLanguage?: string;
        speechLevelUsed?: string;
        overall?: string;
        points?: { from: string; to: string; why: string }[];
        tip?: string;
        softText?: string;
        softAdded?: string[];
        softMeaning?: string;
        standardText?: string;
        standardMeaning?: string;
        shortText?: string;
        shortMeaning?: string;
        preservedFacts?: string[];
      };
      const str = (v: unknown) => (typeof v === 'string' ? v : '');
      const softText = str(parsed.softText);

      // Checks after the AI answers (the AI sometimes paraphrases instead of copying):
      // - a point is kept only if its "from" really is in the user's message
      // - an "added" sentence is highlighted only if it really is in the soft version
      const points = (Array.isArray(parsed.points) ? parsed.points : []).filter(
        (p) => p && typeof p.from === 'string' && p.from && message.includes(p.from)
      ).slice(0, 3);
      const softAdded = (Array.isArray(parsed.softAdded) ? parsed.softAdded : []).filter(
        (a) => typeof a === 'string' && a.trim() && softText.includes(a)
      );

      res.json({
        mode: 'guided',
        modelUsed,
        detectedInputLanguage: str(parsed.detectedInputLanguage),
        speechLevelUsed: str(parsed.speechLevelUsed),
        overall: str(parsed.overall),
        points,
        tip: str(parsed.tip),
        variations: [
          // field name koreanText kept so older code still works; it can be English
          { id: 'soft', labelKo: '부드럽게', labelEn: 'Soft', koreanText: softText, backTranslation: str(parsed.softMeaning), added: softAdded },
          { id: 'standard', labelKo: '기본', labelEn: 'Standard', koreanText: str(parsed.standardText), backTranslation: str(parsed.standardMeaning), added: [] },
          { id: 'short', labelKo: '짧게', labelEn: 'Short', koreanText: str(parsed.shortText), backTranslation: str(parsed.shortMeaning), added: [] },
        ],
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
