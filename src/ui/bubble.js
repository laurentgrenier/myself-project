import { BUBBLE_TTL } from '../config.js';
import { state }      from './state.js';

let el;
let timer = null;

export function initBubble(bubbleEl) {
  el = bubbleEl;
}

export function repositionBubble() {
  const bh = el.offsetHeight || 36;
  el.style.left = state.x + 'px';
  el.style.top  = (state.y - bh - 14) + 'px';
}

export function showBubble(text, thinking = false) {
  el.innerHTML = thinking
    ? '<span class="dots">thinking</span>'
    : _escape(text);
  el.classList.add('visible');
  repositionBubble();

  if (!thinking) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove('visible'), BUBBLE_TTL);
  }
}

export function hideBubble() {
  el.classList.remove('visible');
}

function _escape(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
