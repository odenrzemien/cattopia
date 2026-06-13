import { Graphics, Container, Text } from 'pixi.js';

export default class MouseRenderer {
  constructor() {
    this.container = new Container();
    this._sprites = new Map();
    this._pool = [];
  }

  sync(mice) {
    const t = Date.now() / 1000;
    const activeMice = new Set();

    for (const mouse of mice) {
      if (!mouse.alive) continue;

      activeMice.add(mouse);
      const sprite = this._getSprite(mouse);
      const scaleX = mouse.vx < 0 ? -1 : 1;

      sprite.container.scale.x = scaleX;
      sprite.container.position.set(mouse.x, mouse.y);
      sprite.alert.visible = mouse.scared;
      sprite.alert.scale.x = scaleX; // un-mirror text inside the flipped container

      this._drawTail(sprite.tail, t);
    }

    this._releaseInactiveSprites(activeMice);
  }

  _getSprite(mouse) {
    let sprite = this._sprites.get(mouse);
    if (!sprite) {
      sprite = this._pool.pop() || this._createSprite();
      sprite.container.visible = true;
      this.container.addChild(sprite.container);
      this._sprites.set(mouse, sprite);
    }
    return sprite;
  }

  _createSprite() {
    const c = new Container();
    const tail = new Graphics();
    const body = new Graphics();
    const alert = new Text({
      text: '!',
      style: { fontFamily: 'Nunito', fontSize: 10, fontWeight: 'bold', fill: 'rgba(255,255,0,0.3)' }
    });

    this._drawBody(body);
    alert.anchor.set(0.5, 1);
    alert.position.set(0, -12);
    alert.visible = false;

    c.addChild(tail);
    c.addChild(body);
    c.addChild(alert);

    return { container: c, tail, alert };
  }

  _drawBody(g) {
    g.clear();
    // Body
    g.ellipse(0, 0, 8, 5).fill('#888');
    // Head
    g.ellipse(7, -1, 5, 4).fill('#888');
    // Ears
    g.circle(5, -5, 3).fill('#ffb0c0');
    g.circle(9, -5, 3).fill('#ffb0c0');
    // Eye
    g.circle(9, -2, 1.5).fill('#111');
  }

  _drawTail(g, t) {
    g.clear();
    g.setStrokeStyle({ width: 1.5, color: '#aa8888' });
    g.moveTo(-8, 0)
      .quadraticCurveTo(-14, -6 + Math.sin(t * 8) * 3, -18, -2 + Math.sin(t * 6) * 2)
      .stroke();
  }

  _releaseInactiveSprites(activeMice) {
    for (const [mouse, sprite] of this._sprites) {
      if (activeMice.has(mouse)) continue;
      this._sprites.delete(mouse);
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
