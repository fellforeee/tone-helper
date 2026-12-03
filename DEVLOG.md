# Dev log: Tone Helper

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
