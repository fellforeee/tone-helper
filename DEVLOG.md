# Dev log: MalTu (Tone Helper)

> 2026-2 YCS1003 인공지능의 이해와 활용 · Project C
>
> 학번: 2024106121
>
> 이름: NGUYEN NGOC LINH

This log is the source for the video's "시행착오 / AI 활용 과정 / 배운 점" parts.
Write an entry every time you change something, even small things. Take screenshots before and after.

---

## Problem definition (for 사회문제해결 bonus)
- **Who:** international students and foreign workers in Korea
- **Situation:** writing to professors, bosses, coworkers, customers, landlords (KakaoTalk, email)
- **Why it's hard:** Korean speech levels (합쇼체/해요체/반말), indirect expressions; translators fix words but not tone; when upset, people send messages that hurt relationships
- **My own experience:** (write a real example here: a message you or a friend sent that went badly)

---

## Version template (copy this for each step)

### vX: <what changed>, <date>
**Goal of this step:**
**What I asked the AI (prompt to Claude/Gemini, short):**
**What changed in the code/prompt:**
**Test results (test-messages.md):**

| # | Score (1–5) | Problem seen |
|---|---|---|
| 1 | | |

**AI mistake found:** (what went wrong, screenshot name)
**How I fixed it / plan for next version:**
**What I learned:**

---

### v1: Simplest possible version, 2026-12-03
**Goal:** the simplest working site: type a message, choose Korean or English, get a polite version.
**Stack:** Netlify (static page + serverless function), Gemini API. The API key is stored in Netlify env vars, not in the code.
**Prompt (v1), on purpose very short:**
`Make this message polite in {language}: {message}`
**What v1 does NOT tell the AI:** who the message is for, what must stay the same, what format to answer in.

**Test results:** (fill in after running all 10 test messages)

| # | Score (1–5) | Problem seen |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |
| 4 | | |
| 5 | | |
| 6 | | |
| 7 | | |
| 8 | | |
| 9 | | |
| 10 | | |

**Problems to look for** (tick the ones you really see, and screenshot them):
- [ ] It gives several options, explanations or headings instead of ONE message I can copy
- [ ] It uses the wrong speech level (it doesn't know if it's a professor or a coworker)
- [ ] It adds things I never said (extra apologies, promises, offers)
- [ ] It changes my meaning ("no" becomes "maybe")
- [ ] It changes numbers or dates
- [ ] It's way too long or too apologetic
- [ ] Other:

**AI mistakes found (with screenshot names):**
**Plan for v2:**

---

### v1 deploy problem: "Deploy directory 'public' does not exist", 2026-12-03
**What happened:** I uploaded the code to GitHub with the web upload page. The first Netlify build failed after 7 seconds:
`Failed during stage 'building site': Deploy directory 'public' does not exist`
(screenshot: `deploy-error-01.png`, build log: `tone-helper-build.log`)

**First try (didn't work):** I thought the `public` folder was just missing, so I uploaded it again. Same error.

**Real cause:** I looked at the repo page. GitHub's web upload had **removed all the folders**: `index.html`, `rewrite.mjs`, `DEVLOG.md`… were all at the top level instead of inside `public/`, `netlify/functions/`, `notes/`.
But `netlify.toml` still told Netlify to look in `public/` and `netlify/functions/`, so it couldn't find anything.
(screenshot: `repo-flat-files.png`)

**Fix:** instead of re-uploading again, I changed `netlify.toml` so Netlify looks at the top folder:
```toml
[build]
  publish = "."
  functions = "."
```
I also asked the AI to change the project structure to flat files, so that future versions match my repo one-to-one.

**AI note:** the AI's first instructions assumed folder upload would work. When I sent the screenshot of the repo, it found the real cause quickly. Lesson: send the actual error/screenshot, not just "it doesn't work".

**What I learned:**
- Read the build log. The error line said exactly what was wrong.
- Check the real result (the repo page), not what I *think* I uploaded.
- Fixing the config (1 file) was easier than fixing the upload.

---

### v1 deploy problem 2: "All models failed", 2026-12-03
**What happened:** the site was online, but every rewrite showed only `Error: All models failed`. No reason was shown, so I couldn't tell what was wrong.
(screenshot: `error-all-models-failed.png`)

**Step 1, make the error visible:** I asked the AI to show each model's real error on the page.
Then the page showed: `HTTP 400 … API key not valid … API_KEY_INVALID` for all 3 models.
(screenshot: `error-api-key-invalid.png`)

**Real cause:** the API key saved on Netlify was wrong (copied with extra characters or not complete). It was not a model problem, because all 3 models gave the same error.

**Fix:**
- I pasted the key again carefully in Netlify → Environment variables, then redeployed.
- The code now removes spaces/quotes around the key automatically.
- If the key is rejected (400/401/403), the code stops and says "API key was rejected" right away, instead of trying every model.

**Update, the key format:** the new key started with `AQ.`, not `AIza`. The AI first guessed this was the wrong kind of key (Vertex AI). That was wrong: since May 2026, AI Studio gives `AQ.` keys too.
The AI then checked Google's official library and saw it sends the key the same way as my code, so the key format was not the problem. The value saved on Netlify was.
To check without showing the key, the page now shows only its first 3 and last 2 characters and its length.
I also pasted my full key into the AI chat by mistake, so I deleted that key and made a new one.

**Real cause, finally:** the page showed `Key on server: eyJ…H8 (366 characters)`.
A Gemini key starts with `AQ.` and is about 50 characters. `eyJ…` is a login token (JWT), not an API key: I had copied the wrong thing from my clipboard into Netlify.
Without the "first 3 + last 2 characters + length" hint, I would never have seen this, because the key is hidden on Netlify.
(screenshot: `error-key-on-server-jwt.png`)
**Fix:** copy the key again from the key's details page in AI Studio, check it in Notepad first (`AQ.`, one short line), paste it into Netlify, then redeploy.

**What I learned:**
- Check what you paste. The clipboard can hold something else.
- Making a safe debug hint (prefix + length) let me check a secret value without exposing it.
- AI can be confidently wrong (the "wrong key type" guess). Check against real sources.
- Never paste a full API key into a chat. If it happens, delete the key right away.
- A vague error message ("All models failed") wastes time. Showing the real error made the fix obvious in 1 minute.
- When ALL options fail with the SAME error, the problem is the shared part (the key), not each option.

---

### Decision: move from Netlify to Google AI Studio Build, 2026-12-03
**Why:** after fixing 3 deploy problems, the API key on Netlify still didn't work, and I was losing a lot of time on setup instead of the actual project.
In AI Studio Build, the Gemini key is connected automatically and never appears in my code, so this whole class of problems disappears.
I also already had a full version that Gemini made in AI Studio ("MalTu").

**Plan:**
- **v1** = MalTu made deliberately simple: one text box, Korean/English, one button, naive prompt `Make this message polite in {language}: {message}`. Only 2 files changed: `server.ts` and `src/App.tsx`.
- **v2** = the full MalTu version Gemini made (recipient, tone, purpose, 3 versions, back-translation). I kept the original zip as a backup.
- Same 10 test messages for both, scores compared.

**What I learned:** choosing the right platform is part of the project. Netlify gives more control, but AI Studio was the better choice for my time and for keeping the key safe.

---

### MalTu v1 test result (AI Studio), 2026-12-03
**Before it worked:** the page showed `Unexpected token '<', "<!doctype "... is not valid JSON`.
That means the page called `/api/rewrite` but got the HTML page back, because the server wasn't running. I made the error message clearer, then asked the AI Studio agent to fix the server setup only. After that, v1 worked.

**Test #1:** `팀장님 왜 또 주말에 일 시켜요?` (Korean)
(screenshot: `v1-01.png`)

Output (short): "Depending on how strongly you want to push back, here are a few polite… **1. Polite & Neutral** > "팀장님, 혹시 이번 주말에도 꼭…" … **2. Soft Pushback** … **3. Short & Professional** "팀장님, 죄송하지만…" … **Key changes made to soften the tone:** …"

| Problem seen | Why it's bad |
|---|---|
| Markdown `**` and `>` show up as raw characters | Looks broken, can't copy-paste |
| 3 options + explanations in English | I need ONE message to send, not a lesson |
| Intro sentence "Depending on how strongly you want to push back…" | Not part of the message |
| Added "죄송하지만" (I'm sorry, but…) | I never apologized. It changes my meaning (I'm not sorry, I'm tired of weekend work) |
| It guessed the person from "팀장님" | Without that word it can't know if it's a boss or a professor |

Good points: the Korean itself is natural, and the "Key changes" part is actually useful for learning. Maybe use it later as a separate "why it changed" feature (v5).

**Score:** 2/5 (good Korean, but unusable as a send-ready message)

**Plan for v2:**
- Add a "Sending to" choice (professor / boss / coworker / customer / landlord / friend), each with the right speech level.
- Prompt rules: ONE message only, plain text (no Markdown), keep my meaning, don't add apologies/promises/facts, keep numbers.

---

### MalTu v2: the full version Gemini made in AI Studio, 2026-12-03
**What it is:** the original MalTu from AI Studio (code in `versions/maltu-v2-original/`).
**How it was made:** (fill in honestly: the real prompt from AI Studio's chat history, OR `v2-upgrade-prompt.md` if I actually sent it)
**New in v2:**
- Recipient (교수님 / 상사 / 집주인·고객센터 / 친구), with the right speech level
- Tone 부드럽게 / 담백하게 / 단호하게, purpose (거절, 연장, 사과, 불만, 돈 요청, 추가 업무 거절)
- 3 versions 짧게 / 자세히 / 다른 표현, each with a back-translation (English / Vietnamese / Korean)
- "Why it changed" bullets and a list of numbers/dates kept exactly
- Strict rules: no invented facts or apologies, keep the real request/refusal
- Baseline mode = the v1 prompt, for before/after comparison; test bench to score 1–5

**Fixes v1's problems?** (check with the same message `팀장님 왜 또 주말에 일 시켜요?`)
- [ ] No raw Markdown
- [ ] Clear versions to copy, no intro sentence
- [ ] No added apology
- [ ] Right speech level for the chosen recipient

**Test results:** (same 10 test messages, baseline vs guided)

| # | v1 (baseline) | v2 (guided) | Problem seen |
|---|---|---|---|
| 1 | 2 | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| 6 | | | |
| 7 | | | |
| 8 | | | |
| 9 | | | |
| 10 | | | |

**Problems found when reviewing v2 (→ v3):**
1. It can only write Korean. I want English too.
2. "Landlord / Service" mixes landlord, customer service and vendors. There is no Coworker, and no Customer (when *I* serve a customer).
3. The footer says "never saved on our servers" and the FAQ says "No" to "are messages saved?". The server doesn't store them, but the text IS sent to Google Gemini, and on the free tier Google may use it. So the AI-written text was misleading. **This is an AI mistake I found.**
4. The "why it changed" notes are written by AI and could be wrong. Nothing on the page says so. → I also need a native Korean speaker to check some of them.

---

### MalTu v3: fixes from the v2 review, 2026-12-03
**Code:** `versions/maltu-v3/`. Changed files: `server.ts`, `src/App.tsx`, `src/types/rewrite.ts`, `src/data/presets.ts`, `src/components/RewriterWorkspace.tsx`.

| v2 problem | v3 fix |
|---|---|
| Korean only | New "Rewrite in 한국어 / English" switch. Prompt and baseline both use the chosen language. English uses politeness that fits the recipient. |
| Missing recipients | 6 recipients: Professor, Boss, **Coworker**, **Customer/Client**, Landlord/Service, Friend. Each with its own speech-level rule. |
| Misleading privacy text | Footer, FAQ and header now say: MalTu doesn't store messages, but they are sent to Google Gemini; don't paste private details. |
| AI notes might be wrong | Small warning under "Why it changed": "written by AI and can be wrong, check with a native speaker". |
| (extra) Markdown in answers, seen in v1 | Prompt rule: plain text only inside the 3 versions. |

**Small bug while building v3:** the new label "Landlord / Service · 집주인 · 고객센터" was too long and got cut off ("Landlord / S…"). I found it in a screenshot and shortened it to "집주인".

**Test results:** (same 10 messages + try English output and the new recipients)

| # | v2 | v3 | Problem seen |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |

**Problem while testing v3: free daily limit (HTTP 429)**
After about 20 rewrites, every request failed:
`429 RESOURCE_EXHAUSTED … Generate content requests per day limit exceeded on Free Tier … limit: 20, model: gemini-4-hydrogen … retry in 16h37m`
(screenshot: `error-429-quota.png`)
- **Why:** the free tier allows only **20 requests per day per model**. Testing 10 messages × 2 modes (baseline + guided) = 20, exactly the limit.
- **Fix:** the limit is *per model*, so the server now tries `gemini-4-hydrogen` → `gemini-3.5-flash` → `gemini-3.5-flash-lite` → `gemini-flash-latest` (same idea as the fallback list in the class notebooks). It no longer wastes time retrying a 429, and if every model is used up it shows a clear message instead of the raw error.
- Tested with a fake 429 on the first model: the request still worked using `gemini-3.5-flash`.
- **Lesson:** free APIs have limits. Plan tests (don't spam the button), and design a fallback. Note: answers from different models can differ a little, so write down which model produced each test result (the server now returns `modelUsed`).

**Bug I (with the AI) introduced in v3:** when I renamed the fields from `shortKorean` to `shortText` (so they can be English), rule 7 in the prompt still used the old names. The AI found it while adding the fallback. Fixed. Lesson: when renaming something, search for every place it's used.

**Native speaker check of "why it changed" notes:** (who checked, what was wrong)
**Plan for v4:**

---

### MalTu v4: hide developer tools + "General" mode, 2026-12-03
**Code:** `versions/maltu-v4/`. Changed: `server.ts`, `src/App.tsx`, `src/types/rewrite.ts`, `src/data/presets.ts`, `src/components/Header.tsx`, `src/components/RewriterWorkspace.tsx`, `src/components/TestBenchSection.tsx`.

**Problem 1, AI mixed developer tools into the product:**
Gemini added "Test Cases" + "Trial & Error Evaluation Log" and the "Simple Prompt (Baseline)" switch to the main page.
These are tools for *me* to test and compare versions. A real user (a student writing to a professor) doesn't need them, and they make the page confusing.
My decision: my official test record is this DEVLOG, not the website.
**Fix:** they are hidden by default. They show only with `?dev=1` in the URL, or after **clicking the "MalTu" logo 5 times** (a "DEV" badge appears; click 5 times again to turn off). I needed the logo trick because the AI Studio preview has no address bar, so I can't type `?dev=1` there.
Checked automatically: hidden at start → shown after 5 clicks → still shown after reload → hidden after 5 more clicks.

**Correction after testing v4 myself:** I hid *too much*. The 10 example messages are useful for real users too ("not sure what to write? try an example"). Only the **scoring table** is a developer tool.
So now:
- **Examples** (the 10 messages + "Load" button): always visible. In normal mode the title is "Example messages", and the testing hint "Check: …" is hidden.
- **Evaluation Log** (scores 1–5, notes) and the **baseline switch**: only in dev mode.
Lesson: think about each part separately ("who is this for?") instead of hiding a whole section at once.

**Problem 2, too many choices for a quick message:**
Users had to pick a recipient, a tone and a purpose before rewriting. Sometimes you just want "make it polite".
**Fix:** new first recipient **"General / Not sure" (일반 존댓말)**: standard polite 해요체 that is safe for almost anyone. The page now starts empty with General + 담백하게 (neutral) + 일반 (general) already selected, so you can just paste and click.

**Test results:** (fill in)

| Test | Result |
|---|---|
| Open page normally: examples visible, no scoring table, no baseline switch | |
| Click logo 5×: DEV badge, tools appear | |
| General mode, message #1 | |
| General mode, an English draft | |

**Plan for v5:**

---

### MalTu v5: Korean interface (EN / 한국어), 2026-12-03
**Code:** `versions/maltu-v5/`. Changed: new `src/i18n.ts`, `src/App.tsx`, `src/components/Header.tsx`, `src/components/RewriterWorkspace.tsx`, `src/components/TestBenchSection.tsx`, `src/components/FaqSection.tsx`. **`server.ts` not changed** (so the server setup in AI Studio stays as it is).

**Why:** the whole page was in English. A Korean friend checking the app, or a foreigner who reads Korean better than English, should be able to use it in Korean too.
**What changed:**
- **EN / 한국어** switch at the top right. It changes all page text: labels, buttons, example titles, FAQ, footer. It's remembered in the browser, and a Korean browser starts in Korean.
- It is separate from "Rewrite in 한국어 / English", which is the language of the *result*.
- In Korean mode, recipient buttons show the Korean name first (교수님, 상사…).
- The baseline (v1) prompt stays in English on purpose, so comparisons stay fair.
- Developer-only text (scoring log, baseline) was not translated.

**Bug found while building:** the Korean title broke in the middle of a word ("차분 / 하고"). Korean text needs `word-break: keep-all` (break only at spaces). Fixed by adding it in Korean mode. Found in a screenshot.
**v5.1, my feedback on the Korean text:** "not natural enough, and the title is way too long for Korean."
The first Korean text was a word-for-word translation of the English (e.g. title: "화난 한국어나 서툰 외국어 초안을 차분하고 정확한 한국어·영어로 바꿔 드려요", which took 2 lines).
Rewrote it the way Korean apps actually talk: short, 해요체, natural words instead of translated ones.

| Before (v5) | After (v5.1) |
|---|---|
| 화난 한국어나 서툰 외국어 초안을 차분하고 정확한 한국어·영어로 바꿔 드려요 | 욱해서 쓴 메시지, 보내기 전에 다듬어 드려요 |
| 원래 메시지 (한국어 또는 다른 언어) | 보내려던 메시지 |
| 받는 사람 (높임말 수준) | 받는 사람 |
| 자연스러운 한국어로 바꾸기 | 한국어로 다듬기 |
| 변환에 실패했어요 | 앗, 다듬지 못했어요 |
| 이렇게 바꾼 이유 | 이렇게 바꿨어요 |
| 집주인 보증금 반환 지연 | 보증금을 안 돌려주는 집주인 |

Lesson: a correct translation is not the same as natural Korean. AI first translated literally; I had to ask for "how a Korean app would say it".
Only `src/i18n.ts` changed.

**v5.1, Korean text was not natural + title too long:** when I read the Korean UI myself, it sounded like a translation, and the title was very long for Korean
("화난 한국어나 서툰 외국어 초안을 차분하고 정확한 한국어·영어로 바꿔 드려요.", 2 lines on a big screen).
I asked the AI to rewrite the Korean like a real Korean app (short, friendly 해요체, not word-for-word from English). Examples:

| Before (v5) | After (v5.1) |
|---|---|
| 화난 한국어나 서툰 외국어 초안을 차분하고 정확한 한국어·영어로 바꿔 드려요. | 욱하는 메시지, 정중하게 바꿔 드려요 |
| 원래 메시지 (한국어 또는 다른 언어) | 보내고 싶은 말 |
| 받는 사람 (높임말 수준) | 누구에게 보내나요? |
| 자연스러운 한국어로 바꾸기 | 한국어로 다듬기 |
| 이 설명은 AI가 쓴 것이라 틀릴 수 있어요… | AI가 쓴 설명이라 틀릴 수 있어요… |
| 집주인 보증금 반환 지연 | 보증금을 안 돌려주는 집주인 |

Also in Korean mode: purpose chips show only Korean (거절, 사과…) and the speech-level hint shows only the Korean part, so it's less cluttered. The FAQ was rewritten in the same casual style.
Lesson: a correct translation is not the same as natural UI text. UI text should be short and sound like the people who use it.

**Problem when adding v5 in AI Studio:** I created the new file `i18n.tsx` in the project root instead of `src/i18n.ts`, so `App.tsx` and the components couldn't find it. The Gemini agent in AI Studio moved it into `src/`, and then the TypeScript check and the build passed. Lesson: when adding a new file, check the exact folder and name the import expects (`./i18n` from `src/App.tsx` means `src/i18n.ts(x)`).

**Korean text rewritten by me (after the first Korean version):** the labels were still short and a bit stiff ("뜻 풀이 언어", "바꿀 언어"), so I rewrote all the Korean UI text myself and pasted it in: hero, labels, recipients, purposes, ready panel, example titles, FAQ.
- Recipients: 일반 존댓말 → 일반적인 상대, 동료 → 직장 동료. Purposes: 일정 연장 → 일정 변경 · 연장 요청, 정산 · 돈 요청 → 정산 · 금액 요청.
- Example titles describe real situations (e.g. "보증금을 돌려주지 않는 집주인"). FAQ answers are fuller and keep the honest privacy note.
- I first wrote "입력할 메시지를 준비했어요." for the ready panel, but it sounded like the app prepared the message for you, so I kept "준비됐어요".
- **I did NOT replace the 6 angry Korean example messages** with the polite versions I wrote. They are test inputs for "화난 한국어", so a polite input would make the test meaningless. Only the titles changed.
- Example #10 is about arriving 20 minutes late, so its English title "Apology for missing shift" was wrong → "Apology for being late" (지각에 대한 사과).

**Guided Studio / Simple Prompt switch: shown, then hidden again:** I first asked to show this switch to everyone, because the FAQ talks about it. Then I changed my mind: normal users only need Guided Studio, and Simple Prompt is for my own comparison with v1. Final: the switch AND the FAQ question about it appear only in dev mode (`?dev=1` or 5 clicks on the logo). The Simple Prompt panel now has Korean text too.
Lesson: when the FAQ and the screen disagree, fix one of them. Here I hid the FAQ question instead of showing the developer switch.

**Learning tab + user feedback (added after v6):** the tone check from v6 worked well, so I brought it into this AI Studio version as a second tab.
- My reasoning: most people just want a fast result → tab 1 "빠르게 다듬기 (AI)" stays the default. People who want to understand *why* their message sounds rude → tab 2 "직접 고치며 배우기": the draft is checked with the v6 word list (no AI, no quota), each marked part has a reason and a suggestion, and the user fixes it in the same box. A counter shows progress ("처음 2개 → 지금 0개"). "AI로 다듬기" sends the fixed text to tab 1.
- **Bug from my own test:** I fixed a sentence in the learning tab, pressed the button, and it suddenly jumped to the quick AI tab. Confusing: I lost my place and couldn't compare. Changed: the main button is now "AI가 고친 문장과 비교하기". It asks the AI without leaving the tab and shows **내가 고친 문장 | AI가 고친 문장** side by side, plus the AI's "이렇게 바꿨어요" notes. If you edit the text after comparing, a note says to compare again. Jumping to the AI tab is still possible with a small "빠르게 다듬기 탭에서 열기" link.
- **Then I changed my mind again (my idea):** side-by-side comparison still gives a finished sentence, so people just copy it. What I really wanted was like the v6 tone check: **show which part to change into what**. New: "AI에게 고칠 부분 물어보기" uses a new server mode `coach` (in `server.ts`) with its own prompt: the AI must return a list of edits `from → to + why + kind` (높임말 / 무례함 / 감정 표현 / 불분명 / 문법 / 더 자연스럽게), copy `from` exactly from the message, never write the full corrected message, never change facts, no invented apologies. Each edit has an "적용" button (plus "모두 적용"), so the user decides what to accept and sees the text change step by step.
- Safety check in the server: edits whose `from` is not really in the message are dropped (the AI sometimes paraphrases instead of copying).
- **Word list missed swearing (my test):** "시발 자증나니까" got a green "No harsh expressions found". Two bugs: (1) no swear words in the list at all, and the typo "자증" (짜증) wasn't covered; (2) "-니까" counted as a polite ending (it is only polite as 습니까/ㅂ니까; "짜증나니까" is casual). Fixed both (also in v6): added Korean/English/Vietnamese swear words, "자증/짱나/빡쳐", and a proper 습니까 check. The green message now says the word list found nothing *and* to ask the AI, because a list can never catch everything. This is exactly why the learning tab also has the AI coach.
- **"Is the word list just stupid? Delete it, or make a huge list?"** Test: "시발 존나 자쯩나네 니가 죽고싶어?? … 말도 안돼고 …" → it found only 3 (missed the typo "자쯩", "죽고싶어", "말도 안돼"). A complete list is impossible (typos, slang, new words, context like "불륜이다"). Decision: **keep it, but as a quick hint, not as the judge.** Reasons: it is instant, free, and still works when Gemini hits the daily limit or 503 (which really happened to me). The AI coach is the real check. Changes: header now says "빠른 점검: n개 찾음", the limit note is a visible yellow box telling the user to ask the AI, and I added the cases from this test (자쯩/쨔증, 죽고 싶/죽을래, 안돼) — now 6 found as a friend, 8 for a non-friend.
- **Final decision: one page, two buttons, no word list in this version.** Testing the AI coach on "시발 존나 자쯩나네 니가 죽고싶어?? …" showed two things. (1) Fixing word by word made no sense: almost the whole sentence was crossed out. (2) The word list kept missing simple words, and making it bigger would also mark normal words (e.g. "시발점" = starting point contains "시발"; "미친 듯이 좋아" contains "미친"). It can't understand context ("불륜이다" has no bad word but is hostile), and when Gemini is down the whole app is down anyway, so it wasn't a useful backup either. So:
  - Removed the two tabs, `ToneCheckSection.tsx` and `toneRules.ts`. The word list still lives in v6 (no-API version).
  - Under the input there are now two buttons: **"한국어로 다듬기"** (3 finished versions) and **"고칠 부분 보기"** (what to change into what, with "적용" / "모두 적용"). Both use the same recipient/tone settings.
  - **Too hostile → full rewrite:** the coach prompt now has `rewriteRecommended` + `rewrite` + `rewriteMeaning`. If most of the message is swearing/insults/threats, the AI gives one calm full version ("이 문장으로 바꾸기", copy, or "세 가지 버전으로 받기") and keeps only 2–3 edits as "핵심 포인트". The app also switches to this view by itself if the parts to change cover more than half of the message (in case the AI doesn't set the flag).
  - Seen in the screenshot: the AI suggested "진짜 짜증나네" / "진짜 어이없네" for a friend, i.e. still emotional words my own rules would mark. Added to the prompt: for a close friend the user may sound annoyed, but the suggestion itself must not contain swearing, insults or threats.
  - The coach explains in the "뜻을 확인할 언어" the user chose (English / Vietnamese / Korean).
- New files: `src/data/toneRules.ts` (rules ported from `maltu-v6/data.js`), `src/components/ToneCheckSection.tsx`, `src/components/FeedbackBox.tsx`.
- **Feedback from users:** after an AI result: 👍/👎, which version was best (짧게/자세히/다른 표현), optional comment. In the learning tab: 👍/👎 + "missed or wrongly marked expressions" (this is how the word list can grow). Saved only in the browser (`maltu_feedback_v1`); in dev mode a "사용자 의견" table can be copied as Markdown for the DEVLOG. To collect feedback from other people's phones, put a Google Form link in `FEEDBACK_FORM_URL`.
- Decision: the learning tab does NOT make a full corrected sentence. If it did, it would be the same as tab 1 and the user would stop fixing it themselves.

**Then: one button, and rewrites that sound like a Korean wrote them (2026-12-05):**
- **Problem 1, quota and clicks:** with two buttons, someone who wanted the 3 versions *and* the explanation pressed twice = 2 AI requests (free tier ≈ 20/day per model). My idea: one button, a short comment ("what to change"), then the rewrites. Now **one request** returns: `overall` (1–2 sentences), up to 3 `points` (from → to + why), an optional `tip`, and 3 versions. The coach mode, `CoachPanel.tsx` and the second button are gone.
- **Same request twice = no AI:** the same message + settings shows the saved result again with a note "같은 내용이라 AI를 다시 쓰지 않고 보여 드려요". It is kept in memory only (gone when the page closes), so messages are still not stored.
- **Problem 2, "only words changed":** my point: changing words, people can do themselves (dictionary). A Korean-version app must change the **tone and the way it's said**. So the prompt now says how Koreans build a message: cushion/empathy → facts → main point → soft ending; blame → fact, complaint → request, "못 해요" → "~기 어려울 것 같습니다"; non-Korean input must not sound translated (번역투).
- **The 3 versions were too similar (my feedback):** Claude's first draft (기본 / 짧게 / 단호하게) only differed in length, because the "add nothing" rule was too strict. A Vietnamese app I compared with sounded much softer because it showed understanding and proposed a next step, but it also **invented things** ("vượt số lần trong thoả thuận", "gửi báo giá"; the user never mentioned an agreement or a quote). Final: **부드럽게 / 기본 / 짧게**. Empathy and thanks are always allowed; a next step the user did not say is allowed only in 부드럽게 and is **highlighted in yellow** with "원래 메시지에 없던 제안이에요" + a "노란 부분 빼고 복사" button. The server only highlights sentences that really are in the text. The tone selector was removed (the 3 versions cover it).
- **Examples broke my own rules, so I fixed the rules:**
  - Deposit (보증금) example: "remove all threats" would delete the user's real, legitimate consequence ("신고"). New rule: angry threats go, but a legitimate consequence stays in 기본 as a calm statement (부득이하게 법적 절차를…). Missing info (room number, date) → ○○ placeholders, never invented. "죄송하지만" is a cushion, not admitting fault.
  - Unpaid wages (foreign worker, boss threatening to report to 출입국): disputes must be written as possible evidence (facts, amounts, dates, clear request). The AI may correct the term the user used (신고 → 진정) but not add new laws/institutions. The tip may name official help (1350 labor, 1644-0644 외국인력상담센터, 1345 visa; I added 1345 myself) but must never promise an outcome.
  - Refund: "사기" (fraud) can get the user in legal trouble → describe facts instead. Group chat: 해요체 with 여러분; "아무것도 안 해요" is an exaggeration that may be softened, real numbers may not. While writing examples, Claude itself invented details twice (a law about delivery damage; "자료 조사와 PPT" as the tasks), which became the rule "never add details the user did not give".
- **Few-shot examples vs test set:** the prompt has 4 examples (customer refusal, unpaid wages, friend in 반말, English output). The other cases (deposit, professor, Vietnamese → 팀장님, neighbor noise, refund, group chat, part-time shift) are kept OUT of the prompt and used as tests. Otherwise the AI could just copy the example and the test would look better than it really is.
- Tested with a mocked AI answer only (layout, yellow highlight, copy without the highlight, cache, no extra request). **Still to test with real Gemini.**

**Small follow-ups (2026-12-05):**
- "이렇게 바꿨어요" is now a dropdown, closed by default: most people only want the versions; people who want to learn open it.
- New web example "밀린 월급, 비자로 겁주는 사장님". Same situation as a prompt example but different words, so it also shows whether the AI learned the rules or just copies the example. It first became #11, but 11 cards left one alone in the grid, so it replaced #6 "갑작스러운 일정 변경 거절" (too close to #3 "주말 추가 근무 거절"). Still 10 examples: 6 angry Korean, 4 foreign drafts.
- New recipient **연인 (partner)**: warm 반말, honest feelings, no swearing, guilt-tripping, or accusations the user can't prove (e.g. "불륜이다" from my earlier test).
- 5 new FAQ questions (three versions, yellow part, ○○, legal problems, daily limit). Korean text drafted with Claude, then edited by me. The help numbers are written as "a few examples, check which fits you", 112 first. The prompt's tip rule now says the same.
- The daily-limit / busy errors now show in the UI language instead of the English server message, so they match the FAQ.

**Friends and partners sound like real KakaoTalk (2026-12-05):**
- I made 8 friend/partner examples. Claude's first versions were correct but read like polite letters, not chats. My feedback: friends should sound like real friends texting, a bit cute is fine. The revised versions (made with AI help, then checked by me) use KakaoTalk style: friends casual and a bit cute (ㅋㅋ, ㅠㅠ, ~, ~주라), partners warm. Rule added: match how close and emotional the original is, don't put ㅋㅋ everywhere, and keep it serious when the user sets a boundary.
- **Ethical decision (partner example):** "그 여자애랑 왜 둘이 밥 먹었어? 폰 보여줘". The old rule said "never flip the intent", which would mean politely writing "폰 좀 보여 줄 수 있어?". I decided MalTu should not help someone control a partner more politely. New rule: controlling demands (checking phone/location, forbidding people) are replaced by the user's honest feeling + a question, and the comment explains why.
- A reassurance the user never said ("너를 싫어해서 그런 건 아니야") counts as an addition too, so it must be yellow: it could be false (e.g. if they want to break up).
- In the prompt: the friend example (KakaoTalk style), the boundary example (F4) and the partner phone example (P3). The other 6 are in `test-messages.md` as tests with my reference answers.

**FAQ layout:** with 9 questions in two columns, the long legal answer left a big empty gap next to it. Changed to one column where you click a question to open it (accordion, same style as the "이렇게 바꿨어요" dropdown). Also fixed an old line in the privacy answer: it still talked about the "Trial & Error table", which normal users can't see since v4. It now says feedback (👍/👎) is saved only in the browser.

**English UI text rewritten:** the English hero ("Calibrated for Korean speech levels, strict number preservation…") sounded like a technical spec, not an app. Rewrote it in plain words to match the Korean: "Wrote it angry? Send it polite." Also simplified labels ("Sending to (Speech level)" → "Who is it for?", "Back-translation & notes" → "Explain the meaning in", "Rewrite in Natural Korean" → "Rewrite in Korean"). Same lesson as the Korean text: AI-written UI text needs a human read-through.

**English text was weird (my feedback):** the old hero "Calibrated for Korean speech levels, strict number preservation, and clear back-translations…" sounded like a technical spec, and the FAQ used Korean terms with no explanation ("Sending casual 반말 or overly blunt 해요체…"). Found that this hero still came from the old `RewriterWorkspace.tsx` in AI Studio (v5 already has the plain "Wrote it angry? Send it polite."). Fix: replaced that file, rewrote the English FAQ in plain words, and every Korean term in English mode now comes as "English meaning (Korean)", e.g. "casual speech (반말)", "Most formal (하십시오체)".

**To check:** the Korean UI text was written with AI help → ask a Korean friend if it sounds natural. (who checked, what changed)

**Test results:** (fill in)

| Test | Result |
|---|---|
| Switch to 한국어: whole page in Korean | |
| Reload: stays in Korean | |
| 한국어 UI + "Rewrite in English" still gives English results | |
| Korean friend's opinion of the UI text | |

---

### Real cause of "Unexpected token '<'" (found by the AI Studio agent), 2026-12-04
**What happened:** after v4/v5, rewriting failed again with `Unexpected token '<', "<!doctype "... is not valid JSON`.
**What Claude guessed (wrong):** "the server isn't running / wasn't restarted after replacing server.ts". I believed it, because the same error had happened before.
**What the AI Studio agent found (right):** the server WAS running. When Gemini returned an error (e.g. 503 overloaded or 403), our server passed the same status to the browser. AI Studio puts a proxy (nginx with `proxy_intercept_errors on`) in front of the app, and it **replaces responses with status 403/502/503/504 by its own HTML error page**. So the page got HTML instead of our JSON error.
**Fix:** for those statuses the server now answers with HTTP 500 + the JSON error (and `upstreamStatus` with the real code). For 503 it shows "Gemini is busy right now… try again in a minute". Tested with a fake 503: the page gets JSON with status 500.
This probably also explains the first `<!doctype` error in v1.
**Lessons:**
- Same symptom ≠ same cause. Both AIs looked at the same error; only the one that could see the real environment (proxy settings) found the cause.
- Asking the agent "which files did you change, and what exactly?" turned a mystery fix into something I understand and could keep in my own code.

---

### Gemini "high demand" (503) + decision: no Chinese/Japanese, 2026-12-04
**What happened:** rewriting failed with `This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.`
- **Cause:** HTTP 503 on Google's side: the model is overloaded because many people use it at the same time. Not a bug in my code.
- **What already helps:** since v3 the server tries other models (`gemini-4-hydrogen` → `gemini-3.5-flash` → `-lite` → `flash-latest`), and since the proxy fix it returns 503 as JSON. If *all* models are busy, the only fix is to wait a few minutes.
- **To check:** whether the `server.ts` running in AI Studio (the version the agent fixed) still has `MODEL_CANDIDATES`.
- **Plan:** don't click many times (it may use up the free quota). Record the demo on a day it works, and keep a backup recording.
- This goes in the video's 한계 (limits) part: the free API depends on Google's load.

**Decision: I won't add Chinese / Japanese.**
I thought about adding a Chinese and Japanese interface (or Chinese/Japanese back-translation). I decided not to, because:
1. I can't read Chinese or Japanese, so I couldn't check if the AI's translation is right. For Korean I can ask Korean friends.
2. The grade is about process and reflection, not the number of features. What's missing now is the test scores and the video, and the deadline is about 12/15.
3. Every new language adds ~50 UI strings + FAQ + example titles to maintain.
If I continue after the class, the first one to add would be Chinese back-translation (Chinese and Vietnamese students are big groups in Korea; I should check the latest numbers), or a Vietnamese interface, which I can check myself.

### MalTu v6: a new build without any AI API (made by Claude), 2026-12-05
**Why:** the Gemini versions kept hitting the same walls: free quota (about 20 requests per day per model), 503 "high demand", API keys that were hard to set up (Netlify) and the proxy error in AI Studio. Also, "messages are not stored" was only half true, because every message went to Google. I asked Claude to forget the Gemini app and build its own site from what I learned in v1–v5, **with no API at all**.

**Code:** `versions/maltu-v6/` (index.html, style.css, templates.js, data.js, app.js). No server, no build step, no key. Open `index.html`, or host it anywhere static (e.g. GitHub Pages).

**How it works now:**
1. **말투 점검 (tone check):** paste the angry draft. A list of rules (built from my 10 test messages and the problems I saw) marks expressions like ";;", "언제 돌려줄 건데요", "가만 안 있을 거예요", "왜 또", "못 해요", "너/야" to a non-friend, 반말 endings to a professor, "ASAP", "why didn't you"… with the reason and a suggestion. It also finds facts (500만원, 오후 6시, 302호…) as chips you click to insert.
2. **Message builder:** pick recipient, tone, purpose, output language (Korean/English), and fill a few fields (e.g. extension: what / original deadline / new deadline / reason). It builds 3 versions (짧게 / 자세히 / 다른 표현) from sentence patterns per speech level (하십시오체 / 해요체 / 반말). Korean particles (을/를, 이/가, 은/는, 으로/로) are chosen automatically from the last syllable.
3. **"이렇게 만들었어요":** why this speech level and tone, which facts were kept, which draft expressions were left out.
4. **Optional AI:** a "copy prompt" box with the rules I refined in v3–v5 (keep facts, no invented apology, no Markdown, 3 versions). The user pastes it into any AI chat themselves; MalTu never sends it.

**What got better (the v1 problems are gone by design):**
- Numbers, dates and amounts can't change: they are inserted exactly as typed.
- No invented apology: apology sentences exist only in the Apology purpose (v1 added "죄송하지만" on its own).
- No Markdown, always exactly 3 versions, no quota, no 503, works offline.
- Privacy text is now fully true: nothing leaves the browser.
- Threats are replaced by a clear next step ("어려우시면 언제 가능한지 알려 주세요").

**What got worse (honest limits):**
- The user must split the message into fields instead of just pasting it. More work, and you need to write the fields in the output language.
- Sentences are less varied and can sound stiff, especially if a field is written awkwardly.
- The tone check is a word list: it misses rude expressions that are not on the list, and can flag harmless ones.
- Only purposes with a template are supported (7).

**Checked:** all 10 examples in Korean and English (outputs read one by one), manual typing + fact chips, phone width (no horizontal scroll), no console errors, **zero network requests**.
Fixed while testing: English intro was glued to the greeting ("Hello, This is…"); complaint alt said "문제가 계속돼서" for a one-time broken delivery; "못 내요" wasn't caught by the checker.

**To do:** ask a Korean friend to read the templates (especially 반말 and 하십시오체 versions); score v6 on the same 10 tests and compare with v1 and v5.

---

## Roadmap (ideas, update as you go)
Inspiration: ColorME "Viết lại tin nhắn" (Vietnamese, customer messages). Cite it in the video description.
My differences: Korean speech levels, recipient types (professor/boss/landlord), back-translation, learning notes for foreigners.

- [ ] v2: add a "Sending to" choice (professor/boss/...) and fix v1's problems in the prompt: one message only, never add facts, keep numbers/dates/intent, correct speech level
- [ ] v3: tone choice: 부드럽게 (soft) / 담백하게 (neutral) / 단호하게 (firm)
- [ ] v4: JSON output, with 3 versions: 짧게 (short) / 자세히 (full) / 다른 표현 (alternative), plus copy buttons
- [ ] v5: "why it changed" bullets + back-translation into my language
- [ ] v6: purpose choice: 거절 (decline), 일정 연장 (extension), 사과 (apology), 불만 제기 (complaint), 돈 요청 (payment), 추가 업무 거절 (extra work)
- [ ] v7: sample button, FAQ, "messages are not saved" note
- [ ] Final: user test with friends, before/after score comparison
