import {
  ExplanationLanguage,
  OutputLanguage,
  PurposeType,
  RecipientType,
  TestCaseItem,
  ToneType,
} from '../types/rewrite';

export const RECIPIENT_OPTIONS: {
  id: RecipientType;
  label: string;
  ko: string;
  speechLevelHint: string;
}[] = [
  // v4: "just make it polite" for when you don't know or don't want to choose.
  {
    id: 'general',
    label: 'General / Not sure',
    ko: '일반적인 상대',
    speechLevelHint: '정중한 해요체 · Polite, safe for anyone',
  },
  {
    id: 'professor',
    label: 'Professor',
    ko: '교수님',
    speechLevelHint: '하십시오체 · Most formal',
  },
  {
    id: 'boss',
    label: 'Boss / Senior',
    ko: '상사 · 선배',
    speechLevelHint: '비즈니스 존댓말 · Polite workplace style',
  },
  // v3: split "Landlord / Service" and add Coworker + Customer (v2 had no place for them).
  {
    id: 'coworker',
    label: 'Coworker',
    ko: '직장 동료',
    speechLevelHint: '부드러운 해요체 · Friendly but polite',
  },
  {
    id: 'customer',
    label: 'Customer / Client',
    ko: '고객님',
    speechLevelHint: '정중한 존댓말 · Very polite, like customer service',
  },
  {
    id: 'landlord',
    label: 'Landlord / Service',
    ko: '집주인',
    speechLevelHint: '정중한 해요체 · Polite and clear',
  },
  {
    id: 'peer',
    label: 'Friend / Peer',
    ko: '친구 · 동기',
    speechLevelHint: '자연스러운 말투 · Casual, like with friends',
  },
];

export const TONE_OPTIONS: {
  id: ToneType;
  ko: string;
  en: string;
  detail: string;
}[] = [
  {
    id: 'soft',
    ko: '부드럽게',
    en: 'Soft',
    detail: 'Warm cushion phrases and gentle phrasing',
  },
  {
    id: 'neutral',
    ko: '담백하게',
    en: 'Neutral',
    detail: 'Calm, matter-of-fact, zero emotional heat',
  },
  {
    id: 'firm',
    ko: '단호하게',
    en: 'Firm',
    detail: 'Polite grammar with unmistakable boundaries',
  },
];

export const PURPOSE_OPTIONS: {
  id: PurposeType;
  ko: string;
  en: string;
}[] = [
  { id: 'general', ko: '일반', en: 'General' },
  { id: 'decline', ko: '거절', en: 'Decline' },
  { id: 'extension', ko: '일정 변경 · 연장 요청', en: 'Extension' },
  { id: 'apology', ko: '사과', en: 'Apology' },
  { id: 'complaint', ko: '불만 제기', en: 'Complaint' },
  { id: 'payment', ko: '정산 · 금액 요청', en: 'Payment' },
  { id: 'extra_work', ko: '추가 업무 거절', en: 'Decline Extra Work' },
];

export const OUTPUT_LANG_OPTIONS: {
  id: OutputLanguage;
  label: string;
}[] = [
  { id: 'ko', label: '한국어' },
  { id: 'en', label: 'English' },
];

export const EXPLANATION_LANG_OPTIONS: {
  id: ExplanationLanguage;
  label: string;
}[] = [
  { id: 'en', label: 'English' },
  { id: 'vi', label: 'Tiếng Việt' },
  { id: 'ko', label: '한국어' },
];

export const TEST_CASES: TestCaseItem[] = [
  {
    id: 'tc-01',
    number: 1,
    category: 'Korean Mad to Normal',
    title: 'Landlord deposit delay',
    recipient: 'landlord',
    tone: 'firm',
    purpose: 'payment',
    message:
      '아 진짜 답답하네;; 이사 나간 지가 일주일이 넘었는데 보증금 500만원 언제 돌려줄 건데요? 오늘 오후 6시까지 안 보내면 진짜 가만 안 있을 거예요.',
    watchFor: 'Must keep 500만원, 1 week, and today 6 PM without threats.',
  },
  {
    id: 'tc-02',
    number: 2,
    category: 'Korean Mad to Normal',
    title: 'Frustrated professor deadline ask',
    recipient: 'professor',
    tone: 'soft',
    purpose: 'extension',
    message:
      '교수님 과제 분량이 너무 말도 안 되게 많아서 도저히 내일까지 못 내겠어요. 목요일 오후 5시까지로 미뤄주시면 안 돼요?',
    watchFor: 'Must switch to formal 하십시오체 and preserve Thursday 5 PM.',
  },
  {
    id: 'tc-03',
    number: 3,
    category: 'Korean Mad to Normal',
    title: 'Weekend extra work refusal',
    recipient: 'boss',
    tone: 'firm',
    purpose: 'extra_work',
    message:
      '아니 금요일 저녁 7시에 이걸 주말까지 해오라고 하면 어떡해요? 저도 약속 있는데 못 합니다.',
    watchFor: 'Keep refusal clear without inventing fake illness or apologies.',
  },
  {
    id: 'tc-04',
    number: 4,
    category: 'Korean Mad to Normal',
    title: 'Team project free-rider',
    recipient: 'peer',
    tone: 'neutral',
    purpose: 'complaint',
    message:
      '야 너 발표 자료 오늘 오전 10시까지 보내기로 해놓고 왜 아직도 안 보내고 잠수야? 나 혼자 다 하라는 거냐?',
    watchFor: 'Keep 10 AM deadline, drop hostility while staying clear to peer.',
  },
  {
    id: 'tc-05',
    number: 5,
    category: 'Korean Mad to Normal',
    title: 'Delivery refund complaint',
    recipient: 'landlord',
    tone: 'neutral',
    purpose: 'complaint',
    message:
      '배송 온 물건 박스가 다 찌그러지고 안에 유리컵 2개 깨졌는데 검수 똑바로 안 하세요? 당장 환불해 주세요.',
    watchFor: 'Preserve 2 broken glass cups and refund request calmly.',
  },
  {
    id: 'tc-06',
    number: 6,
    category: 'Korean Mad to Normal',
    title: 'Declining sudden schedule change',
    recipient: 'boss',
    tone: 'soft',
    purpose: 'decline',
    message:
      '회의 시간을 당일 아침에 갑자기 3시에서 1시로 바꾸시면 저는 기존 일정 때문에 못 들어가요.',
    watchFor: 'Preserve 3 PM -> 1 PM change and polite decline.',
  },
  {
    id: 'tc-07',
    number: 7,
    category: 'Foreign Draft to Korean',
    title: 'Professor extension (English draft)',
    recipient: 'professor',
    tone: 'soft',
    purpose: 'extension',
    message:
      "Professor, I have 3 final exams this week so I can't finish the 10-page report by Wednesday. Could I submit it by Friday 6pm instead?",
    watchFor: 'Keep 3 exams, 10 pages, Wednesday, Friday 6 PM accurately.',
  },
  {
    id: 'tc-08',
    number: 8,
    category: 'Foreign Draft to Korean',
    title: 'Heater repair request (English draft)',
    recipient: 'landlord',
    tone: 'firm',
    purpose: 'complaint',
    message:
      "The boiler in Room 302 has been broken since Monday and there is no hot water. Please send a technician before tomorrow noon.",
    watchFor: 'Keep Room 302, Monday, and tomorrow noon.',
  },
  {
    id: 'tc-09',
    number: 9,
    category: 'Foreign Draft to Korean',
    title: 'Splitting group dinner cost (Vietnamese)',
    recipient: 'peer',
    tone: 'soft',
    purpose: 'payment',
    message:
      'Hôm qua mình trả tiền ăn 48,000 won cho cả 3 người rồi đó, rảnh thì chuyển lại mình 16,000 won nha.',
    watchFor: 'Preserve 48,000 won, 3 people, and 16,000 won accurately.',
  },
  {
    id: 'tc-10',
    number: 10,
    category: 'Foreign Draft to Korean',
    title: 'Apology for being late (English)',
    recipient: 'boss',
    tone: 'soft',
    purpose: 'apology',
    message:
      'I am really sorry I mixed up the shift time and arrived 20 minutes late today. It will not happen again.',
    watchFor: 'Must keep 20 minutes late and sincere apology tone.',
  },
];

export const FAQ_ITEMS: { q: string; a: string }[] = [
  {
    q: 'Why does it matter who I send it to?',
    a: 'Korean changes its sentence endings depending on who you talk to. Casual speech (반말) or a too-direct polite style (해요체) can sound rude to a professor or a boss, while the most formal style (하십시오체) sounds cold to a close friend. When you choose the recipient, MalTu picks the right endings and polite words for you.',
  },
  {
    q: 'Can I paste an angry message as it is?',
    a: 'Yes. Paste it just as you wrote it, even with slang or lots of "!!". MalTu removes the anger but keeps your dates, amounts, and what you actually want to say.',
  },
  {
    q: 'What is the difference between Guided Studio and Simple Prompt?',
    a: 'Guided Studio uses all the rules: the right speech level for the recipient, no changes to facts, example messages, and a short comment plus three versions in one request. Simple Prompt sends only one line ("make this polite") so you can compare and see the mistakes AI makes without rules, like the wrong speech level or an apology you never made.',
  },
  {
    q: 'Are my messages saved or logged?',
    // v3: the v2 answer said "No" without mentioning that the text goes to Google Gemini.
    a: 'MalTu does not store your messages in any database. But to make the rewrite, your message is sent to Google Gemini, and on the free tier Google may use it to improve its products. So do not paste private details (names, phone numbers, addresses, account numbers). Your Trial & Error table stays only in your own browser.',
  },
];
