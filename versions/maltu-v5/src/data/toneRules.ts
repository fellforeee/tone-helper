// Tone-check rules (same list as the no-API build in versions/maltu-v6/data.js).
// level: 'danger' = should change, 'warn' = better to change.
// notPeer: only flagged when the recipient is not a friend. formalOnly: only for professor/boss/customer.
import { RecipientType } from '../types/rewrite';

type Bi = { ko: string; en: string };
export interface ToneRule {
  re: RegExp;
  level: 'danger' | 'warn';
  ko: string;
  en: string;
  fix?: Bi;
  notPeer?: boolean;
  formalOnly?: boolean;
}
export interface ToneFinding {
  start: number;
  end: number;
  str: string;
  rule: ToneRule;
}

export const TONE_RULES: ToneRule[] = [
  { re: /;;+|ㅡㅡ|-_-|ㅗ/g, level: 'danger',
    ko: '짜증을 드러내는 기호예요.', en: 'This symbol shows irritation.', fix: { ko: '빼 주세요', en: 'remove it' } },
  { re: /[?!]{2,}|\?!|!\?/g, level: 'warn',
    ko: '물음표·느낌표를 여러 개 쓰면 화난 느낌이 나요.', en: 'Several ?/! in a row sound angry.', fix: { ko: '하나만 쓰기', en: 'use just one' } },
  { re: /아 ?진짜|진짜로?|도대체|대체 왜/g, level: 'warn',
    ko: '감정이 그대로 드러나는 말이에요.', en: 'This shows your emotion directly.', fix: { ko: '빼 주세요', en: 'remove it' } },
  { re: /왜 (또|아직|안|자꾸)/g, level: 'warn',
    ko: '"왜"로 따지는 질문은 공격적으로 들려요.', en: 'Questions starting with "why (again/still)" sound accusing.', fix: { ko: '"~해 주실 수 있을까요?"처럼 부탁으로', en: 'ask as a request: "~해 주실 수 있을까요?"' } },
  { re: /말도 ?안 ?(되|돼)/g, level: 'warn',
    ko: '상대의 요구를 비난하는 말처럼 들려요.', en: 'Sounds like you are attacking their request.', fix: { ko: '"분량이 많아서"처럼 사실만', en: 'state the fact only' } },
  { re: /가만 ?안 ?있|각오하|두고 ?보|법대로 ?하|죽고 ?싶|죽을래|죽여|죽는다/g, level: 'danger',
    ko: '협박처럼 들려요. 오히려 해결이 늦어질 수 있어요.', en: 'This sounds like a threat and can make things worse.', fix: { ko: '"어려우시면 언제 가능한지 알려 주세요"', en: '"If not, please tell me when it is possible."' } },
  { re: /언제 ?(줄|돌려줄|보낼|할|올) ?(건데|거예요|거에요|건지|거냐)/g, level: 'danger',
    ko: '따지는 말투예요.', en: 'This sounds like you are interrogating them.', fix: { ko: '"언제쯤 가능하실까요?"', en: '"When would it be possible?"' } },
  { re: /똑바로|제대로 ?(좀|안)/g, level: 'danger',
    ko: '상대가 일을 못 했다고 비난하는 말이에요.', en: 'This blames them for doing a bad job.', fix: { ko: '문제 상황만 설명하기', en: 'just describe the problem' } },
  { re: /당장|빨리 ?빨리|무조건/g, level: 'warn',
    ko: '심하게 재촉하는 느낌이에요.', en: 'This pushes too hard.', fix: { ko: '"~까지" 기한으로 바꾸기', en: 'give a clear deadline instead' } },
  { re: /하라는 ?(거|건)|하라고\?|하자는 ?거/g, level: 'danger',
    ko: '비꼬는 말투로 들려요.', en: 'This sounds sarcastic.', fix: { ko: '원하는 것을 직접 말하기', en: 'say what you want directly' } },
  { re: /시발|씨발|씨빨|시바|ㅅㅂ|ㅆㅂ|존나|졸라|ㅈㄴ|개새|개같|병신|ㅂㅅ|지랄|꺼져|닥쳐|좆|엿 ?먹/g, level: 'danger',
    ko: '욕설이에요. 어떤 상대에게도 보내면 안 돼요.', en: 'This is a swear word. Never send it to anyone.', fix: { ko: '빼고, 화난 이유를 차분하게 설명하기', en: 'remove it and explain calmly why you are upset' } },
  { re: /잠수|어이(가)? ?없|황당|[짜자쨔][증쯩]|짱나|빡치|빡쳐|열받|미쳤/g, level: 'danger',
    ko: '화난 감정이나 속어가 들어 있어요.', en: 'Angry feeling or slang.', fix: { ko: '빼 주세요', en: 'remove it' } },
  { re: /어떡해요|어떻게 하라고/g, level: 'warn',
    ko: '항의하듯 따지는 느낌이에요.', en: 'Sounds like a protest.', fix: { ko: '"~은 어려울 것 같습니다"', en: '"~은 어려울 것 같습니다" (it would be difficult)' } },
  { re: /못 ?(합니다|해요|하겠어요|내겠어요|내요|들어가요|가요)/g, level: 'warn',
    ko: '"못 해요"는 너무 직설적이에요.', en: '"못 해요" (I can’t) is very direct.', fix: { ko: '"어려울 것 같습니다"', en: '"어려울 것 같습니다"' } },
  { re: /안 ?(돼요|되나요|될까요)\?/g, level: 'warn',
    ko: '"~하면 안 돼요?"는 조르는 느낌이에요.', en: '"~하면 안 돼요?" sounds like begging.', fix: { ko: '"~해 주실 수 있을까요?"', en: '"~해 주실 수 있을까요?"' } },
  { re: /수고하세요|수고하셨습니다/g, level: 'warn', formalOnly: true,
    ko: '윗사람에게 "수고하세요"는 실례라고 느끼는 사람이 많아요.', en: 'Many Koreans find "수고하세요" rude toward a senior.', fix: { ko: '"감사합니다" / "좋은 하루 보내세요"', en: '"감사합니다" / "좋은 하루 보내세요"' } },
  { re: /ㅋㅋ+|ㅎㅎ+|ㅠㅠ+/g, level: 'warn', formalOnly: true,
    ko: '격식 있는 메시지에서는 가볍게 보여요.', en: 'Looks too casual for a formal message.', fix: { ko: '빼 주세요', en: 'remove it' } },
  { re: /(^|\s)(너|니가|네가|너는|너도)(?=\s|$)/g, level: 'danger', notPeer: true,
    ko: '"너"는 친구가 아닌 사람에게 쓰면 큰 실례예요.', en: '"너" (you) is very rude toward anyone but a friend.', fix: { ko: '호칭이나 직함으로 (예: 팀장님)', en: 'use their title (e.g. 팀장님)' } },
  { re: /(^|\s)야(?=\s|,)/g, level: 'danger', notPeer: true,
    ko: '"야"는 친구끼리만 쓰는 부르는 말이에요.', en: '"야" (hey) is only used between friends.', fix: { ko: '"○○님" 또는 직함', en: 'use "○○님" or their title' } },
  // English
  { re: /\bASAP\b/gi, level: 'warn',
    ko: '"ASAP"은 재촉하는 느낌이에요.', en: '"ASAP" sounds pushy.', fix: { ko: '구체적인 기한 쓰기', en: 'give a date: "by Friday"' } },
  { re: /\byou (need|have) to\b|\byou must\b/gi, level: 'warn',
    ko: '명령처럼 들려요.', en: 'Sounds like an order.', fix: { ko: '"Could you ...?"', en: '"Could you ...?"' } },
  { re: /\bwhy (didn'?t|haven'?t|don'?t|aren'?t|won'?t) you\b/gi, level: 'danger',
    ko: '상대를 탓하는 질문이에요.', en: 'This question blames the other person.', fix: { ko: '상황만 설명하기', en: 'describe the situation instead' } },
  { re: /\bas I (said|mentioned)\b|\bper my last (email|message)\b/gi, level: 'warn',
    ko: '"내가 말했잖아"처럼 들려요.', en: 'Sounds like "I already told you".', fix: { ko: '빼 주세요', en: 'remove it' } },
  { re: /\b(fuck\w*|shit\w*|damn|bitch|bullshit|asshole)\b/gi, level: 'danger',
    ko: '영어 욕설이에요.', en: 'Swear word.', fix: { ko: '빼 주세요', en: 'remove it' } },
  { re: /\b(ridiculous|unacceptable|stupid|whatever|seriously|wtf)\b/gi, level: 'danger',
    ko: '화나거나 무시하는 말이에요.', en: 'Angry or dismissive word.', fix: { ko: '빼 주세요', en: 'remove it' } },
  { re: /\bgive me\b|\bI want\b/gi, level: 'warn',
    ko: '요구하는 느낌이에요.', en: 'Sounds demanding.', fix: { ko: '"Could you send me" / "I would like"', en: '"Could you send me" / "I would like"' } },
  // Vietnamese
  { re: /(^|\s)(đm|dm|vl|vcl|vkl|đéo|địt|đcm|dcm)(?=\s|$|[,.!?])/gi, level: 'danger',
    ko: '베트남어 욕설이에요.', en: 'Vietnamese swear word.', fix: { ko: '빼 주세요', en: 'remove it' } },
  { re: /(^|\s)(mày|tao|bọn mày)(?=\s|$|[,.!?])/gi, level: 'danger',
    ko: '베트남어에서 무례한 호칭이에요.', en: 'Rude pronoun in Vietnamese.', fix: { ko: '"bạn" / "mình"', en: '"bạn" / "mình"' } },
];

// Facts to keep: money, times, dates, counts. Shown as chips you can insert into a slot.
export const FACT_RES: RegExp[] = [
  /\d[\d,]*\s*(만\s*)?원|\d[\d,]*\s*(won|KRW)|₩\s*\d[\d,]*/gi,
  /(오전|오후|저녁|아침|밤)\s*\d{1,2}시(\s*\d{1,2}분)?|\d{1,2}시(\s*\d{1,2}분)?|\d{1,2}(:\d{2})?\s*(am|pm)\b|\bnoon\b/gi,
  /\d{1,2}월\s*\d{1,2}일|(월|화|수|목|금|토|일)요일|오늘|내일|모레|이번 주|다음 주|\b(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b|\btomorrow\b|\btoday\b|\bnext week\b/gi,
  /\d+\s*(개|명|페이지|분|시간|일|주|호|층)|\b(Room|No\.)\s*\d+|\d+\s*-?\s*(pages?|minutes?|hours?|days?|weeks?|people)\b/gi,
];

const BANMAL_RULE: ToneRule = {
  re: /$^/,
  level: 'danger',
  ko: '반말로 끝나는 문장이에요. 친구가 아닌 사람에게는 실례예요.',
  en: 'This sentence ends in 반말 (casual speech), which is rude to anyone but a friend.',
  fix: { ko: '"-요" 또는 "-습니다"로 끝내기', en: 'end with "-요" or "-습니다"' },
};

// "-습니까 / -ㅂ니까" is polite; other "-니까" ("짜증나니까", "했으니까") is casual.
function isFormalQuestion(s: string): boolean {
  if (!/니까$/.test(s)) return false;
  const prev = s.slice(-3, -2);
  if (prev === '습') return true;
  const code = prev.charCodeAt(0);
  return code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 === 17; // final consonant ㅂ
}

export function checkTone(text: string, recipient: RecipientType): ToneFinding[] {
  const formal = recipient === 'professor' || recipient === 'boss' || recipient === 'customer';
  const found: ToneFinding[] = [];
  for (const rule of TONE_RULES) {
    if (rule.notPeer && recipient === 'peer') continue;
    if (rule.formalOnly && !formal) continue;
    const re = new RegExp(rule.re.source, rule.re.flags);
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      let start = m.index;
      let str = m[0];
      const lead = str.match(/^\s+/);
      if (lead) {
        start += lead[0].length;
        str = str.slice(lead[0].length);
      }
      if (str) found.push({ start, end: start + str.length, str, rule });
      if (m[0].length === 0) re.lastIndex++;
    }
  }
  // 반말 to a non-friend: a Korean sentence without a polite ending
  if (recipient !== 'peer') {
    const re = /[^.?!\n]+[.?!]*/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      const sentence = m[0].replace(/[\s.?!;~ㅋㅎㅠ]+$/g, '');
      if (!/[가-힣]$/.test(sentence)) continue;
      if (/(요|니다|세요|시오|죠|다)$/.test(sentence) || isFormalQuestion(sentence)) continue;
      const end = m.index + sentence.length;
      const last = sentence.split(/\s+/).pop() || '';
      found.push({ start: end - last.length, end, str: last, rule: BANMAL_RULE });
    }
  }
  // same start: a specific rule (e.g. 짜증) wins over the general 반말 check
  found.sort((a, b) => a.start - b.start || Number(a.rule === BANMAL_RULE) - Number(b.rule === BANMAL_RULE) || b.end - a.end);
  const out: ToneFinding[] = [];
  let lastEnd = -1;
  for (const f of found) {
    if (f.start >= lastEnd) {
      out.push(f);
      lastEnd = f.end;
    }
  }
  return out;
}

export function findFacts(text: string): string[] {
  const spans: [number, number][] = [];
  const list: { s: number; v: string }[] = [];
  for (const base of FACT_RES) {
    const re = new RegExp(base.source, base.flags);
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      const s = m.index;
      const e = s + m[0].length;
      if (spans.some(([a, b]) => s < b && e > a)) continue;
      spans.push([s, e]);
      list.push({ s, v: m[0].trim() });
    }
  }
  return list
    .sort((a, b) => a.s - b.s)
    .map((x) => x.v)
    .filter((v, i, arr) => arr.indexOf(v) === i);
}
