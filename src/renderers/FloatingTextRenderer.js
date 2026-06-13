import { Text, Container } from 'pixi.js';

export default class FloatingTextRenderer {
  constructor() {
    this.container = new Container();
    this._texts = new Map();
    this._pool = [];
  }

  sync(floatingTexts) {
    const activeTexts = new Set();

    for (const ft of floatingTexts) {
      activeTexts.add(ft);
      const text = this._getText(ft);
      text.anchor.set(0.5, 0.5);
      text.position.set(ft.x, ft.y);
      text.alpha = Math.min(1, ft.life);
    }

    this._releaseInactiveTexts(activeTexts);
  }

  _getText(floatingText) {
    let text = this._texts.get(floatingText);
    if (!text) {
      text = this._pool.pop() || this._createText();
      text.text = floatingText.text;
      text.style.fill = floatingText.color;
      text.visible = true;
      this.container.addChild(text);
      this._texts.set(floatingText, text);
    }
    return text;
  }

  _createText() {
    return new Text({
      text: '',
      style: {
        fontFamily: 'Fredoka One',
        fontSize: 16,
        fontWeight: 'bold',
        fill: '#ffffff',
        dropShadow: {
          color: '#000000',
          blur: 4,
          distance: 0
        }
      }
    });
  }

  _releaseInactiveTexts(activeTexts) {
    for (const [floatingText, text] of this._texts) {
      if (activeTexts.has(floatingText)) continue;
      this._texts.delete(floatingText);
      text.visible = false;
      this.container.removeChild(text);
      this._pool.push(text);
    }
  }

  destroy() {
    for (const text of this._pool) {
      text.destroy();
    }
    this._pool = [];
    this._texts.clear();
    this.container.destroy({ children: true });
  }
}
