# Versions

| Folder | What it is |
|---|---|
| `maltu-v1/` | Deliberately simple: 1 text box, naive prompt. Only `server.ts` + `src/App.tsx` (the other files are the same as v2). |
| `maltu-v2-original/` | Full MalTu as Gemini made it in AI Studio (recipient, tone, purpose, 3 versions, back-translation, test bench). |
| `maltu-v6/` | **New build by Claude, no AI API.** Static site (HTML/CSS/JS, open `index.html`). Tone checker for the draft + hand-checked sentence templates (7 recipients × 3 tones × 7 purposes, Korean/English) + optional "copy prompt" for any AI chat. Nothing is sent anywhere. |
| `maltu-v5/` | v4 + interface language switch EN / 한국어 (all page text, FAQ, examples). `server.ts` unchanged. |
| `maltu-v4/` | v3 + developer tools (scoring log, baseline switch, test hints) hidden unless `?dev=1` or 5 clicks on the logo; new "General / Not sure" polite mode as the default. Example messages stay visible for users. |
| `maltu-v3/` | v2 + fixes found while reviewing v2: English output, Coworker/Customer recipients, honest privacy text, "AI notes can be wrong" warning. |

The top-level `index.html` / `rewrite.mjs` are the earlier Netlify attempt (see DEVLOG).
