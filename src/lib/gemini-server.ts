import { GoogleGenAI } from '@google/genai';

const GEMINI_MODEL = 'gemini-4-hydrogen';

// Simple in-memory sliding window rate limiter per user/IP
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkAiRateLimit(key: string, maxPerHour = 40): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + 3600_000 });
    return { allowed: true, remaining: maxPerHour - 1 };
  }
  if (bucket.count >= maxPerHour) {
    return { allowed: false, remaining: 0 };
  }
  bucket.count += 1;
  return { allowed: true, remaining: maxPerHour - bucket.count };
}

/**
 * KVKK & Child Data Protection anonymizer before outbound AI calls.
 * Strips 11-digit Turkish ID numbers, phone numbers, and email addresses.
 */
export function anonymizeForAi(input: string): string {
  return input
    .replace(/\b[1-9][0-9]{10}\b/g, '[KİŞİSEL-KİMLİK-GİZLENDİ]')
    .replace(/\b(?:\+?90|0)?\s*5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/g, '[TELEFON-GİZLENDİ]')
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[EPOSTA-GİZLENDİ]');
}

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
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

export async function generateAiText(params: {
  systemInstruction: string;
  prompt: string;
  history?: Array<{ role: 'user' | 'model'; text: string }>;
}): Promise<string> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new Error('GEMINI_UNCONFIGURED');
  }

  const sanitizedPrompt = anonymizeForAi(params.prompt);
  const contents = [
    ...(params.history ?? []).slice(-10).map((m) => ({
      role: m.role,
      parts: [{ text: anonymizeForAi(m.text) }],
    })),
    {
      role: 'user' as const,
      parts: [{ text: sanitizedPrompt }],
    },
  ];

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents,
    config: {
      systemInstruction: params.systemInstruction,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('EMPTY_AI_RESPONSE');
  }
  return text;
}
