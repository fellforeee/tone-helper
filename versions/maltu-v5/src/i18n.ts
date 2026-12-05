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

  heroTitle: 'Wrote it angry? Send it polite.',
  heroSub:
    'MalTu rewrites your message in the right tone for the person you’re sending it to. Dates and amounts stay the same, and you can see what the message means.',
  notStored: 'MalTu doesn’t save your messages.',
  // v5 (one button): comment + 3 versions from one request
  commentTitle: 'What to change',
  removed: '(remove)',
  copyWithoutAdded: 'Copy without yellow part',
  addedNote: 'The yellow part is a suggestion you did not write. Use it only if it is true for you.',
  cachedNote: 'Same as before: shown again without using the AI',
  fbTitle: 'Was this result helpful?',
  fbLearnTitle: 'Were these fixes helpful?',
  fbGood: 'Helpful',
  fbBad: 'Not really',
  fbBest: 'Best version',
  fbNone: 'None',
  fbPh: 'What was unnatural or wrong? (optional, don’t include personal info)',
  fbLearnPh: 'Was a fix wrong, or did it miss something rude? (optional)',
  fbSave: 'Send feedback',
  fbThanks: 'Thanks! Your feedback was saved in this browser.',
  fbForm: 'Send it to the developer too (Google Form)',
  fbLogTitle: 'User feedback',
  fbLogSub: 'Saved in this browser only. Copy it into the DEVLOG.',
  fbLogCopy: 'Copy as Markdown',
  fbLogClear: 'Clear',
  fbLogEmpty: 'No feedback yet.',
  modeGuided: 'Guided Studio',
  modeSimple: 'Simple Prompt',
  baselineTitle: 'Simple Prompt preview',
  baselineDesc: 'This mode sends only a one-line instruction, with no recipient, tone or fact-keeping rules, so you can see the mistakes AI makes without guidance.',
  runBaseline: 'Run Simple Prompt',
  baselineOutput: 'Simple Prompt result',
  baselineNote: 'No rules applied',

  originalMessage: 'Your message',
  tryAnother: 'Load an example',
  clear: 'Clear',
  keepsFacts: 'Dates, amounts and promises stay the same.',
  sendingTo: 'Who is it for?',
  purpose: 'Purpose',
  rewriteIn: 'Rewrite in',
  backTranslation: 'Explain the meaning in',
  rewriteButton: (lang: string) => `Rewrite in ${lang}`,
  rewriting: (lang: string) => `Rewriting in ${lang}...`,
  langKorean: 'Korean',
  langEnglish: 'English',

  rewriteFailed: 'Rewrite failed',
  readyToRewrite: 'Ready to rewrite',
  readyTitle: 'One click: a short comment and three versions',
  readyDesc:
    'Paste an angry KakaoTalk message, or a draft in English or Vietnamese, just as it is.',
  readySoft: 'shows understanding first, and may suggest a next step (marked in yellow)',
  readyStandard: 'clear and polite, ready to send',
  readyShort: 'one or two lines for KakaoTalk or SMS',

  input: 'Input',
  copy: 'Copy',
  copied: 'Copied',
  meaning: 'Meaning: ',
  aiWarning: 'These notes are written by AI and can be wrong. Check important messages with a native speaker.',
  factsPreserved: 'Kept as is:',

  examplesTitle: 'Example messages',
  examplesSub: 'Not sure what to write? Click "Load" on an example to try it.',
  load: 'Load',
  filterAll: 'All (10)',
  filterKo: 'Angry Korean (6)',
  filterForeign: 'Foreign drafts (4)',

  faqTitle: 'Frequently Asked Questions',
  faqSub: 'Things you might wonder about while using MalTu.',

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
  heroTitle: '욱해서 쓴 메시지도 정중하게 바꿔 드려요',
  heroSub: '상대방과 상황에 어울리는 말투로 메시지를 다듬어 드려요. 날짜와 금액 등 중요한 내용은 그대로 유지하고, 메시지의 의미도 함께 설명해 드려요.',
  notStored: '입력한 메시지는 저장되지 않아요.',
  commentTitle: '이렇게 바꿨어요',
  removed: '(빼기)',
  copyWithoutAdded: '노란 부분 빼고 복사',
  addedNote: '노란 부분은 원래 메시지에 없던 제안이에요. 사실에 맞을 때만 쓰세요.',
  cachedNote: '같은 내용이라 AI를 다시 쓰지 않고 보여 드려요',
  fbTitle: '이 결과가 도움이 됐나요?',
  fbLearnTitle: '고칠 부분 안내가 도움이 됐나요?',
  fbGood: '도움 됐어요',
  fbBad: '별로예요',
  fbBest: '가장 좋은 버전',
  fbNone: '없음',
  fbPh: '어색하거나 틀린 부분이 있었나요? (선택, 개인정보는 빼 주세요)',
  fbLearnPh: '틀린 안내나 놓친 무례한 표현이 있었나요? (선택)',
  fbSave: '의견 보내기',
  fbThanks: '고마워요! 의견이 이 브라우저에 저장됐어요.',
  fbForm: '개발자에게도 보내기 (Google Form)',
  fbLogTitle: '사용자 의견',
  fbLogSub: '이 브라우저에만 저장돼요. DEVLOG에 복사해 두세요.',
  fbLogCopy: 'Markdown으로 복사',
  fbLogClear: '지우기',
  fbLogEmpty: '아직 의견이 없어요.',
  modeGuided: 'Guided Studio',
  modeSimple: 'Simple Prompt',
  baselineTitle: 'Simple Prompt 미리 보기',
  baselineDesc: '받는 사람, 말투, 핵심 정보 유지 같은 규칙 없이 한 줄 명령만 보내요. 아무 안내 없이 AI가 어떤 실수를 하는지 확인할 수 있어요.',
  runBaseline: 'Simple Prompt로 실행하기',
  baselineOutput: 'Simple Prompt 결과',
  baselineNote: '규칙 없이 생성됨',

  originalMessage: '보내고 싶은 메시지',
  tryAnother: '예시 불러오기',
  clear: '지우기',
  keepsFacts: '날짜·금액·약속 등 핵심 정보는 변경하지 않아요.',
  sendingTo: '누구에게 보내나요?',
  purpose: '메시지 작성 목적',
  rewriteIn: '변환할 언어',
  backTranslation: '뜻을 확인할 언어',
  rewriteButton: (lang: string) => `${lang}로 다듬기`,
  rewriting: () => '다듬는 중...',
  langKorean: '한국어',
  langEnglish: '영어',

  rewriteFailed: '변환하지 못했어요',
  readyToRewrite: '준비됐어요',
  readyTitle: '한 번에 짧은 설명과 세 가지 버전을 받아요',
  readyDesc: '화가 나서 쓴 카카오톡 메시지부터 영어·베트남어로 작성한 초안까지, 원문 그대로 입력하면 돼요.',
  readySoft: '상대의 입장을 먼저 헤아리고, 다음 단계를 제안하기도 하는 버전 (제안은 노란색으로 표시)',
  readyStandard: '분명하고 예의 바르게, 바로 보낼 수 있는 버전',
  readyShort: '카카오톡이나 문자로 보내기 좋은 한두 줄 버전',

  input: '입력 언어',
  copy: '복사',
  copied: '복사했어요',
  meaning: '뜻: ',
  aiWarning: 'AI가 쓴 설명이라 틀릴 수 있어요. 중요한 메시지는 한국 친구에게 한번 물어보세요.',
  factsPreserved: '그대로 둔 내용:',

  examplesTitle: '예시 메시지',
  examplesSub: '어떤 말투로 작성해야 할지 고민된다면 아래 예시를 활용해 보세요.',
  load: '불러오기',
  filterAll: '전체 (10)',
  filterKo: '화난 한국어 (6)',
  filterForeign: '외국어 초안 (4)',

  faqTitle: '자주 묻는 질문 (FAQ)',
  faqSub: 'MalTu를 사용하면서 궁금할 수 있는 점들을 정리했어요.',

  footerPrivacy: 'MalTu는 메시지를 저장하지 않아요. 다만 변환할 때 Google Gemini로 전송되니 개인 정보는 넣지 마세요.',
};

export const UI: Record<UiLang, UiText> = { en, ko };

// Korean names for things that live in data/presets.ts
export const TEST_TITLE_KO: Record<string, string> = {
  'Landlord deposit delay': '보증금을 돌려주지 않는 집주인',
  'Frustrated professor deadline ask': '교수님께 과제 제출 기한 문의',
  'Weekend extra work refusal': '주말 추가 근무 거절',
  'Team project free-rider': '팀 프로젝트 무임승차',
  'Delivery refund complaint': '배송 상품 환불 요청',
  'Declining sudden schedule change': '갑작스러운 일정 변경 거절',
  'Professor extension (English draft)': '교수님께 제출 기한 연장 요청 (영어)',
  'Heater repair request (English draft)': '난방 고장 수리 요청 (영어)',
  'Splitting group dinner cost (Vietnamese)': '식사비 정산 요청 (베트남어)',
  'Apology for being late (English)': '지각에 대한 사과 (영어)',
};

export const CATEGORY_KO: Record<string, string> = {
  'Korean Mad to Normal': '화난 한국어',
  'Foreign Draft to Korean': '외국어 초안',
};

export const FAQ_KO: { q: string; a: string }[] = [
  {
    q: '왜 상대방에 따라 말투를 바꿔야 하나요?',
    a: '같은 말이라도 누구에게 전달하느냐에 따라 다르게 받아들여질 수 있어요. 교수님이나 직장 상사에게는 예의를 갖춘 표현이 필요하고, 친한 친구에게는 편안하고 자연스러운 말투가 더 잘 어울리죠. MalTu는 메시지를 받을 사람에 맞춰 적절한 높임말과 표현을 추천해 드려요.',
  },
  {
    q: '감정이 담긴 메시지도 그대로 입력해도 되나요?',
    a: '물론이에요! 화가 나거나 답답한 마음이 담긴 문장, 거친 표현이 포함된 메시지도 괜찮아요. 원래 전달하려던 의도와 핵심 내용은 유지하면서 상대방이 불편하게 느낄 수 있는 표현만 자연스럽게 바꿔 드려요. 날짜나 금액, 구체적인 요청 사항도 빠뜨리지 않아요.',
  },
  {
    q: 'Guided Studio와 Simple Prompt는 어떤 차이가 있나요?',
    a: 'Guided Studio에서는 받는 사람에 맞는 높임말, 사실 유지 규칙, 예시를 모두 적용해 짧은 설명과 세 가지 버전을 한 번에 받아요. Simple Prompt에서는 별도의 설정 없이 간단한 명령어만 입력해 결과를 만들 수 있죠. 두 방식을 비교하면서 AI가 높임말을 잘못 사용하거나, 원하지 않는 사과 표현을 덧붙이는 등의 문제도 살펴볼 수 있어요.',
  },
  {
    q: '입력한 메시지는 안전하게 관리되나요?',
    a: 'MalTu 자체적으로 입력한 메시지를 저장하지는 않아요. 하지만 메시지를 변환하는 과정에서 Google Gemini에 내용이 전달되며, 무료 이용자의 데이터는 Google의 정책에 따라 서비스 개선에 활용될 수 있어요. 따라서 개인정보나 민감한 정보는 입력하지 않는 것을 권장해요. 평가 결과는 서버가 아닌 사용 중인 브라우저에 저장돼요.',
  },
];
