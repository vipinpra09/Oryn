import { z } from 'zod';
import { env } from '../../config/env.js';
import { ServiceUnavailableError } from '../../utils/errors.js';

const GEMINI_TIMEOUT_MS = 25000;
const MAX_RETRIES = 2;

export function isGeminiConfigured(): boolean {
  return Boolean(
    env.GEMINI_API_KEY &&
      env.GEMINI_API_KEY.trim().length > 10 &&
      env.GEMINI_API_KEY !== 'your-google-gemini-api-key'
  );
}

interface GeminiResponsePayload {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }
  return trimmed;
}

export async function callGeminiStructured<T>(
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodType<T>,
  temperature = 0.2
): Promise<T> {
  if (!isGeminiConfigured()) {
    throw new ServiceUnavailableError(
      'GEMINI_API_KEY is not configured on the server. Add your key in apps/api/.env or use the clearly labelled Demonstration Dataset.',
      'GEMINI_NOT_CONFIGURED'
    );
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    env.GEMINI_MODEL
  )}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY!)}`;

  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: userPrompt }],
            },
          ],
          generationConfig: {
            temperature,
            responseMimeType: 'application/json',
            maxOutputTokens: 4096,
          },
        }),
      });

      clearTimeout(timer);

      if (!response.ok) {
        const status = response.status;
        if ((status === 429 || status >= 500) && attempt < MAX_RETRIES) {
          await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
          continue;
        }
        throw new ServiceUnavailableError(
          `Gemini API returned HTTP ${status}. Please try again shortly.`,
          'GEMINI_HTTP_ERROR'
        );
      }

      const json = (await response.json()) as GeminiResponsePayload;
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        throw new ServiceUnavailableError(
          'Gemini API returned an empty response.',
          'GEMINI_EMPTY_RESPONSE'
        );
      }

      const cleaned = stripMarkdownFences(text);
      const parsedJson: unknown = JSON.parse(cleaned);
      const validated = schema.safeParse(parsedJson);

      if (!validated.success) {
        throw new ServiceUnavailableError(
          'AI output failed structured schema validation.',
          'AI_SCHEMA_VALIDATION_FAILED'
        );
      }

      return validated.data;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (err instanceof ServiceUnavailableError) {
        if (attempt < MAX_RETRIES && err.code === 'AI_SCHEMA_VALIDATION_FAILED') {
          continue;
        }
        throw err;
      }
      if (attempt < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
        continue;
      }
    }
  }

  throw new ServiceUnavailableError(
    lastError instanceof Error
      ? `Gemini request failed: ${lastError.message}`
      : 'Gemini request timed out or failed.',
    'GEMINI_REQUEST_FAILED'
  );
}
