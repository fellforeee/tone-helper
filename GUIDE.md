# What to do now: step by step

You only need a browser. No coding on your computer.

## Step 1: Get a Gemini API key (5 min)
1. Go to **aistudio.google.com** and log in with Google.
2. Click **Get API key**, then **Create API key**.
3. Copy the key and keep it somewhere private. **Never** put it in the code, the video or a screenshot.

## Step 2: Put the code on GitHub (5 min)
1. Unzip `tone-helper.zip`.
2. Go to **github.com**, then **New repository**. Name it `tone-helper`, leave it Public or Private, and click **Create**.
3. On the new repo page, click **uploading an existing file**.
4. Drag **everything inside** the unzipped folder (`public`, `netlify`, `notes`, `netlify.toml`, `README.md`, `GUIDE.md`) into the page.
   - Important: drag the *contents*, not the folder itself. `netlify.toml` must be at the top level of the repo.
5. Click **Commit changes**.

## Step 3: Put it online with Netlify (5 min)
1. Go to **netlify.com** and log in with GitHub.
2. Click **Add new site**, then **Import an existing project**, then **GitHub**, then pick `tone-helper`.
3. Leave all the settings as they are. Click **Deploy**.
4. Go to **Site configuration**, then **Environment variables**, then **Add a variable**:
   - Key: `GEMINI_API_KEY`
   - Value: your key from Step 1
5. Go to **Deploys**, then **Trigger deploy**, then **Deploy site** (so it picks up the key).
6. Open your site link (something like `https://xxxx.netlify.app`). 🎉

## Step 4: Test v1 and take notes (20–30 min)  ← this is the important part
1. Open `notes/test-messages.md`. Paste each of the 10 messages into your site, one by one.
2. For each one, **take a screenshot** (name it like `v1-01.png`).
3. Open `notes/DEVLOG.md` and fill in the v1 table: a score from 1 to 5 and what went wrong.
4. Tick the problems you actually saw in the "Problems to look for" list.
5. You can edit DEVLOG.md right on GitHub (click the file, then the ✏️ pencil icon).

v1 is **on purpose** very simple, so it WILL do weird things. That's good: those are your
"시행착오" for the video. Be honest in the video: "I started with the simplest possible prompt to see what goes wrong."

## Step 5: Come back to Claude
Send me:
- 2–3 screenshots (or copy-paste) of the worst outputs
- what you wrote in the v1 table

Then we make v2 together, test again with the same 10 messages, and write v2 notes. Repeat for v3, v4…

## If something breaks
- The page says **"GEMINI_API_KEY is not set"**: you skipped Step 3.4 or 3.5.
- The page says **"All models failed"**: the key is wrong, or the Gemini models changed. Send me the message.
- **Page not found**: `netlify.toml` is not at the top level of your repo (see Step 2.4).

## How updating works later
When we make v2, you just replace the changed files on GitHub (open the file, then ✏️ edit, paste, commit).
Netlify updates the site automatically in about 1 minute.
