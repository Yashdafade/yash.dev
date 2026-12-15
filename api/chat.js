import process from 'node:process';
import { checkRateLimit } from '@vercel/firewall';
import { buildSystemPrompt } from '../server/chat-prompt.js';

const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent';
const RATE_LIMIT_ID = 'portfolio-chat';
const MAX_BODY_BYTES = 32 * 1024;
const MAX_MESSAGES = 7;
const MAX_USER_CHARS = 1000;
const MAX_REPLY_CHARS = 6000;

function reply(body, status = 200, headers = {}) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  });
}

function chatIsEnabled() {
  return process.env.CHAT_ENABLED === 'true' &&
    process.env.VERCEL_ENV === 'production' &&
    process.env.NODE_ENV === 'production' &&
    Boolean(process.env.GEMINI_API_KEY?.trim());
}

async function readMessages(request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let body = '';

  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }

    const { messages } = JSON.parse(body + decoder.decode());
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > MAX_MESSAGES ||
        messages.at(-1)?.role !== 'user') return null;

    const contents = [];
    for (const message of messages) {
      if (typeof message?.text !== 'string' ||
          (message.role !== 'user' && message.role !== 'assistant')) return null;
      const text = message.text.trim();
      if (!text || text.length > (message.role === 'user' ? MAX_USER_CHARS : MAX_REPLY_CHARS)) return null;
      contents.push({ role: message.role === 'user' ? 'user' : 'model', parts: [{ text }] });
    }
    return contents;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export function GET() {
  return reply({ enabled: chatIsEnabled() });
}

export async function POST(request) {
  if (!chatIsEnabled()) return reply({ code: 'chat_disabled' }, 503);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return reply({ code: 'unsupported_content_type' }, 415);
  }
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) {
    return reply({ code: 'request_too_large' }, 413);
  }

  const contents = await readMessages(request);
  if (!contents) return reply({ code: 'invalid_messages' }, 400);

  // Use Vercel's deployment hostname and client IP, without forwarding user cookies or the request Host.
  const firewallHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const clientIP = request.headers.get('x-real-ip');
  if (!firewallHost || !clientIP) return reply({ code: 'chat_unavailable' }, 503);

  try {
    const limit = await checkRateLimit(RATE_LIMIT_ID, {
      headers: { host: firewallHost, 'x-real-ip': clientIP },
      timeout: 2000,
    });
    if (limit.rateLimited) return reply({ code: 'rate_limited' }, 429, { 'Retry-After': '60' });
    if (limit.error) return reply({ code: 'chat_unavailable' }, 503);
  } catch {
    return reply({ code: 'chat_unavailable' }, 503);
  }

  try {
    const result = await fetch(GEMINI_ENDPOINT, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': process.env.GEMINI_API_KEY.trim(),
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildSystemPrompt() }] },
        contents,
        generationConfig: { temperature: 0.6, maxOutputTokens: 1000 },
      }),
    });
    if (!result.ok) return reply({ code: 'chat_unavailable' }, 502);

    const data = await result.json();
    const candidate = data.candidates?.[0];
    const answer = candidate?.content?.parts
      ?.filter(part => typeof part.text === 'string' && !part.thought)
      .map(part => part.text).join('').trim();
    if (!answer) return reply({ code: 'no_reply' }, 502);

    const suffix = candidate.finishReason === 'MAX_TOKENS'
      ? '\n\n*(Response reached the length limit.)*'
      : '';
    return reply({ reply: answer.slice(0, MAX_REPLY_CHARS - suffix.length) + suffix });
  } catch {
    return reply({ code: 'chat_unavailable' }, 502);
  }
}
