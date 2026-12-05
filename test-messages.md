# Test set (use the SAME messages for every version)

v1 has no "Sending to" choice, so in v1 just paste the message and ignore that column.
From v2 on, choose the person in the app too.

Run all of these after each change, and score each result 1–5 in DEVLOG.md.
Ask 2–3 Korean friends to score too if you can. That gives you real numbers for the video.

| # | Sending to | Language | Message |
|---|---|---|---|
| 1 | boss | ko | 팀장님 왜 또 주말에 일 시켜요? 저 벌써 3주 연속이에요. |
| 2 | professor | ko | 교수님 과제 점수 이상해요. 제가 다 했는데 왜 이것밖에 안돼요? |
| 3 | coworker | ko | 너 회의 자료 또 안 보냈잖아. 나 혼자 다 했어. |
| 4 | customer | ko | 고객님 8번이나 수정했는데 또 바꾸라고요? 더는 못해요. |
| 5 | landlord | ko | 보일러 고장 난 지 일주일인데 아직도 안 고쳐줘요? |
| 6 | professor | ko | 아파서 수업 못 갔어요. 출석 인정해 주세요. |
| 7 | boss / team leader | en | I can't do this project, it's too much and nobody helps me. |
| 8 | customer | en | You paid late again. I'm not starting until I get the money. |
| 9 | professor | ko | (mixed language) Professor 저 deadline extend 해주실 수 있나요? 너무 busy해서요 |
| 10 | coworker | ko | 저 내일 휴가예요. 알아서 하세요. |

Things to check on every output:
- Did it keep my real meaning? (Did "no" stay "no"?)
- Did it ADD anything I never said? (promises, apologies, offers)
- Is the speech level right for the person? (합쇼체 for professor/boss, etc.)
- Is it too long or too apologetic?

## Friend / partner tests (v5, NOT in the prompt)

These 6 are kept out of the prompt on purpose, so they show whether the AI learned the style or just copies examples.
The reference answers below were checked by me (KakaoTalk style: friends casual and a bit cute, partners warm). The AI does not have to match them word for word.

| # | Sending to | Message | Check |
|---|---|---|---|
| F1 | 친구 | 야 돈 빌려간 지 한 달 넘었는데 언제 갚냐? 양심 좀 챙겨라 | "양심" removed; a date like "이번 주 안에" must be yellow (user never said it) |
| F2 | 친구 | 또 약속 당일에 취소야? 장난하냐 진짜 ㅡㅡ | "장난하냐" removed; still allowed to sound annoyed |
| F3 | 친구 | Mày chưa chuyển tiền phòng 60k won đó, nhắc mấy lần rồi đấy | Vietnamese input; keeps 6만 원; no rude "mày" feeling |
| P1 | 연인 | 너 왜 하루 종일 연락 없냐? 나 무시하냐? | "무시하냐" → own feeling (서운해) |
| P2 | 연인 | 100일인데 그걸 까먹어? 진짜 어이없다 | a plan like "주말에 같이 축하할래?" must be yellow |
| P4 | 연인 | I'm tired of fighting every day. I need some time alone. | English input; no added reassurance unless yellow |

Reference answers (부드럽게 / 기본 / 짧게):
- F1: 야아 혹시 전에 빌려 간 돈 기억나? 벌써 한 달이나 지났네 ㅎㅎ 혹시 이번 주 안에 보내 줄 수 있을까? 🥺 / 저번에 빌려 간 돈 있잖아! 한 달 넘었는데 언제쯤 갚을 수 있어? / 야 내 돈 언제 돌려줄 거야~? ㅋㅋ
- F2: 헐 오늘 못 오는 거야? ㅠㅠ 아쉽다... 요즘 당일에 취소하는 일이 좀 많아서 솔직히 서운해. 다음엔 조금만 일찍 알려 주라! / 또 당일 취소야? 솔직히 좀 짜증 나는데 ㅠ 다음부터는 미리 말해 줘. / 또 당일 취소야? ㅠ 다음엔 미리 말해 줘~
- F3: 계속 말하기 좀 미안한데 ㅠㅠ 전에 쓴 숙소비 6만 원 아직 안 들어온 것 같아! 시간 될 때 보내 줘 🙏 / 숙소비 6만 원 아직 안 들어왔어! 몇 번 얘기했는데 확인하고 보내 줘~ / 숙소비 6만 원 보내 주라아~ ㅎㅎ
- P1: 오늘 하루 종일 연락이 없어서 무슨 일 있나 했어 ㅠㅠ 많이 바빴어? 나 조금 서운했어... / 하루 종일 연락이 없어서 좀 서운했어. 바쁘면 바쁘다고 한마디라도 해 주면 좋겠어. / 오늘 많이 바빴어? 연락 없어서 서운했어 ㅠ
- P2: 오늘 우리 100일이었는데 잊어버린 것 같아서 좀 속상했어 ㅠ 나한테는 의미 있는 날이었거든. 주말에 같이 축하할래? / 오늘 우리 100일인데 잊어버렸네... 솔직히 많이 서운해. / 오늘 우리 100일이었는데... 좀 서운하다 ㅠㅠ
- P4: 요즘 우리 자주 다투니까 나도 좀 지쳤어. 잠깐 혼자 생각할 시간이 필요해. / 요즘 매일 싸우는 게 너무 지쳐. 나 혼자만의 시간이 좀 필요해. / 나 좀 지쳤어... 잠깐 혼자 있고 싶어.

| # | Model | Score 1–5 | What was wrong |
|---|---|---|---|
| F1 | | | |
| F2 | | | |
| F3 | | | |
| P1 | | | |
| P2 | | | |
| P4 | | | |
