// MalTu v6: options, UI text, examples, and the tone-checker rules.
(function () {
  'use strict';

  // lvl: default speech level (f = 하십시오체, p = 해요체, c = 반말)
  const RECIPIENTS = [
    { id: 'general', ko: '일반적인 상대', en: 'General / Not sure', lvl: 'p', addr: { ko: '', en: '' },
      why: { ko: '잘 모르는 상대에게는 누구에게나 무난한 해요체(-요)가 가장 안전해요.', en: 'For someone you don’t know well, polite 해요체 (-요) is the safest choice.' } },
    { id: 'professor', ko: '교수님', en: 'Professor', lvl: 'f', addr: { ko: '교수님', en: 'Professor' },
      why: { ko: '교수님께는 가장 격식 있는 하십시오체(-습니다)가 기본이에요.', en: 'With a professor, the most formal 하십시오체 (-습니다) is the default.' } },
    { id: 'boss', ko: '상사 · 선배', en: 'Boss / Senior', lvl: 'f', addr: { ko: '팀장님', en: '' },
      why: { ko: '직장 상사에게는 하십시오체를 쓰고, 이름 대신 "팀장님"처럼 직함으로 불러요.', en: 'At work, use 하십시오체 with a boss and call them by title (e.g. 팀장님), not by name.' } },
    { id: 'coworker', ko: '직장 동료', en: 'Coworker', lvl: 'p', addr: { ko: '', en: '' },
      why: { ko: '비슷한 직급의 동료에게는 부드러운 해요체가 자연스러워요. 반말은 서로 정했을 때만 써요.', en: 'With coworkers at your level, soft 해요체 sounds natural. Use 반말 only if you both agreed to.' } },
    { id: 'customer', ko: '고객님', en: 'Customer', lvl: 'f', addr: { ko: '고객님', en: '' },
      why: { ko: '고객에게는 정중한 하십시오체를 쓰되, 가격·기한 같은 조건은 분명하게 남겨요.', en: 'With customers, use polite 하십시오체 but keep conditions like price and deadline clear.' } },
    { id: 'landlord', ko: '집주인', en: 'Landlord / Service', lvl: 'p', addr: { ko: '', en: '' },
      why: { ko: '집주인·관리인·고객센터에는 정중한 해요체로 말하고, 요청은 분명하게 해요.', en: 'With a landlord, building manager or customer service, use polite 해요체 and make the request clear.' } },
    { id: 'peer', ko: '친구 · 동기', en: 'Friend / Peer', lvl: 'c', addr: { ko: '', en: '' },
      why: { ko: '친한 친구·동기에게는 반말이 자연스러워요. 화난 말투만 빼고 친근함은 남겨요.', en: 'With close friends, 반말 is natural. Only the anger is removed; the friendliness stays.' } },
  ];

  const TONES = [
    { id: 'soft', ko: '부드럽게', en: 'Soft',
      why: { ko: '부드럽게: "혹시 괜찮으시다면", "번거로우시겠지만" 같은 쿠션 표현을 넣었어요.', en: 'Soft: cushion phrases like "혹시 괜찮으시다면" (if it’s okay with you) were added.' } },
    { id: 'neutral', ko: '담백하게', en: 'Neutral',
      why: { ko: '담백하게: 감정 표현 없이 필요한 내용만 썼어요.', en: 'Neutral: only the needed content, no emotion.' } },
    { id: 'firm', ko: '단호하게', en: 'Firm',
      why: { ko: '단호하게: 공손한 어미는 지키면서 요청과 기한은 분명하게 남겼어요. 협박 대신 "어려우면 가능한 일정을 알려 달라"고 썼어요.', en: 'Firm: polite endings, but the request and deadline stay clear. Instead of a threat, it asks them to say when it can be done.' } },
  ];

  const LEVELS = {
    f: { ko: '하십시오체 (-습니다)', en: 'Formal 하십시오체 (-습니다)' },
    p: { ko: '해요체 (-요)', en: 'Polite 해요체 (-요)' },
    c: { ko: '반말', en: 'Casual 반말' },
  };
  const LEVELS_EN_OUT = {
    f: { ko: '격식 있는 영어', en: 'Formal English' },
    p: { ko: '정중하고 친근한 영어', en: 'Polite, friendly English' },
    c: { ko: '편한 영어', en: 'Casual English' },
  };

  // Slot placeholders depend on the OUTPUT language (what you type goes into the message as is).
  const PURPOSES = [
    { id: 'request', ko: '부탁 · 문의', en: 'Request', slots: [
      { k: 'task', req: true, ko: '부탁할 내용', en: 'What you are asking for', ph: { ko: '회의 자료 공유', en: 'share the meeting slides' },
        hint: { ko: '명사로 적어 주세요 (예: 회의 자료 공유)', en: 'start with a verb (e.g. share the slides)' } },
      { k: 'when', ko: '언제까지 (선택)', en: 'By when (optional)', ph: { ko: '내일 오후 3시', en: '3pm tomorrow' } },
      { k: 'reason', ko: '이유 (선택)', en: 'Reason (optional)', ph: { ko: '다음 주 발표를 준비해야 해서', en: 'I need them for next week’s presentation' } },
    ] },
    { id: 'extension', ko: '일정 변경 · 연장 요청', en: 'Extension', slots: [
      { k: 'what', req: true, ko: '무엇의 기한인가요', en: 'Deadline for what', ph: { ko: '이번 과제', en: 'the report' } },
      { k: 'original', ko: '원래 기한 (선택)', en: 'Original deadline (optional)', ph: { ko: '수요일', en: 'Wednesday' } },
      { k: 'newDate', req: true, ko: '원하는 새 기한', en: 'New deadline you want', ph: { ko: '금요일 오후 6시', en: 'Friday 6pm' } },
      { k: 'reason', ko: '이유 (선택)', en: 'Reason (optional)', ph: { ko: '이번 주에 기말고사가 3개 있어서', en: 'I have 3 final exams this week' } },
    ] },
    { id: 'apology', ko: '사과', en: 'Apology', slots: [
      { k: 'what', req: true, ko: '무엇에 대한 사과인가요', en: 'What are you sorry for', ph: { ko: '오늘 회의에 10분 늦은 일', en: 'being 10 minutes late to today’s meeting' },
        hint: { ko: '"~한 일"처럼 적어 주세요', en: 'start with -ing (e.g. being late)' } },
      { k: 'fix', ko: '앞으로 어떻게 할지 (선택)', en: 'What you will do next time (optional)', ph: { ko: '시간 확인', en: 'leave home earlier' } },
    ] },
    { id: 'complaint', ko: '불만 제기', en: 'Complaint', slots: [
      { k: 'issue', req: true, ko: '어떤 문제인가요', en: 'What is the problem', ph: { ko: '302호 보일러 고장', en: 'the boiler in Room 302 has been broken' },
        hint: { ko: '짧은 명사로 (예: 302호 보일러 고장)', en: 'a full clause (e.g. the heater has been broken)' } },
      { k: 'since', ko: '언제부터 (선택)', en: 'Since when (optional)', ph: { ko: '월요일', en: 'Monday' } },
      { k: 'want', req: true, ko: '원하는 조치', en: 'What you want them to do', ph: { ko: '기사님 방문', en: 'send a technician' } },
      { k: 'when', ko: '언제까지 (선택)', en: 'By when (optional)', ph: { ko: '내일 정오', en: 'tomorrow noon' } },
    ] },
    { id: 'payment', ko: '정산 · 금액 요청', en: 'Payment', slots: [
      { k: 'forWhat', req: true, ko: '무엇에 대한 돈인가요', en: 'Money for what', ph: { ko: '보증금', en: 'the deposit' } },
      { k: 'amount', req: true, ko: '금액', en: 'Amount', ph: { ko: '500만원', en: '5,000,000 won' } },
      { k: 'when', ko: '언제까지 (선택)', en: 'By when (optional)', ph: { ko: '오늘 오후 6시', en: '6pm today' } },
      { k: 'reason', ko: '상황 설명 (선택)', en: 'Situation (optional)', ph: { ko: '이사 나간 지 일주일이 넘어서', en: 'It has been over a week since I moved out' } },
    ] },
    { id: 'decline', ko: '거절', en: 'Decline', slots: [
      { k: 'what', req: true, ko: '거절할 일', en: 'What you are declining', ph: { ko: '이번 주 금요일 회식 참석', en: 'join the team dinner this Friday' },
        hint: { ko: '명사로 적어 주세요', en: 'start with a verb (e.g. join the dinner)' } },
      { k: 'reason', ko: '이유 (선택)', en: 'Reason (optional)', ph: { ko: '기존 일정이 있어서', en: 'I already have plans that day' } },
      { k: 'alt', ko: '대신 가능한 것 (선택)', en: 'What you can do instead (optional)', ph: { ko: '다음 회식 참석', en: 'I would be happy to join next time' } },
    ] },
    { id: 'extra_work', ko: '추가 업무 거절', en: 'Decline Extra Work', slots: [
      { k: 'task', req: true, ko: '맡기 어려운 업무', en: 'The extra work', ph: { ko: '주말 동안 보고서 작업', en: 'work on the report over the weekend' } },
      { k: 'reason', ko: '이유 (선택)', en: 'Reason (optional)', ph: { ko: '주말에 이미 약속이 있어서', en: 'I already have plans this weekend' } },
      { k: 'alt', ko: '대신 가능한 것 (선택)', en: 'What you can do instead (optional)', ph: { ko: '월요일 오전 작업', en: 'I can start on it first thing Monday morning' } },
    ] },
  ];

  // ---------- examples (the same 10 test messages as v1–v5) ----------
  // draft = the original angry / foreign message, slots = what a user would fill in.
  const EXAMPLES = [
    { id: 1, cat: 'ko', recipient: 'landlord', tone: 'firm', purpose: 'payment',
      title: { ko: '보증금을 돌려주지 않는 집주인', en: 'Landlord deposit delay' },
      draft: '아 진짜 답답하네;; 이사 나간 지가 일주일이 넘었는데 보증금 500만원 언제 돌려줄 건데요? 오늘 오후 6시까지 안 보내면 진짜 가만 안 있을 거예요.',
      slots: {
        ko: { forWhat: '보증금', amount: '500만원', when: '오늘 오후 6시', reason: '이사 나간 지 일주일이 넘어서' },
        en: { forWhat: 'the deposit', amount: '5,000,000 won', when: '6pm today', reason: 'It has been over a week since I moved out' } } },
    { id: 2, cat: 'ko', recipient: 'professor', tone: 'soft', purpose: 'extension',
      title: { ko: '교수님께 과제 제출 기한 문의', en: 'Frustrated professor deadline ask' },
      draft: '교수님 과제 분량이 너무 말도 안 되게 많아서 도저히 내일까지 못 내겠어요. 목요일 오후 5시까지로 미뤄주시면 안 돼요?',
      slots: {
        ko: { what: '이번 과제', original: '내일', newDate: '목요일 오후 5시', reason: '분량이 많아서' },
        en: { what: 'the assignment', original: 'tomorrow', newDate: 'Thursday 5pm', reason: 'The assignment is much longer than I expected' } } },
    { id: 3, cat: 'ko', recipient: 'boss', tone: 'firm', purpose: 'extra_work',
      title: { ko: '주말 추가 근무 거절', en: 'Weekend extra work refusal' },
      draft: '아니 금요일 저녁 7시에 이걸 주말까지 해오라고 하면 어떡해요? 저도 약속 있는데 못 합니다.',
      slots: {
        ko: { task: '주말까지 끝내야 하는 업무(금요일 저녁 7시에 받은 업무)', reason: '주말에 이미 약속이 있어서', alt: '' },
        en: { task: 'finish the work I got at 7pm on Friday by the weekend', reason: 'I already have plans this weekend', alt: '' } } },
    { id: 4, cat: 'ko', recipient: 'peer', tone: 'neutral', purpose: 'complaint',
      title: { ko: '팀 프로젝트 무임승차', en: 'Team project free-rider' },
      draft: '야 너 발표 자료 오늘 오전 10시까지 보내기로 해놓고 왜 아직도 안 보내고 잠수야? 나 혼자 다 하라는 거냐?',
      slots: {
        ko: { issue: '오늘 오전 10시까지 보내 주기로 한 발표 자료', since: '', want: '발표 자료 공유', when: '' },
        en: { issue: 'I still haven’t received the presentation slides that were due at 10am today', since: '', want: 'send them', when: '' } } },
    { id: 5, cat: 'ko', recipient: 'landlord', tone: 'neutral', purpose: 'complaint',
      title: { ko: '배송 상품 환불 요청', en: 'Delivery refund complaint' },
      draft: '배송 온 물건 박스가 다 찌그러지고 안에 유리컵 2개 깨졌는데 검수 똑바로 안 하세요? 당장 환불해 주세요.',
      slots: {
        ko: { issue: '배송된 상품 파손(박스 찌그러짐, 유리컵 2개 깨짐)', since: '', want: '환불', when: '' },
        en: { issue: 'my package arrived with the box crushed and 2 glass cups broken', since: '', want: 'process a refund', when: '' } } },
    { id: 6, cat: 'ko', recipient: 'boss', tone: 'soft', purpose: 'decline',
      title: { ko: '갑작스러운 일정 변경 거절', en: 'Declining sudden schedule change' },
      draft: '회의 시간을 당일 아침에 갑자기 3시에서 1시로 바꾸시면 저는 기존 일정 때문에 못 들어가요.',
      slots: {
        ko: { what: '3시에서 1시로 바뀐 회의 참석', reason: '기존 일정이 있어서', alt: '' },
        en: { what: 'attend the meeting at 1 (moved from 3)', reason: 'I already have another commitment at that time', alt: '' } } },
    { id: 7, cat: 'foreign', recipient: 'professor', tone: 'soft', purpose: 'extension',
      title: { ko: '교수님께 제출 기한 연장 요청 (영어)', en: 'Professor extension (English draft)' },
      draft: "Professor, I have 3 final exams this week so I can't finish the 10-page report by Wednesday. Could I submit it by Friday 6pm instead?",
      slots: {
        ko: { what: '10페이지 보고서', original: '수요일', newDate: '금요일 오후 6시', reason: '이번 주에 기말고사가 3개 있어서' },
        en: { what: 'the 10-page report', original: 'Wednesday', newDate: 'Friday 6pm', reason: 'I have 3 final exams this week' } } },
    { id: 8, cat: 'foreign', recipient: 'landlord', tone: 'firm', purpose: 'complaint',
      intro: { ko: '302호 세입자', en: 'the tenant in Room 302' },
      title: { ko: '난방 고장 수리 요청 (영어)', en: 'Heater repair request (English draft)' },
      draft: 'The boiler in Room 302 has been broken since Monday and there is no hot water. Please send a technician before tomorrow noon.',
      slots: {
        ko: { issue: '302호 보일러 고장(온수 안 나옴)', since: '월요일', want: '기사님 방문', when: '내일 정오 전' },
        en: { issue: 'the boiler in Room 302 has been broken and there has been no hot water', since: 'Monday', want: 'send a technician', when: 'before tomorrow noon' } } },
    { id: 9, cat: 'foreign', recipient: 'peer', tone: 'soft', purpose: 'payment',
      title: { ko: '식사비 정산 요청 (베트남어)', en: 'Splitting group dinner cost (Vietnamese)' },
      draft: 'Hôm qua mình trả tiền ăn 48,000 won cho cả 3 người rồi đó, rảnh thì chuyển lại mình 16,000 won nha.',
      slots: {
        ko: { forWhat: '어제 밥값', amount: '16,000원', when: '', reason: '어제 셋이 먹은 48,000원을 내가 냈으니까' },
        en: { forWhat: 'yesterday’s dinner', amount: '16,000 won', when: '', reason: 'I paid 48,000 won for the three of us yesterday' } } },
    { id: 10, cat: 'foreign', recipient: 'boss', tone: 'soft', purpose: 'apology',
      title: { ko: '지각에 대한 사과 (영어)', en: 'Apology for being late (English)' },
      draft: 'I am really sorry I mixed up the shift time and arrived 20 minutes late today. It will not happen again.',
      slots: {
        ko: { what: '오늘 근무 시간을 착각해서 20분 늦은 일', fix: '근무 시간 확인' },
        en: { what: 'mixing up the shift time and arriving 20 minutes late today', fix: 'make sure it does not happen again' } } },
  ];

  // ---------- tone checker rules ----------
  // level: 'danger' = should change, 'warn' = better to change.
  // notPeer: only flagged when the recipient is not a friend. formalOnly: only for professor/boss/customer.
  const RULES = [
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
  const FACT_RES = [
    /\d[\d,]*\s*(만\s*)?원|\d[\d,]*\s*(won|KRW)|₩\s*\d[\d,]*/gi,
    /(오전|오후|저녁|아침|밤)\s*\d{1,2}시(\s*\d{1,2}분)?|\d{1,2}시(\s*\d{1,2}분)?|\d{1,2}(:\d{2})?\s*(am|pm)\b|\bnoon\b/gi,
    /\d{1,2}월\s*\d{1,2}일|(월|화|수|목|금|토|일)요일|오늘|내일|모레|이번 주|다음 주|\b(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b|\btomorrow\b|\btoday\b|\bnext week\b/gi,
    /\d+\s*(개|명|페이지|분|시간|일|주|호|층)|\b(Room|No\.)\s*\d+|\d+\s*-?\s*(pages?|minutes?|hours?|days?|weeks?|people)\b/gi,
  ];

  // ---------- UI text ----------
  const UI = {
    ko: {
      navStudio: '다듬기', navExamples: '예시', navFaq: '자주 묻는 질문', loadSample: '예시 보기',
      heroTitle: '욱해서 쓴 메시지도 정중하게 바꿔 드려요',
      heroSub: '초안에서 거친 표현을 찾아 알려 주고, 받는 사람과 상황에 어울리는 말투로 메시지를 만들어 드려요. 날짜와 금액은 입력한 그대로 들어가요.',
      offline: 'AI API 없이 작동해요 · 메시지는 이 브라우저 밖으로 나가지 않아요',
      step1: '1. 보내고 싶은 메시지', step1Opt: '선택', draftPh: '예: 아 진짜 답답하네;; 보증금 500만원 언제 돌려줄 건데요?\nOr: Professor, I have 3 exams this week so can I submit Friday 5pm?',
      tryAnother: '예시 불러오기', clear: '지우기',
      checkTitle: '말투 점검', checkOk: '단어 목록에서는 거친 표현을 못 찾았어요.', checkSome: (n) => `다듬으면 좋은 표현 ${n}개`, checkLimit: '단어 목록으로 찾기 때문에 놓치는 표현이 있을 수 있어요.',
      lvlDanger: '꼭 바꾸기', lvlWarn: '바꾸면 좋아요', suggest: '이렇게: ',
      factsTitle: '지켜야 할 정보', factsHint: '누르면 아래에서 마지막으로 선택한 칸에 들어가요.',
      step2: '2. 누구에게, 어떻게 보내나요?', sendingTo: '받는 사람', tone: '원하는 말투', purpose: '메시지 작성 목적', rewriteIn: '변환할 언어',
      level: '높임말', levelAuto: '자동', langKorean: '한국어', langEnglish: '영어',
      step3: '3. 핵심 내용', slotsHint: (lang) => `칸에는 ${lang}로 적어 주세요. 쓴 내용은 한 글자도 바뀌지 않고 그대로 들어가요.`,
      addr: '호칭 (선택)', intro: '나를 소개하는 말 (선택)', introPh: { ko: '○○ 수업을 듣는 응우옌', en: 'Linh from your AI class' },
      required: '필수',
      readyToRewrite: '준비됐어요', readyTitle: '세 가지 버전으로 확인해 보세요',
      readyDesc: '왼쪽에서 받는 사람과 목적을 고르고, 필수 칸만 채우면 바로 만들어져요.',
      missing: (list) => `아직 비어 있어요: ${list}`,
      readyShort: '카카오톡이나 문자로 바로 보내기 좋은 간결한 버전',
      readyFull: '인사부터 마무리까지 자연스럽게 구성한 완성형 버전',
      readyAlt: '같은 의미를 유지하면서 색다르게 표현한 버전',
      vShort: '짧게', vFull: '자세히', vAlt: '다른 표현',
      copy: '복사', copied: '복사했어요', meaning: '뜻 보기', meaningLabel: (lang) => `${lang}로 보면 (입력한 칸은 그대로)`,
      whyChanged: '이렇게 만들었어요', speech: '말 높이',
      whyFacts: (list) => `입력한 내용(${list})은 바꾸지 않고 그대로 넣었어요.`,
      whyNoApology: '사과가 목적이 아니면 사과 표현을 넣지 않아요. (v1에서 AI가 "죄송하지만"을 마음대로 넣었던 문제)',
      whyRemoved: (list) => `초안에 있던 ${list} 같은 표현은 넣지 않았어요.`,
      whyEnglish: '영어에서는 높임말 대신 "Could you ...?" 같은 부탁 표현과 인사·마무리로 예의를 갖춰요.',
      checkNote: '틀에 넣어 만든 문장이라 어색할 수 있어요. 중요한 메시지는 보내기 전에 한 번 더 읽어 보세요.',
      aiTitle: 'AI로 더 자연스럽게 다듬고 싶다면',
      aiDesc: '아래 프롬프트를 복사해서 원하는 AI 채팅(ChatGPT, Claude, Gemini 등)에 붙여 넣으세요. MalTu를 만들면서 다듬은 규칙이 들어 있어요. 이때는 메시지가 그 AI 회사로 전송되니 개인정보는 빼 주세요.',
      aiCopy: '프롬프트 복사', aiNeedDraft: '1번 칸에 원래 메시지를 쓰면 프롬프트가 만들어져요.',
      examplesTitle: '예시 메시지', examplesSub: '어떤 말투로 작성해야 할지 고민된다면 아래 예시를 활용해 보세요.',
      load: '불러오기', filterAll: '전체 (10)', filterKo: '화난 한국어 (6)', filterForeign: '외국어 초안 (4)',
      catKo: '화난 한국어', catForeign: '외국어 초안',
      faqTitle: '자주 묻는 질문 (FAQ)', faqSub: 'MalTu를 사용하면서 궁금할 수 있는 점들을 정리했어요.',
      footer: 'MalTu는 AI API 없이 브라우저 안에서만 작동해요. 입력한 내용은 저장되거나 전송되지 않아요.',
    },
    en: {
      navStudio: 'Rewriter', navExamples: 'Examples', navFaq: 'FAQ', loadSample: 'Load sample',
      heroTitle: 'Turn angry drafts into polite messages',
      heroSub: 'MalTu points out harsh expressions in your draft and builds a message in the right tone for your recipient. Dates and amounts go in exactly as you typed them.',
      offline: 'Works without any AI API · your message never leaves this browser',
      step1: '1. Your original message', step1Opt: 'optional', draftPh: 'e.g. 아 진짜 답답하네;; 보증금 500만원 언제 돌려줄 건데요?\nOr: Professor, I have 3 exams this week so can I submit Friday 5pm?',
      tryAnother: 'Load example', clear: 'Clear',
      checkTitle: 'Tone check', checkOk: 'The word list found no harsh expressions.', checkSome: (n) => `${n} expression(s) to soften`, checkLimit: 'It works from a word list, so it can miss some expressions.',
      lvlDanger: 'Change this', lvlWarn: 'Better to change', suggest: 'Try: ',
      factsTitle: 'Facts to keep', factsHint: 'Click one to put it in the last slot you selected below.',
      step2: '2. Who is it for, and how?', sendingTo: 'Sending to', tone: 'Tone', purpose: 'Purpose', rewriteIn: 'Rewrite in',
      level: 'Speech level', levelAuto: 'Auto', langKorean: 'Korean', langEnglish: 'English',
      step3: '3. Key details', slotsHint: (lang) => `Write these in ${lang}. What you type goes into the message exactly as typed.`,
      addr: 'How to address them (optional)', intro: 'Introduce yourself (optional)', introPh: { ko: '○○ 수업을 듣는 응우옌', en: 'Linh from your AI class' },
      required: 'required',
      readyToRewrite: 'Ready to rewrite', readyTitle: 'Get three versions',
      readyDesc: 'Pick the recipient and purpose on the left, fill in the required fields, and the message appears here.',
      missing: (list) => `Still empty: ${list}`,
      readyShort: 'a short message, ready for KakaoTalk or SMS',
      readyFull: 'a complete message with greeting and closing',
      readyAlt: 'the same meaning, phrased differently',
      vShort: 'Short', vFull: 'Full', vAlt: 'Alternative',
      copy: 'Copy', copied: 'Copied', meaning: 'Meaning', meaningLabel: (lang) => `In ${lang} (your typed details stay as they are)`,
      whyChanged: 'Why it looks like this', speech: 'Speech level',
      whyFacts: (list) => `Your details (${list}) were inserted exactly as typed.`,
      whyNoApology: 'No apology is added unless the purpose is an apology. (In v1, the AI added "죄송하지만" on its own.)',
      whyRemoved: (list) => `Expressions from your draft like ${list} were left out.`,
      whyEnglish: 'English shows politeness with request forms like "Could you ...?" and a greeting and closing, not with speech levels.',
      checkNote: 'These sentences are built from patterns, so some may sound stiff. Read important messages once more before sending.',
      aiTitle: 'Want an AI to polish it further?',
      aiDesc: 'Copy this prompt into any AI chat (ChatGPT, Claude, Gemini…). It contains the rules I refined while building MalTu. Note: your message is then sent to that AI company, so remove personal details.',
      aiCopy: 'Copy prompt', aiNeedDraft: 'Write your original message in box 1 to build the prompt.',
      examplesTitle: 'Example messages', examplesSub: 'Not sure how to write it? Start from one of these.',
      load: 'Load', filterAll: 'All (10)', filterKo: 'Angry Korean (6)', filterForeign: 'Foreign drafts (4)',
      catKo: 'Angry Korean', catForeign: 'Foreign draft',
      faqTitle: 'Frequently asked questions', faqSub: 'Things you might wonder about while using MalTu.',
      footer: 'MalTu runs only in your browser, without any AI API. Nothing you type is stored or sent.',
    },
  };

  const FAQ = {
    ko: [
      { q: '왜 상대방에 따라 말투를 바꿔야 하나요?', a: '같은 말이라도 누구에게 전달하느냐에 따라 다르게 받아들여질 수 있어요. 교수님이나 직장 상사에게는 예의를 갖춘 표현이 필요하고, 친한 친구에게는 편안하고 자연스러운 말투가 더 잘 어울리죠. MalTu는 메시지를 받을 사람에 맞춰 적절한 높임말과 표현으로 메시지를 만들어 드려요.' },
      { q: '감정이 담긴 메시지도 그대로 입력해도 되나요?', a: '물론이에요! 화가 나거나 답답한 마음이 담긴 문장도 1번 칸에 그대로 붙여 넣으면, 상대방이 불편하게 느낄 수 있는 표현을 찾아 이유와 함께 알려 드려요. 날짜나 금액 같은 핵심 정보도 찾아서 보여 드리니, 눌러서 3번 칸에 넣으면 돼요.' },
      { q: 'AI를 쓰지 않는데 어떻게 문장을 만드나요?', a: 'MalTu는 미리 검토한 문장 틀에 입력한 내용을 넣어서 메시지를 만들어요. 그래서 날짜나 금액이 바뀌거나, 하지 않은 사과가 들어가는 일이 없고, 사용 횟수 제한도 없어요. 대신 표현이 다양하지 않을 수 있어요. 더 자연스러운 문장이 필요하면 "프롬프트 복사"로 원하는 AI 채팅에서 다듬을 수 있어요.' },
      { q: '입력한 메시지는 안전하게 관리되나요?', a: '네. MalTu는 모든 처리를 사용 중인 브라우저 안에서 해요. 입력한 메시지는 어디에도 전송되거나 저장되지 않아요. 단, "프롬프트 복사"로 다른 AI 채팅에 붙여 넣으면 그 서비스로 전송되니 개인정보는 빼고 넣어 주세요.' },
      { q: '만들어진 문장은 항상 정확한가요?', a: '문장 틀은 한국어 높임말 규칙에 맞춰 만들었지만, 입력한 내용이 어색하면 결과도 어색할 수 있어요. 보내기 전에 한 번 읽어 보고, 중요한 메시지는 한국인 친구에게 확인받는 것을 추천해요.' },
    ],
    en: [
      { q: 'Why does the tone need to change for each recipient?', a: 'The same words can land very differently depending on who reads them. Professors and bosses expect formal, respectful language, while close friends expect something relaxed. MalTu builds the message with the speech level and expressions that fit the recipient.' },
      { q: 'Can I paste an angry message as it is?', a: 'Yes. Paste it into box 1 and MalTu points out the expressions that could upset the reader, with reasons. It also finds facts like dates and amounts; click them to put them into the fields in step 3.' },
      { q: 'How does it write messages without AI?', a: 'MalTu fills hand-checked sentence patterns with what you type. So dates and amounts never change, no apology is added that you didn’t make, and there is no usage limit. The trade-off is less variety. If you want more natural wording, use "Copy prompt" with any AI chat.' },
      { q: 'Is my message safe?', a: 'Yes. Everything runs inside your browser; nothing you type is sent or stored. Only if you use "Copy prompt" and paste it into another AI chat does the text go to that service, so leave out personal details.' },
      { q: 'Are the messages always correct?', a: 'The patterns follow Korean speech-level rules, but if your input is awkward, the result can be too. Read it before sending, and ask a Korean friend to check important messages.' },
    ],
  };

  window.MALTU_DATA = { RECIPIENTS, TONES, LEVELS, LEVELS_EN_OUT, PURPOSES, EXAMPLES, RULES, FACT_RES, UI, FAQ };
})();
