import { Graphics, Container, Text } from 'pixi.js';

export default class SkeletonRatRenderer {
  constructor() {
    this.container = new Container();
    this._sprites = new Map();
    this._pool = [];
  }

  sync(skeletonRats) {
    const t = Date.now() / 1000;
    const activeRats = new Set();

    for (const rat of skeletonRats) {
      if (!rat.alive) continue;

      activeRats.add(rat);
      const sprite = this._getSprite(rat);
      const scaleX = rat.vx < 0 ? -1 : 1;

      // Shake if scared
      const shakeX = rat.scared ? Math.sin(t * 30) * 1.5 : 0;
      sprite.container.scale.x = scaleX;
      sprite.container.position.set(rat.x + shakeX, rat.y);
      sprite.alert.visible = rat.scared;
      sprite.alert.scale.x = scaleX;

      this._drawTail(sprite.tail, t);
      this._drawHp(sprite.hpFill, rat);
    }

    this._releaseInactiveSprites(activeRats);
  }

  _getSprite(rat) {
    let sprite = this._sprites.get(rat);
    if (!sprite) {
      sprite = this._pool.pop() || this._createSprite();
      sprite.container.visible = true;
      this.container.addChild(sprite.container);
      this._sprites.set(rat, sprite);
    }
    return sprite;
  }

  _createSprite() {
    const c = new Container();
    const tail = new Graphics();
    const body = new Graphics();
    const hpBg = new Graphics();
    const hpFill = new Graphics();
    const alert = new Text({
      text: '!',
      style: { fontFamily: 'Nunito', fontSize: 10, fontWeight: 'bold', fill: 'rgba(255,100,100,0.5)' }
    });

    this._drawBody(body);
    hpBg.rect(-8, -14, 16, 3).fill({ color: '#000000', alpha: 0.5 });
    alert.anchor.set(0.5, 1);
    alert.position.set(0, -18);
    alert.visible = false;

    c.addChild(tail);
    c.addChild(body);
    c.addChild(hpBg);
    c.addChild(hpFill);
    c.addChild(alert);

    return { container: c, tail, hpFill, alert };
  }

  _drawBody(g) {
    g.clear();
    // Body (bone white)
    g.ellipse(0, 0, 10, 6).fill('#d4c9b0');
    // Rib lines
    g.setStrokeStyle({ width: 0.8, color: '#8a7a60' });
    g.moveTo(-4, -2).lineTo(-4, 3).stroke();
    g.moveTo(-1, -3).lineTo(-1, 3).stroke();
    g.moveTo(2, -2).lineTo(2, 3).stroke();

    // Head (skull-like)
    g.ellipse(8, -1, 6, 5).fill('#e0d5c0');
    // Hollow eye sockets
    g.circle(7, -3, 2.5).fill('#2a1a1a');
    g.circle(11, -3, 2.5).fill('#2a1a1a');
    // Eye glints
    g.circle(7.5, -3, 0.8).fill('#ff4444');
    g.circle(11.5, -3, 0.8).fill('#ff4444');

    // Ears (tattered)
    g.poly([5, -6, 4, -11, 7, -7]).fill('#c0b090');
    g.poly([10, -6, 12, -11, 12, -7]).fill('#c0b090');

    // Nose
    g.circle(13, -1, 1).fill('#5a4a3a');

    // Legs (bony)
    g.rect(-5, 4, 2, 5).fill('#c0b090');
    g.rect(3, 4, 2, 5).fill('#c0b090');
  }

  _drawTail(g, t) {
    g.clear();
    g.setStrokeStyle({ width: 1.5, color: '#b0a080' });
    g.moveTo(-10, 0)
      .quadraticCurveTo(-16, -5 + Math.sin(t * 8) * 3, -20, -2 + Math.sin(t * 6) * 2)
      .stroke();
    // Tail segments
    g.circle(-13, -3 + Math.sin(t * 7) * 1.5, 1).fill('#b0a080');
    g.circle(-17, -2 + Math.sin(t * 6) * 1.5, 0.8).fill('#b0a080');
  }

  _drawHp(g, rat) {
    const hpPct = Math.max(0, Math.min(1, rat.hp / rat.maxHp));
    const hpColor = hpPct > 0.5 ? '#44ff44' : hpPct > 0.25 ? '#ffaa00' : '#ff4444';

    g.clear();
    g.rect(-8, -14, 16 * hpPct, 3).fill(hpColor);
  }

  _releaseInactiveSprites(activeRats) {
    for (const [rat, sprite] of this._sprites) {
      if (activeRats.has(rat)) continue;
      this._sprites.delete(rat);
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
