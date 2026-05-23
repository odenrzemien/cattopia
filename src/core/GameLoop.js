import { FIXED_TIMESTEP } from '../constants.js';

export default class GameLoop {
  constructor(app) {
    this.app = app;
    this.accumulator = 0;
    this._updateFn = null;
    this._bound = this._tick.bind(this);
  }

  onUpdate(fn) {
    this._updateFn = fn;
  }

  start() {
    this.app.ticker.add(this._bound);
  }

  stop() {
    this.app.ticker.remove(this._bound);
  }

  _tick(ticker) {
    const deltaMs = ticker.deltaMS;
    this.accumulator += Math.min(deltaMs, 200);

    while (this.accumulator >= FIXED_TIMESTEP) {
      if (this._updateFn) this._updateFn();
      this.accumulator -= FIXED_TIMESTEP;
    }
  }
}
