// MalTu v1: the simplest possible version, on purpose.
// One naive prompt. No recipient, no tone, no rules, no output format.
// We test it, write down what goes wrong in the DEVLOG, then improve it in v2.
import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProduction = process.env.NODE_ENV === 'production';

const PROMPT_VERSION = 'v1';
const MODEL = 'gemini-4-hydrogen'; // the model AI Studio picked for this app

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Add your key in the Settings > Secrets panel.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/rewrite', async (req, res) => {
    try {
      const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
      const language = req.body?.language === 'en' ? 'English' : 'Korean';

      if (!message) {
        res.status(400).json({ error: 'Please enter a message.' });
        return;
      }
      if (message.length > 1500) {
        res.status(400).json({ error: 'Message is too long (max 1500 characters).' });
        return;
      }

      // v1 prompt: deliberately naive.
      const prompt = `Make this message polite in ${language}: ${message}`;

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({ model: MODEL, contents: prompt });

      res.json({
        result: (response.text ?? '').trim() || '(no answer)',
        promptVersion: PROMPT_VERSION,
        promptSent: prompt,
      });
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      const status = typeof e?.status === 'number' && e.status >= 400 && e.status < 600 ? e.status : 500;
      res.status(status).json({ error: e?.message || 'Something went wrong. Please try again.' });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) res.sendFile(indexFile);
      else res.status(404).send('Build output not found. Run npm run build first.');
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
