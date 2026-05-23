import { Text, Container } from 'pixi.js';

export default class FloatingTextRenderer {
  constructor() {
    this.container = new Container();
  }

  sync(floatingTexts) {
    this.container.removeChildren();

    for (const ft of floatingTexts) {
      const text = new Text({
        text: ft.text,
        style: {
          fontFamily: 'Fredoka One',
          fontSize: 16,
          fontWeight: 'bold',
          fill: ft.color,
          dropShadow: {
            color: '#000000',
            blur: 4,
            distance: 0
          }
        }
      });
      text.anchor.set(0.5, 0.5);
      text.position.set(ft.x, ft.y);
      text.alpha = Math.min(1, ft.life);
      this.container.addChild(text);
    }
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
