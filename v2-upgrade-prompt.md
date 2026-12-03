# Prompt: MalTu v1 → v2

Written from the real problems found in v1 testing (see DEVLOG, "MalTu v1 test result").
Was it actually sent to AI Studio? (fill in honestly): yes / no, and what happened.

```
This is v1 of my app MalTu. Testing showed these problems:
1. The answer uses Markdown (**, >) which shows as raw characters.
2. It gives 3 options plus explanations in English instead of ONE message I can send.
3. It adds an intro sentence ("Depending on how strongly you want to push back...").
4. It adds apologies I never wrote (죄송하지만).
5. It doesn't know who the message is for, so it guesses the speech level.

Please upgrade it to v2. Keep the server-side Gemini call and keep a "baseline" mode that uses the old v1 prompt so I can compare.
- Add inputs: recipient (professor / boss / landlord or customer / peer), tone (부드럽게 / 담백하게 / 단호하게), purpose (general, decline, deadline extension, apology, complaint, payment request, declining extra work), and explanation language (English / Vietnamese / Korean).
- Return structured JSON with 3 Korean versions: 짧게 (short), 자세히 (full), 다른 표현 (alternative), each with a back-translation into the explanation language.
- Add 3–4 "why it changed" bullets and a list of numbers/dates that were kept exactly.
- Strict rules: never add or change facts, numbers, promises or apologies; remove anger and sarcasm but keep the user's real request or refusal; use the right Korean speech level for the recipient.
- Add a test-case panel with my 10 test messages and a place to score baseline vs guided (1–5).
```
