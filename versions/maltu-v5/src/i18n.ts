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
  // "Show what to fix" (coach) + feedback
  coachButton: 'Show what to fix',
  coachLoading: 'Checking...',
  buttonsHint: 'Rewrite: get 3 finished messages. Show what to fix: learn which words to change into what.',
  coachTitle: 'What to change',
  apply: 'Apply',
  applied: 'Applied',
  applyAll: 'Apply all',
  removeWord: '(remove)',
  noEdits: 'Nothing to fix. It already sounds fine for this recipient.',
  coachChanged: 'The text changed. Press "Show what to fix" again to check the new version.',
  kinds: { speech_level: 'Speech level', rude: 'Rude', emotion: 'Emotion', unclear: 'Unclear', grammar: 'Grammar', natural: 'More natural' } as Record<string, string>,
  rewriteRecTitle: 'Better to rewrite the whole message',
  rewriteRecDesc: 'Too much would change word by word, so here is a calmer version of the whole message.',
  rewriteRecUse: 'Use this version',
  rewriteRecMore: 'Get 3 versions (Rewrite)',
  keyLessons: 'Main lessons',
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
  tone: 'Tone',
  purpose: 'Purpose',
  rewriteIn: 'Rewrite in',
  backTranslation: 'Explain the meaning in',
  rewriteButton: (lang: string) => `Rewrite in ${lang}`,
  rewriting: (lang: string) => `Rewriting in ${lang}...`,
  langKorean: 'Korean',
  langEnglish: 'English',

  rewriteFailed: 'Rewrite failed',
  readyToRewrite: 'Ready to rewrite',
  readyTitle: 'You’ll get three versions',
  readyDesc:
    'Paste an angry KakaoTalk message, or a draft in English or Vietnamese, just as it is.',
  readyShort: 'a short message, ready for KakaoTalk or SMS',
  readyFull: 'a complete message with greeting and closing',
  readyAlt: 'the same meaning, said a different way',

  input: 'Input',
  copy: 'Copy',
  copied: 'Copied',
  meaning: 'Meaning: ',
  whyChanged: 'Why it changed',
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
  coachButton: '고칠 부분 보기',
  coachLoading: '확인하는 중...',
  buttonsHint: '다듬기: 완성된 문장 3개 받기 · 고칠 부분 보기: 어디를 무엇으로 바꿀지 배우기',
  coachTitle: '이렇게 고쳐 보세요',
  apply: '적용',
  applied: '적용함',
  applyAll: '모두 적용',
  removeWord: '(빼기)',
  noEdits: '고칠 부분이 없어요. 이 상대에게 보내기에 괜찮아요.',
  coachChanged: '문장이 바뀌었어요. "고칠 부분 보기"를 다시 누르면 새 문장을 확인해 줘요.',
  kinds: { speech_level: '높임말', rude: '무례함', emotion: '감정 표현', unclear: '불분명', grammar: '문법', natural: '더 자연스럽게' } as Record<string, string>,
  rewriteRecTitle: '이 문장은 통째로 다시 쓰는 게 나아요',
  rewriteRecDesc: '한 단어씩 고치기엔 바꿀 곳이 너무 많아서, 전체를 차분하게 다시 써 봤어요.',
  rewriteRecUse: '이 문장으로 바꾸기',
  rewriteRecMore: '세 가지 버전으로 받기 (다듬기)',
  keyLessons: '핵심 포인트',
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
  tone: '원하는 말투',
  purpose: '메시지 작성 목적',
  rewriteIn: '변환할 언어',
  backTranslation: '뜻을 확인할 언어',
  rewriteButton: (lang: string) => `${lang}로 다듬기`,
  rewriting: () => '다듬는 중...',
  langKorean: '한국어',
  langEnglish: '영어',

  rewriteFailed: '변환하지 못했어요',
  readyToRewrite: '준비됐어요',
  readyTitle: '세 가지 버전으로 확인해 보세요',
  readyDesc: '화가 나서 쓴 카카오톡 메시지부터 영어·베트남어로 작성한 초안까지, 원문 그대로 입력하면 돼요.',
  readyShort: '카카오톡이나 문자로 바로 보내기 좋은 간결한 버전',
  readyFull: '인사부터 마무리까지 자연스럽게 구성한 완성형 버전',
  readyAlt: '같은 의미를 유지하면서 색다르게 표현한 버전',

  input: '입력 언어',
  copy: '복사',
  copied: '복사했어요',
  meaning: '뜻: ',
  whyChanged: '이렇게 바꿨어요',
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
    a: 'Guided Studio에서는 메시지를 받을 사람과 원하는 말투, 작성 목적을 설정하면 세 가지 버전의 결과를 확인할 수 있어요. Simple Prompt에서는 별도의 설정 없이 간단한 명령어만 입력해 결과를 만들 수 있죠. 두 방식을 비교하면서 AI가 높임말을 잘못 사용하거나, 원하지 않는 사과 표현을 덧붙이는 등의 문제도 살펴볼 수 있어요.',
  },
  {
    q: '입력한 메시지는 안전하게 관리되나요?',
    a: 'MalTu 자체적으로 입력한 메시지를 저장하지는 않아요. 하지만 메시지를 변환하는 과정에서 Google Gemini에 내용이 전달되며, 무료 이용자의 데이터는 Google의 정책에 따라 서비스 개선에 활용될 수 있어요. 따라서 개인정보나 민감한 정보는 입력하지 않는 것을 권장해요. 평가 결과는 서버가 아닌 사용 중인 브라우저에 저장돼요.',
  },
];
