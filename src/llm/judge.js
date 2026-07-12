import { LLM_URL, LLM_MODEL } from '../config.js';

/**
 * Judge one incoming message: how kind or hostile is it, does the speaker
 * open up about themselves, and which boxes of the listener's life does it
 * touch. Stateless — one cheap LLM call per message.
 *
 * Returns { tone, selfDisclosure, topics } (neutral fallback on any failure,
 * so a judge hiccup never blocks the conversation).
 */
export async function judgeMessage(text, person) {
  const boxList = person.personalBoxes()
    .map(b => `- ${b.id}: ${b.label}`)
    .join('\n');

  const system = `You analyze one message said to ${person.describe()}.
Reply with ONLY a JSON object, no other text:
{"tone": <number -1..1>, "self_disclosure": <boolean>, "topics": [<box ids>]}

- tone: emotional quality toward the listener. Kindness, patience, compassion,
  genuine interest are positive (up to 1). Rudeness, aggression, mockery,
  negativity are negative (down to -1). Neutral small talk is 0.
- self_disclosure: true if the speaker shares something personal about
  themselves, their own feelings, or a similar thought or experience.
- topics: ids of the parts of the listener's life the message relates to,
  chosen ONLY from:
${boxList}
Use [] when none apply.`;

  try {
    const res = await fetch(LLM_URL, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model:    LLM_MODEL,
        messages: [
          { role: 'system', content: system },
          { role: 'user',   content: text },
        ],
        max_tokens: 120,
        temperature: 0,
        stream: false,
        chat_template_kwargs: { enable_thinking: false },
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    const raw  = data.choices?.[0]?.message?.content ?? '';
    const json = raw.match(/\{[\s\S]*\}/)?.[0];
    const out  = JSON.parse(json);

    const validIds = new Set(person.personalBoxes().map(b => b.id));
    return {
      tone:           Math.max(-1, Math.min(1, Number(out.tone) || 0)),
      selfDisclosure: Boolean(out.self_disclosure),
      topics:         Array.isArray(out.topics) ? out.topics.filter(t => validIds.has(t)) : [],
    };
  } catch (err) {
    console.warn('judge failed, applying neutral interaction:', err);
    return { tone: 0, selfDisclosure: false, topics: [] };
  }
}
