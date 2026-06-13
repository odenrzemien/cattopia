import { Graphics, Container } from 'pixi.js';

export default class ZombieMinionRenderer {
  constructor() {
    this.container = new Container();
    this._sprites = new Map();
    this._pool = [];
  }

  sync(minions) {
    const t = Date.now() / 1000;
    const activeMinions = new Set();

    for (const minion of minions) {
      if (!minion.alive) continue;

      activeMinions.add(minion);
      const sprite = this._getSprite(minion);
      sprite.container.position.set(minion.x, minion.y);
      sprite.body.scale.x = minion.facing < 0 ? -1 : 1;

      this._drawBody(sprite.bodyGraphics, t);
      this._drawHp(sprite.hpGraphics, minion);
    }

    this._releaseInactiveSprites(activeMinions);
  }

  _getSprite(minion) {
    let sprite = this._sprites.get(minion);
    if (!sprite) {
      sprite = this._pool.pop() || this._createSprite();
      sprite.container.visible = true;
      this.container.addChild(sprite.container);
      this._sprites.set(minion, sprite);
    }
    return sprite;
  }

  _createSprite() {
    const c = new Container();
    const body = new Container();
    const bodyGraphics = new Graphics();
    const hpGraphics = new Graphics();

    body.addChild(bodyGraphics);
    c.addChild(body);
    c.addChild(hpGraphics);

    return { container: c, body, bodyGraphics, hpGraphics };
  }

  _drawBody(g, t) {
    g.clear();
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
  }

  _drawHp(g, minion) {
    const hpPct = Math.max(0, Math.min(1, minion.hp / minion.maxHp));
    g.clear();
    if (hpPct >= 1) return;
    // HP bar is on the root container so it is not flipped with the body.
    g.rect(-10, -22, 20, 3).fill({ color: '#000000', alpha: 0.5 });
    g.rect(-10, -22, 20 * hpPct, 3).fill('#4f4');
  }

  _releaseInactiveSprites(activeMinions) {
    for (const [minion, sprite] of this._sprites) {
      if (activeMinions.has(minion)) continue;
      this._sprites.delete(minion);
      sprite.container.visible = false;
      this.container.removeChild(sprite.container);
      this._pool.push(sprite);
    }
  }

  destroy() {
    for (const sprite of this._pool) {
      sprite.container.destroy({ children: true });
    }
    this._pool = [];
    this._sprites.clear();
    this.container.destroy({ children: true });
  }
}
