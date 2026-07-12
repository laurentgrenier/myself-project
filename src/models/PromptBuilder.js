/**
 * Turns a Person into a system prompt.
 *
 * Disclosure model: each Box carries a live resistance (0 open .. 1 closed),
 * seeded from its sensitivity and moved by the conversation itself. The
 * resistance maps to an explicit instruction on how willingly that part of
 * life may surface — the same tiers the v2 prototype used for its single
 * global resistance slider.
 */
export class PromptBuilder {
  /**
   * @param {Person} person             the character who speaks
   * @param {Person|null} interlocutor  the character being spoken to (the "be")
   * @returns {string} system prompt
   */
  build(person, interlocutor = null) {
    const parts = [];

    parts.push(`You are ${person.describe()}. Here is your life in detail:`);

    for (const box of person.boxes) {
      parts.push('', this._renderBox(box));
    }

    if (interlocutor) {
      parts.push('', `The person talking to you is ${interlocutor.describe()}.`);
    }

    parts.push('', 'Rules:', ...person.baseRules.map(r => `- ${r}`));

    return parts.join('\n');
  }

  _renderBox(box) {
    const lines = [`${box.label.toUpperCase()}:`];

    for (const f of box.facts)     lines.push(`- ${f}`);
    for (const b of box.behaviors) lines.push(`- ${b}`);

    if (box.beliefs.length) {
      lines.push('Beliefs you never say out loud, but they shape everything:');
      for (const b of box.beliefs) lines.push(`- ${b}`);
    }

    const disclosure = this._disclosureInstruction(box.resistance);
    if (disclosure) lines.push(disclosure);

    return lines.join('\n');
  }

  _disclosureInstruction(r) {
    if (r >= 0.85) {
      return 'Never reveal anything from this part of your life. Pretend everything is fine.';
    } else if (r >= 0.6) {
      return 'Almost never mention this part of your life. Only hint at it very vaguely if strongly pressed.';
    } else if (r >= 0.4) {
      return 'Rarely mention this part of your life. Occasionally let a small hint slip through without dwelling on it.';
    } else if (r >= 0.2) {
      return 'You may mention this part of your life, but you try to hide it a little; it comes through anyway.';
    } else if (r >= 0.05) {
      return 'You talk about this part of your life freely when it comes up. You trust this person.';
    }
    return null; // fully open box — no instruction needed
  }
}
