import { getBe, getSpeak }  from './ui/characterManager.js';
import { chatCompletion }   from './llm/client.js';
import { judgeMessage }     from './llm/judge.js';
import { state }            from './ui/state.js';

const TURNS_EACH    = 10;  // each character speaks this many times
const TURN_PAUSE_MS = 800; // beat between turns so the dialog is watchable

/**
 * Autonomous dialog between the two characters: the "speak" character opens,
 * then they alternate. Every message goes through the full loop — judged for
 * tone/disclosure/topics, moving the LISTENER's box resistances live before
 * they answer. Each side sees the transcript from its own perspective
 * (its lines as assistant, the other's as user).
 */
export async function runDemo(builder) {
  if (state.busy) return;

  let speaker  = getSpeak();
  let listener = getBe();
  if (!speaker || !listener || speaker === listener) return;

  state.busy = true;
  const status     = document.getElementById('status');
  const transcript = [];
  const total      = TURNS_EACH * 2;

  try {
    for (let i = 0; i < total; i++) {
      status.textContent = `demo ${i + 1}/${total}`;
      speaker.showBubble('', true);

      const system = builder.build(speaker.person, listener.person)
        + '\n- Keep this reply under 35 words. Never reply with 0 words.';
      const messages = transcript.length
        ? transcript.map(m => ({
            role:    m.speaker === speaker ? 'assistant' : 'user',
            content: m.text,
          }))
        : [{ role: 'user', content: '(Walk up and start the conversation, in character.)' }];

      const text = await chatCompletion(system, messages);
      speaker.showBubble(text);
      transcript.push({ speaker, text });

      const judgment = await judgeMessage(text, listener.person);
      listener.person.applyInteraction(judgment);
      listener.updateBadges();

      [speaker, listener] = [listener, speaker];
      await new Promise(r => setTimeout(r, TURN_PAUSE_MS));
    }
    status.textContent = 'demo done';
  } catch (err) {
    status.textContent = '⚠ demo failed';
    console.error(err);
  } finally {
    state.busy = false;
  }
}
