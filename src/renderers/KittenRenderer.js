import { Graphics, Container } from 'pixi.js';

export default class KittenRenderer {
  constructor() {
    this.container = new Container();
    this._sprites = new Map();
    this._pool = [];
  }

  sync(kittens) {
    const t = Date.now() / 1000;
    const activeKittens = new Set();

    for (const kitten of kittens) {
      if (kitten.life <= 0) continue;

      activeKittens.add(kitten);
      const sprite = this._getSprite(kitten);
      const alpha = kitten.life < 60 ? kitten.life / 60 : 1;
      const bobY = Math.sin(t * 6 + kitten.x) * 2;

      sprite.graphics.position.set(kitten.x, kitten.y + bobY);
      sprite.graphics.alpha = alpha;
      sprite.graphics.scale.x = kitten.facing < 0 ? -1 : 1;
      this._drawKitten(sprite.graphics, kitten, t);
    }

    this._releaseInactiveSprites(activeKittens);
  }

  _getSprite(kitten) {
    let sprite = this._sprites.get(kitten);
    if (!sprite) {
      sprite = this._pool.pop() || this._createSprite();
      sprite.graphics.visible = true;
      this.container.addChild(sprite.graphics);
      this._sprites.set(kitten, sprite);
    }
    return sprite;
  }

  _createSprite() {
    return { graphics: new Graphics() };
  }

  _drawKitten(g, kitten, t) {
    const bodyColor = kitten.color === 'white' ? '#f0e8f5' : '#ff9a3c';
    g.clear();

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
  }

  _releaseInactiveSprites(activeKittens) {
    for (const [kitten, sprite] of this._sprites) {
      if (activeKittens.has(kitten)) continue;
      this._sprites.delete(kitten);
      sprite.graphics.visible = false;
      this.container.removeChild(sprite.graphics);
      this._pool.push(sprite);
    }
  }

  destroy() {
    for (const sprite of this._pool) {
      sprite.graphics.destroy();
    }
    this._pool = [];
    this._sprites.clear();
    this.container.destroy({ children: true });
  }
}
