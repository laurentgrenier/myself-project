import { SQ, PROMPT_H, BUBBLE_TTL } from '../config.js';

const instances = [];
let _be    = null; // the character the user IS
let _speak = null; // the character the user speaks TO

let ctxMenu   = null;
let ctxTarget = null;

// ── Public API ────────────────────────────────────────────────────────────────

export function initCharacters(charDefs) {
  charDefs.forEach(({ person, color, startX, startY }) => {
    const inst = _makeInstance(person, color, startX, startY);
    instances.push(inst);
    document.body.appendChild(inst.el);
    document.body.appendChild(inst.bubbleEl);
  });

  if (instances[0]) setBe(instances[0]);
  if (instances[1]) setSpeak(instances[1]);

  _initContextMenu();

  window.addEventListener('resize', () => {
    instances.forEach(inst => {
      inst.x = _clamp(inst.x, 0, window.innerWidth  - SQ);
      inst.y = _clamp(inst.y, 0, window.innerHeight - PROMPT_H - SQ);
      inst.applyPos();
    });
  });
}

export function getBe()    { return _be; }
export function getSpeak() { return _speak; }

export function setBe(inst) {
  _be?.el.classList.remove('is-be');
  _be = inst;
  inst.el.classList.add('is-be');
}

export function setSpeak(inst) {
  _speak?.el.classList.remove('is-speak');
  _speak = inst;
  inst.el.classList.add('is-speak');
}

export function moveActive(dx, dy) {
  _be?.move(dx, dy);
}

export function detectMove(text) {
  if (!_be) return false;
  const t = text.toLowerCase();
  const n = parseInt((t.match(/(\d+)/) || [])[1] || '100', 10);
  if (/\b(left|gauche|links|izquierda)\b/.test(t))  { _be.move(-n, 0);  return true; }
  if (/\b(right|droite|rechts|derecha)\b/.test(t))  { _be.move( n, 0);  return true; }
  if (/\b(up|haut|oben|arriba)\b/.test(t))           { _be.move(0, -n); return true; }
  if (/\b(down|bas|unten|abajo)\b/.test(t))          { _be.move(0,  n); return true; }
  if (/\bcenter|centre|milieu\b/.test(t)) {
    _be.moveTo(window.innerWidth / 2 - SQ / 2, (window.innerHeight - PROMPT_H) / 2 - SQ / 2);
    return true;
  }
  return false;
}

// ── Instance factory ──────────────────────────────────────────────────────────

function _makeInstance(person, color, x, y) {
  // Square element
  const el = document.createElement('div');
  el.className = 'char-square';
  el.style.background = color;

  // Name label (child of square, positioned below)
  const lbl = document.createElement('span');
  lbl.className = 'char-label';
  lbl.textContent = person.name;
  el.appendChild(lbl);

  // Bubble element (sibling in body)
  const bubbleEl = document.createElement('div');
  bubbleEl.className = 'bubble';

  // Resistance badges — one per personal box, ringed around the square.
  // Children of the square so they follow it for free.
  const badges = person.personalBoxes().map((box, i, arr) => {
    const badge = document.createElement('span');
    badge.className = 'box-badge';
    const angle = (-90 + i * 360 / arr.length) * Math.PI / 180;
    const R = 46; // ring radius from square center (square is SQ×SQ)
    badge.style.left = (SQ / 2 + R * Math.cos(angle)) + 'px';
    badge.style.top  = (SQ / 2 + R * Math.sin(angle)) + 'px';
    el.appendChild(badge);
    return { box, badge };
  });

  let bTimer = null;

  const inst = {
    person, color, el, bubbleEl, x, y,

    applyPos() {
      this.el.style.left = this.x + 'px';
      this.el.style.top  = this.y + 'px';
      this.repositionBubble();
    },

    move(dx, dy) {
      this.x = _clamp(this.x + dx, 0, window.innerWidth  - SQ);
      this.y = _clamp(this.y + dy, 0, window.innerHeight - PROMPT_H - SQ);
      this.applyPos();
    },

    moveTo(tx, ty) {
      this.x = _clamp(tx, 0, window.innerWidth  - SQ);
      this.y = _clamp(ty, 0, window.innerHeight - PROMPT_H - SQ);
      this.applyPos();
    },

    repositionBubble() {
      const bh = this.bubbleEl.offsetHeight || 36;
      this.bubbleEl.style.left = this.x + 'px';
      this.bubbleEl.style.top  = (this.y - bh - 14) + 'px';
    },

    showBubble(text, thinking = false) {
      this.bubbleEl.innerHTML = thinking
        ? '<span class="dots">thinking</span>'
        : _esc(text);
      this.bubbleEl.classList.add('visible');
      this.repositionBubble();
      if (!thinking) {
        if (bTimer) clearTimeout(bTimer);
        bTimer = setTimeout(() => this.bubbleEl.classList.remove('visible'), BUBBLE_TTL);
      }
    },

    hideBubble() {
      if (bTimer) clearTimeout(bTimer);
      this.bubbleEl.classList.remove('visible');
    },

    updateBadges() {
      for (const { box, badge } of badges) {
        badge.textContent = `${box.id} ${box.resistance.toFixed(2)}`;
        // green (0, open) → red (1, closed)
        badge.style.background = `hsl(${(1 - box.resistance) * 120}, 65%, 42%)`;
      }
    },
  };

  inst.applyPos();
  inst.updateBadges();

  // Right-click → context menu
  el.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    ctxTarget = inst;
    _showCtxMenu(e.clientX, e.clientY);
  });

  return inst;
}

// ── Context menu ──────────────────────────────────────────────────────────────

function _initContextMenu() {
  ctxMenu = document.createElement('div');
  ctxMenu.id = 'ctx-menu';
  ctxMenu.innerHTML = `
    <div class="ctx-item" data-action="be">Be</div>
    <div class="ctx-item" data-action="speak">Speak</div>
  `;
  document.body.appendChild(ctxMenu);

  ctxMenu.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (!action || !ctxTarget) return;
    if (action === 'be')    setBe(ctxTarget);
    if (action === 'speak') setSpeak(ctxTarget);
    _hideCtxMenu();
  });

  document.addEventListener('click',   _hideCtxMenu);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') _hideCtxMenu(); });
}

function _showCtxMenu(x, y) {
  ctxMenu.style.left    = x + 'px';
  ctxMenu.style.top     = y + 'px';
  ctxMenu.style.display = 'block';

  requestAnimationFrame(() => {
    const r = ctxMenu.getBoundingClientRect();
    if (r.right  > window.innerWidth)  ctxMenu.style.left = (x - r.width)  + 'px';
    if (r.bottom > window.innerHeight) ctxMenu.style.top  = (y - r.height) + 'px';
  });
}

function _hideCtxMenu() {
  if (ctxMenu) ctxMenu.style.display = 'none';
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function _clamp(v, mn, mx) { return Math.max(mn, Math.min(mx, v)); }

function _esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
