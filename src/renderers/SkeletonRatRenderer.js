import { Graphics, Container, Text } from 'pixi.js';

export default class SkeletonRatRenderer {
  constructor() {
    this.container = new Container();
  }

  sync(skeletonRats) {
    const t = Date.now() / 1000;

    // Rebuild each frame (rats come and go)
    this.container.removeChildren();

    for (const rat of skeletonRats) {
      if (!rat.alive) continue;

      const g = new Graphics();
      const scaleX = rat.vx < 0 ? -1 : 1;
      g.scale.x = scaleX;
      g.position.set(rat.x, rat.y);

      // Shake if scared
      const shakeX = rat.scared ? Math.sin(t * 30) * 1.5 : 0;
      g.position.x += shakeX;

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

      // Tail (bony)
      g.setStrokeStyle({ width: 1.5, color: '#b0a080' });
      g.moveTo(-10, 0).quadraticCurveTo(-16, -5 + Math.sin(t * 8) * 3, -20, -2 + Math.sin(t * 6) * 2).stroke();
      // Tail segments
      g.circle(-13, -3 + Math.sin(t * 7) * 1.5, 1).fill('#b0a080');
      g.circle(-17, -2 + Math.sin(t * 6) * 1.5, 0.8).fill('#b0a080');

      // Legs (bony)
      g.rect(-5, 4, 2, 5).fill('#c0b090');
      g.rect(3, 4, 2, 5).fill('#c0b090');

      // HP bar
      const hpPct = rat.hp / rat.maxHp;
      const barWidth = 16;
      // Background
      g.rect(-barWidth / 2, -14, barWidth, 3).fill({ color: '#000000', alpha: 0.5 });
      // Fill
      const hpColor = hpPct > 0.5 ? '#44ff44' : hpPct > 0.25 ? '#ffaa00' : '#ff4444';
      g.rect(-barWidth / 2, -14, barWidth * hpPct, 3).fill(hpColor);

      // Scared indicator
      if (rat.scared) {
        const txt = new Text({
          text: '!',
          style: { fontFamily: 'Nunito', fontSize: 10, fontWeight: 'bold', fill: 'rgba(255,100,100,0.5)' }
        });
        txt.anchor.set(0.5, 1);
        txt.position.set(0, -18);
        txt.scale.x = scaleX;
        g.addChild(txt);
      }

      this.container.addChild(g);
    }
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
