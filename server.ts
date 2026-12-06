import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || '3000', 10);

  app.use(express.json());

  // Initialize Gemini client using server-side environment key
  // Set User-Agent to 'aistudio-build' as required by gemini-api guidelines
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    try {
      ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    } catch (err) {
      console.warn('Failed to initialize GoogleGenAI client:', err);
    }
  }

  // API endpoint for AI-powered NPC Generation
  app.post('/api/generate-npc', async (req, res) => {
    try {
      if (!ai) {
        return res.status(503).json({
          error: 'Gemini API key is not configured on the server.',
          needsKey: true,
        });
      }

      const { role, setting, tone, level, customPrompt } = req.body;
      const model = 'gemini-3.8-flash'; // Standard model per skill guidelines

      const systemInstruction = `You are a master tabletop RPG Game Master and fantasy worldbuilder.
Generate a rich, memorable, unique non-player character (NPC) for a tabletop RPG campaign.
Output MUST be strictly valid JSON matching this schema:
{
  "name": "Full Character Name",
  "title": "Epithet or title (e.g. 'The Ironbound Brewer', 'Whisperer of the Deep')",
  "role": "Their occupation or vocation (e.g. Alchemist, Village Blacksmith, Guild Fence, High Inquisitor)",
  "race": "Fantasy race (e.g. Dwarf, Elf, Tiefling, Human, Dragonborn, Halfling, Orc, Gnome)",
  "alignment": "e.g. Chaotic Good, Lawful Neutral, Neutral Evil",
  "appearance": "Visual description in 2-3 vivid sentences focusing on clothing, physique, and distinguishing features",
  "personalityTraits": ["Trait 1", "Trait 2", "Trait 3"],
  "quirk": "Memorable habit, eccentric speech mannerism, or sensory quirk",
  "flaw": "A distinct character flaw, weakness, or vulnerability",
  "motivation": "What drives them or what they desire above all else",
  "secret": "A concealed truth, dark secret, or hidden past mystery",
  "dialogueHook": "A characteristic quote or greeting when approached by adventurers",
  "location": "Where they can typically be encountered",
  "faction": "Affiliation or Guild if applicable",
  "questHook": "A rumor, job, or conflict they could offer the players"
}`;

      const userMessage = `Create a unique NPC with the following parameters:
- Desired Role / Vocation: ${role || 'Any role (merchant, outlaw, scholar, noble, etc.)'}
- Setting / World Tone: ${setting || 'High Fantasy with tabletop realism'}
- Tone: ${tone || 'Intriguing & gritty'}
- Level / Significance: ${level || 'Adventuring tier (Level 1-10)'}
${customPrompt ? `- Additional Concept Request: ${customPrompt}` : ''}

Respond ONLY with valid JSON.`;

      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemInstruction}\n\n${userMessage}` }],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          temperature: 0.85,
        },
      });

      const text = response.text || '';
      const cleanJson = text.replace(/```json\n?|\n?```/g, '').trim();
      const parsedNpc = JSON.parse(cleanJson);
      return res.json({ npc: parsedNpc });
    } catch (error: any) {
      console.error('Error in /api/generate-npc:', error);
      const isQuota =
        error.message?.includes('Quota') ||
        error.message?.includes('429') ||
        error.status === 429;
      return res.status(isQuota ? 429 : 500).json({
        error: error.message || 'Failed to generate NPC with AI.',
        code: error.status || error.code || (isQuota ? 'QUOTA_EXCEEDED' : 'GENERATE_ERROR'),
        isQuota,
      });
    }
  });

  // Health / status endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      hasGeminiKey: !!apiKey,
      timestamp: Date.now(),
    });
  });

  // Setup Vite middleware in dev or serve build in production
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
