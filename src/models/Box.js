/**
 * A Box is one compartment of a person's mind: a theme of their life
 * (family, school, inner life…) holding three layers of content:
 *   - facts:     what is objectively true in their life
 *   - behaviors: how it shows in what they do
 *   - beliefs:   what they concluded about themselves and the world
 *               (never spoken aloud, but shaping everything)
 *
 * sensitivity (0..1) says how intimate the box is: 0 = freely shared,
 * 1 = deeply guarded. It seeds the box's live resistance and slows how
 * fast the box opens up.
 *
 * resistance (0..1) is the live state: how closed this box currently is
 * toward the interlocutor. It starts at sensitivity and moves with the
 * conversation — kindness and shared confidences lower it, rudeness and
 * aggression raise it.
 */
export class Box {
  constructor({ id, label, sensitivity = 0, facts = [], behaviors = [], beliefs = [] }) {
    this.id          = id;
    this.label       = label;
    this.sensitivity = sensitivity;
    this.facts       = facts;
    this.behaviors   = behaviors;
    this.beliefs     = beliefs;
    this.resistance  = sensitivity;
  }

  /** True for boxes holding personal content (scenario/behavior boxes are not guarded). */
  isPersonal() {
    return this.sensitivity > 0;
  }

  /** Shift resistance by delta, clamped to [0, 1]. */
  adjustResistance(delta) {
    this.resistance = Math.max(0, Math.min(1, this.resistance + delta));
  }
}
