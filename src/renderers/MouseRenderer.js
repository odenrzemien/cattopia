import { Graphics, Container, Text } from 'pixi.js';

export default class MouseRenderer {
  constructor() {
    this.container = new Container();
  }

  sync(mice) {
    const t = Date.now() / 1000;

    // Rebuild each frame (mice come and go frequently)
    this.container.removeChildren();

    for (const mouse of mice) {
      if (!mouse.alive) continue;

      const g = new Graphics();
      const scaleX = mouse.vx < 0 ? -1 : 1;
      g.scale.x = scaleX;
      g.position.set(mouse.x, mouse.y);

      // Body
      g.ellipse(0, 0, 8, 5).fill('#888');
      // Head
      g.ellipse(7, -1, 5, 4).fill('#888');
      // Ears
      g.circle(5, -5, 3).fill('#ffb0c0');
      g.circle(9, -5, 3).fill('#ffb0c0');
      // Eye
      g.circle(9, -2, 1.5).fill('#111');
      // Tail
      g.setStrokeStyle({ width: 1.5, color: '#aa8888' });
      g.moveTo(-8, 0).quadraticCurveTo(-14, -6 + Math.sin(t * 8) * 3, -18, -2 + Math.sin(t * 6) * 2).stroke();

      // Scared indicator
      if (mouse.scared) {
        const txt = new Text({
          text: '!',
          style: { fontFamily: 'Nunito', fontSize: 10, fontWeight: 'bold', fill: 'rgba(255,255,0,0.3)' }
        });
        txt.anchor.set(0.5, 1);
        txt.position.set(0, -12);
        txt.scale.x = scaleX; // un-mirror text
        g.addChild(txt);
      }

      this.container.addChild(g);
    }
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
