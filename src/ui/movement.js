import { STEP }        from '../config.js';
import { moveActive }  from './characterManager.js';

export function initMovement() {
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    switch (e.key) {
      case 'ArrowUp':    moveActive(0, -STEP); e.preventDefault(); break;
      case 'ArrowDown':  moveActive(0,  STEP); e.preventDefault(); break;
      case 'ArrowLeft':  moveActive(-STEP, 0); e.preventDefault(); break;
      case 'ArrowRight': moveActive( STEP, 0); e.preventDefault(); break;
    }
  });
}
