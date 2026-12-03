# Tone Helper

Turns blunt or angry messages into polite Korean or English for school and work.
Built for foreigners in Korea. YCS1003 Project C.

학번: 2024106121 · 이름: NGUYEN NGOC LINH

## Structure
- `index.html`: the web page
- `rewrite.mjs`: server function that calls Gemini (keeps the API key secret)
- `DEVLOG.md`: step-by-step log of every version, mistake, and fix
- `test-messages.md`: fixed test set used to compare versions

## Deploy to Netlify
1. Push this folder to a GitHub repo.
2. On netlify.com: **Add new site → Import from Git**, then pick the repo. The build settings come from `netlify.toml`.
3. Under **Site configuration → Environment variables**, add `GEMINI_API_KEY` (from Google AI Studio).
4. Redeploy. Every `git push` from now on redeploys automatically.

## Run locally
```
npm install -g netlify-cli
netlify dev
```
Put `GEMINI_API_KEY=...` in a `.env` file (it's in .gitignore, so it never gets committed).
