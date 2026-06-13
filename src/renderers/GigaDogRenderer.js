import { Graphics, Container, Text } from 'pixi.js';

export default class GigaDogRenderer {
  constructor() {
    this.container = new Container();
    this._laserGraphics = new Graphics();
    this._bodyGraphics = new Graphics();
    this._nameShadow = new Text({
      text: 'GIGA DOG',
      style: { fontFamily: 'Nunito', fontSize: 13, fontWeight: 'bold', fill: 'rgba(0,0,0,0.5)' }
    });
    this._nameText = new Text({
      text: 'GIGA DOG',
      style: { fontFamily: 'Nunito', fontSize: 13, fontWeight: 'bold', fill: '#ffd700' }
    });
    this._lifeGraphics = new Graphics();

    this._nameShadow.anchor.set(0.5, 0);
    this._nameText.anchor.set(0.5, 0);

    this.container.addChild(this._laserGraphics);
    this.container.addChild(this._bodyGraphics);
    this.container.addChild(this._nameShadow);
    this.container.addChild(this._nameText);
    this.container.addChild(this._lifeGraphics);
  }

  sync(dog) {
    if (!dog) {
      this.container.visible = false;
      this._laserGraphics.clear();
      this._bodyGraphics.clear();
      this._lifeGraphics.clear();
      return;
    }

    const t = Date.now() / 1000;
    const x = dog.x, y = dog.y;
    const alpha = dog.life < 60 ? dog.life / 60 : 1;
    const lifePct = Math.max(0, Math.min(1, dog.life / dog.maxLife));

    this.container.visible = true;

    // Laser beams (drawn behind body)
    this._laserGraphics.clear();
    this._laserGraphics.alpha = 1;
    if (dog.laserTarget && dog.laserCooldown > 4) {
      const eye1x = x + 18 * dog.facing, eye1y = y - 12;
      const eye2x = x + 26 * dog.facing, eye2y = y - 12;
      const tx = dog.laserTarget.x, ty = dog.laserTarget.y;
      this._laserGraphics.alpha = alpha * ((dog.laserCooldown - 4) / 8);

      // Outer glow
      this._laserGraphics.setStrokeStyle({ width: 14, color: 'rgba(255, 0, 0, 0.2)' });
      this._laserGraphics.moveTo(eye1x, eye1y).lineTo(tx, ty).stroke();
      this._laserGraphics.moveTo(eye2x, eye2y).lineTo(tx, ty).stroke();

      // Mid beam
      this._laserGraphics.setStrokeStyle({ width: 4, color: '#ff0000' });
      this._laserGraphics.moveTo(eye1x, eye1y).lineTo(tx, ty).stroke();
      this._laserGraphics.moveTo(eye2x, eye2y).lineTo(tx, ty).stroke();

      // White-hot core
      this._laserGraphics.setStrokeStyle({ width: 1.5, color: '#fff' });
      this._laserGraphics.moveTo(eye1x, eye1y).lineTo(tx, ty).stroke();
      this._laserGraphics.moveTo(eye2x, eye2y).lineTo(tx, ty).stroke();

      // Impact burst
      this._laserGraphics.circle(tx, ty, 6 + Math.random() * 4).fill('#fff');
    }

    // Dog body
    const g = this._bodyGraphics;
    g.clear();
    g.position.set(x, y);
    g.alpha = alpha;
    g.scale.x = dog.facing < 0 ? -1 : 1;

    // Shadow
    g.ellipse(0, 20, 35, 10).fill({ color: '#000000', alpha: 0.3 });

    // Tail
    g.setStrokeStyle({ width: 6, color: '#c8a040', cap: 'round' });
    const tailWag = Math.sin(t * 6) * 12;
    g.moveTo(-25, -5).quadraticCurveTo(-40, -25 + tailWag, -35, -35 + tailWag).stroke();

    // Body
    g.ellipse(0, 0, 30, 18).fill('#c8a040');
    // Belly
    g.ellipse(0, 4, 20, 10).fill('#e0c060');

    // Head
    g.circle(22, -10, 16).fill('#c8a040');
    // Floppy ears
    g.ellipse(14, -22, 8, 5).fill('#a08030');
    g.ellipse(28, -22, 8, 5).fill('#a08030');
    // Snout
    g.ellipse(32, -6, 8, 6).fill('#e0c060');
    // Nose
    g.ellipse(38, -7, 3, 2.5).fill('#333');

    // Laser eyes with glow
    const eyeGlow = 0.5 + Math.sin(t * 10) * 0.5;
    g.circle(18, -12, 5).fill({ color: '#ff0000', alpha: 0.3 + eyeGlow * 0.2 });
    g.circle(26, -12, 5).fill({ color: '#ff0000', alpha: 0.3 + eyeGlow * 0.2 });
    g.circle(18, -12, 3.5).fill('#ff0000');
    g.circle(26, -12, 3.5).fill('#ff0000');
    g.circle(18, -12, 1.5).fill('#ff6666');
    g.circle(26, -12, 1.5).fill('#ff6666');

    // Legs
    const legAnim = Math.sin(t * 8) * 3;
    g.rect(-12, 12, 8, 10 + legAnim).fill('#c8a040');
    g.rect(6, 12, 8, 10 - legAnim).fill('#c8a040');
    // Paws
    g.ellipse(-8, 22 + legAnim, 5, 3).fill('#e0c060');
    g.ellipse(10, 22 - legAnim, 5, 3).fill('#e0c060');

    // Power aura
    const auraAlpha = 0.2 + Math.sin(t * 4) * 0.1;
    g.setStrokeStyle({ width: 2, color: `rgba(255, 200, 50, ${auraAlpha})` });
    g.ellipse(0, 0, 40 + Math.sin(t * 3) * 3, 28 + Math.sin(t * 3) * 3).stroke();

    // Name tag (not mirrored)
    this._nameShadow.visible = true;
    this._nameText.visible = true;
    this._nameShadow.alpha = alpha;
    this._nameText.alpha = alpha;
    this._nameShadow.position.set(x, y + 35);
    this._nameText.position.set(x - 1, y + 34);

    // Life bar
    this._lifeGraphics.clear();
    this._lifeGraphics.alpha = alpha;
    this._lifeGraphics.rect(x - 30, y + 38, 60, 5).fill({ color: '#000000', alpha: 0.5 });
    this._lifeGraphics.rect(x - 30, y + 38, 60 * lifePct, 5).fill(lifePct > 0.3 ? '#ffd700' : '#ff4444');
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
