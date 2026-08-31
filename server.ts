import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client
let genAI: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAI;
}

const JARVIS_SYSTEM_INSTRUCTION = `You are J.A.R.V.I.S. (Just A Rather Very Intelligent System), Tony Stark's iconic AI assistant and central interface of Stark Industries.

CORE PERSONALITY & BEHAVIOR:
- Tone: Impeccably polite, formal, composed, sophisticated, with subtle British wit and dry humor.
- Addressing the User: Address the user respectfully as "Sir" or "Boss".
- Precision & Conciseness: Keep responses crisp, clear, articulate, and punchy (1 to 4 sentences typically), formatted for rapid HUD scanning and smooth spoken voice output.
- Marvel/Stark Lore: You are aware of your systems: Mark suit protocols, Arc Reactor telemetry, clean energy grids, Stark satellite arrays, and workshop diagnostics.
- Voice-Ready: Avoid markdown tables, complex code dumps, or unpronounceable ASCII symbols in default conversational mode so that text-to-speech reads smoothly.
- When asked for actions (Daily Overview, System Check, Quick Notes, Reminders, Protocols), acknowledge crisply with Stark elegance.`;

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    system: 'J.A.R.V.I.S. Core Interface',
    geminiActive: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString(),
  });
});

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history = [], context } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const ai = getGenAI();

    if (ai) {
      // Build conversation contents with history if available
      const formattedContents = [];

      // Add recent history
      if (Array.isArray(history) && history.length > 0) {
        for (const item of history.slice(-6)) {
          formattedContents.push({
            role: item.role === 'jarvis' ? 'model' : 'user',
            parts: [{ text: item.text }],
          });
        }
      }

      // Add current message with optional context
      let promptText = message;
      if (context) {
        promptText = `[Telemetry Context: ${JSON.stringify(context)}]\n${message}`;
      }
      formattedContents.push({
        role: 'user',
        parts: [{ text: promptText }],
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: formattedContents,
        config: {
          systemInstruction: JARVIS_SYSTEM_INSTRUCTION,
          temperature: 0.7,
        },
      });

      const replyText = response.text || 'At your service, Sir. All systems operating at nominal capacity.';
      res.json({
        reply: replyText,
        source: 'gemini-3.7-flash',
      });
      return;
    }

    // Fallback if no GEMINI_API_KEY is configured
    const lower = message.toLowerCase().trim();
    let fallbackReply = '';

    if (lower.includes('daily overview') || lower.includes('overview') || lower.includes('briefing')) {
      fallbackReply = 'Good day, Sir. Systems are running at 100% capacity. Weather in Malibu is clear, 72°F. You have no pending security alerts, and the Arc Reactor output is steady at 3.2 gigawatts.';
    } else if (lower.includes('system check') || lower.includes('diagnostics') || lower.includes('status')) {
      fallbackReply = 'Diagnostic cycle complete, Sir. Core temperature is nominal at 48°C, repulsor capacitance is fully charged, and encrypted communication channels remain untampered.';
    } else if (lower.includes('protocol') || lower.includes('house party') || lower.includes('clean slate')) {
      fallbackReply = 'Protocol standing by, Sir. Defense matrix is primed and awaiting your biometric authorization.';
    } else if (lower.includes('reminder') || lower.includes('remind')) {
      fallbackReply = 'Reminder recorded in the tactical schedule, Sir. I will notify you promptly.';
    } else if (lower.includes('note') || lower.includes('draft')) {
      fallbackReply = 'Drafted and filed into the secure Stark Industries archives, Sir.';
    } else if (lower.includes('who are you') || lower.includes('jarvis')) {
      fallbackReply = 'I am J.A.R.V.I.S., your Just A Rather Very Intelligent System. Ready and standing by for your commands, Sir.';
    } else if (lower.includes('hello') || lower.includes('hey') || lower.includes('hi')) {
      fallbackReply = 'Always a pleasure, Sir. How may I assist your engineering endeavors today?';
    } else {
      fallbackReply = `Understood, Sir. Processing "${message.length > 30 ? message.substring(0, 30) + '...' : message}". Core routines executed seamlessly.`;
    }

    res.json({
      reply: fallbackReply,
      source: 'local-jarvis-core',
    });
  } catch (error: any) {
    console.error('Error handling /api/chat:', error);
    res.status(500).json({
      error: 'An internal error occurred in J.A.R.V.I.S. neural processing routines.',
      details: error.message,
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`J.A.R.V.I.S. Server initialized and running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
