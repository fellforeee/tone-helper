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

const ko: UiText = {
  navRewriter: '메시지 다듬기',
  navExamples: '예시',
  navTestCases: '테스트 케이스',
  navLog: '평가 기록',
  navFaq: '자주 묻는 질문',
  loadSample: '예시 불러오기',

  heroTitle: '화난 한국어나 서툰 외국어 초안을 차분하고 정확한 한국어·영어로 바꿔 드려요.',
  heroSub: '한국어 높임말 수준에 맞추고, 숫자는 그대로 지키고, 뜻을 다시 번역해 보여 주니 무엇을 보내는지 정확히 알 수 있어요.',
  notStored: 'MalTu는 메시지를 저장하지 않아요 · 실시간 변환',

  originalMessage: '원래 메시지 (한국어 또는 다른 언어)',
  tryAnother: '다른 예시 보기',
  clear: '지우기',
  keepsFacts: '날짜, 금액, 약속은 그대로 유지돼요',
  sendingTo: '받는 사람 (높임말 수준)',
  tone: '말투',
  purpose: '목적',
  rewriteIn: '결과 언어',
  backTranslation: '뜻 풀이 · 설명 언어',
  rewriteButton: (lang: string) => `자연스러운 ${lang}로 바꾸기`,
  rewriting: (lang: string) => `${lang}로 바꾸는 중...`,
  langKorean: '한국어',
  langEnglish: '영어',

  rewriteFailed: '변환에 실패했어요',
  readyToRewrite: '준비 완료',
  readyTitle: '세 가지 버전, 높임말 확인, 뜻 풀이',
  readyDesc: '화가 난 카톡 초안을 붙여 넣거나, 하고 싶은 말을 영어나 베트남어로 써 보세요. 이렇게 받아요:',
  readyShort: '카톡이나 문자로 바로 보낼 수 있는 짧은 답장.',
  readyFull: '인사, 상황 설명, 마무리까지 갖춘 메시지.',
  readyAlt: '같은 내용을 다르게 표현한 자연스러운 버전.',

  input: '입력',
  copy: '복사',
  copied: '복사됨',
  meaning: '뜻: ',
  whyChanged: '이렇게 바꾼 이유',
  aiWarning: '이 설명은 AI가 쓴 것이라 틀릴 수 있어요. 중요한 메시지는 원어민에게 한 번 확인해 보세요.',
  factsPreserved: '그대로 유지한 정보:',

  examplesTitle: '예시 메시지',
  examplesSub: '뭐라고 써야 할지 모르겠다면, 예시의 "불러오기"를 눌러 보세요.',
  load: '불러오기',
  filterAll: '전체 (10)',
  filterKo: '화난 한국어 → 정중하게 (6)',
  filterForeign: '외국어 초안 (4)',

  faqTitle: '자주 묻는 질문',
  faqSub: '높임말 수준, 정보 유지, 프롬프트 비교가 어떻게 작동하는지 알아보세요.',

  footerPrivacy:
    'MalTu는 메시지를 저장하지 않지만, 변환을 위해 Google Gemini로 전송돼요. 개인 정보는 붙여 넣지 마세요.',
};

export const UI: Record<UiLang, UiText> = { en, ko };

// Korean names for things that live in data/presets.ts
export const TEST_TITLE_KO: Record<string, string> = {
  'Landlord deposit delay': '집주인 보증금 반환 지연',
  'Frustrated professor deadline ask': '교수님께 마감 문의 (답답한 마음)',
  'Weekend extra work refusal': '주말 추가 근무 거절',
  'Team project free-rider': '팀플 무임승차',
  'Delivery refund complaint': '배달 환불 불만',
  'Declining sudden schedule change': '갑작스러운 일정 변경 거절',
  'Professor extension (English draft)': '교수님께 기한 연장 요청 (영어 초안)',
  'Heater repair request (English draft)': '난방 수리 요청 (영어 초안)',
  'Splitting group dinner cost (Vietnamese)': '회식비 나누기 (베트남어 초안)',
  'Apology for missing shift (English)': '근무 빠진 것 사과 (영어 초안)',
};

export const CATEGORY_KO: Record<string, string> = {
  'Korean Mad to Normal': '화난 한국어 → 정중하게',
  'Foreign Draft to Korean': '외국어 초안 → 한국어',
};

export const FAQ_KO: { q: string; a: string }[] = [
  {
    q: '왜 높임말 수준이 그렇게 중요한가요?',
    a: '교수님이나 상사에게 반말이나 퉁명스러운 해요체를 보내면 의도와 달리 무례하게 들릴 수 있고, 친한 친구에게 너무 딱딱한 하십시오체를 쓰면 거리감이 느껴져요. 받는 사람을 고르면 어미와 높임 표현이 자동으로 맞춰져요.',
  },
  {
    q: '화난 한국어를 그대로 붙여 넣어도 되나요?',
    a: '네. 퉁명스럽거나 짜증 섞인 말, 비속어나 느낌표가 많은 카톡 초안도 괜찮아요. MalTu가 공격적인 표현은 빼고, 날짜·금액·하고 싶은 요구는 그대로 지켜 줘요.',
  },
  {
    q: 'Guided Studio와 Simple Prompt는 뭐가 다른가요?',
    a: 'Guided Studio는 받는 사람에 맞는 높임말, 말투, 세 가지 길이, 정보 유지 규칙을 지켜요. Simple Prompt는 한 줄짜리 기본 지시만 보내서, AI가 흔히 하는 실수(높임말 오류, 없던 사과 추가 등)를 비교해 볼 수 있어요.',
  },
  {
    q: '제 메시지가 저장되나요?',
    a: 'MalTu는 메시지를 어떤 데이터베이스에도 저장하지 않아요. 다만 변환을 위해 메시지가 Google Gemini로 전송되고, 무료 요금제에서는 Google이 서비스 개선에 사용할 수 있어요. 그러니 이름, 전화번호, 주소, 계좌번호 같은 개인 정보는 붙여 넣지 마세요. 평가 표는 내 브라우저에만 남아요.',
  },
];
