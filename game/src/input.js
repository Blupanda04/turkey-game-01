// Keyboard and mouse input for Gobble Dash. Jump on Space / ArrowUp / W,
// slide on ArrowDown / S, pause on P, mute on M, confirm on Enter or click.
// The game asks this module what happened since the last frame; it never
// reads the DOM itself.

export class Input {
  constructor(canvas, onAction) {
    this.onAction = onAction;
    this.pressed = new Set();
    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.repeat) return;
      this.pressed.add(e.code);
      this._dispatch(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.pressed.delete(e.code);
    });
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.onAction('click', { x: e.offsetX, y: e.offsetY });
    });
    canvas.addEventListener('pointermove', (e) => {
      this.onAction('move', { x: e.offsetX, y: e.offsetY });
    });
  }

  _dispatch(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      this.onAction('jump');
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      this.onAction('slide');
    } else if (code === 'Enter' || code === 'NumpadEnter') {
      this.onAction('confirm');
    } else if (code === 'KeyP' || code === 'Escape') {
      this.onAction('pause');
    } else if (code === 'KeyM') {
      this.onAction('mute');
    } else if (code === 'KeyR') {
      this.onAction('restart');
    }
  }
}
