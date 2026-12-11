import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI, ThinkingLevel, type Schema } from '@google/genai';

const MAX_PROMPT_LENGTH = 6000;

interface VercelRequest extends IncomingMessage {
  method?: string;
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status?: (code: number) => VercelResponse;
  json?: (payload: unknown) => void;
}

interface GeminiRequestBody {
  prompt?: unknown;
  systemInstruction?: unknown;
  responseMimeType?: unknown;
  responseSchema?: unknown;
}

function sendJson(res: VercelResponse, statusCode: number, payload: unknown): void {
  if (res.status && res.json) {
    res.status(statusCode);
    res.json(payload);
    return;
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readRawBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body);
      } catch {
        return null;
      }
    }
    return req.body;
  }

  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk: Buffer | string) => {
      raw += chunk.toString();
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve(null);
      }
    });
    req.on('error', () => resolve(null));
  });
}

function extractResponseText(response: unknown): string {
  const responseRecord = response as {
    text?: string | (() => string);
  };
  const raw =
    typeof responseRecord?.text === 'function'
      ? responseRecord.text()
      : responseRecord?.text;
  return (raw ?? '').trim();
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed. Only POST requests are supported.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    console.error('GEMINI_API_KEY is not configured in the server environment.');
    sendJson(res, 503, { error: 'Gemini API key is not configured on the server.' });
    return;
  }

  const parsedBody = (await readRawBody(req)) as GeminiRequestBody | null;
  if (!parsedBody || typeof parsedBody !== 'object') {
    sendJson(res, 400, { error: 'Invalid JSON request body.' });
    return;
  }

  const { prompt, systemInstruction, responseMimeType, responseSchema } = parsedBody;

  if (typeof prompt !== 'string' || !prompt.trim()) {
    sendJson(res, 400, { error: 'Prompt must be a non-empty string.' });
    return;
  }

  if (prompt.length > MAX_PROMPT_LENGTH) {
    sendJson(res, 400, {
      error: `Prompt is too long. Maximum allowed length is ${MAX_PROMPT_LENGTH} characters.`,
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const config: {
      systemInstruction?: string;
      responseMimeType?: string;
      responseSchema?: Schema;
      thinkingConfig: { thinkingLevel: ThinkingLevel };
    } = {
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.LOW,
      },
    };

    if (typeof systemInstruction === 'string' && systemInstruction.trim()) {
      config.systemInstruction = systemInstruction.trim();
    }

    if (typeof responseMimeType === 'string' && responseMimeType.trim()) {
      config.responseMimeType = responseMimeType.trim();
    }

    if (responseSchema && typeof responseSchema === 'object') {
      config.responseSchema = responseSchema as Schema;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config,
    });

    console.error('Raw Gemini response:', JSON.stringify(response, null, 2));

    const text = extractResponseText(response);
    if (!text) {
      sendJson(res, 502, { error: 'Gemini returned an empty response.' });
      return;
    }

    sendJson(res, 200, { text });
  } catch (err) {
    console.error('Gemini API error:', err);
    sendJson(res, 502, { error: 'Failed to generate response from Gemini API.' });
  }
}
