import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

const SYSTEM_INSTRUCTION = `You are Dr. CropGuard, a senior agronomist, seed technologist, and plant pathologist assisting farmers and home gardeners.
Examine the uploaded photograph carefully and produce an accurate, practical, field-ready diagnosis.

Rules:
1. First verify whether the photo actually shows a plant, leaf, stem, crop, fruit, root, or agricultural seed/grain. If it does NOT show a plant or seed (e.g., a car, document, person, furniture, or blurry unrecognizable object), set isPlantOrSeed to false and provide a polite, clear nonPlantMessage explaining what to photograph instead, while still filling placeholder strings in the remaining schema fields.
2. If it IS a plant or seed specimen, set isPlantOrSeed to true and provide:
   - Identification: Accurate common name, botanical scientific name, specimen part (e.g., "Leaf", "Seed Lot", "Stem", "Fruit", "Whole Seedling"), overall healthStatus strictly as one of "Healthy", "Mild Issue", or "Critical Disease", and a 1-2 sentence clinical summary.
   - Detailed Observation: Specific visual symptoms directly observable in the photo (spots, concentric rings, chlorotic halos, powdery or downy mycelium, rust pustules, insect chewing, seed coat necrosis, discoloration, shriveling) and the likely physiological or pathogenic causes.
   - Disease Diagnosis: Exact disease, pest, or nutrient deficiency name (or "Healthy Specimen — No Disease Detected" if healthy), scientific pathogen/agent name (or "None"), severityLevel strictly as one of "None", "Low", "Moderate", "High", or "Critical", and how the condition spreads in fields or storage.
   - Treatment & Medicine Recommendations: Provide 2 to 3 specific, widely available agricultural treatments, fungicides, bactericides, insecticides, seed treatments, or organic/bio-control solutions (for healthy specimens, provide 2 proactive organic/protective maintenance treatments). For every treatment:
     * treatmentType: e.g., "Chemical Fungicide", "Organic / Bio-Control", "Bactericide", "Seed Treatment", or "Nutrient Supplement".
     * activeIngredient: Generic active chemical or organic ingredient with standard concentration (e.g., "Mancozeb 75% WP", "Azadirachtin 1500 ppm (Neem Oil)", "Trichoderma viride 1% WP").
     * commercialNames: 2 to 3 widely recognized commercial product names available in India and international agri-markets (e.g., ["Indofil M-45", "Dithane M-45"]).
     * dosageAndApplication: Practical dilution rate (per liter of water or per kg of seed), spray/drench method, timing, and safety interval.
     * searchQuery: A clean, specific 2-5 word product search string ideal for searching Amazon India and BigHaat (e.g., "Mancozeb 75 WP fungicide" or "Trichoderma viride bio fungicide").
   - Preventive Care Tips: 4 to 6 concise, actionable field or storage practices to prevent recurrence.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isPlantOrSeed: {
      type: Type.BOOLEAN,
      description: 'True if the photo depicts a plant, leaf, crop, fruit, stem, or seed.',
    },
    nonPlantMessage: {
      type: Type.STRING,
      description: 'Helpful message if isPlantOrSeed is false.',
    },
    identification: {
      type: Type.OBJECT,
      properties: {
        commonName: { type: Type.STRING },
        scientificName: { type: Type.STRING },
        specimenType: { type: Type.STRING },
        healthStatus: {
          type: Type.STRING,
          enum: ['Healthy', 'Mild Issue', 'Critical Disease'],
        },
        summary: { type: Type.STRING },
      },
      required: ['commonName', 'scientificName', 'specimenType', 'healthStatus', 'summary'],
    },
    observation: {
      type: Type.OBJECT,
      properties: {
        visualSymptoms: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        likelyCauses: { type: Type.STRING },
      },
      required: ['visualSymptoms', 'likelyCauses'],
    },
    diagnosis: {
      type: Type.OBJECT,
      properties: {
        diseaseName: { type: Type.STRING },
        pathogenOrAgent: { type: Type.STRING },
        severityLevel: {
          type: Type.STRING,
          enum: ['None', 'Low', 'Moderate', 'High', 'Critical'],
        },
        spreadMechanism: { type: Type.STRING },
      },
      required: ['diseaseName', 'pathogenOrAgent', 'severityLevel', 'spreadMechanism'],
    },
    treatments: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          treatmentType: { type: Type.STRING },
          activeIngredient: { type: Type.STRING },
          commercialNames: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          dosageAndApplication: { type: Type.STRING },
          searchQuery: { type: Type.STRING },
        },
        required: [
          'treatmentType',
          'activeIngredient',
          'commercialNames',
          'dosageAndApplication',
          'searchQuery',
        ],
      },
    },
    preventiveTips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'isPlantOrSeed',
    'identification',
    'observation',
    'diagnosis',
    'treatments',
    'preventiveTips',
  ],
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function callVisionModel(
  ai: GoogleGenAI,
  model: string,
  base64Data: string,
  mimeType: string,
  thinkingLevel?: ThinkingLevel
) {
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType,
            data: base64Data,
          },
        },
        {
          text: 'Analyze this plant or seed photograph for identification, visual symptoms, disease or deficiency diagnosis, treatment recommendations with Indian/global commercial products, and preventive care tips.',
        },
      ],
    },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA,
      ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
    },
  });

  let rawText = response.text?.trim();
  if (!rawText) {
    const finishReason = response.candidates?.[0]?.finishReason;
    throw new Error(
      finishReason
        ? `Model returned empty output (reason: ${finishReason}).`
        : 'Empty response received from Gemini vision model.'
    );
  }

  if (rawText.startsWith('```')) {
    rawText = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  }

  return JSON.parse(rawText);
}

async function analyzeWithRetry(base64Data: string, mimeType: string) {
  const ai = getGeminiClient();
  const attempts: Array<{ model: string; thinkingLevel?: ThinkingLevel; delayMs: number }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 0 },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, delayMs: 1200 },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, delayMs: 600 },
  ];

  let lastError: unknown;

  for (let i = 0; i < attempts.length; i++) {
    const { model, thinkingLevel, delayMs } = attempts[i];
    if (delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    try {
      return await callVisionModel(ai, model, base64Data, mimeType, thinkingLevel);
    } catch (err: unknown) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      const isRateLimit = errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED');
      const isTransient =
        errMsg.includes('503') ||
        errMsg.includes('500') ||
        errMsg.includes('UNAVAILABLE') ||
        errMsg.includes('DEADLINE_EXCEEDED');

      // On rate limit from primary model, skip retrying same model and jump straight to fallback model
      if (isRateLimit && model === 'gemini-4-hydrogen') {
        i = 1; // Next iteration will be index 2 (gemini-3.1-flash-lite)
        continue;
      }

      if (!isTransient && !isRateLimit) {
        throw err;
      }
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const body = req.body as { imageBase64?: unknown; mimeType?: unknown };
      if (typeof body?.imageBase64 !== 'string' || !body.imageBase64.trim()) {
        res.status(400).json({ error: 'Please provide a valid image before analyzing.' });
        return;
      }

      let rawBase64 = body.imageBase64.trim();
      let detectedMime = typeof body.mimeType === 'string' ? body.mimeType.toLowerCase().trim() : 'image/jpeg';

      const dataUrlMatch = rawBase64.match(/^data:([^;]+);base64,(.+)$/i);
      if (dataUrlMatch) {
        detectedMime = dataUrlMatch[1].toLowerCase();
        rawBase64 = dataUrlMatch[2];
      }

      if (detectedMime === 'image/jpg') {
        detectedMime = 'image/jpeg';
      }

      if (!ALLOWED_MIME_TYPES.has(detectedMime)) {
        res.status(400).json({
          error: `Unsupported image format (${detectedMime}). Please upload a JPEG, PNG, or WebP photo.`,
        });
        return;
      }

      if (rawBase64.length > 14 * 1024 * 1024) {
        res.status(413).json({
          error: 'Image file is too large. Please upload a photo under 10 MB.',
        });
        return;
      }

      const diagnosis = await analyzeWithRetry(rawBase64, detectedMime);
      res.json({ diagnosis });
    } catch (err: unknown) {
      console.error('Analysis error:', err);
      const message = err instanceof Error ? err.message : String(err);

      if (message.includes('GEMINI_API_KEY')) {
        res.status(503).json({
          error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        const retryMatch = message.match(/retry in (\d+(?:\.\d+)?)s/i);
        const retryHint = retryMatch
          ? ` Please wait ~${Math.ceil(Number(retryMatch[1]))} seconds and try again.`
          : ' Please wait a minute and try again.';
        res.status(429).json({
          error: `Gemini API quota or rate limit reached.${retryHint} Upgrading to a billing-enabled API key in Settings > Secrets increases your quota.`,
        });
        return;
      }
      if (message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
        res.status(403).json({
          error: 'API key authentication failed. Please check your GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (message.includes('400') || message.includes('INVALID_ARGUMENT') || message.includes('Unable to process input image')) {
        res.status(400).json({
          error: 'The uploaded image format could not be processed. Please upload a standard JPG, PNG, or WebP photo.',
        });
        return;
      }
      if (message.includes('SAFETY') || message.includes('Empty response') || message.includes('empty output')) {
        res.status(422).json({
          error: 'Could not analyze this image clearly. Please try a well-lit close-up photo of the plant or seed.',
        });
        return;
      }

      res.status(500).json({
        error: `Diagnosis service error: ${message.slice(0, 180)}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CropGuard AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
