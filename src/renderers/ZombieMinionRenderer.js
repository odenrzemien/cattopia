import { Graphics, Container } from 'pixi.js';

export default class ZombieMinionRenderer {
  constructor() {
    this.container = new Container();
  }

  sync(minions) {
    const t = Date.now() / 1000;
    this.container.removeChildren();

    for (const minion of minions) {
      if (!minion.alive) continue;

      const g = new Graphics();
      g.position.set(minion.x, minion.y);
      if (minion.facing < 0) g.scale.x = -1;

      // Small green body
      g.rect(-5, -8, 10, 14).fill('#3a7a40');
      // Head
      g.circle(0, -12, 6).fill('#3a7a40');
      // Dead eyes
      g.rect(-3, -14, 2, 2).fill('#111');
      g.rect(1, -14, 2, 2).fill('#111');
      // Arms out
      g.rect(5, -6, 8, 3).fill('#3a7a40');
      // Fire flicker
      const fireAlpha = 0.5 + Math.random() * 0.3;
      g.circle(0, -18 - Math.random() * 3, 3 + Math.random() * 2)
        .fill({ color: `rgb(255, ${100 + Math.random() * 100 | 0}, 0)`, alpha: fireAlpha });

      this.container.addChild(g);

      // HP bar (separate graphics so it's not flipped)
      const hpPct = minion.hp / 15;
      if (hpPct < 1) {
        const hpG = new Graphics();
        hpG.rect(minion.x - 10, minion.y - 22, 20, 3).fill({ color: '#000000', alpha: 0.5 });
        hpG.rect(minion.x - 10, minion.y - 22, 20 * hpPct, 3).fill('#4f4');
        this.container.addChild(hpG);
      }
    }
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
