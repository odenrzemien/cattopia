import { Graphics, Container, Text } from 'pixi.js';

export default class GigaDogRenderer {
  constructor() {
    this.container = new Container();
  }

  sync(dog) {
    this.container.removeChildren();
    if (!dog) return;

    const t = Date.now() / 1000;
    const x = dog.x, y = dog.y;
    const alpha = dog.life < 60 ? dog.life / 60 : 1;

    // Laser beams (drawn behind body)
    if (dog.laserTarget && dog.laserCooldown > 4) {
      const laserG = new Graphics();
      laserG.alpha = alpha * ((dog.laserCooldown - 4) / 8);

      const eye1x = x + 18 * dog.facing, eye1y = y - 12;
      const eye2x = x + 26 * dog.facing, eye2y = y - 12;
      const tx = dog.laserTarget.x, ty = dog.laserTarget.y;

      // Outer glow
      laserG.setStrokeStyle({ width: 14, color: 'rgba(255, 0, 0, 0.2)' });
      laserG.moveTo(eye1x, eye1y).lineTo(tx, ty).stroke();
      laserG.moveTo(eye2x, eye2y).lineTo(tx, ty).stroke();

      // Mid beam
      laserG.setStrokeStyle({ width: 4, color: '#ff0000' });
      laserG.moveTo(eye1x, eye1y).lineTo(tx, ty).stroke();
      laserG.moveTo(eye2x, eye2y).lineTo(tx, ty).stroke();

      // White-hot core
      laserG.setStrokeStyle({ width: 1.5, color: '#fff' });
      laserG.moveTo(eye1x, eye1y).lineTo(tx, ty).stroke();
      laserG.moveTo(eye2x, eye2y).lineTo(tx, ty).stroke();

      // Impact burst
      laserG.circle(tx, ty, 6 + Math.random() * 4).fill('#fff');

      this.container.addChild(laserG);
    }

    // Dog body
    const g = new Graphics();
    g.position.set(x, y);
    g.alpha = alpha;
    if (dog.facing < 0) g.scale.x = -1;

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

    this.container.addChild(g);

    // Name tag (not mirrored)
    const nameShadow = new Text({
      text: 'GIGA DOG',
      style: { fontFamily: 'Nunito', fontSize: 13, fontWeight: 'bold', fill: 'rgba(0,0,0,0.5)' }
    });
    nameShadow.anchor.set(0.5, 0);
    nameShadow.position.set(x, y + 35);
    this.container.addChild(nameShadow);

    const nameText = new Text({
      text: 'GIGA DOG',
      style: { fontFamily: 'Nunito', fontSize: 13, fontWeight: 'bold', fill: '#ffd700' }
    });
    nameText.anchor.set(0.5, 0);
    nameText.position.set(x - 1, y + 34);
    this.container.addChild(nameText);

    // Life bar
    const lifePct = dog.life / 600;
    const lifeG = new Graphics();
    lifeG.rect(x - 30, y + 38, 60, 5).fill({ color: '#000000', alpha: 0.5 });
    lifeG.rect(x - 30, y + 38, 60 * lifePct, 5).fill(lifePct > 0.3 ? '#ffd700' : '#ff4444');
    this.container.addChild(lifeG);
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
