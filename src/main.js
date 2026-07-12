import { cloud, cloudMeta } from './characters/cloud.js';
import { tom,   tomMeta   } from './characters/tom.js';
import { PromptBuilder }    from './models/PromptBuilder.js';
import { askLLM }           from './llm/client.js';
import { initCharacters, getBe, getSpeak, detectMove } from './ui/characterManager.js';
import { initMovement }     from './ui/movement.js';
import { initPromptBar }    from './ui/promptBar.js';
import { state }            from './ui/state.js';

const builder = new PromptBuilder();

const W = window.innerWidth;
const H = window.innerHeight - 52; // available height above prompt bar

initCharacters([
  {
    person: cloud,
    color:  cloudMeta.color,
    startX: W * cloudMeta.startXRatio,
    startY: H * cloudMeta.startYRatio,
  },
  {
    person: tom,
    color:  tomMeta.color,
    startX: W * tomMeta.startXRatio,
    startY: H * tomMeta.startYRatio,
  },
]);

initMovement();

initPromptBar(async (text, resistance) => {
  if (state.busy) return;

  const be    = getBe();
  const speak = getSpeak();
  if (!speak) return;

  state.busy = true;
  detectMove(text);
  speak.showBubble('', true);

  try {
    const systemPrompt = builder.build(speak.person, resistance, be?.person ?? null);
    const reply = await askLLM(text, systemPrompt);
    speak.showBubble(reply);
  } catch (err) {
    speak.hideBubble();
    throw err; // let promptBar display the error
  } finally {
    state.busy = false;
  }
});
