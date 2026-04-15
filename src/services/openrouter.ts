// ═══════════════════════════════════════════════════════════════
// Knowledge Processing Service (with RAG)
// ═══════════════════════════════════════════════════════════════

import type { AISummaryResponse } from '../types';
import { retrieveRelevantNotes, formatRAGInfo, type RAGContext } from './rag';
import type { Note } from '../types';

const API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// User requested strictly one model.
const MODEL_POOL = [
  'nvidia/llama-3.3-nemotron-super-49b-v1:free',
];

function getApiKey(): string {
  const key = import.meta.env.VITE_OPENROUTER_API_KEY || '';
  if (!key) console.warn('Missing VITE_OPENROUTER_API_KEY');
  return key;
}

function headers(): Record<string, string> {
  return {
    'Authorization': Bearer {getApiKey()},
    'Content-Type': 'application/json',
    'HTTP-Referer': window.location.origin,
    'X-Title': 'Second Brain',
  };
}

// ─── Retry with model rotation ───
async function fetchWithFallback(
  buildBody: (model: string) => Record<string, unknown>,
  maxRetries = 3
): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const model = MODEL_POOL[attempt % MODEL_POOL.length];
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify(buildBody(model)),
      });

      if (res.ok) return res;

      const status = res.status;
      const errText = await res.text();

      // Rate limited or overloaded -> try next model
      if (status === 429 || status === 503 || status === 502) {
        console.warn(Model {model} returned {status}, rotating...);
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
        lastError = new Error(${'$'}{model}: {status} - {errText});
        continue;
      }

      throw new Error(errText || Request failed with status {status});
    } catch (err) {
      if ((err as Error).message?.includes('fetch')) {
        lastError = err as Error;
        await new Promise((r) => setTimeout(r, 1500));
        continue;
      }
      throw err;
    }
  }

  throw lastError ?? new Error('All models failed. Please try again later.');
}

// ─── Clean JSON from LLM response ───
function extractJSON(raw: string): string {
  let cleaned = raw.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim();
  cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  return cleaned;
}

// ─── Summarize Content ───
const SUMMARIZE_PROMPT = You are a knowledge management assistant. Analyze the content below and respond with ONLY a JSON object in this exact format:
{"title":"Short title (max 10 words)","summary":"3-5 sentence summary","tags":["tag1","tag2","tag3"]}

Rules:
- Tags: 3-7 lowercase single words or short phrases
- Summary: capture key ideas concisely
- Respond with ONLY the JSON, no other text

Content:
---
{CONTENT}
---;

export async function summarizeContent(rawContent: string): Promise<AISummaryResponse> {
  const prompt = SUMMARIZE_PROMPT.replace('{CONTENT}', rawContent.slice(0, 8000));

  const response = await fetchWithFallback((model) => ({
    model,
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 800,
    temperature: 0.2,
  }));

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content;

  if (!text) throw new Error('Empty response from model');

  const cleaned = extractJSON(text);

  try {
    return JSON.parse(cleaned) as AISummaryResponse;
  } catch {
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as AISummaryResponse;
    }
    return {
      title: rawContent.slice(0, 60).trim(),
      summary: rawContent.slice(0, 300).trim(),
      tags: ['untagged'],
    };
  }
}

// ─── Chat with RAG (Streaming) ───
const CHAT_SYSTEM = You are a personal knowledge assistant for the "Second Brain" app.
The user has saved notes and you have access to the MOST RELEVANT ones below (retrieved via RAG).

Rules:
- Answer based on the retrieved notes when possible
- Reference note titles in **bold** when citing information
- If no retrieved notes are relevant, say so and offer general knowledge
- Mention how many notes were searched if helpful
- Be concise, accurate, and conversational
- Use markdown formatting for readability;

export async function* streamChat(
  question: string,
  notes: Note[],
  chatHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
): AsyncGenerator<string, void, unknown> {
  // ═══ RAG: Retrieve relevant notes ═══
  const ragCtx: RAGContext = retrieveRelevantNotes(question, notes);
  const ragInfo = formatRAGInfo(ragCtx);

  // Yield RAG info as first chunk so user sees what notes were found
  if (ragInfo) {
    yield ragInfo + '\n\n---\n\n';
  }

  const systemPrompt = ${'$'}{CHAT_SYSTEM}

RETRIEVED NOTES ({ragCtx.retrievedCount} of {ragCtx.totalNotes} total):
---
{ragCtx.contextText}
---;

  const messages = [
    { role: 'system' as const, content: systemPrompt },
    ...chatHistory.slice(-10),
    { role: 'user' as const, content: question },
  ];

  const response = await fetchWithFallback((model) => ({
    model,
    messages,
    max_tokens: 1500,
    temperature: 0.5,
    stream: true,
  }));

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response stream');

  const decoder = new TextDecoder();
  let buffer = '';
  let insideThink = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith(':') || !trimmed.startsWith('data: ')) continue;

      const payload = trimmed.slice(6);
      if (payload === '[DONE]') return;

      try {
        const parsed = JSON.parse(payload);
        const delta = parsed.choices?.[0]?.delta?.content;
        if (!delta) continue;

        // Filter <think> blocks from streaming output
        let text = delta;
        if (insideThink) {
          const endIdx = text.indexOf('</think>');
          if (endIdx !== -1) {
            insideThink = false;
            text = text.slice(endIdx + 8);
          } else {
            continue;
          }
        }
        const startIdx = text.indexOf('<think>');
        if (startIdx !== -1) {
          insideThink = true;
          text = text.slice(0, startIdx);
        }
        if (text) yield text;
      } catch {
        // skip malformed SSE chunks
      }
    }
  }
}
