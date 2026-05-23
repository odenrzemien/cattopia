import { Graphics, Container } from 'pixi.js';

export default class KittenRenderer {
  constructor() {
    this.container = new Container();
  }

  sync(kittens) {
    const t = Date.now() / 1000;
    this.container.removeChildren();

    for (const kitten of kittens) {
      if (kitten.life <= 0) continue;

      const alpha = kitten.life < 60 ? kitten.life / 60 : 1;
      const bobY = Math.sin(t * 6 + kitten.x) * 2;
      const bodyColor = kitten.color === 'white' ? '#f0e8f5' : '#ff9a3c';

      const g = new Graphics();
      g.position.set(kitten.x, kitten.y + bobY);
      g.alpha = alpha;
      if (kitten.facing < 0) g.scale.x = -1;

      // Tiny tail
      g.setStrokeStyle({ width: 2, color: bodyColor, cap: 'round' });
      const tailWag = Math.sin(t * 8 + kitten.x) * 6;
      g.moveTo(-10, -2).quadraticCurveTo(-16, -12 + tailWag, -12, -18 + tailWag).stroke();

      // Tiny body
      g.ellipse(0, 0, 10, 7).fill(bodyColor);
      // Tiny head
      g.circle(8, -5, 7).fill(bodyColor);
      // Ears
      g.poly([4, -11, 3, -17, 8, -12]).fill(bodyColor);
      g.poly([11, -11, 13, -17, 13, -11]).fill(bodyColor);
      // Inner ears
      g.poly([5, -12, 4, -15, 7, -12]).fill('#ffb0c0');

      // Big cute eyes
      g.circle(7, -6, 2).fill('#2a2a4a');
      g.circle(11, -6, 2).fill('#2a2a4a');
      // Eye shine
      g.circle(7.5, -6.5, 0.8).fill('#fff');
      g.circle(11.5, -6.5, 0.8).fill('#fff');

      // Tiny nose
      g.circle(14, -4, 1).fill('#ffb0c0');

      // Crown sparkle
      const sparkleAlpha = 0.4 + Math.sin(t * 5 + kitten.x) * 0.3;
      g.circle(8, -14 + Math.sin(t * 3) * 2, 2)
        .fill({ color: 'hsl(45, 100%, 60%)', alpha: sparkleAlpha });

      // Tiny legs
      const legAnim = Math.sin(t * 10 + kitten.x) * 2;
      g.rect(-4, 5, 3, 5 + legAnim).fill(bodyColor);
      g.rect(3, 5, 3, 5 - legAnim).fill(bodyColor);

      this.container.addChild(g);
    }
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
