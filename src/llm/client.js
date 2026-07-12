import { LLM_URL, LLM_MODEL, MAX_HISTORY } from '../config.js';

const history = [];

/** One stateless chat completion: caller provides the full message list. */
export async function chatCompletion(systemPrompt, messages) {
  const res = await fetch(LLM_URL, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model:    LLM_MODEL,
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      max_tokens: 512,
      temperature: 0.85,
      stream: false,
      chat_template_kwargs: { enable_thinking: false },
    }),
  });

  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const data = await res.json();
  const msg  = data.choices?.[0]?.message ?? {};
  return (msg.content?.trim() || msg.reasoning?.trim()) ?? '…';
}

export async function askLLM(userMessage, systemPrompt) {
  history.push({ role: 'user', content: userMessage });

  const { min, max } = _wordBounds(userMessage);
  const fullSystem   = `${systemPrompt}\n- Your reply MUST be between ${min} and ${max} words. Never reply with 0 words.`;

  const reply = await chatCompletion(fullSystem, history);

  history.push({ role: 'assistant', content: reply });
  if (history.length > MAX_HISTORY) history.splice(0, 2);

  return reply;
}

function _wordCount(s) {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

function _isQuestion(s) {
  const t = s.trim();
  if (t.endsWith('?')) return true;
  return /^(what|who|where|when|why|how|is|are|was|were|do|does|did|can|could|would|will|have|has|had|should|may|might)\b/i.test(t);
}

function _wordBounds(message) {
  if (_isQuestion(message)) {
    const target = Math.floor(Math.random() * 51) + 30; // 30–80
    return { min: target, max: target };
  }
  const wc = _wordCount(message);
  return { min: Math.max(1, wc - 3), max: wc + 3 };
}
