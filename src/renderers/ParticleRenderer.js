import { Graphics, Container } from 'pixi.js';

export default class ParticleRenderer {
  constructor() {
    this.container = new Container();
    this.graphics = new Graphics();
    this.container.addChild(this.graphics);
  }

  sync(particles) {
    this.graphics.clear();

    for (const p of particles) {
      this.graphics.circle(p.x, p.y, p.size * p.life)
        .fill({ color: p.color, alpha: p.life });
    }
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
