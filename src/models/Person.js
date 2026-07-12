/**
 * A Person is a persistent mind: identity, base speaking rules,
 * and a set of Boxes holding the compartments of their life.
 */
export class Person {
  constructor({ name, age, gender, baseRules = [], boxes = [] }) {
    this.name      = name;
    this.age       = age;
    this.gender    = gender;
    this.baseRules = baseRules;
    this.boxes     = boxes;
  }

  /** e.g. "Cloud, a 10-year-old boy" */
  describe() {
    return `${this.name}, a ${this.age}-year-old ${this.gender}`;
  }

  getBox(id) {
    return this.boxes.find(b => b.id === id) ?? null;
  }

  /** Boxes whose resistance is worth showing/updating. */
  personalBoxes() {
    return this.boxes.filter(b => b.isPersonal());
  }

  /**
   * Apply a judged interaction to the live resistance of the personal boxes.
   *
   * @param {{ tone: number, selfDisclosure: boolean, topics: string[] }} judgment
   *   tone: -1 (aggressive/rude) .. 1 (kind/patient/compassionate)
   *   selfDisclosure: the speaker shared something personal or a similar thought
   *   topics: ids of the boxes the message relates to
   */
  applyInteraction({ tone = 0, selfDisclosure = false, topics = [] }) {
    const RATE             = 0.08; // base resistance shift for a fully kind/rude message
    const TOPIC_MULT       = 2;    // messages touching a box move that box harder
    const DISCLOSURE_BONUS = 0.04; // opening up yourself invites the other to open up
    const CLOSE_MULT       = 1.8;  // trust breaks faster than it builds

    for (const box of this.personalBoxes()) {
      let opening = tone * RATE * (topics.includes(box.id) ? TOPIC_MULT : 1);
      if (selfDisclosure && tone >= 0) opening += DISCLOSURE_BONUS;
      if (opening > 0) opening *= 1 - 0.5 * box.sensitivity; // intimate boxes open slowly
      if (tone < 0)    opening *= CLOSE_MULT;
      box.adjustResistance(-opening);
    }
  }
}
