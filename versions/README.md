# Versions

| Folder | What it is |
|---|---|
| `maltu-v1/` | Deliberately simple: 1 text box, naive prompt. Only `server.ts` + `src/App.tsx` (the other files are the same as v2). |
| `maltu-v2-original/` | Full MalTu as Gemini made it in AI Studio (recipient, tone, purpose, 3 versions, back-translation, test bench). |
| `maltu-v6/` | **New build by Claude, no AI API.** Static site (HTML/CSS/JS, open `index.html`). Tone checker for the draft + hand-checked sentence templates (7 recipients × 3 tones × 7 purposes, Korean/English) + optional "copy prompt" for any AI chat. Nothing is sent anywhere. |
| `maltu-v5/` | **Main version.** v4 + EN / 한국어 interface, then one button that returns a short comment and 3 versions (부드럽게 / 기본 / 짧게), AI additions marked in yellow, 연인 recipient, cache, FAQ. |
| `maltu-v4/` | v3 + developer tools (scoring log, baseline switch, test hints) hidden unless `?dev=1` or 5 clicks on the logo; new "General / Not sure" polite mode as the default. Example messages stay visible for users. |
| `maltu-v3/` | v2 + fixes found while reviewing v2: English output, Coworker/Customer recipients, honest privacy text, "AI notes can be wrong" warning. |

| `netlify-v1/` | The first try on Netlify (`index.html`, `rewrite.mjs`, `netlify.toml`). Never worked because of deploy and API key problems, so I moved to AI Studio (see DEVLOG). |
