import { gameState } from '../state/GameState.js';

export default class GigaDogHud {
  constructor() {
    this._el = document.getElementById('giga-dog-hud');
  }

  update() {
    if (!this._el) return;
    if (gameState.gigaDogUsed) {
      this._el.innerHTML = '<span class="giga-key">SPACE</span> Giga Dog Summoned';
      this._el.classList.add('used');
    }
  }
}
