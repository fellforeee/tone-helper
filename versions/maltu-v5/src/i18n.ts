// v5: interface language (English / 한국어).
// This only changes the page's own text. The rewrite output language is a separate choice ("Rewrite in").
export type UiLang = 'en' | 'ko';

const en = {
  navRewriter: 'Rewriter',
  navExamples: 'Examples',
  navTestCases: 'Test Cases',
  navLog: 'Evaluation Log',
  navFaq: 'FAQ',
  loadSample: 'Load Sample',

  heroTitle: 'Turn angry Korean or rough foreign drafts into calm, accurate Korean or English.',
  heroSub:
    'Calibrated for Korean speech levels, strict number preservation, and clear back-translations so you know exactly what you send.',
  notStored: 'Not stored by MalTu · Real-time rewrite',

  originalMessage: 'Original message (Korean or any language)',
  tryAnother: 'Try another sample',
  clear: 'Clear',
  keepsFacts: 'Keeps dates, amounts & commitments verbatim',
  sendingTo: 'Sending to (Speech level)',
  tone: 'Tone',
  purpose: 'Purpose',
  rewriteIn: 'Rewrite in',
  backTranslation: 'Back-translation & notes',
  rewriteButton: (lang: string) => `Rewrite in Natural ${lang}`,
  rewriting: (lang: string) => `Rewriting in ${lang}...`,
  langKorean: 'Korean',
  langEnglish: 'English',

  rewriteFailed: 'Rewrite failed',
  readyToRewrite: 'Ready to rewrite',
  readyTitle: 'Three variations, speech-level check, and back-translation',
  readyDesc:
    'Paste an angry Korean KakaoTalk draft or type what you want to say in English or Vietnamese. You will receive:',
  readyShort: 'concise reply ready for KakaoTalk or SMS.',
  readyFull: 'complete greeting, context, and closing.',
  readyAlt: 'a second natural way to frame the same point.',

  input: 'Input',
  copy: 'Copy',
  copied: 'Copied',
  meaning: 'Meaning: ',
  whyChanged: 'Why it changed',
  aiWarning: 'These notes are written by AI and can be wrong. Check important messages with a native speaker.',
  factsPreserved: 'Facts preserved:',

  examplesTitle: 'Example messages',
  examplesSub: 'Not sure what to write? Click "Load" on an example to try it.',
  load: 'Load',
  filterAll: 'All (10)',
  filterKo: 'Korean Mad to Normal (6)',
  filterForeign: 'Foreign Draft (4)',

  faqTitle: 'Frequently Asked Questions',
  faqSub: 'How Korean speech levels, fact preservation, and prompt comparisons work.',

  footerPrivacy:
    "MalTu doesn't store your messages, but they are sent to Google Gemini to make the rewrite. Don't paste private details.",
};

export type UiText = typeof en;

// v5.1: Korean rewritten to sound like a real Korean app (shorter, 해요체, less "translated").
const ko: UiText = {
  navRewriter: '다듬기',
  navExamples: '예시',
  navTestCases: '테스트 케이스',
  navLog: '평가 기록',
  navFaq: '자주 묻는 질문',
  loadSample: '예시 보기',

  // v5.1: shorter, more natural title (the first one was too long for Korean)
  heroTitle: '욱하는 메시지, 정중하게 바꿔 드려요',
  heroSub: '받는 사람에 맞는 높임말로 다듬고, 날짜·금액은 그대로 지켜요. 무슨 뜻인지도 함께 알려 드려요.',
  notStored: '메시지는 저장되지 않아요',

  originalMessage: '보내고 싶은 말',
  tryAnother: '다른 예시',
  clear: '지우기',
  keepsFacts: '날짜·금액·약속은 바꾸지 않아요',
  sendingTo: '누구에게 보내나요?',
  tone: '말투',
  purpose: '목적',
  rewriteIn: '바꿀 언어',
  backTranslation: '뜻 풀이 언어',
  rewriteButton: (lang: string) => `${lang}로 다듬기`,
  rewriting: () => '다듬는 중...',
  langKorean: '한국어',
  langEnglish: '영어',

  rewriteFailed: '변환하지 못했어요',
  readyToRewrite: '준비됐어요',
  readyTitle: '세 가지 버전으로 받아 보세요',
  readyDesc: '화나서 쓴 카톡 초안이나 영어·베트남어로 쓴 말을 그대로 붙여 넣으세요.',
  readyShort: '카톡·문자로 바로 보내기 좋은 짧은 버전',
  readyFull: '인사부터 마무리까지 갖춘 버전',
  readyAlt: '같은 뜻을 다르게 표현한 버전',

  input: '입력 언어',
  copy: '복사',
  copied: '복사했어요',
  meaning: '뜻: ',
  whyChanged: '이렇게 바꿨어요',
  aiWarning: 'AI가 쓴 설명이라 틀릴 수 있어요. 중요한 메시지는 한국 친구에게 한번 물어보세요.',
  factsPreserved: '그대로 둔 내용:',

  examplesTitle: '예시 메시지',
  examplesSub: '뭐라고 써야 할지 막막하다면 예시를 불러와 보세요.',
  load: '불러오기',
  filterAll: '전체 (10)',
  filterKo: '화난 한국어 (6)',
  filterForeign: '외국어 초안 (4)',

  faqTitle: '자주 묻는 질문',
  faqSub: '궁금한 점을 모았어요.',

  footerPrivacy: 'MalTu는 메시지를 저장하지 않아요. 다만 변환할 때 Google Gemini로 전송되니 개인 정보는 넣지 마세요.',
};

export const UI: Record<UiLang, UiText> = { en, ko };

// Korean names for things that live in data/presets.ts
export const TEST_TITLE_KO: Record<string, string> = {
  'Landlord deposit delay': '보증금을 안 돌려주는 집주인',
  'Frustrated professor deadline ask': '교수님께 마감 문의',
  'Weekend extra work refusal': '주말 추가 근무 거절',
  'Team project free-rider': '팀플 무임승차',
  'Delivery refund complaint': '배달 환불 요청',
  'Declining sudden schedule change': '갑자기 바뀐 일정 거절',
  'Professor extension (English draft)': '교수님께 기한 연장 부탁 (영어)',
  'Heater repair request (English draft)': '난방 고장 수리 요청 (영어)',
  'Splitting group dinner cost (Vietnamese)': '회식비 나누기 (베트남어)',
  'Apology for missing shift (English)': '근무 빠진 것 사과 (영어)',
};

export const CATEGORY_KO: Record<string, string> = {
  'Korean Mad to Normal': '화난 한국어',
  'Foreign Draft to Korean': '외국어 초안',
};

export const FAQ_KO: { q: string; a: string }[] = [
  {
    q: '높임말이 왜 그렇게 중요해요?',
    a: '교수님이나 상사에게 반말이나 퉁명스러운 말투를 쓰면, 그럴 뜻이 없어도 무례하게 들릴 수 있어요. 반대로 친한 친구에게 너무 딱딱하게 말하면 거리감이 느껴지고요. 받는 사람만 고르면 말끝과 높임 표현을 알아서 맞춰 드려요.',
  },
  {
    q: '화난 말투 그대로 붙여 넣어도 돼요?',
    a: '네, 괜찮아요. 짜증 섞인 말, 비속어, 느낌표 가득한 카톡 초안도 그대로 넣으세요. 날 선 표현은 빼고, 날짜·금액·하고 싶은 요구는 그대로 살려 드려요.',
  },
  {
    q: 'Guided Studio랑 Simple Prompt는 뭐가 달라요?',
    a: 'Guided Studio는 받는 사람, 말투, 목적에 맞춰 세 가지 버전을 만들어요. Simple Prompt는 아주 간단한 지시만 보내서, AI가 흔히 하는 실수(높임말 실수, 하지도 않은 사과 등)를 비교해 볼 수 있는 모드예요.',
  },
  {
    q: '제 메시지가 저장되나요?',
    a: 'MalTu는 메시지를 따로 저장하지 않아요. 다만 변환하려면 Google Gemini로 보내야 하고, 무료 요금제에서는 Google이 서비스 개선에 쓸 수 있어요. 이름, 전화번호, 주소, 계좌번호 같은 개인 정보는 넣지 말아 주세요. 평가 표는 내 브라우저에만 저장돼요.',
  },
];
